# Monotile Sculptor: full code notes (archive)

This is CLAUDE.md as it stood on 2026-12-18, kept whole so nothing is lost. CLAUDE.md itself was cut down to the
rules that apply to every session; the detail per feature, phase and file lives here. Before changing an area,
search this file for its file number (`08b`, `17e`) or function names. Add new detail to the matching section here,
and only rules every session needs to CLAUDE.md.

---

# Monotile Sculptor: notes for Claude

A tessellation editor in one self-contained HTML page (`index.html`): canvas 2D, no dependencies. Hosted
with GitHub Pages from `main`.

**`index.html` is built, never edited by hand.** Edit the pieces in `src/`, then run `python build.py`.
- `src/page.html`: markup, styles and controls, with one marker line where the code goes.
- `src/js/NN-name.js`: the code, one file per section, joined in file-name order into the page's single
  `<script>`. All pieces share one scope on purpose (no modules); the tests also reach names like `S`,
  `push` and `cache` through that shared scope. To add a piece, pick a number that puts it in the right order.
- `build.py` keeps whatever line endings `index.html` already has (Windows checkouts use CRLF), and
  `build.build()` returns the page text for the checks. Commit `index.html` together with `src/`.

## Working with the owner
- Explain things in plain, everyday language, with step-by-step instructions for anything technical.
- UI text is plain too, and every control has a tooltip (see the two `TIPS` tables).
- The owner values speed: it should stay smooth. Measure, do not assume.
- Say plainly when something cannot be done as described or was not tested.
- When a phase is pushed, update the Progress block in `README.md` (bars, counts, date).
- How to report (owner, 2026-12-16), in any message that finishes a step or needs something from the owner:
  1. Open with one plain sentence on where things stand: what is done, and whether it is live or only on the owner's computer. Bold the key words.
  2. "What changed": short bullets in everyday words, from the owner's side of the screen (what they will see or can now do), not the code. Bold each thing's name at the start of its bullet.
  3. "To try it": numbered steps (which button or key, and what they should see).
  4. "Not tested" or "Good to know": what was not checked (real phone, other browsers, only by eye) and anything still a bit weak.
  5. Honest and specific: real numbers ("all 582 checks pass"); if a first try was wrong, say so.
  6. If something needs the owner's decision or yes (such as pushing live), end with that one question alone in its own paragraph, naming the action in plain words. Otherwise ask nothing.
  Short: headings only when they help, no recap of what they already know, no jargon (explain any unavoidable technical word in a few words).

## Checks (run from the repo root)
- `python tests/check.py`: pass/fail safety net, all of it in about 3-4 minutes (2026-12-14; it was 18). Its first check fails if
  `index.html` does not match a fresh build of `src/`. While working: `python tests/check.py word` runs only the parts with that word
  in their title (`--list` shows them with their times). Run all of it before every push; not for changes to notes only.
