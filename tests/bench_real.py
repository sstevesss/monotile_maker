"""R2 speed review: real drags with the time between drawn frames, plus one-off actions. Run from the repo root:  python tests/bench_real.py gpu|soft|slow [page.html]
gpu = with the graphics card, soft = without one, slow = phone-sized with the processor slowed 4 times"""
import pathlib, sys, tempfile
sys.path.insert(0, "tests")
from playwright.sync_api import sync_playwright

MODE = sys.argv[1]
PAGE = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else "index.html").resolve()
SRC = open("tests/bench.py", encoding="utf-8").read()
G = {"__name__": "b"}
exec(compile(SRC[SRC.index("HOOK ="):SRC.index("def magic_brush")].split("\ndef ")[0], "bench", "exec"), G)
GPU = ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11"]
VIEW = {"gpu": dict(viewport={"width": 1600, "height": 1000}), "soft": dict(viewport={"width": 1600, "height": 1000}),
        "slow": dict(viewport={"width": 390, "height": 844}, device_scale_factor=3)}[MODE]
html = PAGE.read_text(encoding="utf-8")
mark = "</script>\n</body>"
assert html.count(mark) == 1
tmp = pathlib.Path(tempfile.gettempdir()) / f"_monotile_{MODE}.html"
tmp.write_text(html.replace(mark, "window.__t={" + G["HOOK"] + "};window.noIdeaTip=1;\n" + mark), encoding="utf-8")

WATCH = """()=>{const w=window.__w={gaps:[],work:[],cur:0,on:false,last:0};
 const time=(o,k)=>{const g=o[k];if(!g)return;o[k]=function(...a){const s=performance.now();try{return g.apply(this,a);}finally{w.cur+=performance.now()-s;}};};
 for(const c of [cv,$('ac')])for(const k of ['onpointermove','onpointerdown','onwheel'])time(c,k);
 const raf=window.requestAnimationFrame.bind(window);
 window.requestAnimationFrame=f=>raf(t=>{const s=performance.now();try{f(t);}finally{w.cur+=performance.now()-s;}});
 const tick=t=>{if(w.on){if(w.last)w.gaps.push(t-w.last);w.work.push(w.cur);w.last=t;}w.cur=0;raf(tick);};raf(tick);}"""
READ = """()=>{const w=__w;w.on=false;const q=(a,p)=>{const b=a.slice().sort((x,y)=>x-y);return b.length?+b[Math.min(b.length-1,Math.floor(p*b.length))].toFixed(1):0;};
 return {work50:q(w.work,.5),work95:q(w.work,.95),gap50:q(w.gaps,.5),gap95:q(w.gaps,.95),max:q(w.gaps,1),late:w.gaps.filter(g=>g>25).length,n:w.gaps.length};}"""
out = []


def row(name, v):
    out.append([name, v])
    print(f"{name:46}", v if not isinstance(v, dict) else "work {work50:>5}/{work95:>5}  gap {gap50:>5}/{gap95:>5} max {max:>6} late {late}/{n}".format(**v), flush=True)


