// ---------- outlines and smoothing ----------
// A new tile's edge is drawn smoothed this many times (the slider Smooth edges), so a push does not show the cells' steps.
// Anything saved keeps the number it was made with, and one saved without a number means 0 (openProject, 16).
// var and a function: openProject and the start-up code ask early. (window.smoothStart: the checks' recordings start at 0.)
var SMOOTH_START=8;
function smoothNew(){return window.smoothStart??SMOOTH_START;}
// Vertices where three or more tiles meet stay fixed; the rest are averaged along the edge.
// Both neighbours see the same edge, so smoothed tiles still fit exactly.
function outline(s,smooth){
  const next=new Map(),me={s,t:I},mine=(x,y)=>is(owner(x,y),me);
  const add=(a,b)=>{const k=a+'';if(!next.has(k))next.set(k,[]);next.get(k).push(b);};
  for(const [x,y] of tilePixels(s))GRID.boundary(x,y,mine,add);
  const junction=([x,y])=>{
    const q=GRID.around(x,y).map(p=>{const o=owner(...p);return o.s+':'+o.t;});
    let cuts=0;for(let i=0;i<q.length;i++)if(q[i]!==q[(i+1)%q.length])cuts++;
    return cuts>2;
  };
  const loops=[];
  while(next.size){
    const first=next.keys().next().value;let k=first,pts=[];
    do{const list=next.get(k),b=list.pop();if(!list.length)next.delete(k);pts.push(b);k=b+'';}while(k!==first);
    const fixed=pts.map(junction),n=pts.length;
    const raw=pts;pts=smoothed(raw,fixed,smooth);
    // chord = where each point would sit if the edge between two junctions were straight
    const chord=pts.slice(),js=[...pts.keys()].filter(i=>fixed[i]);
    js.forEach((j,x)=>{const end=js[(x+1)%js.length],len=mod(end-j,n)||n;
      for(let i=1;i<len;i++){const f=i/len;chord[(j+i)%n]=[pts[j][0]*(1-f)+pts[end][0]*f,pts[j][1]*(1-f)+pts[end][1]*f];}});
    // an edge whose pixels never stray far from the straight line between its ends is drawn straight
    if($('straight').checked){
      const m=basis(0),to=p=>[m.a*p[0]+m.c*p[1],m.b*p[0]+m.d*p[1]];
      js.forEach((j,x)=>{const end=js[(x+1)%js.length],len=mod(end-j,n)||n,a=to(raw[j]),b=to(raw[end]);
        const vx=b[0]-a[0],vy=b[1]-a[1],L=vx*vx+vy*vy;
        for(let i=1;i<len;i++){const q=to(raw[(j+i)%n]),t=L?Math.max(0,Math.min(1,((q[0]-a[0])*vx+(q[1]-a[1])*vy)/L)):0;
          if(Math.hypot(q[0]-a[0]-t*vx,q[1]-a[1]-t*vy)>1.25)return;}
        for(let i=1;i<len;i++)pts[(j+i)%n]=chord[(j+i)%n];});
    }
    loops.push({pts,chord,raw,js}); // raw: before smoothing; js: junctions, where three or more tiles meet
  }
  return loops;
}
// every point but the fixed ones moved `times` times towards the middle of its two neighbours. This runs in every frame of
// a push, so it works in two flat lists and makes the points once, at the end (a fixed point stays the very same one).
function smoothed(raw,fixed,times){
  if(!times)return raw.slice();
  const n=raw.length;let a=new Float64Array(2*n),b=new Float64Array(2*n);
  for(let i=0;i<n;i++){a[2*i]=raw[i][0];a[2*i+1]=raw[i][1];}
  b.set(a);
  const free=[];for(let i=0;i<n;i++)if(!fixed[i])free.push(i);
  for(let it=0;it<times;it++){
    for(const i of free){const p=2*i,l=i?p-2:2*n-2,r=i<n-1?p+2:0;
      b[p]=(a[l]+2*a[p]+a[r])/4;b[p+1]=(a[l+1]+2*a[p+1]+a[r+1])/4;}
    const t=a;a=b;b=t;
  }
  return raw.map((p,i)=>fixed[i]?p:[a[2*i],a[2*i+1]]);
}
let cache=null;
// with a curve in use (Curves, 11c) the outline is the curve's
const shapes=()=>cache||(cache=curveShapes()||outlinesNow());
// Tracing is slow and most clicks leave every cell as it was: the last outlines are kept with all they were made from, and
// given back (the very same list) while nothing of that differs. Entries of S.h are replaced, never edited in place.
let outlineMemo=null;
function outlinesNow(){
  if(G.fixed)return FIXED.shapes();  // exact shapes (02d): the same polygons every time
  const smooth=val('smooth'),straight=$('straight').checked,b=straight?basis(0):null;
  const key=[S.N,S.sym,S.count,smooth,straight,b?[b.a,b.b,b.c,b.d]:''].join(),m=outlineMemo;
  if(m&&m.key===key&&m.s.length===S.s.length){
    let k=0;const n=S.s.length;while(k<n&&S.s[k]===m.s[k]&&S.h[k]===m.h[k])k++;
    if(k===n)return m.out;
  }
  const out=[...Array(S.count).keys()].map(s=>outline(s,smooth));
  outlineMemo={key,s:S.s.slice(),h:S.h.slice(),out};return out;
}
const refresh=()=>{$('family').value=untouched()?family.name:'';cache=null;photoRefill();autosave();redraw();if(document.body.matches('.one,.two-mode'))showMode();syncControls();showMagicBox();mineSync();};
const pathOf=lists=>{const p=new Path2D();for(const l of lists){l.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();}return p;};

