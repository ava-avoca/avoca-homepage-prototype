# Overnight review: Sanity + Mux media (Dec 11, 2026)

Internal. `.vercelignore` already carries `OVERNIGHT-REVIEW*.md`.
Nothing was written to Sanity. No site code was changed, no build ran, nothing was committed or deployed. The only writes were 7 new Mux assets (Job 2.3).

---

## Job 1: Sanity audit (project neepyjvo / production)

### 1. The compare fetch is broken: 3 live competitor pages never build (highest priority)
Sanity has **4 live competitorPage docs** (Broccoli, Hatch, Netic, SameDay), plus Podium (external) and Lace AI / Zyra (soon). Only `data/compare/avoca-vs-broccoli.json` exists, so the site has only `compare-avoca-vs-broccoli.html`.

I ran `page()` from `fetch-compare.py` on today's live query result, in memory with no files written:

| slug | result |
|---|---|
| avoca-vs-broccoli | OK |
| avoca-vs-hatch | `KeyError 'unit'`: headToHead has only `avoca` (no `them`, no `unit`) |
| avoca-vs-netic | `KeyError 'checklist'`: new proof kind `checklist` isn't in `KIND` |
| avoca-vs-sameday | `KeyError 'unit'` (same as Hatch) |

The fetch rewrites the Broccoli file first and then crashes on Hatch. `_competitors.json` is never rewritten, so the switcher still says "Sameday AI" while Sanity says "SameDay". `build-pages.py:827` catches the error, prints one line ("Sanity fetch skipped") and builds from the stale copy. The failure is silent in practice.

The Studio schema in the repo (`sanity/schemaTypes/competitorPage.ts`) has no `checklist` proof. The deployed schema has moved past the local copy.

Fixes (code, needs approval; not an image-param fix):
- `fetch-compare.py` `page()`: read headToHead sides with `.get` and skip a missing side. Change `h[s]["unit"]` to `h[s].get("unit", "")` and iterate only over sides present in `h`.
- Add a `checklist` kind: `KIND["checklist"] = "checklist"`, plus whatever fields it carries. The query has to project them (today it fetches only `quotes` for it). build-pages also needs a renderer for it.
- Wrap each page in try/except, write to a temp dir and move into place only when all pages succeed. Have build-pages print the full error, not the last 200 chars.
- Sync `sanity/schemaTypes/*.ts` with the deployed schema.

### 2. Query efficiency
All fetchers do the following:
- Use the public **apicdn** host.
- Send **no token**, so they're anonymous and see only published docs.
- Make one GROQ request each. There is no N+1 anywhere.

Findings:
- **API versions are mixed**: `v2024-01-01` (compare, blog, events, podcast, talk) and `v2023-10-01` (changelog). Pin one current date (e.g. `v2025-02-19`) and send `perspective=published` explicitly everywhere. Only changelog sends it today. The `!(_id in path("drafts.**"))` filters then become redundant, but they're harmless.
- `fetch-changelog.py` makes **2 requests** (entries, then all bodies, `QB`) over the same filter. Fold `"body": body[]{..., "u": asset->url, ...}` into the first query.
- Over-fetching that is fetched but never rendered:
  - `fetch-blog.py` pulls `thumbnail` url + dimensions for every post, but `blog.js:19` overwrites every `p.thumb` with an Unsplash photo. It also pulls full Portable Text `body` for every post. extract-blog needs that today, but it's the bulk of `data/blog-raw.json`.
  - `fetch-talk.py` pulls voice `img`: 5760 to 7728 px originals that `talk.js` never shows (it only uses `audio`, or local mp3s for the LOOK voices). Drop `"img"` from the projection.
  - `fetch-compare.py` `settings{...}` takes the whole doc, including `_rev` and timestamps. That's small (44 KB total, 31 ms) and fine, but an explicit projection would be cleaner.
