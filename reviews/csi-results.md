# Creativity Support Index results

## Before (2026-12-12): 62 / 100 (newcomer agent, brief in `csi-agent-brief.md`)

| Factor | Matters (0-5) | Agreement (0-20) | Weighted |
|---|---|---|---|
| Results worth effort | 5 | 13 | 65 |
| Enjoyment | 4 | 12 | 48 |
| Expressiveness | 3 | 13 | 39 |
| Exploration | 2 | 12 | 24 |
| Collaboration | 1 | 10 | 10 |
| Immersion | 0 | 11 | 0 |

The agent's own answers were Exploration 6+6, Expressiveness 6+7, Immersion 6+5, Enjoyment 5+7, Results 6+7, Collaboration 6+4.
It used about 20 actions in headless Chromium at 1280 x 860, in one long browser session. A headed window would not start
here, so the "after" run must use the same setup.

**Raised the scores:**
- Every copy follows a drag.
- Curves give smooth edges.
- Strokes and stamps wrap across tiles without seams.
- The export preview is clear, and designs are kept by themselves.

**Lowered the scores, and what the redesign does about each:**
- **Jagged, stair-step edges, and "Smooth step" that "did not smooth"**: it smooths the shape, not the cell steps. Curves gave
  the smooth look, but the agent only found it by guessing. *Batch 3:* name and explain Smooth step, and point to Curves
  (or smoothed outlines) for smooth edges.
- **The Pattern page is a wall of 13 cards**: *batch 4*'s "Popular" first.
- **The Paint panel shows too much at once**: *batch 3* (settings for the tool in hand only).
- **The size box "did not take my number"**: checked. Typing works, but the size runs 0.3 to 6 in cell widths, so a typed 20
  becomes 6. *Batch 3:* show the size in pixels.
- **The share link needed copying by hand**: in headless Chromium only (no clipboard permission); real browsers copy it.
  Remix is still not obvious (*batch 2*, "Make it mine").
