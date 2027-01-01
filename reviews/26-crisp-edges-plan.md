# Crisp straight edges, and corners that move along dashed lines (2026-12-31)
Owner: "it's very easy to get fun smooth and playdohey edges thanks to the sculpting tools we started with, but crisp precise edges are actually hard. can you put an agent to work to figure out an elegant way to handle this problem"; "you know how the black vertices are not movable? are there not prescribed ways that could move while keeping the tiling? could you highlight those ways they can move as little dashed lines and the user could drag them along those lines?"; "it really needs to feel smooth and not janky"; and after trying both ways: "i love the dashed lines personally, i think they make it really clear how the vertex can be moved".
Tried by the owner: `monotile-lengthening-try.html` (way B). Trial app code and pictures: private archive, `crisp-edges-2026-12-31` (`prototype-src/js/11d-straight.js`). The trial shows it works; it is not the code to ship.

## What we know
- Curves (11c) keeps an exact outline over the cells, partners tied by maps. Straight sides are curves with their handles on the line: the exactness is there, making and keeping them is not.
- **Easiest road to the owner's picket: Mirror strips + half turns (pmg).** The tile is half a picket, the mirror gives the other half. One corner drag from the plain tile. No lean, even point.
- Leaning Half turns also gives it (no mirror needed; right-hand turn centres a quarter of the width off the left), but its corners must merge and split, which Curves cannot do: only from a ready shape. Later.
- **Lengthening:** all that belongs to a half-turn centre moves rigidly with it, sides along the drag take up the length, the repeat grows with it (Stretch, and Corner angle where free). Proved in the trial on pmg: slant and flat side exact, long sides +300 px for a 300 px drag, 0 of 20,000 points covered other than once, Undo and Redo exact.
- Ways a black point can go: two for Slides only and Half turns; one for the flip-slide and mirror kinds with Stretch; none for quarter, third and sixth turns.

