import glob
"""Builds the legal + utility pages from data/legal/*.json and the shared chrome in index.html
(head, nav, mobile menu, footer). Re-run after changing those parts of index.html:  python3 build-legal.py
Outputs: legal/<slug>.html (8 documents + subject-rights) and the utility pages: thank-you, success, unqualified,
raffle-success, password, error (500) and 404.
Legal pages live one folder down, so every relative URL from the shared chrome is rewritten to root-absolute."""
import re, json, glob, os, html
src = open("index.html").read()
L = src.split("\n")
V = "26"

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
# pages already built in the prototype: link to them, same as build-pages.py does
for live, local in (("https://www.avoca.ai/blog", "blog.html"), ("https://www.avoca.ai/try-avoca", "talk.html"), ("https://www.avoca.ai/media", "podcast.html"),
                    ("https://www.avoca.ai/demo", "demo.html"), ("https://www.avoca.ai/customers", "customers.html")):
    footer = footer.replace(f'"{live}"', f'"{local}"')
nav, mmenu = (x.replace("https://www.avoca.ai/events", "events.html") for x in (nav, mmenu))
chrome_top = f'''<body class="cms legal-body">
  <section class="hero hero-slim" aria-label="Avoca">
    <div class="banner banner-blue">
      <span>Avoca raised $125M to get you more from every opportunity</span>
      <a href="/blog/avoca-raises-125m-series-b-1b-valuation" class="banner-link">learn more</a>
      <svg data-lt="arrow-right" data-lt-rot="-45" class="arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>
    </div>
    <div class="hero-inner">
{nav}
    </div>
  </section>
{mmenu}
'''
chrome_tail = f'''
{footer}
  <script src="btn.js?v=25"></script>
  <script src="nav.js?v=1794969015"></script>
  <script src="mobile.js?v=55"></script>
  <script src="stripes.js"></script>
  <script src="footer-mark.js?v=7"></script>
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
             ("data-processing-agreement", "Data Processing Agreement"), ("referrals-terms-and-conditions", "Referral Program Terms"), ("auto-campaign-terms", "Dial In, Drive Out Promotion Terms"),
             ("avo-messaging", "Avo Messaging Terms and Enrollment"),
             ("subject-rights", "Subject Rights")]
SHORT = dict(NAV_ORDER)  # page H1: the short name, without the "Avoca, " prefix the source titles carry
ARROW = '<svg data-lt="arrow-right" class="lg-arrow" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'

BACK = '<svg data-lt="arrow-right" data-lt-rot="-135" viewBox="0 0 12 12" aria-hidden="true"><path d="M9 9L3 3M8 3H3v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'

def _ico(d): return f'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="{d}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>'
I_CAL, I_CLK, I_TAG = _ico("M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3"), _ico("M8 14.2A6.2 6.2 0 1 1 8 1.8a6.2 6.2 0 0 1 0 12.4zM8 4.6V8l2.4 1.6"), _ico("M2 2h6l6 6-6 6-6-6zM5 5h.01")
DOC_TYPE = {"privacy-policy": "Policy", "call-info-extension-privacy": "Policy", "terms-and-conditions": "Terms", "terms-conditions-product": "Terms",
            "referrals-terms-and-conditions": "Terms", "auto-campaign-terms": "Terms", "terms-conditions-master-customer-agreement": "Agreement",
            "data-processing-agreement": "Agreement", "subject-rights": "Request form"}

def facts(slug, sub_html, body_html):
    """the side rail's facts, as on a blog post: the date the document states, reading time, document type"""
    row = lambda ic, t: f'<li><span class="ic">{ic}</span>{t}</li>'
    m = re.search(r"(Effective Date|Last [Uu]pdated)(?: on)?:?\s*([A-Z][a-z]+ \d{1,2}, \d{4})", re.sub(r"<[^>]+>", "", sub_html or ""))
    words = len(re.sub(r"<[^>]+>", " ", body_html).split())
    out = ""
    if m: out += f'<div class="cs-group"><p class="cs-eb">{"Effective" if m.group(1).startswith("Eff") else "Last updated"}</p><ul>{row(I_CAL, m.group(2))}{row(I_CLK, f"{max(1, round(words / 230))} min read") if words > 120 else ""}</ul></div>'
    if slug in DOC_TYPE: out += f'<div class="cs-group"><p class="cs-eb">Type</p><ul>{row(I_TAG, DOC_TYPE[slug])}</ul></div>'
    return out

def doc_page(slug, title_html, sub_html, toc, body_html, contact_html, meta_title, desc):
    """same frame as a blog post / customer story: back link + directory and the title above the divider,
    contents rail on the left and the document in the middle column below it"""
    body_html = re.sub(r'href="/legal/([\w-]+)"', r'href="/legal/\1.html"', body_html)  # in-text links to sibling documents resolve locally too
    toc_html = f'<nav class="cs-toc" aria-label="On this page">{"".join(f'<a href="#{t["id"]}">{html.escape(t["label"])}</a>' for t in toc)}</nav>' if toc else ""
    contact = f'<div class="lg-contact" id="contact">{contact_html}</div>' if contact_html else ""
    body = f'''
  <main class="cms-story legal-doc">
    <section class="cs-top">
      <div class="cms-wrap cs-layout">
        <aside class="cs-side">
          <div class="bp-top"><div class="bp-facts">
            <a class="cs-back" href="/" onclick="if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) {{ history.back(); return false; }}">{BACK}Back</a>
            {facts(slug, sub_html, body_html)}
          </div></div>
          <div class="cs-stick">{toc_html}</div>
        </aside>
        <div class="cs-main">
          <header class="bp-head">
            <h1 class="cs-title bp-display">{html.escape(SHORT.get(slug, html.unescape(title_html)))}</h1>
          </header>
          <div class="cs-rule" aria-hidden="true"><i></i><i></i></div>
          <article class="lg-body">{body_html}</article>
          {contact}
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
iframe = '<div class="lg-dsar-wrap" id="request"><iframe class="lg-dsar" title="Data subject rights request" src="https://my.datasubject.com/Lv65TThgA6/68582" width="100%" height="0" loading="lazy"></iframe></div>'
contact = '<p><strong>Contact:</strong> <a href="mailto:privacy@avoca.ai">privacy@avoca.ai</a> | 55 5th Ave Floor 17, New York, NY 10003</p>'
open("legal/subject-rights.html", "w").write(doc_page("subject-rights", "Avoca, Subject Rights", "Request your data from Avoca.", [{"id": "request", "label": "Request form"}, {"id": "contact", "label": "Contact"}], iframe, contact,
    "Subject Rights | Avoca", "Avoca, Inc. Subject Rights: request your data from Avoca."))

