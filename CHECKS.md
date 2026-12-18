# What the checks make sure of

*Written 2026-12-19; a snapshot, not kept up to date.* It is meant to be pasted into a Claude chat so it can see what
the Monotile Sculptor project checks. Part titles, file names and key functions are named where that helps.

A "check" is one question the computer asks about the page and answers with pass or fail. The checks live in `tests/`.

## What the checks are for

They are a safety net. After any change they run the real page (`index.html`, a tessellation editor) in a hidden
browser, press real buttons, drag the real mouse and touch with fake fingers. They then make sure nothing that worked
before has broken.

## How to run them (from the project folder)

- **Everything:** `python tests/check.py`. It takes about 3-4 minutes on a computer with 8 cores, and 8-9 minutes on one
  with 4. It is run before every push.
- **Just one area while working:** `python tests/check.py word` runs only the parts with that word in their title
  (for example `python tests/check.py export`).
- **See the list of parts and how long each took:** `python tests/check.py --list`.
- **One browser, in order, slowly:** `python tests/check.py --one`.
- **Speed tests:** `python tests/bench.py` (see the last section).
- Both need Python with Playwright and its Chromium browser.

### How a run works

- The long middle of `tests/check.py` is cut into **parts** at every line that starts `# ----- title` (`tests/parts.py`
  does the cutting). There are **84 parts**, plus 2 checks that stand on their own (the "index.html is up to date" check,
  first, and the preview card check, last). Together they have about **584 `check()` lines**. Some sit inside loops, so a
  run asks more questions than that.
- Each part opens its own browser on an empty page (`tests/common.py`, `page_with_hooks`) and runs at the same time as
  the others (eight at once, or all 4 on a 4-core computer). A part is given helpers and values from earlier parts by
  name, but not what earlier parts did to the page.
- A failing part is run once more on its own. A note says so if it then passed. A few parts fail now and then in a full
  run; they are listed in `HANDOVER.md`.
- The window is 809 x 850 for the checks (989 x 900 for the speed test), so mouse strokes land in the same spot every time.
- The first check fails if `index.html` does not match a fresh `build.py` build of `src/`. That catches an edit made to
  the wrong file.

## Fingerprints (the "golden" files)

A **fingerprint** is a short code worked out from what a tool does to a tile: its shape after a push, a smoothing step,
a painted line and so on. The correct codes were recorded once into files. Each later run works the codes out again and
compares. If one differs, something changed how a tool behaves, even by a tiny amount.

| File | What it holds | Entries |
| --- | --- | --- |
| `tests/golden_push.json` | Push on every kind of repeat | 60 |
| `tests/golden_more.json` | Smoothing, brush, fit, outlines, colours, detail, two tiles, paint after a push | 149 |
| `tests/golden_tri.json` | The triangle grids (each case has a label) | 344 |
| `tests/golden_groups.json` | The newer square kinds of repeat | 203 |
| `tests/golden_paint.json` | The painting tools used with the real mouse (`Math.random` seeded) | 48 |

**When a fingerprint may be re-recorded:** only after a deliberate change to what it covers, never to make a failure go
away during a tidy-up that should change nothing. If one fails on a fresh, unchanged copy, the computer differs from the
one that recorded it. Record once before starting. Options: `--record`, `--record-more`, `--record-paint`,
`--record-fine` (adds only missing fine-grid labels).

### Old saved files

`tests/saves/` holds a sample of every file format the page has ever written (16 files, with `expected.json` and
`expected_pixels.json` saying what each must look like when opened). The part "old saves" opens each one and compares.
Re-record with `--record-saves` only on the page from before a format change.

## What is NOT checked

- The **colour picker canvas** (the coloured square and strip themselves).
- **Breed** and **replay**.
- **Real phones.** Phone checks use a computer browser at phone size with fake touches.
- **Other browsers.** Only Chromium is used.
- **How 3D files behave in a slicer.** The files are checked to be well formed, watertight and the right size, but never
  loaded into slicing software.
- Anything judged by eye.

---

