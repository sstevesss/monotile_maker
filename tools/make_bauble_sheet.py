"""The paper test for the bauble kit (ROADMAP phase 22): mockups/bauble-test.pdf, A4 at true size.

The ball is 12 petals (gores). Each petal is flat paper bent one way, along its length, so it lies on a cylinder of
radius R that touches the ball down the petal's middle. Two such cylinders, turned 30 degrees from each other, cross in
a flat curve, so the flat half width is  w(s) = R tan(180/N) cos(s/R)  (s = distance from the equator, along the middle)
and neighbouring edges are exactly the same curve. Every mark is worked out as a place in space and projected straight
out from the ball's middle, so anything that should meet at a seam does.

Page 1: petals from the bottom cap (recommended), test marks. Page 2: petals joined at the middle, test marks.
Page 3: page 1 with a pattern from the app's Ball view. Run: python tools/make_bauble_sheet.py [folder for page pictures]
It prints the roundness numbers and checks the seams, the page size and the print ruler."""
import math
import pathlib
import re
import sys
import zlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "mockups/bauble-test.pdf"

N = 12                      # petals
R = 37.5                    # mm, the ball's radius across the flats (75 mm)
CUT = math.radians(65)      # the petals stop here; the caps cover the rest
HALF = math.pi / N
SC = R * CUT                # half a petal's length, mm
HUB = R * math.cos(CUT)     # middle of the cap to the middle of one of its sides, mm
JOIN = 3.5                  # page 2: each side of the equator left uncut, mm
TAB_AT = [-12, 8, 28]       # page 1: middles of the glue teeth, mm from the equator
TAB_AT2 = [-35, 35]           # page 2: nearer the middle the petals sit too close for a tooth
TAB_LEN, TAB_MAX = 13, 6
LETTERS = "ABCDEFGHIJKL"


def w(s):
    return R * math.tan(HALF) * math.cos(s / R)


def add(a, b, k=1):
    return (a[0] + b[0] * k, a[1] + b[1] * k)


def dot(a, b):
    return a[0] * b[0] + a[1] * b[1]


class Petal:
    """A petal on the page (mm, y down). o is the spot at s = 0 on its middle line, d points north, e points east."""

    def __init__(self, i, o, d):
        self.i, self.o, self.d = i, o, d
        self.e = (-d[1], d[0])
        self.lon = i * 2 * HALF

    def at(self, s, u):
        return add(add(self.o, self.d, s), self.e, u)

    def edge(self, side, s0, s1, n=60):
        return [self.at(s0 + (s1 - s0) * k / n, side * w(s0 + (s1 - s0) * k / n)) for k in range(n + 1)]

    def su(self, p):
        q = add(p, self.o, -1)
        return dot(q, self.d), dot(q, self.e)

    def space(self, p):
        """Where a spot of this petal ends up once it is folded."""
        s, u = self.su(p)
        f, x, z = self.lon, R * math.cos(s / R), R * math.sin(s / R)
        return (x * math.cos(f) - u * math.sin(f), x * math.sin(f) + u * math.cos(f), z)

    def onto(self, lat, lon):
        """The spot of this petal that shows the ball's point (lat, lon), seen from the ball's middle."""
        g = lon - self.lon
        x, y, z = math.cos(lat) * math.cos(g), math.cos(lat) * math.sin(g), math.sin(lat)
        t = R / math.hypot(x, z)
        return self.at(R * math.atan2(z, x), t * y)

    def outline(self):
        return self.edge(-1, -SC, SC) + self.edge(1, SC, -SC)


def rose(cx, cy):
    out = []
    for i in range(N):
        a = math.radians(90 + 180 / N - i * 360 / N)
        d = (math.cos(a), -math.sin(a))
        out.append(Petal(i, add((cx, cy), d, HUB + SC), d))
    return out


def strip(x0, y):
    return [Petal(i, (x0 + (2 * i + 1) * w(0), y), (0, -1)) for i in range(N)]


