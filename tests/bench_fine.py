"""Timings for the fine triangle grid prototype (phase 13), side by side with today's triangle grid, in one browser page:
    python tests/bench_fine.py [runs]        (default 2 runs, each in a fresh browser)
Each row is the median of several repeats inside a run; the table shows every run side by side ("a / b"). Rows:
fresh (cold = first time, warm = median of 5), outline tracing, a smoothing step (plain and painted), roundest, one push move,
one painted push move, letting go of a painted push, and frame times (p50 / p95, script work behind each drawn frame; the
release in ms) during a real 2-second mouse drag for Push, Push painted and Grow.
The brush is scaled so it covers the same part of the screen as on the coarse grid it is paired with (the brush slider counts
lattice units, and a fine unit is 1/6 of a coarse one): slider = 6 x (size / paired coarse size), with the slider's limit raised.
bench.py runs everything when imported, so the two pieces of it this needs (the frame setup and read-out) are read from its text.
Numbers depend on the computer, so only compare runs made on the same one, in the same session."""
import os, pathlib, re, statistics, sys, tempfile

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
BENCH = (ROOT / "tests" / "bench.py").read_text(encoding="utf-8")
FRAME_SETUP = re.search(r'FRAME_SETUP = """(.*?)"""', BENCH, re.S).group(1)
FRAME_READ = re.search(r'FRAME_READ = """(.*?)"""', BENCH, re.S).group(1)
HOOK = ("get S(){return S},set cache(v){cache=v},push,pushPaint,tidy,copy,fresh,roundest,soften,refresh,draw,shapes,"
        "screen,pushRadius,setSlider,load,set drag(v){drag=v},pickFamily")

# (label, kind, size, the coarse size it is paired with for brush size)
CONFIGS = [("p3 36", "p3", 36, 36), ("fp3 90", "fp3", 90, 36), ("p3 72", "p3", 72, 72), ("fp3 180", "fp3", 180, 72), ("fp3 216", "fp3", 216, 36),
           ("p6 36", "p6", 36, 36), ("fp6 90", "fp6", 90, 36), ("p6 72", "p6", 72, 72), ("fp6 180", "fp6", 180, 72), ("fp6 216", "fp6", 216, 36),
           ("p6m 72", "p6m", 72, 72), ("fp6m 90", "fp6m", 90, 36), ("fp6m 180", "fp6m", 180, 72), ("p31m 72", "p31m", 72, 72), ("fp31m 180", "fp31m", 180, 72)]

ROWS = """([N,sym,ref])=>{
 const T=__t,$=id=>document.getElementById(id),R={},med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1];};
 const time=(fn,n)=>{const t=[];for(let i=0;i<n;i++){const s=performance.now();fn(i);t.push(performance.now()-s);}return +med(t).toFixed(1);};
 $('brush').max=80;
 let s=performance.now();T.fresh(N,sym,1);R['fresh cold']=+(performance.now()-s).toFixed(1);T.refresh();T.draw();
 R['cells']=G.K;
 R['fresh warm']=time(()=>T.fresh(N,sym,1),5);
 T.setSlider('zoom',32);T.setSlider('rot',0);T.setSlider('brush',Math.min(80,6*N/ref/GRID.brushUnit(N)));T.refresh();T.draw();
 const M=T.screen(),R0=T.pushRadius(M),start=T.copy(T.S),from=[N*0.9,N*0.4];
 // a pushed tile, so smoothing and tracing have something to do
 for(let i=0;i<3;i++){const st=T.copy(T.S),f=T.push([N*(0.3+0.1*i),N*0.5],[N*(0.3+0.1*i)+N*0.08,N*0.55],st,R0,M);T.tidy();}
 T.cache=null;
 R['outline']=time(i=>{const S=T.S;S.h=S.h.map((h,k)=>k?h:h.slice());T.cache=null;T.shapes();},5);
 // smoothing and roundest start from the same pushed tile every time (a second step on a smooth tile stops early and does nothing)
 const pushed=T.copy(T.S),a=new Uint8Array(768*768);for(let i=0;i<a.length;i++)a[i]=(i>>9)%3;a.stamp=999;
 const pushedPainted=T.copy(pushed);pushedPainted.paint=[a,null];
 const again=(t,fn,n)=>time(()=>{T.load(t);T.cache=null;fn();},n);
 R['smooth step']=again(pushed,()=>T.soften(),4);
 R['painted smooth step']=again(pushedPainted,()=>T.soften(),4);
 R['roundest']=again(pushed,()=>T.roundest(),2);
 T.load(pushed);T.S.paint=[a,null];T.cache=null;
 R['push move']=time(i=>{T.push(from,[from[0]+N*0.04+i,from[1]+N*0.03],start,R0,M);T.cache=null;T.draw();},8);
 R['painted push move']=time(i=>{T.push(from,[from[0]+N*0.04+i,from[1]+N*0.03],start,R0,M);T.draw();},4);
 const st=T.copy(start);st.paint=[a,null];const f=T.push(from,[from[0]+N*0.05,from[1]+N*0.03],st,R0,M);
 R['painted push release']=time(()=>T.pushPaint(st,f),3);
 return R;}"""


