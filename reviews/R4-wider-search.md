# R4: the wider search (2026-12-22)

Research only. Nothing in the project was changed, no code was copied, nothing was timed. Add-on to `R4-maths-review.md`; "row 9", "W1", "M3" and so on are its numbers.

**How closely a source was read.** **Read** = the parts that matter, in the source's own text. **Skimmed** = only dipped into, or read through a page reader that
answers questions (check a formula at the source before building on it). **Abstract only.** **Not opened.**
**Gains** are marked: *measured by them*, *counted* (a small throw-away script of ours, no timing), *reasoned*, or *guess*. "Ours" = our own step, not in the source.
Sizes: S = a day, M = a phase, L = several.

## In short
- **Closest to the "Neandertal" lesson:** Penrose tiles from a formula (1), every placement of a drawn shape scored from a few tables (2), and a twist brush that is one exact turn per dot (8).
- **Cheapest:** ask the browser for the pen points it keeps back (4), and join tiles by adding instead of covering (3).
- **For planned phases:** the paper ball has an exact formula whose seams match (6).
- **Much of what we have is already good:** the disc series, bent-view textures, the exact way back for strokes.

---

## A. Top ten, best first

### 1. Penrose tiles straight from a formula, anywhere, with no patch
- **Sources.** Victor Lutfalla, "An effective construction for cut-and-project rhombus tilings with global n-fold rotational symmetry", 2021, https://arxiv.org/abs/2004.10128 (**read** in part: the definitions and the
  two theorems). Background: Helen Au-Yang and Jacques Perk, "Quasicrystals: the impact of N.G. de Bruijn", 2013, https://arxiv.org/abs/1306.6698 (**skimmed**). The idea is de Bruijn's, 1981 (wish list 6).
- **Idea.** Lay five sets of evenly spaced parallel lines over each other. Every crossing of two lines is one tile, and rounding five numbers gives its exact place.
- **For us.** Row 19 and W1: the Penrose rhombs need no groups, no invented bigger groups and no stored patch. Same method for 7, 8, 9 and 12-fold tilings, which would be new never-repeating kinds almost for free.
- **Gain.** *Counted:* a round window of radius 25 edges was filled at the middle, about 1 million and about 7 million edges away. Each time about 3,020 tiles from about 7,400 crossings looked at, and all 1,500 random
  test points were covered exactly once. The work is the same anywhere. Speed on screen: not timed.
- **Whole cells.** Not touched: this is the never-repeating editor, where only side shapes change.
- **Watch.** Which side of a tile is which (for matching curved sides) must be worked out from the same five numbers. Whether a five-fold centre gives exactly today's opening view was not checked. It does not do the hat, spectre
  or bee; W1 stays the way for those. Kite and dart should follow from the rhombs by a local rule (*reasoned*).
- **Size** S-M. **Code** none used.

### 2. Fit my shape: score every placement from a few tables
- **Sources.** Podolak and others, "A Planar-Reflective Symmetry Transform for 3D Shapes", 2006, https://gfx.cs.princeton.edu/pubs/Podolak_2006_APS/symmpaper.pdf (**read** in part, section 4.2: all shifted mirrors of
  one direction from one convolution). Lydia Kavraki, "Computation of Configuration-Space Obstacles Using the Fast Fourier Transform", 1995, https://doi.org/10.1109/70.388783 (**abstract only**; the free copy is made of pictures of letters).
- **Idea.** "How much does this shape overlap a shifted copy of itself?" can be worked out for all shifts at once, with one fast Fourier transform. After that each question is one look in a table.
- **For us.** Row 9: replaces the 160 random places. For a kind of repeat with only slides and turns, one table per angle of turn (at most six) serves every position **and** every tilt of the shape, and also every slant and stretch (ours).
  Kinds with mirrors need a fresh table for each tilt.
