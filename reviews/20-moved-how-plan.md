# Phase 20 step 2, first part: a letter on the tile and "Moved how?" (builder's plan, 2026-12-30)

Why and wording rules: `reviews/20-one-plan.md`. Read that, then `src/js/42-explain.js` (all), `src/js/11b2-push-arrows.js` (`drawArrow`), CODE-NOTES "Phase 20 step 1".

## What the person sees
The explainer card (`#explainCard`) gets one more face, kind `how`. On the wall every copy carries a big **R**; their own tile has a thick outline. They tap a copy; the card asks
"How did your tile get there?" with four buttons; their tile then travels to the copy. Nothing pops up by itself; nothing of the design changes.

## Files
- New `src/js/43-moved-how.js`. Small hooks in 42 (below), one line in `draw()` (07, just after the `drawLit`/`drawPushMarks` line), markup and styles in `page.html`, a tile in Explore, a command in 35, a tooltip in 20. Nothing else.
- Do not touch: `07a`, `07b`, `07c`, `32*`, HANDOVER, README, ROADMAP, golden files, `tests/saves/`.

## Hooks in 42
- `exCards()`: add `'how'` as the FIRST of the list for tiles (never for `aperOn()`), but `explainFor()` must still pick the same card as now (it uses `exCards()[0]` for the plain case: keep that right).
- `exWords('how')`: `tab:'Moved how?'`, `q` as below. `exShow(kind)`: for `how` show `#howBox`, hide `#exPic`, `#exSay`, `#exTry`, `#exMore` (a class `how` on the card is enough) and call `howStart()`; leaving `how`
  (another face, `explainClose`, `exWatch` closing it) calls `howStop()`. No picture is built or ticked for `how`.
- `exWatch`: a change of repeat, count or editor while `how` is on: if the new design can have it, start again with the new wall, else swap as now. If only the shape changed (Undo, a push by key), forget the picked copy and go on.
- Explore: heading "Moved how?", text "Your tile with a letter on it. Pick a copy and say which move took it there: slide, turn, mirror or flip-slide.", button `#howBtn` "Play with the moves". Class `tiles-only`. Closes the pop-up (`popsClose`) and calls `explainOpen('how',$('exploreBtn'))`.
  Command `movedHow` in 35 beside `lookTile` (words: letter r f backwards slide turn rotate mirror reflect translate glide move quiz classroom maths).

## 43: state and view
`var howSt=null` (null: off) `{view, s, pick:{s,g}|null, ask:'moved'|'back', said, t0, raf, sh, R}`.
- `howStart()`: remember `{zoom, panX, panY, single, spiral on/off}`; go to the flat whole pattern (`spiralSet(false)`, `setView(false)`); centre the own tile (species 0, map `I`) in the space the bars and the card leave free (measure `#explainCard`, `#topLeft`, `#strip`, the bars that show;
  on phones the space above the sheet) and choose the zoom so that about 3 tiles fit in the shorter side of that space, between 60 and 220 px a tile. Like `tourFit` (41). Never `autosave()`.
- `howStop()`: put all of that back exactly (unless the person changed the kind of repeat or count: then only `single`/`spiral` go back). Stop the frame loop. `redraw()`.
- Tapping: a window-level capture listener as the tour's gate does (`00-basics` line 10 shows the pattern; add your own listeners while on, remove them on stop). One finger or left button on the canvas `cv`: a press and release within 8 px picks the copy under it (`ownerAt(...toGrid(...))`, not `AIR`; on strips only `stripShown`); a drag pans the
  view; wheel and pinch zoom keep working (two fingers: let both through to the canvas, and make sure no stroke is left behind). It must be impossible to push, paint, fill or erase while `how` is on. Keys that edit still work as commands (Undo etc.); that is fine.
- Tapping the own tile: "That is your tile. Pick another copy."
- "Pick one for me" (`#howAny`): a copy near the middle, fully inside the free space, not the own one, a different kind of move each time where the wall has several. The keyboard way in too.

## 43: the marks (`howDraw(c,M)`, called from `draw()` when `howSt`; drawn even when guides are off; never in exports)
- The letter is our own polygon, not a font: a bold R (outer outline plus the hole, in a unit box, about 24 points, straight and simple, clearly one-sided; the leg to the right). At home it stands upright on SCREEN in the roomiest spot of the tile (the point inside furthest from the outline: try the centres of the tile's cells, keep it per
  `shapes()`), as big as fits well (about 1.1 x that distance tall, at least 18 px, else hide the letters and say "Zoom in to see the letters." in the card). On a copy (s,g) it is carried by the screen map of g: `P(M,...ap(g,...back))`, exactly what `exMotion(M,g,1)` gives. Two tiles: each shape has its own R at its own spot.
  Dark ink `#15161c` with a white rim of about 3 px, readable on every tile colour, in dark mode and on a projector. Copies: `instancesBox` as `exCopies` does; at most those on screen. Work out the home points once and map them; no per-frame allocation storms: a still frame costs under 2 ms, a frame of the travel under 6 ms with 100 copies.
