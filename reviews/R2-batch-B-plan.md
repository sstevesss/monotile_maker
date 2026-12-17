# R2 batch B plan (classrooms: computers without a graphics card)

Written 2026-12-17 by the planner (Opus) for the builder (Sonnet). Items from `reviews/R2-speed-review.md`: 4, 8, 12, 21.
Rule for every item: **the picture on screen must not change** (same pixels when settled), all fingerprints unchanged, no
re-recording of any golden file. If an item cannot be done without a visible change, stop and say so instead.

## Baseline (old page, `python tests/bench_real.py soft`, this container, 2026-12-17)
Script time is small; the browser's own drawing is what is slow. Read the `gap` numbers (16.7 = smooth).
- p1 busy 3 layer point (brush): gap 33/33 (every frame late). p6 busy 3 layer point (brush): gap 50/67. p6 busy 1 layer point (curves): 33/33.
- p6 busy 3 layer pan 17/33 (90 late), wheel zoom 17/67. p6 busy 3 layer brush 17/50.
- p6 busy 1 layer push 17/50, p6 busy 3 layer push 17/83, p4g push 17/33.
- penrose zoom 6 pan 17/67, spectre zoom 6 pan 17/50, penrose zoom 6 brush 17/133.
Full old output: keep `/tmp/bench_soft_old.txt`; the old page is `/tmp/old_index.html`.

## Item 4: pointing without moving anything redraws the whole scene (07 `draw`)
Keep the finished scene; on a frame where only the pointer moved, copy it back and draw only the overlays.
- In 07: keep a scene canvas (`sceneCv`) and a key. Split the queue: `redraw()` (as now) marks the next frame "full";
  a new `redrawHover()` queues a frame without marking it. In the rAF callback: `const full=fullWanted;fullWanted=false;draw(!full)`.
- `draw(hoverOnly)`: everything up to and including `render(...)` is "the scene". If `hoverOnly` and the scene cache is valid and its
  key equals the current key: `ctx` gets the cached canvas with `drawImage` (identity transform, `globalCompositeOperation` source-over,
  alpha 1) instead of `render`. Otherwise `render` as now, and if `hoverOnly`, copy the canvas into the cache and mark it valid.
  Any non-hover draw (including direct `draw()` calls elsewhere, which pass nothing) marks the cache invalid. So the copy costs
  something only on the first pointing frame after a change, never while painting or pushing.
- The key (belt and braces, in case some state changes without a redraw): canvas size and dpr, the six numbers of `screen()`,
  `shapes()` identity, `S` identity, `S.art`, `S.layers`, `S.old`, `S.paint` identity (and its stamps if cheap), `artVer`, the theme
  (`MONO` identity / `COLS`), `nightOn()`, `guides`, `$('lines').checked`, `$('morph').checked`, `single`, `S.count`, `hideLabels`,
  and "no art job running" (`artJobs.size===0`) and `!drag`. Never use the cache while `drag` is set or a job runs.
- The AB labels drawn right after `render` belong to the scene too (cheap; simplest is to keep them after the cache step).
- Use `redrawHover()` only in `cv.onpointermove`'s final `redraw()` when `!drag` (and not lasso, pinch, pan, size, curve-drag:
  those return early with their own `redraw()`), and in `cv.onpointerleave`. Check `curveHover`: if it changes anything `render`
  draws, it must call `redraw()` itself (the full one wins for that frame).
- Then look at other hover-only paths that redraw the scene on every move (Curves pointing, gradient handles, select cursor)
  and use the same thing where safe.
- Prove it: a check (new `# ----- title` part in tests/check.py) that, for p1, p6 and p6m with a painting on 3 layers, after
  pointing frames the canvas pixels equal a forced full draw (`getImageData` comparison, exact), and that a change made
  without moving the pointer (setting a layer hidden, then `redraw()`) shows at once.

