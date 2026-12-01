"""Builds customers.html (CMS home) and customer.html (CMS story) from index.html's shared chrome
(head, nav, mobile menu, industries ticker, Book a Demo, footer). Re-run after changing those parts of index.html."""
import re
src = open("index.html").read()
L = src.split("\n")
def block(start_pat, end_pat, inclusive=True):
    i = next(k for k, l in enumerate(L) if re.search(start_pat, l))
    j = next(k for k in range(i + 1, len(L)) if re.search(end_pat, L[k]))
    return "\n".join(L[i:j + 1 if inclusive else j])
head = src[:src.index("</head>")]
head = re.sub(r"<title>.*?</title>", "<title>{TITLE}</title>", head)
head = head.replace('<link rel="stylesheet" href="features/rings-lib.css?v=16" />\n', "")
head += '  <link rel="stylesheet" href="customers.css?v={V}" />\n</head>'
nav = block(r'<nav class="nav" id="siteNav"', r"^      </nav>")
nav = nav.replace('<a class="brand" href="#"', '<a class="brand" href="index.html"').replace('class="nav-link nav-item nav-customers">', 'class="nav-link nav-item nav-customers" href="customers.html">').replace('href="#" class="nav-link nav-item nav-customers"', 'class="nav-link nav-item nav-customers" href="customers.html"')
mmenu = block(r'<div class="m-menu" id="mMenu"', r"^  </div>")
ticker = block(r'<div class="ticker st-ticker"', r"^    </div>")
cta = block(r'<section class="cta"', r"^  </section>")
footer = block(r'<footer class="site-ft[^"]*">', r"</footer>")
footer = footer.replace("https://www.avoca.ai/blog", "blog.html")  # the Newsroom is built here now
footer = footer.replace("https://www.avoca.ai/try-avoca", "talk.html")  # Talk to our AI is built here now
footer = footer.replace("https://www.avoca.ai/media", "podcast.html")  # the podcast page is built here now
top = f'''<body class="cms">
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
tail = f'''
{cta}
{footer}
  <script src="btn.js?v=1"></script>
  <script src="nav.js?v=1794969000"></script>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>
  <script src="data/customers.js?v={{V}}"></script>
  <script src="customers.js?v={{V}}"></script>
  <script src="listen.js?v={{V}}"></script>
  <script src="cta-form.js"></script>
  <script src="stripes.js"></script>
  <script src="mobile.js?v=36"></script>
  <script src="devgrid.js?v=5"></script>
  <script src="tokens-model.js?v=2"></script>
  <script src="tokens-panel.js?v=5"></script>
  <script src="layout-editor.js?v=4"></script>
</body>
</html>
'''
V = "79"
home = head.replace("{TITLE}", "Customers | Avoca") + "\n" + top + '''
  <main class="cms-home" id="cmsHome">
    <section class="ch-hero bp" data-frame="on">
      <div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
      <div class="cms-wrap">
        <header class="ch-head"><h1>Our customers, their words</h1><p>The operators who run their front office on Avoca, in their own words and numbers.</p></header>
        <div class="ch-feature" id="chFeature"></div>
      </div>
    </section>
''' + ticker + '''
    <section class="ch-list bp" data-frame="on">
      <div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
      <div class="cms-wrap">
        <h2 class="ch-h2">The AI partner for 1,000+ businesses of every size and trade.</h2>
        <div class="ch-filters" id="chFilters" role="tablist" aria-label="Filter by product"></div>
        <div class="ch-grid" id="chGrid"></div>
      </div>
    </section>
    <section class="ch-trades bp" data-frame="on">
      <div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
      <div class="cms-wrap ch-trades-in">
        <div><h2 class="ch-h2">Built for every trade</h2><p>See how Avoca powers teams across the home services industry.</p></div>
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
          <div class="cs-media" id="csMedia"></div>
          <div class="cs-stats" id="csStats"></div>
          <article class="cs-body" id="csBody"></article>
        </div>
      </div>
    </section>
    <section class="cs-more bp" data-frame="on">
      <div class="bp-frame" aria-hidden="true"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div>
      <div class="cms-wrap"><h2 class="ch-h2">More Stories</h2><div class="mc-tags" id="csMoreTags" role="group" aria-label="Matching on"></div><p class="mc-empty" id="csMoreEmpty" hidden>Stories from home service teams running on Avoca.</p><div class="ch-grid mc-grid" id="csMore"></div></div>
    </section>
  </main>
''' + tail
guide = head.replace("{TITLE}", "Styles | Avoca").replace("</head>", '  <link rel="stylesheet" href="buttons.css?v={V}" />\n  <link rel="stylesheet" href="styles-page.css?v={V}" />\n</head>') + "\n" + '<body class="cms sg-body">\n' + '''
  <main class="sg-page"><div class="sg-app" id="sgRoot"></div></main>
''' + '''
  <script src="tokens-model.js?v={V}"></script>
  <script src="styles-page.js?v={V}"></script>
  <script src="mobile.js?v=36"></script>
