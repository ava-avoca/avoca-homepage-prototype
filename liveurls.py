"""Live URL map (Dec 14, launch): every page is served at its www.avoca.ai address, and every internal link uses that address.
  live_path("talk") -> "/try-avoca"   (file stem -> public path)
  rewrites()        -> vercel.json rewrites: public path -> file, for every page whose path isn't just /<stem>
  relink(html)      -> internal hrefs ("talk.html", "/industry-hvac.html", "events.html?event=x") -> public paths
Used by build-pages.py / build-legal.py (relink pass) and build-redirects.py (rewrites)."""
import glob, os, re

# our industry file slug -> live industry slug
IND_LIVE = {"auto": "automotive", "restoration": "restoration-services"}
RENAMED = {"index": "/", "talk": "/try-avoca", "podcast": "/media", "partners": "/partnership-program",
           "internal-thank-you": "/internal/thank-you", "internal-success": "/internal/success",
           "unqualified": "/internal/unqualified", "raffle-success": "/internal/raffle-success",
           "field-raffle": "/field/raffle", "avo-messaging": "/legal/avo-messaging", "event": None}
PRODUCTS = ["speed-to-lead", "inbound", "outbound", "web-chat", "simple-scheduler", "google-lsa", "coach", "human-in-the-loop", "direct-mail"]
_IND_FILES = None

def _industries():
    global _IND_FILES
    if _IND_FILES is None:
        _IND_FILES = sorted(f[9:-5] for f in glob.glob("industry-*.html") if not any(f.endswith(f"-{p}.html") for p in PRODUCTS))
    return _IND_FILES

def live_path(stem):
    """File stem (no .html) -> public path, or None to keep /<stem>."""
    if stem in RENAMED: return RENAMED[stem]
    if stem.startswith("industry-"):
        rest = stem[9:]
        for p in PRODUCTS:
            if rest.endswith("-" + p):
                ind = rest[: -len(p) - 1]
                return f"/{p}/{IND_LIVE.get(ind, ind)}"
        return f"/industries/{IND_LIVE.get(rest, rest)}"
    if stem.startswith("partner-"): return f"/partners/{stem[8:]}"
    if stem.startswith("compare-"): return f"/compare/{stem[8:]}"
    return None

def rewrites():
    out = []
    stems = [f[:-5] for f in glob.glob("*.html")]
    for s in sorted(stems):
        p = live_path(s)
        if p and p != "/": out.append({"source": p, "destination": f"/{s}"})
    return out

_HREF = re.compile(r'href="(/?)([a-z0-9][a-z0-9-]*)\.html(\?(?:slug|event)=([^"#&]+))?(#[^"]*)?"')
def _sub(m):
    stem, q, val, frag = m.group(2), m.group(3), m.group(4), m.group(5) or ""
    if q and stem == "blog-post": return f'href="/blog/{val}{frag}"'
    if q and stem == "customer": return f'href="/customers/{val}{frag}"'
    if q and stem == "changelog-post": return f'href="/changelog/{val}{frag}"'
    if q and stem == "events": return f'href="/events/{val}{frag}"'
    if q: return m.group(0)
    p = live_path(stem)
    return f'href="{p or "/" + stem}{frag}"'

def relink(html):
    return _HREF.sub(_sub, html)

def relink_files(paths):
    n = 0
    for f in paths:
        s = open(f).read(); t = relink(s)
        stem = os.path.basename(f)[:-5]
        if "<base " not in t:  # pages live at nested paths now: relative assets resolve from the root
            t = t.replace("<head>", '<head>\n  <base href="/">\n  ' + HASH_JS, 1)
        if 'name="avoca-page"' not in t:  # the page's file stem + the runtime link map (liveurls.js)
            t = t.replace('<base href="/">', f'<base href="/">\n  <meta name="avoca-page" content="{stem}">\n  <script src="/liveurls.js?v=1"></script>', 1)
        if t != s: open(f, "w").write(t); n += 1
    return n

# <base href="/"> re-points "#id" links at "/", so this keeps in-page anchors on the page
HASH_JS = ('<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(\'a[href^="#"]\');'
           'if(!a||e.defaultPrevented)return;e.preventDefault();var h=a.getAttribute("href");if(h.length<2)return;'
           'var t=document.getElementById(decodeURIComponent(h.slice(1)));if(t){t.scrollIntoView({behavior:"smooth"});history.replaceState(null,"",h)}});</script>')
