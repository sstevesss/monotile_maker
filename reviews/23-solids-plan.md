# Phase 23: Platonic solids, scope and plan (2026-12-25)

Scope step only: no app code. The owner: "ball mode but with platonic solids". Trials: `mockups/solids/` (picture: `solids-rough.jpg`).

## The answer
All five solids work, the dodecahedron too. The pattern runs over every edge and round every corner with no break, if the solid's corners sit on the
pattern's turning points. Four colours have always been enough. Designs that only slide or flip (Cats, Fish) cannot go on any solid.

| Solid | Turn needed at its corners | Kinds in the app (keys) | Sizes, in tiles (one-tile designs) |
|---|---|---|---|
| Tetrahedron | half | tp2, tpgg, tpgg2, p6, fp6, p6m, fp6m exactly. With a stretch of about 1 to 6% (none if the design's own Stretch or Angle suits): p2, p4, qp4, qp4d, pgg, pmg, cmm, p4g, pmm, p4m, qp4m | tp2 6, 8, 14, 18, 24; p6 3, 9, 12, 21, 27 |
| Cube | quarter | p4, qp4, qp4d, p4g, p4m, qp4m | p4 12, 24, 48, 60; p4g 24, 48, 96 |
| Octahedron | third | p3, fp3, p31m, fp31m, p3m1, p6m, p6, fp6, fp6m | p3 4, 12, 16, 28, 36; p6 8, 24, 32, 56 |
| Icosahedron | sixth | p6, fp6, p6m, fp6m | p6 60, then 180, 240; fp6m 120; p6m 20, 60, 80 |
| Dodecahedron | sixth, at the middle of each face | as the icosahedron | as the icosahedron |

- **None:** p1, tp1, pg, tpg, pm, cm (no turning points), strips, never-repeating patterns.
- **Ready-made designs:** 12 of the 22 repeating ones fit at least one solid; 10 only slide (Fish, Cats, Waves, Suns, Beehive, Fir trees, Pumpkins, Easter eggs, Balloons, Hearts).
- **Exact shapes (x...):** the outlines pass the same check, but turning points often lie inside a shape there, so paint need not match round a corner. Leave out of step 1.

## Why it works
- Go once round a corner of a cube and you have turned 270 degrees, not 360. The pattern must look the same after the missing quarter turn, so the corner must be a quarter-turn point. The missing
  part is a half turn for the tetrahedron, a third for the octahedron, a sixth for the icosahedron. Unfolding from one face to the next then always lands on a map the pattern already has.
- So a motif drawn round a turning point loses arms at a corner: a four-leaf clover has three leaves on a cube's corner, a snowflake five arms on the icosahedron. Right, not a fault. Say so in the tooltip.
- **Dodecahedron:** pentagons do not tile flat. Each pentagon takes the pattern round one corner of the icosahedron, in five equal wedges, each stretched 26% outwards from the face's middle.
  Lines bend a little where wedges meet; round motifs at the pentagon's corners look slightly three-sided.
- **Colours cannot come from the flat pattern**: they would be alike all round a corner. Tiles on the solid are coloured afresh (neighbours over an edge of the tile differ).

## What was checked (numbers)
- Every kind above, two sizes each where there are two: points just over every edge of the solid, 61 a side, belong to the same place of the same tile seen from both faces. 0 mismatches.
- 28 solids with tiles sculpted at random (150 cells moved, one and two tiles, ten kinds): 0 mismatches, 4 colours enough.
- The tiles counted on the solid match the sum areas give, apart from specks of a few sample points.
- Every ready-made design that fits: 0 mismatches.
- Time in the cloud machine, no graphics card: all faces (400 px a side) drawn through the ready repeat picture 8 to 13 ms for Pinwheels, Leaves and Neon, 42 for Cogwheels and 74 for Snowflakes on 20 faces.
  The Ball's own flat picture takes 10 ms there. Working out edges and colours 30 to 145 ms, needed once per design, kind and size, not per frame.

## Decisions suggested
1. **All five, in the Curved bar**, as one new kind, Solid, with five small buttons and a size stepper (tiles on the solid).
2. **A solid that does not fit is greyed with a reason**: "This pattern only slides, so it cannot go round a corner", and a button to the kinds that do fit.
3. **Stretch by itself up to 10%** for the tetrahedron, and say so; the design is not changed.
4. **Colours fixed while a drag lasts**, checked again on release, so tiles do not flicker.
5. **Smallest size offered: 12 tiles** (icosahedron 60, p6m 20). With fewer, a tile can meet itself or show twice in one face, which would need colouring by piece, not by copy.

## Steps
### Step 1: look, turn, save a picture (M): agreed by the owner 2026-12-25, plan `reviews/23-solids-step1-plan.md`
- `07c-solid.js`: the five solids; turning points of the design (from `G.ops`, with `G.inner` for p4m and p6m); the plan for a size; unfolding; the colour table. `solid.js` is the pattern to follow, not to paste.
- Seen from straight in front, as the Ball is, every face is a plain stretch of the flat pattern. So no new curved maths: turning (`spBallGrab`, `spBallMove`), zoom and shading come from the Ball.
- Drawing: one flat picture per face from `render` with slot `'screen'` (all faces share one repeat picture), with the solid's colours handed to `colour()` as an option. One texture layer per face, so turning is only the graphics card's work.
- Remembered as the Ball is: `spiral.kind='solid'` plus which solid, size and turn; `spiralRead` must take it and older pages ignore it.
- Checks: the edge check for every kind and solid; random sculpted tiles; colours differ over every shared side; a saved picture equals the screen; the Ball, Disc and Spiral unchanged.
- Finished when: turning is smooth (p95 under 16 ms with a graphics card) and a picky look at every corner zoomed in passes.
### Step 2: draw and sculpt on it (M)
- The four doors in `07b` (to the lattice, from the lattice, flat window, nearest copy) answer per face: `spiralToGrid`, `spFromP`, `spiralWin`, `spNear`. A drag keeps the flat window of the face it began on. An outline or line crossing an edge bends there, so `spLine` splits at the edge.
- Risks: marks and handles near an edge; strokes over a corner; **drawing speed on 20 faces** (Cogwheels and Snowflakes above were 4 to 7 times slower than the Ball's picture). Draw only faces in sight, and smaller during a drag, as the Disc does. Measure first.
### Step 3: paper kit (S-M): agreed by the owner 2026-12-25, after step 1 has been tried
- The owner, 2026-12-25: "Step 3 in the plan is dubious due to the regular lack of straight enough edges on custom tiles to place reliable tabs on them ... everything else sounds good though".
- Answer given: the sheet is cut along the **solid's** edges, always straight, with the pattern printed across them (`mockups/solids/cut-out-sheet.jpg`: cube 7 tabs, icosahedron 11). No tab touches a tile's outline, unlike Wrap it. The owner, 2026-12-25: "That 100% settles 3 for me".
- The solid unfolded: cut lines, dotted folds, glue tabs.
- By simple sums, before leaving room for tabs, one A4 sheet holds a cube of about 6 cm, a tetrahedron of about 9 cm or an icosahedron of about 5 cm edge.
- Shares page sizes, tabs and the PDF writer with phase 22. One paper test by the owner.

## Order
Step 1 needs nothing from phase 22. Step 3 and the bauble share the sheet maker: build that once.

## Left out on purpose (the owner keeps the novel ideas for when they are home)
- One creature that folds into a solid ("New ideas chained from the research", idea 4): joins at step 3, as the net's outline.
- A round ball with the solids' symmetry and no pinched poles (R4b, L4): the same corners and colours, another map from face to ball.
- A dodecahedron without bent lines (an angle-keeping wedge), and a dodecahedron or octahedron from quarter-turn patterns (Thomas and Hann, 2008, project them from a cube; list under Sources). Not tried.

## Sources
- B. G. Thomas and M. A. Hann, "Fundamental Principles Governing the Patterning of Polyhedra", IASDR, Hong Kong (year still to confirm). Link in ROADMAP phase 23. Which kinds fit which solid. Our check agrees for the first four solids and adds the stretched tetrahedra.
- B. G. Thomas and M. A. Hann, "Patterning by Projection: Tiling the Dodecahedron and other Solids", Bridges 2008, pages 101 to 108, https://archive.bridgesmathart.org/2008/bridges2008-101.html . Their second way, from an icosahedron inside, is the dodecahedron here.
  Read whole on 2026-12-30 (the owner's copy), so credited as "builds on". The same: an icosahedron inside with its corners at the middles of the pentagons, its pattern carried outwards, for sixth-turn patterns (p6, p6mm).
  Ours differs in one thing: they say "projected outwards" and give no formula; `solidMesh` stretches each of the ten triangles of a pentagon evenly. Corners, middles and edges land where a projection from the middle of the solid puts them; between those, distances differ a little.
  Their table for the other solids agrees with ours; the stretched tetrahedra from quarter turns are our addition. They credit the idea of projecting (from a cube) to Schattschneider and Walker.
- They cite D. Schattschneider and W. Walker, "M.C. Escher Kaleidocycles", for the Cairo pentagon way (3rd ed., Tarquin, 1982, pages 26-27). Book, not opened.
- Worth having later, from the 2008 paper (none tried):
  1. Octahedron from quarter-turn patterns (p4, p4mm, p4gm): the cube's pattern carried inwards. Pinwheels, Clover, Argyle and Water lilies would gain a solid.
  2. Dodecahedron from quarter-turn patterns (p4, p4gm; not p4mm): outwards from a cube inside. Best with tiles near Cairo pentagons, one to a face.
  3. Icosahedron from p4 and p4gm: by way of that dodecahedron, so projected twice and bent more.
  4. Cube from third- and sixth-turn patterns (p3, p31m, p3m1, p6, p6mm): outwards from an octahedron inside. Leaves and Cogwheels on a cube.
  5. A sixth solid, the cuboctahedron (8 triangles, 6 squares), from a patterned cube or octahedron; the truncated solids the same way.
  6. A Cairo pentagon starter design.
  1 and 4 look cheapest: the unfolding exists, only a mesh like the dodecahedron's is new. All bend the pattern at places inside a face.
- No code came from anywhere.

## Not tested
A graphics card, a phone, turning in motion, drawing on a solid, anything folded in paper. The pictures were judged by eye by Claude only. In them neighbours that touch only at a corner may share a colour.
