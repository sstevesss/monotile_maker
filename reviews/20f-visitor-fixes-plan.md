# Fixes after the three visitors, first batch (2026-12-31; owner: "Start on both")
Findings: `20e-three-visitors.md`. Branch `visitor-fixes`. Batch: keep the old tile, and four confirmed faults. Nothing else.

## 1. Changing the repeat never loses a tile
Cause: `symChange` (17, line 426) puts a fresh tile on screen but the editor stays joined to the same My designs entry (`galleryCur[key]`, 30), so the next autosave writes the new tile over the old one.
- Before the change: `galleryFlush()`. If the tile leaving is the person's work (`mine.work`), take the editor off its entry with the existing means (`galleryForget(key,true)`, `galleryLost`, see 34 line 15 and `#reset`), so the new kind gets an entry of its own, made only once it is changed.
- Going back joins the old entry again, never a copy: `slots` carry what is needed (id, signature, `tileMeta`) for the way back through the Repeat list and for Get mine back. Undo and Redo across the change join the right entry too (`galleryRelink`). An entry the person deleted meanwhile is not brought back by joining.
- The same for one tile / two tiles (19), exact shapes, strips, and the Solid view's "Choose one that turns". Trying ten kinds without changing any adds nothing to My designs.
- Get mine back stays through the first five edits on the new kind (it went at the first), is still replaced or dropped as now otherwise, and works after those edits; what was made on the new kind stays in My designs.
- Words: "New kind, fresh shape. Yours is kept in My designs." (only if that is so: not when keeping failed). While the Repeat list is open the note must be seen: it is now covered by the panel (1366x768, 1280x800, 390x844).
- No new questions or boxes.
## 2. Never-repeating: sides cross at corners
Repeat: 390x844 touch, Repeat, Never repeating (Spectre), close, drag (215,470) (250,440) (270,400), zoom in at (195,420): an X of four colours near (150,665). Also after Random edge.
Look for the cause first. If every tile's drawn outline is simple and neighbours share the same sides, nothing can cross. So `fits`/`crosses` (27a, about 145 to 165) must be passing an outline that is not simple, or checking a coarser or different line from the one drawn (points against smoothed curve), or something is applied after the check. Fix that cause for push, dragging dots, Random edge, smooth, undo and opening a file. A saved design that already crosses must still open, unchanged. Dragging must stay quick (measure before and after).
## 3. Saved pictures: outlines as on screen
The eye button (`guides`) hides outlines on screen, but pictures follow only `$('lines')`. One helper for "are outlines shown" used by the screen and by everything saved or printed as a picture of the pattern: 18 (not the colouring page, always outlined), 07b, 07c, 32c, 32d, 32g, 32h, 32i if it applies, tile picture and SVG if they draw outlines, and the Never repeating editor if it differs there. Previews agree with files. Thumbnails in My designs stay as they are. Other guides (dots, labels, highlights) never go into files, as now. CLAUDE.md's rule is reworded with this: "`single` only changes `draw()`; `guides` does too, except that hidden outlines stay out of saved pictures".
## 4. Eight characters: no blank boxes
Where a character cannot be made (`chSt.kids[name].none`, 14b), say so in the box itself, in a few words that fit (such as "No room on this tile"), readable on a phone; the longer reason stays where it is. While a box is still being worked out it should look like that, not like a failure.
## 5. Repeat list heading
"With mirrors" (28d line 230) holds kinds with no mirror line. Heading and chip: "With flips", note: "blue ones are flipped over; an edge on a mirror line stays straight". Search for "mirrors" must still find what it finds now. Look for the same loose word on cards and tooltips and fix only what is untrue.
## Left alone (for the owner)
Staircase edges, the first screen, translation/rotation/reflection, pausing the show, taps that close a panel and also paint, the link's length.
