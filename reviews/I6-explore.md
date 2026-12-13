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
