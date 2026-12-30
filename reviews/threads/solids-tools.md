# Solids: remaining tools and freer turning (phase 23)

Brief for a session of its own, 2026-12-30.

## Background
Monotile Sculptor, one self-contained HTML page built from `src/` by `python build.py`. The owner is back from holiday and asked for every thread to go back to work in parallel for two days. Branch `all-together` joins all cloud work with this computer's; you start from it. Three other sessions work at the same time in their own worktrees: folding paper sheet for solids (`32f`, new `32h`), explainers and push arrows (`42-explain.js`, `11b2`, `28d`, `41`), livelier disc (`07a-disc.js`). Stay out of their files. The main session merges all branches and runs all of `check.py` at the end.

## Task
Finish phase 23 step 2 and the freer turning of the solids. Read `CLAUDE.md`, then `HANDOVER.md` top table, `reviews/23-solids-step2-plan.md`, `reviews/23-solids-turning-plan.md`, and in `CODE-NOTES.md` the sections "Phase 23 step 1" and "Phase 23 step 2".

Jobs, in this order, a commit for each:
1. **Freer turning**, which the owner asked for ("Can you make the rotation of the solids more free? I think it's getting somewhat stuck"). The untested trial is `reviews/23-solids-turning-trial.patch`; treat it as a sketch, check the maths, then build items 1 and 2 of that plan with its checks. Leave the flick glide and the Ball for the owner to choose; list them.
2. **The tools still refused on a solid**: Select, Text, Curves, photos, right click and long press, one at a time, each only when it really works over an edge between faces; what does not work well stays refused with a plain sentence.
3. **Speed** on the 20-sided solid during drags: measure first, aim p95 under 16 ms with a graphics card.
4. A picky look: one fresh sub-agent (Sonnet) uses it like a picky artist on computer and phone sizes, changes nothing; then one fix pass by you.

Your files: `src/js/07c-solid.js`, the solid parts of `07b-spiral.js`, and small needed changes in `08e`, `08l`, `11c`, `08k`, `17`, `28e`, `page.html`. Keep changes outside `07c` small, so the merge stays easy. Must not change: the flat view, other Curved kinds, saved files, golden files, `tests/saves/`.

Rules: build `src/` then `python build.py`, commit `index.html` with it; commit locally on your branch only, never push, never touch `main` or other worktrees. Run only the check parts for what you changed (`python tests/check.py word`), never all of it: four sessions share this computer, so also re-run a failing timing check alone before believing it. If a check run changes `reviews/shots/spiral-25-phone-upright-after-touches.png`, restore it. Do not edit `HANDOVER.md`, `README.md` or `ROADMAP.md` (the main session does); put notes in `CODE-NOTES.md` under your phase only. Credit rule: "builds on" only for a source really read and used. Stop only processes you started.

Done looks like: a branch with all four jobs committed, your parts passing, and a final report in plain words: what the owner will see, exact steps to try it, numbers, what is not tested, what is weak, and any choice that is the owner's.

## Paused 2026-12-30 (5-hour limit): what is left
Jobs 1, 2 and 3 are done and committed; the check parts for them pass.
1. Job 4, the picky look: the sub-agent was stopped before it reported. Run it afresh (computer 1280x800, phones 390x844 and 844x390, changes nothing), then one fix pass, build, `python tests/check.py "solid view"`, commit.
2. Known weak already: a selection box or photo reaching past a corner of the solid is drawn broken; on a computer the Words window covers part of the solid.
3. Final report, with the owner's choices: a glide after a swipe, the same rolling for the Ball, the pace of rolling (`SOLID_ROLL`).
4. For a later session, outside this brief: `07b-spiral.js` line 510 (the Ball) also asks the graphics card for its smoothing limit each time it makes its picture; the solid lost 6 ms a frame that way.
