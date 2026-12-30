// ---------- Phase 23 step 1: the Solid view (the flat pattern round a Platonic solid) ----------
// A fifth way of bending, spiral.kind 'solid' (07b). A press on the solid uses the tool in hand (step 2: a chart of the drag, below),
// a press beside it turns it. The design, S, Undo and the exports of the flat tile do not know about the solid.
// Plans: reviews/23-solids-step1-plan.md and 23-solids-step2-plan.md, the why: reviews/23-solids-plan.md.
// Which repeats go round which solid: B. G. Thomas and M. A. Hann, "Fundamental Principles Governing the Patterning of Polyhedra",
// IASDR conference, Hong Kong. The dodecahedron, by way of the icosahedron inside it: B. G. Thomas and M. A. Hann, "Patterning by
// Projection: Tiling the Dodecahedron and other Solids", Bridges 2008, pages 101-108,
// https://archive.bridgesmathart.org/2008/bridges2008-101.html (no code came from either).
//
// How it works: each face of the solid is a triangle or square of the flat pattern whose corners are turning points of the right
// order. Going from face to face (unfolding) the pattern carries on as in the flat view; where the faces close up again, the two
// places differ by a symmetry of the pattern (the map T of that edge), so nothing breaks. Seen from straight in front every face
// is a plain stretch of the flat pattern, so each face is one flat picture (render) stretched on by the graphics card.
var solid={turns:null,turnsKey:null,plans:{},cur:null,curKey:null,gl:null,tex:null,soft:false,miss:0,noSnap:false,sig:'',made:0,none:false};
// the solids: corners (radius 1), faces with their corners in the one turning sense for which cross(1-0, 2-0) points outward (seen
// from outside they run clockwise on a screen whose y points down, so the pattern is not mirrored), and the turn order a corner needs
var solidShapes=null;
const SOLID_NAMES={tetra:'tetrahedron',cube:'cube',octa:'octahedron',icosa:'icosahedron',dodeca:'dodecahedron'};
const SOLID_NEED={tetra:2,cube:4,octa:3,icosa:6,dodeca:6},SOLID_TURN_NAMES={2:'half',3:'third',4:'quarter',6:'sixth'};
const SOLID_WISH={tetra:24,cube:24,octa:24,icosa:60,dodeca:60},SOLID_MIN={tetra:12,cube:12,octa:12,icosa:20,dodeca:20},SOLID_MAX=240,SOLID_STRETCH=1.10;
const SOLID_FIT=0.98;
// the turn each solid starts with (a quaternion, as the Ball's): three faces or more in sight and no face seen edge-on
function solidStart(id){
  const [yaw,tilt]={tetra:[-2.24,0.61],cube:[0.66,0.48],octa:[0.3,0.3],icosa:[0.28,0.36],dodeca:[0.28,0.36]}[id]||[0.3,0.45];
  const a=[Math.cos(-yaw/2),0,Math.sin(-yaw/2),0],b=[Math.cos(tilt/2),Math.sin(tilt/2),0,0];return solidQMul(a,b);
}
function solidQMul([w,x,y,z],[w2,x2,y2,z2]){return [w*w2-x*x2-y*y2-z*z2,w*x2+x*w2+y*z2-z*y2,w*y2-x*z2+y*w2+z*x2,w*z2+x*y2-y*x2+z*w2];}
const sdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],scross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
  ssub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],sunit=a=>{const l=Math.hypot(a[0],a[1],a[2]);return [a[0]/l,a[1]/l,a[2]/l];};
