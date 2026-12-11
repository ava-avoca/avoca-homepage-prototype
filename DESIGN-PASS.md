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
- PE steps chart (.sgx): only on the PE page; mid-sized and enterprise still show "Coming soon"
