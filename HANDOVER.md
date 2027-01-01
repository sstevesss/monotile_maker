# Handover (2027-01-01)

Start here in a new conversation. `CLAUDE.md` is loaded by itself and has the rules; this file says where things stand and what is next.
Detail: `CODE-NOTES.md` (how everything works), `ROADMAP.md` (the owner's words, decisions, phases; finished ones in `ROADMAP-DONE.md`), `reviews/` (plans).

## Pushed live 2026-12-31 (owner: "push the update live"): everything joined
The owner is back. All cloud branches of 24 and 25 December plus this computer's own work are merged, locally only, on branch **`all-together`** (folder `.claude/worktrees/all-together`), cut from local `main`.
Local `main` = live `origin/main` (`724e0ba`, Solid view) + phase 20b step 1 (arrows, Get mine back); all of it went live together on 2026-12-31. The table says what the owner had not tried by then.
| What | Came from | State |
|---|---|---|
| Three repairs (Smooth step keeps two tiles their size, shorter links, glow on iPhone) | `...-jsyd3e` | Its notes say the owner said yes on 25 December |
| Quicker sums | `...-avasbu` | Not tried by the owner |
| Workarounds replaced (R5) | `...-1f2yo3` | Not tried; what is left: `reviews/R5-workarounds.md`, two need the owner's choice |
| Solids: every tool but Follow the thread, freer turning, speed (23 step 2, finished) | `...-8jeg1q`, then `solids-tools-885a13` | Not tried. Weak: cramped on phones; slow without a graphics card. Owner to choose: glide after a swipe, Ball rolling the same way, pace |
| Paper bauble (22) | `...-6a3rw7` | Not tried; needs one paper test |
| Explainer cards (20 step 1) | `...-jyccra`, then `explainers-a82c5b` | Owner: "neat"; then asked instead for an animation of how the tile gets to each other tile: built 2026-12-30 (`43-show-how.js`, plan `reviews/20c-show-how-plan.md`), live, with the sitting cat as its sign. "Moved how?" tried and scrapped by the owner |
| Paper solid, cut and fold (23 step 3) | `solids-paper-250c13` | Not tried; nothing folded in real card. Test sheet `mockups/paper-solid-cube-pinwheels-a4.pdf` |
| Livelier disc: How many meet slider, opening from the middle (21a, 21b) | `livelier-disc-df47c7` | Not tried; plan `reviews/21-disc-plan.md`. Swirl (21c): advised against. Owner to choose: stop the slider sooner? |
| Arrows, why nothing moved, Get mine back (20b step 1) | this computer | Not tried; plan `reviews/20b-edges-speak-plan.md` |
- **Full checks on the joined copy (2026-12-30, `657adc6`, with the "?" animation and the sitting cat): 3,117 passed, 763 s.** One part failed once and passed alone ("holding a tool's key uses it only while held": it depends on timing). Pushed 2026-12-31.
- **Owner tried it 2026-12-30:** disc "really cool", cube turns well, paper solid "adorable", Get mine back works. Fixed after it: the tetrahedron stood still after the cube; no arrows when a push began deep in the tile. Parts run since: phase 20b, explain, command, tour, solid view, tooltip, all passed. Tried the "?" animation too: liked it; asked for a sign other than the bent arrow and no popup at the end; both done (the sitting cat, chosen from the panel's drawings), the last version not tried yet.
- `timeout` in front of a check or timing kills the browser and shows as "Page crashed" or "Target crashed": not a fault of the page.
- Not merged: `...-fs8sop` (PR 1), the lightning review R4b, notes and pictures only: the owner chose to leave it. Its answer: Circle Limit in any shape is worth a phase; more disc arrangements yes, with a short formula; nothing else needs it.
- Papers: all nine the owner fetched are in `research articles/`. Read: de Bruijn I and II, Thomas and Hann, Chang and others. Still to read: Thimbleby (check the hidden 3D pictures), then Frisken, Milenkovic, Chen and Weber, Sederberg.
- Never `git reset --hard`, `git clean` or force-push to get in line. `research articles/` stays on this computer and is never committed.

## In hand (2026-12-31)
- **Clean edges: pushed 2026-12-31 (owner: "push it live once the checks pass").** New tiles start with Smooth edges at 8 (it was 0, the whole cause of the staircase), fills follow the edge. Plan `reviews/20h-clean-edges-plan.md`, CODE-NOTES "SMOOTH_START". Full checks on `d398247`: 3,271 passed, 1,270 s; "P8: hold to straighten" failed in the run and passed alone 3 of 3 (timing).
  The owner had not tried it. Weak: an old stepped design that changes its repeat keeps its steps; several pushes in a row on a tile with 20 fills show about 25 ms later; a fill saved before today does not follow the slider alone; a thin rim left bare at the edge (under two cells) gets filled after a push. Not tried: PNG at high size, print kit, a real phone.
- **Feature map: built 2026-12-31** (`features/map.json`, `tools/feature.py`, `FEATURES.md`; plan `reviews/25-feature-map-plan.md`), and a must in CLAUDE.md (owner). Every node checked against the code. Three blind tests, 36 questions: 26 full answers, 6 partial, 4 not found, none wrong. Later (owner): a chart with linked points for a talk; the data is ready for it.
- **Three faults the map found, fixed and pushed 2026-12-31** (owner: "Fix all three", "Push it live"; full checks on `281be38`: 3,279 passed, 1,447 s): Reset to roundest keeps the old design in My designs, the painting follows a push with "one piece" off, the welcome tooltip.
- **Crisp straight sides: pushed 2027-01-01** (owner tried it: "very clean, i really like the crispyness and the alignment showing up"; then "Check, then push live"; full checks on `a692215`: 3,302 passed, 646 s). Plan `reviews/26-crisp-edges-plan.md` (branch and folder `crisp-edges`). Straight lines switch, pull with guides, paint carried by the exact outline, Sharp straightens the two lines beside a point.
  **Second push the same day, 2027-01-01 (owner: "Push it live"; full checks on `612e342`: 3,324 passed, 562 s):** a push keeps any curve, so untouched straight sides stay exact (`11f-curve-push.js`), takes hold beside a turning point, bends without barbs; stamps in a fill without slivers; the yellow highlight follows the curve; a tap that closes a panel leaves no mark; no empty Undo steps in Curves; "Strip: mirrors, half turns" renamed. The owner has not said whether the bold S from the middle of a side feels right. Left over: the end of `reviews/26-crisp-edges-plan.md` (fringes along painted lines in a fill first). Grow, Carve and Smooth step still drop the curve, and say so.
  **Next:** step 2, black points that move along dashed lines (owner: "i love the dashed lines personally"), painting stretched along with it, prove the paint first; then Curves on strips and phase 26 Pentagons (ROADMAP "Added 2027-01-01").
  Weak: two browser crashes in a timing script, cause not found, not seen again in 131 hard drags; one catch still jumps about 6 px; not tried on a real phone.
- Idea from the map's test: no export repeats without a seam (fabric, wallpaper).
- CLAUDE.md was cut down on 2026-12-31: the code rules are in `.claude/rules/app-code.md`; `.claude/settings.json` refuses hand edits of `index.html` and asks before every push.
- **Livelier first screen and better surprises: pushed 2026-12-31 (owner: "Push it live").** Plan `reviews/20g-first-screen-plan.md`, CODE-NOTES "44-first-screen". Newcomer's look and one fix pass done; full checks on `9acaaa8`: 3,256 passed, 1,066 s.
  Weak: surprises are alike (only Ribbon, Cushion and Octopus; Zigzag and Cookie left hooks); an eye still swells while a push is being dragged and snaps back on release (the drag preview bends the whole picture); about 3 in 60 keep a tiny nib. Not tried: a real phone, other browsers.
- **Visitor fixes: pushed 2026-12-31 (owner: "push it live once the checks pass").** A change of repeat keeps the old tile in My designs (Fit my shape too), Get mine back lasts five edits, hidden outlines stay out of saved pictures, words in empty character boxes, "With flips". Plan `reviews/20f-visitor-fixes-plan.md`, CODE-NOTES "Fixes after the three visitors". Full checks: 3,226 passed on `ff2a22a`, 816 s; "while pushing, the painting bends with the tile" (tpgg) failed first in two full runs running and passed alone both times: look at it.
  The owner had not tried it. Weak: the eight characters still replace the shape in the same entry (Undo or Go back only); after a reload, going back to a kind gives a fresh tile (the work is in My designs); a very hard push on never-repeating sides pinches corners into an X (nothing crosses).
  What is left of the visitors' list: ROADMAP phase 20.
- **Cut-out tiles (phase 20 step 4a): built and pushed 2026-12-31 (owner: "push it").** Share, Cut-out tiles: a two-page PDF. Plan `reviews/20d-cut-out-sheet-plan.md`, CODE-NOTES "Phase 20 step 4a". Picky look and one fix pass done; full checks on `fe08b77`: 3,182 passed, 533 s (after it one wording change, own part run). It also puts right words in the "?" show, which said "slide the other way" for slides that are not opposite.
  Weak: painted sheets use one colouring only (all Cats orange); arrows cross small cats on exact shapes; nothing printed or cut out; painted exact shapes not checked place by place.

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
  Its open list was worked through by the explainers thread (CODE-NOTES "Phase 20b step 1"). Left alone: the disc keeps one arrow; small tabs flash while a mirror side is pushed (older).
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
3. Before every push: `python tests/check.py` (18 to 24 minutes on this computer on 2026-12-31; longer while a game is running, then use `CHECK_WORKERS=4`). Do not edit files while it runs.
4. Timings: `tests/bench.py`, `bench_real.py`, `bench_fine.py`, `bench_finesq.py`, `bench_spiral.py`. Compare only runs from the same computer.
5. A new computer needs `pip install playwright` and `playwright install chromium`, and perhaps one `--record` run on an unchanged checkout (see CLAUDE.md about golden files).
6. **Flaky parts** (fail now and then in a full run, pass alone): "never repeating: a reload comes back to it", the two "changed keys" parts, the two stamp parts ("stamp and its painting after a reload", "your stamps have a row of their own"), and the Follow the thread part (P11). Re-run a failing part alone first.
7. After a push the live page follows in about a minute. To be sure, compare it with `git show HEAD:index.html` (ignore line endings).
