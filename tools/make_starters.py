"""Make the starter designs in src/js/29a-starter-data.js.  Run from the repo root:  python tools/make_starters.py
The designs themselves are in tools/starter_designs.js; this opens the page, draws each one, and stores it compactly with
a small picture (--shots also saves big pictures in tools/ to look at). Run python build.py afterwards.
Needs Python with Playwright and its Chromium (see CLAUDE.md)."""
import base64, json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "js" / "29a-starter-data.js"
HOLI = "--holiday" in sys.argv
NEW = "--new" in sys.argv   # the I13 starters for the recent kinds of repeat: tools/new_starter_designs.js -> 29a3-new-starters.js (added to STARTERS)
if NEW:
    HOLI = True
    OUT = ROOT / "src" / "js" / "29a3-new-starters.js"
    only = [a[7:] for a in sys.argv if a.startswith("--only=")]
elif HOLI:
    OUT = ROOT / "src" / "js" / "29a2-holiday-data.js"
    only = [a[7:] for a in sys.argv if a.startswith("--only=")]

# name, what it shows; shown in this order, three to a row
DESIGNS = [
    ("Fish", "fish swimming in rows, one tile that slides"),
    ("Cats", "cats whose ears fit under the cats above"),
    ("Leaves", "leaves turning in threes"),
    ("Waves", "rings like the sea, one tile that slides"),
    ("Pinwheels", "pinwheels turning in fours"),
    ("Suns", "two tiles: suns with stars between"),
    ("Neon", "a glowing kaleidoscope on night tiles"),
    ("Ghosts", "little ghosts in a pattern that never repeats"),
    ("Rings", "glowing lines that join up and never repeat"),
]
# the holiday wrapping paper gallery (designs in tools/holiday_designs.js; made with --holiday into 29a2-holiday-data.js, which leaves 29a alone)
HOLIDAYS = [
    ("Fir trees", "Christmas: upright fir trees with blue sky between (two tiles, hexagon slides on the triangle grid)"),
    ("Snowflakes", "Winter: snowflakes with twelve-way mirrors (fine triangle grid)"),
    ("Star of David", "Hanukkah: six-point stars in hexagons, sparks in the triangles (two tiles)"),
    ("Rangoli", "Diwali: rangoli flowers with eight-way mirrors (fine square grid)"),
    ("Lucky coins", "Lunar New Year: gold coins on red, quarter turns (fine square grid)"),
    ("Pumpkins", "Halloween: pumpkins and bats in wavy strips (two tiles)"),
    ("Easter eggs", "Easter: decorated eggs in a half-drop with daisies at the corners (one tile)"),
    ("Balloons", "Birthday: party balloons and confetti stars (two tiles)"),
    ("Hearts", "Valentine's: hearts that fill harlequin diamonds (two tiles)"),
]
NEWS = [
    ("Whirlybirds", "maple seeds spinning in threes (third turns, fine triangle grid)"),
    ("Cogwheels", "gears turning in sixes (sixth turns, fine triangle grid)"),
    ("Clover", "four-leaf clovers and ladybird flowers (quarter turns, fine square grid)"),
    ("Argyle", "knitted diamonds with stitched crossing lines (fine square grid)"),
    ("Beehive", "bees in a honeycomb (hexagon slides, triangle grid)"),
    ("Water lilies", "lotus flowers in a pond, a kaleidoscope to paint (unsculptable)"),
]
# a picture of the middle of the pattern, three wide to two high
THUMB = """(big)=>{const a=aperOn()?$('ac'):cv,w=a.width*(aperOn()?0.4:0.52),h=w/1.5,t=document.createElement('canvas');t.width=big?900:228;t.height=t.width/1.5;
    const c=t.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(a,a.width/2-w/2,a.height/2-h/2,w,h,0,0,t.width,t.height);return t.toDataURL(big?'image/png':'image/webp',0.7);}"""

if HOLI:
    THUMB = THUMB.replace("0.7)", "0.55)")   # a little smaller: the gallery adds nine pictures
with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1000, "height": 800}, device_scale_factor=2)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.add_init_script("localStorage.setItem('monotile-hello','1')")
    page.goto((ROOT / "index.html").as_uri())
    page.wait_for_timeout(400)
    page.evaluate((ROOT / "tools" / "starter_designs.js").read_text(encoding="utf-8") + "\n;0")
    if NEW:
        page.evaluate((ROOT / "tools" / "new_starter_designs.js").read_text(encoding="utf-8") + "\n;0")
    elif HOLI:
        page.evaluate((ROOT / "tools" / "holiday_designs.js").read_text(encoding="utf-8") + "\n;0")
    out = []
    for name, about in (NEWS if NEW else HOLIDAYS if HOLI else DESIGNS):
        if HOLI and only and name not in only:
            continue
        page.evaluate("aperOn()&&aper.leave();$('nightKeep').checked=true")
        page.evaluate("n=>{DES[n]();}", name)
        page.wait_for_timeout(300)
        item = {"name": name, "about": about, "thumb": page.evaluate(THUMB, False)}
        if "--shots" in sys.argv:
            (ROOT / "tools" / f"_starter_{name}.png").write_bytes(base64.b64decode(page.evaluate(THUMB, True).split(",")[1]))
        if page.evaluate("aperOn()"):
            item["a"] = page.evaluate("aper.save().design")
            item["z"] = page.evaluate("val('azoom')")
        else:
            item["d"] = page.evaluate("compactDesign(project().design)")
        page.evaluate("guides=true")
        out.append(item)
        print(name, len(json.dumps(item.get("d") or item["a"])), "bytes, picture", len(item["thumb"]))
    browser.close()
    if errors:
        sys.exit("errors: " + "; ".join(errors))

if HOLI and only:
    sys.exit("--only= is for looking at designs: nothing written")
if NEW:
    OUT.write_text("// ---------- new starters (made by tools/make_starters.py --new: do not edit by hand) ----------\nconst NEW_STARTERS=" + json.dumps(out, separators=(",", ":")) + ";\nSTARTERS.push(...NEW_STARTERS);\n", encoding="utf-8")
    print("wrote", OUT)
    sys.exit(0)
OUT.write_text(("// ---------- holiday wrapping paper (made by tools/make_starters.py --holiday: do not edit by hand) ----------\n"
               "const HOLIDAYS=" if HOLI else "// ---------- starter designs (made by tools/make_starters.py: do not edit by hand) ----------\n"
               "const STARTERS=") + json.dumps(out, separators=(",", ":")) + ";\n", encoding="utf-8")
print("wrote", OUT)
