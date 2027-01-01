# Roadmap: the artist-friendly update

## The brief (the owner's words)

DESIGN PRINCIPLES (artist-friendly, put on a designer hat)
- The artwork is the hero: edge-to-edge canvas, quiet neutral interface.
- Direct manipulation, plain words, no maths jargon.
- Safe to experiment: autosave, undo, never silently wipe work.
- Show tools only when relevant; rarely used settings under "Advanced".
- Works with mouse, finger and pen; big touch targets (about 44px).
- Colour is a first-class tool.
- Borrow good patterns from other tessellation tools, but keep our own
  look, icons and wording.

FIXES
- "Size of tile A" shows in One tile mode.
- Triangle-grid starting tiles have jagged edges.

LAYOUT AND USABILITY
- Slim tool strip; floating undo, redo, zoom; one contextual side panel.
- Phone: bottom toolbar and pull-up sheet.
- Aperiodic mode laid out like the other modes.
- Picture cards for symmetry types; keep or warn before replacing work.
- Drag to pan; "one tile" and "whole pattern" views; one key hides guides.
- Hovering an edge highlights its partner edges and turning points.
- First-run hint and a few starter designs.
- Plainer labels, correct on both square and triangle grids.
- Keyboard shortcut list; two-finger tap undo, three-finger redo.
- Light/dark switch.
- Palettes with harmonious auto-pick; art colours that can follow tile colour.

