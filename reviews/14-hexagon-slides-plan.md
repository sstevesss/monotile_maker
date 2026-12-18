# Phase 14: Slide, Half turns and Flip-slides on the triangle grid (plan, 2026-12-18)

Planner (Opus) for builder (Sonnet). Owner's ask, 2026-12-18, after learning that the triangle grids only have turning and mirror
kinds: "can we do that?" then "Yes, add both" (with the straight library pictures). Lean: the credit is capped, no extras.
Comes after the straight library pictures are merged, so the new cards are drawn straight from the start.

## Why
A hexagon tile whose copies only slide (or half-turn, or flip-slide) has three pairs of opposite sides that move independently:
the classic way to draw Escher-style hexagon creatures. Third turns ties the sides together in threes, and on the square grid
(corner angle 60) one of the hexagon's three side directions always zigzags. On the triangle grid all three run along cell edges.

## The three new kinds (`TRIANGLE.groups`, `src/js/02-grid-triangle.js`; names unique across grids, e.g. `tp1`, `tp2`, `tpg`)
Lattice coordinates as in the file (60 degrees, `R3`, `MX`). The starting tile for all three: the regular hexagon p3 starts with
(side r = W/3 for tp1), sides along grid lines; work out the matching hexagon for the others. Its cell count should match p3's at
the same Detail (2T*T/3 at T = 18/36/72), so tiles feel the same size.
- **tp1, Slide.** The hexagons' centres form a lattice spanned by (2r,-r) and (r,r); (3r,0) and (0,3r) are in it, so W = H = 3r = T
  and `ops = [I, T(r,r), T(2r,2r)]` (pure translations inside the repeat, as `cm` uses one). Check: 6r*r cells per tile.
- **tp2, Half turns.** Half turn `[-1,0,0,-1,a,b]` maps triangles onto triangles. The hexagon's own middle must not be a half-turn
  point (it would be inside the tile): put the half-turn points on the middles of sides and on corners. One way: hexagon lattice
  L = Za + Zb, the group's lattice L' = Z(2a) + Zb (index 2), half-turn point at a/2; then the copies' middles are all of L and the
  half-turn points are side middles and corners only. Pick W x H (e.g. 2*3r x 3r, like square p2's 2N x N) that holds L'.
- **tpg, Flip-slides.** A glide: `MX` (mirror along a grid line) followed by a slide along that line by half a repeat. Its line must be
  a grid line (v whole), so it maps cells onto cells; a glide has no fixed points, so a tile may cross its line. The straight hexagon
  honeycomb has such glides (parallel to its sides, halfway between its mirror lines): choose r so that line is a grid line.
- **tpgg (only if it costs little after tpg):** glides both along grid lines and across them (perpendicular to (1,0) is (-1,2)); needs a
  repeat that holds the rectangular lattice (W, 2W). Leave it out and say so if it gets fiddly.
- Not in this phase: the same kinds on Fine triangles (the owner may ask after trying these); mirror kinds (honeycomb mirrors cut hexagons).

## Hooks (as for every new kind; see phase 9 and phase 13 step 1 in ROADMAP/CODE-NOTES)
`names` (plain words, tooltip ends "Uses a grid of triangles"; card names must not clash with the square "Slide"/"Half turns", e.g.
"Hexagon slide", "Hexagon half turns", "Hexagon flip-slides": the owner may rename), `start(Gr)`, the hidden `#sym` options, cards in
the "Slide and turn" group (and where the square pg sits for flips), `REP_GROUPS` (28d) and the Repeat library, pictures by
`tools/make_repeats.py` (only new lines of `28b` change), Find anything (by label), the slots (`slots`) per kind. Two tiles on them:
must work like the other triangle kinds (`fresh` with two tiles). Corner angle stays 60 (not `FREE_ANGLE`); Stretch as the grid allows.

## Checks
- The generic grid check (it loops over `GRIDS`) covers gap-free, copies agree, no cell mapped onto itself: make sure it runs the new kinds.
- New part `# ----- hexagon slides`: each kind at 18/36/72, one and two tiles: start is a straight hexagon (6 counted corners, all 120),
  near the middle, gap-free; real-mouse push moves one pair of opposite sides only (tp1: the opposite side follows by a slide, not a
  turn); file and link round trip; Detail change; library pick + Undo.
- Mirror marks: none on these kinds (no mirrors); `MIRROR_SYMS` unchanged.
- `golden_tri.json`: only new labelled entries (extend the fine-style "add only missing labels" record if needed); every existing
  fingerprint unchanged. Surprise me draws from every kind, so its seeded checks shift: re-seed them as step 1.5b did, and say so.
- Bench: `bench.py` rows `72 tp1`, `72 tp2`, `72 tpg` like the `72 p3` row; push p95 should match p3's.

## Rules
Edit `src/`, `python build.py`, commit `index.html` with `src/`, commit per item, messages ending with the attribution line. Never
push. Square, triangle and fine results stay bit-identical. Relevant parts while working; the full `python tests/check.py` once at the
end (known flaky parts: `HANDOVER.md`). If something is hard, stop and report. Notes: ROADMAP.md, CODE-NOTES.md, HANDOVER.md.
Report: what was built, the ops and repeat sizes chosen, cell counts, check counts and failures, timings, commits.
