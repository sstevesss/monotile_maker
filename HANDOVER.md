# Handover: carrying on in a local Claude Code session (2026-12-18)

## Where things stand
- Everything is on `main`, which is live on GitHub Pages. No open pull requests. The `claude/project-thread-*`
  branches on GitHub hold nothing that is not already in `main`; they can be deleted.
- Read first: `CLAUDE.md` (code notes, how to report to the owner, the rules), then `ROADMAP.md` (phase table
  near the top, notes per phase below) and the Progress block in `README.md`.
- Working rules: one phase at a time; plan, build, review; run all the checks before a push; do not push to
  `main` until the owner has tried it and said yes.

- **Phase 18d step 1, strips (2026-12-20): built on branch `strips`, NOT pushed; waits for the owner to try it.** Two kinds, Hop (`p111`) and Step (`p1a1`), in a Strips group of the Repeat library: one tile in one row with a free top and bottom, kept apart by air. Push, Grow, Carve, Smooth step, painting, saving and links work; Curves, Two tiles, the Curved view, Fit, characters, Take it apart, 3D and the print kit say they are not ready. CODE-NOTES "Phase 18d step 1", plan `reviews/18d-strips-plan.md`, pictures `reviews/shots/strips-1-*.png`. Old checks that loop over every kind skip strips (listed in CODE-NOTES).
- **Phase 18c step 1, the ball (2026-12-20): built and pushed 2026-12-20.** A fourth kind, Ball, in the Spiral bar: drag outside the ball or use Pan to turn it; everything draws, pushes and selects on it. Plan `reviews/18c-disc-ball-plan.md`, CODE-NOTES "Phase 18c step 1", pictures `reviews/shots/ball-*.png`. The owner has not tried it.
- **Phase 18c step 2, the Circle Limit disc (2026-12-20): built and pushed 2026-12-20.** A fifth kind, Disc, with Size and Style (Many meet / Even); drag outside the disc or use Pan to move round in it. CODE-NOTES "Phase 18c step 2", pictures `reviews/shots/disc-*.png`. Select, Curves, gradient handles, photos, marks and ghosts work on the disc (objects live on one sheet by pins; the 18b checks run the disc too). Fitted between the bars on a computer (the ball is not yet). Weak: a soft smudge at the very middle in style 1 (33 px, was 131); a box as big as a tile can cover a doubled corner. The owner has not tried it.
- **Phases 18a and 18b, the Spiral view (2026-12-20): finished and live.** One centre, two centres or rings; sculpt, paint, Select, Curves, photos, gradient handles, marks and ghosts on it; saved as a picture (Share and save: Spiral or Flat pattern); phone entry (Menu and the View page); remembered on the device and with a design. See CODE-NOTES "Phases 18a and 18b", `reviews/18b-spiral-finish-plan.md`, pictures `reviews/shots/spiral-*.png`, `tests/bench_spiral.py`. Still weak: near the centre the tools are coarse; One tile, Metamorphosis and Follow the thread go back to flat; about 30 frames a second without a graphics card. Next: the disc and ball (18c).

- I11 (link preview card), pushed 2026-12-18: `tools/make_preview.py` made `assets/preview.gif` and `.png` (video dropped); tags in `src/page.html`; check `preview card`. See CODE-NOTES "The link preview card".
  2026-12-19: `?v=3` showed one wide card but a still picture (the PNG from `twitter:image`); `twitter:image` now names the GIF too.
  Confirmed by the owner 2026-12-19: `?v=5` shows one card with the loop playing in Discord. (One Pages build failed at checkout, a GitHub hiccup; an empty commit re-ran it.)

- Phase 16 step 1 (2026-12-19, built, pushed): the Unsculptables tab in the Repeat library, see CODE-NOTES "Phase 16 step 1" and `reviews/16-unsculptables-plan.md`. Step 2 (exact shapes, Kepler 4.6.12): prototype, since replaced by step 2c; step 2b: one species per placement (6) and a paint-mode switch (Inside, Flow, Matching, Spin) on the paint bar, also hidden, pushed, see CODE-NOTES "Phase 16 step 2". Step 3 not started.
- Phase 16 step 2c (2026-12-19, **built, pushed**): Clock faces (Kepler 4.6.12, key `x4612`) is a real kind of repeat in the Unsculptables tab with four paint modes, saving (file, autosave, My designs, link), and the panels sorted out; see CODE-NOTES "Phase 16 step 2c". The page that is live now refuses its files with a generic message.

## How to build and check
1. Edit `src/page.html` and `src/js/NN-*.js`, never `index.html`. Then `python build.py` (writes `index.html`).
2. One-time setup: `pip install playwright` then `playwright install chromium`.
3. While working: `python tests/check.py fine` runs only the parts with "fine" in their title
   (`python tests/check.py --list` shows them all with their times).
4. Before every push: `python tests/check.py` (all of it; about 8-9 minutes on 4 cores, faster on more).
   `CHECK_WORKERS=N` sets how many browsers run at once.
5. Timings: `python tests/bench.py`, and `python tests/bench_fine.py` for the fine grid. Compare only runs from
   the same computer.