# ---------- glue teeth ----------
def seg_dist(p, a, b):
    d, q = add(b, a, -1), add(p, a, -1)
    l = dot(d, d)
    u = max(0, min(1, dot(q, d) / l)) if l else 0
    return math.hypot(q[0] - d[0] * u, q[1] - d[1] * u)


def inside(poly, p):
    c = False
    for a, b in zip(poly, poly[-1:] + poly[:-1]):
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]:
            c = not c
    return c


def tooth(petal, mid, depth):
    s0, s1 = mid - TAB_LEN / 2, mid + TAB_LEN / 2
    base = petal.edge(1, s0, s1, 20)
    rim = [petal.at(s0, w(s0))]
    for k in range(13):
        s = s0 + depth * 0.8 + (TAB_LEN - 1.6 * depth) * k / 12
        slope = -math.tan(HALF) * math.sin(s / R)      # dw/ds, so the depth is measured straight out from the edge
        l = math.hypot(1, slope)
        rim.append(petal.at(s - depth * slope / l, w(s) + depth / l))
    rim.append(petal.at(s1, w(s1)))
    return base, rim


def teeth(petal, mids, neighbour):
    """One tooth at each place, as deep as fits with 1 mm of room for the scissors."""
    other = neighbour.outline() if neighbour else None
    out = []
    for mid in mids:
        depth = TAB_MAX
        while depth >= 2.5:
            base, rim = tooth(petal, mid, depth)
            gap = 99
            if other:
                for p in rim[1:-1]:
                    d = min(seg_dist(p, a, b) for a, b in zip(other, other[1:] + other[:1]))
                    gap = min(gap, -d if inside(other, p) else d)
            if gap >= 1:
                out.append((mid, depth, base, rim, gap))
                break
            depth -= 0.25
    return out


# ---------- drawing ----------
def path(pts, close=False):
    return "M" + "L".join(f"{x:.3f} {y:.3f}" for x, y in pts) + ("Z" if close else "")


def line(pts, cls, close=False):
    return f'<path class="{cls}" d="{path(pts, close)}"/>'


def text(p, t, size=3.4, turn=0, cls="", anchor="middle"):
    x, y = p
    return (f'<text class="{cls}" x="{x:.2f}" y="{y:.2f}" font-size="{size}" text-anchor="{anchor}" dominant-baseline="central"'
            + (f' transform="rotate({turn:.1f} {x:.2f} {y:.2f})"' if turn else "") + f">{t}</text>")


def heading(p):
    """The turn that makes letters stand upright towards north on this petal."""
    return math.degrees(math.atan2(p.d[0], -p.d[1]))


def marks(petals, pre):
    out = []
    great = math.radians(32)
    for p in petals:
        cid = f"{pre}{p.i}"
        out.append(f'<clipPath id="{cid}"><path d="{path(p.outline(), True)}"/></clipPath><g clip-path="url(#{cid})">')
        spread = [p.lon + math.radians(k) for k in range(-24, 25, 2)]
        for lat in range(-60, 61, 15):
            out.append(line([p.onto(math.radians(lat), g) for g in spread], "eq" if lat == 0 else "lat"))
        out.append(line([p.onto(math.atan(math.tan(great) * math.sin(g)), g) for g in spread], "wave"))
        # half a disc on each edge: the two halves make one round dot when the seam is right
        for side, seam in ((1, p.i), (-1, (p.i - 1) % N)):
            for s, fill in ((-7, "dot"), (19, "ring")):
                x, y = p.at(s, side * w(s))
                out.append(f'<circle class="{fill}" cx="{x:.3f}" cy="{y:.3f}" r="2.6"/>')
                out.append(text(p.at(s - 5.2, side * (w(s - 5.2) - 2.2)), LETTERS[seam], 3, heading(p)))
        out.append("</g>")
        out.append(text(p.at(6, 0), str(p.i + 1), 6.5, heading(p), "num"))
        out.append(text(p.at(28, 0), "&#9650;", 3.2, heading(p)))
    return "".join(out)


