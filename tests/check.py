"""Pass/fail safety net. Run:  python tests/check.py
Use  python tests/check.py --record  ONLY after a deliberate change to how pushing behaves."""
import hashlib, json, random, sys
from common import ROOT, TESTS, page_with_hooks

HOOK = "get S(){return S},push,fresh,screen,pushRadius,copy,setSlider"

# every pixel must belong to exactly one tile, and symmetric copies must agree
INVARIANTS = """()=>{let bad=0;for(let i=0;i<400;i++){const x=(Math.random()*200|0)-100,y=(Math.random()*200|0)-100,
  op=G.ops[Math.random()*G.ops.length|0],e=comp([1,0,0,1,G.W*((Math.random()*5|0)-2),G.H*((Math.random()*5|0)-2)],op),
  q=ap(e,x+.5,y+.5),a=owner(x,y),c=owner(q[0]-.5,q[1]-.5);if(a.s!==c.s||!same(comp(e,a.t),c.t))bad++;}
  let px=0,area=0;for(let s=0;s<S.count;s++){px+=tilePixels(s).length;for(const l of outline(s,0))l.pts.forEach((p,i)=>{const q=l.pts[(i+1)%l.pts.length];area+=(p[0]*q[1]-q[0]*p[1])/2})}
  return [bad,px===S.N*S.N,Math.round(area)===S.N*S.N,whole()]}"""

# 60 pushes over every symmetry and detail level; the results are fingerprinted
PUSHES = """()=>{const T=__t,res=[];let seed=3;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let k=0;k<60;k++){const sym=['p1','p2','p4','pg','pgg'][k%5],N=[16,32,64][k%3];
  document.getElementById('detail').value=N;document.getElementById('sym').value=sym;
  T.fresh(N,sym,1+(k%2));T.setSlider('angle',sym==='p1'||sym==='p2'?[15,30,60,90][k%4]:90);T.setSlider('rot',k*7%180);T.setSlider('brush',1+k%12);T.setSlider('strength',0.5+(k%8)*0.5);T.setSlider('zoom',20+k%40);
  const M=T.screen(),start=T.copy(T.S),from=[rnd()*N*2-N/2,rnd()*N*2-N/2],to=[from[0]+(rnd()-0.5)*N,from[1]+(rnd()-0.5)*N];
  T.push(from,to,start,T.pushRadius(M),M);res.push(T.S.s.join('')+T.S.h.join(';'));}
 return res;}"""

# random points near the middle of an aperiodic patch must each lie in exactly one tile
COVER = """()=>{const o=aper.outlines(),T=aper.tiles();
 const inP=(p,q)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>q[1])!==(p[j][1]>q[1])&&q[0]<p[i][0]+(q[1]-p[i][1])/(p[j][1]-p[i][1])*(p[j][0]-p[i][0]))c=!c;return c;};
 const m=T.reduce((s,q)=>[s[0]+q.c[0]/T.length,s[1]+q.c[1]/T.length],[0,0]);
 const near=T.filter(q=>Math.hypot(q.c[0]-m[0],q.c[1]-m[1])<20).map(q=>o[q.k].map(p=>apT(q.t,p)));
 let seed=5,bad=0;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 for(let i=0;i<3000;i++){const q=[m[0]+(rnd()-0.5)*14,m[1]+(rnd()-0.5)*14];let c=0;for(const p of near)if(inP(p,q))c++;if(c!==1)bad++;}
 return bad;}"""

failures = []


def check(name, ok, detail=""):
    print(("ok    " if ok else "FAIL  ") + name + ("" if ok else f"   {detail}"))
    if not ok:
        failures.append(name)


def downloads(page, buttons, label):
    got = []
    for button in buttons:
        page.wait_for_timeout(1200 if button.endswith("save") else 0)  # browsers throttle rapid downloads
        try:
            with page.expect_download(timeout=40000) as d:
                page.click(button)
            got.append(d.value)
        except Exception:
            check(f"{label}: {button} produced a file", False)
    return got


record = "--record" in sys.argv
random.seed(1)

# ----- index.html must be exactly what build.py makes from src/ (catches edits to the wrong file)
sys.path.insert(0, str(ROOT))
import build
check("index.html is up to date with src/ (run python build.py)",
      (ROOT / "index.html").read_bytes().decode("utf-8").replace("\r\n", "\n") == build.build())