SIMPLE FEATURES
- "My designs" gallery with thumbnails.
- Share by link (tell me what a link can't carry, e.g. large paintings).
- Installable and works offline (small extra files are OK).
- One export window with previews and size presets.

BIGGER FEATURES
- Edit tile outlines as curves with points.
- More tiling types.
- Print-ready kits: fit clearance, multi-colour 3D, laser-cut sheets.
- Hexagon + triangle pairs.
- Photo or texture inside a tile.

DEVELOPER WORK
- Split the aperiodic file; one versioned save format (old saves must
  still open); tests for painting and touch; faster smoothing of painted
  triangle tiles.

NOT WANTED for now: creature finder, morph posters, 3D wrapping, jigsaw
maker, daily challenge, sound.

YOUR PLAN SHOULD
- Split this into small phases, each usable on its own, with a rough idea
  of relative effort so I can pace my usage limits.
- Start by saving this brief as ROADMAP.md, then mock up the new desktop
  and phone layouts for me to approve before changing the app.
- Do fixes and developer groundwork early where later phases depend on it.
- For curve editing and new tiling types, explain how they fit with the
  current cell-based tiles, the trade-offs, and any licence questions.
- Keep it buttery smooth; say how you'll measure that.
- Ask me about anything that's my call.

## Decisions made
- Mockups live in the project (`mockups/layout.html`).
- Curve editing: curves drive the cells (cells stay the source of truth, so no gaps).
- First big feature: curve editing.
- Light/dark: follow the device at first, then remember the switch.
- Work goes one phase at a time: checks and timings before and after, commit per phase,
  then stop for the owner to try it. Nothing is pushed until the owner says yes.
- No workarounds by default (owner, 2026-12-21): fix the cause, not the symptom. If a workaround is truly the only sane choice in the moment, tag it with a comment that starts `WORKAROUND:` and says what it works around, why the proper fix was not done now, and what the proper fix would be. R5 (below) sweeps these and replaces them with real fixes.

## Effort sizes
S = one short session. M = about 2-3 x S. L = about 5 x S. XL = about 10 x S, over several sessions.

## Phases
| # | Phase | Effort | Status |
|---|-------|--------|--------|
| 0 | Brief saved here; desktop and phone mockups (`mockups/layout.html`) | S | Done; layout approved |
| 1 | Fixes: "Size of tile A" in One tile mode; straight-edged triangle starting tiles | S | Done, pushed |
| 2a | One versioned save format (v3), old saves upgraded, sample old files tested | M | Done, pushed |
| 2b | Tests for painting tools and touch; frame-time check | M | Done, pushed |
| 2c | Split the aperiodic file (byte-identical build) | S | Done, pushed |
| 2d | Faster smoothing of painted triangle tiles (target under 16 ms) | M | Done, pushed |
| 3 | New desktop layout from the approved mockup | L | Done, pushed |
| 4 | Phone layout, finger taps for undo/redo, pen | M | Done, pushed |
| 4b | Calmer layout: gentle refinements (`mockups/calmer.html`) | S-M | Done, pushed |
| 4c | Sculpt (Push/Grow/Carve in one tool) and a Pattern button (`mockups/sculpt.html`) | S-M | Done, pushed |
| 5 | Palettes, art that follows tile colour, first-run hint, starter designs | M | Done, pushed |
| 6 | Edge partners and turning points light up on hover | S-M | Done, pushed |
| 7a | My designs gallery | M | Done, pushed |
| 7b | Share by link | S | Done, pushed |
| 7c | Installable and offline | S | Set aside for later (owner's decision, 2026-12-05) |
| 7d | One export window with previews and size presets | M | Done, pushed |
| 8 | Curve editing (curves drive the cells) | XL | Done, pushed |
| 9 | More tiling types (batches 9a-9g, see Phase 9 plan) | L | 9a mockup done, 9b done and pushed, 9c done and pushed, 9d done and pushed, 9e done and pushed, 9f done and pushed, 9g done and pushed |
| P | The big paint update (phases P0-P13, see "Paint update" below) | XL+ | Done: P0-P13 pushed (P12 dropped) |
| R1 | UI review and redesign, after the paint update (see "Reviews" below) | L | done and pushed 2026-12-13 (all 7 batches; the looks pass comes later) |
| R2 | Whole-app speed review and improvements (see "Reviews" below) | M-L | Reviewed; batch A done and pushed 2026-12-13; B to E done and pushed 2026-12-17 (plans and outcomes in `reviews/R2-batch-*-plan.md`) |
| 10 | Hexagon + triangle pairs (see Phase 10 plan) | L | Done and pushed 2026-12-17 (two pairs with exact outlines; flowers dropped; owner: "looks good") |
| 11 | Print-ready kits | L-XL | First version pushed 2026-12-17 (owner: push it live; 3MFs sliced in PrusaSlicer 2.7, SVGs opened in Inkscape): Share > Print kit (laser sheet SVG, shared edges cut once; 3D bed as multi-colour 3MF or STL, straight walls, fit clearance). Next: painting as raised colour, engraving, better nesting, never-repeating kits |
| 12 | Photo or texture inside a tile | M | Version A (photos in tiles) built 2026-12-19, **pushed 2026-12-20**; plan `reviews/12-photos-plan.md`, notes below ("Phase 12 notes"). Version B (bending) not started |
| 13 | A finer triangle grid: twelve straight directions (see "Phase 13 idea") | L | Prototype, step 1 (Fine third/sixth turns) and step 2 (Fine kaleidoscopes) pushed 2026-12-18; step 3 built (2026-12-18, pushed): Hexagons and diamonds only (the owner's pick); step 4 (faster Grow, fp6 180 p95 12 to 6 ms) built, pushed (see "Phase 13 idea") |
| 14 | Slide, Half turns and Flip-slides on the triangle grid: a straight hexagon whose three pairs of opposite sides move freely (`reviews/14-hexagon-slides-plan.md`) | M | Built 2026-12-18, pushed: Hexagon slide (`tp1`), Hexagon half turns (`tp2`), Hexagon flip-slides (`tpg`); `tpgg` left out (see "Phase 14 notes") |
| 15 | A fine square grid: each square cut into eight triangles, straight lines every 45 degrees; makes the square kaleidoscope (Compass, p4m) a real kind, crisp 45-degree sides (straight Kepler octagons, diagonal mirrors) | L | Idea 2026-12-19; owner: "prioritise it over the photos" (next, before phase 12). Prototype built; **step 1 built 2026-12-19, pushed** (always on, three cards, library pictures, fair brush checked, saves; plan `reviews/15-fine-square-step1-plan.md`) |
| 16 | Two tiles, same shape: one tile placed two different ways that no symmetry swaps (anisohedral tilings: Heesch's tile, several of the 15 kinds of tiling pentagon) | M-L | Owner 2026-12-19: next, before photos. Plan first: how it fits the Two tiles model (B a copy of A's shape). **Step 2b (prototype; live since as step 2c, 2026-12-19): 6 species and four paint modes, see CODE-NOTES "Phase 16 step 2b". Step 1 of `reviews/16-unsculptables-plan.md` built 2026-12-19, pushed:** the fourth Repeat library tab "Unsculptables" (the six one-tile kaleidoscopes, the note, sculpt tools look off with a message); steps 2-3 (exact tilings): step 2 prototype, since replaced by step 2c (2026-12-19, Kepler 4.6.12 with exact shapes, painting both ways, `reviews/16-exact-shapes-prototype-plan.md`); **step 3 (seven more exact tilings: Poker chips, Picture frames, Windswept, Seesaw, Cairo paving, Daisies, Hex stars) built 2026-12-19, pushed.** **Step 2c built 2026-12-19, pushed:** Clock faces is always on, has a library card, saves, and every window is right or switched off (`reviews/16-kepler-finish-plan.md`) |
| 17 | Hexagon crossed flip-slides on the triangle grid (`tpgg`, "Bumble", left out of phase 14; the square one is Herringbone; `reviews/17-hexagon-crossed-plan.md`) | S-M | Built 2026-12-19, pushed. Second kind `tpgg2` "Busy bee" (one pair of sides slides, repeat 2T x 4T, 24 maps) built too, owner: "do both ways you can do it" |
| 18 | Explore and scope (no building): strip patterns (the 7 frieze kinds), spirals and rings (e.g. the Voderberg spiral), curved spaces (Escher's Circle Limit discs, tiles on a ball) | S each | Owner 2026-12-19: "explore 4, 6 and 7 and scope it out, as i'd like them too". At the end of the plan, after photos. **Explored 2026-12-20**: `reviews/18-explore.md` (advice: spiral view first). **18a, a Spiral view built 2026-12-20, finished by 18b the same day (Select, Curves, photos, gradient handles, marks, ghosts, save as a picture, phones, remembered): pushed 2026-12-20**. **18c step 1, the ball (a fourth kind of Spiral view: Ball), built 2026-12-20 built and pushed 2026-12-20** (`reviews/18c-disc-ball-plan.md`, CODE-NOTES "Phase 18c step 1"). **18c step 2, the Circle Limit disc (fifth kind: Disc, sizes and two styles), built 2026-12-20 built and pushed 2026-12-20** (CODE-NOTES "Phase 18c step 2"; follow-up the same day: Select, Curves, gradient handles, photos, marks and ghosts on the disc by pins, fitted between the bars on a computer, finer atlas when idle; the ball is not yet fitted). Next: strips (`reviews/18a-spiral-prototype-plan.md`, `reviews/18b-spiral-finish-plan.md`, CODE-NOTES "Phases 18a and 18b") |
| I9 | Repeat library pictures drawn as each kind's straight starting tile, birds kept (owner, 2026-12-18: "just do it straight with the birds, let the user discover the curve pushing themselves") | S | Built and merged 2026-12-18 (`tools/make_repeats.py`: smoothing 0, no character, `LOOK.tol`); pushed |
| I10 | Three names on every Repeat library card: nickname, descriptive name, maths symbol, with an "i" note (owner, 2026-12-18; panel in `reviews/I10-names-choices.md`) | M | Built 2026-12-18 (`names` entries, `FAMILIES`, `APER`, `repInfo`, `#repNote`); pushed 2026-12-18 (with the owner's later changes: Fedorov, Kepler, never-repeating cards credit who found them) Follow-up 2026-12-18: the Two tiles tab shows its own two-colour picture (tile A warm, B cool) and "· 2 tiles" for the 22 one-tile kinds; the Never repeating pictures are drawn from straight sides. |
| I11 | A link preview card: tags, a 2-second looping GIF (a pointer pushes one edge, every copy follows), a still PNG (owner, 2026-12-18; `reviews/I11-preview-card-plan.md`, `reviews/I11-animator.md`) | S-M | Pushed 2026-12-18: `tools/make_preview.py`, `assets/preview.gif|png` (the video dropped, owner), tags in `src/page.html`, check `preview card`. Seen working in real Discord by the owner 2026-12-19 (one og:image and twitter:image, both the GIF). |
| I1 | An ideas box: people using the app can send suggestions (see "Asked for later" below) | S | Built and pushed 2026-12-16: "Suggest an idea" in the menu, the phones' Menu and Find anything opens the Ideas category of GitHub Discussions (turned on by the owner the same day). Also a one-time note beside the view bar after a minute of use on a first visit (owner's ask) |
| R3 | Retire the old side menus: everything found only there gets a place in the new design (`reviews/R3-old-menus.md`) | M-L | Reviewed 2026-12-13, choices made. Done and pushed: steps 1 to 4 on 2026-12-13, 5 to 7 on 2026-12-14 |
| I13 | New starter designs for the recent kinds of repeat, under More starters (owner, 2026-12-19; `reviews/I13-new-starters-plan.md`) | S-M | Built 2026-12-19, pushed: Whirlybirds, Cogwheels, Clover, Argyle, Beehive, Water lilies (`tools/new_starter_designs.js`, `29a3-new-starters.js`). |
| I12 | Holiday wrapping paper gallery: nine holiday-themed designs under New, in a second gallery (owner, 2026-12-19; a coworker said the sculptor would make good wrapping paper) | S-M | Built 2026-12-19, pushed: `tools/holiday_designs.js`, `29a2-holiday-data.js`, check part `starter designs` covers them. Fir trees, Snowflakes, Star of David, Rangoli, Lucky coins, Pumpkins, Easter eggs, Balloons, Hearts. Galleries on the New sheet now fold out (heading rows, state remembered; Cats, Pinwheels and Neon always shown, More starters and Holiday folded); phase 16 follow-ups: a switched-off sculpt tool is no longer left picked, search placeholder reworded. |
| I3 | Review the starter designs under New: they look wonky (see "Asked for later" below) | S-M | Done and pushed 2026-12-13: nine new ones, three rows of three |
| I4 | Our own button designs: a full set of icons drawn for this app (see "Asked for later" below) | M | After R3, I5 and I6, so every button is in its final place (owner, 2026-12-13) |
| I5 | The hot ring: a small palette to drag about on the drawing, eight slots of your own (see "Asked for later" below) | M-L | Designed 2026-12-13, mockup `mockups/hot-ring.html`, choices made. Step 1 (paint slots, storing, dragging, folding, Q) done and pushed 2026-12-14. Step 2 (shaping slots, hold Q or the pen's side button, own colour, lock) done and pushed 2026-12-14. Its look (D, `reviews/I5-ring-look.md`, after two rounds with the illustrator, UI designer and newcomer) built and pushed 2026-12-16 |
| I6 | Explore, built from the tiles themselves (`reviews/I6-explore.md`, facts in `reviews/I6-tile-properties.md`). In order: the eight characters; Take it apart; Fit my shape over every kind (with the triangle scale fix); Look, for one tile then for two. Wrap it was dropped after a paper test; the rest of the list there is for later | L, in parts | Designed 2026-12-13. Agreed by the owner as a step of its own: after the hot ring (I5), before the icons (I4). Step 1, the eight characters, built and pushed 2026-12-14; step 2, Take it apart, built and pushed 2026-12-14; step 3, Fit my shape over every kind (with the triangle scale fix), built and pushed 2026-12-14; step 4, Look for one tile and for two (`28h-look.js`), built and pushed 2026-12-14; it stands under the eight characters in Explore, as a tile with no changes is dull to look at (owner: a neat hook for the first minutes that wears off after a few goes, so no more effort on it). The paper test for Wrap it is made (`mockups/wrap-test.pdf`, by `tools/make_wrap_sheet.py`, which also checks that each tile covers its solid exactly once); kept as a record). **Wrap it is dropped** (owner, 2026-12-14): the seams are the tile's own curved edges, so the glue tabs fold awkwardly or come out too small, and the livelier the tile the worse it gets. Explore is done for now; next is the icons (I4) |
| I7 | The Make a brush window (`reviews/I7-brush-window.md`): step 1 = never lose the drawing, pick parts and move, resize and turn them, duplicate, stacking order, gap below zero so copies overlap, a switch for dots where copies turn or join, a bigger drawing area; step 2 = outline-only shapes, Spin copies, Make seamless, ready-made shapes, plainer names | M, in two steps | Owner's ideas, 2026-12-14, then a panel of three (illustrator, beginner, developer). **Step 1 done and pushed 2026-12-14. Step 2 done and pushed 2026-12-14.** |
| I2 | Review: would a standalone, downloadable app be worth it? (see "Asked for later" below) | S (review only) | For later (owner, 2026-12-13) |
| I8 | Drawing with objects: cut, copy and paste; more shapes and skewing; an object list with stacking order (see "I8" below) | M-L | Planned 2026-12-15, after the hot ring and the overall look (owner's ideas from redrawing the cat ears). Step 1 (cut, copy, paste, duplicate) built and pushed 2026-12-16. Step 2 split in two (owner, 2026-12-16): 2a (ready shapes, Corners) built and pushed 2026-12-16 (owner tried it: "great"); 2b (slanting, dragging corners) built and pushed 2026-12-17 (owner tried it: "so rad"); 2c (double-click an edge adds a corner, double-click a corner or Delete on a picked dot removes it) built and pushed 2026-12-17 (owner tried it: "feels great"); step 3 (the object list: names, eye, groups, restacking, move to layer) built 2026-12-17 (owner tried it: "insanely clean"), plus quick To top / Up one / Down one / To bottom buttons on the Select bar, pushed 2026-12-18 |
| R5 | Workaround review: find every `WORKAROUND:` comment, then replace each with a proper fix (see "R5: workaround review" below) | M-L | Added 2026-12-21 (owner). **Steps 1 and 2 done 2026-12-25, brought forward by the owner; five repaired on branch `claude/project-thread-1f2yo3`, waiting for his yes. Six left, one needs his choice: `reviews/R5-workarounds.md`** |
| R4b | Lightning review: where a formula fitted to the edge (Trefethen) could help, over the whole code (`reviews/R4b-lightning-review-plan.md`) | M, trials only | Added 2026-12-22 (owner). Planned, not started. Before phase 21 (owner agreed 2026-12-23) |
| I15 | A Text tool: type words onto the design, with ordinary fonts and the usual options (see "Added 2026-12-21" below) | S-M, in two steps | Added 2026-12-21 (owner). **Step 1 built and pushed 2026-12-22** (plan `reviews/I15-text-tool-plan.md`, CODE-NOTES "I15 step 1"); step 2 (letters as outlines) later |
| I16 | Gradients easier to colour: picking a colour for an end did not take; a clear way to colour the end you picked (see "Added 2026-12-21" below) | S | Added 2026-12-21 (owner). **Built and pushed 2026-12-21** (owner tried it in Firefox: "looks great"; second try after the owner's video: the colour field and lightness bar now count too; reproduced: after a fill a palette colour changed the box but not the drawing, and the end handles did not highlight a colour; now they do, with a ring, a "Colours you choose go to" line and Choose colour; CODE-NOTES "I16") |
| I16b | Gradients opened again: an older gradient gets its handles and colours back (double-click it with Select, or Edit gradient on the Select bar), edited where it lies | S | Owner 2026-12-21: "can we ever click off a gradient then reclick it to edit it as if it were freshly created again?" Built and pushed 2026-12-21 (CODE-NOTES "I16b"). A double-click with Fill was left out: its first click already makes a new fill |
| 23 | Platonic solids: the Ball view's idea on a tetrahedron, cube, octahedron, dodecahedron and icosahedron (see "Added 2026-12-22" below) | M-L, scope first | Added 2026-12-22 (owner). Scoped 2026-12-25 (`reviews/23-solids-plan.md`); the owner agreed to all three steps. Step 1 (look, turn, save a picture) live since 2026-12-25 (owner: "Yes, continue"). The first part of step 2 (Push, Grow, Carve, brushes, eraser, shapes, Stamp, Fill, Pick on the solid) built, waiting for the owner to try, not live. Left of step 2: Select, Text, Curves, photos, right click. Then step 3, the paper kit, on the bauble's sheet maker (`32f-paper-sheet.js`, branch `claude/project-thread-6a3rw7`). Alongside phase 22 (owner agreed 2026-12-23) |
| 22 | Bauble kit: the Ball view saved as a flat cut-and-fold sheet (see "Added 2026-12-21" below) | M-L, research first | Added 2026-12-21 (owner). Built 2026-12-25 on branch `claude/project-thread-6a3rw7`, waiting for the owner to try it; plan `reviews/22-bauble-kit-plan.md`. Not done: seams lined up with mirror lines, a page to colour in, domed ends |
| 24 | First-time tour: a short walk through a few features, one lit-up button at a time (see "Added 2026-12-23" below) | M | Added 2026-12-23 (owner). Built and pushed 2026-12-24 |
| 26 | Pentagons: a set with all 15 families of tiling pentagon, the owner's picket first (see "Added 2027-01-01" below) | L, in steps | Added 2027-01-01 (owner: "Add it"); after the dashed lines (`reviews/26-crisp-edges-plan.md`, step 2) |

The full plan, with causes of the two bugs and the trade-offs for curves and new tiling types, was
agreed on 2026-12-04. Notes per phase are added below as each one finishes.

## I8: drawing with objects (owner's ideas, 2026-12-15, from trying to redraw the cat ears of the Cats starter)
Facts first: an "object" is already there. Every stroke or shape is one recipe, shared by all the copies it touches, and
Select picks whole recipes. The order of `S.art` is the stacking order (newest on top) inside a layer. Select's moves are
already general maps (`affineRecipe` takes any affine), so skewing needs handles, not new drawing code.
Owner asked (side question): yes, everything in a higher layer sits above everything in a lower one. Layers are drawn
whole, bottom to top; a blend mode changes how an upper layer mixes in but not the order, and the Old painting is always at the bottom.

In this order, cheapest and most useful first:
1. Cut, copy, paste and duplicate (S-M). Ctrl+X, Ctrl+C, Ctrl+V and Ctrl+D on what Select holds; paste lands under the
   pointer (else where it was), picked, so it can be moved at once. Works between designs (kept for the visit, and in
   localStorage so another tab can paste). Pasting into another kind of repeat keeps the shape as drawn on screen.
   Leaves typing in text boxes alone. One Undo step each. Through COMMANDS (35), so keys can be changed.
2. Shapes you can make exactly (M).
   - Corners by clicking: a Polygon shape where each click adds a corner and a click on the first (or Enter, or a double
     click) closes it. This is the answer to the scalene triangle: three clicks. Outline or filled, like the others.
   - Ready shapes: triangle, regular polygon (3-12 sides), star, rounded rectangle; drawn by dragging like the rectangle.
   - Skew in Select: drag a side handle along its side (or Ctrl+drag) to slant; Alt+drag a corner to move just that corner
     for shapes made of corners. Stamps stay unslanted (they only scale and turn, as now).
   - Afterwards, a shape's corners can be dragged (like Curves' points) while it is picked.
   Split in two (owner, 2026-12-16). **2a built and pushed 2026-12-16** (`08i-corner-shapes.js`): Triangle and Rounded rectangle dragged corner
   to corner (Shift: a square box; Roundness slider), Polygon (Sides 3-12) and Star (Points 3-12, inner points at half the size) dragged
   out from the middle to a corner (Shift: 15-degree steps), and Corners: a click per corner, closed by the first corner, a double click
   or Enter; Backspace or Undo takes a corner back, Esc drops them, another tool drops them. All saved as recipes that already existed
   (closed line, or a fill with one loop), so no file change. Filled shapes keep the Effect (Neon looked at by eye, Metallic not tried). While placing corners, the shape so far is
   drawn on the copy you click on only (an overlay, not paint); it lands on every copy when finished. **2b built and pushed 2026-12-17** (`08e-select.js`): a small handle in the middle of each side of the Select box slants the picked strokes (the far edge stays, the near one slides by the drag along it; Ctrl also stretches across); stamps never slant (they keep their shape and size and only follow); Alt+drag a box corner pulls just that corner (straight edges stay straight) for shapes made of corners, otherwise it says what Alt does and resizes; one picked polygon, star, triangle, Corners shape or rectangle shows a dot on each corner and a dot moves that corner alone (Shift: 15-degree steps; a rectangle becomes a closed line or fill of four corners on its first corner change). No file change. **2c built and pushed 2026-12-17** (`08e-select.js`): with one shape made of corners picked, double-click (or double-tap) on its edge adds a corner there (hold and drag the second press to place it), double-click a corner takes it away (three at least, 72 at most), click a corner dot then Delete takes just that corner (Esc lets go of the dot first); a hollow dot shows where a double-click would add one.
3. The object list (M-L): a pop-up (button on the Draw bar, key to toggle) listing the objects of the layer in use, top first,
   each with a small picture and a name ("Filled ellipse", "Vine"); click picks it (Shift adds), double click renames, an eye
   hides one. Bigger paintings: the list shows the latest 200, with search by kind or colour.
   3a. Stacking order: drag in the list; Ctrl+] and Ctrl+[ one step up and down, Ctrl+Shift+] and [ to the top and
   bottom (the plain [ ] stay pen size); "Move to layer" in the list. Order changes are one Undo step and saved, as the
   order of `S.art` already is.
   Needs a mockup first (where it sits, phone sheet); names and hidden objects add an optional field to the save format.
   **Step 3 built 2026-12-17** (`08j-objects.js`, `17i-objects-panel.js`; mockup `mockups/objects.html`, two review rounds in
   `mockups/objects-round1.md`, plan `I8-step3-plan.md`). `#objectsBtn` ("Objects") after Layer on the paint bar, `#pbObjects` on phones, key L; a pop-up
   (`POPS.objects`, a sheet on phones) for the layer in hand, top first (the latest 200, a search covers all): picture, name (own, or colour
   and kind, numbered from the bottom when alike), kind, eye. Click picks with Select on the copy nearest the middle (Shift adds), double-click
   renames, the grip drags a row, buttons To top / Up / Down / To bottom / Move to layer / Group / Ungroup (keys Ctrl+Shift+] , Ctrl+] , Ctrl+[ ,
   Ctrl+Shift+[ , Ctrl+G, Ctrl+Shift+G, working whenever Select holds objects). The eye hides an object in every copy and every picture, SVG and
   export (not in files and links, which keep it hidden); the Share window says how many were left out. Groups: a tap on a part picks the
   whole group, a double press picks one part. Recipe fields `nm`, `hd`, `gi`, and `design.art.gn` for group names. The answers to the
   open questions: groups yes, in the first build; hidden objects are left out of exports.
   Not done: lock, a Duplicate row action, opacity on the canvas.

- Night tiles in the aperiodic editor (dark tiles so Neon doodles pop), like the tile editor's switch (asked 2026-12-12).

## Next ideas agreed (owner, 2026-12-20)
**18d step 1 (strips: Hop and Step) built and pushed 2026-12-20.** **Step 2 (the other five kinds, all seven friezes) built and pushed 2026-12-23** (`reviews/18d-strips-step2-plan.md`). Left: rings and long pictures (step 3).
**Step 3 (rings and long pictures) built and pushed 2026-12-23** (`reviews/18d-strips-step3-plan.md`, CODE-NOTES "Phase 18d step 3").
Order, latest (owner agreed 2026-12-23): pen points and hairlines, strips, Magic Eye (19b), 20, lightning review (R4b), 21, R5, then 22 with 23 beside it. Earlier wording:
Order (owner, 2026-12-21: gradients and text first if easy enough, the bauble kit later): I16 (gradients), then I15 step 1 (text), then strips (the last part of 18), then 19, then 20, then the maths review (R4), then 21, then 22 (bauble kit). Strips come first because rows and sideways repeats are also what 19 needs.

### Strips with no height limit (M, scope first; with step 2 or 3 of the strips)
Owner, 2026-12-20: "put a point in the roadmap to figure out a way to do strip wihtout limiting the height". Today a tile can reach one tile height above and one below its start, because the empty space kept for it is that big, and then it says it stops.
- **To try first: space that grows by itself.** When a push reaches the limit, add more empty rows above and below and carry on. The tile, its paint and Undo stay as they are; only the number of rows is new, so the file must store it (leave room for that before strips go live).
- Watch: speed (every push looks at all the empty space too: measure at 3, 5, 9 and 17 tile heights, Fine detail; skip rows of air the push cannot reach), memory in Undo, share link length (runs of air must pack small), and a sane end stop far beyond what fits on a screen.
- Another way if that is slow: do not store air at all, only the cells the tile owns. Truly no limit, but it touches the model that everything rests on.
- Also: Fit should follow the tile as it gets taller, and the view should make room.
- **Built and pushed 2026-12-23** (`reviews/18d-strips-height-plan.md`, CODE-NOTES "Phase 18d, strips with no height limit"): space that grows by itself, up to 8 extra tile heights; no speed cost.

### Phase 19: Magic Eye pictures (stereograms) (S-M)
Owner: "with the strip repeating idea, would we be able to do stereograms?" and "would there be ways we can help users make magic eye pictures in the app? or would that be far too fiddly", then "alrighty, put it in the plan".
A Magic Eye picture is a pattern that repeats sideways, with the repeat a little narrower or wider where something should look nearer or further. Any design here can be turned into one at the end; nobody paints depth by hand.
- **19a, test picture first (S).** From Cats, outside the app: a big cat hidden in the cats. Only the owner can judge it by eye. Stop here if it does not look good, above all round the hidden shape's edges.
- **19b, the maker (S-M)**, in Share and save. Three choices: what to hide (your own tile, heart, star, a typed word, something you draw), how deep (one slider), save (screen or print size). The app does the rest: a sideways repeat whose colours match
  (as `spGood` finds for the spiral), a comfortable repeat width (2 to 3 cm, always under the gap between the eyes, about 6 cm), depth kept within what eyes can join, a warning when the design is too plain with an offer of light speckle, two dots above the picture, and **Show me** to reveal the shape.
- **19a passed (owner, 2026-12-22 and 23).** 19b gets a look switch, **Gentle / Deep / Speckled** (owner: "a toggle for when a user makes a magic eye pattern to choose between gentle, deep and speckled"), Gentle to start with, plus the picture
  shown full screen with a size control so nobody has to print it. Values and the owner's words: `mockups/magic-eye/NOTES.md`, "Verdict".
- **Floating rows**: the simpler kind, each row of tiles at its own depth. Goes with strips.
- **19b built and pushed 2026-12-23** (CODE-NOTES "Hidden 3D pictures"; plan `reviews/19b-hidden-picture-plan.md`); the owner has not tried it yet. Step 7 of the plan (moving the pattern under the shape) measured and left out.
- **19c, Your picture (plan `reviews/19c-your-picture-plan.md`, built 2026-12-23, fix pass and pushed 2026-12-24)**: a seventh thing to hide, the outline of a picture of your own, with How much, Swap and a brush (CODE-NOTES "Hidden 3D pictures: Your picture").
- **19d, ready-made ones (S)**: three or four that are known to work, to learn the trick on and then swap in your own design or shape.
- Checks: the hidden depth worked back out of the saved picture matches the one put in; no colour seams. Not for everyone: some people cannot see them, so nothing else may depend on it.
- Left out on purpose: painting depth by hand, and drawing on the picture while it is in 3D.

### I14: Further reading, and credit for published ideas (S; built and pushed 2026-12-20)
Owner: "if we end up using anyone's published ideas, be sure to credit them in a tasteful manner, perhaps we should do a "further reading" section in the top right menu?"
- **Further reading** in the top right menu, the phones' Menu and Find anything: one quiet window, two short parts. **Ideas this app builds on** (who, what they found, in one plain sentence, and a link) and **If you want to know more** (books and pages for the curious, marked easy or deep). Links open in a new tab; works with no connection apart from the links.
- A small "Where this comes from" line in the "i" note of a view or tiling leads to its entry. No names on the drawing itself or in saved pictures.
- Honest wording: "builds on" only for what we really used, "also worked on this" for the rest. Say nothing that sounds as if they approve of the app. The README gets the same list.
- Every name, year and link is opened and checked before it goes in. First list, to check: the hat and spectre (Smith, Myers, Kaplan, Goodman-Strauss); Penrose; Ammann and Beenker; Fedorov and the 17 kinds; Kepler and the other names already on the Repeat cards; Escher;
  de Smit and Lenstra (the map behind Print Gallery) and Kaplan's spiral post (Spiral view); von Gagern's thesis "Creating Hyperbolic Ornaments", von Gagern and Richter-Gebert 2009, Montag, Reinhardt and Richter-Gebert 2025, Dunham (the disc);
  later Chen and Kim 2025 if photos bend with their formula, and whoever Magic Eye pictures turn out to rest on.
- Feeds phase 20: explainers link here for their sources.

### Phase 20: explainers, and the app in a classroom (M-L, in steps)
Owner: "also include in the plan some effort to putting in more explainers and such in case this ever gets used in a classroom, it would be nice to have more pedagogical elements".
What is there already: plain and proper names with an "i" note on every Repeat card (I10), Explore with its eight characters, Take it apart, Fit my shape and Look (I6), marks for matching edges, turning points and mirrors, the colouring page and print kit. Earlier notes from a
teacher's point of view: `reviews/R1-experience.md` (the teacher's parts) and `reviews/R2-batch-B-plan.md` (slow classroom computers).
- **20a done 2026-12-24** (`reviews/20-panel/`): all five put the same two first: the edge explains itself as it moves, and no tile is lost without a word. Steps and wordings: `reviews/20b-edges-speak-plan.md`. As asked:
- **20a done 2026-12-25, waiting for the owner's yes: `reviews/20-explainers-plan.md`**, drafts in `mockups/explainers.html`. It changes 20c (the four challenges below were dull) and puts one whole lesson before the challenges.
- **20a, plan it with a panel (S)**: a maths teacher, an art teacher, a 12-year-old, a newcomer and someone who runs a museum workshop (the owner likes panels of characters), starting from what is there. Decide ages, which ideas to teach and in what order, and what a lesson of about 40 minutes looks like.
- **20b, "What am I looking at?" (S-M)**: a short explainer for each thing on the screen, opened where it is used and never in the way. Show it on the person's own tile, moving, with a sentence or two: why there are never gaps, what a slide, turn, mirror and flip-slide do, why there are exactly 17 kinds, why some patterns never repeat,
- **The pattern shows how it is made: built 2026-12-30, tried by the owner ("i like it") and pushed 2026-12-31.** Owner: "each pattern gets a little animation on the user pressing explain, where the primary outlined tile shows with successive animations how it gets to each other tile, somewhat exaggerating (but not heaps, just a tasteful and playful amount)". It replaces the idea of highlighting things to click. Plan: `reviews/20c-show-how-plan.md`.
- **One symbol for "which way up, and flipped or not": the sitting cat (owner chose it 2026-12-30: "i too love the sitting cat, send that badboy").** The December icon panel (illustrator, newcomer, UI designer) judged eight marks and drew their own; finalists in `mockups/direction-symbol-finalists.png`. Drawn by the illustrator: ears up, flat base, tail one way and face the other; changes 25% when flipped, the old bird 11%. Goes into the "?" animation and the Repeat menu's pictures together. Then a small sweep (S): every other place that shows direction or handedness (the eye on the explainer cards' tiles, printable sheets, any lesson) uses it too, one drawing in one place. The creature with eyes stays the mascot; the cat is a sign that means something.
  what the spiral, the ball and the disc do to the pattern (and why a flat map of a ball must stretch), how a Magic Eye picture works.
- **20c, small challenges (M)**: "Make a tile with a quarter turn", "Find every turning point", "Which kind of repeat is this?", "Can you make two tiles that fit?". The app can check most answers itself. Hints before answers, no scores against other people.
- **20d, for the teacher (M)**: a link that opens one set task with nothing else in the way (the `#class` idea from R1), a way to hand work in (a named link or file), printable sheets (colouring page, cut-out tiles, answers), and a one-page guide with lesson ideas.
  - **Clean edges (2026-12-31, from the visitors): pushed 2026-12-31** (owner: "Start on the edges", "push it live once the checks pass"; plan `reviews/20h-clean-edges-plan.md`). New tiles start smooth, Smooth step turns the setting up, fills follow the edge.
  - **Three first-time visitors (2026-12-31, `reviews/20e-three-visitors.md`), and the first fixes from them: pushed 2026-12-31** (owner: "Start on both", "push it live once the checks pass"; plan `reviews/20f-visitor-fixes-plan.md`). A livelier first screen with a big Surprise me: built and pushed 2026-12-31 (`reviews/20g-first-screen-plan.md`). Not started, the owner's choice: staircase edges after a push; maths words beside slide, turn and flip; pausing the "?" show; the long link. (Taps that close a panel and also paint: fixed 2027-01-01, `tapShut`.)
  - **Cut-out tiles, the printable sheet: built and pushed 2026-12-31** (`reviews/20d-cut-out-sheet-plan.md`). The dares wait: too like "Moved how?", which the owner found dull.
- Rules: no accounts and nothing collected about pupils; works on slow laptops, tablets and by keyboard; readable words, with the proper maths word beside the plain one; every fact checked against a source; explainers can be switched off and never interrupt drawing.
- Best tried with one real teacher or class before 20c and 20d are finished.

### R4: the maths review (M: a big search, then a short list to build from)
Owner: "maybe chuck another review into the roadmap, this time a maths review. we'll do a big literature search for papers that cover both the maths and the coding up of the maths and see if there's any efficiencies or shortcuts published that we cna take advantage of".
- **First, our own list (Opus).** Every piece of maths the app does, what it does now, how long it takes (from `tests/bench.py` and `bench_real.py`) and what is weak: pushing without folding, keeping a tile in one piece, outlines and smoothing, curves and the crossing test,
  fitting to a shape, matching edges, symmetry lookups, colouring neighbours, trimming strokes to tiles, the spiral, ball and disc maps, the never-repeating tilings (the spectre patch runs out when zoomed right out), photos that bend, print and 3D files. Searching without this list finds interesting papers, not useful ones.
- **Then the search (Sonnet or Haiku helpers, one per area)**: papers that give both the maths and how to code it. arXiv (geometry, graphics, combinatorics), computer graphics journals, the Bridges conferences, theses, and the authors' own pages and code. Each find noted with: what it would replace, what we would gain,
  how closely it was read, its link, and the licence if there is code (no code is copied without asking the owner).
- **Then the owner fetches what we cannot** (owner, 2026-12-20: "include me in that workflow, as i should be able to source pdfs of papers that the agents can't retrieve"). The helpers never guess at a paper they could not open: they mark it "not opened". First look for a free legal copy
  (arXiv, the author's page, a university library). Then one wish list for the owner, at most about ten, best first: title, authors, year, link or DOI, what we hope it holds, and how much it matters. The owner saves the PDFs in `D:\html tools\monotile_process_archive\papers\` (outside the repo: they are never published
  or committed, and never uploaded anywhere) and says so; a second, shorter list may follow from their references. No passwords or cookies are needed. Work on the rest goes on meanwhile; a paper that cannot be had is listed as such.
- **Then check and choose (Opus)**: read the promising ones at the source, try the best few in small scripts timed against what we have. Keep one only if it is faster, truer or simpler by measurement. "What we have is fine" is a good answer and gets written down too.
- Result: `reviews/R4-maths-review.md` with three lists (worth doing, maybe, not for us) and sizes. The owner picks. Anything used goes into Further reading.
- Already known, so not searched again: `reviews/18-explore-literature.md` and the second search (spirals, discs, photos that bend). Do it at the start of a fresh weekly limit, as wide searches use a lot of it.

### Phase 21: a livelier disc (M, in steps; after R4, which may change how)
From a play with the authors' own playground (https://mathvisuals.org/Hyperbolization/, Opus 2026-12-20), which the owner asked about. Credit: Montag, Reinhardt and Richter-Gebert 2025 (already in Further reading; add the playground link).
- **21a, "how many meet" as a slider (S-M)** (built 2026-12-30, joined copy, not pushed) in place of Many meet and Even, moving in steps that fit the design. Try our short series on more corner shapes first; where it fails, their settling method (each dot moves to the middle of its neighbours until all is still).
- **21b, flow between arrangements (S)** (built 2026-12-30: the new disc opens from the middle over the old one): ours jumps; theirs flows because the old answer is the first guess for the new one.
- **21c, swirl (L, scope first)**: drag a point on the disc and the pattern shears while still fitting. The most playful thing there, and the hardest: drawing and selecting must follow the twist.
- For phase 20: fade from the picture to a black and white checkerboard of the hidden triangles, and the slowed-down net that relaxes into shape, as explainers.

## R5: workaround review (owner, 2026-12-21)
Owner: "put a point in the roadmap to review all workarounds left (tagged by explainer comments) and implement proper fixes for them rather than doing workarounds in the first place."
**When.** After R4 (maths review) and phase 21, and before Chapter 2 (three or more tiles). Chapter 2 rests on the same drawing and tile-edge code, so cracks should be fixed before it is built on. If a workaround starts causing visible bugs earlier, pull this forward.
**Rule from now on.** New work fixes causes. A workaround that cannot be avoided gets a `WORKAROUND:` comment (what it works around, why not fixed now, what the proper fix is) so one search finds them all.
**Steps**
1. **Collect (S).** Search `src/js/`, `src/page.html`, `build.py` and `tools/` for `WORKAROUND:`, and also for older comments that explain a workaround without the tag (words like hairline, seam, "so no gaps show", "rounding put", "for now"). Write the list to `reviews/R5-workarounds.md`: file and line, what it covers up, the real cause, the proper fix, size (S/M/L), and what could break.
2. **Group by cause.** Many are one problem seen in several places, so fix the cause once.
3. **Choose (owner).** Each one: fix now, keep (explain why it is really the right answer, then drop the tag and reword the comment), or leave for later.
4. **Fix one cause at a time.** Checks and timings before and after, one commit each, stop for the owner to try it (the usual way of working). The old workaround and its comment are removed in the same commit as the fix. No tagged comment should be left over unless the owner chose to keep it.
5. **Close out.** A final search shows no unexplained `WORKAROUND:` left. Add a check that fails if a new untagged copy of a known workaround appears, where that is practical.
**Known so far (found 2026-12-21 in a partial read, first 41 of about 83 files in `src/js/`, not yet checked in full).** Not tagged yet; the first job of step 1 is to find the rest.
- Anti-aliasing seams between tiles, patched in several places: ~~a hairline stroke in the fill colour (`07-drawing.js`, tile fill)~~ (fixed 2026-12-23, R4a: fills are added; the never-repeating editor's own hairline in `27b` remains, see CODE-NOTES R4a), additive `lighter` blending of neighbouring copies' strokes (`07-drawing.js`, art), moving mesh triangles grown by 0.7 px so no hairline gaps show (`08b-strokes.js`, bend), and fills grown two rings past the outline (`08b-strokes.js`, fill). One cause, so look for one proper fix (for example drawing the whole pattern from the shared edges, or one combined path per colour) before touching each place.
- Rounding at tile edges: a point just outside every copy goes to the nearest one (`02d-grid-fixed.js`, point lookup). Check whether exact integer edge ownership would remove the need.
- Watch: speed. Fixes must keep the frame-time targets from R2 and the paint phases.

## Added 2026-12-21 (owner)
Owner: "alrighty, i've got a couple more features for the roadmap, one of which is hopefully very easy,
1) (easy) text button with standard font selection and editing options
2) make gradients more intuitive, for some reason when i clicked an end point and then scrolled down to click a colour from the colour pallette it wouldnt select. maybe add a button?
3) export for the ball mode so you can make christmas baubles with the basic premise of taking a small cut out of the top and bottom to remove the singularities (this is where the attachment points of a bauble would go anyway) and then flatten it with dotte lines to guide where the user can cut and fold it back into a ball, maybe like interrupted sinusoidal projections? this is one we can research a bit on"

### I15: a Text tool (S-M, in two steps)
Order (owner, 2026-12-21): before the strips if easy enough. Judged so for step 1 only.
- **Step 1 (S, before the strips)**: the tool, fonts and options below, on screen, in pictures and in the SVG (with the font named), saved and shared, as an object. **Step 2 (S, later)**: letters turned into outlines for the print kit, laser and 3D files, and checks in the Spiral, Ball and Disc views.
- A **Text** button among the paint tools: tap the design, type, and the words repeat with the tile like any other paint.
- Options: font (the ones every computer has: a plain, a serif, a rounded, a typewriter and a handwriting style, so a saved design looks the same elsewhere), size, bold, italic, colour, line spacing and alignment. Double-click to change the words later; it moves, turns and resizes like any object (I8), shows in the object list, and goes into Undo.
- Honest catch: "easy" for plain text on the screen, a bit more for the rest. Keep it a new recipe kind in `S.art` (lattice coordinates, read by `artRead`) so it repeats, saves and shares; `svgRec` must write it into the SVG too. Text in an SVG or 3D file needs the font on the other computer, or the letters turned into outlines: decide which (outlines are safer for the print kit and laser).
- Watch: fonts differ a little between computers, so the same design may look slightly different on a phone. Check it in the Spiral, Ball and Disc views (letters bend like the rest).

### I16: gradients easier to colour (S; a bug first; next, before the strips)
- What happened: with an end of a gradient picked, scrolling down and clicking a colour in the palette did nothing to that end.
- First look at the code (2026-12-21, not yet reproduced): a palette colour only goes to a gradient colour when the box is in its own-colours state and one of its colours is highlighted (`gradTakesInk`, `17d`). The two end handles on the drawing move the ends but do not highlight a colour; only the stops in between do. So picking an end on the drawing and then a palette colour can miss. Reproduce it in the browser, then fix the cause (no workaround).
- Then the owner's idea: a clear button by the gradient, such as **Colour this end** (or the picked end showing a colour square that opens the colour picker), so it is plain which end the next colour goes to. Also: picking an end on the drawing highlights the matching colour in the box, and the palette scrolls into view or sits next to the box so no scrolling is needed.
- A check that picks each end (on the drawing and in the box), clicks a palette colour, and finds the colour in the gradient.

### Phase 22: Bauble kit, the ball made flat to cut and fold (M-L, research first; later, after phase 21, owner 2026-12-21)
- The idea: the Ball view turned into a paper (or card) sheet. A small round cap is cut out at the top and bottom (the two poles, where the pattern pinches to a point and where a bauble's hanger and bottom go anyway). The rest is laid flat in petals (gores) joined along the middle, with dotted lines to cut and fold, so it glues back into a ball.
- The owner's hunch, interrupted sinusoidal maps (as in Goode's world maps), fits: a ball cut into N petals that stay joined at the middle line. More petals = rounder ball, more cutting.
- **Research step (S)**: which flat layout gives the roundest ball for the least fuss: petals joined at the middle (sinusoidal), petals from one pole (like a beach ball or a globe), or shapes from the pattern's own symmetry (a ball tiling's faces, as polyhedron nets). Look at globe-gore makers and paper bauble guides, and credit what is used (Further reading). Also: glue tabs or not, hole sizes for the caps, card thickness.
- Then a paper test (as for Wrap it in I6, `tools/make_wrap_sheet.py`): print, cut and fold one before building it into the app. Only the owner can judge the result.
- **Paper test no longer holds this up (owner, 2026-12-23):** "dont be overly cautious here, if there's strong testimony online for printed patterns that produce smooth enough ball foldings then we can go for it". Found, so go: `reviews/22-bauble-research.md`, "What makers say". The owner may still fold the test sheet and tell us what to improve.
- **Then the maker**, in Save and share next to the print kit: petals (slider), cap size, tabs on or off, paper size (A4, Letter), outlines as solid lines to cut and dotted lines to fold, as a PDF or SVG at true size. The pattern on each petal comes from the same map as the Ball view, so it matches across the seams.
- Watch: the pattern stretches near the poles (the caps hide most of it), and seams cut through tiles: lining the seams up with the pattern's own mirror or turn lines would look best where the tiling allows it.

