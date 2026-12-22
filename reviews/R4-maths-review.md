# R4: the maths review (steps 1 to 3, 2026-12-22)

Research only: nothing in the app was changed and nothing was timed (another session was building on this computer). Steps 1 to 3 of the
brief in `ROADMAP.md`, "R4". Still to do: the owner fetches the papers in section 5, then the best few finds are tried in small timed scripts.

## In short
- **Three most promising:** never-repeating tilings that never run out (W1), a push that cannot fold (W2), and disc arrangements worked out
  on the spot, which is what phase 21's slider needs (W3).
- **Most of our maths is fine as it is** (section 4). The search found little that is faster; it found several things that are truer.
- **Try first, in small timed scripts:** W1, W2, W3, then W4 (Fit my shape), which is the least certain.

How closely a source was read: **read** = the parts that matter, by the reviewer (Opus) at the source; **skimmed** = by a search helper, or only partly;
**abstract only**; **not opened**. "Ours" = our own reasoning, not from a paper. "Counted" = a small script of ours checked it; no speed was measured.
Sizes: S = up to a day's session, M = one phase, L = several.

## 1. Our own list: the maths the app does

Times are copied from `CODE-NOTES.md`, `reviews/R2-speed-review.md` and the batch plans, from this computer unless it says otherwise.
"To time later" means that no number was found in the notes. "Counted" means a small script outside the app ran our own functions
(`field`, `spectrePatch` and so on) and counted; those are facts about the result, not timings.

