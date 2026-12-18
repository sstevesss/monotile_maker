# Round 1: Marco Lindqvist (mechanical engineer, laser-cut / 3D-print tile sets)

My test for a name: before I push an edge, can I say which other edges move, and how? "Slide" = copy is just shifted. "Turn" = copy is rotated about a point. "Flip" = mirrored. "Flip-slide" = mirrored AND shifted (a glide). If a name uses those words and only those words, I can predict the result.

## 1. Descriptive names (line 2)

**Grammar I propose**
- Motion words are fixed: **slide** (shift only), **half / third / quarter / sixth turn** (rotation), **mirror** (flip across a line that stays straight), **flip-slide** (flip + shift, hyphenated always).
- `+` means "and ALSO" within one repeat (Third turns + mirrors). `&` means two tiles in a pair (Hexagons & triangles). Today "+" does both jobs in places; split them.
- Grid is said by a prefix and only when it matters: **"Fine"** for the six-cut triangle grid; **"Hexagon"** for the triangle-grid versions of slide / half turn / flip-slide (where a square version of the same motion exists). Never "on triangles": it reads like a tile shape, not a grid. The triangle-grid kinds that exist only there (third, sixth, 31m, kaleidoscope) need no prefix.
- Put the shape in the name for locked kaleidoscopes (Square / Triangle / Fine ... kaleidoscope), since there the shape is the point.
- Card budget ~22 chars; a few run 23-26 and may wrap to two lines (noted).

| Kind | Today | Verdict | Proposal |
|---|---|---|---|
| p1 | Slide | tweak | **Slides only** (says nothing turns) |
| p2 | Half turns | keep | Half turns |
| p4 | Quarter turns | keep | Quarter turns |
| pg | Flip and slide rows | tweak | **Flip-slide rows** (house hyphen) |
| pgg | Flip-slides + half turns | tweak | **Flip-slides, half turns** (23; "+" kept for mirrors only, see below) |
| pm | Mirror strips | keep | Mirror strips |
| cm | Staggered mirrors | keep | Staggered mirrors (mirrors + slid every other strip) |
| pmg | Mirror strips + half turns | keep (long, 26) | Mirror strips + half turns; fallback "Strips + half turns" since the group header already says mirrors |
| cmm | Mirror boxes + half turns | keep (long, 25) | Mirror boxes + half turns; same fallback |
| pmm | Mirror boxes | keep | Mirror boxes |
| p4m | Square kaleidoscope | keep | Square kaleidoscope (see section 2 on the paint-only catch) |
| p4g | Mirror pinwheel | **replace** | **Quarter turns + mirrors**: matches "Third turns + mirrors" (p31m), so the family reads as a set. "Pinwheel" becomes its nickname |
| tp1 | Hexagon slide | tweak | **Hexagon slides** (plural, like the rest) |
| tp2 | Hexagon half turns | keep | Hexagon half turns |
| tpg | Hexagon flip-slides | keep | Hexagon flip-slides |
| p3 | Third turns | keep | Third turns |
| p6 | Sixth turns | keep | Sixth turns |
| p31m | Third turns + mirrors | keep | Third turns + mirrors |
| p3m1 | Triangle kaleidoscope | keep | Triangle kaleidoscope |
| p6m | Six-way kaleidoscope | keep | Six-way kaleidoscope (paint-only mirrors, see below) |
| fp3 | Fine third turns | keep | Fine third turns |
| fp6 | Fine sixth turns | keep | Fine sixth turns |
| fp31m | Fine third turns + mirrors | keep (26) | Fine third turns + mirrors (wraps) |
| fp6m | Fine six-way kaleidoscope | tweak | **Fine 6-way kaleidoscope** (23) |

