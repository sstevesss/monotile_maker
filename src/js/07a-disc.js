// ---------- Phase 18c step 2: the Circle Limit disc (branch disc-ball) ----------
// The flat pattern unfolded onto the Poincare disc. The disc is cut into copies of one triangle (angles pi/p at the middle A, pi/q at B, pi/r at C)
// by mirrors; each mirror of the disc goes with the mirror of the same side of a flat triangle (corner A at a place where tiles meet, B on a
// side's middle, C at the middle of a cell). So a disc point folds into the one triangle, the angle-keeping map F of that triangle (a short series,
// below) takes it into the flat triangle, and the flat mirrors that went with the folding take it on to ONE well defined, continuous point of the
// flat plane, whatever symmetry or colours the design has. No seam, no period rule. The disc's corners have whole multiples of the flat orders
// (p = m * pf), which is what lets the mirrors agree. This file sorts before 07b: the shader text below is used by it, the rest is called at runtime.
// The flat plane here is the 'ideal' one: a square lattice of side 2 (corners at even numbers), or a triangular lattice of side 2. The design's real
// lattice is mapped onto it by a fixed linear map that depends on the cell chosen (spdCells): L = J0 + Cc * X, whole repeats (a,b), (c,d).
// How many meet (phase 21): p,q,r = p,2,4 (square, pf 4) or p,2,3 (six-sided, pf 6) for every whole p over pf that the pattern's own turns allow (spdSteps), and at the
// bottom Even, 4,4,4 or 6,4,3: the same number of tiles meet everywhere. p = 2 pf (8 or 12) and Even have the table below, the others are fitted on the spot (spdFit).
// F(z) = z^m * sum c_n z^(p n), real c_n (so the two mirrors through A are exact), solved once by least squares on Re F = 1 along the side BC
// (the exact rational elimination in the scratch script gen_disc.py; worst error on BC: 4e-14, 4e-15, 2e-11, 2e-13).
const SPD_CO={
  sq1:{p:8,q:2,r:4,pf:4,hex:0,c:[3.3713485113215853,-1.5317499020999725,-2.55860455470989,0.2869277064979829,-1.28120061334873,0.5087674218857845,-0.36354308083780607]},
  sq2:{p:4,q:4,r:4,pf:4,hex:0,c:[1.9070110587481945,-1.8627516836890465,-1.0830473298427925,-0.4068888959756509,0.4884571883754188,-0.9719145278631685,0.737990110189726,0.011625116714090805,-0.12975780394465594,0.2554601483877749,-1.037535909414285]},
  hx1:{p:12,q:2,r:3,pf:6,hex:1,c:[3.148799837278784,-2.4577155854826667,-1.634731488307356,0.16516250227596913,-0.8190154808229889]},
  hx2:{p:6,q:4,r:3,pf:6,hex:1,c:[1.6035987631505082,-1.4051891341846585,-1.031368984572213,0.48094832801468934,-0.6199468259317796,0.027718705591537964,-0.22879320598914848,0.38569425006829144,-0.41715398809519144,-0.35337195387878173,-0.5651904630248742]}};
const SPD_FIT=0.97,SPD_RIM=0.995,SPD_HOLD=0.985,SPD_MAXIT=64;
// the corners of one triangle and the circle of the third side, worked out from p, q, r (cached on the table entry)
function spdTri(key){
  const t=SPD_CO[key]||(SPD_CO[key]=spdNew(key));if(t.cen)return t;
  const al=Math.PI/t.p,be=Math.PI/t.q,ga=Math.PI/t.r,side=(a,b,c)=>(Math.cos(a)*Math.cos(b)+Math.cos(c))/(Math.sin(a)*Math.sin(b)),
    ch=side(al,be,ga),bh=side(al,ga,be),rB=Math.sqrt((ch-1)/(ch+1)),rC=Math.sqrt((bh-1)/(bh+1)),Cx=rC*Math.cos(al),Cy=rC*Math.sin(al);
  // the circle through B and C that meets the unit circle at right angles: 2 c.B = |B|^2 + 1 and 2 c.C = |C|^2 + 1
  const a1=2*rB,d1=rB*rB+1,a2=2*Cx,b2=2*Cy,d2=rC*rC+1,det=a1*b2,cx=d1*b2/det,cy=(a1*d2-a2*d1)/det;
  Object.assign(t,{m:t.p/t.pf,rn:0,sw:2*Math.PI/t.p,hw:al,rf:2*Math.PI/t.pf,mf:Math.PI/t.pf,rB,rC,B:[rB,0],C:[Cx,Cy],cen:[cx,cy],r2:cx*cx+cy*cy-1,key});
  if(!t.c)spdFit(t);
  return t;
}
const spdNew=key=>{const hex=key.startsWith('hx'),p=+key.slice(2);return {p,q:2,r:hex?3:4,pf:hex?6:4,hex:hex?1:0,c:null};};   // ('sq6': six corners of the square lattice meet)
// The series for any p: F(z) = sum c_n (z / rn)^(m + p n) with m = p / pf, rn = |C|: real c_n by least squares (Householder) so that Re F = 1 along the side BC, at 200
// points crowded towards its ends. Ten terms: worst error under 1e-13 for every p on offer (the checks measure it). A few milliseconds, once per p.
function spdFit(t){
  const N=10,R=200,a0=Math.atan2(t.B[1]-t.cen[1],t.B[0]-t.cen[0]),r=Math.sqrt(t.r2),A=[];let d=Math.atan2(t.C[1]-t.cen[1],t.C[0]-t.cen[0])-a0;d-=2*Math.PI*Math.round(d/(2*Math.PI));
  t.rn=t.rC;
  for(let k=0;k<R;k++){const a=a0+d*(1-Math.cos(Math.PI*(k+0.5)/R))/2,x=t.cen[0]+r*Math.cos(a),y=t.cen[1]+r*Math.sin(a),h=Math.hypot(x,y)/t.rn,th=Math.atan2(y,x),row=[];
    for(let n=0;n<N;n++){const e=t.m+t.p*n;row.push(Math.pow(h,e)*Math.cos(e*th));}row.push(1);A.push(row);}
  for(let k=0;k<N;k++){
    let s=0;for(let i=k;i<R;i++)s+=A[i][k]*A[i][k];s=Math.sqrt(s)*(A[k][k]>0?-1:1);
    const v=[];let vv=0;for(let i=k;i<R;i++){const x=A[i][k]-(i===k?s:0);v.push(x);vv+=x*x;}
    for(let j=k;j<=N;j++){let q=0;for(let i=k;i<R;i++)q+=v[i-k]*A[i][j];q*=2/vv;for(let i=k;i<R;i++)A[i][j]-=q*v[i-k];}}
  t.c=new Array(N).fill(0);for(let k=N-1;k>=0;k--){let s=A[k][N];for(let j=k+1;j<N;j++)s-=A[k][j]*t.c[j];t.c[k]=s/A[k][k];}
}
// F and F' at w (inside the triangle): out = [Fx, Fy, F'x, F'y]
function spdF(t,wx,wy,out){
  const m=t.m,p=t.p,c=t.c,N=c.length;
  let px=1,py=0,qx=1,qy=0;
  if(t.rn){const h=Math.hypot(wx,wy)/t.rn,th=Math.atan2(wy,wx),a=Math.pow(h,p),b=Math.pow(h,m-1);px=a*Math.cos(p*th);py=a*Math.sin(p*th);qx=b*Math.cos((m-1)*th);qy=b*Math.sin((m-1)*th);wx/=t.rn;wy/=t.rn;}   // (m need not be whole: by angle and size)
  else{for(let i=0;i<p;i++){const x=px*wx-py*wy;py=px*wy+py*wx;px=x;}   // w^p
    if(m>1){qx=wx;qy=wy;}}   // w^(m-1) (m is 1 or 2)
  let fx=0,fy=0,dx=0,dy=0;
  for(let n=0;n<N;n++){const co=c[n],k=co*(m+p*n);dx+=k*qx;dy+=k*qy;fx+=co*qx;fy+=co*qy;const x=qx*px-qy*py;qy=qx*py+qy*px;qx=x;}
  out[0]=fx*wx-fy*wy;out[1]=fx*wy+fy*wx;if(t.rn){dx/=t.rn;dy/=t.rn;}out[2]=dx;out[3]=dy;return out;
}
// --- group elements of the disc as [a_re, a_im, b_re, b_im, anti]: z -> (a z + b) / (conj(b) z + conj(a)), or with conj(z) when anti ---
const spdMul=(g,h)=>{   // g after h: (g anti) takes the conjugate of h's numbers
  const [ar,ai,br,bi,ga]=g,[cr,ci,dr,di,ha]=h,[hr,hi,jr,ji]=ga?[cr,-ci,dr,-di]:[cr,ci,dr,di];
  // product of [[a,b],[b*,a*]] and [[h,j],[j*,h*]]: (a h + b j*, a j + b h*)
  return [ar*hr-ai*hi+br*jr+bi*ji, ar*hi+ai*hr-br*ji+bi*jr, ar*jr-ai*ji+br*hr+bi*hi, ar*ji+ai*jr+bi*hr-br*hi, ga?!ha:ha];
};
function spdApply(g,x,y){   // g at the point (x, y)
  if(g[4])y=-y;
  const nr=g[0]*x-g[1]*y+g[2],ni=g[0]*y+g[1]*x+g[3],dr=g[2]*x+g[3]*y+g[0],di=g[2]*y-g[3]*x-g[1],d=dr*dr+di*di;
  return [(nr*dr+ni*di)/d,(ni*dr-nr*di)/d];
}
// fold the point z into the triangle. J (4 numbers, row by row) is dz/dp and is updated to dw/dp; G (optional) receives w = G(z) as a group element.
// The result: w, and the flat map X = Tm * F(w) + Tt that goes with it. ok is false when the point is too near the rim to settle.
const SPDF={wx:0,wy:0,Tm:[1,0,0,1],Tt:[0,0],ok:true,n:0,G:null};
function spdFold(t,zx,zy,J,wantG){
  let t0=1,t1=0,t2=0,t3=1,s0=0,s1=0,n=0,ok=false,G=wantG?[1,0,0,0,false]:null;
  const sw=t.sw,hw=t.hw,rf=t.rf,mf=t.mf,cx=t.cen[0],cy=t.cen[1],r2=t.r2;
  for(;n<SPD_MAXIT;n++){
    let turned=false;const ang=Math.atan2(zy,zx),j=Math.floor(ang/sw),a0=ang-j*sw,mir=a0>hw+1e-12;
    if(j!==0||mir){
      turned=true;const rz=Math.hypot(zx,zy);
      // z by -j sw; when beyond the middle of the wedge also mirrored: both are one reflection of angle (j+1) sw / 2
      let m0,m1,m2,m3,f0,f1,f2,f3;
      if(mir){const c=Math.cos((j+1)*sw),s=Math.sin((j+1)*sw);m0=c;m1=s;m2=s;m3=-c;const an=sw-a0;zx=rz*Math.cos(an);zy=rz*Math.sin(an);
        const d=2*mf+j*rf,cc=Math.cos(d),ss=Math.sin(d);f0=cc;f1=ss;f2=ss;f3=-cc;
        if(G){G=spdMul([Math.cos(-j*sw/2),Math.sin(-j*sw/2),0,0,false],G);G=spdMul([Math.cos(sw/2),Math.sin(sw/2),0,0,true],G);}}
      else{const c=Math.cos(j*sw),s=Math.sin(j*sw);m0=c;m1=s;m2=-s;m3=c;zx=rz*Math.cos(a0);zy=rz*Math.sin(a0);
        const d=j*rf,cc=Math.cos(d),ss=Math.sin(d);f0=cc;f1=-ss;f2=ss;f3=cc;
        if(G)G=spdMul([Math.cos(-j*sw/2),Math.sin(-j*sw/2),0,0,false],G);}
      const a=J[0],b=J[1],c2=J[2],d2=J[3];J[0]=m0*a+m1*c2;J[1]=m0*b+m1*d2;J[2]=m2*a+m3*c2;J[3]=m2*b+m3*d2;
      const u0=t0*f0+t1*f2,u1=t0*f1+t1*f3,u2=t2*f0+t3*f2,u3=t2*f1+t3*f3;t0=u0;t1=u1;t2=u2;t3=u3;   // T <- T * f
    }
    const dx=zx-cx,dy=zy-cy,dd=dx*dx+dy*dy;
    if(dd<r2){   // beyond the third side: the mirror in its circle, and in the flat plane the mirror in Re X = 1
      turned=true;const k=r2/dd,nx=dx/Math.sqrt(dd),ny=dy/Math.sqrt(dd);zx=cx+k*dx;zy=cy+k*dy;
      const q0=1-2*nx*nx,q1=-2*nx*ny,q2=q1,q3=1-2*ny*ny,a=J[0],b=J[1],c2=J[2],d2=J[3];
      J[0]=k*(q0*a+q1*c2);J[1]=k*(q0*b+q1*d2);J[2]=k*(q2*a+q3*c2);J[3]=k*(q2*b+q3*d2);
      s0+=2*t0;s1+=2*t2;t0=-t0;t2=-t2;
      if(G)G=spdMul(spdInv(cx,cy,r2),G);
    }
    if(!turned){ok=true;break;}
  }
  SPDF.wx=zx;SPDF.wy=zy;SPDF.Tm=[t0,t1,t2,t3];SPDF.Tt=[s0,s1];SPDF.ok=ok;SPDF.n=n;SPDF.G=G;return SPDF;
}
// the mirror in the circle (centre c, r2 = |c|^2 - 1) as a group element: z -> c + r2 / conj(z - c)
function spdInv(cx,cy,r2){const r=Math.sqrt(r2);   // [[c, -1], [1, -conj c]] / (i r), see the notes
  // a = -i c / r, b = i / r
  return [cy/r,-cx/r,0,1/r,true];}
