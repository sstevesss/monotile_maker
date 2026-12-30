// ---------- select, move, resize, turn (paint update P7) ----------
// The Select tool picks whole strokes: a tap takes the top one under the pointer (Shift adds or takes away more), a lasso
// takes every stroke mostly inside it. A stroke shows in every copy of the pattern; picking it in one copy remembers that
// copy as the stroke's place on screen (its instance h: recipe grid -> plane grid, h = copy map * inner map * record T).
// A drag inside the box moves the selection, a corner resizes it (keeping its shape, from the opposite corner), the round
// handle turns it about its middle (Shift: in steps of 15 degrees). Each change is a movement A of the plane (grid units)
// made on screen; a stroke takes inv(h)*A*h, so it moves the same way in every copy, and its records are made again for
// the copies it now touches. A whole drag is one Undo step. Delete removes, arrows nudge, Esc lets go.
// Step 2b: a handle in the middle of each side slants the selection (the opposite side stays; Ctrl also stretches across);
// stamps never slant (they keep their shape and only follow, see affineRecipe); Alt+drag a corner pulls just that corner (a
// projective map, so straight edges stay straight) for shapes made of corners; one picked shape made of corners shows a dot on
// each corner, and a dot drags that corner alone. Rectangles become closed lines (or fills) of four corners on their first
// such change. All of them are one Undo step per drag, and go through selApplyMap.
// Step 2c: with one such shape picked, a double press (own detector, mouse and touch alike) on its edge adds a corner there, a
// double press on a dot takes that corner away; a pressed dot is the picked dot (selDot), which Delete removes alone. A shape
// keeps three corners at least and has CORNER_MAX at most. A double press that is held and dragged places the new corner.
// With the Old painting picked in Layers, a tap picks the Old painting of that tile kind, which moves as a whole: while
// dragging it is drawn moved (oldMove, 08a oldDeco); on letting go its pixels are taken again from where they came from.
var sel=null;           // {items:[{g,h}], c, u, v, art} or {old:{s,t}, c, u, v}: the box is c +- u +- v (grid units)
var selBy='tap';        // 'tap' or 'lasso'
var oldMove=null;       // while dragging the Old painting: {s, T} its tile-frame movement
const SEL_LIVE=400,SEL_HIT=7,SEL_HANDLE=10,SEL_TURN=28,SEL_DOT=8;
var selAlt=false;       // Alt held over the box (for the pointer's look)
var selDot=null;        // the picked corner dot: {g: the recipe in sel.items[0], i: its corner}
var selLastTap=null;    // the last press {t,p}, for the double press
var selDotSaid=false;   // the hint about corners, said once a visit
var selNew=null;        // while the pointer is near an edge: where a double press would add a corner
const mArr=M=>[M.a,M.b,M.c,M.d,M.e,M.f];
const linOf=(A,v)=>[A[0]*v[0]+A[2]*v[1],A[1]*v[0]+A[3]*v[1]];
// the nearest turn and uniform scale of a linear map (same size, same side up): a stamp's share of a slant
function simOf(L){
  const flip=L[0]*L[3]-L[1]*L[2]<0,m=flip?[L[0],L[1],-L[2],-L[3]]:L;
  const a=(m[0]+m[3])/2,b=(m[1]-m[2])/2,n=Math.hypot(a,b),k=Math.sqrt(Math.abs(L[0]*L[3]-L[1]*L[2]));
  if(n<1e-9)return L;
  const f=k/n,A=a*f,Bb=b*f;
  return flip?[A,Bb,Bb,-A]:[A,Bb,-Bb,A];
}
// a recipe moved by the plane movement A (grid units): points move, widths and frames grow, shrink and turn with it
// (Lb, the same movement as drawn, is worked out from A unless given: pasting into another design gives its own, 08h)
function affineRecipe(g,A,Lb0){
  const B=Bm(),Lm=Lb0||comp(B,comp([A[0],A[1],A[2],A[3],0,0],invA(B))),k=Math.sqrt(Math.abs(Lm[0]*Lm[3]-Lm[1]*Lm[2]));
  const Lb=g.k==='stamp'||g.k==='photo'||g.k==='text'?simOf(Lm):Lm;  // a stamp (or a photo, or words) is never slanted: only its turn and size follow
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
  for(const b of bs){const x0=Math.floor(b[0])-2,y0=Math.floor(b[1])-2,x1=Math.min(Math.ceil(b[2])+2,x0+4*S.N),y1=Math.min(Math.ceil(b[3])+2,y0+reachY());
    if(x0<X0)X0=x0;if(y0<Y0)Y0=y0;if(x1>X1)X1=x1;if(y1>Y1)Y1=y1;}
  const w=X1-X0+1,h=Y1-Y0+1;
  if(!(w>0&&h>0)||w*h>1e6)return new Set();
  return {m:new Uint8Array(w*h),x0:X0,y0:Y0,w};
}
// the records of a recipe: one per tile copy it touches (the rule used while drawing)
function recordsFor(g){
  if(isOwn(g)){const o=ownCopy(g);return [{s:o.s,T:inv(o.t),g}];}
  const seen=new Map(),bs=boxesOf(g);
  // exact shapes (02d), unless &flow: one record, on the tile the recipe's first place lies on, as when it was drawn
  if(G.fixed)return FIXED.recordsFor(g,bs);  // exact shapes (02d): by the stroke's own paint mode
  const units=unitOwners?unitMask(bs):new Set();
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
    if(g.k==='rect'||g.k==='photo'||g.k==='text')for(const [x,y] of [[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]])at(x,y);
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
function selClear(){if(sel){spdPinsClear();sel=null;oldMove=null;redraw();}syncSelBar();}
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
// The Spiral view (07b): a box is kept in lattice units, so it is the same in any view. What is DRAWN and HIT is at the true bent places (PT, 05);
// the sums of a drag (turn, size, slant, corners) are done in a flat window M (spiralWin) at the box and fixed while the drag is on, so
// they are the flat code. A function with win=true gives the window's flat places, otherwise the true screen places.
const selPt=(M,win,x,y)=>win?P(M,x,y):selDisc()&&sel&&!sel.old?selFlat(M,x,y):PT(M,x,y);
// The Disc (18c step 2d): the frame is FLAT. A bent frame cannot lie on one sheet near the doubled corners, so it is drawn straight in the tangent window
// at the object's pinned middle, turned and sized as the object is there, but never under 56 px nor over 60% of the disc (both scaled evenly: f).
// Handles are hit at the frame's own pixels; turning, sizing and slanting are worked out in the window from the pointer's pixels as ratios to where the
// handle was pressed (selEq: the window place that matches a pixel of the frame), so a frame bigger or smaller than the object still gives the right answer.
// A solid (07c) borrows this frame for a box that reaches round one of its corners: there the box cannot lie on the faces in one piece.
// During a drag that began with it, it stays.
const selDisc=()=>spiralOn()&&(spiral.kind==='disc'||spiral.kind==='solid'&&!!sel&&!sel.old&&(drag&&drag.sel&&drag.sel.fr?true:solidTorn(sel)));
var selCenKey=null,selCenVal=null;
function selCen(s,M){const k=s.c[0]+','+s.c[1];if(selCenKey&&selCenKey.M===M&&selCenKey.k===k)return selCenVal;const v=PT(M,...s.c);selCenKey={M,k};selCenVal=v;return v;}
function selFrameF(s,M){
  const a=linOf(mArr(M),s.u),b=linOf(mArr(M),s.v),w=2*Math.max(Math.hypot(a[0],a[1]),Math.hypot(b[0],b[1]),1e-9),big=1.2*spPar().sc;
  return w<56?56/w:w>big?big/w:1;
}
function selFrameInfo(s,M){return {f:selFrameF(s,M),cpx:selCen(s,M),cwin:P(M,...s.c)};}
function selFlat(M,x,y){
  const s=sel,w=P(M,x,y),w0=P(M,...s.c),d=drag&&drag.sel,fr=d&&d.fr;let f,cp;
  if(fr&&d.mode!=='move'&&d.mode!=='none'&&d.mode!=='lasso'){f=fr.f;cp=[fr.cpx[0]+f*(w0[0]-fr.cwin[0]),fr.cpx[1]+f*(w0[1]-fr.cwin[1])];}
  else{f=fr?fr.f:selFrameF(s,M);cp=selCen(s,M);}
  return [cp[0]+f*(w[0]-w0[0]),cp[1]+f*(w[1]-w0[1])];
}
// the window place that matches a pixel of the flat frame
function selEq(fr,px){return [fr.cwin[0]+(px[0]-fr.cpx[0])/fr.f,fr.cwin[1]+(px[1]-fr.cpx[1])/fr.f];}
// the window for the box in hand (the tangent at its middle); the plain screen map on the flat view
function selWin(){return spiralOn()&&sel?spiralWin(sel.c):screen();}
// the box round some items just made or found, in the window at their middle
function selBoxFor(items){
  if(!spiralOn())return selBox(items,screen());
  let x=0,y=0,n=0;for(const it of items){const q=selSamples(it.g);for(let i=0;i<q.length;i+=2){const p=ap(it.h,q[i],q[i+1]);x+=p[0];y+=p[1];n++;}}
  return selBox(items,spiralWin(n?[x/n,y/n]:[0,0]));
}
// the lattice point the pointer at screen point at is on, in the copy nearest the box (and inside test through the window)
function selGridAt(s,at){return spiral.kind==='disc'&&spiralOn()?spdAtObj(at,s.c)||spNear(toGrid(...at),s.c):spNear(toGrid(...at),s.c);}
// a closed box outline (the box's corners joined by short pieces that bend with the pattern)
function selBoxPath(s,M,p){
  p=p||new Path2D();
  if(!spiralOn()||selDisc()&&(spiral.kind==='disc'||s.c===sel.c)){const cs=selCorners(s,M);p.moveTo(...cs[0]);for(const x of cs.slice(1))p.lineTo(...x);p.closePath();return p;}
  const L=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[s.c[0]+a*s.u[0]+b*s.v[0],s.c[1]+a*s.u[1]+b*s.v[1]]);
  spPath(p,L,true);return p;
}
function boxFrom(M,x0,y0,x1,y1){
  const Mi=invA(mArr(M)),hw=Math.max(6,(x1-x0)/2),hh=Math.max(6,(y1-y0)/2);
  return {c:ap(Mi,(x0+x1)/2,(y0+y1)/2),u:linOf(Mi,[hw,0]),v:linOf(Mi,[0,hh])};
}
// the box's corners (screen), top left first, clockwise; and the turning handle
function selCorners(s,M,win){return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>selPt(M,win,s.c[0]+a*s.u[0]+b*s.v[0],s.c[1]+a*s.u[1]+b*s.v[1]));}
function selTurnAt(s,M){
  const c=selPt(M,false,...s.c),t=selPt(M,false,s.c[0]-s.v[0],s.c[1]-s.v[1]),d=Math.hypot(t[0]-c[0],t[1]-c[1])||1;
  return {top:t,at:[t[0]+(t[0]-c[0])/d*SEL_TURN,t[1]+(t[1]-c[1])/d*SEL_TURN]};
}
// the middle of each side (screen): 0 top, 1 right, 2 bottom, 3 left, with the way along the side and out from the middle
function selSides(s,M,win){
  return [[0,-1],[1,0],[0,1],[-1,0]].map(([a,b])=>{
    const at=selPt(M,win,s.c[0]+a*s.u[0]+b*s.v[0],s.c[1]+a*s.u[1]+b*s.v[1]),c=selPt(M,win,...s.c);
    const al=a?linOf(mArr(M),s.v):linOf(mArr(M),s.u),ad=Math.hypot(al[0],al[1])||1,dx=at[0]-c[0],dy=at[1]-c[1],dd=Math.hypot(dx,dy)||1;
    return {at,along:[al[0]/ad,al[1]/ad],out:[dx/dd,dy/dd],half:dd};
  });
}
// the slant works between the picked shapes' own two outer edges across the handle's side (not the padded box), so the far edge
// stays exactly where it is and the near one moves by the drag: {lo: far edge's place along the outward way, h: the span}
function slantSpan(s,M,side,opp){
  const n=side.out;let lo=Infinity,hi=-Infinity;
  if(!s.old)for(const it of s.items){const q=selSamples(it.g);for(let i=0;i<q.length;i+=2){const p=P(M,...ap(it.h,q[i],q[i+1])),v=p[0]*n[0]+p[1]*n[1];if(v<lo)lo=v;if(v>hi)hi=v;}}
  if(!(hi-lo>=4)){lo=opp.at[0]*n[0]+opp.at[1]*n[1];hi=side.at[0]*n[0]+side.at[1]*n[1];}
  return {lo,h:hi-lo};
}
// ----- shapes made of corners: a rectangle, or a closed line or one-loop fill of few points (polygon, star, triangle, Corners)
const CORNER_MAX=72;  // a rounded rectangle has 68
function cornerish(g){
  if(g.e||g.mg||g.own)return false;
  if(g.k==='rect')return true;
  if(g.k==='line'){const p=g.p;return !!p&&p.length>=8&&p.length<=2*(CORNER_MAX+1)&&p[0]===p[p.length-2]&&p[1]===p[p.length-1];}
  if(g.k==='fill')return !!g.loops&&g.loops.length===1&&g.loops[0].length>=6&&g.loops[0].length<=2*CORNER_MAX;
  return false;
}
// the corners as the recipe stores them, flat, without the repeated first point of a closed line
function cornersOf(g){
  if(g.k==='rect'){
    const Bi=invA(Bm()),a=linOf(Bi,[g.F[0],g.F[1]]),b=linOf(Bi,[g.F[2],g.F[3]]),out=[];
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]])out.push(g.o[0]+x*a[0]+y*b[0],g.o[1]+x*a[1]+y*b[1]);
    return out;
  }
  return g.k==='line'?g.p.slice(0,g.p.length-2):g.loops[0].slice();
}
// the recipe on corners pts (flat): a rectangle becomes a line or a fill
function withCorners(g,pts){
  const o={...g};pts=pts.map(r3);
  if(g.k==='rect'){delete o.o;delete o.F;delete o.f;if(g.f){o.k='fill';o.loops=[pts];delete o.w;}else{o.k='line';o.p=pts.concat([pts[0],pts[1]]);}return o;}
  if(g.k==='line')o.p=pts.concat([pts[0],pts[1]]);else o.loops=[pts];
  return o;
}
// the corner dots of a lone picked shape made of corners (screen points)
function selDots(s,M,win){
  if(!s||s.old||s.items.length!==1||!cornerish(s.items[0].g))return [];
  const it=s.items[0],q=cornersOf(it.g),out=[];
  for(let i=0;i<q.length;i+=2)out.push(selPt(M,win,...ap(it.h,q[i],q[i+1])));
  return out;
}
// the picked dot, while it still means something
function selDotNow(){return selDot&&sel&&!sel.old&&sel.items.length===1&&sel.items[0].g===selDot.g?selDot:null;}
// the nearest edge of the lone picked shape to screen point p, within SEL_DOT and clear of every dot: {i (edge from corner i to i+1), at, d}
function selEdgeAt(s,M,p){
  const q=selDots(s,M),n=q.length;if(n<3)return null;
  let best=null;
  for(let i=0;i<n;i++){
    const a=q[i],b=q[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy||1;
    const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L)),at=[a[0]+t*dx,a[1]+t*dy],d=Math.hypot(p[0]-at[0],p[1]-at[1]);
    if(!best||d<best.d)best={i,at,d,t};
  }
  if(!best||best.d>SEL_DOT)return null;
  for(const c of q)if(Math.hypot(best.at[0]-c[0],best.at[1]-c[1])<=SEL_DOT)return null;
  return best;
}
// a corner added on edge e (from selEdgeAt) of the lone picked shape; the new corner is the picked dot. False (and a word) when refused
function selInsert(s,M,e){
  const it=s.items[0],pts=cornersOf(it.g);
  if(pts.length/2>=CORNER_MAX){say('That shape has as many corners as it can take.');return false;}
  let at=e.at;
  if(spiralOn()){const d=selDots(s,M,true),n=d.length,a=d[e.i],b=d[(e.i+1)%n];at=[a[0]+(b[0]-a[0])*e.t,a[1]+(b[1]-a[1])*e.t];}  // the same place in the window
  const y=ap(inv(it.h),...toGridM(M,...at));
  pts.splice(2*(e.i+1),0,y[0],y[1]);
  const ng=withCorners(it.g,pts),items=[{g:ng,h:it.h}];
  S.art=artWith(S.art,new Map([[it.g,ng]]));
  sel={items,...selBox(items,M),art:S.art};selDot={g:ng,i:e.i+1};return true;
}
// corner i taken away (three are the least a shape keeps)
function selRemoveCorner(s,M,i){
  const it=s.items[0],pts=cornersOf(it.g);
  if(pts.length/2<=3){say('A shape needs at least three corners.');return false;}
  pts.splice(2*i,2);
  const ng=withCorners(it.g,pts),items=[{g:ng,h:it.h}];
  S.art=artWith(S.art,new Map([[it.g,ng]]));
  sel={items,...selBox(items,M),art:S.art};selDot=null;return true;
}
// the map taking quad a (four [x,y]) to quad b, as a function of a point (the eight numbers solved by elimination)
function homog(a,b){
  const m=[];
  for(let i=0;i<4;i++){const [x,y]=a[i],[u,v]=b[i];m.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]);}
  for(let c=0;c<8;c++){
    let r=c;for(let i=c+1;i<8;i++)if(Math.abs(m[i][c])>Math.abs(m[r][c]))r=i;
    if(Math.abs(m[r][c])<1e-12)return null;
    [m[c],m[r]]=[m[r],m[c]];
    for(let i=0;i<8;i++)if(i!==c){const f=m[i][c]/m[c][c];if(f)for(let j=c;j<9;j++)m[i][j]-=f*m[c][j];}
  }
  const h=m.map((row,i)=>row[8]/row[i]);
  return (x,y)=>{const w=h[6]*x+h[7]*y+1;return [(h[0]*x+h[1]*y+h[2])/w,(h[3]*x+h[4]*y+h[5])/w];};
}
// every corner of a convex quad turns the same way (else the pull would fold the shape over itself)
function convexQuad(q){let sg=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],c=q[(i+2)%4],z=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
  if(Math.abs(z)<1e-9)return false;if(!sg)sg=Math.sign(z);else if(Math.sign(z)!==sg)return false;}return true;}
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
  const flatPoly=poly.flat(),inPoly=(x,y)=>polyHas(x,y,flatPoly);
  const seen=new Map(),units=new Set(),st=4*S.N;
  for(let y=y0;y<=y1+st;y+=st)for(let x=x0;x<=x1+st;x+=st)copiesIn(x,y,Math.min(x+st,x1),Math.min(y+st,y1),seen,units);
  const shown=new Set(shownLayers().map(L=>L.id)),Js=innerMaps(),best=new Map(),samples=new Map();
  for(const o of seen.values())for(const r of S.art){
    if(r.s!==o.s||r.g.hd||!shown.has(lyOf(r.g)))continue;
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
  const i=items.findIndex(it=>it.g===hit.g),grp=selExpand([hit]);   // a part of a group picks the whole group (I8 step 3)
  if(i>=0&&add){const out=new Set(grp.map(x=>x.g));items=items.filter(it=>!out.has(it.g));}else if(i<0)items.push(...grp);
  sel=items.length?{items,...selBox(items,M),art:S.art}:null;
}
// ----- the drag (from paintDown, paintMove and paintUp in 08b)
function selDown(g){
  const s0=selNow();selFr=selDisc()&&s0&&!s0.old?selFrameInfo(s0,spiralWin(s0.c)):null;
  selDown0(g);
  if(selFr&&drag&&drag.sel&&drag.sel.mode!=='lasso')drag.sel.fr=selFr;
}
var selFr=null;
function selDown0(g){
  const s=selNow(),shift=!!drag.shift,spv=spiralOn();let M=drag.M;
  // the Spiral view: the press is taken in the copy of the box nearest it, and the sums are done in a flat window at the box (07b)
  const sol=spv&&spiral.kind==='solid'&&drag.spAt;   // (a solid, 07c)
  if(spv){if(s)g=spNear(g,sol?solidSelRef(s,sol):s.c);drag.from=drag.last=drag.sp=g;M=drag.M=spiralWin(s?s.c:g);}
  let p=P(M,...g);const pt=spv?((spiral.kind==='disc'||sol)&&drag.spAt?drag.spAt:PT(M,...g)):p,pq=selFr?selEq(selFr,pt):p;   // pq: for the disc, the window place of the pixel pressed (sizing, turning, slanting work from it)   // p: where the press is in the window (for the sums); pt: the true place (for hitting handles)
  const start=s=>({items:s.items,old:s.old,c:s.c,u:s.u,v:s.v});
  const now=performance.now(),dbl=!!selLastTap&&now-selLastTap.t<=450&&Math.hypot(pt[0]-selLastTap.p[0],pt[1]-selLastTap.p[1])<=10;
  selLastTap={t:now,p:pt};selDot=null;
  if(s&&!shift){
    // a double press on a part of the picked group picks just that part (I8 step 3)
    if(dbl&&!s.old&&s.items.length>1&&s.items.every(it=>it.g.gi&&it.g.gi===s.items[0].g.gi)){
      const hit=selHit(p,M);
      if(hit&&s.items.some(it=>it.g===hit.g)){selLastTap=null;sel={items:[hit],...selBox([hit],M),art:S.art};syncSelBar();drag.sel={mode:'move',p,base:start(sel)};return;}
    }
    // a double press on a dot takes the corner away; on an edge it adds one (and a held second press places it)
    if(dbl&&!s.old){
      const dots=selDots(s,M);
      if(dots.length){
        selLastTap=null;
        let di=-1,dd=SEL_DOT;for(let i=0;i<dots.length;i++){const d=Math.hypot(pt[0]-dots[i][0],pt[1]-dots[i][1]);if(d<=dd){dd=d;di=i;}}
        if(di>=0){selRemoveCorner(s,M,di);drag.sel={mode:'none'};return;}
        const e=selEdgeAt(s,M,pt);
        if(e&&selInsert(s,M,e)){
          const ns=sel,i=e.i+1,at=P(M,...ap(ns.items[0].h,...cornersOf(ns.items[0].g).slice(2*i,2*i+2)));
          const q=selDots(ns,M,true);
          drag.sel={mode:'dot',p,base:start(ns),i,at,prev:q[(i+q.length-1)%q.length],st:{art:S.art}};return;
        }
        if(e){drag.sel={mode:'none'};return;}  // at the cap: said, nothing changed
      }
    }
    // a double press on picked words opens them again (08l), on letting go
    if(dbl&&!s.old&&selTextItem()){const hit=selHit(p,M);if(hit&&hit.g===s.items[0].g){selLastTap=null;drag.sel={mode:'none',text:s.items[0]};return;}}
    // a double press on a picked gradient fill opens it again: its handles and its look in the box (I16b)
    if(dbl&&!s.old&&selGradItem()){const hit=selHit(p,M);if(hit&&hit.g===s.items[0].g){selLastTap=null;drag.sel={mode:'none'};if(gradReopen(s.items[0]))gradReopenTap={t:now,p:pt};return;}}
    // hits are tested at the places drawn (true: pt); the sums use the window's places (cs, dots, sd with win = true; the same thing on the flat view)
    const tn=selTurnAt(s,M);
    if(Math.hypot(pt[0]-tn.at[0],pt[1]-tn.at[1])<=SEL_HANDLE+2){drag.sel={mode:'turn',p:selFr?pq:sol||pq,base:start(s),pc:P(M,...s.c)};return;}
    const cs=selCorners(s,M),dots=selDots(s,M),csW=spv?selCorners(s,M,true):cs,dotsW=spv?selDots(s,M,true):dots;
    // a dot and a box corner can lie close (a rectangle's corners): the nearer one wins
    let di=-1,dd=SEL_DOT;for(let i=0;i<dots.length;i++){const d=Math.hypot(pt[0]-dots[i][0],pt[1]-dots[i][1]);if(d<=dd){dd=d;di=i;}}
    let ci=-1,cd=SEL_HANDLE;for(let i=0;i<4;i++){const d=Math.hypot(pt[0]-cs[i][0],pt[1]-cs[i][1]);if(d<=cd){cd=d;ci=i;}}
    if(di>=0&&(ci<0||dd<=cd)){selDot={g:s.items[0].g,i:di};drag.sel={mode:'dot',p:pq,base:start(s),i:di,at:dotsW[di],prev:dotsW[(di+dots.length-1)%dots.length]};return;}
    if(ci>=0){
      if(drag.alt&&!s.old){
        if(s.items.every(it=>cornerish(it.g))){drag.sel={mode:'pull',p:pq,base:start(s),i:ci,corners:csW};return;}
        say('Alt+drag pulls one corner of shapes made of corners, such as polygons and rectangles.');
      }
      drag.sel={mode:'scale',p:pq,base:start(s),corner:csW[ci],pivot:csW[(ci+2)%4]};return;
    }
    const sd=selSides(s,M),sdW=spv?selSides(s,M,true):sd;
    for(let i=0;i<4;i++)if(Math.hypot(pt[0]-sd[i].at[0],pt[1]-sd[i].at[1])<=SEL_HANDLE){drag.sel={mode:'slant',p:pq,base:start(s),side:sdW[i],...slantSpan(s,M,sdW[i],sdW[(i+2)%4])};return;}
    if(selInside(s,M,pq)){drag.sel={mode:'move',p,base:start(s)};return;}
  }
  if(selBy==='lasso'&&paintLayer()!==0&&!shift){sel=null;drag.sel={mode:'lasso',pts:[p],tpts:[pt]};return;}
  if(spv){solid.pin=null;const h=spdRepick(g);if(h!==g){g=drag.from=drag.last=drag.sp=h;M=drag.M=spiralWin(g);p=P(M,...g);}}   // (the disc and the solids: a new pick is put where the pointer is)
  selTap(p,M,shift);
  // a new pick on the Spiral view: the window moves to the picked thing (the box is made again there) and stays there for the drag
  if(spv&&sel&&!sel.old){M=drag.M=spiralWin(sel.c);sel={...sel,...selBox(sel.items,M)};}
  syncSelBar();
  // a press on a stroke picks it and moves it straight away
  if(sel&&!shift)drag.sel={mode:'move',p:P(M,...g),base:start(sel)};else drag.sel={mode:'none'};
}
function selMove(g){
  g=spdHeld(g);const d=drag.sel,M=drag.M;let q=P(M,...g);if(!d||d.mode==='none')return;
  if(hover&&spiralOn()&&spiral.kind==='solid')q=solidPull(M,g,d.mode,hover);
  if(d.fr&&hover&&d.mode!=='move'&&d.mode!=='lasso')q=selEq(d.fr,hover);   // (the disc: the pointer's pixel, in the window)
  if(d.mode==='lasso'){const l=d.pts[d.pts.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>=3){d.pts.push(q);if(d.tpts)d.tpts.push(spiral.kind==='solid'&&hover?hover:PT(M,...g));}return;}
  const Ma=mArr(M),st=d.st||drag.start;
  if(d.mode==='slant'){
    // the side slides along itself by the drag's part along it (Ctrl: and out or in by the part across); the opposite side stays
    const sd=d.side,n=sd.out,t=sd.along,dx=q[0]-d.p[0],dy=q[1]-d.p[1],along=dx*t[0]+dy*t[1],across=drag.ctrl?dx*n[0]+dy*n[1]:0;
    const h=d.h,w=[along*t[0]+across*n[0],along*t[1]+across*n[1]],po=d.lo;
    const Sc=[1+w[0]*n[0]/h,w[1]*n[0]/h,w[0]*n[1]/h,1+w[1]*n[1]/h,-w[0]*po/h,-w[1]*po/h];
    selApply(comp(invA(Ma),comp(Sc,Ma)),d.base,st,d,true);return;
  }
  if(d.mode==='pull'){
    // the other three corners stay; the shape follows by the map taking the old box to the new one
    const gc=d.corners.map(c=>toGridM(M,...c)),to=gc.map(c=>c.slice()),i=d.i;
    to[i]=toGridM(M,d.corners[i][0]+q[0]-d.p[0],d.corners[i][1]+q[1]-d.p[1]);
    if(!convexQuad(to))return;
    const H=homog(gc,to);if(!H)return;
    selApplyMap(it=>{const g=it.g.k==='rect'?withCorners(it.g,cornersOf(it.g)):it.g,o={...g},h=it.h,hi=inv(h);
      const mv=p=>{const r=new Array(p.length);for(let j=0;j<p.length;j+=2){const x=ap(h,p[j],p[j+1]),y=ap(hi,...H(x[0],x[1]));r[j]=r3(y[0]);r[j+1]=r3(y[1]);}return r;};
      if(o.p)o.p=mv(o.p);if(o.loops)o.loops=o.loops.map(mv);if(o.gr)o.gr=mv(o.gr);return o;},null,d.base,st,d);
    return;
  }
  if(d.mode==='dot'){
    let at=[d.at[0]+q[0]-d.p[0],d.at[1]+q[1]-d.p[1]];
    if(drag.shift){const pv=d.prev,dx=at[0]-pv[0],dy=at[1]-pv[1],r=Math.hypot(dx,dy),a=Math.round(Math.atan2(dy,dx)/(Math.PI/12))*(Math.PI/12);at=[pv[0]+r*Math.cos(a),pv[1]+r*Math.sin(a)];}
    const to=toGridM(M,...at),i=d.i;
    selApplyMap(it=>{const pts=cornersOf(it.g),y=ap(inv(it.h),...to);pts[2*i]=y[0];pts[2*i+1]=y[1];return withCorners(it.g,pts);},null,d.base,st,d);
    if(selDot)selDot.g=sel.items[0].g;
    return;
  }
  let Sc;
  if(d.mode==='move')Sc=[1,0,0,1,q[0]-d.p[0],q[1]-d.p[1]];
  else if(d.mode==='scale'){
    const P0=d.pivot,vx=d.corner[0]-P0[0],vy=d.corner[1]-P0[1],L2=vx*vx+vy*vy||1;
    let k=Math.max(0.05,((q[0]-P0[0])*vx+(q[1]-P0[1])*vy)/L2);
    Sc=[k,0,0,k,P0[0]*(1-k),P0[1]*(1-k)];
  }else{
    let a=Math.atan2(q[1]-d.pc[1],q[0]-d.pc[0])-Math.atan2(d.p[1]-d.pc[1],d.p[0]-d.pc[0]);
    if(drag.shift)a=Math.round(a/(Math.PI/12))*(Math.PI/12);
    const c=Math.cos(a),s=Math.sin(a),[x,y]=d.pc;Sc=[c,s,-s,c,x-c*x+s*y,y-s*x-c*y];
  }
  selApply(comp(invA(Ma),comp(Sc,Ma)),d.base,st,d);
  if(sel&&spiralOn()&&spiral.kind==='solid')spiralWin(sel.c);   // (a solid: the pin goes along)
  if(spiralOn()&&spiral.kind==='disc'&&sel&&!sel.old)spdWin(sel.c);   // (the Disc: the pin follows the object a step at a time, never one long line across a doubled corner)
}
// the selection moved by A (grid units, from where the drag started)
// d (a drag): the moved strokes are kept live at the end of the list while dragging (drawn on their own over the ready
// pictures, which then need no redrawing per frame) and put back in their places on letting go (selUp)
// the copies of each lattice unit (copiesIn, 08b), kept for the length of one drag: the tile cannot change while strokes are moved
var unitOwners=null;
function selApply(A,b,start,d,fresh){
  if(!d)return selApply1(A,b,start,d,fresh);
  try{unitOwners=d.owners||(d.owners=new Map());return selApply1(A,b,start,d,fresh);}finally{unitOwners=null;}
}
function selApply1(A,b,start,d,fresh){
  const box={c:ap(A,...b.c),u:linOf(A,b.u),v:linOf(A,b.v)};
  if(b.old){
    const T=comp(invA(b.old.t),comp(A,b.old.t));oldMove={s:b.old.s,T};sel={old:b.old,...box};
    if(drag)drag.oldT=T;return;
  }
  selApplyMap(it=>{const o=affineRecipe(it.g,comp(invA(it.h),comp(A,it.h)));delete o.fill;return o;},fresh?null:box,b,start,d);
}
// the same from a function: fn(it) gives the picked stroke's new recipe (a new object each time); box null = the box round the result
function selApplyMap(fn,box,b,start,d){
  const map=new Map();for(const it of b.items)map.set(it.g,fn(it));
  if(d&&d.live===undefined){let w=0;for(const it of b.items){let n=0;for(const r of start.art)if(r.g===it.g)n++;w+=n*pointsOf(it.g);}d.live=w<=SEL_LIVE;}
  // a small selection is drawn afresh on its own layer each frame; a big one goes back into the list (patchUp redraws its patches)
  if(d&&d.live){
    if(!d.rest){const gone=new Map();for(const it of b.items)gone.set(it.g,null);d.rest=artWith(start.art,gone);}
    const live=[];for(const g of map.values()){g.live=true;for(const r of recordsFor(g))live.push(r);}
    S.art=d.rest.concat(live);d.map=map;
  }else S.art=artWith(start.art,map);
  const items=b.items.map(it=>({g:map.get(it.g),h:it.h}));
  sel={items,...(box||selBox(items,drag?drag.M:selWin())),art:S.art};
}
function selUp(d){
  const ds=d.sel;
  if(ds.text){textReopen(ds.text);return;}
  // the moved strokes go back into their places in the list, settled
  if(ds.map){const fin=new Map();for(const [g0,g] of ds.map){const o={...g};delete o.live;fin.set(g0,o);}
    try{unitOwners=d.owners||null;S.art=artWith((ds.st||d.start).art,fin);}finally{unitOwners=null;}sel={...sel,items:sel.items.map(it=>{for(const [g0,g] of ds.map)if(g===it.g)return {g:fin.get(g0),h:it.h};return it;}),art:S.art};
    if(selDot&&ds.mode==='dot')selDot={g:sel.items[0].g,i:selDot.i};}
  if(ds.mode==='lasso'){if(ds.pts.length>2){const items=selExpand(selLasso(ds.pts,d.M));sel=items.length?{items,...selBox(items,d.M),art:S.art}:null;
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
  if(e.key==='Escape'&&s){if(selDotNow()){selDot=null;redraw();return true;}selClear();return true;}
  if(!s)return false;
  if(e.key==='Delete'||e.key==='Backspace'){
    if(selDotNow()){const before=copy(S);selRemoveCorner(s,selWin(),selDot.i);if(changed(before))remember(before);refresh();syncSelBar();return true;}
    selDelete();return true;}
  const step=e.shiftKey?10:1,dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!dir)return false;
  const M=selWin(),Ma=mArr(M),before=copy(S),A=comp(invA(Ma),comp([1,0,0,1,dir[0]*step,dir[1]*step],Ma));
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
  selNew=null;
  if(spiralOn())M=selDisc()&&drag&&drag.sel&&drag.sel.fr&&drag.M?drag.M:selWin();   // (the Disc: while the frame is being dragged, the window fixed at the press)
  // the Spiral view: the box is drawn bent (selBoxPath); on the Disc it is a flat frame (selFlat)
  const look=(p,dash)=>{c.setLineDash([]);c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=3;c.stroke(p);c.setLineDash(dash);c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke(p);c.setLineDash([]);};
  if(drag&&drag.sel&&drag.sel.mode==='lasso'){const p=new Path2D(),q=drag.sel.tpts||drag.sel.pts;p.moveTo(...q[0]);for(const x of q)p.lineTo(...x);look(p,[5,4]);return;}
  const s=selNow();if(!s)return;
  const cs=selCorners(s,M),tn=selTurnAt(s,M),box=selBoxPath(s,M);
  box.moveTo(...tn.top);box.lineTo(...tn.at);look(box,[6,4]);
  const h=new Path2D();for(const [x,y] of cs){h.rect(x-4.5,y-4.5,9,9);}
  for(const sd of selSides(s,M)){const [x,y]=sd.at;h.rect(x-3,y-3,6,6);}
  h.moveTo(tn.at[0]+6,tn.at[1]);h.arc(tn.at[0],tn.at[1],6,0,2*Math.PI);
  c.fillStyle='#fff';c.fill(h);c.lineWidth=1.5;c.strokeStyle='rgba(0,0,0,.6)';c.stroke(h);
  // the corners of a lone shape made of corners: round dots (the accent colour, white edge)
  const dots=selDots(s,M);
  if(dots.length){
    const on=getComputedStyle(document.documentElement).getPropertyValue('--on').trim()||'#2e86de',pk=selDotNow(),d=new Path2D();
    dots.forEach(([x,y],i)=>{if(!pk||pk.i!==i){d.moveTo(x+4.5,y);d.arc(x,y,4.5,0,2*Math.PI);}});
    c.fillStyle=on;c.fill(d);c.lineWidth=1.8;c.strokeStyle='#fff';c.stroke(d);
    if(pk&&dots[pk.i]){const [x,y]=dots[pk.i],r=new Path2D();r.moveTo(x+7.5,y);r.arc(x,y,7.5,0,2*Math.PI);
      c.fillStyle=on;c.fill(r);c.lineWidth=2.5;c.strokeStyle='#111';c.stroke(r);c.lineWidth=1.2;c.strokeStyle='#fff';c.beginPath();c.arc(x,y,5.4,0,2*Math.PI);c.stroke();}
    // where a double press would add a corner: a small hollow dot (only while pointing, not dragging)
    if(!drag&&hover&&dots.length<=72){const e=selEdgeAt(s,M,hover);if(e){selNew=e.at;
      const r=new Path2D();r.moveTo(e.at[0]+4,e.at[1]);r.arc(e.at[0],e.at[1],4,0,2*Math.PI);
      c.fillStyle='rgba(255,255,255,.35)';c.fill(r);c.lineWidth=1.8;c.strokeStyle=on;c.stroke(r);}}
    if(!selDotSaid){selDotSaid=true;say('Double-click the edge to add a corner. Double-click a corner, or pick it and press Delete, to take it away.');}
  }
}
// the little add-a-corner dot follows the pointer: draw again when it appears, moves or goes
function selHover(at){
  const s=selNow(),e=s&&at&&!s.old?selEdgeAt(s,selWin(),at):null,p=e?e.at:null;
  if(!p&&!selNew)return;
  if(p&&selNew&&Math.hypot(p[0]-selNew[0],p[1]-selNew[1])<0.5)return;
  redraw();
}
// the pointer's look over the box: move, resize or turn
function selCursor(at){
  const s=selNow();if(!s||!at)return 'crosshair';const M=selWin(),tn=selTurnAt(s,M);
  if(Math.hypot(at[0]-tn.at[0],at[1]-tn.at[1])<=SEL_HANDLE+2)return 'grab';
  const dots=selDots(s,M);for(const d of dots)if(Math.hypot(at[0]-d[0],at[1]-d[1])<=SEL_DOT)return 'pointer';
  if(dots.length&&selEdgeAt(s,M,at))return 'cell';
  const cs=selCorners(s,M);for(let i=0;i<4;i++)if(Math.hypot(at[0]-cs[i][0],at[1]-cs[i][1])<=SEL_HANDLE)return selAlt&&!s.old?'crosshair':i%2?'nesw-resize':'nwse-resize';
  const sd=selSides(s,M);for(let i=0;i<4;i++)if(Math.hypot(at[0]-sd[i].at[0],at[1]-sd[i].at[1])<=SEL_HANDLE)return i%2?'ns-resize':'ew-resize';
  return selInside(s,M,selDisc()?selEq(selFrameInfo(s,M),at):spiralOn()?P(M,...selGridAt(s,at)):at)?'move':'crosshair';
}
// the bar: Delete only with something picked; the Tap / Lasso switch
// the picked pattern strokes (P9d: their brush can be changed)
// the picked thing when it is one gradient fill (Edit gradient, double press)
function selGradItem(){const s=selNow();return s&&!s.old&&s.items.length===1&&s.items[0].g.k==='fill'&&s.items[0].g.gr?s.items[0]:null;}
function selPatterns(){const s=selNow();return s&&!s.old?s.items.filter(it=>it.g.mg==='pat'):[];}
// the line added to the Select hint while a whole group is picked
function selGroupHint(){const s=selNow();return s&&!s.old&&s.items.length>1&&s.items.every(it=>it.g.gi&&it.g.gi===s.items[0].g.gi)?' Double-click a group to pick one part.'
  :selGradItem()?' Double-click inside the gradient (or Edit gradient) to change it again.'
  :selTextItem()?'. Double-click the words (or Edit text) to change them.':'';}
function syncSelBar(){
  const b=document.getElementById('selDel');if(!b)return;
  b.disabled=!selNow();
  for(const id of ['selCut','selCopy','selDup']){const c=document.getElementById(id);if(c)c.disabled=!sel||!!sel.old;}
  const hint=document.getElementById('paintHint');
  if(hint&&paintTool==='select'&&!hint.hidden&&hint.dataset.base!==undefined)hint.textContent=hint.dataset.base+selGroupHint();
  if(typeof objSelSync==='function')objSelSync();
  if(typeof stackSync==='function')stackSync();
  const pb=document.getElementById('selBrush');if(pb)pb.hidden=!(paintTool==='select'&&selPatterns().length);
  const sg=document.getElementById('selGrad');if(sg)sg.hidden=!(paintTool==='select'&&selGradItem());
  const st=document.getElementById('selText');if(st)st.hidden=!(paintTool==='select'&&selTextItem());
  for(const x of document.querySelectorAll('[data-selby]'))pressed(x,x.dataset.selby===selBy);
}
