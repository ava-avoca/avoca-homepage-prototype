"""data/blog-raw.json (from fetch-blog.py) -> data/blog.js (window.AVOCA_BLOG) for blog.html + blog-post.html.
Portable Text becomes HTML here (headings get ids, h2s become the contents list, lists are grouped, images use the Sanity CDN),
so the pages only render strings.  Usage: python3 fetch-blog.py && python3 extract-blog.py"""
import json, re, html
raw = json.load(open("data/blog-raw.json"))
CDN = "https://cdn.sanity.io/images/neepyjvo/production/"
# filter topics: the CMS has 11 loose categories; the page groups them into 5 topics (the card still shows the real category)
TOPIC = {"AI": "AI", "Automations": "AI", "Service Insights": "Insights", "Product Insights": "Insights", "Strategy": "Strategy",
         "Growth": "Strategy", "Product": "Product", "Product Playbook": "Product", "Company News": "Company", "Avoca Culture": "Company"}

def img_url(ref):
    m = re.match(r"image-([a-f0-9]+)-(\d+x\d+)-(\w+)$", ref or "")
    return (CDN + f"{m[1]}-{m[2]}.{m[3]}", *map(int, m[2].split("x"))) if m else (None, 0, 0)

def slug(t, used):
    s = re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")[:48] or "section"
    base, n = s, 2
    while s in used: s, n = f"{base}-{n}", n + 1
    used.add(s); return s

def spans(b):
    defs = {d["_key"]: d for d in b.get("markDefs", [])}
    out = []
    for c in b.get("children", []):
        t = html.escape(c.get("text", ""), quote=False).replace("\n", "<br>")
        for m in c.get("marks", []):
            if m == "strong": t = f"<strong>{t}</strong>"
            elif m == "em": t = f"<em>{t}</em>"
            elif m == "code": t = f"<code>{t}</code>"
            elif m in defs and defs[m].get("href"):
                h = html.escape(defs[m]["href"]); ext = h.startswith("http") and "avoca.ai" not in h
                t = f'<a href="{h}"{" target=\"_blank\" rel=\"noopener\"" if ext else ""}>{t}</a>'
        out.append(t)
    return "".join(out).strip()

def body_html(blocks):
    out, toc, used, lists = [], [], set(), []   # lists: stack of (tag, level)
    def close(to=0):
        while len(lists) > to: out.append(f"</li></{lists.pop()[0]}>")
    if blocks and not (blocks[0].get("_type") == "block" and blocks[0].get("style") == "h2"):
        toc.append(["introduction", "Introduction"]); used.add("introduction")
    for b in blocks:
        if b.get("_type") == "image":
            close(); u, w, h = img_url(b.get("asset", {}).get("_ref"))
            if u: out.append(f'<figure class="bp-fig"><img loading="lazy" src="{u}?w=1600&auto=format" width="{w}" height="{h}" alt="{html.escape(b.get("alt") or "")}"></figure>')
            continue
        if b.get("_type") != "block": continue
        t = spans(b)
        if not t: continue
        if b.get("listItem"):
            tag, lvl = ("ol" if b["listItem"] == "number" else "ul"), b.get("level", 1)
            if lists and lists[-1][1] == lvl and lists[-1][0] == tag: out.append("</li>")
            elif lists and lists[-1][1] >= lvl: close(lvl - 1 if lists[-1][1] > lvl else len(lists) - 1); 
            if not lists or lists[-1][1] < lvl: lists.append((tag, lvl)); out.append(f"<{tag}>")
            out.append(f"<li>{t}"); continue
        close()
        st = b.get("style", "normal")
        if st in ("h2", "h3", "h4"):
            plain = re.sub(r"<[^>]+>", "", t).rstrip(":")
            i = slug(plain, used)
            if st == "h2": toc.append([i, html.unescape(plain)])
            out.append(f'<{st} id="{i}">{t}</{st}>')
        elif st == "blockquote":
            m = re.match(r"(.*?[”\"])\s*[—–-]\s*(.+)$", t)
            out.append(f'<blockquote class="bp-quote"><p>{m[1] if m else t}</p>{f"<cite>{m[2]}</cite>" if m else ""}</blockquote>')
        else: out.append(f"<p>{t}</p>")
    close()
    h = "\n".join(out)
    if toc and toc[0][0] == "introduction": h = h.replace("<p>", '<p id="introduction">', 1)
    return h, toc

posts = []
for p in raw:
    h, toc = body_html(p.get("body") or [])
    cat = p.get("primaryCategory")
    posts.append({
        "slug": p["slug"], "title": p["title"].strip(), "excerpt": (p.get("excerpt") or "").strip(), "date": p.get("publishedDate"),
        "category": cat or "Article", "topic": TOPIC.get(cat, "Insights" if cat else ""), "tags": p.get("tags") or [],
        "featured": bool(p.get("featured")), "img": p.get("img"), "imgW": (p.get("imgDim") or {}).get("width"), "imgH": (p.get("imgDim") or {}).get("height"),
        "readMin": p.get("readingTimeMinutes"), "youtubeId": p.get("youtubeId"),
        "authors": [{"name": a["fullName"], "role": a.get("role") or "", "slug": a.get("slug"), "headshot": a.get("headshot"), "linkedin": a.get("linkedin")} for a in (p.get("authors") or []) if a],
        "html": h, "toc": toc,
    })
open("data/blog.js", "w").write("window.AVOCA_BLOG = " + json.dumps(posts, ensure_ascii=False) + ";\n")
print(len(posts), "posts -> data/blog.js;", sum(len(x["toc"]) for x in posts), "toc entries")
