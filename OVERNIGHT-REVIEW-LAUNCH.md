# Launch-eve review (Dec 14 → 15, 2026)

Four audits: loading speed, Sanity/Mux hosting, a placeholder sweep and section spacing. The placeholders were worked through with Ava on Slack.
Everything below is **local only**. Nothing is published, committed or written to Sanity or Mux.
Raw audit output is in the session scratchpad (`perf/`, `hosting/`, `placeholders/`, `spacing/`).

## Decisions needed from Esteban (morning)

1. **Which domain goes live?** og:url, og:image and twitter:image on all 195 pages point to `avoca-homepage-prototype.vercel.app`. So do the canonicals on the 108 industry×product pages.
   - If launch is www.avoca.ai, that's one find-and-replace in `index.html` (lines 57/61/65), `build-pages.py:1862` and `build-pages.py:3170`, then a rebuild.
   - There's also no `robots.txt` or `sitemap.xml`.
2. **Careers headcounts.** The orange-square numbers (5, 90, 200) and today's "283 employees" can't be confirmed. Only Rippling or Erika Gomez can.
   - Ava's only data point is Erika's Nov 13 survey post, which implies about 184 people in mid-October. That makes 283 look high; it may count HITL staff or contractors.
   - Options: ask Erika tonight (Ava offered to draft the ask), or hide the numbers.
