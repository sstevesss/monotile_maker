// ---------- curves: the tile outline as smooth curves with points and handles ----------
// The Curves tool traces the outline into a few points joined by smooth curves (cubic Béziers). The outline is
// cut into sides at its corners (where three or more tiles meet); every side has a partner side, the one a
// neighbouring copy lays against it, and the partner is always the same curve carried over by that copy's map.
// So moving a point moves its partners and the copies still fit. Letting go hands every cell to the copy its
// centre lies in (the cells stay the source of truth), and the curve is drawn instead of the cells for as long
// as the cells are the ones it made.
// A curve: {sig: the cells it belongs to (cellSig), P: per side [corner, handle, handle, point, ..., corner] in
// the tile's own lattice coordinates, sm: per side one flag per point (true: the curve runs smoothly through it),
// sd: per side [species, partner side, map onto the partner, reversed], lp: per species its sides in order}.
// Points that must agree (partners, shared corners) are tied together by a union-find whose links carry maps: each
// point is map(root). A root that some chain of links maps onto itself can only move where those maps keep it:
// a turning point stays put, a point on a mirror slides along it.
// var, not let: shapes() can run while the page starts, before this file has been reached
var curveTool=false,curveLock=false,curveCells=false,cLive=null,cNudge=null,cSel=null,cFocus=null,cAdd=null,cTraced=null,cCellCache=null;
const CELL_HAIR=[1e-6,3e-7]; // see cellsFor
const CURVE_MAX=24; // points per side, corners included
const CURVE_COLS=['#ffd23f','#4cc9f0','#f72585','#80ed99','#ff9f1c','#c77dff','#90e0ef','#e9ff70','#ff8fab','#a0c4ff'];
// one number for the cells as they are; a curve is used only while it matches
function cellSig(){
  let h=2166136261;
  for(let k=0;k<G.K;k++){h=Math.imul(h^S.s[k],16777619);const m=S.h[k];for(let i=0;i<6;i++)h=Math.imul(h^(m[i]|0),16777619);}
  return S.N+S.sym+S.count+':'+(h>>>0);
}
function cellShapes(sig){
  const key=sig+'|'+val('smooth')+'|'+$('straight').checked;
  if(!cCellCache||cCellCache.key!==key)cCellCache={key,sh:[...Array(S.count).keys()].map(s=>outline(s,val('smooth')))};
  return cCellCache.sh;
}
// the curve in use: one being dragged or nudged, the tile's own, or (while Curves is picked) a fresh tracing
const curveLiveNow=()=>cNudge?cNudge.live:cLive&&drag===cLive.d?cLive.cur:null;
function curveNow(){
  const live=curveLiveNow();if(live)return live;
  if(!S.curve&&!curveTool)return null;
  const sig=cellSig();
  if(S.curve&&S.curve.sig!==sig)S.curve=null; // the cells were changed some other way
  if(S.curve)return S.curve;
  return curveTool?curveTrace(sig):null;
}
// shapes() while a curve is in use: the curve's outline, with the cells' own outline kept for matching edges
function curveShapes(){
  if(!cLive&&!cNudge&&!S.curve&&!curveTool)return null;
  const cur=curveNow();if(!cur)return null;
  const cells=cellShapes(cur.sig||cellSig());
  return cells.map((loops,s)=>loops.map((l,i)=>{const pts=i?[]:curveLoop(cur,s);return {pts,chord:pts,raw:l.raw,js:l.js,edge:l.pts};}));
}

// ----- tracing: sides from the cells, then a few curves fitted to each -----
function curveTopo(){
  if(G.strip){
    // the kind that makes the same moves over the whole page, where Curves do work
    const twin=SQUARE.names[{p111:'p1',p1a1:'pg',p1m1:'pm',p112:'p2',p2mg:'pmg'}[G.sym]];
    return {why:'Curves are not ready for strips yet. Push, Grow, Carve and Smooth step all work on a strip.'+(twin?` For Curves, pick ${twin[2]} (${twin[0]}): the same moves, filling the page.`:'')};}
  const sh=cellShapes(cellSig()),sd=[],lp=[],keys=new Map(),key=(s,l)=>s+'|'+l.map(p=>p[0]+','+p[1]).join(' ');
  for(let s=0;s<S.count;s++){
    if(sh[s].length!==1)return {why:'Curves need each tile in one piece, with no holes. Try a smooth step or Push first.'};
    const {raw,js}=sh[s][0],n=raw.length;if(js.length<2)return {why:'This tile has too few corners for curves.'};
    const list=[];
    for(let x=0;x<js.length;x++){
      const j=js[x],len=mod(js[(x+1)%js.length]-j,n)||n,mid=(j+(len>>1))%n,a=raw[mid],b=raw[(mid+1)%n];
      const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],nx=-(b[1]-a[1])*0.2,ny=(b[0]-a[0])*0.2;
      const o1=ownerAt(m[0]+nx,m[1]+ny),o2=ownerAt(m[0]-nx,m[1]-ny),me={s,t:I},other=is(o1,me)?o2:is(o2,me)?o1:null;
      if(!other||is(other,me))return {why:'Curves could not follow this tile’s edges.'};
      const pts=[];for(let i=0;i<=len;i++)pts.push(raw[(j+i)%n]);
      keys.set(key(s,pts),sd.length);list.push(sd.length);sd.push({s,raw:pts,nb:other});
    }
    lp.push(list);
  }
  for(const d of sd){
    const g=inv(d.nb.t),m=d.raw.map(p=>ap(g,p[0],p[1]));
    let b=keys.get(key(d.nb.s,m)),rev=false;
    if(b===undefined){b=keys.get(key(d.nb.s,m.reverse()));rev=true;}
    if(b===undefined)return {why:'Curves could not follow this tile’s edges.'};
    d.pair=[d.s,b,g,rev];
  }
  return {sd,lp};
}
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const bezAt=(a,b,c,d,t)=>{const u=1-t,A=u*u*u,B=3*u*u*t,C=3*u*t*t,D=t*t*t;return [A*a[0]+B*b[0]+C*c[0]+D*d[0],A*a[1]+B*b[1]+C*c[1]+D*d[1]];};
const bezLine=(a,z)=>[a.slice(),lerp(a,z,1/3),lerp(a,z,2/3),z.slice()];
// Fit a chain of cubic curves to points d (ends kept), splitting where the error is largest
// (after Philip Schneider's method in Graphics Gems, 1990). At most maxSeg pieces: the tolerance grows until it fits.
function bezFit(d,tol,maxSeg){
  if(d.length<4)return bezLine(d[0],d[d.length-1]);
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],nrm=v=>{const l=Math.hypot(v[0],v[1])||1;return [v[0]/l,v[1]/l];},dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
  const one=(i0,i1,t1,t2)=>{
    const n=i1-i0,a=d[i0],z=d[i1],u=[0];
    for(let i=1;i<=n;i++)u.push(u[i-1]+Math.hypot(d[i0+i][0]-d[i0+i-1][0],d[i0+i][1]-d[i0+i-1][1]));
    const L=u[n]||1;for(let i=0;i<=n;i++)u[i]/=L;
    const gen=()=>{
      let c00=0,c01=0,c11=0,x0=0,x1=0;
      for(let i=0;i<=n;i++){const t=u[i],s=1-t,b0=s*s*s,b1=3*s*s*t,b2=3*s*t*t,b3=t*t*t,A1=[t1[0]*b1,t1[1]*b1],A2=[t2[0]*b2,t2[1]*b2];
        c00+=dot(A1,A1);c01+=dot(A1,A2);c11+=dot(A2,A2);
        const r=[d[i0+i][0]-(a[0]*(b0+b1)+z[0]*(b2+b3)),d[i0+i][1]-(a[1]*(b0+b1)+z[1]*(b2+b3))];x0+=dot(A1,r);x1+=dot(A2,r);}
      const det=c00*c11-c01*c01,seg=Math.hypot(z[0]-a[0],z[1]-a[1]);
      let al=Math.abs(det)>1e-12?(x0*c11-x1*c01)/det:0,ar=Math.abs(det)>1e-12?(c00*x1-c01*x0)/det:0;
      if(al<seg*1e-3||ar<seg*1e-3||al>seg*3||ar>seg*3)al=ar=seg/3;
      return [a,[a[0]+t1[0]*al,a[1]+t1[1]*al],[z[0]+t2[0]*ar,z[1]+t2[1]*ar],z];
    };
    let bz=gen();
    for(let it=0;it<3;it++){ // move each parameter to the nearest point on the curve (Newton), then fit again
      for(let i=1;i<n;i++){const t=u[i],[p0,p1,p2,p3]=bz,s=1-t,q=bezAt(p0,p1,p2,p3,t),e=sub(q,d[i0+i]);
        const q1=[3*(s*s*(p1[0]-p0[0])+2*s*t*(p2[0]-p1[0])+t*t*(p3[0]-p2[0])),3*(s*s*(p1[1]-p0[1])+2*s*t*(p2[1]-p1[1])+t*t*(p3[1]-p2[1]))];
        const q2=[6*(s*(p2[0]-2*p1[0]+p0[0])+t*(p3[0]-2*p2[0]+p1[0])),6*(s*(p2[1]-2*p1[1]+p0[1])+t*(p3[1]-2*p2[1]+p1[1]))];
        const den=dot(q1,q1)+dot(e,q2);if(Math.abs(den)>1e-12)u[i]=Math.min(1,Math.max(0,t-dot(e,q1)/den));}
      bz=gen();
    }
    let worst=0,at=i0+(n>>1);
    for(let i=1;i<n;i++){const q=bezAt(...bz,u[i]),e=(q[0]-d[i0+i][0])**2+(q[1]-d[i0+i][1])**2;if(e>worst){worst=e;at=i0+i;}}
    return {bz,err:Math.sqrt(worst),at};
  };
  const endTan=(i,j)=>nrm(sub(d[j],d[i]));
  for(;;tol*=1.4){
    const out=[d[0]];let count=0,over=false;
    const rec=(i0,i1,t1,t2,depth)=>{
      if(over)return;
      const f=one(i0,i1,t1,t2);
      if(f.err<=tol||i1-i0<6||depth>10){if(++count>maxSeg){over=true;return;}out.push(f.bz[1],f.bz[2],f.bz[3]);return;}
      const k=Math.max(i0+3,Math.min(i1-3,f.at)),tc=endTan(k+1,k-1);
      rec(i0,k,t1,tc,depth+1);rec(k,i1,[-tc[0],-tc[1]],t2,depth+1);
    };
    const n=d.length-1;rec(0,n,endTan(0,Math.min(n,2)),endTan(n,Math.max(0,n-2)),0);
    if(!over)return out;
  }
}
// the fitting runs where a cell edge is one unit long, so curves are judged by how they look
function curveMetric(){const b=basis(0),det=b.a*b.d-b.b*b.c;
  return {to:p=>[b.a*p[0]+b.c*p[1],b.b*p[0]+b.d*p[1]],from:q=>[(b.d*q[0]-b.c*q[1])/det,(-b.b*q[0]+b.a*q[1])/det]};}
