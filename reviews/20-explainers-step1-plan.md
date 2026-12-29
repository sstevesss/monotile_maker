# Phase 20, step 1: six explainers in the app (builder's brief, 2026-12-25)

Owner chose "Yes, plain voice" on 2026-12-25. Read `reviews/20-explainers-plan.md` (Step 1 only) and look at `mockups/explainers.html`: its Plain words, "Try it" and "Tell me more" are the wording to use, and its drawing code is ours to copy.

## Simpler than the plan: where the "?" sits
One "?" that knows what is on screen, instead of many. The three places:
1. **Top bar, right after `#repeatBtn`** (page.html 547): `#explainBtn`. Opens the card for the kind of repeat in use. On phones: a row in the Menu beside `data-cmd="tour"` (974).
2. **Repeat menu**, beside `#repInfo` (708): `#explain17`, opens the 17 card. The menu may close.
3. **Curved bar**, beside `#spInfo` (775), only with Ball: `#explainBall`.
Also one command `explain` in 35 (like `tour`, line 144; words: help why what explain how maths), a menu row beside `data-menu=tour` (657), and a switch in Settings, "Show the ? buttons" (`keepSwitch('explainOn','monotile-explain',...)`, `POPS.prefs` in 28d line 56, localStorage list in CODE-NOTES "Saving"). Off hides the three buttons; the menu row and command stay.

## Which card
`explainFor()`: aper on: `never`. Curved view on with Ball: `ball`. Else from the maps `G.ops`: a flip-slide with no mirrors (pg, pgg, tpg...): `glide`; any turn (`turnOrder` > 1): `turn`; else `gaps`. The card's foot has small buttons for the other cards that are also true now (always `gaps` and `k17`; `turn`, `glide` when present).
Exact shapes (`G.fixed`), strips (`G.strip`), two tiles: must open without error. Where the picture of the own tile does not work there, use the mock-up's stock picture.

## The card
`#explainCard`, class `pill`, in page.html near `#ideaTip`; new file `src/js/42-explain.js`. Not a modal: drawing goes on beside it. Bottom right above the view bar on computers, about 330 px wide; a sheet at the bottom on phones that leaves at least half the drawing. Picture 3:2 with a Pause/Play button (icons from the page's own `i-...` symbols if there are any, else inline svg), question (h2), one or two sentences, Try it, `<details>` Tell me more (links open in a new tab), foot buttons, Close. Esc closes it when it is the topmost thing; focus goes back to the button. Light and dark, tooltips on every button, 44 px targets on phones. Hidden with "hide everything" and faded like the other pills while drawing. Close it when a tour starts, a window opens, or the design is replaced by another editor (never/tiles) unless the new card fits: then just swap.

## The words
Plain voice of the mock-up. Two changes: the gaps card on any repeat other than slides says "Every tile is a copy of yours. Push a bump into next door, and the same bite appears somewhere on your own tile."; the turn card uses the real order: question "Why is there a N on this dot?", "Give it a half / third / quarter / sixth turn ... Two / Three / Four / Six of those bring you home."; its Try it says "Push an edge near a numbered dot. Every arm round it grows at once."
45 words at most after the question and before Tell me more.

## The pictures (own canvas in the card, never `S`, never Undo, never the main scene)
Colours: the tile colours in use. Everything from `shapes()`, `G.ops`, `G.W`, `G.H`, `ap`, `comp`, `inv`; pixels through a matrix made as `lookPlace` (28h) does, so stretch and corner angle are right. Build the wall once into an offscreen canvas and redraw it only when `shapes()` or the colours change; each frame copies it back and draws what moves. Cap at 30 frames a second, stop when hidden, closed, or while a drag is in progress. `prefers-reduced-motion`: a still end picture, Play still works.
- `gaps`: from `tileSides()` (11b): the longest side that is not on a mirror and not straight; its partner is the same side moved by `inv(side.nb.t)`. Light up the side, send a copy of that line along (slide straight; turn about its centre; flip), land on the partner, both lit. A tile not pushed yet: the stock picture.
- `turn`: the highest-order point from `symmetryMarks(0).turns`. The outline of the whole wall turns by 360/N about it, one white tile rides along, rest, repeat. The number sits on the dot.
- `glide`: the shortest op with a flip that is not a mirror (det < 0, some slide along its own axis). The white copy flips across the axis, then slides. Axis dashed.
- `never`, `ball`: the mock-up's pictures (Penrose code: build it on first use, not at start-up; credit comment N. G. de Bruijn 1981 stays).
- `k17`: `REPEAT_PICS` with the 17 keys p1 p2 p3 p4 p6 pg pgg pm cm pmg cmm p4g p31m pmm p4m p3m1 p6m, names from `repInfo`.

## Must not change
Exports, saved files, Undo, the drawing scene and its keys, `index.html` by hand, other tests' results. No new key.

## Finished looks like
- `python build.py` done; a new part in `tests/check.py` titled "explainers (phase 20)": opens from each place at 1280 x 800 and 390 x 844; right card for p1, p4, p6, pg, p4g, pm, a strip, an exact shape, a pair, spectre, Ball; no page errors; the design, view and Undo are the same before and after; a push with the card open works; the switch hides the buttons; Esc and focus; for p2, p3, p4, p6, pg, pgg the copy that moved lands exactly on a copy of the wall (compare the map with `G.ops`).
- Run that part, and the parts whose title has "tour", "further reading", "command", "phone" or "Settings" (`--list` first). Not the whole suite.
- Drag frames with the card open against closed: numbers.
- Pictures of each card at both sizes in `/tmp/w/step1/`, looked at.
- CODE-NOTES section "Phase 20 step 1", short.
Do not commit or push. Cloud: `pip install playwright==1.63.0`, `export PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`. Time limit: 15 minutes; if short, leave the frame timings for last and say so.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