# Every part, by area

Each entry gives the part's title (shortened, as `--list` shows it), what it makes sure of, and **N checks** (the number
of `check()` lines; loops make the real count of questions higher). Common aims everywhere: tiles never get gaps or
overlaps, copies agree, Undo works, saved things come back as they were, and no errors appear in the browser console.

## Before anything else

**index.html must be exactly what build.py makes from src/.** Fails if `index.html` was edited by hand or not rebuilt. 1 check.

## Sculpting (Push, Grow, Carve, smoothing)

**pushing gives exactly the same result as before.** 60 pushes fingerprinted against `golden_push.json`. 1 check.

**smoothing, brush, fit, outlines, colours, resizing and painted art give the same results.** Many fingerprints in one
place (square kinds, triangle grid, newer square kinds, with a check that every case has a recorded fingerprint). Also:
touching copies get different colours (on the fine grid too); the square and triangle grids agree about cells,
neighbours and corners; triangle starting tiles are straight and gap-free; the triangle grid's base cell order never
changes, so old files keep opening. 11 checks.

**grow/carve never swallows or splits a tile; paint fills the whole tile after pushes.** With two tiles, Grow and Carve
never empty a tile or leave it in pieces; "Keep every tile at least brush-sized" works; a filled tile stays filled; Grow
and Carve leave the art in place; a Grow that changes nothing adds no Undo step. 5 checks.

**minimum tile size.** Grow squeezes tile A to the minimum, then real-mouse pushes cannot go below a small brush's area
and say why. 1 check.

**One tile view is a true one tile view.** The hidden copies around the tile do not react; strokes started in empty
space do nothing. 1 check.

**phase 8: curves.** For each kind of repeat, one and two tiles: tracing the edge into points, moving points (partners
follow), adding by click, removing by double-click, arrow-key nudges, Lock points, how a curve is kept in a file and a
link, and how a push lets it go and Undo brings it back; the phone bar for a tapped point. 15 checks.

**phase 6: pointing at an edge.** The matching edge lies on the outline; pointing lights an edge in Sculpt but not in
Paint. 2 checks.

## Kinds of repeat and grids

**one-tile and two-tile editor: tiles stay gap-free through real mouse use.** Every kind of repeat, one and two tiles,
after real-mouse push/grow/carve. Also "Size of tile A" only with two tiles, export file names, New offers Undo, a saved
tile opens the same and survives a reload. 7 checks.

**triangle grid: third turns at every detail level.** Detail buttons, gap-free after pushing, angle slider locked at 60,
save/open, reload. 6 checks.

**triangle pairs (phase 10).** Hexagons and triangles, triangle checkerboard: every pair at every detail and size is
gap-free with each tile in one piece; resizing rebuilds an untouched pair; file and link round trips; library entries.
7 checks.

**hexagon slides (phase 14).** Hexagon slide, Hexagon half turns, Hexagon flip-slides on the triangle grid: whole
numbers, every cell matched once, a push changes only that side and its partner, files and links, Detail changes, library.
7 checks.

**fine grid prototype (phase 13).** The fine triangle grid (`02b-grid-fine.js`, each triangle cut in six) works as a real
grid: Detail changes, gap-free after push/grow/carve, painted strokes follow a push, a mark is drawn twelve times round
the six-fold point, the two-tile start splits into two equal pieces. 9 checks.

**fine pairs (phase 13 step 3b).** Hexagons and diamonds on the fine grid: gap-free at every Detail, the right share of
area (25%, or 21% at Detail 54), rebuilt on Detail change, saved and shared, in the library and in search. 7 checks.

**phase 9b.** The small M on mirror edges appears only on real mirror edges and follows the pointer; the cards come in
three groups. 3 checks.

**phase 9e.** With one tile, every edge of Mirror boxes and Triangle kaleidoscope is a mirror, so no shaping tool may
change the shape. 1 check.

**phase 9f.** Square and Six-way kaleidoscopes: pencil, spray, fill and stamps are mirrored inside the tile; the inner
mirror's M shows while painting but never in exports; kaleidoscopes are one tile only. 3 checks.