// fit curves to dense points along every side (dense[i], ends on the corners); partners are carried over
function curveFit(sd,lp,dense,tol){
  const B=curveMetric(),P=[],fit=(d,max)=>{const f=bezFit(d.map(B.to),tol,max).map(B.from);f[0]=d[0].slice();f[f.length-1]=d[d.length-1].slice();return f;};
  sd.forEach(([s,b,g,rev],i)=>{
    if(P[i])return;const d=dense[i],a=d[0],z=d[d.length-1];let pts;
    if(b===i&&!rev)pts=bezLine(a,z); // lies along a mirror
    else if(b===i){ // a half turn about the middle: fit one half, the other half is the first turned round
      const c=lerp(a,z,0.5);let m=1,best=Infinity;
      d.forEach((p,k)=>{const e=(p[0]-c[0])**2+(p[1]-c[1])**2;if(k&&e<best){best=e;m=k;}});
      const h=fit(d.slice(0,m).concat([c]),(CURVE_MAX-1)>>1);h[h.length-1]=c;
      pts=h.concat(h.slice(0,-1).reverse().map(p=>ap(g,p[0],p[1])));
    }else pts=fit(d,CURVE_MAX-1);
    P[i]=pts;
    if(b!==i)P[b]=(rev?pts.slice().reverse():pts).map(p=>ap(g,p[0],p[1]));
  });
  const sm=P.map(p=>Array.from({length:(p.length-1)/3+1},(_,k)=>k>0&&k<(p.length-1)/3));
  return {P,sm,sd,lp};
}
function smoothRun(pts,it){
  let p=pts.map(q=>q.slice());const n=p.length;
  for(let k=0;k<it;k++)p=p.map((q,i)=>i===0||i===n-1?q:[(p[i-1][0]+2*q[0]+p[i+1][0])/4,(p[i-1][1]+2*q[1]+p[i+1][1])/4]);
  return p;
}
const curveTol=()=>Math.max(0.7,S.N/45);
// the outline traced into curves (worked out once for these cells); null, with the reason kept, if it cannot be
function curveTrace(sig){
  if(cTraced&&cTraced.sig===sig)return cTraced.cur;
  const t=curveTopo();cTraced={sig,cur:null,why:t.why||''};if(t.why)return null;
  // a loose fit can stray across a neighbour where edges run close together: fit more closely until it does not
  const tol=curveTol();
  for(const [it,k] of [[6,1],[6,0.5],[4,0.25],[2,0.12],[0,0.06]]){
    const c=curveFit(t.sd.map(d=>d.pair),t.lp,t.sd.map(d=>smoothRun(d.raw,it)),Math.max(0.15,tol*k));c.sig=sig;
    if(!rigOf(c).bad&&curvePolys(c))return cTraced.cur=c;
  }
  cTraced.why='Curves could not follow this tile’s edges: they run too close together. Try a smooth step first.';return null;
}

// ----- flattening: each side as a run of points, for drawing, hit tests and handing cells over -----
var cFlat=new WeakMap();
function curveFlats(cur){
  let f=cFlat.get(cur);if(f)return f;
  // how many pieces each curve is cut into. A side and its partner must be cut alike, or their runs of points would
  // weave across each other; maps need not keep lattice lengths (they do not on triangles), so one side of each pair
  // decides for both
  const count=p=>{const out=[];for(let k=0;k+3<p.length;k+=3){const [a,b,c,d]=[p[k],p[k+1],p[k+2],p[k+3]];
    out.push(Math.max(4,Math.min(32,Math.ceil(1.5*(Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(c[0]-b[0],c[1]-b[1])+Math.hypot(d[0]-c[0],d[1]-c[1]))))));}return out;};
  const steps=cur.P.map((p,i)=>{const [s,b,g,rev]=cur.sd[i],own=count(cur.P[Math.min(i,b)]);
    if(b===i&&rev)return own.map((v,k)=>Math.max(v,own[own.length-1-k]));
    return b<i&&rev?own.slice().reverse():own;});
  f=cur.P.map((p,j)=>{
    const pts=[p[0]],kt=[0];
    for(let k=0;k+3<p.length;k+=3){
      const [a,b,c,d]=[p[k],p[k+1],p[k+2],p[k+3]],n=steps[j][k/3]||8;
      for(let i=1;i<=n;i++){pts.push(bezAt(a,b,c,d,i/n));kt.push(k/3+i/n);}
    }
    return {pts,kt};
  });
  cFlat.set(cur,f);return f;
}
function curveLoop(cur,s){
  const f=curveFlats(cur),out=[];
  for(const i of cur.lp[s]){const p=f[i].pts;for(let k=1;k<p.length;k++)out.push(p[k]);}
  return out;
}