## Added 2026-12-22 (owner)
### R4b: the lightning review (M, trials only)
Owner: "put a plan in to review lightning method for all possible applications in our codebase". Plan: `reviews/R4b-lightning-review-plan.md`.
- Ten places judged one by one. Best hopes: Circle Limit in any shape, and disc arrangements our short formula cannot reach. Also looked at: paint that follows the tile, the ball and solids, bending photos.
- It includes a fair race against averaging (the Neandertal method) on the same heart and cat. No app code changes.
### Phase 23: Platonic solids (M-L, scope first)
**Scope step done 2026-12-25: all five solids work. Plan, table of kinds and numbers: `reviews/23-solids-plan.md`.** Step 1 (look, turn, save a picture) built and live 2026-12-25: CODE-NOTES "Phase 23 step 1".
Owner: "new idea to add to roadmap, ball mode but with platonic solids".
- The idea: beside Ball in the Curved view, the pattern wrapped on one of the five solids, to turn round, draw on and save as a picture.
- **First thoughts (Claude, not checked yet).** Faces are flat, so tiles need not stretch as they do on the ball; the question is whether the pattern joins up over the edges and round the corners.
  Triangle patterns with the right turns look natural for the tetrahedron, octahedron and icosahedron, and square ones with quarter turns for the cube. The dodecahedron is the hard one: regular pentagons do not
  fit a flat repeating pattern, so it may need stretching, or be left out.
