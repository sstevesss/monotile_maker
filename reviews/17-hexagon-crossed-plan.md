# Phase 17: Hexagon crossed flip-slides on the triangle grid (key `tpgg`)

Owner, 2026-12-19: "Start it". The square version is `pgg` (Herringbone). This is the fourth hexagon kind beside `tp1`, `tp2`, `tpg` (phase 14, `reviews/14-hexagon-slides-plan.md`); copy how those are wired.

## Geometry (worked out and tested by Opus)
Same starting tile as tp1/tp2/tpg: the regular hexagon of side r = T/3 centred at (r,0), T = Detail (18/36/72).
A search of every pgg group on the hexagon pattern found exactly two kinds with the hexagon as the tile:
- **Kind 1 (build this):** glides both ways and a half turn each touch the tile. Smallest repeat 3r x 2√3 r, as a plain W x H repeat **T x 4T with 12 maps** (6 flipped, 3 half turns).
- Kind 2 (**build this too**, owner 2026-12-19: "do both ways you can do it"; see "The second kind" below).

`tpgg:T=>{const r=T/3;return {W:T,H:4*T,ops:closure(T,4*T,[[-1,0,0,-1,0,r],[1,0,1,-1,0,3*r],[1,0,0,1,-2*r,4*r]])};}`
- half turn x -> (0,r)-x; glide along the grid lines (u,v) -> (u+v, 3r-v); glide across them (u,v) -> (r-u-v, 2r+v) comes out of the closure as a product; slides (3r,0) and (-2r,4r).
- Tested at T = 18, 36, 72: 12 maps, 216/864/3456 cells in the tile, every triangle of the repeat covered exactly once, whole numbers throughout.
- ROADMAP's phase 14 note says the glide across "cuts triangles". That is **wrong**: the map is whole-number with determinant -1, so it carries triangles to triangles, and a glide fixes nothing. Correct the note.
- Which side fits which (sector numbers of the phase 14 push check, 0 = offset (r,-r/2), going round): **0 with 4** (glide along), **2 with 5** (glide across), **1 with itself and 3 with itself** (half turns about their middles, so those sides stay S-shaped).

Colours: 12 maps, so it needs a plan, or touching tiles may match. The honeycomb's three-colouring is `mod(v/r,3)` of the copy's hexagon centre: `paint4 = ops.map(o => mod(Math.round(ap(o,r,0)[1]/r),3))`. It fits the repeat. Prove by a check that no two touching starting hexagons share a colour, with one and with two tiles.

## Names
Nickname **Bumble** (sits with Waggle and Bee line), plain name **Hexagon crossed flip-slides**, code `pgg`, Conway `22x`. Tooltip in the style of its neighbours: "Copies of a hexagon are flipped and slid both ways, and turned upside down. Uses a grid of triangles".
The plain name must fit two lines on a phone card; if it does not, say so and propose a shorter one.

## Wire it up
Every place `tpg` appears (`grep -n tpg src tests tools`): `groups`, `names`, `start()`, hidden `#sym` option, pattern-page card, `REP_GROUPS` ("With mirrors", after tpg), library picture (`tools/make_repeats.py`, drawn straight, warm = slid or turned, blue = flipped; only one new line in 28b, the others byte for byte), search words, lists in the checks and bench. Never change `base()` order.

## Checks
- Add `tpgg` to the "hexagon slides" part wherever tpg is: kinds at 18/36/72 with one and two tiles (12 maps, 3 half turns, 6 flipped), file and link round trip, Detail changes, library pick and Undo, Find anything.
- Real-mouse push: side 0 changes sides 0 and 4 only; side 2 changes 2 and 5 only; side 1 changes only itself, gaining as much as it loses.
- Colour check above. Turning-point marks (2-fold only), no mirror marks (`MIRROR_SYMS` unchanged).
- Paint: a stroke across an edge shows on every copy, flipped copies flipped.
- Golden: add only the missing `tpgg` labels (`--record-fine` adds missing fp*/tp* labels); every existing entry unchanged. If Surprise me's new kind shifts a seeded check, say which and re-seed that check, never the golden files.
- Bench rows beside tp1/tp2/tpg. The repeat is twice as long as tpg's: measure a push drag, a paint drag and memory of the repeat picture at Detail 72, at 100% zoom and zoomed out. Target p95 under 16 ms a frame. If it misses, stop and say so.
- Pictures in `reviews/shots/`: `bumble-plain.png`, `bumble-pushed.png`, `bumble-painted.png`, `bumble-card-desktop.png`, `bumble-card-phone.png`, and a corner at 400%.

## Notes
CODE-NOTES, ROADMAP (row 17 and the corrected phase 14 sentence), HANDOVER: "built, not pushed". README is left for the push.

## The second kind (key `tpgg2`; owner: "do both ways you can do it")
Build it after `tpgg` works, in its own commit, with everything above applied to it as well.

`tpgg2:T=>{const r=T/3;return {W:2*T,H:4*T,ops:closure(2*T,4*T,[[-1,0,0,-1,3*r,r],[1,0,1,-1,3*r,0],[1,0,0,1,-r,2*r]])};}`
- Smallest repeat 6r x √3 r, as a plain repeat 2T x 4T: **24 maps, 12 flipped, 6 half turns**. Tested at T = 18, 36, 72: 216/864/3456 cells, every triangle covered exactly once.
- Which side fits which: **0 with itself and 1 with itself** (half turns), **2 with 5** (a plain slide), **3 with 4** (flip-slide). Push checks: side 2 changes 2 and 5 only; side 3 changes 3 and 4 only; side 0 only itself.
- Colours: the same `mod(v/r,3)` plan fits its repeat too.
- Names: nickname **Busy bee**, plain name **Hexagon flip-slides + half turns** (if it needs three lines on a phone card: "Hexagon flips + half turns"), code `pgg`, Conway `22x`. Tooltip: "Copies of a hexagon slide one way, and are flipped or turned upside down the other way. Uses a grid of triangles". In "With mirrors", right after `tpgg`.
- The library pictures of the two must look clearly different side by side; look at both at card size.
- Twice the table of `tpgg`: measure it the same way, and stop and say so if a frame's p95 passes 16 ms at Detail 72.
- A check proves they are really two kinds: at one Detail, the set of neighbour relations (slide, half turn, flip-slide) round the starting hexagon differs.
- Check that nothing reads a kind's key in a way a trailing digit would break (file reading, links, `data-sym`, picture keys).
