# Test pictures for "Your picture" in the hidden 3D picture (phase 19c), drawn here so that nothing is fetched. The busy ones are made, not real photos.
import io, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H = 640, 480
def poly_star(cx, cy, r, r2, n=5):
    return [(cx + (r if i % 2 == 0 else r2) * math.sin(i * math.pi / n), cy - (r if i % 2 == 0 else r2) * math.cos(i * math.pi / n)) for i in range(2 * n)]
def cat(d, fill, k=1.0, ox=0, oy=0):
    P = lambda l: [(ox + x * k, oy + y * k) for x, y in l]
    d.ellipse(P([(220, 250), (420, 440)]), fill=fill); d.ellipse(P([(250, 110), (390, 250)]), fill=fill)
    d.polygon(P([(255, 165), (262, 60), (320, 125)]), fill=fill); d.polygon(P([(385, 165), (378, 60), (320, 125)]), fill=fill)
    d.line(P([(400, 400), (480, 380), (500, 290)]), fill=fill, width=int(34 * k), joint="curve")
def truth(draw, size=(W, H)):
    m = Image.new("L", size, 0); draw(ImageDraw.Draw(m), 255); return m
def paste(bg, m, colour, soft=0):
    a = m.filter(ImageFilter.GaussianBlur(soft)) if soft else m
    bg = bg.copy(); bg.paste(Image.new("RGB", bg.size, colour) if isinstance(colour, tuple) else colour, (0, 0), a); return bg
def flat(c, size=(W, H)): return Image.new("RGB", size, c)
def noise(c, sd, seed, blur=0, size=(W, H)):
    r = np.random.default_rng(seed); w, h = size
    a = np.array(c, float) + r.normal(0, sd, (h, w, 1)) + r.normal(0, sd / 3, (h, w, 3))
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return im.filter(ImageFilter.GaussianBlur(blur)) if blur else im
def save(im, fmt="PNG", **kw):
    b = io.BytesIO(); im.save(b, fmt, **kw); return b.getvalue()
def aa(draw, size=(W, H), k=3):   # a truth mask with smooth edges
    m = Image.new("L", (size[0] * k, size[1] * k), 0); d = ImageDraw.Draw(m)
    class S:
        def __getattr__(s, n):
            f = getattr(d, n)
            def g(xy, *r, **a):
                if "width" in a: a["width"] *= k
                f([(p[0] * k, p[1] * k) for p in xy] if isinstance(xy[0], tuple) else [v * k for v in xy], *r, **a)
            return g
    draw(S(), 255); return m.resize(size, Image.LANCZOS)