// ----- tying points together -----
var cRigs=new WeakMap();
function rigOf(cur){
  let r=cRigs.get(cur);if(r)return r;
  const off=[];let n=0;cur.P.forEach(p=>{off.push(n);n+=p.length;});
  const par=Array.from({length:n},(_,i)=>i),T=new Array(n).fill(I),stab=new Map(),side=new Int32Array(n),idx=new Int32Array(n);
  cur.P.forEach((p,i)=>p.forEach((_,j)=>{side[off[i]+j]=i;idx[off[i]+j]=j;}));
  const find=x=>{if(par[x]===x)return x;const p=par[x],r=find(p);if(p!==r){T[x]=comp(T[x],T[p]);par[x]=r;}return r;};
  const addStab=(r,m)=>{let l=stab.get(r);if(!l)stab.set(r,l=[]);if(!l.some(h=>same(h,m)))l.push(m);};
  // pos(y) = g(pos(x))
  const rel=(x,y,g)=>{const rx=find(x),ry=find(y),m=comp(inv(T[y]),comp(g,T[x]));
    if(rx===ry){if(!same(m,I))addStab(rx,m);return;}
    par[ry]=rx;T[ry]=m;const l=stab.get(ry);
    if(l){stab.delete(ry);const mi=inv(m);for(const h of l)addStab(rx,comp(mi,comp(h,m)));}};
  let bad=false;
  const prev=new Int32Array(cur.P.length),next=new Int32Array(cur.P.length);
  for(const l of cur.lp)l.forEach((i,x)=>{const k=l[(x+1)%l.length];next[i]=k;prev[k]=i;rel(off[i]+cur.P[i].length-1,off[k],I);});
  cur.sd.forEach(([s,b,g,rev],i)=>{const L=cur.P[i].length;if(cur.P[b].length!==L){bad=true;return;}
    for(let j=0;j<L;j++)rel(off[i]+j,off[b]+(rev?L-1-j:j),g);});
  const root=new Int32Array(n);for(let x=0;x<n;x++)root[x]=find(x);
  // every chain of links that comes back to the same point: the maps that point must stay fixed under
  const grp=new Map(),fixed=new Set();
  for(const [r,l] of stab){
    const out=[I],q=l.slice();
    while(q.length&&out.length<25){const h=q.pop();if(out.some(o=>same(o,h)))continue;out.push(h);for(const o of out.slice(1))q.push(comp(o,h),comp(h,o));}
    if(out.length>24||out.some(h=>h[0]===1&&h[1]===0&&h[2]===0&&h[3]===1&&(h[4]||h[5])))bad=true;
    grp.set(r,out);if(out.some(h=>h[0]*h[3]-h[1]*h[2]>0&&!same(h,I)))fixed.add(r);
  }
  const R=new Float64Array(2*n);
  for(let x=0;x<n;x++)if(root[x]===x){const p=cur.P[side[x]][idx[x]];R[2*x]=p[0];R[2*x+1]=p[1];rigProject(grp,R,x);}
  r={n,off,T,Ti:T.map(inv),root,side,idx,grp,fixed,R,bad,prev,next,cur};
  // the points must already agree (they do for a tracing; a file might not)
  for(let x=0;x<n&&!bad;x++){const q=rigPos(r,x),p=cur.P[side[x]][idx[x]];if(Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])>1e-3)bad=true;}
  r.bad=bad;cRigs.set(cur,r);return r;
}
function rigProject(grp,R,r){
  const l=grp.get(r);if(!l)return;let x=0,y=0;
  for(const h of l){const q=ap(h,R[2*r],R[2*r+1]);x+=q[0];y+=q[1];}
  R[2*r]=x/l.length;R[2*r+1]=y/l.length;
}
const rigPos=(r,x)=>{const o=r.root[x];return ap(r.T[x],r.R[2*o],r.R[2*o+1]);};
const rigCopy=r=>({...r,R:r.R.slice()});
const slotOf=(r,i,j)=>r.off[i]+j;
function rigSet(r,x,q){const o=r.root[x],p=ap(r.Ti[x],q[0],q[1]);r.R[2*o]=p[0];r.R[2*o+1]=p[1];rigProject(r.grp,r.R,o);}
// the curve with every point where the rig now puts it
function rigCurve(r,base){const P=base.P.map((p,i)=>p.map((_,j)=>rigPos(r,r.off[i]+j)));return {...base,P,sig:base.sig};}
// Move point x to q (both in the tile's own coordinates). A point takes its two handles along; a handle of a
// smooth point turns the opposite handle to keep the curve smooth there.
function rigMove(r,x,q,sm){
  const i=r.side[x],j=r.idx[x],last=r.cur.P[i].length-1;
  if(j%3===0){
    const was=rigPos(r,x);rigSet(r,x,q);const now=rigPos(r,x),dx=now[0]-was[0],dy=now[1]-was[1];
    const hs=[];if(j>0)hs.push(x-1);if(j<last)hs.push(x+1);
    if(j===0){const p=r.prev[i];hs.push(slotOf(r,p,r.cur.P[p].length-2));}
    if(j===last)hs.push(slotOf(r,r.next[i],1));
    const done=new Set([r.root[x]]),old=hs.map(y=>rigPos(r,y));
    hs.forEach((y,k)=>{if(done.has(r.root[y]))return;done.add(r.root[y]);rigSet(r,y,[old[k][0]+dx,old[k][1]+dy]);});
    if(r.keep)relayStraight(r); // straight pieces stay straight (11d)
  }else{
    rigSet(r,x,mirrorClamp(r,x,q));
    const a=j%3===1?j-1:j+1,o=j%3===1?j-2:j+2;
    if(a>0&&a<last&&sm[i][a/3]&&r.root[x+(o-j)]!==r.root[x]){
      const A=rigPos(r,x+(a-j)),h=rigPos(r,x),O=rigPos(r,x+(o-j)),L=Math.hypot(O[0]-A[0],O[1]-A[1]),v=[h[0]-A[0],h[1]-A[1]],l=Math.hypot(v[0],v[1]);
      if(l>1e-9)rigSet(r,x+(o-j),[A[0]-v[0]/l*L,A[1]-v[1]/l*L]);
    }
  }
}