- Only `fetch-compare.py` runs during a build. Blog, changelog, events, podcast and talk are manual, so their data can drift. Example: **`data/podcast.js` has episodes 1, 2, 4, 5, 6; Sanity has 6 published, and Ep 3 (Granite Comfort) is missing.** Rerun `python3 fetch-podcast.py`.

### 3. Image delivery (cdn.sanity.io)
There are 181 Sanity image URLs across the built pages. Runtime JS is fine: `customers.js`, `blog.js`, `changelog-post.js` and `events.js` all add `w=` + `auto=format`. Measured from Sanity with an AVIF-capable Accept header:
- **A bare URL gets no format negotiation.** PNG and JPG come back as the original file. Only HEIF is auto-converted.
- **`fm=jpg` overrides `auto=format`.** Example: `1a94d…png?w=1400&fm=jpg&q=80` is 164 KB JPEG. With `auto=format` instead it is 68 KB AVIF.

Fixes, all image-URL params only and safe. Listed for approval, not applied, because the working tree has other agents' uncommitted changes and a rebuild touches every page.

| # | Where (source) | Current | Change | Pages affected / saving |
|---|---|---|---|---|
| A | Customer logos emitted bare: `build-pages.py` `_bx_logo` fallback (l.730), `_bx_quote` (l.744), `_bx_said` (l.761), `_bento_stat` logo (l.703), `_ob_story` logo (l.2201, via `_pr_story` and outbound stories) | `src="{c["logo"]}"` | Add a helper `_lg = lambda u: u + "?w=360&auto=format" if "cdn.sanity.io" in u and "?" not in u and not u.endswith(".svg") else u` and wrap every `c["logo"]` / `s["logo"]` with it. Logos display at most 180 px wide and 30 to 72 px tall. | 49 bare URLs on analytics, coach, customers, demo, direct-mail, enterprise, google-lsa, inbound, mid-sized, outbound, private-equity, simple-scheduler, speed-to-lead, web-chat. **Lodi logo `5110d8…-1296x1296.png` is served at 659 KB** (google-lsa, inbound, mid-sized); with the change it is about 13 KB. All 6 logos together go from about 742 KB to about 67 KB. |
| B | `data/segments.json` (10 URLs) + `build-pages.py` l.793, 798, 803 | `?w=…&fm=jpg&q=80` | `?w=…&auto=format&q=80`. HEIF sources are safe: `auto=format` falls back to JPEG for browsers without AVIF/WebP (verified). | 37 URLs on the industry pages (13), enterprise, mid-sized, private-equity, coach and others. About 55 to 60% smaller per image. |
| C | `data/segments.json:1200` `dm-logo is-mono` | `?w=600&fm=png` | Optional: `?w=600&auto=format` (alpha is kept in WebP/AVIF). | Low value. |
| D | `events.js:12` | `${e.thumb}?w=…` | Use the `includes("?") ? "&" : "?"` guard like the other files. | No bug today (thumbs are bare). |

Already correct:
- The nav changelog spotlight (`?w=460&h=316&fit=crop&auto=format`, 46 pages, displayed 230×158).
- Case-study heroes (`_cimg`, `w=900/1400&auto=format`).
- Changelog body figures (`w=1600&auto=format`, with width/height from asset metadata).
- Mux posters (all carry `width=`).

Hotspot/crop: every image field the site reads (customer `heroImage` / `logoImage`, blog / event / changelog `thumbnail`, competitor `logo`) has **0 docs with crop or hotspot set** (queried). Nothing is lost today. The only server-side crop is the nav spotlight (`fit=crop`, centre). To future-proof, project `crop, hotspot` alongside `asset->url` and pass `rect=` / `fp-x` / `fp-y` with `fit=crop`.

Customers data (`data/customers.js` / `.json`, 18 stories) has no fetch script. It was hand-pulled, so it won't pick up Sanity edits.

