# R4b: where the lightning method could help (plan, 2026-12-22; not started)

Owner: "put a plan in to review lightning method for all possible applications in our codebase".
A review with small trials. **No app code changes.** It ends with a yes, no or later for every row below, each with numbers.

## The method in short
- Some sums ask: "the values along the edge of a shape are known; fill the inside smoothly" (Laplace's equation). Maps that keep angles come out of the same sum.
- Averaging (the "Neandertal method", and our own `relax`) puts a grid in the shape and averages until it settles.
- Lightning fits **one formula to the edge only**, by least squares, with extra terms crowded towards each sharp corner. Then any dot can be asked directly.
- **It suits:** few corners, smooth values between them, a formula used many times. **It does not suit:** staircase edges with hundreds of corners, or sums that are not of this kind.

## Sources (credit goes in with any step that uses them)
| Source | Read so far |
|---|---|
| Gopal and Trefethen, "Representation of conformal maps by rational functions", 2018, https://arxiv.org/abs/1804.08127 | summary only |
| Trefethen, "Numerical conformal mapping with rational functions", 2019, https://arxiv.org/abs/1911.03696 | summary only |
| Costa and Trefethen, "AAA-least squares rational approximation and solution of Laplace problems", 2021, https://arxiv.org/abs/2107.01574 | title only; may suit smooth outlines |
| Lightning Laplace solver page, https://people.maths.ox.ac.uk/trefethen/lightning.html | not opened; its code is MATLAB, licence unknown |
| Montag, Reinhardt, Richter-Gebert, "The Smooth Power of the Neandertal Method", 2025, https://arxiv.org/abs/2507.07569 | method section read |
| Kopczynski and Celinska-Kopczynska, Bridges 2019, https://archive.bridgesmathart.org/2019/bridges2019-91.pdf | text read |

We write our own code from the papers. No code is copied without checking its licence with the owner.

## Every place to judge
"Guess" is Claude's expectation before any test, there to be proved wrong.

| # | Where | What is there now | Could lightning help? | Guess |
|---|---|---|---|---|
| L1 | **Circle Limit in any shape** (new idea, not on the roadmap as a phase) | nothing | The map from a heart or cat to the disc. Drawn outlines are smooth, so perhaps the AAA version. Branches and long thin parts are the test | **Best fit** |
| L2 | **More disc arrangements** (phase 21; W3 in `R4-maths-review.md`; `spdF`, `SPD_CO`, `07a-disc.js`) | 5 to 11 stored numbers. W3's fit reaches 2e-10 with 12 terms, but sticks at 7e-5 for (6,3,3), where a corner is not a whole multiple | Terms crowded at that corner are made for this. But such an arrangement also needs a design that really turns there | **Good for the hard cases only** |
| L3 | **Flowing between arrangements** (21b) | unsolved | Gives the map for any in-between triangle. Does **not** say how tiles join halfway | Half an answer |
| L4 | **Pattern on the ball or a solid** (Ball view, phase 23) | the ball has its own formula; solids not built | A flat triangle or pentagon mapped to a curved one with the same trick as the disc. Might give the dodecahedron a way in, and a ball with matching corners. Claude's idea, unchecked | Worth a look |
| L5 | **Paint that follows the tile** (`relax`, `tileWarps`, `09-art-follows-the-tile.js`) | exactly this sum, done by 250 rounds of averaging; noted in CODE-NOTES as about 5 ms on p6 | Edges here are staircases of cells and each corner's movement jumps, so hundreds of corners. Compare with M4 (better factor) and the one-sweep idea (wider search, 7) | Probably not |
| L6 | **Bending photos** (phase 12B, M5) | not built | Same sum as L5, needed only at a few hundred mesh points. An angle-keeping map cannot also pin every edge point, so it is the plain smooth fill that matters | Maybe, after L5 |
| L7 | **Shading that follows the tile's outline** (new; beside `08d-gradients.js`) | straight, round and other gradients | Colours set along the outline, blended smoothly inside. A new effect, not a repair | Maybe, as a novelty |
| L8 | **Push** (`10-push-grow-and-carve.js`, W2 rubber brush; `27d2`) | one short formula per dot | No edge to solve for; the rubber formula is already exact | No |
| L9 | **Spiral and Ball views** (`07b-spiral.js`), **bauble petals** (22) | exact formulas | Nothing to gain | No |
| L10 | **Fit my shape, Smooth, Curves, tidy, thinning, outlines, fills, seams** (06, 11, 11c, 12, 13b, 08b) | other kinds of sum | Not a "known edge, smooth inside" question | No |

First job of the review: go through the file list once for anything missing from this table.

## Steps
1. **Read** (about half the work): the two Trefethen papers and the AAA one, in full. Write down how corners are treated, what goes wrong, and the size of the sum. Confirm authors and years.
2. **A small solver of our own**, plain JavaScript, in a scratch page: least squares with crowded terms, kept steady as the papers describe. First test: our own disc triangle (8,2,4) against `SPD_CO`, and a plain disc, where the answer is known.
   **Stop here** if it cannot come within 1e-6 of both; say so and report.
3. **L2:** (6,3,3) and two or three more. Can it beat 7e-5, with how many terms?
4. **L1, the fair race:** the same heart and the same cat, three ways: lightning, averaging on a grid (coarse to fine), and averaging on the graphics card if time allows. Filled with the Cats tile, two pictures each.
   A drawn wobbly outline and one branching shape as the hard tests.
5. **L5:** time `relax` alone first, on the widest tiles. Under 3 ms: leave it, and skip the trial.
6. **L3, L4, L6, L7:** on paper only, unless a step above makes one of them nearly free.
7. **Report** in `reviews/R4b-lightning-review.md`: the table again with a verdict and numbers; pictures in `mockups/lightning/`.

## What to measure
- Time to prepare, and time per frame at full window size, with a graphics card and with the software one (`tests/bench_real.py` shows how both are run). Drag target: p95 under 16 ms.
- Largest error along the edge, and largest angle error inside. Number of terms. Whether single-precision numbers on the graphics card are enough at the rim.
- By eye, zoomed in: joins between tiles, thin parts, the rim.
- Added size of the page.

**Worth building** means: it does something we cannot do now, or is clearly faster or sharper to the eye, and the solver stays small (aim: under about 200 lines, no library).

## Must not change
`src/`, `index.html`, the checks and the fingerprints. Tiles stay whole cells: this only bends pictures and moves paint. The disc we have keeps its formula.

## Who and when
- One Sonnet agent does the reading and trials in a chat of its own, as it touches no app code; Opus checks the numbers and looks at the pictures.
- Time limit: stop and report after step 4 if it is dragging; steps 5 to 7 can follow.
- Suggested place: after the pen points and hairlines work, and before phase 21, whose choices depend on L2 and L3. The owner has not chosen yet.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
