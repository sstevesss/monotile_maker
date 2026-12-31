// ---------- Phases 18a and 18b: the Spiral view (branch spiral-view) ----------
// The design, S, Undo, saving and exports do not know about it. Only draw() (below, and 07) and the way from a screen point to the
// lattice (toGrid and screen, 05) do. The pattern is rolled up by the complex logarithm: a screen point q (centre = 0) goes to
// w = log q = (a, b) = (log |q|, arg q); the flat plane is then (a + ib) * k, with k chosen so that one turn round (b by 2 pi) is
// exactly V = m whole repeats along the first side and n along the second. Two centres: w = log((q + c) / (q - c)) with c = 0.47.
// Rings: n = 0. V must also be a repeat of the colours (spGood asks colour() itself), or a seam of clashing colours would show.
// Not saved with the design; off after a reload. Function declarations, as 05 and 07 call them before this file runs.
var spiral={on:false,kind:'one',m:6,n:2,wm:6,wn:2,dsz:0,dst:1,dv:null,dj:null,dcfg:null,cache:null,fixKey:null,o:[Math.cos(0.225),Math.sin(0.225),0,0],shade:true,so:null,st2:null};
const SP_SOLIDS=['tetra','cube','octa','icosa','dodeca'];   // (07c; here because 07b reads what is remembered before 07c runs)
function spiralOn(){return !!(spiral&&spiral.on)&&!document.body.dataset.aper;}
const SP_TURN=Math.PI*2;
// --- which V are good: the colours must come back after V -----------------------------------------------------------------
// colour table for translations -12..23 whole repeats: one string per (m, n) holding the colour of every op of every tile
function spTable(){
  const c=spiral.cache,key=[G,S.count,MONO,COLS,nightOn()];
  if(c&&c.key.every((v,i)=>v===key[i]))return c;
  const ns=shapes().length,memo=new Map(),strip=!!G.strip,col=(i,j)=>{const id=i*64+j;let r=memo.get(id);
    if(r===undefined){const m=i-12,n=j-12,out=[];for(let s=0;s<ns;s++)for(const op of G.ops)out.push(colour(s,comp([1,0,0,1,m*G.W,n*G.H],op)));memo.set(id,r=out.join());}return r;};
  const ok=new Map(),good=(m,n)=>{const id=m*64+n;let r=ok.get(id);
    // (a strip has one row, row 0: only that one is looked at)
    if(r===undefined){r=true;for(let i=0;i<12&&r;i++)for(let j=0;j<(strip?1:12);j++)if(col(i+12,j+12)!==col(i+12+m,j+12+n)){r=false;break;}ok.set(id,r);}return r;};
  let PW=12,PH=strip?1:12;for(let i=1;i<=12;i++)if(good(i,0)){PW=i;break;}if(!strip)for(let i=1;i<=12;i++)if(good(0,i)){PH=i;break;}
  const lists={};
  for(const kind of ['one','two','rings','ball','disc']){const l=[];
    for(let m=1;m<=12;m++)for(let n=-12;n<=12;n++){if(kind==='rings'?n!==0:n===0)continue;if(good(m,n))l.push([m,n]);}
    lists[kind]=l;}
  if(strip){   // a strip has rings only, with 3 to 48 tiles round (m repeats hold m*W/N tiles)
    const w=G.W/G.N,l=[];for(let m=Math.ceil(SP_RT_MIN/w);m<=Math.floor(SP_RT_MAX/w);m++)if(good(m,0))l.push([m,0]);
    Object.assign(lists,{one:[],two:[],rings:l,ball:[],disc:[]});}
  return spiral.cache={key,good,PW,PH,lists};
}
// the good (m, n) of this kind nearest to the wished one
function spSnap(kind,wm,wn){
  const l=spTable().lists[kind];if(!l.length)return null;let best=l[0],bd=1e9;
  for(const [m,n] of l){const d=(m-wm)**2+(n-wn)**2;if(d<bd){bd=d;best=[m,n];}}
  return best;
}
const SP_WISH={one:[6,2],two:[6,2],rings:[6,0],ball:[6,2],disc:[6,2]};
// --- strips as rings (phase 18d step 3: reviews/18d-strips-step3-plan.md) ------------------------------------------------------------
// A strip has one view only: kind 'rings', m whole repeats round (negative in the map when the tops are inside: a turn, never a mirror image).
// spiral.rt is the number of tiles round that is wished (null: pick one), spiral.sIn tops inside, spiral.rimT the height, in tile units, that
// lies on the outer circle (null: work it out, spRimFit). The device's kind, Arms and Twist are put aside in spiral.dev and come back after.
const SP_RT_MIN=3,SP_RT_MAX=48,SP_RIM_AT=0.88;
function spStrip(){return !!(G&&G.strip);}
function spSwap(){
  if(spStrip()&&!spiral.dev){spiral.dev={kind:spiral.kind,m:spiral.m,n:spiral.n,wm:spiral.wm,wn:spiral.wn};spiral.kind='rings';spiral.n=spiral.wn=0;spiral.fixKey=null;spStripLoad(null);}
  else if(!spStrip()&&spiral.dev){Object.assign(spiral,spiral.dev);spiral.dev=null;spiral.fixKey=null;}
}
// what a design says about its ring (null or another kind: nothing, so tiles are picked)
function spStripLoad(r){const k=r&&r.kind==='rings';spiral.chosen=!!(k&&r.own);spiral.rt=k?r.m*G.W/G.N:null;spiral.sIn=k&&r.in?1:0;spiral.rimT=null;spiral.fixKey=null;}
// The number of tiles to begin with: about 12, more for a tall tile, so that the hole is at least a quarter of the outer circle
// (inner / outer = exp(-2 pi height / length), so the length has to be 4.53 heights)
function spAutoTiles(){
  const [lo,hi]=stripSpan(),B=basis(0),h=(hi-lo)*Math.hypot(B.c,B.d)/(G.N*Math.hypot(B.a,B.b));
  return Math.min(SP_RT_MAX,Math.max(12,Math.ceil(h*2*Math.PI/Math.log(4))));
}
// the highest and the lowest point of the row (lattice heights)
function spRowEnds(){
  let y0=Infinity,y1=-Infinity;
  for(const l of shapes()[0])for(const p of l.pts)for(const op of G.ops){const y=ap(op,p[0],p[1])[1];if(y<y0)y0=y;if(y>y1)y1=y;}
  return [y0,y1];
}
// Fit: put in place again; a tile grown so tall that the hole is under a quarter of the ring gets more tiles round, unless the number was chosen by hand
function spRingFit(){
  if(!spiral.chosen&&spAutoTiles()>spiral.rt)spiral.rt=null;
  spiral.rimT=null;spiralSync();
}
// New (34, 17): another design, so tiles are picked afresh and the tops are outside
function spRingFresh(){if(spiral.dev){spStripLoad(null);spiral.metaSym=undefined;}}
// put the row just inside the clear circle: its highest point (tops inside: its lowest) on the outer circle
function spRimFit(){
  const [y0,y1]=spRowEnds();
  spiral.rimT=(spiral.sIn?y1:y0)/G.N;spiral.rimSym=G.sym;
}
// Tops outside (0) or inside (1)
function spTops(v){if(!spStrip()||spiral.sIn===v)return;spiral.sIn=v;spRimFit();}
// keep (m, n) good for the design now showing (it may have changed kind of repeat or colours since)
function spFix(){
  spSwap();
  if(spStrip()){
    const t=spTable(),w=G.W/G.N;
    if(spiral.rt===null)spiral.rt=spAutoTiles();
    const k='strip:'+G.sym+','+t.PW+','+spiral.rt;
    if(spiral.fixKey===k&&t.lists.rings.some(p=>p[0]===spiral.m))return;
    const b=spSnap('rings',spiral.rt/w,0);spiral.m=spiral.wm=b?b[0]:t.PW;spiral.n=spiral.wn=0;spiral.fixKey=k;return;
  }
  if(spiral.kind==='solid'){   // (07c) a design that fits no solid: the ball, with a line in the bar saying why
    if(solidFix())return;
    spiral.kind='ball';spiral.o=SP_O0.slice();spiral.fixKey=null;solid.none=true;setTimeout(spiralSync,0);
  }
  const t=spTable(),k=spiral.kind+':'+t.PW+','+t.PH+','+G.W+','+G.H;
  if(spiral.fixKey===k&&t.lists[spiral.kind].some(p=>p[0]===spiral.m&&p[1]===spiral.n))return;
  const b=spSnap(spiral.kind,spiral.wm,spiral.wn);if(b){spiral.m=b[0];spiral.n=b[1];}spiral.fixKey=k;
}
function spKind(kind){
  if(kind==='solid'){   // (07c) nothing fits: the kind stays, and the bar says why
    if(!solidAny()){solid.none=true;return;}
    solid.none=false;if(spiral.kind==='solid')return;
    spiral.kind='solid';spiral.fixKey=null;solidFix();spiral.o=solidStart(spiral.so);if(spiral.on)solidEnter();return;
  }
  solid.none=false;
  if(kind===spiral.kind)return;
  if(spiral.kind==='solid')spiral.o=SP_O0.slice();
  if(kind==='rings'){spiral.wm=spiral.m;spiral.wn=0;}else if(spiral.kind==='rings'){spiral.wm=spiral.m;spiral.wn=SP_WISH.one[1];}
  spiral.kind=kind;spiral.fixKey=null;spFix();
}
// one step of Arms (m) or Twist (n) through the good values only; dir is 1 or -1. Returns false when there is none that way
function solidEnter(){
  if(textEdit)textDone(true);sel=null;corners=null;cSel=null;
  say('Draw and sculpt on it. Drag beside it to turn it.');
}
function spStep(which,dir){
  spFix();const l=spTable().lists[spiral.kind],i=which==='m'?0:1,j=1-i,cur=[spiral.m,spiral.n];
  const c=l.filter(p=>(p[i]-cur[i])*dir>0);if(!c.length)return false;
  c.sort((a,b)=>Math.abs(a[i]-cur[i])-Math.abs(b[i]-cur[i])||Math.abs(a[j]-cur[j])-Math.abs(b[j]-cur[j]));
  spiral.m=spiral.wm=c[0][0];spiral.n=spiral.wn=c[0][1];
  if(spStrip()){spiral.rt=spiral.m*G.W/G.N;spiral.chosen=true;spiral.rimT=null;}   // (more or fewer tiles round: the ring is put in place again)
  return true;
}
// --- the map ------------------------------------------------------------------------------------------------------------
// everything the map needs, from the view: the sliders, the pan and the choice of kind, m and n
// ov: a picture to be saved, {cw, ch, f}: its size in pixels and f, how much bigger than the screen's own units it is (the same view, filled out to its shape)
function spPar(ov){
  spFix();
  if(!ov&&spiral.on&&(spiral.kind==='disc'||spiral.kind==='solid'||spStrip())&&(!spFlat||spFlat.S!==tileMeta))spFitSync(true);   // (a design opened while the Disc, or a strip's ring, is on opens fitted too)
  const strip=spStrip(),cw=ov?ov.cw:cv.clientWidth,ch=ov?ov.ch:cv.clientHeight,pf=ov?ov.f:1,B=basis(0),u=spiral.m*G.W*(strip&&spiral.sIn?-1:1),v=spiral.n*G.H,V=[B.a*u+B.c*v,B.b*u+B.d*v];
  const ball=spiral.kind==='ball',disc=spiral.kind==='disc',sol=spiral.kind==='solid',fr0=ov?null:spFree(),fr=fr0&&(disc||sol||strip||fr0.phone)?fr0:null,R=fr&&(ball||disc||sol||strip)?Math.min(cw/2-((strip||sol)&&fr.phone&&cw<ch?sol?60:40:0),fr.h/2):Math.min(cw,ch)/2,z=val('zoom')/32,D=disc?spdCfg():null,
    k=[V[1]/SP_TURN,-V[0]/SP_TURN],det=B.a*B.d-B.b*B.c;
  // the height in the lattice where the angle's row lies at distance 1 (q units); a strip puts spiral.rimT on the circle at SP_RIM_AT
  let midY=S.N/2;
  if(strip){if(spiral.rimT===null||spiral.rimSym!==G.sym)spRimFit();const a=Math.log(SP_RIM_AT);midY=spiral.rimT*S.N-a*(-B.b*k[0]+B.a*k[1])/det;}
  const P={cw,ch,R,z,mx:cw/2+panX*pf,my:(fr?fr.cy:ch/2)+panY*pf,disc,D,dv:disc?spdView():null,phi:disc?D.phi0+val('rot')*Math.PI/180:0,k,B,det,Vl:[u,v],
    rot:val('rot')*Math.PI/180,two:spiral.kind==='two',c:0.47,mid:S.N/2,midY,strip,
    // the ball (18c): sc is the pixels of the ball's radius (R*0.92 so the whole ball shows at Fit), O its turn (3x3, rows), shade 1 or 0
    ball,sc:R*z*(ball?SP_BALL_FIT:disc?SPD_FIT:sol?SOLID_FIT:1),solid:sol,O:ball||sol?spMat():null,shade:spiral.shade===false?0:1};
  if(strip&&ov){P.saved=true;
    // A saved picture of a strip's ring: at 100% the whole ring (tiles grown past the outer circle too) fills the picture, whatever its
    // shape; zoom and pan are followed from there (pan in the same proportion as on screen).
    P.rho=Math.max(...spRowEnds().map(y=>{const q=spFromP(P,P.mid,y);return Math.hypot(q[0]-P.mx,q[1]-P.my)/P.sc;}));
    P.R=0.92*Math.min(cw,ch)/2/P.rho;P.sc=P.R*z;const f=P.R/spPar().R;P.mx=cw/2+panX*f;P.my=ch/2+panY*f;
  }
  return P;
}
// On a phone (narrow or low window) the bar covers the lower part: the middle of the picture, and the radius of a ball, are taken from the free space
// between the top bars and the Curved bar, so the whole ball shows at Fit. Measured when the window, the sheet, the kind or the bar's contents change.
var spFreeKey=null,spFreeVal=null;
function spFree(){
  const bar=$('spBar');if(!spiral.on||bar.hidden)return null;
  const phone=matchMedia('(max-width:700px),(max-height:500px)').matches;
  // (on a computer the top is a fixed 176 px: the top bars and the tallest options bar, so the disc does not move when the tool changes)
  // (a solid has its tool's settings bar above it: on a phone held sideways it starts below that bar)
  let under=0;if(phone&&spiral.kind==='solid')for(const id of ['sculptBar','paintBar']){const e=$(id),b=e.getBoundingClientRect();if(!e.hidden&&b.height&&b.top<innerHeight/2)under=Math.max(under,Math.round(b.bottom)+2);}
  const key=[innerWidth,innerHeight,document.body.style.getPropertyValue('--sheetH'),spiral.kind,phone,spStrip(),under].join();
  if(key!==spFreeKey){const r=bar.getBoundingClientRect(),top=phone?Math.max(62,under):176,bot=r.top-6;spFreeVal=bot-top>80&&r.height>0?{cy:(top+bot)/2,h:bot-top,phone}:null;spFreeKey=key;}
  return spFreeVal;
}
addEventListener('resize',()=>{spFreeKey=null;});
// --- the ball (phase 18c) -----------------------------------------------------------------------------------------------------
// The same flat pattern, rolled onto a sphere seen from the front. A screen point q (the ball's radius = 1) is the point (qx, qy, Z) with
// Z = sqrt(1 - q^2) towards us; the ball's turn O (3 x 3 from a unit quaternion, spiral.o) takes it to (x, y, z); then a = atanh(y)
// and b = atan2(z, x) (+ the Turn slider), and flat = (a + ib) * k exactly as for the spiral, so V, the good values and the atlas are the
// same. That map keeps angles on the ball; only looking at it from the side squashes it towards the rim. The windows (the tools' maths)
// are a true turn plus a size: the turn of the screen map there, the size of the ball's surface there (1 / sqrt(1 - y^2) of the middle).
const SP_BALL_FIT=0.92,SP_RIM=0.995,SP_O0=[Math.cos(0.225),Math.sin(0.225),0,0];   // (tilted about 0.45 so one pole shows)
function spMat(){   // rows of the 3 x 3 turn from the quaternion [w, x, y, z]
  let [w,x,y,z]=spiral.o;const n=Math.hypot(w,x,y,z)||1;w/=n;x/=n;y/=n;z/=n;
  return [1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y),2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x),2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)];
}
function spWBall(P,px,py){
  const sc=P.sc;let qx=(px-P.mx)/sc,qy=(py-P.my)/sc;const r=Math.hypot(qx,qy);
  if(r>SP_RIM){qx*=SP_RIM/r;qy*=SP_RIM/r;}   // (held just inside the rim)
  const Z=Math.sqrt(Math.max(1-qx*qx-qy*qy,1e-12)),O=P.O,
    x=O[0]*qx+O[1]*qy+O[2]*Z,y=O[3]*qx+O[4]*qy+O[5]*Z,z=O[6]*qx+O[7]*qy+O[8]*Z,yc=Math.max(-1+1e-13,Math.min(1-1e-13,y)),
    a=0.5*Math.log((1+yc)/(1-yc)),b=Math.atan2(z,x)+P.rot,w2=Math.max(1-yc*yc,1e-26),ex=-qx/Z,ey=-qy/Z,
    vx=[O[0]+O[2]*ex,O[3]+O[5]*ex,O[6]+O[8]*ex],vy=[O[1]+O[2]*ey,O[4]+O[5]*ey,O[7]+O[8]*ey],xz=Math.max(x*x+z*z,1e-26),
    ax=vx[1]/w2,ay=vy[1]/w2,bx=(x*vx[2]-z*vx[0])/xz,by=(x*vy[2]-z*vy[0])/xz;   // da, db for a step of one ball radius across and down
  // the window: the turn of this map (its nearest turn-plus-size), the size of the surface: cosh a
  let dr=(ax+by)/2,di=(bx-ay)/2;const m=Math.hypot(dr,di)||1,s=1/Math.sqrt(w2)/m;dr*=s;di*=s;
  const E=ax*ax+bx*bx,G=ay*ay+by*by,F=ax*ay+bx*by,big=Math.sqrt((E+G)/2+Math.sqrt((E-G)*(E-G)/4+F*F));
  return {a,b,dr,di,sc,big,ax,ay,bx,by};
}
// a, b (b without the Turn slider) to the screen: the far side has no place: [NaN, NaN] with .far (canvas calls with NaN draw nothing, and a
// distance to it is never under a hit radius, so far-side marks are neither drawn nor hit; lines are cut at the rim by spLine)
function spBallFrom(P,a,b){
  const ch=Math.cosh(a),y=Math.tanh(a),x=Math.cos(b)/ch,z=Math.sin(b)/ch,O=P.O,
    X=O[0]*x+O[3]*y+O[6]*z,Y=O[1]*x+O[4]*y+O[7]*z,Z=O[2]*x+O[5]*y+O[8]*z;
  if(Z>=0)return [P.mx+X*P.sc,P.my+Y*P.sc];
  const q=[NaN,NaN];q.far=true;return q;
}
// turning the ball with the pointer (arcball): the ball point taken hold of stays under the pointer
function spBallOutside(at){if(spiral.kind==='solid')return solidOutside(at);const P=spPar();
  return !!(P.ball||P.disc)&&Math.hypot(at[0]-P.mx,at[1]-P.my)>P.sc;}
