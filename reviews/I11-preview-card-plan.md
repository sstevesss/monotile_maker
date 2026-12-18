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
