// ---------- Phase 18c step 2: the Circle Limit disc (branch disc-ball) ----------
// The flat pattern unfolded onto the Poincare disc. The disc is cut into copies of one triangle (angles pi/p at the middle A, pi/q at B, pi/r at C)
// by mirrors; each mirror of the disc goes with the mirror of the same side of a flat triangle (corner A at a place where tiles meet, B on a
// side's middle, C at the middle of a cell). So a disc point folds into the one triangle, the angle-keeping map F of that triangle (a short series,
// below) takes it into the flat triangle, and the flat mirrors that went with the folding take it on to ONE well defined, continuous point of the
// flat plane, whatever symmetry or colours the design has. No seam, no period rule. The disc's corners have whole multiples of the flat orders
// (p = m * pf), which is what lets the mirrors agree. This file sorts before 07b: the shader text below is used by it, the rest is called at runtime.
// The flat plane here is the 'ideal' one: a square lattice of side 2 (corners at even numbers), or a triangular lattice of side 2. The design's real
// lattice is mapped onto it by a fixed linear map that depends on the cell chosen (spdCells): L = J0 + Cc * X, whole repeats (a,b), (c,d).
// Style 1: p,q,r = 8,2,4 (square) or 12,2,3 (six-sided) - many tiles meet in the middle; style 2: 4,4,4 or 6,4,3 - the same number of tiles meet everywhere.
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
  const t=SPD_CO[key];if(t.cen)return t;
  const al=Math.PI/t.p,be=Math.PI/t.q,ga=Math.PI/t.r,side=(a,b,c)=>(Math.cos(a)*Math.cos(b)+Math.cos(c))/(Math.sin(a)*Math.sin(b)),
    ch=side(al,be,ga),bh=side(al,ga,be),rB=Math.sqrt((ch-1)/(ch+1)),rC=Math.sqrt((bh-1)/(bh+1)),Cx=rC*Math.cos(al),Cy=rC*Math.sin(al);
  // the circle through B and C that meets the unit circle at right angles: 2 c.B = |B|^2 + 1 and 2 c.C = |C|^2 + 1
  const a1=2*rB,d1=rB*rB+1,a2=2*Cx,b2=2*Cy,d2=rC*rC+1,det=a1*b2,cx=d1*b2/det,cy=(a1*d2-a2*d1)/det;
  Object.assign(t,{m:t.p/t.pf,sw:2*Math.PI/t.p,hw:al,rf:2*Math.PI/t.pf,mf:Math.PI/t.pf,rB,rC,B:[rB,0],C:[Cx,Cy],cen:[cx,cy],r2:cx*cx+cy*cy-1,key});
  return t;
}
// F and F' at w (inside the triangle): out = [Fx, Fy, F'x, F'y]
function spdF(t,wx,wy,out){
  const m=t.m,p=t.p,c=t.c,N=c.length;
  let px=1,py=0;for(let i=0;i<p;i++){const x=px*wx-py*wy;py=px*wy+py*wx;px=x;}   // w^p
  let qx=1,qy=0;if(m>1){qx=wx;qy=wy;}   // w^(m-1) (m is 1 or 2)
  let fx=0,fy=0,dx=0,dy=0;
  for(let n=0;n<N;n++){const co=c[n],k=co*(m+p*n);dx+=k*qx;dy+=k*qy;fx+=co*qx;fy+=co*qy;const x=qx*px-qy*py;qy=qx*py+qy*px;qx=x;}
  out[0]=fx*wx-fy*wy;out[1]=fx*wy+fy*wx;out[2]=dx;out[3]=dy;return out;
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
// --- the configuration for the design now showing -----------------------------------------------------------------------------------
function spdCfg(){
  const key=[G,G.W,G.H,S.N,stretch(),val('angle')].join(),c0=spiral.dcfg;let sz=c0&&c0.sizes;
  if(!c0||c0.key!==key){sz=spdSizes();spiral.dcfg={key,sizes:sz,built:null};}
  const S0=spiral.dcfg.sizes,idx=Math.max(0,Math.min(S0.list.length-1,spiral.dsz|0)),st=spiral.dst===2?2:1,tk=(S0.kind==='sq'?'sq':'hx')+st,j=spdJunction(),
    bk=[idx,st,j.at[0],j.at[1]].join(),b=spiral.dcfg.built;
  if(b&&b.bk===bk&&b.key===key)return b;
  const cell=S0.list[idx]||S0.list[0],[a,bb,c,d]=cell.v,t=spdTri(tk),Pl=[a*G.W,bb*G.H],Ql=[c*G.W,d*G.H],rt3=Math.sqrt(3);
  // L = J0 + Cc * X (Cc row by row: [[c00, c01], [c10, c11]])
  const cc=S0.kind==='sq'?[Pl[0]/2,Ql[0]/2,Pl[1]/2,Ql[1]/2]:[Pl[0]/2,Ql[0]/rt3-Pl[0]/(2*rt3),Pl[1]/2,Ql[1]/rt3-Pl[1]/(2*rt3)];
  return spiral.dcfg.built={bk,key,t,tk,cell,idx,count:S0.list.length,kind:S0.kind,Cc:cc,J0:j.at.slice(),phi0:cell.phi,st};
}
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
  return L?[L[0]+pin.sh[0],L[1]+pin.sh[1]]:null;
}
function spdTrackStart(at){const P=spPar();if(!P.disc)return;const o=spdEval(P,at[0],at[1],SPD_HOLD);drag.spT={at:at.slice(),L:[o[0],o[1]],off:null};}
function spdTrackMove(at){const t=drag&&drag.spT;if(!t)return;const P=spPar(),L=spdLift(P,t.at,t.L,at);if(L){t.L=L;t.at=at.slice();}}
// the whole-repeat shift of lattice point g that lies nearest lattice point ref (in a drag: the one shift of its first call, kept)
function spdNear(g,ref){
  const t=drag&&drag.spT;
  if(t&&drag.kind!=='pan'){if(!t.off){const go=spdAtObj(t.at,ref);if(go)t.off=[go[0]-t.L[0],go[1]-t.L[1]];else{const dx=Math.round((ref[0]-g[0])/G.W),dy=Math.round((ref[1]-g[1])/G.H);t.off=[dx*G.W,dy*G.H];}}return t.off[0]||t.off[1]?[g[0]+t.off[0],g[1]+t.off[1]]:g;}
  return spdNearPlain(g,ref);}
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
  return {p:best,q,sh:[best.L[0]-o[0],best.L[1]-o[1]]};
}
function spdPinsClear(){if(spiral.dv)spiral.dv.pins=null;}
function spdPinSet(P,pin,pt,L){const u=spdU(P,pt);if(pin){pin.p.u=u;pin.p.L=L.slice();return;}const a=P.dv.pins||(P.dv.pins=[]);a.push({u,L:L.slice()});if(a.length>6)a.shift();}
// where an object is first put: where the pointer is (or was pressed), else the last press
function spdMakeRef(P){
  if(drag&&drag.spAt)return drag.spAt;
  if(hover&&Math.hypot(hover[0]-P.mx,hover[1]-P.my)<P.sc*SPD_HOLD)return hover;
  return spdRef(P);
}
function spdFrom(P,gx,gy,ref,exact){
  if(!ref&&!spdRefTmp){const pn=spdPinOf(P,[gx,gy]);if(pn){ref=pn.q;gx-=pn.sh[0];gy-=pn.sh[1];exact=true;}}   // (a pinned object: from its place straight to the point, no choice of copy)
  ref=ref||spdRef(P);
  const q=spdFrom1(P,gx,gy,ref,exact);
  if(!q.far||exact)return q;
  // the copy nearest the reference may lie out of reach (a point more than half a repeat from it): the others beside are tried, nearest first
  const o=spdEval(P,ref[0],ref[1],SPD_RIM),c=[];
  for(let ky=-1;ky<=1;ky++)for(let kx=-1;kx<=1;kx++)if(kx||ky){const x=gx+kx*G.W,y=gy+ky*G.H;c.push([Math.hypot(x-o[0],y-o[1]),x,y]);}
  c.sort((a,b)=>a[0]-b[0]);
  for(const [,x,y] of c){const r=spdFrom1(P,x,y,ref,true);if(!r.far)return r;}
  return q;
}
function spdFrom1(P,gx,gy,ref,exact){
  let r0=spdEval(P,ref[0],ref[1],SPD_RIM);const L0=[r0[0],r0[1]];
  const sx=exact?0:Math.round((L0[0]-gx)/G.W),sy=exact?0:Math.round((L0[1]-gy)/G.H),tx=gx+sx*G.W,ty=gy+sy*G.H;
  let px=ref[0],py=ref[1];
  const dist=Math.hypot(tx-L0[0],ty-L0[1]);
  if(dist<1e-9)return [px,py];
  // pixel length of the way: from the first-order guess, then as many steps as keep each under about 12 px
  const lim=P.sc*SPD_RIM;
  const guess=(()=>{const a=r0[2],b=r0[3],c=r0[4],d=r0[5],det=a*d-b*c;if(Math.abs(det)<1e-18)return 1e4;const ex=tx-L0[0],ey=ty-L0[1];return Math.hypot((d*ex-b*ey)/det,(-c*ex+a*ey)/det);})();
  let S=Math.max(1,Math.min(400,Math.ceil(guess/10)));
  for(let tries=0;tries<4;tries++){
    px=ref[0];py=ref[1];let bad=false;
    for(let s=1;s<=S&&!bad;s++){
      const Tx=L0[0]+(tx-L0[0])*s/S,Ty=L0[1]+(ty-L0[1])*s/S;
      for(let it=0;it<4;it++){
        const o=spdEval(P,px,py,1.2),ex=Tx-o[0],ey=Ty-o[1],a=o[2],b=o[3],c=o[4],d=o[5],det=a*d-b*c;
        if(!(Math.abs(det)>1e-20)){bad=true;break;}
        let dx=(d*ex-b*ey)/det,dy=(-c*ex+a*ey)/det;const m=Math.hypot(dx,dy);if(m>40){dx*=40/m;dy*=40/m;}
        px+=dx;py+=dy;if(Math.hypot(ex,ey)<1e-10)break;
        if(!isFinite(px+py)){bad=true;break;}
      }
      if(Math.hypot(px-P.mx,py-P.my)>P.sc*1.05){bad=true;}
    }
    if(!bad){
      for(let k=0;k<3;k++){const o=spdEval(P,px,py,1.2),a=o[2],b=o[3],c=o[4],d=o[5],det=a*d-b*c,ex=tx-o[0],ey=ty-o[1];if(!(Math.abs(det)>1e-20))break;px+=(d*ex-b*ey)/det;py+=(-c*ex+a*ey)/det;}   // (polished)
      const o=spdEval(P,px,py,1.2);if(Math.hypot(o[0]-tx,o[1]-ty)<1e-6*Math.max(1,dist)&&Math.hypot(px-P.mx,py-P.my)<=lim)return [px,py];
      if(Math.hypot(px-P.mx,py-P.my)>lim)break;}
    S=Math.min(1600,S*3);
  }
  const q=[NaN,NaN];q.far=true;return q;
}
// the places of a lattice point's copies (the whole-repeat shifts of it, k in -1..1 each way) as they lie near a reference: the brush's ghosts on the other places
function spdGhostQs(L,at,pass){const P=spPar(),out=[];   // pass 0: the nearest, pass 1: the eight beside
  for(let ky=-1;ky<=1;ky++)for(let kx=-1;kx<=1;kx++){if((kx||ky?1:0)!==pass)continue;const q=spdFrom(P,L[0]+kx*G.W,L[1]+ky*G.H,at,true);if(!q.far)out.push(q);}
  return out;}