3. **/demo call cards** (Ava):
   - The four cards are titled from real customer calls (Frank's AC, Casteel, Bell Brothers, HL Bowman), and none is cleared. The transcripts are written summaries.
   - Cards 3 and 4 don't match their calls:
     - Call 3: the AC works; the caller wanted maintenance and a fire-alarm check.
     - Call 4: the caller disputes a sale; nobody was charged twice.
   - Rewrite those two, or swap in cleared calls. Ava notes the live avoca.ai/demo has played the same uncleared recordings since about October.
4. **Sanity edits to approve.** The values come from Ava; I made no Sanity writes. Once approved, re-fetch:
   - Compare, Broccoli page: "80+ multi-location groups run 650+ locations" → **"85+ groups run 700 locations"**. Both figures come from the same Nov data; only the Sila count differs. Re-run `fetch-compare.py`.
   - Events (re-run `fetch-events.py`):
     - Northeast Propane Show (Aug 12–13, DCU Center, Worcester MA): summary "We exhibited at the Northeast Propane Show and talked with propane and heating-oil dealers about AI in the front office." Booth photo from Ava.
     - The Experience Convention (Sep 9–11, Las Vegas): "We exhibited at The Experience, R&R's restoration and cleaning show, and met restoration contractors at our booth." Booth photo.
     - Nexstar Super Meeting (San Antonio): dates **Sep 15–18**, not 15–16. Summary: "We exhibited, led a breakout session and hosted the golf tournament at Nexstar's Super Meeting." Breakout photo.
     - "Nexstar Supermeeting Golf Tournament": date **Sep 14, 2026**, not May 13.
   - Podcast (re-run `fetch-podcast.py`):
     - Ep 6: published **Jul 16, 2026**, **62 min**.
     - Ep 1: guests **Josh Campbell and Michael Hirsh** (Rescue Air).
     - Publish dates: Ep 1 May 27 → **May 7**, Ep 2 May 29 → **May 21**, Ep 3 Jun 5 → **Jun 4**, Ep 5 Jun 19 → **Jul 2**.
   - Customers: Brody Pennell "idesigns" is already fixed in Sanity and patched locally in `data/customers.*`.
   - Customers: GBI Pools case-study title "weekend" → **"week"** (Garrett says one week in the video, 0:10–0:23). It's also live on avoca.ai today.
   - Customers: unpublish **the-wilson-companies** (empty; it's live on avoca.ai). Redirected locally.
   - Customers: Viking `quoteAuthor` is already Ben Snyder in Sanity. Aire Serv Granbury's quote is probably Emmy Saunders, Office Manager, but Kris Nuñez should confirm that before her name goes up.
   - Ava's event photos (booth, booth, breakout) are downloaded and ready to upload to those Sanity events: `/private/tmp/claude-501/s/472454478237/scratchpad/ava-files/`.
5. **/partners "How it works" step photos** are still Unsplash stand-ins, and Ava has no real ones. Our rule is a skeleton, never a stand-in, so it's your call: keep them or switch to skeletons (drop `img` in `data/partners.json` steps; the template already falls back).
6. **Phone hero cuts (Ava's question to you):** home and the 12 industry heroes play the 16:9 cut on phones, so only about the middle 30% shows. The phone animations are in Drive; what's missing is a 9:16 Mux cut per page. Ava is adding a phone video slot to `era.js`. Are you cutting the 9:16 edits, or should she?
7. **"Coming soon" Coach step** in the home and industry product stack (`product/product.js`): build it or hide it.

## Applied locally (rebuilt; needs V bump to 468 + publish)

### Placeholders and content
- **Home "When they call", 4th mobile tag:** "Live Transcripts" → **Emergency Dispatch** (Phosphor Siren). Ava: dashboard transcripts arrive after the call, so "live" overclaims.
- **More 4th mobile tags** for even 2-column grids: **Confirmations** ("When you do the job") and **Win-Backs** ("When they're due again"). Both are real Outbound features.
- **Careers timeline** (`data/careers.json`):
  - "First Paying Customer · Month YYYY" → **First Home-Services Customer · 2023**, linked to Fortune (Rescue Air). "First paying" isn't provable, because restaurant customers came first.
  - Series A stays April 2026: it went public with the Series B on Apr 27. Its link now goes to the Kleiner Perkins post instead of the Series B blog post.
  - "Booked $1B Jobs · Month YYYY" is **removed**: nothing public says we've crossed it.
- **Events:** the Golf Trip dummy tile is now the real **Avoca x Harman Golf**: Nov 9–10, 2026, Omni Barton Creek Resort, Austin TX, type Meetup, no register link, real summary (`fetch-events.py`).
- **/inbound voice tags:** Erin Southern/**Bright**, Alex **Southern**/Steady, Tucker **Midwestern/Relaxed**. Tucker is worth a listen.
- **/demo call 4 tag:** "New lead" → **Billing**, with a new receipt line icon.
- **Podcast:** Ep 3 (Granite Comfort) was missing and is now pulled from Sanity. Ep 6 had placeholder show links; it now has its real YouTube, Apple and Spotify links.
- **Compare pages:**
  - FAQ answers showed raw markdown (`[Book a demo](https://…)`). They now render links, site-relative (`_md` in build-pages.py). The JSON-LD answers are stripped to plain text.
  - **Avoca vs Podium** linked to old avoca.ai, which 404s once this site replaces it. Off-site comparisons are now dropped from the switcher and the "related" list.
- **Broken images:**
  - Aire Serv Granbury rendered `src="None?w=1400"` on industry-hvac-inbound and -human-in-the-loop. `_cimg` now returns "" and the existing skeleton shows.
  - The Viking tile requested `assets/customers/null` (stories.js v39).
- **Ava items 3–9 (later the same night):**
  - **Viking Pest Control** (pest-control stories and the pest inbound/HITL panels): logo added (`assets/customers/viking-logo.png`, Sanity's 400×101 transparent PNG, un-ignored in `.vercelignore`). Quote author is now **Ben Snyder, VP of Business Development**.
  - **Sila** story tag: dashed "Industry" placeholder → **HVAC** (HubSpot; matches Genz-Ryan, Brody and HL Bowman).
  - **GBI Pools** /outbound headline: "one weekend" → **"one week"** (`data/outbound.json`, `data/products.json`).
  - **/outbound story photos:** the Unsplash stand-ins are replaced with Ava's case-study stills, resized to 1600px (~240 KB):
    - GBI: tech stepping out of the van, from the case-study video.
    - Genz-Ryan: teammate passing the ring wall at HQ, from the Mux loop. It's upscaled, but it looks clean at 1600px.
  - **Aire Serv Granbury:** the quote shows "Aire Serv of Granbury" with no person until Kris confirms. No hero photo exists, so the skeleton stays.
  - **Wilson Companies:** `/customers/wilson-companies` and `/customers/the-wilson-companies` now redirect to /customers.
- **Ava PR #5 (mobile product hero scaling), applied locally, not merged on GitHub:**
  - On phones, every product and industry×product hero animation sat in a 390×219 frame at 0.22× scale, so text came out around 5px.
  - Now the frame is square and the card is sized to the screen width (about 0.44×). Wider scenes shrink just enough to fit.
  - `outbound.js` applied from the PR diff. The `outbound.css` hunk conflicted with local edits, so I appended the same rule by hand.
  - Checked /outbound and /industry-hvac-speed-to-lead at 390px. Both versions bump with `V`.
  - **Merge or close PR #5 when committing tonight's work, so v3 doesn't get it twice.**
- **Ava's final phone pass, applied locally (11:31pm):**
  - From PR #5 commit 06789c4, the spill fixes in `customers.css`, `demo.css`, `press-kit.css`, `ind-bento.css` and `blog.css`:
    - grids use `minmax(0,1fr)`
    - /demo card `min-width: 0`
    - press-kit: one tile per row on phones
    - "Built for every team" heading wraps
    - customers "More stories" width
  - Its `era.js` / `build-pages.py` phone-cut hook was skipped. Tonight's tree already does the same thing: `data-mux-m` plus `hero_mux_m`, falling back to the desktop cut.
  - PR #6, description before the product demo on phones: "Why it works" cards, Control & Security cards, enterprise ring. Appended after tonight's mobile.css block.
  - Versions: mobile.css → v74, customers.css v25 → v26 (hand pages), ind-bento.css v31 → v32. The rest ride on `V`.
  - Checked at 390px: inbound "Why it works", enterprise ring, home Control cards, press-kit tiles.
  - **Merge or close PRs #5 and #6 when committing.**
- **/integrations:** feature card and shelf tiles had "Learn more" arrows with no href (the detail pages don't exist yet). They're now plain cards.

### Hosting / media
- **`.vercelignore`: every local PNG 404'd live.** That broke the PE portfolio and firm logos, partner logos, the GBI card logo on ~40 pages and the Shipley logo.
  - Fix: allow `assets/pe-logos`, `pe-firms`, `partners`, `gbi-logo.png` and `shipley-white.png` (~2 MB). The 28 unused PNGs stay ignored.
  - **Verify after deploy:** `curl -I …/assets/customers/gbi-logo.png`.
- **Unused heavy files no longer deployed:**
  - `assets/home-hero.mp4` 19 MB
  - `careers/team-film-avoca-1210.mp4`
  - `cardboard.jpg`, `nyc-sunset.jpg`, `outbound/hero-ambient.jpg`
  - `data/blog-raw.json`
  - the old direct-mail film
- **Direct-mail hero film:** 15.6 MB (2160p, 11 Mbps) → **2.1 MB** (`film-1080.mp4`, 1080p CRF 24, faststart). Checked side by side with no visible difference.

### Speed
- **CSS @import chain removed:** `styles.css` → `tokens.css` + `visual.css` → Google Fonts Inter, which was never used.
  - Each page now links tokens, visual and styles in the same order.
  - Measured mobile FCP gain is about 1.0–1.2 s on every page (Slow 4G A/B on live).
- **Mux/HLS:** every player now caps to player size with a 10–20 s buffer. Before, home desktop pulled ~38 MB in 12 s, hvac 25 MB and blog 15 MB.
  - blog.js had `capLevelToPlayerSize: false`; careers.js had no cap.
  - Hero and customers players checked: still playing.
- **early.js:** the Early Adopters film loaded on page load. It now loads only when it scrolls into view (saves ~1.7 MB, which was competing with the /customers LCP image on mobile).

### Spacing (mobile, mobile.css v73; all screenshots checked)
The home rhythm is now applied across page types: 16px gutters, 80 / 16 / 40 headers.
- **/inbound, /outbound, /speed-to-lead hero:** the copy column was 172px with 109px gutters → 16px gutters.
- **Early Adopters** (customers, demo, partner pages): the copy ran to the right edge → 16px insets.
- **/enterprise "Scale multiplies complexity":**
  - 80px side insets → 16px.
  - ~240px gap above the heading → ~80px under the logo band.
- **/demo "Meet the AI front office":** 40px gutters and a centred head → 16px, left-aligned like every other section.
- **Industry "See it in action":** 72/18/36 with a centred 32px h2 → 80/16/40, left-aligned, 34px.
- **Other fixes:**
  - ob pages: headings sat 16px or 0px under their section top.
  - FAQ h2 28 → 30.
  - `.cr-page` gutters 20 → 16.
  - Careers roles/benefits padding.
  - Partners h2s 24 → 30.
  - Enterprise h2 and copy gaps.
  - Customers "More stories" top.
  - Home Stories/Control bottoms.

## Not done (logged for after launch)

**P1, first week:**
- **Home/industry mobile LCP of ~10.7 s:** the hero video is held at opacity 0, and the mobile poster is swapped in late by era.js. The fix touches the hero blur-in design.
- **`fetchpriority="high"`** on JS-rendered LCP images (customers panel, first demo slide, blog lead).
- **Blog:**
  - Desktop CLS 0.48 (`.bl-list` is built by JS).
  - Local ring thumbnails up to 656 KB; the `?w=` param does nothing on Vercel. Convert them to WebP, or make them Sanity thumbnails.
- **Inbound desktop CLS 0.20** (`.ob-film-frame`).
- **Remaining local MP4s that belong on Mux** (Mux copies already exist):
  - early-adopters 16 MB: `data-hls` swap at `build-pages.py:111`.
  - careers about-hero 4 MB: `data-mux` in careers.json.
  - golf-trip 19.7 MB, autoplay with preload on /events: needs hls.js in events.js.
- **Shorter Mux loop cuts already made but not wired in:** blog lead `GSpbF2…`, demo story `i02ZO0…`, podcast hover cuts (Sanity).
- **Unversioned assets** before long cache headers: `layout.css`, `stripes.js`, `features/orbit.js`, `pause.js`, `h2-reveal.js`.
- **Tracking on www.avoca.ai:**
  - About 1.47 MB of third-party scripts.
  - gtag G-12X38RWB2X and AW-17043574612 each load twice (consent.js and GTM). Check GA4 for duplicate pageviews.
- **Chili Piper (53 KB) and hls.js (101 KB)** load at startup on every page. hls.js is included twice on customers and blog.
- **Event detail pages** show a "Meet us there" form even for past or invite-only events.
- **Internal notes in public JSON:** `data/segments.json`, `careers.json` and others ship notes like "Placeholder: …". Vercelignore the build inputs, or strip the notes.

**P2:**
- **Content hard-coded in JSON that should live in Sanity:**
  - customers: no fetch script, and already drifting (Granite Comfort case studies exist in Sanity but aren't on the site)
  - industries
  - industry×product pages (`industryProductPage` schema not deployed)
  - industry demos
  - PE portfolio
  - partner offers
  - careers
- **Mux playback IDs duplicated across files:** move them into one `data/media.json`.
- **Desktop spacing:** home h2 sizes vary (48 / 43.2 / 37.44 / 32), and section top→h2 ranges 72–184. That's a design decision, so it's in DESIGN-PASS rather than fixed tonight.
