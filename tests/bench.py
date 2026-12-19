"""Speed check in milliseconds. Run before and after a change:  python tests/bench.py
Numbers depend on the computer, so only compare runs made on the same one."""
from common import page_with_hooks

HOOK = ("get S(){return S},set cache(v){cache=v},push,pushPaint,tidy,copy,fresh,roundest,soften,refresh,draw,"
        "project,screen,pushRadius,setSlider,paintDown,paintMove,paintUp,setPaintTool,setInk,set drag(v){drag=v}")

# A busy painting for the paint update (PAINT_BRIEF.md): 200 strokes from a fixed random sequence, each a short
# wandering line of 6-20 points in the tile's own grid units, in one of 8 colours and a random pen size. They were
# first painted through the old pencil (paintShape, P0 baseline); since P1a through the pencil's own steps (paintDown,
# paintMove, paintUp), without Undo and the rest of letting go. Only paint() below changes, so the same strokes are timed.
BUSY = """window.__busy=(N,L=1)=>{
 const T=__t,$=id=>document.getElementById(id),cols=['#15161c','#fffaf0','#7b1e3a','#12466b','#f9c74f','#ff2e92','#22e6ff','#1f3a2b'];
 let t=12345;const r=()=>{t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x^=x+Math.imul(x^x>>>7,61|x);return((x^x>>>14)>>>0)/4294967296;};
 const strokes=[];
 for(let i=0;i<200;i++){let x=r()*N,y=r()*N,a=r()*7;const pts=[[x,y]];
  for(let k=6+Math.floor(r()*15);k>0;k--){a+=(r()-0.5)*1.2;x+=Math.cos(a)*N/24;y+=Math.sin(a)*N/24;pts.push([x,y]);}
  strokes.push({c:cols[i%8],w:0.5+r()*2.5,pts});}
 const paint=s=>{T.setSlider('pen',s.w);T.setInk(s.c);
  const d={kind:'draw',from:s.pts[0],last:s.pts[0],start:T.copy(T.S),M:T.screen(),owned:new Set()};T.drag=d;
  T.paintDown(s.pts[0]);for(let k=1;k<s.pts.length;k++)T.paintMove(s.pts[k]);T.paintUp(d);};
 const pen=$('pen').value;T.setPaintTool('pencil');
 // P5: L layers (the second Multiply, the third at 70%), the strokes dealt out over them in turn
 const ids=[1];for(let i=1;i<L;i++){ids.push(layerAdd().id);if(i===1)layerChange(ids[i],{blend:'multiply'});else layerChange(ids[i],{op:0.7});}
 const t0=performance.now();strokes.forEach((s,i)=>{curLayer=ids[i%L];paint(s);});const ms=performance.now()-t0;
 T.drag=null;T.setSlider('pen',+pen);T.cache=null;T.refresh();return ms;};"""

# I8 step 3: opening the object list on the busy painting until its visible pictures are drawn (the rows are made at once, the
# pictures as they come into view), and picking a row
OBJECTS = """async([N,sym])=>{
const R={},T=__t,$=id=>document.getElementById(id),tag='busy '+N+' '+sym+' ';
$('detail').value=N;$('sym').value=sym;T.fresh(N,sym,1);T.setSlider('zoom',32);T.setSlider('rot',0);T.refresh();T.draw();window.__busy(N);
if(typeof objThumb!=='function')return R;
setTool('paint');popOpen('objects',false);objThumbs=new WeakMap();
const t=performance.now();popOpen('objects',true);const made=performance.now()-t;
await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await new Promise(r=>setTimeout(r,0));
R[tag+'object list opens (rows made)']=+made.toFixed(1);R[tag+'object list opens (first pictures drawn)']=+(performance.now()-t).toFixed(1);
const t2=performance.now();objPick([objectsOf(S.art,1).at(-3)],false);R[tag+'object list pick a row']=+(performance.now()-t2).toFixed(1);
popOpen('objects',false);return R;}"""