// ----- handing the cells over -----
function pip(px,py,x,y,n){let c=false;for(let i=0,j=n-1;i<n;j=i++)if((y[i]>py)!==(y[j]>py)&&px<(x[j]-x[i])*(py-y[i])/(y[j]-y[i])+x[i])c=!c;return c;}
// a side crossing another part of the same outline
// (the sides are sorted into boxes and only those sharing a box are compared, so twice the points is twice the work, not four times)
function selfCrosses(pts){
  const n=pts.length;if(n<4)return false;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,len=0;
  for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];if(a[0]<x0)x0=a[0];if(a[0]>x1)x1=a[0];if(a[1]<y0)y0=a[1];if(a[1]>y1)y1=a[1];len+=Math.hypot(a[0]-b[0],a[1]-b[1]);}
  const B=Math.max(2*len/n,(x1-x0)/200,(y1-y0)/200)||1,w=Math.floor((x1-x0)/B)+1;  // a box: two sides long, at most 201 each way
  const last=new Int32Array(w*(Math.floor((y1-y0)/B)+1)).fill(-1),next=[],side=[];  // each box's sides, as a chain from the last one put in
  const turn=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  for(let i=0;i<n;i++){
    const a=pts[i],b=pts[(i+1)%n],ax=Math.min(a[0],b[0]),bx=Math.max(a[0],b[0]),ay=Math.min(a[1],b[1]),by=Math.max(a[1],b[1]);
    const X0=Math.floor((ax-x0)/B),X1=Math.floor((bx-x0)/B),Y0=Math.floor((ay-y0)/B),Y1=Math.floor((by-y0)/B);
    for(let Y=Y0;Y<=Y1;Y++)for(let X=X0;X<=X1;X++){
      const at=Y*w+X;
      for(let e=last[at];e>=0;e=next[e]){
        const j=side[e];if(j===i-1||(j===0&&i===n-1))continue;const c=pts[j],d=pts[(j+1)%n];
        if(Math.max(c[0],d[0])<ax||Math.min(c[0],d[0])>bx||Math.max(c[1],d[1])<ay||Math.min(c[1],d[1])>by)continue;
        const d1=turn(a,b,c),d2=turn(a,b,d),d3=turn(c,d,a),d4=turn(c,d,b);
        if(((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0)))return true;
      }
      next.push(last[at]);side.push(i);last[at]=next.length-1;
    }
  }
  return false;
}
// An edge of a neighbouring copy crossing the tile's own outline: an overlap, even one thinner than a cell. Partner
// edges lie on top of each other and only touch, which the strict test (with a small margin) does not count.
function copiesCross(polys){
  const B=3,grid=new Map(),key=(i,j)=>i*65536+j;
  for(let s=0;s<polys.length;s++){const {x,y,n}=polys[s];
    for(let a=0;a<n;a++){const b=(a+1)%n,i0=Math.floor(Math.min(x[a],x[b])/B),i1=Math.floor(Math.max(x[a],x[b])/B),j0=Math.floor(Math.min(y[a],y[b])/B),j1=Math.floor(Math.max(y[a],y[b])/B);
      for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=key(i,j);let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(s,a);}}}
  const o=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax),eps=1e-7,W=G.W,H=G.H;
  for(let s=0;s<polys.length;s++){const q=polys[s];
    for(const {op,bx} of q.ops){
      for(let m=Math.floor((polys.lo[0]-bx[1])/W)-1;m<=Math.ceil((polys.hi[0]-bx[0])/W)+1;m++)
        for(let n=Math.floor((polys.lo[1]-bx[3])/H)-1;n<=Math.ceil((polys.hi[1]-bx[2])/H)+1;n++){
          if(s===s&&m===0&&n===0&&same(op,I))continue; // the tile itself: selfCrosses looks after it
          if(bx[1]+m*W<polys.lo[0]||bx[0]+m*W>polys.hi[0]||bx[3]+n*H<polys.lo[1]||bx[2]+n*H>polys.hi[1])continue;
          const g=comp([1,0,0,1,m*W,n*H],op),X=new Float64Array(q.n),Y=new Float64Array(q.n);
          for(let a=0;a<q.n;a++){const p=ap(g,q.x[a],q.y[a]);X[a]=p[0];Y[a]=p[1];}
          for(let a=0;a<q.n;a++){const b=(a+1)%q.n,i0=Math.floor(Math.min(X[a],X[b])/B),i1=Math.floor(Math.max(X[a],X[b])/B),j0=Math.floor(Math.min(Y[a],Y[b])/B),j1=Math.floor(Math.max(Y[a],Y[b])/B);
            for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const l=grid.get(key(i,j));if(!l)continue;
              for(let z=0;z<l.length;z+=2){const p=polys[l[z]],c=l[z+1],d=(c+1)%p.n;
                const d1=o(X[a],Y[a],X[b],Y[b],p.x[c],p.y[c]),d2=o(X[a],Y[a],X[b],Y[b],p.x[d],p.y[d]),d3=o(p.x[c],p.y[c],p.x[d],p.y[d],X[a],Y[a]),d4=o(p.x[c],p.y[c],p.x[d],p.y[d],X[b],Y[b]);
                if((d1>eps&&d2<-eps||d1<-eps&&d2>eps)&&(d3>eps&&d4<-eps||d3<-eps&&d4>eps))return true;}}}
        }
    }
  }
  return false;
}
// the tile outlines as arrays, with their boxes; null if an outline crosses itself or a copy of either tile
function curvePolys(cur){
  const polys=[];
  for(let s=0;s<S.count;s++){
    const pts=curveLoop(cur,s),n=pts.length,x=new Float64Array(n),y=new Float64Array(n);let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    pts.forEach((p,i)=>{x[i]=p[0];y[i]=p[1];x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);});
    if(selfCrosses(pts))return null;
    polys.push({x,y,n,box:[x0,x1,y0,y1],ops:G.ops.map(op=>{
      const c=[ap(op,x0,y0),ap(op,x1,y0),ap(op,x0,y1),ap(op,x1,y1)];
      return {op,iop:inv(op),bx:[Math.min(...c.map(p=>p[0])),Math.max(...c.map(p=>p[0])),Math.min(...c.map(p=>p[1])),Math.max(...c.map(p=>p[1]))]};})});
  }
  polys.lo=[Math.min(...polys.map(p=>p.box[0])),Math.min(...polys.map(p=>p.box[2]))];polys.hi=[Math.max(...polys.map(p=>p.box[1])),Math.max(...polys.map(p=>p.box[3]))];
  return copiesCross(polys)?null:polys;
}
// every base cell goes to the one copy whose outline holds its centre; null if some centre is in none or two
function cellsFor(cur){
  const polys=curvePolys(cur);if(!polys)return null;
  const s2=new Array(G.K),h2=new Array(G.K),W=G.W,H=G.H;
  for(let k=0;k<G.K;k++){
    // a centre exactly on a straight side (a pair's exact outline) is tested a hair to one side, the same hair for every copy, so one tile holds it
    const cx=G.centres[k][0]+CELL_HAIR[0],cy=G.centres[k][1]+CELL_HAIR[1];let hits=0;
    for(let s=0;s<S.count;s++){const pl=polys[s],[x0,x1,y0,y1]=pl.box;
      for(const {op,iop,bx} of pl.ops)
        for(let m=Math.ceil((cx-bx[1])/W);m<=Math.floor((cx-bx[0])/W);m++)
          for(let n=Math.ceil((cy-bx[3])/H);n<=Math.floor((cy-bx[2])/H);n++){
            const q=ap(iop,cx-m*W,cy-n*H);
            if(q[0]<x0||q[0]>x1||q[1]<y0||q[1]>y1||!pip(q[0],q[1],pl.x,pl.y,pl.n))continue;
            if(++hits>1)return null;s2[k]=s;h2[k]=comp([1,0,0,1,m*W,n*H],op);
          }
    }
    if(!hits)return null;
  }
  return {s:s2,h:h2};
}
const CURVE_UNDONE='That would make the tiles overlap or cross themselves, so it went back.';
// make cur the tile's curve, handing the cells over; one Undo step. False (and nothing changed) if it cannot be.
function curveApply(cur){
  const old=curveNow(),before=copy(S),os=S.s,oh=S.h,r=doublesBack(cur)&&!(S.curve&&doublesBack(S.curve))?null:cellsFor(cur);
  if(r){S.s=r.s;S.h=r.h;}
  if(!r||[...Array(S.count).keys()].some(s=>!S.s.includes(s))||!whole()&&!tidy()){
    S.s=os;S.h=oh;cache=null;redraw();say(CURVE_UNDONE);return false;}
  S.curve={...cur,sig:cellSig()};cache=null;fillsFollow(before,curveFollow(before,old,cur));remember(before);refresh();return true;
}
// would letting go here be accepted? (the same tests as curveApply, nothing changed)
function curveOk(cur,mayBack){
  if(!mayBack&&doublesBack(cur))return false;
  const r=cellsFor(cur);if(!r)return false;
  const os=S.s,oh=S.h;S.s=r.s;S.h=r.h;cache=null;
  const ok=[...Array(S.count).keys()].every(s=>S.s.includes(s))&&(whole()||tidy());
  S.s=os;S.h=oh;cache=null;return ok;
}
// a change to the points that leaves the shape as it is (adding a point, Sharp): no cells move
function curveKeep(cur){const before=copy(S);S.curve={...cur,sig:cellSig()};cache=null;remember(before);refresh();}