### 4. Video fields stored in Sanity
- `customer.muxPlaybackId` is set on 6 customers (granite-comfort, aire-serv, call-dad, hl-bowman, my-plumber-plus, top-flight-electric). All are full 114 to 140 s films, ready and public. The site doesn't read this field: `data/customers.json` carries `youtubeId`, and `stories.js` hardcodes HL Bowman's ID.
- `mediaItem` (podcast): for Ep 1, 3, 4, 5 and 6, `hoverMuxPlaybackId` == `muxPlaybackId`. Both point to the "Hover Preview" clip, so there is no full-episode Mux stream; full episodes are on YouTube. Ep 2 has no hover clip, and its `muxPlaybackId` is "genzryan_preview", a 4K 28.9 s asset.
- `changelog.muxPlaybackId` is set on 22 entries, plus `inlineMuxVideo` in bodies. All are click-to-play, ready and public.
- `compareSettings.quotesVideo` = `3yc3s…` (the 63 s hero loop, see Job 2.4).

### 5. Drafts vs published
Raw counts: competitorPage has 1 draft, changelog 2, blogPost 4, event 14, and compareSettings / voice / hubspotField have none. The fetchers are anonymous and filter drafts, so no draft content leaks.

### 6. NO_SANITY=1 robustness
- Only `fetch-compare.py` is network-bound in the build (subprocess, 30 s timeout, all exceptions caught). With `NO_SANITY=1` the build is fully offline.
- **Weak spot:** a fetch that fails halfway leaves a mix of fresh and stale JSON. That is happening now (see §1).
- **Weak spot:** a competitor moved from `live` back to draft or `soon` keeps its old `data/compare/<slug>.json`, and the page keeps building. Prune files whose slug is no longer live.
- **Weak spot:** the failure message is easy to miss.

---

## Job 2: Mux video

### 2.1 / 2.2: Every Mux playback ID the site references
45 IDs were checked. All are **ready**, policy **public**, and none errored or is missing. Durations are in seconds.

| Playback ID | Asset title | Dur | Res | Page / role |
|---|---|---|---|---|
| `y6i7zoryusYRIUq00o3n2lfUXuP012GEC583OOOJw3Mm4` | homepage-loop-sila-services | 10.1 | 1080p | Homepage stories loop (stories.js), customers panel loop (customers.js), private-equity `data-mux` |
| `mB02QvuewYlR26fkzu780202R01WQq556fxH016ucXi17gQs` | homepage-loop-brody-pennell | 10.1 | 1080p | customers.html panel loop |
| `00lKnUJMDHQPkgptyXsPlf4oPXP8CponyA2Ut01UQVBFA` | homepage-loop-hl-bowman | 10.1 | 1080p | stories loop |
| `2GLqJ02Z201CCJ4jsyGKfYInMiivDs7LdehquMY6yyFUI` | homepage-loop-lodi-garage-doors | 10.1 | 1080p | stories loop |
| `KJ9ccQaZ00dbzOTLKDeshQKOXKutd02pVQhOaa8fpgGeU` | homepage-loop-genz-ryan | 20.1 | 1080p | stories loop |
| `q01rkC4OWnUD3Sz500UytgmGlzmil77sXJ2Cyi02trj8GU` | HL Bowman | 121.4 | 720p | stories lightbox (full film, sound) |
| `3yc3sJt01zvU3fjuxkWrO4lT1Guec1LGyCm01hWv00eikk` | Hero loop: Sila, Genz-Ryan, Four Seasons (v1) | **63.0** | 1080p | demo.html `.dm-film` muted bg loop; compare page film (hidden) + `compareSettings.quotesVideo` |
| `lG01KBOdvm7Egvhb023A3aN6EPoXQj6MZ2W02puurqz02Fw` | Series A Montage (Newsroom hero) | **37.7** | 1080p | blog.html lead card autoplay muted loop (blog.js `LEAD_VIDEO`) |
| `rQT4Hisp9SfCQtE1K93DlTmhPzgDB869DHAUqkPmvp4` | Ep 1 Hover Preview | **39.4** | 1080p | podcast.html hero bg muted loop |
| `qDhgV4M1ZrTOs01aomsA4D5QyAh01MkcniFukJD901RZyw` | genzryan_preview | 28.9 | **2160p** | podcast hero bg (Ep 2, no hover clip) |
| `aMVVQtySX5UacdCS7bf3slJhCUIkbRGexs68gSf7yu8` | Ep 4 Hover Preview | 16.6 | 1080p | podcast hero bg |
| `xcJMa601H7tIjHh4025QhQm43UepPL4n6HJvn0102LkDQVY` | Ep 5 Hover Preview | 13.2 | 1080p | podcast hero bg |
| `Qzy700c63FZRDwY02PmuCyiT99x9ssTMWrR6W00oTJJsIY` | Ep 6 Hover Preview | 16.9 | 1080p | podcast hero bg |
| `RG534tzXIBwRdydWui3ZRsn1wNqItQzn3Zi1xnCqHZI` | Ep 3 Hover Preview | **39.9** | 1080p | Sanity only; appears once podcast.js is refetched |
| `nkEWg8sPvAhX7eK5iMjEYecLSuq02i1hiXOfTCnuabIY` | Home Hero (v1 masthead) | 28.2 | 1080p | **Dead code**: era.js `startMux()` is never called; the homepage plays local `assets/home-hero.mp4` |
| 22 changelog IDs (`SmEZ…`, `Qi1j…`, `UqknL…`, `ePSo…`, `6ttr…`, `CcGy…`, `f8gt…`, `004E…`, `5KDb…`, `3aDm…`, `wpLh…`, `O5GX…`, `01vu…`, `2IoY…`, `a01m…`, `p00f…`, `4wM7…`, `DLXu…`, `t01g…`, `M9bb…`, `EY9p…`, `401f…`) + bodies (`Ecm…`, `EeK…`) + webinar `ciNT…` | product updates and webinars, 34 s to 45 min | 720p–2160p | changelog.html / changelog-post.html, **click-to-play** (fine at any length) |
| `brPY…`, `o9m3…`, `2Fig…`, `HLAf…`, `Govr…` | customer case-study films | 114–140 | 720p | In Sanity `customer.muxPlaybackId`; not used by the site |

