# Phase 19c: "Your picture" in the hidden 3D picture (plan, 2026-12-23; build after the tour, phase 24)

Owner: "would it be hard to implement a 'import your image' option for the magic eye puzzle and have the app extract the outline of the image?", then "Build it after the tour". Told then: works very well for see-through files and dark on white, usually for a photo of one thing on a plain background, poorly for busy photos, where the person fixes the shape with the brush; only the outline floats, no features inside.
Read first: `src/js/32d-hidden-picture.js` whole, CODE-NOTES "Hidden 3D pictures", `photoPrepare` (08k 199: how a file is opened, turned the right way up and refused).

## What the person gets
**Hide** has a seventh choice, **Your picture**. Under it: **Choose a picture** (also drop a file on the window, or paste), then a box showing the shape found, solid, over a faint copy of the picture, with:
- **How much** (slider): takes in more or less of the picture. Starts at the app's best guess.
- **Swap**: the shape and the background change places.
- **Add** / **Rub out**: a round brush on the shape itself, with a size slider; **Undo**; **Start again** (back to the guess).
Preview, Show me, full screen and saving as for the others. Nothing leaves the device; say so in the tooltip of the button.
Sentences: nothing found or nearly everything: "The app could not find a clear shape. Move How much, or paint it in with Add." Thin parts: as now, with "Try a bolder picture, or thicken it with Add." An unreadable file: the same sentence as for photos in tiles.

## Finding the shape
Worked at 256 px on the longer side.
1. See-through file (over 2% of the points clearly see-through): the shape is what is not see-through. How much moves that limit.
2. Otherwise the background is what the rim looks like: up to four colours found from a band along the edge, each point's difference from the nearest of them (a colour difference that suits the eye, not plain RGB), the limit chosen from the histogram (the point that best parts it in two: Otsu 1979; **credit it if used, link checked**). Background must be joined to the rim, so a white eye in a dark cat stays in the shape: that also fills holes. A real hole (a mug's handle) can be rubbed out.
3. Clean: specks under about 0.5% of the box dropped, little notches closed, the edge smoothed a little. Keep several big parts (two birds).
4. Fit: cut to the shape's own rectangle, then sized like the others (`hpShape`). Hand strokes are kept apart from the guess, so How much can still be moved after painting.
Under 100 ms for a guess, so the slider is live.

## Keeping it
The choice as `hide:'picture'`. The shape itself (not the picture) once per device, run lengths in a short text, in a key of its own (`monotile-hidden-picture`, listed in CODE-NOTES "Saving"), at most about 20 kB; read strictly; storage full: it just is not remembered. Never in the design, files or links. After a reload the shape is there, without the faint picture; How much is then off and the brush still works.

## Proof
Test pictures drawn by the check itself: see-through star, black cat on white, white on dark, a coloured thing on a soft gradient, one with noise and JPEG marks, a ring, two parts, a thing touching the edge, a photo turned by its EXIF mark, a huge one, a tiny one, a broken file, an empty one. Shape overlap (shared area / joined area) above 0.95 for the clear ones, stated for the rest; the depth read back from the finished picture as for the other shapes. Real mouse and touch: choose, drop, slider, Swap, Add, Rub out, Undo, Start again, reload, another design, phone 390x844. A photo in the design plus a picture hidden. No network request is made.
Also try six real photos of your own making or from the repo with a clear licence; never fetch pictures for this without the owner's word. Say plainly how the busy ones do.
Pictures `reviews/shots/hidden-picture-*.png`, looked at enlarged.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
