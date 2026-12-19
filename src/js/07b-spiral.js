// ---------- Phase 18a: a rough Spiral view (branch spiral-view) ----------
// The design, S, Undo, saving and exports do not know about it. Only draw() (below, and 07) and the way from a screen point to the
// lattice (toGrid and screen, 05) do. The pattern is rolled up by the complex logarithm: a screen point q (centre = 0) goes to
// w = log q = (a, b) = (log |q|, arg q); the flat plane is then (a + ib) * k, with k chosen so that one turn round (b by 2 pi) is
// exactly V = m whole repeats along the first side and n along the second. Two centres: w = log((q + c) / (q - c)) with c = 0.47.
// Rings: n = 0. V must also be a repeat of the colours (spGood asks colour() itself), or a seam of clashing colours would show.
// Not saved with the design; off after a reload. Function declarations, as 05 and 07 call them before this file runs.
var spiral={on:false,kind:'one',m:6,n:2,wm:6,wn:2,cache:null,fixKey:null};
function spiralOn(){return !!(spiral&&spiral.on)&&!document.body.dataset.aper;}
const SP_TURN=Math.PI*2;
// --- which V are good: the colours must come back after V -----------------------------------------------------------------
// colour table for translations -12..23 whole repeats: one string per (m, n) holding the colour of every op of every tile
function spTable(){
  const c=spiral.cache,key=[G,S.count,MONO,COLS,nightOn()];
  if(c&&c.key.every((v,i)=>v===key[i]))return c;
  const ns=shapes().length,memo=new Map(),col=(i,j)=>{const id=i*64+j;let r=memo.get(id);
    if(r===undefined){const m=i-12,n=j-12,out=[];for(let s=0;s<ns;s++)for(const op of G.ops)out.push(colour(s,comp([1,0,0,1,m*G.W,n*G.H],op)));memo.set(id,r=out.join());}return r;};
  const ok=new Map(),good=(m,n)=>{const id=m*64+n;let r=ok.get(id);
    if(r===undefined){r=true;for(let i=0;i<12&&r;i++)for(let j=0;j<12;j++)if(col(i+12,j+12)!==col(i+12+m,j+12+n)){r=false;break;}ok.set(id,r);}return r;};
  let PW=12,PH=12;for(let i=1;i<=12;i++)if(good(i,0)){PW=i;break;}for(let i=1;i<=12;i++)if(good(0,i)){PH=i;break;}
  const lists={};
  for(const kind of ['one','two','rings']){const l=[];
    for(let m=1;m<=12;m++)for(let n=-12;n<=12;n++){if(kind==='rings'?n!==0:n===0)continue;if(good(m,n))l.push([m,n]);}
    lists[kind]=l;}
  return spiral.cache={key,good,PW,PH,lists};
}
// the good (m, n) of this kind nearest to the wished one
function spSnap(kind,wm,wn){
  const l=spTable().lists[kind];if(!l.length)return null;let best=l[0],bd=1e9;
  for(const [m,n] of l){const d=(m-wm)**2+(n-wn)**2;if(d<bd){bd=d;best=[m,n];}}
  return best;
}
const SP_WISH={one:[6,2],two:[6,2],rings:[6,0]};
// keep (m, n) good for the design now showing (it may have changed kind of repeat or colours since)
function spFix(){
  const t=spTable(),k=spiral.kind+':'+t.PW+','+t.PH+','+G.W+','+G.H;
  if(spiral.fixKey===k&&t.lists[spiral.kind].some(p=>p[0]===spiral.m&&p[1]===spiral.n))return;
  const b=spSnap(spiral.kind,spiral.wm,spiral.wn);if(b){spiral.m=b[0];spiral.n=b[1];}spiral.fixKey=k;
}
function spKind(kind){
  if(kind===spiral.kind)return;
  if(kind==='rings'){spiral.wm=spiral.m;spiral.wn=0;}else if(spiral.kind==='rings'){spiral.wm=spiral.m;spiral.wn=SP_WISH.one[1];}
  spiral.kind=kind;spiral.fixKey=null;spFix();
}
// one step of Arms (m) or Twist (n) through the good values only; dir is 1 or -1. Returns false when there is none that way
function spStep(which,dir){
  spFix();const l=spTable().lists[spiral.kind],i=which==='m'?0:1,j=1-i,cur=[spiral.m,spiral.n];
  const c=l.filter(p=>(p[i]-cur[i])*dir>0);if(!c.length)return false;
  c.sort((a,b)=>Math.abs(a[i]-cur[i])-Math.abs(b[i]-cur[i])||Math.abs(a[j]-cur[j])-Math.abs(b[j]-cur[j]));
  spiral.m=spiral.wm=c[0][0];spiral.n=spiral.wn=c[0][1];return true;
}
// --- the map ------------------------------------------------------------------------------------------------------------
// everything the map needs, from the view: the sliders, the pan and the choice of kind, m and n
function spPar(){
  spFix();
  const cw=cv.clientWidth,ch=cv.clientHeight,B=basis(0),u=spiral.m*G.W,v=spiral.n*G.H,V=[B.a*u+B.c*v,B.b*u+B.d*v];
  return {cw,ch,R:Math.min(cw,ch)/2,z:val('zoom')/32,mx:cw/2+panX,my:ch/2+panY,k:[V[1]/SP_TURN,-V[0]/SP_TURN],B,det:B.a*B.d-B.b*B.c,Vl:[u,v],
    rot:val('rot')*Math.PI/180,two:spiral.kind==='two',c:0.47,mid:S.N/2};
}
// screen point -> w = (a, b) and the derivative dw/dq (complex) of the logarithm there
function spW(P,px,py){
  const sc=P.R*P.z,qx=(px-P.mx)/sc,qy=(py-P.my)/sc;
  if(!P.two){const r2=Math.max(qx*qx+qy*qy,1e-30);return {a:0.5*Math.log(r2),b:Math.atan2(qy,qx)+P.rot,dr:qx/r2,di:-qy/r2,sc};}
  const nx=qx+P.c,dx=qx-P.c,n2=Math.max(nx*nx+qy*qy,1e-30),d2=Math.max(dx*dx+qy*qy,1e-30);
  return {a:0.5*Math.log(n2/d2),b:Math.atan2(qy*dx-nx*qy,nx*dx+qy*qy)+P.rot,dr:nx/n2-dx/d2,di:-qy/n2+qy/d2,sc};
}
// w -> lattice: flat = (a + ib) * k, then the inverse of basis(0) (cell edge = 1), plus the middle of the tile
function spLat(P,w){
  const k=P.k,fx=k[0]*w.a-k[1]*w.b,fy=k[1]*w.a+k[0]*w.b,B=P.B;
  return [(B.d*fx-B.c*fy)/P.det+P.mid,(-B.b*fx+B.a*fy)/P.det+P.mid];
}
// the lattice point under a screen point. While a drag is on, the whole number of V that lands nearest the last point it gave:
// the angle jumps by one V along a ray, and a stroke once round the centre has to stay one piece
function spiralToGrid(px,py){
  const P=spPar();let L=spLat(P,spW(P,px,py));
  if(drag&&drag.from&&drag.kind!=='pan'&&drag.kind!=='size'){
    const ref=drag.sp||drag.from,V=P.Vl,j=Math.round(((ref[0]-L[0])*V[0]+(ref[1]-L[1])*V[1])/(V[0]*V[0]+V[1]*V[1]));
    if(j)L=[L[0]+j*V[0],L[1]+j*V[1]];
    drag.sp=L;
  }
  return L;
}
// the screen point used for the tangent: the press (drag.spAt), else the pointer, else a point at 0.6 R
function spPoint(P){return (drag&&drag.spAt)||hover||[P.cw/2+P.R*0.6,P.ch/2];}
// The map keeps angles, so near any point it is a turn plus a change of size. This is the flat map (the same kind of object
// screen() gives) that matches the spiral to first order at that point: P(M, ...toGrid(p)) = p there. Then the brush ring, the push
// reach, brushPx, drag.M and holding to straighten all work as they do on the flat view.
function spiralScreen(){
  const P=spPar();let pt=spPoint(P),w=spW(P,pt[0],pt[1]);
  if(!(w.dr*w.dr+w.di*w.di<1e12)){pt=[P.cw/2+P.R*0.6,P.ch/2];w=spW(P,pt[0],pt[1]);}
  const L=spLat(P,w),Dx=[w.dr/w.sc,w.di/w.sc],k=P.k,B=P.B,
    fx=[k[0]*Dx[0]-k[1]*Dx[1],k[0]*Dx[1]+k[1]*Dx[0]],fy=[-fx[1],fx[0]],
    Lx=[(B.d*fx[0]-B.c*fx[1])/P.det,(-B.b*fx[0]+B.a*fx[1])/P.det],Ly=[(B.d*fy[0]-B.c*fy[1])/P.det,(-B.b*fy[0]+B.a*fy[1])/P.det],
    dt=Lx[0]*Ly[1]-Ly[0]*Lx[1],a=Ly[1]/dt,c=-Ly[0]/dt,b=-Lx[1]/dt,d=Lx[0]/dt;
  return {a,b,c,d,e:pt[0]-a*L[0]-c*L[1],f:pt[1]-b*L[0]-d*L[1],s:Math.sqrt(Math.abs((a*d-b*c)/P.det))};
}
// what the drawn spiral depends on, for the finished-scene copy (07): not the pointer, which only moves the tangent
function spiralKey(){const P=spPar();return ['sp',spiral.kind,spiral.m,spiral.n,P.cw,P.ch,P.mx,P.my,P.z,P.rot,P.B.a,P.B.b,P.B.c,P.B.d];}
