# Phase 15 prototype: the fine square grid (plan, Opus, 2026-12-19)

Owner, 2026-12-19: "you can start on the fine square grid now" (ROADMAP row 15, put ahead of photos). Written by the planner (Opus)
for the builder (Sonnet). Goal: a **measured prototype**, not the feature, shaped like phase 13's (`reviews/13-fine-grid-prototype-plan.md`,
read it: the same steps worked there). It is invisible unless switched on and changes nothing for anyone else (every check and
fingerprint unchanged with the switch off).

## The grid
Each square of today's square grid is cut into eight right-angled triangles by its two diagonals and its two middle lines (the
triangles between the mirrors of p4m). Straight lines then run every 45 degrees.
- Cell corners must stay whole-number lattice points, so the **lattice unit is half a coarse square's side**: each 1 x 1 unit square
  holds 2 cells, cut by one diagonal, the diagonal's direction alternating like a checkerboard so the diagonals of each 2 x 2 block
  form an X. Vertices: coarse corners and square middles (8 cells meet), edge middles (4 meet). So `around` returns 4 or 8.
- Cell index: choose one so offsets between cells of one type are the same everywhere (what `near`, `steps` and the smoothing
  tables need; phase 13 used `x = 12*ux + j`): e.g. `x = 4*ux + j` with `j` = which of the 2 cells and the unit's parity. Say what you chose.
- `basis`: the square's; `cellArea` 0.5; `freeAngle:{}` (keep the corner angle at 90 degrees; the diagonals are the point).
- Name `fineSquare`; groups (unique names across grids): `qp4` (quarter turns, the same maps as `p4`, sculptable) and `qp4m`
  (the real square kaleidoscope: mirrors on cell edges, tile = a 45-45-90 triangle, locked with one tile, like `fp6m` in 02b). Repeat
  lengths such that every turning point and mirror lands on lattice points / cell edges and no cell maps onto itself (check it).
  Detail sizes: pick them so cell counts sit near today's square levels (16/32/64: 256/1,024/4,096 cells per tile for p4) and print them.
- Starting tiles: `qp4` the same square as `p4`, scaled; also try **a square turned 45 degrees** (a diamond with its corners on
  lattice points, sides along diagonals): it is the shape this grid exists for. Report whether it works and how it looks; do not spend
  long on it. `qp4m`: the mirror triangle.
- Write every method the square file documents (the list in 02-grid-square.js; phase 13's plan lists them too). `cellAt`/`id`/`ownerAt`
  are hot: no arrays per call where avoidable. `boundary` edges in the same turning direction as the other grids. `base()` cached
  and timed at the biggest size.

## Where the code goes
- New file `src/js/02c-grid-fine-square.js` (after 02b). At its end `if(FINESQ_ON)GRIDS.push(FINESQ);` with
  `const FINESQ_ON=/[?&]finesq\b/.test(location.search)||!!window.FINESQ_GRID;`. With it off, `GRIDS` is exactly as today.
- With it on: start-up opens a fresh `qp4` tile (`?finesq=p4m` opens `qp4m`) at the middle size, one tile, and says once "Test version:
  fine squares. Nothing here is saved." Autosave, My designs and `keepLocal` do nothing while it is on (one guard line each, as
  phase 13's prototype did; look at how `FINE_ON` was guarded then, in git history: `git log -S FINE_ON`).
- Phase 13 already generalised code that assumed every vertex has the same number of cells (09, 11, `vertexNb`). Find anything that
  still assumes square-grid specifics for the square family (`x&1`, `GRID.name==='square'`, `mirrorOf`, `MIRROR_SYMS`, inner mirrors
  `innerMaps`, paint-only kaleidoscope code for p4m) and list it; fix only what the prototype needs, keeping square and triangle results
  bit-identical.
- No cards, no library entry, no pictures: reached only through the address.

## Checks
New part `# ----- fine square prototype`, on its own page opened with `?finesq` (or `window.FINESQ_GRID=1`), for `qp4` and `qp4m` at
every size, one and two tiles (two tiles only for qp4 if qp4m cannot split):
- every cell of a repeat matched exactly once by setup, no cell maps onto itself;
- `cellAt(centre(x,y))` gives back `[x,y]` for every base cell and random cells; `cellAt` agrees with `corners` for random points;
- `around` gives 4 / 8 at the two kinds of vertex, each listed cell having that vertex as a corner;
- gap-free and copies agree (the existing grid checks loop over `GRIDS`, so they may already run: say which did);
- qp4m: mirror copies agree across every mirror (the MIRROR_SYMS-style check);
- the starting tile has straight edges; 20 random pushes (qp4), a smoothing step, Grow and Carve: gap-free and in one piece.
Then the whole `tests/check.py` with the switch off: everything passes as before. No golden file may change.

## Timings (the point of the prototype)
New `tests/bench_finesq.py` like `tests/bench_fine.py` (reuse its shape and bench.py's helpers). Same run, side by side: `p4` 16/32/64
vs `qp4` at about the same cell counts and at 4x the cells; `qp4m` at its sizes. Rows as bench_fine: setup/fresh, outline tracing,
smoothing step, painted smoothing step, roundest; frame times p50/p95 for push, painted push, grow; letting go of a push. Run twice,
medians. Target: drag frame p95 under 16 ms.

## Builder's working rules
Work on `main` locally, never push; commit per step (`python build.py` first, `index.html` with `src/`). Report: what works, what does
not, every file touched outside `02c`, the timing table, cell counts per size, the diamond start's result (a screenshot PNG in the scratch
folder), and anything that surprised you.
