"""Writes the redirects + rewrites in vercel.json: every redirect the live www.avoca.ai serves (avoca-next apps/website), so
nothing breaks when this site takes over the domain. Run: python3 build-redirects.py   (then check-redirects.py to test a deploy)

Sources audited Dec 14, 2026:
  - apps/website/next.config.ts on avoca-next main (static redirects, app hand-offs, simple-scheduler, /api, events, Ploy rewrites)
  - Sanity neepyjvo/production: "partner" docs (-> /<slug> aliases) and "redirectLink" docs (-> /r/<slug>)
  - in-page redirects: /about, /affiliate, /changelog/<slug>
  - Vercel project avoca-website: domain avoca.ai -> www.avoca.ai; no bulk redirects, no project routes
Deliberately not ported (this site has a real page there; live only redirects because it has none yet):
  "/events" -> "/", "/integrations" -> "/", bare "/enterprise" -> app (its sub-paths still hand off)."""
import json, os

R = []
def r(src, dst, perm=False, **kw): R.append({"source": src, "destination": dst, "permanent": perm, **kw})

# domain: avoca.ai -> www.avoca.ai (live does this in the Vercel project's Domains, 307; set it there too at cut-over)
r("/:path*", "https://www.avoca.ai/:path*", has=[{"type": "host", "value": "avoca.ai"}])

# simple scheduler: the marketing industry slugs stay on the site, every other path goes to the app
SS = ("construction|electrical|garage-door|handyman|home-cleaners|home-security|hvac|interior-designers|junk-removal|landscapers|"
      "lawn-care|movers|painters|pest-control|pet-sitting|plumbing|pool-maintenance|pressure-washers|restoration-services|roofing|window-cleaners")
r(f"/simple-scheduler/:segment({SS})/:rest+", "https://app.avoca.ai/simple-scheduler/:segment/:rest+")
r(f"/simple-scheduler/:segment((?!(?:{SS})$).+)", "https://app.avoca.ai/simple-scheduler/:segment")
r(f"/simple-scheduler/:segment((?!(?:{SS})$).+)/:rest*", "https://app.avoca.ai/simple-scheduler/:segment/:rest*")

# /api -> the app, except the live site's own API routes and this site's functions (api/pe-lead.js, api/vault-login.js)
r("/api", "https://app.avoca.ai/api")
OWN_API = "revalidate|customers|demo-call|twilio|try-avoca-lead|hubspot-fallback-lead|hubspot-try-ai-sync|internal|pe-lead|vault-login"
r(f"/api/:path((?!(?:{OWN_API})(?:/|$)).*)", "https://app.avoca.ai/api/:path")

# app hand-offs (/enterprise itself is this site's Enterprise page, so only its sub-paths go to the app)
for p in ["admin", "audio", "auth", "call", "emergency", "images", "invite", "team"]:
    r(f"/{p}/:path*", f"https://app.avoca.ai/{p}/:path*")
r("/enterprise/:path+", "https://app.avoca.ai/enterprise/:path+")

# retired event pages
r("/events/supermeeting-golf", "https://luma.com/7gqvj60s")
for s in ["leafguard-managers-meeting", "home-service-sales-summit", "nuve-networks-tour", "service-world-expo",
          "blue-collar-success-group", "roofing-process"]:
    r(f"/events/{s}", "/")

