# Lottie icon audit (Dec 13)

Goal: subtle motion wherever we want a click. Same system as the arrow / play / mail icons (`svg[data-lt]` → `lottie-icons.js`, 1.3× scale, hover holds the halfway frame).
Source library: `~/Developer/lordicon/system/outline-pro` (399 icons). Industry icons stay as they are.
Scanned every clickable element (a, button, summary, label) on 53 built pages for static SVG icons and glyphs. Today: arrow-right ×715, mail ×57, play ×12.

## A. Already breaks the rule (play buttons + arrows must be Lottie): fix first

| Where | Element | Uses | Icon |
|---|---|---|---|
| Home + 12 industry pages, testimonial carousel | `.ic-arrow` prev / next | 26 | `arrow-right` (prev = `data-lt-flip`) |
| Home + industry, hero step 2 back | `.hs2-back` | 13 | `arrow-right` flipped |
| Home + industry, stat cells | `.cell svg.arr` (↗) | 39 | `arrow-right` `data-lt-rot="-45"` |
| Simple Scheduler, LSA link | `.pr-gb-link` | 1 | `arrow-right` |
| Careers, PE: video play/pause | `.cr-vid-btn` | 2 | `play` (+ `morph-pause`) |
| Customers, demo: early-access video | play/pause button | 2 | `play` (+ `morph-pause`) |
| Demo page, call clips | `.dm-acc-play` | 4 | `play` |

## B. High intent: the demo funnel (add)

| Where | Element | Uses | Icon · state |
|---|---|---|---|
| Every demo form (37 pages) | Industry dropdown chevron, `.cta-f.cta-wide` | 37 | `chevron-down` · hover-pinch, `morph-direction` on open |
| Every demo form | Company location field | 37 | `location-pin-check` · plays on focus (like mail) |
| Every demo form | Monthly call volume field | 37 | `phone` · plays on focus |
| Every demo form | final step / booked confirmation | 37 | `calendar-check` |
| Nav, all pages | "Talk to our AI" (no icon today) | 44 | `sound-waves` or `headset-microphone`, left of label · design call |
| Talk page | Listen | 1 | `play` (`morph-pause` while speaking) |
| Web Chat animation | send button | 1 | `send-horizontal` · hover-slide |

## C. Exploring: open / reveal (add)

| Where | Element | Uses | Icon · state |
|---|---|---|---|
| Nav, all pages | Who We Serve / Solutions / Explore `+` | ~132 | `plus` · `morph-select` (+ → ×) on open |
| Mobile nav | burger | 44 | `menu-hamburger` · `morph-cross` |
| Mobile nav | menu items `›` | 132 | `chevron-right` · hover-pinch |
| Segment, product, partners, compare FAQs | `summary` toggles | ~30 | `plus` · `morph-select` on open |
| Footer (mobile) | section accordions | all | `chevron-down` · `morph-direction` |
| Home + industry, feature tabs | `.ft-head` icons | 112 | own icon per tab, `in-reveal` when the tab opens · design call |
| Bento proof tiles with `+` | `.bx-photo`, `.bx-tall`, `.bx-case` | 9 | `plus` · hover-rotation |

## D. Utility (add, low priority)

| Where | Element | Uses | Icon · state |
|---|---|---|---|
| Press kit | copy buttons | 55 | `copy` → `check-circle` `morph-tick` on copied |
| Press kit | download chips, Download all | 60 | `download` · hover-slide, `morph-check` when done |
| Blog, customers | Filter / Sort / view toggle / search | 10 | `filter`, `sort-ascend-arrow-down`, `grid-widget` ⇄ `bullet-list`, `magnifier-plus` |
| Changelog, customers, demo | sound on/off | 21 | `volume-level-2` · `morph-mute` |
| 404 | replay | 1 | `arrow-rotate-left` · hover-rotate |
| Demo | fast-forward | 4 | `fast-forward` |

## Skip

Close (×) buttons on modals: the motion would compete with leaving. Industry icons: unchanged. Anything decorative with no click.

## Engine work needed

`lottie-icons.js` only does hover today. Section C and the play/pause rows need **morph states** (play a named segment on open/close, pressed, playing), driven by `aria-expanded` / `aria-pressed` / `[open]` so it stays one component. Focus-play for form fields already exists (mail).
