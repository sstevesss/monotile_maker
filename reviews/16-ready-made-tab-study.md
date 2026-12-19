# Ready-made ("unsculptables") tab: feasibility study (2026-12-19)

Read-only. "Read" = I read that code. Section 7 lists what I did not check.

## 1. Core model on the cell grids
- Yes, it fits as a **plain two-tile design**. `ops` stays a true group (the tiling's real symmetry group Γ). The anisohedral second placement (Q) is NOT in `ops`: it is species 1, with `S.s[k]=1` and `S.h[k]` set so species 1's central copy is Q(A). Nothing in `closure`, `base()`, `wrap`, `lookupFor`, `paint4`, `innerMaps` or `mirrorOf` sees a non-group. Two tiles already works this way (`03 setup/owner`, `07 colour`, `07 instances`).
- A real catch: `base()` here is the N x N square, and `setup()` fills `table` from every (base cell, op). That is only right when the N x N square is a fundamental domain of Γ. A slanted period whose Hermite form is (p,0),(q,r) with p != N breaks it. A ready-made kind can supply its own `base()` (it is a GRID method), but this is unchecked per tiling.
- Cell size: the 8-omino is 8 cells per tile, 16 per pair, so N=16 with each omino cell as 4x4 base cells. Exact, but only a coarse-looking shape.

## 2. The exact-polygon option (main option, per the owner)
The paint pipeline already works from **polygons**, not cells, at its core (read):
- Drawing: `render` uses `shapes()` (per species, loops of points) and `instances()`, which loops `G.ops` x whole W x H shifts. `repeatArt` does the same and clips with `paths[s]`. Canvas transforms take float maps. The hairline stroke in the fill colour already hides seams.
- `artPicture`/`tileBoxB` take their boxes from `shapes()`; `drawRec` and `invA` are general floats. Fill (`08b ~1100-1160`) is **pixel based**: it draws the tile's strokes into a canvas, flood-fills pixels, then traces loops back to float grid coordinates. No cells. (The `floodFill` in `08` is the Old painting, a legacy pixel layer; skip it for this tab.)
- `shapes()` already has a second source (`curveShapes()||outlinesNow()`), so a fixed-polygon source is a small precedent.

What needs **integers or cells** (all read):
- `owner/lookup/ownerAt/copiesIn` (03, 08b 807): cell table; `copiesIn` scans cells in a grid box. Replace with point-in-polygon over the few tile copies near a point. Cheap, but a new code path.
- Copy identity: `tileKey` (03, used in 08b x4, 11 x2) assumes entries of -1/0/1 and integer shifts; `same`/`is` use `===` (about 27 uses outside 01/03); `colour(s,g)` finds the op with `===` and `mod(g[4]-o[4],G.W)===0`. All break for floats. Fix: identify a copy as (species, op index, m, n) and build its map from that, so equality is exact.
- `inv()` is fine for float rotations and flips (det is 1 or -1); only size-keeping maps, which these are.
- **Saving**: `artSave` writes `T` rounded by `r3`. Float rotations (0.866...) would drift a little. Store the copy index instead, or more digits. `artRead` is strict, so it needs a new field.
- Units: `S.N`, `bu()`, `copiesIn`'s `4*S.N` bound, `layerScale` and `Bm()` assume a lattice with "cell edge = 1". A ready-made tiling needs its own unit and angle fixed (no Angle/Stretch sliders).
- Old painting `S.paint` (L x L lattice pixels), morph (`09`), push, curves: off for this tab.
- Select, objects and copy/paste (`08e`, `08h`, `08j`) call `copiesIn/unitOwners`; they follow once `copiesIn` has a polygon version, but each needs testing.

**Rectangular repeat:** W x H must be a rectangular super-cell. A slanted or hex lattice is handled by putting its extra translations into `ops` (like `cm` does with its (N,N) slide). Float `closure` would need explicit op lists instead of the mod-based key.

**What comes out exact:** every tiling, by definition: Kepler 4.6.12, 3.12.12, 3.4.6.4 and snub square 3.3.4.3.4; 4.8.8 and star patterns; Kershner and other pentagon types with chosen angles; polyform ones too. On the cell grids, only polyform-based ones are exact (8-omino on square; 6-hex, 9-iamond on triangle). The Kepler ones need edges at 30 or 45 degrees to the lattice, and the pentagons need free angles, so on a grid they would be approximations. I did not compute any pentagon coordinates.

**Cost vs grids:** grid route is S-M per tiling and uses the finished pipeline. Exact route is one L foundation (a new "fixed tiling" kind with owner, copy identity, saving, a check that tiles cover with no gap or overlap by area), then S per tiling. I think the exact route is worth it for the owner's reason, but it cannot be done by tweaking the grid code: it is a second kind of GRID-less design.

## 3. What paint should do
A stroke today is one recipe `g` shared by records `{s,T,g}`, one per tile copy touched (`strokeReach`, `copiesIn`); `T = inv(copy map)`. The picture is invariant under Γ only. Painting twice as "same on A and B" is NOT consistent for strokes that cross an edge: A and B are not related by a symmetry, so a stroke over their shared edge cannot repeat on both. Options: (a) default = as Two tiles (Γ-repeats; A and B painted separately), free; (b) optional "match the other placement" for strokes inside one tile: add a twin record `{s:1, T: Q·T_A}`, with `g` shared. I would offer (a) first and flag (b) as a later switch. For Kepler (several shapes) it is per shape by default. I checked the record format, not its behaviour with reflected twins.

## 4. What else switches off
Sculpt tools, Curves, Fit my shape, Explore/breed, smoothing, Surprise me, Angle/Stretch, the One/Two switch (read: `isLocked`/`lockedSay` and `G.locked` are the existing pattern for locked kinds, but it only covers `S.count===1`; `13b` filters `!a.plain&&!a.locked` for Fit). Print kit/3D: untested, probably fine since they draw `shapes()`. New design mode vs kind: the aper editor is the precedent for a mode but touches `aperOn()` on about 90 lines in 15 files and has only 4 brushes, no layers or fill. A **kind of repeat inside tiles mode** (flag on G, like `locked`) keeps layers, fill, objects, exports and links, and needs the `S.v` file field. I recommend that, not a new mode.

## 5. Moving the kaleidoscopes
The locked one-tile kinds are `pmm, p4m, qp4m, p3m1, p6m, fp6m` (list in `REP_GROUPS` "Kaleidoscopes", 28d line 221). To move them: add a fourth tab key in `REP_TABS` (28d 224), take `Kaleidoscopes` out of tab 1, add a `repTab()` result (it is `aperOn()?'never':S.count`; a locked kind opens as count 1, so the tab must come from the kind), the `#modes` button, and the find (`36` line 57 walks `REP_GROUPS`). Also "Popular" in tab 1 lists `p6m`, a locked kind. **Catch:** the same kinds are sculptable in Two tiles, so they stay in the Two tiles tab. Checks to change: `tests/check.py` lines ~495/613 (folded group), 2106, 7197-7205 (they list cards per tab and click `[data-group="Kaleidoscopes"]`). Size S-M.

## 6. Sizes
- **First step (M):** the new tab with the six kaleidoscopes moved (no new maths), plus the **8-omino pair as a baked two-tile plain design** (locked, paintable). Needs a search tool for its shape; I have not found it.
- **Exact foundation + Kepler 4.6.12 and one Kershner pentagon:** L-XL, risk medium-high (owner/copy identity everywhere, save format, selection tools).
- **Whole tab (all candidates):** XL. Risks: copy-identity audit across about 27+ uses, performance of polygon `owner` per pointer move, and unverified tilings.

## 7. Not checked
Shapes/periods of the 8-omino, 6-hex, 9-iamond and Kershner types; any pentagon coordinates; what `fixed:true` means on the pairs in `13` (not read); `13b`'s use of locked kinds beyond one line; `11b`, `32b` and 3D export with exact maps; whether `basis(0)` keeps an orthonormal B for an angle-free kind; performance of the polygon owner; every `same`/`is` use for float safety; I did not run the app or any test.
