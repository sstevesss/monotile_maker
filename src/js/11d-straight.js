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
// Sharp with Straight lines on, the other way round from Smooth: only the pieces that meet at the picked point go straight.
// The points at their far ends stay as they are; a smooth one has its other handle turned in line with the new straight
// piece, so the curve beyond it still runs in without a corner.
function sharpStraight(cur,sm){
  const r=rigCopy(rigOf(cur)),x=slotOf(r,cSel.i,cSel.j),at=r.root[x],made=[],lines=[];
  cur.P.forEach((p,a)=>{for(let k=0;3*k+3<p.length;k++){
    if(r.root[slotOf(r,a,3*k)]===at||r.root[slotOf(r,a,3*k+3)]===at)made.push([a,k]);
    else if(pieceStraight(p,k))lines.push([a,k]);}});
  r.keep=[...made,...lines];
  const kept=new Set(r.keep.map(([a,k])=>a+':'+k));
  relayStraight(r);
  for(const [a,k] of made)for(const [m,beyond,h] of [[k,k-1,-1],[k+1,k+1,1]]){
    const last=(cur.P[a].length-1)/3;
    if(m===0||m===last||!sm[a][m]||kept.has(a+':'+beyond))continue;
    const y=slotOf(r,a,3*m),Y=rigPos(r,y),X=rigPos(r,slotOf(r,a,3*(m-h))),H=rigPos(r,y+h);
    // as long as the old handle reaches that way (a third of it at least), so a big turn does not make the curve bulge
    const l=Math.hypot(Y[0]-X[0],Y[1]-X[1])||1,u=[(Y[0]-X[0])/l,(Y[1]-X[1])/l],w=[H[0]-Y[0],H[1]-Y[1]];
    const len=Math.max(w[0]*u[0]+w[1]*u[1],Math.hypot(...w)/3);
    rigSet(r,y+h,[Y[0]+u[0]*len,Y[1]+u[1]*len]);
  }
  const next=lineCurve(r,{...cur,sm});
  if(JSON.stringify([next.P,next.sm])!==JSON.stringify([cur.P,cur.sm]))curveApply(next);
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
// on the screen. Each thing that can be caught is one line of places for q (a.dq=b).
// Returns the place to use and the guide lines to draw.
function snapCorner(r,cur,x,t,q){
  const M=screen(),near=phone()?16:8,probe=p=>{const c=rigCopy(r);rigMove(c,x,p,cur.sm);return c;};
  const C=[probe(q),probe([q[0]+1,q[1]]),probe([q[0],q[1]+1])];
  // where slot y is on the screen, and how it moves with q
  const see=y=>{const [p,a,b]=C.map(c=>P(M,...ap(t,...rigPos(c,y))));return {p,J:[[a[0]-p[0],a[1]-p[1]],[b[0]-p[0],b[1]-p[1]]]};};
  const still=v=>Math.hypot(...v.J[0],...v.J[1])<1e-6;
  const X=see(x),move=d=>Math.hypot(X.J[0][0]*d[0]+X.J[1][0]*d[1],X.J[0][1]*d[0]+X.J[1][1]*d[1]),big=Math.hypot(...X.J[0],...X.J[1]);
  // a pinned corner (on a turning point) goes nowhere, whatever the pointer does: nothing to pull (and no size to measure by)
  if(big<1e-6){const guides=[];guides.marks=[];return {q,guides};}
  const i=r.side[x],j=r.idx[x],last=cur.P[i].length-1,kept=new Set(r.keep.map(([a,k])=>a+':'+k)),ends=[];
  const after=j<last?[i,j/3,3]:[r.next[i],0,3],before=j>0?[i,j/3-1,0]:[r.prev[i],(cur.P[r.prev[i]].length-4)/3,0];
  for(const [a,k,e] of [after,before])if(kept.has(a+':'+k))ends.push(see(slotOf(r,a,3*k+e)));
  const none=[];none.marks=[];
  if(!ends.length)return {q,guides:none};
  // the other corners and straight sides of this tile that stay where they are
  const others=[],lens=[];
  for(const a of cur.lp[cur.sd[i][0]])for(let k=0;3*k+3<cur.P[a].length;k++){
    const A=see(slotOf(r,a,3*k)),Z=see(slotOf(r,a,3*k+3));
    if(still(A))others.push(A.p);
    if(still(A)&&still(Z)&&kept.has(a+':'+k))lens.push({a:A.p,z:Z.p,L:Math.hypot(Z.p[0]-A.p[0],Z.p[1]-A.p[1])});
  }
  // distances are how far the corner would move on the screen: G measures a change of q that way (the tiny extra keeps a
  // corner on a mirror, which can only move one way, from dividing by nothing)
  const g00=X.J[0][0]**2+X.J[0][1]**2,g11=X.J[1][0]**2+X.J[1][1]**2,g01=X.J[0][0]*X.J[1][0]+X.J[0][1]*X.J[1][1],tiny=1e-9*(g00+g11);
  const G0=g00+tiny,G1=g11+tiny,gd=G0*G1-g01*g01;
  const lines=[],add=(a,b,g)=>{if(Math.hypot(...a)<0.02*big)return;const h=[(G1*a[0]-g01*a[1])/gd,(G0*a[1]-g01*a[0])/gd],n=a[0]*h[0]+a[1]*h[1],d=[h[0]*b/n,h[1]*b/n],cost=move(d);if(cost<near)lines.push({a,b,d,n,cost,g});};
  ends.forEach((E,e)=>{
    const v=[E.p[0]-X.p[0],E.p[1]-X.p[1]],V=[0,1].map(n=>[E.J[n][0]-X.J[n][0],E.J[n][1]-X.J[n][1]]),L=Math.hypot(...v);if(L<2*near)return;
    const ang=Math.round(Math.atan2(v[1],v[0])/(Math.PI/12))*Math.PI/12,u=[Math.cos(ang),Math.sin(ang)],cross=w=>u[0]*w[1]-u[1]*w[0];
    add([cross(V[0]),cross(V[1])],-cross(v),{kind:'way',e});
    const w=[v[0]/L,v[1]/L];
    for(const l of lens)add([w[0]*V[0][0]+w[1]*V[0][1],w[0]*V[1][0]+w[1]*V[1][1]],l.L-L,{kind:'len',e,l});
  });
  for(const o of others)for(const ax of [0,1])add([X.J[0][ax],X.J[1][ax]],o[ax]-X.p[ax],{kind:'level',o});
  // Each catch pulls with a strength that is all but endless within half the range and fades to nothing at its edge; the
  // place taken is the one that answers them all best against staying under the pointer. One catch alone: the corner is
  // on it within half the range, then leans towards it, never moving more than twice as far as the pointer. Two that
  // cross: it goes to where they meet, as gently. Of two that conflict, the much nearer one has its way.
  const eased=(c,r)=>c<=r/2?1:c>=r?0:(r-c)/c;
  let m00=G0,m01=g01,m11=G1,r0=0,r1=0,W=0;
  for(const l of lines){
    const w=eased(l.cost,near);W=Math.max(W,w);
    const s=w/(1-w+1e-7*(l.cost+0.1)**4)/l.n,[x,y]=l.a;
    m00+=s*x*x;m01+=s*x*y;m11+=s*y*y;r0+=s*x*l.b;r1+=s*y*l.b;
  }
  const md=m00*m11-m01*m01;let dq=[(m11*r0-m01*r1)/md,(m00*r1-m01*r0)/md];
  // a corner close to a grid point takes it, in the same gentle way, where no line is pulling
  if(W<1){
    const p=rigPos(C[0],x),g=ap(t,...p),n=[Math.round(g[0]),Math.round(g[1])],a=P(M,...g),b=P(M,...n);
    const w=(1-W)*eased(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.min(near/2,0.3*M.s));
    if(w){const to=ap(inv(t),...n);dq=[dq[0]+w*(to[0]-q[0]),dq[1]+w*(to[1]-q[1])];}
  }
  // every catch that holds at the place taken shows its line and marks what it matches
  const took=lines.filter(l=>Math.abs(l.b-l.a[0]*dq[0]-l.a[1]*dq[1])/Math.sqrt(l.n)<0.5);
  const at=y=>[y.p[0]+y.J[0][0]*dq[0]+y.J[1][0]*dq[1],y.p[1]+y.J[0][1]*dq[0]+y.J[1][1]*dq[1]],here=at(X),guides=[];guides.marks=[];
  // a line along a side, carried on a little past both its ends; a short stroke across a side of an equal length
  const along=(a,z)=>{const L=Math.hypot(z[0]-a[0],z[1]-a[1])||1,u=[(z[0]-a[0])/L*36,(z[1]-a[1])/L*36];guides.push([[a[0]-u[0],a[1]-u[1]],[z[0]+u[0],z[1]+u[1]]]);};
  const tick=(a,z)=>{const L=Math.hypot(z[0]-a[0],z[1]-a[1])||1,n=[-(z[1]-a[1])/L*11,(z[0]-a[0])/L*11],m=lerp(a,z,0.5);guides.push([[m[0]-n[0],m[1]-n[1]],[m[0]+n[0],m[1]+n[1]]]);};
  for(const {g} of took){
    if(g.kind==='way'){along(here,at(ends[g.e]));guides.marks.push(at(ends[g.e]));}
    else if(g.kind==='level'){along(g.o,here);guides.marks.push(g.o);}
    else{tick(g.l.a,g.l.z);tick(here,at(ends[g.e]));}
  }
  return {q:[q[0]+dq[0],q[1]+dq[1]],guides};
}
// a light line with a dark rim, so that it shows on any tile colour, and a ring on the corner it is matched to
function drawGuides(c,guides){
  c.save();c.lineCap='round';
  for(const [w,col] of [[6,'rgba(15,15,25,.85)'],[2.2,'#fffbe0']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();
    for(const [a,z] of guides){c.moveTo(a[0],a[1]);c.lineTo(z[0],z[1]);}
    for(const [x,y] of guides.marks){c.moveTo(x+9,y);c.arc(x,y,9,0,7);}
    c.stroke();}
  c.restore();
}
// Alt pressed or let go while the mouse is still counts at once, not at the next move
for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
  if(e.key!=='Alt'||!drag||drag.kind!=='curve'||drag.x===undefined)return;
  e.preventDefault();cAlt=type==='keydown';curveMove(hover);redraw();},true);
// has the curve straight sides of its own (a side on a mirror line stays straight whatever happens)
function hasStraight(cur){
  const r=rigOf(cur);
  return cur.P.some((p,i)=>{for(let k=0;3*k+3<p.length;k++)if(!pieceOnMirror(r,i,k)&&pieceStraight(p,k))return true;return false;});
}
