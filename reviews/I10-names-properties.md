# I10: three names on every Repeat library card (facts for the panel, 2026-12-18)

## The owner's idea, in their words
"a mass renaming so each pattern has, in a vert stack, a 'nickname', its current descriptive/grouping definition name, and then its
mathematical symbology". Plus a small note at the top of the library, after its title "How the tiles repeat", that explains that the
maths symbol describes only how the copies move, not which grid the app builds them on. Icon chosen by Opus: an "i" in a circle
(information), because "?" already means keyboard shortcuts in this app and "!" reads as a warning.

## What a card shows today
A small picture (the kind's straight starting tile, a bird on each copy: warm = slid or turned, blue = flipped over), the current
name, and under it the app's own code in small print. Pictures: `C:\Users\User\AppData\Local\Temp\claude\s\771922669582\scratchpad\lib2.png`
(the whole library) and `...\scratchpad\new_cards.png` (Third turns beside the three hexagon kinds added today). Open them with Read.

## Facts that matter for the names
- There are exactly 17 wallpaper groups (Fedorov 1891, Polya 1924). The app has all 17. The symbol says how copies move; it says
  nothing about the shape of the tile or the grid the app builds it from (squares, triangles, or "fine triangles" = the kisrhombille
  tiling, each triangle cut in six). So several cards honestly share a symbol.
- The app's own codes (`tp1`, `fp3`...) are labels, not maths. The true symbol is given below.
- Two common notations: IUC / Hermann-Mauguin short (`p6m`, used by crystallographers, on the cards today) and Conway's orbifold
  (`*632`: each digit a turning point of that order, `*` = mirror, `x` = glide (flip-slide), `o` = slides only).
- Two cards are special: "Square kaleidoscope" (`p4m`) and "Six-way kaleidoscope" (`p6m`) on the coarse grids keep the SHAPE of
  `pmm` / `p3m1` and add mirrors that act on paint only (the extra mirror would cut grid cells). Their painted pattern really has
  the stated symmetry. "Fine six-way kaleidoscope" is the real `p6m` in the shape too.
- Never-repeating tilings have no wallpaper group (no repeat at all).

## Every card
Group in the library: Popular (p1, p2, p4, p6, p6m repeated from below), Slide and turn ("no mirrors: every edge can move"), With
mirrors ("blue ones are flipped over; mirror edges stay straight"), Kaleidoscopes ("fixed shapes, for painting"), Pairs ("two tiles
that fit together"), Never repeating ("the pattern never comes round again").

| App code | Grid | Current name | Starting tile | IUC | Orbifold | Tooltip today |
|---|---|---|---|---|---|---|
| p1 | squares | Slide | square | p1 | o | Copies are only slid, never turned or flipped |
| p2 | squares | Half turns | square | p2 | 2222 | Copies are slid, and every other one is turned upside down |
| p4 | squares | Quarter turns | square | p4 | 442 | Copies turn a quarter of the way round, four around each corner point |
| pg | squares | Flip and slide rows | square | pg | xx | Every other row is flipped over and slid along. No edge has to stay straight |
| pgg | squares | Flip-slides + half turns | square | pgg | 22x | Copies are flipped and slid both ways, and turned upside down |
| pm | squares | Mirror strips | square | pm | ** | Copies are mirrored side to side in strips |
| cm | squares | Staggered mirrors | square | cm | *x | Mirrored side to side, every other strip slid half a step |
| pmg | squares | Mirror strips + half turns | square | pmg | 22* | Mirrored side to side and turned upside down between the mirrors |
| cmm | squares | Mirror boxes + half turns | square | cmm | 2*22 | Mirrored side to side and up and down, turned upside down between |
| pmm | squares | Mirror boxes | square (locked) | pmm | *2222 | Mirrored across every edge, like a box of mirrors |
| p4m | squares | Square kaleidoscope | square (locked) | p4m (paint) | *442 | A square between four mirrors, a mirror across its middle too: paint mirrored eight ways |
| p4g | squares | Mirror pinwheel | square | p4g | 4*2 | Four copies turn round the middle of a box of mirrors |
| tp1 | triangles | Hexagon slide | regular hexagon | p1 | o | Copies of a hexagon only slide; each pair of opposite sides on its own |
| tp2 | triangles | Hexagon half turns | regular hexagon | p2 | 2222 | Copies turn half way round about the middle of a side |
| tpg | triangles | Hexagon flip-slides | regular hexagon | pg | xx | Copies flipped over and slid along a line, row by row |
| p3 | triangles | Third turns | regular hexagon | p3 | 333 | Copies turn a third of the way round, three around each turning point |
| p6 | triangles | Sixth turns | slanted 4-sided wedge | p6 | 632 | Copies turn a sixth of the way round, six around each turning point |
| p31m | triangles | Third turns + mirrors | 4-sided | p31m | 3*3 | Three copies turn round the middle of a mirror triangle |
| p3m1 | triangles | Triangle kaleidoscope | triangle (locked) | p3m1 | *333 | Mirrored across every edge of a triangle |
| p6m | triangles | Six-way kaleidoscope | triangle (locked) | p6m (paint) | *632 | Paint mirrored twelve ways round each point |
| fp3 | fine triangles | Fine third turns | regular hexagon | p3 | 333 | Third turns on a finer grid: edges straight in 12 directions |
| fp6 | fine triangles | Fine sixth turns | wedge | p6 | 632 | Sixth turns on a finer grid |
| fp31m | fine triangles | Fine third turns + mirrors | 4-sided | p31m | 3*3 | Third turns + mirrors on a finer grid |
| fp6m | fine triangles | Fine six-way kaleidoscope | 30-60-90 triangle (locked) | p6m | *632 | A real kaleidoscope, twelve ways round each point |

Pairs (two tiles; the symbol is the repeat's):

| Code | Name today | Repeat | IUC | What it is |
|---|---|---|---|---|
| pair:checker | Checkerboard (diamonds) | squares | p1 | two squares alternating, seen as diamonds |
| pair:squares | Big and small squares | squares | p1 | the "Pythagorean" tiling |
| pair:octagon | Octagon and square | squares | p1 | the 4.8.8 tiling |
| pair:circles | Circles and stars | squares | p1 | round tiles with four-pointed stars |
| pair:waves | Wavy strips | squares | p1 | two wavy strips |
| pair:hexTri | Hexagons and triangles | triangles, third turns | p3 | a hexagon losing its corners to triangles (slider) |
| pair:triChecker | Triangle checkerboard | triangles, third turns | p3 | up and down triangles |
| pair:hexDiamond | Hexagons and diamonds | fine triangles, third turns | p3 | long six-sided bars and diamonds: looks like stacked cubes until pushed |

Never repeating (no wallpaper symbol): Spectre (2023, a true monotile with no mirror image needed), Hat to turtle (2023, the hat family
with a proportion slider), Penrose rhombs (1974), Penrose kite and dart, Ammann-Beenker (8-fold), Ammann A2 (golden bee).

## Limits
- The library is a pop-up about 470 px wide with five cards per row on a computer; on phones it is a sheet (cards scroll sideways per group).
  Three lines must fit under each picture: short nicknames win. The search box searches all names (Find anything too).
- Plain words: the app's voice is everyday language for artists and learners, not jargon (CLAUDE.md "Working with the owner").
- Do not repeat a nickname across cards. Do not use trademarked names.