| # | The maths | What it does now | Where | Time | What is weak |
|---|---|---|---|---|---|
| 1 | **Push** | A long drag is cut into short steps, each at most half the brush radius. Each step adds up a smooth bump `(1-(d/R)^2)^2` for every copy of the grab; each cell takes the owner of the place it came from | `field`, `push`, 10 | drag p95 13-15 ms painted, p4g 19 (without a graphics card, Old painting); 3-9 ms of script normally | **The comment "each too small to fold the tile over itself" is only true for one bump.** Near mirrors and turning points several bumps add up. See 1a |
| 2 | **Strokes follow a push** | Every short step is undone exactly by Newton's method at half-cell points, blended in between | `forwardOf`, `artPushed`, `moveArt`, 08b | let go, p6, 200 strokes: 225 to 167 ms; 1,000 strokes about 340 ms | Where a step folds there is no single answer, so Newton's method can land on the wrong side. Points are added and thinned again at every push, so small losses build up |
| 3 | **Keeping a tile in one piece** | After the change, find every separate part (flood fill) and hand the small ones to a neighbour, up to 40 rounds; a brush step is halved until it is legal | `components`, `tidy`, 03; `paint`, 10 | was most of Grow and Carve's time at Fine before the flat-array version; now to time later | Repairs afterwards instead of never breaking; a push that cannot be repaired is undone whole |
| 4 | **Smooth step** | Each cell joins the tile that holds most of a soft circle round it (about 40 cells) | `soften`, 11 | p6 16-23 ms | Nothing keeps the tile's size or its thin necks; if it tears, the whole step is refused |
| 5 | **Outline** | Walk the cell edges into loops; find the corners where three or more tiles meet | `outline`, 06 | kept when no cell changed; a fresh one: to time later | Fine |
| 6 | **Smooth edges** | Points between corners are averaged 1-2-1, 0 to 40 times | `outline`, 06 | to time later | Bumps shrink; at high settings nothing checks that a thin neck does not cross itself |
| 7 | **Curves** | Schneider's 1990 method: fit, move the points along, fit again, split at the worst point; up to five closer tries | `bezFit`, `curveTrace`, 11c | to time later | Partly by feel (limits of a third and three times the length); up to 24 points a side |
| 8 | **Crossing test** | Every piece of an outline against every other (box test first); copies against copies through a small grid of boxes | `selfCrosses`, `copiesCross`, 11c | to time later | `selfCrosses` grows with the square of the length, though the grid already exists next to it |
| 9 | **Fit my shape** | 160 random places plus 8 x 60 small improvements on a coarse grid, then grow the best few | `fitFind`, `grow`, 13b, 12 | about half a second for all kinds | Luck of the draw: a good fit can be missed. The distance map is approximate (steps of 1 and 1.41) |
| 10 | **Matching edges, turning points, mirrors** | Fixed points and fixed lines of each move, straight from its numbers | `tileSides`, `symmetryMarks`, 11b | once per shape: to time later | Exact. Fine |
| 11 | **Symmetry look-up** | One table per repeat: place to base cell and copy | `setup`, `owner`, 03 | 20,000 look-ups in 2.25-2.65 ms (about a tenth of a millionth of a second each) | Fine |
| 12 | **Colouring neighbours** | A colour from the kind of copy and which repeat it is in, planned by hand per kind | `colour`, 07; `paint4`, 01 and 02 | tiny | Planned for the starting shape. Nothing checks that a pushed tile does not come to touch a copy of its own colour |
| 13 | **Art follows a new outline** | Each new edge corner is matched to the nearest old one; the movement is spread inward by 250 rounds of averaging | `tileWarps`, `relax`, 09 | inside the 16-23 ms of a p6 smooth step | "Nearest" can jump on a big change; the 250 is fixed; nothing prevents a fold |
| 14 | **Trimming strokes to tiles** | Which copies a stroke touches, by marking the units it covers | `moveArt` (`reachAll`), 08b | in the numbers of row 2 | Fine since batch C |
| 15 | **Glow** | Blurred passes on a canvas | `glowPass`, 08b | about 30 ms a stroke without a graphics card (before batch D) | Slow only there |
| 16 | **Fill** | Flood fill of the drawn picture, grown by two pixels, traced and thinned | `fillAt`, `traceRegion`, 08b | p6m 0.4 s at 270 strokes before batch C; now a window first: to time later | Leaks through small gaps in a line |
| 17 | **Spiral and ball** | One formula each (logarithm, and the ball's own angle-keeping map) with its exact slope | `spW`, 07b | shader 0.3 ms, atlas 21 ms, upload 10 ms | Fine. Coarse near a centre by nature |
| 18 | **Disc** | Fold a point into one triangle by mirrors (at most 64 rounds), then a short power series of 5 to 11 numbers | `spdFold`, `spdF`, 07a | not listed apart from the ball's: to time later | The numbers were solved beforehand for four arrangements only. Phase 21 wants many |
| 19 | **Never-repeating patches** | One patch per tiling, built once: spectre and hat 4 rounds, Penrose 8, Ammann-Beenker radius 56, bee 19 | 21 to 26, `makeModel` 27a | zoomed right out: 36-77 ms a frame (before the sliding picture of batch B) | **The patch runs out**, and not only the spectre's. See 1b. Every tile is looked at in every frame |
| 20 | **Bending doodles there** | Mean value coordinates (Floater), undone by 12 rounds of correction | `shift`, `unbend`, 27b | Undo with 24 doodles 46 ms | Fine |
| 21 | **Photos in tiles** | Placed whole; they do not bend | 08k | paint drag p95 1.7-6.6 ms with three photos | Bending is planned (phase 12 version B) and builds on row 13 |
| 22 | **Print kit: inset** | Each corner moves along the middle of its two edge directions, at most three times the distance | `insetLoop`, 32b | to time later | Sharp or narrow parts can cross themselves |
| 23 | **Print kit: laying out** | Spread the pattern apart from its middle; if tiles still overlap, rows by box | `kitLayout`, `kitPack`, 32b | to time later | Rows hold about half as many |
| 24 | **3D files** | Tile STL: a picture of the tile, up to 300 across, four triangles per dot plus walls. Kit: ear clipping of the true outline | `mesh`, 15; `kitEars`, `kitSolid`, 32b | to time later | The tile STL has stair-stepped edges and far more triangles than it needs, though the kit already does it properly |

### 1a. Counted: a push step can fold near mirrors and turning points
One bump has a steepest slope of 0.77 at the full half-radius step; under 1 is safe. With our own `field()` on the square kinds (N = 64, 150
random grabs each, a full half-radius step):

| Kind | Steepest slope found | Steps that fold, brush radius 20 | Same, radius 40 |
|---|---|---|---|
| p1 | 0.77 | 0 of 150 | 0 of 150 |
| pg | 1.14 | 0 of 150 | 0 of 150 |
| p2, p4, pgg | 1.54 | 5 to 11 of 150 | 21 to 41 of 150 |
| pm, cm, pmg | 1.5 to 1.9 | 26 to 38 of 150 | 68 to 87 of 150 |
| cmm, p4g, pmm, p4m | 2.1 to 3.1 | 25 to 61 of 150 | 68 to 104 of 150 |

Honest limits: a real step is between a quarter and a half of the radius, so real pushes fold less often than this; the largest brush has a
radius of 21.6 grid units, so radius 40 at N = 64 stands for a large brush at a coarser Detail. "Folds" means that somewhere the map turns
over. How often that ends in a torn tile, a refused push or bent paint was not measured: `tidy` hides most of it.
pmm and p4m are locked with one tile, so there it matters for pairs only.

### 1b. Counted: how far each never-repeating patch reaches
At the smallest zoom (6) on a 1600 x 1000 window the corner of the screen lies this far from the middle. "Reach" is the largest circle round
the opening view that is full of tiles (to within a few units).

| Tiling | Tiles | Reach | Corner of the screen at zoom 6 | Full? |
|---|---|---|---|---|
| Spectre | 4,401 | 40 | 157 | no: empty even at the sides (133) |
| Hat | 7,921 | 142 | 157 | corners just empty |
| Penrose rhombs | 7,920 | 48 | 66 | corners empty |
| Ammann-Beenker | 11,656 | 60 | 71 | corners empty |
| Ammann A2 (bee) | 6,765 | 76 to 96 | 157 | empty at the sides (133) |

Kite and dart was not counted. Panning makes it worse for all of them. One more round of the spectre gives 34,649 tiles and still reaches only
about 100 (132 from the best spot in the patch); two more give 272,791 tiles and 262. So building a bigger patch is the wrong way.

## 2. Worth doing

| # | What | Replaces | What we gain | Size |
|---|---|---|---|---|
| **W1** | **Endless never-repeating tilings** | the one fixed patch (row 19) | no more edge, however far you zoom or pan; only tiles near the screen are looked at | M |
| **W2** | **A push that cannot fold** | the fixed half-radius step (rows 1, 2) | truer pushes near mirrors and turning points; paint and edge should agree better | S |
| **W3** | **Disc numbers worked out on the spot** | four stored lists of numbers (row 18) | a "how many meet" slider with many stops (phase 21a) | S |
| **W4** | **Fit my shape by solving instead of guessing** | the random search (row 9), at least as its starting point | the best fit of each kind, not a lucky one. Trial first | M-L |
| **W5** | **A true inset, then tiles shrunk where they lie** | corner moving (row 22) and rows by box (row 23) | no crossed tips; perhaps about twice as many tiles a sheet when the gap is small | M |
| **W6** | **Tile STL from the true outline** | the dot picture (row 24) | clean edges, far smaller files; the kit's code already does it | S |
| **W7** | **Hat proportions by formula** | walking through 7,921 tiles at every change | one small sum per tile; also needed if W1 is to work for the hat | S |

### W1. Endless never-repeating tilings
- **How.** The tiles come in groups, the groups in bigger groups, and so on. Keep the top group, give every group a circle that holds it, and skip
  each group whose circle misses the screen. When the screen reaches past the top group, invent the next bigger one. Each kind of group may only
  sit in certain bigger ones; the rule tables we already have say which.
- **Counted.** With our own spectre rules at 12 levels, eight windows at random places 100,000 to 500,000 units from the start had **no empty spot**. The 266 x 166 view
  (zoom 6) needs about 5,670 tiles and looks at about 8,100 places; a 62 x 38 view needs 355 and 900. Today's patch has 4,401 tiles and
  looks at them all in every frame.
- **Still to solve.** Which bigger group to invent: always taking the same place can leave a border that never fills, so choose by a stored seed.
  The outermost zoom will really draw about 5,700 tiles, so drawing time there must be measured. The opening view should stay as it is today.
- **Sources.** Simon Tatham, "Two algorithms for randomly generating aperiodic tilings" (2023), https://www.chiark.greenend.org.uk/~sgtatham/quasiblog/aperiodic-tilings/
  (**read**: the part on inventing levels when needed and the comparison), and "Combinatorial coordinates for the aperiodic Spectre tiling" (2023),
  https://www.chiark.greenend.org.uk/~sgtatham/quasiblog/aperiodic-spectre/ (**read**: method, exact coordinates, colouring). His own way steps from tile to tile by
  labels; the walk with circles is ours, simpler because we have the group positions already. His puzzle code is said to be MIT (not checked).
- **Extra from the second article:** a rule that colours hat and spectre with four colours so that no two touching tiles match: the odd tiles get one colour,
  and the rest behave like hexagons, which need three. A nice colour choice for later (S).
- **Ammann-Beenker** needs no groups: which grid points can lie on the screen follows directly from its formula (ours; the algebra was checked by hand, not run).

### W2. A push that cannot fold
- **How.** Keep the brush as it is. Before each short step, work out how steep the added-up bumps get, and cut the step smaller until the slope is
  safely under 1 (say 0.8). Away from mirrors nothing changes; at the worst places found (slope 3.05) it takes about four times as many steps.
- **Why it works.** A map whose movement has a slope under 1 everywhere cannot turn over, and can always be undone.
- **Source.** Gain and Dodgson, "Preventing Self-Intersection under Free-Form Deformation", IEEE TVCG 7(4), 2001,
  https://people.cs.uct.ac.za/~Jgain/wp-content/papercite-data/pdf/gain2001.pdf (**read** in part: the theorem and the idea of joining many small safe moves). Its test is for another
  kind of deformation; the slope rule for our brush is ours, and agrees with the count in 1a.
- **Honest limits.** It does not promise a tile in one piece: cells are whole, so `tidy` stays. Pushes near mirrors will feel a little different and
  seeded checks will need re-recording. More steps cost time where p4g is already the slowest.
- **The bigger alternative:** von Funck, Theisel and Seidel, "Vector Field Based Shape Deformations", 2006,
  https://people.engr.tamu.edu/schaefer/teaching/689_Fall2006/vfsd.pdf (**read** in part): the brush becomes a flow that cannot cross itself and keeps areas. A different feel; only if W2 is not enough.

### W3. Disc numbers worked out on the spot
- **How.** The stored numbers come from one small fitting problem: make the curved side of the triangle land on a straight line. The same fit in ordinary
  numbers, with each unknown scaled to its size at the far corner, is accurate enough to run in the page.
- **Counted.** Worst error along that side, for 14 arrangements whose corners are whole multiples of the flat ones: 12 terms give 2e-10 or better, 20 terms
  6e-15 or better. Tried: (8,2,4), (12,2,4), (16,2,4), (24,2,4), (4,4,4), (4,6,4), (4,2,8), (8,4,4), (12,2,3), (18,2,3), (24,2,3), (6,4,3), (6,2,6), (6,2,9).
- **Where it stops.** When the corner at B or C is not a whole multiple, as in (6,3,3), 20 terms still leave an error of 7e-5. At the middle, (5,2,4) and (7,2,3) fit well, but
  going round the middle then only closes for designs that really turn there. So: whole multiples for every design, others only after a check.
- **Flowing between arrangements (21b)** still needs an idea: the stops are exact, the steps in between are not whole. Blending the numbers of two stops is untested.
- **Cross-check.** A known closed formula (Schwarz's triangle function, https://en.wikipedia.org/wiki/Schwarz_triangle_function, **skimmed**) gave the same first four numbers as
  ours to between 6e-11 and 3e-6. The formula itself loses accuracy with more terms, so the small fit is the better way.

### W4. Fit my shape by solving
- **How.** For a fixed kind of repeat, every tile outline of n points is a mix of a few basic outlines. The best mix for a given shape can be solved for directly;
  Nagata and Imahori bring the last step down to a 2 x 2 problem. Only where the corners go along the outline must still be tried out.
- **Source.** Nagata and Imahori, "An Efficient Algorithm for the Escherization Problem in the Polygon Representation", arXiv 1912.09605 (2019; Algorithmica 2020),
  https://arxiv.org/abs/1912.09605 (**read**: method, timings, results). Code: https://github.com/nagata-yuichi/EscherTiling, C++, **MIT** (licence file seen). Nothing copied.
- **Their times** (C++): every corner placing in nine general kinds, 0.55 s for 60 points, 9 s for 120. Ours takes about half a second for all kinds, so the
  gain is a better answer, **not speed**.
- **Honest limits.** The solved outline can cross itself and must then be thrown away; it must be put back on our cells; their kinds must be matched to ours;
  only one tile. Compare by our own "alike" score on ten shapes before building anything.

### W5. A true inset, then tiles shrunk where they lie
- **Inset.** Chen and McMains, "Polygon Offsetting by Computing Winding Numbers", 2005, https://mcmains.me.berkeley.edu/pubs/DAC05OffsetPolygon.pdf (**read**: the method). Move every edge
  inward; join them with an arc at inward corners and a straight piece at outward ones; keep only the parts that the new line goes round a positive number of times. Handles tips that
  vanish and necks that split.
- **Laying out (ours).** If every tile is shrunk by half the gap in its own place in the pattern, any two are at least a gap apart, whatever their shape.
  So interlocking tiles need no rows. **The catch:** the pieces come out smaller by half the gap all round, so this suits a small clearance
  (the kit shrinks by one already), not a wide gap. For wide gaps the rows stay.
- Ready code if we would rather not write it: Clipper2, https://github.com/AngusJohnson/Clipper2, Boost licence (**skimmed**); ask the owner first.

### W6. Tile STL from the true outline
No paper needed: `kitSolid` in 32b already turns an outline with holes into a clean solid. Use it in `mesh` (15) too. The cookie cutter's wall is a band
round the outline, so it wants the inset of W5 first. (For comparison: mapbox earcut, https://github.com/mapbox/earcut, ISC licence, **skimmed**; not needed.)

### W7. Hat proportions by formula
Every hat's place is `a` times one fixed vector plus `b` times another. **Counted** on all 7,921 hats: the same places as our corner-to-corner walk to 3e-13. Walk once, keep two
vectors per tile. The same idea is used in R. Reusser, "Rendering the Aperiodic Monotile", https://rreusser.github.io/notebooks/aperiodic-monotile/ (**skimmed**, no licence stated).

## 3. Maybe

| # | What | For | Why not yet | Size |
|---|---|---|---|---|
| M1 | **Check that touching copies differ in colour**, and if not, look for a repeating colouring with up to four colours from the real list of neighbours (ours) | row 12 | Count first how often pushed designs clash. Four colours are not always enough when a colouring must repeat | S-M |
| M2 | **"Simple point" test**: a cell may change hands only if a look at its eight neighbours says that both tiles stay whole. Topology-preserving ICTM, Deng and others 2025, https://arxiv.org/abs/2503.17792 (**read** in part, two regions only); several regions: Dupas, Damiand, Lachaud 2009, free at https://hal.science/hal-00413691 (**not opened**) | rows 3, 4 | One cell changes in every copy at once, so places near turning points need care; each grid needs its own table. After W2 it may not be needed | M |
| M3 | **Smoothing that does not shrink**: follow each averaging round with a slightly stronger one backwards (for our 1-2-1 about -0.526). Taubin, "A Signal Processing Approach to Fair Surface Design", 1995, https://faculty.cc.gatech.edu/~jarek/graphics/papers/09FairingTaubin.pdf (**read**) | row 6 | Changes how saved designs look, so only as a new choice. Does not stop crossings | S |
| M4 | **Averaging rounds with a better factor** (row 13). For a tile n cells across, about 2/(1+sin(pi/n)) instead of 1.7 (standard theory; the arithmetic was checked) | row 13 | At 64 across only about 3% of the slowest error is left today; at 126 across about 41%. So only very wide tiles gain. Changes paint slightly | S |
| M5 | **Bending photos**: moving least squares, Schaefer, McPhail, Warren 2006, https://people.engr.tamu.edu/schaefer/research/mls.pdf (**read** in part). A short formula per point, nothing to solve | row 21 | For phase 12 version B. It can fold ("ghosts"), and it does not know the tile's edge. The bend we already have for strokes may do | M |
| M6 | **Fitting two shapes at once**, Nagata and Imahori 2024, free at https://tokushima-u.repo.nii.ac.jp/record/2000074/files/acmtg_43_2_18.pdf (**read** in part); code MIT by its GitHub page | two tiles | Theirs takes from about 12 minutes to more than two hours on one processor core | L |
| M7 | **Curves by area and balance point**: Raph Levien 2021, https://raphlinus.github.io/curves/2021/03/11/bezier-fitting.html (**read**); code kurbo, Apache-2.0 or MIT (**skimmed**) | row 7 | Finds the best curve where ours may stop at the second best, but he warns that the points can jump. Only if traced curves look poor | M |
| M8 | **Exact distance map**, Felzenszwalb and Huttenlocher 2012, https://cs.brown.edu/people/pfelzens/papers/dt-final.pdf (**read** in part) | row 9 | Easy and exact, but probably invisible in the result. Drop if W4 is built | S |
| M9 | **Glow by shrinking and enlarging**, Bjorge 2015 (**skimmed**), https://community.arm.com/cfs-file/__key/communityserver-blogs-components-weblogfiles/00-00-00-20-66/siggraph2015_2D00_mmg_2D00_marius_2D00_notes.pdf | row 15 | Made for graphics cards, while ours is slow only without one | M |
| M10 | **Fill that closes gaps**, Fourey, Tschumperle, Revoy 2018, https://gmic.eu/publications/vmv18.pdf (**skimmed**) | row 16 | Only if leaking fills bother anyone | M |

## 4. Not for us, and what is fine as it is
**What we have is fine:** symmetry look-up (a table is as simple and fast as it gets; one search, nothing better found), turning points and mirrors, spiral and
ball, stroke trimming, bending doodles, the outline walk, the smooth step (with one tile its area cannot change anyway), and drawing the disc.
**Crossing test:** a clever sweep is not worth its special cases at up to 1,000 points. If it ever shows in a timing, let `selfCrosses` use the box grid that `copiesCross` has.

**Not for us:**
- Bigger patches of the never-repeating tilings: 272,791 tiles for two more rounds of the spectre (section 1b).
- Tatham's finite-state machines for tilings (arXiv 2512.16595, skimmed): more machinery than the walk in W1.
- Hat and spectre as slices of a higher space (Baake, Gaehler, Sadun, arXiv 2305.05639, skimmed): the slicing windows have fractal edges.
- Lightning and AAA solvers for the disc (Trefethen, arXiv 1911.03696, abstract only): our triangles do not need them.
- Auction dynamics (Jacobs, Merkurjev, Esedoglu 2018, skimmed): keeps areas in smoothing, but not pieces whole.
- General nesting programs such as SVGnest (MIT, readme only): for unrelated parts; ours already fit together.
- Straight skeletons for the inset: much harder than W5 for the same result.
- Theory of perfect colourings (Frettloeh, arXiv 0807.4630, abstract only): asks another question than "do neighbours differ".

## 5. Wish list for the owner
Papers with no free copy found. Save them in `D:\html tools\monotile_process_archive\papers\`. **None is needed to start:** W1 to W7 rest on sources that are already open.
Titles, years and DOIs were checked in the Crossref register, except where noted.

| # | Paper | Link | What we hope it holds | Matters |
|---|---|---|---|---|
| 1 | Nagata, Imahori, "Escherization with Large Deformations Based on As-Rigid-As-Possible Shape Modeling", 2021 | https://doi.org/10.1145/3487017 | the better version of W4: bends the shape naturally, so animals keep their look | High if W4 goes ahead |
| 2 | de Goes, James, "Regularized Kelvinlets: Sculpting Brushes Based on Fundamental Solutions of Elasticity", 2017 | https://doi.org/10.1145/3072959.3073595 | brush formulas (grab, twist, pinch) that behave like soft rubber, and when they do not fold. May open for free in a normal browser; it refused our tool | Medium |
| 3 | Schneider, Hormann, Floater, "Bijective Composite Mean Value Mappings", 2013 | https://doi.org/10.1111/cgf.12180 | bending the inside of a tile with a promise of no folds: strokes and photos | Medium, for phase 12 version B |
| 4 | Chen, Lu, Chen, Ruchala, Olivera, "A simple fixed-point approach to invert a deformation field", Medical Physics, 2007 (issue of 2008) | https://doi.org/10.1118/1.2816107 | a simpler way back for strokes, with the exact condition for when it works | Medium to low |
| 5 | Saalfeld, "Topologically Consistent Line Simplification with the Douglas-Peucker Algorithm", 1999 | https://doi.org/10.1559/152304099782424901 | a quick test that thinning an edge never makes it cross a neighbour | Low |
| 6 | Koizumi, Sugihara, "Maximum Eigenvalue Problem for Escherization", 2011 | https://doi.org/10.1007/s00373-011-1022-5 | the origin of W4, for a correct credit; the method is retold in the open paper | Low |
| 7 | Imahori, Kawade, Yamakata, "Escher-like Tilings with Weights", 2016 | https://doi.org/10.1007/978-3-319-48532-4_12 | letting the important parts of a shape (a face) count for more | Low |

Seven, not ten: the others wanted turned out to be free.

## 6. Which to try first, and what was not checked
**Trials, in this order** (small scripts, timed when nobody else is building): **W2** (count folds and time a push on p4g and cmm pairs, before and after), **W1** (time a frame
at zoom 6 and 26 against today), **W3** (time the fit; look at three new arrangements), **W4** (ten shapes, our "alike" score against theirs). W6 and W7 need no trial.

**A question of credit for the owner.** Our spectre file (21) lists the rules in the same order and form as Craig Kaplan's `spectre.js`
(https://cs.uwaterloo.ca/~csk/spectre/spectre.js), which carries no licence line; the source package on his page is BSD-3 according to `reviews/18-explore-literature.md`. The rules themselves are
in the paper we credit. If parts of our file did come from that code, the BSD-3 notice should go with it.

**Not checked**
- **No speed at all.** Every gain in speed above is a guess until timed. To time later: rows 3, 5, 6, 7, 8, 10, 16, 18, 22, 23 and 24, and drag frames on pairs near mirrors.
- How often a folding step leads to something a person can see. Folds were counted on square kinds only, not on triangles, fine grids or strips.
- Whether pushed designs really get touching copies of one colour (M1).
- W1 for hat, Penrose, kite and dart and the bee: only the spectre was walked. Kite and dart was left out of the reach table too.
- Not searched well: harmonic and biharmonic weights, faster Poisson solvers, repeated thinning of strokes, tiles packed with a wide gap, smoothing the disc's rim.
- Left to their own sessions: Magic Eye pictures and the bauble kit.
- Sources marked "skimmed" were read by helpers through a page reader: check a formula at the source before building on it.
