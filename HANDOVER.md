# Handover: carrying on in a local Claude Code session (2026-12-18)

## Where things stand
- Everything is on `main`, which is live on GitHub Pages. No open pull requests. The `claude/project-thread-*`
  branches on GitHub hold nothing that is not already in `main`; they can be deleted.
- Read first: `CLAUDE.md` (code notes, how to report to the owner, the rules), then `ROADMAP.md` (phase table
  near the top, notes per phase below) and the Progress block in `README.md`.
- Working rules: one phase at a time; plan, build, review; run all the checks before a push; do not push to
  `main` until the owner has tried it and said yes.

- I11 (link preview card), pushed 2026-12-18: `tools/make_preview.py` made `assets/preview.gif` and `.png` (video dropped); tags in `src/page.html`; check `preview card`. See CODE-NOTES "The link preview card".
  Open for 2026-12-19 (owner's screen recording, Discord): both the plain link and `?v=2` showed TWO pictures side by side, cropped
  near-square, each marked GIF; they animate while the Discord window has focus or on hover. The `?v=2` post was at 21:38, the same
  minute the one-og:image fix was committed, so Discord most likely read the page before GitHub Pages had deployed it. Next: wait for
  the deploy, post `?v=3`; if two pictures still show, Discord is also taking `twitter:image` (the PNG): point it at the GIF or drop it.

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
1. Step 3: BUILT 2026-12-18, not pushed: Hexagons and diamonds (`hexDiamond`, Fine third turns; the owner's one pick). Twelve-sided starts and other
   fine pairs were not asked for. See ROADMAP "Phase 13 idea", Step 3.
2. Step 4: BUILT 2026-12-18, not pushed: faster Grow/Carve (`components()` in 03 on a flat array; fp6 180 Grow p95 11.8 to 6.3 ms on this computer). See ROADMAP "Phase 13 idea", Step 4.
3. Loose ends: 30-degree snapping for straight edges; a straighter two-tile split on fp3/fp6; turned fp6m copies
   that meet only at a corner can share a colour.

## Other open items
- I10 (three names on every library card, the "i" note) is built and committed locally, NOT pushed; the owner has not yet tried it. Details: `CODE-NOTES.md` (Repeat library tabs, "Three names").
- Phase 14 (Hexagon slide / half turns / flip-slides on the triangle grid, `tp1`/`tp2`/`tpg`): BUILT 2026-12-18, not pushed. Notes: ROADMAP "Phase 14 notes". `tpgg` left out. New check part "hexagon slides"; bench rows `72 tp1/tp2/tpg`.
- Repeat library pictures drawn straight (I9): built and merged 2026-12-18, not pushed.
- Phase 11 print kit: first version live; pushed tiles fall back to row packing (about half as many per sheet).
- Phase 12 (photos in tiles) not started. See ROADMAP for the rest.
