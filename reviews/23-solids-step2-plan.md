# Phase 23 step 2: draw and sculpt on the solid (builder's brief, 2026-12-25)

Owner approved all three steps on 2026-12-25. Step 1 (look only) is `07c-solid.js`; read CODE-NOTES "Phase 23 step 1" first, then "Phase 18c" (the Ball) for how tools meet a bent view.

## What finished looks like
- With Solid on, a press **on** the solid uses the tool in hand; a press **outside** it, the Pan tool anywhere, or two fingers turn it (as the Ball: `spBallOutside`, `spBallOn`).
- First wave, must work: Push, Grow, Carve, brush, eraser, line and shapes, Fill, Pick colour, Stamp; Undo exact.
- Second wave, only if the first is solid and time is left: Select, Text, Curves, photos, right click and long press. Until then those stay refused on a solid (their buttons faint, with the message), and the first wave's are not faint.
- The settings bars come back for the tools that work (`body[data-solid]` css in `src/page.html`; `SOLID_FLAT_TOOLS`; `spFree`'s 70 px top; the words in `solidEnter`, the tooltip of Solid). The solid must still be wholly clear of the bars at 1280x800, 390x844 and 844x390.

## Design
1. **The chart of a drag.** Each face has its own lattice places; `solidUnfold`'s `links[f][e] = {g, T}` gives the face across edge e and the pattern symmetry T between the two charts. A drag keeps the chart of the face it began on: keep `solid.drag = {f, M}` (last face, map from that face's places to the drag's chart, start = identity). Each pointer point: find its face; the same face uses M; a neighbour composes M with the link's map (check the direction by test, not by eye); a face that is not a neighbour goes by the shortest path of links. T is a symmetry of the pattern, so the point means the same paint and the same tile edge, and a stroke over an edge stays one continuous line. Hover (no drag) uses the identity. Begin at pointerdown on the solid, end at pointerup, cancel and lost capture.
2. **Windows.** Push and others do their maths in a flat window: `solidScreen` of the face the drag began on. Pointer positions must go through the chart (lattice, then the window), never raw screen points.
3. **Overlays.** Brush ring, hovered tile, shape preview and pushed edge must be drawn on the face seen, or left out where they would lie. A preview over an edge: draw it into the face pictures through the normal scene if that is how it already works; else split at the edge.
4. **Speed.** Measure first: per frame in a drag, `shapes()`, `solidPlan()`, and the face pictures, on cube and icosahedron, for a plain p6 design, Cogwheels and Snowflakes. During a drag draw only faces in sight again (`solidFront`) and with smaller pictures (as the Disc does), full size at the end; keep the tiles' colours steady in a drag. If `solidPlan` is slow, keep the tile list while the lattice, size and symmetry are unchanged, as a push cannot change which copies are neighbours by much (then recompute at the end). Target p95 under 16 ms on a graphics card; here (software graphics) report the numbers and aim under 33 ms on the cube.
5. The design, files and Undo do not change shape. No new saved fields.

## Checks to add (part "solid view, drawing")
- Property test, no mouse: for random points either side of every edge of all five solids, the charted point across the edge is continuous with the one before (gap goes to 0 with the step), and `ownerAt` gives the same species and the same place in its tile.
- Real mouse on the cube and the icosahedron, in the middle of a face and over an edge: each first-wave tool changes the design; the paint shows under the pointer (pixels) on both faces; Undo puts it back exactly; a press outside turns and changes nothing.
- Update the step 1 checks that say drawing tools only turn it. Do not loosen any other check.

## Must not change
The flat view, the other Curved kinds, saved pictures, and step 1's look. `mockups/`, golden files and `tests/saves/`.
