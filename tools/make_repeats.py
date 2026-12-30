"""Make the small pictures of the Repeat library in src/js/28b-repeat-pictures.js.
Run from the repo root:  python tools/make_repeats.py   then  python build.py
The app's own maths draws each kind of repeat, as cut paper: one gently shaped tile, its copies, and a little sitting cat on each, so
turns and flips show. The colour says which way up a copy is: warm colours are only slid or turned, blue ones are flipped over.
Kaleidoscopes also show the wedges inside the tile. These and the starting pairs are drawings (SVG), sharp at any size; the
never-repeating tilings have too many shapes for that and are pictures (WebP). --sheet FILE saves them all on one picture."""
import json, pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "js" / "28b-repeat-pictures.js"
SIZE = 184  # the never-repeating ones, twice the size they show at

# The mark on every copy: a sitting cat (chosen by the owner, 2026-12-30), flat, in a box from -32 to 32. The app's show draws the same
# cat (SHOW_SIGN in src/js/43-show-how.js); a check holds the two strings equal.
SIGN = '<path fill="#2d3038" d="M-6 28 L-19 28 C-31 27-32 10-24 4 C-20 1-15 4-17 8 C-22 11-22 19-15 20 C-14 8-8-1 1-6 C-1-11 0-16 2-19 L2-31 L11-24 L17-24 L25-31 L26-17 C29-11 27-4 20-1 C23 8 22 18 21 22 L26 23 C29 24 29 28 25 28 Z"/><circle cx="19" cy="-13" r="3" fill="#fffaf0"/>'

