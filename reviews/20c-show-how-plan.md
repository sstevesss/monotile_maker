# Phase 20c: the pattern shows how it is made (2026-12-30)

Owner, word for word: "ooh how about instead each pattern gets a little animation on the user pressing explain, where the primary outlined tile shows with successive animations how it gets to each other tile, somewhat exaggerating (but not heaps, just a tasteful and playful amount) like "slide then rotate" or "flip, slide rotate" etc...?"
Before it: "Moved how?" (a quiz on one copy) was "rather dull in practice"; the cards are "neat, but ... how will the user know what they're about to get an explainer for?". So: no quiz, no reading first. Press, watch, done.

## What the person sees
1. Press "?" (top bar), the `explain` command or the phones' menu row. Everything but their own tile fades to a pale veil (about 80%). Their tile has the dark outline.
2. A copy lifts off their tile, does its move and lands. The place it lands on comes back in full colour, exactly the finished picture there. One copy for each different kind of move first, slow enough to follow (about 1.3 to 1.8 s), each with its words.
3. Then the other neighbours, quicker and overlapping. Then the rest of the wall in a ripple outwards (about 1.5 s). The end IS the ordinary picture: no jump when the veil goes. Whole show 7 to 11 s, whatever the kind.
4. Words in one small pill (bottom middle, clear of the bars): "slide", "flip, then slide", "slide, then turn". The word of the beat being played is bold. In the quick part: "...and so on, for ever."
5. At the end the pill offers Again, "Why?" (opens the card `explainFor()`, as "?" did until now) and a close cross. Esc, a press anywhere on the drawing or the cross ends it at any moment; that press must not draw, push or select. Pressing "?" during it ends it.

## The moves (must be true, and must end exactly on the lattice map g)
- Slide (translation): one slide.
- Flip (g is a flip with comp(g,g)=I): the copy turns over like a page across the real mirror line, in one beat: "flip".
- Flip-slide: flip across the line through its glide axis, then slide: "flip, then slide" (no third beat is ever needed: a flip about the right axis leaves only a slide).
- Turn: when the turning point lies on or close to the tile (within about 0.6 of a tile width of its outline), one swing about that point, with a dot on it: "turn". Otherwise slide to the place, then turn about its own middle: "slide, then turn".
- Choose the first copies as the nearest of each kind (and each different turn amount, at most two turns). At most 5 slow ones; a plain Slides kind shows two slides in different directions.
- Several tiles in the design (`S.count`>1): the set travels together as one thing.
- Strips: only the shown row (`stripShown`).

## Feel: playful, not a cartoon
Before a move a short lift (grow to about 1.06, soft shadow) and a small lean back (about 4% of the way); past the end by about 4% and settle; a flip has a little depth and shading (`exMotion` with `mid`, `exShade`); on landing a tiny squash and a ring that fades. No bouncing twice, no spinning extra turns, no sound. Tune by looking.
The copy that travels carries the tile's own picture, paint included, mirrored by a flip as it should be; its colour becomes the target's as it lands.
`prefers-reduced-motion` (`exCalm`): no travel; the copies fade in one kind at a time with the same words.

## Building it
- New file `src/js/43-show-how.js` (after `42-explain.js`), names `show...` checked free by grep. Start from `42-explain.js` (`exMotion`, `exFlips`, `exCopies`, `exE`, `exCalm`) and from the removed file: `git show fb79219:src/js/43-moved-how.js` (window-level press gate `howGate`, free space `howFree`, `howFrame`, `howStart`/`howStop` with everything they put back, `howWatch`). `git show d4c077d --stat` shows every place that file hooked in; the same places are likely needed (07 `draw`, 41, 42 `exWatch`, page.html). `howFree`, `howKind`, `howBox` may be copied; the letter R and the quiz stay out.
- Draw over the finished picture in `draw()` (07), never into the design, Undo, autosave or exports. Take the finished scene once into a spare canvas at the start and whenever the view changes; the own tile's picture is that canvas clipped to its outline, drawn with `setTransform`; the revealed places are one growing Path2D. Per frame: a few drawImage calls, no re-render of the wall. Device pixel ratio counts.
- The view: keep the person's own view when the tile is 60 to 220 px across and its neighbours are in the free space; else ease to a good one and ease back at the end.
- Curved view, One tile view, "Morph": flat, whole pattern while it plays, then put back as it was. Never-repeating patterns and the Ball: "?" opens the card at once, as now (nothing truthful to play).
- Anything that changes the design or opens a window or tour ends it (Undo, repeat change, file open). Nothing it does may reach the autosave.
- Keys: none new; the `explain` command starts it. The tooltip of "?" says what it does now. The cards also get a small "Show me" button that closes the card and plays it (hidden for `never` and in Ball).
- UI text plain, every control a tooltip. No dashes as punctuation in UI text.
- Must not change: any design file, `S`, exports, fingerprints, the cards' words, speed of ordinary drawing (one `if` in `draw`).

