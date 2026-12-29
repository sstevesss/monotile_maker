# Phase 22, the bauble kit: builder's plan (2026-12-25)

The Ball view's pattern on a flat sheet of card that is cut, folded and glued into a ball. Cleared by the owner on 2026-12-23 (ROADMAP phase 22). The
shape, numbers and reasons are in `22-bauble-research.md`: **petals growing from the bottom cap, glue teeth on one side, a separate flat lid**. The working
model to follow (not to paste blindly) is `tools/make_bauble_sheet.py`, page 1 and page 3.

Branch `claude/project-thread-6a3rw7`. Nothing goes to `main` before the owner's yes.

## Two files
### `src/js/32f-paper-sheet.js`: the sheet maker, shared with the solids' paper kit (phase 23 step 3)
It must not know about balls, petals or solids: pieces come in as plain polygons in millimetres (y down).
- `PAPERS={a4:[210,297,'A4'],letter:[215.9,279.4,'Letter'],a3:[297,420,'A3']}`, `PS_MARGIN=6` (home printers leave the rim white).
- A page is plain data: `{w,h,pic,items}`. `pic`: null or `{cv,x,y,w,h}` (a canvas laid over that box in mm, opaque white where nothing is). `items` in drawing order:
  `{k:'cut'|'fold'|'thin',pts,close?}`, `{k:'tab',pts}` (grey filled polygon, no line), `{k:'ring',x,y,r}` (thin circle), `{k:'text',x,y,t,size,turn?,at?:'start'|'middle',bold?}` (size in mm).
  Cut: solid 0.25 mm black. Fold: dotted (round dots 0.45 mm, 1.2 mm apart), on a slightly wider white line at 60% so it shows on dark tiles. Tab `#e2e2de`.
- `psSvg(page)`: one SVG, `width="210mm"`, viewBox in mm, the picture embedded as PNG. Text escaped.
- `psPdf(pages)`: async, a Blob, PDF 1.4 written here (no library): one page per page at true size (points = mm * 72 / 25.4), the picture as a DeviceRGB image, FlateDecode through
  `CompressionStream('deflate')` (lossless), lines as vector paths, words in Helvetica / Helvetica-Bold with WinAnsiEncoding (escape `\ ( )`; centred words measured on a canvas in Helvetica, Arial). `/ViewerPreferences<</PrintScaling/None>>` in the catalogue. Correct xref offsets (build it as bytes).
- `psTooth(edge,depth,blockers,room=1)`: a glue tooth on any polyline `edge` (the material on its left or right, say which in the comment; the solids will pass a straight side). Tapered sides,
  outer rim follows the edge; as deep as fits up to `depth` in steps of 0.25 with `room` mm clear of every polygon in `blockers` and of itself; null when under 2.5 mm fits. Returns `{base,rim,depth}`.
- `psRuler(x,y)`: items for the 100 mm print check with ticks, 0 and 100 mm, "print check: this line must be 100 mm". `psWords(x,y,title,lines,size)`: items for a heading and lines.
### `src/js/32g-bauble-kit.js`: the bauble
- `bkSet={size:75,petals:12,cap:'small'|'medium'|'large',teeth:true,paper:'a4',file:'pdf'}`; `bkRead(o)` strict, kept per design with the other export settings as `bk` (32: `xLoad`, `xKeep`).
  Sizes: ball across the flats 40 to 110 mm in steps of 1; petals 8, 10, 12, 14, 16; caps stop the petals at 70, 65 and 58 degrees.
- `bkPlan()`: petals, teeth, lid, where everything lies on the page, and `most`, the biggest ball that fits this paper with these choices (search over R). A size above `most` is made at `most`, and
  the note says so ("The biggest ball on A4 with these choices is 77 mm."); the wish is kept, so picking A3 gives it back.
- Page: flower at the top, middle across; below it the instructions at the left with the print check under them, the lid at the right. Nothing may touch: 3 mm between flower, lid, words and ruler, all inside the margin.
- Teeth: 3 a seam as in the script, at the same share of the petal's length, plus more where the ball is big (about one per 22 mm); keep some near the equator, where gaps show. Always taper.
- Numbers must not show on the finished ball: the lid's tab k carries k, the top tooth of petal k carries k. Teeth off: the petal's number is outside its tip, off the piece.
- Lid: flat N-gon whose sides equal the petal ends exactly, a tapered tab on each side (also with teeth off: the lid needs them), a small ring in the middle for the hanger.
- Lines: petal sides and tips cut; petal bottoms, tooth bases and lid sides folded.

