"""Builds the legal + utility pages from data/legal/*.json and the shared chrome in index.html
(head, nav, mobile menu, footer). Re-run after changing those parts of index.html:  python3 build-legal.py
Outputs: legal/<slug>.html (8 documents + subject-rights), thank-you.html, success.html, 404.html.
Legal pages live one folder down, so every relative URL from the shared chrome is rewritten to root-absolute."""
import re, json, glob, os, html
src = open("index.html").read()
L = src.split("\n")
V = "1"

def block(start_pat, end_pat):
    i = next(k for k, l in enumerate(L) if re.search(start_pat, l))
    j = next(k for k in range(i + 1, len(L)) if re.search(end_pat, L[k]))
    return "\n".join(L[i:j + 1])

def root(h):
    """relative href/src/srcset -> root-absolute (pages in legal/ resolve against the site root)"""
    def one(m):
        v = m.group(2)
        if re.match(r"(https?:|//|/|#|mailto:|tel:|data:|javascript:)", v) or not v: return m.group(0)
        return f'{m.group(1)}="/{v}"'
    return re.sub(r'\b(href|src)="([^"]*)"', one, h)

head = src[:src.index("</head>")]
head = re.sub(r"<title>.*?</title>", "<title>{TITLE}</title>", head)
head = re.sub(r'<meta name="description"[^>]*>', '<meta name="description" content="{DESC}" />', head)
head = re.sub(r'\s*<meta property="og:[^>]*>|\s*<meta name="twitter:[^>]*>', "", head)
head = head.replace('<link rel="stylesheet" href="features/rings-lib.css?v=16" />\n', "")
head += f'  <meta name="robots" content="{{ROBOTS}}" />\n  <link rel="stylesheet" href="customers.css?v={V}" />\n  <link rel="stylesheet" href="legal.css?v={V}" />\n</head>'
nav = block(r'<nav class="nav" id="siteNav"', r"^      </nav>")
nav = nav.replace('<a class="brand" href="#"', '<a class="brand" href="index.html"').replace('href="#" class="nav-link nav-item nav-customers"', 'class="nav-link nav-item nav-customers" href="customers.html"')
mmenu = block(r'<div class="m-menu" id="mMenu"', r"^  </div>")
footer = block(r'<footer class="site-ft[^"]*">', r"</footer>")
# footer legal links point at the new pages instead of avoca.ai
footer = footer.replace("https://www.avoca.ai/legal/terms-and-conditions", "legal/terms-and-conditions.html").replace("https://www.avoca.ai/legal/privacy-policy", "legal/privacy-policy.html")
chrome_top = f'''<body class="cms legal-body">
  <section class="hero hero-slim" aria-label="Avoca">
    <div class="banner banner-blue">
      <span>Avoca raised $125M to get you more from every opportunity</span>
      <a href="#" class="banner-link">learn more</a>
      <svg class="arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>
    </div>
    <div class="hero-inner">
{nav}
    </div>
  </section>
{mmenu}
'''
chrome_tail = f'''
{footer}
  <script src="btn.js?v=1"></script>
  <script src="nav.js?v=1794969010"></script>
  <script src="mobile.js?v=36"></script>
  <script src="stripes.js"></script>
  <script src="footer-mark.js?v=4"></script>
  <script src="{{JS}}"></script>
</body>
</html>
'''
FRAME = '<div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>'

def page(title, desc, body, js, robots="noindex"):
    h = head.replace("{TITLE}", html.escape(title)).replace("{DESC}", html.escape(desc, quote=True)).replace("{ROBOTS}", robots)
    t = chrome_tail.replace("{JS}", js)
    return root(h + "\n" + chrome_top + body + t)

# ---------- legal documents ----------
docs = {os.path.basename(f)[:-5]: json.load(open(f)) for f in glob.glob("data/legal/*.json")}
NAV_ORDER = [("privacy-policy", "Privacy Policy"), ("call-info-extension-privacy", "Call Info Extension Privacy Policy"), ("terms-and-conditions", "Terms of Use"),
             ("terms-conditions-product", "Product-Specific Terms"), ("terms-conditions-master-customer-agreement", "Master Customer Agreement"),
             ("data-processing-agreement", "Data Processing Agreement"), ("referrals-terms-and-conditions", "Referral Program Terms"), ("subject-rights", "Subject Rights")]
