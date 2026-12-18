# Phase 13 step 3: straight pairs and twelve-sided shapes on Fine triangles (plan, 2026-12-18)

Planner (Opus) for builder (Sonnet). Two parts: 3a finds and shows candidates (no change to the app); the owner picks;
3b builds the picked ones. Lean: the credit is capped, no extras.

## What cannot be done, and why (worked out before planning)
- **The Archimedean twelve-sided tilings cannot be Two tiles.** 4.6.12 needs three kinds of tile (square, hexagon,
  dodecagon). 3.12.12 has two kinds, but every group here with third or sixth turns needs its turning points on corners,
  never inside a tile (CLAUDE.md, the core model), and a 3.12.12 corner joins two dodecagons and a triangle, which no
  third turn can map onto each other. No convex twelve-sided tile can come from Two tiles at all: the pair builder
  (`buildTriPair`, a power diagram) only makes convex pieces, and convex dodecagons only tile in the 3.12.12 arrangement.
- So "twelve-sided shapes" here means **non-convex** twelve-sided tiles with straight sides in the 30-degree directions
  (each side of the fp3 hexagon bent once, stars with blunt points and the like), offered as starting shapes, not pairs.

## 3a: find and show candidates (no change to `src/`)
A Playwright script in `tools/` (like `make_starters.py --shots`) that drives the built page:
1. **Pairs.** For `fp3`, `fp6`, `fp31m` at Detail 90: put a temporary entry in `TFAMILIES` (`{sym, size, seeds}`) with
   seeds A and B chosen from the fine grid's special points inside one repeat (coarse corners, triangle middles, edge
   middles: lattice multiples of 6, +2/+4, +3), never on a turning point, and A's share at 20/35/50/65/80. Build it as
   `pickFamily` does. Keep a result only if, in both tiles, merging points that lie on one straight line leaves at most 12
   sides (so the outline is truly straight on the cells, no zigzag), both tiles are one piece, and no gaps. Drop results
   that are the same picture as one already kept (same side counts and angles, turned or mirrored).
2. **Twelve-sided starts** for `fp3` and `fp6` with one tile: take the starting tile's matched sides and bend each pair
   once, at the middle, along a 30-degree line (the partner side bent the matching way, so it still tiles), at two or three
   bend depths; also any other non-convex 12-sided shapes that fall out of step 1 with one tile's share near 100%.
3. A contact sheet `mockups/fine-pairs.html` (pictures only, light look): each candidate as a small patch of pattern with
   its two tiles' side counts, A's share and kind of repeat. At most about 30 pictures; best first.

## The owner picks (stop here and report)

## 3b: build the picked ones
- Pairs: entries in `TFAMILIES` with the fine `sym`. Since their sides are on cell edges, try them without `exactTile`'s
  curve first; keep the curve only if the picture is better with it. Hooks as in phase 10: `pickFamily`, `untouched`,
  `resizeFamily`, `#family`, `REP_GROUPS` Pairs row (and the Two tiles tab), tooltips in the TIPS tables, pictures by
  `tools/make_repeats.py` (only new lines of `28b` may change).
- Twelve-sided starts: a "Start shape" choice for the fine kinds (`FINE.start` grows a list), shown where the starting
  shape is chosen today; New and Reset to roundest ask first as they do now. Never change `base()` order.
- Checks (new `# ----- fine pairs` part): every new pair at every Detail and the sizes it allows: gap-free, copies agree,
  one piece, A's share within 4%, the side count it was picked for; every new start: straight (counted corners), gap-free,
  near the middle; library pick + Undo; real-mouse push/grow/smooth stays gap-free; file and link round trip; resize.
  `golden_tri.json`: only new labels (`--record-fine`). Every other fingerprint must still match.
- Bench: `bench_fine.py` row for building each new pair at Detail 180 (one-off, should stay under about 100 ms).

## Rules
Edit `src/`, `python build.py`, commit `index.html` with `src/`, commit per item, messages ending with the attribution
line. Never push. Square, triangle and existing fine results stay bit-identical. Relevant parts of `check.py` while
working; the full run once at the end (known flaky parts: see `HANDOVER.md`). If something is hard, stop and report.
Report: what was built, side counts, check counts and failures, timings, commits.

## Owner's pick (2026-12-18): only "Hexagon and diamond"
From the sheet: Fine third turns (`fp3`), tile A six-sided (all corners 120), tile B a 60/120 diamond, A's share 25% (75% is the
same picture with the roles swapped). Seeds at Detail 90 (W 90), e.g. A (2,2), B (8,86); 41 seed pairs give it. It exists only at
that share, so it is a fixed pair (like Triangle checkerboard, `fixed:true`, no slider). No twelve-sided starts, no other pairs.
The search said "regular hexagon"; its shortest-side figure (15%) suggests the hexagon's sides may alternate long and short:
measure and say which.
