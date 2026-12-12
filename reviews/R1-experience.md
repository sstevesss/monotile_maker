# R1 step 2: the experience, rethought (2026-12-12)

The owner's brief: an even bigger rethink, inspired by really well-polished apps. For every activity, ask "what is the most
clicks I need to do the thing I want?". Experience first; looks come afterwards. This is the plan for that experience. The
grey-box sketches are in `mockups/redesign.html` (layout only, no styling).

## 1. What people come here to do

Five jobs, in the order a visit usually goes:

| Job | What it means | How often |
|---|---|---|
| **Get a tile** | start blank or from a starter, pick how it repeats, sculpt the shape | every design |
| **Decorate it** | paint, with brushes, colours, effects, layers | most designs, many actions |
| **Look at it** | zoom, move, one tile alone, guides, tile colours, night tiles | constantly, in passing |
| **Keep or share it** | it is kept; a link, a picture, a print, a 3D file | once or twice per design |
| **Play** | variations (mutations), fit to a silhouette, replay, never-repeating tiles | now and then |

The core loop is **shape ⇄ paint ⇄ look**, repeated dozens of times. Moving round that loop must cost nothing. Today it
costs a page change each time: the Sculpt page, the Colours page, the Pattern page.

## 2. Principles (with the apps that do them best)

1. **The canvas is the app** (Procreate, Freeform). The panels give way to the drawing: nothing sits over it unless asked.
   Tab hides everything.
2. **Every tool one click away** (Photoshop, Krita, Figma). No tool lives behind another tool's page. Today, Grow from Paint
   is 2 clicks and Fill from Sculpt is 3.
3. **A tool's settings appear where you look, while it is in hand** (Photoshop's options bar, tldraw's style panel). Size and
   strength need 0 clicks to change.