// ----- the points under the pointer -----
// Points are shown on one copy of the tile: the one under the pointer, kept while the pointer stays near it
// (only while nothing is picked: a picked point keeps its copy until a click elsewhere; force moves it at once)
function curveFocus(at,force){
  const cur=curveNow();if(!cur||!at||cSel&&!force)return;
  const g=toGrid(...at),o=ownerAt(g[0],g[1]);
  // One tile view: the points stay on the shown tile (on the one under the pointer when there are two)
  if(single){const s=same(o.t,I)?o.s:cFocus&&cFocus.s<S.count?cFocus.s:0;if(!cFocus||cFocus.s!==s||!same(cFocus.t,I))cFocus={s,t:I};return;}
  if(cFocus&&cFocus.s===o.s&&same(cFocus.t,o.t))return;
  if(cFocus&&cFocus.s<S.count&&!force){const M=screen(),near=Math.max(14,M.s*1.2),f=curveFlats(cur);
    for(const i of cur.lp[cFocus.s]){for(const p of f[i].pts){const q=PT(M,...ap(cFocus.t,...p));if(Math.abs(q[0]-at[0])<near&&Math.abs(q[1]-at[1])<near)return;}
      for(const p of cur.P[i]){const q=PT(M,...ap(cFocus.t,...p));if(Math.abs(q[0]-at[0])<near&&Math.abs(q[1]-at[1])<near)return;}}}
  cFocus={s:o.s,t:o.t};
}
function curveHit(at){
  const cur=curveNow();if(!cur||!cFocus)return null;
  const M=screen(),t=cFocus.t,near=phone()?22:10,d2=(p)=>{const q=PT(M,...ap(t,...p));return (q[0]-at[0])**2+(q[1]-at[1])**2;};
  // handles of the picked side first, then points and corners, then the curve itself
  if(cSel&&cSel.s===cFocus.s&&same(cSel.t,t)&&cur.P[cSel.i]){let best=null,bd=near*near;
    cur.P[cSel.i].forEach((p,j)=>{if(j%3&&handleShown(cur,cSel.i,j)){const e=d2(p);if(e<bd){bd=e;best={i:cSel.i,j};}}});if(best)return best;}
  let best=null,bd=near*near;
  for(const i of cur.lp[cFocus.s])cur.P[i].forEach((p,j)=>{if(j%3===0){const e=d2(p);if(e<bd-1e-6){bd=e;best={i,j};}}});
  if(best)return best;
  const f=curveFlats(cur);bd=near*near;
  for(const i of cur.lp[cFocus.s])f[i].pts.forEach((p,k)=>{const e=d2(p);if(e<bd){bd=e;best={i,kt:f[i].kt[k],curve:true};}});
  if(!best)return null;
  // closer along the piece of curve found
  const p=cur.P[best.i],k=Math.min(Math.floor(best.kt),(p.length-1)/3-1),seg=[p[3*k],p[3*k+1],p[3*k+2],p[3*k+3]];
  let tb=best.kt-k,eb=Infinity;for(let s=-12;s<=12;s++){const tt=Math.min(1,Math.max(0,best.kt-k+s/(12*16))),e=d2(bezAt(...seg,tt));if(e<eb){eb=e;tb=tt;}}
  return {i:best.i,k,t:tb,curve:true,at:PT(M,...ap(t,...bezAt(...seg,tb)))};
}
// the same spot on every side tied to side i: [side, piece, t]
function curveOrbit(cur,i,k,t){
  const seen=new Map(),q=[[i,k,t]],out=[];
  while(q.length){const [a,ka,ta]=q.pop(),key=a+':'+ka+':'+ta.toFixed(6);if(seen.has(key))continue;seen.set(key,1);out.push([a,ka,ta]);
    const [s,b,g,rev]=cur.sd[a],n=(cur.P[a].length-1)/3;q.push(rev?[b,n-1-ka,1-ta]:[b,ka,ta]);}
  return out;
}
// the same point on every side tied to side i: [side, index]
function pointOrbit(cur,i,j){
  const seen=new Set(),q=[[i,j]],out=[];
  while(q.length){const [a,ja]=q.pop();if(seen.has(a+':'+ja))continue;seen.add(a+':'+ja);out.push([a,ja]);
    const [s,b,g,rev]=cur.sd[a],L=cur.P[a].length;q.push([b,rev?L-1-ja:ja]);}
  return out;
}
const curveCount=(cur,i)=>(cur.P[i].length-1)/3+1;
function curveAddAt(h){
  const cur=curveNow(),orbit=curveOrbit(cur,h.i,h.k,h.t),per=new Map();
  for(const [a,k,t] of orbit){if(t<1e-3||t>1-1e-3)return;if(!per.has(a))per.set(a,[]);per.get(a).push([k,t]);}
  for(const [a,l] of per)if(curveCount(cur,a)+l.length>CURVE_MAX){say(`An edge can have at most ${CURVE_MAX} points. Remove one first, or use Tidy up.`);return;}
  const P=cur.P.slice(),sm=cur.sm.slice();
  for(const [a,l] of per){
    const p=P[a].slice(),f=sm[a].slice();
    l.sort((x,y)=>y[0]-x[0]||y[1]-x[1]);
    let lastK=-1,lastT=1;
    for(let [k,t] of l){if(k===lastK)t/=lastT;lastK=k;lastT=t;
      const [A,B,C,D]=p.slice(3*k,3*k+4),ab=lerp(A,B,t),bc=lerp(B,C,t),cd=lerp(C,D,t),abc=lerp(ab,bc,t),bcd=lerp(bc,cd,t),m=lerp(abc,bcd,t);
      // with Straight lines on, a point put on a straight piece is a corner between two straight sides
      p.splice(3*k,4,A,ab,abc,m,bcd,cd,D);f.splice(k+1,0,!(linesOn()&&pieceStraight([A,B,C,D],0)));}
    P[a]=p;sm[a]=f;
  }
  curveKeep({...cur,P,sm});
  // pick the new point: on the clicked side, the one at the clicked spot
  const at=bezAt(...cur.P[h.i].slice(3*h.k,3*h.k+4),h.t);let best=0,bd=Infinity;
  S.curve.P[h.i].forEach((p,j)=>{const e=(p[0]-at[0])**2+(p[1]-at[1])**2;if(j%3===0&&e<bd){bd=e;best=j;}});
  cSel=cFocus?{i:h.i,j:best,s:cFocus.s,t:cFocus.t}:null;curveUi();
}
// ----- the panel's buttons -----
const selAnchor=()=>{const cur=curveNow();return cur&&cSel&&cur.P[cSel.i]&&cSel.j%3===0&&cSel.j>0&&cSel.j<cur.P[cSel.i].length-1?cur:null;};
function curveRemove(){
  const cur=selAnchor();if(!cur||curveLock)return;
  const r=rigOf(cur);if(r.fixed.has(r.root[slotOf(r,cSel.i,cSel.j)])){say('That point sits on a turning point, so it stays.');return;}
  const per=new Map();for(const [a,j] of pointOrbit(cur,cSel.i,cSel.j)){if(!per.has(a))per.set(a,[]);per.get(a).push(j);}
  const P=cur.P.slice(),sm=cur.sm.slice();
  for(const [a,l] of per){const p=P[a].slice(),f=sm[a].slice();l.sort((x,y)=>y-x);for(const j of l){
    const lines=linesOn()&&pieceStraight(p,j/3-1)&&pieceStraight(p,j/3);
    p.splice(j-1,3);f.splice(j/3,1);
    if(lines)p.splice(j-3,4,...bezLine(p[j-3],p[j])); // two straight sides lose their corner: one straight side
  }P[a]=p;sm[a]=f;}
  if(curveApply({...cur,P,sm}))cSel=null;curveUi();
}
function curveSmooth(on){
  const cur=selAnchor();if(!cur)return;
  const sm=cur.sm.slice();for(const [a,j] of pointOrbit(cur,cSel.i,cSel.j)){sm[a]=sm[a].slice();sm[a][j/3]=on;}
  if(!on){if(linesOn())sharpStraight(cur,sm);else curveKeep({...cur,sm});curveUi();return;}
  // line the two handles up through the point
  const r=rigCopy(rigOf(cur)),x=slotOf(r,cSel.i,cSel.j),A=rigPos(r,x),a=rigPos(r,x-1),b=rigPos(r,x+1);
  const v=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...v)||1,la=Math.hypot(A[0]-a[0],A[1]-a[1]),lb=Math.hypot(b[0]-A[0],b[1]-A[1]);
  rigSet(r,x-1,[A[0]-v[0]/l*la,A[1]-v[1]/l*la]);if(r.root[x+1]!==r.root[x-1])rigSet(r,x+1,[A[0]+v[0]/l*lb,A[1]+v[1]/l*lb]);
  curveApply({...rigCurve(r,cur),sm});curveUi();
}
// Straighten edge: with a corner picked, both sides that meet there; with a handle or a smooth point picked, the side it
// is on. A side runs from one sharp point to the next, so the smooth points in between go and the corners stay.
function curveStraighten(){
  const cur=curveNow();if(!cur||!cSel||!cur.P[cSel.i])return;
  const i=cSel.i,j=cSel.j,r=rigOf(cur),n=a=>(cur.P[a].length-1)/3,m=j/3;
  const corner=j%3===0&&(m===0||m===n(i)||!cur.sm[i][m]);
  const q=!corner?[[i,Math.min(Math.floor(m),n(i)-1)]]
    :m===0?[[r.prev[i],n(r.prev[i])-1],[i,0]]:m===n(i)?[[i,m-1],[r.next[i],0]]:[[i,m-1],[i,m]];
  // the run of pieces round each, and the same run on every side tied to it
  const runs=new Map(),todo=q.map(([a,k])=>{let from=k,to=k+1;while(from>0&&cur.sm[a][from])from--;while(to<n(a)&&cur.sm[a][to])to++;return [a,from,to];});
  while(todo.length){
    const [a,from,to]=todo.pop();if(!runs.has(a))runs.set(a,new Map());if(runs.get(a).has(from))continue;runs.get(a).set(from,to);
    const [s,b,g,rev]=cur.sd[a];todo.push(rev?[b,n(b)-to,n(b)-from]:[b,from,to]);
  }
  const P=cur.P.slice(),sm=cur.sm.slice();
  for(const [a,l] of runs){const p=P[a].slice(),f=sm[a].slice();
    for(const [from,to] of [...l].sort((x,y)=>y[0]-x[0])){p.splice(3*from,3*(to-from)+1,...bezLine(p[3*from],p[3*to]));f.splice(from+1,to-from-1);f[from]=f[from+1]=false;}
    P[a]=p;sm[a]=f;}
  if(JSON.stringify(P)===JSON.stringify(cur.P)){say(corner?'Both sides here are straight already.':'That side is straight already.');return;}
  // the picked corner stays picked (its place in the list may have moved down)
  const at=cur.P[i][corner?j:3*todoFrom(runs,i,m)];
  if(curveApply({...cur,P,sm})){let best=0,bd=Infinity;
    S.curve.P[i].forEach((p,k)=>{const d=(p[0]-at[0])**2+(p[1]-at[1])**2;if(k%3===0&&d<bd-1e-9){bd=d;best=k;}});cSel={...cSel,j:best};}
  curveUi();
}
const todoFrom=(runs,i,m)=>Math.max(0,...[...runs.get(i).keys()].filter(k=>k<=m));
function curveTidy(){
  const cur=curveNow();if(!cur||curveLock)return;
  const dense=cur.P.map(p=>{
    // finer points along each side, so the new curve follows the old closely
    const out=[p[0]];for(let k=0;k+3<p.length;k+=3)for(let n=1;n<=24;n++)out.push(bezAt(p[k],p[k+1],p[k+2],p[k+3],n/24));return out;});
  const nc=curveFit(cur.sd,cur.lp,dense,0.3);
  // sides made of straight lines only are as they should be: a fit would round their corners
  cur.P.forEach((p,i)=>{for(let k=0;3*k+3<p.length;k++)if(!pieceStraight(p,k))return;nc.P[i]=p;nc.sm[i]=cur.sm[i];});
  if(nc.P.every((p,i)=>p.length===cur.P[i].length)){say('Already as few points as the shape needs.');return;}
  if(rigOf(nc).bad){say('Tidy up could not keep this shape.');return;}
  cSel=null;curveApply(nc);curveUi();
}

