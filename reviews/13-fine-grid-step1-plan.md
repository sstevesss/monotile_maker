# Phase 13 step 1: Fine triangles as a real choice (plan, 2026-12-18)

Planner (Opus) for builder (Sonnet). Owner said go. Keep it lean: no new features beyond this list. Prototype notes:
`reviews/13-fine-grid-prototype-plan.md` and ROADMAP "Phase 13 idea".

## 1. Always on
- `FINE` is always in `GRIDS` (drop `FINE_ON` and the `?fine` switch, the start-up file `41-fine-start.js`, and the early
  returns in 16 and 30). `fp3`/`fp6` save, open, autosave, go into My designs and links like any kind.
- Check: the page **before** this change (keep `git show 41c0daa:index.html`) opening an `fp3` file or link must refuse it
  cleanly and change nothing (it should already say the file is from a newer version or unknown kind; if it crashes or opens
  garbage, add the guard that makes the old path safe for the future and say so in the report).

## 2. Cards and Repeat library
- Two picture cards (`data-sym="fp3"`, `data-sym="fp6"`) in the "Slide and turn" card group of `src/page.html`, drawn like
  their p3/p6 cards; names from `FINE.names` ("Fine third turns", "Fine sixth turns"), tooltips say "a finer grid of triangles:
  edges can run straight in 12 directions".
- Repeat library: add them to `REP_GROUPS` "Slide and turn" (after p6) and make their pictures with `tools/make_repeats.py`
  (re-run it; only the two new pictures may change in `28b-repeat-pictures.js`. If other pictures change, keep the old ones).
- Detail segment works through `GRID.sizes` already; check it shows three sizes.

## 3. A fair brush size
Today the sculpt brush (`val('brush')`, in 07, 10, 17, 37) and the paint pen (`brushPx`, 08; widths in 08b, 08i) count lattice
units. On the fine grid a lattice unit is a sixth of a triangle side and tiles have about 2.5x the lattice length, so the same slider
gives a much smaller brush on screen.
- Add `GRID.brushUnit` (1 on square and triangle; on FINE the ratio of its size to the triangle grid's at the same Detail level,
  `FINE.sizes[i]/TRIANGLE.sizes[i]`) and one helper `bu()` (in 03 or 05) that returns it for the current N. Multiply the slider
  value by `bu()` everywhere the sculpt brush or paint pen becomes lattice units (the five files above, also `reach` in 10's
  brush). Square and triangle must stay bit-identical (bu()=1 exactly).
- Check: on fp3 90 and p3 36 at the same zoom, brush circle and a painted line have the same width on screen (within 5%).
- The other speed thread has not touched these lines; merge from `origin/main` before starting and before finishing.

## 4. Grow at big sizes
`GRID.near(M,R,reach,type)` is called per brush step (10) and scans a square window; with the fair brush this gets slow on the
fine grid (prototype: Grow p95 72 ms on fp6 216). Cache its result per (M's four numbers, R, reach, type) in 10's caller (a small
Map, cleared when the key changes; same list, same order, so results are identical). Measure Grow p95 on fp3 180 and fp6 180
with the fair brush before and after; target under 16 ms.

## 5. Checks and fingerprints
- The existing loops over `GRIDS` now include FINE. Fix only checks that hard-code "two grids" so they include it; never weaken one.
- `tests/golden_tri.json`: labelled entries per group. Record only the new `fp3`/`fp6` entries (all existing entries must match
  unchanged; if the recorder rewrites everything, make it add only missing labels). No other golden file may change.
- Keep the `fine grid prototype` check part, opened without the switch now.
- `tests/bench_fine.py`: keep, drop the switch.

## Rules
Branch `claude/project-thread-1lh5ut`. `python build.py`, commit `index.html` with `src/`, commit per numbered item, messages ending
with the two attribution lines. Never push. `export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`, `CHECK_WORKERS=4`. Run only the
parts you touch while working (`python tests/check.py word`), the full run **once** at the end. Credit is limited: no repeated full
runs, no long side quests; if something is hard, stop and report.
Report: what works, numbers (brush widths, Grow p95 before/after), check counts, files touched, commits.
