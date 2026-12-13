# What is special about repeating tiles: a starter document

For thinking up Explore tools that could only exist in an app about these tiles. One-tile patterns first, then two-tile, then how this app stores them.
"Kind" = kind of repeat (wallpaper group). "Copy" = one placed tile. Written from general knowledge, not looked up, then checked by a second reader (2026-12-13) and corrected: if an idea leans on a line, test that line first.

## A. Every repeating tile (one shape)
1. **Area never changes.** Tile area = area of the repeating block / copies in it. Push as you like: what one side gains, another loses.
2. **One edge is two edges.** Each stretch of outline belongs to a partner stretch, on this copy or the next. You only ever design half an outline.
3. **How partners are related** has just a few types: slid (T), turned a half turn about the side's own middle (C), a side turned a third, quarter or sixth onto
   the next side (C3, C4, C6), flipped and slid (G), or lying on a mirror (always straight). Going round the tile and writing the letters gives its Heesch code, such as TTTT,
   TCCTCC, CCC, C4C4C4C4, TGTG. There are exactly 28 for tiles with no symmetry of their own in patterns without mirrors. So every tile here has a "species name".
4. **Slide-only tiles**: the outline always splits into two or three pairs of matching slid sides: a square or a hexagon in disguise, however wild it looks.
5. **Corners have a budget.** A tile has 3, 4, 5 or 6 true neighbours-by-side, never 7 or more, when every copy plays the same part. If v copies meet at each corner,
   the sum over the tile's corners of (1/2 - 1/v) is exactly 1. Only 11 layouts satisfy it (the Laves nets). Two copies may touch along more than one stretch.
6. **Neighbours change in jumps.** Where four copies meet at a point, a tiny push splits it into two three-way corners with a new short side between: two
   copies that only touched at a point become neighbours, and the pair across from them parts. The kind of repeat stays the same; the net changes.
7. **The plainest is the honeycomb.** Of all ways to divide the plane into equal areas, regular hexagons have the least edge (Hales, 1999). For area 1: hexagon 3.72, square 4, yours more.
   There is no longest: a tile can be as long and twisted as you like with the same area.
8. **A tile can be wider than its own repeat.** Then it must curl round its neighbours, and its copies reach through one another like hooks.

## B. Cutting and rearranging
9. **Same kind, same size: same pieces.** Take any two tiles with the same kind, the same repeating block and the same turning points and mirrors (say, your dragon and the plain square it started as). Lay one pattern over the
   other: the crossings cut your tile into pieces which, moved by the pattern's own slides, turns and flips, build the other tile exactly. Every tile made here is secretly a jigsaw of its
   starting shape. It also turns any of your tiles into any other of the same kind.
10. **Pythagoras is a floor.** Two squares of different sizes tile together (this app has that starting pair). Lay a grid of tilted squares over it and the pieces prove a² + b² = c².
11. **Clumps are tiles too.** Join a tile to its half-turned neighbour and the pair tiles by sliding alone. Every kind is a simpler kind with a bigger tile.
12. **Clumps of clumps become fractals.** Take a slide-only tile, join 7 copies (or 2, 4, 5...) in a fixed arrangement, treat that clump as the tile, repeat with a turn, and shrink to
    size each time. Every stage still tiles. The outline heads for a fractal (with 7: the Gosper snowflake; with 2: the twindragon), and the limit is the same whatever tile you started with.

## C. Rolling it up (what the pattern really is)
13. Glue each edge of one tile to its partner, and it closes into a surface with no edge left over. WHICH surface depends only on the kind:
    - Slide: a ring doughnut. Flip and slide rows (pg): a Klein bottle. Flip-slides + half turns (pgg): a projective plane with two turning points on it.
    - **Half turns (p2): a pillow with four corners. If the repeat is slanted, it is a real tetrahedron.** So one half-turn tile, cut out of paper, wraps exactly once around a tetrahedron (or a flat
      two-sided rectangle when the repeat is square-cornered): no gaps, no overlaps, whatever its outline. The four corners are the four turning points. (Related theorem, Akiyama: every way of cutting a regular
      tetrahedron open and flat gives a shape that tiles.)
    - Third turns (p3), quarter turns (p4), sixth turns (p6): a flat two-sided triangle: equilateral; half a square; half an equilateral triangle. The tile wraps both faces like an envelope.
    - Kinds made of mirrors only (pmm, p3m1, p4m, p6m): the tile itself, its edges being mirrors: a kaleidoscope box. pm: a ring band. cm: a Möbius band.