MAIN = """()=>{
const R={},T=__t,$=id=>document.getElementById(id),
 time=(name,fn,n=5)=>{const t=performance.now();for(let i=0;i<n;i++)fn(i);R[name]=+((performance.now()-t)/n).toFixed(1);};
for(const [N,sym] of [[32,'p1'],[32,'pgg'],[64,'p1'],[64,'pgg'],[64,'pm'],[64,'cm'],[64,'pmg'],[64,'cmm'],[64,'p4g'],[64,'pmm'],[36,'p3'],[72,'p3'],[72,'tp1'],[72,'tp2'],[72,'tpg'],[72,'tpgg'],[72,'tpgg2'],[72,'p6'],[72,'p31m'],[72,'p3m1']]){
  const tag=N+' '+sym+' ';
  $('detail').value=N;$('sym').value=sym;T.fresh(N,sym,1);T.refresh();T.draw();
  const M=T.screen(),R0=T.pushRadius(M),start=T.copy(T.S),from=[N*0.9,N*0.4];
  time(tag+'push move',i=>{T.push(from,[from[0]+3+i,from[1]+2],start,R0,M);T.cache=null;T.draw();},8);
  const a=new Uint8Array(768*768);for(let i=0;i<a.length;i++)a[i]=(i>>9)%3;a.stamp=999;T.S.paint=[a,null];T.cache=null;
  time(tag+'painted push move',i=>{T.push(from,[from[0]+3+i,from[1]+2],start,R0,M);T.draw();},4);
  const st=T.copy(start);st.paint=[a,null];const f=T.push(from,[from[0]+4,from[1]+2],st,R0,M);
  time(tag+'painted push release',()=>T.pushPaint(st,f),3);
  time(tag+'autosave painted',()=>JSON.stringify(T.project()),3);
  time(tag+'smooth step',()=>T.soften(),2);
}
return R;}"""

# The busy painting at the finest detail: how long the 200 strokes take to paint, one frame drawing it, and the
# autosave (time and size; size decides whether a painting fits a share link). Layers do not exist yet.
BUSY_MAIN = """()=>{
const R={},T=__t,$=id=>document.getElementById(id);
for(const [N,sym] of [[64,'p1'],[72,'p6'],[72,'p6m']]){
  const tag='busy '+N+' '+sym+' ';
  $('detail').value=N;$('sym').value=sym;T.fresh(N,sym,1);T.setSlider('zoom',32);T.setSlider('rot',0);T.refresh();T.draw();
  R[tag+'paint 200 strokes']=+window.__busy(N).toFixed(1);
  let t=performance.now();for(let i=0;i<5;i++){T.cache=null;T.draw();}R[tag+'draw frame']=+((performance.now()-t)/5).toFixed(1);
  t=performance.now();const s=JSON.stringify(T.project());R[tag+'autosave']=+(performance.now()-t).toFixed(1);
  R[tag+'autosave KB']=Math.round(s.length/1024);
  // I8 step 3: the object list on the 200 strokes: opening it (the thumbnails drawn for the first time), then again (kept)
  if(typeof objThumb==='function'){setTool('paint');popOpen('objects',false);objThumbs=new WeakMap();
    t=performance.now();popOpen('objects',true);R[tag+'open object list (200 strokes)']=+(performance.now()-t).toFixed(1);

    t=performance.now();objSig=null;objBuildList(true);R[tag+'object list again (thumbnails kept)']=+(performance.now()-t).toFixed(1);
    t=performance.now();for(let i=0;i<20;i++)objMark();R[tag+'object list marks picked (each)']=+((performance.now()-t)/20).toFixed(2);
    popOpen('objects',false);}
  // P6: the colour under the pointer, as the Pick tool's preview works it out on every move (worst of 40 spots)
  {let w=0;for(let i=0;i<40;i++){const q=[N*(0.1+0.02*i),N*(0.9-0.02*i)];t=performance.now();pickAt(q);w=Math.max(w,performance.now()-t);}R[tag+'pick (worst)']=+w.toFixed(2);}
  // P11: Follow the thread: the first tap (finds which strokes touch), later taps (worst of 10), one frame of the glow
  {setTool('paint');setPaintTool('thread');const gs=[...new Set(T.S.art.map(r=>r.g))],at=i=>{const g=gs[i%gs.length],j=(g.p.length>>2)*2;return [g.p[j],g.p[j+1]];};
   threadCache=null;t=performance.now();threadAt(at(0));R[tag+'thread first tap']=+(performance.now()-t).toFixed(1);
   let w=0;for(let i=1;i<=10;i++){t=performance.now();threadAt(at(i*17));w=Math.max(w,performance.now()-t);}R[tag+'thread later tap (worst)']=+w.toFixed(1);
   if(thread){thread.view=null;thread.stat=null;t=performance.now();threadView(true);threadPaint(thread.t0);$('threadCv').getContext('2d').getImageData(0,0,1,1);
     R[tag+'thread lit picture']=+(performance.now()-t).toFixed(1);
     t=performance.now();for(let i=1;i<=5;i++)threadPaint(thread.t0+500*i);$('threadCv').getContext('2d').getImageData(0,0,1,1);
     R[tag+'thread glow frame']=+((performance.now()-t)/5).toFixed(1);}
   threadOff();setPaintTool('pencil');}
  // P1b: moving the 200 strokes with a push (on letting go) and with a smoothing step (the whole step)
  const M=T.screen(),R0=T.pushRadius(M),start=T.copy(T.S),from=[N*0.5,N*0.45],f=T.push(from,[from[0]+4,from[1]+2],start,R0,M);
  t=performance.now();artPushed(start.art,f);R[tag+'strokes follow push']=+(performance.now()-t).toFixed(1);
  t=performance.now();T.soften();R[tag+'smooth step']=+(performance.now()-t).toFixed(1);
  // P1c: saving a 4K picture (strokes drawn fresh, copy by copy) and the SVG tile (strokes as shapes)
  t=performance.now();printCanvas(3840,2160,false,true).getContext('2d').getImageData(0,0,1,1);R[tag+'save 4K picture']=+(performance.now()-t).toFixed(1);
  t=performance.now();const sv=svgText();R[tag+'save SVG tile']=+(performance.now()-t).toFixed(1);R[tag+'SVG KB']=Math.round(sv.length/1024);
}
return R;}"""