// the lattice point's place nearest a reference, as a plain [x, y] (far: NaN)
function spdFromP(P,x,y,ref){return spdFrom(P,x,y,ref);}
// the screen points along the lattice segment a-b, bent: pieces are split until each is straight to within about half a pixel (the way spLine does, with places that follow on)
function spdLine(P,a,b,out){
  const pa=out&&out.length?out[out.length-1]:spdFrom(P,a[0],a[1]);out=out||[pa];const pb=spdFrom(P,b[0],b[1],pa.far?null:pa);   // (a line that goes on from a place already drawn starts there, so a path of lines has no jump between them)
  if(pa.far||pb.far){out.push(pb);return out;}
  const rec=(a,pa,b,pb,d)=>{
    const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],pm=spdFrom(P,m[0],m[1],pa),lx=pb[0]-pa[0],ly=pb[1]-pa[1],L=Math.hypot(lx,ly);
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
  const P=spPar(),pin=spdRefTmp?null:spdPinOf(P,c),pt=pin?spdFrom(P,c[0]-pin.sh[0],c[1]-pin.sh[1],pin.q,true):spdFrom(P,c[0],c[1],spdRefTmp||spdMakeRef(P));
  if(!pt.far&&!spdRefTmp)spdPinSet(P,pin,pt,c);
  if(pt.far){const q=[P.mx+P.sc*0.5,P.my],o=spdEval(P,q[0],q[1]),L=[o[0],o[1]];return spdTangent(P,q,o,L);}
  const o=spdEval(P,pt[0],pt[1],1.2);return spdTangent(P,pt,o,c);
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
function spdGrab(at){const P=spPar(),v=spdU(P,at);return {pins0:(P.dv.pins||[]).map(p=>p.u.slice()),A0:P.dv.A.slice(),H0:[P.dv.Hm.slice(),P.dv.Ht.slice()],u0:v,an0:P.dv.anchor?P.dv.anchor.slice():null};}
function spdU(P,at){let ux=(at[0]-P.mx)/P.sc,uy=(at[1]-P.my)/P.sc;const r=Math.hypot(ux,uy);if(r>SPD_HOLD){ux*=SPD_HOLD/r;uy*=SPD_HOLD/r;}const c=Math.cos(P.phi),s=Math.sin(P.phi);return [ux*c+uy*s,-ux*s+uy*c];}
function spdMove(g,at){
  const P=spPar(),v=spdU(P,at),h=g.u0;
  // T = Mob_h * Mob_v^-1 : v -> h ;  A = A0 * T
  const Mh=spdMob(h[0],h[1]),Mv=spdMob(v[0],v[1]),Mvi=[Mv[0],-Mv[1],-Mv[2],-Mv[3]],T=spdMul([Mh[0],Mh[1],Mh[2],Mh[3],false],[Mvi[0],Mvi[1],Mvi[2],Mvi[3],false]),
    A=spdMul([g.A0[0],g.A0[1],g.A0[2],g.A0[3],false],T);
  const n=Math.hypot(A[0],A[1])**2-Math.hypot(A[2],A[3])**2,k=1/Math.sqrt(n);
  const dv=P.dv;dv.A=[A[0]*k,A[1]*k,A[2]*k,A[3]*k];dv.Hm=g.H0[0].slice();dv.Ht=g.H0[1].slice();
  // the anchor (u' of the last press) follows the disc: A_new(u'_new) = A_old(u'_old)
  if(g.pins0&&g.pins0.length){const Ti=spdInvMob(T);dv.pins=g.pins0.map(u=>({u:spdApply([Ti[0],Ti[1],Ti[2],Ti[3],false],u[0],u[1])}));}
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
  const T=spTable(),lx=Cc[0]*dv.Ht[0]+Cc[1]*dv.Ht[1],ly=Cc[2]*dv.Ht[0]+Cc[3]*dv.Ht[1],px=T.PW*G.W,py=T.PH*G.H,kx=Math.round(lx/px),ky=Math.round(ly/py);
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
    for(int i=0;i<12;i++){if(float(i)<pp)wp=cm(wp,w);}
    vec2 F=vec2(0.0),Fd=vec2(0.0);
    for(int n=0;n<12;n++){if(float(n)<uCn){float co=uCo[n];Fd+=co*(m+pp*float(n))*q1;F+=co*q1;q1=cm(q1,wp);}}
    F=cm(F,w);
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
  gl.uniform1f(U.uDisc,1);gl.uniform4f(U.uMb,dv.A[0],dv.A[1],dv.A[2],dv.A[3]);gl.uniform1f(U.uPhi,P.phi);gl.uniform2f(U.uDP,t.p,t.m);
  gl.uniform4f(U.uDg,t.sw,t.hw,t.rf,t.mf);gl.uniform3f(U.uCirc,t.cen[0],t.cen[1],t.r2);
  const co=new Float32Array(12);t.c.forEach((v,i)=>{co[i]=v;});gl.uniform1fv(U.uCo,co);gl.uniform1f(U.uCn,t.c.length);
  // (GLSL matrices go column by column; ours are row by row)
  const m=(a)=>new Float32Array([a[0],a[2],a[1],a[3]]);
  gl.uniformMatrix2fv(U.uHm,false,m(dv.Hm));gl.uniform2f(U.uHt,dv.Ht[0],dv.Ht[1]);gl.uniformMatrix2fv(U.uCc,false,m(D.Cc));gl.uniform2f(U.uJ0,D.J0[0],D.J0[1]);
}