// ----- the pointer -----
function curveDown(at){
  curveSettle();curveFocus(at);
  const cur=curveNow();
  if(!cur){say((cTraced&&cTraced.why)||'Curves could not follow this tile’s edges.');return;}
  let h=curveHit(at);
  // with a point picked, a click away from its copy's points and curve lets go of it (a click on a tile's face is
  // the easy way to do that); a click on a point of another copy picks that point at once
  if(cSel&&!h){cSel=null;curveFocus(at,true);h=curveHit(at);if(h&&h.curve)h=null;}
  drag={kind:'curve',at,start:copy(S),moved:false};
  if(h&&!h.curve){
    cSel={i:h.i,j:h.j,s:cFocus.s,t:cFocus.t};
    const r=rigCopy(rigOf(cur)),x=slotOf(r,h.i,h.j);
    if(h.j%3===0&&r.fixed.has(r.root[x]))say('That point sits on a turning point, so it stays put.'+(cur.P[h.i].some((p,j)=>Math.abs(j-h.j)===1&&handleShown(cur,h.i,j))?' Its handles still move.':''));
    if(h.j%3===0)r.keep=keptStraight(r,cur,x);
    drag.x=x;drag.rig=r;drag.cur0=cur;drag.t=cFocus.t;cLive={d:drag,cur};fadeUi(true);
    drag.ref=ap(cFocus.t,...cur.P[h.i][h.j]);   // the Spiral view: where the point is on the plane, so the pointer's lattice point is taken in the copy nearest it
  }else if(h){drag.tap={...h,time:performance.now()};drag.straight=linesOn()&&pieceStraight(cur.P[h.i],h.k);}
  else cSel=null;
  curveUi();redraw();
}
function curveMove(at){
  const d=drag;
  if(Math.hypot(at[0]-d.at[0],at[1]-d.at[1])>5){d.moved=true;d.tap=null;
    if(d.straight){d.straight=false;say(curveLock?'Straight lines is on: switch it off to bend this side.':
      `Straight lines is on: ${phone()?'tap':'click'} to add a corner, or switch it off to bend this side.`);}}
  if(d.x===undefined||!d.moved)return;
  let g=toGrid(...at);if(spiralOn()&&d.ref){g=spNear(g,d.ref);d.ref=g;}   // (each step is taken nearest the last, so a long drag round the centre stays one piece)
  let q=ap(inv(d.t),g[0],g[1]);d.guides=null;
  if(linesOn()&&!cAlt&&d.rig.keep&&!spiralOn()){const s=snapCorner(d.rig,d.cur0,d.x,d.t,q);q=s.q;d.guides=s.guides;}
  dragTo(d,q);
}
// Move the dragged point to q, or as far towards it as the tiles still fit: dragged too far it stops at the last good
// place while the pointer goes on, and letting go keeps that place.
function dragTo(d,q){
  if(d.free===undefined){d.mayBack=!!S.curve&&doublesBack(S.curve);d.free=!curveOk(d.cur0,d.mayBack);}  // (a curve that was never good is not held back)
  const at=q=>{const r=rigCopy(d.rig);rigMove(r,d.x,q,d.cur0.sm);const cur=lineCurve(r,d.cur0);return d.free||curveOk(cur,d.mayBack)?{r,cur}:null;};
  let hit=at(q);
  if(!hit){
    let lo=rigPos(d.rig,d.x),hi=q;d.guides=null;
    for(let n=0;n<6;n++){const m=lerp(lo,hi,0.5),h=at(m);if(h){hit=h;lo=m;}else hi=m;}
  }
  if(hit){d.rig=hit.r;cLive={d,cur:hit.cur};}
  cache=null;
}
// A drag or nudge that ended where it began (a point that cannot move, or one put back) changes nothing: no Undo step.
const curveSame=(a,b)=>a.P.every((p,i)=>p.length===b.P[i].length&&p.every((q,j)=>Math.abs(q[0]-b.P[i][j][0])<1e-9&&Math.abs(q[1]-b.P[i][j][1])<1e-9))&&a.sm.every((f,i)=>f.every((on,m)=>!!on===!!b.sm[i][m]));
function curveUp(d){
  const live=cLive&&cLive.d===d?cLive.cur:null;cLive=null;cache=null;
  if(d.x!==undefined&&d.moved&&live){if(!curveSame(live,d.cur0))curveApply(live);}
  else if(d.tap&&performance.now()-d.tap.time<600){
    if(curveLock)say('Points are locked: untick "Lock points" to add more.');else curveAddAt(d.tap);}
  redraw();
}
cv.addEventListener('dblclick',e=>{
  if(!curveTool||curveLock)return;const h=curveHit(pos(e));
  if(h&&!h.curve&&h.j%3===0){cSel={i:h.i,j:h.j,s:cFocus.s,t:cFocus.t};curveRemove();}
});
// ----- arrow keys nudge the picked point or handle by a pixel (Shift: ten); the cells follow when nudging stops -----
let nudgeTimer=0;
function curveNudge(dx,dy){
  const cur=cNudge?cNudge.cur0:curveNow();if(!cur||!cSel||!cur.P[cSel.i]||!cur.P[cSel.i][cSel.j])return;
  if(!cNudge){const r0=rigCopy(rigOf(cur));if(cSel.j%3===0)r0.keep=keptStraight(r0,cur,slotOf(r0,cSel.i,cSel.j));cNudge={cur0:cur,rig:r0,live:cur};}
  const r=cNudge.rig,x=slotOf(r,cSel.i,cSel.j),M=screen(),at0=ap(cSel.t,...rigPos(r,x)),p=PT(M,...at0),g=spNear(toGrid(p[0]+dx,p[1]+dy),at0);
  const next=rigCopy(r);rigMove(next,x,ap(inv(cSel.t),g[0],g[1]),cur.sm);
  const moved=lineCurve(next,cur);if(curveOk(moved,!!S.curve&&doublesBack(S.curve))){cNudge.rig=next;cNudge.live=moved;}
  cache=null;redraw();
  clearTimeout(nudgeTimer);nudgeTimer=setTimeout(curveSettle,450);
}
function curveSettle(){clearTimeout(nudgeTimer);if(!cNudge)return;const n=cNudge;cNudge=null;cache=null;if(curveSame(n.live,n.cur0))redraw();else curveApply(n.live);}
function curveKey(e){
  const k=e.key,step=e.shiftKey?10:1,arrows={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
  if(arrows[k]&&cSel){e.preventDefault();curveNudge(...arrows[k]);return true;}
  if((k==='Delete'||k==='Backspace')&&cSel){e.preventDefault();if(curveLock)say('Points are locked: untick "Lock points" to remove them.');else curveRemove();return true;}
  if(k==='Escape'&&cSel){cSel=null;curveUi();redraw();return true;}
  return false;
}

// ----- drawing the points -----
function curveDraw(c,M,W,H){
  const cur=curveNow();if(!cur)return;
  if(cSel&&(!cur.P[cSel.i]||cSel.j>=cur.P[cSel.i].length))cSel=null;
  if(curveCells&&!spiralOn()){
    const sh=cellShapes(cur.sig||cellSig()),paths=sh.map(l=>pathOf(l.map(x=>x.pts)));
    c.save();c.setLineDash([4,3]);
    for(const {s,g} of (single?sh.map((_,s)=>({s,g:I})):instances(M,W,H))){c.setTransform(...dprM(M,g));c.lineWidth=1/M.s;c.strokeStyle='rgba(20,20,30,.55)';c.stroke(paths[s]);}
    c.restore();c.setTransform(window.devicePixelRatio||1,0,0,window.devicePixelRatio||1,0,0);
  }
  if(!cFocus||cFocus.s>=S.count||single&&!same(cFocus.t,I)){const mid=toGrid(cv.clientWidth/2,cv.clientHeight/2),o=ownerAt(mid[0],mid[1]);
    cFocus=single?{s:same(o.t,I)?o.s:0,t:I}:{s:o.s,t:o.t};}
  // while dragging or nudging, the rig in use already knows which points are tied (building one per frame would be waste)
  const t=cFocus.t,f=curveFlats(cur),Q=p=>PT(M,...ap(t,...p)),spv=spiralOn(),r=cNudge?cNudge.rig:cLive&&cLive.cur===cur?cLive.d.rig:rigOf(cur);
  if(spv&&spiral.kind==='disc'){   // (the disc: the tile's points are put where the pointer is, and stay on that sheet until the pointer is more than a tile and a half from them)
    let mx=0,my=0,mn=0;for(const i of cur.lp[cFocus.s])for(const p of cur.P[i]){const a=ap(t,...p);mx+=a[0];my+=a[1];mn++;}
    const c0=[mx/mn,my/mn];   // (the middle of the tile's points: every point is then within about half a repeat of it)
    if(!drag){const P=spPar(),pn=spdPinOf(P,c0);if(!(pn&&hover&&Math.hypot(hover[0]-pn.q[0],hover[1]-pn.q[1])<1.5*spTileEdge()*spdCell(P,pn.q[0],pn.q[1])))spdPinsClear();}
    spiralWin(c0);
    if(!spdPinOf(spPar(),c0)){   // (the middle is out of reach of the pointer's copy, beside a doubled corner: the tile's own points are tried, nearest the pointer first)
      const pts=[];for(const i of cur.lp[cFocus.s])for(const p of cur.P[i])pts.push(ap(t,...p));
      const g=hover?toGrid(...hover):c0;pts.sort((a,b)=>Math.hypot(a[0]-g[0],a[1]-g[1])-Math.hypot(b[0]-g[0],b[1]-g[1]));
      for(const q of pts.slice(0,12)){spiralWin(q);if(spdPinOf(spPar(),q))break;}}}
  const cls=new Map();cur.sd.forEach(([s,b],i)=>{const k=Math.min(i,b);if(!cls.has(k))cls.set(k,CURVE_COLS[cls.size%CURVE_COLS.length]);});
  c.lineCap=c.lineJoin='round';
  for(const i of cur.lp[cFocus.s]){
    const l=spv?spPoly(f[i].pts.map(p=>ap(t,...p))):f[i].pts.map(Q);c.beginPath();l.forEach((q,k)=>k&&!l[k-1].cut?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));
    c.lineWidth=6;c.strokeStyle='rgba(20,20,30,.5)';c.stroke();c.lineWidth=cSel&&cSel.i===i?3.5:2.5;c.strokeStyle=cls.get(Math.min(i,cur.sd[i][1]));c.stroke();
  }
  // handles of the picked side
  if(cSel&&cSel.s===cFocus.s&&same(cSel.t,t)){
    const p=cur.P[cSel.i].map(Q);
    for(let j=0;j<p.length;j++)if(j%3&&handleShown(cur,cSel.i,j)){const a=p[j%3===1?j-1:j+1];
      c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(p[j][0],p[j][1]);c.lineWidth=1.2;c.strokeStyle='rgba(255,255,255,.9)';c.stroke();
      c.beginPath();c.arc(p[j][0],p[j][1],4,0,7);c.fillStyle=cSel.j===j?'#ffd23f':'#fff';c.fill();c.lineWidth=1.5;c.strokeStyle='#15161c';c.stroke();}
  }
  for(const i of cur.lp[cFocus.s])cur.P[i].forEach((p,j)=>{
    if(j%3||j===cur.P[i].length-1)return; // each corner once: as the start of its side
    const q=Q(p),corner=j===0,picked=cSel&&cSel.s===cFocus.s&&same(cSel.t,t)&&(cSel.i===i&&cSel.j===j||corner&&cSel.j===cur.P[cSel.i].length-1&&r.next[cSel.i]===i);
    const stuck=r.fixed.has(r.root[slotOf(r,i,j)]);
    c.beginPath();if(corner)c.rect(q[0]-5,q[1]-5,10,10);else c.arc(q[0],q[1],5.5,0,7);
    c.fillStyle=picked?'#ffd23f':stuck?'#15161c':'#fff';c.fill();c.lineWidth=2;c.strokeStyle=stuck?'#fff':'#15161c';c.stroke();
  });
  if(cLive&&drag===cLive.d&&drag.guides)drawGuides(c,drag.guides);
  // where a click adds a point
  if(cAdd&&!curveLock&&!drag){c.beginPath();c.arc(cAdd[0],cAdd[1],7,0,7);c.fillStyle='rgba(255,255,255,.85)';c.fill();c.lineWidth=1.5;c.strokeStyle='#15161c';c.stroke();
    c.beginPath();c.moveTo(cAdd[0]-4,cAdd[1]);c.lineTo(cAdd[0]+4,cAdd[1]);c.moveTo(cAdd[0],cAdd[1]-4);c.lineTo(cAdd[0],cAdd[1]+4);c.stroke();}
  curveBar(M);
}
const dprM=(M,g)=>{const d=window.devicePixelRatio||1,a=M.a*d,b=M.b*d,c2=M.c*d,dd=M.d*d,e=M.e*d,f=M.f*d;
  return [a*g[0]+c2*g[1],b*g[0]+dd*g[1],a*g[2]+c2*g[3],b*g[2]+dd*g[3],a*g[4]+c2*g[5]+e,b*g[4]+dd*g[5]+f];};
