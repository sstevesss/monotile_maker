# Phase 19a: Magic Eye test pictures

Made by `python tools/make_magic_eye_test.py` (needs Playwright, Pillow, numpy). `--check` only re-checks the PNGs here.
Nothing in the app was changed. Phase 19 goes no further unless the owner likes these by eye.

| File | What differs from number 1 |
|---|---|
| `1-cats-gentle.png` | (the base: repeat 128 px, 10 px shorter on the cat, soft edge) |
| `2-cats-deeper.png` | 16 px instead of 10 |
| `3-cats-gentle-speckle.png` | light speckle that repeats with the strip |
| `answer-the-hidden-shape.png` | the hidden shape |

## How they are made
- The strip is the app's own `render()` of the Cats starter, view turned -15 degrees so the rows are level. The repeat is
  two cats wide, because the two colours in a row take turns.
- Built outwards from the middle of each row; each pair of points the eyes join gets one colour. The distance is read
  from the depth midway between the two points. Four steps per pixel sideways.

- The placement of pattern and shape (`ROW_DOWN`, `ALONG`, `SHAPE_UP`) was picked from 192 tries: borders between rows of
  faces, and the share of eye area stretched or squashed down from 9.4% to 5.5%. This depends on the pattern and the
  shape, so 19b would have to search again for each picture, or accept it.

## Things learnt (for 19b)
- The repeat must be the colour repeat, not the shape repeat. The script compares a second repeat with the first
  (0.007 of 255 apart now; 134 when the cats were twice too wide).
- A soft edge warps the pattern much less than a sharp one (2.5 px was tried and dropped: hooked outlines, rectangular eyes).
- Warping at an edge is copied into every repeat further out. That is how single-picture stereograms work; a busy or
  speckled pattern hides it, flat cartoon faces show it.
- Flat colour carries no depth: about a fifth of the picture has nothing for the eyes to hold without speckle.
- Cats has a half-repeat look-alike (the same face, other colour). The check's wide search finds the right distance
  almost everywhere, but a person's eyes may still lock on to the wrong one.

## Verdict
2026-12-22: the owner tried the test pictures and said "Looks good". The gate in ROADMAP phase 19a is passed; 19b is not started.
Best by eye: `1-cats-gentle.png` (no speckle, the shallower depth). For 19b: start at about 8% of the repeat (10 px of 128), soft edge, speckle off by default.
Owner, 2026-12-22: "can you include options to toggle them?" Read as: the 19b maker lets people change these, with the values above as the starting point: speckle on/off, how deep (the roadmap's slider), soft or sharp edge.
Owner, 2026-12-22, asked whether pictures show in the app so people can zoom to line up the dots without printing. Answer given: 19b shows the picture on screen, full screen, with a size control so the dots can be set 2 to 3 cm apart; saving stays optional.
Owner, 2026-12-23: "both deeper and gentle speckle work really well", and wants a toggle when making one: **Gentle, Deep or Speckled**. So all three test pictures are good; the values are those of pictures 1, 2 and 3 above. Deep with speckle together was not tried.