Pairs (rule: "A & B", plural, what you SEE, not the maths):
| Kind | Today | Proposal |
|---|---|---|
| checker | Checkerboard (diamonds) | **Diamond checkerboard** |
| squares | Big and small squares | **Big & small squares** |
| octagon | Octagon and square | **Octagons & squares** |
| circles | Circles and stars | **Circles & stars** |
| waves | Wavy strips | **Wave strips** (two tiles, but it's strips, not "&") |
| hexTri | Hexagons and triangles | **Hexagons & triangles** |
| triChecker | Triangle checkerboard | **Triangle checkerboard** (keep) |
| hexDiamond | Hexagons and diamonds | **Hexagons & diamonds** |

Never repeating (keep each person's name, add "Penrose" where missing so the pair is findable):
Spectre; Hat to turtle; **Penrose rhombs** (keep); **Penrose kite & dart** (use "&"); **Ammann-Beenker** (keep); **Ammann A2** (keep).

## 2. The maths line

- Put **both on one line, small and quiet: `p6m · *632`**. If the owner insists on one: **IUC (`p6m`)**. It is what people can Google, what Wikipedia and Escher pages and crystallography/CAD docs print, and it is what search should match. But I'd rather have both because the orbifold string *spells out the motions* the way I want names to: digits = turn points, `*` = mirror, `x` = flip-slide, `o` = slides only. For an engineer, `*632` is more predictive than `p6m`; for everyone else `p6m` is the label that exists in the world. Put the long form of each in the tooltip.
- **p4m and p6m (the paint-only ones):** show the symbol of the *painted result* but mark it: `p4m* · *442` with the asterisk (or a dot) explained in the tooltip and in the "i": "tile shape stays a locked square/triangle, extra mirrors act on paint only". Honest, and an engineer wants to know the shape is fixed before drawing on it. fp6m needs no mark (real).
- **Pairs:** the repeat's symbol, tagged so it isn't read as "each tile is p1": `p1 · o · 2 tiles`. All five square-grid pairs show p1 and look identical; that will look like a bug, hence the "i". (Honest caveat: the *picture* of e.g. the checkerboard has more symmetry than p1; the symbol here is how the pair moves as a unit. Say so in the tooltip.)
- **Never repeating:** don't invent a symbol. Print `no repeat` (or "aperiodic") in the same quiet style, so the third line is never empty and the layout holds.

## 3. Nicknames (max 14, no repeats; 38 cards)

Square: p1 **Rubber stamp** · p2 **Topsy-turvy** · p4 **Windmill** · pg **Footsteps** (alternating glide prints) · pgg **Herringbone** (it really is pgg) · pm **Paper dolls** · cm **Fish scales** · pmg **Dominoes** · cmm **Diamond plate** · pmm **Window panes** · p4m **Compass rose** · p4g **Pinwheel**.
Triangle grid: tp1 **Honeycomb** · tp2 **Bee dance** · tpg **Comb rows** · p3 **Propeller** · p6 **Turbine** · p31m **Clover** · p3m1 **Prism** · p6m **Snowflake**.
Fine: fp3 **Whirligig** · fp6 **Firewheel** · fp31m **Trefoil** · fp6m **Starburst**.
Pairs: checker **Harlequin** · squares **Pythagoras** · octagon **Stop signs** · circles **Starry circles** · waves **Ribbons** · hexTri **Corner cuts** · triChecker **Sawtooth** · hexDiamond **Cube stack**.
Never repeating: Spectre **Ghost tile** · Hat to turtle **Shapeshifter** · Penrose rhombs **Fat & thin** · Penrose kite & dart **Sun & star** · Ammann-Beenker **Eightfold** · Ammann A2 **Golden bee**.

Where a nickname adds least: the six never-repeating ones, whose real names are already nicknames (Spectre, Penrose). I'd let those two lines be the same weight and not force it. Also: p4 Windmill and p4g Pinwheel are neighbours; if that confuses, swap p4g to "Compass" and p4m to "Eight-way".

## 4. The "i" note (about 58 words)

> The letters (like p6m) and the *632 code say only **how copies move**: slide, turn or flip. They don't say which grid the app builds the pattern on, so several cards can share one. There are just 17 such patterns. A * mark means the tile shape is fixed and the extra mirrors work on paint only. Never-repeating tilings have no symbol.

"i" in a circle is right: it is reference information, not help-with-a-task ("?") and not a warning ("!"). Make it tappable on phones (hover tooltips don't exist there), and have the same text reachable from a symbol-line tap/long-press.

## 5. Push-back

1. **Three lines of text per card will make the card read as three equally loud names.** Use hierarchy: line 2 (descriptive) is the most prominent: it's the one that tells me what moves. Nickname is a friendly heading, symbol is small, grey, monospace. If nickname becomes the biggest, the app drifts from "tells you what to expect" to "cute".
2. **Duplicate symbols will look like a bug** (five p1 pairs, p3 four times, p6m twice). The "i" must be visible without effort, and the tooltip of a duplicate-symbol card should say what distinguishes it ("same moves, different grid").
3. **Popular group repeats cards from below**: the three lines must be byte-identical there, and search should find by all three (including `p6m` and `*632`).
4. Don't let a nickname be the only thing that changes in saved files / tooltips elsewhere (Find anything, undo messages): line 2 stays the canonical name everywhere else.
