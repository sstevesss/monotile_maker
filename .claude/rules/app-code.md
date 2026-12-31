---
paths:
  - "src/**"
  - "index.html"
  - "build.py"
  - "tools/**"
---

# Rules for the app's code

Moved here word for word from CLAUDE.md on 2026-12-31. The detail behind each is in `CODE-NOTES.md`.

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
- `single` (One tile view) only changes `draw()`, never exports. `guides` (the eye button) too, except that outlines hidden on screen stay out of saved pictures (owner, 2026-12-31).
- Exports: `save()` uses the claude.ai downloads feature when present and a normal browser download otherwise. Keep both paths.
- The little tile creature with eyes is the tab icon and a mascot: playful places only, never the drawing tools. An icon
  button in use gets `--plate` with a 3 px `--on` bar, never solid blue.
- Ready-made designs (starters, holiday and any later gallery; owner, 2026-12-19): a tile meant to have straight sides must
  look truly straight and clean at close zoom: no bowed sides, kinks or hooks where tiles meet, no paint bunched or cut at
  corners. Look at every corner zoomed in before calling a design done.
  Choose the grid first, from the motif's own angles (square for 90 and 45 degrees, triangle for 60, the fine grids for
  30/45 mixes), then the best kind of repeat on that grid (owner, 2026-12-19); say why in the design's notes.
- Follow the thread (`08f-thread.js`) is a novelty the owner keeps unless it breaks; no more effort on it.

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
