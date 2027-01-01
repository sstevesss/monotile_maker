// ---------- strokes ----------
// Paint update (P1a): painting is a list of stroke recipes, S.art, drawn sharp at the screen's own resolution. The old
// 768 x 768 pictures (S.paint, 08) stay underneath as the "Old painting", drawn and moved exactly as before.
// A record {s,T,g}: g is the recipe, in grid coordinates and shared by every tile copy the stroke touches; s is the tile
// kind; T maps grid coordinates into that tile's own coordinates (inv of the touched copy's map). Each record is drawn
// whole and trimmed to its tile when the pattern is drawn, so a line runs on unbroken across tile edges.
// Records, recipes and the S.art list are never changed once in the history (a new list is made instead); the recipe of
// the stroke being drawn grows while g.live is set.
// Widths and the frames of shapes are in "cell edge = 1" units (the basis(0) space, called B-space here), so brushes stay
// round on rhombus and stretched tiles; points are in grid units, so the art moves with the lattice.
// Recipes, by k: line {p,w,ws?,cs?,e?} (ws: width per point, from pen pressure; cs: colour per point, rainbow ink;
// e: eraser), dots {p,r,cs?} (spray), rect / ellipse {o,F,w,f} (f: filled), stamp {o,F,kind,a}, fill {loops, gr?, c2?, gk?}
// (P6: a gradient fill from c to c2 over gr=[ax,ay,bx,by] in the fill's own grid coordinates; gk 'r' = round, centred on a).
// o is a centre in grid units, F a 2 x 2 frame [x axis, y axis] in B-space for the unit shape. c is the colour,
// #rrggbb, or #rrggbbaa for the see-through inks that follow the tile colour.
// Brush basics (P4), both optional: op, the stroke's opacity (0..1, every kind but stamps; the eraser rubs out that much),
// and sf, a soft edge (0..1, lines only): the line is drawn narrower and blurred, fading out to about the same reach.
const NOART=Object.freeze([]);
const Bm=()=>{const b=basis(0);return [b.a,b.b,b.c,b.d,0,0];};
const invA=m=>{const det=m[0]*m[3]-m[1]*m[2],a=m[3]/det,b=-m[1]/det,c=-m[2]/det,d=m[0]/det;return [a,b,c,d,-(a*m[4]+c*m[5]),-(b*m[4]+d*m[5])];};
const alphaOf=c=>c&&c.length===9?parseInt(c.slice(7,9),16)/255:1;
// is the point (x,y) inside the polygon p = [x0,y0,x1,y1,...] (even-odd, edges counted from the last point back to the first)?
function polyHas(x,y,p){let c=false;for(let i=0,n=p.length,j=n-2;i<n;j=i,i+=2)if((p[i+1]>y)!==(p[j+1]>y)&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])c=!c;return c;}
const solidOf=c=>c&&c.length===9?c.slice(0,7):c||'#000000';
const r3=v=>Math.round(v*1000)/1000;
// how see-through a stroke is laid on: its ink's own see-through times its opacity
const opOf=g=>(g.gr?1:alphaOf(g.c))*(g.op||1);  // a gradient carries each colour's own see-through in its stops
// soft edge: the solid core is SOFT_CORE narrower at full softness, blurred by SOFT_BLUR of the width (canvas blur is a
// standard deviation), so it reaches about (1+sf) times the width across
const SOFT_CORE=0.5,SOFT_BLUR=0.25;
const softCore=g=>g.sf?1-SOFT_CORE*g.sf:1;
const reachW=(g,w)=>rawReach(g,w)+fxReach(g,w);
const rawReach=(g,w)=>g.mg?(g.mg==='pat'?w*2.1*pbReach(g.pb)*Math.max(1,g.pl||1):w*3.6*Math.max(1,g.ls||1)):g.sf?w*(1+g.sf):w;
const STAMPS=['eye','smile','heart','star'];
// the unit shapes (rectangles and ellipses fill -1..1; stamps have radius 1)
const UNIT=(()=>{
  const u={},r=new Path2D();r.rect(-1,-1,2,2);u.rect=r;
  const e=new Path2D();e.ellipse(0,0,1,1,0,0,2*Math.PI);u.ellipse=e;
  const h=new Path2D();h.moveTo(0,0.85);h.bezierCurveTo(-1.6,-0.2,-0.6,-1.25,0,-0.35);h.bezierCurveTo(0.6,-1.25,1.6,-0.2,0,0.85);h.closePath();u.heart=h;
  const st=new Path2D();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,R=i%2?0.45:1;i?st.lineTo(R*Math.cos(a),R*Math.sin(a)):st.moveTo(R*Math.cos(a),R*Math.sin(a));}
  st.closePath();u.star=st;
  const sm=new Path2D();sm.arc(0,-0.25,0.8,0.35,Math.PI-0.35);u.smile=sm;
  return u;
})();
const disc=(x,y,r)=>{const p=new Path2D();p.ellipse(x,y,r,r,0,0,2*Math.PI);return p;};
// the unit shape of a rect, ellipse or stamp, placed by X (grid -> this copy's B-space)
function frameOf(g,X,B){
  const L=comp(X,invA(B)),o=ap(X,g.o[0],g.o[1]),F=g.F;
  return {a:L[0]*F[0]+L[2]*F[1],b:L[1]*F[0]+L[3]*F[1],c:L[0]*F[2]+L[2]*F[3],d:L[1]*F[2]+L[3]*F[3],e:o[0],f:o[1]};
}
const placed=(unit,m)=>{const p=new Path2D();p.addPath(unit,m);return p;};
function fillPath(g,X){
  const p=new Path2D();
  for(const l of g.loops){for(let i=0;i<l.length;i+=2){const x=X[0]*l[i]+X[2]*l[i+1]+X[4],y=X[1]*l[i]+X[3]*l[i+1]+X[5];i?p.lineTo(x,y):p.moveTo(x,y);}p.closePath();}
  return p;
}
// Draw one recipe with the canvas set to B-space (any uniform scale); X maps its grid coordinates into that space.
// ----- P9a: magic brushes. A magic stroke is a line recipe with mg (the kind) and sd (its random seed): it keeps its
// path, and its details are built from the path and the seed each time it is drawn, so it looks the same when drawn again,
// saved, reopened or exported, and its details follow the line when the tile is pushed or smoothed.
function rand32(a){return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
// points of the path in the space being drawn into, and whether that space is a mirror image
function magicPts(g,X){
  const p=g.p,n=p.length>>1,pts=new Array(n);
  for(let i=0;i<n;i++)pts[i]=[X[0]*p[2*i]+X[2]*p[2*i+1]+X[4],X[1]*p[2*i]+X[3]*p[2*i+1]+X[5]];
  return {pts,flip:X[0]*X[3]-X[1]*X[2]<0?-1:1};
}
// walk along the path: at = where the first spot lies, step(k) = the gap after spot k; visit(x,y,dir,i) with i the piece's end
function along(pts,at,step,visit){
  let acc=0,next=at,k=0;
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;
    const dir=Math.atan2(b[1]-a[1],b[0]-a[0]);
    while(acc+L>=next){const t=(next-acc)/L;visit(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),dir,i,k);next+=step(k);k++;}
    acc+=L;
  }
}
// A magic stroke is drawn as a short list of steps, the same on screen and in SVG:
// ['L', width, shade, points] a line along points; ['S', width, shade, [x1,y1,x2,y2,...]] short strokes; ['F', shade, leaves]
// filled leaves (leafPts). shade 0 = the ink, 1 = a darker shade of it.
// A vine: a thin stem along the path and leaves at about even steps along it, on alternate sides, each leaf's size, angle
// and spacing from the seed (sides flipped in mirror images).
function vineParts(g,X){
  const {pts,flip}=magicPts(g,X),w=g.w,R=rand32(g.sd|0),leaves=[];
  // P9g: ls (leaf size) and lg (leaf spacing), both factors, 1 when left out
  const ls=g.ls||1,lg=g.lg||1;
  along(pts,0.7*w,()=>w*(1.2+0.5*R())*lg,(x,y,dir,i,k)=>{
    const wi=g.ws?g.ws[i]:w,side=(k&1?1:-1)*flip,r1=R(),r2=R();
    leaves.push([x,y,dir+side*(0.8+0.5*(r1-0.5)),wi*(1.1+0.55*r2)*ls]);
  });
  vineParts.n=leaves.length;
  return {pts,leaves,stem:0.3*w};
}
// ----- P9d: pattern brushes. g.pb is the brush (shared by every stroke painted with it, never changed once made):
// {len, gap, mode:'stamp', f (follows the ink), art:[pieces]}; a piece is {k:'line',p,w,c} or {k:'fill',loops,c} in piece
// space: u along the stroke (0..len, in brush widths), v across (-0.5..0.5). Stamp: whole copies of the piece along the line,
// each turned with it (and mirrored in mirror images), sized by the pen pressure where it sits.
const lum=c=>{const [x,y,z]=rgbOf(c);return 0.299*x+0.587*y+0.114*z;};
const pbCols=new WeakMap(),pbReaches=new WeakMap();
// how far a brush's piece reaches from the point it is stamped at, in brush widths (parts drawn outside the dashed box count)
function pbReach(pb){
  let r=pbReaches.get(pb);if(r!==undefined)return r;r=0.5;const c=pb.len/2;
  // Bend: the last copy can run past the line's end by its whole length
  for(const q of pb.art)for(const p of q.k==='fill'?q.loops:[q.p])for(let i=0;i<p.length;i+=2)
    r=Math.max(r,Math.hypot(p[i]-c,p[i+1])+(q.w||0)/2,pb.mode==='bend'?Math.abs(p[i])+(q.w||0)/2:0);
  pbReaches.set(pb,r);return r;
}
// the colour a piece of colour c takes: its own, or (following the ink) the ink made lighter or darker as c is next to the
// brush's first colour. P10b: a brush that follows may have parts that keep their colours (kp, its "Keeps its colours" layer).
function pbColour(pb,c,ink,kp){
  if(!pb.f||kp)return c;
  let m=pbCols.get(pb);if(!m){m=new Map();pbCols.set(pb,m);}
  const key=c+ink;let o=m.get(key);
  if(!o){const t=(lum(c)-lum(pb.bc||(pb.art.find(q=>!q.kp)||pb.art[0]).c))/255;o=t>0?mix(ink,255,Math.min(1,t*1.3)):t<0?mix(ink,0,Math.min(1,-t*1.3)):ink;m.set(key,o);}
  return o;
}
// Bend (P9e): the piece's points are carried along the line (u = distance along it, v = across), so the piece flows round
// curves and copies join up. Its outlines are cut into short pieces first (pbDense) so long straight edges can bend.
const pbDenses=new WeakMap(),pbSimples=new WeakMap();
// the piece as drawn: lines and outlines simplified (points within PB_TOL brush widths of the simplified line are left out:
// a mouse gives many more than the shape needs, and each is drawn again in every copy along every stroke)
const PB_TOL=0.004;
function simplify(p,closed,tol){
  const n=p.length>>1;if(n<=3)return p;
  const keep=new Uint8Array(n);keep[0]=keep[n-1]=1;const st=[[0,n-1]];
  while(st.length){const [a,b]=st.pop();if(b<=a+1)continue;const ax=p[2*a],ay=p[2*a+1],dx=p[2*b]-ax,dy=p[2*b+1]-ay,L=Math.hypot(dx,dy);let best=-1,bi=-1;
    for(let i=a+1;i<b;i++){const d=L?Math.abs((p[2*i]-ax)*dy-(p[2*i+1]-ay)*dx)/L:Math.hypot(p[2*i]-ax,p[2*i+1]-ay);if(d>best){best=d;bi=i;}}
    if(best>tol){keep[bi]=1;st.push([a,bi],[bi,b]);}}
  const o=[];for(let i=0;i<n;i++)if(keep[i])o.push(p[2*i],p[2*i+1]);
  return closed&&o.length<6?p:o;
}
function pbSimple(pb){
  let a=pbSimples.get(pb);if(a)return a;
  const tol=pb.one?PB_TOL/5:PB_TOL;  // a stamp is drawn big, so it keeps more of its detail
  a=pb.art.map(q=>q.k==='fill'?{...q,loops:q.loops.map(l=>simplify(l,true,tol))}:{...q,p:simplify(q.p,false,tol)});
  pbSimples.set(pb,a);return a;
}
function pbDense(pb){
  let d=pbDenses.get(pb);if(d)return d;
  const cut=(p,closed)=>{const o=[],n=p.length>>1;for(let i=0;i<n;i++){const j=(i+1)%n;o.push(p[2*i],p[2*i+1]);if(!closed&&i===n-1)break;
    const dx=p[2*j]-p[2*i],dy=p[2*j+1]-p[2*i+1],m=Math.ceil(Math.hypot(dx,dy)/0.1);for(let k=1;k<m;k++)o.push(p[2*i]+dx*k/m,p[2*i+1]+dy*k/m);}return o;};
  let umax=-Infinity;
  const art=pbSimple(pb).map(q=>{const o=q.k==='fill'?{...q,loops:q.loops.map(l=>cut(l,true))}:{...q,p:cut(q.p,false)};
    for(const p of o.k==='fill'?o.loops:[o.p])for(let i=0;i<p.length;i+=2)if(p[i]>umax)umax=p[i];return o;});
  d={art,umax};pbDenses.set(pb,d);return d;
}
function bendParts(g,X,ink,pts,flip){
  const pb=g.pb,w=g.w,n=pts.length,L=new Float64Array(n),tx=new Float64Array(n),ty=new Float64Array(n),ops=[];
  for(let i=1;i<n;i++)L[i]=L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  const total=L[n-1];
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let x=b[0]-a[0],y=b[1]-a[1],m=Math.hypot(x,y);
    if(!m&&n>1){x=pts[n-1][0]-pts[0][0];y=pts[n-1][1]-pts[0][1];m=Math.hypot(x,y);}if(!m){x=1;y=0;m=1;}tx[i]=x/m;ty[i]=y/m;}
  // a point s along the line: [x, y, tangent x, tangent y, size]; beyond the ends the line carries straight on
  let seg=1;
  const at=s=>{
    if(s<=0||n<2){const k=g.ws?g.ws[0]/w:1;return [pts[0][0]+tx[0]*s,pts[0][1]+ty[0]*s,tx[0],ty[0],k];}
    if(s>=total){const e=n-1,k=g.ws?g.ws[e]/w:1;return [pts[e][0]+tx[e]*(s-total),pts[e][1]+ty[e]*(s-total),tx[e],ty[e],k];}
    if(L[seg-1]>s)seg=1;while(seg<n-1&&L[seg]<s)seg++;
    const a=seg-1,f=L[seg]>L[a]?(s-L[a])/(L[seg]-L[a]):0;let x=tx[a]+(tx[seg]-tx[a])*f,y=ty[a]+(ty[seg]-ty[a])*f;const m=Math.hypot(x,y)||1;
    const k=g.ws?(g.ws[a]+(g.ws[seg]-g.ws[a])*f)/w:1;
    return [pts[a][0]+(pts[seg][0]-pts[a][0])*f,pts[a][1]+(pts[seg][1]-pts[a][1])*f,x/m,y/m,k];
  };
  const D=pbDense(pb),pl=g.pl||1,step=pb.len*w*pl*(1+(g.gp??pb.gap));
  let count=Math.max(1,Math.ceil(total/step-1e-9));
  // while drawing live only copies the line has fully passed are drawn (the ones at the end still change as it grows)
  if(g.pf!==undefined){count=0;while((count*step+D.umax*w*pl+w)<total)count++;}
  patternParts.n=count;
  const cull=patCull,far=(pbReach(pb)+pb.len)*pl+0.5;
  for(let k=g.pf||0;k<count;k++){
    const s0=k*step,mid=at(s0+pb.len*w*pl/2),W=w*mid[4];
    if(cull){const r=far*W;if(mid[0]<cull.x0-r||mid[0]>cull.x1+r||mid[1]<cull.y0-r||mid[1]>cull.y1+r)continue;}
    const tr=p=>{const o=new Array(p.length>>1);for(let i=0;i<p.length;i+=2){const a=at(s0+p[i]*w*pl),v=p[i+1]*w*a[4]*flip;o[i>>1]=[a[0]-a[3]*v,a[1]+a[2]*v];}return o;};
    for(const q of D.art){const col=pbColour(pb,q.c,ink,q.kp);
      if(q.k==='fill')ops.push(['P',col,q.loops.map(tr)]);else ops.push(['L',q.w*W,col,tr(q.p)]);}
  }
  return ops;
}
function patternParts(g,X,ink){
  // P9g: a stroke may set its own gap (gp, in piece lengths) and stretch its pieces along the line (pl, a factor)
  const {pts,flip}=magicPts(g,X),pb=g.pb,w=g.w,pl=g.pl||1,R=pb.len*w*pl,step=R*(1+(g.gp??pb.gap)),ops=[];
  if(pb.mode==='bend')return bendParts(g,X,ink,pts,flip);
  const cull=patCull,far=pbReach(pb)*1.1+0.5;
  const put=(x,y,dir,s)=>{
    if(cull){const r=far*w*s*pl;if(x<cull.x0-r||x>cull.x1+r||y<cull.y0-r||y>cull.y1+r)return;}
    const c=Math.cos(dir),n=Math.sin(dir),W=w*s,fx=-n*W*flip,fy=c*W*flip,ax=c*W*pl,ay=n*W*pl,ox=x-ax*pb.len/2,oy=y-ay*pb.len/2;
    const tr=p=>{const o=new Array(p.length>>1);for(let i=0;i<p.length;i+=2)o[i>>1]=[ox+ax*p[i]+fx*p[i+1],oy+ay*p[i]+fy*p[i+1]];return o;};
    for(const q of pbSimple(pb)){const col=pbColour(pb,q.c,ink,q.kp);
      if(q.k==='fill')ops.push(['P',col,q.loops.map(tr)]);else ops.push(['L',q.w*W,col,tr(q.p)]);}
  };
  // pf (only while drawing live): copies already drawn are skipped (a copy never changes once the line has passed it),
  // and a stroke too short for one copy shows none yet; patternParts.n = the copies along the line
  let count=0;const pf=g.pf||0;
  along(pts,0.5*R,()=>step,(x,y,dir,i)=>{if(count>=pf)put(x,y,dir,(g.ws?g.ws[i]:w)/w);count++;});
  patternParts.n=count;
  if(!count&&(g.pf===undefined||pb.one)){const a=pts[0],b=pts[pts.length-1];put(a[0],a[1],pts.length>1?Math.atan2(b[1]-a[1],b[0]-a[0]):0,1);}
  return ops;
}
function magicOps(g,X,ink){
  if(g.mg==='pat')return patternParts(g,X,ink);
  const v=vineParts(g,X);
  // P10c: Neon's bright middle of a Vine (g.core, made by neonCore only): a thin line along the stem and a flick up the
  // middle of each leaf, from the stem (the leaf's base) to about halfway up it, thinner than the stem's line (owner's sketch)
  if(g.core){const segs=[];for(const [x,y,a,l] of v.leaves){const c=Math.cos(a),s=Math.sin(a);segs.push(x,y,x+0.45*l*c,y+0.45*l*s);}
    return [['L',v.stem*0.3,0,v.pts],['S',v.stem*0.16,0,segs]];}
  // while a Vine is being drawn (g.lv, liveUpdate): only what the path has added since the last frame (its leaves keep their
  // places, as each depends only on the path before it)
  const lv=g.lv;
  return [['L',v.stem,0,lv&&lv.np>1?v.pts.slice(lv.np-1):v.pts],['F',0,(lv?v.leaves.slice(lv.nl):v.leaves).map(l=>leafPts(...l))]];
}
// a leaf from its base (x,y) pointing at angle a, length l, as a path of two curves: [base, control 1, tip, control 2]
function leafPts(x,y,a,l){
  const ca=Math.cos(a),sa=Math.sin(a),tx=x+l*ca,ty=y+l*sa,mx=x+0.5*l*ca,my=y+0.5*l*sa,h=0.42*l;
  return [x,y,mx-h*sa,my+h*ca,tx,ty,mx+h*sa,my-h*ca];
}
const darkOf=c=>shadeOf(c,'#00000073');
// patCull: while drawing on a canvas, the part of the drawn space the canvas shows (pattern copies wholly outside it are
// skipped: a stroke is drawn once for every tile copy it touches, mostly far outside that copy's picture). Not for SVG.
let patCull=null;
function magicDraw(c,g,X){
  const ink=c.strokeStyle,dark=darkOf(solidOf(g.c)),pick=s=>typeof s==='string'?s:s?dark:ink;
  patCull=null;
  if(g.mg==='pat'){const m=c.getTransform().inverse(),W=c.canvas.width,H=c.canvas.height;let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(const [u,v] of [[0,0],[W,0],[0,H],[W,H]]){const x=m.a*u+m.c*v+m.e,y=m.b*u+m.d*v+m.f;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
    if(Number.isFinite(x0+y0+x1+y1))patCull={x0,y0,x1,y1};}
  const ops=magicOps(g,X,solidOf(g.c));patCull=null;
  for(const op of ops){
    if(op[0]==='P'){c.fillStyle=op[1];c.beginPath();for(const l of op[2]){c.moveTo(l[0][0],l[0][1]);for(let i=1;i<l.length;i++)c.lineTo(l[i][0],l[i][1]);c.closePath();}c.fill('evenodd');continue;}
    if(op[0]==='F'){const leaves=op[2];if(!leaves.length)continue;c.fillStyle=op[1]?dark:ink;c.beginPath();
      for(const f of leaves){c.moveTo(f[0],f[1]);c.quadraticCurveTo(f[2],f[3],f[4],f[5]);c.quadraticCurveTo(f[6],f[7],f[0],f[1]);}c.fill();continue;}
    c.strokeStyle=pick(op[2]);c.lineWidth=op[1];c.beginPath();const q=op[3];
    if(op[0]==='L'){c.moveTo(q[0][0],q[0][1]);if(q.length===1)c.lineTo(q[0][0]+1e-3,q[0][1]);else for(let i=1;i<q.length;i++)c.lineTo(q[i][0],q[i][1]);}
    else{if(!q.length)continue;for(let i=0;i<q.length;i+=4){c.moveTo(q[i],q[i+1]);c.lineTo(q[i+2],q[i+3]);}}
    c.stroke();
  }
  c.strokeStyle=c.fillStyle=ink;
}
function drawRec(c,g,X,B,part){
  const pt=(p,i)=>[X[0]*p[i]+X[2]*p[i+1]+X[4],X[1]*p[i]+X[3]*p[i+1]+X[5]];
  c.fillStyle=c.strokeStyle=solidOf(g.c);c.lineCap=c.lineJoin='round';
  const k=g.k;
  if(k==='line'&&g.mg){magicDraw(c,g,X);return;}
  if(k==='line'){
    const p=g.p,n=p.length>>1,kw=softCore(g);
    if(!g.ws&&!g.cs){
      c.lineWidth=g.w*kw;c.beginPath();
      if(n===1){const q=pt(p,0);c.moveTo(q[0],q[1]);c.lineTo(q[0]+1e-3,q[1]);}
      else for(let i=0;i<n;i++){const q=pt(p,2*i);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);}
      c.stroke();return;
    }
    // pen pressure, a line squeezed by the tile, or rainbow ink: the piece into point i has point i's width and colour (the
    // first point is a dot). Neighbouring pieces of the same colour and nearly the same width (within 4%, or within a
    // third of a pixel where that is more) go in one path: each path is a separate piece of work for the browser.
    const m=c.getTransform(),px=g.ws?0.33/Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)||1):0;
    for(let i=0;i<n;){
      const w=g.ws?g.ws[i]:g.w,col=g.cs?g.cs[i]:null,tol=Math.max(0.04*w,px);let j=i+1;
      while(j<n&&(!g.cs||g.cs[j]===col)&&(!g.ws||Math.abs(g.ws[j]-w)<=tol))j++;
      if(col)c.strokeStyle=col;c.lineWidth=w*kw;c.beginPath();
      const a=i?pt(p,2*i-2):pt(p,0);c.moveTo(i?a[0]:a[0]-1e-3,a[1]);
      for(let k=i;k<j;k++){const b=pt(p,2*k);c.lineTo(b[0],b[1]);}
      c.stroke();i=j;
    }
    return;
  }
  if(k==='dots'){
    const p=g.p,n=p.length>>1;
    if(!g.cs){c.beginPath();for(let i=0;i<n;i++){const q=pt(p,2*i);c.moveTo(q[0]+g.r,q[1]);c.arc(q[0],q[1],g.r,0,2*Math.PI);}c.fill();return;}
    for(let i=0;i<n;i++){const q=pt(p,2*i);c.fillStyle=g.cs[i];c.beginPath();c.arc(q[0],q[1],g.r,0,2*Math.PI);c.fill();}
    return;
  }
  if(k==='fill'){if(g.gr)gradFill(c,g,X,B);else c.fill(fillPath(g,X),'evenodd');return;}
  const m=frameOf(g,X,B);
  if(k==='photo'){photoDraw(c,g,m);return;}  // 08k
  if(k==='text'){textPaint(c,g,m);return;}  // 08l
  if(k==='rect'||k==='ellipse'){const path=placed(UNIT[k],m);if(g.f)c.fill(path);c.lineWidth=g.w;c.stroke(path);return;}
  if(k==='stamp'){
    if(g.kind==='eye'){
      // part: one layer only (0 the black ring, 1 the white, 2 the pupil), so mirror images that overlap stay mirrored
      if(part===undefined||part===0){c.fillStyle='#000000';c.fill(placed(disc(0,0,1),m));}
      if(part===undefined||part===1){c.fillStyle='#ffffff';c.fill(placed(disc(0,0,0.85),m));}
      if(part===undefined||part===2){c.fillStyle='#000000';c.fill(placed(disc(Math.cos(g.a)*0.3,Math.sin(g.a)*0.3,0.42),m));}
      return;
    }
    if(g.kind==='smile'){c.lineWidth=0.22*Math.sqrt(Math.abs(m.a*m.d-m.b*m.c));c.stroke(placed(UNIT.smile,m));return;}
    c.fill(placed(UNIT[g.kind],m));
  }
}
// One stroke can be stored as several records (one per tile copy it touched), each drawn at every kaleidoscope mirror
// image. See-through inks: all of a stroke's pieces are drawn solid on a scratch canvas, then laid on see-through once,
// so a stroke never darkens itself (where it crosses itself, or its copies and mirror images overlap). The eraser rubs
// out the same way. An eye is drawn layer by layer over all its images (as the old painter did), so where they overlap
// the pattern is still mirrored.
let seeCanvas=null;
// ----- P10: colour effects. A recipe may carry fx ('n' Neon, 'm' Metallic) and fs (glow strength or shine, 0..1).
// Both are laid on from the stroke drawn solid on a scratch canvas, so they work for every kind of stroke (magic and pattern
// brushes too) and every copy and mirror image at once. Neon: two blurred passes in the stroke's own colours, then the
// stroke (and a pale core along plain lines). Metallic: bands of light and shade over the stroke, keeping its colours.
var paintFx='flat';
// how far past the stroke Neon's glow shows: about 2.5 times the wide blur (fxGlow*1.7), where it has faded to nothing
// (speckle also gets a wide haze round the group of dots: its widest pass is 4 times the glow)
const fxSize=g=>g.k==='dots'?2*g.r:g.k==='text'?textEm(g)*0.12:g.w||0.5;   // (words: about the thickness of a letter's stroke)
// the period of Metallic's bands
const fxBand=g=>g.k==='text'?textEm(g)*0.6:g.w*2.2;
const fxPasses=(g,live)=>g.k==='dots'?(live?[[1,0.7],[4,0.45]]:[[1.2,0.5+0.4*(g.fs??0.5)],[0.5,0.85],[4,0.6]]):live?[[1,0.7]]:[[1.7,0.5+0.4*(g.fs??0.5)],[0.65,0.85]];
const fxReach=(g,w)=>g.fx==='n'?w*2.5*(g.k==='dots'?4:1.7)*(0.5+1.6*(g.fs??0.5)):0;
const fxGlow=(m,g)=>Math.max(1.5,fxSize(g)*Math.sqrt(Math.abs(m.a*m.d-m.b*m.c))*(0.5+1.6*(g.fs??0.5)));
const lighten=(c,t)=>mix(solidOf(c),255,t);
// the bright middle of a Neon stroke, or null: plain lines and speckle dots get a paler, thinner copy; Vine a thin line
// along its stem (its leaves keep their colour)
function neonCore(g,live){
  let o;
  if(g.k==='dots')o={...g,r:g.r*0.45};
  else if(g.k==='line'&&!g.mg)o={...g,w:g.w*0.32,...(g.ws?{ws:g.ws.map(x=>x*0.32)}:{})};
  // (while drawing, Vine's is only the stem line: working the leaves out again every frame is too slow)
  else if(g.k==='line'&&g.mg==='vine')o=live?{k:'line',p:g.p,w:g.w*0.09,...(g.ws?{ws:g.ws.map(x=>x*0.09)}:{})}:{...g,core:1};
  else return null;
  o.c=lighten(g.c,0.75);if(o.cs)o.cs=o.cs.map(c=>lighten(c,0.75));delete o.op;delete o.fx;delete o.fs;delete o.fc;delete o.sf;delete o.live;return o;
}
// How solid a Neon stroke's middle is (recipe fc, 0-1, left out when 1: the crisp stroke as before). Lower, the stroke's edge and its
// bright middle melt into the glow; at 0 only light is left, for glowing dots and bars. Blurs in canvas pixels, 0 when crisp.
const fxMelt=(m,g)=>g.fx==='n'&&g.fc!==undefined?(1-g.fc)*fxSize(g)*Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)):0;
const MELT=0.34,MELT_CORE=0.24;
// ----- blurring. Safari (every browser on an iPhone or iPad) keeps the canvas's own blur switched off, so there the blur is made by hand.
const CAN_FILTER=typeof CanvasRenderingContext2D!=='undefined'&&'filter' in CanvasRenderingContext2D.prototype;
// lay src's box b, blurred, onto c (identity transform; its alpha and blend apply). px: the blurs in canvas pixels, one after the other
function blurLay(c,src,b,...px){
  px=px.filter(p=>p>0);
  if(!px.length||CAN_FILTER){c.filter=px.map(p=>`blur(${p}px)`).join(' ')||'none';c.drawImage(src,b[0],b[1],b[2],b[3],b[0],b[1],b[2],b[3]);c.filter='none';return;}
  handBlur(c,src,b,Math.hypot(...px));
}
// The blur by hand: the picture is halved n times, blurred a little while small, and doubled back up. Halving first and doubling back
// is the idea of the "dual filter" in Marius Bjorge, Bandwidth-Efficient Rendering (SIGGRAPH 2015 course notes, Arm); the small
// blur in the middle is a plain bell curve, sized so that the whole comes to s. Each halving and doubling blurs a little by itself:
// together (4^n-1)/3 square pixels, taken off here. Only drawImage is used, so the graphics chip does the work.
const blurCvs=[];
function blurCanvas(i,w,h){
  const cv=blurCvs[i]||(blurCvs[i]=document.createElement('canvas'));w=Math.ceil(w)+1;h=Math.ceil(h)+1;
  if(cv.width<w||cv.height<h){cv.width=Math.max(w,cv.width);cv.height=Math.max(h,cv.height);}
  const x=cv.getContext('2d');x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,w,h);x.imageSmoothingEnabled=true;return x;
}
const blurTaps=new Map();
// the bell curve as [offset, share] pairs; two neighbouring pixels are fetched by one draw placed between them
function bellTaps(s){
  s=Math.round(s*50)/50;let t=blurTaps.get(s);if(t)return t;
  const R=Math.ceil(3*s),w=i=>Math.exp(-i*i/(2*s*s));t=[[0,w(0)]];
  for(let i=1;i<=R;i+=2){const a=w(i),b=i<R?w(i+1):0,o=i+b/(a+b);t.push([o,a+b],[-o,a+b]);}
  const sum=t.reduce((n,e)=>n+e[1],0);t=t.map(e=>[e[0],e[1]/sum]);blurTaps.set(s,t);return t;
}
function handBlur(c,src,b,s){
  const n=Math.max(0,Math.floor(Math.log2(s/1.15))),W=b[2],H=b[3],k=2**n,small=Math.sqrt(Math.max(0.01,(s*s-(k*k-1)/3)/(k*k))),taps=bellTaps(small);
  let from=src,fx=b[0],fy=b[1],w=W,h=H;
  for(let i=1;i<=n;i++){const x=blurCanvas(i,w/2,h/2);x.drawImage(from,fx,fy,w,h,0,0,w/2,h/2);from=x.canvas;fx=fy=0;w/=2;h/=2;}
  const t=blurCanvas(0,w,h);t.globalCompositeOperation='lighter';
  for(const [o,a] of taps){t.globalAlpha=a;t.drawImage(from,fx,fy,w,h,o,0,w,h);}
  const u=blurCanvas(n||1,w,h);u.globalCompositeOperation='lighter';
  for(const [o,a] of taps){u.globalAlpha=a;u.drawImage(t.canvas,0,0,w,h,0,o,w,h);}
  from=u.canvas;
  for(let i=n-1;i>0;i--){const x=blurCanvas(i,w*2,h*2);x.drawImage(from,0,0,w,h,0,0,w*2,h*2);from=x.canvas;w*=2;h*=2;}
  c.imageSmoothingEnabled=true;c.drawImage(from,0,0,w,h,b[0],b[1],W,H);
}
// lay a Neon stroke's bright middle on c (set to B-space): draw(ctx) draws it; melted, it goes through scratch canvas t
function coreLay(c,t,m,g,b,a,draw){
  const px=fxMelt(m,g)*MELT_CORE;
  if(!px||!b){c.save();c.globalAlpha=a;draw(c);c.restore();return;}
  const x=t.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(b[0],b[1],b[2],b[3]);x.setTransform(m);draw(x);
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=a;blurLay(c,t,b,+px.toFixed(2));c.restore();
}
const bandPats=new Map();let fxCanvas=null;
// diagonal bands, period P canvas pixels: dark, a bright streak, clear, a softer shade (alpha from the shine)
function bandPat(c,P,sh){
  P=Math.max(8,Math.round(P));const key=P+'|'+Math.round(sh*20);let pat=bandPats.get(key);
  if(!pat){const cv=document.createElement('canvas');cv.width=P;cv.height=1;const x=cv.getContext('2d'),gr=x.createLinearGradient(0,0,P,0),k=0.25+0.75*sh;
    gr.addColorStop(0,`rgba(0,0,0,${0.42*k})`);gr.addColorStop(0.22,`rgba(255,255,255,${0.75*k})`);gr.addColorStop(0.32,`rgba(255,255,255,${0.15*k})`);
    gr.addColorStop(0.55,'rgba(255,255,255,0)');gr.addColorStop(0.78,`rgba(0,0,0,${0.25*k})`);gr.addColorStop(1,`rgba(0,0,0,${0.42*k})`);
    x.fillStyle=gr;x.fillRect(0,0,P,1);pat=c.createPattern(cv,'repeat');if(bandPats.size>40)bandPats.clear();bandPats.set(key,pat);}
  return pat;
}
// the live Neon halo: [width factor, alpha] for lines along the centre line, widest first
const neonEnvelope=g=>{const k=0.5+1.6*(g.fs??0.5);return [[1+1.5*k,0.07],[1+0.8*k,0.1],[1+0.3*k,0.16]];};
function envRec(g,k){const o={k:'line',p:g.p,w:g.w*k,c:solidOf(g.c)};if(g.ws)o.ws=g.ws.map(x=>x*k);if(g.cs)o.cs=g.cs.map(solidOf);return o;}
// a blurred copy of src's box b laid onto c: a wide blur is made on a smaller copy (a quarter of the blur per pixel at most)
// and stretched back up, which looks the same for a soft glow and costs far less
let glowCv=null;
function glowPass(c,src,b,px){
  const d=Math.min(8,Math.max(1,px/4));
  if(d<1.5||!CAN_FILTER){blurLay(c,src,b,+px.toFixed(2));return;}   // (the blur by hand shrinks the picture itself)
  const w=Math.ceil(b[2]/d)+2,h=Math.ceil(b[3]/d)+2;
  if(!glowCv)glowCv=document.createElement('canvas');
  if(glowCv.width<w||glowCv.height<h){glowCv.width=Math.max(w,glowCv.width);glowCv.height=Math.max(h,glowCv.height);}
  const x=glowCv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);
  x.filter=`blur(${(px/d).toFixed(2)}px)`;x.imageSmoothingEnabled=true;x.drawImage(src,b[0],b[1],b[2],b[3],1,1,b[2]/d,b[3]/d);x.filter='none';
  c.imageSmoothingEnabled=true;c.drawImage(glowCv,1,1,b[2]/d,b[3]/d,b[0],b[1],b[2],b[3]);
}
// lay src's box b (canvas pixels) onto c (identity transform) with the stroke's effect; live: the lighter glow while drawing
function fxLay(c,src,m,g,b,live,soft){
  const blurS=soft?softPx(m,g):0,a0=c.globalAlpha;
  if(g.fx==='n'){
    const R=fxGlow(m,g),melt=fxMelt(m,g)*MELT;
    for(const [k,al] of fxPasses(g,live)){c.globalAlpha=a0*al;glowPass(c,src,b,R*k);}
    const lay=()=>blurLay(c,src,b,blurS,+melt.toFixed(2));c.globalAlpha=a0;lay();
    // (laid on again, fainter: blurring alone dims small dots)
    if(melt){c.globalAlpha=a0*0.7*(1-g.fc);lay();c.globalAlpha=a0;}
    return;
  }
  // Metallic: the bands only where the stroke is (source-atop), on a copy of its box
  if(!fxCanvas)fxCanvas=document.createElement('canvas');
  if(fxCanvas.width<src.width||fxCanvas.height<src.height){fxCanvas.width=Math.max(src.width,fxCanvas.width);fxCanvas.height=Math.max(src.height,fxCanvas.height);}
  const x=fxCanvas.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='copy';x.drawImage(src,b[0],b[1],b[2],b[3],b[0],b[1],b[2],b[3]);
  x.globalCompositeOperation='source-atop';const P=fxBand(g)*Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)),pat=bandPat(x,P,g.fs??0.5);
  // the bands are fixed to the tile's own picture (so every copy shines alike), slanted
  const sc=Math.sqrt(Math.abs(m.a*m.d-m.b*m.c));pat.setTransform(new DOMMatrix([m.a/sc,m.b/sc,m.c/sc,m.d/sc,m.e,m.f]).rotate(-35));
  x.fillStyle=pat;x.fillRect(b[0],b[1],b[2],b[3]);x.globalCompositeOperation='source-over';
  blurLay(c,fxCanvas,b,blurS);
}
// Fill (fillAt) looks at one part of the picture: while it is set, only the (record, mirror image) pairs it says reach that part are drawn
let drawNeed=null;
function drawGroup(c,recs,B){
  const g=recs[0].g,Js=innerMaps(),a=opOf(g),soft=g.sf;
  if(g.k==='stamp'&&g.kind==='eye'&&Js.length>1){for(let part=0;part<3;part++)for(const r of recs)for(const J of Js)if(!drawNeed||drawNeed(r,J))drawRec(c,g,comp(B,comp(J,r.T)),B,part);return;}
  if(!g.e&&a>=1&&!soft&&!g.fx){if(g.cs)drawPieces(c,g,recs,B,0,pointsOf(g));else for(const r of recs)for(const J of Js)if(!drawNeed||drawNeed(r,J))drawRec(c,g,comp(B,comp(J,r.T)),B);return;}
  const W=c.canvas.width,H=c.canvas.height;
  if(!seeCanvas)seeCanvas=document.createElement('canvas');
  if(seeCanvas.width<W||seeCanvas.height<H){seeCanvas.width=Math.max(W,seeCanvas.width);seeCanvas.height=Math.max(H,seeCanvas.height);}
  const t=seeCanvas.getContext('2d');t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,W,H);t.setTransform(c.getTransform());
  for(const r of recs)for(const J of Js)if(!drawNeed||drawNeed(r,J))drawRec(t,g,comp(B,comp(J,r.T)),B);
  c.save();c.setTransform(1,0,0,1,0,0);
  if(g.e){c.globalCompositeOperation='destination-out';c.globalAlpha=g.op||1;}else c.globalAlpha=a;
  if(g.fx&&!g.e){
    const m=t.getTransform(),b=pixBox(m,g,recs,B,W,H);
    if(b)fxLay(c,seeCanvas,m,g,b,false,soft);
    c.restore();
    // Neon: a bright core along plain lines, on top
    const core=g.fx==='n'&&b?neonCore(g):null;
    if(core)coreLay(c,seeCanvas,m,g,b,a,x=>{for(const r of recs)for(const J of Js)if(!drawNeed||drawNeed(r,J))drawRec(x,core,comp(B,comp(J,r.T)),B);});
    return;
  }
  if(soft){
    // blurred once, as a whole, over just the stroke's box (the box already reaches past the blur)
    const m=t.getTransform(),b=pixBox(m,g,recs,B,W,H);
    if(b)blurLay(c,seeCanvas,b,softPx(m,g));
  }else c.drawImage(seeCanvas,0,0,W,H,0,0,W,H);
  c.restore();
}
// the blur of a soft line in canvas pixels (m: the canvas transform, set to B-space at some scale)
const softPx=(m,g)=>SOFT_BLUR*g.w*g.sf*Math.sqrt(Math.abs(m.a*m.d-m.b*m.c));
// the grid box a recipe covers (all of boxesOf), kept for settled recipes
const gridBoxes=new WeakMap();
function gridBox(g){
  let b=g.live?null:gridBoxes.get(g);if(b)return b;
  b=[Infinity,Infinity,-Infinity,-Infinity];
  for(const q of boxesOf(g)){if(q[0]<b[0])b[0]=q[0];if(q[1]<b[1])b[1]=q[1];if(q[2]>b[2])b[2]=q[2];if(q[3]>b[3])b[3]=q[3];}
  if(!g.live)gridBoxes.set(g,b);return b;
}
// the canvas pixels [x,y,w,h] a stroke's records cover at every mirror image (m: the canvas transform), or null
function pixBox(m,g,recs,B,W,H){
  const q=gridBox(g);let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const r of recs)for(const J of innerMaps()){const X=comp(B,comp(J,r.T));
    for(let k=0;k<4;k++){const gx=k&1?q[2]:q[0],gy=k&2?q[3]:q[1],bx=X[0]*gx+X[2]*gy+X[4],by=X[1]*gx+X[3]*gy+X[5];
      const px=m.a*bx+m.c*by+m.e,py=m.b*bx+m.d*by+m.f;if(px<x0)x0=px;if(py<y0)y0=py;if(px>x1)x1=px;if(py>y1)y1=py;}}
  x0=Math.max(0,Math.floor(x0)-2);y0=Math.max(0,Math.floor(y0)-2);x1=Math.min(W,Math.ceil(x1)+2);y1=Math.min(H,Math.ceil(y1)+2);
  return x1>x0&&y1>y0?[x0,y0,x1-x0,y1-y0]:null;
}
// a multi-coloured (rainbow) stroke's points from..to, one piece at a time over all its copies and mirror images, so
// the newest piece is on top wherever they overlap (as it was while drawing)
const pointsOf=g=>g.p?g.p.length>>1:1;
function pieceOf(g,i){
  if(g.k==='dots')return {k:'dots',c:g.c,r:g.r,p:g.p.slice(2*i,2*i+2),cs:g.cs.slice(i,i+1)};
  const a=Math.max(0,i-1),o={...g,p:g.p.slice(2*a,2*i+2),cs:g.cs.slice(a,i+1)};if(g.ws)o.ws=g.ws.slice(a,i+1);
  if(i>0){o.cs=[o.cs[1],o.cs[1]];}  // the segment into point i, in point i's colour (its start dot too)
  return o;
}
function drawPieces(c,g,recs,B,from,to){
  const Js=innerMaps(),Xs=[];for(const r of recs)for(const J of Js)if(!drawNeed||drawNeed(r,J))Xs.push(comp(B,comp(J,r.T)));
  for(let i=from;i<to;i++){const q=pieceOf(g,i);for(const X of Xs)drawRec(c,q,X,B);}
}
// draw art[from..to) for tile kind s, a stroke (records sharing one recipe, side by side in the list) at a time
function drawRun(c,art,from,to,s,B){
  for(let i=from;i<to;){
    const g=art[i].g,recs=[];let j=i;
    for(;j<to&&art[j].g===g;j++)if(art[j].s===s)recs.push(art[j]);
    if(recs.length)drawGroup(c,recs,B);
    i=j;
  }
}
// which tile kinds have strokes (worked out once per list)
let hasFor=null,hasSet=new Set();
// (and, with a layer id, which have strokes on that layer)
function artHas(s,id){const art=S.art||NOART;if(hasFor!==art){hasFor=art;hasSet=new Set();for(const r of art){hasSet.add(r.s);hasSet.add(r.s+'|'+lyOf(r.g));}}
  return hasSet.has(id===undefined?s:s+'|'+id);}