## Item 21: start-up draws things nobody has seen yet
The colour picker canvas (`#spectrum`, `#shade`), the brush library tiles (24 ready brushes, `galTile`/`syncBrushRow`/`READY`),
and gradient pictures are drawn at start-up. Draw each when first opened instead. Measure start-up before and after
(`bench_real.py` "start-up" rows; also `performance.now()` around the script). Keep `READY` itself built at start (other code reads
it); only the pictures should wait. Careful: code that runs during start-up calls these (CLAUDE.md: "function declarations
and `var`" in 17b/17d/17e); keep them as function declarations.

## Item 8: several layers are slow without a graphics card (07 `render`, `repeatArt`)
Two parts, do (a) first, measure, then decide on (b).
(a) Each shown layer fills the whole screen with its own pattern every frame. When a frame is not changing a layer's repeat
picture, layers whose picture did not change can be laid on from one combined picture:
- In `render` with `viaRep`: when there are 2 or more shown layers and **every** shown layer has the normal blend
  (`compOf(blend)==='source-over'`), make one combined repeat canvas (same size as the layers' `rep.cv`, which are all the same
  `pw x ph`) by drawing each layer's `rep.cv` onto it with the layer's `globalAlpha`, bottom to top, and fill the screen once from
  it with the same pattern transform. Remake it only when any layer's rep changed (keep a key of each rep's `ver`/`bend`/size).
  Source-over is associative, but check the result against the old page **pixel by pixel** (compare `getImageData` of old and new
  pages, same design, several opacities); allow at most 1 level of rounding per channel, and only if the difference cannot be seen.
  If it differs more, drop (a).
- While a stroke is being drawn on one layer, that layer's rep changes every frame; the combined picture would then be remade
  every frame: then split it into "below the live layer" and "above it" if that helps; measure.
(b) Only if (a) and item 4 leave painting with layers still slow: the repeat picture of the layer being painted is rebuilt whole
every frame (every copy clipped and drawn again). Rebuild only the area the new piece of stroke touched. This is bigger; plan it
with the planner before starting.

## Item 12: never-repeating tiles zoomed right out (27b `drawTiles`/`paintTiles`)
While panning, slide the finished picture and draw only the strip that came into view:
- In `drawTiles`, when only the pan moved since the last frame (same size, zoom, turn, same tiles/colours/doodles, nothing else
  changed: keep a key like item 4's) and the shift is a whole number of device pixels, copy the old canvas shifted (via a scratch
  canvas) and redraw only the uncovered strips with `paintTiles` clipped to them (only tiles whose box reaches the strip).
  The pixels must equal a full redraw (check it: integer shifts keep anti-aliasing the same; if they do not, say so).
- Make every other change force a full redraw. `drawOver()` still runs every frame.
- Zooming: leave as is unless the pan part is done and checked.

## Then
Measure with `bench_real.py soft` (old and new pages in turn, same container; numbers swing, so run each twice) and
`tests/bench.py`. Report the rows above, old vs new. Decide (planner) whether an automatic "slow computer" setting is still needed.

## Builder's working rules
- Branch `claude/project-thread-9b27do` (already checked out). Never push. Commit per item (`python build.py` first, commit
  `index.html` with `src/`), message in the repo's style.
- Tests: `export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`. `python tests/check.py word` runs parts by title. Full run takes about
  15 minutes here. Known failures on the unchanged page in this container (ignore): "the stamp and its painting are there after a
  reload", "your stamps have a row of their own in the library", and the three batch A "too big for the autosave" checks.
- Read CLAUDE.md first. Do not edit `index.html` by hand.

## Outcome (2026-12-17)
- Item 4 done (91fb138): pointing with brush or Curves is smooth without a graphics card (p6, 3 layers: frames 50/67 ms to 16.7/16.7).
- Item 21 done (7a405f6): the colour picker is drawn when opened. Brush tiles were already drawn only when shown; gradients are CSS.
- Item 12 done (793f024): panning never-repeating tiles zoomed out, real mouse in whole-pixel steps: about 90 late frames of 280 to none
  (spectre and penrose, zoom 6, two runs each). Only whole device pixels slide: a screen scaled by 125% or 150% gets no benefit.
  While moving, a few edge pixels may differ by a shade; 140 ms after the last move it is drawn in full (exact).
- Item 8(a) dropped: a combined picture of several layers differed by up to 8-21 colour levels on a quarter of the values.
- Full check.py: 603 passed.
