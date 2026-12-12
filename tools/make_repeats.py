"""Make the small pictures of the Repeat library (R1 batch 4) in src/js/28b-repeat-pictures.js.
Run from the repo root:  python tools/make_repeats.py   then  python build.py
The app draws each kind of repeat itself: a gently shaped tile with a little flag painted on it, so turns and mirrors
show. Also one picture per starting pair and per never-repeating tiling. --sheet FILE saves them all on one picture."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "js" / "28b-repeat-pictures.js"
SIZE = 96

REPEAT = """([sym,size])=>{
  const N=gridOf(sym).sizes[1];$('sym').value=sym;fresh(N,sym,1);setSlider('angle',GRID.angle||90);syncAngle();
  for(const id of ['rot','smooth'])setSlider(id,id==='smooth'?14:0);setSlider('strength',1);$('lines').checked=true;
  let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,keep=Math.random;Math.random=rnd;
  if(!isLocked())for(let i=0;i<3;i++){const was=copy(S);if(!mutate(4))load(was);}
  Math.random=keep;cache=null;
  // the flag: in the middle of the tile, a third of its width
  const cs=tilePixels(0).map(p=>GRID.centre(...p)),B=basis(0),X=cs.map(c=>[B.a*c[0]+B.c*c[1],B.b*c[0]+B.d*c[1]]);
  const inner=G.inner?6:0,x0=Math.min(...X.map(p=>p[0])),x1=Math.max(...X.map(p=>p[0])),y0=Math.min(...X.map(p=>p[1])),y1=Math.max(...X.map(p=>p[1]));
  let mx=X.reduce((a,p)=>a+p[0],0)/X.length,my=X.reduce((a,p)=>a+p[1],0)/X.length;
  let k=Math.min(x1-x0,y1-y0)/(inner?46:30);
  if(inner){const im=innerMaps();mx=mx+(x1-x0)*(sym==='p4m'?0.11:0.08);my=my-(y1-y0)*0.24;}
  const det=B.a*B.d-B.b*B.c,flag=[-6,-8,4,-8,0,-3,5,-3,-4,8,-2,0,-6,0],p=[];
  for(let i=0;i<flag.length;i+=2){const x=mx+flag[i]*k,y=my+flag[i+1]*k;p.push((B.d*x-B.c*y)/det,(-B.b*x+B.a*y)/det);}
  const g={k:'fill',loops:[p],c:'#15161c'};S.art=recordsFor(g);
  const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');
  const M0=screen(),s=size/(2.25*Math.sqrt(G.W*G.H/G.ops.length*4*Math.abs(det)))*({p4m:1.5,p3m1:1.7,p6m:2.4,p31m:0.95,p6:1.1,cmm:1.5,p4g:1.6}[sym]||1.35);
  const M={a:B.a*s,b:B.b*s,c:B.c*s,d:B.d*s,s};const t=[mx,my];M.e=size/2-mx*s;M.f=size/2-my*s;
  render(x,M,size,size,1,{lines:true,fresh:true});
  return c.toDataURL('image/webp',0.62);}"""
PAIR = """([name,size])=>{
  $('sym').value='p1';fresh(32,'p1',2);setSlider('angle',90);setSlider('smooth',0);syncAngle();$('family').value=name;pickFamily();cache=null;
  const c=document.createElement('canvas');c.width=c.height=size;const M0=screen(),k=(size/2.4)/(S.N*M0.s),M={a:M0.a*k,b:M0.b*k,c:M0.c*k,d:M0.d*k,s:M0.s*k},mid=S.N/2;
  M.e=size/2-(M.a+M.c)*mid;M.f=size/2-(M.b+M.d)*mid;render(c.getContext('2d'),M,size,size,1,{lines:true});
  return c.toDataURL('image/webp',0.62);}"""
APER = """async([kind,size])=>{
  if(!aperOn())$('amode').click();$('akind').value=kind;$('akind').onchange();$('view').click();setSlider('azoom',12);$('azoom').dispatchEvent(new Event('input'));
  await new Promise(r=>setTimeout(r,250));
  const a=$('ac'),c=document.createElement('canvas');c.width=c.height=size;const s=size*1.5;
  c.getContext('2d').drawImage(a,(a.width-s)/2,(a.height-s)/2,s,s,0,0,size,size);return c.toDataURL('image/webp',0.62);}"""

with sync_playwright() as p:
    page = p.chromium.launch().new_page(viewport={"width": 1100, "height": 850})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((ROOT / "index.html").as_uri())
    page.wait_for_timeout(500)
    pics = {}
    for sym in page.evaluate("GRIDS.flatMap(g=>Object.keys(g.groups))"):
        pics[sym] = page.evaluate(REPEAT, [sym, SIZE])
    for name in page.evaluate("[...$('family').options].map(o=>o.value).filter(Boolean)"):
        pics["pair:" + name] = page.evaluate(PAIR, [name, SIZE])
    for kind in page.evaluate("[...$('akind').options].map(o=>o.value)"):
        pics["aper:" + kind] = page.evaluate(APER, [kind, SIZE])
    if errors:
        sys.exit(str(errors))
    if "--sheet" in sys.argv:
        page = page.context.browser.new_page()
        page.set_content("<body style='font:12px sans-serif;display:flex;flex-wrap:wrap;gap:8px;width:1000px'>" + "".join(
            f"<div>{k}<br><img src='{v}'></div>" for k, v in pics.items()))
        page.screenshot(path=sys.argv[sys.argv.index("--sheet") + 1], full_page=True)
OUT.write_text("// ---------- pictures of the Repeat library (made by tools/make_repeats.py; do not edit by hand) ----------\n"
               "const REPEAT_PICS=" + json.dumps(pics, separators=(",", ":")).replace('","', '",\n"') + ";\n", encoding="utf-8")
print(f"{len(pics)} pictures, {OUT.stat().st_size / 1000:.0f} KB")
