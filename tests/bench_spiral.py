"""Phases 18a and 18b: frame times of real drags on the flat view and on the Spiral view, and what the parts of a spiral frame cost.
Run from the repo root:  python tests/bench_spiral.py gpu|soft [out.json]
gpu = with the graphics card, soft = without one (the browser's software WebGL). 1600 x 1000, as bench_real.py. Select (a picked stroke moved) is 18b's addition. Same watcher as there:
work = time spent in the page's own handlers and frames, gap = time between drawn frames (the number that counts). Target: gap p95 under 16 ms."""
import json, math, pathlib, sys
from playwright.sync_api import sync_playwright

MODE = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else None
ONLY = sys.argv[3].split(",") if len(sys.argv) > 3 else None   # (phase 18c) design names to time, e.g. Fish
ROOT = pathlib.Path(__file__).resolve().parent.parent
GPU = ["--enable-gpu", "--ignore-gpu-blocklist", "--use-angle=d3d11"]
WATCH = """()=>{const w=window.__w={gaps:[],work:[],cur:0,on:false,last:0};
 const time=(o,k)=>{const g=o[k];if(!g)return;o[k]=function(...a){const s=performance.now();try{return g.apply(this,a);}finally{w.cur+=performance.now()-s;}};};
 for(const c of [cv,$('ac')])for(const k of ['onpointermove','onpointerdown'])time(c,k);
 const raf=window.requestAnimationFrame.bind(window);
 window.requestAnimationFrame=f=>raf(t=>{const s=performance.now();try{f(t);}finally{w.cur+=performance.now()-s;}});
 const tick=t=>{if(w.on){if(w.last)w.gaps.push(t-w.last);w.work.push(w.cur);w.last=t;}w.cur=0;raf(tick);};raf(tick);}"""
READ = """()=>{const w=__w;w.on=false;const q=(a,p)=>{const b=a.slice().sort((x,y)=>x-y);return b.length?+b[Math.min(b.length-1,Math.floor(p*b.length))].toFixed(1):0;};
 return {work50:q(w.work,.5),work95:q(w.work,.95),gap50:q(w.gaps,.5),gap95:q(w.gaps,.95),n:w.gaps.length};}"""
DESIGNS = {"Fish": "useStarter([...STARTERS,...HOLIDAYS].find(s=>s.name==='Fish'))",
           "Neon": "useStarter([...STARTERS,...HOLIDAYS].find(s=>s.name==='Neon'))",
           "empty p1": "(()=>{fresh(64,'p1',1);cache=null;refresh();})()"}
# the pieces of one spiral frame, each timed alone (the graphics work is waited for with finish())
PARTS = """()=>{const W=cv.clientWidth,H=cv.clientHeight,dpr=devicePixelRatio||1,out={},t=()=>performance.now(),px=new Uint8Array(4);
 const med=f=>{const a=[];for(let i=0;i<9;i++){const s=t();f();a.push(t()-s);}a.sort((x,y)=>x-y);return +a[4].toFixed(1);};
 spiralSet(false);hover=null;out.flatFrame=med(()=>{sceneCv=null;sceneKey=null;draw();ctx.getImageData(0,0,1,1);});
 spiralSet(true);draw();const g=spiralGL(),P=spPar(),gl=g.gl;
 // each piece is timed with a one-pixel read afterwards, so the work is really finished (the graphics card and the canvas queue their work)
 out.atlas=med(()=>{if(spAtlas)spAtlas.key=[];const at=spiralAtlas(P,dpr);at.cv.getContext('2d').getImageData(0,0,1,1);});out.atlasPx=spAtlas.w+'x'+spAtlas.h;
 const at=spAtlas,sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 g.upKey=null;spiralScene(W,H,dpr);sync();
 const draw1=med(()=>{gl.drawArrays(gl.TRIANGLES,0,3);sync();});out.shader=draw1;
 out.upload=Math.max(0,+(med(()=>{gl.bindTexture(gl.TEXTURE_2D,g.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,at.cv);gl.generateMipmap(gl.TEXTURE_2D);gl.drawArrays(gl.TRIANGLES,0,3);sync();})-draw1).toFixed(1));
 out.copyToCanvas=med(()=>{ctx.globalCompositeOperation='copy';ctx.drawImage(g.c,0,0);ctx.globalCompositeOperation='source-over';ctx.getImageData(0,0,1,1);});
 out.sceneReused=med(()=>{spiralScene(W,H,dpr);sync();ctx.getImageData(0,0,1,1);});
 out.sceneRebuilt=med(()=>{spAtlas.key=[];sceneCv=null;sceneKey=null;draw();ctx.getImageData(0,0,1,1);});
 spiralSet(false);return out;}"""


