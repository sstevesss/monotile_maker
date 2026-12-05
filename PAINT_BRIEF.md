# Brief: the big paint update

For Claude Code. Read `CLAUDE.md` and `ROADMAP.md` first; their working rules still apply.

## Start here: plan only
Do not change the app yet. Study the paint code, then write a phased plan into `ROADMAP.md` and stop for my approval.
I am new to the technical side, so explain things in plain words.

## What I want
Painting currently feels like 90s MS Paint. I want it modern, sleek and buttery smooth, with the basics any art
app has, plus a few things that make people think "oh, you can do THAT on this? Cool!". They should work with a
click, with no setting up, and help people express their own creativity. Nothing creepy or gimmicky.

## 1. Paint foundation (must come first)
Paint is stored as one palette colour per pixel (768 x 768 per tile kind). That cannot do opacity, soft edges,
layers, glow or metal shading properly, so rebuild it. In the plan, compare the options and recommend one,
covering:
- Finer detail and anti-aliased edges, with no seams where paint crosses tile edges
- Redrawing only what changed
- Memory use and Undo
- Saving, autosave, My designs and share links. Every old design must still open and look right
- How paint follows a tile through Push, Smooth, fit and Curves
- Mirrored painting in the kaleidoscope kinds, and every kind of repeat, one and two tiles
- Inks that follow the tile colour
- Exports (pictures, colouring page, SVG, 3D)

## 2. Modern paint panel
Mock it up in `mockups/` for my approval before building.
- Compact floating toolbar with clear icons; options shown only for the tool in hand
- Panels tuck away while drawing
- Comfortable touch targets, desktop and phone, light and dark, plain-word tooltips
- Replace the old MS Paint swatch set with better palettes, including colours that suit the tile colours

## 3. Basic artist tools
- Brush size and opacity (with quick keys), soft or hard edges, flow
- Steadiness (smoothing), pen pressure, cursor showing true brush size and shape
- Faint ghost cursor on the other copies, so you see where paint will land
- Layers: show/hide, reorder, opacity, blend modes
- Eraser that works on every brush and effect
- Fill with adjustable tolerance, and gradient fill
- Eyedropper, recent colours, saved palettes
- Select, move, resize, rotate
- Shapes, and hold-at-the-end to straighten a rough line or circle
- Undo and redo for everything

Keep what exists today (spray, stamps, rainbow ink, filled shapes, follow-the-tile inks) unless I agree to drop it.

## 4. Magic brushes
Reference: `mockups/brushes.html`. Match its look and feel. Tap a brush, drag, done.

| Brush | Sliders |
|---|---|
| Vine | Size, leaf density, leaf size, wildness, curly tendrils |
| Rope | Size, twist tightness, strand spread, frayed wobble |
| Ribbon | Size, pen angle, thick and thin, wobble |

- Sliders reshape the last stroke live; a Shuffle button re-rolls its random details
- Random details must stay the same after saving, reopening, Undo and export
- Small picture buttons show what each brush does

## 5. Colour effects
- Flat, Neon (glow strength) and Metallic (shine), on all magic brushes; plan whether ordinary brushes can have them
- Gold, silver and copper colours; any colour can be metallic
- Neon offers darker "night" tiles, which can be switched off

The mockup is a look reference only, not code to paste in. It uses a plain square tile and three kinds of repeat,
and it does not save anything. The app has sculpted tiles and many more kinds.

## 6. Later extras (last phases)
- **Follow the thread:** tap a painted line and the whole connected line lights up across the pattern, with a glow
  running along it, saying whether it loops or goes on forever. Trace once per tap, not every frame.
- **Same scribble, different rules:** hold a button to flip through other kinds of repeat using the same painting,
  with names shown. "Keep this one" opens a new design; the original is never changed. Preview on plain tiles,
  within the same grid family.

## Smoothness
- Target: slowest typical frames (p95) under 16 ms while drawing, at the finest detail, with many strokes and
  several layers. Add these cases to `tests/bench.py`, and measure rather than assume.
- Full neon glow is costly: the mockup draws a lighter glow during the stroke and the full one on release.
- It has not been tried on a real phone.

## How to work
- Small phases, each usable on its own, with a rough effort size for each
- Suggested order: foundation, panel and basic tools, magic brushes and effects, extras
- Suggest doing this before roadmap phases 10 to 12, and ask me
- Run `tests/check.py` and `tests/bench.py` before and after each phase; add tests for new behaviour
- Commit per phase, update `ROADMAP.md` and `CLAUDE.md`, then stop and tell me what to try and what was not tested
- Do not push until I have tried it and said yes
- Ask me about anything that is my call, including whether the aperiodic mode's doodling is part of this