def one_run(chromium_args=None):
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    marker = "</script>\n</body>"
    assert html.count(marker) == 1
    html = html.replace(marker, "window.__t={" + HOOK + "};window.noIdeaTip=1;\n" + marker)
    out = {}
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as p:
        copy = pathlib.Path(folder) / "index.html"
        copy.write_text(html, encoding="utf-8")
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 989, "height": 900})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script("window.keepPanel=true;try{localStorage.clear()}catch(e){}")
        page.goto(copy.as_uri())
        page.wait_for_timeout(500)
        only = os.environ.get("FINE_ONLY")   # e.g. FINE_ONLY="fp3 180,fp6 180": just those, frames only
        configs = [c for c in CONFIGS if not only or c[0] in only.split(",")]
        for label, sym, n, ref in ([] if only else configs):
            for k, v in page.evaluate(ROWS, [n, sym, ref]).items():
                out[(k, label)] = v
        if any(c[0] == "fp3 180" for c in configs):   # phase 13 step 3b: building the Hexagons and diamonds pair (a fresh tile and the pair, median of 7)
            out[("pair hexDiamond build", "fp3 180")] = page.evaluate("""()=>{const T=__t,t=[];for(let i=0;i<7;i++){T.fresh(180,'fp3',2);$('family').value='hexDiamond';
              const s=performance.now();T.pickFamily();t.push(performance.now()-s);}t.sort((a,b)=>a-b);return +t[3].toFixed(1);}""")
        for label, sym, n, ref in configs:
            for what, key, painted in ([("grow", "2", False)] if only else [("push", "1", False), ("push painted", "1", True), ("grow", "2", False)]):
                page.evaluate(FRAME_SETUP, [n, sym, painted])
                page.evaluate("([v])=>{$('brush').max=80;__t.setSlider('brush',v);}", [min(80, 6 * n / ref / page.evaluate('GRID.brushUnit(%d)' % n))])
                page.keyboard.press(key)
                box = page.locator("#c").bounding_box()
                cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
                page.mouse.move(cx - 80, cy - 30)
                page.mouse.down()
                for i in range(1, 121):
                    page.mouse.move(cx - 80 + i * 1.3, cy - 30 + 40 * (i / 120) ** 2)
                    page.wait_for_timeout(16)
                page.mouse.up()
                page.wait_for_timeout(150)
                p50, p95, count, up = page.evaluate(FRAME_READ)
                out[(f"frames {what} p50", label)] = p50
                out[(f"frames {what} p95", label)] = p95
                out[(f"frames {what} release", label)] = up
        browser.close()
    if errors:
        print("page errors:", errors[:3])
    return out


def main():
    runs = int(sys.argv[1]) if len(sys.argv) > 1 else 2
    results = [one_run() for _ in range(runs)]
    rows = []
    for r in results[0]:
        if r[0] not in rows:
            rows.append(r[0])
    labels = [c[0] for c in CONFIGS if not os.environ.get('FINE_ONLY') or c[0] in os.environ['FINE_ONLY'].split(',')]
    print(f"{'':26}" + "".join(f"{l:>17}" for l in labels))
    for row in rows:
        cells = []
        for l in labels:
            vals = [res.get((row, l)) for res in results]
            cells.append(" / ".join(("%g" % v) if v is not None else "-" for v in vals))
        print(f"{row:26}" + "".join(f"{c:>17}" for c in cells))
    print("\nmedian of the runs:")
    print(f"{'':26}" + "".join(f"{l:>10}" for l in labels))
    for row in rows:
        print(f"{row:26}" + "".join((f"{statistics.median([res[(row, l)] for res in results]):>10.1f}" if (row, l) in results[0] else f"{'-':>10}") for l in labels))


if __name__ == "__main__":
    main()