- **Gain.** *Counted:* a random 144-cell shape as a quarter-turn tile. All 288 turning points in one repeat were scored from 4 tables; 0 disagreements in the direct counts made on a random few of them. *Reasoned:* nothing is missed on the grid tried,
  so the same shape always gives the same best answer. Speed: *guess*, similar to now or faster.
- **Whole cells.** The tables only choose the place. `grow` still builds the tile from cells, so the guarantee stays.
- **Watch.** The tables count overlapping pairs, while ours counts cells covered. They agree on a perfect fit but not on the order below it, so use the tables for a shortlist and today's `covers` to choose. Two tiles at once is not covered.
- **Size** M. **Try before W4**: simpler, and a good starting point for it.

### 3. Tiles without hairlines: add them together, do not cover
- **Sources.** Skia developers, "Adjacent polygons don't line up well if antialiased", https://groups.google.com/g/skia-discuss/c/NlKpD2X_5uc (**skimmed**). The same idea in PLplot, https://sourceforge.net/p/plplot/feature-requests/22
  (**skimmed**). Why the seam appears: Robert O'Callahan, 2008, https://lists.w3.org/Archives/Public/www-svg/2008Dec/0056.html (**skimmed**).
- **Idea.** A half-covered dot on a shared edge is painted twice, each time letting some background through. Drawn on an empty layer with "add", the two halves make one whole.
- **For us.** The first item in R5: the 0.8-pixel line in `07-drawing.js` line 115 that hides seams between tile fills. We already do the right thing for strokes, two screens further down in the same file. The grown triangles in `08b` may
  be curable the same way; the fill grown two rings is a different case.
- **Gain.** *Reasoned:* true edges, no fattened tiles, and one outline drawn less per tile, against one more layer to copy. A Skia developer adds that one joined path per colour may be faster still (it cures seams only between tiles of one colour).
- **Whole cells.** It works **because** tiles never overlap and never leave gaps. Smoothed edges must be exactly the same points on both sides, which they are.
- **Watch.** Rounding may leave a dot one step short of full. See-through tiles need the layer drawn at full strength first. SVG files are drawn by other programs and keep their seams.
- **Size** S to try, S-M for all places.

### 4. Use every pen point, not one per frame
- **Sources.** MDN, `getCoalescedEvents`, https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/getCoalescedEvents; Chrome, "Aligning input events", https://developer.chrome.com/blog/aligning-input-events; browser support,
  https://caniuse.com/mdn-api_pointerevent_getcoalescedevents (all **skimmed**).