**phase 9g: Stretch.** Allowed only for square kinds without quarter turns; 1.6 makes a tile 1.6 times as tall as wide;
pushing stretched tiles stays gap-free; saved in files and links (older files open unstretched). 4 checks.

**R1 batch 4: the Repeat library and the pop-ups.** The biggest part. Library with every kind and a picture; search and
chips; the three tabs; Esc and Enter; View, Edges and rules, Settings and Tile colours pop-ups; the eight **characters**
(Pebble, Zigzag and so on) fit every kind with no gaps; **take it apart**, **look** and **fit my shape**; Explore; brush,
effect and layer pop-ups; the top-right menu; Suggest an idea; bars never overlap from 720 to 1600 pixels wide; phones
keep their sheets; no script errors. 45 checks.

**three names (I10).** Every Repeat library card shows a nickname, a descriptive name and a maths line; no two nicknames
match; tooltips and the "i" note; search finds a card by any name; Two tiles tab pictures differ from the One tile ones;
nothing cut off on a computer or a 390-pixel phone; saved designs hold the code, not the names. 19 checks.

**phase 5: colour mixes, inks that follow the tile colour, the welcome note, starter designs.** Each mix makes four
different tile colours and is saved; every starter opens gap-free with Undo/Redo; looking at starters adds nothing to My
designs. 7 checks.

## Painting and brushes

**painting tools, used with the real mouse.** Pick, clear drawing with Undo, painting leaves tiles untouched, 48 steps
match `golden_paint.json`. 5 checks.

**the frame around the artwork (phase 3).** Every control has a tooltip; tool keys switch the tool and panel. 2 checks.

**the paint panel (P3).** Tool column, settings bar, colour picker, palettes, keys (E, I, B, [ ], X), Alt-click picking,
tooltips; plus the general frame: Sculpt icons, Explore, Pan, zoom and Fit, One tile view, guides, New and Reset with
Undo, the `?` shortcut list, the light/dark switch. 23 checks.

**P1a: paint kept as strokes (`S.art`).** A painted line crosses tile edges without a seam in every kind of repeat;
files and autosave bring it back the same; Detail scales it; a painting too big for a link is left out but the shape
goes. 5 checks.

**P1b: strokes follow the tile.** Push, smoothing, roundest and Curves carry the painting along, with Undo; moved strokes
save unchanged; busy paintings redraw in pieces correctly; repeated stirring keeps each line within its point budget; the
SVG tile matches the picture. 8 checks.

**P4: brush basics.** Opacity, Soft edge, Steadiness, Speckle, size keys, the cursor and its ghosts, odd saved values
refused. 8 checks.

**P5: layers.** New layer, order, eye, opacity and blend, painting on a hidden layer refused with a reason, exports draw
layers alike, names kept, the Old painting is the bottom row. 6 checks.

**P6: fill tolerance, gradient fill, pick preview, recent colours, My palettes.** 5 checks.

**P6.5: fuller gradients.** P6 files look as before; the owner's example (black to 45%, sharp change to 55%, white);
midpoints; Round, Sweep, Mirrored, Repeat, Back and forth; stop handles; Save this gradient; tooltips; phone layout; pick
dot; recent colours kept. 15 checks.

**P7: select, move, resize, turn.** M picks Select; drag moves a stroke in every copy at once; handles turn and resize;
arrows nudge; Delete; lasso; hidden-layer strokes not picked. 8 checks.

**P8: hold to straighten, freehand shape.** 4 checks.

**P9a, P9b, P9d, P9e, P9f, P9g: magic and pattern brushes.** Vine (same seed, same leaves; drawn right on p6, p4m and two
tiles), the Magic button, Make a brush (line, ellipse, colours, mirrored stamping), Edit and Change brush, Bend and the
ready-made rope/braid/ribbon/hearts, My brushes kept, the Last magic stroke box. 3, 1, 5, 4, 1 and 1 checks.

