# Phase 23 step 1: the Solid view, builder's plan (2026-12-25)

Scope and maths: `reviews/23-solids-plan.md`. Working trial of the maths: `mockups/solids/solid.js` (`plans`, `unfold`, `prove`, `show`, `dodeca`); follow it, write it cleanly.
**Finished looks like:** Curved view, a sixth button **Solid**; five shape buttons; Tiles - / +; drag anywhere to turn; zoom; the pattern picture saves it; the design remembers it.
**Looking only.** No drawing on a solid in this step. **Must not change:** the flat view, One centre, Two centres, Rings, Ball, Disc, strips, files without a solid, exports of the flat tile.

## Files
- New `src/js/07c-solid.js` (after 07b): everything below, function declarations or `var` for what 07/07b call at start-up.
- Small hooks in 07 (`render`, `draw`), 07b, 17, 32, 35, 41, `page.html`; icons by `mockups/icon-set.js` + `USE` in `tools/make_icons.js` (one for Solid, five shapes, same line style as `spball`).

## 1. The maths (07c)
- `SOLIDS`: tetra, cube, octa, icosa: unit corner points, faces with corners in one turning sense seen from outside, `need` 2, 4, 3, 6. `dodeca` is drawn from the icosa's faces (below).
- `solidPlans(name)`: turning points from `G.ops` (with `G.inner` for one tile, as the trial); corners may only be points whose turn is a multiple of `need`; for the tetrahedron any three half-turn points.
  One entry per number of tiles, least stretch first. Offer 12 to 240 tiles (icosa and dodeca from 20). Exact ones only if any exist, else stretch up to 1.10. `G.fixed`, strips and the never-repeating tab: none.
  Deterministic order. Cached on G, S.count, angle and stretch. Default sizes: nearest to 24, 24, 24, 60, 60.
- `solidPlan` for the chosen size: unfolding (lattice place of every face's corners), links over edges, tiles by joining samples over edges (61 a side is enough), neighbours, colours: fewest up to 4 that work, use all four of the theme when possible,
  spread evenly; prefer (do not require) a colour no corner-touching tile has. Colours: `MONO[c]` for one tile, `COLS[s][c]` for two; night as in `colour()`.
- A copy in a face that the samples missed (a sliver, or the margin outside the face): walk it over the edge into the neighbour's unfolding and take that label. Never fall back to `colour()`: a check must count misses as 0.
- If one copy in one face is really two tiles of the solid (it wraps round a corner), both get one colour; if they touch, that size is not offered.
- Worked out again only when the outline, design, kind or size changes (key like `spTable`), not when turning.

## 2. Drawing
- `render` gets an option `opts.tint(s,g)` used instead of `colour(s,g)` for the fill. Nothing else in render changes.
- One picture per face (icosa faces for the dodecahedron), drawn by `render(..., {slot:'screen', lines, tint})` on one reused canvas with an 8 px margin of continued pattern, uploaded as a layer of a `TEXTURE_2D_ARRAY` with mipmaps and anisotropy.
  **Snap the scale** so one repeat is a whole number of pixels in every face (see `spAtlasMap`'s "a hair under"): otherwise `repSize` rounds differently from face to face and the repeat picture is made again for each one. Measure Cogwheels and Snowflakes on the icosahedron before and after (42 and 74 ms in the trial).
- Side of a face picture: what the screen needs, in steps of root 2, at most 1024 (icosa 768). Drawn again only when the scene key changes or it needs to be clearly sharper.
- Its own WebGL2 canvas with `antialias:true`; a mesh (position, u, v, layer, face normal), seen straight from the front like the Ball, back faces dropped. Watertight: neighbours share exact corner positions.
  Dodecahedron: per pentagon ten triangles (middle, corner, middle of side); the texture place is (icosa corner, face middle, middle of icosa side) as in the trial.
- Light: from the top left like the Ball, one value per face; darkest face keeps about 0.7 of its colour. Not mirrored: check against the flat view's turning sense.
- `spiralScene` and `spiralPicture` hand over to `solidScene` / `solidPicture` at their top; pictures are drawn in pieces like the others, as sharp as asked. Lost context and no WebGL: same messages as today.
- In `draw`, after a solid's scene nothing else is drawn (no rings, handles, marks): return.

## 3. View and pointer
- `spiral.kind='solid'`, `spiral.so` (which), `spiral.st2` (tiles), turn in `spiral.o`; a start turn of its own per solid that shows three faces well (no edge on the silhouette by accident).
- `spPar`: size fitted between the bars like the Disc (`fr`, `spFitSync`); `sc` = the radius of the solid's corners.
- `spBallOn()` true for it; `spBallOutside` true everywhere for it, so any press with any tool turns it. Two fingers turn and zoom. Look at every earlier branch of `pointerdown` (17), double click, right click (28e) and long press (38): none may draw, pick or open a paint menu on a solid.
  `spiralToGrid`, `spFromP`, `spiralWin`, `spInstances` must not throw for it: give the lattice point of the face under the pointer; an empty list of copies.
- Fit (`#view`) sets the usual turn. Wheel zooms about the middle like the Disc.
- Entering: `say('Drag to turn it. To draw, go back to the flat pattern.')`.

## 4. Bar and words
- Shape buttons (a `seg`, icons with names for screen readers, text hidden): Tetrahedron, Cube, Octahedron, Icosahedron, Dodecahedron; tooltips in plain words ("Cube: six squares. Needs a pattern with quarter turns"). Arms and Twist hidden. Stepper label Tiles, showing the number on the solid.
- A shape that does not fit: `aria-disabled`, greyed, still pressable; a press says why in one sentence: "The cube needs quarter turns, and this pattern has only half turns."
- No solid fits (slide-only, exact shapes): pressing Solid keeps the present kind and shows a line in the bar: "This pattern never turns, so it cannot go round a corner." with a button **Choose one that turns** that opens Repeat. Exact shapes: "These exact shapes cannot go on a solid yet."
- The design changes under a solid (another opened, another repeat, Undo): keep the solid if it fits, else the first that fits, else Ball with that line.
- A stretched tetrahedron says so in the stepper's tooltip: "Stretched 4% to fit".
- Phone: bar no wider than the window, solid not under the bar.

## 5. Remembered
`{kind:'solid', m, n, o, so, ti}` in the same three places as the Ball. `spiralRead` strict: unknown `so` refuses the note; bad `ti` or `o` is left out. No new file version. The page at 6264b63 must open such a file flat.

## 6. Checks (new parts in `tests/check.py`, titles starting `solid view`)
1. Every kind in `GRIDS` that fits x every solid x two sizes: points either side of every edge are the same place of the same tile; tiles counted = areas; colours differ over every shared side; no misses. Kinds that must not fit do not.
2. The same after a deterministic random sculpt, one and two tiles.
3. Pixels: shading off, 100 points on visible faces equal the tile's tint; paper outside; not mirrored; turning keeps the held point under the pointer; turning makes no new face pictures.
4. A press with Push, pencil, Fill, Select, Curves changes nothing in the design and adds no Undo.
5. Kept, strict reading, old page (as for the Ball). Saved picture equals the screen (`SPPIC` part). Bar, greyed shapes, the line with its button, phone.
Run while building: `python tests/check.py solid`, then `spiral`, `ball`, `disc`, `curved`. Not the whole set.

## 7. Notes and credit
CODE-NOTES "Phase 23 step 1". Further reading (I14's place): Thomas and Hann, both papers named in the scope plan, modest: they worked out which patterns suit which solid, and the dodecahedron by way of the icosahedron. A comment by the code names them.

Time limit: about 90 minutes. No push, no commit to main.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
