# Handover (2026-12-23)

Start here in a new conversation. `CLAUDE.md` is loaded by itself and has the rules; this file says where things stand and what is next.
Detail: `CODE-NOTES.md` (how everything works), `ROADMAP.md` (the owner's words, decisions, phases; finished ones in `ROADMAP-DONE.md`), `reviews/` (plans).

## Cloud work over the holidays: bring this computer in line first (updated 2026-12-25)
Kyle worked from a phone while away, so GitHub is ahead of the copy on the home computer. **For the local Claude Code session; delete this section once done.** This is the full list; the same section on the other two branches is older.
- **Three repairs, app code: on branch `claude/project-thread-jsyd3e`, NOT on `main` yet.** Kyle said yes to going live on 2026-12-25, then asked to pause all development. `main` (with the Solid view, `724e0ba`) is already merged in there. Left to do: one full `check.py` on that branch (stopped at 19 of about 150 parts; "exact shapes saving: the autosave..." failed once and was not looked at, it may be a flaky reload), then push to `main`. Smooth step keeps two tiles their size, shorter share links, glow and soft edges on iPhone. CODE-NOTES "Three repairs from the second maths search". Not tested: a real iPhone.
- **Branch `claude/project-thread-fs8sop` (PR 1), from the same commit: the lightning review (R4b), notes and pictures only.** Kyle chose to leave it unmerged: ask before merging. All three branches change this section of `HANDOVER.md`: keep this one.
- **Platonic solids (phase 23), app code. Step 1, the Solid view (look, turn, save a picture), is on `main` and live since 2026-12-25** (Kyle: "Yes, continue"): `src/js/07c-solid.js`, plans `reviews/23-solids-plan.md` and `reviews/23-solids-step1-plan.md`, CODE-NOTES "Phase 23 step 1".
  Step 2 (draw on it) goes on, on branch `claude/project-thread-8jeg1q`: not on `main` before Kyle's yes. Then step 3 (paper kit, agreed). To do: read Thomas and Hann, "Patterning by Projection" (Bridges 2008) whole; until then Further reading only points to it.
Kyle worked from a phone while away, so GitHub is ahead of the copy on the home computer. **For the local Claude Code session; delete this section once done.** This is the full list; the same section on the other branches is older.
- **Branch `claude/project-thread-jsyd3e`, from `main` at `6264b63`: three repairs, app code.** Smooth step keeps two tiles their size, shorter share links, glow and soft edges on iPhone. CODE-NOTES "Three repairs from the second maths search".
  Changed: `src/` (08b, 08g, 11, 20, 31, page.html), `index.html`, `tests/` (check.py, three fingerprint files), README and notes. Waiting for Kyle to try it and say yes; do not push it to `main` before that.
- **Branch `claude/project-thread-fs8sop` (PR 1), from the same commit: the lightning review (R4b), notes and pictures only.** Kyle chose to leave it unmerged: ask before merging. All these branches change this section of `HANDOVER.md`: keep this one.
- **Branch `claude/project-thread-8jeg1q`, from the same commit: the Platonic solids (phase 23), app code.** Step 1, the Solid view (look, turn, save a picture), is built: `src/js/07c-solid.js`, plans `reviews/23-solids-plan.md` and `reviews/23-solids-step1-plan.md`, CODE-NOTES "Phase 23 step 1".
  Reviewed, fixed and checked in full. **Next:** Kyle tries it (a copy of the built `index.html`). Do not push it to `main` before Kyle's yes. Then step 2 (draw on it) and step 3 (paper kit, agreed).
- **Branch `claude/project-thread-avasbu` (this one), built on top of `claude/project-thread-jsyd3e`: quicker sums, app code.** Smooth, Fit my shape and the outline crossing test do less work; nothing should look different. CODE-NOTES "Quicker sums".
  Changed: `src/` (09, 11c, 13b, page.html), `index.html`, `tests/` (check.py, three fingerprint files), README and notes. It holds the three repairs too, so merging this one brings both. Do not push it to `main` before Kyle's yes.
- Other cloud threads were also at work on 2026-12-25 (the solids, the paper bauble kit, a look at workarounds): `git branch -r` lists their branches, each with its own lines here.
Kyle worked from a phone while away, so GitHub is ahead of the copy on the home computer. **For the local Claude Code session; delete this section once done.** Put together from every branch on 25 December, 2:30 pm; `git branch -r` shows any newer ones. Every branch changes this section: when merging, keep every bullet.
- **Branch `claude/project-thread-jsyd3e`, from `main` at `6264b63`: three repairs, app code.** Smooth step keeps two tiles their size, shorter share links, glow and soft edges on iPhone. CODE-NOTES "Three repairs from the second maths search".
  Changed: `src/` (08b, 08g, 11, 20, 31, page.html), `index.html`, `tests/` (check.py, three fingerprint files), README and notes. Waiting for Kyle to try it and say yes; do not push it to `main` before that.
- **Branch `claude/project-thread-avasbu`, built on top of `claude/project-thread-jsyd3e`: quicker sums, app code.** Smooth, Fit my shape and the outline crossing test do less work; nothing should look different. CODE-NOTES "Quicker sums".
  Changed: `src/` (09, 11c, 13b, page.html), `index.html`, `tests/` (check.py, three fingerprint files), README and notes. It holds the three repairs too, so merging this one brings both. Do not push it to `main` before Kyle's yes.
- **Branch `claude/project-thread-fs8sop` (PR 1), from the same commit: the lightning review (R4b), notes and pictures only.** Kyle chose to leave it unmerged: ask before merging. Every holiday branch changes this section of `HANDOVER.md`: when merging, keep every branch's bullet.
- **Branch `claude/project-thread-8jeg1q`, from the same commit: the Platonic solids (phase 23), app code.** Step 1, the Solid view (look, turn, save a picture), is built: `src/js/07c-solid.js`, plans `reviews/23-solids-plan.md` and `reviews/23-solids-step1-plan.md`, CODE-NOTES "Phase 23 step 1".
  Reviewed, fixed and checked in full. **Next:** Kyle tries it (a copy of the built `index.html`). Do not push it to `main` before Kyle's yes.
  Step 2, first part (Push, Grow, Carve, brushes, eraser, shapes, Stamp, Fill, Pick work on the solid), is on the branch too: CODE-NOTES "Phase 23 step 2", plan `reviews/23-solids-step2-plan.md`. Left of it: Select, Text, Curves, photos, right click, a picky look, speed on 20 faces. Then step 3 (paper kit, agreed), on the sheet maker `32f-paper-sheet.js` of branch `claude/project-thread-6a3rw7` (merge that branch first).
- **Branch `claude/project-thread-6a3rw7`, from the same commit: the paper bauble (phase 22), app code.** Share, **Paper bauble**: new files `src/js/32f-paper-sheet.js` (sheet maker, shared with the solids' step 3) and `32g-bauble-kit.js`;
  small changes in 32, 35, `page.html`, `tests/check.py`, README; plan `reviews/22-bauble-kit-plan.md`, CODE-NOTES "Phase 22". Waiting for Kyle to try it and say yes; do not push it to `main` before that.
- **Branch `claude/project-thread-jyccra`, from the same commit: the plan for phase 20 (explainers and the classroom), no app code.** `reviews/20-explainers-plan.md`, `reviews/20-panel/`, and `mockups/explainers.html` (six moving explainers in three voices; open it in a browser).
  Waiting for Kyle to choose the voice and say yes. Then step 1 (the six explainers) can be built.
- **Branch `claude/project-thread-1f2yo3` (this one), from the same commit: the workaround review (R5), app code.** Five quick fixes replaced by proper ones; list and what is left: `reviews/R5-workarounds.md`, CODE-NOTES "R5: workarounds replaced".
  Changed: `src/` (02d, 08b, 17e, 17i, 28, 28h, 30, 38, page.html), `index.html`, `tests/check.py` and notes. Waiting for Kyle to try it and say yes; do not push it to `main` before that. `src/` and `tests/` merge cleanly with every branch listed here, only this section of `HANDOVER.md` clashes (tried 2026-12-25, 2:30 pm); run `python build.py` after merging.
  To do: read Thomas and Hann, "Patterning by Projection" (Bridges 2008) whole; until then Further reading only points to it.
  Step 2, first part (Push, Grow, Carve, brushes, eraser, shapes, Stamp, Fill, Pick work on the solid), is on branch `claude/project-thread-8jeg1q`, not on `main` before Kyle's yes: CODE-NOTES "Phase 23 step 2", plan `reviews/23-solids-step2-plan.md`. **All development paused by Kyle 2026-12-25 (from 3 pm Sydney).** Next when it resumes: freer turning, plan `reviews/23-solids-turning-plan.md` (an untried patch beside it). Left of step 2: Select, Text, Curves, photos, right click, speed on 20 faces. From the picky look: rectangles and ellipses follow the screen, not the face (Kyle to choose); a stamp on a corner is cut into pieces. Then step 3 (paper kit, agreed), on the sheet maker `32f-paper-sheet.js` of branch `claude/project-thread-6a3rw7` (merge that branch first).
Kyle worked from a phone while away, so GitHub is ahead of the copy on the home computer. **For the local Claude Code session; delete this section once done.** Known on 25 December, 2:30 pm; other threads started on 25 December may have added branches of their own on their copies of this section (`git branch -r` lists them all).
- **Branch `claude/project-thread-jsyd3e`, from `main` at `6264b63`: three repairs, app code.** Smooth step keeps two tiles their size, shorter share links, glow and soft edges on iPhone. CODE-NOTES "Three repairs from the second maths search".
  Changed: `src/` (08b, 08g, 11, 20, 31, page.html), `index.html`, `tests/` (check.py, three fingerprint files), README and notes. Waiting for Kyle to try it and say yes; do not push it to `main` before that.
- **Branch `claude/project-thread-fs8sop` (PR 1), from the same commit: the lightning review (R4b), notes and pictures only.** Kyle chose to leave it unmerged: ask before merging. Every branch changes this section of `HANDOVER.md`: keep one copy that lists them all.
- **Branch `claude/project-thread-8jeg1q` , from the same commit: the Platonic solids (phase 23), app code.** Step 1, the Solid view (look, turn, save a picture), is built: `src/js/07c-solid.js`, plans `reviews/23-solids-plan.md` and `reviews/23-solids-step1-plan.md`, CODE-NOTES "Phase 23 step 1".
  Reviewed, fixed and checked in full. **Next:** Kyle tries it (a copy of the built `index.html`). Do not push it to `main` before Kyle's yes. Then step 2 (draw on it) and step 3 (paper kit, agreed).
- **Branch `claude/project-thread-6a3rw7` (this one), from the same commit: the paper bauble (phase 22), app code.** Share, **Paper bauble**: new files `src/js/32f-paper-sheet.js` (sheet maker, shared with the solids' step 3) and `32g-bauble-kit.js`;
  small changes in 32, 35, `page.html`, `tests/check.py`, README; plan `reviews/22-bauble-kit-plan.md`, CODE-NOTES "Phase 22". Waiting for Kyle to try it and say yes; do not push it to `main` before that.
- **Branch `claude/project-thread-jsyd3e`, from `main` at `6264b63`: three repairs, app code.** Smooth step keeps two tiles their size, shorter share links, glow and soft edges on iPhone. CODE-NOTES "Three repairs from the second maths search".
  Changed: `src/` (08b, 08g, 11, 20, 31, page.html), `index.html`, `tests/` (check.py, three fingerprint files), README and notes. Waiting for Kyle to try it and say yes; do not push it to `main` before that.
- **Branch `claude/project-thread-fs8sop` (PR 1), from the same commit: the lightning review (R4b), notes and pictures only.** Kyle chose to leave it unmerged: ask before merging. Every holiday branch changes this section of `HANDOVER.md`: when merging, keep every branch's bullet.
- **Branch `claude/project-thread-8jeg1q`, from the same commit: the Platonic solids (phase 23), app code.** Step 1, the Solid view (look, turn, save a picture), is built: `src/js/07c-solid.js`, plans `reviews/23-solids-plan.md` and `reviews/23-solids-step1-plan.md`, CODE-NOTES "Phase 23 step 1".
  Reviewed, fixed and checked in full. **Next:** Kyle tries it (a copy of the built `index.html`). Do not push it to `main` before Kyle's yes. Then step 2 (draw on it) and step 3 (paper kit, agreed).
- **Branch `claude/project-thread-jyccra`, from the same commit: phase 20 (explainers and the classroom): the plan, and step 1 as app code.** `reviews/20-explainers-plan.md`, `reviews/20-panel/`, and `mockups/explainers.html` (six moving explainers in three voices; open it in a browser).
  Kyle chose the plain voice on 2026-12-25. Step 1, the six explainer cards, is built: `src/js/42-explain.js`, brief `reviews/20-explainers-step1-plan.md`, CODE-NOTES "Phase 20 step 1". Also changed: `src/` (07b, 28d, 35, page.html), `index.html`, `tests/check.py`.
  Paused 2026-12-25 at 3 pm, as Kyle asked. Its own checks and the nearby parts pass; the whole `check.py` was not run. **Next:** review by hand, a picky look by a fresh agent (rough stair edges in the pictures, card size on phones, the thin flip), one fix pass, credit for de Bruijn in Further reading, the full `check.py`, then Kyle tries it. Do not push it to `main` before Kyle's yes.
- `git log --oneline 6264b63..origin/main` shows whether any has been merged since, and anything else that landed.
- **How to sync without losing local work:**
  1. `git status` and `git stash list`, then `git fetch origin`, then `git log --oneline origin/main..main` (commits only on this computer) and `git log --oneline main..origin/main` (commits only on GitHub).
  2. Nothing uncommitted and no local-only commits: `git switch main`, `git pull --ff-only`.
  3. Uncommitted work: commit it on a branch of its own first. Local-only commits on `main`: `git merge origin/main`, and tell Kyle what was merged.
  4. Never `git reset --hard`, `git clean` or force-push to get in line. `research articles/` is meant to be only on this computer: leave it and never commit it.
  5. If a merge touched `src/`, run `python build.py` and the checks.

## Where things stand
- **Everything is on `main` and live** on GitHub Pages, R4a included (pushed 2026-12-23).
- **Live this weekend:** photos in tiles; the **Curved** view (one centre, two centres, rings, ball, Circle Limit disc); **Further reading**; **strips, step 1** (Hop and Step, with a free top and bottom).

## Where things stand
- **Everything is on `main` and live** on GitHub Pages, R4a included (pushed 2026-12-23).
- **Live this weekend:** photos in tiles; the **Curved** view (one centre, two centres, rings, ball, Circle Limit disc); **Further reading**; **strips, step 1** (Hop and Step, with a free top and bottom).
- Working rules in short: one phase at a time; Opus plans and tests by hand, one Sonnet builder builds; all checks before a push; never push until the owner has tried it and said yes.
- **Usage:** the owner said on 22 Dec that the limit had a full reset, and asked for parallel work where jobs do not touch the same files.

## First, two small ones (owner, 2026-12-21; ROADMAP "Added 2026-12-21")
1. **I16, gradients easier to colour: built and pushed 2026-12-21.** CODE-NOTES "I16".
1b. **I16b, gradients opened again** (double-click with Select, Edit gradient): built and pushed 2026-12-21.
2. **I15 step 1, a Text tool: built, picky-artist pass and one fix pass done 2026-12-22, all 1,956 checks passed, pushed 2026-12-22.** CODE-NOTES "I15 step 1". Weak: Fit tile uses the tile's surrounding rectangle; Round looks like Plain on Windows; Text is hard to find on a phone. **Next: strips, below.**

## In hand (2026-12-23)
- **Phase 20b step 1 (the edge explains itself): built 2026-12-24, not pushed**; the owner has not tried it. CODE-NOTES "Phase 20b step 1", plan `reviews/20b-edges-speak-plan.md`.
Fix pass after a fresh tester (2026-12-24), committed, not pushed:
- Done: 1 false "back"; 2 Get mine back stays (`#mineBack`, `17-interface.js`); 3 true "nothing moved"; 4, 5 no second arrow
  on Curved views; 7 arrows when a mirror side is nearer; 8 arrows linger 2 s with the first line (all `11b2-push-arrows.js`).
- Open 6: `CODE-NOTES.md` and `reviews/20b-edges-speak-plan.md` still say the wrong thing about the tour (arrows DO show there; no text).
- Open 9: Grow/Carve dot is put on the edge in code (`onEdge`, 11b2) but has no check; flashing tiny tabs on mirror-edge drags not looked into.
- Open 4: no working check for the disc's single arrow (`tests/check.py`, phase 20b); look at it by eye.
- Open, no check: tour arrows, arrows on strips (a try found none on p1m1, p2mg, p2mm: may be mirrors only), Get mine back with a photo, square to triangle, Carve.
- Not run since: every part except `phase 20b`; drag timing (`tests/bench_real.py gpu`); `CODE-NOTES.md` not updated for this pass.
- **Order now (2026-12-24):**
  1. **Tour (phase 24):** built and the newcomer's 13 findings fixed, pushed 2026-12-24.
  2. **"Your picture" (phase 19c): built, fix pass and pushed 2026-12-24; full checks 2,734 passed.** The owner has not tried it yet. CODE-NOTES "Hidden 3D pictures: Your picture".
     Known, left alone: shadows and colours close to the background; no painting by keyboard; on an upright phone the box and the preview are not both in view; never tried with real photos; a second tab keeps the last one's shape.
     Outline drawings are filled by themselves (Fill holes shows on). So is a thin ring (wall under about 9% of its width); switching Fill holes off keeps the hole.
  3. Owner, 2026-12-23: "push them both live once the checks pass" (each after its own fix pass and full checks).
- **Strips step 2, all seven kinds: pushed 2026-12-23** (the owner, before going to work: "just push stuff as you deem fit"); the owner has not tried it yet. Picky look and fix pass done; full checks 2,183 passed (two parts needed their second run: a loaded computer). To try: Repeat, Strips; push tops; paint a letter; Fit after a tall spike. Weak: three long Carve strokes can cut Sidle and Spinning jump into islands; on a sideways phone a strip's top opens under the bars.
- **R4a, every pen point and tiles without hairlines: built, tried by the owner ("looks great!") and pushed 2026-12-23.** Full checks 2026-12-23: 1,977 passed, 2 failed; both were the intended change at tile edges (old paintings: no changed pixel further than 1.5 px from an outline; reference re-recorded, the filled-tile limit reworded) and both parts pass now. The never-repeating editor keeps its hairline (CODE-NOTES R4a).
  To try: draw fast curves and straight lines with the pencil, Rope and vine; zoom in where tiles meet.
- **Strips with no height limit: built and pushed 2026-12-23 (owner: "Push them live"); full checks 2,277 passed** (plan `reviews/18d-strips-height-plan.md`, CODE-NOTES "Phase 18d, strips with no height limit"). Picky look and fix pass done. To try: Strips, Hop, one long drag up; Fit; push again; paint the tip; Undo. Weak: repeated pushes on one tip make thin ragged spikes; one Smooth step shortens thin spikes a lot.
- **First-time tour (phase 24): built 2026-12-23, fix pass and pushed 2026-12-24 (owner: "push them both live once the checks pass"); full checks 2,641 passed** (plan `reviews/24-tour-plan.md`, list `reviews/24-tour-fixes.md`, CODE-NOTES "Phase 24"). The owner has not tried it yet. Not tried: a real phone, a screen reader.
- **Planned, not started (owner, 2026-12-22):** the lightning review, `reviews/R4b-lightning-review-plan.md`; before phase 21 (owner agreed 2026-12-23).

## Waiting for the owner (2026-12-22, all merged on `main`, no app code)
- **Hidden 3D picture (19b): built and pushed 2026-12-23 (owner: "push it live once the checks pass"); full checks 2,611 passed** (CODE-NOTES "Hidden 3D pictures"). Needs the owner's eyes: Share, Hidden 3D picture, See it full screen. Not tried: a real phone, real eyes, printing.
  Known: long words bend the pattern strongly (most with Deep); a design turned to an angle gets turned level; shapes are small on upright phones; never seen by real eyes in the app or on paper.
- **Paper bauble (22): built 2026-12-25 on its branch (above), not on `main`.** To try: Share, Paper bauble, Save sheet, print at 100% on card. Nothing has been printed or folded in real card. Weak: the preview in the window is small; the pattern gets very fine in the middle of the two flat ends; saving takes 4 to 5 s.
  Full checks in the cloud: the failures left (two card-name checks on a phone, and now and then a reload or autosave check) also fail on unchanged `main` there; none are the bauble's. Run them all once more at home before it goes live.
- **Maths review (R4):** `reviews/R4-maths-review.md` and `reviews/R4-wider-search.md`. Suggested first: every pen point, tiles without hairlines, then the push trial page (section 7). The owner's PDFs are in `research articles/`: never commit them.
- **Before building on the spectre rules:** compare `21-spectre-layout.js` with Craig Kaplan's `spectre.js` (licence, credit).

## Then: strips (phase 18d, `src/js/02e-grid-strip.js`, plan `reviews/18d-strips-plan.md`, CODE-NOTES "Phase 18d step 1")
How it works in one line: a strip is an ordinary repeat whose rows are kept apart by cells of "air", and only row 0 is shown.
1. **Step 2, the other five kinds:** built (above), with the Fit repair and the reworded limit sentence.
2. **No height limit:** built (above).
3. **Step 3, rings and long pictures: built and pushed 2026-12-23 (owner: "push it live once the checks pass"; not tried by the owner yet); full checks 2,508 passed** (CODE-NOTES "Phase 18d step 3"). To try: Repeat, Strips; push a top; **Curved** (Tiles round, Tops inside); Share, **Long strip**. Picky look and one fix pass done. Known, left alone: the turn knob is on the wrong side after typing words (older, all Rings); the outer half of the gradient knob is at the edge (flat strips too); Push options cover the ring on a sideways phone; thin tiles on tape for tall designs; pushed tops are stair-stepped; the mm of an absurdly long picture is 0.1% off. Curves, Two tiles, Fit my shape, Eight characters, Take it apart, 3D and the print kit are closed on strips with a plain sentence; open them one by one where it makes sense.

## After that (order agreed with the owner; details in ROADMAP "Next ideas agreed")
1. **Phase 19, Magic Eye pictures.** First a test picture (a cat hidden in the cats) that only the owner can judge by eye.
2. **Phase 20, explainers and the classroom.** Planned 2026-12-25 with a panel (`reviews/20-explainers-plan.md`); waiting for the owner's yes.
3. **R4, the maths review.** Our own list of the app's maths, a big literature search, then trials. The owner fetches the PDFs we cannot open. Start it on a fresh weekly limit.
4. **Phase 21, a livelier disc.** A "how many meet" slider, flowing between arrangements, swirl.
5. **Phase 22, the bauble kit:** built, waiting for the owner (above).
6. **Later:** I15 step 2 (text as outlines), photos that bend with the tile (phase 12 version B), the rest of phase 16 (two tiles of the same shape), more fine square kinds (a Kepler octagons pair, diagonal mirrors for pairs), chapter 2: three tiles.

## Known weak spots
- **Pattern brushes:** Piano, Tape measure and Rope break up on slow, shaky strokes (always did; found 2026-12-23). A calmer path under the brush would help.
- **Disc:** a soft smudge at the very middle in Many meet (about 33 px); tiles near the rim are too small to work on; Fish is stretched 4 to 8%. Curves and gradient handles beside a doubled corner were not looked at.
- **Ball:** opens at the flat zoom, not fitted between the bars as the disc is.
- **Spiral:** tools are coarse near the centre; about 30 frames a second without a graphics card. One tile, Metamorphosis and Follow the thread go back to the flat pattern.
- **Spectre:** the patch runs out when zoomed right out.
- **Print kit:** pushed tiles fall back to row packing (about half as many per sheet).
- **Holiday designs:** weakest are Balloons (plain) and Easter eggs (big paint squares).
- **Never tested:** a real phone, browsers other than Chromium, 3D files in a slicer.

## Build and check
1. Edit `src/page.html` and `src/js/NN-*.js`, never `index.html`; then `python build.py`.
2. While working: `python tests/check.py word` runs the parts with that word in their title (`--list` shows them).
3. Before every push: `python tests/check.py` (about 9 minutes on this computer; longer while a game is running, then use `CHECK_WORKERS=4`). Do not edit files while it runs.
4. Timings: `tests/bench.py`, `bench_real.py`, `bench_fine.py`, `bench_finesq.py`, `bench_spiral.py`. Compare only runs from the same computer.
5. A new computer needs `pip install playwright` and `playwright install chromium`, and perhaps one `--record` run on an unchanged checkout (see CLAUDE.md about golden files).
6. **Flaky parts** (fail now and then in a full run, pass alone): "never repeating: a reload comes back to it", the two "changed keys" parts, the two stamp parts ("stamp and its painting after a reload", "your stamps have a row of their own"), and the Follow the thread part (P11). Re-run a failing part alone first.
7. After a push the live page follows in about a minute. To be sure, compare it with `git show HEAD:index.html` (ignore line endings).
