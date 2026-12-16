"""(Dec 16) Go-live SEO pass: every page names its www.avoca.ai address, and the site ships robots.txt + sitemap.xml.
Run last by build-pages.py and build-legal.py (idempotent):
  - og:url / og:image / twitter:image point at https://www.avoca.ai (they pointed at the vercel.app prototype)
  - <link rel="canonical"> on every indexable page (noindex pages get none)
  - sitemap.xml: indexable static pages + blog / customer / changelog detail pages from their data files
  - robots.txt: allow all, point at the sitemap
"""
import glob, json, os, re
from liveurls import live_path

SITE = "https://www.avoca.ai"
_PROTO = re.compile(r"https://avoca-homepage-prototype\.vercel\.app")
_NOINDEX = re.compile(r'<meta name="robots" content="[^"]*noindex', re.I)
# pages that are never listed even when indexable (query-driven templates, utility pages)
_SKIP = {"blog-post", "customer", "changelog-post", "event", "404", "404-bucket", "404-walk", "error", "password", "vault"}


def _js_data(path):
    s = open(path).read()
    return json.loads(s[s.find("=") + 1:].strip().rstrip(";"))


def _detail_paths():
    out = []
    try: out += [f"/blog/{p['slug']}" for p in _js_data("data/blog.js") if p.get("slug")]
    except Exception as e: print("seo: blog slugs skipped", e)
    try: out += [f"/customers/{c['slug']}" for c in _js_data("data/customers.js") if isinstance(c.get("slug"), str)]
    except Exception as e: print("seo: customer slugs skipped", e)
    try: out += [f"/changelog/{e['slug']}" for e in json.load(open("data/changelog.json"))["entries"] if e.get("slug")]
    except Exception as e: print("seo: changelog slugs skipped", e)
    # event detail pages (/events/<slug>) are noindex, as on live: not listed
    return out


def _public_path(f):
    if f.startswith("legal/"): return "/legal/" + os.path.basename(f)[:-5]
    stem = f[:-5]
    p = live_path(stem)
    return p if p else "/" + stem


def run():
    pages, n = [], 0
    for f in sorted(glob.glob("*.html") + glob.glob("legal/*.html")):
        s = open(f).read()
        stem = os.path.basename(f)[:-5]
        path = _public_path(f)
        noindex = bool(_NOINDEX.search(s))
        t = _PROTO.sub(SITE, s)
        t = re.sub(r'<meta property="og:url" content="[^"]*"', f'<meta property="og:url" content="{SITE}{path}"', t)
        t = re.sub(r'\s*<link rel="canonical"[^>]*>', "", t)
        if not noindex and stem not in _SKIP:
            t = t.replace("</head>", f'  <link rel="canonical" href="{SITE}{path}" />\n</head>', 1)
            pages.append(path)
        if t != s: open(f, "w").write(t); n += 1
    urls = sorted(set(pages + _detail_paths()), key=lambda p: (p != "/", p))
    open("sitemap.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                   + "".join(f"  <url><loc>{SITE}{p}</loc></url>\n" for p in urls) + "</urlset>\n")
    open("robots.txt", "w").write(f"User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /internal/\n\nSitemap: {SITE}/sitemap.xml\n")
    print(f"seo: {n} pages re-tagged, sitemap.xml {len(urls)} urls, robots.txt")


if __name__ == "__main__":
    run()
