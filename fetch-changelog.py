"""Pulls the published changelog from Sanity (project neepyjvo, public production dataset) into data/changelog.json,
then build-pages.py renders changelog.html from it. Re-run to pick up new entries: python3 fetch-changelog.py && python3 build-pages.py
Media per entry: its thumbnail, else the poster of its first Mux video, else the first image in its body, else none (the page shows a skeleton).
Hand-added fields on an entry (path, area) are kept across re-fetches, matched by slug."""
import json, urllib.parse, urllib.request

Q = """{
  "page": *[_type == "changelogPage"][0]{heroEyebrow, heroTitle},
  "entries": *[_type == "changelog" && !(_id in path("drafts.**")) && coalesce(status, "Published") != "Draft"] | order(releaseDate desc){
    title, "slug": slug.current, "date": releaseDate, "type": changeType,
    "thumb": thumbnail.asset->url,
    "img": body[_type == "image"][0].asset->url,
    "mux": body[_type == "inlineMuxVideo"][0].muxPlaybackId,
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
    return ""

entries = []
for e in res["entries"]:
    if not e.get("date") or not e.get("title"): continue
    o = {"slug": e["slug"], "date": e["date"][:10], "title": e["title"].strip(), "type": e.get("type") or "Update", "image": media(e)}
    if e.get("mux"): o["video"] = e["mux"]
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
