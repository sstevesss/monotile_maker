# Phase 13 prototype: the fine triangle grid (plan, 2026-12-17)

Written by the planner (Opus) for the builder (Sonnet). Goal: a **measured prototype**, not the feature. It must be
invisible unless switched on, change nothing for anyone else (every check and fingerprint unchanged with the switch
off), and stay out of the files the R2 speed batches C-E are changing.

## The grid
Each triangle of today's triangle grid is cut into six along its three medians (the 30-60-90 triangles of the
"kisrhombille" tiling). Cell corners must stay whole-number lattice points (paint keys, `pairKey`), so the **lattice
unit is 1/6 of a coarse triangle's side**: a coarse unit rhombus is 6 x 6 lattice units and holds 12 fine cells.
- Fine vertices, inside each 6 x 6 coarse rhombus (lattice coordinates, sheared at 60 degrees like `TRIANGLE`):
  coarse corners (multiples of 6; 12 cells meet), triangle middles (2,2) and (4,4) (6 meet), edge middles (3,0),
  (0,3), (3,3) (4 meet). So `around(vx,vy)` returns 4, 6 or 12 cells depending on the vertex.
- Cell index: `[x,y]` with `x = 12*ux + j` (j = 0..11: coarse triangle `t = j>=6`, sub-triangle `j%6`), `y = uy`, where
  `(ux,uy)` is the coarse unit (`ux = floor(px/6)`). Offsets between cells of one type are then the same everywhere,
  which `near`, `steps` and the smoothing tables need. `types` = 0..11, `type = x => mod(x,12)`.
