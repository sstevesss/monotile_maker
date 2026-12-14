# I4: the icons, style and ideas

Owner (2026-12-14): style = cut paper. Idea = the mix: tools every art app has are real things; tools only this app has show before and after; the tile creature only in playful places.
Pictures: `mockups/icon-styles.png`, `icon-ideas.png`, `icon-paper.png` (what the three saw), `icon-paper-2.png` (their suggestions drawn), `icon-paper-3.png` (the result). Nothing in the app has changed.

Three sub-agents, alone first and then answering each other: a digital illustrator, a newcomer (guessed all 18 with no names first) and a UI designer (measured).

## Found
- The newcomer guessed 12 of 18 right, 3 nearly, 3 wrong (Curves "a map pin", Explore "copy", Look "a ghost"). Never noticed that colours had a job.
- Solid blue for the tool in use hides blue and pink icons (1.6 to 1). The first pale sheet was 1.34 to 1 on white; #d2bc95 is 1.85. Orange and the old green have the same lightness; #4f8a4a fixes it (1.76).
- Look-alikes: Repeat in four colours (Windows), stacked sheets (Layers), magnifying glass (search), blue folder (file managers), three round blobs (company logos).

## Agreed
Real things for ordinary tools. No solid blue. Look = your tile and its dark shape with eyes. Explore is not a magnifying glass. The creature never on drawing tools.

## Not agreed, and the session's pick
- Push, Grow, Carve: two copies changing together (illustrator, designer) or one tile (newcomer: two says "twice", not "everywhere"; three touching would say it). Both drawn: X one tile, Y three touching. Pick: X; at 17 pixels Y is stripes.
- Plus and minus: no (illustrator, designer), yes (newcomer, who cannot tell Grow from Carve without). Pick: yes, not in a circle.
- Curves: pen handle (illustrator, designer) or a tile edge with dots (newcomer). Pick: both, a handle on a tile's edge.
- Smooth step: three different picks. Pick: two steps and a slope, which the newcomer guessed with no name.
- Repeat: row of the same (newcomer, designer), tile with pale copies (illustrator). Pick: two rows in orange and blue.
- Explore: creature with a flag (newcomer, designer). My designs: folder (both), tan so it is not a file manager's. Shapes: line, box, oval (illustrator, designer).
- Strip colour: faded (illustrator) or full but only orange and blue (designer). Pick: the designer's; fading loses the lightness difference colour-blind people need. In use: pale plate and blue bar (newcomer, designer), ring (illustrator).

## Rules for the family
48 grid, 4 margin. Nothing thinner than 4, signs 5. At most three colours and the sheet, one main. Orange = your tile, blue = the tool, tan = how it was, green = only what Grow adds. Colours that touch differ in lightness
by 1.5 to 1. No outlines, one small shadow. Plain buttons (zoom, close, menu): one dark colour, same thickness and corners.

## Owner's choice and what is next
X: one tile, with plus and minus (2026-12-14). Next, when the owner is back: an illustrator sub-agent refines the 18 drawings (`mockups/icon-paper-3.html`). Weak points to start from:
- The tan sheet is faint against orange (1.27 to 1, under our own rule of 1.5): Push, Smooth step, Brush, Pick.
- Blue is the tool everywhere but a neighbour in Repeat.
- My designs: the folder is a big tan block; the tile in it is mostly hidden.
- The smallest size (17) and the dark look need looking at for every drawing.

Not tested: the final drawings with someone who has never seen them. Do that before they go in the app.

