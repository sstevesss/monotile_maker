# Round 1: Dr Wren Okafor (mathematician)

I checked all 17 symbols on your sheet against the standard lists. **Every IUC and orbifold symbol in the table is correct**, including the pairs (p1, p3) and the fine-grid ones. The errors are in the words, not the symbols.

## 1. The maths line

**On the card: IUC** (`p6m`). Reasons: it is 2-4 characters, it is what anyone will find if they search "wallpaper group" (Wikipedia, textbooks, crystallography), and it fits under a small picture. **Orbifold goes in the tooltip**, because it is the better *explainer* and nobody can guess it cold.

Tooltip template (one sentence of meaning, then both names, then the decoder):
> p4m (orbifold *442). Turns: quarter, quarter, half, all on mirror lines. One of the 17 ways to repeat a pattern.
> Decoder: digits = turn centres (order); * = mirror; x = flip-slide; o = slides only.

**The honesty problem that matters most.** The symbol is the symmetry of the *repeat rule*, not of the picture on the card. An unpushed square on the "Slide" card (p1) actually looks like p4m, and the Checkerboard pair looks like p4m too. Once the person pushes the tile, the rule is what is left. So say it that way in the "i" note and tooltip ("the most symmetry the copies keep once you push the tile"). Otherwise a sharp-eyed visitor will say "that card has mirrors, you wrote p1".

- **Paint-only kaleidoscopes:** third line `p4m paint` and `p6m paint` (small "paint" tag, same grey). Tooltip: "The tile shape repeats like pmm (resp. p3m1); the paint is also mirrored on the diagonals, so the painted pattern is p4m." True, and the tile-shape fact stays visible. Do not write `pmm → p4m`: it reads as a conversion. The fine one gets plain `p6m`.
- **Shared symbols** (p3 x3, p6 x2, p31m x2, p6m x2, p2/pg/p1 x2 with the hexagon kinds): that is correct, not a flaw. Line 2 tells them apart ("Fine…", "Hexagon…"). The "i" note should say so in one clause. Do not invent suffixes like p3-b.
- **Pairs:** `p1 · 2 tiles` (and `p3 · 2 tiles`). The symbol is of the repeat, and the tile count is what the person can see. Five pairs saying plain "p1" will look like a bug otherwise.
- **Never repeating:** third line `no repeat` (short, true). Not "none" (reads as "no symmetry") and not "aperiodic" (jargon, long). Tooltip may add: "Penrose-type tilings have a local 5-fold (Ammann-Beenker 8-fold) look; no wallpaper group applies." Don't put "5-fold" on the line itself: a patch is not truly symmetric and I'd be overclaiming.

## 2. Descriptive names: what is misleading or inconsistent

1. **"+ half turns" is used unevenly.** Every one of pmm, pmg, cmm, pgg, p4g has half turns. pmm "Mirror boxes" does not mention them; cmm "Mirror boxes + half turns" does. A reader will think pmm lacks them. Name by the *distinguishing* feature instead:
   - cmm → **"Staggered mirror boxes"** (cmm is the *centred* lattice; this matches cm "Staggered mirrors" and is accurate).
   - pmm stays **"Mirror boxes"**.
2. **Flip-slide family.** "Flip and slide rows" (pg), "Flip-slides + half turns" (pgg), "Hexagon flip-slides" (tpg) use three phrasings for the same word. Make them one: pg **"Flip-slides"**, pgg **"Crossed flip-slides"** (glides in two perpendicular directions, with half turns as a consequence), tpg stays **"Hexagon flip-slides"**. Honest note: pg does not need to say "rows"; the rows are an artefact of the picture.
3. **"Mirror pinwheel" (p4g)** is misleading: it suggests the mirrors pass through the pinwheel centre, which is p4m. In p4g the 4-fold centres are *off* the mirrors. Prefer **"Pinwheels + mirrors"**, parallel to "Third turns + mirrors".
4. **"Six-way kaleidoscope" (p6m)** contradicts its own tooltip ("twelve ways"). A point has 6 mirror lines and 12 images. Rename **"Hexagon kaleidoscope"** (parallel to "Square kaleidoscope" and "Triangle kaleidoscope", which name the shape). Fine one: **"Fine hexagon kaleidoscope"**.
5. **p31m vs p3m1.** "Third turns + mirrors" and "Triangle kaleidoscope" both have thirds and mirrors; the real difference is whether *all* 3-fold centres sit on mirrors (p3m1: yes). Keep both names; put the difference in the tooltips. p3m1 tooltip: "every turning point is on a mirror"; p31m: "some turning points are off the mirrors".
6. **pmm is also a true kaleidoscope** (with p3m1, p4m, p6m these are exactly the four reflection groups). It is filed under "With mirrors" while the others are in "Kaleidoscopes". Defensible because it is not locked/paint-only, but note it; don't claim "all kaleidoscopes are in Kaleidoscopes".
7. **"Slide" (p1)** is fine but terse; **"Slides only"** matches "o" and the tooltip.
8. "Fine ..." names describe the grid, not the symmetry. Acceptable since the cards are listed separately, but it is the only place a name is about the grid. I would keep it: the card really behaves differently.
9. pmg "Mirror strips + half turns" is correct but incomplete: it also has flip-slides perpendicular to the mirrors. Optional: **"Mirror strips + flip-slides"** reads more honestly. Minor.

