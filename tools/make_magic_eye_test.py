"""Phase 19a: a test Magic Eye picture (stereogram) made outside the app: a big sitting cat hidden in the Cats starter.

    python tools/make_magic_eye_test.py          make the pictures in mockups/magic-eye/ and check them
    python tools/make_magic_eye_test.py --check  only check the pictures already there

Wall-eyed (parallel) viewing: a repeat that is a little SHORTER looks NEARER.
The strip is drawn by the app's own render() from the Cats starter; the app is not changed.
Needs Playwright (as the checks do), Pillow and numpy.
"""
import base64, io, pathlib, sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tests"))
OUT = ROOT / "mockups" / "magic-eye"

P = 128              # the repeat in picture pixels (two cats: the colours take turns). Shown 2-3 cm wide.
W, H = P * 9, 832    # the picture, without the band for the dots
BAND = 56
SS = 4               # steps per pixel while building: depth and pattern to a quarter of a pixel
# (file, how much shorter the repeat is on the cat in pixels, speckle, softening of the shape's edge: Gaussian, pixels)
# Each differs from the first in one thing only.
VERSIONS = [("1-cats-gentle.png", 10, False, 6.0), ("2-cats-deeper.png", 16, False, 6.0),
            ("3-cats-gentle-speckle.png", 10, True, 6.0)]
# Where the pattern and the shape sit, found by trying 192 placements (19a): the top and bottom borders fall between rows
# of faces instead of through the eyes, and about 40% fewer eyes are squashed by the hidden shape's edge.
ROW_DOWN = 12        # the pattern moved up by this many pixels
ALONG = 52           # and along by this many
SHAPE_UP = 12        # the hidden cat moved up by this many
ANSWER = "answer-the-hidden-shape.png"