Notes:
- Ep 2 uses a 3840×2160 source as a background. `capLevelToPlayerSize` limits the rendition, but a 1080p hover cut would be lighter.
- **Ready-made 12 s loops already on Mux** that could replace the long ones: Wilson Companies `558TZU01VTjKhVYjQydNt6qPaZb2Q9Tvzmr1mAY4TN02E`, Four Seasons `uYPBa029NCMzm0001uhdzufEQqepPngKfpkTrx1Mmbtz2c`, AAA Service Plumbing `02vXZVuQEFhB1jnDyctyhwWdicT6DxerDujmzQ0002mEBs`, Homer `Z7g58ZxzQX3EwAs02LtjyikLw00r35BUoo00pouCFi8Yyk`, Aire Serv `TYnn7tfOyr4Xtt5JmKWDUetaKrBaD4E4QBjAREuACXo`, My Plumber Plus `Q4JGLSSLfDR02nSDR3OR6F1qd302eIRYsWffKhN02EB5QE`, Call Dad `xM6018y7IzzOx5OT44q1WCzvzrysTJj6ZAsNMy02lT9sY`, Top Flight `BUV5IyBA1F1qkJW01fHJoCX5hWYbYSZh00Pr3LBgvNSaM`, Rescue Air `nBER8PnmxBgp01VFVA7KKlV6XmIWLHEshx02ovl1CuMyg`, Shipley `KNfhXoje8c5p01rtulJqhgDOe2nWPqMZpVFiSuNbw0101o`, GBI Pools `jMDFZQ4IbccfPeddD3WAnPV9bYMUdoHoJRagm02j9LuU`, Milestone `rIok02pfkCYPVMDc3am2uWBAeKuQHRo01400oi1uxiN02wA`. There are also Trade Secrets S2 highlight loops (12 s each).

### 2.1: Local video files

