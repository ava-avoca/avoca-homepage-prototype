"""Builds customers.html (CMS home) and customer.html (CMS story) from index.html's shared chrome
(head, nav, mobile menu, industries ticker, Book a Demo, footer). Re-run after changing those parts of index.html."""
import re
src = open("index.html").read()
# Solutions menu spotlight: the latest changelog entry (rewrites the marked block in index.html so every page's nav carries it)
import json as _json_cl, html as _html_cl, re as _re_cl
_cl0 = [e for e in _json_cl.load(open("data/changelog.json"))["entries"] if e["type"] != "Webinar" and "webinar" not in e["title"].lower()][0]
_cli = _cl0.get("image", "")
_CL_HEAD = {"custom-capacity-booking-windows": "Custom Capacity"}  # short spotlight headers; default: the title before its colon
import json as _json_il, os as _os_il
_IND_LOGOS = _json_il.load(open("data/ind-logos.json")) if _os_il.path.exists("data/ind-logos.json") else {}
# (Dec 16) Esteban: a trade with fewer than 6 cleared logos of its own (roofing, auto, restoration, movers, junk removal...) is topped up with HVAC's, biggest first (Ava's cleared, non-churned list), so every industry page has a logo strip
_LOGO_MIN = 6
for _k, _v in list(_IND_LOGOS.items()):
    if _k != "hvac" and len(_v) < _LOGO_MIN and _IND_LOGOS.get("hvac"):
        _have = {x["name"] for x in _v}
        _IND_LOGOS[_k] = _v + [dict(x, fill="hvac") for x in _IND_LOGOS["hvac"] if x["name"] not in _have][: _LOGO_MIN - len(_v)]

_LOGO_M = _json_il.load(open("data/logo-metrics.json")) if _os_il.path.exists("data/logo-metrics.json") else {}
def _logo_size(src):
    # (Dec 16) optical normalising: every logo gets the same visual weight. Ink box area is held constant
    # (wide wordmarks get shorter, square marks taller), heavy/dense marks are trimmed, then clamped.
    # data/logo-metrics.json = ink box + ink pixel count per file at 200px tall (scratchpad measure.mjs).
    m = _LOGO_M.get(src.split("?")[0])
    if not m: return ""
    ar = m["bw"] / m["bh"]; dens = m["ink"] / (m["bw"] * m["bh"])
    ih = (2600 / ar) ** 0.5 * (0.4 / dens) ** 0.5      # ink height in px
    ih = max(14, min(40, ih)); iw = ih * ar
    if iw > 150: ih, iw = 150 / ar, 150
    eh = ih * m["H"] / m["bh"]; ew = eh * m["W"] / m["H"]   # element box, incl. the file's own padding
    return f' style="--lh:{eh:.1f}px;--lw:{ew:.1f}px"'

def _static_logos(pairs, html):
    # (Dec 16) Esteban: industry pages have only a few logos per trade, so they sit still in one centred row (each logo once, no loop)
    imgs = "".join(f'<img loading="lazy" src="{s}" alt="{_h.escape(a)}"{_logo_size(s)} />' for s, a in dict.fromkeys(pairs))
    html = re.sub(r'<div class="v3-logo-track">.*?</div></div>', lambda m: f'<div class="v3-logo-track"><div class="v3-logo-run">{imgs}</div></div>', html, count=1, flags=re.S)
    return re.sub(r'class="v3-logos( [^"]*)?"', lambda m: f'class="v3-logos{m.group(1) or ""} v3-logos-static"', html, count=1)

if "cdn.sanity.io" in _cli: _cli = _cli.split("?")[0] + "?w=460&h=316&fit=crop&auto=format"
_cl_spot = f'''<!--cl-spot: filled from data/changelog.json by build-pages.py (latest entry)-->
            <a href="changelog-post.html?slug={_html_cl.escape(_cl0["slug"])}" class="np-col np-spot np-spot-sol">
              <span class="np-spot-label">Changelog <span class="np-sq" aria-hidden="true"><svg class="np-sq-ar" data-lt="arrow-right" data-lt-rot="-45" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span></span>
              <span class="np-spot-title">{_html_cl.escape(_CL_HEAD.get(_cl0["slug"], _cl0["title"].split(":")[0]))}</span>
              {f'<span class="np-spot-body">{_html_cl.escape(_cl0["desc"])}</span>' if _cl0.get("desc") else ""}
              <span class="np-spot-img">{f'<img src="{_html_cl.escape(_cli)}" alt="" />' if _cli else ""}</span>
            </a>
            <!--/cl-spot-->'''
_src2 = _re_cl.sub(r"<!--cl-spot:.*?<!--/cl-spot-->", lambda m: _cl_spot, src, count=1, flags=_re_cl.S)
if _src2 != src: src = _src2; open("index.html", "w").write(src)
L = src.split("\n")
def block(start_pat, end_pat, inclusive=True):
    i = next(k for k, l in enumerate(L) if re.search(start_pat, l))
    j = next(k for k in range(i + 1, len(L)) if re.search(end_pat, L[k]))
    return "\n".join(L[i:j + 1 if inclusive else j])
head = src[:src.index("</head>")]
head = re.sub(r"<title>.*?</title>", "<title>{TITLE}</title>", head)
head = head.replace('<link rel="stylesheet" href="features/rings-lib.css?v=16" />\n', "")
head += '  <link rel="stylesheet" href="customers.css?v={V}" />\n</head>'
# film sound toggle, top right (customers Early adopters)
EARLY_SND = '      <button type="button" class="ch-early-snd" data-snd aria-label="Unmute video" aria-pressed="false"><svg class="snd-off" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM144,207.64,84.91,161.69A7.94,7.94,0,0,0,80,160H32V96H80a7.94,7.94,0,0,0,4.91-1.69L144,48.36ZM245.66,149.66a8,8,0,0,1-11.32,11.32L216,142.63,197.66,161a8,8,0,0,1-11.32-11.32L204.69,131.3l-18.35-18.34a8,8,0,0,1,11.32-11.32L216,120l18.34-18.35a8,8,0,0,1,11.32,11.32L227.31,131.3Z"/></svg><svg class="snd-on" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M155.51,24.81a8,8,0,0,0-8.42.88L77.25,80H32A16,16,0,0,0,16,96v64a16,16,0,0,0,16,16H77.25l69.84,54.31A8,8,0,0,0,160,224V32A8,8,0,0,0,155.51,24.81ZM144,207.64,84.91,161.69A7.94,7.94,0,0,0,80,160H32V96H80a7.94,7.94,0,0,0,4.91-1.69L144,48.36Zm54-106.08a40,40,0,0,1,0,52.88,8,8,0,0,1-12-10.58,24,24,0,0,0,0-31.72,8,8,0,0,1,12-10.58ZM248,128a79.9,79.9,0,0,1-20.37,53.34,8,8,0,0,1-11.92-10.67,64,64,0,0,0,0-85.33,8,8,0,1,1,11.92-10.67A79.83,79.83,0,0,1,248,128Z"/></svg></button>\n'
EARLY_CTL = '''      <div class="ch-early-ctl">
        <button type="button" data-v="pause" aria-label="Pause video" aria-pressed="false"><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z"/></svg></button>
        <button type="button" data-v="play" aria-label="Play video" aria-pressed="false"><svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg></button>
      </div>
'''
# customers film: one pause / play toggle (Dec 11), the play button dropped; the pause square shows a play icon while paused
_pl = re.search(r'<button type="button" data-v="play".*?</button>', EARLY_CTL, re.S).group(0)
_pl_svg = re.search(r'<svg.*?</svg>', _pl, re.S).group(0).replace('<svg ', '<svg class="i-play" ', 1)
EARLY_CTL_CH = re.sub(r'\s*<button type="button" data-v="play".*?</button>', '', EARLY_CTL, flags=re.S)
EARLY_CTL_CH = EARLY_CTL_CH.replace('data-v="pause"', 'data-v="pause" data-toggle', 1).replace('</svg></button>', '</svg>' + _pl_svg + '</button>', 1).replace('<svg viewBox', '<svg class="i-pause" viewBox', 1)
EARLY_CTL_CH = EARLY_CTL_CH.replace('M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z', 'M200,32H160a16,16,0,0,0-16,16V208a16,16,0,0,0,16,16h40a16,16,0,0,0,16-16V48A16,16,0,0,0,200,32Zm0,176H160V48h40ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Zm0,176H56V48H96Z').replace('M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z', 'M232.4,114.49,88.32,26.35a16,16,0,0,0-16.2-.3A15.86,15.86,0,0,0,64,40V216a15.86,15.86,0,0,0,8.12,13.95,16,16,0,0,0,16.2-.3L232.4,141.51a15.81,15.81,0,0,0,0-27ZM80,215.94V40l143.83,88Z')  # Phosphor regular, matching the speaker icon
# (Dec 13) Lordicon: the customers film's pause/play toggle is one play↔pause Lottie (on while playing: early.js sets aria-pressed="false"
# on the pause button while the film plays); the sound toggle is the volume Lottie, muted while aria-pressed="false". Demo's play button plays on hover.
EARLY_CTL_CH = re.sub(r'(<button type="button" data-v="pause" data-toggle[^>]*>).*?(</button>)', r'\1<svg class="vid-pp" data-lt="play-pause" data-lt-toggle="morph-pause" data-lt-watch="aria-pressed=false" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor"/></svg>\2', EARLY_CTL_CH, count=1, flags=re.S)
EARLY_CTL = EARLY_CTL.replace('<button type="button" data-v="play" aria-label="Play video" aria-pressed="false"><svg viewBox', '<button type="button" data-v="play" aria-label="Play video" aria-pressed="false"><svg data-lt="play" viewBox', 1)
nav = block(r'<nav class="nav" id="siteNav"', r"^      </nav>")
nav = nav.replace('<a class="brand" href="#"', '<a class="brand" href="index.html"').replace('class="nav-link nav-item nav-customers">', 'class="nav-link nav-item nav-customers" href="customers.html">').replace('href="#" class="nav-link nav-item nav-customers"', 'class="nav-link nav-item nav-customers" href="customers.html"')
mmenu = block(r'<div class="m-menu" id="mMenu"', r"^  </div>")
nav, mmenu = (x.replace("https://www.avoca.ai/events", "events.html") for x in (nav, mmenu))  # the events page is built here now
nav, mmenu = (x.replace("https://www.avoca.ai/partnership-program", "partners.html") for x in (nav, mmenu))  # Become a Partner is built here now
# (Dec 14) the industries carousel that held the ticker is in the vault; other pages still use the ticker, so read it from the archive copy
_tl = open("archive/home-industries-carousel.html").read().split("\n")
_ti = next(k for k, l in enumerate(_tl) if re.search(r'<div class="ticker st-ticker"', l)); _tj = next(k for k in range(_ti + 1, len(_tl)) if re.search(r"^    </div>", _tl[k]))
ticker = "\n".join(_tl[_ti:_tj + 1])
cta = block(r'<section class="cta"', r"^  </section>")
footer = block(r'<footer class="site-ft[^"]*">', r"</footer>")
footer = footer.replace("https://www.avoca.ai/blog", "blog.html")  # the Newsroom is built here now
footer = footer.replace("https://www.avoca.ai/try-avoca", "talk.html")  # Talk to our AI is built here now
footer = footer.replace("https://www.avoca.ai/media", "podcast.html")  # the podcast page is built here now
footer = footer.replace("https://www.avoca.ai/demo", "demo.html")  # Book a Demo is built here now
footer = footer.replace("https://www.avoca.ai/partnership-program", "partners.html")  # Become a Partner is built here now
footer = footer.replace("https://www.avoca.ai/refer", "refer.html")  # the Referral Program is built here now
top = f'''<body class="cms">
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
tail = f'''
{cta}
{footer}
  <script src="btn.js?v=25"></script>
  <script src="nav.js?v=1794969015"></script>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>
  <script src="data/customers.js?v={{V}}"></script>
  <script src="customers.js?v={{V}}"></script>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>
  <script src="early.js?v={{V}}"></script>
  <script src="listen.js?v={{V}}"></script>
  <script src="free-email-domains.js?v=1" defer></script>
  <script src="cta-form.js?v=19"></script>
  <script src="sky.js?v=1"></script>
  <script src="stripes.js"></script>
  <script src="footer-mark.js?v=7"></script>
  <script src="mobile.js?v=55"></script>
  <script src="devgrid.js?v=6"></script>
  <script src="tokens-model.js?v=2"></script>
  <script src="tokens-panel.js?v=6"></script>
  <script src="layout-editor.js?v=5"></script>
</body>
</html>
'''
V = "490"  # bumped Dec 16 (refer page: standard form fields, +$600, bottom-aligned form, Back beside Submit, arrow box blue; /api/subscribe HubSpot CRM upsert)
home = head.replace("{TITLE}", "Customers | Avoca") + "\n" + top + '''
  <main class="cms-home" id="cmsHome">
    <section class="ch-hero">
      <div class="cms-wrap">
        <header class="ch-head"><h1>Trusted by leading trades businesses</h1></header>
        <div class="ch-feature" id="chFeature"></div>
      </div>
    </section>
''' + ticker + '''
    <section class="ch-early" id="chEarly" aria-label="Our customers, in their own words">
      <video muted loop playsinline preload="none" data-src="assets/customers/early-adopters.mp4?v=2" poster="assets/customers/early-adopters-poster.jpg?v=2" aria-hidden="true"></video>
      <div class="ch-early-scrim" aria-hidden="true"></div>
      <div class="ch-early-copy"><h2><span class="ch-early-l1">Our Customers,</span> In Their Own Words</h2></div>
      <div class="ch-quote" id="chQuotes" role="region" aria-roledescription="carousel" aria-label="Customer quotes" tabindex="-1"></div>
''' + EARLY_SND + EARLY_CTL_CH + '''    </section>
    <section class="ch-list ch-list-dark">
      <div class="cms-wrap">
        <div class="cp-bento cp-bx ch-bx"><!--CUST_BX--></div>
      </div>
    </section>
    <!-- more customers, blog style (Dec 11): industry chips, search, product filter, sort, grid / list (customers.js + blog.css) -->
    <section class="bl-list ch-more blog-home bp" data-frame="on">
      <div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
      <div class="cms-wrap">
        <h2 class="ch-h2 ch-more-h">More Customer Stories</h2>
        <div class="bl-bar">
          <div class="bl-topics" id="blTopics" role="group" aria-label="Filter by industry"></div>
          <div class="bl-tools">
            <label class="bl-search" id="blSearchWrap"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.4 10.4L14 14" stroke="currentColor" stroke-width="1.3"/></svg><input type="search" id="blSearch" placeholder="Search" aria-label="Search customers" autocomplete="off"></label>
            <div class="bl-pop bl-pop-ind"><button type="button" class="bl-tool" id="blIndBtn" aria-expanded="false" aria-controls="blIndMenu"><span id="blIndLbl">Industries</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button><div class="bl-menu" id="blIndMenu" role="menu" hidden></div></div>
            <div class="bl-pop"><button type="button" class="bl-tool" id="blFilterBtn" aria-expanded="false" aria-controls="blFilterMenu">Filter<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4.5h7M12 4.5h2M2 11.5h2M7 11.5h7" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="10.5" cy="4.5" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="5.5" cy="11.5" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button><div class="bl-menu" id="blFilterMenu" role="menu" hidden></div></div>
            <div class="bl-pop"><button type="button" class="bl-tool" id="blSortBtn" aria-expanded="false" aria-controls="blSortMenu"><span id="blSortLbl">Sort</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button><div class="bl-menu" id="blSortMenu" role="menu" hidden></div></div>
            <div class="bl-views" role="group" aria-label="Layout"><button type="button" class="bl-view" data-view="grid" aria-pressed="true" aria-label="Grid view"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"/></svg></button><button type="button" class="bl-view" data-view="list" aria-pressed="false" aria-label="List view"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.5h1.5M5.5 3.5H14M2 8h1.5M5.5 8H14M2 12.5h1.5M5.5 12.5H14" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button></div>
          </div>
        </div>
        <div class="bl-empty ch-empty" id="blEmpty" hidden><span class="ch-empty-ic" aria-hidden="true"><svg viewBox="0 0 256 256"><path fill="currentColor" d="M229.66,218.34l-50.07-50.06a88.11,88.11,0,1,0-11.31,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z"/></svg></span><p>No stories match that yet. Try another industry or search.</p></div>
        <div class="bl-grid" id="blGrid"></div>
        <div class="bl-more" id="blMoreWrap"><button type="button" class="btn" data-variant="shift" data-tone="navy" id="blMore">Load more</button></div>
      </div>
    </section>
    <section class="ch-trades bp" data-frame="on">
      <div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
      <div class="cms-wrap ch-trades-in">
        <div><h2 class="ch-h2">Built for every trade</h2><p>See how Avoca powers teams across service industries.</p></div>
        <div class="ch-trade-list" id="chTrades"></div>
      </div>
    </section>
  </main>
''' + tail
story = head.replace("{TITLE}", "Customer story | Avoca") + "\n" + top + '''
  <main class="cms-story" id="cmsStory">
    <section class="cs-top">
      <div class="cms-wrap cs-layout">
        <aside class="cs-side" id="csSide"></aside>
        <div class="cs-main">
          <h1 class="cs-title" id="csTitle"></h1>
          <p class="cs-lede" id="csLede"></p>
          <div class="cs-media" id="csMedia"></div>
          <div class="cs-stats" id="csStats"></div>
          <article class="cs-body" id="csBody"></article>
        </div>
      </div>
    </section>
    <section class="cs-more bp" data-frame="on">
      <div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
      <div class="cms-wrap"><h2 class="ch-h2">More Stories</h2><div class="mc-tags" id="csMoreTags" role="group" aria-label="Matching on"></div><p class="mc-empty" id="csMoreEmpty" hidden>Stories from home service teams running on Avoca.</p><div class="bl-grid mc-grid" id="csMore"></div></div>
    </section>
  </main>
''' + tail
guide = head.replace("{TITLE}", "Styles | Avoca").replace("</head>", '  <link rel="stylesheet" href="buttons.css?v={V}" />\n  <link rel="stylesheet" href="styles-page.css?v={V}" />\n</head>') + "\n" + '<body class="cms sg-body">\n' + '''
  <main class="sg-page"><div class="sg-app" id="sgRoot"></div></main>
''' + '''
  <script src="tokens-model.js?v={V}"></script>
  <script src="styles-page.js?v={V}"></script>
  <script src="mobile.js?v=55"></script>
</body>
</html>
'''
open("styles.html", "w").write(guide.replace("{V}", V))
open("customers.html", "w").write(home.replace('<link rel="stylesheet" href="customers.css', '<link rel="stylesheet" href="compare.css?v={V}" />\n  <link rel="stylesheet" href="blog.css?v={V}" />\n  <link rel="stylesheet" href="customers.css', 1).replace("{V}", V))
open("customer.html", "w").write(story.replace('<link rel="stylesheet" href="customers.css', '<link rel="stylesheet" href="blog.css?v={V}" />\n  <link rel="stylesheet" href="customers.css', 1).replace("{V}", V))
print("built customers.html, customer.html, styles.html")

# ---------------- Blog (Newsroom): index + post, same chrome as Customers ----------------
# data/blog.js comes from fetch-blog.py + extract-blog.py; blog.js renders both pages.
FRAME = '<div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>'
bhead = head.replace("</head>", '  <link rel="stylesheet" href="blog.css?v={V}" />\n</head>')
btail = tail.replace('  <script src="data/customers.js?v={V}"></script>\n  <script src="customers.js?v={V}"></script>\n',
                     '  <script src="data/blog.js?v={V}"></script>\n  <script src="customers.js?v={V}"></script>\n  <script src="blog.js?v={V}"></script>\n')
assert btail != tail, "blog: script swap did not apply"
trades = f"""    <section class="ch-trades bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap ch-trades-in">
        <div><h2 class="ch-h2">Built for every trade</h2><p>See how Avoca powers teams across service industries.</p></div>
        <div class="ch-trade-list" id="chTrades"></div>
      </div>
    </section>"""
SEARCH_ICO = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.4 10.4L14 14" stroke="currentColor" stroke-width="1.3"/></svg>'
blog_home = bhead.replace("{TITLE}", "Blog | Avoca") + "\n" + top + f"""
  <main class="blog-home" id="blogHome">
    <section class="bl-hero bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <header class="bl-head"><h1>Avoca Blog</h1><p>AI strategy, product updates and stories from the field.</p></header>
        <div id="blFeature"></div>
      </div>
    </section>
    <section class="bl-list bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <div class="bl-bar">
          <div class="bl-topics" id="blTopics" role="group" aria-label="Filter by topic"></div>
          <div class="bl-tools">
            <label class="bl-search" id="blSearchWrap">{SEARCH_ICO}<input type="search" id="blSearch" placeholder="Search" aria-label="Search articles" autocomplete="off"></label>
            <div class="bl-pop bl-pop-ind"><button type="button" class="bl-tool" id="blTopBtn" aria-expanded="false" aria-controls="blTopMenu"><span id="blTopLbl">Topics</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button><div class="bl-menu" id="blTopMenu" role="menu" hidden></div></div>
            <div class="bl-pop"><button type="button" class="bl-tool" id="blFilterBtn" aria-expanded="false" aria-controls="blFilterMenu">Filter<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4.5h7M12 4.5h2M2 11.5h2M7 11.5h7" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="10.5" cy="4.5" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="5.5" cy="11.5" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button><div class="bl-menu" id="blFilterMenu" role="menu" hidden></div></div>
            <div class="bl-pop"><button type="button" class="bl-tool" id="blSortBtn" aria-expanded="false" aria-controls="blSortMenu"><span id="blSortLbl">Sort</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button><div class="bl-menu" id="blSortMenu" role="menu" hidden></div></div>
            <div class="bl-views" role="group" aria-label="Layout"><button type="button" class="bl-view" data-view="grid" aria-pressed="true" aria-label="Grid view"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M2 2h5v5H2zM9 2h5v5H9zM2 9h5v5H2zM9 9h5v5H9z"/></svg></button><button type="button" class="bl-view" data-view="list" aria-pressed="false" aria-label="List view"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 3.5h1.5M5.5 3.5H14M2 8h1.5M5.5 8H14M2 12.5h1.5M5.5 12.5H14" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button></div>
          </div>
        </div>
        <p class="bl-empty" id="blEmpty" hidden>No articles match that yet. Try another topic or search.</p>
        <div class="bl-grid" id="blGrid"></div>
        <div class="bl-more" id="blMoreWrap"><button type="button" class="btn" data-variant="shift" data-tone="navy" id="blMore">Load more</button></div>
      </div>
    </section>
{trades}
  </main>
""" + btail
blog_post = bhead.replace("{TITLE}", "Article | Avoca") + "\n" + top + f"""
  <main class="cms-story blog-post" id="blogPost">
    <section class="cs-top">
      <div class="cms-wrap cs-layout">
        <aside class="cs-side" id="csSide"></aside>
        <div class="cs-main">
          <header class="bp-head">
            <h1 class="cs-title" id="csTitle"></h1>
          <p class="cs-lede" id="csLede"></p>
            <p class="bp-dek" id="bpDek"></p>
            <div class="bp-actions"><div id="lsSlot"></div></div>
          </header>
          <figure class="bp-fig bp-lead" id="bpLead"></figure>
          <div class="cs-rule" aria-hidden="true"><i></i><i></i></div>
          <article class="cs-body bp-body" id="csBody"></article>
          <section class="bp-authors" id="bpAuthors" aria-label="Written by"></section>
        </div>
      </div>
    </section>
    <section class="cs-more bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap"><h2 class="ch-h2">Related articles</h2><div class="mc-tags" id="bpTags" role="group" aria-label="Matching on"></div><p class="mc-empty" id="bpEmpty" hidden>The latest from the newsroom.</p><div class="bl-grid bl-related mc-grid" id="bpRelated"></div></div>
    </section>
  </main>
""" + btail
open("blog.html", "w").write(blog_home.replace("{V}", V))
open("blog-post.html", "w").write(blog_post.replace("{V}", V))
print("built blog.html, blog-post.html")

# ---------------- Talk to our AI: a full-screen takeover (own bar, no site nav or footer). Each voice is a generative object on a
# canvas with its own ground (navy, bright blue, rust); swiping between them blends the ground. Listen drives the object from
# the voice's audio (assets/talk/<slug>.mp3, local so it can be analysed). Then your info, then the call. Behaviour in talk.js.
thead = head.replace("</head>", '  <link rel="stylesheet" href="talk.css?v={V}" />\n</head>')
TX_CLOSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
STEP_LABELS = ["Pick a voice", "Your details", "Take the call"]
steps = "".join(f'<li data-step="{i}"><span>0{i}</span>{l}</li>' for i, l in enumerate(STEP_LABELS, 1))
talk = thead.replace("{TITLE}", "Talk to Avoca's AI CSR | Avoca") + "\n" + f"""<body class="vox-body">
  <main class="vox" id="vox" data-step="1">
    <canvas class="vox-cv" id="voxCv" aria-hidden="true"></canvas>
    <header class="vox-bar">
      <a class="vox-logo" href="index.html" aria-label="Avoca home"></a>
      <ol class="vox-steps" id="voxSteps" aria-label="Demo progress">{steps}</ol>
      <a class="vox-close" href="index.html" aria-label="Close">{TX_CLOSE}</a>
    </header>

    <section class="vox-pick" id="voxPick" aria-roledescription="carousel" aria-label="Voices">
      <div class="vox-copy">
        <h1 class="vox-name"><span id="voxName"></span></h1>
        <ul class="vox-blurb" id="voxBlurb" aria-live="polite"></ul>
      </div>
      <div class="vox-lwrap">
        <button type="button" class="vox-listen" id="voxListen"><i class="vox-li"><svg viewBox="0 0 256 256" aria-hidden="true" data-lt="play-pause" data-lt-toggle="morph-pause" data-lt-watch="class:on" data-lt-scope=".vox-listen" data-lt-hover="hover-pinch"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg><b class="vox-pause" aria-hidden="true"></b></i><span class="vox-ll">Listen</span><b class="vox-lp" aria-hidden="true"></b></button>
        <span class="vox-key" aria-hidden="true">press space</span>
      </div>
      <div class="vox-acts">
        <button type="button" class="btn vox-go" id="voxGo" data-variant="block" data-blk="in" data-blk-lock data-tone="cream" data-size="lg"><span class="btn-label"></span><span class="btn-blk" aria-hidden="true"><svg class="btn-blk-ar" data-lt="arrow-right" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span></button>
      </div>
      <div class="vox-pager"><p>Swipe to hear another voice</p><ol id="voxDots"></ol></div>
    </section>

    <section class="vox-form" id="voxForm" aria-label="Your details" hidden></section>
    <section class="vox-call" id="voxCall" aria-label="The call" hidden></section>
  </main>
  <script src="btn.js?v=25"></script>
  <script src="data/talk.js?v={{V}}"></script>
  <script src="talk.js?v={{V}}"></script>
  <script src="free-email-domains.js?v=1" defer></script>
  <script src="cta-form.js?v={{V}}"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js"></script>
  <script src="lottie-icons.js?v={{V}}"></script>
</body>
</html>
"""
open("talk.html", "w").write(talk.replace("{V}", V))
print("built talk.html")
# (Dec 14) /internal/thank-you and /internal/success (live: avoca-next (site)/internal/*, TryAvocaQuick): the Talk to AI flow in
# "quick" mode, where a greeting heads the voice picker and step 2 asks for a phone number only. noindex, as on live.
# Files sit at the root (internal-*.html) so every relative asset path still works; vercel.json rewrites the live URLs to them.
for _slug, _greet, _desc, _title, _intro in [
    ("thank-you", "Thank You!", "Looking forward to connect! Want to try our AI voice out now?", "Thank You | Avoca", "Thank you"),
    ("success", "Success!", "Looking forward to the call! Want to try our AI voice out now?", "Success | Avoca", "Success")]:
    _q = talk.replace("<title>Talk to Avoca's AI CSR | Avoca</title>", f"<title>{_title}</title>", 1)
    _q = _q.replace("</head>", '  <meta name="robots" content="noindex" />\n</head>', 1)
    _q = _q.replace('<main class="vox" id="vox" data-step="1">', '<main class="vox vox-quick" id="vox" data-step="1" data-quick>', 1)
    # (Dec 16) Esteban: the visible greeting header is gone (the intro says it); a screen-reader h1 keeps the page titled
    # (Dec 16) Esteban: a full-screen intro first ("Thank you" / "Success", then "Experience the AI"), then the page loads in (talk.css .vox-intro)
    _q = _q.replace('data-step="1" data-quick>', f'data-step="1" data-quick>\n    <div class="vox-intro" aria-hidden="true"><p class="vi-a">{_intro}</p><p class="vi-b">Experience our AI</p></div>', 1)
    _q = _q.replace('<h1 class="vox-name"><span id="voxName"></span></h1>', '<p class="vox-name"><span id="voxName"></span></p>', 1)
    _q = _q.replace('    <section class="vox-pick" id="voxPick"', f'    <h1 class="vox-greet-sr">{_intro}. Experience our AI</h1>\n    <section class="vox-pick" id="voxPick"', 1)
    _q = _q.replace("<span>02</span>Your details", "<span>02</span>Your number", 1)
    assert "vox-greet-sr" in _q and "data-quick" in _q and "vox-intro" in _q
    open(f"internal-{_slug}.html", "w").write(_q.replace("{V}", V))
    print(f"built internal-{_slug}.html")

# ---------------- Podcast (Trade Secrets): full-page like avoca.ai/media (own top bar, no site nav), then a film that grows to
# full screen as you scroll (as on /attract), then the episode details + picker, then the site footer. Data: data/podcast.js.
phead = head.replace("</head>", '  <link rel="stylesheet" href="podcast.css?v={V}" />\n</head>')
ptail = f"""
{footer}
  <script src="btn.js?v=25"></script>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js" defer></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js"></script>
  <script src="lottie-icons.js?v={{V}}"></script>
  <script src="data/podcast.js?v={{V}}"></script>
  <script src="podcast.js?v={{V}}"></script>
  <script src="footer-mark.js?v=7"></script>
</body>
</html>
"""
ARR_R = '<svg viewBox="0 0 16 16" aria-hidden="true" data-lt="arrow-right"><path d="M3 8h10M8.8 3.8L13 8l-4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
ARR_L = '<svg viewBox="0 0 16 16" aria-hidden="true" data-lt="arrow-right" data-lt-flip><path d="M13 8H3M7.2 3.8L3 8l4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
CLOSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
# ---- below the fold on the podcast + events pages: the PE page's story section (photo behind, a card with tabs that switch
# it, careers.css + segments.css + segments.js) fading into its customer-stories band (the compare pages' bento, compare.css).
# Everything comes from the page's own data: episode / event names, summaries, dates and stills. No invented figures.
import json as _pj, html as _ph
def _jsdata(path):
    t = open(path).read(); return _pj.loads(t[t.index("=") + 1:].strip().rstrip(";"))
_MARR = '<svg class="cr-arr" data-lt="arrow-right" viewBox="0 0 17 17" aria-hidden="true"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
def _more(title, slides, tiles, label):
    e = _ph.escape
    bgs = "".join(f'<div class="sg-st-bg{" is-on" if i == 0 else ""}" data-i="{i}"><img src="{e(s["img"])}" alt="" loading="lazy" decoding="async"></div>' for i, s in enumerate(slides))
    cards = "".join(f'<figure class="cr-q sg-q{" is-on" if i == 0 else ""}" id="sgQ{i}" role="tabpanel"{"" if i == 0 else " aria-hidden=true"}>'
                    f'<p class="pm-k">{e(s["kicker"])}</p><p class="pm-h">{e(s["name"])}</p><p class="pm-sum">{e(s["text"])}</p>'
                    f'<figcaption>{e(s["by"])}</figcaption><a class="sg-q-link" href="{e(s["href"])}">{e(s["cta"])} {_MARR}</a></figure>' for i, s in enumerate(slides))
    tabs = ('<div class="cr-q-tabs" role="tablist" aria-label="Choose one">' + "".join(
        f'<button type="button" role="tab" aria-controls="sgQ{i}" aria-selected="{str(i == 0).lower()}" aria-label="{e(s["name"])}"></button>' for i, s in enumerate(slides)) + '</div>') if len(slides) > 1 else ""
    return f"""  <div class="cr-page sg-page pd-more">
    <section class="cr-team sg-story has-band" aria-labelledby="sgStory">
      <div class="sg-st-bgs" aria-hidden="true">{bgs}</div>
      <div class="sg-st-fade" aria-hidden="true"></div>
      <h2 class="sg-st-title" id="sgStory">{e(title)}</h2>
      <div class="cr-team-quote sg-quote" id="sgQuotes" role="region" aria-roledescription="carousel" aria-label="{e(label)}">
        <div class="cr-q-stack">{cards}</div>
        {tabs}
      </div>
    </section>
    <section class="cp-band sg-band" aria-label="{e(label)}">
      <div class="cp-bento cp-bx">{tiles}</div>
    </section>
  </div>
"""
def _t_case(href, img, head, facts, body):
    e = _ph.escape
    return (f'<a class="bx bx-case" href="{e(href)}"><span class="bx-img"><img src="{e(img)}" alt="" loading="lazy"></span>'
            f'<span class="bx-panel"><b class="bx-head">{e(head)}</b><span class="bx-meta">{" · ".join(map(e, facts))}</span><span class="bx-body">{e(body)}</span></span></a>')
def _t_tall(href, img, num, facts, body):
    e = _ph.escape
    return (f'<a class="bx bx-tall" href="{e(href)}"><img src="{e(img)}" alt="" loading="lazy">'
            f'<span class="bx-float"><b class="bx-num">{e(num)}</b><span class="bx-meta">{" · ".join(map(e, facts))}</span><span class="bx-body">{e(body)}</span></span></a>')
def _t_photo(href, img, num, lab, cls=""):
    e = _ph.escape
    return f'<a class="bx bx-photo {cls}" href="{e(href)}"><img src="{e(img)}" alt="" loading="lazy"><span class="bx-stat"><b>{e(num)}</b><span>{e(lab)}</span></span></a>'
def _t_info(head, links):
    e = _ph.escape
    def a(t, h):
        ext = ' target="_blank" rel="noopener"' if h.startswith("http") else ""
        return f'<a href="{e(h)}"{ext}>{e(t)} {_MARR}</a>'
    return f'<div class="bx bx-quote pm-info"><b class="pm-info-h">{e(head)}</b><span class="pm-links">{"".join(a(t, h) for t, h in links)}</span></div>'

_PD = _jsdata("data/podcast.js"); _pe = sorted(_PD["episodes"], key=lambda x: (x.get("season") or 1, x["episodeNumber"]))  # season 1 first; S2 episodes carry season
_pimg = lambda x, w=1600: f'https://image.mux.com/{x["muxPlaybackId"]}/thumbnail.webp?width={w}&time=8'
_phref = lambda x: f'podcast.html?episode={x["slug"]}'
_pwho = lambda x: ", ".join(v for v in (x.get("guestName"), x.get("company")) if v)
_pod_more = _more("Stories from the ground up",
    [{"img": _pimg(x), "kicker": f'Episode {x["episodeNumber"]:02d} · {x["duration"]}', "name": x["company"].split(" | ")[0], "text": x["summary"],
      "by": x.get("guestName") or "", "href": _phref(x), "cta": "Watch episode"} for x in _pe[:4]],
    (_t_case(_phref(_pe[0]), _pimg(_pe[0], 900), _pe[0]["company"].split(" | ")[0], [f'Episode {_pe[0]["episodeNumber"]:02d}', _pe[0]["duration"]], _pe[0]["summary"])
     + _t_tall(_phref(_pe[1]), _pimg(_pe[1], 900), _pe[1]["duration"], [f'Episode {_pe[1]["episodeNumber"]:02d}', _pe[1]["company"].split(" | ")[0]], _pe[1]["summary"])
     + _t_photo(_phref(_pe[2]), _pimg(_pe[2], 900), f'Ep {_pe[2]["episodeNumber"]:02d}', _pwho(_pe[2]).split(" | ")[0])
     + _t_info("Trade Secrets: From the Ground Up", [("Watch on YouTube", _PD["show"]["youtube"]), ("Listen on Spotify", _PD["show"]["spotify"]), ("Listen on Apple Podcasts", _PD["show"]["apple"])])
     + _t_photo(_phref(_pe[3]), _pimg(_pe[3], 900), f'Ep {_pe[3]["episodeNumber"]:02d}', _pwho(_pe[3]).split(" | ")[0], "bx-narrow")) if len(_pe) >= 4 else "",
    "Episodes")

_EV = [x for x in _jsdata("data/events.js")["events"] if not x.get("placeholder") and x.get("thumb")]
_EV.sort(key=lambda x: x.get("startDate") or "", reverse=True)
_eimg = lambda x, w=1600: x["thumb"] + (("&" if "?" in x["thumb"] else "?") + f"w={w}&auto=format" if "cdn.sanity.io" in x["thumb"] else "")
_ehref = lambda x: f'events.html?event={x["slug"]}'
_ewhere = lambda x: " · ".join(v for v in (x.get("dateRange"), x.get("location")) if v)
_eday = lambda x: _dt2.datetime.fromisoformat(x["startDate"][:10]).strftime("%b %-d") if x.get("startDate") else ""
import datetime as _dt2
_ev_more = _more("Where we meet operators",
    [{"img": _eimg(x), "kicker": _ewhere(x), "name": x["name"], "text": x.get("summary") or "", "by": x.get("eventType") or "",
      "href": _ehref(x), "cta": "See the event"} for x in _EV[:4]],
    (_t_case(_ehref(_EV[0]), _eimg(_EV[0], 900), _EV[0]["name"], [v for v in (_EV[0].get("dateRange"), _EV[0].get("location")) if v], _EV[0].get("summary") or "")
     + _t_tall(_ehref(_EV[1]), _eimg(_EV[1], 900), _eday(_EV[1]), [v for v in (_EV[1]["name"], _EV[1].get("location")) if v], _EV[1].get("summary") or "")
     + _t_photo(_ehref(_EV[2]), _eimg(_EV[2], 900), _eday(_EV[2]), _EV[2]["name"])
     + _t_info("Avoca Events", [("Get invites to the next one", "#evSub")])
     + _t_photo(_ehref(_EV[3]), _eimg(_EV[3], 900), _eday(_EV[3]), _EV[3]["name"], "bx-narrow")) if len(_EV) >= 4 else "",
    "Events")
_more_css = '  <link rel="stylesheet" href="careers.css?v={V}" />\n  <link rel="stylesheet" href="segments.css?v={V}" />\n  <link rel="stylesheet" href="demo-modal.css?v={V}.2" />\n  <link rel="stylesheet" href="compare.css?v={V}" />\n  <link rel="stylesheet" href="podcast-more.css?v={V}" />\n'
_more_js = '  <script src="segments.js?v={V}"></script>\n  <script src="demo-modal.js?v={V}.5"></script>\n'

# Laid out like linear.app/quality: one screen. The episode's clip loops top right and fades into the ground, the episode
# copy sits bottom left, a strip of episode cards runs along the bottom (the current one larger), Play opens the full episode
# over the page. Season tabs sit beside the show name and switch the strip.
podcast = phead.replace("{TITLE}", "Trade Secrets: From the Ground Up | Avoca Podcast") + "\n" + f"""<body class="cms pd-body">
  <main class="pd-page" id="podPage">
    <div class="pd-bg" id="pdBg" aria-hidden="true"></div>
    <header class="pd-bar pd-in" data-g="top">
      <div class="pd-bar-l">
        <a class="pd-brand" href="index.html" aria-label="Avoca home"><img src="assets/logo-icon.svg" width="30" height="30" alt=""><span>Trade Secrets:<br>From the Ground Up</span></a>
        <div class="pd-seasons" role="tablist" aria-label="Season" id="pdSeasons"></div>
      </div>
      <div class="pd-bar-r"><button type="button" class="pd-subbtn" id="pdSubOpen" aria-haspopup="dialog">Subscribe</button><a class="pd-x" href="index.html" aria-label="Close">{TX_CLOSE}</a></div>
      <button type="button" class="pd-mbtn" id="pdMenuBtn" aria-haspopup="menu" aria-expanded="false" aria-controls="pdMenu" aria-label="Podcast menu"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
      <div class="bl-menu pd-menu" id="pdMenu" role="menu" aria-label="Podcast menu" hidden></div>
    </header>
    <dialog class="pd-subdlg" id="pdSubDlg" aria-labelledby="pdSubT">
      <button type="button" class="pd-subdlg-x" aria-label="Close" data-close>{TX_CLOSE}</button>
      <form class="pd-subf" id="pdSubF" novalidate>
        <h2 id="pdSubT">Get new episodes</h2>
        <p class="pd-subd">One email when a new episode drops.</p>
        <label class="cta-f pd-subem"><input type="email" placeholder="Email" aria-label="Email" autocomplete="email"></label>
        <p class="pd-suberr" hidden>Add in your email.</p>
        <p class="dm-terms">By subscribing, you agree to our <a href="/legal/terms-and-conditions">Terms and Conditions</a>.</p>
        <button type="submit" class="btn" data-variant="block" data-blk="in" data-blk-lock data-cta data-tone="navy">Subscribe</button>
      </form>
      <div class="pd-subok" hidden role="status"><span class="pd-subok-ic" aria-hidden="true"></span><p>You're subscribed. New episodes land in your inbox.</p></div>
    </dialog>
    <section class="pd-copy" id="pdCopy" aria-live="polite">
      <p class="pd-epn pd-in" data-g="content" id="pdEpn"></p>
      <h1 class="pd-in" data-g="content" id="pdTitle"></h1>
      <p class="pd-dek pd-in" data-g="content" id="pdDek"></p>
      <div class="pd-acts pd-in" data-g="content">
        <button type="button" class="btn pd-cta" data-variant="shift" data-tone="cream" id="pdPlay"><svg class="btn-ico" viewBox="0 0 256 256" aria-hidden="true" data-lt="play"><path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg><span class="btn-label">Play episode</span></button>
        <span class="pd-len" id="pdLen"></span>
      </div>
      <div class="pd-follow pd-in" data-g="content"><span>Follow</span><div id="pdSubs"></div><p class="pd-meta" id="pdMeta"></p></div>
    </section>
    <section class="pd-strip" aria-label="Episodes">
      <div class="pd-arrows pd-in" data-g="content"><button type="button" class="pd-arrow" data-d="-1" aria-label="Previous episode">{ARR_L}</button><button type="button" class="pd-arrow" data-d="1" aria-label="Next episode">{ARR_R}</button></div>
      <ol class="pd-eps" id="pdEps"></ol>
    </section>
    <div class="pd-film" id="pdFilm" role="dialog" aria-modal="true" aria-label="Episode video" hidden>
      <div class="pd-film-bar"><p id="pdFilmTitle"></p><button type="button" class="pd-close" id="pdClose" aria-label="Close video">{CLOSE}</button></div>
      <div class="pd-player" id="pdPlayer"></div>
    </div>
  </main>
""" + ptail
# (Dec 11) nothing under the fold on the podcast page: the story band, episodes band and footer are gone (Esteban)
podcast = podcast.replace(footer, "", 1)
podcast = podcast.replace('  <script src="podcast.js?v={V}"></script>', '  <script src="free-email-domains.js?v=1" defer></script>\n  <script src="cta-form.js?v=19"></script>\n  <script src="podcast.js?v={V}"></script>', 1)  # (Dec 14) floating label on the subscribe modal
podcast = podcast.replace("</head>", _more_css + "</head>", 1).replace('  <script src="podcast.js?v={V}"></script>', '  <script src="podcast.js?v={V}"></script>\n' + _more_js.rstrip("\n"), 1)
open("podcast.html", "w").write(podcast.replace("{V}", V).replace("{{V}}", V))
print("built podcast.html")

# ---------------- Events: the podcast's linear.app/quality layout. Year tabs beside the name, one card per event, Subscribe as
# the CTA. Data: data/events.js (python3 fetch-events.py). Uses podcast.css for the shared layout, events.css for the rest.
ehead = head.replace("</head>", '  <link rel="stylesheet" href="podcast.css?v={V}" />\n  <link rel="stylesheet" href="events.css?v={V}" />\n</head>')
etail = f"""
{footer}
  <script src="btn.js?v=25"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js"></script>
  <script src="lottie-icons.js?v={{V}}"></script>
  <script src="data/events.js?v={{V}}"></script>
  <script src="events.js?v={{V}}"></script>
  <script src="footer-mark.js?v=7"></script>
</body>
</html>
"""
events = ehead.replace("{TITLE}", "Events | Avoca") + "\n" + f"""<body class="cms pd-body ev-body">
  <main class="pd-page" id="evPage">
    <div class="pd-bg" id="pdBg" aria-hidden="true"></div>
    <header class="pd-bar pd-in" data-g="top">
      <div class="pd-bar-l">
        <a class="pd-brand" href="index.html" aria-label="Avoca home"><img src="assets/logo-icon.svg" width="30" height="30" alt=""><span>Avoca<br>Events</span></a>
        <div class="pd-seasons" role="tablist" aria-label="Year" id="pdSeasons"></div>
      </div>
      <a class="pd-explore" href="index.html">Explore Avoca{ARR_R}</a>
    </header>
    <section class="pd-copy" id="pdCopy" aria-live="polite">
      <p class="pd-epn pd-in" data-g="content" id="pdEpn"></p>
      <h1 class="pd-in" data-g="content" id="pdTitle"></h1>
      <p class="pd-dek pd-in" data-g="content" id="pdDek"></p>
      <div class="pd-acts pd-in" data-g="content">
        <button type="button" class="btn pd-cta" data-variant="shift" data-tone="cream" id="evRecap" hidden><svg class="btn-ico" viewBox="0 0 256 256" aria-hidden="true" data-lt="play"><path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg><span class="btn-label">Watch the recap</span></button>
        <form class="ev-sub" id="evSub" novalidate>
          <label class="ev-email" hidden><input type="email" placeholder="Email" aria-label="Email" autocomplete="email"></label>
          <p class="dm-terms ev-terms" hidden>By subscribing, you agree to our <a href="/legal/terms-and-conditions">Terms and Conditions</a>.</p>
          <button type="submit" class="ev-subbtn">Subscribe</button>
          <p class="ev-msg" role="status" hidden></p>
        </form>
        <a class="ev-more" id="evMore" target="_blank" rel="noopener"></a>
      </div>
      <p class="pd-meta pd-in" data-g="content" id="pdMeta"></p>
    </section>
    <section class="pd-strip" aria-label="Events">
      <div class="pd-arrows pd-in" data-g="content"><button type="button" class="pd-arrow" data-d="-1" aria-label="Previous event">{ARR_L}</button><button type="button" class="pd-arrow" data-d="1" aria-label="Next event">{ARR_R}</button></div>
      <ol class="pd-eps" id="pdEps"></ol>
    </section>
    <div class="pd-film" id="pdFilm" role="dialog" aria-modal="true" aria-label="Event recap" hidden>
      <div class="pd-film-bar"><p id="pdFilmTitle"></p><button type="button" class="pd-close" id="pdClose" aria-label="Close video">{CLOSE}</button></div>
      <div class="pd-player" id="pdPlayer"></div>
    </div>
  </main>
""" + etail
events = events.replace("</head>", _more_css + "</head>", 1).replace("  </main>\n", "  </main>\n" + _ev_more, 1).replace('  <script src="events.js?v={V}"></script>', '  <script src="events.js?v={V}"></script>\n' + _more_js.rstrip("\n"), 1)
# (Dec 14) cta-form.js: floating labels + notched focus on the subscribe field, and the demo modal's form
events = events.replace('  <script src="segments.js', '  <script src="free-email-domains.js?v=1" defer></script>\n  <script src="cta-form.js?v=19"></script>\n  <script src="segments.js', 1)
open("events.html", "w").write(events.replace("{V}", V).replace("{{V}}", V))
print("built events.html")

# ---------------- Demo (Book a Demo): standalone like the Figma (logo, no nav/footer), industries ticker at the foot ----------------
# reuses: the closing CTA's step-2 fields (single source: index.html), the customer logos, the industries ticker, customer stories (data/customers.js)
dm_fields = re.search(r'<div class="cta-fields">.*?</div>(?=\s*<p class="dm-terms">)', cta, re.S).group(0)
DM_LOGOS = [("l-windownation.svg", "Window Nation"), ("l-apex.svg", "Apex Service Partners"), ("l-shipley.svg", "Shipley Energy"), ("l-lodi.svg", "Lodi Garage Door"), ("l-omnia.svg", "Omnia")]
MAIL = '<svg class="cta-mail" data-lt="mail" viewBox="0 0 20 16" aria-hidden="true"><rect x="1" y="1" width="18" height="14" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M1.5 1.8L10 8.6l8.5-6.8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>'
dhead = head.replace("</head>", '  <link rel="stylesheet" href="demo.css?v={V}" />\n</head>')
demo = dhead.replace("{TITLE}", "Book a Demo | Avoca") + "\n" + f"""<body class="cms dm-body">
  <main class="dm" id="demoPage">
    <section class="dm-left">
      <div class="dm-copy">
        <a class="dm-logo" href="index.html" aria-label="Avoca home"><img src="assets/logo-icon-navy.svg" width="30" height="30" alt=""><img src="assets/logo-wordmark-navy.svg" width="81" height="16" alt=""></a>
        <h1>Capture every lead<br>win every customer</h1>
        <p class="dm-sub">See in 30 minutes how Avoca's AI can answer every call, fill every board and grow your revenue.</p>
        <div class="dm-rule"><i></i><span id="dmTitle">Get a personalized demo</span><i></i></div>
        <div class="dm-form" id="dmForm" data-step="1">
          <form class="dm-s1" id="dmStep1" novalidate>
            <label class="dm-email"><input type="email" placeholder="Business Email" aria-label="Business email" autocomplete="email">{MAIL}</label>
            <p class="dm-err" hidden>Add in your business email.</p>
            <button type="submit" class="btn" data-variant="shift" data-tone="navy" data-size="lg">Get Started</button>
          </form>
          <form class="dm-s2 cta-form" id="dmStep2" hidden novalidate>
            {dm_fields}
            <p class="dm-terms">By booking a demo, you agree to our <a href="/legal/terms-and-conditions">Terms and Conditions</a>.</p>
            <button type="submit" class="btn" data-variant="shift" data-tone="navy" data-size="lg">Book a Demo</button>
          </form>
          <p class="dm-done" hidden>Thanks, we'll be in touch shortly to set up your demo.</p>
        </div>
        <div class="dm-trust">
          <p>Trusted by 1,000+ service businesses</p>
          <div class="dm-logos">{"".join(f'<img src="assets/{f}" alt="{a}" loading="lazy">' for f, a in DM_LOGOS[:4])}</div>
        </div>
      </div>
    </section>
    <section class="dm-right" aria-label="Customer stories">
      <div class="dm-card">
        <div class="dm-media" id="dmMedia"></div>
        <div class="dm-story" id="dmStory" aria-live="polite"></div>
      </div>
    </section>
  </main>
  <footer class="dm-foot">
    <a class="dm-foot-logo" href="index.html" aria-label="Avoca home"><img src="assets/logo-icon-navy.svg" width="22" height="22" alt=""><img src="assets/logo-wordmark-navy.svg" width="60" height="12" alt=""></a>
{ticker}
  </footer>
  <script src="btn.js?v=25"></script>
  <script src="data/customers.js?v={{V}}"></script>
  <script src="demo.js?v={{V}}"></script>
  <script src="free-email-domains.js?v=1" defer></script>
  <script src="cta-form.js?v={{V}}"></script>
</body>
</html>
"""
# demo.html itself is written further down (after _SG_FEAT): the fold above plus the sections below it. Partner pages use the fold only.

# ---------------- Compare pages (Framer's /compare structure, our system): one page per data/compare/<slug>.json -> compare-<slug>.html ----------------
# Rendered to static HTML here (indexable, FAQ schema in the page). Strings starting "TBC:" render as visible placeholders (.cp-tbc).
import glob, html as _h, json as _j
def _br(s):
    # "Avoca vs X: rest" -> break after the colon (as on Framer's compare pages)
    # or, for two short sentences ("X helps you launch. Avoca helps you grow."), one sentence per line
    a, sep, b = str(s).partition(": ")
    if sep: return f"{_h.escape(a)}:<br>{_h.escape(b)}"
    a, sep, b = str(s).partition(". ")
    return f"{_h.escape(a)}.<br>{_h.escape(b)}" if sep and b else _h.escape(s)
def _cp_houses(counts=(1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 7, 8, 9, 10, 12, 13, 15, 17)):
    W, B, R, G, C = 18, 11, 7, 2, 5  # house width, body height, roof height, gap between stacked houses, gap between columns
    H = max(counts) * (B + R + G)
    out = []
    for ci, n in enumerate(counts):
        x = ci * (W + C); tone = "a" if ci < 8 else "b" if ci < len(counts) - 8 else "c"
        for k in range(n):
            y = H - (k + 1) * (B + R + G) + G
            out.append(f'<path class="hs-{tone}" d="M{x} {y + R}L{x + W / 2} {y}L{x + W} {y + R}V{y + R + B}H{x}Z"/>')
    return f'<svg viewBox="0 0 {len(counts) * (W + C) - C} {H}" preserveAspectRatio="xMidYMax meet">{"".join(out)}</svg>'
QMK = '<svg class="cp-qmark" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" transform="rotate(180 128 128)" d="M116,72v88a48.05,48.05,0,0,1-48,48,8,8,0,0,1,0-16,32,32,0,0,0,32-32v-8H40a16,16,0,0,1-16-16V72A16,16,0,0,1,40,56h60A16,16,0,0,1,116,72ZM216,56H156a16,16,0,0,0-16,16v64a16,16,0,0,0,16,16h60v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,216,56Z"/></svg>'  # the customer stories' slab quote mark
def _cpstory(c):
    # what operators say: the PE page's story carousel (careers.css + segments.css, segments.js) over the customer film (early.js plays it), tabs under the card
    S = c.get("operatorQuotes")
    if not S: return ""
    e = _h.escape; sl = S["slides"]
    bgs = '<video class="cp-story-vid" muted loop playsinline preload="none" data-hls="https://stream.mux.com/3yc3sJt01zvU3fjuxkWrO4lT1Guec1LGyCm01hWv00eikk.m3u8" poster="https://image.mux.com/3yc3sJt01zvU3fjuxkWrO4lT1Guec1LGyCm01hWv00eikk/thumbnail.webp?width=1920&time=4"></video><div class="cp-story-scrim"></div>' 
    quotes = "".join(f'<figure class="cr-q sg-q{" is-on" if i == 0 else ""}" id="sgQ{i}" role="tabpanel"{"" if i == 0 else " aria-hidden=true"}>{QMK}<p class="sg-q-name">{e(s["name"])}</p><blockquote>{e(s["quote"])}</blockquote><figcaption>{e(s["by"])}</figcaption></figure>' for i, s in enumerate(sl))
    tabs = f'<div class="cr-q-tabs" role="tablist" aria-label="Choose a quote">{"".join(f"<button type=button role=tab aria-controls=sgQ{i} aria-selected={chr(34)}{str(i == 0).lower()}{chr(34)} aria-label={chr(34)}{e(s['name'])}{chr(34)}></button>" for i, s in enumerate(sl))}</div>' if len(sl) > 1 else ""
    return f'''<section class="cr-page sg-page cr-team sg-story cp-story ch-film" aria-labelledby="sgStory">
      <div class="sg-st-bgs" aria-hidden="true">{bgs}</div>
      <h2 class="sg-st-title" id="sgStory">{e(S["title"])}</h2>
      <div class="cr-team-quote sg-quote" id="sgQuotes" data-auto="7000" role="region" aria-roledescription="carousel" aria-label="Operator quotes">
        <div class="cr-q-stack">{quotes}</div>
        {tabs}
      </div>
    </section>'''
def _cpsbs(c):
    # side by side (staging): closes the navy band, runs a cream table section, then reopens the band for the FAQ
    t = c.get("sideBySide")
    if not t: return ""
    e = _h.escape; us, them = t["columns"][1], t["columns"][2]
    body = "".join(f'<tr class="cp-sbs-group"><th scope="rowgroup" colspan="3">{e(g["label"])}</th></tr>' + "".join(f'<tr><th scope="row"><span class="cp-rowtag">{e(r[0])}</span></th><td class="cp-us" data-l="{e(us)}">{e(r[1])}</td><td data-l="{e(them)}">{e(r[2])}</td></tr>' for r in g["rows"]) for g in t["groups"])
    return f'''</div>
    </section>
    <section class="cp-sec cp-sbs bp" data-frame="on" aria-labelledby="cpSbsH">
      {FRAME}
      <div class="cms-wrap">
        <div class="cp-head"><h2 class="cp-h2" id="cpSbsH">{e(t["title"])}</h2><p class="cp-note">{e(t["lede"])}</p></div>
        <div class="cp-table-wrap"><table class="cp-table cp-sbs-t"><thead><tr><th scope="col">{e(t["columns"][0])}</th><th scope="col" class="cp-us">{e(us)}</th><th scope="col">{e(them)}</th></tr></thead><tbody>{body}</tbody></table></div>
        <p class="cp-sbs-asof">{e(t["asof"])}</p>
      </div>
    </section>
    {_cpstory(c)}
    <section class="cp-faq-dark" aria-label="Frequently asked questions">
      <div class="cms-wrap">'''
def _cpcalc(c):
    # navy band: the revenue calculator (compare-calc.js); jobs a month rounded, as on staging, so 1,200 calls at $2,000 gives $408,000
    k = c.get("calc")
    if not k: return ""
    e = _h.escape
    jobs = round(k["calls"] * k["bookable"] * k["lift"]); mo = jobs * k["ticket"]
    return f'''<div class="cp-calc" id="calc" data-bookable="{k["bookable"]}" data-lift="{k["lift"]}">
          <div class="cp-calc-head"><h2 class="cp-h2" id="cpCalcH">{e(k["title"])}</h2><p>{e(k["lede"])}</p></div>
          <div class="cp-calc-card">
            <div class="cp-calc-in">
              <label><span>{e(k["callsLabel"])}</span><input type="number" inputmode="numeric" min="0" step="50" name="calls" value="{k["calls"]}"></label>
              <label><span>{e(k["ticketLabel"])}</span><i class="cp-calc-cur">$</i><input type="number" inputmode="numeric" min="0" step="50" name="ticket" value="{k["ticket"]}"></label>
            </div>
            <div class="cp-calc-out" aria-live="polite"><span>{e(k["outLabel"])}</span><b>+${mo * 12:,}</b><p>That’s <em>${mo:,}</em> a month.</p></div>
            <p class="cp-calc-fine">{e(k["fine"])}</p>
          </div>
        </div>'''
def _cpqs(c):
    # Questions to ask any AI partner: a light section under the Why rows, bento boxes of mixed widths (question, proof, then Broccoli vs Avoca)
    q = c.get("questions")
    if not q: return ""
    e = _h.escape
    X = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
    V = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
    def quotes(it): return "".join(f'<blockquote><p>“{e(t)}”</p><cite>{e(b)}</cite></blockquote>' for t, b in it.get("quotes", []))
    def body(it):
        k = it["kind"]
        if k == "quotes": return quotes(it)
        if k == "bars":
            out = f'<p class="cp-qa-sub">{e(it["sub"])}</p>'
            for lab, a, b, dl in it["bars"]:
                out += f'<div class="cp-qa-bars"><div class="cp-qa-bh"><b>{e(lab)}</b><span class="cp-qa-delta"><strong>{e(dl.split(" ", 1)[0])}</strong> {e(dl.split(" ", 1)[1] if " " in dl else "")}</span></div><div class="cp-qa-bar is-them"><span>On {e(c.get("competitorName") or "them")}</span><div class="cp-qa-hb" role="img" aria-label="{a}%"><i style="width:{a}%"></i></div><em>{a}%</em></div><div class="cp-qa-bar is-us"><span>On Avoca</span><div class="cp-qa-hb" role="img" aria-label="{b}%"><i style="width:{b}%"></i></div><em>{b}%</em></div></div>'
            return out + f'<p class="cp-qa-note">{e(it["note"])}</p>'
        if k == "versus":
            # Avoca's match sits inside two near-identical rings, zoomed in so far they run off the box: its jobs and
            # ServiceTitan's barely part; the other side has no visual, its number is the takeaway
            rings = ('<svg class="cp-vs-rings" viewBox="0 0 400 400" aria-hidden="true">'
                     '<circle class="st" cx="198" cy="203" r="194"/><circle class="av" cx="200" cy="200" r="194"/></svg>')
            return '<div class="cp-qa-vs is-rings">' + rings + "".join(f'<div class="cp-qa-vs-c{" is-us" if i == 0 else ""}"><span class="cp-qa-who">{e(w)}</span><div class="cp-vs-num"><b>{e(n)}</b><span class="cp-qa-unit">{e(u)}</span></div><p>{e(t)}</p></div>' for i, (w, n, u, t) in enumerate(it["versus"])) + '</div>'
        if k == "checklist":  # (Dec 14) Sanity's checklist proof: a title and the rules Avoca keeps, each ticked
            cl = it.get("checklist") or {}
            return (f'<p class="cp-qa-sub">{e(cl["title"])}</p>' if cl.get("title") else "") + '<ul class="cp-qa-check">' + "".join(f'<li>{V}<span>{e(x)}</span></li>' for x in cl.get("items", [])) + '</ul>'
        if k == "team":
            return quotes(it) + '<dl>' + "".join(f'<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>' for a, b in it["rows"]) + '</dl>'
        return ""
    def box(it):
        link = f'<a class="cp-qa-link" href="{it["link"][1]}">{e(it["link"][0])}{ARW}</a>' if it.get("link") else ""
        vs = (f'<p class="is-them">{X}{e(it["them"])}</p>' if it.get("them") else "") + (f'<p class="is-us">{V}{e(it["us"])}</p>' if it.get("us") else "")
        verdict = f'<div class="cp-qa-verdict">{vs}{link}</div>' if vs or link else ""  # checklist boxes carry no verdict
        return f'<article class="cp-qa cp-qa-{it["kind"]}"><h3>{e(it["q"])}</h3><div class="cp-qa-proof">{body(it)}</div>{verdict}</article>'
    return f'''<section class="cp-qsec bp" data-frame="on" aria-labelledby="cpQsH">{FRAME}<div class="cms-wrap">
      <h2 class="cp-h2" id="cpQsH">{e(q["title"])}</h2>
      <div class="cp-qas">{"".join(box(it) for it in q["items"])}</div>
    </div></section>'''
CP_TAGI = {  # line icons for the Why rows' tags (24 grid, stroke)
    "fee": '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M12 6.5v11M14.5 9h-3.25a1.75 1.75 0 000 3.5h1.5a1.75 1.75 0 010 3.5H9.5"/>',
    "siren": '<path d="M7 18v-6a5 5 0 0110 0v6"/><path d="M5 18h14v3H5z"/><path d="M12 2v2M4.5 5.5L6 7M19.5 5.5L18 7"/>',
    "tag": '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    "user": '<circle cx="10" cy="8" r="4"/><path d="M3 21a7 7 0 0114 0"/><path d="M16 11l2 2 4-4"/>',
    "heart": '<path d="M12 20s-8-4.5-8-10.5A4.5 4.5 0 0112 6.7a4.5 4.5 0 018 2.8C20 15.5 12 20 12 20z"/>',
    "wrench": '<path d="M15 4.5a4.5 4.5 0 004.5 6.1L11 19a2.1 2.1 0 01-3-3l8.4-8.5A4.5 4.5 0 0115 4.5z"/>',
    "trend": '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    "up": '<path d="M12 20V5M6 11l6-6 6 6"/>',
    "phone": '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>',
    "building": '<path d="M4 21V5l8-3v19M12 9h8v12M2 21h20M8 8v.01M8 12v.01M8 16v.01M16 13v.01M16 17v.01"/>',
}
def _cptags(it):
    t = it.get("tags")
    if not t: return ""
    return '<ul class="cp-tags">' + "".join(f'<li><svg viewBox="0 0 24 24" aria-hidden="true">{CP_TAGI.get(k, "")}</svg>{_h.escape(v)}</li>' for k, v in t) + '</ul>'
def _cpwhy(c):
    # why businesses choose Avoca: the PE page's coloured rows (careers.css .cr-values, segments.js) with the lede in the side column until a row is hovered
    w = c.get("whyRows")
    if not w: return ""
    arr = '<svg class="cr-arr" data-lt="arrow-right" viewBox="0 0 17 17" aria-hidden="true"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
    rows = "".join(f'<li class="cr-vrow sg-row" data-tone="b{i % 4 + 1}"><button type="button" data-i="{i}" aria-pressed="false" aria-controls="sgSide"><span>{_h.escape(it["title"])}</span>{arr}</button><template><p>{_h.escape(it["text"])}</p>{_cptags(it)}</template><div class="sg-row-m"><p>{_h.escape(it["text"])}</p>{_cptags(it)}</div></li>' for i, it in enumerate(w["items"]))
    return f'''<section class="cr-values sg-pillars cp-pillars bp" data-frame="on" aria-labelledby="cpWhyH">{FRAME}<div class="cms-wrap cp-pillars-in">
      <ul class="cr-vrows" role="list" data-lt-still="(max-width: 1023px)">{rows}</ul>
      <div class="cr-vside sg-side">
        <h2 id="cpWhyH">{_h.escape(w["title"])}</h2>
        <div class="cr-vtext sg-side-out" id="sgSide" aria-live="polite"><p class="sg-side-sub">{_h.escape(w["lede"])}</p></div>
      </div>
    </div></section>'''
def _h1dim(s):
    # hero headline: one run of text, no break; with two sentences the first is dimmed (50%)
    a, sep, b = str(s).partition(". ")
    if not (sep and b): a, sep, b = str(s).partition(", ")
    return f'<span class="cp-h1-dim">{_h.escape(a)}{sep.strip()}</span> <span class="cp-h1-fill">{_h.escape(b)}</span>' if sep and b else _h.escape(s)
def _t(s):
    s = str(s or "")
    return f'<span class="cp-tbc">{_h.escape(s[4:].strip() or "TBC")}</span>' if s.startswith("TBC") else _h.escape(s)
def _md(s):  # FAQ answers from Sanity carry markdown links: [text](url) -> <a>; avoca.ai URLs become site-relative
    import re as _re
    return _re.sub(r'\[([^\]]+)\]\((https?://[^)\s]+|/[^)\s]*)\)', lambda m: f'<a href="{_h.escape(_re.sub(r"^https?://(www\.)?avoca\.ai", "", m.group(2)) or "/")}">{m.group(1)}</a>', _t(s))
CHK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
ARW = '<svg data-lt="arrow-right" data-lt-rot="-45" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M200,64V168a8,8,0,0,1-13.66,5.66L140,127.31,69.66,197.66a8,8,0,0,1-11.32-11.32L128.69,116,82.34,69.66A8,8,0,0,1,88,56H192A8,8,0,0,1,200,64Z"/></svg>'  # Phosphor arrow-up-right, fill
CP_YES = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
CP_NO = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
def _table(t, comp, tid=""):
    head = "".join(f"<th scope=\"col\"{' class=\"cp-us\"' if c == 'Avoca' else ''}>{_h.escape(c)}</th>" for c in t["columns"])
    def cell(r, side):  # a row with "items" ([label, avoca?, competitor?]) renders as a check / x list on each side
        if not r.get("items"): return _t(r[side])
        k = 1 if side == "avoca" else 2
        return '<ul class="cp-checks">' + "".join(f'<li class="{"y" if it[k] else "n"}">{CP_YES if it[k] else CP_NO}<span>{_h.escape(it[0])}</span><em class="sr">{"included" if it[k] else "not included"}</em></li>' for it in r["items"]) + "</ul>"
    rows = "".join(f"""<tr><th scope="row"><span class="cp-rowtag">{_h.escape(r['label'])}</span></th><td class="cp-us" data-l="Avoca">{cell(r, 'avoca')}</td><td data-l="{_h.escape(comp)}">{cell(r, 'competitor')}</td><td class="cp-choose" data-l="{_h.escape(t['columns'][3])}">{_t(r['choose'])}</td></tr>""" for r in t["rows"])
    return f'<div class="cp-table-wrap"{tid}><table class="cp-table"><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>'
# hero logo wall: no one who switched from the competitor without their OK (Apex left off: it's named in the Broccoli win notes)
# customer stories (same data as the customers pages) for the bento under the short-answer film
_cs = _j.loads(open("data/customers.js").read().split("=", 1)[1].strip().rstrip(";"))
CP_SILA = next(x for x in _cs if x["slug"] == "sila-services")
CP_BRODY = next(x for x in _cs if x["slug"] == "brody-pennell-platform-consolidation")
CP_MORE = [(next(x for x in _cs if x["slug"] == sl), line, num, label) for sl, line, num, label in [
    ("gbi-pools-outbound", "GBI Pools answers new leads in minutes, not days.", "<5 min", "lead response, down from a 24-hour goal"),
    ("genz-ryan-outbound", "Genz-Ryan books jobs it wouldn't have otherwise.", "115", "jobs booked in month one"),
    ("brody-pennell-direct-mail", "Brody Pennell launches mailers in a day, not weeks.", "16.4x", "return on new customers in July")]]
def _bento_stat(c, line, num, label, logo=False, small=False):
    return (f'<a class="cp-bs{" cp-bs-sm" if small else ""}" href="/customers/{c["slug"]}"><span class="cp-bs-img"><img src="{c["hero"]}?w=900&auto=format" alt="" loading="lazy"></span>'
            f'<span class="cp-bs-body">{f"<img class=\"cp-bs-logo\" src=\"{c['logo']}\" alt=\"{_h.escape(c['title'].split('|')[0].strip())}\" loading=\"lazy\">" if logo else ""}<span class="cp-bs-line">{_h.escape(line)}</span><span class="cp-bs-stat"><b>{_h.escape(num)}</b><small>{_h.escape(label)}</small></span></span></a>')
# the closing CTA's two-step demo form, reused in the compare hero (ids dropped so both copies run on their own)
import re as _re
_ix = open("index.html").read(); _a = _ix.index('<div class="cta-steps"'); _b = _ix.index("</p>", _ix.index('class="cta-done"', _a)) + 4
CP_FORM = _re.sub(r'\s(id|for)="[^"]*"', "", _ix[_a:_b]) + "\n</div>"
# product icons (Phosphor, same set as the customers pages) for the "why" rows
CP_PICON = {"AI CSR": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M201.89,54.66A103.43,103.43,0,0,0,128.79,24H128A104,104,0,0,0,24,128v56a24,24,0,0,0,24,24H64a24,24,0,0,0,24-24V144a24,24,0,0,0-24-24H40.36A88.12,88.12,0,0,1,190.54,65.93,87.39,87.39,0,0,1,215.65,120H192a24,24,0,0,0-24,24v40a24,24,0,0,0,24,24h24a24,24,0,0,1-24,24H136a8,8,0,0,0,0,16h56a40,40,0,0,0,40-40V128A103.41,103.41,0,0,0,201.89,54.66ZM64,136a8,8,0,0,1,8,8v40a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V136Zm128,56a8,8,0,0,1-8-8V144a8,8,0,0,1,8-8h24v56Z\"/></svg>", "Avo": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z\"/></svg>", "Outbound": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M248,120a48.05,48.05,0,0,0-48-48H160.2c-2.91-.17-53.62-3.74-101.91-44.24A16,16,0,0,0,32,40V200a16,16,0,0,0,26.29,12.25c37.77-31.68,77-40.76,93.71-43.3v31.72A16,16,0,0,0,159.12,214l11,7.33A16,16,0,0,0,194.5,212l11.77-44.36A48.07,48.07,0,0,0,248,120ZM48,199.93V40h0c42.81,35.91,86.63,45,104,47.24v65.48C134.65,155,90.84,164.07,48,199.93Zm131,8,0,.11-11-7.33V168h21.6ZM200,152H168V88h32a32,32,0,1,1,0,64Z\"/></svg>", "Speed to Lead": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M215.79,118.17a8,8,0,0,0-5-5.66L153.18,90.9l14.66-73.33a8,8,0,0,0-13.69-7l-112,120a8,8,0,0,0,3,13l57.63,21.61L88.16,238.43a8,8,0,0,0,13.69,7l112-120A8,8,0,0,0,215.79,118.17ZM109.37,214l10.47-52.38a8,8,0,0,0-5-9.06L62,132.71l84.62-90.66L136.16,94.43a8,8,0,0,0,5,9.06l52.8,19.8Z\"/></svg>", "Coach": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M251.76,88.94l-120-64a8,8,0,0,0-7.52,0l-120,64a8,8,0,0,0,0,14.12L32,117.87v48.42a15.91,15.91,0,0,0,4.06,10.65C49.16,191.53,78.51,216,128,216a130,130,0,0,0,48-8.76V240a8,8,0,0,0,16,0V199.51a115.63,115.63,0,0,0,27.94-22.57A15.91,15.91,0,0,0,224,166.29V117.87l27.76-14.81a8,8,0,0,0,0-14.12ZM128,200c-43.27,0-68.72-21.14-80-33.71V126.4l76.24,40.66a8,8,0,0,0,7.52,0L176,143.47v46.34C163.4,195.69,147.52,200,128,200Zm80-33.75a97.83,97.83,0,0,1-16,14.25V134.93l16-8.53ZM188,118.94l-.22-.13-56-29.87a8,8,0,0,0-7.52,14.12L171,128l-43,22.93L25,96,128,41.07,231,96Z\"/></svg>", "Web Chat": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M168,112a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,112Zm-8,24H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm72-8A104,104,0,0,1,79.12,219.82L45.07,231.17a16,16,0,0,1-20.24-20.24l11.35-34.05A104,104,0,1,1,232,128Zm-16,0A88,88,0,1,0,51.81,172.06a8,8,0,0,1,.66,6.54L40,216,77.4,203.53a7.85,7.85,0,0,1,2.53-.42,8,8,0,0,1,4,1.08A88,88,0,0,0,216,128Z\"/></svg>", "Simple Scheduler": "<svg viewBox=\"0 0 256 256\" fill=\"currentColor\" aria-hidden=\"true\"><path d=\"M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z\"/></svg>"}
CP_PICON.setdefault("Direct Mail", '<svg viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" aria-hidden="true"><rect x="32" y="56" width="192" height="144"/><path d="M32 56l96 88 96-88"/></svg>')
CP_PICON.setdefault("Attract", '<svg viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linejoin="round" aria-hidden="true"><path d="M56 40h48v88a24 24 0 0 0 48 0V40h48v88a72 72 0 0 1-144 0z"/><path d="M56 88h48M152 88h48"/></svg>')
CP_HOUSES = _cp_houses()
CP_MAIL = '<svg class="cta-mail" data-lt="mail" viewBox="0 0 20 16" aria-hidden="true"><rect x="1" y="1" width="18" height="14" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M1.5 2l8.5 7 8.5-7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
# homepage product animations (stack.js MOMENT) shown in the matching "why" row
CP_MOMENT = {"Speed to Lead": "Convert Every Lead"}  # only Speed to Lead has its animation for now; the rest show a placeholder
# hero form: the closing CTA's two-step form without its title/progress row; step 1's button carries the hero CTA label
CP_HFORM = _re.sub(r'\s*<div class="cta-sub">.*?</div>', "", CP_FORM, count=1, flags=_re.S)
CP_HFORM = _re.sub(r'(<form class="cta-form cta-step1".*?<button[^>]*>)[^<]*(</button>)', r"\1__CTA__\2", CP_HFORM, count=1, flags=_re.S)
CP_HFORM = CP_HFORM.replace('data-tone="navy"', 'data-tone="blue"')  # hero form buttons in brand blue
# customer bento (Figma): 7 + 5 columns. Row 1: case-study card (photo | header, facts, summary) + a tall photo with a
# floating stat card spanning rows 1–2; row 2: full-bleed photo with a stat; row 3 (flipped): a quote card + a photo stat.
CP_GBI = next(x for x in _cs if x["slug"] == "gbi-pools-outbound")
CP_GENZ = next(x for x in _cs if x["slug"] == "genz-ryan-outbound")
def _cimg(c, w=1400):  # no hero in Sanity -> "" so callers fall back to their skeleton (was "None?w=...", a 404)
    h = (c or {}).get("hero")
    return f'{h}?w={w}&auto=format' if h and h != "None" else ""
# white customer logo, top-left of every bento box (local transparent files where Sanity's logo has a solid ground)
_BX_LOGO = {"brody": "assets/customers/brody-white.svg", "gbi": "assets/customers/gbi-logo.png?v=4",
            "sila": "assets/customers/sila-logo.webp", "genz": "assets/customers/genzryan-logo.svg",
            "lodi": "assets/l-lodi.svg", "shipley": "assets/customers/shipley-white.png"}  # (Dec 16) Sanity's Lodi logo is a solid navy disc: it went white as a blob
# (Dec 16) Esteban: a card about another customer than the one it links through gets that customer's own logo (or a skeleton when we have none)
def _relogo(html, src, alt):
    import re as _re
    new = f'<img class="bx-logo" src="{src}" alt="{_h.escape(alt)}" loading="lazy">' if src else '<span class="bx-logo-skel" aria-hidden="true"></span>'
    return _re.sub(r'<img class="bx-logo" [^>]*>', lambda m: new, html, count=1)
def _bx_logo(c):
    src = next((v for k, v in _BX_LOGO.items() if c["slug"].startswith(k)), c["logo"])
    return f'<img class="bx-logo" src="{src}" alt="{_h.escape(c["title"].split("|")[0].strip())}" loading="lazy">'
def _bx_case(c, head, facts, body, src=None):
    return (f'<a class="bx bx-case" href="/customers/{c["slug"]}">{_bx_logo(c)}<span class="bx-img"><img src="{src or _cimg(c, 900)}" alt="" loading="lazy"></span>'
            f'<span class="bx-panel"><b class="bx-head">{_h.escape(head)}</b><span class="bx-meta">{" · ".join(map(_h.escape, facts))}</span>'
            f'<span class="bx-body">{_h.escape(body)}</span></span></a>')
def _bx_photo(c, src, num, label, cls=""):
    return (f'<a class="bx bx-photo {cls}" href="/customers/{c["slug"]}">{_bx_logo(c)}<img src="{src}" alt="" loading="lazy">'
            f'<span class="bx-stat"><b>{_h.escape(num)}</b><span>{_h.escape(label)}</span></span></a>')
def _bx_tall(c, num, facts, body, src=None):
    return (f'<a class="bx bx-tall" href="/customers/{c["slug"]}">{_bx_logo(c)}<img src="{src or _cimg(c)}" alt="" loading="lazy">'
            f'<span class="bx-float"><b class="bx-num">{_h.escape(num)}</b><span class="bx-meta">{" · ".join(map(_h.escape, facts))}</span>'
            f'<span class="bx-body">{_h.escape(body)}</span></span></a>')
def _bx_quote(c):
    q = c["quote"].split("…")[0].rstrip(".")
    return (f'<a class="bx bx-quote" href="/customers/{c["slug"]}"><img class="bx-qlogo" src="{c["logo"]}" alt="Sila Services" loading="lazy">'
            f'<blockquote>“{_h.escape(q)}.”</blockquote><span class="bx-who">{_h.escape(c["quoteAuthorName"])}, {_h.escape(c["quoteAuthorTitle"])}, Sila Services</span></a>')
CP_BX = "".join([
    _bx_case(CP_BRODY, "Four platforms became one", ["HVAC", "Los Angeles, CA"],
             "One AI workforce for voice, chat, text, web and outbound, and a booking rate up from ~70% to 90%."),
    _bx_tall(CP_GBI, "<5 min", ["Lead response", "Outbound"],
             "GBI Pools cut lead response from a 24-business-hour goal to under 5 minutes. Their first Outbound campaign booked over $100,000 in a week.",
             src="assets/customers/gbi-tall.jpg?v=4"),  # GBI shot for the tall card
    _bx_photo(CP_SILA, "assets/segments/sila-unload.jpg", "$100M+", "revenue booked through Avoca this year"),
    _bx_quote(CP_SILA),
    _bx_photo(CP_GENZ, "assets/customers/genzryan-still.jpg", "100%", "of incoming calls handled", "bx-narrow"),
])
# customers page: the same customer bento sits under the Early adopters film
_ch = open("customers.html").read()
# (Dec 15) Esteban: the customer bento tiles are off the customers page (the PE / partner bands keep their own)
_ch = re.sub(r'    <section class="ch-list ch-list-dark">\n.*?<!--CUST_BX-->.*?</section>\n', '', _ch, count=1, flags=re.S)
open("customers.html", "w").write(_ch)
# PE: the customer-stories band is all Sila (figures from the Sila case study, Jan. to Oct. '26; stills from the Sila film)
def _bx_said(c, text, who):
    return (f'<a class="bx bx-quote" href="/customers/{c["slug"]}"><img class="bx-qlogo" src="{c["logo"]}" alt="Sila Services" loading="lazy">'
            f'<blockquote>“{_h.escape(text)}”</blockquote><span class="bx-who">{_h.escape(who)}</span></a>')

# Enterprise and owner-operator bands (Carey, Dec 11: those pages in the PE page's format, "case studies that are relevant"):
# the same five-card bento as Sila's, one customer per card. Stories not on this site link to their avoca.ai case study.
# Figures from the published case studies (Sanity futureStatement / roiSummary).
_AVCS = "https://www.avoca.ai/customers/"
_SAN = "https://cdn.sanity.io/images/neepyjvo/production/"
def _bx_to(html, href): return re.sub(r'href="customer\.html\?slug=[^"]*"', f'href="{href}"', html, count=1)
def _bx_says(href, logo, name, text, who):
    return (f'<a class="bx bx-quote" href="{href}"><img class="bx-qlogo" src="{logo}" alt="{_h.escape(name)}" loading="lazy">'
            f'<blockquote>“{_h.escape(text)}”</blockquote><span class="bx-who">{_h.escape(who)}</span></a>')
# (Dec 15) Esteban: the PE band now runs the three PE case studies (FH Furr / APEX, Right Time Group / Gryphon, HL Bowman),
# figures from the case study PDFs ("DRAFT for approval": FH Furr, Right Time). Images and logos still to come: skeletons.
_GIF = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
def _pe_card(html, href, skel_img=True, skel_logo=False):
    html = re.sub(r'href="/customers/[^"]*"', f'href="{href}"', html, count=1)
    if skel_logo: html = re.sub(r'<img class="bx-logo"[^>]*>', '<span class="bx-logo bx-logo-skel" aria-hidden="true"></span>', html, count=1)
    if skel_img: html = html.replace('class="bx ', 'class="bx bx-skel ', 1)
    return html
_PE_FURR = {"slug": "fh-furr", "logo": "assets/customers/fhfurr-logo.png", "title": "FH Furr"}  # from fhfurr.com, full colour
_PE_RT = {"slug": "right-time-group", "logo": "assets/pe-logos/right-time.svg", "title": "Right Time Group"}
_PE_HLB = {"slug": "hl-bowman", "logo": "assets/customers/hlbowman-logo.svg", "title": "HL Bowman"}
SG_BX_SILA = "".join([
    _pe_card(_bx_case(_PE_FURR, "Outbound booked as much as 7 full-time CSRs", ["HVAC, plumbing, electrical", "Mid-Atlantic"],
             "AI texts give past customers a reason to book again. Those visits turned into about $9M of completed work in 2026.", src="assets/segments/fhfurr-tech.jpg"), "/customers", skel_img=False),
    _pe_card(_bx_tall(_PE_HLB, "60 → 12", ["CSRs needed", "Harrisburg, PA"],
             "HL Bowman grew revenue 70% in a year and cut its cost per conversion from $350 to $215.",
             src="assets/segments/hlbowman-vans.jpg"), _AVCS + "hl-bowman", skel_img=False),
    _pe_card(_bx_photo(_PE_RT, "assets/segments/righttime-van.jpg?v=3", "+8 points", "higher booking rate across 6 Ontario brands, with fewer people on the phones"), "/customers", skel_img=False),
    _pe_card(_bx_says("/customers", "assets/pe-logos/right-time.svg", "Right Time Group", "The superpower of being able to review 100% of calls and then grade them… I think that’s the big game changer for us.",
             "Sean Ruczko, Right Time Group"), "/customers", skel_img=False),
    _pe_card(_bx_photo(_PE_FURR, "assets/segments/fhfurr-van.jpg", "1 in 3", "visits booked by Outbound ended in a sale", "bx-narrow"), "/customers", skel_img=False),
])
CP_MILE = next(x for x in _cs if x["slug"] == "milestone-electric-scaling")
CP_SHIP = next(x for x in _cs if x["slug"] == "shipley-energy-complexity")
CP_LODI = next(x for x in _cs if x["slug"] == "lodi-garage-door-record-months")
SG_BX_ENT = "".join([
    _bx_case(CP_BRODY, "A legacy of service, on one system", ["HVAC", "Los Angeles, CA"],
             "Brody Pennell moved calls, texts, chat, web booking and outbound onto Avoca. Its booking rate rose from ~70% to 90%."),
    _bx_tall(CP_MILE, "1,000+", ["Jobs booked a month by AI", "Dallas–Fort Worth"],
             "Milestone's AI booking rate rose from ~80% to 85–90%. Out of thousands of calls a week, only 2 or 3 callers mention the AI voice.",
             src="assets/customers/milestone.jpg"),
    _bx_photo(CP_SHIP, "assets/segments/shipley-truck.jpg", "0 min", "on hold on the coldest days, down from 20–30 minutes"),
    _bx_said(CP_MILE, "The partner that you choose matters when it comes to implementing something as critical as AI in your business.", "Alan Tuttle, Chief Business Officer, Milestone").replace('alt="Sila Services"', 'alt="Milestone"', 1),
    _relogo(_bx_to(_bx_photo(CP_SHIP, _SAN + "60c9d6034e02eb81621a2dbc853f99e28f662c18-1806x1806.heif?w=900&fm=jpg&q=80", "+17%", "booking rate on overflow calls at My Plumber Plus", "bx-narrow"), _AVCS + "my-plumber-plus"), None, ""),  # no My Plumber Plus logo on file yet
])
SG_BX_OWN = "".join([
    _relogo(_bx_to(_bx_case(CP_LODI, "After hours became the best channel", ["Electrical", "Florida"],
                    "Top Flight Electric's after-hours booking rate went from 10% to 75%: $175K from calls that used to go unanswered, and 4 new technicians hired to keep up.",
                    src=_SAN + "57dabdd40432ab5eeede955efbd6ab7ef65c0f18-3222x1806.heif?w=900&fm=jpg&q=80"), _AVCS + "top-flight-electric"),
            "assets/customers/topflight-logo.svg", "Top Flight Electric"),
    _bx_tall(CP_GBI, "<5 min", ["Lead response", "down from a 24-hour goal"],
             "GBI Pools' first Outbound campaign booked over $100,000 in a single week.", src="assets/customers/gbi-tall.jpg?v=4"),
    _relogo(_bx_to(_bx_photo(CP_LODI, "assets/customers/aireserv-poster.jpg", "58 → 208", "after-hours bookings at Aire Serv of Sevierville"), _AVCS + "aire-serv"),
            "assets/customers/aireserv-logo.webp", "Aire Serv"),
    _bx_says(_AVCS + "hl-bowman", "assets/customers/hlbowman-logo.svg", "HL Bowman", "The best decision I've ever made for the business.", "Bryan Enders, President, HL Bowman"),
    _bx_photo(CP_LODI, "/assets/customers/lodi/lodi-truck-960.webp", "1,000+", "calls in 90 days that used to go to voicemail", "bx-narrow"),
])
SG_BANDS = {"sila": SG_BX_SILA, "enterprise": SG_BX_ENT, "owner": SG_BX_OWN}
CP_LOGOS = [("l-windownation.svg", "Window Nation"), ("l-genzryan.svg", "Genz-Ryan"), ("l-shipley.svg", "Shipley"),
            ("l-lodi.svg", "Lodi"), ("l-omnia.svg", "Omnia"), ("l-sila.svg", "Sila"), ("l-straightaway.svg", "Straightaway")]
chead = head.replace("</head>", '  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Special+Gothic:wdth,wght@75,600&display=swap" />\n  <link rel="stylesheet" href="stack.css?v={V}" />\n  <link rel="stylesheet" href="careers.css?v={V}" />\n  <link rel="stylesheet" href="segments.css?v={V}" />\n  <link rel="stylesheet" href="demo-modal.css?v={V}.2" />\n  <link rel="stylesheet" href="compare.css?v={V}" />\n  <meta name="avoca-copy" content="{COPY}" />\n</head>')
ctail = f"""
{cta}
{footer}
  <script src="btn.js?v=25"></script>
  <script src="nav.js?v=1794969015"></script>
  <script src="free-email-domains.js?v=1" defer></script>
  <script src="cta-form.js?v=19"></script>
  <script src="sky.js?v=1"></script>
  <script src="stripes.js"></script>
  <script src="footer-mark.js?v=7"></script>
  <script src="mobile.js?v=55"></script>
</body>
</html>
"""
# switcher list: data/compare/_competitors.json (names, with a page once one exists), plus any compare JSON not listed there
# competitor pages come from Sanity (competitorPage + compareSettings): refresh data/compare first; offline, or with
# NO_SANITY=1, the last fetched JSON is used as is
if not __import__("os").environ.get("NO_SANITY"):
    import subprocess as _sp, sys as _sys
    try: _sp.run([_sys.executable, "fetch-compare.py"], check=True, timeout=30, capture_output=True)
    except Exception as _e: print("compare: Sanity fetch skipped, using data/compare as saved:", getattr(_e, "stderr", b"").decode()[-200:] if isinstance(getattr(_e, "stderr", None), bytes) else _e)
_cps = [_j.load(open(f)) for f in sorted(glob.glob("data/compare/[!_]*.json"))]
_cpd = _j.load(open("data/compare/_competitors.json"))["competitors"]
CP_LOGO = {x["name"]: x.get("logo") for x in _cpd}
CP_MONO = {x["name"] for x in _cpd if x.get("hoverMono")}
CP_ALL = {x["name"]: x.get("page") for x in _cpd}
for x in _cps: CP_ALL[x["competitorName"]] = CP_ALL.get(x["competitorName"]) or f"compare-{x['slug']}.html"
# (Dec 14) drop comparisons that only exist on the old avoca.ai (Podium): this site replaces it, so those links would 404
CP_ALL = {k: v for k, v in CP_ALL.items() if not (v or "").startswith("http")}
CP_ALL = sorted(CP_ALL.items(), key=lambda kv: kv[0].lower())
def _cpmark(n, color=False):
    if color and CP_LOGO.get(n):  # dropdown: the competitor's full-colour logo (assets/cmp/color)
        return f'<img class="cp-mark" src="{CP_LOGO[n].replace("assets/cmp/", "assets/cmp/color/")}?v=1" alt="" width="22" height="22">'
  # the competitor's own brand mark (assets/cmp, traced to SVG); a letter tile if there isn't one yet
    if CP_LOGO.get(n) and n in CP_MONO:  # white-on-navy on hover (CSS mask of the same file)
        return f'<span class="cp-mark cp-mk-mono" style="--mk:url({CP_LOGO[n]}?v=2)" aria-hidden="true"><img src="{CP_LOGO[n]}?v=2" alt="" width="22" height="22"></span>'
    return f'<img class="cp-mark" src="{CP_LOGO[n]}?v=2" alt="" width="22" height="22">' if CP_LOGO.get(n) else f'<span class="cp-mark" aria-hidden="true">{_h.escape(n[0])}</span>'
_CP_VAULT = []
for cf in sorted(glob.glob("data/compare/[!_]*.json")):
    c = _j.load(open(cf)); comp = c["competitorName"]; h = c["hero"]
    # sections hidden on the current design; a page fetched from Sanity (fetch-compare.py) doesn't carry them
    for k, v in {"glance": {"title": "", "columns": [], "rows": []}, "cost": {"title": "", "note": "", "columns": [], "rows": []},
                 "why": {"title": "", "rows": []}, "shortAnswer": {"title": "", "body": ""}, "platform": {"title": "", "cards": []}}.items(): c.setdefault(k, v)
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": __import__("re").sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", f["a"])}} for f in c["faqs"] if not f["a"].startswith("TBC")]}
    body = f"""
  <main class="cp" id="comparePage">
    <section class="cp-hero bp" data-frame="off">
      {FRAME}
      <div class="cms-wrap cp-hero-in">
        <div class="cp-hero-top">
          <div class="cp-hero-copy">
            <nav class="cp-crumb" aria-label="Comparisons"><a class="cp-crumb-us" href="index.html" aria-label="Avoca"><img src="assets/logo-icon.svg" width="22" height="22" alt=""><img class="cp-crumb-word" src="assets/logo-wordmark.svg" width="81" height="16" alt=""></a><i aria-hidden="true">/</i>
              <div class="cp-pick"><button type="button" class="cp-pick-btn" aria-expanded="false" aria-controls="cpMenu">{_cpmark(comp)}{_h.escape(comp)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>
                <ul class="cp-menu" id="cpMenu" hidden>{"".join((f'<li><a href="{u}"{' aria-current="page"' if n == comp else ''}>{_cpmark(n, True)}<span class="cp-nm">{_h.escape(n)}</span></a></li>' if u else f'<li><span class="cp-soon" aria-disabled="true">{_cpmark(n, True)}<span class="cp-nm">{_h.escape(n)}</span><em>Soon</em></span></li>') for n, u in CP_ALL)}</ul></div></nav>
            <h1>{_h1dim(h['headline'])}</h1>
            <p class="cp-sub">{_t(h['subheading'])}</p>
            {f'<a class="cp-textlink" href="{h["link"][1]}">{_h.escape(h["link"][0])}{ARW}</a>' if h.get("link") else ""}
          </div>
          <div class="cp-ctas cp-hero-slot"><div class="cp-hero-card">{CP_HFORM.replace("__CTA__", _h.escape(h['primary'][0]))}</div></div>
        </div>
        <div class="cp-hb">
          <div class="cp-hb-stat"><div class="cp-hb-copy"><b>{_h.escape(h['stat']['num'])}</b><p>{_h.escape(h['stat']['label'])}</p></div>
            <figure class="cp-chart cp-houses" aria-hidden="true">{CP_HOUSES}
              <figcaption><span>{_h.escape(h['stat']['from'])}</span><span class="is-now">{_h.escape(h['stat']['to'])}</span></figcaption></figure></div>
          <div class="cp-hb-logos"><p class="cp-hb-k">{_h.escape(h['switched']['title'])}</p>{"".join(f'<div class="cp-hb-logo"><img src="{l[0] if l[0].startswith("http") else "assets/cmp/switched/" + l[0]}" alt="{_h.escape(l[1])}"{' class="is-light"' if len(l) > 2 else ''} loading="lazy"></div>' for l in h['switched']['logos'])}</div>
        </div>
      </div>
    </section>
    {_cpwhy(c)}
    {_cpqs(c)}
    <section hidden data-hidden="where each one fits: removed for now" class="cp-sec bp" data-frame="on" id="compare">
      {FRAME}
      <div class="cms-wrap"><h2 class="cp-h2">{_br(c['glance']['title'])}</h2>{_table(c['glance'], comp)}</div>
    </section>
    <section hidden data-hidden="cost: removed for now" class="cp-sec bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap"><div class="cp-head"><h2 class="cp-h2">{_h.escape(c['cost']['title'])}</h2><p class="cp-note">{_h.escape(c['cost']['note'])}</p></div>{_table(c['cost'], comp)}</div>
    </section>
    <section hidden data-hidden="why: hidden for now" class="cp-sec bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <div class="cp-why-head{'' if c['why'].get('lede') else ' no-lede'}"><h2 class="cp-h2">{_h.escape(c['why']['title'])}</h2>{f"<p>{_h.escape(c['why']['lede'])}</p>" if c['why'].get('lede') else ''}</div>
        <div class="cp-rows">{"".join(f'<article class="cp-row"><div class="cp-row-txt">{f'<span class="cp-n cp-prod">{CP_PICON.get(r["product"], "")}{_h.escape(r["product"])}</span>' if r.get("product") else f'<span class="cp-n">0{i}</span>'}<h3>{_h.escape(r["title"])}</h3><p>{_t(r["body"])}</p></div><div class="cp-visual{' cp-has-mo' if CP_MOMENT.get(r.get("product")) else ''}" role="img" aria-label="{_h.escape(r["visual"])}"{f' data-moment="{CP_MOMENT[r["product"]]}" data-label="{_h.escape(r["product"])}"' if CP_MOMENT.get(r.get("product")) else ''}><span>Placeholder</span></div></article>' for i, r in enumerate(c['why']['rows'], 1))}</div>
      </div>
    </section>
    <section class="ch-early cp-answer-film"{' hidden data-hidden="film: moved behind the operator quotes"' if c.get('operatorQuotes') else ''} aria-label="{_h.escape(c['shortAnswer']['title'])}">
      <video muted loop playsinline preload="none" data-hls="https://stream.mux.com/3yc3sJt01zvU3fjuxkWrO4lT1Guec1LGyCm01hWv00eikk.m3u8" poster="https://image.mux.com/3yc3sJt01zvU3fjuxkWrO4lT1Guec1LGyCm01hWv00eikk/thumbnail.webp?width=1920&time=4" aria-hidden="true"></video>
      <div class="ch-early-scrim" aria-hidden="true"></div>
      <div class="ch-early-copy"><h2>{_br(c['shortAnswer']['title'])}</h2><p>{_t(c['shortAnswer']['body'])}</p>{f'<a class="cp-textlink" href="{c["shortAnswer"]["link"][1]}">{_h.escape(c["shortAnswer"]["link"][0])}{ARW}</a>' if c['shortAnswer'].get('link') else ''}</div>
    </section>
    <section class="cp-band{' cp-band-solid' if c.get('questions') else ''}" aria-labelledby="{'cpCalcH' if c.get('calc') else 'cpBandH'}">
      <div class="cms-wrap">
        {'' if c.get('questions') else _cpqs(c)}
        {_cpcalc(c)}
        <div class="cp-band-platform"{' hidden data-hidden="platform: calculator here instead"' if c.get('calc') else ''}><h2 class="cp-h2">{_h.escape(c['platform']['title'])}</h2>
        <div class="cp-cards">{"".join(f'<a class="cp-card" href="{x["href"]}"><b>{_h.escape(x["title"])}</b><span>{_h.escape(x["body"])}</span>{ARW}</a>' for x in c['platform']['cards'])}</div></div>
      {_cpsbs(c)}
      <div class="cp-faq-in cp-band-faq">
          <div><h2 class="cp-h2">Frequently asked questions</h2>
            {f'<nav class="cp-related" aria-label="Other comparisons"><p>Compare Avoca with other tools</p>{"".join(f"<a href=\"{u}\">{_h.escape(l)}{ARW}</a>" for l, u in c["related"] if not u.startswith("http"))}</nav>' if c.get("related") else ""}</div>
          <div class="cp-faq">{"".join(f'<details{" open" if not i else ""}><summary><span>{_h.escape(f["q"])}</span><i aria-hidden="true"></i></summary><p>{_md(f["a"])}</p></details>' for i, f in enumerate(c['faqs']))}</div>
        </div>
      </div>
    </section>
  </main>
  <script type="application/ld+json">{_j.dumps(faq_ld)}</script>
  <script>
    // hero form: when step 2 opens the card runs past the hero row; push the content below down by the overflow
    (() => {{ const card = document.querySelector(".cp-hero-card"), top = document.querySelector(".cp-hero-top"); if (!card || !top) return;
      // overflow from where the card will end up (its set top + its height), not its mid-transition position, so the
      // content below moves once, straight to its final place
      const fit = () => {{ top.style.marginBottom = ""; if (innerWidth <= 900) return;
        const slotTop = card.parentElement.getBoundingClientRect().top, cardBottom = slotTop + (parseFloat(card.style.top) || 0) + card.offsetHeight;
        const over = cardBottom - top.getBoundingClientRect().bottom; top.style.marginBottom = over > 0 ? over + "px" : ""; }};
      // step 2: the card's top lines up with the breadcrumb (logo row); step 1 stays where it is
      const steps = card.querySelector(".cta-steps"), crumb = document.querySelector(".cp-crumb");
      const place = () => {{ if (innerWidth <= 900 || !steps || steps.dataset.step !== "2") {{ card.style.top = ""; fit(); return; }}
        const slot = card.parentElement.getBoundingClientRect().top; card.style.top = (crumb.getBoundingClientRect().top - slot) + "px"; fit(); }};
      if (steps) new MutationObserver(place).observe(steps, {{ attributes: true, attributeFilter: ["data-step"] }});
      card.addEventListener("transitionend", (e) => {{ if (e.propertyName === "top") fit(); }});
      new ResizeObserver(fit).observe(card); addEventListener("resize", () => {{ fit(); place(); }}); }})();
    // competitor switcher (Framer's breadcrumb dropdown): hover (or click/tap, Enter) to open; Esc, outside click or picking closes; arrows move focus
    (() => {{ const b = document.querySelector(".cp-pick-btn"), m = document.getElementById("cpMenu"); if (!b) return;
      const links = () => [...m.querySelectorAll("a")];
      const set = (o, focus = true) => {{ m.hidden = !o; b.setAttribute("aria-expanded", String(o)); if (o && focus) (m.querySelector("[aria-current]") || links()[0])?.focus(); }};
      // hover opens it on mouse/trackpad (a short grace period so moving into the menu doesn't close it); click/tap and keyboard still toggle
      const pick = b.closest(".cp-pick"); let t = 0;
      if (matchMedia("(hover: hover) and (pointer: fine)").matches) {{
        pick.addEventListener("pointerenter", () => {{ clearTimeout(t); set(true, false); }});
        pick.addEventListener("pointerleave", () => {{ t = setTimeout(() => set(false), 180); }});
      }}
      b.addEventListener("click", (e) => {{ if (e.detail && matchMedia("(hover: hover) and (pointer: fine)").matches) return; set(m.hidden); }});
      document.addEventListener("click", (e) => {{ if (!m.hidden && !e.target.closest(".cp-pick")) set(false); }});
      document.addEventListener("keydown", (e) => {{ if (m.hidden) return; if (e.key === "Escape") {{ set(false); b.focus(); }}
        if (/^Arrow(Up|Down|Left|Right)$/.test(e.key)) {{ e.preventDefault(); const L = links(), i = L.indexOf(document.activeElement), d = /Down|Right/.test(e.key) ? 1 : -1; L[(i + d + L.length) % L.length].focus(); }} }}); }})();
  </script>
  <script src="data/customers.js?v={V}"></script>
  <script>
</script>
"""
    ch = re.sub(r'<meta name="description" content="[^"]*" />', lambda m: f'<meta name="description" content="{_h.escape(c["seo"]["metaDescription"], quote=True)}" />', chead.replace("{TITLE}", _h.escape(c["seo"]["seoTitle"])))
    # per-comparison share image if one exists (assets/og-<slug>.jpg, 1200×630); otherwise the site default
    if __import__("os").path.exists(f"assets/og-{c['slug']}.jpg"): ch = ch.replace("assets/og.jpg?v=2", f"assets/og-{c['slug']}.jpg?v=1")
    # (Dec 14) Esteban: hidden blocks go to the vault (one copy, from the first comparison) instead of shipping hidden
    _hid = re.findall(r'\n    <section[^>]* hidden data-hidden="[^"]*"[^>]*>.*?\n    </section>', body, re.S) + re.findall(r'<div class="cp-band-platform" hidden data-hidden="[^"]*">.*?</div></div>', body, re.S)
    for _x in _hid: body = body.replace(_x, "", 1)
    if _hid and not _CP_VAULT: _CP_VAULT.append((f"Compare: {comp}", f"compare-{c['slug']}.html", "Dec 14, 2026", "Hidden blocks (where each fits, cost, why, film, platform cards)", "\n".join(_hid)))
    page = (ch + "\n" + top + body + ctail).replace("{COPY}", cf).replace("</body>", '  <script src="xray.js?v={V}"></script>\n  <script src="devgrid.js?v=6"></script>\n  <script src="tokens-model.js?v=2"></script>\n  <script src="tokens-panel.js?v=6"></script>\n  <script src="layout-editor.js?v=5"></script>\n  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>\n  <script src="early.js?v={V}"></script>\n  <script src="stack.js?v={V}"></script>\n  <script src="cp-moments.js?v={V}"></script>\n  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js"></script>\n  <script src="lottie-icons.js?v={V}"></script>\n  <script src="segments.js?v={V}"></script>\n  <script src="demo-modal.js?v={V}.5"></script>\n  <script src="compare-calc.js?v={V}"></script>\n  <script src="edit.js?v={V}"></script>\n</body>')
    open(f"compare-{c['slug']}.html", "w").write(page.replace("{V}", V))
    print(f"built compare-{c['slug']}.html")


# Partner pages: built further down, right after demo.html (they start from the finished demo page)

# ---------------- Changelog (What's new): same chrome as the Newsroom; entries from Sanity via fetch-changelog.py -> data/changelog.json (?edit edits them) ----------------
# The newest entry is the feature (its Mux video plays right on the page, muted and looping, when it has one), then a filterable dated list (10 at a time, Load more).
# Media comes from Sanity; an entry without any gets the skeleton background, never a stand-in image.
import datetime as _dt
CL = _j.load(open("data/changelog.json"))
# no webinars on the changelog (Carey, Dec 10): the replays (type Webinar, or "Webinar Replay" in the title) stay in Sanity but not on the page
CL["entries"] = [e for e in CL["entries"] if e["type"] != "Webinar" and "webinar" not in e["title"].lower()]
def _cldate(d): return _dt.date.fromisoformat(d).strftime("%b %-d, %Y")
def _cltags(e): return f'<span class="cl-tags"><i class="cl-type" data-type="{e["type"].lower()}">{_h.escape(e["type"])}</i>' + (f'<i>{_h.escape(e["area"])}</i>' if e.get("area") else "") + "</span>"
def _clpath(e): return f'<p class="cl-path">{_h.escape(e["path"])}</p>' if e.get("path") else ""
def _cltree(e):  # "Settings > Team Notifications" as a small directory tree: each level steps in under the last, joined by an elbow line
    if not e.get("path"): return ""
    parts = [x.strip() for x in e["path"].split(">") if x.strip()]
    return '<ol class="cl-tree" aria-label="Where to find it">' + "".join(f'<li style="--l:{i}">{_h.escape(x)}</li>' for i, x in enumerate(parts)) + "</ol>"
def _climg(e, w, eager=False):
    if not e.get("image"): return '<div class="cl-thumb" aria-hidden="true"></div>'
    u = e["image"]; u += ("&" if "?" in u else "?") + (f"width={w}" if "image.mux.com" in u else f"w={w}&auto=format")
    return f'<div class="cl-thumb"><img src="{_h.escape(u)}" alt="" loading="{"eager" if eager else "lazy"}" decoding="async"></div>'
PLAY = '<svg data-lt="play" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/></svg>'
ARR = '<svg data-lt="arrow-right" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
def _clrowthumb(e):  # list rows: an update with a Mux video gets a play button; a tap plays it right there in the list with sound (Carey, Dec 10)
    t = _climg(e, 1200)
    if not e.get("video"): return t
    btn = f'<button type="button" class="cl-play" aria-label="Play the video: {_h.escape(e["title"])}">{PLAY}</button>'
    return t.replace(' aria-hidden="true"', "", 1).replace('<div class="cl-thumb"', f'<div class="cl-thumb" data-video="{_h.escape(e["video"])}"', 1)[:-len("</div>")] + btn + "</div>"
L0, rest = CL["entries"][0], CL["entries"][1:]
rows = "\n".join(f"""        <article class="cl-row" data-type="{e["type"].lower()}"{" hidden data-more" if k >= 10 else ""}>
          <div class="cl-row-side"><time datetime="{e["date"]}">{_cldate(e["date"])}</time>{_cltree(e)}</div>
          <div class="cl-row-txt">{_cltags(e)}<h3><a class="cl-go" href="changelog-post.html?slug={_h.escape(e["slug"])}">{_h.escape(e["title"])}</a></h3>{f'<p class="cl-desc">{_h.escape(e["desc"])}</p>' if e.get("desc") else ""}</div>
          {_clrowthumb(e)}
        </article>""" for k, e in enumerate(rest))
_types = [t for t in ["Feature", "Improvement", "Fix", "Update"] if any(e["type"] == t for e in CL["entries"])]
chips = '<button type="button" class="cl-chip" data-f="all" aria-pressed="true">All</button>' + "".join(f'<button type="button" class="cl-chip" data-f="{t.lower()}" aria-pressed="false"><i class="cl-sq" data-type="{t.lower()}"></i>{t}</button>' for t in _types)
_vid = f' data-video="{_h.escape(L0["video"])}"' if L0.get("video") else ""
SOUND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
_play = f'<button type="button" class="cl-play cl-sound" aria-label="Play the update with sound">{SOUND}</button>' if L0.get("video") else ""
_watch = f'<button type="button" class="cl-watch">Watch the update{ARR}</button>' if L0.get("video") else ""
# ---- brand blue stats band: three flat cards (big number, label, sparkline, three small figures, a status line).
# "auto" numbers are counted from the changelog itself (past 365 days); "TBC" numbers render as skeletons until we have the real figure.
_today = _dt.date.today(); _yr = [e for e in CL["entries"] if _dt.date.fromisoformat(e["date"]) >= _today - _dt.timedelta(days=365)]
def _spark_unused(vals):
    if not vals or max(vals) == 0: return '<div class="cl-spark cl-skel" aria-hidden="true"></div>'
    w, h, m = 220, 72, max(vals); pts = [(i * w / (len(vals) - 1), h - 4 - (v / m) * (h - 12)) for i, v in enumerate(vals)]
    line = " ".join(f"{x:.1f},{y:.1f}" for x, y in pts)
    return f'<svg class="cl-spark" viewBox="0 0 {w} {h}" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,{h} {line} {w},{h}" /><polyline points="{line}" /></svg>'
def _stat(x):
    # "auto" = counted from the changelog (past 365 days); anything else is set in data/changelog.json ("placeholder": true marks figures still to confirm)
    if x["num"] == "auto":
        feats = [e for e in _yr if e["type"] == "Feature"]; num = str(len(feats))
        minis = [("Features", len(feats)), ("Improvements", sum(e["type"] == "Improvement" for e in _yr)), ("Updates", sum(e["type"] == "Update" for e in _yr))]
        note = f'Latest: {CL["entries"][0]["title"].split(":")[0]}'
    else:
        num, minis, note = x["num"], x.get("minis", []), x.get("note", "")
    ph = ' data-placeholder' if x.get("placeholder") else ""
    mini = "".join(f'<div><dt>{_h.escape(str(k))}</dt><dd>{_h.escape(str(v))}</dd></div>' for k, v in minis)
    return f'''<article class="cl-stat"{ph}>
            <p class="cl-stat-tag"><img src="assets/logo-icon.svg" width="14" height="14" alt=""><span>{_h.escape(x["tag"])}</span></p>
            <div><b class="cl-num">{_h.escape(num)}</b><span class="cl-stat-label">{_h.escape(x["label"])}</span></div>
            <dl class="cl-minis">{mini}</dl>
            <p class="cl-stat-note"><i></i>{_h.escape(note)}</p>
          </article>'''
_stats = ("""    <section class="cl-stats" aria-label="Avoca by the numbers" hidden data-hidden="Waiting on real figures">
      <div class="cms-wrap cl-stats-in">
          """ + "\n          ".join(_stat(x) for x in CL.get("stats", [])) + """
      </div>
    </section>
""") if CL.get("stats") else ""
H = CL["hero"]
cl_page = bhead.replace("{TITLE}", "What's New | Avoca").replace("</head>", '  <link rel="stylesheet" href="changelog.css?v={V}" />\n  <meta name="avoca-copy" content="data/changelog.json" />\n</head>') + "\n" + top + f"""
  <main class="changelog">
    <section class="cl-hero">
      <div class="cms-wrap cl-hero-in">
        <div><p class="cl-eyebrow">{_h.escape(H["eyebrow"])}</p><h1>{_h.escape(H["title"])}</h1></div>
      </div>
    </section>
    <section class="cl-latest" id="latest">
      <div class="cms-wrap cl-latest-in">
        <div class="cl-media"{_vid}>{_climg(L0, 1600, True)}{_play}</div>
        <div class="cl-latest-txt">
          <h2><a class="cl-go" href="changelog-post.html?slug={_h.escape(L0["slug"])}">{_h.escape(L0["title"])}</a></h2>
          {f'<p class="cl-desc">{_h.escape(L0["desc"])}</p>' if L0.get("desc") else ""}
          {_clpath(L0)}
          {_watch}
          <div class="cl-latest-meta"><p class="cl-eyebrow"><span>Latest · <time datetime="{L0["date"]}">{_cldate(L0["date"])}</time></span></p>{_cltags(L0)}</div>
        </div>
      </div>
    </section>
    <section class="cl-list bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <div class="cl-bar">
          <label class="bl-search">{SEARCH_ICO}<input type="search" id="clSearch" placeholder="Search updates" aria-label="Search updates" autocomplete="off"></label>
          <div class="cl-chips" role="group" aria-label="Filter updates">{chips}</div>
        </div>
        <div class="cl-rows" id="clRows">
{rows}
        </div>
        <p class="cl-empty" id="clEmpty" hidden>No updates match that yet.</p>
        <div class="bl-more" id="clMoreWrap"><button type="button" class="btn" data-variant="shift" data-tone="navy" id="clMore">Load more</button></div>
      </div>
    </section>
  </main>
  <script>
    // type chips + search (both look at every entry); with neither on, the list shows 10 more per Load more
    (() => {{ const rows = [...document.querySelectorAll(".cl-row")], q = document.getElementById("clSearch"), empty = document.getElementById("clEmpty"), more = document.getElementById("clMoreWrap"); let f = "all", shown = 10;
      const run = () => {{ const s = q.value.trim().toLowerCase(), all = f === "all" && !s; let n = 0, m = 0;
        rows.forEach((r) => {{ const ok = (f === "all" || r.dataset.type === f) && (!s || r.textContent.toLowerCase().includes(s)); m += ok; const vis = ok && (!all || m <= shown); r.hidden = !vis; n += vis; }});
        empty.hidden = !!n; more.hidden = !all || shown >= rows.length; }};
      document.querySelectorAll(".cl-chip").forEach((b) => b.addEventListener("click", () => {{ f = b.dataset.f; document.querySelectorAll(".cl-chip").forEach((c) => c.setAttribute("aria-pressed", c === b)); run(); }}));
      document.getElementById("clMore").addEventListener("click", () => {{ shown += 10; run(); }});
      q.addEventListener("input", run); run();
      // pin the filter bar right under the fixed nav (its height changes with the banner and breakpoint)
      const bar = document.querySelector(".cl-bar"), nav = document.getElementById("siteNav");
      const stick = () => {{ const t = Math.max(0, Math.round(nav?.getBoundingClientRect().bottom || 0)); document.documentElement.style.setProperty("--cl-stick", t + "px"); bar.classList.toggle("is-stuck", Math.round(bar.getBoundingClientRect().top) <= t); }};
      // the nav slides away on scroll down and back on scroll up: follow it for the length of its slide
      let until = 0; const follow = () => {{ stick(); if (performance.now() < until) requestAnimationFrame(follow); }};
      const kick = () => {{ const go = performance.now() > until; until = performance.now() + 600; if (go) requestAnimationFrame(follow); }};
      stick(); addEventListener("scroll", kick, {{ passive: true }}); addEventListener("resize", stick);
      // the latest update's Mux video plays right on the page: muted and looping while it's in view (not with reduced motion);
      // a tap on it (or the sound button, or "Watch the update") restarts it once with sound and controls. hls.js loads after this script, so wait for it.
      const media = document.querySelector(".cl-media[data-video]");
      const vid = () => {{ if (!media) return; const v = document.createElement("video"), src = "https://stream.mux.com/" + media.dataset.video + ".m3u8"; let on = false;
        v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = "none"; v.poster = media.querySelector("img")?.src || "";
        const load = () => {{ if (on) return; on = true; if (window.Hls?.isSupported()) {{ const h = new Hls({{ capLevelToPlayerSize: true }}); h.loadSource(src); h.attachMedia(v); }} else if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src; }};
        media.querySelector(".cl-thumb").replaceChildren(v);
        const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
        new IntersectionObserver(([en]) => {{ if (!en.isIntersecting) v.pause(); else if (!still || !v.muted) {{ load(); v.play().catch(() => {{}}); }} }}, {{ threshold: .3 }}).observe(media);
        let loud = false; const sound = () => {{ if (loud) return; loud = true; load(); v.muted = false; v.loop = false; v.controls = true; v.currentTime = 0; v.play().catch(() => {{}}); media.querySelector(".cl-play")?.remove(); media.classList.add("is-sound"); }};
        media.addEventListener("click", sound); document.querySelector(".cl-watch")?.addEventListener("click", sound); }};
      // the other updates' videos play right in the list too: a tap on the picture (or its play button) swaps in the video, with sound and controls;
      // it pauses when it leaves the screen (scrolled away, filtered out)
      const rowVids = () => document.querySelectorAll(".cl-row .cl-thumb[data-video]").forEach((t) => t.addEventListener("click", () => {{
        if (t.querySelector("video")) return; const v = document.createElement("video"), src = "https://stream.mux.com/" + t.dataset.video + ".m3u8";
        v.playsInline = true; v.controls = true; v.poster = t.querySelector("img")?.src || "";
        if (window.Hls?.isSupported()) {{ const h = new Hls({{ capLevelToPlayerSize: true }}); h.loadSource(src); h.attachMedia(v); }} else if (v.canPlayType("application/vnd.apple.mpegurl")) v.src = src;
        t.replaceChildren(v); t.classList.add("is-on"); v.play().catch(() => {{}});
        new IntersectionObserver(([en]) => {{ if (!en.isIntersecting) v.pause(); }}).observe(t); }}));
      // one sound at a time: a video that starts playing with sound pauses any other that has sound
      document.addEventListener("play", (ev) => {{ if (ev.target.muted) return; document.querySelectorAll("video").forEach((o) => {{ if (o !== ev.target && !o.muted) o.pause(); }}); }}, true);
      const go = () => {{ vid(); rowVids(); }};
      if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go(); }})();
  </script>
""" + btail.replace("</body>", '  <script src="edit.js?v={V}"></script>\n</body>')
open("changelog.html", "w").write(cl_page.replace("{V}", V))
print("built changelog.html")


# ---------------- Integrations (after apple.com/app-store, in our system): a drifting wall of logo tiles over a centred display headline,
# a bento of feature + stat cards, one horizontally scrolling shelf per category, then trust cards. Copy + list: data/integrations.json (?edit).
IG = _j.load(open("data/integrations.json"))
_ilogo = lambda key: f"assets/integrations/{key}.svg"
_all = [a for sh in IG["shelves"] for a in sh["apps"]]
_cols = 9
_wall = "".join(f'<div class="ig-col" style="--d:{c};--c:{abs(c - (_cols - 1) / 2):.1f}">' + "".join(f'<span class="ig-tile" style="--r:{k}"><img src="{_ilogo(_all[(c * 3 + k % 4) % len(_all)][1])}" alt="" loading="eager" decoding="async"></span>' for k in range(8)) + "</div>" for c in range(_cols))
def _iapp(a):
    name, key, line = a[0], a[1], a[2]; href = a[3] if len(a) > 3 else ""
    tag = "a" if href else "div"; attr = f' href="{href}"' if href else ""
    more = f'<span class="ig-app-go">Learn more{ARR}</span>' if href else '<span class="ig-app-go ig-app-on">Connected</span>'
    return f'<{tag} class="ig-app"{attr}><span class="ig-app-logo"><img src="{_ilogo(key)}" alt="" loading="lazy" decoding="async"></span><b>{_h.escape(name)}</b><p>{_h.escape(line)}</p>{more}</{tag}>'
_shelves = "\n".join(f'''        <div class="ig-shelf">
          <div class="ig-shelf-h"><div><h3>{_h.escape(sh["title"])}</h3><p>{_h.escape(sh["lede"])}</p></div><div class="ig-arrows"><button type="button" data-dir="-1" aria-label="Scroll back">{ARR}</button><button type="button" data-dir="1" aria-label="Scroll forward">{ARR}</button></div></div>
          <div class="ig-track" tabindex="0" aria-label="{_h.escape(sh["title"])}">{"".join(_iapp(a) for a in sh["apps"])}</div>
        </div>''' for sh in IG["shelves"])
B, T, HH = IG["bento"], IG["trust"], IG["hero"]
# lead sources (data/integrations.json bento.leads.sources): navy marks, no boxes (Dec 11). The single-colour "-white" file is the mask, so
# knockouts (Thumbtack's T, Facebook's f) stay cut out; a source with no logo file yet shows its name
_lead_logos = "".join((f'<i class="ig-ll" role="img" aria-label="{_h.escape(x["name"])}" style="--logo:url(assets/integrations/{x["logo"]}-white.svg)"></i>' if x.get("logo")
                       else f'<span class="ig-ll-name">{_h.escape(x["name"])}</span>') for x in IG["bento"]["leads"]["sources"])
ig_page = bhead.replace("{TITLE}", "Integrations | Avoca").replace("</head>", '  <link rel="stylesheet" href="integrations.css?v={V}" />\n  <meta name="avoca-copy" content="data/integrations.json" />\n</head>') + "\n" + top + f"""
  <main class="integrations">
    <section class="ig-hero">
      <div class="ig-wall" aria-hidden="true">{_wall}</div>
      <div class="cms-wrap ig-hero-copy">
        <p class="ig-mark"><span>{_h.escape(HH["eyebrow"])}</span></p>
        <h1>{_h.escape(HH["title"])}</h1>
        <p class="ig-lede">{_h.escape(HH["lede"])}</p>
      </div>
    </section>
    <section class="ig-bento-sec bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <h2 class="ig-h2">{_h.escape(B["title"])}</h2>
        <div class="ig-bento">
          <a class="ig-card ig-feature" href="{B["feature"]["link"][1]}">
            <div class="ig-feature-txt"><h3>{_h.escape(B["feature"]["title"])}</h3><p>{_h.escape(B["feature"]["body"])}</p><span class="ig-link">{_h.escape(B["feature"]["link"][0])}{ARR}</span></div>
            <div class="ig-feature-art" aria-hidden="true"><span class="ig-big-tile"><img src="assets/logo-icon.svg" alt=""></span><i class="ig-sync"><b></b><b></b></i><span class="ig-big-tile"><img src="{_ilogo("service_titan")}" alt=""></span></div>
          </a>
          <div class="ig-card ig-stat ig-navy"><b>{_h.escape(B["stats"][0]["num"])}</b><span>{_h.escape(B["stats"][0]["label"])}</span></div>
          <div class="ig-card ig-leads"><div class="ig-lead-logos" aria-hidden="true">{_lead_logos}</div><h3>{_h.escape(B["leads"]["title"])}</h3><p>{_h.escape(B["leads"]["body"])}</p></div>
          <div class="ig-card ig-stat ig-blue"><b>{_h.escape(B["stats"][1]["num"])}</b><span>{_h.escape(B["stats"][1]["label"])}</span></div>
        </div>
      </div>
    </section>
    <section class="ig-shelves bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <h2 class="ig-h2">Works with what you use.</h2>
{_shelves}
      </div>
    </section>
    <section class="ig-trust bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <h2 class="ig-h2">{_h.escape(T["title"])}</h2>
        <div class="ig-trust-grid">
          <div class="ig-card ig-trust-badge"><div class="ig-badges"><img src="assets/aicpa-soc.avif" alt="AICPA SOC" loading="lazy"><img src="assets/soc2.avif" alt="SOC 2 Type II" loading="lazy"></div><h3>{_h.escape(T["cards"][0]["title"])}</h3><p>{_h.escape(T["cards"][0]["body"])}</p></div>
          {"".join(f'<div class="ig-card"><h3>{_h.escape(c["title"])}</h3><p>{_h.escape(c["body"])}</p></div>' for c in T["cards"][1:])}
        </div>
      </div>
    </section>
  </main>
  <script>
    // shelf arrows scroll one card at a time; they disable at either end
    document.querySelectorAll(".ig-shelf").forEach((s) => {{ const t = s.querySelector(".ig-track"), [prev, next] = s.querySelectorAll(".ig-arrows button");
      const step = () => (t.querySelector(".ig-app")?.offsetWidth || 300) + 8;
      const sync = () => {{ prev.disabled = t.scrollLeft < 4; next.disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 4; s.classList.toggle("ig-fits", prev.disabled && next.disabled); }};
      [prev, next].forEach((b) => b.addEventListener("click", () => t.scrollBy({{ left: step() * +b.dataset.dir, behavior: "smooth" }})));
      t.addEventListener("scroll", sync, {{ passive: true }}); addEventListener("resize", sync); sync(); }});
  </script>
""" + btail.replace("</body>", '  <script src="edit.js?v={V}"></script>\n</body>')
# (Dec 11) hidden from launch: noindex, and its cards no longer link out to the live /integrations/* detail pages
ig_page = ig_page.replace("<head>", '<head>\n  <meta name="robots" content="noindex, nofollow">', 1)
ig_page = _re.sub(r'\shref="https://www\.avoca\.ai/integrations/[^"]*"', "", ig_page)
# (Dec 14) ...and with no link, no link affordance: the feature card becomes a plain card, shelf tiles drop "Learn more"
ig_page = _re.sub(r'<a class="ig-card ig-feature">(.*?)</a>', lambda m: '<div class="ig-card ig-feature">' + _re.sub(r'<span class="ig-link">.*?</span>', "", m.group(1), count=1, flags=_re.S) + '</div>', ig_page, count=1, flags=_re.S)
ig_page = _re.sub(r'<a class="ig-app">(.*?)<span class="ig-app-go">Learn more.*?</span></a>', r'<div class="ig-app">\1</div>', ig_page, flags=_re.S)
open("integrations.html", "w").write(ig_page.replace("{V}", V))
print("built integrations.html")


# ---------------- Changelog post (changelog-post.html?slug=…): the blog post page's UX (sticky contents ruler, subscribe, article type,
# "related" cards with switch-off tags), filled from data/changelog-posts.js (bodies) + the list entries embedded below. ----------------
clp = blog_post.replace("<title>Article | Avoca</title>", "<title>What's New | Avoca</title>")
clp = clp.replace('class="cms-story blog-post" id="blogPost"', 'class="cms-story blog-post changelog-post" id="clPost"')
clp = clp.replace('          <section class="bp-authors" id="bpAuthors" aria-label="Written by"></section>\n', "")
clp = clp.replace('<h2 class="ch-h2">Related articles</h2>', '<h2 class="ch-h2">More updates</h2>').replace("The latest from the newsroom.", "The latest updates.")
clp = clp.replace('  <script src="data/blog.js?v={V}"></script>\n  <script src="customers.js?v={V}"></script>\n  <script src="blog.js?v={V}"></script>\n',
                  '  <script id="clEntries" type="application/json">' + _j.dumps(CL["entries"]).replace("</", "<\\/") + '</script>\n  <script src="data/changelog-posts.js?v={V}"></script>\n  <script src="customers.js?v={V}"></script>\n  <script src="changelog-post.js?v={V}"></script>\n')
clp = clp.replace("</head>", '  <link rel="stylesheet" href="changelog.css?v={V}" />\n</head>', 1)
assert 'id="clPost"' in clp and "changelog-post.js" in clp
open("changelog-post.html", "w").write(clp.replace("{V}", V))
print("built changelog-post.html")

# ---------------- Careers (about page): parkerici.org's home page, section by section, with the live careers copy.
# hero -> backers (one line of logos) -> team film with a quote -> values -> journey (300 squares) -> benefits -> open roles
# (Ashby, via python3 fetch-careers.py). Copy + photos: data/careers.json.
import json as _json, html as _html
_cr = _json.load(open("data/careers.json"))
_roles = _json.load(open("data/careers-roles.json"))
_e = _html.escape
# slot geometry in vw, from the reference at 1440: desktop (left, top, width, height), mobile (or None = hidden), parallax
# (_CR_STRIP + photos_strip are off the page: the team film sits right under the hero instead; Carey, Dec 10)
# each slot takes its photo's own shape (cap cropped to 3:4, team 16:9, phones 3:2), stays inside the page edge and below the hero's top fade (Esteban, Dec 10)
# desktop: each photo snaps to the hero's 12-column grid (start column, span, its own aspect) and steps down 3vw at a time,
# cap cols 5-6, phones cols 7-9, team from col 10 bleeding off the right edge (Esteban, Dec 10); mobile keeps vw slots
_CR_TOP = [((44.93, 11, 14, 18.67), (0, 6, 38, 50.67), 1, (5, 2, "3/4")), ((60.4, 14, 22, 12.38), None, 0, (7, 3, "3/2")), ((83.5, 17, 24, 16), (50, 22, 56, 37.33), 1, (10, 4, "16/9"))]
_CR_STRIP = [((-10.56, 1.53, 23.82, 22.15), (-40.99, 1.81, 82.7, 47.56), 0), ((15.49, 11.81, 21.04, 23.75), (6.37, 61.43, 47.9, 54.06), 1), ((38.75, 4.65, 39.72, 22.85), None, 0), ((80.69, 11.81, 39.51, 21.88), (61.16, 27.26, 79.75, 44.15), 1)]
def _cr_photos(slots, photos, eager):
    out = []
    for (d, m, par, *g), ph in zip(slots, photos):
        st = "--dl:%svw;--dt:%svw;--dw:%svw;--dh:%svw" % d + (";--ml:%svw;--mt:%svw;--mw:%svw;--mh:%svw" % m if m else "") + (";--cs:%s;--sp:%s;--ar:%s" % g[0] if g else "")
        out.append(f'<div class="cr-ph{"" if m else " cr-dt"}{" cr-g" if g else ""}" style="{st}"><div class="cr-ph-in{"" if ph["src"] else " cr-skel"}"{" data-par" if par else ""}>{f'<img src="{ph["src"]}" alt="" style="object-position:{ph["pos"]}{f";scale:{ph['zoom']};transform-origin:{ph['pos']}" if ph.get("zoom") else ""}" loading="{"eager" if eager else "lazy"}" decoding="async">' if ph["src"] else ""}{f'<span class="cr-ph-tag">{_e(ph["tag"])}</span>' if ph.get("tag") else ""}</div></div>')
    return "\n          ".join(out)
_RIPPLE = '<svg viewBox="0 0 100 100" aria-hidden="true">' + "".join(f'<circle cx="50" cy="50" r="49.5" style="animation-delay:{dl}s"/>' for dl in (0, -2.5, -5)) + '</svg>'
_CR_RINGS = ["blue", "orange", "amber", "sky"]
_hv, _vv = _cr["hero"], _cr["values"]
_ARR = '<svg class="cr-arr" data-lt="arrow-right" viewBox="0 0 17 17" aria-hidden="true"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>'
def _btn(label, href, tone="navy"):
    return f'<a class="btn" data-variant="shift" data-tone="{tone}" href="{href}"><span class="btn-label">{_e(label)}</span></a>'
def _panel(sec, flip=False):
    return f"""      <section class="cr-panel{" cr-flip" if flip else ""}" aria-labelledby="cr-{sec["num"]}">
        <div class="cr-panel-img{"" if sec["img"] else " cr-skel"}">{f'<img src="{sec["img"]}" alt="{_e(sec["alt"])}" loading="lazy" decoding="async">' if sec["img"] else ""}</div>
        <div class="cr-panel-copy">
          <h2 class="cr-h2" id="cr-{sec["num"]}">{_e(sec["title"])}</h2>
          <div class="cr-split-copy"><h3>{_e(sec["lead"])}</h3><p>{_e(sec["body"])}</p></div>
        </div>
      </section>
"""
_bk = _cr["backers"]
# backers: one straight line of logos right under the hero, so the hero + logos fill the first screen and the team film
# starts below the fold (Carey, Dec 10: "shouldnt be able to see the video here maybe we put the backed by logos here")
_backers = f"""    <section class="cr-bkline" aria-label="{_e(_bk["label"])}">
      <p class="cr-bkline-label">{_e(_bk["label"])}</p>
      <ul class="cr-bkline-logos">{"".join(f'<li><img src="{l["src"]}" alt="{_e(l["name"])}" loading="eager" decoding="async"></li>' for l in _bk["logos"])}</ul>
    </section>
"""
# values: tall coloured rows (as on the reference's focus areas). Hover, focus or tap a row and the column beside it
# swaps to that value; it returns to the intro when the pointer leaves.
_V_TONES = ["b1", "b2", "b3", "b4"]  # blue ombre, light to dark
# values as the about page's stacked blocks: each one a full-bleed panel in the next blue ombre step, sticking as the next slides over
_vpanels = "".join(f'''      <section class="cr-panel cr-vpanel" data-tone="{_V_TONES[i % 4]}" aria-labelledby="crV{i}">
        <p class="cr-vnum" aria-hidden="true">{i + 1:02d}</p>
        <div class="cr-vpanel-copy"><h3 class="cr-vname" id="crV{i}">{_e(v["name"])}</h3><p>{_e(v["text"])}</p></div>
      </section>
''' for i, v in enumerate(_vv["items"]))
_vrows = "".join(f'<li class="cr-vrow" data-tone="{_V_TONES[i % 4]}"><button type="button" data-i="{i}" aria-pressed="false" aria-controls="crVText"><span>{_e(v["name"])}</span>{_ARR}</button><template><h3>{_e(v["name"])}</h3><p>{_e(v["text"])}</p></template></li>' for i, v in enumerate(_vv["items"]))
_tm = _cr["team"]
# team.video: a file in the repo (data-src, own poster) or a Mux playback id (HLS + Mux thumbnail)
_tm_vid = (f'data-src="{_e(_tm["video"])}" poster="{_e(_tm.get("poster", ""))}"' if "/" in _tm["video"]
           else f'data-mux="{_tm["video"]}" poster="https://image.mux.com/{_tm["video"]}/thumbnail.webp?width=1920&amp;time=1"')
_jn = _cr["join"]
_bf = _cr["benefits"]
_BF_TONES = ["blue", "sky", "amber", "orange", "navy", "cream"]
def _bf_items(g):
    return '<ul class="cr-bf-items">' + "".join(
        f'<li><h3>{_e(it["title"])}</h3><p>{_e(it["text"])}</p></li>'
        for it in g["items"]) + '</ul>'
_benefits = "\n          ".join(f"""<li class="cr-bf" data-tone="{_BF_TONES[i % 6]}"><button type="button" class="cr-bf-head" aria-expanded="false" aria-controls="crBf{i}" data-i="{i}"><span class="cr-bf-name"><span>{_e(g["name"])}</span><span class="cr-bf-lead"><span>{_e(g["lead"])}</span></span></span>{_ARR}</button><div class="cr-bf-body" id="crBf{i}"><div><div class="cr-bf-more">{_bf_items(g)}</div></div></div></li>""" for i, g in enumerate(_bf["groups"]))
_depts = {}
for r in _roles: _depts.setdefault(r["department"], []).append(r)
_rl = _cr["roles"]
_rolelist = "".join(f"""<div class="cr-dept"><h3>{_e(d)} <span>{len(rs)}</span></h3><ul>{"".join(f'<li><a href="{_e(r["url"])}" target="_blank" rel="noopener"><span class="cr-role-t">{_e(r["title"])}</span><span class="cr-role-l">{_e(r["location"])}</span>{_ARR}</a></li>' for r in rs)}</ul></div>""" for d, rs in _depts.items()) or f'<p class="cr-empty">{_e(_rl["empty"])}</p>'
crhead = head.replace("</head>", '  <link rel="stylesheet" href="careers.css?v={V}" />\n  <script>if(!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.classList.add("cr-intro");setTimeout(function(){document.documentElement.classList.remove("cr-intro")},2500)}</script>\n</head>')
careers = crhead.replace("{TITLE}", "Careers | Avoca") + "\n" + top.replace('<body class="cms">', '<body class="cms cr-body">') + f"""
  <main class="cr-page">
    <section class="cr-hero" aria-label="Careers" data-strip-gone>
      <div class="cr-hero-in">
        <div class="cr-cluster" aria-hidden="true">
          {_cr_photos(_CR_TOP, _hv["photos_top"], True)}
        </div>
        <h1 class="cr-title">{f'<span class="cr-kick">{_hv["kicker"]}</span>' if _hv.get("kicker") else ""}<span class="cr-top">{"<br>".join(_hv["title_top"])}</span><br>{"<br>".join(_hv["title_bottom"])}</h1>
        <div class="cr-lede"><p>{_e(_hv["lede"])}</p>{_btn(_hv["cta"], "#open-roles")}</div>
      </div>
    </section>
{_backers}    <section class="cr-team cr-takeover" aria-label="A word from the team">
      <video class="cr-team-vid" id="crTeamVid" {_tm_vid} muted loop playsinline preload="none" aria-hidden="true"></video>
      <div class="cr-team-quote" id="crQuotes" role="region" aria-roledescription="carousel" aria-label="Team quotes">
        <div class="cr-q-stack">{"".join(f'<figure class="cr-q{" is-on" if i == 0 else ""}" id="crQ{i}" role="tabpanel"{"" if i == 0 else " aria-hidden=\"true\""}><blockquote>{_e(q["text"])}</blockquote><figcaption><b>{_e(q["name"])}</b> {_e(q["role"])}</figcaption></figure>' for i, q in enumerate(_tm["quotes"]))}</div>
        <div class="cr-q-tabs" role="tablist" aria-label="Choose a quote">{"".join(f'<button type="button" role="tab" aria-controls="crQ{i}" aria-selected="{str(i == 0).lower()}" aria-label="Quote {i + 1}: {_e(q["name"])}"></button>' for i, q in enumerate(_tm["quotes"]))}</div>
      </div>
      <button class="cr-vid-btn" type="button" aria-label="Pause video" data-state="playing"><svg class="vid-pp" data-lt="play-pause" data-lt-toggle="morph-pause" data-lt-watch="data-state=playing" viewBox="0 0 16 16" aria-hidden="true"><path class="i-pause" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="i-play" d="M5 3l8 5-8 5z"/></svg></button>
    </section>
    <section class="cr-values" aria-labelledby="crValuesTitle">
      <ul class="cr-vrows" role="list" data-lt-still="(max-width: 760px)">{_vrows}</ul>
      <div class="cr-vside">
        <h2 id="crValuesTitle">{_e(_vv["heading"])}</h2>
        <div class="cr-vtext" id="crVText" aria-live="polite"><p>{_e(_vv["body"])}</p></div>
      </div>
    </section>
    <section class="cr-join" aria-labelledby="crJoinTitle">
      <div class="cr-join-in">
        <div class="cr-grid100" id="crGrid100" aria-hidden="true" data-n="{_e(_jn["stat"])}" data-ms="{",".join(str(m["at"]) for m in _jn["milestones"])}" data-hc="{_e(_json.dumps(_jn.get("headcount", [])))}"></div>
        <div class="cr-join-copy">
{f'          <p class="cr-join-k">{_e(_jn["kicker"])}</p>{chr(10)}' if _jn.get("kicker") else ""}          <h2 id="crJoinTitle">{"<br>".join(_e(t) for t in _jn["title"].split(chr(10)))}</h2>
{f'          <p>{_e(_jn["body"])}</p>{chr(10)}' if _jn.get("body") else ""}          <ol class="cr-ms">{"".join(f'<li data-at="{m["at"]}"' + (' class="now"' if m.get("now") else '') + '>' + (f'<a class="cr-ms-a" href="{_e(m["href"])}"' + (' target="_blank" rel="noopener"' if m["href"].startswith("http") else '') + '>' if m.get("href") else '') + f'<span>{_e(m["label"])}</span>' + ('' if m.get("now") else f'<time>{_e(m["date"])}</time>' if m.get("date") else '<i class="cr-skel cr-ms-skel" aria-label="Date to come"></i>') + (f'<span class="cr-ms-go">{_e(m.get("link", "Read"))}<svg data-lt="arrow-right" viewBox="0 0 17 17" aria-hidden="true"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span></a>' if m.get("href") else '') + '</li>' for m in _jn["milestones"])}</ol>
        </div>
      </div>
    </section>
    <section class="cr-benefits" aria-labelledby="crBfTitle">
      <div class="cr-wrap cr-split-grid">
        <ul class="cr-bf-list">
          {_benefits}
        </ul>
        <div class="cr-bf-copy"><h2 id="crBfTitle">{_e(_bf["title"])}</h2><p class="cr-bf-intro">{_e(_bf["body"])}</p><p class="cr-bf-note">{_e(_bf["note"])}</p><div class="cr-bf-out" id="crBfOut" aria-live="polite"></div></div>
      </div>
    </section>
    <section class="cr-roles" id="open-roles" aria-labelledby="crRolesTitle">
      <div class="cr-wrap">
        <h2 class="cr-h2" id="crRolesTitle">{_e(_rl["title"])}</h2>
        <div class="cr-rolelist">{_rolelist}</div>
      </div>
    </section>
  </main>
{{footer}}
  <script src="btn.js?v=25"></script>
  <script src="nav.js?v=1794969015"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js"></script>
  <script src="lottie-icons.js?v={{V}}"></script>
  <script src="assets/vendor/gsap.min.js?v={{V}}"></script>
  <script src="assets/vendor/SplitText.min.js?v={{V}}"></script>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>
  <script src="careers.js?v={{V}}"></script>
  <script src="footer-mark.js?v=7"></script>
  <script src="mobile.js?v=55"></script>
</body>
</html>
""".replace("{footer}", footer)
open("careers.html", "w").write(careers.replace("{V}", V))
print("built careers.html")

# ---------------- Segment pages: the about page's system (careers.css) with Ramp's PE page as the structural reference.
# private-equity.html, mid-sized.html, enterprise.html from data/segments.json (copy doc: "Segment pages: Private Equity,
# Mid-sized, Enterprise (v1)"). hero (display title + lede, staggered photo strip) -> customers (hairline logo grid) ->
# problem (numbered columns) -> what Avoca does (coloured rows, sticky side column with the proof) -> numbers ->
# featured story (full-bleed photo, white quote card) -> rollout (numbered rows) -> under the hood -> FAQ -> closing CTA.
_sg = _json.load(open("data/segments.json"))["pages"]
_SG_TONES = ["b1", "b2", "b3", "b4"]
# Problem -> solution dot field, full page width, no pinning: each dot drifts down its own column with a light parallax as
# the section scrolls past (segments.js) and turns from a grey problem into a coloured solution when it crosses the line
# (44%). Columns: (x, y-start, y-end) in % of the section; neighbours never cross. Mobile uses two columns of three.
_SG_FLOW_D = [(2, 12, 60), (13.5, 28, 72), (25, 6, 56), (36.5, 22, 68), (48, 14, 58), (59.5, 32, 74), (71, 8, 54), (82.5, 24, 66)]
_SG_FLOW_M = [(4, 6, 50), (52, 12, 54), (4, 20, 60), (52, 26, 64), (4, 32, 70), (52, 38, 74)]
_SG_FLOW_AMB = [(7, 4, 40, 5), (19, 36, 70, 4), (31, 16, 48, 6), (44, 2, 34, 4), (53, 40, 70, 5), (66, 20, 46, 4), (77, 38, 72, 6),
                (88, 6, 50, 5), (94, 30, 64, 4), (97, 10, 26, 6), (10, 46, 72, 4), (57, 4, 22, 6), (40, 50, 74, 4), (91, 52, 70, 6)]
# problems that never make it over the line: they drift with the rest but stop just above it (desktop only)
_SG_FLOW_STUCK = [(7.75, 0, 34), (30.75, 0, 30), (53.75, 2, 36), (76.75, -2, 32), (89, 4, 38)]
_SG_FLOW_TONES = ["navy", "blue", "orange", "sky", "amber", "blue", "navy", "orange"]
# depth per dot (-1 far .. 1 near): near dots run ahead of the drift and far ones lag, so the field reads in layers.
# Labeled dots stay shallow so neighbouring labels never meet; the unlabeled ones go deep.
_SG_FLOW_Z = [.3, -.25, .35, -.3, .2, -.35, .3, -.2]
_SG_FLOW_AMBZ = [-.9, .8, -.6, 1, -1, .7, -.5, .9, -.8, .6, -.7, 1, .8, -.9]
# the homepage product accordion (Drive More Traffic ... Take the Wheel), shown under the flow section's heading.
# Same markup as index.html minus its own "Win The Customer" header; styled by feat-sg.css, driven by features.js + stack.js.
_SG_FEAT = re.sub(r'\s*<header class="ft-intro ft-top">.*?</header>', "", block(r'<section class="feat bp"', r'^  </section>'), flags=re.S)
_SG_FEAT_JS = src[src.index('  <!-- (Dec 15) product stack as plain tags'):src.index('</script>', src.index('product/product.js?v=')) + 9]  # static tags (Osano blocks injected scripts in Safari)
# ---------------- Demo page, below the fold: the live /demo page's content in the segment pages' system (careers.css + segments.css) ----------------
# copy: data/demo.json. Call recordings aren't in the repo yet: each player is a skeleton until "src" is filled in.
_DM = _j.load(open("data/demo.json"))
_DQ, _DC = _DM["quote"], _DM["calls"]
# call accordion (the customer-story call card, four across): the open call is wide, the others fold to their tag; click one to open it.
# Play walks the transcript and fills the track. No recordings yet, so each call plays its transcript only ("src" adds the audio later).
_CI = {  # line icons, 24px grid
    "quote": '<path d="M8 4h8v3H8zM6 5.5H5v15h14v-15h-1M8.5 11.5h7M8.5 15h5"/>',
    "booking": '<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M9 15l2 2 4-4"/>',
    "dispatch": '<path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3v3.5h-7M7 19a1.8 1.8 0 1 0 0-.1M17 19a1.8 1.8 0 1 0 0-.1"/>',
    "lead": '<path d="M9.5 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2.5 20c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5M19 8v6M16 11h6"/>',
    "billing": '<path d="M5 3.5h14v17l-2.5-1.5-2.5 1.5-2-1.5-2 1.5-2.5-1.5L5 20.5zM8.5 8h7M8.5 11.5h7M8.5 15h4"/>',
}
_ico = lambda k: f'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round">{_CI[k]}</svg>'
_PLAYI = ('<svg class="dm-pp-play" data-lt="play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z" fill="currentColor"/></svg>'  # (Dec 15) the standard hover play Lottie
          '<svg class="dm-pp-pause" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2"/></svg>')  # static pause while playing
_FFI = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 6v12l8.5-6zM12 6v12l8.5-6z"/></svg>'
def _dmcall(k, c):
    n = len(c["lines"])
    track = "".join(f'<b style="left:{(j / (n - 1)) * 100:.4f}%"></b>' for j in range(n))
    meta = "".join(f'<div><dt>{_e(a)}</dt><dd>{_e(b)}</dd></div>' for a, b in c["meta"])
    script = _e(_j.dumps(c["lines"]))
    src = f' data-src="{c["src"]}"' if c["src"] else ""
    return (f'<li class="dm-acc{" is-open" if k == 0 else ""}" data-lines="{script}"{src}>'
            f'<button type="button" class="dm-acc-tag" aria-expanded="{"true" if k == 0 else "false"}" aria-controls="dmAcc{k}"><b class="dm-acc-chip">{_ico(c["icon"])}<span>{_e(c["tag"])}</span></b><span class="dm-acc-peek" aria-hidden="true"><span class="dm-acc-ic">{_ico(c["icon"])}</span><span class="dm-peek-t">{_e(c["title"])}</span><span class="dm-peek-cta"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>Listen</span></span></button>'
            f'<div class="dm-acc-body" id="dmAcc{k}"><div class="dm-acc-stage"><h3>{_e(c["title"])}</h3><p>{_e(c["text"])}</p><span class="dm-wave" aria-hidden="true">{"<i></i>" * 7}</span></div>'
            f'<div class="dm-acc-player"><button type="button" class="dm-acc-play" aria-label="Play the call">{_PLAYI}</button><p class="dm-acc-line" aria-live="polite">{_e(c["lines"][0][1])}</p><button type="button" class="dm-acc-ff" aria-label="Next line">{_FFI}</button></div>'
            f'<div class="dm-acc-track"><i class="dm-acc-fill"></i>{track}</div>'
            f'<dl class="dm-acc-meta">{meta}</dl></div></li>')
_dmcalls = "".join(_dmcall(k, c) for k, c in enumerate(_DC["items"]))
# after you book: the private equity page's rollout timeline (careers.css .cr-join / .cr-grid100 / .cr-ms, run by careers.js):
# a field of squares fills blue as it scrolls, each step is an orange milestone square, and the steps light up as they're reached
_DA = _DM["after"]
_DA_N = 420
_da_at = [round(1 + f * (_DA_N - 1)) for f in _DA["at"][:len(_DA["steps"])]]
_dmafter = f"""    <section class="cr-join sg-roll dm-after" aria-labelledby="dmAfter">
      <div class="cr-join-in">
        <div class="cr-grid100" id="crGrid100" aria-hidden="true" data-n="{_DA_N}" data-ms="{",".join(str(a) for a in _da_at)}"></div>
        <div class="cr-join-copy">
          <h2 id="dmAfter">{_e(_DA["title"])}</h2>
          <p class="sg-roll-key">{_e(_DA["dots"])}</p>
          <ol class="cr-ms sg-roll-ms">{"".join(f'<li data-at="{_da_at[i]}"><div><h3>{_e(st["title"])}</h3><p>{_e(st["text"])}</p></div></li>' for i, st in enumerate(_DA["steps"]))}</ol>
        </div>
      </div>
    </section>
"""
_dmclose = cta  # the same closing CTA (sky, two-step form) as every other page
# trust and security: the homepage's "Constant Control & Security" section as is (cards, SOC badges, tools marquee; orbit.js runs the first card)
_DM_CTRL = block(r'<section class="ctrl" id="control"', r'^  </section>')
# (Dec 11) Esteban: under the fold, "Meet the AI front office", then the customers page's Early Adopters film (quote card,
# customers.js) and its customer case-study bento (cp-bento); the "after you book" timeline moves to the vault
_VAULT_LATER = []  # sections pages retire this build (demo timeline, segment flows/steps; added to the vault)
_cu = open("customers.html").read()
_DM_CUST = _cu[_cu.index('    <section class="ch-early" id="chEarly"'):_cu.index('    <!-- more customers, blog style')]
_VAULT_LATER.append(("Book a Demo", "demo.html", "Dec 11, 2026", _DA["title"] + " (go-live timeline)", _dmafter))
# (Dec 15) Esteban: the live /demo page's "Your AI Front Office on One Platform" product pillars replace the customer bento under the film
# (copy from avoca.ai/demo). Visuals: the homepage product moments (stack.js MOMENT, shown flat by cp-moments.js as on the compare pages)
_PILLARS = [
    ("Speed to Lead", "Book every lead from every source.", [
        ("Reply Instantly, Follow Up Relentlessly", "Every lead gets a reply in under 60 seconds, then Avoca keeps following up with calls and texts until the job's booked."),
        ("AI That Actually Books", "Avoca runs the full conversation and can actually book complex jobs with no human touch."),
        ("Native to Google LSA", "Built directly into Local Services Ads to respond in 30 seconds or book directly.")], "mo", "Convert Every Lead"),
    ("Outbound", "Fill your board with jobs you actually want.", [
        ("Omnichannel Campaigns", "Turn old leads into new revenue with texts, calls, and direct mail."),
        ("Maintenance and Rehash", "Automatically re-engage maintenance plan members and old estimates before a competitor beats you to it."),
        ("Weather-Based Triggers", "Launch campaigns the moment a cold snap, heat wave, or storm hits your area.")], "mo", "Fill the Board"),
    ("Avo", "Ask Avo anything about your business.", [
        ("Data You Can Act On", "Avo reads your CRM and call data together, so it can answer questions and give you instant recommendations."),
        ("Build Reports Instantly", "Stop waiting on spreadsheets or ops. Ask for a report and get it back in seconds."),
        ("Proactive Alerts", "Avo flags what needs your attention before you have to go looking for it.")], "mo", "Take the Wheel"),
]
def _dmpillar(k, P):
    label, head, feats, kind, anim = P
    vis = f'<div class="cp-visual cp-has-mo dm-pl-vis" role="img" aria-label="{_e(label)} product moment" data-moment="{anim}"></div>'
    lis = "".join(f'<li><h4>{_e(t)}</h4><p>{_e(x)}</p></li>' for t, x in feats)
    return (f'<div class="dm-pl{" is-rev" if k % 2 else ""}"><div class="dm-pl-copy"><span class="dm-pl-lab">{_e(label)}</span><h3>{_e(head)}</h3><ul>{lis}</ul></div>'
            f'<div class="dm-pl-vis">{vis}</div></div>')
_DM_PROD = f"""    <section class="ch-list ch-list-dark dm-prod" aria-labelledby="dmProd">
      <div class="dm-prod-in">
        <div class="dm-head dm-head-c"><h2 class="sg-h2" id="dmProd">Your AI Front Office on One Platform.</h2><p>Capture leads, book jobs, and level up your team 24/7.</p></div>
        {"".join(_dmpillar(k, P) for k, P in enumerate(_PILLARS))}
      </div>
    </section>
"""
_dm_early = _DM_CUST.split('    <section class="ch-list ch-list-dark">')[0]  # the Early Adopters film stays; the customer bento goes
_dmmore = f"""    <div class="cr-page sg-page dm-more">
    <section class="sg-sec dm-calls" aria-labelledby="dmCalls">
      <div class="cr-wrap">
        <div class="dm-head dm-head-c"><h2 class="sg-h2" id="dmCalls">{_e(_DC["title"])}</h2><p>{_e(_DC["body"])}</p></div>
        <ul class="dm-acc-row">{_dmcalls}</ul>
      </div>
    </section>
{_dm_early}{_DM_PROD}    </div>
{_DM_CTRL}
  </main>
{_dmclose}
{footer}"""  # (Dec 15) Esteban: the demo page gets the site footer
_dm = demo.replace('<link rel="stylesheet" href="demo.css', '<link rel="stylesheet" href="stack.css?v={V}" />\n  <link rel="stylesheet" href="careers.css?v={V}" />\n  <link rel="stylesheet" href="compare.css?v={V}" />\n  <link rel="stylesheet" href="segments.css?v={V}" />\n  <link rel="stylesheet" href="demo-modal.css?v={V}.2" />\n  <link rel="stylesheet" href="demo.css', 1)
_dm = _dm.replace('<body class="cms dm-body">', '<body class="cms dm-body dm-long">', 1)
_dm = _dm.replace('  <main class="dm" id="demoPage">', '  <main id="demoPage">\n  <div class="dm">', 1)
# the industries ticker stays where it was: along the foot of the first screen, straight under the form
_fi = _dm.index('  <footer class="dm-foot">'); _fj = _dm.index('</footer>', _fi) + len('</footer>')
_foot = _dm[_fi:_fj].replace('<footer class="dm-foot">', '<div class="dm-foot">', 1)[:-len('</footer>')] + '</div>'
_dm = _dm[:_fi] + _dm[_fj:]
_dm = _dm.replace('  </main>\n', '  </div>\n' + _foot + '\n' + _dmmore + '\n', 1)
# (Dec 15) Esteban: a fixed Book a Demo button that slides in once the form has scrolled out of view (demo.js, .dm-fab in demo.css)
_dm = _dm.replace('</body>', '  <a class="btn dm-fab" id="dmFab" href="#demoPage" data-variant="shift" data-tone="navy" data-size="lg" aria-hidden="true" tabindex="-1">Book a Demo</a>\n</body>', 1)
assert '  <script src="demo.js?v={V}"></script>' in _dm  # the f-string above already turned {{V}} into {V}
_dm = _dm.replace('  <script src="demo.js?v={V}"></script>', '  <script src="demo.js?v={V}"></script>\n  <script src="footer-mark.js?v=7"></script>\n  <script src="stack.js?v={V}"></script>\n  <script src="cp-moments.js?v={V}"></script>\n  <script src="features/orbit.js"></script>\n  <script>window.avocaOrbit = AvocaOrbit.mount(document.getElementById("orbitMount"));</script>\n  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>\n  <script src="sky.js?v=1"></script>\n  <script src="stripes.js"></script>\n  <script src="careers.js?v={V}"></script>\n  <script src="customers.js?v={V}"></script>\n  <script src="early.js?v={V}"></script>', 1)
open("demo.html", "w").write(_dm.replace("{V}", V).replace("{{V}}", V))

# ---------------- Partner pages (Figma 2474:3256): the Book a Demo page co-branded "Avoca × Partner", with the partner's offer on the rule ----------------
# One per data/partners/<slug>.json -> partner-<slug>.html. Right column = the demo page's customer carousel. ?edit edits the copy file.
for pf in sorted(glob.glob("data/partners/*.json")):
    P = _j.load(open(pf)); pg = _dm  # (Dec 14) Esteban: the full demo page, under-the-fold sections included
    pg = pg.replace("<title>Book a Demo | Avoca</title>", f"<title>{_h.escape(P['pageTitle'])}</title>")
    pg = pg.replace("</head>", f'  <meta name="avoca-copy" content="{pf}" />\n</head>', 1)
    i = pg.index('<a class="dm-logo"'); j = pg.index("</a>", i) + 4
    pg = pg[:i] + f'<div class="dm-cobrand">{pg[i:j]}<span class="dm-x" aria-hidden="true">×</span><img class="dm-partner" src="{P["logo"]}" alt="{_h.escape(P["name"])}"></div>' + pg[j:]
    pg = pg.replace("<h1>Capture every lead<br>win every customer</h1>", f"<h1>{P['headline']}</h1>")
    pg = pg.replace('<p class="dm-sub">See in 30 minutes how Avoca\'s AI can answer every call, fill every board and grow your revenue.</p>', f'<p class="dm-sub">{_h.escape(P["subheading"])}</p>')
    pg = pg.replace('<span id="dmTitle">Get a personalized demo</span>', f'<span id="dmTitle">{_t(P["offer"])}</span>')
    # (Dec 14) offer fine print under the form (Angi: Dani + Ava, Slack Dec 14)
    if P.get("fine"):
        k = pg.index("</form>", pg.index('id="dmStep2"')) + len("</form>")
        pg = pg[:k] + f'\n          <p class="dm-fine">{_h.escape(P["fine"])}</p>' + pg[k:]
    pg = pg.replace("</body>", '  <script src="xray.js?v={V}"></script>\n  <script src="devgrid.js?v=6"></script>\n  <script src="tokens-model.js?v=2"></script>\n  <script src="tokens-panel.js?v=6"></script>\n  <script src="layout-editor.js?v=5"></script>\n  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>\n  <script src="early.js?v={V}"></script>\n  <script src="edit.js?v={V}"></script>\n</body>')
    open(f"partner-{P['slug']}.html", "w").write(pg.replace("{V}", V).replace("{{V}}", V))
    print(f"built partner-{P['slug']}.html")




print("built demo.html")
# product scenes for .sg-feat3 (fictional brands, no figures): data-s="k" steps in at beat k, data-x="k" steps out, data-f="k" flags
_SG_ANIM_ON = False
_SGA_BR = ["Northline Plumbing", "Brightwire Electric", "Summit Roofing", "Coolpoint HVAC"]
_SGA_ROWS = [("Northline Plumbing", 86, 74, "Live"), ("Brightwire Electric", 72, 61, "Live"), ("Summit Roofing", 64, 28, "Live"), ("Coolpoint HVAC", 58, 52, "Live"),
             ("Harborview Pest Control", 77, 66, "Live"), ("Evergreen Garage Doors", 49, 41, "Rolling out"), ("Lakeshore Restoration", 68, 57, "Live"),
             ("Metro Movers", 44, 37, "Rolling out"), ("Crestline Electric", 71, 63, "Live"), ("Ridgeview Auto", 38, 30, "Pilot")]
_SG_ANIM = {
    2: '<div class="sg-a sga-std-scene" data-t="700" role="img" aria-label="One playbook and one QA rubric, applied to every brand">'
       '<div class="sga-card sga-play"><small class="sga-k">Playbook</small><ol>' + "".join(f'<li data-s="1" style="--d:{k*.1}s">{t}</li>' for k, t in enumerate(["Greet", "Qualify", "Book", "Follow up"])) + '</ol></div>'
       '<div class="sga-card sga-rub"><small class="sga-k">QA rubric</small><ul>' + "".join(f'<li data-s="{k+2}"><span class="sga-tick"></span>{t}</li>' for k, t in enumerate(["Greeted the caller", "Asked the qualifying questions", "Confirmed the booking"])) + '</ul></div>'
       '<div class="sga-every" data-s="5"><span>Applies to every brand</span><span class="sga-sq" data-f="6"><i></i><i></i><i></i><i></i></span></div>'
       '</div>',
    4: '<div class="sg-a sga-test-scene" data-t="800" role="img" aria-label="A pilot brand\'s booking rate against today\'s setup">'
       '<div class="sga-top"><span class="sga-chip">Pilot brand</span><span class="sga-chip is-ghost">Northline Plumbing</span></div>'
       '<div class="sga-card sga-cmp"><div class="sga-dh"><b>Booking rate</b><span class="sga-chip is-ghost">Same calls</span></div>'
       '<ul class="sga-bars"><li class="is-base"><span>Today\'s setup</span><i data-f="1" style="--w:46%;--d:0s"></i></li><li class="is-win"><span>With Avoca</span><i data-f="1" style="--w:82%;--d:.14s"></i></li></ul></div>'
       '<div class="sga-card sga-avo" data-s="3"><span class="sga-avo-tag">Avo</span><p>Booking rate is up on the pilot brand. Ready to roll out.</p></div>'
       '</div>',
    5: '<div class="sg-a sga-roll-scene" data-t="650" role="img" aria-label="Brands going live one by one, then a new acquisition">'
       '<div class="sga-top"><span class="sga-chip">Rollout</span><span class="sga-chip is-ghost">Brand by brand</span></div>'
       '<ul class="sga-brands">' + "".join(f'<li data-s="1" style="--d:{k*.1}s"><span>{n}</span><span class="sga-sq" data-f="{2*k+2}"><i></i><i></i><i></i><i></i></span><em class="sga-live" data-s="{2*k+3}">Live</em></li>' for k, n in enumerate(_SGA_BR))
       + '<li class="is-new" data-s="10" style="--d:0s"><span>New acquisition</span><span class="sga-sq" data-f="11"><i></i><i></i><i></i><i></i></span><em class="sga-live" data-s="12">Live</em></li></ul>'
       '</div>',
}
def _sgfeat(P):
    # P["products"] (optional): show only these, in order, each driving one stage of the product animation ("stage" = the homepage
    # item it stands in for, so the stack still builds up and melds from one to the next). The other items stay in the markup,
    # hidden, because product.js reads every item's icon; features.js steps through the visible ones only.
    PR = P.get("products")
    if not PR: return _SG_FEAT
    by = {x["stage"]: x for x in PR}
    def item(m):
        li = m.group(0); i = int(re.search(r'data-i="(\d+)"', li).group(1)); x = by.get(i)
        if not x: return li if re.match(r'<li[^>]* hidden', li) else li.replace('<li class="ft-item"', '<li class="ft-item" hidden', 1)
        li = re.sub(r'^(<li[^>]*?) hidden>', r'\1>', li)  # an item the homepage hides (Take the Wheel) still shows here when a segment picks it
        li = li.replace('<li class="ft-item"', f'<li class="ft-item" data-sys="{i}"', 1)
        li = re.sub(r'<span class="ft-title">.*?</span>', f'<span class="ft-title">{_e(x["title"])}</span>', li, count=1, flags=re.S)
        return re.sub(r'<div class="ft-inner">.*?</div>\s*</div>\s*(?=</li>)', f'<div class="ft-inner"><p>{_e(x["text"])}</p></div></div>\n          ', li, count=1, flags=re.S)
    # until the product animation is ready, the panel shows an animated skeleton (the live stack stays in the markup, hidden)
    skel = '<div class="sg-feat-skel cr-skel" role="img" aria-label="Product animation to come"><i></i><i></i><i></i><i></i><i></i></div>'
    # small product scenes, one per product (keyed by stage), that step in when their item opens (segments.js runs them);
    # a product without one keeps the skeleton
    sc = [_SG_ANIM[x["stage"]] for x in PR if x["stage"] in _SG_ANIM]
    if _SG_ANIM_ON and len(sc) == len(PR): skel = '<div class="sg-anim">' + "".join(sc) + '</div>'
    # (Dec 11) "bars": one abstract chart that carries through every step (segments.js sets data-st to the open step):
    # brands as bars under a benchmark line -> the biggest gaps light up -> the first one fills -> every brand rises to the line
    if P.get("products_anim") == "bars":
        H = [62, 88, 40, 76, 55, 82]; C = ["#d6e8fb", "#a9d0f5", "#7fbcf0", "#5b9bea", "#2f86e0", "#0072ce"]
        bars = "".join(f'<li class="{"is-hot" if k in (2, 4) else ""}{" is-first" if k == 2 else ""}" style="--h:{h};--i:{k};--c:{C[k]}"><span class="sgx-gap"></span><span class="sgx-bar"></span><b class="sgx-pin"><span class="sgx-ck"></span></b></li>' for k, h in enumerate(H))
        skel = f'<div class="sgx" data-st="0" role="img" aria-label="Every brand measured against one benchmark, the biggest gaps fixed first, then every brand brought up to it"><div class="sgx-chart"><i class="sgx-line"></i><ul class="sgx-bars">{bars}</ul><i class="sgx-base"></i></div></div>'
    # (Dec 11) "board" (SMB): one week's board, 7 days x 4 slots, through every step:
    # 0 Answer: calls ring in at the awkward times -> 1 Book: they land as jobs -> 2 Follow up: leads ring and book in seconds -> 3 Fill the board: the rest fills, all brand blue
    elif P.get("products_anim") == "board":
        A = {(5, 0), (6, 1), (2, 3), (5, 2), (0, 3)}; B = {(1, 0), (3, 1), (4, 2), (6, 3), (0, 1)}
        cells = "".join(f'<i class="{"is-a" if (c, r) in A else "is-b" if (c, r) in B else "is-c"}" style="--i:{c + r};--r:{r}"></i>' for r in range(4) for c in range(7))
        days = "".join(f"<b>{d}</b>" for d in "MTWTFSS")
        skel = f'<div class="sgx sgb" data-st="0" role="img" aria-label="A week of jobs: calls answered, booked, leads followed up, and the board filled"><div class="sgb-in"><div class="sgb-days" aria-hidden="true">{days}</div><div class="sgb-grid">{cells}</div></div></div>'
    # (Dec 11) "journey" (Enterprise): one customer moving through every touchpoint on one line; at the end the line loops back to the start
    elif P.get("products_anim") == "journey":
        n = len(PR)
        nodes = "".join(f'<li style="--k:{k}"><i></i></li>' for k in range(n))
        skel = f'<div class="sgx sgj" data-st="0" style="--n:{n - 1}" role="img" aria-label="One customer, every touchpoint on one platform, and back again"><div class="sgj-in"><i class="sgj-loop"></i><i class="sgj-line"></i><i class="sgj-fill"></i><ol class="sgj-nodes">{nodes}</ol><span class="sgj-me"></span></div></div>'
    # for now: a blank square in the panel (set _SG_ANIM_ON to bring the product scenes back)
    elif not _SG_ANIM_ON: skel = '<div class="sg-blank" role="img" aria-label="Product animation coming soon"><span class="sg-blank-sq"><i></i><i></i><i></i><i></i></span><span class="sg-blank-t">Coming soon</span></div>'
    # a page's own product list keeps its own titles: no homepage stage labels, product tags or Alejandro's journey (data-journey)
    feat = re.sub(r'<span class="ft-prod">.*?</span>', "", re.sub(r'\s*<li class="ft-phase">.*?</li>', "", _SG_FEAT)).replace('<ol class="ft-list" data-journey>', '<ol class="ft-list">')
    return (re.sub(r'<li class="ft-item".*?</li>', item, feat, flags=re.S).replace('<section class="feat bp"', '<section class="feat bp sg-feat3"', 1)
            .replace('<div class="ft-panel">', '<div class="ft-panel">' + skel, 1))

_sgview_vid = """        <video class="sg-view-video" muted playsinline preload="auto" disablepictureinpicture disableremoteplayback inert poster="assets/segments/every-brand-review-first.jpg"><source src="assets/segments/every-brand-review.mp4" type="video/mp4"></video>
"""  # our every-brand review film (Esteban, Dec 10; 2560px H.264 cut from the 4K master), replacing the Linear placeholder
def _sgview(P):
    # "One view": a tilted product plane (all brands in one dashboard) over the navy ground, headline bottom-left (Linear Reviews hero as reference)
    V = P.get("view")
    if not V: return ""
    rows = "".join(f'<li class="svr{" is-flag" if n == "Summit Roofing" else ""}" style="--i:{k}"><span class="svr-n"><i class="svr-sq"></i>{n}</span><span class="svr-bar"><i style="--w:{c}%"></i></span><span class="svr-bar is-b"><i style="--w:{j}%"></i></span><em class="svr-st{" is-live" if s == "Live" else ""}">{s}</em></li>' for k, (n, c, j, s) in enumerate(_SGA_ROWS))
    feats = '<ul class="sg-view-feats" role="list">' + "".join(f'<li><b>{_e(f["title"])}</b><span>{_e(f["text"])}</span></li>' for f in V.get("features", [])) + '</ul>' if V.get("features") else ""
    return f"""    <section class="sg-view" aria-labelledby="sgView">
      <div class="sg-view-stage" aria-hidden="true">
{_sgview_vid if V.get("video") else ""}        <div class="sg-view-ui"{' hidden' if V.get("video") else ''}>
          <div class="svu-top"><b>All brands</b><span class="sga-chip">This week</span><span class="sga-chip is-ghost">Every location</span></div>
          <div class="svu-head"><span>Brand</span><span>Calls answered</span><span>Jobs booked</span><span>Status</span></div>
          <ul class="svu-rows">{rows}</ul>
          <div class="svu-avo"><span class="sga-avo-tag">Avo</span><p>Summit Roofing booked fewer jobs this week. Most missed calls came after 6 PM.</p></div>
        </div>
      </div>
      <div class="sg-view-copy"><h2 id="sgView">{_e(V["title"]).replace(chr(10), "<br>")}</h2><p>{_e(V["sub"])}</p></div>{feats}
    </section>
"""
# Enterprise "Built around your customer" (Carey, Dec 11: "tackle the full customer journey in one platform… use kind of the circle:
# you focus on the customer and their journey"): the homepage rings' look, the customer in the middle and one stop per touchpoint
# round the ring (touchpoint + product; the lit one shows its outcome chip), the four points beside it. segments.js steps the light.
import math
_RG_IC = dict(re.findall(r'"([a-zA-Z]+)": "(M[^"]+)"', open("rings.js").read()))  # the rings list's icons (team, sync, view, score…)
_CC_OK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
# channel icons for each touchpoint's personalized message on the enterprise circle
_CC_CH = {k: f'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{v}</svg>' for k, v in {
    "call": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    "text": '<path d="M4 5h16v11H9l-5 4z"/>',
    "web": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    "field": '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M10.5 18h3"/>',
}.items()}
# a message's personal details sit in [brackets] in segments.json; they read as plain text (Carey, Dec 11: blue words were "too hard to read")
def _cc_msg(m): return re.sub(r"\[(.+?)\]", r"\1", _e(m))
def _sgcirc(P):
    C = P.get("circle")
    if not C: return ""
    n = len(C["stops"]); dots = []; stops = []
    for k, s in enumerate(C["stops"]):
        a = math.radians(-90 + k * 360 / n); c, si = math.cos(a), math.sin(a)
        side = "t" if si < -.9 else "b" if si > .9 else "r" if c > 0 else "l"
        dots.append(f'<i class="cc-dot" style="left:{50 + 38 * c:.2f}%;top:{50 + 38 * si:.2f}%"></i>')
        # a stop with `laps` changes on every trip round the ring (segments.js shows lap L's title, message and value)
        L = s.get("laps") or [s]
        if s.get("laps"): s = dict(s, v=L[0]["v"])
        hid = lambda j: f' data-lap="{j}"' + (" hidden" if j else "") if len(L) > 1 else ""
        tts = [x.get("t", s["t"]) for x in L]
        ttl = "".join(f'<b{hid(j)}>{_e(t)}</b>' for j, t in enumerate(tts)) if len(set(tts)) > 1 else f'<b>{_e(tts[0])}</b>'
        stops.append(f'<li class="cc-lab" data-side="{side}"' + (f' data-v="{s["v"]}"' if "v" in s else "")
                     + (f' data-vs="{",".join(str(x["v"]) for x in L)}"' if len(L) > 1 else "")
                     + f' style="left:{50 + 45.5 * c:.2f}%;top:{50 + 45.5 * si:.2f}%">{ttl}{f"<em>{_e(s[chr(112)])}</em>" if s.get("p") else ""}'
                     + (f'<span class="cc-ok">{_CC_OK}{_e(s["ok"])}</span>' if s.get("ok") else "")
                     + "".join(f'<span class="cc-ok cc-msg"{hid(j)}>{_CC_CH.get(x.get("ch"), "")}<span>{_cc_msg(x["msg"])}</span></span>' for j, x in enumerate(L) if x.get("msg")) + '</li>')
    laps = max(len(s.get("laps") or [s]) for s in C["stops"])
    pts = "".join(f'<li><span class="cc-ic"><svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="{_RG_IC.get(p["icon"], "")}"/></svg></span>'
                  f'<div><h3>{_e(p["title"])}</h3><p>{_e(p["text"])}</p></div></li>' for p in C["points"])
    # lifetime value: the one ring is the gauge; it fills to the lit stop and the total under the customer rises in one move (segments.js)
    lv = C.get("ltv"); has = lv and all("v" in s or "laps" in s for s in C["stops"])
    v0 = C["stops"][0]["laps"][0]["v"] if "laps" in C["stops"][0] else C["stops"][0].get("v", 0)
    gauge = '<circle cx="50" cy="50" r="38" class="g0"/>' + ('<circle cx="50" cy="50" r="38" class="g1" pathLength="100" transform="rotate(-90 50 50)"/>' if has else "")
    ltv = f'<span class="cc-ltv"><small>{_e(lv)}</small><b class="cc-v">${v0:,}</b></span>' if has else ""
    return f"""    <section class="sg-circ" aria-labelledby="sgCirc">
      <div class="sg-circ-in">
        <div class="cc-copy"><h2 id="sgCirc">{_e(C["title"])}</h2>{f'<p class="cc-sub">{_e(C["sub"])}</p>' if C.get("sub") else ""}<ul class="cc-pts" role="list">{pts}</ul></div>
        <div class="cc-stage">
          <div class="cc-ring"{f' data-laps="{laps}"' if laps > 1 else ""}>
            <svg class="cc-rings" viewBox="0 0 100 100" aria-hidden="true">{gauge}</svg>
            {"".join(dots)}
            <div class="cc-me"><img src="assets/av3.webp" alt="" width="103" height="103" loading="lazy" decoding="async">{f'<span class="cc-who">{_e(C["who"])}</span>' if C.get("who") else ""}{ltv}</div>
            <ol class="cc-stops" aria-label="Your customer's journey">{"".join(stops)}</ol>
            <div class="cc-now" aria-hidden="true"></div>
            <div class="cc-say" aria-hidden="true"></div>
          </div>
        </div>
      </div>
    </section>
"""
def _sgcred(t):
    # the credibility line: big display type on two lines (split at "|", else at the word nearest the middle), second line indented;
    # segments.js fills it letter by letter as it scrolls in
    if "|" in t:
        a, b = [x.strip() for x in t.split("|", 1)]
    else:
        w = t.split(); cut = min(range(1, len(w)), key=lambda k: abs(len(" ".join(w[:k])) - len(" ".join(w[k:])))) if len(w) > 1 else 1
        a, b = " ".join(w[:cut]), " ".join(w[cut:])
    full = (a + " " + b).strip()
    return (f'<p class="sg-cred" data-reveal><span class="sg-sr">{_e(full)}</span><span class="sg-cred-l" aria-hidden="true">{_e(a)}</span>'
            f'<span class="sg-cred-l" aria-hidden="true">{_e(b)}</span></p>')


def _sgflow(F):
    out = []
    for i, it in enumerate(F["items"][:len(_SG_FLOW_D)]):
        x, a, z = _SG_FLOW_D[i]
        m = _SG_FLOW_M[i] if i < len(_SG_FLOW_M) else None
        out.append(f'<li class="sg-fl" data-tone="{_SG_FLOW_TONES[i % 8]}" data-z="{_SG_FLOW_Z[i]}" data-d="{x},{a},{z}"' + (f' data-m="{m[0]},{m[1]},{m[2]}"' if m else ' data-mh') + f' style="left:{x}%;top:{a}%"><i class="sg-fl-sq"></i><span class="sg-fl-t"><span class="sg-fl-p">{_e(it["p"])}</span><span class="sg-fl-s">{_e(it["s"])}</span></span></li>')
    for k, t in enumerate(F.get("stuck", [])[:len(_SG_FLOW_STUCK)]):
        x, a, z = _SG_FLOW_STUCK[k]
        out.append(f'<li class="sg-fl sg-fl-stuck" data-z="0" data-d="{x},{a},{z}" data-mh style="left:{x}%;top:{a}%"><i class="sg-fl-sq"></i><span class="sg-fl-t"><span class="sg-fl-p">{_e(t)}</span></span></li>')
    for k, (x, a, z, s) in enumerate(_SG_FLOW_AMB):
        out.append(f'<li class="sg-fl sg-fl-amb" aria-hidden="true" data-tone="sky" data-z="{_SG_FLOW_AMBZ[k]}" data-d="{x},{a},{z}" data-m="{x},{a},{z}" style="left:{x}%;top:{a}%;--sq:{s}px"><i class="sg-fl-sq"></i></li>')
    return "".join(out)
# hero photo band under the title: seven slots in vw (left, top, width, height), desktop then mobile (None = hidden), parallax flag.
# Same slot format and parallax as the about page's strip (_cr_photos + careers.js).
_SG_STRIP = [((-6, 3, 22, 26), (-18, 2, 58, 44), 1), ((19, 0, 16, 20), None, 0), ((38, 9, 26, 30), (46, 12, 62, 46), 1),
             ((67, 1, 15, 19), None, 0), ((85, 7, 22, 28), (54, 66, 52, 40), 1), ((8, 33, 18, 22), (4, 58, 44, 34), 0),
             ((69, 27, 14, 18), None, 1)]
def _sgbtn(label, href, tone="navy", block=False):
    if block:  # hover: a block grows out of the right edge holding the Lottie arrow (buttons.css, data-variant="block")
        return f'<a class="btn" data-variant="block" data-tone="{tone}" href="{href}"><span class="btn-label">{_e(label)}</span><span class="btn-blk" aria-hidden="true"><svg class="btn-blk-ar" data-lt="arrow-right" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span></a>'
    return f'<a class="btn" data-variant="shift" data-tone="{tone}" href="{href}"><span class="btn-label">{_e(label)}</span></a>'
_SG_QMARK = '<svg viewBox="0 0 448 512"><path fill="currentColor" d="M0 216C0 149.7 53.7 96 120 96l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64L0 216zm256 0c0-66.3 53.7-120 120-120l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64l0-136z"/></svg>'
def _sgproof(p):
    if p.get("skeleton"): return f'<div class="sg-pf"><div class="sg-pf-skel sg-dash" role="img" aria-label="{_e(p["skeleton"])}: image to come"><div class="sg-dash-top"><i class="cr-skel"></i><i class="cr-skel"></i></div><div class="sg-dash-kpi">{"<span><i class=cr-skel></i><b class=cr-skel></b></span>" * 3}</div><ul class="sg-dash-rows">{"".join(f"<li><i class=cr-skel></i><span><b class=cr-skel style=width:{w}%></b></span></li>" for w in (92, 78, 64, 51))}</ul></div><div class="sg-pf-src"><div><p class="sg-pf-by">{_e(p["skeleton"])}</p></div></div></div>'
    if p.get("logos"): return '<div class="sg-pf"><ul class="sg-pf-logos">' + "".join(f'<li><img src="{s}" alt="" loading="lazy"></li>' for s in p["logos"]) + '</ul></div>'
    big = f'<p class="sg-pf-big">{_e(p["big"])}</p><p class="sg-pf-label">{_e(p["label"])}</p>' if p.get("big") else ""
    # the homepage quote treatment: a rule down the left with the quote mark sitting on it
    q = f'<blockquote class="sg-pf-q"><span class="sg-qmark" aria-hidden="true">{_SG_QMARK}</span>{_e(p["quote"])}</blockquote>' if p.get("quote") else ""
    # every proof ends on the same source row: the customer's logo (if any), then who said it or where the number comes from
    src = (f'<p class="sg-pf-by">{_e(p["by"])}</p>' if p.get("by") else "") + (f'<p class="sg-pf-note">{_e(p["note"])}</p>' if p.get("note") else "")
    foot = f'<div class="sg-pf-src">' + (f'<img class="sg-pf-logo" src="{p["logo"]}" alt="" loading="lazy">' if p.get("logo") else "") + f'<div>{src}</div></div>' if (src or p.get("logo")) else ""
    return f'<div class="sg-pf">{big}{q}{foot}</div>'
# PE problem drawings (decorative, laid out on a 400x300 plane). Each rests flat and simple; when its card's turn comes
# (segments.js adds .is-play, one card at a time) the camera tilts, the coloured shapes extrude into boxes and make one
# simple move while hairline guides draw in on the floor, then everything settles back flat.
def _pz(x, y, w, h, c, dz, cls="", st=""):
    return f'<span class="pz{(" " + cls) if cls else ""}" style="--x:{x};--y:{y};--w:{w};--h:{h};--pc:{c};--dz:{dz};{st}"><i></i><i></i><i></i><i></i><b></b></span>'
_PZ_C = {"1": "color-mix(in srgb, var(--sky) 45%, #fff)", "2": "var(--sky)", "3": "var(--blue)", "4": "var(--navy)", "d": "#0b4a9e"}  # the blue ombre, light to dark
def _pa_art(n, svg, boxes):
    return (f'<div class="pa-stage"><svg viewBox="0 0 400 300">{svg}</svg>{boxes}</div>')
def _pa1():  # one block splits into four brands
    T = [(120, 92), (280, 92), (120, 208), (280, 208)]
    svg = "".join(f'<circle class="pa-ring" cx="200" cy="150" r="{r}"/>' for r in (44, 78, 112))
    svg += "".join(f'<path class="pa-draw" pathLength="1" d="M200 150L{x} {y}" style="--d:{k*.06}s"/>' for k, (x, y) in enumerate(T))
    bx = "".join(_pz(176 + 24 * (k % 2), 126 + 24 * (k // 2), 24, 24, _PZ_C[c], 24, "pa-sq", f"--mx:{T[k][0]-(188+24*(k%2))};--my:{T[k][1]-(138+24*(k//2))}") for k, c in enumerate("1234"))
    return svg, bx
def _pa2():  # rests on the proven lift (one tall blue workflow); plays by zooming out while the others grow to catch up
    under = "".join(f"M{x} 203v3" for x in range(44, 361, 8))
    svg = (f'<path class="pa-hair" d="{under}"/><path class="pa-line" d="M40 200H360"/>'
           '<g class="pa-mark"><path class="pa-avg" d="M160 170H220"/><path class="pa-dimp" d="M226 170V92M222 170h8M222 92h8M226 96l-3 5M226 96l3 5"/>'
           '</g>')
    order = {0: 3, 1: 1, 3: 0, 4: 2}  # which block catches up when
    bx = "".join(_pz(55 + 60 * k, 170, 30, 30, _PZ_C["3"] if k == 2 else _PZ_C["1"], 30, "pa-lift" if k == 2 else "pa-wf", "" if k == 2 else f"--d:{.1 + order[k] * .08}s;--to:{_PZ_C['1234'[k] if k < 2 else 'd4'[k - 3]]}") for k in range(5))
    return svg, bx
def _pa3():  # one winning flow copies into every slot
    Y = (60, 120, 180, 240)
    svg = '<path class="pa-hair" d="M200 52V248"/>'
    svg += "".join(f'<path class="pa-draw" pathLength="1" d="M100 150H200V{y}H300" style="--d:{.25+k*.32}s"/><circle class="pa-node" cx="200" cy="{y}" r="2.5" style="--d:{.25+k*.32}s"/>' for k, y in enumerate(Y))
    bx = "".join(_pz(300, y - 12, 24, 24, _PZ_C["12d4"[k]], 24, "pa-adopt", f"--d:{.25+k*.32}s;--own:{_PZ_C['12d4'[k]]}") for k, y in enumerate(Y))
    bx += _pz(70, 135, 30, 30, _PZ_C["3"], 30) + "".join(_pz(73, 138, 24, 24, _PZ_C["3"], 24, "pa-copy", f"--my:{y-150};--d:{.25+k*.32}s") for k, y in enumerate(Y))
    return svg, bx
def _pa4():  # conversion by CSR spreads apart around the average
    H = [(80, .62), (84, 1.35), (76, .5), (96, 1.9), (82, .72)]
    axis = "".join(f"M40 {y}h{6 if (260-y) % 50 == 0 else 3}" for y in range(260, 49, -10))
    svg = f'<path class="pa-hair" d="{axis}M40 260H366"/><path class="pa-avg" d="M40 178H366"/>'
    svg += "".join(f'<path class="pa-draw" pathLength="1" d="M{100+60*k} {260-round(h*s)}H366" style="--d:{.5+k*.05}s"/>' for k, (h, s) in enumerate(H))
    svg += '<g class="pa-dim pa-dim4"><path d="M372 78V222M366 78h12M366 222h12"/></g>'
    bx = "".join(_pz(70 + 60 * k, 260 - h, 30, h, _PZ_C["3" if k == 3 else "1"], 30, "pa-bar", f"--h2:{round(h*s)}") for k, (h, s) in enumerate(H))
    return svg, bx
_SG_PB_ART = [_pa_art(i + 1, *f()) for i, f in enumerate((_pa1, _pa2, _pa3, _pa4))]
def _sgfaq_ld(P):
    return _json.dumps({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": f["q"], "acceptedAnswer": {"@type": "Answer", "text": f["a"]}} for f in P["faq"]]}, ensure_ascii=False)
def _sgmodal(P):
    M = P.get("modal", {})
    ar = lambda flip: f'<svg data-lt="arrow-right"{" data-lt-flip" if flip else ""} viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
    sl = "".join(f'<figure class="dm-slide{" is-on" if k == 0 else ""}"><img src="{s["img"]}" alt="" style="object-position:{s.get("pos", "50% 50%")}"{"" if k == 0 else " loading=lazy"}>{f'<img class="dm-logo{" is-mono" if s.get("mono") else ""}" src="{s["logo"]}" alt="{_e(s["name"])}">' if s.get("logo") else ""}</figure>' for k, s in enumerate(M["slides"]))
    dots = "".join(f'<i{" class=is-on" if k == 0 else ""}><b></b></i>' for k in range(len(M["slides"])))
    n = iter(("Get Started", "Book a Demo"))
    form = re.sub(r'<button type="submit" class="btn"[^>]*>[^<]*</button>', lambda m: f'<button type="submit" class="btn" data-variant="block" data-blk="full" data-tone="navy" data-size="lg"><span class="btn-label">{next(n)}</span>{BLK}</button>', CP_FORM)
    # (Dec 15) Esteban: the email error sits right under the email field, so the terms line goes after it (before the button)
    form = re.sub(r'(<p class="cta-err" hidden>[^<]*</p>)', lambda m: m.group(1) + f'\n          <p class="dm-terms">{_e(M["consent"]).replace("Terms and Conditions", "<a href=\"/legal/terms-and-conditions\">Terms and Conditions</a>")}</p>', form, count=1)
    if M.get("form"):  # (Dec 11) PE: no demo booking; email + interests + note go to Slack #pe-nibbles via api/pe-lead.js (pe-form.js)
        F = M["form"]
        _box = "".join(f'<label class="dm-ok pe-int"><input type="checkbox" name="interest" value="{_e(t)}"><span>{_e(t)}</span></label>' for t in F["interests"])
        form = f'''<form class="pe-form" id="peForm" novalidate>
          <label class="cta-email"><input type="email" name="email" placeholder="Business Email" aria-label="Business email" autocomplete="email" required maxlength="200"><svg class="cta-mail" data-lt="mail" viewBox="0 0 20 16" aria-hidden="true"><rect x="1" y="1" width="18" height="14" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M1.5 2l8.5 7 8.5-7" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></label>
          <label class="pe-note"><textarea name="note" rows="3" maxlength="2000" placeholder="{_e(F["note"])}" aria-label="{_e(F["note"])}"></textarea></label>
          <fieldset class="pe-ints"><legend>What would you like to talk about?</legend>{_box}</fieldset>
          <input class="pe-hp" type="text" name="company_site" tabindex="-1" autocomplete="off" aria-hidden="true">
          <p class="cta-err" hidden>Add in your business email.</p>
          <button type="submit" class="btn" data-variant="block" data-blk="full" data-tone="navy" data-size="lg"><span class="btn-label">{_e(F["button"])}</span>{BLK}</button>
          <p class="pe-fine">{_e(F["fine"])}</p>
        </form>
        <div class="pe-done" hidden role="status"><svg class="pe-done-ico" data-lt="badge-check" data-lt-toggle="in-reveal" data-lt-watch="!hidden" data-lt-scope=".pe-done" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 12.5l3.5 3.5 7.5-8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><h3>{_e(F.get("done_title", ""))}</h3><p>{_e(F["done"])}</p></div>'''
    logos = "".join(f'<img src="{l["src"]}" alt="{_e(l["name"])}" loading="lazy">' for l in M["logos"])
    return f'''  <dialog class="dm" id="demoModal" aria-labelledby="dmTitle">
    <div class="dm-in">
      <div class="dm-art" aria-roledescription="carousel">
        {sl}
        <div class="dm-nav"><button type="button" class="dm-arw" data-d="-1" aria-label="Previous">{ar(True)}</button><span class="dm-dots" aria-hidden="true">{dots}</span><button type="button" class="dm-arw" data-d="1" aria-label="Next">{ar(False)}</button></div>
      </div>
      <div class="dm-side">
        <div class="dm-head"><h2 id="dmTitle">{_e(M["title"])}</h2><p>{_e(M["sub"])}</p></div>
        <button type="button" class="dm-x" aria-label="Close"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
        <div class="dm-card">
          <div class="dm-form">{form}</div>
{"" if M.get("form") else f'''          <div class="dm-trust"><p>{_e(M["trust"])}</p><div class="dm-logos">{logos}</div></div>'''}
        </div>
      </div>
    </div>
  </dialog>'''
BLK = '<span class="btn-blk" aria-hidden="true"><svg class="btn-blk-ar" data-lt="arrow-right" viewBox="0 0 17 17"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></span>'

# ---------------- Industry pages: a copy of the home page with the trade leading the masthead ("Run a World-Class Plumbing Business") ----------------
# One per entry in data/industries.json -> industry-<slug>.html. The trade word is the same cream as the rest of the headline (Dec 13).
_IND_MODAL = next(x for x in _sg if x["slug"] == "mid-sized")
# (Dec 14) Esteban: on an industry page (and its industry x product pages) every product link goes to that industry's version
_IND_PRODUCTS = ["inbound", "outbound", "coach", "direct-mail", "google-lsa", "human-in-the-loop", "simple-scheduler", "speed-to-lead", "web-chat"]
def _ind_prod_links(html, slug):
    for p in _IND_PRODUCTS:
        html = re.sub(rf'href="{p}\.html(?=["#?])', f'href="industry-{slug}-{p}.html', html)
    return html
def _dm_simple(h, slug=None):
    """(Dec 14) Esteban: on industry pages the demo modal is a plain centred card (no customer carousel) with a one-step form:
    the email + consent join the detail fields in one form (cta-form.js handles .cta-steps[data-one])."""
    h = h.replace('<dialog class="dm"', '<dialog class="dm dm-simple"', 1)
    h, n = re.subn(r'\n\s*<div class="dm-art".*?\n      </div>\n', "\n", h, count=1, flags=re.S); assert n == 1
    m = re.search(r'<form class="cta-form cta-step1" novalidate>(.*?)</form>', h, re.S); assert m
    email = re.search(r'<label class="cta-email">.*?</label>', m.group(1), re.S).group(0)
    ok = re.search(r'<p class="dm-terms">.*?</p>', m.group(1), re.S).group(0)
    err = re.search(r'<p class="cta-err" hidden>.*?</p>', m.group(1), re.S).group(0)
    h = h[:m.start()] + h[m.end():]
    h = h.replace('<form class="cta-form cta-step2" hidden novalidate>', f'<form class="cta-form cta-step2" novalidate>\n          {email}', 1)
    h = re.sub(r'(<form class="cta-form cta-step2" novalidate>.*?</div>)(\s*<button)', lambda x: f'{x.group(1)}\n          {ok}\n          {err}{x.group(2)}', h, count=1, flags=re.S)
    # (Dec 14) Esteban: no Lottie mail icon in the email field, and no "Trusted by" line + logos under the form
    h = re.sub(r'<svg class="cta-mail" data-lt="mail".*?</svg>', "", h, flags=re.S)
    h, n = re.subn(r'\n\s*<div class="dm-trust">.*?</div></div>', "", h, count=1, flags=re.S); assert n == 1
    # (Dec 14) Esteban: on an industry page the Industry field is filled from the page and hidden (still sent with the form)
    opt = _IND_OPT.get(slug or "", "Other")
    if slug:
        h, n = re.subn(r'<label class="cta-f cta-wide"><select required><option value="" selected disabled hidden>Industry</option>',
                       '<label class="cta-f cta-wide cta-auto" aria-hidden="true"><select required tabindex="-1"><option value="" disabled hidden>Industry</option>', h, count=1); assert n == 1
        h, n = re.subn(rf'(<label class="cta-f cta-wide cta-auto".*?)<option>{re.escape(opt)}</option>',
                       lambda x: x.group(1) + f'<option selected>{opt}</option>', h, count=1, flags=re.S); assert n == 1, opt
    return h.replace('<div class="cta-steps" data-step="1">', '<div class="cta-steps" data-step="2" data-one>', 1)
# industry page slug -> the form's Industry option (the hidden, pre-filled field above)
_IND_OPT = {"hvac": "HVAC & Plumbing", "plumbing": "HVAC & Plumbing", "electrical": "Electrical", "roofing": "Roofing", "pest-control": "Pest Control",
            "restoration": "Restoration", "garage-door": "Garage Doors & Access", "energy": "Energy (Oil & Gas)", "auto": "Auto",
            "home-services": "Home Services (General)"}
_IND_BAR = [("assets/l-sila.svg", "Sila Services"), ("assets/customers/brody-dark.svg", "Brody Pennell"), ("assets/l-apex.svg", "Apex Service Partners"),
            ("assets/l-genzryan.svg", "Genz-Ryan"), ("assets/l-lodi.svg", "Lodi Garage Doors"), ("assets/l-shipley.svg", "Shipley Energy"),
            ("assets/l-omnia.svg", "Omnia Exterior Solutions"), ("assets/l-windownation.svg", "Window Nation"), ("assets/l-straightaway.svg", "Straightaway Tire & Auto")]
_IND_BAR_T = {("Lodi Garage Door" if k == "Lodi Garage Door" else k): v for k, v in _j.load(open("data/ip/stories.json"))["logos"].items() if not k.startswith("_")}
_IND_BAR_T.update({"Lodi Garage Doors": _IND_BAR_T.get("Lodi Garage Door", []), "Shipley Energy": ["energy"], "Omnia Exterior Solutions": ["roofing", "home-services"], "Straightaway Tire & Auto": ["auto"]})
# Industry-Specific Use Cases: the demos come from Sanity ("industryDemo" documents) via fetch-iuc.py -> data/iuc/<slug>.json,
# in section order; a hidden demo isn't in the file, so the section closes up around it. The players are one bundle
# (iuc/dist/players.js, built by iuc-src from Ava's components); each page carries its own demos as JSON.
import os as _os, subprocess as _sp, sys as _sys
if not _os.environ.get("NO_SANITY"):
    try: print(_sp.run([_sys.executable, "fetch-iuc.py"], check=True, timeout=60, capture_output=True, text=True).stdout.strip())
    except Exception as _e: print("iuc: Sanity fetch skipped, using data/iuc as saved:", _e)
_IUC_KINDS = {"call": ("Call", "AI CSR"), "speedToLead": ("Speed to Lead", "Speed to Lead"), "outbound": ("Outbound", "Outbound"), "coach": ("Coach AI", "Coach")}
def _iuc_section(I, first=None):
    f = f"data/iuc/{I['slug']}.json"
    demos = _j.load(open(f)) if _os.path.exists(f) else []
    if not demos: return ""
    if I.get("iuc_mix"):  # (Dec 14) HVAC & Plumbing: each product's demo from the trade named in data/industries.json iuc_mix
        _pool = {t: {d["kind"]: d for d in _j.load(open(f"data/iuc/{t}.json"))} for t in set(I["iuc_mix"].values())}
        demos = [_pool[t][k] for k, t in I["iuc_mix"].items() if k in _pool[t]]
    # (Dec 15) Carey: "remove coach ai use case across each industry"; an industry x Coach page still opens on its own demo
    demos = [d for d in demos if d["kind"] != "coach" or first == "coach"]
    if first: demos = sorted(demos, key=lambda d: d["kind"] != first)  # (Dec 14) an industry x product page opens on its own product's demo
    ps = []
    for n, d in enumerate(demos):
        label, icon = _IUC_KINDS[d["kind"]]; tag = d.get("tag") or label
        ps.append(f'<article class="iuc-p{" is-open" if not n else ""}" data-kind="{d["kind"]}" data-i="{n}">'
                  f'<button class="iuc-cover" type="button" aria-expanded="{"true" if not n else "false"}" aria-label="Play the {_h.escape(label)} demo">'
                  f'<span class="iuc-chip" title="{_h.escape(tag)}">{CP_PICON[icon]}<span>{_h.escape(tag)}</span></span>'
                  f'<span class="iuc-prod"><span class="iuc-ic">{CP_PICON[icon]}</span>{_h.escape(label)}</span></button>'
                  f'<div class="iuc-stage"></div></article>')
    data = _j.dumps(demos, separators=(",", ":")).replace("</", "<\\/")
    who = I.get("uc_who") or (_h.unescape(I['word']).lower() if I['word'] != 'HVAC Pros' else 'HVAC pros')  # (Dec 15) Carey: "built for restoration businesses"
    sub = f"{'Calls, texts and coaching' if any(d['kind'] == 'coach' for d in demos) else 'Calls and texts'}, built for {who}."
    return (f'<section class="iuc bp" data-frame="on" id="use-cases" aria-label="Industry use cases" data-v="{V}">\n'
            f'    <div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>\n'
            f'    <div class="iuc-wrap"><header class="iuc-head"><h2>See it in action</h2><p>{_h.escape(sub)}</p></header>\n'
            f'    <div class="iuc-row">{"".join(ps)}</div></div>\n'
            f'    <script type="application/json" class="iuc-data">{data}</script>\n  </section>\n')
for I in _j.load(open("data/industries.json")):
    pg = open("index.html").read(); trade = _h.unescape(I["nav"])
    pg = pg.replace('<h1 class="era-h1">Run a World-Class <br>Service Business</h1>', f'<h1 class="era-h1">Run a World-Class <br><span class="era-ind">{I["nav"]}</span> Business</h1>', 1)
    pg = pg.replace("<title>Avoca — Growth Lives in Every Call</title>", f"<title>Avoca for {_h.escape(trade)} | AI Front Office</title>", 1)
    pg = pg.replace("Avoca | AI For Service Businesses", f"Avoca for {_h.escape(trade)} | AI Front Office")
    pg = pg.replace('<meta property="og:url" content="https://avoca-homepage-prototype.vercel.app/" />', f'<meta property="og:url" content="https://avoca-homepage-prototype.vercel.app/industry-{I["slug"]}" />', 1)
    assert 'class="era-ind"' in pg
    pg = pg.replace('aria-live="polite">every trade</span>', 'aria-live="polite">every moment</span>', 1).replace('aria-label="Choose an industry"', 'aria-label="Choose a product"', 1)  # (Dec 13) era.js lists products here
    pg = pg.replace("02bg5JT02zXcM19B00wkrKM00kG01LeR024600RYg7vEABTf02M", I.get("hero_mux_m", ""))  # (Dec 14) phones play the trade's 9:16 cut (era.js, data-mux-m)
    if not I.get("hero_mux_m"): pg = re.sub(r'<source class="era-poster-m"[^>]*>', "", pg, count=1)  # (Dec 15) no 9:16 cut: phones use the 16:9 first frame
    pg = pg.replace("WFhFEADn97alnK3kTUPp3pQraP9vpYb3S1qixU6e7K00", I["hero_mux"])  # (Dec 13) the trade's own hero cut on Mux (data/industries.json hero_mux): data-mux + poster
    # Industry-Specific Use Cases (Figma Website 3509:4544) right after the product suite: Ava's demos, bundled by iuc-src
    # (Dec 14) Esteban: first section right below the hero fold, no corner dots on its top edge
    # (Dec 14, later) the logo carousel sits right under the hero, the use cases right after it
    pg = pg.replace("  <!-- ============ FEATURES", _iuc_section(I).replace('class="iuc bp"', 'class="iuc iuc-top bp"', 1) + "\n  <!-- ============ FEATURES", 1)
    pg = pg.replace("</head>", f'  <link rel="stylesheet" href="iuc.css?v={V}" />\n</head>', 1)
    # (Dec 16) Esteban + Ava (PR #10): each trade tells its own story in the product animation + customer journey: data/ind-copy/<slug>.json
    # -> window.AVOCA_IND (product/product.js, features.js). HVAC (and the homepage) keep the built-in copy. The lead-source chips under "When they reach out" follow the trade's sources.
    _ic = f"data/ind-copy/{I['slug']}.json"
    if I["slug"] != "hvac" and __import__("os").path.exists(_ic):
        _ind = _j.load(open(_ic))
        pg = pg.replace("</head>", '  <script>window.AVOCA_IND=' + _j.dumps(_ind, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + '</script>\n</head>', 1)
        _t0 = pg.find('When they reach out')
        _blk = re.search(r'<div class="ft-tags"><span><i class="mk" style="-webkit-mask-image:url\(assets/src-2.svg\).*?</div>', pg[_t0:], flags=re.S)
        if _blk:
            _spans = {re.sub(r'<[^>]*>', '', x).strip(): x for x in re.findall(r'<span>.*?</span>', _blk.group(0), flags=re.S)}
            _alias = {"Google Guaranteed": "Google LSA", "Google": "Google LSA", "Angi": "Angi's"}
            _chips = "".join(_spans.get(_alias.get(n, n)) or f"<span>{_h.escape(n)}</span>" for n in sorted(_ind["leadSources"], key=lambda n: not n.startswith("Google")))
            _mob = re.search(r'<span class="ft-tag-m">[^<]*</span>', _blk.group(0))
            pg = pg[:_t0 + _blk.start()] + '<div class="ft-tags">' + _chips + (_mob.group(0) if _mob else "") + "</div>" + pg[_t0 + _blk.end():]
    pg = pg.replace("</body>", f'  <script src="iuc.js?v={V}"></script>\n</body>', 1)
    assert 'class="iuc ' in pg
    # (Dec 14) the logo bar under the hero: HVAC and home services show their own customers (trades per logo:
    # data/ip/stories.json "logos"); every other industry keeps the default homepage carousel so the fold isn't empty
    # (Dec 16) Esteban: each trade's own customers, biggest first (Ava's HubSpot list, cleared logos only): data/ind-logos.json
    if I["slug"] in _IND_LOGOS:
        # under 3 cleared logos: no band (never fall back to the shared carousel)
        _lg0 = pg.find('<section class="v3-logos'); _lg1 = pg.find('</section>', _lg0) + len('</section>')
        _il = _IND_LOGOS[I["slug"]]
        pg = pg[:_lg0] + (_static_logos([(l["src"], l["name"]) for l in _il], pg[_lg0:_lg1]) if len(_il) >= 3 else "") + pg[_lg1:]
    elif I["slug"] in ("hvac", "home-services"):
        _bar = [(s, a) for s, a in _IND_BAR if I["slug"] in _IND_BAR_T.get(a, [])]
        _lg0 = pg.find('<section class="v3-logos'); _lg1 = pg.find('</section>', _lg0) + len('</section>')
        pg = pg[:_lg0] + _static_logos(_bar, pg[_lg0:_lg1]) + pg[_lg1:]
    # (Dec 14) Esteban: industry pages drop the "Built for every team in every trade" industries modules (carousel, bento, grid)
    for _id in ("industriesB",):  # (Dec 14) the carousel + grid variants are in the vault
        pg, _n = re.subn(r'\n  <!-- ============[^\n]*-->\n  <section class="[^"]*" id="' + _id + r'".*?\n  </section>\n', "\n", pg, count=1, flags=re.S)
        assert _n == 1, _id
    # (Dec 14) customer stories: stories.js keeps only this trade's customers (data-ind), and drops the section if it has none
    pg = pg.replace('<section class="stories bp" data-frame="on" id="stories"', f'<section class="stories bp" data-frame="on" id="stories" data-ind="{I["slug"]}"', 1)
    # (Dec 11) industry pages convert on their own URL: every Book a Demo link opens the demo modal (demo-modal.css/js; the
    # mid-sized page's demo-booking modal), demo.html stays the no-JS fallback. Everywhere else the nav goes to demo.html.
    pg = pg.replace("<body", "<body data-page-modal", 1)
    # (Dec 14) Esteban: the hero's Book a Demo (href="#demo", the on-page form) opens the modal too: demo-modal.js catches demo.html links
    pg = pg.replace('class="era-cta btn" data-variant="shift" data-tone="blue" data-size="sm" href="#demo"', 'class="era-cta btn" data-variant="shift" data-tone="blue" data-size="sm" href="demo.html"')
    pg = pg.replace("</head>", '  <link rel="stylesheet" href="demo-modal.css?v={V}.2" />\n</head>', 1)
    # the modal is printed before cta-form.js so its custom dropdowns and one-step submit get wired (they bind on load)
    assert '  <script src="cta-form.js' in pg
    pg = pg.replace('  <script src="cta-form.js', _dm_simple(_sgmodal(_IND_MODAL), I['slug']) + '\n  <script src="cta-form.js', 1)
    pg = pg.replace("</body>", '  <script src="demo-modal.js?v={V}.5"></script>\n</body>', 1).replace("{V}", V)
    open(f"industry-{I['slug']}.html", "w").write(_ind_prod_links(pg, I["slug"]))
    print(f"built industry-{I['slug']}.html")

# (Dec 11) solution product tags link to their product pages (Avo for Technicians has no page yet, so it stays a plain tag)
_PJ_HREF = {"Responder": "inbound.html", "Coach": "coach.html", "Speed to Lead": "speed-to-lead.html", "Outbound": "outbound.html", "Direct Mail": "direct-mail.html",
            "Attract": "attract.html", "Simple Scheduler & Webchat": "simple-scheduler.html", "Web Chat": "web-chat.html", "Google LSA": "google-lsa.html", "Human in the Loop": "human-in-the-loop.html"}
for P in _sg:
    H = P["hero"]
    t = _e(H["title"]); hi = _e(H.get("title_hi", ""))
    title = t.replace(hi, f'<span class="sg-hi">{hi}</span>', 1) if hi and hi in t else t
    title = title.replace("\n", "<br>")
    seg = "".join(f'<a href="{o["slug"]}.html"{" aria-current=page" if o is P else ""}>{_e(o["nav"])}</a>' for o in _sg)
    photos = H["photos"]  # seven: three around the title, four in the strip (the about page's slots and parallax)
    strip = _cr_photos(_SG_STRIP, photos, True)
    SP = H.get("spot")  # one strip photo carries an always-on card with the customer's headline stat (its first one; the logo lives in the photo)
    if SP:
        st = SP["stats"][0]
        card = f'<a class="sg-spot" href="{SP["href"]}" aria-label="{_e(SP["name"])}: {_e(st["big"])} {_e(st["label"])}. {_e(SP["link"])}"><span class="sg-spot-card"><b>{_e(st["big"])}</b><span class="sg-spot-label">{_e(st["label"])}</span><span class="sg-spot-go" aria-hidden="true"><svg viewBox="0 0 16 16" data-lt="arrow-right" data-lt-rot="-45"><path d="M3 8h10M8.8 3.8L13 8l-4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span></span></a>'
        slots = strip.split("\n          ")  # one line per photo slot
        k = SP["slot"]
        slots[k] = slots[k].replace('<div class="cr-ph', '<div class="cr-ph sg-spot-ph', 1)[:-len("</div></div>")] + card + "</div></div>"  # inside .cr-ph-in so it rides the parallax
        strip = "\n          ".join(slots)
    keep = H.get("slots")  # optional: show only these of the seven slots (PE: three photos, Carey Dec 10 "lets not show as many photos")
    if keep: strip = "\n          ".join(l for i, l in enumerate(strip.split("\n          ")) if i in keep)
    logos = "".join(f'<li>{(f"<img src={chr(34)}{l["src"]}{chr(34)} alt={chr(34)}{_e(l["name"])}{chr(34)} loading=lazy>") if l["src"] else f"<span class={chr(34)}cr-skel sg-logo-skel{chr(34)} role=img aria-label={chr(34)}{_e(l["name"])} logo to come{chr(34)}></span>"}</li>' for l in H["logos"][:8])
    badges = f'<ul class="sg-badges">{"".join(f"<li>{_e(b)}</li>" for b in H["badges"])}</ul>' if H["badges"] else ""
    prob = "".join(f'<li><h3>{_e(it["title"])}</h3><p>{_e(it["text"])}</p></li>' for i, it in enumerate(P["problem"]["items"]))
    pil = P["pillars"]["items"]
    # coloured rows, like the careers benefits tabs: click opens a row, its one line shows inside the coloured box and the
    # right column swaps to that row's proof; clicking it again (or another row) closes it. On mobile the proof opens in the box too.
    open0 = not P["pillars"].get("sub")
    rows = "".join(f'<li class="cr-vrow sg-row" data-tone="{_SG_TONES[i % 4]}"><button type="button" data-i="{i}" aria-expanded="{"true" if i == 0 and open0 else "false"}" aria-controls="sgSide sgRowM{i}"><span class="sg-row-name"><span>{_e(it["title"].rstrip("."))}</span><span class="sg-row-lead"><span>{_e(it["text"])}</span></span></span>{_ARR}</button><template>{_sgproof(it["proof"]) if it.get("proof") else ""}</template><div class="sg-row-m" id="sgRowM{i}">{_sgproof(it["proof"]) if it.get("proof") else ""}</div></li>' for i, it in enumerate(pil))
    PS = P["pillars"].get("sub", "")
    side0 = f'<p class="sg-side-sub">{_e(PS)}</p>' if PS else f'<h3>{_e(pil[0]["title"].rstrip("."))}</h3>{_sgproof(pil[0]["proof"]) if pil[0].get("proof") else ""}'
    if P["pillars"].get("layout") == "bento":
        # the problems as a bento under the section header: each box is one problem (its tone, title, line) with its proof at the foot
        # four problems side by side, each with a small drawing; one square hops card to card (segments.js) to show they're one chain
        SOL = P["pillars"].get("solution")
        if SOL:
            # scroll-jacked: the section pins and scrubs from the problem to the solution (segments.js sets --p 0..1): header, drawings and copy swap to the products
            boxes = "".join(f'<li class="sg-pb" style="--k:{i}"{" data-flip" if it.get("flip") else ""}><div class="sg-pb-art" aria-hidden="true">{_SG_PB_ART[i % 4]}</div><div class="sg-pb-body"><div class="pj-t pj-prob"><h3>{_e(it["title"].rstrip("."))}</h3><p class="sg-pb-text">{_e(it["text"])}</p></div><div class="pj-t pj-sol"><h3>{_e(SOL["items"][i]["title"])}</h3><p class="sg-pb-text">{_e(SOL["items"][i]["text"])}</p></div></div><div class="pj-foot"><ul class="pj-prods" role="list">{"".join((f'<li class="pj-prod"><a href="{_PJ_HREF[pn]}">' if pn in _PJ_HREF else '<li class="pj-prod">') + f'<span class="pj-prod-ic">{CP_PICON.get({"Responder": "AI CSR", "Avo for Technicians": "Avo", "Simple Scheduler & Webchat": "Simple Scheduler"}.get(pn, pn), "")}</span>{_e(pn)}' + ('</a></li>' if pn in _PJ_HREF else '</li>') for pn in SOL["items"][i].get("products", []))}</ul></div></li>' for i, it in enumerate(pil))
            pil_html = f'''    <section class="sg-pillars sg-pbento sg-pj bp" data-frame="on" aria-labelledby="sgPil">
      <div class="sg-pj-pin">
        <div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i></div>
        <div class="sg-pb-head"><div class="pj-row"><div class="pj-stack"><div class="pj-t pj-prob pj-hd"><h2 id="sgPil">{_e(P["pillars"]["title"]).replace(chr(10), "<br>")}</h2><p>{_e(PS)}</p></div><div class="pj-t pj-sol pj-hd"><h2>{_e(SOL["title"]).replace(chr(10), "<br>")}</h2><p>{_e(SOL["sub"])}</p></div></div><div class="pj-rail" role="group" aria-label="Show"><button type="button" class="pj-rl-a" data-go="0">Problem</button><button type="button" class="pj-rl-b" data-go="1">Solution</button><i></i></div></div></div>
        <ul class="sg-pb-grid" role="list">{boxes}</ul>
      </div>
    </section>
'''
        else:
            boxes = "".join(f'<li class="sg-pb"><div class="sg-pb-art" aria-hidden="true">{_SG_PB_ART[i % 4]}</div><div class="sg-pb-body"><h3>{_e(it["title"].rstrip("."))}</h3><p class="sg-pb-text">{_e(it["text"])}</p></div></li>' for i, it in enumerate(pil))
            pil_html = f'''    <section class="sg-pillars sg-pbento" aria-labelledby="sgPil">
      <div class="sg-pb-head"><h2 id="sgPil">{_e(P["pillars"]["title"]).replace(chr(10), "<br>")}</h2>{f'<p>{_e(PS)}</p>' if PS else ""}</div>
      <ul class="sg-pb-grid" role="list">{boxes}</ul>
    </section>
'''
    else:
        pil_html = f'''    <section class="cr-values sg-pillars" aria-labelledby="sgPil">
      <ul class="cr-vrows" role="list">{rows}</ul>
      <div class="cr-vside sg-side">
        <h2 id="sgPil">{_e(P["pillars"]["title"]).replace(chr(10), "<br>")}</h2>
        <div class="cr-vtext sg-side-out" id="sgSide" aria-live="polite">{side0}</div>
      </div>
    </section>
'''
    nums = "".join(f'<li><b>{_e(s["big"])}</b><span>{_e(s["label"])}</span>' + (f'<em>{_e(s["src"])}</em>' if s["src"] else "") + '</li>' for s in P.get("proof", []))
    S = P["story"]
    bgs = "".join(f'<div class="sg-st-bg{" is-on" if i == 0 else ""}{"" if s["img"] else " cr-skel"}" data-i="{i}">' + (f'<img src="{s["img"]}" alt="" loading="lazy" decoding="async">' if s["img"] else "") + '</div>' for i, s in enumerate(S["slides"]))
    quotes = "".join(f'<figure class="cr-q sg-q{" is-on" if i == 0 else ""}" id="sgQ{i}" role="tabpanel"{"" if i == 0 else " aria-hidden=true"}><p class="sg-q-name">{_e(s["name"])}</p>' + f'<blockquote class="sg-pf-q"><span class="sg-qmark" aria-hidden="true">{_SG_QMARK}</span>{_e(s["quote"])}</blockquote><figcaption>{_e(s["by"])}</figcaption>' + (f'<a class="sg-q-link" href="{s["href"]}">Read the story {_ARR}</a>' if s["href"] else "") + '</figure>' for i, s in enumerate(S["slides"]))
    tabs = f'<div class="cr-q-tabs" role="tablist" aria-label="Choose a story">{"".join(f"<button type=button role=tab aria-controls=sgQ{i} aria-selected={chr(34)}{str(i == 0).lower()}{chr(34)} aria-label={chr(34)}{_e(s['name'])}{chr(34)}></button>" for i, s in enumerate(S["slides"]))}</div>' if len(S["slides"]) > 1 else ""
    R = P["rollout"]
    steps = "".join(f'<li><span class="sg-num">{i + 1:02d}</span><h3>{_e(st["title"])}</h3><p>{_e(st["text"])}</p></li>' for i, st in enumerate(R["steps"]))
    # rollout as the about page's team timeline: a field of squares fills blue as it scrolls (careers.js), each step is an orange
    # milestone square spaced evenly through it, and the steps beside it light up as they're reached
    _ND = R.get("dots_n", 300)  # half the old 600: still runs past a screen beside the pinned steps, with fewer dots (PE: 90, six wide)
    # rollout.at (optional): where each step lands in the field, 0..1; PE weights it so most calls come before the wider rollout
    _ns = len(R["steps"]); _fr = R.get("at") or [k / max(1, _ns - 1) for k in range(_ns)]
    _at = [round(1 + f * (_ND - 1)) for f in _fr[:_ns]]
    rms = ",".join(str(a) for a in _at)
    # rollout.tally (optional): running totals at the last square; hovering a square shows its share (segments.js)
    _T = R.get("tally")
    rtally = f' data-calls="{_T["calls"]}" data-rev="{_T["revenue"]}" data-days="{_T.get("days", 0)}"' + (' data-ph="1"' if _T.get("placeholder") else "") if _T else ""
    rsteps = "".join(f'<li data-at="{_at[i]}"><div><h3>{_e(st["title"])}</h3><p>{_e(st["text"])}</p></div></li>' for i, st in enumerate(R["steps"]))
    HD = P.get("hood")
    hood = "".join(f'<li><h3>{_e(h["title"])}</h3><p>{_e(h["text"])}</p></li>' for h in HD["items"]) if HD else ""
    faq = "".join(f'<details class="sg-faq-i"{" open" if _i == 0 else ""}><summary><span>{_e(f["q"])}</span><i class="sg-ind" aria-hidden="true"></i></summary><p>{_e(f["a"])}</p></details>' for _i, f in enumerate(P["faq"]))
    C = P["close"]
    close = cta.replace('<section class="cta"', '<section class="cta" id="talk"', 1).replace("<h2>Never Miss a Moment</h2>", f'<h2>{_e(C["title"])}</h2>' + (f'\n      <p class="sg-close-body">{_e(C["body"])}</p>' if C.get("body") else "") + (f'\n      <p class="sg-close-alt"><a href="{C["link"]["href"]}">{_e(C["link"]["label"])} {_ARR}</a></p>' if C.get("link") else ""))
    sghead = head.replace("</head>", f'  <link rel="stylesheet" href="careers.css?v={{V}}" />\n  <link rel="stylesheet" href="segments.css?v={{V}}" />\n  <link rel="stylesheet" href="demo-modal.css?v={{V}}" />\n  <link rel="stylesheet" href="feat-sg.css?v={{V}}" />\n{'  <link rel="stylesheet" href="compare.css?v={V}" />'+chr(10) if P["story"].get("band") else ""}  <script type="application/ld+json">{_sgfaq_ld(P)}</script>\n</head>')
    sghead = re.sub(r'<meta name="description" content="[^"]*"', f'<meta name="description" content="{_e(P["meta"])}"', sghead)
    sghead = re.sub(r'<meta property="og:title" content="[^"]*"', f'<meta property="og:title" content="{_e(P["seo_title"])} | Avoca"', sghead)
    sghead = re.sub(r'<meta property="og:description" content="[^"]*"', f'<meta property="og:description" content="{_e(P["meta"])}"', sghead)
    cta1 = H["cta"]["href"] if H["cta"]["href"] != "demo.html" else "#talk"
    # layout "careers" (PE): the careers hero (display title bottom-left, lede right, photos upper right) with the customer
    # logos as a line under it, visible on load; the logo grid section goes (Esteban, Dec 10)
    hero_sec = f"""    <section class="cr-hero sg-hero" aria-labelledby="sgTitle">
      <div class="sg-hero-in">
        <p class="sg-seg sg-eyebrow">{_e(P["nav"])}</p>
        <h1 class="cr-title sg-title" id="sgTitle">{title}</h1>
        <div class="cr-lede sg-lede"><p>{f'<b>{_e(H["eyebrow"])}.</b> ' if H["eyebrow"] else ""}{_e(H["sub"])}</p><div class="sg-ctas">{_sgbtn(H["cta"]["label"], cta1, block=H.get("layout") == "careers")}{_sgbtn(H["cta2"]["label"], H["cta2"]["href"], "cream") if H.get("cta2") else ""}</div></div>
      </div>
      <div class="cr-strip sg-strip"{f' data-n="{len(keep)}"' if keep else ""}>
          {strip}
      </div>
    </section>
"""
    bk_sec = f"""{_backers if H.get("backers") else ""}    <section class="cr-backers sg-logos" aria-labelledby="sgLogos">
      <div class="cr-backers-in">
        <div class="cr-backers-head"><h2 id="sgLogos" class="sg-sr">Who runs on Avoca</h2>{_sgcred(H["cred"]) if H["cred"] else ""}{badges}</div>
        <ul class="sg-bento" data-n="{min(len(H["logos"]), 8)}">{logos}</ul>
      </div>
    </section>
"""
    if H.get("layout") == "careers":
        _pe = [photos[n] for n in H["cr_photos"]]
        _sl = [((40, 9, 17, 17), (0, 4.69, 44, 44), 1), ((61, 11.5, 17, 10.5), None, 0), ((81, 15, 19, 15), (50, 20, 48, 40), 1)]  # Sila 1:1; Shipley + Brody smaller, spread with white space between, whole photo visible (logos readable)
        _cl = _cr_photos(_sl, _pe, True).split("\n          ")
        _cl = "\n          ".join(_cl)
        hero_sec = f"""    <section class="cr-hero sg-hero sg-hero-cr" aria-labelledby="sgTitle" data-strip-gone>
      <div class="cr-hero-in">
        <div class="cr-cluster" aria-hidden="false">
          {_cl}
        </div>
        <div class="sg-hd"><p class="sg-seg sg-eyebrow">{_e(P["nav"])}</p><h1 class="cr-title sg-title" id="sgTitle">{title}</h1></div>
        <div class="cr-lede sg-lede"><p>{f'<b>{_e(H["eyebrow"])}.</b> ' if H["eyebrow"] else ""}{_e(H["sub"])}</p><div class="sg-ctas">{_sgbtn(H["cta"]["label"], cta1, block=H.get("layout") == "careers")}{_sgbtn(H["cta2"]["label"], H["cta2"]["href"], "cream") if H.get("cta2") else ""}</div></div>
      </div>
    </section>
"""
        bk_sec = f"""    <section class="cr-bkline sg-bkline" aria-label="{_e(H["bk_label"])}">
      <p class="cr-bkline-label">{_e(H["bk_label"])}</p>
      <ul class="cr-bkline-logos">{"".join(f'<li><img src="{l["src"]}" alt="{_e(l["name"])}" loading="eager" decoding="async"></li>' for l in H["logos"] if l["src"])}</ul>
    </section>
"""
        if P["slug"] == "private-equity":  # (Dec 11) portfolio bento: "Trusted by" in a blue tile, then every PE-backed platform in a bordered
            # tile with its sponsor in small type that grows on hover. data/pe-portfolio.json; no logo file yet → the name stands in
            _pf = _j.load(open("data/pe-portfolio.json"))
            # logos render as a navy-filled mask (any official file, one VIS colour); no file yet → the name stands in
            _pt = lambda c: (f'<i class="pf-logo" role="img" aria-label="{_e(c["name"])}" style="--logo:url({c["logo"]})"></i>' if c["logo"]
                             else f'<span class="pf-name">{_e(c["name"])}</span>')
            import glob as _gl
            def _pfirm(n):
                _f = sorted(_gl.glob(f'assets/pe-firms/{_pf.get("pe_slugs", {}).get(n, "-")}.*'))
                return (f'<i class="pf-firm" role="img" aria-label="{_e(n)}" style="--logo:url({_f[0]})"></i>' if _f
                        else f'<b class="pf-firm-name">{_e(n)}</b>')
            _pft = lambda c: (f'<li class="pf-tile{" has-logo" if c["logo"] else ""}{" is-stack" if c.get("shape") == "stack" else ""}"{f' data-size="{c["size"]}"' if c.get("size") else ""} tabindex="0">'
                              f'<div class="pf-mark">{_pt(c)}</div><p class="pf-pe"><span>Backed by </span>{_e(c["pe"])}</p>'
                              f'<div class="pf-hov" aria-hidden="true"><span class="pf-hov-e"><u>{_e(c["name"])}</u> backed by:</span>{_pfirm(c["pe"])}</div></li>')
            bk_sec = f"""    <section class="pf-bento" aria-label="{_e(_pf["label"])}">
      <ul class="pf-grid" role="list">{"".join(_pft(c) for c in _pf["companies"] if c.get("row1"))}<li class="pf-lead"><p class="sg-cred pf-cred" data-reveal><span class="sg-sr">{_e(_pf["label"])}</span>{"".join(f'<span class="sg-cred-l" aria-hidden="true">{_e(l)}</span>' for l in _pf["label_lines"])}</p><a href="/customers/sila-services" class="pf-case">Read our Sila case study <svg data-lt="arrow-right" viewBox="0 0 17 17" aria-hidden="true"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></a></li>{"".join(_pft(c) for c in _pf["companies"] if not c.get("row1"))}</ul>
      <div class="pf-fade" aria-hidden="true"></div><a class="pf-more" href="#talk">Contact us to see more</a>
    </section>
"""
    pg = sghead.replace("{TITLE}", f'{_e(P["seo_title"])} | Avoca') + "\n" + top.replace('<body class="cms">', f'<body class="cms cr-body sg-body" data-seg="{P["slug"]}">') + f"""
  <main class="cr-page sg-page">
{hero_sec}{bk_sec}{pil_html}{_sgcirc(P)}{f"""    <section class="sg-flow" aria-labelledby="sgFlow">
      <ul class="sg-flow-dots" role="list" aria-label="Problems Avoca solves">{_sgflow(P["flow"])}</ul>
      <hr class="sg-flow-line">
      <div class="sg-flow-head"><h2 id="sgFlow">{_e(P["flow"]["title"])}</h2>{f'<p>{_e(P["flow"]["sub"])}</p>' if P["flow"].get("sub") else ""}</div>
    </section>
{_sgfeat(P)}
{_sgview(P)}""" if P.get("flow") else ""}{"" if P.get("flow") else f"""    <section class="sg-sec sg-problem" aria-labelledby="sgProb">
      <div class="cr-wrap">
        <h2 class="sg-h2" id="sgProb">{_e(P["problem"]["title"])}</h2>
        <ol class="sg-cols">{prob}</ol>
      </div>
    </section>
"""}{f"""    <section class="sg-sec sg-nums" aria-label="Results">
      <div class="cr-wrap"><ul class="sg-num-list">{nums}</ul></div>
    </section>
""" if nums else ""}    <section class="cr-team sg-story{" has-band" if S.get("band") else ""}" aria-labelledby="sgStory">
      <div class="sg-st-bgs" aria-hidden="true">{bgs}</div>
{f"""      <video class="cr-team-vid sg-st-vid" id="crTeamVid" data-mux="{S["video"]}" muted loop playsinline preload="none" poster="{S["slides"][0]["img"] or ""}" aria-hidden="true"></video>
      <button class="cr-vid-btn sg-vid-btn" type="button" aria-label="Pause video" data-state="playing"><svg class="vid-pp" data-lt="play-pause" data-lt-toggle="morph-pause" data-lt-watch="data-state=playing" viewBox="0 0 16 16" aria-hidden="true"><path class="i-pause" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="i-play" d="M5 3l8 5-8 5z"/></svg></button>
""" if S.get("video") else ""}{'      <div class="sg-st-fade" aria-hidden="true"></div>' + chr(10) if S.get("band") else ""}      <h2 class="sg-st-title" id="sgStory">{f'<span class="sg-st-by">{_e(S["title_by"])}:</span> ' if S.get("title_by") else ""}{_e(S["title"])}</h2>
      <div class="cr-team-quote sg-quote" id="sgQuotes" role="region" aria-roledescription="carousel" aria-label="Customer stories">
        <div class="cr-q-stack">{quotes}</div>
        {tabs}
      </div>
    </section>
{f"""    <section class="cp-band sg-band" aria-label="Customer stories">
      <div class="cp-bento cp-bx">{SG_BANDS.get(S.get("band"), CP_BX)}</div>
{f"""      <div class="sg-band-faq"><div class="sg-faq-head"><p class="sg-eyebrow">FAQ</p><h2 class="sg-h2" id="sgFaq">{_e(P.get("faq_title") or "FAQ")}</h2>{f'<p>{_e(P["faq_sub"])}</p>' if P.get("faq_sub") else ""}</div><div class="sg-faq-list">{faq}</div></div>
""" if P.get("faq_in_band") else ""}    </section>
""" if S.get("band") else ""}{"" if P.get("hide_roll") else f"""    <section class="cr-join sg-roll" aria-labelledby="sgRoll">
      <div class="cr-join-in">
        <div class="sg-roll-field{" has-day1" if R.get("dots_title") else ""}{" is-cols6" if R.get("cols") == 6 else ""}">{f'<span class="sg-roll-day1">{_e(R["dots_title"])}</span>' if R.get("dots_title") else ""}<div class="cr-grid100" id="crGrid100" aria-hidden="true" data-n="{_ND}" data-ms="{rms}"{rtally}></div></div>
        <div class="cr-join-copy">
          <h2 id="sgRoll">{_e(R["title"])}</h2>
          {f'<p class="sg-roll-key">{_e(R["dots"])}</p>' if R.get("dots") else ""}
          {f'<p>{_e(R["note"])}</p>' if R["note"] else ""}
          <ol class="cr-ms sg-roll-ms">{rsteps}</ol>
        </div>
      </div>
    </section>
"""}{f"""    <section class="sg-sec sg-hood" aria-labelledby="sgHood">
      <div class="cr-wrap sg-hood-in">
        <div class="sg-hood-head"><h2 id="sgHood">{_e(HD["title"])}</h2><a class="sg-xlink" href="{HD["link"]["href"]}">{_e(HD["link"]["label"])} {_ARR}</a></div>
        <ul class="sg-hood-list">{hood}</ul>
      </div>
    </section>
""" if HD else ""}{f"""    <section class="sg-backed" aria-label="{_e(P["backed"]["title"])}">
      <p class="sg-backed-label">{_e(P["backed"]["title"])}</p>
      <ul class="sg-backed-logos" role="list">{"".join(f'<li><img src="{l["src"]}" alt="{_e(l["name"])}" loading="lazy" decoding="async"></li>' for l in _bk["logos"] if l["name"] in P["backed"]["logos"])}</ul>
    </section>
""" if P.get("backed") else ""}{"" if P.get("faq_in_band") else f"""    <section class="sg-sec sg-faq" aria-labelledby="sgFaq">
      <div class="cr-wrap">
        <div class="sg-faq-head"><h2 class="sg-h2" id="sgFaq">{_e(P.get("faq_title") or "FAQ")}</h2>{f'<p>{_e(P["faq_sub"])}</p>' if P.get("faq_sub") else ""}</div>
        <div class="sg-faq-list">{faq}</div>
      </div>
    </section>
"""}{f"""    <section class="sg-trust" aria-label="Security and scale">
      <div class="cr-wrap sg-trust-in">
        <div class="sg-trust-badges"><img src="assets/aicpa-soc.avif" alt="AICPA SOC" loading="lazy"><img src="assets/soc2.avif" alt="SOC 2 Type II, powered by Vanta" loading="lazy"></div>
        <div class="sg-trust-stat"><b>{_e(P["trust"]["stat"])}</b><span>{_e(P["trust"]["stat_sub"])}</span></div>
      </div>
    </section>
""" if P.get("trust") else ""}  </main>
{close}
{footer}
  <script src="btn.js?v=25"></script>
  <script src="nav.js?v=1794969015"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js"></script>
  <script src="lottie-icons.js?v={{V}}"></script>
{'  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>' + chr(10) if P["story"].get("video") else ""}  <script src="careers.js?v={{V}}"></script>
  <script src="segments.js?v={{V}}"></script>
  <script src="demo-modal.js?v={{V}}"></script>
{('  <script>window.AvocaSys = window.AvocaSys || { step: 0, set(i) { this.step = i; } };</script>\n  <script src="features.js?v=37"></script>\n' + _SG_FEAT_JS) if P.get("flow") else ""}
  <script src="free-email-domains.js?v=1" defer></script>
  <script src="cta-form.js?v=19"></script>
  <script src="sky.js?v=1"></script>
  <script src="stripes.js"></script>
  <script src="footer-mark.js?v=7"></script>
  <script src="mobile.js?v=55"></script>
</body>
</html>
"""
    if H.get("layout") == "careers":  # PE: both CTAs open the book-a-demo modal (Figma 2606:2986; segments.css .dm, segments.js)
        _F = P.get("modal", {}).get("form")
        _m = _sgmodal(P)
        if _F:  # (Dec 14) Esteban: the PE modal takes the industry pages' simple card: no photo carousel on the left, no mail Lottie
            _m = _m.replace('<dialog class="dm"', '<dialog class="dm dm-simple"', 1)
            _m, _n = re.subn(r'\n\s*<div class="dm-art".*?\n      </div>\n', "\n", _m, count=1, flags=re.S); assert _n == 1
            _m = re.sub(r'<svg class="cta-mail" data-lt="mail".*?</svg>', "", _m, flags=re.S)
        pg = pg.replace("</body>", _m + "\n</body>", 1)
        if _F:  # this page sends leads to the PE team instead of booking demos: nav CTA + closing CTA title follow
            # (Dec 11) the nav CTA stays "Book a Demo" to the demo page on every page (Esteban); only the hero + closing CTAs go to the PE team
            pg = pg.replace('id="ctaTitle">Get a 30 min walkthrough<', f'id="ctaTitle">{_e(_F["cta_title"])}<', 1)
            pg = pg.replace("</body>", '  <script src="free-email-domains.js?v={V}" defer></script><script src="pe-form.js?v={V}"></script>\n</body>', 1)
    # (Dec 11) case studies move up: the story + customer-stories band sit right after the problem/solution section, before the flow
    _a = pg.find('    <section class="cr-team sg-story'); _f = pg.find('    <section class="sg-flow"')
    if _a > _f > 0:
        _b = pg.find('    <section class="cp-band sg-band"', _a)
        _b = pg.index("    </section>\n", _b) + len("    </section>\n") if _b > 0 and pg[pg.index("</section>", _a) + 11:].lstrip().startswith('<section class="cp-band') else pg.index("    </section>\n", _a) + len("    </section>\n")
        pg = pg[:_f] + pg[_a:_b] + pg[_f:_a] + pg[_b:]
    # (Dec 11) the floating-tags section ("How Avoca helps ... win") goes to the vault, and "One view" moves up under the
    # case studies, straight into the product steps (navy into navy, no parchment strip)
    _f = pg.find('    <section class="sg-flow"')
    if _f > 0:
        _fe = pg.index("    </section>\n", _f) + len("    </section>\n")
        _VAULT_LATER.append((P["nav"], f'{P["slug"]}.html', "Dec 11, 2026", P["flow"]["title"] + " (floating problem tags)", pg[_f:_fe]))
        pg = pg[:_f] + pg[_fe:]
        _v = pg.find('    <section class="sg-view"'); _ft = pg.find('<section class="feat bp sg-feat3"')
        if _v > _ft > 0:
            _ft = pg.rfind("\n", 0, _ft) + 1
            _ve = pg.index("    </section>\n", _v) + len("    </section>\n")
            pg = pg[:_ft] + pg[_v:_ve] + pg[_ft:_v] + pg[_ve:]
    # (Dec 11) the product steps (PE bars, SMB board, Enterprise journey) go to the vault, PE first, then every segment page
    if True:
        _ft = pg.find('<section class="feat bp sg-feat3"')
        if _ft > 0:
            _ft = pg.rfind("\n", 0, _ft) + 1; _fte = pg.index("</section>", _ft) + len("</section>\n")
            _VAULT_LATER.append((P["nav"], f'{P["slug"]}.html', "Dec 11, 2026", "Product steps: " + ", ".join(x["title"] for x in P.get("products", [])), pg[_ft:_fte]))
            pg = pg[:_ft] + pg[_fte:]
    pg = pg.replace("</body>", '  <script src="page-notes.js?v={V}"></script>\n</body>', 1)  # ?notes: internal review notes (notes/<slug>.html, gated)
    open(f'{P["slug"]}.html', "w").write(pg.replace("{V}", V))
    print(f'built {P["slug"]}.html')

# ---------------- Outbound Messaging (avoca.ai/outbound): copy from the Carey draft (data/outbound.json), structure from
# Sierra's Ghostwriter page. hero (H1 left, CTAs right) -> product film (skeleton) -> logo bento -> why it works (three
# skeleton modules) -> ROI (giant count + a field of 775 squares, 760 lit) -> customer results (the about page's sticky
# panels: selfie-style video left, story right, then flipped) -> closing CTA -> footer. JS: outbound.js (+ careers.js for the panels).
_ob = _json.load(open("data/outbound.json"))
_obH, _obW, _obR, _obS = _ob["hero"], _ob["why"], _ob["roi"], _ob["stories"]
# (Dec 16) Esteban: one logo carousel site-wide. Product, outbound and industry product pages render the homepage's
# v3-logos component (index.html); an industry product page passes its trade's logos as (src, name) pairs.
_V3_LOGOS = re.search(r'  <section class="v3-logos bp".*?\n  </section>\n', open("index.html").read(), re.S).group(0)
def _v3_logos(pairs=None):
    return _v3_logos_raw(pairs).replace('class="v3-logos bp" data-frame="on"', 'class="v3-logos v3-logos-plain"').replace('<div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>', '', 1)
def _v3_logos_raw(pairs=None):
    # (Dec 16) Esteban: product + industry pages show the strip without the homepage's frame rails and corner squares (_v3_logos strips them)
    if pairs is None: return _V3_LOGOS
    bar = list(pairs) * -(-10 // len(pairs))  # repeat so one run is wider than the viewport
    run = lambda hide: f'<div class="v3-logo-run"{' aria-hidden="true"' if hide else ''}>' + "".join(f'<img loading="lazy" src="{s}" alt="{"" if hide else _h.escape(a)}" />' for s, a in bar) + "</div>"
    return re.sub(r'<div class="v3-logo-track">.*?</div></div>', lambda m: f'<div class="v3-logo-track">{run(False)}{run(True)}</div>', _V3_LOGOS, count=1, flags=re.S)

_ob_logos = "".join(f'<li><img src="{l["src"]}" alt="{_e(l["name"])}" loading="lazy"></li>' if l["src"] else f'<li><span class="cr-skel sg-logo-skel" role="img" aria-label="{_e(l["name"])} logo to come"></span></li>' for l in _ob["logos"])
# "Why it works": the PE problem cards (segments.css .sg-pb), drawn with the PE drawing kit (_pz boxes, .pa-* lines; the camera tilts
# and the boxes gain depth while a card plays; segments.js plays the cards one at a time). Outbound's own scenes; cameras in outbound.css.
def _oa1():  # one sequence: four channels on a line; the path draws through them and each turns blue as it's reached
    X = (70, 150, 230, 310)
    svg = f'<path class="pa-hair" d="{"".join(f"M{x} 183v3" for x in range(44, 361, 8))}"/><path class="pa-line" d="M40 180H360"/>'
    svg += "".join(f'<path class="pa-draw" pathLength="1" d="M{x + 12} 150H{x + 92}" style="--d:{.15 + k * .3}s"/>' for k, x in enumerate(X[:-1]))
    bx = "".join(_pz(x, 138, 24, 24, _PZ_C["1"], 24, "pa-adopt", f"--d:{.15 + k * .3}s;--own:{_PZ_C['1']}") for k, x in enumerate(X))
    return svg, bx
def _oa2():  # audiences: ServiceTitan feeds four lists, which grow from the floor one after another
    axis = "".join(f"M40 {y}h{6 if (260 - y) % 50 == 0 else 3}" for y in range(260, 49, -10))
    svg = f'<path class="pa-hair" d="{axis}M40 260H366"/>'
    H = [(30, 74, "1"), (30, 150, "3"), (30, 112, "2"), (30, 56, "1")]
    bx = "".join(_pz(100 + 62 * k, 260 - h, 30, h, _PZ_C[c], 30, "pa-bar", f"--h2:{h2};--d:{.1 + k * .14}s") for k, (h, h2, c) in enumerate(H))
    svg += "".join(f'<path class="pa-draw" pathLength="1" d="M{115 + 62 * k} {258 - h2}V{240 - h2}" style="--d:{.5 + k * .14}s"/>' for k, (h, h2, c) in enumerate(H))
    return svg, bx
def _oa3():  # stops when booked: the path reaches the booking (ring), and the steps queued after it are crossed out
    X = (70, 150, 230, 310)
    svg = '<path class="pa-line" d="M40 180H360"/><path class="pa-draw" pathLength="1" d="M82 150H162" style="--d:.1s"/>'
    svg += '<circle class="pa-ring" cx="162" cy="150" r="30"/>'
    svg += '<g class="pa-xg">' + "".join(f'<path class="pa-x" d="M{x - 2} 136l28 28M{x + 26} 136l-28 28"/>' for x in X[2:]) + '</g>'
    bx = _pz(X[0], 138, 24, 24, _PZ_C["2"], 24) + _pz(X[1], 138, 24, 24, _PZ_C["4"], 24, "pa-adopt", f"--d:.1s;--own:{_PZ_C['2']}")
    bx += "".join(_pz(x, 138, 24, 24, _PZ_C["1"], 24, "oa-q", f"--d:{.45 + k * .12}s") for k, x in enumerate(X[2:]))
    return svg, bx
def _oa4():  # every reply gets booked: a reply moves onto the schedule and lands in an open slot
    slots = [(200 + 40 * c, 96 + 40 * r) for r in range(3) for c in range(4)]
    svg = "".join(f'<rect class="pa-slot" x="{x}" y="{y}" width="28" height="28"/>' for x, y in slots)
    svg += '<path class="pa-draw" pathLength="1" d="M102 150H200V150H254" style="--d:.15s"/><circle class="pa-ring" cx="254" cy="150" r="26"/>'
    bx = "".join(_pz(x + 2, y + 2, 24, 24, _PZ_C["4"], 24) for k, (x, y) in enumerate(slots) if k in (0, 3, 6, 9))
    bx += _pz(78, 138, 24, 24, _PZ_C["2"], 24, "pa-sq", "--mx:164;--my:0")
    return svg, bx
_ob_art = [_pa_art(k + 1, *f()) for k, f in enumerate((_oa1, _oa2, _oa3, _oa4))]
# Outbound "How it works": three flat drawings (from the avoca-how-it-works-outbound pack, simplified to the PE card kit).
# Each is fully drawn at rest; .is-play (outbound.js, one card at a time) adds the colour and the connections.
_HIW = _json.load(open("data/hiw-icons.json"))
def _hic(k, x, y, sz, cls=""):
    return f'<path class="{cls}" d="{_HIW[k]}" transform="translate({x} {y}) scale({sz / 256})"/>'
import re as _re_m
_AV_SPIN = "".join(f'<path d="{d}"/>' for d in _re_m.findall(r'<path d="([^"]+)"', open("assets/avoca-spin-blue.svg").read()))  # the spinning Avoca mark (117x115)
def _hiw1():  # every channel, one sequence: four channels at rest; on hover they round into circles, swing into a ring of seven steps around the spinning Avoca mark
    import math
    ch = [("chat", "Text"), ("phone", "AI call"), ("envelope", "Email"), ("mailbox", "Mail"), ("chat", "Text"), ("phone", "AI call"), ("envelope", "Email")]
    S, CY = 48, 140
    xs = [200 + (i - 1.5) * 84 for i in range(4)]
    RX, RY, R = 200, 150, 92  # ring centre + radius; steps run clockwise from the top
    o = (f'<circle class="hw-rail hw-ringb" cx="{RX}" cy="{RY}" r="{R}"/>'
         f'<circle class="hw-ring" pathLength="1" cx="{RX}" cy="{RY}" r="{R}" transform="rotate(-90 {RX} {RY})"/>'
         f'<g class="hw-mark"><g class="hw-spin"><animateTransform attributeName="transform" type="rotate" from="0 {RX} {RY}" to="-360 {RX} {RY}" dur="9s" repeatCount="indefinite"/>'
         f'<g transform="translate({RX - 33.9} {RY - 33.35}) scale(.58)">{_AV_SPIN}</g></g></g>')
    for i, (ic, lb) in enumerate(ch):
        a_ = -math.pi / 2 + i * 2 * math.pi / 7
        nx, ny = RX + R * math.cos(a_), RY + R * math.sin(a_)
        x, y = (xs[i], CY) if i < 4 else (nx, ny)  # the three extra steps wait on the ring and fade in
        lab = f'<text class="hw-l" x="{x}" y="{y + S/2 + 22}" text-anchor="middle">{lb}</text>' if i < 4 else ""
        o += (f'<g class="hw-node{" hw-x" if i >= 4 else ""}" style="--tx:{nx - x:.1f}px;--ty:{ny - y:.1f}px;--d:{.6 + i * .14:.2f}s">'
              f'<g class="hw-t"><rect class="hw-face" x="{x - S/2}" y="{y - S/2}" width="{S}" height="{S}"/>{_hic(ic, x - 11, y - 11, 22, "hw-ic")}</g>{lab}</g>')
    return f'<svg viewBox="0 0 400 300">{o}</svg>'
def _hiw2():  # audiences from ServiceTitan: the source goes navy, the lines draw out, the three lists light (land together)
    rows = [("unsold", "Unsold estimates", "1,284"), ("memberships", "Memberships", "3,562"), ("winBack", "Past customers", "2,047")]
    TX, CY, T, TR, RX, RW, RH = 72, 150, 76, 136, 156, 222, 42
    ys = [CY + (i - 1) * 58 for i in range(3)]
    o = (f'<path class="hw-rail" d="M{TX + T/2} {CY}H{TR}M{TR} {ys[0]}V{ys[2]}' + "".join(f"M{TR} {y}H{RX}" for y in ys) + '"/>'
         f'<path class="hw-draw hw-feed" pathLength="1" d="M{TX + T/2} {CY}H{TR}"/>'
         f'<path class="hw-draw hw-trunk" pathLength="1" d="M{TR} {CY}V{ys[0]}M{TR} {CY}V{ys[2]}"/>'
         f'<g class="hw-src"><rect class="hw-sh" x="{TX - T/2 + 6}" y="{CY - T/2 + 6}" width="{T}" height="{T}"/><rect class="hw-face" x="{TX - T/2}" y="{CY - T/2}" width="{T}" height="{T}"/>'
         f'<path class="hw-ic" d="{_HIW["servicetitan"]}" transform="translate({TX - 21} {CY - 19.2}) scale({42 / 153})"/></g>')
    for i, (ic, lb, n) in enumerate(rows):
        y = ys[i]
        o += (f'<g class="hw-row hw-r{i}"><path class="hw-draw hw-stub" pathLength="1" d="M{TR} {y}H{RX}"/>'
              f'<rect class="hw-box" x="{RX}" y="{y - RH/2}" width="{RW}" height="{RH}"/>'
              f'<rect class="hw-face" x="{RX}" y="{y - RH/2}" width="{RH}" height="{RH}"/>{_hic(ic, RX + RH/2 - 10, y - 10, 20, "hw-ic")}'
              f'<text class="hw-l hw-rl" x="{RX + RH + 12}" y="{y + 4.5}">{lb}</text><text class="hw-ct" x="{RX + RW - 12}" y="{y + 4.5}" text-anchor="end">{n}</text>'
              f'<rect class="hw-bar" x="{RX + RH}" y="{y + RH/2 - 3}" width="{RW - RH}" height="3"/></g>')
    return f'<svg viewBox="0 0 400 300">{o}</svg>'
def _hiw3():  # remembers your last job: the last visit's details light up, a text that quotes them lands, and the next job books
    rows = [("wrench", "AC repair", "Jun 12"), ("user", "Jake", "Tech"), ("snowflake", "Carrier AC", "8 yrs")]
    LX, LW, RH, P0 = 26, 168, 38, 92
    o = f'<text class="hw-cap" x="{LX}" y="{P0 - 14}">LAST JOB</text>'
    for i, (ic, lb, ct) in enumerate(rows):
        y = P0 + i * 48
        o += (f'<g class="hw-m hw-m{i}"><rect class="hw-box" x="{LX}" y="{y}" width="{LW}" height="{RH}"/>'
              f'<rect class="hw-face" x="{LX}" y="{y}" width="{RH}" height="{RH}"/>{_hic(ic, LX + RH/2 - 9, y + RH/2 - 9, 18, "hw-ic")}'
              f'<text class="hw-l hw-rl" x="{LX + RH + 12}" y="{y + RH/2 + 4.5}">{lb}</text><text class="hw-ct" x="{LX + LW - 12}" y="{y + RH/2 + 4.5}" text-anchor="end">{ct}</text></g>')
    o = f'<g class="hw-col">{o}</g>'  # the record sits centred at rest and slides left on hover to make room for the text
    BX, BW, BY = 208, 170, 92
    lines = ['Hi Linda! <tspan class="hw-hl">Jake</tspan> fixed your', '<tspan class="hw-hl">Carrier AC</tspan> in <tspan class="hw-hl">June</tspan>. Want', 'him back for a tune-up?']
    msg = "".join(f'<text class="hw-mt" x="{BX + 13}" y="{BY + 24 + k * 17}">{t}</text>' for k, t in enumerate(lines))
    o += (f'<g class="hw-msg"><rect class="hw-bub" x="{BX}" y="{BY}" width="{BW}" height="{24 + 2 * 17 + 14}" rx="12"/>{msg}</g>'
          f'<g class="hw-bk"><rect class="hw-box" x="{BX}" y="{BY + 92}" width="{BW}" height="{RH}"/><rect class="hw-face hw-done" x="{BX}" y="{BY + 92}" width="{RH}" height="{RH}"/>'
          f'{_hic("check", BX + RH/2 - 9, BY + 92 + RH/2 - 9, 18, "hw-ic hw-done-ic")}<text class="hw-l hw-rl" x="{BX + RH + 12}" y="{BY + 92 + RH/2 + 4.5}">Tune-up booked</text></g>')
    return f'<svg viewBox="0 0 400 300">{o}</svg>'
_HIW_ART = [_hiw1(), _hiw2(), _hiw3()]
_ob_why = "".join(f'<li class="sg-pb hw-card hw-c{k + 1}"><div class="sg-pb-art oa-art hw-art" aria-hidden="true">{_HIW_ART[k % 3]}</div><div class="sg-pb-body"><h3>{_e(w["title"])}</h3>{f'<p class="sg-pb-text">{_e(w["text"])}</p>' if w.get("text") else ""}</div></li>' for k, w in enumerate(_obW["items"]))

# ---- Four plays (Sierra-style rows): copy + step rail on one side, a phone playing the real sequence on the other
_obP = _ob.get("plays")
_OBP_IC = {
  "text": '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  "call": '<svg viewBox="0 0 24 24"><path d="M6 3h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/></svg>',
  "mail": '<svg viewBox="0 0 24 24"><path d="M3 6h18v12H3z"/><path d="M3 6l9 7 9-7"/></svg>',
  "book": '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  "star": '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
}
_OBP_KIC = [  # eyebrow icons: estimate, tune-up, renewal, win-back
  '<svg viewBox="0 0 24 24"><path d="M6 3h9l3 3v15H6z"/><path d="M9 10h6M9 14h6M9 18h3"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M14.5 6.5a4 4 0 0 0 5 5l-8.5 8.5a2.1 2.1 0 0 1-3-3z"/><path d="M14.5 6.5L17 4l3 3-2.5 2.5"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>',
]
_OBP_RIC = {
  "Customer": '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
  "Job": '<svg viewBox="0 0 24 24"><path d="M14.5 6.5a4 4 0 0 0 5 5l-8.5 8.5a2.1 2.1 0 0 1-3-3z"/><path d="M14.5 6.5L17 4l3 3-2.5 2.5"/></svg>',
  "When": '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  "Review": '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
}
def _obp_rowic(k, v):  # booked-card row icons: the channel that booked it gets its own glyph
  if k in _OBP_RIC: return _OBP_RIC[k]
  lv = v.lower()
  return _OBP_IC["call" if "call" in lv else "text" if "text" in lv else "mail" if "mail" in lv else "book"]
def _obp_txt(t): return _e(t).replace("\n", "<br>")
def _ob_play(p, n):
  steps = "".join(
    (f'<li class="obp-gap" data-s="{k}"><span>{_e(lb)}</span></li>' if ic == "gap" else
     f'<li data-s="{k}"><i>{_OBP_IC[ic]}</i><span>{_e(lb)}</span></li>') for k, (ic, lb) in enumerate(p.get("steps", [])))  # no steps: no rail (Carey took the step icons off the outbound plays, Dec 9)
  th, call, post, book = [], "", "", ""
  for k, e in enumerate(p["events"]):
    a = f' data-e="{k}" data-s="{e["s"]}"'
    t = e["t"]
    if t in ("biz", "me"): th.append(f'<p class="obp-b obp-{t}"{a}>{_obp_txt(e["text"])}</p>')
    elif t == "gap": th.append(f'<p class="obp-g"{a}>{_e(e["text"])}</p>')
    elif t == "post": post = f'<div class="obp-post"{a} data-t="post"><div class="obp-post-l">{('<div class="obp-post-img"><img src="' + e["img"] + '" alt="" loading="lazy" decoding="async"></div>') if e.get("img") else ""}<span class="obp-post-k">Summit Ridge</span><b>{_e(e["head"])}</b><span>{_e(e["text"])}</span></div><div class="obp-post-r"><i class="obp-stamp"></i><i class="obp-pm"></i><em></em><em></em><em></em></div></div>'
    elif t == "book":
      rows = "".join(f'<li style="--i:{m}"><span><i>{_obp_rowic(kk, vv)}</i>{_e(kk)}</span><b>{_e(vv)}</b></li>' for m, (kk, vv) in enumerate(e.get("rows", [])))
      book = f'<div class="obp-book"{a} data-t="book"><div class="obp-bk-h"><i>{_OBP_IC[e.get("icon", "book")]}</i><span><b>{_e(e.get("head", "Job booked"))}</b>{_e(e["text"])}</span></div><ul class="obp-bk-rows">{rows}</ul></div>'
    elif t == "call":
      lines = "".join(f'<p class="obp-b obp-{w}" data-l="{m}">{_obp_txt(x)}</p>' for m, (w, x) in enumerate(e["lines"]))
      call = f'<div class="obp-call"{a} data-t="call"><div class="obp-call-id"><i>{_OBP_IC["call"]}</i><b>{_e(_obP["biz"])}</b><span>{_e(e["time"])}</span></div><div class="obp-call-th">{lines}</div></div>'
  return (f"""          <li class="obp-it" data-p="{n}">
            <button type="button" class="obp-tab" aria-controls="obpStage"><h3>{_e(p.get("tag", p["key"]))}</h3></button>
            <div class="obp-more"><div>
              <p class="obp-text">{_e(p["text"])}</p>
              {f'<ol class="obp-steps obp-row" role="list" aria-label="Sequence">{steps}</ol>' if steps else ""}
            </div></div>
            <i class="obp-prog" aria-hidden="true"></i>
          </li>
""", f"""        <div class="obp-set" data-p="{n}">
          {post}
          <div class="obp-ph"><div class="obp-scr">
            <div class="obp-bar"><b>9:41</b><span class="obp-sys"><svg viewBox="0 0 17 10.7"><rect x="0" y="6.7" width="3" height="4" rx="1"/><rect x="4.7" y="4.7" width="3" height="6" rx="1"/><rect x="9.3" y="2.3" width="3" height="8.4" rx="1"/><rect x="14" y="0" width="3" height="10.7" rx="1"/></svg><svg viewBox="0 0 15.3 11"><path d="M7.66 2.34c2.08 0 4.08.8 5.59 2.23.11.11.3.11.41 0l1.09-1.1a.3.3 0 0 0 0-.43A9.95 9.95 0 0 0 7.66 0C5.1 0 2.63.98.75 3.04a.3.3 0 0 0 0 .43l1.09 1.1c.11.11.3.11.41 0a8.06 8.06 0 0 1 5.41-2.23Zm0 3.53c1.14 0 2.24.43 3.08 1.2.11.11.3.1.41-.01l1.09-1.1a.3.3 0 0 0 0-.43 6.45 6.45 0 0 0-9.15 0 .3.3 0 0 0 0 .43l1.09 1.1c.11.11.3.12.41.01a4.53 4.53 0 0 1 3.07-1.2Zm2.13 2.4a.3.3 0 0 0-.01-.43 3.1 3.1 0 0 0-4.24 0 .3.3 0 0 0-.01.43l1.9 1.92c.12.12.31.12.43 0l1.93-1.92Z"/></svg><svg class="obp-bat" viewBox="0 0 24.3 11.3"><rect x=".5" y=".5" width="21" height="10.3" rx="2.7" fill="none" stroke="currentColor" opacity=".35"/><rect x="2" y="2" width="18" height="7.3" rx="1.3"/><path d="M23 3.7v4a2.2 2.2 0 0 0 0-4Z" opacity=".4"/></svg></span></div>
            <div class="obp-head"><i><img src="assets/outbound/sr-avatar.jpg" alt=""></i><b>{_e(_obP["biz"])}</b></div>
            <div class="obp-th">{"".join(th)}</div>
            {call}
          </div></div>
          {book}
        </div>
""")
# the four plays condensed into one section: a list of plays on the left (the active one opens to its steps),
# one stage on the right that plays the active play's sequence, then moves on to the next
_obp_parts = [_ob_play(p, n) for n, p in enumerate(_obP["items"])] if _obP else []
_ob_plays = (f"""    <section class="ob-plays" aria-labelledby="obPlays">
      <article class="obp obp-one">
        <div class="obp-left">
        <div class="sg-pb-head obp-hd"><h2 id="obPlays">{_e(_obP["title"])}</h2><p>{_e(_obP.get("sub", ""))}</p></div>
        <ol class="obp-list" role="list">
{"".join(c for c, _ in _obp_parts)}        </ol>
        </div>
        <div class="obp-stage" id="obpStage" aria-hidden="true">
{"".join(st for _, st in _obp_parts)}        </div>
      </article>
    </section>
""" if _obP else "")
_OB_PLAY = '<svg class="vid-pp" data-lt="play-pause" data-lt-toggle="morph-pause" data-lt-watch="data-state=playing" viewBox="0 0 16 16" aria-hidden="true"><path class="i-pause" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="i-play" d="M5 3l8 5-8 5z"/></svg>'
def _ob_media(s):  # the story's own YouTube film, muted and looping behind; the button plays it with sound. No film: its photo.
    if s.get("youtube"):
        y = s["youtube"]
        return f'''          <div class="ob-st-main ob-st-yt" data-yt="{y}"><img src="{s["img"]}" alt="" loading="lazy" decoding="async"><iframe src="https://www.youtube-nocookie.com/embed/{y}?autoplay=1&amp;mute=1&amp;loop=1&amp;playlist={y}&amp;controls=0&amp;rel=0&amp;modestbranding=1&amp;playsinline=1" title="{_e(s["name"])} customer story" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" loading="lazy" tabindex="-1"></iframe></div>
          <button type="button" class="ob-st-play" data-yt-play aria-label="Play the {_e(s["name"])} story with sound"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l8 5-8 5z" fill="currentColor"/></svg><span>Watch the story</span></button>'''
    if s.get("img"):
        return f'          <div class="ob-st-main"><img src="{s["img"]}" alt="{_e(s["name"])}" loading="lazy" decoding="async"></div>'
    return f'          <div class="ob-st-main cr-skel" role="img" aria-label="{_e(s["name"])} customer video to come"></div>'
_OB_QM = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" transform="rotate(180 128 128)" d="M116,72v88a48.05,48.05,0,0,1-48,48,8,8,0,0,1,0-16,32,32,0,0,0,32-32v-8H40a16,16,0,0,1-16-16V72A16,16,0,0,1,40,56h60A16,16,0,0,1,116,72ZM216,56H156a16,16,0,0,0-16,16v64a16,16,0,0,0,16,16h60v8a32,32,0,0,1-32,32,8,8,0,0,0,0,16,48.05,48.05,0,0,0,48-48V72A16,16,0,0,0,216,56Z"/></svg>'  # the customer stories' sharp slab quote mark (same as QMK)
def _ob_story(s, i):
    lh = f' style="--logo-h:{s["logo_h"]}px"' if s.get("logo_h") else ""  # per-story logo height (a round mark needs more than a wordmark)
    logo = f'<img class="ob-st-logo" src="{s["logo"]}" alt="{_e(s["name"])}"{lh} loading="lazy">' if s["logo"] else f'<span class="ob-st-logo cr-skel" role="img" aria-label="{_e(s["name"])} logo to come"></span>'
    q = f'<blockquote class="ob-st-q"><span class="st-qmark ob-st-qm">{_OB_QM}</span><p>“{_e(s["quote"])}”</p><footer><b>{_e(s["by"])}</b> {_e(s["role"])}</footer></blockquote>' if s.get("quote") else ""
    return f"""      <section class="cr-panel ob-st{" cr-flip" if i % 2 else ""}" aria-labelledby="obSt{i}">
        <div class="cr-panel-img ob-st-media">
{_ob_media(s)}
        </div>
        <div class="cr-panel-copy ob-st-copy">
          {logo}
          <h3 class="ob-st-title" id="obSt{i}">{_e(s["title"])}</h3>
          <p class="ob-st-stat"><b>{_e(s["stat"])}</b>{f'<span>{_e(s["stat_label"])}</span>' if s.get("stat_label") else ""}</p>
          {q}
          <a class="sg-xlink ob-st-link" href="{s["href"]}">Read the case study {_ARR}</a>
        </div>
      </section>
"""
_obsp = _obR["split"]
_ob_close = cta.replace('<section class="cta"', '<section class="cta" id="talk"', 1).replace("<h2>Never Miss a Moment</h2>", f'<h2>{_e(_ob["close"]["title"]).replace(chr(10), "<br>")}</h2>')
_obhead = head.replace("</head>", '  <link rel="stylesheet" href="careers.css?v={V}" />\n  <link rel="stylesheet" href="segments.css?v={V}" />\n  <link rel="stylesheet" href="demo-modal.css?v={V}.2" />\n  <link rel="stylesheet" href="outbound.css?v={V}" />\n</head>')
_obhead = re.sub(r'<meta name="description" content="[^"]*"', f'<meta name="description" content="{_e(_ob["meta"])}"', _obhead)
_obhead = re.sub(r'<meta property="og:title" content="[^"]*"', f'<meta property="og:title" content="{_e(_ob["seo_title"])} | Avoca"', _obhead)
_obhead = re.sub(r'<meta property="og:description" content="[^"]*"', f'<meta property="og:description" content="{_e(_ob["meta"])}"', _obhead)
_obtop = top.replace('<body class="cms">', '<body class="cms cr-body sg-body ob-body">').replace("https://www.avoca.ai/outbound", "outbound.html")
# "What the data shows": two stat cards (white, navy hard shadow), under Why it works
_ob_data = f"""    <section class="ob-data" aria-labelledby="obData">
      <div class="sg-pb-head"><h2 id="obData">{_e(_obR["title"])}</h2></div>
      <div class="ob-data-grid">
        <div class="ob-stat"><p class="ob-stat-k">{_e(_obR["big"]["eyebrow"])}</p><p class="ob-stat-n">{_e(_obR["big"]["num"])}</p><h3>{_e(_obR["big"]["label"])}</h3><p class="ob-stat-src">{_e(_obR["big"]["src"])}</p></div>
        <div class="ob-stat is-brand"><p class="ob-stat-k">{_e(_obsp["eyebrow"])}</p><p class="ob-stat-n">{_obsp["of"]} of {_obsp["total"]}</p><h3>{_e(_obsp["label"])}</h3><p class="ob-stat-src">{_e(_obsp["src"])}</p></div>
      </div>
    </section>
"""
_OB_DATA = False  # "What the data shows" cards hidden for now (Esteban, Dec 7); flip to True to bring them back
_OB_ROI = False  # ROI section hidden for now (Esteban, Dec 7); flip to True to bring it back
_ob_roi = f"""    <section class="ob-roi" aria-labelledby="obRoi">
      <div class="ob-roi-head"><h2 class="ob-h2" id="obRoi">{_e(_obR["title"])}</h2></div>
      <div class="ob-roi-big">
        <p class="ob-roi-num" data-count="{_e(_obR["big"]["num"])}">{_e(_obR["big"]["num"])}</p>
        <div class="ob-roi-cap"><h3>{_e(_obR["big"]["label"])}</h3><p class="ob-src">{_e(_obR["big"]["src"])}</p></div>
      </div>
      <div class="ob-roi-split">
        <div class="ob-roi-copy">
          <p class="ob-roi-eyebrow">{_e(_obsp["eyebrow"])}</p>
          <p class="ob-roi-of"><b data-count="{_obsp["of"]}">{_obsp["of"]}</b> <span>of {_obsp["total"]}</span></p>
          <h3>{_e(_obsp["label"])}</h3>
          <p class="ob-src">{_e(_obsp["src"])}</p>
          <ul class="ob-key" aria-hidden="true"><li><i class="is-call"></i>Booked by the AI call, never replied to the text</li><li><i></i>Replied to the text</li></ul>
        </div>
        <div class="ob-field" id="obField" data-of="{_obsp["of"]}" data-total="{_obsp["total"]}" role="img" aria-label="{_obsp["of"]} of {_obsp["total"]} squares lit"></div>
      </div>
      <div class="ob-demo" aria-label="Outbound demo">
        <div class="ob-demo-frame cr-skel" role="img" aria-label="Outbound demo from the collateral library, to come"><span class="ob-film-tag">Outbound demo · collateral library</span></div>
      </div>
    </section>
"""
outbound = _obhead.replace("{TITLE}", f'{_e(_ob["seo_title"])} | Avoca') + "\n" + _obtop + f"""
  <main class="cr-page sg-page ob-page">
    <div class="bp ob-bp"><div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
    <section class="ob-hero" aria-labelledby="obTitle">
      <div class="ob-hero-in">
        <div class="ob-hero-main"><p class="sg-eyebrow ob-eyebrow">{_e(_obH["eyebrow"])}</p>
        <h1 class="ob-title" id="obTitle"><span>{_e(_obH["title"][0])}</span> <span class="ob-t2">{_e(_obH["title"][1])}</span></h1></div>
        <div class="ob-hero-side"><p>{_e(_obH["sub"])}</p><div class="sg-ctas">{_sgbtn(_obH["cta"]["label"], _obH["cta"]["href"], block=True)}{_sgbtn(_obH["cta2"]["label"], _obH["cta2"]["href"], "cream", block=True)}</div></div>
      </div>
    </section>
    <section class="ob-film" aria-label="{_e(_ob["film"]["label"])}">
      <div class="ob-film-frame" role="img" aria-label="{_e(_ob["film"]["label"])}{"" if _ob["film"].get("anim") else " to come"}">{f'<video class="ob-film-bg" src="{_ob["film"]["video"]}" poster="{_ob["film"].get("poster", _ob["film"]["bg"])}" autoplay muted loop playsinline aria-hidden="true"></video>' if _ob["film"].get("video") else f'<img class="ob-film-bg" src="{_ob["film"]["bg"]}" alt="" loading="eager" decoding="async">'}{f'<iframe class="ob-film-anim" data-src="{_ob["film"]["anim"]}" title="Avoca outbound campaign animation" aria-hidden="true" tabindex="-1"></iframe>' if _ob["film"].get("anim") else ""}</div>
    </section>
    </div>
{_v3_logos()}    <section class="ob-why" aria-labelledby="obWhy">
      <div class="sg-pb-head"><h2 id="obWhy">{_e(_obW["title"])}</h2>{f'<p>{_e(_obW["sub"])}</p>' if _obW.get("sub") else ""}</div>
      <ul class="sg-pb-grid ob-why-grid" role="list">{_ob_why}</ul>
    </section>
{_ob_data if _OB_DATA else ""}{_ob_plays}{_ob_roi if _OB_ROI else ""}    <section class="ob-stories" aria-labelledby="obStories">
      <h2 class="sg-sr" id="obStories">{_e(_obS["title"])}</h2>
      <div class="cr-stack ob-stack">
{"".join(_ob_story(s, i) for i, s in enumerate(_obS["items"]))}      </div>
    </section>
  </main>
{_ob_close}
{footer}
  <script src="btn.js?v=25"></script>
  <script src="nav.js?v=1794969015"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js"></script>
  <script src="lottie-icons.js?v={{V}}"></script>
  <script src="careers.js?v={{V}}"></script>
  <script src="outbound.js?v={{V}}"></script>
  <script src="free-email-domains.js?v=1" defer></script>
  <script src="cta-form.js?v=19"></script>
  <script src="sky.js?v=1"></script>
  <script src="stripes.js"></script>
  <script src="footer-mark.js?v=7"></script>
  <script src="mobile.js?v=55"></script>
</body>
</html>
"""
open("outbound.html", "w").write(outbound.replace("{V}", V))
print("built outbound.html")

# ---------------- Product pages (AI CSR, Simple Scheduler, Web Chat, Speed to Lead, Google LSA, Coach, Analytics): the outbound
# template with each product's own hero animation (assets/<slug>/hero/anim.html, from the Dec 7 product hero sources), why-cards,
# a features accordion (one stage per feature: a skeleton until its section animation is built) and two customer stories.
# Copy: data/products.json. Product links in the nav and footer point at these pages; outbound.html's too.
_PR = _json.load(open("data/products.json"))
_PR_LINKS = {"https://www.avoca.ai/" + p["slug"]: p["slug"] + ".html" for p in _PR["pages"]}
_PR_LINKS["https://www.avoca.ai/outbound"] = "outbound.html"
def _pr_links(s):
    for a, b in _PR_LINKS.items(): s = s.replace(f'href="{a}"', f'href="{b}"')
    return s
_CS_BY = {c["slug"]: c for c in _cs}
def _pr_story(key):
    # a story key is the case study's slug, or its own key with "case" naming the case study (one customer, a product-specific story)
    x = _PR["stories"][key]
    slug = x.get("case", key)
    c = _CS_BY.get(slug)  # None for a case study that's only on avoca.ai: the story then carries its own logo, img and href
    return {"logo": x.get("logo") or c["logo"], "name": x["name"], "title": x.get("headline") or c.get("caseStudyTitle") or c["title"], "stat": x["stat"], "stat_label": x.get("stat_label", ""),
            "quote": x.get("quote", ""), "by": x.get("by", ""), "role": x.get("role", ""), "href": x.get("href") or f"/customers/{slug}", "img": x.get("img") or _cimg(c), "logo_h": x.get("logo_h")}
_DEMO_IC = None
def _demo_ic(n):
    global _DEMO_IC
    if _DEMO_IC is None:
        t = open("assets/demo/kit/icons.js").read()
        _DEMO_IC = _json.loads(t[t.index("{"):t.rindex("}") + 1])
    return f'<svg viewBox="0 0 256 256" aria-hidden="true"><path d="{_DEMO_IC.get(n, "")}"/></svg>'
def _pr_demo(F, slug):
    # a demo module (assets/demo/<name>/, from the demo-modules kit): the play list stays native here, the module's
    # animated panel plays in the stage (?stage mode) and follows the list by postMessage
    def steps(f):
        o, k = [], 0
        for st in f.get("steps", []):
            if st[0] == "gap": o.append(f'<li class="obp-gap" data-s="{k}"><span>{_e(st[1])}</span></li>')
            else: o.append(f'<li data-s="{k}"><i>{_demo_ic(st[0])}</i><span>{_e(st[1])}</span></li>'); k += 1
        return "".join(o)
    items = "".join(f"""          <li class="obp-it" data-p="{n}" data-dur="{f['dur']}"{(' data-audio="' + f['audio']['src'] + '" data-off="' + str(f['audio']['off']) + '"') if f.get('audio') else ''}>
            <button type="button" class="obp-tab" aria-controls="{slug}Stage"><h3>{_e(f["title"])}</h3></button>
            <div class="obp-more"><div>
              <p class="obp-text">{_e(f["text"])}</p>
{('              <ol class="obp-steps obp-row obp-steps-f" role="list" aria-label="Steps">' + steps(f) + '</ol>' + chr(10)) if f.get("steps") else ""}            </div></div>
            <i class="obp-prog" aria-hidden="true"></i>
          </li>
""" for n, f in enumerate(F["items"]))
    snd = ('<button type="button" class="obp-snd" aria-pressed="false">' + _demo_ic("SpeakerX").replace("<svg", '<svg class="obp-snd-x"') + _demo_ic("SpeakerHigh").replace("<svg", '<svg class="obp-snd-on"') + '<span>Play with sound</span></button>') if any(f.get("audio") for f in F["items"]) else ""
    return f"""    <section class="ob-plays" aria-labelledby="{slug}Feat">
      <article class="obp obp-one obp-feat obp-demo" data-demo="{F['demo']}">
        <div class="obp-left">
        <div class="sg-pb-head obp-hd"><h2 id="{slug}Feat">{_e(F["title"])}</h2><p>{_e(F.get("sub", ""))}</p></div>
        <ol class="obp-list" role="list">
{items}        </ol>
        </div>
        <div class="obp-stage" id="{slug}Stage">
          <iframe src="assets/demo/{F['demo']}/{F.get('demo_page', 'index.html')}?stage&amp;v={V}" title="{_e(F["title"])}: product demo" loading="lazy" tabindex="-1" aria-hidden="true"></iframe>
          {snd}
        </div>
      </article>
    </section>
"""
def _pr_vs(F, slug):  # AI CSR "Built for the hard calls" / Web Chat "A chatbot that actually books the job": three columns side by side (what the customer asks, what the average AI CSR or chatbot answers, what Avoca answers), then how it ends; shown finished, all rows at once (Carey: "too animated", Dec 9); "play": true in the vs data brings back pr-vs.js row by row
    VS = F["vs"]
    n = len(VS["rows"])
    ok = '<svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
    no = '<svg viewBox="0 0 16 16"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
    def logo(f):  # the nav's mark + wordmark, inline so it takes the panel's navy
        return re.sub(r'^<svg[^>]*viewBox="([^"]+)"[^>]*>', r'<svg viewBox="\1" aria-hidden="true">', open(f).read().strip()).replace('fill="white"', 'fill="currentColor"').replace('fill="#0D204F"', 'fill="currentColor"').replace('fill="#0d204f"', 'fill="currentColor"')
    us = f'<span class="vs-logo" role="img" aria-label="{_e(VS["us"])}">{logo("assets/logo-navy.svg")}{logo("assets/logo-wordmark.svg")}</span>'
    # --r = row on desktop (one row per line of the call); --rm = row on phones (Dana's line on its own row, both answers under it)
    def sched(w):  # Web Chat: a Simple Scheduler slot picker inside Avoca's answer; the "pick" slot gets tapped
        if not w: return ""
        return ('<span class="vs-slots">' + "".join(f'<b class="vs-slot{" is-pick" if j == w.get("pick", 0) else ""}">{ok if j == w.get("pick", 0) else ""}{_e(t)}</b>'
                                                     for j, t in enumerate(w["slots"])) + '</span>')
    def ans(c, r, i, good, text, w=None):
        return (f'<p class="vs-ans vs-c{c}" data-r="{i}" data-ok="{1 if good else 0}" style="--r:{i + 2};--rm:{2 * i + 3}">'
                f'<i class="vs-ic" aria-hidden="true">{ok if good else no}</i><span>\u201c{_e(text)}\u201d{sched(w)}</span></p>')
    rows = "".join(f'<p class="vs-ask vs-c1" data-r="{i}" style="--r:{i + 2};--rm:{2 * i + 2}"><span>\u201c{_e(r[0])}\u201d</span></p>'
                   + ans(2, r, i, r[2], r[1]) + ans(3, r, i, True, r[3], r[4] if len(r) > 4 else None) for i, r in enumerate(VS["rows"]))
    E = VS["end"]
    sub = "<br>".join(_e(s) for s in F.get("sub", "").split("\n"))  # a line break in the sub starts a new line
    return f"""    <section class="ob-why vs-sec" aria-labelledby="{slug}Feat">
      <div class="sg-pb-head"><h2 id="{slug}Feat">{_e(F["title"])}</h2><p>{sub}</p></div>
      <div class="vs" data-vs>
        <i class="vs-bg vs-c2" aria-hidden="true" style="grid-row:1/span {n + 2}"></i><i class="vs-bg vs-c3" aria-hidden="true" style="grid-row:1/span {n + 2}"></i>
        <h3 class="vs-hd vs-c1" style="--r:1;--rm:1">{_e(VS.get("ask", ""))}</h3><h3 class="vs-hd vs-c2" style="--r:1;--rm:1">{_e(VS["them"])}</h3><h3 class="vs-hd vs-c3" style="--r:1;--rm:1">{us}</h3>
        {rows}
        <p class="vs-end vs-end-l vs-c1" style="--r:{n + 2};--rm:{2 * n + 2}">{_e(E["label"])}</p><p class="vs-end vs-end-t vs-c2" style="--r:{n + 2};--rm:{2 * n + 3}">{_e(E["them"])}</p><p class="vs-end vs-end-t vs-c3" style="--r:{n + 2};--rm:{2 * n + 3}">{_e(E["us"])}</p>
      </div>
    </section>
"""
_G_LOGO = ('<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>'
           '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>'
           '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>'
           '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>')
def _pr_gband(G):
    # Simple Scheduler: a small navy banner under the feature list about booking from Google (Avoca is a Google LSA
    # booking partner): copy on the left, a Local Services ad mock on the right; the Book button gets tapped and a
    # "You're booked" card pops up (CSS loop, still under reduced motion). Per Carey, Dec 9.
    # (Dec 15) only the listing with Book online shows (Carey: "simplify this a bit maybe just show one listing").
    star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>'
    gg = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#188038"/><path d="M7 12.4l3.2 3.2L17.2 8.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    ic = {"cal": '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
          "call": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="currentColor"/></svg>',
          "msg": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8l-4 3.5V5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
          "srch": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
          "ok": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4 4 9-9.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
    def ad(a):
        # (Dec 16) Carey: like a real Google result: three round icon buttons with a label under each (Call, Book, Request quote);
        # the tap still lands on Book, so the booked card pops up as before
        quote = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9.5 12h6M9.5 16h6M9.5 8h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        btns = (f'<span class="gb-act"><i>{ic["call"]}</i><span>Call</span></span>'
                + (f'<span class="gb-act gb-book"><i>{ic["cal"]}</i><span>Book</span></span>' if a.get("book") else "")
                + f'<span class="gb-act"><i>{quote}</i><span>Request quote</span></span>')
        return (f'<li class="gb-ad{" gb-ad-us" if a.get("book") else ""}"><b class="gb-name">{_e(a["name"])}</b>'
                f'<span class="gb-rate">{_e(a["rating"])} <span class="gb-stars">{star * 5}</span> ({_e(a["reviews"])})</span>'
                f'<span class="gb-gg">{gg}Google Guaranteed</span><span class="gb-meta">{_e(a["meta"])}</span><span class="gb-meta">{_e(a["hours"])}</span>'
                f'<span class="gb-btns gb-acts">{btns}</span></li>')
    B = G["booked"]
    # with "pick": a played flow instead of the CSS loop. A cursor taps Book online, a time picker opens, it taps a slot
    # (turns blue), then the picker becomes the booked card. Driven by outbound.js (.gb-flow); reduced motion shows the booked card.
    K = G.get("pick")
    # (Dec 15) Carey: make it clear this is Avoca Simple Scheduler: a brand row on the picker and the booked card
    brand = '<span class="gb-brand"><svg viewBox="0 0 29.9441 29.798" fill="none" aria-hidden="true"><g><g><path d="M15.6431 7.27325L15.4478 7.25825C11.3215 7.07296 7.21524 6.38192 3.24416 5.20512C4.7064 6.86265 8.86277 11.7752 11.1763 16.6376L11.2314 16.7528C12.9891 20.2081 14.3562 23.8587 15.2676 27.6445C16.1539 25.0855 18.167 19.7874 20.9012 15.7913L21.0113 15.6261C23.1696 12.2309 25.7286 9.09104 28.653 6.30177C25.9639 6.80253 20.4255 7.65884 15.6482 7.27325H15.6431Z" fill="#0d204f"/><path d="M20.9811 17.9847C18.8479 21.5502 17.2554 25.7166 16.4492 28.0551L16.1487 28.9215C16.5594 29.8078 17.7262 30.1033 18.4973 29.4273C20.0697 28.0602 21.6371 26.6931 23.2095 25.321C23.6452 24.9404 23.8255 24.3495 23.6752 23.7936C23.0443 21.445 22.4133 19.0964 21.7824 16.7478L20.9861 17.9998L20.9761 17.9847H20.9811Z" fill="#0d204f"/><path d="M1.33121 4.9248C0.499935 5.02495 -0.146042 5.81617 0.0292266 6.71254C0.42984 8.75567 0.83043 10.8038 1.22604 12.8469C1.3362 13.4128 1.76188 13.8685 2.31773 14.0137C4.67634 14.6447 7.03994 15.2757 9.39855 15.9066C7.04495 11.545 3.43443 7.30845 2.30771 6.02649L1.33121 4.91982V4.9248Z" fill="#0d204f"/><path d="M17.591 6.11172C21.6823 6.18183 26.0189 5.5158 28.4176 5.07012L29.5894 4.85479C30.2604 4.05858 29.9449 2.81166 28.9334 2.46613C26.9654 1.79009 24.9923 1.11406 23.0243 0.43803C22.4785 0.252747 21.8726 0.392947 21.467 0.798567C19.7243 2.54624 17.9766 4.28892 16.2339 6.0366L17.606 6.09669L17.596 6.11671L17.591 6.11172Z" fill="#0d204f"/></g></g></svg>Avoca Simple Scheduler</span>' if K else ""
    pick = (f'          <div class="gb-pick" aria-hidden="true">{brand}<b>{_e(K["title"])}</b><span class="gb-day">{_e(K["day"])}</span><span class="gb-slots">'
            + "".join(f'<span class="gb-slot{" is-full" if i in K.get("full", []) else ""}{" is-pick" if i == K["choose"] else ""}">{_e(x)}</span>' for i, x in enumerate(K["slots"]))
            + '</span></div>\n          <svg class="gb-cur" viewBox="0 0 30 30" aria-hidden="true"><path d="M5 3 L5 24.5 L10.2 19.6 L13.6 27.4 L17.4 25.8 L14.1 18.2 L21.2 18.2 Z"/></svg>\n') if K else ""
    return f"""    <section class="pr-gb{" gb-flow" if K else ""}" aria-labelledby="prGoogle">
      <div class="pr-gb-in">
        <div class="pr-gb-copy">
          <p class="pr-gb-badge">{_G_LOGO}<span>{_e(G["badge"])}</span></p>
          <h2 id="prGoogle">{_e(G["title"])}</h2>
          <p class="pr-gb-text">{_e(G["text"])}</p>
          <a class="pr-gb-link" href="{_e(G["link"]["href"])}">{_e(G["link"]["label"])}<svg data-lt="arrow-right" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4L12.5 8l-4 4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></a>
        </div>
        <div class="pr-gb-art" role="img" aria-label="A Google Local Services ad with a Book online button. Tapping it and picking a time books the job and adds it to ServiceTitan.">
          <div class="gb-serp gb-solo" aria-hidden="true">
            <div class="gb-search">{_G_LOGO}<span>{_e(G["query"])}</span>{ic["srch"]}</div>
            <p class="gb-spon">Sponsored</p>
            <ul class="gb-ads">{"".join(ad(a) for a in ([a for a in G["ads"] if a.get("book")] or G["ads"])[:1])}</ul>
          </div>
{pick}          <div class="gb-done" aria-hidden="true">{brand}<i>{ic["ok"]}</i><div><b>{_e(B[0])}</b><span>{_e(B[1])}</span><em>{ic["ok"]}{_e(B[2])}</em></div></div>
        </div>
      </div>
    </section>
"""
def _pr_track(T):
    # Direct Mail: "Track every piece to revenue" in its own navy band under the feature list. Carey (Dec 9) wanted the
    # campaign analytics "way simpler" and "more visual": one revenue number, jobs booked, and a stacked chart of revenue
    # building up after the mailer lands (from the card vs matched by address). pr-track.js draws the chart in on view and
    # pops a new booked job's revenue at the end of the line every few seconds.
    import math
    money = lambda v: f"${v:,}"
    (l1, r1), (l2, r2) = T["layers"]
    days, W, H, top = T["marks"][-1][1], 600, 200, 14
    # cumulative revenue per day: card bookings land right after delivery, address matches trail them by about a week
    curve = lambda d, c, w: 1 / (1 + math.exp(-(d - c) / w))
    norm = lambda c, w: [(curve(d, c, w) - curve(0, c, w)) / (curve(days, c, w) - curve(0, c, w)) for d in range(days + 1)]
    c1, c2 = norm(10, 2.4), norm(16, 3.4)
    tot = r1 + r2
    y = lambda v: H - (H - top) * v / tot
    x = lambda d: W * d / days
    lo = [(x(d), y(r1 * c1[d])) for d in range(days + 1)]
    hi = [(x(d), y(r1 * c1[d] + r2 * c2[d])) for d in range(days + 1)]
    pts = lambda P: " ".join(f"{a:.1f},{b:.1f}" for a, b in P)
    area1 = f"M0,{H} L{pts(lo)} L{W},{H} Z"
    area2 = f"M{pts(hi)} L{pts(lo[::-1])} Z"
    grid = "".join(f'<line x1="0" x2="{W}" y1="{H - (H - top) * g / 4:.1f}" y2="{H - (H - top) * g / 4:.1f}"/>' for g in (1, 2, 3))
    vmark = "".join(f'<line class="tk-vm" x1="{x(dd):.1f}" x2="{x(dd):.1f}" y1="0" y2="{H}"/>' for _, dd in T["marks"][1:-1])
    marks = "".join(f'<span style="left:{100 * dd / days:.2f}%">{_e(m)}</span>' for m, dd in (T["marks"][0], T["marks"][-1]))
    # in-between marks (Delivered) label their dashed line at the top of the plot, where the curve is still low
    vlab = "".join(f'<span class="tk-vl" style="left:{100 * dd / days:.2f}%">{_e(m)}</span>' for m, dd in T["marks"][1:-1])
    return f"""    <section class="pr-gb pr-tk" aria-labelledby="prTrack">
      <div class="pr-gb-in">
        <div class="pr-gb-copy">
          <h2 id="prTrack">{_e(T["title"])}</h2>
          <p class="pr-gb-text">{_e(T["text"])}</p>
        </div>
        <div class="pr-gb-art" role="img" aria-label="The direct mail campaign dashboard: {money(tot)} in revenue and {T["jobs"]} jobs booked in 30 days, charted as revenue building up after the mailer is delivered, from calls and scans of the card and from jobs matched by address.">
          <div class="tk-dash" aria-hidden="true" data-live="{_e(_json.dumps(T.get("live", [])))}">
            <div class="tk-top"><b>{_e(T["campaign"])}</b><span class="tk-chip">{_e(T["range"])}</span></div>
            <div class="tk-kpis">
              <div class="tk-kpi"><span>Revenue</span><b data-n="rev">{money(tot)}</b></div>
              <div class="tk-kpi"><span>Jobs booked</span><b data-n="jobs">{T["jobs"]}</b></div>
            </div>
            <div class="tk-chart">
              <div class="tk-plot">
                <svg viewBox="0 0 {W} {H}" preserveAspectRatio="none"><g class="tk-grid">{grid}{vmark}</g><path class="tk-a1" d="{area1}"/><path class="tk-a2" d="{area2}"/><polyline class="tk-l1" points="{pts(lo)}"/><polyline class="tk-l2" points="{pts(hi)}"/></svg>
                {vlab}<i class="tk-end" style="top:{100 * top / H:.2f}%"></i><em class="tk-pop"></em>
              </div>
              <div class="tk-x">{marks}</div>
            </div>
            <ul class="tk-leg"><li><i class="tk-sw1"></i>{_e(l1)}</li><li><i class="tk-sw2"></i>{_e(l2)}</li></ul>
          </div>
        </div>
      </div>
    </section>
"""
def _pr_proof(X):
    # Speed to Lead "Our data backs it up": three claims from Carey's STL data slide (Speed / Omni-channel / Multi-touch).
    # Dec 10 (Esteban): the partners page's results row instead of the navy band: numbers roll up on scroll (outbound.js),
    # a small header and the one-line description under each, divider lines on the parchment
    items = "".join(f'<li><b>{_e(c["big"])}</b><span>{_e(c.get("head", ""))}</span><em>{_e(c["text"])}</em></li>' for c in X["items"])
    return f"""    <section class="pr-nums" aria-labelledby="prProof">
      <h2 class="sg-h2" id="prProof">{_e(X["title"])}</h2>
      <ul class="sg-num-list pt-nums" aria-label="{_e(X["title"])}">{items}</ul>
    </section>
"""
def _pr_route(R):
    # Human in the Loop "Each call goes where it books best": a navy band (the Simple Scheduler banner's layout). Copy on the
    # left; on the right calls come in one at a time and drop into the AI lane or the Avoca CSRs lane, each row then shows
    # Booked (pr-route.js; all rows shown under reduced motion). Shares from our published HITL blog post (80-85% AI,
    # the harder 15-20% to CSRs). Carey, Slack 2026-12-09: "show something around maximizing booking rates by sending the
    # right calls to humans and right to AI". Under the lanes an "Overall booking rate" bar fills with each booking (AI blue, CSRs
    # sky): the AI's share stops at the "AI alone" tick and the CSRs' bookings take it past it. Widths are illustrative, no
    # figures shown. Carey, Slack 2026-12-10: "more of a visual on how to maximize overall booking rate by sending the right calls
    # to the right person".
    ok = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4 4 9-9.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    ph = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="currentColor"/></svg>'
    # each call's icon is a Phosphor (bold) icon matching what the call is about (assets/icons/ph); phone if none is set
    _phi = lambda n: open(f"assets/icons/ph/{n}.svg").read().replace("<svg ", '<svg aria-hidden="true" ', 1) if _os.path.exists(f"assets/icons/ph/{n}.svg") else ph  # an unknown icon falls back to the phone
    calls = "".join(f'<span class="rt-call" data-i="{i}" data-lane="{c[1]}">{_phi(c[2]) if len(c) > 2 else ph}{_e(c[0])}</span>' for i, c in enumerate(R["calls"]))
    def lane(L):
        rows = "".join(f'<li class="rt-row" data-i="{i}"><span>{_e(c[0])}</span><em>{ok}Booked</em></li>' for i, c in enumerate(R["calls"]) if c[1] == L["key"])
        return (f'<div class="rt-lane" data-lane="{L["key"]}"><div class="rt-lh"><i class="rt-av rt-av-{L["key"]}"><img src="{L["img"]}" alt=""></i>'
                f'<div><b>{_e(L["name"])}</b><span>{_e(L["share"])}</span></div></div><ul class="rt-rows">{rows}</ul></div>')
    M = R.get("meter")
    meter = (f'            <div class="rt-mt" data-aw="{M["ai_w"]}" data-cw="{M["csr_w"]}" style="--aw: {M["ai_w"]}%; --cw: {M["csr_w"]}%"><span class="rt-mtl">{_e(M["title"])}</span>'
             f'<div class="rt-tr"><div class="rt-bar"><i class="rt-sg rt-sg-ai"></i><i class="rt-sg rt-sg-csr"></i></div><i class="rt-tk"></i></div>'
             f'<div class="rt-ml"><span class="rt-ml-ai">{_e(M["ai"])}</span><span class="rt-ml-csr">{_e(M["csr"])}</span></div></div>\n') if M else ""
    return f"""    <section class="pr-gb pr-rt" aria-labelledby="prRoute">
      <div class="pr-gb-in">
        <div class="pr-gb-copy">
          <h2 id="prRoute">{_e(R["title"])}</h2>
          <p class="pr-gb-text">{_e(R["text"])}</p>
        </div>
        <div class="pr-gb-art" role="img" aria-label="{_e(R["label"])}">
          <div class="rt-box" aria-hidden="true">
            <div class="rt-in"><span class="rt-inl">Incoming call</span><div class="rt-calls">{calls}</div></div>
            <div class="rt-lanes">{"".join(lane(L) for L in R["lanes"])}</div>
{meter}          </div>
        </div>
      </div>
    </section>
"""
def _pr_feat(F, slug):
    if F.get("vs"): return _pr_vs(F, slug)
    if F.get("demo"): return _pr_demo(F, slug)
    items = "".join(f"""          <li class="obp-it" data-p="{n}">
            <button type="button" class="obp-tab" aria-controls="{slug}Stage"><h3>{_e(f["title"])}</h3></button>
            <div class="obp-more"><div>
              <p class="obp-text">{_e(f["text"])}</p>
            </div></div>
            <i class="obp-prog" aria-hidden="true"></i>
          </li>
""" for n, f in enumerate(F["items"]))
    sets = "".join(f'        <div class="obp-set" data-p="{n}"><div class="obf-skel cr-skel" role="img" aria-label="{_e(f["title"])} animation, to come"></div></div>\n' for n, f in enumerate(F["items"]))
    return f"""    <section class="ob-plays" aria-labelledby="{slug}Feat">
      <article class="obp obp-one obp-feat">
        <div class="obp-left">
        <div class="sg-pb-head obp-hd"><h2 id="{slug}Feat">{_e(F["title"])}</h2><p>{_e(F.get("sub", ""))}</p></div>
        <ol class="obp-list" role="list">
{items}        </ol>
        </div>
        <div class="obp-stage" id="{slug}Stage" aria-hidden="true">
{sets}        </div>
      </article>
    </section>
"""
# ---------------- product "How it works" hover animations: the outbound cards' system (hw-* look, light-blue fill + blue icons on
# hover, waterfall timing via --d/--t) applied to every product page. Each card is drawn at rest; hover plays it once and holds.
def _st(d=None, t=None, **kw):
    v = [f"--d:{d:.2f}s"] if d is not None else []
    if t is not None: v.append(f"--hxt:{t:.2f}s")
    v += [f"--{k}:{x}" for k, x in kw.items()]
    return f' style="{";".join(v)}"' if v else ""
def _tw(s, fs=12.5): return len(s) * fs * .56
def _hx_tile(x, y, s, ic, d, rd=False, isz=None):
    isz = isz or s * .44
    return (f'<rect class="hw-face hx-lit{" hx-rd" if rd else ""}"{_st(d, r=f"{s/2}px")} x="{x - s/2}" y="{y - s/2}" width="{s}" height="{s}"/>'
            f'<g{_st(d)} class="hx-icg">{_hic(ic, x - isz/2, y - isz/2, isz, "hw-ic hx-ic")}</g>')
def _hx_row(x, y, w, h, ic, label, d, right="", right_in=True, rcls="hw-ct"):
    o = (f'<rect class="hw-box" x="{x}" y="{y - h/2}" width="{w}" height="{h}"/>' + _hx_tile(x + h/2, y, h, ic, d, isz=h * .48)
         + f'<text class="hw-l hw-rl" x="{x + h + 12}" y="{y + 4.5}">{label}</text>')
    if right: o += f'<g class="{"hx-in hx-inx" if right_in else ""}"{_st(d + .1)}><text class="{rcls}" x="{x + w - 12}" y="{y + 4.5}" text-anchor="end">{right}</text></g>'
    return o
def _hx_chip(cx, y, text, d, solid=True, cls="hx-in"):
    w = _tw(text, 12) + 26
    return (f'<g class="{cls}{" hx-pop" if cls == "hx-in" else ""}"{_st(d)}><rect class="{"hx-chip" if solid else "hx-chip2"}" x="{cx - w/2}" y="{y - 14}" width="{w}" height="28"/>'
            f'<text class="{"hx-chipt" if solid else "hx-chipt2"}" x="{cx}" y="{y + 4.2}" text-anchor="middle">{text}</text></g>')
def _hx_mark(cx, cy, sz, d):
    k = sz / 117
    return f'<g class="hx-mk"{_st(d)}><g transform="translate({cx - 58.5 * k:.2f} {cy - 57.5 * k:.2f}) scale({k:.4f})">{_AV_SPIN}</g></g>'
def _hx_svg(o): return f'<svg viewBox="0 0 400 300">{o}</svg>'

def hx_fan(srcs, chip):  # lead sources (left) flow into Avoca (right); sources light top to bottom, lines land together
    n = len(srcs); ys = [150 + (i - (n - 1) / 2) * 52 for i in range(n)]; HX, HY, HS = 304, 150, 76
    o = "".join(f'<path class="hw-rail" d="M190 {y}H236V{HY}H{HX - HS/2}"/>' for y in ys)
    for i, ((ic, lb), y) in enumerate(zip(srcs, ys)):
        d = .1 + i * .12
        o += _hx_row(40, y, 150, 38, ic, lb, d) + f'<path class="hw-draw"{_st(d + .15, 1.05 - d)} pathLength="1" d="M190 {y}H236V{HY}H{HX - HS/2}"/>'
    o += (f'<rect class="hw-face hx-lit"{_st(1.05)} x="{HX - HS/2}" y="{HY - HS/2}" width="{HS}" height="{HS}"/>' + _hx_mark(HX, HY, 40, 1.05)
          + _hx_chip(HX, HY + HS/2 + 26, chip, 1.25))
    return _hx_svg(o)

def hx_thread(first, replies, chip):  # the customer's message sits at rest; the replies stream in on hover, then the chip
    chipo = _hx_chip(200, 46, chip, 1.35)
    o = ""
    y = 92
    def bub(side, text, cls, st=""):
        w = _tw(text, 12.5) + 30; x = 348 - w if side == "r" else 80
        av = "" if side == "r" else f'<circle class="hx-av" cx="62" cy="{y}" r="13"/>{_hx_mark(62, y, 15, 0).replace("hx-mk", "hx-mkw")}'
        st = st[:-1] + f';--o:{"100% 100%" if side == "r" else "0% 100%"}"' if st else st
        return (f'<g class="{cls}"{st}>{av}<rect class="{"hx-bubr" if side == "r" else "hx-bubl"}" x="{x}" y="{y - 18}" width="{w}" height="36" rx="12"/>'
                f'<text class="{"hx-btr" if side == "r" else "hx-btl"}" x="{x + 15}" y="{y + 4.5}">{text}</text></g>')
    o += bub("r", first, "")
    n = len(replies)
    for i, (side, text) in enumerate(replies):
        y += 52; d = .2 + (i - 1) * .3
        o += bub(side, text, "", "") if i == 0 else bub(side, text, "hx-in", _st(d, max(.6, 1.4 - d)))
    return _hx_svg(chipo + f'<g class="hx-glide"{_st(.05, 1.3, gy="32px")}>{o}</g>')

def hx_booked(rows):  # the job card is there at rest (what / when / who); hover syncs it: header turns Synced (plug + ServiceTitan mark), the details fill in
    X, Y, W, H = 84, 64, 232, 172
    o = (f'<rect class="hw-box" x="{X}" y="{Y}" width="{W}" height="{H}"/><rect class="hx-jh0" x="{X}" y="{Y}" width="{W}" height="36"/>'
         f'{_hic("calendarBlank", X + 14, Y + 11, 14, "hw-ic")}<text class="hw-l hw-rl" x="{X + 36}" y="{Y + 22.5}">New job</text>'
         f'<g class="hx-fade"{_st(.2, .5)}><rect class="hw-jh" x="{X}" y="{Y}" width="{W}" height="36"/><text class="hw-jt" x="{X + 36}" y="{Y + 22.5}">Synced</text></g>'
         f'<g class="hx-in hx-pop"{_st(.35, .6)}>{_hic("plugs", X + 13, Y + 10, 16, "hw-jic")}</g>'
         f'<g class="hx-in hx-pop"{_st(.5, .6)}><path class="hx-st" d="{_HIW["servicetitan"]}" transform="translate({X + W - 32} {Y + 9}) scale({20 / 153:.4f})"/></g>')  # the job lands in ServiceTitan
    for i, (ic, k, v) in enumerate(rows):
        y = Y + 36 + 28 + i * 42; d = .35 + i * .12
        o += (f'<g{_st(d)}>{_hic(ic, X + 16, y - 9, 18, "hw-ic hx-ic")}</g><text class="hw-ct" x="{X + 44}" y="{y + 4.5}">{k}</text>'
              f'<g class="hx-in hx-inx"{_st(d, 1.15 - d)}><text class="hw-l hw-rl" x="{X + W - 14}" y="{y + 4.5}" text-anchor="end">{v}</text></g>'
              + (f'<path class="hx-rule" d="M{X + 14} {y + 21}H{X + W - 14}"/>' if i < len(rows) - 1 else ""))
    return _hx_svg(o)

def hx_pick(opts, sel, cap):  # four options; on hover the others step back and the picked one lights, rounds and gets a check
    o = f'<text class="hw-cap" x="56" y="66">{cap}</text>'
    for i, (ic, lb) in enumerate(opts):
        x, y = 56 + (i % 2) * 148, 80 + (i // 2) * 84; W, H = 140, 72
        s = i == sel
        o += (f'<g class="{"hx-pk" if s else "hx-dim"}"{_st(.15 if not s else .35)}><rect class="hw-box{" hx-lit" if s else ""}"{_st(.35)} x="{x}" y="{y}" width="{W}" height="{H}"/>'
              f'<g{_st(.35)}>{_hic(ic, x + 14, y + 14, 22, "hw-ic" + (" hx-ic" if s else ""))}</g><text class="hw-l" x="{x + 14}" y="{y + 58}">{lb}</text></g>')
        if s: o += f'<g class="hx-in hx-pop"{_st(.65, .6)}><circle class="hx-dot" cx="{x + W - 18}" cy="{y + 18}" r="10"/>{_hic("check", x + W - 24, y + 12, 12, "hx-chk")}</g>'
    return _hx_svg(o)

def hx_slots(days, rows, taken, pick):  # a week of arrival windows: full ones are greyed, open ones light up, one gets picked
    o = ""
    for j, dy in enumerate(days): o += f'<text class="hw-cap" x="{68 + j * 70 + 30}" y="62" text-anchor="middle">{dy}</text>'
    k = 0
    for i, tm in enumerate(rows):
        for j in range(len(days)):
            x, y = 68 + j * 70, 74 + i * 46
            if (i, j) in taken:
                o += f'<rect class="hx-full" x="{x}" y="{y}" width="60" height="36"/>'
            elif (i, j) == pick:
                o += (f'<rect class="hw-box hx-lit"{_st(.2 + k * .05)} x="{x}" y="{y}" width="60" height="36"/><rect class="hx-pick hx-in hx-pop"{_st(.95, .55)} x="{x}" y="{y}" width="60" height="36"/>'
                      f'<text class="hx-slt" x="{x + 30}" y="{y + 22}" text-anchor="middle">{tm}</text><g class="hx-in"{_st(.95, .5)}><text class="hx-slt hx-tw" x="{x + 30}" y="{y + 22}" text-anchor="middle">{tm}</text></g>')
            else:
                o += f'<rect class="hw-box hx-lit"{_st(.2 + k * .05, .5)} x="{x}" y="{y}" width="60" height="36"/><text class="hx-slt" x="{x + 30}" y="{y + 22}" text-anchor="middle">{tm}</text>'
            k += 1
    return _hx_svg(o)

def hx_board(days, rows, taken, pick):  # Simple Scheduler "Synced with ServiceTitan": the windows come off your ServiceTitan
    # board. At rest the header names the board; hover syncs it (header turns blue, Synced), open windows light, one is picked
    X, W = 68, 270
    o = (f'<rect class="hx-jh0" x="{X - 4}" y="30" width="{W}" height="34"/>'
         f'<g class="hx-fade"{_st(.1, .45)}><rect class="hw-jh" x="{X - 4}" y="30" width="{W}" height="34"/></g>'
         f'<path class="hx-st" d="{_HIW["servicetitan"]}" transform="translate({X + 6} 35) scale({24 / 153:.4f})"/>'
         f'<text class="hw-l hw-rl" x="{X + 38}" y="51.5">Your ServiceTitan board</text>'
         f'<g class="hx-in hx-pop"{_st(.3, .5)}><g class="hx-bsync">{_hic("plugs", X + W - 70, 39, 16, "hw-jic")}<text class="hw-jt" x="{X + W - 50}" y="51.5">Synced</text></g></g>')
    for j, dy in enumerate(days): o += f'<text class="hw-cap" x="{X + j * 70 + 30}" y="88" text-anchor="middle">{dy}</text>'
    k = 0
    for i, tm in enumerate(rows):
        for j in range(len(days)):
            x, y = X + j * 70, 98 + i * 42
            if (i, j) in taken:
                o += f'<rect class="hx-full" x="{x}" y="{y}" width="60" height="34"/>'
            elif (i, j) == pick:
                o += (f'<rect class="hw-box hx-lit"{_st(.35 + k * .04)} x="{x}" y="{y}" width="60" height="34"/><rect class="hx-pick hx-in hx-pop"{_st(1.0, .55)} x="{x}" y="{y}" width="60" height="34"/>'
                      f'<text class="hx-slt" x="{x + 30}" y="{y + 21}" text-anchor="middle">{tm}</text><g class="hx-in"{_st(1.0, .5)}><text class="hx-slt hx-tw" x="{x + 30}" y="{y + 21}" text-anchor="middle">{tm}</text></g>')
            else:
                o += f'<rect class="hw-box hx-lit"{_st(.35 + k * .04, .5)} x="{x}" y="{y}" width="60" height="34"/><text class="hx-slt" x="{x + 30}" y="{y + 21}" text-anchor="middle">{tm}</text>'
            k += 1
    return _hx_svg(o)

def hx_site(url, brand, services, cta):  # Simple Scheduler "Live in minutes": your booking page, in your brand. At rest it is
    # drawn; hover lights the logo, the services land together and a Live chip pops on the address bar. No code anywhere.
    X, Y, W, H = 64, 40, 272, 222
    o = (f'<rect class="hw-box" x="{X}" y="{Y}" width="{W}" height="{H}"/><rect class="hx-jh0" x="{X}" y="{Y}" width="{W}" height="30"/>'
         + "".join(f'<circle class="hx-full" cx="{X + 14 + i * 12}" cy="{Y + 15}" r="3.5"/>' for i in range(3))
         + f'<text class="hw-ct" x="{X + 56}" y="{Y + 19}">{url}</text>'
         + _hx_chip(X + W - 36, Y + 15, "Live", 1.0)
         + _hx_tile(X + 32, Y + 62, 36, "house", .1)
         + f'<text class="hw-l hw-rl" x="{X + 60}" y="{Y + 66.5}">{brand}</text>'
         + f'<text class="hw-cap" x="{X + 14}" y="{Y + 106}">PICK A SERVICE</text>')
    for i, (ic, lb) in enumerate(services):
        x = X + 14 + i * 84; y = Y + 116; d = .3 + i * .1
        o += (f'<rect class="hw-box hx-lit"{_st(d, 1.0 - d)} x="{x}" y="{y}" width="76" height="52"/>'
              f'<g{_st(d, 1.0 - d)}>{_hic(ic, x + 10, y + 8, 16, "hw-ic hx-ic")}</g><text class="hw-l" x="{x + 10}" y="{y + 42}">{lb}</text>')
    o += (f'<rect class="hx-chip" x="{X + 14}" y="{Y + H - 40}" width="{W - 28}" height="28"/>'
          f'<text class="hx-chipt" x="{X + W / 2}" y="{Y + H - 21.8}" text-anchor="middle">{cta}</text>')
    return _hx_svg(o)

def hx_fields(rows, bars=None):  # rows light top to bottom; values (and score bars) land together
    n = len(rows); ys = [150 + (i - (n - 1) / 2) * 58 for i in range(n)]
    o = ""
    for i, ((ic, lb, v), y) in enumerate(zip(rows, ys)):
        d = .1 + i * .14
        o += _hx_row(64, y, 272, 42, ic, lb, d, v, rcls="hx-val")
        if bars: o += f'<rect class="hw-bar"{_st(d + .1, 1.2 - d, bw=bars[i])} x="{64 + 42}" y="{y + 21 - 3}" width="{272 - 42}" height="3"/>'
    return _hx_svg(o)

_HX_N = [0]
def _hx_av(cx, cy, r, src):
    _HX_N[0] += 1; cid = f"hxc{_HX_N[0]}"
    return (f'<clipPath id="{cid}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>'
            f'<image class="hx-img" href="{src}" x="{cx - r}" y="{cy - r}" width="{2*r}" height="{2*r}" clip-path="url(#{cid})" preserveAspectRatio="xMidYMid slice"/>')
_HX_WAVE = [.35, .6, .9, .55, .75, 1, .65, .4, .8, .95, .5, .7, .45, .85, .6, .3]
def _hx_wave(x, y, n, h, d, gap=8):
    return "".join(f'<rect class="hx-vb"{_st(d + i * .03, .7)} x="{x + i * gap}" y="{y - h * _HX_WAVE[i % 16]}" width="4" height="{h * _HX_WAVE[i % 16]:.1f}"/>' for i in range(n))
def hx_call(photo, name, sub, a, b):  # a call card: the status chip swaps and the voice line comes up as the call connects
    X, Y, W, H = 64, 78, 272, 146
    o = (f'<rect class="hw-box hx-lit"{_st(.1)} x="{X}" y="{Y}" width="{W}" height="{H}"/>' + _hx_av(X + 38, Y + 40, 20, photo)
         + f'<text class="hw-l" x="{X + 70}" y="{Y + 36}">{name}</text><text class="hw-ct" x="{X + 70}" y="{Y + 54}">{sub}</text>'
         + _hx_chip(X + W - 16 - (_tw(a, 12) + 26) / 2, Y + 40, a, 0, False, "hx-out")
         + _hx_chip(X + W - 16 - (_tw(b, 12) + 26) / 2, Y + 40, b, .45)
         + f'<path class="hx-rule" d="M{X + 18} {Y + 78}H{X + W - 18}"/>' + _hx_wave(X + 22, Y + 124, 29, 28, .55))
    return _hx_svg(o)
def hx_calls(rows):  # every call recorded: each row's voice line draws in and a check lands, all together
    o = ""
    for i, (ph, nm, sub) in enumerate(rows):
        y = 150 + (i - 1) * 66; d = .1 + i * .12
        o += (f'<rect class="hw-box hx-lit"{_st(d)} x="40" y="{y - 26}" width="320" height="52"/>' + _hx_av(66, y, 14, ph)
              + f'<text class="hw-l hw-rl" x="90" y="{y - 2}">{nm}</text><text class="hw-ct" x="90" y="{y + 14}">{sub}</text>'
              + _hx_wave(196, y + 10, 14, 20, d + .1, 7)
              + f'<g class="hx-in hx-pop"{_st(d + .4, 1.2 - d - .4)}><circle class="hx-dot" cx="{340}" cy="{y}" r="9"/>{_hic("check", 334.5, y - 5.5, 11, "hx-chk")}</g>')
    return _hx_svg(o)
def hx_flag(lines, flag_i, note):  # the transcript sits at rest; on hover the miss is flagged and the coaching note slides in
    o = ""; y = 66
    for i, (side, text) in enumerate(lines):
        w = _tw(text, 12.5) + 30; x = 348 - w if side == "r" else 52
        f = i == flag_i
        o += (f'<rect class="{"hx-bubr" if side == "r" else "hx-bubl"}{" hx-flagb" if f else ""}"{_st(.2)} x="{x}" y="{y - 18}" width="{w}" height="36" rx="12"/>'
              f'<text class="{"hx-btr" if side == "r" else "hx-btl"}" x="{x + 15}" y="{y + 4.5}">{text}</text>')
        if f: o += f'<g class="hx-in hx-pop"{_st(.3, .5)}><circle class="hx-fl" cx="{x + w + 16}" cy="{y}" r="11"/>{_hic("flag", x + w + 10, y - 6, 12, "hx-flic")}</g>'
        y += 48
    o += (f'<g class="hx-in"{_st(.6, .7)}><rect class="hx-note" x="52" y="{y - 8}" width="296" height="48"/><rect class="hx-notel" x="52" y="{y - 8}" width="3" height="48"/>'
          f'<text class="hw-cap" x="68" y="{y + 9}">COACHING</text><text class="hw-l hw-rl" x="68" y="{y + 28}">{note}</text></g>')
    return _hx_svg(f'<g class="hx-glide"{_st(.1, 1.1, gy="45px", gy2="18px")}>{o}</g>')
def hx_ask(prompt, bars, cap="BOOKING RATE · 30 DAYS"):  # ask Avo: the question sits at rest; the answer chart grows, bars land together
    w = _tw(prompt, 12.5) + 30
    q = f'<g><rect class="hx-bubr" x="{352 - w}" y="38" width="{w}" height="36" rx="12"/><text class="hx-btr" x="{352 - w + 15}" y="60.5">{prompt}</text></g>'
    o = f'<rect class="hw-box" x="48" y="92" width="304" height="170"/><g class="hx-in"{_st(.2, .6)}><text class="hw-cap" x="64" y="114">{cap}</text></g>'
    top = max(v for _, v in bars)
    for i, (lb, v) in enumerate(bars):
        x = 72 + i * 56; h = 96 * v; d = .3 + i * .08
        o += (f'<rect class="hx-colb{" hx-top" if v == top else ""}"{_st(d, 1.2 - d)} x="{x}" y="{236 - h:.1f}" width="32" height="{h:.1f}"/>'
              f'<g class="hx-in"{_st(d, 1.2 - d)}><text class="hw-ct" x="{x + 16}" y="252" text-anchor="middle">{lb}</text></g>')
    return _hx_svg(q + o)

_HX_ART = {
  "human-in-the-loop": [hx_thread("Can I talk to a person?", [("l", "Sure, bringing in Jackie now."), ("l", "Hi Maria, Jackie here.")], "Warm transfer"),
              hx_fields([("user", "Caller", "Maria Lopez"), ("wrench", "Reason", "Warranty question"), ("mapPin", "Account", "In ServiceTitan")]),
              hx_booked([("wrench", "Job", "Warranty repair"), ("clock", "When", "Tomorrow, 7–9 AM"), ("user", "Booked by", "Jackie, CSR")])],
  "inbound": [hx_fan([("phone", "Call rules"), ("wrench", "On-call techs"), ("user", "Your CSRs")], "Your playbook"),
              hx_thread("Hi, is this Summit?", [("l", "Summit Heating and Air, this is Alex."), ("r", "Hi Alex! My AC stopped cooling."), ("l", "I can get a tech out today.")], "Your brand"),
              hx_booked([("wrench", "Job", "AC repair"), ("clock", "When", "Today, 2–4 PM"), ("user", "Customer", "Maria G.")])],
  "simple-scheduler": [hx_pick([("snowflake", "AC repair"), ("flame", "Heating"), ("drop", "Plumbing"), ("lightning", "Electrical")], 0, "WHAT DO YOU NEED?"),
              hx_board(["MON", "TUE", "WED", "THU"], ["8–10", "10–12", "1–3", "3–5"], {(0, 0), (0, 1), (1, 0), (2, 2), (3, 1), (0, 3), (3, 3)}, (1, 2)),
              hx_site("summitridge.com/book", "Summit Ridge", [("snowflake", "Cooling"), ("flame", "Heating"), ("drop", "Plumbing")], "Book now")],
  "web-chat": [hx_thread("Do you service tankless heaters?", [("l", "Yes, we install and repair them."), ("l", "Want me to book a visit?")], "Answered in 3 s"),
              hx_fields([("wrench", "Service", "Tankless repair"), ("mapPin", "Address", "1420 Oak St"), ("user", "Contact", "(512) 555-0147")]),
              hx_booked([("wrench", "Job", "Tankless repair"), ("clock", "When", "Thu 8–10 AM"), ("chat", "Source", "Web chat")])],
  "speed-to-lead": [hx_fan([("house", "Angi"), ("shieldCheck", "Google"), ("star", "Yelp"), ("globe", "Your website")], "New lead"),
              hx_thread("Need a water heater quote.", [("l", "Hi Tom! Leaking, or just old?"), ("r", "Just old. Need a price."), ("l", "Free estimate Thu 10–12?")], "Replied in 6 s"),
              hx_booked([("wrench", "Job", "Water heater estimate"), ("clock", "When", "Thu 10 AM–12 PM"), ("house", "Source", "Angi")])],
  "google-lsa": [hx_call("assets/google-lsa/hero/p-dan.jpg", "Dan W.", "Google ad call", "Ringing", "Answered"),
              hx_thread("My furnace is banging. Today?", [("l", "Hi Dan! A tech can come 4–6 PM."), ("r", "Yes, please."), ("l", "You're booked for 4–6 PM.")], "Replied in 12 s"),
              hx_board(["MON", "TUE", "WED", "THU"], ["8–10", "10–12", "1–3", "3–5"], {(0, 0), (1, 1), (2, 0), (0, 3), (3, 2), (2, 3)}, (2, 1))],
  "direct-mail": [hx_fan([("house", "Around a job"), ("mapPin", "Zip codes"), ("user", "Your customers")], "Mail list"),
              hx_pick([("snowflake", "$89 tune-up"), ("tag", "10% off repairs"), ("star", "Neighbor deal"), ("flame", "Free furnace check")], 0, "PICK AN OFFER"),
              hx_fields([("phone", "Called the card", "9 jobs"), ("mapPin", "Matched by address", "5 jobs"), ("chartBar", "Revenue", "$7,340")], bars=[.64, .36, 1])],
  "coach": [hx_calls([("assets/coach/hero/p-ana.jpg", "Ana R.", "CSR · Austin"), ("assets/coach/hero/p-marco.jpg", "Marco D.", "CSR · Dallas"), ("assets/coach/hero/p-dee.jpg", "Dee L.", "CSR · Tampa")]),
              hx_fields([("phone", "Greeting", "92"), ("wrench", "Diagnosis", "78"), ("calendarCheck", "Booking", "85")], bars=[.92, .78, .85]),
              hx_flag([("r", "How much is a tune-up?"), ("l", "I'd have to check on that."), ("r", "Okay, I'll call around.")], 1, "Quote the tune-up price here.")],
  "analytics": [hx_fields([("tag", "Spend", "$20,700"), ("user", "Leads", "640"), ("calendarCheck", "Booked", "268"), ("check", "Paying", "142")], bars=[1, .62, .42, .3]),
              hx_fan([("chartBar", "Closed revenue"), ("check", "Paid jobs"), ("user", "Customers")], "From ServiceTitan"),
              hx_ask("Where should I spend next?", [("Google", .65), ("LSA", 1), ("Angi", .25), ("Organic", .85)], "ROAS BY CHANNEL")],
}
def _pv_ic(n, t):  # trait icons: gender symbol (drawn), accent = globe, tone = waveform (Phosphor set in data/hiw-icons.json)
    if n == 0:
        g = '<circle cx="7" cy="6" r="3.6"/><path d="M7 9.6V15M4.6 12.6h4.8"/>' if t.lower().startswith("f") else '<circle cx="6.5" cy="9.5" r="3.6"/><path d="M9.1 6.9L14 2M10.2 2H14v3.8"/>'
        return f'<svg class="pv-ti" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">{g}</svg>'
    if n == 1:
        return f'<svg class="pv-ti" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="{_HIW["globe"]}"/></svg>'
    # tone, drawn: calm = one slow wave, steady = even bars, upbeat = rising bars (anything else: the waveform)
    TONE = {"calm": '<path d="M1.5 9.5C3.6 5.5 6 5.5 8 8s4.4 5.5 6.5 1.5"/>', "steady": '<path d="M4 4.5v7M8 4.5v7M12 4.5v7"/>',
            "upbeat": '<path d="M2.5 13.5v-2M6.2 13.5V9M9.8 13.5V6M13.5 13.5V2.5"/>'}
    if t.lower() in TONE:
        return f'<svg class="pv-ti" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square">{TONE[t.lower()]}</svg>'
    return f'<svg class="pv-ti" viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="{_HIW["waveform"]}"/></svg>'
def _pr_voices(P):  # AI CSR hero: three V3 voices as glass tiles on the 12-column grid (4 cols each): name + length, a square play button
    # and the voice's real waveform (peaks precomputed into its .json); the bars fill as it plays (pr-voices.js). Sharp edges, no circles (Esteban, Dec 10)
    VO = P["voices"]
    def wave(pk, cls):
        return f'<svg class="{cls}" viewBox="0 0 {len(pk) * 4} 40" preserveAspectRatio="none" aria-hidden="true">' + "".join(f'<rect x="{i * 4}" y="{20 - h * 18:.1f}" width="2" height="{max(1.5, h * 36):.1f}"/>' for i, h in enumerate(pk)) + '</svg>'
    def card(v):
        c = _j.load(open(v["src"].replace(".mp3", ".json")))
        pk, d = c["peaks"], c["dur"]
        return (f'<li><button type="button" class="pv-card" aria-pressed="false" data-src="{v["src"]}" data-dur="{d}">'
                f'<span class="pv-top"><span class="pv-name">{_e(v["name"])}</span></span>'
                f'<span class="pv-bot"><span class="pv-play" aria-hidden="true"><svg class="pv-i-play" data-lt="play" viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg><svg class="pv-i-pause" viewBox="0 0 16 16"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor"/></svg></span>'
                f'<span class="pv-wave">{wave(pk, "pv-w0")}{wave(pk, "pv-w1")}</span></span>'
                + (f'<span class="pv-tags">' + "".join(f'<span class="pv-tag">{_pv_ic(n, t)}{_e(t)}</span>' for n, t in enumerate(v["traits"])) + '</span>' if v.get("traits") else '') +
                f'<span class="sg-sr">: hear {_e(v["name"])} say \u201c{_e(v["line"])}\u201d</span></button></li>')
    return f"""    <section class="ob-film pv-film" aria-labelledby="pvTitle">
      <div class="ob-film-frame pv-frame"><video class="ob-film-bg" src="{_ob["film"]["video"]}" poster="{_ob["film"]["poster"]}" autoplay muted loop playsinline aria-hidden="true"></video>
        <div class="pv-in"><h2 class="sg-sr" id="pvTitle">{_e(VO["label"])}</h2><ul class="pv-row" role="list">{"".join(card(v) for v in VO["items"])}</ul></div>
      </div>
    </section>
"""
_QMARK = '<span class="sg-qmark" aria-hidden="true"><svg viewBox="0 0 448 512"><path fill="currentColor" d="M0 216C0 149.7 53.7 96 120 96l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64L0 216zm256 0c0-66.3 53.7-120 120-120l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64l0-136z"/></svg></span>'
def _film_quote(Q):
    # the PE page's story card (quote + "Read the story" tag), pinned bottom-left on a product page's header video
    return (f'<figure class="cr-team-quote sg-quote ob-film-quote"><p class="sg-q-name">{_e(Q["company"])}</p>'
            f'<blockquote class="sg-pf-q">{_QMARK}{_e(Q["text"])}</blockquote><figcaption>{_e(Q["by"])}</figcaption>'
            f'<a class="sg-q-link" href="{Q["href"]}">{_e(Q["link"])} <svg class="cr-arr" data-lt="arrow-right" viewBox="0 0 17 17" aria-hidden="true"><path d="M3.5 8.5h10M8.5 3.5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></a></figure>')
def _pr_page(P):
    H, W_, F = P["hero"], P["why"], P["film"]
    art = P.get("art") or _HX_ART.get(P["slug"], [])
    logos = P.get("logos_html", _v3_logos())  # an industry page passes only its trade's logos ("" drops the band)  # "art": an industry page's own text-swapped copies
    why = "".join(f'<li class="sg-pb{" hw-card hwx" if n < len(art) else ""}"><div class="sg-pb-art oa-art{" hw-art" if n < len(art) else ""}" aria-hidden="true">{art[n] if n < len(art) else ""}</div><div class="sg-pb-body"><h3>{_e(w["title"])}</h3>{f'<p class="sg-pb-text">{_e(w["text"])}</p>' if w.get("text") else ""}</div></li>' for n, w in enumerate(W_["items"]))
    nav2 = H.get("cta2") if (H.get("cta2") or {}).get("in_nav") else None  # cta2 takes the nav's Log in slot instead of sitting in the hero
    ctas = _sgbtn(H["cta"]["label"], H["cta"]["href"], block=True) + (_sgbtn(H["cta2"]["label"], H["cta2"]["href"], "cream", block=True) if H.get("cta2") and (not nav2 or H["cta2"].get("in_hero")) else "")  # in_hero: also beside the main CTA (inbound, Dec 11)
    hd = head.replace("</head>", '  <link rel="stylesheet" href="careers.css?v={V}" />\n  <link rel="stylesheet" href="segments.css?v={V}" />\n  <link rel="stylesheet" href="demo-modal.css?v={V}.2" />\n  <link rel="stylesheet" href="outbound.css?v={V}" />\n</head>')
    hd = re.sub(r'<meta name="description" content="[^"]*"', f'<meta name="description" content="{_e(P["meta"])}"', hd)
    hd = re.sub(r'<meta property="og:title" content="[^"]*"', f'<meta property="og:title" content="{_e(P["seo_title"])} | Avoca"', hd)
    hd = re.sub(r'<meta property="og:description" content="[^"]*"', f'<meta property="og:description" content="{_e(P["meta"])}"', hd)
    tp = _pr_links(top.replace('<body class="cms">', f'<body class="cms cr-body sg-body ob-body pr-body pr-{P["slug"]}">'))
    if nav2: tp = tp.replace('<a href="talk.html" class="btn-ghost nav-login">Talk to our AI</a>', f'<a href="{nav2["href"]}" class="btn-ghost nav-login">{_e(nav2["label"])}</a>').replace('<a href="talk.html" class="m-login">Talk to our AI</a>', f'<a href="{nav2["href"]}" class="m-login">{_e(nav2["label"])}</a>')
    close = cta.replace('<section class="cta"', '<section class="cta" id="talk"', 1).replace("<h2>Never Miss a Moment</h2>", f'<h2>{_e(P["close"]["title"]).replace(chr(10), "<br>")}</h2>')
    stories = "".join(_ob_story(_pr_story(s), i) for i, s in enumerate(P["stories"]))
    faq = (f"""    <section class="sg-sec sg-faq" aria-labelledby="prFaq">
      <div class="cr-wrap">
        <div class="sg-faq-head"><p class="sg-eyebrow pr-faq-k">FAQ</p><h2 class="sg-h2 pr-faq-h" id="prFaq">{_e(P.get("faq_title") or f"Common questions about {P['seo_title']}")}</h2>{f'<p>{_e(P["faq_sub"])}</p>' if P.get("faq_sub") else ""}</div>
        <div class="sg-faq-list">{"".join(f'<details class="sg-faq-i"{" open" if _i == 0 else ""}><summary><span>{_e(f["q"])}</span><i class="sg-ind" aria-hidden="true"></i></summary><p>{_e(f["a"])}</p></details>' for _i, f in enumerate(P["faq"]))}</div>
      </div>
    </section>
""" if P.get("faq") else "")
    film = _pr_voices(P) if P.get("voices") else f"""    <section class="ob-film{" ob-film-vid" if not F.get("anim") else ""}" aria-label="{_e(F["label"])}">
      <div class="ob-film-frame" role="img" aria-label="{_e(F["label"])}"><video class="ob-film-bg" src="{F.get("video", _ob["film"]["video"])}" poster="{F.get("poster", _ob["film"]["poster"])}" autoplay muted loop playsinline aria-hidden="true"></video>{f'''<iframe class="ob-film-anim" data-src="{F["anim"]}"{f' data-ext="{F["ext"]}"' if F.get("ext") else ""} title="{_e(F["label"])}" aria-hidden="true" tabindex="-1"></iframe>''' if F.get("anim") else ""}</div>{_film_quote(F["quote"]) if F.get("quote") else ""}
    </section>
"""
    pvjs = ('  <script src="pr-voices.js?v={V}"></script>\n' if P.get("voices") else "") + ('  <script src="pr-vs.js?v={V}"></script>\n' if P.get("features", {}).get("vs", {}).get("play") else "") + ('  <script src="pr-track.js?v={V}"></script>\n' if P.get("track") else "") + ('  <script src="pr-route.js?v={V}"></script>\n' if P.get("route") else "")
    if P.get("faq"): hd = hd.replace("</head>", f'  <script type="application/ld+json">{_sgfaq_ld(P)}</script>\n</head>', 1)
    return hd.replace("{TITLE}", f'{_e(P["seo_title"])} | Avoca') + "\n" + tp + f"""
  <main class="cr-page sg-page ob-page pr-page">
    <div class="bp ob-bp"><div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
    <section class="ob-hero" aria-labelledby="prTitle">
      <div class="ob-hero-in">
        <div class="ob-hero-main">{f'<p class="sg-eyebrow ob-eyebrow">{_e(H["eyebrow"])}</p>' if H.get("eyebrow") else ""}
        <h1 class="ob-title" id="prTitle"><span>{_e(H["title"][0])}</span> <span class="ob-t2">{_e(H["title"][1])}</span></h1></div>
        <div class="ob-hero-side"><p>{_e(H["sub"])}</p><div class="sg-ctas">{ctas}</div></div>
      </div>
    </section>
{film}    </div>
{logos}    <section class="ob-why" aria-labelledby="prWhy">
      <div class="sg-pb-head"><h2 id="prWhy">{_e(W_["title"])}</h2>{f'<p>{_e(W_["sub"])}</p>' if W_.get("sub") else ""}</div>
      <ul class="sg-pb-grid ob-why-grid" role="list">{why}</ul>
    </section>
{_pr_route(P["route"]) if P.get("route") else ""}{_pr_feat(P["features"], P["slug"].replace("-", "")) if P.get("features") else ""}{_pr_proof(P["proof"]) if P.get("proof") else ""}{_pr_track(P["track"]) if P.get("track") else ""}{_pr_gband(P["gband"]) if P.get("gband") else ""}{f'''    <section class="ob-stories" aria-labelledby="prStories">
      <h2 class="sg-sr" id="prStories">Customer results</h2>
      <div class="cr-stack ob-stack">
{stories}      </div>
    </section>
''' if stories else ""}{faq}  </main>
{close}
{_pr_links(footer)}
  <script src="btn.js?v=25"></script>
  <script src="nav.js?v=1794969015"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js"></script>
  <script src="lottie-icons.js?v={{V}}"></script>
  <script src="careers.js?v={{V}}"></script>
  <script src="outbound.js?v={{V}}"></script>
{pvjs}  <script src="cta-form.js?v=19"></script>
  <script src="sky.js?v=1"></script>
  <script src="stripes.js"></script>
  <script src="footer-mark.js?v=7"></script>
  <script src="mobile.js?v=55"></script>
</body>
</html>
"""
for _P in _PR["pages"]:
    open(f'{_P["slug"]}.html', "w").write(_pr_page(_P).replace("{V}", V))
    print(f'built {_P["slug"]}.html')
# outbound links to its sibling product pages too
open("outbound.html", "w").write(_pr_links(outbound).replace("{V}", V))

# ---------------- Industry x product pages (Dec 14): industry-<trade>-<product>.html for every product in the industry
# pages' "every moment" menu. The product page template (_pr_page) with the trade's own copy deep-merged on top:
# data/ip/<trade>.json, from Sanity ("industryProductPage" documents) via fetch-ip.py, falling back to data/ip/seed
# (ip-src/SPEC.md has the shape). The hero animation and the demo module play the trade's version: a copy of each
# (anim-<trade>.html / index-<trade>.html, same folder) with the page's "anim" text swaps. Customer stories come only
# from that trade (data/ip/stories.json); none, no section. The industry page's use-case demos sit under the features.
import copy as _cpy
if not _os.environ.get("NO_SANITY"):
    try: print(_sp.run([_sys.executable, "fetch-ip.py"], check=True, timeout=60, capture_output=True, text=True).stdout.strip())
    except Exception as _e: print("ip: Sanity fetch skipped, using data/ip as saved:", _e)
_IP_PRODUCTS = [("inbound", "AI CSR"), ("outbound", "Outbound"), ("speed-to-lead", "Speed to Lead"), ("web-chat", "Web Chat"),
                ("simple-scheduler", "Simple Scheduler"), ("human-in-the-loop", "Human in the Loop"), ("coach", "Coach"),
                ("direct-mail", "Direct Mail"), ("google-lsa", "Google LSA")]
_IP_IUC = {"inbound": "call", "human-in-the-loop": "call", "speed-to-lead": "speedToLead", "outbound": "outbound", "coach": "coach"}
_IP_PHOTO = {"junk-removal": "junk-removal.jpg"}  # direct-mail postcard / LSA photos: assets/industries-lg/<trade>.webp unless listed
_IPS = _json.load(open("data/ip/stories.json"))["stories"]
_IPL = {k: v for k, v in _json.load(open("data/ip/stories.json"))["logos"].items() if not k.startswith("_")}
for _k, _x in _IPS.items():
    if _k not in _PR["stories"]: _PR["stories"][_k] = {k: v for k, v in _x.items() if k not in ("industries", "products")}
_PR_BASE = {p["slug"]: p for p in _PR["pages"]}
_PR_BASE["outbound"] = {"slug": "outbound", "seo_title": _ob["seo_title"], "meta": _ob["meta"], "hero": _cpy.deepcopy(_ob["hero"]),
                        "film": {"label": "Product animation", "anim": _ob["film"]["anim"]}, "why": _cpy.deepcopy(_ob["why"]),
                        "stories": [], "close": _cpy.deepcopy(_ob["close"])}
_PR_BASE["outbound"]["hero"]["cta2"] = None
_HX_ART.setdefault("outbound", _HIW_ART)
def _ip_swap(text, mp):
    for k in sorted(mp, key=len, reverse=True):
        v = mp[k].replace("'", "’").replace('"', "”")  # typographic quotes: safe inside JS strings and HTML alike
        if "&amp;" in k: v = re.sub(r"&(?!amp;)", "&amp;", v)
        text = text.replace(k, v)
    return text
def _ip_variant(path, mp, trade, photo=None):
    t = open(path).read(); n = _ip_swap(t, mp)
    if photo:
        for img in ("card-photo.jpg", "biz.jpg"): n = n.replace(img, photo)
    if trade != "hvac" and _os.path.exists(f"assets/demo/direct-mail/front-{trade}.jpg"):  # the mail demo's postcard is a real HVAC customer's (Brody Pennell):
        n = n.replace("brody-july-front.jpg", f"front-{trade}.jpg").replace("brody-logo.jpg", f"logo-{trade}.jpg")  # the trade's own card (Ava's pass-3 stills)
    if n == t: return None
    out = path.replace(".html", f"-{trade}.html"); open(out, "w").write(n); return out
def _ip_stories(trade, slug):
    pool = [k for k, x in _IPS.items() if trade in x["industries"]]
    pool.sort(key=lambda k: slug not in _IPS[k]["products"])
    seen, out = set(), []
    for k in pool:  # one story per customer
        who = _PR["stories"][k]["name"].split()[0]
        if who in seen: continue
        seen.add(who); out.append(k)
    return out[:2]
def _ip_crumb(I, slug, label):
    trade = I["nav"]
    items = "".join(f'<li><a href="industry-{I["slug"]}-{s}.html"{" aria-current=page" if s == slug else ""}>{CP_PICON.get(l if l != "Human in the Loop" else "AI CSR", "")}<span>{_e(l)}</span></a></li>' for s, l in _IP_PRODUCTS)
    return (f'<nav class="ip-crumb" aria-label="{trade} products"><a class="ip-crumb-ind" href="industry-{I["slug"]}.html">{trade}</a><i aria-hidden="true">/</i>'
            f'<div class="ip-pick"><button type="button" class="ip-pick-btn" aria-expanded="false" aria-controls="ipMenu">{_e(label)}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>'
            f'<ul class="ip-menu" id="ipMenu" hidden>{items}</ul></div></nav>')
def _ip_defaults(I, biz):
    # swaps every non-HVAC page gets from the trade's demo business ("business" in its file), under the page's own: the base
    # animations' company names, site and headline, which the editors' string lists don't always carry
    if I["slug"] == "hvac" or not biz: return {}
    e = biz.replace("&", "&amp;"); short = biz.split()[0]; dom = re.sub(r"[^a-z]", "", biz.lower()) + ".com"
    trade = _h.unescape(I["nav"])
    return {"Summit Ridge Heating &amp; Air": e, "Summit Ridge Heating & Air": biz, "Summit Heating and Air": biz, "Summit Ridge": short,
            "Comfort Air": short, "comfortairaustin.com": dom, "summitridge.com": dom,
            "Heating &amp; cooling you can count on": f"{trade.replace('&', '&amp;')} you can count on"}
def _ip_page(I, slug, label, o, biz=None):
    trade_slug, trade = I["slug"], _h.unescape(I["nav"])
    B = _cpy.deepcopy(_PR_BASE[slug]); B.pop("voices", None)  # the hero plays the trade's animation, not the voice tiles
    B["seo_title"] = f"{label} for {trade}"; B["meta"] = o["meta"]
    B["hero"]["title"] = o["hero"]["title"]; B["hero"]["sub"] = o["hero"]["sub"]; B["hero"]["eyebrow"] = label
    if (B["hero"].get("cta2") or {}).get("href", "").startswith("customer.html"): B["hero"]["cta2"] = None
    B["why"]["items"] = [{**w, **x} for w, x in zip(B["why"]["items"], o["why"])]
    F, OF = B.get("features"), o.get("features") or {}
    if F:
        for k in ("title", "sub"):
            if OF.get(k): F[k] = OF[k]
        if F.get("vs") and OF.get("vs"):
            for k in ("ask", "them", "rows", "end"):
                if OF["vs"].get(k): F["vs"][k] = OF["vs"][k] if k != "end" else {**F["vs"]["end"], **OF["vs"]["end"]}
        for it, ot in zip(F.get("items", []), OF.get("items", [])):
            it["title"], it["text"] = ot.get("title", it["title"]), ot.get("text", it["text"])
            if it.get("steps") and ot.get("steps"): it["steps"] = [[s[0], t] for s, t in zip(it["steps"], ot["steps"])]
            if trade_slug != "hvac": it.pop("audio", None)  # the demo voiceover is the HVAC script
    for k, v in (o.get("extra") or {}).items():
        if isinstance(B.get(k), dict) and isinstance(v, dict): B[k] = {**B[k], **v}
    B["faq"] = o["faq"]; B["faq_title"] = f"{label} for {trade}: common questions"; B.pop("faq_sub", None)
    B["close"] = {**B["close"], "title": o["close"]}
    mp = {**_ip_defaults(I, biz), **(o.get("anim") or {})}
    if slug == "direct-mail" and trade_slug != "hvac":  # the header film is an HVAC customer's (Brody Pennell): other trades get the mail animation
        B["film"] = {"label": B["film"]["label"], "anim": "assets/direct-mail/hero/anim.html"}
    photo = None
    if slug in ("direct-mail", "google-lsa") and trade_slug != "hvac":
        p = _IP_PHOTO.get(trade_slug, f"{trade_slug}.webp")
        if _os.path.exists(f"assets/industries-lg/{p}"): photo = f"../../industries-lg/{p}"
    if B["film"].get("anim"):
        v = _ip_variant(B["film"]["anim"], mp, trade_slug, photo) if (mp or photo) else None
        if v: B["film"]["anim"] = v
    B["film"]["label"] = o.get("film_label") or B["film"]["label"]
    if F and F.get("demo") and mp:
        v = _ip_variant(f"assets/demo/{F['demo']}/index.html", mp, trade_slug)
        if v: F["demo_page"] = _os.path.basename(v)
    B["stories"] = _ip_stories(trade_slug, slug)
    keep = [l for l in _ob["logos"] if trade_slug in _IPL.get(l["name"], [])]
    _kp = [(l["src"], l["name"]) for l in _IND_LOGOS.get(trade_slug, [])] or [(l["src"], l["name"]) for l in keep if l["src"]]
    B["logos_html"] = _static_logos(_kp, _v3_logos()) if len(_kp) >= 3 else ""
    if _HX_ART.get(slug) and mp: B["art"] = [_ip_swap(a, mp) for a in _HX_ART[slug]]
    html = _pr_page(B)
    # breadcrumb picker in place of the eyebrow; the industry's use-case demos under the features
    html = html.replace(f'<p class="sg-eyebrow ob-eyebrow">{_e(label)}</p>', _ip_crumb(I, slug, label), 1)
    iuc = _iuc_section(I, _IP_IUC.get(slug))
    for mark in ('    <section class="ob-stories"', '    <section class="sg-sec sg-faq"', "  </main>"):
        if mark in html: html = html.replace(mark, iuc + mark, 1); break
    html = html.replace(f'<body class="cms cr-body sg-body ob-body pr-body pr-{slug}">', f'<body class="cms cr-body sg-body ob-body pr-body pr-{slug} ip-body" data-ind="{trade_slug}">', 1)
    html = html.replace("</head>", '  <link rel="stylesheet" href="iuc.css?v={V}" />\n  <link rel="stylesheet" href="ip.css?v={V}" />\n'
                        f'  <link rel="canonical" href="https://avoca-homepage-prototype.vercel.app/industry-{trade_slug}-{slug}" />\n</head>', 1)
    html = html.replace("</body>", '  <script src="iuc.js?v={V}"></script>\n  <script src="ip.js?v={V}"></script>\n</body>', 1)
    # (Dec 14) Esteban: every Book a Demo on an industry x product page opens the industry page's demo modal, Industry pre-filled
    html = html.replace("<body ", "<body data-page-modal ", 1)
    if "demo-modal.css" not in html: html = html.replace("</head>", '  <link rel="stylesheet" href="demo-modal.css?v={V}.2" />\n</head>', 1)
    assert '  <script src="cta-form.js' in html
    html = html.replace('  <script src="cta-form.js', _dm_simple(_sgmodal(_IND_MODAL), trade_slug) + '\n  <script src="cta-form.js', 1)
    html = html.replace("</body>", '  <script src="demo-modal.js?v={V}.5"></script>\n</body>', 1)
    return html
_ip_n = 0
for I in _j.load(open("data/industries.json")):
    f = f"data/ip/{I['slug']}.json" if _os.path.exists(f"data/ip/{I['slug']}.json") else f"data/ip/seed/{I['slug']}.json"
    if not _os.path.exists(f): print(f"ip: no copy for {I['slug']} yet"); continue
    D = _json.load(open(f))
    for _slug, _label in _IP_PRODUCTS:
        if _slug not in D.get("pages", {}): continue
        open(f"industry-{I['slug']}-{_slug}.html", "w").write(_ind_prod_links(_ip_page(I, _slug, _label, D["pages"][_slug], D.get("business")).replace("{V}", V), I["slug"])); _ip_n += 1
print(f"built {_ip_n} industry x product pages")

# ---------------- Become a Partner: the about page's visual system (careers.css + segments.css) on a partner-program
# structure: hero -> partner logos -> what partners get + numbers -> how it works -> tier comparison (three columns,
# apply buttons) -> who we partner with -> partner quote -> FAQ -> closing CTA. Copy in data/partners.json.
_pt = _json.load(open("data/partners.json"))
_PH = _pt["hero"]
_ptstrip = _cr_photos(_SG_STRIP, _PH["photos"], True)  # the segment heroes' photo band (about page slots + parallax)
_ptlogos = "".join(f'<li><img src="{l["src"]}" alt="{_e(l["name"])}" loading="lazy"></li>' for l in _pt["logos"]["items"])
# what partners get: the branded tab rows (careers values / segment pillars): blue ombre rows, the side column shows the
# pressed one (first pressed at load); on mobile a tap opens the text in place. segments.js drives it.
_ptwhy = "".join(f'<li class="cr-vrow sg-row" data-tone="{_SG_TONES[i % 4]}"><button type="button" data-i="{i}" aria-pressed="{str(i == 0).lower()}" aria-controls="sgSide"><span>{_e(it["title"])}</span>{_ARR}</button><template><h3>{_e(it["title"])}</h3><p>{_e(it["text"])}</p></template><div class="sg-row-m"><p>{_e(it["text"])}</p></div></li>' for i, it in enumerate(_pt["why"]["items"]))
_W0 = _pt["why"]["items"][0]
def _pt_cta(c):
    if c.get("form"):
        return f'<button type="button" class="btn" data-variant="shift" data-tone="navy" data-form="{_e(c["form"])}"><span class="btn-label">{_e(c["label"])}</span></button>'
    return f'<a class="btn" data-variant="shift" data-tone="navy" href="{_e(c["href"])}"><span class="btn-label">{_e(c["label"])}</span></a>'
_TT = _pt["tiers"]
def _pt_col(i, t):
    lists = "".join(f'<div class="pt-list"><h4>{h}</h4><ul>{"".join(f"<li>{_e(x)}</li>" for x in xs)}</ul></div>' for h, xs in (("Benefits", t["benefits"]), ("Requirements", t["reqs"])))
    return (f'<li class="pt-tier" data-tone="{("b2", "b3", "b4")[i % 3]}"><div class="pt-tier-head"><span class="pt-tier-n">{i + 1:02d}</span>'
            f'<h3>{_e(t["name"])}</h3><p>{_e(t["audience"])}</p></div><div class="pt-tier-body"><p class="pt-use">{_e(t["use"])}</p>{lists}'
            f'<div class="pt-tier-cta">{_pt_cta(t["cta"])}</div></div></li>')
_pttiers = "".join(_pt_col(i, t) for i, t in enumerate(_TT["items"]))
_ptnums = "".join(f'<li><b>{_e(s["big"])}</b><span>{_e(s["label"])}</span><em>{_e(s["src"])}</em></li>' for s in _pt["nums"])
_Q = _pt["quote"]
_pttypes = "".join(f'<li><div class="pt-type-img"><img src="{it["img"]}" alt="" loading="lazy" decoding="async"></div><h3>{_e(it["title"])}</h3><p>{_e(it["text"])}</p></li>' for it in _pt["types"]["items"])
# each step is a photo block with its number on the image and the copy in a container along the bottom (no photo yet: a skeleton)
_ptsteps = "".join(f'<li class="pt-step">' + (f'<img class="pt-step-img" src="{it["img"]}"' + (f' srcset="{it["img"].replace("-1080.", "-640.")} 640w, {it["img"]} 1080w, {it["img"].replace("-1080.", "-1600.")} 1600w" sizes="(max-width: 760px) 100vw, 34vw"' if it["img"].endswith("-1080.webp") else "") + ' alt="" loading="lazy" decoding="async">' if it.get("img") else '<span class="pt-step-img cr-skel"></span>') + f'<span class="pt-step-n">{i + 1}</span><div class="pt-step-box"><h3>{_e(it["title"])}</h3><p>{_e(it["text"])}</p></div></li>' for i, it in enumerate(_pt["steps"]["items"]))
_PLUS = '<svg class="pt-pm" viewBox="0 0 16 16" aria-hidden="true"><path class="pt-pm-v" d="M8 2v12"/><path d="M2 8h12"/></svg>'
_ptfaq = "".join(f'<li><details{" open" if i == 0 else ""}><summary><span>{_e(f["q"])}</span>{_PLUS}</summary><p>{_e(f["a"])}</p></details></li>' for i, f in enumerate(_pt["faq"]["items"]))
pthead = head.replace("</head>", '  <link rel="stylesheet" href="careers.css?v={V}" />\n  <link rel="stylesheet" href="segments.css?v={V}" />\n  <link rel="stylesheet" href="demo-modal.css?v={V}.2" />\n  <link rel="stylesheet" href="partners.css?v={V}" />\n</head>')
pthead = re.sub(r'<meta name="description" content="[^"]*"', f'<meta name="description" content="{_e(_pt["meta"])}"', pthead)
pthead = re.sub(r'<meta property="og:title" content="[^"]*"', f'<meta property="og:title" content="{_e(_pt["seo_title"])} | Avoca"', pthead)
pthead = re.sub(r'<meta property="og:description" content="[^"]*"', f'<meta property="og:description" content="{_e(_pt["meta"])}"', pthead)
partners = pthead.replace("{TITLE}", f'{_e(_pt["seo_title"])} | Avoca') + "\n" + top.replace('<body class="cms">', '<body class="cms cr-body sg-body pt-body">') + f"""
  <main class="cr-page sg-page pt-page">
    <section class="cr-hero sg-hero" aria-labelledby="ptTitle">
      <div class="sg-hero-in">
        <h1 class="cr-title sg-title" id="ptTitle"><span class="sg-hi">{_e(_PH["title_top"])}</span><br>{_e(_PH["title_bottom"])}</h1>
        <div class="cr-lede sg-lede"><p><b>{_e(_PH["eyebrow"])}.</b> {_e(_PH["sub"])}</p><div class="sg-ctas">{_sgbtn(_PH["cta"]["label"], _PH["cta"]["href"])}{_sgbtn(_PH["cta2"]["label"], _PH["cta2"]["href"], "cream")}</div></div>
      </div>
      <div class="cr-strip sg-strip" aria-hidden="true">
          {_ptstrip}
      </div>
    </section>
    <section class="cr-backers sg-logos" aria-labelledby="ptLogos">
      <div class="cr-backers-in">
        <div class="cr-backers-head"><h2 id="ptLogos">{_e(_pt["logos"]["title"])}</h2><p>{_e(_pt["logos"]["body"])}</p></div>
        <ul class="cr-logos" data-n="{len(_pt["logos"]["items"])}">{_ptlogos}</ul>
      </div>
    </section>
    <section class="cr-values sg-pillars pt-why" aria-labelledby="ptWhy">
      <ul class="cr-vrows" role="list">{_ptwhy}</ul>
      <div class="cr-vside sg-side">
        <h2 id="ptWhy">{_e(_pt["why"]["title"])}</h2>
        <div class="cr-vtext sg-side-out" id="sgSide" aria-live="polite"><h3>{_e(_W0["title"])}</h3><p>{_e(_W0["text"])}</p></div>
      </div>
    </section>
    <section class="sg-sec pt-steps" aria-labelledby="ptSteps">
      <div class="cr-wrap">
        <h2 class="sg-h2" id="ptSteps">{_e(_pt["steps"]["title"])}</h2>
        <ol class="pt-step-list">{_ptsteps}</ol>
        <ul class="sg-num-list pt-nums" aria-label="Results">{_ptnums}</ul>
      </div>
    </section>
    <section class="sg-sec pt-tiers" aria-labelledby="ptTiers">
      <div class="cr-wrap">
        <div class="pt-head" id="tiers"><h2 class="sg-h2" id="ptTiers">{_e(_TT["title"])}</h2><p>{_e(_TT["body"])}</p></div>
        <ol class="pt-tier-grid">{_pttiers}</ol>
      </div>
    </section>
    <section class="sg-sec pt-types" aria-labelledby="ptTypes">
      <div class="cr-wrap">
        <div class="pt-head"><h2 class="sg-h2" id="ptTypes">{_e(_pt["types"]["title"])}</h2><p>{_e(_pt["types"]["body"])}</p></div>
        <ul class="pt-type-grid">{_pttypes}</ul>
      </div>
    </section>
    <section class="cr-team sg-story" aria-labelledby="ptQuote">
      <div class="sg-st-bgs" aria-hidden="true"><div class="sg-st-bg is-on"><img src="{_Q["img"]}" alt="" loading="lazy" decoding="async"></div></div>
      <h2 class="sg-st-title" id="ptQuote">{_e(_Q["title"])}</h2>
      <div class="cr-team-quote sg-quote">
        <figure class="cr-q sg-q is-on pt-q"><img class="pt-q-logo" src="{_Q["logo"]}" alt="{_e(_Q["name"])}" width="126" height="65"><div class="pt-q-body"><span class="pt-qmark" aria-hidden="true"><svg viewBox="0 0 448 512"><path fill="currentColor" d="M0 216C0 149.7 53.7 96 120 96l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64L0 216zm256 0c0-66.3 53.7-120 120-120l8 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-8 0c-30.9 0-56 25.1-56 56l0 8 64 0c35.3 0 64 28.7 64 64l0 64c0 35.3-28.7 64-64 64l-64 0c-35.3 0-64-28.7-64-64l0-136z"/></svg></span><blockquote>{_e(_Q["text"])}</blockquote><figcaption><b>{_e(_Q["by"].split(", ", 1)[0])}</b>{_e(_Q["by"].split(", ", 1)[1])}</figcaption></div></figure>
      </div>
    </section>
    <section class="sg-sec pt-faq" aria-labelledby="ptFaq">
      <div class="cr-wrap pt-faq-in">
        <div class="pt-head"><h2 class="sg-h2" id="ptFaq">{_e(_pt["faq"]["title"])}</h2><p>{_e(_pt["faq"]["body"])}</p><a class="btn" data-variant="shift" data-tone="navy" data-size="lg" href="{_pt["faq"]["href"]}"><span class="btn-label">{_e(_pt["faq"]["button"])}</span></a></div>
        <ul class="pt-faq-list">{_ptfaq}</ul>
      </div>
    </section>
  </main>

{footer}
  <dialog class="pt-modal" id="ptModal" aria-labelledby="ptModalTitle">
    <div class="pt-modal-bar"><h2 id="ptModalTitle">Partner application</h2><button type="button" class="pt-modal-x" aria-label="Close" data-close><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button></div>
    <iframe title="Partner application form" loading="lazy"></iframe>
  </dialog>
  <script src="btn.js?v=25"></script>
  <script src="nav.js?v=1794969015"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js"></script>
  <script src="lottie-icons.js?v={{V}}"></script>
  <script src="careers.js?v={{V}}"></script>
  <script src="segments.js?v={{V}}"></script>
  <script src="demo-modal.js?v={{V}}"></script>
  <script src="partners.js?v={{V}}"></script>
  <script src="sky.js?v=1"></script>
  <script src="stripes.js"></script>
  <script src="footer-mark.js?v=7"></script>
  <script src="mobile.js?v=55"></script>
</body>
</html>
"""
open("partners.html", "w").write(partners.replace("{V}", V))
print("built partners.html")

# ---------------- Referral program: the partners page's system (careers.css + segments.css + partners.css) on the live
# /refer structure: hero -> submit a referral (steps left, two-step form right) -> how the rewards work -> partner logos
# with the terms link. Copy in data/refer.json. The form is a prototype like the demo form: nothing is submitted.
_rf = _json.load(open("data/refer.json"))
_RH, _RS, _RR, _RL = _rf["hero"], _rf["submit"], _rf["rewards"], _rf["logos"]
_RF_ICONS = ['<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 3 10.5l7 2.5 2.5 7L21 3Z"/><path d="m10 13 4.5-4.5"/></svg>',
             '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14"/><path d="m10 9 5 3-5 3V9Z"/></svg>',
             '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h18v12H3z"/><path d="M3 11h18M8 15h3"/></svg>']
_rfsteps = "".join(f'<li><span class="rf-ic">{_RF_ICONS[i % 3]}</span><p>{_e(t)}</p></li>' for i, t in enumerate(_RS["steps"]))
def _rf_field(name, ph, typ="text", req=True, auto="", wide=False):  # the demo form's field: placeholder only, no label above
    return (f'<label class="cta-f{" cta-wide" if wide else ""}"><input type="{typ}" name="{name}" placeholder="{_e(ph)}" aria-label="{_e(ph)}"'
            f'{" required" if req else ""}{f" autocomplete={chr(34)}{auto}{chr(34)}" if auto else ""}></label>')
_RFF = _RS["form"]
_rfform = f"""<div class="rf-card" data-step="1">
          <div class="rf-prog" aria-hidden="true"><i></i><i></i></div>
          <form class="rf-step" data-n="1" novalidate>
            <h3>{_e(_RFF["you"])}</h3>
            <div class="cta-fields">{_rf_field("name", "Full name", auto="name")}{_rf_field("email", "Email", "email", auto="email")}{_rf_field("phone", "Phone number (optional)", "tel", False, "tel")}{_rf_field("company", "Company name", auto="organization")}</div>
            <p class="rf-err" hidden>Add in the required fields.</p>
            <button class="btn" data-variant="block" data-blk="full" data-blk-lock data-tone="navy" data-size="lg" type="submit"><span class="btn-label">{_e(_RFF["next"])}</span>{BLK}</button>
          </form>
          <form class="rf-step" data-n="2" hidden novalidate>
            <h3>{_e(_RFF["them"])}</h3>
            <div class="cta-fields">{_rf_field("ref_name", "Their full name")}{_rf_field("ref_email", "Their email", "email")}{_rf_field("ref_phone", "Their phone number (optional)", "tel", False)}{_rf_field("ref_company", "Their company name")}</div>
            <p class="rf-err" hidden>Add in the required fields.</p>
            <button class="btn" data-variant="block" data-blk="full" data-blk-lock data-tone="navy" data-size="lg" type="submit"><span class="btn-label">{_e(_RFF["send"])}</span>{BLK}</button>
            <button class="rf-back" type="button">Back</button>
          </form>
          <div class="rf-done" hidden><h3>{_e(_RFF["done_title"])}</h3><p>{_e(_RFF["done_body"])}</p></div>
        </div>"""
_rfrewards = "".join(f'<li class="rf-rw" data-tone="{("b2", "b3")[i % 2]}"><div class="rf-rw-head"><div><h3>{_e(it["name"])}</h3><p>{_e(it["per"])}</p></div><b>{_e(it["amount"])}</b></div><p class="rf-rw-text">{_e(it["text"])}</p></li>' for i, it in enumerate(_RR["items"]))
_rflogos = "".join(f'<li><img src="{l["src"]}" alt="{_e(l["name"])}" loading="lazy"></li>' for l in _pt["logos"]["items"])
rfhead = head.replace("</head>", '  <link rel="stylesheet" href="careers.css?v={V}" />\n  <link rel="stylesheet" href="segments.css?v={V}" />\n  <link rel="stylesheet" href="demo-modal.css?v={V}.2" />\n  <link rel="stylesheet" href="partners.css?v={V}" />\n  <link rel="stylesheet" href="refer.css?v={V}" />\n</head>')
rfhead = re.sub(r'<meta name="description" content="[^"]*"', f'<meta name="description" content="{_e(_rf["meta"])}"', rfhead)
rfhead = re.sub(r'<meta property="og:title" content="[^"]*"', f'<meta property="og:title" content="{_e(_rf["seo_title"])} | Avoca"', rfhead)
rfhead = re.sub(r'<meta property="og:description" content="[^"]*"', f'<meta property="og:description" content="{_e(_rf["meta"])}"', rfhead)
refer = rfhead.replace("{TITLE}", f'{_e(_rf["seo_title"])} | Avoca') + "\n" + top.replace('<body class="cms">', '<body class="cms cr-body sg-body pt-body rf-body">') + f"""
  <main class="cr-page sg-page pt-page rf-page">
    <section class="cr-hero sg-hero rf-hero" aria-labelledby="rfTitle">
      <div class="sg-hero-in">
        <h1 class="cr-title sg-title" id="rfTitle">{_e(_RH["title_top"])}<br><span class="sg-hi">{_e(_RH["title_bottom"])}</span></h1>
        <div class="cr-lede sg-lede"><p><b>{_e(_RH["eyebrow"])}.</b> {_e(_RH["sub"])}</p><div class="sg-ctas">{_sgbtn(_RH["cta"]["label"], _RH["cta"]["href"])}{_sgbtn(_RH["cta2"]["label"], _RH["cta2"]["href"], "cream")}</div></div>
      </div>
    </section>
    <section class="sg-sec rf-submit" id="refer" aria-labelledby="rfSubmit">
      <div class="cr-wrap rf-submit-in">
        <div class="rf-intro">
          <p class="rf-eyebrow">{_e(_RS["eyebrow"])}</p>
          <h2 class="sg-h2" id="rfSubmit">{_e(_RS["title"])}</h2>
          <p class="rf-lead">{_e(_RS["body"])}</p>
          <ol class="rf-steps">{_rfsteps}</ol>
        </div>
        {_rfform}
      </div>
    </section>
    <section class="sg-sec rf-rewards" aria-labelledby="rfRewards">
      <div class="cr-wrap">
        <div class="pt-head"><h2 class="sg-h2" id="rfRewards">{_e(_RR["title"])}</h2><p>{_e(_RR["body"])}</p></div>
        <ul class="rf-rw-grid">{_rfrewards}</ul>
      </div>
    </section>
    <section class="cr-backers sg-logos rf-logos" aria-labelledby="rfLogos">
      <div class="cr-backers-in">
        <div class="cr-backers-head"><h2 id="rfLogos">{_e(_RL["title"])}</h2><p><a class="rf-terms" href="{_RL["terms_href"]}">{_e(_RL["terms"])}</a></p></div>
        <ul class="cr-logos" data-n="{len(_pt["logos"]["items"])}">{_rflogos}</ul>
      </div>
    </section>
  </main>
{footer}
  <script src="btn.js?v=25"></script>
  <script src="nav.js?v=1794969015"></script>
  <script src="careers.js?v={{V}}"></script>
  <script src="segments.js?v={{V}}"></script>
  <script src="demo-modal.js?v={{V}}"></script>
  <script src="refer.js?v={{V}}"></script>
  <script src="footer-mark.js?v=7"></script>
  <script src="mobile.js?v=55"></script>
</body>
</html>
"""
refer = refer.replace('  <script src="segments.js', '  <script src="free-email-domains.js?v=1" defer></script>\n  <script src="cta-form.js?v=19"></script>\n  <script src="segments.js', 1)
open("refer.html", "w").write(refer.replace("{V}", V))
print("built refer.html")

# ---------- Press Kit (press-kit.html): logos (assets/press/ from build-press-assets.py), colour, type, icons, company ----------
def _pk_rgb(h): return tuple(int(h[k:k + 2], 16) for k in (1, 3, 5))
def _pk_cmyk(h):
    r, g, b = (x / 255 for x in _pk_rgb(h)); k = 1 - max(r, g, b)
    if k >= 1: return "0, 0, 0, 100"
    return ", ".join(str(round(v * 100)) for v in ((1 - r - k) / (1 - k), (1 - g - k) / (1 - k), (1 - b - k) / (1 - k), k))
_PK_COLORS = [  # name, hex, text on it, what it's for, size
    ("Avoca Blue", "#0072CE", "#FFFFFF", "Actions, links and active states.", "lg"),
    ("Navy", "#0D204F", "#EFE8DC", "Type, dark sections and hard shadows.", "lg"),
    ("Light Blue", "#7FBCF0", "#0D204F", "The light end of the blue ombre.", ""),
    ("Deep Blue", "#0B4A9E", "#FFFFFF", "The step between Avoca Blue and navy.", ""),
    ("Parchment", "#EFE8DC", "#0D204F", "Page ground and muted panels.", ""),
    ("Orange", "#F35920", "#0D204F", "The one warm accent, used sparingly.", ""),
]
_PK_COPY_ICON = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M216,32H88a8,8,0,0,0-8,8V80H40a8,8,0,0,0-8,8V216a8,8,0,0,0,8,8H168a8,8,0,0,0,8-8V176h40a8,8,0,0,0,8-8V40A8,8,0,0,0,216,32ZM160,208H48V96H160Zm48-48H176V88a8,8,0,0,0-8-8H96V48H208Z"/></svg>'
_PK_DL_ICON = '<svg viewBox="0 0 256 256" aria-hidden="true"><path fill="currentColor" d="M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Zm-101.66,5.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z"/></svg>'

def _pk_swatch(name, hx, on, use, size):
    r, g, b = _pk_rgb(hx)
    codes = [("HEX", hx), ("RGB", f"{r}, {g}, {b}"), ("CMYK", _pk_cmyk(hx))]
    rows = "".join(f'<button type="button" data-copy="{v}"><span>{k}</span><b data-copy-label>{v}</b></button>' for k, v in codes)
    edge = ' data-edge' if hx in ("#EFE8DC", "#FFFFFF") else ''  # light swatches keep a rule so they read on the cream page
    return (f'<li class="pk-sw"{" data-size=" + chr(34) + size + chr(34) if size else ""}{edge} style="--c:{hx};--on:{on}">'
            f'<button type="button" class="pk-sw-chip" data-copy="{hx}" aria-label="Copy {name} {hx}">'
            f'<span class="hint" data-copy-label>Copy hex</span><b>{name}</b><small>{use}</small></button>'
            f'<div class="pk-sw-codes">{rows}</div></li>')

_PK_LOGOS = [("lockup", "Logo", "The mark and wordmark together. Use this by default."),
             ("mark", "Mark", "For small or square spaces: avatars, app icons, favicons."),
             ("wordmark", "Wordmark", "For tight horizontal spaces where the mark won't read.")]
_PK_WAYS = [("navy", "Navy", "var(--cream)", "var(--navy)"), ("blue", "Blue", "#fff", "var(--navy)"), ("white", "White", "var(--navy)", "var(--cream)")]  # never a black version
def _pk_tile(logo, way, label, ground, fg):
    f = f"assets/press/avoca-{logo}-{way}"
    dl = "".join(f'<a class="pk-chip pk-dl" href="{f}.{x}" download aria-label="Download {label.lower()} {x.upper()}">{x.upper()}{_PK_DL_ICON}</a>' for x in ("png", "svg", "eps"))
    return (f'<li class="pk-tile" style="--g:{ground};--fg:{fg}"><div class="pk-tile-art"><img src="{f}.svg" alt="Avoca {logo} in {label.lower()}" loading="lazy" /></div>'
            f'<div class="pk-tile-meta"><div class="pk-tile-dl">{dl}'
            f'<a class="pk-chip pk-all" href="assets/press/sets/avoca-{logo}-{way}.zip" download aria-label="Download all {label.lower()} files">{_PK_DL_ICON}<span>Download all</span></a></div></div></li>')
# shaded versions: the mark's outer petals fade toward navy (Figma: avoca-logo/shaded/*); three colourways each
_PK_LOGOS = [_PK_LOGOS[0], ("lockup-shaded", "Shaded logo", "The mark's outer petals fade to navy. For hero moments and large sizes."),
             _PK_LOGOS[1], ("mark-shaded", "Shaded mark", "The shaded mark on its own."), _PK_LOGOS[2]]
_PK_WAYS_SHADED = _PK_WAYS
_pk_logos = "".join(
    f'<div class="pk-logo-row" data-logo="{k}" aria-label="{t}" role="group">'
    f'<ul class="pk-tiles" data-n="3">{"".join(_pk_tile(k, w, l, g, f) for w, l, g, f in (_PK_WAYS_SHADED if k.endswith("shaded") else _PK_WAYS))}</ul></div>' for k, t, d in _PK_LOGOS)

# the Phosphor icons the site actually uses: product icons (CP_PICON), industry icons and section icons (snapshot in data/press-icons.json)
import json as _pkj
_PK_ICON_GROUPS = [("Products", [{"name": n, "svg": re.sub(r"^<svg[^>]*>|</svg>$", "", v)} for n, v in CP_PICON.items()])]
_pki = _pkj.load(open("data/press-icons.json"))
_PK_ICON_GROUPS += [("Industries", _pki["industries"]), ("Across the site", _pki["site"])]
def _pk_icon_li(it):
    code = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor">{it["svg"]}</svg>'
    return (f'<li><svg viewBox="0 0 256 256" aria-hidden="true" fill="currentColor">{it["svg"]}</svg><span>{_h.escape(it["name"])}</span>'
            f'<button type="button" class="pk-ico-copy" data-copy="{_h.escape(code)}" aria-label="Copy {_h.escape(it["name"])} SVG code">{_PK_COPY_ICON}<em data-copy-label>Copy SVG</em></button></li>')
# the animated (Lottie) icons the site uses: hover a tile to play it; the corner link downloads the Lottie JSON
_PK_LOTTIE = [("arrow-right", "Arrow", '<path d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/>'), ("play", "Play", '<path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/>')]
def _pk_lt_li(k, n, path):
    return (f'<li data-lt-host><svg viewBox="0 0 256 256" aria-hidden="true" fill="currentColor" data-lt="{k}">{path}</svg><span>{n}</span>'
            f'<a class="pk-ico-copy is-dl" href="assets/lottie/{k}.json" download="avoca-{k}.json" aria-label="Download {n.lower()} Lottie JSON">{_PK_DL_ICON}<em>JSON</em></a></li>')
_pk_lottie = f'<div class="pk-icon-group"><p class="pk-eyebrow">Animated <span>{len(_PK_LOTTIE)}</span></p><ul class="pk-icons">{"".join(_pk_lt_li(*t) for t in _PK_LOTTIE)}</ul></div>'
_pk_icons = _pk_lottie + "".join(
    f'<div class="pk-icon-group"><p class="pk-eyebrow">{g} <span>{len(items)}</span></p><ul class="pk-icons">{"".join(_pk_icon_li(it) for it in items)}</ul></div>'
    for g, items in _PK_ICON_GROUPS)

_PK_ABOUT = ("Avoca builds AI for home service businesses. Our founders, Tyson and Apurva, grew up answering phones for their moms' "
             "businesses and learned early that a missed call is a lost job. Avoca helps service pros win every job and grow on their own terms.")
_pk_btn = lambda label, href, tone="navy", extra="": f'<a class="btn" data-variant="shift" data-tone="{tone}" data-size="md" href="{href}"{extra}><span class="btn-label">{label}</span></a>'

pkhead = head.replace("</head>", '  <link rel="stylesheet" href="buttons.css?v={V}" />\n  <link rel="stylesheet" href="press-kit.css?v={V}" />\n</head>')

# the full press kit download: every logo file, plus colors, type and the about text as plain text
def _pk_build_zip():
    import zipfile, glob, os
    cols = "\n\n".join(f"{n}\n  HEX  {hx}\n  RGB  {', '.join(map(str, _pk_rgb(hx)))}\n  CMYK {_pk_cmyk(hx)}\n  {use}" for n, hx, _on, use, _s in _PK_COLORS)
    fonts = ("Special Gothic Condensed One: headlines, always uppercase\n  https://fonts.google.com/specimen/Special+Gothic+Condensed+One\n\n"
             "Instrument Sans: body in Medium 500, subheads in SemiBold 600. Never Regular.\n  https://fonts.google.com/specimen/Instrument+Sans\n\n"
             "Special Gothic Expanded One: big numbers and stats\n  https://fonts.google.com/specimen/Special+Gothic+Expanded+One\n\n"
             "Icons: Phosphor Icons, https://phosphoricons.com\n")
    with zipfile.ZipFile("assets/press/avoca-press-kit.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(glob.glob("assets/press/avoca-*.*")):
            ext = f.rsplit(".", 1)[-1]
            if ext in ("png", "svg", "eps"): z.write(f, f"avoca-press-kit/logos/{ext}/" + os.path.basename(f))
        z.writestr("avoca-press-kit/colors.txt", cols + "\n")
        z.writestr("avoca-press-kit/typography.txt", fonts)
        for g, items in _PK_ICON_GROUPS:  # the icons, as plain SVG files
            for it in items:
                slug = re.sub(r"[^a-z0-9]+", "-", it["name"].lower()).strip("-")
                z.writestr(f"avoca-press-kit/icons/{re.sub(r'[^a-z]+', '-', g.lower()).strip('-')}/{slug}.svg",
                           f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" fill="#0D204F">{it["svg"]}</svg>\n')
        for k, _n, _p in _PK_LOTTIE: z.write(f"assets/lottie/{k}.json", f"avoca-press-kit/icons/animated/{k}.json")
        z.writestr("avoca-press-kit/about.txt", _PK_ABOUT + "\n\nWebsite: https://www.avoca.ai\n")
_pk_build_zip()
# company facts: hover any one for a small copy button
def _pk_cp(text, what):
    return f'<button type="button" class="pk-cp" data-copy="{_h.escape(text)}" aria-label="Copy {_h.escape(what)}">{_PK_COPY_ICON}<em data-copy-label></em></button>'
def _pk_cpw(html, text, what): return f'<span class="pk-cpw">{html}{_pk_cp(text, what)}</span>'
# no banner or navbar on the press kit
_m_stmt = (_cr["hero"].get("mission") or " ".join(_cr["hero"]["title_top"] + _cr["hero"]["title_bottom"])) + "."  # every headline line, not just the first of each
presskit = pkhead.replace("{TITLE}", "Press Kit | Avoca") + "\n" + '<body class="cms pk-nonav">\n' + '''  <header class="pk-bar"><div class="pk-wrap pk-bar-in">
    <a href="index.html" class="pk-bar-logo" aria-label="Avoca home"><img src="assets/press/avoca-lockup-white.svg" alt="Avoca" /></a>
    <div class="pk-bar-acts">
      <a href="partners.html" class="pk-bar-ghost">Become a Partner</a>
      <a href="mailto:all@avoca.ai" class="btn-white btn" data-variant="shift" data-tone="cream" data-size="sm">Contact Us</a>
    </div>
  </div></header>
''' + f"""
  <main class="pk-page">
    <section class="pk-hero" aria-labelledby="pkTitle">
      <div class="pk-wrap pk-hero-in">
        <div class="pk-hero-copy"><h1 class="pk-title" id="pkTitle">Avoca Press Kit</h1>
        <p class="pk-lede">Avoca is the AI front office for the trades.</p>
        <div class="pk-ctas">{_pk_btn("Download Full Press Kit", "assets/press/avoca-press-kit.zip", "blue", " download")}<a class="btn pk-m-only" data-variant="shift" data-tone="cream" data-size="md" href="partners.html"><span class="btn-label">Become a Partner</span></a></div></div>
        <nav class="pk-toc" aria-label="Press kit sections"><a href="#logo"><span>Logo</span><svg class="pk-toc-ar" viewBox="0 0 256 256" aria-hidden="true" data-lt="arrow-right"><path fill="currentColor" d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg></a><a href="#color"><span>Color</span><svg class="pk-toc-ar" viewBox="0 0 256 256" aria-hidden="true" data-lt="arrow-right"><path fill="currentColor" d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg></a><a href="#type"><span>Typography</span><svg class="pk-toc-ar" viewBox="0 0 256 256" aria-hidden="true" data-lt="arrow-right"><path fill="currentColor" d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg></a><a href="#icons"><span>Icons</span><svg class="pk-toc-ar" viewBox="0 0 256 256" aria-hidden="true" data-lt="arrow-right"><path fill="currentColor" d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg></a><a href="#company"><span>Company</span><svg class="pk-toc-ar" viewBox="0 0 256 256" aria-hidden="true" data-lt="arrow-right"><path fill="currentColor" d="M221.66,133.66l-72,72a8,8,0,0,1-11.32-11.32L196.69,136H40a8,8,0,0,1,0-16H196.69L138.34,61.66a8,8,0,0,1,11.32-11.32l72,72A8,8,0,0,1,221.66,133.66Z"/></svg></a></nav>
      </div>
    </section>

    <section class="pk-sec" id="logo" aria-labelledby="pkLogo">
      <div class="pk-wrap">
        <div class="pk-head"><div><span class="pk-num">01</span><h2 class="pk-h2" id="pkLogo">Logo</h2></div><p>Every logo comes in three colors as PNG, SVG and EPS.</p></div>
        {_pk_logos}
        <div class="pk-rules">
          <div class="pk-rule-card"><h3 class="pk-h3">Clear space</h3><p>Keep a margin as tall as the wordmark around the logo, free of text and other marks.</p>
            <div class="pk-space"><div class="pk-space-box"><i class="t">x</i><i class="b">x</i><i class="l">x</i><i class="r">x</i><img src="assets/press/avoca-lockup-navy.svg" alt="" /></div></div></div>
          <div class="pk-rule-card"><h3 class="pk-h3">Keep it intact</h3><p>Use the files as they are.</p>
            <ul class="pk-donts">
              <li class="x-stretch"><div class="art"><img src="assets/press/avoca-lockup-navy.svg" alt="" /></div><span class="cap">Don't stretch it</span></li>
              <li class="x-recolor"><div class="art"><img src="assets/press/avoca-lockup-navy.svg" alt="" /></div><span class="cap">Don't recolor it</span></li>
              <li class="x-rotate"><div class="art"><img src="assets/press/avoca-lockup-navy.svg" alt="" /></div><span class="cap">Don't rotate it</span></li>
              <li class="x-busy"><div class="art"><img src="assets/press/avoca-lockup-navy.svg" alt="" /></div><span class="cap">Don't place it on busy grounds</span></li>
            </ul></div>
        </div>
      </div>
    </section>

    <section class="pk-sec" id="color" aria-labelledby="pkColor">
      <div class="pk-wrap">
        <div class="pk-head"><div><span class="pk-num">02</span><h2 class="pk-h2" id="pkColor">Color</h2></div><p>Avoca Blue and navy lead, parchment grounds the page, orange is the rare accent. Click any value to copy it.</p></div>
        <ul class="pk-swatches">{"".join(_pk_swatch(*c) for c in _PK_COLORS)}</ul>
        <div class="pk-ratio" role="img" aria-label="Rough balance: mostly parchment and white, then navy, then blue, a sliver of orange">
          <i style="--c:#EFE8DC;--w:38"></i><i style="--c:#FFFFFF;--w:16"></i><i style="--c:#0D204F;--w:24"></i><i style="--c:#0072CE;--w:10"></i><i style="--c:#7FBCF0;--w:4"></i><i style="--c:#0B4A9E;--w:4"></i><i style="--c:#F35920;--w:4"></i>
        </div>
        <ul class="pk-ratio-key"><li style="--c:#EFE8DC">Parchment</li><li style="--c:#FFFFFF">White</li><li style="--c:#0D204F">Navy</li><li style="--c:#0072CE">Blues</li><li style="--c:#F35920">Orange, 3 to 5%</li></ul>
      </div>
    </section>

    <section class="pk-sec" id="type" data-ground="dark" aria-labelledby="pkType">
      <div class="pk-wrap">
        <div class="pk-head"><div><span class="pk-num">03</span><h2 class="pk-h2" id="pkType">Typography</h2></div><p>A condensed display face for headlines, Instrument Sans for everything you read. All three are free on Google Fonts.</p></div>
        <div class="pk-type">
          <div class="pk-face"><div class="pk-face-art" style="font-family:var(--font-display)">AA</div><div class="pk-face-meta"><b>Special Gothic Condensed One</b><p>Headlines, always uppercase.</p><a class="pk-chip" href="https://fonts.google.com/specimen/Special+Gothic+Condensed+One" target="_blank" rel="noopener">{_PK_DL_ICON}Get the font</a></div></div>
          <div class="pk-face"><div class="pk-face-art" style="font-family:var(--font-sans);font-weight:500">Aa</div><div class="pk-face-meta"><b>Instrument Sans</b><p>Body in Medium 500, subheads in SemiBold 600. Never Regular.</p><a class="pk-chip" href="https://fonts.google.com/specimen/Instrument+Sans" target="_blank" rel="noopener">{_PK_DL_ICON}Get the font</a></div></div>
          <div class="pk-face"><div class="pk-face-art" style="font-family:var(--font-num)">01</div><div class="pk-face-meta"><b>Special Gothic Expanded One</b><p>Big numbers and stats.</p><a class="pk-chip" href="https://fonts.google.com/specimen/Special+Gothic+Expanded+One" target="_blank" rel="noopener">{_PK_DL_ICON}Get the font</a></div></div>
        </div>
        <div class="pk-specimen"><p class="d">Win every job</p><p class="s"><b>Instrument Sans SemiBold for subheads.</b> Instrument Sans Medium for body copy, set in navy on parchment.</p></div>
      </div>
    </section>

    <section class="pk-sec" id="icons" aria-labelledby="pkIcons">
      <div class="pk-wrap">
        <div class="pk-head"><div><span class="pk-num">04</span><h2 class="pk-h2" id="pkIcons">Icons</h2></div><p>Every icon is from Phosphor. These are the ones we use across products, industries and the site.</p></div>
        {_pk_icons}
        {_pk_btn("Download Phosphor Icons", "https://phosphoricons.com/assets/phosphor-icons.zip", "navy")}
      </div>
    </section>

    <section class="pk-sec" id="company" aria-labelledby="pkCompany">
      <div class="pk-wrap">
        <div class="pk-head"><div><span class="pk-num">05</span><h2 class="pk-h2" id="pkCompany">Company</h2></div><p>Who we are, what we believe and how to reach us.</p></div>
        <div class="pk-co">
          <div class="pk-co-card pk-co-about"><p class="pk-eyebrow">About</p><blockquote>{_PK_ABOUT}</blockquote><button type="button" class="pk-chip" data-copy="{_PK_ABOUT}">{_PK_COPY_ICON}<span data-copy-label>Copy text</span></button></div>
          <div class="pk-co-card pk-co-mission"><p class="pk-eyebrow">Mission</p><p class="pk-co-big">{_pk_cpw(_m_stmt, _m_stmt, "mission")}</p><p>{_pk_cpw(_e(_cr["hero"]["lede"]), _cr["hero"]["lede"], "mission line")}</p></div>
          <div class="pk-co-card pk-co-values"><p class="pk-eyebrow">Values</p><ol>{"".join(f'<li class="pk-cpw"><b>{_e(v["name"])}</b><p>{_e(v["text"])}</p>{_pk_cp(v["name"] + ": " + v["text"], v["name"])}</li>' for v in _cr["values"]["items"])}</ol></div>
          <div class="pk-co-card pk-co-contact"><p class="pk-eyebrow">Contact</p><dl>
            <dt>Phone</dt><dd>{_pk_cpw('<a href="tel:+19292053914">(929) 205-3914</a>', "(929) 205-3914", "phone number")}</dd>
            <dt>Email</dt><dd>{_pk_cpw('<a href="mailto:all@avoca.ai">all@avoca.ai</a>', "all@avoca.ai", "email")}</dd>
            <dt>Address</dt><dd>{_pk_cpw("55 5th Ave, Floor 17<br>New York, NY 10003", "55 5th Ave, Floor 17, New York, NY 10003", "address")}</dd>
            <dt>Website</dt><dd>{_pk_cpw('<a href="https://www.avoca.ai">avoca.ai</a>', "https://www.avoca.ai", "website")}</dd></dl></div>
          <div class="pk-co-card pk-co-investors"><p class="pk-eyebrow">Investors</p><p class="pk-co-lede">{_pk_cpw(_e(_cr["backers"]["body"]), _cr["backers"]["body"], "investors line")}</p><ul>{"".join(f'<li class="pk-cpw"><img src="{l["src"]}" alt="{_e(l["name"])}" loading="lazy">{_pk_cp(l["name"], l["name"])}</li>' for l in _cr["backers"]["logos"])}</ul></div>
        </div>
      </div>
    </section>
  </main>
{footer}
  <script src="btn.js?v=25"></script>
  <script src="nav.js?v=1794969015"></script>
  <script src="press-kit.js?v={{V}}"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js"></script>
  <script src="lottie-icons.js?v={{V}}"></script>
  <script src="footer-mark.js?v=7"></script>
  <script src="mobile.js?v=55"></script>
</body>
</html>
"""
open("press-kit.html", "w").write(presskit.replace("{V}", V))
print("built press-kit.html")

# ---------------- Attract (hand-built landing page, not generated here): the same site nav, phone menu and nav styles as
# every other page, written into its marked blocks so it follows index.html (Carey, Slack 2026-12-09) ----------------
_at = open("attract.html").read()
_at_css = "\n".join(re.search(rf'  <link rel="stylesheet" href="{f}(\?v=[^"]*)?" />', src).group(0) for f in ("buttons.css", "tokens.css", "visual.css", "styles.css", "nav.css", "mobile.css"))
_at_nav = f'''  <section class="hero hero-slim as-navwrap" aria-label="Avoca">
    <div class="hero-inner">
{nav}
    </div>
  </section>
{mmenu}'''
for _mk, _body in (("shared nav styles", _at_css), ("shared nav", _at_nav)):
    _at = re.sub(rf"(  <!-- {_mk}: [^\n]*-->\n).*?(  <!-- /{_mk} -->)", lambda m: m.group(1) + _body + "\n" + m.group(2), _at, count=1, flags=re.S)
open("attract.html", "w").write(_at)
print("built attract.html (shared nav)")


# ---------------- Vault (vault.html): sections taken off live pages, kept whole so they can be pulled back later.
# Each entry is tagged with the page it lived on and the day it came off. Gated by middleware.js (VAULT_PASSWORD) + noindex.
# To retire a section: cut its markup into archive/<page>-<name>.html and add a row to _VAULT. ----------------
_VAULT_HOME = [("Home", "index.html", "Dec 14, 2026", t, open(f"archive/{f}").read()) for f, t in (
    ("home-retro-masthead.html", "Retro carousel masthead (?era=retro)"), ("home-customers.html", "The AI partner for 1,000+ businesses"),
    ("home-industries-carousel.html", "Industries carousel (variant A)"), ("home-industries-grid.html", "Industries grid sliders (variant G)"),
    ("home-verticals.html", "Real Work for Real Technicians"), ("home-avo.html", "Avo at the centre"))]
_VAULT = [
    ("Home", "index.html", "Dec 11, 2026", "Turn every first call into a customer for life", open("archive/home-growth.html").read()),
    ("Home", "index.html", "Dec 15, 2026", "How Avoca catches the jobs that used to slip through the cracks (rings)", open("archive/home-rings.html").read()),
    ("Podcast", "podcast.html", "Dec 11, 2026", "Stories from the ground up (story band + episodes)", _pod_more),
    ("Changelog", "changelog.html", "Dec 14, 2026", "Avoca by the numbers (waiting on real figures)", _stats),
    ("Outbound", "outbound.html", "Dec 7, 2026", "What the data shows", _ob_data),
    ("Outbound", "outbound.html", "Dec 7, 2026", "ROI", _ob_roi),
] + _CP_VAULT + _VAULT_HOME + _VAULT_LATER
_vrows = "".join(f'''  <section class="vt-entry" id="vault-{i}">
    <header class="vt-tag"><span class="vt-from">From: <a href="{pg}">{name}</a> <code>{pg}</code></span><span class="vt-title">{_ph.escape(t)}</span><span class="vt-date">Removed {d}</span></header>
{html}
  </section>
''' for i, (name, pg, d, t, html) in enumerate(_VAULT))
_vidx = "".join(f'<li><a href="#vault-{i}"><b>{name}</b> {_ph.escape(t)} <span>{d}</span></a></li>' for i, (name, pg, d, t, html) in enumerate(_VAULT))
vault = head.replace("{TITLE}", "Vault | Avoca").replace("<head>", '<head>\n  <meta name="robots" content="noindex, nofollow">', 1).replace("</head>",
    '  <link rel="stylesheet" href="growth.css?v={V}" />\n' + _more_css + '''  <style>
    .vt-top{padding:calc(var(--nav-h,96px) + 48px) 40px 32px;max-width:1440px;margin:0 auto}
    .vt-top h1{font:600 clamp(40px,4vw,64px)/1 "Instrument Sans",sans-serif;color:var(--navy);letter-spacing:-.02em}
    .vt-top p{margin-top:12px;color:#5b6478;font-weight:500}
    .vt-top ol{list-style:none;margin-top:24px;display:grid;gap:6px}
    .vt-top li a{display:flex;gap:12px;padding:12px 16px;background:var(--cream-2);color:var(--navy);text-decoration:none;font-weight:500}
    .vt-top li span{margin-left:auto;color:#5b6478}
    .vt-entry{border-top:1px solid rgba(15,30,70,.15);margin-top:48px}
    .vt-tag{position:relative;z-index:20;display:flex;gap:16px;align-items:center;padding:10px 40px;background:var(--navy);color:#fff;font:500 14px/1.3 "Instrument Sans",sans-serif}
    .vt-tag a{color:#fff}.vt-tag code{opacity:.6;font-size:12px}.vt-title{opacity:.85}.vt-date{margin-left:auto;opacity:.7}
  </style>
</head>''') + "\n" + top + f'''
  <main class="vt">
  <div class="vt-top"><h1>Vault</h1><p>Sections taken off live pages, kept whole for later.</p><ol>{_vidx}</ol></div>
{_vrows}  </main>
''' + btail.replace("</body>", _more_js + "</body>")
open("vault.html", "w").write(vault.replace("{V}", V).replace("{{V}}", V))
print("built vault.html")

# ---------------- (Dec 15) Esteban: on phones the closing CTA is a Book a Demo button that opens the demo modal, so every page
# with the closing form carries the modal (pages that already have one keep theirs)
_dm_all = _sgmodal(_IND_MODAL)
for _f in sorted(glob.glob("*.html")):
    _p = open(_f).read()
    if _p.count('id="demoModal"') > 1 and "<!-- dm-all -->" in _p:  # a page built from index.html that brings its own modal
        _p = re.sub(r"\n?<!-- dm-all -->.*?<!-- /dm-all -->", "", _p, flags=re.S)
        open(_f, "w").write(_p)
        continue
    if 'class="cta-m"' not in _p or 'id="demoModal"' in _p or '<script src="cta-form.js' not in _p:
        continue
    if 'href="demo-modal.css' not in _p:
        _p = _p.replace("</head>", f'  <link rel="stylesheet" href="demo-modal.css?v={V}.2" />\n</head>', 1)
    _p = _p.replace('  <script src="cta-form.js', "<!-- dm-all -->" + _dm_all.replace("{V}", V).replace("{{V}}", V) + "<!-- /dm-all -->" + '\n  <script src="cta-form.js', 1)
    if 'src="demo-modal.js' not in _p:
        _p = _p.replace("</body>", f'  <script src="demo-modal.js?v={V}.5"></script>\n</body>', 1)
    open(_f, "w").write(_p)
    print(f"demo modal added: {_f}")

# (Dec 16) Esteban: demo forms block personal emails (cta-form.js avocaEmailErr): every page with the form script also loads the full list
for _f in sorted(glob.glob("*.html")):
    _p = open(_f).read()
    if re.search(r'<script src="/?cta-form\.js', _p) and "free-email-domains.js" not in _p:
        _p = re.sub(r'(<script src="(/?)cta-form\.js)', r'<script src="\2free-email-domains.js?v=1" defer></script>\n  \1', _p, count=1)
        open(_f, "w").write(_p)

# (Dec 15) Esteban: the photo-carousel demo modal is retired everywhere; every page gets the simple one-step card (industry pages' modal)
def _simplify_dm(p):
    i = p.find('<dialog class="dm"')
    if i < 0: return p
    j = p.index("</dialog>", i) + len("</dialog>")
    return p[:i] + _dm_simple(p[i:j]) + p[j:]
for _f in sorted(glob.glob("*.html")):
    _p = open(_f).read()
    _q = _simplify_dm(_p)
    if _q != _p: open(_f, "w").write(_q)

# ---------------- Live URLs (Dec 14): internal links -> www.avoca.ai paths, <base href="/"> on every page (see liveurls.py)
import liveurls as _lu
print(f"live URLs: relinked {_lu.relink_files(sorted(glob.glob('*.html')))} pages")

# (Dec 16) go-live SEO pass, always last: www.avoca.ai og/canonical tags, sitemap.xml, robots.txt (seo.py)
import seo as _seo
_seo.run()
