# Phase 18d step 2: the other five strips (plan, 2026-12-23)

Owner: "Start the strips". Step 1 (Hop, Step) is live: `reviews/18d-strips-plan.md`, CODE-NOTES "Phase 18d step 1", `src/js/02e-grid-strip.js`. Read those first.
This step: the five kinds left, and two small repairs. **Not** in this step: no height limit, rings, opening the closed features.

## The kinds (maps checked by the planner: one owner per cell, a closed group, every map keeps the window)
Maps are [a,b,c,d,e,f] as in `ops`; y points down. The tile is always the full N x N square, y in [0,N).

| key | name (Conway) | what it does, plainly | orbifold | W, H | ops besides I |
|---|---|---|---|---|---|
| `p1m1` | Sidle | mirrored side to side | `∗∞∞` | 2N, 3N | [-1,0,0,1,0,0] |
| `p112` | Spinning hop | every other one turned upside down | `22∞` | 2N, 3N | [-1,0,0,-1,0,N] |
| `p2mg` | Spinning sidle | mirrored on one side, turned upside down on the other | `2∗∞` | 4N, 3N | [-1,0,0,1,0,0], [-1,0,0,-1,2N,N], [1,0,0,-1,2N,N] |
| `p11m` | Jump | mirrored top to bottom | `∞∗` | N, 4N | [1,0,0,-1,0,2N] |
| `p2mm` | Spinning jump | mirrored both ways | `∗22∞` | 2N, 4N | [-1,0,0,1,0,0], [1,0,0,-1,0,2N], [-1,0,0,-1,0,2N] |

Never use `p2` as a key: it is taken. Check the orbifold signs against the source the first two cards used (Conway's names and signs, already credited) before writing them.

**The two jumps differ.** A mirror runs along y = N, under the tile, so the row is 2N high (tile above, its image below) and only the tile's top is free. The repeat is 4N high; the row's window is [-N, 3N).
Base cells: N x 2N: the tile (y 0 to N-1, x first), then the air above it, y from **3N to 4N-1** (as step 1 stores the air above at the end of the repeat). There is no air below the tile: that is its image's.
(The handover said "the tile is half the height". A full N x N tile with a 2N row is better: the tile keeps its detail.)

**Step 1 has the window written in as H/3.** Give the grid two numbers instead, for every strip: window top -N, bottom -N + H. Change every `H/3`, `2*H/3`, `2*N-1`, `2*S.N`: 02e (`stripTouch`, `stripPlace`, `ownerIn`, `ownerAtIn`), 10 (lines about 7, 66, 91), 17 (268).
`stripTouch` looks at the base cells whose place is in the window's first or last row (a jump has only the first). Hop and Step must come out bit for bit as before.

## Watch
- **Mirrors.** Plain kinds with mirrors work through `mirrorOf` (03, used by tidy, Grow, Carve) and the push field's symmetry. In strips the field counts only this row's grabs: make sure it still counts the mirrored grabs within the row, so edges on mirrors stay dead straight and nothing crosses them.
- **Air at a mirror.** A notch that comes down to the mirror line in a jump, or air beside a side mirror: no pocket left closed in, no hole between tile and image, tile in one piece or the step is undone. Try hard to break it.
- **Turning points in air.** A half-turn point sits half way up each side; carve there and push air over it.
- `stripRow` must give 0 for every op of the shown row, also for the image below in a jump. Presses, hover, paint, Select, Fill, photos and text must work on every copy, upside-down and mirrored ones included.
- Matching edges (11b): partner sides and turning points light up; sides on mirrors show their mirror; free edges have no partner. No marks in the air or on hidden rows.
- Spinning jump: three straight sides, only the top is free. It is not locked.
- View on opening: the row in the middle of the screen. In a jump the row's middle is y = N, not N/2.
- One tile view, Look, night tiles, PNG, SVG, tile outline, colouring page, My designs pictures: right for all five.
- Files and links: `openProject` checks the counts of cells and air: the jumps have 2N x N. Old Hop and Step files must open the same.
- `stretchy` for all five. `STRIPS` and the other lists in `tests/check.py` that name p111 and p1a1.

## Small repairs
1. **Fit** (the view button) cuts the ends off tall spikes on a strip: follow the tile's real height, with a little air round it.
2. **The limit sentence** talks about "the next row of the strip", which nobody can see. Something like: "That is as tall as this strip can go for now." One sentence, same place. `STRIP_HIDDEN` has the same trouble: reword it too ("Press on the strip itself.").

## Cards
In the Strips group in this order: Hop, Step, Sidle, Spinning hop, Spinning sidle, Jump, Spinning jump. Descriptive names and tooltips in plain words, in the style of the first two. Pictures from `python tools/make_repeats.py --only ...` (one row, empty space round it; the jumps' row is taller, so choose the zoom to fit).
All in Find anything ("frieze border band ribbon"). Look at the whole group in the Repeat window, computer and phone size.
README "What you can do" says "two of the seven kinds so far": change it.

## Proof (extend the part `strips (phase 18d)`; loop the existing checks over all seven where they make sense)
1. One owner per cell, copies never overlap, 20 seeded pushes per kind: whole, no pocket, not touching; Undo exact. Hop and Step: `S.s` and `S.h` after the same pushes identical to the page before (keep an old page with `git show HEAD:index.html`).
2. Sides on mirrors stay exactly straight after hard pushes at them; the free edges move. In the jumps the bottom side never moves.
3. Junctions of a fresh tile: work out what is right for each kind first, then check it, also after a push in the middle of the top.
4. The limit from above, and from below in the kinds that have a free bottom. Fit shows the whole of a tall spike.
5. Paint in every copy with the right turn or flip, nothing in the air; painting across a mirror meets with no seam.
6. File and link round trip; damaged ones refused; old Hop and Step saves open as before.
7. All golden files untouched.
Speed: push p95 on a painted tile for each kind, and Cats no worse than before (alternate old and new pages).

Pictures to `reviews/shots/strips-2-*.png` (computer; two of them also at 390 x 844): each new kind fresh, pushed hard on top, pushed on a side, painted with something that shows its direction (a letter F or a face), and the Repeat window. Look at every one.

## Order (commit after each, local only)
(a) window numbers, Hop and Step proved unchanged; (b) sidle, spinning hop, spinning sidle; (c) the two jumps; (d) cards, repairs, README; (e) checks, CODE-NOTES "Phase 18d step 2", ROADMAP and HANDOVER lines, pictures.

Credit: Conway's names are already on the first two cards. Nothing new is used; if something is, name it here and in Further reading in the same step.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