star = lambda d, f: d.polygon(poly_star(320, 245, 200, 90), fill=f)
disc = lambda d, f: d.ellipse([(170, 90), (470, 390)], fill=f)
ring = lambda d, f: (d.ellipse([(170, 90), (470, 390)], fill=f), d.ellipse([(250, 170), (390, 310)], fill=0))
two = lambda d, f: (d.ellipse([(60, 120), (270, 330)], fill=f), d.polygon([(360, 380), (480, 80), (600, 380)], fill=f))
edge = lambda d, f: d.ellipse([(220, 300), (420, 560)], fill=f)
heart = lambda d, f: d.polygon([(320 + 11 * 16 * math.sin(t) ** 3, 225 - 11 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in np.linspace(0, 6.2832, 200)], fill=f)

def clear_pictures():
    """name -> (bytes, truth mask, file name)"""
    out = {}
    def add(name, im, m, fmt="PNG", ext="png", **kw): out[name] = (save(im, fmt, **kw), m, name + "." + ext)
    m = aa(star); im = Image.new("RGBA", (W, H), (200, 40, 40, 0)); im.putalpha(m); add("see-through star", im, m)
    m = aa(ring); im = Image.new("RGBA", (W, H), (30, 90, 40, 0)); im.putalpha(m); add("see-through ring", im, m)
    m = aa(cat); add("black cat on white", paste(flat((255, 255, 255)), m, (15, 15, 15)), m)
    im = paste(paste(flat((250, 250, 250)), m, (15, 15, 15)), aa(lambda d, f: (d.ellipse([(280, 150), (305, 180)], fill=f), d.ellipse([(335, 150), (360, 180)], fill=f))), (255, 255, 255)); add("cat with white eyes", im, m)
    m = aa(heart); add("white on dark", paste(flat((24, 26, 40)), m, (240, 240, 235)), m)
    y = np.linspace(0, 1, H)[:, None, None]; g = np.array([150, 200, 240]) * (1 - y) + np.array([235, 240, 250]) * y
    gr = Image.fromarray(np.repeat(g, W, 1).astype(np.uint8)); m = aa(disc); add("orange on soft gradient", paste(gr, m, (225, 120, 30)), m)
    m = aa(star); add("noise and JPEG marks", paste(noise((205, 200, 190), 14, 3), m, noise((60, 90, 150), 14, 4)), m, "JPEG", "jpg", quality=35)
    m = aa(ring); add("dark ring (hole kept)", paste(flat((245, 245, 245)), m, (40, 60, 120)), m)
    letter = aa(lambda d, f: (d.ellipse([(220, 80), (420, 400)], fill=f), d.ellipse([(270, 140), (370, 340)], fill=0))); add("letter O", paste(flat((255, 255, 255)), letter, (20, 20, 20)), letter)
    bolt = [(350, 100), (240, 260), (320, 260), (290, 380), (420, 210), (340, 210)]
    m = aa(lambda d, f: (d.ellipse([(170, 90), (470, 390)], fill=f), d.polygon(bolt, fill=0)))
    add("bolt cut from a disc", paste(flat((255, 255, 255)), m, (200, 30, 40)), m)
    # an app icon: a rounded square with see-through corners, a white triangle on it
    sq = aa(lambda d, f: d.rounded_rectangle([(100, 20), (540, 460)], 100, fill=f)); tri = aa(lambda d, f: d.polygon([(320, 100), (450, 370), (190, 370)], fill=f))
    im = paste(flat((30, 120, 200)), tri, (255, 255, 255)).convert("RGBA"); im.putalpha(sq); add("app icon", im, tri)
    m = aa(two); add("two parts", paste(flat((240, 232, 220)), m, (60, 110, 60)), m)
    m = aa(edge); add("touching the edge", paste(flat((235, 235, 240)), m, (130, 30, 60)), m)
    m = aa(cat); ex = Image.Exif(); ex[274] = 6
    add("turned by its EXIF mark", paste(flat((250, 250, 250)), m, (20, 20, 20)).transpose(Image.ROTATE_90), m, "JPEG", "jpg", quality=90, exif=ex.tobytes())
    big = (6000, 4500); m = aa(star).resize(big, Image.BILINEAR); add("huge 6000 x 4500", paste(flat((255, 255, 255), big), m, (20, 40, 90)), m, "JPEG", "jpg", quality=85)
    m = aa(disc).resize((32, 24), Image.LANCZOS); add("tiny 32 x 24", paste(flat((255, 255, 255), (32, 24)), m, (0, 0, 0)), m)
    return out

def busy_pictures():
    """made pictures, not real photos: textured grounds, shadows, soft edges, colours close to each other"""
    out = {}; rnd = random.Random(11)
    def shadow(bg, m, dx, dy, blur, s):
        sh = Image.new("L", bg.size, 0); sh.paste(m, (dx, dy)); sh = sh.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * s))
        return paste(bg, sh, (40, 30, 20))
    def lit(m, c, seed):   # the thing itself: shaded from one side, a little grain
        x = np.linspace(1.18, 0.72, W)[None, :, None]; a = np.array(noise(c, 6, seed), float) * x
        return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    def done(name, im, m, q=80): out[name] = (save(im.filter(ImageFilter.GaussianBlur(0.8)), "JPEG", quality=q), m, name + ".jpg")
    # 1. a mug on a wooden table
    y, x = np.mgrid[0:H, 0:W]; g = np.sin(y / 7 + 3 * np.sin(x / 90) + np.sin(x / 23)) * 18
    wood = Image.fromarray(np.clip(np.array([170, 125, 80]) + g[..., None] + np.random.default_rng(5).normal(0, 7, (H, W, 1)), 0, 255).astype(np.uint8))
    m = aa(lambda d, f: (d.rectangle([(230, 150), (390, 360)], fill=f), d.ellipse([(230, 330), (390, 390)], fill=f), d.ellipse([(230, 122), (390, 178)], fill=f), d.arc([(360, 190), (460, 310)], -90, 90, fill=f, width=26)))
    done("mug on wood", paste(shadow(wood, m, 30, 18, 12, 0.55), m, lit(m, (60, 110, 170), 6), 1), m)
    # 2. a leaf on gravel
    gravel = noise((135, 132, 128), 8, 7); d = ImageDraw.Draw(gravel)
    for _ in range(2600):
        cx, cy, r, v = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(3, 11), rnd.randint(85, 190)
        d.ellipse([cx - r, cy - r * 0.7, cx + r, cy + r * 0.7], fill=(v, v - 3, v - 8))
    m = aa(lambda d, f: (d.polygon([(130, 300), (200, 180), (330, 110), (520, 130), (470, 280), (340, 370), (210, 370)], fill=f), d.line([(150, 290), (80, 390)], fill=f, width=16)))
    done("leaf on gravel", paste(gravel, m, lit(m, (95, 140, 45), 8), 1), m)
    # 3. a brown animal on dry grass: close colours
    grass = noise((150, 140, 80), 12, 9); d = ImageDraw.Draw(grass)
    for _ in range(5000):
        cx, cy = rnd.uniform(0, W), rnd.uniform(0, H); c = rnd.choice([(175, 160, 90), (120, 115, 60), (190, 175, 110), (105, 105, 55)])
        d.line([(cx, cy), (cx + rnd.uniform(-8, 8), cy - rnd.uniform(8, 26))], fill=c, width=2)
    m = aa(cat)
    done("brown cat on dry grass", paste(grass, m, lit(m, (120, 85, 55), 10), 2), m)
    # 4. a white cup on an off-white cloth
    cloth = noise((226, 222, 212), 4, 12, 0.6); m = aa(lambda d, f: (d.ellipse([(200, 130), (440, 370)], fill=f), d.ellipse([(410, 215), (500, 285)], fill=f)))
    done("white cup on off-white cloth", paste(shadow(cloth, m, 22, 24, 10, 0.3), m, lit(m, (240, 240, 244), 13), 1), m)
    # 5. a red toy among clutter
    bg = noise((180, 180, 175), 6, 14); d = ImageDraw.Draw(bg)
    for _ in range(70):
        cx, cy, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(20, 70); c = tuple(rnd.randint(70, 220) for _ in range(3))
        (d.ellipse if rnd.random() < 0.5 else d.rectangle)([cx - r, cy - r, cx + r, cy + r * 0.7], fill=c)
    bg = bg.filter(ImageFilter.GaussianBlur(3)); m = aa(star)
    done("red star among clutter", paste(bg, m, lit(m, (200, 30, 40), 15), 1), m)
    # 6. a person's head and shoulders before a wall with a shelf line, the shoulders running off the bottom
    wall = noise((190, 196, 188), 5, 16); d = ImageDraw.Draw(wall); d.rectangle([0, 300, W, 316], fill=(150, 140, 120))
    y2 = np.linspace(1.1, 0.85, W)[None, :, None]; wall = Image.fromarray(np.clip(np.array(wall, float) * y2, 0, 255).astype(np.uint8))
    m = aa(lambda d, f: (d.ellipse([(250, 80), (390, 260)], fill=f), d.rectangle([(295, 240), (345, 300)], fill=f), d.ellipse([(170, 285), (470, 640)], fill=f)))
    done("head and shoulders", paste(wall, m, lit(m, (110, 70, 90), 17), 1), m)
    # 7. a grey-brown thing among stones of the same colours
    bg = noise((130, 122, 110), 10, 18); d = ImageDraw.Draw(bg)
    for _ in range(500):
        cx, cy, r, v = rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(10, 34), rnd.randint(80, 175)
        d.ellipse([cx - r, cy - r * 0.7, cx + r, cy + r * 0.7], fill=(v + 6, v, v - 10))
    m = aa(cat); done("grey cat among grey stones", paste(bg, m, lit(m, (125, 115, 105), 19), 2), m)
    # 8. a two-coloured thing: half of it close to the table, half to the wall
    bg = noise((200, 185, 160), 5, 20); d = ImageDraw.Draw(bg); d.rectangle([0, 250, W, H], fill=(90, 70, 60))
    m = aa(disc); top = noise((95, 75, 65), 5, 21); ImageDraw.Draw(top).rectangle([0, 250, W, H], fill=(195, 180, 155))
    done("ball with the colours swapped over its ground", paste(shadow(bg, m, 18, 16, 9, 0.4), m, top, 1), m)
    return out