# A very busy painting (1,000 long strokes of 40 points, Undo kept for each) on p1 and p6: a new stroke, Undo and Redo,
# letting go of a push (moving the strokes and drawing them again) and a smoothing step, each with the frame after it
# (a one-pixel read waits for the browser to finish drawing).
STRESS = """([N,sym])=>{
 const T=__t,$=id=>document.getElementById(id),cols=['#15161c','#fffaf0','#7b1e3a','#12466b','#f9c74f','#ff2e92','#22e6ff','#1f3a2b'];
 $('sym').value=sym;$('detail').value=N;T.fresh(N,sym,1);T.setSlider('zoom',32);T.setSlider('rot',0);past=[];
 let t=999;const r=()=>{t=t+0x6D2B79F5|0;let x=Math.imul(t^t>>>15,1|t);x^=x+Math.imul(x^x>>>7,61|x);return((x^x>>>14)>>>0)/4294967296;};
 const pen=$('pen').value;T.setPaintTool('pencil');
 const one=()=>{let x=r()*N,y=r()*N,a=r()*7;const pts=[[x,y]];
  for(let k=0;k<40;k++){a+=(r()-0.5)*0.8;x+=Math.cos(a)*N/60;y+=Math.sin(a)*N/60;pts.push([x,y]);}
  T.setSlider('pen',0.5+r()*3);T.setInk(cols[Math.floor(r()*8)]);
  const d={kind:'draw',from:pts[0],last:pts[0],start:T.copy(T.S),M:T.screen(),owned:new Set()};T.drag=d;
  T.paintDown(pts[0]);for(let k=1;k<pts.length;k++)T.paintMove(pts[k]);T.paintUp(d);remember(d.start);T.drag=null;};
 for(let i=0;i<1000;i++){one();if(i%5===4){T.cache=null;draw();}}
 T.cache=null;T.refresh();draw();
 const R={},tag='stress '+N+' '+sym+' ',time=(name,fn)=>{const t0=performance.now();fn();draw();ctx.getImageData(0,0,1,1);R[tag+name]=+(performance.now()-t0).toFixed(1);};
 time('new stroke',one);time('undo',undo);time('redo',redo);
 {let w=0;for(let i=0;i<40;i++){const q=[N*(0.1+0.02*i),N*(0.9-0.02*i)],t0=performance.now();pickAt(q);w=Math.max(w,performance.now()-t0);}R[tag+'pick (worst)']=+w.toFixed(2);}
 const M=T.screen(),R0=T.pushRadius(M),start=T.copy(T.S),from=[N*0.5,N*0.45],f=T.push(from,[from[0]+N*0.15,from[1]+N*0.08],start,R0,M);
 time('push release',()=>{S.art=artPushed(start.art,f);T.cache=null;});
 time('smooth step',()=>T.soften());
 T.setSlider('pen',+pen);return R;}"""

