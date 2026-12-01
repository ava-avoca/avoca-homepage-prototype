"""One-time extractor: old avoca-next legal pages (TSX) -> data/legal/<slug>.json (title, date, toc, body HTML).
Usage: python3 extract-legal.py [path to apps/website/src/app/(site)/legal]. The JSON files are the source of truth afterwards."""
import re, json, sys, os, glob
SRC = sys.argv[1] if len(sys.argv) > 1 else "/Users/esteban/Desktop/Dev/avoca-next/apps/website/src/app/(site)/legal"
def balanced(s, start_pat):
    m = re.search(start_pat, s)
    if not m: return None
    i = m.start(); depth = 0
    for t in re.finditer(r"<(/?)div\b[^>]*?(/?)>", s[i:]):
        depth += -1 if t.group(1) else (0 if t.group(2) else 1)
        if depth == 0: return s[m.end():i + t.start()]
def jsx(h):
    h = re.sub(r"\{/\*.*?\*/\}", "", h, flags=re.S)
    # JSX whitespace: a newline-containing run next to a tag or an explicit {" "} is dropped; {" "} is the only space kept there
    h = h.replace('{" "}', "\x00")
    h = re.sub(r">\s*\n\s*", ">", h); h = re.sub(r"\s*\n\s*<", "<", h)
    h = re.sub(r"\x00\s*\n\s*", "\x00", h); h = re.sub(r"\s*\n\s*\x00", "\x00", h)
    h = h.replace("\x00", " ")
    h = h.replace("{SITE_URL}", "https://www.avoca.ai").replace('href="https://www.avoca.ai"', 'href="https://www.avoca.ai"')
    h = h.replace("className=", "class=")
    h = re.sub(r"<Link\b", "<a", h); h = h.replace("</Link>", "</a>")
    h = re.sub(r"\s+\n", "\n", h)
    h = re.sub(r"\n\s+", "\n", h)
    return h.strip()
for f in sorted(glob.glob(SRC + "/*/page.tsx")):
    slug = f.split("/")[-2]; s = open(f).read()
    if "legal__body" not in s: print("skip", slug); continue
    toc = [{"id": a, "label": b.replace("\\u2019", "’")} for a, b in re.findall(r'id:\s*"([^"]+)",\s*label:\s*"([^"]+)",?\s*\}', s.split("export default")[0])]
    title = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S).group(1).strip()
    sub = re.search(r'<p className="bh-hero__sub[^"]*">(.*?)</p>', s, re.S)
    meta = re.search(r'title:\s*"([^"]+)"', s).group(1)
    desc = re.search(r'description:\s*\n?\s*"([^"]+)"', s, re.S)
    body = balanced(s, r'<div className="legal__body">')
    contact = balanced(s, r'<div className="legal__contact">')
    out = {"slug": slug, "metaTitle": meta, "description": desc.group(1) if desc else "", "title": jsx(title), "sub": jsx(sub.group(1)) if sub else "",
           "toc": toc, "body": jsx(body), "contact": jsx(contact) if contact else ""}
    left = re.findall(r"\{[^}]*\}", out["body"] + out["contact"] + out["title"] + out["sub"])
    json.dump(out, open(f"data/legal/{slug}.json", "w"), indent=1, ensure_ascii=False)
    print(slug, len(out["body"]), "toc", len(toc), "contact" if contact else "-", "LEFT:" + str(left[:3]) if left else "")
