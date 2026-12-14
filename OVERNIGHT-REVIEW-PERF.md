# Overnight perf review (Dec 11, 2026)

Report only. The one repo edit: `OVERNIGHT-REVIEW*.md` added to `.vercelignore`.

**Method.** Lighthouse 13.8 (headless Chrome, default simulated throttling), mobile + desktop, Performance only, run against **production** (avoca-homepage-prototype.vercel.app). Static audit of the local `v3` HTML/CSS/JS. curl for headers and 404s. Production is behind local: it still loads `tokens.css`, `compare.css`, `visual.css` and Google Fonts Inter, and local has `demo-modal.css/js`, which production doesn't have yet. Re-run after the next publish. Raw JSON is in the session scratchpad (not kept).

## Summary per page (production)

| Page | Mob score | Mob LCP | Mob CLS | Desk score | Desk LCP | Desk CLS | Bytes mob / desk | Main problem |
|---|---|---|---|---|---|---|---|---|
| index | 77 | 4.4 s | 0.13 | **72** | 1.2 s | **0.61** | 9.8 / 10.3 MB | 19 MB hero mp4; `data-era` set late (CLS) |
| industry-hvac | 79 | 4.3 s | 0.10 | 74 | 1.0 s | **0.61** | 9.5 / 15.7 MB | same as index, plus bento Mux clips |
| demo | 93 | 2.7 s | 0 | 99 | 0.7 s | 0 | **16.7 / 31.7 MB** | Mux film buffers 30 s at 1080p |
| customers | **71** | **7.4 s** | 0.02 | 90 | 2.0 s | 0.01 | 4.4 / 4.8 MB | JS-rendered hero, 300-500 KB JPGs, film loads at start |
| private-equity | 88 | 2.7 s | 0.13 | 98 | 0.7 s | 0.08 | 3.6 / 4.4 MB | **23 broken logos (404)**; 1.4 MB video preload=auto |
| mid-sized | 90 | 2.7 s | 0.10 | 100 | 0.7 s | 0.01 | 2.3 / 2.7 MB | render-blocking CSS |
| enterprise | 92 | 2.7 s | 0 | 98 | 0.7 s | 0.08 | 3.0 / 3.6 MB | 1.4 MB video preload=auto |
| inbound | 92 | 2.7 s | 0.02 | 83 | 1.0 s | 0.31 | 2.2 / 3.3 MB | hero frame shift; 450 KB TTF in iframe |
| coach | 94 | 2.5 s | 0 | 99 | 0.7 s | 0.05 | 3.1 / 3.4 MB | iframe TTF |
| outbound | 92 | 2.7 s | 0 | 83 | 1.0 s | 0.31 | 3.3 / 3.7 MB | hero frame shift; iframe TTF + Phosphor |
| speed-to-lead | 92 | 2.7 s | 0 | 99 | 0.7 s | 0.05 | 3.1 / 3.5 MB | iframe TTF |
| podcast | **45** | **7.0 s** | **0.84** | 80 | 1.3 s | 0.34 | 3.6 / 6.8 MB | copy filled by JS (CLS) |
| talk | 80 | 4.5 s | 0 | 98 | 1.1 s | 0 | 0.3 / 0.3 MB | render-blocking CSS (13 sheets for a takeover page) |
| compare-avoca-vs-broccoli | 82 | 3.0 s | 0.16 | 99 | 0.7 s | 0.05 | **31.4 / 31.7 MB** | early.js loads the Mux film at page load |
| blog | **51** | **7.9 s** | **0.58** | 73 | 1.6 s | 0.51 | **17.1 / 17.4 MB** | lead Mux video uncapped; list rendered by JS |
| partners | 75 | 5.3 s | 0 | 97 | 1.2 s | 0 | 2.8 / 3.1 MB | 300-500 KB JPGs; 4 broken logos |
| integrations | 90 | 2.9 s | 0.06 | 98 | 0.9 s | 0.02 | 0.8 / 1.1 MB | ships 331 KB `data/blog.js` |

