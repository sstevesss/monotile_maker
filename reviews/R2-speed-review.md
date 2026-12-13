# R2: whole-app speed review (2026-12-13)

Step 1 and 3 of the plan in ROADMAP.md: measured, traced and ranked. **Nothing in the app was changed.**

## How it was measured
- `tests/bench.py` (script time), plus a new `tests/bench_real.py`: real mouse drags in a 1600 x 1000 window, timing the gap
  between drawn frames (16.7 ms = perfectly smooth), and one-off actions (start-up, Detail, saving, exports, menus).
- Three stand-ins: with a graphics card; without any (software drawing); phone-sized (390 x 844, 3x) with the processor slowed 4 times.
- Seven helpers (Sonnet): a code reviewer, a grumpy veteran (simpler code), a scribbler, a phone user, a classroom-laptop specialist, a maker (exports and saving), and a
  sceptic who tried to disprove the rest. Claims below are marked with who confirmed them.
- **No real phone, tablet, Chromebook, old laptop or Mac was used.** A try on a real school machine is still needed.
- Worth knowing: `bench.py` runs without the graphics card, so its painted-push times (17-23 ms) look worse than a normal computer
  (steady 60 frames a second, 3-9 ms of script). Its "painted push" rows also use the Old painting, which new designs never have.

## In short
- Normal computer: everything that moves stays at 60 frames a second, except long Vine strokes on kaleidoscopes. What is left is freezes on single actions.
- School laptop with a working graphics chip (stand-in): usable throughout.
- No graphics chip at all (stand-in): sluggish; even pointing drops to 12-20 frames a second.
- Memory: no leak in 28 mixed rounds. Undo can grow large on one path (item 5).

## The list, ranked