// --- the cell: which whole repeats make the ideal square (or 60 degree rhombus) --------------------------------------------------------
// The real plane's lattice is basis(0) with the whole repeat G.W x G.H. A cell is two whole-repeat vectors p = a e + b f, q = c e + d f (a, b, c, d whole,
// positive turn); it is mapped to a true square (side 1) or a rhombus of 60 degrees by a linear map J; the stretch is the ratio of J's singular values.
function spdCells(){
  const B=basis(0),e=[B.a*G.W,B.b*G.W],f=[B.c*G.H,B.d*G.H],key=[G,G.W,G.H,B.a,B.b,B.c,B.d].join();
  if(spdCells.key===key)return spdCells.val;
  const out={sq:{},hx:{}},rt3=Math.sqrt(3),n=4;
  for(const kind of ['sq','hx']){
    const I=kind==='sq'?[1,0,0,1]:[1,0.5,0,rt3/2];   // ideal p' = (I0, I2), q' = (I1, I3) as columns [p' q']
    const det=I[0]*I[3]-I[1]*I[2];
    for(let a=-n;a<=n;a++)for(let b=-n;b<=n;b++)for(let c=-n;c<=n;c++)for(let d=-n;d<=n;d++){
      const D=Math.abs(a*d-b*c);if(D===0)continue;
      const px=a*e[0]+b*f[0],py=a*e[1]+b*f[1],qx=c*e[0]+d*f[0],qy=c*e[1]+d*f[1];
      if(px*qy-py*qx<=0)continue;   // not mirrored
      // J = [p q] * [p' q']^-1
      const j0=(px*I[3]-qx*I[2])/det,j1=(-px*I[1]+qx*I[0])/det,j2=(py*I[3]-qy*I[2])/det,j3=(-py*I[1]+qy*I[0])/det;
      const E=(j0+j3)/2,F=(j0-j3)/2,Gg=(j2+j1)/2,H=(j2-j1)/2,Q=Math.hypot(E,H),R=Math.hypot(F,Gg),st=(Q+R)/Math.max(Q-R,1e-9);
      const cur=out[kind][D];if(!cur||st<cur.st-1e-9)out[kind][D]={v:[a,b,c,d],st,D,phi:Math.atan2(py,px)};
    }
  }
  spdCells.key=key;return spdCells.val=out;
}
// the sizes on offer for a kind: the areas (in whole repeats) whose best cell has the least stretch. Returns {kind, list: [{v, st, D, phi}]}
function spdSizes(){
  const c=spdCells(),pick=kind=>{
    const all=Object.values(c[kind]).filter(x=>x.D<=16).sort((x,y)=>x.D-y.D);
    const s6=Math.min(...all.filter(x=>x.D<=6).map(x=>x.st),9),s16=Math.min(...all.map(x=>x.st),9);
    const tol=s6<=1.02?1.02:s16<s6-0.05?s16+0.02:s6+0.02,first=all.find(x=>x.st<=tol);
    // exact designs: only the exact sizes. Others: from the first good size on, the sizes not much more stretched than it
    const list=!first?[]:s6<=1.02?all.filter(x=>x.st<=1.02):all.filter(x=>x.D>=first.D&&x.st<=first.st+0.12);
    return {kind,best:Math.min(s6,s16),list:list.slice(0,8)};};
  const a=pick('sq'),b=pick('hx');
  return (b.best<a.best-0.01&&b.list.length)||!a.list.length?b:a;
}
// --- where the tiles meet --------------------------------------------------------------------------------------------------------
// the whole-number lattice point of the first repeat where most different tiles meet (counting the owners of 8 places a little way round it)
function spdJunctionScan(){
  const W=G.W,H=G.H,u0=Math.floor(S.N/2-W/2),v0=Math.floor(S.N/2-H/2),ring=[];
  for(let k=0;k<8;k++){const a=k/8*Math.PI*2+0.1;ring.push([0.7*Math.cos(a),0.7*Math.sin(a)]);}
  let best=null,bs=-1,tie=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const px=u0+x,py=v0+y,os=ring.map(r=>ownerAt(px+r[0],py+r[1]));
    if(is(os[0],os[2])&&is(os[0],os[4])&&is(os[0],os[6])&&is(os[0],os[1])&&is(os[0],os[3]))continue;
    const l=[];for(const o of os)if(!l.some(q=>is(q,o)))l.push(o);
    if(l.length>bs){bs=l.length;best=[px,py];tie=[best];}else if(l.length===bs)tie.push([px,py]);
  }
  return {at:best||[Math.round(S.N/2),Math.round(S.N/2)],score:bs,tie};
}
// kept while the design does not change; during a drag, and while the old place still meets as many tiles as any, it stays
function spdJunction(){
  const key=[shapes(),G,S.count,S.N,G.W,G.H],j=spiral.dj;
  if(j&&(drag||j.key.every((v,i)=>v===key[i])))return j;
  const sc=spdJunctionScan();
  if(j&&j.G===G&&sc.tie.some(q=>q[0]===j.at[0]&&q[1]===j.at[1])){j.key=key;j.score=sc.score;return j;}   // still as good as any: it stays
  return spiral.dj={key,G,at:sc.at,score:sc.score};
}
// --- how many meet: the steps this design allows -----------------------------------------------------------------------------------------
// Going once round a corner of the disc turns the flat pattern by p / pf of a full turn. What is left after whole turns must be a turn the pattern has at that very
// place, or a cut shows (our own working, reviews/R4b-lightning-review.md on L2 to L4). So the pattern is asked: that turn, written in the lattice, has to be one of
// its own operations. Whole multiples of pf leave nothing over and fit every pattern. spiral.dst: 1 = twice pf, 2 = pf (Even), else p itself.
const SPD_MOST={sq:12,hx:18};   // (three times round: beyond that the middle is one big blot)
// is the lattice map with linear part M (a, b, c, d) about the point (x, y) an operation of the pattern?
function spdTurnOk(M,x,y){
  const e=x-M[0]*x-M[2]*y,f=y-M[1]*x-M[3]*y,E=Math.round(e),F=Math.round(f);if(Math.abs(e-E)+Math.abs(f-F)>1e-6)return false;
  return solidOps().some(o=>o[0]===M[0]&&o[1]===M[1]&&o[2]===M[2]&&o[3]===M[3]&&mod(E-o[4],G.W)===0&&mod(F-o[5],G.H)===0);
}
// how many tiles meet at a lattice point: the changes of owner on a small circle round it (a tile that comes back is counted again)
function spdMeetAt(x,y){
  const B=basis(0),det=B.a*B.d-B.b*B.c,N=48;let n=0,first=null,was=null;
  for(let i=0;i<N;i++){const a=(i+0.3)/N*2*Math.PI,u=0.35*Math.cos(a),v=0.35*Math.sin(a),o=ownerAt(x+(B.d*u-B.c*v)/det,y+(-B.b*u+B.a*v)/det);if(was&&!is(was,o))n++;was=o;first=first||o;}
  if(!is(was,first))n++;return Math.max(1,n);
}
// the flat map of the ideal lattice into the design's: L = J0 + Cc * X (Cc row by row: [[c00, c01], [c10, c11]])
function spdCc(kind,cell){
  const [a,bb,c,d]=cell.v,Pl=[a*G.W,bb*G.H],Ql=[c*G.W,d*G.H],rt3=Math.sqrt(3);
  return kind==='sq'?[Pl[0]/2,Ql[0]/2,Pl[1]/2,Ql[1]/2]:[Pl[0]/2,Ql[0]/rt3-Pl[0]/(2*rt3),Pl[1]/2,Ql[1]/rt3-Pl[1]/(2*rt3)];
}
// the turn by `part` of a full turn in the ideal plane, in the lattice: [a, b, c, d] in whole numbers, or null
function spdTurnOf(Cc,part){
  const c=Math.cos(2*Math.PI*part),s=Math.sin(2*Math.PI*part),det=Cc[0]*Cc[3]-Cc[1]*Cc[2],r0=Cc[0]*c+Cc[1]*s,r1=-Cc[0]*s+Cc[1]*c,r2=Cc[2]*c+Cc[3]*s,r3=-Cc[2]*s+Cc[3]*c,
    M=[(r0*Cc[3]-r1*Cc[2])/det,(r2*Cc[3]-r3*Cc[2])/det,(-r0*Cc[1]+r1*Cc[0])/det,(-r2*Cc[1]+r3*Cc[0])/det],W=M.map(v=>Math.round(v)||0);
  return M.every((v,i)=>Math.abs(v-W[i])<1e-6)?W:null;
}
// [{p, k: the order of the turn needed (1: none), J0: the place in the middle, meet: the tiles that meet there, M: the turn}], fewest meeting first
function spdSteps(kind,cell,idx,j){
  const c=spiral.dcfg,kc=c.steps;if(kc&&kc.idx===idx&&kc.dst===spiral.dst&&kc.jk===j.key&&kc.x===j.at[0]&&kc.y===j.at[1])return kc.list;
  const pf=kind==='sq'?4:6,Cc=spdCc(kind,cell),gcd=(a,b)=>b?gcd(b,a%b):a,n0=spdMeetAt(j.at[0],j.at[1]),want=spdWant(pf),all=[],spots=new Map(),best={};
  for(const q of solidTurns()){   // the turning points of the pattern, each once, the copy nearest the usual middle
    const x=q.x+Math.round((j.at[0]-q.x)/G.W)*G.W,y=q.y+Math.round((j.at[1]-q.y)/G.H)*G.H,id=Math.round(x*6)+','+Math.round(y*6);if(!spots.has(id))spots.set(id,{x,y,far:Math.hypot(x-j.at[0],y-j.at[1]),n:0});}
  for(let p=pf;p<=SPD_MOST[kind];p++){
    const k=pf/gcd(p,pf);if(k===1){all.push({p,k,J0:j.at.slice(),meet:n0*p/pf,M:null});continue;}
    const M=spdTurnOf(Cc,(p%pf)/pf);if(!M)continue;
    if(best[k]===undefined){let b=null;for(const s of spots.values()){if(!spdTurnOk(M,s.x,s.y))continue;if(!s.n)s.n=spdMeetAt(s.x,s.y);if(s.n>1&&(!b||s.n>b.n||s.n===b.n&&s.far<b.far-1e-9))b=s;}best[k]=b;}
    if(best[k])all.push({p,k,J0:[best[k].x,best[k].y],meet:best[k].n*p/pf,M});
  }
  // two steps with one number: the one in use stays, else the one that needs no turn
  const by=new Map(),rank=s=>s.p===want?0:s.k===1?1:2;for(const s of all){const o=by.get(s.meet);if(!o||rank(s)<rank(o))by.set(s.meet,s);}
  const list=[...by.values()].sort((a,b)=>a.meet-b.meet);
  c.steps={idx,dst:spiral.dst,jk:j.key,x:j.at[0],y:j.at[1],list};return list;
}
const spdWant=pf=>spiral.dst===2?pf:spiral.dst===1?2*pf:spiral.dst;
// --- the configuration for the design now showing -----------------------------------------------------------------------------------
function spdCfg(){
  const key=[G,G.W,G.H,S.N,stretch(),val('angle')].join(),c0=spiral.dcfg;let sz=c0&&c0.sizes;
  if(!c0||c0.key!==key||c0.G!==G){sz=spdSizes();spiral.dcfg={key,G,sizes:sz,built:null,steps:null};}
  const S0=spiral.dcfg.sizes,idx=Math.max(0,Math.min(S0.list.length-1,spiral.dsz|0)),j=spdJunction(),cell=S0.list[idx]||S0.list[0],kind=S0.kind==='sq'?'sq':'hx',pf=kind==='sq'?4:6,
    steps=spdSteps(kind,cell,idx,j),want=spdWant(pf);
  let step=steps[0];for(const s of steps)if(Math.abs(s.p-want)<Math.abs(step.p-want))step=s;
  const bk=[idx,step.p,step.J0[0],step.J0[1]].join(),b=spiral.dcfg.built;
  if(b&&b.bk===bk&&b.key===key){b.steps=steps;b.meet=step.meet;b.at=steps.indexOf(step);b.ink=spdInk(b);return b;}
  const st=step.p===pf?2:1,tk=kind+(st===2?2:step.p===2*pf?1:step.p),D={bk,key,t:spdTri(tk),tk,cell,idx,count:S0.list.length,kind:S0.kind,Cc:spdCc(kind,cell),J0:step.J0.slice(),phi0:cell.phi,st,
    p:step.p,k:step.k,M:step.M,rot:[[1,0,0,1]],meet:step.meet,steps,at:steps.indexOf(step)};
  for(let i=1;i<D.k;i++){const a=D.rot[i-1],m=D.M;D.rot.push([m[0]*a[0]+m[2]*a[1],m[1]*a[0]+m[3]*a[1],m[0]*a[2]+m[2]*a[3],m[1]*a[2]+m[3]*a[3]]);}
  D.ink=spdInk(D);
  return spiral.dcfg.built=D;
}
// choose a step (its p); the picture flows to it (spdFlow)
function spdSetMeet(p){const D=spdCfg();if(D.p===p)return;spdFlowFrom();const pf=D.t.pf;spiral.dst=p===pf?2:p===2*pf?1:p;spdReset();}
// --- the tiles' colours where a turn is needed ------------------------------------------------------------------------------------
// The turn carries every tile onto one of the same shape and paint, but seldom of the same colour. So tiles that the turns about the corners carry into one another get
// one colour here (as render's tint: the design itself is not changed): a family is an orbit under those turns, on a block of T x T repeats; the colours are chosen so that
// as few neighbours as possible are alike, and the T (1 to 4) that does it best is taken. null: the design's own colours fit already.
function spdInk(D){
  if(D.k===1)return null;
  const c=D.inkOf,now=[COLS,nightOn(),S.count,G.paintX,...MONO];if(c&&c.now.length===now.length&&c.now.every((v,i)=>v===now[i]))return c.ink;   // (asked for at every pointer move)
  const M=D.M,J=D.J0,rho=[...M,Math.round(J[0]-M[0]*J[0]-M[2]*J[1]),Math.round(J[1]-M[1]*J[0]-M[3]*J[1])],Cc=D.Cc,
    // the turn about the next corner is the turn about the first and then a slide: (1 - turn) of the way there
    slides=[[2*Cc[0],2*Cc[2]],D.kind==='sq'?[2*Cc[1],2*Cc[3]]:[Cc[0]+Math.sqrt(3)*Cc[1],Cc[2]+Math.sqrt(3)*Cc[3]]].map(v=>[1,0,0,1,Math.round(v[0]-M[0]*v[0]-M[2]*v[1]),Math.round(v[1]-M[1]*v[0]-M[3]*v[1])]),gens=[rho,...slides];
  let fits=true;const T0=spTable();
  fit:for(let s=0;s<S.count;s++)for(let m=0;m<T0.PW;m++)for(let n=0;n<T0.PH;n++)for(const op of G.ops){const g=comp([1,0,0,1,m*G.W,n*G.H],op),was=colour(s,g);
    for(const h of gens)if(colour(s,solidCanon(comp(h,g)))!==was){fits=false;break fit;}}
  let ink=null;
  if(!fits){const f=D.fam||(D.fam=spdFamilies(D,gens));ink={T:f.T,tint:(s,g)=>solidInk(s,f.col[f.cls[f.at(s,g)]])};}
  D.inkOf={now,ink};return ink;
}
// the families on the best block, and a colour number for each: {T, at(s, g): the tile's place in the block, cls, col, clash: the share of neighbours alike}
function spdFamilies(D,gens){
  const no=G.ops.length,ns=S.count,opAt=g=>G.ops.findIndex(o=>o[0]===g[0]&&o[1]===g[1]&&o[2]===g[2]&&o[3]===g[3]&&mod(g[4]-o[4],G.W)===0&&mod(g[5]-o[5],G.H)===0);
  // neighbours: pairs of tiles seen side by side at a grid of places over one repeat
  const pairs=[],nx=Math.min(64,Math.round(G.W/G.N*12)),ny=Math.min(64,Math.round(G.H/G.N*12)),dx=G.W/nx,dy=G.H/ny;
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const x=(i+0.31)*dx,y=(j+0.37)*dy,o=ownerAt(x,y);for(const [u,v] of [[dx,0],[0,dy]]){const q=ownerAt(x+u,y+v);if(!is(o,q)&&o.s===q.s)pairs.push([o,q]);}}
  let best=null;
  for(let T=1;T<=4;T++){
    const n=ns*no*T*T,at=(s,g)=>{const i=opAt(g),o=G.ops[i];return s+ns*(i+no*(mod(Math.round((g[4]-o[4])/G.W),T)+T*mod(Math.round((g[5]-o[5])/G.H),T)));},up=Array.from({length:n},(_,i)=>i),
      root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i;},each=(R,f)=>{for(let s=0;s<ns;s++)for(const op of G.ops)for(let a=0;a<R;a++)for(let b=0;b<R;b++)f(s,comp([1,0,0,1,a*G.W,b*G.H],op));};
    // (twice the block each way: a block the turn does not keep joins more, and stays right)
    each(2*T,(s,g)=>{const a=at(s,g);for(const h of gens){const r=root(a),q=root(at(s,solidCanon(comp(h,g))));if(r!==q)up[r]=q;}});
    const cls=up.map((_,i)=>root(i)),W=new Map();let sum=0;
    for(const [o,q] of pairs)for(let a=0;a<T;a++)for(let b=0;b<T;b++){const t=[1,0,0,1,a*G.W,b*G.H],i=cls[at(o.s,comp(t,o.t))],j=cls[at(q.s,comp(t,q.t))],k=i<j?i+','+j:j+','+i;W.set(k,(W.get(k)||0)+1);sum++;}
    const ids=[...new Set(cls)],col={},nb={};for(const i of ids)nb[i]=[];for(const [k,w] of W){const [i,j]=k.split(',').map(Number);if(i!==j){nb[i].push([j,w]);nb[j].push([i,w]);}}
    const cost=(i,c)=>nb[i].reduce((t,[j,w])=>t+(col[j]===c?w:0),0),used=[0,0,0,0],K=4;
    // most joined first, each the colour that clashes least (then the one used least), then a few rounds of second thoughts
    for(const i of ids.slice().sort((a,b)=>nb[b].length-nb[a].length||a-b)){let bc=0,bv=1e9;for(let c=0;c<K;c++){const v=cost(i,c)*1000+used[c];if(v<bv){bv=v;bc=c;}}col[i]=bc;used[bc]++;}
    for(let r=0;r<4;r++)for(const i of ids)for(let c=0;c<K;c++)if(cost(i,c)<cost(i,col[i]))col[i]=c;
    let clash=0;for(const [k,w] of W){const [i,j]=k.split(',').map(Number);if(col[i]===col[j])clash+=w;}clash/=sum||1;
    const score=clash+0.04*(K-new Set(Object.values(col)).size);   // (as many of the design's colours as can be, too)
    if(!best||score<best.score-0.02)best={T,at,cls,col,clash,score,n:ids.length};
  }
  return best;
}
// the block of repeats after which the colours on screen come back
function spdPer(P){const k=P.disc&&P.D.ink;return k?{PW:k.T,PH:k.T}:spTable();}
// the colour a tile has on the disc now, when it is not the design's own (the colour picker)
function spdInkAt(s,g){if(!spiralOn()||spiral.kind!=='disc')return null;const k=spdCfg().ink;return k?k.tint(s,g):null;}
// --- the view: the pan is a disc automorphism, with the flat map that goes with it ------------------------------------------------------
// spiral.dv = {A: [a_re, a_im, b_re, b_im] (z = A(u') with u' = u turned by -phi), Hm, Ht: the flat map carried by the pan, anchor: u' of the last press}
function spdView(){return spiral.dv||(spiral.dv={A:[1,0,0,0],Hm:[1,0,0,1],Ht:[0,0],anchor:null});}
function spdReset(){spiral.dv={A:[1,0,0,0],Hm:[1,0,0,1],Ht:[0,0],anchor:null};}
// the point u' (unit disc, view turned) to the screen, for view P
const spdPx=(P,ux,uy)=>{const c=Math.cos(P.phi),s=Math.sin(P.phi);return [P.mx+P.sc*(ux*c-uy*s),P.my+P.sc*(ux*s+uy*c)];};
const spdOut=new Float64Array(8);
// the lattice point under screen point (px, py), and dL/dp (rows) in out[2..5]; out[6] = 1 when the fold settled; out[7] = distance from the middle in disc radii
function spdEval(P,px,py,hold){
  const sc=P.sc;let ux=(px-P.mx)/sc,uy=(py-P.my)/sc;const r=Math.hypot(ux,uy),lim=hold||SPD_RIM;
  if(r>lim){ux*=lim/r;uy*=lim/r;}
  const c=Math.cos(P.phi),s=Math.sin(P.phi),vx=ux*c+uy*s,vy=-ux*s+uy*c,A=P.dv.A,
    dr=A[2]*vx+A[3]*vy+A[0],di=A[2]*vy-A[3]*vx-A[1],nr=A[0]*vx-A[1]*vy+A[2],ni=A[0]*vy+A[1]*vx+A[3],d2=dr*dr+di*di,zx=(nr*dr+ni*di)/d2,zy=(ni*dr-nr*di)/d2;
  // dz/dp = e^{-i phi} / (den^2 sc), as a turn plus a size
  const q2r=(dr*dr-di*di)/(d2*d2),q2i=-2*dr*di/(d2*d2),ex=(c*q2r+s*q2i)/sc,ey=(c*q2i-s*q2r)/sc,J=[ex,-ey,ey,ex];
  const t=P.D.t,f=spdFold(t,zx,zy,J,false),T=f.Tm,Tt=f.Tt;
  const F=spdF(t,f.wx,f.wy,SPD_F),Xx=T[0]*F[0]+T[1]*F[1]+Tt[0],Xy=T[2]*F[0]+T[3]*F[1]+Tt[1],Hm=P.dv.Hm,Ht=P.dv.Ht,
    X2x=Hm[0]*Xx+Hm[1]*Xy+Ht[0],X2y=Hm[2]*Xx+Hm[3]*Xy+Ht[1],Cc=P.D.Cc,out=spdOut;
  out[0]=P.D.J0[0]+Cc[0]*X2x+Cc[1]*X2y;out[1]=P.D.J0[1]+Cc[2]*X2x+Cc[3]*X2y;
  // dX/dp = Hm * T * mult(F') * J
  const fd=[F[2],-F[3],F[3],F[2]],m1=[fd[0]*J[0]+fd[1]*J[2],fd[0]*J[1]+fd[1]*J[3],fd[2]*J[0]+fd[3]*J[2],fd[2]*J[1]+fd[3]*J[3]],
    m2=[T[0]*m1[0]+T[1]*m1[2],T[0]*m1[1]+T[1]*m1[3],T[2]*m1[0]+T[3]*m1[2],T[2]*m1[1]+T[3]*m1[3]],
    m3=[Hm[0]*m2[0]+Hm[1]*m2[2],Hm[0]*m2[1]+Hm[1]*m2[3],Hm[2]*m2[0]+Hm[3]*m2[2],Hm[2]*m2[1]+Hm[3]*m2[3]];
  out[2]=Cc[0]*m3[0]+Cc[1]*m3[2];out[3]=Cc[0]*m3[1]+Cc[1]*m3[3];out[4]=Cc[2]*m3[0]+Cc[3]*m3[2];out[5]=Cc[2]*m3[1]+Cc[3]*m3[3];
  out[6]=f.ok?1:0;out[7]=r;return out;
}
const SPD_F=[0,0,0,0];
// --- sheets (phase 21) ---------------------------------------------------------------------------------------------------------------
// Where a turn is left over (D.k > 1) spdEval's lattice point jumps by an operation of the pattern along a line out of every corner. The picture does not show it, but a
// line, a drag or an object must not jump. So along a way in the disc a SHEET is carried: the operation h of the pattern for which h(spdEval) goes on smoothly.
const spdRaw=(P,x,y,hold)=>{const o=spdEval(P,x,y,hold);return [o[0],o[1],o[2],o[3],o[4],o[5]];};
const spdInHold=(P,p,lim)=>{const x=p[0]-P.mx,y=p[1]-P.my,r=Math.hypot(x,y),m=P.sc*lim;return r>m?[P.mx+x*m/r,P.my+y*m/r]:p;};
// the operation with turn number i that takes lattice point a nearest to b (whole repeats free)
function spdOp(D,i,ax,ay,bx,by){
  const m=D.rot[i],e=D.J0[0]-m[0]*D.J0[0]-m[2]*D.J0[1],f=D.J0[1]-m[1]*D.J0[0]-m[3]*D.J0[1],x=m[0]*ax+m[2]*ay+e,y=m[1]*ax+m[3]*ay+f,u=Math.round((bx-x)/G.W)*G.W,v=Math.round((by-y)/G.H)*G.H;
  return {op:[m[0],m[1],m[2],m[3],Math.round(e+u),Math.round(f+v)],d:Math.hypot(x+u-bx,y+v-by)};
}
// the operation that takes the view's own number a to the number b of the same place
function spdSheet(P,a,b){let best=null;for(let i=0;i<P.D.k;i++){const q=spdOp(P.D,i,a[0],a[1],b[0],b[1]);if(!best||q.d<best.d-1e-7)best=q;}return best.op;}
// carry sheet g (at pixel a, whose raw values are ra) along the straight way to b: the sheet there. A piece is taken in one step only when the values at both ends, one
// of them turned, agree with their own derivatives; else it is halved. (The turned derivative tells the turns apart, the place gives the rest.)
function spdWalk(P,a,ra,g,b,rb,hold,depth){
  const D=P.D,dx=b[0]-a[0],dy=b[1]-a[1],lim=Math.min(G.W,G.H),na=Math.hypot(ra[2],ra[3],ra[4],ra[5]);let best=null;
  for(let i=0;i<D.k;i++){
    const m=D.rot[i],j0=m[0]*rb[2]+m[2]*rb[4],j1=m[0]*rb[3]+m[2]*rb[5],j2=m[1]*rb[2]+m[3]*rb[4],j3=m[1]*rb[3]+m[3]*rb[5],off=Math.hypot(j0-ra[2],j1-ra[3],j2-ra[4],j3-ra[5])/(na||1e-30),
      sx=((ra[2]+j0)*dx+(ra[3]+j1)*dy)/2,sy=((ra[4]+j2)*dx+(ra[5]+j3)*dy)/2,q=spdOp(D,i,rb[0],rb[1],ra[0]+sx,ra[1]+sy);
    if(!best||off<best.off)best={off,op:q.op,d:q.d,len:Math.hypot(sx,sy)};
  }
  if(best.off<0.4&&best.d<0.08*lim&&best.len<0.4*lim||depth>=22)return comp(g,best.op);
  const m=[a[0]+dx/2,a[1]+dy/2],rm=spdRaw(P,m[0],m[1],hold);
  return spdWalk(P,m,rm,spdWalk(P,a,ra,g,m,rm,hold,depth+1),b,rb,hold,depth+1);
}
// from pixel a, whose place has the number La, straight to pixel b: the number of b that goes on from it
function spdLiftT(P,a,La,b){
  a=spdInHold(P,a,SPD_HOLD);b=spdInHold(P,b,SPD_HOLD);
  const ra=spdRaw(P,a[0],a[1],SPD_HOLD),rb=spdRaw(P,b[0],b[1],SPD_HOLD);return ap(spdWalk(P,a,ra,spdSheet(P,ra,La),b,rb,SPD_HOLD,0),rb[0],rb[1]);
}
// toGrid on the disc: the lattice point under a screen point (held just inside the rim; a little further in during a drag)
function spdToGrid(px,py){
  const P=spPar(),tr=drag&&drag.spT&&drag.kind!=='pan'&&drag.kind!=='size';
  const o=spdEval(P,px,py,drag&&drag.kind!=='pan'&&drag.kind!=='size'?SPD_HOLD:SPD_RIM);
  if(tr){const L=spdLift(P,drag.spT.at,drag.spT.L,[px,py]);if(L)return L;}
  return [o[0],o[1]];
}
// FOLLOWING a drag: near the rim one pointer step is many whole repeats of the lattice, so the lattice point under the pointer is carried along the pointer's own
// path (a lift of the straight pixel segment, each little step taken to the whole-repeat copy nearest the last), instead of chosen afresh each time. drag.spT = {at, L}
// is the last place and its lattice point (moved on by spdTrackMove at every pointer move); drag.spT.off, set by the first spNear of the drag, is the whole-repeat
// shift the tool's own copy of the object lies at, kept for the whole drag, so spNear is then no choice at all.
function spdLift(P,a,La,b,depth){
  if(P.D.k>1)return spdLiftT(P,a,La,b);
  depth=depth||0;
  const o=spdEval(P,b[0],b[1],SPD_HOLD),dx=Math.round((La[0]-o[0])/G.W),dy=Math.round((La[1]-o[1])/G.H),Lb=[o[0]+dx*G.W,o[1]+dy*G.H];
  const d=Math.hypot(Lb[0]-La[0],Lb[1]-La[1]);
  if(d<0.2*Math.min(G.W,G.H)||depth>=14||Math.hypot(b[0]-a[0],b[1]-a[1])<1e-3)return Lb;
  const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],Lm=spdLift(P,a,La,m,depth+1);
  return spdLift(P,m,Lm,b,depth+1);
}
// the lattice point of screen point at, in the copy of the object whose lattice point is ref: carried from the object's own place (its pin) along the straight
// pixel line to at, so a point of a box bigger than half a repeat is still the one on the same sheet (rounding to the nearest repeat would not be)
function spdAtObj(at,ref){
  const P=spPar(),pin=spdPinOf(P,ref);if(!pin)return null;
  const o=spdEval(P,pin.q[0],pin.q[1],SPD_RIM),Lp=[o[0],o[1]],L=spdLift(P,pin.q,Lp,at);
  if(P.D.k>1)return L?ap(pin.op,L[0],L[1]):null;
  return L?[L[0]+pin.sh[0],L[1]+pin.sh[1]]:null;
}
function spdTrackStart(at){const P=spPar();if(!P.disc)return;const o=spdEval(P,at[0],at[1],SPD_HOLD);drag.spT={at:at.slice(),L:[o[0],o[1]],off:null};}
function spdTrackMove(at){const t=drag&&drag.spT;if(!t)return;const P=spPar(),L=spdLift(P,t.at,t.L,at);if(L){t.L=L;t.at=at.slice();}}
// the whole-repeat shift of lattice point g that lies nearest lattice point ref (in a drag: the one shift of its first call, kept)
function spdNear(g,ref){
  const t=drag&&drag.spT;
  const P=spPar();
  if(P.D.k>1){
    if(t&&drag.kind!=='pan'){if(!t.op){const go=spdAtObj(t.at,ref);t.op=go?spdSheet(P,t.L,go):spdNearOp(P,g,ref);}return ap(t.op,g[0],g[1]);}
    // (not a drag: the pointer's own place is reached from where ref lies, along the screen; else the copy nearest ref, turned ones too)
    if(hover){const o=spdRaw(P,hover[0],hover[1]);if(Math.hypot(o[0]-g[0],o[1]-g[1])<1e-6){const q=spdFrom(P,ref[0],ref[1]);if(!q.far){const L=spdLiftT(P,q,ref,hover);if(Math.hypot(L[0]-ref[0],L[1]-ref[1])<Math.max(G.W,G.H))return L;}}}
    return ap(spdNearOp(P,g,ref),g[0],g[1]);}
  if(t&&drag.kind!=='pan'){if(!t.off){const go=spdAtObj(t.at,ref);if(go)t.off=[go[0]-t.L[0],go[1]-t.L[1]];else{const dx=Math.round((ref[0]-g[0])/G.W),dy=Math.round((ref[1]-g[1])/G.H);t.off=[dx*G.W,dy*G.H];}}return t.off[0]||t.off[1]?[g[0]+t.off[0],g[1]+t.off[1]]:g;}
  return spdNearPlain(g,ref);}
