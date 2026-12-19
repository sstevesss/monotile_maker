# Phase 18a: a rough spiral view to try (Opus, 2026-12-20)

Owner: "Build it" (a rough spiral view with one centre, two centres or rings). It exists to answer two questions: does sculpting and painting on the spiral feel good, and is it fast enough on a real graphics card. Work on the branch `spiral-view` only. Never push. Background and pictures: `18-explore.md`, `tools/sketch_spirals_curved.py` (`spiral`), `tools/sketch_two_centres.py` (`twoc`): the maths there is tested and right.

## Principle
The design, `S`, Undo, saving and exports do not change at all. Only `draw()` and the way from a screen point to the grid (`toGrid`, `screen`) know about the spiral. With the view off, every path must run exactly as today (one `if(spiralOn())` each).

## The map (new file `src/js/07b-spiral.js`; function declarations, as 05 and 07 call them)
State `spiral={on,kind:'one'|'two'|'rings',m,n}`, not saved with the design, off after a reload.
Screen point p (CSS px) to lattice, with z = zoom slider/32, R = half the shorter side, middle = centre of the canvas + (panX, panY):
- one centre and rings: q=(p-middle)/(R z); (a,b)=(log|q|, arg q).
- two centres at q=±0.47 (as the sketch): a=log|q+c|-log|q-c|, b=arg(q+c)-arg(q-c).
- V = m whole repeats along the first side + n along the second, as a flat vector through `basis(0)` (so the angle, stretch and Turn sliders still make sense). k=(V.y,-V.x)/2π as a complex number; flat = (a+ib)·k; lattice = inverse basis. One turn (b by 2π) is exactly V.
- Rings: pick (m,n) along one lattice axis (n=0). One and two centres: both non-zero.
- **V must be a repeat of the colours too**, or a seam of clashing colours shows along one ray. Do not work this out by formula per kind: ask `colour(s,g)` itself. Find the smallest whole-repeat periods PW x PH by which every colour of every op and tile kind comes back (try up to 12), and test a candidate V the same way (a V that is not made of those periods can still be good, as in the half-slide kinds). Snap a wished (m,n) to the nearest good one. Cache per `G`.
- **Tangent**: the map keeps angles, so near any point it is a turn plus a size. `screen()` with the view on returns the affine M (a,b,c,d,e,f,s) that matches the map to first order at the pointer (`drag` start point, else `hover`, else a point at 0.6 R). It must satisfy P(M,...toGrid(p))=p. Then the brush ring, push reach, `brushPx`, `drag.M` and the hold-to-straighten code all work unchanged. `drag.M` is taken once at the press, as now.
- **The jump**: arg jumps by one V along a ray. While a drag is on, `toGrid` must choose the whole number of V that lands nearest the last point it returned in that drag; otherwise the plain value. A stroke once round the centre must be unbroken.
- `zoomAt` and the pan and pinch code: with the view on, the point under the pointer stays put under a plain magnification about it (panX, panY change by the usual formula). Reset view gives zoom 32 and pan 0.

## Drawing
1. Draw one colour period (PW x PH) flat into an atlas canvas with the existing `render` (slot 'screen' so that the quick repeat pictures of the strokes are used; `lines` as the guides and Lines switches say; no `centre`, no morph, not single). Its left edge must match its right and its top its bottom.
2. Hand it to WebGL2 as a repeating texture with mipmaps (and the anisotropic extension if there), and fill the screen with a fragment shader doing the map above per pixel, in highp, using `textureGrad` with gradients worked out from the formula (not from neighbouring pixels: they break on the ray where arg jumps). Near a centre it must fade to the average colour, not sparkle.
3. Put the result on the normal canvas, then the pointer overlays. Keep the scene copy for frames where only the pointer moved (`sceneKeyNow` gets everything the spiral depends on).
4. Rebuild the atlas only when the scene behind it changed; pan, zoom and changing m, n, kind must reuse it. Atlas up to 2048 a side, chosen from the size of the largest tile in view; a smaller one during a push is allowed only if measuring shows it is needed, and then a full one on release.
5. No WebGL2, or context lost: say so in plain words and switch the view off.

## What works in this rough version
Works: Push, Grow, Carve, Brush, Eraser, Shapes, Stamp (photos shown too), Fill, Pick, Undo, changing the kind of repeat, theme, night tiles, two tiles, exact shapes, day and night.
Hidden or skipped in the view, quietly: matching-edge highlights, mirror marks, ghost cursors, A/B letters, Select and Curves and gradient handles, lasso fit, Follow the thread. Choosing Select or Curves with the view on says "Select and Curves need the flat view for now" and switches the view off. Turning the view on with one of those in hand changes to Push. One tile view and Metamorphosis: turning one on leaves the other.
Not on the never-repeating tab: the button is hidden there.

## Controls
A button "Spiral" beside One tile / Whole pattern (`#viewMode` and wherever that control is shown on a computer; find out how it is borrowed), and in Find anything (no key). While on, a small bar at the bottom middle: **One centre / Two centres / Rings**, two steppers **Arms** (m) and **Twist** (n) that step through the good values only, **Flat view** to leave. Tooltips on all, plain words. Must fit at 390 px wide. Icons: existing ones only.

## Checks (new parts in tests/check.py with `# ----- title` lines)
- for p1, p3, p4, pg, cm, p6m, tp1, tpgg, one fine kind, one exact kind and two tiles: 200 random screen points, `P(screen,toGrid(p))=p`; toGrid on both sides of the arg ray differs by exactly V; the colour at both sides is the same.
- what is on screen agrees with the flat design: pixel colours at 100 random points, away from edges, equal `colour()` of `ownerAt(toGrid(p))` (no paint), for all three kinds.
- real mouse: a push changes `S.h` and leaves no gaps (use the existing coverage check); one brush stroke circling the centre once is one unbroken stroke; Undo takes each back; saved text is the same with the view on and off; view off gives the same pixels as before it was turned on.
- The seeded and golden checks must not change.
- Full `python tests/check.py` before and after (background, then read the result).

## Speed (say how measured)
With `tests/bench_real.py` style real drags at 1600x1000: frame times, median and p95, for hover, push and brush on Fish, Neon (p6m) and an empty p1, flat against spiral, in `gpu` and `soft` mode. Target p95 under 16 ms with the graphics card. Report what each part costs (atlas, upload with mipmaps, shader).

## Pictures (reviews/shots/spiral-N-*.png; look at each one)
Fish, Cats, Leaves, Beehive in the three kinds; a painted stroke round the centre; a push in mid-drag; guides on and off; night; 390 px wide.

## Finish
CODE-NOTES section "Phase 18a"; a line in HANDOVER and ROADMAP saying "rough version on branch spiral-view, not merged, not pushed". Commit with index.html. Leave no background process running.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you changed from the plan and why, and anything that still looks weak.
