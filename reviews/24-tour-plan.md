# Phase 24: the first-time tour (plan, 2026-12-23)

Owner: "Start the tour". Brief: "First-time experience that walks through a few features: Switching patterns; Trying curved mode; Easy to turn off"; "maybe it focuses on the thing it wants the user to click via a spotlight or visually blurring everything else". Read first: ROADMAP "Phase 24"; `29b-welcome-and-starters.js` 10-16 (`#hello`), `40-idea-note.js`, `37-phone.js`, `28-frame.js` about 92 (phone menu), 28d (pop-ups, menu), `#hello` styles in page.html 187.

## Settled
- **Dim with a spotlight, not blur.** Timed over a real push at 1440x900: with a graphics card both run at 60 frames a second; without one the dim stays at 60 and the blur falls to 20-30 (median frame 33-50 ms). Pictures: `reviews/shots/tour-mock-dim.png`, `-blur.png`.
- **The dim lifts from the drawing as soon as a drag starts**, and stays off until the next step: the delight is seeing every copy follow. Any cover hides that.
- **Switching the repeat gives a fresh tile** (`symChange`; the old one is kept in `slots`), so the lesson is "switch, then push again: now the copies turn".

## What a newcomer sees
**Welcome note**: "**Welcome!** Change one tile and every copy changes with it. Want a quick look round? It takes about a minute." Buttons: **Show me round** (the blue one), No thanks, Show starter designs. As now: first visit only, put away for good by anything else they do, never on a shared link.

Four steps, a small card beside the spotlight with "1 of 4", one or two short sentences, and always **Skip the tour**; also a quiet **Next** for anyone stuck.
1. **Push.** Light: the middle tile (black outline). "Drag an edge of this tile." Done when a push changed the tile: "Every copy moved too." (stays about 1.5 s, or Next).
2. **Switch the pattern.** Light: Repeat. "Now change how the copies repeat." The list opens lit; "Pick any one you like." After a pick the list closes, light on the middle tile: "A new kind starts with a fresh tile. Push an edge again: see how the copies turn or flip this time." (Say what the kind picked really does: slides, turns, flips, from the symmetry; plain words. A kind whose shape is fixed: "This one has a fixed shape. You can paint it later." and Next.)
3. **Curved.** Light: Curved. "Now bend the whole pattern." Then no dim at all: "Your pattern in a spiral. Try the other shapes on this bar." and Next. (A strip gives a ring: say ring.)
4. **More.** Light: Find anything (phone: Menu). "Everything else is here: type a word, like brush or mirror." Buttons: **Start making** (ends) and Show starter designs.

**Leaving**: Skip, Esc, or the end. The page is as they left it (view as it is, their tile kept, Undo works). It never starts by itself again.
**Again**: "Show me round" in the menu (computer and phone) and in Find anything (tour, help, start, learn, introduction). If there is a design on screen, `galleryFlush()` first and start on a fresh One tile; at the end, or on Skip, their own design comes back exactly, with one sentence saying so. From the never-repeating tab or Two tiles likewise.

## How
- New file `src/js/41-tour.js`; one table of steps (light: a function giving a rectangle; text; when done). Start-up only checks one stored word: no cost for others.
- The dim is one fixed element with a huge `box-shadow` round the hole (as in the mockup), `pointer-events:none`; presses outside the hole are caught at capture and do nothing but nudge the card (never the card itself, Undo, zoom by wheel or pinch). The lit control is the real one. Pop-ups that open must be above the dim. The hole follows resize, a turned phone, scrolling and moving windows (measure on those events, not every frame).
- Listen to what really happened (the tile changed, the symmetry changed, `spiral.on`), not to clicks, so keys and Find anything count too.
- Card: `role="dialog"`, not modal; focus goes to the card, each step read aloud (`aria-live`); Tab reaches card and lit control; with a keyboard only (no push possible) Next works. Reduced motion: no gliding. 44 px targets on phones, never over the lit thing, inside the safe area.
- The idea note (40) and tips wait while the tour runs. Night and light looks both readable. Buttons hidden (`body.bare`): the tour shows them again.
- Storage: `monotile-hello` as now ('seen'); nothing else unless needed, listed in CODE-NOTES. Nothing in the design. Tests and `common.py` must not meet the tour unless they ask.
- If something the tour points at is not there, it goes on to the next step; an error ends it quietly and leaves the page usable.

## Proof (part "first-time tour")
Real mouse and touch, 1440x900, 1024x768, 390x844, 844x390: whole tour by doing; by Next only; Skip and Esc at every step; pressing elsewhere; picking each family of repeat, a strip, a fixed one; closing the list without picking; turning the phone and resizing mid-step; Undo mid-step; reload mid-tour (does not come back); shared link; menu start with own design, painted, with a photo, aperiodic, Two tiles (design equal afterwards, as parsed objects, and still in My designs); keyboard only; dark look; reduced motion; no errors. Push frames during the tour p95 under 17 ms with and without a graphics card. Every control has a tooltip.
Pictures `reviews/shots/tour-*.png`: each step on computer and phone. Look at every one: is it plain where to press, is anything covered?

## Order (commit after each, local only)
(a) spotlight and card, step 1 and leaving; (b) steps 2-4, phone; (c) menu, own design back; (d) checks, notes, pictures.

Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak.