# ---------- utility pages ----------
# One status card per page: navy rule, the one hard shadow, a square icon, display heading, one-clause message.
def ico(d, w="2"): return f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{d}" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/></svg>'
CHECK = ico("M5 12.5l4.5 4.5L19 7.5", "2.2")
LOCK = ico("M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3")
PIN = ico("M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z")
TICKET = ico("M3 8V6h18v2a2.5 2.5 0 0 0 0 5v5H3v-5a2.5 2.5 0 0 0 0-5zM14 6v12")
ALERT = ico("M12 4l9 16H3zM12 10v4.5M12 17.2v.1", "2")
def btn(label, href, tone="blue"): return f'<a class="btn" data-variant="shift" data-tone="{tone}" data-size="md" href="{href}"><span class="btn-label">{label}</span></a>'

def status(title, heading, msg, extra="", icon=CHECK, tone="", redirect=True, robots="noindex"):
    r = '<p class="ux-redirect" data-redirect="index.html" data-seconds="10">Redirecting <a href="index.html">home</a> in <b>10</b> seconds...</p>' if redirect else ""
    icon_html = f'<div class="ux-icon"{f" data-tone={chr(34)}{tone}{chr(34)}" if tone else ""}>{icon}</div>' if icon else ""
    body = f'''
  <main class="legal-page ux-page">
    <section class="ux-wrap bp" data-frame="on">
      {FRAME}
      <div class="ux-center"><div class="ux-card">
        {icon_html}
        <h1>{heading}</h1>
        <p class="ux-msg">{msg}</p>
        {extra}{r}
      </div></div>
    </section>
  </main>
'''
    return page(title, msg, body, "legal.js?v=" + V, robots)

