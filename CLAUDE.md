# Monotile Sculptor: notes for Claude

A tessellation editor in one self-contained HTML page (`index.html`): canvas 2D, no dependencies. Hosted
with GitHub Pages from `main`.

**The detail lives in `CODE-NOTES.md`** (every feature, phase and file: names, data shapes, why things are the way they
are). This file keeps only what every session needs. Before changing an area, search `CODE-NOTES.md` for its file number
(`08b`, `17e`) or its function names, and read that section. When you finish a step, add its detail there, and only a rule
that every session needs here.

**Look in the feature map first (a must; owner, 2026-12-31).** Before planning, searching the code or calling something a fault, run
`python tools/feature.py <the owner's own words>` (for example `jagged edges`). It says what already deals with it, where it is, its start
value, what else follows from it, its trouble and fix, the files and the checks. Ask by a feature's id for that one alone.
- It misses about one question in ten and then says so or answers beside the point: search the code as well then, and add what was missing.
- A step that adds or changes a feature is not finished until its node in `features/map.json` is right (then `python tools/make_features.py`;
  how: CODE-NOTES "The feature map"). The check "feature map" catches a missing control, never a sentence that is no longer true.
- Every brief for a builder or reviewer tells them to do the same.

**`index.html` is built, never edited by hand.** Edit the pieces in `src/`, then run `python build.py`.
- `src/page.html`: markup, styles and controls, with one marker line where the code goes.
- `src/js/NN-name.js`: the code, one file per section, joined in file-name order into the page's single
  `<script>`. All pieces share one scope on purpose (no modules); the tests also reach names like `S`,
  `push` and `cache` through that shared scope. To add a piece, pick a number that puts it in the right order.
- `build.py` keeps whatever line endings `index.html` already has (Windows checkouts use CRLF), and
  `build.build()` returns the page text for the checks. Commit `index.html` together with `src/`.
- Generated, never edited by hand: the icon symbols `i-...` in `src/page.html` (`node tools/make_icons.js` from
  `mockups/icon-set.js`; a new icon = a drawing there plus a line in `USE`), `29a-starter-data.js`
  (`tools/make_starters.py`), `28b-repeat-pictures.js` (`tools/make_repeats.py`; a new kind of repeat needs a run of it
  and a place in `REP_GROUPS`). Re-run the tool, then build.

## Working with the owner
- Explain things in plain, everyday language, with step-by-step instructions for anything technical.
- UI text is plain too, and every control has a tooltip (see the two `TIPS` tables).
- The owner values speed: it should stay smooth. Measure, do not assume.
- Say plainly when something cannot be done as described or was not tested.
- When a phase is pushed, update the Progress block in `README.md` (bars, counts, date).
- Do not copy code from other projects without checking its licence with the owner.
- When something we build rests on someone's published idea, credit them (owner, 2026-12-20): an entry in Further reading (ROADMAP I14) and in README, modest and checked at the source; "builds on" only for what was really used. The plan
  for such a step names its sources (authors, title, year, link, licence of any code), the credit goes in with the same step, a comment by
  the code names the source, and the step is not finished without them (owner, 2026-12-22). Papers only read and not used: at most "If you want to know more".
- How to report (owner, 2026-12-16), in any message that finishes a step or needs something from the owner:
  1. Open with one plain sentence on where things stand: what is done, and whether it is live or only on the owner's computer. Bold the key words.
  2. "What changed": short bullets in everyday words, from the owner's side of the screen (what they will see or can now do), not the code. Bold each thing's name at the start of its bullet.
  3. "To try it": numbered steps (which button or key, and what they should see).
  4. "Not tested" or "Good to know": what was not checked (real phone, other browsers, only by eye) and anything still a bit weak.
  5. Honest and specific: real numbers ("all 582 checks pass"); if a first try was wrong, say so.
  6. If something needs the owner's decision or yes (such as pushing live), end with that one question alone in its own paragraph, naming the action in plain words. Otherwise ask nothing.
  Short: headings only when they help, no recap of what they already know, no jargon (explain any unavoidable technical word in a few words).

## How to work
`ROADMAP.md` holds the owner's briefs word for word, the decisions made, and the phase list with status; read only the
part for the phase in hand. Work one phase at a time: check it as "Checking while building" below says, commit per
phase, update ROADMAP.md, `CODE-NOTES.md` and (if needed) this file, then stop and tell the owner what changed, what to try
and what was not tested. **Do not push until the owner has tried it and said yes.** Division of work (owner, 2026-12-18):
Opus plans, designs the architecture, writes the brief (a plan file in `reviews/`, like `13-fine-grid-step2-plan.md`) and
checks the result; a Sonnet sub-agent does the coding, check runs and reviews; Haiku does wide searches. One builder at a
time, never two agents editing the same files. Small edits are not worth a cold-starting agent.
Every builder or reviewer brief ends with this block (owner, 2026-12-19), word for word:
"Habits: read the code you change and the CODE-NOTES section for it first. Before saying something works, show the numbers (checks
passed/failed, timings, sizes). Look at every picture you make; if it looks wrong to you, fix it before reporting. If the plan is
wrong or something is hard, stop and say so rather than guess. In the report, list separately: what you did not test, anything you
changed from the plan and why, and anything that still looks weak." Add a check before refactoring an area that has none.

