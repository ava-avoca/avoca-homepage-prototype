"""Pulls the published changelog from Sanity (project neepyjvo, public production dataset) into data/changelog.json,
then build-pages.py renders changelog.html from it. Re-run to pick up new entries: python3 fetch-changelog.py && python3 build-pages.py
Video per entry: its own Mux video field (what the changelog features), else the first Mux video in its body.
Media per entry: its thumbnail, else the poster of its body's first Mux video, else the first image in its body, else its own video's poster, else none (the page shows a skeleton).
Hand-added fields on an entry (path, area) are kept across re-fetches, matched by slug."""
import json, urllib.parse, urllib.request

Q = """{
  "page": *[_type == "changelogPage"][0]{heroEyebrow, heroTitle},
  "entries": *[_type == "changelog" && !(_id in path("drafts.**")) && coalesce(status, "Published") != "Draft"] | order(releaseDate desc){
    title, "slug": slug.current, "date": releaseDate, "type": changeType,
    "thumb": thumbnail.asset->url,
    "img": body[_type == "image"][0].asset->url,
    "mux": body[_type == "inlineMuxVideo"][0].muxPlaybackId,
    "mux0": muxPlaybackId, "muxT": muxThumbnailTime,
    "paras": body[_type == "block" && style == "normal"][0...4]{"t": array::join(children[].text, "")}.t
  }
}"""
url = "https://neepyjvo.apicdn.sanity.io/v2023-10-01/data/query/production?" + urllib.parse.urlencode({"query": Q, "perspective": "published"})
res = json.load(urllib.request.urlopen(url, timeout=30))["result"]

try: old = {e["slug"]: e for e in json.load(open("data/changelog.json")).get("entries", []) if e.get("slug")}
except (FileNotFoundError, ValueError): old = {}

def media(e):
    if e.get("thumb"): return e["thumb"]
    if e.get("mux"): return f"https://image.mux.com/{e['mux']}/thumbnail.webp?time=1"
    if e.get("img"): return e["img"]
    if e.get("mux0"): return f"https://image.mux.com/{e['mux0']}/thumbnail.webp?time={e.get('muxT') or 1}"
    return ""

entries = []
for e in res["entries"]:
    if not e.get("date") or not e.get("title"): continue
    o = {"slug": e["slug"], "date": e["date"][:10], "title": e["title"].strip(), "type": e.get("type") or "Update", "image": media(e)}
    if e.get("mux0") or e.get("mux"): o["video"] = e.get("mux0") or e["mux"]
    desc = next((t.strip() for t in (e.get("paras") or []) if t and t.strip()), "")
    if desc: o["desc"] = desc
    keep = old.get(e["slug"], {})
    for k in ("path", "area"):
        if keep.get(k): o[k] = keep[k]
    entries.append(o)

P = res.get("page") or {}
try: prev = json.load(open("data/changelog.json"))
except (FileNotFoundError, ValueError): prev = {}
data = {"hero": {"eyebrow": P.get("heroEyebrow") or "Avoca changelog", "title": P.get("heroTitle") or "What's new"}, "stats": prev.get("stats", []), "entries": entries}
with open("data/changelog.json", "w") as f:
    f.write('{\n  "hero": ' + json.dumps(data["hero"], ensure_ascii=False) + ',\n  "stats": [\n' + ",\n".join("    " + json.dumps(x, ensure_ascii=False) for x in data["stats"]) + '\n  ],\n  "entries": [\n'
            + ",\n".join("    " + json.dumps(e, ensure_ascii=False) for e in entries) + "\n  ]\n}\n")
print(f"data/changelog.json: {len(entries)} entries, {sum(1 for e in entries if e['image'])} with media")

# ---- full bodies for the detail page (changelog-post.html?slug=…): Portable Text -> HTML, plus a contents list from the h2/h3s ----
import html as _h, re as _re
QB = """*[_type == "changelog" && !(_id in path("drafts.**")) && coalesce(status, "Published") != "Draft"]{
  "slug": slug.current, body[]{..., "u": asset->url, "w": asset->metadata.dimensions.width, "h": asset->metadata.dimensions.height}
}"""
ub = "https://neepyjvo.apicdn.sanity.io/v2023-10-01/data/query/production?" + urllib.parse.urlencode({"query": QB, "perspective": "published"})
bodies = {d["slug"]: d.get("body") or [] for d in json.load(urllib.request.urlopen(ub, timeout=30))["result"]}