def main():
    res = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=GPU if MODE == "gpu" else [])
        page = b.new_page(viewport={"width": 1600, "height": 1000})
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.add_init_script("localStorage.setItem('monotile-hello','1');window.noIdeaTip=1;window.keepPanel=false")
        page.goto((ROOT / "index.html").as_uri())
        page.wait_for_timeout(800)
        page.evaluate(WATCH)
        page.evaluate("()=>{$('fadeUi').checked=false}")
        cx, cy = 800, 500

        def drag(press, n=90, r=260, wait=12):
            page.wait_for_timeout(400)
            page.mouse.move(cx + r, cy)
            page.wait_for_timeout(80)
            page.evaluate("()=>{const w=__w;w.gaps=[];w.work=[];w.cur=0;w.last=0;w.on=true;}")
            if press:
                page.mouse.down()
            for i in range(n):
                a = i / 14
                page.mouse.move(cx + r * math.cos(a) * (1 - i / 260), cy + r * 0.8 * math.sin(a) * (1 - i / 260))
                page.wait_for_timeout(wait)
            v = page.evaluate(READ)
            if press:
                page.mouse.up()
            return v

        def select_drag(n=90, r=170, wait=12):
            """phase 18b: a picked stroke moved with the real mouse (Select), the box and the picture following the pointer"""
            page.evaluate("()=>{setTool('paint');setPaintTool('pencil');setSlider('pen',3);}")
            page.mouse.move(cx - 60, cy); page.mouse.down(); page.mouse.move(cx, cy + 6, steps=4); page.mouse.move(cx + 60, cy, steps=4); page.mouse.up()
            page.evaluate("()=>{setTool('paint');setPaintTool('select');}")
            page.mouse.click(cx, cy + 3)
            page.wait_for_timeout(300)
            picked = page.evaluate("!!(selNow()&&selNow().items.length)")
            page.mouse.move(cx, cy + 3)
            page.evaluate("()=>{const w=__w;w.gaps=[];w.work=[];w.cur=0;w.last=0;w.on=true;}")
            page.mouse.down()
            for i in range(n):
                a = i / 14
                page.mouse.move(cx + r * math.sin(a) * (1 - i / 200), cy + 3 + r * 0.6 * (1 - math.cos(a)))
                page.wait_for_timeout(wait)
            v = page.evaluate(READ)
            page.mouse.up()
            page.evaluate("()=>{sel=null;undo();undo();}")
            v["picked"] = picked
            return v

        print(f"mode {MODE}, 1600 x 1000, WebGL: " + str(page.evaluate("()=>{const g=document.createElement('canvas').getContext('webgl2');if(!g)return 'none';const e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)}")), flush=True)
        for name, setup in DESIGNS.items():
            if ONLY and name not in ONLY:
                continue
            for view in ("flat", "spiral", "ball", "disc"):
                page.evaluate(f"()=>{{{setup};setSlider('zoom',32);setSlider('rot',0);panX=panY=0;spiralSet(false);setTool('push');draw();}}")
                if view != "flat":
                    page.evaluate(f"()=>{{spKind('{view if view in ('ball', 'disc') else 'one'}');spiralSet(true);}}")
                page.wait_for_timeout(600)
                for what in ("hover", "push", "brush"):
                    if what == "brush":
                        page.evaluate("()=>{setTool('paint');setPaintTool('pencil');setSlider('pen',1.5)}")
                    else:
                        page.evaluate("()=>setTool('push')")
                    v = drag(what != "hover")
                    if what != "hover":
                        page.evaluate("undo()")
                    res[f"{name} | {view} | {what}"] = v
                    print(f"{name:9} {view:7} {what:6} work {v['work50']:>5}/{v['work95']:>5}  gap {v['gap50']:>5}/{v['gap95']:>5}  frames {v['n']}", flush=True)
                v = select_drag()
                res[f"{name} | {view} | select"] = v
                print(f"{name:9} {view:7} select work {v['work50']:>5}/{v['work95']:>5}  gap {v['gap50']:>5}/{v['gap95']:>5}  frames {v['n']}  (picked: {v['picked']})", flush=True)
                page.evaluate("()=>{setTool('push');spiralSet(false)}")
            page.evaluate(f"()=>{{{setup};setSlider('zoom',32);}}")
            page.wait_for_timeout(300)
            parts = page.evaluate(PARTS)
            res[f"{name} | parts ms"] = parts
            print(f"{name:9} one spiral frame, ms: {parts}", flush=True)
            page.evaluate("()=>spKind('ball')")
            parts = page.evaluate(PARTS)
            res[f"{name} | ball parts ms"] = parts
            print(f"{name:9} one ball frame, ms: {parts}", flush=True)
            page.evaluate("()=>spKind('disc')")
            parts = page.evaluate(PARTS)
            res[f"{name} | disc parts ms"] = parts
            print(f"{name:9} one disc frame, ms: {parts}", flush=True)
            page.evaluate("()=>spKind('one')")
        res["errors"] = errs[:5]
        print("errors", errs[:5])
        b.close()
    if OUT:
        pathlib.Path(OUT).write_text(json.dumps(res, indent=1), encoding="utf-8")


main()