// a layer's ready pictures sit at s+2*(id-1) in artPics (layer 1 at s)
const picAt=(s,id)=>s+16*((id||1)-1);  // (sixteen kinds of tile at most: the exact shapes have up to nine)
// the box round tile s, in its own B-space
function tileBoxB(s,B){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const l of shapes()[s]||[])for(const p of l.pts){const x=B[0]*p[0]+B[2]*p[1],y=B[1]*p[0]+B[3]*p[1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  return x0>x1?[0,0,1,1]:[x0,y0,x1,y1];
}
// Ready pictures of each tile kind's strokes, in B-space, at the scale they are shown at: one set for the screen, one
// for everything else (exports, previews). New strokes are added on top; the stroke being drawn is drawn on a copy each
// frame. After Undo (the list no longer starts with what was drawn), a change of angle or stretch, or a tile growing out
// of its picture, the picture is made again. On screen, zooming keeps the old picture (scaled) until zooming pauses.
const artPics={screen:[],x:[],look:[],mini:[]},ART_MAX=4096,ART_AREA=12e6;
let artVer=0;  // goes up whenever any ready picture (or the stroke being drawn) changes; the repeat picture (07) follows it
// each picture notes its latest change (e.v), so a layer's repeat picture is made again only when that layer changed. The
// numbers are never used twice: a new picture counting from 0 again could look like the one it replaced.
const touch=e=>{e.v=++artVer;};
function newPic(tb,k,key){
  const w=tb[2]-tb[0],h=tb[3]-tb[1],pad=0.12*Math.max(w,h)+2/k;
  let sc=k;const W0=(w+2*pad)*k,H0=(h+2*pad)*k,m=Math.max(W0,H0,1);
  if(m>ART_MAX)sc*=ART_MAX/m;if(W0*H0*(sc/k)**2>ART_AREA)sc*=Math.sqrt(ART_AREA/(W0*H0*(sc/k)**2));
  const W=Math.max(1,Math.ceil((w+2*pad)*sc)),H=Math.max(1,Math.ceil((h+2*pad)*sc)),canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  const x0=tb[0]-pad,y0=tb[1]-pad,ctx2=canvas.getContext('2d');ctx2.setTransform(sc,0,0,sc,-x0*sc,-y0*sc);
  return {canvas,ctx:ctx2,k,sc,key,x0,y0,x1:x0+W/sc,y1:y0+H/sc,n:0,list:NOART,shown:null,live:false,wait:0};
}
// a picture no longer used gives its memory back (but: the canvas standing in for the new one)
function dropPic(e,but){
  if(!e)return;for(const c of [e.canvas,e.liveCv,e.shown,...(e.snaps||[]).map(q=>q.cv)])if(c!==but)letGoCv(c);
}
// the picture's key (lattice shape and kaleidoscope) and the tile's box, worked out once per shape and lattice
let picFor=null,picKey='',picBoxes=[];
function artPicture(s,k,slot,id=1){
  const B=Bm(),sh=shapes(),bk=B.join(',');
  if(!picFor||picFor[0]!==sh||picFor[1]!==bk||picFor[2]!==S.sym){picFor=[sh,bk,S.sym];picKey=bk+'|'+innerMaps().map(m=>m.join(',')).join(';');picBoxes=[];}
  const key=picKey,tb=picBoxes[s]||(picBoxes[s]=tileBoxB(s,B));
  const pk=picAt(s,id);let e=artPics[slot][pk];
  const art=layerArt(S.art,id),live=art.length>0&&art[art.length-1].g.live;
  if(e&&e.job){
    // a picture being drawn again in pieces (below): carry on, unless the angle changed (start again) or a stroke is being
    // drawn (finish it now: that draws on top of the finished picture). A push meanwhile bends the stand-in.
    if(e.key!==key)dropJob(e);
    else if(live)workJob(e,Infinity);
    else{steerJob(e,art,s);return e;}
  }
  const fits=e&&e.key===key&&tb[0]>=e.x0&&tb[1]>=e.y0&&tb[2]<=e.x1&&tb[3]<=e.y1;
  let reuse=fits&&e.k===k;
  // On screen, a picture finer than needed (zooming out, up to 2.5 times) is kept: making it again redraws every stroke.
  // Zooming in, the old one is shown until zooming pauses, then one is made with a quarter to spare.
  if(fits&&!reuse&&slot==='screen'&&k<e.k&&k>=e.k/2.5){reuse=true;if(e.wait){clearTimeout(e.wait);e.wait=0;}}
  if(fits&&!reuse&&slot==='screen'&&k<e.k*2&&k>e.k/2){reuse=true;if(!e.wait)e.wait=setTimeout(()=>{e.wait=0;e.k=0;redraw();},180);}
  if(!reuse){
    const old=e;if(e&&e.wait)clearTimeout(e.wait);let st=null;e=artPics[slot][pk]=newPic(tb,slot==='screen'?k*1.25:k,key);e.pk=pk;touch(e);
    // a lot to draw on screen (zoomed in, or the tile outgrew its picture): the old picture stands in meanwhile
    if(slot==='screen'&&old&&old.key===key&&!live&&workOf(art,0,s)>ART_HEAVY){startJob(e,art,s,0,st=standIn(old,s));dropPic(old,st.cv);return e;}
    dropPic(old);
  }
  // what is drawn must still be the start of the list, else go back to the latest snapshot that is (or start again)
  let same=e.list===art?e.n:0;
  if(e.list!==art){const top=Math.min(e.n,art.length);while(same<top&&art[same]===e.list[same])same++;}
  if(same<e.n&&!(e.n===e.list.length&&patchUp(e,art,s,B))){
    const from=bestSnap(e,art,same);
    if(slot==='screen'&&!live&&workOf(art,from?from.n:0,s)>ART_HEAVY){startJob(e,art,s,from,standIn(e,s));return e;}
    backTo(e,art,same);
  }
  let i=e.n;while(i<art.length&&!art[i].g.live)i++;
  if(i>e.n)snapshot(e);
  drawRun(e.ctx,art,e.n,i,s,B);
  const grew=e.n!==i,was=e.live;e.n=i;e.list=art;e.live=false;if(grew)touch(e);
  for(let j=i;j<art.length;j++)if(art[j].s===s){e.live=true;break;}
  if(e.live){if(liveUpdate(e,art,i,s,B,grew))touch(e);}
  else{e.liveG=null;if(was)touch(e);}
  return e;
}
// Snapshots of a ready picture, so Undo, Redo and a change to some strokes redraw only the strokes after the nearest one
// instead of all of them. A few are kept per picture (the last three, and older ones spread out), fewer for big pictures.
const SNAP_PX=12e6;
function snapshot(e){
  if(!e.n)return;
  const W=e.canvas.width,H=e.canvas.height,most=Math.min(6,Math.floor(SNAP_PX/(W*H)));if(most<1)return;
  const snaps=e.snaps||(e.snaps=[]);if(snaps.length&&snaps[snaps.length-1].n===e.n&&snaps[snaps.length-1].list===e.list)return;
  let cv=null;
  while(snaps.length>=most){
    // drop the one (not among the last three) closest to the one before it, so the rest stay spread out
    let drop=0,gap=Infinity;for(let j=0;j<snaps.length-3;j++){const d=snaps[j].n-(j?snaps[j-1].n:0);if(d<gap){gap=d;drop=j;}}
    if(snaps.length<=3)drop=0;cv=snaps.splice(drop,1)[0].cv;
  }
  if(!cv)cv=document.createElement('canvas');if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  const x=cv.getContext('2d');x.clearRect(0,0,W,H);x.drawImage(e.canvas,0,0);
  snaps.push({n:e.n,list:e.list,cv});
}
// When some strokes were swapped for others (moved by a push or smoothing, or Undo/Redo of that), only the patches of the
// picture they covered or now cover are cleared, and only the strokes crossing those patches are drawn again there, in
// order. The picture is cut into 32 x 32 patches; past 60% of them it is quicker to start again (false).
// A stroke's patches come from its pieces' own boxes (a long wandering line touches few of the patches its whole box
// covers), worked out once per record and picture.
const PATCHES=32;
function recBoxesOf(g){
  if(g.k!=='fill')return boxesOf(g);
  const b=boxOf(g);return [[b[0]-1,b[1]-1,b[2]+1,b[3]+1]];
}
function picTiles(e,r,B){
  const memo=e.tiles||(e.tiles=new WeakMap());let t=memo.get(r);if(t)return t;
  const tw=e.canvas.width/PATCHES,th=e.canvas.height/PATCHES,out=new Set(),bs=recBoxesOf(r.g);
  for(const J of innerMaps()){const X=comp(B,comp(J,r.T));
    for(const g of bs){let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;
      for(let q=0;q<4;q++){const x=q&1?g[2]:g[0],y=q&2?g[3]:g[1],px=((X[0]*x+X[2]*y+X[4])-e.x0)*e.sc,py=((X[1]*x+X[3]*y+X[5])-e.y0)*e.sc;
        if(px<a)a=px;if(py<b)b=py;if(px>c)c=px;if(py>d)d=py;}
      const x0=Math.max(0,Math.floor((a-2)/tw)),y0=Math.max(0,Math.floor((b-2)/th)),x1=Math.min(PATCHES-1,Math.floor((c+2)/tw)),y1=Math.min(PATCHES-1,Math.floor((d+2)/th));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)out.add(y*PATCHES+x);}}
  t=Int16Array.from(out);memo.set(r,t);return t;
}
function patchUp(e,art,s,B){
  // strokes being moved by Select (P7) sit live at the end: the picture is patched up to them, and they go on the live layer
  let n0=art.length;while(n0>0&&art[n0-1].g.live)n0--;
  for(let j=0;j<n0;j++)if(art[j].g.live)return false;
  const full=art;if(n0<art.length)art=art.slice(0,n0);
  const was=new Set(e.list),now=new Set(art),TN=PATCHES,W=e.canvas.width,H=e.canvas.height,tw=W/TN,th=H/TN,dirty=new Uint8Array(TN*TN);
  let marked=0;const most=0.6*TN*TN;
  const mark=r=>{for(const i of picTiles(e,r,B))if(!dirty[i]){dirty[i]=1;marked++;}return marked>most;};
  for(const r of e.list)if(r.s===s&&!now.has(r)&&mark(r))return false;
  for(const r of art)if(r.s===s&&!was.has(r)&&mark(r))return false;
  // strokes that are all still there but in another order (I8 step 3: restacking objects): those between the first and the last
  // place that differ are drawn again
  {const A=e.list.filter(r=>now.has(r)),Q=art.filter(r=>was.has(r));let lo=0;while(lo<A.length&&A[lo]===Q[lo])lo++;
    if(lo<A.length){let hi=A.length-1;while(hi>lo&&A[hi]===Q[hi])hi--;
      for(let i=lo;i<=hi;i++){if(A[i].s===s&&mark(A[i]))return false;if(Q[i].s===s&&mark(Q[i]))return false;}}}
  if(marked){
    const hits=r=>{for(const i of picTiles(e,r,B))if(dirty[i])return true;return false;};
    const redo=art.filter(r=>r.s===s&&hits(r));
    if(redo.length>0.7*art.length)return false;
    const c=e.ctx,m=c.getTransform();
    c.save();c.setTransform(1,0,0,1,0,0);c.beginPath();
    for(let y=0;y<TN;y++)for(let x=0;x<TN;x++)if(dirty[y*TN+x])c.rect(Math.floor(x*tw),Math.floor(y*th),Math.ceil(tw)+1,Math.ceil(th)+1);
    c.clip();c.clearRect(0,0,W,H);c.setTransform(m);drawRun(c,redo,0,redo.length,s,B);c.restore();
  }
  e.n=art.length;e.list=full;touch(e);return true;
}
// Drawing a picture again in pieces. When a change means drawing many strokes again (letting go of a big push, a smoothing
// step, Undo of those, zooming in on a busy painting), the screen keeps showing a stand-in (the bent picture from the push,
// else the picture as it was) and the real one is drawn a few milliseconds at a time between frames, then swapped in, so
// the page does not freeze. Small changes, exports and anything the stroke being drawn needs are drawn at once as before.
const JOB_MS=6,artJobs=new Set();  // drawing time per frame
let jobTick=0,ART_HEAVY=12000;  // points to draw (tests lower it)
function workOf(art,from,s){
  let n=0;
  for(let i=from;i<art.length;i++){const r=art[i];if(r.s!==s)continue;const g=r.g;
    if(g.p)n+=g.p.length>>1;else if(g.loops)for(const l of g.loops)n+=l.length>>1;else n+=4;}
  return n*innerMaps().length;
}
// what to show meanwhile: the push's bent picture when it was made from this very picture, else the picture itself
function standIn(e,s){
  const b=bentPics[e.pk];
  if(b&&b.e===e&&b.n===e.n&&b.list===e.list){bentPics[e.pk]=null;return {cv:b.cv,x0:e.x0,y0:e.y0,x1:e.x1,y1:e.y1};}
  return {cv:e.live?e.shown:e.canvas,x0:e.x0,y0:e.y0,x1:e.x1,y1:e.y1};
}
function startJob(e,art,s,from,stand){
  const cv=document.createElement('canvas');cv.width=e.canvas.width;cv.height=e.canvas.height;
  const ctx2=cv.getContext('2d');if(from)ctx2.drawImage(from.cv,0,0);ctx2.setTransform(e.ctx.getTransform());
  if(stand.cv===e.canvas){const keep=document.createElement('canvas');keep.width=cv.width;keep.height=cv.height;keep.getContext('2d').drawImage(e.canvas,0,0);stand.cv=keep;}
  e.job={cv,ctx:ctx2,s,n:from?from.n:0,list:art};e.stand=stand;artJobs.add(e);touch(e);
  if(!jobTick)jobTick=requestAnimationFrame(runJobs);
}
// the list changed while drawing: keep what is drawn if it is still the start of the new list, else start from a snapshot
function steerJob(e,art,s){
  const j=e.job;if(j.list===art)return;
  // a push made while this was being drawn bent the stand-in: that bent picture stands in now
  const b=bentPics[e.pk];if(b&&b.e===e.standE){bentPics[e.pk]=null;e.stand={cv:b.cv,x0:e.stand.x0,y0:e.stand.y0,x1:e.stand.x1,y1:e.stand.y1};e.standE=null;}
  let same=0;const top=Math.min(j.n,art.length);while(same<top&&art[same]===j.list[same])same++;
  if(same<j.n){const from=bestSnap(e,art,same),c=j.ctx;c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,j.cv.width,j.cv.height);
    if(from)c.drawImage(from.cv,0,0);c.restore();j.n=from?from.n:0;}
  j.list=art;
}
function workJob(e,until){
  const j=e.job,art=j.list,B=Bm();let i=j.n;
  while(i<art.length&&!art[i].g.live){
    const g=art[i].g,recs=[];let m=i;for(;m<art.length&&art[m].g===g;m++)if(art[m].s===j.s)recs.push(art[m]);
    if(recs.length)drawGroup(j.ctx,recs,B);i=m;
    if(performance.now()>until)break;
  }
  j.n=i;if(i<art.length&&!art[i].g.live)return false;
  letGoCv(e.canvas);e.canvas=j.cv;e.ctx=j.ctx;e.n=i;e.list=art;e.tiles=null;e.live=false;e.liveG=null;dropJob(e);touch(e);return true;
}
function dropJob(e){
  if(e.job&&e.job.cv!==e.canvas)letGoCv(e.job.cv);if(e.stand&&e.stand.cv!==e.shown)letGoCv(e.stand.cv);
  e.job=null;e.stand=null;e.standE=null;artJobs.delete(e);}
