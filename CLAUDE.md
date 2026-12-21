# Monotile Sculptor: notes for Claude

A tessellation editor in one self-contained HTML page (`index.html`): canvas 2D, no dependencies. Hosted
with GitHub Pages from `main`.

**The detail lives in `CODE-NOTES.md`** (every feature, phase and file: names, data shapes, why things are the way they
are). This file keeps only what every session needs. Before changing an area, search `CODE-NOTES.md` for its file number
(`08b`, `17e`) or its function names, and read that section. When you finish a step, add its detail there, and only a rule
that every session needs here.

**`index.html` is built, never edited by hand.** Edit the pieces in `src/`, then run `python build.py`.
- `src/page.html`: markup, styles and controls, with one marker line where the code goes.
- `src/js/NN-name.js`: the code, one file per section, joined in file-name order into the page's single
  `<script>`. All pieces share one scope on purpose (no modules); the tests also reach names like `S`,
  `push` and `cache` through that shared scope. To add a piece, pick a number that puts it in the right order.
- `build.py` keeps whatever line endings `index.html` already has (Windows checkouts use CRLF), and
  `build.build()` returns the page text for the checks. Commit `index.html` together with `src/`.
- Generated, never edited by hand: the icon symbols `i-...` in `src/page.html` (`node tools/make_icons.js` from
  `mockups/icon-set.js`; a new icon = a drawing there plus a line in `USE`), `29a-starter-data.js`
  (`tools/make_starters.py`), `28b-repeat-pictures.js` (`tools/make_repeats.py`; a new kind of repeat needs a run of it
  and a place in `REP_GROUPS`). Re-run the tool, then build.

## Working with the owner
- Explain things in plain, everyday language, with step-by-step instructions for anything technical.
- UI text is plain too, and every control has a tooltip (see the two `TIPS` tables).
- The owner values speed: it should stay smooth. Measure, do not assume.
- Say plainly when something cannot be done as described or was not tested.
- When a phase is pushed, update the Progress block in `README.md` (bars, counts, date).
- Do not copy code from other projects without checking its licence with the owner.
- When something we build rests on someone's published idea, credit them (owner, 2026-12-20): an entry in Further reading (ROADMAP I14) and in README, modest and checked at the source; "builds on" only for what was really used.
- How to report (owner, 2026-12-16), in any message that finishes a step or needs something from the owner:
  1. Open with one plain sentence on where things stand: what is done, and whether it is live or only on the owner's computer. Bold the key words.
  2. "What changed": short bullets in everyday words, from the owner's side of the screen (what they will see or can now do), not the code. Bold each thing's name at the start of its bullet.
  3. "To try it": numbered steps (which button or key, and what they should see).
  4. "Not tested" or "Good to know": what was not checked (real phone, other browsers, only by eye) and anything still a bit weak.
  5. Honest and specific: real numbers ("all 582 checks pass"); if a first try was wrong, say so.
  6. If something needs the owner's decision or yes (such as pushing live), end with that one question alone in its own paragraph, naming the action in plain words. Otherwise ask nothing.
  Short: headings only when they help, no recap of what they already know, no jargon (explain any unavoidable technical word in a few words).

## How to work
`ROADMAP.md` holds the owner's briefs word for word, the decisions made, and the phase list with status; read the part
for the phase in hand. Work one phase at a time: run `tests/check.py` and `tests/bench.py` before and after, commit per
phase, update ROADMAP.md, `CODE-NOTES.md` and (if needed) this file, then stop and tell the owner what changed, what to try
and what was not tested. **Do not push until the owner has tried it and said yes.** Division of work (owner, 2026-12-18):
Opus plans, designs the architecture, writes the brief (a plan file in `reviews/`, like `13-fine-grid-step2-plan.md`) and
checks the result; a Sonnet sub-agent does the coding, check runs and reviews; Haiku does wide searches. One builder at a
time, never two agents editing the same files. Small edits are not worth a cold-starting agent.
Every builder or reviewer brief ends with this block (owner, 2026-12-19), word for word:
"Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak." Add a check before refactoring an area that has none.

**Where things stand: `HANDOVER.md`**: what is live, what is next and in which order, weak spots, known flaky checks. Read it at the
start of a session and keep it short: finished work goes to `CODE-NOTES.md`, not there.