# ---------- the strip ----------
def cats_strip():
    """Two repeats of the Cats pattern, P*SS wide each and H*SS tall, drawn by the app."""
    from common import page_with_hooks
    with page_with_hooks("S,G:()=>G,render,basis,openFile,starterSave,STARTERS") as (page, errors):
        url = page.evaluate("""([w,h,per])=>{
            const t=window.__t,st=t.STARTERS.find(s=>s.name==='Cats');
            if(!t.openFile(JSON.stringify(t.starterSave(st)),'x'))throw new Error('Cats did not open');
            const G=t.G(),B=t.basis(-15),k=per/G.W;   // -15: the rows of cats lie level
            if(Math.abs(B.b)>1e-9)throw new Error('the rows are not level');
            const M={a:B.a*k,b:0,c:B.c*k,d:B.d*k,e:per*0.25,f:per*0.06,s:k};
            const c=document.createElement('canvas');c.width=w;c.height=h;
            t.render(c.getContext('2d'),M,w,h,1,{});return c.toDataURL();}""", [2 * P * SS, (H + 64) * SS, P * SS // 2])   # one cat is half the repeat: the two colours take turns
        assert not errors, errors
    img = Image.open(io.BytesIO(base64.b64decode(url.split(",")[1]))).convert("RGB")
    return np.asarray(img)   # 64 rows taller than the picture: strip_for cuts the piece it wants


def seam_report(two):
    """The strip is one repeat of a two-repeat drawing: how far is the second repeat from the first?"""
    per = P * SS
    a, b = two[:, :per].astype(int), two[:, per:].astype(int)
    d = np.abs(a - b).max(axis=2)
    # the join itself: the step from the last column to the first, against ordinary steps between neighbouring columns
    x = two[:, :per].astype(int)
    wrap = np.abs(x[:, 0] - x[:, -1]).mean()
    inner = np.abs(np.diff(x, axis=1)).mean(axis=(0, 2))
    return d.mean(), (d > 40).mean(), wrap, inner.mean(), np.percentile(inner, 99)


def strip_for(two, speckle):
    """One repeat, brought down to the picture's height (still SS times as fine sideways)."""
    per = P * SS
    img = Image.fromarray(two[:, :per]).resize((per, H + 64), Image.LANCZOS)
    img = img.crop((0, ROW_DOWN, per, ROW_DOWN + H))
    a = np.roll(np.asarray(img).astype(np.float32), ALONG * SS, axis=1)
    if speckle:
        rng = np.random.default_rng(19)
        g = rng.random((H // 2, P // 2))   # grains two pixels wide, so they survive a screen
        dots = np.where(g < 0.10, -1.0, np.where(g > 0.90, 1.0, 0.0)).astype(np.float32)
        dots = dots.repeat(2, axis=0).repeat(2 * SS, axis=1)[:, :, None]   # repeats with the strip, so no join
        # not on the eyes (their white is the only one with so little blue missing), so the faces stay clean
        white = (a[..., 0] > 249) & (a[..., 1] > 247) & (a[..., 2] > 225) & (a[..., 2] < 250)
        near = Image.fromarray((white * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))
        dots = dots * (np.asarray(near)[:, :, None] < 128)
        a = a + np.where(dots < 0, a * 0.13 * dots, (255 - a) * 0.18 * dots)
    return np.clip(a, 0, 255)


# ---------- the hidden shape ----------
def hidden_mask():
    """A sitting cat from the front, its tail up at one side. Every part is wide (the tail too): thin parts get lost."""
    k = 4
    m = Image.new("L", (W * k, H * k), 0)
    d = ImageDraw.Draw(m)
    cx = W / 2 - 40

    def pts(seq):
        return [((cx + x) * k, (y - SHAPE_UP) * k) for x, y in seq]

    def oval(x, y, rx, ry):
        y -= SHAPE_UP
        d.ellipse([(cx + x - rx) * k, (y - ry) * k, (cx + x + rx) * k, (y + ry) * k], fill=255)

    def curve(p0, p1, p2, p3, n=60):
        out = []
        for i in range(n + 1):
            t = i / n
            u = 1 - t
            out.append(tuple(u * u * u * p0[j] + 3 * u * u * t * p1[j] + 3 * u * t * t * p2[j] + t * t * t * p3[j] for j in (0, 1)))
        return out

    oval(0, 290, 190, 150)                                             # head
    d.polygon(pts([(-188, 270), (-196, 60), (-40, 165)]), fill=255)    # ears
    d.polygon(pts([(188, 270), (196, 60), (40, 165)]), fill=255)
    body = curve((-105, 400), (-160, 470), (-235, 580), (-215, 690)) + curve((-215, 690), (-200, 790), (-100, 785), (0, 785)) \
        + curve((0, 785), (100, 785), (200, 790), (215, 690)) + curve((215, 690), (235, 580), (160, 470), (105, 400))
    d.polygon(pts(body), fill=255)
    tail = curve((150, 735), (310, 790), (385, 640), (330, 520)) + curve((330, 520), (295, 440), (300, 390), (355, 360))[1:]
    for x, y in tail:
        oval(x, y, 39, 39)
    return m.resize((W, H), Image.LANCZOS)


def depth_of(mask, edge):
    """0 = background, 1 = the cat, with a short slope at the edge so the pattern bends there instead of tearing."""
    return np.asarray(mask.filter(ImageFilter.GaussianBlur(edge))).astype(np.float32) / 255


# ---------- the stereogram ----------
def stereogram(strip, depth, shift):
    """Every pair of points that the two eyes join is made the same colour. The pair's distance is P where the depth is 0
    and P-shift on the cat, read at the point midway between them (where the eyes see it). Built outwards from the middle
    of the picture, so the warping that any hidden shape causes is shared between the two sides."""
    per, ww = P * SS, W * SS
    wide = np.asarray(Image.fromarray(depth, mode="F").resize((ww, H), Image.BILINEAR))
    sep = np.rint((P - shift * wide) * SS).astype(np.int64)
    rows = np.arange(H)
    out = np.zeros((H, ww, 3), np.float32)
    start = ww // 2 - per // 2

    def solve(x, sign):
        s = np.full(H, per, np.int64)
        for _ in range(6):
            s = sep[rows, np.clip(x + sign * (s // 2), 0, ww - 1)]
        return s

    for x in range(start, ww):
        s = solve(x, -1)
        back = x - s
        out[:, x] = np.where((back >= start)[:, None], out[rows, np.maximum(back, 0)], strip[:, x % per])
    for x in range(start - 1, -1, -1):
        out[:, x] = out[rows, x + solve(x, 1)]
    return out.reshape(H, W, SS, 3).mean(axis=2)


def with_dots(body):
    img = Image.new("RGB", (W, H + BAND), (255, 255, 255))
    img.paste(Image.fromarray(np.clip(body + 0.5, 0, 255).astype(np.uint8)), (0, BAND))
    d = ImageDraw.Draw(img)
    for x in (W / 2 - P / 2, W / 2 + P / 2):
        d.ellipse([x - 9, BAND / 2 - 9, x + 9, BAND / 2 + 9], fill=(20, 20, 20))
    return img


def answer_picture(mask):
    img = Image.new("RGB", (W, H + BAND), (244, 240, 230))
    img.paste((60, 58, 92), (0, BAND), mask)
    try:
        font = ImageFont.truetype("arial.ttf", 28)
    except OSError:
        font = ImageFont.load_default()
    ImageDraw.Draw(img).text((W / 2, BAND / 2), "ANSWER: the hidden shape (it should float in front)", fill=(20, 20, 20),
                             font=font, anchor="mm")
    return img


# ---------- the check: the depth worked back out of the finished PNG ----------
def match(a, shifts, half=10):
    """For each midpoint and each repeat distance (in quarter pixels), how different the row is from itself that far apart,
    over a window 2*half+1 wide and 3 rows tall. Returns cost[d, y, x]."""
    h, w, _ = a.shape
    wide = np.asarray([np.asarray(Image.fromarray(a[:, :, c], mode="F").resize((w * SS, h), Image.BICUBIC)) for c in range(3)])
    ww = w * SS
    xs = np.arange(ww)[::SS] + SS // 2          # one midpoint per pixel
    cost = np.empty((len(shifts), h, w), np.float32)
    for i, s in enumerate(shifts):
        left = np.clip(xs - s // 2, 0, ww - 1)
        right = np.clip(xs - s // 2 + s, 0, ww - 1)
        d = np.abs(wide[:, :, left] - wide[:, :, right]).sum(axis=0)
        d = (d + np.roll(d, 1, 0) + np.roll(d, -1, 0)) / 3
        c = np.cumsum(np.pad(d, ((0, 0), (half + 1, half))), axis=1)
        cost[i] = (c[:, 2 * half + 1:] - c[:, :-2 * half - 1]) / (2 * half + 1)
    return cost


def check(name, mask, depth, shift):
    a = np.asarray(Image.open(OUT / name).convert("RGB")).astype(np.float32)[BAND:]
    grey = a @ np.array([0.3, 0.6, 0.1], np.float32)
    # only places with something to hold on to (flat colour matches at every distance, for eyes too)
    g = np.abs(np.diff(grey, axis=1, prepend=grey[:, :1]))
    edge = (g > 14).astype(np.float32)
    c = np.cumsum(np.pad(edge, ((0, 0), (11, 10))), axis=1)
    textured = (c[:, 21:] - c[:, :-21]) >= 1
    valid = np.zeros_like(textured)
    valid[2:-2, P:-P] = True                    # the outer repeat has no partner
    truth = shift * depth
    near = np.arange((P - shift - 7) * SS, (P + 7) * SS + 1)
    cost = match(a, near)
    found = P - near[cost.argmin(axis=0)] / SS
    flatness = cost.max(axis=0) - cost.min(axis=0)
    use = valid & textured & (flatness > 6)
    err = np.abs(found - truth)
    m = np.asarray(mask) > 127
    soft = np.asarray(mask.filter(ImageFilter.GaussianBlur(10)))
    away = (soft < 2) | (soft > 253)            # well clear of the edge (about 24 pixels)
    said = found > shift / 2
    # a wide search: does something else (above all one cat over, half the repeat) match better than the right distance?
    far = np.arange(int(P * 0.35) * SS, int(P * 1.3) * SS + 1, 2)
    wcost = match(a, far)
    wrong_far = np.abs(far[wcost.argmin(axis=0)] / SS - (P - truth)) > 8

    def pc(sel, of):
        return 100 * sel[of].mean() if of.any() else float("nan")

    print(f"{name}: depth put in {shift} px of {P} ({100 * shift / P:.0f}%), pixels with detail {pc(use, valid):.0f}%")
    for label, sel in (("clear of the edge", use & away), ("at the edge", use & ~away)):
        print(f"   {label:18s} n={sel.sum():6d}  median error {np.median(err[sel]):.2f} px  within 1 px {pc(err <= 1, sel):.1f}%"
              f"  within 2 px {pc(err <= 2, sel):.1f}%")
    print(f"   read as cat/background correctly: cat {pc(said, use & away & m):.1f}%, background {pc(~said, use & away & ~m):.1f}%")
    print(f"   wide search: another distance fits better at {pc(wrong_far, use & away):.1f}% of places")
    # the recovered depth, as a picture, to look at
    vis = np.where(use, np.clip(found / shift, 0, 1) * 200 + 20, 255)
    return Image.fromarray(vis.astype(np.uint8))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    mask = hidden_mask()
    if "--check" not in sys.argv:
        two = cats_strip()
        mean, big, wrap, inner, inner99 = seam_report(two)
        print(f"strip: second repeat differs from first by {mean:.3f} of 255 on average, {100 * big:.3f}% of points by over 40")
        print(f"strip join: step across the join {wrap:.2f}, ordinary step between columns {inner:.2f} (99th of 100: {inner99:.2f})")
        for name, shift, speckle, edge in VERSIONS:
            with_dots(stereogram(strip_for(two, speckle), depth_of(mask, edge), shift)).save(OUT / name, optimize=True)
        answer_picture(mask).save(OUT / ANSWER, optimize=True)
    for name, shift, _, edge in VERSIONS:
        seen = check(name, mask, depth_of(mask, edge), shift)
        if "--keep-recovered" in sys.argv:
            seen.save(pathlib.Path(sys.argv[sys.argv.index("--keep-recovered") + 1]) / ("recovered-" + name))


if __name__ == "__main__":
    main()