// the stand-in dressed as a picture, for bending it during a push
function standPic(e){
  const st=e.stand;
  if(!e.standE||e.standE.canvas!==st.cv)e.standE={canvas:st.cv,x0:st.x0,y0:st.y0,x1:st.x1,y1:st.y1,sc:st.cv.width/(st.x1-st.x0),n:-1,list:null,live:false,pk:e.pk};
  return e.standE;
}
function runJobs(){
  jobTick=0;
  if(drag&&drag.kind==='push'){jobTick=requestAnimationFrame(runJobs);return;}  // wait: the push's frames come first
  const until=performance.now()+JOB_MS;let done=false;
  for(const e of artJobs){if(workJob(e,until))done=true;if(performance.now()>until)break;}
  if(done)redraw();
  if(artJobs.size)jobTick=requestAnimationFrame(runJobs);
}
// finish every picture being drawn (tests; anything that must see the final picture at once)
function artSettle(){for(const e of [...artJobs])workJob(e,Infinity);redraw();}
// the picture back to the strokes art[0..upTo): the latest snapshot that holds only those, else blank
function bestSnap(e,art,upTo){
  let best=null;
  for(const sn of e.snaps||[]){
    if(sn.n>upTo||(best&&sn.n<=best.n))continue;
    let ok=true;for(let m=sn.n-1;m>=0&&ok;m--)if(sn.list[m]!==art[m])ok=false;
    if(ok)best=sn;
  }
  return best;
}
function backTo(e,art,upTo){
  const best=bestSnap(e,art,upTo),c=e.ctx;c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,e.canvas.width,e.canvas.height);
  if(best)c.drawImage(best.cv,0,0);c.restore();e.n=best?best.n:0;touch(e);
}
// The stroke being drawn (the live records, all sharing one recipe) goes on its own solid layer, e.liveCv, a piece at a
// time: only points added since the last frame are drawn (a record that just joined is drawn whole). Lines and shapes
// that are remade on every move (rectangle, ellipse, straight line) are drawn again whole. e.shown = the ready picture
// with that layer laid on (see-through, or rubbing out for the eraser), made again only when something changed.
function partOf(g,from){
  if(g.mg)return g;  // a magic stroke's details depend on the whole path
  if(g.k==='line'){const a=Math.max(0,from-1),o={...g,p:g.p.slice(2*a)};if(g.ws)o.ws=g.ws.slice(a);if(g.cs)o.cs=g.cs.slice(a);return o;}
  if(g.k==='dots'){const o={...g,p:g.p.slice(2*from)};if(g.cs)o.cs=g.cs.slice(from);return o;}
  return g;
}
function liveUpdate(e,art,i,s,B,grew){
  const W=e.canvas.width,H=e.canvas.height,size=c=>{if(c.width!==W||c.height!==H){c.width=W;c.height=H;}return c;};
  if(!e.liveCv)e.liveCv=document.createElement('canvas');
  if(!e.shown)e.shown=document.createElement('canvas');
  size(e.liveCv);size(e.shown);
  const lc=e.liveCv.getContext('2d'),g=art[i].g,pat=g.mg==='pat',vine=g.mg==='vine'&&!g.fx,whole=(g.k!=='line'&&g.k!=='dots')||(!!g.mg&&!pat&&!vine);
  // several strokes at once (a selection being moved, P7): all drawn again each time, each with its own opacity; erasers
  // and soft edges wait until the strokes are let go
  for(let j=i+1;j<art.length;j++)if(art[j].g!==g){
    lc.setTransform(1,0,0,1,0,0);lc.clearRect(0,0,W,H);lc.setTransform(e.ctx.getTransform());e.liveG=null;
    for(let m=i;m<art.length;m++){const r=art[m],q=r.g;if(r.s!==s||q.e)continue;lc.globalAlpha=opOf(q);
      const qs=q.c&&q.c.length===9&&!q.gr?{...q,c:solidOf(q.c)}:q;for(const J of innerMaps())drawRec(lc,qs,comp(B,comp(J,r.T)),B);}
    lc.globalAlpha=1;e.shownFor=e.n;
    const sc=e.shown.getContext('2d');sc.setTransform(1,0,0,1,0,0);sc.globalAlpha=1;sc.globalCompositeOperation='source-over';
    sc.clearRect(0,0,W,H);sc.drawImage(e.canvas,0,0);sc.drawImage(e.liveCv,0,0);return true;
  }
  let changed=grew;
  if(e.liveG!==g||whole||e.liveW!==W||e.liveH!==H){
    lc.setTransform(1,0,0,1,0,0);lc.clearRect(0,0,W,H);e.liveG=g;e.liveW=W;e.liveH=H;e.drawnTo=new Map();e.patTo=new Map();e.vineNl=new Map();changed=true;
  }
  lc.setTransform(e.ctx.getTransform());
  const solid=g.c&&g.c.length===9&&!g.gr?{...g,c:solidOf(g.c)}:g;
  const n=pointsOf(g),todo=[];
  for(let j=i;j<art.length;j++){const r=art[j];if(r.s===s&&(e.drawnTo.get(r)||0)<n)todo.push(r);}
  if(todo.length){
    changed=true;
    if(g.cs){
      // records that joined late first catch up to the others, then the new pieces go on over all of them
      const F=Math.max(...todo.map(r=>e.drawnTo.get(r)||0));
      for(const r of todo){const f=e.drawnTo.get(r)||0;if(f<F)drawPieces(lc,solid,[r],B,f,F);}
      drawPieces(lc,solid,todo,B,F,n);
    }else for(const r of todo){
      if(vine){
        // a Vine: only the new bit of stem and the new leaves of each copy (vineNl: leaves drawn, per copy and mirror map)
        const nls=e.vineNl.get(r)||[],np=e.drawnTo.get(r)||0;let q=0;
        for(const J of innerMaps()){drawRec(lc,{...solid,lv:{np,nl:nls[q]||0}},comp(B,comp(J,r.T)),B);nls[q++]=vineParts.n;}
        e.vineNl.set(r,nls);continue;
      }
      // a pattern stroke: only the copies of its piece not drawn yet
      const part=pat?{...solid,pf:e.patTo.get(r)||0}:partOf(solid,e.drawnTo.get(r)||0);
      for(const J of innerMaps())drawRec(lc,part,comp(B,comp(J,r.T)),B);
      if(pat)e.patTo.set(r,patternParts.n);
    }
    for(const r of todo)e.drawnTo.set(r,n);
  }
  if(!changed&&e.shownFor===e.n)return false;
  e.shownFor=e.n;
  const sc=e.shown.getContext('2d');sc.setTransform(1,0,0,1,0,0);sc.globalAlpha=1;sc.globalCompositeOperation='source-over';
  sc.clearRect(0,0,W,H);sc.drawImage(e.canvas,0,0);
  if(g.e){sc.globalCompositeOperation='destination-out';sc.globalAlpha=g.op||1;}else sc.globalAlpha=opOf(g);
  if(g.fx&&!g.e){
    // P10: the stroke being drawn gets a lighter glow (one pass); the full one comes when it is let go
    const m=e.ctx.getTransform(),mine=art.slice(i).filter(r=>r.s===s);
    if(g.fx==='n'&&g.k==='line'&&!g.sf){
      // Neon while drawing a line (magic ones too): no blur, just a few wide faint lines along its centre line under it
      // (the owner's idea); the full glow comes when it is let go
      const a0=sc.globalAlpha;sc.setTransform(m);
      for(const [k,al] of neonEnvelope(g)){sc.globalAlpha=a0*al;const o=envRec(g,k);for(const r of mine)for(const J of innerMaps())drawRec(sc,o,comp(B,comp(J,r.T)),B);}
      // (a middle that melts: a few narrower lines instead of the crisp stroke; magic strokes just paler)
      if(g.fc!==undefined&&!g.mg)for(const k of [1.25,0.95,0.7,0.45]){sc.globalAlpha=a0*0.3*(1-g.fc);const o=envRec(g,k);for(const r of mine)for(const J of innerMaps())drawRec(sc,o,comp(B,comp(J,r.T)),B);}
      sc.setTransform(1,0,0,1,0,0);sc.globalAlpha=g.fc===undefined?a0:a0*(g.mg?0.5+0.5*g.fc:g.fc);sc.drawImage(e.liveCv,0,0);sc.globalAlpha=a0;
    }else{const b=pixBox(m,g,mine,B,W,H);if(b)fxLay(sc,e.liveCv,m,g,b,true,g.sf);}
    // the bright middle shows while drawing too
    const core=g.fx==='n'?neonCore(g,true):null;
    if(core){if(g.fc!==undefined)sc.globalAlpha*=0.5+0.5*g.fc;sc.setTransform(m);for(const r of mine)for(const J of innerMaps())drawRec(sc,core,comp(B,comp(J,r.T)),B);sc.setTransform(1,0,0,1,0,0);}
  }else if(g.sf){
    const m=e.ctx.getTransform(),b=pixBox(m,g,art.slice(i).filter(r=>r.s===s),B,W,H);
    if(b)blurLay(sc,e.liveCv,b,softPx(m,g));
  }else sc.drawImage(e.liveCv,0,0);
  sc.globalAlpha=1;sc.globalCompositeOperation='source-over';
  return true;
}
// Draw tile kind s's strokes; the canvas is set to the tile's own grid coordinates (and clipped to the tile).
function artDeco(c,s,slot,id=1){
  if(!artHas(s,id))return;
  const m=c.getTransform(),B=Bm(),k=Math.sqrt(Math.abs((m.a*m.d-m.b*m.c)/(B[0]*B[3]-B[1]*B[2])));
  const e=artPicture(s,k,slot,id);
  c.transform(...invA(B));c.imageSmoothingEnabled=true;
  // during a push drag the picture bends with the push (the strokes move when you let go)
  const bend=slot!=='x'&&drag&&drag.kind==='push'&&drag.field;
  if(e.job){const st=e.stand,pe=bend?standPic(e):null;c.drawImage(bend?bentPicture(pe,s,drag.field):st.cv,st.x0,st.y0,st.x1-st.x0,st.y1-st.y0);return;}
  c.drawImage(bend?bentPicture(e,s,drag.field):e.live?e.shown:e.canvas,e.x0,e.y0,e.x1-e.x0,e.y1-e.y0);
}