# form handoffs (live: /internal/* rewritten to /thank-you, /success, /unqualified, /raffle-success)
open("thank-you.html", "w").write(status("Thank You | Avoca", "Thank you!", "We've got your message and will be in touch shortly."))
open("success.html", "w").write(status("Success | Avoca", "Success!", "Thanks, we'll be in touch shortly."))
open("unqualified.html", "w").write(status("Thank You | Avoca", "Thanks for connecting", "We don't serve your region yet, so check back soon.", icon=PIN, tone="muted"))
open("raffle-success.html", "w").write(status("Raffle Entry Confirmed | Avoca", "You're in!", "If you win, we'll reach out by email or text.", icon=TICKET))
# (Dec 14) /field/raffle: live's HubSpot form (portal 47270154, form f2539e01) in our fields; field-raffle.js posts to HubSpot's
# public form-submission API, then goes to /internal/raffle-success
_f = lambda n, ph, t="text", ac="", req=True: f'<label class="ux-field"><input type="{t}" name="{n}" placeholder="{ph}" aria-label="{ph}"{f" autocomplete={chr(34)}{ac}{chr(34)}" if ac else ""}{" required" if req else ""}></label>'
rf_form = ('<form class="ux-form rf-form" id="rfForm" novalidate><div class="rf-row">' + _f("firstname", "First name", ac="given-name") + _f("lastname", "Last name", ac="family-name") + '</div>'
           + _f("email", "Email", "email", "email") + _f("phone", "Phone number", "tel", "tel") + '<label class="ux-field"><input type="number" name="technician_count" placeholder="Technician count" aria-label="Technician count" min="0" inputmode="numeric" required></label>'
           + '<label class="rf-check"><input type="checkbox" name="i_am_interested_in_being_contacted_by_the_avoca_team"><span class="rf-box" aria-hidden="true"></span><span>I am interested in being contacted by the Avoca team</span></label>'
           + '<p class="rf-err" role="alert" hidden></p><button class="btn" data-variant="block" data-blk="in" data-blk-lock data-cta data-tone="navy" type="submit">Enter the raffle</button></form>')
_rf = status("Raffle | Avoca", "Raffle Freedom 2026", "Drop your info below so that we can reach out if you win.", rf_form, icon=TICKET, redirect=False)
open("field-raffle.html", "w").write(_rf.replace('  <script src="/btn.js', '  <script src="/cta-form.js?v=18"></script>\n  <script src="/field-raffle.js?v=1"></script>\n  <script src="/btn.js', 1))
# (Dec 14) /events/<slug>: one basic page per event (noindex, as on live), filled from data/events.js by event.js, with a short form
ev_form = ('<form class="ux-form ev1-form" id="evForm" novalidate>' + _f("name", "Full name", ac="name") + _f("email", "Business email", "email", "email") + _f("company", "Company", ac="organization")
           + '<p class="rf-err" role="alert" hidden></p><button class="btn" data-variant="block" data-blk="in" data-blk-lock data-cta data-tone="navy" type="submit">Meet us there</button></form>')
_ev1 = status("Event | Avoca", "Event", "Find Avoca at this event.", '<p class="ev1-meta" id="evMeta"></p>' + ev_form, icon=PIN, redirect=False)
open("event.html", "w").write(_ev1.replace("<h1>Event</h1>", '<h1 id="evTitle">Event</h1>').replace('<p class="ux-msg">Find Avoca at this event.</p>', '<p class="ux-msg" id="evSum">Find Avoca at this event.</p>')
                              .replace('  <script src="/btn.js', '  <script src="/data/events.js?v=1"></script>\n  <script src="/cta-form.js?v=18"></script>\n  <script src="/event.js?v=1"></script>\n  <script src="/btn.js', 1))
# gate + errors
pw_form = f'<form class="ux-form" id="pwForm" action="#"><label class="ux-field"><input type="password" name="password" placeholder="Password" aria-label="Password" autocomplete="current-password" required></label><button class="btn" data-variant="shift" data-tone="navy" data-size="md" type="submit"><span class="btn-label">Continue</span></button></form>' + r'''<p class="ux-msg" id="pwErr" hidden>That password didn&#39;t work.</p><script>(()=>{const f=document.getElementById("pwForm"),e=document.getElementById("pwErr");f.addEventListener("submit",async(ev)=>{ev.preventDefault();e.hidden=true;const r=await fetch("/api/vault-login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({password:f.password.value})}).catch(()=>null);if(r&&r.ok){const n=new URLSearchParams(location.search).get("next")||"/vault";location.href=/^\/[a-z0-9\/-]*$/i.test(n)?n:"/vault";}else{e.hidden=false;f.password.select();}});})();</script>'''
_pw = status("Password Required | Avoca", "Password required", "Enter the password to see this page.", pw_form, icon=LOCK, tone="muted", redirect=False)
# (Dec 14) cta-form.js gives the password field the shared floating label + notched focus
assert '  <script src="/btn.js' in _pw
open("password.html", "w").write(_pw.replace('  <script src="/btn.js', '  <script src="/cta-form.js?v=18"></script>\n  <script src="/btn.js', 1))
err_actions = f'<div class="ux-actions">{btn("Try again", "javascript:location.reload()")}{btn("Back to home", "index.html", "navy")}</div>'
open("error.html", "w").write(status("Something went wrong | Avoca", "Something went wrong", "We hit an unexpected error, so try again.", err_actions, icon=ALERT, tone="alert", redirect=False))
# 404: a full-page takeover. A leaky pipe drips into a catch bucket, the wrench slips and knocks it over, and the bucket becomes the 0.
# The scene is drawn and animated by 404.js (a 3D bucket on an SVG stage); this is only the stage.
WRENCH = ("M-32.7,-15L-2,-15A15,15 0 0 1 -2,15L-32.7,15A36,36 0 0 0 33.6,13L234.4,11A26,26 0 1 0 234.4,-11L33.6,-13A36,36 0 0 0 -32.7,-15Z"
          "M271,0A13,13 0 1 0 245,0A13,13 0 1 0 271,0Z")