function solidShape(id){
  if(!solidShapes){
    const tris=V=>{let min=1e9;for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)min=Math.min(min,Math.hypot(...ssub(V[i],V[j])));
      const near=(i,j)=>Math.abs(Math.hypot(...ssub(V[i],V[j]))-min)<1e-6,F=[];
      for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++)for(let k=j+1;k<V.length;k++)if(near(i,j)&&near(j,k)&&near(i,k)){
        F.push(sdot(scross(ssub(V[j],V[i]),ssub(V[k],V[i])),V[i])>0?[i,j,k]:[i,k,j]);}
      return F;};
    const T=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(sunit),O=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],
      g=(1+Math.sqrt(5))/2,I0=[];
    for(const s of [1,-1])for(const t of [1,-1])I0.push([0,s,t*g],[s,t*g,0],[t*g,0,s]);
    const Ic=I0.map(sunit),C=[];for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])C.push(sunit([x,y,z]));
    const CF=[];for(let a=0;a<3;a++)for(const s of [-1,1]){const u=[0,0,0],w=[0,0,0];u[(a+1)%3]=1;w[(a+2)%3]=1;
      CF.push(C.map((v,i)=>i).filter(i=>C[i][a]*s>0).sort((i,j)=>s*(Math.atan2(sdot(C[i],w),sdot(C[i],u))-Math.atan2(sdot(C[j],w),sdot(C[j],u)))));}
    solidShapes={tetra:{V:T,F:tris(T)},cube:{V:C,F:CF},octa:{V:O,F:tris(O)},icosa:{V:Ic,F:tris(Ic)}};
  }
  return solidShapes[id==='dodeca'?'icosa':id];
}
// --- the pattern's turning points ------------------------------------------------------------------------------------------------
// every operation of the pattern that keeps the side up (with the kaleidoscopes' inner turns)
function solidOps(){return G.inner&&S.count===1?G.ops.flatMap(o=>innerMaps().map(j=>comp(o,j))):G.ops;}
const solidPtKey=(x,y)=>Math.round(x*6)+','+Math.round(y*6);
// the turning points within two repeats of the start: {x, y, o: the greatest order}. Exact shapes, strips: none
function solidTurns(){
  const key=[G,S.count,G.inner?S.h:0];
  if(solid.turnsKey&&key.every((v,i)=>v===solid.turnsKey[i]))return solid.turns;
  const out=new Map(),W=G.W,H=G.H,gcd=(a,b)=>b?gcd(b,a%b):a;
  if(!G.fixed&&!G.strip)for(const o of solidOps()){
    if(o[0]*o[3]-o[1]*o[2]!==1)continue;const n={'-2':2,'-1':3,0:4,1:6}[o[0]+o[3]];if(!n)continue;
    const a=1-o[0],b=-o[2],c=-o[1],d=1-o[3],D=a*d-b*c;
    for(let m=-4;m<=4;m++)for(let k=-4;k<=4;k++){
      const e=o[4]+m*W,f=o[5]+k*H,x=(d*e-b*f)/D,y=(-c*e+a*f)/D;if(x<-2*W||x>2*W||y<-2*H||y>2*H)continue;
      const id=solidPtKey(x,y),p=out.get(id);out.set(id,{x,y,o:p?p.o*n/gcd(p.o,n):n});}
  }
  solid.turnsKey=key;return solid.turns=[...out.values()].sort((p,q)=>p.y-q.y||p.x-q.x);
}
// the area of one tile where a cell edge is 1
function solidTileArea(){const B=basis(0);return G.W*G.H*Math.abs(B.a*B.d-B.b*B.c)/(G.ops.length*S.count);}
// how much the lattice triangle A B C is stretched to become a face (equilateral, or half a square): {k: 1 = not at all, D: twice its area}
function solidStretchOf(M,A,B,C,quad){
  const u=[M.a*(B.x-A.x)+M.c*(B.y-A.y),M.b*(B.x-A.x)+M.d*(B.y-A.y)],v=[M.a*(C.x-A.x)+M.c*(C.y-A.y),M.b*(C.x-A.x)+M.d*(C.y-A.y)],h=quad?[0,1]:[0.5,Math.sqrt(3)/2];
  const D=u[0]*v[1]-u[1]*v[0];if(!(D>1e-9))return null;
  const i=[v[1]/D,-v[0]/D,-u[1]/D,u[0]/D],J=[i[0]+h[0]*i[2],i[1]+h[0]*i[3],h[1]*i[2],h[1]*i[3]],s=J[0]*J[0]+J[1]*J[1]+J[2]*J[2]+J[3]*J[3],d=Math.abs(J[0]*J[3]-J[1]*J[2]),q=Math.sqrt(Math.max(0,s*s/4-d*d));
  return {k:Math.sqrt((s/2+q)/(s/2-q)),D};
}
// the sizes a solid can be had in: [{n: tiles on it, k: stretch, A, B, C}], fewest first. Exact ones only if there are any
function solidPlans(id){
  const base=id==='dodeca'?'icosa':id;
  if(G.fixed||G.strip)return [];
  const key=[G,S.count,G.inner?S.h:0,angle(),stretch()];
  const c=solid.plans[id];if(c&&c.key.every((v,i)=>v===key[i]))return c.list;
  const all=solidTurns(),need=SOLID_NEED[id],pts=all.filter(p=>p.o%need===0),set=new Set(pts.map(p=>solidPtKey(p.x,p.y))),best=new Map();
  if(pts.length){
    const quad=base==='cube',nf=solidShape(base).F.length,M=basis(0),ta=solidTileArea(),det=M.a*M.d-M.b*M.c,
      // the turn by 90 (cube) or 60 degrees, written in the lattice
      th=(quad?90:60)*Math.PI/180,co=Math.cos(th),si=Math.sin(th),R=[co*M.a-si*M.b,si*M.a+co*M.b,co*M.c-si*M.d,si*M.c+co*M.d],
      L=[(M.d*R[0]-M.c*R[1])/det,(-M.b*R[0]+M.a*R[1])/det,(M.d*R[2]-M.c*R[3])/det,(-M.b*R[2]+M.a*R[3])/det];
    // one of each kind of turning point as the first corner, those near the middle of the tile
    const mid=pts.slice().sort((a,b)=>Math.hypot(a.x-G.W/2,a.y-G.H/2)-Math.hypot(b.x-G.W/2,b.y-G.H/2)||a.y-b.y||a.x-b.x),first=new Map();
    for(const p of mid){const k=solidPtKey(mod(p.x,G.W),mod(p.y,G.H));if(!first.has(k))first.set(k,p);}
    const faces=(quad?6:nf/2)/ta;
    const take=(A,B,C)=>{const r=solidStretchOf(M,A,B,C,quad);if(!r||r.k>SOLID_STRETCH)return;
      const tiles=faces*r.D,n=Math.round(tiles);if(Math.abs(tiles-n)>1e-6||n<SOLID_MIN[id]||n>SOLID_MAX)return;
      const k=r.k<1+1e-6?1:r.k,b=best.get(n);if(!b||k<b.k-1e-9)best.set(n,{n,k,A,B,C});};
    for(const A of first.values())for(const B of pts){if(B===A)continue;
      if(base==='tetra'){for(const C of pts)if(C!==A&&C!==B)take(A,B,C);continue;}
      const dx=B.x-A.x,dy=B.y-A.y,C={x:A.x+L[0]*dx+L[2]*dy,y:A.y+L[1]*dx+L[3]*dy};
      if(set.has(solidPtKey(C.x,C.y)))take(A,B,C);}
  }
  let list=[...best.values()].sort((a,b)=>a.n-b.n);
  if(list.some(p=>p.k===1))list=list.filter(p=>p.k===1);
  solid.plans[id]={key,list};return list;
}
function solidFits(id){return solidPlans(id).length>0;}
// (one that needs no stretching, if there is one: a quarter-turn pattern starts on the cube, not a stretched tetrahedron)
function solidAny(){return SP_SOLIDS.find(id=>solidFits(id)&&solidPlans(id)[0].k===1)||SP_SOLIDS.find(solidFits)||null;}
// why a solid does not fit, in one sentence
function solidWhy(id){
  const name=SOLID_NAMES[id],need=SOLID_NEED[id];
  if(G.fixed)return 'These exact shapes cannot go on a solid yet.';
  const have=[...new Set(solidTurns().map(p=>p.o))].sort((a,b)=>a-b);
  if(!have.length)return `The ${name} needs ${SOLID_TURN_NAMES[need]} turns, and this pattern only slides or flips.`;
  if(!have.some(o=>o%need===0)){const l=have.map(o=>SOLID_TURN_NAMES[o]),t=l.length>1?l.slice(0,-1).join(', ')+' and '+l[l.length-1]:l[0];
    return `The ${name} needs ${SOLID_TURN_NAMES[need]} turns, and this pattern has only ${t} turns.`;}
  return `The ${name} would stretch this pattern too much. A different Angle or Stretch may suit it.`;
}
// the line in the bar when nothing fits
function solidNoneText(){
  if(G.fixed)return 'These exact shapes cannot go on a solid yet.';
  return solidTurns().length?'No solid fits this pattern as it is shaped.':'This pattern never turns, so it cannot go round a corner.';
}
// the chosen solid and size, kept good for the design on screen (from spFix). false: nothing fits
function solidFix(){
  if(!spiral.so||!solidFits(spiral.so)){const id=solidAny();if(!id)return false;const was=spiral.so;spiral.so=id;if(was)spiral.o=solidStart(id);}
  return true;
}
function solidSize(){
  const l=solidPlans(spiral.so),want=spiral.st2||SOLID_WISH[spiral.so];let best=l[0];
  for(const p of l)if(Math.abs(p.n-want)<Math.abs(best.n-want))best=p;
  return best;
}
function solidStep(d){
  const l=solidPlans(spiral.so),i=l.indexOf(solidSize()),p=l[i+d];if(!p)return false;spiral.st2=p.n;return true;
}
function solidPick(id){
  if(!solidFits(id)){say(solidWhy(id));return false;}
  if(spiral.so!==id){spiral.so=id;spiral.st2=null;spiral.o=solidStart(id);}
  return true;
}
// --- the faces, unfolded, and the tiles on the solid ---------------------------------------------------------------------------
// lattice places of the corners of every face, unfolded from face 0, and for every edge of every face the face across it with the
// map T that takes the pattern beyond the edge onto that face
function solidUnfold(base,pl){
  const s=solidShape(base),quad=base==='cube',n=quad?4:3,ch=[],p=o=>[o.x,o.y],links=s.F.map(()=>[]);
  ch[0]=quad?[p(pl.A),p(pl.B),[pl.B.x+pl.C.x-pl.A.x,pl.B.y+pl.C.y-pl.A.y],p(pl.C)]:[p(pl.A),p(pl.B),p(pl.C)];
  const todo=[0];
  // the corners beyond edge i of face f, as they would be if the pattern carried straight on: [on, ..] in face g's order from jj
  const beyond=(f,i,jj)=>{const c=ch[f],Pa=c[i],Pb=c[(i+1)%n],r=[];r[jj]=Pb;r[(jj+1)%n]=Pa;
    if(quad){const q=c[(i+3)%4],d=[q[0]-Pa[0],q[1]-Pa[1]];r[(jj+2)%4]=[Pa[0]-d[0],Pa[1]-d[1]];r[(jj+3)%4]=[Pb[0]-d[0],Pb[1]-d[1]];}
    else{const q=c[(i+2)%3];r[(jj+2)%3]=[Pa[0]+Pb[0]-q[0],Pa[1]+Pb[1]-q[1]];}
    return r;};
  const pairs=[];
  while(todo.length){const f=todo.shift();for(let i=0;i<n;i++){
    const a=s.F[f][i],b=s.F[f][(i+1)%n],g=s.F.findIndex((F,j)=>j!==f&&F.includes(a)&&F.includes(b)),jj=s.F[g].indexOf(b);
    pairs.push([f,i,g,jj]);if(!ch[g]){ch[g]=beyond(f,i,jj);todo.push(g);}}}
  for(const [f,i,g,jj] of pairs){
    // T: affine, taking the corners beyond the edge (in f's chart) to g's own
    const from=beyond(f,i,jj),A=solidAffine(from[0],from[1],from[2],ch[g][0],ch[g][1],ch[g][2]),T=[A[0],A[1],A[2],A[3],A[4],A[5]].map(v=>Math.abs(v-Math.round(v))<1e-6?Math.round(v):v);
    links[f][i]={g,T};
  }
  return {ch,links,n};
}
// the affine map [a,b,c,d,e,f] (x' = a x + c y + e, y' = b x + d y + f) taking p0 p1 p2 to q0 q1 q2
function solidAffine(p0,p1,p2,q0,q1,q2){
  const ux=p1[0]-p0[0],uy=p1[1]-p0[1],vx=p2[0]-p0[0],vy=p2[1]-p0[1],D=ux*vy-uy*vx,Ux=q1[0]-q0[0],Uy=q1[1]-q0[1],Vx=q2[0]-q0[0],Vy=q2[1]-q0[1],
    a=(Ux*vy-Vx*uy)/D,c=(Vx*ux-Ux*vx)/D,b=(Uy*vy-Vy*uy)/D,d=(Vy*ux-Uy*vx)/D;
  return [a,b,c,d,q0[0]-a*p0[0]-c*p0[1],q0[1]-b*p0[0]-d*p0[1]];
}
// m, the map of a copy, as render would name it (a kaleidoscope tile is the same tile after its inner maps)
function solidCanon(m){
  const isOp=x=>G.ops.some(o=>o[0]===x[0]&&o[1]===x[1]&&o[2]===x[2]&&o[3]===x[3]&&mod(x[4]-o[4],G.W)===0&&mod(x[5]-o[5],G.H)===0);
  if(G.inner&&S.count===1&&!isOp(m))for(const J of innerMaps()){const x=comp(m,J);if(isOp(x))return x;}
  return m;
}
// signed area of the part of closed polygon pts (list of [x,y]) inside the convex polygon win
function solidClipArea(pts,win){
  let poly=pts;const n=win.length,turn=Math.sign((win[1][0]-win[0][0])*(win[2][1]-win[0][1])-(win[1][1]-win[0][1])*(win[2][0]-win[0][0]));
  for(let e=0;e<n&&poly.length;e++){
    const A=win[e],B=win[(e+1)%n],dx=B[0]-A[0],dy=B[1]-A[1],side=p=>turn*(dx*(p[1]-A[1])-dy*(p[0]-A[0])),out=[];
    let prev=poly[poly.length-1],sp=side(prev);
    for(const q of poly){const sq=side(q);
      if(sp>=0!==sq>=0){const t=sp/(sp-sq);out.push([prev[0]+(q[0]-prev[0])*t,prev[1]+(q[1]-prev[1])*t]);}
      if(sq>=0)out.push(q);prev=q;sp=sq;}
    poly=out;
  }
  let a=0;for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length];a+=p[0]*q[1]-q[0]*p[1];}
  return a/2;
}
function solidCross(a,b,loops){
  // how much of segment a-b lies inside the loops (even-odd): the list of [t0, t1]
  const ts=[0,1],dx=b[0]-a[0],dy=b[1]-a[1];
  for(const l of loops)for(let i=0;i<l.length;i++){
    const p=l[i],q=l[(i+1)%l.length],ex=q[0]-p[0],ey=q[1]-p[1],D=dx*ey-dy*ex;if(!D)continue;
    const t=((p[0]-a[0])*ey-(p[1]-a[1])*ex)/D,u=((p[0]-a[0])*dy-(p[1]-a[1])*dx)/D;if(t>0&&t<1&&u>=0&&u<1)ts.push(t);}
  ts.sort((x,y)=>x-y);const out=[];
  for(let i=1;i<ts.length;i++){if(ts[i]-ts[i-1]<1e-9)continue;const m=(ts[i]+ts[i-1])/2,x=a[0]+dx*m,y=a[1]+dy*m;let inside=false;
    for(const l of loops)for(let k=0,j=l.length-1;k<l.length;j=k++)if(l[k][1]>y!==l[j][1]>y&&x<(l[j][0]-l[k][0])*(y-l[k][1])/(l[j][1]-l[k][1])+l[k][0])inside=!inside;
    if(inside)out.push([ts[i-1],ts[i]]);}
  return out;
}
// the neighbours of the central copy of every tile: over a shared side of a cell (with the middles of the shared sides), and at corners
function solidNeighbours(){
  return [...Array(S.count).keys()].map(s=>{
    const me={s,t:I},over=new Map(),corner=new Map();
    for(const [x,y] of tilePixels(s)){
      const c=GRID.centre(x,y);let edge=false;
      for(const [dx,dy] of GRID.steps(x,y)){
        const o=owner(x+dx,y+dy);if(o.s===AIR||is(o,me))continue;edge=true;
        const k=tileKey(o.s,o.t),d=GRID.centre(x+dx,y+dy);if(!over.has(k))over.set(k,{s:o.s,t:o.t,mids:[]});
        over.get(k).mids.push([(c[0]+d[0])/2,(c[1]+d[1])/2]);
      }
      if(edge)for(let a=0;a<8;a++){const p=[c[0]+1.6*Math.cos(a*Math.PI/4+0.1),c[1]+1.6*Math.sin(a*Math.PI/4+0.1)],o=ownerAt(p[0],p[1]);if(o.s!==AIR&&!is(o,me))corner.set(tileKey(o.s,o.t),{s:o.s,t:o.t,at:p});}
    }
    return {over:[...over.values()],corner:[...corner].filter(([k])=>!over.has(k)).map(v=>v[1])};
  });
}
// everything about the chosen solid and size: the unfolding, the tiles on it and a colour number for each
function solidPlan(){
  const id=spiral.so,pl=solidSize(),base=id==='dodeca'?'icosa':id;
  // while a tool is drawing, the tiles and their colours are kept (a push changes outlines, not who is where); worked out again on letting go
  const was=solid.curKey;if(was&&solidDrawing()&&was[1]===G&&was[2]===S.count&&was[5]===id&&was[6]===pl.n)return solid.cur;
  const key=[shapes(),G,S.count,angle(),stretch(),id,pl.n];
  if(solid.curKey&&key.every((v,i)=>v===solid.curKey[i]))return solid.cur;
  const u=solidUnfold(base,pl),{ch,links,n}=u,sh=shapes(),nf=ch.length,ta=solidTileArea(),B=basis(0),latArea=ta/Math.abs(B.a*B.d-B.b*B.c);
  const faces=ch.map((c,f)=>{
    const xs=c.map(p=>p[0]),ys=c.map(p=>p[1]),nodes=new Map();
    for(const {s,g} of instancesBox(Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys))){
      const loops=sh[s].map(l=>l.pts.map(p=>ap(g,...p)));
      let a=0;for(const l of loops)a+=solidClipArea(l,c);a=Math.abs(a);
      if(a>latArea*2e-4)nodes.set(tileKey(s,g),{s,g,loops,area:a,id:0});
    }
    return nodes;
  });
  const list=[];for(const m of faces)for(const v of m.values()){v.id=list.length;list.push(v);}
  const par=list.map((_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;};
  // the same tile across an edge: the copy lies on both sides of it
  faces.forEach((m,f)=>{const c=ch[f],mid=[c.reduce((t,p)=>t+p[0],0)/n,c.reduce((t,p)=>t+p[1],0)/n];
    for(let e=0;e<n;e++){
      const a=c[e],b=c[(e+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;
      if((mid[0]-a[0])*nx+(mid[1]-a[1])*ny>0){nx=-nx;ny=-ny;}   // (out of the face)
      const {g:h,T}=links[f][e],off=k=>[[a[0]+nx*k,a[1]+ny*k],[b[0]+nx*k,b[1]+ny*k]];
      for(const v of m.values()){
        const w=faces[h].get(tileKey(v.s,solidCanon(comp(T,v.g))));if(!w)continue;
        const inn=solidCross(...off(-1e-3),v.loops);if(!inn.length)continue;const out=solidCross(...off(1e-3),v.loops);
        let both=0;for(const [p,q] of inn)for(const [r,t] of out)both+=Math.max(0,Math.min(q,t)-Math.max(p,r));
        if(both*L>2e-3)par[find(v.id)]=find(w.id);
      }
    }
  });
  const num=new Map(),species=[],area=[];for(const v of list){const r=find(v.id);if(!num.has(r)){num.set(r,num.size);species.push(v.s);area.push(0);}v.label=num.get(r);area[v.label]+=v.area;}
  // who touches whom
  const nb=area.map(()=>new Set()),near=area.map(()=>new Set()),nbr=solidNeighbours();
  // how far point p lies inside edge e of face c
  const depth=(c,e,p)=>{const turn=Math.sign((c[1][0]-c[0][0])*(c[2][1]-c[0][1])-(c[1][1]-c[0][1])*(c[2][0]-c[0][0])),a=c[e],b=c[(e+1)%n];
    return turn*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/Math.hypot(b[0]-a[0],b[1]-a[1]);};
  const join=(set,f,v,o,p)=>{   // copy v of face f and its neighbour o (of the central copy), touching at p
    const d=links[f].map((_,e)=>depth(ch[f],e,p));if(d.some(x=>x<-0.3))return;
    const t=solidCanon(comp(v.g,o.t)),across=e=>{const {g:h,T}=links[f][e];return faces[h].get(tileKey(o.s,solidCanon(comp(T,t))));},found=[faces[f].get(tileKey(o.s,t))];
    // touching on an edge of the face: the neighbour is on the face across that edge
    d.forEach((x,e)=>{if(x<0.3)found.push(across(e));});
    if(!found.some(w=>w))found.push(links[f].map((_,e)=>across(e)).find(w=>w));
    for(const w of found)if(w&&w.label!==v.label){set[v.label].add(w.label);set[w.label].add(v.label);}
  };
  faces.forEach((m,f)=>{for(const v of m.values()){
    for(const o of nbr[v.s].over)for(const p of o.mids){join(nb,f,v,o,ap(v.g,...p));}
    for(const o of nbr[v.s].corner)join(near,f,v,o,ap(v.g,...o.at));
  }});
  // the same faces in the same places as before (only outlines or colours changed): what is pinned to them stays (p.at)
  const o=solid.cur,at=o&&o.G===G&&o.id===id&&o.pl.n===pl.n&&JSON.stringify(o.ch)===JSON.stringify(ch)?o.at:{};
  const col=solidColours(nb,near,species,solidKept(faces,area,id,pl.n));
  solid.miss=0;solid.curKey=key;solid.made++;
  return solid.cur={at,G,id,base,pl,ch,links,n,faces,count:area.length,area,species,nb,col,tileArea:latArea,key};
}
// the colours the tiles had before this change (the same solid, size and pattern): each new tile takes that of the old one it covers most of.
// -1: none. So a push does not shuffle the colours of tiles it did not bring together
function solidKept(faces,area,id,n){
  const o=solid.cur,k=solid.curKey;if(!o||!k||k[1]!==G||k[2]!==S.count||o.id!==id||o.pl.n!==n)return null;
  const got=area.map(()=>new Map());
  faces.forEach((m,f)=>{for(const [t,v] of m){const w=o.faces[f].get(t);if(!w)continue;const c=o.col[w.label],g=got[v.label];g.set(c,(g.get(c)||0)+Math.min(v.area,w.area));}});
  return got.map(g=>{let b=-1,a=0;for(const [c,x] of g)if(x>a){a=x;b=c;}return b;});
}
// a colour number (0 to 3) for every tile: neighbours of one kind differ, the four used about evenly, and, where that can be had,
// not the colour of a tile touching at a corner. kept: colours to keep where neighbours allow it
function solidColours(nb,near,sp,kept){
  const N=sp.length;
  if(kept){
    // the tiles that clash most let go of theirs, until none does; then only those are coloured
    const c=kept.map(v=>v<4?v:-1),bad=i=>{let k=0;if(c[i]>=0)for(const j of nb[i])if(sp[j]===sp[i]&&c[j]===c[i])k++;return k;};
    for(;;){let b=-1,m=0;for(let i=0;i<N;i++){const k=bad(i);if(k>m){m=k;b=i;}}if(b<0)break;c[b]=-1;}
    // no way to colour those: their neighbours let go too, a ring at a time
    for(let ring=0;ring<4;ring++){
      const r=solidFill(nb,near,sp,4,c.slice(),2000);if(r)return r;
      c.map((v,i)=>v<0?i:-1).forEach(i=>{if(i>=0)for(const j of nb[i])if(sp[j]===sp[i])c[j]=-1;});
    }
  }
  for(let K=4;K<=8;K++){const r=solidFill(nb,near,sp,K,new Array(N).fill(-1));if(r)return r;}
  return sp.map((_,i)=>i%4);
}
// colour the tiles that have none yet (-1 in c) with K colours; null: not found
function solidFill(nb,near,sp,K,c,most=20000){
  const N=sp.length,cnt=new Array(K).fill(0);let steps=0;for(const v of c)if(v>=0)cnt[v]++;
  const go=left=>{
    if(!left)return true;if(++steps>most)return false;
    let b=-1,bs=-1;for(let i=0;i<N;i++)if(c[i]<0){let u=0;for(const j of nb[i])if(c[j]>=0&&sp[j]===sp[i])u|=1<<c[j];let bits=0;for(;u;u&=u-1)bits++;const sc=bits*1000+nb[i].size;if(sc>bs){bs=sc;b=i;}}
    let used=0,soft=0;for(const j of nb[b])if(sp[j]===sp[b]&&c[j]>=0)used|=1<<c[j];for(const j of near[b])if(sp[j]===sp[b]&&c[j]>=0)soft|=1<<c[j];
    for(const v of [...Array(K).keys()].sort((x,y)=>(soft>>x&1)-(soft>>y&1)||cnt[x]-cnt[y])){
      if(used>>v&1)continue;c[b]=v;cnt[v]++;if(go(left-1))return true;c[b]=-1;cnt[v]--;}
    return false;};
  return go(c.filter(v=>v<0).length)?c:null;
}
// the colour of a tile on the solid
function solidInk(s,k){
  const list=S.count===1?MONO:COLS[s],c=list[k%list.length];
  return nightOn()?mix(c,8,0.78):c;
}
// the tile of the solid that copy (s, g) is, seen in face f: in the face itself, else carried over the edges to where it is
function solidLabel(p,f,s,g){
  let v=p.faces[f].get(tileKey(s,g));if(v)return v.label;
  let front=[[f,g]];const seen=new Set([f+':'+tileKey(s,g)]);
  for(let depth=0;depth<3;depth++){
    const next=[];
    for(const [h,m] of front){
      // the edges the copy lies beyond come first
      const c=p.ch[h],mid=[c.reduce((t,q)=>t+q[0],0)/p.n,c.reduce((t,q)=>t+q[1],0)/p.n];
      const pt=ap(m,...shapes()[s][0].pts[0]),mc=ap(m,...GRID.centre(...tilePixels(s)[0]||[0,0]));
      const beyond=e=>{const a=c[e],b=c[(e+1)%p.n];let nx=-(b[1]-a[1]),ny=b[0]-a[0];const L=Math.hypot(nx,ny);if((mid[0]-a[0])*nx+(mid[1]-a[1])*ny>0){nx=-nx;ny=-ny;}
        return Math.max(((pt[0]-a[0])*nx+(pt[1]-a[1])*ny)/L,((mc[0]-a[0])*nx+(mc[1]-a[1])*ny)/L);};
      for(const e of [...Array(p.n).keys()].map(e=>[e,beyond(e)]).sort((a,b)=>b[1]-a[1]).map(a=>a[0])){
        const {g:j,T}=p.links[h][e],m2=solidCanon(comp(T,m)),k=tileKey(s,m2);
        v=p.faces[j].get(k);if(v)return v.label;
        if(!seen.has(j+':'+k)){seen.add(j+':'+k);next.push([j,m2]);}
      }
    }
    front=next;
  }
  return -1;
}
// render's tint for face f: M takes the lattice to a picture w x h
function solidTint(p,f,M,w,h){
  // the colour numbers are kept with the plan: it stands still while a tool draws, and looking them up again was most of a frame
  const known=new Map(),labels=(p.labels||(p.labels=p.ch.map(()=>new Map())))[f];
  return (s,g)=>{
    const k=tileKey(s,g);let ink=known.get(k);if(ink)return ink;
    let l=labels.get(k);if(l===undefined)labels.set(k,l=solidLabel(p,f,s,g));
    if(l>=0)ink=solidInk(s,p.col[l]);
    else{
      // only a miss if the copy reaches the face or its 8 px margin
      const c=p.ch[f],mid=[c.reduce((t,q)=>t+q[0],0)/p.n,c.reduce((t,q)=>t+q[1],0)/p.n],
        grown=c.map(q=>{const d=Math.hypot(M.a*(q[0]-mid[0])+M.c*(q[1]-mid[1]),M.b*(q[0]-mid[0])+M.d*(q[1]-mid[1])),e=1+8/d;return [mid[0]+(q[0]-mid[0])*e,mid[1]+(q[1]-mid[1])*e];});
      let a=0;for(const lp of shapes()[s])a+=solidClipArea(lp.pts.map(q=>ap(g,...q)),grown);
      if(Math.abs(a)>p.tileArea*2e-3)solid.miss++;
      ink=solidInk(s,0);
    }
    known.set(k,ink);return ink;
  };
}
// --- the face pictures -------------------------------------------------------------------------------------------------------
// where face pictures put the corners: corner 0 at (8, 8), corner 1 at (8 + px, 8)
function solidCorners(n,px){const h=px*Math.sqrt(3)/2;return n===3?[[8,8],[8+px,8],[8+px/2,8+h]]:[[8,8],[8+px,8],[8+px,8+px],[8,8+px]];}
function solidSizeOf(p,px){return [Math.ceil(px)+16,Math.ceil(p.n===3?px*Math.sqrt(3)/2:px)+16];}
// the map lattice -> picture for face f
function solidFaceMap(p,f,px,dpr){
  const c=p.ch[f],d=solidCorners(p.n,px),A=solidAffine(c[0],c[1],c[p.n-1],d[0],d[1],d[p.n-1]),B=basis(0);
  return {a:A[0],b:A[1],c:A[2],d:A[3],e:A[4],f:A[5],s:Math.sqrt(Math.abs((A[0]*A[3]-A[1]*A[2])/(B.a*B.d-B.b*B.c)))/dpr};
}
// px nudged so that one repeat is a whole number of pixels, the same in every face (render's repeat picture rounds its size up,
// and a different size would make it again for each face); and a hair under, so that rounding error does not add a pixel
function solidSnap(p,px){
  if(solid.noSnap)return px;
  const M=solidFaceMap(p,0,px,1),w=Math.hypot(M.a,M.b)*G.W;
  return px*Math.max(1,Math.round(w))/w*(1-2e-7);
}
function solidPaintFace(cvs,p,f,px,opts,dpr){
  const [w,h]=solidSizeOf(p,px),M=solidFaceMap(p,f,px,dpr);
  if(cvs.width!==w||cvs.height!==h){cvs.width=w;cvs.height=h;}
  render(cvs.getContext('2d'),M,w,h,1,{...opts,tint:solidTint(p,f,M,w,h)});
  return M;
}
// --- the mesh -------------------------------------------------------------------------------------------------------------------
// triangles {f: face picture, n: outward normal, P: 3 corners (radius 1), L: their lattice places, C: their places as shares of the
// face picture's corners [u, v] with the side = 1}. A dodecahedron: round each corner of the icosahedron a pentagon of ten triangles.
function solidMesh(p){
  if(p.mesh)return p.mesh;
  const s=solidShape(p.base),out=[],unit=solidCorners(p.n,1).map(c=>[c[0]-8,c[1]-8]);
  const tri=(f,N,P,w)=>{   // w: for each corner the weights of the face's corners
    const mixOf=(list,ws)=>[0,1].map(k=>ws.reduce((t,v,i)=>t+v*list[i][k],0));
    out.push({f,n:N,P,L:w.map(ws=>mixOf(p.ch[f],ws)),C:w.map(ws=>mixOf(unit,ws))});};
  const at=(i,n)=>Array.from({length:n},(_,k)=>k===i?1:0);
  if(p.id!=='dodeca'){
    s.F.forEach((F,f)=>{const N=sunit(F.reduce((t,v)=>[t[0]+s.V[v][0],t[1]+s.V[v][1],t[2]+s.V[v][2]],[0,0,0]));
      for(let i=1;i+1<F.length;i++)tri(f,N,[F[0],F[i],F[i+1]].map(v=>s.V[v]),[at(0,p.n),at(i,p.n),at(i+1,p.n)]);});
  }else{
    const mid=s.F.map(F=>sunit([0,1,2].map(k=>F.reduce((t,v)=>t+s.V[v][k],0)))),apo=sdot(mid[0],s.V[s.F[0][0]]);
    s.V.forEach((N,v)=>{const ctr=N.map(x=>x*apo);
      s.F.forEach((F,f)=>{const i=F.indexOf(v);if(i<0)return;
        for(const j of [(i+1)%3,(i+2)%3]){
          const g=s.F.findIndex((H,k)=>k!==f&&H.includes(v)&&H.includes(F[j])),e=mid[f].map((x,k)=>(x+mid[g][k])/2),half=at(i,3).map((x,k)=>(x+(k===j?1:0))/2);
          tri(f,N,[ctr,mid[f],e],[at(i,3),[1/3,1/3,1/3],half]);
        }
      });
    });
  }
  return p.mesh=out;
}
// view coordinates (x right, y down, z towards the eye) of a solid's point, with the turn O (rows; view -> solid)
const solidView=(O,v)=>[O[0]*v[0]+O[3]*v[1]+O[6]*v[2],O[1]*v[0]+O[4]*v[1]+O[7]*v[2],O[2]*v[0]+O[5]*v[1]+O[8]*v[2]];
// how light a face is (1, down to about 0.65), lit from the top left as the Ball is
function solidLight(n,shade){const l=sunit([-0.45,-0.55,0.7]),d=Math.max(0,Math.min(1,sdot(n,l)/0.8));return shade?0.65+0.35*d:1;}
// the front triangles on screen: {t, q: 3 screen points, z: depths}
function solidFront(P){
  const p=solidPlan(),out=[];
  for(const t of solidMesh(p)){
    if(!(solidView(P.O,t.n)[2]>1e-9))continue;
    const v=t.P.map(x=>solidView(P.O,x));out.push({t,q:v.map(x=>[P.mx+x[0]*P.sc,P.my+x[1]*P.sc]),z:v.map(x=>x[2])});
  }
  return out;
}
function solidBary(a,b,c,x,y){
  const D=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),v=((x-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/D,w=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/D;
  return [1-v-w,v,w];
}
// the front triangle under a screen point, or else the nearest one: {tri, w, inside}
function solidHit(P,px,py){
  let best=null,bm=-1e18;
  for(const tri of solidFront(P)){const w=solidBary(...tri.q,px,py),m=Math.min(...w);if(m>bm){bm=m;best={tri,w,inside:m>=-1e-9};}if(m>=-1e-9)break;}
  return best;
}
// --- the chart of a drag (step 2) --------------------------------------------------------------------------------------------
// Every face has its own lattice places. A drag keeps to the places of the face it began on: solid.chart = {f: the face the pointer
// was last on, M: from that face's places to the drag's, last: the point last given}. Over an edge (links[f][e] = {g, T}: T takes
// what lies beyond the edge onto face g) M goes on as M after the inverse of T. T is a symmetry of the pattern, so the point means
// the same paint and the same tile edge, and a stroke over an edge is one line.
function solidStep1(p,f,M,g){const l=p.links[f].find(l=>l.g===g);return l?comp(M,inv(l.T)):null;}
// all the maps by the shortest ways from face f (map M) to face g
function solidWays(p,f,M,g){
  let front=[[f,M]];const seen=new Set([f]);
  while(front.length){
    const next=[],got=[];
    for(const [h,m] of front)for(const l of p.links[h]){
      if(seen.has(l.g))continue;const m2=comp(m,inv(l.T));
      if(l.g===g)got.push(m2);else next.push([l.g,m2]);}
    if(got.length)return got;
    for(const [h] of next)seen.add(h);front=next;
  }
  return [];
}
// lattice point L of face g, in the places of the drag
function solidChart(p,g,L){
  const c=solid.chart;
  if(c.f!==g){c.M=solidOver(p,c,g,L);c.f=g;}
  return c.last=ap(c.M,...L);
}
// the map for face g, coming from c = {f, M, last}, that puts its point L nearest c.last
function solidOver(p,c,g,L){
  if(c.f===g)return c.M;
  const one=solidStep1(p,c.f,c.M,g),ways=one?[one]:solidWays(p,c.f,c.M,g),
    off=m=>{const q=ap(m,...L);return c.last?Math.hypot(q[0]-c.last[0],q[1]-c.last[1]):0;};
  return ways.length?ways.reduce((a,b)=>off(b)<off(a)-1e-9?b:a):c.M;
}
// The solid's own turns: going once round a corner of face f comes back to f with the pattern turned (there is less than a full turn
// of surface there). The maps that do it, both ways round, for each corner of f
function solidRound(p,f){
  const all=p.round||(p.round=[]);if(all[f])return all[f];
  const s=solidShape(p.base),out=[];
  for(const v of s.F[f]){let h=f,from=-1,m=I;
    do{const F=s.F[h],e=p.links[h].findIndex((l,k)=>l.g!==from&&(F[k]===v||F[(k+1)%p.n]===v)),l=p.links[h][e];m=comp(m,inv(l.T));from=h;h=l.g;}while(h!==f);
    out.push(m,inv(m));}
  return all[f]=out;
}
// c = {f, M, last}: the same point of the solid in the places nearest lattice point ref. pin: the thing in hand, if any: only places that
// a straight line from it really leads to count (winding round a corner more than once lands on a look-alike: another copy of the pattern)
function solidNearest(p,c,ref,pin){
  const L=ap(inv(c.M),...c.last),off=m=>{const q=ap(m,...L);if(pin){const e=solidWalk(p,pin,q),l=e.f===c.f&&ap(inv(e.M),...q);if(!l||Math.hypot(l[0]-L[0],l[1]-L[1])>1e-6)return Infinity;}
    return Math.hypot(q[0]-ref[0],q[1]-ref[1]);};
  let M=c.M,d=off(M);const seen=[M];
  for(let i=0;i<seen.length&&i<12;i++)for(const R of solidRound(p,c.f)){const m=comp(seen[i],R);if(seen.some(s=>s.every((v,k)=>v===m[k])))continue;seen.push(m);const e=off(m);if(e<d-1e-6){d=e;M=m;}}
  return {f:c.f,M,last:ap(M,...L)};
}
// --- the thing in hand (step 2, second part) ------------------------------------------------------------------------------------
// Select's box, the words being typed, the tile whose points Curves shows and a gradient's handles are kept in lattice places. Any
// symmetry of the pattern is as good as another there, so all that is needed is where on the solid those places lie:
// solid.pin = {f, M, last: its middle}, like the chart of a drag. It stays while the solid is turned.
function solidHeld(){
  if(textEdit)return ap(textEdit.h,...textEdit.at);
  if(tool==='curve'){if(!cFocus||cFocus.s>=S.count)return null;
    const sh=shapes();if(solid.midOf!==sh){solid.midOf=sh;solid.mids=sh.map(l=>{const q=l[0].pts;let x=0,y=0;for(const p of q){x+=p[0];y+=p[1];}return [x/q.length,y/q.length];});}
    return ap(cFocus.t,...solid.mids[cFocus.s]);}
  if(tool!=='paint')return null;
  if(paintTool==='select')return sel?sel.c:null;
  if(paintTool==='fill'&&gradEditable()){const g=lastGrad.g.gr;return ap(lastGrad.t,(g[0]+g[2])/2,(g[1]+g[3])/2);}
  return null;
}
// the pin, carried on to lattice point c: from where it was, or from the pointer's place when that is nearer (something new in hand,
// or an object being moved); with neither near, from a face in sight that shows c. The place of the thing before says nothing about
// another thing, and can be nearer by chance: dropped (Select does it itself at a new pick, 08e, as moving changes all of sel)
function solidPin(p,c){
  const who=textEdit||(tool==='curve'?cFocus&&cFocus.s+':'+cFocus.t.join():tool==='paint'&&paintTool==='fill'?lastGrad&&lastGrad.g:'select');
  if(who!==solid.pinOf){solid.pinOf=who;solid.pin=null;}
  const was=solid.pin&&solid.pin.p===p.at?solid.pin:null,off=o=>o&&o.p===p.at&&o.last?Math.hypot(o.last[0]-c[0],o.last[1]-c[1]):Infinity,reach=solidReach(p);
  const ptr=drag&&solid.chart&&solid.chart.last?solid.chart:solid.seen,dp=off(ptr),dw=off(was);   // (at the press itself the drag has no place yet: the pointer's)
  if(dw===0)return was;
  const moving=textDrag||drag&&drag.sel&&drag.sel.mode==='move';
  let o=moving&&dp<reach?ptr:dw<=dp?was:ptr;
  if(!(off(o)<reach))o=solidFind(p,c);
  return solid.pin={...solidWalk(p,o,c),p:p.at};
}
// the length of a face's side in the lattice, about
const solidReach=p=>{const c=p.ch[0];return Math.hypot(c[1][0]-c[0][0],c[1][1]-c[0][1]);};
// from o = {f, M, last} in a straight line to lattice point c, over the edges: the face it lies on
function solidWalk(p,o,c){
  let f=o.f,M=o.M;const Mi=inv(M);let a=ap(Mi,...o.last),q=ap(Mi,...c);
  for(let i=0;i<12;i++){
    let first=2,e=-1;for(let k=0;k<p.n;k++){const d=solidBeyond(p,f,k,q);if(d<=1e-6)continue;const d0=Math.min(0,solidBeyond(p,f,k,a)),t=d0/(d0-d);if(t<first){first=t;e=k;}}
    if(e<0)break;const l=p.links[f][e];a=ap(l.T,a[0]+(q[0]-a[0])*first,a[1]+(q[1]-a[1])*first);q=ap(l.T,...q);M=comp(M,inv(l.T));f=l.g;
  }
  return {f,M,last:[c[0],c[1]]};
}
// a face that shows lattice point c (moved by a symmetry of the pattern), the one nearest the middle of the picture
function solidFind(p,c){
  const O=spMat(),W=G.W,H=G.H;let best=null,bz=-9;
  for(const op of solidOps()){if(op[0]*op[3]-op[1]*op[2]!==1)continue;
    const b=ap(op,...c);
    for(let f=0;f<p.ch.length;f++){const xs=p.ch[f].map(q=>q[0]),ys=p.ch[f].map(q=>q[1]);
      for(let m=Math.ceil((Math.min(...xs)-b[0])/W);m<=Math.floor((Math.max(...xs)-b[0])/W);m++)for(let n=Math.ceil((Math.min(...ys)-b[1])/H);n<=Math.floor((Math.max(...ys)-b[1])/H);n++){
        const q=[b[0]+m*W,b[1]+n*H],at=solidPlace(p,f,q);if(!at)continue;
        const z=solidView(O,at.x)[2]-(solidView(O,at.t.n)[2]>0.2?0:2);if(z>bz){bz=z;best={f,M:inv([op[0],op[1],op[2],op[3],op[4]+m*W,op[5]+n*H]),last:[c[0],c[1]]};}}}
  }
  return best||{f:0,M:I,last:p.ch[0][0].slice()};
}
// lattice point q of face f on the solid itself: {t: the triangle, x: the place (radius 1)}; null if it is not on f
function solidPlace(p,f,q){
  let best=null,bm=-1e-6;
  for(const t of solidMesh(p))if(t.f===f){const w=solidBary(...t.L,...q),m=Math.min(...w);if(m>=bm){bm=m;best={t,w};}}
  return best&&{t:best.t,x:[0,1,2].map(i=>best.w[0]*best.t.P[0][i]+best.w[1]*best.t.P[1][i]+best.w[2]*best.t.P[2][i])};
}
// a place found earlier, if it was found on the solid shown now: faces are numbered anew on another solid, size or pattern
const solidLive=(p,o)=>o&&o.p===p.at?o:null;
// where marks and windows are reckoned from: the thing in hand, else the drag, else (null) the face under the pointer
function solidFromWhere(p){
  if(solid.org)return solid.org;
  const h=solidHeld();if(h&&isFinite(h[0]+h[1]))return solidPin(p,h);
  const c=solidCharted()?solidLive(p,solid.chart):null;return c&&c.last?c:null;
}
// (08e, 08l, 11c, 17d: spNear) the pointer's point g in the places nearest ref
function solidNear(g,ref){
  // (g was read by the drag, or, at the press itself, just before it: then the drag goes on in those places)
  const p=solidPlan(),is=c=>c&&c.p===p.at&&c.last&&Math.hypot(c.last[0]-g[0],c.last[1]-g[1])<=1e-6;let c=drag&&is(solid.chart)?solid.chart:is(solid.seen)?solid.seen:null;
  if(!c)return g;if(drag&&c!==solid.chart)c=solid.chart={...c};
  const n=solidNearest(p,c,ref,solidHeld()&&solid.pin&&solid.pin.p===p.at?solid.pin:null);c.M=n.M;return c.last=n.last;
}
const solidDrawing=()=>!!drag&&drag.kind!=='pan';
// a press on the solid: the drag's places are those of the face pressed (Corners keep theirs from click to click)
function solidBegin(at){
  if(corners&&solidLive(solidPlan(),solid.chart))return;
  solid.lift=false;solid.at=at;
  const P=spPar(),h=P.solid?solidHit(P,...at):null,p=P.solid?solidPlan():null,held=h&&solidHeld(),o=held?solidPin(p,held):null;
  solid.chart=o?{f:o.f,M:o.M,last:o.last,p:p.at}:h?{f:h.tri.t.f,M:I,last:null,p:p.at}:null;   // (a press with something in hand: in the places of that)
}
// A freehand line that leaves the solid ends at its edge, as there is nothing to draw on, and a new one starts where the pointer
// comes back with the button still down. solid.at: the pointer's last place; solid.lift: the pen is off. True: this move is dealt with
function solidLift(e){
  if(pinch){solid.lift=false;return false;}   // (a second finger came down: the pen stays off)
  const at=hover,was=solid.at||at;solid.at=at;
  // the last place on the solid on the way from a (on it) to b (off it)
  const rim=(a,b)=>{for(let i=0;i<12;i++){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(solidOutside(m))b=m;else a=m;}return a;};
  if(drag){
    if(!freeLine()||!solidOutside(at))return false;
    let on=was;for(const m of movesIn(e)){const q=pos(m);if(solidOutside(q)){if(!solidOutside(on))paintMove(toGrid(...rim(on,q)));break;}paintMove(toGrid(...q));on=q;}
    finish();solid.lift=true;redraw();return true;
  }
  if(!solid.lift)return false;
  if(!pointers.has(e.pointerId)){solid.lift=false;return false;}
  if(solidOutside(at)){redrawHover();return true;}
  solid.lift=false;const from=solidOutside(was)?rim(at,was):at;solidBegin(from);
  const g=toGrid(...from);drag={kind:'draw',orig:null,from:g,last:g,start:copy(S),owned:new Set(),brush:ownerAt(g[0],g[1]),M:screen(),sizes:null,shift:e.shiftKey,alt:false,ctrl:false,spAt:from};
  solidChart(solidPlan(),solid.chart.f,g);paintDown(g);if(from!==at)paintMove(toGrid(...at));
  fadeUi(true);cache=null;redraw();return true;
}
const solidCharted=()=>!!solid.chart&&(!!drag||!!corners);
// the lattice point of the face under the pointer (the edge of the nearest face when off the solid)
function solidToGrid(px,py){
  const P=spPar();if(!P.solid)return spiralToGrid(px,py);   // (nothing fits the design now: the ball)
  const h=solidHit(P,px,py);if(!h)return [0,0];
  const w=h.w.map(v=>Math.max(0,v)),sum=w[0]+w[1]+w[2],L=h.tri.t.L,q=[0,1].map(k=>(w[0]*L[0][k]+w[1]*L[1][k]+w[2]*L[2][k])/sum);
  const p=solidPlan(),f=h.tri.t.f;if(solidCharted())return solidChart(p,f,q);
  const held=solidHeld(),o=held?solidPin(p,held):null;solid.seen={f,M:o?solidOver(p,o,f,q):I,last:null,p:p.at};
  return solid.seen.last=ap(solid.seen.M,...q);
}
// how far lattice point q lies beyond edge e of face f (in the lattice; negative: inside)
function solidBeyond(p,f,e,q){
  const c=p.ch[f],turn=Math.sign((c[1][0]-c[0][0])*(c[2][1]-c[0][1])-(c[1][1]-c[0][1])*(c[2][0]-c[0][0])),a=c[e],b=c[(e+1)%p.n];
  return -turn*((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))/Math.hypot(b[0]-a[0],b[1]-a[1]);
}
// lattice -> screen. The point is in the places of the drag (else of the face under the pointer): from there it goes in a straight
// line, over the edges, to the face it lies on. Far: that face is out of sight. (Past a corner of the solid the two ways round do not
// meet, as there is less than a full turn of surface there: the marks are broken there, solidRing and drawMatches)
function solidFrom(P,x,y){
  const out=[NaN,NaN];out.far=out.cut=true;
  const p=solidPlan();let o=solidFromWhere(p);
  if(!o){const h=solidHit(P,...(hover||[P.mx,P.my]))||solidHit(P,P.mx,P.my);if(!h)return out;
    const w=h.w.map(v=>Math.max(0,v)),sum=w[0]+w[1]+w[2],L=h.tri.t.L;o={f:h.tri.t.f,M:I,last:[0,1].map(k=>(w[0]*L[0][k]+w[1]*L[1][k]+w[2]*L[2][k])/sum)};}
  const e=solidWalk(p,o,[x,y]),at=solidPlace(p,e.f,ap(inv(e.M),x,y));
  if(!at||!(solidView(P.O,at.t.n)[2]>1e-9))return out;
  const v=solidView(P.O,at.x);return [P.mx+P.sc*v[0],P.my+P.sc*v[1]];
}
// the flat window of the face under a screen point (screen() and the sums of the tools: nothing draws with it on a solid): that face
// seen straight from in front, at its true size and turned as it is on screen, so a square or words made in it are not slanted. The
// point under `at` is where it is on screen. at: a screen point, or none: the pointer; c: a lattice point (spiralWin): the face it is on
function solidScreen(at,c){
  const P=spPar();if(!P.solid)return spiralScreen();
  const p=solidPlan(),B=P.B;let t=null,M=I,g,px;
  const near=o=>o&&o.p===p.at&&o.last&&Math.hypot(o.last[0]-c[0],o.last[1]-c[1])<solidReach(p)?o:null;
  if(c){const o=solidFromWhere(p)||near(solid.seen),q=solidFrom(P,c[0],c[1]);
    if(o){const e=solidWalk(p,o,c),w=solidPlace(p,e.f,ap(inv(e.M),...c));if(w){t=w.t;M=e.M;g=c;px=q.far?[P.mx,P.my]:q;}}
    else if(!q.far)return solidScreen(q);}
  if(!t){const a=at||hover||[P.mx,P.my],h=solidHit(P,a[0],a[1])||solidHit(P,P.mx,P.my);if(!h)return flatScreen();
    const w=h.w.map(v=>Math.max(0,v)),sum=w[0]+w[1]+w[2],o=solidFromWhere(p);t=h.tri.t;px=a;g=[0,1].map(k=>(w[0]*t.L[0][k]+w[1]*t.L[1][k]+w[2]*t.L[2][k])/sum);
    if(o){M=solidOver(p,o,t.f,g);g=ap(M,...g);}}
  const q=t.P.map(v=>{const x=solidView(P.O,v);return [x[0]*P.sc,x[1]*P.sc];}),L=t.L.map(v=>ap(M,...v)),A=solidAffine(...L,...q),det=B.a*B.d-B.b*B.c,
    // the lattice's own basis taken out: a plain plane -> the screen; its nearest turn, and the size as nothing were tilted
    a=(A[0]*B.d-A[2]*B.b)/det,b=(A[1]*B.d-A[3]*B.b)/det,u=(A[2]*B.a-A[0]*B.c)/det,d=(A[3]*B.a-A[1]*B.c)/det,
    r=Math.atan2(b-u,a+d),h=(a*a+b*b+u*u+d*d)/2,s=Math.sqrt(h+Math.sqrt(Math.max(0,h*h-(a*d-b*u)**2))),co=s*Math.cos(r),si=s*Math.sin(r);
  if(!(s>0&&isFinite(s)))return flatScreen();
  const m={a:co*B.a-si*B.b,b:si*B.a+co*B.b,c:co*B.c-si*B.d,d:si*B.c+co*B.d,s,tilt:{a:A[0],b:A[1],c:A[2],d:A[3]}};
  m.e=px[0]-m.a*g[0]-m.c*g[1];m.f=px[1]-m.b*g[0]-m.d*g[1];return m;
}
// the screen points along lattice segment a-b: a corner at every edge of the solid it goes over, and a break (NaN) where it is out of
// sight or, past a corner of the solid, goes on somewhere else
function solidLine(P,a,b){
  const n=Math.max(2,Math.min(48,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/Math.max(0.5,solidReach(solidPlan())/24)))),out=[];let last=null;
  const jump=12+3*P.sc*Math.hypot(b[0]-a[0],b[1]-a[1])/n/solidReach(solidPlan())*2;
  for(let i=0;i<=n;i++){const q=solidFrom(P,a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);
    if(last&&!last.far&&!q.far&&Math.hypot(q[0]-last[0],q[1]-last[1])>jump)out.push(Object.assign([NaN,NaN],{far:true,cut:true}));
    out.push(q);last=q;}
  return out;
}
// does a box {c, u, v} (lattice; its middle and half sides) reach round a corner of the solid? Then two neighbouring points of its outline
// lie apart on the faces. Not about what is in sight, so turning the solid does not change it. (08e: selDisc; 08l)
let solidTornKey=null,solidTornVal=false;
function solidTorn(s){
  const p=solidPlan(),o=solidFromWhere(p);if(!p||!o)return false;
  const key=[p.at,...s.c,...s.u,...s.v,o.f,...o.last,...o.M];
  if(solidTornKey&&key.every((v,i)=>v===solidTornKey[i]))return solidTornVal;
  const C=[[-1,-1],[1,-1],[1,1],[-1,1]],t=solidMesh(p)[0],n=24,
    k=Math.hypot(...ssub(t.P[1],t.P[0]))/Math.hypot(t.L[1][0]-t.L[0][0],t.L[1][1]-t.L[0][1]);   // the solid's own length for a lattice step, near enough
  let last=null,torn=false;
  for(let i=0;i<=4*n&&!torn;i++){
    const a=C[(i/n|0)%4],b=C[((i/n|0)+1)%4],w=i%n/n,x=a[0]+(b[0]-a[0])*w,y=a[1]+(b[1]-a[1])*w,q=[s.c[0]+x*s.u[0]+y*s.v[0],s.c[1]+x*s.u[1]+y*s.v[1]],
      e=solidWalk(p,o,q),at=solidPlace(p,e.f,ap(inv(e.M),...q));
    if(!at){torn=true;break;}
    if(last&&Math.hypot(...ssub(at.x,last.x))>2*k*Math.hypot(q[0]-last.q[0],q[1]-last.q[1]))torn=true;
    last={x:at.x,q};
  }
  solidTornKey=key;return solidTornVal=torn;
}
// --- turning ----------------------------------------------------------------------------------------------------------------
// Rolled, as a ball under a flat hand: every bit of the pointer's way turns the solid that way, about a line across it, wherever
// the press began. So there is no top or bottom to get stuck at and no rim where the turn runs out (before 2026-12-25 the place
// taken hold of stayed under the pointer, and a drag beside the solid could only spin it like a wheel). Two fingers twist it as well.
const SOLID_ROLL=1.5;   // radians for a way as long as the solid's radius: about the pace of its nearest parts
// tw: the angle of the line between two fingers, if there are two
function solidGrab(at,tw){return {at:at.slice(),tw};}
function solidMove(g,at,tw){
  const dx=at[0]-g.at[0],dy=at[1]-g.at[1],d=Math.hypot(dx,dy);let q=spiral.o;
  if(d>0){const h=d*SOLID_ROLL/spPar().sc/2,s=Math.sin(h)/d;q=solidQMul(q,[Math.cos(h),dy*s,-dx*s,0]);}
  if(tw!==undefined){if(g.tw!==undefined){const a=Math.atan2(Math.sin(tw-g.tw),Math.cos(tw-g.tw))/2;q=solidQMul(q,[Math.cos(a),0,0,-Math.sin(a)]);}g.tw=tw;}
  g.at=at.slice();const m=Math.hypot(...q);spiral.o=q.map(v=>v/m);
}
// --- drawing ----------------------------------------------------------------------------------------------------------------
const SOLID_VS=`#version 300 es
in vec3 aPos,aNormal,aTex;uniform mat3 uO;uniform vec2 uMid,uSize;uniform float uSc;out vec3 vTex;flat out float vLight;
uniform float uShade;
void main(){
  vec3 n=aNormal*uO,v=aPos*uO;
  if(!(n.z>1e-6)){gl_Position=vec4(2.0,2.0,2.0,1.0);vTex=vec3(0.0);vLight=0.0;return;}
  vec2 p=uMid+v.xy*uSc;
  vec3 L=normalize(vec3(-0.45,-0.55,0.7));vLight=mix(1.0,0.65+0.35*clamp(dot(n,L)/0.8,0.0,1.0),uShade);
  vTex=aTex;gl_Position=vec4(p.x/uSize.x*2.0-1.0,1.0-p.y/uSize.y*2.0,0.0,1.0);
}`;
const SOLID_FS=`#version 300 es
precision highp float;precision highp sampler2DArray;
uniform sampler2DArray uTex;in vec3 vTex;flat in float vLight;out vec4 o;
void main(){o=vec4(texture(uTex,vTex).rgb*vLight,1.0);}`;
function solidGL(){
  if(solid.gl)return solid.gl.gl.isContextLost()?null:solid.gl;
  if(spFailed)return null;
  try{
    const c=document.createElement('canvas'),gl=c.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
    if(!gl)throw 0;
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x;};
    const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,SOLID_VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,SOLID_FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));
    const U={};for(const n of ['uO','uMid','uSize','uSc','uShade','uTex'])U[n]=gl.getUniformLocation(pr,n);
    const vao=gl.createVertexArray(),buf=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    [['aPos',0],['aNormal',3],['aTex',6]].forEach(([n,off])=>{const l=gl.getAttribLocation(pr,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,36,off*4);});
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();solid.gl=null;solid.tex=null;if(spiralOn()){spiralOff();say('The graphics card let go of the Curved view, so the flat view is back.');}});
    const an=gl.getExtension('EXT_texture_filter_anisotropic');
    return solid.gl={c,gl,pr,U,vao,buf,an,most:an?Math.min(16,gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1};   // (asked once: an answer makes the page wait for the graphics card)
  }catch(err){spFailed=true;return null;}
}
// the face pictures as layers of one texture: paint(cvs, f) draws face f
// only: the faces to paint (a set), all if not given; into: a texture of the same size to paint them into
function solidTexture(g,p,px,opts,dpr,only,into){
  const gl=g.gl,[w,h]=solidSizeOf(p,px),nf=p.ch.length,cvs=document.createElement('canvas'),tex=into||gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  if(!into)gl.texStorage3D(gl.TEXTURE_2D_ARRAY,Math.floor(Math.log2(Math.max(w,h)))+1,gl.RGBA8,w,h,nf);
  for(let f=0;f<nf;f++){if(only&&!only.has(f))continue;solidPaintFace(cvs,p,f,px,opts,dpr);solidUpload(g,tex,cvs,f,w,h);}
  if(!only)gl.generateMipmap(gl.TEXTURE_2D_ARRAY);   // (while drawing the pictures are about the size of the faces: none needed)
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,only?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(g.an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,g.an.TEXTURE_MAX_ANISOTROPY_EXT,g.most);
  cvs.width=cvs.height=1;
  return {tex,px,w,h,p};
}
// canvas cvs into layer f of texture tex. By way of a plain texture: from a canvas straight into a layer the browser fetches the picture
// from the graphics card and sends it back (about 2 ms a face), into a plain texture it is copied there, and so is the step to the layer
function solidUpload(g,tex,cvs,f,w,h){
  const gl=g.gl;let u=g.step;
  if(!u)u=g.step={t:gl.createTexture(),fb:gl.createFramebuffer(),w:0,h:0};
  gl.bindTexture(gl.TEXTURE_2D,u.t);
  if(u.w!==w||u.h!==h){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);u.w=w;u.h=h;}
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,cvs);
  gl.bindFramebuffer(gl.FRAMEBUFFER,u.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,u.t,0);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY,tex);gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,f,0,0,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}