function spBallVec(P,at){const qx=(at[0]-P.mx)/P.sc,qy=(at[1]-P.my)/P.sc,r2=qx*qx+qy*qy;
  if(r2<=1)return [qx,qy,Math.sqrt(1-r2)];const r=Math.sqrt(r2);return [qx/r,qy/r,0];}
// tw: the angle of the line between two fingers (the solids turn by it as well)
function spBallGrab(at,tw){if(spiral.kind==='disc')return spdGrab(at);if(spiral.kind==='solid')return solidGrab(at,tw);return {o0:spiral.o.slice(),s0:spBallVec(spPar(),at)};}
function spBallMove(g,at,tw){
  if(spiral.kind==='disc')return spdMove(g,at);
  if(spiral.kind==='solid')return solidMove(g,at,tw);
  const s1=spBallVec(spPar(),at),s0=g.s0,d=s1[0]*s0[0]+s1[1]*s0[1]+s1[2]*s0[2];
  let qd=[1+d,s1[1]*s0[2]-s1[2]*s0[1],s1[2]*s0[0]-s1[0]*s0[2],s1[0]*s0[1]-s1[1]*s0[0]];   // turns s1 onto s0
  if(d<-0.999999)qd=[0,0,1,0];
  const n=Math.hypot(...qd);qd=qd.map(v=>v/n);const [w,x,y,z]=g.o0,[w2,x2,y2,z2]=qd;
  const q=[w*w2-x*x2-y*y2-z*z2,w*x2+x*w2+y*z2-z*y2,w*y2-x*z2+y*w2+z*x2,w*z2+x*y2-y*x2+z*w2],m=Math.hypot(...q);
  spiral.o=q.map(v=>v/m);
}
// (the name is older than the disc: true for the kinds a press outside turns, or moves, the picture)
function spBallOn(){return spiralOn()&&(spiral.kind==='ball'||spiral.kind==='disc'||spiral.kind==='solid');}
function spBallReset(){spiral.o=spiral.kind==='solid'&&spiral.so?solidStart(spiral.so):SP_O0.slice();spdReset();}
// screen point -> w = (a, b) and the derivative dw/dq (complex) of the logarithm there
function spW(P,px,py){
  if(P.ball)return spWBall(P,px,py);
  const sc=P.R*P.z,qx=(px-P.mx)/sc,qy=(py-P.my)/sc;
  if(!P.two){const r2=Math.max(qx*qx+qy*qy,1e-30);return {a:0.5*Math.log(r2),b:Math.atan2(qy,qx)+P.rot,dr:qx/r2,di:-qy/r2,sc};}
  const nx=qx+P.c,dx=qx-P.c,n2=Math.max(nx*nx+qy*qy,1e-30),d2=Math.max(dx*dx+qy*qy,1e-30);
  return {a:0.5*Math.log(n2/d2),b:Math.atan2(qy*dx-nx*qy,nx*dx+qy*qy)+P.rot,dr:nx/n2-dx/d2,di:-qy/n2+qy/d2,sc};
}
// w -> lattice: flat = (a + ib) * k, then the inverse of basis(0) (cell edge = 1), plus the middle of the tile
function spLat(P,w){
  const k=P.k,fx=k[0]*w.a-k[1]*w.b,fy=k[1]*w.a+k[0]*w.b,B=P.B;
  return [(B.d*fx-B.c*fy)/P.det+P.mid,(-B.b*fx+B.a*fy)/P.det+P.midY];
}
// the lattice point under a screen point. While a drag is on, the whole number of V that lands nearest the last point it gave:
// the angle jumps by one V along a ray, and a stroke once round the centre has to stay one piece
function spiralToGrid(px,py){
  if(spiral.kind==='disc')return spdToGrid(px,py);   // (the disc is one continuous map: no whole-V shifts)
  if(spiral.kind==='solid')return solidToGrid(px,py);
  const P=spPar();let L=spLat(P,spW(P,px,py));
  if(drag&&drag.from&&drag.kind!=='pan'&&drag.kind!=='size'){
    const ref=drag.sp||drag.from,V=P.Vl,j=Math.round(((ref[0]-L[0])*V[0]+(ref[1]-L[1])*V[1])/(V[0]*V[0]+V[1]*V[1]));
    if(j)L=[L[0]+j*V[0],L[1]+j*V[1]];
    drag.sp=L;
  }
  return L;
}
// the copies of the tiles that can be seen: the lattice box round the screen points where a tile is still at least 12 px across (what is
// smaller is not worth a mark), made into copies by instancesBox (07). One box holds a whole turn of the spiral, so every copy is in it once or twice.
const SP_TILE_MIN=12;
function spTileEdge(){return Math.sqrt(G.K/S.count*GRID.cellArea);}   // a tile's edge in cell edges
function spInstances(){
  const P=spPar();
  if(P.solid)return [];
  if(P.disc){   // the disc: the copies round the place of the pointer (a few tiles each way), when a tile there is big enough to be worth a mark
    const at=spdRefTmp||hover||spdRef(P),o=spdEval(P,at[0],at[1]),te=spTileEdge();
    if(te*spdCell(P,at[0],at[1])<SP_TILE_MIN)return [];
    const pad=3*te+G.W,x=o[0],y=o[1];return instancesBox(x-pad,x+pad,y-pad,y+pad);}
  if(P.strip){const half=Math.abs(P.Vl[0])/2+G.W;return instancesBox(P.mid-half,P.mid+half,G.top,G.bot);}   // a strip's ring: its row, once round
  const kk=Math.hypot(P.k[0],P.k[1]),te=spTileEdge();let x0=1e18,x1=-1e18,y0=1e18,y1=-1e18;
  for(let i=0;i<=12;i++)for(let j=0;j<=8;j++){
    const w=spW(P,P.cw*i/12,P.ch*j/8),v=te/(kk*Math.hypot(w.dr,w.di)/w.sc);if(!(v>=SP_TILE_MIN)||!isFinite(v))continue;
    const L=spLat(P,w);if(L[0]<x0)x0=L[0];if(L[0]>x1)x1=L[0];if(L[1]<y0)y0=L[1];if(L[1]>y1)y1=L[1];}
  if(x1<x0)return [];
  const pad=G.W+G.H;return instancesBox(x0-pad,x1+pad,y0-pad,y1+pad);
}
// the size of a cell, in screen pixels, at a screen point (the ghost rings of the brush grow and shrink with it)
function spCellFn(){const P=spPar();if(P.solid){const s=solidScreen().s;return ()=>s;}if(P.disc)return (x,y)=>spdCell(P,x,y);const kk=Math.hypot(P.k[0],P.k[1]);return (x,y)=>{const w=spW(P,x,y);return 1/(kk*Math.hypot(w.dr,w.di)/w.sc);};}
// the place for putting things in the view: beside the centre, or the middle of the screen when the centre is panned well away
function spViewMid(){const P=spPar(),sc=P.sc,mid=[P.cw/2,P.ch/2];
  if(P.solid)return [P.mx,P.my];
  if(P.disc){const q=[P.mx+0.25*sc,P.my];P.dv.anchor=spdU(P,q);return q;}   // (new things are put beside the middle, and that is where the tools look for them)
  if(P.ball){   // the ball: its middle, or a little to the side when a pole is there
    const pole=y=>{const X=P.O[3]*y,Y=P.O[4]*y,Z=P.O[5]*y;return Z>0?[P.mx+X*sc,P.my+Y*sc]:null;};
    const ok=c=>[1,-1].every(y=>{const q=pole(y);return !q||Math.hypot(q[0]-c[0],q[1]-c[1])>0.25*sc;});
    for(const c of [[P.mx,P.my],[P.mx+0.4*sc,P.my],[P.mx-0.4*sc,P.my],[P.mx,P.my+0.4*sc]])if(ok(c))return c;
    return [P.mx,P.my];}
  if(P.strip){const q=spRowPoint(P,0);return [Math.min(P.cw-20,Math.max(20,q[0])),Math.min(P.ch-20,Math.max(20,q[1]))];}   // a strip's ring: on the row, at the top
  if(Math.min(...(P.two?[-P.c,P.c]:[0]).map(o=>Math.hypot(mid[0]-P.mx-o*sc,mid[1]-P.my)))>0.5*sc)return mid;
  // (two centres: above the middle, between the two, not beside one of them)
  return P.two?[Math.min(P.cw-20,Math.max(20,P.mx)),Math.min(P.ch-20,Math.max(20,P.my-0.6*sc))]:[Math.min(P.cw-20,Math.max(20,P.mx+0.6*sc)),Math.min(P.ch-20,Math.max(20,P.my))];}
