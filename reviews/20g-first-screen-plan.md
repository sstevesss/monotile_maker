# A livelier first screen, and surprises worth a big button (2026-12-31)
Owner: "Start on it" (offer: "a livelier first screen with a big Surprise me button"). From the three visitors (`20e`): first screen dull, eyes on every tile and bright colours loved, starter designs hard to find again.
Branch `first-screen`, from `main` 7e3fe6a. Rests on no published idea: nothing to credit.

## Found
- A first visit shows flat coloured squares and a text box (`#hello`, page.html ~1071; 29b lines 10-16).
- Today's Surprise me (`$('surprise').onclick`, 18-extras; wrapped in 34-new-sheet ~29) makes ragged pixel edges, often in grey or cream. A big button on that would be a let-down.
- Tried: a kind from a good list, two mild `mutate(4)`, then `characterOf` (14b: smooth curves), a bright palette, two googly eyes in the roomiest place of the tile. 20 of 20 worked, 23 to 70 ms each, and it is charming. Prototype: scratchpad `first/proto.js`, `first/proto.py`, picture `first/proto.png`; today's: `first/surprises.png`.

## Build
### 1. Better surprises (everywhere the button is)
- One function `surpriseTile(rnd, opts)` in a new file (say `18b-surprise.js`; it needs 14b, so check the order at call time), used by the button and the first screen; every random choice from `rnd` so a seed gives the same tile.
- Kinds: those that take curves well and look alive: p1 p2 p3 p4 p6 pg pgg p4g p31m tp1 tp2 fp6 fp3 to begin with; drop any that looks dull or cramped. Characters: mostly Ribbon, Octopus, Cookie, Cushion, Zigzag; Pebble comes out nearly plain: leave it out, and turn down any result whose outline is still close to the plain tile. If a character does not fit, try again (at most 6); if all fail, fall back to today's way.
- Colours: Classic, Ocean, Sunset, Neon, Forest, Pastel. Never Greyscale or Paper.
- Eyes: two `stamp` `eye` marks, as Look makes them (28h `lookMark`: the layer "Eyes and lines", `own:1`), so they can be hidden, picked up and rubbed out like any mark. Fully inside the tile with room to spare, a little smaller than the prototype on square-ish tiles, upright on the middle tile, sizes slightly different. About one surprise in four comes without eyes. Two tiles: eyes on both, each on its own tile.
- One Undo step as now, "Another" as now, My designs rules as now (an untouched surprise adds nothing), photos and strips rules as now, never a strip or a locked kind.
- Smoothing, angle, stretch set as the prototype does, and put back by Undo.

### 2. The first screen
- On a first visit (the note's own condition, and no design from a link) the page opens on a creature pattern, not on squares: a hand-picked seed that looks good at 1366x768 and 390x844. It grows out of the plain tile: the sides slide from straight to curved over about 0.9 s (the way `chShow` slides sides, 14b), then the eyes pop in. Reduced motion, a hidden tab or a slow frame: straight to the end. Any press or key ends the growing at once and does what it should.
- It is no Undo step, is not autosaved and is not in My designs until the person changes something; then it is theirs, like any design. A reload before that shows the first screen again.
- The note (`#hello`): "**Welcome!** Every tile here is the same tile. Change one and they all change." Under it one big button **Surprise me** (icon `i-surprise`, full width, at least 48 px high, the page's blue), and a quiet row: **Show me round**, **Ready-made designs**, **Plain tile**. Every button has a tooltip.
- Surprise me keeps the note open, so it can be pressed again and again (each new one may slide or fade in, under 0.4 s, never making a quick second press wait), and puts no "Here you go" message under it. Pressing on the pattern, or any tool, closes the note and works at once on the tile shown. Escape closes it.
- Plain tile and Show me round start from the plain squares as today (the tour's words fit those). Ready-made designs opens New as today.
- Place: must not cover the middle tile at 1366x768 or 390x844, nor the size sliders on the phone if that can be had; today it does cover the push bar. Bottom middle on a computer is worth trying (above the view bar).
- On later visits nothing changes.

### 3. Checks
- The harness must open pages past the first screen (most set `monotile-hello` already; the main page may not): fix it in one place (tests/common.py or the start of check.py), not with a special case in the app.
- New part "first screen": seed gives the same tile; 60 seeds gap-free (the coverage check), eyes inside their tile, never grey or cream, never a strip or locked kind; first visit opens on the creature, nothing stored until a change; one drag keeps it and works; Surprise me five times keeps the note and one Undo each; Plain tile, tour, Ready-made, Escape; a shared link on a first visit shows the link's design; reduced motion; phone; second visit unchanged; keys while the note is open.
- Seeded checks of Surprise me (tests/check.py ~9237-9254, ~13996) will move: update them on purpose, and say which.

## Must not change
Saved files, fingerprints, `mutate` (Explore and others use it), the eight characters, the tour's steps, start-up time for a returning visitor (measure: before and after).

## Finished
`python build.py`; parts run: first screen, surprise, tour, my designs, gallery, visitor fixes, tooltip, phone, characters, share link, undo. A sheet of 24 surprises looked at (none ugly, none with an eye over an edge), and the first screen at 1366x768, 1280x800, 390x844 and 844x390, during and after the growing. CODE-NOTES section. Not committed.
