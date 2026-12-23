# Strips with no height limit (plan, 2026-12-23)

Owner, 2026-12-20: "put a point in the roadmap to figure out a way to do strip wihtout limiting the height". Owner, 2026-12-23: "start the next phase".
Read first: ROADMAP "Strips with no height limit", CODE-NOTES "Phase 18d" (steps 1 and 2), `src/js/02e-grid-strip.js`.

## What the person gets
Pull a strip's top or bottom as far as they like, in one drag or many. No stop, no message, until an end stop far beyond a screen. Everything else as today.

## The idea: air that grows by itself
A strip has `tall` = e, a whole number, 0 today. The repeat gets e tile heights more air above and below: H = (3+2e)N, window [-(1+e)N, (2+e)N); the two jumps H = (4+2e)N, window [-(1+e)N, (3+e)N).
The ops stay as they are (they keep these windows: the planner checked it on paper; check it in code first, for all seven kinds and e = 0 to 8, one owner per cell).
With e = 0 everything is bit for bit as now, base order included.

**Regrow** (one function, S and e in, a new S out): for each new base cell, its place in the new window; inside the old window, take the old owner there (row 0's map t) and store `comp(inv(g'), t)`, g' being the new lookup's map from the base cell to that place; outside, AIR. Never edit an entry of `S.h` in place. The tile's cells, outline, paint and strokes on screen must not change by one pixel.
`tall` belongs to S (so Undo, slots, saved versions and My designs carry it) and to `setup` (`load` and everything else that calls `setup` compares it too).

**When.** Push works from the state at the press: when the tile reaches the window's edge row (`stripTouch`), regrow the start state and work the same push out again. Grow, Carve and Smooth step: regrow S and carry on. At the press, already leave at least one tile height of air beyond the tile, so that most drags need no regrow. After a drag, let e go back down to what the tile needs plus one height, so designs stay small.
**End stop**: pick from the timings (aim at e = 8), with today's sentence.

## Speed: measure first
Before building on it, time a painted Hop at N = 32 and 64 with e = 0, 1, 2, 4, 8: push p95 a frame, regrow, copy for Undo, outlines, save. Target: push p95 under 16 ms at every e, and e = 0 no slower than now.
The cost comes from loops over all base cells. Skip the cells the push cannot reach (by rows: the field's reach is known), and the rows of plain air in `stripPockets` / `stripFill` / tidy / outlines. If it stays too slow with that, stop and report the numbers; do not start on the other way (no stored air).

## Files and links
- e = 0: files exactly as today. Old strips open as before.
- e > 0: write `tall:e`, and only the tile's own cells: `own` as runs [first k, length, ...] and `h` for those cells, in that order; the air is not written. Read strictly (whole numbers, 1 to the end stop, runs in order and not overlapping, maps valid as today); anything odd is refused as a bad file.
- Autosave, My designs, share link, Save a version, bring back: all through the same reader and writer. Give link lengths at e = 0, 2, 8.

## Also
- Fit already follows the tile. While pulling, the view stays still (no jumping under the pointer).
- One tile, SVG, PNG, tile outline, colouring page, thumbnails: the whole tall tile, nothing cut off at a repeat's edge. Look at `instancesBox` and anything that assumes a tile lies within about one repeat, or that a patch of paint is that big.
- Matching edges, Select, Fill, Text, photos on a part of the tile more than one height up.

## Proof (new part "strips without a height limit")
1. All seven kinds: 6 pushes up to about 5 tile heights, whole, no pocket, one owner per cell, Undo and Redo exact through every regrow, mirror sides straight.
2. The same pushes made in small steps and in one long drag give a tile without a kink where e went up.
3. Outline and canvas pixels before and after a regrow identical.
4. Paint a letter near the tip: right on every copy; file, link and My designs round trip; damaged `tall` / `own` refused.
5. The existing strips part passes with only the limit checks reworded; golden files untouched.
6. Timings table, old and new page alternating.
Pictures `reviews/shots/strips-tall-*.png`: a tall Hop, a tall Spinning jump, one painted, one on a phone, each after Fit. Look at every one.

## Not in this step
Rings and long pictures (step 3), Curves on strips.

Credit: nothing published is used.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