TBT is 0-50 ms everywhere, so JS execution is not the problem. **Bytes (video), late layout (CLS) and render-blocking CSS are.**

## Fix first (top 10, by impact)

**1. early.js loads every film at page load (compare: 31 MB, customers: about 1.3 MB).**
`early.js` line 21: the IntersectionObserver callback calls `load()` before it checks `isIntersecting`, and IO always fires once on observe. That includes sections marked `hidden`.
Fix: `new IntersectionObserver(([e]) => { if (!e.isIntersecting) { v.pause(); return; } load(); if (!RM && user !== "pause") v.play().catch(() => {}); }, …)`.
Gain: about 28 MB off compare mobile and desktop, and about 1.3 MB off customers. All compare pages share this.

**2. Cap Mux HLS (demo 16-31 MB, blog 17 MB, hvac, podcast).**
The rendition ladder goes up to 1080p at 4.3 Mbps, and hls.js buffers 30 s by default. In `blog.js:78`, `capLevelToPlayerSize: false` forces the top rung.
Fix: share one config `{ capLevelToPlayerSize: true, maxBufferLength: 8, maxMaxBufferLength: 15 }` across `demo.js:92`, `early.js:14`, `blog.js:78` (also set `capLevelToPlayerSize` to true there), `podcast.js:37`, `stories.js:80/145`, `ind-bento.js:147` (already 10 s), `customers.js:176` and `careers.js:117`. For background loops, also append `?max_resolution=720p` (a Mux playback modifier) to the `.m3u8` URL.
Gain: demo 31 → about 5 MB, blog 17 → about 3 MB (blog mobile LCP 7.9 s should drop a lot), hvac −4 MB.

**3. Home hero mp4 is 19.3 MB (1080p, 2.8 Mbps, 55 s) on index and all 13 industry pages.**
`era.js:13` sets `assets/home-hero.mp4?v=4`, and the `<video>` has `preload="auto"`. Lighthouse sees 5.8 MB pulled in the first seconds on mobile, and the video is the LCP element.
Fix (pick one):
- (a) Re-encode: `ffmpeg -i home-hero.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 27 -preset slow -movflags +faststart home-hero-720.mp4`, which should come out around 5-7 MB. Add a 540p cut for `matchMedia("(max-width:760px)")`.
- (b) Switch to the `startMux()` path already in `era.js` (HLS with `capLevelToPlayerSize`).

Gain: about 4-5 MB less per home and industry visit on mobile, and faster LCP.

**4. Index and industry desktop CLS 0.61 (score 72 → about 95).**
`body[data-era="new"]` is set by `era.js`, which loads at the end of `<body>` (`index.html:643`). The retro `.hero-inner` lays out first, then everything moves.
Fix: in `index.html:42`, change `<body data-calm>` to `<body data-calm data-era="new">`. Industry pages inherit it when you rerun `build-pages.py`. `era.js:5` already overrides it for `?era=retro`.
Gain: CLS 0.61 → about 0 on 14 pages.

**5. 29 page images 404 on production because of `.vercelignore` `*.png`.**
- private-equity: all 16 `assets/pe-logos/*.png` and all 7 `assets/pe-firms/*.png`
- partners: `assets/partners/logo-{certainpath,clover,egia,elitecall}.png`
- `assets/customers/gbi-logo.png` (customers, demo, mid-sized, customers.js)
- `assets/customers/shipley-white.png` (customers.js)