function curveHover(at){
  if(!at||spiralOn()&&spiral.kind==='solid'&&solidOutside(at)){cAdd=null;return;}
  curveFocus(at);const h=curveHit(at);cAdd=h&&h.curve?h.at:null;
  cv.style.cursor=h&&!h.curve?'move':h?'copy':'crosshair';
}
// on a phone, a picked point gets a small bar of its own buttons above it
function curveBar(M){
  const bar=$('cBar'),cur=selAnchor(),show=!!cur&&phone()&&curveTool&&!drag&&same(cSel.t,cFocus.t);
  if(bar.hidden===!show&&!show)return;bar.hidden=!show;if(!show)return;
  const q=PT(M,...ap(cSel.t,...cur.P[cSel.i][cSel.j]));
  bar.style.left=Math.max(8,Math.min(innerWidth-bar.offsetWidth-8,q[0]-bar.offsetWidth/2))+'px';bar.style.top=Math.max(60,q[1]-bar.offsetHeight-22)+'px';
}
// the panel follows what is picked
function curveUi(){
  const cur=selAnchor(),on=cur&&cur.sm[cSel.i][cSel.j/3];
  for(const [a,b] of [['cSmooth','cbSmooth'],['cSharp','cbSharp']])for(const id of [a,b]){$(id).disabled=!cur;$(id).setAttribute('aria-pressed',!!cur&&(id.endsWith('Smooth')?!!on:!on));}
  $('cRemove').disabled=$('cbRemove').disabled=!cur||curveLock;$('cbRemove').hidden=curveLock;
  $('cStraight').disabled=!curveNow()||!cSel;$('cTidy').disabled=curveLock||!curveNow();
}
$('cSmooth').onclick=$('cbSmooth').onclick=()=>curveSmooth(true);
$('cSharp').onclick=$('cbSharp').onclick=()=>curveSmooth(false);
$('cRemove').onclick=$('cbRemove').onclick=curveRemove;
$('cStraight').onclick=curveStraighten;$('cTidy').onclick=curveTidy;
$('cCells').onchange=()=>{curveCells=$('cCells').checked;redraw();};
$('cLock').onchange=()=>{curveLock=$('cLock').checked;cAdd=null;curveUi();redraw();};
// picking Curves (or another tool)
function curveToolOn(on){
  if(curveTool===on)return;curveSettle();curveTool=on;cache=null;cFocus=null;cAdd=null;if(!on)cSel=null;
  document.querySelector('.page[data-page=Shape]').classList.toggle('curves',on);
  if(on&&!curveNow())say((cTraced&&cTraced.why)||'Curves could not follow this tile’s edges.');
  curveUi();
}
// saving: the curve goes into the design (older pages ignore it); opening checks it still ties together
const curveSave=c=>({P:c.P.map(p=>p.map(q=>[Math.round(q[0]*1e4)/1e4,Math.round(q[1]*1e4)/1e4])),sm:c.sm.map(f=>f.map(Number)),sd:c.sd,lp:c.lp});
function curveRead(o){
  try{
    const num=v=>Number.isFinite(v)&&Math.abs(v)<1e5,int=v=>Number.isInteger(v)&&Math.abs(v)<1e6;
    if(!o||!Array.isArray(o.P)||!Array.isArray(o.sm)||!Array.isArray(o.sd)||!Array.isArray(o.lp)||o.lp.length!==S.count)return null;
    const n=o.P.length;if(!n||n>400||o.sm.length!==n||o.sd.length!==n)return null;
    if(!o.P.every(p=>Array.isArray(p)&&p.length>=4&&p.length<=3*CURVE_MAX-2&&(p.length-1)%3===0&&p.every(q=>Array.isArray(q)&&q.length===2&&num(q[0])&&num(q[1]))))return null;
    if(!o.sm.every((f,i)=>Array.isArray(f)&&f.length===(o.P[i].length-1)/3+1))return null;
    if(!o.sd.every(d=>Array.isArray(d)&&d.length===4&&d[0]>=0&&d[0]<S.count&&int(d[1])&&d[1]>=0&&d[1]<n&&Array.isArray(d[2])&&d[2].length===6&&d[2].every(int)&&Math.abs(d[2][0]*d[2][3]-d[2][1]*d[2][2])===1&&typeof d[3]==='boolean'))return null;
    const all=o.lp.flat();if(!o.lp.every(Array.isArray)||all.length!==n||new Set(all).size!==n||!all.every(i=>int(i)&&i>=0&&i<n))return null;
    const c={P:o.P.map(p=>p.map(q=>q.slice())),sm:o.sm.map(f=>f.map(Boolean)),sd:o.sd.map(d=>[d[0],d[1],d[2].slice(),d[3]]),lp:o.lp.map(l=>l.slice()),sig:cellSig()};
    return rigOf(c).bad?null:c;
  }catch(e){return null;}
}
