# R1: what the research says, and how our redesign compares (2026-12-12)

The owner asked whether there are authoritative papers or design documents for art apps that we could follow. There are.
Below are the main sources, where `R1-experience.md` already agrees with them, where it differs, and what to take in.

## The sources

| Source | What it says, in short |
|---|---|
| Resnick, Myers, Shneiderman and others, *Design principles for tools to support creative thinking* (NSF workshop, 2005) | Good creative tools have a **low threshold** (easy to start), a **high ceiling** (room to grow) and **wide walls** (invite many kinds of exploration). They should make trying alternatives and going back cheap. |
| Shneiderman, *Creativity support tools: accelerating discovery and innovation* (CACM, 2007) | Let people rapidly make alternatives, explore what they lead to, and go back to earlier stages. |
| Cherry and Latulipe, *Creativity Support Index* (ACM TOCHI, 2014) | A short questionnaire that scores a creative tool on six things: exploration, expressiveness, immersion (forgetting the tool is there), enjoyment, results worth the effort, collaboration. |
| Raskin, *The Humane Interface* (2000) | **Modes** cause mistakes; where one is needed, make it a **quasimode** (on only while a key is held). People answer warnings out of habit, so **use Undo instead of warnings**. |
| Card, Moran and Newell, the **Keystroke-Level Model** (1980/83) | Time a task by adding its steps: a key about 0.2 s, pointing about 1.1 s, and a **mental step (deciding) about 1.35 s**. Clicks are not the whole cost. |
| Kurtenbach and Buxton, **marking menus** (1993-94) | A menu at the pointer whose novice use (look and pick) **rehearses** the expert gesture (a quick flick), so people become fast without studying shortcuts. |
| Hinckley, Buxton and others, *Pen + Touch = New Tools* (UIST 2010) | **The pen draws, fingers manipulate.** Holding a finger down can change what the pen does, which avoids modes and buttons. |
| Apple, Human Interface Guidelines: Apple Pencil | Pencil double-tap and squeeze give a quick preferred action (switch to the eraser, show a palette at the pen tip). Apps should respect the person's chosen action. |
| Krita manual: Pop-up Palette | A right-click brings brushes, colours and a "canvas only" switch to the pointer. |
| Nielsen Norman Group, *Progressive disclosure* | Show the core features first and the rest one step away, with a clearly visible way to reach them. |
| Kleppmann, Wiggins and others, *Local-first software* (Ink & Switch, 2019) | Work should be instant, offline and **owned by the person, and it should last**: never only in one place that can vanish. |
| Figma, *Our approach to designing UI3* (2024) and the reactions to it | A big redesign of a loved tool drew strong pushback: floating panels took space, and things moved behind "…". Lessons: bring changes in gradually, measure, and let people find their old way. |

## Where we already agree
- **Undo instead of asking** (Raskin), and nothing to save: our principles 5 and 6.
- **Low threshold.** Push is in hand at the start, starters are in New, and settings show in the context bar (progressive
  disclosure).
- **High ceiling.** Every tool stays and the command palette reaches everything.
- **Immersion** (CSI). The canvas gets the whole window, libraries close when you draw, and Tab hides everything.
- **Going back.** Undo through the visit, Versions further back, and nothing lost by New (Shneiderman).
- **Quasimodes.** Space (and the middle button) pan only while held.

## Where we differ, and what to take in

1. **Clicks are the wrong single measure** (Keystroke-Level Model). Deciding costs about 7 key presses, and pointing about 5.
   A picker of 24 pictures is "1 click" but slow to decide. A context bar across the top means a long trip from the
   drawing and back.
   - **Take in:** count a job as *clicks + decisions + long pointer trips*. Put the most-used choices **at the pointer**.
