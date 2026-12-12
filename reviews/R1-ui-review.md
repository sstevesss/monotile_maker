# R1 step 1: UI review (2026-12-12)

No change to the app. Walked every page, bar and window at 1280 x 860 (desktop, light and dark) and 390 x 844 (phone), in
the tile editor (one and two tiles) and the aperiodic editor, with screenshots and an automatic count of controls, tooltips and
touch targets. Worst first.

## Findings

1. **"One tile" means two different things.** The mode switch at the top says One tile / Two tiles / Aperiodic (how many
   tile shapes), and the view pill at the bottom says One tile / Whole pattern (what is shown). Both are on screen at once.
2. **Saving is spread over three places, and there is no Save button.** My designs (this browser, its own button), Project
   file and Link (inside Export), and a silent autosave. Nothing says whether the work is saved. Ctrl+S does nothing.
   Saving a file takes 3 clicks: Export, Project file, Save.
3. **The paint panel is titled "Colours" but holds much more.** Effect (Flat / Neon / Metallic) sits between two palettes,
   and its Glow slider shows even on Flat. Layers are folded away near the bottom. Ghost cursors, Hold to straighten and Clear
   drawing sit under the palettes. "Recent colours" shows an empty heading. "Save these colours as a palette" is greyed out,
   and it is not clear what "these" means.
4. **The aperiodic editor works differently from the tile editor.** There, the tile settings show under Move (the pan tool)
   and the paint panel under Doodle. The tile editor has its own Pattern button and a separate Pan. Night tiles are missing
   there (already on the Later list).
5. **The paint column has 8 icons with no words** (brush, shapes, stamp, fill, eraser, pick, select, follow the thread).
   The magic-brush button in the bar is a wand icon with no word. Steadiness shows for every brush. The column and the bar
   sit over the drawing.
6. **Explore is a grab-bag:** starter designs, fit to a silhouette, breed (mutations) and replay. Starter designs would be
   easier to find under New; the rest are fun extras.
7. **Pattern page:** Kaleidoscopes is folded behind a small arrow. "Save them with the design" can be ticked while Night tiles
   is off. "Mix from" (colour, kind, Random) is unclear. Reset to roundest is off the bottom, out of sight at this window size.
8. **Sculpt page:** the long help paragraph about turning points and mirrors sits under the controls in small grey text, and
   is easy to miss.
9. **Tooltips missing:** Kaleidoscopes (the fold), More palettes, Layers (the fold), Close in the shortcut list. Everything
   else has one.
10. **Phone touch targets under 44 pixels:**
    - the mode switch (40 tall), the Sculpt switch, Detail and the number boxes (40)
    - the Kaleidoscopes fold (15 tall)
    - the Night tiles and Save-them tick boxes and their rows
    - the Mix colour (27 tall)
    - Pull up for more (40)
11. **Phone:** New, My designs and Export are only in More (2 taps each). The sheet's own title row repeats the tool name.
12. **Keys:** Shift + [ ] (opacity) works but is not in the shortcut list. In the aperiodic editor the paint keys do nothing,
    though Doodle now uses the paint panel.
13. **Small things:**
    - the panel is see-through over busy art, so some text sits on colour
    - the tool strip's Sculpt icon changes with the last sculpt tool, which can look like a different tool
    - the Undo pill stands alone in the corner, and Redo only appears once there is something to redo

## Clicks for common jobs (desktop)

| Job | Now |
|---|---|
| Start again | New, then "Start again" if the tile was changed (2) |
| Open a starter design | Explore, then a starter, then answer if the tile was changed (2-3) |
| Sculpt | Nothing: Push is the starting tool (0) |
| Paint with a colour | Paint, then a swatch (2); Vine: + the wand and Vine (4) |
| Change the kind of repeat | Pattern, then a card (2) |
| Save in this browser | My designs, then Save to My designs (2) |
| Save a file | Export, then Project file, then Save (3) |
| Share a link | Export, then Link, then Copy (3) |
| Save a picture | Export, then Save picture (2) |
| Phone: My designs or Export | More, then the button (2), then as above |

## Keys: ours and the usual ones

Usual: what most painting and drawing apps use.

| Action | Ours | Usual | Suggestion |
|---|---|---|---|
| Brush | B | B | keep |
| Eraser | E | E | keep |
| Pick a colour | I, hold Alt | I, hold Alt | keep |
| Brush size | [ ] | [ ] | keep |
| Opacity | Shift + [ ] (not listed) | number keys 1-0, or a slider | list it |
| Colour used before | X | X swaps the two colours | keep |
| Select and move | M | V (move), M (box), L (lasso) | keep M, add V if One tile view moves |
| One tile view | V | (V is move) | move to O or Tab |
| Pan tool | H | H | keep |
| Pan while held | Space | Space | keep |
| Fit to the window | 0 | Ctrl+0 | keep 0, add Ctrl+0 |
| Zoom | + - | Ctrl + + / - | keep, add Ctrl+ |
| Turn the view | none | R | add R (drag to turn) |
| Shapes | none (button only) | U | add U |
| Fill | none (button only) | G, or Shift+B | add (G is taken by guides) |
| Hide guides | G | Ctrl+' or Ctrl+; | keep G, or move if Fill takes G |
| Hide the panels | none | Tab | add Tab |
| Save | none | Ctrl+S | add: save to My designs |
| Export | none | Ctrl+Shift+E (some apps) | optional |
| Sculpt tools | 1 2 3 4 | (numbers: opacity) | keep: this app's own |
| Paint | P | (P: pen tool in some apps) | keep |
| Smooth step | S | (S: various) | keep |
| Follow the thread | T | (T: text) | keep, rarely used |
| Undo / Redo | Ctrl+Z, Ctrl+Shift+Z, Ctrl+Y | the same | keep |

Key sets ("Use the keys from..."): one set per kind of app would mostly change V, G, R, U and Tab. Our current keys already
match the common ones for B, E, I, [ ], X, H, Space and undo. My suggestion: our own set, made to match the usual keys where
they do not clash. Then the owner can change single keys, which covers anyone used to another app.

## Open for the owner
- How far to go: a tidy-up of the list above, or a bigger rethink (for example one Save button with a status, a paint panel
  split into Brush and Colours, and Explore folded into New).
- Whether the side panel stays (desktop), or becomes pages that slide over only when asked.
- Keys: one set of our own close to the usual ones, plus changing single keys; or several "use the keys from" sets.