# static redirects (next.config.ts staticRedirects, in its order)
for src, dst, perm in [
    ("/go/hvac", "/go/ai-answering-service-hvac", False),
    ("/go/plumbing", "/go/ai-answering-service-plumbing", False),
    ("/go/home-services", "/go/ai-answering-service", False),
    ("/thumbtack", "https://thumbtack.avoca.ai/", False),
    ("/creatives", "https://www.notion.so/Creative-Bible-366f2b56d4d580c3a11de327aee9bbb1?source=copy_link", False),
    ("/partner-application", "/partnership-program", False),
    ("/referral-demo", "/refer-a-friend", False),
    ("/url-generator", "/internal/url-generator", False),
    ("/untitled", "/refer", False),
    ("/become-a-partner", "/refer", True),
    ("/recources/:path*", "/resources/:path*", False),
    ("/signin", "https://dashboard.avoca.ai/", False),
    ("/chat-widget.js", "https://app.avoca.ai/chat-widget.js", False),
    ("/chat-widget-v2.js", "https://app.avoca.ai/chat-widget-v2.js", False),
    ("/chat", "https://app.avoca.ai/chat", False),
    ("/redirect", "/internal/redirect", False),
    ("/avoca-plus", "/onyx", False),
    ("/terms-of-service", "/legal/terms-and-conditions", False),
    ("/privacy-policy", "/legal/privacy-policy", False),
    ("/integrations/service-titan", "/integrations/servicetitan", True),
    ("/r/hvac-2026-report", "https://drive.usercontent.google.com/uc?id=1b_7WRZWPqTyNtSHg2cwAU9JCJjQ7iWs2&export=download", False),
    ("/r/swe-ad", "/events?utm_source=Service+World+Expo", False),
    ("/demo-testing", "/demo", True),
    ("/r/video-card", "/demo", False),
    ("/r/hero-video", "/demo?utm_source=Demo+Video&utm_medium=video-campaign", False),
    ("/r/daveyoho", "/demo?utm_source=Dave+Yoho&utm_medium=newsletter", False),
    ("/r/tothepoint", "/demo?utm_source=To+The+Point", False),
    ("/r/conf-slide", "/demo?utm_source=WIHVAC&utm_medium=slides", False),
    ("/r/creative-newsletter-ad", "/demo?utm_source=WIHVAC&utm_medium=newsletter_ad", False),
    ("/r/service-world-expo-ad", "/demo?utm_source=Service+World+Expo&utm_medium=guide-ad", False),
    ("/r/demo-call", "/demo?utm_source=Nexstar&utm_medium=booth", False),
    ("/r/dave-yoho", "/demo?utm_source=Dave+Yoho&utm_medium=magazine_ad", False),
    ("/r/demo", "/demo", False),
    ("/r/test-page", "/demo", False),
]:
    r(src, dst, perm)

# Sanity short links (redirectLink docs) that have no static rule above
r("/r/bharat", "https://avoca.ai/clover")
r("/r/swe-vw", "/clover")

# in-page redirects on live
r("/about", "/careers", True)
r("/affiliate", "/refer")

# partner aliases /<slug> -> /partners/<slug> (Sanity "partner" docs, Dec 14)
PARTNERS = ("Yano aiforthetrades angi avoca bcsg bdr blue-collar certainpath clover contractor-staffing cstg dave-yoho david-boyd egia "
            "elite-call generac grosso home-service-freedom however-we-got-here hypepharm ihaci lennox nexstar nexstar-australia nextstar "
            "oao pcg peterman-brothers ppa rilla roman ryno sbe searchlight service-business-mastery service-nation service-scalers "
            "service-titan service-world-expo smartac standard-plumbing titanpro tnfr wihvac").split()
for s in PARTNERS:
    r(f"/{s}", f"/partners/{s}")

# ---- live content URLs -> this site's pages (Dec 14, launch). Rewrites keep the live URL; pages carry <base href="/">.
import liveurls
W = liveurls.rewrites()  # every page at its live path (talk -> /try-avoca, podcast -> /media, industry-hvac -> /industries/hvac, ...)
W.append({"source": "/changelog/:slug", "destination": "/changelog-post"})  # (was a redirect to /changelog#slug on live)
W.append({"source": "/events/:slug", "destination": "/event"})
W.append({"source": "/blog/:slug", "destination": "/blog-post"})
W.append({"source": "/customers/:slug", "destination": "/customer"})
W.append({"source": "/internal/thank-you", "destination": "/internal-thank-you"})  # live TryAvocaQuick pages
W.append({"source": "/internal/success", "destination": "/internal-success"})
W.append({"source": "/internal/unqualified", "destination": "/unqualified"})
W.append({"source": "/internal/raffle-success", "destination": "/raffle-success"})
for pf in sorted(os.listdir("data/partners")):
    if pf.endswith(".json"): W.append({"source": f"/partners/{pf[:-5]}", "destination": f"/partner-{pf[:-5]}"})