const spdNearOp=(P,g,ref)=>spdSheet(P,g,ref);
function spdNearPlain(g,ref){const dx=Math.round((ref[0]-g[0])/G.W),dy=Math.round((ref[1]-g[1])/G.H);return dx||dy?[g[0]+dx*G.W,g[1]+dy*G.H]:g;}
// --- the way back ------------------------------------------------------------------------------------------------------------------
// A lattice point shows in many places (one flat point is seen in many triangles of the disc). The place NEAREST a reference is found by following the
// straight flat path from the reference's own lattice point to the lattice point wanted (the whole-repeat copy of it nearest the reference): the disc map is
// continuous, so Newton's method, step by step along that path, lifts it. Where it cannot be lifted (a path through a doubled corner) or the place lies at the rim, the
// answer is [NaN, NaN] with .far, as on the far side of the ball.
var spdRefTmp=null;
function spdHoverRef(){return spiral.on&&spiral.kind==='disc'&&hover?hover:null;}
// the reference place on screen: an explicit one, the press of a drag, the last press (kept with the disc), else the middle
function spdRef(P){
  if(spdRefTmp)return spdRefTmp;
  if(drag&&drag.spAt)return drag.spAt;
  const a=P.dv.anchor;if(a)return spdPx(P,a[0],a[1]);
  return [P.mx,P.my];
}
// --- pins: one object lives on ONE sheet ---------------------------------------------------------------------------------------------------------
// An object (the picked box, a photo, the curve's tile, a gradient's handles) is placed once, where it was picked, and then FOLLOWED: its pin (the disc place of its
// middle, kept in disc coordinates so a pan carries it) is the reference of every point of it, so all its corners and sides hang together. A pin is made by spdWin
// (the window at an object's middle) from the pointer, and moved along (followed) as the object moves.
function spdPinOf(P,g){   // the pin whose object point is nearest g (within a repeat): its place on screen q, and sh, the whole repeats between the object's own lattice numbers and what the view shows there
  const pins=P.dv.pins;if(!pins||!pins.length)return null;let best=null,bd=1e18;
  for(const p of pins){const d=Math.hypot(g[0]-p.L[0],g[1]-p.L[1]);if(d<bd){bd=d;best=p;}}
  if(!(bd<Math.max(G.W,G.H)*0.9))return null;   // (an object is up to about a repeat across)
  const q=spdPx(P,best.u[0],best.u[1]),o=spdEval(P,q[0],q[1],SPD_RIM);
  return {p:best,q,sh:[best.L[0]-o[0],best.L[1]-o[1]],op:P.D.k>1?spdSheet(P,o,best.L):null};
}
// an object's own number as the view numbers it at the object's place
function spdSeen(pin,x,y){return pin.op?ap(inv(pin.op),x,y):[x-pin.sh[0],y-pin.sh[1]];}
function spdPinsClear(){if(spiral.dv)spiral.dv.pins=null;}
// a point of a drag, numbered as the picked object is (the turn that spdNear found at the press, kept for the whole drag); whole repeats need nothing, they look the same
function spdHeld(g){const t=drag&&drag.spT;return t&&t.op&&spiral.kind==='disc'?ap(t.op,g[0],g[1]):g;}
// a press that lets go of the picked object and picks afresh: where a turn is left over the press was numbered on the old object's sheet, so it is numbered again as the view shows it
function spdRepick(g){spdPinsClear();const t=drag&&drag.spT;if(!t||spiral.kind!=='disc'||spPar().D.k===1)return g;t.op=null;return t.L.slice();}
function spdPinSet(P,pin,pt,L){const u=spdU(P,pt);if(pin){pin.p.u=u;pin.p.L=L.slice();return;}const a=P.dv.pins||(P.dv.pins=[]);a.push({u,L:L.slice()});if(a.length>6)a.shift();}
// where an object is first put: where the pointer is (or was pressed), else the last press
function spdMakeRef(P){
  if(drag&&drag.spAt)return drag.spAt;
  if(hover&&Math.hypot(hover[0]-P.mx,hover[1]-P.my)<P.sc*SPD_HOLD)return hover;
  return spdRef(P);
}
function spdFrom(P,gx,gy,ref,exact){
  if(!ref&&!spdRefTmp){const pn=spdPinOf(P,[gx,gy]);if(pn){ref=pn.q;[gx,gy]=spdSeen(pn,gx,gy);exact=true;}}   // (a pinned object: from its place straight to the point, no choice of copy)
  ref=ref||spdRef(P);
  const q=spdFrom1(P,gx,gy,ref,exact);
  if(!q.far||exact)return q;
  // the copy nearest the reference may lie out of reach (a point more than half a repeat from it): the others beside are tried, nearest first
  const o=spdEval(P,ref[0],ref[1],SPD_RIM),c=[];
  for(let ky=-1;ky<=1;ky++)for(let kx=-1;kx<=1;kx++)if(kx||ky){const x=gx+kx*G.W,y=gy+ky*G.H;c.push([Math.hypot(x-o[0],y-o[1]),x,y]);}
  for(let i=1;i<P.D.k;i++){const q=ap(spdOp(P.D,i,gx,gy,o[0],o[1]).op,gx,gy);c.push([Math.hypot(q[0]-o[0],q[1]-o[1]),q[0],q[1]]);}   // (and the turned ones)
  c.sort((a,b)=>a[0]-b[0]);
  for(const [,x,y] of c){const r=spdFrom1(P,x,y,ref,true);if(!r.far)return r;}
  return q;
}
function spdFrom1(P,gx,gy,ref,exact,small){   // (small, for the brush's ghost rings only, where any place that shows the point is right: longer steps, one try, given up where the way leads into tiles too small to carry a ring; small is that size, in lattice area a pixel)
  let r0=spdEval(P,ref[0],ref[1],SPD_RIM);const L0=[r0[0],r0[1]];
  const sx=exact?0:Math.round((L0[0]-gx)/G.W),sy=exact?0:Math.round((L0[1]-gy)/G.H),tx=gx+sx*G.W,ty=gy+sy*G.H;
  let px=ref[0],py=ref[1],r1=null,g1=I;const turn=P.D.k>1,start=turn?spdRaw(P,px,py,SPD_RIM):null;
  // the map at (px, py); where a turn is left over, on the sheet that goes on from the last place looked at
  const see=()=>{const o=spdEval(P,px,py,1.2);if(!turn)return o;if(!(Math.hypot(px-P.mx,py-P.my)<=P.sc*0.9995)){o[0]=NaN;return o;}   // (a place that is not a number too: the walk would halve it for ever)
   
    const rb=[o[0],o[1],o[2],o[3],o[4],o[5]],g=r1?spdWalk(P,r1.at,r1.v,g1,[px,py],rb,1.2,0):g1,q=ap(g,rb[0],rb[1]);r1={at:[px,py],v:rb};g1=g;
    return [q[0],q[1],g[0]*rb[2]+g[2]*rb[4],g[0]*rb[3]+g[2]*rb[5],g[1]*rb[2]+g[3]*rb[4],g[1]*rb[3]+g[3]*rb[5]];};
  const dist=Math.hypot(tx-L0[0],ty-L0[1]);
  if(dist<1e-9)return [px,py];
  // pixel length of the way: from the first-order guess, then as many steps as keep each under about 12 px
  const lim=P.sc*SPD_RIM;
  const guess=(()=>{const a=r0[2],b=r0[3],c=r0[4],d=r0[5],det=a*d-b*c;if(Math.abs(det)<1e-18)return 1e4;const ex=tx-L0[0],ey=ty-L0[1];return Math.hypot((d*ex-b*ey)/det,(-c*ex+a*ey)/det);})();
  let S=Math.max(1,Math.min(400,Math.ceil(guess/(small?30:10))));
  for(let tries=0;tries<(small?1:4);tries++){
    const near=0.03*dist/S;px=ref[0];py=ref[1];let bad=false;if(turn){r1={at:[px,py],v:start};g1=I;}
    for(let s=1;s<=S&&!bad;s++){
      const Tx=L0[0]+(tx-L0[0])*s/S,Ty=L0[1]+(ty-L0[1])*s/S;
      for(let it=0;it<4;it++){
        const o=see(),ex=Tx-o[0],ey=Ty-o[1],a=o[2],b=o[3],c=o[4],d=o[5],det=a*d-b*c;
        if(!(Math.abs(det)>1e-20)||small&&Math.abs(det)>small){bad=true;break;}
        let dx=(d*ex-b*ey)/det,dy=(-c*ex+a*ey)/det;const m=Math.hypot(dx,dy);if(m>40){dx*=40/m;dy*=40/m;}
        px+=dx;py+=dy;if(Math.hypot(ex,ey)<near)break;   // (on the way it only has to keep close to the path; the end is polished below)
        if(!isFinite(px+py)){bad=true;break;}
      }
      if(Math.hypot(px-P.mx,py-P.my)>P.sc*1.05){bad=true;}
    }
    if(!bad){
      for(let k=0;k<3;k++){const o=see(),a=o[2],b=o[3],c=o[4],d=o[5],det=a*d-b*c,ex=tx-o[0],ey=ty-o[1];if(!(Math.abs(det)>1e-20))break;px+=(d*ex-b*ey)/det;py+=(-c*ex+a*ey)/det;}   // (polished)
      const o=see();if(Math.hypot(o[0]-tx,o[1]-ty)<1e-6*Math.max(1,dist)&&Math.hypot(px-P.mx,py-P.my)<=lim)return [px,py];
      if(Math.hypot(px-P.mx,py-P.my)>lim)break;}
    S=Math.min(1600,S*3);
  }
  const q=[NaN,NaN];q.far=true;return q;
}
// the places of a lattice point's copies (the whole-repeat shifts of it, k in -1..1 each way) as they lie near a reference: the brush's ghosts on the other places
function spdGhostQs(L,at,pass){const P=spPar(),out=[],e=spTileEdge()/(SP_TILE_MIN*0.6),small=e*e;   // pass 0: the nearest, pass 1: the eight beside
  for(let ky=-1;ky<=1;ky++)for(let kx=-1;kx<=1;kx++){if((kx||ky?1:0)!==pass)continue;const q=spdFrom1(P,L[0]+kx*G.W,L[1]+ky*G.H,at,true,small);if(!q.far)out.push(q);}
  return out;}
