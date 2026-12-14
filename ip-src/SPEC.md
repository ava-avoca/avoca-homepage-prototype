# Industry × product page copy: seed spec

One file per industry: `data/ip/seed/<industry>.json`. The build renders `industry-<industry>-<product>.html` from the
product page template (`build-pages.py`, `_pr_page`) with these overrides deep-merged onto the base product copy in
`ip-src/base.json`. Later the same shape is seeded into Sanity (`industryProductPage`), so keep to it exactly.

Industries: hvac, plumbing, electrical, garage-door, home-services, auto, energy, pest-control, roofing, restoration, junk-removal, movers.
Products: inbound (AI CSR), outbound, speed-to-lead, web-chat, simple-scheduler, human-in-the-loop, coach, direct-mail, google-lsa.

```json
{
  "industry": "plumbing",
  "business": "Clearwater Plumbing",          // fictional demo business used across this industry's animations
  "pages": {
    "inbound": {
      "meta": "≤ 155 chars, the search snippet",
      "hero": {"title": ["Line one", "line two."], "sub": "One short sentence."},
      "film_label": "Product animation: <what the hero animation shows, in this trade>",
      "why": [{"title": "", "text": ""}, {"title": "", "text": ""}, {"title": "", "text": ""}],
      "features": { ...same shape and counts as base.json[product].features, with this trade's content... },
      "faq": [{"q": "", "a": ""}, {"q": "", "a": ""}, {"q": "", "a": ""}],
      "close": "Closing CTA headline",
      "extra": { "gband": {...}, "route": {...}, "track": {...} },   // optional, only keys present in base under _extra_*
      "anim": { "original string": "replacement", ... }             // text swaps for the hero animation + demo module
    },
    ... all 9 products ...
  }
}
```

## Copy rules (Avoca house style)
- Short. Titles are one clause. Descriptions one sentence. No em dashes (—), no "it's not X, it's Y", no hype words
  (revolutionary, seamless, cutting-edge, unlock, elevate).
- Match the length and rhythm of the base copy: hero title ≈ 2 lines of 3–5 words, why titles 3–6 words, why texts ≤ 12 words.
- Make it specific to the trade: its real call types, emergencies, seasons, jobs, memberships/plans, software (e.g. ServiceTitan,
  Housecall Pro, FieldEdge for HVAC/plumbing; PestPac / FieldRoutes for pest; JobNimbus / AccuLynx for roofing; Tekmetric /
  Shopmonkey for auto; SmartMoving / Supermove for movers; Encore / dispatch software for energy; DASH / Xcelerate for restoration).
  Only name software that really serves that trade. Avoca integrates with the major FSM/CRMs; don't claim a specific integration
  unless it is a mainstream one for that trade (ServiceTitan, Housecall Pro, Jobber, FieldEdge, PestPac, FieldRoutes, JobNimbus, Tekmetric).
- NEVER invent statistics, percentages, customer counts or results. No numbers that read as claims. Prices/times inside a demo
  scenario (e.g. "Diagnostic is $89", "Thu 8–10 AM") are fine.
- NEVER name a real Avoca customer or any real business (the validator lists customers). Demo businesses are fictional.
- Product names: AI CSR, Outbound, Speed to Lead, Web Chat, Simple Scheduler, Human in the Loop, Coach, Direct Mail, Google LSA.
- FAQ: three real questions an owner in this trade asks about this product; answers 2–3 plain sentences, no claims we can't back.
- energy = heating oil / propane / fuel delivery (plus HVAC service many dealers run). auto = auto repair shops (and dealership
  service). home-services = home improvement / remodelers / handyman / multi-trade. restoration = water/fire/mold mitigation.

## Animation swaps ("anim")
The hero animations (`assets/<product>/hero/anim.html`) and demo modules (`assets/demo/<product>/index.html`) are HVAC
(Comfort Air, Summit Ridge, furnace/AC, ServiceTitan). For each page give a map of exact original strings → this trade's
version. All visible candidate strings are listed in `ip-src/anim-strings.json` under the product key (hero) and
`demo:<product>` (demo module). Rules:
- Keys must be copied EXACTLY from that list (character for character, including curly/straight quotes, en dashes, nbsp).
  The validator rejects keys not found in the files.
- Swap business names (Comfort Air, Summit Ridge, Summit Ridge Heating & Air, comfortairaustin.com …), job types
  (Furnace repair, AC repair, Tune-up, No heat, Trane furnace …), conversation lines, plan names (Gold member, Comfort Club),
  and CRM names where the trade uses different software. Keep people names, times, prices formats and UI labels
  (Answered, Booked, Calls by hour …) unless they are trade-specific.
- Keep each replacement about the same length as the original (the UI is fixed-size): ≤ 1.3× is ideal, never > 1.6×.
- Prefer longer, whole strings as keys (full sentences) over short words. Don't swap fragments of code.
- The same map also swaps text in the three "Why it works" card illustrations: their strings are listed under
  `art:<product>` (e.g. "$89 tune-up", "Free furnace check", "Hi Alex! My AC stopped cooling."). Swap the HVAC ones too.
- For hvac, "anim" can be {} (the base is HVAC) unless something is off.
- Use the industry's `business` name consistently across all its pages.

## Check
`python3 ip-src/validate.py <industry>` must print `errors: 0`.