**P9h, P9h2, P9i, P9j, P10b.** Magic strokes cross tile edges without a seam (1); more tools on the Make a brush canvas
(1); every fun ready-made brush draws and passes the file reader's limits (1); brush size while drawing with the wheel
(1); two layers in the brush window (1).

**brush window I7, and I7 step 2.** Picking and moving parts, thickening lines, duplicate, overlap gap, Spin copies,
ready shapes, outlines. 3 + 1 checks.

**P10: Neon and Metallic, night tiles.** Glow without a seam, shine in bands, both survive a file; old paintings look
exactly as before, pixel for pixel. 4 checks.

**P11: Follow the thread (`08f-thread.js`).** A line longer than the repeat goes on; lit pieces lie on painted ink in many
kinds. A novelty kept as is. 2 checks.

**P13: aperiodic doodles with the paint panel's brushes.** 1 check.

**brushes and stamps in and out as SVG files (17f).** Every ready brush round-trips through its own SVG; hostile SVGs run
and load nothing; bad drawings say why; stamps place sharp across tile edges, turn while dragging, go out as real shapes,
survive a reload; Neon's Solid middle; the right-click pairs. 23 checks.

## Objects (I8)

**I8 step 1: cut, copy, paste, duplicate (08h).** 3 checks.
**I8 step 2a: ready shapes and Corners (08i).** Triangle, Polygon, Star, Rounded rectangle, Corners tool. 6 checks.
**I8 step 2b: slant, pull a corner, drag corners.** Works on triangles and two tiles. 8 checks.
**I8 step 2c: add and remove corners.** A shape with 72 corners refuses another. 7 checks.
**I8 step 3: the object list (08j, 17i).** Rows, names, restack keys, drag to reorder, hide, Move to layer, Group/Ungroup,
saving names and groups, 230 strokes with search, pointing at a row, phone sheet. 22 checks.

## Never-repeating tilings (aperiodic)

**aperiodic editor.** For every kind: default shape fits, no gaps or overlaps (3,000 random points, also with random
edges), Save writes a version 4 file, survives a reload. 5 checks (in a loop over the kinds).

**never-repeating tiles in the same layout (R1 batch 5: 27d2, 28c).** Chosen from the library; edges reshape with no gaps;
dots added, picked, removed; panning; Night tiles; reload; phone versions. 16 checks.

Touch checks for never-repeating tiles are in the "touch" part below.

## Saving and files

**phase 7a: My designs (IndexedDB gallery).** Automatic keeping, Saved sign, rename, copy, duplicate, delete with Undo,
Ctrl+S versions, Back up all designs, aperiodic entries, surviving a reload. 22 checks.

**phase 7b: share by link.** The design travels after `#`, compressed; opens exactly; a damaged link changes nothing and
says why; two-tile and aperiodic links; a too-big painting is left out. 10 checks.

**old saves.** Each sample in `tests/saves/` opens as it always did, re-saves as version 4 and opens the same; wrong or
half-readable files change nothing and say why. 8 checks.

**R1 batch 2: New sheet, design name, Share, codes.** New starts each kind plain with Undo; renaming; Surprise me; export
settings stay with their own design; codes add a brush, palette or gradient once; Make it mine. 16 checks.

**R2 batch A: nothing lost, no freeze, no repeated work.** An oversize painting comes back from My designs; a changed file
is kept before New; hiding a layer redraws nothing; Undo lets go of old steps under memory pressure (never the last ten);
a quick doodle is kept however you leave; windows move by their top strip; the hot ring (Q), its slots and phone
behaviour. 31 checks.

## Sharing and exports

**phase 7d: one export window.** Sizes come out as picked, colouring-page sizes, 3D preview in mm, each export shows only
its options, aperiodic pictures. 7 checks.
**R2 batch D item 14.** A kaleidoscope's SVG writes each stroke once and reuses it for every copy. 1 check.
**preview card (I11).** Link-preview tags exist; picture files exist; PNG is 1200 x 630, GIF 600 x 315, within size
limits; the GIF loops and its last frame matches its first. 5 checks.

