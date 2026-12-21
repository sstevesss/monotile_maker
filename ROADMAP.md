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
| R5 | Workaround review: find every `WORKAROUND:` comment, then replace each with a proper fix (see "R5: workaround review" below) | M-L | Added 2026-12-21 (owner). Not started. Runs after R4 and phase 21, before anything new is built on top (see its section for the exact point) |
| I15 | A Text tool: type words onto the design, with ordinary fonts and the usual options (see "Added 2026-12-21" below) | S-M, in two steps | Added 2026-12-21 (owner). Not started. **Step 1 after I16, before the strips**; step 2 later |
| I16 | Gradients easier to colour: picking a colour for an end did not take; a clear way to colour the end you picked (see "Added 2026-12-21" below) | S | Added 2026-12-21 (owner). **Built and pushed 2026-12-21** (owner tried it in Firefox: "looks great"; second try after the owner's video: the colour field and lightness bar now count too; reproduced: after a fill a palette colour changed the box but not the drawing, and the end handles did not highlight a colour; now they do, with a ring, a "Colours you choose go to" line and Choose colour; CODE-NOTES "I16") |
| I16b | Gradients opened again: an older gradient gets its handles and colours back (double-click it with Select, or Edit gradient on the Select bar), edited where it lies | S | Owner 2026-12-21: "can we ever click off a gradient then reclick it to edit it as if it were freshly created again?" Built 2026-12-21, not pushed yet (CODE-NOTES "I16b"). A double-click with Fill was left out: its first click already makes a new fill |
| 22 | Bauble kit: the Ball view saved as a flat cut-and-fold sheet (see "Added 2026-12-21" below) | M-L, research first | Added 2026-12-21 (owner). Not started. Later: after phase 21 |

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
**18d step 1 (strips: Hop and Step) built and pushed 2026-12-20.** Left: the other five kinds (step 2), no height limit (below), rings and long pictures (step 3).
Order (owner, 2026-12-21: gradients and text first if easy enough, the bauble kit later): I16 (gradients), then I15 step 1 (text), then strips (the last part of 18), then 19, then 20, then the maths review (R4), then 21, then 22 (bauble kit). Strips come first because rows and sideways repeats are also what 19 needs.

### Strips with no height limit (M, scope first; with step 2 or 3 of the strips)
Owner, 2026-12-20: "put a point in the roadmap to figure out a way to do strip wihtout limiting the height". Today a tile can reach one tile height above and one below its start, because the empty space kept for it is that big, and then it says it stops.
- **To try first: space that grows by itself.** When a push reaches the limit, add more empty rows above and below and carry on. The tile, its paint and Undo stay as they are; only the number of rows is new, so the file must store it (leave room for that before strips go live).
- Watch: speed (every push looks at all the empty space too: measure at 3, 5, 9 and 17 tile heights, Fine detail; skip rows of air the push cannot reach), memory in Undo, share link length (runs of air must pack small), and a sane end stop far beyond what fits on a screen.
- Another way if that is slow: do not store air at all, only the cells the tile owns. Truly no limit, but it touches the model that everything rests on.
- Also: Fit should follow the tile as it gets taller, and the view should make room.

### Phase 19: Magic Eye pictures (stereograms) (S-M)
Owner: "with the strip repeating idea, would we be able to do stereograms?" and "would there be ways we can help users make magic eye pictures in the app? or would that be far too fiddly", then "alrighty, put it in the plan".
A Magic Eye picture is a pattern that repeats sideways, with the repeat a little narrower or wider where something should look nearer or further. Any design here can be turned into one at the end; nobody paints depth by hand.
- **19a, test picture first (S).** From Cats, outside the app: a big cat hidden in the cats. Only the owner can judge it by eye. Stop here if it does not look good, above all round the hidden shape's edges.
- **19b, the maker (S-M)**, in Share and save. Three choices: what to hide (your own tile, heart, star, a typed word, something you draw), how deep (one slider), save (screen or print size). The app does the rest: a sideways repeat whose colours match
  (as `spGood` finds for the spiral), a comfortable repeat width (2 to 3 cm, always under the gap between the eyes, about 6 cm), depth kept within what eyes can join, a warning when the design is too plain with an offer of light speckle, two dots above the picture, and **Show me** to reveal the shape.
- **Floating rows**: the simpler kind, each row of tiles at its own depth. Goes with strips.
- **19c, ready-made ones (S)**: three or four that are known to work, to learn the trick on and then swap in your own design or shape.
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
- **20a, plan it with a panel (S)**: a maths teacher, an art teacher, a 12-year-old, a newcomer and someone who runs a museum workshop (the owner likes panels of characters), starting from what is there. Decide ages, which ideas to teach and in what order, and what a lesson of about 40 minutes looks like.
- **20b, "What am I looking at?" (S-M)**: a short explainer for each thing on the screen, opened where it is used and never in the way. Show it on the person's own tile, moving, with a sentence or two: why there are never gaps, what a slide, turn, mirror and flip-slide do, why there are exactly 17 kinds, why some patterns never repeat,
  what the spiral, the ball and the disc do to the pattern (and why a flat map of a ball must stretch), how a Magic Eye picture works.
- **20c, small challenges (M)**: "Make a tile with a quarter turn", "Find every turning point", "Which kind of repeat is this?", "Can you make two tiles that fit?". The app can check most answers itself. Hints before answers, no scores against other people.
- **20d, for the teacher (M)**: a link that opens one set task with nothing else in the way (the `#class` idea from R1), a way to hand work in (a named link or file), printable sheets (colouring page, cut-out tiles, answers), and a one-page guide with lesson ideas.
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
- **21a, "how many meet" as a slider (S-M)** in place of Many meet and Even, moving in steps that fit the design. Try our short series on more corner shapes first; where it fails, their settling method (each dot moves to the middle of its neighbours until all is still).
- **21b, flow between arrangements (S)**: ours jumps; theirs flows because the old answer is the first guess for the new one.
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
- Anti-aliasing seams between tiles, patched in several places: a hairline stroke in the fill colour (`07-drawing.js`, tile fill), additive `lighter` blending of neighbouring copies' strokes (`07-drawing.js`, art), moving mesh triangles grown by 0.7 px so no hairline gaps show (`08b-strokes.js`, bend), and fills grown two rings past the outline (`08b-strokes.js`, fill). One cause, so look for one proper fix (for example drawing the whole pattern from the shared edges, or one combined path per colour) before touching each place.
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
- **Then the maker**, in Save and share next to the print kit: petals (slider), cap size, tabs on or off, paper size (A4, Letter), outlines as solid lines to cut and dotted lines to fold, as a PDF or SVG at true size. The pattern on each petal comes from the same map as the Ball view, so it matches across the seams.
- Watch: the pattern stretches near the poles (the caps hide most of it), and seams cut through tiles: lining the seams up with the pattern's own mirror or turn lines would look best where the tiling allows it.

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

## Phase notes

### Phase 0 (2026-12-04)
- `mockups/layout.html` is a picture-only page: nothing in it works and the app is unchanged.
  It shows the desktop layout, the phone layout (sheet closed and open), the picture cards for
  "How copies repeat", the aperiodic mode in the same frame, and light and dark side by side.
- The owner approved the layout.

### Phase 1 (2026-12-04)
- "Size of tile A" now shows only in Two tiles mode (the slider builder was wiping its "two" class).
- Triangle starting tiles have straight edges along the grid lines. Third turns start as a regular
  hexagon. Sixth turns and third turns + mirrors start as four-sided shapes. With two tiles, the shape is
  cut in two along a grid line (equal halves, except sixth turns, which split about 45/55).
- Saved triangle projects open exactly as before. Only the starting layout changed, not how cells are
  stored, and a new check guards that.
- Triangle fingerprints were re-recorded once, in their own commit. Square fingerprints are unchanged.
- Timings, old and new side by side (medians of 3 runs): no change, except smoothing the starting tile on
  third turns, which is quicker only because a straight hexagon has less to smooth.
- The owner tried it and it was pushed.

### Phase 2a (2026-12-04)
- One save format for everything: files, autosaves and each mode's kept design are
  `{app:'monotile', v:3, mode:'tiles'|'aperiodic', design, meta:{name, created, saved}}`. The gallery,
  share links and starter designs will use it too.
- Every older file is upgraded when opened: the very first format (slides only), version 2 tile files
  (including the earliest, with doodles), and every generation of aperiodic file. `tests/saves/` holds a
  sample of each, made by the old pages. A check opens each one and compares it with how the old page
  opened it, then saves it in the new format and reopens it.
- Either Open button now opens any design and switches to the right editor.
- A file from a newer version, a file that is not ours and a damaged file each leave everything as it was
  and say why. Opening a design with the other number of tiles keeps the design it replaces for that mode.
- Cannot go backwards: older copies of the app (such as the separate claude.ai copy) cannot open files
  saved by this version.
- Timings unchanged (old and new side by side).
- The owner tried it and it was pushed.

### Phase 2b (2026-12-05)
- New checks, no change to the app. Painting tools are driven with the real mouse on squares and
  triangles, one and two tiles: pencil, spray, line, rectangle, filled ellipse, fill, the four stamps,
  eraser, rainbow ink, pick, and clear drawing with undo. 48 steps are fingerprinted in
  `tests/golden_paint.json`.
- Touch is checked with real multi-finger touches: one finger pushes and paints, two fingers pinch to
  zoom without editing, and in aperiodic mode one finger moves the pattern and two fingers zoom.
- `bench.py` now measures frame times during a real 2-second drag (the work behind each drawn frame).
  Baseline on the owner's computer: plain push, grow and paint stay at 1-7 ms (95th percentile), well
  under 16 ms. **Pushing a painted tile reaches 19-22 ms** on the slowest frames, so it can stutter.
  That is a speed target for later (moving the paint on every step of the drag).

### Phase 2c (2026-12-05)
- The 43 KB aperiodic file is now seven files, `27a` to `27g`: shapes, drawing, edge editor and saving,
  edge dragging, moving and doodling on the pattern, exports, controls. The built page was byte-for-byte
  identical before a short header comment was added to each piece. Nothing changes for the owner.

### Phase 2d (2026-12-05)
- Smoothing a painted tile is much quicker, and gives exactly the same result as before (every
  fingerprint unchanged, so nothing needed re-recording).
- Old and new side by side, detail 72, one click of Smooth on a painted tile (average of runs):
  third turns 15.8 -> 4.5 ms, third turns + mirrors 28.1 -> 9.3 ms, sixth turns 40.3 -> 24.2 ms.
  Squares at 64 went from about 8 to about 4 ms.
- Sixth turns is at the 16 ms target once warmed up (about 16 ms from the third click on), but the
  first click or two after a fresh start take 20-30 ms. Going further would mean stopping the paint's
  corner relaxation early, which shifts paint very slightly; left for now so no fingerprint changes.
- How: each cell's owner is worked out once per smoothing step instead of about 40 times; positions
  are looked up by number instead of by text; the paint's corner relaxation runs on plain number arrays.
- Pushing a painted tile still stutters a little (95th percentile frames 21-30 ms today, the old page
  the same); that is a separate job.

### Phase 3 (2026-12-05)
- The artwork fills the window. Everything else floats over it, following the approved mockup:
  - top left, the mode switch;
  - top right, New, Export, the light/dark switch and ? for the shortcut list;
  - on the left, a slim tool strip (Push, Grow, Carve, Paint, Pan, then Smooth and Explore);
  - bottom left, Undo and Redo;
  - bottom right, One tile / Whole pattern, the guides eye, zoom - and +, and Fit;
  - on the right, one panel that changes with the tool and can be folded away.
- Export and Explore open their own page in the panel. Pressing them again goes back to the tool.
- Rarely used settings (corner angle, smooth edges, straightening, outlines, jelly, metamorphosis) sit under
  Advanced.
- Drag to pan: the Pan tool (H), holding Space with any tool, or the middle mouse button. Fit (key 0) puts
  the view back.
- "One tile" shows only the tile itself. G hides the outlines and labels.
- Picture cards replace the "How copies repeat" menu, with plain names and descriptions from each grid.
  Each kind of repeat keeps its own tile, so switching back brings it back (for this visit; Undo also
  works). Detail is Coarse / Medium / Fine on both grids.
- New, Reset to roundest and choosing a starting pair ask first when the tile has been edited.
  Undo still brings the old tile back.
- Aperiodic mode uses the same frame: Move and Doodle in the strip, tilings as picture cards, and its
  exports under Export.
- Light/dark follows the device until the switch is used, then remembers the choice.
- Shortcut list: press ? (or the ? button).
- Not in this phase:
  - My designs and Share (phase 7), so the mockup's buttons for them are not there yet.
  - Curves (phase 8).
  - The full phone layout (phase 4). For now, narrow screens get a simple bottom panel.
- Timings: unchanged when the drawing is the same size. A full-width window draws about 30% more of the
  pattern, which may add 1-2 ms to painted pushes on sixth turns (these already stutter). Measurements
  differ by more than that between runs.

### Phase 4 (2026-12-05)
- On a phone (or any window narrower than 700 pixels):
  - Tools sit in a bottom toolbar: Push, Grow, Carve, Paint and More, or Move, Doodle and More in
    Aperiodic mode. Every button is at least 44 pixels.
  - The settings come up in a sheet. Tap the tool you are using to pull it up or put it away. Drag its
    handle to resize, tap the handle to switch between half and full height, or drag it down to put it
    away.
  - More holds Smooth step, Pan, Explore, Export, Start again, one tile / whole pattern, outlines, and
    light or dark.
  - Undo, Redo and Fit float just above the sheet.
- Fingers:
  - Two fingers pinch to zoom and drag to move the view. The zoom stays centred where the fingers are,
    and the mouse wheel now zooms around the pointer too.
  - A quick two-finger tap undoes; a three-finger tap redoes. It works in both editors, and a pinch or
    drag is never mistaken for a tap.
- Pen:
  - Pressing harder makes the pencil, eraser and spray bigger (about 0.4x to 1.6x the set size).
  - A hand resting on the screen while you use the pen is ignored.
- Not done:
  - (Added after the owner's try) In Aperiodic mode two fingers now move the pattern as well as zoom.
  - No real phone or pen has been tried. The checks use simulated touches and a simulated pen.
- Timings: unchanged (old and new side by side).

### Phase 4b (2026-12-05, mockup only)
- The owner first found the phone screen cluttered, then saw the old layout had been showing before the
  update loaded, and said the new one feels quite good. So `mockups/calmer.html` shows gentle refinements
  beside the current layout rather than a rethink: "Polished" (fading messages, controls fading while
  drawing, a low "peek" sheet, Redo only when there is something to redo) and "Tidy" (also one small mode
  button with a menu, Undo in the bottom toolbar, Fit and light/dark under More), plus a shorter desktop
  panel with "More settings". The owner chose **Polished**.
- Built (Polished, phone and desktop):
  - Messages fade after a few seconds (longer messages stay a little longer). The lasso instruction stays
    until you draw.
  - While you push, grow, carve, paint or doodle, the buttons and panel fade almost away and come back when
    you let go. "Fade buttons while drawing" under More settings switches it off; the choice is remembered.
  - Redo only shows when there is something to redo (in whichever editor is showing).
  - The panel is shorter: Push/Grow/Carve show brush size, push strength and "How copies repeat"; Detail,
    Tile colours, Keep each tile in one piece, the fade switch, Reset to roundest and Advanced sit under
    "More settings". Paint moves "Filled rectangles and ellipses" there. Two tiles still shows its
    starting pair and "Size of tile A" up front.
  - Phone: the sheet opens low, just tall enough for the main settings (Push: brush and strength; Paint:
    the tools); "Pull up for more" or the handle shows the rest. Other pages open halfway as before.
- Not changed: Aperiodic mode's panel (it already had Advanced). The fade switch lives in the tile
  panel but also applies to aperiodic doodling.
- Timings: script time per frame unchanged (old and new side by side); whole frames stay at 60 a second
  with fading on or off (headless browser, so a real phone may differ). Fingerprints unchanged.
- Not tested on a real phone or pen.

### Phase 4c (2026-12-05, mockup only)
- The owner noticed "How copies repeat" appearing under Push, Grow and Carve alike. Proposal in
  `mockups/sculpt.html`: one Sculpt tool with a Push / Grow / Carve switch, brush, strength, one piece and
  Smooth step; a new Pattern button for how copies repeat, Detail, colours, roundest, the two-tile settings
  and (under More settings) corner angle and the display options. Phone toolbar: Sculpt, Paint, Pattern, More.
- The owner chose the name Pattern, no cycling, and asked for the Sculpt button to show the icon of whichever of
  Push, Grow or Carve is picked (Push at first).
- Built:
  - Desktop strip: Sculpt, Paint, Pattern, Pan, then Explore. Sculpt's panel: the Push / Grow / Carve switch,
    the tool's hint, brush size, push strength, Keep each tile in one piece, Smooth step (S still works).
  - Pattern opens its own page (press it again to go back): how copies repeat, Detail, tile colours, in Two
    tiles mode the starting pair and Size of tile A, Reset to roundest, and More settings (corner angle,
    smooth edges, straightening, outlines, jelly, metamorphosis, fade switch). You can keep sculpting while
    it shows; the Sculpt button turns pale then, to show its settings are not the ones on view.
  - Phone toolbar: Sculpt, Paint, Pattern, More. Tap Sculpt to bring up its sheet and switch Push / Grow /
    Carve there; tap again to put it away. Pattern opens tall enough for the cards and Detail. Smooth step
    left More (it is in Sculpt). On phones the hint sits under the sliders so the low sheet stays low.
- Checks updated for the new places (they open Sculpt or Pattern first), with new checks for the Sculpt icon,
  Pattern opening and closing, and the phone Pattern sheet. The message-fade check waited too briefly
  (it failed on the live page too); fixed. Fingerprints unchanged. Timings unchanged (side by side).
- Not tested on a real phone.

### Phase 5 (2026-12-05)
- **Your own tile colours.** In Pattern, under Tile colours: "Mix from" a colour you pick, and a kind of mix
  (Opposites, Neighbours, Three-way, Earthy, Soft). The four colours become "My mix", which is saved with the
  design. Random makes a calm random mix.
- **Paint that follows the tile colour.** Paint has a new row, "From the tile colours": the four tile colours
  (these stay put once painted), then four inks marked +, ++, − and −−. Those paint a lighter or darker
  shade of whichever tile copy they land on, and change when the tile colours change. (They are stored as
  see-through white or black, so drawing costs nothing extra.) Pick on such paint picks the ink back up.
- **Welcome note.** On a first visit (no saved work), a short note explains dragging an edge, with "Show
  starter designs" and "Got it". Doing anything else also puts it away; it does not come back.
- **Six starter designs** at the top of Explore, with pictures: Fish (mirrored rows), Pinwheels (quarter
  turns), Stars (sixth turns), Leaves (slide), Cats (third turns), Circles and stars (two tiles). Each opens
  like a file: it asks first if your tile is edited, and Undo brings yours back. They were made with
  `tools/make_starters.py`, which shapes them with push drags and paints them with the real mouse, like a
  person would; it writes `src/js/29a-starter-data.js` (about 54 KB, pictures included).
- Saved files: My mix adds a `mix` list; following inks are 8-digit colours (#rrggbbaa) in the paint palette.
  Older copies of the app open such files with My mix shown as Classic and following inks as plain white or
  black. No format version change was needed; all old samples still open the same.
- Timings: unchanged (side by side). The page starts about 4 ms slower (46 instead of 42 ms) because of the
  starter pictures. Fingerprints unchanged.
- Not tested on a real phone.

### Phase 6 (2026-12-05)
- With Push, Grow or Carve, pointing at an edge of a tile lights it up in yellow together with the edge it must
  match on the same tile, with a small arrow on each showing which way round they match (a mirror or glide
  reverses it). The tile's turning points show as numbered dots (2 half turns, 3 thirds, 4 quarters, 6 sixths)
  and mirror lines as dashed lines. An edge that matches itself (turned about its middle) lights up alone, with
  its turning point in the middle. With two tiles, an edge between A and B is the same curve for both.
- How: the outline is split into edges where three or more tiles meet; each edge borders one neighbouring copy,
  and that copy's map run backwards carries the edge onto its partner. Turning points and mirror lines are
  worked out from the kind of repeat itself, so every grid and kind of repeat works without special cases.
- Pointing only (not while dragging, and not on touch screens, which cannot point without pressing). The
  Sculpt panel explains the marks; that note is hidden on touch screens. G hides it, like the other guides.
- Checks: for all eight kinds of repeat, one and two tiles, after random edits, every point of every edge's
  partner lies on the tile outline; turning points and mirrors fit each kind of repeat; the real mouse lights
  an edge with Sculpt and not with Paint.
- Timing: pointing at an edge adds about 0.1 ms per frame; the first frame after a change of shape up to about
  4 ms in all. Dragging is unchanged (side by side). Fingerprints unchanged.

### Phase 7a (2026-12-05)
- A "My designs" button (top right; on a phone under More) opens a page that keeps designs in this browser,
  each with a small picture, its name, the kind of repeat and the date. "Save to My designs" keeps what is on
  screen (named "My design 1", 2, ... or the starter's or file's own name). Once a design came from My designs,
  the button says "Save changes" and updates that entry; "Save as new" makes another. Click a picture to open it
  (asks first if that would replace an edited tile; Undo brings the old one back). Rename, Copy and Delete on
  each card; Delete asks first, then offers Undo for 10 seconds.
- One-tile, two-tile and aperiodic designs all go in the same list; opening one switches to its editor.
- Stored in the browser's IndexedDB (database `monotile`, store `designs`), so painted designs fit. Entries hold
  the design exactly as a saved file does (v3), so no new format. Which entry each editor came from is kept in
  localStorage `monotile-gallery`; New, opening a file or a starter forget it (Save then makes a new entry).
- Kept in this browser only: clearing site data removes it, and it does not move between devices (the page
  says so and points to Export and save). In private windows the browser may refuse; the page says so.
- Checks: save, picture shows the pattern, save updates the same entry, save as new, rename (also the design's
  own name), New forgets the entry, open brings the design back, opening over an edited tile asks first, copy,
  delete asks and Undo puts it back, kept after a reload and a deleted one stays gone, tooltips, aperiodic save
  and open, opening a file forgets the entry.
- Timing: making the picture takes 5-9 ms and a save 8-18 ms per click. Everything else unchanged (side by side).
  Fingerprints unchanged.
- Not tested: a real phone, Safari and Firefox (IndexedDB is standard in both), and running out of browser storage.

### Phase 7b (2026-12-05)
- "Copy a link" (Export and save, under Share, in both editors) copies a link that opens the design. The whole
  design travels inside the link after the `#`, which browsers never send to the server, so nothing is uploaded.
  On a phone it opens the phone's own share menu where there is one. If the browser will not copy, the link shows
  in a box to copy by hand.
- Links are short: each starter design, painting included, is under 1,000 characters (the design is packed the
  way the starters are, then compressed). A painting that would make the link longer than 8,000 characters is
  left out, and the page says so (shape, colours and view still go). Undo history, My designs and the other
  mode's design are never in a link.
- Opening a link opens the design; if it would replace an edited tile it asks first ("Open it" / "Keep mine"),
  and Undo brings the old one back. A two-tile link switches to Two tiles first, so the design Undo brings back
  is the old two-tile one and the one-tile design is kept. The link is then taken out of the address bar, so a
  reload keeps your work. Damaged or cut-short links change nothing and say so.
- Checks: a link opens the same design on a fresh page (painting included) and a reload keeps it; asks over an
  edited tile (Keep mine keeps it, Open it + Undo goes back); two-tile links; a too-big painting is left out but
  the shape goes; the button copies or shows the link; three kinds of damaged link; an aperiodic link; tooltips.
- Note: Undo brings back the tile, not the zoom and turn it was viewed at (as with files and starters before).
- Timing: making a link takes about 4 ms. Everything else unchanged (side by side). Fingerprints unchanged.
- Not tested: a real phone's share menu, the clipboard in a real browser (the test browser is not allowed to use
  it, so the checks saw the copy-by-hand box), Safari and Firefox, and how chat apps treat long links. Links work
  from the GitHub Pages address; links made from the separate claude.ai copy point at that copy.

### Phase 7d (2026-12-05)
- The Export button (on a phone: More, then Export and save) opens one export window in both editors. On the left,
  what to make: Pattern picture, Colouring page, Tile picture, Tile outline (SVG), Pattern outline (SVG, aperiodic),
  3D print, Link, Project file. On the right, a preview of the file and only that choice's options, then Save.
  The Export panel pages are gone; everything they held is here.
- Pattern pictures come in ready-made sizes: same as the window, square post, story/phone, tall phone wallpaper,
  desktop and large desktop wallpaper, 4K, and A4 or Letter pages upright or sideways (300 dpi). The preview takes
  the shape of the size picked. The colouring page offers the four page sizes. Pictures now follow the view's
  pan as well as its zoom and turn, so "same as the window" matches the screen; aperiodic pattern pictures can be
  any of the sizes too (before, only what was on screen).
- Tile outline and 3D print show the real size in mm, which follows the size slider; 3D print picks solid tile or
  cutter with one switch. Files saved say so inside the window. On a phone the window fills the screen.
- Checks: opening and closing (keys wait while it is open), the preview's shape and size for each size, saved
  pictures and colouring pages at the size picked (read from the file), mm following the slider, each choice
  showing only its own options, aperiodic picture size, the phone layout, and the name of every kind of file.
  The earlier export checks now go through the window.
- Timing: the preview takes 3-24 ms each time a choice changes; everything else unchanged (side by side).
  Fingerprints unchanged.
- Not tested: a real phone, printing an A4 or Letter page, and 3D files in a slicer (as before).

### Phase 8 decisions (2026-12-05, from the mockup)
- Curves is a fourth Sculpt option (Push, Grow, Carve, Curves); the phone keeps four bottom buttons.
- "Show the cells under the curve" starts off.
- Points are added and removed freely: click (tap) the curve to add a point, and its partner edge gets one too;
  Remove, Delete or double-click takes one away; corners stay. Start from a few traced points; "Tidy up" goes back to
  the fewest that keep the shape. No Points slider and no separate add mode. A cap of 24 points per edge keeps edges
  manageable (the work when letting go depends on the number of cells, not points).
- A "Lock points (no adding or removing)" tick box, off to start with: clicks on the curve add nothing and Remove is
  greyed out, while dragging, Smooth/Sharp and Straighten still work. Even unlocked, a press near a point grabs it and a
  press-and-drag on the curve adds nothing (only a clean click adds).
- Arrow keys nudge the picked point or handle on desktop (Shift: ten times as far); partners follow, the cells follow
  when the nudging stops, and a run of nudges is one Undo step.

### Phase 8 notes (curve editing)
- Sculpt has a fourth option, Curves (key 4). It traces the tile's outline into a few points joined by smooth curves.
  The outline is cut into edges at its corners (where three or more tiles meet); each edge has a partner edge, the
  one a neighbouring copy lays against it, and partners share a colour. Moving a point moves its partners, so the
  copies always fit: points on a mirror slide along it, and points on a turning point (drawn dark) stay put.
- Letting go hands every cell to the copy its centre lies in, as one Undo step, and painted art follows as it does
  after Grow or Carve. A change that would make tiles overlap or cross themselves goes back, and says so.
- The curve is what is drawn, painted inside and exported for as long as the cells are the ones it made. Push, Grow,
  Carve, a smooth step and the rest change the cells, so the curve is let go and traced afresh next time Curves is
  picked (Undo brings the old one back). The curve is kept in saved files, autosaves, My designs and share links
  (an optional `curve` field in the design, so the format stays version 3; older pages ignore it).
- Panel: Smooth / Sharp for the picked point, Remove point, Straighten edge, Tidy up, Show the cells under the curve,
  Lock points. Click the curve to add a point (its partners get one too); double-click or Delete removes one.
  Arrow keys nudge the picked point or handle (Shift: ten times as far). On a phone, tapping a point shows a small
  bar with Smooth, Sharp and Remove.
- Checks: every kind of repeat, one and two tiles: tracing, random point moves, no gaps or overlaps between the
  copies' curved outlines (random points each inside exactly one copy), cells gap-free and agreeing, mirror edges
  straight, kept in a file. With the real mouse: key 4, click to add (one Undo step, cells unchanged), drag (cells
  handed over, one Undo step), nudging (one Undo step for a run), lock, double-click to remove, save and reopen, share
  link, a push letting the curve go and Undo bringing it back, and the phone bar.
- Timing: moving a point costs well under 1 ms of work per frame (plus the usual 3-5 ms drawing); letting go (handing the
  cells over, with checks that nothing overlaps) takes about 4-11 ms at the finest detail; tracing under 1 ms plus the
  outline. Everything else unchanged (side by side with the page before, including frame times while dragging).
- Not tested: a real phone or pen with Curves; Curves with Metamorphosis on (editing is paused there, as before).
- Follow-up from your try: a picked point now keeps its copy of the tile (outline, points and handles stay shown)
  while the mouse moves over other tiles. A click on a tile's face (or anywhere away from the picked copy's points and
  curve) lets go of it; a click on a point of another copy picks that point straight away; Escape lets go too. With
  nothing picked, the outline follows the mouse as before. While a point is picked, the "+" for adding a point shows
  on the picked copy only.

### Phase 9 plan (more tiling types, agreed 2026-12-05)
Goal: all 17 kinds of repeat. Sculptable: pm, cm, pmg, cmm, p4g. Fixed shapes, mainly for painting: pmm, p4m, p3m1, p6m.
Plus a small M on mirror edges, grouped picture cards with plain names, and plain words on tiles whose shape can't change.
- What was checked: mirrors must run along cell edges and turning points sit on cell corners, or a cell would be mapped
  onto itself. pm, cm, pmg, cmm, p4g and pmm all fit the square grid with the N x N square as the starting tile
  (repeats 2N x N up to 4N x 4N, 2 to 16 maps). p3m1 fits the triangle grid after all: its smallest repeat is turned
  30 degrees, but a repeat three times bigger (3s x 3s, with two extra "staggered" slides) is a plain W x H. p4m and
  p6m really need mirrors through the middles of cells (square diagonals, triangle middle lines).
- Decisions (owner): p4m and p6m use mirrored painting inside a fixed tile (the pmm square / p3m1 triangle; whatever is
  painted lands mirrored inside it); no Two tiles for those two. pg and pgg are renamed (they flip and slide, they don't
  mirror): "Flip and slide rows" and "Flip-slides + half turns". A Stretch slider for the rectangle kinds comes last.
- Extra freedom kept: fixed shapes become sculptable in Two tiles (the line between A and B moves); cm and cmm tiles
  can slide along their mirrors; the rectangle kinds can stretch.
- Batches, each committed and tried before the next: 9a mockup (`mockups/mirrors.html`), S; 9b M markers on p31m, the
  renames, card groups, S-M; 9c pm, cm, pmg, M; 9d cmm, p4g and a colour plan for big groups, M; 9e pmm, p3m1 and the
  fixed-shape messages, M; 9f p4m, p6m (mirrored painting), M; 9g Stretch, S-M.

### Phase 9a (2026-12-05)
- `mockups/mirrors.html`, pictures only (the app is unchanged): the M badge on light, dark and painted tiles with close
  ups; when it shows (Sculpt tool on the copy under the pointer, One tile view, never while painting, dragging, zoomed
  right out or on very short edges, never in exports); the 17 cards in three groups (Slide and turn, With mirrors,
  Kaleidoscopes folded away) with names and tooltips; and the Sculpt page on a fixed tile.
- Change from the plan: cmm is called "Split mirror boxes". Two old cards are redrawn (Flip-slides + half turns, and
  Third turns + mirrors as a pinwheel in a mirror triangle).
- Revised after the owner's first look: the M is now a small white dot with a thin black edge and a black M (the
  dark badge looked gaudy), and a switch, Mirror marks (M), sits in a new Guides part of the View page (on by
  default, remembered on the device; G still hides every guide).

