# Phase 13: the fine triangle grid's three loose ends (plan, Opus, 2026-12-19)

Owner, 2026-12-19: "oh, clean up the loose ends first" (before phase 12 photos). The three loose ends from ROADMAP "Phase 13 idea":

1. **Turned Fine 12-way kaleidoscope (`fp6m`) copies that meet only at a corner can share a colour.** Every other kind colours copies
   so that copies touching even at a corner never share a colour (`G.paint4`, `withPlan`, the check "copies that touch never share a
   colour"). Make fp6m obey the same rule (with the fewest colours the theme allows), and add fp6m (and any other fine kind that
   fails) to that check. Look first at why the plan misses it (a mirror-and-turn plan built for the 30-60-90 tile?).
2. **A straighter two-tile split on Fine third turns (`fp3`) and Fine sixth turns (`fp6`).** In Two tiles mode these kinds start by
   cutting the one-tile start into A and B along "a straight line through the triangle, not chosen" (ROADMAP step 2 notes). Find the
   code (`fresh(N,sym,2)`, the split for triangle-grid kinds) and choose a split that reads as two clean tiles: straight sides along the
   fine grid's lines (30-degree directions), both pieces whole, sizes near "Size of tile A". Show 2-3 options as pictures in the scratch
   folder and pick the one that looks most deliberate; say why. The Two tiles library pictures for these kinds are then remade
   (`tools/make_repeats.py`).
3. **30-degree snapping.** First find what snapping the app already has (search for Shift/angle snapping in straight paint lines, Hold
   to straighten (`straighten()`), Curves points and handles, Select turning, lines in Shapes). Where an angle snap exists with steps that
   come from the grid (45 on squares, 60 or 30 on triangles), make the fine grid snap in 30-degree steps (15 if a finer step already
   exists elsewhere). If no angle snap exists at all, do NOT invent one: report what you found and a one-paragraph proposal instead.

Rules: CLAUDE.md (src/ then `python build.py`; generated pictures through their tool; never edit `S.h` in place; golden files: if fp6m
colours or fp3/fp6 two-tile starts are covered by a golden file, a re-record of only those labels is a deliberate change: list the labels
and re-record only them (`--record-fine` adds missing labels only; find the right way and say what you did)). Checks: the relevant parts
while working, full `python tests/check.py` once at the end, `python tests/bench_fine.py` before and after if a split or plan touches
timing. Notes: ROADMAP (Phase 13 idea: loose ends done), CODE-NOTES, HANDOVER. Commit per loose end; never push.
