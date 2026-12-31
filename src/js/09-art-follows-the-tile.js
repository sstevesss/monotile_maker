// ---------- art follows the tile ----------
// spread painted values a little way outwards from the pixels already set
function spread(a,done,edge){
  for(let ring=0;ring<Math.ceil(1.5*layerScale());ring++){
    const next=[];
    for(const i of edge){const x=i%L;
      for(const n of [x?i-1:-1,x<L-1?i+1:-1,i-L,i+L])if(n>=0&&n<L*L&&!done[n]){done[n]=1;a[n]=a[i];next.push(n);}}
    edge=next;
  }
}
// one number for a whole-number point (cells and cell corners), quicker than text keys
const pairKey=(x,y)=>(x+32768)*65536+(y+32768);
// cells of a tile, its corner points, and which corners lie on the edge
function anatomy(s){
  const px=tilePixels(s),set=new Set(px.map(p=>pairKey(p[0],p[1]))),corners=new Map();
  // a corner is inside the tile when every cell meeting there belongs to it: count the tile's cells at each corner
  for(const [x,y] of px)for(const [cx,cy] of GRID.corners(x,y)){
    const key=pairKey(cx,cy);let c=corners.get(key);
    if(!c)corners.set(key,c={x:cx,y:cy,edge:false,u:0,v:0,n:0});
    c.n++;
  }
  const meet=GRID.around(0,0).length,uneven=!!GRID.vertexNb;  // the fine grid has 4, 6 or 12 cells at a vertex
  for(const c of corners.values())c.edge=c.n<(uneven?GRID.around(c.x,c.y).length:meet);
  const cs=px.map(p=>GRID.centre(...p)),mean=[0,1].map(i=>cs.reduce((t,p)=>t+p[i],0)/px.length);
  // the same cells as numbers, for fast "is this point in the tile" tests
  const ids=new Set(cs.map(c=>GRID.id(c[0],c[1])));
  return {px,set,ids,corners,mean};
}
// Blend the movement of the inside corners: rounds, each moving every free corner well past the average of its neighbours
// (over-relaxation), in a fixed order, until nothing moves by more than SETTLED cells any more. Done on plain number arrays for speed.
// How far past: the best factor is 2/(1+sqrt(1-r*r)), where r is how much of an error one round of plain averaging leaves
// (H. Mahmoodi Darian, "The optimal relaxation parameter for the SOR method applied to the Poisson equation", 2025, arXiv 2501.09995).
// r is estimated from the number of inside corners, as if the tile were round: a round shape settles slowest for its size,
// so for any other shape the factor is a little high, which costs a few rounds and never the result.
const SETTLED=1e-4;
function relax(corners,free){
  const all=[...corners.values()],at=new Map(all.map((c,i)=>[c,i])),U=new Float64Array(all.length),V=new Float64Array(all.length);
  all.forEach((c,i)=>{U[i]=c.u;V[i]=c.v;});
  const F=free.length,me=new Int32Array(F),from=new Int32Array(F+1),nb=[];
  free.forEach((c,f)=>{me[f]=at.get(c);from[f]=nb.length;for(const m of c.near)nb.push(at.get(m));});from[F]=nb.length;
  const NB=Int32Array.from(nb);
  const r=Math.max(0,1-18.168/(4*F)),w=2/(1+Math.sqrt(1-r*r));  // (18.168: pi times the square of the first zero of the Bessel function J0)
  for(let it=0,most=1;it<250&&most>SETTLED;it++){
    most=0;
    for(let f=0;f<F;f++){
      const i=me[f],a=from[f],b=from[f+1];let u=0,v=0;
      for(let j=a;j<b;j++){u+=U[NB[j]];v+=V[NB[j]];}
      u=w*(u/(b-a)-U[i]);v=w*(v/(b-a)-V[i]);U[i]+=u;V[i]+=v;
      if(u>most)most=u;else if(-u>most)most=-u;if(v>most)most=v;else if(-v>most)most=-v;
    }
  }
  for(const f of free){const i=at.get(f);f.u=U[i];f.v=V[i];}
}
// How each tile's art is stretched from its old outline onto its new one: edge corners are matched to the nearest
// corner of the old edge, and the movement is blended smoothly across the inside. Returns, per tile kind, the old and
// new anatomy with a movement [u,v] on each new corner (a point p of the new tile came from p-[u,v] in the old one), or
// null where the tile did not change. Used by the Old painting (pixels) and the strokes alike.
function tileWarps(before,which){
  const now=S;
  S=before;const olds=which.map(t=>t<S.count?anatomy(t):null);S=now;
  return which.map((t,i)=>{
    const o=olds[i];if(!o)return null;
    const n=anatomy(t);if(!n.px.length||!o.px.length)return null;
    const shared=n.px.filter(p=>o.set.has(pairKey(p[0],p[1]))).length/n.px.length;
    if(shared===1&&n.px.length===o.px.length)return null;
    // after a wholesale change, line the two centres up first
    const shift=shared<0.7?[n.mean[0]-o.mean[0],n.mean[1]-o.mean[1]]:[0,0];
    const rim=[...o.corners.values()].filter(c=>c.edge),free=[];
    for(const c of n.corners.values()){
      if(!c.edge){c.near=(GRID.vertexNb?GRID.vertexNb(c.x,c.y):GRID.vertexSteps).map(([dx,dy])=>n.corners.get(pairKey(c.x+dx,c.y+dy))).filter(Boolean);free.push(c);continue;}
      let best=1e18;
      for(const r of rim){const dx=c.x-shift[0]-r.x,dy=c.y-shift[1]-r.y,d=dx*dx+dy*dy;if(d<best){best=d;c.u=c.x-r.x;c.v=c.y-r.y;}}
    }
    for(const c of free){c.u=shift[0];c.v=shift[1];}
    relax(n.corners,free);
    return {o,n};
  });
}
function morphPaint(before){
  const legacy=before.paint.some(a=>a)&&before.sym===S.sym&&before.count===S.count;
  const strokes=(before.art||NOART).length>0&&before.sym===S.sym&&before.count===S.count&&before.N===S.N&&S.art===before.art;
  if(!legacy)S.paint=before.paint;
  if(!legacy&&!strokes)return;
  // the tiles that need it: with paint (the Old painting), or with strokes (every tile, as strokes cross tile edges)
  const which=[...Array(before.paint.length).keys()].filter(t=>(legacy&&before.paint[t])||(strokes&&t<S.count));
  const warps=tileWarps(before,which),by=new Map(which.map((t,i)=>[t,warps[i]]));
  const carry=strokes?morphFwd(by):null;   // (handed back for fillsFollow)
  if(carry)S.art=moveArt(before.art,carry);
  if(legacy)pixelFollow(before,before.paint.map((_,t)=>by.get(t)));
  return carry;
}
// The old pixel painting redrawn in the tiles that changed: warps[t] is the old and new anatomy with each new corner's
// movement (tileWarps, or Curves' own, 11e), or nothing where the tile's painting stays.
function pixelFollow(before,warps){
  const k=layerScale(),off=1.5*S.N;
  S.paint=before.paint.map((old,t)=>{
    const w=old?warps[t]:null;if(!old||!w)return old;
    const {o,n}=w;
    const a=new Uint8Array(L*L),done=new Uint8Array(L*L),edge=[];
    for(const [cx,cy] of n.px){
      GRID.raster(cx,cy,k,off,GRID.corners(cx,cy).map(([x,y])=>{const c=n.corners.get(pairKey(x,y));return [c.u,c.v];}),(X,Y,u,v,du,dv)=>{
        let wx=u-du,wy=v-dv;
        // if that lands outside the old tile, pull towards its centre
        for(let tries=0;tries<10&&!o.ids.has(GRID.id(wx,wy));tries++){wx+=(o.mean[0]-wx)*0.1;wy+=(o.mean[1]-wy)*0.1;}
        const i=Math.floor((wx+off)*k),j=Math.floor((wy+off)*k),at=Y*L+X;
        a[at]=i>=0&&j>=0&&i<L&&j<L?old[j*L+i]:0;done[at]=1;edge.push(at);
      });
    }
    spread(a,done,edge);
    if(!a.some(v=>v))return null;
    a.stamp=++stampCount;return a;
  });
}