## Checks (run from the repo root)
- `python tests/check.py`: pass/fail safety net, all of it in about 3-4 minutes on 8 cores, 8-9 on 4 (a part that
  fails now and then in a full run, see `HANDOVER.md`, is re-run alone before treating it as real). Its first check fails if `index.html` does
  not match a fresh build of `src/`. While working: `python tests/check.py word` runs only the parts with that word in their
  title (`--list` shows them with their times). Run all of it before every push; not for changes to notes only.
- How it runs: `tests/parts.py` cuts the long middle of `check.py` at its `# ----- title` lines and runs each part in its own
  browser, eight at once (`CHECK_WORKERS`; a 4-core computer uses all 4; `tests/part_times.json` lets a fresh computer
  start the longest parts first). A part starts on an empty page with the welcome note put away. Helpers and values
  from earlier parts are carried over by name, but not what earlier parts did to the page: set up the theme, angle and so on
  yourself. New checks: give them a `# ----- title` line. Parts sharing a page made with `new_page` stay together. A failing
  part is run once more on its own; a NOTE says when it then passed. `--one` runs everything in one browser; `--record...` always does.
- `python tests/bench.py`: timings (runs without the graphics card). Compare only runs from the same computer; it swings
  about 10%. To judge a refactor, time old and new `index.html` side by side in one browser, alternating, and compare medians
  (keep the old page with `cmd /c "git show HEAD:index.html > file"`; PowerShell's `>` writes UTF-16).
  `python tests/bench_real.py gpu|soft|slow` times real drags frame by frame. Drag frame target: p95 under 16 ms.
- Both need Python with Playwright and its Chromium (`pip install playwright`, `playwright install chromium`).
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
- The checks do not cover the colour picker canvas, breed/replay, real phones or how 3D files behave in a slicer.

## The core model (keep these true)
- A tile is made of base cells (square pixels or triangles). Base cell k stores its species `S.s[k]` and an integer affine
  copy `S.h[k]`, so gaps and overlaps are impossible by construction. Keep that. Never edit an entry of `S.h` or an outline
  in place (`outlinesNow` keeps the last outlines); anything new an outline depends on goes into its key.
- Everything that depends on cell shape goes through `GRID` (`02-grid-square.js` documents each method; `02-grid-triangle.js`).
  `GRIDS` lists them; a grid check loops over it. Never change a grid's `base()` order: files store one entry per base cell
  in that order. Cell corners must be whole-number lattice points. For each new symmetry group, prove with a test that tiles
  are gap-free and symmetric copies agree (`MIRROR_SYMS` in check.py lists the kinds with real mirrors).
- Paint is strokes (`S.art`, recipes in lattice coordinates, `08b-strokes.js`); the old pixel painting is `S.paint`, drawn
  exactly as before. A change to a ready picture must call `touch(e)`. Keep `svgRec`/`svgArt` (08c) in step with
  `drawRec`/`drawRun` when a recipe kind or stamp changes. A new recipe field must be read by `artRead` (strict).
- Grids: square (`02-grid-square.js`), triangle (`02-grid-triangle.js`), fine triangle (`02b-grid-fine.js`, each
  triangle cut in six) and fine square (`02c-grid-fine-square.js`, each square cut in eight; `base()` needs `G.sym`), strips (`02e-grid-strip.js`: rows kept apart by `AIR` cells, only row 0 shown; ask `ownerIn`, not `owner`, where another row must not answer). Any slider that becomes lattice units goes through `bu()`/`bv()` (05). Surprise me draws from every
  grid, so a new kind of repeat shifts the seeded checks.
- `inv()` (01) only inverts size-keeping maps.
- A pointer tool that must work in the Spiral view (a bent picture) draws and hit-tests with `PT(M,x,y)` (05), does the maths of a drag in a flat window `spiralWin(c)` with `P`, and keeps lattice points near their object with `spNear` (see CODE-NOTES "Phase 18b").
- Frames where only the pointer moved copy back the finished scene (07): anything that changes what `render` draws must
  call `redraw()`, and anything new it depends on goes into `sceneKeyNow`.
- Hidden objects (`hd`) are left out by `layerArt` (08a), the one door every drawing, tap, fill and pick goes through;
  code that walks `S.art` itself must skip `hd` by hand.
- Shared helpers: colour maths `rgbOf`/`mix`, point in polygon `polyHas`, remembered switches `keepSwitch`.
- Speed: hot loops ask the grid once (`lookupFor`) and avoid spread calls and throwaway arrays per cell or per pixel.
  Avoid `Math.max(...array)` on point lists.
- Aperiodic editor (`const aper`, one closure split over `27a`-`27g`, plus `27d2`): the pieces only work joined in that
  order. Only side shapes change, never layouts. A2 sides must stay straight.

## Rules for adding things
- Keys: `COMMANDS` (`35-commands.js`) is the only place a key is given to anything; a new tool or window gets a line there.
  Never write a key into a tooltip (they come from `keyTips()`).
- A new window goes in `MOVERS` (28d); keys must wait while it is open. A new preference goes in `POPS.prefs`. A setting
  with a slider in a pop-up goes in `CMD_POPS` (36). A paint setting worth remembering goes in `ringUses` (39). A new
  right-click pair gets a line in 28e, the shortcut list and the checks. Everything on the quick wheel also needs a button elsewhere.
- The side panel (`#side`) is never shown on a computer; it is the home of the controls that bars and pop-ups borrow
  (`popLend`), and the phones' sheets. Borrow controls, never copy them (ids stay unique).
- The tool in hand is `body[data-inhand]`, aperiodic drawing `body[data-adraw]`: never `data-tool`/`data-atool` on body,
  which would match `[data-tool=...]` queries.
- Functions that earlier files call during start-up (in 06b, 17b, 17d, 28 and others) are function declarations or `var`:
  keep them so.
- Leaving a design by any way out must call `galleryFlush()` first.
- `single` (One tile view) and `guides` only change `draw()`, never exports.
- Exports: `save()` uses the claude.ai downloads feature when present and a normal browser download otherwise. Keep both paths.
- The little tile creature with eyes is the tab icon and a mascot: playful places only, never the drawing tools. An icon
  button in use gets `--plate` with a 3 px `--on` bar, never solid blue.
- Ready-made designs (starters, holiday and any later gallery; owner, 2026-12-19): a tile meant to have straight sides must
  look truly straight and clean at close zoom: no bowed sides, kinks or hooks where tiles meet, no paint bunched or cut at
  corners. Look at every corner zoomed in before calling a design done.
  Choose the grid first, from the motif's own angles (square for 90 and 45 degrees, triangle for 60, the fine grids for
  30/45 mixes), then the best kind of repeat on that grid (owner, 2026-12-19); say why in the design's notes.
