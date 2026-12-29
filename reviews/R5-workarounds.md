# R5: the workarounds left, ranked (2026-12-25)

No comment in the code carried the `WORKAROUND:` tag, so every piece of `src/js/`, `src/page.html`, `build.py` and `tools/` was searched for the words
that give one away (hairline, seam, grown, past the edge, fallback, for now, waiting times, tiny numbers, repeated styles), and each hit was read.
The search is only as good as its words: a workaround whose comment uses none of them could still be there.

## Repaired: five (branch `claude/project-thread-1f2yo3`), worst first; the last row was only checked
| Where | What it covered up | The proper fix | Measured |
|---|---|---|---|
| `30`, `28h`: naming a design | The Look window's name was tried again after 2 seconds if the design was not written yet. Behind it: Rename could write an older copy back over the newest change | A name waits for the save under way, then renames the newest copy | Old page: the new check loses the last change. New page: keeps it |
| `08b` `bentPicture`: painting bent while you push, without a graphics card | Each mesh piece was grown 0.7 px so no line showed; see-through paint was then laid double | The pieces meet exactly and are added (`lighter`), the same idea as the tiles in R4a | Dots off by more than 8 of 255: solid 430 to 0, half see-through 56,823 to 0 (17% of the picture). 31 to 26 ms |
| `page.html`: 33 separate "hidden means hidden" rules | Any control given a display of its own showed again when hidden, and each one was patched when it was noticed | One rule for everything | 2 controls (Glow and its row) had been missed; they sat in a hidden box, so nobody saw them |
| `28`, `17i`, `38`: the click after a drag | Three guesses at a waiting time (0, 60 and 350 ms), in which a real quick tap could be lost | `dragNoClick`: only the one click a drag leaves is dropped; a new press means a real click | |
| `17e` `bwCan`: the brush window's paint can | The fill was grown two dots in every direction, also out past a thin line | It grows only under the lines | Thinnest line: stuck out by 0.020 of the brush's width, now 0.003 at that place |
| `02d` `ownerAt`: nearest tile when rounding misses | Named in CLAUDE.md as a workaround. Tried on 324,008 points on the edges of all eight exact patterns: never used, the tolerance before it catches them all | Kept for places over ten million cells out; the comment now says so | 0 of 324,008 |

## Left: needs the owner's choice
1. **Never-repeating tiles, the line in the fill colour (`27b` `paintTiles`, M).** Shows only with outlines switched off: tile edges are about half a dot softer than they should be. Cause: neighbours painted over one
   another instead of added. The full fix (R4a tried it) costs 5 to 12 ms more per redraw without a graphics card. **Recommended:** draw it exactly when the picture is still and in every saved picture, and keep the
   quick way only while it moves. Could break: the sliding pan (it compares a slid picture with a drawn one) and its checks; Spectre needs a finer outline.
2. **Never-repeating SVG with outlines off (`27f` `patternSvg`, S to M).** Not a workaround but the same crack with nothing done about it: some viewers show hair-thin lines between tiles. SVG has no everyday way to add colours, so the
   honest choices are one joined shape per colour, or leave it. Found by reading, not looked at in a viewer.

## Left: small, in files other threads are changing
3. `07b` `spAtlasMap` draws a millionth of a dot under size because `repSize` (07) rounds up (S). Proper fix: pass the picture's size in, so nothing is rounded twice. After the solids branch is merged.
4. `page.html`, the Curved bar's five hidden rules: not needed any more (S). After the solids branch is merged.

## Left: low value
5. `08l` `textOverlay` notices while drawing that the design changed under the words being typed, and closes the box a moment later (M). Proper fix: whatever replaces the design closes the words first. About a dozen ways in, no known fault.
6. `17e` `bwCan`: with lines about a hundredth of the brush's width a fill can still stick out by under one of its own dots (S). Cause: the fill is worked out on 60 dots; more dots would change fills people see.

## Looked at and right as they are
- A fill reaches two dots past the tile's outline (`08b`), a doodle a step past an edge (`27e`): the tile cuts it exactly, as a printer bleeds ink past the paper's edge.
- Jelly draws each strip from a wider one (`18`): it needs the extra picture to move sideways.
- The point put "a hair to one side" (`11c` `CELL_HAIR`) and cells kept just inside (`clamp`, 02 to 02c): a rule for ties, the same for every copy.
- Slid pictures drawn in full at rest (`27b`), whole-dot repeats in saved pictures (`18` `wholePixels`), half size without a graphics card (`07b`): speed, with the exact picture where it counts.
- A dot drawn as a line of a thousandth (`08b`, `08c`, `27b`): the browser leaves out a line of no length.
- Smooth, Fit, blur, share links, print kits and the curved views were read but not touched: other threads have them in hand.
