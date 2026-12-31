// ---------- curves: the painting goes exactly where the outline goes ----------
// A change to a curve says exactly where every point of the outline went. A point inside a tile keeps its place relative
// to that outline: its mean value coordinates, weights on the outline's points found from how they are seen from it
// (M. S. Floater, "Mean value coordinates", Computer Aided Geometric Design 20, 2003; for any polygon without crossings,
// dents included, K. Hormann and M. S. Floater, "Mean value coordinates for arbitrary planar polygons", ACM Transactions
// on Graphics 25, 2006). Written here from the formula. On a shared side both neighbours use the same pairs of points, so
// they give the same answer and a mark across it stays whole; a change that only stretches comes out as exactly that.

// how many short lines curveFlats cut each curve of a side into (a side and its partner are cut alike)
function flatSteps(f){const n=[];for(const t of f.kt.slice(1)){const k=Math.ceil(t-1e-9)-1;n[k]=(n[k]||0)+1;}return n;}
// side i before (a) and after (b) as matched points [was, now], lattice units, without the last one
function sideMatch(a,b,i,B){
  const p=a.P[i],q=b.P[i],r=rigOf(a),na=flatSteps(curveFlats(a)[i]),nb=flatSteps(curveFlats(b)[i]),out=[];
  const np=(p.length-1)/3,nq=(q.length-1)/3,piece=(c,k)=>c.slice(3*k,3*k+4);
  const alike=(k,m)=>piece(p,k).every((v,x)=>Math.abs(v[0]-q[3*m+x][0])+Math.abs(v[1]-q[3*m+x][1])<1e-6);
  // one curve with one curve: by the way along it where it is a straight line, else by its own parameter
  const pair=(k,m)=>{
    const mir=pieceOnMirror(r,i,k),A=piece(p,k),Z=piece(q,m),sa=pieceStraight(A,0,mir),sz=pieceStraight(Z,0,mir),n=sa&&sz?1:Math.max(na[k],nb[m]);
    for(let j=0;j<n;j++){const u=j/n;out.push([sa?lerp(A[0],A[3],u):bezAt(...A,u),sz?lerp(Z[0],Z[3],u):bezAt(...Z,u)]);}
  };
  if(np===nq){for(let k=0;k<np;k++)pair(k,k);return out;}
  // points added or taken away: the curves alike at both ends stay with each other, what lies between goes by length
  let lead=0,tail=0;while(lead<Math.min(np,nq)&&alike(lead,lead))lead++;
  while(tail<Math.min(np,nq)-lead&&alike(np-1-tail,nq-1-tail))tail++;
  for(let k=0;k<lead;k++)pair(k,k);
  const run=(c,from,to,steps)=>{
    const pts=[c[3*from]];for(let k=from;k<to;k++){const A=piece(c,k);for(let j=1;j<=steps[k];j++)pts.push(bezAt(...A,j/steps[k]));}
    const L=[0];for(let j=1;j<pts.length;j++){const x=pts[j][0]-pts[j-1][0],y=pts[j][1]-pts[j-1][1];L.push(L[j-1]+Math.hypot(B[0]*x+B[2]*y,B[1]*x+B[3]*y));}
    const all=L[L.length-1]||1;return {pts,at:L.map(v=>v/all)};
  };
  const O=run(p,lead,np-tail,na),N=run(q,lead,nq-tail,nb);
  const on=(R,f)=>{let j=1;while(j<R.at.length-1&&R.at[j]<f)j++;const d=R.at[j]-R.at[j-1];return lerp(R.pts[j-1],R.pts[j],d>0?(f-R.at[j-1])/d:0);};
  let last=-1;
  for(const f of O.at.concat(N.at).sort((x,y)=>x-y)){if(f-last<1e-9||f>1-1e-9)continue;last=f;out.push([on(O,f),on(N,f)]);}
  for(let k=0;k<tail;k++)pair(np-tail+k,nq-tail+k);
  return out;
}
// each tile's outline before and after: its points (the old ones as a polygon, also in screen shape for the weights) and
// how far each one went
function carryLoops(a,b){
  const B=Bm();
  return a.lp.map(list=>{
    const pairs=[];for(const i of list)for(const m of sideMatch(a,b,i,B))pairs.push(m);
    const n=pairs.length,L={n,x:new Float64Array(n),y:new Float64Array(n),bx:new Float64Array(n),by:new Float64Array(n),du:new Float64Array(n),dv:new Float64Array(n),
      still:true,box:[Infinity,-Infinity,Infinity,-Infinity]};
    pairs.forEach(([o,z],k)=>{L.x[k]=o[0];L.y[k]=o[1];L.bx[k]=B[0]*o[0]+B[2]*o[1];L.by[k]=B[1]*o[0]+B[3]*o[1];L.du[k]=z[0]-o[0];L.dv[k]=z[1]-o[1];
      if(Math.abs(L.du[k])>1e-7||Math.abs(L.dv[k])>1e-7)L.still=false;
      const x=L.box;x[0]=Math.min(x[0],o[0]);x[1]=Math.max(x[1],o[0]);x[2]=Math.min(x[2],o[1]);x[3]=Math.max(x[3],o[1]);});
    return L;
  });
}
// how far the point (x,y) of a tile goes (its own frame): the outline's movements, blended by the mean value weights
function meanMove(L,x,y){
  if(L.still)return [0,0];
  const B=Bm(),px=B[0]*x+B[2]*y,py=B[1]*x+B[3]*y,n=L.n,{bx,by,du,dv}=L;
  let U=0,V=0,W=0;
  // for each line of the outline: tan of half the angle it is seen under (signed), shared by the points at its two ends
  let ax=bx[n-1]-px,ay=by[n-1]-py,ra=Math.hypot(ax,ay),before=0,first=0;
  if(ra<1e-7)return [du[n-1],dv[n-1]];
  const tans=new Float64Array(n),rad=new Float64Array(n);
  for(let k=0,j=n-1;k<n;j=k++){
    const cx=bx[k]-px,cy=by[k]-py,rc=Math.hypot(cx,cy);
    if(rc<1e-7)return [du[k],dv[k]];
    const A=ax*cy-ay*cx,D=ax*cx+ay*cy,rr=ra*rc;
    if(D<0&&Math.abs(A)<1e-9*rr)return [(rc*du[j]+ra*du[k])/(ra+rc),(rc*dv[j]+ra*dv[k])/(ra+rc)];   // on the line itself
    tans[j]=D>0?A/(rr+D):(rr-D)/A;rad[k]=rc;ax=cx;ay=cy;ra=rc;
  }
  for(let k=0,j=n-1;k<n;j=k++){const w=(tans[j]+tans[k])/rad[k];U+=w*du[k];V+=w*dv[k];W+=w;}
  return [U/W,V/W];
}
// The change from curve a to curve b as a movement of the whole plane, or null when nothing moved: the point is found in
// the one copy whose old outline holds it (tested a hair to one side, as cellsFor does) and moved within that tile.
function curveCarry(a,b){
  const loops=carryLoops(a,b);if(loops.every(L=>L.still))return null;
  const W=G.W,H=G.H,ops=loops.map(L=>G.ops.map(op=>{
    const x=L.box,c=[ap(op,x[0],x[2]),ap(op,x[1],x[2]),ap(op,x[0],x[3]),ap(op,x[1],x[3])];
    return {op,iop:inv(op),bx:[Math.min(...c.map(p=>p[0])),Math.max(...c.map(p=>p[0])),Math.min(...c.map(p=>p[1])),Math.max(...c.map(p=>p[1]))]};}));
  let last=null;
  const holds=(c,hx,hy)=>{const L=loops[c.s],q=ap(c.inv,hx,hy);return pip(q[0],q[1],L.x,L.y,L.n);};
  const find=(hx,hy)=>{
    if(last&&holds(last,hx,hy))return last;
    for(let s=0;s<loops.length;s++){const L=loops[s],[x0,x1,y0,y1]=L.box;
      for(const {op,iop,bx} of ops[s])
        for(let m=Math.ceil((hx-bx[1])/W);m<=Math.floor((hx-bx[0])/W);m++)
          for(let n=Math.ceil((hy-bx[3])/H);n<=Math.floor((hy-bx[2])/H);n++){
            const q=ap(iop,hx-m*W,hy-n*H);
            if(q[0]<x0||q[0]>x1||q[1]<y0||q[1]>y1||!pip(q[0],q[1],L.x,L.y,L.n))continue;
            const t=comp([1,0,0,1,m*W,n*H],op);return last={s,t,inv:inv(t)};
          }
    }
    return null;   // only if the old outlines did not cover the plane (a damaged file): the point stays
  };
  const carry=(x,y)=>{
    const c=find(x+CELL_HAIR[0],y+CELL_HAIR[1]);if(!c)return [x,y];
    const q=ap(c.inv,x,y),d=meanMove(loops[c.s],q[0],q[1]),t=c.t;
    return [x+t[0]*d[0]+t[2]*d[1],y+t[1]*d[0]+t[3]*d[1]];
  };
  carry.fine=2;  // cells: longer pieces of a line are cut before they are moved (08b movePath)
  return carry;
}
// The painting goes with a change of curve from a to b (S holds the new cells; before: the state before). The strokes move
// by the map above, stamps keeping their size. The old pixel painting is redrawn in each tile that changed cells, every
// corner of the new cells looking up where it came from (the same weights, taken from the new outline back to the old).
// Returns the map, for the bucket fills (14b).
function curveFollow(before,a,b){
  if(!a||a.lp.length!==b.lp.length)return morphPaint(before);
  const fwd=before.sym===S.sym&&before.count===S.count&&before.N===S.N&&S.art===before.art&&(before.art||NOART).length?curveCarry(a,b):null;
  if(fwd)S.art=moveArt(before.art,fwd,true);
  S.paint=before.paint;
  if(before.paint.some(p=>p)&&before.sym===S.sym&&before.count===S.count){
    const back=carryLoops(b,a);
    pixelFollow(before,before.paint.map((p,t)=>{
      if(!p||t>=S.count)return null;
      const now=S;S=before;const o=anatomy(t);S=now;const n=anatomy(t);
      if(!n.px.length||!o.px.length||n.px.length===o.px.length&&n.px.every(c=>o.set.has(pairKey(c[0],c[1]))))return null;
      for(const c of n.corners.values()){const d=meanMove(back[t],c.x,c.y);c.u=-d[0];c.v=-d[1];}
      return {o,n};
    }));
  }
  return fwd;
}
