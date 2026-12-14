# Overnight review: Dec 11 → 12 (for Esteban's morning pass)

Internal checklist only (vercelignored). Nothing below has been applied to the site. Tick what you approve and we'll make the changes together.

**Status (updated Dec 12, ~2:30pm)**
- [x] Ava's copy/image laundry list: in. Full text is in `OVERNIGHT-REVIEW-AVA.md` (24 pages, the industry plan and the top 15).
- [x] Performance audit: `OVERNIGHT-REVIEW-PERF.md`
- [x] Sanity + Mux audit: `OVERNIGHT-REVIEW-MEDIA.md`
- [x] Ava's Mux short cuts: all 9 delivered and streaming (section 4)
- [x] 6-hour double-check: done Dec 12 ~2:30pm (see below)

## Double-check (Dec 12, ~2:30pm). Read-only: nothing merged, deployed, committed or written to Sanity

**Confirmed**

*Mux*
- All 9 of Ava's loops return 200 on `stream.mux.com`.
- In the Mux API every loop is ready and public, HD, has 0 audio tracks, and runs 10.6–13.3 s.
- The 7 media-agent uploads are all ready, public and 200.

*Assets Ava named*
- The 12 customer Mux loops exist ("<Customer> loop 12s": Wilson, Four Seasons, AAA, Homer, Aire Serv Sevierville, My Plumber Plus, Call Dad, Top Flight, Rescue Air, Shipley, GBI, Milestone).
- All 5 Season 2 highlight loops and full episodes are on Mux.
- Slack file F0CHUD7A695 exists, but it's too large to open through the API, so the 8 clips inside weren't checked.