4. **Show the state, not just the button** (Google Docs "Saved", Figma's layer name). For example "Repeat: Half turns ▾"
   instead of "Pattern", and "Vine ▾" instead of a wand icon. You see what is chosen without opening anything.
5. **Nothing to save** (Procreate's gallery, Excalidraw, Google Docs). Every design is kept as you go, in My designs.
   Save as a step disappears, and so does every "are you sure?" that only protected unsaved work.
6. **Undo instead of asking** (Gmail's Undo send). Asking costs a click every time; Undo costs one only when you regret.
   Every change can be undone, so the app never asks.
7. **One way out** (Canva and Figma's Share). Link, picture, colouring page, SVG, 3D and file all live behind one Share
   button, with the most common one first.
8. **Libraries look like what they make** (Procreate's brush library, Canva's templates). Brushes, repeats and starters are
   chosen from pictures.
9. **Everything can be found by typing** (Figma, Linear, VS Code command palettes). Ctrl+K, type "mirror" or "neon", Enter.
   This puts a ceiling on clicks for every action, however rare.
10. **One layout, both editors.** Never-repeating tiles become a kind of repeat, chosen with the others, with the same
    tools: sculpt their edges, paint them, look at them. No separate world with its own rules.

## 3. The new layout

```
┌──────────────────────────────────────────────────────────────────────────┐
│ ☰  Fish ✓ Saved          [ Repeat: Half turns ▾ ]   [ 🔍 ]     [ Share ] │  top bar
├──────────────────────────────────────────────────────────────────────────┤
│ ┌─────────────── settings of the tool in hand ───────────────┐           │  context bar
│ │ ● colour · Vine ▾ · Size ━━● · Opacity ━━━● · Neon ▾ · ≣ 2 │           │  (0 clicks)
│ └────────────────────────────────────────────────────────────┘           │
│ ┌──┐                                                                     │
│ │⇢ │ Push                                                                │
│ │⊕ │ Grow        canvas, edge to edge                                    │
│ │⊖ │ Carve                                                               │
│ │∿ │ Curves                                                              │
│ │──│                                                                     │
│ │✎ │ Brush                                                               │
│ │⌫ │ Eraser                                                              │
│ │◧ │ Fill                                                                │
│ │□ │ Shapes                                                              │
│ │⬚ │ Select                                                              │
│ └──┘                                                                     │
│ [↶ ↷]                                      [ ◐ night · 👁 · 1 tile · − 100% + · Fit ] │
└──────────────────────────────────────────────────────────────────────────┘
```

- **Top bar.**
  - Left: ☰ menu (New, My designs, Open a file, Replay, Settings, Help), then the design's **name** (click to rename) and
    whether it is saved.
  - Middle: the **Repeat** button. It names the current kind (Half turns, Pair: …, Spectre (never repeats)) and opens the
    repeat library.
  - Right: 🔍 (the command palette) and **Share**.
- **Tool strip (left).** Every tool, in two groups: shape (Push, Grow, Carve, Curves) and paint (Brush, Eraser, Fill, Shapes,
  Select). Names show beside the icons until the strip is narrowed. Pan is not a tool: Space, the middle button or two
  fingers move the view, and the hand is in the command palette.
- **Context bar (top, under the top bar).** Only the tool in hand, all of it at once.
  - Sculpt tools: Size, Strength, Keep in one piece, Smooth step, Variations.
  - Brush: colour, brush ▾, Size, Opacity, Effect ▾, Layers.
  - Fill: colour, Plain/Gradient, Tolerance, Layers.
  - The others the same way.
  - Rare settings (Steadiness, Soft edge, Glow) fold out from their brush's ▾.
- **Popovers instead of the side panel.** The brush library, the colour picker (palettes, recent colours, tile inks, picker,
  hex), layers and the repeat library open as popovers from their buttons and close when you draw. The side panel goes:
  the canvas gets the whole window.
- **View cluster (bottom right).** Night tiles, Guides, One tile, zoom, Fit. It is the same in both editors.
- **Undo and Redo (bottom left)**, always both shown, greyed out when there is nothing to undo or redo.
- **Never-repeating tiles.** Same layout.
  - Push is the edge editor, on the canvas: drag the tile's edge and every tile follows, as now in the side editor, which
    stays in Push's ▾ as "Edge in detail".
  - Brush, Eraser and the paint settings work as they do now.
  - Repeat ▾ holds Spectre, Hat, Penrose and the rest beside the repeating kinds.
  - The Move tool disappears; drag with Space or two fingers, like everywhere else.
  - Tile colours and night tiles are in the same places as for repeating tiles.

### The libraries (popovers)
- **Repeat library.** Three tabs: *Repeating* (the 17 kinds, in the groups we have, with pictures), *Pairs* (two tiles) and
  *Never repeating* (the six). Under them: Detail, Tile colours, Mix. One click on a picture changes the repeat. Undo puts
  it back, and nothing asks first.
- **Brush library.** Every brush as a picture of its own stroke, in one grid: Pencil, Soft, Speckle, Vine, Rope, Braid and
  the rest of the pattern brushes, your own, and the stamps. ＋ makes a new brush. Today Vine takes 4 clicks; here it is 2.
- **Colour popover.** Recent colours on the top row, then From the tiles, the palettes, the picker and hex. Recent colours
  also sit in the context bar as 5 dots, so the colours you use most are 0 clicks away.
- **New (from ☰, or Ctrl+N inside the app).** One sheet:
  - Blank, with three pictures: one tile, a pair, never repeating
  - the starters and Surprise me
  - Fit to a silhouette
  - Open a file
  - the most recent designs

  Nothing is lost by starting something new: the old design is already in My designs.
- **Share.** One sheet:
  - a big preview, with **Copy link** and **Download picture** at the top
  - below them: colouring page, tile picture, SVG, 3D print, project file
  - each one remembers its last size

## 4. Clicks for every job: now, and in the new layout

The most clicks needed (desktop), counting a key as one.

| Job | Now | New | How |
|---|---|---|---|
| Keep my work | 2 (My designs, Save) | **0** | kept as you go |
| Start a blank design | 1-2 (New, maybe "Start again") | **2** | New, Blank (nothing to confirm) |
| Open a starter | 2-3 | **2** | New, starter |
| Go back to an earlier design | 2 | **2** | ☰ My designs, the design (or recents in New) |
| Sculpt | 0 | **0** | Push is in hand at the start |
| Switch Push ⇄ Grow ⇄ Carve ⇄ Curves | 1 (2 from Paint) | **1** | strip or 1-4 |
| Smooth step | 1 (2 from Paint) | **1** | context bar or S |
| Switch sculpting ⇄ painting | 1 | **1** | strip, or B / 1 |
| Brush size or opacity | 0 on the Colours page, 1-2 elsewhere | **0** | context bar, [ ] |
| Pick a recent colour | 1-2 | **1** | a dot in the context bar |
| Pick any colour | 2 | **2** | colour, swatch |
| Vine or a pattern brush | 4 | **2** | brush ▾, picture |
| Neon or Metallic | 2 (Paint, Neon on the Colours page) | **2** | Effect ▾, Neon |
| Eraser, Fill, Shapes, Select | 2 from Sculpt | **1** | strip, or E / G / U / V |
| Layers | 3 (Paint, scroll, open Layers) | **1** | layers button in the context bar |
| Change the kind of repeat | 2 | **2** | Repeat ▾, picture |
| Switch to never-repeating | 1 (top switch) | **2** | Repeat ▾, Never repeating tab, picture (tab remembered: 2) |
| Turn tiles to night | 3 (Pattern, tick, back) | **1** | moon in the view cluster |
| One tile alone, guides, Fit | 1 | **1** | view cluster, or O / G / 0 |
| Copy a link | 3 | **2** | Share, Copy link |
| Download a picture | 2 | **2** | Share, Download picture |
| Save a project file | 3 | **2** | Share, Project file |
| Variations (mutations) | 2 (Explore, Show 8) | **1** | Variations in the Sculpt context bar |
| Fit to a silhouette | 2 | **2** | New, Fit to a silhouette |
| Hide everything but the drawing | none | **1** | Tab |
| Any action at all | varies | **Ctrl+K + a word** | command palette |

Phone: the same counts, except that the tool strip becomes the bottom dock (one tap). The context bar becomes a strip above
the dock: Size and Opacity are two short sliders on the left edge (Procreate's), the rest open in a sheet. Share and ☰ are
at the top: My designs and New are 2 taps, not 2 taps behind More.

## 5. Reasoning, the other way round: what could go wrong

- **A strip with nine tools is longer than today's.** Grouped with a line between shape and paint, it fits 640 pixels of
  height. On phones the dock shows Sculpt ▾ (the four), Brush, Eraser and More ▾ (Fill, Shapes, Select), so it is one tap
  for the common ones and two for the rest.
- **Popovers hide settings that were always visible.** Only rare ones: everything used while working (size, opacity,
  strength, colour, effect) is in the context bar. Libraries close by themselves the moment you touch the canvas.
- **"Nothing to save" can feel scary.** The name shows "Saved" at all times. My designs keeps old versions of a design:
  Undo goes back through the visit; Versions (☰) go back further. A design you never touched is not kept, so a quick look
  does not fill the gallery.
- **No confirmations means more slips.** Every slip is one Undo, including New, a change of repeat and Clear drawing. The
  last one also shows a message: "Drawing cleared. Undo".
- **Two-tile and never-repeating designs inside one Repeat library.** They are different kinds of tiling, but to a person
  they are all "how the tiles fit together". The tabs keep them apart without a separate switch.
- **Taking Pan away as a tool.** It stays in the command palette and as H for people who look for it. Touch already pans
  with two fingers, and the mouse with Space or the middle button.
- **The context bar on small laptop screens.** It wraps into two rows below 1000 pixels, and folds less-used parts behind ▾.

## 6. Keys

Our own set, matching the usual art-app keys wherever they do not clash with this app's own. Any key can be changed in the
shortcut list (? or ☰ Help). The list, the tooltips and the command palette show the keys in use.

| Action | Key | Change |
|---|---|---|
| Push, Grow, Carve, Curves | 1 2 3 4 | same |
| Brush, Eraser, pick a colour | B, E, I or hold Alt | same |
| Fill | G | new (was guides) |
| Shapes | U | new |
| Select | V (also M) | new (V was One tile) |
| Brush size, opacity | [ ], Shift + [ ] | opacity now listed |
| Colour used before | X | same |
| Repeat library | R | new |
| Turn the view | Shift + drag, or Shift + R | new |
| One tile alone | O | was V |
| Guides | ' (apostrophe) | was G |
| Night tiles | N | new |
| Hide everything but the drawing | Tab | new |
| Smooth step | S | same |
| Command palette | Ctrl+K, or / | new |
| New | Ctrl+Alt+N (the browser keeps Ctrl+N) | new |
| Share | Ctrl+Shift+E | new |
| Undo, Redo | Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y | same |
| Zoom, Fit | + -, Ctrl + + / -, 0, Ctrl+0 | Ctrl versions added |
| Pan | Space, middle button, H | same |

Never-repeating tiles get the same keys (today most do nothing there).

## 7. What this means for building (after the mockup is approved)

Larger than the earlier layout phases: about **XL**. Suggested batches, each one commit, with the checks kept working:
1. Autosaved designs: every design in My designs, the name and "Saved" in the top bar, no more asking before New. The
   save format does not change.
2. The top bar, Share sheet and New sheet; Explore and More go.
3. The tool strip with every tool, and the context bar for each tool.
4. Popovers: brush library, colours, layers, repeat library. The side panel goes.
5. Never-repeating tiles in the same layout: Repeat library tabs, edge editing on the canvas, no Move tool.
6. Keys, changing keys, and the command palette.
7. Phone: the dock, the edge sliders, sheets.
8. Then looks (R1's aesthetic pass), then R2 (speed).

Fingerprints stay as they are (layout only). The frame checks are rewritten batch by batch.

## Questions for the owner
1. **Nothing to save:** every design kept automatically in My designs, with "Saved" showing. Yes?
2. **The side panel goes**, replaced by the context bar and popovers. Yes?
3. **Never-repeating tiles join the Repeat library**, and the top One tile / Two tiles / Aperiodic switch goes. Yes?
4. **Follow the thread:** keep it only in the command palette (and T), off the strip? It was the one you lost interest in.
5. **The keys above**, with any key changeable. Yes?

## 8. Folded in: the research and a three-critic review (2026-12-12)

After the owner's five yeses, two more inputs:
- the research in `R1-research.md`
- a short review by three critics, each arguing from a different point of view: a complete newcomer (Norman: can I
  find it and understand it), a working illustrator (flow, muscle memory, speed) and phone-first play (one thumb, delight,
  sharing)

Where they disagreed, the decision and the reason are given.

### Changes to the plan

| Change | From | Batch |
|---|---|---|
| **Quick wheel at the pointer**: right-click, a long press, or the pen's button. It shows the last 6 colours, the last 4 brushes, eraser, Undo and Hide panels, and a flick picks without looking once it is learned. **On phones it is the main way** to change brush or colour; the libraries become the fuller backup. | research, phone | 6 (phone: 7) |
| **Hold a key for a quick errand**: hold E (or I, 1-3, V) to use that tool while it is held, and let go to go back. A tap switches for good. | research | 6 |
| **Size and opacity on the canvas**: hold Ctrl (today's size drag) and drag sideways for size, up and down for opacity. No trip to the bar. | illustrator | 3 |
| **Pen rules**: once a pen is used, one finger moves the view. A finger held down while drawing gives a straight line. The pen's eraser end erases. | research | 7 |
| **Repeat library: one scrolling grid, not three tabs.** "Popular" first (5 kinds, each shown as a small 2 x 2 patch), then the groups with headings (Slide and turn, With mirrors, Kaleidoscopes, Pairs, Never repeating), and search chips at the top. All three critics objected to the tabs, because choosing a tab is one more decision each time. | all three | 4 |
| **Preview on point**: pointing at a repeat, brush or effect shows it on your design until you move away; a click keeps it. On a phone, a press-and-hold previews. | research | 4 |
| **Duplicate**, and **Ctrl+S saves a named version** (a point to go back to), on top of the autosave. Artists branch before a risky change. | research, illustrator | 1 |
| **Never lose work**: ask the browser to keep our storage, "Back up all designs" in ☰, and a gentle reminder after 30 days without a backup. | research | 1 |
| **Big actions show Undo for 10 seconds**, in plain words: "Started a new design. Your last one is in My designs. **Undo**". This is how "no questions asked" stays safe. | newcomer | 1 |
| **Tool names show by default** beside the icons (they can be hidden in Settings). Each tool's settings bar starts with one plain line: "Push: drag the tile's edge; every copy follows." | newcomer | 3 |
| **"Your tile"**: when a sculpt tool is picked, the tile itself is outlined and the copies dim for a moment, so it is clear what you are shaping. | newcomer | 3 |
| **The first minute**: on the very first visit, three hints, each gone once done and never shown again. "Drag this edge", then "Now paint it" (at Brush), then "Share it" (at Share). | newcomer | 3 |
| **Phone: Share and Undo in thumb reach.** Share sits in the bottom dock and Undo is a big button at the lower left. The two-finger tap for undo is shown once, as a small hint. The top keeps only the name and "Saved". | phone | 7 |
| **Moved keys say where they went**: pressing an old key (V, G) shows "One tile is now O" for the first few times. The keys table stays as the owner approved it. | illustrator | 6 |
| **Export again**: Ctrl+Shift+E repeats the last export with the same settings. The Share window opens with Ctrl+E. | illustrator | 2 |
| **Surprise**: a die button (and shaking a phone) makes a nearby random shape that ripples across the pattern; press again for another. The very first visit opens on a pretty starter, not a plain square. | phone | 2 |
| **Remix**: someone opening a shared link sees the pattern, with a "Make it mine" button that copies it into their own designs. | phone | 2 |
| **What moved**: a one-time card, and search answers the old names (Pattern, Explore, Colours, More). | research, illustrator | 6 |
| **Creativity Support Index**: the owner fills in the 12-question form before batch 1 and after batch 7. It is not part of the app. | research | — |

### Not taken in (for now), and why
- **Keep all the old keys** (newcomer). The owner approved the new table, and the moved-key hints soften the change.
- **Hide the wheel and the hold-a-key errands from newcomers** (newcomer). Neither shows unless you right-click, long
  press or hold a key, so newcomers never meet them.
- **A dockable, pinnable settings bar** (illustrator). The on-canvas size and opacity drag and the wheel remove most
  trips. Docking can come later if trips still hurt.
- **No search on phones** (phone). It stays, but only inside ☰, not in the top bar.
- **Undo history that survives a reload** (illustrator). It needs the whole Undo list saved, which is heavy with painting.
  Named versions and Duplicate cover the risky moments. To be looked at in R2 (speed).
- **Later list** (good, but not part of this redesign):
  - a pinnable mini-view of the repeat beside the canvas: it would draw the pattern twice, so measure first
  - a reference (tracing) layer behind the tile
  - an animated, slowly scrolling share preview

## 9. Second review round: four more critics (2026-12-12)

The four critics:
- **accessibility**: low vision, colour blindness, tremor, keyboard only, screen readers
- **maths teacher**: a classroom of 12-year-olds, and Escher fans
- **maker**: fabric printing, laser cutters and Cricut, 3D printing
- **sceptical engineer**: cost, speed and data loss

### Decisions

**Batch order (engineer): 1, 3, 2, 4, 6, 7, then 5 last.**
- The side panel stays available as a fallback until each popover replacing it has proven itself.
- check.py gets a thin layer so the old frame checks keep working while the layout moves.

**Batch 1 (autosave), made safe (engineer):**
- Writes happen only after about 2 s without changes, and when the tab is hidden or closed. Never during a drag.
- "Saved" shows only once the write has succeeded; otherwise "Not saved · Retry".
- The existing localStorage autosaves stay as a second copy until the new way has proven itself.
- Kept, because they are cheap:
  - the storage request (one line)
  - Duplicate
  - Ctrl+S "Save a version" (a dated copy in My designs)
  - "Back up all designs"
- Deferred: the 30-day backup reminder.

**Undo notes (accessibility):** a note with Undo after a big action stays until the next action or until it is closed (not 10
seconds). Screen readers announce it, and Ctrl+Z always works.

**Preview on point, shrunk (engineer):** the repeat kinds show static pictures (a 2 x 2 patch) instead of re-tiling your
design while you point; re-tiling is the heaviest thing the app does. Brushes and effects show a ready-drawn sample stroke.
The phone press-and-hold preview is dropped.

**Never-repeating tiles (engineer):** they keep their own canvas and code. Only the frame is shared: top bar, strip, settings
bar, keys and the Repeat library. The two editors are not merged.

**Every gesture has a plain way too (accessibility):**
- size and opacity stay as sliders with number boxes in the bar
- everything in the wheel can also be reached from buttons and search
- the wheel's items are 44 px and can be clicked as well as flicked
- a setting "Tap instead of hold" covers the hold-a-key errands
- a setting turns single-key shortcuts off (WCAG 2.1.4)

**Hide-the-panels moves from Tab to F** (accessibility). Tab moves the keyboard between controls. A small "Show panels"
button stays visible.

**Accessibility basics, from batch 3 on:**
- a visible focus ring
- real names and pressed states on buttons
- states shown in words or shapes, never colour alone
- 4.5:1 text contrast
- popovers that close with Esc and return the keyboard to their button
- `prefers-reduced-motion` respected (ripples, dimming)
- Settings "Larger controls and text" (100/125/150%)

**Names for the maths (teacher):** under each repeat's plain name, its proper name in small print (p2, p4g, p31m) and a
"?" with a two-line plain explanation (batch 4). The matching-edge colours (phase 6) are already the "Escher ghost" the
teacher asked for: make them easier to find (the first-minute hint shows them).

**Share for makers (batch 2):**
- each picture option shows its real size (cm or inches at a chosen DPI) and warns under 150 DPI
- the tile SVG and 3D show the tile's size in mm and the thinnest part, with a warning under 1.2 mm for 3D
- the colouring page and SVG show "colours used: n"
- export settings are kept with each design, not across designs
- "Export again" says the file name and size in its message

**Engineer's cuts, partly taken:**
- Deferred until after batch 7:
  - the desktop wheel (the phone wheel stays in batch 7)
  - shake
  - first-minute hints
  - the What moved card
  - changeable keys (shortcuts can still be turned off)
- Kept, because they are cheap:
  - the Surprise button (it already exists)
  - "Make it mine" wording on shared links
  - moved-key hints
  - search answering old names

### The later list (after the redesign)
- **Show me why** (key Y): every turning point, mirror and glide drawn on the pattern; hold to watch a copy turn or slide
  onto its neighbour. The data is already there (11b). The teacher's best idea; a strong candidate for straight after R1.
- **Print sheet**: N tiles on A4 or a 12 x 12 inch mat with cut lines, spacing and piece counts (mirror images counted).
  Serves both the maker (Cricut, laser) and the teacher ("Print for class").
- **Classroom**: a `#class` link that opens a set task with no distractions, plus "Hand in" (a named link or file).
- Mock-ups at true scale (tea towel, floor), cutter kerf offset, a colour-blind-safe palette, "Describe my design" for
  screen readers, a pinnable mini-view, a tracing layer.

## 10. Batch 2 gets codes for everything you make (owner, 2026-12-12)
- Brushes, palettes and gradients can be shared as a link, or as a code to paste.
- Opening a brush link adds the brush to your brushes and puts it in your hand. It does not ask, and you can delete it.
- The brush gallery gets "Add a brush from a code".
- Codes are packed the way design links are and checked by `readBrush`. The 24 ready brushes come to 190-2,500 characters;
  palettes and gradients to under 100.
- There is no public library: that would need a server.

## 11. Brushes and stamps from SVG files (owner, 2026-12-12; next after batch 4)
Owner: "let people export a brush as an svg and import them from svgs ... then people could make their own stamps and stuff
with high precision and get to see them in the tiling!"
- Export: each brush's own piece as an SVG (lines as strokes, fills as paths), with its settings inside, so it comes back unchanged.
- Import: an SVG becomes a brush piece or a stamp of your own (one click places it). Paths, basic shapes, transforms, fills and
  strokes are read; curves become points. Choose: keep its colours, or follow the ink; bend or stamp.
- Limits, said plainly on import: text must be outlines; pictures, gradients, blurs and masks are left out; a piece is at most 4
  widths long, 400 parts and 40,000 points (simplified to fit). Files are only read as shapes: nothing in them runs or loads.
