# Phase 18d step 3: strips as rings, and long pictures (plan, 2026-12-23)

Owner: "carry on" with the last strips step. Read first: CODE-NOTES "Phase 18d" (all parts) and "Phase 18b"; `src/js/02e-grid-strip.js`, `src/js/07b-spiral.js`, `src/js/32-export-window.js`.

## A. Rings
**What the person gets.** On a strip the **Curved** button bends the strip into one ring, tops outwards, whole number of tiles, no seam. Every tool that works in the Curved view works on it. The bar shows only: Tiles round (- number +), Tops outside / Tops inside, Flat view. The other kinds (one centre, two centres, ball, disc) are hidden on a strip.

**The map** is the one there is (kind `rings`, V = m whole repeats along the strip): height in the strip becomes distance from the middle, x goes round clockwise. A strip needs four things more:
1. **One row only.** The texture repeats, so without a stop the ring would come back again and again, inwards and outwards. The shader gets the window [G.top, G.bot) and paints plain background outside it (only on strips; other kinds must come out pixel for pixel as now).
2. **The atlas holds the row's own window.** Today it is drawn from y = 0 to H, and a strip draws only row 0, so what stands above y = 0 would be missing. On a strip: one repeat high (PH = 1), drawn with the window's top at the atlas's top, and the same shift in the shader's numbers. A tall strip makes a tall atlas: keep the cells sharp enough (say what you get at tall = 0, 2, 8).
3. **Where the ring lies.** The radius at height y is rim * exp(2 pi (yTop - y) / length of V, in screen metric). Keep one stored height, in tile units (like `stripMidT`), that lies on the rim circle; the rim is about 0.88 of the free half height, clear of the bars. It is set when the ring is switched on, by Fit, by Tiles round, Tops, and on opening a file; never during a drag, so nothing jumps under the pointer.
4. **Tiles round.** Count tiles, not repeats: steps are the whole repeats whose colours also come back (`good`), from 3 tiles to 48. On opening pick the number that gives a nice ring: near 12 for a plain strip, more for a tall one, so that the hole is at least about a quarter of the rim. `spTable` looks 12 repeats ahead: widen it for strips only.
**Tops inside** is the same map with V turned round (V = -m repeats): a turn, never a mirror image, so letters stay readable.

**Remembering.** `tileMeta.spiral` with kind `rings`, m, and `in:1` for tops inside. `spiralRead` stays strict: m up to 48 only together with a strip, else as today. The device's memory (`monotile-spiral`) is not touched by a strip. Going from a strip to another repeat, or the other way, with Curved on: back to flat, no message needed.
**Press outside the ring**: the sentence `STRIP_HIDDEN`. Air inside the window: as on the flat strip.
**A saved picture** of the ring: `spiralPicture`, same map; look at the seam where the ends meet and at the edge of the hole, enlarged.

## B. Long pictures
A new line in the Share window, on strips only: **Long strip** ("a border, tape or bookmark"). Choices:
- **Made for**: Washi tape (15 mm high, about 25 cm long), Bookmark (40 mm high, about 15 cm long), Page border, A4 wide (20 mm high, about 19 cm long), My own size.
- **Height** in mm (5 to 300) and **Tiles** (how many along). Changing one of the ready sizes makes it My own size.
- **Background**: see-through (default) or white.
Height is from the lowest to the highest point of the row, plus a hair of air. The length follows from the number of tiles, always a whole number of colour repeats, so **the ends meet** when copies are laid end to end: the first and last pixel columns join. Say it: "18 tiles, 252 x 15 mm. The ends meet, so copies can be laid end to end."
300 dots per inch, less when a side would pass 16,000 pixels or the whole 100 million (say so in the line). The PNG carries its size (a `pHYs` chunk, written by us, with its CRC), so it prints at the right size. File `monotile-strip-252x15mm.png`.
Drawn by the same `render` as `printCanvas(fresh)`, flat, whatever the view on screen is turned or stretched to: rot 0, Stretch kept.
The preview shows the whole strip, wide and low.

## Watch
- `stripNo('The Curved view')` goes; the other closed features stay as they are. Night tiles, Look, One tile, Metamorphosis next to a ring: as with other curved views.
- Undo, growing air (`stripRaise`, `stripShrink`) while the ring is on: G changes, so everything keyed on G is worked out again; the picture must not move.
- Jumps: the row is the tile and its image; the image lies inwards.
- Phones: the bar's few buttons fit 390 px, the ring lies clear of it.
- Tooltips for every control; Find anything: "ring circle wreath plate" and "border tape bookmark frieze".
- Credit: nothing new is used (the map is the one already credited).

## Proof (new parts "strips as rings", "strips: long pictures")
1. For all seven kinds: screen point to lattice and back within 0.01 px; a stroke once round is one stroke that closes; pushes, Grow, Carve, paint, Text, Select by real mouse on a tile at the top, side and bottom of the ring; tile whole; Undo exact.
2. No second ring: pixels outside the window are background; the angle where the ends meet shows no seam (compare columns of a picture turned by one repeat).
3. Tops inside is not mirrored (paint an F).
4. Growing the air in a drag on the ring moves no pixel elsewhere.
5. Files, My designs, reload; damaged `in` or m ignored; old designs open as before.
6. The other curved kinds and all golden files unchanged (hash of pictures on p1, p6, two tiles, before and after).
7. Long picture: size in pixels and mm right, `pHYs` read back, first and last columns join (tile the picture twice and compare the joint with the inside of the strip), see-through where there is no tile, tall and jump strips not cut off, all seven kinds.
Speed: a push and a stroke on a painted ring, p95 under 16 ms with the graphics card; without it no slower than Rings on an ordinary repeat.
Pictures `reviews/shots/strips-ring-*.png` and `strips-long-*.png`: Hop, Step, Spinning jump, one tall, one painted, tops inside, phone, the Share window. Look at every one, and zoom in.

## Order (commit after each, local only)
(a) ring map, atlas, one row, fit; (b) bar, tiles round, tops, remembering, tools; (c) long pictures; (d) checks, CODE-NOTES, ROADMAP, HANDOVER, pictures.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