nf_body = f"""<body class="nf-body">
  <main class="nf">
    <a class="nf-brand" href="index.html" aria-label="Avoca home"><span class="nf-logo-i"></span><span class="nf-logo-w"></span></a>
    <h1 class="sr-only">Page not found</h1>
    <svg class="nf-scene" viewBox="0 0 1600 1000" aria-hidden="true">
      <defs><clipPath id="nfMouth"><path id="nfMouthClip"/></clipPath></defs>
      <g id="nfWorld">
        <path id="nfPuddle" class="w-pool"/>
        <text id="nfD1" class="nf-4">4</text>
        <g id="nfBucket">
          <path id="bHandleB" class="b-handle"/>
          <path id="bBody" class="b-body"/>
          <path id="bRib" class="b-line"/>
          <path id="bRimO" class="b-body"/>
          <path id="bMouth" class="b-in"/>
          <g clip-path="url(#nfMouth)">
            <path id="bFloor" class="b-floor"/>
            <path id="bWater" class="w-water"/>
            <path id="bPool" class="w-water"/>
            <path id="bRings" class="w-ring"/>
          </g>
          <path id="bRimI" class="b-line"/>
        </g>
        <path id="nfStream" class="w-pool"/>
        <text id="nfD2" class="nf-4">4</text>
        <path id="nfMarks" class="nf-marks"/>
        <g id="nfWrench"><path class="nf-wrench" fill-rule="evenodd" d="{WRENCH}"/></g>
        <g id="nfPipe">
          <path class="p-rod" d="M240,-4000V-17M1400,-4000V-17"/>
          <rect class="p-pipe" x="-6000" y="-17" width="14000" height="34"/>
          <rect class="p-pipe" x="226" y="-24" width="28" height="48"/><rect class="p-pipe" x="1386" y="-24" width="28" height="48"/>
          <rect class="p-pipe" x="834" y="-26" width="52" height="52"/>
          <path class="p-rod" d="M847,-26V26M873,-26V26"/>
        </g>
        <path id="nfDrops" class="w-drop"/>
      </g>
    </svg>
    <a class="nf-home" href="index.html">Back home<svg data-lt="arrow-right" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a>
  </main>
  <script src="404.js?v={V}"></script>
</body>
</html>
"""
nf_head = head.replace("{TITLE}", "Page not found | Avoca").replace("{DESC}", "This page doesn't exist or has moved.").replace("{ROBOTS}", "noindex").replace("</head>", f'  <link rel="stylesheet" href="404.css?v={V}" />\n</head>')
open("404-bucket.html", "w").write(root(nf_head + "\n" + nf_body))  # earlier take, kept for reference
# 404, the walk-on (variant): a tradesman carries a bucket in, sets it down, it tips toward us and the 404 rises out of the spill.
# Drawn and animated by 404-walk.js; it builds the man and reuses the bucket parts and colors from 404.css.
nw_body = f"""<body class="nf-body">
  <main class="nf nw">
    <a class="nf-brand" href="index.html" aria-label="Avoca home"><span class="nf-logo-i"></span><span class="nf-logo-w"></span></a>
    <h1 class="sr-only">Page not found</h1>
    <svg class="nf-scene nw-scene" viewBox="0 0 1600 1000" aria-hidden="true">
      <defs><clipPath id="nfMouth"><path id="nfMouthClip"/></clipPath><clipPath id="nwDigClip"><rect id="nwDigRect" x="-6000" y="-5000" width="14000" height="6000"/></clipPath></defs>
      <rect id="nwSky" class="nw-sky" x="-6000" y="-5000" width="14000" height="5000"/>
      <path id="nwClouds" class="nw-cloud"/>
      <path id="nwHillsFar" class="nw-hill-far"/><path id="nwHills" class="nw-hill"/>
      <path id="nwShadowMan" class="nw-shadow"/><path id="nwShadowBk" class="nw-shadow"/>
      <path id="nwTongue" class="w-pool"/><path id="nwPool" class="w-pool"/><path id="nwRings" class="w-ring"/>
      <g id="nwManBack"></g>
      <g id="nfBucket">
        <path id="bHandleB" class="b-handle"/>
        <path id="bBody" class="b-body"/>
        <path id="bRib" class="b-line"/>
        <path id="bRimO" class="b-body"/>
        <path id="bMouth" class="b-in"/>
        <g clip-path="url(#nfMouth)">
          <path id="bFloor" class="b-floor"/>
          <path id="bWater" class="w-water"/>
          <path id="bPool" class="w-water"/>
          <path id="bRings" class="w-ring"/>
        </g>
        <path id="bRimI" class="b-line"/>
      </g>
      <path id="nfStream" class="w-pool"/>
      <g id="nwManFront"></g>
      <g clip-path="url(#nwDigClip)"><text id="nwD0" class="nf-4">4</text><text id="nwD1" class="nf-4">0</text><text id="nwD2" class="nf-4">4</text></g>
      <path id="nfDrops" class="w-drop"/>
    </svg>
    <a class="nf-home" href="index.html">Back home<svg data-lt="arrow-right" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a>
  </main>
  <script src="404-walk.js?v={V}"></script>
</body>
</html>
"""
open("404-walk.html", "w").write(root(nf_head + "\n" + nw_body))