def _slugify(t): return _re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:60] or "section"
def _spans(b):
    defs = {m["_key"]: m for m in b.get("markDefs") or []}; out = []
    for c in b.get("children") or []:
        t = _h.escape(c.get("text", "")).replace("\n", "<br>")
        for m in c.get("marks") or []:
            if m == "strong": t = f"<strong>{t}</strong>"
            elif m == "em": t = f"<em>{t}</em>"
            elif m == "underline": t = f"<u>{t}</u>"
            elif m in defs and defs[m].get("_type") == "link" and defs[m].get("href"):
                href = defs[m]["href"]; ext = href.startswith("http")
                t = f'<a href="{_h.escape(href)}"{" target=_blank rel=noopener" if ext else ""}>{t}</a>'
        out.append(t)
    return "".join(out)
def _img(u, w=1600): return f"{u}?w={w}&auto=format"
def render(blocks):
    html, toc, lst = [], [], []
    def flush():
        if lst: tag = "ol" if lst[0][0] == "number" else "ul"; html.append(f"<{tag}>" + "".join(f"<li>{x}</li>" for _, x in lst) + f"</{tag}>"); lst.clear()
    for b in blocks:
        t = b.get("_type")
        if t == "block" and b.get("listItem"):
            lst.append((b["listItem"], _spans(b))); continue
        flush()
        if t == "block":
            inner = _spans(b); st = b.get("style") or "normal"
            if not _re.sub(r"<[^>]+>|\s", "", inner): continue
            if st in ("h1", "h2", "h3"):
                plain = _re.sub(r"<[^>]+>", "", inner); hid = _slugify(plain)
                toc.append([hid, _h.unescape(plain)]); html.append(f'<h3 id="{hid}">{inner}</h3>')
            elif st == "h4": html.append(f"<h4>{inner}</h4>")
            elif st == "blockquote": html.append(f'<blockquote class="bp-quote"><p>{inner}</p></blockquote>')
            else: html.append(f"<p>{inner}</p>")
        elif t == "image" and b.get("u"):
            cap = f'<figcaption>{_h.escape(b["caption"])}</figcaption>' if b.get("caption") else ""
            html.append(f'<figure class="bp-fig"><img src="{_img(b["u"])}" alt="{_h.escape(b.get("alt") or "")}" loading="lazy" width="{b.get("w") or 1600}" height="{b.get("h") or 900}">{cap}</figure>')
        elif t == "inlineMuxVideo" and b.get("muxPlaybackId"):
            pid = b["muxPlaybackId"]; cap = f'<figcaption>{_h.escape(b["caption"])}</figcaption>' if b.get("caption") else ""
            html.append(f'<figure class="bp-fig cl-vid" data-video="{pid}"><img src="https://image.mux.com/{pid}/thumbnail.webp?width=1600&time=1" alt="{_h.escape(b.get("alt") or "")}" loading="lazy"><button type="button" class="cl-play" aria-label="Play video"></button>{cap}</figure>')
        elif t == "tip":
            html.append(f'<aside class="cl-tip"><b>{_h.escape(b.get("title") or "Tip")}</b><p>{_h.escape(b.get("body") or "")}</p></aside>')
    flush()
    return "".join(html), toc

posts = {}
for e in entries:
    body, toc = render(bodies.get(e["slug"], []))
    posts[e["slug"]] = {"html": body, "toc": toc}
with open("data/changelog-posts.js", "w") as f:
    f.write("/* generated by fetch-changelog.py: full changelog bodies (Portable Text -> HTML) for changelog-post.html */\nwindow.AVOCA_CHANGELOG_POSTS = " + json.dumps(posts, ensure_ascii=False) + ";\n")
print(f"data/changelog-posts.js: {sum(1 for p in posts.values() if p['html'])} bodies, {sum(len(p['toc']) for p in posts.values())} headings")