// Saved pictures draw the strokes fresh instead of from a ready picture: a copy's strokes go on a scratch picture just big
// enough for it (so they mix there as on screen), drawn in the export's own pixels and laid on without resampling, so lines
// are as sharp as the export allows. Copies facing the same way at the same fraction of a pixel look the same, so while a
// picture is being saved (freshCache, set by printCanvas, which also makes the pattern repeat in whole pixels) each such
// drawing is made once and reused. The canvas is set up as for artDeco (tile s's grid coordinates, clipped to the copy).
let freshCv=null,freshCache=null,freshPx=0;
const FRESH_PX=64e6;  // the most pixels kept for reuse during one save
function artFresh(c,s,id=1){
  if(!artHas(s,id))return;const art=layerArt(S.art,id);
  // (the canvas's own transform is left as it was: tileCanvas lays every layer on through the same one)
  const B=Bm();c.save();c.transform(...invA(B));const m=c.getTransform();c.restore();
  const b=tileBoxB(s,B),W=c.canvas.width,H=c.canvas.height;
  // the copy's box at this angle, placed at its fraction of a pixel (to 1/64)
  const ie=Math.floor(m.e),jf=Math.floor(m.f),fe=Math.round((m.e-ie)*64)/64,ff=Math.round((m.f-jf)*64)/64;
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const [x,y] of [[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]]){
    const px=m.a*x+m.c*y+fe,py=m.b*x+m.d*y+ff;if(px<x0)x0=px;if(py<y0)y0=py;if(px>x1)x1=px;if(py>y1)y1=py;}
  x0=Math.floor(x0)-2;y0=Math.floor(y0)-2;x1=Math.ceil(x1)+2;y1=Math.ceil(y1)+2;
  const draw=(t,ox,oy)=>{t.setTransform(m.a,m.b,m.c,m.d,fe-ox,ff-oy);t.imageSmoothingEnabled=true;drawRun(t,art,0,art.length,s,B);};
  const w=x1-x0,h=y1-y0;
  if(freshCache&&w*h<=4*W*H){
    const key=s+'|'+id+'|'+m.a.toFixed(6)+','+m.b.toFixed(6)+','+m.c.toFixed(6)+','+m.d.toFixed(6)+'|'+fe+','+ff;let hit=freshCache.get(key);
    if(!hit&&freshPx+w*h<=FRESH_PX){
      const t=document.createElement('canvas');t.width=w;t.height=h;draw(t.getContext('2d'),x0,y0);freshPx+=w*h;freshCache.set(key,hit=t);}
    if(hit){c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(hit,ie+x0,jf+y0);c.restore();return;}
  }
  // drawn for this copy alone, only the part on the canvas
  const cx0=Math.max(0,ie+x0),cy0=Math.max(0,jf+y0),cx1=Math.min(W,ie+x1),cy1=Math.min(H,jf+y1),cw=cx1-cx0,ch=cy1-cy0;if(cw<=0||ch<=0)return;
  if(!freshCv)freshCv=document.createElement('canvas');
  if(freshCv.width<cw||freshCv.height<ch){freshCv.width=Math.max(cw,freshCv.width);freshCv.height=Math.max(ch,freshCv.height);}
  const t=freshCv.getContext('2d');t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,freshCv.width,freshCv.height);
  draw(t,cx0-ie,cy0-jf);
  c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(freshCv,0,0,cw,ch,cx0,cy0,cw,ch);c.restore();
}

// tile kind s's strokes as a size x size picture of the same square the Old painting covers (-1.5N .. 2.5N); used by the
// checks (the SVG export writes real shapes since P1c, 08c)
function artLayerCanvas(s,size){
  const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),k=size/(4*S.N);
  x.setTransform(k,0,0,k,1.5*S.N*k,1.5*S.N*k);artDeco(x,s,'x');return c;
}

// ----- the painting tools -----
const SHAPE_TOOLS=['line','rect','ellipse','tri','ngon','star','round'];  // dragged shapes (the last four: 08i)
let hue=0;
const rainbowHex=()=>{hue=(hue+10)%360;return hslHex(hue,0.9,0.55);};
// how far a B-space length reaches in grid units (at most)
const gridReach=(B,w)=>{const Bi=invA(B);return w*(Math.hypot(Bi[0],Bi[1])+Math.hypot(Bi[2],Bi[3]))/2+1;};
// how far down a box of copies is followed: a tall strip's tile is higher than four tiles (02e)
const reachY=()=>G.strip?Math.max(G.H,4*S.N):4*S.N;
// every tile copy whose cells lie in a grid box, added to the map seen (key -> {s,t}); the new ones are returned
// (units: an optional set of lattice units already looked at, skipped, for many overlapping boxes)
function copiesIn(x0,y0,x1,y1,seen,units,pad=2){
  const fresh=[];x0=Math.floor(x0)-pad;y0=Math.floor(y0)-pad;x1=Math.min(Math.ceil(x1)+pad,x0+4*S.N);y1=Math.min(Math.ceil(y1)+pad,y0+reachY());
  if(G.fixed)return FIXED.copiesIn(x0,y0,x1,y1,seen);  // exact shapes (02d): the copies whose boxes meet the area
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    if(units){
      if(units.m){const i=(y-units.y0)*units.w+x-units.x0;if(units.m[i])continue;units.m[i]=1;}
      else{const u=pairKey(x,y);if(units.has(u))continue;units.add(u);}
    }
    // (while a selection is dragged the tile does not change, so each unit's copies are worked out once: unitOwners, 08e)
    if(unitOwners){
      const u=pairKey(x,y);let e=unitOwners.get(u);
      if(!e){e=[];for(const c of GRID.inUnit(x,y)){const o=owner(c[0],c[1]);if(G.strip&&!stripShown(o))continue;e.push(tileKey(o.s,o.t),o);}unitOwners.set(u,e);}
      for(let i=0;i<e.length;i+=2)if(!seen.has(e[i])){seen.set(e[i],e[i+1]);fresh.push(e[i+1]);}
      continue;
    }
    for(const c of GRID.inUnit(x,y)){
    const o=owner(c[0],c[1]);if(G.strip&&!stripShown(o))continue;const key=tileKey(o.s,o.t);if(!seen.has(key)){seen.set(key,o);fresh.push(o);}
  }}
  return fresh;
}
// the look chosen on the paint bar (P4): opacity for every kind but stamps; a soft edge for the Soft brush and the eraser
// exact shapes (02d): the paint mode in hand is written on the stroke ('f' Flow, 'm' Matching, 's' Spin; Inside is the plain one)
let paintMode='i';try{const v=localStorage.getItem('monotile-paintmode');if(v==='f'||v==='m'||v==='s')paintMode=v;}catch(e){}
const modeTag=rec=>{if(G.fixed&&paintMode!=='i')rec.pm=paintMode;return rec;};
function withLook(rec){
  modeTag(rec);const ly=paintLayer();if(ly>1)rec.ly=ly;
  const op=Math.round(val('op'))/100;if(op<1&&rec.k!=='stamp')rec.op=op;
  const sf=rec.k!=='line'?0:paintTool==='erase'?val('esoft')/100:paintTool==='pencil'&&brushStyle==='soft'?val('soft')/100:0;
  if(sf>0)rec.sf=sf;
  // P10: Neon or Metallic, from the bar (not the eraser, fill, pick or select)
  if(paintFx!=='flat'&&paintTool!=='erase'&&paintTool!=='fill'){rec.fx=paintFx==='neon'?'n':'m';rec.fs=r3(val('fxs')/100);if(paintFx==='neon'&&val('fxc')<100)rec.fc=r3(val('fxc')/100);}
  return rec;
}
// Steadiness (P4): the brush trails the pointer on a string and moves only once the pointer is further away than the string
// (up to STEADY_PX screen pixels), so a shaky hand draws a calm line. drag.lead is where the brush is.
const STEADY_PX=60;
// Every pen point (R4a, movesIn in 17): a middle point of a pointer move is kept only when it adds shape. Kept for merely being
// somewhere else, the hand's shake and the pixel staircase made lines ripple and pattern brushes break up. In screen pixels:
const PEN_TOL=1.2,PEN_MIN=3;   // how far off the straight line it must lie, and how near a kept neighbour it may be
const PEN_AVG=6;               // the shake is averaged out of a middle point over its neighbours no further than this
// screen points q with each middle one averaged with as many neighbours on both sides as lie within PEN_AVG of it (none
// where the points are far apart, so a sparse fast curve keeps its shape). The first and last points stay as they are.
function penSteady(q){
  const n=q.length,near=(i,j)=>Math.hypot(q[j][0]-q[i][0],q[j][1]-q[i][1])<=PEN_AVG;
  return q.map((p,i)=>{
    let x=p[0],y=p[1],h=1;
    for(;h<=i&&i+h<n&&near(i,i-h)&&near(i,i+h);h++){x+=q[i-h][0]+q[i+h][0];y+=q[i-h][1]+q[i+h][1];}
    return [x/(2*h-1),y/(2*h-1)];
  });
}
// q = points from the last kept one to the move's last one; w = their widths (or none), wTol = a width difference too small
// to tell. The indices to keep, in order: never 0, always the last. (Ramer-Douglas-Peucker on this short list, as in thinPath.)
function penKeep(q,w,wTol){
  const out=[],n=q.length;
  const split=(a,b)=>{
    const [ax,ay]=q[a],dx=q[b][0]-ax,dy=q[b][1]-ay,L2=dx*dx+dy*dy;let worst=1,at=-1;
    for(let i=a+1;i<b;i++){
      const x=q[i][0]-ax,y=q[i][1]-ay;
      if(Math.hypot(x,y)<PEN_MIN||Math.hypot(x-dx,y-dy)<PEN_MIN)continue;
      const t=L2?Math.max(0,Math.min(1,(x*dx+y*dy)/L2)):(i-a)/(b-a);
      let d=Math.hypot(x-t*dx,y-t*dy)/PEN_TOL;
      if(w){const v=w[a]+(w[b]-w[a])*t;d=Math.max(d,Math.abs(w[i]-v)/Math.max(0.04*v,wTol));}
      if(d>worst){worst=d;at=i;}
    }
    if(at<0)out.push(b);else{split(a,at);split(at,b);}
  };
  if(n>1)split(0,n-1);
  return out;
}
function steadied(g){
  const L=val('steady')/100*STEADY_PX;if(!L||!drag.lead)return g;
  const M=drag.M,a=P(M,...drag.lead),b=P(M,...g),d=Math.hypot(b[0]-a[0],b[1]-a[1]);if(d<=L)return null;
  const t=(d-L)/d;return drag.lead=toGridM(M,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);
}
// Start a stroke (drag.art): its recipe, and one record per tile copy it has touched so far
function strokeBegin(g){drag.art={g,seen:new Map(),recs:[]};g.live=true;}
// the stroke now also covers this grid box (already widened by the brush)
function strokeReach(x0,y0,x1,y1){
  const a=drag.art;
  if(G.fixed){  // exact shapes (02d): the paint mode (a.g.pm) says which records
    const n=a.recs.length;for(const r of FIXED.reach(a,x0,y0,x1,y1))a.recs.push({s:r.s,T:r.T,g:a.g});
    if(a.recs.length>n||S.art===drag.start.art)S.art=drag.start.art.concat(a.recs);
    return;
  }
  const fresh=copiesIn(x0,y0,x1,y1,a.seen);
  for(const o of fresh)a.recs.push({s:o.s,T:inv(o.t),g:a.g});
  if(fresh.length||S.art===drag.start.art)S.art=drag.start.art.concat(a.recs);
}
// a stroke made in one go (fill, stamp, or the latest preview of a line or shape): it replaces any earlier preview
function strokeOnce(g,box){
  drag.art=null;S.art=drag.start.art;strokeBegin(g);g.live=!SHAPE_TOOLS.includes(paintTool)?false:true;
  strokeReach(...box);
}
// screen point -> grid, and screen vectors -> B-space, with the matrix the stroke started with
const toGridM=(M,x,y)=>{const det=M.a*M.d-M.b*M.c,X=x-M.e,Y=y-M.f;return [(M.d*X-M.c*Y)/det,(-M.b*X+M.a*Y)/det];};
function screenFrame(M,ux,uy,vx,vy){
  const B=Bm(),det=M.a*M.d-M.b*M.c,lin=(x,y)=>{const gx=(M.d*x-M.c*y)/det,gy=(-M.b*x+M.a*y)/det;return [B[0]*gx+B[2]*gy,B[1]*gx+B[3]*gy];};
  const a=lin(ux,uy),b=lin(vx,vy);return [a[0],a[1],b[0],b[1]];
}
function paintDown(g){
  if(paintTool==='select'){selDown(g);return;}  // P7 (08e)
  if(G.strip&&(paintTool==='pick'||paintTool==='fill'||paintTool==='thread'||paintTool==='text')&&ownerAt(g[0],g[1]).s===AIR){say(STRIP_EMPTY);drag=null;return;}   // nothing to pick up or fill in the air (02e)
  if(paintTool==='thread'){threadAt(g);drag=null;return;}  // P11 (08f)
  if(paintTool==='pick'){setInk(pickAt(g));setPaintTool(beforePick);if(pickFor==='stop'){pickFor=null;gradTakesInk(ink);}drag=null;return;}
  // the layer in use (P5): the Old painting only takes the eraser; a hidden layer takes nothing
  const ly=paintLayer();
  if(ly===0&&paintTool!=='erase'){say('The Old painting can only be rubbed out. Pick another layer to paint on (Layers, in the Colours panel).');drag=null;return;}
  if(ly===0){drag.art=null;drag.oldOnly=true;legacyErase(g,g);return;}
  if(layerById(ly).hide){say('The layer you paint on is hidden. Show it (the eye, in Layers) or pick another layer.');drag=null;return;}
  const M=drag.M,rb=$('rainbow').checked,B=Bm(),w=brushPx(M)/M.s;
  drag.ink=paintTool==='erase'?'#000000':rb?rainbowHex():ink;
  if(paintTool==='poly'){cornersDown(g);return;}  // I8: Corners, a click for each (08i)
  // the handles of the last gradient fill (P6.5) are picked before a new fill
  if(paintTool==='fill'&&fillKind==='gradient'&&guides&&gradEditable()){const h=gradHandleAt(spiralOn()&&spiral.kind==='solid'&&drag.spAt||PT(drag.M,...g));if(h){gradPickHandle(h);drag.gh=h;return;}}
  // a press that belongs to the double press that opened an older gradient again (a quick click then a double-click is
  // three presses, the last landing after Select has handed over to Fill) is not a new fill (I16b)
  if(paintTool==='fill'&&gradReopenTap){const q=PT(drag.M,...g),t=gradReopenTap;gradReopenTap=null;
    if(performance.now()-t.t<500&&Math.hypot(q[0]-t.p[0],q[1]-t.p[1])<=10)return;}
  if(paintTool==='fill'){fillAt(g,drag.ink);letGoCv(fillCv);letGoCv(fillLy);return;}
  if(paintTool==='stamp'){stampAt(g);return;}
  if(paintTool==='text'){drag.text=g;return;}  // 08l: the window opens when the press ends
  if(ownStamp()){ownStampAt(g);return;}
  if(SHAPE_TOOLS.includes(paintTool)){shapeTo(g);return;}
  if(paintTool==='spray'){strokeBegin(withLook({k:'dots',c:drag.ink,r:Math.max(1.5,M.s*0.35)/M.s,p:[],...(rb?{cs:[]}:{})}));sprayAt(g);return;}
  // pencil and eraser: a line, one point per move
  const rec=withLook({k:'line',c:drag.ink,w,p:[g[0],g[1]],ws:[w],...(rb&&paintTool==='pencil'?{cs:[drag.ink]}:{}),...(paintTool==='erase'?{e:1}:{}),
    ...(paintTool==='vine'?{mg:paintTool,sd:Math.floor(Math.random()*4294967296)}:{}),
    ...(paintTool==='pattern'&&curBrush?{mg:'pat',pb:curBrush,sd:Math.floor(Math.random()*4294967296)}:{})});
  drag.lead=g;drag.penE=val('pen');strokeBegin(rec);const m=gridReach(B,reachW(rec,w));strokeReach(g[0]-m,g[1]-m,g[0]+m,g[1]+m);
  if(rubsOld())legacyErase(g,g);
  holdWatch(g);
}
// with one layer the eraser also rubs out the Old painting, as it always did; with more, only the layer in use (P5)
const rubsOld=()=>paintTool==='erase'&&drag.start.paint.some(Boolean)&&layersOf(S).length===1;
// mid: not the last point of its pointer move; later: not the first (see movesIn, 17)
function paintMove(g,mid,later){
  if(drag.sel){selMove(g);return;}
  if(drag.oldOnly&&paintTool==='erase'){legacyErase(drag.last,g);drag.last=g;return;}
  if(drag.gh){gradHandleMove(g);return;}
  if(drag.grad){gradTo(g);return;}
  if(!drag.art&&DRAG_SHAPES.includes(paintTool)){shapeTo(g);return;}  // I8: a corner shape starts once the drag has some size
  if(!drag.art||paintTool==='fill'||paintTool==='stamp')return;
  if(drag.own){ownStampAt(g);return;}
  if(SHAPE_TOOLS.includes(paintTool)){shapeTo(g);return;}
  const rb=$('rainbow').checked&&paintTool!=='erase';
  if(rb&&!later)drag.ink=rainbowHex();   // one colour step a move, however many points it has
  if(paintTool==='spray'){sprayAt(g);return;}
  if(drag.straight){if(drag.straight==='line'&&!mid)straightTo(g);return;}  // P8: straightened; a line's end still follows
  holdWatch(g);
  g=steadied(g);
  const r=drag.art.g,M=drag.M,move=drag.move||(drag.move=[]);   // this pointer move's points, stored when its last one is in
  if(g){
    const l=move.length?move[move.length-1].g:drag.last;
    // P9j: a size changed mid-stroke (wheel, [ ]) is eased in over the next few brush widths, so the line swells smoothly
    // (pen pressure still acts straight away; with the size unchanged, nothing differs)
    if(drag.penE!==undefined&&drag.penE!==val('pen')){const a=P(M,...l),b=P(M,...g),d=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.min(1,d/Math.max(6,1.5*val('pen')*bu()*M.s));
      drag.penE+=(val('pen')-drag.penE)*t;if(Math.abs(drag.penE-val('pen'))<0.01)drag.penE=val('pen');}
    move.push({g,w:Math.max(1,(drag.penE??val('pen'))*bu()*M.s*pressure)/M.s,c:drag.ink});
  }
  if(mid||!move.length)return;
  drag.move=null;
  if(move.length<2){strokeTo(r,move[0]);return;}
  const all=[{g:drag.last,w:r.ws[r.ws.length-1]},...move],q=penSteady(all.map(o=>P(M,...o.g))),last=all.length-1;
  for(const i of penKeep(q,all.map(o=>o.w),0.33/M.s))strokeTo(r,i<last?{...all[i],g:toGridM(M,...q[i])}:all[i]);
}
// the freehand stroke goes on to point o = {g, w: width, c: colour}
function strokeTo(r,{g,w,c}){
  const l=drag.last,m=gridReach(Bm(),reachW(r,w));
  r.p.push(g[0],g[1]);r.ws.push(w);if(r.cs)r.cs.push(c);
  strokeReach(Math.min(l[0],g[0])-m,Math.min(l[1],g[1])-m,Math.max(l[0],g[0])+m,Math.max(l[1],g[1])+m);
  if(rubsOld())legacyErase(l,g);
  drag.last=g;
}
// P9j: the size changed while drawing (wheel or [ ]). A line held still swells (or shrinks) where it is: the same point again,
// at the new size; a slider move during a still hold also keeps Hold to straighten from firing.
// (keys only stop the straightening: their bigger step is eased in as the pointer moves on)
function sizeBump(still=true){
  if(!drag||drag.kind!=='draw'||!drag.art)return;
  clearTimeout(drag.holdT);drag.hold=null;if(!still)return;
  const r=drag.art.g;if(r.k!=='line'||!r.ws||drag.straight||!drag.last)return;
  const M=drag.M,l=drag.last;drag.penE=val('pen');const w=Math.max(1,val('pen')*bu()*M.s*pressure)/M.s,m=gridReach(Bm(),reachW(r,w));
  r.p.push(l[0],l[1]);r.ws.push(w);if(r.cs)r.cs.push(drag.ink);
  strokeReach(l[0]-m,l[1]-m,l[0]+m,l[1]+m);redraw();
}
// P9j: the size slider by a factor (wheel, Ctrl+drag), kept to its range
function penBy(f){setSlider('pen',Math.min(6,Math.max(0.3,Math.round(val('pen')*f*100)/100)));}
function sprayAt(g){
  const M=drag.M,b=P(M,...g),R=brushPx(M)*2,r=drag.art.g;
  const n=Math.max(1,Math.round(14*val('density')/100));
  for(let i=0;i<n;i++){const d=R*Math.sqrt(Math.random()),q=Math.random()*7,p=toGridM(M,b[0]+d*Math.cos(q),b[1]+d*Math.sin(q));r.p.push(p[0],p[1]);if(r.cs)r.cs.push(drag.ink);}
  const m=gridReach(Bm(),2*brushPx(M)/M.s+2*r.r+fxReach(r,2*r.r));strokeReach(g[0]-m,g[1]-m,g[0]+m,g[1]+m);
}
// line, rectangle or ellipse from where the drag started to g (made again on every move)
function shapeTo(g){
  if(DRAG_SHAPES.includes(paintTool)){cornerTo(g);return;}  // I8: shapes made of corners (08i)
  const M=drag.M,from=drag.from,w=brushPx(M)/M.s,B=Bm(),m=gridReach(B,w),box=[Math.min(from[0],g[0])-m,Math.min(from[1],g[1])-m,Math.max(from[0],g[0])+m,Math.max(from[1],g[1])+m];
  let rec;
  if(paintTool==='line')rec=withLook({k:'line',c:drag.ink,w,p:[from[0],from[1],g[0],g[1]]});
  else{
    const a=P(M,...from),b=P(M,...g),o=toGridM(M,(a[0]+b[0])/2,(a[1]+b[1])/2);
    rec=withLook({k:paintTool,c:drag.ink,w,f:$('filled').checked,o,F:screenFrame(M,Math.abs(b[0]-a[0])/2,0,0,Math.abs(b[1]-a[1])/2)});
  }
  strokeOnce(rec,box);
}
// ----- P8: hold still at the end of a brush stroke to straighten it -----
// A line if the stroke ends away from where it started, else an ellipse (a circle when nearly round), fitted to the stroke.
const HOLD_MS=600,HOLD_PX=5;
const straightOn=()=>$('straighten').checked;
function holdWatch(g){
  if(!straightOn()||(paintTool!=='pencil'&&paintTool!=='erase')||!drag.art)return;
  const at=P(drag.M,...g),h=drag.hold;
  if(h&&Math.hypot(at[0]-h.at[0],at[1]-h.at[1])<HOLD_PX){h.g=g;return;}   // (a small creep still counts as held, but the line ends where the pointer is now)
  clearTimeout(drag.holdT);const d=drag;drag.hold={at,g};
  drag.holdT=setTimeout(()=>{
    if(drag!==d||!d.art||d.straight||!straightOn()||!straighten())return;   // the switch (or its key) may have gone off since
    redraw();const k=keyWords('straighten');touchTip('straight',`Straightened, because you held still. ${k?k+' turns':'A switch in Settings turns'} this on and off.`);
  },HOLD_MS);
}
// the look of the stroke kept for its straightened shape
function straightLook(r,k){const o={};for(const key of ['ly','op','e','fx','fs','fc'])if(r[key]!==undefined)o[key]=r[key];if(k==='line'&&r.sf)o.sf=r.sf;return o;}
function straighten(){
  const r=drag.art.g,M=drag.M;if(r.k!=='line'||rubsOld())return false;
  const pts=[];for(let i=0;i<r.p.length;i+=2)pts.push(P(M,r.p[i],r.p[i+1]));pts.push(drag.hold.at);
  let len=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(let i=0;i<pts.length;i++){const q=pts[i];if(i)len+=Math.hypot(q[0]-pts[i-1][0],q[1]-pts[i-1][1]);
    if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}
  const D=Math.hypot(x1-x0,y1-y0),f=pts[0],l=pts[pts.length-1];if(len<24||D<12)return false;
  const w=r.ws?r.ws.reduce((a,v)=>v>a?v:a,0):r.w,c=r.cs?r.cs[0]:r.c;
  drag.straightW=w;drag.straightC=c;
  if(Math.hypot(l[0]-f[0],l[1]-f[1])<0.3*D&&len>1.8*D){
    if(r.e)return false;  // the eraser only straightens into lines
    // an ellipse through the middle of the stroke, its axes from the spread of the points (each piece weighed by its length)
    let W=0,cx=0,cy=0;const seg=[];
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,L];seg.push(m);W+=L;cx+=m[0]*L;cy+=m[1]*L;}
    cx/=W;cy/=W;let sxx=0,syy=0,sxy=0;
    for(const [x,y,L] of seg){sxx+=(x-cx)*(x-cx)*L;syy+=(y-cy)*(y-cy)*L;sxy+=(x-cx)*(y-cy)*L;}
    sxx/=W;syy/=W;sxy/=W;
    const q=0.5*Math.atan2(2*sxy,sxx-syy),tr=(sxx+syy)/2,dd=Math.sqrt(((sxx-syy)/2)**2+sxy*sxy);
    let r1=Math.sqrt(2*(tr+dd)),r2=Math.sqrt(2*Math.max(0,tr-dd));
    if(r2>0.8*r1)r1=r2=(r1+r2)/2;
    const co=Math.cos(q),si=Math.sin(q),hx=Math.hypot(r1*co,r2*si),hy=Math.hypot(r1*si,r2*co);
    const rec={k:'ellipse',c,w,f:false,o:toGridM(M,cx,cy),F:screenFrame(M,r1*co,r1*si,-r2*si,r2*co),...straightLook(r,'ellipse')};
    const cs=[[cx-hx,cy-hy],[cx+hx,cy-hy],[cx-hx,cy+hy],[cx+hx,cy+hy]].map(p=>toGridM(M,...p)),m=gridReach(Bm(),w);
    strokeOnce(rec,[Math.min(...cs.map(p=>p[0]))-m,Math.min(...cs.map(p=>p[1]))-m,Math.max(...cs.map(p=>p[0]))+m,Math.max(...cs.map(p=>p[1]))+m]);
    drag.art.g.live=true;drag.straight='ellipse';
  }else{
    drag.straightFrom=[r.p[0],r.p[1]];drag.straightLook=straightLook(r,'line');drag.straight='line';straightTo(drag.hold.g);
  }
  return true;
}
// a straightened line from where the stroke started to g
function straightTo(g){
  const a=drag.straightFrom,w=drag.straightW,m=gridReach(Bm(),w);
  const rec={k:'line',c:drag.straightC,w,p:[a[0],a[1],g[0],g[1]],...drag.straightLook};
  strokeOnce(rec,[Math.min(a[0],g[0])-m,Math.min(a[1],g[1])-m,Math.max(a[0],g[0])+m,Math.max(a[1],g[1])+m]);drag.art.g.live=true;
}
// ----- P8: the freehand shape: drawn like a brush stroke, closed on letting go (filled, or an outline) -----
function freeClose(d){
  const g=d.art.g;let rec=null;
  if(g.p.length>=6){
    const c=g.cs?g.cs[0]:g.c,look={};for(const key of ['ly','op'])if(g[key]!==undefined)look[key]=g[key];
    if($('filled').checked)rec={k:'fill',c,loops:[g.p.slice()],...look};
    else{const w=g.ws?g.ws.reduce((a,v)=>v>a?v:a,0):g.w;for(const key of ['fx','fs','fc'])if(g[key]!==undefined)look[key]=g[key];rec={k:'line',c,w,p:g.p.concat([g.p[0],g.p[1]]),...look};}
  }
  if(!rec){S.art=d.start.art;d.art=null;return;}
  rec.live=true;d.art={g:rec,recs:recordsFor(rec)};S.art=d.start.art.concat(d.art.recs);
}
function stampAt(g){
  const M=drag.M,r=Math.max(8,val('pen')*bu()*M.s*3.5),kind=$('stampKind').value,m=gridReach(Bm(),1.3*r/M.s);
  const rec=modeTag({k:'stamp',kind,c:drag.ink,o:g.map(r3),F:screenFrame(M,r,0,0,r).map(r3),a:kind==='eye'?r3(Math.random()*7):0});
  strokeOnce(rec,[g[0]-m,g[1]-m,g[0]+m,g[1]+m]);
}
// A stamp of your own (17f): a pattern brush with `one`, placed as a single copy by a click, upright on the screen. It is
// painted as a pattern stroke too short to repeat (its direction is the stamp's), so it saves, moves and exports like one.
// Dragging away from the click turns it to face the pointer.
const OWN_SIZE=7;  // brush sizes to a stamp's height, as the ready stamps
function ownStamp(){return paintTool==='pattern'&&!!curBrush&&curBrush.one===true;}
function ownStampAt(g){
  const M=drag.M,w=Math.max(16,val('pen')*bu()*M.s*OWN_SIZE)/M.s,a=P(M,...drag.from),b=P(M,...g),dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
  const u=d>14?[dx/d,dy/d]:[1,0];if(drag.own===u.join())return;drag.own=u.join();
  const L=0.3*curBrush.len*w*M.s,e=toGridM(M,a[0]+u[0]*L,a[1]+u[1]*L),o=drag.from;
  const rec=withLook({k:'line',c:drag.ink,w,p:[o[0],o[1],e[0],e[1]],mg:'pat',pb:curBrush,sd:0}),m=gridReach(Bm(),reachW(rec,w));
  strokeOnce(rec,[o[0]-m,o[1]-m,o[0]+m,o[1]+m]);drag.art.g.live=true;
}
// The end of a stroke: the recipe is settled (rounded as saved, so a reopened design is exactly the same)
function paintUp(d){
  if(d.sel){selUp(d);return;}
  if(d.text){textTap(d.text,d.M);return;}  // 08l
  clearTimeout(d.holdT);
  if(paintTool==='free'&&d.art&&!d.oldOnly)freeClose(d);
  const a=d.art;if(!a)return;d.art=null;const g=a.g;delete g.live;
  for(const key of ['p','ws']){if(g[key])g[key]=g[key].map(r3);}
  if(g.ws){if(g.ws.every(v=>v===g.ws[0]))g.w=g.ws[0];else g.w=g.ws.reduce((a,v)=>v>a?v:a,0);if(g.ws.every(v=>v===g.ws[0]))delete g.ws;}
  if(g.cs&&g.cs.every(c=>c===g.cs[0])){g.c=g.cs[0];delete g.cs;}
  for(const key of ['w','r','a','op','sf','sh'])if(typeof g[key]==='number')g[key]=r3(g[key]);
  for(const key of ['o','F'])if(g[key])g[key]=g[key].map(r3);
  if(g.loops)g.loops=g.loops.map(l=>l.map(r3));
  if(g.gr)g.gr=g.gr.map(r3);
  if(g.st)g.st=g.st.map(([f,c])=>[r3(f),c]);if(g.md)g.md=g.md.map(r3);
  if(g.gr&&(d.grad||d.gh)){if(d.grad){lastGrad={t:d.grad.t,s:d.grad.s};gradPin=false;}gradOwn(g);showGradBox();}  // P6.5: the gradient its handles reshape
  if(!a.recs.length)S.art=d.start.art;
  if(g.mg)showMagicBox();  // P9g: the box now reshapes this stroke
}

