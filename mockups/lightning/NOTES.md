# R4b "lightning review": raw findings (trials only, 2026-12-24)

Nothing outside `mockups/lightning/` was changed; no commit; `tests/check.py` not run. Scratch: `/tmp/lightning`.
Machine: 4 cores, no graphics card. Timings swing about 30% between runs.

## Commands (run from the repo root)
| table | command |
|---|---|
| step 2 tests | `node mockups/lightning/solver.js` |
| L2 + seam picture | `node mockups/lightning/l2.js` |
| L1 numbers + pictures (all four, about 4 min; or name shapes) | `node mockups/lightning/l1.js [heart cat wobbly branch]` |
| error against size | `node mockups/lightning/sweep.js` |
| cure for the thin tail | `node mockups/lightning/weights.js` |
| map in a software shader | `node mockups/lightning/webgl.js` (after l1; uses /tmp/lightning tile) |
| relax timing + better factor | `node mockups/lightning/l5.js` |
| in-between numbers and the ball (L3, L4) | `node mockups/lightning/l34.js` |

`tile.js`, `page.js`, `app.js`, `shapes.js`, `view.js`, `maps.js`, `grid.js`, `png.js` are helpers. Playwright pages need
`PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers` (page.js sets it).

## 1. Reading notes
Read in full:
- A. Gopal, L. N. Trefethen, "Representation of conformal maps by rational functions", 2018 (arXiv 1804.08127).
- L. N. Trefethen, "Numerical conformal mapping with rational functions", 2019 (arXiv 1911.03696).
- S. Costa, L. N. Trefethen, "AAA-least squares rational approximation and solution of Laplace problems", 2021 (arXiv 2107.01574).
Cited by those, title/ID checked on arxiv.org but **not read**: Gopal & Trefethen, "Solving Laplace problems with corner
singularities via rational functions", 2019 (1905.02960); Nakatsukasa, Sète, Trefethen, "The AAA algorithm...", 1612.00337.
- Corners: poles outside the shape along the outward bisector at distances L*exp(-sigma(sqrt(n)-sqrt(j))) ("tapered",
  exponentially clustered); samples clustered just as finely. Convergence root-exponential (exp(-c sqrt(N))).
- Map: f = (z-z0) exp(g), with Re g = -log|z-z0| on the outline: one Laplace solve, linear least squares.
- What goes wrong: ill-conditioned matrices (scale columns; Arnoldi instead of powers); spurious pole-zero pairs from AAA
  (filter/check poles); corner accuracy limited by the precision of the data; crowding (a finger of length L, width 1:
  singularity within e^(-pi L) of the outline, polynomial degree about e^(pi L)).
- Size: hundreds to thousands of rows, about 100 to 1300 columns in their examples.
- Compression: f = AAA(W, Z); inverse = AAA(Z, W) with the data swapped. Degrees typically 10 to 100; poles must be checked
  to lie outside the domain.

## 2. Solver against known answers: both pass (target 1e-6)
Disc, z0=(.6,.2), against the exact Moebius map:
| degree | unknowns | max error | ms |
|---|---|---|---|
|20|41|8.0e-6|26|
|30|61|5.7e-8|4|
|45|91|4.0e-11|11|
|60|121|3.2e-14|13|

