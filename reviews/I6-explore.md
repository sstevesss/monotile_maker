# I6: Explore, rethought

Owner (2026-12-13): Draw outline "might be a bit of a cooked idea": a drawn outline will rarely give a tile that looks like it. And "i dont see much point in the
mutation unless it's at max strength, and even then what is it mutating for?" ... "OR each of the eight options all maximise for one of those properties". Later: "i want fun in
there in some form".

Four sub-agents answered on their own, then read each other's answers and answered again: a science centre presenter, a maths YouTuber, a maths animator and a
tessellation artist. Design only: nothing here is built.
Pictures: `mockups/explore-characters.html` (moving sketch), `mockups/explore-seeing.png`, `mockups/explore-fits.png`.

## What all four agreed on after the second round
1. Variations: your tile in the middle, eight characters round it, always in the same places, calm ones first and wild ones last.
   Names say what is done to the edge (always true), not what you will see (Cat may not come out as a cat).
   Pebble, Cushion, Ribbon, Stretch, Cookie, Octopus, Zigzag, Hedgehog. The last two must be made clearly different.
2. Resting on a square turns the middle tile into it, before you commit. On phones the first tap shows it, a second tap (or Keep) takes it.
3. One slider, A little / A lot. Picks stack and show as a trail ("Octopus > Pebble") with Back one.
4. Draw outline stays, as "Fit my shape": the drawing beside the closest kinds of repeat, best first, marked "closest, not exact". One click takes one.
5. Order: the eight, then Fit my shape, then Look.

## Not agreed
- Facts: one quiet line after a pick, measured from the tile, with an off switch (three), or none (artist).
- Replay: out of Explore (three), or stay (presenter).
- Look (the tile alone and dark, turned until you see something, then an eye): second (presenter, animator, maths), or a small dark switch on One tile view (artist).

## Measured or checked
- Overlap (shared area over total area) of a fitted tile, Slide against the best kind: heart 0.79 / 0.82, fish 0.85 / 0.85, L 0.46 / 0.82, leaf 0.76 / 0.87, crescent 0.66 / 0.79,
  star 0.76 / 0.83. About 13 kinds in about half a second. Thin parts are lost. Overlap is not likeness.
- BUG (confirmed in the code): `fitMask` (13) works out the scale without `GRID.cellArea`, so on triangle grids the tile covers about half the shape. Fixing it changes the triangle `fit`
  fingerprints on purpose. Its "% overlap" also counts only the tile cells inside the shape, so it reads too high.
- Six rough tiles, turned and given eyes: cat, bear cub and dragon read well, fish and dog fairly, frog weakly. The artist chose the angles.

## To watch when building
- Every result must be checked to be in one piece (Fringe left holes on sixth turns), and each character measured, so that "more spiky" is true.
- Mirror edges cannot move: some kinds will give look-alikes; say so instead of showing twins.
- A fact must be true of the tile on screen. "Spin the tile and nothing changes" was wrong as written: it is the pattern that looks the same, turned about a turning point.
- Motion only when something is picked or pointed at, and none when the device asks for less.

## Round three: ideas for later phases
Owner (2026-12-13): "there is no competition for explore space, if we get some more cool ideas we can add to the explore menu in later phases". Ideas only, nothing tried.
Sorted by the session running this; sizes are guesses.

Worth building
- **Look and name it** (artist and presenter, separately; medium). The tile alone, large and dark: turn it, tap on eyes, draw a pale line, name it. Keep puts the marks on every copy, on
  their own layer. The planned dark switch on One tile view is its first part.
- **Blend two designs** (animator; medium, perhaps large). Slide from one of My designs to another and keep any tile on the way. Same kind of repeat only. To prove first: that the in-between
  tiles stay whole.
- **Wave** (animator; small to medium). Drag and the edges lean towards the hand, then settle back or stay. To check first: that it feels different enough from Push.

Maybe
- **Hidden corners** (maths; small). Shows where three or more copies meet and that the angles add up to 360 degrees. Close to the matching edges already shown; could be a switch on the View pop-up.
- **Save as a loop** (animator; medium). A gently moving pattern saved as a clip. Its maker and the presenter both expect it to wear off.
- **Pass it on** (presenter; medium to large). Send a link, a friend changes one edge and sends it back. Links do most of this today; showing whose change is whose is the new part.
- **Finishing pass** (artist; medium). Background, outline, colours and print size in one go. Mostly tools that exist; belongs with Share rather than Explore.

Left out for now
- **Twin tile** (maths): a partner for the gaps round your tile. A tile that fits leaves no gaps, so it would need a way to space the tiles out first.
- **Which other kinds does my tile work in** (maths): by its maker's own account the answer is mostly "none".
- **Shape of the day** (presenter): by its maker's own account a chore within a month.

## Round four: ideas that come from the tiles themselves
Owner (2026-12-13): the later ideas were "quite bland to be brutally honest, and not really specific to the types of tiles we're dealing with". So all four started again from
`reviews/I6-tile-properties.md`, with one rule: it must be impossible in an app that is not about interlocking tiles, and work on the tile just made. These come before round three's list.

1. **Take it apart** (presenter and animator, separately; medium; fact 9). Your tile breaks into coloured pieces that slide and turn into the plain shape it started as; drag to run it back and forth.
   Then: rebuild it as another of your own designs of the same kind, size and repeat; print the pieces to cut out; a wild tile from the FEWEST pieces as a game.
   CHECKED by the session running this in the real app: 144 pushed tiles on p1, p2, p4, pgg, p3, p6 rebuilt their starting shape exactly, every time. Usually 2 to 8 pieces on square kinds, 4 to 11
   on triangle kinds (17 at most), many of them specks under 1% that need joining to a neighbour or hiding. Striking on p3 and p6; dull on square kinds after random pushes, where most of the tile stays put (`mockups/explore-pieces.png`).
   Not tried: mirror kinds (pieces flip over), two tiles, painted tiles, very stirred tiles.
2. **DROPPED: Wrap it** (Dropped by the owner 2026-12-14 after the paper test sheet: the seams are the tile's own edges, so without enough straight edge the glue tabs either fold awkwardly round the curves or come out too small, and the livelier the tile the worse it gets; `mockups/wrap-test.pdf`). As written then: (runner-up for presenter, animator and maths; medium to large; fact 13). A half-turns tile printed with fold lines wraps exactly once round a four-sided pyramid, or a flat envelope when the
   repeat is square-cornered; third, quarter and sixth turns wrap both faces of a flat triangle. Nobody has folded one yet: print one and try it in paper before building anything.
3. **Two sides of one line** (artist; medium; facts 22 and 29). Two tiles: push the line between A and B and see each alone and dark beside the pattern. One line, two creatures. It is Look, twice.
4. **Corner passport** (maths; small; facts 5 and 6). Real corners, how many copies meet at each, and the budget that always comes to 1, so a tile never has more than 6 corners. They tested 104 tiles on 13 kinds: always 1.
   Best used as a source of true lines for the fun facts, not as a tool of its own.
5. **Turn each one** (artist; fact 17). Copies turned on the spot so painted lines join in new ways. Needs a tile whose outline looks the same after a quarter turn, which pushed tiles here seldom have: later, if at all.

The checker doubted two lines that were kept: the 28 Heesch types and the 11 nets. Look both up before showing either to anyone.