// ----- pick: the colour under the pointer -----
let hitCtx=null;
function hitRec(g,X,B,q,ink){   // ink: words count only on a letter (the colour picker), else anywhere in their box (Select)
  const col=i=>g.e?'erased':g.cs?g.cs[i]:g.c,near=(a,b,r)=>{
    const vx=b[0]-a[0],vy=b[1]-a[1],L=vx*vx+vy*vy,t=L?Math.max(0,Math.min(1,((q[0]-a[0])*vx+(q[1]-a[1])*vy)/L)):0;
    return Math.hypot(q[0]-a[0]-t*vx,q[1]-a[1]-t*vy)<=r;};
  const pt=(p,i)=>[X[0]*p[i]+X[2]*p[i+1]+X[4],X[1]*p[i]+X[3]*p[i+1]+X[5]];
  if(g.k==='line'){const n=g.p.length>>1;for(let i=n-1;i>=0;i--){const b=pt(g.p,2*i),a=i?pt(g.p,2*i-2):b;if(near(a,b,(g.ws?g.ws[i]:g.w)/2))return col(i);}return null;}
  if(g.k==='dots'){const n=g.p.length>>1;for(let i=n-1;i>=0;i--){const b=pt(g.p,2*i);if(Math.hypot(b[0]-q[0],b[1]-q[1])<=g.r)return col(i);}return null;}
  if(!hitCtx)hitCtx=document.createElement('canvas').getContext('2d');
  const h=hitCtx;h.setTransform(1,0,0,1,0,0);h.lineCap=h.lineJoin='round';
  if(g.k==='fill')return h.isPointInPath(fillPath(g,X),q[0],q[1],'evenodd')?g.gr?gradAt(g,X,q):col(0):null;
  const m=frameOf(g,X,B),det=m.a*m.d-m.b*m.c,dx=q[0]-m.e,dy=q[1]-m.f,u=[(m.d*dx-m.c*dy)/det,(-m.b*dx+m.a*dy)/det];
  if(g.k==='photo')return photoSample(g,u);  // 08k
  if(g.k==='text')return Math.abs(u[0])<=1&&Math.abs(u[1])<=1&&(!ink||textInkAt(g,m,q))?col(0):null;  // 08l
  if(g.k==='stamp'){
    if(g.kind==='eye'){if(Math.hypot(u[0]-Math.cos(g.a)*0.3,u[1]-Math.sin(g.a)*0.3)<=0.42)return '#000000';const d=Math.hypot(u[0],u[1]);return d<=0.85?'#ffffff':d<=1?'#000000':null;}
    const path=placed(UNIT[g.kind],m);
    if(g.kind==='smile'){h.lineWidth=0.22*Math.sqrt(Math.abs(det));return h.isPointInStroke(path,q[0],q[1])?col(0):null;}
    return h.isPointInPath(path,q[0],q[1])?col(0):null;
  }
  const path=placed(UNIT[g.k],m);h.lineWidth=g.w;
  return (g.f&&h.isPointInPath(path,q[0],q[1]))||h.isPointInStroke(path,q[0],q[1])?col(0):null;
}
// the newest stroke under the point (an eraser stroke there means what was under it is gone), else the Old painting,
// else the tile's own colour
function pickAt(g){
  const o=ownerAt(g[0],g[1]),B=Bm(),t=ap(inv(o.t),g[0],g[1]),q=[B[0]*t[0]+B[2]*t[1],B[1]*t[0]+B[3]*t[1]],Ls=shownLayers();
  // the shown layers from the top down; an eraser stroke on a layer lets it look at the layers below (P5)
  for(let li=Ls.length-1;li>=0;li--){
    const la=layerArt(S.art,Ls[li].id);
    find:for(let i=la.length-1;i>=0;i--){const r=la[i];if(r.s!==o.s)continue;
      for(const J of innerMaps()){const hit=hitRec(r.g,comp(B,comp(J,r.T)),B,q,true);if(hit){if(hit==='erased')break find;return hit;}}}
  }
  const {s,t:tt,i}=probe(g),v=i>=0&&S.paint[s]&&!oldOf(S).hide?S.paint[s][i]:0;
  return v?pal[v]:(spdInkAt(s,tt)||colour(s,tt)).toLowerCase();
}

