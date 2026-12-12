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
