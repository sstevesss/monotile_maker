# R4b: the lightning review, what came out (2026-12-24, done in the cloud)

Plan: `R4b-lightning-review-plan.md`. **Trials only: `src/`, `index.html` and the checks are untouched.** Scripts, pictures and every raw number:
`mockups/lightning/` (`NOTES.md` lists the one command behind each table). Timings are from a 4-core cloud computer **without a graphics card** and swing about 30%.

## In short
1. **Circle Limit in any shape works and looks lovely** for a heart and a wobbly outline. It is the one new thing worth building. Long thin parts (a cat's tail) break it.
2. **The disc, the slider and the ball do not need lightning.** The short formula we already have, fitted on the spot, does nearly all of it. The few hard arrangements need one or two extra terms, not lightning.
3. **Which arrangements join up is decided by the design's own turns, not by the maths.** The table under L2 to L4 gives the rule.
4. Everything else: leave it.

## Verdicts
| # | Where | Verdict | Why, in numbers |
|---|---|---|---|
| L1 | Circle Limit in any shape | **Yes, as a phase of its own**, for shapes without long thin parts | Heart: ready in about 0.6 s, edge error 5e-4 of the disc's radius, 46 terms. Wobbly outline: about 2 s, 5e-6, 35 terms. A cat's tail fails about 4 widths along |
| L2 | More disc arrangements | **Yes to the arrangements, no to lightning** | (6,3,3): plain 20 terms 7e-5; lightning 32 numbers 1e-11; **one or two terms with the known corner power: 10 numbers, 4e-11** |
| L3 | Flowing between arrangements | **No to lightning. The map is solved, the joining is not** | Our plain fit works for any in-between number (8.5, 9.5, 10.5 meeting): 2e-15 or better with 12 terms. The pattern still has a cut where the last turn does not close |
| L4 | Ball and solids | **Yes to the idea, no to lightning** | The same plain fit on the ball: 6e-13 or better with 12 terms for the four solids tried |
| L5 | Paint that follows the tile | **No** | Averaging takes 6 to 18 ms for one of the widest tiles, once per action (Smooth, Fit, Curves), not per frame of a drag. Hundreds of staircase corners is what lightning is worst at |
| L6 | Bending photos (12B) | **No** (on paper only) | A few hundred points of the same averaging as L5; a formula would gain nothing |
| L7 | Shading that follows the outline | **Later, as a novelty; not with lightning** (on paper only) | Our tile edges are staircases. The averaging we have would fill it, once per change |
| L8 | Push | **No** | No edge to solve for |
| L9 | Spiral, Ball view, bauble petals | **No** | Exact formulas already |
| L10 | Fit, Smooth, Curves, outlines, seams | **No** | Another kind of question |
| extra | Files missing from the plan's table | **None** | The never-repeating editor's edge shift is already a closed formula; the hidden picture's depth is a blur. 08h, 08i, 08k and 08l were only searched, not read closely |

## The solver can be trusted
Both known answers are met far inside the plan's limit of 1e-6: an off-centre plain disc to 3e-14 (degree 60), our own (8,2,4) triangle to 4e-14.

## L1: the race
Same shapes, same Cats tile. "Lightning" here means lightning terms at the corners plus AAA terms for the curved sides: corners alone stuck at 4e-3 on the cat.
| Shape | Lightning: ready in | edge error | Averaging, 256 / 1024 wide: ready in | edge error |
|---|---|---|---|---|
| Heart | 0.6 s | 5.3e-4 | 0.7 / 35 s | 9.9e-3 / 5.6e-3 |
| Wobbly outline | 2 to 3 s | 4.7e-6 | 0.9 / 45 s | 8.7e-4 / 5.1e-5 |
| Branching shape | 4 to 6 s | 7.8e-6 | 0.4 / 13 s | 1.9e-3 / 1.0e-4 |
| Cat with a tail | 9 s | 1.2e-4, but the tail is wrong | 1.2 / 52 s | 2.1e-2 / 5.8e-3, and the tail is wrong |

- **By eye** the two hearts cannot be told apart, whole or at the notch (`l1-heart-*.png`). So averaging is a fair rival for a picture; lightning wins on sharpness at corners and on not needing a grid. The averaging was not tuned, so its seconds are not its best.
- **Thin parts.** Down a tail everything is squeezed against the rim of the disc by about e^(-3 x length / width). About 4 widths along, the fit runs out and draws nonsense: grey noise with patches of wrong cats (`l1-cat-zoom-A-B.png`).
  The branching shape's arms look right, but near the tips thin noisy bands show along the edge (`l1-branch-whole-zoom-A.png`). Weighting the tail more was only half a cure. A second map centred in the tail and joined to the first might be a full one; not tried.
- **Speed.** 160 to 750 ms a frame in plain JavaScript at 1600 x 1000, and 150 to 470 ms in a software shader for the map alone. Far over 16 ms, so it needs a graphics card (**not tested**) or a stored map: the map only changes when the shape does, not when the pattern is drawn on or moved.
- **Size.** 266 lines of code without comments, over the plan's aim of about 200. No library.
- Ordinary graphics-card numbers are exact enough for the heart and the wobbly outline, not inside thin parts.

**If we build it:** heart and a few ready shapes first, then a drawn outline. Refuse or shorten long thin parts with a plain sentence. Store the map. The compressed cat had 4 bad spots inside the shape, so a drawn outline needs a check for those. Corners were given by hand; finding them in a drawing is still to do.

## L2 to L4: arrangements, the slider and the ball
All with z^(p/pf) times our present series, fitted on the spot (`l2.js`, `l34.js`). What decides is the turn left over when you go once round a corner. The flat design must look the same after that turn about that point, or a cut shows (`l2-633-with-and-without-turn.png`: left has the turn, right has not).
| Arrangement | Fit | The design must have |
|---|---|---|
| Disc, square lattice: 8, 12, 16 meet | plain | nothing (as today) |
| 6, 10 meet | plain | a half turn there |
| 5, 7, 9, 11 meet | plain | a quarter turn there |
| Disc, six-sided lattice: 9 meet | plain | a half turn there |
| 7 meet | plain | a sixth turn there |
| (6,3,3), (4,3,4) | plus 1 to 3 corner-power terms | a half turn at the side middles |
| (6,2,4) | plus 1 to 2 | a third turn at the cell middles |
| (4,6,3) | plus 2 to 3 | a quarter turn at the cell middles |
| Any number that is not whole, 8.5 say | plain | impossible: always a cut |
| Ball as an icosahedron (5 meet) | plain | a sixth turn |
| Ball as an octahedron (4 meet) | plain | a third turn |
| Ball as a tetrahedron (3 meet) | plain | a half turn |
| Ball as a cube (3 meet) | plain | a quarter turn |

- **For phase 21:** the "how many meet" slider can have a stop at every whole number a design's own turns allow, and grey out the rest. Flowing between stops still needs an idea for the cut: hide it, or fade from one stop to the next.
- **For phase 23:** the four solids above get a ball without seams for the right designs. A dodecahedron has the same turns as the icosahedron, so it should come with it, but was not tried. No ball picture was made: only the edge error was measured.

## Not tested
A graphics card; averaging on the graphics card; other browsers and phones; any design but Cats in the shapes; going back from the picture to the pattern, which drawing inside a shape would need; the fine square grids in L5; L6 and L7 beyond paper.

## Changed from the plan
AAA terms added to lightning; a cheaper rival (corner power) added to L2; L3 and L4 got a small trial, as step 2 made it nearly free; averaging on the graphics card skipped.

## Still weak
The cat's tail; bands near the branch tips; shortening the formula makes the heart's worst corner error 14 times larger (4e-5 to 5e-4); our AAA step is slow and is most of the waiting on curved shapes.

## A side find, not lightning
Averaging in `relax` (09) with a factor of 1.9 instead of 1.7 needs about 70 rounds instead of 250 on the widest square tiles for the same closeness (this is M4 in `R4-maths-review.md`). It would save about 10 ms on a one-off action and shift paint very slightly, so it is not worth a phase. Not timed in the app.

## Sources
**Read in full**, and what the solver is built from (our own code):
- Abinand Gopal and Lloyd N. Trefethen, "Representation of conformal maps by rational functions", 2018, https://arxiv.org/abs/1804.08127
- Lloyd N. Trefethen, "Numerical conformal mapping with rational functions", 2019, https://arxiv.org/abs/1911.03696
- Stefano Costa and Lloyd N. Trefethen, "AAA-least squares rational approximation and solution of Laplace problems", 2021, https://arxiv.org/abs/2107.01574

**Known to exist, not read:** Gopal and Trefethen on Laplace problems with corners, https://arxiv.org/abs/1905.02960; Nakatsukasa, Sete and Trefethen, the AAA algorithm, https://arxiv.org/abs/1612.00337. Read them, and add the credit to Further reading and README, if L1 is built.
The turn rule and the corner-power terms are our own working, not looked up.