| File | Size | Dur | Used by / role |
|---|---|---|---|
| assets/home-hero.mp4 | 19.3 MB | 55.2 | index.html era masthead, autoplay muted loop (era.js) |
| assets/customers/early-adopters.mp4 | 16.4 MB | 73.2 | customers.html + demo.html `.ch-early`, muted loop bg (lazy) |
| assets/events/golf-trip.mp4 | 19.7 MB | 46.6 | events.html Golf Trip tile: muted bg loop **and** recap with sound (fetch-events.py EXTRA) |
| assets/direct-mail/film.mp4 | 15.6 MB | 10.8 | direct-mail.html `.ob-film-bg`, autoplay muted loop (data/products.json). 15.6 MB for 10.8 s at 2160×1080 is heavy. |
| assets/careers/about-hero.mp4 | 4.1 MB | 29.4 | careers.html `#crTeamVid`, muted loop |
| assets/sky.mp4 | 1.6 MB | 26.5 | closing-CTA sky loop on 38 pages (sky.js / grid.js) |
| assets/segments/every-brand-review.mp4 | 1.4 MB | 10.8 | enterprise.html + private-equity.html `.sg-view-video`, product UI played once / scripted (not looped) |
| assets/careers/team-film-avoca-1210.mp4 | 4.9 MB | 39.0 | Not used by any page (only mentioned in a careers.json note). Not uploaded. |
| assets/hero-placeholder.mp4 | 14.7 MB | 29.5 | Not used (and vercelignored). Not uploaded. |

### 2.3: New Mux uploads
All are direct uploads, public, video_quality basic, status ready. `passthrough` = `avoca-team-1/<path>`.

| File | Mux asset id | **Playback id** | Dur | Where to swap it in |
|---|---|---|---|---|
| assets/home-hero.mp4 | `tEj3g7xKxGP9LlI4Ub2qC02urq5iHxe3pNdB00Ms9jtnM` | `q003AdMx1n9TzWaejN702QNy021odYxAp01KTJyVw4DJD1o` | 55.3 | era.js: put the ID in `startMux()` (l.15) and call it instead of `v.src = "assets/home-hero.mp4"` (l.13) |
| assets/customers/early-adopters.mp4 | `007TQcb701shNqZ6GaBQ0251p45V2wuJ10102juPev3kGQq4` | `8TkS2hncbP1Lj8HwUEjFbcoZSi3qf7Zwxbo3mx8XzGk` | 73.3 | `.ch-early video` in the build-pages template (customers + demo): `data-src` becomes `data-hls="https://stream.mux.com/<id>.m3u8"`, as the compare film does |
| assets/events/golf-trip.mp4 | `4cwLMciz6pRp88600t3B44E3zVMFOGKlD00plhOfsVxLg` | `CCkUQ02wRhhqrgbSxOr02hymU6GICb00tGkF7E3tx8CZcs` | 46.6 | fetch-events.py `EXTRA` `video` / `recap`. events.js uses `<video src>`, so it needs the hls.js path. |
| assets/direct-mail/film.mp4 | `2SWiHC30101LnOXo006SU6Z4UIhwm9U1arpM7V3Xrn01vk00` | `LMDznIWQxgfIKxpUEr4GIdc3i0226300c01O1mmvTzn97o` | 10.8 | direct-mail.html `.ob-film-bg` (from data/products.json) |
| assets/careers/about-hero.mp4 | `oXtFKwQHN00wIk6TaZpyuCHu9l55Myhoi01GLfDCZmJx4` | `LLk8TtvJzdi2029jDbyo01WpzUWJ6yAM01sBfQxBlGovsg` | 29.4 | data/careers.json `video` (careers.js already supports `data-mux`) |
| assets/sky.mp4 | `j2ZnJF01rLR7X6K02GUNjZ3SXM6HVbyX02ZQCAvKZ100C1c` | `csnb7H6dETom6dQn4UvQwp4xkXUgZxQuBnuGt02qgACE` | 26.6 | closing-CTA `.sky video[data-src]` (index.html chrome, sky.js, grid.js) |
| assets/segments/every-brand-review.mp4 | `V4Gc9202ngSl12aKgD89XVDfFWsJe5XfZJM6ZIzYWWHg` | `BIGRbKwusTZx4aJhyTB55mIIc3G1xiiWJSF0001IIUDes` | 10.8 | enterprise / private-equity `.sg-view-video`. Recommend **keeping it local**: it's 1.4 MB and scripted, and HLS seeking is worse for that. |