</body>
</html>
'''
open("styles.html", "w").write(guide.replace("{V}", V))
open("customers.html", "w").write(home.replace("{V}", V))
open("customer.html", "w").write(story.replace("{V}", V))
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
        <div><h2 class="ch-h2">Built for every trade</h2><p>See how Avoca powers teams across the home services industry.</p></div>
        <div class="ch-trade-list" id="chTrades"></div>
      </div>
    </section>"""
SEARCH_ICO = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.4 10.4L14 14" stroke="currentColor" stroke-width="1.3"/></svg>'
blog_home = bhead.replace("{TITLE}", "Newsroom | Avoca") + "\n" + top + f"""
  <main class="blog-home" id="blogHome">
    <section class="bl-hero bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <header class="bl-head"><h1>Avoca Newsroom</h1><p>AI strategy, product updates and stories from the field.</p></header>
        <div id="blFeature"></div>
      </div>
    </section>
    <section class="bl-list bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap">
        <div class="bl-bar">
          <label class="bl-search">{SEARCH_ICO}<input type="search" id="blSearch" placeholder="Search" aria-label="Search articles" autocomplete="off"></label>
          <div class="bl-topics" id="blTopics" role="group" aria-label="Filter by topic"></div>
        </div>
        <p class="bl-empty" id="blEmpty" hidden>No articles match that yet. Try another topic or search.</p>
        <div class="bl-grid" id="blGrid"></div>
        <div class="bl-more" id="blMoreWrap"><button type="button" class="btn" data-variant="square" data-tone="navy" id="blMore">Load more</button></div>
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
            <p class="bp-dek" id="bpDek"></p>
            <dl class="bp-meta" id="bpMeta"></dl>
            <div class="bp-actions"><div id="lsSlot"></div><span id="bpCta"></span></div>
          </header>
          <div class="cs-rule" aria-hidden="true"><i></i><i></i></div>
          <figure class="bp-fig bp-lead" id="bpLead"></figure>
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

# ---------------- Talk to AI: same chrome (nav + footer); data from data/talk.js (fetch-talk.py), behaviour in talk.js ----------------
thead = head.replace("</head>", '  <link rel="stylesheet" href="talk.css?v={V}" />\n</head>')
ttail = f"""
{footer}
  <script src="btn.js?v=1"></script>
  <script src="nav.js?v=1794969000"></script>
  <script src="data/talk.js?v={{V}}"></script>
  <script src="talk.js?v={{V}}"></script>
  <script src="stripes.js"></script>
  <script src="mobile.js?v=36"></script>
</body>
</html>
"""
STEP_LABELS = ["Select Voice", "Add Your Info", "Receive a Call"]
steps = "".join(f'<li class="tk-step" data-step="{i}"><span class="tk-n">0{i}</span><span class="tk-l">{l}</span><i class="tk-dot" aria-hidden="true"></i></li>' for i, l in enumerate(STEP_LABELS, 1))
talk = thead.replace("{TITLE}", "Talk to Avoca's AI CSR | Avoca") + "\n" + top + f"""
  <main class="tk-page" id="talkPage">
    <section class="tk bp" data-frame="on">
      {FRAME}
      <div class="tk-in">
        <div class="tk-copy">
          <h1>Talk to Avoca's AI CSR</h1>
          <p class="tk-sub">Hear exactly what your customers hear.</p>
          <ol class="tk-steps" id="tkSteps" aria-label="Demo progress">{steps}</ol>
        </div>
        <div class="tk-stage">
          <img class="tk-sky" src="assets/sky-poster.jpg?v=2" alt="" aria-hidden="true">
          <div class="tk-tint" aria-hidden="true"></div>
          <div class="cardboard grain tk-grain" aria-hidden="true"></div>
          <div class="tk-panel" id="tkPanel" aria-live="polite"></div>
          <div class="stripes tk-stripes" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
        </div>
      </div>
    </section>
  </main>
""" + ttail
open("talk.html", "w").write(talk.replace("{V}", V))
print("built talk.html")

# ---------------- Podcast (Trade Secrets): same chrome; data from data/podcast.js (fetch-podcast.py), behaviour in podcast.js ----------------
phead = head.replace("</head>", '  <link rel="stylesheet" href="podcast.css?v={V}" />\n</head>')
ptail = f"""
{footer}
  <script src="btn.js?v=1"></script>
  <script src="nav.js?v=1794969000"></script>
  <script src="https://cdn.jsdelivr.net/npm/hls.js@1.5.13/dist/hls.min.js"></script>
  <script src="data/podcast.js?v={{V}}"></script>
  <script src="podcast.js?v={{V}}"></script>
  <script src="mobile.js?v=36"></script>
</body>
</html>
"""
ARR = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6h8M6.5 2.5L10 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>'
podcast = phead.replace("{TITLE}", "Trade Secrets: From the Ground Up | Avoca Podcast").replace('<body class="cms">', '<body class="cms pd-body">') + "\n" + top.replace('<body class="cms">', '<body class="cms pd-body">') + f"""
  <main class="pd-page" id="podPage">
    <section class="pd-head bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap pd-head-in">
        <div class="pd-title">
          <p class="pd-eb pd-in" data-g="top"><i aria-hidden="true"></i>The Avoca podcast · Season 1</p>
          <h1 class="pd-in" data-g="content">Trade Secrets:<br>From the Ground Up</h1>
          <p class="pd-dek pd-in" data-g="content">Avoca co-founder Tyson Chen sits down with the operators behind the best service businesses and asks how they actually did it.</p>
        </div>
        <div class="pd-listen pd-in" data-g="top">
          <span>Listen on</span><nav id="pdShow" aria-label="Listen on"></nav>
          <a class="btn" data-variant="square-fill" data-tone="cream" href="index.html">Explore Avoca</a>
        </div>
      </div>
    </section>
    <section class="pd-main bp" data-frame="on">
      {FRAME}
      <div class="cms-wrap pd-grid">
        <div class="pd-player">
          <div class="pd-video pd-in" data-g="content" id="pdVideo"></div>
          <div class="pd-now pd-in" data-g="content" id="pdNow"></div>
        </div>
        <div class="pd-list">
          <div class="pd-list-head pd-in" data-g="content"><span>All episodes</span><span id="pdCount"></span></div>
          <ol class="pd-eps" id="pdEps"></ol>
        </div>
      </div>
    </section>
  </main>
""" + ptail
open("podcast.html", "w").write(podcast.replace("{V}", V))
print("built podcast.html")
