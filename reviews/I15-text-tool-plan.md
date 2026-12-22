# I15 step 1: a Text tool (plan, 2026-12-22)

Owner's brief: ROADMAP "I15: a Text tool". Step 1 only: on screen, in pictures and in the SVG, saved and shared, as an object. Letters as
outlines (print kit, laser, 3D) are step 2. Written by the planner (Opus), built by one Sonnet builder.

## Finished means
Pick **Text**, tap the design, type; the words repeat with the tile while you type. Font, size, bold, italic, colour, line spacing and
alignment can be changed then or later. Double-click with Select opens the words again. It moves, turns, sizes, stacks, hides, groups,
copies and undoes like any object, survives save, reload and a share link, and is in PNG and SVG exports.

## The recipe (`S.art`)
`{k:'text', c, x, o, F, tw, ff, b?, i?, al?, lh?, op?, fx?, fs?, ly?, nm?, hd?, gi?}`: modelled on `photo` (08k) and `stamp`.
- `x`: the words, lines split by `\n`. Limits: 200 characters, 12 lines, not all blank, no control characters except `\n`.
- `o`,`F`: middle and frame, as a photo: the unit square -1..1 is the box round all the words. Never slanted (add `text` beside stamp and
  photo in `affineRecipe` 08e and the stretch code at 08b:1392).
- `tw`: the box's width in ems, measured when made or changed. Its height in ems is lines x `lh`. **The words are always fitted to the box**:
  another computer's slightly different font is squeezed or widened to the same width, so the layout and the box are the same everywhere.
- `ff`: a key, never a font name from a file: `sans`, `serif`, `round`, `mono`, `hand`, looked up in one table `FONTS` of font stacks that
  Windows, Mac, iPhone and Android each have something for. No downloaded fonts. `al`: `l`/`r` (centre when absent). `lh`: 0.8..2.5.
- One helper lays the lines out in ems (cached by words+font+style+alignment+spacing); drawing, SVG and the box all use it.

## Where each piece goes (lines as of commit fbee020; search the name if they moved)
New file `08l-text.js` for the font table, layout, drawing, sample, placing, editing. Then hook in:
- 08b: `drawRec` (237; beside photo at 272), `hitRec` (1066: anywhere in the box counts for Select; the colour picker should take the ink
  only on a letter if that is simple, else the box, and say which), `recBoxesOf` (545) and the reach at 1429 (check italic overhang and
  tails of letters fit), stretch (1392), `artRead` (1715: strict, refuse any field a text does not use, as photo does), paint down (~894).
  Plain drawing draws at a fixed font size under a scaled transform, so zoom never changes the layout. Solid, see-through, Neon and
  Metallic should come from the existing scratch-canvas path; check they do.
- 08c `svgRec` (31): `<text>`/`<tspan>`, one per line, with the font stack named, `textLength` + `lengthAdjust="spacingAndGlyphs"` so the
  width holds, and the words **escaped** (`& < > "`). `xml:space="preserve"` or the like for double spaces.
- 08e: `affineRecipe` (42), `selSamples` (93: like rect), the double press (359) and an **Edit text** button beside `selGrad` (page 576,
  `selGradItem` 553 is the pattern to follow). 08j `objKind` (156): name it by its first words, for example "Text: hello".
- 17/17b/28d/37/38: the tool in the paint column beside Stamp, its options in the bar, pop-up and phone sheet, following how Stamp does it.
  35 `COMMANDS` line (group G2, words: type words letters write font label name). Key: `x` if free, else none. 28e right click = eraser as
  for Stamp. Quick wheel (39) if it is one line there. TIPS in both tables. A new icon: a drawing in `mockups/icon-set.js`, a line in `USE`,
  run `node tools/make_icons.js`.
- Files (16): a design with text saves as **version 6**, so a page from before says "newer version" instead of "damaged"; without text the
  number stays 4 or 5. Check what a share link (31) and paste between tabs (08h) say on an older page and do the same if they carry a version.
  Add no sample to `tests/saves/` for v4/v5 unless one is missing.

## How it behaves
- Tap: a small window opens (in `MOVERS` 28d; keys wait while it is open) with a box for the words, focus in it, and the options. A faint
  placeholder ("Your words") shows on the design until something is typed. Every letter typed updates the pattern live. It must not cover
  the spot tapped. Done, a tap outside or Ctrl+Enter keeps it and picks it with Select; Esc or empty words puts everything back. Enter = a new line.
- The whole typing session is **one Undo step**. Reopening and changing it is another. Leaving the design any way keeps what was typed (`galleryFlush`).
- New text is upright on the screen at the present view angle (`screenFrame`, as stamps), with the size slider's size through `bu()`.
- Colour: the ink in hand; while the window is open a colour chosen anywhere goes to these words.
- The words belong to every tile copy they touch (`recordsFor`), as shapes do. Mirror kinds show some copies in mirror writing: true to the
  pattern; the tooltip says so in a few words.
- Aperiodic editor: not offered, with a plain sentence, as Photo does. Print kit, 3D, colouring page: whatever photos do there (left out, with
  the note reworded to cover both).
- Curved views (Spiral, Ball, Disc): should come with the bent picture. Look at each; placing and moving must work in Spiral. If one needs real
  work, say so and leave it.

## Speed
Time a push drag and a pan on a busy tile with 10 texts against the same tile with 10 stamps, same browser, medians and p95. Target p95 under 16 ms.
No font measuring inside a frame unless the words changed.

## Checks (new `# ----- text (I15), ...` parts in `tests/check.py`)
Placing by real mouse and typing; one Undo step; Esc; reopening by double-click and by Edit text; each option changes the picture; copies agree
under turns and mirrors (pixels); move, turn, size; save, reload, link; v6 only with text; `artRead` refusals (long, control characters, unknown
font, extra field); SVG holds escaped words and the right box; PNG; two tiles; hidden; a design without text unchanged (all golden files untouched).
Add the I15 parts first, then build until they pass. While working run only `python tests/check.py text` and the parts for what was touched
(select, objects, photos, files, share). **Do not run the whole of check.py**: the planner does that once, before the push.

## Order, a local commit each (never push)
(a) recipe, drawing, SVG, strict reading, files. (b) tool, window, editing, Undo. (c) options, icon, tooltips, commands, phone. (d) curved views,
speed numbers, notes: a short "I15" section in `CODE-NOTES.md`. Not README, ROADMAP or HANDOVER.