// ----- fill: worked out on pixels when you click, then kept as an outline -----
// The tile's art is drawn on a scratch canvas in its own B-space; the area of similar colour around the click (inside the
// tile, stopping at your lines) is traced into outlines, so the fill stays sharp and later moves with the tile.
let fillCv=null,fillLy=null;
// how different a pixel's colour (0-255 per channel, with see-through) may be and still be filled: the Tolerance slider
// (P6), 25% = 64 as before, 100% = everything inside the tile (finer steps at the low end)
const fillTol=()=>512*Math.pow(val('tol')/100,1.5);
// R2 batch C item 10: the windows Fill looks in first, as halves of the picture's larger side (then the whole picture)
const FILL_WINDOWS=[0.15];let fillWindow=true;
// does a record, drawn with mirror image J, reach the part (B-space box) being looked at? Conservative: a box round each piece
// of its recipe (boxesOf)
const fillBoxes=new WeakMap();
function fillReach(B,bx0,by0,bx1,by1){
  return (r,J)=>{
    let bs=fillBoxes.get(r.g);if(!bs){bs=boxesOf(r.g);fillBoxes.set(r.g,bs);}
    const X=comp(B,comp(J,r.T)),a=Math.abs(X[0]),b=Math.abs(X[2]),c=Math.abs(X[1]),d=Math.abs(X[3]);
    for(const q of bs){
      const cx=(q[0]+q[2])/2,cy=(q[1]+q[3])/2,hx=(q[2]-q[0])/2,hy=(q[3]-q[1])/2;
      if(!(cx===cx&&cy===cy&&hx===hx&&hy===hy))return true;
      const px=X[0]*cx+X[2]*cy+X[4],py=X[1]*cx+X[3]*cy+X[5],ex=a*hx+b*hy,ey=c*hx+d*hy;
      if(!(px+ex<bx0||px-ex>bx1||py+ey<by0||py-ey>by1))return true;
    }
    return false;
  };
}
// The other lines the slider Smooth edges can draw for tile s (its least and most). A bucket fill that meets the edge is
// poured out to the furthest of them, so it still meets the edge when the slider moves; the tile trims the rest.
// Exact shapes and a curve in use have one line only.
function reachLoops(s){return G.fixed||S.curve?[]:[outline(s,0),outline(s,+$('smooth').max)];}
// Outlines of the pixel region R (from x0,y0 in B-space, k pixels to the unit), as a recipe's loops
function regionLoops(R,W,H,x0,y0,k,Bi){
  return traceRegion(R,W,H).map(l=>{const out=[];for(let i=0;i<l.length;i+=2){const bx=x0+(l[i]+0.5)/k,by=y0+(l[i+1]+0.5)/k;out.push(r3(Bi[0]*bx+Bi[2]*by),r3(Bi[1]*bx+Bi[3]*by));}return out;});
}
// The area R found inside the tile, carried out past its edge as far as the lines in "reach" go: a pixel outside takes
// after the tile's pixel nearest to it, so half a tile filled stays half. Only pixels outside the tile are added.
// The same pixel grid with more round it: {R, W, H, x0, y0}.
function pourPast(R,inside,W,H,x0,y0,k,B,reach){
  let x1=x0,y1=y0,x2=x0+W/k,y2=y0+H/k;
  for(const o of reach)for(const l of o)for(const p of l.pts){const x=B[0]*p[0]+B[2]*p[1],y=B[1]*p[0]+B[3]*p[1];
    if(x<x1)x1=x;if(x>x2)x2=x;if(y<y1)y1=y;if(y>y2)y2=y;}
  const L=Math.ceil((x0-x1)*k)+3,T=Math.ceil((y0-y1)*k)+3,V=L+Math.max(W,Math.ceil((x2-x0)*k)+3),Z=T+Math.max(H,Math.ceil((y2-y0)*k)+3);
  fillCv.width=V;fillCv.height=Z;
  const x=fillCv.getContext('2d',{willReadFrequently:true});
  x.setTransform(k,0,0,k,L-x0*k,T-y0*k);x.transform(B[0],B[1],B[2],B[3],0,0);x.fillStyle=x.strokeStyle='#000';
  const Bi=invA(B);x.lineWidth=3/k*Math.hypot(Bi[0],Bi[1]);x.lineJoin='round';
  for(const o of reach){const p=pathOf(o.map(l=>l.pts));x.fill(p);x.stroke(p);}
  const may=x.getImageData(0,0,V,Z).data,R2=new Uint8Array(V*Z),tile=new Uint8Array(V*Z),seen=new Uint8Array(V*Z);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const at=(j+T)*V+i+L;R2[at]=R[j*W+i];tile[at]=seen[at]=inside[j*W+i];}
  let q=[];for(let i=0;i<V*Z;i++)if(tile[i])q.push(i);
  const from=new Uint8Array(V*Z);for(const i of q)from[i]=R2[i];
  while(q.length){const next=[];for(const i of q){const X=i%V;for(const n of [X?i-1:-1,X<V-1?i+1:-1,i-V,i+V])
    if(n>=0&&n<V*Z&&!seen[n]&&may[4*n+3]>127){seen[n]=1;from[n]=from[i];if(from[n])R2[n]=1;next.push(n);}}q=next;}
  return {R:R2,W:V,H:Z,x0:x0-L/k,y0:y0-T/k};
}
function fillAt(g,c){
  const o=ownerAt(g[0],g[1]),s=o.s,B=Bm(),tq=ap(inv(o.t),g[0],g[1]),q=[B[0]*tq[0]+B[2]*tq[1],B[1]*tq[0]+B[3]*tq[1]];
  const tb=tileBoxB(s,B),pad=1,x0=tb[0]-pad,y0=tb[1]-pad,bw=tb[2]-tb[0]+2*pad,bh=tb[3]-tb[1]+2*pad;
  const k=Math.min(Math.max(drag.M.s*(window.devicePixelRatio||1),4),1400/Math.max(bw,bh)),W=Math.ceil(bw*k),H=Math.ceil(bh*k);
  if(!fillCv)fillCv=document.createElement('canvas');fillCv.width=W;fillCv.height=H;
  const x=fillCv.getContext('2d',{willReadFrequently:true}),toPx=()=>x.setTransform(k,0,0,k,-x0*k,-y0*k);
  // the tile's own area
  toPx();x.transform(B[0],B[1],B[2],B[3],0,0);x.fillStyle='#000';x.fill(pathOf(shapes()[s].map(l=>l.pts)));
  const inside=new Uint8Array(W*H),dm=x.getImageData(0,0,W,H).data;for(let i=0;i<W*H;i++)inside[i]=dm[4*i+3]>127?1:0;
  const sx=Math.floor((q[0]-x0)*k),sy=Math.floor((q[1]-y0)*k),at=sy*W+sx;
  if(sx<0||sy<0||sx>=W||sy>=H||!inside[at])return;
  // What is painted there: the Old painting, then the strokes. Only a window round the click is drawn first (the strokes that
  // reach it; a clip made the edges of strokes differ a little, so none is used); when the area runs up to the window's edge it is looked at again in a bigger one, the last
  // being the whole tile, so the area found is the same as drawing everything (R2 batch C item 10).
  const solid=solidOf(c),tgt=rgbOf(solid),grad=fillKind==='gradient',tol=fillTol(),Mx=Math.max(W,H);
  let R,reachedEdge;
  for(let tries=0;;tries++){
    const half=tries<FILL_WINDOWS.length?Math.ceil(FILL_WINDOWS[tries]*Mx):0,whole=!fillWindow||!half||tol>=128||2*half+1>=W&&2*half+1>=H;
    const wx=whole?0:Math.max(0,sx-half),wy=whole?0:Math.max(0,sy-half),wx1=whole?W:Math.min(W,sx+half+1),wy1=whole?H:Math.min(H,sy+half+1),ww=wx1-wx,wh=wy1-wy;
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
    x.save();
    if(S.paint[s]){toPx();x.transform(B[0],B[1],B[2],B[3],0,0);oldDeco(x,s);x.imageSmoothingEnabled=true;}
    // each shown layer as it looks (P5): one plain layer is drawn straight on, others on their own sheet first
    const near=whole?null:fillReach(B,x0+(wx-2)/k,y0+(wy-2)/k,x0+(wx1+2)/k,y0+(wy1+2)/k),Js=innerMaps();drawNeed=near;
    try{for(const Ly of shownLayers()){
      let la=layerArt(S.art,Ly.id);if(near)la=la.filter(r=>r.s!==s||Js.some(J=>near(r,J)));if(!la.length)continue;
      if(plainLayers(S)){toPx();drawRun(x,la,0,la.length,s,B);continue;}
      if(!fillLy)fillLy=document.createElement('canvas');fillLy.width=W;fillLy.height=H;
      const y=fillLy.getContext('2d');y.setTransform(k,0,0,k,-x0*k,-y0*k);drawRun(y,la,0,la.length,s,B);
      x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=Ly.op;x.globalCompositeOperation=compOf(Ly.blend);x.drawImage(fillLy,0,0,W,H,0,0,W,H);x.restore();
    }}finally{drawNeed=null;}
    x.restore();
    const d=x.getImageData(wx,wy,ww,wh).data,ix=(px,py)=>(py-wy)*ww+px-wx;
    const i0=4*ix(sx,sy),want=[0,1,2,3].map(j=>d[i0+j]);
    if(!grad&&alphaOf(c)>=1&&val('op')>=100&&want[3]===255&&Math.hypot(want[0]-tgt[0],want[1]-tgt[1],want[2]-tgt[2])<3)return; // already that colour
    const like=(px,py)=>{const i=4*ix(px,py),a=d[i+3],dr=(d[i]*a-want[0]*want[3])/255,dg=(d[i+1]*a-want[1]*want[3])/255,db=(d[i+2]*a-want[2]*want[3])/255;
      return Math.hypot(dr,dg,db,a-want[3])<=tol;};
    R=new Uint8Array(W*H);const stack=[at];R[at]=1;reachedEdge=false;
    while(stack.length){const j=stack.pop(),px=j%W,py=(j-px)/W;
      if(!whole&&(px===wx&&wx>0||px===wx1-1&&wx1<W||py===wy&&wy>0||py===wy1-1&&wy1<H)){reachedEdge=true;break;}
      for(let m=0;m<4;m++){
        const nx=m===0?px-1:m===1?px+1:px,ny=m===2?py-1:m===3?py+1:py;
        if(nx<wx||nx>=wx1||ny<wy||ny>=wy1)continue;
        const n=ny*W+nx;if(!R[n]&&inside[n]&&like(nx,ny)){R[n]=1;stack.push(n);}
      }}
    if(!reachedEdge)break;
  }
  // reach a little past the tile's outline, so the fill meets it without a gap (the tile trims it when drawn)
  for(let ring=0;ring<2;ring++){const add=[];
    for(let j=0;j<W*H;j++)if(!R[j]&&!inside[j]){const px=j%W;if((px&&R[j-1])||(px<W-1&&R[j+1])||(j>=W&&R[j-W])||(j<W*H-W&&R[j+W]))add.push(j);}
    for(const j of add)R[j]=1;}
  const Bi=invA(B),reach=reachLoops(s),wide=reach.length?pourPast(R,inside,W,H,x0,y0,k,B,reach):{R,W,H,x0,y0};
  const loops=regionLoops(wide.R,wide.W,wide.H,wide.x0,wide.y0,k,Bi);
  if(!loops.length)return;
  // (a gradient's run is measured across the area as it shows, not across what reaches past the tile)
  if(grad){drag.grad={s,t:o.t,loops,near:reach.length?regionLoops(R,W,H,x0,y0,k,Bi):loops,at:tq,M:drag.M};gradTo(g);return;}
  drag.art=null;strokeBegin(withLook({k:'fill',c,loops}));delete drag.art.g.live;
  drag.art.recs.push(...(G.fixed?FIXED.markRecs(s,drag.art.g):[{s,T:I,g:drag.art.g}]));S.art=drag.start.art.concat(drag.art.recs);
}
// Gradient fill (P6): the area is found when you press; dragging sets where the gradient runs, from the press to the
// pointer (a click without a drag: top to bottom of the area). In kaleidoscopes it is round, from the centre the mirrors
// meet at out to the pointer, so every mirror image is the same and the mirrors stay true.
function gradTo(gp){
  const d=drag.grad,M=d.M,kind=gradKind(),kal=innerMaps().length>1,b=ap(inv(d.t),gp[0],gp[1]);
  const a=kal?innerC:d.at,pa=P(M,...ap(d.t,...a)),pb=P(M,...gp);
  let gr=[a[0],a[1],b[0],b[1]];
  if(Math.hypot(pb[0]-pa[0],pb[1]-pa[1])<6){
    // no drag. Straight: top to bottom of the area as it looks on screen (mirrored: from the press down). Round and sweep:
    // out to the far edge of the area (a sweep starts upwards)
    let y0=Infinity,y1=-Infinity,far=0;const B=Bm(),Bi=invA(B);
    for(const l of d.near)for(let i=0;i<l.length;i+=2){const q=P(M,...ap(d.t,l[i],l[i+1]));if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];
      const dx=l[i]-a[0],dy=l[i+1]-a[1];far=Math.max(far,Math.hypot(B[0]*dx+B[2]*dy,B[1]*dx+B[3]*dy));}
    const at=(x,y)=>ap(inv(d.t),...toGridM(M,x,y));
    if(kind==='l'){const top=at(pa[0],y0),bot=at(pa[0],y1);gr=[top[0],top[1],bot[0],bot[1]];}
    else if(kind==='m'){const bot=at(pa[0],y1);gr=[a[0],a[1],bot[0],bot[1]];}
    else{const up=at(pa[0],pa[1]-50),v=[up[0]-a[0],up[1]-a[1]],vb=[B[0]*v[0]+B[2]*v[1],B[1]*v[0]+B[3]*v[1]],k=far/(Math.hypot(...vb)||1);
      gr=[a[0],a[1],a[0]+v[0]*k,a[1]+v[1]*k];}
  }
  if(kal&&kind==='s')gr=sweepSnap(gr);
  const g=withLook({k:'fill',loops:d.loops,gr,...gradLook(kind)});
  drag.art=null;S.art=drag.start.art;strokeBegin(g);drag.art.recs.push(...(G.fixed?FIXED.markRecs(d.s,g):[{s:d.s,T:I,g}]));S.art=drag.start.art.concat(drag.art.recs);
}
// the colour you used before: the far end of a gradient, and what X swaps to
function secondInk(){return recent.find(c=>c!==ink)||(ink==='#ffffff'?'#000000':'#ffffff');}
// Outlines of a region of pixels (1 = in): marching squares on a softened copy, at half way, joined into closed loops
// and thinned to within a third of a pixel. Points are in pixel units (pixel centres at whole numbers).
function traceRegion(R,W,H){
  const W2=W+2,H2=H+2,v=new Float32Array(W2*H2);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let t=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H)t+=R[Y*W+X];}v[(y+1)*W2+x+1]=t/9;}
  const th=0.5,pts=new Map(),segs=[];
  // a point on a grid edge: horizontal edges have even keys, vertical odd
  const hKey=(i,j)=>2*(j*W2+i),vKey=(i,j)=>2*(j*W2+i)+1;
  const P=(key,ax,ay,av,bx,by,bv)=>{if(!pts.has(key)){const t=(th-av)/(bv-av);pts.set(key,[ax+(bx-ax)*t-1,ay+(by-ay)*t-1]);}return key;};
  for(let j=0;j<H2-1;j++)for(let i=0;i<W2-1;i++){
    const a=v[j*W2+i],b=v[j*W2+i+1],c=v[(j+1)*W2+i+1],dd=v[(j+1)*W2+i];
    const cs=(a>=th?1:0)|(b>=th?2:0)|(c>=th?4:0)|(dd>=th?8:0);if(!cs||cs===15)continue;
    const E=[()=>P(hKey(i,j),i,j,a,i+1,j,b),()=>P(vKey(i+1,j),i+1,j,b,i+1,j+1,c),()=>P(hKey(i,j+1),i,j+1,dd,i+1,j+1,c),()=>P(vKey(i,j),i,j,a,i,j+1,dd)];
    const mid=(a+b+c+dd)/4>=th,T={1:[[3,0]],2:[[0,1]],3:[[3,1]],4:[[1,2]],5:mid?[[0,1],[2,3]]:[[3,0],[1,2]],6:[[0,2]],7:[[3,2]],8:[[2,3]],
      9:[[2,0]],10:mid?[[3,0],[1,2]]:[[0,1],[2,3]],11:[[2,1]],12:[[1,3]],13:[[1,0]],14:[[0,3]]}[cs];
    for(const [e1,e2] of T)segs.push([E[e1](),E[e2]()]);
  }
  const at=new Map();segs.forEach(([p,q],n)=>{for(const key of [p,q]){let l=at.get(key);if(!l)at.set(key,l=[]);l.push(n);}});
  const used=new Uint8Array(segs.length),loops=[];
  for(let n0=0;n0<segs.length;n0++){if(used[n0])continue;
    const loop=[];let n=n0,key=segs[n0][0];
    while(n>=0&&!used[n]){used[n]=1;loop.push(key);key=segs[n][0]===key?segs[n][1]:segs[n][0];n=(at.get(key)||[]).find(m=>!used[m])??-1;}
    if(loop.length>=3)loops.push(thin(loop.map(k2=>pts.get(k2)),0.35));
  }
  return loops.filter(l=>l.length>=6);
}
// fewer points, none further than eps from the outline (Ramer-Douglas-Peucker, for a closed loop); flat [x,y,...]
function thin(p,eps){
  const n=p.length;if(n<4)return p.flat();
  let far=0,fd=-1;for(let i=1;i<n;i++){const d=(p[i][0]-p[0][0])**2+(p[i][1]-p[0][1])**2;if(d>fd){fd=d;far=i;}}
  const keep=new Uint8Array(n);keep[0]=keep[far]=1;
  const rdp=(a,b)=>{const A=p[a],Bp=p[b%n],vx=Bp[0]-A[0],vy=Bp[1]-A[1],L=Math.hypot(vx,vy)||1;let best=-1,bd=eps;
    for(let i=a+1;i<b;i++){const q=p[i%n],dist=Math.abs((q[0]-A[0])*vy-(q[1]-A[1])*vx)/L;if(dist>bd){bd=dist;best=i;}}
    if(best>=0){keep[best%n]=1;rdp(a,best);rdp(best,b);}};
  rdp(0,far);rdp(far,n);
  const out=[];for(let i=0;i<n;i++)if(keep[i])out.push(p[i][0],p[i][1]);return out;
}

