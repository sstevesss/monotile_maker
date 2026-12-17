// ---------- select, move, resize, turn (paint update P7) ----------
// The Select tool picks whole strokes: a tap takes the top one under the pointer (Shift adds or takes away more), a lasso
// takes every stroke mostly inside it. A stroke shows in every copy of the pattern; picking it in one copy remembers that
// copy as the stroke's place on screen (its instance h: recipe grid -> plane grid, h = copy map * inner map * record T).
// A drag inside the box moves the selection, a corner resizes it (keeping its shape, from the opposite corner), the round
// handle turns it about its middle (Shift: in steps of 15 degrees). Each change is a movement A of the plane (grid units)
// made on screen; a stroke takes inv(h)*A*h, so it moves the same way in every copy, and its records are made again for
// the copies it now touches. A whole drag is one Undo step. Delete removes, arrows nudge, Esc lets go.
// With the Old painting picked in Layers, a tap picks the Old painting of that tile kind, which moves as a whole: while
// dragging it is drawn moved (oldMove, 08a oldDeco); on letting go its pixels are taken again from where they came from.
var sel=null;           // {items:[{g,h}], c, u, v, art} or {old:{s,t}, c, u, v}: the box is c +- u +- v (grid units)
var selBy='tap';        // 'tap' or 'lasso'
var oldMove=null;       // while dragging the Old painting: {s, T} its tile-frame movement
const SEL_LIVE=400,SEL_HIT=7,SEL_HANDLE=10,SEL_TURN=28;
const mArr=M=>[M.a,M.b,M.c,M.d,M.e,M.f];
const linOf=(A,v)=>[A[0]*v[0]+A[2]*v[1],A[1]*v[0]+A[3]*v[1]];
// a recipe moved by the plane movement A (grid units): points move, widths and frames grow, shrink and turn with it
// (Lb, the same movement as drawn, is worked out from A unless given: pasting into another design gives its own, 08h)
function affineRecipe(g,A,Lb0){
  const B=Bm(),Lb=Lb0||comp(B,comp([A[0],A[1],A[2],A[3],0,0],invA(B))),k=Math.sqrt(Math.abs(Lb[0]*Lb[3]-Lb[1]*Lb[2]));
  const pts=p=>{const o=new Array(p.length);for(let i=0;i<p.length;i+=2){o[i]=r3(A[0]*p[i]+A[2]*p[i+1]+A[4]);o[i+1]=r3(A[1]*p[i]+A[3]*p[i+1]+A[5]);}return o;};
  const o={...g};
  if(g.p)o.p=pts(g.p);
  if(g.loops)o.loops=g.loops.map(pts);
  if(g.gr)o.gr=pts(g.gr);
  if(g.o){o.o=pts(g.o);const F=g.F;o.F=[Lb[0]*F[0]+Lb[2]*F[1],Lb[1]*F[0]+Lb[3]*F[1],Lb[0]*F[2]+Lb[2]*F[3],Lb[1]*F[2]+Lb[3]*F[3]].map(r3);}
  for(const key of ['w','r'])if(typeof g[key]==='number')o[key]=r3(g[key]*k);
  if(g.ws)o.ws=g.ws.map(v=>r3(v*k));
  return o;
}
// the lattice units copiesIn will look at for these boxes, marked on a small map instead of a Set (same units, same order)
function unitMask(bs){
  let X0=Infinity,Y0=Infinity,X1=-Infinity,Y1=-Infinity;
  for(const b of bs){const x0=Math.floor(b[0])-2,y0=Math.floor(b[1])-2,x1=Math.min(Math.ceil(b[2])+2,x0+4*S.N),y1=Math.min(Math.ceil(b[3])+2,y0+4*S.N);
    if(x0<X0)X0=x0;if(y0<Y0)Y0=y0;if(x1>X1)X1=x1;if(y1>Y1)Y1=y1;}
  const w=X1-X0+1,h=Y1-Y0+1;
  if(!(w>0&&h>0)||w*h>1e6)return new Set();
  return {m:new Uint8Array(w*h),x0:X0,y0:Y0,w};
}
// the records of a recipe: one per tile copy it touches (the rule used while drawing)
function recordsFor(g){
  if(g.own){const o=ownCopy(g);return [{s:o.s,T:inv(o.t),g}];}
  const seen=new Map(),bs=boxesOf(g),units=unitOwners?unitMask(bs):new Set();
  for(const b of bs)copiesIn(b[0],b[1],b[2],b[3],seen,units);
  const out=[];for(const o of seen.values())out.push({s:o.s,T:inv(o.t),g});
  return out;
}
// the art with some recipes changed (map: old recipe -> new one, or null to take it out)
function artWith(art,map){
  const out=[];
  for(let i=0;i<art.length;){
    const g0=art[i].g;let j=i;while(j<art.length&&art[j].g===g0)j++;
    if(!map.has(g0))for(let k=i;k<j;k++)out.push(art[k]);
    else{const g=map.get(g0);if(g)for(const r of recordsFor(g))out.push(r);}
    i=j;
  }
  return out.length?out:NOART;
}
// points round a recipe (grid units), for its box and the lasso
function selSamples(g){
  const out=[],add=(x,y)=>out.push(x,y);
  const run=p=>{const n=p.length>>1,st=Math.max(1,Math.floor(n/48));for(let i=0;i<n;i+=st)add(p[2*i],p[2*i+1]);if((n-1)%st)add(p[2*n-2],p[2*n-1]);};
  if(g.p)run(g.p);
  else if(g.loops)for(const l of g.loops)run(l);
  else{
    const Bi=invA(Bm()),a=linOf(Bi,[g.F[0],g.F[1]]),b=linOf(Bi,[g.F[2],g.F[3]]),r=g.k==='stamp'?1.1:1;
    const at=(x,y)=>add(g.o[0]+r*(x*a[0]+y*b[0]),g.o[1]+r*(x*a[1]+y*b[1]));
    if(g.k==='rect')for(const [x,y] of [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]])at(x,y);
    else for(let i=0;i<12;i++)at(Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6));
  }
  return out;
}
// the selection still there? (Undo, a file or another change may have taken its strokes away)
function selNow(){
  if(!sel)return null;
  if(sel.old){if(paintLayer()!==0||!S.paint[sel.old.s])sel=null;return sel;}
  if(sel.art!==S.art){const gs=new Set();for(const r of S.art)gs.add(r.g);if(sel.items.every(it=>gs.has(it.g)))sel.art=S.art;else sel=null;}
  return sel;
}
function selClear(){if(sel){sel=null;oldMove=null;redraw();}syncSelBar();}
// the box round the picked strokes as they show on screen (level with the screen), with room for their widths
function selBox(items,M){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,pad=4;
  for(const it of items){
    const q=selSamples(it.g);
    for(let i=0;i<q.length;i+=2){const p=P(M,...ap(it.h,q[i],q[i+1]));if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
    pad=Math.max(pad,((it.g.w||0)/2+(it.g.k==='dots'?it.g.r:0))*M.s+4);
  }
  return boxFrom(M,x0-pad,y0-pad,x1+pad,y1+pad);
}
function boxFrom(M,x0,y0,x1,y1){
  const Mi=invA(mArr(M)),hw=Math.max(6,(x1-x0)/2),hh=Math.max(6,(y1-y0)/2);
  return {c:ap(Mi,(x0+x1)/2,(y0+y1)/2),u:linOf(Mi,[hw,0]),v:linOf(Mi,[0,hh])};
}
// the box's corners (screen), top left first, clockwise; and the turning handle
function selCorners(s,M){return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(M,s.c[0]+a*s.u[0]+b*s.v[0],s.c[1]+a*s.u[1]+b*s.v[1]));}
function selTurnAt(s,M){
  const c=P(M,...s.c),t=P(M,s.c[0]-s.v[0],s.c[1]-s.v[1]),d=Math.hypot(t[0]-c[0],t[1]-c[1])||1;
  return {top:t,at:[t[0]+(t[0]-c[0])/d*SEL_TURN,t[1]+(t[1]-c[1])/d*SEL_TURN]};
}
// inside the box (screen point)?
function selInside(s,M,p){
  const Mi=invA(mArr(M)),g=ap(Mi,...p),dx=g[0]-s.c[0],dy=g[1]-s.c[1],det=s.u[0]*s.v[1]-s.u[1]*s.v[0];
  const a=(dx*s.v[1]-dy*s.v[0])/det,b=(s.u[0]*dy-s.u[1]*dx)/det;return Math.abs(a)<=1&&Math.abs(b)<=1;
}
// the top stroke under a screen point (a little slack round thin lines): {g,h}, or null
function selHit(p,M){
  const B=Bm(),Ls=shownLayers(),Js=innerMaps(),Mi=invA(mArr(M));
  for(const off of [[0,0],[SEL_HIT,0],[-SEL_HIT,0],[0,SEL_HIT],[0,-SEL_HIT],[5,5],[-5,5],[5,-5],[-5,-5]]){
    const g=ap(Mi,p[0]+off[0],p[1]+off[1]),o=ownerAt(g[0],g[1]),t=ap(inv(o.t),g[0],g[1]),q=[B[0]*t[0]+B[2]*t[1],B[1]*t[0]+B[3]*t[1]];
    for(let li=Ls.length-1;li>=0;li--){
      const la=layerArt(S.art,Ls[li].id);
      for(let i=la.length-1;i>=0;i--){const r=la[i];if(r.s!==o.s||r.g.e)continue;
        for(const J of Js){const hit=hitRec(r.g,comp(B,comp(J,r.T)),B,q);if(hit&&hit!=='erased')return {g:r.g,h:comp(o.t,comp(J,r.T))};}}
    }
  }
  return null;
}
// every stroke mostly inside a lasso (screen points), each once (in the copy where most of it is inside)
function selLasso(pts,M){
  const Mi=invA(mArr(M)),poly=pts.map(p=>ap(Mi,...p));
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const [x,y] of poly){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const inPoly=(x,y)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [xi,yi]=poly[i],[xj,yj]=poly[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c;}return c;};
  const seen=new Map(),units=new Set(),st=4*S.N;
  for(let y=y0;y<=y1+st;y+=st)for(let x=x0;x<=x1+st;x+=st)copiesIn(x,y,Math.min(x+st,x1),Math.min(y+st,y1),seen,units);
  const shown=new Set(shownLayers().map(L=>L.id)),Js=innerMaps(),best=new Map(),samples=new Map();
  for(const o of seen.values())for(const r of S.art){
    if(r.s!==o.s||!shown.has(lyOf(r.g)))continue;
    let q=samples.get(r.g);if(!q)samples.set(r.g,q=selSamples(r.g));
    for(const J of Js){
      const h=comp(o.t,comp(J,r.T));let n=0;
      for(let i=0;i<q.length;i+=2){const p=ap(h,q[i],q[i+1]);if(inPoly(p[0],p[1]))n++;}
      const f=n/(q.length/2),b=best.get(r.g);
      if(f>=0.6&&(!b||f>b.f))best.set(r.g,{g:r.g,h,f});
    }
  }
  return [...best.values()].map(({g,h})=>({g,h}));
}
// pick the strokes (or the Old painting) a tap reaches; Shift adds to the selection or takes the stroke out of it
function selTap(p,M,add){
  if(paintLayer()===0){
    const g=toGridM(M,...p),o=ownerAt(g[0],g[1]);
    if(!S.paint[o.s]){sel=null;say('There is no Old painting on that tile.');return;}
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(const l of shapes()[o.s])for(const q of l.pts){const s=P(M,...ap(o.t,...q));if(s[0]<x0)x0=s[0];if(s[0]>x1)x1=s[0];if(s[1]<y0)y0=s[1];if(s[1]>y1)y1=s[1];}
    sel={old:{s:o.s,t:o.t},...boxFrom(M,x0,y0,x1,y1)};return;
  }
  const hit=selHit(p,M);
  if(!hit){if(!add)sel=null;return;}
  let items=add&&selNow()&&!sel.old?sel.items.slice():[];
  const i=items.findIndex(it=>it.g===hit.g);
  if(i>=0&&add)items.splice(i,1);else if(i<0)items.push(hit);
  sel=items.length?{items,...selBox(items,M),art:S.art}:null;
}
// ----- the drag (from paintDown, paintMove and paintUp in 08b)
function selDown(g){
  const M=drag.M,p=P(M,...g),s=selNow(),shift=!!drag.shift;
  const start=s=>({items:s.items,old:s.old,c:s.c,u:s.u,v:s.v});
  if(s&&!shift){
    const tn=selTurnAt(s,M);
    if(Math.hypot(p[0]-tn.at[0],p[1]-tn.at[1])<=SEL_HANDLE+2){drag.sel={mode:'turn',p,base:start(s),pc:P(M,...s.c)};return;}
    const cs=selCorners(s,M);
    for(let i=0;i<4;i++)if(Math.hypot(p[0]-cs[i][0],p[1]-cs[i][1])<=SEL_HANDLE){drag.sel={mode:'scale',p,base:start(s),corner:cs[i],pivot:cs[(i+2)%4]};return;}
    if(selInside(s,M,p)){drag.sel={mode:'move',p,base:start(s)};return;}
  }
  if(selBy==='lasso'&&paintLayer()!==0&&!shift){sel=null;drag.sel={mode:'lasso',pts:[p]};return;}
  selTap(p,M,shift);syncSelBar();
  // a press on a stroke picks it and moves it straight away
  if(sel&&!shift)drag.sel={mode:'move',p,base:start(sel)};else drag.sel={mode:'none'};
}
function selMove(g){
  const d=drag.sel,M=drag.M,q=P(M,...g);if(!d||d.mode==='none')return;
  if(d.mode==='lasso'){const l=d.pts[d.pts.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>=3)d.pts.push(q);return;}
  let Sc;
  if(d.mode==='move')Sc=[1,0,0,1,q[0]-d.p[0],q[1]-d.p[1]];
  else if(d.mode==='scale'){
    const P0=d.pivot,vx=d.corner[0]-P0[0],vy=d.corner[1]-P0[1],L2=vx*vx+vy*vy||1;
    const k=Math.max(0.05,((q[0]-P0[0])*vx+(q[1]-P0[1])*vy)/L2);
    Sc=[k,0,0,k,P0[0]*(1-k),P0[1]*(1-k)];
  }else{
    let a=Math.atan2(q[1]-d.pc[1],q[0]-d.pc[0])-Math.atan2(d.p[1]-d.pc[1],d.p[0]-d.pc[0]);
    if(drag.shift)a=Math.round(a/(Math.PI/12))*(Math.PI/12);
    const c=Math.cos(a),s=Math.sin(a),[x,y]=d.pc;Sc=[c,s,-s,c,x-c*x+s*y,y-s*x-c*y];
  }
  const Ma=mArr(M);selApply(comp(invA(Ma),comp(Sc,Ma)),d.base,drag.start,d);
}
// the selection moved by A (grid units, from where the drag started)
// d (a drag): the moved strokes are kept live at the end of the list while dragging (drawn on their own over the ready
// pictures, which then need no redrawing per frame) and put back in their places on letting go (selUp)
// the copies of each lattice unit (copiesIn, 08b), kept for the length of one drag: the tile cannot change while strokes are moved
var unitOwners=null;
function selApply(A,b,start,d){
  if(!d)return selApply1(A,b,start,d);
  try{unitOwners=d.owners||(d.owners=new Map());return selApply1(A,b,start,d);}finally{unitOwners=null;}
}
function selApply1(A,b,start,d){
  const box={c:ap(A,...b.c),u:linOf(A,b.u),v:linOf(A,b.v)};
  if(b.old){
    const T=comp(invA(b.old.t),comp(A,b.old.t));oldMove={s:b.old.s,T};sel={old:b.old,...box};
    if(drag)drag.oldT=T;return;
  }
  const map=new Map();for(const it of b.items)map.set(it.g,affineRecipe(it.g,comp(invA(it.h),comp(A,it.h))));
  if(d&&d.live===undefined){let w=0;for(const it of b.items){let n=0;for(const r of start.art)if(r.g===it.g)n++;w+=n*pointsOf(it.g);}d.live=w<=SEL_LIVE;}
  // a small selection is drawn afresh on its own layer each frame; a big one goes back into the list (patchUp redraws its patches)
  if(d&&d.live){
    if(!d.rest){const gone=new Map();for(const it of b.items)gone.set(it.g,null);d.rest=artWith(start.art,gone);}
    const live=[];for(const g of map.values()){g.live=true;for(const r of recordsFor(g))live.push(r);}
    S.art=d.rest.concat(live);d.map=map;
  }else S.art=artWith(start.art,map);
  sel={items:b.items.map(it=>({g:map.get(it.g),h:it.h})),...box,art:S.art};
}
function selUp(d){
  const ds=d.sel;
  // the moved strokes go back into their places in the list, settled
  if(ds.map){const fin=new Map();for(const [g0,g] of ds.map){const o={...g};delete o.live;fin.set(g0,o);}
    try{unitOwners=d.owners||null;S.art=artWith(d.start.art,fin);}finally{unitOwners=null;}sel={...sel,items:sel.items.map(it=>{for(const [g0,g] of ds.map)if(g===it.g)return {g:fin.get(g0),h:it.h};return it;}),art:S.art};}
  if(ds.mode==='lasso'){if(ds.pts.length>2){const items=selLasso(ds.pts,d.M);sel=items.length?{items,...selBox(items,d.M),art:S.art}:null;
    if(!items.length)say('Nothing was inside the lasso. Draw round whole strokes.');}}
  if(oldMove&&d.oldT){oldResample(d.start,oldMove.s,sel.old.t,d.oldT);oldMove=null;}
  syncSelBar();
}
// The Old painting of tile kind s after moving it by T (its own tile frame): each pixel inside the tile takes the colour
// from where it came from, in whichever copy that lies (so paint from the neighbours comes in at the edges)
function oldResample(start,s,t,T){
  const k=layerScale(),off=1.5*S.N,m=maskOf(s),src=start.paint,out=(src[s]||new Uint8Array(L*L)).slice(),back=comp(t,invA(T));
  for(let Y=0;Y<L;Y++)for(let X=0;X<L;X++){const i=Y*L+X;if(!m[i])continue;
    const g=ap(back,(X+0.5)/k-off,(Y+0.5)/k-off),pr=probe(g);out[i]=pr.i>=0&&src[pr.s]?src[pr.s][pr.i]:0;}
  out.stamp=++stampCount;S.paint=S.paint.slice();S.paint[s]=out;
}
// Delete, the arrow keys and Esc while the Select tool is in hand (returns true when the key was used)
function selKey(e){
  if(tool!=='paint'||paintTool!=='select'||drag)return false;
  const s=selNow();
  if(e.key==='Escape'&&s){selClear();return true;}
  if(!s)return false;
  if(e.key==='Delete'||e.key==='Backspace'){selDelete();return true;}
  const step=e.shiftKey?10:1,dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!dir)return false;
  const M=screen(),Ma=mArr(M),before=copy(S),A=comp(invA(Ma),comp([1,0,0,1,dir[0]*step,dir[1]*step],Ma));
  selApply(A,{items:s.items,old:s.old,c:s.c,u:s.u,v:s.v},before);
  if(s.old){oldResample(before,s.old.s,s.old.t,oldMove.T);oldMove=null;}
  if(changed(before))remember(before);refresh();return true;
}
function selDelete(){
  const s=selNow();if(!s)return;const before=copy(S);
  if(s.old){S.paint=S.paint.slice();S.paint[s.old.s]=null;}
  else{const map=new Map();for(const it of s.items)map.set(it.g,null);S.art=artWith(S.art,map);}
  sel=null;if(changed(before))remember(before);refresh();syncSelBar();
}
// the box, its handles and the lasso, drawn over the pattern
function selDraw(c,M){
  const look=(p,dash)=>{c.setLineDash([]);c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=3;c.stroke(p);c.setLineDash(dash);c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke(p);c.setLineDash([]);};
  if(drag&&drag.sel&&drag.sel.mode==='lasso'){const p=new Path2D(),q=drag.sel.pts;p.moveTo(...q[0]);for(const x of q)p.lineTo(...x);look(p,[5,4]);return;}
  const s=selNow();if(!s)return;
  const cs=selCorners(s,M),tn=selTurnAt(s,M),box=new Path2D();box.moveTo(...cs[0]);for(const x of cs.slice(1))box.lineTo(...x);box.closePath();
  box.moveTo(...tn.top);box.lineTo(...tn.at);look(box,[6,4]);
  const h=new Path2D();for(const [x,y] of cs){h.rect(x-4.5,y-4.5,9,9);}
  h.moveTo(tn.at[0]+6,tn.at[1]);h.arc(tn.at[0],tn.at[1],6,0,2*Math.PI);
  c.fillStyle='#fff';c.fill(h);c.lineWidth=1.5;c.strokeStyle='rgba(0,0,0,.6)';c.stroke(h);
}
// the pointer's look over the box: move, resize or turn
function selCursor(at){
  const s=selNow();if(!s||!at)return 'crosshair';const M=screen(),tn=selTurnAt(s,M);
  if(Math.hypot(at[0]-tn.at[0],at[1]-tn.at[1])<=SEL_HANDLE+2)return 'grab';
  const cs=selCorners(s,M);for(let i=0;i<4;i++)if(Math.hypot(at[0]-cs[i][0],at[1]-cs[i][1])<=SEL_HANDLE)return i%2?'nesw-resize':'nwse-resize';
  return selInside(s,M,at)?'move':'crosshair';
}
// the bar: Delete only with something picked; the Tap / Lasso switch
// the picked pattern strokes (P9d: their brush can be changed)
function selPatterns(){const s=selNow();return s&&!s.old?s.items.filter(it=>it.g.mg==='pat'):[];}
function syncSelBar(){
  const b=document.getElementById('selDel');if(!b)return;
  b.disabled=!selNow();
  for(const id of ['selCut','selCopy','selDup']){const c=document.getElementById(id);if(c)c.disabled=!sel||!!sel.old;}
  const pb=document.getElementById('selBrush');if(pb)pb.hidden=!(paintTool==='select'&&selPatterns().length);
  for(const x of document.querySelectorAll('[data-selby]'))pressed(x,x.dataset.selby===selBy);
}
