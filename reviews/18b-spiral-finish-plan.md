# Phase 18b: finish the spiral view (Opus, 2026-12-20)

Owner, after trying the rough version: "thats super cool! finish it and keep going". Same branch, `spiral-view`; never push or merge. Read CODE-NOTES "Phase 18a" and `07b-spiral.js` first. Drop "(rough)" everywhere. The bent-view parts below must not assume a spiral: the Circle Limit disc and the ball come next and will use the same doors (one object per view with: screen point to lattice, lattice to screen points, tangent, shader, controls). Tidy 07b that way where it is cheap; do not build the disc.

## 1. The way back, and overlays that bend
- `spiralFrom(g)`: a lattice point to its screen points (all whole V shifts give the same point for one centre, so one result; two centres too). Exact inverse of `toGrid`; check both ways at random points for all three kinds.
- Select, Curves, gradient handles, corner shapes, edge-match highlights, mirror marks and the painting ghosts all compute with a flat M and screen positions. Give them a flat **window**: the tangent M taken at the thing being worked on (centre of the picked copy; the touched curve), fixed while it is in hand. Pointer positions go in as `P(M,...toGrid(p))`; what they draw comes out through `toGridM(M,x,y)` then `spiralFrom`. Lines and circles are split into short pieces so they bend with the tile; handles keep their screen size and stay round, at their true places. Hit tests must use the same places as are drawn.
- Order: Select (tap, lasso, move, turn, size, slant, corners, arrow keys, copy/paste/duplicate, the object list's find and highlight), then placing a photo (stays in the spiral with the photo picked), then Curves and gradient handles, then ghosts, mirror marks and edge matches (only copies larger than about 12 px on screen; keep a drag smooth).
- Follow the thread and One tile view still go back to the flat view, as now.
- If one of them proves much harder than the rest, leave that one returning to the flat view and say so; do not leave something half right.

## 2. Save as a picture
In Share and save, for the pattern picture: when the spiral view is on, a choice **Spiral / Flat pattern**, starting on Spiral; hidden otherwise. All sizes on offer must work up to the largest (draw in tiles if WebGL's limit or memory says so; no seams), the preview shows the same thing, guides as the picture export treats them today, smooth edges (draw at twice the size or average in the shader). The atlas for a big picture is drawn as fine as it needs, up to the WebGL limit, then the screen's own atlas is put back. The quick "Download picture" button follows the same choice. What is framed is what is on screen, filled out to the picture's shape about the same middle. Both save paths (claude.ai downloads and the browser's) must work. Everything else in that window (SVG, 3D, tile, colouring, print kit, link) stays flat; say so in one short plain line only where it could surprise.

## 3. Phone
A Spiral entry where a phone user looks for views (study 37-phone.js and the sheets; two taps at most), and the small bar must sit clear of the phone's bars at 390 x 800 and in landscape 800 x 390, with 44 px touch targets. Pinch, one-finger drawing, two-finger move.

## 4. Remembered
- The last kind, Arms and Twist are remembered on this device (`monotile-...` key, listed in CODE-NOTES).
- A design remembers its spiral: an optional field in the wrapper's `meta` ({kind,m,n,on}), written only when the spiral has been used on that design, read strictly (bad values ignored, design still opens), so a file or My designs entry left in the spiral opens in it. No new file version; an older page ignores it: prove it with the page at the last commit on `main`. Not in Undo. Links: leave as they are.
- The My designs thumbnail stays flat.

## 5. Small things
- With Rings on, a stray one-button "Spiral" control shows beside Flat view at 1300 wide: fix. One way to leave is enough.
- Changing Arms, Twist or kind glides over about 250 ms only if it can be done honestly (the in-between is not a true repeat, so it would show a seam): otherwise no animation. Do not fake it.
- Icons for the three kinds: drawn through the icon tool (`mockups/icon-set.js`, then `node tools/make_icons.js`), flat and clean like the others, with the words kept.
- Help/guide text: wherever the app lists its views and tools, add the spiral in a plain sentence.

## Checks
A part per section (real mouse and touch). Include: a photo placed, moved, turned in each kind; Select on a tile at 0.25, 0.6 and 1.1 R; saved picture pixels equal the screen's at matching points and equal `colour()`; a 8192 picture has no seams (compare with a small one); old page opens the new file; golden and seeded checks unchanged. Full run before and after. `tests/bench_spiral.py` again: no worse than in 18a, plus moving a selection.

## Pictures
`reviews/shots/spiral-20..` : Select box at three places, a curve being edited, gradient handles, phone upright and sideways, the export window in both choices, a saved 4K picture at full size cut to show an edge and the centre, day and night.

## Finish
CODE-NOTES (extend the section), HANDOVER, ROADMAP row 18, CLAUDE.md only for a rule every session needs (what a new pointer tool must do to work in a bent view). README untouched.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you changed from the plan and why, and anything that still looks weak.
