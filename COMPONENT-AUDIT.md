# Component audit (Dec 13)

Goal: a site that more people and AI agents can build on without drift. This is the snapshot of where the system is shared and where it has forked.
Measured from the built pages (53) and every stylesheet (40 files, ~15k lines). Internal, vercelignored.

## 1. Is the style guide pulling all components?

No. `styles.html` covers **tokens** (colour, type, fonts, spacing, layout, effects, motion) and **buttons** (2 CTA types, sizes, plain, drift grid). It shows **none of the page sections**. Nothing on it is generated from the real section code, so it cannot drift-check them.

## 2. Sections: 105 distinct section types across 53 pages

Pages are data-driven per family (home + 12 industry pages from `index.html`; 9 product pages from `data/outbound.json`; 3 segment pages from `data/segments.json`), so **within a family** sections are shared. **Across families**, the same job was built again each time:

| Job | Implementations today | Where |
|---|---|---|
| Hero | **14**: `hero`, `ob-hero`, `cr-hero sg-hero` (+`rf-hero`), `cs-top`, `bl-hero`, `cl-hero`, `cp-hero`, `ch-hero`, `ig-hero`, `pk-hero`, `vr-hero`, `as-hero`, `vt-entry`, `vox-pick` | every family |
| Customer logo bar | **5**: `v3-logos`, `cr-backers sg-logos` (+`ob-logos`, `rf-logos`), `sg-backed`, `sg-trust`, `ig-trust` | home/industry, product, segment, partners, refer, integrations |
| Customer story / proof | **8+**: `stories`, `ob-stories`, `cr-panel ob-st`, `cr-team sg-story`, `ch-list`, `ch-early`, `cs-more`, `ch-trades`, `pd-strip` | |
| Feature grid / bento | **7+**: `v3-bento`, `feat`, `ob-why`, `sg-pillars sg-pbento`, `cr-values sg-pillars`, `ig-bento-sec`, `pf-bento` (+ `ind-bento` tiles) | |
| FAQ | **3**: `sg-faq`, `pt-faq`, `cp-faq-dark` | segment/product, partners, compare |
| Closing CTA band | **4**: `cta`, `cp-band sg-band`, `cp-band-solid`, `cr-join` | |
| Demo / email form | **7**: `cta-form`, `cs-form`, `cp-hero-form`, `dm-s1/dm-s2`, `vox-form`, `rf-submit`, attract form | |

**Naming drift.** Shared pieces carry the prefix of the page where they were born: `cr-` (careers) is used by segments, partners, refer, compare and the product pages (`cr-panel`, `cr-backers`); `sg-` (segments) by product and compare pages. A person or agent looking for "the logo bar" or "the hero" can't find it by name, so they build another.

## 3. Stylesheets: tokens exist but most values bypass them

| Check | Count | Should be |
|---|---|---|
| Hard-coded hex colours | **1,148** (167 distinct) | tokens.css has 19 colours |
| …of which are an existing token typed as a literal | **184** (`#0072ce` ×36, `#0d204f` ×31, `#f8f6f2` ×43…) | `var(--blue)` etc. |
| `font-size` as raw px/rem | **872** (55 distinct sizes) | 12 text styles; only **33** use them |
| `!important` | **500** | a handful |
| Non-zero `border-radius` | **125** (some are circles/avatars) | square corners rule |
| `blur(` / `backdrop-filter` | **172** (some are animation, review) | no blur rule |
| Button shapes | **15**, 2 match the system | 3 sizes × 2 CTA types |

Biggest files: `styles.css` 2.6k lines (global + home mixed), `segments.css` 1.5k, `outbound.css` 1.3k, `attract.css` 1.1k, `customers.css` 1k, `compare.css` 950. Page CSS restyles shared components (e.g. 6 files override `.btn` height), which is where most drift starts.

## 4. Nothing stops new drift

No lint, no check in the build, no registry. A new page or an AI agent has no "use this" list and nothing fails when it invents a 56th font size.

## 5. Recommendation (in order)

1. **Ratchet lint in the build (stops it getting worse, day one).** `design-lint.py` run by `build-pages.py`: counts hex literals not in tokens, raw font sizes, radius, blur, `!important`, `.btn` overrides, non-`.btn` buttons. Saves a baseline; the build warns (later fails) when any count goes **up**. Existing debt is allowed; new debt isn't.
2. **One registry of section components.** Each = one partial in the builder + one CSS file + a data shape, named by job not page: `c-hero`, `c-logos`, `c-story`, `c-bento`, `c-faq`, `c-cta-band`, `c-form`. Pages are composed from data. Variants are attributes (`data-variant="product|segment|article"`), never new classes.
3. **Sections tab on the styles page**, generated from that registry: each component rendered with sample data, every variant, where it's used (with live links, like the button grid), plus the lint numbers. This is the page people and agents check before building.
4. **Consolidate family by family** in the design passes, biggest wins first: logo bar (5 → 1, already closest), FAQ (3 → 1), CTA band (4 → 1), form (7 → 1, `cta-f` is the standard), hero (14 → ~3 variants), story (8 → 2), bento (7 → 1 grid + tile types).
5. **Tell the agents.** CLAUDE.md: "build from the registry; never add a section class outside `components/`; run the build and keep lint green".

Re-measure: `node ui-audit.mjs` (buttons) and the section/CSS counts above (`/private/tmp` scripts, to be folded into `design-lint.py`).