### Checking while building (owner, 2026-12-22; where these clash with older rules, these win)
- While building, run only the checks for what changed. Run all of `check.py` once before a push. Skip the "before" run if
  the last commit already passed. Still take "before" timings when speed could change.
- For anything the owner can see or click, once it works, have one fresh subagent use it like a picky artist: render it, zoom
  in, play with it. Fix the worst problems in one more pass, then tell the owner what is still weak. Skip this for small fixes.

### Reading less, and staying on the job (owner, 2026-12-22)
- Start from `HANDOVER.md`. Then search for one exact name (a function, a file number, a phase) in the one file likely to hold it, and
  read only that section. Find line numbers first, then read that range; never print a whole notes file or a wide search.
- Do not read again what is already in the conversation. `ROADMAP-DONE.md` holds finished phases: open it only when an old decision matters.
- Do what was asked. Other work worth doing goes in a short list at the end, left alone.
- One conversation per phase, with one Sonnet sub-agent building. A separate session only for research or experiments that do not touch
  the app's code. Give a builder the files, function names and line numbers already found, what finished looks like, what must not
  change and a time limit, so it does not search again.

**Where things stand: `HANDOVER.md`**: what is live, what is next and in which order, weak spots, known flaky checks. Read it at the
start of a session and keep it short: finished work goes to `CODE-NOTES.md`, not there.

## Code rules (in `.claude/rules/`, loaded when a matching file is opened)
- `app-code.md`: the core model, rules for adding things, saving, traps already hit. **Read it before planning or changing anything in
  `src/`**; opening a file through a script or a search does not load it by itself, so then read it by hand.
- Always true, even for a small edit: gaps and overlaps stay impossible by construction (cells, `S.s` and `S.h`); old saved projects must
  keep opening and keep their look; fingerprint files are never re-recorded to make a failure go away.
- No workarounds by default (owner, 2026-12-21): fix the cause, not the symptom (a hairline stroke over a seam, a grown
  edge to hide a gap, a nearest-copy fallback for a rounding miss). If a workaround is truly the only sane choice in the
  moment, tag its comment with `WORKAROUND:` and say what it works around, why the proper fix was not done now, and what
  the proper fix would be, so one search finds every one. Tell the owner when you add one. Roadmap phase R5 sweeps them
  and replaces each with a proper fix.

## Checks (run from the repo root)
Details (how parts run, re-recording, helpers, mouse positions): `CODE-NOTES.md`, "Checks: working details". Read it before writing or
re-recording a check.
- `python tests/check.py word` runs only the parts with that word in their title (`--list` shows them); without a word it runs
  everything (18 to 24 minutes on 2026-12-31, so run it in the background; longer when a game or other heavy program runs). Its first check fails if `index.html` does not match a fresh build of `src/`.
  A flaky part (see `HANDOVER.md`) is re-run alone before treating it as real. Changes to notes only need no checks.
- `python tests/bench.py`: timings; compare only runs from the same computer (it swings about 10%). `python tests/bench_real.py
  gpu|soft|slow` times real drags. Drag frame target: p95 under 16 ms.
- Both need Python with Playwright and its Chromium (`pip install playwright`, `playwright install chromium`).
- Fingerprint files (`tests/golden_*.json`) and `tests/saves/`: re-record **only after a deliberate change** to what they cover, never to
  make a failure go away.
- The checks do not cover the colour picker canvas, breed/replay, real phones or how 3D files behave in a slicer.

## Publishing
Commit and, once the owner has said yes, push to `main` (GitHub Pages serves it). A separate copy was published as a claude.ai artifact
during earlier chat sessions; pushing here does not update that copy.
`.claude/settings.json` refuses hand edits of `index.html` and makes every `git push` ask the owner first (owner, 2026-12-31). Never go around either.

## When this conversation is summarised
Keep: the branch and last commit, what the owner has and has not said yes to, checks that failed and why, agents still running, and the
owner's latest wishes in their own words.

## Keeping this file useful
Under 200 lines. A line belongs here only if every session needs it and the code does not show it. Something about one area goes in
`.claude/rules/` or `CODE-NOTES.md`; finished work goes to `CODE-NOTES.md`. Add a rule when the same mistake has happened twice.
