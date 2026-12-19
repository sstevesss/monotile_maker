# Phase 16 step 3: seven more exact tilings (plan, Opus, 2026-12-19)

Owner, 2026-12-19, while Kepler was being finished: "im going to the shops so feel free to keep going on the next one or two things while im gone".
Starts only when step 2c (`16-kepler-finish-plan.md`) is done and checked. Not pushed until the owner has tried it.

The geometry is worked out and tested: `tools/sketch_exact_tilings.py` (picture `reviews/shots/exact-next-seven.png`). For each, the areas add up to the repeat to
9 decimals and 3,000 random points were each covered once. All copy maps are whole numbers. Port the formulas, not typed-in decimals.

| Key | Nickname | Plain name | Maths | Orbifold | Tiles in a repeat | Corner angle | Spin turns |
|---|---|---|---|---|---|---|---|
| `x31212` | Portholes | 12-gons and triangles | 3.12.12 | *632 | 1 + 2 | 60 | 6 |
| `x3464` | Garland | Hexagons, squares, triangles | 3.4.6.4 | *632 | 1 + 3 + 2 | 60 | 6 |
| `x33336` | Catherine wheel | Hexagons ringed by triangles | 3.3.3.3.6 | 632 | 1 + 8 (two kinds of place: 6 and 2, one shape) | 60 | 6 |
| `x33434` | Tumblers | Tilted squares and triangles | 3.3.4.3.4 | 4*2 | 2 + 4 | 90 | 4 |
| `xcairo` | Cairo | Street-paving pentagons | V3.3.4.3.4 | 4*2 | 4 | 90 | 4 |
| `xfloret` | Floret | Petal pentagons | V3.3.3.3.6 | 632 | 6 | 60 | 6 |
| `xkites` | Kite rings | Six-kite rings | V3.4.6.4 | *632 | 6 | 60 | 6 |

(The nicknames are Opus's; the owner may change them. "Cairo" and "floret" are the tilings' own usual names. Kepler drew the first four's family in 1619: say so in
the tooltips of those four only. Maths line for the last three: the V means "made by joining the middles of" the tiling named after it; explain in the tooltip.)

## What needs care
- **Corner angle 90** for two of them: the angle is per grid today (`FIXED.angle`), so it must come from the kind.
- **`x33336`'s triangles:** all 8 are the same shape, but a sixth turn carries only 6 into each other and the other 2 into each other. No symmetry links the two sets. For **Inside** and
  **Flow**, linking all 8 needs a turn that is not about the pattern's centre, perhaps not whole-number. Try it: the triangles' corners all lie on one smaller triangle grid, so a
  whole-number map may exist. If not, treat them as two shapes and say so on the card ("two kinds of triangle").
- **`x33434`'s two squares** are linked by a flip (a glide), so art on one shows mirrored on the other in Inside and Flow. The same goes for Cairo: its four pentagons are linked by quarter turns, which is fine.
- **Colours:** up to 9 tiles in a repeat. Tiles that touch along a side must never share a colour (check it for all eight tilings). Keep the family look: one colour family per shape.
- **Modes that do nothing:** when a mode gives the same result as another for a tiling, still show it, but do not claim otherwise in the tooltips.
- Library: the "Exact shapes" group then holds eight cards. Order: Carousel, Portholes, Garland, Catherine wheel, Tumblers, Cairo, Floret, Kite rings. Pictures by `tools/make_repeats.py`.

## Checks
Loop the existing exact-shape checks over all eight: areas, one owner per random point, `ownerAt` and `copiesIn` agree, each mode by pixels (Spin by its own number of turns), file
round trip, no two touching tiles the same colour, the cards and search words. Speed for the busiest one (`x33336`, 9 tiles) with 300 Spin strokes, p95 under 16 ms. Full run at the end; no
existing fingerprint re-recorded. Page size before and after. Pictures: each tiling plain and with one Matching and one Spin stroke, plus a corner of each at 400% (a sheet), and the tab on desktop and phone.