- How it runs (a 4-core computer, like the cloud ones, uses all 4; `tests/part_times.json` = part times from a cloud run, so a fresh computer still starts the longest parts first; refresh it now and then from the temp folder's `monotile-check-times.json`): `tests/parts.py` cuts the long middle of `check.py` at its `# ----- title` lines and runs each part in its own browser, eight at once
  (`CHECK_WORKERS`). A part starts on an empty page with the welcome note put away. The helpers and values it uses from earlier parts
  are found by their names and carried over, but not what earlier parts did to the page: set up the theme, angle and so on yourself.
  New checks: give them a `# ----- title` line. Parts sharing a browser page made with `new_page` stay together. A part that fails is run once more on its own; a NOTE says when it
  then passed. `--one` runs everything in one browser as before; `--record...` always does.
- `python tests/bench.py`: timings. Compare only runs from the same computer.
- Both need Python with Playwright and its Chromium (`pip install playwright`, `playwright install chromium`).
- `tests/golden_push.json` fingerprints 60 push results. Re-record (`check.py --record`) only after a
  deliberate change to pushing, never to make a failure go away during a refactor. If it fails on a fresh,
  unchanged checkout, the computer differs from the one that recorded it: record once before starting.
- `tests/golden_more.json` fingerprints 149 results of smoothing, grow/carve brush, roundest, fit to a
  drawn shape, outlines (smoothed, straight edges), tile colours, changing detail, two-tile families and
  painted art after a push and a smoothing step. Same rule: re-record (`check.py --record-more`) only after a
  deliberate change to one of those.
- A grid check confirms each grid's pieces agree (see "The grid" below); it loops over `GRIDS`, so a new grid
  is checked automatically. The triangle grid also has real-mouse gap-free checks at every detail level,
  save/open and reload. `tests/golden_tri.json` fingerprints smoothing, brush, fit, outlines, colours and
  paint per group, one and two tiles, as labelled entries (`p6/36/2/soften`), so a new group only adds
  entries. Mutations, replay and Surprise me on triangles were only tried by hand. Triangle starting tiles
  are checked for straight edges (counted corners), placement near the middle, no gaps and copies agreeing;
  "Size of tile A" is checked hidden in One tile mode and shown in Two tiles mode.
- Two more checks: two-tile Grow/Carve strokes (with "keep in one piece") never empty a tile or leave it in
  pieces (a brush step that would is undone, like a push); a tile filled with one colour stays 100% filled
  after big pushes. Puzzle mode was removed at the owner's request.
- Saves: every sample in `tests/saves/` opens as the old page opened it (files, the tile and aperiodic
  autosaves, a kept design), re-saved as v4 reopens the same, both Open buttons open either kind, newer,
  foreign and damaged files (including a late failure) change nothing and say why, and opening a design
  with the other tile count keeps the one it replaces.
- `bench.py` includes `36 p3`, `72 p3`, `72 p6` and `72 p31m` rows for the triangle grid. It swings by about 10% between runs. To judge a refactor, time the old and new `index.html`
  side by side in one browser, alternating, and compare medians (an old-vs-old run shows the noise).
- Painting tools are driven with the real mouse (every tool, stamps, rainbow, pick, clear + undo) on four
  setups and fingerprinted in `tests/golden_paint.json` (Math.random is seeded); re-record
  (`check.py --record-paint`) only after a deliberate change to a painting tool. Touch is checked with real
  multi-finger touches (CDP `Input.dispatchTouchEvent`): one-finger push/paint, pinch zoom without editing,
  aperiodic pan and pinch. `bench.py` ends with frame times during a real 2-second drag (work behind each
  drawn frame, p50/p95, and the release); the target is p95 under 16 ms.
  It counts script time only (pointer handlers plus `draw`), not the browser's own layout and painting,
  and each case is one run of about 120 frames, so p95 rests on few samples. Like `golden_push.json`,
  `golden_paint.json` may need re-recording once on a different computer; spray and googly eyes assume one
  pointer event per mouse move, so they are the likeliest to differ.
- The frame (phase 3): every visible control has a tooltip (on itself or its label/slider row); tool keys and
  the panel page; Explore toggles its page (Export opens the export window, phase 7d); Pan tool, Space and the middle button pan without
  editing; zoom button and Fit; One tile view; G and the eye; a kind of repeat keeps its tile (and Undo);
  New and Reset to roundest ask first; ?, light/dark remembered, fold; aperiodic mode in the same frame.
  Tests run at 809 x 850 (bench at 989 x 900), so the drawing is the size it was beside the old side
  column and mouse fingerprints land where they did. Random drags stay left of the panel.
- Touch and pen (phase 4): two- and three-finger taps (both editors), two-finger pan, pen pressure via CDP
  `Input.dispatchMouseEvent` with `pointerType:'pen'` and `force`, a touch right after the pen is ignored,
  and the phone layout at 390 x 844 (44-pixel targets, sheet up/away, More, handle). Phone checks click with
  the mouse; no real phone has been tried.
- Phase 5 checks: every kind of mix gives four colours, My mix survives a file and a reload, a following ink
  shows each copy's own colour darker (read from the canvas) before and after a colour change and after reopening,
  the welcome note shows once, and every starter opens gap-free with Undo going back.
- Phase 7a checks: My designs save/update/save as new/rename/open (asks first)/copy/delete + Undo, reload, aperiodic
  entries, a file forgets the entry. IndexedDB is not cleared between checks inside one run (a fresh browser each run).
- Phase 7b checks: links round-trip on a fresh page (`browser.new_page`, its own storage), ask/Undo, two-tile links,
  dropped painting, damaged links, aperiodic links. Undo restores the tile, not the view, so those compare shapes only.
- Phase 7d checks: window opens/closes, keys wait, preview shape and size text per size, picture and colouring page
  sizes read from the PNG header, 3D mm follows the slider, options per kind, aperiodic picture size, phone fit, and
  every export's file name.
- Phase 8 checks (`CURVES`): every group, one and two tiles: trace, random point moves, random points inside exactly one
  copy's curve, cells agree, mirror sides straight, file round trip; real mouse: key 4, click adds (cells unchanged), drag,
  nudge (one Undo), lock, double-click removes, file, link, a push lets the curve go and Undo brings it back, phone bar.
- Phase 9b checks: mirror marks only on real mirror edges (every group, one and two tiles, after pushes and a smooth
  step), centred on a straight mirror edge; real mouse: shown on the copy under the pointer, hidden by G, Paint, the switch
  (stored) and zooming right out, shown in One tile view, never drawn by exports; the two card groups and the new names.
- Paint P1a checks: a real-mouse line crosses tile edges with no seam in every kind of repeat (one and two tiles; turning the
  'lighter' add off makes it fail); old painted samples pixel for pixel (`tests/saves/expected_pixels.json`, made with the page
  before strokes, at 809 x 850); file and reload keep strokes and look; Detail scales strokes; big stroke paintings leave links.
  `golden_paint.json` fingerprints the strokes (`artSave`) since P1a.
- Paint P1b checks: a real-mouse push in every kind of repeat (one and two tiles) keeps the line's points in their own copy
  (measured before letting go, points within about a cell of an edge left out: tidying may then hand torn-off bits over),
  draws the moved line without gaps (pieces squeezed under 3 px skipped), Undo gives the strokes back, and the bent
  picture while dragging differs from the result in under 6% of pixels (also with WebGL off, `glb=false`); smoothing and
  Reset to roundest on 7 kinds, one and two tiles (no gaps; smoothing also keeps copies); moved strokes save unchanged.
  A test wraps `moveRecipe` to see where the original points went.
- Paint P1c checks: every kind of stroke (pencil, spray, rectangle, filled ellipse, four stamps, rainbow, a following ink,
  eraser, fill) painted with the real mouse on p1, p6, p6m; the SVG tile drawn by the browser matches `tileCanvas` (under 3%
  of pixels, the outline), has no `<image>` and a `<mask>`; reused copies match copy-by-copy drawing; Save draws fresh.
- `python tests/bench_real.py gpu|soft|slow`: real drags timed frame by frame (bench.py runs without the graphics card, so it looks slower than a normal computer).
- The checks do not cover the colour picker canvas, breed/replay, real phones or how 3D files behave in a
  slicer. Add a check before refactoring an area that has none.

### Checks: working details (moved from CLAUDE.md, 2026-12-22; newer than the notes above where they differ)
- How it runs: `tests/parts.py` cuts the long middle of `check.py` at its `# ----- title` lines and runs each part in its own
  browser, eight at once (`CHECK_WORKERS`; a 4-core computer uses all 4; `tests/part_times.json` lets a fresh computer
  start the longest parts first). A part starts on an empty page with the welcome note put away. Helpers and values
  from earlier parts are carried over by name, but not what earlier parts did to the page: set up the theme, angle and so on
  yourself. New checks: give them a `# ----- title` line. Parts sharing a page made with `new_page` stay together. A failing
  part is run once more on its own; a NOTE says when it then passed. `--one` runs everything in one browser; `--record...` always does.
- Speed (2026-12-23, 14 minutes down to 7, same checks): `parts.py` cuts the file once and hands each part over packed (it took 6 s in every part);
  the check browser runs with `--disable-gpu` (`page_with_hooks(args=...)`; same pixels; `bench.py` does not use it); `undrawn()` leaves out the
  pictures between the mouse steps of a drag, for checks that go through every kind of repeat and look only at the end (the moves stay real, the
  last picture is drawn). Not for checks about what is seen during a drag. Compare pictures in the page, never by sending pixels to Python.
- Between two saved designs use `fresh_page`: it stops the page storing anything after the clearing (a late autosave leaked colours into the next).
- `python tests/bench.py`: timings (runs without the graphics card). Compare only runs from the same computer; it swings
  about 10%. To judge a refactor, time old and new `index.html` side by side in one browser, alternating, and compare medians
  (keep the old page with `cmd /c "git show HEAD:index.html > file"`; PowerShell's `>` writes UTF-16).
  `python tests/bench_real.py gpu|soft|slow` times real drags frame by frame. Drag frame target: p95 under 16 ms.
- Fingerprint files: `tests/golden_push.json` (push), `golden_more.json` (smoothing, brush, fit, outlines, colours, detail,
  two tiles, paint after push), `golden_tri.json` (triangle grid, labelled entries), `golden_groups.json` (newer square
  groups), `golden_paint.json` (painting tools by real mouse, Math.random seeded). Re-record (`--record`, `--record-more`,
  `--record-paint`, `--record-fine` adds only missing fine-grid labels) **only after a deliberate change** to what they cover, never to make a failure go away during a
  refactor. If one fails on a fresh, unchanged checkout, the computer differs from the one that recorded it: record once
  before starting.
- Saves: `tests/saves/` has a sample of each old format with `expected.json` (and `expected_pixels.json` for old paintings).
  A new format version adds a sample of the outgoing one; re-record with `--record-saves` ONLY on the page from before the change.
- Tests run at 809 x 850 (bench at 989 x 900). tests/common.py keeps the side panel open (`window.keepPanel`) and sets
  `window.noIdeaTip`; checks of what people see use their own page without it. The paint column covers x 88-136 and the
  paint bar wraps a row more there, so real-mouse strokes start right of it and at y 250 or lower. A tap sent right after
  CDP touches can lose its click: use `click`. Helpers in check.py: `sculpt`, `pattern`, `to_paint`, `to_sculpt`,
  `paint_tool`, `new_tile`, `to_mode`, `to_doodle`, `gal_click`, `downloads`, `open_export`.

## How the code is laid out
Sections are marked `// ---------- name ----------`; each starts its own file in `src/js/` (`00-basics.js`
holds `$`, `cv`, `ctx`, `mod`). The aperiodic module (`const aper`) is one closure split over `27a`-`27g`
(shapes, drawing, edge editor and saving, edge dragging, pattern pointer, export, controls): 27a opens it,
27g closes it, and the pieces share its local names, so they only work joined in that order.

**The frame** (`src/page.html`, `17-interface.js`, `28-frame.js`): the canvases fill the window; floating
pills (`.pill`) hold the mode switch, New/Export/light-dark/help, the tool strip (`#strip`), Undo/Redo and
the view pill. One panel (`#side`) shows one `section.page[data-page]` at a time: `showPage(name)` and
`syncPage()` pick it from the tool (`Shape`, titled Sculpt, for push/add/remove, `Draw` for paint, `View` for pan) or from
Pattern/Explore/Designs; in aperiodic mode `Aperiodic` (or More/Designs) (a MutationObserver on `body[data-aper]` resyncs).
`.tiles-only`/`.aper-only` hide strip buttons per editor. `#sym`, `#detail` and `#akind` stay as hidden
selects; the picture cards (`data-sym`, `data-akind`) and the Detail segment (`data-detail`, an index into
`GRID.sizes`) set them and call their `onchange`. Card names come from each grid's `names`; Detail tooltips
from `GRID.cells`. `syncControls()` (from `refresh` and `syncAngle`) keeps cards and Detail pressed.
`slots` keeps one tile per kind of repeat and tile count for the visit (not saved). `ask()` asks before New,
Reset to roundest and a starting pair replace an edited tile (`edited()` compares with `pristine`, the
tile `fresh()` made); any click elsewhere answers "keep mine", and keys wait while it or the shortcut list
is open. Space pans only when no control has the keyboard; touching the canvas hands the keyboard back.
Sculpt and Pattern (4c): Push/Grow/Carve are one strip button, `#sculptBtn`, whose icon follows `sculptWith`;
the `[data-tool=push|add|remove]` buttons are the switch at the top of the Sculpt page (`data-page="Shape"`).
`#patternBtn` opens the `Pattern` page (cards, Detail, colours, two-tile settings, roundest, More settings).
`AWAY` lists pages that are not a tool's own; `#strip.away` pales the tool button while one shows.
Tests reach them through `sculpt(page)` and `pattern(page)` in check.py.
Matching edges (6): `11b-matching-edges.js`. `outline()` loops also carry `raw` (unsmoothed) and `js` (junction
indices); `tileSides()` splits them into sides, each with its neighbour copy `nb` (partner = `inv(nb.t)` of the
side), cached per `shapes()`; `symmetryMarks(s)` finds turning points (fixed points of turns, numbered by
`turnOrder`) and mirror lines (fixed lines of mirrors; glides have none). `drawMatches` runs from `draw()` while
pointing with a Sculpt tool, guides on, not dragging.
Mirror marks (9b): also in 11b. `mirrorRuns()` (cached per `shapes()`) lists, per tile, its mirror edges: sides whose
neighbour `nb` is a mirror (det < 0) keeping both ends in place, joined per mirror line, ends taken from the drawn outline.
`drawMirrorMarks` (from `draw()`: guides on, not painting, panning, lasso, Space or Metamorphosis; kept during sculpt drags on `drag.brush`, runs refreshed at most every 150 ms) puts `mirrorMark` (white
dot, black edge, black M centred by its measured outline) on the copy under the pointer with a Sculpt tool, `cFocus` in
Curves, or the tile in One tile view; none when the tile is under 60 px or an edge under 36 px. Switch `#mirrorMarks` on the
View page ("Guides").
Colour and first run (5): `06b-colours.js` (before 07, which sets colours at start-up: keep its helpers function
declarations or early consts) holds My mix (`MY_MIX`, `keepMix`, `harmony`) and the inks that follow the tile
colour: see-through white/black `#rrggbbaa` in `pal`, so `layerCanvas` draws them with alpha over each copy's own
fill (`followInks`, `follows`, `shadeOf`, `inkLook`, `showTileInks` for Paint's "From the tile colours" row).
`29b` wires the mix controls, the welcome note (`#hello`, `localStorage` `monotile-hello`, shown only with no saved
work) and the starter buttons; `29a-starter-data.js` is generated by `tools/make_starters.py` from the drawings in `tools/starter_designs.js` (exact interlocking outlines + stroke recipes;
`d` = a tile design packed by `compactDesign`, `a`/`z` = a never-repeating design and its zoom; nine, shown 3 x 3) (re-run it, then
build, if the save format or shaping changes; `--shots` saves pictures to look at). Starters open through `openFile`.
Holiday wrapping paper (I12, pushed): nine more designs under New (`#holidays`, a second 3 x 3 grid under Surprise me; both galleries are now fold-out headings, see "New sheet galleries" below). Drawn in `tools/holiday_designs.js` (the same `mk` helpers as
`starter_designs.js`; `T.toP` was added to what `art` receives), listed with their one-line texts in `HOLIDAYS` in `tools/make_starters.py`, and made by `python tools/make_starters.py --holiday`
into the generated `src/js/29a2-holiday-data.js` (`const HOLIDAYS`, smaller pictures: webp quality 0.55 where the starters use 0.7; `--only=Name --shots` previews without writing). `29b` builds the buttons
(`useStarter`, the same path as a starter); `34` closes the sheet on a click; `36` lists each as "Holiday design: name". Kinds: Half turns, Fine 12-way kaleidoscope, three-fold with hexagon+triangle (two tiles),
Fine 8-way kaleidoscope, Diamond quarter turns, wavy strips (two tiles), tilted squares (two tiles), circles and gaps (two tiles), harlequin diamonds (two tiles). Colours: later copies of a group are the
first three colours darkened, so pale colours go in colours 2 and 3 of `cols`. Easter eggs is a half-drop one tile (p1 at 60 degrees, no `poly`, `sm:0`): its sides lie on lattice lines so they are exactly straight; a design with a tilted pair (squares, circles) gets staircase sides, so avoid pairs for shapes meant to be straight. Fir trees uses `sm:7` and keeps stars and baubles away from the tips.
Fir trees (redone, I12 round 3): triangle grid, `tp1` Hexagon slides, two tiles. Upright trees can only slide (a turn or flip hangs one upside down), and a 60 degree tree is a triangle, so the tile is a six-triangle block of the grid: a tree (a triangle two grid steps long, tile A) plus the two small inverted triangles under its base (the sky, tile B). Found by listing the 6-cell blocks that tile by the tp1 slides. `mk` gained `species:(q)=>0|1` (which tile a cell belongs to, from its place in the design frame) to build this; every side lies on a grid line, drawn with `sm:2` (at `sm:0` the 60 degree sides come out serrated). The trees and sky are painted solid over the tile colours (bands, garlands, baubles, star) so the three slide colours do not show.
New starters (I13, `tools/new_starter_designs.js`, `python tools/make_starters.py --new` -> `src/js/29a3-new-starters.js`, which does `STARTERS.push(...NEW_STARTERS)` so they land in More starters): Whirlybirds (fp3, N 54), Cogwheels (fp6, N 54: the fine triangle Detail must be 54/90/180, 72 makes a file that cannot be reopened), Clover (qp4), Argyle (qp4d), Beehive (tp1), Water lilies (p4m, paint only). Each uses its kind's own start tile, with art placed from the turning points (`tools` probes: the fixed points of `G.ops` mapped through `toP`; a fine grid's plane scale changes with N). The strokes are drawn whole in every copy, so a design must stay inside its own tile.
My designs (7a): `30-my-designs.js`. IndexedDB `monotile`/`designs`, entries `{id,name,created,saved,mode,kind,thumb,data}`
with `data` the wrapSave text (so opening goes through `openFile`, which now returns true on success and forgets the
entry via `galleryForget`). `galleryCur` maps 'tiles1'/'tiles2'/'aper' to an entry id; New (tile editor) forgets it.
Window `#desWin` (R3 step 6; `openDesigns()`); while it is open its messages go through `gallerySay` to `#gNote` and `#ask` is lent to it, as the
page behind a window cannot be clicked. `gallerySync` (from `syncPage` and `syncControls`)
keeps the Save buttons current; its state is `var` because those run before 30 loads. `ask(text,yes,no,words,always)`
also asks before Delete. The aperiodic module exposes `save()` and `meta`.
Share by link (7b): `31-share-link.js`. `page#d=` + base64url(deflate-raw(JSON of the v4 wrapper, meta name only)); tile
designs packed by `compactDesign` (`c:1`, s string, maps `u`, indices `i`, width `w`), unpacked by `expandDesign` (also
used by `starterSave`). Painting dropped over `LINK_MAX` characters. `openLink` runs at start-up and on `hashchange`,
switches to the link's tile count first, asks, opens through `openFile`, and removes the hash. Unpacking is capped.
Export window (7d): `32-export-window.js`, `<dialog id="xwin">`, opened by `#exportBtn` (`openExport`) in both editors.
Kinds `[data-x]` (pattern, colouring, tile, svg, patsvg (aperiodic), 3d, link, project); options carry `data-for` (kinds
they belong to) and keep their old ids (`mm`, `depth`, `which`, `amm`, `adepth`, `share`, `save`/`open`/`file`,
`asave`/`aopen`/`afile`). Sizes in `XSIZES` ("screen" = the canvas's own pixels). `printCanvas(w,h,blank)` (18) and
`tileCanvas()` (15) return canvases; the aperiodic module's `exports` (`patternCanvas`, `tileCanvas`, `tileSvg`, `patternSvg`,
`solid`, `tileMm`, `file`) draw through `paintTiles(a,w,h,k,bg)` (27b). `save()` also writes to `#xDone` (`xNote`), since the
modal covers `#status`. Keys wait while the window is open. Tests use `downloads(page, items)` / `open_export` / `close_export`.
Curves (8): `11c-curves.js`; tool `curve` (key 4, fourth `[data-tool]` on the Sculpt page, `.page.curves` swaps `.nc`/`.cvo`
children). `S.curve` = `{sig,P,sm,sd,lp}`: P per side [corner,handle,handle,point,...,corner] in the tile's own lattice
coordinates, sm smooth flags per point, sd per side `[species, partner side, map onto it, reversed]`, lp sides per species
in loop order. The curve carries its own topology (traced once by `curveTopo`/`curveFit` from the cells' junctions), so
it does not depend on the cells after tracing. It counts only while `sig===cellSig()` (`curveNow()` drops a stale one);
`shapes()` then returns `curveShapes()` (pts = the flattened curve, `edge` = the cells' own outline for 11b). In Curves mode
an untouched tile shows a fresh tracing (`cTraced`, not in S). `rigOf(cur)` ties points with a union-find whose links carry
maps (pos = T(root)); a root's stabiliser group is averaged over (`rigProject`): turning points stay put, mirror points
slide. `curveApply` hands cells over (`cellsFor`: each base cell to the one copy whose curve holds its centre, else the
edit is refused), then morphPaint/remember like commit; `curveKeep` for changes that keep the shape. `cFocus` (the copy points are drawn on) follows the pointer only while nothing is picked (`cSel`);
a click away from the picked copy clears `cSel` and refocuses (`curveFocus(at,true)`). Live drags live in
`cLive` (tied to `drag`), nudges in `cNudge` (settled by a timer, undo/redo, tool change). `copy()` carries `curve`, and
`changed()` compares it. Saved as the optional `design.curve` (`curveSave`/`curveRead`, checked by building the rig).
Calmer layout (4b): `say(t,stay)` fades messages after a few seconds; `fadeUi` adds `body.drawing` during a
stroke (push/grow/carve/paint, aperiodic doodle) so pills and the panel fade, switch `#fadeUi`, remembered in
`localStorage` `monotile-fade`; `showRedo` hides Redo with nothing to redo (`aper.canRedo` for aperiodic);
rarer settings sit in `details.more` ("More settings"; tests open them with `d.open=true`).
Slots keep the corner angle too; a new Slide/Half-turn tile after a fixed-angle group starts square. Pan is `panX`/`panY` in screen pixels inside `screen()`; Fit clears it. `single`
(One tile view) and `guides` only change `draw()`, never exports. In One tile view the hidden copies do not react:
`sideAt` looks only at copy I of each tile, `curveFocus`/`curveDraw` keep `cFocus.t` at I, and a stroke must start on the
shown tile (Push and Carve: or with the brush reaching its outline, `shownNear`), else it says so and does nothing. A
stroke that starts on the tile still paints across its edges as usual (the art wraps round, as in the pattern). Functions in 28 that earlier files call
during start-up are function declarations (hoisted); keep them so. The look is `html[data-look]`,
remembered in `localStorage` `monotile-look`.
Phones (below 700 px, phase 4): the strip is a bottom toolbar, `#side` a sheet above it (`fold()` puts it
away; `sizeSheet()` sets its height and `--sheetH`, which lifts Undo/Fit; `#grab` resizes it). Tapping the
tool in use toggles the sheet; Pan, Explore, New and Export are reached through the `More` page
(`data-proxy` buttons click the real ones). Two fingers zoom about their midpoint and move the view
(`zoomAt`; the wheel zooms about the pointer); a two-finger tap undoes and a three-finger tap redoes
(detector at the end of 28, both canvases). Pen pressure scales `brushPx` (`pressure`); touches within
1 s of pen use are ignored (both canvases). The aperiodic canvas also zooms about the fingers and pans with
two (within its usual 60-unit reach); its third finger starts nothing. Crossing 700 px puts the sheet away or opens the panel. The sheet opens low (`peeking`, `peekH`): down to the
element marked `data-peek` on the page shown, else halfway; `#pullUp` ("Pull up for more") shows when more is below.

**Straight sides (26 step 1, `11d-straight.js`).** A piece is straight when its handles lie on its chord (`pieceStraight`); nothing new is saved. When a point moves (`rigMove` on a rig with `keep`, filled by `keptStraight` at the start of a drag or nudge) the straight pieces get their handles at the thirds again (`relayStraight`), so they stay straight and a slant has no kink at its turning point; `lineCurve` marks a point sharp where two kept lines meet at an angle. Mirror pieces (all four points stuck on a mirror, `pieceOnMirror`) are re-laid whatever their handles say and a dragged handle stays between the ends (`mirrorClamp`): before, a handle moved with its corner past the other end and drew a hairline. `curveApply` also refuses an outline that `doublesBack` (unless it already did). `#cLines` "Straight lines" (`monotile-lines`, on): a point added on a straight piece is sharp, straight pieces show no handles (`handleShown`), a dragged corner is pulled (`snapCorner`: screen px, near 6, phone 12; steps of 15 degrees, level and upright with other corners, equal to another side's length, else a grid point; each catch is a line of places a.dq=b through the affine map pointer to corners, at most two together; thin cyan `drag.guides`; Alt lets go; not in the Spiral view; nudges do not pull). Off: a dragged smooth point bends its lines as before. Tidy up leaves a side made only of straight pieces; removing a corner between two straight pieces leaves one straight piece. Checks: part "straight sides". Step 2 (dashed lines) can use `pieceStraight`, `keptStraight` and `lineCurve`.
**Second pass (2027-01-01).** *Painting (`11e-curve-carry.js`).* A curve edit no longer carries paint by where whole cells went (`morphPaint`, which made straight painted lines wavy). `curveFollow` (from `curveApply`) builds the map from the outline before to the outline after: `sideMatch` pairs points of each side (piece by piece; straight pieces by chord fraction, curved by parameter; when points were added or removed the unchanged pieces stay paired and the rest go by length), `carryLoops` makes each species' polygon with each point's movement, `meanMove` blends them by mean value coordinates (Floater 2003; Hormann and Floater 2006; in screen shape, own code), and `curveCarry` finds the copy that holds a point (as `cellsFor` does, a hair to one side). Partners give the same answer on a shared side; a lean or stretch comes out exactly; an edit that ends where it started leaves the strokes untouched. Strokes go through `moveArt` with `carry.fine` set (long pieces cut before moving: `movePath`'s midpoint test misses an S bend), fills through `fillsFollow`, old pixel painting through `pixelFollow` (09) with the weights taken from the new outline back. It is worked out once, on release. Where a tile is pinched very hard the weights can fold the inside over (seen only with several large random drags); line width follows the stretch, as with a push, and a two-point line takes it from its ends only. *Limit.* `dragTo`/`curveOk`: every frame of a drag (and each nudge) runs `doublesBack`, `cellsFor` and the whole-tile test; a place that fails is bisected towards the last good one. *Straighten edge*: a picked corner straightens the runs on both its sides, a handle or smooth point its own run (a run goes from one sharp point to the next). *Pull*: `snapCorner` solves one weighted least-squares over all catches (weight endless within half of `near` = 8 px, phone 16, nothing at `near`), so it is continuous; two catches meeting at a narrow angle can still move the corner several pixels for one. *Said:* dragging the middle of a straight side; Grow, Carve or a push that lets straight sides go (`hasStraight`, 17). Alt's keydown and keyup move the dragged corner at once.

**A tap that only closes a panel (`tapShut`, 17 and 28d; from the three visitors, 2027-01-01).** A press on the canvas that closes Repeat, Menu, View, Edges and rules, Settings, Tile colours or Explore, and is let go within 6 px, is dropped (`dropStroke`): no mark, no Undo step. A drag from the same press works as always. The paint pop-ups (colour, brushes, Effect, Layers, objects) are left out on purpose: after choosing there, a tap is meant to paint.

**Sharp with Straight lines on (`sharpStraight`, owner 2027-01-01).** The way back from Smooth: only the pieces that meet at the picked point (and its partners) go straight. A smooth neighbour stays smooth: its far handle is turned in line with the new straight piece, as long as the old one reached that way (a third at least). A neighbour whose other piece is straight already becomes a corner (`lineCurve`). With the switch off Sharp only frees the handles, as before.

**A push keeps the straight sides (26 step 1b, `11f-curve-push.js`).** Whenever a curve is in use (`keepsCurve`), straight sides or not; a push on a tile without one is cell for cell as it was. The exact outline is pushed by the push's own steps (`pushCarry`), not traced again: `pushParts` cuts each piece where the movement starts and ends (de Casteljau, so the unmoved parts are exactly as before; an unmoved bit under 0.25 cell, 4 on a curved piece, is fitted with its neighbour), `pushRun` fits the moved parts that sit beside each other as one run (`bezFit`, tolerance 0.3 of `curveTol`; corners with an angle stay), a self-paired side is done by halves, partners are derived by their map, and the cells come from `cellsFor` (so gaps stay impossible). No piece reached: the start curve and cells are kept. Such a push is made of steps four times finer (`push(...,finer)`): with the ordinary ones, a grab and its turned copy overlapping at a turning point folded the movement into a zigzag (`forwardOf` did not converge there). The cells by the old rule are worked out only if the outline cannot be used (`f.cells()`). An outline that would cross itself or a neighbour: the push stops at the last good place (`drag.good`) and says so; with none yet, the ordinary push runs and the curve is let go. Grow and Carve still drop the curve and now say so. Pointing with a sculpt tool marks the curve's own sides (`tileSides`, 11b). A pinned corner is not pulled (`snapCorner` had nothing to measure by: NaN points, "Invalid typed array length"). Checks: part "straight sides".

**A fill's hole moves with its mark (`holdRigid`, `08b`).** Stamps, dots, words, photos and own stamps keep their shape in a push or curve edit; the fill poured round them was bent, so its hole no longer fitted (slivers of tile colour, with a push too). In `moveArt`, a bucket fill's outline points near such a mark made before it (distance map of its ink; dots by their circles) move as the mark does (`rigidMove`), fully within 0.3 cell, easing out by 1.2.

**Second pass on the curve push (26 step 1b; `11f-curve-push.js`).** *Beside a turning point* (`pushHold`, `holdArms`): a grab there meets its own turned copy and the two cancel, so a press within `PUSH_HOLD` (0.4) of the brush's reach of a turning point is moved along the outline to that distance (press and pointer alike, so the movement is the pointer's). Pressed within 3 px of the point, the drag's way picks the side (kept after 8 px). Either side of the exact middle gives mirror-image results: one answer for both would mean no movement. Turning points on a mirror line are left alone. The arrows are taken from the held place (`d.info.held`). Only with a curve in use. *No barbs* (`pushBend`): where the carried points turn tighter than `PUSH_BEND` (a sixth of the brush's radius, `f.brush`, aimed 1.5 times that) and did not before, they are evened out; `f.bent` (`pushBentAt`, used by `pushCarry` and `pushPaint`) moves the painting by the same little way. The barb came from the movement itself (an edge piled up against the still part), not from the fit. *No crowding* (`pushThin`): a piece under `PUSH_APART` (1.5 cells) is joined with a neighbour within the fit's tolerance; corners and long untouched straight sides stay. Left: a mirror side squeezed very short keeps its two corners; long chains of random pushes still leave some bends a little tighter than the limit.

**One tile / Two tiles editor** (canvas `#c`)
- A tile is made of base cells (square pixels or triangles). Base cell k stores its species
  `S.s[k]` and an integer affine copy `S.h[k]`, so gaps and overlaps are impossible by construction. Keep that.
  `setup()` fills `G.cells`, `G.centres`, `G.K` (cell count) and the `lookup` table for the chosen group.
- `GROUPS` holds the symmetry groups p1, p2, p4, pg, pgg, pm, cm, pmg, cmm, p4g, pmm (cmm and p4g made by `closure`
  from generators, with a colour plan `paint4` from `withPlan`, used by `colour()`), acting on lattice coordinates; a shear angle
  makes rhombuses.

**The grids** (`src/js/02-grid-square.js`, `02-grid-triangle.js`; `GRIDS` lists them, `GRID` is the current one)
Everything that depends on cell shape goes through `GRID`. A cell is a pair of whole numbers; the grid says
where its centre and corners are in lattice coordinates, and symmetry maps move centres onto centres.
`setup(N,sym)` picks the grid from the group name (`gridOf`; names are unique across grids). A grid provides:
`name`, `groups`, `freeAngle`, `angle`, `sizes`, `cells`, `names`, `cellArea`, `base(N,G)`, `centre`, `cellAt`, `key`, `id`,
`ownerAt`, `inUnit`, `slots`, `wrap`, `lookupFor`, `steps`, `types`/`type`, `near`, `boundary`, `around`,
`corners`, `vertexSteps`, `clamp`, `raster` and `basis`. Each has a comment in the square file.
- Triangle grid: lattice at 60 degrees, each unit rhombus cut into two triangles; cell [x,y] is type x&1 in
  unit (x>>1, y). Groups: `p3` (third turns), `p6` (sixth turns), `p31m` (third turns + mirrors along
  grid lines). Detail sizes 18/36/72; the six-member groups repeat over 4/3 of that (24/48/96) so tiles
  have similar cell counts. Repeat lengths are multiples of 6, so every turning point is a vertex and every
  mirror runs along edges: no cell maps onto itself. Starting tiles come from `TRIANGLE.start` (straight
  edges: p3 a regular hexagon, p6 and p31m four-sided shapes), laid out by `startTile` in `fresh()` as the
  copy nearest the middle of the view. Never change `base()` order: saved files store one entry per base
  cell in that order (a check guards it); change `start` instead.
  Phase 14 added `tp1` (Hexagon slide, T x T, 3 maps), `tp2` (Hexagon half turns, 2T x T, 6 maps) and `tpg` (Hexagon flip-slides, T x 2T, 6 maps): the
  same regular hexagon of side T/3 as p3 (`start` uses N/3, not W/3), maps worked out in the comment above `tp1` and in ROADMAP-DONE "Phase 14 notes"; the
  `base()` cache key holds the first non-identity map because tp1 and p3 share N, W, H and map count. `p6m` needs mirrors through triangle middles, which
  would cut cells, so it is the p3m1 triangle with those mirrors acting on paint only (9f); `p3m1` needs a repeat turned 30
  degrees as a smallest repeat, but works as a 3t x 3t repeat (added in 9e). Base cells are the
  triangles nearest a point (one per matching set), cached per size.
  Phase 17 added `tpgg` (Hexagon crossed flip-slides, `reviews/17-hexagon-crossed-plan.md`): W x H = T x 4T, `closure` of the half turn [-1,0,0,-1,0,r], the glide
  [1,0,1,-1,0,3*r] and the slide [1,0,0,1,-2*r,4*r]; 12 maps (6 flipped, 3 half turns). The glide across the grid lines, (u,v) -> (r-u-v, 2r+v), is a product; every map is
  whole-number with determinant +-1, so triangles go to triangles. `paint4` = `hexPlan`: four colours on the hexagons' own lattice, (m mod 2) + 2 (n mod 2) for the tile on screen, whose middle is (2r, r) + m(2r,-r) + n(r,r) (not `start()`'s (r,0): the first try used that and whole rows matched). Touching tiles differ, and so do the two at the ends of a side, which pushes bring together (three colours failed there). Bumble's repeat is an odd step of the plan, so `paintX: 3` swaps its colours every other repeat (read by `colour()`, 07). Sides (the tile on
  screen is a half-turned copy of the hexagon at (r,0)): 1 with 3, 2 with 5, 0 and 4 each onto themselves (S-shaped; a push exactly at their middle changes nothing).
  Wiring as for tpg (names 'Bumble', 'pgg', '22x'); `start()` uses the same hexagon. Checks: parts "hexagon slides" and "hexagon crossed flip-slides"; 29 `tpgg/...`
  labels in `golden_tri.json`.
  `tpgg2` (Busy bee, same phase): W x H = 2T x 4T, `closure` of [-1,0,0,-1,3*r,r], [1,0,1,-1,3*r,0], [1,0,0,1,-r,2*r]; 24 maps (12 flipped, 6 half turns); same `paint4`; sides on screen 0 with 1,
  2 with 5, 3 and 4 alone. Wired like `tpgg`; 29 `tpgg2/...` labels.
- Mirrors put cells beside their own mirror image. `mirrorOf` stops tidy and the brush handing a cell to
  its own mirror image (it bounced back and forth, so tidy failed and tiles broke). Rotations around a
  vertex also put copies side by side (square p4 too); handing a cell round those is fine and unchanged.
- Groups with more than 4 members colour copies 5 and 6 as darker shades of the first three theme colours.
- Two tiles work on the triangle grid. The square starting families (`FAMILIES`, `p1`) are made from a rule per point of the plane; the triangle ones (`TFAMILIES`, `13-two-tile-families.js`, phase 10: Hexagons and triangles, Triangle checkerboard, both `p3`) are a group plus two seed points, every cell going to the nearest copy of a seed (distance squared on the screen, B's raised by a weight `w` so A gets "Size of tile A"'s share; `nearSeed`, `buildTriPair`). The pairs START with an exact straight-sided curve (`exactTile` in 13, after `tidy`+`recentre`): `exactCurve` traces the topology with `curveTopo`, snaps every junction to the point where three seed copies cost the same (`exactSnap`; the copies of a seed are one set in any tile frame, so no frame work), drops sides that collapse to a point, makes each side `bezLine` with partners carried over, and `cellsFor` hands the cells over; `S.curve` is set, and any failure silently leaves plain cells. `buildTriPair` puts `w` in a gap between different cell differences, counted as `cellsFor` will see them (`CELL_HAIR`, 11c: `cellsFor` tests every centre a hair to one side so a row of centres lying exactly on a straight side goes to one tile). `famOf(name)` finds either; `family` remembers `sym` too; `pickFamily` starts fresh on the family's own group; `fixed:true` = no resize (like the square Checkerboard). **Fine pair (phase 13 step 3b):** `hexDiamond` on `fp3` (A six-sided with 120-degree corners and sides long/short/short/long/short/short, B a 60/120 diamond; seeds A (2,2), B (8,W-4)) is `plain:true` (sides are on cell edges, so `exactTile` is skipped), `fixed:true`, share 25% (`sizeAt:{54:21}`: `famSize(F)`, used by `pickFamily` and `rebuildFamily`), and `again:true`: the Detail menu's `onchange` (17) rebuilds an untouched pair at the new Detail with `rebuildFamily(N)` instead of resampling it. Hexagon flowers on `p6` was tried and dropped (did not read as hexagons). Saved files
  store `sym`, which names the grid; old files have square groups.
- Cell corners must be whole-number lattice points (paint keys them as `v*10000+u`). `1.5*S.N` is the paint
  layer's margin on every grid. The two-tile families are written in square lattice terms. STL export
  rasterises the outline and produced a file for p3, but no slicer has seen it.
- `tileKey(s,t)` gives each tile copy one number (used by smoothing votes); it assumes turning parts made of
  -1/0/1, true for every group so far. Mirror groups on triangles keep that; check before adding others.
- Speed: hot loops ask the grid once (`lookupFor` builds a specialised `lookup` per setup) and avoid spread
  calls and throwaway arrays per cell or per layer pixel.
- Paint: one `Uint8Array` of 768 x 768 palette indices per species, copy-on-write, `a.stamp` marks changes.
  `morphPaint` and `pushPaint` move art with the shape. Grow and Carve leave art in place (`finish` calls
  `pushPaint` with no movement, only when the cells changed); only Push, smoothing, fit and Curves move it. Only a few layer canvases are cached.
  `pushPaint` fills cells a tile gained by tidying, and pixels whose source lay outside the old outline
  (`masksBefore`, once per drag), with the nearest colour; pixels left unpainted on purpose stay unpainted.
- `push` composes many small warps that respect the symmetry group.

**Aperiodic editor** (canvas `#ac`, module `const aper`)
- Layout generators sit above the module: spectre, hat family, Penrose rhombs, kite and dart,
  Ammann-Beenker (cut and project), Ammann A2 (golden bee substitution).
- Only side shapes change, never layouts. Hat uses a proportion slider. A2 sides must stay straight.
- Drawing batches tiles by colour and thins outlines according to zoom (`lighter`/`thin`).

**Saving**: `localStorage` keys `monotile`, `monotile-mode1`, `monotile-mode2`, `monotile-aper`,
`monotile-aper-on` (and `monotile-look` for light/dark, `monotile-fade` for the fade switch, `monotile-paintmode` for the Clock faces paint mode, `monotile-mirrors` for the mirror marks switch, `monotile-pushshow` for the push arrows switch, `monotile-lines` for Curves' Straight lines switch, `monotile-ghosts` for the ghost cursors switch (P4), `monotile-explain` for the switch Show the ? buttons (phase 20), `monotile-recent` and `monotile-palettes` for recent colours and My palettes (P6), `monotile-gradients` for My gradients (P6.5), `monotile-minsize` for the minimum tile size switch, `monotile-straighten` for Hold to straighten (P8), `monotile-brushes` for My brushes (P9f), `monotile-bends` and `monotile-brushdraft` for the bend dots switch and the unfinished brush (I7), `monotile-pics` and `monotile-picuse` for the pictures of the autosaves (phase 12: the picture data kept apart from the design text, and which autosave uses which), `monotile-hidden-picture` for the shape of Your picture in the hidden 3D picture (phase 19c, never the picture itself), `monotile-hello` once the welcome note is put away, `monotile-tiles-paint` for With my painting on the cut-out tiles, `monotile-text` for the settings last used on words (I15), `monotile-folds` for the folded New sheet galleries, `monotile-ring` and `monotile-ringtip` for the hot ring, `monotile-keys` and `monotile-keysmoved` for changed keys (R1 batch 6),
`monotile-gallery` for which My designs entry each editor came from, `monotile-spiral` for the last Spiral kind, Arms and Twist (18b: `{kind,m,n}`, read strictly by `spiralRead`; phase 23 adds `o, so, ti` for a solid)). Old saved projects must keep opening. Every file and autosave is one wrapper,
`{app:'monotile', v:4, mode:'tiles'|'aperiodic', design, meta:{name, created, saved, spiral?}}` (`wrapSave`; `meta.spiral` {kind,m,n,on} is optional, written only once the Spiral view was used on the design (18b), ignored by older pages); v4 (paint P1a) adds the optional `design.art`, v3 files open unchanged. I8 step 3 adds, with no new version, the optional recipe fields `nm`, `hd`, `gi` inside `design.art.g` and `design.art.gn` ({group number: name}); an older page reads such a file without them (it would show hidden objects).
`upgradeSave` in `16-project-files.js` is the only code that reads older shapes (v1 tm/tn, v2, aperiodic
`app:'spectre'`); `openFile` opens any design in the right editor. `tests/saves/` has a sample of each old
format and `expected.json`, how the page before v3 opened them. A new format version adds a sample of the
outgoing one; re-record with `check.py --record-saves` ONLY on the page from before the format change.

**Exports**: `save()` uses the claude.ai downloads feature when present and a normal browser download
otherwise. Keep both paths.

## Traps already hit
- Distances for push are in screen units (`S.N*M.s`), not grid units.
- Translating a whole copy uses `S.h[k]=[1,0,0,1,m*N,n*N]` (sign matters).
- The self-crossing test ignores "touching" between points a few steps apart, otherwise sharp corners
  (36 degrees in kite and dart) are rejected wrongly.
- Compare saved data as parsed objects; key order differs.
- A layout can look right and have gaps once edges are curved. Verify with the coverage check.
- Zoomed right out, the spectre patch runs out before the screen does. Known, not yet fixed.
- The hat layouts were written from the published construction. Do not copy code from other projects
  without checking its licence with the owner.

## Next big job: triangle/hexagon grid, fully integrated
Goal: 3-way and 6-way rotation (and later hexagon + triangle pairs) working with push, painting,
smoothing, mirrors, two tiles and exports, while staying smooth.

Do the core work in one session. Sub-agents are for independent review and testing, not parallel edits.
Commit after each step; stop and report after steps 1 and 2.

1. DONE: Split the source into small files with a tiny build script that still produces the single
   `index.html`. No behaviour change (the first build was byte-identical). Rollback tag: `before-hex`.
2. DONE: Put the square grid behind a grid interface (cell indexing, neighbours, symmetry operations, cell
   geometry, outline tracing, sampling for warps). All 60 push and 149 other fingerprints still match.
3. DONE (awaiting owner's try): triangle grid with one tile, 3-fold rotation (`p3`) and push. Painting,
   smoothing, fit and exports already run on it through the grid interface; they are not fingerprinted.
   Painted smoothing at 72 now costs about 4 ms per click on p3, 9-14 on p31m and 16-23 on p6 (squares at
   64 about 3-4), after phase 2d; what is left on p6 is mostly morphPaint (relax about 5 ms, anatomy 2).
4. DONE (awaiting owner's try): triangle fingerprints; `p6` and `p31m`; two tiles on triangles. Painting,
   smoothing and exports work on all three groups (checked by fingerprints and by hand; exports produce files).
5. Possible next: hexagon + triangle pairs, `p3m1`/`p6m` on a finer grid, faster morphPaint relaxation.

For each new symmetry group, prove with a test that tiles are gap-free and symmetric copies agree.

## Next: the big paint update
Planned in ROADMAP-DONE.md ("Paint update", phases P0-P13; owner's brief in `PAINT_BRIEF.md`, look reference
`mockups/brushes.html`). Comes before phases 10-12. Paint becomes strokes (recipes) drawn at screen resolution
instead of 768 x 768 palette pixels; old pixel paintings stay as an "Old painting" layer drawn exactly as before;
save format v4. Same working rules as below.
P0 done: `bench.py` has a fixed 200-stroke "busy painting" (`BUSY`, `window.__busy(N)`), painted through today's
pencil (`paintShape`); when the foundation changes, change only its `paint()` so the same strokes are timed. Rows
`busy ...` and `frames ... paint busy` / `push busy`; baseline in ROADMAP-DONE.md (Phase P0).
P1a done and pushed: `08b-strokes.js`. `S.art` is an immutable list of records `{s,T,g}`: `g` a recipe in lattice
coordinates shared by every copy it touched (`line{p,w,ws?,cs?,e?}`, `dots{p,r,cs?}`, `rect`/`ellipse{o,F,w,f}`, `stamp{o,F,kind,a}`,
`fill{loops}`; colour `c`, `#rrggbbaa` for following inks), `T` = inv(copy map) into tile `s`'s own frame. A stroke's records
sit side by side in the list. Widths are in `basis(0)` units ("B-space", cell edge 1). One ready picture per tile kind and
slot ('screen', 'x' for exports) in B-space at screen scale (`artPicture`), added to a stroke at a time (`drawRun`/`drawGroup`:
see-through inks and the eraser draw the whole stroke, every copy and mirror image, solid on a scratch canvas and lay it on
once, so a stroke never darkens itself; rainbow strokes go piece by piece over all images (`drawPieces`), newest on top; eyes
layer by layer). The stroke being drawn goes on its own layer a piece per frame (`liveUpdate`, `e.liveCv`/`e.shown`), built
once per frame, not per copy. A zoom change reuses the old picture until a 180 ms pause. `artVer` counts picture changes.
`render` (07): on screen, strokes come from one repeat picture (`repeatArt`, `rep`): the `G.W x G.H` block with every copy
overlapping it cut to its outline and added ('lighter', so soft cut edges add to exactly one: no seams), filled over the
screen as a pattern; remade only when shapes, scale or `artVer` change. Exports, One tile view, Metamorphosis and zooming far
in (`repFits`) draw copy by copy onto `strokePlane` the same way. Outlines come after paint. Timing note: the browser paints
recorded drawing later, so bench.py's script times flatter the pattern; force a one-pixel read to compare fairly. Eraser = `e:1` line drawn destination-out (it also rubs out the Old painting through `legacyErase`). Fill rasterises
the tile and its art, floods within `FILL_TOL`, traces the area (`traceRegion`, `thin`) into `fill{loops}`. `S.paint` is
the "Old painting", drawn and moved exactly as before (checked pixel for pixel: `tests/saves/expected_pixels.json`).
Saved as v4 `design.art={g,r}` (`artSave`/`artRead`, strict); v3 still opens. Detail changes scale art (`artScaled`).
P1b done and pushed: strokes follow the tile (end of 08b). A change of shape is a movement of the whole plane that keeps the
symmetry, so moving a recipe's points once (`moveArt`/`moveRecipe`) moves the stroke in every copy. A recipe nothing moves comes
back as it was (its records kept, so pictures need not change); a moved one gets its records made again (one per copy its
`boxesOf` touch, owners per lattice unit remembered for the whole call); a fill keeps its records.
Push: `push()` returns f with `f.steps`; on release (`finish`, also breed's `mutate`) `artPushed` undoes each step exactly with
`forwardOf` (Newton, slope measured close by, steps shortened until better; a plain repeat circled in squeezes and left points
5 cells off). `field()` has a 32 x 32 map of where any copy's grab reaches (same results). Smoothing, fit, roundest, Curves and
two-tile changes: `morphPaint` (09) gets each tile's corner movement from `tileWarps` (shared with the Old painting, same numbers)
and `artMorphed` carries it to every copy through `ownerAt` and `GRID.blend` (new grid method, blends corner values like
`raster`). Only when sym, count and N are unchanged and the commit left `S.art` alone. Lines get extra points where bent (not
finer than half a cell); widths follow the squeeze across the line (`stretchAt`, both sides for smoothing, one for a push;
`across`, 0.04-8x), like paint on rubber; shapes stretch over their own size, stamps only scale. `drawRec` draws runs of
one colour and widths within 4% as one path (moved lines have a width per point). While dragging a push, `artDeco` draws
`bentPicture`: the ready picture through a 24 x 24 mesh, by WebGL (`glBend`, picture uploaded once per drag), else in 2D
(still quads in one clip, moving triangles clipped one by one: slow). The mesh is coarser than the real move: a tight swirl
shows finer stripes than the result. Grow/Carve still leave strokes in place. Exports use the 'x' slot picture (fresh drawing is P1c).
Busy-painting speed-ups (after P1b, pushed): ready pictures keep snapshots (`snapshot`/`backTo`, at most 6 and 12 Mpx per picture) so
Undo/Redo redraw from the nearest one; `patchUp` redraws only the 32 x 32 patches (`picTiles`, per record and picture) that
swapped strokes touch, else gives up (over 60% of patches, or 70% of strokes to redraw); on screen a picture up to 2.5 times
finer is kept when zooming out, and made 1.25x finer when zooming in. `moveArt` skips strokes `fwd.reaches` says a push cannot
reach and counts a stroke as moved only past 0.01 cell; `artPushed` caches the forward map on a half-cell grid. bench.py has
`stress ...` rows (1,000 strokes of 40 points, Undo kept): compare old and new pages side by side.
Pictures drawn in pieces: when a screen picture needs more than `ART_HEAVY` points drawn again (after patchUp gives up, or a
new picture of the same key), `startJob` draws into a new canvas in `JOB_MS` slices (`runJobs`, rAF) while `artDeco` shows
`e.stand` (`standIn`: the push's bent picture if made from this very picture, else a copy of the old one); `steerJob` follows
list changes, a live stroke or push drag finishes it (`workJob(e,Infinity)`), a key change drops it. `artSettle()` finishes all.
Tests lower `ART_HEAVY` (a `let`) and must call `draw()` before waiting for `artJobs.size===0`. A push drag during a job bends
the stand-in (`standPic`) and `runJobs` waits; `steerJob` then takes the bent picture as the stand-in.
Stirring (repeated pushes stretch lines exponentially): `thinLine`/`thinPath`/`thinLoop` thin moved lines (`THIN`, a
twentieth of the width, widths within 4%); `moveArt` sets `ptsCap` = `PTS_BUDGET` / records (100-1500) per stroke, and
`movePath` stops bending past 4x that. `artPushed` works out points exactly in grid squares the push squeezes or turns over.
Making push steps fold-free was tried and dropped (drag frames too slow). Avoid `Math.max(...array)` on point lists.
P1c: exports drawn fresh. `render(...,{fresh})` calls `artFresh(c,s)` (08b) instead of `artDeco`: a copy's strokes on a scratch
canvas in export pixels, laid on unresampled; during `printCanvas(w,h,blank,fresh)` (18) `freshCache` reuses one drawing per
(tile kind, angle, 1/64-pixel phase) and `wholePixels(M)` nudges M so the pattern's two shortest shifts are whole pixels.
Only the save button passes fresh; previews keep the ready pictures. `tileCanvas` always draws fresh. The SVG tile
(`svgText`, 15) writes strokes as shapes through `08c-strokes-svg.js` (`svgArt`/`svgRec` mirror `drawRun`/`drawRec`: keep
them in step when a recipe kind or stamp changes), in the tile's B-space inside a `p.matrix`*inv(B) group; see-through
strokes as `<g opacity>`, the eraser as a `<mask>` wrapping all before it (Old painting image included). `artLayerCanvas`
now only serves the checks.
P2 (mockup only): `mockups/paint.html`, the planned paint panel (desktop choices A/B, options per tool, palettes, phone,
later pieces tagged by phase). Approved: layout A, those palettes and keys, copies named "Fish 2" (see ROADMAP-DONE).
P3 done and pushed: the paint panel, `17b-paint-panel.js` (function declarations and `var`: 17 calls them while the page starts). `#paintTools`
(column beside the strip: `data-paint` buttons, `#shapesBtn` for line/rect/ellipse, which sit in `#shapeSeg`) and `#paintBar`
(settings of the tool in hand: `#inkBtn` colour dot, shapes, `#filled`, stamp buttons `[data-stamp]` setting the hidden
`#stampKind`, the `pen` slider, `#paintHint`), shown by `syncPaintDock` (from `syncPage`) only with Paint on its own page;
`syncPaintBar` (from `setPaintTool`) shows only what the tool uses. On phones `placePaintDock` moves both into the Draw
page (sheet). `#colourPop` holds the old picker (`#spectrum`, `#shade`, `#current`, `#hex`) and `#dropper`; any press
elsewhere or Esc closes it. The Draw page (titled Colours) holds `#tileInks` (tile colours, deeper, lighter, four following
inks with `data-follow`), `PALETTES` in `[data-pal]`, `#rainbowSw` (toggles the hidden `#rainbow`), More palettes,
`#recent`, Clear. `chooseInk` (palettes, picker, hex, Alt+click, X) also ends rainbow ink; `setInk` does not. Keys B E I,
[ ] (pen size), X (the colour used before), Alt+click picks. Tests pick shapes through `paint_tool(page, name)`.
The column covers the canvas at x 88-136 (vertically centred) while Paint shows: real-mouse strokes in tests start right of it
(the seam and P1b lines are drawn right to left; the canvas keeps the pointer once pressed).
P4 done and pushed: brush basics. Recipes may carry `op` (opacity, not stamps; eraser strength) and `sf` (soft edge, lines only; drawn with
`softCore` narrower and blurred by `softPx` once per stroke over `pixBox`, in `drawGroup` and `liveUpdate`; SVG: feGaussianBlur).
`withLook(rec)` adds them from the bar (`op`, `soft` for `brushStyle==='soft'`, `esoft` for the eraser); `reachW` widens boxes.
Steadiness: `steadied` (drag.lead, `STEADY_PX`). Speckle = paintTool 'spray' (bar `[data-paint=spray]` in `#brushSeg`);
`#brushBtn` goes to `lastBrush`; Smooth/Soft are `[data-brush]`. `paintCursor` (17b, from draw()) draws the true-size cursor
and ghosts, and leaves `paintCursor.ghosts`/`.r` for the checks. Tests pick the brush with `paint_tool(page, "pencil")`.
P5 done and pushed: layers. `08a-layers.js`: `S.layers` (frozen, bottom first, `{id,name,op,blend,hide}`), `S.old` (`{op,hide}`,
the Old painting's look; it always stays at the bottom), recipe field `ly` (left out for layer 1). `layerArt(art,id)` is a layer's
strokes as a list kept per `S.art` (S.art itself when all match), so ready pictures still see what was added. Pictures per layer
at index `picAt(s,id)` (layer 1 keeps `s`); `touch(e)` counts a picture's changes (`e.v`), and each layer's repeat picture
(`reps`, a Map in 07) is remade only when its own changes. Layers are laid on whole with `globalAlpha`/`compOf(blend)` in
`render`, `tileCanvas` and saved pictures; SVG puts each in a `<g>` (`svgLayer`) so erasers mask only their own layer.
`curLayer` (0 = Old painting, eraser only; not saved) via `paintLayer()`; `rubsOld()`: the eraser rubs out the Old painting
with one layer only. Pick looks through layers from the top; fill sees all shown layers. Saved as `design.art.ly`/`.old` only
when not `plainLayers` (`layersSave`/`layersRead`, strict). Panel `17c-layers-panel.js` (`details#layersBox` on the Colours
page): rows rebuilt only when `list.dataset.sig` changes (so a double-click reaches the name), `layerStep(fn)` = one Undo step.
Tests stub `artFresh` with `(...a)`: it takes the layer id as a third argument.
P6 done and pushed: fill and colours. `fillTol()` (Tolerance slider `tol`, 25% = the old 64). Gradient fill: `fillKind` (17b),
`drag.grad` set by `fillAt`, `gradTo` remakes the recipe on every move (like a shape preview); recipe `fill{..., gr:[ax,ay,bx,by], c2,
gk?:'r'}` in the fill's grid coordinates, drawn by `gradStyle`, picked by `gradAt`/`mixInk`, SVG `<linearGradient>`/`<radialGradient>`
(`svGradN` ids). `opOf` leaves a gradient's colour alpha to its stops. In kaleidoscopes it is round about `innerC` (03, set by
`innerMaps`). `secondInk()` = the X colour. Pick dot in `paintCursor` (`.picked` for checks). Recent colours in `monotile-recent`;
My palettes in `monotile-palettes` (`myPals`/`keepPals`/`showPals`).
P6.5 done and pushed: fuller gradients. `08d-gradients.js`: recipe `fill{..., gr, gk?:'r'|'s'|'m', st:[[at,c],...], md?, sh?, ok?, rp?:'r'|'b',
rn?}` (P6's `c`/`c2` read as two stops by `stopsOf`); `cycleStops` turns midpoints, sharpness and OKLab mixing into plain stops,
`gradInfo` (WeakMap cache unless `g.live`) adds repeats; drawn in the tile's B-space under L=X*inv(B) (`gradFill`); SVG via
`gradSvg` (sweep = clipped wedges). `17d-gradient-panel.js` (function declarations and `var`): the box (`#gradBox`, Colours page),
`gradSt` null = follow the ink and `secondInk()`; `gradEdit(fn,done)` reshapes the last fill; `gradMine` (WeakMap recipe -> {s,t})
marks gradients made here, `curGrad()` (also called by undo/redo) re-links after Undo and `gradLoad` puts its look in the box;
handles `gradHandles`/`gradHandleAt`/`gradHandleMove` (08b `paintDown`/`paintMove` with `drag.gh`). Kaleidoscope sweep:
`sweepSnap`, `rn` = `innerMaps().length`, back and forth. `monotile-gradients` keeps My gradients. bench.py `grad ...` rows.
I16 (2026-12-21): a colour chosen after a fill reached nothing when the box was still following the inks (`gradSt` null: `gradTakesInk` refused, so the fill kept its colours while the box showed new ones), and the end handles on the pattern did not highlight a colour (only stop handles did, and only once dragged). Now `gradTakesInk` also acts while `gradEditable()` (via `ensureCustom`, which takes up the fill's own stops; nothing highlighted = the start); `gradPickHandle(h)` (called from 08b `paintDown`) highlights the pressed handle's colour (a = first, b = last, s = its stop); the highlighted handle on the pattern gets a blue ring; `#gradWhich` says where the next colour goes (`gradWhichName`, with a swatch `#gradWhichSw`); **Choose colour** (`#gradColour`) highlights the start if nothing is and scrolls the palettes (`#tileInks`) into view with the `.here` outline. Second try (owner's video, Firefox): the colour field and lightness bar (`#spectrum`/`#shade`, 17) and typing in `#hex` set the ink with `setInk`, skipping `gradTakesInk`; now they call `gradTakesInk(ink,false)` while the press goes on and `gradTakesInk(ink,true)` on letting go (one Undo step per press; `gradTakesInk(c,done)`). Any new way of choosing a colour must go through `chooseInk` or call `gradTakesInk`.
I16b (2026-12-21): an older gradient fill opened again. `gradReopen(it)` (17d; `it` = a Select item `{g,h}`, h = the clicked copy's map, used as `lastGrad.t`) takes up Fill with Gradient, the box gets its stops, `gradPin` is set. `gradMine` values now carry `id`, the same for every reshaped version of one gradient (`gradOwn` gives a new one to each new fill); `curGrad()` with `gradPin` finds the newest record of that id in `S.art` (cached per `S.art` array: `gradPinArt`/`gradPinRec`), so it stays editable where it lies in the stacking order and after Undo. `gradEdit` and `gradHandleMove` replace every record of the old recipe with `gradSwap(art,g,n)` (twins too; `drag.ghG` = the recipe when the drag began) instead of the last entry. The pin ends with a new gradient fill (08b `paintUp`) or a tool other than Fill/Pick (`setPaintTool`). Ways in: a double press inside a picked gradient with Select (08e `selDown0`, after the corner cases: a fill with few corners is `cornerish`, so a double press near its edge still adds a corner), and **Edit gradient** (`#selGrad`, shown by `syncSelBar` when `selGradItem()`); the Select hint says so (`selGroupHint`). `gradReopenTap`: the press of the same double press that lands after Fill took over (a quick click then a double-click = three presses) is not a new fill. Check part `gradients (I16b)`. "My two colours" still goes back to following. Check part `gradients (I16)` (real mouse; the gradient is kept short so its end handle is clear of the side panel the checks keep open).
P7 done and pushed: select. `08e-select.js`: `sel` = `{items:[{g,h}],c,u,v,art}` (h: recipe grid -> plane, = copy map*J*T; box
c +- u +- v in grid units) or `{old:{s,t},...}` for the Old painting (curLayer 0). `selDown`/`selMove`/`selUp` from 08b's
paintDown/paintMove/paintUp via `drag.sel`; a screen similarity becomes A in grid units, `selApply(A,base,start)` maps each
recipe by inv(h)*A*h (`affineRecipe`) and remakes its records (`recordsFor`, `artWith`; boxesOf now has a fill branch).
`selNow()` drops a selection whose strokes left S.art. Old painting: `oldMove` (drawn moved by 08a `oldDeco`) and
`oldResample` on release. `selKey` (Delete, arrows, Esc) runs before the tool keys; key M picks Select. bench `select ...` rows.
While dragging, a selection under `SEL_LIVE` (points x records) is drawn on the live layer (`g.live` records at the end of
S.art: `patchUp` skips the live tail, `liveUpdate` draws several live recipes each frame); a bigger one is put back into the
list each frame (patchUp). `selUp` settles live recipes into their old places (`artWith(start.art, ...)`).
Hold still to straighten has a key (K, command `straighten`, 35; owner, 2026-12-19): it ticks `#straighten`, also in the middle of a stroke (the timer asks `straightOn()` again before it snaps), and the first snap on a device says so (`touchTip('straight')`).
P8 done and pushed: `holdWatch` (from paintDown/paintMove for pencil and eraser) sets `drag.holdT`; a creep under `HOLD_PX` keeps the hold but moves its end point `hold.g`, so the line ends at the pointer; after `HOLD_MS` still, `straighten()`
fits a line (`drag.straight='line'`, later moves call `straightTo`) or an ellipse (closed strokes, not the eraser) and replaces the
stroke through `strokeOnce` (marked live). Switch `#straighten` (`monotile-straighten`). Freehand shape: paintTool 'free' (in
`isShape`, not `SHAPE_TOOLS`) draws as a line; `freeClose` in paintUp turns it into `fill{loops:[p]}` (Filled) or a closed line,
records via `recordsFor`.
P9a done and pushed: magic brushes are line recipes with `mg` ('vine') and `sd` (seed); `drawRec`/`svgRec` call `vineParts(g,X)`
(stem + leaves from `rand32(sd)`, built in the drawn space, sides flipped when det(X)<0) and `leafPts`. `partOf` returns a
magic stroke whole and `liveUpdate` redraws it whole; `reachW` widens its boxes (3.6x). paintTool 'vine' is a brush style
(`isBrush`, `#brushSeg`). artRead accepts `mg`/`sd` on lines only (no eraser, rainbow or soft edge).
P9b done and pushed: `magicOps(g,X)` lists drawing steps (`['L',w,shade,pts]`, `['S',w,shade,segs]`, `['F',shade,leaves]`; shade 1 =
`darkOf` the ink) drawn by `magicDraw` and `svgRec`; `vineParts`; `along` walks the path. UI: `#magicBtn` in `#brushSeg` (goes
to `lastMagic`) and `#magicSeg` (`[data-paint=vine]`), `isMagic` in 17b. Rope was taken out; pattern brushes come next (P9c-P9f).
P9d done and pushed: pattern brushes. Recipe `line{mg:'pat',pb,sd}`; `pb` = frozen `{len,gap,mode:'stamp',f,art}` (pieces `line{p,w,c}`
/`fill{loops,c}` in piece space u 0..len, v -0.5..0.5), shared by reference; `patternParts(g,X,ink)` stamps copies (ops 'L' and
'P' with explicit colours, `pbColour` for follow). `artSave` writes brushes once as `b` and strokes' `pb` as an index;
`brushRead` checks them. Window `17e-brush-window.js` (`#brushWin`, `bw` state, `curBrush`, `madeBrushes`, `syncBrushRow` fills
`#pbRow`); paintTool 'pattern'. Keys wait while `#brushWin` is open (17 and 28). Live drawing passes `pf` (copies already drawn,
`e.patTo`) so only new copies are drawn; `pbReach` (piece radius) sets `reachW`; `#editBrush` reopens `curBrush` (`bw.edit`), `brushVer`
rebuilds the row. Select's `#selBrush` (shown by `syncSelBar` when `selPatterns()` finds picked pattern strokes) opens the window
with `bw.picked`; `useBrush` then swaps `pb` in only those recipes (`artWith`, one Undo step).
P9e done and pushed: `mode:'bend'` brushes drawn by `bendParts` (points carried along the line; `pbDense` cuts outlines; live drawing
shows only copies the line has passed). Optional brush `bc` = the colour that becomes the ink. `READY` (17e, built by `readyBrushes`):
Rope, Braid, Ribbon, Hearts in `#readyRow` (`[data-ready]`); `pbKey` compares brushes by content so file copies are not listed twice. `#delBrush` (`deleteBrush`) adds the
brush's `pbKey` to `goneBrushes`, which `brushList` skips; strokes keep their brush.
P9f done and pushed: the row is `#brushPick` (picture + `#brushPickName`) opening `#brushGal` (`galOpen`, `syncGallery`, tiles from
`galTile`: main button `[data-ready]`/`[data-pb]`, actions `[data-bedit]`/`[data-bren]`/`[data-bdel]`, `.bgTile.cur` for the brush in hand).
`brushInfo` (WeakMap pb -> {name,kept}); kept brushes in `localStorage` `monotile-brushes` (`keepBrushes`/`loadBrushes`, `readBrush`).
Window: `#bwName`, `#bwUse` (Save, keep) and `#bwOnce`. Tests use `gal_click(sel)` (opens the gallery first).
Pieces are drawn from `pbSimple(pb)` (simplified, `PB_TOL`), Bend from `pbDense` (cut every 0.1); `magicDraw` sets `patCull` (the
canvas's area in drawn space) so copies outside it are skipped. The window starts on Bend.
P9g done and pushed: `#magicBox` (Colours page, `showMagicBox` from syncPaintBar, refresh and paintUp) reshapes `lastMagicRec()`:
sliders `mWidth`/`mLeaf`/`mSpace`/`mGap`/`mLen` and `#mShuffle` call `magicEdit(done,shuffle)`, which remakes the recipe from
`magicMine` (WeakMap recipe -> {base: the stroke as drawn, wp: width share}) through `artWith`; one Undo step per slider
(`magicBefore`). Recipe fields `ls`/`lg` (vine) and `gp`/`pl` (pat), read by artRead.
P9h done and pushed: bench.py `paint vine`/`paint braid`/`push braid`/`push vine` rows (`magic_brush`); check.py seam check for
Vine and Braid strokes in every kind of repeat, one and two tiles.
P9h2 done and pushed: window tools `[data-bw]` line/straight/shape/rect/ellipse/can/rub/pick/move and `#bwFlipV`/`#bwFlipU`/`#bwTurn` (`bwFlip`; `#bwCopy` = `bw.copy` adds instead of replacing);
every piece change goes through `bwSet` (history `bw.hist`, Undo); `bwPartAt` hit-tests parts; `bwCan` floods a 60-per-width
raster and traces it with `traceRegion` (08b); `bwMap` maps every point.
`dragScroll(el)` (end of 28): mouse drags scroll `#symCards .cards` and `#paintTools`; the click after a drag is swallowed.
P9i done and pushed: 20 more `READY` brushes (24 in all) built in `readyBrushes` with `make2` (u in repeats) or `W3` (u in brush
widths, parts `['F',colour,loops]`/`['L',colour,width,points]`); each piece at most 4 widths long (brushRead's limit; the check runs every one
through `readBrush`).
P9j done and pushed: size while drawing. `drag.penE` eases the pen size toward `val('pen')` in paintMove (by distance); `sizeBump(still)`
(08b) adds the same point at the new width for the wheel and stops Hold to straighten; `penBy(f)`. Wheel in 17: while drawing or with Ctrl
it sizes instead of zooming; Ctrl+press starts `drag.kind==='size'` (ring and number in `paintCursor`).
P10 done and pushed: recipe `fx` ('n'|'m') + `fs`; `withLook` adds them from `paintFx` (var in 08b, set by `setFx` in 17b; `#fxBox` on the
Colours page, slider `fxs`). drawGroup sends fx strokes through the scratch canvas to `fxLay` (Neon: blur passes + sharp; Metallic:
`bandPat` source-atop on `fxCanvas`), Neon core via `neonCore` (lines, speckle dots, Vine's stem; also while drawing), passes `fxPasses` (speckle adds a haze), size `fxSize`; liveUpdate uses `fxLay(...,live=true)` (one pass). `fxReach` widens
`reachW`. SVG: `svgFx` (08c). Night tiles: `#night` (`nightOn()`, in `colour()` and `tileFill()`), `#nightKeep` (`monotile-nightkeep`),
saved as `view.night=1`. Metals palette `metal` (picking one sets Metallic). bench `paint neon`/`paint metal` rows.
P10c done and pushed: Vine's Neon core is `{...g,core:1}`, drawn by `magicOps` as a thin stem line and a flick per leaf (while
drawing, `neonCore(g,true)` gives the stem line only). Speckle boxes and spraying reach add `fxReach` (the haze was cut off).
P10b done and pushed: brush parts may carry `kp:true` (keeps its colour in a brush that follows; `pbColour(pb,c,ink,kp)`, brushRead allows
it only when `f`). In the window every part has `kp`; `bw.ly` ('follow'|'keep') is the layer in hand (`[data-bwc]`), `bwSet` tags new
parts with it, `bwPartAt` skips the other layer, `bwPiece(...,dim)` dims it, tool `swap` ("To other layer"). `bwFollows()`/`bwOut`
make the saved brush (`f` = any part follows). W3 parts ending in 'k' keep; W3's f may be the colour that becomes the ink.
P11 done and pushed (owner: a novelty, keep unless it breaks; no more effort on it): Follow the thread, `08f-thread.js`, paintTool 'thread' (key T). `threadNodes()` = one piece per distinct placement
of each line recipe (shown layers, no erasers or live strokes), cached in `threadCache` per `threadSig()` (innerMaps by JSON: it returns a
new array each call); `threadLinks` joins touching pieces (torus cell hash, union-find carrying each piece's place in whole repeats; a touch
at another place adds a shift, `shiftBasis`; skips pairs already joined at that place; stops once one group spans both repeats).
`threadAt(g)` (from paintDown) sets `thread` {kind loop|ends|forever|net, places, basis}; `threadView()` (from draw) rebuilds the screen
path (`threadPieces`, nearest first up to `THREAD_PTS`), after 160 ms rest when the view moves; `threadPaint` on `#threadCv`
(`body.thread`), static layer `thread.stat` + pulse. `threadOff()` from Esc (17, before selKey) and `setPaintTool`.
P13 done and pushed (owner wants night tiles in aperiodic later, see ROADMAP "Finished phases"): aperiodic doodles with the paint panel. `08g-aperiodic-brushes.js`: a doodle `{c,w,p,on}` may carry `APER_LOOK`
fields (op, sf, fx/fs, e, mg+sd, pb); `aperLook()` reads the panel (`APER_TOOLS` pencil/vine/pattern/erase; width = pen*`APER_PEN`/size()),
`aperLookRead` checks files (27c parse; undo `restore` re-reads pb), `aperRecipe` makes a line recipe from the bent points (bentStroke `e.g`),
`aperDrawRec` draws one like drawGroup, `aperSvg` writes SVG (pre-sets `gridBoxes` so svgFx sizes its filter). 27b: every doodle is drawn
into one picture per tile shape (`inkPicture`: `x.base` finished doodles, `x.view` with the live one; scale in steps of 2^(1/4)), turned once per
facing (`x.spr`, keyed by the linear part) and blitted per copy. UI: `setAtool` sets `body[data-adraw]` (not data-atool: that would match
`[data-atool]` queries); `syncPage` shows `Draw` while doodling (`aperDoodling()`), `syncPaintDock` shows the dock; `.tiles-only` hides the
rest inside the dock and page; `#fxBox` carries `data-peek` (peekH falls back to half when none shows).
27e: a doodle drawn across tiles becomes one stroke per tile it crosses (`act.stroke` the current piece, `act.from` the first, so a
two-finger start removes them all; pieces overlap a step past the edge so the line has no gap where it was drawn).

## R1 redesign (all done): batches 1, 3, 2, 4, 6, 7, 5 (see ROADMAP.md, `reviews/R1-experience.md`)
Batch 1 done and pushed: kept as you go, end of `30-my-designs.js`. `galleryAuto()` (from `autosave()` and aperiodic `keep`)
waits 2 s, never while a pointer is down (`galleryHeld`, `drag`); `galleryFlush()` writes now (also on hide/pagehide). A design
becomes an entry only once its `gallerySig()` (design without view keys) differs from `galleryBase[key]` (first seen this visit);
`galleryWritten[key]` = last written. The entry id, `galleryCur` and `galleryWritten` are set before the async write.
`galleryForget(key)` (New, `openFile` before it opens anything) remembers `galleryLost[key]`; `galleryRelink` (from galleryAuto,
so at once after Undo/Redo) joins the design on screen back to that entry when the sig matches, and remembers the one it leaves.
`#saveState` (top left) = Saving / Saved / Not saved · Retry (`galleryStatus`). `ask()` without `always` no longer asks: it flushes,
does it, and `galleryReplaced()` adds "kept in My designs" and an Undo button to `#status` (stays until the next message).
My designs window: `#gSave` = Save a version (also Ctrl+S, `galleryVersion`), `#gSaveNew` = Duplicate (carry on with the copy),
`#gBackup` = one file `{app:'monotile',backup:1,designs}`; `openFile` hands such a file to `galleryRestore` (adds missing ids).
Deleting still asks (`always`). The localStorage autosaves are unchanged (second copy).
Batch 3 done and pushed: every tool on the strip, `28c-desk-strip.js`. Computers: `[data-st]` buttons (Push, Grow, Carve, Curves; `.desk-only`),
then `#paintTools` (moved into `#strip` by `placePaintDock`, names in `.tl`), Pattern, Pan, Explore; `#sculptBtn` and the strip's
`[data-tool=paint]` are `.phone-only`. `#sculptBar` (at the top, where `#paintBar` goes) holds the Sculpt page's own controls, moved not copied
(`sculptMoved`, put back on phones by `syncSculptBar`), plus `#rulesBtn` and `#barHint`. The tool in hand is `body[data-inhand]` (never
`data-tool`: that matches `[data-tool=...]` queries). Shorter windows get smaller buttons, then icons only. Tests: `to_paint(page)`, `to_sculpt(page)`, `sculpt(page, t)`.
Not done from the batch 3 list: opacity on the canvas (Ctrl+drag up and down), "Your tile" outline.
Batch 2 done and pushed: `#newBtn` opens `#newWin` (`34-new-sheet.js`: `newPlain`, `newDesign` = keep what is on screen and
let go of its entry, starters and `#surprise` moved here from Explore, latest designs); `#reset` stays, hidden, as what starts a plain tile.
`#docName` (top bar, over 1180 px) renames. Share: `#exportBtn` now says Share; `#xQuick` (Copy link, Download picture); `#xMaker` notes (`printSizes`,
`thinnest`, `coloursText`); settings per design in `localStorage` `monotile-export` (`xLoad`/`xKeep`, by My designs entry); Ctrl+E, Ctrl+Shift+E (`exportAgain`).
Codes: `33-share-codes.js`, links `page#x=` + linkSqueeze of `{app,share:'brush'|'palette'|'gradient',name,data}`; `openShared(text)` (31) opens any link or code,
`codeAdd` checks and adds, `#codeWin` gives or takes. `galleryMine` = Make it mine. `galleryRelink` also remembers a design with no entry (`lost.bare`), so
New, Undo, Redo never leaves a plain tile joined to the old entry. `mutate` (14) passes `s:1` to `push`: without it Surprise and Variations moved nothing.
Tests: `new_tile(page)`. Explore keeps silhouette, breeding and replay until batch 4 or 6. Left out: first visit opening on a starter (R1 section 8).

Batch 4 done and pushed: pop-ups instead of the panel, `28d-popovers.js`. On a computer the panel is not shown (R3 step 7; until then
`localStorage` `monotile-panel`; `panelAuto` = opened by a page that needs it: `AWAY` pages and the aperiodic settings; `syncPage` folds it
again after). `POPS` (fx, layers, magic, repeat) + `colourPop` + `galOpen`: a pop-up borrows the panel's own controls (`popLend`, comment
placeholders) and returns them on closing, so ids stay unique and phones keep their sheets. `.folded-only` shows only while the panel is
away. Esc closes and focuses the button (`popBack`, capture listener). Repeat library: `#repeatBtn` in the top bar, `REP_GROUPS`, keys
`p4` / `pair:circles` / `aper:spectre`, `pickRepeat`, `repSync` (from syncControls, syncAkind, the mode observer). Its pictures are
`28b-repeat-pictures.js`, made by `tools/make_repeats.py` (SVG from the app's own maps, cut-paper look, a sitting cat on each copy: warm = slid or turned, blue = flipped over, one colour per way up; `LOOK` holds each kind's centre and zoom; never-repeating ones are WebP; since I9 (2026-12-18) every picture is the kind's STRAIGHT starting tile: `fresh()` with smoothing 0 and no character, outline simplified with `LOOK.tol` (1.2, so cell staircases become true corners; 0.15 for a pair whose exact curve `shapes()` returns), so people find the curves by pushing; a new kind of repeat needs a run of it and a place in `REP_GROUPS`; a check
says so). `#patternBtn` is phone-only now; More settings in the library opens the Pattern page. `#brushLib` = the brush library button
(plain brushes, stamps, pattern brushes in `#brushGal`). Curves' controls sit in `#sculptBar` while the panel is away (`curveMoved`).
`showMode` toggles its body classes (it used to wipe the others, `folded-panel` included). tests/common.py opens the panel for
the older checks (`window.keepPanel`); the batch 4 block uses its own page with the panel away.
Top-right menu (owner's ask, after batch 4): `#menuBtn`/`#menuPop`, items `[data-menu]` click the real (hidden on computers) buttons: Clear
drawing/doodles, Save a version, Open a file, light/dark, shortcuts, Suggest an idea (I1: `ideasOpen()` opens `IDEAS_URL`, the repository's GitHub Discussions Ideas category, in a new tab; also command `ideas` and the phones' Menu page; the app sends nothing. `40-idea-note.js`: once, on a first visit with nothing saved, after `IDEA_MS` of visible use `#ideaTip` fades in beside `#viewPill` as a link there; `monotile-ideatip` remembers it; tests set `window.noIdeaTip` in tests/common.py); `menuSync` sets words and what is off. `#look` shows on phones only, `#help` nowhere (key ?).
SVG brushes and stamps done and pushed: `17f-brush-svg.js`. `brushSvg(pb,name)` writes a piece as paths, 100 units to a brush width, settings in
`<metadata id="monotile-brush">`, keep parts as `data-keep`; `svgRead(text,fileName)` -> `{art,len,name,set,left,back,colours}` (throws `plain` errors to
show as they are). It parses with DOMParser into a document never shown, so nothing runs or loads; colours go through a canvas. Every path piece
becomes a cubic, flattened to the drawing's size; nonzero fills are turned into even-odd parts by `svgGroups`. `svgLoad` opens the result in the brush window
(`bw.hist` then holds an object, so Undo brings the settings back too). `bw.len` = the exact length until the slider is moved (a 3.6 brush used to be cut to 3).
A stamp of your own = a pattern brush with `one:true` (mode 'stamp'; window mode 'one', `[data-bwm=one]`): `ownStamp()`/`ownStampAt` (08b) paint it as a
two-point pattern stroke too short to repeat, its direction being the stamp's, `OWN_SIZE` brush sizes tall; `drag.own` while turning. So files, push, Select and
SVG needed nothing new (an older page reads such a file and draws it the same; only its `one` is dropped). Aperiodic: one click, `act.placed`, cut at its tile's edge.
Library: `#svgBrush`, `#myStamps`, `[data-bsvg]` on every tile; window `#bwSvg`, `#bwSvgOut`, `#bwNote`; dropping a file on the page (SVG, or a saved design).
Checks compare a drawing with most SVG features to the browser's own picture of it, and try hostile, broken and endless files.
Neon's Solid middle done and pushed: slider `fxc`, recipe field `fc` (0-1, only with fx 'n', left out at 100 so older files and looks are unchanged; also in
`APER_LOOK`). `fxMelt` blurs the crisp stroke (`MELT`, laid on twice as blurring dims dots) and the pale core (`coreLay`, `MELT_CORE`) in shares of the width; SVG mirrors it;
while drawing, `liveUpdate` uses a few narrower lines instead. Straightened lines and freehand outlines now keep fx/fs/fc.
Right-click done and pushed: `28e-right-click.js`. `rightClick(at,aperiodic)` swaps the other one of two for the tool in hand (curve point via `curveFlip`,
Grow/Carve, brush or stamp/eraser with `eraseBack`, `#filled`, `fillKind`); `contextmenu` is stopped on both canvases. Only exact pairs belong here; a new one gets a
line there, in the shortcut list and in the checks.

Batch 6 done and pushed: keys and search. `35-commands.js`: `COMMANDS` (`command(id,group,name,keys,run,{ed,tool,rep,any,open,words,was,at,tip})`) is the only
place a key is given to anything; a new tool or window gets a line there. One keydown listener runs them in both editors; 17 keeps only the
keys of what is being edited (Space, Esc, Delete, arrows). `keyRead(e)` writes a press as 'ctrl+shift+e', 'shift+r', '[', '{' (Shift+[). Changed keys:
`keySt` in `monotile-keys` (`k` id -> keys, `one` false = single keys off), `keyMap` made by `keysMake`; tooltips get their key from `keyTips()` through `at`, so
never write a key into a tooltip; `[data-key=id]` elements show one. Holding a `tool` key while drawing is an errand (`errand`, `ERRAND_MS`): back to
the old tool on release. Moved keys: One tile is O (was V), guides ' (was G); V selects, G fills; `keyMoved` says so three times (`monotile-keysmoved`).
`barePage()` (F) hides every pill (`body.bare`, `#showAll`). `36-find-anything.js`: `#cmdWin` (Ctrl+K, /, `#findBtn`, More on phones); `cmdAll()` lists the commands
plus every repeat, brush, stamp, theme, starter, file kind and panel setting (found by itself from its label; `CMD_NAMES` renames or hides one); `was`
answers old names; `cmdShow`/`cmdBar` show a setting where it lives. Thread is off the strip on computers (T or search). Left out: the quick wheel (after
batch 7; right-click is taken by the swaps), Shift+drag to turn the view (Shift already squares shapes), key sets of other apps.

Batch 7 done and pushed: phones, fingers and pens. `37-phone.js`: toolbar = Sculpt, the paint tool in hand (its name and icon follow
`phonePaint`), `#dockErase`, `#dockRepeat`, `#dockShare`; `#phoneBar` above it (four sculpt tools `[data-pst]`, or colour, brush, effect, layers, and `#pbAll` = the
whole sheet); `.edge` sliders at the left (`edgeWhat()` says which settings they hold, dragging moves from where the value was, `#edgeTip`
shows it); `phoneSync()` keeps all of it current and all of it shows only with the sheet away. The pop-ups of 28d open on phones as sheets above the bar (only CSS places them), and
borrow the panel's controls as on computers; the Repeat library also borrows `#modes`. `#moreBtn` is the menu (top left; page `More`, titled Menu, `[data-cmd]` runs
a command). `#patternBtn` shows nowhere now (tests click it from script); More settings in Repeat opens the Pattern page. Putting away the sheet of an `AWAY` page goes back to the tool.
`38-touch-and-pen.js`: the quick wheel (`#wheel`, `wheelItems`, `wheelOpen(x,y,id)`): a finger still for `WHEEL_MS`, or a pen's side button; `letGo()` (17, and `aper.letGo`)
takes back what the finger started; not with Curves, Pick, Select, Thread, fitting a shape or Metamorphosis. Everything on it must also have a button elsewhere. Pens: `penUsed` (this visit)
makes one finger pan (`touchPans`); a pen coming down lets go of a resting hand; button 5 (its other end) = `penRub`, an errand to the eraser. Switches `#wheelOn`, `#fingerPan`
(Move and view page; `monotile-wheel`, `monotile-fingerpan`); tips said once ever (`touchTip`, `monotile-touchtips`). Dropped: "a finger held while the pen draws gives a straight line" (a resting hand looks the same; Hold
to straighten does it). In tests, a tap sent right after CDP touches can lose its click (a blank page does it too): use `click`.

Batch 5 done and pushed: never-repeating tiles in the same layout. `27d2-aperiodic-push.js` (inside the closure): atool `push`
(the start tool) shapes an edge on the drawing: `edgeAt` finds the side under the pointer, `sideFrame(k,i)` its ends in the order its curve runs
(`PAIRS` arrows, `AB_ARROWS`, odd Spectre sides turned round), `edgeDown/Move/Up`, `edgeDrop` (second finger or wheel: `act.from` put back),
`dotOnLine` (near a corner it steps towards the middle until the tiles allow it); `moveDot` (27d) is shared with the edge editor. The lit side is on
its own canvas `#acOver` (`drawOver`), so pointing repaints no tiles. Hat and bee have no edges to push (`canShape`), so Push moves the pattern there. Space, middle
button and the Pan tool (`[data-atool=move]`) move it with any tool. `[data-atool=doodle]` is phone-only: computers show `#paintTools` in both editors.
`#edgeBar` borrows the Aperiodic page's rows while the panel is away (`edgeMoved` in 28c); Edge in detail = `POPS.edge`. The panel no longer opens by itself there.
`#modes` is in the top bar's markup but hidden; the Repeat library borrows it on every size (tests: `to_mode(page,n)`, `to_doodle(page)`, `$('amode').click()` from script).
Night tiles there: `#anight`, in `colours()`. Files now carry the colours (`look()`: theme, by, night); older files without them keep the colours on screen. An Undo step
holds the colours only when opening a design made it (`textLook`). Commands: `ed:'aper'` = only in that editor. On screen it is called "Never repeating". Left out: Explore there, a right-click swap for Curved.
Repeat library tabs (owner's ask, 2026-12-13): `#modes` buttons are its tabs; `REP_TABS` lists the groups each shows (Two tiles: pairs first, no one-tile-only kinds), chips
narrow the tab, a search covers all three and is put away by pressing a tab (`repFilter`, `repTab`). On phones the sheet keeps one height and the settings sit under the tiles. **Three names (I10, 2026-12-18):** every card shows a nickname (13 px semibold), the descriptive name (11 px, two lines of height kept) and the maths line (10 px monospace, one line); the agreed list is `reviews/I10-names-choices.md`. They live next to each kind's data: grid `names` entries are `[name, tip, nick, maths, orbifold, was?]` (`02-grid-square.js`, `02-grid-triangle.js`, `02b-grid-fine.js`), pairs are `label/nick/maths/orb/was` fields in `FAMILIES`/`TFAMILIES` (13), never-repeating kinds are `APER` in 28d (`[name, by, tip, was?]`, maths 'no repeat'; owner 2026-12-18: they keep only their own names, no nickname: the card's top line is the name (may wrap to two lines, class `rOwn`), the middle line who found them; `repInfo` gives `top`/`mid` for the card). Mathematicians honoured (research in `reviews/I10-mathematician-names.md`, owner asked for a strict few): tp1 nickname Fedorov (tooltip and the i note credit his 1891 proof of the 17), Octagons & squares nickname Kepler tiling (Harmonices Mundi, 1619); Pythagoras kept but not claimed as his discovery. `repInfo(key)` returns `{name,nick,maths,orb,was,expl,tip}` (`tip` = nickname, name, explanation, then `Conway: orbifold (decoder from orbWords)`); the hidden `#sym`, `#family`, `#akind` options carry the descriptive names (the fine ones and `#akind` are set from the tables, `#sym`/`#family` are written in `page.html`; the check `three names` compares them). `was` keeps an old name findable (card search words and Find anything's `was`). The paint-only kaleidoscopes say `p4m · paint` / `p6m · paint`; pairs `p1 · 2 tiles`. **Two tile pictures (2026-12-18):** `28b` also holds `two:KEY` pictures (22 kinds, every kind the Two tiles tab shows that is not a pair), made by `TWO` in `tools/make_repeats.py` from the real two-tile start (`fresh(N,sym,2)`, straight, tile A in warm colours, B in cool ones, a mirrored copy a lighter shade of its own tile's colour). `repInfo(key,two)` gives the picture (`.pic`), `maths + ' · 2 tiles'` and a tooltip line; `repFilter` swaps picture, maths line and tooltip when the tab is Two tiles; the top button uses it too. The Never repeating pictures (`APER` in the tool) are drawn after `aper.open` of a straight-sided design, so they are no longer wavy; the editor's own starting tile is unchanged. Saves hold codes only. The "i" button (`#repInfo`, icon `i-info`) opens `#repNote` on click or tap (stays until closed), on hover and keyboard focus (`repNoteSet`, `repNoteShow`); Esc closes the note before the library; the note is put away every time the library opens. The library is 540 px wide for the longer nicknames. Check part `three names` has the full list.

## R2 speed work (list and batches in `reviews/R2-speed-review.md`)
Batch A done and pushed: `keepLocal(item,text,key)` (16) writes the localStorage autosaves and marks in `monotile-toobig` (`tooBig`)
those that did not fit; `galleryBring(item)` (30) then opens the full design from its My designs entry at start-up (`galleryBrought`, which a link
in the address waits for), or after `setMode`. `aper.reopen(w)` = open without an Undo step. `galleryAuto` takes `galleryBase` at once when it has none.
`outlinesNow()` (06) keeps the last outlines (`outlineMemo`), so `shapes()` can be the same list after `cache=null`: never edit an entry of `S.h` or an
outline in place, and anything new an outline depends on goes into its key. `load` calls `setup` only when N or sym differ. `repeatArt`'s picture
follows `ver` and `bend` (the push's field): a change to a ready picture must call `touch(e)` (its numbers are never used twice). Undo: `UNDO_BYTES` (strokes held only by Undo, `artNew`),
never under `UNDO_LEAST` steps. `letGoCv(c)` (00) shrinks a canvas that is finished with to one pixel; `dropPic` for a ready picture.
Leaving a design by any way out must call `galleryFlush()` first (`enter`/`leave` of the aperiodic module, `setMode`, `openFile`, `galleryOpen`
do; `galleryOpen` also waits for `galleryBusy` and reads the entry again, as a list may hold an older copy). `galleryPending`/`galleryWriting` keep the sign on Saving
until the change is written. Windows and big pop-ups move by their top strip (`MOVERS`, `winMove`, 28d; CSS `translate`, not on phones): add a new window there.
The checks end with a batch A block (its own pages; `sessionStorage.room` makes the autosaves "full").
Batches B-E (2026-12-17, plans and outcomes in `reviews/R2-batch-*-plan.md`): a frame where only the pointer moved copies back the finished
scene (`draw(hoverOnly)`, `sceneCv`/`sceneKeyNow` in 07; `redrawHover()` from pointermove without a drag): anything that changes what `render`
draws must call `redraw()`, and anything new it depends on goes into `sceneKeyNow`. Aperiodic panning slides the picture by whole device
pixels (`drawPan`, 27b) and draws it in full 140 ms after. A Vine being drawn adds only its new part (`g.lv`). Fill looks in a window first
(`drawNeed`, `fillReach`). Select drags keep each unit's copies (`unitOwners`). SVG strokes are written once and `<use>`d per copy where the
copy's move keeps lengths. Colour maths: one `rgbOf`/`mix`; point in polygon: `polyHas`; remembered switches: `keepSwitch`.

## R3: the old side menus go (plan and order in `reviews/R3-old-menus.md`)
Steps 1 and 2 done: `POPS.view` (`#viewPop`, opened by `#viewBtn` beside Fit (owner: nobody would guess the zoom number is a button); `popPlace` stands a pop-up on a button in the lower half of
the window; other controls in each editor) and `POPS.rules` (`#viewPop`'s sister `#rulesPop`, `#rulesBtn` on `#sculptBar`: one, minSize, smooth, straight, round; `.curves` hides what
Curves does not use; `syncSculptBar` closes it when the bar goes). Their homes when closed, and on phones: smooth, straight and `#round` on the Sculpt page, `lines`, `jelly`, `morph` and `fadeUi` on
the View page, `angle` and `stretch` on the Pattern page (borrowed by `#repSet`, hidden where they do nothing). `#patternMore` and `#repMore` are gone. Step 3: `POPS.prefs` (`#prefsPop`, `item:true` = opened by a menu item, not by its button; `prefsOpen()`) borrows `fadeUi`, `ghosts`, `straighten`, `wheelOn`, `fingerPan`; on phones the
Menu page's Settings. A new preference goes there. Step 4: `POPS.tiles` (`#tilesPop`, `#tilesBtn` beside Repeat, also on phones): `tilesSync()` (from `showZoom`, so every drawn frame; compares a key first) paints the button's four
colours and the theme cards `[data-theme]`, which set the `theme`/`atheme` lists; `mixRow`, `nightRow`, `aby`, `anight` are borrowed. The Repeat library no longer holds colours. Step 5: Explore is a pop-up (`#explorePop`, its own markup; `popPlace` puts a strip button's pop-up beside the strip); there is no Explore page any more. Variations (`#breed`) holds its own
`wild` slider ("A little to a lot" since I6) and `#breedMore`; opened by `#breedBtn`, first in Explore on every size (owner, 2026-12-14: it did not belong on the Push bar). `CMD_POPS` (36) lists the sliders that search shows in a pop-up: add to it when a setting gets one.

Step 7: the side panel is never shown on a computer (`#side.folded{display:none}`; nothing calls `fold(false)` there). It stays in the page as the home of the controls the bars and
pop-ups borrow, and as the phones' sheets. tests/common.py sets `window.keepPanel` so the older checks still have it open; checks of what people see use their own page without it.
Kaleidoscope tiles: `#sculptBar` shows only why the shape cannot change (`lockText()`). `cmdShow` (36) opens a paint setting in its pop-up (`cmdPopIn`), or says what to choose first.

## The hot ring (I5)
`39-hot-ring.js`: eight slots round the colour in hand (`#ring`; folded `#ringDot`; `#ringCard` chooses what a slot holds), key Q, `#ringBtn` in the view pill, never on phones,
kept in `localStorage` `monotile-ring` (`ringRead` checks it) and `monotile-ringtip`. A slot is `{k:'hand',t,br|pb|st|fi|fk,fx,...}` (a paint tool as held; `ringUses` lists the settings it remembers),
`{k:'do',id}` (a command) or `{k:'colour',c}`. `ringSync()` (from syncPaintBar, syncPaintDock, showInk, setSlider, setFx and the bar's inputs) lets the slot in use (`ringAt`) learn the settings; after a short
use of another tool it is in use again only if nothing changed (`ringLast`, `ringExact`). A new paint setting worth remembering goes into `ringUses`. `#ring` itself has no size: tests look at `#ringHub`.
Step 2: two sets, `ring.slots` (painting) and `ring.shape` (sculpting: `t` push/add/remove/curve with `brush`/`strength`); `ringWay` = the one showing, turned by `ringTurn` when `ringDoing()` changes other than
from the ring itself, by `#ringSwap`, or on the card; `ringPark` keeps each set's slot in use. While a slot is edited the set never turns by itself. `c` on a slot = its own colour (`ringInkWas` gives the old one back), `lk` = locked.
Tapping Q toggles on key up; held for `RING_HOLD` ms it calls `ringSpring(x,y,id)`, which opens the slots on the quick wheel (`wheelOpen(x,y,id,{ins,out})`, 38); a pen's side button does the same except on
phones. `cmdBy` (35) = the key a command is run by, so clicks and search never wait for a key up.
Look (look D of `mockups/ring-look.html`, `reviews/I5-ring-look.md`, 2026-12-16): no band; slots are solid discs (`--disc`, shadow `--rsh`, both per look in `:root`); brushes on a cream
`.paper` swatch filling the slot in both looks (dark paper only for pale inks and Neon), `.see` = a checker behind a see-through brush; the slot in use is 50 px with a 3 px
`--on` outline (outlines paint over the swatch; so does edit mode's dashed one); a slot with its own colour has a corner dot (`::before`, `--kc`), locked one at the other corner (`::after`); `#ringDot::before` = eight beads.

## Explore: the eight characters (I6, step 1)
`14b-characters.js` (they replaced the random Variations; `mutate` in 14 stays for Surprise me). `characterOf(name,strength,seed)` gives
`{tile,k,from,to}` or null and leaves `S` as it was: `characterCurve` redraws every side of the traced outline (11c's `sd`: partners carried over,
half turns made from their first half, mirror sides straight) from `characterRuns` (runs of points in cell-edge units, fitted by `bezFit`), then
`cellsFor` must accept it; several layouts per strength, then gentler. Stretch is different: `stretchedCells` deals the cells out again by a stretched distance
(so it lets go of the edge's details) and is refused when the tiles do not come out at least 1.15 times longer (common in mirror kinds).
Window `#breed` (`characters()`, `chSt`): `CH_PLACES` fixed places, `chRound` remakes the eight one per turn (a newer round stops an older),
`chShow` slides the middle tile's sides (by lending `cache` the in-between outlines for one `render`; painted tiles and Stretch have no matching sides, so they fade (`chFade`); reduced motion changes at once),
`chTake` = one Undo step and a step in `chSt.trail`, `chBack`. Fingers: first tap shows, second or `#chKeep` takes. Checks: `CHARACTERS8`.
Paint: `artStays` (not `morphPaint`, which blew marks up and shrank them where arms grow): strokes stay where they are in the pattern, their records made again for the new
tiles (`moveArt(...,again)`); a bucket fill (one record) takes what its tile gained, from the nearest part of the old tile, clear of marks made before it. The Old painting as after Grow.
A very rough outline can leave no room for Cookie (6 of 180 tried): the square says so.

## Explore: Take it apart (I6, step 2)
`28f-take-apart.js`, window `#apart`. `plainTile()` lends `S` to `fresh()` to get the tile as it started; `apartPieces()` finds the plain copies lying under the tile and measures each one's share by the DRAWN outlines, as cells step along smoothed edges and left crumbs (`ownerAt`
with the plain tile as `S`), so each piece is one move of the pattern (`inv(t)`, made relative to the biggest piece, which stays). `apartMove(p,e,M)` is that move part of the way: slides straight, turns about
their own centre, flips turn over about their mirror line. Pieces are small pictures cut once by `apartSet()`, so a frame is a few drawImage calls; their painting comes along. Two tiles are taken apart as a pair. Nothing in the design changes.

## Explore: Fit my shape (I6, step 3)
`13b-fit-my-shape.js` (it replaced `fitMask`). `fitShape(mask)` reads a drawn or uploaded shape; `fitFind(T,sym,N,count,which)` gives the closest tile of one kind
`{sym,tile,rot,angle,stretch,alike,loops,mid}` and leaves everything as it was (`fitAside`): it searches place, turn, corner angle and stretch on a coarse grid (`covers`: how many cells the shape
covers when each may be taken from any copy), grows the best few on the real grid (`grow`, 12) and scores them as they end up after `growRest` and `tidy`. `alike` = shared area over the area of both, measured on the tile as drawn (`fitAlike`; counting cells said 100% for 90%). All kinds take about half a second.
Window `#fitWin` (`fitOpen`, `fitShow`, `fitPaint`, `fitTake`). Taking a fit also turns the view, so its Undo step carries `view` and `undo`/`redo` put the angle, stretch and turn back. The fit fingerprints were
re-recorded for this (triangles used to be fitted at half the area).

## Explore: Look (I6, step 4)
`28h-look.js`, window `#look_` (`#look` is the light/dark button), state `lookSt`, command `lookTile`. Tiles are shown alone on `#lookA`/`#lookB` (each with its own turn `lookSt.rot`, placed by `lookPlace` round the middle of its box, so turning never
changes its size) with the pattern beside them on `#lookP`. Nothing in it is a copy: marks are strokes on the layer `LOOK_LAYER` ("Eyes and lines"), one Undo step each; its push is the ordinary one (`drag` with its own view `M` and reach `R`, `pushTo` in 17, `finish()`).
Marks carry `own:1` (recipe field, stamps and lines, read by artRead): ONE record only, so the mark is cut at its own tile's edge instead of running over the neighbours; `ownCopy` (08b) says whose it is when records are made again (`recordsFor`, `moveArt`).
`render` options for it: `only` (one tile kind), `dark` (one colour, with only the layer `ly` on it), `slot` ('look' and 'mini' have ready pictures of their own in `artPics`, dropped on closing). Closing turns the view the way the tile was looked at and
gives the design its name. The dialog's close event comes a moment after it closes: tests wait for it.

## The brush window: picking, overlap, dots (I7, step 1)
`17g-brush-select.js` (design: `reviews/I7-brush-window.md`). Tool `sel` (Select; `move` is "Move all"). Picks live in `bwSels` (WeakMap: the version of `bw.art` -> numbers of its picked parts), so any other change lets go of them
and Undo brings back that version's; change picked parts through `bwCommit(art,ids)`, or `bwLive` + `bwSettle` for many small steps that make one Undo step (colour, line size, arrows). `bwFrame(box)` places the handles (canvas
pixels, kept on the canvas; sizes follow `bwK()`). Corner = in proportion, line widths too; side or Shift+corner = stretch, widths left alone. The canvas is 700 x 320 (`BW_S` 150); the checks' places are written for the old 520 x 200 and converted.
The window hangs from its top (CSS margin), so rows that come and go never move the canvas. Gap goes down to `PB_GAP` (-0.8, 08b; at -1 copies would never get along the line): `bwGap`, `mGap`, `brushRead`, `gp`. The faint neighbours stand at the real step
(`bwStep`). Bend dots (`dotsOn`, `localStorage` `monotile-bends`, boxes `#bwDots` and `#mDots`): `dotSpots` = the middle of each copy (Repeat, Stamp) or where each begins and ends (Bend); drawn by `dotsPaint` from `paintCursor`, so never in exports.
Closing keeps the drawing: `bwKeep` (from `bwDraw`), one unfinished new brush also in `localStorage` `monotile-brushdraft`, unfinished changes to a brush for the visit only (`bwDrafts`); `bwDone` after saving.
Step 2, `17h-brush-shapes.js`: `bwAs` (Outline only: a filled shape becomes a closed `line`, so files need nothing new), `BW_READY` (six ready shapes; the petal stands on the box's middle so Spin copies makes a flower), `bwSpin` (a ring round the middle of the
box, the small cross), `bwJoin` (Slide to the join: every part half a step along, those past the end brought in at the start, nothing cut; twice = back), `bwKind` (the two colour buttons change picked parts; the old swap tool is gone), `bwWelcome` (what a
saved or tried brush says, and a first size big enough to see). Names on screen: Erase part = `rub`, Take colour = `pick`, Keep original = `bwCopy`, Uses my paint colour = `follow`, Keeps its own colours = `keep`, Save and use, Try it = `bwOnce`.

## Drawing with objects (I8, see ROADMAP.md)
Step 1, `08h-copy-paste.js`: Cut, Copy, Paste, Duplicate (Ctrl+X/C/V/D, commands with `clip:1`, buttons `#selClip` on the Select bar). A copy (`clipFrom`) is the picked
recipes moved by their instance h into plane coordinates (`affineRecipe(g,h)`), in stacking order, with the box middle `c`, `B` (basis) and `N`; kept in `clipMem` and
`localStorage` `monotile-clip` (artSave/artRead). `clipPut` maps it by inv(B now)*k*B then moves its middle under the pointer (`hover`) or leaves it where it was;
`affineRecipe`'s optional third argument is the movement as drawn (k*I: sizes grow with the Detail like `artScaled`, kept across angle and stretch). Paste goes on
`paintLayer()`, on top, picked, one Undo step. With a window open the clip keys are left to it; `KEY_TAKEN` still forbids Ctrl+C/V for anything else.

Step 2a, `08i-corner-shapes.js`: paint tools `tri`, `ngon`, `star`, `round` (in `SHAPE_TOOLS`, also `DRAG_SHAPES`; `shapeTo` hands them to
`cornerTo`, which makes them from `cornerPoints` in screen pixels) and `poly` (Corners: `cornersDown` from paintDown sets `drag=null`, so a click
changes nothing until `cornersClose` makes one Undo step; `corners` holds the grid points; `cornersDraw` from draw() is an overlay, never paint;
`cornersKey` from 17's keydown, `cornersBack` from `undo()`; setPaintTool drops them). `cornerRec`: an outline is a closed `line` (first point
repeated), filled is `fill{loops:[pts]}`, both through `withLook`, so nothing new in files. Sliders `sides`, `points`, `corner` (in `ringUses`).
A tiny drag makes no shape yet (`drag.art` null): paintMove still calls shapeTo for `DRAG_SHAPES`. The paint bar wraps a row more in tests (the
panel is kept open there), so real-mouse strokes in tests start at y 250 or lower.

Step 2b, all in `08e-select.js`: `selApply(A,b,start,d,fresh)` now calls `selApplyMap(fn,box,b,start,d)` (fn(it) -> new recipe; box null = `selBox` of the result). Drag modes in `selDown`/`selMove`:
`slant` (side handles from `selSides`; works between the picked shapes' own outer edges, `slantSpan`, not the padded box; Ctrl, read at the press as `drag.ctrl`, also stretches across), `pull` (Alt, `drag.alt`; only when
every item is `cornerish`: projective map `homog` of the old box corners to the new, skipped while the new quad is not convex) and `dot` (`selDots`: one picked `cornerish` shape; hit radius `SEL_DOT`, nearer of dot and box corner wins).
`cornerish(g)`: rect, closed line or one-loop fill of up to `CORNER_MAX` (72, a rounded rectangle has 68) points, no `mg`/`e`/`own`; `cornersOf`/`withCorners` read and write the corners (a rect becomes a closed `line`, or a `fill` when filled).
Stamps: `affineRecipe` takes `simOf(Lb)` for `k==='stamp'`, so a slant never skews them (their origin still follows A). 17's Alt+click picks colour is off with Select (Alt is the pull key).
Step 2c, also `08e-select.js`: add and remove corners of the lone picked `cornerish` shape. Own double-press detector (mouse and touch alike, not `dblclick`): `selDown` always records `selLastTap={t,p}`; a press within 450 ms and 10 px of the last is double (`dbl`), used only with dots showing, then `selLastTap` is reset (a triple does not act twice). A double press on a dot (`SEL_DOT`) -> `selRemoveCorner(s,M,i)` (three corners at least: says "A shape needs at least three corners.", changes nothing); on an edge -> `selEdgeAt(s,M,p)` (`{i,at,d,t}`: segment i is corner i to i+1, wrapping; within `SEL_DOT` of the edge and farther than that from every dot) then `selInsert` (at `CORNER_MAX` says so and changes nothing), which splices the point (into the recipe's own frame) after corner i, and makes the new corner the picked dot. If the second press stays down, `drag.sel` is a `dot` drag for the new corner with `d.st={art:S.art}`: `selMove`/`selUp` use `d.st||drag.start` as the art to start from (the drag's own `drag.start` still gives the one Undo step). Picked dot: `selDot={g,i}`, set when a dot is pressed (`selDown` clears it on every press), counts only while `selDotNow()` (sel is that lone item's recipe); every edit that makes a new recipe re-sets `selDot.g` (`selMove` dot, `selUp`, insert; remove clears it). Drawn bigger with a dark ring. `selKey`: Delete with a picked dot removes that corner (like `selDelete`: `copy`, `remember`), Esc lets go of the dot first, then the selection. `selDraw` also draws the hollow add-a-corner dot at `selNew` (pointer within reach of an edge, not dragging, shape of <=72 corners); `selHover(at)` (called from 17's pointermove) redraws only when it appears, moves or goes; cursor `cell` over such a spot. The corner hint is said once a visit (`selDotSaid`). Words: Select's tooltip and the shortcut list (`page.html`). Checks: "I8 step 2c" part (9 checks). Quirk: a pick click followed by a double-click on the very same spot within 450 ms counts as a triple (the first press of the double is then taken as the second).

Step 3, `08j-objects.js` (data, pure functions, changes) and `17i-objects-panel.js` (the list), pop-up `#objectsPop` (`POPS.objects`, button `#objectsBtn` after Layer, `#pbObjects` on phones, key L). An object is one recipe;
three optional recipe fields: `nm` (own name, 1-60 chars), `hd` (1 = hidden), `gi` (group number); `S.groups` = frozen `{gi:name}` (carried by `copy()`/`changed()`/`load`, saved as `design.art.gn` only for groups that still have a member; `artRead`/`layersRead` are strict).
`layerArt(art,id)` (08a) leaves out `hd` recipes, and that is the one door: every drawing (`artPicture`, `artFresh`, the SVG), tap/fill/pick (`selHit`, 08b's pick and fill) and Look go through it; also skipping `hd` by hand: `selLasso`, the thread (`threadNodes`), `coloursText`,
`lastMagicRec`, `dotsPaint`. A hidden object stays in `S.art` (list, restacking, saving, links keep it). `artFields(art,map)` swaps recipes keeping every record (names, hide, groups, layer); `artWith` would make the records again. Order: `objLayout` (runs of records, per layer units = a loose object or a whole group, a group sits at its topmost part),
`objRestack(art,picked,how)`, `objMoveTo`, `objGroup`/`objUngroup`/`objToLayer`, all pure and giving the same list when nothing moves; `patchUp` (08b) now also redraws strokes whose order changed. Names `objNames` (colour word + kind, numbered from the bottom when the same name occurs twice on the layer).
Picking: `objPick(gs,add)` (`objItems`: all parts of a group share one h, the copy nearest the middle of the screen); a tap on a part picks the group (`selExpand` in `selTap`, `selUp` for the lasso), a double press (the 08e detector) on a part of the picked group picks that part.
Changes are one Undo step (`objStep`). List rows are rebuilt only when `objSig` changes; picking only toggles classes (`objMark`, from `syncSelBar`); thumbnails cached per recipe (`objThumbs`). The pop-up stays open while the canvas is pressed (28d). `keyRead` turns Shift+[ and Shift+] into `{`/`}` whatever the browser reports.
Quick buttons `#selStack` (Select bar, before Objects) and `#pbStack` (phone bar): shown only while something is picked (`stackSync`, from `syncSelBar`, which undo/redo now call), greyed where `objRestack` would change nothing.
Keys: L, Ctrl+] / Ctrl+[ (up / down one), Ctrl+Shift+] / Ctrl+Shift+[ (written `ctrl+}` / `ctrl+{`), Ctrl+G, Ctrl+Shift+G. Checks: the "object list" part; bench rows `open object list (200 strokes)`.

## Icons (I4) and the tab icon
In the app and pushed: the symbols `i-...` in `src/page.html` are written by `node tools/make_icons.js` from `mockups/icon-set.js` (then `python build.py`); never edit them by hand. A new icon = a drawing there plus a line in `USE`.
Their colours are `--i-a`... on `.ic`; `--i-k` is `currentColor`, so plain parts follow the words beside them. A button with an icon that is in use gets `--plate` with a 3 px `--on` bar at the left (the quick wheel: a blue ring), never solid blue; buttons with words only are still solid.
Decisions and family rules: `reviews/I4-icons.md`; drawings: `mockups/icon-set.js`, shown by `mockups/icon-paper-6.html`. The little tile creature with eyes is a mascot of sorts (owner, 2026-12-15): it is the
tab icon (`<link rel="icon">` in `src/page.html`, inline, eyes bigger than in the buttons so they show at 16 pixels), and lives in playful places, never on the drawing tools.

## Next after the paint update: two reviews
R1 (UI review and redesign) and R2 (whole-app speed review), planned in ROADMAP.md ("Reviews"), come after P13 and before
phases 10-12. Each starts with a review and a list for the owner, with no change to the app.

## Current work: the artist-friendly update (see ROADMAP.md)
`ROADMAP.md` holds the owner's brief word for word, the decisions made, and the phase list with status.
Work one phase at a time: run `tests/check.py` and `tests/bench.py` before and after, commit per phase,
update ROADMAP.md and this file, then stop and tell the owner what changed, what to try and what was not
tested. **Do not push until the owner has tried it and said yes.** Sub-agents (Sonnet) only for review and testing.
- Phase 0 done: `mockups/layout.html` is a picture-only mockup of the new desktop, phone and aperiodic
  layouts (light and dark). It is not part of the app or the build. Phase 3 and 4 follow it once approved.
- Phase 1 done and pushed: the "Size of tile A" fix and straight-edged triangle starts.
- Phase 2a done and pushed: the v3 save format (see Saving). Paint P1a moved files to v4 (adds `art`).
- Phase 2c done and pushed: the aperiodic file split into 27a-27g (byte-identical build
  before the header comments were added).
- Phase 2b done and pushed: painting, touch and frame-time checks. Frame baseline:
  pushing a painted tile has p95 19-22 ms (over budget; 21-30 on a busier day, old and new pages alike);
  everything else 1-7 ms.
- Phase 4 done and pushed: phone layout, finger taps, pen. Fingerprints unchanged.
- Phase 3 done and pushed: the new desktop layout (see "The frame"). Fingerprints unchanged.
- Phase 6 done and pushed: matching edges, turning points and mirrors when pointing at an edge.
- Phase 5 done and pushed: palettes (My mix), inks that follow the tile colour, welcome note, starter designs.
- Phase 4c done and pushed: Sculpt and Pattern (`mockups/sculpt.html`; see ROADMAP-DONE.md).
- Phase 4b done and pushed: the "Polished" calmer layout (`mockups/calmer.html`; see ROADMAP-DONE.md).
- Phase 7a done and pushed: My designs gallery (see "The frame").
- Phase 7b done and pushed: share by link (see "The frame"). Phase 7c (install/offline) set aside by the owner.
- Phase 7d done and pushed: one export window (see "The frame").
- Phase 8 done and pushed: curve editing (see "The frame", Curves). Mockup `mockups/curves.html`.
- Phase 9 (all 17 kinds of repeat, mirror markers) is planned in batches 9a-9g in ROADMAP-DONE.md. 9a done: the mockup
  `mockups/mirrors.html`. 9b done and pushed: mirror marks and their switch, pg/pgg renamed (Flip and
  slide rows, Flip-slides + half turns), cards grouped (Slide and turn, With mirrors). Note: the comment in
  `02-grid-triangle.js` saying p3m1 can't be a W x H repeat is wrong (a 3s x 3s repeat works); fix it in 9e. 9c done and pushed: pm, cm, pmg on squares (mirrors at x = multiples of N); new square groups get
  labelled fingerprints in `tests/golden_groups.json`; `MIRROR_SYMS` in check.py lists the kinds with real mirrors; on phones
  each card group scrolls sideways.
  Phase 13 step 4: Grow/Carve's time at Fine was `tidy()` ("keep in one piece") calling `components()` (03), now a flat-array flood fill over the tile's bounding box (same cell order, same results); `brushAt`/`nearMemo` cost almost nothing.
  9c follow-up: Grow/Carve keep the art in place, and a brush step that would break a tile keeps the largest part of
  it that does not (halving, nearest cells first) instead of being undone whole. Fingerprints re-recorded for this.
  9d done and pushed: cmm (2N x 4N, 8 copies) and p4g (4N x 4N, 16 copies), colour plan for big groups, and a
  faster push field (box test before the distance; same results): painted push p95 now 13-15 ms, p4g 19.
  Minimum tile size (`#minSize`, 03: `tileSizes`/`tooSmall`/`minCells`/`minOn`, any tile count): Grow/Carve steps (`paint`),
  push moves and release (17) and smoothing (11) respect it; `minHit` makes the pointer code say why once per stroke.
  9e done and pushed: pmm (squares) and p3m1 (triangles, 3t x 3t repeat, t=5N/6, 18 maps, start = the mirror
  triangle) in a folded `#kalGroup` card group. `locked:true` groups: `isLocked()`/`lockedSay()` (03) guard sculpting,
  curves, smoothing, roundest, breed and fit with one tile; `body[data-locked]` shows `.lockNote` and hides `.shapey`.
  `pattern(page)` in check.py opens the folded group.
  9f done and pushed: p4m (squares) and p6m (triangles) are the pmm / p3m1 tiles with `inner` maps that act on
  paint only (`innerMaps()` in 03, moved onto the tile; `stampShape` draws each stroke once per inner map, `floodFill` seeds
  each mirror image via `floodOne`); `drawInnerMirrors` (11b, from `draw()` only) shows the dashed inner lines with M. One tile
  only: `plain` names the kind `fresh()` uses with two tiles, and their cards are hidden in `body.two-mode`.
  9g done and pushed: Stretch (`#stretch`, 0.5-2, `STRETCHY` in 01, `GRID.stretchy`, `stretchy(sym)`): `basis` (05)
  scales the x lattice direction by 1/sqrt(k) and y by sqrt(k), returning the grid's own basis untouched at 1 (so nothing
  recorded moves). Saved as `view.stretch`; `openProject` sets 1 first, so older designs open unstretched. Slots keep it.
- Phase 2d done and pushed: faster smoothing, results bit-identical (all fingerprints
  unchanged). Owners are remembered per smoothing step, keys are numbers instead of text, and morphPaint's
  250 relaxation rounds run on typed arrays. `relax` (09) is the corner relaxation; 13 has an unrelated
  local `relax`. (The early stop in relax came on 2026-12-25: "Quicker sums".)
- Side-by-side timing: keep the old page (`cmd /c "git show HEAD:index.html > file"`; PowerShell's `>`
  writes UTF-16) and run bench.py's MAIN script on old and new in turn, comparing medians.
- Decisions: curves drive the cells (cells stay the source of truth); curve editing is the first big
  feature; light/dark follows the device, then remembers the switch.
- Timing baseline noticed in phase 0: aperiodic "frame zoom 6" takes 36-77 ms for spectre, penrose,
  kite and ab (zoomed right out), and p6 smooth step 48-66 ms (now 16-23 after 2d); two runs of an unchanged app differed by
  up to 50% on those rows, so compare side by side. Not tackled in phase 2c (the split only moved code); still worth a look.

## Print kit (phase 11, first version, pushed 2026-12-17)
`32b-print-kit.js`, export kind `kit` (tiles editor only). `kitLayout()` (cached in `kitMemo` by `kitKey()` and the `shapes()` list) puts whole copies on a sheet (`KIT_SHEETS`, 5 mm margin), trying 6 x 6 offsets of the pattern. Laser: touching, `kitCutPaths` cuts each shared edge once (midpoint within 0.02 mm of an emitted side, 1 mm hash). 3D: spread by `kitGap` from the centre, shrunk by `kitClear` (`insetLoop`, miter capped at 3d), and when pieces still overlap (`kitClash`, common after pushes) laid out in rows by box (`kitPack`, wasteful). `kitSolid` = own ear clipping with hole bridges; `kitMeshes` one mesh per tile colour; `kit3mf` via `zipMany` (15). `inv()` (01) only inverts size-keeping maps: use `kitInv`. Checks: `# ----- print kit` part (`KIT_CHECK`). Sample 3MFs were sliced by PrusaSlicer 2.7 (apt `prusa-slicer`, `--export-gcode`, manifold yes) and the SVGs opened in Inkscape at 300 mm; no multi-filament slice yet.

## Fine triangles (phase 13)
`02b-grid-fine.js`: `FINE`, groups `fp3`/`fp6`; each triangle cut in six, lattice unit = 1/6 of a triangle side, cell `[12*ux+j, uy]`; vertices meet 4, 6 or 12
cells (`vertexNb`; 09 and 11 use it, `GRID.kernel`/`GRID.pad` in soften). Sizes 54/90/180. Any slider that becomes lattice units goes through `bu()`/`bv()` (05;
1 exactly on other grids). Surprise me draws from every grid, so a new kind shifts the seeded checks. `check.py --record-fine` adds only missing `fp*` labels to golden_tri.

Step 2 (2026-12-18): `fp6m` (real p6m: tile = the 30-60-90 triangle (0,0),(3k,0),(2k,2k), k = 6*round(T/27) so 12/18/42, cells k*k = 144/324/1764; ops `closure(W,W,[R6,MX])` with W = 6k; `locked:true`; colours: see "Phase 13 loose ends" below; two tiles cut along the coarse line u = 6*round(k/4) through `start().half`, because the median left one cell alone) and `fp31m` (p31m ops, W as fp6, sculptable). The triangle grid's own `p6m` is untouched. The fine page checks treat `G.locked` with one tile as not pushable and push from the A|B line with two; their "near an edge" tests scale by 2.4 on the fine grid (a cell is about that many units across).

## The link preview card (I11, 2026-12-18)
What a chat site shows when the address is posted: title, one line, and a picture that moves. Plan `reviews/I11-preview-card-plan.md`, animator's advice `reviews/I11-animator.md`.
- Tags in the `<head>` of `src/page.html` (comment says what they are): `description`, `theme-color`, `og:title/description/type/url`, two `og:image` (the GIF first, then the PNG, each
  with type, width, height, alt), `twitter:card` = `summary_large_image`, `twitter:title/description/image` (the PNG, which X does not animate). Image addresses are absolute
  (`https://sstevesss.github.io/monotile_maker/assets/...`); GitHub Pages serves `assets/` as it is (no `_config.yml`, nothing underscore-led, so no Jekyll exclusion). The
  `og:video` tags are NOT used (see below). A shared design `#d=...` cannot have its own card: the part after `#` never reaches the chat site; that would need a small server.
- Pictures in `assets/`, made by `python tools/make_preview.py [--sheet FILE] [--keep]` (Playwright on `index.html`, Pillow, ffmpeg; no other state). It opens the Pinwheels
  starter, zooms in (`ZOOM`), sets brush and strength, and drags ONE edge with the real mouse in 54 small steps along a curved path (`START`, `PUSH`, `ARC`), grabbing the main
  canvas (`#c`.toDataURL, so no bars or notes) after each step. The push cannot run backwards, so the steps are recorded forward (to 106 % of the push) and `timeline(f)` plays
  them: 50 frames at 25 fps = 2 s: hold 5, pointer dips back 3, push 18 (ease-out-cubic, to 106 %), settle to 100 % 4, hold 4, relaxed return 12 (ease-in-out), hold 4. The same
  recorded frames serve the way back, so the last frame is the first. The pointer arrow is drawn in by `draw_pointer` (the page shows only its dashed brush ring). Math.random is
  seeded, so a remake gives the same frames. Remake after any change to the look of the pattern, the starter or the push; re-run the check.
- Outputs: `preview.png` 1200 x 630 (frame 32, the fullest bend, 256-colour palette), `preview.gif` 600 x 315 (global 64-colour palette, bayer dither, loops forever);
  `--mp4` also writes a video next to the temporary frames (owner 2026-12-18: not kept in the repo).
- Check `# ----- preview card` in `tests/check.py`: tags present, addresses absolute and files existing, type/size/alt on each image, sizes and dimensions, GIF over 30 frames, looping,
  last frame nearly equal to the first.
- Discord (what was learned from the animator's advice; NOT tested against real Discord): GIFs in `og:image` are shown, but animation may play only on hover or click, and may show
  only the first frame in some embeds; `og:video` from another site needs a direct video URL with type and size and often shows as a player, so it was left out. Discord caches
  previews: a changed picture needs a new file name (or `?v=2` on the URLs). The first GIF frame is the calm pattern; the PNG is the bent one. The owner should post the live link to see.

## Publishing
Commit and push to `main` (GitHub Pages serves it). A separate copy was published as a claude.ai artifact
during earlier chat sessions; pushing here does not update that copy.

## Phase 13 loose ends (2026-12-19, `reviews/13-fine-grid-loose-ends-plan.md`)
- **fp6m colours**: twelve copies meet at the sixth-turn point, so no colouring with fewer than twelve colours can keep touching copies apart. `paint4` = turn (0-5) + 6 if mirrored; `Gr.shade(list,i)` (read by `colour()` in 07, only when a group has it) gives copies 4-7 lighter and 8-11 darker versions of the theme's four. Check: "fine grid: copies that touch... never share a colour" (fp3, fp6, fp31m, fp6m, one and two tiles; fp6m/1 uses exactly 12 colours). The triangle grid's own `p6m` (18 copies) still has the old shades rule and corner clashes; untouched. Re-recorded labels in golden_tri.json: `fp6m/{54,90}/{1,2}/colours` only.
- **Two-tile split of fp3/fp6**: `half` in `FINE.start`. fp3: `v>0` (hexagon cut through two opposite corners, 162/162 cells at 54; the middle is a point 12 cells meet at). fp6: `u+2v>2r` (perpendicular from the middle of the long side; 144/144 at 54). Both halves whole and one straight line of cell edges at 54/90/180 (check "fine third turns and sixth turns, two tiles"). Other options tried: fp3 vertical cut through edge middles (162/162), fp6 parallel cut u=r/2 (168/120) and triangle+trapezoid (96/192); picture `reviews/13-loose-ends-split-options.png`. `two:fp3`, `two:fp6` library pictures remade; no golden file covered these starts.
- **Snapping, found not changed**: Shift snaps screen angles to multiples of 15 degrees in Polygon/Star drag, Corners (`cornerSnap`), Select turning and Select line reshaping (08e 350/364); Shift in a Select move keeps one axis. Every one is on screen angle, the same on all grids, so it already covers 30 degrees; none is derived from the grid. Hold to straighten (`straighten()`) and Curves have no angle snap, so nothing was invented. Proposal if wanted: Shift with Hold to straighten (and the plain line) rounds the angle to 15 degrees measured from the lattice axes (so it follows the Angle slider) rather than the screen.

## Fine squares (phase 15, prototype 2026-12-19, step 1 2026-12-19: a grid like the others, three cards)
`02c-grid-fine-square.js`: `FINESQ` is always in `GRIDS` (no switch, no start-up file; saves, links, autosave and My designs treat `qp4`, `qp4d`, `qp4m` like any kind). Each square
cut in eight (two diagonals, two middle lines); lattice unit = half a coarse side, so each 1 x 1 unit holds two cells cut by one diagonal whose direction alternates
(parity `(ux+uy)&1`). **Cell index:** `x = 2*ux + t`, `y = uy`; the type `j = 2*((ux+uy)&1) + t` (0..3) depends on x AND y, so `GRID.type(x,y)` and `GRID.steps(x,y)`
take both (every caller already did). `cellAt` is `sqX` (no arrays; a point on a diagonal is in the cell with t = 1); `inUnit(ux,uy)` is just the unit's two cells;
`slots` = 2WH (W and H even, so the parity pattern repeats); `around` gives 8 or 4 cells (period-2 table); `vertexNb` 8 or 4 vertices; `kernel` 1, `cellArea` 0.5.
`base()` = the cells whose middles lie in the group's starting shape (`start()`), so every start shape is a fundamental region and no search is needed; **it reads `Gr.sym`**, so a
caller must pass what `setup()` makes (`G.sym`, `G.N`): `openProject` (16) does (found in step 1: file open gave "could not be opened" for every qp kind without it).
Kinds: `qp4` (tile T x T, T = round(N/sqrt 2): 242 / 1,058 / 4,050 cells), `qp4d` (axis-aligned 4p x 4p repeat holding quarter turns about (p,0) plus the slide (2p,2p), tile = diamond
`|u-p|+|v-p| < p`, p = 2*round(N/4) even so its sides are cell diagonals; **colour plan `paint4`**: the parity of the copy's place on the turned lattice of diamonds, a 2 x 2 pattern, four
colours, no touching copies match), `qp4m` (ops `closure(2N,2N,[quarter turn, mirror])`, tile (0,0),(N,0),(N,N), `locked`, `paint4` = copy number, `shade` for copies 4-7, eight colours;
two tiles cut along the grid line x = 0.7 N). Detail sizes 16/32/64 as for the square grid (the Detail tooltip's "N triangles along each side of the repeat" is only roughly true here).
**Names** (`names`, three each): qp4 "Fine quarter turns" / Whirligig / p4 / 442; qp4d "Diamond quarter turns" / Argyle / p4 / 442; qp4m "Fine 8-way kaleidoscope" / Compass rose / p4m (no "paint":
its mirrors are real) / *442. Cards in `src/page.html` (qp4, qp4d after fp6; qp4m after p4m; ids `fcq`, `fcd` are unique), `REP_GROUPS` (qp4, qp4d after fp6 in Slide and turn; qp4m after p4m),
pictures by `tools/make_repeats.py` (qp4m looks like p4m: `LOOK` has `star`, zoom, mark size), hidden `#sym` options appended by 02c. `MIRROR_SYMS` in check.py has `qp4m`.
The mark on every copy of these pictures is the sitting cat (`SIGN` in tools/make_repeats.py, the show's `SHOW_SIGN`); `FIT` there moves or shrinks it so that
it stays inside its tile or wedge.
**Brush:** `brushUnit` stays 1 on purpose. The screen scale is `s = view * zoom / S.N`, so at one Detail level a lattice unit is the same number of pixels on every grid, and brush circle,
push reach and pen are already the square grid's width at the same Detail and zoom (checked within 5%, and a real painted line measured). (The fine triangle grid needs `bu()` because its sizes
54/90/180 differ from the triangle grid's 18/36/72.) The tile itself is 0.7 of the view across for qp4 (T = N/sqrt 2), so the brush is about 1.4 times larger next to the tile than on p4.
Checks: part `fine square prototype` (`FINESQ_CHECK`: every map takes a cell's corners exactly onto its image's, so no mirror or turn cuts a cell; counts, cellAt/corners/around, pushes, Detail changes,
real-mouse push/grow/carve, kaleidoscope paint eight ways, the fair brush, file/link/autosave round trips on a page of its own; the existing `GRID_PARTS` runs over all four grids), the colour plan
(`FINE_PLAN` now takes a size), the card lists and the `three names` table, `golden_tri.json` (84 `qp4*` labels added by `--record-fine`, none of the 344 older ones changed).
Timings: `tests/bench_finesq.py` (see ROADMAP-DONE "Phase 15 idea"). Things not done: `CHARACTERS8` (check.py) still loops over `GRIDS[0]` and `GRIDS[1]` only, as before the fine grids.

### New sheet galleries fold (2026-12-19, `29b`, `page.html`)
The New sheet shows only Cats, Pinwheels and Neon (`FEATURED_STARTERS`, `#starters`, no heading row, one row of three); every other starter, and any new one added to `STARTERS`, lands in the folded "More starters" (`#moreStarters`). `GALLERIES` (29b) lists each gallery `{id,name,list,open}` (no `name` = always shown); the New sheet has an empty `<div data-gallery="id">` slot per entry and `29b` fills it with a heading row (`h3.foldH` > `button.foldBtn#fold-ID`, `aria-expanded`, `aria-controls`, tooltip, chevron `#i-down` turned sideways when folded) and `.foldBody#foldBody-ID` (grid-rows 0fr/1fr unfold, 0.2 s; `data-shut` also sets `visibility:hidden` so folded buttons leave the tab order; no motion with prefers-reduced-motion). A new gallery = a data array, a line in `GALLERIES`, a slot in the sheet. Grids keep ids `#starters`/`#holidays` (34 closes the sheet on a click; 36 lists their buttons, which work while folded). More starters and Holiday folded at first; the state is `localStorage` `monotile-folds` (`{id:bool}`: `moreStarters`, `holidays`), only written when the owner clicks. Checks: the `starter designs` part (fold, keyboard, remembered, a holiday design still opens; the loop unfolds holidays first).

Unsculptables follow-ups: `pickTool` (17, used by the tool buttons, keys, strip and phone buttons and Find) refuses a sculpt tool on a locked kind (says why, keeps the previous tool, nothing highlighted); `setTool` itself is unchanged, and checks that need a sculpt tool on a locked kind set it with `setTool`; the library search placeholder reads "Search every tab: ...".

### Phase 16 step 1: the Unsculptables tab (2026-12-19, `28d`, `28-frame`, `17`, `page.html`)
The Repeat library has a fourth tab, Unsculptables (`#fmode` in `#modes`, no `data-mode`). `REP_TABS` gained `fixed:['Kaleidoscopes']`; One tile lost its Kaleidoscopes group and Popular lists `p4g` instead of `p6m`; Two tiles keeps Kaleidoscopes (the kinds with `.plain`, p4m and p6m, are still filtered out there by `oneTileOnly`, as before). `repTab()` = `aperOn()?'never':repPeek||(isLocked()?'fixed':S.count)`.
`repPeek` is the tab pressed on purpose (looking at a tab changes nothing in the design); the `#modes` click listener sets it, `repShow` and `pickRepeat` clear it. `repTabsSync()` (28d, called by `repSync`) sets `aria-pressed` on all four buttons from the tab shown. `pickRepeat` opens a locked kind as one tile when picked from the fixed tab (`fromFixed`, `lockedKind`); `repPicking` stops its own mode clicks from setting `repPeek`.
`#fixNote` (page.html, styled like `#repNote`): always shown on the tab, put away while searching. Sculpt buttons on a locked kind (`body[data-locked]`): opacity .4 in CSS, tooltip gets `SCULPT_OFF` appended by `lockTips()` (28-frame, run by `syncControls`; the original is kept in `data-tip0`), and `setTool` says why when a sculpt tool is picked (button, key, Sculpt button) with a locked tile. COMMANDS unchanged. Saves unchanged.
Checks: `the Repeat library tabs` check updated; new `Unsculptables is a fourth tab...` and `Unsculptables: Push, Grow...` in the library part; `two tile pictures` compare against `REPEAT_PICS` for the one-tile picture. Screenshots: `reviews/shots/unsculptables-*.png`.

### Phase 16 step 2: exact shapes, hidden prototype (2026-12-19, `02d-grid-fixed.js`, `41-fixed-start.js`; plan `reviews/16-exact-shapes-prototype-plan.md`; **prototype; live since as step 2c**)
Only with `?fixed=kepler` (or `window.FIXED_GRID`; `FIXED_ON`). Opens Kepler's 4.6.12: a 12-gon, a hexagon and a square, exact. Without the switch nothing is listed and nothing changes (`FIXED` joins `GRIDS` and `kepler` joins the hidden `#sym` menu only when on).
- **The idea:** the symmetry maps stay whole numbers in the pattern's own 60 degree lattice (`G.W=G.H=48`, `G.ops=[I]`), so `comp`, `inv`, `same`, `tileKey` and `colour` work as before. Only the shapes' CORNERS are real numbers (`G.polys[s]`, computed from centre, radius and angle in real space, then turned into lattice coordinates: no typed-in decimals). Per kind its own placements, `G.opsOf[s]`: 12-gon `[I]`, hexagon `[I, half turn]`, square `[I, R60, R120]` with `R60=[0,1,-1,1,0,0]`, `R120=[-1,1,-1,0,0,0]`. `opsFor(s)` (02d) is `G.opsOf?G.opsOf[s]:G.ops`; used in `instances`, `repeatArt` (07) and `objItems` (08j). Because a turned shape's box needs all four corners, `boxUnder()` is used there when `G.opsOf` is set.
- **No cells.** `S.s=[0,1,2]`, `S.h` all `I` (one stand-in base cell per shape, `fresh()` gives `S.s[k]=k` when `G.fixed`), `GRID.lookupFor` returns cell 0. Nothing may call `owner(x,y)`/`lookup` for a fixed pattern. Instead: `GRID.ownerAt(px,py)` = point in polygon over the copies of the 16 x 16 bucket the point falls in (reduced into the repeat; a point on an edge goes to the first copy that has it, or the nearest if rounding put it outside both: never nothing; about 1 microsecond-ish), and `FIXED.copiesIn(box)` / `FIXED.unit(x,y)` (copies whose boxes meet the area). `copiesIn` (08b) and `moveArt` call them when `G.fixed`. Cell-based code (sculpt, tidy, outlines, push, smooth, curves, fit, breed, old pixel painting) is never reached: `isLocked()` is true for a fixed pattern whatever the count (`cantReshape()`/`lockText()` give the fixed-shape words; the sculpt buttons are off, so are One/Two and Detail).
- **`shapes()`** (06 `outlinesNow`) returns `FIXED.shapes()`, the same objects every time (`pts, chord, raw, js`; every corner a junction).
- **`tileKey`** (03) has room for 16 kinds: `s+16*part+1296*shift` (largest value 5.7e15 < 2^53, shown in the comment). `COLS` (07) has three families (the first two unchanged). `picAt` (08b) counts three kinds per layer (`s+3*(id-1)`). `colour()` for a fixed pattern: the family of the shape, the shade by placement.
- **Painting.** Records are `{s,T,g}` as everywhere. Default: a stroke belongs to the tile under its first place (`strokeReach`: one record, the owner of the centre of the first box) and is cut at that tile's edge; every shape of that kind shows it, turned with it (the picture is per kind). With `&flow` (or `window.FIXED_FLOW`, tested per stroke: `fixedFlow()`) the stroke also paints each other tile it passes (`FIXED.copiesIn`). A moved or scaled stroke (`recordsFor` 08e, `moveArt` 08b) keeps to the tile its first place lies on, unless flow. Fill, Stamp, Shapes, Pick, Select, Eraser, layers, Undo, PNG and SVG exports were tried by real mouse (check part `exact shapes prototype`).
- **Saving is off** while the switch is on: `keepLocal` (16), `galleryAuto`, `galleryFlush` (30) return early, `#save` and `shareLink` say no; check: autosave, My designs, mode copies and the IndexedDB copy are as they were. **Saving would need:** `count:3` accepted by `upgradeSave`/`openProject` (16: the cell count test and the `lookup(...).k!==k` loop at 16 line ~55 must skip fixed kinds), `artRead(art,count)` and the share code/link squeeze (33, 31 `compactDesign`) to allow species 0-2, a `v` (or `kind` field) so older pages say "newer file" instead of "bad", `gridOf('kepler')` always present (not only with the switch), `galleryKey` `tiles3`.
- **Places that still treat three shapes wrongly (found by reading the ~100 uses of `S.count` and `G.ops`; none reached from painting):** 28d line 19 theme preview (colours for one or two tiles); 28h Look window (`lookCvs` has two canvases: only A and B show); 32 export window "colours used" (loops `G.ops`, so the placement shades are missing from the list); 32b print kit and 3D (loop cells/ops; untested); 08f Follow the thread (`G.ops` only: the home placement); 18 line 53 (`G.ops` slides); 11b, 12, 13, 14b, 10, 11 (sculpt, fit, breed: cells and `G.ops`, guarded by `isLocked()`); 13 `untouched`/families (count 2 only). The two kind lists that can offer a locked kind with two tiles (Surprise me 18, Fit my shape 13b) skip `fixed` kinds.
- **Not built (by plan):** one shape placed two ways (the second placement is not a symmetry, so linking paint between them needs one real-number map per pair; record maps may be floats but `artSave` rounds to 3 decimals). Nothing here gets in its way: records and `opsOf` are per kind, a second placement of one shape would be a second kind with its own polygon.
- Speed numbers and the checks: see the report in `reviews/16-exact-shapes-prototype-plan.md` (end) and `python tests/check.py exact` (part `exact shapes prototype`). Pictures: `reviews/shots/exact-*.png`.

### Phase 16 step 2b: paint modes on exact shapes (2026-12-19, hidden prototype, pushed; plan `reviews/16-paint-modes-plan.md`)
- **One species per placement**: `?fixed=kepler` now has 6 species: 0 the 12-gon, 1 and 2 the hexagon (placed by I and the half turn), 3, 4, 5 the square (I, R60, R120). The only symmetry map is I (whole shifts, `G.ops=[I]`). `opsOf`, `opsFor` and `boxUnder` are gone. `G.kinds[s]={shape,op,j}` gives colours (`COLS[shape][j]`), names and twins. `picAt(s,id)=s+6*(id-1)`. `fresh(...,'kepler',6)`.
- **A mode is only a rule for which records a stroke writes**, kept in `FIXED` (02d): `recordsOf(copy,mode)`, `reach(a,box)` (used by `strokeReach`), `recordsFor(g,boxes)` (used by `recordsFor` in 08e and `moveArt` in 08b) and `markRecs(s,g)` (Fill and gradients). A twin on another placement i of the same shape: `T'=op_i . inv(op_s) . T`.
  - `i` Inside (default): the copy the stroke starts on, plus twins on every placement of its shape.
  - `f` Flow: the same twins for every copy the stroke passes.
  - `m` Matching: one record per copy passed, `T=inv(t)` as everywhere else.
  - `s` Spin: for each copy passed and each sixth turn R about the 12-gon, the copy R lands on, `T'=inv(t').R`. Writes the most records (about 6 times Matching, more near edges).
  - Records are de-duplicated by (s,T). `op` is a whole-number map today, but nothing in `recordsOf` needs that.
- **The mode belongs to the stroke**: recipe field `pm` ('f','m','s'; Inside has none), written by `withLook`/`stampAt` through `modeTag`, read strictly by `artRead`. Moving, resizing, undoing or copying keep the stroke's own mode; switching changes new strokes only. Eraser and Fill follow the mode in hand.
- **The control**: `#modeSeg` (four buttons `[data-pmode]`) on the paint bar, shown only when `G.fixed`; `setPaintMode(m)` (17b) keeps the choice in localStorage `monotile-paintmode` ('f'|'m'|'s', absent = Inside) and says what the mode does. Tooltips in 20; Find anything has four commands `pmodei..pmodes`, only registered with the switch (35), with no keys. The `&flow` URL switch is gone. Still no saving.
- Checks: part "exact shapes" (30 checks): per-mode record sets and pixels, Spin's sixth-turn sameness, moved stroke keeps mode, Undo takes all twins, Speckle/Vine/gradient per mode, the switch itself.

### Phase 16 step 2c: Clock faces (Kepler's 4.6.12) as a real kind of repeat (2026-12-19, built, pushed; plan `reviews/16-kepler-finish-plan.md`)
- **Always on**: key `x4612` (the old `?fixed=kepler`, `FIXED_ON`, `41-fixed-start.js` are gone). `FIXED` is in `GRIDS` for good (`isFixedSym(sym)`); Surprise me, Fit my shape, breeding and every seeded check skip it (`GRIDS.filter(g=>g.name!=='fixed')`), so no fingerprint moved. Names: nickname Clock faces, "12-gon, hex, square" (the longer "12-gons, hexagons, squares" wrapped to three lines on a phone card), `p6m`, orbifold `*632`, "corners 4.6.12" and Kepler 1619 in the tooltip (`extra`, the 7th `names` entry; search words in `was`).
- **Card and tab**: Unsculptables tab, group "Exact shapes" (`REP_GROUPS`, `REP_TABS.fixed`); picture from `tools/make_repeats.py --only x4612` (merges only that key, the others stay byte for byte). `.exactOff` hides Detail, Corner angle and Stretch while `G.fixed` (`syncControls`, 28). `symChange(v,count)` (17) is the one door between kinds; `slots[count+sym]` keeps one design per count and kind in memory (6 = exact), `cameFrom` says where One tile / Two tiles lead back to. `sizeFor` clamps its index (one size only).
- **Saving**: same wrapper, no new version. `openProject` checks for an exact kind: tile count 6, `s=[0..5]`, all `h` identity. `artRead(o,count)`: tile numbers below `count`; `pm` only when `count>2` and one of f/m/s; `x:1` marks an orbit representative (only when `count>2`, expansion capped at 400000 records). `artSave(art,true)` (exact designs) keeps one record per orbit when each stroke's records are contiguous and whole, and opening rebuilds the twins with `FIXED.recordsOf({s,t:inv(T)},pm||'i')`, so Spin's file is the size of Matching's (300 strokes: Inside 77k, Flow 111k, Matching 111k, Spin 111k characters; before the trick Spin was 308k). My designs key `tiles6`. Share links and codes: `openShared` accepts 6 tiles. Old page (live `origin/main` before this step): a file gives "could not be opened", a link opens a blank p1, an autosave is ignored and left in place until the old page autosaves again (no clear "newer version" message, because no new version number was used).
- **Windows and panels**: tile exports and the print kit use one tile per SHAPE (`exportKinds()` in 15; the Include list offers 12-gon / hexagon / square); the kit message counts 12-gons, hexagons and squares. The theme swatch shows three colours (12-gon, hexagon, square). Look shows the 12-gon alone (an eye or line is an ordinary stroke). Layers and Objects count strokes (`g`), not records. One tile view shows the six shapes of one repeat. Follow the thread (`threadAt`) and Take apart say they are not made for exact patterns (switched off). Copy and paste keep the mode; the other-tab clipboard is read with `artRead(...,G.fixed?6:1)`.
- Checks: part "exact shapes" (43): saving in every mode, damaged files refused, autosave, My designs, link, the live page refuses, panels, painting tools (eraser, gradient, pattern brush, stamp, neon, copy and paste of two objects) in all four modes.

### Phase 16 step 3: seven more exact tilings (2026-12-19, built, pushed; plan `reviews/16-more-tilings-plan.md`)
- **Eight kinds in the Unsculptables tab, group "Exact shapes"**: `x4612` Clock faces (P 48, 6 shapes), `x31212` Poker chips (P 48, 3), `x3464` Picture frames (48, 6), `x33336` Windswept (42, 9), `x33434` Seesaw (48, 90 degree lattice, 6), `xcairo` Cairo paving (48, 4 pentagons, dual of 3.3.4.3.4), `xfloret` Daisies (42, 6 pentagons, dual of 3.3.3.3.6), `xkites` Hex stars (48, 6 kites, dual of 3.4.6.4). Species count `FIXED.countOf(sym)`, repeat size `FIXED.pOf(sym)` (every place that used 6 or 48 asks these; `S.count`/`S.N` come from `fresh`). Corners are real numbers (drawn only), whole-number lattice maps for the stand-ins.
- **`02d-grid-fixed.js` is data-driven**: `KINDS[sym]={P,ang,turn,n,make(P)}` with `make` returning shapes, places (op, polygon), `shade` rule and `words` (the shape names for exports). The seven new ones come from `DEF` plus `sketchKind` (build by listing the tiles round a vertex; duals by taking centroids). `build(sym)` is memoised and holds polys, kinds (`{shape,op,j,c,cl}`), twins, turns (6 for 60 degree kinds, 4 for the square one), buckets. `cur()` is the kind of the open design, `x4612` when none; code that reads a FILE for another kind passes the sym (`artRead(o,count,sym)`, `FIXED.recordsOf(o,md,sym)`, `FIXED.ownerAt(x,y,info)`), otherwise twins are made with the wrong kind's rule.
- **Colours**: `COLS[shape][c]` has eight shades. Kepler keeps `c=j`. Others: greedy, a place gets the first shade not used by a touching place (two copies touch when they share two corners) of the same shape. A shape that touches its own translates (Poker chips' 12-gons) gets `k.cl=[a,b,k,shades]`: the copy at repeat (m,n) takes `shades[(a m+b n) mod k]` (three shades). `info.selfTouch` is true only if no such class exists. Also used by `tileFill` (07) and `make_repeats.py`.
- **Small fixes done first** (own commit with step 2): the sculpt tool makes way for the last paint tool on a locked kind and comes back after, a capital C in the card note, the Look window shows one canvas per shape (class `multi`, not `two`).
- **Pictures**: `tools/make_repeats.py --only x31212,x3464,x33336,x33434,xcairo,xfloret,xkites` (the mark drawn once with `<defs>`/`<use>`); each 4-11 KB.
- **Checks**: three new parts, "exact shapes, all eight: geometry, colours and the library cards", "...every paint mode by real mouse and by pixels", "...files, share link, autosave, the small fixes and the Look window". The old card-list, tab and Look checks were extended; the sculpt bar check now expects the paint tool on a locked tile.
- **Weak**: at 320 px wide two plain names wrap to three lines; Daisies, Hex stars and Cairo paving use one colour family with up to six shades.
- **Speed and size (2026-12-19, headless, 989 x 900)**: 300 small strokes, then a 40-move drag: frame p95 / max in ms: Clock faces Matching 3.3/10.7, Spin 3.9/11.1; Poker chips Spin 4.3/10.2; Windswept (9 tiles, 8,424 records) Spin 8.4/11.0, Matching 5.1/9.1; Daisies Spin 6.1/9.8; all under the 16 ms target. A saved design of 300 strokes is 38-59k characters and the same in Matching and Spin (one record per orbit). Page 2,022,860 to 2,095,824 characters (+73 KB: seven pictures of 4-11 KB each, the kinds' data and checks). Pictures of every kind in every mode: `reviews/shots/exact-modes-<key>.png`.

### Phase 12 version A: photos in tiles (2026-12-19, built, pushed 2026-12-20; plan `reviews/12-photos-plan.md`)
- **`08k-photos.js`** holds everything: `PICS` (a global Map id -> {url, w, h, bmp, state}; ids are `p` + 12 hex of a fingerprint of the data URL, so the same picture is the same id everywhere, and Undo, copy and paste and the other mode share it), `picInfo` (reads a PNG/JPEG/WebP header: size and kind, no decoding), `picPut`, `picBitmap`/`picDecode` (decoded when first drawn; never while drawing), `picsRead`/`picKeptRead`/`photosCheck` (strict reading of a file), `photoDraw`/`photoSample` (draw and hit test), `photoCover`/`photoRecipe`/`photoPlace` (cover the tile's box, centred), `photoPrepare`/`photoImport` (the import), `photoFill`, `picFields` (what `project(pm)` adds), `picKeep`/`picStoreLoad` (the kept pictures), `picsPending` (exports wait).
- **Recipe** `{k:'photo', id, o:[x,y], F:[a,b,c,d]}` plus `ly nm hd gi op`; `drawRec` (08b) calls `photoDraw` with the unit square -1..1 as the picture; `svgRec` (08c) writes one `<image href>` (the data address is checked against `PIC_URL` again at writing); `moveParts` scales it like a stamp; `affineRecipe` keeps it unskewed (`simOf`); `isOwn(g)` (08b): a photo has one record on its own tile like a Look mark (`own`), except on exact shapes, where `FIXED.recordsFor` gives the tile plus twins (Inside rule). `artRead` allows no colour, `pm`, `own` or the stroke fields.
- **`project(pm)`** (16): nothing = whole design with `design.pics` (files, My designs, the clipboard); `'light'` = `design.picKept` ids (autosaves, `monotile-modeN`, gallery signatures); `'none'` = photo records left out (links). `wrapSave` writes v5 only when `pics`/`picKept` exist; `SAVE_V=5` is the newest read. `openProject` reads `pics` strictly (error `'pics'` says "That file has a picture this page cannot use...") or `picKept` softly (a missing photo is taken out with a message).
- **Autosave** (`autosave` 16, `setMode` 19) writes the light design with `keepLocal`, then `picKeep(item, ids)`; `gallerySig` counts pictures by id.
- **UI**: `#photoBtn` in `#stampSeg`, `#photoLib` in the Stamps of the Brushes pop-up and the phones' Brush sheet; hidden `#photoIn`; a picture file dropped on the page (17f); commands `photo` and `photoFill` (35; no key, they also show in Find anything); tooltip `PHOTO_TIP`; icon `i-photo` (`mockups/icon-set.js`, `USE` in `tools/make_icons.js`). Export window: kit and 3D notes (32), `xGo` waits for pictures (`picsPending`).
- **Checks** (all `# ----- photos ...` parts in `tests/check.py`, helpers `PH_*`, `ph_fresh`): recipe and drawing on eight kinds by canvas pixels, two tiles (no spill), exact shapes (Inside rule, three kinds, three paint modes), import (EXIF test JPEG with a place text and a turn tag), limits, button/drop/Select, files, strict reading (13 bad files), autosave, My designs, copy and paste, share link, exports, the rest of the program. Bench rows `push 3 photos` and `paint 3 photos`: `BENCH_ONLY=photos python tests/bench.py`.
- **Numbers** (headless, 989 x 900, one computer): drag frame p95 with three photos (each from a 480 x 360 picture kept at 1024 wide): 64 p1 push 7.4 ms, 72 p6 push 10.9, paint 1.7 / 2.8 / 6.6 (p6m) / 5.6 (Windswept); release after a push 3.7 / 1.7 ms; the autosave tick stays under 1 ms with photos (0.88 vs 0.81); a 12 MP JPEG is in place in 0.18 s (95 ms of that is the import), a 48 MP one in 0.28 s.
- **Follow-up round (2026-12-20)**: (1) `picKeep` is safe with two tabs: it reads `monotile-picuse` fresh each call, checks by a text search that the store holds every id it names, and only then (or when a write is due) parses the big `monotile-pics`, carrying over pictures this tab does not have in `PICS`. A tick with nothing to write costs well under 1 ms. (2) **`fill:1`** in a photo recipe ("covers its tile"; `artRead` allows only 1; set by `photoRecipe`, so by placing and Fill the tile). Select's move/turn/size (`08e`, the `selApplyMap` call near the end of `selApply`) deletes it. `photoRefill()` (08k) is called by `refresh()` (06), which every shape change ends with: for each flagged photo it asks whether the tile box (`tileBoxB`) still lies inside the frame (tolerance 0.4 %); if not it re-covers (`photoRefit`, the same code as Fill the tile) keeping the picture's proportions, layer, name, opacity. It sets `cache=null` first (outlines may be stale; `outlinesNow` keeps the same list while nothing changed, so this is cheap). Because Undo returns the state from before the change, this is the same Undo step; a picked photo stays picked (`sel` is re-pointed). Exact shapes never change shape, so they are skipped. Angle and Stretch are view settings, not Undo steps: their `change` events call `refresh()` so the photo covers again quietly. During a push drag the ready picture is bent and the photo itself is re-covered on release (live re-covering would cost speed). (3) Ways in: `#photoBar` on the paint bar while Stamp is in hand (shown by `syncPopBtns`, 28d; the folded bar hides `#stampSeg`), `#photoExp` in Explore, `#photoLib` in the Brushes pop-up (two taps on a phone: Brush, Photo). Not put in the New window: it starts designs, a photo goes into an existing tile. (4) Hairlines between tiles with a solid photo are 1 px seams (about half bare tile colour on some pixels, found on p4 at 45 %): the pictures of each tile are added with `lighter` into one repeat canvas (`repeatArt`, 07) and the two clipped edges do not add up to a whole pixel there. Making the photo 2 % bigger did nothing (tried, undone). A real fix would widen the clip or fill the seams for photo layers only; not cheap or safe for the Inside rule and paint, so left.

## Phases 18a and 18b: the Spiral view (2026-12-20, pushed; plans `reviews/18a-spiral-prototype-plan.md` and `reviews/18b-spiral-finish-plan.md`, background `reviews/18-explore.md`)
The design, `S`, Undo, saving and exports know nothing about it. Only `draw()` (07), `screen()`/`toGrid()` (05) and the pointer code (17) do; with the view off every path is as before (one `if(spiralOn())` each).
- **File `07b-spiral.js`** (function declarations, as 05 and 07 call them early). State `spiral={on,kind:'one'|'two'|'rings',m,n,wm,wn,...}`, never saved. A screen point q (centre of the canvas plus pan, in units of R*zoom/32, R = half the shorter side) goes to w = log q = (a, b); flat = (a + ib) * k with k = (Vy, -Vx) / 2 pi, V = m whole repeats along the first side and n along the second (through `basis(0)`); lattice = inverse basis, plus the middle of the tile (N/2). One turn is exactly V. Two centres: w = log((q + c) / (q - c)), c = 0.47. The Turn slider adds to b (turns the spiral about its centre); Fit resets as it does.
- **Good V** (`spTable`, cached per design, colour set and tile count): it asks `colour()` itself. A table of every op's colour for translations -12..23 whole repeats; V = (m, n) is good when the colours come back after it (`good(m,n)`), and (PW, PH) are the smallest whole-repeat periods of the colours (the atlas size). `spiral.cache.lists[kind]` holds the good (m, n): rings n = 0; the others both non-zero, m 1..12, n -12..12. `spSnap` moves a wished (m, n) to the nearest good one, `spFix` keeps (m, n) good when the design changes, `spStep` is the Arms/Twist steppers (good values only).
- **`toGrid`** (`spiralToGrid`): the plain value; while a drag is on it adds the whole number of V that lands nearest the last point it gave (`drag.sp`, first `drag.from`), so a stroke once round the centre is one piece. **`screen()`** (`spiralScreen`): the flat map (a,b,c,d,e,f,s) that matches the spiral to first order at the press (`drag.spAt`, set in `cv.onpointerdown`), else `hover`, else a point at 0.6 R, so P(screen, toGrid(p)) = p there (worst error 5e-13 px in the checks). Everything that measures with `screen()` (brush ring, push reach, `brushPx`, `drag.M`, hold to straighten) works unchanged. **Code that needs the plain flat view must use `flatScreen()`** (My designs thumbnails do; the atlas builds its own map).
- **Drawing** (`spiralScene`, called by `draw`): `spiralAtlas` draws one colour period (PW x PH repeats) flat with the ordinary `render()` into a canvas, in lattice coordinates (so edges wrap), slot 'screen' so the quick stroke pictures are used, guides as set, at up to 2048 a side from what the view needs (`spNeed`: sharpest cell size on a grid of screen points; kept while within about 0.9x to 3x of it). It is redrawn only when the scene's own key changed (`sceneStateKey`, 07, the old scene key without the view). WebGL2 (`spiralGL`, its own canvas) gets it as a repeating mipmapped texture (anisotropic if present) and `SP_FS` does the map per pixel in highp with `textureGrad` and gradients worked out from the formula (dw/dq), so the ray where b jumps has no seam and near a centre it fades to the average colour. The result is copied onto the normal canvas (`drawImage`), then the pointer overlays are drawn. `sceneKeyNow` uses `spiralKey()` (no pointer) so pointing frames copy the scene back. No WebGL2 or a lost context: `spiralOff()` and a plain-words note.
- **No graphics card** (renderer name has SwiftShader, llvmpipe or software; the headless checks are like that): the shader is drawn at half size and enlarged, and during a drag the atlas is 1024 a side (a full one follows on release). Measured on this computer (headless SwiftShader, 1600 x 1000): one spiral frame about 50 ms at full size, 19 ms at half size.
- **Controls**: `Spiral` in the `#viewMode` strip (hidden under 800 px, as it is), Find anything ("Spiral view", no key), the bar `#spBar` (One centre / Two centres / Rings, Arms, Twist, Flat view; wraps in two rows at 390 px). `setView`/`viewSync` (17) keep three states. Turning it on: One tile and Metamorphosis go off, Select/Curves/Follow the thread in hand change to Push (pencil), lasso off, pan reset. One tile, Metamorphosis, Curves, Select and Follow the thread turn it off (`spiralNeedsFlat` says so). Not on the never-repeating tab (`spiralOn()` is false there; the button is `tiles-only`).
- **Left out while on** (`spv` in `draw`): the A/B letters and the lasso fit. Follow the thread, One tile and Metamorphosis go back to flat (`spiralNeedsFlat`, `SP_FLAT_NEEDED`). Everything else is below (18b).
- **How it feels** (from the pictures `reviews/shots/spiral-*.png`, and the numbers): a stroke is in the design, so it repeats in every copy: a ring drawn once round the middle shows as a family of rings. A stroke's width is a fixed size in the design, so on screen it grows with the radius. Near the middle one pixel of pointer is many cells, so brush and push are coarse there (use Zoom to bring a ring outwards); halfway it is good; outside the tiles are big and it feels like the flat view.
- **Checks** (all `spiral ...` parts in `tests/check.py`): the map (12 kinds of repeat x 3 views: P(screen, toGrid) = p at 200 points, the ray's two sides differ by exactly V with the same colour); drawing (WebGL pixels at 100 points away from edges equal `colour()` of the owner: 8 kinds x 3 views, worst difference 0); tools with the real mouse (Push, Grow, Carve in each view: change, gap-free, Undo exact; a brush circle once round: one recipe, jump under 10 percent of V, ends exactly V from its start; eraser, line, ellipse, stamp, fill, pick; Select/Curves; One tile/Metamorphosis; the wheel zooms about the pointer; saved text and flat pixels unchanged; the bar fits 390 px). `tests/bench_spiral.py gpu|soft` times real drags and the parts of a frame.
- **Not done / weak (18a, partly overtaken by 18b below)**: no real phone, no other browsers, no real graphics card other than this computer's.

### Phase 18b: finishing the Spiral view (2026-12-20)
- **The way back, windows and true places** (`05`, `07b`): `spiralFrom(x,y)`/`spFromP` (lattice -> screen, the exact inverse of `toGrid` apart from the nearest whole V: errors about 1e-12 px), `spNear(g,ref)` (shift lattice point g by the whole V nearest ref), `spiralWin(c)` (a flat tangent window `M` anchored at lattice point c; fixed during a drag), `spTangent`, `spLine/spPoly/spPath` (bent polylines: a line cut into short pieces), `spViewMid()`/`viewMid()` (where new things go: screen middle, moved off a centre it would land on). `PT(M,x,y)` (05) is the true drawn place (`spiralFrom` when the view is on, else `P`). **The rule for a pointer tool in a bent view**: draw and hit-test with `PT`, do the maths of a drag in a `spiralWin` window with `P`, keep lattice points near their object with `spNear`. Tools in the lattice-unit data (Select box (c,u,v), curves, gradient handles, photos) are view-independent.
- **Select** (`08e`): `selPt/selWin/selBoxFor/selGridAt/selBoxPath`; corners, sides, dots and the lasso keep both window places (maths) and true places (hits, drawing); a pick re-anchors the window at `sel.c`. Copy/paste/duplicate (`08h`), the object list (`08j`, `17i`) and photos (`08k`: placed at `viewMid()`, stays in the Spiral view, picked) go through the same doors. **Curves** (`11c`), **gradient handles** (`17d`, `08b`), **Corners** (`08i`), the **matching edge, mirror marks, inner mirrors** (`11b`: lines bent with `spLine`) and the brush's **ghosts** (`17b` `paintCursor`; `spInstances` finds the copies in the lattice box that holds what is on screen, only on tiles at least `SP_TILE_MIN` = 12 px across; rings grow and shrink with `spCellFn`; each place once) all draw bent. `instancesBox(x0,x1,y0,y1)` (07) is the copy enumerator; `instancesSeen` picks it for marks.
- **Save as a picture** (`spiralPicture(W,H,opts)` in `07b`, window in `32`): its own atlas as fine as the picture needs (`spNeed(P,1)`, capped by `MAX_TEXTURE_SIZE` and 8192; the screen's atlas is untouched, the texture is handed back at the next frame), drawn fresh (`fresh:true`) like `printCanvas`, then the shader in tiles of at most 2048 a side (uniform `uOff`, picture pixel coordinates, so there are no seams; check: 8192 x 640 in tiles of 2048 equals tiles of 1000 exactly). `spPar({cw,ch,f})` gives the view of a picture: same view filled out to its shape about the same middle (as `printCanvas`). Export window: `#xSp` (Spiral / Flat pattern, only with the view on and kind Picture; `xSpiral` kept per design in `monotile-export` as `spiral`), the preview and the quick Download picture follow it; file name `monotile-spiral-WxH.png`; the colouring page, tile, SVG, 3D and kit stay flat with one plain line. No extra smoothing: the shader already filters (mipmaps, analytic gradients), so the picture is as smooth as the screen.
- **Phones**: Menu (`#more [data-cmd=spiral]`) and the View page / pop-up (`#viewSpiral` checkbox, `viewSync`, in `POPS.view`'s take list): two taps. `#spBar` buttons are 44 px (coarse pointer or under 700 px); from 701 to 1100 px it is centred between the toolbar and the edge; from 64 px up on a computer it sits above the view pill. At 801 px and wider `#spOff` (Flat view) is hidden: the view pill's Whole pattern is the way out.
- **Remembered**: `monotile-spiral` {kind,m,n} (device); `tileMeta.spiral` / `meta.spiral` {kind,m,n,on} with the design (`spiralKeep`, `spiralRead` strict, `spiralOpen` after `openProject`; `project()` writes it whenever the view is on; a design opened that says `on` turns the view on, one that does not leaves the view as it is). No Undo, links and the My designs picture unchanged (the picture is `flatScreen()`), no new file version: the page on `main` opens such a file and ignores the note (check).
- **Icons**: `spone`, `sptwo`, `spring` (`mockups/icon-set.js`, `K2`, `tools/make_icons.js` USE). The words "rough" are gone from the command and tooltips. No glide animation (a redraw of the atlas costs more than a frame on some computers, so a glide would not be honest).
- **Checks**: parts `spiral view, Select and photos / photos / Curves and gradient handles / marks over the picture / saving a picture / remembered / phones / finishing touches (phase 18b)`; `SPIRAL_MAP` has the way-back checks. A part must end with the console-errors check using the global `errors` (the last statement of the long middle goes into every part).
- **Numbers** (`tests/bench_spiral.py`, 1600 x 1000, drag frame gap p95 with a graphics card: all 16.7-16.8 ms in flat and spiral for hover, push, brush and the new moving-a-selection run; page work p95 up to 13 ms for Push, 8 for brush/select in the spiral). Without a graphics card (software WebGL) frames are 33 to 80 ms in the spiral, as in 18a.
- **Weak**: near a centre one pixel of pointer is many cells (Select and Curves are coarse there; zoom a ring outwards); Follow the thread, One tile and Metamorphosis are flat only; the A/B letters and the lasso fit are not drawn in the spiral; no real phone, no other browser.

### Phase 18c step 1: the ball (2026-12-20, pushed; plan `reviews/18c-disc-ball-plan.md`)
A fourth kind in the Spiral bar, `ball` (Arms and Twist as One centre). The design, `S`, Undo and the files know nothing about it; only `07b` (the map and the shader), a few pointer lines in `17`, the ring in `17b`, `spOwn` in `16` and the bar button.
- **The map** (`spWBall`, `spBallFrom`, `spMat` in `07b`): q = (pointer - middle) / (R * zoom * 0.92) (`SP_BALL_FIT`, `P.sc`; every use of `R*z` in the spiral code now reads `P.sc`, which is the same number for the other kinds). Inside the ball (X, Y, Z) = (qx, qy, sqrt(1 - q^2)); turned by `O` (3 x 3 from the unit quaternion `spiral.o`, `[w,x,y,z]`, default tilt 0.45 about x = `SP_O0`) to (x, y, z); a = atanh(y), b = atan2(z, x) + Turn slider; then flat = (a + ib) * k exactly as the spiral (same V, good values, atlas). Right = -b, down = +a: not mirrored (check). The way back: y = tanh a, (x, z) = (cos b, sin b) / cosh a, back by O transposed; Z < 0 (far side) gives `[NaN, NaN]` with `.far = true`: canvas calls with NaN draw nothing and a distance to it never passes a hit radius, so far-side marks are neither drawn nor hit; `spLine` cuts a line at the rim (bisection on the lattice segment), `spPath` starts a new piece after a gap.
- **Windows** stay a true turn plus a size (`spW` returns dr, di for the ball too): the turn of the conformal part of the screen map, the size of the ball's surface there, cosh a / (R * zoom * 0.92). So Select, Curves, handles and photos do not slant near the rim, and a push of 30 px reaches the same distance on the surface in every direction. `big` (largest stretch of the full 2 x 2) is only used by the ball's `spNeed`. A pointer outside the ball is held at 0.995 of the radius inside `spW` and `spPoint`.
- **Shader** (`SP_FS`, branch `uBall`): the same maths per pixel with the full 2 x 2 derivative (da/dq, db/dq through the sphere) given to `textureGrad`, a 0.999 clamp so the rim fades to the average colour, one pixel of smooth rim over `uBg` (the paper: white or the night colour), and soft shading from the top left (`uShade`: 0.7 to 1.0 of each colour; `spiral.shade = false` turns it off, the checks do). `spNeed` for the ball is the same wherever it is turned (the surface at |y| 0.9, squash 0.5), so turning never makes a new atlas; `sceneStateKey` no longer counts a Pan drag (`!!drag && kind !== 'pan'`), which also stops a new atlas at every press of a turn.
- **Turning** (`spBallGrab`, `spBallMove`, arcball): a press outside the ball (`spBallOutside`), the Pan tool anywhere and two fingers on a phone (`pinch.ball`, zoom as well) turn it so that the point taken hold of follows the pointer; it never draws and is not in Undo; a press outside never reaches the tools. Fit (`#view`) calls `spBallReset`. `spBallOn()` says ball + Spiral view on. No spinning animation.
- **Ring** (`17b` `paintCursor`): the brush ring is a circle in the tangent window drawn where it lies on the ball (squashes towards the rim); no ring outside the ball. The ghost rings are still plain circles, at the size the window gives (weak, near the rim).
- **Remembered**: `kind:'ball'` plus optional `o` (four numbers, a unit quaternion within 0.01, rounded to 1e-4 by `spOwn`) in `monotile-spiral`, `tileMeta.spiral` and `project().meta.spiral`; `spiralRead` takes a bad `o` as "the usual tilt" and ignores `o` on any other kind. `spiralKeep` is called when a turn ends. No new file version; the page at commit ad4df63 opens such a file flat and ignores the note (check).
- **Controls**: bar button `Ball` (icon `spball`, `mockups/icon-set.js` 'Spiral ball'), tooltip, Find anything words ball, globe, sphere, planet. On a phone the bar is three rows with four kinds and covers the lower part of the ball.
- **Checks**: parts `ball view (phase 18c): the map ...`, `ball view, drawing and turning`, `ball view, tools`; the Select, photos, Curves, gradient, marks and saving parts of 18b also run the ball (spots: middle, halfway, near the rim), `remembered` and `phones` have ball cases. A tool test must not press where a bar covers the canvas (zoom 16 keeps the ball clear of them at 809 x 850).
- **Numbers** (this computer, a game running, so timings are rough): all map checks exact (way back 6e-13 px at 200 points in four turns, derivatives to 3e-7, window size to 1e-15); drag frame gap p95 with a graphics card 16.7 to 16.8 ms in flat, spiral and ball (hover, push, brush, Select), page work p95 up to 13 ms (Select on the ball 17.5 ms for one frame); without a card the ball is as heavy as the spiral (gap p95 33 to 67 ms). One ball frame with a card: shader 0.3 ms, atlas 21 ms, upload 10 ms.
- **Weak**: ghost rings and the matching-edge marks are not squashed with the rim as the ring is; a selection handle on the far side cannot be reached until the ball is turned; the phone bar covers the ball; shading is one fixed light, no spin; the disc (step 2) is not started.

### Phase 18c step 2: the Circle Limit disc (2026-12-20, pushed; plan `reviews/18c-disc-ball-plan.md`)
A fifth kind, `disc` (file `07a-disc.js`, sorts before `07b` because `SP_FS` uses its GLSL strings). Everything outside the disc branches is as before. Bar: icon `spdisc`, Size (`#spSize`) and Style (`#spStyle`, "Many meet" / "Even") on a second row.
- **The map**: the disc is cut by mirrors into copies of one triangle (angles pi/p at the middle A, pi/q at B, pi/r at C). `spdFold` rotates and mirrors into the wedge 0..pi/p and inverts in the circle through B and C (at most 64 rounds, an orthogonal 2x2 plus a shift is tracked alongside). Then `F(z) = z^m * sum c_n z^(p n)` (real c_n, `SPD_CO`, solved by exact rational least squares; worst error on BC 4e-15 to 2e-11) turns the triangle into the flat triangle (A=0, B=1, C=1+i tan(pi/pf)); the flat plane is then the ideal lattice (square side 2, or triangular side 2) and `L = J0 + Cc X`. Table: square style 1 (8,2,4; pf 4), style 2 (4,4,4; pf 4), six-sided style 1 (12,2,3; pf 6), style 2 (6,4,3; pf 6). Angles are kept (the stretch is the cell's own), the map is never mirrored, and style 2 is upright at the middle.
- **Cell and sizes** (`spdCells`, `spdSizes`): whole-repeat pairs (a,b),(c,d), |.| <= 4, not mirrored, D = |ad-bc| repeats a cell; the kind (square or six-sided) with the least stretch wins. Exact designs (stretch <= 1.02 at D <= 6) get only exact sizes; others D >= the first good size, D <= 16, at most 8. Stretch of each ready design: Fish 1.035 (D 8, three sizes), Waves 1.006, every other one 1.000 (Cats and Leaves hex D 1, 8 sizes). The junction `J0` is the lattice point in the first repeat where the most different tiles meet (cached; stays during a drag).
- **View** `spiral.dv = {A (SU(1,1) Moebius), Hm, Ht (the flat map the pan carries), anchor}`. Pan is a Moebius move (`spdGrab`/`spdMove`); `spdRebase` folds `A(0)` back when it reaches 0.4 so the numbers stay small (a 24-drag run keeps |A(0)| 0.2-0.65 and the flat shift small). Zoom is plain size about the middle. A press outside the disc, the Pan tool and two fingers move the space.
- **Way back** (`spdFrom`): Newton steps in pixel space along the straight lattice line from the reference's lattice point to the whole-repeat copy of the target nearest it, then a polish; `.far` if it fails or lands outside the rim. The reference is `spdRefTmp`, else `drag.spAt` (set at pointer down), else the anchor, else the middle. `07-drawing.js` sets `spdRefTmp=spdHoverRef()` for every mark drawn after the scene (matches, mirrors, curves, select box, object marks) and `paintCursor` sets it to the brush spot.
- **Shader**: a disc branch in `SP_FS` (the fold in GLSL, a mat2 Jacobian into `textureGrad`; no convergence gives a huge gradient, so the rim goes to the average colour and fades into the paper).
- **Remembered**: `{kind:'disc', sz (0..15), st (1|2)}` in `monotile-spiral`, `tileMeta.spiral`, `project().meta.spiral`; bad values are ignored (`spiralRead`). Phones: `spFree()` (the space between the top bars and the bar) centres every kind and sizes the ball and the disc; kinds are icon-only at <= 700 px.
- **Checks**: parts `disc view (phase 18c step 2): the map is exact...` (constants to 4e-14, derivatives to 1e-9, angles to 1e-15, no mirrored point in 400, continuity on 12,000 steps, way back to 1e-13, windows, long pan, every ready design in both styles), `disc view, tools` (real mouse at the doubled corner, middle, halfway and 0.8 R: push/grow/carve, brush, erase, line, ellipse, stamp, fill, pick, Undo exact, ring), `disc view, saving`. `tests/bench_spiral.py` has a disc column.
- **Feel** (Fish, zoom 16): a cell is 8.0 px beside the doubled corner (4 percent of the radius), 3.2 px at 0.1 R, 0.6 px at 0.5 R, 0.3 px at 0.8 R. So pointing is exact everywhere but tools only make sense out to about 0.5 R without zooming (zoom is plain size about the middle).
- **Objects on one sheet (follow-up, 2026-12-20)**: an object (a picked stroke or photo, the Curves tile) must lie on ONE sheet of the cut-and-folded map, never a place per point.
  - *Pins*: `spiral.dv.pins=[{u (disc coordinates), L (the object's lattice point)}]`, at most 6, carried by Pan like the anchor (`spdGrab`/`spdMove`). `spdPinOf(P,g)` finds the pin nearest g within 0.9 repeat and gives its screen place `q` and `sh`, the whole repeats between the object's own numbers and what the view shows there. `spdFrom` with a pin goes from `q` straight to the point (`exact`, no choice of copy), so every point of the object is reached by following the straight lattice line (Newton in sub-steps) from one place. When no copy near the reference is reachable it tries the eight others, nearest first. A pin is made or moved by `spdWin`; it is cleared by `spdPinsClear()` on a new pick (`selDown`, `selClear`, paste/duplicate in `08h`, photo place in `08k`, `curveDraw` when the pointer is more than 1.5 tile edges from it). The Curves tile's pin is at the middle of its points (so all of them are within half a repeat).
  - *Draw time*: `07-drawing.js` sets `spdRefTmp=spdHoverRef()` only for marks (matches, mirror marks), so Select, objects, corners and Curves use pins, not the hover. `spdLine` goes on from the last place drawn; `spPath` hands the last place on, so a path of lines (the box) has no jump between sides.
  - *Drag*: `spdTrackStart/Move` (called from `17-interface.js`) keep `drag.spT={at,L,off}`: `spdToGrid` during a drag returns a continuous lift (`spdLift`, repeats unwrapped), and `spdNear` is the identity plus a fixed offset. Hit tests use the real pixel `drag.spAt`; Select's turn uses the screen angle about the box middle and its scale the true screen corners.
  - *Ghosts* (`spdGhostQs`): pass 0 the nearest copy, pass 1 the eight whole-repeat shifts (5 ms budget, never for pass 0); the brush ring is a plain circle when its radius is under 0.1 R. The frame cost of ghosts went from 45-218 ms to 14 ms.
  - *Fit*: `spFree()` also works on a computer: the top is a fixed 176 px (top bars and the tallest options bar) and the bottom is the Spiral bar's top; only the **disc** (and phones) use it (`spPar`: `fr0`, `fr`). The ball on a computer keeps its old geometry (many ball checks hardcode it): the ball is NOT yet fitted between the bars.
  - *Atlas*: `spdNeed` also samples rings at 0.05-0.26 R; the atlas limit is 4096 when idle with a graphics card on the disc (`spdFine`, test switch `spdFineOff`), 2048 otherwise, 1024 during a drag on the disc or with the software renderer. Smudge at the middle, Cats style 1 (radius where one atlas pixel exceeds a screen pixel): 131 px before, 66 px (`spdNeed` alone), 33 px (idle 4096); style 2 none; Fish style 1 26 to 24 px. A rebuild costs 10 to 22 ms (idle only). JS heap about 11 MB; a 4096 atlas is about 64 MB of canvas plus about as much for the texture.
  - *Checks changed because their assumption is wrong for a disc*: the Select box inside-check needs n-2 of 9 at 0.1 R (doubled corner) and is skipped where the box is as big as the tile under it; the photo turn check is skipped when the handle lies outside 0.97 R; the yellow corner of a photo tolerates a blend when the photo is under 25 px across; the way-back offsets scale with `P.sc`; the curves points are taken anywhere inside the window, the press is 4 px inside the tile and the drag is 6 px towards its middle (a pixel is several lattice units out there; a drag must be over 5 px to count), and the end-under-pointer rule is dropped where the tile is under 40 px; the marks check looks for a place where a tile is 75 px across; the box path check allows a jump up to 1.5 times the box when the box covers a doubled corner (open on one sheet), and the box corners read back by `toGrid` must equal the lattice corners to 0.01.
- **Step 2d (2026-12-20, after the owner's real-mouse test at 1300 x 860)**:
  - *Opens fitted*: `spFitSync` (07b, called from `spiralSync` and, for a design opened while the Disc is on, from `spPar`) saves the flat zoom and pan in `spFlat` (keyed on `tileMeta`, so Undo does not trigger it), sets zoom 100% and pan 0 for the Disc, and puts them back when the view or the kind changes. The Ball is NOT yet fitted (many ball checks hardcode the old place; an attempt gave 8 ball failures).
  - *Flat frame* (`08e`, `selDisc`, `selFlat`, `selEq`, `selFrameF`): on the Disc the selection frame is a straight quadrilateral in the tangent window at the object's pinned middle, never under 56 px nor over 60% of the disc (scaled evenly by f). Handles are hit at the frame's pixels; sizing, slanting, turning and corner dots work from `selEq(fr, pixel)`, the window place of the pixel, so f cancels out; `drag.sel.fr={f,cpx,cwin}` is fixed at the press. Move still follows the pattern through `toGrid` and the pin; `selMove` ends with `spdWin(sel.c)` so the pin follows a step at a time. Photos use the same frame. The picked strokes are not lit separately.
  - *Checks*: disc tools now check the frame (uncrossed, 56 px to 60% of the disc, centred), a 60 px drag from its middle (size unchanged to 1e-9) and a corner dragged to 1.5 (gives 1.5 within 0.02); Select's "box holds every point" is back to all points on the disc; the old bent-box lattice-corner check is gone because the frame is no longer a lattice box. The test page's side panel covers the right 300 px, so disc tests pan 110 px left after choosing the Disc.
- **Weak**: a soft smudge at the exact middle in style 1 (less than before, see Atlas); an object that covers a doubled corner (a box as big as the tile under it) cannot lie on one sheet, so its box is only held to the corner rule; a photo or box near the rim is smaller than a pixel.

### Phase 18d step 1: strips, Hop and Step (2026-12-20, pushed; plan `reviews/18d-strips-plan.md`; file `02e-grid-strip.js`)
Two kinds of one-way repeat with a free top and bottom (Conway's hop `p111` and step `p1a1`), as an ordinary repeat on the square grid whose rows are 3N apart while the tile is N high. The extra 2N is **air**, N above the tile and N below.
- **Grid** `STRIP` (`GRIDS.push`, so `GRIDS.length` is 6; hidden `#sym` has the two options): `{...SQUARE, strip:true, stretchy:{p111,p1a1}}`. `base()` gives N x 3N cells (x first, then y; index y*N+x); a cell whose centre has y < N is tile, the rest is **AIR** (`01`: `AIR=15`, `AIRO={s:15,t:I}`, room in `tileKey` for s < 16). Hop: W=N, H=3N, ops [I]. Step: W=2N, H=3N, ops [I, [1,0,0,-1,N,N]] (flip, half a step along). Canvas y points down, so the tile is y in [0,N) and "top" is the screen's top.
- **Air in the model**: `owner()` returns the frozen `AIRO` for any air cell, `assign()` of air stores I, `fresh()` forces count 1 and marks the upper half air. Anything that walks cells must skip `s===AIR` (`copiesIn` and `unit` in `moveArt` skip owners that are not `stripShown`; `ownCopy` and the photo put-down fall back to the tile of row 0 over air).
- **Row 0 only**: `stripRow(t)` finds which op a copy is and returns its row, (t[5]-op[5])/H. `stripShown(o)` is true for a tile of row 0. `instancesBox` (07) makes only n=0 copies for strips, `render` sets `viaRep=false`, so the pattern is one row; the neighbours' hidden rows only show as dents in the drawn tile.
- **Rows cut apart (2026-12-20, after the owner's hand test)**: with H=2N the grabs of the hidden rows pushed this row's far edge (a hard push up deformed the bottom). Now a row has its own **window**, y in [-N,2N) (one repeat high, the tile in the middle). Nothing done to row 0 looks outside it: `field` (10) works in the window (`Yo=-N`, wraps y into it, only the row's own grab copies, n=0), `push` takes each base cell at its place inside the window (`stripPlace`, shifted by H for base y >= 2N) and answers AIR for any source outside it (`ownerAtIn`/`ownerIn`, 02e), storing the map for the base cell itself (`comp(inv(lookup(...).g), o.t)`, as `assign` does); Grow/Carve (`paint`) skip cells outside the window and read neighbours with `ownerIn`; Smooth step does the same (`soften`). Plain grids keep the exact code path (`Yo=0`, goldens unchanged).
- **The limit between rows** (the choice made): `stripTouch()` is now only a test of the window's two edge rows (base cells y=2N-1 and y=2N: no tile there), so the tile keeps one cell of air at its top and bottom edge, and no row can touch the next. Push (`pushTo`) goes back to the previous step's shape and says once per drag "The tile stops here: any further and it would touch the next row of the strip." (`stripHit`, `STRIP_SAY`); Grow and Carve add `!stripTouch()` to `fine()`; Smooth step is undone whole with a sentence; `finish()` undoes a push that ends touching.
- **Overlays** (11b, 17b): `tileSides` leaves out sides whose neighbour is air (a free top or bottom has no partner edge); `sideAt`, mirror marks and the paint ghosts answer only while the pointer is over a tile of row 0 (`stripShown`), never over air or a hidden row.
- **Air pockets**: `stripPockets()` follows each air component through the repeat with true (lifted) positions; a component that comes back to a base cell at another position is open air, any other is enclosed. `stripFill()` gives enclosed pockets to the neighbouring tile owner; `tidy()` calls it first when `G.strip`. No tile can have a hole, so one outline of 4 junctions stays true (fresh Hop or Step: one loop of 128 points, 4 junctions).
- **Pointer rules** (`17`): a press whose brush owner is air outside y in [-N,2N), or a tile of another row, says `STRIP_HIDDEN` and does nothing; Fill, Pick and Thread on air say `STRIP_EMPTY` (`paintDown` guard); a stroke started in the air paints only what falls on tiles.
- **View** `stripSync(fromFile)` (from `syncControls`): entering a strip saves {zoom,pan,rot}, sets pan 0, rot 0 and `stripZoom()` (about six tiles across: `100*cw*sqrt(k)/(6*min(cw,ch))`), and turns Curved off; leaving restores them. A strip opened from a file keeps its own saved view.
- **Closed features** (each a plain sentence from `stripNo(what)`: "<what> is not ready for strips yet. A strip has one tile in one row. Push, Grow, Carve, Smooth step, painting and saving all work."): Two tiles (`setMode(2)`), the Curved view (`spiralSet`), Fit my shape (`fitOpen`), Eight characters (`characters`), Take it apart (`apart`), 3D files and the print kit (`stripClosedExport`, in `#xDone`: "...The picture, the tile outline, the colouring page and the project file all work."). **Curves** has its own sentence from `curveTopo` (free top and bottom have no partner edge). Surprise me never draws a strip; One tile view and Look work on a strip; Find anything matches "frieze border band ribbon one way row".
- **Saving**: the usual wrapper; air is `s` value 15, accepted by `openProject` only when the kind is a strip, count 1 and every air map is I (else the file is refused and the design on screen kept); share links write air as the letter `a`. An old page cannot open a strip file (generic "may be damaged" message, as for any unknown kind).
- **Cards**: `REP_GROUPS` has a Strips group after With mirrors (chip Strips, One tile tab only); card pictures come from `tools/make_repeats.py --only p111,p1a1` (row 0 only, zoom 4).
- **Checks**: part `strips (phase 18d)` (81 checks, incl. 6 hard pushes up/down leave the other half exactly in place and hover over air draws only the brush ring: owners, copies never overlap, 20 seeded pushes per kind whole and not touching with no pocket, Undo exact, real-mouse top push moves the outline (Step: the flipped neighbour's bottom too), 4 junctions, the limit says its sentence, Grow/Carve/Smooth/Curves, paint in every copy and none outside the row, Fill/Pick/Select on air, file/link round trip and refused files, every closed feature, Surprise me, downloads, cards). Older loops that would try every kind (seam painting, P9h, Take it apart, Look, Fit) skip strips; `GRIDS.length` expectations became 6; Stretch allows both kinds.
- **Speed** (Cats, N=64, K=4096, `push()`, alternating old/new pages): median 0.6 ms old, 0.7 ms new (noise); `owner` x20000 2.65 ms old, 2.25 ms new. `stripTouch` costs 0.27 / 0.72 / 2.4 ms (Hop N=16/32/64) per call.
- **Weak / not done**: Curves, Two tiles, the Curved view, Fit, characters, Take it apart, 3D and the kit stay closed; real phones and other browsers untried; the Look window, Metamorphosis and One tile view on strips were not specifically exercised; the project-file download button was not driven (the file route was tested through `project()` / `openFile`).

### Phase 18d step 2: the other five strips (2026-12-23; plan `reviews/18d-strips-step2-plan.md`)
All seven Conway friezes now: add `p1m1` Sidle (`*∞∞`), `p112` Spinning hop (`22∞`), `p2mg` Spinning sidle (`2*∞`), `p11m` Jump (`∞*`), `p2mm` Spinning jump (`*22∞`); names and signs checked against the Wikipedia table "Frieze group" (the same Conway names the first two cards used). Maps in `STRIP`.
- **Window**: the grid now carries `G.top`/`G.bot` (was H/3 written in). Hop to Spinning sidle: W x 3N, window [-N,2N). The **jumps** have a mirror at y = N under the tile: W x 4N, window [-N,3N), the row is tile plus image (2N), base cells N x 2N (tile rows, then the air above, y 3N to 4N-1; no air below). `stripTouch` looks at the window's first row, and in a 3N repeat its last row too.
- **Air pockets**: a mirror or half turn can map a shut-in pocket onto itself, so "comes back to a cell at another place" no longer means open. `stripPockets` calls a piece open if it reaches an edge row of the window, or comes back by a map of endless order (slide, flip-slide: `t∘t` is not I). Hop and Step results are bit for bit as before (60 seeded pushes, carves and smooths each, old page against new).
- **Mirrors** need nothing new: `field` counts every copy of the grab, so the mirrored one holds the line; `mirrorOf` covers tidy, Grow, Carve. A notch can still cut down to a mirror from the open air (allowed). `symmetryMarks` draws a mirror line on a strip only as far as the tile reaches along it.
- **View** (changed in the fix pass): the flat view is centred on a lattice point, `stripViewY(one, plain)` in `flatScreen` (05) and `printCanvas` (18): `S.N/2` for every ordinary repeat and in One tile view (same sums as before, pixels unchanged); on a strip `stripMidT` tile heights, null meaning the row's middle (a jump's is y = N). Fit (`stripFit`) sets it to the middle of what is drawn, with pan 0. So zoom, Stretch, turning and One tile need no correction and pan is only the person's dragging (the first build added screen pixels to panX/panY, which went wrong as soon as the view changed). My designs pictures centre on the row's middle.
- **Opening zoom** (`stripZoom`): six tiles across; a jump on a computer (wider than 700 px, taller than 500 px) is opened smaller if needed, so 0.8 of a tile fits above the tile under the bars (19 against 25 at 1300 x 850). `stripAuto` remembers the automatic zoom, so going between a jump and another strip changes it only while untouched.
- **Words**: the limit says "That is as tall as this strip can go for now.", a press off the row "Press on the strip itself."
- **Cards**: `make_repeats.py` centres a jump on its row (`at: "row"`).
- **Speed** (p95 of `push()` on a painted tile, N=32): Hop 1.2 ms (before 1.1), Step 1.4 (1.2), Sidle 1.2, Spinning hop 1.4, Spinning sidle 1.1, the jumps 0.6; Cats 0.5 (0.5).
- **Thin slivers** (measured, fix pass): pushes can leave one-cell slits or ledges. It is how pushing behaves, not strip code: in 200 seeded pushes (50 tiles x 4, grabbed on the outline, 0.15 to 0.7 tile) a push made a new one in Hop 13, Sidle 10, Spinning sidle 9, Spinning jump 2, and on the plain grid `pm` 6, `pmg` 11. Nothing changed.
- **Weak / not done**: Carve can wear a strip tile down to one cell, or cut it loose from a mirror (as in step 1, where it can drift in its window); real phone and other browsers untried; closed features as in step 1.

### Phase 18d, strips with no height limit (2026-12-23; plan `reviews/18d-strips-height-plan.md`)
- After the first try: a push on a strip is capped at one tile sideways and 12 brush radii in all (`push`; other kinds: one tile); `roundest` gives `stripStart()`; the Detail change regrows the new tile to `old.tall` before sampling; Fit in One tile view keeps its own middle (`stripMidOne`), pan is never used for centring.
- **`S.tall` = e** (0 to `STRIP.END` = 8): e tile heights more air above and below. H = (3+2e)N, window [-(1+e)N, (2+e)N); jumps H = (4+2e)N, window [-(1+e)N, (3+e)N). The ops do not depend on e, so row 0's maps are the same at every e. `G.tall`, `G.jump` (use it, not the window's height). At e = 0 everything is as before, base order included (checked against the previous page: 14 seeded pushes and 34 Grow/Carve/Smooth steps per kind give identical states).
- **It is part of the state**: `copy`, `load` (sets the grid up again when it differs), `edited`, Undo, kept tiles per kind, `setup(N,sym,tall)`. Anything that swaps another state into `S` needs one with the same `tall` (the grid is global).
- **`stripRegrown(t,e)`** (02e): a new state with the same tile, outlines, strokes and pixels (checked: no pixel differs); leaves the grid set up for e. Base order of the tile's cells is the same at every e, so loops start at the same points.
- **When**: at a press with a sculpt tool (also Look, and Smooth step) `stripRoom()` leaves one tile height of air beyond the tile (`stripMargin`); `pushTo` and Grow call `stripRaise()` when the tile reaches an edge row and do the same step again (a push is always worked out from the press, so there is no kink); after the drag `stripShrink()` lowers e to the margin, never raising it. Undo keeps `drag.orig`, the state before any air was added. A drag that changes nothing goes back to it. At e = 8 the old rule applies: the last shape that does not touch, and `STRIP_SAY`.
- **Speed**: `push` skips rows no grab reaches (`field().rows`), `stripPockets` and Smooth step walk only the rows near the tile, unchanged maps keep their list. Painted Hop, N = 64, one computer, headless: p95 of `push()` 1.8 / 1.3 / 1.6 / 1.7 / 2.0 ms at e = 0 / 1 / 2 / 4 / 8 (before this step, e = 0: 3.3); whole drag frame p95 7.3 / 6.4 / 6.3 / 6.5 / 7.5 ms (before: 9.4). Regrow once: 3 / 4 / 6 / 8 / 15 ms; Spinning sidle (four tiles wide) up to 42 ms at e = 8, the one noticeable hiccup. Save 0.6 to 4 ms.
- **Files** (16): at e > 0 the design holds `tall`, `own` (runs [first k, length, ...]) and `h` for those cells only, no `s`; `tallRead` is strict. At e = 0 the file is as before. Older pages refuse a tall file (no `s`). Share links (31) do the same. Autosave of a made-up 9.6 heights tile at N = 64: 318 KB, link 2,600 characters.
- **Pictures**: Fit works down to 3% zoom on strips (`#zoom` min, set in `setup`), and in One tile view fits the tall tile itself; the colouring page and My designs pictures put a tall strip in the middle and shrink it if needed (`stripFitPicture`); copies under a box are followed as far down as the strip is high (`reachY`, 08b).
- **Not changed**: one drag still moves at most one tile height (the push's own cap, all kinds). Rings and long pictures (step 3) and Curves stay closed. The checks of the old limit run with `STRIP.END=0`.

### Phase 18d step 3: strips as rings, and long pictures (2026-12-23; plan `reviews/18d-strips-step3-plan.md`)
**Rings** (07b). The **Curved** button bends a strip into one ring: kind `rings`, `V = m` whole repeats along the strip, no twist, so the map is the one already there (nothing new to credit).
- **State**: `spiral.rt` wished tiles round (null: `spAutoTiles`, about 12, more for a tall tile so the hole is at least a quarter of the rim), `spiral.sIn` tops inside (V = -m: a turn, never a mirror image), `spiral.rimT` the height in tile units on the outer circle (`SP_RIM_AT` = 0.88 of the free half height; null = fit, `spRimFit`: set on switching on, Fit, Tiles round, Tops, opening a file, another kind of strip; never during a drag). `spSwap` puts the device's kind, Arms and Twist aside (`spiral.dev`) while the design is a strip, so `spiral.kind` is `rings` everywhere and the device memory is not written.
- **The map**: `P.midY` (not `P.mid`) is the lattice height at distance 1; `P.strip`. Steps of Tiles round are the good m with 3 to 48 tiles (m*W/N); `spTable` looks at row 0 only on a strip (PH = 1).
- **One row only**: the atlas holds the row cut down to where the tile is (`spRowSpan`, `stripSpan` plus air, in quarter tiles; the window is mostly air when tall), the shader (`uStrip`) paints plain background outside it, and `spUnder` puts the background under the atlas (see-through pixels would darken the edges in the mipmaps). Other kinds: the same pictures, pixel for pixel (15 views, screen and saved, compared with the page before).
- **Sharpness**: atlas pixels per cell / needed at the rim, one screen pixel per unit, painted Hop N = 32: tall 0: 5.7 / 4.6; 2: 5.7 / 4.0; 8: 1.4 / 1.4. The cap (2048 a side) is about 4.7 at tall 8.
- **Speed** (p95 of a whole drag frame, painted, RTX 4070): stroke 8 to 12 ms, push 12 to 15 ms; without a graphics card 23 and 27 to 38 ms (Rings on a painted p1: 33 and 47).
- **Saving**: `tileMeta.spiral` `{kind:'rings', m, n:0, on, in:1?}`; `spiralRead(o, strip)` takes m up to 48 only for a strip. `spiral.metaSym`: the memory is used only for the kind of strip it was written for. Entering or leaving a strip with the view on goes back to flat (`stripSync`); Fit keeps zoom 100% (`spFitSync`, as for the disc, so the flat zoom comes back).

**After the picky look (same day).** A saved picture of a ring (`spPar(ov)`, `P.saved`, `P.rho`) is not the screen's view filled out as for other kinds: at 100% the whole ring, grown tops too, fills 0.92 of the shorter side; zoom and pan are followed from there. `spiral.chosen` (file: `own:1`) is set by - and +; Fit (`spRingFit`) puts more tiles round a grown tile only when not chosen. New (`spRingFresh`, 17 and 34) and opening a file without a ring start afresh; changing kind of strip keeps the number. The ring's background is the page's own, as on the flat strip (`spBg`; night tiles no longer make it black; saved on white). `spSayPlace` puts messages above the Curved bar (all kinds). On a strip the Smooth step tooltip leaves out Curves (28).

**Long pictures** (`32c-long-strip.js`; Share window, **Long strip**, strips only). Made for (washi 15 x ~250 mm, bookmark 40 x ~150, A4 border 20 x ~190, own), height 5 to 300 mm, tiles, see-through or white. Level, Stretch kept; a whole number of colour repeats and of pixels per repeat, so the ends meet; 300 dpi, fewer if a side would pass 16,000 px or 100 million in all; the PNG gets a `pHYs` chunk (`pngSized`). Kept per design with the other export settings (`ls`).

### I15 step 1: the Text tool (2026-12-22; plan `reviews/I15-text-tool-plan.md`; file `08l-text.js`)
- **Recipe** `{k:'text', c, x, o, F, tw, ff, b?, i?, al?, lh?, op?, fx?, fs?, fc?, ly?, nm?, hd?, gi?}`: `x` the words (200 characters, 12 lines,
  `textClean`), `o`/`F` the box like a photo's, `tw` the box width in ems, `ff` a key of `FONTS` (system fonts only, nothing downloaded),
  `al` `l`/`r`, `lh` line spacing 0.5 to 2.5. The box holds the real ink (each line's measured ascent and descent, at least those of
  `TEXT_REF`), and words are always fitted to it both ways (`textLay`, cached at 100 px; `textPaint`), so a computer with another
  font draws them the same size and place; the height in ems is not stored (`textEm` measures it). Never slanted (`affineRecipe` takes the turn and size only). `textRead` is the strict reader;
  `TEXT_KEYS` lists every allowed field.
- A design with text saves as **version 6** (`wrapSave`, 16); without text it is 5 or 4 as before. An older page refuses a version 6 file;
  its paste-from-another-tab passes over the words.
- Hooks: 08b (draw, hit test: anywhere in the box for Select, only on a letter for the colour pick; `fxBand`), 08c (`textSvg`: one `<text>`
  per line with `textLength`), 08e (double press, Edit text `#selText`), 08j (name "Text: ..."), 32 (note on the shape-only exports).
- **The window** `#textWin` (non-modal `<dialog>`, so keys wait by the usual `dialog[open]` guards; in `MOVERS`): colour button, font,
  `#textSeg`, sliders and the Effect box borrowed from the paint bar with `popLend` and returned on close (`body.texting` hides the
  buttons that would borrow the Effect box, and the phone's edge sliders). One session = one Undo step (`textDone(keep)` calls
  `remember` once); Esc or no words puts everything back. A capture-phase `pointerdown`: on the words or their box (any copy) drags
  them (`textUnder`, `spNear` in the curved view); on the window, the bars, their pop-ups and colours does nothing; elsewhere keeps.
  A layer change meanwhile goes through `textSettle`/`textRebase` (the words so far become their own Undo step). Colour chosen
  anywhere goes to the words (`textTakesInk`). `touchend` on the canvas is cancelled while it is open, or the tap that opened it
  presses through to the window and takes the keyboard. On a computer it stays clear of the curved view's bar (`textClear`).
- **Text tool on existing words** opens them (`textTap`). **Size**: new words are sized so "Your words" sits in the tile under the tap,
  until a size has been chosen; **Fit tile** (`textFitTile`, `textTileBox`) fits the box inside the tile, turned as it is.
- **Settings**: new words start with those last used on any words (`textPrefs`, localStorage `monotile-text`; colour is the ink).
  While Text is in hand, size, opacity and effect are the words' own; `textTool` (from `setPaintTool`) gives the brush's back.
- Words belong to every copy, so a mirrored copy shows mirror writing (the tooltip says so). Not offered for never-repeating tiles.
- Speed (2026-12-22, 989 x 900, five runs, 8 strokes plus 10 texts against 10 stamps): push drag p95 4.2 against 4.1 ms (slides only),
  9.6 against 10.0 ms (quarter turns with mirrors); pan 0.4 ms both.

## Phase 21: how many meet, on the disc (2026-12-30, on a branch; plan and proof `reviews/21-disc-plan.md`; file `07a-disc.js`)
- **The slider** (`#spMeet` in `#spStyle`, `spdMeetBar`, `spdSetMeet`) takes the place of Many meet / Even. `spdSteps` lists the steps a design allows: p times round the corner, pf (4 or 6) to 3 pf, kept only if the
  left-over turn p/pf is one of the design's own operations there (`spdTurnOk`). The number shown is the tiles that really meet (`D.meet`: arcs at the place x p/pf), not p: Cats show 3, 6, 9.
- `spiral.dst`: 1 = 2 pf (was Many meet), 2 = pf (was Even), 5 and up = p itself. `spdWant(pf)` turns it into p, the nearest a design allows. Saved as `st` (1 or 2) plus `mt` (p) on the device and in `meta.spiral`; an older page ignores `mt`.
- **The map** for any p: `spdNew` + `spdFit`, z^m times ten fitted numbers, m = p/pf (`t.rn` set). The old four tables keep their own path (`t.rn` 0), number for number. The shader's `uDP` is (p, m, rn).
- **Turned steps** (`D.k` > 1): the raw lattice number (`spdRaw`) jumps by an operation of the pattern along a line out of each corner. A **sheet** is that operation: `spdSheet(P,a,b)` finds the one between two numbers of a place,
  `spdWalk` carries it along a straight pixel line. Way out, way back, pins (`.op`) and drags (`drag.spT.op`) all carry one. A tool that keeps a picked thing's number and also reads the raw pointer in a drag must pass the pointer through `spdHeld` (Select's move does);
  a press that drops the old pick and makes a new one goes through `spdRepick`.
- **Tile colours** on turned steps: `spdInk` gives tiles the turn carries into one another one colour (`spdFamilies`), through `render`'s `opts.tint`; `spdInkAt` is what the picker reads. The design's colours are not touched.
- **The flow** (`spdFlow`, `spdFlowFrom`, `spdFlowAt`, 420 ms): the new disc opens from the middle over a snapshot of the old. Only whole pictures, never a number in between.
- `spdFrom1` follows its path loosely (3% of a step) and polishes the end: the same places to 0.01 px, about 1.8 times faster. Its last argument (`small`) is for the brush's ghosts only.
- Weak: with three times round, the very middle is soft (the picture is stretched without limit there), and tile outlines meet there in a dark smudge.
- A place that is not a number must never reach `spdWalk` (it halves the way for ever and froze the page): `see()` in `spdFrom1` turns it away. The slider keeps its own arrow keys (`onkeydown`), or Select would nudge the picked object.

## Hidden 3D pictures (phase 19b; plan `reviews/19b-hidden-picture-plan.md`; file `32d-hidden-picture.js`)
Share, **Hidden 3D picture** (kind `hidden`, repeating tiles only; strips and never-repeating tiles say why not, `xClosed` in 32). A single-picture stereogram made from the design. Credit: Thimbleby, Inglis and Witten 1994 (comment in the file, Further reading, README); nothing copied from the paper's program.
- **The repeat** (`hpSlides`, `hpRepeat`): every slide of the tiling (G.ops pure slides plus whole G.W, G.H, up to 8 each way) that brings every tile back with its colour (`colour()` asked on a 6 x 6 block; paint goes with the copy). The shortest one at least 1.2 tiles long (tile = square root of one tile's area), and among those within 15% of it the one **nearest to level in the current view**; the view is then turned so it is level (Stretch and the current turn are kept, the Curved view is not used).
- **The strip** (`hpStrip`): one repeat, P pixels wide and twice as fine sideways, drawn by `render`; `wholePixels` makes copies cacheable (`artFresh`), used only when the slide still comes out exactly one strip (5 to 14 times faster). Lines follow the Tile outlines box (the owner's test pictures of 19a had none; a later look measured that they slightly help the depth); line width scales with P/110. Kept in `hpStripKept`.
- **Depth** (`hpShape`, `hpMask`, `hpDepth`): Gentle 10/128 P, Deep 16/128, edge a Gaussian of 6/128 P, 8/128 for words (three box blurs on a coarse grid; with Deep on long words 8 cuts the worst-1% stretch from 2.0 to 1.6 and the letters read back the same). The shape keeps 80% of the height (76% on screen) and 1.2 P clear at each side, 0.65 P on a picture under 7 repeats wide (`hpRoom`).
- **Words** (`hpWord`): one line, or two or three when that makes them bigger by a seventh or more; at spaces, else into near-equal pieces of two letters or more.
- **Linking** (`hpLink`): `cen[x]` = the place in the strip of pixel x's middle; `cen(x) = cen(x - s) + P`, `s = P - d * depth` midway. The first stretch (from `W/2 - P/2`, s0 long) holds the strip once, so nothing jumps in the middle. Each pixel averages the strip over the width it covers (up to 8 px), so nothing is copied twice. Rows without the shape are copied. Speckled: grains of 2/128 P (at least 2 px) added to the strip.
- **Warnings**: plain when under `HP_PLAIN` 0.55 of the strip has a change sideways within 21/128 P (all starters 0.64 or more, a new plain tile 0.36); thin when a word or drawing loses over a quarter when shrunk by 0.175 P and grown again (`hpThinSay`: on an upright phone a word says to turn it).
- **Step 7 of the plan (move the pattern under the shape) was tried and left out**: over 88 pictures the best of 12 places stretched at most 17% less than the usual one, never the quarter asked.
- **Sizes**: This screen (window x device pixels; P = slider 60 to 150 CSS px; `hpSepMax` ends it at a fifth of a phone's width or a quarter of a window, and `hpSet.sep` keeps the wish), A4 and Letter at 300 dpi (P = 295, 25 mm; `pngSized`), square 1080 (P = W/8). The preview is the same picture scaled down.
- **Full screen** (`#hpWin`, a modal dialog; real full screen where the browser has it): one canvas pixel to one screen pixel, Show me on a second canvas, a bar that fades after 3.5 s. The How to look card stays under the dots (`--hpband`). Esc closes the card first; in real full screen the browser takes Esc and only leaves full screen, which with the card up puts the card away and keeps the window, else closes it.
- **In the Share window** this kind has a wider window and preview (CSS `:has` on the kind button). Not in `MOVERS`: it covers the whole screen, so there is nothing to drag it off.
- **Settings** (`hp` in the export settings, `hpRead`): hide, look, word (12), drawing (whole numbers on a 240 x 180 pad), dots. Nothing goes into the design.
- Speed (2026-12-23, this computer): 1920 x 1080 about 0.2 s, A4 0.45 to 0.8 s, longest pause under 0.4 s.
- Checks: part `hidden 3D picture` reads the depth back out of the PNG with `tools/make_magic_eye_test.py`'s `match`.

## Hidden 3D pictures: Your picture (phase 19c; plan `reviews/19c-your-picture-plan.md`; file `32e-hidden-your-picture.js`)
A seventh choice under Hide (`hide:'picture'`): a picture from the person (Choose a picture, or a drop or paste while the window shows this choice: the check is `hpPicHere()`, used by the drop handler in 17f) becomes one solid shape. Read on this computer only. Credit: Otsu 1979 (comment in the file, Further reading, README).
- **Finding** (`hpFind` once per picture, then `hpCut` per step of How much), at 256 points on the longer side. See-through file (over 2% of points under a quarter opaque): the shape is what is not see-through. Exception, `hpBlock` (tried from 0.2% see-through): a plain block (fills 72% or more of its rectangle, no see-through holes: square, rounded square, disc) with a clear second colour inside (2 to 90% of it, mean difference 20 or more, rim 90% background): the shape is inside, by colour, its own rim the background, and `src.core` keeps the see-through part out. Else CIELAB (lightness x 0.7, softened twice), distance to the nearest of up to four rim colours (band 3% of the shorter side; `hpRimColours` drops a colour on under 10% of the rim, or under 30% but mostly on one side and unlike the others: a thing reaching the edge), limit by `hpOtsu` but at least `HPP_LEAST` 7. Background = under the limit AND joined to the rim. **Holes:** a background-coloured place shut inside a part is kept when over `HPP_HOLE` 3% of that part (ring, O, bolt), else filled (eyes). **Outline drawings** (`hpThinWalled`, hole by hole): a hole whose wall (the points within r of it) is under 70% thick is filled by itself, when the part with its holes filled is over half thick; thick = survives shrinking by r = `HPP_LINE` 4.5% of the part's longer side and growing again (round, by distances). By thickness, not hole size, and relative to the part, as the fit in the picture depends on the shape's own box, not on the source pixels. A ring with a 6% wall fills, 10% keeps its hole. **Fill holes** (`p.fill`: null = not chosen, shown on when holes were filled by themselves, `p.auto`; true fills all, see-through ones too; false = as found, nothing by itself) goes to `hpCut` before Swap; a choice stays for that picture until Start again. Then close (5 x 5), 3 x 3 majority, specks under 0.5% dropped. How much: limit x 2^((50 - a)/25); off, with a tooltip saying why, where it changes under 1% of the shape (`hpMoves`).
- **SVG** (`hpSvg`): drawn through an `<img>` from a blob (no script, nothing fetched), longer side written in as 1024; unreadable: "Save it as a PNG first".
- **The shape in hand** (`hpPic`, one for the page, not per design): guess `base` plus brush `strokes` over it, so How much can move after painting. Swap flips `swap` and each stroke's add, so painting is swapped too. Start again keeps what it wiped in `p.before`; Undo with no strokes left brings it back. A new picture with no shape keeps the old one (`HPP_KEPT`). Under 3% or over 90% of the picture, unpainted: `HPP_MAYBE`. `hpPicShape` gives `hpShape` the mask as a canvas, cut to its own box.
- **Kept** (`hpStore`/`hpUnpack`): the final shape only, `monotile-hidden-picture` = "w.h.off.on..." run lengths in base 36, at most 20000 characters (a speckled one is halved until it fits), read strictly; a full storage removes it. After a reload there is no faint picture and How much is off; Start again goes back to the remembered shape.
- **Measured (2026-12-24)** on drawn pictures (`tests/your_pictures.py`): shared / joined area 0.985 to 0.997 for clear ones (tiny 32 x 24: 0.94). Made busy ones (not real photos): 0.97 to 0.99, white cup on off-white cloth 0.83 (its shadow comes with it), a grey cat among grey stones 0 (says it found nothing), a two-toned ball over a two-toned ground 0.94; drawn outlines of a cat, a house with a window and a fish with lines 1, 2 and 4% wide 0.97 to 0.999 (solid). A guess about 10 ms, a step of How much about 5 ms.
- Checks: part `hidden 3D picture, your picture`.

## Phase 22: the paper bauble (2026-12-25, on a branch; plan `reviews/22-bauble-kit-plan.md`, shape and reasons `reviews/22-bauble-research.md`)
Share, **Paper bauble** (kind `bauble`; repeating tiles only, strips say why not in `xClosed`). One page: petals growing from the flat bottom end, teeth on the east side of each, a separate lid, steps, a 100 mm print check.
- **`32f-paper-sheet.js`, the sheet maker**, knows nothing about balls: the solids' paper kit is meant to use it. A page is `{w,h,pic,items}` in mm, y down; item kinds are listed at the top of the file. `psSvg(page)`, `psPdf(pages)` (PDF written
  by hand, picture lossless through `CompressionStream('deflate')`, Helvetica, Latin-1 words only, asks the reader not to scale). `psTooth(edge,depth,blockers,room)`: a glue tooth to the LEFT of the way the edge runs on the page, as deep as fits, null under 2.5 mm.
  Cut and fold lines have a faint white band under them, for dark tiles.
- **`32g-bauble-kit.js`**: `bkSet` (kept per design as `bk`), `bkShape` (pieces about their own middles), `bkLayout` (on the page, `fits`), `bkMost` (biggest ball for the paper: A4 75 mm, Letter 77, A3 108 with 12 petals and medium ends), `bkPlan` (the wished size is kept, the made one is at most that).
- **Which way up**: the lid is the end the top of the flat pattern points to (`g` in `bkMap`), so cats hang the right way up. The Ball view itself may show them the other way: same ball turned end over end, never a mirror image.
- **Repeats round**: the Ball view's own when its kind is the ball, or the design's saved one, else `spSnap('ball',6,2)`. `spiral` is only read.
- **Picture**: `bkAtlas` draws one colour repeat without the graphics card (with halved copies for the shrunk places), `bkPaint` looks every dot of the sheet up in it: 300 dpi, 4 samples only at the edges of pieces. 1 mm of pattern spills over the cut lines and 0.8 mm onto the teeth. Preview 60 dpi.
- **Numbers**: seam edges equal and the same line in space under 1e-6 mm; preview 60 to 80 ms, saving 4 to 5 s on A4 and 8 to 10 on A3 (cloud, no graphics card), PDFs 0.9 to 3 MB. A separate throwaway script folded saved sheets in 3D from their own dots: Cats and Snowflakes ran on over every seam, lid and bottom.
- **Not tested**: real card, a real phone, Safari and Firefox, a PDF reader other than pypdfium2.

## Further reading (I14, 2026-12-20)
`#readWin` in `src/page.html` (plain markup, no data table): "Ideas this app builds on" (only what was really used) and "If you want to know more". Opened by `readOpen()` (35): the menu (`data-menu=read`), the phones' Menu and Find anything (`read`), the note on the Repeat cards (`#repNoteRead`) and the small i in the Curved
bar (`#spInfo`, hidden at 700 px and narrower). In `MOVERS`. README has the same list: change both together (the check part `further reading` compares the links and counts them). Every name, year and link was opened on 2026-12-20; the thesis title is the one on its title page ("Creation of...", the library record says "Creating").
A new idea used in the app gets an entry here (rule in CLAUDE.md).

## Three repairs from the second maths search (2026-12-25, cloud)
Check parts: "the three repairs, ..." (three of them).
**Smooth step with two tiles (11).** The old rule let the bigger tile eat the smaller (up to a third of it in trials). Now, for `S.count===2`, each cell gets `lean` (its best vote from a copy of tile B minus the best from a copy of tile A)
and `softenPair` gives B as many cells from the top of that ranking as it had. `tidy()` can move cells across, so the number asked for is corrected up to 5 times. When a step cuts a narrow neck, tidying would hand over everything beyond it:
`cutNecks` lists the cells taken beside each loose bit, they are held as they were, and the step is tried again (up to 12 rounds). Accepted within 1% of the tile's cells; else the "torn" sentence. Measured, 27 kinds x 4 random starts: size exact in 107, one cell out in 1.
One tile, strips and the fixed shapes: unchanged. Two-tile fingerprints re-recorded on purpose (only labels with two tiles changed). Source: Jacobs, Merkurjev and Esedoglu 2018 (read at the preprint: for two phases a sort does it).
**Share links (31).** `linkPack(o)` takes every list of 8 or more plain numbers out of the JSON, leaves `{"~":1}` and writes it after a 0 byte as whole-number steps (varints; decimals 0 to 6, single or x,y pairs, whichever is shorter). A list that would not come back exactly stays
in the JSON. `linkUnpack` (inside `linkUnsqueeze`, which still returns JSON text) puts them back and refuses bytes that do not fit. No 0 byte = an old link, read as before. Codes for brushes, palettes and gradients (33) are still plain. A page from before this change
says a new link is damaged. The 22 ready painted designs: 82,666 to 49,389 characters, 40% shorter; Easter eggs now fits.
**Blur without canvas `filter` (08b).** Safari has it switched off, so Neon, Metallic and soft edges were drawn plain there (`SOFT_OK`, gone). All blurs go through `blurLay(c,src,box,...px)`: the browser's own where `CAN_FILTER`, else `handBlur` (halve n times, a small bell curve by
`lighter` draws, double back; only `drawImage`). Within 6 of 255 of a true bell curve in Chromium and in WebKitGTK. A new effect that blurs must use `blurLay`, never `c.filter`. (Follow the thread, 08f, still sets `filter`; without it its glow is only a little less soft.)
**Trying a Safari-type browser in the cloud container:** `apt-get install webkit2gtk-driver xvfb`, then WebKitWebDriver with MiniBrowser `--automation`. The same engine family as Safari, not the same drawing library or an iPhone.

## Quicker sums (2026-12-25, cloud; items 2 to 4 of the search for faster methods)
Check part: "quicker sums ...".
**`relax` (09)**, how paint follows a changed tile (Smooth, Roundest, Curves, Fit on a painted tile): stops when a round moves nothing by more than `SETTLED` (1e-4 cell), at most 250 rounds as before; the overshoot factor comes from the number of inside corners
instead of a fixed 1.7 (formula: Mahmoodi Darian 2025; estimating its r from the tile's size is our own step). Most of the saving is the early stop. The factor matters on big tiles: p1 at 64 had not settled to 1e-4 in 250 rounds and now does in about 170.
Cells never change. Old pixel paintings: at most 159 of 589,824 dots differ (58 cases). Strokes: nearly all the same; where a push has squeezed many lines together, a few points of a few strokes land elsewhere (after 4 steps on a busy p6 painting, 8 of 200 strokes
by more than 0.1 cell, the most 1.6 on fp6). A tolerance of 1e-9 gives the same scatter, so it is how touchy `forwardOf` is at folds, not the early stop. 26 fingerprints (`soften`, `roundest`) re-recorded on purpose.
**`fitFind` (13b)** asks `table[GRID.wrap(...)[2]].k` for a cell's number; `lookup` also works out the copy, which the search threw away. The tiles found are the same (23 kinds x 5 seeds).
**`selfCrosses` (11c)** sorts the sides into boxes (chains in typed arrays) and compares only sides sharing one. Same answers.
Measured in the cloud container, middle values, old to new: `relax` 18.4 to 7.3 ms (p1 at 64), 7.8 to 2.3 (p3 at 72); a whole Smooth step on a busy painting 68 to 62 and 102 to 96 ms (the rest is moving the strokes); Fit my shape, all 23 kinds, 1,436 to 1,174 ms;
crossing test 0.28 to 0.03 ms at 300 points, 4.0 to 0.15 at 1,200.
Full checks in the cloud: 2,742 passed, 4 failed. Two are the card names on a phone (they fail without this change too). Two are saved settings or a big autosave read back after a reload: both passed when run again alone, and checks beside them
fail now and then in the same parts without this change.

## Every pen point, and tiles without hairlines (R4a; plan `reviews/R4a-pen-points-and-seams-plan.md`)
**Pen points.** Freehand lines (pencil, eraser, vine, pattern brush), never-repeating doodles (27e) and the brush window's freehand
line and shape take every position in `getCoalescedEvents()` (`movesIn`, 17; MDN, a browser feature, no code used). A move's last
point is always stored; a middle one only when it adds shape (`penKeep`, 08b): more than `PEN_TOL` (1.2 px) off the straight line
(or a pressure width off the straight blend), and `PEN_MIN` (3 px) from kept neighbours. `penSteady` first averages shake out of
points closer than `PEN_AVG` (6 px). The first try kept every point 1.5 px from the last: the hand's shake and the pixel staircase
made lines ripple and pattern brushes break into shards. Now a straight or slow line stores what it did before; the check is in
`# ----- every pen point` (stored length of a shaky straight line within 0.03 of the frame's points alone). `paintMove(g,mid,later)`
gathers a move's points in `drag.move`; `strokeTo` adds each kept one. Rainbow steps once a move; Speckle and shapes once a move.
Measured 2026-12-23 (headless, old and new page alternating; 60 / 240 / 1000 points a second): normal stroke p95 10.9 / 10.6 /
11.5 ms (before 9.9 / 10.1 / 10.0), long scribble 13.2 / 18.1 / 14.8 ms (before 10.4 / 17.0 / 16.0), saved sizes as before
(3.4 and 5.0 KB; these strokes are gentle, so no middle point was needed). A tight fast circle (about 1900 px/s) keeps 36 points for 20.
**No hairlines (job 2).** Merged to main 2026-12-23 (8ba1ff1): `render` (07) adds the tile fills with `lighter`, no line round a
tile; the Old painting is a second pass. Metamorphosis is clean too. With a graphics card faster (busy p6m redraw 10.4 to 6.8 ms),
without one 1 to 2 ms slower (accepted). One joined path per colour was slower still.
**Never-repeating editor: tried, left as it was** (`paintTiles`, 27b, keeps its hairline). `lighter` fills with the background laid
under (`destination-over`) are far cleaner (hat, Penrose, kite, bee: no see-through or bright dots), but without a graphics card a
full redraw at 1600 x 900 is much slower (hat 5 to 10 ms, Penrose 16 to 24, bee 7 to 12 at zoom 26); `lighter` itself is most of it.
Spectre also needs a finer thinned outline there (`lighter(x,0.35/(s*k))` leaves slivers up to 0.35 px), which costs more again.

## Phase 23 step 1: the Solid view (built 2026-12-25, live the same day after the owner's yes; plan `reviews/23-solids-step1-plan.md`, why `reviews/23-solids-plan.md`; file `07c-solid.js`)
A sixth kind in the Curved bar, `solid`: the pattern round a tetrahedron, cube, octahedron, icosahedron or dodecahedron. Looking only at first; step 2 and "freer turning" below replace what this section says of the pointer. The design, `S`, Undo and the flat exports do not know about it.
- **State**: `spiral.so` (`tetra|cube|octa|icosa|dodeca`; the list `SP_SOLIDS` is in 07b, which reads what is remembered before 07c runs), `spiral.st2` (wished number of tiles), turn in `spiral.o` (a start turn per solid, `solidStart`). Everything else is in the object `solid`.
- **Which fit** (`solidTurns`, `solidPlans`): turning points from `G.ops` (with `innerMaps()` for a kaleidoscope), corners only where the turn is a multiple of 2 (tetrahedron), 3 (octahedron), 4 (cube) or 6 (icosahedron, dodecahedron). One entry per number of tiles, least stretch first, exact ones only if there are any, else up to `SOLID_STRETCH` 1.10; 12 (icosahedron, dodecahedron 20) to 240 tiles. Exact shapes and strips: none. `solidAny` prefers a solid that needs no stretch.
- **Unfolding** (`solidUnfold`): lattice places of every face's corners, and for every edge of every face the face across it with the map `T` (a symmetry of the pattern) that takes the pattern beyond the edge onto that face. Faces are listed with `cross(1-0, 2-0)` pointing outward; on a screen with y down that is what keeps the pattern unmirrored.
- **Tiles on the solid** (`solidPlan`): no sampling. The drawn copies (`shapes()`) with area inside a face are clipped to it (`solidClipArea`); a copy that lies on both sides of an edge (`solidCross`) is one tile with its image under `T`. Neighbours from the cells of the central tile (`solidNeighbours`: over a shared cell side, and at corners), then four colours (`solidColours`: the four used evenly, avoiding corner-touching ones where it can). Colours never come from `colour()`.
- **A tile centred on a corner of the solid** is cut down to 2/3, 3/4 and so on, so there can be a few more tiles than the areas say (p6m on the octahedron: 26, not 24). The stepper shows the tiles that are there.
- **Drawing**: one picture per face by `render` with `opts.tint` (the only change to `render`), the scale nudged (`solidSnap`) so one repeat is a whole number of pixels and one repeat picture serves every face (20 faces of Cogwheels 86 to 48 ms, Snowflakes 110 to 56 ms, software rendering). `solidLabel` carries a copy outside the face (the 8 px margin) over the edges; `solid.miss` counts any not found. The pictures are layers of a `TEXTURE_2D_ARRAY` on a WebGL2 canvas of its own (antialias, mipmaps, anisotropy); `solidMesh` (the dodecahedron: ten triangles round each corner of the icosahedron), seen straight from the front, back faces dropped, one light value per face (0.7 to 1). Turning draws no face picture. `solidPicture` for Share and save.
- **Pointer**: a press beside it turns it (`spBallOutside`); wheel and pinch zoom about the middle; Fit gives the start turn. `spiralToGrid`, `spFromP`, `spiralWin`, `screen()` answer per face; `spInstances` is empty.
- **Bar**: `#spSolids` (greyed shapes are `aria-disabled` and a press says why), stepper Tiles, `#spNone` with `#spNoneGo` (opens Repeat) when nothing fits; a design that changes under a solid moves to one that fits, else the Ball with that line (`solidFix` from `spFix`). `solid.none` is also the wish for Solid: when a design that fits arrives, `solidBack` goes to it; picking another kind, or opening a design with a view of its own, forgets it.
- **Remembered**: `{kind:'solid', m, n, o, so, ti}` in the same places as the Ball; unknown `so` refuses the note, a bad `o` or `ti` is left out. No new file version.
- **Checks**: parts `solid view ...`: every kind round every solid (edges by `ownerAt`, tile areas, colours by the drawn copies, misses), sculpted tiles, pixels and turning, kept and saved and bar and phones.
- **Weak**: on a slanted or stretched pattern two tiles touching only at a corner may share a colour; without a graphics card a turn is about 17 ms a frame (the Ball about 31); not tried on a real phone.

## Phase 23 step 2: draw and sculpt on the solid (2026-12-25, not pushed; plan `reviews/23-solids-step2-plan.md`; mostly `07c-solid.js`)
A press **on** the solid uses the tool in hand; beside it, the Pan tool or two fingers turn it (`solidOutside`, through `spBallOutside`). Where step 1 above says "looking only", this replaces it. Design, files and Undo are unchanged.
- **Work**: Push, Grow, Carve, brush, eraser, vine and pattern brushes, spray, line and shapes, Corners, Fill, Pick, Stamp; since 2026-12-30 also Select, Text, Curves, photos, gradient handles, right click and long press (next section). No brush ghosts (`spInstances` is empty).
- **The chart of a drag** (`solid.chart={f,M,last}`, `solidBegin`, `solidChart`): a drag keeps the lattice places of the face pressed. Over an edge with link `{g,T}` the map becomes `M∘inv(T)`; a face that is no neighbour goes by the shortest ways, the one landing nearest the last point. `toGrid` uses it while `drag` is on or Corners are being placed; hovering uses the face's own places.
- **The way back** (`solidFrom`): a straight line from the chart's last point (else the point under the pointer) to the asked point, over the edges. So overlays bend over the faces. Past a corner of the solid the two ways round do not meet (under a full turn of surface), so rings are broken there (`solidRing`).
- **Marks** (`solidOverlay`, from `draw`): matching edge, mirror lines and turn points of the hovered tile, brush and push rings, Corners.
- **Speed**: while a tool is drawing, `solidPlan` keeps the tiles and colours (worked out again on letting go), and only the faces in sight are painted again, a step smaller and without mipmaps (`solidTexture` `only`, `into`). Software graphics, 1280x800, median ms a drag frame: cube 21, tetrahedron 30-46, icosahedron 46-61 (Snowflakes with the brush: icosahedron 61, octahedron 30); before the work of 2026-12-30 (next section).
- **Room**: the settings bars show again. Upright phones make the solid narrower (clear of the side sliders); sideways phones put the bar on one line (scrolls) and the solid under it, about 115 px across.
- **Off the solid** (`solidLift`): a freehand line ends at the edge of the solid and a new one (its own Undo step) starts where the pointer comes back.
- **Colours stay** (`solidKept`, `solidColours(..., kept)`): after a change each tile takes the colour it had, clashing ones let go, a ring at a time, and only those are coloured again. A big push that brings many new tiles together still changes some. The colours so depend on what was done before; a design opened again starts afresh.
- Checks: part `solid view, drawing`.

## Phase 23 step 2, second part: freer turning, the last tools, speed (2026-12-30, not pushed; brief `reviews/threads/solids-tools.md`; `07c-solid.js`)
- **Turning** (`solidGrab`, `solidMove(g,at,tw)`): the solid ROLLS under the pointer, `SOLID_ROLL` 1.5 radians per radius of pointer way, from any place on or beside it; no held point, so nothing to get stuck on at the rim. Step by step from
  the last place. `tw` is the angle of the line between two fingers: twisting them turns the solid about the line of sight. Built from items 1 and 2 of `reviews/23-solids-turning-plan.md`. The Ball still holds the point; no glide after a swipe.
- **Three ways to read a place**, all the same form `{f,M,last,p}`: `solid.chart` (a drag), `solid.pin` (the thing in hand: selection, words being typed, Curves' line, gradient) and `solid.seen` (the last hover place). Any symmetry of the
  pattern gives a valid system, so of several candidates the nearest wins (`solidNear`, `solidNearest`). `solid.org` moves the origin of marks for a moment. A new thing that stays on screen after a drag needs a pin.
- **`solidScreen(at,c)`** is a straight, unslanted window onto the pattern at a place, so a box or words made on a tilted face are not slanted; `.tilt` is the true slanted map (the words as they are typed).
- **Marks over edges**: `solidLine` bends a line over the faces; at a break (round a corner of the solid the two ways do not meet) points are `.far`/`.cut` with NaN, so no `closePath` on a solid.
- **Speed.** Three causes, none of them the drawing itself: (1) `solidTint` worked out the colour number of every copy again on every face and frame (14 to 30 ms): kept in `plan.labels`, which lives as long as the plan; (2) `texSubImage3D` from a
  canvas fetches the picture back from the graphics card (18 to 26 ms): `solidUpload` goes by way of a plain texture and `copyTexSubImage3D`; (3) `getParameter` each frame waits for the card (6 ms): asked once, `g.most`. RTX 4070 SUPER,
  1600x1000, work p95 a drag frame, before / after: icosahedron push 61 / 7, brush 36 / 8, painted push 55 / 10, painted brush 51 / 7, moving a selection 51 / 6; dodecahedron push 88 / 8, brush 89 / 9, painted push 108 / 13. Frames p95 16.8 ms (every screen
  refresh). Without a graphics card still slow: icosahedron 97 to 74 at worst, 71 to 45 for a push. Pictures compared pixel by pixel with the page before: the same.
- **Round a corner of the solid**: `solidTorn(box)` tells whether a box cannot lie on the faces in one piece. Then Select uses the Disc's flat frame (`selDisc`, `selFlat`, `selEq`, 08e) and the words a straight box; `solidOnHandle` lets every
  handle beside the solid be taken. The brush and push rings leave out what is nearer the other way round (`solidRing`: past half of the surface at that corner).
- **`solidLive(p,o)`** (2026-12-30): a remembered place (`seen`, `chart`, `pin`) holds a face number of the plan it was found on. Ask through this gate, or another solid with fewer faces fails on every frame (the tetrahedron stood still after the cube).
- **At the press itself `solid.chart.last` is null**: use `solid.seen` (`solidPin`). Before that a click with Select put the box on some copy near the front. A new thing in hand drops the old pin (`solid.pinOf`; Select clears it by hand).
- **Room**: the Words window goes to the right of a solid (clear of it from 1280 px wide, 30 px over its rim at 1000). `sizeSheet` (17) draws again when a phone's sheet changes height: ball and solid stood in the old room.
- **Weak**: phones are cramped (sideways the solid is about 130 px across, smaller than Select's handles); while words are being typed the first drag beside the solid closes them, the second one turns it.
- Checks: parts `solid view, drawing`, `solid view, kept ...` (rolling, twist, touch, long press) and `solid view, things in hand ...`.

## Phase 23 step 3: the paper solid (2026-12-30, not pushed; plan `reviews/23-solids-step3-plan.md`; file `32h-solid-kit.js`)
Share, **Paper solid** (kind `solidkit`; repeating tiles only; a strip says why not in `xClosed`, a design that only slides in the window). One page: the net, grey tabs, words, a map of the numbers, a 100 mm print check. Sheet, PDF, SVG, teeth, ruler and words are `32f`'s, line breaking `bkWrap` is `32g`'s. **`07c` is only read.**
- **Settings** `skSet` (kept per design as `sk`): `so` '' = the one on screen; a pick holds while the solid on screen is still the one it was made beside (`seen`). `size` 0 = as big as fits (Biggest that fits), else the wished edge in mm: made at the paper's most if that is less, the wish is kept. The slider ends at the most for this paper. `folds` false: only 2.5 mm of dots at both ends of each fold, so none show across the finished solid.
- **`skPlanOf(id)`**: `solidPlan` for any solid; it swaps `spiral.so`, `st2` and `solid.cur` and so on for one call and puts them back. Same solid as in the view: the view's own tiles and colours, so the sheet matches the screen.
- **Net**: `SK_NETS` (`[i, r]`: hangs on face i, over the edge r places clockwise from the one face i hangs by), unfolded by `skNet` with edge length 1. A net that names a face twice would never end the walk round it: try a new one with a limit. `turn` was picked by trying angles (biggest on A4 and Letter).
- **Tabs** (`skTabs`): partners are always an odd number of steps apart round the outline, so every second free edge gives one a pair. Numbered as the sheet zips up. Where the next face is close (36 degrees on the dodecahedron) the tab starts further along its edge.
- **Layout** (`skLayout`, `skRoom`): the net at the top, the rest in the room left, looked up in a summed table of 2 mm squares. Every plain edge must have its number beside it, else the layout does not fit. Finding the most for a paper: 25 to 60 ms, once.
- **Picture** (`skPaint`): one flat picture per face (`skFaces`, as `solidPaintFace` with a wider rim), laid down dot by dot. Beyond a free edge its partner's own picture is unfolded over the edge (`skLay`), 1.5 mm. A dodecahedron face is ten pieces (`solidMesh`); its corners must be on the ball of radius 1 as the mesh has them (the first try had the plain middles: everything about 1 mm off at each edge, found by the colour check). The preview keeps its face pictures (`skKept`), so the size slider only lays them down again.
- **Biggest edges** (mm; A4, Letter, A3): tetrahedron 109, 113, 159; cube 62, 60, 91; octahedron 88, 82, 127; icosahedron 50, 51, 77; dodecahedron 33, 32, 52 (`skMost(id, paper)`).
- **Speed** (this computer, no graphics card): preview 0.1 to 0.9 s once, then 7 to 50 ms a slider step; saving mostly 1 to 5 s, Leaves on A3 about 10 s, Neon dodecahedron on A3 30 s and 20 MB (measured before the pictures were made a little smaller).
- **Test sheets** to print: `mockups/paper-solid-cube-pinwheels-a4.pdf`, `mockups/paper-bauble-cats-a4.pdf` (Cats only slides, so it cannot go on a cube).
- **Weak, not tested**: nothing cut or glued in real card; no real phone, Safari or Firefox; dodecahedron tabs on A4 are 4.6 mm deep.
- **Checks**: parts `paper solid ...` (three): folded up by the solids' known angles about the drawn folds; layouts; colours on both sides of every fold and glued edge for eight designs; the window.
- `32`: with nothing to show, the preview picture is taken away (it used to ask for a file called "null").
- **To see a PDF on Windows without installing anything**: the built-in `Windows.Data.Pdf` from PowerShell.

## Phase 20 step 4a: cut-out tiles (2026-12-31, not pushed; plan `reviews/20d-cut-out-sheet-plan.md`; file `32i-tile-sheet.js`)
Share, **Cut-out tiles** (kind `tiles`, command `tiles`). A PDF of two pages: the tile many times over to cut out, and how they go together. Repeating tiles (strips too); the never-repeating editor offers it and says why not (the button has no `tiles-only` class for that). Only reads the design.
- **Words**: a **piece** is what is cut out: a shape (rep) as it is, or mirrored (`flip`). A **place** is where one lies on page 2: `{s, g, rep, flip, T}`, `T` from the rep's own outline to the page. Rep outlines are the tile's own at lattice -> mm (`tsShapes(k)`), no shift.
- **Exact shapes**: placements of one shape are laid on its first one by `tsIso` (vertex by vertex: the smallest turn, else a mirror image), so only the shapes themselves are cut out.
- **Size** `TS_SIZES` 35, 50, 70 mm = sqrt(width x height) of the biggest shape; smaller when the shape, the start tiles or one of each sort would not fit (`small`, said in the window). Exact shapes of very different sizes: the small ones are small (x4612 squares about 13 mm).
- **The cat**: `sheetCat()` is `SHOW_SIGN` parsed into segments; `tsSpot` fits it wholly inside (`showSignFit`, taken out of `showSignSpot`), with room for the word "flipped". Page 2 carries the same cat by `T`.
- **Moves** (`tsMoves`, not the show's `showPick`): at most three, one per word. `tsMove` draws the move to one copy and gives it a cost (mm of arrow over other cats); `tsClash` costs two drawn together (one shaft, one destination, a dot in the way); all sets are searched, and a move that cannot be drawn clear is left out (not where there are only slides: two of them). Slides and flips are straight from cat to cat, or run beside the cats to get past one. Flip then slide is offered only where there is no plain flip, and gets a small arrow over the line (`tsHop`, placed last). One turn only, the smallest in the drawing, named from the map (`tsTurnWord`). A second slide is named by `showSecondWay` (43), shared with the show: "the other way" only within 15 degrees of straight back, else "a new way". `tsLayTwo` tries nine places for the start.
- **Flip lines** lie over the thin outlines, under the thick ones and the cats, with no white edging; one that runs along tile edges goes on a tile further, so that it is seen.
- **Page 1** (`tsFill`, `tsPack`): rows, 4.5 mm apart; each next piece goes to the sort that needs most prints. `tsPrints` counts how often page 1 has to be printed to fill every sort on page 2; above 1, one line says so on the sheet and in the window.
- **Strips** (`tsRows`): the row again down page 2, 7 mm apart, about as many as the tiles fill (`row` on the place); moves on the first only.
- **With my painting** (`tsPainted`, else cats and a line saying so): no cats on either page, page 2 carries the picture under 55% white, the words say "matching the picture".
- **The window** names the biggest and smallest shape when they differ, warns under 20 mm, and `tsTip` warns of very thin points. The never-repeating reason sits under the choice (`#xNo`).
- **Sheet maker**: new item `{k:'art', segs, fill, w, ink, dash}` (free shapes with curves) in `psSvg` and `psStream`.
- **Paper** is one setting for the three kits (`kitPaper`). Settings `tsSet` kept per design as `ts`; "With my painting" is `monotile-tiles-paint` (off unless 'on'; 300 dpi).
- **Numbers** (this computer): pages laid out in 5 to 220 ms (painted Cats 0.5 s, plus 0.3 s to write the PDF), PDFs 17 to 120 KB, about 900 KB painted.
- **The explainer cards** ("Why?") show the same sitting cat instead of the drawn eye: `exCat(x, map, spot)` moves its flattened outline through the card's map (`exEye`, `exEyeOn` are gone).
- **Weak, not tested**: nothing printed or cut; no real phone, Safari or Firefox. Exact shapes: the arrows cross small cats of the moving group. A flip or half turn of a picture that looks the same either way cannot be told from a slide with the painting on. Painted exact shapes take each shape's picture from the one it is cut as.
- Check: part `cut-out tiles`.

## Phase 24: the first-time tour (plan `reviews/24-tour-plan.md`; file `41-tour.js`; `#tourCard`, `#tourDim`)
- **Way in**: the welcome note (`#hello`): Show me round, No thanks, Show starter designs. Again: menu `data-menu=tour`, phone Menu `data-cmd=tour`, command `tour`. No new storage (`monotile-hello` as before).
- **State**: `var tour` (null when none): `step` 1-4, `phase`, `rect` (the hole), `el` (the lit control), `snap` (the tile as the phase began). `tourView()` is the one table of what shows.
  `tourTick` (every `TOUR_TICK` ms, only while a tour runs) reads what really happened: `changed(snap)`, `repNow()`, `repPop.hidden`, `spiralOn()`, the Menu sheet. No clicks are listened to.
- **Dim**: `#tourDim` is the hole itself with a `200vmax` box-shadow, `pointer-events:none`. It lifts on the first pointer move of a drag (`tour.lifted`). No dim = nothing is blocked.
- **Gate**: `tourGate` (00-basics) listens at window capture before every other listener; `tourPress` stops presses outside the hole (Undo, the card, `#ask`, `#status`, windows and the lit control pass),
  swallows the click that follows, keeps pinch zoom for two blocked fingers (`held`, `zoomBy`), and has Esc and Tab. Only `isTrusted` events: `el.click()` from commands passes.
- **Own design** (`tourStart(true)` with anything on screen, `tourOwn`): `galleryFlush` and the autosave written at once, then `tourKeep`; while `tourHolds`, `autosave`, `galleryFlush` and `keepDesign` do nothing.
  `tourBack` restores tile, Undo, slots, view, theme, Curved and the never-repeating tab. A new field of a design's view state belongs in both.
- **Other ways out**: `openNew`, `newDesign`, `openFile`, `openDesigns`, `galleryVersion`, `galleryDuplicate` call `tourAway()` first, so they act on the person's own design. Add it to any new way of replacing or saving the design.
- The idea note and `touchTip` wait while `tour` is set.
- **The newcomer's fix pass** (`reviews/24-tour-fixes.md`):
  - Only a changed shape counts (`tourReshaped`: cells and curves, not paint). A press that ends with nothing changed brings the dim back.
  - Mirrors: `tourEdges` tries a real push out and in on every side of the middle tile (at two places: a middle can be a turning point) and puts the tile back, about 30 ms on a pick.
    `tourName` words the ones that move; `#tourDot` rings one. A drag on a side that does not move shows `TOUR_MIRROR`. Nothing is listed by kind.
  - The list: the pick is taken when a card is clicked (`picked`, or `same`) or the list is closed, so a tab that changes the kind by itself does not skip on. Undo back to `kind0` asks again.
  - Short screens: `tourFit` moves (if need be shrinks) the view so the tile is free of the bars, `tourUnfit` puts it back unless the person has moved since; `tourList` scrolls the list to its cards. Done again on a resize.
  - Card: a brush radius clear of the tile (`zone`), off the neighbours where there is room, off the middle of a curved pattern; `.under` fades it while a drag passes.
  - Low windows have no Curved button: View, then the tick (`#viewSpiral`).
  - `tourEnd` sets `ideaUsed=0`, so the idea note's minute starts again.
- Checks: part `first-time tour`.

## Phase 20b step 1: the edge explains itself, and no tile lost without a word (plan `reviews/20b-edges-speak-plan.md`; file `11b2-push-arrows.js`)
- **A drag that begins deep in the tile** (`pushLate`, 2026-12-30): `drag.info` is worked out at the press, so a push that only later reached a side showed no arrows (16 of 189 random pushes that changed the tile). It now looks again from where the drag has got to, on the outline at the press, five times at most.
- **Arrows**: at a Push, Grow or Carve press `pushInfo` (11b2) picks the tile copy (the outlined middle one if the press is on its edge), the nearest side, and `g = t o inv(nb.t) o inv(t)`
  into `drag.info`; `drag.tip` follows the pointer. `drawPushMarks` (from `draw()`, guides on) puts an arrow (Grow, Carve: dot) at the pointer and at its image under `g`.
  A mirror side nearer than one that can move: the arrows stand on the moving side (`i.q`). Curved views: `comesOut` draws the second arrow at the true place of the image point (checked by following the
  tile's pixels); on the disc only the first, as a lattice point shows in many places there (following the tile's inside was tried on 2026-12-30: wrong for 30 of 150 presses).
  With the first line both stay lit for 2 s (`linger`). They show in the tour too; only the words are left out there.
  No `g` for a mirror side, the other shape of two, or a strip's free edge. Switch `#pushShow` (View, under Mirror marks; `monotile-pushshow`).
- **Words** (`pushSays`, at the end of `finish`): one line per kind and visit after a stroke that changed cells; for a Push of 8 px or more that changed nothing, mirror side (and
  `lightSides`, 1.5 s), turning point, else "Nothing moved". Never in the tour; the smallest-size, strip and torn-tile messages win.
- **Why?** (`sayWhy`, 11b2): a small button beside the mirror message, opens the mirror card (42). Gone with the message, and off with the ? switch.
- **Get mine back** (`#mineBack`, 17): `symChange` keeps the design in `lastMade` when a fresh tile replaces one with work (`mineNow`; `pickRepeat` hands over the design from before it
  switched One/Two tiles). `mineSync` shows the button beside Undo, or in the top row of the open Repeat list; it stays through five edits of the new kind (`lastMade.edits` in `remember`, 04) and goes when Undo brings the old design back. A kept slot that was untouched sets `pristine` again.
- **Undo and the sliders**: a step that moves Angle or Stretch keeps them in `before.view` (`viewNow`): change of kind, One/Two tiles, pairs, Surprise me, opening a file. `viewWith`
  and `fitSet` handle only the keys a step has. Before this, Undo after square to triangle came back slanted.
- **Colouring page**: `#xKeepDraw` (off, not saved) passes `keep` to `printCanvas`: strokes, stamps, words and photos on white, bucket fills and the old pixel painting left out.
- Looked at and not reproduced (2026-12-24, nothing changed): Cookie blank in Eight characters (4 to 6 ms to make, eight pushes tried); the tour's light on the design's name (it follows
  the button within a look); Curved needing two taps in the tour. The idea note: 60 s after the first press on a first visit; it waits for drawing, dialogs, the tour and phones, but not
  for Eight characters or the Curved view, so it can come up over them.
- Small tabs that flash while a long push starts on a mirror side: older than this phase (the page from before it changes the same cells in the same frames). The push folds a few cells over the mirror and letting go tidies them; left, as push results must not change.
- Checks: parts `phase 20b`.

## Fixes after the three visitors (2026-12-31; `reviews/20f-visitor-fixes-plan.md`)
- **A change of kind never loses a tile** (30, "galleryDoc"): before it replaces the design, `galleryLeave()` writes it and takes the editor off its entry (`galleryForget(key,true)`).
  Every design a change of kind puts on screen has a number, `S[DOC]` (a symbol in `copy()`, 03: Undo, Redo and `slots` carry it, no file or signature does). `galleryDocSync` (from
  `galleryAuto` and `galleryFlush`) sees another number on screen and joins that design's entry again, or none. Deleted entries (`galleryGone_`) are not joined. A state without a
  number stays where the editor is. Called from `symChange` (17), `pickFamily` (13), `setMode` (19). The note says "kept" only after the write is known to have worked (`sayNewKind`).
  New code that puts a DIFFERENT design on screen in the same editor must go through `galleryLeave` or `galleryForget(key,true)`.
- With the Repeat list open the note stands left of it (`spSayPlace`, 07b).
- **Never-repeating "crossing sides"**: looked for, not found, nothing changed. The X in the report is four tiles' corners at one identical point (the sides of a hard push leave that
  corner sideways, so the corners look like two crossing lines). No two outline pieces cross and no point is covered twice. Checks: `visitor fixes 2` (a guard).
- **Outlines in saved pictures**: `linesShown()` (07: Lines switch and eye button) is what the screen and every saved or printed picture of the pattern ask, and the tile SVGs.
  Not the colouring page (always outlined) or My designs pictures. The never-repeating editor has one switch for both (`alines`).
- **Eight characters**: `.chNote` in each square says "Making…" while it waits, and a few words when it cannot be made (the longer reason stays in `#chSay`).
- The Repeat group of kinds with flips is **With flips** (searching "mirrors" still finds them).


**Second pass (2026-12-31): nothing remembered writes over newer work** (checks: "visitor fixes 6"):
- **Remembered copies** (`slots`, `lastMade`, `kept`/`keptDoc`/`keptSig`) carry `sig`, the state their entry held when
  they were taken (`galleryMarkOf`). `galleryNow` (30) is what each entry was last written or opened as this visit.
  `galleryFresh(copy)`: if the entry moved on, hand back its newest state (same kind), else null (a fresh shape; Get mine
  back then returns yours as a design of its own). So an old copy is never joined to that entry again. `galleryRelink`
  writes the entry again if it holds another state than the one walked back to.
- **Undo/Redo out of a design** (`galleryStepOut`, called in 04): Redo writes the state being left; Undo writes the latest
  state of the design being left (found in `future`), not the first one it got back to.
- **Fit my shape** (`fitTake`, 13b) to another kind (or Detail) leaves the old entry like the Repeat list does, offers Get
  mine back, and keeps the fitted tile at once as its own entry.
- **The stored link** (`monotile-gallery`): `galleryKeep` writes it in a microtask together with the design's autosave
  (`autosaveWrite`, 16), and not at all while the tour holds the person's design (`galleryStore` is the bare write).
- **Delete, then Undo** in that window joins the design on screen to the entry again.
- **Tile outline SVG** (15, 27f): a tile with nothing painted on it keeps its line with the outlines hidden; a painted or
  doodled one follows the eye.

## R5: workarounds replaced (2026-12-25; the full ranked list is `reviews/R5-workarounds.md`)
- **Bending without WebGL** (`bentPicture`, 08b): mesh pieces are clipped exactly and ADDED (`lighter`), as the tiles are (R4a). Right because the target mesh is a plain grid: only the source is bent, so pieces never overlap.
- **`:root [hidden]{display:none!important}`** (top of `page.html`) is the one rule. Never write `#x[hidden]{display:none}` again. `:root` is there to beat `.phone-only{display:flex!important}`.
- **`dragNoClick(el)`** (28): call it as a drag inside `el` ends; the one click that follows is dropped, a new `pointerdown` clears it. No waiting times.
- **`galleryRename`** (30) waits for `galleryBusy` and reads the entry again, so a name never puts an older copy back. `lookNameIt` (28h) waits too, as an id exists before its entry is written.
- **`bwCan`** (17e) grows only into wall pixels.
- Checks: part `workarounds replaced`. Full run 2026-12-25 in the cloud: 2,733 passed; the two phone card-name checks fail there on `main` too (fonts). "Too big for the autosave" fails now and then there: after a reload the test
  browser sometimes has no localStorage at all (3 of 12 tries here, 2 of 12 on `main`).
- Two comments carry `WORKAROUND:` now (27b, 08l); the other leftovers are in the list only, as their files were in other threads' hands.


## Phase 20 step 1: explainers (`42-explain.js`)
- One card `#explainCard` (not a modal). Ways in: `#explainBtn` (top bar, computers), `#explain17` (Repeat menu), `#explainBall` (Curved bar,
  Ball only), the menu row, the phones' Menu and the command `explain`. Setting `explainOn` / `monotile-explain` hides the three buttons.
- `explainFor()`: aperiodic `never`, Ball `ball`, else from `G.ops`: flip-slides with no mirror `glide`, any turn `turn`, else `gaps`.
  `exCards()` gives the others for the foot buttons. Words: `exWords(kind)`, plain voice of `mockups/explainers.html`.
- Pictures use their own canvas and only read `shapes()`, `G.ops`, `colour()`. The wall is drawn once (`exWall`); `exMotion(M,g,f)` turns,
  flips or slides the moving copy and ends exactly on the lattice map `g`. No suitable side (nothing pushed): the mock-up's stock tile.
- `exWatch` (every 250 ms while open) swaps the card when the repeat, editor or Ball changes and puts it away for a tour or a window, so no
  other file needs a hook. Frames: at most 30 a second, none during a drag, when hidden or in "only the drawing".
- The Penrose picture (`exPenrose`, N. G. de Bruijn, 1981; both parts read where the card rests on them) is built on first use. Measured: 3,482 tiles, every
  corner's index 1 to 4 as his section 5 says, every inner edge shared by exactly two tiles, thick to thin 1.618. Further reading has him under "builds on".
- `mirror` card ("Why won't this side move?"): only on kinds with a real mirror; also behind "Why?" in the "This side is on a mirror" message
  (`sayWhy`, 11b2; off with the "?" setting). `exMirror` / `exMirrors` pick the side, `exBites` says whether anything was pushed.
- Outlines in the pictures are smoothed copies (`exSh`: `outline(s, max(smooth,8))`), never the design's own. A flip turns over in depth (`exMotion`'s
  `mid`, shade `exShade`). Phones and sideways phones: picture left, question and Play right; the 17 kinds one at a time under 230 px.

## Phase 20 step 2, "Moved how?": built and taken out (2026-12-30)
A letter on every copy and a guess at how the tile got there. The owner tried it: "rather dull in practice, it can be scrapped". File `43-moved-how.js`, its checks and its button in Explore are gone; they are in git at `fb79219` if ever wanted.

## Phase 20c: the pattern shows how it is made (43-show-how.js)
Brief and owner's words: `reviews/20c-show-how-plan.md`. "?", the `explain` command and both menu rows call `showPress`: the show, or the card at once on never-repeating tiles and the Ball (nothing true to
play). The cards have "Show me" (`#exShowMe`) and their own door: "Why does it work?" (menu rows `why`, command `why`). The show **ends by itself**; there is
no finished state. `#showPill` is only a caption (`pointer-events:none`).
- **State** `showSt` (null while no show). `draw()` (07) calls `showDraw` after the finished scene and returns (before the A/B letters and marks), so the
  design, Undo, autosave and exports are never touched. `showSig`/`showChanged` end it on any change of design, Undo, view mode, window, pop-up or tour.
- **Per view** (`showBuild`, redone when `screen()` or the canvas size changes): a snapshot of the scene, a veil canvas with holes (`showPunch` removes more of it as a
  copy lands; alpha is worked out so that repeated punches add up to k), and the own tile(s) cut out as a sprite. A frame is a few `drawImage` calls.
  Copies that only came into view after the plan was made (the person zoomed out) are in `geo.extra` and fade in with the ripple.
- **Moves** (`showLegs`, screen space): a slide; a flip over the map's own line; flip then slide (glide axis); a turn about its point when that is within 0.6 tile
  widths of the outline, else slide then turn about the middle. `showAt` ends the last leg exactly on the map (also in a stretched view).
- **A flip** is drawn in strips along the mirror line (32, quick ones 12) so the near edge grows and the far edge shrinks, clipped to the exactly bent outline. Its
  outline thins with `cos` so edge-on is not a black bar. The mirror line (yellow on dark, half a tile past each end) is drawn over the copy, as is the turn dot.
- **Landing** (`showLandOf`, `showFlash`): 0.04 s after it lands a short pale flash covers the copy, the true colour is under it. No cross-fade between the two (mud).
- **Home outline** stays dark to the end; only its white rim goes, early in the quick part. `showHomeInk` hides it while a slow copy is setting off, so it does not
  look like a printing slip.
- **Which copies** (`showPick`): the nearest of each kind (slide, two turn amounts at most, flip, flip-slide), at most five. A flip-slide along a mirror line is left
  out (`showMirrorLine`): it is only that mirror and a slide. Slides only: two, in different directions; the second takes 1.0 s and says "slide the other way" if it is
  more than a radian off the first. Then up to four quick copies in well-spread directions, each starting when the one before has mostly left the home tile
  (`showOverHome`), then the ripple.
- **The sign** (`SHOW_SIGN`: a sitting cat, chosen by the owner on 2026-12-30 from the panel's drawings; the same string as `SIGN` in tools/make_repeats.py,
  which puts it flat on the Repeat menu's pictures; a check holds them equal): one per shape, upright, about 42% of the tile tall in the roomiest spot
  (`showSignSpot`), a little higher or lower when that covers clearly less of the picture (`showBusy`, an eye say), left out under 14 px; dark, pale eye, pale
  edge of at least 1 px, about 85% there. Drawn into the own tile's sprite, so a travelling copy carries it. Places that have come back get it from
  `showSignLayer`: the full ones are drawn once onto a layer (`geo.layer`), the ones still coming in are four by strength. Under 24 px the ripple leaves it out.
- **Squiggle** (`SHOW_SQUIG`, `showSquigFit`): the biggest place for it inside shape A, clear of its own images under the kind's inner repeats (else it reads as a
  blot). `showPaintMaps` gives the screen maps `g∘J` of every copy, as paint does (08b). `showPaintTo` strokes only the new piece, for all copies as one path, on two
  layers (`st.under` the thin edge, `st.over` the ink). Colour (`showSquigColour`): the ink in hand if it is a real colour (not black or grey) and stands out from 75% of every sampled tile, else the clearest of `SHOW_CHEER`, else white or
  near-black, with an edge of the other when neither does. It is only a picture: never in S, Undo, autosave or exports.
- **The end** (`showTick` at `plan.total`): `showStop('glide')`: everything goes, the view slides back unless the person moved it (`showGlide`), Curved,
  One tile and Morph come back at once. Esc and "?" do the same early; a press during the show only ends it. A press while the view is still sliding stops it
  there (`showGlideHalt`) and works on what is on screen.
- **Clock** `showPlan`: `plan.wall` (5.6 to 10.1 s, the wall is back) then `SHOW_PAINTS` 2.7 s: cats out 0.35 s, brush in 0.3 s, stroke 1.2 s, held 0.7 s,
  squiggle and words fade 0.5 s (`showFade`). `showSeek(t)` puts it anywhere and draws at once (checks and film strips use it).
- **Speed**: veil punches are in fifths and batched by step (`showPunch`, `showPunched`), so a ripple is a few fills.
- **View** `showFrameView`: kept when the tile is 60 to 220 px and the targets are in the free space (`showFree`), else eased there; back at the end. A zoom
  or pan of the person's own (seen as the view differing from what the show last set, `showMoved`) is never taken back.
- **Sideways phone** (`max-height:500px`): `body.showLow` hides the tool column and bars while it plays. The pill is measured at its final width (`pillW`) from the
  start so it does not move.
- **Presses** (`showGate`, window capture): while it plays, a press on the drawing only ends it (a finger when it lifts, since a second one makes it a pinch,
  which is let through, as are the middle button and the wheel). Once it is over every press is an ordinary one.
- Reduced motion: no travel, the same order and words, the copies fade in with their cats, and the squiggle fades in whole. Checks: part `show how`. Draw time per frame, painted designs at 1280 x 800, no graphics
  card: p95 about 7 ms on Neon, 11 on Cats, 20 on Cogwheels (2026-12-30, one run).

## The first screen, and Surprise me (2026-12-31; plan `reviews/20g-first-screen-plan.md`; files `18b-surprise.js`, `44-first-screen.js`)
- **`surpriseTile(rnd,count)`** (18b) is the one maker of a surprise, for the button (18) and the first screen. A kind from `SURPRISE_KINDS` (the small busy
  kinds p3, tp1, tp2, fp3 are listed once, square ones three times; p6, fp6, p31m and p4g dropped), 75 or 90 degrees where the angle is free, smoothing 14, two
  mild `mutate`, a character (14b: Ribbon, Cushion, Octopus) at `SURPRISE_STRENGTH`, colours from `SURPRISE_COLOURS`. Never the same kind or the same character
  as the last one (`surpriseLast`; a check sets it to null to get a seed's own tile). After 5 turned-down tries the changes and character get gentler. It changes
  state and sliders only: Undo, saving and redraw are the caller's. Every choice comes from `rnd`.
- **Hooks at corners, the cause**: random changes leave the traced sides jagged and Cookie, Octopus and Zigzag laid their shapes on a barely smoothed side.
  `characterOf(...,well)` smooths the side (`SOFT_SIDE`), eases every shape to nothing within 0.22 of a corner and never tries the unsmoothed layouts. The
  Characters window passes no `well`, so it is as before. Zigzag and Cookie are not used by surprises (teeth and round bites still read as hooks and stubs).
- **The quality gate** (`surpriseFault`, on the curves as seen on screen, distances in tile widths U): `spur` (corner under 40 degrees), `hook` (over 92 degrees
  of turning within 0.075 U), `nick` (within 0.14 U of a corner the side turns one way and back), `thin` (two places under 0.075 U apart but far along the
  outline), `straight` (a side that may move, left within 0.025 U of its chord).
- **Eyes** on every surprise: ordinary `eye` stamps on Look's layer (`lookPut`); a tile with no room is turned down. **No eyes** (`eyesOff`, beside Another and in
  Find anything while there are eyes) is one Undo step. A push, Grow, Carve, smoothing or Curves move a stamp and leave its size (`moveParts`); photos and
  text still scale, and so does a change of the whole tile's size (`artScaled`).
- **Undo** of a surprise, Plain tile (the note), a starter or an opened file gives back Smooth, Angle, Stretch and the tile colours, a person's own mix included
  (`before.view`, `fitSet`, `themeNow`/`themeBack`, 04). Colours chosen by hand are not undo steps.
- **Honest words**: `galleryReplaced` says "kept in My designs" only if there is an entry; the New window's line likewise; a shared link offers to bring yours
  back only if there is something of yours.
- **Two tiles**: the letters A and B move down below any eye (07).
- **First screen** (44): runs last, when the welcome note shows (29b). `FIRST_SEED` picks the creature (chosen by eye, corners clean; choose again if the maker
  changes). No Undo step; `firstHolds()` keeps it out of the autosave and My designs until something changes. **Seen** only by a change, Escape or the note's
  three quiet buttons: a press elsewhere or a shared link puts the note away without marking (`hideHello(true)`).
- **Show me round** after surprises first does the note's Plain tile step (`plainStep`), so Undo brings the surprise back.
- **Growing**: sides slide from the chords to the curve by writing `cache` (as `chShow`), then the eyes pop in. The first two frames are not counted; a gap over
  150 ms, a hidden page, any press, key or wheel ends it at once. Reduced motion: none.
- **Note**: bottom middle on a computer; beside the size sliders on a phone; at the right on a phone on its side. It sits first in the page, so Tab reaches it early.
- **Checks**: part `first screen and surprise`. The other checks start past the first screen (`past_first`, tests/common.py); one that needs a first visit sets
  `sessionStorage.firstVisit` and reloads.

## Clean edges after a push (2026-12-31; plan `reviews/20h-clean-edges-plan.md`; files `06`, `11`, `16`, `20-tooltips`)
- The staircase was only the drawing: the slider Smooth edges started at 0. `SMOOTH_START` (8, file `06`) is where a new tile starts;
  `smoothNew()` reads it (the checks set `window.smoothStart=0`, `tests/common.py`, so the recordings made at 0 still hold; a check of
  the real start runs `REAL_SMOOTH` and reloads). It is set at start-up (`20`), Reset / New / Plain tile (`17`), the first screen's
  fallback (`44`) and the tour's fresh tile (`41`). The "?" card draws with at least `SMOOTH_START`.
- **Saved things keep theirs.** `openProject` sets 0 first, so a file, autosave or link without a number draws its cells as before.
  Only a plain untouched tile restored at 0 is raised (its sides are straight, so it looks the same).
- A change of repeat or of One/Two tiles leaves the slider alone (whether 0 was chosen is not known).
- `viewNow()` now holds `smooth`, so Undo and Redo of a change of kind, New, Reset and opening a file put it back.
- Smooth step (`11`) also turns the slider up to the start value when it is lower, in the same Undo step (`orig.view`).
- `smoothed()` (`06`) does the passes in two flat lists and makes the points once; same numbers as before.
- One plain pair has no straight side to keep: two-tile fine flip-slides (`fp31m`): its shared side is a zigzag of cells (drawn so at 0),
  and is drawn as a gentle bow at 8.
- Fine grids at their largest detail can still show small teeth where the cells themselves make real notches.

### Bucket fills follow the drawn line (second pass; files `08b`, `14b`, `04`, `09`, `11`, `11c`, `17`)
A fill is stored as outlines, so when the drawn line moved by itself (the slider, the corners after a push) the tile's colour showed
as wedges beside it.
- **Pouring** (`fillAt`): the area is carried out past the tile to the lines the slider can draw (`reachLoops`: Smooth edges 0 and its
  most), each outside pixel taking after the nearest pixel of the tile (`pourPast`), so half a tile stays half. The tile trims it.
  A gradient measures its default run across the tight area (`drag.grad.near`). Exact shapes and a curve: two pixels, as before.
- **Afterwards** (`fillsFollow(before, carry)`, `14b`): after a push, Grow, Carve, Smooth step, Curves or `commit`, in the same Undo
  step. `before` is the state before the edit; `carry` is where the edit moved a point (`pushCarry`; for a morph what `morphPaint`
  returns). What the fills had left unpainted moves with the edit (`leftOut`; strips thinner than two cells do not count); every other
  part of the tile without a fill takes the fill nearest to it. It does not use the old outline carried forward: a hard push tears
  that away from the cells (tried first).
- **Cheap when nothing is needed:** only the line drawn now is tested (`isPointInPath`, and points under a mark are excused,
  `underMarks`). A half-filled tile always fails that test, so it takes the slow path after every push (about 40 ms with 20 fills).
- Characters keep their own rule (`artStays`); `tilePicture`, `spreadNearest` and `marksBefore` are shared.
- Not followed: the slider itself moving (the pour covers it), fills saved earlier until one of the edits above, `FIXED`.

## The feature map (2026-12-31; plan `reviews/25-feature-map-plan.md`; files `features/map.json`, `tools/make_features.py`, `tools/feature.py`)
`python tools/feature.py your own words` says what deals with something: where it is on a computer and a phone, start and range, whether it is remembered, traps, files, notes, checks and links both ways. `FEATURES.md` is the same map as a list to search.
- **The source** is `features/map.json`, written by hand, one node per feature (not one per button). `features/built.json` and `FEATURES.md` are made by `python tools/make_features.py` (build `index.html` first) and committed with it; never edit them.
- **To add or change a feature**: write or correct its node, run `python tools/make_features.py`, then `python tests/check.py "feature map"`. The check names every control with an id, command, kind of file and localStorage key that no node holds.
- **A node**: `id`, `group` (number in `groups`), `name` (as on screen), `kind` (tool, setting, view, export, window, idea, store), `does` (one sentence, proved from the code or these notes), `words` (what people would call it or complain about), and as needed `controls`, `where`, `files` (file numbers), `fn` (functions in those files), `notes` (the start of a line in this file: a heading or a paragraph), `checks` (a word in a check title), `gotcha`, `kept`, `keys` (localStorage), `links` (`{to, how}`; `how` is one of changes, does not change, needs, blocks, part of, instead of, undone by, saved in).
- **`controls`** takes an element id (a slider counts once, under its own id), `cmd:` and a command id, or a selector such as `[data-x=pattern]` for buttons without an id. A control that is no feature goes in `ignored` with a reason (`key:` before a `monotile...` name that is no storage key).
- **`where`** is only for what cannot be read from the page: buttons without ids (the tool strip), hidden lists, and the way through the Menu on phones. Where each control with an id sits, and its start, range and tooltip, are read from the running page (fresh profile, past the welcome note, 1280 x 850 and 390 x 844).

