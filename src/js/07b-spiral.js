// ---------- Phases 18a and 18b: the Spiral view (branch spiral-view) ----------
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
// ov: a picture to be saved, {cw, ch, f}: its size in pixels and f, how much bigger than the screen's own units it is (the same view, filled out to its shape)
function spPar(ov){
  spFix();
  const cw=ov?ov.cw:cv.clientWidth,ch=ov?ov.ch:cv.clientHeight,pf=ov?ov.f:1,B=basis(0),u=spiral.m*G.W,v=spiral.n*G.H,V=[B.a*u+B.c*v,B.b*u+B.d*v];
  return {cw,ch,R:Math.min(cw,ch)/2,z:val('zoom')/32,mx:cw/2+panX*pf,my:ch/2+panY*pf,k:[V[1]/SP_TURN,-V[0]/SP_TURN],B,det:B.a*B.d-B.b*B.c,Vl:[u,v],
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
// the copies of the tiles that can be seen: the lattice box round the screen points where a tile is still at least 12 px across (what is
// smaller is not worth a mark), made into copies by instancesBox (07). One box holds a whole turn of the spiral, so every copy is in it once or twice.
const SP_TILE_MIN=12;
function spTileEdge(){return Math.sqrt(G.K/S.count*GRID.cellArea);}   // a tile's edge in cell edges
function spInstances(){
  const P=spPar(),kk=Math.hypot(P.k[0],P.k[1]),te=spTileEdge();let x0=1e18,x1=-1e18,y0=1e18,y1=-1e18;
  for(let i=0;i<=12;i++)for(let j=0;j<=8;j++){
    const w=spW(P,P.cw*i/12,P.ch*j/8),v=te/(kk*Math.hypot(w.dr,w.di)/w.sc);if(!(v>=SP_TILE_MIN)||!isFinite(v))continue;
    const L=spLat(P,w);if(L[0]<x0)x0=L[0];if(L[0]>x1)x1=L[0];if(L[1]<y0)y0=L[1];if(L[1]>y1)y1=L[1];}
  if(x1<x0)return [];
  const pad=G.W+G.H;return instancesBox(x0-pad,x1+pad,y0-pad,y1+pad);
}
// the size of a cell, in screen pixels, at a screen point (the ghost rings of the brush grow and shrink with it)
function spCellFn(){const P=spPar(),kk=Math.hypot(P.k[0],P.k[1]);return (x,y)=>{const w=spW(P,x,y);return 1/(kk*Math.hypot(w.dr,w.di)/w.sc);};}
// the place for putting things in the view: beside the centre, or the middle of the screen when the centre is panned well away
function spViewMid(){const P=spPar(),sc=P.R*P.z,mid=[P.cw/2,P.ch/2];
  if(Math.min(...(P.two?[-P.c,P.c]:[0]).map(o=>Math.hypot(mid[0]-P.mx-o*sc,mid[1]-P.my)))>0.5*sc)return mid;
  // (two centres: above the middle, between the two, not beside one of them)
  return P.two?[Math.min(P.cw-20,Math.max(20,P.mx)),Math.min(P.ch-20,Math.max(20,P.my-0.6*sc))]:[Math.min(P.cw-20,Math.max(20,P.mx+0.6*sc)),Math.min(P.ch-20,Math.max(20,P.my))];}
// the screen point used for the tangent: the press (drag.spAt), else the pointer, else a point at 0.6 R
function spPoint(P){return (drag&&drag.spAt)||hover||[P.cw/2+P.R*0.6,P.ch/2];}
// The map keeps angles, so near any point it is a turn plus a change of size. This is the flat map (the same kind of object
// screen() gives) that matches the spiral to first order at that point: P(M, ...toGrid(p)) = p there. Then the brush ring, the push
// reach, brushPx, drag.M and holding to straighten all work as they do on the flat view.
function spiralScreen(){
  const P=spPar();let pt=spPoint(P),w=spW(P,pt[0],pt[1]);
  if(!(w.dr*w.dr+w.di*w.di<1e12)){pt=[P.cw/2+P.R*0.6,P.ch/2];w=spW(P,pt[0],pt[1]);}
  return spTangent(P,pt,w,spLat(P,w));
}
// the tangent flat map at screen point pt (w = spW there), taking lattice point L to pt: L may be any whole V away from the point's own value
function spTangent(P,pt,w,L){
  const Dx=[w.dr/w.sc,w.di/w.sc],k=P.k,B=P.B,
    fx=[k[0]*Dx[0]-k[1]*Dx[1],k[0]*Dx[1]+k[1]*Dx[0]],fy=[-fx[1],fx[0]],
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
  const k=P.k,B=P.B,mx=x-P.mid,my=y-P.mid,fx=B.a*mx+B.c*my,fy=B.b*mx+B.d*my,k2=k[0]*k[0]+k[1]*k[1];
  const a=(fx*k[0]+fy*k[1])/k2,b=(fy*k[0]-fx*k[1])/k2-P.rot,sc=P.R*P.z,e=Math.exp(a),zx=e*Math.cos(b),zy=e*Math.sin(b);
  if(!P.two)return [P.mx+zx*sc,P.my+zy*sc];
  // (q + c) / (q - c) = Z  gives  q = c (Z + 1) / (Z - 1)
  const nx=zx+1,dx=zx-1,d2=Math.max(dx*dx+zy*zy,1e-300),qx=P.c*(nx*dx+zy*zy)/d2,qy=P.c*(zy*dx-nx*zy)/d2;
  return [P.mx+qx*sc,P.my+qy*sc];
}
function spiralFrom(x,y){return spFromP(spPar(),x,y);}
// whole-V shift of lattice point g that lies nearest lattice point ref (the same screen point, the copy near ref)
function spNear(g,ref){
  if(!spiralOn())return g;
  const P=spPar(),V=P.Vl,j=Math.round(((ref[0]-g[0])*V[0]+(ref[1]-g[1])*V[1])/(V[0]*V[0]+V[1]*V[1]));
  return j?[g[0]+j*V[0],g[1]+j*V[1]]:g;
}
// the flat window at lattice point c: the tangent map there, taking c to where c is drawn
function spiralWin(c){
  const P=spPar(),pt=spFromP(P,c[0],c[1]);let w=spW(P,pt[0],pt[1]);
  if(!(w.dr*w.dr+w.di*w.di<1e12)||!isFinite(pt[0]+pt[1])){const q=[P.cw/2+P.R*0.6,P.ch/2];w=spW(P,q[0],q[1]);return spTangent(P,q,w,spLat(P,w));}
  return spTangent(P,pt,w,c);
}
// the screen points along the lattice segment a-b, bent: pieces are split until each is straight to within about half a pixel
function spLine(a,b,out){
  const P=spPar(),pa=spFromP(P,a[0],a[1]),pb=spFromP(P,b[0],b[1]);out=out||[pa];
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
  const P=spPar(),pf=q=>spFromP(P,q[0],q[1]),out=[],ps=pts.map(pf);if(!pts.length)return out;out.push(ps[0]);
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
  const add=q=>{if(first){p.moveTo(q[0],q[1]);first=false;}else p.lineTo(q[0],q[1]);};
  const n=pts.length;
  for(let i=0;i<n;i++){const a=pts[i];if(i===0&&!cont){const q=spFromP(spPar(),a[0],a[1]);add(q);continue;}
    const prev=pts[i-1]||a,seg=spLine(prev,a);for(let k=1;k<seg.length;k++)add(seg[k]);}
  if(close&&n>1){const seg=spLine(pts[n-1],pts[0]);for(let k=1;k<seg.length;k++)add(seg[k]);p.closePath();}
}
// what the drawn spiral depends on, for the finished-scene copy (07): not the pointer, which only moves the tangent
function spiralKey(){const P=spPar();return ['sp',spiral.kind,spiral.m,spiral.n,P.cw,P.ch,P.mx,P.my,P.z,P.rot,P.B.a,P.B.b,P.B.c,P.B.d];}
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
uniform sampler2D uTex;uniform vec2 uView;uniform float uDpr,uSc,uRot,uTwo,uC;uniform vec2 uMid,uK,uMidL,uInvP,uOff;uniform vec4 uBi;uniform vec3 uBg;
out vec4 o;
void main(){
  vec2 p=vec2(gl_FragCoord.x+uOff.x,uView.y-gl_FragCoord.y+uOff.y)/uDpr;
  vec2 q=(p-uMid)/uSc,dw;float a,b;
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
    const U={};for(const n of ['uTex','uView','uDpr','uSc','uRot','uTwo','uC','uMid','uK','uMidL','uInvP','uBi','uBg','uOff'])U[n]=gl.getUniformLocation(pr,n);
    const tex=gl.createTexture(),an=gl.getExtension('EXT_texture_filter_anisotropic');
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();spGL=null;spAtlas=null;if(spiralOn()){spiralOff();say('The graphics card let go of the Spiral view, so the flat view is back.');}});
    // no graphics card (the browser's own software WebGL): the shader is drawn at half size and enlarged, or a frame takes 40 ms or more
    const di=gl.getExtension('WEBGL_debug_renderer_info'),rn=String(di?gl.getParameter(di.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER));
    spGL={c,gl,pr,U,tex,an,vao:gl.createVertexArray(),upKey:null,w:0,h:0,soft:/swiftshader|llvmpipe|software|microsoft basic/i.test(rn),renderer:rn};
    return spGL;
  }catch(err){spFailed=true;return null;}
}
// the pixels per cell edge (device pixels) the view needs where it is sharpest
function spNeed(P,dpr){
  const kk=Math.hypot(P.k[0],P.k[1]);let best=0;
  for(let i=0;i<=10;i++)for(let j=0;j<=6;j++){const w=spW(P,P.cw*i/10,P.ch*j/6),d=Math.hypot(w.dr,w.di)/w.sc,v=1/(kk*d);if(v>best&&isFinite(v))best=v;}
  return best*dpr;
}
// everything the picture in the atlas depends on (not the view): the scene's own key, without where it is looked at
function spAtlasKey(){return sceneStateKey();}
// the atlas for this view: kept while its sharpness is within reach of what the view needs (panning, zooming a little and changing m, n
// or the kind never draw it again); drawn again when the scene behind it changed, or the view needs it much sharper
function spiralAtlas(P,dpr){
  const T=spTable(),B=P.B,l1=Math.hypot(B.a,B.b),l2=Math.hypot(B.c,B.d),LW=T.PW*G.W,LH=T.PH*G.H,
    // (without a graphics card a drag draws a smaller atlas, 1024 a side: the 2048 one takes 20 ms just to hand over; a full one follows on release)
    lim=spGL&&spGL.soft&&drag&&drag.kind!=='pan'?1024:2048,cap=Math.min(lim/(LW*l1),lim/(LH*l2)),need=Math.max(spNeed(P,dpr),1),key=spAtlasKey(),a=spAtlas;
  const lines=guides&&$('lines').checked;
  let cellpx=a&&Math.min(a.cellpx,cap);
  if(!a||a.cellpx<Math.min(need,cap)*0.9||a.cellpx>need*3&&a.cellpx>4)cellpx=Math.min(cap,2**(Math.ceil(Math.log2(need)*2)/2));
  const same=a&&a.cellpx===cellpx&&a.G===G&&a.lines===lines&&a.key.length===key.length&&a.key.every((v,i)=>v===key[i]);
  if(same)return a;
  const Wpx=Math.max(1,Math.round(cellpx*l1*G.W)),Hpx=Math.max(1,Math.round(cellpx*l2*G.H)),w=T.PW*Wpx,h=T.PH*Hpx;
  const at=a||(spAtlas={cv:document.createElement('canvas')});
  if(at.cv.width!==w||at.cv.height!==h){at.cv.width=w;at.cv.height=h;}
  // (a hair under the whole number of pixels: render's repeat picture rounds up, and one pixel more would shift every repeat)
  const M={a:(Wpx-1e-6)/G.W,b:0,c:0,d:(Hpx-1e-6)/G.H,e:0,f:0,s:cellpx};
  render(at.cv.getContext('2d'),M,w,h,1,{lines,slot:'screen'});
  Object.assign(at,{cellpx,key,G,lines,w,h,ver:(at.ver||0)+1});
  return at;
}
// the atlas canvas handed to the graphics card as the repeating, mipmapped texture
function spUpload(g,cvs,key){
  const gl=g.gl;
  gl.bindTexture(gl.TEXTURE_2D,g.tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cvs);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(g.an)gl.texParameterf(gl.TEXTURE_2D,g.an.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(16,gl.getParameter(g.an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  g.upKey=key;g.upVer=key&&key.ver;
}
// the program and all its numbers for a view P, drawn w x h pixels (dpr of them to a unit of P), the piece of the picture that starts at ox, oy
function spSetUp(g,P,w,h,dpr,ox,oy){
  const {gl,U}=g,T=spTable(),B=P.B,id=1/P.det,bg=rgbOf(nightOn()?'#0a0a0e':'#ffffff').map(v=>v/255);
  gl.viewport(0,0,w,h);gl.useProgram(g.pr);gl.bindVertexArray(g.vao);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,g.tex);
  gl.uniform1i(U.uTex,0);gl.uniform2f(U.uView,w,h);gl.uniform1f(U.uDpr,dpr);gl.uniform1f(U.uSc,P.R*P.z);gl.uniform1f(U.uRot,P.rot);gl.uniform1f(U.uTwo,P.two?1:0);gl.uniform1f(U.uC,P.c);
  gl.uniform2f(U.uMid,P.mx,P.my);gl.uniform2f(U.uK,P.k[0],P.k[1]);gl.uniform2f(U.uMidL,P.mid,P.mid);gl.uniform2f(U.uInvP,1/(T.PW*G.W),1/(T.PH*G.H));
  gl.uniform4f(U.uBi,B.d*id,-B.c*id,-B.b*id,B.a*id);gl.uniform3f(U.uBg,bg[0],bg[1],bg[2]);gl.uniform2f(U.uOff,ox,oy);
}
// A picture of the Spiral view to save, W x H pixels: the view as it is on screen, filled out to this shape about the same middle (like
// printCanvas for the flat pattern). Its own atlas, as fine as the picture needs up to what the graphics card and memory allow (the
// screen's atlas is not touched); the picture is drawn in tiles of at most 2048 a side, each worked out from its place in the whole
// picture, so there are no seams whatever the size. null when the graphics card cannot. opts.lines: draw the grid lines (default: the Lines switch); opts.tile: the side of a tile (the checks use others).
function spiralPicture(W,H,opts){
  opts=opts||{};const g=spiralGL();if(!g)return null;
  const gl=g.gl,f=Math.min(W,H)/Math.min(cv.clientWidth||W,cv.clientHeight||H),P=spPar({cw:W,ch:H,f}),T=spTable(),B=P.B;
  const side=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),8192),l1=Math.hypot(B.a,B.b),l2=Math.hypot(B.c,B.d),LW=T.PW*G.W,LH=T.PH*G.H,
    cap=Math.min(side/(LW*l1),side/(LH*l2)),need=Math.max(spNeed(P,1),1),cellpx=Math.max(1,Math.min(cap,Math.ceil(need*1.25)));
  const Wpx=Math.max(1,Math.round(cellpx*l1*G.W)),Hpx=Math.max(1,Math.round(cellpx*l2*G.H)),aw=T.PW*Wpx,ah=T.PH*Hpx;
  const at=document.createElement('canvas'),lines=opts.lines!==undefined?opts.lines:$('lines').checked;at.width=aw;at.height=ah;
  const M={a:(Wpx-1e-6)/G.W,b:0,c:0,d:(Hpx-1e-6)/G.H,e:0,f:0,s:cellpx};
  freshCache=new Map();freshPx=0;
  try{render(at.getContext('2d'),M,aw,ah,1,{lines,blank:false,morph:false,fresh:true});}
  finally{for(const t of freshCache.values())letGoCv(t);freshCache=null;freshPx=0;letGoCv(freshCv);letGoCv(strokePlane);}
  const out=document.createElement('canvas');out.width=W;out.height=H;const o=out.getContext('2d'),TS=opts.tile||2048;
  spUpload(g,at,null);
  for(let oy=0;oy<H;oy+=TS)for(let ox=0;ox<W;ox+=TS){
    const tw=Math.min(TS,W-ox),th=Math.min(TS,H-oy);
    if(g.c.width!==tw||g.c.height!==th){g.c.width=tw;g.c.height=th;}
    spSetUp(g,P,tw,th,1,ox,oy);gl.drawArrays(gl.TRIANGLES,0,3);o.drawImage(g.c,ox,oy);
  }
  letGoCv(at);g.upKey=null;g.upVer=0;   // the screen's atlas is handed over again at the next frame
  return out;
}
function spiralScene(W,H,dpr){
  const g=spiralGL();
  if(!g){spiralOff();say(spFailed?'The Spiral view needs WebGL 2, and this browser or computer does not have it, so the flat view is back.':'The graphics card let go of the Spiral view, so the flat view is back.');return false;}
  const {gl,U}=g,P=spPar(),T=spTable(),at=spiralAtlas(P,dpr),sc=g.soft?0.5:1,w=Math.max(1,Math.round(cv.width*sc)),h=Math.max(1,Math.round(cv.height*sc));
  if(g.c.width!==w||g.c.height!==h){g.c.width=w;g.c.height=h;}
  if(g.upKey!==at||g.upVer!==at.ver)spUpload(g,at.cv,at);
  spSetUp(g,P,w,h,w/W,0,0);
  gl.drawArrays(gl.TRIANGLES,0,3);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='copy';ctx.imageSmoothingEnabled=true;ctx.drawImage(g.c,0,0,cv.width,cv.height);ctx.globalCompositeOperation='source-over';
  return true;
}
function spiralOff(){spiral.on=false;if(typeof spiralSync==='function')spiralSync();redraw();}
// --- turning it on and off, and the small bar ------------------------------------------------------------------------------
// Works: every drawing tool, Select, Curves and gradient handles, photos, the matching-edge and mirror marks, the brush's ghosts, Corners, Undo,
// and saving the pattern picture as a spiral (spiralPicture). Left out: the A/B letters and the lasso fit. Follow the thread, One tile view and
// Metamorphosis turn it off (and it turns them off); the never-repeating tab has no button for it.
const SP_FLAT_NEEDED='Follow the thread needs the flat view, so it is back.';
function spiralSet(on){
  if(!on){if(spiral.on){spiral.on=false;spiralSync();redraw();}return;}
  if(aperOn()||spiral.on)return;
  if(!spiralGL()){say(spFailed?'The Spiral view needs WebGL 2, and this browser or computer does not have it.':'The graphics card is not ready for the Spiral view. Try again in a moment.');return;}
  if(paintTool==='thread'){setPaintTool('pencil');if(tool==='paint')setTool('push');}
  if(lassoOn){lassoOn=false;lasso=null;$('lasso').setAttribute('aria-pressed',false);}
  if($('morph').checked){$('morph').checked=false;}
  single=false;sel=null;threadOff();panX=panY=0;spiral.on=true;spFix();spiralSync();redraw();
}
// a tool the view cannot do: say so and go back to the flat view (the tool is still chosen)
function spiralNeedsFlat(){if(!spiralOn())return;spiral.on=false;spiralSync();say(SP_FLAT_NEEDED);}
function spiralSync(){
  const on=!!spiral.on;$('spBar').hidden=!on;
  if(typeof viewSync==='function')viewSync();
  if(!on){spiralKeep();return;}
  spFix();const l=spTable().lists[spiral.kind],rings=spiral.kind==='rings';
  document.querySelectorAll('[data-spkind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.spkind===spiral.kind));
  $('spM').textContent=spiral.m;$('spN').textContent=rings?'':spiral.n;$('spTwist').hidden=rings;
  const can=(i,d)=>l.some(p=>(p[i]-[spiral.m,spiral.n][i])*d>0);
  $('spMm').disabled=!can(0,-1);$('spMp').disabled=!can(0,1);$('spNm').disabled=!can(1,-1);$('spNp').disabled=!can(1,1);
  spiralKeep();
}
// --- remembered ---------------------------------------------------------------------------------------------------------------
// On this device: the last kind, Arms and Twist (localStorage monotile-spiral, {kind, m, n}), used when a page starts and the Spiral view is turned on.
// With a design: tileMeta.spiral {kind, m, n, on} (16), written to its files, autosave and My designs entry only once the Spiral view has been
// used on that design (the wrapper's meta, so no new file version: an older page ignores it); a design left in the Spiral view opens in it.
// Neither is in Undo, links do not carry it and the My designs picture stays flat.
const SP_STORE='monotile-spiral';
var spApplying=false;
// strictly: null for anything that is not a good kind with whole m and n in range (a bad value is ignored, the design still opens)
function spiralRead(o){
  if(!o||typeof o!=='object'||Array.isArray(o))return null;
  const k=o.kind,m=o.m,n=o.n;
  if(!['one','two','rings'].includes(k)||!Number.isInteger(m)||!Number.isInteger(n)||m<1||m>12||n<-12||n>12)return null;
  if(k==='rings'?n!==0:n===0)return null;
  return {kind:k,m,n,on:o.on===true};
}
function spiralApply(r){spiral.kind=r.kind;spiral.wm=spiral.m=r.m;spiral.wn=spiral.n=r.n;spiral.fixKey=null;}
try{const r=spiralRead(JSON.parse(localStorage.getItem(SP_STORE)));if(r)spiralApply(r);}catch(e){}
// from spiralSync: what the view is now, kept for the device and for the design on screen
function spiralKeep(){
  if(spApplying||aperOn())return;
  const on=!!spiral.on;
  if(on){try{localStorage.setItem(SP_STORE,JSON.stringify({kind:spiral.kind,m:spiral.m,n:spiral.n}));}catch(e){}}
  if(typeof tileMeta==='undefined'||!(on||tileMeta.spiral))return;   // a design that never used it carries nothing
  const now={kind:spiral.kind,m:spiral.m,n:spiral.n,on};
  if(tileMeta.spiral&&JSON.stringify(tileMeta.spiral)===JSON.stringify(now))return;
  tileMeta.spiral=now;if(typeof autosave==='function')autosave();
}
// a design was opened (openProject): back in the Spiral view it was left in; any other design leaves the view as it is
function spiralOpen(r){
  if(!r||aperOn())return;
  spApplying=true;
  try{spiralApply(r);if(r.on){if(spiral.on){spFix();spiralSync();redraw();}else spiralSet(true);}}   // (a design left flat never turns the view off: Two tiles and My designs open designs while it is on)
  finally{spApplying=false;}
}
document.querySelectorAll('[data-spkind]').forEach(b=>{b.onclick=()=>{spKind(b.dataset.spkind);spiralSync();redraw();};});
[['spMm','m',-1],['spMp','m',1],['spNm','n',-1],['spNp','n',1]].forEach(([id,w,d])=>{$(id).onclick=()=>{spStep(w,d);spiralSync();redraw();};});
$('spOff').onclick=()=>spiralSet(false);
Object.assign(document.querySelector('[data-spkind=one]'),{title:'The pattern winds round one point in the middle'});
Object.assign(document.querySelector('[data-spkind=two]'),{title:'The pattern flows from one point to another, like the lines round two magnets'});
Object.assign(document.querySelector('[data-spkind=rings]'),{title:'The pattern goes round the middle in rings, with no twist'});
