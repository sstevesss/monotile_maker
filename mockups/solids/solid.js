// runs in the app's page: which repeats go round which solid, proof by sampling, and colours
window.SOL=(()=>{
 const f5=(1+Math.sqrt(5))/2,near=(V,l)=>{const E=[];for(let i=0;i<V.length;i++)E.push(V.map((v,j)=>j).filter(j=>j!==i&&Math.abs(Math.hypot(...V[i].map((x,k)=>x-V[j][k]))-l)<1e-6));return E;};
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]);
 // faces: corners in anticlockwise order seen from outside
 function tris(V,l){const E=near(V,l),F=[];for(let i=0;i<V.length;i++)for(const j of E[i])for(const k of E[i])if(i<j&&j<k&&E[j].includes(k)){const n=cr(sub(V[j],V[i]),sub(V[k],V[i]));F.push(dot(n,V[i])>0?[i,j,k]:[i,k,j]);}return F;}
 const T={V:[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]]};T.F=tris(T.V,Math.sqrt(8));T.need=2;
 const O={V:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]};O.F=tris(O.V,Math.SQRT2);O.need=3;
 const Iv=[];for(const s of [1,-1])for(const t of [1,-1]){Iv.push([0,s,t*f5],[s,t*f5,0],[t*f5,0,s]);}const Ic={V:Iv,F:tris(Iv,2),need:6};
 const Cv=[];for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])Cv.push([x,y,z]);
 const C={V:Cv,F:[],need:4};for(let a=0;a<3;a++)for(const s of [-1,1]){const id=Cv.map((v,i)=>i).filter(i=>Cv[i][a]===s),n=[0,0,0];n[a]=s;const u=[0,0,0],w=[0,0,0];u[(a+1)%3]=1;w[(a+2)%3]=1;C.F.push(id.sort((i,j)=>s*(Math.atan2(dot(Cv[i],w),dot(Cv[i],u))-Math.atan2(dot(Cv[j],w),dot(Cv[j],u)))));}
 const SO={tetrahedron:T,cube:C,octahedron:O,icosahedron:Ic};
 // turning points of the design: lattice point -> greatest order
 function centres(R){const out=new Map(),W=G.W,H=G.H,rot=G.fixed?G0rot():G.inner&&S.count===1?G.ops.flatMap(o=>G.inner.map(j=>comp(o,j))):G.ops;
  for(const o of rot){if(o[0]*o[3]-o[1]*o[2]!==1)continue;const tr=o[0]+o[3];const n={'-2':2,'-1':3,0:4,1:6}[tr];if(!n)continue;const a=1-o[0],b=-o[2],c=-o[1],d=1-o[3],D=a*d-b*c;
   for(let m=-R;m<=R;m++)for(let k=-R;k<=R;k++){const e=o[4]+m*W,f=o[5]+k*H,x=(d*e-b*f)/D,y=(-c*e+a*f)/D;if(x<-2*W||x>2*W||y<-2*H||y>2*H)continue;const key=Math.round(x*6)+','+Math.round(y*6),p=out.get(key);
     let ord=n;out.set(key,{x,y,o:p?lcm(p.o,ord):ord});}}
  return [...out.values()];}
 const LOC=(o,p)=>{const l=ap(inv(o.t),p[0],p[1]);if(G.inner&&S.count===1){let b=null;for(const j of innerMaps()){const q=ap(j,l[0],l[1]);if(!b||q[0]<b[0]-1e-7||Math.abs(q[0]-b[0])<1e-7&&q[1]<b[1])b=q;}return [o.s,b[0],b[1]];}if(!G.fixed)return [o.s,l[0],l[1]];const c=FIXED.infoOf(G.sym).ctr[o.s],M=basis(0),x=l[0]-c[0],y=l[1]-c[1];return [G.kinds[o.s].shape,Math.hypot(M.a*x+M.c*y,M.b*x+M.d*y),0,o.s];};
 const gcd=(a,b)=>b?gcd(b,a%b):a,lcm=(a,b)=>a*b/gcd(a,b);
 function G0rot(){const t=G.turns;return FIXED.infoOf(G.sym).turns;}
 // stretch of the affine map taking lattice triangle to the solid's face: 1 = none
 function stretchOf(A,B,C2,quad){const M=basis(0),e=(p,q)=>[M.a*(q.x-p.x)+M.c*(q.y-p.y),M.b*(q.x-p.x)+M.d*(q.y-p.y)],u=e(A,B),v=e(A,C2),h=quad?[0,1]:[.5,Math.sqrt(3)/2];
  const D=u[0]*v[1]-u[1]*v[0];if(Math.abs(D)<1e-9)return null;if(D<0)return null;
  // J*[u v]=[1,h]
  const i=[v[1]/D,-v[0]/D,-u[1]/D,u[0]/D],J=[i[0]+h[0]*i[2],i[1]+h[0]*i[3],h[1]*i[2],h[1]*i[3]],s=J.reduce((t,x)=>t+x*x,0),d=Math.abs(J[0]*J[3]-J[1]*J[2]),q=Math.sqrt(Math.max(0,s*s/4-d*d));
  return {k:Math.sqrt((s/2+q)/(s/2-q)),D};}
 function plans(name,maxTiles,maxK){const s=SO[name],quad=name==='cube',cs=centres(4).filter(c=>c.o%s.need===0),keyset=new Set(cs.map(c=>Math.round(c.x*6)+','+Math.round(c.y*6)));if(!cs.length)return [];
  const mid=cs.slice().sort((a,b)=>Math.hypot(a.x-G.W/2,a.y-G.H/2)-Math.hypot(b.x-G.W/2,b.y-G.H/2)),M=basis(0),det=Math.abs(M.a*M.d-M.b*M.c),nt=G.fixed?S.count:G.ops.length*S.count,ta=G.W*G.H*det/nt,out=[],seen=new Set();
  // one of each class of turning point as the first corner
  const cls=[];for(const c of mid){const k=Math.round(mod(c.x,G.W)*6)+','+Math.round(mod(c.y,G.H)*6);if(!cls.some(z=>z.k===k))cls.push({k,c});}
  const Q=(x,y)=>keyset.has(Math.round(x*6)+','+Math.round(y*6));
  for(const {c:A} of cls)for(const B of cs){if(B===A)continue;let Cs;
    if(name==='tetrahedron')Cs=cs;
    else{const g=quad?[0,1,-1,0]:null;const dx=B.x-A.x,dy=B.y-A.y;Cs=[quad?{x:A.x-dy,y:A.y+dx}:{x:A.x-dy,y:A.y+dx+dy}];if(!Q(Cs[0].x,Cs[0].y))continue;}
    for(const D of Cs){if(D===A||D===B)continue;const r=stretchOf(A,B,D,quad);if(!r||r.k>maxK)continue;const tiles=(quad?6:s.F.length/2)*r.D/ta;if(tiles>maxTiles||tiles<3)continue;const key=tiles.toFixed(3)+','+r.k.toFixed(3);if(seen.has(key))continue;seen.add(key);out.push({A,B,C:D,k:r.k,tiles});}}
  return out.sort((a,b)=>a.tiles-b.tiles||a.k-b.k);}
 // lattice places of every face's corners, unfolded from face 0
 function unfold(name,pl){const s=SO[name],q=name==='cube',ch=[];const p=o=>[o.x,o.y];
  ch[0]=q?[p(pl.A),p(pl.B),[pl.B.x+pl.C.x-pl.A.x,pl.B.y+pl.C.y-pl.A.y],p(pl.C)]:[p(pl.A),p(pl.B),p(pl.C)];const tree=[],n=q?4:3,todo=[0],links=[];
  while(todo.length){const f=todo.shift();for(let i=0;i<n;i++){const a=s.F[f][i],b=s.F[f][(i+1)%n],g=s.F.findIndex((F,j)=>j!==f&&F.includes(a)&&F.includes(b)),jj=s.F[g].findIndex((v,k)=>v===b&&s.F[g][(k+1)%n]===a);if(jj<0)throw 'orientation';
    links.push([f,i,g,jj]);if(ch[g])continue;const Pa=ch[f][i],Pb=ch[f][(i+1)%n],r=ch[g]=[];r[jj]=Pb;r[(jj+1)%n]=Pa;
    if(q){const d=[ch[f][(i+3)%4][0]-Pa[0],ch[f][(i+3)%4][1]-Pa[1]];r[(jj+2)%4]=[Pa[0]-d[0],Pa[1]-d[1]];r[(jj+3)%4]=[Pb[0]-d[0],Pb[1]-d[1]];}
    else{const c=ch[f][(i+2)%3];r[(jj+2)%3]=[Pa[0]+Pb[0]-c[0],Pa[1]+Pb[1]-c[1]];}todo.push(g);}}
  return {ch,links,n};}
 // sample: M subdivisions a side. nodes joined when the same copy of the tile; the pieces found are the tiles on the solid
 function prove(name,pl,M=48){const s=SO[name],{ch,links,n}=unfold(name,pl),nf=ch.length,per=M*M*(n===3?1:1),id=(f,k)=>f*per+k,par=new Int32Array(nf*per),own=[],loc=[];for(let i=0;i<par.length;i++)par[i]=i;const fd=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i;};
  const at=(f,u,v)=>{const c=ch[f],o=c[0],a=c[1],b=c[n-1];return [o[0]+(a[0]-o[0])*u+(b[0]-o[0])*v,o[1]+(a[1]-o[1])*u+(b[1]-o[1])*v];};
  // triangle sub cells: up (i,j) i+j<M ; down (i,j) i+j<M-1
  const num=new Map(),pos=[];if(n===3){for(let j=0;j<M;j++)for(let i=0;i+j<M;i++){num.set('u'+i+','+j,pos.length);pos.push([(i+1/3)/M,(j+1/3)/M]);if(i+j<M-1){num.set('d'+i+','+j,pos.length);pos.push([(i+2/3)/M,(j+2/3)/M]);}}}else for(let j=0;j<M;j++)for(let i=0;i<M;i++){num.set('u'+i+','+j,pos.length);pos.push([(i+.5)/M,(j+.5)/M]);}
  const J1=.0137,J2=-.0219;
  for(let f=0;f<nf;f++)pos.forEach((q,k)=>{const p=at(f,q[0]+J1/M,q[1]+J2/M),o=ownerAt(p[0],p[1]);own[id(f,k)]=tileKey(o.s,o.t);loc[id(f,k)]=LOC(o,p);});
  const adj=[],touch=(x,y)=>{adj.push([x,y]);};
  const join=(x,y)=>{if(own[x]===own[y])par[fd(x)]=fd(y);else touch(x,y);};
  for(let f=0;f<nf;f++){if(n===3){for(const [k,v] of num)if(k[0]==='d'){const [i,j]=k.slice(1).split(',').map(Number);join(id(f,v),id(f,num.get('u'+i+','+j)));join(id(f,v),id(f,num.get('u'+(i+1)+','+j)));join(id(f,v),id(f,num.get('u'+i+','+(j+1))));}}
   else for(let j=0;j<M;j++)for(let i=0;i<M;i++){if(i+1<M)join(id(f,j*M+i),id(f,j*M+i+1));if(j+1<M)join(id(f,j*M+i),id(f,j*M+M+i));}}
  // across edges: the sub cell t along side e of a face, and just outside it
  const cell=(e,t)=>n===3?num.get(e===0?'u'+t+',0':e===1?'u'+(M-1-t)+','+t:'u0,'+(M-1-t)):e===0?t:e===1?t*M+M-1:e===2?(M-1)*M+M-1-t:(M-1-t)*M;
  const outside=(e,k)=>{const q=pos[k];return n===3?(e===0?[q[0]+1/3/M,q[1]-2/3/M]:e===1?[q[0]+1/3/M,q[1]+1/3/M]:[q[0]-2/3/M,q[1]+1/3/M]):[q[0]+(e===1?1/M:e===3?-1/M:0),q[1]+(e===2?1/M:e===0?-1/M:0)];};
  let bad=0,tot=0,pmax=0;
  for(const [f,e,g,ee] of links)for(let t=0;t<M;t++){const k=cell(e,t),x=id(f,k),y=id(g,cell(ee,M-1-t)),q=outside(e,k),p=at(f,q[0]+J1/M,q[1]+J2/M),o=ownerAt(p[0],p[1]),l=LOC(o,p);
    const A=ch[f][e],B=ch[f][(e+1)%n],Z=ch[f][(e+n-1)%n],u=[B[0]-A[0],B[1]-A[1]],w=[Z[0]-A[0],Z[1]-A[1]],D=u[0]*w[1]-u[1]*w[0],r=[p[0]-A[0],p[1]-A[1]],al=(r[0]*w[1]-r[1]*w[0])/D,be=(u[0]*r[1]-u[1]*r[0])/D;
    const Gb=ch[g][ee],Ga=ch[g][(ee+1)%n],Gc=ch[g][(ee+2)%n],w2=n===3?[Gc[0]-Gb[0],Gc[1]-Gb[1]]:[Gc[0]-Ga[0],Gc[1]-Ga[1]],pg=[Ga[0]+al*(Gb[0]-Ga[0])-be*w2[0],Ga[1]+al*(Gb[1]-Ga[1])-be*w2[1]],og=ownerAt(pg[0],pg[1]),L=LOC(og,pg);
    tot++;const d=l[0]!==L[0]?9:Math.hypot(l[1]-L[1],l[2]-L[2]);if(d>1e-6){bad++;pmax=Math.max(pmax,d);}
    if(tileKey(og.s,og.t)===own[y]){if(tileKey(o.s,o.t)===own[x])par[fd(x)]=fd(y);else touch(x,y);}}
  const comp_=new Map(),lab=new Int32Array(par.length),sp=[],area=[];for(let i=0;i<par.length;i++){const r=fd(i);if(!comp_.has(r)){comp_.set(r,comp_.size);sp.push(loc[i][0]);area.push(0);}lab[i]=comp_.get(r);area[lab[i]]++;}
  const nb=area.map(()=>new Set());let self=0;for(const [x,y] of adj){if(lab[x]===lab[y])self++;else{nb[lab[x]].add(lab[y]);nb[lab[y]].add(lab[x]);}}
  // colours per species, spread evenly; as few as will do
  const colourIt=K=>{const c=area.map(()=>-1),N=area.length;let steps=0;const go=()=>{if(++steps>2e5)return false;let b=-1,bs=-1;for(let i=0;i<N;i++)if(c[i]<0){const u=new Set();for(const j of nb[i])if(c[j]>=0&&sp[j]===sp[i])u.add(c[j]);const sc=u.size*100+nb[i].size;if(sc>bs){bs=sc;b=i;}}if(b<0)return true;const used=new Set();for(const j of nb[b])if(sp[j]===sp[b]&&c[j]>=0)used.add(c[j]);const cnt=Array(K).fill(0);c.forEach(v=>{if(v>=0)cnt[v]++;});for(const v of [...Array(K).keys()].sort((a,b)=>cnt[a]-cnt[b])){if(used.has(v))continue;c[b]=v;if(go())return true;c[b]=-1;}return false;};return go()?c:null;};
  let K=1,col=null;for(;K<=8&&!col;K++)col=colourIt(K);K--;
  if(col&&K<4&&S.count===1){const c4=colourIt(4);if(c4){col=c4;}}
  // same copy in a face that is two tiles on the solid (a face chart alone would colour them alike)
  const byKey=new Map();let clash=0;for(let f=0;f<nf;f++)for(let k=0;k<pos.length;k++){const i=id(f,k),kk=f+':'+own[i];if(!byKey.has(kk))byKey.set(kk,lab[i]);else if(byKey.get(kk)!==lab[i])clash++;}
  const big=area.filter(a=>a>0.12*nf*per/pl.tiles/(G.fixed?3:1)).length;return {big,small:area.length-big,share:big?area.reduce((t,a)=>t+(a>0.12*nf*per/pl.tiles?a:0),0)/par.length:0,tiles:area.length,expect:pl.tiles,areas:[Math.min(...area),Math.max(...area)],bad,tot,pmax,self,K,col,sp,byKey,ch,links,n,clash,lab,own};}
 // corners per face so the colour of a copy in a face is known, also just outside the samples
 function pictures(name,pl,pr,px){ // one canvas per face, drawn by the app's own render with the solid's colours
  const n=pr.n,out=[],old=window.__colour;
  for(let f=0;f<pr.ch.length;f++){const c=pr.ch[f],w=px+16,h=Math.ceil(px*(n===3?Math.sqrt(3)/2:1))+16,cvs=document.createElement('canvas');cvs.width=w;cvs.height=h;
   // corner0 -> (8,8), corner1 -> (8+px,8), last -> (8+px/2 or 0, 8+height)
   const a=[c[1][0]-c[0][0],c[1][1]-c[0][1]],b=[c[n-1][0]-c[0][0],c[n-1][1]-c[0][1]],D=a[0]*b[1]-a[1]*b[0],hx=n===3?px/2:0,hy=n===3?px*Math.sqrt(3)/2:px;
   const i=[b[1]/D,-b[0]/D,-a[1]/D,a[0]/D],M={a:px*i[0]+hx*i[2],c:px*i[1]+hx*i[3],b:hy*i[2],d:hy*i[3]};M.e=8-M.a*c[0][0]-M.c*c[0][1];M.f=8-M.b*c[0][0]-M.d*c[0][1];const B=basis(0);M.s=Math.sqrt(Math.abs((M.a*M.d-M.b*M.c)/(B.a*B.d-B.b*B.c)));
   window.__sc=(s,g)=>{const l=pr.byKey.get(f+':'+tileKey(s,g));if(l===undefined)return null;return S.count===1&&!G.fixed?MONO[pr.col[l]]||mix(MONO[pr.col[l]-4],0,.3):COLS[G.fixed?G.kinds[s].shape:s][pr.col[l]];};
   render(cvs.getContext('2d'),M,w,h,1,{lines:true,slot:'x'});window.__sc=null;out.push(cvs);}
  return out;}
 const rotm=(ax,ay)=>v=>{let [x,y,z]=v;[x,z]=[x*Math.cos(ay)+z*Math.sin(ay),-x*Math.sin(ay)+z*Math.cos(ay)];[y,z]=[y*Math.cos(ax)-z*Math.sin(ax),y*Math.sin(ax)+z*Math.cos(ax)];return [x,y,z];};
 function show(c,cx,cy,R,name,pl,pr,pics,px,ax,ay){const s=SO[name],V=s.V.map(rotm(ax,ay)),r=Math.hypot(...V[0]),n=pr.n,hy=n===3?px*Math.sqrt(3)/2:px;
  for(let f=0;f<s.F.length;f++){const q=s.F[f].map(i=>V[i]),p=q.map(v=>[cx+v[0]/r*R,cy-v[1]/r*R]);let N=cr(sub(q[1],q[0]),sub(q[2],q[0]));const L=Math.hypot(...N);N=N.map(x=>x/L);if(N[2]<=0.001)continue;
   const a=(p[1][0]-p[0][0])/px,b=(p[1][1]-p[0][1])/px,k=n-1,u=n===3?px/2:0,cc=(p[k][0]-p[0][0]-a*u)/hy,d=(p[k][1]-p[0][1]-b*u)/hy;
   c.save();c.beginPath();const m=p.reduce((t,z)=>[t[0]+z[0]/n,t[1]+z[1]/n],[0,0]);p.forEach((z,i)=>{const e=.5/Math.hypot(z[0]-m[0],z[1]-m[1]);c[i?'lineTo':'moveTo'](z[0]+(z[0]-m[0])*e,z[1]+(z[1]-m[1])*e);});c.closePath();c.clip();c.transform(a,b,cc,d,p[0][0]-a*8-cc*8,p[0][1]-b*8-d*8);c.imageSmoothingQuality='high';c.drawImage(pics[f],0,0);
   c.setTransform(1,0,0,1,0,0);const sh=Math.max(0,N[0]*-.45+N[1]*.55+N[2]*.7);c.fillStyle='rgba(15,15,35,'+(.34*(1-sh)).toFixed(3)+')';c.fill();c.fillRect(cx-R-5,cy-R-5,2*R+10,2*R+10);c.restore();}}
 // dodecahedron: one pentagon round each corner of the icosahedron, five equal wedges, each an evenly stretched copy of its place on the flat pattern
 function dodeca(c,cx,cy,R,pr,pics,px,ax,ay,mode){const s=SO.icosahedron,rt=rotm(ax,ay),V=s.V.map(v=>rt(v.map(x=>x/Math.hypot(...v)))),mid=s.F.map(F=>{const m=[0,1,2].map(i=>F.reduce((t,v)=>t+V[v][i],0));const l=Math.hypot(...m);return m.map(x=>x/l);});
  const apo=dot(mid[0],V[s.F[0][0]]),hy=px*Math.sqrt(3)/2,cor=[[8,8],[8+px,8],[8+px/2,8+hy]],cen=[8+px/2,8+hy/3];
  const tri=(img,S3,D3)=>{const [a,b,d]=S3,[A,B,D]=D3,u=[b[0]-a[0],b[1]-a[1]],w=[d[0]-a[0],d[1]-a[1]],q=u[0]*w[1]-u[1]*w[0],U=[B[0]-A[0],B[1]-A[1]],W=[D[0]-A[0],D[1]-A[1]],m=[(U[0]*w[1]-W[0]*u[1])/q,(U[1]*w[1]-W[1]*u[1])/q,(W[0]*u[0]-U[0]*w[0])/q,(W[1]*u[0]-U[1]*w[0])/q];
   c.save();c.beginPath();const g=[(A[0]+B[0]+D[0])/3,(A[1]+B[1]+D[1])/3];[A,B,D].forEach((z,i)=>{const e=.6/Math.hypot(z[0]-g[0],z[1]-g[1]);c[i?'lineTo':'moveTo'](z[0]+(z[0]-g[0])*e,z[1]+(z[1]-g[1])*e);});c.clip();c.transform(m[0],m[1],m[2],m[3],A[0]-m[0]*a[0]-m[2]*a[1],A[1]-m[1]*a[0]-m[3]*a[1]);c.imageSmoothingQuality='high';c.drawImage(img,0,0);c.restore();};
  const pj=v=>[cx+v[0]*R,cy-v[1]*R];
  s.V.forEach((_,v)=>{const N=V[v];if(N[2]<=.001)return;const ctr=N.map(x=>x*apo),poly=[];
   s.F.forEach((F,f)=>{const i=F.indexOf(v);if(i<0)return;const cA=cor[i];
    // two halves: corner of the pentagon = mid[f]; middle of its side towards the next corner of F and the one before
    for(const j of [(i+1)%3,(i+2)%3]){const g=s.F.findIndex((H,k)=>k!==f&&H.includes(v)&&H.includes(F[j])),e=mid[f].map((x,k)=>(x+mid[g][k])/2),em=[(cA[0]+cor[j][0])/2,(cA[1]+cor[j][1])/2];
     tri(pics[f],[cA,cen,em],[pj(ctr),pj(mid[f]),pj(e)]);}
    poly.push(mid[f]);});
   const x0=sub(poly[0],ctr),y0=cr(N,x0);poly.sort((a,b)=>Math.atan2(dot(sub(a,ctr),y0),dot(sub(a,ctr),x0))-Math.atan2(dot(sub(b,ctr),y0),dot(sub(b,ctr),x0)));
   const sh=Math.max(0,N[0]*-.45+N[1]*.55+N[2]*.7);c.beginPath();poly.map(pj).forEach((z,i)=>c[i?'lineTo':'moveTo'](...z));c.closePath();c.fillStyle='rgba(15,15,35,'+(.34*(1-sh)).toFixed(3)+')';c.fill();});}
 return {dodeca,SO,centres,plans,unfold,prove,pictures,show};})();