def cap(cx, cy, turn=0):
    """A flat 12-sided lid with a tab on every side. Seen from outside; side k fits the end of petal k."""
    rc = HUB / math.cos(HALF)
    def pt(a, r):
        return (cx + r * math.cos(a), cy - r * math.sin(a))
    corner = [pt(math.radians(-90 + turn) + (2 * k - 1) * HALF, rc) for k in range(N)]
    out, sides = [], []
    for k in range(N):
        a, b = corner[k], corner[(k + 1) % N]
        d = add(b, a, -1)
        l = math.hypot(*d)
        d = (d[0] / l, d[1] / l)
        mid = add(a, d, l / 2)
        o = add(mid, (cx, cy), -1)
        o = (o[0] / math.hypot(*o), o[1] / math.hypot(*o))
        dep, inset = 5, 2.6
        out.append(line([a, add(add(a, d, inset), o, dep), add(add(b, d, -inset), o, dep), b], "cut tabfill"))
        out.append(line([a, b], "fold"))
        out.append(text(add(mid, o, -2.3), str(k + 1), 2.5))
        sides.append(l)
    out.append(f'<circle class="thin" cx="{cx}" cy="{cy}" r="1"/>')
    return "".join(out), sides


def tooth_svg(t):
    base, rim = t[2], t[3]
    return f'<path class="tabfill" d="{path(base + rim[::-1][1:-1], True)}"/>' + line(rim, "cut") + line(base, "fold")


def bare_edge(p, tl):
    """The east edge without the stretches where a tooth grows."""
    s, out = -SC, []
    for t in tl:
        a = t[0] - TAB_LEN / 2
        out.append(line(p.edge(1, s, a), "cut"))
        s = t[0] + TAB_LEN / 2
    out.append(line(p.edge(1, s, SC), "cut"))
    return "".join(out)


def rose_lines(petals, tl):
    out = []
    for p in petals:
        out += [line(p.edge(-1, -SC, SC), "cut"), bare_edge(p, tl[p.i]), line([p.at(SC, -w(SC)), p.at(SC, w(SC))], "cut"),
                line([p.at(-SC, -w(SC)), p.at(-SC, w(SC))], "fold")]
        out += [tooth_svg(t) for t in tl[p.i]]
    return "".join(out)


def strip_lines(petals, tl, last):
    out = []
    for p in petals:
        first, end = p.i == 0, p.i == N - 1
        if first:
            out.append(line(p.edge(-1, -SC, SC), "cut"))
        else:
            out += [line(p.edge(-1, JOIN, SC), "cut"), line(p.edge(-1, -SC, -JOIN), "cut")]
            out.append(line([p.at(-JOIN, -w(0)), p.at(JOIN, -w(0))], "fold"))
        if end:
            out.append(bare_edge(p, sorted(tl[p.i] + [last])) + tooth_svg(last))
        else:
            # the uncut middle: the east edge is cut only above and below it
            s, cuts = -SC, []
            for a, b in sorted([(t[0] - TAB_LEN / 2, t[0] + TAB_LEN / 2) for t in tl[p.i]] + [(-JOIN, JOIN)]):
                cuts.append(line(p.edge(1, s, a), "cut"))
                s = b
            out += cuts + [line(p.edge(1, s, SC), "cut")]
        out += [line([p.at(e * SC, -w(SC)), p.at(e * SC, w(SC))], "cut") for e in (1, -1)]
        out += [tooth_svg(t) for t in tl[p.i]]
    return "".join(out)


def ruler(x, y):
    s = f'<path class="thin" d="M{x} {y}h100"/>'
    for k in range(11):
        s += f'<path class="thin" d="M{x + 10 * k} {y - (3 if k % 5 == 0 else 1.8)}V{y}"/>'
    s += text((x, y + 3), "0", 2.8) + text((x + 100, y + 3), "100 mm", 2.8)
    return s + text((x + 50, y + 3), "print check: this line must be 100 mm", 2.8)


def words(x, y, title, lines):
    s = text((x, y), title, 5.2, cls="num", anchor="start")
    for k, t in enumerate(lines):
        s += text((x, y + 6.2 + 4.3 * k), t, 3.1, anchor="start")
    return s