- **Scope step (S):** which of our kinds of repeat fit which solid with no break in shape or colour, and what to say for the rest; a rough picture of one solid for the owner to judge.
- **Then the view (M):** turning it by hand, drawing and sculpting on it if the Ball's tools carry over.
- **Then a paper kit (S-M):** solids unfold flat exactly, so they should be easier to cut and fold than the bauble (phase 22). Share its sheet, tabs and page sizes, and look at "Wrap it" (I6) first.
- **First paper found (2026-12-22, read in part: the table and rules):** B. G. Thomas and M. A. Hann, "Fundamental Principles Governing the Patterning of Polyhedra", IASDR conference, Hong Kong (year to confirm),
  https://www.sd.polyu.edu.hk/iasdr/proceeding/papers/Fundamental%20Principles%20Governing%20the%20Patterning%20of%20Polyhedra.pdf . It answers most of the scope step. Kinds that go round each solid regularly:
  **tetrahedron** p2, cmm, p6, p6m; **octahedron** p3, p3m1, p31m, p6, p6m; **cube** p4, p4g, p4m; **icosahedron** p6, p6m; **dodecahedron** none as it is: they adapt the Cairo pentagon pattern.
  The turning points must lie on the solid's corners. It is about shapes, not tile colours: whether neighbours keep different colours is ours to check.