# 404: "Wrong address", an Avoca van runner (Chrome's offline game, our own van). The message and buttons are plain HTML;
# 404-van.js draws the game on a reserved canvas and leaves the page alone without JS or with reduced motion.
# the headline 404 as pixel blocks (same 3x5 glyphs as the game's counter); each block drops in on its own delay, then the word fades back
_G = {"4": ["101", "101", "111", "001", "001"], "0": ["111", "101", "101", "101", "111"]}
_rows = ["0".join(_G[c][j] for c in "404") for j in range(5)]
vr_px = '<span class="vr-px" aria-hidden="true">' + "".join(
    f'<i style="grid-area:{j + 1}/{i + 1};--d:{i * 30 + (4 - j) * 22 + (i * 37 + j * 53) % 90}ms"></i>'
    for j, r in enumerate(_rows) for i, b in enumerate(r) if b == "1") + "</span>"
vr_body = f"""<body class="nf-body vr-body">
  <main class="vr">
    <section class="vr-hero">
      <p class="vr-agent" aria-hidden="true"></p>
      <div class="vr-head"><a class="vr-pill" href="index.html" aria-label="Avoca home"><span class="nf-logo-i"></span><span class="nf-logo-w"></span></a><h1 class="vr-title"><span class="vr-sr">404: No Address Found</span>{vr_px}</h1><a class="vr-home" href="index.html">Head back home</a></div>
    </section>
    <div class="vr-stage">
      <canvas class="vr-canvas" role="img" aria-label="Mini game: drive the Avoca van over traffic cones. Press space to start."></canvas>
      <p class="vr-msg" aria-live="polite"></p>
      <div class="vr-over" hidden>
        <p class="vr-over-t">Flat tire</p>
        <button class="vr-restart" type="button" aria-label="Roll again"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square"/></svg></button>
        <p class="vr-over-s"><span class="vr-k-desk">Space to roll again.</span><span class="vr-k-touch">Tap to roll again.</span></p>
      </div>
    </div>
    <p class="vr-hint"><span class="vr-k-desk"><kbd>Space</kbd> to drive, <kbd>&darr;</kbd> to fold the ladder</span><span class="vr-k-touch">Tap the van to drive</span></p>
  </main>
  <script src="404-van.js?v={V}"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js" defer></script>
  <script src="lottie-icons.js?v={V}" defer></script>
</body>
</html>
"""
vr_head = head.replace("{TITLE}", "Page not found | Avoca").replace("{DESC}", "This page doesn't exist or has moved.").replace("{ROBOTS}", "noindex").replace("</head>", f'  <link rel="stylesheet" href="404.css?v={V}" />\n  <link rel="stylesheet" href="404-van.css?v={V}" />\n</head>')
open("404.html", "w").write(root(vr_head + "\n" + vr_body))

print("built", len(docs) + 1, "legal pages + thank-you, success, unqualified, raffle-success, password, error, 404")