// the lattice point's place nearest a reference, as a plain [x, y] (far: NaN)
function spdFromP(P,x,y,ref){return spdFrom(P,x,y,ref);}
// the screen points along the lattice segment a-b, bent: pieces are split until each is straight to within about half a pixel (the way spLine does, with places that follow on)
function spdLine(P,a,b,out){
  // the place of lattice point `to`, going on from place pq that shows lattice point `fr` (a turn left over: on the sheet that has that number there)
  const go=(to,pq,fr)=>{if(P.D.k===1||!pq||pq.far)return spdFrom(P,to[0],to[1],pq);const r=spdRaw(P,pq[0],pq[1]),v=ap(inv(spdSheet(P,r,fr)),to[0],to[1]);return spdFrom1(P,v[0],v[1],pq,true);};
  const pa=out&&out.length?out[out.length-1]:spdFrom(P,a[0],a[1]);out=out||[pa];const pb=go(b,pa.far?null:pa,a);   // (a line that goes on from a place already drawn starts there, so a path of lines has no jump between them)
  if(pa.far||pb.far){out.push(pb);return out;}
  const rec=(a,pa,b,pb,d)=>{
    const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],pm=go(m,pa,a),lx=pb[0]-pa[0],ly=pb[1]-pa[1],L=Math.hypot(lx,ly);
    if(pm.far){out.push(pb);return;}
    const dev=L>1e-9?Math.abs((pm[0]-pa[0])*ly-(pm[1]-pa[1])*lx)/L:Math.hypot(pm[0]-pa[0],pm[1]-pa[1]),mid=L>1e-9?((pm[0]-pa[0])*lx+(pm[1]-pa[1])*ly)/(L*L):0.5;
    if(d<2||d<8&&(dev>0.5||mid<0.2||mid>0.8)){rec(a,pa,m,pm,d+1);rec(m,pm,b,pb,d+1);}else out.push(pb);
  };
  rec(a,pa,b,pb,0);return out;
}
// the window at a place: a turn plus a size, the nearest to the real screen map there. dL/dp (lattice per pixel) is turned into the real plane by basis(0).
function spdTangent(P,pt,o,L){
  const B=P.B,r00=B.a*o[2]+B.c*o[4],r01=B.a*o[3]+B.c*o[5],r10=B.b*o[2]+B.d*o[4],r11=B.b*o[3]+B.d*o[5];
  let al=(r00+r11)/2,be=(r10-r01)/2;const m=Math.hypot(al,be);if(m<1e-3){al=1e-3*(al||1)/(m||1);be=1e-3*be/(m||1);}   // (a doubled corner: the size goes to nothing; kept from it)
  return spTangentF(P,pt,[al,be],L);
}
function spdWin(c){
  const P=spPar(),pin=spdRefTmp?null:spdPinOf(P,c),pt=pin?spdFrom(P,...spdSeen(pin,c[0],c[1]),pin.q,true):spdFrom(P,c[0],c[1],spdRefTmp||spdMakeRef(P));
  if(!pt.far&&!spdRefTmp)spdPinSet(P,pin,pt,c);
  if(pt.far){const q=[P.mx+P.sc*0.5,P.my],o=spdEval(P,q[0],q[1]),L=[o[0],o[1]];return spdTangent(P,q,o,L);}
  let o=spdEval(P,pt[0],pt[1],1.2);
  if(P.D.k>1){const m=spdSheet(P,o,c);o=[c[0],c[1],m[0]*o[2]+m[2]*o[4],m[0]*o[3]+m[2]*o[5],m[1]*o[2]+m[3]*o[4],m[1]*o[3]+m[3]*o[5]];}   // (the window in the object's own numbers)
  return spdTangent(P,pt,o,c);
}
// the tangent map at the press or hover for screen() (the flat map that matches the disc to first order there)
function spdScreen(){
  const P=spPar();let pt=spPoint(P);const o=spdEval(P,pt[0],pt[1]);
  if(!(o[6]>0)){pt=[P.mx+P.sc*0.5,P.my];spdEval(P,pt[0],pt[1]);}
  return spdTangent(P,pt,spdOut,[spdOut[0],spdOut[1]]);
}
// the finer atlas (4096 a side) for the disc: when nothing is being dragged, and where the graphics card has room for it (its own limit, and not the software one)
var spdFineOff=false;
function spdFine(P){return !spdFineOff&&!(drag&&drag.kind!=='pan')&&spGL&&!spGL.soft&&spGL.gl&&spGL.gl.getParameter(spGL.gl.MAX_TEXTURE_SIZE)>=4096&&spiral.kind==='disc';}
// the pixels per cell edge at the sharpest place, for the atlas: samples inside 0.9 of the radius
function spdNeed(P,dpr){
  let best=0;
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    const ux=i/3.4,uy=j/3.4;if(ux*ux+uy*uy>0.8)continue;
    const o=spdEval(P,P.mx+ux*P.sc,P.my+uy*P.sc),det=Math.abs(o[2]*o[5]-o[3]*o[4]);if(!(det>1e-20))continue;
    const v=1/Math.sqrt(det);if(v>best&&isFinite(v))best=v;
  }
  // and close to the middle, where the map enlarges without limit (a doubled corner): the picture is made as fine as the atlas may be for it, down to 0.05 of the radius
  for(const r of [0.05,0.08,0.12,0.18,0.26])for(let k=0;k<6;k++){const a=k*1.0472+0.3,o=spdEval(P,P.mx+r*P.sc*Math.cos(a),P.my+r*P.sc*Math.sin(a)),det=Math.abs(o[2]*o[5]-o[3]*o[4]);if(!(det>1e-20))continue;const v=1/Math.sqrt(det);if(v>best&&isFinite(v))best=v;}
  return best*dpr;
}
// the size of a cell, in screen pixels, at a screen point
function spdCell(P,x,y){const o=spdEval(P,x,y),det=Math.abs(o[2]*o[5]-o[3]*o[4]);return det>1e-20?1/Math.sqrt(det):1e9;}
// --- the pan ---------------------------------------------------------------------------------------------------------------------------------
// A press outside the disc, the Pan tool or two fingers move the curved space: the disc point taken hold of follows the pointer (an automorphism of the disc).
const spdMob=(cx,cy)=>{const k=1/Math.sqrt(1-cx*cx-cy*cy);return [k,0,k*cx,k*cy];};   // 0 -> c
function spdGrab(at){const P=spPar(),v=spdU(P,at);return {pins0:(P.dv.pins||[]).map(p=>({u:p.u.slice(),L:p.L.slice()})),A0:P.dv.A.slice(),H0:[P.dv.Hm.slice(),P.dv.Ht.slice()],u0:v,an0:P.dv.anchor?P.dv.anchor.slice():null};}
function spdU(P,at){let ux=(at[0]-P.mx)/P.sc,uy=(at[1]-P.my)/P.sc;const r=Math.hypot(ux,uy);if(r>SPD_HOLD){ux*=SPD_HOLD/r;uy*=SPD_HOLD/r;}const c=Math.cos(P.phi),s=Math.sin(P.phi);return [ux*c+uy*s,-ux*s+uy*c];}
function spdMove(g,at){
  const P=spPar(),v=spdU(P,at),h=g.u0;
  // T = Mob_h * Mob_v^-1 : v -> h ;  A = A0 * T
  const Mh=spdMob(h[0],h[1]),Mv=spdMob(v[0],v[1]),Mvi=[Mv[0],-Mv[1],-Mv[2],-Mv[3]],T=spdMul([Mh[0],Mh[1],Mh[2],Mh[3],false],[Mvi[0],Mvi[1],Mvi[2],Mvi[3],false]),
    A=spdMul([g.A0[0],g.A0[1],g.A0[2],g.A0[3],false],T);
  const n=Math.hypot(A[0],A[1])**2-Math.hypot(A[2],A[3])**2,k=1/Math.sqrt(n);
  const dv=P.dv;dv.A=[A[0]*k,A[1]*k,A[2]*k,A[3]*k];dv.Hm=g.H0[0].slice();dv.Ht=g.H0[1].slice();
  // the anchor (u' of the last press) follows the disc: A_new(u'_new) = A_old(u'_old)
  if(g.pins0&&g.pins0.length){const Ti=spdInvMob(T);dv.pins=g.pins0.map(p=>({u:spdApply([Ti[0],Ti[1],Ti[2],Ti[3],false],p.u[0],p.u[1]),L:p.L.slice()}));}
  if(g.an0){const Ti=spdInvMob(T),q=spdApply([Ti[0],Ti[1],Ti[2],Ti[3],false],g.an0[0],g.an0[1]);dv.anchor=q;}
  spdRebase();
}
const spdInvMob=T=>[T[0],-T[1],-T[2],-T[3]];   // the inverse of [[a,b],[b*,a*]] is [[a*,-b],[-b*,a]]: as (a, b) pairs: (conj a, -b)
// the middle of the picture should stay near the base triangle: when the point at the middle has gone far, the base is changed: fold it back, carry the flat map,
// take the translation of the flat map modulo the period (so nothing grows on a long journey)
var spdNoRebase=false;
function spdRebase(){
  if(spdNoRebase)return false;
  const P=spPar(),dv=P.dv,A=dv.A,t=P.D.t,z0=spdApply([A[0],A[1],A[2],A[3],false],0,0);
  if(Math.hypot(z0[0],z0[1])<0.4)return false;
  const J=[1,0,0,1],f=spdFold(t,z0[0],z0[1],J,true);if(!f.ok)return false;
  let Ginv=f.G,Tm=f.Tm.slice(),Tt=f.Tt.slice();
  if(Ginv[4]){   // an odd number of mirrors: add the mirror in the real axis (the other half of the kite), in the disc and in the flat plane
    Ginv=spdMul([1,0,0,0,true],Ginv);Tm=[Tm[0],-Tm[1],Tm[2],-Tm[3]];   // T * conj
  }
  // A <- Ginv * A (Ginv now turns only);  H <- H * T
  const A2=spdMul([Ginv[0],Ginv[1],Ginv[2],Ginv[3],false],[A[0],A[1],A[2],A[3],false]),k=1/Math.sqrt(Math.hypot(A2[0],A2[1])**2-Math.hypot(A2[2],A2[3])**2);
  dv.A=[A2[0]*k,A2[1]*k,A2[2]*k,A2[3]*k];
  const Hm=dv.Hm,Ht=dv.Ht;
  dv.Ht=[Hm[0]*Tt[0]+Hm[1]*Tt[1]+Ht[0],Hm[2]*Tt[0]+Hm[3]*Tt[1]+Ht[1]];
  dv.Hm=[Hm[0]*Tm[0]+Hm[1]*Tm[2],Hm[0]*Tm[1]+Hm[1]*Tm[3],Hm[2]*Tm[0]+Hm[3]*Tm[2],Hm[2]*Tm[1]+Hm[3]*Tm[3]];
  spdReduce(P);
  return true;
}
// the translation of the pan's flat map, modulo the colour period (in lattice units: whole repeats along each axis)
function spdReduce(P){
  const dv=P.dv,Cc=P.D.Cc,det=Cc[0]*Cc[3]-Cc[1]*Cc[2];if(!(Math.abs(det)>1e-12))return;
  // L offset from the translation, in repeats; whole repeats of the colour period (PW, PH) can be dropped
  const T=spdPer(P),lx=Cc[0]*dv.Ht[0]+Cc[1]*dv.Ht[1],ly=Cc[2]*dv.Ht[0]+Cc[3]*dv.Ht[1],px=T.PW*G.W,py=T.PH*G.H,kx=Math.round(lx/px),ky=Math.round(ly/py);
  if(!kx&&!ky)return;
  // X shift = Cc^-1 * (kx px, ky py)
  const sx=(Cc[3]*kx*px-Cc[1]*ky*py)/det,sy=(-Cc[2]*kx*px+Cc[0]*ky*py)/det;dv.Ht=[dv.Ht[0]-sx,dv.Ht[1]-sy];
}
// remember where a press was (the place the objects of the tools stay at), in disc coordinates, so a pan carries it along
function spdAnchor(at){const P=spPar();if(!P.disc)return;const u=spdU(P,at);P.dv.anchor=u;}
// --- the shader -----------------------------------------------------------------------------------------------------------------------------------
const SPD_UNI=['uDisc','uMb','uPhi','uDP','uDg','uCirc','uCo','uCn','uHm','uHt','uCc','uJ0'];
const SPD_GLSL=`
vec2 cm(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
vec2 cd(vec2 a,vec2 b){return vec2(a.x*b.x+a.y*b.y,a.y*b.x-a.x*b.y)/dot(b,b);}
mat2 rot2(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
mat2 ref2(float f){float c=cos(f),s=sin(f);return mat2(c,s,s,-c);}
`;
// the disc's branch of the main program: q is the point in disc radii (y down); sets o and returns
const SPD_MAIN=`
  if(uDisc>0.5){
    float rr=length(q),sd=(1.0-rr)*uSc*uDpr;
    if(sd<-0.5){o=vec4(uBg,1.0);return;}
    vec2 qc=rr>0.9995?q*(0.9995/rr):q;
    float cp=cos(uPhi),sp=sin(uPhi);
    vec2 uu=vec2(qc.x*cp+qc.y*sp,-qc.x*sp+qc.y*cp);
    vec2 den=cm(vec2(uMb.z,-uMb.w),uu)+vec2(uMb.x,-uMb.y);
    vec2 z=cd(cm(uMb.xy,uu)+uMb.zw,den);
    vec2 dz=cd(vec2(cp,-sp),cm(den,den))/(uSc*uDpr);
    mat2 Jm=mat2(dz.x,dz.y,-dz.y,dz.x),Tm=mat2(1.0);vec2 Tt=vec2(0.0);bool fin=false;
    for(int it=0;it<64;it++){
      float ang=atan(z.y,z.x),jj=floor(ang/uDg.x),a0=ang-jj*uDg.x;bool mir=a0>uDg.y+1e-6,turned=(jj!=0.0)||mir;
      if(turned){
        float rz=length(z),an=mir?uDg.x-a0:a0;
        mat2 Mz=mir?ref2((jj+1.0)*uDg.x):rot2(-jj*uDg.x),ff=mir?ref2(2.0*uDg.w+jj*uDg.z):rot2(jj*uDg.z);
        z=rz*vec2(cos(an),sin(an));Jm=Mz*Jm;Tm=Tm*ff;
      }
      vec2 d=z-uCirc.xy;float d2=dot(d,d);
      if(d2<uCirc.z){float k=uCirc.z/d2;z=uCirc.xy+k*d;mat2 Rf=mat2(1.0)-2.0*mat2(d.x*d.x,d.y*d.x,d.x*d.y,d.y*d.y)/d2;Jm=k*Rf*Jm;Tt=Tm*vec2(2.0,0.0)+Tt;Tm=Tm*mat2(-1.0,0.0,0.0,1.0);turned=true;}
      if(!turned){fin=true;break;}
    }
    float m=uDP.y,pp=uDP.x;vec2 w=z,q1=(m>1.5)?w:vec2(1.0,0.0),wp=vec2(1.0,0.0);
    if(uDP.z>0.0){float h=length(w)/uDP.z,th=atan(w.y,w.x),a=pow(h,pp),b=pow(h,m-1.0);wp=a*vec2(cos(pp*th),sin(pp*th));q1=b*vec2(cos((m-1.0)*th),sin((m-1.0)*th));w/=uDP.z;}
    else for(int i=0;i<12;i++){if(float(i)<pp)wp=cm(wp,w);}
    vec2 F=vec2(0.0),Fd=vec2(0.0);
    for(int n=0;n<12;n++){if(float(n)<uCn){float co=uCo[n];Fd+=co*(m+pp*float(n))*q1;F+=co*q1;q1=cm(q1,wp);}}
    F=cm(F,w);if(uDP.z>0.0)Fd/=uDP.z;
    vec2 X=uHm*(Tm*F+Tt)+uHt,Lp=uJ0+uCc*X;
    mat2 JL=uCc*uHm*Tm*mat2(Fd.x,Fd.y,-Fd.y,Fd.x)*Jm;
    vec2 gx=JL[0]*uInvP,gy=JL[1]*uInvP;
    if(!fin){gx=vec2(30.0);gy=vec2(0.0,30.0);}
    vec4 c=textureGrad(uTex,Lp*uInvP,gx,gy);
    vec3 col=mix(uBg,c.rgb,c.a);
    o=vec4(mix(uBg,col,clamp(sd+0.5,0.0,1.0)),1.0);return;
  }
`;
// the numbers for the shader (called by spSetUp, 07b)
function spdUniforms(g,P){
  const gl=g.gl,U=g.U,D=P.D,t=D.t,dv=P.dv;
  gl.uniform1f(U.uDisc,1);gl.uniform4f(U.uMb,dv.A[0],dv.A[1],dv.A[2],dv.A[3]);gl.uniform1f(U.uPhi,P.phi);gl.uniform3f(U.uDP,t.p,t.m,t.rn);
  gl.uniform4f(U.uDg,t.sw,t.hw,t.rf,t.mf);gl.uniform3f(U.uCirc,t.cen[0],t.cen[1],t.r2);
  const co=new Float32Array(12);t.c.forEach((v,i)=>{co[i]=v;});gl.uniform1fv(U.uCo,co);gl.uniform1f(U.uCn,t.c.length);
  // (GLSL matrices go column by column; ours are row by row)
  const m=(a)=>new Float32Array([a[0],a[2],a[1],a[3]]);
  gl.uniformMatrix2fv(U.uHm,false,m(dv.Hm));gl.uniform2f(U.uHt,dv.Ht[0],dv.Ht[1]);gl.uniformMatrix2fv(U.uCc,false,m(D.Cc));gl.uniform2f(U.uJ0,D.J0[0],D.J0[1]);
}
// --- flowing from one step to the next (phase 21b) -------------------------------------------------------------------------------------------------
// A number in between always leaves a cut, so none is ever drawn. The new disc, whole, opens from the middle over the old one,
// whole (its own rim, where the tiles run out, is the edge between them). Tried too: a cross-fade, which turns to mud half way.
var spdFlow=null;
const SPD_FLOW_MS=420;
function spdFlowFrom(){
  if(!spiralOn()||spiral.kind!=='disc'||matchMedia('(prefers-reduced-motion:reduce)').matches||!cv.width)return;
  const dpr=window.devicePixelRatio||1;if(!spiralScene(cv.clientWidth,cv.clientHeight,dpr))return;   // (the picture alone, without the pointer's marks; a flow under way is caught as it is)
  const c=spdFlow&&spdFlow.cv||document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);spdFlow={cv:c,t0:0,p:0};
}
// how far the flow is, 0 to 1 (eased), or null when there is none
function spdFlowAt(P){
  const f=spdFlow;if(!f)return null;
  if(drag||!P.disc||f.cv.width!==cv.width||f.cv.height!==cv.height||f.p&&f.p!==P.D.p){spdFlow=null;return null;}
  const now=performance.now();if(!f.t0){f.t0=now;f.p=P.D.p;}
  const u=(now-f.t0)/SPD_FLOW_MS;if(u>=1){spdFlow=null;return null;}
  redraw();return 0.02+0.98*(1-Math.pow(1-u,3));
}