# per kind of repeat: rot = turned so its mirrors stand straight, at = what the picture is centred on (else the middle of the
# tile), zoom = how many tiles across, mk = size of the cat
LOOK = {
    "rot": {"p3m1": 15, "p6m": 15, "p31m": 15, "fp31m": 15},
    "at": {"p6m": "corner", "p3m1": "corner", "p4m": "star", "qp4m": "star", "p31m": "corner", "fp31m": "corner", "p6": "six", "fp6": "six", "fp6m": "six", "p11m": "row", "p2mm": "row"},
    "zoom": {"p111": 4, "p1a1": 4, "p1m1": 4, "p112": 4, "p2mg": 4, "p11m": 4, "p2mm": 4, "p6m": 1.5, "p3m1": 2.5, "p4m": 1.98, "qp4m": 1.98, "p31m": 2.75, "fp31m": 2.75, "p6": 3, "fp6": 3, "fp6m": 3},
    "mk": {"p6m": 0.95, "p4m": 0.95, "qp4m": 0.95, "p31m": 0.9, "fp31m": 0.9},
    "exact": {"span": 1.5, "sign": 1.0, "spans": {"x31212": 2.0, "x33336": 1.6}},
    "tol": 1.2, "ms": 0.56, "gap": 2.6, "str": 0.45, "smooth": 14,
    "mark": '<g transform="scale(0.34) translate(0 1.5)">' + SIGN + '</g>',   # (about 20 units wide and tall, its middle on the middle)
}
# the cat is kept inside its tile or wedge: fit(Q,start,cap) gives [place, scale], the start place at the wanted scale where that fits,
# else the place of Q where the biggest cat fits. (.34 and 1.5: the same as LOOK["mark"].)
FIT = r"""
  const RING=[[2,-31],[25,-31],[29,-8],[28,26],[6,28],[-19,28],[-30,18],[-23,3],[-6,-4],[6,-10],[13,-27]].map(([x,y])=>[.34*x,.34*(y+1.5)]);
  const inP=(x,y,Q)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
  const room=(p,Q,cap)=>{const ok=k=>RING.every(r=>inP(p[0]+1.08*k*r[0],p[1]+1.08*k*r[1],Q));if(ok(cap))return cap;let lo=0,hi=cap;for(let i=0;i<9;i++){const m=(lo+hi)/2;if(ok(m))lo=m;else hi=m;}return lo;};
  const fit=(Q,start,cap)=>{let best=start,k=room(start,Q,cap);if(k>=cap*.97)return [start,k];
    const xs=Q.map(p=>p[0]),ys=Q.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0;
    for(let i=1;i<28;i++)for(let j=1;j<28;j++){const p=[x0+w*i/28,y0+h*j/28];if(!inP(p[0],p[1],Q))continue;const r=room(p,Q,cap);if(r>k*1.03){k=r;best=p;}}
    return [best,k];};
"""
REPEAT = r"""([sym,O])=>{
  const g=gridOf(sym),N=g.sizes[2];$('sym').value=sym;fresh(N,sym,1);setSlider('angle',GRID.angle||90);syncAngle();setSlider("smooth",0);cache=null;
  cache=null;
  const B=basis(0),det=B.a*B.d-B.b*B.c,rot=(O.rot[sym]||0)*Math.PI/180,cr=Math.cos(rot),sr=Math.sin(rot);
  const L=[B.a*cr-B.b*sr,B.a*sr+B.b*cr,B.c*cr-B.d*sr,B.c*sr+B.d*cr];           // lattice -> drawing (a b c d)
  const D=L[0]*L[3]-L[1]*L[2],to=p=>[L[0]*p[0]+L[2]*p[1],L[1]*p[0]+L[3]*p[1]],back=p=>[(L[3]*p[0]-L[2]*p[1])/D,(-L[1]*p[0]+L[0]*p[1])/D];
  // a lattice map as a map of the drawing
  const real=m=>{const o=to([m[4],m[5]]),c=v=>{const q=back(v);return to([m[0]*q[0]+m[2]*q[1],m[1]*q[0]+m[3]*q[1]]);},x=c([1,0]),y=c([0,1]);return [x[0],x[1],y[0],y[1],o[0],o[1]];};
  let P=shapes()[0][0].pts.map(to);
  const area=Q=>Math.abs(Q.reduce((a,p,i)=>{const q=Q[(i+1)%Q.length];return a+p[0]*q[1]-q[0]*p[1];},0)/2);
  const mid=Q=>{let a=0,x=0,y=0;Q.forEach((p,i)=>{const q=Q[(i+1)%Q.length],c=p[0]*q[1]-q[0]*p[1];a+=c;x+=(p[0]+q[0])*c;y+=(p[1]+q[1])*c;});return [x/3/a,y/3/a];};
  const thin=(Q,e)=>{const far=(i,j)=>{let b=0,k=-1;const A=Q[i],C=Q[j],l=Math.hypot(C[0]-A[0],C[1]-A[1])||1e-9;for(let n=i+1;n<j;n++){const d=Math.abs((C[0]-A[0])*(Q[n][1]-A[1])-(C[1]-A[1])*(Q[n][0]-A[0]))/l;if(d>b){b=d;k=n;}}return b>e?[...far(i,k),...far(k,j).slice(1)]:[A,C];};
    let m=0,M=0;Q.forEach((p,i)=>{const d=Math.hypot(p[0]-Q[0][0],p[1]-Q[0][1]);if(d>M){M=d;m=i;}});const R=[...Q,Q[0]];Q=R;return [...far(0,m),...far(m,R.length-1).slice(1)].slice(0,-1);};
  P=thin(P,O.tol);const inner=innerMaps().map(real),tileP=P,tm=mid(P);
  // inside a kaleidoscope tile: one wedge, cut out by its inner mirrors
  if(inner.length>1){const p0=[tm[0]+.013*N*Math.cos(.3)*3,tm[1]+.013*N*Math.sin(.3)*3];
    for(const s of innerSegs){const a=to(s[0]),b=to(s[s.length-1]),f=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]),w=Math.sign(f(p0)),Q=[];
      P.forEach((p,i)=>{const q=P[(i+1)%P.length],u=f(p)*w,v=f(q)*w;if(u>=-1e-6)Q.push(p);if(u*v<-1e-9){const t=u/(u-v);Q.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}});P=Q;}}
  // the mark, upright in the middle of the piece
  const mm=inner.length>1?(()=>{let best=0,bp=mid(P);const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);
      for(let i=0;i<40;i++)for(let j=0;j<40;j++){const p=[Math.min(...xs)+(Math.max(...xs)-Math.min(...xs))*i/39,Math.min(...ys)+(Math.max(...ys)-Math.min(...ys))*j/39];let d=1e9,ins=false;P.forEach((a,k)=>{const b=P[(k+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);d=Math.min(d,Math.abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/l);if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])ins=!ins;});if(ins&&d>best){best=d;bp=p;}}return bp;})():tm;
  const piece=Math.sqrt(area(P)),[mc,ms]=fit(P,mm,piece*(O.ms)*(O.mk[sym]||1)/20);
  const z=(O.zoom[sym]||3)*Math.sqrt(area(tileP))/100;
  // what the picture is centred on: the tile, the point most mirrors meet at, or the nearest point with sixth turns round it
  const near=l=>l.sort((a,b)=>Math.hypot(a[0]-tm[0],a[1]-tm[1])-Math.hypot(b[0]-tm[0],b[1]-tm[1]))[0];
  const spins=()=>{const o=[];for(let m=-3;m<=3;m++)for(let n=-3;n<=3;n++)for(const op of G.ops){const r=real(comp([1,0,0,1,m*G.W,n*G.H],op));if(r[0]*r[3]-r[1]*r[2]<0||Math.abs(r[0]-.5)>1e-6)continue;
    const p=1-r[0],q=-r[2],u=-r[1],v=1-r[3],k=p*v-q*u;o.push([(r[4]*v-q*r[5])/k,(p*r[5]-u*r[4])/k]);}return near(o);};
  const how=O.at[sym],at=how==='row'?to([N/2,(G.top+G.bot)/2]):how==='six'?spins():how==='star'?to(innerSegs[0][0]):how==='corner'?tileP.slice().sort((a,b)=>Math.hypot(b[0]-tm[0],b[1]-tm[1])-Math.hypot(a[0]-tm[0],a[1]-tm[1]))[0]:tm;
  const warm=['#e8973a','#f4c667','#dd7350','#f2ab8d','#cfa24a','#f9dfa6'],cool=['#3f86bd','#9cc9e4','#6d8fd1','#5fb3b0','#a9b6e8','#c9e6ee'];
  const n1=v=>+v.toFixed(1),path=Q=>'M'+Q.map(p=>n1(p[0])+' '+n1(p[1])).join('L')+'Z',turn=m=>{const f=m[0]*m[3]-m[1]*m[2]<0;return [f,((Math.round((f?Math.atan2(-m[1],-m[0]):Math.atan2(m[1],m[0]))*12/Math.PI)%24)+24)%24];};
  const mulR=(p,q)=>[p[0]*q[0]+p[2]*q[1],p[1]*q[0]+p[3]*q[1],p[0]*q[2]+p[2]*q[3],p[1]*q[2]+p[3]*q[3],p[0]*q[4]+p[2]*q[5]+p[4],p[1]*q[4]+p[3]*q[5]+p[5]];
  const R=z*75,U=[];const seen=new Set();
  // (a strip: its one row only, with empty space above and below)
  for(let m=-6;m<=6;m++)for(let n=G.strip?0:-6;n<=(G.strip?0:6);n++)for(const op of G.ops){const r=real(comp([1,0,0,1,m*G.W,n*G.H],op));for(const j of inner){const t=mulR(r,j),c=[t[0]*mm[0]+t[2]*mm[1]+t[4],t[1]*mm[0]+t[3]*mm[1]+t[5]];   // (which copies show goes by the middle, not by where the cat sits)
    if(Math.abs(c[0]-at[0])<R+piece*.6&&Math.abs(c[1]-at[1])<R+piece*.6)U.push([t,r]);}}
  const all=[...new Set(U.map(u=>turn(u[0]).join()))].map(k=>{const [f,a]=k.split(',');return [f==='true',+a];}).sort((a,b)=>a[1]-b[1]);
  const base=turn([1,0,0,1,0,0]);const col=t=>{const [f,a]=turn(t),l=all.filter(q=>q[0]===f);return (f?cool:warm)[l.findIndex(q=>q[1]===a)%6];};
  const tf=t=>'matrix('+t.map((v,i)=>i<4?+v.toFixed(3):n1(v)).join(' ')+')',gap=n1(z*(O.gap));
  let h=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[at[0]-z*50,at[1]-z*50,z*100,z*100].map(n1).join(' ')}"><defs><g id="t"><path d="${path(P)}" stroke="#fff" stroke-width="${inner.length>1?n1(gap*.45):gap}" stroke-linejoin="round"/><g transform="translate(${n1(mc[0])} ${n1(mc[1])}) scale(${+ms.toFixed(3)})">${O.mark}</g></g></defs>`;
  for(const [t] of U)h+=`<use href="#t" transform="${tf(t)}" fill="${col(t)}"/>`;
  if(inner.length>1){const sn=new Set();for(const [,r] of U){const k=tf(r);if(sn.has(k))continue;sn.add(k);h+=`<path d="${path(tileP)}" transform="${k}" fill="none" stroke="#fff" stroke-width="${gap}"/>`;}}
  return h+'</svg>';
}"""
# an exact-shapes kind (the fixed shapes of 02d): every copy near the middle of the repeat, each with its cat; the shapes are drawn as they are
EXACT = r"""([sym,O])=>{
  const N=FIXED.pOf(sym);$('sym').value=sym;fresh(N,sym,FIXED.countOf(sym));setSlider('angle',GRID.angle||90);syncAngle();setSlider("smooth",0);cache=null;
  const B=basis(0),to=p=>[B.a*p[0]+B.c*p[1],B.b*p[0]+B.d*p[1]],polys=G.polys;
  const n1=v=>+v.toFixed(1),path=Q=>'M'+Q.map(p=>n1(p[0])+' '+n1(p[1])).join('L')+'Z';
  const ar=Q=>Math.abs(Q.reduce((a,p,i)=>{const q=Q[(i+1)%Q.length];return a+p[0]*q[1]-q[0]*p[1];},0)/2);
  const c12=to(FIXED.ctr0||[0,0]),R=to([N,0]),side=Math.hypot(R[0],R[1])*((O.exact.spans&&O.exact.spans[sym])||O.exact.span||1.55);
  const pal={0:['#e8973a'],1:['#3f86bd','#9cc9e4'],2:['#f4c667','#cfa24a','#f9dfa6']},fam=['#e8973a','#3f86bd','#f4c667'];
  const shade=(k)=>sym==='x4612'?pal[k.shape][k.j%pal[k.shape].length]:[fam[k.shape],mix(fam[k.shape],0,.2),mix(fam[k.shape],255,.28),mix(fam[k.shape],0,.38),mix(fam[k.shape],255,.5),mix(fam[k.shape],0,.5),mix(fam[k.shape],255,.68),mix(fam[k.shape],0,.62)][k.c];
  const seen=new Map(),cs=FIXED.copiesIn(-N,-N,N,N,seen);let h='';
  const cat=(x,y,k)=>`<use href="#b" transform="translate(${n1(x)} ${n1(y)}) scale(${(k).toFixed(3)})"/>`;   // (drawn once and used, so a picture is smaller)
  for(const o of cs){
    const k=G.kinds[o.s],Q=polys[o.s].map(p=>to(ap(o.t,p[0],p[1])));
    let cx=0,cy=0;for(const q of Q){cx+=q[0];cy+=q[1];}cx/=Q.length;cy/=Q.length;
    h+=`<path d="${path(Q)}" fill="${shade(k)}" stroke="#fff" stroke-width="${n1(side*.032)}" stroke-linejoin="round"/>`+cat(...(([p,k])=>[p[0],p[1],k])(fit(Q,[cx,cy],Math.sqrt(ar(Q))*O.ms*(O.exact.sign||1)/20)));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[c12[0]-side/2,c12[1]-side/2,side,side].map(n1).join(' ')}">`+`<defs><g id="b">${O.mark}</g></defs>`+h+'</svg>';
}"""
TWO = r"""([sym,O])=>{
  // the kind's two-tile start: tile A in warm colours, tile B in cool ones; a mirrored copy is a lighter shade of its own tile's colour
  const g=gridOf(sym),N=g.sizes[2];$('sym').value=sym;fresh(N,sym,2);setSlider('angle',GRID.angle||90);syncAngle();setSlider("smooth",0);cache=null;
  const B=basis(0),rot=(O.rot[sym]||0)*Math.PI/180,cr=Math.cos(rot),sr=Math.sin(rot);
  const L=[B.a*cr-B.b*sr,B.a*sr+B.b*cr,B.c*cr-B.d*sr,B.c*sr+B.d*cr];
  const D=L[0]*L[3]-L[1]*L[2],to=p=>[L[0]*p[0]+L[2]*p[1],L[1]*p[0]+L[3]*p[1]],back=p=>[(L[3]*p[0]-L[2]*p[1])/D,(-L[1]*p[0]+L[0]*p[1])/D];
  const real=m=>{const o=to([m[4],m[5]]),c=v=>{const q=back(v);return to([m[0]*q[0]+m[2]*q[1],m[1]*q[0]+m[3]*q[1]]);},x=c([1,0]),y=c([0,1]);return [x[0],x[1],y[0],y[1],o[0],o[1]];};
  const sh=shapes();
  const area=Q=>Math.abs(Q.reduce((a,p,i)=>{const q=Q[(i+1)%Q.length];return a+p[0]*q[1]-q[0]*p[1];},0)/2);
  const mid=Q=>{let a=0,x=0,y=0;Q.forEach((p,i)=>{const q=Q[(i+1)%Q.length],c=p[0]*q[1]-q[0]*p[1];a+=c;x+=(p[0]+q[0])*c;y+=(p[1]+q[1])*c;});return [x/3/a,y/3/a];};
  const thin=(Q,e)=>{const far=(i,j)=>{let b=0,k=-1;const A=Q[i],C=Q[j],l=Math.hypot(C[0]-A[0],C[1]-A[1])||1e-9;for(let n=i+1;n<j;n++){const d=Math.abs((C[0]-A[0])*(Q[n][1]-A[1])-(C[1]-A[1])*(Q[n][0]-A[0]))/l;if(d>b){b=d;k=n;}}return b>e?[...far(i,k),...far(k,j).slice(1)]:[A,C];};
    let m=0,M=0;Q.forEach((p,i)=>{const d=Math.hypot(p[0]-Q[0][0],p[1]-Q[0][1]);if(d>M){M=d;m=i;}});const R=[...Q,Q[0]];Q=R;return [...far(0,m),...far(m,R.length-1).slice(1)].slice(0,-1);};
  const PS=sh.map(l=>thin(l[0].pts.map(to),O.tol)),MS=PS.map(mid),AR=PS.map(area),tileP=PS[0].concat(PS[1]);
  const tm=[(MS[0][0]*AR[0]+MS[1][0]*AR[1])/(AR[0]+AR[1]),(MS[0][1]*AR[0]+MS[1][1]*AR[1])/(AR[0]+AR[1])];
  const piece=Math.sqrt(AR[0]+AR[1])*.7,cats=PS.map((Q,i)=>fit(Q,MS[i],piece*(O.ms)*(O.mk[sym]||1)/20)),z=(O.zoom[sym]||3)*Math.sqrt(AR[0]+AR[1])/100;
  const near=l=>l.sort((a,b)=>Math.hypot(a[0]-tm[0],a[1]-tm[1])-Math.hypot(b[0]-tm[0],b[1]-tm[1]))[0];
  const spins=()=>{const o=[];for(let m=-3;m<=3;m++)for(let n=-3;n<=3;n++)for(const op of G.ops){const r=real(comp([1,0,0,1,m*G.W,n*G.H],op));if(r[0]*r[3]-r[1]*r[2]<0||Math.abs(r[0]-.5)>1e-6)continue;
    const p=1-r[0],q=-r[2],u=-r[1],v=1-r[3],k=p*v-q*u;o.push([(r[4]*v-q*r[5])/k,(p*r[5]-u*r[4])/k]);}return near(o);};
  const how=O.at[sym],at=how==='six'?spins():how==='corner'?tileP.slice().sort((a,b)=>Math.hypot(b[0]-tm[0],b[1]-tm[1])-Math.hypot(a[0]-tm[0],a[1]-tm[1]))[0]:tm;
  const pal=[[['#e8973a','#dd7350','#cfa24a','#c25d3e'],['#f4c667','#f2ab8d','#f9dfa6','#f2b56b']],[['#3f86bd','#5fb3b0','#6d8fd1','#4a9a9a'],['#9cc9e4','#c9e6ee','#a9b6e8','#b5dcd9']]];
  const n1=v=>+v.toFixed(1),path=Q=>'M'+Q.map(p=>n1(p[0])+' '+n1(p[1])).join('L')+'Z',turn=m=>{const f=m[0]*m[3]-m[1]*m[2]<0;return [f,((Math.round((f?Math.atan2(-m[1],-m[0]):Math.atan2(m[1],m[0]))*12/Math.PI)%24)+24)%24];};
  const R=z*75,U=[];
  for(let m=-6;m<=6;m++)for(let n=-6;n<=6;n++)for(const op of G.ops){const r=real(comp([1,0,0,1,m*G.W,n*G.H],op)),c=[r[0]*tm[0]+r[2]*tm[1]+r[4],r[1]*tm[0]+r[3]*tm[1]+r[5]];
    if(Math.abs(c[0]-at[0])<R+piece*.6&&Math.abs(c[1]-at[1])<R+piece*.6)U.push(r);}
  const all=[...new Set(U.map(u=>turn(u).join()))].map(k=>{const [f,a]=k.split(',');return [f==='true',+a];}).sort((a,b)=>a[1]-b[1]);
  const col=(t,s)=>{const [f,a]=turn(t),l=all.filter(q=>q[0]===f);return pal[s][f?1:0][l.findIndex(q=>q[1]===a)%4];};
  const tf=t=>t[0]===1&&!t[1]&&!t[2]&&t[3]===1?'translate('+n1(t[4])+' '+n1(t[5])+')':'matrix('+t.map((v,i)=>i<4?+v.toFixed(3):n1(v)).join(' ')+')',gap=n1(z*(O.gap));
  let h=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[at[0]-z*50,at[1]-z*50,z*100,z*100].map(n1).join(' ')}"><defs>`+PS.map((P,i)=>`<g id="t${i}"><path d="${path(P)}" stroke="#fff" stroke-width="${gap}" stroke-linejoin="round"/><g transform="translate(${n1(cats[i][0][0])} ${n1(cats[i][0][1])}) scale(${+cats[i][1].toFixed(3)})">${O.mark}</g></g>`).join('')+'</defs>';
  for(const s of [0,1]){const by={};for(const t of U)(by[col(t,s)]=by[col(t,s)]||[]).push(t);   // one group for each colour
    for(const c in by)h+=`<g fill="${c}">`+by[c].map(t=>`<use href="#t${s}" transform="${tf(t)}"/>`).join('')+'</g>';}
  return h+'</svg>';
}"""
PAIR = r"""name=>{
  const F=famOf(name),sym=F.sym||'p1',N=F.sym?TRIANGLE.sizes[2]:64;$('sym').value=sym;fresh(N,sym,2);setSlider('angle',F.sym?60:90);setSlider('smooth',0);syncAngle();$('family').value=name;pickFamily();cache=null;
  const B=basis(0),to=p=>[B.a*p[0]+B.c*p[1],B.b*p[0]+B.d*p[1]],sh=shapes(),n1=v=>+v.toFixed(1),W=to([G.W,0])[0];
  const thin=(Q,e)=>{const far=(i,j)=>{let b=0,k=-1;const A=Q[i],C=Q[j],l=Math.hypot(C[0]-A[0],C[1]-A[1])||1e-9;for(let n=i+1;n<j;n++){const d=Math.abs((C[0]-A[0])*(Q[n][1]-A[1])-(C[1]-A[1])*(Q[n][0]-A[0]))/l;if(d>b){b=d;k=n;}}return b>e?[...far(i,k),...far(k,j).slice(1)]:[A,C];};
    let m=0,M=0;Q.forEach((p,i)=>{const d=Math.hypot(p[0]-Q[0][0],p[1]-Q[0][1]);if(d>M){M=d;m=i;}});Q=[...Q,Q[0]];return [...far(0,m),...far(m,Q.length-1).slice(1)].slice(0,-1);};
  const d=sh.map(l=>l.map(q=>'M'+thin(q.pts.map(to),S.curve?.15:1.2).map(p=>n1(p[0])+' '+n1(p[1])).join('L')+'Z').join(''));
  const z=W*2.3/100,X=sh[0][0].pts.map(to),mx=(Math.min(...X.map(p=>p[0]))+Math.max(...X.map(p=>p[0])))/2,my=(Math.min(...X.map(p=>p[1]))+Math.max(...X.map(p=>p[1])))/2;
  let h=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${[mx-z*50,my-z*50,z*100,z*100].map(n1).join(' ')}"><defs><g id="t" stroke="#fff" stroke-width="${n1(z*2.4)}" stroke-linejoin="round">${d.map((q,i)=>`<path d="${q}" fill="${['#e8973a','#3f86bd'][i]}"/>`).join('')}</g></defs>`;
  if(G.ops.length===1)for(let m=-2;m<=2;m++)for(let n=-2;n<=2;n++){const o=to([m*G.W,n*G.H]);h+=`<use href="#t" x="${n1(o[0])}" y="${n1(o[1])}"/>`;}
  else{ // every turned copy too: a lattice map as a map of the drawing
    const D=B.a*B.d-B.b*B.c,back=p=>[(B.d*p[0]-B.c*p[1])/D,(-B.b*p[0]+B.a*p[1])/D],lin=(f,p)=>{const q=back(p);return to([f[0]*q[0]+f[2]*q[1],f[1]*q[0]+f[3]*q[1]]);};
    for(let m=-3;m<=3;m++)for(let n=-3;n<=3;n++)for(const op of G.ops){const f=comp([1,0,0,1,m*G.W,n*G.H],op),x=lin(f,[1,0]),y=lin(f,[0,1]),o=to([f[4],f[5]]);
      h+=`<use href="#t" transform="matrix(${[x[0],x[1],y[0],y[1]].map(v=>+v.toFixed(4)).join(' ')} ${n1(o[0])} ${n1(o[1])})"/>`;}}
  return h+'</svg>';
}"""
# the app's own colours for these, in the paper colours of the others
PAPER = {"#e9a23b": "#e8973a", "#f0be76": "#f2b56b", "#b67e2e": "#cf8433", "#7fb069": "#f4c667", "#a5c896": "#f9dfa6", "#638952": "#d9a94a",
         "#c86b85": "#dd7350", "#d997aa": "#f2ab8d", "#9c5368": "#c25d3e", "#4f8fc0": "#3f86bd", "#84b1d3": "#9cc9e4", "#3e7096": "#6d8fd1"}