# P6.5: 50 gradient fills of 8 stops (straight, round repeated, sweep back and forth, mirrored and sharp, in turn): the
# first frame drawing them, saving a 4K picture and the SVG tile, and reshaping the last one 40 times as a handle drag does
# (each frame followed by a one-pixel read, so the browser's own drawing is counted).
GRADS = """([N,sym])=>{
 const T=__t,$=id=>document.getElementById(id),cols=['#2d1b69','#c2185b','#ff7043','#ffd54f','#06d6a0','#2e86de','#6a4c93','#ff5d8f'];
 $('sym').value=sym;$('detail').value=N;T.fresh(N,sym,1);T.setSlider('zoom',32);T.setSlider('rot',0);past=[];T.refresh();draw();
 let s=31;const r=()=>{s=s+0x6D2B79F5|0;let x=Math.imul(s^s>>>15,1|s);x^=x+Math.imul(x^x>>>7,61|x);return((x^x>>>14)>>>0)/4294967296;};
 const looks=[{},{gk:'r',rp:'r'},{gk:'s',rp:'b',rn:4},{gk:'m',sh:0.5}],recs=[];
 for(let i=0;i<50;i++){const x=r()*N*0.7,y=r()*N*0.7,w=N*(0.1+r()*0.2),st=cols.map((c,j)=>[+(j/7).toFixed(3),c]);
  recs.push({s:0,T:I,g:{k:'fill',loops:[[x,y,x+w,y,x+w,y+w,x,y+w]],c:st[0][1],st,ok:1,gr:[x,y,x+w,y+w*0.5],...looks[i%4]}});}
 const R={},tag='grad '+N+' '+sym+' ',read=()=>ctx.getImageData(0,0,1,1);
 let t=performance.now();S.art=recs;T.cache=null;draw();read();R[tag+'50 fills, first frame']=+(performance.now()-t).toFixed(1);
 t=performance.now();printCanvas(3840,2160,false,true).getContext('2d').getImageData(0,0,1,1);R[tag+'save 4K picture']=+(performance.now()-t).toFixed(1);
 t=performance.now();const sv=svgText();R[tag+'save SVG tile']=+(performance.now()-t).toFixed(1);R[tag+'SVG KB']=Math.round(sv.length/1024);
 const ts=[];
 for(let k=0;k<40;k++){const o=S.art[S.art.length-1],g=o.g,n={...g,gr:[g.gr[0],g.gr[1],g.gr[2]+N*0.004,g.gr[3]+N*0.002],live:true};
  t=performance.now();S.art=S.art.slice(0,-1).concat({s:o.s,T:o.T,g:n});draw();read();ts.push(performance.now()-t);}
 ts.sort((a,b)=>a-b);R[tag+'reshape frame p50']=+ts[20].toFixed(1);R[tag+'reshape frame p95']=+ts[37].toFixed(1);
 return R;}"""

# P7: on the busy painting (200 strokes), dragging a selection of 1 and of 50 strokes (40 frames each, script and the
# browser's drawing: a one-pixel read), and a lasso round the middle of the view.
SELECTB = """([N,sym])=>{
 const T=__t,$=id=>document.getElementById(id);
 $('sym').value=sym;$('detail').value=N;T.fresh(N,sym,1);T.setSlider('zoom',32);T.setSlider('rot',0);T.refresh();T.draw();window.__busy(N);
 T.cache=null;draw();
 const R={},tag='select '+N+' '+sym+' ',M=screen(),Ma=[M.a,M.b,M.c,M.d,M.e,M.f],o=ownerAt(...toGrid(cv.clientWidth*0.4,cv.clientHeight*0.45));
 const gs=[];for(const r of S.art)if(!gs.includes(r.g))gs.push(r.g);
 for(const n of [1,50]){
  const items=gs.slice(0,n).map(g=>({g,h:comp(o.t,S.art.find(r=>r.g===g).T)})),start=copy(S),b={items,...selBox(items,M)},ts=[],d={};
  for(let k=1;k<=40;k++){const t=performance.now();selApply(comp(invA(Ma),comp([1,0,0,1,k,k*0.5],Ma)),b,start,d);draw();ctx.getImageData(0,0,1,1);ts.push(performance.now()-t);}
  {const t=performance.now();drag={start,sel:d,M};selUp(drag);drag=null;draw();ctx.getImageData(0,0,1,1);R[tag+'drag '+n+' release']=+(performance.now()-t).toFixed(1);}
  ts.sort((a,b)=>a-b);R[tag+'drag '+n+' p50']=+ts[20].toFixed(1);R[tag+'drag '+n+' p95']=+ts[37].toFixed(1);load(start);T.cache=null;draw();}
 const W=cv.clientWidth,H=cv.clientHeight,pts=[[W*0.25,H*0.25],[W*0.6,H*0.25],[W*0.6,H*0.7],[W*0.25,H*0.7]];
 let t=performance.now();const got=selLasso(pts,M);R[tag+'lasso']=+(performance.now()-t).toFixed(1);R[tag+'lasso picks']=got.length;
 return R;}"""

