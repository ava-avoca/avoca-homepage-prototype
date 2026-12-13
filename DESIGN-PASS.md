# Design pass backlog (weekend of Dec 12–13)

Running list of design issues to fix in one consolidated pass. Internal; excluded from deploys (.vercelignore).
Findings come from the impeccable design hook and from review. "Unknown" = predates the session that found it.

## Cramped padding (text too close to a box edge; aim for 12–16px inside bordered or filled boxes)
- private-equity.html: booking modal card (.dm-card)
- enterprise.html: two spots (built from build-pages.py; around L274 and L347 of the generated page)
- mid-sized.html: one spot (around L259 of the generated page)
- Likely shared cause: the segment page template, so one fix in build-pages.py / segments.css probably covers all three segment pages

## Copy
- enterprise.html: a marketing buzzword (streamline / empower / enterprise-grade style); replace with a plain verb + noun

## Known loose ends
- attract.html is missing the Talk-to-AI transition head snippet
- Wilson Companies story: no body text or photo in Sanity (page is title + one line); Aire Serv Granbury: no photo
- PE flow field: a tag can peek through the 6px gaps between product strips
- (done Dec 11) steps scenes now on all three: PE bars (.sgx), SMB board (.sgb), Enterprise journey (.sgj)
- Mid-sized has no "One view" section (PE + Enterprise do); needs its own copy + film before it can match
- Problem cards on SMB/Enterprise carry one-line text vs PE's two-line; card heights differ page to page
- vault.html (internal, noindex): hook flags gradient text, radial halo, buzzword and flat type hierarchy. These come from the retired sections kept as-is; fix them only if a section is pulled back onto a live page
- .sg-trust-stat ("400K+ calls" strip) flagged cramped on mid-sized L320; same component as PE + Enterprise, so fix it once for all three

## Buttons (Dec 13): drift audit
- Live list: styles.html#comp › Drift (re-measure with `node ui-audit.mjs`, local server up). 15 button shapes in use, 2 match the system (sm 36 / md 44 / lg 56).
- Biggest: nav Book a Demo + Talk to our AI at 38px (sm is 36); form/hero "Get Started" at 60px (lg is 56; compare.css, attract-form.css); 49px Subscribe; 52px Play episode.
- Not the .btn component: .st-more tags (32px), .ch-q-link/.sg-q-link (30px all caps 600), .ch-pan-more, .pf-more, .vox-listen, attract .as-hero__cta (rounded 8px).
- Retired hover variants (stripes, square, square-fill, pixel, arrow): deleted Dec 13.

## Hook sweep (Dec 13, from a team-2 session; none caused by the industry use-cases change)
- Product + segment pages share most findings: outbound, analytics, coach, direct-mail, google-lsa, speed-to-lead, web-chat, simple-scheduler, human-in-the-loop, inbound (4–7 each); enterprise, mid-sized, private-equity (6 each). Likely one shared template fix in build-pages.py, so check the common block first
- Low-contrast text: press-kit.html L74 (x2), refer.html L219 (+3 more); also partners, careers, demo, changelog-post (2–4 each)
- press-kit.html: radial-gradient halo on the dark ground; swap for a flat surface
- attract.html: marketing buzzword (same kind as the enterprise.html copy item above)