// draw the solid: view P, the canvas w x h pixels (dpr of them to a unit of P), the piece of the picture that starts at ox, oy
function solidDraw(g,t,P,w,h,dpr,ox,oy){
  const {gl,U}=g,p=t.p,mesh=solidMesh(p),data=new Float32Array(mesh.length*27),bg=rgbOf(spBg(P)).map(v=>v/255),d=solidCorners(p.n,t.px);
  let k=0;
  for(const tri of mesh)for(let i=0;i<3;i++){const c=tri.C[i];data.set([...tri.P[i],...tri.n,(8+c[0]*t.px)/t.w,(8+c[1]*t.px)/t.h,tri.f],k);k+=9;}
  gl.viewport(0,0,w,h);gl.clearColor(bg[0],bg[1],bg[2],1);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(g.pr);gl.bindVertexArray(g.vao);gl.bindBuffer(gl.ARRAY_BUFFER,g.buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t.tex);gl.uniform1i(U.uTex,0);
  const O=P.O;gl.uniformMatrix3fv(U.uO,false,new Float32Array([O[0],O[3],O[6],O[1],O[4],O[7],O[2],O[5],O[8]]));
  gl.uniform2f(U.uMid,P.mx-ox/dpr,P.my-oy/dpr);gl.uniform2f(U.uSize,w/dpr,h/dpr);gl.uniform1f(U.uSc,P.sc);gl.uniform1f(U.uShade,P.shade);
  gl.drawArrays(gl.TRIANGLES,0,mesh.length*3);
}
// the length of a face's side on screen, in device pixels
function solidNeed(p,P,dpr){const s=solidShape(p.base),F=s.F[0];return Math.hypot(...ssub(s.V[F[0]],s.V[F[1]]))*P.sc*dpr;}
function solidScene(W,H,dpr){
  const g=solidGL();
  if(!g){spiralOff();say(spFailed?'The Curved view needs WebGL 2, and this browser or computer does not have it, so the flat view is back.':'The graphics card let go of the Curved view, so the flat view is back.');return false;}
  const P=spPar();if(!P.solid){return spiralScene(W,H,dpr);}   // (nothing fits any more: the ball, with its line)
  const p=solidPlan(),need=solidNeed(p,P,dpr),most=p.ch.length>8?768:1024,lines=guides&&$('lines').checked,key=[...sceneStateKey(),lines,p];
  const t=solid.tex,same=t&&t.key.length===key.length&&t.key.every((v,i)=>v===key[i]);
  // sides go in steps of root 2; drawn again when clearly sharper is needed, or much less will do
  // While a tool is drawing: smaller pictures, and only of the faces in sight (it does not turn meanwhile); all of them again on letting go
  const part=solidDrawing()&&drag.kind!=='size';
  const step=Math.min(most,Math.max(64,2**(Math.ceil(Math.log2(need)*2-(part?1:0))/2)));
  if(!same||part||t.part||step>t.step&&need>t.step*1.1||step<t.step/2.5){
    const px=solidSnap(p,step),reuse=part&&t&&t.part&&t.px===px&&t.p===p;
    const nt=solidTexture(g,p,px,{lines,slot:'screen'},dpr,part?new Set(solidFront(P).map(q=>q.t.f)):null,reuse?t.tex:null);
    if(t&&!reuse)g.gl.deleteTexture(t.tex);
    solid.tex={...nt,step,key,part};
  }
  const w=cv.width,h=cv.height;
  if(g.c.width!==w||g.c.height!==h){g.c.width=w;g.c.height=h;}
  solidDraw(g,solid.tex,P,w,h,w/W,0,0);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='copy';ctx.drawImage(g.c,0,0,cv.width,cv.height);ctx.globalCompositeOperation='source-over';
  solidBarSync();
  return true;
}
// a picture to save, W x H pixels (spiralPicture hands over): face pictures as sharp as asked, drawn in pieces of at most opts.tile a side
function solidPicture(W,H,opts){
  const g=solidGL();if(!g)return null;
  const gl=g.gl,f=Math.min(W,H)/Math.min(cv.clientWidth||W,cv.clientHeight||H),P=spPar({cw:W,ch:H,f});if(!P.solid)return null;
  const p=solidPlan(),need=solidNeed(p,P,1),most=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE)-32,p.ch.length>8?1536:2048),
    px=solidSnap(p,Math.max(64,Math.min(most,need*1.25))),lines=opts.lines!==undefined?opts.lines:$('lines').checked;
  freshCache=new Map();freshPx=0;let t;
  // (lines the same width on the picture as on screen)
  try{t=solidTexture(g,p,px,{lines,blank:false,morph:false,fresh:true},Math.max(1,px/need*f));}
  finally{for(const c of freshCache.values())letGoCv(c);freshCache=null;freshPx=0;letGoCv(freshCv);letGoCv(strokePlane);}
  const out=document.createElement('canvas');out.width=W;out.height=H;const o=out.getContext('2d'),TS=opts.tile||2048;
  for(let oy=0;oy<H;oy+=TS)for(let ox=0;ox<W;ox+=TS){
    const tw=Math.min(TS,W-ox),th=Math.min(TS,H-oy);
    if(g.c.width!==tw||g.c.height!==th){g.c.width=tw;g.c.height=th;}
    solidDraw(g,t,P,tw,th,1,ox,oy);o.drawImage(g.c,ox,oy);
  }
  gl.deleteTexture(t.tex);
  return out;
}
// --- the bar ------------------------------------------------------------------------------------------------------------------
// what of the bar depends on the design: looked at after every new picture of the scene, as the design may change under the view
function solidBarState(){return [spiral.so,solidSize().n,...SP_SOLIDS.map(id=>+solidFits(id))].join();}
function solidBarSync(){if(solidBarState()!==solid.sig)setTimeout(()=>{if(spiral.on&&spiral.kind==='solid')spiralSync();},0);}
function solidBar(){
  const on=spiral.kind==='solid',P=on?solidSize():null;
  $('spSolids').hidden=!on;
  if(spiral.on===false)solid.none=false;
  const none=solid.none&&!solidAny();   // (still wanted when something fits again: solidBack is on its way)
  $('spNone').hidden=!none;if(none)$('spNoneT').textContent=solidNoneText();
  document.querySelectorAll('[data-spsolid]').forEach(b=>{const id=b.dataset.spsolid,fits=on&&solidFits(id);
    b.setAttribute('aria-pressed',on&&id===spiral.so);b.setAttribute('aria-disabled',on&&!fits);
    b.title=SOLID_TIPS[id]+(on&&!fits?'. '+solidWhy(id):'');});
  if(!on)return;
  const l=solidPlans(spiral.so),i=l.indexOf(P),k=Math.round((P.k-1)*100);
  $('spArmsL').textContent='Tiles';$('spM').textContent=solidPlan().count;   // (a tile centred on a corner has less than its full size, so there can be a few more than the areas say)
  const tip=k>0?`. Stretched ${k}% to fit`:P.k>1?'. Stretched a little to fit':'';
  for(const [b,label,can] of [['spMm','Fewer tiles on the solid',i>0],['spMp','More tiles on the solid',i<l.length-1]]){$(b).title=label+tip;$(b).setAttribute('aria-label',label);$(b).disabled=!can;}
  $('spArms').title=tip.slice(2);
  solid.sig=solidBarState();
}
const SOLID_TIPS={tetra:'Tetrahedron: four triangles. Needs a pattern with half turns',cube:'Cube: six squares. Needs a pattern with quarter turns',
  octa:'Octahedron: eight triangles. Needs a pattern with third turns',icosa:'Icosahedron: twenty triangles. Needs a pattern with sixth turns',
  dodeca:'Dodecahedron: twelve pentagons. Needs a pattern with sixth turns'};