with sync_playwright() as p:
    b = p.chromium.launch(args=GPU if MODE != "soft" else [])
    cx = b.new_context(**VIEW, accept_downloads=True)
    page = cx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    cdp = cx.new_cdp_session(page)
    if MODE == "slow":
        cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
    page.add_init_script("localStorage.setItem('monotile-hello','1')")
    NAV = "(()=>{const n=performance.getEntriesByType('navigation')[0],p=performance.getEntriesByType('paint').map(e=>Math.round(e.startTime));return [Math.round(n.domInteractive),Math.round(n.loadEventEnd),p]})()"

    def starts(label):
        got = []
        for _ in range(5):
            page.reload()
            page.wait_for_timeout(700 if MODE != "slow" else 1800)
            got.append(page.evaluate(NAV))
        got.sort(key=lambda g: g[1])
        row("start-up " + label + " [ready, loaded, first paints] ms", got[2])

    page.goto(tmp.as_uri())
    page.wait_for_timeout(800)
    starts("empty")
    page.evaluate(G["BUSY"])
    page.evaluate(WATCH)
    W, H = VIEW["viewport"]["width"], VIEW["viewport"]["height"]
    cx0, cy0 = W // 2, int(H * 0.42)

    def drag(name, press=True, wheel=False, n=90, dx=1.6):
        page.wait_for_timeout(500)
        page.mouse.move(cx0 - 60, cy0)
        page.wait_for_timeout(60)
        page.evaluate("()=>{const w=__w;w.gaps=[];w.work=[];w.cur=0;w.last=0;w.on=true;}")
        if press:
            page.mouse.down()
        import math
        for i in range(n):
            if wheel:
                page.mouse.wheel(0, -40 if (i // 15) % 2 else 40)
            else:
                page.mouse.move(cx0 - 60 + i * dx, cy0 + 30 * math.sin(i / 9))
            page.wait_for_timeout(12)
        r = page.evaluate(READ)
        if press:
            page.evaluate("()=>{__w.rel=performance.now();}")
            page.mouse.up()
            rel = page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(+(performance.now()-__w.rel).toFixed(0)))))")
            r["max"] = max(r["max"], 0)
            row(name, r)
            row(name + " | let go, ms till drawn", rel)
        else:
            row(name, r)

    def setup(sym, n, busy=0):
        page.evaluate("""([N,sym,b])=>{setTool('push');$('sym').value=sym;$('detail').value=N;__t.fresh(N,sym,1);__t.setSlider('zoom',32);__t.setSlider('rot',0);
          past=[];if(b)__busy(N,b);__t.cache=null;__t.refresh();draw();}""", [n, sym, busy])
        page.wait_for_timeout(400)

    ONE = lambda name, js: row(name, page.evaluate("async()=>{const t_=performance.now();{" + js + "}const s_=performance.now()-t_;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return [+s_.toFixed(1),+(performance.now()-t_).toFixed(1)]}"))

    for sym, n in [("p1", 64), ("p6", 72), ("p6m", 72), ("p4g", 64)]:
        for busy in (0, 1, 3) if sym in ("p1", "p6") else (1,):
            tag = f"{sym} {'plain' if not busy else f'busy {busy} layer'}"
            setup(sym, n, busy)
            if busy < 2:
                page.evaluate("setTool('push')"); drag(tag + " point (push)", press=False)
            if sym != "p6m":
                page.evaluate("setTool('push')"); drag(tag + " push"); page.evaluate("undo()")
            if busy == 1 and sym == "p6":
                page.evaluate("setTool('add')"); drag(tag + " grow"); page.evaluate("undo()")
                page.evaluate("setTool('curve')"); page.wait_for_timeout(300); drag(tag + " point (curves)", press=False)
            page.evaluate("setTool('pan')"); drag(tag + " pan")
            drag(tag + " wheel zoom", press=False, wheel=True)
            page.evaluate("()=>{__t.setSlider('zoom',32);panX=panY=0;draw()}")
            page.wait_for_timeout(500)
            if busy:
                page.evaluate("()=>{setTool('paint');setPaintTool('pencil');__t.setSlider('pen',1.5)}"); drag(tag + " point (brush)", press=False); drag(tag + " brush")
                page.evaluate("__t.setSlider('pen',6)"); drag(tag + " brush, biggest")
                page.evaluate("()=>{__t.setSlider('pen',3);setFx('neon')}"); drag(tag + " brush, neon"); page.evaluate("()=>{setFx('flat');__t.setSlider('pen',1.5)}")
            if busy == 1:
                page.evaluate("()=>{const g=[...new Set(S.art.map(r=>r.g))].slice(0,50),M=screen(),o=ownerAt(...toGrid(%d,%d));setPaintTool('select');const items=g.map(g=>({g,h:comp(o.t,S.art.find(r=>r.g===g).T)}));sel={items,...selBox(items,M),art:S.art};draw();}" % (cx0 - 60, cy0))
                drag(tag + " drag 50 selected strokes")
                page.evaluate("()=>{setPaintTool('pencil');undo();}")
                ONE(tag + " undo [script, till drawn]", "undo()")
                ONE(tag + " smooth step", "__t.soften()")
                ONE(tag + " smooth step 2", "__t.soften()")
                ONE(tag + " autosave text", "const s=JSON.stringify(project());localStorage.setItem('x',s);localStorage.removeItem('x')")
                ONE(tag + " My designs entry (picture and text)", "galleryEntry(null,'')")
                ONE(tag + " change signature", "gallerySig()")
                ONE(tag + " change Detail", "$('detail').value=%d;$('detail').onchange()" % (32 if n == 64 else 36))
                ONE(tag + " and back", "$('detail').value=%d;$('detail').onchange()" % n)
                ONE(tag + " change theme", "$('theme').value=Object.keys(THEMES)[3];$('theme').onchange()")
                ONE(tag + " open export window", "openExport()")
                page.wait_for_timeout(500)
                page.evaluate("()=>{$('xwin').close()}")
                ONE(tag + " 4K picture", "const c=printCanvas(3840,2160,false,true);c.getContext('2d').getImageData(0,0,1,1);c.width=0")
                ONE(tag + " A4 300 dpi", "const c=printCanvas(2480,3508,false,true);c.getContext('2d').getImageData(0,0,1,1);c.width=0")
                ONE(tag + " SVG tile", "svgText()")
                if sym == "p6":
                    page.evaluate("autosave()")
                    page.wait_for_timeout(3500)
                    starts("busy p6 painting")
                    page.evaluate(G["BUSY"]); page.evaluate(WATCH)
                    row("memory busy p6 [heap MB]", page.evaluate("Math.round(performance.memory.usedJSHeapSize/1e6)"))
    setup("p1", 64, 1)
    for name, sel, close in [("repeat library", "repeat", 1), ("menu", "menu", 1), ("effect", "fx", 1), ("layers", "layers", 1)]:
        ONE(f"open {name}", f"popOpen('{sel}',true)")
        ONE(f"open {name} again", f"popOpen('{sel}',false);popOpen('{sel}',true)")
        page.evaluate("popsClose()")
    ONE("open brush library", "galOpen(true)")
    ONE("open brush library again", "galOpen(false);galOpen(true)")
    page.evaluate("popsClose()")
    ONE("open Find anything", "document.querySelector('#findBtn').click()")
    page.keyboard.press("Escape")
    for rep in ("p6", "pair:circles", "p6m", "aper:spectre", "aper:hat", "aper:penrose", "aper:ab", "p1"):
        ONE(f"pick {rep}", f"pickRepeat('{rep}')")
        page.wait_for_timeout(200)
    for kind in ("spectre", "penrose", "bee"):
        page.evaluate(f"pickRepeat('aper:{kind}')")
        for z in (26, 6):
            page.evaluate("z=>{document.querySelector('[data-atool=push]').click();setSlider('azoom',z);$('azoom').dispatchEvent(new Event('input'));}", z)
            page.evaluate("document.querySelector('[data-atool=move]').click()")
            drag(f"{kind} zoom {z} pan")
            page.evaluate("document.querySelector('[data-atool=push]').click()")
            drag(f"{kind} zoom {z} point (push)", press=False)
            page.evaluate("()=>{document.querySelector('[data-atool=doodle]').click();setPaintTool('pencil')}")
            drag(f"{kind} zoom {z} brush"); page.evaluate("$('undo').click()")
    row("page errors", errs[:5])
    b.close()
tmp.unlink()
