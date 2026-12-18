# Phase 15 step 1: fine squares as a real choice (plan, Opus, 2026-12-19)

Owner, 2026-12-19: "Plan and build it" (after the prototype: `reviews/15-fine-square-prototype-plan.md`, ROADMAP "Phase 15 idea").
Planner (Opus) for builder (Sonnet). Modelled on phase 13 step 1 (`reviews/13-fine-grid-step1-plan.md`, read it and the commits it
produced: `git log --oneline -- src/js/02b-grid-fine.js`); follow what worked there. No features beyond this list.

## 1. Always on
- `FINESQ` always in `GRIDS`; drop `FINESQ_ON`, the `?finesq` switch, `41-finesq-start.js` and the guards in 16 and 30. `qp4`, `qp4d`,
  `qp4m` save, open, autosave, go into My designs and links like any kind.
- Check: the live page from before this change (`git show HEAD:index.html` saved first) opening a `qp4` file or link refuses it
  cleanly and changes nothing (phase 13 step 1 checked the same for fp3; reuse that check's shape).
- Surprise me draws from every grid (CLAUDE.md), so seeded checks may shift: handle it the way phase 13 step 1 did and say how.

## 2. Names, cards, library, pictures
- Three names each (I10 format, in `names` entries `[name, tip, nick, maths, orb]`; nicknames unique):
  - `qp4`: "Fine quarter turns" · nickname "Whirligig" · `p4` · orbifold 442. Tip: like Quarter turns, on a finer grid of squares whose
    edges can run straight in 8 directions (also diagonally).
  - `qp4d`: "Diamond quarter turns" · "Argyle" · `p4` · 442. Tip: quarter turns starting from a square turned on its corner: its sides run
    diagonally and stay crisp.
  - `qp4m`: "Fine 8-way kaleidoscope" · "Compass rose" · `p4m` (no "paint": its mirrors are real) · *442. Tip: a triangle between mirrors;
    the tile's own edges are mirrors, so it stays put with one tile; split it into two tiles to sculpt.
  - The existing p4m card ("8-way kaleidoscope", Compass, `p4m · paint`) stays as it is.
- Library groups (`REP_GROUPS`): `qp4`, `qp4d` in "Slide and turn" after Quarter turns' fine neighbours (look where fp3/fp6 sit and do the
  same); `qp4m` in "Kaleidoscopes" next to Compass. Two tiles tab shows all three (two-colour pictures, `· 2 tiles`, as I10 made them).
  Pictures via `tools/make_repeats.py` (one-tile and two-tile); only the new pictures may change in `28b-repeat-pictures.js`.
- Hidden menus (`#sym`), Find anything, search by all three names: as for every kind (the `three names` checks loop over the cards;
  update its spec table with the three new rows).
- Detail menu: three sizes; if the labels read as numbers that mislead (the prototype noted "16/32/64"), use what fp3 shows.

## 3. A fair brush
`GRID.brushUnit`, `bu()`/`bv()` (05): on FINESQ the brush and pen must be the same width on screen as on the square grid at the same
Detail level. Check like phase 13's (brush circle and a painted line within 5% of the square grid's at the same zoom).

## 4. Speed
Keep cell counts near today's square levels (the prototype's sizes). `tests/bench_finesq.py` without the switch; add rows to
`tests/bench.py` only if phase 13 did the same for fine triangles. Targets: drag p95 under 16 ms for push and Grow; painted push no worse
than p4 at the same size. "Back to the roundest" on two-tile `qp4m` took 192 ms at 16k cells in the prototype: at the real sizes, time it,
and if it is over 100 ms look for the cause (report; fix only if small).

## 5. Checks and fingerprints
- Loops over `GRIDS` now include FINESQ; fix checks that hard-code the grids so they include it; never weaken one. Mirror checks
  (`MIRROR_SYMS`) include `qp4m`.
- `tests/golden_tri.json` or a new golden file: record ONLY the new `qp4*` labels (all existing entries unchanged; `--record-fine` adds
  missing labels: extend it or add the same for qp4*, and say which).
- Keep the `fine square prototype` part, opened without the switch.

## Rules
Edit `src/`, `python build.py`, commit `index.html` with `src/`, commit per numbered item, never push. Notes: ROADMAP (row 15 and
"Phase 15 idea": step 1 built), CODE-NOTES (`02c`, names, brush unit), HANDOVER, README untouched (Opus updates it when pushed).
Run the parts you touch while working, the full `tests/check.py` once at the end, `tests/bench.py` before and after.
