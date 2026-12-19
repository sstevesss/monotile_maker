# Phase 16: the Unsculptables tab (plan, Opus, 2026-12-19)

Owner, 2026-12-19: phase 16 began as "one shape placed two ways" (`reviews/16-one-shape-two-ways-study.md`). Sculpting those cannot really
be done, so the owner asked for "a fourth section for patterns where it's non-sculptable tiles but they inherit the full art suite with
art repeats working as intended", "for the non-sculptable section we could use grids that work perfectly for those tiles too? i'd hate to
have to make the tiles approximations", and "anything that cannot be sculpted to live in that tab, including moving the kaleidoscopes,
and then we can call it the unsculptables or something fun". Study: `reviews/16-ready-made-tab-study.md`.

## Decisions (Opus)
- Name: **The Unsculptables** (owner's word; alternatives offered: "Set in stone", "Paint only"). A fourth Repeat library tab after
  Never repeating.
- Not a new editor mode: a kind of repeat inside the tiles editor, flagged like `locked` (the never-repeating editor lacks layers and Fill).
- Two foundations, kept apart:
  1. **Locked kinds on the cell grids** (exist today): the six one-tile kaleidoscopes (`pmm`, `p4m`, `qp4m`, `p3m1`, `p6m`, `fp6m`) move here
     from the One tile tab; they stay in the Two tiles tab, where they are sculptable.
  2. **Exact tilings** (new): prototiles as exact polygons (real-number corners) and placements as float affine maps in one repeat; no cell
     grid. Paint is stored per prototile in its own frame and drawn at every placement of that shape (both placements of a one-shape-two-ways
     tile show the same paint; in a many-shape tiling each shape has its own). In this tab a stroke stays inside the tile it is drawn on
     (clipped), mirrored onto every tile of the same shape. Every paint tool, layers, objects, Fill, exports.
- Off in this tab: Push, Grow, Carve, Curves, smoothing, Fit my shape, Surprise me picks, Angle/Stretch, One/Two switch. Print kit/3D: later.

- **Special art rules are welcome here** (owner, 2026-12-19: "keep this thought in mind for the unsculptables that they can get special art
  rules since we arent devoting heaps of resources to making their shapes warp nicely"; and "i have no qualms giving special rules OR even giving
  fun art toggles for people to playa round with"). For every tiling added to this tab, ask which paint modes or toys its own symmetry makes
  possible (first ones: Inside, Flow, Matching, Spin, `reviews/16-paint-modes-plan.md`), and offer them as a switch. This includes the six kaleidoscopes.

## Steps
1. **The tab (M):** `REP_TABS` fourth entry, `repTab()`, a `#modes` button "Unsculptables" with a tooltip, the six kaleidoscopes moved (One
   tile loses its Kaleidoscopes group; Popular no longer lists p6m in One tile: pick a sculptable one), Find anything and search unchanged
   in behaviour, the "i" note untouched. Checks updated where they list cards by tab. A note at the top of the tab, always shown (owner, 2026-12-19: "i can imagine someone clicking that pattern
   button out of curiosity ("what does unsculptable mean??") and then clicking one and maybe getting frustrated they cant shape it"), short,
   plain, in the style of the "i" note box, for example: "**These tiles can't be reshaped.** Their shapes are fixed, so Push, Grow and Carve
   rest here. Every paint tool still works: paint one tile and every tile of the same shape follows. To sculpt a kaleidoscope, pick it in
   Two tiles." Also: picking a sculpt tool (or a sculpt key) on an Unsculptable says the same in one line instead of doing nothing, and the
   sculpt tools look switched off there (greyed, tooltip says why).
2. **Exact foundation (L-XL), with one tiling first:** a new grid-like object for exact tilings (`FIXED`), the paint pipeline taught float
   copy maps where it needs integers (`owner`/`copiesIn`, `tileKey`, `same`/`is`, `colour()`, `artSave` storing a copy index not a rounded
   `T`), the clip-to-own-tile rule. First tiling: Kepler's 4.6.12 (three shapes: 12-gon, hexagon, square) or the Cairo pentagon, exact.
   A prototype behind a switch first, like phases 13 and 15, with timings.
3. **More tilings (S each):** the 8-cell polyomino placed two ways (needs a search tool for its tiling: shapes not yet found), Kershner
   pentagons types 6-8 (two placements), 3.12.12, 3.4.6.4, star patterns, three-placement pentagons.

## Not yet known
The 8-omino's shape and period; pentagon coordinates; speed of polygon `owner` lookups; print kit/3D with float maps.