Triangle (8,2,4), against SPD_CO.sq1 / spdF (spdF's own error on BC 3.9e-14):
| terms | error on BC | max diff from spdF |
|---|---|---|
|5|1.5e-10|1.1e-10|
|7|3.5e-14|1.4e-14|
|10|1.3e-15|3.5e-14|
|14|1.1e-15|3.5e-14|

## 3. L2: corner turns that are not whole multiples (error on side BC; [unknowns])
(a) plain series; (b) series + lightning poles at the bad corner, placed symmetrically; (c) series + few terms with the
known corner power.
| triangle (p,q,r), grid | (a) 20 / 40 | (b) 8+8 / 12+20 | (c) 8+1 / 8+2 / 14+3 |
|---|---|---|---|
|(6,3,3) hex, B, alpha 1.5|6.7e-5 / 1.6e-5|2.4e-7 [16] / 1.2e-11 [32]|5.4e-9 [9] / 3.6e-11 [10] / 5.9e-14 [17]|
|(4,3,4) square, B, 1.5|1.3e-4 / 3.2e-5|2.6e-7 / 1.4e-11|1.9e-9 / 7.8e-10 / 9.9e-15|
|(6,2,4) hex, C, 4/3|4.3e-5 / 1.1e-5|9.3e-7 / 1.4e-10|5.7e-11 / 1.2e-14 / -|
|(4,6,3) square, C, 0.75|5.1e-3 / 2.5e-3|2.4e-4 / 1.7e-6|1.4e-6 / 3.5e-8 / 8.2e-13|

- (6,3,3) with 20 plain terms reproduces the earlier 7e-5.
- (b) and (c) agree inside to 1e-12 (3e-9 for 4,6,3); symmetry errors at most 1e-13; largest single term of (c) about 5.
- ns/point in JS (orbit sum not optimised): series 130-270; (b) 700-2600; (c) 600-1800.
- Exponents: B corner alpha = q/2, extra terms mu = (2n+1) alpha; C corner alpha = r/4 (square) or r/3 (hex), mu = alpha + n r.
- **What a design needs to join without a seam**: going once round the bad corner turns the flat picture by 2q x 90 deg (B)
  or 2r x (90 - 180/pf) deg (C). So the flat design must be unchanged by that turn about that point:
  (6,3,3) 540 deg -> a 2-fold turn at side middles; (4,3,4) the same; (6,2,4) 480 deg -> 3-fold at cell middles;
  (4,6,3) 270 deg -> 4-fold at cell middles.
- Picture `l2-633-with-and-without-turn.png`: left p6 (has the turn, seamless), right p3 (cuts visible). Largest jump
  between neighbouring samples on a circle round B: 1.4e-5 (p6) against 1.34 (p3).

## 4. L1, the race (A lightning/AAA; B grid averaging with Shortley-Weller; C graphics card averaging skipped)
B timing = whole prepare; about half is the solve, the rest the (unoptimised) conjugate fit. JS, one thread.
"outline" = max |log|f|| on fresh outline points. Frame at 1600x1000.

| shape | way | prepare | outline max | angle error max (p99) | size | map per frame | whole frame |
|---|---|---|---|---|---|---|---|
|heart|A|0.12 s + 0.3 s compress|3.8e-5 -> 5.3e-4 compressed (p99 6.7e-5)|2e-7 deg|80 poles, 221 unk. -> 46 terms|313 ms (uncompr. 1668)|755 ms|
|heart|B 256/512/1024|0.7 / 3.6 / 34 s|9.9e-3 / 7.2e-3 / 5.6e-3|0.39/0.59/0.11 (.05/.01/.01)|40k/158k/632k pts|125 ms|608 ms|
|cat|A|2.4-3.2 s + 6 s|1.2e-4 (p99 6.2e-5 -> 7.8e-5)|0.029 deg (.0014)|329 poles, 719 unk. -> 124 terms, **4 poles inside**|747 ms (1682)|964 ms|
|cat|B|1.2 / 9 / 52 s|2.1e-2 / 8.0e-3 / 5.8e-3|270 deg (222/191/106)|32k/130k/518k|112 ms|427 ms|
|wobbly|A|1.6-2.6 s + 0.06 s|1.5e-9 -> 4.7e-6|1e-7 deg|53 poles, 147 -> 35|270 ms (1042)|642 ms|
|wobbly|B|0.9 / 4.5 / 45 s|8.7e-4 / 2.2e-4 / 5.1e-5|1.0/0.77/0.20 (.10/.02/0)|44k/176k/706k|81 ms|499 ms|
|branch|A|4-6 s + 0.1 s|4.3e-7 -> 7.8e-6|0.005 deg|53 poles, 167 -> 42|160 ms (391)|418 ms|
|branch|B|0.36 / 2.1 / 13 s|1.9e-3 / 4.6e-4 / 1.0e-4|270 deg (130/86/18)|14k/54k/218k|35 ms|332 ms|

With the map remembered per pixel (pattern changes, shape does not): heart 528, cat 375, wobbly 544, branch 279 ms.
B inside against A (1024): heart 1.5e-3, cat 4.3e-3, wobbly 1.4e-5, branch 8.0e-5. So B is tending to A's answer.

Compressed against uncompressed inside: 6.7e-6 / 7.1e-5 / 4.5e-6 / 4.8e-6 (heart/cat/wobbly/branch).

| shape | fold rounds max (app allows 64) | pixels beyond app's 0.995 rim hold | pixels with abs f >= 1-1e-9 | float32 max diff |
|---|---|---|---|---|
|heart|12|1.8%|0.00% (4 px)|6.8e-7|
|cat|13|18.5%|2.09%|2.7e-5|
|wobbly|9|1.7%|0%|2.2e-6|
|branch|13|48.7%|0.48%|3.7e-6|

- Single precision is fine for heart and wobbly. In the cat tail and branch tip, where 1-|f| < 1e-6, it is not
  (p99.9 of diff/(1-|f|) about 1e6).
- Crowding, cat tail centreline (width 0.2-0.26): 1-|f| = 3.7e-3 (s .22), 3.0e-4 (.44), 2.7e-5 (.64), 1.7e-6 (.84), then a
  noise floor about 1e-6 and negative by s 1.63. **The fit gives out at length/width about 4**, long before double or float32.
  Branch arm (tapering): 5.1e-2 -> 1.0e-8 at the tip, still positive; folds 2 to 11.
- The app's rim hold (0.995) would freeze thin parts: the mock renderer uses 1-1e-9.

Error against size (sweep.js):
- heart, sigma 3, poles/corner 8/16/24/40/60: 2.0e-2 / 2.2e-3 / 4.6e-4 / 4.0e-5 / 3.1e-6 (93-301 unknowns, 34-162 ms).
  sigma 2/4/6 at 40: 9.1e-4 / 1.9e-4 / 1.7e-3.
- cat, lightning only 16/32/40: 1.3e-2 / 5.9e-3 / 4.3e-3. With AAA poles too 16/24/32/40: 1.4e-3 / 3.7e-4 / 1.2e-4 / 4.3e-5
  (463-847 unknowns, 2-7 s).
- curved outlines, plain polynomial degree 20/60/100: wobbly 9.2e-2 / 3.1e-2 / 1.5e-2 (AAA-LS 1.5e-9);
  branch 9.9e-2 / 5.0e-2 / 14 (AAA-LS 4.3e-7).

Tail cure tried (weights.js): make least-squares rows deeper in the tail count more.
| row weight | outline max | 1-abs(f) at s=1.2 / 1.6 |
|---|---|---|
|all equal|1.2e-4|1.3e-6 / -5.5e-7|
|e^5s, cap 1e4|3.9e-4|1.9e-8 / 3.9e-9|
|e^10s, cap 1e7|3.6e-3|1.4e-8 / 1.1e-10|
|e^14s, cap 1e10|1.8e-2|1.4e-8 / 3.5e-11|
In the picture (e^8s, cap 1e6): the pattern reaches further (held pixels 40.4% -> 34.4% of the zoom view, outline 1.6e-3),
the end is still blurred. Half a cure. A full one might be a second map centred in the tail (not tried).

Software WebGL, map only, every pixel of 1600x1000: wobbly 35 terms 148 ms, heart 46: 182 ms, cat 124: 467 ms.
**Graphics card not tested.** The map does not change when the pattern is panned or edited, so it can be cached per pixel.

Code size (non-blank, non-comment): solver.js about 226 (without its self-test) + maps.js 40 = 266 (plan aim under 200);
grid.js (way B) 136. No library.

Pictures (looked at): heart A and B look the same, whole and at the notch; cat ear the same after the grid fix; branch arm
looks good (tiles shrink with local width); **the cat tail is broken in both A and B**; soft smudge where doubled tile
corners meet (the app's known one).
`l1-heart-whole-A-B`, `l1-heart-zoom-A-B`, `l1-cat-whole-A-B`, `l1-cat-zoom-A-B` (tail), `l1-cat-ear-A-B`,
`l1-wobbly-whole-zoom-A`, `l1-branch-whole-zoom-A`, `l1-cat-tail-plain-vs-weighted` (.png; A left, B right).

## 5. L5: the app's own relax (largest grid per symmetry, one tile, after a push, 40 runs; l5.js)
| sym, N | corners / free | relax median / p95 ms | tileWarps median ms |
|---|---|---|---|
|p1 64|4247/3947|14.9 / 21.2|21.0|
|p2 64|same|14.5 / 18.0|19.0|
|p4 64|same|15.3 / 20.5|20.1|
|p4m 64|4242/3952|14.9 / 19.5|19.8|
|p3 72|1832/1626|7.4 / 15.0|10.2|
|p6 72|1655/1419|6.4 / 8.1|9.1|
|p6m 72|1942/1660|7.6 / 9.0|10.8|
|fp6 180|1871/1659|7.4 / 8.3|11.3|
|fp6m 180|993/773|3.5 / 3.8|5.3|
All are above the 3 ms "leave it alone" line. The fine square grids (qp4, qp4d, qp4m) were not timed.

Over-relaxation (rounds needed, lattice units):
| sym | error at 1.7 after 250 | best factor | rounds there for same error | rounds to 0.05: 1.7 -> best |
|---|---|---|---|---|
|p1/p2|3.9e-2|1.90|71|234 -> 68|
|p4|3.1e-2|1.90|51|218 -> 45|
|p4m|3.6e-3|1.90|53|68 -> 21 (1.86)|
|p3|2.8e-5|1.86|83|51 -> 27 (1.84)|
|p6|4.0e-7|1.84|102|56 -> 30 (1.86)|
|p6m|4.6e-6|1.84|88|49 -> 22 (1.82)|
|fp6|1.2e-7|1.82|111|64 -> 32|
|fp6m|2.2e-15|1.76|84|16 -> 14 (1.72)|
A factor near 1.9 on square grids, with the same error target, would take p1 from 15 ms to about 4.5 ms (estimated from the
round ratio, **not timed**). It changes the paint very slightly, so fingerprints would need re-recording (CODE-NOTES).

## 6. Other places in src/js that average or solve, not in the plan's table
| place | verdict |
|---|---|
|27b shift() (aperiodic pattern follows edges)|already one closed formula (mean value coordinates, Floater 2003): no gain|
|32d hpDepth|three box blurs of a mask, not an edge-value average: no|
|32d hpThin, 13b distance transforms|distances: no|
|32e hpCut / hpGrow / hpFill / Otsu / colour clustering|morphology and thresholds: no|
|09 spread()|grows paint by a few pixels: no|
|14b stretched cells, 12 fit|nearest-distance cell dealing: no|
|13 two-tile families, 11 smooth step, 06 outline smoothing|geometry, cell vote, 1D along the outline: no|
|08h-08i, 08k photos, 08l text|grep only (no averaging loops found), not read closely|
(10 push, 07b, 08d, 11c Curves are the plan's L8, L9, L7, L10.)

## Not tested
Graphics card; way C; an inverse map (only pixel -> disc was built; the papers get the inverse by running AAA on the swapped
data); more than one design and disc triangle in L1 (Cats starter, (12,2,3), pf 6); weighted rows on anything but the cat;
drawn outlines with undeclared corners (corners were given by hand, and an undeclared kink stops convergence); qp grids in
L5; the better relax factor timed in the page; other browsers, phones.

## Changed from the plan, and why
- Added "AAA-LS poles + lightning corner poles": lightning alone stuck at 4e-3 on the cat (curved sides), polynomial+AAA
  poles are needed for curved outlines.
- Way B's second function is fitted by least squares over all grid edges: walking a single path tore the cat's ear.
- Mock renderer holds the rim at 1-1e-9, not the app's 0.995.
- Extra pictures (cat ear, weighted tail). z0 chosen per shape.

## Still weak
- Cat tail. Compressed cat map has 4 poles inside the shape (must be fixed before real use: drop and refit, or lower tolerance
  elsewhere). Compression loosens the worst error at sharp corners (heart 3.8e-5 -> 5.3e-4).
- My AAA is simple and slow (most of the seconds in A's prepare for curved shapes).
- Way B's prepare is unoptimised, so its seconds are an upper bound, not a fair best.
- Smudges at doubled tile corners.
