# Phase 16 step 2c: finish Kepler's 4.6.12 as a real kind (plan, Opus, 2026-12-19)

Owner, 2026-12-19, after trying the four paint modes: "Finish Kepler". Builds on the prototype (`16-exact-shapes-prototype-plan.md`,
`16-paint-modes-plan.md`). When done, the switch `?fixed=kepler`, `FIXED_ON` and `41-fixed-start.js` are gone and the kind is always there.
Write everything so that the next exact tiling is mostly one data entry in `02d`.

## 1. Always on
- `FIXED` joins `GRIDS` for good. Surprise me, Fit my shape, breeding and the seeded checks keep skipping `fixed` kinds, so no fingerprint may change.
- The key goes into files for ever, so rename it now: `x4612` (x = exact, then the corner code), later `x31212` and so on.
- Names (the naming panel, 2026-12-19, `I14-exact-names.md`): nickname **Clock faces**, plain name **12-gons, hexagons, squares**, maths line **p6m** (the group only, as on every card), orbifold `*632`.
  The tooltip adds "corners 4.6.12" after the orbifold, says what that means, and credits Kepler, 1619. Search words in `was`: Kepler, dodecagon, 12-gon, Archimedean, 4.6.12, truncated trihexagonal.

## 2. The library card
- Unsculptables tab: a second group under Kaleidoscopes, "Exact shapes" (small text: "true straight sides, at any angle"). Picture by `tools/make_repeats.py` in the
  same style (birds), one new picture, the others byte for byte as before.
- Detail, Corner angle and Stretch have no meaning here: hide or grey them while an exact kind is open.
- The note at the top must stay true. Suggested: "**These tiles can't be reshaped.** Their shapes are fixed, so Push, Grow and Carve rest here. Every paint tool still
  works, and some have their own paint switch to play with. To sculpt a kaleidoscope, pick it in Two tiles."
- Picking it keeps what was on screen first, as any other kind does (`galleryFlush`, kept designs per mode). Picking One tile, Two tiles or any other card from it works, and
  coming back brings the painting back. Give exact kinds their own slot for kept designs, not one per number of tiles.

## 3. Saving
- Files, autosave, My designs (with its small picture), share links and share codes. `openProject`: the number of tiles must be the kind's own; check `s` and `h` as it really is,
  and refuse anything else cleanly. `artRead` accepts `pm` (the four modes only) and tile numbers under the kind's count. Keep it strict.
- No new version number: older pages refuse an unknown kind. Prove that with the page that is live now (`git show origin/main:index.html`), by file, link and
  autosave: a clear message, no errors, nothing lost.
- **Size:** measure files for 50 and 300 strokes in each mode. A stroke's twins can all be worked out again from the copies it touched and its mode, so if Spin's file is more than about
  twice Matching's, save only those and rebuild on opening. Opening must give exactly the same records (compare them).
- Memory and Undo with 300 Spin strokes: measure; say if anything gets slow.

## 4. The places that still think there are at most two tiles
Look window, theme preview, Tile colours, the export window's list of colours, tile exports (one file per SHAPE, not six), layers and objects panels, One tile view, Follow the thread,
Take apart, print kit and 3D. Each must be right, or be switched off here with a tooltip that says why. Report which, as a table. The theme swatch shows three colours.

## 5. Painting left to prove
Eraser in every mode (Spin too), copy and paste, Select on several objects, the objects list (one stroke = one line, not one per twin), gradients, neon and metallic, stamps, SVG brushes.

## 6. Checks, speed, pictures
- 903 pass before. New checks: a round trip by file, autosave, My designs and link in each mode (same records, same pixels); bad files refused (wrong count, wrong mode name, tile number
  too high); switching to other kinds and back; the card, its names and the search words; the sculpt message; the old page refuses. No existing fingerprint re-recorded.
- `bench.py` old page against new for the normal kinds, and the mode timings again. Page size before and after.
- Pictures in `reviews/shots/` (`kepler-...png`): the tab on desktop and phone, day and night; a small painted design using three modes; the Look window; a My designs entry; a tile export.

Commit after each numbered section. Notes: CODE-NOTES (also the new key under "Saving"), ROADMAP, HANDOVER ("built, not pushed"). README is left alone until the push.