## Step 1: straight sides that stay straight
1. In Curves a side can be straight: picked, "Straighten edge" (there today) makes it so and it stays so when its corners move. A switch "Straight lines" makes new points corners with straight sides; on by default for a plain tile picked up in Curves? Try both, look, choose the one a newcomer needs no words for.
2. Moving a corner: gentle pull to level, upright and 15 degrees, to the same length as another side, and to the grid; Alt or the switch lets it pass. A thin guide line shows what it caught.
3. **Fix two faults at the cause** (owner's picture, pmg): a handle on a mirror side ends up longer than the shortened side, so the line runs past the corner and back (hairlines at every tip); a slant's middle point keeps its old handle direction (kink). Re-lay handles when a corner moves, keep them within the side on mirrors, refuse outlines that run back over themselves. Reproduce both first.
4. A push still drops the curve. It must not lose straight sides it did not touch: work out whether the untouched sides can be kept (cells of a side unchanged: keep its curve). If hard, stop and say so.

## Step 2: dashed lines
1. A black point that can go somewhere shows short dashed lines the ways it can go: near the pointer, when picked, and always on a phone while Curves is in hand. One that cannot shows a small lock and says why when pressed. Same look as on the try-it page.
2. Dragging follows the nearest line; the point stays within 1 px of the pointer; the neighbour across the flat side stays still on screen; the size on screen does not change. Out and back gives the exact start; nothing changes on letting go (compare pictures); soft stop at the shortest length; one Undo step for tile, Stretch, Corner angle and painting.
3. Stretch reaches further (today 0.5 to 2; the picket needs about 3.5). An older page would clamp it and show the design squashed: say so in the notes, and see whether a wide design can carry it so that an older page refuses it with words instead.
4. **Painting goes along during the drag** (owner: "can we reliably stretch the paint with the same algo as push?"). Same code as a push: `moveArt(art,fwd,smooth)` (08b) takes any map of points, stamps keep their size and shape (`moveParts`), fills reach the edge (`fillsFollow`). The map here is simple: paint beside the slant or the flat side goes with that side unchanged, paint between is stretched evenly along the drag.
   One thing a push never does: here the repeat itself changes shape (Stretch, Corner angle), and strokes are stored in the repeat's own coordinates. So the map must take that change out again, or round dots and line thickness go oval. **Prove this first**, before any interface: a dot, a stamp, a thick line, a gradient, a photo, words and old pixel painting, at the slant, at the flat side and between, lengthened to 3.5 and back; compare with the start (it should come back within 0.01 of a cell when worked out from the start of the drag, never from the last frame).
5. Speed: p95 under 16 ms on a painted tile; cells handed out once, on release.

## Step 3, smaller, each on the owner's word
- Halves joined in one colour (whole pickets): a tile colouring that gives a tile and its mirror image one colour.
- Ready straight shapes to start from (picket, arrow, chevron, brick, kite), leaning Half turns among them.
- "Make crisp": a sculpted side turned into a few straight ones.
- Stretch for the triangle kinds that allow it.

## Checks
Every kind: which black points can go where, against the list above; after three drags no gaps or overlaps, partners exact, slants unchanged; Undo, Redo, reload, file, link; an old file unchanged. Straight sides exact in the SVG. Curves parts, share link, strips, two tiles, phone, tour, "?" show.
Feature map: nodes for straight sides and dashed lines, `curves`, `stretch`, `corner-angle` brought up to date.
Must not change: how saved designs open and look; the tile's cells as the source of truth; fingerprints.
Not known yet: speed inside the app, two tiles, the drag on a real phone.

# Step 1, second pass, after the picky look (2027-01-01)
Pictures: scratchpad `straight-look/`. Good: one drag makes the half picket, 0 gaps, exact in the SVG, old curves open pixel-identical, no flicker.
1. **A painted line goes wavy when a corner moves** (`m4.png`). Curves carries the painting by where whole cells went (`morphPaint`, `morphFwd`), so it wobbles by a cell. A curve edit knows the exact outline before and after: carry points by that. Inside a tile, a point keeps its place relative to the outline's corners (mean value coordinates: M. S. Floater, "Mean value coordinates", Computer Aided Geometric Design 20, 2003; K. Hormann and M. S. Floater, "Mean value coordinates for arbitrary planar polygons", ACM Transactions on Graphics 25, 2006). On the shared line both neighbours give the same answer, so a mark across an edge stays whole, and a change that is only a stretch comes out as exactly that. Write our own code from the formula; credit in Further reading, README and a comment (check both sources first). Step 2 uses the same map. Same for fills and gradients; stamps keep their size.
2. **Bending a side must be findable.** With Straight lines on, dragging the middle of a straight side does nothing and says nothing. Say it at that moment ("Straight lines is on: click to add a corner, or switch it off to bend this side"), and let the hint line name the switch. The same on a phone.
3. **Dragged too far:** holes and overlaps show during the drag, then everything jumps back. The corner stops at the last good place while the pointer goes on, softly, and letting go keeps that place.
4. **Guides:** clear on top of a coloured side: light line with a dark rim, past both ends, and a small mark at what it matches.
5. **Straighten edge with a corner picked:** straightens both its sides (one Undo step); with a side picked, that side.
6. Alt pressed or let go while the mouse is still takes effect at once.
7. **The pull:** catches jump up to 8.6 px. Ease in and out: within the range the corner leans towards the catch and meets it, so no step is larger than about 2 px per px of pointer.
8. After a push that dropped straight sides, say so with Undo: "The push made the straight sides ordinary again. Undo brings them back." (Until step 1b.)
Checks for 1, 3, 5, 6, 7 in "straight sides".

# Step 1b: a push keeps the straight sides it did not touch
Not by tracing again after the push, but by pushing the exact outline itself: a push is a movement of points that is nothing outside the brush and agrees on partner sides. So cut the sides where the brush reaches, move those points by the push's own exact steps (`pushCarry`), leave the rest as it is, hand out the cells from the new outline (`cellsFor`), keep `S.curve`. Untouched sides and corners then stay exact; the touched part becomes a curve with few points. To settle first: speed in the drag, a push that would tear the tile, a corner where three tiles meet inside the brush, Grow and Carve (they add and remove cells: they may go on dropping the curve, and say so).

## Left over from the second pass (2027-01-01)
- **A stamp inside a bucket fill shows slivers of tile colour after a corner moves** (scratchpad `straight2/i1-z.png`): the stamp keeps its shape, the hole the fill left round it bends. Idea: a hole that belongs to a stamp moves with the stamp, unbent; or the fill is poured again under it. Do it before step 2, which moves far more paint.
- Very hard drags on dented tiles can fold paint over itself (up to about 9% of sample points outside the tile; `fold-p6.png`, `fold-pg.png`).
- One sweep still jumps 5.8 px per px of pointer at a catch (aim: about 2).
- **Not a fault:** the `outline()` error "Cannot read properties of undefined (reading 'pop')" came from a test script that called `fresh(32,'p6',1)` straight, and 32 is not a size of the triangle grid (`GRID.sizes`). Switching kinds through `$('sym').onchange`, as the app does: 324 hard random Curves drags over 7 kinds, no error (2027-01-01). Test scripts: set the kind that way, or take N from `GRID.sizes`.
- Done since (2027-01-01): slivers round stamps in a fill (`holdRigid`), step 1b (`11f-curve-push.js`), the highlight on a curve tile, the error on a pinned corner, no Undo step for a drag that changes nothing.
- Two browser tab crashes in the builder's timing script, cause not found; 131 more hard drags and two runs of the same script gave none.

# Step 1b, second pass, after the picky look (2027-01-01, evening)
Pictures and scripts: scratchpad `push-look/`. Good: 0.0 px jump on release, 0 gaps or overlaps in 17,000 points on every kind tried, Undo and Redo, file, link and SVG exact, frames level with live (16.8 ms p95 both, at the screen's rate).
1. **A push from the middle of a side that turns onto itself barely moves it** (`a5a.png` first column, `a3-new.png`): at the half-turn point the push and its own half-turned copy cancel, so the brush leaves the edge behind. People will grab the "2" badge. Live makes an S there only because its coarse steps overshoot. Idea: on a curve tile, when the press is nearer a turning point than about 0.4 of the brush's reach, the push takes hold that far beside it along the edge, eased in so that 48%, 49%, 50%, 51% along the side give neighbouring results and no jump; the exact middle picks the side by the direction of the drag, and keeps it for that drag. The badge's own point stays where it is, the edge makes an S that follows the pointer. The messages "Nothing moved" and "This is a turning point" must be true when shown.
2. **Barbed hooks with a small brush** (`hook.png`): a push along an edge piles the moved part up against the still part, and the outline folds into a barb. Find out whether the fold is in the movement, in the fit (`pushRun`, `bezFit`) or in the turned handle (`turn` keeps the full length of a handle on a short piece). The moved part should leave the still part like a bend in a wire: no radius under about a sixth of the brush's, no sharp tip that was not a corner before. Ten small random pushes must stay clean too.
3. **Points almost on top of each other after pushes** (`c.png`): no two points nearer than about 1.5 cells or 10 px at 100% unless the shape needs it; none beside a corner square. Joining them must not move the outline by more than the fit's tolerance, and must leave still straight sides exact.
4. **Fills**: thin fringes along pencil lines after a push, small crescents beside a stamp after push, push, corner drag (`f1-0.png`, `f1-zoom.png`). A line's width follows the stretch while the fill's hole is bent point by point: treat the edge of a hole that belongs to a line as that line's own edge. Second in importance; stop if it grows.
5. Check by hand, once each, what the tester could not: spray, typed words, a photo and an own stamp in a fill; Smooth step and Smooth edges on a curve tile; PNG.
Not now: "Straighten edge" takes the pushed points of the whole side with it (it says "edge"); needle-thin spikes from very big pushes at a corner.