## Checks to add (a part "show how")
For every kind of repeat: starts; every slow move's last frame maps the outline onto its target within 0.01 of a lattice unit; the words agree with the kind of map; it finishes by itself in 7 to 11 s (use a clock the check can drive, not real waiting); the final frame equals the ordinary picture pixel for pixel; S, Undo length, autosave and view are the same after. Esc, a press (nothing drawn with Pencil and with Push in hand), Undo and a repeat change end it. Two tiles, a strip, One tile view and Spiral put back. Never repeating and Ball open the card. Phone size: the pill is on screen and clear of the bars. Reduced motion works. Frame time in the show measured on p6m with paint: p95 under 16 ms.

## Second part: arrows, then a squiggle (owner, 2026-12-30, after hearing the first part is ready)
Owner, word for word: "maybe a tasteful semi-opaque arrows is on the tile initially so you can see the original and final orientation, then once the animation initally would stop the arrows fade out and a brush stroke squiggle is done on one tile demonstrating the new orienations of the copies"

1. **The arrow.** Fades in on the own tile at the start, before anything moves (about 0.3 s, inside the present opening). It rides on every travelling copy, carried by the same map as the tile's picture (so a flip mirrors it, with the same depth), and stays on every place that has come back, ripple included. A straight arrow looks the same after a flip, so it is a bent one, up and then round to one side, with one head: never its own mirror image and never the same after a turn. Our own polygon. White at about 70%, with a thin dark edge at about 45%, so it reads on pale, dark and painted tiles. Placed and sized to fit the roomiest spot inside the tile (`howRoom` in `git show fb79219:src/js/43-moved-how.js` finds it), about 60 to 70% of the room, up being up on the screen for the own tile. Several tiles in the design: one arrow on each. Under about 14 px on screen: leave it out in the ripple.
2. **The hand-over.** When the wall is back, the arrows fade out together (about 0.35 s) while the brush comes in on the own tile.
3. **The squiggle.** A round brush tip draws one lively, lopsided squiggle (a loop and a tail: not symmetric in any way) on the own tile in about 1.2 s, slower at its bends, as a hand does. The same stroke grows at the same moment on every copy on screen, turned and flipped as each copy is; the brush tip shows on the own tile only. Kinds that repeat paint inside one tile (`innerMaps()`, 08b) show it as real paint would. It stays inside the tile's outline. Colour: the ink in hand if it stands out against the tiles on screen, else white or near-black, whichever stands out more; a thin edge of the other if neither does. Width about a twelfth of the tile.
4. **Words** in the pill during it: "Paint one, and every copy follows."
5. **It is only a picture.** Never in S, Undo, autosave, exports or the strokes. It stays while the finished pill is up and fades (0.25 s) when the pill closes; with a press that goes on to draw it vanishes at once, so nobody mistakes it for their own paint. The checks for "the final frame equals the ordinary picture" move to after closing.
6. **Length.** Whole show 7 to 12 s: take the time from the present fast part and pauses, not from the slow moves.
7. Reduced motion: the arrows are there with the copies, and the squiggle fades in whole.
8. Speed as before: p95 of the drawing under 16 ms on Cats and Neon at 1280x800 without a graphics card. Keep arrows and strokes as one path for all copies, or a picture made once, not a path per copy per frame.

## Third part: the sitting cat, and an ending that ends (owner, 2026-12-30, after trying it)
Owner, word for word: "i like it but i think we need a different symbol that shows the direction and chirality, because the arrow makes me think the tile is going to rotate clockwise then it doesnt. also, the brush stroke at the end shouldnt linger (i know its likely because the little popup at the bottom appears prompting the user to interact with it, i dont think that should be a thing, just get rid of it)"

1. **A sitting cat instead of the bent arrow**, chosen by the owner on 2026-12-30 from the panel's drawings (mockups/direction-symbol-finalists.png, third
   row), after a mitten and the Repeat menu's bird. One symbol for direction and handedness, in the show and in the Repeat menu's pictures. Upright and facing
   right on the own tile, about 42% of the tile tall; dark, pale eye, pale edge in the show, flat in the menu.
2. **It ends by itself.** Squiggle finished, held about 0.7 s, fades in about 0.5 s together with the words; then the view eases back if the show moved it, and everything is as before. No finished state, no Again, no "Why?", no cross: the words are a plain caption that takes no presses.
3. During the show Esc, "?" or a press on the drawing ends it, as now. After it there is nothing to close, so every press is an ordinary one.
4. **The cards** keep a door of their own: a row in the "..." menu and the phones' menu, and a search command: "Why does it work?" (opens `explainFor()`). "Show me" on the cards stays.