# ---------- site index: every page on avoca.ai's sitemap (data/site-index.json) and its state in this prototype ----------
def _js(f): t = open(f).read(); return json.loads(t[t.index("=") + 1:].strip().rstrip(";"))
SI = json.load(open("data/site-index.json"))
BLOG = {b["slug"]: b["title"] for b in _js("data/blog.js")}
CUST = {c["slug"]: c.get("caseStudyTitle") or c.get("title") for c in _js("data/customers.js")}
CLOG = {e["slug"]: e["title"] for e in json.load(open("data/changelog.json"))["entries"]}
IND_ALIAS = {"automotive": "auto", "restoration-services": "restoration", "energy-and-fuel-delivery": "energy"}
MX_PRODUCTS = ["speed-to-lead", "inbound", "outbound", "web-chat", "simple-scheduler", "google-lsa", "coach", "human-in-the-loop", "direct-mail"]
PRODUCTS = [("inbound", "Inbound"), ("outbound", "Outbound"), ("speed-to-lead", "Speed to Lead"), ("google-lsa", "Google LSA"),
            ("simple-scheduler", "Simple Scheduler"), ("web-chat", "Web Chat"), ("coach", "Coach"), ("analytics", "Analytics")]
CORE = {"/": ("Home", "index.html"), "/demo": ("Book a demo", "demo.html"), "/blog": ("Blog", "blog.html"), "/customers": ("Customers", "customers.html"),
        "/changelog": ("Changelog", "changelog.html"), "/careers": ("Careers", "careers.html"), "/industries-we-serve": ("Industries we serve", "/industries/home-services"),
        "/partnership-program": ("Partnership program", "/partners"), "/refer": ("Referral program", "refer.html"), "/refer-a-friend": ("Refer a friend", "/refer")}
OFF_PROTO = {"/internal/success": "internal-success.html", "/internal/thank-you": "internal-thank-you.html", "/internal/unqualified": "unqualified.html",
             "/internal/raffle-success": "raffle-success.html", "/password": "password.html", "(404)": "404.html", "(500)": "error.html",
             "/try-avoca": "talk.html", "/try": "/talk", "/outbound/elite-call": "/outbound", "/media": "podcast.html", "/events": "events.html"}
OFF_TEMPLATE = {"/partners/[slug]": "partner-angi.html", "/compare/[slug]": "compare-avoca-vs-broccoli.html"}
def nice(slug): return {"hvac": "HVAC"}.get(slug) or slug.replace("-", " ").capitalize()
def exists(f): return f and os.path.exists(f.split("?")[0])
def is_redirect(f): return bool(f) and f.startswith("/")  # (Dec 14) live URL redirects to another page of this site

groups = {k: [] for k in ("Core pages", "Products", "Industries", "Customers", "Blog", "Changelog", "Integrations", "Legal", "Utility", "Campaign")}
matrix = {}  # industry -> set(products) with a live page
for u in SI["sitemap"]:
    seg = [x for x in u.split("/") if x]
    if u in CORE:
        t, f = CORE[u]; groups["Core pages"].append((t, u, f, "redirect" if is_redirect(f) else "built" if exists(f) else "todo", "Redirects" if is_redirect(f) else ""))
    elif len(seg) == 1 and seg[0] in dict(PRODUCTS):
        f = f"{seg[0]}.html"; groups["Products"].append((dict(PRODUCTS)[seg[0]], u, f if exists(f) else None, "built" if exists(f) else "todo", ""))
    elif len(seg) == 2 and seg[0] in dict(PRODUCTS):
        matrix.setdefault(seg[1], set()).add(seg[0])
    elif seg[0] == "industries":
        f = f"industry-{IND_ALIAS.get(seg[1], seg[1])}.html"
        groups["Industries"].append((nice(seg[1]), u, f if exists(f) else "/industries/home-services", "built" if exists(f) else "redirect", "" if exists(f) else "Redirects to Home services"))
    elif seg[0] == "customers":
        ok = seg[1] in CUST
        groups["Customers"].append((CUST.get(seg[1]) or nice(seg[1]), u, f"/customers/{seg[1]}" if ok else "/customers", "built" if ok else "redirect", "" if ok else "Not in data/customers.js: redirects to /customers"))
    elif seg[0] == "blog":
        ok = seg[1] in BLOG
        groups["Blog"].append((html.unescape(BLOG.get(seg[1]) or nice(seg[1])), u, f"/blog/{seg[1]}" if ok else "/blog", "built" if ok else "redirect", "" if ok else "Not in data/blog.js: redirects to /blog"))
    elif seg[0] == "changelog":
        ok = seg[1] in CLOG
        groups["Changelog"].append((CLOG.get(seg[1]) or nice(seg[1]), u, f"changelog-post.html?slug={seg[1]}" if ok else None, "built" if ok else "template", ""))
    elif seg[0] == "integrations":
        groups["Integrations"].append((nice(seg[1]).replace("Servicetitan", "ServiceTitan"), u, "integrations.html", "template", "Index built, detail page not yet"))
