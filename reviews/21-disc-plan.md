# Phase 21: a livelier disc (plan, 2026-12-30)

Built from: `R4b-lightning-review.md` parts L2 and L3 (branch `project-thread-fs8sop`: the turn rule and the plain fit; our own working),
CODE-NOTES "Phase 18c step 2". Files: `07a-disc.js`, the disc's controls in `07b-spiral.js` and `page.html`.

## 1. Which numbers each kind of repeat allows
The disc is cut into copies of one triangle with angles pi/p, pi/2 and pi/4 (square lattice, `pf` = 4) or pi/3 (six-sided, `pf` = 6). Going once
round the middle of the disc turns the flat pattern by p/pf of a full turn. What is left over after whole turns must be a turn the design already
has at that place, or a cut shows. So **the code asks the pattern itself**: the left-over turn, written in the lattice, must be one of its own
operations (`spdTurnOk`), not a table of names. A table for reading only:

| Turns the kind has | Square lattice | Six-sided lattice |
|---|---|---|
| none (Slide, Glide, straight mirrors) | 4 (Even), 8, 12 | 6 (Even), 12, 18 |
| half turns | also 6, 10 | also 9, 15 |
| third turns | - | also 8, 10, 14, 16 |
| quarter turns | every whole number from 4 to 12 | - |
| sixth turns | - | every whole number from 6 to 18 |

- These are "times the corner goes round". The number **shown** is how many tiles really meet in the middle: tiles at that place in the flat
  pattern x p / pf. Cats (3 tiles meet, six-sided) shows 3, 6, 9. When two steps would show one number, the plainer one is kept.
- The top is three times round (12 or 18). Tried to four times: the middle is one big blot, and thin seams of the picture show there as a star.
- **No kind allows none**: whole multiples need no turn. Kinds without turns just have fewer stops, and the tooltip says why.
- The middle must sit on a turning point for the in-between steps; the one where most tiles meet, nearest the usual middle.
- Even (4,4,4 / 6,4,3) stays as the lowest stop.

## 2. Tile colours on the in-between steps
The shapes and paint survive a turn, the tile colours usually do not (quarter turn: four tiles, four colours). There the disc colours whole
families of tiles that the turn carries into one another alike, chosen so that as few neighbours as possible match (`spdInk`, through `render`'s
`tint`). Designs whose colours already fit keep them. The flat design is not changed.

## 3. Drawing across a turn
On the in-between steps the lattice place under the pointer jumps by a turn (a real operation of the pattern) along a line out of each corner.
Nothing shows, but a stroke must not jump. So the way along a line carries a **sheet**: which operation to apply so the numbers go on smoothly
(`spdWalk`). The old steps keep the old code, number for number.

## 4. Saved designs
`st` 1 (Many meet) = twice the flat number, 2 (Even) = the flat number: the old tables and code, same picture. Other steps add `mt` (p);
an older page ignores it and shows Many meet.

## 5. Flowing (21b)
A number in between is always torn, so it is never drawn. Two tries, both made only of whole pictures: (a) cross-fade; (b) the new disc opens from
the middle over the old one. Result: see the end.