APER = r"""async([kind,size,paper])=>{
  if(!aperOn())$('amode').click();$('atheme').value='Classic';$('atheme').onchange?.();$('akind').value=kind;$('akind').onchange();
  // straight sides, as for the other kinds (I10): only the picture, not the editor's own starting tile
  const sd={smooth:true,pts:[]};aper.open({design:{tiling:kind,...sd,angle:60,which:'one',pen:{one:sd,two:sd},kd:{one:sd,two:sd},ab:sd,strokes:[]},meta:{}});
  $('view').click();setSlider('azoom',24);$('azoom').dispatchEvent(new Event('input'));
  await new Promise(r=>setTimeout(r,250));
  const d=new DOMParser().parseFromString(String(aper.exports.patternSvg()),'image/svg+xml').documentElement,w=+d.getAttribute('width'),h=+d.getAttribute('height'),s=270;
  d.setAttribute('viewBox',[(w-s)/2,(h-s)/2,s,s].join(' '));d.setAttribute('width',size);d.setAttribute('height',size);
  for(const e of d.querySelectorAll('*')){const f=e.getAttribute('fill');if(paper[f])e.setAttribute('fill',paper[f]);
    if(e.getAttribute('stroke')==='#15161c'){e.setAttribute('stroke','#fff');e.setAttribute('stroke-width',+e.getAttribute('stroke-width')*5);e.setAttribute('stroke-linejoin','round');}}
  const im=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(new XMLSerializer().serializeToString(d));await im.decode();
  const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(im,0,0,size,size);return c.toDataURL('image/webp',0.75);}"""

