# Avoca website v3: overnight review (Ava, Dec 11 2026)

Read as a busy home-services owner deciding whether to book a demo. Sources: the three inventories (they win), the v3 repo at 553f5dd for asset paths and repeats, Sanity story bodies (`data/customers.json`) for numbers, avoca-next for what each product really does. Nothing in the site, repo or Sanity was changed. Every number below has its source, or is marked **(needs source)**. Each page's items are ranked by impact.

**Contents:** cross-site patterns · per page (Attract, Blog, Coach, Compare, Customers, Story template, Demo, Direct Mail, Enterprise, Home, Integrations, Inbound, Google LSA, HITL, SMB, Outbound, Speed to Lead, Web Chat, Simple Scheduler, Partners, Angi, Podcast, PE, Talk) · industry pages · **top 15 across the site** (at the end)

## Cross-site patterns
- **One stand-in film everywhere.** `assets/sky.mp4` plus a made-up HTML mock ("Summit Ridge", "Tom Reyes") is the film on about 9 product pages (coach, LSA, HITL, inbound, outbound, scheduler, speed to lead, web chat). The 12 industry pages also reuse Home's hero (Mux `mB02QvuewYlR26fkzu780202R01WQq556fxH016ucXi17gQs`) and its industry tiles.
- **Real assets sit unused.** We have 12 customer Mux loops with stills, 8 approved real call clips (Slack file F0CHUD7A695), 5 Season 2 podcast episodes, and finished videos from Four Seasons, Homer, AAA and Granite Comfort. The site shows almost none of them.
- **Same customer, many pages.** Brody Pennell carries Coach, Direct Mail, Speed to Lead, Web Chat and Enterprise (3x). Lodi carries Inbound, LSA and SMB (3x). HITL and Attract show no customer at all.
- **Stats drift from their source.** Several card numbers contradict their own Sanity story, and several site-wide counts have no source (details per page and in the top 15).
- **Stock in a no-stock site.** Blog covers (Unsplash pack), Coach headshots, Outbound and partner placeholders, HITL's "Jackie", and the Home growth-module face (`assets/av3.webp`).


# Pages

## Attract, Blog, Coach, Compare (Inventory 1/3, F0CRQGPUD4M)