### Phase 9b (2026-12-05)
- Mirror marks: a small white dot with a black edge and a black M sits in the middle of each mirror edge (today only
  "Third turns + mirrors" has mirrors). It shows with guides on, on the copy under the pointer while a Sculpt tool is
  picked (in Curves, the copy whose points are shown), and on the tile in One tile view. It hides while painting or
  dragging, when zoomed right out (tile under about 60 pixels) and on edges shorter than about three marks; exports never
  have it. Mirror edges broken into pieces along one mirror line get one M.
- Switch: View page (the Pan tool's page; on a phone More, then Pan), new "Guides" part, "Mirror marks (M)". On by default,
  remembered on this device (`monotile-mirrors`). G and the eye still hide every guide, the M included.
- Names: "Mirrored rows" is now "Flip and slide rows", "Mirrors + half turns" is now "Flip-slides + half turns" (only the
  words; saved files are unchanged). Cards are in two groups, "Slide and turn" and "With mirrors"; the Kaleidoscopes group
  comes with the first kaleidoscope (9e). New pictures for Flip-slides + half turns and Third turns + mirrors.
- Checks: marks only on real mirror edges for every kind of repeat, one and two tiles, after pushes and a smooth step, each in
  the middle of a straight mirror edge; with the real mouse: shown on the pointed copy, hidden by G, Paint, the switch (and
  remembered) and zooming out, shown in One tile view, never drawn by exports; the card groups and names. All earlier checks
  and fingerprints unchanged.
- Timing: no change beyond the usual noise (side by side with the page before). Drawing the marks costs nothing measurable;
  finding a tile's mirror edges takes about 2-3 ms once per shape change, never during a drag.
- Not tested: a real phone; how the mark looks over every kind of painted art (checked by eye on a few).
- Follow-up from the owner's try: the marks now stay on while the button is held during Push, Grow, Carve or a Curves
  drag, on the copy the stroke started on (they used to hide). The edges are re-found at most every 150 ms during a
  stroke. Pushing a painted Third turns + mirrors tile: p95 29.9 ms with marks vs 33 ms on the page before (noise).
- One tile view is now a true one tile view (owner's report: pointing at empty space lit up the edges of hidden copies).
  There, only the shown tile reacts: pointing lights up its own edges only, Curves keeps its points on it, and Push, Grow,
  Carve and Paint strokes must start on it (Push and Carve may start just outside, with the brush reaching its edge);
  otherwise nothing happens and a message says "One tile view: start on the tile, or switch to Whole pattern." Whole
  pattern is unchanged. A paint stroke that starts on the tile and runs off its edge still wraps round onto the tile's other
  side, as the art does in the pattern. Checked with the real mouse; timings unchanged.

### Phase 9c (2026-12-05)
- Three new kinds of repeat on the square grid, in the "With mirrors" group:
  - "Mirror strips" (pm): copies mirrored side to side in strips; left and right edges lie on mirrors, top and bottom
    are free and match each other.
  - "Staggered mirrors" (cm): the same mirrors, with every other strip slid half a step, so the top matches the bottom
    flipped over.
  - "Mirror strips + half turns" (pmg): the same mirrors, with half turns between them, so the top and the bottom each
    match themselves turned round (S-shaped edges).
- How: each is a list of maps like the old groups (01-symmetry.js). Mirrors sit at x = whole multiples of the tile size,
  along cell edges, so no cell is cut and the square start tile is a whole tile. No save format change.
- Phone: each group of cards is now one row that scrolls sideways (the extra cards pushed Detail below the low sheet).
- Checks: the new kinds join the existing loops (matching edges and turning points, mirror marks, random strokes, Curves
  with a file round trip); new labelled fingerprints `tests/golden_groups.json` (smoothing, brush, fit, outlines, colours,
  painted art, one and two tiles; `--record-more` adds entries); card names. Grid check covers them (gap-free, copies agree).
  By script outside the checks: links round-trip in one and two tiles; pattern and tile pictures export.
- Timing: new rows `64 pm/cm/pmg` and `frames 64 pmg push painted` are in line with `pgg` (pmg painted push p95 25.7 ms vs
  pgg 27.3 on the same run); existing rows unchanged beyond noise, side by side with the page before.
- Not tested: My designs and the 3D export with the new kinds (same code path as the old ones), a real phone.
- Follow-up from the owner (Grow "behaves like a push"): Grow and Carve used to stretch the art to the new outline when
  the stroke ended, which is what Push does. Now they leave the art where it is: cells a tile gains take the nearest
  colour, cells it loses take their art with them. Only Push (and smoothing, fit, Curves) moves art. Also, a brush step
  that would break a tile used to be undone whole, so the brush could stick; now the largest part of the step that
  keeps every tile whole is kept (nearest cells first). A Grow/Carve stroke that changes nothing no longer adds an Undo
  step. Hints and tooltips say what each tool does with the art. Releasing a painted Grow stroke: 8-11 ms (was 11-23).
  Fingerprints re-recorded on purpose: only the two-tile brush case per grid (and the steps after it) changed. New
  checks: art stays in place (one tile p4, two tiles p1 and p3, Grow and Carve), and no empty Undo step.

### Phase 9d (2026-12-05)
- Two more kinds of repeat with mirrors on the square grid:
  - "Mirror boxes + half turns" (cmm): mirrors both ways with half turns between them. The square tile's left, right and
    bottom edges lie on mirrors; the fourth edge matches itself turned round its middle (S-shaped). Repeat 2N x 4N, 8 copies.
  - "Mirror pinwheel" (p4g): four copies turn round the middle of a box of mirrors. Two edges lie on mirrors; the other two
    are matched by a quarter turn. Repeat 4N x 4N, 16 copies.
- The maps are generated from a few generators (`closure` in 01-symmetry.js), and checked to cover every cell once.
- Colour plan: kinds with more than four copies colour each copy by where its starting square sits, in a 2 x 2 pattern like
  Slide (`G.paint4`, `withPlan`), so copies that touch, even at a corner, never share a colour (a new check). The older kinds
  keep their colours.
- Speed: pushing sums a pull from every nearby copy at every point, which made Mirror pinwheel slow (painted push p95 64 ms).
  A cheap "too far away" test now comes before the exact distance, with the sums in the same order, so every result is
  exactly as before (all fingerprints unchanged). This helped every kind: painted push p95 is now 13-15 ms (was 26-30) for
  pgg, pmg, p6 and p31m, and 19 ms for Mirror pinwheel; the push itself is about 5 times faster.
- Checks: the new kinds join every loop (matching edges and turning points, mirror marks, random strokes, Curves with a file
  round trip), new labelled fingerprints in `golden_groups.json` (existing entries unchanged), card names, colour plan.
- Not tested: links, My designs and exports with these two by hand (same code path as pm, cm, pmg, which were tried); a real
  phone.

### Minimum tile size (owner's diversion, 2026-12-05, between 9d and 9e)
- Owner's report: in Two tiles, Grow and Carve could squeeze one tile down to almost nothing.
- New switch on the Sculpt page, "Keep every tile at least brush-sized" (on by default, remembered on this device as
  `monotile-minsize`, shown only with more than one tile). With it on, Push, Grow, Carve and smoothing never make a tile
  smaller than the area of a size-3 brush (20 squares, 46 triangles). A Grow or Carve step keeps the part that respects it; a push
  holds the last shape that did, and a push whose tidying on release would go below it is undone; a smoothing step
  that would is refused. A message says why, once per stroke. A tile already smaller (an older design) may grow, never shrink further.
- With it off, a tile can get as small as one cell but never vanish (as before for Grow and Carve).
- Built for any number of tiles: sizes are counted per tile from the cells (`tileSizes`, `tooSmall`, `minCells`,
  `minOn` in 03-tile-state.js), nothing assumes two.
- Not covered: Fit to a drawn shape, the two-tile starting pairs, Curves and Explore can still make a tile small (those are
  deliberate whole-shape changes; say if they should obey it too).
- Checks: Grow trying to eat the other tile completely (p1, p4, p3, p6; on keeps the minimum, off reaches below it but never
  zero), real-mouse pushes into a squeezed tile (never below; says why), switch hidden with one tile and remembered.
  Fingerprints re-recorded on purpose: only the coarse two-tile triangle cases (p3 and p6 at 18), whose test stroke
  reaches the minimum. Timings unchanged (about 0.05 ms per brush step).

### Phase 9e (2026-12-05)
- Two kinds where every edge is a mirror, in a new card group "Kaleidoscopes" (fixed shapes, for painting), folded shut
  until opened (it opens by itself when one of them is in use):
  - "Mirror boxes" (pmm), squares: repeat 2N x 2N, 4 copies.
  - "Triangle kaleidoscope" (p3m1), triangles: the equilateral triangle between three mirrors, side t = 5/6 of the detail size
    (15/30/60), so it has about as many cells as Third turns. Its smallest repeat is turned 30 degrees, but a repeat three
    times as long (3t x 3t) is a plain W x H repeat with 18 maps; mirrors run along grid lines, no cell is cut. The comment
    that said this could not be done is fixed.
- Fixed shapes (`G.locked`, `isLocked()` = locked and one tile): Push, Grow, Carve, Curves, Smooth step, Reset to roundest,
  mutations and fitting change nothing and say "Every edge of this tile is a mirror, so its shape can't change. Paint it, or
  switch to Two tiles to split it into two shapes you can sculpt." The Sculpt page shows that line under the tool switch
  instead of its settings; Explore hides fitting and breeding and says why; Reset to roundest is hidden. Surprise me picks
  them only with two tiles. Painting works as usual.
- Two tiles: both split into A and B; the line between them can be sculpted, the outer edges stay on the mirrors.
- Colours: Mirror boxes uses its four copies' colours (all four differ round each corner). Triangle kaleidoscope: the mirrored
  (downward) copies share the fourth colour and the upright ones take three colours, so copies sharing an edge always
  differ (a check); downward ones do meet at corners (six meet at each corner, so four colours cannot keep them all apart).
- Checks: both join every loop (turning points, mirror marks, random strokes, Curves with two tiles), starting triangle has 3
  corners (2 tiles: 3 and 4), base order guard still covers the older triangle kinds only, new fingerprints (p3m1 in
  golden_tri, pmm in golden_groups; nothing earlier changed), fixed-shape behaviour with the real mouse, the folded group.
- Timing: unchanged beyond noise; new rows `64 pmm` and `72 p3m1`.
- Not tested: a real phone; links, My designs and exports with these two by hand (same code path as the others).
### Phase 9f (2026-12-05)
- Two more kaleidoscopes in the Kaleidoscopes group (order: Mirror boxes, Square kaleidoscope, Triangle kaleidoscope,
  Six-way kaleidoscope):
  - "Square kaleidoscope" (p4m): the Mirror boxes square, plus a mirror along its diagonal. What you paint is mirrored
    eight ways round each corner.
  - "Six-way kaleidoscope" (p6m): the Triangle kaleidoscope triangle, plus three mirrors through its middle (corner to
    the middle of the opposite side). What you paint is mirrored twelve ways round each point.
- The extra mirrors cut cells in half, so they act on paint only ("inner" maps, `G.inner`): every pencil, spray, line,
  shape, stamp and eraser stroke is drawn again at each mirror image inside the tile, and Fill fills from each mirror
  image of the click. Each image is drawn by the canvas itself, so nothing gets blurred. `innerMaps()` (03) moves the maps
  onto wherever the tile sits (the copy that started nearest the middle, or what a file says).
- The inner mirrors show as dashed lines with an M in the middle (M follows the mirror marks switch) on the copy under the
  pointer, or the tile in One tile view, with any tool, painting included, so you can see where a stroke will be mirrored.
  Hidden by G; never drawn by exports.
- One tile only: their cards are hidden in Two tiles, and switching to Two tiles gives Mirror boxes / Triangle kaleidoscope.
  The shape is fixed as in 9e; the Sculpt note says "Paint it: what you paint is mirrored inside it too, like a
  kaleidoscope." Surprise me picks them only with one tile.
- No save format change: files, links and My designs store the kind's name as before.
- Checks: paint with the real mouse (pencil, spray, fill, stamp) at two detail levels each, then read the art back: every
  painted pixel has the same colour at its mirror images (under 0.1% differ, all by a pixel at the edge of a stroke; the
  check allows 0.5%); the M shows while painting and sculpting and never in exports; pushing changes nothing and says why;
  hidden in Two tiles. New labelled fingerprints (p4m in golden_groups, p6m in golden_tri; nothing earlier changed).
- Timing: unchanged beyond noise. New rows: painting a 2-second stroke takes p95 2.6 ms (p4m 64) and 3.3 ms (p6m 72),
  about the same as plain painting.
- Not tested: a real phone; links, My designs and exports with these two by hand (same code path as the others); how the
  M looks over busy art (looked at screenshots only).
### Phase 9g (2026-12-05)
- A "Stretch" slider (Pattern page, More settings, under Corner angle), 0.5 to 2: above 1 the repeat gets taller, below 1
  wider; its area stays the same, so squares become rectangles. For every square kind without quarter turns: Slide, Half
  turns, both Flip kinds, Mirror strips, Staggered mirrors, Mirror strips + half turns, Mirror boxes + half turns and
  Mirror boxes (9 kinds; the plan named 7: Slide and Half turns were added because they stretch just as well, and with
  Corner angle they can now be any parallelogram). Greyed out and at 1 for Quarter turns, Mirror pinwheel, Square
  kaleidoscope and every triangle kind (a quarter or third turn needs equal sides).
- Like the corner angle it changes how the lattice is drawn, not the cells: one change in `basis` (05) reaches the view,
  the brush, push distances, smoothing, Straighten, exports, breeding and the picture in My designs. Art stretches with
  the slider, as with Corner angle.
- Saved in the view of files, links and My designs (`view.stretch`); designs from before open at 1. Switching kinds keeps
  each tile's stretch; a new tile keeps the stretch in use when coming from a kind that can stretch, else starts at 1.
  Surprise me sometimes stretches (0.7 or 1.4). The two-tile starting pairs start at 1.
- Checks: every map of each stretchy kind stays a true turn, mirror or slide on screen at stretches 0.5-2 and corner
  angles 40-90 (lengths and right angles kept); the other kinds can't stretch; a 1.6 stretch makes Mirror boxes 1.6 times
  as tall; the slider greys out and comes back with the tile; random pushes and a smooth step on stretched Mirror strips,
  Flip-slides + half turns, Mirror boxes + half turns and Half turns (one and two tiles) stay gap-free with mirror marks
  on the mirror edges; file, link and an old file. All fingerprints unchanged.
- Timing: unchanged beyond noise (stretching adds no work per frame).
- Not tested: a real phone; exports of a stretched design by eye (they go through the same `basis`).

### Phase 10 plan: hexagon + triangle pairs (planned 2026-12-17)
Goal: starting pairs on the triangle grid, like the square ones (Checkerboard, Octagon and square...), so Two tiles
can start from a hexagon and a triangle that fit together, with third or sixth turns, then be pushed, painted, smoothed.

**What cannot be done as asked.** In this app a tile never contains a turning point inside it (its copies would lie on
top of each other; the hexagon would come out cut into wedges). So the classic pattern of regular hexagons with two
triangles each (3.6.3.6) cannot be two tiles here: every hexagon and triangle in it sits on a turning point. The pairs
below are honest hexagons and triangles with the turning points on their corners.

**One general way to make a pair** (`13-two-tile-families.js`): a family on the triangle grid is a group (`p3` or `p6`)
plus two seed points in lattice coordinates, A and B, neither on a turning point. Every cell goes to the nearest copy of
a seed (over all group maps and repeats), with B's distance squared lowered by a weight w (a "power diagram": the
pieces come out convex, in one piece, and cover everything once). Species = which seed; S.h[k] = the map that carries
the seed to that copy (so the tile frame is the seed's). Distances in screen terms (`basis(0)`, as `startTile` does).
"Size of tile A" picks w by halving until A's share of cells is the slider's value. Square families stay exactly as
they are (golden_more must not change).
Families (names on screen are a first try; screenshots decide):
1. **Hexagons and triangles** (`p3`): A at the middle of the regular starting hexagon (r = W/3: (r,0)), B at one of its
   corners that is not a turning point ((2r,0); its copies are the other two, (0,r) and (r,-r)). At w = 0, A is the
   regular hexagon and B nothing; as B grows, three small triangles cut into alternate corners of each hexagon; at 50%
   both are triangles (a triangle checkerboard); below 50% the roles swap. Triangle sides lie on grid lines.
2. **Triangle checkerboard** (`p3`): family 1 fixed at 50%, like the square Checkerboard (no slider).
3. **Hexagon flowers** (`p6`, to try): B seeds near the sixth-turn point so six B copies make a flower, A seeds near the
   third-turn points. Keep only if it reads clearly in a picture; otherwise drop it and say so.
Hooks to update: `pickFamily` (fresh on the family's own group at its triangle size, angle 60, stretch 1), `untouched`
(the family's group, not only `p1`), `resizeFamily`, the `#family` select and `REP_GROUPS` Pairs row, the Repeat library
pictures (`tools/make_repeats.py` PAIR script uses p1: make it use the family's group; regenerate `28b`), tooltips (TIPS
tables), Find anything (found by label), and CLAUDE.md ("The starting families are square-only").
Checks (new `# ----- triangle pairs` part): every new family at every detail level and at sizes 20/35/50/65/80: no gaps
(coverage check), each tile one piece, no tile empty, copies agree, A's share within a few % of the slider; picking it from
the library gives Two tiles on the right group; Undo goes back; a push and a smooth step stay gap-free; file and link round
trip; untouched + resize rebuilds. Add labelled entries to `golden_tri.json` for the new pairs only. Existing fingerprints
must all still match. Update the check that counts five pairs.
Speed: building a pair is a one-off (bisection of w over G.K cells, at most ~30 rounds); measure it once at detail 72.
Not in this phase: p31m pairs, hexagons with curved sides, mixing triangle and square cells.

### Phase 10 notes (built 2026-12-17)
- Built: `TFAMILIES` in `13-two-tile-families.js` (seed-based families, `nearSeed`/`buildTriPair`; the share is set by ordering cells on
  (distance to A) - (distance to B) and giving A the first share of them, so no bisection is needed; pickFamily at detail 72 measured about 46 ms, fresh tile included; later 23 ms with the exact outline).
  Families kept: **Hexagons and triangles** (`hexTri`, p3; starts at 80% so a hexagon with three small triangles; the slider takes it to two triangles
  at 50% and then roles swap) and **Triangle checkerboard** (`triChecker`, p3, fixed at 50%). Both in `#family`, the library's Pairs row (seven pairs now), with
  their own tips and pictures (`tools/make_repeats.py` PAIR now draws every copy of the family's group; the other pictures came out unchanged).
- Correction to the plan: the triangle sides do **not** lie on grid lines. A triangle through three turning points is turned 30 degrees to the grid, so its
  edges zigzag until Smooth step / the smooth setting (the screenshots and library pictures use smoothing). The hexagon's straight sides are also off the grid.
- Dropped: **Hexagon flowers** (p6). Four seed layouts were drawn; they came out as lopsided pentagons and trapezoids, nothing that read as hexagons or triangles.
- Checks: new part "triangle pairs" (builds at 18/36/72 and sizes 20-80: gap-free, copies agree, one piece, share within 4%, resize, library pick + Undo, real-mouse push/grow/carve/smooth, file and link round trip).
  The check that counted five pairs now counts seven. No golden entries added (golden_more's family loop only walks the square `FAMILIES`, on purpose, so its fingerprints are untouched).
- **Exact outline (added 2026-12-17):** both pairs now start with their exact mathematical outline: a curve of straight sides (`exactTile`/`exactCurve`/`exactSnap` in 13,
  Curves system of 11c), so the triangle sides no longer zigzag and need no smoothing. Corners are where three seed copies cost the same; the cells are then `cellsFor` the curve.
  `buildTriPair` now picks `w` from a gap between different differences (rows of cell centres lie exactly on sides, so cutting the sorted order through a row gave 4% errors and zigzags);
  `cellsFor` tests centres a hair aside (`CELL_HAIR`) so such a row goes to one tile. A push, grow, smoothing etc. lets the curve go as for any curve; resize rebuilds it.
  Checks: all 18 builds have a curve of straight single-piece sides, `cellsFor` equals the cells, rig fine, share within 4% (worst measured 2.0% off, at detail 18), file/link round trip keep the curve, Undo of the pick, push lets it go.
  pickFamily at detail 72 (median of 9, this machine): hexTri 23 ms (28 ms before), triChecker 18 ms (10 ms before).
- Not tested: a real phone, 3D/export of these pairs by hand, p31m/p6 pairs (none exist).

### Phase 13 idea: a finer triangle grid with twelve straight directions (recorded 2026-12-17)
Owner's ask after phase 10: record this in the plan ("we can probably think of a way to introduce it and still feel buttery smooth").
- **What it is.** Each grid triangle cut into six along its lines of symmetry (the 30-60-90 triangles of the "kisrhombille"
  tiling). The grid then has straight lines every 30 degrees, not only every 60, and the middles of triangles and of edges
  become cell corners.
- **Why.** Shapes the triangle grid can only zigzag come out straight: the triangle sides of the phase 10 pairs (without a
  curve), hexagons turned 30 degrees, and 12-sided shapes. It would allow:
  - mirrors through triangle middles, so `p6m` and `p3m1` as real kinds of repeat (today they are paint-only on top of p3m1);
  - dodecagons and the 12-sided Archimedean tilings (4.6.12, 3.12.12), and hexagon + triangle + square families;
  - Islamic-style star patterns, which live on these lines;
  - shapes built from the hat monotile's own pieces: each of its kites is two of these triangles, so hat-like and
    turtle-like tiles could be sculpted exactly in the repeating editor (the never-repeating hat stays in its own editor);
  - sculpting that snaps to 30-degree steps.
- **Cost.** Six times the cells at the same Detail, so push, smoothing, paint moves and outlines do about six times the work
  per tile. A whole new `GRID` (like phase 4 on triangles): base cells, groups, lookup, starting tiles, fingerprints, and
  every check that loops over grids.
- **Ideas for keeping it smooth** (to measure, not assume): offer it as its own choice ("Fine triangles") and never switch
  to it on its own; give it smaller Detail sizes so tiles keep about today's cell count; let a drag work on the coarse
  grid and refine on release; lean on the speed work still to come (R2 batches B-E) before starting; time `bench.py` rows
  for it from day one with the p95 under 16 ms target.
- **Next step:** a short review (what it enables, measured cost on a prototype grid) for the owner before any building.
- **Prototype (2026-12-17, branch claude/project-thread-1lh5ut, plan `reviews/13-fine-grid-prototype-plan.md`):** `02b-grid-fine.js`, groups
  `fp3`/`fp6`, only with `?fine` (nothing saved then). Lattice unit = 1/6 of a triangle side; vertices meet 4, 6 or 12 cells (09 and 11 generalised,
  other grids bit-identical; full check.py 636/636). Measured (`tests/bench_fine.py`): at equal cell counts the fine grid costs the same as today
  in every row (push p95 4-13 ms, painted push p95 17-35 like p3/p6). At six times the cells: plain push p95 15 ms, painted push p95 46, Grow p95
  24 (fp3) and 72 (fp6: `near()` scans a square window). So: offer Detail sizes with today's cell counts, not six times more. A p3 hexagon turned
  30 degrees cannot tile (lattice fixes its turn). Open: brush size counts lattice units (6x smaller on screen), Repeat button has no picture,
  two-tile split not straight, no mirror kinds yet.
- **Step 1 built 2026-12-18** (`reviews/13-fine-grid-step1-plan.md`): always on, saves like any kind; cards "Fine third turns"/"Fine sixth turns"
  in Slide and turn and the Repeat library; a fair brush (`GRID.brushUnit`, `bu()`/`bv()` in 05: same width on screen as the triangle grid); Grow's
  cell offsets cached (fp6 180 Grow p95 18 to 15 ms). Next was: real six-way mirror kaleidoscopes (done in step 2), straight hexagon + triangle pairs and 12-sided shapes, faster Grow.
- **Step 2 built and pushed 2026-12-18** (`reviews/13-fine-grid-step2-plan.md`, owner: "yes, go"): "Fine six-way kaleidoscope" (`fp6m`, the real
  p6m: mirrors on cell edges, tile = a 30-60-90 triangle, locked with one tile, 144/324/1764 cells) and "Fine third turns + mirrors" (`fp31m`,
  sculptable, 288/648/3528 cells). Engine timings (one run): fp6m 180 push move 4.2 ms, painted release 8.1; fp31m 180 painted smooth 35.5 (p31m 72:
  37.3). Weak: turned fp6m copies meeting only at a corner can share a colour; the two-tile split is a straight line through the triangle, not chosen.
  Loose ends done 2026-12-19 (see CODE-NOTES "Phase 13 loose ends"). Was left: (30-degree snapping, a
  straighter two-tile split on fp3/fp6).
- **Step 4 built 2026-12-18, pushed** (`reviews/13-fine-grid-step4-plan.md`): faster Grow/Carve at the finest Detail. Profile of one fp6 180 Grow drag: `paint()` 2.4 ms a frame, of which `tidy()` ('keep in one piece') 2.05 ms, nearly all in `components()` (0.86 ms a call, about 2.3 calls a frame; the cell search `brushAt` only 0.05); the outline trace (2.5 ms, only on frames where cells changed) and `draw` (1.2 ms) are the rest. Fix: `components()` (03) now flood-fills over a flat array on the tile's bounding box instead of a Map with large number keys; same order of work, so the same results (no golden file touched). Side by side, old vs new, p50/p95 ms: fp6 180 Grow 1.9/11.8 to 1.1/6.3, Carve 1.6/6.2 to 0.9/4.2; fp3 180 Grow 3.7/4.8 to 3.1/4.2; fp6 90 Grow 4.5 to 4.2; p1 64 Grow 2.2 to 1.2; p3 72 Grow 5.1 to 3.8. Not done: the outline trace (string-keyed Map) is now the biggest part of a frame where cells changed.
- **Step 3 built 2026-12-18, pushed** (`reviews/13-fine-grid-step3-plan.md`; search `tools/find_fine_pairs.py`, sheet `mockups/fine-pairs.html`): the owner
  picked one pair from the sheet, **Hexagons and diamonds** (`hexDiamond` in `TFAMILIES`, `fp3`, `fixed:true`, A = six-sided, B = 60/120 diamond; no twelve-sided
  starts, no other pairs). Seeds A (2,2), B (8,W-4) give 6 + 4 straight sides, one piece each, at Detail 54, 90 and 180. The hexagon is **not regular**: all six
  corners are 120 degrees but the sides go long, short, short, long, short, short (45 / 6.9 / 6.9 on screen at 90, long : short about 6.5 : 1); the diamond's
  four sides equal the long side. It exists at one share: 25% at 90 and 180; at 54 the short sides would be 2.4 steps, so the nearest real shape (2 steps) has
  21% and `sizeAt:{54:21}` starts it there. **No curve**: the sides already lie on cell edges, so the pair is plain cells (`plain:true` skips `exactTile`).
  New small hooks: `famSize(F)`, and `again:true` + `rebuildFamily(N)`: changing Detail on an untouched pair rebuilds it rather than resampling (17, Detail
  `onchange`), because the shape only exists at exact sizes. Library picture by `tools/make_repeats.py` (one new line in 28b), Pairs row (eight pairs),
  `#family` option, tip. Checks: new part "fine pairs" (9 checks: three Details gap-free/copies agree/one piece/6+4 sides/angles/share, rebuild on Detail change,
  file + link, library pick + Undo, Find anything, real-mouse push/grow/carve/smooth); the pair counts in two older checks went 7 to 8. No new golden labels (the golden
  family loops never walk `TFAMILIES`). Build at Detail 180 (pickFamily, median of 7): 17 ms (`bench_fine.py` row "pair hexDiamond build").
  Picking it from the library on a square tile lands on Detail 90 (middle size). Not tested: a real phone, 3D/print of it.

### Phase 15 idea: a fine square grid (prototype and step 1 built 2026-12-19, pushed)
Owner 2026-12-19: "you can start on the fine square grid now" (ahead of photos). Plan `reviews/15-fine-square-prototype-plan.md`, modelled on phase 13's.
- **What it is.** Each square cut in eight right-angled triangles by its two diagonals and two middle lines; straight lines every 45 degrees. Lattice unit
  = half a coarse square's side; each 1 x 1 unit holds 2 cells, the diagonal alternating like a checkerboard so 2 x 2 units make an X. Vertices: 8 cells meet
  where both coordinates have the same parity (coarse corners, square middles), 4 where they differ (edge middles).
- **Prototype (`src/js/02c-grid-fine-square.js`, `41-finesq-start.js`), only with `?finesq` (or `window.FINESQ_GRID`); `?finesq=p4d` / `=p4m` open the other two
  kinds.** Nothing is saved while it is on (`keepLocal`, `galleryAuto`, `galleryFlush` return early); no cards, no library entry. Detail 16/32/64 as for the square grid.
  Kinds: `qp4` (p4's maps, square tile T x T with T = round(N/sqrt 2): 242 / 1,058 / 4,050 cells), `qp4d` (the same group on the lattice turned 45 degrees,
  tile a diamond with side vector (p,p), p = N/2 so 256 / 1,024 / 4,096 cells; the repeat is axis-aligned 2N x 2N with 8 maps), `qp4m` (the real p4m: tile =
  the triangle (0,0),(N,0),(N,N), three mirrors on cell edges, N x N cells = 256 / 1,024 / 4,096, locked with one tile, eight colours; two tiles cut at x = 0.7 N).
  Only 09 and 11 (generalised in phase 13) were needed unchanged; outside 02c/41 only the three saving guards (16, 30) and tests were touched.
- **The diamond works**: a square turned 45 degrees tiles by quarter turns as a sculptable tile, its sides run along cell diagonals (p must be even), pushes stay
  gap-free. It needs its own kind (`qp4d`), because a diamond cannot be the tile of the axis-aligned p4 (its area 2p^2 cannot equal T^2 for whole numbers).
- **Measured** (`tests/bench_finesq.py`, two runs, medians, this computer): at about the same cells as p4 the fine grid costs the same (qp4 64 vs p4 64: push p95
  6.2 vs 5.8 ms, painted push p95 17.6 vs 18.8, Grow p95 2.2 vs 0.9). At 4x the cells (qp4 128, 16,562 cells): push p95 19.2 ms, painted push p95 56, Grow p95 8.2;
  qp4 64 (4,050 cells) is well under 16 ms. Kaleidoscopes (two tiles, push from the A|B line): qp4m 64 push p95 6.3 vs pmm 64 8.2; qp4m at 16,384 cells 26.6 ms.
  So, as for phase 13: offer today's cell counts, not 4x more.
- **Step 1 built (2026-12-19, plan `reviews/15-fine-square-step1-plan.md`, owner: "Plan and build it"):** the grid is always on (no `?finesq`, no start-up file, no saving guards);
  three cards with three names each: Fine quarter turns / Whirligig / p4 (qp4), Diamond quarter turns / Argyle / p4 (qp4d), Fine 8-way kaleidoscope / Compass rose / p4m (qp4m, real mirrors),
  in the Repeat library (qp4 and qp4d after fp6, qp4m after Compass) with one-tile and two-tile pictures (only the six new pictures changed in 28b). Found and fixed on the way: file open could
  not read any qp design (`openProject` built the cell list without the kind of repeat), and qp4d had no colour plan (touching copies shared colours). **Brush: no change was needed** (`bu()` stays 1):
  the screen scale is view/N, so at one Detail level the brush, push reach and pen are already the square grid's width (checked, within 5%, and a real painted line). Speed at the real sizes
  (two runs, medians, `tests/bench_finesq.py`): qp4 64 (4,050 cells) vs p4 64 (4,096): push p95 7.3 vs 5.7 ms, painted push p95 20.0 vs 18.8, Grow p95 3.2 vs 1.1; qp4d 64 7.8 / 19.8 / 3.5;
  two-tile qp4m 64: push p95 8.4 (pmm 6.6), "Back to the roundest" 65 ms (pmm 34; 22 ms at 32, 253 ms at the prototype's 16k cells), so under the 100 ms line and left alone. Painted push p95 of about 20 ms
  is p4's own (18.8) too. `tests/bench.py` old page against new: median ratio 0.98-1.03 over 180 rows (noise). The old page, given a qp design as a file, a link or an autosave, says
  "That file could not be opened. It may be damaged.", changes nothing and starts on Slide (its autosave then writes over the qp one). 84 `qp4*` fingerprint labels added to `golden_tri.json` (none of the 344 older ones changed).
- **Weak / not done:** the diamond's pushed sides show the cell staircase until smoothed (as every kind); the Detail tooltip ("N triangles along each side of the repeat") is only roughly true for these kinds;
  the brush is about 1.4 times larger next to the tile than on p4 (the tile is 0.7 of the view); `CHARACTERS8` (check.py) loops over the first two grids only; Surprise me and
  Fit my shape were not tried by eye with it on (the checks that loop over `GRIDS` cover them); the "painted smooth step" bench row of some partners (p4 32, p4 64, pmm 32 x2) looks like an early stop, not a real cost.

### Phase 14 notes: Hexagon slide, Hexagon half turns, Hexagon flip-slides (built 2026-12-18, pushed; plan `reviews/14-hexagon-slides-plan.md`)
Owner: "can we do that?" / "Yes, add both" / "build". Three new kinds on the TRIANGLE grid (`TRIANGLE.groups`), all with the same starting tile as
third turns: the straight regular hexagon of side r = T/3 (T = Detail, 18/36/72, so r = 6/12/24) centred at (r,0), sides on grid lines, 2T*T/3 cells
(216/864/3456, equal to p3's). Hexagon centres form the lattice L spanned by a=(2r,-r) and b=(r,r) (a+b=(3r,0), 2b-a=(0,3r)).
- **`tp1` Hexagon slide**: W x H = T x T, ops I, T(r,r), T(2r,2r) (3 copies). No turns at all.
- **`tp2` Hexagon half turns**: W x H = 2T x T, `closure` of T(2r,-r) (the slide a) and the half turn x -> (3r,r)-x (6 maps). The half turn sends the
  hexagon at (r,0) to the one at (r,0)+b. Its turning points are side middles only (the b-sides and the sides between a and b: those sides map onto
  themselves reversed, so they must stay S-shaped; the a-sides are matched by the slide); never the hexagon's middle, a corner or a triangle's middle.
- **`tpg` Hexagon flip-slides**: W x H = T x 2T, `closure` of the glide [1,0,1,-1,r,r] (MX in the grid line v = r/2, then a slide of 3r/2 along it:
  (u,v) -> (u+v+r, r-v)) and T(r,-2r) (6 maps). A glide has no fixed point, so a triangle can never land on itself. Its line is a grid line (r is even).
  A side's partner is not always the opposite side: pushing the side towards sector 0 (offset (r,-r/2)) moves sector 4 (offset (-r/2,-r/2)), checked.
- Hooks: `names` (cards "Hexagon slide", "Hexagon half turns", "Hexagon flip-slides"), `start()` (the hexagon; r = N/3 because tp2's W is 2T), hidden `#sym` options,
  pattern-page cards (tp1, tp2 after fp6 in Slide and turn, tpg after fp31m in With mirrors) and Repeat library (`REP_GROUPS`), library pictures by
  `tools/make_repeats.py` (3 new lines in 28b, drawn straight: warm = slid or turned, blue = flipped), Find anything (by `REP_GROUPS`). No mirror marks (`MIRROR_SYMS` unchanged).
  Corner angle stays 60, no Stretch. `tpgg` (flip-slides both ways) was left out of phase 14 and built in phase 17 (see "Phase 17 notes"). (This note first said its glide across the grid lines "cuts triangles": wrong, the map is whole-number with determinant -1, so triangles go to triangles; it only needs the bigger T x 4T repeat.)
- **A bug the new kinds exposed**: `TRIANGLE.base()` cached its cells by `N:ops:W:H`, and tp1 (3 maps, T x T) has the same key as p3, so whichever was
  built first gave its cells to the other (a check part failed only in a long run). The key now also holds the first non-identity map. Cells of existing kinds are unchanged
  (golden files unchanged). The fine grid's `base()` has the same style of key (no clash yet).
- Checks: new part "hexagon slides" (18 + 7 checks: whole numbers, every base cell matched once per map, copies agree, cell count = 2N*N/3, no turning point inside the
  hexagon or on a corner, 6 corners all 120 degrees, for each kind at 18/36/72 and one/two tiles; a real-mouse push on one side changes that side and its partner only and the
  partner loses what the side gained (tp1/tp2 partner = opposite side, tpg = sector 4); file + link round trip; Detail changes; library pick + Undo; Find anything). TRI_START now expects 6
  corners for tp* with one tile. `golden_tri.json`: 87 new `tp*` labels (`--record-fine` adds `fp*` and `tp*` labels that are missing); every existing entry unchanged.
  Surprise me draws from every kind, but no seeded check shifted (none had to be re-seeded).

## Paint update (planned 2026-12-05)
The owner's brief is saved word for word in `PAINT_BRIEF.md`; the look reference for magic brushes and effects is
`mockups/brushes.html` (a mockup only, not code to paste in).

### Decisions (owner, 2026-12-05)
- The paint update comes before phases 10-12 ("fix the foundations first").
- Aperiodic doodling gets the new brushes too, as the last phase (P13).
- Old pixel paintings open exactly as before, pixel for pixel, as their own layer called "Old painting".
- New save format version 4. Older copies of the app (such as the claude.ai copy) then say the file is from a newer
  version and change nothing, instead of silently dropping the painting.

### How paint works today
- Each tile kind has one picture of 768 x 768 squares, each holding one palette colour (about 3 squares per grid
  cell). Tools draw, then every square is either fully painted or not: no see-through, no soft edges, and blocky
  when zoomed in.
- Each copy on screen draws that picture again, and the whole picture is rebuilt after any change.
- Push moves the paint square by square on every frame of a drag (the slow frames, 13-30 ms); smoothing, fit and
  Curves bend it with `morphPaint`.
- Undo keeps a whole copy of the picture (about 0.6 MB) per step; long paintings make share links too long.
- Aperiodic doodles are already stored as lines, not squares.

### The foundation: three options
- **A. Bigger pictures** (say 2048 x 2048, full colour with see-through). Simple, but 16 MB per tile kind, Undo
  copies that, saved files and links get huge, phones can run out of memory, and it still goes blocky up close.
- **B. Strokes as the painting (chosen).** Each stroke is kept as a short recipe: its points, pen pressure, brush,
  size, colour, opacity, layer, slider settings and a random "seed". The app draws the recipes into a picture at
  exactly the screen's resolution and keeps that picture until something changes. This is how the mockup and the
  aperiodic doodles already work.
- **C. A mix** (strokes while drawing, flattened into pixels afterwards). Can't reshape a stroke later and keeps
  A's memory problem.

Why B, for each point in the brief:
- **Fine detail, smooth edges, no seams.** Drawn fresh at any size, with smooth (anti-aliased) edges. A stroke
  that crosses a tile edge is kept for every copy it touches (the same rule as today) and drawn whole, then trimmed
  to that tile, so the line runs on unbroken across the edge. A check will read pixels along tile edges.
- **Redraw only what changed.** Each tile kind keeps a ready picture of its art; a new stroke is added on top
  rather than redrawing everything. The pattern is drawn from one picture of the repeat, tiled across the screen,
  instead of drawing every copy every frame. With layers, only three ready pictures per tile kind are kept (below
  the layer in use, the layer in use, above it), so memory does not grow with the number of layers.
- **Memory and Undo.** A stroke is a few hundred bytes; Undo keeps lists of strokes and shares the unchanged ones.
- **Saving, autosave, My designs, share links.** Strokes are small and pack well, so most paintings will fit in a
  link. Version 4 format, with a sample version 3 file kept in `tests/saves/` so old files keep being checked.
  Old pictures become the "Old painting" layer, drawn and moved exactly as today (the current code is kept for it).
- **Paint following the tile (Push, Smooth, fit, Curves).** The points of each stroke move instead of the squares.
  Push already works out a smooth movement for the whole pattern, so points simply follow it; smoothing, fit and
  Curves use the movement `morphPaint` already works out for each tile. Magic brushes regrow their leaves and twists
  along the moved line, so leaves don't get squashed. While a Push drag is under way the ready picture is bent
  through a coarse mesh (cheap), and the strokes are moved once when you let go. This is the main speed risk and
  will be measured.
- **Kaleidoscopes and every kind of repeat, one and two tiles.** Same rules as today: kept per touched copy, drawn
  again for each inner mirror. Nothing new per grid.
- **Inks that follow the tile colour.** Kept: see-through white or black over each copy's own colour.
- **Exports.** Pictures and colouring pages are drawn fresh at the size chosen, so 4K and A4 at 300 dpi are crisp.
  SVG gets real lines for plain strokes (neon and metal parts go in as pictures). 3D is unchanged (outlines only).
- **Fill** is worked out on pixels at the moment you click (with a tolerance), then turned into an outline and kept
  as a shape, so it stays sharp and moves with the tile.
- **Eraser** is an "erase" stroke in its layer, so it rubs out every brush, effect and the Old painting alike.

### Phases
Each phase: `tests/check.py` and `tests/bench.py` before and after, new checks for what is new, one commit, this
file and CLAUDE.md updated, then stop and say what to try and what was not tested. Nothing is pushed until the owner
has tried it and said yes. Painting fingerprints (`golden_paint.json` and the painted entries in the other golden
files) change on purpose in P1a: they are re-recorded in their own commit and new checks take over (no seams, old
saves pixel-identical, the same stroke always draws the same, every kind of repeat with one and two tiles).

| # | Phase | Effort | Status |
|---|-------|--------|--------|
| P0 | Brief, mockup and this plan saved; new bench rows measuring today's painter (finest detail, 200 strokes, painted push) as the baseline | S | Done and pushed |
| P1a | Foundation: strokes, ready pictures, drawing from one repeat picture; today's tools rebuilt on it (pencil, spray, eraser, line, rectangle, ellipse, filled shapes, stamps, rainbow ink, inks that follow the tile, fill, pick, kaleidoscopes); Undo; Old painting layer; save v4, autosave, My designs, links. Looks the same apart from smooth edges | L | Done and pushed 2026-12-06 (see "Phase P1a") |
| P1b | Foundation: paint follows Push (mesh while dragging), Smooth, fit, Curves and two-tile changes | M | Done and pushed 2026-12-06 (see "Phase P1b") |
| P1c | Foundation: exports drawn fresh (pictures, colouring page, SVG lines) | S-M | Done and pushed 2026-12-06 (see "Phase P1c") |
| P2 | Mockup `mockups/paint.html`: compact floating toolbar, options only for the tool in hand, panels tuck away while drawing, phone and desktop, light and dark, plain tooltips, new palettes (including ones that suit the tile colours) | S-M | Done 2026-12-06, approved (see "Phase P2") |
| P3 | Build the new paint panel and palettes from the approved mockup (the old swatch set goes) | M | Done and pushed 2026-12-06 (see "Phase P3") |
| P4 | Brush basics: size and opacity with quick keys, soft or hard edge, flow, steadiness, pen pressure, a cursor of the true size and shape, faint ghost cursors on the other copies; Spray folds into Brush as a style (owner, 2026-12-06: see "Phase P3") | M | Done and pushed 2026-12-06 (see "Phase P4") |
| P5 | Layers: add, show/hide, reorder, opacity, blend modes | M | Done and pushed 2026-12-07 (see "Phase P5") |
| P6 | Fill with tolerance, gradient fill, eyedropper, recent colours, saved palettes | S-M | Done and pushed 2026-12-07 (see "Phase P6") |
| P6.5 | Gradients, fuller: many colours, movable stops and midpoints, sharpness, linear / round / sweep / mirrored, repeat, smooth colour mixing, editing the last gradient on the pattern, presets and My gradients (owner, 2026-12-07) | M | Done and pushed 2026-12-07 (see "Phase P6.5") |
| P7 | Select, move, resize, rotate (pick whole strokes by tapping or lassoing; the Old painting layer moves as a whole) | M-L | Done and pushed 2026-12-09 (see "Phase P7") |
| P8 | Shapes, and hold at the end of a stroke to straighten a rough line or circle | S-M || Done and pushed 2026-12-09 (see "Phase P8") |
| P9 | Magic brushes Vine, Rope and Ribbon: picture buttons, sliders that reshape the last stroke live, Shuffle; the random details stay the same after saving, reopening, Undo and export. Split into P9a-P9e (owner, 2026-12-11: small sessions) | L | |
| P9a | Vine, the first magic brush: a new kind of stroke that keeps its path and a random seed, and builds its stem and leaves from them when drawn. Picture button, saved in files and links, Undo, every kind of repeat. Leaves follow the line when the tile is pushed or smoothed. | S-M | Done and pushed 2026-12-11 (see "Phase P9a") |
| P9b | Groundwork for more magic brushes: one Magic button and row, magic brushes drawn from a short shared list of steps. Rope was built and taken out again (owner, 2026-12-11: "looks unprofessional"; people expect a braided look) | S | Done and pushed 2026-12-11 (see "Phase P9b") |
| P9c | Mockup: the "Make a brush" square (a mini canvas), how Stamp and Bend look along a stroke, My brushes | S || Done and pushed 2026-12-11 (`mockups/pattern-brush.html`), answered (see "Phase P9c") |
| P9d | Pattern brushes, part 1: draw a short piece on the mini canvas with the usual tools; Stamp mode repeats it along the stroke, turned to follow it; the brush is kept with the design (files, links, Undo, every kind of repeat) | M || Done and pushed 2026-12-11 (see "Phase P9d") |
| P9e | Bend mode (the piece flows round curves, its points moved along the stroke); ready-made pattern brushes with proper shading: twisted rope (two strands), braid (three), ribbon | S-M || Done and pushed 2026-12-11 (see "Phase P9e") |
| P9f | My brushes: save, rename, delete and reuse pattern brushes across designs; and a drop-down gallery in place of the growing row (owner, 2026-12-11): one button shows the brush in hand and opens a grid of all brushes (ready-made, then yours), each with its picture, its name and two small symbols: Bend or Stamp, and "follows my ink" or "keeps its colours"; Edit and Delete from the gallery | S-M | Done and pushed 2026-12-11 (see "Phase P9f") |
| P9g | Sliders that reshape the last magic stroke live (leaf size and spacing, piece size and spacing, width), and Shuffle to re-roll its random details (was P9d) | S | Done and pushed 2026-12-11 (see "Phase P9g") |
| P9h | Finishing: speed rows in bench.py for drawing and pushing magic and pattern strokes (a simpler drawing while dragging if needed), SVG as real shapes, checks across every kind of repeat, one and two tiles (was P9e) | S | Done and pushed 2026-12-11 (see "Phase P9h") |
| P9h2 | More tools on the Make a brush canvas (owner, 2026-12-11: "a little limited even though it's not meant to be super detailed"): paint can (fill an enclosed area of the piece), eraser, straight line, rectangle, soft brush, pick a colour from the piece, and move/flip/turn the whole piece | S-M | Done and pushed 2026-12-11 (see "Phase P9h2") |
| P9i | Fun presets: a few ready-made pattern brushes that show ideas people may not think of at first, to get them going (owner, 2026-12-11) | S || Done and pushed 2026-12-11 (see "Phase P9i") |
| P9j | Brush size while drawing (owner, 2026-12-12): the mouse wheel and [ ] change the size mid-stroke, eased so the line swells smoothly (magic and pattern brushes too); Ctrl + wheel resizes any time; hold Ctrl and drag to resize with a big ring and the number | S | Done and pushed 2026-12-12 (see "Phase P9j") |
| P10 | Colour effects Flat, Neon (glow strength) and Metallic (shine); gold, silver, copper; darker "night" tiles with neon (can be switched off); lighter glow while drawing, full glow on release; on ordinary brushes too | M | Done and pushed 2026-12-12 (see "Phase P10") |
| P10c | Neon refinements (owner, 2026-12-12): (1) Vine's bright stem is too wide for the vine: make it thinner, in step with the stem; (2) a short bright flick up the middle of each Vine leaf, like a centre line (built from the same leaf shapes, so it moves and saves with them); (3) the speckle haze shows as a big rectangle: the haze is cut off by the box the dots are stored in, which never got the glow's extra reach (speckle boxes use the dot size, not `reachW`). Once it reaches far enough, the blur already gives each dot its own halo, and where they overlap they merge into one haze that follows the shape of the cloud (the owner's two ideas are the same thing here), so no envelope needs working out. Check: no hard edge round the haze; the speed of Neon speckle | S || Done and pushed 2026-12-12 (see "Phase P10c") |
| P10b | Two layers in the brush canvas (owner's idea, 2026-12-12): "Follows my ink" and "Keeps its colours" in place of the one switch, so part of a brush takes the ink and part stays as drawn (a ladybird's spots, a fairy light's wire); the other layer shown faintly; per-piece flag in saved brushes, old brushes open as before (switch on: all follow; off: all keep); a pass over the ready-made brushes | S || Done and pushed 2026-12-12 (see "Phase P10b") |
| P11 | Follow the thread: tap a painted line, the whole connected line lights up across the pattern with a glow running along it, and says whether it loops or goes on forever (traced once per tap) | M-L | Done and pushed |
| ~~P12~~ | Same scribble, different rules: dropped by the owner (2026-12-12) after P11 turned out a quick novelty | | Dropped |
| P13 | Aperiodic doodling gets the new brushes, effects and panel | M | Done and pushed |

Rough total: about 50-60 short sessions. The foundation (P1a-P1c) is the biggest single block; P2 onwards are each
usable on their own.

### Smoothness
New `bench.py` rows (baseline in P0, then every phase): painting at the finest detail with 200 strokes and 3
layers on p1 64, p6 72 and p6m 72; pushing a tile painted with strokes; drawing a magic brush stroke; neon while
drawing and on release. Target: slowest typical frames (p95) under 16 ms. No real phone has been tried; each phase
will say so.

### More decisions (owner, 2026-12-05, answered ahead)
- Neon and Metallic work on ordinary brushes too (P10).
- Night tiles: a switch decides whether they are saved with the design. Off: the design opens on normal tiles.
- ~~"Keep this one" (P12)~~: P12 was dropped (2026-12-12).

### Phase P0 (2026-12-05)
- `tests/bench.py` has a "busy painting": 200 strokes from a fixed random sequence (short wandering lines, 8 colours,
  random pen sizes), painted through today's pencil. Only its painting step will change when the foundation does,
  so the same 200 strokes are timed before and after. New rows: `busy <detail> <kind> ...` (time to paint the 200
  strokes, one frame drawing them, autosave time and size) and `frames ... paint busy` / `frames ... push busy`
  (a real 2-second drag over the busy painting). Layers do not exist yet, so the "3 layers" rows come with P5.
- Baseline on the owner's computer (one run; runs swing by about 10%):

  | Row | 64 p1 | 72 p6 | 72 p6m |
  |---|---|---|---|
  | Paint the 200 strokes (all at once) | 140 ms | 373 ms | 771 ms |
  | Draw one frame of the busy painting | 1.6 ms | 2.1 ms | 3.3 ms |
  | Autosave | 2.1 ms, 87 KB | 2.1 ms, 56 KB | 2.4 ms, 60 KB |
  | Painting over it, p95 per frame | 1.9 ms | 2.4 ms | 2.5 ms |
  | Pushing it, p95 per frame (release) | 12.5 ms (9.0) | 14.7 ms (7.6) | - |

- What this says: today's painter is cheap to draw because each copy just shows one small blocky picture; the new
  sharp painting has to stay close to these numbers. Pushing painted tiles is the tight spot (12-18 ms p95 against
  the 16 ms target), as expected. An 87 KB autosave is already far past what a share link can carry (about 8 KB).
- These numbers count script time only, not the browser's own painting of the screen, as before.
- No change to the app; all checks pass.

### Phase P1a (2026-12-06)
What changed for the owner:
- Painting is kept as strokes (a short recipe per stroke) instead of a 768 x 768 grid of blocky pixels, and drawn at
  the screen's own fineness: smooth edges at any zoom. Every tool works as before: pencil, spray, eraser, line,
  rectangle, ellipse (filled or not), stamps, rainbow ink, inks that follow the tile colour, fill, pick, and the
  Square and Six-way kaleidoscopes. Undo, Clear, saving, autosave, My designs and links all carry the strokes.
- A line crossing a tile edge shows no seam (checked in all 17 kinds of repeat, one and two tiles).
- Old paintings open as the "Old painting", pixel for pixel as before (4 painted samples checked against the page
  before this phase). The eraser rubs out both.
- Files are now version 4 (they add the strokes). Version 3 files open as before; an older copy of the app refuses a
  version 4 file and says it comes from a newer version.
- Changing Detail scales the strokes with the tile.
- Fill traces the area it fills into an outline and keeps that, so it stays sharp.
- Two small changes in look: see-through strokes (the inks that follow the tile colour) now build up a little where
  two different strokes overlap, like a marker (one stroke never darkens itself, including its mirror images). And
  overlapping mirror images of an eye stamp are layered as the old painter did, so they stay mirrored.

Not yet (by plan): strokes do not move with Push, Smooth, fit or Curves; the tile changes under them (P1b). Exports
use a ready picture of the strokes, not yet drawn fresh at the export size, and the SVG has them as a picture (P1c).

Speed. bench.py counts script time only. The new drawing fills the screen from one repeat picture, which the browser
paints a moment later, so script time flatters it. With painting forced to finish (one-pixel read, median of 15,
busy painting), old page against new on the same computer:

| | 64 p1 | 72 p6 | 72 p6m |
|---|---|---|---|
| Whole frame from scratch | 5.1 -> 9.4 ms | 14.8 -> 15.7 ms | 15.3 -> 19.1 ms |
| A push step and its frame | 10.0 -> 7.5 ms | 20.8 -> 13.2 ms | 18.9 -> 13.8 ms |

bench.py frames (script time, p95): painting 1.4-6.7 ms everywhere (P0 1.9-2.5), pushing the busy painting 4.6 / 8.5 ms
(P0 12.5 / 14.7), painting 200 strokes in one go 33 / 120 / 129 ms (P0 140 / 373 / 771), autosave 107-112 KB (P0
56-87 KB; the strokes are not packed yet, and links drop them past 8,000 characters as before).
On the way, two slow spots were found and fixed: every copy on screen rebuilt the stroke being drawn (p6m painting
p95 was 300 ms), and every copy went through a scratch picture (a busy p6 frame 50 ms).

Checks: painting fingerprints (`golden_paint.json`) re-recorded on purpose (they now fingerprint the strokes), in their
own commit. New checks: no seams in every kind of repeat; old paintings pixel for pixel (`tests/saves/expected_pixels.json`);
a painting saved to a file and reopened has the same strokes and looks the same, and survives a reload; Detail scales
strokes and Undo restores them; strokes too big for a link are left out. The kaleidoscope check reads soft edges
fairly (a pixel counts when it lies between the darkest and lightest pixels around its mirror image).
Not tested: real phones and pens with the new painter, a real GPU browser's timings, very long strokes (thousands of
points) and very many strokes (thousands): the ready pictures keep them cheap to show, but Undo after one rebuilds the
picture from all strokes.

### Phase P1b (2026-12-06)
What changed for the owner:
- The painting now moves with the tile, like paint on a rubber sheet: Push, Smooth step, Reset to roundest, fit to a drawn
  shape, Curves, the two-tile settings and Surprise me all carry it along. Straight lines bend where the tile bends, and get
  thinner where the tile is squeezed and wider where it is stretched; rectangles and ellipses stretch with it; stamps move
  and grow or shrink but keep their shape. Grow and Carve still leave the paint where it is, as before.
- While you drag a push, the painting bends live with the tile (a quick picture bent by the graphics card); when you let go,
  the strokes themselves are moved. In a very tight swirl the live picture is a little coarser than the final one.
- If a moved stroke now reaches into a neighbouring tile, it is drawn there too, so no gaps appear.
- The Old painting moves exactly as it always did.

How it works, in short: a change of shape is a movement of the whole pattern that keeps its symmetry, so each stroke's
points are moved once and every copy follows. For a push, each short step of the push is undone exactly (a point that
"came from" somewhere is sent there); for smoothing and the rest, the movement each tile already had for the Old painting
is used.

Speed (bench.py, script time, this computer; old -> new):

| | 64 p1 | 72 p6 |
|---|---|---|
| Pushing the busy painting, slowest frames (p95) | 5.9 -> 9.4 ms | 16.2 -> 16.7 ms |
| Letting go of that push (2-second drag) | 2 -> 70 ms | 1.9 -> 220 ms |
| A smoothing step on the busy painting | (not measured) 8 ms | (not measured) 99 ms |
| Painting, any row | unchanged | unchanged |

The plain push and smoothing rows (no strokes) are unchanged within noise. Letting go is the cost: the strokes are moved
and the painting is drawn again from scratch (that redraw alone is 26 ms on squares, 46-77 ms on triangles). On the way
down from 100 / 525 ms: unmoved strokes are kept as they are, lines with a width per point are drawn in long runs, tile
owners are looked up once per call, and the push field has a quick "can anything reach here" map (same results). The
drag frames first went to 31 ms on p6 with 2D bending; WebGL brought them back under 16.

New checks: see CLAUDE.md ("Paint P1b checks"). All earlier fingerprints unchanged.
Not tested: a real phone or pen; a computer without WebGL in a real browser (the 2D fallback is checked, and is slower);
Curves and fit are covered only through the same code as smoothing, not by their own new checks; how it feels to the owner.

### Phase P1c (2026-12-06)
What changed for the owner:
- Saved pictures (Export > Pattern picture, any size, and the tile picture) draw the painting fresh at the picture's own
  size instead of copying a ready-made picture onto each tile: lines and edges are as sharp as the picture's pixels allow,
  at any size and angle. The preview in the export window still uses the quick way.
- The SVG tile now has the painting as real shapes (lines, spray dots, rectangles, ellipses, stamps, fills, rainbow ink,
  see-through inks, the eraser as a mask), so it stays sharp at any print size and can be edited in a drawing program. Only
  an Old painting is still a picture inside it.
- The colouring page has no painting, as before.
How the sharp pictures stay quick: every copy facing the same way at the same fraction of a pixel looks the same, so each is
drawn once and reused. The saved picture's scale is nudged (well under half a pixel per repeat) so the pattern repeats in
whole pixels and the copies line up. The result matches drawing every copy separately (checked); drawing every copy took
0.6-16 s on the busy painting at 4K.

Speed (bench.py, busy painting of 200 strokes, this computer):

| | 64 p1 | 72 p6 | 72 p6m |
|---|---|---|---|
| Saving a 4K picture (was about 0.1-0.3 s with the blurrier ready pictures) | 69 ms | 299 ms | 1,152 ms |
| Saving the SVG tile | 3 ms, 137 KB | 3 ms, 253 KB | 10 ms, 1.3 MB |

Drag, paint and push frames unchanged. New check: every kind of stroke painted with the real mouse on p1, p6 and p6m; the
SVG (drawn by the browser) matches the tile picture apart from its outline and soft edges, has no pictures inside and has
the eraser as a mask; a saved pattern with reused copies matches one drawn copy by copy; saving draws fresh.
Not tested: the SVG in other programs (Inkscape, Illustrator, Cricut Design Space), printing, a real phone; a very busy
kaleidoscope painting at A4 300 dpi may take a few seconds to save (the page waits, with "Making the picture…").

### Busy-painting speed-ups (2026-12-06, after P1b, before P1c; pushed)
The owner found it easy to make a painting so busy that the page lagged. New bench rows `stress ...`: 1,000 long strokes
(40 points each, Undo kept for each) on p1 and p6, then a new stroke, Undo, Redo, letting go of a push and a smoothing step,
each with the frame after it. Old page (P1b) and new page timed side by side, medians of two runs each (ms):

| | 64 p1 old -> new | 72 p6 old -> new |
|---|---|---|
| Undo | 116 -> 49 | 199 -> 105 |
| Letting go of a push | 322 -> 303 | 994 -> 819 |
| Smoothing step | 19 -> 19 | 512 -> 562 (noise) |
| New stroke, Redo | unchanged (10-25) | unchanged |

The 200-stroke busy rows: p6 smooth step 99 -> 63 ms; drag frames and painting frames unchanged (all under 16 ms p95).
What changed under the hood:
- Snapshots: each ready picture keeps a few copies of itself along the way, so Undo and Redo draw only the strokes after
  the nearest one instead of every stroke.
- When some strokes are swapped for moved ones, only the patches of the picture they touch are cleared and drawn again
  (when that is under 60% of the picture).
- Zooming keeps a finer picture (up to 2.5 times finer) instead of drawing everything again, and a new one is made with a
  quarter to spare when zooming in.
- Moving strokes skips any stroke a push cannot reach (box test), treats a movement under a hundredth of a cell as none,
  and works out where points go on a half-cell grid once per push.
- Lines with a width per point join pieces whose widths differ by less than a third of a pixel.
What is left: on a very busy triangle painting, letting go of a big push or smoothing still pauses for about half a second
to a second. Half of that is drawing every stroke again (a big push really moves most strokes: 86% in the stress test on
p6), half is working out where the points go. Next idea: show the bent picture on letting go and draw the real one in small pieces
over the next frames, so the pause disappears (done the same day, below).
Not tested: a real phone; how it feels to the owner. All checks pass, fingerprints unchanged.

### No pause after letting go (2026-12-06, owner: "Yes, build it"; pushed)
- When a change means drawing a lot again (letting go of a big push, a smoothing step, Undo/Redo of those, zooming in on a
  busy painting), the screen keeps showing a stand-in (the bent picture from the push, else the picture as it was) and the
  real picture is drawn 6 ms at a time between frames, then swapped in. The finished picture is pixel for pixel the same as
  one drawn at once (new check). Starting a stroke or a new push finishes it at once first. Exports always draw at once.
- Re-making a moved stroke's copies now looks each lattice unit up once per stroke (its pieces overlap a lot): moving the
  strokes of a big push takes about half as long.

Very busy painting (1,000 strokes), last commit -> now, side by side (ms; the screen is usable again after this):

| | 64 p1 | 72 p6 |
|---|---|---|
| Letting go of a push | 317 -> 103 | 815 -> 289 |
| Smoothing step | 19 -> 18 | 533 -> 160 |
| New stroke, Undo, Redo | unchanged | unchanged |

From the start of this work (P1b as pushed): letting go of a push 322 -> 103 and 994 -> 289, a smoothing step on triangles
512 -> 160, Undo about halved. The real picture then appears a few frames later (on p6, about a third of a second of
6 ms slices). What is left of the pause is working out where the points go. Drag and paint frames unchanged.
Not tested: a real phone; how it feels to the owner. All checks pass, fingerprints unchanged.

### Stirring no longer freezes (2026-12-06, owner: "Yes, fix it"; pushed)
The owner's test froze the page: scribble, push until the tile is nearly all paint, erase it all, push again. Replayed with
the real mouse (40 scribbles, 24 pushes, 30 big eraser strokes, 4 pushes): on p6 the 40 lines grew from 2,040 points to
1.4 million, then 2.3 million, with pauses of 6-10 s and "Maximum call stack size exceeded" errors.
Why: pushing is stirring. Each push stretches lines (on p6 it swirls six copies at once), and repeated stirring stretches
them into ever longer, finer threads, about 1.4 times longer per push in that test, packed into the same space. Pixel paint
blurs such threads away; strokes kept every point. Pushes also fold the plane slightly where copies overlap (harmless for
the cells, which are tidied), which crinkled lines further.
What changed:
- After a move, lines are thinned again: points that lie on the straight line between their neighbours (within 0.02 of a
  cell, or a twentieth of the line's width; roughly for lines squeezed to a hair) with the same width and colour go.
- A budget for the whole painting: each stroke keeps at most 300,000 / (copies of strokes in the painting) points, between
  100 and 1,500. Past it, a line is thinned more coarsely (the way pixel paint blurs). Bends never add more than 4 times the
  budget before thinning.
- Where the quick movement grid is squeezed or turned over, points are worked out exactly.
- A push started while the picture is still being redrawn bends the stand-in instead of finishing the redraw first, and
  the redraw waits while you push.
- Tried and taken back: making each push step short enough never to fold. Slowest p6 drag frames went from 21 to 34 ms,
  and it did not stop the growth. Pushing is unchanged (fingerprints unchanged).
The same replay now (worst pause; points at the end): p6 0.19-0.27 s (was 6-10 s), about 7,000-11,000 points; p1 0.12 s
(was 0.5 s). New check: 14 hard pushes on a painted p6 tile keep every line within budget (the live page reaches 91,000
points there and fails it). Bench rows unchanged within noise.
Not tested: a real phone; how a heavily stirred painting looks to the owner (threads past the budget are simplified).

### Phase P2 (2026-12-06)
`mockups/paint.html` (pictures only, not part of the app or the build; a Dark switch shows every frame in dark). It shows the
finished paint tools at once, each piece tagged with the phase that builds it (P3 next; later tags are placeholders):
- Desktop, two choices. **A (recommended)**: pressing Paint opens a slim column of paint tools beside the strip (Brush,
  Magic, Spray, Shapes, Stamp, Fill, Eraser, Pick, Select), an options bar at the top for the tool in hand, and the right
  panel becomes Colours (and later Layers), which tucks away into a palette button. **B**: tools as an icon grid at the top
  of the panel, options under them (closer to today, but a longer panel).
- Options per tool (Brush, Spray, Shapes, Stamp, Fill, Eraser, Pick, Magic, Select). Shapes joins Line, Rectangle, Ellipse and
  a freehand shape behind one switch. Today's extras stay: spray, four stamps, rainbow ink (a "Rainbow" chip in Bright),
  filled shapes, inks that follow the tile colour.
- Palettes replace the old 30-colour paint box: From your tiles (the tile colours, deeper and lighter versions, the four
  following inks; changes with the tile colours), Ink and paper, Bright, Soft, Earth, Night glow, Metals; Recent colours;
  My palettes (P6). Colour picker: shade square, hue, opacity, hex, dropper.
- Proposed keys: [ ] size, Shift+[ ] opacity, B brush, E eraser, I or hold Alt to pick, X last colour (1-4 unchanged).
- While painting everything but the art fades; true-size cursor and ghost cursors (P4). Phone: same bottom toolbar; the
  sheet peeks with the paint tools in a row, size, opacity and one palette row; pull up for all palettes.
- Later pieces: Layers panel (P5) and "Keep this one" naming as "Fish 2" (P12).
- Questions for the owner: A or B; palettes right; keys fine; "Fish 2" naming.
- Not tested: nothing to run (pictures only); checked by eye in light and dark at 800 px wide.
- Owner's answers (2026-12-06): desktop layout A; the palettes as shown; the keys as proposed; kept copies are
  named with a space and the next free number ("Fish 2", then "Fish 3"; a copy of "Fish 2" becomes "Fish 3", never
  "Fish 2 2"). Names only live in My designs (export file names are fixed), so spaces are safe.

### Phase P3 (2026-12-06)
The new paint panel, built from layout A of `mockups/paint.html` (`src/js/17b-paint-panel.js`, markup in `src/page.html`):
- Pressing Paint shows a slim column of paint tools beside the strip: Brush, Spray, Shapes, Stamp, Fill, Eraser, Pick.
  Shapes is one button for Line, Rectangle and Ellipse (it remembers the last one).
- A bar at the top holds only what the tool in hand uses: its name, the colour dot, the shape switch and Filled, the
  four stamps as buttons, and Size. Fill and Pick show a one-line hint instead of Size.
- The colour dot opens the colour picker (shade square, hue, hex, dropper) as a small window; pressing anywhere else
  or Esc closes it.
- The panel is now Colours: From your tiles (the four tile colours, deeper and lighter versions, the four inks that follow
  the tile colour; it changes with the tile colours), Ink and paper, Bright (with the Rainbow chip), More palettes (Soft,
  Earth, Night glow), Recent colours and Clear. The old 30-colour box is gone.
- Keys: B brush, E eraser, I pick, [ and ] size, X the colour used before, Alt+click picks a colour from the pattern.
- Phones: the column and the bar move into the sheet, above the palettes (tools in a row, 44-pixel buttons).
- Left for later: opacity and Shift+[ ] (P4), Metals (P10), Magic and Select (P9, P7), My palettes (P6).
- Checks: the bar per tool, palettes and their sizes, the tile palette following the colours, palette click, rainbow on and
  off, picker open/pick/close (click away, Esc), dropper, tooltips, every key, Alt+click, phone layout. The seam check now
  draws its line right to left, since the tool column covers its old starting point. Painting results unchanged
  (fingerprints unchanged).
- Not tested: a real phone or tablet; a pen on the new bar.
- Owner's decision after P3 (2026-12-06): Spray leaves the tool column and becomes a style of Brush in P4 (Smooth / Soft /
  Speckle on the Brush bar), so the column stays short and more brush styles can join it later. Old spray strokes keep
  opening and looking the same; the B key and Brush button lead to all the styles.

### Phase P4 (2026-12-06)
Brush basics (`08b-strokes.js`, `08c-strokes-svg.js`, `17b-paint-panel.js`):
- **Brush styles**: the Brush button opens Smooth, Soft and Speckle (the old Spray, which left the tool column). The Brush
  button and B go back to the style used last. More styles can join this row later.
- **Opacity** (5-100%) for every tool but stamps; the eraser rubs out that much. A stroke never darkens itself where it
  crosses itself or its copies overlap. Keys Shift+[ and Shift+] (10% a press).
- **Soft edge** for the Soft brush (default 50%) and the eraser (default 0): the line is drawn narrower and blurred once as a
  whole, so it fades out evenly and runs across tile edges without a seam. The SVG tile carries it as a blur filter.
- **Steadiness** (0-100%) for the brush and eraser: the brush follows the pointer on a string up to 60 screen pixels long and
  only moves once the pointer is further away, so a shaky hand draws a calm line. The string shows while drawing.
- **Density** for Speckle (25-300%: dots per move).
- **Pen pressure** already set the size (since phase 4); unchanged.
- **Cursor**: the brush at its true size (Speckle: where dots can land; stamps: their size), a faint outer ring for a soft
  edge, and faint ghost rings on the other copies of the tile and its mirror images inside a kaleidoscope tile, so you see
  where the same paint lands (with guides on; none past 600 on screen).
  Owner's request after trying it: a switch to turn the ghosts off (Colours panel, "Ghost cursors on the other copies",
  remembered on this device; G still hides them with the other guides).
- Saved as two optional recipe fields, `op` and `sf`; the save format stays v4 (older strokes have neither). Odd values
  are refused when opening.
- Left out: **Flow**. The approved mockup has no Flow slider; with strokes, opacity already does not build up inside a stroke,
  and build-up comes with Speckle. Could be added later as a brush style that builds up (needs dabs instead of lines).
- The eraser's opacity and soft edge act on strokes only; on an Old painting (pixels from before strokes) it still rubs out
  fully, as before.
- Checks: opacity (also where a stroke crosses itself) and half erasing read from the screen; the soft line's fade, reach and
  live look; soft lines cross tile edges without a seam (6 kinds, one and two tiles); Steadiness calms a shaky line; Density;
  Brush button and B remember Speckle; Shift+[ ]; cursor size and ghost count (pattern, One tile view, kaleidoscopes); file
  round trip and refusal of odd values; the SVG tile test now includes a soft half see-through line. Fingerprints unchanged.
- Speed: new bench rows `paint soft` (p1 p95 3.0 ms, p6m 8.5); everything else unchanged within noise. The bench counts script
  time, and the browser does part of the blur later, so soft strokes cost a little more than these numbers show.
- Not tested: a real phone or tablet, a real pen with Steadiness, Safari (canvas blur only since Safari 18; older browsers
  draw soft lines hard).

### Phase P5 (2026-12-06)
Layers (`08a-layers.js` the data, `17c-layers-panel.js` the panel; drawing in 07, 08b, 08c, 15):
- **Layers box** in the Colours panel (folded to "Layers: Layer 1" until opened). Top layer first; each row has an eye, the
  name, and its opacity and blend mode. Click a row to paint on it, drag it up or down to move it, double-click the name to
  rename it. Below: Opacity, Blend (Normal, Multiply, Screen, Overlay, Darken, Lighten, Colour), New layer, Merge down,
  Delete. Up to 12 layers. Every change is one Undo step (the opacity slider: one step when let go).
- A layer is laid on as a whole with its opacity and blend, so its strokes never darken each other (as inside one stroke
  since P4). Each layer keeps its own ready pictures, so painting on one does not redraw the others.
- **Old painting** (pixels from before strokes) shows as its own row at the bottom, with an eye and an opacity. It stays at the
  bottom and can only be rubbed out: pick its row and use the eraser. With one layer the eraser rubs out both, as before; with
  more, only the layer picked.
- Painting on a hidden layer (or with anything but the eraser on the Old painting) does nothing and says why.
- **Merge down** moves the strokes onto the layer below; the merged layer's opacity and blend are given up (so it can look
  different if they were not plain). **Delete** asks first when the layer has paint; the last layer only loses its strokes.
- **Pick** (eyedropper) looks at the shown layers from the top; where a layer was rubbed out it sees the one below.
- **Fill** sees all shown layers together, so it stops at lines on any of them.
- Exports: pictures, colouring pages and the tile picture lay each layer on with its opacity and blend; the SVG tile puts each
  layer in its own group (opacity, `mix-blend-mode`), and an eraser masks only its own layer.
- Saving: v4 unchanged. A stroke on another layer than the first carries `ly`; the list sits in `design.art.ly` and the Old
  painting's look in `design.art.old`, both only when not plain, so a one-layer design saves exactly as before. Strokes on an
  unknown layer, unknown blend modes and odd values are refused when opening. Links carry layers too.
- Not saved: which layer you paint on (opening a design paints on the top layer).
- Checks: New layer paints above; drag reorder with the real mouse (Pick follows), Undo; the eye; 50% opacity (two crossing
  strokes on it look like one); Multiply's colour read from the screen; hidden layer refuses paint; SVG tile matches the tile
  picture with a 70% Multiply layer, saved patterns match copy by copy; double-click rename; file round trip (same pixels) and
  refusal of odd data; Merge down and Delete (asks) with Undo; Old painting row: eye, eraser only when picked, nothing else
  paints on it. All earlier fingerprints unchanged.
- Speed: bench rows `paint busy 3 layers` (the 200-stroke painting dealt over three layers, one Multiply, one at 70%) and
  `push busy 3 layers`. Drawing on the top layer costs the same as with one layer (p1 p95 1.2 ms, p6m 4.9). Pushing costs more,
  since each layer's picture is bent on its own: p1 p95 13.1 ms against 7.1 with one layer (under the 16 ms target; more
  layers add more). Everything else unchanged within noise.
- Not tested: a real phone or tablet (dragging rows by finger was not tried), Safari, more than three layers for speed.

### Phase P6 (2026-12-07)
Fill, pick and colours (`08b-strokes.js`, `08c-strokes-svg.js`, `17b-paint-panel.js`):
- **Tolerance** (Fill bar, 0-100%): how different a colour may be and still be filled. 25% (the default) fills exactly as
  before; 0% stops at any change (the faint edge of a soft line); 100% fills the whole tile. Finer steps at the low end.
- **Gradient fill** (Fill bar: Plain / Gradient): press in an area and drag the way the colours should run. It goes from the
  colour in use to the one used before (the same one X swaps to); the small two-colour button beside the colour dot shows
  them, and clicking it swaps them. A click without a drag runs top to bottom of the area. Opacity applies; inks that follow
  the tile colour work at either end. Each copy has the same gradient, so a drag longer than the tile is cut where the
  copy ends.
- **Kaleidoscopes** (the two with mirrors inside the tile): the gradient is round, from the centre the mirrors meet at out to
  the pointer, so every mirror image is the same and the pattern stays mirrored (a straight gradient would show only one of
  its mirror images where they overlap).
- A gradient moves with the tile (Push, smoothing and the rest move its two ends), saves (recipe fields `gr`, `c2`, `gk`;
  still v4), and the SVG tile has it as a real gradient.
- **Pick**: a dot beside the pointer shows the colour a click will take. On a gradient, Pick takes the colour at that spot.
- **Recent colours** are kept on this device (`localStorage` `monotile-recent`), so they survive a reload.
- **My palettes**: "Save these colours as a palette" under Recent colours keeps them as "My colours 1" (and so on), on this
  device (`monotile-palettes`, up to 20). Double-click a name to rename it; the cross deletes it (asks first). Not saved in
  design files.
- Checks: tolerance areas at 0, 25 and 100%; a real-mouse gradient read from the screen, with Pick at its middle; click
  without drag; the swap button; a gradient moved by a push, Undo, file round trip and refusal of odd values; kaleidoscope
  gradient round and alike in every mirror image; SVG tile and saved pictures match the screen (p1, p6m, see-through end);
  the pick dot; recent colours after a reload; My palettes save, no twin, rename, reload, use, delete. Fingerprints unchanged.
- Speed: the pick dot works out the colour under the pointer on every move: under 1 ms even on the 1,000-stroke painting
  (bench rows `pick (worst)`). Everything else unchanged within noise.
- Not tested: a real phone or tablet; dragging a gradient with a finger.

### Phase P6.5 (planned and built 2026-12-07)
The owner asked after trying P6: gradients between many colours, sliding where the change happens, how sharp or stretched it
is (for example over 10 cm: 4.5 cm solid black, a sharp change to white over 1 cm, then 4.5 cm solid white), and the other
gradient tools people know from modern art apps. All of it fits the stroke recipes cleanly: canvas and SVG gradients are lists
of colour stops, and everything below comes down to where the stops sit, how many there are, and what shape carries them.

**What it would do**
- **Many colours**: a gradient bar on the Fill bar shows the stops. Click the bar to add a stop (in the colour in use), drag a
  stop to move it, drag it off the bar (or Delete) to remove it, click a stop to give it the colour in use. Starts as today:
  the colour in use and the one used before.
- **Midpoints**: a small diamond between each pair of stops slides where the halfway colour falls (Photoshop-style), so a
  change can lean towards one end.
- **Sharpness**: one slider from soft (an even blend) to hard (a crisp edge). The owner's 10 cm example is two stops at 45%
  and 55%, or two stops anywhere with Sharpness raised; at full sharpness it becomes bands of solid colour (posterised).
- **Shapes**: Straight (linear), Round (radial), Sweep (round the centre like a clock hand; conic) and Mirrored (straight, but
  out both ways from the line you drag). In kaleidoscopes only shapes that keep the mirrors true are offered: Round, and Sweep
  repeated to match the turns and mirrors (otherwise one mirror image would hide the other, as P6 found).
- **Repeat**: Once / Repeat / Back and forth, with a count, for stripes and ripples.
- **Smooth mixing** (switch): blends through clean colours (in the OKLab colour space) instead of the greyish middle a plain
  mix gives between, for example, blue and yellow. Recommended on by default for new gradients; old ones keep the plain mix.
- **Opacity per stop**: any stop can be see-through, so a colour can fade out to nothing over the tile.
- **Edit the last gradient**: after a gradient fill, handles show on the pattern (start, end, and the stops along the line);
  dragging them, or changing anything on the bar, reshapes that fill until you paint something else. One Undo step per change.
- **Presets and My gradients**: a few ready gradients (sunset, sea, metal-like greys, rainbow, fade to clear) and "Save this
  gradient" beside My palettes, kept on this device.
- **Reverse** button (swaps the ends), and the eyedropper on a stop (pick its colour from the pattern).

**How it would be built**
- Recipe: `fill{loops, gr, gk, st:[[at,colour],...], md?:[...], sh?, rp?, ok?}` (stops, midpoints, sharpness, repeat, smooth
  mixing). P6's `c`/`c2` gradients read as two stops, so P6 designs open unchanged; still save format v4 (new optional fields,
  refused if odd, as before).
- Drawing: canvas `createLinearGradient` / `createRadialGradient` / `createConicGradient`. Midpoints, sharpness, smooth mixing
  and repeats have no direct switch in canvas or SVG, so they are drawn as extra stops worked out once per recipe (about 8-16
  per pair, cached), which canvas and SVG both draw the same way. Mirrored is a straight gradient with its stops reflected.
- SVG tile: linear and round as `<linearGradient>` / `<radialGradient>` with the same worked-out stops. SVG has no sweep
  gradient: it would be written as thin wedges (an exact match at print size, a little larger file), or as an embedded picture.
- Pick takes the exact colour at the spot (same stop maths). Moving with the tile is unchanged (the two ends move).
- Checks: pixels read from the screen for each shape, midpoint and sharpness (the 10 cm example as a test: solid to 45%, the
  change within 45-55%, solid after); kaleidoscope mirror images alike; SVG matches the picture; file round trip and refusal;
  P6 gradients look exactly as before; handles with the real mouse; one Undo per change. Bench: a frame with 50 gradient fills
  of 8 stops, and dragging a handle.

**Owner's calls (recommendations in brackets)**
- Smooth mixing on by default for new gradients? (yes)
- Sweep in the SVG tile: wedges or an embedded picture? (wedges: stays sharp at any size)
- Dithering against visible banding in long, subtle gradients is possible (a faint noise added when drawn) but costs some
  speed and makes exports differ slightly each time unless seeded. (leave out unless banding shows in practice)
- Gradients along brush strokes (a line changing colour along its length) are a different tool; they would fit P10 (effects)
  or P9 (magic brushes) rather than here.

**Not possible cleanly**: diamond and free-form mesh gradients (several points pulling colour in two directions). Neither
canvas nor SVG draws them natively; they would have to be pictures, which goes against sharp exports. Left out.

**Decided (owner, 2026-12-07)**: smooth mixing on by default, Sweep in SVG as wedges, no dithering.

**What was built**
- `08d-gradients.js`: the stop maths and drawing. `stopsOf` reads P6 recipes (`c`/`c2`) as two stops; `cycleStops` turns
  midpoints, sharpness and smooth mixing into plain stops (16 per pair when needed); `gradInfo` (cached per recipe) adds the
  repeats over the area's reach; `gradFill` draws in the tile's own space under the copy's map, so round stays round and a
  mirrored copy's sweep turns the other way. Pick uses the same maths (`gradAt`). SVG: straight and round as gradients with a
  `gradientTransform`, sweep as clipped wedges.
- `17d-gradient-panel.js`: the Gradient box at the top of the Colours panel while Fill is set to Gradient: the bar (click to
  add a stop in the colour in use, drag to move, drag down off the bar to remove, diamonds for midpoints), Straight / Round /
  Sweep / Mirrored, Once / Repeat / Back and forth, Times round (sweeps), Sharpness, Stop opacity, Smooth mixing, Reverse,
  Pick stop colour, My two colours (back to following the colour in use and the one before), ready gradients and My gradients
  (kept on this device as `monotile-gradients`, up to 20, rename by double-click, delete asks).
- The last gradient fill stays editable while it is the last thing painted: the box and handles on the pattern (ends, and the
  stops along the line) reshape it, one Undo step per change; Undo and Redo bring an earlier version back as editable and the
  box takes up its look. Gradients opened from a file are not editable this way (paint a new one).
- Kaleidoscopes: Straight and Mirrored are off; a sweep starts on a mirror line and goes back and forth once per mirror image.
- Small fixes found on the way: hidden slider rows in the box really hide; handles cannot be grabbed while guides are off.
- After the owner's first try: a Remove colour button and the Delete key take out the highlighted colour (dragging it down
  off the bar was too hard to find); the Ready gradients heading no longer overlaps its swatches.

**Checks added**: P6 files look as they did (pixels sampled against `tests/saves/p6_gradient_pixels.json`, recorded on the P6
page from `v4-p6-gradients-p1.json` and `-p4m.json`); the owner's 10 cm example read from the screen; sharpness; a midpoint;
each shape and repeat read from the screen; kaleidoscope sweep and round with every mirror image alike; the SVG tile and saved
pictures for every shape (sweep wedges, see-through stops); file round trip and odd values refused; end and stop handles with
the real mouse (one Undo each); the bar with the real mouse (add, remove, midpoint); stop opacity, Reverse, the stop
eyedropper and a ready gradient; My gradients; tooltips; the box on a phone. The P6 checks now expect stops and smooth mixing.

**Timings** (bench.py, new `grad ...` rows; 50 fills of 8 stops, a quarter of each shape): first frame 23 ms (p1 64) and
35 ms (p6 72); 4K picture 55 / 193 ms; SVG tile 65-69 ms and 2.6 MB (the sweep wedges make most of it); reshaping the last fill
from the box p50 11-20 ms, p95 27 ms, over the 16 ms target (handle drags draw the moved fill on its own layer, which this row
does not measure). The rest of this run was about 20% slower everywhere than the P6 run, also in pushes that never touch
gradients, so it was likely a busier computer; not compared side by side.

**Not tested**: real phones and pens on the bar's small stops; very long gradients for visible banding; how the sweep wedges
look in other SVG programs (checked only in the browser).

### Phase P7 (2026-12-09)
Select, move, resize and turn painted strokes (`src/js/08e-select.js`).
- A Select tool in the paint column (key M; V was taken by One tile view). Its bar: Tap / Lasso, Delete, and a hint.
- Tap picks the top stroke under the pointer on any shown layer (a little slack round thin lines; eraser strokes are not
  picked); Shift+click adds another or takes it back. Pressing on a stroke picks it and moves it at once. Lasso picks every
  stroke with at least 60% of its points inside, each once (in the copy where most of it is inside).
- A dashed box round the picked strokes, level with the screen: drag inside to move, a corner to resize (keeping the shape,
  from the opposite corner), the round handle to turn about the middle (Shift: steps of 15 degrees). Arrows nudge a pixel
  (Shift: ten), Delete removes, Esc lets go. A whole drag, each nudge and each delete is one Undo step.
- Every copy follows, because a stroke is one recipe shared by all copies: picking it in one copy remembers that copy's
  map h, and a movement A on screen becomes inv(h)*A*h on the recipe. Widths, shapes, stamps and gradient fills grow, shrink
  and turn with it; the records are made again for the copies it now touches (a moved fill can now reach into the
  neighbouring copies too, cut at the tile edges like any stroke). Kaleidoscope mirror images stay true.
- Old painting: with the Old painting picked in Layers, a click picks the Old painting of that tile kind as a whole. While
  dragging it is drawn moved; on letting go each pixel inside the tile takes its colour from where it came from, in
  whichever copy that lies (so paint from the neighbours comes in at the edges).
- Checks: the bar and key; tap, Shift+click; move with the real mouse (exact distance, red pixels in every copy on screen,
  one Undo); a quarter turn and a 1.5x resize with the real mouse (direction, length, width); arrows, Esc, Delete + Undo;
  a real-mouse lasso; lines, rectangles, stamps and gradient fills turned and grown together on p1, p6, p4m and two tiles
  (SVG tile and saved pictures match, a file keeps them, kaleidoscope mirror images alike); hidden layers not picked; the Old
  painting moved pixel for pixel, Undo exact.
- Speed (`bench.py` `select ...` rows, one run each, script time per frame including a one-pixel read; that read alone
  costs about 7-9 ms on p1 64 and 13-17 on p6 72 on a still frame): dragging one stroke p50/p95 8.3/9.1 ms on p1 64 and
  19.7/21.8 on p6 72, about the same as a still frame. The picked strokes are drawn on their own layer each frame while
  dragging, when they are small (`SEL_LIVE`, 400 points times copies); a bigger selection goes back into the list and only
  the patches it touches are redrawn: 50 strokes 24/27 ms on p1 and 53/62 on p6 (over the 16 ms target). Letting go 7-41 ms,
  a lasso round all 200 strokes 6-36 ms.
- Not tested: real phones and pens (a finger works like the mouse, but the corner handles are small for fingers); the Old
  painting moved in a kaleidoscope (its inner mirror images are separate pixels and do not stay mirrored); the lasso on a
  phone.

### Phase P8 (2026-12-09)
Shapes, and holding still to straighten (`08b-strokes.js`, end of the painting tools).
- Hold to straighten: with the Brush or the Eraser, holding still for 0.6 s at the end of a stroke (within 5 pixels) turns it
  into a straight line from its start to the pointer; moving on afterwards moves the line's end until letting go. A stroke
  that ends near where it started (closer than 30% of its size, and long enough to have gone round) becomes an ellipse fitted
  to the stroke (middle and axes from the spread of its points), a circle when nearly round. The eraser only straightens into
  lines. A switch in the Colours panel (beside the ghost cursors; on the brush bar it made the bar taller, over the
  pattern), "Hold still to straighten strokes", is on at first and remembered (`monotile-straighten`). The
  straightened shape keeps the stroke's colour (rainbow: its first colour), widest width, opacity, soft edge (lines) and layer.
- Freehand shape: a fourth button in the Shapes switch. Drawn like a brush stroke; on letting go it closes: with Filled, a
  fill of the outline drawn (the same recipe as a fill, so it moves, saves and exports like one); without, the outline
  joined back to its start.
- Checks: straightening a wobbly line (ends, one Undo, the end following afterwards), a rough circle and a rough oval
  (middle, radii), no straightening when let go at once, with the switch off (remembered after a reload), the eraser in a
  ring; the freehand shape filled (ink in the middle, one Undo) and as an outline (closed), kept by a file.
- Speed: straightening is worked out once, when the hold is noticed; drawing is the brush's own. No new bench rows.
- Not tested: real pens and phones (a finger that rests still may straighten by accident; the switch turns it off); the
  freehand shape's preview while drawing is the line, not the fill.

### Phase P9a (2026-12-11)
Vine, the first magic brush (`08b-strokes.js`, "magic brushes"; SVG in `08c`).
- A magic stroke is a line recipe with two more fields: `mg` (the kind, 'vine') and `sd` (a random seed). It keeps only its
  path, so pushing, smoothing, selecting, Undo, files and links treat it like any line. When drawn, `vineParts` builds the
  stem (a third of the brush size) and leaves at about even steps along the path, on alternate sides, each leaf's size,
  angle and spacing taken from the seed. So the same stroke always grows the same leaves. The parts are built in the space
  being drawn into, with the sides flipped in mirror images, so kaleidoscopes and mirror repeats stay true.
- Pen pressure (and squeezing by a push) changes the leaf sizes along the line. The owner likes leaves shrinking where a
  push squeezes the line (2026-12-11: "it's cute, keep it").
- A Vine button (a picture of a vine; its name is in the tooltip), after the brush styles Smooth, Soft and Speckle. A
  worded button made the row wrap and the bar cover more of the pattern; Rope and Ribbon will need the same care. Steadiness works with it.
  Hold to straighten does not apply. Rainbow ink gives the vine one colour.
- Files: older copies of the app open a vine as a plain line (the extra fields are dropped). No new format version.
- Checks: the button and bar; one magic line with a seed and leaves, one Undo step; the same seed gives the same leaves,
  and a mirror image gives mirrored leaves; a file keeps the vine and its look pixel for pixel; odd values refused; on p6,
  p4m and two tiles the SVG tile matches the picture, and a push keeps it a vine.
- Also: the P8 switch is now labelled "Hold still to straighten strokes" (the longer label wrapped badly).
- Not tested: real pens and phones; how leaves look after many pushes (thinning a stretched line moves leaves a little
  along it); speed rows come in P9e.

### Pattern brushes (owner's idea, 2026-12-11)
The owner's idea: a mini canvas to draw on, and what is drawn there repeats inside the brush stroke as a pattern. It
replaces the Ribbon phase. Paint is kept as recipes, so the small drawing is a handful of recipes. Laying it along a
stroke moves their points into place along the line (like strokes following a push), so copies stay sharp, bend round
curves and export to SVG as shapes. Two ways to repeat: Stamp (separate copies along the line, turned with it) and Bend
(a continuous strip that curves with the line). Vine-style brushes stay as they are; rope, braid and ribbon become
ready-made pattern brushes.
Risks noted: speed (a busy piece along a long stroke in every copy; probably a simpler drawing while dragging) and file
and link size (a design carries the brushes it uses).
The rope look the owner turned down: a dark outline, flat cord and straight hatch lines read as a cartoon sausage; real
rope reads as rope through rounded, lit strands with dark grooves between them that follow the bend of the line.

### Phase P9b (2026-12-11)
Rope, the second magic brush; then taken out again (see the end of this note).
- A rope is a magic line (`mg:'rope'`) drawn as a dark edge, the cord in the ink colour, and slanted dark twists across it
  at about even steps (spacing varies a little with the seed). In mirror images the twists slant the other way. Pen pressure
  changes the twists' size along the line; the cord keeps the brush size.
- Magic brushes now draw from one short list of steps (`magicOps`: lines, short strokes, filled leaves), shared by the
  screen and the SVG export, so each new magic brush only says what to draw. Vine draws exactly as before.
- The bar: a second picture button made the brush row wrap at narrow windows, so the bar grew over the pattern. The brush
  row now has one Magic button (a wand) after Smooth, Soft and Speckle. It goes to the last magic brush, and a second row
  shows Vine and Rope with their names, beside Size. With a magic brush the bar is shorter than with Soft. Ribbon will
  join that row.
- Checks: the Magic button and row (and the brush row staying on the first line with Soft); a rope recipe and its three
  steps; twists mirrored; a file keeps it pixel for pixel; an unknown magic kind is refused; the SVG tile matches (p4m).
- Not tested: real pens and phones; a see-through ink (the inks that follow the tile colour) shows the edge and twists only
  as a darker shade of the solid colour.
- Taken out again on the owner's word: the rope looked unprofessional next to the vine, and people expect a braided look.
  `ropeParts`, the Rope button and its icon are gone; the Magic button, its row (now Vine only) and `magicOps` stay for
  the pattern brushes. A rope comes back in P9e as a ready-made pattern brush. The checks now cover the Magic button and row,
  and refuse magic kinds not made yet.

### Phase P9c (2026-12-11, mockup only)
`mockups/pattern-brush.html` (not part of the app or the build; light and dark). The strokes in it are drawn the way the
app would: the piece's points moved along the line (Bend) or whole copies placed and turned (Stamp).
- Picking: the wand's row gains ready-made pattern brushes (Rope, Braid, Ribbon, Hearts), your own brushes after them, and
  "+ Make a brush"; each button has a little picture of its stroke. "Edit this brush" opens the window with its piece.
- Make a brush: a window with the paint tools, a strip with faint neighbours left and right (to see the join), "Start
  from" (blank or a ready-made one), piece length, Bend or Stamp (with a gap), a live preview on a curve, a name, and
  Save to My brushes / Use once / Cancel. On phones it fills the sheet.
- Rope redrawn as fat diagonal strands that touch, each with a dark groove and a light catch, rounded where they meet the
  cord's edge (so the edge is gently scalloped); braid as strands slanting in from both edges and overlapping in the middle.
- My brushes: kept in the browser and inside each design that uses them; rename, delete with Undo.
- Questions for the owner: the window's layout; which ready-made brushes; "your colour" (a one-colour piece follows the ink
  you paint with, shades worked out; several colours stay as drawn) or pieces always keep their colours; keep "Use once"?
- Owner's answers (2026-12-11):
  1. Layout: do not polish it now; get everything working. The big UI review (R1) looks at it later.
  2. Ready-made brushes: rope, braid, ribbon, hearts, as proposed. A later mini chunk (P9i) adds fun presets showing ideas
     people may not think of.
  3. Colour: chosen when the brush is made. A switch in the Make a brush window: "Follows my ink" (shades worked out from
     the ink you paint with) or "Keeps its own colours". It starts on "Follows my ink" for a piece drawn in one colour,
     and on "Keeps its own colours" for one drawn in several.
  4. Save to My brushes by default; "Use once" stays as a second button.

### Phase P9d (2026-12-11)
Pattern brushes, part 1: Make a brush and Stamp (`17e-brush-window.js`; drawing, saving and reading in `08b`, SVG in `08c`).
- "+ Make a brush" in the magic row (the wand) opens a window: a mini canvas with the piece box (dashed) and faint copies
  left and right, three ways to draw (Brush lines, Shape: freehand filled, Ellipse: filled), a colour, line size, Undo,
  Clear; piece length, gap, the colour switch ("Follows my ink" / "Keeps its colours"; it moves by itself to "Keeps" once
  the piece has two colours, until touched), a live preview of a real stroke on a curve, "Use this brush" and Cancel.
  Keys wait while it is open. Layout not polished (owner: R1 reviews it); at narrow windows it stacks into one column.
- A pattern stroke is a magic line (`mg:'pat'`) carrying its brush `pb` (frozen and shared by every stroke painted with
  it). Stamp: whole copies of the piece along the line, one per step (piece length plus gap), turned with the line, mirrored
  in mirror images, sized by pen pressure where each sits. A short stroke or a click gets one copy.
- "Follows my ink": the piece's first colour becomes the ink, and its other colours lighter or darker shades of the ink
  by how much lighter or darker they were than the first.
- Brushes made this visit, and those used in the design, show as buttons (with a picture of their stroke) in the magic row.
- Files: `design.art.b` lists each brush once; strokes point at it by number. Checked strictly (`brushRead`: length 0.3-4,
  gap 0-3, lines and filled shapes only, at most 400 parts and 40,000 points). Older copies of the app refuse a design with
  pattern strokes as a damaged file (the stroke's brush number is not something they know).
- Not yet: Bend (P9e), My brushes kept across visits and the "Save to My brushes" button (P9f; for now brushes live in the
  visit and in designs), eraser and fill tools on the mini canvas, editing a brush after making it.
- Checks: the window (keys wait), a line and an ellipse drawn with the real mouse, Use; a stroke stamps one copy per step in
  the ink; two strokes share one saved brush; one Undo step each; a two-colour piece keeps its colours; mirror images;
  a file keeps the brushes and the look pixel for pixel; Undo and Redo; odd brushes refused; the SVG tile matches on p6,
  p4m and two tiles (allowing 4% for the SVG's tile outline, which alone is 3.3% of the thin p6 tile).
- Not tested: real pens and phones (the window on a phone is not laid out yet); speed with busy pieces (P9h).
- Follow-up after the owner's first try ("incredibly slow"; no way to edit a brush; a stroke of wiggly lines showed gaps):
  while painting only the copies of the piece not drawn yet are drawn (a copy never changes once the line has passed it):
  frame work went from about 18 ms (worst 37) to under 2 ms, and about 3 ms for a busy piece of 12 wiggly lines (worst 22).
  Piece lines keep a point only every fiftieth of a brush width. How far a stroke reaches now comes from the piece itself
  (`pbReach`), so parts drawn outside the dashed box no longer go missing at tile edges. "Edit" (shown with a pattern brush in
  hand) reopens it in the window; the changed brush takes its place in the row, and strokes already painted keep the old look.
- Second follow-up (owner: "edit selected strokes, don't change what's already been painted"): with the Select tool, picking
  pattern strokes shows "Change brush"; the window opens on the first picked stroke's brush and "Change picked strokes" gives
  only those strokes the changed brush (one Undo step). Every other stroke keeps its brush. Picked strokes with different
  brushes all take the one changed brush. More canvas tools went into the plan as P9h2.

### Phase P9e (2026-12-11)
Bend and the ready-made pattern brushes.
- Bend (`bendParts`, 08b): every point of the piece is carried along the line (u = distance along it, v = across, with the
  direction blended smoothly between the line's points), so copies flow round curves and join up. Outlines are cut into
  short pieces first (`pbDense`) so long edges can bend. Pen pressure sizes the piece where each point sits. While painting,
  only copies the line has fully passed are drawn (the last one appears a little behind the pointer, the full stroke when
  you let go). Mirror images bend mirrored.
- Ready-made brushes (`READY` in 17e), shown first in the magic row: Rope (three slanted strands with grooves and
  highlights over a dark core), Braid (two crossing rows of strands), Ribbon (a band that twists, front in the ink and back
  darker), Hearts (Stamp with a gap). Drawn in greys: `bc` (#888888) becomes the ink and lighter/darker greys its shades
  (`pbColour` now measures from `bc` when a brush has one). "Edit" on a ready-made brush makes your own copy of it.
- The window gets a Stamp / Bend switch. Files keep `mode` and `bc`; a ready-made brush read back from a file is not shown
  twice in the row (`pbKey` compares brushes by content).
- The magic row wraps onto two lines with smaller pictures (layout left for R1).
- Checks: the four buttons; Rope bends (one copy per piece length, points within about half a brush width of the line,
  mirrored, four shades); braid, ribbon and hearts paint; a file keeps them pixel for pixel and the row does not grow;
  the window makes a Bend brush; odd base colours refused; SVG matches on p6, p4m and two tiles.
- Not tested: real pens and phones; how the hearts and rope look to the owner at everyday sizes.
- Follow-up (owner: "add the ability to delete a custom brush now, it's getting large"): "Delete" beside Edit (your own
  brushes only) takes the brush in hand off the row; strokes painted with it stay exactly as they were and keep it in their
  file; a file read back this visit keeps it off the row (`goneBrushes`, by `pbKey`). The brush in hand becomes the one
  before it (else Rope). The drop-down gallery with Bend/Stamp and ink/own-colour symbols went into P9f.

### Phase P9f (2026-12-11)
My brushes and the brush gallery (17e).
- The magic row is now Vine and one button showing the pattern brush in hand (its picture and name). It opens a drop-down
  gallery: "+ Make a brush", Ready-made (Rope, Braid, Ribbon, Hearts), and Yours (brushes you saved, made this visit, or
  used in the open design). Each tile has the brush's picture, name and small symbols: bends or stamps, follows your ink
  or keeps its colours, and "used once" for brushes not kept. A key at the bottom explains them. Edit on every tile (on a
  ready-made one it makes your own copy), Rename and Delete on yours. Clicking outside or Esc closes it.
- The Make a brush window has a Name box and two buttons: "Save brush" (the default: kept in Yours for next time, in
  `localStorage` `monotile-brushes`) and "Use once" (not kept). With picked strokes: "Save and change picked strokes" /
  "Change picked strokes once". Editing a kept brush replaces it in Yours; strokes already painted keep their look.
- Delete asks first for a kept brush (it is taken out of what is kept); strokes painted with it stay as they are.
- Kept brushes are read through the same strict checks as files (`readBrush`); odd ones are skipped.
- Checks: Save keeps (by name), Use once does not; the symbols; a reload brings the kept brush back; Rename and Delete
  (asks) update what is kept; odd kept brushes are skipped. The earlier pattern-brush checks now go through the gallery.
- Not tested: phones (the gallery fills the width there, like the colour picker); many brushes (no limit beyond 200 kept).
- Follow-up (owner: a busy brush of 14 thick lines "lagged a bunch"; Bend should be the default): measured with a like
  piece (881 points). Letting go of a stroke took 35-56 ms and Redo 42 ms; most of it was drawing the piece's many points.
  Pieces are now simplified once per brush for drawing (`pbSimple`, points within 0.004 brush widths of the simplified line
  left out: 881 -> 290; saved brushes keep every point), Bend cuts outlines every 0.1 brush widths instead of 0.06, and
  copies wholly outside the canvas being drawn are skipped (`patCull`). Now 23-39 ms to let go, Redo 23 ms, and frames
  while painting cost the same as the plain pencil (in a 1600 x 1000 window both are about 14-17 ms p50-p95 in the test
  browser, which draws without a graphics card; the base cost of a big window is for R2). The window now starts on Bend.
- Owner after trying it (2026-12-11): "feels good, just a slight bit slow on large brush size but that can get cleaned up in
  the big speed review later". Noted for R2: big brush sizes (and big windows) while painting.

### Phase P9g (2026-12-11)
- A "Last magic stroke" box on the Colours page, shown while a magic brush (Vine or a pattern brush) is in hand and a
  magic stroke has been drawn. It reshapes the magic stroke drawn last, for as long as you like:
  - Width (30-300% of the width it was drawn at), for both.
  - Vine: Leaf size and Leaf spacing (30-250%, 30-300%), and Shuffle, which grows the leaves again in new random places.
  - Pattern brushes: Gap (0-300% of the piece length, starting at the brush's own) and Piece length (30-250%).
- Each slider drag (or Shuffle) is one Undo step. The brush itself never changes, so other strokes keep their look.
- Saved with the stroke as optional recipe fields (`ls`, `lg` for vines; `gp`, `pl` for pattern strokes; checked when a
  file opens, odd values refuse the file like other damage). Designs without them open as before.
- Not tested: phones (the box sits on the Colours sheet), real pen strokes, very long strokes (each slider move redraws
  the stroke, which can be slow for a big pattern stroke on a busy painting).

### Phase P9h (2026-12-11)
- bench.py rows (script time, 989 x 900, pen 14): painting with Vine p95 3.3 ms, with the Braid pattern brush 1.6 (p1) and
  7.9 (p6m, six mirror images); pushing six Braid strokes on pgg p95 10 ms (plain painted push 16.8), six vines on p6 11.3.
  Letting go of a push over vines takes about 50 ms (moving the strokes once); over Braid strokes about 21. No simpler drawing
  while dragging was needed.
- SVG: magic and pattern strokes were already written as real shapes (P9b, P9d); the checks compare them with the picture.
- New check: a Vine and a Braid stroke drawn with the real mouse across tile edges show no seam (every pixel column along
  the stroke changes) in every kind of repeat, one and two tiles (kaleidoscopes one tile only).
- Not tested: phones and real pens; letting go of a push over many magic strokes on a busy painting (for R2).

### Phase P9h2 (2026-12-11)
- The Make a brush canvas has two rows of tools now:
  - Draw with: Brush, Line (straight), Shape, Box (filled rectangle), Ellipse.
  - Change the piece: Fill (paint can), Rub out, Pick, Move, Flip top to bottom, Flip end to end, Turn half round.
- Fill: clicking an empty area fills it inside the dashed box, walled in by lines and shapes (the neighbours' copies count),
  under everything, two pixels under its walls so no hairline shows; a fill touching an end of the box reaches a little past
  it so copies join without a seam. Clicking a part gives it the colour instead. Holes (a shape inside the area) stay holes.
- Rub out takes away whole parts the pointer touches (the piece is made of shapes, not pixels, so there is no partial rubbing).
- Undo now takes back any change (drawing, fill, recolour, rub out, move, flip, turn, Clear), up to 100.
- Copy (owner, 2026-12-11: flip and turn "in combination with a copy... to allow for more symmetry"): a switch beside
  Flip; while pressed, Flip and Turn add the flipped or turned piece beside the original instead of replacing it.
- Rows that scroll sideways (the repeat cards on windows under 700 px, the paint tools in the phone sheet) can be dragged
  with the mouse too (owner, 2026-12-11), not only by the scroll bar; a drag does not pick the card under it (`dragScroll`, 28).
- Left out: a soft brush. Each piece is drawn again for every copy along every stroke, and a blur per copy would be far too
  slow. Quarter turns are left out too: the box is longer than it is high.
- Not tested: phones (the window there is still not laid out), real pens.

### Phase P9i (2026-12-11)
- Twenty more ready-made pattern brushes in the gallery (24 in all), each showing an idea people may not think of at first.
  A first set of six (Chain, Footprints, Cross-stitch, Rainbow, Train tracks, Stars) was "cute but... a little more creative";
  Chain, Footprints and Train tracks stayed, and the owner asked for "anything really zany" too:
  - Scenes and things: Ducklings (a mother and three little ones), Ants (marching, in the ink), Fish (a little school),
    Bunting, Fairy lights (bulbs with a glow), Piano (one octave, black keys where they belong), Candy cane, DNA (two
    strands with rungs), Garland (flowers and leaves on a stem), Music (notes on a staff, in the ink), Zap (lightning).
  - Zany: Bacon, Tentacle (suckers underneath), Chomp (a monster mouth), Pizza parade, Caterpillar (googly eyes on every
    segment), Tape measure.
- Most keep their own colours; Ants, Music and the first four follow the ink. They can be opened with Edit to make one's own.
- Lesson kept in the check: a piece may be at most 4 brush widths long, or files that use it would refuse to open (Fairy
  lights was 4.8 at first). The check draws every ready-made brush and runs it through the file reader.
- Stamped scenes (Ducklings, Fish, Pizza) turn with the stroke, so drawn right to left they swim upside down.
- Not tested: phones.

### Phase P9j (2026-12-12)
- Owner: "variable brush stroke size adjustment while brushing, perhaps with a held hotkey and mouse wheel combo".
- While drawing a stroke (brush, eraser, Vine, pattern brushes, speckle and shapes), the mouse wheel changes the size instead
  of zooming. Held still, the line swells or shrinks where it is; moving, the change is eased in over a few brush widths.
- [ and ] work while drawing too, eased in as the pointer moves on (they step 25% at a time, too big a jump on the spot).
- Any time with a painting tool: Ctrl + wheel changes the size; hold Ctrl and drag sideways to change it, with the ring held
  where the press began and the size written beside it. Nothing is painted.
- Changing the size during a still hold no longer lets Hold to straighten fire.
- Lines already kept a width per point (pen pressure), so files, Undo, SVG and exports needed nothing new.
- Not tested: a real mouse wheel with fine steps (touchpads send many small ones), Mac (Cmd counts as Ctrl), phones (no wheel).

### Phase P10 (2026-12-12)
- Effect (Flat, Neon, Metallic) on the Colours page, under the tile colours, while a painting tool is in hand (brush, speckle, shapes,
  stamps, Vine and pattern brushes; not the eraser, fill, pick or select), with a strength slider: Glow for Neon, Shine for
  Metallic. It sits in the panel, not on the paint bar, which would otherwise grow over the drawing.
- Neon: the stroke glows in its own colours (two blurred passes under it) with a pale core along plain lines. While drawing
  it shows a lighter glow (one pass); the full glow comes when the stroke is let go. Strokes reach further, so the glow crosses
  tile edges without a seam.
- Metallic: diagonal bands of light and shade over the stroke, keeping its colours, so any colour is metallic. The bands are
  fixed to the tile's own picture, so every copy shines alike.
- A Metals palette (gold, pale gold, silver, platinum, copper, rose copper, bronze, steel, gunmetal, rose gold); picking one
  of them turns on Metallic.
- Night tiles (Pattern, under Tile colours): much darker tiles. The first time Neon is picked they are switched on, with a
  message saying where to switch them off. "Save them with the design" (on by default, remembered on this device) decides
  whether a file or link keeps them; off, the design opens on the usual tiles. Tile exports and pictures use them too.
- Saved per stroke as `fx` ('n' or 'm') and `fs` (0-1); odd values refuse the file like other damage. SVG: Neon as a blur
  filter, Metallic as a repeating gradient through a mask of the stroke (matches the picture in all but about 3% of pixels).
- Speed (script time): painting with Neon p95 3.1 ms (p6m 7.7), Metallic 1.5.
- Follow-up after the owner's try: Neon Vine at size 2.9 was laggy on a big window (48 ms per frame). The glow is now blurred on a
  smaller copy and stretched back up, and while drawing a line it is a few faint wide lines along its centre line (the owner's
  idea) instead of a blur; the full glow comes on release. Now about 33 ms per frame at 1920 x 1000 (Flat Vine 23-28 there: the
  repeat picture is remade on every move, left for R2). The glow's reach is added to the stroke's, not multiplied.
- Second follow-up (owner: "a little odd not having the bright glow along the center"; speckle): the bright middle now shows
  while drawing too, Vine gets a pale line along its stem (`neonCore`), and Neon speckle glows: a glow round each dot and a wide
  haze round the group (`fxPasses`: a third pass 4 times the glow; speckle never glowed before because dots have a radius, not
  a width: `fxSize`). Neon speckle about 24 ms per frame at 1920 x 1000 (Flat 18).
- Not tested: phones; how the glow looks in printed pictures; Safari (it has no canvas blur filter, so Neon and Metallic draw
  flat there, as the soft brush does).

### Phase P10c (2026-12-12)
- Vine's bright Neon middle is a thin line along the stem (0.3 of the stem's width) plus a flick up each leaf: from the stem
  (the leaf's base) about halfway up, thinner than the stem line (after the owner's sketch). Made by `magicOps` for `g.core`
  (set only by `neonCore`). While drawing, only the stem line shows (working out the leaves every frame is slower); the
  flicks come on release.
- The speckle haze was cut off by the box speckle strokes are stored in (it used the dot size, not the glow's reach), so it
  showed as a big rectangle. Speckle boxes and the copies reached while spraying now include `fxReach`; the blur then gives
  each dot its own halo, merging into one haze that follows the cloud.
- Speed at 1920 x 1000: Neon speckle 25 ms per frame (Flat 18); Neon Vine the same as before P10c, timed side by side.

### Phase P10b (2026-12-12)
- The brush window's colour switch is now two layers: "Follows my ink" and "Keeps its colours". You draw on the layer in
  hand; the other one shows faintly on the mini canvas. Pick, Rub out and Fill's recolouring only touch parts on the layer in
  hand (Fill's walls are every part); Move, Flip and Turn move the whole piece. A new tool, "To other layer", sends a clicked
  part to the other layer. Undo takes back any of it.
- Saved brushes mark keep-layer parts `kp:true` (only in brushes that follow the ink; a brush with every part on the keep
  layer is saved as before, `f:false`). Older brushes open as they were: following ones with every part on the ink layer,
  others on the keep layer. The shades of a following brush are worked out from its first part on the ink layer.
- Ready-made brushes: Ducklings now take the ink and keep their orange beaks and feet and black eyes; Caterpillar takes the
  ink and keeps its googly eyes. (Fairy lights keep their four bulb colours: one ink would make them all alike.)
- No speed change: one more look-up per part when a brush is drawn.
- Not tested: phones (the window's tool row is one button longer).

### Phase P11 (2026-12-12)
Done and pushed: Follow the thread. Owner: a neat novelty, good enough to keep unless it breaks, but quickly lost interest; not worth more effort.
- A new paint tool (the last button in the paint column, key T). Tap a painted line: everything it joins lights up across the
  whole pattern in its own colour with a glow, the rest of the picture dims, and a bright pulse runs along it for a few seconds.
  A message says what it is: a loop, a line with two loose ends, a line that goes on forever across the pattern, or a net that
  spreads over the whole pattern. Tap off the lines, press Esc, pick another tool or change the picture to put it away. Not in
  One tile view (it says to switch it off first).
- Counts lines of every kind (pencil, Vine, pattern brushes, moved and straightened lines) on shown layers; shapes, stamps, speckle,
  fills and the eraser are not threads. Lines touch when their painted widths overlap.
- How: every copy's placement of every line is one piece; pieces that touch (in any repeat) are joined into groups once per
  painting, remembering how many whole repeats apart they touch, so a thread that comes back to itself one repeat over is known
  to go on forever. Later taps reuse that. Drawn once per view (soft glow at a quarter size, blurred), the pulse per frame.
- Speed (bench, busy 200-stroke painting): a tap takes 0.1-0.2 s on p1 and p6, mostly drawing the lit picture (110-170 ms, capped at
  25,000 points nearest the tap; again once the view rests after a pan or zoom); the first tap on p6m takes about 1.2 s (21,600
  pieces to join; later taps 0.1 s). Pulse frames 0.3 ms of script. Bench rows `busy ... thread ...`.
- Checks: classifications, Esc, T, tool change, edit, One tile view; 15 kinds of repeat (one and two tiles): lit pieces lie on
  painted ink, and the traced thread matches a slow search over 9 x 9 repeats. Not tested: phones and touch, aperiodic (not offered).

### Phase P13 (2026-12-12)
Done and pushed: aperiodic doodling gets the paint panel. Owner: "feels really smooth".
- Later (owner, 2026-12-12): night tiles in the aperiodic editor too, so Neon doodles pop (no switch there yet).
- In the never-repeating editor, Doodle now shows the paint panel (its Colours page, the paint column and bar) instead of the old
  colour and thickness controls; Move shows the tile settings again (as does "Tile settings" on the Colours page).
- Doodles can use: Smooth and Soft brushes, Vine, every pattern brush (ready ones and your own), the eraser (rubs out doodles
  only), Size, Opacity, soft edge, Neon and Metallic, and every palette, recent colour and the colour picker (see-through inks too).
  Not offered there: shapes, fill and gradients, stamps, speckle, rainbow, select, layers, steadiness, hold to straighten,
  reshaping the last magic stroke, Follow the thread, the tile-editor keys (B, E, [ ], X).
- A doodle now carries on into each tile it is drawn across (owner's wish): each piece belongs to the tile it lies on, so every
  tile of that shape shows it, entering at the same place on its edge. It joins up where the same tiles meet the same way (as
  where it was drawn) and starts or stops at the edge elsewhere, like the ghost cursors. One Undo takes the whole stroke.
- Doodles are still copied to every tile of the same shape, and still bend with the edges. Each shape's doodles
  are now drawn once into a picture, turned once for each way the tiles face, and laid on every copy. This is also much quicker
  for plain doodles: a spectre full of plain doodles went from about 126 ms a frame to about 22.
- Saved in the same aperiodic design (strokes gain optional look fields, checked when opened; unknown fields are ignored).
  An older copy of the app opens such a file without the looks, and refuses see-through inks.
- SVG exports write the looks as shapes, filters and masks (each shape's doodles once, used by every tile); pictures and the
  tile picture draw them too.
- Checks: the panel per tool, every look saved, file round trip, Undo/Redo, damaged looks refused, tile picture and SVG.
  Bench rows `spectre brushes ...`. Not tested: real phones and pens (the phone sheet was looked at in a screenshot), every
  tiling with every brush (spectre was checked; the others use the same code).

## Phase 17 notes (Hexagon crossed flips (plain name shortened from "Hexagon crossed flip-slides": three lines on a phone card), `tpgg`, "Bumble", plain name Hexagon crossed flip-slides, pgg, Conway 22x)
- Plan: `reviews/17-hexagon-crossed-plan.md`. W x H = T x 4T, `closure` of the half turn x -> (0,r)-x, the glide (u,v) -> (u+v, 3r-v) and the slide (-2r,4r) with (3r,0):
  12 maps (6 flipped, 3 half turns), 216/864/3456 cells at Detail 18/36/72. Hexagon centres are the same as for tp1/tp2/tpg.
- Colours: `paint4` = `hexPlan`: four colours on the hexagons' own lattice, (m mod 2) + 2 (n mod 2) for the tile on screen, whose middle is (2r, r) + m(2r,-r) + n(r,r) (not `start()`'s (r,0): the first try used that and whole rows matched). Touching tiles differ, and so do the two at the ends of a side, which pushes bring together (three colours failed there). Bumble's repeat is an odd step of the plan, so `paintX: 3` swaps its colours every other repeat (read by `colour()`, 07); a check proves touching hexagons never match (one and two tiles).
- Sides on screen: the tile shown is a half-turned copy of the hexagon at (r,0), so the plan's numbers (0 with 4, 2 with 5, 1 and 3 alone) read 1 with 3, 2 with 5, 0 and 4 alone
  (real-mouse checks). Sides that turn onto themselves stay S-shaped; pushing exactly at their middle (the turning point) changes nothing.
- Wired like tpg: `groups`, `names`, `start()`, hidden `#sym` option, card after tpg in "With mirrors" (`REP_GROUPS`), pictures `tpgg` and `two:tpgg` (`make_repeats.py --only tpgg,two:tpgg`,
  the other pictures byte for byte), Find anything, check lists, bench rows. No mirror marks (`MIRROR_SYMS` unchanged); turning-point marks are two-fold only.
- Checks: "hexagon slides" part extended (tpgg at 18/36/72, one/two tiles; pushes on all six sides; file/link round trip; Detail; library; Undo; Find) and a new part
  "hexagon crossed flip-slides" (colours, marks, paint across an edge). `golden_tri.json`: 29 new `tpgg/...` labels, every existing entry unchanged.
- Speed (72, 100% and zoomed out, push/brush/pan): same as tpg within noise (push work p95 5.8 and 7.7 ms a frame against tpg 5.1 and 8.3); the match table is twice as long (41472 entries against 20736).
- The plain name was "Hexagon crossed flip-slides" in the plan; it wrapped to three lines on a phone card (two checks failed), so it is "Hexagon crossed flips".
- **`tpgg2` "Busy bee"** (plain name "Hexagon flips + half turns"; the plan's "Hexagon flip-slides + half turns" took three lines on a phone card): W x H = 2T x 4T, `closure` of the half turn [-1,0,0,-1,3r,r], the glide [1,0,1,-1,3r,0] and the slide [1,0,0,1,-r,2r];
  24 maps (12 flipped, 6 half turns). Same colours (`mod(row,3)`). Sides on screen: 0 with 1, 2 with 5, 3 and 4 alone (the plan's numbers turned by three). The check "two different kinds" compares the
  relations (slide, half turn, flip-slide) from the starting hexagon to its six neighbours. Match table 82944 entries at Detail 72 (tpg 20736, tpgg 41472); push p95 work 4.9 / 7.6 ms a frame, like tpg.
  29 `tpgg2/...` golden labels. Nothing reads a key's trailing digit (tp1, tp2 already had one).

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