APERIODIC = """async()=>{
const R={},$=id=>document.getElementById(id),wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
$('amode').click();await wait();
for(const kind of ['spectre','hat','penrose','kite','ab','bee']){
  let t=performance.now();$('akind').value=kind;$('akind').onchange();R[kind+' switch to']=+(performance.now()-t).toFixed(1);await wait();
  const ctx=$('ac').getContext('2d');
  for(const z of [26,6]){
    __t.setSlider('azoom',z);await wait();
    t=performance.now();for(let i=0;i<10;i++){$('azoom').dispatchEvent(new Event('input'));await new Promise(r=>requestAnimationFrame(r));ctx.getImageData(0,0,1,1);}
    R[kind+' frame zoom '+z]=+((performance.now()-t)/10).toFixed(1);
  }
  __t.setSlider('azoom',26);
}
// P13: spectre with 12 doodles drawn with the paint panel's brushes (Vine and Neon, soft, Metallic, see-through, an eraser):
// a frame zoomed in and right out (each tile shape's doodles come from one picture), and opening it (pictures made again)
{$('akind').value='spectre';$('akind').onchange();await wait();
 const looks=[{mg:'vine',sd:7,fx:'n',fs:0.5},{sf:0.5},{fx:'m',fs:0.6},{op:0.5},{fx:'n',fs:0.8},{e:1}],strokes=[];
 for(let i=0;i<12;i++){const p=[];for(let j=0;j<60;j++)p.push([0.3+1.6*j/60,0.4+0.25*i/12+0.15*Math.sin(j/5+i)]);
   const L=looks[i%6];strokes.push({c:L.e?'#000000':['#3ee07a','#ff2e92','#d4a017','#2e86de'][i%4],w:0.12,p,on:'spectre',...L});}
 const w={app:'monotile',v:4,mode:'aperiodic',design:{...JSON.parse(JSON.stringify(aper.data)),strokes},meta:{}};
 let t=performance.now();openFile(JSON.stringify(w));$('azoom').dispatchEvent(new Event('input'));await new Promise(r=>requestAnimationFrame(r));
 const ctx=$('ac').getContext('2d');ctx.getImageData(0,0,1,1);R['spectre brushes open and first frame']=+(performance.now()-t).toFixed(1);
 for(const z of [26,6]){__t.setSlider('azoom',z);await wait();
   t=performance.now();for(let i=0;i<10;i++){$('azoom').dispatchEvent(new Event('input'));await new Promise(r=>requestAnimationFrame(r));ctx.getImageData(0,0,1,1);}
   R['spectre brushes frame zoom '+z]=+((performance.now()-t)/10).toFixed(1);}
 __t.setSlider('azoom',26);}
return R;}"""

# Frame times during a real 2-second mouse drag: the script work behind each drawn frame (the pointer
# handlers since the last frame, plus drawing). Under 16 ms keeps 60 frames a second. Printed as the middle (p50) and the 95th
# percentile (p95) frame, and how long letting go takes (tidying, moving paint).
FRAME_SETUP = """([N,sym,painted])=>{const $=id=>document.getElementById(id);
 $('sym').value=sym;$('detail').value=N;if(sym[0]==='x')__t.fresh(FIXED.pOf(sym),sym,FIXED.countOf(sym));else __t.fresh(N,sym,1);__t.setSlider('zoom',sym[0]==='x'?60:32);__t.setSlider('rot',0);
 if(painted==='busy'||painted==='busy3')window.__busy(N,painted==='busy3'?3:1);
 else if(painted===true){const a=new Uint8Array(768*768);for(let i=0;i<a.length;i++)a[i]=(i>>9)%3;a.stamp=1e6;__t.S.paint=[a,null];}
 __t.cache=null;__t.refresh();
 const f=window.__f||(window.__f={busy:[],cur:0,up:0,on:false});f.busy=[];f.cur=0;f.up=0;
 if(!window.__wrapped){window.__wrapped=1;
  const time=(obj,key,into)=>{const g=obj[key];obj[key]=function(...a){const s=performance.now();try{return g.apply(this,a);}finally{f[into]+=performance.now()-s;}};};
  time(cv,'onpointermove','cur');time(cv,'onpointerdown','cur');time(cv,'onpointerup','up');
  const d=draw;draw=function(){const s=performance.now();d();f.cur+=performance.now()-s;if(f.on)f.busy.push(f.cur);f.cur=0;};}
 f.on=true;}"""
FRAME_READ = """()=>{const f=window.__f;f.on=false;const b=f.busy.slice().sort((x,y)=>x-y),q=p=>b.length?+b[Math.min(b.length-1,Math.floor(p*b.length))].toFixed(1):0;
 return [q(0.5),q(0.95),b.length,+f.up.toFixed(1)];}"""