for o in SI["offSitemap"]:
    p = o["path"]
    if p.startswith("/legal/"):
        f = f"legal/{p[7:]}.html"; st = "built" if exists(f) else "todo"
    elif p in OFF_PROTO: f = OFF_PROTO[p]; st = "redirect" if is_redirect(f) else "built" if exists(f) else "todo"
    elif p == "/partners/[slug]":  # (Dec 14) one page per Sanity partner with a logo (data/partners/*.json)
        f = "/partners/angi"; st = "built"; o = {**o, "note": f"{len(glob.glob('data/partners/*.json'))} partner pages; partners without a logo redirect to /partners"}
    elif p in OFF_TEMPLATE: f = OFF_TEMPLATE[p]; st = "template"
    else: f, st = None, "todo"
    groups[o["group"]].append((o["title"], p, f if exists(f) else None, st, o["note"]))
# (Dec 15) roadmap: fast-follow pages (no indexable page yet) and backlog tasks; kept out of the page tallies
groups["Fast follow"] = [(o["title"], "(no page yet)", None, "todo", o["note"]) for o in SI.get("fastFollow", [])]
groups["Backlog"] = [(o["title"], "(task)", None, "todo", o["note"]) for o in SI.get("backlog", [])]
industries = sorted(matrix)
mx_count = sum(len(v) for v in matrix.values())

LABEL = {"built": "Built", "redirect": "Redirects", "template": "Template only", "todo": "Not built"}
EXT = '<svg data-lt="arrow-right" data-lt-rot="-45" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 9L9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'
def live_link(p):
    if p.startswith("(") or "[" in p: return f'<span class="si-path">{html.escape(p)}</span>'
    return f'<a class="si-path" href="https://www.avoca.ai{p}" target="_blank" rel="noopener">{html.escape(p)}{EXT}</a>'
def row(t, p, f, st, note):
    proto = f'<a class="si-proto" href="{f}">{html.escape(f)}</a>' if f else '<span class="si-proto si-none">None</span>'
    n = f'<span class="si-note">{html.escape(note)}</span>' if note else ""
    q = html.escape(f"{t} {p} {f or ''} {note}".lower(), quote=True)
    return f'<li class="si-row" data-status="{st}" data-q="{q}"><span class="si-title">{html.escape(t)}{n}</span>{live_link(p)}{proto}<span class="si-chip" data-status="{st}">{LABEL[st]}</span></li>'
def group(name, rows, off=False):
    gid = "g-" + re.sub(r"[^a-z]+", "-", name.lower()).strip("-")
    return f'''<section class="si-group" id="{gid}"><header class="si-gh"><h2>{name}</h2><span class="si-count">{len(rows)}</span></header>
      <ul class="si-list"><li class="si-row si-head" aria-hidden="true"><span>Page</span><span>Live URL</span><span>Prototype</span><span>Status</span></li>{"".join(row(*r) for r in rows)}</ul></section>'''
def _mx_built(p, ind): return os.path.exists(f"industry-{IND_ALIAS.get(ind, ind)}-{p}.html")
mx_built = sum(1 for i in matrix for p in matrix[i] if _mx_built(p, i))
cells = lambda ind: "".join(((f'<a class="si-cell on" href="/{p}/{ind}" title="/{p}/{ind}: built" aria-label="/{p}/{ind}"></a>' if _mx_built(p, ind) else
                             f'<a class="si-cell rd" href="/{p}/{ind}" title="/{p}/{ind}: redirects to /{p}" aria-label="/{p}/{ind}"></a>') if p in matrix[ind] else '<span class="si-cell" aria-hidden="true"></span>') for p, _ in PRODUCTS)
mx = f'''<section class="si-group si-mx-group" id="g-product-industry" data-status="built"><header class="si-gh"><h2>Product × industry</h2><span class="si-count">{mx_count}</span></header>
      <p class="si-lede">{mx_count} live URLs: {mx_built} built (filled), {mx_count - mx_built} redirect to the product page (outlined).</p>
      <div class="si-mx" style="--cols:{len(PRODUCTS)}"><span></span>{"".join(f'<span class="si-mx-h">{l}</span>' for _, l in PRODUCTS)}
      {"".join(f'<span class="si-mx-r">{nice(i)}</span>{cells(i)}' for i in industries)}</div></section>'''

