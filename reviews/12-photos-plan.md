# Phase 12: a photo or texture inside a tile (plan, Opus, 2026-12-19)

Owner's brief (ROADMAP, BIGGER FEATURES): "Photo or texture inside a tile." Owner, 2026-12-19: "get started on whatever makes sense".
Not built until the owner has said which version (below).

## What it is, from the owner's side
Drop a photo (or pick one with a button) and it fills the tile: every copy shows the same photo, turned and flipped with its copy,
cut to the tile's outline, so a face or a pet becomes an Escher-style tessellation. You can move, turn and size it like any object
(Select), paint over it, hide it, delete it. A "texture" is the same thing with a seamless picture (wood, fabric, marble).

## How it fits the code (the core model stays true)
- A photo is a new paint recipe kind in `S.art`: `photo{o,F,id,op?}` (origin and frame in lattice coordinates, like `stamp{o,F,...}`;
  `id` names the picture). So copies, mirrors, layers, hiding (`hd`, `layerArt`), the object list (08j), Select (08e), copy/paste
  (08h), undo and the ready pictures (`artPicture`, `repeatArt`) all work as for any stroke. `drawRec` draws it with drawImage under
  the record's transform; `svgRec` writes an `<image>` (keep them in step, CLAUDE.md).
- The picture itself lives once per design in `S.pics = {id: dataURL}` (id = short hash of the bytes), never inside the recipe, so
  undo, copies and pasting share it. On import it is shrunk (long side 1024 px, WebP 0.85: about 100-250 KB) and decoded once into an
  `ImageBitmap` cache. Unused pictures are dropped on save.
- Saving: `design.pics` next to `design.art`. `artRead` is strict, so an older page cannot open a file with a photo: that needs
  format v5 (sample of v4 in `tests/saves/`, `upgradeSave` unchanged for old files) or a check that older pages say "made by a newer
  version". Builder decides with Opus after reading `upgradeSave`/`artRead`. My designs is IndexedDB, so size is fine.
- Share links: too big for a link; the link leaves photos out and says so in the Share window. Exports: PNG/JPEG yes, SVG with the
  picture inside, print kit and 3D leave photos out (a note says so).
- Push and the other shape changes: version A moves and scales the photo like a stamp (`stamps only scale`, `affineRecipe` `simOf`).
  Version B bends it with the tile (see below).

## Versions for the owner to choose
- **A. Photo as a stamp (M):** import, "Fill the tile" (covers the tile's box, centred), move/turn/size with Select, opacity, in the
  object list, saved, exported. Pushing moves it along but does not bend it.
- **B. A then bending (L):** the photo carries a mesh of points (about 12 x 12) in lattice coordinates that `moveArt` moves like a
  line's points, drawn as triangles (WebGL where there is one: `glBend` already bends pictures while dragging; 2D otherwise, slower).
  Then a photo stretches with every push like paint on rubber, which is the fun of it. Speed must be measured (drag p95 under 16 ms).
- Textures need nothing extra; a "Repeat inside the tile" switch (the picture tiled within the tile) could come later.

## Steps (A first, then B if chosen)
1. Recipe, storage, drawing, saving (format decision), Select/object list, "Add a photo" button (Paint page, Find anything, `COMMANDS`
   line, tooltip, drop a picture file on the page), "Fill the tile". Checks: a photo in every copy and mirror (pixels sampled),
   undo, save/reopen, SVG export has one `<image>`, share link leaves it out with the note, speed (bench rows with a photo).
2. (B) The bending mesh, `moveArt` and `artMorphed` for photos, drawing by triangles, speed rows for a push with a photo.

## Not covered
Real phones (picking a photo from the camera roll should work through the file picker, untested), HEIC photos from iPhones (the
browser may not read them; a message then), very large photos (shrunk on import).

## Owner's pick (2026-12-19)
"if the fine triangle grid is completely finished then start on version A while also determining how big a job B would be to implement".
The fine grid's four planned steps are done and live; its three loose ends were never asked for. So: build A now; a separate read-only
estimate of B goes in `reviews/12-photos-B-estimate.md`.

## Builder's brief for A (decisions by Opus)
- Format: a design WITHOUT photos saves exactly as today (v4, unchanged bytes; every saves/golden check stays as it is). A design WITH
  photos saves as `v:5` with `design.pics`; `upgradeSave` reads v5 too. Add a v5 sample to `tests/saves/` (with `expected.json`).
  Find out what the live v4 page does with a v5 file (old page: `git show HEAD:index.html`); if it fails badly, say so in the report.
- Recipe `photo{o,F,id,op?}` read strictly by `artRead`; `S.pics` as planned; shrink on import (long side 1024, WebP 0.85, JPEG if WebP
  writing is not supported); `createImageBitmap` cache keyed by id; drop unused pictures when saving.
- Where: an "Add a photo" button on the Paint page beside the stamps (an icon drawn in `mockups/icon-set.js`, house style), a `COMMANDS`
  line (no key unless one is free and sensible), Find anything, a tooltip in `TIPS`, dropping a picture file on the page (beside the
  SVG drop). "Fill the tile" = the photo covers the tile's bounding box, centred, in the current tile (two tiles: the tile under the pointer
  or tile A); after that it is a normal object: Select moves/turns/sizes it (no skew, like stamps), opacity, hide, delete, object list
  name "Photo".
- Pushing: like a stamp (moved and scaled, never bent). Grow/Carve leave it as strokes are left.
- Share link: photos left out, with one line in the Share window when the design has any. Print kit / 3D: left out, a note.
  Exports: PNG/JPEG drawn; SVG gets one `<image>` per photo record inside the clipped copy groups (data URL, stored once with `<defs>`/`<use>`
  if that is simple).
- Never-repeating editor: not in this step (say if it would be easy).
- Checks `# ----- photos`: import (a small generated PNG, no outside files), Fill the tile, the photo appears in every copy and mirror
  image (sample pixels in two copies and a mirror copy: same colours, mirrored where expected), Select move/turn/size, undo/redo,
  save/reopen (v5) and a design without photos saves v4 unchanged, the share link leaves it out and says so, SVG export has the image,
  hiding works, speed: bench rows `photo push` / `photo paint` (drag p95 under 16 ms; compare with no photo).