## Print kit (phase 11, `32b`)

**print kit.** Laser: tiles fit whole inside the margin, shared edges cut once, both kinds counted with two tiles. 3D:
watertight, volume within 2%, a part per colour, all on the bed. File names and valid zips for SVG, 3MF and STL; a message
when no whole tile fits; settings remembered; the zip writer is unchanged. 14 checks.

## Library, names and search

**R1 batch 3: every tool on the strip with its name, and the sculpt settings bar.** Every icon drawn and distinct, one
click picks a tool. 5 checks.

**one list of commands, their keys, and the search that finds them (35, 36).** No two commands share a key; tool keys;
holding a key; Ctrl+K search by plain words; every searchable command runs; keys can be changed, swapped, refused, reset;
other keyboard layouts; phone menu search. 20 checks.

## The interface

**the calmer layout (4b).** Redo only when useful; panel and buttons fade while dragging; messages fade; aperiodic frame
has its own tools. 7 checks.

## Phones and touch

**touch: real multi-finger touches.** One finger pushes or paints; two fingers zoom or move the view; two-finger tap
undoes, three-finger tap redoes; pen pressure and palm rejection; never-repeating touches; no mouse events seen. 13 checks.

**phone size: bottom toolbar, pull-up sheet, More.** Clicked with the mouse at phone size. Buttons at least 44 px, sheets
open and close, the export window fills the screen. 13 checks.

**phones, fingers and pens (R1 batch 7: 37, 38).** Real touches on bars and edge sliders, sheets one at a time, the quick
wheel, the pen's two ends and side button, no phone bars on a computer. 20 checks.

## Speed and tidy-up equivalence (R2 batches)

These make sure faster code gives the same answers as the old code; they do not time anything. Each is 1-2 checks.

- **B item 4:** pointing without moving copies back the finished scene (at most 1 full draw per 6 moves).
- **B item 21:** the colour picker's pictures are drawn on first open, not at start-up.
- **B item 12:** panning never-repeating tiles slides the finished picture.
- **C item 6:** letting go of a push finds the same copies as the plain way.
- **C item 7:** a Vine being drawn adds only its new stem each frame.
- **C item 10:** Fill looks at a window round the click and finds the same area.
- **C item 13:** dragging selected strokes gives the same records with kept lists.
- **C item 18:** never-repeating tiles: Undo does not bend every doodle again.
- **E items 19 and 20:** reopening the brush library draws nothing again; letting go of a magic slider works once.
- **E tidying (five parts):** one `rgbOf`/`mix` (200,000 random colours), one `polyHas` (400,000 cases), one `svReg`/`svBox`,
  one `keepSwitch` for the eight remembered switches, and every start-up function being a function declaration.

---

# Speed tests (the bench files)

These time things instead of pass/fail.

- **`python tests/bench.py`** (runs without the graphics card) times a push move, a painted push move, letting go of a
  painted push, autosave of a painted tile and a smoothing step across about 18 kinds of repeat; a busy painting (200
  strokes), a very busy one (1,000 long strokes), 50 gradient fills, selection drags and a lasso, opening the object list,
  and **frame times** during a real 2-second mouse drag.
- **`python tests/bench_fine.py [runs]`** times the fine triangle grid next to the ordinary triangle grid in one page
  (cold and warm builds, outlines, smoothing, roundest, push moves, release, drag frames).
- **`python tests/bench_real.py gpu|soft|slow`** times real drags frame by frame: with the graphics card, without it, and
  "slow" (phone-sized, processor slowed 4 times). It also times one-off actions such as a 4K picture and an A4 300 dpi one.

**The 16 ms rule.** At 60 frames a second a frame has about 16 ms. The target is that the 95th-percentile frame (p95:
19 of 20 frames are as quick or quicker) of a drag stays under 16 ms. p50 is the middle frame.

**How to compare.** Numbers depend on the computer and swing about 10%, so compare only runs on the same computer. To judge
a refactor, time old and new `index.html` side by side in one browser, alternating, and compare medians.