def drawings():
    """outline drawings, lines 1, 2 and 4% of the picture's width: name -> (bytes, truth: the thing solid, file name)"""
    def house(d, f):
        d.polygon([(130, 420), (130, 200), (320, 50), (510, 200), (510, 420)], fill=f)
    def fish(d, f):
        d.ellipse([(100, 120), (440, 360)], fill=f); d.polygon([(400, 240), (570, 110), (540, 240), (570, 370)], fill=f)
    def cat_(d, f):
        cat(d, f, 1.15, -50, -55)
    out = {}
    for what, draw in (("cat", cat_), ("house with a window", house), ("fish", fish)):
        m = truth(draw)
        for pc, px in ((1, 6), (2, 13), (4, 26)):
            line = np.array(m) & ~np.array(m.filter(ImageFilter.MinFilter(2 * px + 1)))
            im = paste(flat((255, 255, 255)), Image.fromarray(line), (20, 20, 20))
            if what == "house with a window":
                ImageDraw.Draw(im).rectangle([230, 250, 330, 330], outline=(20, 20, 20), width=px)
            name = f"{what}, lines {pc}%"; out[name] = (save(im), m, name + ".png")
    return out

def thin_rings():
    """rings whose wall is 6 and 10% of their width"""
    out = {}
    for pc in (6, 10):
        w = 360 * pc // 100
        m = aa(lambda d, f: (d.ellipse([(140, 60), (500, 420)], fill=f), d.ellipse([(140 + w, 60 + w), (500 - w, 420 - w)], fill=0)))
        out[pc] = (save(paste(flat((255, 255, 255)), m, (20, 20, 20))), m, f"ring{pc}.png")
    return out

def iou(mask_bytes, w, h, truth_img):
    a = np.frombuffer(mask_bytes, np.uint8).reshape(h, w) > 0
    b = np.asarray(truth_img.resize((w, h), Image.BOX)) > 127
    u = (a | b).sum()
    return float((a & b).sum() / u) if u else 1.0
