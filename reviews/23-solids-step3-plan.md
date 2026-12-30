# Phase 23 step 3, the paper solid: plan (2026-12-30)

The pattern on one flat sheet that is cut, folded and glued into a tetrahedron, cube, octahedron, icosahedron or dodecahedron. Brief: `threads/solids-paper.md`. The owner's
condition (2026-12-25): cut along the solid's own straight edges, never along tile outlines.

## File `src/js/32h-solid-kit.js` (after the bauble; sheet, PDF, SVG, tooth, ruler and words from `32f`, line breaking from `32g`)
- **Faces**: from `07c` (`solidShape`, `solidPlan`, `solidMesh`, `solidFaceMap`), only read. The solid and number of tiles are the Curved view's when it has one; another solid is worked out by
  setting the view's choice for one call and putting everything back (`skPlanOf`), so the view, its colours and Undo do not notice.
- **Net**: one hand-picked net per solid, as a list of "from face i, over its edge r", unfolded in the plane with the outside up. No solver while the app runs.
- **Tabs**: walking round a net, the two halves of every glued edge are always an odd number of steps apart (partners are nested like brackets), so a tab on every second free edge gives each pair
  exactly one. Of the two ways, the one with the deepest shallowest tab. `psTooth` on a base cut short where the next face is close (36 degrees between pentagons).
- **Numbers** in the order the sheet zips up. On the tab; beside the partner edge, off the piece; and on a small map of the net, which stays after cutting. Never on a face that shows.
- **Picture**: each face's flat picture once (`solidPaintFace`'s way), then dot by dot onto the sheet. Past a free edge the picture of the face that will meet it there is unfolded over that edge, 1.5 mm:
  on the tab and past the cut line. So the pattern runs on over folds and glued edges by construction, also on the dodecahedron, where it bends at every edge.
- **Room**: size = length of an edge. Net at the top; words, map and 100 mm ruler in whatever room is left, 3 mm apart, inside 6 mm margins. `skMost` = the biggest that fits; more than that is made at the biggest and said so.
  Not split over pages: the biggest on A3 is said instead.

## Share window
Kind `solidkit`, "Paper solid", after Paper bauble. Which solid (those that do not fit are greyed and say why, as in the Curved bar), Edge length, Biggest that fits, Paper, PDF or SVG. Kept per design as `sk`.

## Proof
Folding by script about the printed fold lines with the solids' known angles, not with the app's own 3D corners: every glued edge meets its partner under 1e-6 mm; the colours of the finished sheet picture on the
two sides of every glued edge and on the tabs agree; five solids, several kinds of repeat, three papers. PDF opened in a reader; every sheet looked at zoomed in.

## Sources
Nothing new read or used: the solids' own sources are credited with step 1, tabs as in phase 22.

## After the picky look (2026-12-30)
Fixed: numbers beside edges were dropped near the margin (now every one has a place); a step to pencil them on the back; bigger map where there is room; the size box shows what is made; a way on when no solid fits; the solid's name in the window;
dotted lines across the pattern can be left out. Left: 6. and 9. marked with a dot, as on the bauble; Save needs scrolling in a low window; heavy glowing designs save slowly on A3.