PH_CAT = r"""(w=480,h=360)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#8fd3c8');g.addColorStop(1,'#3a8fb7');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#e8a03a';x.beginPath();x.moveTo(110,150);x.lineTo(130,35);x.lineTo(215,95);x.closePath();x.fill();
  x.beginPath();x.moveTo(370,150);x.lineTo(345,25);x.lineTo(265,95);x.closePath();x.fill();
  x.fillStyle='#f4c9c0';x.beginPath();x.moveTo(135,125);x.lineTo(138,68);x.lineTo(188,100);x.closePath();x.fill();
  x.fillStyle='#f0ad4a';x.beginPath();x.ellipse(240,205,150,118,0,0,2*Math.PI);x.fill();
  x.strokeStyle='#b5651d';x.lineWidth=9;x.lineCap='round';
  for(const dx of [-22,0,22]){x.beginPath();x.moveTo(240+dx*1.2-20,100);x.lineTo(240+dx*1.2-14,135);x.stroke();}
  x.fillStyle='#fff';x.beginPath();x.ellipse(180,190,30,26,0,0,2*Math.PI);x.fill();x.beginPath();x.ellipse(305,192,30,14,0,0,2*Math.PI);x.fill();
  x.fillStyle='#1c6b3a';x.beginPath();x.ellipse(186,192,13,22,0,0,2*Math.PI);x.fill();x.beginPath();x.ellipse(312,193,12,12,0,0,2*Math.PI);x.fill();
  x.fillStyle='#000';x.beginPath();x.ellipse(186,192,5,15,0,0,2*Math.PI);x.fill();
  x.fillStyle='#d9576b';x.beginPath();x.moveTo(225,235);x.lineTo(255,235);x.lineTo(240,255);x.closePath();x.fill();
  x.strokeStyle='#5a2d0c';x.lineWidth=4;x.beginPath();x.moveTo(240,255);x.lineTo(240,272);x.stroke();
  x.beginPath();x.arc(218,272,22,0,0.9*Math.PI);x.stroke();x.beginPath();x.arc(262,272,22,0.1*Math.PI,Math.PI);x.stroke();
  x.lineWidth=3;x.strokeStyle='#fff';
  for(const [dy,dx] of [[-10,70],[8,80],[26,70]]){x.beginPath();x.moveTo(280,250);x.lineTo(280+dx*1.5,250+dy*1.4);x.stroke();}
  for(const [dy,dx] of [[-4,70],[18,70]]){x.beginPath();x.moveTo(200,250);x.lineTo(200-dx*1.5,250+dy*1.4);x.stroke();}
  x.fillStyle='#c62f4b';x.beginPath();x.moveTo(300,330);x.lineTo(345,305);x.lineTo(345,355);x.closePath();x.fill();x.beginPath();x.moveTo(300,330);x.lineTo(255,305);x.lineTo(255,355);x.closePath();x.fill();
  x.fillStyle='#000';x.fillRect(64,0,64,64);x.fillStyle='#ffe14d';x.fillRect(64,0,54,54);
  return c;}"""
# phase 12: three photos (a cat face of 480 x 360 and two a little bigger, brought in as a person's files are: drawn again, shrunk
# to 1024 on the long side, kept as WebP) in the tile in the middle of the view; the drag rows then time push or paint over them
PHOTO_SETUP = """async()=>{const cat=(@CAT@);const f=window.__f;
 for(const [w,h] of [[480,360],[500,375],[520,390]]){const c=cat(w,h),b=await new Promise(r=>c.toBlob(r,'image/png'));
  const {url,bmp}=await photoPrepare(new File([b],'cat.png',{type:'image/png'}));photoPlace(picPut(url,bmp));await new Promise(r=>setTimeout(r,60));}
 sel=null;setTool('push');cache=null;draw();f.busy=[];f.cur=0;f.up=0;}""".replace("@CAT@", PH_CAT.strip())


def to_paint(page):
    """the Paint button: on a computer it is hidden (R1: the paint tools sit in the strip), so it is clicked from script"""
    if page.is_visible('[data-tool="paint"]'):
        page.click('[data-tool="paint"]')
    else:
        page.evaluate("document.querySelector('#strip [data-tool=paint]').click()")


def to_sculpt(page):
    """the Sculpt button (phones); on a computer Push, Grow, Carve and Curves are on the strip and this is clicked from script"""
    if page.is_visible("#sculptBtn"):
        page.click("#sculptBtn")
    else:
        page.evaluate("$('sculptBtn').click()")

def magic_brush(page, key):
    """P9h: Vine, or the ready-made Braid pattern brush (the busiest ready-made one)"""
    page.click("#magicBtn")
    if key == "draw vine":
        page.click('[data-paint="vine"]')
    else:
        page.click("#brushPick")
        page.click('[data-ready="Braid"]')
        if page.is_visible("#galClose"):
            page.click("#galClose")
    page.evaluate("setSlider('pen', 14)")


