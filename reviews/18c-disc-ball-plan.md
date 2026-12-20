# Phase 18c: the pattern on a ball, then on a Circle Limit disc (Opus, 2026-12-20)
Owner: "finish it and keep going", then "send it, keep going". Branch `disc-ball` (from `main`, where the Spiral view is live). Not pushed until the owner has tried it.
Read first: CODE-NOTES "Phases 18a and 18b", `07b-spiral.js`. Same rule as the spiral: the design stays flat; only the doors know about the bend
(to lattice `spiralToGrid`, from lattice `spiralFrom`, window `spiralWin`/`spiralScreen`, whole-V shift `spNear`) plus the shader.

## Step 1: the ball (build now)
A fourth kind, `ball`, in the same bar (One centre / Two centres / Rings / Ball), with Arms and Twist as for One centre (n not 0).

**The map.** q = (pointer - middle) / (R*zoom), as in the spiral, but R*0.92 so the whole ball shows at Fit. Inside the ball: X = qx, Y = qy, Z = sqrt(1 - q^2);
turn by the ball's rotation O (3x3 from a unit quaternion) to (x, y, z); a = 0.5*log((1+y)/(1-y)), b = atan2(z, x) + Turn slider; then flat = (a + ib)*k exactly
as the spiral, with the same k, V, good values and atlas. The surface map (a, b) -> ball keeps angles; only looking at the ball from the side squashes it towards the
rim. With y down this is not mirrored (right = -b, down = +a): prove it with a check all the same (a letter-like asymmetric stroke).
The way back: y = tanh(a), (x, z) = (cos b, sin b)/cosh(a), turn by O transposed; Z < 0 means it is on the far side.

**Squash and the tools.** The spiral's tangent map was a turn plus a size, and the flat code leans on that. On the ball it is not, near the rim. So:
- windows (`spiralWin`, and what Select, Curves, handles and photos calculate in) stay a true turn-plus-size: the tangent plane of the ball at that point, size = the
  size at the middle of the ball times the local size of the map, NOT the squashed view. Pointer places go into a window through `toGrid` then `P`, never as raw pixels.
  Otherwise turning or sizing an object near the rim would slant it.
- `screen()` for Push, brush and so on: go through its users and decide case by case; the aims are that the edge or stroke stays under the pointer, and that a
  push reaches the same distance on the ball's surface in every direction. Rings and cursors should be drawn as they lie on the ball (bent), not as a plain circle.
- the gradients given to `textureGrad` must be the full 2x2 derivative, not the turn-plus-size short cut.

**Outside the ball and the far side.** A press outside the ball turns the ball (so does the Pan tool anywhere, and two fingers moving on a phone): the point taken hold of
follows the pointer (arcball). Never draws. A drag begun on the ball that leaves it is held at the nearest place just inside the rim (0.995). Overlays on the far side are not
drawn and cannot be hit; a line that goes round the edge stops at the rim. Fit puts the ball back as it started (tilted about 0.45 so one pole shows). No spinning animation.

**Look.** Soft shading (light from the top left, gentle: the flat colours must stay recognisable, as in the sketch `phase18-disc-sketches/explore-ball.png` in the process archive),
a smooth rim, the page's own paper colour behind, day and night. Shading is one uniform, so checks can turn it off and compare pixels with `colour()`.

**Saving and remembering.** Saves through `spiralPicture` like the others, all sizes. Remembered as the others: `kind:'ball'`, plus an optional `o` (the rotation, four
numbers, read strictly, bad = default). No new file version; the live page ignores an unknown kind (check it against the page at commit ad4df63).
**Also**: an icon (`mockups/icon-set.js`, then `tools/make_icons.js`), tooltip, find-anything words (ball, globe, sphere), phones (44 px, the bar clear of the others at 390x800 and 800x390).

**Checks** (extend the spiral parts where the code is shared; new `# ----- title` parts for the rest, each ending with the console-errors check):
way back exact at 200 points in several rotations; not mirrored; seam ray shows one colour; pixels equal `colour()` with shading off; push, grow, carve, brush, eraser, fill, stamp, Select (move, turn, size),
Curves, gradient handles and a photo by real mouse at the middle, halfway and 0.85 of the radius; Undo exact; turning never changes the design; outside press never draws;
saved picture equals the screen; remembered; phones with real touches. Time it with `tests/bench_spiral.py` with and without a graphics card; p95 under 17 ms between frames with a card.
**Pictures** for Opus: `reviews/shots/ball-1...`: three designs (Cats, Fish, Leaves), day and night, a selection halfway and near the rim, phone, saved picture.