## The pattern
- The Ball view's own map: `y` down, `a=atanh(y)`, `b=atan2(z,x)+turn` (turn = the Rotate slider as in `spPar`), `flat=(a+ib)*k`, measured from the middle of the tile (`S.N/2`, both). For a spot of a petal at
  distance `s` north of the equator and `u` east of its middle: `lon=petal's+atan2(u,R cos(s/R))`, tan(latitude) = `R sin(s/R)/hypot(R cos(s/R),u)`, `a=-asinh(tan latitude)`, `b=-lon+turn`. Same seen-from-the-middle rule for the bottom cap and the lid.
- `m`, `n`: the Ball view's own when its kind is `ball` (on or remembered), else `spSnap('ball',6,2)`. Null (no good value): say so and offer nothing to save. Do not switch the Curved view on and do not change `spiral`.
- Read the colour from one drawing of the whole colour period (as `spiralPicture` does: `spTable`, `spAtlasMap`, `render` with `fresh:true` and the `freshCache` clean-up), wrapped round, so no longitudes run out. No graphics card needed. Never larger than 4096 a side; halved copies for the shrunk places near the caps.
- 300 dots per inch when saved, 4 samples a dot. 1 mm of pattern spills over every cut line so a shaky cut shows no white; it must not run into a neighbour (the nearest piece wins). White elsewhere.
- Preview: coarser (about 110 dpi, 1 sample or 4, measure), the flat drawing kept between slider moves while the design is the same. Target: under 100 ms a redraw in this cloud machine.

## In the Share window
- After **Print kit**: `data-x="bauble"`, **Paper bauble**, small "A ball to cut, fold and glue". `XGO.bauble='Save sheet'`. Class `tiles-only`. Strips: a plain sentence (`xClosed`), like the hidden picture. On a phone every kind must still be in view (check "every kind of export is in view").
- Controls, plain words, each with a tooltip: **Ball size (mm)** slider; **Petals** (more is rounder and more cutting); **Flat ends** Small, Medium, Large; **Glue teeth** tick; **Paper** A4, Letter, A3; **PDF** or **SVG**.
- Info line: "A ball 75 mm across, 12 petals, on one A4 page." Notes: print at 100%, card of 160 to 200 gsm, about half an hour or more to cut; the size note above; hidden objects left out; whether the Ball view's own repeats were used ("Set how many repeats go round in the Curved view's Ball").
  The note that says these are the flat tile must not show for it. Photos not ready are waited for (`picsPending`), as for the pattern picture.
- A command line in 35, `Paper bauble`, words "christmas ornament ball globe paper craft fold cut", as Hidden 3D picture has.
- Instructions on the sheet (short, everyday words): print at 100% on card; cut the solid lines; fold the dotted ones; curl each petal over a pencil; glue the teeth under the next petal, from the bottom up; thread a ribbon through the ring of the lid; glue the lid on, matching the numbers; tape inside helps at the middle.

## Credit (goes in with this step)
Further reading in `page.html` and README, same list, one new entry, modest: Patrick Gaston (Zippityboomba), "Globes, Balls, and Robots From a Desktop Printer!", Instructables, 2015 (link in the research file): his tests that 12 petals in card make a good ball,
the tapered tabs and the tape inside. Nothing of his templates is copied. Under "If you want to know more", if the list has such a place: Daan Strebe, "The Design of Globe Gores", 2002 (link in `R4-wider-search.md`, idea 6). The `further reading` check counts the links: raise its count.
A comment by the petal formula: worked out from the geometry; the same formula is at The Math Doctors, "Making a Sphere from Flat Material".

## Checks (a new part in `check.py`, titled with "bauble")
1. Neighbouring petal edges are the same length and, folded into space, the same line (under 1e-6 mm) for every petal count and cap; lid side = petal end.
2. Every tooth keeps 1 mm clear of every petal and tooth; nothing overlaps or leaves the margin, on every paper at sizes 40, 75 and `most`.
3. The colour's place (lattice point) on a petal equals the Ball view's own at the same latitude and longitude (compare with `spiralToGrid` through the Ball view turned on for the test), for square, triangle and a sheared grid, with the turn slider used. Not a mirror image.
4. Dots just left and right of a seam show the same colour in the saved picture.
5. PDF: the right number of bytes at each xref offset, MediaBox of A4 / Letter / A3, the ruler 100.00 mm inside the file; opens in a PDF reader (pypdfium2 or pdf.js if present: skip the check, saying so, when it is not). SVG: width and height in mm, parses as XML.
6. Settings come back with the design; a strip and the never-repeating editor say why not or do not show it; `spiral` and the Undo history unchanged after using the window; no console errors.

## Finished when
The new part passes, and also the parts that touch the Share window ("export", "phone", "further reading", "kit", "long", "hidden"), and a saved PDF of Cats, Snowflakes and Pinwheels, turned into pictures, looks right zoomed in at a seam, a tooth, the bottom cap and the lid.

## Not in this step
Seams lined up with mirror lines, a page to colour in, domed caps, balls bigger than one sheet, the solids' nets.
