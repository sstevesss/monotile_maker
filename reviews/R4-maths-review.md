# R4: the maths review (steps 1 to 3, 2026-12-22; second round the same day, after the owner fetched the papers)

Research only: nothing in the app was changed and nothing was timed (another session was building on this computer). Steps 1 to 3 of the
brief in `ROADMAP.md`, "R4". Still to do: the best few finds are tried in small timed scripts.

## In short
- **Three most promising now:** a push that cannot fold, perhaps with a rubber-like brush (W2); never-repeating tilings that never run out (W1);
  Fit my shape by solving, then bending the drawing gently into place (W4, raised by the new papers).
- **The disc numbers (W3)** are as good as before. They need the least testing, so they can simply be picked up in phase 21.
- **Most of our maths is fine as it is** (section 4). The search found little that is faster; it found several things that are truer.
- **Try first:** one small page where the owner drags three kinds of push side by side (section 7). Then W1, W4 and W3.
- **Second round:** seven papers read; what each gives us is in section 5, and which suit the "Neandertal method" is in section 6.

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
| **W2** | **A push that cannot fold**, and perhaps a rubber-like brush | the fixed half-radius step (rows 1, 2) | truer pushes near mirrors and turning points; paint follows by the same formula run backwards; with rubber, paint is no longer squashed | S for no-fold, M with rubber |
| **W3** | **Disc numbers worked out on the spot** | four stored lists of numbers (row 18) | a "how many meet" slider with many stops (phase 21a) | S |
| **W4** | **Fit my shape by solving instead of guessing**, then bending the best few | the random search (row 9), at least as its starting point | the best fit of each kind, not a lucky one, and limbs that bend instead of getting fat or thin. Trial first | M-L |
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

