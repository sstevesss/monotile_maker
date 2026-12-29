# Phase 20b, step 1: the edge explains itself, and no tile lost without a word (plan, 2026-12-24)

From the panel (`reviews/20-panel/`): all five put these two first. Nothing here interrupts drawing: marks under the drag, one line in the
usual message place (`say`, 07), never a pop-up. No new sources are used.

## A. Where a push comes out (11b, 07, 17)
1. **Two small arrows during Push, Grow, Carve**: one at the finger along the drag, one where it comes out on the SAME tile. Exact, not guessed: at the
   press, `sideAt` gives {side, t}; the partner map in the plane is g = t o inv(side.nb.t) o inv(t) (check it against `drawMatches`, which draws the partner side with
   comp(t,inv(side.nb.t))). Second arrow = g applied to the first one's ends, so a turn turns it and a flip flips it. Worked out ONCE at the press; no tracing per frame. With two tiles,
   where the neighbour is the other shape, no second arrow (the other shape simply gives way). A strip's free edge: none. Use `PT` so Curved views are right.
   Length follows the drag up to a cap; same yellow and dark edge as the hover marks; gone on release. Grow and Carve: a dot at both places in place of an arrow.
   For a side that is its own partner (half turn in its middle) both arrows are on that side: right, and the point of it.
2. **One line, the first time** a push on that kind really changes the tile (once per kind and visit, after release, not during the tour; the arrows themselves do show in the tour):
   "Add here, and the same amount comes off there. Your tile stays the same size." Two tiles: "What one shape gains, the other gives up."
   Strips' free edges: nothing.
3. **When nothing moved**: on release of a Push of 8 px or more with S.h and S.s as at the start, say why, every time, only what is certain:
   - on a mirror side (`mirrorRuns`): "This side is on a mirror, so it stays straight."
     and, if the tile has a side that can move, add "Try another side." and light the movable sides for about 1.5 s.
   - pressed within the brush of a turning point (`symmetryMarks(s).turns`): "This is a turning point. It stays put; push beside it."
   - else "Nothing moved. Push from an edge, or a bit further."
   Locked and fixed kinds keep `lockText`; the smallest-size and strip messages keep theirs and win. Curves already speak for themselves.
4. A switch in Preferences by the mirror marks: "Show where a push comes out" (on), with a tooltip. Off = no arrows; the "nothing moved" lines stay.

## B. No tile lost without a word (17 `symChange`, 04)
The old tile IS kept (`slots`), for this visit only; the page says nothing when the new one is fresh.
1. After a change to a fresh tile, when the one before was not a plain untouched tile (`untouched()`): "New kind, fresh shape. Yours is safe." with a button **Get mine back**
   in the message (keyboard reachable, 44 px on phones, stays about 10 s, then goes; gone too once the new tile is changed). It goes back through `symChange`, so shape, paint, layers, angle and stretch all return.
   `say` takes text only: add a small helper beside it, do not put HTML in `say`. "Your earlier tile for this type is back." stays.
2. **Undo after a change of kind** must bring back the tile as it was: Sam got his back only after two Undos and on slanted tiles. Reproduce (Slides only, eyes, Sixth turns, Undo). Likely cause: `remember`
   keeps the tile, not the angle and stretch sliders `symChange` moves. Fix at the cause, Redo too, One tile / Two tiles too. Undo of ordinary steps must not move the sliders.
3. Preserve: the tour's own handling of kinds (41), galleries (`galleryFlush` rules), autosave.

## C. Faults the panel met: reproduce each first, fix only what is real
- Colouring page leaves out the drawing: by design (blank). Add a tick on that page, "Keep my drawing" (off), which draws the strokes on white tiles with no fills. If strokes cannot be parted from fills simply, stop and say so.
- "Cookie" in Eight characters stays blank for seconds (default tile pushed once, 1366x768).
- Tour step 2: the light sat on the design's name instead of Repeat until a tap (1920x1080, touch).
- Curved button needing two taps in tour step 3 (once; perhaps the script).
- "Suggest an idea" note comes up on Ball and Explore while someone is busy: say what triggers it; change nothing yet.

## Checks (new part "phase 20b")
Partner arrow equals the partner side for every kind in `GRIDS`' lists with one tile (the arrow's foot lies on the partner side within half a cell; loop over all kinds); area unchanged after pushes in the kinds the line is shown for;
each "nothing moved" line in a kind where it is true and never when something moved; Get mine back returns an equal saved design (parsed) with angle and stretch, for square to triangle and back, two tiles, fixed kinds; Undo and Redo likewise; the
switch; no words in the tour (the arrows show there); no marks in exports. Drag timing before and after (`tests/bench_real.py`): p95 under 16 ms and no slower than the swing.

## Later steps (phase 20)
- Step 2: a letter and "Moved how?" (pick a copy, answer slide, turn, mirror, flip-and-slide, watch it travel); dares: foretell the bump, find the backwards R (mirror kinds only), back into the box.
- Step 3: names (friendly plus plain on the top button, codes behind "maths names"); never repeats, with the ghost copy: "Slid anywhere else, bits match. The whole pattern never does. Mathematicians proved it."
- Step 4, for the teacher: paper cut-and-tape tile with a name line, one sheet of answers, a set-task link. Best after one real teacher has tried steps 1 to 3.
- Dropped: five copies round a corner (invites a false conclusion), checking or marking work, scores, carrying a push over to another kind (edges pair differently).
