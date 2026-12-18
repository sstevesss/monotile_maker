"""Make the link-preview pictures: assets/preview.gif (600 x 315, loops), assets/preview.png (1200 x 630, the fullest
bend); with --mp4 also a video beside the temporary frames (not kept in the repo). Run from the repo root:  python tools/make_preview.py
It drives the real page (index.html from file://, Playwright): opens the Pinwheels starter, zooms in, and drags ONE edge
with the mouse in small steps, grabbing the drawing after each step. The push cannot run backwards, so the frames are
recorded forward (to a little past the full push, for the one springy beat) and the loop plays them forward then in
reverse, which makes the last frame exactly the first. The pointer is drawn in here (the page shows only its dashed ring).
Timing follows reviews/I11-animator.md: 50 frames at 25 fps = 2 seconds. Needs ffmpeg on the PATH and Pillow.
  --sheet FILE   also save a contact sheet of six frames of the GIF (to look at)      --keep   keep the frames folder"""
import base64, io, math, pathlib, shutil, subprocess, sys, tempfile
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
W, H = 1200, 630
FRAMES, FPS = 50, 25
STEPS = 54                  # recorded drag steps, from 0 to OVER of the full push
OVER = 1.06                 # the springy beat: 106 % of the push, settling back to 100 %
START = (505, 330)          # where the pointer lands on an edge of the pattern
PUSH = (95, -62)            # how far the full push drags it (down-right is "into" the tile)
ARC = 26                    # the path bows sideways by this much, not a straight line
ZOOM = 1.42                 # zoom steps from the starter's own size: about 15 copies in view
BRUSH, STRENGTH = 9, 2.2

SEED = "let s=20261218;Math.random=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296;};window.noIdeaTip=1;"


def ease_out_cubic(x):
    return 1 - (1 - x) ** 3


def ease_in_out(x):
    return 3 * x * x - 2 * x ** 3


def timeline(f):
    """f = 0..49 -> (how far the push is, 0..OVER; how far the pointer is dipped back, 0..1)"""
    if f < 5:
        return 0.0, 0.0                                   # calm: the loop point
    if f < 8:                                             # anticipation: the pointer dips back, the pattern stays
        return 0.0, ease_out_cubic((f - 4) / 3)
    if f < 26:                                            # the push, ease-out, to 106 %
        return OVER * ease_out_cubic((f - 7) / 19), max(0.0, 1 - (f - 7) / 3)
    if f < 30:                                            # settle 106 -> 100 %
        return OVER - (OVER - 1) * ease_in_out((f - 25) / 5), 0.0
    if f < 34:
        return 1.0, 0.0                                   # hold at the fullest bend
    if f < 46:                                            # the relaxed exhale, no overshoot
        return 1 - ease_in_out((f - 33) / 13), 0.0
    return 0.0, 0.0


def pointer_xy(u, dip):
    """the pointer's place for push u (0..OVER): an arc, with the little dip back before the push"""
    t = u
    x = START[0] + PUSH[0] * t
    y = START[1] + PUSH[1] * t
    # the arc bows the path sideways (perpendicular to the push direction)
    L = math.hypot(*PUSH)
    nx, ny = -PUSH[1] / L, PUSH[0] / L
    bow = ARC * math.sin(math.pi * min(t, 1.0))
    x += nx * bow
    y += ny * bow
    x -= PUSH[0] / L * 6 * dip
    y -= PUSH[1] / L * 6 * dip
    return x, y


def drag_point(u):
    """where the real mouse is for push u: the same arc (no dip: a dip would push the other way)"""
    return pointer_xy(u, 0.0)