- **Idea.** Browsers hand over one pointer position per frame and quietly keep the ones in between. One call returns them.
- **For us.** New. A search of `src/js` finds no use of it, so quick curves are now drawn from about 60 points a second.
- **Gain.** Chrome's page gives 60 to 120 a second for touch, about 100 for a mouse, up to 2,000 for some. *Reasoned:* rounder fast strokes, most of all with a pen. The hand will notice it; a bench will not.
- **Whole cells.** Not touched.
- **Watch.** More points mean more push steps, so start with paint only. Safari has it from 18.2, so keep today's way as the fallback. The points should pass through `steadied` one by one. The checks send single events and should not change.
- **Also:** the "1 euro filter" (Casiez, Roussel, Vogel, 2012, https://gery.casiez.net/1euro, page **skimmed**, paper not opened; JavaScript version BSD) smooths a slow hand strongly and a fast one hardly at all, with two numbers. A candidate for
  Steadiness, which now trails at one set distance.
- **Size** S.

### 5. Smooth edges on a short leash, so they cannot cross
- **Sources.** Sarah Gibson, "Constrained Elastic SurfaceNets", 1999, https://www.merl.com/publications/docs/TR99-24.pdf (**read** in part). Schroeder, Tsalikis, Halle, Frisken, "A High-Performance SurfaceNets Discrete Isocontouring
  Algorithm", 2024, https://arxiv.org/abs/2401.14906 (**read** in part: the smoothing rule, many regions at once).
- **Idea.** Average the outline points as we do, but never let a point leave the small cell it started in. Thin necks and cracks survive.
- **For us.** Row 6, whose weak spot is a thin neck crossing itself at high settings.
- **Gain.** *Reasoned* (ours, a short proof): on the square grid, points kept within half a cell of where they started cannot make two separate edges cross; on the triangle grid the limit is 0.43 of a side. *Counted:* 200 random long-armed shapes with 4 to 8
  fixed corners. Without a leash 1 crossed after 20 rounds and 3 after 40; with it, none at any setting.
- **The honest catch.** The leash is short. At 40 rounds 68% of points now move further than that, so a leash for everyone would undo most of the high settings. Use it only on an edge that the crossing test has caught, instead of refusing it.
- **Whole cells.** Only drawing changes. Copies share edges, so both sides stay equal. Each fine grid needs its own limit (half the smallest distance between two edges that do not touch).
- **Size** S. **Code** in VTK; not needed.

### 6. The paper ball: petals with an exact formula (phase 22)
- **Sources.** The Math Doctors, "Making a Sphere from Flat Material", https://www.themathdoctors.org/?p=4260 (**skimmed**: the width formula). Daan Strebe, "The Design of Globe Gores", 2002,
  https://cartographicperspectives.org/index.php/journal/article/download/cp42-strebe/pdf (**read**).
- **Idea.** Card bends one way only, so each petal becomes part of a cylinder touching the ball along its middle. Its half width is `R * tan(180/N degrees) * cos(latitude)`: the owner's sinusoidal petal, a touch wider than the map version.
- **For us.** Phase 22's research step. The picture for each dot (ours): place the dot on the cylinder, draw a line to the ball's middle, take the Ball view's colour there.
- **Gain.** *Counted:* seams meet at exactly the right place all the way up (error 2e-16), so the pattern matches across every seam with no fudge. How round it is:

| Petals | Wider than a map's petal | Seam stands further out than the middle |
|---|---|---|
| 6 | 10.3% | 15.5% |
| 8 | 5.5% | 8.2% |
| 12 | 2.3% | 3.5% |
| 16 | 1.3% | 2.0% |

- **So:** 8 for quick, 12 for good. Strebe says there is no best shape, because paper gives: he recommends "rectangular polyconic" petals glued on a solid ball, which stretch. Ours stand alone in card. He also advises printing past the cut line.
- **Watch.** The same petals can join at the middle or at a pole; that changes the cutting, not the formula. Only a paper test can settle card, tabs and caps.
- **Size** S for the formula and a test sheet; the kit stays M-L.

### 7. Spread the edge's movement inward with one sum, not 250 rounds
- **Sources.** Farbman, Fattal, Lischinski, "Convolution Pyramids", 2011, https://pages.cs.huji.ac.il/danix-lab/cglab/projects/convpyr/data/convpyr-small.pdf (**read**: section 5). Farbman and others, "Coordinates for Instant Image
  Cloning", 2009, https://pages.cs.huji.ac.il/danix/mvclone (**skimmed**).
- **Idea.** Instead of averaging until everything settles, give each inside point the average of the edge's movements, weighted by 1 over the distance cubed. A stack of ever smaller pictures does this for a whole tile in one sweep down and up.
- **For us.** Row 13, `relax`. Also M4, which it could make unnecessary: wide tiles would no longer be left unfinished.
- **Gain.** *Measured by them:* 4.2 million dots in 0.15 s, in C++ on a 2011 laptop. For us: *guess*, since `relax` is only part of 16-23 ms. If only stroke points are wanted, the plain sum over the edge needs no grid at all.
- **Whole cells.** Only paint moves.
- **Watch.** Close to what we have, not the same: saved designs may shift slightly on their next smooth step. It does not promise to be free of folds, and neither does today's. **Time `relax` alone first**; if it is under 3 ms, leave it.
- **Size** S-M. **Code** Matlab, licence not checked, not needed.

### 8. A twist brush that is exact in one step
- **Source.** Angelidis, Cani, Wyvill, King, "Swirling-Sweepers: Constant-Volume Modeling", 2004, https://dgp.toronto.edu/~silex/Publications/ACWK04b.pdf (**read**).
- **Idea.** Turn everything round a point, most in the middle and fading to nothing at the rim. However hard you twist, it cannot fold, it keeps areas, and turning back by the same amount undoes it exactly.
- **For us.** A new tool, "Twist", beside Push. No short steps, no Newton's method, no lost points when strokes follow: one formula per dot, each way.
- **Gain.** *Proved by them* that size is kept; the exact way back is plain from the formula (ours).
- **Whole cells.** Used like a push: each cell takes the owner of the place it came from, then `tidy`.
- **Watch.** Copies of the twist must not overlap, so the brush may be at most half the distance to its nearest copy, or centred on a turning point that suits it. On a mirror line a twist cancels itself out. A long twist drags thin threads of cells,
  which `tidy` will cut, so stop at about half a turn. The paper also builds a push from a ring of twists, but that needs steps again; W2 is simpler.
- **Size** S-M.

### 9. Metamorphosis: a pattern that slowly turns into another
- **Sources.** Craig Kaplan, "Curve Evolution Schemes for Parquet Deformations", 2010, https://static1.bridgesmathart.org/2010/cdrom/proceedings/55/paper_55.pdf (**read**). Kaplan, "Metamorphosis in Escher's Art", 2008,
  https://cs.uwaterloo.ca/~csk/publications/Papers/kaplan_2008_b.pdf (**read**). Kevin Lee, "Algorithms for Morphing Escher-Like Tessellations", 2015, https://archive.bridgesmathart.org/2015/bridges2015-483.pdf (**read**). Erickson and Lin,
  "Planar and Toroidal Morphs Made Easier", 2021, https://arxiv.org/abs/2106.14086 (**read** in part).
- **Idea.** Across the picture, each tile is a slightly later stage of the same growing shape. Kaplan's first method adds **one grid square at a time**, copied by symmetry to every matching edge: that is our own model.
- **For us.** New: a wide picture or strip from plain squares on the left to your cats on the right. Our changes are already lists of cells changing hands, so the stages exist (ours).
- **Gain.** *Guess:* a striking poster and a good explainer, made from designs people already have. Weigh it as a novelty.
- **Whole cells.** For one kind of repeat with the same corners, every stage is itself a proper tiling. **The catch:** neighbours at different stages share an edge, so each edge must take its stage from its own middle, not from its tile. Kaplan does exactly this.
- **Smooth version.** Lee shows that sliding points along straight lines makes trunks cross, and that turning angles fixes most of it but bulges. Erickson and Lin blend a pattern on its repeat with a promise of no crossings, by solving
  one set of equations per stage: heavier, and it needs the same corners joined the same way.
- **Size** M for one kind of repeat; L between kinds (Kaplan lists what is hard).

### 10. Glow and soft brush from one formula per dot
- **Source.** Shen Ciao and Zhongyue Guan, "Brush Rendering Tutorial", airbrush chapter, https://shenciao.github.io/brush-rendering-tutorial/Airbrush/ (**skimmed**). It goes with "Ciallo: GPU-Accelerated Rendering of Vector Brush
  Strokes", 2024, https://doi.org/10.1145/3641519.3657418 (**not opened**).
- **Idea.** An airbrush line is endless soft dots laid side by side. Add them up on paper first, and each screen dot needs only its distance to the line, one square root and one exponential.
- **For us.** Row 15 (glow by blurred passes), and a true soft airbrush.
- **Gain.** *Reasoned:* the same softness at every zoom, no blur passes. With a graphics card our glow is already fine; without one a formula per dot in plain JavaScript may be **no faster** than 30 ms. So this is for looks and a new brush, not a promised speed-up.
- **Whole cells.** Not touched. SVG export would still need its own way.
- **Watch.** Curved strokes are many short pieces whose fades multiply; joins need care.
- **Size** M. **Licence** text CC BY-SA 4.0; code "feel free to use" but with a planned change to copyleft. Write our own from the maths.

---

## B. Good fit for later features

| For | Find | What it would do | Gain | Size | Read |
|---|---|---|---|---|---|
| **Phase 19, Magic Eye** | O'Connor and Richards, "Customizable Stereogram Creator", student report, 2021, https://www.cs.rpi.edu/~cutler/classes/advancedgraphics/S21/final_projects/oconns5_richas3.pdf. It retells Thimbleby, Inglis, Witten 1994 (wish list 1) | Distance between matching dots = `(1 - m z) e / (2 - m z)`, with e the gap between the eyes, z the depth and m how deep. Start the pattern in the **middle**, not at one side. Work at several times the width and average, or depth shows as stairs. Busy, many-coloured patterns hide the shape; plain ones give it away | *Shown by them* in pictures. Bears out the plan's "too plain" warning | S | **read** |
| **W5, wide gaps** | Milenkovic, "Densest translational lattice packing of non-convex polygons", 2002 (wish list 2). Atkinson, Jiao, Torquato, "Maximally dense packings of two-dimensional convex and concave noncircular particles", https://ar5iv.labs.arxiv.org/html/1405.0245 | All kit pieces are one shape, so do not nest a heap: find the best **repeat** for the grown shape, alone or with a half-turned partner. The tables of find 2 can test every shift (ours) | *Reasoned:* between today's rows and W5's shrunk tiles. Not always the very best: one crescent did better otherwise | M | not opened; **skimmed** |
| **Phase 12B, photos that bend** | Liu, Liu, Fu, "Polynomial 2D Green Coordinates for High-order Cages", 2024, https://arxiv.org/abs/2408.06831 | A photo bends with the tile's **curved** edges by a closed formula and keeps small shapes | Runs in real time in C++ (*theirs*). But the picture does not land exactly on the new edge, and no promise against folds. The owner's Schneider paper promises more | M-L | **skimmed** |
| **Phase 21, disc** | Chang, Gotsman, Hormann, "Real-Time Conformal Maps and Parameterizations", 2026 (wish list 3) | After some preparation, all angle-keeping maps between two shapes, live | Unknown. Our disc shapes are simple triangles, so W3 is probably enough | ? | **not opened** |
| **Phase 21b, flowing** | Schwarz's triangle function, https://en.wikipedia.org/wiki/Schwarz_triangle_function | The formula allows **any** corner angles, not only whole ones. So in-between stages exist for one triangle; only the picture round a corner does not close | *Reasoned:* fine for a half-second glide with the misfit faded, not for a place to stop | S to try | **skimmed** |
| **M1, colours** | Luke Waite, "Planar 1-ended graphs can be periodically coloured", 2026, https://arxiv.org/abs/2604.22705. David Eppstein's posts from 2006, https://11011110.github.io/blog/2006/09/11/periodic-coloring-of.html | Settles a doubt: a repeating colouring with **five** colours always exists if its repeat may be bigger than the tile's. Whether four always do was open in the post. His example needs six at the tile's own repeat, but three at a bigger one | So look at bigger repeats before adding colours | S-M | abstract only; **skimmed** |
| **M2, tiles stay whole** | Damiand, Dupas, Lachaud, "Fully Deformable 3D Digital Partition Model with Topological Control", 2011, https://jacquesolivierlachaud.github.io/publication/damiand-2011-prl/damiand-2011-prl.pdf | The rule for **many** regions, which M2 lacked: look only at the cell's neighbourhood; the part touching the old owner and the part touching the new one must each be one piece, and so on for third tiles | Fixed small cost per cell (*theirs*, in 3D; the flat case is simpler). Still only after W2 | M | **skimmed** |
| **Row 7, curves** | Raph Levien, "Simplifying Bezier paths", 2023, https://raphlinus.github.io/curves/2023/04/18/bezpath-simplify.html | Follows M7. Running totals make the area of any stretch instant, and a limit on handle length stops bumps | He calls it far faster than his older way (*theirs*). His limit could replace our "a third to three times" rule | S for the limit | **skimmed** |
| **Text into outlines, wide outlines** | Steven Wittens, "Sub-pixel Distance Transform", https://acko.net/blog/subpixel-distance-transform/ | Reads the grey edge dots of a picture to place its edge between dots, so tracing from a picture is not stepped | Better than M8 for traced letters and drawn shapes in Fit (*reasoned*) | S-M | **skimmed** |
| **Undoing a push** | Bostelmann, Gildemeister, Lellmann, "Stationary Velocity Fields on Matrix Groups", 2024, https://arxiv.org/abs/2410.10997 | Medical imaging: doubling a tiny step seven times gives 128 steps, and running it backwards gives the way back | Their round trip is off by up to 0.05 of a dot (*theirs*), where ours is exact. Only if W2's extra steps prove slow | M | **read** in part |
| **A second paper ball** | Bartholdi and Henriques, "Orange Peels and Fresnel Integrals", 2012, https://arxiv.org/abs/1202.3033 | One long spiral peel instead of petals, with its flat shape given by a formula | A pretty extra; fiddly to glue | S-M | **skimmed** |

---

## C. Looked at, not for us

- **What we have is already good**
  - Bent views: textures use exact slopes and mipmaps. Tarini, "Cylindrical and Toroidal Parameterizations Without Vertex Seams", 2012, https://vcgdata.isti.cnr.it/~tarini/no-seams/jgt_tarini.pdf (**read**), cures a seam we avoid already.
  - The disc series: Montag and others (2507.07569, **skimmed** again) say nothing about sharpness near the rim or a swirl, and their free kinds rest on an unproved extension. Our series is lighter for the kinds it covers.
  - Drawing one repeat and copying it: Richter-Gebert, "Etudes in Symmetric Pattern Drawing", 2025, https://archive.bridgesmathart.org/2025/bridges2025-5.pdf (**read**), describes the same plan, on the graphics card.
- **Levien and Uguray, "GPU-friendly Stroke Expansion", 2024** (https://arxiv.org/abs/2405.00127, **skimmed**): very fast, but needs graphics features WebGL lacks, and strokes are not our slow part.
- **Evan Wallace, "Fast Rounded Rectangle Shadows"** (https://madebyevan.com/shaders/fast-rounded-rectangle-shadows/, CC0, **skimmed**): instant blur, for boxes only.
- **Penrose by cutting triangles, dot by dot** (https://www.shadcn.io/shaders/penrose-tiling-shader, **skimmed**): works, but paid code; find 1 is simpler for tiles.
- **Gardeyn and others, "sparrow", 2025** (https://arxiv.org/abs/2509.13329, MIT, **skimmed**): the best open nesting program, but 20 minutes a run, and it says itself that it cannot use many equal pieces.
- **Cui and others, "Spectral Packing", 2023** (https://doi.org/10.1145/3592126, **abstract only**): the idea of find 2 for 3D printing trays.
- **Lin and others, "Generation of Escher Arts with Dual Perception", 2018** (https://doi.org/10.1109/TVCG.2017.2660488, **abstract only**): searches a library of shapes; we have none.
- **wh0, "Rasterization of coincident edges", 2019** (https://wh0.github.io/2019/11/05/rasterization.html, **skimmed**): advises overlapping shapes, the very workaround R5 wants gone.
- **Leventon and Gibson, 1999** (MERL TR99-09, **skimmed**): joins two scans of one object; not our problem.

---

## D. Wish list for the owner (seven, best first)

None is needed to start on finds 1 to 6. Titles, years and DOIs were checked in the Crossref register, except number 4, which has no DOI that we found.

| # | Paper | Where | What we hope it holds | Matters |
|---|---|---|---|---|
| 1 | Thimbleby, Inglis, Witten, "Displaying 3D images: algorithms for single-image random-dot stereograms", 1994 | https://doi.org/10.1109/2.318576. **Free** at the University of Waikato: https://researchcommons.waikato.ac.nz/handle/10289/47 (it refused our tool; a normal browser may open it) | the exact rule for hidden edges and false "echoes" round the shape, the part 19a worries about | **High** for phase 19 |
| 2 | Milenkovic, "Densest translational lattice packing of non-convex polygons", 2002 | https://doi.org/10.1016/S0925-7721(01)00051-7 | the best repeat for one odd shape: print kit with wide gaps | Medium |
| 3 | Chang, Gotsman, Hormann, "Real-Time Conformal Maps and Parameterizations", 2026 | https://doi.org/10.1111/cgf.70310. **Free** on the author's page: https://www.inf.usi.ch/hormann/papers/Chang.2026.RCM.pdf (refused our tool) | a live map between any two shapes: the disc, perhaps bending photos | Medium |
| 4 | Frisken, "SurfaceNets for Multi-Label Segmentations with Preservation of Sharp Boundaries", 2022 | **Free**: https://jcgt.org/published/0011/01/03/ (the PDF was too big for our tool) | how fixed corners and straight sides are kept while the rest is smoothed | Medium, for find 5 |
| 5 | Chen, Weber, "GPU-Accelerated Locally Injective Shape Deformation", 2017 | https://doi.org/10.1145/3130800.3130843 | smooth bending by formula **with** a promise of no folds | Medium, for phase 12B |
| 6 | de Bruijn, "Algebraic theory of Penrose's non-periodic tilings of the plane", I and II, 1981 | https://doi.org/10.1016/1385-7258(81)90016-0 and https://doi.org/10.1016/1385-7258(81)90017-2 | the origin of find 1, for a correct credit, and the side markings | Low to medium |
| 7 | Sederberg, Gao, Wang, Mu, "2-D shape blending: an intrinsic solution to the vertex path problem", 1993 | https://doi.org/10.1145/166117.166118 | smooth in-between shapes for find 9 | Low |

---

## E. What was not searched, and what is unsure

- **Not timed.** No gain in speed here is ours. The counts came from three small scripts, thrown away afterwards: random blobs and one kind of repeat, not real designs.
- **Not reviewed here:** the seven papers in `research articles` (rubber-like brushes, folds in photos, animal shapes). They belong to the main review.
- **Searched once or thinly:** drawing lines whose width stays sharp in bent views; harmonic and biharmonic weights (several papers would not open); as-rigid-as-possible shaping; level sets; swirling the disc (21c: only pure theory turned up);
  Shadertoy write-ups; theses; Japanese and Chinese work on tilings.
- **Not searched at all:** folding patterns other than petals, stitching and weaving, sound or motion, colour theory, ways to pack saves smaller.
- **Would not open:** Thimbleby (three addresses), Steer's stereogram pages, "Depth Perception in Autostereograms", a Hong Kong study of echoes, the 1 euro paper, Frisken 2022, Chang 2026, Cui 2023, Joshi's harmonic coordinates,
  Michel's 2D coordinates, Chien's harmonic interpolation, a cairo thread on seams, and Esri's paper globe page. Nothing is claimed about their contents beyond what others say of them.
- **Least sure of:** find 7 (is `relax` slow at all?), find 10 without a graphics card, and how good the best placement in find 2 looks once a real tile has grown from it.
- **Credit, if used:** 1 Lutfalla and de Bruijn; 2 Kavraki, Podolak; 5 Gibson; 6 Strebe and the Math Doctors; 8 Angelidis and others; 9 Kaplan, Lee; phase 19 Thimbleby and others.