Fix: preferably convert them to `.webp`/`.svg` (they're oversized anyway: `columbia-home-services.png` is 2560×2560 at 560 KB, `hometown-services.png` 4000 px, `turnpoint.png` 1920 px) and update the references in `data/*.json` / `build-pages.py`. The minimum fix is to add `!assets/pe-logos/*.png`, `!assets/pe-firms/*.png`, `!assets/partners/logo-*.png`, `!assets/customers/gbi-logo.png` and `!assets/customers/shipley-white.png` to `.vercelignore`.
Also: `stack.js` references `assets/v1/finale.mp4`, which doesn't exist locally either.

**6. Podcast CLS 0.84 / LCP 7.0 s, and blog CLS 0.58.**
`podcast.js:59` `renderCopy()` fills `#pdCopy` (empty in `build-pages.py:407`) after load, so the section grows. The blog list `.bl-list` is built by `blog.js` after the hero.
Fix: in `build-pages.py`, render the first episode's copy into `#pdCopy` and the first page of blog cards into `.bl-list`. The JS then only hydrates. Alternatively, give both a `min-height` that matches the final layout.
Gain: podcast mobile 45 → about 80, blog CLS → about 0.

**7. Cache headers: CSS and JS revalidate on every view.**
Production sends `cache-control: public, max-age=0, must-revalidate` for HTML/CSS/JS/JSON/TTF. Images and video get `max-age=86400` (1 day).
Fix in `vercel.json`:
- First give the few unversioned files a `?v=`: `layout.css`, `stripes.js`, `pause.js`, `h2-reveal.js`, `features/orbit.js`. Vercel `source` can't match query strings, so long-caching unversioned files would serve stale copies.
- Then add `/(.*)\.(css|js)` → `public, max-age=31536000, immutable`.
- Raise media to `max-age=2592000, stale-while-revalidate=604800`, and add `ttf|mp3|json|avif` to the media rule.
- Keep HTML at `max-age=0`.

Gain: repeat and second-page views skip all CSS/JS round trips (13-28 requests per page).

**8. Oversized images (about 1.4-1.9 MB wasted on home, about 1.5 MB on customers).**
- `assets/industries-lg/*.webp` are 1400-1600 px (2.2 MB total) but shown at 200-470 px in the home bento (`index.html`, 14 refs). Export 800 px copies and add `srcset`/`sizes`.
- On customers, these are full JPGs: `customers/genzryan-still.jpg` (514 KB, 1800 px), `brody-main.jpg` (367 KB), `gbi-main.jpg` (318 KB), `shipley-main.jpg` (224 KB), `segments/sila-unload.jpg` (235 KB), `gbi-tall.jpg` (215 KB). Convert them to WebP at 1200 px, which should land around 60-120 KB each.
- partners: `placeholders/unsplash-1609881583302…jpg` (522 KB), `partners/team.jpg` (308 KB), `type-*.jpg` (136-296 KB).
- PE: `segments/sila-crew.jpg` (311 KB), `champion-tech.jpg` (266 KB). `every-brand-review-first.jpg` is 2560×1920 but displayed at 721 px.

Fix: a one-off `cwebp -q 78 -resize 1200 0` pass, then swap the references in `data/*.json`, `customers.js:146` (`PAN_IMG`) and `build-pages.py`.

**9. Product hero iframes download a 876 KB TTF per page with no cache.**
`assets/{inbound,outbound,coach,speed-to-lead,…}/hero/anim.html` each `@font-face` their own `Inter-var.ttf` (10 copies; 448 KB over br). They also pull two Phosphor icon stylesheets plus woff2 from unpkg (about 150 KB per font).
Fix: put one `assets/fonts/Inter-var.woff2` (Latin subset, about 100 KB) in a shared path and point every `anim.html` at it. Better still, use the site's Instrument Sans. Inline the handful of Phosphor icons as SVG.
Gain: about 600 KB per product page, and it's cached across pages.

**10. Render-blocking CSS: 13-18 stylesheets, 420-790 KB raw, on every page.**
Lighthouse estimates 1.3-1.7 s mobile render-blocking savings on PE, mid-sized, enterprise and customers.
- `styles.css` (218 KB) is about 90% unused off the home page.
- `product/product.css` (47 KB), `ind-bento.css`, `ind-grid.css` and `features/rings-lib.css` are linked on every page but only used on home and industry pages.
- `segments.css` (136 KB) and `outbound.css` (117 KB) ride along on product pages.

Fix in `build-pages.py`:
- Only link home-only sheets on home and industry pages.
- Concatenate and minify each page type's sheets into one versioned bundle, for example `dist/sub.css?v={V}` (unminified CSS alone is 24-46 KB wasted per page).
- Inline `tokens-live.js` (803 B, the only parser-blocking head script) or add `defer` once the token editor allows it.

## The rest

- **hls.js (101 KB) loads eagerly** (`async`) on index, demo, customers, PE, hvac, podcast, compare, blog and integrations (twice on customers, blog and integrations). Load it inside each `load()` the first time a video nears the screen. Safari doesn't need it at all.
- **Chili Piper `concierge.js` (56 KB)** is injected at load by `cta-form.js:8-11` on every page with a form. Load it on the first focus of a form field instead.
- **`lottie_light` (40 KB)** is injected by `btn.js:73` at load on every page. That's fine, but it could wait for `requestIdleCallback`.
- **Enterprise and PE `.sg-view-video`** have `preload="auto"` (`build-pages.py:1522`), which pulls 1.4 MB below the fold. Switch to `preload="none"` and start it from `segments.js:140` on intersect. The source `every-brand-review.mp4` is 2560×1920; 1280 px would be about 400 KB.
- **`customers/early-adopters.mp4`** (16 MB, 1080p) is only a fallback for `data-src`. The Mux version is used now. Delete it or keep it ignored.
- **Customers LCP (7.4 s mobile):** the hero panel is rendered by `customers.js` (65 KB) before its image is requested. Add `<link rel="preload" as="image" href="assets/customers/<first>.webp" fetchpriority="high">` in the customers head, or server-render the first panel. There's no `fetchpriority` anywhere on the site.
- **`data/blog.js` (331 KB)** ships every post's full `html` (276 KB) to the blog list and integrations. Write a `data/blog-index.js` without `html` and `toc` for the list pages.
- **Google Fonts** loads Instrument Sans 400, which the design rules ban. Drop `400` from the URL in the shared head (`index.html`, so every page). `display=swap` and preconnect to gstatic with `crossorigin` are already there. Self-hosting the woff2 would remove two origins.
- **`topflight-logo.svg` / `cmp/switched/top-flight.svg`:** 360 KB of paths. Run `svgo` (likely under 40 KB).
- **`preconnect` to `stream.mux.com` and `cdn.jsdelivr.net`** sits on every page, including talk, partners, coach and inbound, which use neither. Emit it only where Mux is used.
- **Index loads the React product stack** (3 unpkg scripts plus `product.js`) with `rootMargin: "1800px"` (`index.html:661`). On mobile that fires almost at once. Use about 600px.
- **Missing `width`/`height`** on most `<img>`: index 182 of 199, hvac 193 of 210, integrations 109 of 116. Most are lazy logos in fixed boxes, so the CLS risk is small, but add them in the builders where the dimensions are known (`data/*.json` already carries `imgW`/`imgH` for blog).
- **Integrations:** only 34 of 116 images have `loading="lazy"`.
- **Inbound and outbound desktop CLS 0.27-0.31** on `.ob-film-frame` (`outbound.css:16/73/351`, three different `aspect-ratio` rules). The frame is resized as `outbound.js:103-120` sets the iframe height. Needs a look; one `aspect-ratio` per breakpoint plus a fixed iframe height should settle it.
- **Talk mobile LCP 4.5 s** is all render-blocking CSS: 13 sheets (528 KB raw) for a full-screen takeover. It only needs `styles.css` basics plus `talk.css`.
- **Product pages:** `assets/sky.mp4` (1.5 MB, 720p) autoplays as the LCP element. That's acceptable; a 480 kbps re-encode is already lean.
- **No compression issue:** Vercel serves br for HTML/CSS/JS/SVG/TTF.

## Caching snapshot (production)

| Type | cache-control | Encoding |
|---|---|---|
| HTML | `public, max-age=0, must-revalidate` | br |
| CSS / JS (with `?v=`) | `public, max-age=0, must-revalidate` | br |
| data/*.js | `public, max-age=0, must-revalidate` | br |
| jpg / webp / svg / mp4 | `public, max-age=86400, stale-while-revalidate=604800` (vercel.json) | br for svg |
| ttf (iframe fonts) | `public, max-age=0, must-revalidate` | br |
| Mux / Sanity / gstatic | long (CDN-controlled) | n/a |
