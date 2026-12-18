# Phase 12 version B: estimate (read-only, 2026-12-19)

**Size: L, about 1.5 to 2 times version A (M).** The machinery exists; the work is one new drawing path and many checks. Built on top of A.

## Design
Recipe `photo{o,F,id,op?}` gets an optional mesh `p` (flat lattice points, regular source grid `nx` x `ny`). No `p` means A's plain rectangle; the first bend builds a 12 x 12 mesh. **Drawing uses a cached "bent bitmap"**: the mesh is rendered once per recipe object into an offscreen canvas in lattice coordinates (small LRU keyed by `g`). `drawRec` then does one `drawImage` under `X`, like a stamp, so copies, mirrors, layers, `artPicture`, `repeatArt` and `printCanvas` need no change.

## 1. Code changes
- `moveParts`: a photo with a mesh moves every point by `fwd` (like `dots`). `boxOf`/`boxesOf`: mesh box. Naming the mesh `p` makes `scaleRecipe`/`artScaled` (Detail) work free. `affineRecipe` (Select): affine on all points (easier than stamps).
- `artMorphed` (smooth, fit, two tiles, Curves) needs nothing: it calls `moveArt`.
- Speed: the recipe is moved once (points x 1, not x copies). `artPushed` is a bilinear lookup per point, microseconds; `artMorphed` Newton about 20 to 100 µs per point, so 144 to 1000 points is under 100 ms, once.
- **Mesh too coarse** (real design problem): 12 x 12 misses a push smaller than a cell, and repeated pushes make facets. Needed: after moving, compare midpoints with the true `fwd` (like `BEND`) and subdivide 2x up to a cap (about 48 x 48, 20 KB). New node = `fwd` of the interpolated old position.
- `artRead` (strict): optional mesh with length and size checks. No new save version beyond A's v5 (an A-only page would refuse such a file).

## 2. Drawing and exports
- **WebGL for the bake**: `glBend` is tied to ready-picture arguments, so copy its shader and plumbing (about 40 lines) into `bakeMesh`. No seams. 2D fallback: per-triangle clip, as `bentPicture`. Timed in a scratch page (software Chromium, 1024 px photo, with readback): **12 x 12 about 25 ms, 24 x 24 about 42 ms, 48 x 48 about 85 ms**, once per change, never per frame. WebGL exists headless, so tests can force `glb=false` for the fallback.
- **During a push drag**, `bentPicture` already bends the ready picture's pixels, photo included: nothing new, slightly soft. The mesh moves and bakes on release.
- PNG/JPEG: free. **SVG**: an `<image>` cannot bend, but the baked bitmap is in lattice space, so `svgRec` writes one `<image transform="matrix(X)">` with the baked bitmap (WebP, 100 to 400 KB) in `<defs>`, `<use>`d per copy. No clipped-piece mesh. Print kit/3D: left out, as A.
- Bitmap side capped at 2048.

## 3. Speed risks
Drag p95 unaffected. Risk is at release: bake (3 to 10 ms WebGL, 25 to 85 ms 2D) plus redrawing every tile kind's ready picture the photo touches, and the `workJob` slow path when strokes are heavy. Memory 4 to 16 MB per bitmap: LRU of about 6. Add bench rows `photo push release`, `photo paint`.

## 4. Edge cases
Mirrors, copies, photo crossing tile edges: free (mesh is global in lattice coordinates, `fwd` is shared). Two tiles: needs a check only. Hard squeezes fold triangles; WebGL overpaints, acceptable. Grow/Carve: leave the photo, as A. Undo: free (shared `g`). Save: +2 to 20 KB. Aperiodic editor: out.

## 5. Steps
1. Mesh recipe, `artRead`, save, `moveParts`, boxes, Select: S to M.
2. `bakeMesh`, cache, `drawRec`, `svgRec`: M.
3. Adaptive subdivision: S to M.
4. Checks (each grid, mirror, two tiles, smoothing, undo, save, SVG, no-WebGL, bench): M.

**Riskiest:** step 3 and the look. A push that suits lines can leave a photo faceted or folded; only looking settles it.

## B-lite
A fixed 12 x 12 mesh baked on release (no subdivision) is about 60 % of the work for most of the fun, but loses small pushes and degrades under repeated pushes. Resampling only the bitmap on release without a mesh loses the bend on smoothing, undo and save. Recommend the full mesh with a 24 x 24 cap first; raise it only if it looks faceted.