14. **A price list explains why there are 17.** Each turning point, mirror and flip-slide has a price (Conway); a flat pattern must cost exactly 2. Exactly 17 shopping lists do.
15. Pattern on the screen = that little surface unrolled for ever. A line drawn on the surface that closes may, unrolled, close too or run for ever.

## D. Freedom
16. **Straight sides let rows slip.** If a tile has sides joining into an endless straight line, whole rows can slide past one another and still fit: endlessly many patterns from one tile.
17. **Sides equal to their own half turn are reversible.** The neighbour across can be swapped for a half-turned one. If a square-like tile's own outline looks the same after a quarter turn
    (so its four sides are one reversible curve), each copy can be turned on the spot and everything still fits. Most pushed tiles are not like this. The outline does not change, but the painting does: random turns make Truchet patterns, and lines that leave through the middle of the sides always join up.
18. **Some tiles also spiral.** Wedge-shaped tiles with reversible sides can be laid in rings and spirals as well as rows (Voderberg's tile, 1936).
19. **Hidden extra symmetry.** If the tile itself becomes symmetric, the pattern jumps to a richer kind. A slide tile with its own mirror makes a mirror pattern; with its own half turn, a half-turn pattern.
20. **Family tree.** Each kind contains simpler kinds. Forget the turns in a quarter-turn pattern and half turns remain; the same picture may be read as several kinds.

## E. Colour, light and seeing
21. Four colours are always enough for a map. Slide tiles need only three, even with six neighbours (two, if they meet only like a draughtboard).
22. **Figure and ground**: the eye can hold a fish or the gap between fish, rarely both. Here the gap IS more fish: tiles are ground for one another. Two tiles are the purest case (Escher's birds and fish).
23. **Two copies of a pattern, one turned slightly, make a moiré**: a giant, magnified version of the repeat. The shape in the moiré is a blurred mixture of the tile's edges.
24. **Shine light through it** (its spectrum): WHERE the bright spots fall depends only on the repeat. How bright each one is depends on your tile. Flip-slides make certain spots vanish. Crystals are read this way.

## F. Two tiles
25. **A budget for two.** Area of A + area of B is fixed. If three copies meet at every corner and there are equally many of each, the neighbour counts of A and B ADD UP TO 12: octagons with 8 force squares with 4.
26. **Any one-tile pattern becomes two by cutting the tile; two tiles joined make one tile again.** A and B never stop being a single tile with a cut in it.
27. A may shrink to a dot, or to a thin web all round B. A can sit wholly inside B (a hole): then only B decides whether it tiles.
28. A and B may be pushed until they are the same shape: two tiles that turn out to be one tile in two positions. The app never tells you how close you are.
29. The edge between A and B is shared: one line draws the fish's back and the bird's belly. Edges A-A and B-B obey the old partner rules; **A-B edges have no partner rule at all**: a side between different tiles
    can be drawn freely with no echo elsewhere on that same tile, only on the other one. (Except on a mirror, where it stays straight, or if the tile is symmetric itself.)

## G. Niche but real
30. Each tile here is made of small squares (or triangles), so at a given detail the number of possible tiles is finite, and monstrous.
31. The tile's copies placed at every repeat form a lattice. One tile can serve many lattices, and one lattice has endlessly many tiles.
32. Never-repeating tiles (Spectre, hat, Penrose) break rule 1's "block": there is no repeating block. They are in the app, with fixed layouts and free edges.

## H. What this app already knows about every tile, at no cost
- Each cell of the tile carries the exact slide/turn/flip that takes it to its starting place. So the pieces in fact 9 (your tile against the plain one) are simply the groups of cells sharing the same move: ready made.
- The outline split into sides, each side's partner and the move between them (facts 2 to 6), all turning points and their order, all mirror lines.
- Any push keeps the fit. Paint follows. Two patterns of the same kind can be compared cell by cell.
- Share links, print to exact millimetres, SVG and 3D export (so paper models are possible), a picture of one repeating block.
