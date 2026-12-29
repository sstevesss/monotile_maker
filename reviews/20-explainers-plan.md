# Phase 20: explainers, Try this, and a teacher's link (plan, 2026-12-25)

Owner: "also include in the plan some effort to putting in more explainers and such in case this ever gets used in a classroom, it would be nice to have more pedagogical elements".
Step 20a, planning only: no app code changed. Waiting for the owner's yes. Moving drafts: `mockups/explainers.html` (three voices). The panel's own words: `reviews/20-panel/`.

## In short
1. **First, six explainers** behind a small "?": a question, the person's own tile moving, one or two sentences.
2. **Then one lesson that works from start to finish**: a teacher's link with three tools and three repeats, and a page to hand in. Show it to a real teacher before going on.
3. **Then "Try this"**: goals with a trick to them. The four challenges in the roadmap turned out dull (below).
4. **Last**: printable sheets, a one-page guide, a drop-in setting for a museum table.

## Who it is for
- Ages 10 to 13 first, in maths or art, and any grown-up who is curious. Younger children and museum visitors get pictures and almost no words.
- It fits the Australian Curriculum (version 9) best in **Year 6**: "recognise and use combinations of transformations to create tessellations" (AC9M6SP03). Year 5 (AC9M5SP03: translations, reflections, rotations) and Year 4 (AC9M4SP03: line and rotational symmetry) fit too.
  Source: [QCAA, Prep to Year 6 content descriptions](https://www.qcaa.qld.edu.au/downloads/aciqv9/mathematics/curriculum/ac9_maths_p-6_cd_sequence.pdf). Other countries were not looked up.

## What the panel changed
Five imagined characters: a Year 6 maths teacher, an art teacher, a museum workshop host, a 12-year-old, a newcomer on a phone. They are a way to think, not evidence from real people.

| They said | So the plan does |
| --- | --- |
| 12-year-old: the four roadmap challenges are dull. A quarter turn is a menu pick, the turning points already have numbers, the repeat's name is top left, and two tiles always fit | New goals, and the two that match the curriculum only in a teacher's task, with the name and dots hidden |
| Everybody: nothing may pop up over the drawing | A "?" that waits. It gives one small wiggle the first time something surprising happens, then never again |
| Maths teacher: 50 repeats and 14 tools lose the lesson | The link brings its own short list of tools and repeats |
| Maths teacher: I mark 28 of these | One page shows the pattern, the name of the move, and the pupil's reason |
| Art teacher: a good creature with no maths name is a success | Checks are only in tasks that ask for one, and never stop anyone saving |
| Newcomer: "p4g" makes me feel in the wrong room | Plain word first. The maths word is beside it in tasks, behind "Tell me more" elsewhere |
| Museum host: the last visitor's duck is still there | A big Start again in the drop-in setting |

## Tried in the app (this computer, headless Chromium, `main` at 6264b63)
- **A link that carries only a shape is short**: 262 characters for a plain square, 316 to 357 after one to four pushes. **Painted designs are long**: the 15 painted starters run from 485 to 5,808, half of them over 2,700.
  So a QR code (at most 2,953 characters of this kind) would hold a shape but not most painted designs. The shorter links waiting on `claude/project-thread-jsyd3e` help (its notes say 40% shorter), not enough for all.
- **Changing the kind of repeat gives a fresh tile** (`symChange` keeps the old one in `slots`). A lesson must say so: "pick the move first, then push".
- **My designs lives in one browser on one computer.** On shared laptops a second lesson needs the file or the link.
- **The new goals can be checked from the cells**, in about 35 ms: see the table under Step 3.

## Step 1: "What am I looking at?" (S-M)
A "?" beside the thing it explains opens a small card (a sheet on phones). It has: the question, a moving picture, one or two sentences, one thing to try, "Tell me more" (the maths word, a little history, a link to Further reading). One switch in Settings hides every "?".
Limits: at most 45 words after the question and before "Tell me more"; under two seconds to understand the picture without reading; the drawing never moves or dims; Esc closes; the picture has Pause and stands still for people who ask for less motion.

First six (drafted, moving, in the mock-up):

| Question | Opens from | Plain voice |
| --- | --- | --- |
| I only pulled one side. What moved the other? | Push, with Slides only | The bump you push out here is bitten out of the tile next door. Next door is the same tile, so yours gets that same bite on its other side. |
| Why is there a 4 on this dot? | a numbered dot; turning repeats | The whole wall turns around this dot. Give it a quarter turn and every tile lands exactly on another one. Four of those bring you home. |
| Why is every other row back to front? | Flip-slides | Each row is the row above, flipped over and slid down. Your footprints do the same: left, right, left, right. |
| Only 17? I have made loads already. | the Repeat menu | You can make endless tile shapes. What runs out is the ways to lay out the copies: there are exactly 17. |
| It is all the same few shapes. How can it never repeat? | Never repeating | Slide a copy of the pattern over itself. Big patches can agree (the coloured ones), but somewhere it always goes wrong, however far you slide. |
| Why do the tiles shrink near the top of the ball? | Curved, Ball | A flat sheet cannot wrap a ball without stretching or shrinking somewhere. Here the corners stay square, so the tiles have to shrink. |

With any other repeat the first card says instead: "Every tile is a copy of yours. Push a bump into next door, and the same bite appears somewhere on your own tile." Its picture shows where.

Next six (words only, a second helping if the first six are liked):

| Question | Opens from | Plain voice |
| --- | --- | --- |
| Why won't this side move? | a mirror edge; Unsculptables | This side lies on a mirror. Push it one way and its reflection pushes back, so it stays straight. |
| Has my tile got bigger? | Take it apart | No. It is the same amount of wall, only rearranged. Cut it up and the pieces make the plain shape again. |
| Where is the middle of the spiral? | Curved, One centre | You never get there. Each turn inwards is the same pattern again, only smaller. |
| How many tiles are in this circle? | Curved, Disc | There is no last one. They get smaller towards the rim, and never reach it. |
| Where is the picture hiding? | Hidden 3D picture | In the distances. Where copies sit a little closer together, your eyes are fooled into seeing that part nearer. |
| Is this the same tile again? | Slides only | Yes. Every copy is your tile, moved along. Nothing is turned and nothing is flipped. |

Build notes
- New file `src/js/42-explain.js`: one table (`id`, question, texts, where the "?" sits, `draw(t)`). The card is not a modal window and takes no keys but Esc.
- The picture is drawn from the real design (`shapes()`, `G.ops`), not a stock picture, in the card's own small canvas, only while the card is open. If the tile has not been pushed yet, it uses a small ready-made bump, never touching `S`.
- A turn card must read the real number on the dot (2, 3, 4 or 6) and a flip-slide card the real direction. The 17 card uses `REPEAT_PICS`.
- The never-repeating picture works on Penrose rhombs with whole-number corners, after N. G. de Bruijn (1981), so "same place" is exact. If it is used in the app, his paper goes into Further reading after someone has opened it.
- Two words to keep apart: "non-periodic" is a pattern, "aperiodic" is a set of shapes that can only make such patterns.
- Checks: each card opens from its place, on 1280 px and on a phone; no card moves the view or enters Undo; drag frames with a card open stay under 16 ms (p95); reduced motion; the switch hides all.

## Step 2: one lesson, start to finish (M)
**The link.** `#task=` followed by a small packed list, made the same way as share links (`linkSqueeze`): tools shown, repeats shown, words (none, Plain, or Classroom, which has the maths word too), the steps, what can be handed in, and if wanted a starting design. Nothing is sent to a server. `openLink` reads only `#d=` and `#x=`, so an older page simply opens as usual.
- **Make a task** (Share menu): choose Maths, Art or Drop-in, tick tools and repeats, type up to five short steps, copy the link. A teacher who types nothing still gets a good task.
- **What pupils see**: the wall, a few tools, one step at a time, Undo, "Leave the task". Their own earlier design is kept safe and comes back, as the tour does (`tourKeep`).
- **Every "?" is off in a task that asks a question**, because the cards give the answer away.
- Text from a link is only ever shown as plain text, at most 200 characters a step, with no links in it.

**Handing in.** In the last step the pupil types a first name or number and finishes "I used a ___. I can tell because ___." in the task panel. One button then saves two files:
- **A page to mark** (A4 picture, saved like the colouring page): the name, at least 3 by 3 tiles, the move in plain and maths words, one copy outlined with an arrow or mirror line from the first, and the two sentences.
- **The design file**, to open it again. (A link printed on the page would not work: a painted design's link can run to thousands of characters.)

The name is on the page and in the file names, nowhere else. The page shows the tile on screen; the tiles from earlier steps are in My designs on that computer.

**The 40 minutes** (from the maths teacher; not yet tried on a class)

| Minutes | What happens |
| --- | --- |
| 0 to 6 | Laptops open, link opened. Early ones pull any edge |
| 6 to 9 | On the board: pull one side. "What else moved?" |
| 9 to 13 | Act out slide, turn and flip with a paper tile |
| 13 to 20 | Slides only: push two sides, find the matching ones |
| 20 to 28 | Quarter turns: a fresh tile, push near the dot. Quick ones try Flip-slides, the third repeat. This tile is the one handed in |
| 28 to 33 | Colour it so the move can be seen |
| 33 to 37 | Name, two sentences, save the page and the file |
| 37 to 40 | Two tiles on the board: the class names the move |

**Stop here and show it to one real teacher.** Three questions: did the link open on school computers, could every pupil finish, could you mark it.

## Step 3: "Try this" (M)
In Explore. Goals, not tests: progress is shown live ("1.4 of 2 wide"), a hint on request, no score, no clock, leave at any time.

| Goal | Hint | How the app knows | Tried |
| --- | --- | --- | --- |
| **Long one**: make your tile twice as wide as it began | Your tile cannot grow for free. Bring a side in where you push one out | width of the outline | 2 pushes reach 2.1 times |
| **Hooked**: make tiles that cannot slide apart | Push out a blob, then pinch in behind it | for each neighbour, the shared edge faces all four ways | 3 pushes lock two of the four sides |
| **No rulers**: leave no straight bit longer than a quarter of a side | Do one side and see which one you get for free | longest straight run | 6 pushes reach 0.16 |
| **Holding hands**: a pinwheel whose four copies hook round one dot | Push close to the numbered dot | quarter turns, and the shape beside the dot has changed | not tried |
| **What could it be?**: turn your tile, name it, give it an eye | Turn it upside down first | nothing to check: it opens Look | exists |
| **Secret twin**: left half the mirror of the right, using slides only | Leave the sides alone | overlap with its own mirror image | too easy: 1 push does it. Only as a warm-up, or drop it |

For a teacher's task only, with the repeat's name and the dots hidden: **Which move is it?** (slide, turn, flip-slide or mirror, never p4g) and **Where does it turn?** (tap the place the wall turns around).

## Step 4: sheets, guide, drop-in (M)
- Sheets: the colouring page (exists); **cut-out tiles** as an A4 page for scissors (the print kit makes laser and 3D files today); **answers** (the same page with the moves drawn in); and a blank square to cut and slide by hand.
- A one-page guide: the lesson above, the art teacher's two lessons, what to do with no printer.
- **Drop-in**: big Start again, no menus, first success in 20 seconds with no words, print to take home. A QR code only if the owner wants it: shapes fit, most paintings do not, and the code maker would be new code to write or a licensed one to choose.

## Rules kept
No accounts; nothing collected; no scores against others; slow laptops, tablets and keyboard; every "?" can be switched off; facts checked as listed below.

## Facts and where they were checked (2026-12-25)
- Exactly 17 (Evgraf Fedorov 1891, again George Pólya 1924) and turning points only of 2, 3, 4 or 6: [Wallpaper group](https://en.wikipedia.org/wiki/Wallpaper_group), opened.
- The ball in the app keeps angles and is a Mercator map run backwards: read from CODE-NOTES (`a = atanh(y)`).
- No flat map of a ball is true everywhere (Gauss 1827), and Mercator keeps angles but not sizes: [Theorema Egregium](https://en.wikipedia.org/wiki/Theorema_Egregium), opened.
- A Penrose pattern cannot be slid to match itself everywhere, yet every patch comes back endlessly often; de Bruijn's five sets of parallel lines (1981); non-periodic and aperiodic: [Penrose tiling](https://en.wikipedia.org/wiki/Penrose_tiling), opened.
- **Still to check before building**: the disc line against `07a-disc.js` (Even stretches tiles a little), and de Bruijn's own paper for the credit.
- The hat, spectre and Penrose lines use what Further reading already checked on 2026-12-20.

## What the fresh reader found in the drafts (fixed the same day)
A helper that had not seen the work looked at the mock-up and this plan as an artist, a child, a mathematician and a teacher. Fixed: the turn picture turned one tile while the words said the wall; eyes looked like turning dots; the never-repeating picture started as a tangle; the flip was clipped; the 17 and hat sentences were loose; the hand-in had nowhere to type.
Still weak: the 17 small pictures are hard to tell apart on a phone; the never-repeating picture is the busiest; "arrange", "centre of rotation" and "conformal" may lose some readers. Not tested: real people, real phones, browsers other than Chromium.

## For the owner to decide
1. The voice. Suggested: **Plain** in the app, **Classroom** inside a teacher's task, and the playful lines kept for the hints in Try this.
2. The order. Suggested: explainers, the one lesson, then Try this, then sheets.
