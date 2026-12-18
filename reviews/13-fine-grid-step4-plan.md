# Phase 13 step 4: faster Grow at the finest Detail (plan, 2026-12-18)

Planner (Opus) for builder (Sonnet). Owner said "do next step". Lean: the credit is capped, no extras.

## Why
On Fine sixth turns (`fp6`) at Detail 180, a Grow drag has a p95 frame of about 15 ms (step 1.4 brought it down from 18 by caching
the brush's cell offsets, `nearMemo` in `10-push-grow-and-carve.js`). The target is p95 under 16 ms with room to spare on slower
computers; aim for at most about 10 ms. Carve shares the same brush code: it should gain too.

## Method: measure first, then change only what the measurement points at
1. Baseline: `python tests/bench_fine.py` (its Grow drag rows: fp3 and fp6 at 180, also 90), three runs, keep medians. Keep the old page
   (`cmd /c "git show HEAD:index.html > <scratch>\old.html"`) for side-by-side timing in one browser, alternating old and new.
2. Profile one real Grow drag on fp6 180 (Chrome DevTools profile through Playwright CDP `Profiler.start/stop`, or `performance.now()`
   marks round the parts of the Grow step: the brush cell search, the "would this break the tile" test (halving, keep the largest part),
   the minimum size test, outline/`shapes()` rebuild, `draw`). Say where the time goes, in ms per frame.
3. Fix the biggest part(s) only, keeping every result bit-identical: same cells, same species, same `S.h` after any stroke.
   Likely candidates (check, do not assume): work per step that scales with all cells of the tile instead of the cells the brush touches;
   outlines rebuilt in full each step; array building in hot loops (CLAUDE.md speed rules). Do not change what Grow does.
4. After: the same bench rows side by side with the old page (medians of several alternating runs), plus `tests/bench.py`'s grow rows on
   square and triangle grids to show no slowdown elsewhere.

## Checks
`golden_more.json`, `golden_tri.json` (all fine labels) and `golden_groups.json` must match unchanged: never re-record. Relevant parts while
working (`python tests/check.py grow`, `brush`, `fine`), then the full run once at the end (known flaky parts: `HANDOVER.md`). If the
speed-up needs any change in results, stop and report instead.

## Rules
Edit `src/`, `python build.py`, commit `index.html` with `src/`, commit per item, messages ending with the attribution line. Never push.
Notes: ROADMAP.md (phase 13 notes and table row), CODE-NOTES.md (where the code is described), HANDOVER.md. Not README.md.
