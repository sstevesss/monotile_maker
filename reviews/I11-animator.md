# I11 animator advice: the 2-second loop

I looked at the app at 1200x630: default (plain coloured squares, a welcome note, toolbars), after one push (small notch; the push is subtle at strength 1.5), and the Repeat library (birds painted on every copy, so rotational patterns are the pretty ones). Plain squares are the weakest starting point.

## 1. The story
One idea: **one pointer drags one edge; the whole pattern breathes with it.** Use a rotational repeat with painted birds (p4 "Windmill" or p6 "Pinwheel"; kaleidoscope p6m is a strong alternative): every bird-tile bends and swivels in unison, so the "every copy follows" idea reads without a caption. Pick a design where the bend is *large* (a big bulge, not a notch) so it reads at 400 px.
Seamless loop: render the drag as progress 0 to 1 (frames of the pushed shape), then **ping-pong by reusing the same frames in reverse**. Do not try to drag back live (push accumulates and will not restore). Frame at the end is then literally frame 0. Cut a duplicate frame at both turn points so nothing doubles.

## 2. Timing sheet (25 fps, 50 frames = 2.0 s; build at 50 fps for smoothness, then drop to 25 for the GIF)
- F0-5 (0.2 s): hold on the calm pattern, pointer already resting on the edge (this is the loop point and the still frame for the first Discord paint).
- F5-8: anticipation: pointer dips ~6 px opposite the push direction (ease-out).
- F8-26 (0.7 s): the push, ease-out-cubic, 0 to 100%. Overshoot ~6% at the end (go to 106%, settle to 100% by F30), the one "juicy" beat.
- F26-30: settle. F30-34: hold at the fullest bend (the readable beat; people need ~0.15 s to see it).
- F34-46 (0.5 s): return, ease-in-out (slower than the push, it should feel like a relaxed exhale), no overshoot.
- F46-50: hold calm, which flows into F0 (the hold at both ends hides the seam; the return arrives at F46, F46-50 is static, then F0 is the same image).
Pointer: move along an arc, not a straight line. Draw it as a small round soft dot or the app's own cursor ring (the dashed brush circle is already charming), with a slight scale-down on press. Follow-through: the pointer lags the bend by 1-2 frames on the return.
Optional second beat if budget allows: a colour pulse is NOT needed; keep one move.

## 3. Framing (1200 x 630)
- **Pattern only, no UI.** Screenshot the canvas element, or hide the bars (the app has the One tile/Whole pattern view and the eye button; the builder can also screenshot a clip of the canvas). No toolbars, no welcome note, no pointer menus. Dismiss the welcome note first.
- Zoom so about **12-20 copies are visible** (e.g. 5 across x 3 down for p4 tiles). Each tile must be at least ~70 px in the 400 px thumbnail, so about 130+ px in the 1200 px card. Fewer, bigger tiles beat a busy field.
- Focus: the dragged tile slightly right of centre, pointer in the middle-left third; leave a 60 px safe margin since Discord rounds the corners and crops slightly.
- No title text in the image (Discord shows title and description). Optional small wordmark bottom-left at ~5% opacity: skip it.
- Palette: **light mode, the saturated default tile colours** (pink/green/blue/orange read well against Discord's dark theme and also on light). Night mode muddies the edges at thumbnail size. Keep the dark outline lines; they are what makes the shape change visible. Pick colours with strong value contrast between neighbours.

## 4. Making it small
- Discord plays GIF embeds (it autoplays the GIF only when the card is hovered or after a click for some embeds; it also uses og:image GIF as a static first frame in some cases: flag as uncertain, test with the real link). It does not reliably play og:video from arbitrary domains (it needs a direct video URL with proper type/width/height and often only embeds as a player); treat MP4/WebM as an optional extra, not the plan. Many other sites (X, Slack, iMessage) ignore GIF animation or ignore og:video. So: **GIF is the main file, PNG is the fallback.**
- GIF size: **600 x 315** (exactly half of the PNG; Discord displays ~400 px). 25 fps, ~50 frames (or 20 fps / 40 frames if over budget). Target 1 MB, hard cap 3 MB.
- Palette: 64 colours, one **global** palette built from all frames (ffmpeg `palettegen=max_colors=64:stats_mode=full` then `paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`). The flat colours and dark lines compress extremely well; avoid Floyd-Steinberg (it makes noise that breaks LZW compression between frames). Turn off canvas anti-aliasing tricks, but keep normal smoothing. Optionally run gifsicle -O3 --lossy=30. Check the file size and reduce colours before frame count.
- Because most of the frame is static background colour, frame-diff optimisation makes the GIF very small; checking a few frames in an image viewer for banding is enough.

## 5. The still PNG (1200 x 630)
Use the **fullest-bend frame (F32)**: it shows the pattern visibly deformed, which is the app's point and what a non-animating card needs. Keep the pointer in. Not the frame-0 pose, which looks like an ordinary pattern. Optimise with oxipng or pngquant (aim under 400 KB).

## 6. Alternatives and my pick
A. **Calm morph tour**: no pointer; a slow cyclic sweep of a "stretch/corner angle" slider-driven change (smooth, hypnotic, trivially loops by sine). Pros: seamless by design, no pointer to animate. Cons: does not show *how* you use it.
B. **Repeat cycle**: hold one pushed tile while the repeat kind switches (square, p4, kaleidoscope) with 0.3 s crossfades. Shows variety, but three jumps in 2 s is frantic and cannot be a seamless single idea.
**Pick: the main plan** (pointer pushes one edge, ping-pong, rotational pattern with birds). If a builder finds the pointer fiddly, fall back to A, which still looks good.

Builder checks: frame 0 equals the last frame byte-for-byte after quantising; view the GIF at 400 px wide and confirm the bend is clearly visible at the fullest frame.
