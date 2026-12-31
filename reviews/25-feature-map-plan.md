# A map of what the app can do (2026-12-31)
Owner: "is there not some kind of feature glossary or map for this app? it's getting rather large, you could benefit from some kind of semantic model for this app", then "just build it for your sake, we can turn it into some kind of cool interactable chart with linked vertices and stuff later for a demonstration of the building of this app, but firstly make something that helps you and future conversatiosn with you the most".
Why: the staircase edges were planned as a fault; the slider Smooth, standing at 0, was the whole cause, and no note said so. Starts after `clean-edges` is done (one builder at a time). New files, a check and a line in the notes: no app code.

## What a reader (Claude, at the start of a job) must be able to ask, and get in one short answer
1. "What already deals with <jagged, lost my tile, too big, eyes>?" in everyday words, the user's words for the trouble included.
2. "What does this control do, where is it on a computer and on a phone, where does it start, how far does it go, is it remembered?"
3. "If I change this, what else follows?" (Smooth: the drawn line, saved pictures, 3D, cut-outs; not the cells.)
4. "Which file and function, and which section of CODE-NOTES?"
5. "Which checks cover it?"

## The pieces
- **`features/map.json`: the source, written by hand.** One node per feature (about 120 to 170, not one per button): `id`, `name` (as on screen), `kind` (tool, setting, view, export, window, idea, store), `does` (one sentence), `words` (what people would call it or complain about), `controls` (ids and command keys in the app), `files` (`06 outline`), `notes` (heading in CODE-NOTES), `checks` (word for check.py), `gotcha` (optional, one line), and `links`: `[{to, how}]` with a small fixed set of `how`: changes, does not change, needs, blocks, part of, instead of, undone by, saved in. Ideas that are not buttons are nodes too: cells, outline, stroke, layer, kind of repeat, copy, My designs entry, Undo step, autosave.
- **`tools/make_features.py`** opens the built page (Playwright), reads what can be read: every control with an id (label, tooltip, start value, least, most, step), COMMANDS (35: name, words, key, `at`), the pop-ups and phone sheets each control sits in, localStorage keys. Joins that with `map.json` into **`FEATURES.md`** (generated, never edited by hand): grouped, one line per feature, at most about 300 characters, made to be searched and not read through; a short index on top.
- **`python tools/feature.py word [word...]`** prints the matching features (names, words, does, controls, tooltips) best first, each with where it is, start and range, files, notes, checks, gotcha and its links both ways. At most 5 full answers, then names only. Under a second: it reads a generated `features/built.json`, not the page.
- **Check, part "feature map"**: every control with an id and every command is in a node or in a short list `ignored` with a reason; every id, file, function, heading, check word and link in the map exists; `FEATURES.md` and `built.json` match a fresh build. The failure says what to add.
- **CLAUDE.md** (owner, 2026-12-31: "once you are satisfied with the feature map ensure it is a perogative to use in the claude.md"): only after the ten questions pass, and written by the planner, not the builder. A must, near the top and not one tip among many: before planning, searching the code or calling something a fault, run `python tools/feature.py` with the owner's own words; a step that adds or changes a feature is not finished until its node is. The same line goes in the block every builder and reviewer brief starts from, and in HANDOVER.

## How to be sure it helps
Ten questions written before the build, answered with `feature.py` only, by someone who has not seen the app: why are edges stepped; where did my tile go; outlines show in my saved picture; how do I make tiles longer; what does the eye button affect; why does the edge not move here; can I hide one drawing; how do I print it; what is kept after a reload; which kinds cannot be sculpted. Pass: at least 9 right, in at most two lookups each. Also count the text read against finding it with search today.

## Later (the owner's idea, not now)
A picture of the map with linked points to pull about, for the talk on how the app was built: nodes, kinds and links are already data; add the phase each came from (`since`, filled in now where CODE-NOTES says it). Perhaps a glossary in the app.
