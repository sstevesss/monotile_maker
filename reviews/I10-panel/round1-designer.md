# Round 1: Priya Natarajan (playful educational apps)

First impression from the pictures, before any tables: I see a wall of cheerful birds doing little dances, and then a row of cards labelled `p4g`, `fp31m`. The birds are the story. The names should tell what the birds are *doing* and the picture should do the rest. Kids never read "Mirror pinwheel" and think "ooh"; they read "Windmill" and look for the windmill.

## 1. Nicknames (pick / alternative)

**Rule that ties them together:** *things that move, spin, shine or buzz.* Square and slide families are **dance moves and toys**; the hexagon family is **bee-world** (hexagons = honeycomb); the kaleidoscopes are **things that sparkle**; the never-repeating ones are **mysterious / shape-shifting**. A loose rule is fine: a child can guess a card's family from its mood.

| Code | Nickname | Alt | Why |
|---|---|---|---|
| p1 | **Parade** | Marching | all birds face the same way, in step |
| p2 | **Topsy-Turvy** | Upside-down | every other bird is upside down |
| p4 | **Whirligig** | Roundabout | four spin round a corner |
| pg | **Hopscotch** | Leapfrog | flip, hop along, flip |
| pgg | **Shuffle** | Cha-cha | flipped both ways plus turned: busy feet |
| pm | **Echo** | Mirror Mirror | side-to-side reflections |
| cm | **Stagger** | Zigzag Echo | strips offset like brickwork |
| pmg | **Seesaw** | Flip-Flop | mirrored and upside down between |
| cmm | **Tumble** | Cartwheel | mirrored both ways and turned |
| pmm | **Funhouse** | Mirror Maze | box of mirrors |
| p4m | **Prism** | Quad Prism | kaleidoscope, square |
| p4g | **Weathervane** | Windmill | four turn inside mirrors |
| tp1 | **Honeycomb** | Beehive | the plain hexagon wall |
| tp2 | **Waggle** | Bee Dance | half turns (the bee waggle dance) |
| tpg | **Bee Line** | Buzz Rows | flip-slide row by row |
| p3 | **Twirl** | Triskele | three-way spin |
| p6 | **Pinwheel** | Spinning Top | six-way spin |
| p31m | **Trefoil** | Clover | three-lobed, mirrored |
| p3m1 | **Gem** | Facet | triangle kaleidoscope |
| p6m | **Snowflake** | Frostwork | twelve-way sparkle |
| fp3 | **Whorl** | Eddy | finer twirl |
| fp6 | **Cogwheel** | Gearbox | finer pinwheel |
| fp31m | **Shamrock** | Four-leaf | finer trefoil |
| fp6m | **Mandala** | Starburst | the real, finest kaleidoscope |

Pairs: checker **Harlequin** (Diamond Check) · squares **Pythagoras** (Tilt-a-Square) · octagon **Stop Sign** (Octo-Tile) · circles **Sparkle** (Moons & Stars) · waves **Ripple** (Tide) · hexTri **Nibble** (Corner Cut) · triChecker **Sawtooth** (Pennant) · hexDiamond **Cube Trick** (Tumbling Blocks, a traditional quilt name).

Never repeating: Spectre **Phantom** (Wisp) · Hat to turtle **Shapeshifter** (Hat Trick) · Penrose rhombs **Sunburst** (Five-fold) · Penrose kite and dart **Comet** (Kite Flight) · Ammann-Beenker **Octoweave** (Eight-fold) · Ammann A2 **Golden Bee** (Stairstep).

All 38 are unique, none above 12 characters. Watch for `Nibble` vs bee-world: fine, it is a hexagon being nibbled.

## 2. Descriptive names: confusing for a newcomer

- **"Mirror pinwheel"**, **"Staggered mirrors"**, **"Mirror boxes + half turns"**: "+" names read like a recipe. Better: "Four turns in mirror boxes", "Mirrors, every other strip slid", "Mirror boxes, turned between".
- **"Flip and slide rows"** vs **"Flip-slides + half turns"**: the second sounds like the first plus. Fine in a family list but add the shape of the action: "Flip-slides, turned upside down".
- **"Slide"** (p1): so plain it could be a button. "Slide only" says it is the no-turn, no-flip one.
- **Kaleidoscope** names (square/triangle/six-way/fine): three words for near-identical things. Lead with the count: "Eight-way kaleidoscope", "Six-way (triangle) kaleidoscope", "Twelve-way fine kaleidoscope". The count is the memorable fact; "fine" is jargon.
- **"Fine third turns"**: "fine" means nothing until you know the grid. Keep it but the "i" note or tooltip should say "extra edge directions".
- Pairs and never-repeating names are fine.

## 3. The maths line

Yes, it belongs, but **as a treat, not as a label**: quiet, small, tabular, last. Curious older kids and the "grown-up" half of the audience love secret-code text ("a real code mathematicians use"). The point of the third line is that the learner meets a word they can later search.

Pick **one** notation on the card. IUC (`p6m`) is the one people can *search* for and is already there; it looks like a spaceship serial number, which is exactly intriguing. Orbifold (`*632`) is more "readable" once explained (the digits really are turning points) and reads as a spell, but it needs a legend and is rarer. My vote: **card shows IUC; the tooltip on hover/long-press adds the orbifold** in one clause ("Conway writes it *632: a mirror, then turns of 6, 3 and 2"). Rule of thumb: nobody should need the maths line to use the card.

## 4. The "i" note (about 55 words)

> **Every pattern has a secret code.** Mathematicians sort all repeating patterns into just 17 families, and the small code under each name says which family it is. The code only describes how the copies move (turn, flip, slide). It doesn't say which grid we build them on, so some patterns share one.

**Icon:** "i" in a circle is right (a "?" would clash with the shortcuts, "!" would look like a warning). **Opening:** tap-to-open, always, and also show on hover/focus on a computer; never hover-only. Phones need a tap, keyboard users need focus, and a tap-opened small popover with a close "x" beats a tooltip for 50 words. The popover shouldn't cover the title it explains.

## 5. Hierarchy and a push-back

**Biggest and boldest: the nickname.** It is what a child points at and what a returning user remembers. Second line: descriptive name in regular weight (the "what is it" for newcomers and the thing the search finds). Third: the maths code smallest, muted, monospace-ish, so it reads as a badge not a title.

**Push-back:** three lines under a card picture at 470 px wide (five cards a row) is crowded; and with 38 cards, three-line labels might drown the pictures, which are the best part. If it doesn't fit, I'd let the **descriptive name move into the tooltip / search** before I'd drop the nickname or the code. Also: don't let a nickname imply a different thing than the picture ("Funhouse" must not appear on a card that has no mirrors). And "Pythagoras" and "Penrose" names being people are fine; just avoid anything that reads as a brand.