### W2. A push that cannot fold, and a rubber-like brush
Two separate choices: **how a step is carried out** (one jump, or small parts) and **the shape of the brush** (today's bump, or rubber).

**Carrying out a step without folding.** Two ways, both keep today's brush:
- **Cut the step.** Work out how steep the added-up bumps get and cut the step until the slope is safely under 1 (say 0.8). Away from mirrors nothing
  changes; at the steepest place found (3.06) it takes about four parts. One look at the brush per part and dot.
- **Flow.** Let each dot drift along the brush's arrows instead of jumping. A true drift can never fold, and running it backwards takes every dot home. So
  **one formula serves both the cells (backwards) and the paint (forwards)**, and today's hunt for the way back (`forwardOf`) is not needed. The usual careful way of drifting takes four looks per part.

**The brushes.** Rubber = de Goes and James, "Regularized Kelvinlets", 2017 (**read**). It is how a sheet of soft rubber moves when pulled at one spot, as one short
formula. Set to "cannot be squeezed", the material keeps its area everywhere.

**Counted** with our own symmetry code: square kinds, N = 64, a full half-radius step, rubber set to the same apparent size. "Area" is how much a small patch of paint shrinks or grows; 1 is unchanged, below 0 is folded over.

| Kind, brush radius | Brush | Steepest slope | One jump: folds, area | Drift in 2 parts: folds, area |
|---|---|---|---|---|
| p1, 20 | today | 0.77 | 0 of 60, 0.23 to 1.77 | 0 of 15, 0.47 to 2.11 |
| p1, 20 | rubber | 1.06 | 0 of 60, 0.77 to 1.47 | 0 of 15, 1.00 to 1.00 |
| pm, 20 | today | 1.54 | 17 of 60, -0.53 to 3.10 | 0 of 15, 0.23 to 4.36 |
| pm, 20 | rubber | 2.09 | 0 of 60, 0.20 to 2.76 | 0 of 15, 1.00 to 1.00 |
| p4g, 20 | today | 2.05 | 12 of 60, -0.54 to 3.39 | 0 of 15, 0.05 to 4.33 |
| p4g, 20 | rubber | 2.75 | 4 of 60, -0.59 to 8.51 | 0 of 15, 1.00 to 1.00 |
| cmm, 40 | today | 3.06 | 91 of 150, -2.14 to 5.03 | 0 of 150, 0.05 to 20.19 |
| cmm, 40 | rubber | 2.06 | 7 of 40, -2.18 to 3.44 | 0 of 15, 1.00 to 1.00 |

What this says:
- **Near mirrors the copies add up for every brush.** Rubber alone is no cure: in one jump it folds too, though less often. The small parts are the cure.
- **No-fold does not mean no squash.** With today's brush, drifting near a mirror still squeezes paint to a twentieth of its area, or stretches it twenty times. Rubber
  keeps it, because copies that each keep area still keep it when added up. This is the real reason to try rubber.
- **The grabbed point can outrun the pointer.** Close to a mirror two copies push the same way, so it moves up to twice as far as asked, with every brush. The paper's remedy
  is a tiny sum per step (two unknowns) that makes the held point land where asked. Straight at a mirror that is impossible, so the sum needs a limit.
- **How many parts.** There-and-back error for today's brush, in grid units: at radius 20 on p4g and cmm 0.04 with 2 parts and 0.001 with 4; at radius 40 on cmm and p4m 2 to 3 with
  2 parts, 0.06 to 0.09 with 4, 0.003 with 8. So the number of parts must follow the slope. One part is not enough: it still folded in 13 of 150 on p4m.

**What it costs.**
- Drifting in 2 parts means 8 looks per dot where today has 1. Cutting the step means 1 to 4. Not timed.
- Rubber never quite stops: far away it is tiny, not nothing. So every cell must ask every copy in the neighbouring repeats: 144 copies on p4g (one repeat each way), 49 on p1 (three each way), where today's brush asks
  only the few in reach. With too few, neighbouring repeats disagree a little at the seam (0.1% of the push on p1 with three each way). As the movement repeats, it could be worked out once on half cells and
  blended, as `artPushed` already does.
- Use the paper's fastest-fading mix of three sizes: the plain flat formula grows without end, and the mix of two fades too slowly to add up over an endless pattern (that last point is ours).

**With whole cells.** Cells still only look up where they came from, so gaps stay impossible with any brush. But no brush promises a tile in one piece: `tidy` stays. With one tile the
tile's area never changes anyway; rubber's gain there is for the paint. **With two tiles it also stops one from eating the other** (up to rounding to whole cells). That may be unwanted when the user means to make one bigger, so today's brush should stay as a choice.

**Advice.** Build no-fold whichever brush wins. Try rubber on the trial page (section 7) and let the owner's hand decide.

**A home-made third brush was tried and dropped:** today's bump changed so that it keeps area and stops dead at the radius. Its slope is 2.9 even without mirrors, and up to 5.7 with them.

**Other sources.** Gain and Dodgson, "Preventing Self-Intersection under Free-Form Deformation", 2001, https://people.cs.uct.ac.za/~Jgain/wp-content/papercite-data/pdf/gain2001.pdf (**read** in part: many small safe moves). Von Funck, Theisel and Seidel,
"Vector Field Based Shape Deformations", 2006, https://people.engr.tamu.edu/schaefer/teaching/689_Fall2006/vfsd.pdf (**read** in part): the drifting idea, with an area-keeping brush; de Goes and James drift in the same way.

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

### W4. Fit my shape by solving, then bending
- **The idea** (Koizumi and Sugihara 2011, **read**): for a fixed kind of repeat, all tile outlines of n points form one flat "space of tileable shapes". The best tile is the shadow of the wanted shape
  on that space: one multiplication with a table that belongs to the kind.
- **Doing it fast** (Nagata and Imahori, arXiv 1912.09605, https://arxiv.org/abs/1912.09605, **read**): try every placing of the corners along the outline. C++: 0.55 s for nine general kinds with 60 points, 9 s with 120. Ours takes about
  half a second for all kinds, so the gain of this part is a better answer, **not speed**.
- **Bending instead of squashing** (Nagata and Imahori 2021, **read**). The plain fit makes limbs fat, thin or ragged. Here the shape is filled with small triangles that each want to keep their form but may turn, so a tail can swing while its tip
  stays sharp. For each placing: solve, turn the triangles, solve again, three times. In their questionnaire (13 people), results that also looked at the inside of the shape won for all six animals; the turning version won for four of them.
- **Their times** for the bending version: 58 to 405 s, with 88 to 144 points and 50,000 placings. Far too slow to do live. But that is about a thousandth of a second a placing at 88 points (45 s for 50,000, from their table).
- **So for us:** find good placings with the quick fit, then bend only the best 20 or so. Their own examples do this too: a tile picked by eye is improved at the same placing. The risk: placings that need a big bend score badly in the quick round and are missed,
  which is what they saw. Comparing the direction of the edges instead of the places of the points makes a better quick round.
- **With whole cells.** The solved outline must be put back on our cells, so details smaller than a cell are lost; then the present grow and tidy steps finish it. A solved outline can cross itself and is then thrown away.
- **Marking what matters** (a face): the method already gives each point a weight, so the paper we could not find is not needed for this.
- **Costs.** A small equation solver, filling a shape with triangles, and matching their nine kinds to ours. Code: https://github.com/nagata-yuichi/EscherTiling, **MIT** (licence file seen). Nothing copied.
- **Two tiles:** see M6. **Trial:** ten shapes, scored by our own "alike" measure and by eye, before building anything.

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
| M5 | **Bending photos** (phase 12 version B). After a **push**: keep a coarse mesh on the photo and send its corners through the same push formula as the paint. After **Smooth or Fit**: the many-small-steps mean value map of Schneider, Hormann and Floater 2013 (**read**), asked only at the mesh corners. Moving least squares (Schaefer and others 2006, https://people.engr.tamu.edu/schaefer/research/mls.pdf, **read** in part) falls back to third choice: it can fold and does not know the tile's edge | row 21, later row 13 | Belongs to phase 12B. See sections 5 and 6 | M |
| M6 | **Fitting two shapes at once**, Nagata and Imahori 2024 (**read**, except the last appendix), free at https://tokushima-u.repo.nii.ac.jp/record/2000074/files/acmtg_43_2_18.pdf; code MIT by its GitHub page | our two-tile families | **It does suit them:** it cuts one repeating tile in two along a free line, which covers every pattern in which both tiles have one way of sitting and occur equally often. Matching to our kinds was not worked out. Slow: 24 minutes to 2.7 hours on one core (4 to 29 minutes on many). The special case in which the two only touch each other (Escher's angels and devils) picks its placings in 8 s and needs shapes that suit each other. After W4, and perhaps that case first | L |
| M7 | **Curves by area and balance point**: Raph Levien 2021, https://raphlinus.github.io/curves/2021/03/11/bezier-fitting.html (**read**); code kurbo, Apache-2.0 or MIT (**skimmed**) | row 7 | Finds the best curve where ours may stop at the second best, but he warns that the points can jump. Only if traced curves look poor | M |
| M8 | **Exact distance map**, Felzenszwalb and Huttenlocher 2012, https://cs.brown.edu/people/pfelzens/papers/dt-final.pdf (**read** in part) | row 9 | Easy and exact, but probably invisible in the result. Drop if W4 is built | S |
| M9 | **Glow by shrinking and enlarging**, Bjorge 2015 (**skimmed**), https://community.arm.com/cfs-file/__key/communityserver-blogs-components-weblogfiles/00-00-00-20-66/siggraph2015_2D00_mmg_2D00_marius_2D00_notes.pdf | row 15 | Made for graphics cards, while ours is slow only without one | M |
| M10 | **Fill that closes gaps**, Fourey, Tschumperle, Revoy 2018, https://gmic.eu/publications/vmv18.pdf (**skimmed**) | row 16 | Only if leaking fills bother anyone | M |

| M11 | **Thinning a line without letting it cross a neighbour**, Saalfeld 1999 (**read**): look only at points inside the outer hull of the piece being thinned, and add points back while one is on the wrong side | lines we thin, such as traced fills | Not for "Smooth edges" (row 6): that averages points and does not drop them. Only if thinned lines are ever seen to cross | S |

## 4. Not for us, and what is fine as it is
**What we have is fine:** symmetry look-up (a table is as simple and fast as it gets; one search, nothing better found), turning points and mirrors, spiral and
ball, stroke trimming, bending doodles, the outline walk, the smooth step (with one tile its area cannot change anyway), and drawing the disc.
**Crossing test:** a clever sweep is not worth its special cases at up to 1,000 points. If it ever shows in a timing, let `selfCrosses` use the box grid that `copiesCross` has.

**Not for us:**
- Bigger patches of the never-repeating tilings: 272,791 tiles for two more rounds of the spectre (section 1b).
- Tatham's finite-state machines for tilings (arXiv 2512.16595, skimmed): more machinery than the walk in W1.
- Hat and spectre as slices of a higher space (Baake, Gaehler, Sadun, arXiv 2305.05639, skimmed): the slicing windows have fractal edges.
- Lightning and AAA solvers for the disc (Trefethen, arXiv 1911.03696, abstract only): the triangles we have do not need them. Looked at again for everything else in `R4b-lightning-review-plan.md`.
- Auction dynamics (Jacobs, Merkurjev, Esedoglu 2018, skimmed): keeps areas in smoothing, but not pieces whole.
- General nesting programs such as SVGnest (MIT, readme only): for unrelated parts; ours already fit together.
- Straight skeletons for the inset: much harder than W5 for the same result.
- Theory of perfect colourings (Frettloeh, arXiv 0807.4630, abstract only): asks another question than "do neighbours differ".

## 5. The owner's papers: what each one gives us
The owner found six of the seven, plus a follow-up. They stay outside the repository; nothing here is quoted from them. All seven were **read** from start to end as text, except the last appendix of the two-shape paper; the
pictures and the extra online material were not looked at.

| Paper | Replaces | We gain | It costs | Whole cells | Still advised? |
|---|---|---|---|---|---|
| **de Goes, James 2017**, rubber-like brushes, https://doi.org/10.1145/3072959.3073595 | the bump in `field` (row 1) | paint keeps its area; a softer feel; twist and pinch brushes from the same family | more copies to add up; no sharp edge to the brush | fine: cells look up where they came from | **Yes, as a trial** (W2) |
| **Schneider, Hormann, Floater 2013**, no-fold maps from outline to outline, https://doi.org/10.1111/cgf.12180 | matching and averaging when paint follows Smooth or Fit (row 13); photos | a smooth map that follows the edge exactly, in small steps, halving a step whenever it would fold | every dot weighs every outline corner, in every step. The promise is proved only for tiles without dents; for others they have tests, not a proof. The old and new outline need partner points, and the ones in between must not cross themselves | works on the outline, not on cells | **For photos, yes** (M5). For paint not now |
| **Nagata, Imahori 2021**, bending fit, https://doi.org/10.1145/3487017 | the random search (row 9) | natural-looking tiles from difficult shapes | a solver; seconds to minutes if done in full | outline first, then back onto cells | **Yes, more than before** (W4) |
| **Nagata, Imahori 2024**, two shapes, https://doi.org/10.1145/3638048 | nothing; new | two drawings that tile together | minutes to hours in full | same | **Later** (M6) |
| **Chen and others 2008**, the way back by plain repeating, https://doi.org/10.1118/1.2816107 | Newton's method in `forwardOf` (row 2) | much simpler: look, move, look again. It surely works when the slope is under 1, which is just what W2 arranges | nothing, but only after W2 | about paint only | **Yes, if W2 cuts steps**; not needed if W2 drifts |
| **Koizumi, Sugihara 2011**, https://doi.org/10.1007/s00373-011-1022-5 | nothing by itself | the clearest explanation of W4's core, and the right people to credit | nothing | same as W4 | As the source to credit |
| **Saalfeld 1999**, https://doi.org/10.1559/152304099782424901 | nothing today | a safety test for thinning lines | little | about lines only | **No**, unless a fault shows (M11) |

**Counted for the plain way back**, with today's brush at radius 40 on p4g: with whole steps 799 of 8,640 points never settle; with steps cut in four all settle, in 5 rounds on average and 21 at most. On p1 all settle even with whole steps (8.5 rounds on average).

**Still missing:** Imahori, Kawade, Yamakata, "Escher-like Tilings with Weights", 2016, https://doi.org/10.1007/978-3-319-48532-4_12. **No need to look further:** the 2021 method already has a weight for each point. The two-shape paper names
weights as an earlier extension by the same group, but itself builds mainly on the 2021 paper.

## 6. The "Neandertal method": do the hard sum once, then one smooth formula per dot

**Correction (2026-12-22, after reading the paper's method section):** this heading describes our own disc, not the Neandertal method. That method averages: each dot moves to the middle of
its four neighbours, again and again, until it settles, all dots at once on the graphics card. The table below still holds as "do the hard sum once, then one formula per dot".

| Where | Which paper gives it | How well it fits |
|---|---|---|
| **Push** | Rubber brush | **Very well.** Per short step: one tiny sum (two unknowns), then one formula per copy and dot. Today's bump has this form too; rubber costs more copies but asks for no big solve |
| **Paint following a push** | the drift in the rubber paper; Chen as the plain alternative | **Very well.** The push is already a short list of steps. Run forwards it moves the paint, run backwards it finds the cells. Nothing is fitted afterwards |
| **Paint following Smooth, Fit, Curves** | Schneider | **Only half.** It is a formula and needs no solve, but the list is as long as the outline (hundreds of corners), times the number of steps. What we have (solve once on the cells, then look up) is closer to the method. Keep it; M4 makes it settle better |
| **Bending photos** | after a push the push's own list; after other changes Schneider at mesh corners | **Well.** The hard part is done at a few hundred mesh corners, and drawing the photo is then plain triangles |
| **Fit my shape** | Koizumi for the table per kind; Nagata 2021 for one table per wanted shape | **Well.** One table per kind can be kept for good and one per drawing is made once. Each placing is then a small sum; the bending version repeats it three times |
| **Disc (W3)** | none of these; our own finding | **Very well.** Twelve numbers per arrangement, then one short series per dot |

A warning about photos: many pushes make a long list. Store the bent mesh in the file, not the history of pushes.

## 7. The push trial page (an outline; not built)
**Purpose:** let the owner feel three pushes and let us time them, before the app is touched. One loose page outside the app, size S.

- **Three pushes, one key each:** 1 today's, 2 no-fold (same brush), 3 rubber (no-fold as well). All set to the same apparent size, so that the feel is compared and not the size.
  Number 2 has a small switch: "cut steps" or "drift".
- **The pattern:** our own `field`, symmetry and look-up code, copied from the build, so that the page tells the truth about the app. Kinds to choose: p1 (no mirrors), p2, pm, cmm and p4g, plus a pair of tiles on cmm. Detail 64 and one finer.
- **On the tile:** a fine check pattern, a few brush strokes and a face, as squashing shows best on those. A switch colours the places that are squeezed (blue), stretched (red) or folded (black).
- **Same drag for all three:** the page records a drag. "Play again" runs it with each push, and "Side by side" shows the three results next to each other. A set of ten stored drags, five of them beside mirrors, gives fair timings.
- **Extra switches:** held point stays under the pointer (yes or no); how far rubber may be squeezed (from "not at all" to "freely").
- **Numbers on screen:** time per frame (middle value and the slow 5%), looks per dot, folded places, smallest and largest area change, cells `tidy` had to repair, size of each tile before and after, and how far paint lands from its cell edge.
- **Questions for the owner:** Which feels best far from mirrors? Beside one? Is it nice or annoying that rubber also moves things a little outside the ring? With two tiles: do you miss making one bigger?
- **When it wins:** no-fold must show no black places in the ten drags and keep the slow 5% of frames under 16 ms (p4g is the hard one). Rubber must keep that speed too, and the owner must prefer it by feel.
- **Not in it:** triangle grids, strips, the Spiral view, saving. Those come when one is chosen.

## 8. Which to try first, and what was not checked
**Trials, in this order** (small scripts, timed when nobody else is building): **W2** (the page above), **W1** (time a frame at zoom 6 and 26 against today), **W4** (quick fit, then bend the best 20, on ten shapes; count how often the winner comes from outside the quick
top 20), **W3** (time the fit; look at three new arrangements). W6 and W7 need no trial.

**A question of credit for the owner.** Our spectre file (21) lists the rules in the same order and form as Craig Kaplan's `spectre.js`
(https://cs.uwaterloo.ca/~csk/spectre/spectre.js), which carries no licence line; the source package on his page is BSD-3 according to `reviews/18-explore-literature.md`. The rules themselves are
in the paper we credit. If parts of our file did come from that code, the BSD-3 notice should go with it.

**Not checked**
- **No speed at all.** Every gain in speed above is a guess until timed. To time later: rows 3, 5, 6, 7, 8, 10, 16, 18, 22, 23 and 24, and drag frames on pairs near mirrors.
- The push counts in W2 use only 15 to 150 random grabs, one short step each, on a few square kinds. A long drag, a real tile's edge and the feel of rubber were not tried.
- None of the papers' own programs were run, and their claims about looks are theirs. "About a thousandth of a second a placing" is worked out from their table for C++; the speed in a web page is unknown.
- How often a folding step leads to something a person can see. Folds were counted on square kinds only, not on triangles, fine grids or strips.
- Whether pushed designs really get touching copies of one colour (M1).
- W1 for hat, Penrose, kite and dart and the bee: only the spectre was walked. Kite and dart was left out of the reach table too.
- Not searched well: harmonic and biharmonic weights, faster Poisson solvers, repeated thinning of strokes, tiles packed with a wide gap, smoothing the disc's rim.
- Left to their own sessions: Magic Eye pictures and the bauble kit.
- Sources marked "skimmed" were read by helpers through a page reader: check a formula at the source before building on it.