// ----- keeping strokes -----
// change of detail: the grid gets r times finer, so everything grows r times (the screen zoom makes up for it)
function scaleRecipe(g,r){
  const o={...g};
  for(const key of ['p','ws','o','F','gr'])if(o[key])o[key]=o[key].map(v=>v*r);
  for(const key of ['w','r'])if(typeof o[key]==='number')o[key]*=r;
  if(o.loops)o.loops=o.loops.map(l=>l.map(v=>v*r));
  return o;
}
function artScaled(art,r){
  if(r===1||!art||!art.length)return art||NOART;
  const gm=new Map();
  return art.map(x=>{let g=gm.get(x.g);if(!g)gm.set(x.g,g=scaleRecipe(x.g,r));const T=x.T;return {s:x.s,T:[T[0],T[1],T[2],T[3],T[4]*r,T[5]*r],g};});
}
// ----- strokes follow the tile (P1b) -----
// A change of shape is a movement of the whole plane, the same in every copy (it keeps the symmetry), given as fwd(x,y):
// where the point at grid (x,y) goes. A recipe is in grid units and shared by every copy it touches, so moving its points
// once moves the stroke in every copy: records keep their T. Lines and fill outlines get extra points where the movement
// bends them (so a straight line can curve with the tile; not finer than a cell, inside which the movement is even). Like
// the paint on a rubber sheet, widths follow how much the tile is squeezed or stretched there (in both directions at
// once, so lines stay round); shapes take the stretch over their own size; stamps move and keep their size.
const BEND=0.04; // grid units a moved line may stray from the true bent path before a point is added
// The local stretch at (x,y), with q = fwd(x,y): [a,b,c,d] in grid units (columns: where a small step along x and along
// y goes), measured on both sides of the point; the gentler is kept, so a point right at a tile edge (where one tile's
// movement meets another's) does not get a sudden fat or thin spot.
function stretchAt(fwd,x,y,q,smooth){
  let best=[1,0,0,1],far=Infinity;
  for(const h of smooth?[0.05]:[0.05,-0.05]){
    const a=fwd(x+h,y),b=fwd(x,y+h),J=[(a[0]-q[0])/h,(a[1]-q[1])/h,(b[0]-q[0])/h,(b[1]-q[1])/h];
    const off=Math.abs(Math.log(Math.abs(J[0]*J[3]-J[1]*J[2])||1e-9));if(off<far){far=off;best=J;}
  }
  return best;
}
const clampGrow=k=>Math.min(8,Math.max(0.04,k));
// how much a line's width changes: the area's change over the stretch along the line (tx,ty, a direction in grid units),
// all measured in B-space, where widths live
function across(J,tx,ty){
  const B=Bm(),Bi=invA(B),JB=comp(comp(B,[J[0],J[1],J[2],J[3],0,0]),Bi),det=Math.abs(J[0]*J[3]-J[1]*J[2]);
  let bx=B[0]*tx+B[2]*ty,by=B[1]*tx+B[3]*ty;const l=Math.hypot(bx,by);if(!l)return clampGrow(Math.sqrt(det));bx/=l;by/=l;
  return clampGrow(det/(Math.hypot(JB[0]*bx+JB[2]*by,JB[1]*bx+JB[3]*by)||1e-9));
}
function movePath(p,fwd,closed,extra,pre){
  const n=p.length>>1,out=[],ex=extra?extra.map(()=>[]):null,moved=pre||[];
  if(!pre)for(let i=0;i<n;i++)moved.push(fwd(p[2*i],p[2*i+1]));
  const add=(q,i,t)=>{out.push(r3(q[0]),r3(q[1]));if(ex)extra.forEach((e,j)=>ex[j].push(e.mid(i,t)));};
  // segment from point a to point b (b may wrap round to 0): add the points strictly between, then b
  const seg=(ax,ay,qa,bx,by,qb,depth,i,t0,t1)=>{
    const mx=(ax+bx)/2,my=(ay+by)/2,len=Math.hypot(bx-ax,by-ay);
    if(depth<6&&len>0.5&&out.length<8*ptsCap){  // (no more than 4 times the budget before thinning)
      const qm=fwd(mx,my);
      // (fwd.fine, Curves: a long piece is cut whatever its middle does, or one that bends both ways, an S, stays a chord)
      if(Math.hypot(qm[0]-(qa[0]+qb[0])/2,qm[1]-(qa[1]+qb[1])/2)>BEND||len>fwd.fine){
        const tm=(t0+t1)/2;seg(ax,ay,qa,mx,my,qm,depth+1,i,t0,tm);add(qm,i,tm);seg(mx,my,qm,bx,by,qb,depth+1,i,tm,t1);
      }
    }
  };
  add(moved[0],0,1);
  for(let i=1;i<n;i++){seg(p[2*i-2],p[2*i-1],moved[i-1],p[2*i],p[2*i+1],moved[i],0,i,0,1);add(moved[i],i,1);}
  if(closed&&n>2)seg(p[2*n-2],p[2*n-1],moved[n-1],p[0],p[1],moved[0],0,0,0,1);
  return {p:out,extra:ex};
}
// Points a move adds where a line bends are taken away again where it has straightened: a point is dropped when it lies
// within THIN of the straight line between the points kept either side, has nearly the width in between (4%) and the
// colour of the piece after it. Without this, every push left more points behind and a much-pushed painting slowed down.
// A budget for the whole painting: every copy of a stroke draws all its points, so a stroke keeps at most PTS_BUDGET /
// (copies in the painting) points, between 100 and 1500 (moveArt sets ptsCap). Stirring a painting with many pushes
// stretches lines into ever longer, finer threads (like stirring paint in a tin); past the budget they are kept only
// roughly, the way pixel paint blurs, instead of the work growing until the page freezes.
const THIN=0.02,PTS_BUDGET=300000;
let ptsCap=1500;
function thinPath(p,ws,cs,tol=THIN){
  const n=p.length>>1;if(n<3)return ws||cs?{p,ws,cs}:p;
  const keep=new Uint8Array(n);keep[0]=keep[n-1]=1;
  const st=[0,n-1];
  while(st.length){
    const b=st.pop(),a=st.pop();if(b-a<2)continue;
    const ax=p[2*a],ay=p[2*a+1],dx=p[2*b]-ax,dy=p[2*b+1]-ay,L2=dx*dx+dy*dy;
    let worst=-1,at=-1;
    for(let i=a+1;i<b;i++){
      const px=p[2*i]-ax,py=p[2*i+1]-ay,t=L2>0?Math.max(0,Math.min(1,(px*dx+py*dy)/L2)):0;
      let d=Math.hypot(px-t*dx,py-t*dy)/tol;
      if(ws){
        // no finer than the line can show: a twentieth of its width, and a line squeezed to a hair (under 0.03 of a cell)
        // only roughly; widths within 4% (or a hundredth of a cell) count as the same
        const w=ws[a]+(ws[b]-ws[a])*t,wi=ws[i];
        d=Math.hypot(px-t*dx,py-t*dy)/Math.max(tol,wi<0.03&&w<0.03?0.5:0.05*Math.min(wi,w));
        d=Math.max(d,Math.abs(wi-w)/Math.max(0.04*w,0.01));
      }
      if(cs&&cs[i]!==cs[i+1])d=Infinity;
      if(d>worst){worst=d;at=i;}
    }
    if(worst>1){keep[at]=1;st.push(a,at,at,b);}
  }
  const q=[],w=ws?[]:null,c=cs?[]:null;
  for(let i=0;i<n;i++)if(keep[i]){q.push(p[2*i],p[2*i+1]);if(w)w.push(ws[i]);if(c)c.push(cs[i]);}
  return ws||cs?{p:q,ws:w,cs:c}:q;
}
// A safety net: a stroke never keeps more than MOST_PTS points; past that it is thinned more coarsely until it fits.
function thinLine(o){
  if((o.p.length>>1)<3)return;
  for(let tol=THIN;;tol*=2){
    const t=thinPath(o.p,o.ws||null,o.cs||null,tol);o.p=t.p;if(o.ws)o.ws=t.ws;if(o.cs)o.cs=t.cs;
    if((o.p.length>>1)<=ptsCap||tol>4)break;
  }
  const n=o.p.length>>1;
  if(n>ptsCap){  // still too many (a tangle): every k-th point, keeping the ends
    const k=Math.ceil(n/ptsCap),pick=i=>i%k===0||i===n-1;
    o.p=o.p.filter((_,j)=>pick(j>>1));if(o.ws)o.ws=o.ws.filter((_,i)=>pick(i));if(o.cs)o.cs=o.cs.filter((_,i)=>pick(i));
  }
}
function thinLoop(q){
  for(let tol=THIN;(q.length>>1)>ptsCap&&tol<=4;tol*=2)q=thinPath(q,null,null,tol);
  q=thinPath(q,null,null);const n=q.length>>1;
  if(n>ptsCap){const k=Math.ceil(n/ptsCap);q=q.filter((_,j)=>(j>>1)%k===0);}
  return q;
}
function moveRecipe(g,fwd0,smooth){
  // a recipe the movement does not reach at all comes back as it was
  // (a hundredth of a cell is well under a pixel: a stroke moved less than that is left exactly as it is, so the faint
  // spreading-out of a smoothing step across the inside of the tile does not touch every stroke)
  let moved=false;const fwd=(x,y)=>{const q=fwd0(x,y);if(Math.abs(q[0]-x)>0.01||Math.abs(q[1]-y)>0.01)moved=true;return q;};
  const o=moveParts(g,fwd,smooth);
  return moved?o:g;
}
function moveParts(g,fwd,smooth){
  const o={...g};
  if(g.k==='line'){
    // a point added inside the segment into point i takes point i's colour (as that piece is drawn) and a blended width
    const n=g.p.length>>1,moved=[],ws=[];
    for(let i=0;i<n;i++){
      // where the movement does not reach, it does not stretch either (it fades out smoothly)
      const x=g.p[2*i],y=g.p[2*i+1],q=fwd(x,y),a=Math.max(0,i-1),b=Math.min(n-1,i+1),J=q[0]===x&&q[1]===y?[1,0,0,1]:stretchAt(fwd,x,y,q,smooth);moved.push(q);
      ws.push((g.ws?g.ws[i]:g.w)*across(J,g.p[2*b]-g.p[2*a],g.p[2*b+1]-g.p[2*a+1]));
    }
    const extra=[{key:'ws',mid:(i,t)=>r3(i?ws[i-1]+(ws[i]-ws[i-1])*t:ws[0])}];
    if(g.cs)extra.push({key:'cs',mid:i=>g.cs[i]});
    const m=movePath(g.p,fwd,false,extra,moved);o.p=m.p;extra.forEach((e,j)=>{o[e.key]=m.extra[j];});
    thinLine(o);
    // one width for the whole line when they are all alike (as a finished stroke keeps it)
    if(o.ws.every(v=>v===o.ws[0])){o.w=o.ws[0];delete o.ws;}else{let m=0;for(const v of o.ws)if(v>m)m=v;o.w=m;}
  }else if(g.k==='dots'){
    o.p=[];for(let i=0;i<g.p.length;i+=2){const q=fwd(g.p[i],g.p[i+1]);o.p.push(r3(q[0]),r3(q[1]));}
  }else if(g.k==='fill'){
    o.loops=g.loops.map(l=>thinLoop(movePath(l,fwd,true).p));
    if(g.gr){const a=fwd(g.gr[0],g.gr[1]),b=fwd(g.gr[2],g.gr[3]);o.gr=[r3(a[0]),r3(a[1]),r3(b[0]),r3(b[1])];}
  }else{
    const c=fwd(g.o[0],g.o[1]);o.o=[r3(c[0]),r3(c[1])];
    // (a stamp moves with the tile and keeps its size: an eye near a push would swell or shrink)
    if(g.k==='stamp'){}else if(g.k==='photo'||g.k==='text'){const J=stretchAt(fwd,g.o[0],g.o[1],c,smooth),k=clampGrow(Math.sqrt(Math.abs(J[0]*J[3]-J[1]*J[2])));o.F=g.F.map(v=>r3(v*k));}
    else{
      // the shape's own axes, measured across its whole size, so it stretches with the tile
      const B=Bm(),Bi=invA(B),F=[];
      for(const j of [0,2]){
        const ax=Bi[0]*g.F[j]+Bi[2]*g.F[j+1],ay=Bi[1]*g.F[j]+Bi[3]*g.F[j+1];
        const a=fwd(g.o[0]+ax,g.o[1]+ay),b=fwd(g.o[0]-ax,g.o[1]-ay),vx=(a[0]-b[0])/2,vy=(a[1]-b[1])/2;
        F.push(r3(B[0]*vx+B[2]*vy),r3(B[1]*vx+B[3]*vy));
      }
      o.F=F;
    }
  }
  return o;
}
// ----- the hole a bucket fill left round a mark that keeps its shape -----
// A fill stops at the marks it was poured round, so it has a hole the shape of each. Stamps, dots, words, photos and your own
// stamps keep their shape when the tile's edge moves, while the fill is bent by the movement: the hole and the mark came apart
// and showed slivers of tile colour. So the part of a fill's outline that runs along such a mark moves as the mark does, and
// eases back into the movement a cell further out.
const HOLD_NEAR=0.3,HOLD_FAR=1.2;  // B units (about a cell): held fully this close to the mark's ink, not at all from here
const keepsShape=g=>g.k==='stamp'||g.k==='dots'||g.k==='text'||g.k==='photo'||g.k==='line'&&!!g.pb&&g.pb.one===true;
// how mark g moves as a whole under fwd, seen through the copy X of it that the fill lies against (moveParts does the same)
function rigidMove(g,X,fwd,smooth){
  const B=Bm(),Bi=invA(B);
  if(g.k==='line'){   // a stamp of your own: a very short line; it goes with the middle, turns with the line, sized by its width
    const n=g.p.length,a=ap(X,g.p[0],g.p[1]),b=ap(X,g.p[n-2],g.p[n-1]),A=fwd(...a),Z=fwd(...b),m=lerp(a,b,0.5),M=lerp(A,Z,0.5);
    const u=linOf(B,[b[0]-a[0],b[1]-a[1]]),v=linOf(B,[Z[0]-A[0],Z[1]-A[1]]),turn=Math.hypot(...u)>1e-6?Math.atan2(v[1],v[0])-Math.atan2(u[1],u[0]):0;
    const k=across(stretchAt(fwd,m[0],m[1],fwd(...m),smooth),b[0]-a[0],b[1]-a[1]),c=k*Math.cos(turn),s=k*Math.sin(turn);
    return (x,y)=>{const d=linOf(B,[x-m[0],y-m[1]]),e=linOf(Bi,[c*d[0]-s*d[1],s*d[0]+c*d[1]]);return [M[0]+e[0],M[1]+e[1]];};
  }
  const o=ap(X,g.o[0],g.o[1]),c=fwd(...o);let k=1;
  if(g.k!=='stamp'){const J=stretchAt(fwd,o[0],o[1],c,smooth);k=clampGrow(Math.sqrt(Math.abs(J[0]*J[3]-J[1]*J[2])));}
  return (x,y)=>[c[0]+k*(x-o[0]),c[1]+k*(y-o[1])];
}
// fwd for the fill at art[at]: the same movement, held to the marks made before it that keep their shape
function holdRigid(art,at,fwd,smooth){
  const f=art[at],s=f.s,B=Bm(),back=inv(f.T),Js=innerMaps();
  // the fill's box in picture units (the tile's own frame)
  const toPic=(T,x,y)=>{const q=ap(T,x,y);return [B[0]*q[0]+B[2]*q[1],B[1]*q[0]+B[3]*q[1]];};
  const boxThrough=(T,b,into)=>{for(const [x,y] of [[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]]){const q=toPic(T,x,y);
    if(q[0]<into[0])into[0]=q[0];if(q[1]<into[1])into[1]=q[1];if(q[0]>into[2])into[2]=q[0];if(q[1]>into[3])into[3]=q[1];}return into;};
  const none=()=>[Infinity,Infinity,-Infinity,-Infinity],fb=boxThrough(f.T,boxOf(f.g),none());
  const meets=b=>b[0]<fb[2]+HOLD_FAR&&b[2]>fb[0]-HOLD_FAR&&b[1]<fb[3]+HOLD_FAR&&b[3]>fb[1]-HOLD_FAR;
  const dots=[],marks=[];
  for(let i=0;i<at;i++){
    const r=art[i],g=r.g;if(r.s!==s||g.e||g.hd||!keepsShape(g))continue;
    for(const J of Js){
      const T=comp(J,r.T),X=comp(back,T);   // X: the mark's own coordinates to the fill's
      if(g.k==='dots'){
        for(let j=0;j<g.p.length;j+=2){const q=toPic(T,g.p[j],g.p[j+1]);
          if(meets([q[0]-g.r,q[1]-g.r,q[0]+g.r,q[1]+g.r]))dots.push({x:q[0],y:q[1],r:g.r,p:ap(X,g.p[j],g.p[j+1])});}
        continue;
      }
      const box=none();for(const b of boxesOf(g))boxThrough(T,b,box);
      if(meets(box))marks.push({r,g,X,box});
    }
  }
  if(!dots.length&&!marks.length)return fwd;
  // each mark's distance map: how far (in picture pixels) every pixel near it is from its ink
  let cvs=null,x=null;
  const mapOf=m=>{
    if(m.d!==undefined)return m.d;
    const [a,b,c,d]=m.box,x0=a-HOLD_FAR,y0=b-HOLD_FAR,k=Math.min(16,400/Math.max(c-a+2*HOLD_FAR,d-b+2*HOLD_FAR)),W=Math.ceil((c-x0+HOLD_FAR)*k),H=Math.ceil((d-y0+HOLD_FAR)*k);
    if(!cvs){cvs=document.createElement('canvas');x=cvs.getContext('2d',{willReadFrequently:true});}
    cvs.width=W;cvs.height=H;x.setTransform(k,0,0,k,-x0*k,-y0*k);drawRun(x,[m.r],0,1,s,B);
    const px=x.getImageData(0,0,W,H).data,D=new Float32Array(W*H);for(let i=0;i<W*H;i++)D[i]=px[4*i+3]>64?0:1e9;
    // two passes, there and back (straight steps 1, slanted 1.41)
    const near=(i,j,v)=>{if(D[j]+v<D[i])D[i]=D[j]+v;};
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=Y*W+X;if(!D[i])continue;if(X)near(i,i-1,1);if(Y){near(i,i-W,1);if(X)near(i,i-W-1,1.414);if(X<W-1)near(i,i-W+1,1.414);}}
    for(let Y=H-1;Y>=0;Y--)for(let X=W-1;X>=0;X--){const i=Y*W+X;if(!D[i])continue;if(X<W-1)near(i,i+1,1);if(Y<H-1){near(i,i+W,1);if(X<W-1)near(i,i+W+1,1.414);if(X)near(i,i+W-1,1.414);}}
    return m.d={D,W,H,k,x0,y0};
  };
  const held=(px,py)=>{
    const q=toPic(f.T,px,py),base=fwd(px,py);let most=0,sum=0,u=0,v=0;
    const pull=(d,move)=>{
      if(d>=HOLD_FAR)return;const w=d<=HOLD_NEAR?1:(HOLD_FAR-d)/(HOLD_FAR-HOLD_NEAR),W=w/(d+0.02)**4,to=move();
      if(w>most)most=w;sum+=W;u+=W*(to[0]-base[0]);v+=W*(to[1]-base[1]);
    };
    for(const o of dots)if(Math.abs(q[0]-o.x)<o.r+HOLD_FAR&&Math.abs(q[1]-o.y)<o.r+HOLD_FAR)
      pull(Math.max(0,Math.hypot(q[0]-o.x,q[1]-o.y)-o.r),()=>{if(!o.by){const c=fwd(...o.p);o.by=[c[0]-o.p[0],c[1]-o.p[1]];}return [px+o.by[0],py+o.by[1]];});
    for(const m of marks){
      const b=m.box;if(q[0]<b[0]-HOLD_FAR||q[0]>b[2]+HOLD_FAR||q[1]<b[1]-HOLD_FAR||q[1]>b[3]+HOLD_FAR)continue;
      const t=mapOf(m),i=Math.floor((q[0]-t.x0)*t.k),j=Math.floor((q[1]-t.y0)*t.k);if(i<0||j<0||i>=t.W||j>=t.H)continue;
      pull(t.D[j*t.W+i]/t.k,()=>(m.move||(m.move=rigidMove(m.g,m.X,fwd,smooth)))(px,py));
    }
    return sum?[base[0]+most*u/sum,base[1]+most*v/sum]:base;
  };
  held.fine=fwd.fine;
  return held;
}
// the one box round a whole recipe (its points, not its width: a movement that misses every point leaves the stroke as it is)
function boxOf(g){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  const add=(x,y)=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;};
  if(g.p)for(let i=0;i<g.p.length;i+=2)add(g.p[i],g.p[i+1]);
  else if(g.loops)for(const l of g.loops)for(let i=0;i<l.length;i+=2)add(l[i],l[i+1]);
  else{const B=Bm(),Bi=invA(B);for(const j of [0,2]){const ax=Bi[0]*g.F[j]+Bi[2]*g.F[j+1],ay=Bi[1]*g.F[j]+Bi[3]*g.F[j+1];add(g.o[0]+ax,g.o[1]+ay);add(g.o[0]-ax,g.o[1]-ay);}}
  return [x0,y0,x1,y1];
}
// the grid boxes a recipe covers (widened by its brush), as copiesIn takes them
function boxesOf(g){
  const B=Bm(),out=[];
  if(g.k==='line'||g.k==='dots'){
    const n=g.p.length>>1;
    for(let i=0;i<n;i++){
      const a=g.k==='line'&&i?i-1:i,m=gridReach(B,g.k==='dots'?2*g.r+fxReach(g,2*g.r):reachW(g,g.ws?Math.max(g.ws[i],g.ws[a]):g.w));
      out.push([Math.min(g.p[2*a],g.p[2*i])-m,Math.min(g.p[2*a+1],g.p[2*i+1])-m,Math.max(g.p[2*a],g.p[2*i])+m,Math.max(g.p[2*a+1],g.p[2*i+1])+m]);
    }
    return out;
  }
  // a fill: round its outlines (a moved fill reaches the copies it is moved into, P7)
  if(g.k==='fill'){const b=boxOf(g);return [[b[0]-1,b[1]-1,b[2]+1,b[3]+1]];}
  // words: the box, and room for tails and letters that lean out of it, plus their glow
  if(g.k==='text'){const m=gridReach(B,Math.hypot(g.F[0],g.F[1])+Math.hypot(g.F[2],g.F[3])+0.8*textEm(g)+fxReach(g,fxSize(g)));return [[g.o[0]-m,g.o[1]-m,g.o[0]+m,g.o[1]+m]];}
  // a shape or stamp: its frame's reach (stamps go a little past radius 1), plus the line width
  const m=gridReach(B,(g.k==='stamp'?1.3:1)*(Math.hypot(g.F[0],g.F[1])+Math.hypot(g.F[2],g.F[3]))+(g.w||0));
  return [[g.o[0]-m,g.o[1]-m,g.o[0]+m,g.o[1]+m]];
}
// A mark that stays on its own tile (own:1; made in Look, 28h) has one record, so it is cut at that tile's edge instead of
// running on over the neighbours. Its tile is the one most of it lies on.
// (a photo, 08k, always stays on its own tile; on exact shapes it follows the Inside rule instead, FIXED.recordsFor)
const isOwn=g=>!!g.own||(g.k==='photo'&&!G.fixed);
function ownCopy(g){
  const votes=new Map(),at=(x,y,n=1)=>{const o=ownerAt(x,y);if(G.strip&&!stripShown(o))return;const k=tileKey(o.s,o.t),v=votes.get(k);if(v)v.n+=n;else votes.set(k,{o,n});};
  if(g.p){const n=g.p.length>>1,st=Math.max(1,Math.floor(n/40));for(let i=0;i<n;i+=st)at(g.p[2*i],g.p[2*i+1]);}
  else{const Bi=invA(Bm());at(g.o[0],g.o[1],2);for(let i=0;i<12;i++){const c=0.6*Math.cos(i*Math.PI/6),s=0.6*Math.sin(i*Math.PI/6),d=linOf(Bi,[c*g.F[0]+s*g.F[2],c*g.F[1]+s*g.F[3]]);at(g.o[0]+d[0],g.o[1]+d[1]);}}
  let best=null;for(const v of votes.values())if(!best||v.n>best.n)best=v;return best?best.o:{s:0,t:I};  // (a strip: a mark wholly in the air stays with the tile of row 0)
}
// Every recipe moved once (records that share one keep sharing the moved one). A moved stroke may now reach tile copies
// it did not touch before (or leave some), so its records are made again by the rule used while drawing: one per copy
// it touches. A fill stays with the tile it was made in.
// smooth: the movement has no breaks (a push), so stretches are measured on one side only
// again (characters, 14b): nothing moves, but the tiles under the strokes changed; again(record, its place) gives a bucket fill its new area
function moveArt(art,fwd,smooth,again){
  if(!art||!art.length)return art||NOART;
  ptsCap=Math.max(100,Math.min(1500,Math.floor(PTS_BUDGET/art.length)));
  const out=[],known=new Map(),lim=4*S.N;let stroke=0;
  // the tile copies of each lattice unit, worked out once for all strokes: each distinct copy gets a number (cid), a unit keeps
  // the numbers of its copies once each in the order found, and a stroke marks the ones it has met on a typed array
  const cid=new Map(),cps=[];let stamp=new Int32Array(256);
  const unit=(x,y)=>{
    const u=pairKey(x,y);let e=known.get(u);
    if(!e){
      const ids=[];
      for(const c of G.fixed?FIXED.unit(x,y):GRID.inUnit(x,y)){
        const o=G.fixed?c:owner(c[0],c[1]);if(G.strip&&!stripShown(o))continue;const k=tileKey(o.s,o.t);let n=cid.get(k);
        if(n===undefined){n=cps.length;cid.set(k,n);cps.push(o);if(n>=stamp.length){const w=new Int32Array(stamp.length*2);w.set(stamp);stamp=w;}}
        if(ids.indexOf(n)<0)ids.push(n);
      }
      known.set(u,e=Int32Array.from(ids));
    }
    return e;
  };
  const take=(e,got)=>{for(let i=0;i<e.length;i++){const n=e[i];if(stamp[n]!==stroke){stamp[n]=stroke;got.push(cps[n]);}}};
  const reach=(b,got)=>{
    const x0=Math.floor(b[0])-1,y0=Math.floor(b[1])-1,x1=Math.min(Math.ceil(b[2])+1,x0+lim),y1=Math.min(Math.ceil(b[3])+1,y0+reachY());
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)take(unit(x,y),got);
  };
  // a stroke's pieces overlap a lot: the units they cover are marked on a small map first, then each looked up once
  let mask=new Uint8Array(4096);
  const reachAll=(boxes,got)=>{
    let X0=Infinity,Y0=Infinity,X1=-Infinity,Y1=-Infinity;
    for(const b of boxes){const x0=Math.floor(b[0])-1,y0=Math.floor(b[1])-1;
      if(x0<X0)X0=x0;if(y0<Y0)Y0=y0;const x1=Math.min(Math.ceil(b[2])+1,x0+lim),y1=Math.min(Math.ceil(b[3])+1,y0+reachY());if(x1>X1)X1=x1;if(y1>Y1)Y1=y1;}
    const w=X1-X0+1,h=Y1-Y0+1;
    if(!(w>0&&h>0)||w*h>1e6){for(const b of boxes)reach(b,got);return;}
    if(mask.length<w*h)mask=new Uint8Array(w*h);else mask.fill(0,0,w*h);
    for(const b of boxes){const x0=Math.floor(b[0])-1,y0=Math.floor(b[1])-1,x1=Math.min(Math.ceil(b[2])+1,x0+lim),y1=Math.min(Math.ceil(b[3])+1,y0+reachY());
      for(let y=y0;y<=y1;y++)mask.fill(1,(y-Y0)*w+x0-X0,(y-Y0)*w+x1-X0+1);}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mask[y*w+x])take(unit(X0+x,Y0+y),got);
  };
  for(let i=0;i<art.length;){
    const g0=art[i].g;let j=i;while(j<art.length&&art[j].g===g0)j++;
    const bucket=g0.k==='fill'&&j-i===1,g=again?(bucket?again(art[i],i):g0):fwd.reaches&&!fwd.reaches(boxOf(g0))?g0:moveRecipe(g0,bucket&&!G.fixed?holdRigid(art,i,fwd,smooth):fwd,smooth);
    if(g===g0&&(!again||bucket))for(let k=i;k<j;k++)out.push(art[k]);
    else if(g.k==='fill'&&(!again||bucket))for(let k=i;k<j;k++)out.push({s:art[k].s,T:art[k].T,g});
    else if(isOwn(g))out.push(...recordsFor(g));
    else if(G.fixed)out.push(...FIXED.recordsFor(g,boxesOf(g)));  // exact shapes (02d): by the stroke's own paint mode
    else{stroke++;const got=[];reachAll(boxesOf(g),got);for(const o of got)out.push({s:o.s,T:inv(o.t),g});}
    i=j;
  }
  return out.length?out:NOART;
}
// where a point goes when "back" tells where each point came from (back(x,y) = [u,v]: the point now at (x,y) was at
// (x-u,y-v)): the point p with p - back(p) = (x,y). Newton's method (the slope measured close by), each step shortened until
// it brings p closer; a plain "p = (x,y) + back(p)" can circle for ever where a push squeezes hard.
function forwardOf(back,rounds=24){
  const h=1e-3;
  return (x,y)=>{
    let d=back(x,y);if(Math.abs(d[0])<2e-5&&Math.abs(d[1])<2e-5)return [x,y];  // nothing (that shows) moves here
    let px=x+d[0],py=y+d[1];
    d=back(px,py);let rx=px-d[0]-x,ry=py-d[1]-y,e=Math.hypot(rx,ry);
    for(let i=0;i<rounds&&e>2e-4;i++){
      const a=back(px+h,py),b=back(px,py+h);
      const j00=1-(a[0]-d[0])/h,j10=-(a[1]-d[1])/h,j01=-(b[0]-d[0])/h,j11=1-(b[1]-d[1])/h,det=j00*j11-j01*j10;
      let sx=-rx,sy=-ry;
      if(Math.abs(det)>1e-9){sx=-(j11*rx-j01*ry)/det;sy=-(-j10*rx+j00*ry)/det;}
      let t=1,moved=false;
      for(let k=0;k<6;k++,t/=2){
        const qx=px+t*sx,qy=py+t*sy,dq=back(qx,qy),ex=qx-dq[0]-x,ey=qy-dq[1]-y,eq=Math.hypot(ex,ey);
        if(eq<e){px=qx;py=qy;d=dq;rx=ex;ry=ey;e=eq;moved=true;break;}
      }
      if(!moved)break;
    }
    return [px,py];
  };
}
// where a push takes a point: f.steps are the short pushes it is made of, each undone exactly, first to last
function pushCarry(f){
  const steps=f.steps.map(st=>forwardOf(st,20));
  return (x,y)=>{
    let q=[x,y];for(const st of steps)q=st(q[0],q[1]);
    if(f.bent&&(q[0]!==x||q[1]!==y)){const d=f.bent(q[0],q[1]);return [q[0]+d[0],q[1]+d[1]];}  // (11f: an edge the push had to even out)
    return q;
  };
}
function artPushed(art,f){
  if(!art||!art.length||!f||!f.steps)return art||NOART;
  const exact=pushCarry(f);
  // The movement repeats with the pattern, so it is worked out once on a grid of half cells over one repeat (each point
  // when first needed) and blended in between: the cost no longer grows with the number of strokes.
  const h=0.5,nx=Math.max(1,Math.round(G.W/h)),ny=Math.max(1,Math.round(G.H/h)),hx=G.W/nx,hy=G.H/ny;
  const DX=new Float64Array(nx*ny),DY=new Float64Array(nx*ny),done=new Uint8Array(nx*ny);
  const node=(i,j)=>{i=((i%nx)+nx)%nx;j=((j%ny)+ny)%ny;const k=j*nx+i;
    if(!done[k]){done[k]=1;const x=i*hx,y=j*hy,q=exact(x,y);DX[k]=q[0]-x;DY[k]=q[1]-y;}return k;};
  // a grid square the push squeezes or twists hard (its corners' new places nearly or truly turned over) is too coarse
  // to blend across: points there are worked out exactly (1: blend, 2: exact)
  const kind=new Uint8Array(nx*ny),turn=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
  const fwd=(x,y)=>{
    const fx=x/hx,fy=y/hy,i=Math.floor(fx),j=Math.floor(fy),tx=fx-i,ty=fy-j;
    const a=node(i,j),b=node(i+1,j),c=node(i,j+1),d=node(i+1,j+1);
    if(DX[a]===0&&DY[a]===0&&DX[b]===0&&DY[b]===0&&DX[c]===0&&DY[c]===0&&DX[d]===0&&DY[d]===0)return [x,y];
    if(!kind[a]){
      const ax=DX[a],ay=DY[a],bx=hx+DX[b],by=DY[b],cx=DX[c],cy=hy+DY[c],dx2=hx+DX[d],dy2=hy+DY[d],min=0.2*hx*hy;
      kind[a]=turn(ax,ay,bx,by,cx,cy)>min&&turn(bx,by,dx2,dy2,cx,cy)>min&&turn(ax,ay,bx,by,dx2,dy2)>min&&turn(ax,ay,dx2,dy2,cx,cy)>min?1:2;
    }
    if(kind[a]===2)return exact(x,y);
    const dx=(DX[a]*(1-tx)+DX[b]*tx)*(1-ty)+(DX[c]*(1-tx)+DX[d]*tx)*ty,dy=(DY[a]*(1-tx)+DY[b]*tx)*(1-ty)+(DY[c]*(1-tx)+DY[d]*tx)*ty;
    return [x+dx,y+dy];
  };
  // a stroke none of the short pushes reaches does not move at all (each leaves it where the next finds it)
  fwd.reaches=b=>f.steps.some(st=>!st.reaches||st.reaches(b[0],b[1],b[2],b[3]));
  return moveArt(art,fwd,true);
}
// Smoothing, fit, Curves and the rest: each tile's movement (tileWarps, 09), in its own coordinates, carried to every copy
// where the movement takes a point, or null when no tile changed
function morphFwd(by){
  if(![...by.values()].some(Boolean))return null;
  const back=(px,py)=>{
    const o=ownerAt(px,py),w=by.get(o.s);if(!w)return [0,0];
    const t=o.t,q=ap(inv(t),px,py),c=GRID.cellAt(q[0],q[1]),vals=[];
    for(const [x,y] of GRID.corners(c[0],c[1])){const k=w.n.corners.get(pairKey(x,y));if(!k)return [0,0];vals.push([k.u,k.v]);}
    const d=GRID.blend(c[0],c[1],q[0],q[1],vals);
    return [t[0]*d[0]+t[2]*d[1],t[1]*d[0]+t[3]*d[1]];
  };
  return forwardOf(back);
}
// While a push is being dragged, the ready picture is bent through a coarse mesh (cheap) instead; the strokes themselves
// move once, when you let go. Parts of the mesh the push does not reach are drawn in one go.
const MESH=24;
let bentFor=null;const bentPics=[];
function bentPicture(e,s,f){
  if(bentFor!==f){bentFor=f;bentPics.length=0;}
  const src=e.live?e.shown:e.canvas;s=e.pk;
  let b=bentPics[s];
  if(b&&b.e===e&&b.n===e.n&&b.src===src)return b.cv;
  const W=src.width,H=src.height,cv=b&&b.cv||document.createElement('canvas');
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  const x=cv.getContext('2d'),B=Bm(),Bi=invA(B),sc=e.sc,pic=[sc,0,0,sc,-e.x0*sc,-e.y0*sc];
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.imageSmoothingEnabled=true;
  // mesh nodes in the picture's B-space, and where each one's content comes from (moving less than a quarter pixel: still)
  const nx=MESH,ny=MESH,T=[],Sp=[],still=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const bx=e.x0+(e.x1-e.x0)*i/nx,by=e.y0+(e.y1-e.y0)*j/ny,gx=Bi[0]*bx+Bi[2]*by,gy=Bi[1]*bx+Bi[3]*by,d=f(gx,gy);
    const mx=B[0]*d[0]+B[2]*d[1],my=B[1]*d[0]+B[3]*d[1];T.push([bx,by]);Sp.push([bx-mx,by-my]);still.push(Math.hypot(mx,my)*sc<0.25);
  }
  if(glBend(src,cv,e,T,Sp,nx,ny,x)){bentPics[s]={e,n:e.n,list:e.list,src,cv};artVer++;return cv;}
  const at=(i,j)=>j*(nx+1)+i,calm=new Path2D(),moving=[];let any=false;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)];
    if(q.every(k=>still[k])){calm.rect(T[q[0]][0],T[q[0]][1],T[q[2]][0]-T[q[0]][0],T[q[2]][1]-T[q[0]][1]);any=true;}
    else moving.push([q[0],q[1],q[2]],[q[0],q[2],q[3]]);
  }
  // Two pieces each half cover a dot on the edge they share; ADDED ('lighter') the halves make exactly one, as with the tiles
  // themselves (R4a, render 07). Right because the places drawn to are a plain grid (only what is read is bent), so no two overlap.
  x.globalCompositeOperation='lighter';
  if(any){x.save();x.setTransform(...pic);x.clip(calm);x.setTransform(1,0,0,1,0,0);x.drawImage(src,0,0);x.restore();}
  for(const [a,b2,c] of moving){
    const t0=T[a],t1=T[b2],t2=T[c],s0=Sp[a],s1=Sp[b2],s2=Sp[c];
    // the map taking the source triangle onto the target one
    const ux=s1[0]-s0[0],uy=s1[1]-s0[1],vx=s2[0]-s0[0],vy=s2[1]-s0[1],det=ux*vy-uy*vx;if(Math.abs(det)<1e-12)continue;
    const px=t1[0]-t0[0],py=t1[1]-t0[1],qx=t2[0]-t0[0],qy=t2[1]-t0[1];
    const ia=vy/det,ib=-uy/det,ic=-vx/det,id=ux/det; // inverse of [u v]
    const m0=px*ia+qx*ib,m1=py*ia+qy*ib,m2=px*ic+qx*id,m3=py*ic+qy*id,m4=t0[0]-(m0*s0[0]+m2*s0[1]),m5=t0[1]-(m1*s0[0]+m3*s0[1]);
    x.save();x.setTransform(...pic);x.beginPath();x.moveTo(t0[0],t0[1]);x.lineTo(t1[0],t1[1]);x.lineTo(t2[0],t2[1]);x.closePath();x.clip();
    // only the patch of the picture this triangle takes from, two pixels wider so its edge dots have all they blend (a
    // whole-picture copy per triangle was the slow part)
    const g2=2/sc,bx0=Math.max(e.x0,Math.min(s0[0],s1[0],s2[0])-g2),by0=Math.max(e.y0,Math.min(s0[1],s1[1],s2[1])-g2);
    const bx1=Math.min(e.x1,Math.max(s0[0],s1[0],s2[0])+g2),by1=Math.min(e.y1,Math.max(s0[1],s1[1],s2[1])+g2);
    if(bx1<=bx0||by1<=by0){x.restore();continue;}
    const px0=Math.floor((bx0-e.x0)*sc),py0=Math.floor((by0-e.y0)*sc),px1=Math.min(W,Math.ceil((bx1-e.x0)*sc)),py1=Math.min(H,Math.ceil((by1-e.y0)*sc));
    x.transform(m0,m1,m2,m3,m4,m5);
    if(px1>px0&&py1>py0)x.drawImage(src,px0,py0,px1-px0,py1-py0,e.x0+px0/sc,e.y0+py0/sc,(px1-px0)/sc,(py1-py0)/sc);
    x.restore();
  }
  x.globalCompositeOperation='source-over';
  bentPics[s]={e,n:e.n,list:e.list,src,cv};artVer++;
  return cv;
}