### Attract (`attract.html`)
**Headers and copy**
1. "Marketing That Finally Keeps Up With The Trades" → "See which marketing dollars book jobs" (the page never says what Attract does; per the brain's attract.md, its core is analytics that tie ads and search to booked revenue)
2. "No more red tape." → "Ads, search, reviews and ServiceTitan revenue in one view, plus pages we build for you" (this lede is the only product description on the page; it names the real surfaces in avoca-next `attract/`: ads, analytics/organic, attribution, reputation, builder)
3. Meta description "Marketing that finally keeps up with the pace of the trades." → "Attract ties your ads, search and website to booked jobs" (search snippet should state the outcome)
4. "Get Early Access" opens the generic demo form (Industry, Monthly Call Volume, Pick a time) → keep the button and ask Attract's fit questions instead: annual revenue, current marketing agency and renewal date, website platform, CRM (sales qualifies Attract on these, and call volume tells a marketing buyer nothing: $50M+, agency renewal, WordPress, ServiceTitan, per attract.md)

**Images and video**
1. Hero: WebGL beam canvas only, with no product and no customer → Need: 15 s screen recording of Attract (Analytics > Organic and Attribution, Strategies, Builder) on Brody Pennell team 1411 or a demo team, from Rob Rodriguez / Veshal Arul Prakash (a buyer can't picture a pre-GA product they have never seen)
2. Need: a before/after of one refreshed Brody Pennell or Bob Jenson page, plus the Search Console climb ("heat pump replacement in los angeles" 14.8 → 3), from Rob Rodriguez with Lawrence Castillo's OK (shows the pages actually rank)
3. Proof block face: Lawrence Castillo, podcast S2E4 highlight Mux `013JnwNpc0100y8qaJrMVaQRvl4KnxqTdQA00PVR4ikD3CA` (Brody Pennell Group is the Attract proof customer and this is real footage of its president)

**Missing depth**
1. The page has no proof. Add: Brody Pennell Group's first 30 days: Bob Jenson organic jobs 32 → 70, organic revenue $14K → $90K, and 91 online bookings in 4 weeks (Rob Rodriguez, #attract, Nov 9, from ServiceTitan Campaign Summary: https://avoca-workspace.slack.com/archives/C0BE7JSDBF0/p1794246505783349). Keep Rob's caveat that Bob's organic was already up in September, and get Lawrence's OK before publishing.
2. Add a 3-step "how it works" built on real features: Footprint scan (Maps, organic and AI search, reviews, site speed) → Strategies (AI recommendations) → Builder ships pages, with Attribution back to ServiceTitan (avoca-next `attract/analytics/footprints`, `strategies`, `builder`, `analytics/attribution`)
3. Add a "who it's for" line, e.g. "Built for multi-location shops with a marketing lead," plus a note that revenue tie-in needs ServiceTitan (attract.md: $50M+ fit, other CRMs lose the revenue link; this saves small shops from a dead-end demo)
4. Answer the agency question: "Works alongside your agency or replaces it" (attract.md discovery item 7; it's the first objection a marketing buyer raises)

**Page top 3**
- Attract: the page is a one-line placeholder with no product, no proof and no visual. Add the Brody Pennell Group 30-day results and a real Attract screen recording.
- Attract: rewrite the H1 and lede to say what it does: ties ads and search to booked jobs.
- Attract: swap the call-volume demo form for Attract's fit questions (revenue, agency renewal, CRM).

### Blog (`blog.html` + `blog-post.html`)
**Headers and copy**
1. Hero lead "Why We Are Building" (Apr 27), with April side stories, sits above the newest posts → lead with "Avoca's Responder Now Books More Than the Typical CSR" (Nov 3) and use the Herrmann outage story (Aug 31) and "Storm Season with Avoca" (Aug 5) as side stories (the hero is 7 months stale, and the Nov 3 post is the best buyer proof on the site: "level or ahead [of human CSRs] since July," about +4 points on v3 voices in October, from about 1M AI calls a month)
2. "Avoca Blog" → "What we learn from a million calls a month" (sourced to the Nov 3 Responder post; says why this blog is worth reading)
3. "AI strategy, product updates and stories from the field." → "Booking data, product news and stories from shops on Avoca" (leads with what owners came for)
4. Meta description is the home page's ("Avoca is the AI front office for service businesses...") → "Booking data, product news and customer stories from Avoca" (duplicate meta)
5. Nav spotlight "Avoca Raised $125M to supercharge growth / Our Series B..." (links to this blog's lead post) → "Avoca has raised $125M+ at a $1B valuation" (company-facts.md: $125M is the total across Seed, A and B, not the Series B alone)

**Images and video**
1. Every card thumbnail is Unsplash stock: `blog.js` swaps each post's Sanity cover for an `images.unsplash.com` pack (`data/blog-thumbs.json`) → use each post's own Sanity cover (`p.img`, already in `data/blog.js`), and real customer stills for customer posts. Need: a Herrmann Services office or team photo from Holly Rodenbeck (this breaks the no-stock rule on the most image-heavy page)
2. If the Responder post leads → use the approved HVAC call clip (Modern Heating & Air, team 2366, in `esteban-industry-calls-1113/hvac/`) as the lead video in place of the Series B Mux `lG01KBOdvm7Egvhb023A3aN6EPoXQj6MZ2W02puurqz02Fw` (put the proof in the hero)
3. Five posts have no author, including the Nov 3 Responder post, so `blog-post.html` drops the author card → Need: a named author and headshot for each (from Carey Landon; data posts need a name to be trusted)

**Missing depth**
1. Broken: "AI Workforce Evolution" (2025-08-01) has an empty body (0 characters) → unpublish it or fill it
2. Stand-in: the blog-post "Subscribe" form shows "You're subscribed" but sends nothing (the `blog.js` submit handler only toggles text) → wire it to HubSpot or remove it (it silently loses leads)
3. Seven "Article" posts have no topic, so they only show under All, including the Herrmann customer story → map them to topics and add a "Customer stories" topic (the field stories are the blog's best conversion content)
4. Off-buyer 2025 SEO filler ("Mini-Duct HVAC Systems Explained", "Smart HVAC Sensors Guide", "HVAC Business Coaching for Growth" at about 1K characters) → hide from the index (dilutes "stories from the field")
5. The post-page closing CTA "Never Miss a Moment" is the same on every post → match it to the post: Responder post → "Hear the AI book a call" (talk.html); LSA post → google-lsa.html (topic-matched CTAs convert readers)

**Page top 3**
- Blog: card thumbnails are Unsplash stock. Restore the Sanity covers and use real customer stills.
- Blog: lead with the Nov 3 "Responder books more than the typical CSR" post, not the April funding post.
- Blog: fix the empty "AI Workforce Evolution" post and the fake Subscribe form.

### Coach (`coach.html`)
**Headers and copy**
1. Hero button "GBI Pools Case Study" → "Rescue Air Case Study" (`customer.html?slug=rescue-air`) (GBI's story is about Outbound and gives Coach one line; Rescue Air's is about Coach: "2 CSRs promoted into managerial roles from Coach insights," Sanity rescue-air)
2. "7,000+ calls retyped in ServiceTitan in 90 days, with no one touching them" → "3 hours a day of call review given back" **(the 7,000+ needs source**: it's not in the brody-pennell-platform-consolidation story or Slack; the 3 hours is in that story and matches Manny's quote)
3. "Anyone under 60% on both gets flagged." → "Set your own red, yellow and green lines for every CSR" (wrong as written: in avoca-next, thresholds are per-team settings; the defaults are score under 60 and booking rate under 50, and nothing requires "both")
4. "Score every call, flag every missed booking, coach every rep." → "Grades every CSR and AI call on your rubric" (grading the AI and the humans on one scorecard is the differentiator, and right now it only appears as a 4-word bullet; brain coach.md, `is-avoca-agent.ts`, `bot-template` rubric)

**Images and video**
1. Hero animation `assets/coach/hero/anim.html` uses stock headshots (`p-jackie.jpg` is a stock call-center photo; `p-marco.jpg`, `p-ana.jpg`, `p-dee.jpg`) → swap for initials avatars, or use real CSRs from `esteban-customer-videos-1211/stills/rescue-air/rescue-air-1.jpg` with consent (no-stock rule)
2. Film background `assets/sky.mp4`, the same as on analytics, inbound, google-lsa, human-in-the-loop, outbound, simple-scheduler, speed-to-lead and web-chat → Rescue Air Mux loop `nBER8PnmxBgp01VFVA7KKlV6XmIWLHEshx02ovl1CuMyg` (CSR on headset, Andreas with a CSR: coaching on screen)
3. Results panel uses the Brody consolidation thumb `ff6f52fd...` (also on customers, enterprise, web-chat, speed-to-lead) → lead with Rescue Air (thumb `2010aa7e...` or YouTube `d3ZawzE78Ao`). For Brody, Need: a photo of Manny Andrade at the call center floor, from Brody Pennell via their CSM (the quote is his and he's never shown)
4. "Who runs on Avoca" logo row (Brody, Sila, Apex, Genz-Ryan, Lodi, Window Nation) is the same row on 26 pages and includes non-Coach customers (Lodi is Responder only in Sanity) → use Coach users: Brody Pennell, Rescue Air, GBI Pools, Apex Service Partners, H.L. Bowman. Need: a Rescue Air logo file.

**Missing depth**
1. Second results panel: Rescue Air, "2 CSRs promoted into managerial roles from Coach insights," with the quote "By introducing Avoca Coach we were able to promote two CSRs to managerial positions, and because we use Avoca's AI CSR, we didn't have to backfill those positions." (Sanity rescue-air) (the only Coach outcome a manager can picture)
2. Show the ServiceTitan moments: Coach appends the call summary and review link to the job, writes the call memo, and opens recovery tasks for unbooked calls (avoca-next `coach/AGENTS.md` Job Summary append and Memo Insights; brain coach.md `recovery_tasks`). Need: a 3-shot UI strip from a demo team (these are what make it more than a scorecard)
3. Add a "works with your phones" line: ServiceTitan, Five9, Dialpad, RingCentral and CallRail calls, with reclassification and recovery tasks working best on ServiceTitan (brain coach.md telephony sources; every buyer asks this)
4. Add a multi-location line: an enterprise view that scores every location in one place (avoca-next enterprise coach routes; fits the Brody, Apex and Sila buyers in the logo row)

**Page top 3**
- Coach: point the hero case study at Rescue Air (2 CSRs promoted) instead of GBI Pools (Outbound).
- Coach: source or replace "7,000+ calls retyped," and fix the false "under 60% on both gets flagged" rule.
- Coach: replace the stock headshots in the hero animation and the shared sky.mp4 with the Rescue Air loop.

### Compare (`compare-avoca-vs-broccoli.html`, `data/compare/avoca-vs-broccoli.json`)
Context: on Dec 9, Rafi Derringer flagged this table and the booking-rate claims in #marketing (https://avoca-workspace.slack.com/archives/C091E2LT37A/p1796841930449249), and Nicole set up a review for Dec 10. On Dec 8, Brooks's direction for the Rentokil one-pager was "lead with our results, don't knock the competitor" (https://avoca-workspace.slack.com/archives/C0CNF4E7F50/p1796770860180859).

**Headers and copy**
1. "Broccoli books the call. Avoca books the job right." → "The Broccoli alternative that makes your changes for you" (a true, concrete difference that doesn't knock them; an Apex operator said it in their own words on Oct 27: "Broccoli is more of like, 'Here's your tool. You guys tweak it.'" #apex-service-partners)
2. "Just some of the industry leaders that chose Avoca over Broccoli" (Sila, Brody Pennell, Window Nation, Milestone, TurnPoint, Genz-Ryan, Call Dad, H.L. Bowman, Aire Serv, Top Flight) **(needs source, per logo)** → retitle "Trusted by," or show the switchers we have on record: Intermountain brands incl. Superior Water & Air (#intermountain Oct 6; #marketing Dec 9), Apex Atlantic North (#p-rentokil Dec 8), ProSkill Services (#p-idesigntuscon Nov 3) (a false "chose over Broccoli" next to a named logo is the biggest credibility risk on the site)
3. "130+ home service businesses have chosen Avoca over Broccoli since 2025." **(needs source)**: nothing in Slack or the brain; keep only if RevOps can list them
4. "One shop went from 75% to 89% after leaving Broccoli. Typical gain: 3.5 points." → "Superior Water & Air went from 75% to 89% booked after switching" (needs their OK. Reconcile 89 with the 88 in the Dec 8 Rentokil one-pager. Drop the 3.5: Nicole says it comes from 20 switchers and "isn't a perfect apples to apples comparison" (https://avoca-workspace.slack.com/archives/C091E2LT37A/p1796853085019379), and Rafi objects. The calculator's "$34,000 a month" and "+$408,000" a year are built on the same 3.5, so remove them or base them on the visitor's own booking rate)
5. Side-by-side "Full platform: Attract and Direct Mail..." → "Human in the Loop CSRs, Direct Mail and Coach in one platform" (HITL is the brain's #1 "where Avoca wins" over Broccoli and appears nowhere on the page; Attract is pre-GA and attract.html says "Get Early Access," so label it early access or drop it. Broccoli's QA & Coaching is real: broccoli.com menu, Dec 11)
6. Setup and Support rows: broccoli.com now says "A dedicated implementation team and AI Strategy Lead help you launch" → update the Broccoli column to match, and make Avoca's row concrete: "Live in 2 to 3 weeks, tested with you on 10 to 15 calls" (taken from the page's own FAQ; needs a source from Onboarding)
7. FAQ "Broccoli is a better choice if you're a smaller shop that wants to change everything yourself." → "Pick Broccoli if you want to tune the AI yourself" (Rafi, Dec 9: "I dont think we want to encourage this with smaller shops"; this keeps the honest fit line from competitors.md)
8. FAQ "Broccoli prices by quote" and "terms run from month to month to a year" **(needs source)**: the brain's competitors.md says about $950/mo, 6-month contracts and 1 to 2 day self-serve go-live (field intel). Reconcile before publishing.

**Images and video**
1. The same Sila interview (Mux `3yc3sJt01zvU3fjuxkWrO4lT1Guec1LGyCm01hWv00eikk`) plays twice on this page and is also the demo.html film; here it sits behind quotes from H.L. Bowman and Top Flight → behind the quotes, use Top Flight loop `BUV5IyBA1F1qkJW01fHJoCX5hWYbYSZh00Pr3LBgvNSaM` or H.L. Bowman's video (YouTube `qBVGyQEmNok`) (the footage should match the speaker)
2. "Answer film" slot → the approved HVAC call (Modern Heating & Air, team 2366, `esteban-industry-calls-1113/hvac/`) where the AI asks about the job before booking (shows the "Will the AI follow my rules?" claim instead of telling it)
3. If the strip becomes real switchers → Need: Intermountain, Superior Water & Air and Apex logos with written OK, via their CSMs (John Campbell for Intermountain)

**Missing depth**
1. Broken: FAQ answers show raw markdown, "[Book a demo](https://www.avoca.ai/demo)" and "[talk to Avoca's AI CSR](https://www.avoca.ai/try-avoca)", as text, and the links point to the old site → render them as links to demo.html and talk.html
2. Broken: "Compare Avoca with other tools" links to compare-avoca-vs-hatch.html, -netic.html and -sameday.html, which don't exist in the repo (404s)
3. Unsourced stats: "99.8% ... for 147 ServiceTitan customers," "17-point gap," "80+ multi-location groups run 650+ locations," and the bars "HVAC calls 74 → 93" / "Plumbing and water calls 76 → 87" are all **(needs source)**. "40+ brands, $100M+ booked" is fine (Sanity sila-services).
4. Unsourced quotes: "Broccoli would quote people over the phone...", "I love Avoca's booking for us...", "We never talk to anybody at Broccoli..." (need a call ID or Attention link). The Bryan Enders line "We did a bunch of tests..." isn't in Sanity (his Sanity quote is "The best decision I've ever made for the business."). "Jonathan Unzueta Rojas, Service Manager" appears nowhere; Sanity's Top Flight quote is Braquel Norwood's. Real alternatives: the Apex operator (Oct 27, #apex-service-partners) and Intermountain's Holly, "It seems like everybody overall is pretty happy with Avoca compared to Broccoli." (#intermountain, Oct 6). Both need customer OK.
5. Concrete true differences the page skips: HITL live CSRs when the AI can't book; ServiceTitan Adjustable Capacity API, so it books only what the board can take (competitors.md "AdCap API access"; nav changelog "Custom Capacity"); pest and field CRMs (FieldRoutes, PestPac, Workiz, FieldEdge; verify on the CRM Tracker, app.avoca.ai/admin/crm-tracker); and the Nov 3 blog result that Avoca's AI has been level with or ahead of human CSRs since July (a sourced booking claim that doesn't depend on Broccoli's tagging)

**Page top 3**
- Compare: the "chose Avoca over Broccoli" logo strip and "130+" have no source. Show the real switchers (Intermountain/Superior, Apex AN, ProSkill) or retitle "Trusted by."
- Compare: drop the contested 3.5-point stat and the calculator built on it. Lead with HITL, Direct Mail and AdCap as concrete differences, per Rafi and Brooks.
- Compare: fix the raw-markdown FAQ links and the 3 related-comparison links that 404.


### Customers (`customers.html`)
**Headers and copy**
1. Genz-Ryan bento tile: "100% of incoming calls handled" → "115 jobs booked by AI in month one" (the 100% figure isn't in the Genz-Ryan story, which is about Outbound; 115 is in its body, slug genz-ryan-outbound)
2. Grid card title: "GBI Pools: $100K in One Weekend" (customers.js CARD_T) → "GBI Pools: $100K Booked in One Week" (the body says "$100,000+ in one week", not a weekend)
3. Grid card title for Top Flight, from Sanity caseStudyTitle: "How Top Flight Electric 10x'd Their Booking Rate" → "Top Flight Electric: 10% to 75% After Hours" (the body says "10% to 75%, a 7.5x improvement", so "10x" isn't sourced)
4. Seven grid cards still use raw Sanity titles, while 11 have clean one-line CARD_T titles. Examples: "After-Hours Booking Revolution at Aire Serv, Sevierville", "How Rescue Air Answers Every Call and Promotes From Within", "Call Dad Scaled Instantly with Avoca AI", "How My Plumber Plus Eliminated Hold Times". Suggested: "Aire Serv: 58 to 208 After-Hours Bookings", "Rescue Air: Two CSRs Promoted", "Call Dad: 78% of Calls Handled by AI", "My Plumber Plus: Zero Hold Time" (each number is in its own story body; this makes the grid read as one set)
5. Sub: "Real results from the teams that run on Avoca." → "Booking rates, revenue and hold times from shops like yours." (says what the proof is, not just that it's real)
6. "Built for every trade" links are `href="#"` (dead) and list Automotive, Restoration and Home Improvement, which have no stories → point each to its industry-*.html page, and show only trades that have a story or an approved call (dead links on a proof page cost trust)
7. Meta description is the site-wide boilerplate ("Avoca is the AI front office for service businesses…") → "Customer stories from HVAC, plumbing, pest, fuel and garage door teams running on Avoca." (page-specific for search)

**Images and video** (grid cards render the Sanity `thumb`; none use a loop today. Mux IDs and stills are from asset_bank B, stills in esteban-customer-videos-1211/stills/<slug>/)
1. Aire Serv Granbury card: no thumb, so it shows a grey skeleton box. It is also `featured: true` in Sanity and has no YouTube → Need: 3 phone photos (the one remaining CSR at the desk, the owner, a van) from the Granbury owner (team 298). Hide the card until they arrive (no photo or video of them exists anywhere).
2. Wilson Companies card: no thumb, and the Sanity `body` is empty (0 chars), so the story page renders blank apart from the fake call card → hide the card. The only loop, `558TZU01VTjKhVYjQydNt6qPaZb2Q9Tvzmr1mAY4TN02E`, is John Wilson alone in a studio (needs John's OK) → Need: real shop/van photos from Wilson, plus a written story (no real footage).
3. Card by card, current Sanity thumb → replacement:
   | Card | Now | Loop (Mux) | Still |
   |---|---|---|---|
   | Milestone | Sanity b5e17ec4 (also enterprise ×2, google-lsa) | `rIok02pfkCYPVMDc3am2uWBAeKuQHRo01400oi1uxiN02wA` | milestone/milestone-1.jpg (Alan laughing, wide) |
   | GBI Pools | Sanity 433c4b1c | `jMDFZQ4IbccfPeddD3WAnPV9bYMUdoHoJRagm02j9LuU` | gbi-pools/gbi-pools-1.jpg (meeting under sign) |
   | Shipley Energy | Sanity 1285d3f8 | `KNfhXoje8c5p01rtulJqhgDOe2nWPqMZpVFiSuNbw0101o` | shipley-energy/shipley-energy-1.jpg (Matt coaching CSR) |
   | Rescue Air | Sanity 2010aa7e | `nBER8PnmxBgp01VFVA7KKlV6XmIWLHEshx02ovl1CuMyg` | rescue-air/rescue-air-1.jpg (call-center floor) |
   | Top Flight Electric | Sanity 57dabdd4 (.heif) | `BUV5IyBA1F1qkJW01fHJoCX5hWYbYSZh00Pr3LBgvNSaM` | top-flight-electric/top-flight-electric-2.jpg (Braquel) |
   | Call Dad | Sanity 28acf184 (1200×630 OG crop) | `xM6018y7IzzOx5OT44q1WCzvzrysTJj6ZAsNMy02lT9sY` | call-dad/call-dad-1.jpg (team group) |
   | My Plumber Plus | Sanity 60c9d603 (square .heif, also on enterprise) | `Q4JGLSSLfDR02nSDR3OR6F1qd302eIRYsWffKhN02EB5QE` | my-plumber-plus/my-plumber-plus-1.jpg (Phil + Jason) |
   | Aire Serv Sevierville | Sanity 1318f857 (.heif) | `TYnn7tfOyr4Xtt5JmKWDUetaKrBaD4E4QBjAREuACXo` | aire-serv/aire-serv-1.jpg (Nicki at desk) |
   | Brody Pennell, Four Platforms | Sanity ff6f52fd (on 5 pages: customers, enterprise ×3, coach, speed-to-lead, web-chat) | accordion Mux `mB02QvuewYlR26fkzu780202R01WQq556fxH016ucXi17gQs` or S2E4 highlight `013JnwNpc0100y8qaJrMVaQRvl4KnxqTdQA00PVR4ikD3CA` | assets/customers/brody-main.jpg |
   | Sila | Sanity 75920aba | accordion Mux `y6i7zoryusYRIUq00o3n2lfUXuP012GEC583OOOJw3Mm4` (Frame.io final 1:57 for a fresh cut) | assets/segments/sila-unload.jpg (real Sila crew) |
   | Brody Pennell, Direct Mail | Sanity 8a698004 | none: use assets/direct-mail/film.mp4 | the real July mailer, Sanity 06ccfd9a4ebd86c0fc1a8fc656981109dc7fab56 |
   | Genz-Ryan | Sanity 51c5907d | Need: 12s loop cut from the Frame.io final (1:57) | assets/customers/genzryan-still.jpg (real vans) |
   | Lodi Garage Door | Sanity 1a94d105 | Need: loop cut from YouTube 52Kvg9gkpMc | Need: 3 stills from the same video |
   | HL Bowman | Sanity 090eed69 (1059×690 webp) | Need: loop cut from YouTube qBVGyQEmNok | assets/customers/hlbowman-poster.jpg |
   | Viking Pest | Sanity e233b48 (1280×720) | none exists | Need: tech/van/office photos from Viking via its account team (no video) |
4. Hero accordion (JS, chFeature): only Brody and Sila get a loop. Shipley and GBI open on stills → add the Shipley and GBI loops above (PAN_VID). Viking has no footage, so swap it for Milestone (loop above) (every open panel should move).
5. Early Adopters film `assets/customers/early-adopters.mp4` (16 MB local file, Lawrence Castillo/Brody) is also on demo.html. Sila's interview Mux `3yc3sJt01zvU3fjuxkWrO4lT1Guec1LGyCm01hWv00eikk` is on demo + compare. Brody now carries the hero accordion, the film, the first bento tile and the pinned first grid card → move the film to Mux and lead the bento with Milestone or Shipley (one customer shouldn't fill the page).

**Missing depth**
1. Customers with video but no story card. Add each as a card linking to its video until a story is written: Four Seasons (Frame.io final 1:53 + loop `uYPBa029NCMzm0001uhdzufEQqepPngKfpkTrx1Mmbtz2c`), Homer Home Service (YouTube LfKiAM75Xxg + loop `Z7g58ZxzQX3EwAs02LtjyikLw00r35BUoo00pouCFi8Yyk`), AAA Service Plumbing (YouTube UaVrfatIUwM + loop `02vXZVuQEFhB1jnDyctyhwWdicT6DxerDujmzQ0002mEBs`), Granite Comfort (YouTube uc-hddWPA1U, U9aq9TqEXNI; already has 2 live avoca.ai pages), and podcast guests Medley (S2E5 `oX02ES2U8mUHlfIsbN8L9v002GyI02ojQkGZiTm01I01A003k`), Guild Garage Group (S2E2 `sp9144cFHrAj4mmT500NMHyHGq2ryNPyyEpLK9XTKDpU`), Catalina Cleaning (S2E1 `VSHhd4G8EP1hxCrptKB4ZTauoQpCfnyf2l5d5f19TKI`), Town & Country (LnxFeGTvzvk), Golden Rule (lkkOi_yVuOA). This more than doubles the proof, and adds plumbing, garage door and cleaning voices.
2. Trade gaps: there's no roofing, restoration, junk removal, movers or auto story. Auto has an approved call (TSSC Bedford, 3523), so it could get a call card. Roofing and restoration calls must stay anonymous. (Owners filter by their own trade first.)
3. Industry tags: Rescue Air, Call Dad and Wilson have `industry: null`, so they show as "Home services". My Plumber Plus is tagged "HVAC Services" but is plumbing + HVAC (per its body). Fix in Sanity so the trade filter finds them.

**Page top 3**
1. Hide Wilson (empty story) and Aire Serv Granbury (grey skeleton) until real photos and a body exist; request photos from both owners.
2. Fix the card stats that aren't in their stories: Genz-Ryan "100% of incoming calls", GBI "One Weekend", Top Flight "10x'd".
3. Swap Sanity thumbs for the 12 Mux loops and stills, and add Four Seasons, Homer, AAA and Granite Comfort cards.

### Customer story template (`customer.html`)
**Headers and copy**
1. The lede under the title is the Sanity `roiSummary`, and several aren't results or aren't in the body:
   - Top Flight: "A+ BBB Rating & 8 Years of Service" → "After-hours booking rate up from 10% to 75%" (body)
   - Aire Serv Sevierville: "70% Booking Increase" → "After-hours bookings up from 58 to 208" (no 70% anywhere in its body)
   - Brody Direct Mail: "How one of LA's top shops idesigns and launches mailers in a day." → "Mailers designed and launched in a day, not weeks" (typo "idesigns", and it's the same line on the demo carousel)
   - My Plumber Plus: "No more missed calls" → "17% higher booking rate on overflow calls" (body)
   - HL Bowman (roiSummary null, falls back to the excerpt) → "70% revenue growth year over year" (body)
   - Call Dad (null) → "78% of all calls handled entirely by AI" (body)
2. Top Flight Sanity excerpt: "boosting booking rates from 10% to over 70%, unlocking $170K in new revenue, creating capacity for four new hires" → "from 10% to 75%, $175K in new revenue, 4 new technicians hired" (match the body's Results bullets; the excerpt feeds search and live-site cards)
3. My Plumber Plus excerpt: "$129M Revenue & 13% Growth with Avoca AI" → "Zero hold time and 17% more bookings on overflow calls" ("13% growth" isn't in the body, and $129M is their total revenue, not an Avoca result)
4. Milestone body contradicts itself: the prose says "rose from 75% in October 2025 to 85% in October 2026", the bullet says "~80% → 85-90%", and enterprise quotes the bullet → pick one in Sanity (a reader who checks will see both)

**Images and video**
1. Every story gets the same hardcoded call card (customers.js `CALL`): "Maintenance Call · Dana Whitfield · AC not cooling · Today, 2–4 PM". It even appears on GBI Pools, Viking Pest, Shipley fuel, Lodi garage door and Brody Direct Mail → for each trade, use an approved real clip from asset_bank D: HVAC Modern Heating & Air (2366), garage door Precision Garage Door Phoenix (3146), energy Townsend (3417), plumbing Alex call, pest anonymous Excel Pest call. Drop the card where no clip fits (a fake AC call on a pool story reads as a template).
2. Wilson's story renders only that fake call card, because the body is empty. Granbury renders a skeleton hero → see Customers 1–2.
3. The quote card's photo is always the company thumb (`faceImg`), even when a named person speaks → use the person's still where we have one, e.g. Braquel for Top Flight (top-flight-electric-2.jpg), Matt Sommer for Shipley (shipley-energy-2.jpg), Garrett for GBI (gbi-pools-2.jpg). A face next to the quote is the proof.

**Missing depth**
1. Unattributed quotes in Sanity: Rescue Air ("If you want to sleep at night…"), Viking, Call Dad, Genz-Ryan headline quote, Brody Platform Consolidation ("We can buy three, four, or five more locations…") → Need: speaker name and title from each customer. Rescue Air's footage features Andreas (confirm it's him). An anonymous quote reads as marketing copy.

**Page top 3**
1. Replace the one fake "Dana Whitfield, AC not cooling" call on every story with trade-matched approved clips, or remove it.
2. Rewrite the roiSummary ledes that aren't results (Top Flight, Aire Serv, MPP, Brody DM typo).
3. Fix the Top Flight excerpt (70%/$170K → 75%/$175K) and the Milestone 75% vs ~80% conflict in Sanity.

### Demo (`demo.html`)
**Headers and copy**
1. "Listen to how Avoca handles real calls across trades and needs." All four calls have `src: ""` (no audio). They are scripted with made-up callers (Priya Shah, Dana Whitfield, Marcus Lee, Erin Walsh) → load the approved real clips (Modern Heating & Air 2366, Alex plumbing call, Precision Garage Door 3146, Townsend 3417, TSSC Bedford 3523). Until then use "Sample calls across trades". (Calling scripts "real calls" on the conversion page is the riskiest line on it.)
2. After submit, the title flips to "You're booked in" while the body says "Thanks, we'll be in touch shortly to set up your demo." → title "Pick a time below", done line "Your invite is on its way." (the two lines contradict, and nobody is booked until they pick a time in Chili Piper)
3. H1 "Capture every lead and win every customer" → "Hear Avoca answer calls for your shop" (says what they get in the 30 minutes). If Rohan's SE team confirms every booked demo gets a Demo Line Builder line, use "Hear your own AI agent before the call".
4. "Trusted by 1,000+ service businesses" **(needs source)**. The same count appears on blog, coach, attract and analytics, so source it once and reuse.
5. Call tags don't match the calls: "New lead" on "Billing dispute escalation", "Dispatch" on "AC and fire alarm booking" → "Escalation" and "Booking" (accuracy)
6. Meta description is the site-wide boilerplate → "Book a 30 minute Avoca demo and hear it handle calls from your trade." (page-specific)

**Images and video**
1. Customer carousel next to the form (dm-right): it cycles all 16 stories every 7s and shows each `roiSummary` as the quote. That includes "A+ BBB Rating & 8 Years of Service", the unsourced "70% Booking Increase", the "idesigns" typo and an unattributed Rescue Air quote → curate 4 slides with a face and a sourced number: Sila "$100M+ booked Jan to Oct '26" (loop/still above), Brody "~70% → 90% booking rate", Shipley "0 hold time on the coldest days" (loop `KNfhXoje8c5p01rtulJqhgDOe2nWPqMZpVFiSuNbw0101o`), GBI "24 business hours → under 5 minutes" (loop `jMDFZQ4IbccfPeddD3WAnPV9bYMUdoHoJRagm02j9LuU`). This is the proof beside the form, so it must be the strongest.
2. Repeats: "One platform, one front office" plays Sila's interview Mux `3yc3sJt01zvU3fjuxkWrO4lT1Guec1LGyCm01hWv00eikk` (also on compare-avoca-vs-broccoli). The Early Adopters film (early-adopters.mp4, Brody) and the whole Brody/GBI/Sila/Genz-Ryan bento are copied from customers.html, including the unsourced Genz-Ryan "100% of incoming calls handled" → keep one video band on demo and fix the Genz-Ryan tile (see Customers 1).

**Missing depth**
1. "What happens after you book" (4 steps: book, see it on your calls, set up your agent, go live) is still in data/demo.json and the repo, but it isn't in tonight's inventory → put it back directly under the form, with a sourced time to go live **(needs source)**. Not knowing what happens next is the top reason owners don't submit.
2. Form friction: email, then 5 fields (industry, phone, company, location, call volume) → drop "Company name" (derive it from the email domain). Add Junk Removal and Movers to Industry, since we have pages for both but the dropdown lacks them. Fewer fields on the one page that matters.
3. No owner face or quote next to the form, only logos (Window Nation, Apex and Omnia have no story) → put one quote beside the form, e.g. "The best decision I've ever made for the business." from Bryan Enders, President, HL Bowman (Sanity hl-bowman) with hlbowman-poster.jpg (one owner vouching beats five logos).

**Page top 3**
1. Swap the scripted, silent "real calls" for approved real call clips, or relabel them as samples.
2. Fix the post-submit state ("You're booked in" vs "we'll be in touch") and restore "What happens after you book" under the form.
3. Curate the form-side carousel to 4 sourced stories with faces; cut the BBB, 70% and typo slides.

### Direct Mail (`direct-mail.html`)
**Headers and copy**
1. Story quote: "Tracking is everything for our company. At the end of the day, ROAS is what matters most." (David Salgado). It isn't in the Sanity story or on the live page, and I found it nowhere in public Slack **(needs source)** → "Being able to launch the campaign in a day instead of waiting weeks has been huge for us." (David Salgado, in the brody-pennell-direct-mail body)
2. Story quote: "It's quick. It's nice. You put your own ideas in there." (Jordan Davis) is also not in the story **(needs source: interview transcript)** → keep it only if the transcript has it. Otherwise use David's sourced "We got to work together on this, and it's working amazing for us so far." (same body)
3. "11–12x → 16.4x return on July mailers, with every call counted" → "return on July mailers to new customers, month still open" (the body's own caveat is "sent to new customers only and with the month not yet over")
4. Tracking mock: "July tune-up mailer · Revenue $64,300 · Jobs booked 41" reads as Brody's real July result **(needs source)** → use Brody's real numbers, or label it "Sample campaign" (a made-up number on a tracking pitch undercuts the pitch)
5. H1 "Direct mail, supercharged." → "Postcards tracked from mailbox to booked job" (names the differentiator, not a vague adjective)
6. "Who runs on Avoca" over Sila, Apex, Genz-Ryan, Lodi and Window Nation implies they mail with us. Only Brody has a direct mail story → "Brands that run on Avoca" (accuracy)

**Images and video**
1. Story panel 1 image: Sanity 0a0a5472 (Brody hero, also on analytics.html) → the actual July mailer from the story: front Sanity `06ccfd9a4ebd86c0fc1a8fc656981109dc7fab56-632x434.png` ("80+ years… $80 anniversary tune-up") and back `a93190557698f669bf0c9b006baf23d3405d8035-616x419.png` (the real card is the best proof the product makes good mail)
2. Both story panels repeat the same Brody square logo, Sanity 61953f5e. It's also on coach, analytics, speed-to-lead and web-chat → use it once.
3. `jordan-davis-shoot.jpg` has alt="Brody Pennell" → alt "Jordan Davis, Marketing Coordinator, Brody Pennell" (accessibility; it's a named person)
4. "AI designs the card" has no product visual → Need: a 10s screen capture of the Avoca DM editor turning a brief into the Brody $80 tune-up card, from the direct mail product team (the claim needs to be seen)
5. Hero film `assets/direct-mail/film.mp4` is real Brody footage with the card overlay. Keep it; it's used only here.

**Missing depth**
1. Add the third sourced Brody result: "Calls the same day the mailers landed, instead of three weeks or more" (body). Speed to the phone ringing is what an owner feels.
2. Only one direct mail customer → Need: a second team with tracked returns, pulled from the DM tracking data (direct-mail-tracking) **(needs source)** (one customer reads as a pilot)
3. "Follow Up With a Text to Close the Deal": direct mail runs as a node in Outbound workflow campaigns (avoca-next processWorkflowCampaignDirectMailNodeExecutions) → show the card plus the follow-up text as one sequence, and link /outbound (cross-sell depth)
4. No pricing, minimums or turnaround from approval to mailbox **(needs source)**. Owners budget mail per piece.

**Page top 3**
1. Replace the two unsourced quotes with David Salgado's sourced lines.
2. Show the real Brody July mailer (front and back) instead of a generic hero still.
3. Fix the 16.4x caveat ("new customers, month still open") and label or source the $64,300 / 41 jobs mock.

### Enterprise (`enterprise.html`)
**Headers and copy**
1. Brody quote "We can buy three, four, or five more locations…" is captioned "Lawrence Castillo, President, Brody Pennell". Sanity has no author for it (brody-pennell-platform-consolidation quoteAuthorName null); the name comes from a code fallback. Lawrence's Sanity title is "President and Operating Partner" → confirm the speaker from video m2s5kaNb_c8 and fix the title (enterprise buyers check attributions)
2. Milestone band: "Milestone's AI booking rate rose from ~80% to 85–90%" conflicts with the same story's prose, "75% in October 2025 to 85% in October 2026" → pick one in Sanity, then match it here
3. Sub "Deliver the best customer experience with one seamless journey." → "One AI front office for every brand and location" (concrete; drops "best" and "seamless")
4. FAQ "new locations typically take live calls within about three weeks of setup" **(needs source)**. Pair it with Sila's sourced rollout: "Simple Scheduler across more than 35 brands in two weeks" (sila-services body)
5. The Milestone quote appears twice on the page (story section and band quote tile) → make the band tile "This past winter… we were able to run 39 instances simultaneously." from Matt Sommer, President, Shipley Energy (Sanity quote), so each tile is a different voice
6. The hero CTA "Talk to our enterprise team" leads to the same SMB form ("Monthly Call Volume: Below 100…") → add "Number of locations" and route to enterprise AEs (an enterprise lead won't fill in "Below 100")

**Images and video**
1. Brody's Sanity still ff6f52fd appears 3 times here (story slide, band tile and the brody-poster hero) and on customers, coach, speed-to-lead and web-chat. Milestone b5e17ec4 appears twice here (hero, story slide) and on google-lsa. shipley-truck.jpg appears twice (hero, band) → hero: Milestone loop `rIok02pfkCYPVMDc3am2uWBAeKuQHRo01400oi1uxiN02wA` + Shipley loop `KNfhXoje8c5p01rtulJqhgDOe2nWPqMZpVFiSuNbw0101o`; story slides: Brody S2E4 highlight `013JnwNpc0100y8qaJrMVaQRvl4KnxqTdQA00PVR4ikD3CA`, Milestone S2E3 highlight `EW2uNYQE9a02v3tMgdorxLo3PH6C7mg66zglgf9In1Sc` (one asset per slot)
2. My Plumber Plus band tile uses the square Sanity .heif 60c9d603 → loop `Q4JGLSSLfDR02nSDR3OR6F1qd302eIRYsWffKhN02EB5QE` / still my-plumber-plus-1.jpg (real footage exists)
3. HL Bowman story slide uses hlbowman-poster.jpg (static) → Need: 12s loop cut from YouTube qBVGyQEmNok (the only slide that doesn't move)
4. The "One login, every location" video (every-brand-review.mp4, also the poster on private-equity) shows invented brands (Northline Plumbing, Summit Roofing…). That's fine as a UI mock, but caption it "Example dashboard" (enterprise buyers assume named brands are customers)

**Missing depth**
1. Sila, our biggest multi-brand proof, is only a logo here → add a band tile: "$100M+ booked across 40+ brands, Jan to Oct '26" (sila-services), plus Keith Chisholm's quote and the Sila loop/still (this is the enterprise story)
2. The "Missed peaks" pillar has no number → "39 calls at once on the coldest days" (Shipley quote) and "up to 100 calls at a time at one location" (Lodi body)
3. The "Scale up in weeks" pillar has no proof → "Simple Scheduler live across 35+ brands in two weeks" (Sila body) and "3 hours a day of call review given back" (Brody Coach, body)
4. Human in the Loop is absent from an enterprise page → "Responder and Human in the Loop booked nearly 9 of every 10 after-hours jobs" (Sila body)

**Page top 3**
1. Add Sila as the lead enterprise story (40+ brands, $100M+, 35 brands in two weeks).
2. Remove the repeats (Brody still ×3, Milestone ×2, Shipley truck ×2, Milestone quote ×2) using loops and Shipley's 39-calls quote.
3. Confirm the Brody quote's speaker and title, and source the "three weeks" go-live claim.


### Home (`index.html`)
Sources: Inventory 2/3 (F0CREEF5KBR, index.html section), repo v3 553f5dd, live curl of avoca-homepage-prototype.vercel.app tonight. Note: the inventory skips the growth module (`section.gw`, "Turn every first call into a customer for life"), but it is live and in the repo, so it is reviewed here. There is no podcast section on Home at all (only nav + footer links). The 12 industry pages are generated copies of Home, so every Home fix below lands on 13 pages.

**Headers and copy**
1. Hero: "Run a World-Class Service Business" / "The AI front office for every industry" → "Turn every call into a booked job" / keep "The AI front office for {HVAC pros, plumbers…}" (the current H1 says neither who it's for nor what they get; the rotating trade tag already handles "who").
2. Customers stat wall: "16.4x Return on new customers" → "16.4x return on Direct Mail, up from 11–12x" (it's Brody Pennell's July mailers to new customers only, Sanity `brody-pennell-direct-mail`; without "Direct Mail" it reads like an overall ROI). Link the card to that story (all four stat cards are `href="#"` today).
3. "40 Calls Handled Concurrently" → "39 calls answered at once in a cold snap" (Shipley's own quote says 39, Sanity `shipley-energy-complexity`; 40 is rounded up). Link to the Shipley story.
4. "115 Unsold Estimates Sold In Month One" → "115 jobs booked in month one" (Sanity title for `genz-ryan-outbound` is "115 Jobs Booked in Month One" and the Stories carousel already says "Jobs booked in month one"; the two labels contradict each other).
5. Unsourced stats on Home, each needs a source or comes off: "1,000+ businesses" (H2) **(needs source)**; "40,000,000+ Customer touchpoints" **(needs source)**; "270+ A/B tests on live calls this year" **(needs source)**; "+33% AI booking rate vs last year" and its Nov 2025 to Nov 2026 sparkline **(needs source: link the query behind the series)**; "Avoca has the largest dataset in the trades" **(needs source)**; Speed to Lead "a reply in 30 seconds" **(needs source)**.
6. Stories carousel placeholders and unsourced numbers (stories.js): HL Bowman "70% Revenue growth YoY" **(needs source; Sanity roiSummary is null)**; Sila "43 Locations nationwide · full rollout" **(needs source)** and industry tag is the placeholder "Industry"; Genz-Ryan "24%" and Lodi "1,000" both carry "Label needed in Sanity"; Genz-Ryan quote is credited to "Autumn Brekke", role "Genz-Ryan" (Sanity has no author: confirm with the AE) and lists Coach + HITL though Sanity has Outbound only. Fix: Sila stat → "$100M+ booked through Avoca this year" (Sanity `sila-services`, far stronger than "40+ brands").
7. Coach has no home on Home: the "After every call" (Coach) and "Take the Wheel" (Avo) items are `hidden` on the live page, and Web Chat, HITL and Direct Mail appear only as tags. Un-hide Coach as "After every call" and add Web Chat as a tag under "When they reach out" (owners can't buy what they can't see).
8. Product name drift: "Explore AI CSR" (features) vs "Inbound" (footer) vs "Responder" (story tags) → pick one public name, e.g. "Explore Inbound" (one product, three names on one page).
9. Control card: "Build powerful AI agents quickly—with or without engineering support." → "Trained on your services, prices and service area" (owners don't have engineers; em dash). "Secured to enterprise standards" has no body line → "SOC 2 Type II audited, with SSO for Okta, Entra and Google" (already stated in the FAQ).
10. FAQ "Does it work with my CRM?": "Yes. ServiceTitan (Certified App), Housecall Pro, FieldRoutes, PestPac and custom integrations." → "Yes. ServiceTitan, Housecall Pro, Jobber, FieldRoutes, PestPac and more" + link to integrations.html (it names PestPac, which the Integrations page omits, and skips Jobber and Workiz, which it lists).
11. One demo path: hero "Book a Demo", closing "Never Miss a Moment" / "Get a 30 min walkthrough" / "Get Started", then "Book a Demo" again → H2 "See Avoca book your calls", single button label "Book a demo" everywhere (three labels for one action). Both `href="#demo"` buttons (hero and "Real Work for Real Technicians") point at an anchor that doesn't exist on the live page; give the closing CTA `id="demo"`.
12. Title tag "Avoca — Growth Lives in Every Call" → "Avoca | The AI front office for home services" (em dash, and it's the retired retro hero line). Footer tagline "The AI workforce for service businesses" → match the hero ("AI front office").

**Images and video**
1. Hero: real Sila HQ drone footage (`assets/home-hero.mp4`, poster `assets/home-hero-poster.jpg`), but unlabeled → add a small caption chip "Sila Services, 40+ brands on Avoca" linking to the Sila story (real footage only works as proof if people know whose it is). The same Sila poster heads all 12 industry pages: swap per trade from the asset bank loops, e.g. Energy → Shipley `KNfhXoje8c5p01rtulJqhgDOe2nWPqMZpVFiSuNbw0101o`, Electrical → Top Flight `BUV5IyBA1F1qkJW01fHJoCX5hWYbYSZh00Pr3LBgvNSaM`, Plumbing → AAA Service Plumbing `02vXZVuQEFhB1jnDyctyhwWdicT6DxerDujmzQ0002mEBs`, Garage Door → Lodi loop `2GLqJ02Z201CCJ4jsyGKfYInMiivDs7LdehquMY6yyFUI`.
2. Growth module: the face riding the timeline is a stand-in stock avatar (`assets/av3.webp`, also on enterprise.html and all 12 industry pages) and the dollar steps "$640 / $769 / $11,768" plus the "Sustained revenue" and "Profit margin" lines have no source → either label the row "Example customer" and drop the dollar values, or Need: one real customer lifetime (first call to replacement) from a consenting customer's ServiceTitan history, e.g. Brody Pennell via its AE, with the homeowner's OK for a photo.
3. Customers feature tile: Brody Mux thumbnail `mB02QvuewYlR26fkzu780202R01WQq556fxH016ucXi17gQs` is also the Brody loop in the Stories carousel right below and on all 12 industry pages → use GBI Pools loop `jMDFZQ4IbccfPeddD3WAnPV9bYMUdoHoJRagm02j9LuU` here (Brody already owns three of the four stat cards).
4. Stories carousel has 5 customers (Genz-Ryan, Brody, Sila, HL Bowman, Lodi) → add Milestone `rIok02pfkCYPVMDc3am2uWBAeKuQHRo01400oi1uxiN02wA` ("books thousands of jobs a month", Sanity `milestone-electric-scaling`), GBI Pools `jMDFZQ4IbccfPeddD3WAnPV9bYMUdoHoJRagm02j9LuU` ("$100,000+ in one week from its first Outbound campaign", Sanity `gbi-pools-outbound`) and Shipley `KNfhXoje8c5p01rtulJqhgDOe2nWPqMZpVFiSuNbw0101o` (energy, Sanity `shipley-energy-complexity`).
5. Podcast: no section on Home, and the footer "Podcast" goes to the old www.avoca.ai/media → add a one-row podcast strip with S2E4 Lawrence Castillo, Brody Pennell highlight `013JnwNpc0100y8qaJrMVaQRvl4KnxqTdQA00PVR4ikD3CA` and S2E3 Milestone highlight `EW2uNYQE9a02v3tMgdorxLo3PH6C7mg66zglgf9In1Sc`, linking to podcast.html (operators talking to operators is the most credible content we have).
6. Logo strip (`v3-logos`) repeats the exact 8 logos in the customer grid directly above it, and four of them (Window Nation, Apex, Omnia, Straightaway) have no story anywhere on the site → swap the strip for logos with stories: Milestone, GBI Pools, HL Bowman, Rescue Air, Top Flight Electric, Viking Pest Control.

**Missing depth**
1. Hero has no proof above the fold (the only claim is the "$125M" banner, an investor message, and the blog says $125M is the total across Seed, A and B, not one raise) → add one sourced line under the CTA: "Sila booked $100M+ through Avoca this year" (Sanity `sila-services`) and a "Hear a real call" link to the approved HVAC call (Modern Heating & Air, team 2366, may be named).
2. Products ("Win The Customer, Then Win Them Again") have zero proof points; one sourced stat per item: Speed to Lead "GBI Pools cut lead response from 24 hours to under 5 minutes" (Sanity `gbi-pools-outbound`); AI CSR "Brody Pennell went from ~70% to 90% booked" (Sanity `brody-pennell-platform-consolidation`); Simple Scheduler "Sila's web scheduler 4x'd booking rate at half the cost" (Sanity `sila-services`); Outbound "Genz-Ryan booked 115 jobs in month one" (Sanity `genz-ryan-outbound`); Attract and Coach **(needs source)**.
3. Industries: all 14 tiles link to customers.html instead of the industry pages that exist; Pools, Lawn Care and Cleaning have no industry page, while Junk Removal has a page but no tile → link each tile to its `industry-*.html`, drop or build the three orphans, add Junk Removal, and put one named customer on each tile (HVAC Brody Pennell, Garage Door Lodi, Energy Shipley, Pools GBI Pools, Electrical Top Flight, Pest Viking). Three industry variants (`v3-ind`, `v3-bento`, `v3-ig`) share one H2; ship one.
4. "Jobs slip between tools" (rings and avo sections, the same idea twice) has no proof → keep one and add Lawrence Castillo's quote: "We had four platforms that didn't talk to each other, and now it's one, flexible system." (Sanity `brody-pennell-customer-service-legacy`).
5. Footer: Products column omits HITL, Direct Mail, Attract and Integrations; Customers, Podcast, Industries and Book a Demo point at the old www.avoca.ai pages though customers.html, podcast.html and demo.html exist.

**Page top 3**
1. Hero: say what they get ("Turn every call into a booked job") and put one sourced proof line plus a real call link under the CTA.
2. Fix the stat wall: relabel 16.4x as Direct Mail, 40 → 39, one "115 jobs booked" label, link every card, and pull or source 1,000+, 40M, 270+, +33%, HL Bowman 70%, Sila 43 and the two placeholder stats.
3. One demo path and real depth per product: fix the dead `#demo` anchors and button labels, give each product item one sourced customer stat, un-hide Coach, and point industry tiles at their industry pages.

### Integrations (`integrations.html`, `data/integrations.json`)
Checked every listed tool against avoca-next (main, 8890e7563ce, Dec 11). Everything the page lists has integration code (ServiceTitan `packages/service-titan`; Housecall Pro `lib/hcp`, `house-call-pro`; Jobber; FieldRoutes; Workiz; Google LSA; Thumbtack `apps/thumbtack`; Yelp; Facebook OAuth `apps/web/pages/api/auth/facebook`; HubSpot; Salesforce; Dynamics 365; Shopmonkey; Tekmetric; AutoLeap; AutoOps; CCC ONE; Vonage `vonage-vbc`; Google Calendar). Not supported, keep off the page: RealGreen (0 references), Successware, ServiceTrade, BuildOps (passing mentions only, no integration module).

**Headers and copy**
1. Lede "Avoca plugs into your field service software, CRM, lead sources and phones, so every call ends as a booked job on your board." → "Avoca books into your field software and logs every lead in your CRM" (HubSpot, Salesforce and Dynamics log calls and leads, they don't hold a job board).
2. Field service shelf is missing supported systems: PestPac (dashboard `integrations/crm/pestpac`; the Home FAQ and the Viking story both name it), AccuLynx (roofing; booking + calendar writes live at Valor's 7 brands), ServiceFusion, FieldPulse, simPRO, JobNimbus, Leap, ServiceMinder, Cargas (energy) and Zoho CRM all have integration code → add at least PestPac and AccuLynx (they anchor pest and roofing), and confirm the rest are GA with Katie before listing. FieldEdge exists but only behind the `fieldedge_live_availability` flag → list as "Beta" or leave off.
3. Lead sources shelf lists Google LSA, Thumbtack, Yelp, Facebook only → add Angi (`lib/angi`, `angi-setup`; Home's Speed to Lead tags already show "Angi's", which should read "Angi"). Per the list sent to Esteban today: Generac and Home Depot are "check with Katie first" (Home Depot is customer-specific routing through ServiceTitan's HD channel in code), so leave both off until she OKs; Inbound Text and Yelp Enterprise are beta, so tag them "Beta" if shown.
4. "Phones and calendars" lists Twilio, Vonage and Google Calendar but skips the contact centers mid-size and enterprise teams run: Dialpad, Five9, RingCentral, Genesys, 8x8, Nextiva and NICE CXone all have code in `apps/api/src/lib` → add a "Contact center" row (that's where a 50-seat buyer looks); Twilio is our infrastructure, not the owner's tool, so it can drop. Vonage support is `vonage-vbc` only → "Works with Vonage Business phones".
5. "Works alongside CCC ONE." → say what it does, e.g. "Shares estimates with CCC ONE" **(confirm with product)** (vague next to "Books appointments into…").
6. Meta description is the generic Home line → "Avoca books into ServiceTitan, Housecall Pro, Jobber, PestPac and more" (this page is an SEO landing page for "<CRM> AI answering").

**Images and video**
1. Shelf logos all have `alt=""` and only ServiceTitan and Google LSA carry their name in text ("Books jobs straight into Housecall Pro." has no visible name) → put the app name in each card (search and screen readers lose 18 of 20 names).
2. Bento "Built into your board." shows only logos → Need: a 10-second screen capture of a job landing on a ServiceTitan dispatch board as the call ends, from a consenting customer (Brody Pennell or Sila via their AE) or the ST sandbox (the claim "The job is on the board when the call ends" needs to be seen).
3. The ServiceTitan and Google LSA cards link to the old www.avoca.ai/integrations/servicetitan and www.avoca.ai/google-lsa → point Google LSA at google-lsa.html and build or relink the ServiceTitan page.

**Missing depth**
1. No customer proof anywhere on the page → add Viking Pest "After-hours calls booked straight into PestPac" (Sanity `viking-pest-control`) under PestPac, and Brody's "four platforms… now it's one" quote (Sanity `brody-pennell-customer-service-legacy`) in the bento.
2. ServiceTitan card needs one depth line: what syncs (job type, business unit, tags, arrival window) **(confirm wording with product)**, since "two-way booking" alone doesn't tell an ST shop how deep it goes.

**Page top 3**
1. Add the supported systems that sell our verticals: PestPac, AccuLynx and Angi now; FieldEdge as Beta; the contact-center row.
2. Hold Generac and Home Depot until Katie OKs them, tag Inbound Text and Yelp Enterprise "Beta", and keep RealGreen, Successware, ServiceTrade and BuildOps off.
3. Fix the lede and show proof: a real job-on-the-board capture plus the Viking PestPac line.


### Inbound / Responder (`inbound.html`)
**Headers and copy**
1. "The most experienced AI CSR in the trades." → "The AI CSR that books the job." with the sub "Milestone's AI CSR books 1,000+ jobs every month." (the superlative has no source; the Milestone line does, from Sanity story milestone-electric-scaling)
2. "Built for the hard calls" (scripted "Dana" vs "Average AI CSR") → keep the layout, but caption it "From a real call at Modern Heating & Air" and swap in that call's real turns (it's an invented script against a straw man; the real HVAC call bab887d5 is approved and may be named)
3. "Books into your CRM: Reads live capacity, so it never overbooks." → "Reads live capacity before it books." (a "never" claim is risky: on Nov 30 #responder-humans logged an Affordable Comfort window that got 7 jobs, 2 of them from the AI under the bypass rule the customer set)
4. FAQ: all 5 answers are HVAC-only boilerplate ("Many HVAC businesses...", "HVAC CRMs", "the correct HVAC technician") on a page meant for every trade, and "answered promptly, within two rings" has no source (mid-sized.html says "first ring"). Fix: reuse the 5 short owner answers from mid-sized.html, and answer "Will customers know it's AI?" with "Out of thousands of calls a week at Milestone, only 2 or 3 callers mention the AI voice." (Milestone story)
5. "1,000+ calls answered in 90 days that used to go to voicemail" → "1,000+ calls in 90 days in Phoenix alone" (the Lodi story says Phoenix alone, so the line should too)

**Images and video**
1. ob-film: `assets/sky.mp4` (a generic sky loop that is also the hero film on HITL, google-lsa, outbound, speed-to-lead, simple-scheduler, web-chat, coach, index and every industry page) → a real call player using the approved clips in Slack file F0CHUD7A695 (Avoca-Industry-Demos.zip): HVAC Modern Heating & Air call bab887d5 (may name), Precision Garage Door Phoenix 79b155df, Townsend energy 723e25b2, TSSC Bedford auto ce5a9ca9. Restoration 3a4cae83, roofing fdaf33b0, pest f952ed2d and home improvement 9c75f353 must stay anonymous. Electrical, junk and movers are not approved. (The flagship page has zero real calls today.)
2. "Hear our AI CSR voices" (Erin/Alex/Tucker samples for the fictional "Summit" brands) → keep it, but put it under the real-call player and title it "Pick a voice" (these are TTS samples, and the page plays them as if they were proof)
3. Customer panels: Lodi still `1a94d105...` (the same image is on google-lsa and 3 times on mid-sized) and the Shipley still → Mux loops Milestone `rIok02pfkCYPVMDc3am2uWBAeKuQHRo01400oi1uxiN02wA`, Rescue Air `nBER8PnmxBgp01VFVA7KKlV6XmIWLHEshx02ovl1CuMyg`, My Plumber Plus `Q4JGLSSLfDR02nSDR3OR6F1qd302eIRYsWffKhN02EB5QE` (real footage, not used on any page)
4. "Who runs on Avoca" logos (Brody, Sila, Apex, Genz-Ryan, Lodi, Window Nation: the same strip as google-lsa and HITL; Genz-Ryan's story is Outbound only) → Responder customers: Milestone, Brody Pennell, Rescue Air, My Plumber Plus, Aire Serv, Top Flight, Call Dad (logos are in their Sanity stories)

**Missing depth**
1. The results band needs booking-rate proof, and it only has Lodi and Shipley. Add: Brody Pennell "booking rate ~70% to 90%" (brody-pennell-platform-consolidation); Milestone "AI booking rate 75% to 85%, 1,000+ jobs a month"; GBI "AI CSR books ~15% better than our human CSRs" (gbi-pools-outbound); My Plumber Plus "17% higher booking rate than the old overflow service"; Aire Serv "after-hours bookings 58 to 208" (aire-serv); Top Flight "after-hours booking 10% to 75%" (top-flight-electric)
2. An answering-service comparison: the Sila CTO quote "booking rates that were well above our third parties and were getting close to our CSRs" (sila-services), and Rescue Air's "~$250 recovered per call that would have been missed" (rescue-air). Rescue Air's "sleep at night" quote has no author in Sanity, so attribute it to Andreas Boris only if he said it (needs source).
3. A CRM UI moment: Brody's line "books the right job on the right technician in the right slot, with the correct tags, notes, and marketing campaign attached" (Brody story) shown next to a real ServiceTitan job card screenshot (Need: a blurred ST job created by Responder, from Brody's TAM)

**Page top 3**
1. Put real AI calls on the page: the approved clips from F0CHUD7A695 replace sky.mp4.
2. Replace the unsourced hero superlative with "Milestone's AI CSR books 1,000+ jobs every month."
3. Rebuild the results band around booking-rate lifts: Brody 70 to 90%, Milestone 75 to 85%, GBI +15% vs humans.

### Google LSA (`google-lsa.html`)
**Headers and copy**
1. "Answer every message in seconds" / "Avoca replies inside Google's LSA messaging, day or night" → "Reply to every LSA message in under a minute" (the approved GLSA claim is "under 60 seconds vs a 42-hour industry average", from the talking points revised Jul 20 2026. Polling runs once a minute in code, and an Oct 30 #outbound sizing found 116 teams whose first text landed after their nudge delay, so "in seconds" overclaims)
2. "Google approved Avoca as a Booking Partner, so customers can book from your ad without calling." → "One of about 10 Google-approved LSA Booking Partners." (the scarcity is the hook; source: GLSA talking points, brain glsa-booking-partner.md)
3. Hero link "GBI Pools Case Study" → "Milestone Case Study" (GBI's story is Outbound and web forms with no LSA; Milestone's story names GLSA leads followed up "in about a minute")
4. "Flag bad leads for a credit: Rate spam or out-of-area leads to Google from Avoca and request the credit." → "Avoca finds spam and duplicate leads for you to rate for a credit." (checked in avoca-next: `google-lsa-feedback-candidates.ts` finds duplicate, solicitation, job-seeker and no-reply leads, and the rating goes to Google's ProvideLeadFeedback. Google decides the credit, with a 10-a-month rating limit, so the page must not promise the credit)
5. Second results panel "Handle sales and service / 1,000+ calls ... voicemail" (Lodi) → swap it for an LSA result (the Lodi stat is about phone overflow, not LSA, and it repeats on inbound and twice on mid-sized)

**Images and video**
1. ob-film: `assets/sky.mp4` (stand-in; reused site-wide, see Inbound) → Need: a 15-second screen capture of a real LSA message thread being answered and booked in the Avoca Texts view, PII blurred (Bryant or Milestone; ask Isaac Bardin / the STL team)
2. pr-gb: a mock ad for invented shops "Summit Ridge Heating & Air" and "Front Range Comfort Co." with 555 numbers and made-up ratings → Need: a real LSA ad showing the Book button for a customer who books through Avoca, used with permission (Milestone, via its AE). If you keep the mock, it must not use real-looking review counts.
3. Milestone panel: Sanity still `b5e17ec4...` → add the Milestone Mux loop `rIok02pfkCYPVMDc3am2uWBAeKuQHRo01400oi1uxiN02wA` (real footage, which beats a still)

**Missing depth**
1. A real LSA booking stat. Best found: Bryant Heating & Cooling had 583 appointments booked by text from LSA leads (Jul 10 to Nov 24), AI booked 34.1% of 1,710 message leads vs 19.0% across 348 GLSA teams, median first reply 28 seconds (#bryant-heating-cooling, Ava post Nov 25 2026). Needs Bryant's OK to be named.
2. The "42 hours vs under 60 seconds" contrast as a stat block (approved GLSA copy, talking points Jul 20 2026)
3. A UI moment for lead ratings: the dashboard rating dialog showing "credit requested" (Need: a screenshot from a demo team's LSA conversation page)
4. Risk check before you headline Milestone's "~1 min": #milestone flagged GLSA leads arriving 10 to 20 minutes late (Oct 8) and replies taking 30 to 40 minutes (Oct 1). Confirm current response times with Milestone's AM first.

**Page top 3**
1. Swap the off-topic Lodi panel for a real LSA result (Bryant 34.1% vs 19.0% fleet, pending OK).
2. Lead with "One of about 10 Google-approved LSA Booking Partners."
3. Change "in seconds" to the approved "under a minute", and point the hero case study link to Milestone, not GBI.

### HITL / Human in the Loop (`human-in-the-loop.html`)
**Headers and copy**
1. "Overall booking rate: AI alone vs + our CSRs" (two bars, no numbers) → give it a sourced number or cut it. Best available: "Our CSRs booked 58 jobs in one month that AI alone would have missed." (Wirenut win over Lace, brain battlecard; needs Wirenut's OK to name). Right now the chart implies a lift without saying what it is.
2. "Avoca AI 80-85% of calls / Avoca CSRs 15-20% of calls" (in the repo build) → keep it and cite it: the split comes from Luca Soltero's blog post why-avoca-has-a-human-in-the-loop-program. Or use Call Dad's real number, "78% of calls handled entirely by AI" (call-dad story).
3. "Our own in-house CSRs: A team at Avoca that takes over when a call needs a person." → "Avoca-trained CSRs take the calls AI shouldn't." (Brain strategy.md says "50 trained, US-based CSRs" but the blog says they "sit across North America". Confirm the headcount and location with Luca Soltero before using either. (needs source))
4. "Trained for the Avoca handoff: They know home services and our platform..." → "Every CSR roleplays against Coach before a live call." (concrete proof, from the HITL blog: "Nobody takes a live call until they're consistent")
5. "If someone asks to talk to a human, the call gets passed to our CSRs." → "AI books the routine calls, and our CSRs take the tricky ones." (escalation also covers frustration, complexity and edge cases, per brain responder.md, not only "asks for a person")

**Images and video**
1. `assets/human-in-the-loop/hero/p-jackie-face.jpg` (96px headset portrait that looks like stock, alt empty) → Need: real photos of 2 or 3 Avoca HITL CSRs at work, with consent, from Luca Soltero (HITL ops). Until then, use nothing rather than stock.
2. ob-film: `assets/sky.mp4` (stand-in, reused site-wide) → Call Dad Mux loop `xM6018y7IzzOx5OT44q1WCzvzrysTJj6ZAsNMy02lT9sY` plus YouTube `FZV2v7IJ_pQ` (Call Dad runs Responder Hybrid, which is AI plus human on one line)
3. Need: one real handoff clip (AI hands off, then the CSR greets the caller with the context already known), cut in the same v7 call-player look as the industry clips. Ask Luca Soltero for a good HITL call ID plus owner OK. This is the moment the page sells, and we have no recording of it.

**Missing depth**
1. No customer at all on the page. Add a Call Dad panel: "78% of all calls handled entirely by AI, 90%+ AI resolution rate," quote "It's allowed us to retain more of our CSRs and also grow them into other roles..." (call-dad story)
2. The handoff card as a UI moment. The blog lists what the CSR sees: caller and number, service and escalation reason, address and CRM match, residential or commercial, equipment age, homeowner status. Need: a screenshot of the HITL app summary panel on a demo team, from Luca or Kshitij Gera.
3. Owner FAQ is missing: what hours the humans cover (in #responder-humans on Nov 18 the AI transferred 24/7 while CSR pool hours were set per customer: needs source), whether callers wait on hold when all CSRs are busy (#responder-humans Nov 2), languages (Spanish is a $300/mo add-on per the product library), and cost vs AI only.

**Page top 3**
1. Put a real customer on the page: Call Dad (78% AI-handled), with its Mux loop and YouTube video.
2. Fill in or cut the unlabeled "AI alone vs + our CSRs" bars (Wirenut 58 jobs/month, pending OK).
3. Replace the stock-looking "Jackie" headset photo with real Avoca CSRs.

### SMB (`mid-sized.html`)
**Headers and copy**
1. Eyebrow "SMB" + H1 "The AI team behind growing operators" → "Answer every call without hiring another CSR." (an owner does not call himself "SMB" or an "operator"; this line is already the meta description)
2. FAQ "What does it cost? It depends on your call volume and which products you use. Book a demo for a quote." → "Plans start at $1,500 a month for 1,000 call minutes." (Responder Package 1 in internal pricing-tiers.md. Publishing it needs leadership's OK, so until then mark it (needs source). A small owner leaves when there is no number.)
3. Add FAQ "How fast can I go live?" → answer (needs source): no sourced setup time exists in the stories or the brain, so ask Onboarding for the median days to go-live (this is the second question every small owner asks)
4. Add FAQ "Am I locked into a contract?" → answer (needs source). Do not write "no contract": the brain shows annual terms with an exit after go-live in some verticals (restoration-vertical.md, energy-vertical.md). Get the SMB term from RevOps.
5. "Every call is picked up on the first ring" → "Every call answered, nights and weekends too." (first ring is a positioning line in brain strategy.md, not a measured stat; inbound.html says "two rings")
6. "Take the Wheel ... Avo ... Coming soon" → cut it from this page (it sells an unreleased feature to the buyer least willing to wait)

**Images and video**
1. Lodi still `1a94d105...` used 3 times on this page (story band at w=1920, band tile at w=900, plus w=1400) and again on inbound and google-lsa → keep it once, behind the Sarah Trumpe story. Swap the band tile to the Aire Serv Sevierville Mux loop `TYnn7tfOyr4Xtt5JmKWDUetaKrBaD4E4QBjAREuACXo` or Top Flight `BUV5IyBA1F1qkJW01fHJoCX5hWYbYSZh00Pr3LBgvNSaM`.
2. Hero collage: HL Bowman, Call Dad (a 1200x630 OG-size card) and Aire Serv thumbnails, all with empty alt → stills from `esteban-customer-videos-1211/stills/call-dad/`, `/aire-serv/`, `/top-flight-electric/`, with alt text naming the shop (the Call Dad card is a social-share size, so check it's a photo, not a title card)
3. Band links go to the old live site (`www.avoca.ai/customers/top-flight-electric`, `/aire-serv`, `/hl-bowman`) while the rest use `customer.html?slug=` → point them to `customer.html?slug=top-flight-electric`, `aire-serv`, `hl-bowman` (all three are in customers.json; the current links leave the prototype)

**Missing depth**
1. The best small-shop proof isn't used: Aire Serv Granbury "held a 90%+ booking rate through peak summer with one CSR and Avoca AI running the front office" (Sanity aire-serv-granbury). Replace the duplicate Lodi "1,000+" tile with it. Need: photos, since Granbury has no photo or video anywhere (ask the TAM for team 298).
2. A "what week one looks like" strip (number, greeting, CRM connect, first night live) with real onboarding steps and time (needs source: Onboarding)
3. Top Flight's owner voice: office manager Braquel Norwood's hurricane quote "Avoca stepped in to answer every call and booked them" (top-flight-electric). It's relatable for a small shop and is only used as a stat today.

**Page top 3**
1. Answer price, setup time and contract on the page (a starting price if leadership approves, otherwise needs source).
2. Write the H1 in owner language: "Answer every call without hiring another CSR."
3. Swap the duplicate Lodi tile for Aire Serv Granbury's one-CSR, 90%+ booking story.


## Outbound, Speed to Lead, Web Chat, Simple Scheduler

Sources used: Inventory 3/3 canvas F0CREETRECX (wins), repo v3 553f5dd (`data/outbound.json`, `data/customers.json` bodies), asset_bank.md, avoca-next code (paths below), Slack #gtm.

Shared across all four pages (flag once, applies to each):
- **ob-film is a stand-in on all four.** `assets/sky.mp4` (poster `assets/outbound/sky-poster.jpg`) sits under an HTML mock animation. `data/outbound.json` says so itself: "swap for the outbound product video". The same `sky.mp4` also runs on about 35 other pages (index, inbound, coach, google-lsa, HITL, every industry page, the CTA on every page).
- **Same logo strip on all four** (Brody Pennell, Sila, Apex, Genz-Ryan, Lodi, Window Nation). It isn't tuned to the product. Sila, Lodi and Apex aren't proof for Outbound or Speed to Lead. Put product users first, using their Sanity logos: GBI Pools, Milestone, HL Bowman, Genz-Ryan.
- **The web-chat and scheduler animations use the same fictional "Comfort Air / comfortairaustin.com" site** with `hero-tech.jpg`. The outbound mock uses the fictional "Summit Ridge Heating & Air", and the scheduler's Google mock reuses that name.

---

### Outbound (`outbound.html`, `data/outbound.json`)
**Headers and copy**
1. "$100K booked in one weekend" → "$100K booked in one week" (gbi-pools-outbound says "over $100,000 in jobs in one week"; "weekend" is wrong).
2. "Every channel, one sequenceText, AI call, email and mail, in the order you set." → "Text, AI call and mail in one sequence" (email steps sit behind the unreleased `workflow_email_nodes` flag and email replies aren't read yet: `presets.ts`, `WorkflowCanvas.tsx`). Also drop "emails" from the meta description "Texts, AI calls, emails and postcards…".
3. "Audiences from ServiceTitanMatches your system of record, so every message fits." → "Preview every audience before it sends" (the ServiceTitan Audience source is hidden for new campaigns, per OSL-72 in `apps/dashboard/app/team/[teamId]/campaigns/AGENTS.md`. The real builder has a preview, a head count and an "excluded because" list, which the Genz-Ryan story praises).
4. "Remembers your last jobPersonal to their last visit, so more customers book." → "Each text names the open estimate or plan" (the code only adds the estimate name or membership service, per `node-execution-guidance.ts`. It has no last-visit field, and "so more customers book" is an unsourced cause).
5. "Happy texts A friendly text the day after the visit. Happy customers leave a review." → "Happy texts check in the day after the visit" (I found no review-request campaign in the code, and the mock asks for a Google review. Confirm with product before promising reviews).
6. "400–450 texts → 70 jobs" → "70 jobs booked in a couple of hours" (genz-ryan-outbound, same source, with the time punch the stat is missing).

**Images and video**
1. ob-stories, Genz-Ryan panel: Unsplash placeholder `assets/placeholders/unsplash-1547609434-b732edfee020.jpg` (also used in `data/careers.json`) → Sanity hero `cdn.sanity.io/.../51c5907d2aec477b5842108ad73e73d7b360843a-3008x1728.png`, or a clip from the Genz-Ryan 1:57 final on Frame.io (https://next.frame.io/share/3357f826-fdb3-4011-910b-f7443cdad754) (no stock).
2. ob-stories, GBI panel: Unsplash placeholder `assets/placeholders/unsplash-1779031242515-205111711b23.jpg` → GBI Mux loop `jMDFZQ4IbccfPeddD3WAnPV9bYMUdoHoJRagm02j9LuU`, linking to YouTube `3aTIBCTsG-o` (now parked as `youtube_later` in outbound.json) (a real owner on camera).
3. ob-film: `sky.mp4` plus the mock "Furnace Tune-Up, 1,240 members" → a screen recording of the real campaign builder and results on a demo team: `/team/[teamId]/campaigns/create` (audience preview), `/team/[teamId]/workflows/[workflowId]` (text → call → mail canvas), `/team/[teamId]/campaigns/analytics` (attributed jobs and revenue) (real product beats a mock).
4. ob-plays chat mocks (Marcus / Priya / Linda / Tom at "Summit Ridge") → Need: one real anonymized thread from Genz-Ryan's furnace tune-up or unsold-estimate campaign. Ask Autumn Brekke for OK (a real thread proves the AI books by reply).

**Missing depth**
1. ob-plays "Unsold estimates" needs Genz-Ryan's "36% response rate, 24% booking rate" on unsold estimates (genz-ryan-outbound). It's the best sourced number for the first play.
2. ob-stories needs a third panel: Milestone, "~5,000 jobs re-engaged via Outbound Campaigns (quarterly)" (milestone-electric-scaling), with Mux loop `rIok02pfkCYPVMDc3am2uWBAeKuQHRo01400oi1uxiN02wA` (an enterprise proof point next to two SMBs).
3. ob-plays "Maintenance" needs GBI's "Membership inspection campaign: 40 to 50% booked by the next day" (gbi-pools-outbound).
4. ob-why needs the automatic stop and the weather and capacity triggers. The code has them (`completeAudiencesBookedExternally`, `weather-gate.ts`, `capacity-gate.ts`), and the Genz-Ryan quote sells them: "I can set it and forget it, and it will just help me fill the board when I need the capacity and pause when I don't." That quote has no author in Sanity; confirm it's Autumn Brekke.
5. The "What the data shows" block in `data/outbound.json` (44,457 jobs; 760 of 775 call bookings came from customers who never replied to the text) isn't on the page. The "src" just says "Avoca data", so it needs a query or link before it goes live (needs source).

**Page top 3**
1. Fix "$100K booked in one weekend" to "one week" (it contradicts the case study).
2. Swap both Unsplash placeholders in Customer results for the GBI Mux loop and the Genz-Ryan Sanity or Frame.io footage.
3. Remove "email" from the channel claims, and soften "Audiences from ServiceTitan" and "Remembers your last job" to what ships.

---

### Speed to Lead (`speed-to-lead.html`)
**Headers and copy**
1. "Book every lead within 30 seconds." → "Text every new lead within a minute." (nothing books a lead in 30 s. Google LSA and Thumbtack calls come at about one hour and Yelp plans have no call, per `presets.ts`. Brody Pennell's story says "within a minute of when they come in").
2. pr-nums "92% of leads contacted within 30 seconds", "10% higher booking rate with calls and texts vs. text alone", "3x higher booking rate with 3–4 touches" → mark all three **(needs source)** or cut. None is in a story or on Slack (unsourced stats on a "data backs it up" section).
3. "From Angi, Google, Yelp or your site." → "From Angi, Thumbtack, Yelp, Google LSA or your site" (all on the sourced list sent to Esteban today, and direct integrations in `packages/leads/src/index.ts`).
4. "Social leads reached in a minute" (Brody Pennell, "~15% → 25% Facebook and Meta lead conversion") → keep the stat (brody-pennell-platform-consolidation), but confirm with Katie that Facebook/Meta can be claimed. It isn't on today's sourced list, and the code takes it only through email alerts or webhook (the direct Graph handler is legacy).
5. "Connect any lead source Post leads by API or webhook." → keep. It's true (`api/outbound/speed-to-lead/ingest.ts`). Don't name Generac, Home Depot or the beta sources (Inbound Text, Yelp Enterprise) anywhere on the page until Katie clears them.

**Images and video**
1. ob-film: `sky.mp4` plus the mock "Tom Reyes, Replied in 6 s" → a screen recording of `/team/[teamId]/leads/analytics` on a demo team (Contact Rate, Text Reply Rate, AI Booking Rate, lead-to-job funnel) (it shows tracking from lead to job). The leads table has no first-reply-time column, so don't promise that shot.
2. GBI and Brody panels use real Sanity stills (433c4b1c…, ff6f52fd…), which is fine. Add the GBI Mux loop `jMDFZQ4IbccfPeddD3WAnPV9bYMUdoHoJRagm02j9LuU` to the GBI panel (motion, real customer).

**Missing depth**
1. Needs a Google LSA proof line: Milestone's "Speed to Lead follows up on new GLSA leads in about a minute" (milestone-electric-scaling). It's an enterprise name on a top-volume source.
2. Needs a cost proof line: HL Bowman's "Cost per conversion fell from $350 to $215" (hl-bowman). It's credited to the four-product stack, so word it that way. HL Bowman YouTube `qBVGyQEmNok` (owners care about cost per lead).
3. ob-plays "Follow up until they reply" should name the real plan presets: Proactive, Moderate and Gentle. Steps are editable, and the sequence stops on a reply or a booking (`edge-execution.ts`) (concrete beats generic).

**Page top 3**
1. Replace the H1 "Book every lead within 30 seconds." with a claim the product and a story back ("within a minute").
2. Source or cut the three pr-nums stats (92%, 10%, 3x).
3. Replace the sky.mp4 mock with a real Leads analytics recording, and add Milestone's GLSA "about a minute" line.

---

### Web Chat (`web-chat.html`)
**Headers and copy**
1. "One playbook, 40+ brands" (Sila panel, "$100M+ booked across 100,000+ jobs this year") → swap in Top Flight Electric: "After-hours booking rate up from 10% to 75%" (top-flight-electric runs Responder and WebChat. The Sila story lists Responder, HITL and Scheduler, not chat, so it's misattributed here).
2. "It answers real questions, shares your pricing and books the visit without leaving the chat." → "It answers questions, quotes your visit fee and books in the chat." (the chat runs on the team's prompts plus dispatch-fee lookups. I found no live pricing or knowledge-base lookup: `runWebChatTurn.ts`, `text-tools.ts`).
3. vs-sec "“Usually a bad capacitor. A quick repair.”" → "“We can have a tech check it today.”" (an AI diagnosing over chat isn't something I can verify the product does, and owners won't want it promised).
4. "Books in your CRMThe job lands in your CRM while the visitor is still in the chat." → "Books into ServiceTitan, Housecall Pro and more" (true through `runBooking`, which also covers FieldEdge, FieldRoutes and others. Naming CRMs answers the first owner question).
5. "Four platforms, now one" (Brody, "~70% → 90% booking rate") → keep the stat but reword it as "One system for calls, chat and scheduling" (the 90% is the voice-led booking rate, not chat. brody-pennell-platform-consolidation).

**Images and video**
1. ob-film: `sky.mp4` plus the fictional "Comfort Air" site → a screen recording of the real widget on a demo team from the playground (`apps/web` `webchat/playground/live.html`). Show the pre-chat form, the address capture, the tappable time-slot chips (`Availabilities.tsx`) and the confirm step (the slot picker is a real UI moment the mock only imitates).
2. Sila panel image (Sanity 75920abaf…) → Top Flight Mux loop `BUV5IyBA1F1qkJW01fHJoCX5hWYbYSZh00Pr3LBgvNSaM`, or the Top Flight owners' greeting on Frame.io (https://next.frame.io/share/bbf4947e-2a71-44b2-bb07-180bce6d2ab2/view/76d9f5f1-b63a-41af-be37-2a000c0fdda1) (a real web chat customer).

**Missing depth**
1. Needs one stat about web chat itself (chats → booked jobs). Pull it from Brody Pennell's web chat data, or Top Flight's; that number doesn't exist yet **(needs source)**. Every number on the page today belongs to another product.
2. vs-sec needs a real transcript in place of the scripted "Visitor asks" column. Need: an anonymized Brody Pennell web chat that ended in a booking; ask David Salgado for OK (real beats scripted).
3. ob-why could add what ships but goes unsold: Google Tag Manager conversion events, an inline hero embed, and live-agent handoff (all in `web-chat-widget`).

**Page top 3**
1. Replace the Sila panel (not a web chat customer) with Top Flight Electric (10% → 75%) and its Mux loop.
2. Replace the sky.mp4 mock with a real widget recording showing the slot chips and the booking.
3. Tone the hero sub and vs-sec down to what the chat really does (visit fee, no diagnosis).

---

### Simple Scheduler (`simple-scheduler.html`)
**Headers and copy**
1. pr-gb "Reserve with Google Partner" and "Customers tap Book on your Local Services ad and pick a time your team can take." → "Customers tap Book on Google and pick an open time." (Reserve with Google runs on feeds that link out to Avoca's hosted page: `apps/rwg`. I found no Local Services ad booking and no proof of Partner status). The "How it works with Google LSA" link points at the wrong product too.
2. "Same websites, 3x the bookings" / "11% → 32% of visitors booked a job…on 35+ brands" → "4x the web bookings at half the cost" (the sila-services story says 4x and half the cost. 11% → 32% isn't in the story, and #gtm, Isaac Bardin, Mar 17 2026 says "433% higher than SchedulerPro". Use one sourced number).
3. "The highest-converting web scheduler built around how your customers want to book." → "Customers pick a real open time and book in a few taps." (the superlative has no source. No account is needed, per `apps/help/simple-scheduler/overview.mdx`).
4. "Half-finished bookings still get booked If someone leaves mid-booking, a text a few minutes later helps them finish." → "Left mid-booking? A text follows up to finish it." (the drop-off text needs a phone number and consent, and it runs through a Speed to Lead source the team sets up, so "a few minutes" and "still get booked" aren't guaranteed: `widget-dropoff.ts`).
5. Meta "Live in 5 minutes" → "Rolled out to 35+ brands in two weeks" (5 minutes has no source. The Sila story is the sourced speed claim).
6. "Synced with ServiceTitanIt only offers the times your ServiceTitan board can actually take." → keep (true: ServiceTitan capacity API plus Avoca capacity rules, in `availability-utils.ts`). Add "Also books into Housecall Pro, Jobber and FieldEdge" (owners on other CRMs otherwise bounce).

**Images and video**
1. pr-gb mock LSA ad ("Summit Ridge Heating & Air… Google Guaranteed… Sponsored", fake 555 numbers) → a real Reserve with Google "Book online" button on a live customer's Google Business Profile. Need: a screenshot from a customer with RwG live (ask the scheduler DE/TAM which team) (the mock shows an LSA flow that doesn't exist).
2. ob-film: `sky.mp4` plus the fictional "Comfort Air" booking → a screen recording of the dashboard editor's live preview (`/team/[teamId]/simple-scheduler/schedulers`, desktop and mobile) changing color and logo (that's the exact "watch the live preview update" claim). Use a demo team, because the preview books real jobs.
3. Sila panel: the Sanity still is fine. Add the Sila 1:57 final from Frame.io (https://next.frame.io/share/3357f826-fdb3-4011-910b-f7443cdad754) or YouTube `_5KhxicpUAk`.

**Missing depth**
1. Needs the analytics moment: the drop-off flow chart and visits → bookings at `/team/[teamId]/simple-scheduler/analytics`, plus the multi-brand rollup at `/enterprise/[enterpriseId]/simple-scheduler/analytics` (owners want to see where visitors drop).
2. Needs a second customer: Milestone ("Simple Scheduler lets customers book on their website", milestone-electric-scaling) or HL Bowman (hl-bowman, YouTube `qBVGyQEmNok`). Both run it, but neither has a scheduler-only stat yet **(needs source)**.
3. ob-plays could add marketing attribution, which ships unsold: UTM and Google Ads click IDs get written into the ServiceTitan job, with GA4 and Tag Manager step events (a reason for marketing leads to buy).

**Page top 3**
1. Fix the Google section. Drop "Partner" and "Local Services ad", and replace the fake LSA ad with a real Reserve with Google screenshot.
2. Make the Sila stat match the sourced story ("4x at half the cost"), not "3x / 11% → 32%".
3. Replace the sky.mp4 mock with a recording of the real editor's live preview, and add the analytics drop-off view.


## Partners, Partner Angi, Podcast, Private Equity, Talk

Sources: Inventory 3/3 (F0CREETRECX), repo v3 553f5dd, live curl checks (Dec 11), Sanity export `data/customers.json`, asset_bank.md, brain `company-facts.md`, Mux playlists (durations measured), YouTube list `yt_all.txt`.

**Deploy bug affecting three of these pages:** `.vercelignore` has `*.png`, and the only exceptions are `!assets/press/*.png` and `!assets/**/*.jpg`. So every PNG logo on these pages returns 404 on the live site (checked with curl: `assets/partners/logo-certainpath.png` 404, `logo-egia.png` 404, `assets/pe-logos/turnpoint.png` 404, `assets/pe-firms/alpine-investors.png` 404; SVGs return 200). Fix: add `!assets/pe-logos/*`, `!assets/pe-firms/*` and `!assets/partners/*` after `*.png`. Also `data/partners` is ignored, so `data/partners/angi.json` (the page's `avoca-copy` source) is 404 live.

---

### Partners (`partners.html`, `data/partners.json`)
**Headers and copy**
1. "+37% Average increase in booked jobs" / "+22% Faster average response time" / "95%+ Partner retention rate" → remove until sourced, or use sourced customer results: "GBI Pools answers leads in under 5 minutes, down from 24 hours" (Sanity `gbi-pools-outbound`). (No source for any of the three. "+22% faster" also clashes with "Answers in seconds" under it.) **(needs source)**
2. "Trusted by 100+ partners nationwide." → drop the number or source it, e.g. "Trusted by Nexstar, CertainPath and EGIA members". (No count found anywhere.) **(needs source)**
3. Affiliate tier "Cash reward" → "$400 per qualified demo, $600 more when they sign" (that is the offer on `refer.html`; a partner decides on the payout, so say it here). Confirm the terms with whoever owns the referral program.
4. "Grow and win together" → "Bring Avoca to the shops you serve" (says who the page is for; the current H1 could be on any partner page).
5. "Co-branded pages: Your brand and Avoca on one page, built for your audience." → link it to the live example: "See the Angi page" → `partner-angi.html` (that's the proof it's real).

**Images and video**
1. "Partners we grow with" logo row (CertainPath, Clover, EGIA, Elite Call) → all four are PNGs and **404 live** (see deploy bug above), so the row shows up empty. Re-export as SVG or add `!assets/partners/*`. Also add the Nexstar logo (`assets/partners/logo-nexstar.svg`, already on the page in the quote) to the row.
2. How it works, 3 step images `assets/placeholders/unsplash-1771523350488…`, `unsplash-1759523146335…`, `unsplash-1609881583302…` → stock **placeholders** (the unsplash placeholder folder is also used on outbound.html and careers/segments data). Replace with real product moments: step 1 the tier card, step 2 the partner form, step 3 a screenshot of a partner's referral dashboard or payout email. Need: screenshots from the partnerships team.
3. "Who we partner with" type images → `type-distributors.jpg` (forklift warehouse), `type-marketing.jpg` (overhead office desk), `type-enterprise.jpg` (skyscraper silhouettes), `type-software.jpg` (3D sphere render) read as stock; `type-members.jpg` is a football coach on a sideline. Need: real partner photos (Avoca at Nexstar / EGIA / CertainPath events, a co-branded webinar still); `team.jpg` (real Avoca event photo) is the right look.
4. Partner quote card uses `assets/partners/team.jpg` (also the hero image) → use `assets/partners/ilse-larsen.jpg`, which is in the repo and unused (puts a face on the quote and stops the repeat).

**Missing depth**
1. No partner outcome anywhere: needs one partner story with a number (members referred, shops live, a member owner quote) from Nexstar or CertainPath, sourced from the partnerships team. Right now the only proof is one generic line from Nexstar.
2. All five named partners are real (table at the end). The Nexstar quote from "Ilse Larsen, Director of Strategic Partnerships" isn't in Slack and her surname and title aren't confirmed: **needs Ilse's written OK** before publishing.

**Page top 3**
1. Logo row is blank live (PNG 404); fix `.vercelignore` or switch to SVG.
2. Unsourced "+37% / +22% / 95%+" and "100+ partners" stats; source them or cut them.
3. Swap the 3 Unsplash placeholders and 4 stock type images for real partner photos and screenshots.

---

### Partner Angi (`partner-angi.html`, `data/partners/angi.json`)
**Partnership status: Angi is NOT a signed partner.** #customer-success Oct 8 2026 says "in discussions for a partnership with Angi" (https://avoca-workspace.slack.com/archives/C07NV1TGJAU/p1791470940936929); there's no agreement and no offer. Keep this page unlisted and unlinked, and don't use the Angi logo or "Avoca × Angi" title until Angi signs off.

**Headers and copy**
1. Visible placeholder under the subhead: "TBC · Angi partner offer (e.g. --% off of something)" (renders live with a dashed outline, `.cp-tbc`) → the real offer, e.g. "Angi pros get <offer> on Speed to Lead" **(needs the offer from partnerships; ship nothing until it's set)**.
2. "Capture every lead and win every customer" → "Answer every Angi lead in seconds" (an Angi pro's pain is paid leads going cold; Speed to Lead is the product built for Angi and LSA leads, per the product library).
3. "See in 30 minutes how Avoca's AI can answer every call, fill every board and grow your revenue." → "See how Avoca calls and texts your Angi leads before your competitors do." (ties to Angi, one clause).
4. "Trusted by 1,000+ service businesses" → **(needs source)**; the brain flags customer counts (700 / 800 / 1,000) as used inconsistently and `company-facts.md` has none. Use "Trusted by Shipley Energy, Lodi Garage Door and more" until there's a count.

**Images and video**
1. Logo strip (Window Nation, Apex, Shipley, Lodi, Omnia) is the same strip as ~27 other pages (index, demo, every industry page, outbound, inbound, etc.) → swap in customers who buy Angi leads or use Speed to Lead (GBI Pools, Genz-Ryan from Sanity) so it's relevant to this audience.
2. No product moment at all → add the Speed to Lead text thread / call clip showing an Angi lead answered (Need: a real Speed to Lead transcript from an Angi-sourced lead, anonymized, from the STL team).

**Missing depth**
1. Needs one Speed to Lead proof: GBI Pools "cut their lead response time from a 24 business hour goal to under 5 minutes" (Sanity `gbi-pools-outbound`), with their Mux loop `jMDFZQ4IbccfPeddD3WAnPV9bYMUdoHoJRagm02j9LuU`.

**Page top 3**
1. Angi isn't a signed partner yet: keep the page unlisted until they approve it, and remove the live "TBC · Angi partner offer" placeholder.
2. Make the H1 about Angi leads (Speed to Lead), not a generic front-office pitch.
3. Replace the site-wide logo strip with Speed to Lead customers plus one sourced STL stat.

---

### Podcast (`podcast.html`, `data/podcast.js`)
How it works: the background loops `hoverMuxPlaybackId || muxPlaybackId` (podcast.js line 32); Play opens the YouTube episode. Measured every Mux ID: all Season 1 IDs are short clips (E1 39 s, E2 29 s, E4 17 s, E5 13 s, E6 17 s), so **no background currently streams a full episode**. Season 2 full IDs are 47 to 61 min, so if S2 is added with only `muxPlaybackId` set, the background would stream a full hour of video. Always set `hoverMuxPlaybackId` to the highlight ID.

**Headers and copy**
1. Season 2 tab shows a "Coming soon" skeleton, but all five S2 episodes are out (YouTube + Mux). Add them (slug `from-the-ground-up-s2-eN`, hover = highlight, full kept for reference, Play = YouTube):
   - S2E1 Catalina Cleaning, Roy Banwell: hover `VSHhd4G8EP1hxCrptKB4ZTauoQpCfnyf2l5d5f19TKI`, full `hRmmM4fLQGmdlPCmprdbazR1NoUCPW02U01P01z56o01GT8`, yt `hXYeNq6DGZI`, 61 min, "How to Automate a Cleaning Business"
   - S2E2 Guild Garage Group, Jordan Dubin: hover `sp9144cFHrAj4mmT500NMHyHGq2ryNPyyEpLK9XTKDpU`, full `CQuTYSRGuYsQsGX3h8pXboXKUMe7rBHIcOGpyJGWYCE`, yt `szbJP73T-bc`, 58 min, "$350M in 3 Years"
   - S2E3 Milestone, Alan Tuttle and Anna Cantor: hover `EW2uNYQE9a02v3tMgdorxLo3PH6C7mg66zglgf9In1Sc`, full `O9vz3a0001W68aS01sB021RBp7nR01B7kWTkv2aZBJmDG3pg`, yt `dlWAAIAo0o4`, 58 min, "Hire Hungry, Teach Smart"
   - S2E4 Brody Pennell, Lawrence Castillo: hover `013JnwNpc0100y8qaJrMVaQRvl4KnxqTdQA00PVR4ikD3CA`, full `D3GO2xWoBIPs83uY3n5rupCBqgiy6tOdbcwwbDYHoTs`, yt `G3xa54fQyKg`, 47 min, "81 Years in the City of Angels"
   - S2E5 Medley Heating, A/C & Plumbing, Texas Medley: hover `oX02ES2U8mUHlfIsbN8L9v002GyI02ojQkGZiTm01I01A003k`, full `bL02NbI966Wv00QWnY1rrLIeFzPOO3s73DQgqx4KQbTJk`, yt `wd3Kiogjnmg`, 55 min, "Get Humble, Then Stay Humble"
2. Season 1 skips Episode 3 (strip goes 01, 02, 04, 05, 06). Add S1E3 Granite Comfort, yt `hZnXnWmxYvE`, 48 min, "The First Unregulated 'Utility'" (it isn't in Sanity's `isTradeSecrets` set, so the fetch script drops it). Need: a 12 s hover clip cut from that episode.
3. S1E6 Call Dad: `youtubeId: null`, so **Play episode does nothing**; Apple/Spotify links are fake (`podcasts.apple.com/us/podcast/from-the-ground-up`, `open.spotify.com/show/from-the-ground-up`); no date, no length. Fix: yt `D1oaK6_IhiI` (63 min, "How to Grow a Company 150x"), real Apple/Spotify episode links and date from the feed.
4. H1 is just the company ("Genz-Ryan") → use the episode title as H1 and the company as the eyebrow, e.g. "70 Years and Still Rebuilding" (the YouTube titles are the hooks; a company name alone gives no reason to press Play).
5. "Michael Hirsh and Josh Campbell, sit down with Tyson Chen…" and "Jon Ryan of Genz-Ryan, took over…" → drop the stray commas ("Michael Hirsh and Josh Campbell sit down with Tyson Chen…"). Also titles are inconsistent: "Episode 1 · Rescue Air & Plumbing" vs "Episode 2 · Jon", which puts first names alone into the player title and aria-label ("Episode 02 Jon").
6. Meta description is the generic site line → "Home service owners on how they built, hired and grew their companies." (that's what someone searching for the show wants).

**Images and video**
1. S1E2 Genz-Ryan has no `hoverMuxPlaybackId`; it falls back to `muxPlaybackId` `qDhgV4M1ZrTOs01aomsA4D5QyAh01MkcniFukJD901RZyw`, a 29 s clip, so it works. Set it explicitly as the hover ID so a future full-episode ID can't end up in the background.
2. S1E1 hover clip is 39 s while the others are 12 to 17 s → recut to ~12 s to match (smaller first load on the landing episode).

**Missing depth**
1. No path from an episode to Avoca: the only link is "Explore Avoca". Add a per-episode "Read the story" link where one exists (Rescue Air `rescue-air`, Genz-Ryan `genz-ryan-outbound`, Call Dad `call-dad`, Milestone `milestone-electric-scaling`, Brody Pennell `brody-pennell-platform-consolidation`) and a "Book a demo" button in the bar (these guests are customers; that's the conversion).
2. All copy is rendered by JS (`pdTitle`, `pdDek` are empty in the HTML), so search engines see no episode titles. Render the current episode and the episode list into the HTML at build time, like the other CMS pages.

**Page top 3**
1. Ship Season 2 (5 episodes, IDs above) with hover = highlight IDs so the background never streams the full hour.
2. Fix S1E6 (dead Play button, fake platform links) and add the missing S1E3 Granite Comfort.
3. Link each episode to its customer story and add a Book a demo button.

---

### Private Equity (`private-equity.html`, `data/pe-portfolio.json`)
**Headers and copy**
1. "Trusted by 70+ PE-backed service companies" → **(needs source)**. The brain has only "75% of the top 25 PE-backed home service businesses rely on Avoca", marked internal only with no public source. Use "Trusted by leading PE-backed platforms" until a count is sourced.
2. 25 "Backed by <PE firm>" tiles name customers and their sponsors. All 26 platforms are HubSpot customers, but 5 are pilots or have no signed deal: Authority Brands, Champions Group, Classic Collision, Left Lane, USA Hometown Experts (**needs OK**, table at the end). Each sponsor pairing needs a public source link (sponsors change; one wrong owner on a PE page costs credibility with the exact reader). Firm logos (`assets/pe-firms/*`) imply the firm endorses Avoca: **needs OK** from marketing/legal.
3. "The AI workforce for PE-backed services" → "One AI front office for every brand you own" (names the portfolio benefit; "PE-backed services" is awkward).
4. "Backed by" investor row shows BoxGroup → `company-facts.md` lists Meritech, General Catalyst, Kleiner Perkins, Amplify Partners and Y Combinator only: **BoxGroup needs OK**. Add the sourced line "$125M raised at a $1B valuation" (company-facts, Avoca blog Apr 27 2026), which PE readers care about.
5. Sila band stats all check out against Sanity `sila-services` ($100M+ Jan to Oct '26, 4x at half the cost, 35+ brands in two weeks, 95%+ stay with the AI, the Astacio caller quote). Keep.

**Images and video**
1. Portfolio bento: 23 of the 48 logo files are PNG (16 in `assets/pe-logos/`, 7 in `assets/pe-firms/`) and **404 live**, so about half the tiles are blank. Add `!assets/pe-logos/*` and `!assets/pe-firms/*` to `.vercelignore` (or convert to SVG).
2. Hero `assets/segments/champion-tech.jpg` is a Champion Comfort Experts tech in front of a branded van, apparently pulled from Champion's own site or social. **Champion Comfort Experts is a HubSpot lead with no deals, not a customer** (co 34691024927), so remove it. Swap for a still from our own shoots: `stills/` folders for Milestone or Shipley (asset bank B).
3. `assets/segments/sila-crew.jpg` (hero) and `every-brand-review.mp4` (One view section) are also on `enterprise.html`; `sila-unload.jpg` is also on `customers.html` → give PE its own frames from the Sila shoot.
4. `assets/segments/sila-stock.jpg` is named "stock" but looks like Sila warehouse footage (Lennox boxes) → confirm it's from our Sila shoot and rename, or replace.
5. Sila story card plays a 10 s Mux loop (`y6i7zoryusYRIUq00o3n2lfUXuP012GEC583OOOJw3Mm4`) with no way to watch the film → add Play to the Sila film: YouTube `_5KhxicpUAk` or the Frame.io final (1:57) https://next.frame.io/share/3357f826-fdb3-4011-910b-f7443cdad754.
6. "One view, every brand" dashboard mock lists made-up brands (Northline Plumbing, Brightwire Electric, Summit Roofing, Coolpoint HVAC…) → label it "Sample data" or show the real multi-brand view with Sila's brand names (needs Sila OK). "Northline" is also a real roofing deal name in HubSpot, so a made-up name could read as a real customer.

**Missing depth**
1. Add Sila's two strongest sourced numbers that aren't on the page: "100,000+ jobs booked" and "Responder and HITL booked nearly 9 of every 10 after-hours jobs" (Sanity `sila-services`).
2. Second platform proof: Brody Pennell "booking rate from ~70% to 90%" after consolidating four platforms (Sanity `brody-pennell-platform-consolidation`), plus Milestone's Alan Tuttle quote (Sanity `milestone-electric-scaling`, Mux loop `rIok02pfkCYPVMDc3am2uWBAeKuQHRo01400oi1uxiN02wA`). Right now the whole page rests on Sila.
3. An operating partner wants the rollout plan: a "Day 1 / Day 30 / Day 100" timeline from a real rollout (Sila's 35 brands in two weeks is the sourced anchor).

**Page top 3**
1. Fix the PNG deploy (half the portfolio bento is blank live).
2. Get an OK to name the 5 pilot or no-deal platforms, remove the Champion Comfort hero (not a customer), source every sponsor pairing and get OK for the PE firm logos and BoxGroup.
3. Source or drop "70+ PE-backed"; add a second platform story (Brody Pennell 70% to 90%).

---

### Talk (`talk.html`, `data/talk.js`)
What it is: the "Talk to our AI" button in the nav of ~40 pages opens this full-screen takeover. 01 pick a voice (Erin, Alex, Tucker; Listen plays a sample), 02 fill a 7-field form, 03 "Erin is ringing you", where Erin calls the visitor's phone as an HVAC CSR. It's the site's best conversion moment: the owner hears the product on their own phone. In the prototype it's a dead end.

**Headers and copy**
1. Step 3 says "Erin is ringing you. Pick up and ask anything." but **no call is placed and the form data goes nowhere** (talk.js has no submit; the only line is "Prototype: calls are placed from the live page, avoca.ai/try-avoca"). Wire it to the Speed to Lead API and HubSpot before launch, or every lead from 40 pages' nav button is lost.
2. "On your HVAC call, try:" is hard-coded for every visitor, even one who picked Pest or Garage Doors in step 2 → key the prompts (and the agent's script) to the Industry they picked ("On your pest control call, try:").
3. Step 3 ends with only "Start over" → add "Liked Erin? Book a 30-minute demo" with their details prefilled (they've already given name, email, phone and CRM; one click should book).
4. Step 2 asks for 7 required fields (first, last, email, phone, company, industry, CRM with ~70 options) before the visitor hears anything live → cut to first name, work email, phone and industry; ask CRM after the call (fewer fields before the reward).
5. No consent line by "Call me" for an AI phone call → add e.g. "By clicking Call me you agree to a call from Avoca's AI. Calls are recorded." **(needs legal OK)**
6. Meta description is the generic site line → "Pick a voice and get a call from Avoca's AI CSR in seconds." (that's what the page does).

**Images and video**
1. Voice gender/language chips come from a hard-coded table marked "CONFIRM before publishing" (talk.js `META`) → confirm with the voice team. Alex's slug is `neal` (audio `assets/talk/neal.mp3`); check the sample is Alex.

**Missing depth**
1. Nothing on the page proves it's the same AI customers use. Add one line under the voice: "Erin answers for Modern Heating & Air" with the approved HVAC call clip (asset bank D, team 2366, may name), if Erin is the voice on that clip (needs check).

**Page top 3**
1. Make the call actually happen (Speed to Lead API + HubSpot submit); today it's a fake "ringing you".
2. Add a "Book a demo" step after the call, prefilled.
3. Tailor the prompts to the industry picked; cut the form to 4 fields.

---

### Partner and PE customer verification (HubSpot company records + public Slack, Dec 11)
HubSpot link: `app.hubspot.com/contacts/47270154/record/0-2/<id>`. I did not check the sponsor (PE firm) pairings or whether each contract has a logo-use clause.

**Safe to name (won deals, live):** APEX (53764864352, $1.03M won 2026), Sila (34698325841), TurnPoint (35059241603), Straightaway (53808938380), NearU (26912540002, Coach only), Blue Cardinal (55592636038), Columbia (22864210038), Flint Group (26874426799), HomeTown (29337310581), Intermountain (59033711487), Landmark Foundation (56286550682), Leap (26298317854), Legacy (23514226019), Master Trades (53253111335), OGD (48634679431), P3 (26910016178), Right Time (36727780253), Reliable Residential (35889042602), T3 (31416675958, Coach only), SEER (54896544315), United Comfort (26881892374).

**Needs OK before naming:** Authority Brands (only a $0 "Preferred Vendor Agreement", May 2026), Champions Group Holdings (group deal lost Aug 2025, 2026 agreement still open; Bell Bros brand is live), Classic Collision ($28.2k pilot only), Left Lane Automotive (small pilots; $600k deal still open), USA Hometown Experts ($1.9k pilot; #attract Dec 9 says they're also testing Lace and Netic).

**Do not name:** Champion Comfort Experts (HubSpot lead, no deals), which is the brand in the PE hero photo.

**"70+ PE-backed", "100+ partners", "+37%", "+22%", "95%+ partner retention":** no source found in Slack or the brain.

**Partners:** CertainPath signed (#kudos Sep 8 2026: https://avoca-workspace.slack.com/archives/C088TF5E45D/p1788886515480279) · Clover signed (#partnerships Jul 30 2025 list: https://avoca-workspace.slack.com/archives/C05P05PA86S/p1753917794620949) · EGIA signed (paid exclusive, same list) · Elite Call signed and announced (avoca.ai/blog/elitecall-partnership) · Nexstar signed and active (name yes, quote needs Ilse's OK) · **Angi in talks, not signed (do not name)**. The Jul 2025 list has 6 signed partner groups, so "100+ partners" looks wrong unless it counts something else.



# Industry pages


**Confirmed copies.** `diff index.html industry-hvac.html` and `diff industry-hvac.html industry-roofing.html` differ only in the `<title>`, og/twitter title, og:url and the H1 trade word ("Run a World-Class <span>HVAC</span> Business"). Every other line, from the hero video to the FAQ, is the home page (all 741 lines; built by the loop in `build-pages.py` ~L970 from `data/industries.json`).
**Shared template change (all 13).** Keep the nav, closing CTA and footer. Replace the home body with six trade modules: (1) a hero naming that trade's call moment, with the approved real call player (v7 look, `esteban-industry-calls-1113/<trade>/`) right under it; (2) a proof band with one customer from that trade (Mux loop, one sourced stat, one quote), or an honest "anonymous" call where no name is cleared; (3) "What it handles for a <trade> shop": 4 to 6 real job types, fees and emergency rules, plus the CRM it works with (ServiceTitan, PestPac, FieldRoutes, Cargas, Tekmetric, DASH, AccuLynx, MoveRight); (4) a 3-question objection FAQ for that trade; (5) the 2 or 3 products that matter for that trade, not all nine; (6) a logo row of that trade only. Drop the generic modules ("Built for every team in every trade" carousel/bento/grid, rings, Avo, "1,000+ businesses of every size and trade").
**The 13th page.** The repo, `data/industries.json`, the inventory (canvas 2/3: "Industry pages (industry-auto.html … industry-roofing.html) are generated copies") and the hero menu in `era.js` all have 12 trades. The menu has 13 rows only because row 1 is "every industry" (it goes to index.html). The likeliest 13th is **Pools**: the home carousel already shows cards for Pools, Lawn Care and Cleaning (they link to customers.html), and GBI Pools is a full story. The other candidate is **Dealership**, the 13th folder in Esteban's Nov 16 industry-demo zip. Both get a section below. Ask Esteban which one he built.
**Customer naming rule used below.** "Named proof" means a public avoca.ai story or an explicit approval. Big active accounts come from the HubSpot mirror (`avoca_dbt.stg_hubspot__companies_v2`, Active Customer, ranked by live ARR, pulled Dec 11) and Diego's Dec 11 vertical refs. They are marked **needs customer OK** and must never be shown as proof until the customer agrees. Mark Natiello's outbound bans (no pest, garage door, auto, restoration or roofing brand names in written outreach) apply to email. For the site, check with him before naming anyone in those trades who doesn't already have a public story.

### HVAC (`industry-hvac.html`)
- **Hero:** "Book every no-heat call, even at 2 AM." Call moment: furnace out on a December night (AC out in July for the summer swap).
- **Customers:** Named proof from public stories: Sila, HL Bowman, Brody Pennell (3 stories), Aire Serv Sevierville, Aire Serv Granbury, Genz-Ryan, Rescue Air (HVAC & plumbing). Also Apex Service Partners, which Diego's refs list as "site logo + approved story". Needs customer OK: The SEER Group (top-5 HVAC by ARR), Four Seasons and Homer Home Service (we have video but no story page), Modern Heating & Air (call only). Don't use Granite Comfort: it has churned, even though its avoca.ai pages and YouTube are still live.
- **Stats (sourced):** Aire Serv after-hours bookings "58 to 208" (Sanity `aire-serv`; never "8.6x", because the body says an 8.6% overall lift). Aire Serv Granbury held "90%+" booking with one CSR all summer (`aire-serv-granbury`). Brody Pennell booking rate "65 to 70% → 90%" (`brody-pennell-platform-consolidation`). HL Bowman cost per conversion "$350 to $215" and "70% revenue growth" (`hl-bowman`). Genz-Ryan "115 jobs booked by AI alone in the first month" (`genz-ryan-outbound`).
- **Call:** Modern Heating & Air (team 2366, call bab887d5). Approved by Clyde Buell with no conditions, and we may name them.
- **Photos/video:** Mux loops for Aire Serv `TYnn7tfOyr4Xtt5JmKWDUetaKrBaD4E4QBjAREuACXo`, Four Seasons `uYPBa029NCMzm0001uhdzufEQqepPngKfpkTrx1Mmbtz2c` and Homer `Z7g58ZxzQX3EwAs02LtjyikLw00r35BUoo00pouCFi8Yyk` (Four Seasons and Homer need an OK). Brody Pennell S2E4 podcast highlight `013JnwNpc0100y8qaJrMVaQRvl4KnxqTdQA00PVR4ikD3CA`. Still: the HVAC card `assets/industries/hvac.webp` is a real Brody Pennell tech.
- **Objections:** (1) "We already have an answering service" → lead with Aire Serv 58 to 208 after switching. (2) "Do I have to cut my CSRs?" → use the Call Dad quote "retain more of our CSRs and also grow them into other roles" (Sanity `call-dad`). (3) "Callers hang up on AI" → let them play the real call, then Sila's quote "booking rates … well above our third parties … close to our CSRs". (4) "Will it quote member tune-ups right?" → member pricing rules exist (fee rulesets) but have broken on live calls (#human-tool-issues, Sep to Oct), so no public proof yet (needs source). The brain has no HVAC-specific objection table; one needs pulling from Attention (the connector was rate-limited tonight).
- **Products:** Responder (no-heat and no-cool calls, overflow and after-hours). Outbound for tune-ups, memberships and unsold estimates (Genz-Ryan 24% booking on unsold estimates; GBI's membership campaign). Coach (Rescue Air, Brody's call review). Direct Mail (Brody "16.4x" July return, `brody-pennell-direct-mail`). Speed to Lead for Meta leads (Brody "~15% → 25%").
- **Gaps:** an HVAC-specific objection list from Attention; OKs for Four Seasons and Homer; the trade's own stat for the hero band (Aire Serv 58 to 208 is the strongest fit).

### Plumbing (`industry-plumbing.html`)
- **Hero:** "Every burst pipe booked, day or night." Call moment: a water heater leaking or a pipe bursting at 11 PM, booked as an emergency and sent to the on-call tech.
- **Customers:** Named proof from public stories: My Plumber Plus, Rescue Air & Plumbing, Call Dad (multi-trade). Medley Heating A/C & Plumbing is a podcast guest (S2E5). AAA Service Plumbing has a public YouTube video (UaVrfatIUwM) and a loop but no story page, so it needs an OK. The top plumbing accounts all need customer OK: Bell Bros, Blue Knight, Apex Plumbing (JTP Inkert), Choate's, High Mark. The brain's Horn Plumbing demo-line quote and All City Plumbing (beat Chiirp + Dialpad) are internal only.
- **Stats (sourced):** My Plumber Plus "0 minutes of hold time", "1,000+ calls handled" and "17% higher booking rate" on AI calls (`my-plumber-plus`). Call Dad "78% of all calls handled entirely by AI" (`call-dad`). Rescue Air's "$250" per missed call is the customer's own estimate, so label it that way (`rescue-air`).
- **Call:** the Alex plumbing call (the v7 reference, approved).
- **Photos/video:** My Plumber Plus loop `Q4JGLSSLfDR02nSDR3OR6F1qd302eIRYsWffKhN02EB5QE` (vans, CSR desk). AAA loop `02vXZVuQEFhB1jnDyctyhwWdicT6DxerDujmzQ0002mEBs` (pink box truck; needs OK). Rescue Air loop `nBER8PnmxBgp01VFVA7KKlV6XmIWLHEshx02ovl1CuMyg`. Medley S2E5 highlight `oX02ES2U8mUHlfIsbN8L9v002GyI02ojQkGZiTm01I01A003k`. Stills are in `esteban-customer-videos-1211/stills/my-plumber-plus/`.
- **Objections:** (1) "Emergencies need a human" → it books the emergency and pages your on-call (real setups at Arpi's and Leap, #responder-humans and #leap-partners-account-team). Proof: Rescue Air "sleep at night knowing every call is going to be captured and booked into your CRM". (2) "It'll quote the wrong fee" → it reads your dispatch and emergency fee rules (needs a public example). (3) "Price vs answering service" → My Plumber Plus books 17% better than its human CSRs.
- **Products:** Responder with emergency routing. Responder Hybrid or HITL for overflow (Call Dad). Coach (Rescue Air). Outbound for water-heater and drain maintenance (needs a sourced example).
- **Gaps:** a plumbing-only story (My Plumber Plus is tagged "HVAC Services" in Sanity, so fix the tag); an OK for AAA; a sourced emergency-call stat.

### Electrical (`industry-electrical.html`)
- **Hero:** "Answer every outage call, even in a storm." Call moment: power out or a sparking outlet. Top Flight's hurricane is the real version.
- **Customers:** Named proof from public stories: Milestone Electric (story, loop, podcast S2E3) and Top Flight Electric (story, loop, Frame.io owners' greeting). Needs customer OK: Flint Group (largest electrical account by ARR), The Punctual Pros, Wirenut (the HITL win over Lace is in the brain only). Skip Northern Minneapolis (One Hour/BF/Sparky), which is an Active Risk.
- **Stats (sourced):** Top Flight booking rate "10% to 75%" and "$175K in additional revenue" (Sanity body; the brain says 5%, so use 10%). Milestone AI booking "75% in October 2025 to 85% in October 2026" and "more than 1,000 jobs every month" (`milestone-electric-scaling`).
- **Call:** **not approved** (the account owner, Coby, never replied; electrical "Lucy" call). Fastest fix: ask Milestone (Alan Tuttle) for one call, since they're already public, or ask Top Flight.
- **Photos/video:** Milestone loop `rIok02pfkCYPVMDc3am2uWBAeKuQHRo01400oi1uxiN02wA`. Top Flight loop `BUV5IyBA1F1qkJW01fHJoCX5hWYbYSZh00Pr3LBgvNSaM`. Milestone S2E3 highlight `EW2uNYQE9a02v3tMgdorxLo3PH6C7mg66zglgf9In1Sc`. Top Flight owners' greeting on Frame.io (bbf4947e…).
- **Objections:** (1) "Our phones go down in storms" → Top Flight quote: "When a hurricane knocked out our phones and internet … Avoca stepped in to answer every call and booked them." (2) "Panel and EV jobs need a quote" → it books the estimate visit and doesn't quote the job (needs a sourced example). (3) "Pure AI will miss tricky calls" → the HITL backstop (Wirenut's 58 jobs in a month; needs customer OK).
- **Products:** Responder. Web Chat (Top Flight uses it). Outbound and Speed to Lead (both on Milestone's story). HITL for overflow.
- **Gaps:** an approved electrical call (the biggest gap on the page); an electrical-only objection list.

### Roofing (`industry-roofing.html`)
- **Hero:** "Book every storm lead the night it comes in." Call moment: a leak during last night's hail, with the caller phoning three roofers.
- **Customers:** The only named proof is the **Omnia quote**: "Seven storm jobs booked overnight. We never would have had those before." (Vadic Patel, Director of Strategy, Omnia; approved by Mark Oct 5; already in an Avoca ad). Needs customer OK: Best Choice Roofing (largest), the Valor brands (Roofing King, Doing It Right), Batterbee. If Esteban reuses the old avoca.ai/industries/roofing logo strip, cut Eustis and Don Kennedy (former customers) and Cornerstone (never a customer).
- **Stats:** none approved. The brain says "until it is published, … no roofing number". Jeremy's Omnia close post (#gtm 2026-10-01) says the champion recorded a case study: chase that.
- **Call:** A1 Roofing NY call, **anonymous only** (Jack Muccia). Never name them in copy, alt text or file names.
- **Photos/video:** none on hand. Need: the Omnia case-study footage (ask Jeremy and the Omnia champion), or a shoot at Best Choice (KY) with their OK.
- **Objections:** (1) "Older homeowners hang up on AI" → play the call ("She sounded very human", Champion, Attention). (2) "AccuLynx doesn't play well" → say plainly what lands where: Speed to Lead into AccuLynx incl. GLSA is supported (#omnia-exterior, Sep 29). (3) "Contract lock-in" → there's an exit option; mention it only if asked, never on the page.
- **Products:** Speed to Lead for storm, Angi and GLSA leads. Responder after-hours. Outbound rehash of old estimates (Roofing King likes it, Nov 10; needs a sourced result).
- **Gaps:** any roofing photo or video; a published Omnia case study; a sourced roofing stat.

### Pest control (`industry-pest-control.html`)
- **Hero:** "Catch every pest call your office misses." Call moment: an existing customer wanting a re-service between quarterly visits, or a wasp nest at the door on a Saturday.
- **Customers:** The only named proof is the public Viking Pest Control story (quote, no person named). Needs customer OK: Lloyd Pest (on the site logo strip, largest by volume), Turner FL, Rose Pest, Prodigy. Pest names are banned in outreach (Mark, Sep 29).
- **Stats:** none approved ("EMPTY BY DECISION", Mark Sep 29). Viking's story says "Hundreds of calls handled per week … 100% coverage during peak and after-hours". The brain bans "100% after-hours coverage" for a named customer, so get Mark to settle it before the page uses it.
- **Call:** Excel Pest call, **anonymous only** (Jack Corvin).
- **Photos/video:** none (Viking has a Sanity thumbnail only). Need: a shoot at Viking (NJ/PA) or Lloyd (CA): techs at the truck, the CSR desk, an owner portrait.
- **Objections:** (1) "Can it book into PestPac/FieldRoutes?" → be honest: it looks up the customer's plan (FieldRoutes) and hands the booked details to your office. **Flag:** Viking's roiSummary "After-hours calls booked straight into PestPac" breaks the brain's top pest ban (hard-booking isn't live in code), so fix it before the industry page quotes it. (2) "12-month contract" → there's an exit option; mention it only if asked, never on the page. (3) "AI is unproven for pest" → show the anonymous call.
- **Products:** Responder for overflow and after-hours with plan lookup. Outbound for renewals and re-service (needs a sourced example).
- **Gaps:** an approved pest number; a fix to the Viking PestPac wording; any pest photo or video.

### Garage door (`industry-garage-door.html`)
- **Hero:** "Get the stuck-door call before your competitor does." Call moment: a broken spring or a door off its track at 7 AM with the car stuck inside.
- **Customers:** Named proof from public stories: Lodi Garage Door (story, quote) and Guild Garage Group (podcast S2E2, Jordan Dubin). Needs customer OK: Reliable Residential (largest), Precision Overhead NJ, OGD. Skip Rise and Shine (Active Risk) and Innovative Answering (an answering service, though HubSpot tags it Garage Doors).
- **Stats (sourced, `lodi-garage-door-record-months`):** "more than 1,000 calls in 90 days" in Phoenix that used to go to voicemail; "up to 100 calls at a time"; "Our closing rates are up to 70%" (always the customer's words; never "booking rate" or "up 70%").
- **Call:** Precision Garage Door Phoenix (team 3146). Approved by Gabe Rogow with no conditions. The outbound name ban means Mark should OK naming it on the page.
- **Photos/video:** no Lodi loop yet. Cut one from YouTube `52Kvg9gkpMc`. Guild S2E2 highlight `sp9144cFHrAj4mmT500NMHyHGq2ryNPyyEpLK9XTKDpU`.
- **Objections:** (1) "Callers hang up on AI" (the top objection; a customer called the voice "awful" on Sep 29) → don't claim it sounds human; let them hear the call, and a human transfer is always there. (2) "Too many questions before a price" → it quotes your dispatch fee up front. (3) "Another dashboard" → summaries land in ServiceTitan.
- **Products:** Responder. Google LSA and Speed to Lead for local ads. The warranty and new-build handling was custom for Lodi, so never present it as standard.
- **Gaps:** a Lodi Mux loop; Mark's OK to name Precision; a second garage door name.

### Energy & fuel (`industry-energy.html`)
- **Hero:** "Answer every delivery call on the coldest day." Call moment: a heating-oil runout or no-heat call during a cold snap, with the line full of price checks.
- **Customers:** Named proof: Shipley Energy (story, loop, quote) and Townsend Total Energy. The brain says both are named in our external Winter 2026 deck. Needs customer OK: Countryside Fuel and Moyer. Skip F.F. Hitchcock (Monitoring).
- **Stats (sourced):** Shipley "39 instances simultaneously" (Sanity quote). Holds "20 to 30 minute … → 0 hold time" on peak days, "One third of calls handled end to end", "60% of customers actively choose the bot" (`shipley-energy-complexity`). Townsend "80 cents of every dollar comes from delivery, not service" (deck p. 7).
- **Call:** Townsend (team 3417, call 723e25b2). Approved by Gabe Rogow with no conditions.
- **Photos/video:** Shipley loop `KNfhXoje8c5p01rtulJqhgDOe2nWPqMZpVFiSuNbw0101o` (tanker at the rack, CSR coaching). Stills in `stills/shipley-energy/`. Need: Townsend footage (trucks, dispatch) if they agree.
- **Objections:** (1) "I could hire five CSRs for that" → start with overflow or after-hours, and count the calls lost on peak days (Shipley's holds went to 0). (2) "Seasonal swings" → annual minute pool. Keep pricing terms off the page; the AE answers. (3) "Our homegrown bot got addresses wrong" → it looks up the account in Cargas. Only Shipley is live on Cargas, so say "works with Cargas".
- **Products:** Responder with Cargas lookups and voice payments (live at Shipley per the deck). Outbound for low-tank delivery nudges and water-heater inspections (Townsend).
- **Gaps:** Townsend footage; keep the Cargas claims to what's live.

### Restoration (`industry-restoration.html`)
- **Hero:** "Get the 2 AM water call to your on-call crew." Call moment: a burst supply line flooding a basement, sorted as an emergency and paged to the on-call PM.
- **Customers:** none cleared. Restoration has a full no-names rule (Mark, Oct 5). Needs customer OK: SERVPRO Team Spinner, SERVPRO NE Columbus, Leak Pros Georgia, 1-800 Water Damage SE Michigan. Skip SERVPRO San Clemente (At Risk) and INTACT (Active Risk). The Ellerbroek quote on the public one-pager covers Servpro North Tempe, which has churned, so don't reuse it.
- **Stats:** none ("EMPTY by decision"). Never use the "92%" booking rate from the one-pager.
- **Call:** Servpro North Tempe call, **anonymous only** (the customer churned; Jay Parekh). No SERVPRO or Tempe anywhere.
- **Photos/video:** none. Need: a shoot with a current franchise owner who agrees (ask Jay Parekh): a crew unloading fans and dehus, the on-call phone at night.
- **Objections:** (1) "4x the price of my answering service" → value it as one recovered emergency job (needs a sourced figure). (2) "Is it on DASH?" → it creates the job in DASH after the call with the loss details filled in; never promise WorkCenter. (3) "Our last AI bot made ghost calls" → restoration-specific setup with a human transfer path.
- **Products:** Responder with emergency screening and on-call paging (DASH teams). HITL backstop. Google LSA.
- **Gaps:** no customer, stat or footage. This page can't ship as proof-led; ship it call-led or hold it.

### Junk removal (`industry-junk-removal.html`)
- **Hero:** "Turn every junk call into a booked pickup." Call moment: "How much to haul a couch and a fridge this Saturday?" turned into a booked onsite estimate.
- **Customers:** **Binding rule: no 1-800-GOT-JUNK or College Hunks logos or written references on the website** (hauling brain, ENB). That rules out O2E Brands (Southwind), our biggest junk account. Needs customer OK: Lug Away. Junk Start is not a clean reference (it runs another AI vendor alongside us).
- **Stats:** none sourced (needs source).
- **Call:** **not approved** (Annie at O2E never replied). Even with an OK, O2E can't be named in writing. Need: an anonymous call with the owner's OK.
- **Photos/video:** none. Need: a shoot with a non-O2E hauler (Lug Away, if they agree): truck, crew loading, office phone.
- **Objections:** (1) "We already have a call center" → does it book the job or take a message? (2) "Too small, we handle it" → at a ~$650 ticket, two saved jobs a month breaks even (brain; ticket size needs a source before it goes on the page). (3) "We're looking at Hatch" → voice-first, because calls are where bookings happen; don't attack them.
- **Products:** Responder (onsite estimate booking). Speed to Lead for web quote forms. Workiz is "never fully built" (Vivian, Sep 9), so don't promise a Workiz integration here (it's also on the home integrations strip).
- **Gaps:** a call, a nameable customer, a stat and footage. Weakest page with movers; consider holding it or making it call-only.

### Movers (`industry-movers.html`)
- **Hero:** "Turn every moving quote call into a booked estimate." Call moment: a family booking a virtual survey for a Saturday move two weeks out.
- **Customers:** none cleared. Needs customer OK: You Move Me (21 locations on MoveRight; the brain says "not a formal reference yet"; HubSpot Monitoring), Stairhopper Movers.
- **Stats:** none. The brain says: "No moving-specific conversion or revenue metric exists. Do not invent one."
- **Call:** **not approved** (Brooks never replied).
- **Photos/video:** none. Need: You Move Me crew and truck footage once they OK it.
- **Objections:** (1) "SmartMoving already has AI" → position it alongside SmartMoving and let the call show the voice. The SmartMoving integration is **not built**, so the page must not imply it. (2) "Customers will hate AI" → play the call. (3) "Too expensive" → one or two saved moves pays for it.
- **Products:** Responder booking virtual estimates into MoveRight (live at You Move Me, with open bugs). Speed to Lead for quote forms.
- **Gaps:** everything: a call, a customer, a stat, footage. Hold the page or fold it into a hauling page.

### Auto (`industry-auto.html`)
- **Hero:** "Fill your bays with the calls you miss today." Call moment: "My car's making a grinding noise, can you look at it tomorrow?" booked as a diagnostic, with no repair quote over the phone.
- **Customers:** Naming any auto customer is banned in written outreach (auto brain, Section 4). Needs customer OK: Straightaway Tire & Auto (largest), WindshieldHUB, Metro Motor, Fifth Gear Automotive.
- **Stats:** the approved flagship, unnamed: "a 24 location group saw a 15.6% car count lift in the first 30 days after going live" (Kareem, #auto-vertical Jul 30; approved by Mark Oct 5). Exact wording only. "Missing 20-25% of their total call volume" is approved for outreach but comes from an internal doc, so confirm with Mark before it goes on the site.
- **Call:** TSSC Bedford (team 3523, call ce5a9ca9). Approved by Valeria Herrera with no conditions. Given the naming ban, show it unnamed unless Mark OKs the name.
- **Photos/video:** none. Need: a shoot at TSSC Bedford or a Straightaway store with their OK (bays, service writer on the phone).
- **Objections:** (1) "Our ticket average is only $120" → do the math at their own ticket average. (2) "AI can't quote a repair" → agree: it qualifies and books, and you quote. (3) "Past integrations never hit the calendar" → it books into Tekmetric (a customer called that "gold").
- **Products:** Responder (booking into the shop system). Outbound for walk-in and quick-lube shops. Coach.
- **Gaps:** auto footage; Mark's OK on the call name and on the 20-25% line.

### Home services (`industry-home-services.html`)
- **Hero:** "One front office for every trade you run." Call moment: one caller with an AC that won't cool and a leaking water heater, booked as two jobs in two business units.
- **Customers:** Named proof from public stories: Call Dad (HVAC, plumbing and electrical), Sila (40+ brands), Milestone (Electric, A/C & Plumbing). TurnPoint is on the site logo strip. Needs customer OK: Intermountain, Columbia, Complete Home Services, Homer, Four Seasons, and the Mr. Handyman franchises (none cleared).
- **Stats (sourced):** Call Dad "78% of all calls handled entirely by AI" and "90%+ AI call resolution rate" (`call-dad`). Sila "$100M+ in revenue across 100,000+ jobs" (`sila-services`).
- **Call:** the Jacuzzi Bath Remodel Ontario call, **anonymous only** (Kaitlin Slaughter). That's a bath-remodel call, so it fits only if this page means home improvement.
- **Photos/video:** Call Dad loop `xM6018y7IzzOx5OT44q1WCzvzrysTJj6ZAsNMy02lT9sY`. Homer and Four Seasons loops (need OK).
- **Objections:** (1) "Can one agent handle all my trades?" → Call Dad and Sila. (2) For home improvement: "No MarketSharp or LeadPerfection integration" is the #1 deal killer, so never promise it. (3) "Older homeowners won't accept AI" → play the call.
- **Products:** Responder Hybrid (Call Dad), Outbound, Coach. For home improvement, add Speed to Lead.
- **Gaps:** decide whether this page is multi-trade home services or home improvement (bath, windows); the call and objections differ.

### Pools (likely 13th; not in the repo yet)
- **Hero:** "Book the whole opening season without adding staff." Call moment: the spring opening rush. GBI says each opening, closing or heater call "takes almost 20 minutes per customer to book".
- **Customers:** Named proof: GBI Pools (story, quote by Garrett Incze, loop). Needs customer OK: Triton Pools (AZ). Skip St Cyr Pool & Spa (Monitoring).
- **Stats (sourced, `gbi-pools-outbound`):** "85% reply rate, 70% booking rate; $100,000+ in one week"; lead response from a "24 business hour goal to under 5 minutes"; "recovered about 1,000 calls"; membership inspection campaign "40 to 50% booked by the next day".
- **Call:** none in the call set. Need: a GBI call with Garrett's OK.
- **Photos/video:** GBI loop `jMDFZQ4IbccfPeddD3WAnPV9bYMUdoHoJRagm02j9LuU`, stills in `stills/gbi-pools/`, YouTube `3aTIBCTsG-o`.
- **Objections:** "Letting go of the phones is scary" → Garrett's own quote: "it was pretty scary because we had to let that control go, but it did just as good of a job as our people".
- **Products:** Outbound (returning customers, membership inspections), Speed to Lead, Responder, Coach.
- **Gaps:** a call. Lawn Care and Cleaning cards on the home carousel have no page either. Catalina Cleaning (podcast S2E1) is the only cleaning asset.

### Dealership (other 13th candidate)
- No dealership customer, story, stat or real call. The Nov 16 demo set used a scripted, illustrative call. The auto brain ranks dealerships "lowest priority" (a different buyer: service director and fixed ops). Recommendation: fold it into Auto or hold it. Don't ship a page with nothing real on it.

## Top 15 across the whole site
1. **Fix the demo path.** Both Home "Book a Demo" buttons go to a `#demo` anchor that doesn't exist, and one action has three labels. Use one label and one route to demo.html everywhere.
2. **Home hero: say the outcome, then prove it.** "Turn every call into a booked job", with one sourced proof line and a real call link under the CTA.
3. **Play real calls where we say "real calls".** Inbound (sky.mp4 → approved clips, F0CHUD7A695), Demo (today's "real calls" are scripted and silent), and the story template's fake "Dana Whitfield, AC not cooling" call that shows on every story, pools and pest included.
4. **Fix stats that contradict their own story:** GBI "one weekend" → one week (Outbound, Customers); Top Flight 10x / 70% / $170K → 7.5x / 75% / $175K; Sila "3x, 11% → 32%" → "4x at half the cost"; Shipley 40 → 39; 16.4x is a Direct Mail result, not a Home stat; Genz-Ryan "100% of incoming calls" isn't in its story; Milestone 75% vs ~80%.
5. **Source or cut the site-wide counts:** 1,000+ businesses, 40M touchpoints, 270+ A/B tests, +33% booking rate, 70+ PE-backed, 100+ partners, +37% / +22% / 95%+, 130+ switchers, 7,000+ calls retyped, Speed to Lead 92% / 10% / 3x. All **(needs source)**.
6. **Match the copy to what ships.** Outbound email (unreleased flag), "Audiences from ServiceTitan", "Book every lead within 30 seconds", LSA "in seconds" (approved line: "under a minute"), Scheduler "Reserve with Google Partner" and LSA booking, web chat that "diagnoses" and quotes, Coach's "under 60% gets flagged", Viking's "booked straight into PestPac".
7. **Replace the sky.mp4 mock on the product pages with real product recordings.** Campaign builder and results (Outbound), Leads analytics (Speed to Lead), the chat widget's slot chips (Web Chat), the editor's live preview (Scheduler). Each page also gets the matching customer's Mux loop.
8. **Deploy bug:** `.vercelignore` drops every `*.png`, so the partner logos and 23 of 48 PE logos are blank live. Add `!assets/pe-logos/*`, `!assets/pe-firms/*` and `!assets/partners/*` after the pattern.
9. **Names we can't use yet.** Keep the Angi page unlisted until they sign, and remove its live "TBC" placeholder. Champion Comfort (PE hero) isn't a customer. Get an OK on the 5 pilot / no-deal PE platforms. Compare's "chose Avoca over Broccoli" logos have no source. Old roofing / restoration logos include former customers and one non-customer.
10. **Customers page:** swap the Sanity thumbs for the 12 Mux loops and stills, and add Four Seasons, Homer, AAA Service Plumbing and Granite Comfort. Hide Wilson (empty body) and Aire Serv Granbury (grey skeleton) until we have real photos from the owners.
11. **Right customer on the right product page:** Web Chat → Top Flight (10% → 75%), not Sila. Coach → Rescue Air (2 CSRs promoted), not GBI's Outbound story. HITL → Call Dad. LSA → Milestone, and Bryant's 34.1% once they OK being named. Inbound → booking-rate lifts (Brody 70 to 90%, Milestone 75 to 85%).
12. **Industry pages:** replace the Home copy with a trade template (trade hero, trade customers, a call clip, objections, product mix; see the industry section). Electrical, junk, movers, restoration and pest need owner OKs before they can lead with proof. Tell me which page is the 13th (repo and inventory both have 12; Pools is my guess).
13. **Take out the stock:** Unsplash blog covers (bring back the Sanity covers or use customer stills), Coach headshots, Outbound's two placeholders, partner images, HITL's "Jackie" photo, the growth-module face.
14. **Ship podcast Season 2:** it still says "Coming soon" while all 5 episodes are live. Put the highlight IDs in both fields so the background never streams the hour. Fix S1E6's dead Play button and add the missing S1E3 (Granite Comfort).
