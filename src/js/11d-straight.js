// ---------- curves: straight sides that stay straight ----------
// A piece of a curve (the run between two of its points) is straight when its handles lie on the line between them.
// Nothing new is saved for it: the points say it. When a point moves, the straight pieces get their handles laid on the
// new line again, so they stay straight and sharp, and a corner that is being dragged is pulled gently to tidy places.
var cAlt=false;             // Alt held during a drag
const linesOn=()=>$('cLines').checked; // the "Straight lines" switch
const ST_EPS=1e-3;          // lattice units (saved points are rounded to 1e-4)
function onChord(a,z,b,any){
  const vx=z[0]-a[0],vy=z[1]-a[1],L=Math.hypot(vx,vy),wx=b[0]-a[0],wy=b[1]-a[1];if(L<ST_EPS)return false;
  const t=(wx*vx+wy*vy)/L;return Math.abs(wx*vy-wy*vx)/L<ST_EPS&&(any||t>-ST_EPS&&t<L+ST_EPS);
}
// is piece k of side p straight? any: a handle may also lie past an end (only a mirror side is straight whatever its handles say)
const pieceStraight=(p,k,any)=>onChord(p[3*k],p[3*k+3],p[3*k+1],any)&&onChord(p[3*k],p[3*k+3],p[3*k+2],any);
// the piece lies on a mirror line: all four of its points can only slide along a mirror
const pieceOnMirror=(r,i,k)=>[0,1,2,3].every(n=>{const l=r.grp.get(r.root[slotOf(r,i,3*k+n)]);return !!l&&l.some(h=>h[0]*h[3]-h[1]*h[2]<0);});
// with Straight lines on, a straight piece shows no handles: it is bent by switching it off
const handleShown=(cur,i,j)=>!linesOn()||!pieceStraight(cur.P[i],Math.floor(j/3));
// the pieces that stay straight while point x moves: [side, piece]
function keptStraight(r,cur,x){
  const i=r.side[x],j=r.idx[x],out=[];
  // with the switch off, a smooth point being dragged bends the lines beside it, as it always has
  const bends=!linesOn()&&j>0&&j<cur.P[i].length-1&&cur.sm[i][j/3],at=r.root[x];
  cur.P.forEach((p,a)=>{for(let k=0;3*k+3<p.length;k++){
    const mir=pieceOnMirror(r,a,k);
    if(!pieceStraight(p,k,mir))continue;
    if(bends&&!mir&&(r.root[slotOf(r,a,3*k)]===at||r.root[slotOf(r,a,3*k+3)]===at))continue;
    out.push([a,k]);}});
  return out;
}
function relayStraight(r){
  for(const [i,k] of r.keep){const a=rigPos(r,slotOf(r,i,3*k)),z=rigPos(r,slotOf(r,i,3*k+3));
    rigSet(r,slotOf(r,i,3*k+1),lerp(a,z,1/3));rigSet(r,slotOf(r,i,3*k+2),lerp(a,z,2/3));}
}
// a handle on a mirror side stays between its two ends: past one it would draw the line out and back again
function mirrorClamp(r,x,q){
  const i=r.side[x],k=Math.floor(r.idx[x]/3);if(!pieceOnMirror(r,i,k))return q;
  const a=rigPos(r,slotOf(r,i,3*k)),z=rigPos(r,slotOf(r,i,3*k+3)),vx=z[0]-a[0],vy=z[1]-a[1],L=vx*vx+vy*vy;if(!L)return q;
  return lerp(a,z,Math.min(1,Math.max(0,((q[0]-a[0])*vx+(q[1]-a[1])*vy)/L)));
}
// the curve as the rig has it: a point where two kept lines now meet at an angle is a sharp point
function lineCurve(r,base){
  const cur=rigCurve(r,base);if(!r.keep||!r.keep.length)return cur;
  const kept=new Set(r.keep.map(([i,k])=>i+':'+k));
  cur.sm=cur.sm.map((f,i)=>f.map((on,m)=>{
    if(!on||!kept.has(i+':'+(m-1))||!kept.has(i+':'+m))return on;
    const p=cur.P[i];return onChord(p[3*m-3],p[3*m+3],p[3*m]);}));
  return cur;
}
// an outline that runs out along a line and straight back over it (no crossing, so selfCrosses does not see it)
function doublesBack(cur){
  const f=curveFlats(cur);
  for(const l of cur.lp){
    const pts=[];for(const i of l)for(const p of f[i].pts){const q=pts[pts.length-1];if(!q||Math.hypot(p[0]-q[0],p[1]-q[1])>ST_EPS)pts.push(p);}
    for(let k=0,n=pts.length;k<n;k++){
      const a=pts[(k+n-1)%n],b=pts[k],c=pts[(k+1)%n],ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-b[0],vy=c[1]-b[1];
      if(ux*vx+uy*vy<0&&Math.abs(ux*vy-uy*vx)<1e-6*Math.hypot(ux,uy)*Math.hypot(vx,vy))return true;
    }
  }
  return false;
}
// ----- pulling a dragged corner to level, upright, steps of 15 degrees and equal lengths -----
// q: where the pointer puts point x (lattice, the tile's own frame); t: the copy it is dragged on. Everything is measured
// on the screen. Each thing that can be caught is one line of places for q (a.dq=b); at most two are taken together.
// Returns the place to use and the guide lines to draw.
function snapCorner(r,cur,x,t,q){
  const M=screen(),near=phone()?12:6,probe=p=>{const c=rigCopy(r);rigMove(c,x,p,cur.sm);return c;};
  const C=[probe(q),probe([q[0]+1,q[1]]),probe([q[0],q[1]+1])];
  // where slot y is on the screen, and how it moves with q
  const see=y=>{const [p,a,b]=C.map(c=>P(M,...ap(t,...rigPos(c,y))));return {p,J:[[a[0]-p[0],a[1]-p[1]],[b[0]-p[0],b[1]-p[1]]]};};
  const still=v=>Math.hypot(...v.J[0],...v.J[1])<1e-6;
  const X=see(x),move=d=>Math.hypot(X.J[0][0]*d[0]+X.J[1][0]*d[1],X.J[0][1]*d[0]+X.J[1][1]*d[1]),big=Math.hypot(...X.J[0],...X.J[1]);
  const i=r.side[x],j=r.idx[x],last=cur.P[i].length-1,kept=new Set(r.keep.map(([a,k])=>a+':'+k)),ends=[];
  const after=j<last?[i,j/3,3]:[r.next[i],0,3],before=j>0?[i,j/3-1,0]:[r.prev[i],(cur.P[r.prev[i]].length-4)/3,0];
  for(const [a,k,e] of [after,before])if(kept.has(a+':'+k))ends.push(see(slotOf(r,a,3*k+e)));
  if(!ends.length)return {q,guides:[]};
  // the other corners and straight sides of this tile that stay where they are
  const others=[],lens=[];
  for(const a of cur.lp[cur.sd[i][0]])for(let k=0;3*k+3<cur.P[a].length;k++){
    const A=see(slotOf(r,a,3*k)),Z=see(slotOf(r,a,3*k+3));
    if(still(A))others.push(A.p);
    if(still(A)&&still(Z)&&kept.has(a+':'+k))lens.push({a:A.p,z:Z.p,L:Math.hypot(Z.p[0]-A.p[0],Z.p[1]-A.p[1])});
  }
  const lines=[],add=(a,b,g)=>{const n=a[0]*a[0]+a[1]*a[1];if(Math.sqrt(n)<0.02*big)return;const d=[a[0]*b/n,a[1]*b/n],cost=move(d);if(cost<near)lines.push({a,b,d,cost,g});};
  ends.forEach((E,e)=>{
    const v=[E.p[0]-X.p[0],E.p[1]-X.p[1]],V=[0,1].map(n=>[E.J[n][0]-X.J[n][0],E.J[n][1]-X.J[n][1]]),L=Math.hypot(...v);if(L<2*near)return;
    const ang=Math.round(Math.atan2(v[1],v[0])/(Math.PI/12))*Math.PI/12,u=[Math.cos(ang),Math.sin(ang)],cross=w=>u[0]*w[1]-u[1]*w[0];
    add([cross(V[0]),cross(V[1])],-cross(v),{kind:'way',e});
    const w=[v[0]/L,v[1]/L];
    for(const l of lens)add([w[0]*V[0][0]+w[1]*V[0][1],w[0]*V[1][0]+w[1]*V[1][1]],l.L-L,{kind:'len',e,l});
  });
  for(const o of others)for(const ax of [0,1])add([X.J[0][ax],X.J[1][ax]],o[ax]-X.p[ax],{kind:'level',o});
  lines.sort((a,b)=>a.cost-b.cost);
  let took=[],dq=[0,0];
  if(lines.length){
    const A=lines[0];took=[A];dq=A.d;
    for(const B of lines.slice(1)){
      const det=A.a[0]*B.a[1]-A.a[1]*B.a[0];if(Math.abs(det)<0.2*Math.hypot(...A.a)*Math.hypot(...B.a))continue;
      const d=[(A.b*B.a[1]-B.b*A.a[1])/det,(A.a[0]*B.b-B.a[0]*A.b)/det];
      if(move(d)<1.5*near){took.push(B);dq=d;break;}
    }
  }else{
    // nothing caught: a corner close to a grid point takes it
    const p=rigPos(C[0],x),g=ap(t,...p),n=[Math.round(g[0]),Math.round(g[1])],a=P(M,...g),b=P(M,...n);
    if(Math.hypot(a[0]-b[0],a[1]-b[1])<Math.min(near/2,0.3*M.s))return {q:ap(inv(t),...n),guides:[]};
    return {q,guides:[]};
  }
  // every catch that holds at the place taken shows its line (two can fall together)
  for(const l of lines){const r0=l.b-l.a[0]*dq[0]-l.a[1]*dq[1],n=l.a[0]*l.a[0]+l.a[1]*l.a[1];if(!took.includes(l)&&move([l.a[0]*r0/n,l.a[1]*r0/n])<0.5)took.push(l);}
  const at=y=>[y.p[0]+y.J[0][0]*dq[0]+y.J[1][0]*dq[1],y.p[1]+y.J[0][1]*dq[0]+y.J[1][1]*dq[1]],here=at(X),guides=[];
  // a line along a side, carried on a little past both its ends; a short stroke across a side of an equal length
  const along=(a,z)=>{const L=Math.hypot(z[0]-a[0],z[1]-a[1])||1,u=[(z[0]-a[0])/L*36,(z[1]-a[1])/L*36];guides.push([[a[0]-u[0],a[1]-u[1]],[z[0]+u[0],z[1]+u[1]]]);};
  const tick=(a,z)=>{const L=Math.hypot(z[0]-a[0],z[1]-a[1])||1,n=[-(z[1]-a[1])/L*9,(z[0]-a[0])/L*9],m=lerp(a,z,0.5);guides.push([[m[0]-n[0],m[1]-n[1]],[m[0]+n[0],m[1]+n[1]]]);};
  for(const {g} of took){
    if(g.kind==='way')along(here,at(ends[g.e]));
    else if(g.kind==='level')along(g.o,here);
    else{tick(g.l.a,g.l.z);tick(here,at(ends[g.e]));}
  }
  return {q:[q[0]+dq[0],q[1]+dq[1]],guides};
}
function drawGuides(c,guides){
  c.save();c.lineCap='round';
  for(const [w,col] of [[3,'rgba(20,20,30,.6)'],[1,'#7ff6ff']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();
    for(const [a,z] of guides){c.moveTo(a[0],a[1]);c.lineTo(z[0],z[1]);}c.stroke();}
  c.restore();
}