6. Known flaky parts (fail now and then in a full run, pass when run alone): "never repeating: a reload comes back
   to it", the two "changed keys" parts, and the two stamp parts ("stamp and its painting after a reload", "your
   stamps have a row of their own"). Re-run a failing part alone before treating it as a real failure.
7. Golden fingerprint files (`tests/golden_*.json`): re-record only after a deliberate change (see CLAUDE.md).
   A different computer may need one `--record` run on an unchanged checkout first.

## The fine triangle grid (phase 13): what is left
Done and live: prototype (`?fine`), step 1 (Fine third turns, Fine sixth turns as real cards, fair brush),
step 2 (Fine six-way kaleidoscope `fp6m`, Fine third turns + mirrors `fp31m`). Code: `src/js/02b-grid-fine.js`;
plans in `reviews/13-fine-grid-*-plan.md`; notes in ROADMAP "Phase 13 idea" and CLAUDE.md "Fine triangles".
Left, in order (each needs the owner's go first):
1. Step 3: pushed 2026-12-18: Hexagons and diamonds (`hexDiamond`, Fine third turns; the owner's one pick). Twelve-sided starts and other
   fine pairs were not asked for. See ROADMAP "Phase 13 idea", Step 3.
2. Step 4: pushed 2026-12-18: faster Grow/Carve (`components()` in 03 on a flat array; fp6 180 Grow p95 11.8 to 6.3 ms on this computer). See ROADMAP "Phase 13 idea", Step 4.
3. Loose ends (built 2026-12-19, pushed; `reviews/13-fine-grid-loose-ends-plan.md`): fp6m now uses twelve colours so copies that touch
   even at a corner never match; fp3/fp6 two-tile starts are equal halves cut along one straight line (options picture
   `reviews/13-loose-ends-split-options.png`). 30-degree snapping: nothing to add, the app's Shift snaps already use 15-degree screen steps
   (see CODE-NOTES "Phase 13 loose ends"); Hold to straighten has no snap.

## The fine square grid (phase 15): step 1 built, pushed
2026-12-19: `src/js/02c-grid-fine-square.js` is always on (no `?finesq`, no `41-finesq-start.js`). Kinds `qp4` (Fine quarter turns), `qp4d` (Diamond quarter turns), `qp4m`
(Fine 8-way kaleidoscope): cards, Repeat library pictures (one tile and two tiles), three names each, saving, links, My designs. Brush needed no change (`bu()` is 1: see CODE-NOTES
"Fine squares"). Check part `fine square prototype` (now with the fair brush and file/link/autosave round trips); timings `python tests/bench_finesq.py`; 84 `qp4*` labels in `golden_tri.json`.
An older page opening a qp file says it could not be opened and changes nothing. Next (needs the owner's go): a Kepler octagons pair, diagonal mirrors for pairs, a Detail tooltip that
counts this grid's cells honestly.

## Holiday wrapping paper (I12): built, pushed
(2026-12-19: More starters and Holiday are fold-out dropdowns on the New sheet (three starters always shown), `monotile-folds`; Unsculptables follow-ups done: tool not left picked, search placeholder.)
Second gallery under New (`#holidays`): see CODE-NOTES "Holiday wrapping paper". To change a design: edit `tools/holiday_designs.js`, run `python tools/make_starters.py --holiday`, then `python build.py`.
Never run it without `--holiday` unless the starters should change too. No never-repeating design yet; weakest: Balloons (plain), Easter eggs (big paint squares).

## Other open items
- I10 (three names on every library card, the "i" note, Fedorov/Kepler, discoverer credits, two-tile pictures): pushed 2026-12-18. Details: `CODE-NOTES.md` (Repeat library tabs, "Three names").
- Phase 17 (Hexagon crossed flips (plain name shortened from "Hexagon crossed flip-slides": three lines on a phone card), `tpgg`, "Bumble"): built 2026-12-19, pushed 2026-12-19. Notes: ROADMAP "Phase 17 notes". Second kind `tpgg2` "Busy bee" built too. Check parts "hexagon slides" (extended) and "hexagon crossed flip-slides"; bench rows `72 tpgg`, `72 tpgg2`.
- Phase 14 (Hexagon slide / half turns / flip-slides on the triangle grid, `tp1`/`tp2`/`tpg`): pushed 2026-12-18. Notes: ROADMAP "Phase 14 notes". `tpgg` left out. New check part "hexagon slides"; bench rows `72 tp1/tp2/tpg`.
- Repeat library pictures drawn straight (I9): pushed 2026-12-18.
- Phase 11 print kit: first version live; pushed tiles fall back to row packing (about half as many per sheet).
- Phase 16 step 3 (2026-12-19, **built, pushed**): seven more exact tilings (Poker chips, Picture frames, Windswept, Seesaw, Cairo paving, Daisies, Hex stars) beside Clock faces; see CODE-NOTES "Phase 16 step 3".
- Phase 12 version A (photos in tiles, 2026-12-19, **built, pushed 2026-12-20**): see ROADMAP "Phase 12 notes" and CODE-NOTES "Phase 12 version A". Version B (bending a picture with the tile) not started. See ROADMAP for the rest.
  Follow-up round: points 1 (two tabs), 2 (photos cover their tile again after shape changes), 3 (visible Photo button) and the SVG help text are done and committed; point 4 (hairlines) was looked at and left (not cheap or safe; see CODE-NOTES).
