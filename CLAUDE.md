# Avoca site prototype: team folders

Three checkouts of the same repo (chefSteban/avoca-homepage-prototype), one per team, so three pages can be worked on at once:

| Folder | Branch | Local server |
|---|---|---|
| `~/Developer/avoca-team-1` | `v3` (main line: merge here, publish from here) | `python3 serve.py 5176` |
| `~/Developer/avoca-team-2` | `team-2` | `python3 serve.py 5173` |
| `~/Developer/avoca-team-3` | `team-3` | `python3 serve.py 5178` |

## Working rules
- Work in your own folder and commit + push to its branch. Each folder can also read and edit the other two (`.claude/settings.local.json` adds them), but only do that when Esteban asks for a change "in all three" or names another team's folder. When you change another folder, commit there, on that folder's branch.
- Pages are static HTML generated from shared chrome: after changing `index.html`, a `data/*.json` file or a template in `build-pages.py`, run `python3 build-pages.py` (and `python3 build-legal.py` for legal pages) in that folder.
- Merging a team branch into `v3`: merge in `avoca-team-1`, then rerun `python3 build-pages.py` instead of hand-resolving conflicts in generated `*.html`. Bump `V` in `build-pages.py` before a publish so the CDN doesn't serve stale CSS/JS.
- Publish only when Esteban says "publish" or "deploy", and only from `avoca-team-1`: `vercel deploy --prod --yes --scope esteban-suarezs-projects`.
- Shared files most likely to conflict across teams: `index.html` (nav, footer), `build-pages.py`, `styles.css`, `customers.css`. Page-specific files (e.g. `changelog.css`, `data/changelog.json`) merge cleanly.
- `?edit` on any page (served by `serve.py`) edits copy in the page's data file and rebuilds.
- Competitor compare pages are edited in Sanity (project neepyjvo: Competitor Page + Compare Settings). `build-pages.py` runs `fetch-compare.py` first, which rewrites `data/compare/*.json`; don't hand-edit those files (`NO_SANITY=1` builds offline from the saved copy).

## Design rules (Avoca visual system)
- Flat, high-contrast, square corners; hard shadows only, no glow or blur. Scrims on photos/footage are black, never navy.
- Instrument Sans is never Regular (400): Medium (500) minimum, SemiBold (600) for headings.
- Buttons use `.btn` with `data-variant="shift"`.
- Short copy: one-clause titles and descriptions, no em-dash asides.
- When the right image isn't available, use a skeleton placeholder, never a stand-in asset.
- Keep internal notes out of public data files; never invent stats (mark placeholders).