CSS = """@page tall{size:210mm 297mm;margin:0}@page wide{size:297mm 210mm;margin:0}
*{box-sizing:border-box}body{margin:0;font-family:'Segoe UI',system-ui,sans-serif}
section{page:tall;width:210mm;height:296.6mm;overflow:hidden;break-after:page}section.wide{page:wide;width:297mm;height:209.6mm}
section:last-child{break-after:auto}svg{display:block}text{fill:#111}.num{font-weight:700}
.cut,.fold,.thin,.lat,.eq,.wave{fill:none;stroke:#000;stroke-linecap:round;stroke-linejoin:round}
.cut{stroke-width:.3}.fold{stroke-width:.45;stroke-dasharray:.1 1.1}.thin{stroke-width:.2}
.cut.tabfill,.tabfill{fill:#e2e2de}
.lat{stroke:#999;stroke-width:.25}.eq{stroke:#d0342c;stroke-width:.7}.wave{stroke:#1f62b0;stroke-width:1.1}
.dot{fill:#111}.ring{fill:#f2a900;stroke:#111;stroke-width:.4}"""


def svg(wd, ht, body):
    return f'<svg width="{wd}mm" height="{ht}mm" viewBox="0 0 {wd} {ht}">{body}</svg>'


PATTERN = r"""async([R,N,CUT,pet,hub,cx,cy,capAt,capTurn,pageW,pageH])=>{
const HALF=Math.PI/N,SC=R*CUT,HUB=R*Math.cos(CUT),W=a=>R*Math.tan(HALF)*Math.cos(a/R);
fresh(32,'p1',1);useStarter([...STARTERS,...HOLIDAYS].find(s=>s.name==='Cats'));cache=null;refresh();
spKind('ball');spiral.on=true;spiral.wm=spiral.m=6;spiral.wn=spiral.n=0;spiral.fixKey=null;const P0=spPar(),k=P0.k.slice(),B=P0.B,mid=S.N/2,m=spiral.m,n=spiral.n;spiral.on=false;
// the flat pattern, drawn once, big enough for every longitude and the latitudes the paper reaches
const a1=Math.atanh(Math.sin(CUT+0.12)),corner=[];for(const a of [-a1,a1])for(const b of [-4,4])corner.push([k[0]*a-k[1]*b,k[1]*a+k[0]*b]);
const xs=corner.map(p=>p[0]),ys=corner.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),mm=Math.hypot(...k)/R;   // flat units per mm at the equator
const px=Math.min(16/mm,4096/Math.max(Math.max(...xs)-x0,Math.max(...ys)-y0)),cw=Math.ceil((Math.max(...xs)-x0)*px),ch=Math.ceil((Math.max(...ys)-y0)*px);
const o=[B.a*mid+B.c*mid,B.b*mid+B.d*mid],V={a:B.a*px,b:B.b*px,c:B.c*px,d:B.d*px,s:px,e:-(x0+o[0])*px,f:-(y0+o[1])*px};
const flat=document.createElement('canvas');flat.width=cw;flat.height=ch;render(flat.getContext('2d'),V,cw,ch,1,{fresh:true});
const F=flat.getContext('2d').getImageData(0,0,cw,ch).data;
const look=(x,y,z)=>{const lat=Math.atan2(z,Math.hypot(x,y)),lon=Math.atan2(y,x),a=-Math.atanh(Math.sin(lat)),b=-lon,fx=k[0]*a-k[1]*b,fy=k[1]*a+k[0]*b;
 const i=Math.min(cw-1,Math.max(0,Math.floor((fx-x0)*px))),j=Math.min(ch-1,Math.max(0,Math.floor((fy-y0)*px)));return (j*cw+i)*4;};
// the sheet, spot by spot; BLEED mm of pattern spills past the cut lines so a shaky cut shows no white
const dpm=300/25.4,BLEED=1,out=document.createElement('canvas');out.width=Math.round(pageW*dpm);out.height=Math.round(pageH*dpm);
const ctx=out.getContext('2d'),img=ctx.createImageData(out.width,out.height),D=img.data;
const space=(X,Y)=>{
 const hx=X-cx,hy=cy-Y,h=Math.hypot(hx,hy);
 let best=null,score=1e9;
 for(const p of pet){const qx=X-p.o[0],qy=Y-p.o[1],s=qx*p.d[0]+qy*p.d[1],u=qx*p.e[0]+qy*p.e[1];if(s<-SC||s>SC+BLEED)continue;const over=Math.abs(u)-W(s);if(over<=BLEED&&over<score){score=over;best=[p,s,u];}}
 if(best&&(score<=0||h>HUB)){const [p,s,u]=best,x=R*Math.cos(s/R),z=R*Math.sin(s/R),f=p.lon;return [x*Math.cos(f)-u*Math.sin(f),x*Math.sin(f)+u*Math.cos(f),z];}
 // the bottom cap (seen from below, longitude runs clockwise) and the top lid (counterclockwise)
 if(h<HUB/Math.cos(HALF)){const lon=Math.PI/2+HALF-Math.atan2(hy,hx),t=((lon+HALF)%(2*HALF)+2*HALF)%(2*HALF)-HALF;if(h*Math.cos(t)<=HUB)return [h*Math.cos(lon),h*Math.sin(lon),-R*Math.sin(CUT)];}
 const lx=X-capAt[0],ly=capAt[1]-Y,l=Math.hypot(lx,ly);
 if(l<HUB/Math.cos(HALF)+BLEED){const lon=Math.atan2(ly,lx)+Math.PI/2-capTurn,t=((lon+HALF)%(2*HALF)+2*HALF)%(2*HALF)-HALF;if(l*Math.cos(t)<=HUB)return [l*Math.cos(lon),l*Math.sin(lon),R*Math.sin(CUT)];}
 return null;};
for(let j=0;j<out.height;j++)for(let i=0;i<out.width;i++){
 let r=0,g=0,b=0,hit=0;
 for(const [du,dv] of [[0.25,0.25],[0.75,0.25],[0.25,0.75],[0.75,0.75]]){const q=space((i+du)/dpm,(j+dv)/dpm);if(!q)continue;const t=look(...q);r+=F[t];g+=F[t+1];b+=F[t+2];hit++;}
 if(!hit)continue;const t=(j*out.width+i)*4;D[t]=r/hit;D[t+1]=g/hit;D[t+2]=b/hit;D[t+3]=255*hit/4;}
ctx.putImageData(img,0,0);
return {url:out.toDataURL('image/png'),m,n};}"""