// The same bending done by the graphics card (WebGL): every mesh triangle in one go, with no seams between them. The
// picture is handed to it once per drag (again only if it changes). Returns false where WebGL is missing, and the 2D
// way above is used instead.
let glb=null;
function glBend(src,cv,e,T,Sp,nx,ny,x){
  if(glb===false)return false;
  if(!glb){
    try{
      const c=document.createElement('canvas'),gl=c.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});
      if(!gl){glb=false;return false;}
      const sh=(type,code)=>{const o=gl.createShader(type);gl.shaderSource(o,code);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error('shader');return o;};
      const prog=gl.createProgram();
      gl.attachShader(prog,sh(gl.VERTEX_SHADER,'attribute vec2 p;attribute vec2 q;uniform vec2 size;varying vec2 v;void main(){v=q;gl_Position=vec4(p.x/size.x*2.0-1.0,1.0-p.y/size.y*2.0,0.0,1.0);}'));
      gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D t;varying vec2 v;void main(){gl_FragColor=texture2D(t,v);}'));
      gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error('link');
      const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      glb={c,gl,prog,tex,buf:gl.createBuffer(),from:null,n:-1,max:gl.getParameter(gl.MAX_TEXTURE_SIZE)};
    }catch(err){glb=false;return false;}
  }
  const {c,gl,prog,tex,buf}=glb,W=src.width,H=src.height;
  if(W>glb.max||H>glb.max||gl.isContextLost())return false;
  if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
  gl.useProgram(prog);gl.bindTexture(gl.TEXTURE_2D,tex);
  if(glb.from!==src||glb.n!==e.n||glb.w!==W||glb.h!==H){
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    glb.from=src;glb.n=e.n;glb.w=W;glb.h=H;
  }
  // per triangle corner: where it is drawn (picture pixels) and where it reads from (0..1 across the picture)
  const sc=e.sc,dx=e.x1-e.x0,dy=e.y1-e.y0,data=new Float32Array(nx*ny*6*4);let k=0;
  const put=i=>{data[k++]=(T[i][0]-e.x0)*sc;data[k++]=(T[i][1]-e.y0)*sc;data[k++]=(Sp[i][0]-e.x0)/dx;data[k++]=(Sp[i][1]-e.y0)/dy;};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c2=a+nx+1,d=c2+1;put(a);put(b);put(d);put(a);put(d);put(c2);}
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW);
  const ap_=gl.getAttribLocation(prog,'p'),aq=gl.getAttribLocation(prog,'q');
  gl.enableVertexAttribArray(ap_);gl.vertexAttribPointer(ap_,2,gl.FLOAT,false,16,0);
  gl.enableVertexAttribArray(aq);gl.vertexAttribPointer(aq,2,gl.FLOAT,false,16,8);
  gl.uniform2f(gl.getUniformLocation(prog,'size'),W,H);
  gl.viewport(0,0,W,H);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES,0,nx*ny*6);
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.drawImage(c,0,0);
  return true;
}

// Saved as {g: recipes (each once), r: [tile kind, recipe number, T (6 numbers)] per record}
// an exact pattern's strokes (02d) are saved as one record per orbit: the twins a paint mode makes are worked out again on opening
// (x:1). Only when every stroke's records lie together and each orbit is whole; else all records are saved as they are.
function exactReps(art){
  const key=r=>r.s+'|'+r.T.join(),out=[];
  let i=0;const seenG=new Set();
  while(i<art.length){
    const g=art[i].g;let j=i;while(j<art.length&&art[j].g===g)j++;
    if(seenG.has(g))return null;seenG.add(g);
    const md=g.pm||'i',recs=art.slice(i,j);
    if(md==='m'){out.push(...recs);i=j;continue;}
    const have=new Set(recs.map(key)),done=new Set();
    for(const r of recs){
      if(done.has(key(r)))continue;
      const full=FIXED.recordsOf({s:r.s,t:inv(r.T)},md);
      for(const q of full){const k=key(q);if(!have.has(k))return null;done.add(k);}
      out.push(r);
    }
    if(done.size!==have.size)return null;
    i=j;
  }
  return out;
}
function artSave(art,exact){
  let x1=false;if(exact){const e=exactReps(art);if(e){art=e;x1=true;}}
  const gs=[],gi=new Map();
  const bs=[],bi=new Map();
  const r=art.map(x=>{let i=gi.get(x.g);if(i===undefined){i=gs.length;gi.set(x.g,i);const {live,...g}=x.g;
    if(g.pb){let j=bi.get(g.pb);if(j===undefined){j=bs.length;bi.set(g.pb,j);bs.push(g.pb);}g.pb=j;}gs.push(g);}return [x.s,i,...x.T.map(r3)];});
  return {g:gs,r,...(bs.length?{b:bs}:{}),...(x1?{x:1}:{})};
}
// a saved pattern brush (P9d), checked; n counts its points
// the gap may go below zero (copies overlap); at -1 they would never get anywhere along the line
const PB_GAP=-0.8;
function brushRead(b,bad,num,nums,col){
  if(!b||typeof b!=='object'||!num(b.len)||b.len<0.3||b.len>4||!num(b.gap)||b.gap<PB_GAP||b.gap>3||(b.mode!=='stamp'&&b.mode!=='bend')||(b.one!==undefined&&(b.one!==true||b.mode!=='stamp'))||typeof b.f!=='boolean'
    ||(b.bc!==undefined&&(!col(b.bc)||b.bc.length!==7))
    ||!Array.isArray(b.art)||!b.art.length||b.art.length>400)bad();
  let n=0;
  const art=b.art.map(q=>{
    if(!q||typeof q!=='object'||!col(q.c)||q.c.length!==7)bad();
    if(q.kp!==undefined&&(q.kp!==true||!b.f))bad();const kp=q.kp?{kp:true}:{};  // P10b: a part on the keep layer
    if(q.k==='line'){if(!nums(q.p,2,true)||!num(q.w)||q.w<=0||q.w>2)bad();n+=q.p.length/2;return Object.freeze({k:'line',p:q.p.slice(),w:q.w,c:q.c.toLowerCase(),...kp});}
    if(q.k==='fill'){if(!Array.isArray(q.loops)||!q.loops.length||!q.loops.every(l=>nums(l,6,true)))bad();n+=q.loops.reduce((a,l)=>a+l.length/2,0);
      return Object.freeze({k:'fill',loops:q.loops.map(l=>l.slice()),c:q.c.toLowerCase(),...kp});}
    bad();
  });
  if(n>40000)bad();
  const o={len:b.len,gap:b.gap,mode:b.mode,...(b.one?{one:true}:{}),f:b.f,...(b.bc?{bc:b.bc.toLowerCase()}:{}),art:Object.freeze(art)};Object.defineProperty(o,'n',{value:n});return Object.freeze(o);
}
// one brush on its own (My brushes, P9f), checked the same way; throws if odd
function readBrush(b){
  const bad=()=>{throw new Error('bad brush');},num=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1e6;
  const nums=(a,min,even)=>Array.isArray(a)&&a.length>=min&&(!even||a.length%2===0)&&a.every(num);
  const col=c=>typeof c==='string'&&/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c);
  return brushRead(b,bad,num,nums,col);
}
// read saved strokes, refusing anything odd (files and links come from anywhere)
function artRead(o,count,sym){   // sym: the exact kind the strokes belong to (02d), when it is not the one in hand yet (opening a file)
  const bad=()=>{throw new Error('bad paint');},num=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<1e6;
  const nums=(a,min,even)=>Array.isArray(a)&&a.length>=min&&(!even||a.length%2===0)&&a.every(num);
  const col=c=>typeof c==='string'&&/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c),cols=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(col);
  if(!o||typeof o!=='object'||!Array.isArray(o.g)||!Array.isArray(o.r)||o.g.length>50000||o.r.length>400000)bad();
  let total=0;
  const bs=o.b===undefined?[]:Array.isArray(o.b)&&o.b.length<=200?o.b.map(b=>brushRead(b,bad,num,nums,col)):bad();
  for(const b of bs)total+=b.n;
  const gs=o.g.map(q=>{
    if(q&&typeof q==='object'&&q.k==='photo'){   // a photo (08k): a picture's id, its middle and frame; no colour, no look but opacity
      if(typeof q.id!=='string'||!PIC_ID.test(q.id)||!nums(q.o,2)||q.o.length!==2||!nums(q.F,4)||q.F.length!==4||Math.abs(q.F[0]*q.F[3]-q.F[1]*q.F[2])<1e-9)bad();
      if(['c','e','own','pm','sf','fx','fs','fc','w','f','kind','a','p','loops'].some(k=>q[k]!==undefined))bad();
      total++;const g={k:'photo',id:q.id,o:q.o.slice(),F:q.F.slice()};
      if(q.ly!==undefined){if(!Number.isInteger(q.ly)||q.ly<1||q.ly>9999)bad();if(q.ly>1)g.ly=q.ly;}
      if(q.nm!==undefined){if(typeof q.nm!=='string'||!q.nm.trim()||q.nm.length>60)bad();g.nm=q.nm;}
      if(q.hd!==undefined){if(q.hd!==1)bad();g.hd=1;}
      if(q.gi!==undefined){if(!Number.isInteger(q.gi)||q.gi<1||q.gi>9999)bad();g.gi=q.gi;}
      if(q.op!==undefined){if(!num(q.op)||q.op<=0||q.op>1)bad();if(q.op<1)g.op=q.op;}
      if(q.fill!==undefined){if(q.fill!==1)bad();g.fill=1;}   // covers its tile (photoRefill, 08k)
      return g;
    }
    if(q&&typeof q==='object'&&q.k==='text'){const g=textRead(q,bad,num,nums,col);total+=g.x.length;return g;}   // words (08l)
    if(!q||typeof q!=='object'||!col(q.c))bad();
    const g={k:q.k,c:q.c.toLowerCase()};
    if(q.k==='line'||q.k==='dots'){
      if(!nums(q.p,2,true))bad();const n=q.p.length/2;total+=n;g.p=q.p.slice();
      if(q.k==='line'){if(!num(q.w)||q.w<=0)bad();g.w=q.w;if(q.ws!==undefined){if(!nums(q.ws,n)||q.ws.length!==n)bad();g.ws=q.ws.slice();}if(q.e)g.e=1;
        if(q.mg!==undefined){if((q.mg!=='vine'&&q.mg!=='pat')||!Number.isInteger(q.sd)||q.sd<0||q.sd>4294967295||q.e||q.cs!==undefined||q.sf!==undefined)bad();g.mg=q.mg;g.sd=q.sd;
          if(q.mg==='pat'){if(!Number.isInteger(q.pb)||q.pb<0||q.pb>=bs.length)bad();g.pb=bs[q.pb];}else if(q.pb!==undefined)bad();
          // P9g: the stroke's own reshaping (vine: leaf size and spacing; pattern: gap and piece length)
          const fac=(k,lo,hi,ok)=>{if(q[k]===undefined)return;if(!ok||!num(q[k])||q[k]<lo||q[k]>hi)bad();g[k]=q[k];};
          fac('ls',0.2,4,q.mg==='vine');fac('lg',0.2,4,q.mg==='vine');fac('gp',PB_GAP,4,q.mg==='pat');fac('pl',0.2,4,q.mg==='pat');}
        else if(q.ls!==undefined||q.lg!==undefined||q.gp!==undefined||q.pl!==undefined)bad();}
      else{if(!num(q.r)||q.r<=0)bad();g.r=q.r;}
      if(q.cs!==undefined){if(!cols(q.cs,n))bad();g.cs=q.cs.map(c=>c.toLowerCase());}
    }else if(q.k==='rect'||q.k==='ellipse'||q.k==='stamp'){
      if(!nums(q.o,2)||q.o.length!==2||!nums(q.F,4)||q.F.length!==4)bad();g.o=q.o.slice();g.F=q.F.slice();total++;
      if(q.k==='stamp'){if(!STAMPS.includes(q.kind)||!num(q.a))bad();g.kind=q.kind;g.a=q.a;}
      else{if(!num(q.w)||q.w<=0)bad();g.w=q.w;g.f=q.f===true;}
    }else if(q.k==='fill'){
      if(!Array.isArray(q.loops)||!q.loops.length||q.loops.length>10000||!q.loops.every(l=>nums(l,6,true)))bad();
      g.loops=q.loops.map(l=>{total+=l.length/2;return l.slice();});
      if(['gr','c2','gk','st','md','sh','ok','rp','rn'].some(k=>q[k]!==undefined)){
        // a gradient (P6: two colours c and c2; P6.5: stops st, midpoints md, sharpness sh, smooth mixing ok, repeat rp/rn, shapes)
        if(!nums(q.gr,4)||q.gr.length!==4)bad();g.gr=q.gr.slice();
        if(q.gk!==undefined){if(!['r','s','m'].includes(q.gk))bad();g.gk=q.gk;}
        if(q.st!==undefined){
          if(q.c2!==undefined||!Array.isArray(q.st)||q.st.length<2||q.st.length>GRAD_STOPS_MAX)bad();let last=0;
          g.st=q.st.map(e=>{if(!Array.isArray(e)||e.length!==2||!num(e[0])||e[0]<last||e[0]>1||!col(e[1]))bad();last=e[0];return [e[0],e[1].toLowerCase()];});
        }else{if(!col(q.c2))bad();g.c2=q.c2.toLowerCase();}
        const n=stopsOf(g).length;
        if(q.md!==undefined){if(!nums(q.md,n-1)||q.md.length!==n-1||!q.md.every(v=>v>=0.02&&v<=0.98))bad();g.md=q.md.slice();}
        if(q.sh!==undefined){if(!num(q.sh)||q.sh<0||q.sh>1)bad();if(q.sh>0)g.sh=q.sh;}
        if(q.ok!==undefined){if(q.ok!==1)bad();g.ok=1;}
        if(q.rp!==undefined){if(q.rp!=='r'&&q.rp!=='b')bad();g.rp=q.rp;}
        if(q.rn!==undefined){if(!Number.isInteger(q.rn)||q.rn<1||q.rn>GRAD_CYCLES||g.gk!=='s'||!g.rp)bad();g.rn=q.rn;}
      }
    }else bad();
    if(q.own!==undefined){if(q.own!==1||(q.k!=='stamp'&&q.k!=='line')||q.e)bad();g.own=1;}
    if(q.ly!==undefined){if(!Number.isInteger(q.ly)||q.ly<1||q.ly>9999)bad();if(q.ly>1)g.ly=q.ly;}
    // I8 step 3: an own name, hidden, and the group it belongs to
    if(q.nm!==undefined){if(typeof q.nm!=='string'||!q.nm.trim()||q.nm.length>60)bad();g.nm=q.nm;}
    if(q.hd!==undefined){if(q.hd!==1)bad();g.hd=1;}
    if(q.gi!==undefined){if(!Number.isInteger(q.gi)||q.gi<1||q.gi>9999)bad();g.gi=q.gi;}
    if(q.op!==undefined){if(!num(q.op)||q.op<=0||q.op>1||q.k==='stamp')bad();if(q.op<1)g.op=q.op;}
    if(q.pm!==undefined){if((q.pm!=='f'&&q.pm!=='m'&&q.pm!=='s')||!(count>2))bad();g.pm=q.pm;}  // exact shapes paint mode (02d)
    if(q.sf!==undefined){if(!num(q.sf)||q.sf<0||q.sf>1||q.k!=='line')bad();if(q.sf>0)g.sf=q.sf;}
    // P10: Neon ('n') or Metallic ('m'), with a strength
    if(q.fx!==undefined||q.fs!==undefined){if((q.fx!=='n'&&q.fx!=='m')||!num(q.fs)||q.fs<0||q.fs>1||q.e)bad();g.fx=q.fx;g.fs=q.fs;}
    if(q.fc!==undefined){if(q.fx!=='n'||!num(q.fc)||q.fc<0||q.fc>1)bad();if(q.fc<1)g.fc=q.fc;}
    if(total>4e6)bad();
    return g;
  });
  const art=o.r.map(x=>{
    if(!Array.isArray(x)||x.length!==8||!(x[0]===0||(x[0]===1&&count===2)||(count>2&&Number.isInteger(x[0])&&x[0]>0&&x[0]<count))||!Number.isInteger(x[1])||x[1]<0||x[1]>=gs.length)bad();
    const T=x.slice(2);if(!T.every(num)||Math.abs(T[0]*T[3]-T[1]*T[2])<1e-9)bad();
    return {s:x[0],T,g:gs[x[1]]};
  });
  if(o.x!==undefined){   // an exact pattern's strokes: one record per orbit, the twins are made again (see exactReps)
    if(o.x!==1||!(count>2))bad();
    const all=[];
    for(const r of art){
      for(const q of FIXED.recordsOf({s:r.s,t:inv(r.T)},r.g.pm||'i',sym))all.push({s:q.s,T:q.T,g:r.g});
      if(all.length>400000)bad();
    }
    return all.length?all:NOART;
  }
  return art.length?art:NOART;
}