*Ava's stat corrections, checked against `data/customers.json` (the Sanity story bodies)*
- GBI: "one week" ✓.
- Shipley: 39 ✓ (40 isn't in the story).
- Sila: "4x" and "half the cost" ✓ (3x isn't in the story).
- Top Flight: 10% → 75%, 7.5x and $175K ✓.
- Milestone: 75%, ~80% and 85% all appear ✓.

*Other top-15 claims*
- **#1** holds: `index.html` has 2 `href="#demo"` and no `id="demo"`.
- **#12** holds: there are 12 `industry-*.html` pages.
- **#14** holds:
  - `data/podcast.js` has only S1 (eps 1, 2, 4, 5, 6, so ep 3 is missing).
  - `podcast.js` renders "Coming soon" for a season with no episodes.

*Live in Sanity*
- Broccoli "When is Broccoli the better choice?" reads Ava's new answer (updated 04:40 UTC).
- S1E6 (`mediaItem` "Episode 6 · Matt") has real YouTube, Apple and Spotify links (04:43).
- "Brody Pennell | Direct Mail" was updated at 04:43, and "idesigns" no longer appears in any portable-text body.

*PR #3* (OPEN, mergeable, head d4f0609, 8 commits, base v3 553f5dd)
- The diff contains the claimed fixes:
  - `.vercelignore` un-ignores pe-logos, pe-firms, partners, gbi-logo and shipley-white.
  - "two rings" and "30 seconds" are removed.
  - Jobber is added.
  - The stat and "one week" edits are in.
  - The Broccoli answer is in the saved compare JSON.

*Audit spot checks* (all still hold, since nothing has been deployed)
- A production `assets/pe-logos/*.png` still returns **404**.
- `home-hero.mp4` is 19.3 MB with `preload="auto"`.
- `early.js` calls `load()` before its `isIntersecting` check.
- `blog.js:78` has `capLevelToPlayerSize: false`.
- `<body data-calm>` has no `data-era` (the CLS fix isn't applied).
- `fetch-compare.py`:
  - `KIND` has no `checklist` (line 28, the Netic KeyError).
  - Line 78 indexes `h[s]["unit"]` (the Hatch/SameDay KeyError).
  - `build-pages.py:828` swallows the failure and uses the saved copy.

**Corrected / caveats**
- **Top 15 #4, Top Flight:** the Sanity story contradicts itself. Its intro says "10% to over 70%, $170K", and its bullets say "10% to 75%, 7.5x, $175K".
  - The card fix is right, but the story intro needs the same fix in Sanity.
  - The "10x" appears nowhere in the story.
- **Top 15 #5, "40M touchpoints":** "40M" isn't written anywhere in the source. Home's "Customer touchpoints handled by Avoca" is a JS count-up (`data-to`), so check what number it lands on before sourcing it.
- **S1E6:** the Spotify link goes to the show page, not the episode.
- **PR #3 hand-edits `data/compare/avoca-vs-broccoli.json`,** which CLAUDE.md says not to do. It matches the live Sanity text, so the next fetch rewrites it identically and no harm is done.
- **PR #3 overlaps our uncommitted work in 7 source files:** `.vercelignore`, `build-pages.py`, `compare.css`, `customers.js`, `demo.css`, `segments.css` and `styles.css`.
- **Section 4 loop lengths:** the Mux API measures them about 0.1 s longer than Ava's figures (e.g. Home 12.7 s), which doesn't matter.
- **Three of the media-agent uploads have an audio track:** early-adopters, golf-trip and direct-mail. That's fine for full films. As background loops, use Ava's silent cuts or keep the player muted.

**Needs your call**
1. **Ava's demo-lead route:** should she build `api/demo-lead.js` on a branch? She'd stop before the env vars and the live test, since a test books a real AE.
2. **The 13th industry page:** Pools or Dealership? Or do we keep 12 and change the copy that says 13?
3. **PR #3 merge order (recommended):**
   - Commit our local work on v3 first.
   - Merge #3.
   - Keep one fix for the demo email icon in `demo.css`.
   - Re-run `NO_SANITY=1 python3 build-pages.py` rather than hand-resolving the generated HTML.
   - Bump `V`.


---

## 1. Ava's top 15 (full detail per page in OVERNIGHT-REVIEW-AVA.md)

- [ ] **1. Fix the demo path.** Use one label and one route (demo.html) everywhere. *Verified locally:* `index.html` still has 2 `href="#demo"` links and no `id="demo"`.
- [ ] **2. Home hero.** Lead with the outcome ("Turn every call into a booked job"), then one sourced proof line and a real call link under the CTA.
- [ ] **3. Play real calls where we say "real calls".**
  - Inbound currently plays sky.mp4.
  - Demo's calls are scripted and silent.
  - The story template shows the same fake "Dana Whitfield, AC not cooling" call on every story.
  - Source: 8 approved clips in Slack file F0CHUD7A695.
- [ ] **4. Fix stats that contradict their own story.**
  - GBI: "one weekend" → one week.
  - Top Flight: 10x / 70% / $170K → 7.5x / 75% / $175K.
  - Sila: "3x" → "4x at half the cost".
  - Shipley: 40 → 39.
  - 16.4x is a Direct Mail result, not a Home stat.
  - Genz-Ryan's "100%" isn't in its story.
  - Milestone: 75% vs ~80%.
- [ ] **5. Source or cut the site-wide counts:** 1,000+ businesses, 40M touchpoints, 270+ A/B tests, +33% booking rate, 70+ PE-backed, 100+ partners, 130+ switchers, 7,000+ calls retyped, and Speed to Lead's 92% / 10% / 3x.
- [ ] **6. Match the copy to what ships.**
  - Outbound email is behind an unreleased flag.
  - "Audiences from ServiceTitan".
  - "Within 30 seconds".
  - LSA "in seconds" (the approved line is "under a minute").
  - Scheduler "Reserve with Google".
  - Web chat "diagnoses".
  - Coach's "under 60%".
  - Viking "into PestPac".
- [ ] **7. Replace the sky.mp4 mock with real product recordings and customer loops** (Outbound, Speed to Lead, Web Chat, Scheduler).
- [ ] **8. PNG deploy bug.** Un-ignore `assets/pe-logos`, `pe-firms` and `partners` in `.vercelignore`. The perf audit found the same thing: 29 PNGs 404 on production.
- [ ] **9. Names we can't use yet.**
  - Keep Angi unlisted until they sign, and remove its "TBC".
  - Champion Comfort (the PE hero) isn't a customer.
  - Get an OK on the 5 pilot PE platforms.
  - Compare's "chose Avoca over Broccoli" logos have no source.
  - The old roofing/restoration logos include former customers.
- [ ] **10. Customers page.**
  - Use the 12 Mux loops instead of the thumbs.
  - Add Four Seasons, Homer, AAA and Granite Comfort.
  - Hide Wilson and Aire Serv Granbury.
- [ ] **11. Right customer on the right product page.**

  | Page | Use |
  |---|---|
  | Web Chat | Top Flight |
  | Coach | Rescue Air |
  | HITL | Call Dad |
  | LSA | Milestone (Bryant once approved) |
  | Inbound | Booking-rate lifts |

- [ ] **12. Industry pages.** Move them to a trade template (trade hero, customers, a call clip, objections). **Question from Ava:** there are 12 industry pages, not 13. Which is the 13th: Pools or Dealership? (`ls industry-*.html` confirms 12.)
- [ ] **13. Take out the stock:** blog Unsplash covers, Coach headshots, Outbound placeholders, partner images, HITL "Jackie", the `av3.webp` face.
- [ ] **14. Ship podcast Season 2.**
  - Use the highlight IDs.
  - Fix S1E6's Play button.
  - Add S1E3. The media audit also flagged ep 3 missing from `data/podcast.js`.
- [ ] **15. Wire up or remove the fake conversion moments.**
  - Talk: "Erin is ringing you", but no call is placed.
  - Blog: the Subscribe form sends nothing.
  - Attract is a placeholder.
  - SMB pricing needs a leadership OK.

## 2. Performance → `OVERNIGHT-REVIEW-PERF.md`
Biggest wins:
- [ ] **Video over-fetch.** `early.js` calls `load()` before checking `isIntersecting` (compare 31 MB, demo 16–31 MB). The blog's `capLevelToPlayerSize:false` costs 17 MB.
- [ ] **`home-hero.mp4`** is 19 MB with `preload=auto` on home and every industry page.
- [ ] **Desktop CLS 0.61** on home/industry. Fix: `data-calm data-era="new"` on `<body>` in `index.html`.
- [ ] The 29 PNG 404s (same as top 15 #8).
- [ ] Caching and weight:
  - CSS/JS are served with max-age=0.
  - 876 KB `Inter-var.ttf`.
  - 13–18 stylesheets per page.
  - Oversized images.

## 3. Sanity + Mux → `OVERNIGHT-REVIEW-MEDIA.md`
- [ ] **3 of the 4 live compare pages fail silently** in `fetch-compare.py`: Hatch and SameDay (`KeyError 'unit'`), Netic (`KeyError 'checklist'`). Needs your OK on the fix.
- [ ] **Image sizes.** 49 logo URLs have no size params (Lodi is 659 KB), and 37 URLs force `fm=jpg`.
- [ ] Re-fetch the podcast data, which is missing ep 3.
- [x] All 45 Mux IDs in use are ready and public.
- [ ] **7 local videos are now on Mux but not wired into the site.** IDs are in the media report: home-hero, early-adopters, golf-trip, direct-mail film, careers hero, sky, every-brand-review.

## 4. Mux short cuts from Ava (10–15 s muted loops): all 9 delivered
Thread 1797027910.102009. The loops are 1080p with no audio, and each dissolves its last 0.8 s back to frame 1. Mux titles are "Site loop · …". Every `stream.mux.com/<id>.m3u8` returned 200 when I checked (~4am Dec 12). None are wired into the site yet.

| Spot | Source ID | New loop ID | Range (source s) | Loop |
|---|---|---|---|---|
| [ ] Home masthead (+ industry) | q003AdMx…4DJD1o | `sBxOLONAFvnwqjTp00SB5nMj3FXjXrQABYqfu01bYmYDA` | 0–13.4 | 12.6 s |
| [ ] Early Adopters film | 8TkS2hnc…XzGk | `szT00bHKy5IFu3MSecCgOcHSQ2Vt1cScoWwIj1hy4XKg` | 0–14.1 | 13.2 s |
| [ ] Demo story film (+ compare quotes) | 3yc3sJt0…eikk | `i02ZO0200N2Xxs177z02Z013E602Dcc9MhfpeLQOWQnNjpR5Q` | 31.6–45.5 | 13.1 s |
| [ ] Golf Trip bg | CCkUQ02w…8CZcs | `KVLxzFblKb3PYKGCujq3aaKIKoP2CteDAwxpGtZctto` | 9.7–21.1 | 10.5 s |
| [ ] Blog lead | lG01KBOd…z02Fw | `GSpbF2xDtDuckFL33bFfnPFjhcuZmtEmRxmNNNzSnZQ` | 16.0–29.7 | 13.0 s |
| [ ] Podcast S1E1 | rQT4Hisp…vp4 | `xt3k7jfwl00pFcKQ02GCZmrVeYbNZ3oBdu01clUEoBNCnY` | 4.7–18.1 | 12.6 s |
| [ ] Podcast S1E3 | RG534tzX…HZI | `UzO01f02f91sD9BrAs1pn1wHLguLOr02UeicAIAVYm7jNI` | 26.0–39.4 | 12.6 s |
| [ ] (opt) Podcast S1E2 | qDhgV4M1…RZyw | `SkdEQtl00uFitpbBuXe9a9l00fvwR4015LjLUKk5zaousk` | 4.0–16.6 | 11.8 s |
| [ ] (opt) Careers team | LLk8TtvJ…Gsg | `S9mxs01SUHZeX323ANgSRObgr02JKXLajfOydYfl26PFE` | 0–12.9 | 12.1 s |

Watch each one before wiring it in. Ava moved 5 ranges away from my suggestions: Demo story, Golf Trip, Blog, S1E1 and S1E3.

## 4b. Ava's own fixes (you asked her directly at 11:35pm). She's merging everything into one PR to v3 later tonight
Done according to Ava (11:44pm). Check each one when the PR lands:
- [ ] **Compare FAQ.**
  - The raw `[Book a demo](…)` markdown now renders as links to demo.html and talk.html.
  - The Hatch, Netic and SameDay links go to live avoca.ai instead of 404ing.
- [ ] **Broccoli "better choice" answer, edited live in Sanity.** It now reads: "Broccoli fits a shop that wants to set up and tune the AI itself. With Avoca, a dedicated team builds your agent around your fees, job types and rules…"
- [ ] **Inbound FAQ.**
  - The 5 answers are now short and work for every trade.
  - The unsourced "within two rings" is gone.
  - New proof: Milestone's "2 to 3 of thousands mention the AI voice" and Shipley's 39 simultaneous calls.
- [ ] **Home FAQ:** the CRM answer now names Jobber and links to Integrations.
- [ ] **Sanity:**
  - Brody's "idesigns" typo is fixed.
  - Podcast S1E6 (Call Dad) has the real YouTube episode and real links. This closes part of top 15 #14.
- **Still running:**
  - The scaling/spacing pass at 7 widths (this covers the scaling pass in section 5).
  - The stat fixes: GBI one week, Shipley 39, Top Flight 7.5x, Speed to Lead "30 seconds".
  - The PR will also list content that needs work and that she didn't change.
- **PR is up (12:50am):** chefSteban/avoca-homepage-prototype **#3**, branch `ava/scaling-faq-1211` into v3, 83 files, +593 −520. She hasn't merged it.
  - **Scaling:** checked 32 pages at 7 widths with CSS-only fixes. Off-screen elements went from 28 to 0 (blog and story cards on phones, the demo email icon, press-kit tiles). The home "Built for every team" heading now wraps. The story logos move under the video at 761–1180. The pillar cards and the heading gap are fixed on Enterprise, mid-sized and PE.
  - **Left as they are, on purpose:** stacked hero buttons on Partners and Refer at 1024–1280, and the PE flow field overlapping the pillars (that's the design).
  - **Top of her needs-work list (in the PR description):**
    - The Broccoli pricing lines contradict our intel.
    - Unsourced counts: 1,000+, 40M, +33%.
    - Milestone's Sanity story gives two booking rates.
    - Season 2 still says "Coming soon".
    - The Angi "TBC" placeholder is still there.
  - **Ava's question:** should she build the demo-lead route on a branch? She'd stop before the env vars and the live test.
- [ ] **Overlap with our uncommitted local work** (checked at 1am):
  - It touches the same `.vercelignore`, `build-pages.py`, `compare.css`, `customers.js`, `demo.css`, `segments.css` and `styles.css`, plus 64 generated HTML files.
  - `demo.css`: we both fixed the demo email icon, so keep one fix.
  - `customers.js`: our quote-carousel move.
  - `segments.css`: the modal block moved to `demo-modal.css`.
- ⚠️ **Before merging her PR:** team-1 has a lot of uncommitted local work (the industry modal, demo page restructure, demo-modal.css/js and more). Commit that first, or expect conflicts in `build-pages.py`, `index.html` and the generated HTML. Rebuild after the merge rather than hand-resolving.

## 5. New asks via Ava's DM (from your Slack messages at 5:29 and 5:32pm). Not started; your call in the morning
- [ ] **Scaling pass.** Update 11:36pm: Ava is now running this herself on a branch off v3, per your 11:35pm message. Review it in her PR.
  - Check every page at 390 / 760 / 1024 / 1180 / 1280 / 1440 / 1920 (one industry page is enough).
  - Then commit to v3 or a branch and DM Ava the commit for her Chrome screenshot review.
  - Held because it means site edits and a push, which you said to review first.
- [ ] **Wire the demo flow like live avoca.ai.**
  - New `api/demo-lead.js` (HubSpot upsert plus a demo-form sheet row per step), called from `demo.js`, `cta-form.js` and the industry modal before the Chili Piper hand-off.
  - Check the Chili Piper field mapping.
  - Copy the env vars from the avoca-next Vercel project.
  - Ava notes that /demo submissions don't post to Slack from code: booked-demo alerts come from HubSpot or Chili Piper.
  - Held because it needs production secrets, and testing it creates a real HubSpot contact and books a real AE meeting, which breaks the standing "no real leads" rule. Needs your explicit go-ahead plus a test email.