def draw_pointer(img, xy, press):
    """a small arrow with a soft shadow, drawn at 4x and shrunk so its edges are smooth (a little smaller while pressed)"""
    k, box = 4, 96
    layer = Image.new("RGBA", (box * k, box * k), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    sc = k * (0.9 if press else 1.0) * 1.7
    o = 10 * k
    arrow = [(0, 0), (0, 31), (7, 24), (12, 36), (18, 33), (13, 22), (23, 22)]
    poly = [(o + x * sc, o + y * sc) for x, y in arrow]
    d.polygon([(x + 2.5 * k, y + 3.5 * k) for x, y in poly], fill=(0, 0, 0, 80))
    d.polygon(poly, fill=(255, 255, 255, 255), outline=(35, 38, 45, 255), width=int(2.4 * k))
    img.alpha_composite(layer.resize((box, box), Image.LANCZOS), (int(xy[0] - 10), int(xy[1] - 10)))


def record(pg):
    """drag once and grab the drawing at every step; returns the list of PNG-decoded frames"""
    grab = lambda: Image.open(io.BytesIO(base64.b64decode(pg.evaluate("document.getElementById('c').toDataURL('image/png')").split(",")[1]))).convert("RGBA")
    out = []
    x, y = drag_point(0)
    pg.mouse.move(x, y)
    pg.wait_for_timeout(120)
    pg.mouse.down()
    pg.wait_for_timeout(60)
    out.append(grab())
    for i in range(1, STEPS + 1):
        u = OVER * i / STEPS
        x, y = drag_point(u)
        pg.mouse.move(x, y)
        pg.wait_for_timeout(25)
        out.append(grab())
    pg.mouse.up()
    return out


def main():
    keep = "--keep" in sys.argv
    sheet = sys.argv[sys.argv.index("--sheet") + 1] if "--sheet" in sys.argv else None
    ASSETS.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": W, "height": H}, color_scheme="light")
        pg.add_init_script(SEED)
        pg.goto((ROOT / "index.html").as_uri())
        pg.wait_for_timeout(500)
        pg.evaluate("openFile(JSON.stringify(starterSave(STARTERS.find(s=>s.name==='Pinwheels'))),'preview')")
        pg.evaluate("document.documentElement.dataset.look='light'")
        pg.evaluate(f"setSlider('brush',{BRUSH});setSlider('strength',{STRENGTH});zoomBy({ZOOM})")
        pg.evaluate("document.querySelector('#strip [data-st=push]')?.click()")
        pg.wait_for_timeout(400)
        rec = record(pg)
        b.close()
    # recorded index for a push u: the nearest recorded step
    def frame_for(u):
        return rec[max(0, min(STEPS, round(u / OVER * STEPS)))]
    tmp = pathlib.Path(tempfile.mkdtemp())
    pngs = []
    for f in range(FRAMES):
        u, dip = timeline(f)
        img = frame_for(u).copy()
        press = u > 0.001
        draw_pointer(img, pointer_xy(u, dip), press)
        path = tmp / f"f{f:02d}.png"
        img.convert("RGB").save(path)
        pngs.append(path)
    # the still: the fullest bend (frame 32, the middle of the hold), pointer in
    shutil.copy(pngs[32], tmp / "still.png")
    still = Image.open(pngs[32]).convert("RGB")
    still.save(ASSETS / "preview.png", optimize=True)
    # a smaller PNG: a palette of 256 colours keeps the flat look and is far lighter
    q = still.quantize(colors=256, method=Image.MEDIANCUT, dither=Image.NONE)
    q.save(ASSETS / "preview.png", optimize=True)
    pat = str(tmp / "f%02d.png")
    pal = tmp / "pal.png"
    vf = "scale=600:315:flags=lanczos"
    run = lambda *a: subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *a], check=True)
    run("-framerate", str(FPS), "-i", pat, "-vf", f"{vf},palettegen=max_colors=64:stats_mode=full", str(pal))
    run("-framerate", str(FPS), "-i", pat, "-i", str(pal), "-lavfi", f"{vf}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle",
        "-loop", "0", str(ASSETS / "preview.gif"))
    if "--mp4" in sys.argv:   # a video too, only on request (owner 2026-12-18: no spare file in the repo); written to the scratch frames folder's parent
        run("-framerate", str(FPS), "-stream_loop", "2", "-i", pat, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "26", "-preset", "slow",
            "-movflags", "+faststart", "-an", str(tmp.parent / "preview.mp4"))
    if sheet:
        ids = [0, 12, 18, 32, 40, 49]
        ims = [Image.open(pngs[i]).convert("RGB").resize((400, 210), Image.LANCZOS) for i in ids]
        cs = Image.new("RGB", (1200 + 20, 420 + 10), (255, 255, 255))
        for n, im in enumerate(ims):
            cs.paste(im, (n % 3 * 410, n // 3 * 215))
        cs.save(sheet)
    if keep:
        print("frames kept in", tmp)
    else:
        shutil.rmtree(tmp, ignore_errors=True)
    for n in ("preview.gif", "preview.png"):
        print(n, (ASSETS / n).stat().st_size // 1024, "KB")


if __name__ == "__main__":
    main()