REPEAT, EXACT, TWO = (js.replace("=>{", "=>{" + FIT, 1) for js in (REPEAT, EXACT, TWO))

with sync_playwright() as p:
    page = p.chromium.launch().new_page(viewport={"width": 1100, "height": 850})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((ROOT / "index.html").as_uri())
    page.wait_for_timeout(500)
    pics = {}
    only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None   # --only KEY[,KEY]: make just these and leave the other pictures byte for byte as they are
    want = lambda k: only is None or k in only
    fixed = set(page.evaluate("GRIDS.flatMap(g=>Object.keys(g.groups)).filter(s=>gridOf(s).groups[s](gridOf(s).sizes[0]).fixed)"))
    for sym in page.evaluate("GRIDS.flatMap(g=>Object.keys(g.groups))"):
        if want(sym):
            pics[sym] = page.evaluate(EXACT, [sym, LOOK]) if sym in fixed else page.evaluate(REPEAT, [sym, LOOK])
    for sym in page.evaluate("GRIDS.flatMap(g=>Object.keys(g.groups)).filter(s=>!gridOf(s).groups[s](gridOf(s).sizes[0]).plain&&!gridOf(s).groups[s](gridOf(s).sizes[0]).fixed&&!gridOf(s).groups[s](gridOf(s).sizes[0]).strip)"):
        if want("two:" + sym):
            pics["two:" + sym] = page.evaluate(TWO, [sym, LOOK])
    for name in page.evaluate("[...$('family').options].map(o=>o.value).filter(Boolean)"):
        if want("pair:" + name):
            pics["pair:" + name] = page.evaluate(PAIR, name)
    for kind in page.evaluate("[...$('akind').options].map(o=>o.value)"):
        if want("aper:" + kind):
            pics["aper:" + kind] = page.evaluate(APER, [kind, SIZE, PAPER])
    if errors:
        sys.exit(str(errors))
    if "--sheet" in sys.argv:
        import base64
        page = page.context.browser.new_page(device_scale_factor=2)
        src = lambda v: v if v[0] != "<" else "data:image/svg+xml;base64," + base64.b64encode(v.encode()).decode()
        page.set_content("<body style='font:12px sans-serif;display:flex;flex-wrap:wrap;gap:8px;width:1000px;background:#f1eee8'>" + "".join(
            f"<div>{k}<br><img width=82 height=82 style='border-radius:7px' src='{src(v)}'></div>" for k, v in pics.items()))
        page.wait_for_timeout(300)
        page.screenshot(path=sys.argv[sys.argv.index("--sheet") + 1], full_page=True)
if only:   # the others stay as they are in the file; the new ones go in at the end of their group (after the last kind of repeat), in the order the full run would give
    old = json.loads(OUT.read_text(encoding="utf-8").split("const REPEAT_PICS=", 1)[1].split(";\nfor(const k", 1)[0])
    merged = {}
    for k, v in old.items():
        merged[k] = pics.get(k, v)
    for k, v in pics.items():
        if k not in merged:
            merged[k] = v
    pics = merged
OUT.write_text("// ---------- pictures of the Repeat library (made by tools/make_repeats.py; do not edit by hand) ----------\n"
               "const REPEAT_PICS=" + json.dumps(pics, separators=(",", ":")).replace('","', '",\n"') + ";\n"
               "for(const k in REPEAT_PICS)if(REPEAT_PICS[k][0]==='<')REPEAT_PICS[k]='data:image/svg+xml,'+encodeURIComponent(REPEAT_PICS[k]);\n", encoding="utf-8")
print(f"{len(pics)} pictures, {OUT.stat().st_size / 1000:.0f} KB")
