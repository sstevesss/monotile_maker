# Phase 16 step 2b: paint modes on exact shapes (plan, Opus, 2026-12-19)

Owner, 2026-12-19, on trying the prototype: "of those two i'd suggest stay inside, though it appears there could be a third option where the
we could assign each square and hexagon a hidden 0,1 or 2 based on their angle to the origin (see attached marked up image) and then art flowing
into or within them only replicates on matching shapes. since this is an unsculptable, i have no qualms giving special rules OR even giving fun
art toggles for people to playa round with. like give someone a toggle to go between inside, flow or matching shapes mode if that makes sense".
Their picture numbers the squares 0, 1, 2 by direction; the hexagons are 0 and 1 the same way (the two shades).

## Modes (a switch on the paint bar, only on an exact tiling)
| Mode | A stroke paints | and repeats on |
|---|---|---|
| **Inside** (default) | only the tile it starts on | every tile of that shape, turned with it |
| **Flow** | every tile it passes over | every tile of each shape, turned with it (it can stop at an edge on the other copies: known, kept, the owner wants it as a toy) |
| **Matching** | every tile it passes over | only tiles of the same shape AND direction, so a line carries on across every edge, everywhere |
| **Spin** (Opus's extra; the owner may drop it) | every tile it passes over | the whole picture turned in sixths round the 12-gons, so a line also carries on everywhere, like a kaleidoscope without mirrors |
The mode belongs to the stroke (recipe field, say `md`), so one painting can mix them; switching changes new strokes only. Moving, resizing, copying
or undoing a stroke keeps its own mode. The eraser and Fill follow the mode in hand.

## The model change that makes this simple
Now: 3 species, each with a list of placements. Change to **one species per placement**: the 12-gon, 2 hexagons, 3 squares = 6 species, and the
only symmetry map is I (whole shifts). `G.opsOf`/`opsFor` go away again (less special code than the prototype), and species j's polygon is its
placement map applied to the shape's polygon. Keep `G.kinds[s] = {shape, op}` for colours (same shades as now), names and twins.
A mode is then only a rule for WHICH records a stroke writes; drawing, pictures, Pick, Fill and exports stay as for any other design:
- Matching: one record per copy touched, `T = inv(t)`: exactly what the app does everywhere else.
- Inside: the starting copy only, plus a twin for every other species of that shape: `T' = op_i . inv(op_j) . T`.
- Flow: the same twins for every copy touched.
- Spin: for every copy touched and each sixth turn R: the copy R lands on, `T' = inv(t') . R`.
All whole numbers. Drop duplicate records (same s and T). Put this in one function that `strokeReach`, `recordsFor` and `moveArt` all use. Later, "one
shape placed two ways" is this same twin rule with one real-number map: write it so `op` could be one, but do not build it.

## Control
A small segmented control on the paint bar (and the phone's paint sheet), plain names, a tooltip each, remembered (`keepSwitch` or a `monotile` key, listed in
CODE-NOTES "Saving"), found by Find anything, no key. Hidden on every other kind of repeat. `?fixed=kepler` still guards the whole thing; `&flow` goes away.

## Checks, numbers, pictures
- Update the prototype's checks to 6 species. Per mode, compare real pixels: Inside (three squares the same, neighbours clean); Matching (a line from a square into
  the 12-gon carries on in every repeat and does not show on the other two squares); Spin (the whole picture is unchanged by a sixth turn round a 12-gon);
  Flow as now. A moved stroke keeps its mode after the switch is changed. Undo takes away all of a stroke's twins at once. Spray, Vine and a gradient fill in each mode.
- Speed as before with 0 / 50 / 300 strokes in each mode, p95 under 16 ms (Spin writes most records: say how many). If Spin is too slow, report, do not hide it.
- Pictures in `reviews/shots/`: the same strokes in all four modes (`exact-mode-inside|flow|matching|spin.png`, one stroke through a square into the 12-gon, one in a
  hexagon, one in the 12-gon), and the bar on desktop and phone.