- To look at next: Pawley, 1962 (plane patterns on polyhedra, cited there); Schattschneider and Walker, "M.C. Escher Kaleidocycles" (not opened). The Neandertal paper itself says nothing about solids; the nearest thing it
  cites is Kopczynski and Celinska-Kopczynska, "Conformal Mappings of the Hyperbolic Plane to Arbitrary Shapes", Bridges 2019, https://archive.bridgesmathart.org/2019/bridges2019-91.pdf (read, text only: flat silhouettes filled with Circle Limit patterns, nothing on solids).

## Added 2026-12-23 (owner)
### Phase 24: First-time tour (M)
**Status: built, pushed 2026-12-24.** Plan `reviews/24-tour-plan.md`.

The owner's words: "First-time experience that walks through a few features: Switching patterns; Trying curved mode; Easy to turn off". And: "maybe it focuses on the thing it wants the user to click via a spotlight or visually blurring everything else".

Planner's notes (suggestions, to settle in the plan):
- Today's welcome note (`#hello`, 29b, shown once when nothing is saved) becomes the way in: "Show me round" or "No thanks".
- Four steps at most, each done by the person on the real control, not read: push an edge; switch the pattern (Repeat); try Curved; where to find more (Find anything). The step moves on when they have done it.
- Easy to turn off: a "Skip" that is always in sight, Escape too; it never comes back by itself, and the menu has "Show me round" to start it again.
- Spotlight or blur: try both as a mockup. A dimmed page with a clear hole round the button is likely smoother; blurring a moving canvas can be slow, so time it. The lit control must be the real one and stay clickable, and the pattern must stay visible while Curved is tried.
- Watch: phones (the controls sit in sheets), keyboard and screen readers, windows opening over the spotlight, people who ask for less motion, old saved designs left alone, and shared links (the tour must not cover the design that was sent).

