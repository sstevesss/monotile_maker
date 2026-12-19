# Phase 16 study: one shape placed two ways (2026-12-19)

Facts and options only. "Checked" = I read it (code) or a page said it (web). Section 5 lists what I did not check.

## 1. The maths
**Words.** A tile is *anisohedral* if it tiles the plane but no tiling by it is isohedral (all copies swapped by symmetries of the tiling). *k-isohedral* = k orbits of tiles. Source: [Wikipedia, Anisohedral tiling](https://en.wikipedia.org/wiki/Anisohedral_tiling) (cites Grünbaum & Shephard, *Tilings and Patterns*).

**Famous cases**
- **Heesch 1935**: the first planar example (Göttingen Nachrichten 1, 115-117). Two classes of tile. I could not find its outline or group in any page I fetched.
- **Kershner 1968** (Amer. Math. Monthly 75, 839-844): three convex pentagon types, now types 6, 7, 8. One uses only direct isometries. Reinhardt (1928) showed no convex hexagon is anisohedral.
- **The 15 pentagon types** ([Wikipedia, Pentagonal tiling](https://en.wikipedia.org/wiki/Pentagonal_tiling); the page text was partly garbled, so groups marked "likely" are not firm). Types 1-5 are isohedral. Types 6-9 and 11-13 are 2-isohedral. Types 10, 14, 15 are 3-isohedral (chapter 2, three tiles).
  - Type 6 (Kershner): p2, 4 tiles per primitive cell, B+D=180°, 2B=E, edge-to-edge.
  - Types 7, 8 (Kershner): pgg (p2 if mirror-image tiles count as different), 8 tiles per primitive cell, b=c=d=e (plus angle sums), edge-to-edge.
  - Type 9 (Rice 1976-77), 11, 12, 13: 2-isohedral, p2/pgg-like. Types 11-13 are not edge-to-edge.
- **Polyforms** ([Myers, polyomino.org.uk](https://www.polyomino.org.uk/tiling/)): smallest anisohedral **polyomino has 8 cells (one shape, 2 orbits)**. Smallest **polyhex has 6 cells** (one, 2 orbits). Smallest **polyiamond has 9** (six shapes: five 2-orbit, one 4-orbit). Counts grow: 9-ominoes 9, 10-ominoes 44. Myers' lists are PostScript files I did not open, so I have no cell coordinates, groups or edge rules for them.

**The normaliser check.** Right: if Q (A to B) normalises the group Γ and Q² is in Γ, the tiling has a bigger symmetry group and is isohedral, so the app can already make it with one tile. Every published example above is anisohedral by the authors' claim, so none should fail this. I did not re-prove it per example.

**Fit to the grids**
- Polyforms sit exactly on the grids: the 8-omino on square, the 9-iamond on the triangle grid, the 6-hex as 36 triangles (fine grid optional). Q is then a grid isometry, so B's cells are exactly Q(A's cells).
- Pentagon types have free angles. Their gluing maps are rotations by arbitrary angles, so they do not sit on integer lattice cells. Whether a member with 60/90/120° angles exists per type: unchecked.
- A real limit: the repeat is a rectangle of W x H cells (square grid) and the group wrap is rectangular. Many polyomino tilings have a slanted period lattice. Those do not fit the square grid unless their period is rectangular. Unchecked for the 8-omino.
- Screen congruence needs the lattice metric kept true: with the Angle or Stretch sliders moved, B on screen is only an affine copy of A. Lock them like the groups with quarter turns do.

## 2. The code (read)
- **Two tiles today** (`03`, `13`, `19`): `S.count=2`; `S.s[k]` and `S.h[k]` per base cell; `fresh()` splits the N x N base cells between the species; `startTile` cuts along `half`. Shapes are independent: nothing links A to B. `19-one-tile-or-two.js` only switches modes.
- **Pairs** (`13`): `buildTriPair` sends each cell to the nearest copy of a seed; `exactCurve` then traces sides with `curveTopo`, snaps junctions, makes `bezLine` sides with partners, and `cellsFor` hands cells over. `plain:true` pairs (`hexDiamond`) skip the curve.
- **Push** (`10`): `field()` is a displacement symmetric under the group; `push` sends every base cell to `ownerAt(x-u,y-v)`. Any B placed relative to A moves by its own copy of the field, so congruence is lost.
- **Curves** (`11c`): `S.curve={sig,P,sm,sd,lp}`. `sd` = [species, partner side, map, reversed] and the partner may belong to the other species. `rigOf` is a union-find whose links carry **any map** (`rel(x,y,g)`); cycles give stabilisers (`rigProject`), and a cycle that is a pure translation marks the curve bad. Cells stay the truth: `cellsFor` gives each cell to the one copy whose polygon holds its centre, else the edit is refused. A curve counts only while `sig===cellSig()`; a push or Grow drops it silently.
- **Mirrors**: `mirrorOf` only compares two cells with the same base cell and opposite handedness; a Q link adds none.
- **Locking precedent**: `G.locked` (fp6m) already switches pushing off.

## 3. Options
**(a) Curve-driven.** Add `S.curve.q` plus cross links "B side j = Q(A side i)" fed to `rigOf` as extra `rel` calls; B's polygon is derived from A's. `cellsFor` and `curveApply` keep working. Needs: the sides cut at the same places on A and B (T-junctions in non-edge-to-edge tilings force a joint re-cut: the hard part), save field `curve.q` (optional, old pages ignore it), checks. Keeps: cells as truth, no gaps by construction, all of Curves and its point ties. Works: Curves (all point/handle edits), Paint, colour, exports. Push/Grow/Carve/smoothing: would drop the curve, so lock them in this mode (message "use Curves"); routing Push through curve points is a later extra. **Size L-XL, risk medium-high.**

**(b) Cell-driven.** After each cell edit, re-derive B as Q(A). A boundary move must be repeated at every boundary edge equivalent under Γ and Q. Cell edges are exact under integer Q, so it is possible in principle, but conflicting flips and drag speed (the target is p95 under 16 ms) are open. Push/Grow/Carve work, smoothing needs checking. **Size XL, risk high.** I would not start here.

**(c) Ready-made first.** A tool (like `tools/find_fine_pairs.py`) searches polyform tilings and bakes starts as plain two-tile cells (`plain`, `fixed`, `locked`-style), shown as cards in the Two tiles tab. Everything non-shaping works (paint, strokes, layers, colour, export, 3D, print, take apart). Sculpt tools are switched off with a plain message. **Size S-M, risk low.** Needs no new core rule. A later (a) can reuse the same starts.

## 4. Recommendation
Do (c), then (a). First step: a search for 2-orbit tilings of one polyform on the square grid with rectangular period (8-omino first), checking that no swap symmetry exists, then a "Two ways" card for it, locked and paintable. Owner sees a real anisohedral tiling in the app, coloured so the two placements read differently. If the 8-omino's period is slanted, start with the 6-hex or a 9-iamond on the triangle grid, which already uses a sheared lattice.

## 5. Not checked
- Heesch's tile shape; the 8-omino/6-hex/9-iamond shapes, periods and groups (I started a search script, it was too slow and I dropped it).
- Whether comp/same/inv in 01 are safe for non-integer Q (matters only for pentagon types).
- Whether smoothing (06) is equivariant under Q; whether `sd` partner maps must come from the group anywhere outside `rigOf`.
- Kershner's own edge conditions; Wikipedia's group column.