# ---------- checks ----------
def length(pts):
    return sum(math.dist(a, b) for a, b in zip(pts, pts[1:]))


def check(petals, tl, name):
    worst_len = worst_3d = 0
    for p in petals:
        q = petals[(p.i + 1) % N]
        a, b = p.edge(1, -SC, SC, 400), q.edge(-1, -SC, SC, 400)
        worst_len = max(worst_len, abs(length(a) - length(b)))
        # from the page coordinates back into space: the two edges must be the same line
        worst_3d = max(worst_3d, max(math.dist(p.space(x), q.space(y)) for x, y in zip(a, b)))
    # marks: latitude lines and the wave where they cross a seam, worked out separately on both petals
    worst_mark = 0
    for p in petals:
        q = petals[(p.i + 1) % N]
        lon = p.lon + HALF
        for lat in [math.radians(k) for k in range(-60, 61, 15)] + [math.atan(math.tan(math.radians(32)) * math.sin(lon))]:
            worst_mark = max(worst_mark, math.dist(p.space(p.onto(lat, lon)), q.space(q.onto(lat, lon))))
    depths = [t[1] for l in tl for t in l]
    print(f"{name}: seam edge {length(petals[0].edge(1, -SC, SC, 400)):.3f} mm, worst difference {worst_len:.6f} mm, "
          f"worst gap in space {worst_3d:.6f} mm, marks {worst_mark:.6f} mm; {len(depths)} teeth, "
          f"{min(depths):.2f}-{max(depths):.2f} mm deep, least scissor room {min(t[4] for l in tl for t in l):.2f} mm")
    assert worst_len < 1e-6 and worst_3d < 1e-6 and worst_mark < 1e-6