2. **Nothing at the pointer** (Krita, marking menus, Apple's palette at the pen tip). Our plan puts everything in bars at
   the edges.
   - **Take in: a quick wheel at the pointer.** Right-click, a long press or the pen's button brings it up, with the last 6
     colours, the last 4 brushes, Undo, the eraser and Hide panels. Laid out as a ring, a quick flick picks without looking
     once it is learned, so beginners rehearse the fast way just by using it (Kurtenbach and Buxton).
   - A recent colour becomes 1 click with no trip at all.
3. **Tools are modes** (Raskin). We switch tool and stay switched. That is the usual art-app way and should stay, but quick
   errands should not need two switches.
   - **Take in: spring-loaded keys** (Photoshop has them too). Hold E and draw: the eraser while E is held, back to the brush
     on release. The same for I (pick a colour), 1-3 (sculpt) and V (select). Tap the key to switch for good.
4. **Fingers draw** (Pen + Touch). Today one finger pushes or paints even when a pen is in use.
   - **Take in:** once a pen is used, **one finger moves the view** and the pen alone draws (Procreate has the same
     option).
   - **Take in:** a finger held on the canvas while the pen draws is a modifier: a straight line, or the eraser.
   - **Take in:** the pen's eraser end erases, and its barrel button opens the quick wheel.
5. **Wide walls: exploration is hidden** (Resnick, Shneiderman). Our plan makes choosing quick, but trying ideas is still a
   commitment, and Variations sits in a bar.
   - **Take in: preview before choosing.** Pointing at a repeat, brush or effect in a library shows it on the canvas for a
     moment (Canva and Figma do this). Moving away puts it back, and clicking keeps it.
   - **Take in: Duplicate** (☰ and in My designs), so an idea can branch without losing the other.
   - **Take in:** Variations shows its results as a strip along the bottom, and pointing previews them on the canvas too.
6. **"Nothing to save" must also mean "nothing to lose"** (Local-first). Designs kept only in the browser can disappear
   if the browser clears its storage.
   - **Take in:** ask the browser to keep our storage (`navigator.storage.persist()`).
   - **Take in:** add "Back up all designs" (one file) in ☰, and a gentle reminder once there are 10 or more designs and
     no backup in 30 days.
7. **Big redesigns hurt people used to the old one** (Figma UI3).
   - **Take in:** keep building batch by batch, as planned, each one tried by the owner.
   - **Take in:** the command palette also answers old names ("Pattern", "Explore", "Colours", "More") with where they
     went.
   - **Take in:** a one-time "What moved" card.
8. **We have no way to measure "better" beyond clicks** (CSI).
   - **Take in:** the owner (and anyone else willing) fills in the 12-question Creativity Support Index now and after the
     redesign. It is cheap, and it tells us whether it actually feels better, not just whether it is faster on paper.

## Not taken in, and why
- **Fully modeless editing** (Raskin's ideal): every art app keeps tools as modes because people expect them. Spring-loaded
  keys get most of the benefit.
- **Gesture-only menus with no visible menu** (pure marking menus): hard to discover. The quick wheel shows its items and
  allows flicks.
- **Floating panels everywhere** (Figma UI3): they cost space, which is the complaint Figma heard. Our libraries are
  popovers that close when you draw.

## Changes to the redesign
These go into `R1-experience.md` and the mockup when it is drawn properly:
- Section 4's table gets a "decisions and trips" note.
- New pieces: the quick wheel, spring-loaded keys, pen rules, preview on point, Duplicate, backups and lasting storage,
  "What moved", and the CSI before and after.
- Batches: the quick wheel and spring-loaded keys join batch 6 (keys); the pen rules join batch 7 (phone); preview on
  point joins batch 4 (libraries); backups and storage join batch 1.

## Sources
- [Resnick et al., Design Principles for Tools to Support Creative Thinking](https://kilthub.cmu.edu/articles/journal_contribution/Design_Principles_for_Tools_to_Support_Creative_Thinking/6621917/1)
- [Shneiderman, Creativity Support Tools (CACM 2007)](https://www.cs.umd.edu/~ben/papers/Shneiderman2007Creativity.pdf)
- [Cherry and Latulipe, Creativity Support Index](https://mkremins.github.io/refs/CSI.pdf)
- [Raskin Center, core principles of humane interface design](https://www.raskincenter.org/rchi/core-principles)
- [Never Use a Warning When you Mean Undo (A List Apart)](https://alistapart.com/article/neveruseawarning)
- [Keystroke-level model](https://en.wikipedia.org/wiki/Keystroke-level_model)
- [Kurtenbach and Buxton, user learning and performance with marking menus](https://research.autodesk.com/publications/user-learning-and-performance-with-marking-menus)
- [Hinckley et al., Pen + Touch = New Tools](https://www.microsoft.com/en-us/research/publication/pen-touch-new-tools/)
- [Apple HIG: Apple Pencil and Scribble](https://developer.apple.com/design/human-interface-guidelines/apple-pencil-and-scribble)
- [Krita: Pop-up Palette](https://docs.krita.org/en/reference_manual/popup-palette.html)
- [Nielsen Norman Group: Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)
- [Ink & Switch: Local-first software](https://www.inkandswitch.com/local-first/)
- [Figma: Our approach to designing UI3](https://www.figma.com/blog/our-approach-to-designing-ui3/)
