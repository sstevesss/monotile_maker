# Monotile Sculptor: notes for Claude

A tessellation editor in one self-contained HTML page (`index.html`): canvas 2D, no dependencies. Hosted
with GitHub Pages from `main`.

**`index.html` is built, never edited by hand.** Edit the pieces in `src/`, then run `python build.py`.
- `src/page.html`: markup, styles and controls, with one marker line where the code goes.
- `src/js/NN-name.js`: the code, one file per section, joined in file-name order into the page's single
  `<script>`. All pieces share one scope on purpose (no modules); the tests also reach names like `S`,
  `push` and `cache` through that shared scope. To add a piece, pick a number that puts it in the right order.
- `build.py` keeps whatever line endings `index.html` already has (Windows checkouts use CRLF), and
  `build.build()` returns the page text for the checks. Commit `index.html` together with `src/`.

## Working with the owner
- Explain things in plain, everyday language, with step-by-step instructions for anything technical.
- UI text is plain too, and every control has a tooltip (see the two `TIPS` tables).
- The owner values speed: it should stay smooth. Measure, do not assume.
- Say plainly when something cannot be done as described or was not tested.

## Checks (run from the repo root)
- `python tests/check.py`: pass/fail safety net. Run before and after every change. Its first check
  fails if `index.html` does not match a fresh build of `src/`.
- `python tests/bench.py`: timings. Compare only runs from the same computer.
- Both need Python with Playwright and its Chromium (`pip install playwright`, `playwright install chromium`).
- `tests/golden_push.json` fingerprints 60 push results. Re-record (`check.py --record`) only after a
  deliberate change to pushing, never to make a failure go away during a refactor. If it fails on a fresh,
  unchanged checkout, the computer differs from the one that recorded it: record once before starting.
- `tests/golden_more.json` fingerprints 149 results of smoothing, grow/carve brush, roundest, fit to a
  drawn shape, outlines (smoothed, straight edges), tile colours, changing detail, two-tile families and
  painted art after a push and a smoothing step. Same rule: re-record (`check.py --record-more`) only after a
  deliberate change to one of those.
- A grid check confirms the grid's pieces agree (see "The grid" below). A new grid must pass it too.
- `bench.py` swings by about 10% between runs. To judge a refactor, time the old and new `index.html`
  side by side in one browser, alternating, and compare medians (an old-vs-old run shows the noise).
- The checks do not cover painting tools themselves (pencil, fill, stamps), the picker, puzzle/breed/replay,
  touch screens or how 3D files behave in a slicer. Add a check before refactoring an area that has none.

## How the code is laid out
Sections are marked `// ---------- name ----------`; each starts its own file in `src/js/` (`00-basics.js`
holds `$`, `cv`, `ctx`, `mod`). The aperiodic module (`27-aperiodic-mode.js`) is one closure and stays one file.

**One tile / Two tiles editor** (canvas `#c`)
- A tile is made of base cells (N x N square pixels today, N = 16, 32 or 64). Base cell k stores its species
  `S.s[k]` and an integer affine copy `S.h[k]`, so gaps and overlaps are impossible by construction. Keep that.
  `setup()` fills `G.cells`, `G.centres`, `G.K` (cell count) and the `lookup` table for the chosen group.
- `GROUPS` holds the symmetry groups p1, p2, p4, pg, pgg, acting on lattice coordinates; a shear angle
  makes rhombuses.

**The grid** (`src/js/02-grid.js`; `GRID` is the current grid, `SQUARE` the only one so far)
Everything that depends on cell shape goes through `GRID`. A cell is a pair of whole numbers; the grid says
where its centre and corners are in lattice coordinates, and symmetry maps move centres onto centres.
A new grid (triangles next) must provide: `groups`, `freeAngle`, `base(N)`, `centre`, `cellAt`, `key`, `id`,
`ownerAt`, `inUnit`, `slots`, `wrap`, `lookupFor`, `steps`, `types`/`type`, `near`, `boundary`, `around`,
`corners`, `vertexSteps`, `clamp`, `raster` and `basis`. Each has a comment in the file. Still square-only:
saved project files (`16-project-files.js` checks N x N), the sizes offered in "Detail", `1.5*S.N` as the
paint layer's margin, and the two-tile families (written in square lattice terms). Cell corners must be
whole-number lattice points. The STL export rasterises the outline, so it is expected to work for any grid,
but that is untested.
- Speed: hot loops ask the grid once (`lookupFor` builds a specialised `lookup` per setup) and avoid spread
  calls and throwaway arrays per cell or per layer pixel.
- Paint: one `Uint8Array` of 768 x 768 palette indices per species, copy-on-write, `a.stamp` marks changes.
  `morphPaint` and `pushPaint` move art with the shape. Only a few layer canvases are cached.
- `push` composes many small warps that respect the symmetry group.

**Aperiodic editor** (canvas `#ac`, module `const aper`)
- Layout generators sit above the module: spectre, hat family, Penrose rhombs, kite and dart,
  Ammann-Beenker (cut and project), Ammann A2 (golden bee substitution).
- Only side shapes change, never layouts. Hat uses a proportion slider. A2 sides must stay straight.
- Drawing batches tiles by colour and thins outlines according to zoom (`lighter`/`thin`).

**Saving**: `localStorage` keys `monotile`, `monotile-mode1`, `monotile-mode2`, `monotile-aper`,
`monotile-aper-on`. Old saved projects must keep opening.

**Exports**: `save()` uses the claude.ai downloads feature when present and a normal browser download
otherwise. Keep both paths.

## Traps already hit
- Distances for push are in screen units (`S.N*M.s`), not grid units.
- Translating a whole copy uses `S.h[k]=[1,0,0,1,m*N,n*N]` (sign matters).
- The self-crossing test ignores "touching" between points a few steps apart, otherwise sharp corners
  (36 degrees in kite and dart) are rejected wrongly.
- Compare saved data as parsed objects; key order differs.
- A layout can look right and have gaps once edges are curved. Verify with the coverage check.
- Zoomed right out, the spectre patch runs out before the screen does. Known, not yet fixed.
- The hat layouts were written from the published construction. Do not copy code from other projects
  without checking its licence with the owner.

## Next big job: triangle/hexagon grid, fully integrated
Goal: 3-way and 6-way rotation (and later hexagon + triangle pairs) working with push, painting,
smoothing, mirrors, two tiles and exports, while staying smooth.

Do the core work in one session. Sub-agents are for independent review and testing, not parallel edits.
Commit after each step; stop and report after steps 1 and 2.

1. DONE: Split the source into small files with a tiny build script that still produces the single
   `index.html`. No behaviour change (the first build was byte-identical). Rollback tag: `before-hex`.
2. DONE: Put the square grid behind a grid interface (cell indexing, neighbours, symmetry operations, cell
   geometry, outline tracing, sampling for warps). All 60 push and 149 other fingerprints still match.
3. Add the triangle/hex grid with one tile, 3-fold rotation and push. Let the owner try it before going on.
4. Then painting, smoothing, 6-fold and mirror groups, two tiles, exports.

For each new symmetry group, prove with a test that tiles are gap-free and symmetric copies agree.

## Publishing
Commit and push to `main` (GitHub Pages serves it). A separate copy was published as a claude.ai artifact
during earlier chat sessions; pushing here does not update that copy.
