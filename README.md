# Monotile Maker

A browser tool for sculpting tiles that cover the plane with no gaps or overlaps.

It is a single file, `index.html`, with no dependencies. Open it in a browser to use it.

The code is kept in small pieces under `src/`; `python build.py` glues them back into `index.html`.
Edit `src/`, then rebuild.

## Features

- Push, grow and carve a pixel tile, then smooth it step by step
- Slide, half-turn, quarter-turn and mirrored (glide) repeats, in one-tile or two-tile mode
- Two-tile starting pairs: checkerboard, big and small squares, octagon and square, circles and stars, wavy strips
- Aperiodic mode: the spectre with a draggable edge, the hat-to-turtle family (both from Smith, Myers, Kaplan and Goodman-Strauss, 2023), both Penrose two-tile sets (rhombs, and kite and dart) with two shapeable sides, Ammann-Beenker with one shapeable edge, and Ammann A2 (straight sides), with doodles and SVG, PNG and STL export
- Smooth edges, paint tools (fill, shapes, spray, stamps, rainbow ink, colour picker) and a Metamorphosis view
- Fit a silhouette, breed mutations, replay your edits and solve puzzles
- Colour themes, Surprise me, jelly wobble, wallpapers and colouring pages
- Export SVG, PNG and STL (zipped), and save or reopen projects
