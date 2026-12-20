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

## Step 2: the disc (NOT yet: Opus finishes this part first)
Method in the archive draft (fold into a triangle, unfold the flat pattern with the same mirrors). Waits for the comparison with arXiv 2507.07569 and for: which way round it is,
the way back when one flat point has many places on the disc, strokes that cross a doubled corner, and a name for the view once it is more than spirals. Build nothing for it now.