# (Dec 11) integrations is hidden from launch: no rows link to it or its /integrations/* children
HIDE = lambda r: "/integrations" in str(r[1]) or (r[2] or "").startswith("integrations")
for k in list(groups): groups[k] = [r for r in groups[k] if not HIDE(r)]
sitemap_rows = [r for k in ("Core pages", "Products", "Industries", "Customers", "Blog", "Changelog") for r in groups[k]]
off_rows = [r for k in ("Legal", "Utility", "Campaign") for r in groups[k]]
allrows = sitemap_rows + off_rows
tally = {s: sum(1 for r in allrows if r[3] == s) for s in LABEL}
tally["built"] += mx_built; tally["redirect"] += mx_count - mx_built
total = len(allrows) + mx_count
stat = lambda n, l, s="": f'<div class="si-stat"{f" data-status={chr(34)}{s}{chr(34)}" if s else ""}><b>{n}</b><span>{l}</span></div>'
filters = "".join(f'<button type="button" class="si-f{" on" if k == "all" else ""}" data-f="{k}">{l}</button>' for k, l in (("all", "All"), ("built", "Built"), ("redirect", "Redirects"), ("template", "Template only"), ("todo", "Not built")))
import datetime as _dt
def _toc_li(k, n): return f'<li><a href="#g-{re.sub(r"[^a-z]+", "-", k.lower()).strip("-")}">{html.escape(k)} <span>{n}</span></a></li>'
si_toc = ('<aside class="lg-toc"><p class="lg-toc-h">On the sitemap</p><nav aria-label="Sitemap sections"><ul>'
          + "".join(_toc_li(k, len(groups[k])) for k in ("Core pages", "Products", "Industries")) + _toc_li("Product × industry", mx_count)
          + "".join(_toc_li(k, len(groups[k])) for k in ("Customers", "Blog", "Changelog"))
          + '</ul></nav><p class="lg-toc-h si-toc-h2">Off the sitemap</p><nav aria-label="Off-sitemap sections"><ul>'
          + "".join(_toc_li(k, len(groups[k])) for k in ("Legal", "Utility", "Campaign"))
          + '</ul></nav><p class="lg-toc-h si-toc-h2">Roadmap</p><nav aria-label="Roadmap sections"><ul>'
          + "".join(_toc_li(k, len(groups[k])) for k in ("Fast follow", "Backlog")) + "</ul></nav></aside>")
snap = _dt.date.fromisoformat(SI["snapshot"]).strftime("%b %-d, %Y")
body = f'''
  <main class="legal-page si-page">
    <section class="lg-head bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <h1>Site index</h1>
        <p class="lg-date">Every page on avoca.ai, and where it stands in this prototype. Sitemap snapshot {snap}.</p>
        <div class="si-stats">{stat(total, "Pages")}{stat(tally["built"], "Built", "built")}{stat(tally["redirect"], "Redirects", "redirect")}{stat(tally["template"], "Template only", "template")}{stat(tally["todo"], "Not built", "todo")}</div>
      </div>
    </section>
    <section class="lg-doc si-body bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap lg-layout">
        {si_toc}
        <div class="lg-main">
        <div class="si-bar"><div class="si-filters" role="group" aria-label="Filter by status">{filters}</div>
          <label class="si-search"><input type="search" placeholder="Search pages" aria-label="Search pages" autocomplete="off"></label></div>
        <h2 class="si-part">On the sitemap <span>{len(SI["sitemap"])}</span></h2>
        {"".join(group(k, groups[k]) for k in ("Core pages", "Products", "Industries"))}
        {mx}
        {"".join(group(k, groups[k]) for k in ("Customers", "Blog", "Changelog"))}
        <h2 class="si-part">Off the sitemap, still needed <span>{len(off_rows)}</span></h2>
        {"".join(group(k, groups[k]) for k in ("Legal", "Utility", "Campaign"))}
        <h2 class="si-part">Roadmap <span>{len(groups["Fast follow"]) + len(groups["Backlog"])}</span></h2>
        {"".join(group(k, groups[k]) for k in ("Fast follow", "Backlog"))}
        <p class="si-empty" hidden>No pages match.</p>
        </div>
      </div>
    </section>
  </main>
'''
open("site-index.html", "w").write(page("Site index | Avoca", "Every page on avoca.ai and where it stands in the prototype.", body, "site-index.js?v=" + V).replace(
    'href="/legal.css?v=' + V + '" />', 'href="/legal.css?v=' + V + '" />\n  <link rel="stylesheet" href="/site-index.css?v=' + V + '" />'))
print(f"built site-index.html: {total} pages ({tally['built']} built, {tally['template']} template only, {tally['todo']} not built)")

# (Dec 14) live URLs: internal links -> www.avoca.ai paths, <base href="/"> (see liveurls.py)
import liveurls as _lu
print(f"live URLs: relinked {_lu.relink_files(sorted(glob.glob('*.html')) + sorted(glob.glob('legal/*.html')))} pages")

# (Dec 16) go-live SEO pass, always last: www.avoca.ai og/canonical tags, sitemap.xml, robots.txt (seo.py)
import seo as _seo
_seo.run()
