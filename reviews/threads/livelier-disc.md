# Livelier Circle Limit disc (phase 21a and 21b)

Brief for a session of its own, 2026-12-30.

## Background
Monotile Sculptor, one self-contained HTML page built from `src/` by `python build.py`. The owner is back from holiday and asked for every thread to go back to work in parallel for two days. Branch `all-together` joins all cloud work with this computer's; you start from it. The lightning review (R4b) is finished and found that the disc needs no new kind of maths: the short series already in the app, with one or two extra terms at a corner, covers more arrangements. Three other sessions work at the same time in their own worktrees: solids (`07c`, `07b`), folding paper sheet (`32f`, `32h`), explainers and push arrows (`42`, `11b2`, `28d`, `41`). Stay out of their files. The main session merges all branches and runs all of `check.py` at the end.

## Task
Build phase 21a and 21b: a livelier Circle Limit disc. Read `CLAUDE.md`, "Phase 21" in `ROADMAP.md`, in `CODE-NOTES.md` the Disc parts of "Phase 18c", and the finished review, which is on an unmerged branch, so read it with `git show origin/claude/project-thread-fs8sop:reviews/R4b-lightning-review.md` (parts L2, L3; its scripts are under `mockups/lightning/` on that branch). Do not merge that branch: the owner chose to keep it apart.

1. Write a short plan (`reviews/21-disc-plan.md`): which arrangements each kind of repeat really allows (the review's rule: the design's own turns decide), what the slider's steps are for each, and what happens with kinds that allow none.
2. **21a, "how many meet" as a slider** in place of Many meet and Even, in whole steps that fit the design, with plain words. Every arrangement offered must join up exactly: prove gap-free and copies agreeing by script for every kind and step, at the review's accuracy or better, and by eye zoomed in at the centre, a corner and near the rim. Old designs saved with Many meet or Even must open looking the same.
3. **21b, flowing between arrangements**: a change of step flows in a short movement instead of jumping. The review says an in-between number leaves a cut where the last turn does not close: do not show a pattern that is torn. Find an honest way (for example a cross-fade, or flowing the map while the cut is out of sight), try two, keep the better, say why. Standing still for people who ask for less motion.
4. 21c (swirl): scope only, half a page in the plan: what it would take, whether it is worth it. No code.
5. A picky look by one fresh sub-agent (Sonnet), computer and phone, changing nothing; then one fix pass by you.

Your files: `src/js/07a-disc.js` and the disc's controls in `07b-spiral.js` and `page.html` (another session changes the solid's parts of `07b`: keep yours small and apart). Drawing, selecting and Undo on the disc must work as before; drag frames p95 under 16 ms with a graphics card; frames where only the pointer moves stay cheap. Must not change: other Curved kinds, golden files, `tests/saves/`.

Credit: Montag, Reinhardt and Richter-Gebert 2025 are in Further reading; add the link to their playground (https://mathvisuals.org/Hyperbolization/) if you open it and it is right. Copy no code from there. "Builds on" only for what was read and used.

Rules: build `src/` then `python build.py`, commit `index.html` with it; commit locally on your branch only, never push, never touch `main` or other worktrees. Run only the check parts for what you changed, never all of `check.py`: four sessions share this computer, so re-run a failing timing check alone before believing it. If a check run changes `reviews/shots/spiral-25-phone-upright-after-touches.png`, restore it. Do not edit `HANDOVER.md`, `README.md` (except the same link line as Further reading, which a check compares) or `ROADMAP.md` (the main session does); notes go in `CODE-NOTES.md` under your phase only. Stop only processes you started.

Done looks like: a branch with it committed, your parts passing, and a final report in plain words: what the owner will see, exact steps to try it, numbers, what is not tested, what is weak, and any choice that is the owner's.

## Left to do (paused 2026-12-30)
- Slider, flow, credit link, notes and swirl scope are built. Since the last edits these parts passed: disc map, disc saving, spiral marks. Still to run: how many meet (both parts), disc tools, further reading, spiral Select and photos, spiral remembered, spiral phones, finishing touches, solid drawing, fresh build.
- The picky look (one fresh Sonnet sub-agent, computer and phone) was stopped before it reported: start it again.
- One fix pass after it, re-run the parts touched, last commit, final report to the owner.
