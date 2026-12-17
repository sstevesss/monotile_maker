# R2 batch C plan (busy paintings)

Written 2026-12-17 by the planner (Opus) for the builder (Sonnet). Items from `reviews/R2-speed-review.md`: 6, 7, 10, 13, 18.
Same rules as batch B: settled pictures unchanged, every fingerprint (`tests/golden_*.json`) still matches with no re-recording,
one commit per item, a proving check for each (new `# ----- title` part), measure old vs new side by side.
Old page: `/tmp/old_index.html` is the page before batch B; for this batch make `/tmp/before_C.html` from the commit before you start.

Do them in this order, measuring before changing anything (use `performance.now()` around the suspect functions in a scratch copy
of the page, not in committed code). If a measurement shows the cause in the review is wrong, say so and fix what is really slow.

## Item 6: letting go of a push over a busy painting (08b `moveArt`, `reachAll`)
Measured: p6, short push, 0.12 s at 100 strokes, 0.4 s at 1,000; long drags 0.5-1.4 s at 300. `reachAll` was 50-65%: it looks up
which copies each stroke touches. Ideas, in order: (1) cache per stroke recipe what `reachAll` returns when the recipe did not move
(most strokes do not move on a short push; `fwd.reaches` already skips some); (2) a cheaper look-up of copies: owners per lattice
unit are remembered for the call; check that the lookup uses a typed array / numeric keys rather than strings or per-point arrays.
CLAUDE.md warns: `reach` and `reachAll` look overcomplicated but both are needed (fallback and fast path): do not merge them.
Bench: `bench_real.py soft` row "p6 busy 1 layer push | let go, ms till drawn" (old 475) and `bench.py` push rows; also time a
1,000-stroke p6 push let-go (`__busy`-style setup as in `tests/bench.py` `stress` rows).

## Item 7: Vine stutters on kaleidoscopes (`vineParts`, `magicDraw`, `magicOps`, 08b)
p6m: 50 ms a frame at 300 px of stroke, 83 at 600, 200+ at 1,200. The whole vine is rebuilt for every mirrored copy every frame.
The vine's parts are built in the drawn space (`vineParts(g,X)`, sides flipped when det(X)<0). Build them once per recipe in the
recipe's own space and map them per copy, or cache per (recipe, sign of det X) and transform. While drawing (`liveUpdate` redraws a
magic stroke whole: `partOf` returns it whole), keep the parts already built and only add the new end, if leaves depend only on
the path so far (check `rand32(sd)` order: if leaf k depends only on points up to k, the early parts can be kept).
The vine must look exactly the same: compare canvas pixels of a finished vine on p6m old vs new, and the paint fingerprints.
Also first try the review's cheap idea: skip leaves outside the canvas (`patCull` already does this for pattern brushes).

## Item 10: fill slows down on busy paintings (`fillAt`, 08b)
p6m 0.4 s at 270 strokes, about 2 s at 1,700. Every click redraws all paint to find the edges. Use the ready picture (`artPicture`)
where it is at a fine enough scale, or draw only strokes whose boxes reach the area near the click (grow the area if the flood
reaches its border). The resulting `fill{loops}` recipe must be the same as before for the same click (compare recipes as parsed
objects, several clicks, p1, p6, p6m, with and without layers). If using the ready picture changes the result, use the "only what
is near" way instead.

## Item 13: dragging 50 selected strokes (08e)
p6m: work 10/23 ms, gaps 33/150 without a graphics card; p4g 14/39. A selection above `SEL_LIVE` is put back into the list each
frame (patchUp). Idea from the review: move one picture of the selected strokes while dragging (a canvas of them drawn once, laid
on moved each frame), and put them back in the list only on letting go. The look while dragging may differ slightly if it is
honest (a moved picture of the same strokes); the settled result must be identical to now. Check `SEL_LIVE` and what is drawn when.

## Item 18: never-repeating repeated work (27c `rebuild`/`restore`, 27a `fits`)
Undo bends every doodle again; each step of dragging an edge works out straight outlines nobody reads and refreshes the panel.
Fix: reuse equal shapes and strokes in `rebuild`/`restore`; `outlines(d,1)` in `fits`; no `panel()` while a dot moves (call it on
letting go). Prove outlines and bent points are equal (Spectre, Kite, Ammann, bee).

## Then
Report old vs new for each item with numbers, and the full check.py result.

## Outcome (2026-12-17)
- Item 6 (7ab6b18): the cause was the push's own inverse more than `reachAll` (about 30%). Copies numbered once, a typed list, no
  `Math.hypot` in `field`: p6, 200 strokes, short push let-go 225 to 167 ms. 1,000 strokes: about 340 ms either way (most skipped already).
- Item 7 (e49f4f1): a Vine being drawn adds only its new stem and leaves: p6m frame 130 to 11 ms at 300 px, 235 to 11 at 600.
- Item 10 (59d53d7): Fill looks in a window round the click first: p6m, 1,600 strokes, 0.83 to 0.64 s. Same recipes (5 setups x 12 clicks).
- Item 13 (7daaa47): one moved picture cannot stand in (each copy moves its own way); copies kept per drag instead: work per move on p6m
  23 to 9 ms. The pattern fill (about 20 ms without a graphics card) is now the larger part.
- Item 18 (880314b): Undo with 24 doodles 76 to 46 ms, none bent again; a dragged dot no longer refreshes the panel each step.
- Full check.py: 628 passed (one part passed on its automatic second try).
