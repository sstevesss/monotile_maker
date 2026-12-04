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

## Effort sizes
S = one short session. M = about 2-3 x S. L = about 5 x S. XL = about 10 x S, over several sessions.

## Phases
| # | Phase | Effort | Status |
|---|-------|--------|--------|
| 0 | Brief saved here; desktop and phone mockups (`mockups/layout.html`) | S | Done; layout approved |
| 1 | Fixes: "Size of tile A" in One tile mode; straight-edged triangle starting tiles | S | Done, pushed |
| 2a | One versioned save format (v3), old saves upgraded, sample old files tested | M | Done, pushed |
| 2b | Tests for painting tools and touch; frame-time check | M | Done, awaiting owner's try |
| 2c | Split the aperiodic file (byte-identical build) | S | Done, awaiting owner's try |
| 2d | Faster smoothing of painted triangle tiles (target under 16 ms) | M | Done, awaiting owner's try |
| 3 | New desktop layout from the approved mockup | L | |
| 4 | Phone layout, finger taps for undo/redo, pen | M | |
| 5 | Palettes, art that follows tile colour, first-run hint, starter designs | M | |
| 6 | Edge partners and turning points light up on hover | S-M | |
| 7 | My designs gallery, share by link, install/offline, one export window | 3M | |
| 8 | Curve editing (curves drive the cells) | XL | |
| 9 | More tiling types | L each | |
| 10 | Hexagon + triangle pairs | L | |
| 11 | Print-ready kits | L-XL | |
| 12 | Photo or texture inside a tile | M | |

The full plan, with causes of the two bugs and the trade-offs for curves and new tiling types, was
agreed on 2026-12-04. Notes per phase are added below as each one finishes.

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