def numbers():
    print("Roundness: petals bent one way, gap between the nearest and farthest point from the middle, 75 mm ball")
    for n in (6, 8, 12, 16):
        k = 1 / math.cos(math.pi / n)
        worst = 0
        for i in range(91):
            f = math.radians(i)
            worst = max(worst, math.hypot(math.cos(f) * k, math.sin(f)))
        print(f"  {n:2d} petals: {100 * (worst - 1):5.2f}% of the radius = {R * (worst - 1):.2f} mm; "
              f"pattern at a seam is widened {100 * (k * k - 1):.1f}%")
    ico = math.sin(2 * math.pi / 5) / ((3 + 5 ** .5) / 2 / (2 * 3 ** .5))     # corner / face distance
    corner = 0.25 * math.sqrt(58 + 18 * 5 ** .5)                             # football, edge 1; a hexagon is the nearest face
    print(f"  icosahedron / dodecahedron {100 * (ico - 1):.1f}%, football (truncated icosahedron) "
          f"{100 * (corner / math.sqrt(corner ** 2 - 1) - 1):.1f}%")
    cut = 2 * N * length(Petal(0, (0, 0), (0, -1)).edge(1, -SC, SC, 400))
    print(f"Petal {2 * SC:.1f} mm long, {2 * w(0):.1f} mm wide, {2 * w(SC):.1f} mm at the ends; cap hole {2 * HUB / math.cos(HALF):.1f} mm; "
          f"edges to cut about {cut / 1000:.2f} m")


def pdf_check():
    """Page sizes, and the 100 mm ruler measured inside the PDF itself."""
    data = OUT.read_bytes()
    boxes = [(round(float(a) / 72 * 25.4, 1), round(float(b) / 72 * 25.4, 1))
             for a, b in re.findall(rb"/MediaBox\s*\[\s*0 0 ([\d.]+) ([\d.]+)", data)]
    lengths = []
    for m in re.finditer(rb"stream\r?\n(.*?)endstream", data, re.S):
        try:
            code = zlib.decompressobj().decompress(m.group(1)).decode("latin-1")
        except Exception:
            continue
        if " cm" not in code:
            continue
        ctm, stack, nums, start = (1, 0, 0, 1, 0, 0), [], [], None
        for tok in code.split():
            try:
                nums.append(float(tok))
                continue
            except ValueError:
                pass
            if tok == "q":
                stack.append(ctm)
            elif tok == "Q" and stack:
                ctm = stack.pop()
            elif tok == "cm":
                a, b, c, d, e, f = nums[-6:]
                A, B, C, D, E, F = ctm
                ctm = (a * A + b * C, a * B + b * D, c * A + d * C, c * B + d * D, e * A + f * C + E, e * B + f * D + F)
            elif tok in ("m", "l"):
                x, y = nums[-2:]
                p = (ctm[0] * x + ctm[2] * y + ctm[4], ctm[1] * x + ctm[3] * y + ctm[5])
                if tok == "l" and start and abs(start[1] - p[1]) < 0.05:
                    lengths.append(math.dist(start, p) / 72 * 25.4)
                start = p
            nums = []
    rulers = [round(x, 2) for x in lengths if 99 < x < 101]
    print(f"PDF pages (mm): {boxes}; print ruler inside the PDF: {rulers} mm; {len(data) / 1024:.0f} KB")
    assert len(boxes) == 3 and len(rulers) == 3


