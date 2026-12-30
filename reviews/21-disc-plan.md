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
the middle over the old one. **Kept: (b).** In (a) the two pictures lie over each other half way and turn to mud: no tile can be read, which is as bad as
torn. In (b) every dot of every frame belongs to one whole picture, and the eye follows the edge outwards. 420 ms, eased; a drag, a new size or
another step ends it at once; with "less motion" asked for in the system there is none.

## 6. The swirl (21c): scope only
**What was asked:** drag a point and the pattern shears, still fitting. There are two honest ways to read that.

1. **A true shear (not worth it).** The disc is made from one triangle, and a triangle with fixed corner angles cannot be sheared: there is only one of
   it. A shear needs a bigger, looser piece with four turning points instead of three, so the design loses its quarter, third or sixth turns, and Cats, Hearts and
   others would not fit at all. The map would no longer be one fitted row of ten numbers but one found afresh for every place of the pointer, and that
   search has to finish inside a frame. New maths, new proofs, and only for plain and half-turn designs. Weeks, not days.
2. **A whirl of the finished picture (possible, medium).** The disc is turned by an angle that is greatest in the middle and nothing at the rim, like
   stirred coffee. Any smooth one-to-one bending keeps neighbours touching, so there can be no gap, for every kind and every step.
   What it takes: one more bend before the map in the shader and the same in `spdRaw` (with its derivatives), and its exact way back. Drawing, picking and
   Undo already go through those two doors, so they would follow. What does not come free: the view is no longer even in all directions, so the brush ring, the select box and
   the grow and carve circles, all worked out as "a turn plus a size", would be off by the squash and need a fix each; and strong whirls draw tiles out into threads, so a
   limit (about one full turn) is needed. One step of about the size of 21a, plus checks.

**Worth it?** Not now. The first is far too dear for what it shows. The second is fun for a minute, but it breaks what makes the disc lovely (shapes keep their
angles), and it is a novelty of the kind that has lost interest before. If it is wanted: build way 2 as a look-only play (hold and drag, springs back on letting go), which needs none of the tool work and is about a third of the job.

## 7. Numbers
- Joins: 615 combinations of ready design, size and step looked at once by script (every repeating design; first, second and last size; every step): no bad join, no colour that disagrees. The check keeps 8 designs of this.
  Error of the map along the joining side: under 1e-12 of a repeat (the limit in the check is 1e-9).
- Old steps, old page against new, 4 designs x 2 steps, 250,000 dots each: at most 28 dots differ, by at most 2 of 255.
- Speed with a graphics card, 1600 x 1000 (gap between frames, 95 of 100 under): push and pan 16.7 to 16.8 ms, as before; the flow 16.7 ms. The pencil's hover, which was 67 to 83 ms on the disc before
  this phase, is now 16.8 to 33 ms (the ghost rings' way back: longer steps, one try, given up in tiles too small to show a ring). Drawing: from 67 to 17 to 33 ms.
- Found on the way: on a turned step a picked stroke could jump about 100 px at the first move of a drag (`spdHeld`, `spdRepick`); fixed, with a check.
- The fix pass after the picky look: Leaves at 14 could freeze the page for a minute or crash the tab (a place that was not a number, halved for ever); the slider's arrow keys nudged a picked object; the slider was
  16 px high on phones, now 44; it has a mark for each stop. The new checks fail on the page before the fix.
- Left as they are: at the high steps a dark smudge where the tile outlines meet (they are part of the stretched picture; 12 on Leaves always had a small one) and big hubs in the middle.

## 8. Read afterwards: Chang, Gotsman and Hormann 2026
"Real-Time Conformal Maps and Parameterizations", Computer Graphics Forum, https://doi.org/10.1111/cgf.70310. Read whole except the appendices; nothing of it is used, so no Further reading entry.

**What it does.** It fills both shapes with small triangles and works out beforehand, for every corner of them, how strongly each bit of the edge "is felt" there. After that, choosing which inside point and which edge point go where gives the
angle-keeping map between the shapes at once. It never passes through a disc, which is where long thin parts get crushed.

**What they measured** (C++, Apple M3 laptop). Getting ready: gingerbread man 0.12 s (500 edge points), heart 1.6 s (1000), maple leaf 33 s (3200, out of memory). A change of point: 0.06 to 0.4 ms for the edge, 0.8 to 23 ms for the inside.
On a narrow V it looks the same as the true answer where three rivals fail. The error falls about as 1 / edge points (seen in their tests, not proved).

**For us (my judgement, nothing tried):**
- **Flow between arrangements: no.** That is a change of the pattern's own triangle, not of the outline, and our ten numbers are already far more exact.
- **Swirl: no.** All its maps keep angles; on the disc they are just the pan we have. A shear is exactly what it cannot do.
- **Circle Limit in any shape: a part of it, perhaps.** We cannot skip the disc, because our pattern lives there. But the same stored numbers give a good map centred on *any* point, so also one centred in a cat's tail. That is the
  "second map in the tail" that review L1 named as a possible full cure. It would also let the owner drag the pattern about inside the shape. Joining the maps is still our own work: from one to the next is a pan of the disc, tracked exactly.
- **What speaks against it.** Between the small triangles the map is straight pieces, so tiny tiles at the edge would show kinks, and its accuracy (about that of L1's "averaging") is below the lightning fit's on a heart.
  The stored numbers are big: by my sum about 50 MB for the gingerbread man and 700 MB for the heart as they set it up, so we would have to stay near 300 to 500 edge points. It also needs a mesh maker and a solver, written by us or a library.
- **Cost, a guess:** a try-out on the cat's tail is a small job of its own; the whole feature is about as big as L1 was judged. **Advice:** if L1 is built, keep the lightning fit for plain shapes and try this only for tails.