- Follow the thread (`08f-thread.js`) is a novelty the owner keeps unless it breaks; no more effort on it.
- No workarounds by default (owner, 2026-12-21): fix the cause, not the symptom (a hairline stroke over a seam, a grown
  edge to hide a gap, a nearest-copy fallback for a rounding miss). If a workaround is truly the only sane choice in the
  moment, tag its comment with `WORKAROUND:` and say what it works around, why the proper fix was not done now, and what
  the proper fix would be, so one search finds every one. Tell the owner when you add one. Roadmap phase R5 sweeps them
  and replaces each with a proper fix.

## Saving
Every file and autosave is one wrapper, `{app:'monotile', v:4, mode:'tiles'|'aperiodic', design, meta:{name, created, saved}}`
(`wrapSave`). Old saved projects must keep opening: `upgradeSave` in `16-project-files.js` is the only code that reads older
shapes; `openFile` opens any design in the right editor. Optional new fields can be added without a new version when an
older page simply ignores them (as I8's object names, hiding and groups did). Compare saved data as parsed objects (key order differs).
localStorage keys all start with `monotile` (full list in `CODE-NOTES.md`, "Saving"); a new one goes there.

## Traps already hit
- Distances for push are in screen units (`S.N*M.s`), not grid units.
- Translating a whole copy uses `S.h[k]=[1,0,0,1,m*N,n*N]` (sign matters).
- The self-crossing test ignores "touching" between points a few steps apart, otherwise sharp corners
  (36 degrees in kite and dart) are rejected wrongly.
- A layout can look right and have gaps once edges are curved. Verify with the coverage check.
- Mirrors put cells beside their own mirror image: `mirrorOf` stops tidy and the brush handing a cell to its own mirror image.
- Zoomed right out, the spectre patch runs out before the screen does. Known, not yet fixed.

## Publishing
Commit and push to `main` (GitHub Pages serves it). A separate copy was published as a claude.ai artifact
during earlier chat sessions; pushing here does not update that copy.
