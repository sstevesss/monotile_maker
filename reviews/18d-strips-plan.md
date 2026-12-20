# Phase 18d: strips (Opus, 2026-12-20)

Owner: "get started on it and just put a hard stop at 90% of the weekly limit". Branch `strips`. Not pushed until the owner has tried it.

A strip repeats in one direction only. Its tiles have free top and bottom edges: beyond them there is nothing.

## The idea: rows kept apart by air
A strip is an ordinary repeating pattern on the square grid whose rows are 3N apart while the tile is N high (changed 2026-12-20 after a hand test: with 2N the hidden rows' grabs pushed this row's far edge). The 2N left over is **air**, N above the tile and N below; a row's own window is y in [-N, 2N), and nothing done to row 0 looks outside it: base cells
owned by a special kind `AIR` (15; `tileKey` has room for s < 16). Everything that keeps tiles gap-free, push, undo and colours stays as it is, because it
is still one full repeat with one owner per base cell. Only row 0 is drawn.

| key | name | maths | W, H | ops |
|---|---|---|---|---|
| `p111` | Hop, slides | p111 | N, 3N | I |
| `p1a1` | Step, flip-slides | p1a1 | 2N, 3N | I, [1,0,0,-1,N,N] (flip over y = N/2, slide N) |

Step 2 adds sidle, spinning hop, spinning sidle, jump, spinning jump. Do not build them now, but do not block them.

### Grid: new file `02e-grid-strip.js`, `STRIP`
Made from SQUARE (`Object.create` or spread), own `name:'strip'`, `groups`, `names`, `freeAngle:{}`, `stretchy` both, `strip:true` on the group object so code asks `G.strip`.
`base()` gives N x 3N cells, x first, then y from 0 to 3N-1 (files keep this order for ever). `GRIDS.push(STRIP)`. Check every place that walks `GRIDS`, `gridOf` or `GRID===SQUARE`/`GRID.name`.
`fresh()`: cells with centre y < N are the tile (S.s = 0, I), the rest AIR with map I.

### Air, in `03-tile-state.js` (the important part)
- `owner()` and every grid's way to it: a cell whose S.s is AIR always answers `{s:AIR,t:I}`, one shared frozen object. Without this, two copies of the air meeting at the top edge would look
  like a corner where three tiles meet, and pin a false point in the outline. `assign()` to AIR stores I. Plain grids must not get slower: measure push at Fine before and after.
- `whole`, `components`, `tileSizes` count only kinds below S.count: right as they are. `tidy` must never hand a loose bit of tile to nothing: giving it to AIR is right. Loose bits of AIR enclosed by the tile are holes: let `tidy` fill them
  (a pocket of air not joined to the open air above or below becomes the tile round it).
- A tile may reach at most N beyond its start in total before it meets the next hidden row. There it must simply stop: no tear, no crash. The first row of air next to a neighbouring row should stay air (so two rows never touch): keep the old owner for a cell that would
  touch a different row, or undo that step of the drag, whichever is cleaner. Say which you chose.

### Drawing only row 0
The row of a copy with map t: n = (t[5]-op[5])/H for its op. `instancesBox` (07) and `copiesIn` (08b) leave out AIR always and rows other than 0 for a strip. Look for every other list of copies (08e, 08f, 08j, 08k, 11b, 11c, 12, exports 15/32, SVG 08c, take apart 28f, look 28h)
and either make it right or close it (below). The repeat-picture shortcut in `render` (`repSize`, stroke plane filled as a pattern) would show all rows: for a strip draw copies directly, or clip to row 0.
Behind the strip: the plain canvas background. Opening a strip fits it: row in the middle of the screen, about 5 to 7 tiles across, level (not tilted), zoom restored when leaving as the Disc does.

### Pointer
A press in air near the strip with Push must work (pushing the edge inward from outside), and so must Grow from the tile outwards and Carve from the air inwards: the brush tile of a press in air is AIR. A press in a hidden row does nothing.
Paint: a stroke may start in air; only what falls on tiles shows. Pick, Fill, Select on air: nothing, no error.

### Closed for now, each with one plain sentence when pressed (no dead buttons, nothing that throws)
Curved view (rings come in step 3), Two tiles, Fit my shape, Eight characters, Take it apart, the print kit, 3D and laser files. Surprise me never draws a strip
(this also keeps the seeded checks as they are). PNG of the view and SVG should work; if either is more than small, close it and say so.

### Where it lives
In the Repeat window: a group "Strips" with the small line "repeat one way, with a free top and bottom", after the sculptable groups and before Unsculptables. Cards Hop and Step with pictures from `tools/make_repeats.py` (check how it draws; the picture must show one row with empty space above and below).
Tooltips in plain words. Both in Find anything. Saving: same v:4 wrapper; old pages cannot open a strip, they must fail politely (check what `openFile` says for an unknown sym in the LIVE version, git show main:index.html). Share links too.

## Proof wanted (a new check part, `# ----- strips (phase 18d)`)
1. For both kinds: every base cell has one owner; tile copies drawn in row 0 never overlap, and 20 random pushes (seeded) keep that and keep the tile in one piece. Undo is exact.
2. Push the top edge up by real mouse: the outline moves, the bottom edge does not (Hop); in Step the neighbour's bottom moves too (the flipped copy).
3. No false corner: on a fresh Hop the outline has exactly 4 junctions; after pushing the middle of the top edge still 4.
4. Push into the limit: no error, tile whole, no touching the next row.
5. Grow from the tile into air, Carve from the air into the tile, smooth step, curves: no errors, tile whole.
6. Paint on a tile: every copy in the row has it, nothing is painted in air or above.
7. Save, open, share link: identical design. Closed features say their sentence.
8. All old checks and golden files unchanged. Speed: push p95 on Cats no worse than before (side by side, old page kept with cmd /c "git show main:index.html > file").

Pictures to `reviews/shots/strips-1-*.png` at 1300 x 860 and one phone size (390 x 800): both kinds fresh, pushed on top, pushed on the side, painted, the Repeat window. Look at each one.

## Order of work, so it can stop at any point
The weekly limit may stop this work. Commit after each: (a) grid, air and drawing row 0; (b) pointer tools and the limit; (c) cards, closed features, saving; (d) checks, notes ("Phase 18d step 1" in CODE-NOTES, ROADMAP and HANDOVER lines), pictures.
Be economical: read only what you need, run `tests/check.py word` for the parts near your change, and the full check once at the end (in the background, CHECK_WORKERS=4 if the computer is busy).
Never push, never merge, stay on branch `strips`, never re-record golden files.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
