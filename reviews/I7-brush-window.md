# I7: the Make a brush window, rethought

Owner (2026-12-14): "since you can already pick and move objects you should also be able to resize and rotate them"; "could we allow negative gap values so the elements overlap?
and could we also have the option to toggle the pivot points as high contrast little dots so people can see where the bend will occur in their brush as they're using it?"

Three sub-agents started from a list of what the window can do today, answered on their own, then read each other and answered again: a digital illustrator, a beginner (who used the
window before reading anything) and a developer (who read the code). Nothing here is built yet.

## Found on the way
- Escape closes the window and the drawing is gone for good (checked: true). Clicking outside does not close it.
- A gap of -100 would freeze the page (the copies would never move along the line). -80 is safe: about six times the copies of a +20 gap (247 against 42 on one test line).
- "Move" moves the whole piece, not one part. Both the beginner and the illustrator were caught by it.
- A new brush paints at the size and in the colour in hand, so a first try can come out tiny and black.

## All three agree
1. Never lose the drawing.
2. Select: click a part, drag to move it, corners resize (proportions kept; Shift lets go), a round knob turns it, Shift+click picks more, empty space lets go, Delete removes. "Move all" is its own button.
3. Duplicate; later copies lie on top; gap down to -80; a bigger drawing area.
4. Dots off until asked for, one switch for the window and for painting. Repeat and Stamp: a dot in each copy's middle, where it really turns. Bend: the line down the middle and a dot where each copy
   begins and ends. Nothing hinges inside a bent piece, so dots there would not be true.
5. Outline-only shapes (rings, so chains). Not a "next copy goes under" switch: all three dropped it.
6. Plainer names. Not: layer panel, point-by-point curve editing, blend modes, photos.

## Not agreed, and the session's pick
- Line thickness when a part is resized: grows with it (beginner, developer) or stays (illustrator). Pick: grows; stretching one way leaves it alone.
- Side handles that stretch one way: yes (illustrator), a bonus (beginner), filled shapes only (developer). Pick: yes, lines keep their thickness.
- Dragging from empty space: a selection box (illustrator) or nothing (the other two). Pick: nothing; pieces have few parts and Shift+click is enough.
- Spin copies (3, 5, 6 or 8 round a middle, a flower from one petal): lasting (beginner, illustrator) or a novelty (developer). Pick: build it, in the second step.
- Make seamless (slide the piece so the join sits in the middle): illustrator's fourth, developer's "only the first time". Pick: second step.

## Order
1. **Step 1**: the drawing is kept (closing and coming back finds it again), Select with handles, Duplicate, forward and back, Move all, gap to -80, the dots switch, a bigger drawing area.
2. **Step 2**: outline-only shapes, Spin copies, Make seamless, a few ready-made shapes, plainer names, a "saved" message, a sensible first size.
3. Maybe: the preview on your real tiles; tight, medium and loose curves side by side; the piece as a mirrored copy shows it.
