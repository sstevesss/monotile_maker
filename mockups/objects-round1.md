# Round 1 reviews of the object list mockup

## Illustrator
What works: top-first order, thumbnails, eye, search, restack buttons, move to layer and pick-on-canvas match Illustrator/Affinity layer panels. Ctrl+] / Ctrl+[ and one Undo per change are expected. The groups shot reads clearly.
Fix first: 1. Duplicate names ("Grey line" six times) are unusable: number them or show stacking number. 2. Thumbnails small, grey-on-grey; hidden rows hard to tell apart: enlarge, clearer hidden state. 3. Selected row and group children both get a blue left bar: mark children differently. 4. "The eye hides an object here only" unclear in a repeating pattern: I'd expect every copy. 5. Two layer dropdowns (bar and panel): keep one. 6. Missing: per-object lock, Duplicate row action.
Questions: Groups yes, in the first build, not later. Click on the drawing picks the whole group; double-click enters it (Illustrator/Affinity). Hidden objects left out of exports, with a line in the export window ("3 hidden objects left out"). Words with the Top/Up/Down/Bottom icons.

## App designer
Panel hierarchy clear; picked-row blue matches Select bar. The three-line footer repeats the bar hint: clutter, move to "?" or tooltip.
Biggest problem: names and thumbnails ("Grey line" over and over): numbers or position hints ("top left"), bigger thumbnails.
Discoverability: Objects button beside Layer is good. On phones only from Select bar or Menu, not bottom toolbar. Restack shortcuts only in spec: put them in tooltips.
Touch: rows big enough; drag dots and group triangles ~16 px too small. Phone restack buttons icon-only vs words on desktop: match.
States: picked clear. Hidden adequate but grey eyes low contrast. In groups, child rows also get blue bars, so "picked" and "member" look alike.
Questions: Groups yes as a second step, but do NOT make a plain click on the drawing pick the whole group: Select is the most used tool, per-stroke picking should stay default; double-click to enter a group or pick groups from the list. Hidden objects left out of exports, shown in export preview. Changes: numbered names, bigger thumbnails, phone labels, tooltip instead of footer.

## Everyday user
Mostly understandable: list, eye, picked box, Top/Up/Down/Bottom make sense. "Restack" and "Move to layer" unclear; how does "Objects" differ from "Layer 1"? Would first click a row and watch the box move, then rename. Puzzling: "Restack", "kind", Group/Ungroup (desktop only), the four unlabelled phone arrows. Would use it, e.g. to put a nose in front of an eye. Problem: most rows are "Grey line" with near-identical thumbnails: wants numbers or bigger pictures.
Questions: Groups yes (moving an eye as one piece is the obvious need), second step fine. Hidden left out of exports, say it once in the Share window. Change: unique default names, Group button on phone too.

## The designer's (Opus) proposed direction after round 1
Numbered names, bigger pictures, groups in the first build with the illustrator's click rule (click picks the group, double-click reaches one part), hidden objects left out of exports with a note in the Share window, one layer dropdown, plain words instead of "Restack"/"kind", labelled phone buttons, tooltips instead of the footer text.
Note: Select already uses a double press on a corner dot / edge of one picked corner shape to add or remove corners (I8 step 2c).