with page_with_hooks(HOOK) as (page, errors):
    # ----- pushing gives exactly the same result as before
    page.evaluate("localStorage.clear()")
    page.reload()
    prints = [hashlib.sha1(r.encode()).hexdigest()[:16] for r in page.evaluate(PUSHES)]
    golden = TESTS / "golden_push.json"
    if record:
        golden.write_text(json.dumps(prints), encoding="utf-8")
        print("recorded push fingerprints")
    else:
        want = json.loads(golden.read_text(encoding="utf-8"))
        same = sum(a == b for a, b in zip(prints, want))
        check("push results unchanged (60 cases)", same == 60, f"only {same} match")

    # ----- one-tile and two-tile editor: tiles stay gap-free through real mouse use
    page.evaluate("localStorage.clear()")
    page.reload()
    page.wait_for_timeout(300)

    def drag():
        box = page.locator("#c").bounding_box()
        x = box["x"] + box["width"] / 2 + random.randint(-150, 150)
        y = box["y"] + box["height"] / 2 + random.randint(-150, 150)
        page.mouse.move(x, y)
        page.mouse.down()
        page.mouse.move(x + random.randint(-70, 70), y + random.randint(-70, 70), steps=6)
        page.mouse.up()

    for sym in ["p1", "p2", "p4", "pg", "pgg"]:
        for mode in ["1", "2"]:
            page.get_by_role("tab", name="Shape").click()
            page.click(f'[data-mode="{mode}"]')
            page.select_option("#sym", sym)
            for tool in "1112233":
                page.keyboard.press(tool)
                drag()
            page.keyboard.press("1")
            for _ in range(5):
                drag()
            result = page.evaluate(INVARIANTS)
            check(f"{sym}, {mode} tile(s): gap-free after push/grow/carve", result == [0, True, True, True], result)

    page.click('[data-mode="1"]')
    page.get_by_role("tab", name="Export").click()
    files = downloads(page, ["#svg", "#png", "#pattern", "#stl", "#cutter", "#save"], "one tile")
    if len(files) == 6:
        files[5].save_as(TESTS / "_tmp_project.json")
        before = page.evaluate("JSON.stringify([S.s,S.h])")
        page.click("#reset")
        page.set_input_files("#file", str(TESTS / "_tmp_project.json"))
        page.wait_for_timeout(300)
        check("one tile: save then open gives the same tile", page.evaluate("JSON.stringify([S.s,S.h])") == before)
        (TESTS / "_tmp_project.json").unlink()
    page.reload()
    page.wait_for_timeout(500)
    check("one tile: survives a reload", page.evaluate(INVARIANTS) == [0, True, True, True])

    # ----- aperiodic editor
    page.click("#amode")
    for kind in ["spectre", "hat", "penrose", "kite", "ab", "bee"]:
        page.select_option("#akind", kind)
        page.wait_for_timeout(200)
        check(f"{kind}: default shape fits", page.evaluate("aper.fits(aper.data)"))
        bad = page.evaluate(COVER)
        check(f"{kind}: no gaps or overlaps", bad == 0, f"{bad} of 3000 points")
        if page.is_visible("#edge"):
            worst = 0
            for _ in range(8):
                page.click("#arandom")
                worst = max(worst, page.evaluate(COVER))
            check(f"{kind}: no gaps or overlaps with random edges", worst == 0, f"{worst} of 3000 points")
        downloads(page, ["#asvg", "#apng", "#apatsvg", "#apatpng", "#astl", "#acutter", "#asave"], kind)
        saved = json.loads(page.evaluate("JSON.stringify(aper.data)"))  # compared as data, not as text
        page.wait_for_timeout(600)
        page.reload()
        page.wait_for_timeout(700)
        if not page.is_visible("#akind"):
            page.click("#amode")
        check(f"{kind}: survives a reload", json.loads(page.evaluate("JSON.stringify(aper.data)")) == saved)

    check("no errors in the browser console", not errors, errors[:3])

print("\nALL PASSED" if not failures else f"\n{len(failures)} FAILED")
sys.exit(1 if failures else 0)