- Own tile: 4 px dark outline with a 2 px white one outside it. Picked copy: the yellow line of the sides (`#ffd23f` on dark).
- The travel: the own tile's outline filled white (`exShade(map.side)`), its R, moved by `exMotion(M,g,f,centre)`, over 1.6 s (flip-slides 2.4 s), stopping exactly on the copy and staying there half see-through; with it a slide's arrow (`drawArrow`), a turn's dot with the number `turnOrder(g)` at `map.centre` and a thin arc, or the dashed axis of a flip. If the turning dot is off screen, that is fine.
  Reduced motion (`exCalm()`): no travel; the end state with arrow, dot or axis at once.
- Pan or zoom during the travel must stay right (work from `M` of the frame).

## 43: the answers
- `howKind(g)`: det > 0 and no linear part: `slide`; det > 0: `turn`; det < 0 and `same(comp(g,g),I)`: `mirror`; else `flip` (Flip-slide). `g` is the map of the picked copy as the wall gives it, relative to the own tile of the SAME shape: with two tiles picking shape B compares with the B at map `I` (outline that one as "your tile" from then on).
- `howFits(s,g)`: which kinds of move would land the OUTLINE on the same place: worked out on screen. Self-matches of the outline: about its centroid (area centroid of the outer loop), candidates from the furthest vertices: every vertex at the same distance gives one rotation and one reflection; keep those where every vertex of the
  outline lands within 0.75 px-equivalent (use lattice cell size x 0.35) of the outline, both ways round. Then each `g o h` is classed the same way (a turn: any angle but 0; a flip: `mirror` if its slide along the axis is under that tolerance, else `flip`). Returns a Set that always holds `howKind(g)`. Use `raw`/`pts` of `shapes()`; exact shapes and curves included.
- Buttons (in this order, big, 2 x 2, 44 px at least everywhere): **Slide**, **Turn**, **Mirror**, **Flip-slide**, each with a small drawn icon and a tooltip ("Moved along, not turned" / "Spun round a dot" / "Flipped over a line" / "Flipped over and slid along"). All four always there, also on kinds that lack a move.
- After an answer (the travel plays in every case):
  - right: "Yes, a slide." and small below: "Mathematicians call it a translation." (turn: "Yes, a half turn." third, quarter, sixth: "a rotation"; mirror: "Yes, a mirror." "a reflection"; flip-slide: "a glide reflection")
  - not right but in `howFits`: "A turn fits the shape too. The letter shows it was a slide."
  - else: "Not that move. Watch it." and, when it has landed: "It was a slide."
  - Buttons then: "Watch again" (`#howAgain`) and "Pick one for me"; tapping any other copy starts the next. No counts, no praise beyond "Yes", no red or green, no sound.
- Text before a pick: question "Moved how?", line "Every copy is your tile, moved. Tap one, then say how it got there." After a pick: "How did your tile get there?"
- **Find a backwards R** (`#howBack`, a quiet button in the same card), only when `G.ops` has a flip (`exFlips`) AND such a copy can be on screen: "Tap a copy with a backwards R." A copy with det < 0: "Yes, that one was flipped. How did it get there?" with the four buttons (and the travel after). Otherwise: "Not this one. Watch how it got there." and the travel; the search goes on.
- The status line of the card has `aria-live="polite"`. Every button has a tooltip. Works by keyboard (Tab to "Pick one for me", then the four).

## Card on small screens
Phones: the sheet as low as possible (the question line, four buttons in one row of 4 if they fit at 360 px with 13 px text, else 2 x 2), so the wall keeps at least 60% of the height. Sideways phones (844 x 390): the card at the right, the wall's free space left of it.

## Must not change
`copy(S)`, `past`, `future`, autosave text, exports, view after closing, results of any tool. No new key given. No new storage.

## Done looks like
- `python build.py`; a new part in `tests/check.py`, title `# ----- moved how (phase 20 step 2): ...`, right after the explainers part and before the preview card section, self-contained. It checks: opens from the card, Explore and the command; design (`JSON.stringify(copy(S))`), `past.length`, zoom, pan, single and Curved are the same after closing, also when opened from One tile and from Curved;
  a real mouse drag and a tap with Push, Paint and Fill in hand change nothing; for p1, p2, p3, p4, p6, pg, pgg, pm, pmg, cmm, p4g, p31m, a pair, the strips p111 and p1a1 and one exact shape: every copy near the middle has the kind of move that an independent sum gives (compare the four corners of a scalene triangle carried by `g`), and the travel ends on the copy to 1e-6;
  `howFits`: plain square p1 gives all four for the copy beside it, a pushed uneven tile gives one; an R is not drawn on a flipped copy the right way round (sign of its area); the three replies by real clicks; "Find a backwards R" is there for pg, pm, p4g and not for p1, p4, p6; not offered on never-repeating; exports unchanged with it open (`printCanvas(...)`); a phone 390 x 844 with touch: tap picks, the card leaves 60%; keyboard only; reduced motion; no page errors.
- Run that part and `explainers`, `command`, `phase 20b, the second look`. Each run under 2 minutes; other sessions share this computer, so nothing else.
- Frame timing of a still wall and of a travel, as numbers.
- Pictures, looked at one by one: 1280 x 800 (p1, p4, pg mid-flip, p4g, a pushed tile, dark mode, a pair), 390 x 844 and 844 x 390.
- A short CODE-NOTES section "Phase 20 step 2: a letter and Moved how? (`43-moved-how.js`)" after "Phase 20 step 1".
- Do not commit, push, stash or switch branch. Time limit: 40 minutes.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