ARROW = '<svg class="lg-arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'

def others(current):
    cards = "".join(f'<a class="lg-card" href="/legal/{s}.html"><span>{l}</span>{ARROW}</a>' for s, l in NAV_ORDER if s != current)
    return f'<nav class="lg-others" aria-label="Other legal documents"><h2>Other legal documents</h2><div class="lg-cards">{cards}</div></nav>'

def doc_page(slug, title_html, sub_html, toc, body_html, contact_html, meta_title, desc):
    body_html = re.sub(r'href="/legal/([\w-]+)"', r'href="/legal/\1.html"', body_html)  # in-text links to sibling documents resolve locally too
    toc_html = ""
    if toc:
        items = "".join(f'<li><a href="#{t["id"]}">{html.escape(t["label"])}</a></li>' for t in toc)
        toc_html = f'<aside class="lg-toc"><p class="lg-toc-h">On this page</p><nav aria-label="On this page"><ul>{items}</ul></nav></aside>'
    sub = f'<p class="lg-date">{sub_html}</p>' if sub_html else ""
    contact = f'<div class="lg-contact">{contact_html}</div>' if contact_html else ""
    body = f'''
  <main class="legal-page">
    <section class="lg-head bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <span class="lg-eyebrow">Legal</span>
        <h1>{title_html}</h1>
        {sub}
      </div>
    </section>
    <section class="lg-doc bp{' lg-solo' if not toc else ''}" data-frame="on">
      {FRAME}
      <div class="cms-wrap lg-layout">
        {toc_html}
        <div class="lg-main">
          <div class="lg-body">{body_html}</div>
          {contact}
          {others(slug)}
        </div>
      </div>
    </section>
  </main>
'''
    return page(meta_title, desc, body, "legal.js?v=" + V)

os.makedirs("legal", exist_ok=True)
for slug, d in docs.items():
    out = doc_page(slug, d["title"], d["sub"], d["toc"], d["body"], d["contact"], d["metaTitle"], d["description"] or f'{d["metaTitle"].split(" | ")[0]} from Avoca, Inc.')
    open(f"legal/{slug}.html", "w").write(out)

# subject rights: DataSubject request form embed (auto-resizes via postMessage, handled in legal.js)
iframe = '<iframe class="lg-dsar" title="Data subject rights request" src="https://my.datasubject.com/Lv65TThgA6/68582" width="100%" height="0" loading="lazy"></iframe>'
contact = '<p><strong>Contact:</strong> <a href="mailto:privacy@avoca.ai">privacy@avoca.ai</a> | 55 5th Ave Floor 17, New York, NY 10003</p>'
open("legal/subject-rights.html", "w").write(doc_page("subject-rights", "Avoca, Subject Rights", "Request your data from Avoca.", [], iframe, contact,
    "Subject Rights | Avoca", "Avoca, Inc. Subject Rights: request your data from Avoca."))

# ---------- utility pages ----------
CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def status(title, heading, msg, extra="", icon=CHECK, redirect=True):
    r = '<p class="ux-redirect" data-redirect="/" data-seconds="10">Redirecting <a href="/">home</a> in <b>10</b> seconds...</p>' if redirect else ""
    body = f'''
  <main class="legal-page ux-page">
    <section class="ux-wrap bp" data-frame="on">
      {FRAME}
      <div class="ux-center"><div class="ux-card">
        <div class="ux-icon">{icon}</div>
        <h1>{heading}</h1>
        <p class="ux-msg">{msg}</p>
        {extra}{r}
      </div></div>
    </section>
  </main>
'''
    return page(title, msg, body, "legal.js?v=" + V)
open("thank-you.html", "w").write(status("Thank You | Avoca", "Thank you!", "We've got your message and will be in touch shortly."))
open("success.html", "w").write(status("Success | Avoca", "Success!", "Thanks, we'll be in touch shortly."))
actions = '<div class="ux-actions"><a class="btn" data-variant="shift" data-tone="blue" data-size="md" href="/">Back to home</a><a class="btn" data-variant="shift" data-tone="navy" data-size="md" href="https://www.avoca.ai/demo">Book a demo</a></div>'
open("404.html", "w").write(status("Page not found | Avoca", "404", "The page you're looking for doesn't exist or has been moved.", actions, icon="", redirect=False))
print("built", len(docs) + 1, "legal pages + thank-you, success, 404")
