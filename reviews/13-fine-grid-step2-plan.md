# Phase 13 step 2: real six-way kaleidoscopes on Fine triangles (plan, 2026-12-18)

Planner (Opus) for builder (Sonnet). Owner said yes. Lean: credit is capped, no extras.

## Why
On the triangle grid, `p6m` is only the p3m1 triangle with three more mirrors that act on paint (`inner`, 9f), because the
mirrors through triangle middles would cut cells. On FINE those lines are cell edges, so the mirrors can be real.

## Add to `FINE.groups` (`02b-grid-fine.js`), each proved by the existing grid check loops (they loop over `GRIDS`)
- `fp6m` "Fine six-way kaleidoscope": the real p6m. Fundamental piece = a 30-60-90 triangle (corner at a 6-fold point, a
  3-fold point, a 2-fold point). All its edges are mirrors, so with one tile it is `locked:true` like `p3m1`; with two tiles it
  splits into two tiles like p3m1 does (no `plain` fallback needed: the group itself works with two tiles). 12 maps per point, so
  use `closure(W,H,generators)` like `p3m1`, and a colour plan `paint4` (mirrored copies share one colour, the rest no two alike
  at a corner, as p3m1 does). Repeat length a multiple of 6 lattice units so every mirror runs along fine cell edges and no cell
  maps onto itself (check it); pick sizes so cell counts sit near the other fine kinds.
- `fp31m` "Fine third turns + mirrors": same idea as triangle `p31m`, its mirrors along the coarse lines; sculptable (not locked).
  Only if it costs little after fp6m works; otherwise leave it out and say so.
- `TRIANGLE`'s own `p6m` stays exactly as it is (paint-only inner mirrors), so older designs open unchanged.
- `start(Gr)`: the fundamental triangle for `fp6m`; for `fp31m` the same shape as triangle p31m's start.
- `names` with tooltips in the same voice as the others; cards in the "Kaleidoscopes" card group and `REP_GROUPS` Kaleidoscopes
  (`28d`), pictures by `tools/make_repeats.py` (only the new lines of `28b` may change). Add the mirror kinds to `MIRROR_SYMS` in check.py.

## Checks
- Mirror marks (9b check loops over kinds with mirrors) must pass for the new kinds: marks only on real mirror edges.
- fine grid part: the new kinds at every size, one and two tiles: gap-free, copies agree, no cell maps onto itself, start has straight
  edges, Detail changes back and forth stay whole (the check added on 2026-12-18), a file round trip.
- `golden_tri.json`: add only the new labelled entries with `check.py --record-fine` (make it pick up the new names); nothing else changes.
- A painted line on fp6m with the real mouse shows 12 mirror images round a 6-fold point (count them on the canvas, or check `artSave` records).

## Rules
Branch `claude/project-thread-1lh5ut` (merged with main). Edit `src/`, `python build.py`, commit `index.html` with `src/`, commit per item,
messages ending with the two attribution lines. Never push. Square, triangle, fp3 and fp6 results must stay bit-identical.
`export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`, `CHECK_WORKERS=4`. Relevant parts while working; the full `python tests/check.py` ONCE
at the end. Known flaky: "never repeating: a reload comes back to it..." (passes on its own). If something is hard, stop and report.
Report: what works, cell counts, check counts and failures, timings for push/paint on fp6m vs triangle p6m (bench_fine, one run), commits.
