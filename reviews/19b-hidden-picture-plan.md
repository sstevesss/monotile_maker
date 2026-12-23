# Phase 19b: the hidden 3D picture maker (plan, 2026-12-23)

Owner: "Start Magic Eye". Earlier: a switch **Gentle / Deep / Speckled**; the picture shown full screen with a size control, so that nobody has to print. Read first: ROADMAP "Phase 19", `mockups/magic-eye/NOTES.md`, `tools/make_magic_eye_test.py` (the maths the owner's eyes approved).
**Name in the app: "Hidden 3D picture"** ("Magic Eye" is a company's brand name: only a search word in Find anything, with stereogram, autostereogram, 3D, hidden, illusion).

## What the person gets
Share, a new kind **Hidden 3D picture** ("Look through it and a shape floats out"), tiles editor only:
- **Hide**: Your tile, Heart, Star, Cat, A word, Draw it. (A word: a box, up to 12 letters. Draw it: a small pad with one thick round brush, Undo, Clear; mouse, finger, pen.)
- **Look**: Gentle (start), Deep, Speckled.
- **Size**: This screen, A4 or Letter, upright or sideways (300 dpi), Square post.
- Preview = the real picture made small, with **Show me** (press to see the hidden shape over it, press again to hide).
- Buttons: **See it full screen**, Save picture.
**Full screen view**: a window over everything (real full screen where the browser allows it, else the whole page). The picture, two dots above it, and one low bar: **Dots apart** (slider), Look, Show me, How to look, Close. The bar fades while nothing moves. "How to look", shown the first time: "1. Sit about an arm's length away. 2. Look through the picture, as if at something far behind it, until the two dots become three. 3. Hold that, and let your eyes slide down: a shape floats in front. Make the dots 2 to 3 cm apart with the slider." and "If the shape looks sunk in instead of floating, your eyes are crossing." and "Some people cannot see these, and that is normal."

## The maths
1. **The repeat.** Among the shifts that bring the picture back, colours included (what `spTable().good` tests; test shifts of every op that is a pure slide, not only whole G.W, G.H), take a short one V as the sideways direction and turn the view so that V is level. Prefer the direction nearest the view the person has now when lengths are about equal (within 15%). Under about 1.2 tiles wide: use a multiple. Say which was chosen in CODE-NOTES. The strip is `render`ed once: P wide, picture high, and must join left to right (measure as `seam_report` does).
2. **P**: 25 mm on pages (295 px at 300 dpi), W/8 on the square; on screen the slider, 60 to 150 CSS px, starting at 94 (about 2.5 cm), at most W/5 on a phone. Work in device pixels: never let the browser resize the picture.
3. **Depth**: the repeat is shorter by d = 10/128 P where the shape is (Deep 16/128), edge softened by a Gaussian of 6/128 P. Speckle as in the script: grains of 2 px (at 128) that repeat with the strip, dark 13%, light 18%, 10% each.
4. **Linking**, from the middle outwards, distance read at the point midway (as the script). Preferred to copying colours: carry the *place in the strip*. place(x) = place(x - s) + P, with x - s read between two pixels, starting from place(x) = x in the middle; then each pixel takes its colour from the strip at that place, averaged over the width it covers. No colour is copied twice, so nothing blurs and no four-fold width is needed. Check it against the script's picture on Cats, and against `check()`.
5. **Shape size**: at least 1.2 P clear on both sides, about 80% of the height at most. Parts thinner than about 0.35 P get lost: for a word or drawing too thin for the size, say "Thin parts may not show: try a shorter word" (or "a thicker drawing").
6. **Too plain**: measure how much of the picture has something for the eyes to hold (sideways change within a window of 21/128 P). Below a limit you set by trying at least ten starters: "This design is quite plain. Speckled will be easier to see.", with a button that switches it.
7. **Where the pattern lies**: optional, last. Try about 12 placements on a small copy, take the one with least stretching of detailed places. Keep it only if it lowers the stretching by a quarter and costs under 200 ms.

Closed, with a plain sentence: strips (a single row; later "floating rows") and the never-repeating tab (no repeat). Night tiles, two tiles, exact patterns, photos (wait for `picsPending`), text and Stretch must work. Drawn from the flat pattern whatever the view.

## Rules
- New file `src/js/32d-hidden-picture.js`; the export window calls it, as it does 32c. Settings kept with the other export settings (`xKeep`), read strictly; the drawing is kept as a few whole numbers. Nothing in the design or its files.
- Saved name `monotile-hidden-heart-A4.png`; `pngSized` (32c) for pages. The dots are part of the picture.
- MOVERS, keys wait, focus stays inside, Esc closes; tooltips on every control; 44 px targets on phones; reduced motion: no fading.
- **Credit in the same step**: comment by the code, README and Further reading (page.html about 1153), "Ideas this app builds on": *Displaying 3D Images: Algorithms for Single-Image Random-Dot Stereograms*, Harold W. Thimbleby, Stuart Inglis and Ian H. Witten, 1994 (IEEE Computer 27(10), 38-48), https://researchcommons.waikato.ac.nz/handle/10289/47. "If you want to know more": *Autostereogram*, Christopher W. Tyler and Maureen B. Clarke, 1990, https://doi.org/10.1117/12.19904. Checked by search 2026-12-23. The 1994 paper prints a program: do not copy or port it.
- Speed: full screen 1920x1080 in under 300 ms, moving the slider stays live (a coarse picture while dragging is fine), A4 under 4 s with the window not frozen for more than about a second at a time.

## Proof (new part "hidden 3D picture")
1. Depth worked back out of the finished picture, as `check()` does, for each shape and look on Cats and four other designs (one plain, one sixfold, one two-tile, one with a photo): median error under 1 px at 128, shape and background read rightly above 95% clear of the edge where there is detail.
2. The strip joins; every row with no shape in it repeats exactly.
3. Real mouse: every control, full screen and back, Esc, slider, Show me, drawing pad, a word; phone upright and sideways.
4. Settings remembered; damaged ones ignored; design and Undo untouched; page size read back from the PNG.
5. Strips and the other tab say their sentence. Other exports unchanged.
Pictures `reviews/shots/hidden-*.png`: heart, word, own tile, cat with each look, full screen, phone, Share window. Look at each enlarged: torn or hooked outlines, blur, the join, the dots level and P apart.

## Order (commit after each, local only)
(a) maths and check; (b) Share window; (c) full screen view; (d) placement, credits, notes, pictures.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