def frames(page, label, n, sym, key, painted=False):
    page.evaluate(FRAME_SETUP, [n, sym, painted])
    if painted == "photos":
        page.evaluate(PHOTO_SETUP)
    if key.startswith("draw"):
        to_paint(page)
        page.click("#brushBtn")
        # "draw soft": the Soft brush at half opacity (P4), blurred as it is drawn
        page.click('[data-brush="soft"]' if key == "draw soft" else '[data-brush="smooth"]')
        page.evaluate("setSlider('op', %d)" % (50 if key == "draw soft" else 100))
        if key in ("draw vine", "draw braid"):
            magic_brush(page, key)
        # P10: Neon (lighter glow while drawing, the full glow on release) and Metallic
        page.evaluate("setFx(%s)" % ("'neon'" if key == "draw neon" else "'metal'" if key == "draw metal" else "'flat'"))
    elif key.startswith("push "):
        # P9h: a push over magic strokes (six of them, drawn with the real mouse first)
        to_paint(page)
        page.click("#brushBtn")
        magic_brush(page, "draw " + key[5:])
        box = page.locator("#c").bounding_box()
        for j in range(6):
            y = box["y"] + 200 + j * 80
            page.mouse.move(box["x"] + 200, y)
            page.mouse.down()
            for i in range(30):
                page.mouse.move(box["x"] + 200 + i * 18, y + 25 * ((i % 6) - 3) / 3)
            page.mouse.up()
        page.evaluate("draw()")
        page.keyboard.press("1")
        page.evaluate("()=>{cache=null;draw();const f=window.__f;f.busy=[];f.cur=0;f.up=0;}")
    else:
        page.keyboard.press(key)
    box = page.locator("#c").bounding_box()
    cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.mouse.move(cx - 80, cy - 30)
    page.mouse.down()
    for i in range(1, 121):  # about 2 seconds of dragging, a small step every frame
        page.mouse.move(cx - 80 + i * 1.3, cy - 30 + 40 * (i / 120) ** 2)
        page.wait_for_timeout(16)
    page.mouse.up()
    page.wait_for_timeout(150)
    p50, p95, count, up = page.evaluate(FRAME_READ)
    print(f"{'frames ' + label:36}{'p50 ' + str(p50):>10}{'p95 ' + str(p95):>11}{'release ' + str(up):>15}  ({count} frames)")


