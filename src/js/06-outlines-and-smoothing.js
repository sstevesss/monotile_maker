// ---------- outlines and smoothing ----------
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
    const raw=pts;pts=pts.slice();
    for(let it=0;it<smooth;it++)pts=pts.map((p,i)=>{if(fixed[i])return p;const a=pts[(i+n-1)%n],c=pts[(i+1)%n];
      return [(a[0]+2*p[0]+c[0])/4,(a[1]+2*p[1]+c[1])/4];});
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