## Added 2026-12-25 (owner)
### Three repairs from the second maths search (S each)
Owner: "Have a thread get to work on the repairs, and another doing a round 2 search as i want to be confident we've trawled for all we can".
**Built 2026-12-25 on branch `claude/project-thread-jsyd3e`; the owner said yes to going live, then paused all development before the last full checks. Not on `main` yet (see HANDOVER.md).** Smooth step keeps two tiles their size; share links about 40% shorter; Neon, Metallic and soft edges on iPhone and iPad. CODE-NOTES "Three repairs from the second maths search". Not tested: a real iPhone.

### Quicker sums (S)
Items 2 to 4 of the search for faster methods (paint following a tile, Fit my shape's look-up, the crossing test); no visible change meant.
**Built 2026-12-25 in the cloud, on branch `claude/project-thread-avasbu` on top of the three repairs; not on `main`, waiting for the owner.** CODE-NOTES "Quicker sums". Item 1, a push that flows, is not built: the owner has to try its feel first.

## Added 2027-01-01 (owner)
### Phase 26: Pentagons (L, in steps; after the dashed lines)
Owner: "have we got all the pentagonal tilings?", then "Add it". Today there are two, both fixed shapes to paint: Cairo paving (`xcairo`) and Daisies (`xfloret`).
Facts below are from memory (2027-01-01): **check each at its source before building or crediting.**
- 15 families of convex pentagon tile the plane; a computer-assisted proof (M. Rao, 2017) says there are no more. Family 15: Mann, McLoud-Mann and Von Derau, 2015.
- Families 1 to 5 can be laid with every tile in a matching position, which is how the editor works; 6 to 15 need one shape in two or three kinds of position that no symmetry swaps.
Steps:
1. The owner's picket (family 1; with the right proportions the third of the trio with Cairo and Daisies) and a good example of each of families 1 to 5, as starting shapes to adjust with straight sides and dashed lines. Find out which kind of repeat each needs, and which keep their rule while a corner moves.
2. Families 6 to 15 as exact shapes to paint, the way `02d-grid-fixed.js` does it. Settle first: whether each one's corners fit that way of storing shapes, or need rounding (then say so; no gaps either way).
3. Together as one **Pentagons** set in the Repeat library, each with a short note (family, who found it, when), credits in Further reading and README. Useful for teachers and for the owner's talk.
Overlaps phase 16's "same shape, placed two ways": plan them together. Sculpting families 6 to 15 is phase 16's job, not this one's.

### Curves on strips (M, scope first; after the dashed lines)
The owner tried straight sides on a strip and met "Curves are not ready for strips yet" (2027-01-01). Crisp edges suit borders and washi tape. The free top and bottom have no partner side, so they need their own handling (`02e-grid-strip.js`, `11c-curves.js` line 50). Also: "Strip of mirrors and half turns" and "Mirror strips + half turns" are too alike; make the two names easier to tell apart.

## Chapter 2 (owner, 2026-12-19)
- Three or more tiles under one repeat ("i think three tiles will be a chapter 2"). Not before the phases above are done.

## Reviews (added 2026-12-09, owner's request)
Two whole-app reviews, after the paint update (P13) and before phases 10-12.

Why there:
- Running them earlier would mean doing them twice. P8-P13 still add a lot: shapes, magic brushes, Neon and Metallic,
  Follow the thread, Same scribble, and aperiodic doodling. Each of those adds controls, and the effects are the
  heaviest drawing yet.
- After the paint update the app is complete enough to judge as a whole, so the redesign covers paint, sculpt, pattern,
  export, My designs and aperiodic together.
- Running them before 10-12 means the hexagon pairs, print kits and photo tiles are built on the cleaned-up layout and
  the faster code, instead of adding to what is being reworked.
- R1 comes before R2 so the speed review also measures the new layout. Both can also be brought forward at any time if
  the owner prefers.

### R1: UI review and redesign (L)
Status: step 1 (review) done 2026-12-12, in `reviews/R1-ui-review.md`. Owner: "even bigger rethink", experience first, looks later.
Step 2 (experience design) in `reviews/R1-experience.md` with grey-box sketches in `mockups/redesign.html`. Owner said yes to all five (2026-12-12): nothing to save (autosave into My designs),
the side panel goes, aperiodic joins the Repeat library, Follow the thread only in search and T, the keys table with changeable keys.
Batch 1 done and pushed 2026-12-12: designs kept as you go in My designs, Saved status, no questions before replacing (Undo note),
Save a version (Ctrl+S), Duplicate, Back up all designs.
Batch 3 done and pushed 2026-12-12: every tool with its name on the strip, the sculpt settings bar, visible focus ring, reduced motion.
Batch 4 done and pushed 2026-12-12: the Repeat library (button in the top bar; pictures, search, Detail and tile colours),
pop-ups for colours, brushes, Effect, Layers and reshaping a magic stroke; the side panel starts put away and is still one click away.
SVG brushes and stamps (owner, 2026-12-12; `R1-experience.md` section 11): done and pushed. Any brush saves as an SVG file and comes back
unchanged; any SVG drawing becomes a brush or a stamp of your own, placed upright with one click (drag while placing to turn it), in the tile editors and the
never-repeating one. One colour: it takes your ink. Several: it keeps its own, part by part changeable. Left out, and said so: text, pictures, pattern fills,
clips, masks, blurs; gradients become one plain colour and see-through parts solid. At most 400 shapes. Not tested: files saved by real drawing programs
(only hand-written ones using the same features), phones, browsers other than Chromium.
Neon's Solid middle (owner, 2026-12-12: "pure glowing dots or pure glowing bars"): done and pushed. 100 = the crisp tube as before, 0 = only
light. Lines, dots, shapes, magic brushes, stamps and the never-repeating editor. A neon line straightened by holding still now stays neon.
Right-click (owner, 2026-12-12: "toggles on things that have only two options"): done and pushed. A curve point smooth or sharp, Grow or Carve,
brush or stamp and the eraser, filled or outline, plain or gradient fill. Not tested: Macs, pens with a side button.
Batch 6 done and pushed 2026-12-12: every key in one list and changeable (click it in the shortcut window; Swap or Cancel when it is
taken; Reset), a search for everything the app can do (Ctrl+K, / or the magnifying glass; old names say where things went), hold a tool's key
for a quick errand, the approved keys table (G fill, U shapes, V select, O one tile, ' guides, R repeats, N night, Shift+R turn, F hide everything), the same keys in the never-repeating
editor, single keys can be turned off. Follow the thread left the strip (T or search). Not built: the quick wheel (planned for after batch 7; right-click now does the swaps), Shift+drag
to turn the view (Shift already squares shapes), ready key sets of other apps (any key can be changed instead).
Batch 7 done and pushed 2026-12-13: phones, fingers and pens. Toolbar with Sculpt, Brush, Eraser, Repeat and Share; a bar above it with the colour,
brush, effect and layers (or the four sculpting tools), each opening a sheet; Size and Opacity sliders at the left edge; a menu (top left) instead of More; the
quick wheel (hold a finger still, or a pen's side button); once a pen is used one finger moves the view, the pen draws even with a hand resting
on the screen, and its other end rubs out. Both can be switched off on the Move and view page. Left out: a finger held while the pen draws for a straight line
(a resting hand looks the same; Hold to straighten does it). Not tested: any real phone, tablet or pen (touches and pens were simulated in Chromium only), iPhones and iPads (Safari).
Batch 5 done and pushed 2026-12-13: never-repeating tiles in the same layout as the others. Push an edge on the drawing itself,
paint tools and Pan on the strip, a settings bar (Ready-made edge, Random, Curved, Edge in detail; hat slider), Night tiles, colours kept in
saved designs, One tile / Two tiles / Never repeating moved into the Repeat library. Last batch of the R1 redesign.
Afterwards (owner's ask): those three buttons are tabs, each showing only its own tiles; search covers all three.
Batch 2 done and pushed 2026-12-12: New sheet, name in the top bar, Share with Copy link on top, maker notes, export again,
links and codes for brushes, palettes and gradients, Make it mine. Fixed: Surprise me and Variations did nothing; New, Undo, Redo could write over the old design.
Research step in `reviews/R1-research.md` and a three-critic review, folded into `R1-experience.md` sections 8-9 (second round: accessibility, teacher, maker, engineer; batch order now 1,3,2,4,6,7,5): adds the quick wheel at the pointer, spring-loaded keys, pen rules, preview on point,
Duplicate, backups and lasting storage, "What moved", and a Creativity Support Index before and after.
Work like the earlier layout phases: review first, then a mockup for the owner to approve, then build.
1. Review (no change to the app):
   - Walk every page, tool, bar and window on desktop and phone, light and dark, in both editors (one/two tiles and
     aperiodic).
   - List crowding, unclear words, hidden or hard-to-find features, inconsistent buttons and spacing, tooltips that
     are missing or wrong, and touch targets under 44 pixels.
   - Note how many clicks the common jobs take: start a design, sculpt, paint, change the repeat, save, share, export.
   - Bring the findings to the owner as a short list, worst first. A sub-agent (Sonnet) can do an independent second
     look.
2. Mockup `mockups/redesign.html` (picture only, like `layout.html`), covering desktop, phone and aperiodic, light and
   dark. The owner approves it, or picks between choices.
3. Build in batches, one commit each. The frame checks (phase 3, 4 and 4b checks, tooltips on every control) are kept
   or updated in the same commit. Fingerprints must not change: this is a layout change, not a drawing change.

Hotkeys are part of R1 (owner, 2026-12-09). People who know other art tools should be able to use the keys their
hands already know.
- Review: list every key in both editors (tool keys, `[` `]`, X, M, Alt to pick, Space to pan, the number keys, undo
  and redo, the arrows and Delete with Select).
  - Compare them with the common ones in well-known painting and drawing apps. For example, B for brush, E for eraser,
    `[` `]` for brush size, X to swap colours, I or Alt to pick a colour, V to move or select, Space to pan,
    Ctrl+Z / Ctrl+Shift+Z, and R or Shift+drag to turn the canvas.
  - Note the clashes with keys this app uses for its own things. For example, V is One tile view, and 1-4 are the
    Sculpt tools.
  - Bring the owner a table: our key, the usual key, and a suggestion.
- Idea, key sets: a choice in the shortcut window ("?"), "Use the keys from...". It offers our own keys, plus one set
  for each of a few widely used kinds of art app. Choosing a set swaps the tool keys in one go.
  - Only the keys and the behaviour are copied. No other app's names, icons or look.
  - Keys that only this app has, like sculpting, the repeat kinds and One tile view, keep their own keys, or move to
    free ones where a set takes theirs.
- Idea, own keys: click a key in the shortcut window and press a new one. Clashes are shown, with "Swap" or "Cancel".
  Reset goes back to the chosen set.
  - Kept in `localStorage` (not in designs), so the same keys stay across designs.
  - The shortcut list, the tooltips that show keys, and the phone layout (no keys) all follow the choice.
- Checks: every set has no clashes; every action still has a key or a button; a changed key works after a reload; the
  tooltips show the chosen keys.
- Effort: the review fits in R1's review step. The key sets and own keys add about S-M to R1's build.

Open for the owner at review time:
- How far to go: a tidy-up, or a bigger rethink.
- Whether the side panel stays.
- Which art apps' key sets to offer.

### R2: Whole-app speed review and improvements (M-L)
Status: steps 1-3 done 2026-12-13, list in `reviews/R2-speed-review.md` (21 items, batches A-E). The owner picks the batches.
Batch A (items 1, 2, 3, 5, 11, 15, 16, 17) built 2026-12-13, done and pushed; B to E to come.
1. Measure (no change to the app):
   - Run all of `bench.py`, plus new rows where there are none: start-up time, opening a big file, autosave of a busy
     painting, export times, and memory used after a long session (heap size, number and size of cached pictures).
   - Do a slow-phone stand-in run with the CPU slowed down four times (Chrome's CPU throttling through CDP). This is
     not a real phone, and the notes will say so.
   - Profile the slowest cases in Chrome's performance profiler to see where the time goes, instead of guessing.
2. Known slow spots to start from (2026-12-09 numbers, script time; the 16 ms target):
   - painted push on pgg, pmg, p4g, p31m: p95 17-20 ms
   - pushing a busy painting on 3 layers: p95 about 20 ms
   - painting with a big brush size or in a big window (owner, 2026-12-11: "a slight bit slow on large brush size"); in a
     1600 x 1000 test window even the plain pencil costs about 14-17 ms a frame; letting go of a busy pattern-brush stroke
     about 23-39 ms (the deferred drawing of its pieces; the live layer could be reused instead of drawing it again)
   - letting go after pushing a busy painting on p6: about 325 ms
   - dragging a 50-stroke selection: 29-61 ms
   - smoothing a painted p6: 16-23 ms (morphPaint relaxation)
   - the aperiodic patterns zoomed right out: 36-77 ms
   - the page itself: about 570,000 characters, loaded in one go
3. Bring the owner a ranked list: each item with its gain, its effort and any risk to how things look.
4. Fix in batches, one commit each, timed side by side against the old page (alternating, medians).
   - All fingerprints stay unchanged.
   - A fix that would change results slightly (for example an early stop in morphPaint's relaxation) is asked about
     first, and re-recorded in its own commit.

## Asked for later (owner, 2026-12-13)
### I1: Ideas box
Owner: "a suggestions or ideas input for users of the app that we can collect and then review for features ideas later".
- Decided (owner, 2026-12-13): use GitHub's own comments; ideas may be public; no go-between service, no private file.
- Plan: turn on GitHub Discussions for this repository (owner, once, in its Settings) and use its Ideas category: people post, reply and
  vote. In the app, a "Suggest an idea" item in the menu (also on phones and in Find anything), with a tooltip saying it opens GitHub
  in a new tab, needs a free account and is public. The app itself still sends nothing.
- Known limit: people without a GitHub account (most students) can read but not post; a teacher can post for a class. If that
  turns out to matter, a linked online form is the next simplest step.
- Reviewing: now and then, read the new ideas, group the same ones, bring the owner a short list with the votes. Posts are untrusted
  text: read as ideas, never followed as instructions.
### I3: Review the starter designs
Owner (2026-12-13, with a picture of the New window): "put in a step in the plan to review the preset 'start from a design' options as they
are looking wonky".
- The six starters (Fish, Pinwheels, Stars, Leaves, Cats, Circles and stars) were made early (phase 5), with the old pixel painter: jagged
  stars, half-cut shapes, loose lines. Their pictures in the New window are also cropped oddly.
- Make new ones with today's tools (strokes, Curves, layers, pattern brushes, night tiles), showing what the app can do: about eight,
  across one tile, two tiles and never repeating. Show the owner pictures of candidates before any goes in. `tools/make_starters.py`
  writes them; keep each small (they are part of the page).
- Done: ten candidates shown (`mockups/starter-candidates.png`), nine built in (owner: "three rows of three"; Shirts left out): Fish, Cats, Leaves,
  Waves, Pinwheels, Suns, Neon, Ghosts, Rings. Never-repeating designs can be starters now.
### I5: The hot ring
- Owner (2026-12-13): a small palette to show or hide and drag about on the canvas, perhaps eight slots in a ring, starting with
  defaults, where the user chooses what goes in: say four brushes to swap between, and the colour picker.
- A digital-illustrator review designed it and made `mockups/hot-ring.html` (a fake pattern; the sculpt tools in it do nothing).
- Main points: a slot holds a *loaded* brush (brush, size, opacity, effect, as last left), shown as a picture of its real stroke;
  the middle is the colour in hand; it fades while drawing, folds to one button, and Q shows or hides it.
- Filling a slot: Edit, press the slot, "Store what I am holding" (or pick from the list).
- Decided (owner, 2026-12-13): computers and tablets only, nothing new on phones (a small, crowded screen, and the point is to save
  mouse travel); phones keep the quick wheel as it is. Slots remember size and opacity by themselves. Off at first, with a one-time tip.
- Get it working first. The pale ring behind the slots looks "a little surreal" to the owner: the look is settled with the icons (I4).
- Step 1: paint slots, storing, dragging, folding, Q. Step 2: sculpt slots, hold Q (or the pen's side button) to spring it up, and the extras.

### I4: Our own button designs

**Where it is (2026-12-14):** style chosen (cut paper) and idea chosen (the mix); illustrator, newcomer and UI designer done in two rounds: `reviews/I4-icons.md`, result drawn in
`mockups/icon-paper-3.png`. Owner chose X (one tile, plus and minus) for Push, Grow and Carve. All 51 drawings are
made and polished (`mockups/icon-paper-6.png`, 2026-12-15); the tile creature is already the tab icon. They are in the app, with the new look of the button in use (2026-12-15, pushed). The Repeat menu's pictures were redrawn to match (2026-12-15, pushed). Next: the hot ring and the overall look.

Owner (2026-12-13): "include another plan step for creating our own button designs for everything, make it feel less generic for each icon".
- One family of icons drawn for this app, for every button in both editors, on computers and phones: tools, top bar, view buttons, pop-ups, windows.
  They replace the general-purpose ones in use now (`#i-...` in `src/page.html`).
- Take the look from what the app does: tiles that interlock, edges that push in on one side and out on the other, turns and mirrors.
- A mockup first, with two or three directions at real size, light and dark, for the owner to choose from. Nothing in the app changes before that.
- Each must be readable at the smallest size used and without its label, look right pressed, pale and in both looks, and stay a small
  inline drawing (no picture files, no icon library). Labels and tooltips stay.
- After R3, so nothing is drawn for a button that is about to move or go. Fits with the looks pass: do them together if that is still wanted.
- Owner (2026-12-14): this phase is where the overall look is settled, not only the icons. The hot ring is part of it: its pale track, slots, middle,
  little bar and folded button, and how brushes are pictured in it. (The owner likes how the ring works: "for a v1 this is awesome".)
### I2: Standalone app, a review of suitability (no building)
Owner: "a review of suitability for a standalone app for people to download and run more efficiently than in browser (this would
be a whole nother project, but it'd be worth reviewing suitability)".
- After the R2 fixes, so it is judged against the faster page.
- Compare: the page made installable (7c, set aside: small, works offline, same speed); the page wrapped as a desktop program
  (Electron or Tauri: still a browser engine inside, so expect little or no extra speed; measure one); the heavy parts in WebAssembly
  or drawn on the graphics card (helps the browser version too); a true native rewrite (the only big speed change, and a project
  of its own).
- Answer for each: how much faster, measured on a trial; download size; Windows, Mac, Chromebook and tablets; signing costs and
  security warnings; updates; whether schools allow installs; keeping two versions in step.
- Ends with a recommendation to the owner: yes, no, or only the installable page.

## Finished phases
Notes for phases 0-10, 13-15 and 17, and the whole Paint update (P0-P13), are in `ROADMAP-DONE.md`, word for word; "notes below" in the
tables above may mean that file. When a phase is finished and live, move its notes there. Small wishes left in those notes:
- Night tiles in the aperiodic editor, so Neon doodles stand out (owner, 2026-12-12; Phase P13).
- A brush style that builds up as you go over it, like Flow (left out in Phase P4).

## Phase 12 notes (version A, photos in tiles; built 2026-12-19, pushed 2026-12-20)
Plan `reviews/12-photos-plan.md` (its last section, "Update before building", wins). Five commits: (a) recipe, drawing, Inside rule; (b) import, button, Select, limits; (c) saving (version 5), autosave, links, strict reading; (d) exports and the table below; (e) speed, pictures, notes.
- **What it is.** A `photo` recipe `{k:'photo', id, o, F}` (08k): one picture in one tile, cut at the tile's outline, never spilling into a neighbour. On exact shapes it follows the Inside rule (the tile plus its twins, no `pm`). Opacity is the Opacity slider at the moment of placing (Select offers no opacity change for any stroke, so none for a photo either). Never-repeating editor: not built (the button is hidden and the command says so).
- **Reads strictly** (`artRead` for the recipe, `picsRead` for `design.pics`): only `data:image/(png|jpeg|webp);base64,`, ids `p` + 12 hex that are the picture's own fingerprint, at most 8 pictures, 900 000 characters each, 2048 on a side and 3.2 million pixels (header read, `picInfo`). No SVG, no web address. A bad picture refuses the whole file with its own message.
- **Pictures are drawn again on import** (`photoPrepare`): decoded with `imageOrientation:'from-image'`, drawn on a canvas, shrunk to 1024, kept as WebP; so no camera details or place travel. Files over 40 MB or unreadable (HEIC) say "This picture could not be read. Try a JPG or PNG."
- **Table: what a photo does with the rest of the program** (each tried; checks `photos, with the rest of the program`, `photos, exports`, `photos, files on every kind`): One tile view right; night tiles right; layers with blend modes and opacity right (Multiply and half opacity change its colours, a hidden layer hides it); hide and show right; group right (two photos group, saved with their parts); copy and paste to another design right, the picture comes along, also read from storage as another tab would (a pasted copy over 8 photos is refused); Detail right (grows in step); Stretch right (stretched with the tile); another kind of repeat: the new kind starts without it, going back brings it back (like all drawing, each kind has its own); Take apart right; Look right by eye (the dark shape is by design, the pattern preview shows the photo); thumbnails in My designs right; Surprise me and New: the photo is gone and its picture is dropped from the kept pictures; never-repeating: button hidden and a plain message; print kit and 3D: switched off, with a note in the window; the colouring page: line art only, no photo; SVG: right (one `<image>` per photo, inside the clipped tile); PNG: right (waits for a photo not yet drawn).
- **Files.** Version 5 only when a design holds a photo (`design.pics` in files and My designs; `design.picKept`, ids only, in autosaves and the kept design of the other mode). Every other design saves byte for byte as version 4 (a check compares with `origin/main`). The page before photos refuses a version 5 file with its "newer version" message and leaves what is open alone; opened on a version 5 autosave it starts a plain tile. Sample: `tests/saves/v5/p4-photo.json` (in a folder of its own, so the old-saves loop leaves it alone).
- **Autosave.** Pictures are kept apart in `monotile-pics` ({id: data URL}) with `monotile-picuse` ({autosave: [ids]}), written only when the set of pictures changes, read back at start-up (`picStoreLoad`). Delete, autosave, Undo, autosave, Redo keep the picture (it stays in memory in `PICS`; only what is written drops unused ones). No room: a plain message, and `tooBig` makes the next visit open the whole design from My designs.
- **Follow-up round (owner's review, 2026-12-20).** Two tabs could lose a photo (fixed: `picKeep` reads the store fresh; checks with two real pages). After a push a fresh photo left bare patches (fixed: a `fill:1` mark; a photo that covers its tile covers it again after any shape change, in the same Undo step, only when it no longer covers; Select's move/turn/size takes the mark away; during a push drag the old behaviour stays, the photo is re-covered on release). The button was too hidden (now also on the paint bar with Stamp in hand, and in Explore; two taps on the phone). The SVG help text no longer says photos cannot be used. **Left as it was:** faint 1 px seams of tile colour between tiles with a photo (a clip-edge effect of the shared repeat picture, not cheap to fix safely; see CODE-NOTES).
- **Weak.** Pictures are never dropped from memory (at most a few MB per photo, only while the page is open). A photo moved by a push moves and scales when you let go; during the drag the ready picture is bent. A tile pushed out beyond the photo shows the tile colour there: Fill the tile covers it again.
