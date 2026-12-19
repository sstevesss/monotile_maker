// ---------- follow the thread ----------
// P11: tap a painted line with Follow the thread and the whole line it joins lights up across the pattern, with a glow
// running along it, and a message says whether it loops, stops, or goes on forever. Worked out once per tap, never per frame.
//
// The painting is every stroke repeated by the kind of repeat: a stroke's copies in the plane are e(stroke) for every
// placement e = (whole repeat) . op . J . T (op one of G.ops, J an inner mirror, T the record's map), so up to a whole
// repeat each stroke has a few placements: these are the "nodes". Two nodes touch, one of them shifted by some whole
// repeats (dm, dn), when their centre lines come closer than their half widths: the "edges", found once on a torus (a
// grid of cells that wraps round at the repeat). Following edges from the tapped node and adding up the shifts gives each
// node of the thread a place; coming back to a node at another place means the thread repeats along that shift, so it goes
// on forever (one direction: a line across the pattern; two: a net over all of it). Otherwise it is one finite piece: a
// loop when none of its ends is loose.
var thread=null;  // the thread shown: {sig, nodes, places:[[node,dm,dn]], basis, kind, ...} or null
let threadCache=null;  // nodes and edges for the painting as it is (sig), kept for later taps
const THREAD_PIECES=6000,THREAD_PTS=25000;  // the most pieces, and points, drawn at once
function threadSig(){return [S.art,S.sym,S.N,S.count,angle(),stretch(),JSON.stringify(innerMaps()),layersOf(S).map(L=>L.id+(L.hide?'h':'')).join()];}
const sameSig=(a,b)=>a&&b&&a.length===b.length&&a.every((x,i)=>x===b[i]);
// the smallest stretch of B (lattice -> B-space), to turn B-space distances into lattice ones safely
function sigmaMin(B){const a=B[0],b=B[1],c=B[2],d=B[3],p=a*a+b*b,q=c*c+d*d,r=a*c+b*d,t=(p+q)/2,u=Math.sqrt(Math.max(0,(p-q)*(p-q)/4+r*r));return Math.sqrt(Math.max(1e-12,t-u));}
// half the width a stroke's line shows along its middle (Vine: the stem with its leaves close by; pattern brushes: the pieces)
const threadR=(g,i)=>(g.ws?Math.max(g.ws[i],g.ws[Math.min(i+1,g.ws.length-1)]):g.w)*(g.mg==='vine'?0.3:g.mg==='pat'?0.45:0.5);
function threadNodes(){
  const shown=new Set(shownLayers().map(L=>L.id)),Js=innerMaps(),W=G.W,H=G.H,B=Bm(),nodes=[],seen=new Map();
  for(const r of S.art){
    const g=r.g;if(g.k!=='line'||g.e||g.live||g.hd||!shown.has(lyOf(g)))continue;
    let ks=seen.get(g);if(!ks){ks=new Set();seen.set(g,ks);}
    for(const op of G.ops)for(const J of Js){
      const e=comp(op,comp(J,r.T)),m=Math.floor(e[4]/W+1e-7),n=Math.floor(e[5]/H+1e-7),f=[e[0],e[1],e[2],e[3],e[4]-m*W,e[5]-n*H];
      const key=f.map(v=>Math.round(v*1e4)).join(',');if(ks.has(key))continue;ks.add(key);
      // the centre line in lattice coordinates (long lines thinned to at most 600 points) and in B-space
      const p=g.p,np=p.length>>1,step=Math.max(1,Math.ceil(np/600)),px=[],bx=[],rs=[];
      for(let i=0;i<np;i+=step){const j=Math.min(i,np-1);const q=ap(f,p[2*j],p[2*j+1]);px.push(q[0],q[1]);bx.push(B[0]*q[0]+B[2]*q[1],B[1]*q[0]+B[3]*q[1]);rs.push(threadR(g,j));}
      if(((np-1)%step)!==0){const q=ap(f,p[2*np-2],p[2*np-1]);px.push(q[0],q[1]);bx.push(B[0]*q[0]+B[2]*q[1],B[1]*q[0]+B[3]*q[1]);rs.push(threadR(g,np-1));}
      let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(let i=0;i<px.length;i+=2){if(px[i]<x0)x0=px[i];if(px[i]>x1)x1=px[i];if(px[i+1]<y0)y0=px[i+1];if(px[i+1]>y1)y1=px[i+1];}
      nodes.push({g,f,px,bx,rs,box:[x0,y0,x1,y1],rMax:Math.max(...rs)});
    }
  }
  return nodes;
}
// the closest two segments (B-space) come: a from (ax,ay)-(bx,by), c from (cx,cy)-(dx,dy)
function segPt(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/L)):0;return Math.hypot(px-ax-t*dx,py-ay-t*dy);}
function segSeg(ax,ay,bx,by,cx,cy,dx,dy){
  const d1=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax),d2=(bx-ax)*(dy-ay)-(by-ay)*(dx-ax),d3=(dx-cx)*(ay-cy)-(dy-cy)*(ax-cx),d4=(dx-cx)*(by-cy)-(dy-cy)*(bx-cx);
  if(((d1>0&&d2<0)||(d1<0&&d2>0))&&((d3>0&&d4<0)||(d3<0&&d4>0)))return 0;
  return Math.min(segPt(ax,ay,cx,cy,dx,dy),segPt(bx,by,cx,cy,dx,dy),segPt(cx,cy,ax,ay,bx,by),segPt(dx,dy,ax,ay,bx,by));
}
// which nodes touch which, and with what shift. Worked out once for the painting as it is, as groups that grow (union-find
// carrying each node's place in its group, in whole repeats): a node b moved by (dm, dn) touching node a means b sits at a's
// place + (dm, dn). Touching nodes already in one group at those places teach nothing new, so most pairs are skipped without
// measuring them; a touch at another place adds a shift the group repeats along (its basis).
function inShifts(bs,v){
  if(!v[0]&&!v[1])return true;if(!bs.length)return false;
  if(bs.length===1){const u=bs[0];if(u[0]){if(v[0]%u[0])return false;return v[1]===v[0]/u[0]*u[1];}return !v[0]&&v[1]%u[1]===0;}
  const [g,y1]=bs[0],h=bs[1][1];if(v[0]%g)return false;return (v[1]-v[0]/g*y1)%h===0;
}
function threadLinks(nodes){
  const W=G.W,H=G.H,B=Bm(),kinv=1/sigmaMin(B),n=nodes.length;let rSum=0;for(const o of nodes)rSum+=o.rMax;const rAvg=n?rSum/n:1;
  // cells about the size of a typical line (each segment is put in every cell its own width reaches)
  const NX=Math.max(1,Math.min(300,Math.round(W/Math.max(3*rAvg*kinv,W/300)))),NY=Math.max(1,Math.min(300,Math.round(H/Math.max(3*rAvg*kinv,H/300)))),hx=W/NX,hy=H/NY;
  const par=new Int32Array(n),dx=new Int32Array(n),dy=new Int32Array(n),size=new Int32Array(n).fill(1),bases=new Map();
  for(let a=0;a<n;a++)par[a]=a;
  let fx=0,fy=0;
  const find=a=>{let r=a,ox=0,oy=0;while(par[r]!==r){ox+=dx[r];oy+=dy[r];r=par[r];}
    let c=a,cx=ox,cy=oy;while(par[c]!==r){const nx=par[c],px=cx-dx[c],py=cy-dy[c];par[c]=r;dx[c]=cx;dy[c]=cy;c=nx;cx=px;cy=py;}
    fx=ox;fy=oy;return r;};
  const cells=new Map();
  nodes.forEach((o,a)=>{const px=o.px;for(let j=0;j+2<px.length;j+=2){
    const ex=Math.max(o.rs[j>>1],o.rs[(j>>1)+1])*kinv,ix0=Math.floor((Math.min(px[j],px[j+2])-ex)/hx),ix1=Math.floor((Math.max(px[j],px[j+2])+ex)/hx);
    const iy0=Math.floor((Math.min(px[j+1],px[j+3])-ex)/hy),iy1=Math.floor((Math.max(px[j+1],px[j+3])+ex)/hy);
    for(let ix=ix0;ix<=ix1;ix++)for(let iy=iy0;iy<=iy1;iy++){const tx=mod(ix,NX),ty=mod(iy,NY),k=tx*NY+ty;let c=cells.get(k);if(!c)cells.set(k,c=[]);c.push(a,j,(ix-tx)/NX,(iy-ty)/NY);}}});
  const SX=[B[0]*W,B[1]*W],SY=[B[2]*H,B[3]*H];let groups=n,done=false;
  // a place up to the group's repeats, as one number (entries of one group at one such place never need comparing)
  const placeKey=(r,x,y)=>{const bs=bases.get(r);
    if(bs&&bs.length===1){const u=bs[0];if(u[0]){const k=Math.floor(x/u[0]);x-=k*u[0];y-=k*u[1];}else y=mod(y,u[1]);}
    else if(bs&&bs.length===2){const k=Math.floor(x/bs[0][0]);x-=k*bs[0][0];y=mod(y-k*bs[0][1],bs[1][1]);}
    return r*4e6+(x+1000)*2000+(y+1000);};
  for(const c of cells.values()){if(done)break;
    const byPlace=new Map();
    for(let u=0;u<c.length;u+=4){const r=find(c[u]),k=placeKey(r,fx+c[u+2],fy+c[u+3]);let g=byPlace.get(k);if(!g)byPlace.set(k,g=[]);g.push(u);}
    if(byPlace.size<2)continue;
    const gl=[...byPlace.values()];
    for(let gi=0;gi<gl.length&&!done;gi++)for(let gj=gi+1;gj<gl.length&&!done;gj++)for(const u of gl[gi])for(const v of gl[gj]){if(done)break;
    const a=c[u],b=c[v],dm=c[u+2]-c[v+2],dn=c[u+3]-c[v+3];
    if(a===b&&!dm&&!dn)continue;
    const ra=find(a),pax=fx,pay=fy,rb=find(b),pbx=fx,pby=fy,wx=pax+dm-pbx,wy=pay+dn-pby;  // rb's place seen from ra if they touch
    if(ra===rb&&inShifts(bases.get(ra)||[],[wx,wy]))continue;
    const ja=c[u+1],jb=c[v+1],A=nodes[a].bx,Bq=nodes[b].bx,sx=dm*SX[0]+dn*SY[0],sy=dm*SX[1]+dn*SY[1];
    if(segSeg(A[ja],A[ja+1],A[ja+2],A[ja+3],Bq[jb]+sx,Bq[jb+1]+sy,Bq[jb+2]+sx,Bq[jb+3]+sy)>
      Math.max(nodes[a].rs[ja>>1],nodes[a].rs[(ja>>1)+1])+Math.max(nodes[b].rs[jb>>1],nodes[b].rs[(jb>>1)+1]))continue;
    if(ra===rb){const nb=shiftBasis([...(bases.get(ra)||[]),[wx,wy]]);bases.set(ra,nb);if(groups===1&&nb.length===2&&nb[0][0]===1&&nb[1][1]===1)done=true;continue;}
    const both=[...(bases.get(ra)||[]),...(bases.get(rb)||[])];bases.delete(ra);bases.delete(rb);
    let root;
    if(size[ra]>=size[rb]){par[rb]=ra;dx[rb]=wx;dy[rb]=wy;size[ra]+=size[rb];root=ra;}
    else{par[ra]=rb;dx[ra]=-wx;dy[ra]=-wy;size[rb]+=size[ra];root=rb;}
    if(both.length)bases.set(root,shiftBasis(both));
    // one thread over everything, repeating along every whole repeat: nothing more can change
    groups--;const nb=bases.get(root);if(groups===1&&nb&&nb.length===2&&nb[0][0]===1&&nb[1][1]===1)done=true;
  }}
  return {find:a=>{const r=find(a);return [r,fx,fy];},bases};
}
// a basis of the whole-repeat shifts the thread repeats along (integer vectors; 0, 1 or 2 of them)
function shiftBasis(vs){
  let piv=null;const rest=[];
  for(const v0 of vs){let r=v0.slice();if(!r[0]&&!r[1])continue;if(!r[0]){rest.push(r[1]);continue;}
    if(!piv){piv=r;continue;}
    let a=piv,b=r;while(b[0]){const q=Math.trunc(a[0]/b[0]);const t=[a[0]-q*b[0],a[1]-q*b[1]];a=b;b=t;}
    piv=a;if(b[1])rest.push(b[1]);}
  let h=0;const gcd=(x,y)=>{x=Math.abs(x);y=Math.abs(y);while(y){[x,y]=[y,x%y];}return x;};for(const y of rest)h=gcd(h,y);
  const out=[];if(piv){if(piv[0]<0)piv=[-piv[0],-piv[1]];if(h)piv=[piv[0],mod(piv[1],h)];out.push(piv);}if(h)out.push([0,h]);
  return out;
}
// loose ends of a finite thread: ends of its lines that touch nothing else of it (their own line's far parts count)
function looseEnds(nodes,places){
  const W=G.W,H=G.H,B=Bm(),SX=[B[0]*W,B[1]*W],SY=[B[2]*H,B[3]*H];let loose=0;
  const pcs=places.map(([q,m,n])=>{const o=nodes[q],sx=m*SX[0]+n*SY[0],sy=m*SX[1]+n*SY[1],A=o.bx;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(let i=0;i<A.length;i+=2){if(A[i]<x0)x0=A[i];if(A[i]>x1)x1=A[i];if(A[i+1]<y0)y0=A[i+1];if(A[i+1]>y1)y1=A[i+1];}
    return {o,sx,sy,bb0:x0+sx,bb1:x1+sx,bb2:y0+sy,bb3:y1+sy};});
  for(const P of pcs){const A=P.o.bx,N=A.length;if(N<4)continue;
    for(const end of [0,N-2]){const ex=A[end]+P.sx,ey=A[end+1]+P.sy,r=P.o.rs[end>>1];let joined=false;
      for(const Q of pcs){if(joined)break;const Bq=Q.o.bx,rr=Q.o.rMax+r;
        if(Q!==P){const bx0=Q.bb0,bx1=Q.bb1,by0=Q.bb2,by1=Q.bb3;if(ex<bx0-rr||ex>bx1+rr||ey<by0-rr||ey>by1+rr)continue;}
        // along its own line, skip what lies within a few widths of this end
        let skip=null;if(Q===P){skip=new Uint8Array(Bq.length>>1);let s=0;
          if(end===0){for(let j=0;j+2<Bq.length&&s<4*r;j+=2){skip[j>>1]=1;s+=Math.hypot(Bq[j+2]-Bq[j],Bq[j+3]-Bq[j+1]);}}
          else{for(let j=Bq.length-4;j>=0&&s<4*r;j-=2){skip[j>>1]=1;s+=Math.hypot(Bq[j+2]-Bq[j],Bq[j+3]-Bq[j+1]);}}}
        for(let j=0;j+2<Bq.length;j+=2){if(skip&&skip[j>>1])continue;
          if(segPt(ex,ey,Bq[j]+Q.sx,Bq[j+1]+Q.sy,Bq[j+2]+Q.sx,Bq[j+3]+Q.sy)<=r+Q.o.rs[j>>1]){joined=true;break;}}}
      if(!joined)loose++;}}
  return loose;
}
// the painted line under the grid point p (lattice coordinates): [node, dm, dn] or null
function threadHit(nodes,p,M){
  const W=G.W,H=G.H,B=Bm(),k=Math.sqrt(Math.abs((M.a*M.d-M.b*M.c)/(B[0]*B[3]-B[1]*B[2]))),slack=6/k,kinv=1/sigmaMin(B);
  const bp=[B[0]*p[0]+B[2]*p[1],B[1]*p[0]+B[3]*p[1]];let best=null,bd=Infinity;
  nodes.forEach((o,q)=>{const ex=(o.rMax+slack)*kinv,[x0,y0,x1,y1]=o.box;
    for(let m=Math.ceil((p[0]-x1-ex)/W);m<=Math.floor((p[0]-x0+ex)/W);m++)for(let n=Math.ceil((p[1]-y1-ex)/H);n<=Math.floor((p[1]-y0+ex)/H);n++){
      const sx=B[0]*m*W+B[2]*n*H,sy=B[1]*m*W+B[3]*n*H,A=o.bx;
      for(let j=0;j+2<A.length;j+=2){const d=segPt(bp[0],bp[1],A[j]+sx,A[j+1]+sy,A[j+2]+sx,A[j+3]+sy)-o.rs[j>>1];if(d<=slack&&d<bd){bd=d;best=[q,m,n];}}}});
  return best;
}
// tap with Follow the thread (from paintDown); g is the grid point
function threadAt(g){
  if(G.fixed){say('Follow the thread is not made for the exact-shape patterns yet: it follows lines through whole repeats of one or two tiles. Use it on any other repeat.');return;}
  if(single){say('Follow the thread works on the whole pattern: switch One tile view off first (V).');return;}
  const sig=threadSig();
  if(!threadCache||!sameSig(threadCache.sig,sig)){const nodes=threadNodes();threadCache={sig,nodes,links:null};}
  const C=threadCache;
  if(!C.nodes.length){threadOff();say('Paint some lines first, then tap one to follow it.');return;}
  const hit=threadHit(C.nodes,g,screen());
  if(!hit){threadOff();say('Tap right on a painted line to follow it.');return;}
  if(!C.links)C.links=threadLinks(C.nodes);
  const [r0,sx0,sy0]=C.links.find(hit[0]),basis=C.links.bases.get(r0)||[],places=[[hit[0],hit[1],hit[2]]];
  for(let q=0;q<C.nodes.length;q++){if(q===hit[0])continue;const [r,x,y]=C.links.find(q);if(r===r0)places.push([q,x-sx0+hit[1],y-sy0+hit[2]]);}
  const pieces=places.length,strokes=new Set(places.map(([q])=>C.nodes[q].g)).size;
  let kind,text;
  if(basis.length===2){kind='net';text='This line goes on forever, spreading over the whole pattern like a net.';}
  else if(basis.length===1){kind='forever';text='This line goes on forever, running right across the pattern.';}
  else{const loose=looseEnds(C.nodes,places);kind=loose?'ends':'loop';
    text=loose?`This line stops: it has ${loose===2?'two':loose} loose end${loose===1?'':'s'}`:'This line closes into a loop';
    text+=pieces>1?`, made of ${pieces} pieces${strokes>1?` from ${strokes} strokes`:''}.`:'.';}
  thread={sig,nodes:C.nodes,places,basis,kind,g:C.nodes[hit[0]].g,t0:performance.now(),view:null};
  document.body.classList.add('thread');say(text);threadView(true);threadRun();
}
function threadOff(){if(!thread)return;clearTimeout(thread.timer);thread=null;document.body.classList.remove('thread');const c=$('threadCv');c.getContext('2d').clearRect(0,0,c.width,c.height);}
// the pieces on screen: each node of the thread at its place, and (when it goes on forever) at every repeat of it
function threadPieces(M){
  const W=G.W,H=G.H,cw=cv.clientWidth,ch=cv.clientHeight,det=M.a*M.d-M.b*M.c;
  const toG=(x,y)=>{x-=M.e;y-=M.f;return [(M.d*x-M.c*y)/det,(-M.b*x+M.a*y)/det];};
  const cs=[toG(0,0),toG(cw,0),toG(0,ch),toG(cw,ch)],sx0=Math.min(...cs.map(c=>c[0])),sx1=Math.max(...cs.map(c=>c[0])),sy0=Math.min(...cs.map(c=>c[1])),sy1=Math.max(...cs.map(c=>c[1]));
  const out=[],bs=thread.basis;
  for(const [q,m0,n0] of thread.places){
    const [x0,y0,x1,y1]=thread.nodes[q].box,mlo=Math.ceil((sx0-x1)/W)-1,mhi=Math.floor((sx1-x0)/W)+1,nlo=Math.ceil((sy0-y1)/H)-1,nhi=Math.floor((sy1-y0)/H)+1;
    const add=(m,n)=>{if(m>=mlo&&m<=mhi&&n>=nlo&&n<=nhi&&out.length<THREAD_PIECES)out.push([q,m,n]);};
    if(!bs.length){add(m0,n0);continue;}
    // the range of a multiple a of v keeping base+a*v inside [lo,hi] in both coordinates
    const range=(b,v,lo,hi)=>{let a0=-Infinity,a1=Infinity;for(let k=0;k<2;k++){if(!v[k]){if(b[k]<lo[k]||b[k]>hi[k])return [1,0];continue;}
      let p=(lo[k]-b[k])/v[k],r=(hi[k]-b[k])/v[k];if(p>r)[p,r]=[r,p];a0=Math.max(a0,Math.ceil(p));a1=Math.min(a1,Math.floor(r));}return [a0,a1];};
    const lo=[mlo,nlo],hi=[mhi,nhi];
    if(bs.length===1){const [a0,a1]=range([m0,n0],bs[0],lo,hi);for(let a=a0;a<=a1&&out.length<THREAD_PIECES;a++)add(m0+a*bs[0][0],n0+a*bs[0][1]);continue;}
    const [g1,v1]=bs[0],h=bs[1][1];
    for(let a=Math.ceil((mlo-m0)/g1);a<=Math.floor((mhi-m0)/g1)&&out.length<THREAD_PIECES;a++){const n1=n0+a*v1;
      for(let c=Math.ceil((nlo-n1)/h);c<=Math.floor((nhi-n1)/h);c++)add(m0+a*g1,n1+c*h);}
  }
  return out;
}
// make the screen path again when the view changed (called from draw)
function threadView(now){
  if(!thread)return;
  if(!(tool==='paint'&&paintTool==='thread')||document.body.dataset.aper||!sameSig(thread.sig,threadSig())){threadOff();return;}
  const M=screen(),cw=cv.clientWidth,ch=cv.clientHeight,key=[M.a,M.b,M.c,M.d,M.e,M.f,cw,ch].join();
  if(thread.view!==key){
    // panning or zooming: the lit thread is drawn again once the view rests (a big one takes a while to draw)
    if(thread.view&&!now){if(thread.pending!==key){thread.pending=key;const c=$('threadCv');c.getContext('2d').clearRect(0,0,c.width,c.height);
      clearTimeout(thread.timer);thread.timer=setTimeout(()=>{if(thread){thread.pending=null;threadView(true);}},160);}return;}
    thread.view=key;thread.pending=null;const W=G.W,H=G.H,path=new Path2D(),[hq,hm,hn]=thread.places[0],hb=thread.nodes[hq].box,hx=(hb[0]+hb[2])/2+hm*W,hy=(hb[1]+hb[3])/2+hn*H;
    // the pieces nearest the tapped one first, up to THREAD_PTS points in all (a dense net would take long to draw)
    const pcs=threadPieces(M).map(pc=>{const b=thread.nodes[pc[0]].box,x=(b[0]+b[2])/2+pc[1]*W-hx,y=(b[1]+b[3])/2+pc[2]*H-hy;return [pc,x*x+y*y];}).sort((u,v)=>u[1]-v[1]);
    let pts=0;
    for(const [[q,m,n]] of pcs){const px=thread.nodes[q].px,ox=m*W,oy=n*H;let lx=NaN,ly=NaN;if((pts+=px.length>>1)>THREAD_PTS)break;
      for(let i=0;i<px.length;i+=2){const x=px[i]+ox,y=px[i+1]+oy,sx=M.a*x+M.c*y+M.e,sy=M.b*x+M.d*y+M.f;
        if(!i)path.moveTo(sx,sy);else if(i===px.length-2||Math.abs(sx-lx)+Math.abs(sy-ly)>1.5)path.lineTo(sx,sy);else continue;lx=sx;ly=sy;}}
    const B=Bm(),k=Math.sqrt(Math.abs((M.a*M.d-M.b*M.c)/(B[0]*B[3]-B[1]*B[2])));
    thread.path=path;thread.stat=null;thread.wpx=Math.max(2,Math.min(40,thread.g.w*k*(thread.g.mg==='vine'?0.5:thread.g.mg?0.8:1)));
  }
  if(!thread.anim&&!thread.pending)threadPaint(performance.now());
}
// the glow: the rest of the picture dimmed, the thread lit in a pale version of its colour, and a brighter pulse running along
const THREAD_RUN_MS=7000;
function threadPaint(now){
  if(thread.pending)return;
  const c=$('threadCv'),dpr=window.devicePixelRatio||1,cw=cv.clientWidth,ch=cv.clientHeight;
  if(c.width!==Math.round(cw*dpr)||c.height!==Math.round(ch*dpr)){c.width=Math.round(cw*dpr);c.height=Math.round(ch*dpr);}
  const x=c.getContext('2d'),t=thread,w=t.wpx,col=lighten(t.g.c,0.2),glow=lighten(t.g.c,0.45),age=now-t.t0;
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(dpr,0,0,dpr,0,0);
  // the dimmed picture and the lit thread are drawn once per view; each frame lays them on and adds the pulse
  if(!t.stat||t.stat.width!==c.width||t.stat.height!==c.height){const st=t.stat&&t.stat.width===c.width&&t.stat.height===c.height?t.stat:document.createElement('canvas');
    st.width=c.width;st.height=c.height;const y=st.getContext('2d');y.setTransform(dpr,0,0,dpr,0,0);y.clearRect(0,0,cw,ch);
    y.fillStyle='rgba(6,8,16,0.5)';y.fillRect(0,0,cw,ch);
    // the soft glow at a quarter of the size, blurred and laid on enlarged (it looks the same and draws far faster)
    const q4=document.createElement('canvas');q4.width=Math.ceil(cw/4);q4.height=Math.ceil(ch/4);const z=q4.getContext('2d');
    z.setTransform(0.25,0,0,0.25,0,0);z.lineCap=z.lineJoin='round';z.strokeStyle=glow;z.lineWidth=w+12;z.stroke(t.path);
    y.globalCompositeOperation='lighter';y.globalAlpha=0.7;y.filter='blur(2px)';y.imageSmoothingEnabled=true;y.drawImage(q4,0,0,q4.width*4,q4.height*4);y.filter='none';
    y.globalCompositeOperation='source-over';y.lineCap=y.lineJoin='round';y.strokeStyle=col;y.globalAlpha=1;y.lineWidth=w;y.stroke(t.path);y.globalCompositeOperation='source-over';
    y.globalAlpha=0.9;y.strokeStyle='#ffffff';y.lineWidth=Math.max(1.2,w*0.18);y.stroke(t.path);t.stat=st;}
  x.setTransform(1,0,0,1,0,0);x.drawImage(t.stat,0,0);x.setTransform(dpr,0,0,dpr,0,0);x.lineCap=x.lineJoin='round';
  // the pulse runs along every piece while it is fresh, then fades out
  if(age<THREAD_RUN_MS){const fade=Math.min(1,(THREAD_RUN_MS-age)/800),L=Math.max(30,w*6);
    x.setLineDash([L,L*5]);x.lineDashOffset=-age*0.25;x.globalAlpha=0.85*fade;x.strokeStyle='#ffffff';x.lineWidth=w+5;x.stroke(t.path);x.setLineDash([]);}
  x.globalAlpha=1;
}
function threadRun(){
  if(thread.anim)return;const T=thread;
  const step=now=>{if(thread!==T)return;threadPaint(now);
    if(now-T.t0<THREAD_RUN_MS)T.anim=requestAnimationFrame(step);else{T.anim=0;threadPaint(now);}};
  thread.anim=requestAnimationFrame(step);
}
