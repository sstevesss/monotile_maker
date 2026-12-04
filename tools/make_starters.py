"""Make the starter designs in src/js/29a-starter-data.js.  Run from the repo root:  python tools/make_starters.py
Each design is fitted to a simple outline (the same "Fit my silhouette" the app offers), smoothed, coloured and
painted with the real mouse, then stored compactly with a small picture. Run python build.py afterwards.
Needs Python with Playwright and its Chromium (see CLAUDE.md)."""
import json, math, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "js" / "29a-starter-data.js"
IDX = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_"


def star(n, r1, r2):
    return [(math.cos(math.pi * i / n - math.pi / 2) * (r1 if i % 2 == 0 else r2),
             math.sin(math.pi * i / n - math.pi / 2) * (r1 if i % 2 == 0 else r2)) for i in range(2 * n)]


def circle(cx, cy, r, a0=0, a1=360, n=24):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


# name, what it shows, (count, kind of repeat, detail), tile colours (a theme, or a colour and kind of mix),
# shaping (push drags from/to, in halves of the tile's width and height from its middle; or a two-tile family),
# smoothing steps, painting (eye stamps, star stamps and pencil strokes, placed the same way)
DESIGNS = [
    ("Fish", "fish swimming in mirrored rows", (1, "pg", 32), ("Ocean", None),
     ("push", [((1.0, 0.0), (1.45, -0.25)), ((1.0, 0.45), (1.4, 0.7)), ((0.0, -1.0), (0.2, -1.3)), ((-1.0, 0.1), (-0.75, 0.0))]), 2,
     [("eye", (-0.45, -0.15)), ("stroke", "#0000004d", [(0.2, -0.5), (0.3, 0.5)])]),
    ("Pinwheels", "pinwheels turning in fours", (1, "p4", 32), ("Sunset", None),
     ("push", [((1.0, -0.5), (1.3, -0.9)), ((0.5, 1.0), (0.2, 1.35)), ((1.0, 0.4), (0.8, 0.6))]), 3,
     [("dot", "#ffffff99", (0.0, 0.0))]),
    ("Stars", "six-way spinning stars", (1, "p6", 36), (None, ("#3a6ea5", "three")),
     ("push", [((0.8, 0.0), (1.1, -0.3)), ((-0.4, 0.8), (-0.2, 1.05))]), 2,
     [("dot", "#ffffff4d", (0.0, 0.0))]),
    ("Leaves", "leaves sliding in rows", (1, "p1", 32), ("Forest", None),
     ("push", [((0.0, -1.0), (0.3, -1.35)), ((1.0, 0.0), (1.3, 0.35)), ((-0.5, -1.0), (-0.6, -0.75))]), 3,
     [("stroke", "#00000099", [(-0.6, 0.1), (0.6, -0.1)])]),
    ("Cats", "cat faces turning in threes", (1, "p3", 36), (None, ("#f2a65a", "earthy")),
     ("push", [((0.6, -0.8), (0.75, -1.15)), ((-0.6, -0.8), (-0.75, -1.15))]), 2,
     [("eye", (-0.3, -0.15)), ("eye", (0.3, -0.15))]),
    ("Circles and stars", "two tiles: circles with stars between", (2, "p1", 32), (None, ("#d1495b", "soft")),
     ("family", "circles"), 0,
     [("dot", "#ffffff99", (0.0, 0.0))]),
]

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1100, "height": 850})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((ROOT / "index.html").as_uri())
    page.evaluate("localStorage.clear()")
    page.reload()
    page.wait_for_timeout(400)
    page.evaluate("hideHello()")
    out = []
    def tile_box():
        """where the central tile A is on screen: middle, half width, half height"""
        return page.evaluate("""()=>{const px=tilePixels(0),cs=px.map(p=>GRID.centre(...p)),M=screen(),r=cv.getBoundingClientRect();
            const sc=cs.map(c=>P(M,...c)),xs=sc.map(q=>q[0]),ys=sc.map(q=>q[1]);
            return [r.left+(Math.min(...xs)+Math.max(...xs))/2,r.top+(Math.min(...ys)+Math.max(...ys))/2,(Math.max(...xs)-Math.min(...xs))/2,(Math.max(...ys)-Math.min(...ys))/2];}""")

    for name, about, (count, sym, N), (theme, mixed), shaping, smooth, art in DESIGNS:
        page.click(f'[data-mode="{count}"]')
        page.evaluate("""([count,sym,N])=>{
            $('fadeUi').checked=false;$('sym').value=sym;fresh(N,sym,count);
            if(!isFree(sym))setSlider('angle',GRID.angle);else setSlider('angle',90);syncAngle();
            setSlider('zoom',22);setSlider('rot',0);setSlider('smooth',0);panX=panY=0;guides=true;
            setSlider('brush',6);setSlider('strength',1.5);refresh();}""", [count, sym, N])
        if shaping[0] == "family":
            page.evaluate("f=>{$('family').value=f;$('family').onchange();}", shaping[1])
        else:
            page.evaluate("setTool('push')")
            cx, cy, rx, ry = tile_box()
            for f, to in shaping[1]:
                page.mouse.move(cx + f[0] * rx, cy + f[1] * ry)
                page.mouse.down()
                page.mouse.move(cx + to[0] * rx, cy + to[1] * ry, steps=10)
                page.mouse.up()
                page.wait_for_timeout(50)
        for _ in range(smooth):
            page.evaluate("soften()")
        if theme:
            page.evaluate("t=>{useTheme($('theme').value=t)}", theme)
        else:
            page.evaluate("([b,k])=>{$('mixBase').value=b;$('mixKind').value=k;applyMix();}", list(mixed))
        page.evaluate("setSlider('smooth',8);refresh()")
        cx, cy, rx, ry = tile_box()
        at = lambda f: (cx + f[0] * rx, cy + f[1] * ry)
        page.click('[data-tool="paint"]')
        for item in art:
            if item[0] == "eye":
                page.click('[data-paint="stamp"]')
                page.select_option("#stampKind", "eye")
                page.evaluate("setSlider('pen',0.9)")
                page.mouse.click(*at(item[1]))
            elif item[0] == "dot":
                page.click('[data-paint="stamp"]')
                page.select_option("#stampKind", "star")
                page.evaluate("c=>{setInk(c);setSlider('pen',1.6)}", item[1])
                page.mouse.click(*at(item[2]))
            else:
                page.click('[data-paint="pencil"]')
                page.evaluate("c=>{setInk(c);setSlider('pen',1.0)}", item[1])
                a, b = at(item[2][0]), at(item[2][1])
                page.mouse.move(*a)
                page.mouse.down()
                page.mouse.move(*b, steps=12)
                page.mouse.up()
        page.evaluate("setSlider('pen',1.2);setInk('#000000');setTool('push');guides=false;hover=null;draw()")
        thumb = page.evaluate("""()=>{const t=document.createElement('canvas');t.width=t.height=132;const k=window.devicePixelRatio||1,s=Math.min(cv.width,cv.height)*0.42;
            t.getContext('2d').drawImage(cv,cv.width/2-s/2,cv.height/2-s/2,s,s,0,0,132,132);return t.toDataURL('image/webp',0.8);}""")
        if "--shots" in sys.argv:  # pictures to look at, not kept
            page.screenshot(path=str(ROOT / "tools" / f"_starter_{name}.png"))
        d = page.evaluate("project().design")
        page.evaluate("guides=true")
        maps = []
        index = []
        for k in range(len(d["s"])):
            m = d["h"][6 * k:6 * k + 6]
            if m not in maps:
                maps.append(m)
            index.append(maps.index(m))
        w = 1 if len(maps) <= 64 else 2
        enc = "".join(IDX[i] if w == 1 else IDX[i // 64] + IDX[i % 64] for i in index)
        design = {"N": d["N"], "sym": d["sym"], "count": d["count"], "theme": d["theme"], "straight": d["straight"],
                  "s": "".join(map(str, d["s"])), "u": maps, "i": enc, "pal": d["pal"], "paint": d["paint"], "view": d["view"]}
        if w == 2:
            design["w"] = 2
        if "mix" in d:
            design["mix"] = d["mix"]
        out.append({"name": name, "about": about, "thumb": thumb, "d": design})
        print(name, len(maps), "maps,", len(json.dumps(design)), "bytes, thumb", len(thumb))
    browser.close()
    if errors:
        sys.exit("errors: " + "; ".join(errors))

OUT.write_text("// ---------- starter designs (made by tools/make_starters.py: do not edit by hand) ----------\n"
               "const STARTERS=" + json.dumps(out, separators=(",", ":")) + ";\n", encoding="utf-8")
print("wrote", OUT)