## 3. Nicknames (primary / alternative), all unique

| Card | Nickname | Alt | Hint at structure |
|---|---|---|---|
| p1 Slide | **Drift** | Conveyor | translation only |
| p2 Half turns | **Topsy-turvy** | Upside-down | 180° |
| p4 Quarter turns | **Windmill** | Propeller | 4-fold |
| pg Flip-slides | **Footsteps** | Glider | classic glide example |
| pgg Crossed flip-slides | **Herringbone** | Crisscross | herringbone really is pgg |
| pm Mirror strips | **Bookends** | Ladder | parallel mirrors |
| cm Staggered mirrors | **Zipper** | Fishbone | offset rows |
| pmg Mirror strips + half turns | **Hopscotch** | Piano keys | hop = glide, mirror |
| cmm Staggered mirror boxes | **Lantern** | Diamond mesh | centred diamond lattice |
| pmm Mirror boxes | **Panes** | Box mirrors | rectangle of mirrors |
| p4m Square kaleidoscope | **Compass** | Octo-mirror | 8 directions |
| p4g Pinwheels + mirrors | **Mirror-mill** | Twirl-flip | mill + mirrors |
| tp1 Hexagon slide | **Honeycomb** | Beehive | |
| tp2 Hexagon half turns | **Waggle** | Waggle dance | |
| tpg Hexagon flip-slides | **Hive glide** | Hive rows | |
| p3 Third turns | **Triskelion** | Trefoil | 3-fold |
| p6 Sixth turns | **Cogwheel** | Hexwheel | 6-fold |
| p31m Third turns + mirrors | **Trefoil** | Clover | |
| p3m1 Triangle kaleidoscope | **Prism** | Tri-mirror | |
| p6m Hexagon kaleidoscope | **Snowflake** | Mandala | 12-fold dihedral |
| fp3 Fine third turns | **Swirl** | Tri-twirl | |
| fp6 Fine sixth turns | **Whirlwind** | Spin-six | |
| fp31m Fine third turns + mirrors | **Clover** | Four-leaf | |
| fp6m Fine hexagon kaleidoscope | **Mandala** | Hex mandala | |
| pair:checker | **Argyle** | Harlequin | |
| pair:squares | **Pythagoras** | Tilted tiles | |
| pair:octagon | **Stop sign** | Bathroom tile | |
| pair:circles | **Sparkle** | Moon & stars | |
| pair:waves | **Ripples** | Tidelines | |
| pair:hexTri | **Chamfer** | Clipped hex | corners cut off |
| pair:triChecker | **Sawtooth** | Zigzag tri | |
| pair:hexDiamond | **Cubes** | Tumbling blocks | the illusion |
| Spectre | **Ghost** | Wraith | |
| Hat to turtle | **Shapeshift** | Hat-trick | |
| Penrose rhombs | **Fivefold** | Decagon | |
| Penrose kite and dart | **Comet** | Arrowhead | |
| Ammann-Beenker | **Eightfold** | Octo-quilt | |
| Ammann A2 | **Bumblebee** | Golden bee | |

Weak ones I'd drop first if the owner dislikes them: Hopscotch, Lantern, Mirror-mill (hint is thin). Strong ones with real maths behind them: Herringbone, Footsteps, Compass, Snowflake, Triskelion, Cubes.

## 4. The "i" note

> **What's the third line?** It's the pattern's maths name: how the copies move (slide, turn, flip, mirror). Mathematicians have found just 17 ways to repeat a pattern, and this app makes all of them. It says nothing about the tile's shape or the grid it's built on, so different cards can share one. Hover a name to decode it.

(about 56 words). "i" in a circle is the right icon: it means "about this", and "?" is taken by shortcuts. Make it **tap-to-open** (not hover-only) so phones can use it.

## 5. One pushback

Three stacked lines on a ~90 px card is a lot of text, and the nickname and the descriptive name will *compete* for the eye. I'd render them with a clear hierarchy: nickname largest, descriptive name regular, symbol small and monospace-ish, so the card still reads as a picture first. And be sure search covers all three names; people will type "p4m" or "windmill" or "quarter".