| # | What a person notices | Measured | Cause | Fix | Effort | Looks change? |
|---|---|---|---|---|---|---|
| 1 | A huge painting comes back as an older one after a reload, with no warning | past about 5 million characters, about 6,500 strokes on p6; the full painting is in My designs | `autosave` (16) and `keep` (27c, by reading) swallow the "storage full" error | on reload use the My designs copy when it is newer; say so when the autosave does not fit | S | no |
| 2 | Open a file, change one thing within about 2 seconds, then press New: it says "kept in My designs" but it is not | every time when that quick; a first change made later is kept; Undo brings it back, a reload after New does not | `galleryFlush` takes the first edited version as its starting point (`galleryBase`) | one line at the top of `galleryAuto` takes it at once (the veteran's; tried in a copy: the change is kept, opening alone still adds nothing) | S | no |
| 3 | Changing Detail freezes the page | 0.5 s (p1) to 12-13 s (p4g, p6m); 38 s slowed 4x; painted or not | the grid is set up again for every cell (`load(old)` inside the loop, 17, `$('detail').onchange`) | move one line out of the loop: 11.6 s became 0.015 s, same tiles in 7 cases | S | no |
| 4 | Without a graphics chip, even pointing is jerky | 50-100 ms a frame with paint on; 17 ms with the fix, same picture in 18 states | every mouse move redraws the whole scene (17 to 07 `draw`) | keep the finished scene, redraw only the cursor | S-M | no |
| 5 | A long session of pushing a busy painting eats memory | 1,000 strokes on p6: 13 MB to 302 MB after 60 pushes, about 5 MB each | each Undo step keeps its own moved strokes; 150 steps, no size limit (04) | drop the oldest steps past a size limit | S | no (fewer Undo steps on huge paintings) |
| 6 | A pause when letting go of a push over a busy painting | p6, short push: 0.12 s at 100 strokes, 0.2 at 300, 0.4 at 1,000; long drags 0.5-1.4 s at 300; 1.8 s slowed 4x | `reachAll` in `moveArt` (08b), 50-65%: looks up which copies each stroke touches | cheaper look-up | M | no |
| 7 | Vine stutters on kaleidoscopes | p6m: 50 ms a frame at 300 px, 83 at 600, 200+ at 1,200 | the whole vine is rebuilt for every mirrored copy every frame (`vineParts`, `magicDraw`) | build it once and reuse it; while drawing, add only the new part | M | no when done |
| 8 | Without a graphics chip, painting and several layers are slow | 200 strokes on 3 layers: 33-67 ms a frame for pointing, panning and painting | each layer fills the whole screen every frame; a stroke remakes the whole repeat picture (07 `repeatArt`) | one picture for layers that are not changing; redraw only the touched area | M-L | no |
| 9 | Saving an A4 picture without a graphics chip | 2.5 s at 200 strokes (sceptic); 13 s at 1,000 (maker only) | 60% is the Neon glow, about 30 ms a stroke (`glowPass`) | smaller glow canvas; show progress | M | must be checked |
| 10 | Fill slows down on busy paintings | p6m 0.4 s at 270 strokes, about 2 s at 1,700 | every click redraws all paint to find the edges (`fillAt`) | use the ready picture, or only what is near | M | must be checked |
| 11 | Picture memory near the iPhone limit at moments | 40-58 MB normally, 332 MB at its peak (limit about 384 MB) | used canvases wait to be cleared away | shrink them to nothing when done | S | no |
| 12 | Never-repeating tiles zoomed right out, without a graphics chip | 50-133 ms a frame | every tile and outline drawn again on each move (27b) | slide the finished picture while moving | M | no |
| 13 | Dragging 50 selected strokes on a slow computer | p6: 17-20 ms of script normally, 122 ms slowed 4x | the strokes are put back into the list each frame (08e) | move one picture of them | M | no |
| 14 | SVG files of busy kaleidoscopes are enormous | p6m, 3,000 strokes: 109 MB | strokes are written once per copy | write each once and reuse it | M | no |

## Simpler code (the grumpy veteran)
His verdict: "dense but honest code"; the real duplication is small helpers, and the worst smell is state kept in step by hand.
- **Batch E, tidying (S, low risk, about 30 lines fewer, no difference to notice):** one `rgbOf`/`mix` for the hex colour maths written 7
  times (200,000 random colours identical); one point-in-polygon for three of four copies (400,000 cases identical; Curves keeps its own fast
  one); one `svReg` for the SVG filter box written twice; one `keepSwitch` for eight remembered switches; two unused icons (`i-smooth`,
  `i-move`); `typeof` guards that are always true, each checked against start-up order first.
- **Simpler fixes for the list:** item 2 above; item 5: count the distinct strokes held by Undo, beside the count of old paintings that is
  already in `remember`; item 3: one copy of the design fewer as well. Item 7: first try skipping leaves outside the canvas (not enough
  alone when the whole vine is in view).
- **Left alone:** rewriting the pop-up opening (gain too small).
- **Looks overcomplicated, has a reason, do not "simplify":** `reach` and `reachAll` (fallback and fast path); the gallery's `galleryLost` and
  `lost.bare` (each closes an Undo/Redo hole); `drawRec`/`svgRec` twins; number keys (`tileKey`, `pairKey`); hidden selects behind the cards.

## Claims that did not hold up
- "One big eraser sweep freezes 1.6 s": never happened again (33 ms at most).
- "Autosave stalls the page": not at real sizes (1-7 ms up to 1,000 strokes). It does pack the design several times; tidy up only.
- "Letting go of a push always takes 0.8 s at 300 strokes": only for long drags.
- Phone freezes of about 2 s at the first push on p6: match item 6 slowed 4 times (1.8 s); not traced separately.

## Already good, leave alone
Pencil, Neon, pattern brushes and Speckle over 2,700 strokes; Undo and Redo; zoom and pan with a graphics chip; start-up (0.06 s, 0.15 s with
a painting; 0.3-0.8 s slowed 4x); opening 3,000-stroke files (0.2-0.8 s); 100 saved designs; menus and the Repeat library.

## Proposed batches (one commit each, old and new timed side by side, fingerprints unchanged)
- **A, safety and the big freeze:** 1, 2, 3, 5, 11.
- **B, classrooms:** 4, 8, 12. Then decide, with numbers, whether an automatic "slow computer" setting is still needed.
- **C, busy paintings:** 6, 7, 10, 13.
- **D, saving:** 9, 14.
- **E, tidying:** the veteran's list above, on its own, so a slip is easy to find.
