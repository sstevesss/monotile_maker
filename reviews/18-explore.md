# Phase 18: exploring strips, spirals and curved spaces (Opus, 2026-12-20)

Owner, 2026-12-19: "explore 4, 6 and 7 and scope it out, as i'd like them too"; 2026-12-20: "Start exploring", plus a wide literature search with arXiv first (`18-explore-literature.md`). Nothing here is built.

Sketches: `shots/explore-spirals-discs-balls.png` and `shots/explore-strips.png`. All but the strips are **real app designs, only bent** (`tools/sketch_spirals_curved.py`).

## The main finding: most of this can be a way of looking, not a new kind of tile
The flat design stays exactly as it is; only the last step, putting it on the screen, bends it. Every tool then keeps working (sculpting, paint, photos, Undo, saving), because a tap on the bent picture is worked back to a point on the flat design.
Not proven yet: the pointer working backwards, brush size and Select handles on a bent view, and the real speed on a graphics card.

| | Spirals and rings | Curved: disc and ball | Strips |
|---|---|---|---|
| How | roll the plane up with the logarithm; a whole number of repeats (m, n) goes once round | fold every screen point into one corner triangle, read the flat design there | keep one row of a kind of repeat, let its outer edges go free |
| Which repeats | any that repeats by slides, so all 17 groups; shapes keep their angles, sizes shrink to the middle | those built on a triangle: tried p6m and p4; p3 and p6 should follow; not slides-only designs such as Cats | seven, each from an existing kind |
| Sculpting | yes | yes where the kind can be sculpted (p4 tried) | yes, and the top and bottom edges are free |
| What is new | one shader, the way back for the pointer, a small panel (arms, twist) | the same plus a colour plan (round a 5-way point four colours clash; the sketches use one colour) | a new "nothing here" part of the grid, seven cards |
| Never-repeating tilings | no (they have no slides) | no | no |
| Size | M | M for painting and sculpting in one colour, L with colours and all tools | M |
| Lasting use | high: works on every design, makes pictures people share | high as a picture; the ball less so unless it can be printed | medium: borders, washi tape, ring and bracelet prints |

**Speed, measured:** both bendings as a shader at 1600 x 1000, without a graphics card: spiral 10 ms a frame (95%: 12), disc 30 (40). The target is 16, so a computer without a graphics card would need a coarser disc while dragging. With one it should be far quicker; not measured.

**Rougher than the real thing:** on the disc and ball the triangle is stretched in straight lines, so shapes are slightly off near its corners. A truer map exists (see the literature notes).

## Not the same thing
- **Spirals with tiles all the same size** (Voderberg's) are real new tilings, not a view. Each needs its own special tile. A card in Unsculptables at most.
- **Escher's own Circle Limit fish** use groups with no flat partner. The folding method draws them, but they would need their own starting tile: L.

## Suggested order
1. **Spiral view** on every repeating design (prototype first: view and pointer only).
2. **Disc and ball** on the same machinery.
3. **Strips**, with the ring as their closed form.