- Same `basis` (60 degrees) and `angle` as `TRIANGLE`; `freeAngle:{}`; `cellArea` = 3 (a 6 x 6 rhombus is 36 and holds 12).
- Name `fine`, groups `fp3` and `fp6` only (names must be unique across grids). Same matrices as `TRIANGLE`'s p3 and p6
  (R3, R3b, R6s): they are linear, so scaling the lattice changes nothing. Repeat lengths must be multiples of 6, so
  3-fold points land on corners or middles and 2-fold points on edge middles, and no cell maps onto itself
  (check it). Sizes: `fp3` T = 54 / 90 / 180 (about 324 / 900 / 3,600 cells, today's p3 at 36 has 864); `fp6` W = 4T/3 like p6.
  Pick the final numbers so the cell counts sit near today's triangle Detail levels, and print them.
- Starting tiles: same shapes as `TRIANGLE.start` (p3 hexagon, p6 four-sided), scaled. If an obvious extra fits, also
  try a p3 hexagon turned 30 degrees (corners on triangle middles): it is the shape the fine grid exists for. Report
  whether it works; do not spend long on it.
- Write every method the square file documents (`name`, `groups`, `freeAngle`, `angle`, `sizes`, `cells`, `names`,
  `cellArea`, `base`, `centre`, `cellAt`, `key`, `id`, `ownerAt`, `inUnit`, `slots`, `wrap`, `lookupFor`, `steps`,
  `types`/`type`, `near`, `boundary`, `around`, `corners`, `vertexSteps`, `clamp`, `raster`, `blend`, `basis`, `start`).
  Generic triangle code (barycentric raster/blend/clamp from `corners`) is fine. `cellAt`/`id`/`ownerAt` are hot: no
  arrays per call where avoidable. `boundary` must give edges in the same turning direction as the other grids.
  `base()`: like `TRIANGLE.base` (nearest-to-a-point, one per matching set, cached), but make sure it is not slow at the
  biggest size (time it).

## Where the code goes
- New file `src/js/02b-grid-fine.js` (joins after `02-grid-triangle.js`, so `GRIDS`, `R3`, `R6s`... exist). At its end:
  `if(FINE_ON)GRIDS.push(FINE);` where `const FINE_ON=/[?&]fine\b/.test(location.search)||!!window.FINE_GRID;`.
  With it off, `GRIDS` is exactly as today, so every check that loops over `GRIDS` is unaffected.
- With it on: start-up opens a fresh `fp3` tile (`?fine=p6` opens `fp6`) at the middle size, one tile, and says once
  "Test version: fine triangles. Nothing here is saved." **Autosave, My designs (`galleryAuto`) and `keepLocal` must do
  nothing while it is on**, so a later normal visit never meets a design with a kind of repeat it does not know. Guard
  with one early `if(FINE_ON)return;` line each; do not restructure those functions.
- Code that assumed every vertex has the same number of cells (found so far, there may be more; fix each so square
  and triangle results stay bit-identical):
  - `09-art-follows-the-tile.js`: `const meet=GRID.around(0,0).length` (use the count at each corner) and
    `GRID.vertexSteps` (fine vertices have 4, 6 or 12 neighbours: add an optional `GRID.vertexNb(x,y)` and fall back
    to `vertexSteps`).
  - Search for any other use of `around`, `vertexSteps`, `types`, `inUnit`, `cellArea`, hard-coded 2 cells per unit or
    `x&1`, and list them in the report.
- **Do not touch** (the speed batches are changing them): `07-*`, `08-*`/`08b-*`/`08e-*` beyond a one-line fix that is
  impossible to avoid, `17-*`, `27*`, `28*`. If the prototype cannot work without a change there, stop and report it.
- No cards, no Repeat library entry, no pictures: it is reached only through the address.

## Checks
New part in `tests/check.py`, title line `# ----- fine grid prototype`, on its own page opened with `?fine` (or
`add_init_script("window.FINE_GRID=1")`), for `fp3` and `fp6` at every size, one and two tiles:
- every cell of a repeat is matched exactly once by setup (slots = `G.K * ops`), no cell maps onto itself;
- `cellAt(centre(x,y))` gives back `[x,y]` for every base cell and random cells; random points: `cellAt` agrees with
  `corners` (point inside that triangle);
- `around` gives 4 / 6 / 12 at the three kinds of vertex, and each listed cell has that vertex as a corner;
- gap-free and copies agree (reuse whatever the existing grid check does; it loops over `GRIDS`, so it may already run);
- the starting tile has straight edges (count outline corners, like the triangle start check);
- 20 random pushes, a smoothing step, Grow and Carve: tiles stay gap-free and in one piece.
Then run the **whole** `tests/check.py` with the switch off: everything must pass as before (known failures in this
container, ignore: "the stamp and its painting are there after a reload", "your stamps have a row of their own in the
library", the three batch A "too big for the autosave" checks). No golden file may be re-recorded.

## Timings (the point of the prototype)
New `tests/bench_fine.py` that loads the page with the switch on and reuses `bench.py`'s helpers (import them; do not
change `bench.py`'s own rows). Same computer, same run, side by side:
- coarse `p3` 36 and 72, `p6` 72 vs `fp3`/`fp6` at the size with about the same cell count, and at 6x the cells
  (`fp3` T = 216, the same Detail as p3 36 with every triangle cut in six);
- rows: `setup`/`fresh` ms, outline tracing (`cache=null; shapes()`), a smoothing step, painted smoothing step,
  roundest; frame times (p50/p95, `frames()`) for push, push painted, grow; letting go of a push.
- Run it twice and give medians. bench.py swings about 10% between runs.

## Builder's working rules
- Branch `claude/project-thread-1lh5ut` (checked out). Never push. Commit per step (`python build.py` first, commit
  `index.html` with `src/`), messages in the repo's style.
- Tests: `pip install playwright==1.63.0` if needed, `export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`. If Playwright
  asks for `chromium_headless_shell-1259`, symlink it to the 1243 folder in `/opt/pw-browsers`. `python tests/check.py word`
  runs the parts with that word in their title; `CHECK_WORKERS=4` in this container. The full run takes about 15 minutes.
- Report: what works, what does not, every file touched outside `02b`, the timing table, the cell counts per size,
  and anything that surprised you.
