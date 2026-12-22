# Every pen point, and tiles without hairlines (plan, 2026-12-22)

Owner, 2026-12-22: "Do those two first" (before the strips). Finds 4 and 3 of `reviews/R4-wider-search.md`. Written by the planner (Opus), built by one
Sonnet builder, one job after the other. Lines are as of commit 439d1ae.

## Job 1: every pen point
**Why.** The browser hands over about one pointer position a frame and keeps the ones in between. `getCoalescedEvents()` returns them; `src/js` never asks.
Fast curves are drawn as straight pieces between too few points.

**Do**
- One helper (17, near `penInfo`): the events in a pointermove, oldest first: `e.getCoalescedEvents()` when it exists and is not empty, else `[e]`.
- `cv.onpointermove` (17:280): only when `drag.kind==='draw'` and the stroke is a freehand line (pencil, eraser, vine, pattern brush), call `paintMove` for each,
  with that event's own pressure (`penInfo`) and place (`pos`, `toGrid`). Everything else in the handler, `hover` and `redraw()` stay once per event.
- Not for: Speckle (it sprays per call: more calls would make it denser), shapes, lines, gradients, Select, stamps, push, grow, carve, curves.
- Rainbow ink: `rainbowHex()` runs per call. The colours must change along a stroke as fast as they do now, whatever the pointer's rate. Look how it steps
  first, then choose the simplest way.
- **Do not store points that add nothing.** Skip a middle point nearer than about 1.5 screen pixels to the last one kept, but always keep the frame's last
  point, so a move with one event gives exactly today's stroke. Pressure changes along the way must still show.
- The same in the never-repeating editor's doodles (27e, the `else` branch from `const W=`) and the brush window's freehand line and shape (17e `bwMove`).
- Steadiness: each point goes through `steadied` in turn. Hold to straighten must still fire.

**Prove it**
- Checks (`# ----- every pen point`): dispatch a `PointerEvent` built with `coalescedEvents`; a fast quarter circle of radius 150 px in 4 moves with 8 points each stays
  within about 1 px of the circle, against several px today; one event per move gives the same recipe as before; Speckle's dot count and rainbow's
  colour rate do not change with the rate; pressure per point; no `getCoalescedEvents` at all still works. Golden paint files pass untouched.
- Numbers: points stored, saved size and p95 frame time for a long scribble at 60, 240 and 1000 points a second, before and after. Target p95 under 16 ms; the
  saved size of a normal stroke at 240 should stay under about twice today's. If not, say so and propose the thinning.
- Honest limit to report: a pointer that only sends 60 a second gains nothing.

## Job 2: tiles without hairlines
**Why.** Two neighbours each half cover a dot on their shared edge, so some background shows through. `07-drawing.js` 114-115 hides it with a 0.8 px line round every tile in its own
colour, which fattens the tile drawn last. Strokes already do it properly: neighbours are added (`lighter`), so the halves make a whole.

**Try first, before changing the app** (a small script in your scratchpad, one page, old and new `render` side by side):
- `render` starts by clearing its canvas, so the fills can go straight on it with `globalCompositeOperation='lighter'` and **no extra layer**; then back to `source-over` for all else.
  Check each context really starts empty and see-through (look for `alpha:false`).
- The Old painting (`oldDeco`, 118) is drawn in the same loop, over fills: move it to a second pass after all fills, in the same tile order.
- One joined path per colour may be quicker still. Try it only if the plain way is slower than today.
- Measure, zoomed in: along shared edges, the largest difference from the mix of the two tile colours, and the lowest opacity, for old, new, and new without any fix. Straight, slanted, smoothed and
  curved edges; square, triangle, both fine grids, exact shapes, a strip, two tiles; at zooms small to large, with and without the graphics card, and at 1x, 1.5x and 2x screens.
  Overlaps would show as bright lines: look for them. Where three or more tiles meet, look closely.

**If it is clean and no slower, build it**
- `render` for every caller (screen, One tile, exports, thumbnails, Look, Take apart, the curved views' atlas). `blank` (colouring page) and `dark` (Look) must look right too.
- Metamorphosis (`morph`) bends each copy itself: if neighbours do not share exactly the same edge there, keep the old line for `morph` only, tagged `WORKAROUND:` as CLAUDE.md asks, and say so.
- The never-repeating editor (27b `paintTiles`, "a hairline in the fill colour hides the seams"): the same idea with the background laid **under** the tiles afterwards (`destination-over`). It redraws parts
  through a clip and slides old pictures, so check those edges. If it is slower or not clean, leave it as it is and report.
- Remove the old line and its comment in the same commit. SVG files keep theirs: other programs draw them. Leave the moving mesh triangles and the grown fill (08b) alone.

**If it is not clean or is slower:** change nothing, and report the numbers and pictures. That is a good answer too.

**Prove it**
- Checks (`# ----- no hairlines between tiles`): on a few kinds, no dot along a shared edge is see-through or off the mix of its two colours by more than a small amount; a tile is not fattened
  (the edge sits where the outline says); nothing brighter than both neighbours.
- Existing pixel checks may shift by a shade at edges. **Re-record nothing.** List every check that fails, with how far it is off and whether the change is the intended one, and stop there for the planner to decide.
- Speed: push drag, pan and a full redraw on a busy tile, old and new alternating in one browser, medians and p95, with `bench_real.py` in `gpu` and `soft`.

## Sources and credit
- MDN, "PointerEvent: getCoalescedEvents()", https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/getCoalescedEvents (a browser feature; no code used).
- Skia developers, "Adjacent polygons don't line up well if antialiased", https://groups.google.com/g/skia-discuss/c/NlKpD2X_5uc (an idea the app already used for strokes; no code used).
Name each in a short comment by the code and in CODE-NOTES. These are ordinary browser and drawing techniques, not research a visitor would look up, so no entry in the Further reading window.

## Working
Commits: job 1, then job 2 (or its report), local only. Notes: one section in `CODE-NOTES.md`; for job 2 also strike the first item of "Known so far" under R5 in `ROADMAP.md` as far as it is truly fixed.
