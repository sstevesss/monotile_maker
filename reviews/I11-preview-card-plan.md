# I11: a link preview card with a short looping animation (plan, 2026-12-18)

Owner's ask: "preview card for sure, and when the time comes ensure an animator subagent is consulted to achieve the most out of a
2ish second loop". Comes after I10 (the names job is editing `src/page.html`). Add its row to ROADMAP.md then.

## What
When a link to the app is posted in Discord (and most chat apps and social sites), it shows a card: title, one-line description,
and a picture that moves: a loop of about 2 seconds showing what the app does (push a tile, every copy follows).

## How
- Open Graph and Twitter card tags in `src/page.html` `<head>`: `og:title`, `og:description`, `og:image` (+ width, height, alt text),
  `og:url`, `og:type`, `theme-color`, `twitter:card` = `summary_large_image`. Image URLs must be absolute (the GitHub Pages address).
- The picture: an animated GIF (Discord plays GIFs in embeds; check the current behaviour first, and whether `og:video` with an MP4
  would play better), plus a still PNG fallback for sites that do not animate. Size and weight within the usual limits (about
  1200 x 630 for large cards; keep the GIF small: a few MB at most). Made by a script in `tools/` from the real app (Playwright,
  frame by frame), so it can be remade when the look changes; files committed in an `assets/` (or similar) folder GitHub Pages serves.
- Before making frames: consult an **animator sub-agent** (owner's ask) on getting the most out of a ~2 s loop: what happens, timing
  and easing, a seamless loop point, how many frames, framing for a small card, and what reads at thumbnail size. Its advice is the brief
  for the script.
- Shared design links (`#d=...`) cannot get per-design previews: the part after `#` never reaches Discord's server. Say so; a per-design
  preview would need a small server (e.g. a Cloudflare Worker), not in this job.

## Checks
A check that the tags are present and the image URLs are absolute and point at files that exist in the repo; the GIF/PNG sizes. Real
test: the owner posts the live link in Discord after it is pushed (Discord caches previews, so a changed picture may need a new URL).

## Builder's brief (Opus, 2026-12-18, after the animator's advice in `reviews/I11-animator.md`)
Follow the animator's pick (one pointer pushes one edge of a bird-painted p4 or p6 pattern, every copy swivels; 50 frames at
25 fps; ping-pong the recorded frames for a seamless loop; pattern only, no UI; light mode; 12-20 copies; still PNG = fullest bend).
- Script `tools/make_preview.py` (Python Playwright on `index.html` from file://): set up the design in code (a starter or `fresh` plus a
  painted bird, whatever looks best), hide every UI layer for the capture (or grab only the canvas), drive ONE real drag with the mouse
  in small eased steps and capture a frame after each step (the push cannot run backwards live, so record forward, then reverse).
  Draw the pointer (a simple arrow or hand) into the frames yourself if the page does not show one. Seeded randomness so it remakes the same.
- Outputs, committed: `assets/preview.png` 1200 x 630 (under ~600 KB) and `assets/preview.gif` 600 x 315 (aim 1-2 MB, hard cap 4 MB).
  ffmpeg is installed (`palettegen`/`paletteuse` with a global palette, bayer dither); gifsicle is not. Also make `assets/preview.mp4`
  (small, H.264, no sound) but only reference it if you have a reason; say what you found about Discord.
- Tags in `src/page.html` `<head>`: description meta, `og:title` "Monotile Sculptor", `og:description` (one plain line: push one tile, every
  copy follows, no gaps), `og:type` website, `og:url` https://sstevesss.github.io/monotile_maker/, `og:image` = the GIF (absolute URL),
  `og:image:type`/width/height/alt, a second `og:image` = the PNG for sites that do not animate, `twitter:card` summary_large_image,
  `twitter:image` = the PNG, `theme-color`. Check GitHub Pages serves `assets/` (no Jekyll exclusion; there may be a `.nojekyll`).
- A check `# ----- preview card`: the tags exist, image URLs are absolute and point at files in the repo, sizes and dimensions are within
  limits, the GIF has more than 30 frames and its first and last frames nearly match.
- Look at the GIF (extract 6 frames into one contact sheet PNG in the scratch folder) and judge by eye at ~400 px wide; tune once if weak.