## Step 2: the disc (settled by Opus 2026-12-20, after the second paper search). Step 1 is done (up to commit ea322a2).
Sketches, look only, in the process archive `phase18-disc-sketches/`: `explore-disc-true-shape.png` (what it should look like), `disc5.py` (choice of cell), `ser.py` (the formula, tested).

**2a. First, its own commit: the phone bar.** With four kinds it is three rows and hides half the ball. At 700 px and narrower (and in the low sideways layout) the kinds show as icons only
(44 px, with aria-label and tooltip), Flat view becomes a small x in the same row, the steppers are the second row: two rows at most at 390 px with FIVE kinds, one row sideways if it fits.
The ball, disc and spiral centre in the free space between the bars on a phone, so that the whole ball can be seen at Fit. Pictures upright and sideways.
**The name.** The view is now more than spirals: the pill, menu, checkbox, export choice and tooltips say **Curved** ("Curved view", "Curved picture"). Find anything still finds it by spiral, and by disc, circle limit, Escher,
hyperbolic. Internal names, ids, saved keys and file fields stay as they are.

**2b. The idea.** The disc is the flat pattern unfolded: cut the disc (Poincare) into copies of one triangle by mirrors; each mirror in the disc goes with the mirror of the same side of a flat triangle. The disc's corners have whole
multiples of the flat orders, so the result is one well defined, continuous point of the flat plane whatever the design's own symmetry or colours. No V, no seam, no period rule for colours.
Triangle: corner A at 0 with order p (flat order pf, m = p/pf), B on the real axis with order q, C at angle pi/p with order r; flat A at 0, side BC is the line Re = 1.
| lattice | style 1 | style 2 |
|---|---|---|
| square (flat 4,4,2) | p,q,r = 8,2,4, pf 4 | 4,4,4, pf 4 |
| six-sided (flat 6,2,3) | 12,2,3, pf 6 | 6,4,3, pf 6 |
**No table.** The angle-keeping map of the triangle is F(z) = z^m * sum c_n z^(p n), real c_n, 7 terms; c solved once (least squares on Re F = 1 along BC, `ser.py`): worst error 4.5e-14, 2e-15 (style 1), 1e-8 (style 2).
Put the numbers in as constants with a check that F(B) = 1, F(C) = 1 + i tan(pi/pf) and Re F = 1 on BC. F' from the same sum; the way back inside the triangle is Newton from a good start (near A use the m-th root).
**Folding** a disc point: turn into the wedge 0..pi/p at once (a turn by 2 pi/p goes with a flat turn by 2 pi/pf, the mirror in the real axis with the flat one), then if beyond BC mirror in that circle (with Re = 1 in the flat plane); repeat. Bounded (about 24 rounds); what is left at the
rim is the average colour. Collect the flat map as a turn/mirror plus a shift.

**2c. Which flat cell** (this decides whether tiles look right; a first sketch forced every design on the square grid and stretched Cats by 40%). Use the REAL flat lattice, `basis(0)`: search whole-repeat pairs (a,b),(c,d), |.| <= 4, positive determinant, for cells nearest a true square or a true 60 degree rhombus
(stretch = ratio of the singular values of real-from-ideal). Take the kind (square or six-sided) that can get the least stretch; 22 of the 24 ready designs are exact, Waves 1.006, Fish 1.2 up to area 6 (look at larger areas for it: allow a little more area when it lowers the stretch clearly).
The remaining stretch is a fixed linear map between ideal and real plane. **Size** stepper = the areas on offer (about 1, 4, 9 ... cells, tiles smaller as it grows; start where about 6 to 12 tiles fill the middle). **Style** = 1 or 2 of the table, plain names (for example "Many meet" / "Even"), each with a tooltip. Corner A of the flat
triangle goes at a tile junction: the lattice point where most tiles meet (cached with the design; must not jump during a push: keep it fixed while a drag is on and as long as it is still good).