# unbuilt partner pages (alias targets above) fall back to the partners page
BUILT_P = {f[:-5] for f in os.listdir("data/partners") if f.endswith(".json")}
for s in PARTNERS:
    if s not in BUILT_P: r(f"/partners/{s}", "/partnership-program")
# live posts/stories this site has no copy of -> their index (otherwise the template renders empty)
def _js(f): t = open(f).read(); return json.loads(t[t.index("=") + 1:].strip().rstrip(";"))
_have = {"blog": {b["slug"] for b in _js("data/blog.js")}, "customers": {c["slug"] for c in _js("data/customers.js")}}
for u in json.load(open("data/site-index.json"))["sitemap"]:
    seg = [x for x in u.split("/") if x]
    if len(seg) == 2 and seg[0] in _have and seg[1] not in _have[seg[0]]: r(u, f"/{seg[0]}")
# industries: live slug -> built page (our file slug)
IND = {"automotive": "auto", "auto": "auto", "electrical": "electrical", "energy": "energy", "energy-and-fuel-delivery": "energy",
       "garage-door": "garage-door", "home-services": "home-services", "hvac": "hvac", "junk-removal": "junk-removal", "movers": "movers",
       "pest-control": "pest-control", "plumbing": "plumbing", "restoration-services": "restoration", "restoration": "restoration", "roofing": "roofing"}
UNBUILT_IND = ("construction dealership-service elite-call handyman home-cleaners home-improvement home-security interior-designers "
               "landscapers lawn-care painters pet-sitting pool-maintenance pools pressure-washers window-cleaners window-washers").split()
for live, ours in IND.items():
    assert os.path.exists(f"industry-{ours}.html"), ours
    W.append({"source": f"/industries/{live}", "destination": f"/industry-{ours}"})
for s in UNBUILT_IND: r(f"/industries/{s}", "/industries/home-services")
r("/industries", "/industries/home-services"); r("/industries-we-serve", "/industries/home-services")
# product x industry: /<product>/<industry> -> industry-<ind>-<product>.html; unbuilt industries -> the product page
PRODUCTS = "speed-to-lead inbound outbound web-chat simple-scheduler google-lsa coach human-in-the-loop direct-mail".split()
for p in PRODUCTS:
    for live, ours in IND.items():
        if os.path.exists(f"industry-{ours}-{p}.html"): W.append({"source": f"/{p}/{live}", "destination": f"/industry-{ours}-{p}"})
    for s in UNBUILT_IND: r(f"/{p}/{s}", f"/{p}")  # simple-scheduler: only its marketing slugs reach here (others hand off to the app above)
r("/analytics/:slug", "/analytics")
r("/customers/wilson-companies", "/customers"); r("/customers/the-wilson-companies", "/customers")  # (Dec 14, Ava) empty case study: title only, no story coming
r("/integrations/servicetitan", "/integrations")  # no integration detail pages yet  # no analytics x industry pages
# renamed / merged pages
r("/try", "/try-avoca")
W.append({"source": "/refer-a-friend", "destination": "/refer"})  # live serves both

# guard: a one-segment source must not shadow a page this site serves (Vercel runs redirects before files)
for x in R:
    seg = x["source"].strip("/").split("/")[0].split(":")[0].split("(")[0]
    if x["source"].count("/") == 1 and seg and seg != "api" and not x.get("has") and (os.path.exists(seg + ".html") or os.path.isdir(seg)):
        raise SystemExit(f"redirect would shadow a page: {x['source']}")

v = json.load(open("vercel.json"))
out = {"cleanUrls": True, "trailingSlash": False, "redirects": R,
       "rewrites": list({x["source"]: x for x in W}.values()) + [  # Ploy landing pages (go.avoca.ai) served under www.avoca.ai/start, as on live
           {"source": "/start/:path*", "destination": "https://go.avoca.ai/start/:path*"},
           {"source": "/_ploy_static/:path*", "destination": "https://go.avoca.ai/_ploy_static/:path*"},
           {"source": "/_ploy/:path*", "destination": "https://go.avoca.ai/_ploy/:path*"}],
       "headers": v.get("headers", [])}
with open("vercel.json", "w") as f: json.dump(out, f, indent=2); f.write("\n")
print(f"vercel.json: {len(R)} redirects, {len(out['rewrites'])} rewrites")
