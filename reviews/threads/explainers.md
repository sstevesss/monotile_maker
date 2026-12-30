# Explainers: cards checked and joined with the arrows (phase 20)

Brief for a session of its own, 2026-12-30.

## Background
Monotile Sculptor, one self-contained HTML page built from `src/` by `python build.py`. The owner is back from holiday and asked for every thread to go back to work in parallel for two days. Branch `all-together` joins all cloud work with this computer's; you start from it. Phase 20 was begun twice: in the cloud (six explainer cards behind a "?", plain voice, chosen by the owner) and here (arrows while pushing, why nothing moved, Get mine back). Both are in your branch. Three other sessions work at the same time in their own worktrees: solids (`07c`, `07b`), folding paper sheet (`32f`, `32h`, Share window), livelier disc (`07a-disc.js`). Stay out of their files. The main session merges all branches and runs all of `check.py` at the end.

## Task
Bring the two halves of phase 20 together and finish step 1 of both. Read `CLAUDE.md`, `HANDOVER.md` (top table and the open list of phase 20b), `reviews/20-explainers-plan.md`, `reviews/20-explainers-step1-plan.md`, `reviews/20b-edges-speak-plan.md`, `reviews/20-panel/` (all files; two panels), and in `CODE-NOTES.md` "Phase 20 step 1" and "Phase 20b step 1".

Jobs, in this order, a commit for each:
1. **One plan** out of the two (`reviews/20-one-plan.md`, short): the arrows show while you push, the cards tell when asked; one wording per fact; the strict teacher's corrections in `reviews/20-panel/01-round-1.md` and `03-round-2.md` win over any looser sentence. Settle the order of what follows: the letter R and "Moved how?", the dares, the teacher's link, printable sheets. No checking of "understanding", no scores, no accounts, nothing collected.
2. **Truth and looks of the six cards** (`src/js/42-explain.js`): check every sentence against that list; rough stair edges in the pictures, card size on phones, the thin flip; the "Why won't this side move?" card should open from the "This side is on a mirror" message if that is simple. N. G. de Bruijn's 1981 paper goes into Further reading only as far as the credit rule allows: the paper itself has not been opened by us (the owner is fetching it), so say what was really read.
3. **Open items of the arrows** (list in `HANDOVER.md`): second arrow on Curved views if it can be made right, otherwise leave it out and say so; strips; Carve; Get mine back with a photo and with layers and from square to triangle; tiny tabs flashing while a mirror edge is dragged (find out if older); notes that still say no arrows in the tour; drag timing with `tests/bench_real.py gpu` run when nothing else is running, p95 under 16 ms.
4. **Step 2, first part**: a letter on the tile and "Moved how?": pick a copy, answer slide, turn, mirror or flip-and-slide, then watch it travel. Equal answers count on symmetric tiles; on a miss "Not that move. Watch it.", then the move. It opens from a card or Explore, never by itself, leaves the design as it was, and "find the backwards R" is offered only on kinds with flips.
5. A picky look by two fresh sub-agents (Sonnet), a 12-year-old and a classroom assistant, using it before reading anything, changing nothing; then one fix pass by you.

Your files: `42-explain.js`, `11b2-push-arrows.js`, the parts of `17-interface.js` about `symChange` and Get mine back, `28d-popovers.js`, `41-tour.js`, `page.html`, a new file if needed. Must not change: results of any push, saved files, exports, golden files, `tests/saves/`.

Rules: build `src/` then `python build.py`, commit `index.html` with it; commit locally on your branch only, never push, never touch `main` or other worktrees. Run only the check parts for what you changed, never all of `check.py`: four sessions share this computer. If a check run changes `reviews/shots/spiral-25-phone-upright-after-touches.png`, restore it. Do not edit `HANDOVER.md`, `README.md` or `ROADMAP.md` (the main session does); notes go in `CODE-NOTES.md` under your phase only. Stop only processes you started.

Done looks like: a branch with the jobs committed, your parts passing, and a final report in plain words: what the owner will see, exact steps to try it, numbers, what is not tested, what is weak, and any choice that is the owner's.

## Paused 2026-12-30: what is left
Done and committed: job 1 (`reviews/20-one-plan.md`), job 2 (cards, mirror card, "Why?"), job 3 (arrows) except its timing. Job 4 is a work-in-progress commit: it builds and the page starts without errors, nothing more has been looked at.
1. "Moved how?" (`43-moved-how.js`, plan `reviews/20-moved-how-plan.md`): the builder was stopped before its report. Read its changes (also the line in `41-tour.js`, not in the plan), run its check part, look at the pictures, time its frames.
2. Run again on a quieter computer: check part `first-time tour` (page crashes and time-outs under full load; the untouched starting commit failed there too, so not known to be ours), then `phase 20b`, `explainers`, `command`, `further reading`.
3. Drag timing old against new, with nothing else running: `tests/bench_real.py gpu`, p95 under 16 ms. Not measured yet.
4. Job 5: two fresh testers (a 12-year-old, a classroom assistant), then one fix pass.
5. For the main session: README's Penrose line in Further reading should get the same de Bruijn sentence as `page.html`. The disc keeps one arrow (the second was wrong for 30 of 150 presses). Tabs that flash on mirror sides are older; left.
