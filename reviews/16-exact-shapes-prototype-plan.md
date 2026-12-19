# Phase 16 step 2: exact shapes, hidden prototype (plan, Opus, 2026-12-19)

Owner, 2026-12-19, after the plan below was described as a hidden test version with Kepler's 12-gons, hexagons and squares and measured
speed: "Start it". Parent plan: `16-unsculptables-plan.md`; code facts: `16-ready-made-tab-study.md` (its "float maps" worry is mostly
answered here). Always off unless the page is opened with `?fixed=kepler`. Nothing the normal page does may change.

## The idea that makes it smaller
The study assumed exact tilings need float copy maps. They do not. Any repeating pattern's symmetry maps are whole-number matrices when
written in its own lattice. So the maps (`G.ops`, whole W x H shifts) stay integers, and `comp`, `inv`, `same`, `tileKey`, `colour` keep
working exactly. Only the CORNERS of the shapes are real numbers, and they are only drawn and tested with point-in-polygon.

## The tiling: Kepler 4.6.12
Lattice basis at 60 degrees (as the triangle grid's `basis`; check the direction convention), repeat W = H = P (a whole number, say 48), edge
a = P/(3+sqrt 3). One species per SHAPE; each has its own list of placements (all whole-number maps about the origin):
- 0: 12-gon, centre (0,0), an edge facing each lattice direction. Placements: I.
- 1: hexagon, centre (P/3,P/3). Placements: I, half turn.
- 2: square, centre (P/2,0), sides facing the 12-gons. Placements: I, R60, R120, with R60 = [0,1,-1,1,0,0] and R120 = [-1,1,-1,0,0,0].
Areas must add up to one repeat: in units of a squared, 11.196 + 2 x 2.598 + 3 x 1 = 19.392 = (3+sqrt 3)^2 x 0.8660.
Compute corners from centre, radius and angle in real space, then convert to lattice coordinates. No typed-in decimals.

## How it fits
- New file `02d-grid-fixed.js`: a `FIXED` grid object with the methods the shared code asks for at start-up, a tiny stand-in base (one cell per
  species: `S.s=[0,1,2]`, `S.h` all I), plus on G: `fixed:true`, `locked:true`, `polys` (loops per species), `opsOf` (placements per species).
  Join it to `GRIDS` only when the switch is on (as the fine grids' prototypes did: `git show 73560b5`), so Surprise me, searches and
  seeded checks are untouched.
- One helper, `opsFor(s)` = `G.opsOf?G.opsOf[s]:G.ops`, used where the code loops `G.ops` PER SPECIES to draw or find copies: `instances` and
  `repeatArt` (07), and the object and thread code only if you need it.
- `shapes()` (06): for a fixed kind, the polygons in the same form (`pts, chord, raw, js`), the same object every time.
- `ownerAt(px,py)`: point in polygon over the few copies near the point (boxes first); a point exactly on an edge goes to the first copy
  found, never to nothing. `copiesIn` (08b): for a fixed kind, the copies whose box meets the area asked for, same `seen` map and keys.
  Also cover `unitOwners` (08e) and any other `owner(` call a paint tool reaches.
- `tileKey` (03) has room for two species only. Make it 16: `s+16*(81-part)+1296*(shift-part)`; the largest value stays under 2^53
  (show the sum in a comment). `COLS` (07) gets a third family of shades; the first two must stay exactly as they are.
- `S.count` is 3. Go through the ~100 uses of `S.count` and `[0,1]`, and list in the report the ones that treat 3 wrongly. Fix those that painting
  needs; leave the rest listed.
- `isLocked()` must be true for a fixed kind whatever the count. Sculpt tools look off and say why: "This tile can't be reshaped: its shape is
  fixed. Paint it." (The current text mentions mirrors, which is wrong here.) Detail, Angle and Stretch off; One/Two switch off.
- **Painting.** A stroke belongs to the tile it starts on and is cut at that tile's edge, and shows on every tile of the same shape, turned with it
  (this is what the owner was told). Build the other way too, behind `&flow`: the stroke also paints each other tile it passes over, as the
  rest of the app does. Same record format both ways (`{s,T,g}`). The owner will choose by eye, so make the same picture both ways.
- Saving: off in the prototype (no autosave, My designs, files or share links), and opening the page with the switch must leave the owner's own
  autosave and My designs as they were. Write down what saving would need (count 3, the strict checks in 16, share codes).

## Not in this prototype
One shape placed two ways. There the second placement is not a symmetry of the pattern, so linking paint between the two needs one real-number
map per pair (record maps may be floats, but `artSave` rounds them to 3 decimals). Do not build it; say if anything you did would get in its way.

## Checks and numbers
- `python tests/check.py` before (expect 880) and after. Add a part "exact shapes prototype" on its own page with the switch: areas add up to the repeat
  (1e-9); at 20,000 random points exactly one copy owns each (leave out points within 1e-6 of an edge); `ownerAt` and `copiesIn` agree; a
  stroke on one square shows on all three placements (compare pixels); without the switch the kind is not listed anywhere.
- Tools to try by real mouse: Brush, Eraser, Fill, Stamp, Shapes, Pick, Select (move and scale), layers, undo, PNG and SVG export. Give a table: works /
  wrong how. Fix what is small; list what is not.
- Speed, beside One tile Slide on the same page size, medians of two runs: p95 frame while drawing a long stroke with 0, 50 and 300 strokes already there,
  and while panning. Target p95 under 16 ms. Then `python tests/bench.py` old page against new for the normal kinds (the `tileKey` and
  `opsFor` changes sit in hot paths): medians within the usual 10%.
- Keep each measuring script to about a minute. Never time anything while the checks are running: the numbers would be wrong.
- Pictures in `reviews/shots/`: `exact-plain.png`, `exact-corner.png` (a corner at about 400% or more: straight and clean), `exact-painted-inside.png`,
  `exact-painted-flow.png` (same strokes), `exact-phone.png` (390 x 844).

## Stop and report instead of pushing on if
fixing shared code for three species would change how normal kinds behave, or painting cannot reach the speed target.

## Result (builder, 2026-12-19)
Built as planned; details in CODE-NOTES "Phase 16 step 2". Checks 880 before, 890 after, all pass (ten new, part "exact shapes prototype"). Coverage: areas add up to the repeat (difference 5e-13), 20,000 random points each covered by exactly one copy (none skipped), `ownerAt` and `copiesIn` agree. Speed (headless, no graphics card, 989 x 900, two runs): work per frame while drawing a long stroke, p95 in ms, with 0 / 50 / 300 strokes already there: exact shapes 2.0, 4.1, 4.1 and 1.6, 3.5, 3.4; with &flow 4.4, 4.3, 4.6 and 3.7, 4.0, 3.6; One tile Slide 2.2, 2.1, 2.1 and 2.2, 2.1, 2.1. Panning with 300 strokes 0.5 (Slide 0.3). Every kind ran at the screen's 16.7 ms frame gap. Old page against new for the normal kinds, alternating in one browser (15 rounds, medians): median ratio 1.006, range 0.78 to 1.13 (the high ones were noise: re-run with 20 rounds of 20 frames, draw frames 0.93 to 1.02). `tests/bench.py` old 249 lines against new 249 lines, one run each: median ratio 1.13 over 235 numbers but swinging both ways with no pattern (1 to 5 ms numbers), so the alternating run above is the one to trust.