## Refined (2026-12-15)
`mockups/icon-paper-4.png` (before and after), drawings in `mockups/icon-set.js`. An illustrator sub-agent did two passes; the session then drew Curves and Repeat from 13 trials.
- Corners: shapes get a 3-unit stroke of their own colour (`fr`), so outer corners are round by 1.5 and inner ones sharp. Straight strips have square ends (`ln`).
- Gaps: 2.5 of background between sheets (`cut`), and tan never touches orange. No more than one or two gaps in an icon: Brush and Pick fell into crumbs with more.
- Repeat: all orange, so blue means only the tool. Four six-sided wavy tiles that truly fit (`hexT`); square 2 x 2 is the Windows arrangement, straight rows read as bricks.
- Grow and Carve are twins: the same wavy tile, gaining or losing.
- Curves: an arch with a pen-tool handle. The tile's body is gone from it, as a filled shape under a handle kept turning into something else (hill, stairlift, ladybird).
- One creature drawing (`cr`) for Explore, Look and Surprise me.
Still weak: Look's eyes at 17; Pick a little light; Repeat's tile is not the same shape as the creature's. Not tested: a newcomer's guess of the new drawings.

## Guess test of the refined set (2026-12-15)
Owner is happy with the 18. A fresh newcomer sub-agent, names off (`mockups/icon-guess.png`): 15 right, 3 wrong; the first one got 12, with 3 nearly. Curves and Carve are now understood. Wrong: Look ("duplicate"), Explore ("mark a spot, or done"), Smooth step ("a gradient or a ramp").
Careful with the score: several answers use the app's own words ("surprise me", "saved designs"). It says it saw no notes, but sub-agents started in this folder may be given the project notes, so only the misses are solid. A real person is the real test.
Order in the picture: Look, Curves, Share, Carve, Fill, Surprise me, Push, My designs, Pick, Repeat, Undo, Stamp, Explore, Grow, Shapes, Smooth step, Eraser, Brush.
Mixed up when small: the three creature icons (Look, Surprise me, Explore) with each other; Brush, Eraser and Pick, which all slant the same way.

## The whole family (2026-12-15)
`mockups/icon-paper-5.png`; drawings `I` (18), `J` (18 more in colour) and `K` (15 plain, one dark colour) in `mockups/icon-set.js`.
- Explore = the creature juggling three blue balls. Owner: it must not be confused with any other button, and should be clicked on impulse, from fun or curiosity. Eraser leans the other way from Brush and Pick.
- Pan is a hand (it was a four-way arrow). Follow the thread is a spool. Vine is green and Heart pink, as things are: the two exceptions to the colour rule.
- Replaces: every `i-` symbol in `src/page.html`. `pattern` = Repeat, `export` = Share, `paint`/`brush`/`doodle` = Brush, `move` = Pan, `tune` = Settings, `menu` = Menu (phone), `more` = Menu.
- Computers' Repeat and Tile colours buttons keep their live little pictures (the kind and colours in use), so the Repeat icon is for phones.
For putting them in: a symbol used with `currentColor` becomes several colours, so the pressed, pale and dark looks need the colour variables (`--k`, `--e`, `--w`, `--lw`) and the plate with the bar; mask ids must stay unique; `17`, `28`, `37`, `38` and `39` pick icons by name.

## Polished (2026-12-15)
`mockups/icon-paper-6.png` (before and after). A UI designer measured all 51 and listed 22 small adjustments; an illustrator drew them by eye and added finishing touches; the designer checked. Neither strongly disagreed with any icon.
Last fixes by the session: the spool (it had become stripes), Guides hidden (no pupil, so no clump), Look's eyes bigger, Pan's thumb in one piece with the palm.
Rules added: strip ends get the family's corner (`cap`); plain strips 5.5, zoom signs 6; lines in Undo and Redo 6; dots never under r 4; in the dark look Look's eyes stay pale blue, since its creature is nearly white there.
Still a little weak: Repeat looks like round blobs at 17, Googly eyes lose their rim in the dark look (they still read as eyes).

## In the app (2026-12-15, not pushed yet)
`tools/make_icons.js` writes the symbols. Besides the old places: Look and Surprise me have their creature on their buttons, the Star stamp has its own picture, and seven windows got the drawn cross instead of a typed one.
