# Phase 23: freer turning of the solids (plan, 2026-12-25; not built, development paused by the owner)

Owner, 2026-12-25, on a phone: "Can you make the rotation of the solids more free? I think it's getting somewhat stuck, but not due to a bug more just how the rotations are handled". Then: "Just plan for it, pause all development wherever it can".

## Why it feels stuck (read from the code, not measured on a phone)
There is no tilt limit and no fixed axis. `solidGrab`/`solidMove` (07c) are an arcball: the place taken hold of stays under the pointer.
- **A drag beside the solid can only spin it like a wheel.** Off the solid the hold is on the ball's rim, so a drag along the rim turns it flat, in the plane of the screen. With drawing on the solid (step 2) beside it is the only place for one finger, and on a phone that is mostly the strips above and below: a sideways drag there spins it instead of rolling it round.
- **The turn runs out.** From the middle to the rim is a quarter turn; past the rim it slows to a steady pace.
- **Two fingers** turn it by the point between them only; twisting them does nothing.

## What to change
1. Roll it, as a ball under a flat hand: each bit of the pointer's way turns the solid that way, wherever the press began. No rim, no stuck place, any number of turns. About 1.5 radians for a way as long as the solid's radius (a swipe right across: about 170 degrees).
2. Two fingers: rolling by the point between them, plus a twist, plus zoom as now.
3. Given up: the exact place held no longer stays under the pointer (near the front it stays close). To spin flat with one finger, draw small circles; with two, twist.
4. For the owner to choose after trying it: a short glide after a flick, and the same rolling for the Ball, which has the same maths.

## State
The change for 1 and 2 is written as `reviews/23-solids-turning-trial.patch` (07b, 07c, 17; `git apply`, then `python build.py`). **It has been built once, never run or checked.** The app on this branch is unchanged.

## Then
- Change the check "the held point stays under the pointer" (part `solid view, pixels and turning`): a deliberate change. New checks: equal drags turn equally from the middle and from beside, in all directions; ten swipes one way go on turning; there and back returns; a twist turns by its own angle; turning makes no new face pictures.
- Pretend touch at 390x844 (one finger beside, two fingers twist and pinch), pace judged by the owner on the phone.
- Small: one short round, no new saved fields.