// a screen point in the middle of a strip's ring (height 0 of the tile's middle), at angle th from the top, clockwise
function spRowPoint(P,th){const y=stripJump()?S.N:S.N/2,q=spFromP(P,P.mid,y),r=Math.hypot(q[0]-P.mx,q[1]-P.my);return [P.mx+r*Math.sin(th),P.my-r*Math.cos(th)];}
// the screen point used for the tangent: the press (drag.spAt), else the pointer, else a point at 0.6 R (a strip's ring: on its row)
function spPoint(P){const p=(drag&&drag.spAt)||hover||(P.disc?[P.mx+0.5*P.sc,P.my]:P.strip?spRowPoint(P,Math.PI/2):[P.cw/2+P.R*0.6,P.ch/2]);
  if(P.disc){const dx=p[0]-P.mx,dy=p[1]-P.my,r=Math.hypot(dx,dy),m=P.sc*SPD_HOLD;if(r>m)return [P.mx+dx*m/r,P.my+dy*m/r];}
  if(P.ball){const dx=p[0]-P.mx,dy=p[1]-P.my,r=Math.hypot(dx,dy),m=P.sc*SP_RIM;if(r>m)return [P.mx+dx*m/r,P.my+dy*m/r];}
  return p;}
// The map keeps angles, so near any point it is a turn plus a change of size. This is the flat map (the same kind of object
// screen() gives) that matches the spiral to first order at that point: P(M, ...toGrid(p)) = p there. Then the brush ring, the push
// reach, brushPx, drag.M and holding to straighten all work as they do on the flat view.
function spiralScreen(){
  if(spiral.kind==='disc')return spdScreen();
  if(spiral.kind==='solid')return solidScreen();
  const P=spPar();let pt=spPoint(P),w=spW(P,pt[0],pt[1]);
  if(!(w.dr*w.dr+w.di*w.di<1e12)){pt=[P.cw/2+P.R*0.6,P.ch/2];w=spW(P,pt[0],pt[1]);}
  return spTangent(P,pt,w,spLat(P,w));
}
// the tangent flat map at screen point pt (w = spW there), taking lattice point L to pt: L may be any whole V away from the point's own value
function spTangent(P,pt,w,L){
  const Dx=[w.dr/w.sc,w.di/w.sc],k=P.k;
  return spTangentF(P,pt,[k[0]*Dx[0]-k[1]*Dx[1],k[0]*Dx[1]+k[1]*Dx[0]],L);
}
// the same from fx, the (conformal part of the) change of the real flat plane for one pixel to the right
function spTangentF(P,pt,fx,L){
  const B=P.B,fy=[-fx[1],fx[0]],
    Lx=[(B.d*fx[0]-B.c*fx[1])/P.det,(-B.b*fx[0]+B.a*fx[1])/P.det],Ly=[(B.d*fy[0]-B.c*fy[1])/P.det,(-B.b*fy[0]+B.a*fy[1])/P.det],
    dt=Lx[0]*Ly[1]-Ly[0]*Lx[1],a=Ly[1]/dt,c=-Ly[0]/dt,b=-Lx[1]/dt,d=Lx[0]/dt;
  return {a,b,c,d,e:pt[0]-a*L[0]-c*L[1],f:pt[1]-b*L[0]-d*L[1],s:Math.sqrt(Math.abs((a*d-b*c)/P.det))};
}
// --- the way back, and windows (phase 18b) ------------------------------------------------------------------------------------
// The exact inverse of toGrid: a lattice point to its screen point. Every whole V shift of the point gives the same screen point (two centres too).
// The overlays of tools (Select, Curves, handles) draw and hit-test through it (PT, 05); the sums of a drag in hand are done in a flat WINDOW:
// the tangent map at the thing being worked on, fixed while it is in hand (spiralWin), so the flat code for turning, sizing and so on works.
// Nothing here assumes a spiral for the callers: the Circle Limit disc and the ball will give the same four doors (to lattice: spiralToGrid, from lattice:
// spiralFrom, tangent window: spiralWin, whole-period shift: spNear), and draw their own shader.
function spFromP(P,x,y){
  if(P.disc)return spdFrom(P,x,y);
  if(P.solid)return solidFrom(P,x,y);
  const k=P.k,B=P.B,mx=x-P.mid,my=y-P.midY,fx=B.a*mx+B.c*my,fy=B.b*mx+B.d*my,k2=k[0]*k[0]+k[1]*k[1];
  const a=(fx*k[0]+fy*k[1])/k2,b=(fy*k[0]-fx*k[1])/k2-P.rot,sc=P.sc;
  if(P.ball)return spBallFrom(P,a,b);
  const e=Math.exp(a),zx=e*Math.cos(b),zy=e*Math.sin(b);
  if(!P.two)return [P.mx+zx*sc,P.my+zy*sc];
  // (q + c) / (q - c) = Z  gives  q = c (Z + 1) / (Z - 1)
  const nx=zx+1,dx=zx-1,d2=Math.max(dx*dx+zy*zy,1e-300),qx=P.c*(nx*dx+zy*zy)/d2,qy=P.c*(zy*dx-nx*zy)/d2;
  return [P.mx+qx*sc,P.my+qy*sc];
}
function spiralFrom(x,y){return spFromP(spPar(),x,y);}
// whole-V shift of lattice point g that lies nearest lattice point ref (the same screen point, the copy near ref)
function spNear(g,ref){
  if(!spiralOn())return g;
  if(spiral.kind==='disc')return spdNear(g,ref);
  if(spiral.kind==='solid')return solidNear(g,ref);
  const P=spPar(),V=P.Vl,j=Math.round(((ref[0]-g[0])*V[0]+(ref[1]-g[1])*V[1])/(V[0]*V[0]+V[1]*V[1]));
  return j?[g[0]+j*V[0],g[1]+j*V[1]]:g;
}
// the flat window at lattice point c: the tangent map there, taking c to where c is drawn
function spiralWin(c){
  if(spiral.kind==='disc')return spdWin(c);
  if(spiral.kind==='solid')return solidScreen(null,c);
  const P=spPar(),pt=spFromP(P,c[0],c[1]);let w=spW(P,pt[0],pt[1]);
  if(!(w.dr*w.dr+w.di*w.di<1e12)||!isFinite(pt[0]+pt[1])){const q=[P.cw/2+P.R*0.6,P.ch/2];w=spW(P,q[0],q[1]);return spTangent(P,q,w,spLat(P,w));}
  return spTangent(P,pt,w,c);
}
// the screen points along the lattice segment a-b, bent: pieces are split until each is straight to within about half a pixel
function spLine(a,b,out){
  const P=spPar();if(P.disc)return spdLine(P,a,b,out);
  if(P.solid)return solidLine(P,a,b);
  const pa=spFromP(P,a[0],a[1]),pb=spFromP(P,b[0],b[1]);out=out||[pa];
  if(P.ball&&(pa.far||pb.far)){   // the ball: the part on the far side is left out, the line stops at the rim
    if(pa.far&&pb.far){out.push(pb);return out;}
    let lo=pa.far?b:a,hi=pa.far?a:b;   // lo near, hi far
    for(let i=0;i<40;i++){const m=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2];if(spFromP(P,m[0],m[1]).far)hi=m;else lo=m;}
    if(pa.far){out.push(spFromP(P,lo[0],lo[1]));return spLine(lo,b,out);}
    spLine(a,lo,out);out.push(pb);return out;}
  const rec=(a,pa,b,pb,d)=>{
    const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],pm=spFromP(P,m[0],m[1]),lx=pb[0]-pa[0],ly=pb[1]-pa[1],L=Math.hypot(lx,ly);
    const dev=L>1e-9?Math.abs((pm[0]-pa[0])*ly-(pm[1]-pa[1])*lx)/L:Math.hypot(pm[0]-pa[0],pm[1]-pa[1]);
    const mid=L>1e-9?((pm[0]-pa[0])*lx+(pm[1]-pa[1])*ly)/(L*L):0.5;
    if(d<2||d<9&&(dev>0.5||mid<0.2||mid>0.8)){rec(a,pa,m,pm,d+1);rec(m,pm,b,pb,d+1);}else out.push(pb);
  };
  if(!isFinite(pa[0]+pa[1]+pb[0]+pb[1]))return out;
  rec(a,pa,b,pb,0);return out;
}
// the screen points along a run of lattice points (already close together), bent: only pieces that are not straight on screen are split
function spPoly(pts){
  const P=spPar(),pf=q=>spFromP(P,q[0],q[1]),out=[],ps=pts.map(pf);if(!pts.length)return out;
  if(P.solid){for(let i=0;i<pts.length;i++)i?out.push(...solidLine(P,pts[i-1],pts[i]).slice(1)):out.push(ps[0]);return out;}
  out.push(ps[0]);
  const rec=(a,pa,b,pb,d)=>{
    if(d<7){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],pm=pf(m),lx=pb[0]-pa[0],ly=pb[1]-pa[1],L=Math.hypot(lx,ly);
      const dev=L>1e-9?Math.abs((pm[0]-pa[0])*ly-(pm[1]-pa[1])*lx)/L:Math.hypot(pm[0]-pa[0],pm[1]-pa[1]),mid=L>1e-9?((pm[0]-pa[0])*lx+(pm[1]-pa[1])*ly)/(L*L):0.5;
      if(dev>0.4||mid<0.25||mid>0.75){rec(a,pa,m,pm,d+1);rec(m,pm,b,pb,d+1);return;}}
    out.push(pb);};
  for(let i=1;i<pts.length;i++)if(isFinite(ps[i][0]+ps[i][1]+ps[i-1][0]+ps[i-1][1]))rec(pts[i-1],ps[i-1],pts[i],ps[i],0);else out.push(ps[i]);
  return out;
}
// a path through lattice points (flat list x,y,x,y or list of [x,y]) drawn into Path2D/ctx p, bent: moveTo the first unless cont
function spPath(p,pts,close,cont){
  let first=!cont;
  const add=q=>{if(!(isFinite(q[0])&&isFinite(q[1]))){first=true;return;}if(first){p.moveTo(q[0],q[1]);first=false;}else p.lineTo(q[0],q[1]);};
  const n=pts.length;
  const dsc=spiral.kind==='disc';let last=null;   // (the disc: each piece goes on from where the one before ended)
  for(let i=0;i<n;i++){const a=pts[i];if(i===0&&!cont){const q=spFromP(spPar(),a[0],a[1]);add(q);last=q;continue;}
    const prev=pts[i-1]||a,seg=spLine(prev,a,dsc&&last&&isFinite(last[0]+last[1])?[last]:undefined);for(let k=1;k<seg.length;k++)add(seg[k]);if(seg.length>1)last=seg[seg.length-1];}
  if(close&&n>1){const seg=spLine(pts[n-1],pts[0],dsc&&last&&isFinite(last[0]+last[1])?[last]:undefined);for(let k=1;k<seg.length;k++)add(seg[k]);if(spiral.kind!=='solid')p.closePath();}
}
// what the drawn spiral depends on, for the finished-scene copy (07): not the pointer, which only moves the tangent
function spiralKey(){const P=spPar();if(P.solid)return ['sp','solid',spiral.so,solidSize().n,P.sc,P.mx,P.my,P.cw,P.ch,P.shade,spBg(P),...P.O];return ['sp',spiral.kind,spiral.m,spiral.n,P.strip,P.strip?spBg(P):0,P.Vl[0],P.midY,P.sc,P.cw,P.ch,P.mx,P.my,P.z,P.rot,P.B.a,P.B.b,P.B.c,P.B.d,...(P.ball?[P.shade,...P.O]:[]),...(P.disc?[P.phi,spdFlow?NaN:0,P.D.ink,P.D.bk,P.D.J0[0],P.D.J0[1],...P.dv.A,...P.dv.Hm,...P.dv.Ht]:[])];}
// --- drawing -----------------------------------------------------------------------------------------------------------
// 1. One colour period (PW x PH whole repeats) is drawn flat by render() into an atlas canvas, in lattice coordinates (so its left
//    edge matches its right and its top its bottom). 2. WebGL2 gets it as a repeating, mipmapped texture, and a fragment shader does
//    the map above per pixel, with the gradients worked out from the formula (textureGrad: nothing is taken from neighbouring pixels,
//    which would break on the ray where the angle jumps). Near a centre the gradients are huge, so it fades to the average colour.
// 3. The result goes onto the normal canvas (draw, 07), where the pointer's rings and cursors are drawn on top.
var spGL=null,spAtlas=null,spFailed=false;
const SP_VS='#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.0,1.0);}';
const SP_FS=`#version 300 es
precision highp float;precision highp int;
uniform sampler2D uTex;uniform vec2 uView;uniform float uDpr,uSc,uRot,uTwo,uC;uniform vec2 uMid,uK,uMidL,uInvP,uOff;uniform vec4 uBi;uniform vec3 uBg;uniform float uBall,uShade;uniform mat3 uO;
uniform float uStrip,uDisc,uPhi,uCn,uCo[12];uniform vec4 uMb,uDg;uniform vec2 uHt,uJ0;uniform vec3 uCirc,uDP;uniform mat2 uHm,uCc;
out vec4 o;
${SPD_GLSL}
void main(){
  vec2 p=vec2(gl_FragCoord.x+uOff.x,uView.y-gl_FragCoord.y+uOff.y)/uDpr;
  vec2 q=(p-uMid)/uSc,dw;float a,b;
${SPD_MAIN}
  if(uBall>0.5){   // the ball (18c): the sphere seen from the front, turned by uO, then a = atanh(y), b = atan(z, x); the derivatives are the full 2 x 2
    float rr=length(q),sd=(1.0-rr)*uSc*uDpr;
    if(sd<-0.5){o=vec4(uBg,1.0);return;}
    vec2 qc=rr>0.999?q*(0.999/rr):q;float zc=sqrt(1.0-dot(qc,qc));
    vec3 v=uO*vec3(qc,zc),dvx=uO*vec3(1.0,0.0,-qc.x/zc),dvy=uO*vec3(0.0,1.0,-qc.y/zc);
    float yy=clamp(v.y,-0.9999999,0.9999999),w2=max(1.0-yy*yy,1e-12),xz=max(v.x*v.x+v.z*v.z,1e-12);
    a=0.5*log((1.0+yy)/(1.0-yy));b=atan(v.z,v.x)+uRot;
    vec2 wx=vec2(dvx.y/w2,(v.x*dvx.z-v.z*dvx.x)/xz)/(uSc*uDpr),wy=vec2(dvy.y/w2,(v.x*dvy.z-v.z*dvy.x)/xz)/(uSc*uDpr);
    vec2 f=vec2(uK.x*a-uK.y*b,uK.y*a+uK.x*b);
    vec2 t=(vec2(uBi.x*f.x+uBi.y*f.y,uBi.z*f.x+uBi.w*f.y)+uMidL)*uInvP;
    vec2 fx=vec2(uK.x*wx.x-uK.y*wx.y,uK.y*wx.x+uK.x*wx.y),fy=vec2(uK.x*wy.x-uK.y*wy.y,uK.y*wy.x+uK.x*wy.y);
    vec2 gx=vec2(uBi.x*fx.x+uBi.y*fx.y,uBi.z*fx.x+uBi.w*fx.y)*uInvP,gy=vec2(uBi.x*fy.x+uBi.y*fy.y,uBi.z*fy.x+uBi.w*fy.y)*uInvP;
    vec4 c=textureGrad(uTex,t,gx,gy);
    vec3 L=normalize(vec3(-0.45,-0.55,0.7));float d=clamp(dot(vec3(qc,zc),L)/0.8,0.0,1.0);
    vec3 col=mix(uBg,c.rgb,c.a)*mix(1.0,0.7+0.3*d,uShade);
    o=vec4(mix(uBg,col,clamp(sd+0.5,0.0,1.0)),1.0);return;
  }
  if(uTwo<0.5){float r2=max(dot(q,q),1e-30);a=0.5*log(r2);b=atan(q.y,q.x);dw=vec2(q.x,-q.y)/r2;}
  else{vec2 n=q+vec2(uC,0.0),d=q-vec2(uC,0.0);float n2=max(dot(n,n),1e-30),d2=max(dot(d,d),1e-30);
    a=0.5*log(n2/d2);b=atan(q.y*d.x-n.x*q.y,dot(n,d));dw=vec2(n.x/n2-d.x/d2,-q.y/n2+q.y/d2);}
  b+=uRot;
  vec2 f=vec2(uK.x*a-uK.y*b,uK.y*a+uK.x*b);
  vec2 t=(vec2(uBi.x*f.x+uBi.y*f.y,uBi.z*f.x+uBi.w*f.y)+uMidL)*uInvP;
  vec2 Dx=dw/(uSc*uDpr);
  vec2 fx=vec2(uK.x*Dx.x-uK.y*Dx.y,uK.x*Dx.y+uK.y*Dx.x),fy=vec2(-fx.y,fx.x);
  vec2 gx=vec2(uBi.x*fx.x+uBi.y*fx.y,uBi.z*fx.x+uBi.w*fx.y)*uInvP,gy=vec2(uBi.x*fy.x+uBi.y*fy.y,uBi.z*fy.x+uBi.w*fy.y)*uInvP;
  vec4 c=textureGrad(uTex,t,gx,gy);
  if(uStrip>0.5&&(t.y<0.0||t.y>=1.0))c.a=0.0;   // a strip's ring: one row only, plain background inside and outside it
  o=vec4(mix(uBg,c.rgb,c.a),1.0);
}`;
function spiralGL(){
  if(spGL)return spGL.gl.isContextLost()?null:spGL;
  if(spFailed)return null;
  try{
    const c=document.createElement('canvas'),gl=c.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
    if(!gl)throw 0;
    const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(x));return x;};
    const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,SP_VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,SP_FS));gl.linkProgram(pr);
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));
    const U={};for(const n of ['uTex','uView','uDpr','uSc','uRot','uTwo','uC','uMid','uK','uMidL','uInvP','uBi','uBg','uOff','uBall','uShade','uO','uStrip',...SPD_UNI])U[n]=gl.getUniformLocation(pr,n);
    const tex=gl.createTexture(),an=gl.getExtension('EXT_texture_filter_anisotropic');
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();spGL=null;spAtlas=null;if(spiralOn()){spiralOff();say('The graphics card let go of the Curved view, so the flat view is back.');}});
    // no graphics card (the browser's own software WebGL): the shader is drawn at half size and enlarged, or a frame takes 40 ms or more
    const di=gl.getExtension('WEBGL_debug_renderer_info'),rn=String(di?gl.getParameter(di.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER));
    spGL={c,gl,pr,U,tex,an,vao:gl.createVertexArray(),upKey:null,w:0,h:0,soft:/swiftshader|llvmpipe|software|microsoft basic/i.test(rn),renderer:rn};
    return spGL;
  }catch(err){spFailed=true;return null;}
}
// What one repeat of the atlas holds, in the lattice: [first height, how high]. A strip: its one row, cut down to where the tile is (a tall
// strip's window is mostly air, and the cells would get coarse), with air round it; in quarter tiles, so a drag seldom changes the size.
function spRowSpan(T){
  if(!spStrip())return [0,T.PH*G.H];
  const [lo,hi]=stripSpan(),q=Math.max(1,Math.round(G.N/4)),a=Math.floor(lo/q-1)*q,b=Math.ceil(hi/q+1)*q;
  return [a,b-a];
}
// the flat map that draws the atlas, Wpx x Hpx pixels to one repeat (G.W) by what spRowSpan gave; a strip's row 0 only
// (a hair under the whole number of pixels: render's repeat picture rounds up, and one pixel more would shift every repeat)
function spAtlasMap(Wpx,Hpx,T,row,cellpx){
  const d=(Hpx-1e-6)/(spStrip()?row[1]:G.H);return {a:(Wpx-1e-6)/G.W,b:0,c:0,d,e:0,f:spStrip()?-row[0]*d:0,s:cellpx};
}
// The background: a strip's ring has what its flat strip has, the page's own (night tiles darken the tiles only); a saved picture of it
// is on white. Other kinds: white, or black with night tiles.
function spBg(P){
  if(!P.strip)return nightOn()?'#0a0a0e':'#ffffff';
  const v=!P.saved&&getComputedStyle(document.body).backgroundColor.match(/\d+/g);
  return v?'#'+v.slice(0,3).map(n=>(+n).toString(16).padStart(2,'0')).join(''):'#ffffff';
}
// the atlas of a strip is see-through where there is no tile: the background goes under it, or the card would mix black into the edges
function spUnder(x,P){
  if(!spStrip())return;
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-over';x.fillStyle=spBg(P);x.fillRect(0,0,x.canvas.width,x.canvas.height);x.globalCompositeOperation='source-over';
}
// the pixels per cell edge (device pixels) the view needs where it is sharpest
function spNeed(P,dpr){
  const kk=Math.hypot(P.k[0],P.k[1]);let best=0;
  if(P.strip)return 1.15*Math.max(SP_RIM_AT,P.rho||0)*P.sc/kk*dpr;   // a strip's ring: sharpest at its outer circle
  // the ball: the same wherever it is turned to (or the atlas would be drawn again while turning): the surface at |y| = 0.9, as seen at the squash of 0.5
  if(P.ball)return P.sc/(kk*2.3)/0.5*dpr;
  if(P.disc)return spdNeed(P,dpr);
  for(let i=0;i<=10;i++)for(let j=0;j<=6;j++){
    if(P.ball){const dx=(P.cw*i/10-P.mx)/P.sc,dy=(P.ch*j/6-P.my)/P.sc;if(dx*dx+dy*dy>0.8)continue;}   // (the ball: not its rim, which is squashed to nothing)
    const w=spW(P,P.cw*i/10,P.ch*j/6),d=(w.big||Math.hypot(w.dr,w.di))/w.sc,v=1/(kk*d);if(v>best&&isFinite(v))best=v;}
  return best*dpr;
}
// everything the picture in the atlas depends on (not the view): the scene's own key, without where it is looked at
function spAtlasKey(){return sceneStateKey();}
// the atlas for this view: kept while its sharpness is within reach of what the view needs (panning, zooming a little and changing m, n
// or the kind never draw it again); drawn again when the scene behind it changed, or the view needs it much sharper
function spiralAtlas(P,dpr){
  const T=spdPer(P),B=P.B,l1=Math.hypot(B.a,B.b),l2=Math.hypot(B.c,B.d),LW=T.PW*G.W,row=spRowSpan(T),LH=row[1],ink=P.disc?P.D.ink:null,
    // (without a graphics card a drag draws a smaller atlas, 1024 a side: the 2048 one takes 20 ms just to hand over; a full one follows on release)
    lim=drag&&drag.kind!=='pan'&&(spGL&&spGL.soft||P.disc)?1024:P.disc&&spdFine(P)?4096:2048,   // (the disc: while a stroke or push changes the picture every frame the atlas is the small one too; the fine one follows on release)
    cap=Math.min(lim/(LW*l1),lim/(LH*l2)),need=Math.max(spNeed(P,dpr),1),key=spAtlasKey(),a=spAtlas;
  const lines=linesShown();
  let cellpx=a&&Math.min(a.cellpx,cap);
  if(!a||a.cellpx<Math.min(need,cap)*0.9||a.cellpx>need*3&&a.cellpx>4)cellpx=Math.min(cap,2**(Math.ceil(Math.log2(need)*2)/2));
  const same=a&&a.cellpx===cellpx&&a.G===G&&a.ink===ink&&a.lines===lines&&a.row[0]===row[0]&&a.row[1]===row[1]&&a.bg===spBg(P)&&a.key.length===key.length&&a.key.every((v,i)=>v===key[i]);
  if(same)return a;
  const Wpx=Math.max(1,Math.round(cellpx*l1*G.W)),Hpx=Math.max(1,Math.round(cellpx*l2*(spStrip()?LH:G.H))),w=T.PW*Wpx,h=T.PH*Hpx;
  const at=a||(spAtlas={cv:document.createElement('canvas')});
  if(at.cv.width!==w||at.cv.height!==h){at.cv.width=w;at.cv.height=h;}
  render(at.cv.getContext('2d'),spAtlasMap(Wpx,Hpx,T,row,cellpx),w,h,1,{lines,slot:'screen',...(ink?{tint:ink.tint}:{})});
  spUnder(at.cv.getContext('2d'),P);
  Object.assign(at,{cellpx,key,G,ink,lines,w,h,row,bg:spBg(P),ver:(at.ver||0)+1});
  return at;
}
// the atlas canvas handed to the graphics card as the repeating, mipmapped texture
function spUpload(g,cvs,key){
  const gl=g.gl;
  gl.bindTexture(gl.TEXTURE_2D,g.tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cvs);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(g.an)gl.texParameterf(gl.TEXTURE_2D,g.an.TEXTURE_MAX_ANISOTROPY_EXT,g.most||(g.most=Math.min(16,gl.getParameter(g.an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))));   // (asked once: an answer makes the page wait for the graphics card)
  g.upKey=key;g.upVer=key&&key.ver;
}
// the program and all its numbers for a view P, drawn w x h pixels (dpr of them to a unit of P), the piece of the picture that starts at ox, oy
function spSetUp(g,P,w,h,dpr,ox,oy,row){
  const {gl,U}=g,T=spdPer(P),B=P.B,id=1/P.det,bg=rgbOf(spBg(P)).map(v=>v/255);
  gl.viewport(0,0,w,h);gl.useProgram(g.pr);gl.bindVertexArray(g.vao);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,g.tex);
  gl.uniform1i(U.uTex,0);gl.uniform2f(U.uView,w,h);gl.uniform1f(U.uDpr,dpr);gl.uniform1f(U.uSc,P.sc);gl.uniform1f(U.uRot,P.rot);gl.uniform1f(U.uTwo,P.two?1:0);gl.uniform1f(U.uC,P.c);
  gl.uniform2f(U.uMid,P.mx,P.my);gl.uniform2f(U.uK,P.k[0],P.k[1]);gl.uniform2f(U.uMidL,P.mid,P.midY-row[0]);gl.uniform2f(U.uInvP,1/(T.PW*G.W),1/row[1]);gl.uniform1f(U.uStrip,P.strip?1:0);
  gl.uniform4f(U.uBi,B.d*id,-B.c*id,-B.b*id,B.a*id);gl.uniform3f(U.uBg,bg[0],bg[1],bg[2]);gl.uniform2f(U.uOff,ox,oy);
  gl.uniform1f(U.uBall,P.ball?1:0);gl.uniform1f(U.uShade,P.shade);gl.uniform1f(U.uDisc,0);
  if(P.disc)spdUniforms(g,P);
  if(P.ball){const O=P.O;gl.uniformMatrix3fv(U.uO,false,new Float32Array([O[0],O[3],O[6],O[1],O[4],O[7],O[2],O[5],O[8]]));}
}
// A picture of the Spiral view to save, W x H pixels: the view as it is on screen, filled out to this shape about the same middle (like
// printCanvas for the flat pattern). Its own atlas, as fine as the picture needs up to what the graphics card and memory allow (the
// screen's atlas is not touched); the picture is drawn in tiles of at most 2048 a side, each worked out from its place in the whole
// picture, so there are no seams whatever the size. null when the graphics card cannot. opts.lines: draw the grid lines (default: linesShown()); opts.tile: the side of a tile (the checks use others).
function spiralPicture(W,H,opts){
  opts=opts||{};spFix();if(spiral.kind==='solid')return solidPicture(W,H,opts);const g=spiralGL();if(!g)return null;
  const gl=g.gl,f=Math.min(W,H)/Math.min(cv.clientWidth||W,cv.clientHeight||H),P=spPar({cw:W,ch:H,f}),T=spdPer(P),B=P.B;
  const side=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),8192),l1=Math.hypot(B.a,B.b),l2=Math.hypot(B.c,B.d),LW=T.PW*G.W,row=spRowSpan(T),LH=row[1],
    cap=Math.min(side/(LW*l1),side/(LH*l2)),need=Math.max(spNeed(P,1),1),cellpx=Math.max(1,Math.min(cap,Math.ceil(need*1.25)));
  const Wpx=Math.max(1,Math.round(cellpx*l1*G.W)),Hpx=Math.max(1,Math.round(cellpx*l2*(spStrip()?LH:G.H))),aw=T.PW*Wpx,ah=T.PH*Hpx;
  const at=document.createElement('canvas'),lines=opts.lines!==undefined?opts.lines:linesShown();at.width=aw;at.height=ah;
  const M=spAtlasMap(Wpx,Hpx,T,row,cellpx);
  freshCache=new Map();freshPx=0;
  try{render(at.getContext('2d'),M,aw,ah,1,{lines,blank:false,morph:false,fresh:true,...(P.disc&&P.D.ink?{tint:P.D.ink.tint}:{})});}
  finally{for(const t of freshCache.values())letGoCv(t);freshCache=null;freshPx=0;letGoCv(freshCv);letGoCv(strokePlane);}
  spUnder(at.getContext('2d'),P);
  const out=document.createElement('canvas');out.width=W;out.height=H;const o=out.getContext('2d'),TS=opts.tile||2048;
  spUpload(g,at,null);
  for(let oy=0;oy<H;oy+=TS)for(let ox=0;ox<W;ox+=TS){
    const tw=Math.min(TS,W-ox),th=Math.min(TS,H-oy);
    if(g.c.width!==tw||g.c.height!==th){g.c.width=tw;g.c.height=th;}
    spSetUp(g,P,tw,th,1,ox,oy,row);gl.drawArrays(gl.TRIANGLES,0,3);o.drawImage(g.c,ox,oy);
  }
  letGoCv(at);g.upKey=null;g.upVer=0;   // the screen's atlas is handed over again at the next frame
  return out;
}
function spiralScene(W,H,dpr){
  spFix();
  if(spiral.kind==='solid')return solidScene(W,H,dpr);
  if(solid.none&&solidAny())setTimeout(solidBack,0);   // (07c)
  const g=spiralGL();
  if(!g){spiralOff();say(spFailed?'The Curved view needs WebGL 2, and this browser or computer does not have it, so the flat view is back.':'The graphics card let go of the Curved view, so the flat view is back.');return false;}
  const {gl,U}=g,P=spPar(),at=spiralAtlas(P,dpr),flow=spdFlowAt(P),sc=g.soft?0.5:1,w=Math.max(1,Math.round(cv.width*sc)),h=Math.max(1,Math.round(cv.height*sc));
  if(g.c.width!==w||g.c.height!==h){g.c.width=w;g.c.height=h;}
  if(g.upKey!==at||g.upVer!==at.ver)spUpload(g,at.cv,at);
  spSetUp(g,flow?{...P,sc:P.sc*flow}:P,w,h,w/W,0,0,at.row);
  gl.drawArrays(gl.TRIANGLES,0,3);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='copy';ctx.imageSmoothingEnabled=true;if(flow){   // (07a: from one number of tiles to the next)
    ctx.drawImage(spdFlow.cv,0,0);ctx.globalCompositeOperation='source-over';ctx.save();
    ctx.beginPath();ctx.arc(P.mx*dpr,P.my*dpr,P.sc*flow*dpr,0,7);ctx.clip();
    ctx.drawImage(g.c,0,0,cv.width,cv.height);ctx.restore();return true;}
  ctx.drawImage(g.c,0,0,cv.width,cv.height);ctx.globalCompositeOperation='source-over';
  return true;
}
// a message stands above the Curved bar while that shows (on an upright phone messages are at the top anyway)
function spSayPlace(){
  const st=$('status'),bar=$('spBar'),rep=$('repPop');st.style.bottom=st.style.left=st.style.maxWidth='';
  // the open Repeat list would cover the note: beside it, in the room to its left (on a phone the note is at the top)
  if(!rep.hidden&&!matchMedia('(max-width:700px)').matches){const l=rep.getBoundingClientRect().left;if(l>220){st.style.left=l/2+'px';st.style.maxWidth=l-24+'px';}}
  if(bar.hidden||document.body.dataset.aper||matchMedia('(max-width:700px)').matches)return;
  const r=bar.getBoundingClientRect();if(r.height)st.style.bottom=Math.round(innerHeight-r.top+8)+'px';
}
addEventListener('resize',spSayPlace);
function spiralOff(){spiral.on=false;if(typeof spiralSync==='function')spiralSync();redraw();}
// --- turning it on and off, and the small bar ------------------------------------------------------------------------------
// Works: every drawing tool, Select, Curves and gradient handles, photos, the matching-edge and mirror marks, the brush's ghosts, Corners, Undo,
// and saving the pattern picture as a spiral (spiralPicture). Left out: the A/B letters and the lasso fit. Follow the thread, One tile view and
// Metamorphosis turn it off (and it turns them off); the never-repeating tab has no button for it.
const SP_FLAT_NEEDED='Follow the thread needs the flat view, so it is back.';
function spiralSet(on){
  if(!on){if(spiral.on){spiral.on=false;spiralSync();redraw();}return;}
  if(aperOn()||spiral.on)return;
  if(!spiralGL()){say(spFailed?'The Curved view needs WebGL 2, and this browser or computer does not have it.':'The graphics card is not ready for the Curved view. Try again in a moment.');return;}
  if(paintTool==='thread'){setPaintTool('pencil');if(tool==='paint')setTool('push');}
  if(lassoOn){lassoOn=false;lasso=null;$('lasso').setAttribute('aria-pressed',false);}
  if($('morph').checked){$('morph').checked=false;}
  single=false;sel=null;threadOff();panX=panY=0;spiral.on=true;
  // (the design's own memory if it was written for this kind of strip; else what was last there: the number of tiles is kept across kinds)
  spSwap();if(spStrip()){if(spiral.metaSym===G.sym&&tileMeta.spiral)spStripLoad(tileMeta.spiral);else spiral.rimT=null;}   // (a strip's ring as this design left it, else picked, and put in place)
  spFix();if(spiral.kind==='solid')solidEnter();spiralSync();redraw();
}
// a tool the view cannot do: say so and go back to the flat view (the tool is still chosen)
function spiralNeedsFlat(){if(!spiralOn())return;spiral.on=false;spiralSync();say(SP_FLAT_NEEDED);}
// the Disc and the Ball open fitted (whole between the bars, zoom 100%); the flat zoom and pan come back when you leave them
var spFlat=null;
function spFitSync(on){
  const fit=on&&(spiral.kind==='disc'||spiral.kind==='solid'||spStrip());
  if(fit&&spFlat&&spFlat.S!==tileMeta)spFlat=null;   // (another design was opened while the Disc was on: its own flat zoom is kept and it opens fitted too)
  if(fit&&!spFlat){spFlat={z:val('zoom'),x:panX,y:panY,S:tileMeta};panX=panY=0;setSlider('zoom',32);}
  else if(!fit&&spFlat){const f=spFlat;spFlat=null;panX=f.x;panY=f.y;setSlider('zoom',f.z);}
}
function spiralSync(){
  const on=!!spiral.on;$('spBar').hidden=!on;document.body.toggleAttribute('data-solid',on&&spiral.kind==='solid');spFreeKey=null;spFitSync(on);
  if(typeof viewSync==='function')viewSync();
  if(!on){solid.none=false;if(cv.style.cursor==='grab'&&tool!=='pan'&&!spaceHeld)cv.style.cursor='crosshair';spSayPlace();spiralKeep();return;}
  spFix();spFitSync(true);
  if(spiral.kind==='solid'){   // (07c) shapes and Tiles instead of Arms and Twist
    for(const id of ['spTwist','spSize','spStyle','spTops'])$(id).hidden=true;
    for(const id of ['spKind','spInfo','spArms'])$(id).hidden=false;
    document.querySelectorAll('[data-spkind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.spkind==='solid'));
    solidBar();spSayPlace();spiralKeep();return;
  }
  $('spArms').title='';solidBar();
  const l=spTable().lists[spiral.kind],rings=spiral.kind==='rings',strip=spStrip();
  // a strip's ring: Tiles round, Tops and the way back; nothing else to choose
  $('explainBall').hidden=strip||spiral.kind!=='ball';
  for(const id of ['spKind','spInfo','spTops'])$(id).hidden=id==='spTops'?!strip:strip;
  $('spArmsL').textContent=strip?'Tiles round':'Arms';
  for(const [id,label,tip] of [['spMm','Fewer',TIPS.spMm],['spMp','More',TIPS.spMp]]){const t=strip?label+' tiles round the ring':tip;$(id).title=t;$(id).setAttribute('aria-label',strip?t:label+' arms');}
  document.querySelectorAll('[data-sptops]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sptops===spiral.sIn));
  document.querySelectorAll('[data-spkind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.spkind===spiral.kind));
  const disc=spiral.kind==='disc';
  $('spM').textContent=strip?spiral.m*G.W/G.N:spiral.m;$('spN').textContent=rings?'':spiral.n;$('spTwist').hidden=rings||disc;$('spArms').hidden=disc;$('spSize').hidden=!disc;$('spStyle').hidden=!disc;
  if(disc){const D=spdCfg();$('spS').textContent=D.idx+1;$('spSm').disabled=D.idx<=0;$('spSp').disabled=D.idx>=D.count-1;spiral.dsz=D.idx;
    spdMeetBar(D);}
  const can=(i,d)=>l.some(p=>(p[i]-[spiral.m,spiral.n][i])*d>0);
  $('spMm').disabled=!can(0,-1);$('spMp').disabled=!can(0,1);$('spNm').disabled=!can(1,-1);$('spNp').disabled=!can(1,1);
  spSayPlace();
  spiralKeep();
}
// --- remembered ---------------------------------------------------------------------------------------------------------------
// On this device: the last kind, Arms and Twist (localStorage monotile-spiral, {kind, m, n}), used when a page starts and the Spiral view is turned on.
// With a design: tileMeta.spiral {kind, m, n, on} (16), written to its files, autosave and My designs entry only once the Spiral view has been
// used on that design (the wrapper's meta, so no new file version: an older page ignores it); a design left in the Spiral view opens in it.
// Neither is in Undo, links do not carry it and the My designs picture stays flat.
const SP_STORE='monotile-spiral';
var spApplying=false;
const spQuat=q=>Array.isArray(q)&&q.length===4&&q.every(v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<=1.0001)&&Math.abs(Math.hypot(...q)-1)<0.01;
// strictly: null for anything that is not a good kind with whole m and n in range (a bad value is ignored, the design still opens)
function spiralRead(o,strip){
  if(!o||typeof o!=='object'||Array.isArray(o))return null;
  const k=o.kind,m=o.m,n=o.n;
  if(strip){   // a strip: rings only, up to SP_RT_MAX repeats round, and in:1 for tops inside
    if(k!=='rings'||n!==0||!Number.isInteger(m)||m<1||m>SP_RT_MAX)return null;
    return {kind:k,m,n,on:o.on===true,...(o.in===1?{in:1}:{}),...(o.own===1?{own:1}:{})};}
  if(k==='solid'){   // (07c) an unknown solid refuses the note; a bad turn or number of tiles is left out
    if(!SP_SOLIDS.includes(o.so)||!Number.isInteger(m)||!Number.isInteger(n)||m<1||m>12||n<-12||n>12)return null;
    const r={kind:k,m,n,on:o.on===true,so:o.so},q=o.o;
    if(spQuat(q))r.o=q.slice();
    if(Number.isInteger(o.ti)&&o.ti>=1&&o.ti<=240)r.ti=o.ti;
    return r;
  }
  if(!['one','two','rings','ball','disc'].includes(k)||!Number.isInteger(m)||!Number.isInteger(n)||m<1||m>12||n<-12||n>12)return null;
  if(k==='rings'?n!==0:n===0)return null;
  const r={kind:k,m,n,on:o.on===true},q=o.o;
  // the ball's turn: four numbers of a unit quaternion; anything else is left out (the usual tilt)
  if(k==='ball'&&spQuat(q))r.o=q.slice();
  // the disc: its size (a place in the list of sizes, 0 to 15), style (1: twice the flat number meets, 2: Even) and mt, any other number of corners round the middle (phase 21; an older page shows style 1); anything else is left out (the first size, style 1)
  if(k==='disc'){if(Number.isInteger(o.sz)&&o.sz>=0&&o.sz<=15)r.sz=o.sz;if(o.st===1||o.st===2)r.st=o.st;if(Number.isInteger(o.mt)&&o.mt>=5&&o.mt<=18)r.mt=o.mt;}
  return r;
}
function spiralApply(r){spSwap();if(spStrip()){spStripLoad(r);return;}if(r.kind==='ball')spiral.o=r.o?r.o.slice():SP_O0.slice();else if(r.kind==='solid'){spiral.so=r.so;spiral.st2=r.ti||null;spiral.o=r.o?r.o.slice():solidStart(r.so);}else if(spiral.kind==='solid')spiral.o=SP_O0.slice();if(r.kind==='disc'){spiral.dsz=r.sz||0;spiral.dst=r.mt||r.st||1;spdReset();}spiral.kind=r.kind;spiral.wm=spiral.m=r.m;spiral.wn=spiral.n=r.n;spiral.fixKey=null;}
try{const r=spiralRead(JSON.parse(localStorage.getItem(SP_STORE)));if(r)spiralApply(r);}catch(e){}
// the extra of one kind that is kept: the ball's turn, rounded to 4 places (a unit quaternion)
function spOwn(){return spStrip()?{...(spiral.sIn?{in:1}:{}),...(spiral.chosen?{own:1}:{})}:spiral.kind==='solid'?{o:spiral.o.map(v=>Math.round(v*1e4)/1e4),so:spiral.so,...(spiral.st2?{ti:spiral.st2}:{})}:spiral.kind==='ball'?{o:spiral.o.map(v=>Math.round(v*1e4)/1e4)}:spiral.kind==='disc'?{sz:spiral.dsz|0,st:spiral.dst===2?2:1,...(spiral.dst>2?{mt:spiral.dst}:{})}:{};}
// from spiralSync: what the view is now, kept for the device and for the design on screen
function spiralKeep(){
  if(spApplying||aperOn())return;
  spSwap();const on=!!spiral.on,strip=spStrip();
  if(strip){if(!on&&!(tileMeta.spiral&&tileMeta.spiral.kind==='rings'))return;if(spiral.rt===null)return;}
  if(on&&!strip){try{localStorage.setItem(SP_STORE,JSON.stringify({kind:spiral.kind,m:spiral.m,n:spiral.n,...spOwn()}));}catch(e){}}
  if(typeof tileMeta==='undefined'||!(on||tileMeta.spiral))return;   // a design that never used it carries nothing
  const now={kind:spiral.kind,m:spiral.m,n:spiral.n,on,...spOwn()};
  if(tileMeta.spiral&&JSON.stringify(tileMeta.spiral)===JSON.stringify(now))return;
  spiral.metaSym=G.sym;tileMeta.spiral=now;if(typeof autosave==='function')autosave();
}
// a design was opened (openProject): back in the Spiral view it was left in; any other design leaves the view as it is
function spiralOpen(r){
  if(aperOn())return;
  spiral.metaSym=G.sym;   // (whose ring the design's memory is: m repeats are not the same number of tiles in another kind of strip)
  if(!r){if(spStrip()){spSwap();spStripLoad(null);if(spiral.on){spFix();spiralSync();redraw();}}return;}   // (a strip opened with the ring on is put in place)
  solid.none=false;   // (07c: a design with a view of its own does not go back to Solid)
  spApplying=true;
  try{spiralApply(r);if(r.on){if(spiral.on){spFix();spiralSync();redraw();}else spiralSet(true);}}   // (a design left flat never turns the view off: Two tiles and My designs open designs while it is on)
  finally{spApplying=false;}
}
document.querySelectorAll('[data-spkind]').forEach(b=>{b.onclick=()=>{spKind(b.dataset.spkind);spiralSync();redraw();};});
[['spMm','m',-1],['spMp','m',1],['spNm','n',-1],['spNp','n',1]].forEach(([id,w,d])=>{$(id).onclick=()=>{if(spiral.kind==='solid'){if(w==='m')solidStep(d);}else spStep(w,d);spiralSync();redraw();};});
$('spOff').onclick=()=>spiralSet(false);
document.querySelectorAll('[data-sptops]').forEach(b=>{b.onclick=()=>{spTops(+b.dataset.sptops);spiralSync();redraw();};});
document.querySelector('[data-sptops="0"]').title='The tops of the tiles point away from the middle of the ring';document.querySelector('[data-sptops="1"]').title='The tops of the tiles point to the middle of the ring (turned round, not mirrored)';
// the disc: Size (the list of cells, spdSizes) and how many meet (spdSteps, 07a); either one starts the view again from the middle
[['spSm',-1],['spSp',1]].forEach(([id,d])=>{$(id).onclick=()=>{const D=spdCfg();spiral.dsz=Math.max(0,Math.min(D.count-1,D.idx+d));spdReset();spiralSync();redraw();};});
$('spMeet').oninput=()=>{const D=spdCfg(),s=D.steps[+$('spMeet').value];if(!s||s.p===D.p)return;spdSetMeet(s.p);spiralSync();redraw();};
$('spMeet').onkeydown=e=>{if(/^(Arrow|Home$|End$|Page)/.test(e.key))e.stopPropagation();};   // (the slider's own keys: a picked object must not be nudged by them)
function spdMeetBar(D){
  const r=$('spMeet'),ks=new Set(D.steps.map(s=>s.k)),turn=[6,4,3,2].find(k=>ks.has(k));if(+r.max!==D.steps.length-1||!$('spMeetT').children.length)$('spMeetT').innerHTML=D.steps.map((s,i)=>'<option value="'+i+'"></option>').join('');r.max=D.steps.length-1;r.value=D.at;$('spMeetN').textContent=D.meet;r.setAttribute('aria-valuetext',D.meet+' tiles meet in the middle');
  $('spStyle').title='How many tiles meet in the middle of the disc. '+(D.steps[0].p===D.t.pf?'All the way left the same number meets everywhere. ':'')+(turn?'Only the numbers that fit without a cut are here: this pattern has '+SOLID_TURN_NAMES[turn]+' turns.':'Only the numbers that fit without a cut are here. A pattern that turns has more of them.');
}
Object.assign(document.querySelector('[data-spkind=one]'),{title:'The pattern winds round one point in the middle'});
Object.assign(document.querySelector('[data-spkind=two]'),{title:'The pattern flows from one point to another, like the lines round two magnets'});
Object.assign(document.querySelector('[data-spkind=ball]'),{title:'The pattern is wrapped round a ball. Drag outside the ball (or use the Pan tool) to turn it'});
Object.assign(document.querySelector('[data-spkind=solid]'),{title:'The pattern is wrapped round a cube or another solid with flat faces. Draw on it, or drag beside it to turn it'});
Object.assign(document.querySelector('[data-spkind=disc]'),{title:'The pattern is folded into a round disc whose tiles get smaller towards the edge, like the prints of Escher. Drag outside the disc (or use the Pan tool) to move around in it'});
$('spSm').title='Fewer, bigger tiles in the disc';$('spSp').title='More, smaller tiles in the disc';
Object.assign(document.querySelector('[data-spkind=rings]'),{title:'The pattern goes round the middle in rings, with no twist'});
