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
        # pages built from index.html's chrome inherit its head: always re-stamp this page's own stem
        t = re.sub(r'<meta name="avoca-page" content="[^"]*">', f'<meta name="avoca-page" content="{stem}">', t)
        # (Dec 14) consent + tracking, exactly as the live site's root layout (see consent.js): always the current block, first in <head>
        t = re.sub(r'\s*<script id="osano-preload">.*?<script src="/consent\.js\?v=\d+" defer></script>(\s*<style id="osano-widget-off">.*?</style>)?', "", t, flags=re.S)
        t = t.replace("<head>", "<head>\n" + CONSENT_HEAD, 1)
        if "ns.html?id=GTM" not in t:
            t = re.sub(r"(<body[^>]*>)", lambda m: m.group(1) + GTM_NOSCRIPT, t, count=1)
        if t != s: open(f, "w").write(t); n += 1
    return n

# <base href="/"> re-points "#id" links at "/", so this keeps in-page anchors on the page
HASH_JS = ('<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(\'a[href^="#"]\');'
           'if(!a||e.defaultPrevented)return;e.preventDefault();var h=a.getAttribute("href");if(h.length<2)return;'
           'var t=document.getElementById(decodeURIComponent(h.slice(1)));if(t){t.scrollIntoView({behavior:"smooth"});history.replaceState(null,"",h)}});</script>')

# ---- consent + tracking head (Dec 14): avoca-next OsanoHeadScripts.tsx + GTMHeadScript, in the same order. Osano's loader stub is the
# first script in the document; Consent Mode defaults run before any Google tag; GTM after them. osano.js itself loads deferred,
# like live's afterInteractive. Tracking IDs (GTM here, the rest in consent.js) only run on www.avoca.ai or with ?tracking=1.
import time as _t
_OSANO = "https://cmp.osano.com/Lv65TThgA6/518078e9-f2ac-4ad0-9f34-4d7cde38cac5/osano.js?v=" + str(int(_t.time()))
GTM_ID = "GTM-PVTB7CCB"
CONSENT_HEAD = f"""  <script id="osano-preload">
        (function (w, o, d) {{
          w[o] = w[o] || function () {{ w[o][d].push(arguments); }};
          w[o][d] = w[o][d] || [];
        }})(window, 'Osano', 'data');
  </script>
  <script id="google-consent-defaults">
        window.dataLayer = window.dataLayer || [];
        function gtag(){{window.dataLayer.push(arguments);}}
        gtag('consent', 'default', {{
          ad_storage: 'denied',
          ad_user_data: 'denied',
          ad_personalization: 'denied',
          analytics_storage: 'denied',
          functionality_storage: 'denied',
          personalization_storage: 'denied',
          security_storage: 'granted',
          wait_for_update: 500
        }});
  </script>
  <script>window.AVOCA_TRACK = location.hostname === "www.avoca.ai" || /[?&]tracking=1/.test(location.search);</script>
  <script id="gtm">if (window.AVOCA_TRACK)
      (function(w,d,s,l,i){{w[l]=w[l]||[];w[l].push({{'gtm.start':
      new Date().getTime(),event:'gtm.js'}});var f=d.getElementsByTagName(s)[0],
      j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
      'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
      }})(window,document,'script','dataLayer','{GTM_ID}');
  </script>
  <!-- (Dec 14) Lottie icons load as plain tags ahead of Osano: injected later (btn.js), Osano held them back and every arrow stayed static -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie_light.min.js" defer></script>
  <script src="/lottie-icons.js?v=7" defer></script>
  <script id="osano-cmp" src="{_OSANO}" defer></script>
  <script src="/consent.js?v=5" defer></script>
  <style id="osano-widget-off">.osano-cm-widget{{display:none!important}}</style>"""
GTM_NOSCRIPT = f'\n  <noscript><iframe title="Google Tag Manager" src="https://www.googletagmanager.com/ns.html?id={GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>'
