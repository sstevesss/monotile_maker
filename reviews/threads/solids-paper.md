# Folding solids: cut-and-fold paper kit (phase 23 step 3)

Brief for a session of its own, 2026-12-30.

## Background
Monotile Sculptor, one self-contained HTML page built from `src/` by `python build.py`. The owner is back from holiday and asked for every thread to go back to work in parallel for two days. Branch `all-together` joins all cloud work with this computer's; you start from it. Three other sessions work at the same time in their own worktrees: tools and turning on solids (`07c-solid.js`, `07b`), explainers and push arrows (`42-explain.js`, `11b2`, `28d`, `41`), livelier disc (`07a-disc.js`). Stay out of their files. The main session merges all branches and runs all of `check.py` at the end. The owner agreed to this kit on 2026-12-25 once told the sheet is cut along the solid's own straight edges, never along tile outlines.

## Task
Build phase 23 step 3: the current pattern on a flat sheet that is cut, folded and glued into one of the five solids. Read `CLAUDE.md`, `HANDOVER.md` top table, "Step 3: paper kit" in `reviews/23-solids-plan.md`, the picture `mockups/solids/cut-out-sheet.jpg`, `reviews/22-bauble-kit-plan.md`, and in `CODE-NOTES.md` "Phase 22" and "Phase 23 step 1".

- Write a short plan first (`reviews/23-solids-step3-plan.md`), then build it: a new file `src/js/32h-solid-kit.js` on top of the sheet maker `src/js/32f-paper-sheet.js` (reuse `psPdf`, `psSvg`; do not write a second one) and a choice in the Share window beside Paper bauble (`32-export-window.js`, `page.html`, `35-commands.js`). Read the faces from `07c-solid.js` through its existing functions (`solidPlan`, `solidUnfold`); do not change that file: another session is in it. If you need something from it, add a small reader in your own file.
- What the person gets: choose the solid (the one on screen to start with), its size in mm, paper A4, Letter or A3, PDF or SVG; net with fold lines, tabs on every second free edge with matching numbers, pattern running on over every fold and printed a little onto the tabs, a 100 mm ruler, short numbered steps. If it does not fit one page, say so plainly and offer the largest size that does, or split it over pages if that is simple. Plain words, a tooltip on every control, 44 px targets on phones.
- Prove it, as the bauble was: fold the saved sheet back up in 3D by script and show that every edge meets its partner to 1e-6 mm and the picture runs on across every glued edge, for all five solids and several kinds of repeat; page sizes exact; PDF opens; look at every sheet as a picture, zoomed in at a fold, a tab and a corner.
- Then one fresh sub-agent (Sonnet) goes through it as a picky paper-crafter, changing nothing, and you make one fix pass.
- Also make one test PDF of each of the bauble and an easy solid (cube, Cats) in `mockups/`, so the owner can print one of each.

Rules: build `src/` then `python build.py`, commit `index.html` with it; commit locally on your branch only, never push, never touch `main` or other worktrees. Run only the check parts for what you changed, plus "export", "bauble" and "further reading"; never all of `check.py`: four sessions share this computer. If a check run changes `reviews/shots/spiral-25-phone-upright-after-touches.png`, restore it. No golden file is re-recorded. Do not edit `HANDOVER.md`, `README.md` or `ROADMAP.md` (the main session does); notes go in `CODE-NOTES.md` under your phase only. Copy no code from other projects; credit only sources really read and used. Stop only processes you started.

Done looks like: a branch with it committed, your parts passing, and a final report in plain words: what the owner will see, exact steps to print and fold one, numbers, what is not tested (real paper above all), what is weak, and any choice that is the owner's.
