# I5 / I4: how the hot ring looks

Owner (2026-12-16): give the three options to the same trio as the icons (illustrator, UI designer, newcomer), two rounds, the second with each other's first.
Pictures: `mockups/ring-look.png` (today, A paper plates, B ring of tiles, C quiet halo, and D = what the panel agreed). Nothing in the app has changed.
The newcomer saw the real app and the mockup with no words before reading anything.

## Found
- The newcomer was sure which slot was in use: C 90%, today 80%, A 70%, B 60%. In the real app, with no slot in use, nothing on the ring said which tool was in hand.
- Measured (UI designer): the blue arc of A and B floats on the drawing, 1.8:1 in light and about 1.1:1 on blue tiles in the dark look, so it vanishes. A ring on the disc itself is about 6:1 and 4.7:1. The pale plate on a white disc is 1.23:1.
- A white disc is only 2.2:1 on orange tiles and 2.5:1 on green: the shadow (and a 1 px edge) must do real work. Today's 94% white makes it worse.
- Dark ink on a dark disc: red 2.75:1, black 1.37:1 (looks empty). On cream paper the red is 4.95:1.
- Today's band is a see-through grey layer, not paper: that is why it feels "surreal" (illustrator and designer agree).
- B: "a dinner plate on my art" (newcomer), the most canvas covered, wavy joins make the edge between slots hard to aim at.
- The newcomer could not read the fill, pick and eraser icons at this size, and read the folded button as "a brush", not "open my palette".

## Agreed (all three, after round 2)
- Base: loose paper discs, no band, no circle line. A and C turned out to be the same thing: discs with C's swatches.
- Discs 100% solid (#fff light, #2a2e36 dark), the icons' shadow; in light a 1 px edge rgba(0,0,0,.12).
- Brushes on a cream swatch #f4f1ea filling the slot, in both looks, never dark paper (a 1 px inner rim rgba(0,0,0,.18)). Tools and commands as icons on the plain disc.
- In use: one mark only. A 3 px blue ring (--on) on the disc's own edge, and the slot a little bigger (50 instead of 44). No arc, no plate on brushes.
- One S-curve per brush, thickness clamped from 3 px to 40% of the swatch, the real soft edge, a small checker behind a see-through brush (4 px squares, #fff/#e6e3dc), a corner dot only for a slot with its own colour.
- The folded button must say "the ring, folded": a disc with eight small beads round its edge and the ink dot.
- Keep: 44 px slots, the 54 px middle with the ringed ink dot, the bar (buttons 36 x 30 instead of 28 high), the fade to 15% while drawing, the gaps to see the drawing through.

## Owner's choice
D (2026-12-16), built into the app the same day. All checks pass; a full redraw of the ring takes under 1 ms, as before.

## Not agreed, and the session's pick
- The middle: round ink dot (newcomer, illustrator) or the colour in the tile shape at about 36-50 px (designer). Pick: round, as drawn in D; the tile shape could be tried later.
- Dark look cream: the illustrator first wanted it dimmed to 85%; the designer showed that loses contrast (4.95 to about 3.8:1) and the illustrator agreed. Fixed cream.
- Neon: the illustrator and designer would give a Neon slot dark paper (#22252b), since a glow on cream is a false picture. Pick: yes, only for Neon.
- Tool icons too small: illustrator wants them at about 70% of the disc (drawn in D at 30 px) and a name label under the ring on hover; designer says redrawing is icon work, tooltips meanwhile; newcomer wants names on hover. Tooltips are already there; pick: bigger icons now, the label under the ring only if the owner wants it.