document.querySelectorAll('[data-spsolid]').forEach(b=>{b.title=SOLID_TIPS[b.dataset.spsolid];b.onclick=()=>{if(solidPick(b.dataset.spsolid)){spiralSync();redraw();}};});
// Solid was asked for (or left) because nothing fitted, and now something does: go to it. Choosing another kind in between forgets the wish (spKind)
function solidBack(){if(!spiral.on||!solid.none||!solidAny())return;spKind('solid');spiralSync();redraw();}
// Select's round handle can stand out beside the solid, and so can all of a flat frame (solidTorn): a press there is for the handle
function solidOnHandle(at){
  if(tool!=='paint'||paintTool!=='select'||!sel||lassoOn)return false;const M=selWin(),on=(q,r)=>Math.hypot(at[0]-q[0],at[1]-q[1])<=r;
  if(on(selTurnAt(sel,M).at,SEL_HANDLE+2))return true;
  return selDisc()&&(selCorners(sel,M).some(q=>on(q,SEL_HANDLE))||selSides(sel,M).some(s=>on(s.at,SEL_HANDLE))||selDots(sel,M).some(q=>on(q,SEL_DOT)));
}
// a press or the pointer at this place turns the solid: beside it
function solidOutside(at){
  if(solidOnHandle(at))return false;
  const P=spPar(),h=P.solid?solidHit(P,...at):null;return !(h&&h.inside);
}
// a circle of radius r (a flat window's pixels) round lattice point g, bent over the faces; broken where it cannot be drawn
// Near a corner of the solid the two halves of the ring meet behind it: what is nearer to the pointer the other way round is left out
function solidRing(path,g,M,det,r){
  // (so past half of the surface there is round that corner, seen from the corner between the pointer and the place)
  const p=solidPlan(),s=solidShape(p.base),half=s.F.filter(F=>F.includes(0)).length*(p.n===3?Math.PI/3:Math.PI/2)/2,flat=(a,b)=>[M.a*(a[0]-b[0])+M.c*(a[1]-b[1]),M.b*(a[0]-b[0])+M.d*(a[1]-b[1])],
    behind=pt=>{if(!solid.org)return false;const o=solid.org,e=solidWalk(p,o,pt);
      return [e,o].some(k=>p.ch[k.f].some(c=>{const v=ap(k.M,...c),a=flat(g,v),b=flat(pt,v);return Math.abs(Math.atan2(a[0]*b[1]-a[1]*b[0],a[0]*b[0]+a[1]*b[1]))>half+1e-3;}));};
  let last=null;const c=solidLive(p,drag&&solid.chart?solid.chart:solid.seen);solid.org=c&&c.last?{...c}:null;   // (reckoned from the pointer, not from a thing in hand)
  try{for(let i=0;i<=64;i++){const t=i*Math.PI/32,x=r*Math.cos(t),y=r*Math.sin(t),pt=[g[0]+(M.d*x-M.c*y)/det,g[1]+(-M.b*x+M.a*y)/det],q=spiralFrom(...pt);
    if(q.far||behind(pt)){last=null;continue;}if(last&&Math.hypot(q[0]-last[0],q[1]-last[1])<Math.max(12,r*0.3))path.lineTo(q[0],q[1]);else path.moveTo(q[0],q[1]);last=q;}}finally{solid.org=null;}
}
// where Select takes the pointer to be in window M: where it is on the solid; with it off the solid, as far on again as it is past the edge.
// For turning: the pointer's own pixel, as the round handle can be beside the solid
function solidPull(M,g,mode,at){
  const q=P(M,...g);if(mode==='turn')return at;if(!at||mode==='move'||mode==='lasso')return q;
  const h=solidHit(spPar(),...at);if(!h||h.inside)return q;
  const w=h.w.map(v=>Math.max(0,v)),sum=w[0]+w[1]+w[2],e=[0,1].map(k=>(w[0]*h.tri.q[0][k]+w[1]*h.tri.q[1][k]+w[2]*h.tri.q[2][k])/sum);
  return [q[0]+at[0]-e[0],q[1]+at[1]-e[1]];
}
// the lattice place of Select's handle or dot under the pointer (else the middle of the box): the press is taken in the places nearest it
function solidSelRef(s,at){
  const l=[[-1,-1],[1,-1],[1,1],[-1,1],[0,-1],[1,0],[0,1],[-1,0]].map(([a,b])=>[s.c[0]+a*s.u[0]+b*s.v[0],s.c[1]+a*s.u[1]+b*s.v[1]]);
  if(!s.old&&s.items.length===1&&cornerish(s.items[0].g)){const q=cornersOf(s.items[0].g);for(let i=0;i<q.length;i+=2)l.push(ap(s.items[0].h,q[i],q[i+1]));}
  let best=s.c,bd=SEL_HANDLE+2;for(const g of l){const q=spiralFrom(...g),d=Math.hypot(q[0]-at[0],q[1]-at[1]);if(d<bd){bd=d;best=g;}}
  return best;
}
// the marks on a solid: the edge that must match (Push, Grow, Carve), the brush ring, the corners so far, and what is in hand (Select's
// box, the words, Curves' points, a gradient's handles), bent over the faces
function solidOverlay(c,W,H){
  const M=solidScreen(),busy=lassoOn||spaceHeld;
  if(tool==='curve'&&guides&&!isLocked())curveDraw(c,M,W,H);else if(!$('cBar').hidden)$('cBar').hidden=true;
  if(tool==='paint'){
    if(!busy)gradHandles(c,M);
    if(paintTool==='select'&&!busy)selDraw(c,M);
    if(objHover){toGrid(...viewMid());solid.org=solidLive(solidPlan(),solid.seen);try{objDraw(c,M);}finally{solid.org=null;}}   // (the copy nearest the middle)
  }
  if(corners)cornersDraw(c,M);
  if(textEdit)textOverlay(c,{...M,...M.tilt});
  if(!hover||busy||tool==='pan'||tool==='curve'||drag&&drag.kind==='pan')return;
  if(solidOutside(hover)&&!drag)return;
  if(tool==='paint'){if(paintTool!=='select'&&!textEdit)paintCursor(c,M,W,H);return;}
  if(!SCULPT[tool])return;
  if(guides&&!drag)drawMatches(c,M,hover);
  const r=tool==='push'?pushRadius(M):(bv()-0.5)*M.s+M.s/2,g=toGrid(...hover),det=M.a*M.d-M.b*M.c,path=new Path2D();
  solidRing(path,g,M,det,r);
  c.setLineDash([]);c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=3;c.stroke(path);c.setLineDash([5,4]);c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke(path);c.setLineDash([]);
}
$('spNoneGo').onclick=()=>{popOpen('repeat',true);};