### 2.4: Autoplay / background videos too long for their role (for Ava)
Cut points are at detected shot changes (ffmpeg scene > 0.3). Aim for a 10 to 15 s seamless loop.

| Page / element | Current | Dur | Suggested cut |
|---|---|---|---|
| index.html era masthead `#eraVideo` | `assets/home-hero.mp4` (Mux `q003AdMx1n9TzWaejN702QNy021odYxAp01KTJyVw4DJD1o`) | **55.3 s** | 0.0 to 13.5 s (shots at 1.0 / 3.7 / 6.3 / 13.5), or 1.0 to 15.5 s |
| customers.html + demo.html `.ch-early` | `assets/customers/early-adopters.mp4` (Mux `8TkS2hncbP1Lj8HwUEjFbcoZSi3qf7Zwxbo3mx8XzGk`) | **73.3 s** | 0.0 to 14.2 s (shots 2.4 / 4.1 / 7.9 / 14.2) |
| demo.html `.dm-film` bg (+ compare quotes film, `compareSettings.quotesVideo`) | Mux `3yc3sJt01zvU3fjuxkWrO4lT1Guec1LGyCm01hWv00eikk` | **63.0 s** | 0.0 to 14.0 s (cuts land every 3.5 s, so 4 shots), or swap in an existing 12 s loop |
| events.html Golf Trip bg loop | `assets/events/golf-trip.mp4` (Mux `CCkUQ02wRhhqrgbSxOr02hymU6GICb00tGkF7E3tx8CZcs`) | **46.6 s** | Separate loop 0.6 to 13.3 s. Keep the full file as the recap with sound. |
| blog.html lead card video | Mux `lG01KBOdvm7Egvhb023A3aN6EPoXQj6MZ2W02puurqz02Fw` (Series A montage) | **37.7 s** | 1.8 to 12.6 s (shots 1.8 / 8.0 / 12.6) |
| podcast.html hero bg, Ep 1 | Mux `rQT4Hisp9SfCQtE1K93DlTmhPzgDB869DHAUqkPmvp4` | **39.4 s** | 24.5 to 39.4 s (last shots 25.9 / 30.8 / 32.3), or 3.0 to 15.0 s inside the long shot |
| podcast.html hero bg, Ep 3 (after refetch) | Mux `RG534tzXIBwRdydWui3ZRsn1wNqItQzn3Zi1xnCqHZI` | **39.9 s** | 5.2 to 17.2 s (one long shot after 5.2) |
| Borderline (optional) | | | |
| podcast hero bg, Ep 2 | Mux `qDhgV4M1ZrTOs01aomsA4D5QyAh01MkcniFukJD901RZyw` (4K) | 28.9 s | 4.0 to 16.6 s, rendered at 1080p |
| careers.html `#crTeamVid` | `assets/careers/about-hero.mp4` (Mux `LLk8TtvJzdi2029jDbyo01WpzUWJ6yAM01sBfQxBlGovsg`) | 29.4 s | 0.0 to 12.9 s (shots 1.8 / 5.6 / 8.5 / 11.2 / 12.9) |
| closing-CTA sky (38 pages) | `assets/sky.mp4` (Mux `csnb7H6dETom6dQn4UvQwp4xkXUgZxQuBnuGt02qgACE`) | 26.6 s | Ambient sky; fine unless the loop seam shows |
| homepage stories loop, Genz-Ryan | Mux `KJ9ccQaZ00dbzOTLKDeshQKOXKutd02pVQhOaa8fpgGeU` | 20.1 s | 0.0 to 13.8 s, to match the other 10 s loops |

I did not message anyone on Slack.