with page_with_hooks(HOOK, 989, 900) as (page, errors):  # same drawing size as before the new layout
    page.evaluate("localStorage.clear()")
    page.reload()
    page.wait_for_timeout(300)
    page.evaluate(BUSY)
    if __import__("os").environ.get("BENCH_ONLY") == "photos":   # just the photo rows (phase 12): BENCH_ONLY=photos python tests/bench.py
        for n, sym in (("64", "p1"), ("72", "p6"), ("72", "p6m"), ("72", "x33336")):
            if sym in ("p1", "p6"):
                frames(page, f"{n} {sym} push", int(n), sym, "1")
                frames(page, f"{n} {sym} push busy", int(n), sym, "1", "busy")
                frames(page, f"{n} {sym} push 3 photos", int(n), sym, "1", "photos")
            frames(page, f"{n} {sym} paint", int(n), sym, "draw")
            frames(page, f"{n} {sym} paint 3 photos", int(n), sym, "draw", "photos")
        print("errors", errors)
        raise SystemExit
    for script in (MAIN, BUSY_MAIN, APERIODIC):
        for name, ms in page.evaluate(script).items():
            print(f"{name:36}{ms:>9}")
    for n, sym in [(64, "p1"), (72, "p6"), (72, "p6m")]:
        for name, ms in page.evaluate(OBJECTS, [n, sym]).items():
            print(f"{name:36}{ms:>9}")
    # dragging an edge of never-repeating tiles on the drawing: the work of each pointer step plus the repaint, over 60 steps
    for kind, zoom in [("spectre", 26), ("spectre", 60), ("penrose", 26)]:
        page.evaluate("([k,z])=>{aperOn()||$('amode').click();pickRepeat('aper:'+k);document.querySelector('[data-atool=push]').click();setSlider('azoom',z);$('azoom').dispatchEvent(new Event('input'));}", [kind, zoom])
        page.wait_for_timeout(300)
        for y in range(400, 700, 2):
            page.mouse.move(400, y)
            if page.evaluate("$('ac').style.cursor==='pointer'"):
                break
        times = page.evaluate("""async y=>{const a=$('ac'),o=a.getBoundingClientRect(),t=[],go=(n,x,y)=>a.dispatchEvent(new PointerEvent(n,{pointerId:1,pointerType:'mouse',button:n==='pointermove'?-1:0,buttons:1,clientX:x,clientY:y,bubbles:true}));
          a.setPointerCapture=()=>{};go('pointerdown',400,y);
          for(let i=1;i<=60;i++){await new Promise(r=>requestAnimationFrame(r));const t0=performance.now();go('pointermove',400+12*Math.sin(i/6),y-12*Math.sin(i/9));const t1=performance.now();
            await new Promise(r=>requestAnimationFrame(()=>r()));a.getContext('2d').getImageData(0,0,1,1);t.push(t1-t0);}
          go('pointerup',400,y);delete a.setPointerCapture;t.sort((p,q)=>p-q);return [t[30],t[56]];}""", y)
        print(f"{f'{kind} edge drag zoom {zoom} step p50 p95':44}{times[0]:>7.1f}{times[1]:>7.1f}")
    page.evaluate("document.querySelector('[data-mode=\"1\"]').click()")
    for n, sym in [(64, "p1"), (72, "p6")]:
        for name, ms in page.evaluate(STRESS, [n, sym]).items():
            print(f"{name:36}{ms:>9}")
    for n, sym in [(64, "p1"), (72, "p6")]:
        for name, ms in page.evaluate(GRADS, [n, sym]).items():
            print(f"{name:36}{ms:>9}")
    for n, sym in [(64, "p1"), (72, "p6")]:
        for name, ms in page.evaluate(SELECTB, [n, sym]).items():
            print(f"{name:36}{ms:>9}")
    page.evaluate("document.querySelector('[data-mode=\"1\"]').click()")
    page.wait_for_timeout(200)
    frames(page, "64 p1 push", 64, "p1", "1")
    frames(page, "64 pgg push painted", 64, "pgg", "1", True)
    frames(page, "64 pmg push painted", 64, "pmg", "1", True)
    frames(page, "64 p4g push painted", 64, "p4g", "1", True)
    frames(page, "72 p3 push", 72, "p3", "1")
    for hx_sym in ("tp1", "tp2", "tpg", "tpgg", "tpgg2"):   # phase 14: the hexagon kinds against third turns (same cell count)
        frames(page, f"72 {hx_sym} push", 72, hx_sym, "1")
    frames(page, "72 p6 push painted", 72, "p6", "1", True)
    frames(page, "72 p31m push painted", 72, "p31m", "1", True)  # mirror marks stay on while pushing
    frames(page, "72 p3 grow", 72, "p3", "2")
    frames(page, "64 p1 paint", 64, "p1", "draw")
    frames(page, "72 p31m paint", 72, "p31m", "draw")
    frames(page, "64 p4m paint", 64, "p4m", "draw")  # kaleidoscopes: every stroke drawn 2 and 6 times
    frames(page, "72 p6m paint", 72, "p6m", "draw")
    frames(page, "64 p1 paint soft", 64, "p1", "draw soft")
    frames(page, "72 p6m paint soft", 72, "p6m", "draw soft")
    frames(page, "64 p1 paint neon", 64, "p1", "draw neon")
    frames(page, "72 p6m paint neon", 72, "p6m", "draw neon")
    frames(page, "64 p1 paint metal", 64, "p1", "draw metal")
    frames(page, "64 p1 paint vine", 64, "p1", "draw vine")
    frames(page, "72 p6m paint vine", 72, "p6m", "draw vine")  # R2 batch C item 7: the kaleidoscope draws every leaf 12 times
    frames(page, "64 p1 paint braid", 64, "p1", "draw braid")
    frames(page, "72 p6m paint braid", 72, "p6m", "draw braid")
    frames(page, "64 pgg push braid", 64, "pgg", "push braid")
    frames(page, "72 p6 push vine", 72, "p6", "push vine")
    # the paint update's targets: drawing and pushing over the busy painting (200 strokes) at the finest detail
    frames(page, "64 p1 paint busy", 64, "p1", "draw", "busy")
    frames(page, "72 p6 paint busy", 72, "p6", "draw", "busy")
    frames(page, "72 p6m paint busy", 72, "p6m", "draw", "busy")
    # the same 200 strokes over three layers (P5), drawing on the top one
    frames(page, "64 p1 paint busy 3 layers", 64, "p1", "draw", "busy3")
    frames(page, "72 p6m paint busy 3 layers", 72, "p6m", "draw", "busy3")
    frames(page, "64 p1 push busy 3 layers", 64, "p1", "1", "busy3")
    frames(page, "64 p1 push busy", 64, "p1", "1", "busy")
    frames(page, "72 p6 push busy", 72, "p6", "1", "busy")
    # phase 12: push and paint over three photos
    for n, sym in (("64", "p1"), ("72", "p6")):
        frames(page, f"{n} {sym} push 3 photos", int(n), sym, "1", "photos")
    for n, sym in (("64", "p1"), ("72", "p6m"), ("72", "x33336")):
        frames(page, f"{n} {sym} paint 3 photos", int(n), sym, "draw", "photos")
    print("errors", errors)