def main():
    numbers()
    # page 1 and 3: petals from the bottom cap
    CX, CY, CAP = 105, 130, (172, 260)
    petals = rose(CX, CY)
    tl = [teeth(p, TAB_AT, petals[(p.i + 1) % N]) for p in petals]
    check(petals, tl, "from the bottom cap")
    lid, sides = cap(*CAP)
    end = 2 * w(SC)
    print(f"lid side {sides[0]:.3f} mm, petal end {end:.3f} mm")
    assert max(abs(s - end) for s in sides) < 1e-6
    out = max(max(abs(x - 105) for t in l for x, y in t[3]) for l in tl)
    far = max(abs(x - 105) for p in petals for x, y in p.outline())
    print(f"farthest from the page's middle line: {max(out, far):.1f} mm of 105")
    steps = ["Print at 100% (\"Actual size\"), on thin card, 160 to 200 gsm.",
             "Solid line: cut. Dotted line: fold the far side back, away from the print.",
             "Cut the big flower in one piece, round the grey teeth too, then the lid."]
    head = words(8, 9, "Bauble test 1: petals from the bottom cap", steps)
    foot = foot_tall()
    page1 = svg(210, 296.6, head + marks(petals, "a") + rose_lines(petals, tl) + lid + foot)

    # page 2: petals joined at the middle
    x0 = (297 - 2 * N * w(0)) / 2
    row = strip(x0, 97)
    tl2 = [teeth(p, TAB_AT2, row[p.i + 1] if p.i < N - 1 else None) for p in row]
    last = teeth(row[-1], [0], None)[0]
    check(row, tl2, "joined at the middle")
    lids, s1 = cap(98, 172)
    lids2, _ = cap(148, 172, 0)
    head = words(8, 9, "Bauble test 2: petals joined at the middle", ["Solid: cut (stop at the short dotted join). Dotted: fold back.",
                                                                     "The far right middle tooth closes the ring."])
    foot = text((98, 196), "lid for the top", 3) + text((148, 196), "lid for the bottom", 3) + ruler(184, 190)
    # the bottom lid is seen from below, so its numbers run the other way round
    lids2 = re.sub(r">(\d+)</text>", lambda m: f">{(2 - int(m.group(1)) - 1) % N + 1}</text>", lids2)
    page2 = svg(297, 209.6, head + marks(row, "b") + strip_lines(row, tl2, last) + lids + lids2 + foot)

    with sync_playwright() as pw:
        b = pw.chromium.launch()
        g = b.new_page(viewport={"width": 1200, "height": 900})
        g.goto((ROOT / "index.html").as_uri())
        g.wait_for_timeout(500)
        pet = [{"o": p.o, "d": p.d, "e": p.e, "lon": p.lon} for p in petals]
        pic = g.evaluate(PATTERN, [R, N, CUT, pet, HUB, CX, CY, list(CAP), 0, 210, 296.6])
        print(f"page 3 pattern: the app's Cats starter, {pic['m']} repeats round the ball (n = {pic['n']})")
        head = words(8, 9, "Bauble test 3: the Cats pattern", ["From the app's Ball view.", "Cut and fold exactly as page 1."])
        nums = "".join(text(p.at(-SC + 3, 0), str(p.i + 1), 2.6, heading(p)) for p in petals)
        lines3 = rose_lines(petals, tl)
        page3 = svg(210, 296.6, f'<image href="{pic["url"]}" width="210" height="296.6"/>' + head + lines3 + lid + nums + foot_tall())
        html = f'<!doctype html><meta charset="utf-8"><style>{CSS}</style><section>{page1}</section><section class="wide">{page2}</section><section>{page3}</section>'
        h = b.new_page()
        h.set_content(html)
        h.wait_for_timeout(500)
        h.pdf(path=str(OUT), prefer_css_page_size=True, print_background=True)
        if len(sys.argv) > 1:
            z = b.new_page(viewport={"width": 1123, "height": 1122}, device_scale_factor=3)
            z.set_content(html)
            z.emulate_media(media="print")
            z.wait_for_timeout(500)
            for i, s in enumerate(z.query_selector_all("section")):
                s.screenshot(path=f"{sys.argv[1]}/bauble_page{i + 1}.png")
        b.close()
    pdf_check()


def foot_tall():
    return ruler(12, 284) + text((172, 285), "the lid (top cap)", 3)


if __name__ == "__main__":
    main()
