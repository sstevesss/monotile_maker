# Clean edges after a push (2026-12-31)
Owner: "Start on the edges" (offer: find out why Smooth step says the edge is already smooth, then make pushed edges come out clean). All three visitors (`20e`) disliked the staircase.
Branch `clean-edges`, from `main` 0afded7. Rests on no published idea: nothing new to credit.

## Found
- A tile is cells, and its outline is drawn from them (`outline(s,smooth)`, 06). The slider Smooth (Edges and rules) evens the drawn line `smooth` times; corners where three or more tiles meet stay put and neighbours share the line, so nothing opens. **It starts at 0**, so every push shows its cells.
- The same six pushes at 0, 6, 14 and 24: scratchpad `edges/cmp.png`. At 6 the steps are gone and the shape is the same; more adds little. "?" already draws with at least 8 (42).
- Smooth step (11) changes cells, not the drawing, so it cannot remove the staircase; its words "as smooth as a step can make it" are true and useless.

## Build
1. **New tiles start at Smooth 8** (one named constant, also what 42 uses). Look at N = 16, 32, 64 and every kind; if 8 is too much at 16 or too little at 64, scale it, and say so. A tile with straight sides must still look exactly straight.
2. **Nobody's design changes by itself.** Saved files, autosaves, My designs, shared links (packed ones too: does a missing value mean 0?), starters and holiday designs keep the Smooth they were made with, including 0. A missing value in anything old means 0, not the new start.
3. **A new plain tile gets the new start** whoever makes it: first visit, New, Plain tile, Reset to a plain tile, and a returning person whose slider stood at 0. A change of repeat keeps the slider as it is, except when the new kind starts from a fresh plain tile and the design left behind was at the old 0 without anyone choosing it: then 8. If that cannot be told apart simply, leave the slider alone and say so. Undo brings the old value back with the tile.
4. **Smooth step does what people press it for.** When the drawn line still shows its steps (Smooth under the start value), the press also turns Smooth up to it, in the same Undo step. When neither can do more: "This is as smooth as it gets." (Strips and pairs keep their own refusals.)
5. **Speed.** Smoothing runs in every frame of a push. Measure drags before and after (`tests/bench_real.py`, `tests/bench.py`); the target is p95 under 16 ms and no more than 5% slower than now. If it costs more, make the loop in `outline` cheap (flat arrays, no new pairs per step) with the same numbers out.
6. **What else follows the line:** paint edges, fills, hit tests, tile areas, cut-out tiles, 3D print, SVG, Curves tracing (`cellShapes`), Take apart, push arrows. They read `shapes()` already; look at each once at 8 and say what you saw.

## Checks
- Fingerprints (`tests/golden_*.json`) and `tests/saves/` must not change: they record results at 0. The harness sets 0 for them in one place; new checks run at the real start.
- New part "clean edges": a new tile starts at 8; a pushed edge has no right-angle steps (measure the turning along it); no gaps or overlaps on every kind after three pushes at 8 (the coverage check); plain tiles exactly straight; an old file, an old autosave, an old packed link and a file with no Smooth value look identical to before (compare pictures with `main`); Smooth step raises it, one Undo back; New after an old design.

## Must not change
Cells, layouts, saved data shape, old designs' look, the never-repeating editor, exact shapes, the eight characters, surprises (they set 14).

## Finished
Built; parts run: clean edges, smooth, curves, my designs, share link, project files, first screen, visitor fixes, tour, cut-out, svg, export, strips, two tiles, phone, tooltip. Pictures: the six pushes of `edges/push.py` before and after, N = 16/32/64, the drag itself halfway. CODE-NOTES. Not committed.