**2d. The doors.**
- `toGrid`: fold, F, flat map, cell map. It is continuous across the whole disc, so no nearest-V shift in a drag (`spNear` is the identity). Outside the disc: held at 0.985 of the radius in a drag; a press there moves the disc.
- The way back has MANY answers (one flat point shows in many places). List the visible triangle copies once per view (disc map + flat map, only those more than a few pixels across); the places of a lattice point are the copies whose flat triangle holds it.
  `spiralFrom(x,y)` gives the place nearest a reference: the press or the last place of the thing in hand, else the middle. Object overlays (Select box, curves, handles, photos) keep the place where they were picked; lines follow on from their previous point (`spLine`). Marks and ghosts that belong to all copies may use all places above 12 px a tile.
- Windows: turn plus size, as for the ball. At a doubled corner the size goes to nothing: clamp.
- Not mirrored, and the right way up at the middle (the first sketch was turned about 135 degrees): check both.
- Pan and two fingers move the curved space: a Moebius map of the disc taking the point held to the pointer; keep it exact on long journeys by swapping the base triangle (fold the middle back, carry the flat map, its shift taken modulo the colour period). Zoom = plain size about the middle. Turn slider = turns the disc. Fit = as it started.
**Shader**: same maths, constants as uniforms; the footprint for `textureGrad` is |F'| times the disc's own scale, times the cell map (the stretch included); thin smooth rim; paper colour outside. Atlas as before.
**Saving, remembering**: kind `disc` with size and style (strict reading, unknown = ignored by the live page; check against commit ad4df63). Export at all sizes through `spiralPicture`. Icon, tooltip, words.

**Checks**: the constants; continuity of `toGrid` along lines across many mirrors; way back at 200 points at several pans; angles kept (with the cell's stretch taken out) to 1%; not mirrored; pixels equal `colour()`; all ready designs x styles without errors; gap-free and Undo exact after push, grow, carve, brush, eraser,
shapes, fill, stamp, Select, Curves, gradient, photo by real mouse at the middle, halfway, 0.8 of the radius and right beside a doubled corner; long pan (200 moves) keeps toGrid exact; saving, remembering, phones. `tests/bench_spiral.py` with the disc.
**Pictures** `reviews/shots/disc-1...`: Cats, Fish, Waves, Leaves, Fir trees, Snowflakes in both styles and two sizes, day and one night; a selection; phone upright and sideways; saved picture.

## Step 2d: after Opus's own test (2026-12-20; picture `reviews/shots/disc-7-opus-test-problems.png`)
Window 1300 x 860, Cats, real mouse. All checks were green, yet:
1. **The disc opens at 63% zoom, so it is tiny.** Turning on Disc or Ball (or opening a design left on one) shows it fitted: the biggest size that is whole between the bars. Going back to the flat view restores the flat zoom and pan. The ball gets the same fit (change the ball
   checks that hardcode the old place; say which). Keep the other kinds as they are.
2. **A drag meant to move an object caught a handle** (click at (780,360), drag to (745,430): a small stroke near the rim): it grew until the whole disc was black. Where the box is small on screen the handles cover the object.
3. **The photo's box is still a knot** (bottom right): an object as big as its tile covers doubled corners, and a bent box cannot lie on one sheet. Loosening the checks hid this.

**The cure for 2 and 3: on the disc the selection frame is FLAT.** Draw an ordinary straight frame (box, side handles, knob) in the tangent window at the object's pinned centre, with its own turn, at the local size, but never smaller than about 56 px nor larger than about 60% of the disc on screen (both scaled evenly, so its shape stays true).
Sizing, slanting and turning are worked out in that flat window from the pointer's pixels, as ratios to where the handle was pressed, so a frame drawn bigger or smaller than the object still gives the right answer. Moving keeps following the pattern through `toGrid` with the pin, as now. Besides the frame, light the picked strokes themselves
on that copy if it is cheap (their own path, one sheet). A press inside the frame that is not on a handle moves. Handles never overlap the middle third of the frame. Objects stay within the size limits the flat view has.
The same frame for photos. Curves and gradient handles: keep as they are, but look at them at full size beside a doubled corner.
**Checks**: undo the loosened Select and photo checks where the flat frame makes them true again; add: a 60 px move drag from the middle of a small stroke near the rim only moves it (its size unchanged to 1e-9); the frame never crosses itself; sizing to 1.5 by a corner gives 1.5; opening fits; flat zoom comes back.
**Pictures**: at 1300 x 860, Cats and Fish: opening, a picked stroke at the middle, halfway and near the rim, and a photo, all at full size and looked at.
