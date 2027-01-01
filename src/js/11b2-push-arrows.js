// ---------- the edge explains itself (phase 20b step 1, reviews/20b-edges-speak-plan.md) ----------
// While Push, Grow or Carve is held, a small arrow (Grow, Carve: a dot) shows at the pointer and another where the same
// change comes out on the SAME tile. Worked out once at the press: the side under the pointer (11b) and the copy it is on
// give one map g that carries that side onto its partner side. Nothing is traced per frame. Also here: the one line after
// the first push, and why nothing moved. Marks are drawn by draw() only, so exports never have them.
const PUSH_ARROW=56;  // the longest arrow, in screen pixels
const samePoint=(a,b)=>Math.abs(a[0]-b[0])<1e-6&&Math.abs(a[1]-b[1])<1e-6;
// is this side on a mirror: its neighbour is the tile's mirror image, and that mirror keeps both ends in place (as mirrorRuns)
function onMirror(side){
  const t=side.nb.t;if(side.nb.s!==side.s||t[0]*t[3]-t[1]*t[2]>0)return false;
  const raw=side.loop.raw,a=raw[side.idx[0]],b=raw[side.idx[side.idx.length-1]];
  return samePoint(ap(t,...a),a)&&samePoint(ap(t,...b),b);
}
// screen distance from at to a line of lattice points on copy t
function sideFar(M,at,pts,t){
  let best=Infinity,p=null;
  for(const v of pts){const q=PT(M,...ap(t,...v));
    if(p){const dx=q[0]-p[0],dy=q[1]-p[1],u=Math.max(0,Math.min(1,((at[0]-p[0])*dx+(at[1]-p[1])*dy)/(dx*dx+dy*dy||1)));best=Math.min(best,Math.hypot(at[0]-p[0]-u*dx,at[1]-p[1]-u*dy));}
    else best=Math.min(best,Math.hypot(at[0]-q[0],at[1]-q[1]));
    p=q;}
  return best;
}
// the brush's reach on screen
const reachNow=(M,kind)=>kind==='push'?pushRadius(M):(bv()-0.5)*M.s+M.s/2;
// What the press was on, for the copy o of the tile under it: the nearest mirror side and the nearest other side, and the
// map g to where the same change comes out (null: no partner, or the other shape takes it, or a mirror)
function pushInfo(at,o,kind,late){
  const M=screen(),reach=Math.max(8,M.s*0.8,reachNow(M,kind));
  // a press on an edge is between two tiles: the outlined tile in the middle is meant if the press is on its edge
  const outline=(s,t)=>Math.min(...shapes()[s].map(l=>sideFar(M,at,l.pts.concat([l.pts[0]]),t)));
  if(o.s!==AIR&&!spiralOn()){const mid=shapes().map((_,s)=>s).filter(s=>outline(s,I)<=6).sort((a,b)=>(b===o.s)-(a===o.s))[0];if(mid!==undefined)o={s:mid,t:I};}
  const info={at,t:o.t,s:o.s,g:null,mirror:Infinity,other:Infinity,dir:null};
  if(o.s===AIR)return info;
  let near=null,nearD=Infinity;
  for(const side of tileSides()){
    if(side.s!==o.s)continue;
    const pts=side.loop.edge||side.loop.pts,d=sideFar(M,at,side.idx.map(i=>pts[i]),o.t);
    if(onMirror(side)){if(d<info.mirror)info.mirror=d;}
    else if(d<info.other){info.other=d;near=side;}
    if(d<nearD){nearD=d;info.dir=side.idx.map(i=>pts[i]);}   // (the side pressed, mirror or not: which way it runs, for the words)
  }
  // (a strip's free top and bottom are not in the list of sides: a press nearer to one of them than to any side has no partner)
  // the nearest side that can move, within the brush, even when a mirror side is nearer. (A strip's free top and bottom are
  // not in the list of sides: a press nearer to one of them than to any side has no partner)
  if(near&&info.other<=reach&&(!G.strip||Math.min(info.other,info.mirror)<=outline(o.s,o.t)+4)&&near.nb.s===near.s)info.g=comp(o.t,comp(inv(near.nb.t),inv(o.t)));
  // (a mirror side is nearer than the side that moves: the arrows stand on the moving side, at its point nearest the finger,
  // as the finger's own place would come out off this tile)
  if(info.g&&(late||info.mirror<info.other))info.q=nearestOn(M,at,near.idx.map(i=>(near.loop.edge||near.loop.pts)[i]),o.t);
  return info;
}
// A drag that began inside the tile, out of reach of every side: the side is looked for where the drag has got to, once the tile has
// changed, on the outline it had at the press. A few looks at most, a little way apart, as each works the outlines out anew
function pushLate(d){
  const i=d.info;if(i.g||i.s===AIR||(d.looks||0)>=5||!$('pushShow').checked)return;
  const at=PT(screen(),...d.tip),was=d.lookAt||i.at;if(Math.hypot(at[0]-was[0],at[1]-was[1])<6||cellsSame(S,d.start))return;
  d.looks=(d.looks||0)+1;d.lookAt=at;
  const keep=S,c=cache;S=d.start;cache=null;
  try{const l=pushInfo(at,{s:i.s,t:i.t},d.kind,true);if(l.g&&l.s===i.s){i.g=l.g;i.t=l.t;i.q=l.q;}}finally{S=keep;cache=c;}
}
// the lattice point of a line on copy t nearest screen point at
function nearestOn(M,at,pts,t){
  let best=null,bd=Infinity,p=null,was=null;
  for(const v of pts){const w=ap(t,...v),q=PT(M,...w);
    if(p){const dx=q[0]-p[0],dy=q[1]-p[1],u=Math.max(0,Math.min(1,((at[0]-p[0])*dx+(at[1]-p[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(at[0]-p[0]-u*dx,at[1]-p[1]-u*dy);
      if(d<bd){bd=d;best=[was[0]+(w[0]-was[0])*u,was[1]+(w[1]-was[1])*u];}}
    p=q;was=w;}
  return best;
}
// the point of the tile's outline nearest the brush's centre, if where it comes out is on the outline too (else the centre)
function onEdge(M,i,p){
  const at=PT(M,...p);let best=null,bd=Infinity;
  const near=(q,fn)=>{for(const l of shapes()[i.s]){const r=l.pts;for(let n=0;n<r.length;n++){const a=ap(i.t,...r[n]),b=ap(i.t,...r[(n+1)%r.length]),dx=b[0]-a[0],dy=b[1]-a[1],
    u=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(dx*dx+dy*dy||1))),x=[a[0]+u*dx,a[1]+u*dy];fn(x,Math.hypot(q[0]-x[0],q[1]-x[1]));}}};
  near(p,(x,dist)=>{if(dist<bd){bd=dist;best=x;}});
  if(!best)return p;
  let off=Infinity;near(ap(i.g,...best),(x,dist)=>{off=Math.min(off,dist);});
  const q=PT(M,...best);
  return off<=1&&Math.hypot(q[0]-at[0],q[1]-at[1])<=reachNow(M,'add')?best:p;
}
// Where the same change comes out on screen, for lattice points a and b on the pressed side: their images under g, on the SAME
// tile. The flat wall and the Curved views draw a lattice point in one place, so that is exact. Not on the disc, which draws it
// in many: following the tile's inside from the finger was tried (2026-12-30) and was still wrong for 1 press in 5.
function comesOut(M,d,a,b){
  if(spiralOn()&&spiral.kind==='disc')return null;
  const p=PT(M,...ap(d.info.g,...a)),q=b&&PT(M,...ap(d.info.g,...b)),seen=v=>!v.far&&isFinite(v[0]+v[1]);
  return seen(p)&&(!b||seen(q))?[p,q]:null;   // (the far side of the ball: out of sight)
}
// the arrows (dots) of a sculpt stroke: the ends on screen, one pair here and one where it comes out
function pushMarks(M,d=drag){
  const i=d&&d.info;if(!i||!i.g||!$('pushShow').checked)return null;
  if(d.kind!=='push'){
    const p=onEdge(M,i,d.tip||d.from);
    const o=comesOut(M,d,p);return {dots:o?[PT(M,...p),o[0]]:[PT(M,...p)]};
  }
  if(!d.tip)return null;
  const a=i.q||d.from,v=[d.tip[0]-d.from[0],d.tip[1]-d.from[1]],A=PT(M,...a),B=PT(M,a[0]+v[0],a[1]+v[1]),len=Math.hypot(B[0]-A[0],B[1]-A[1]);
  if(!(len>=6))return null;
  const f=Math.min(1,PUSH_ARROW/len),b=[a[0]+v[0]*f,a[1]+v[1]*f],arrows=[[A,PT(M,...b)]];   // (A: at the finger, or on the side that moves)
  const o=comesOut(M,d,a,b);if(o)arrows.push(o);
  return {arrows};
}
// the first time, the arrows stay lit and still for a moment beside the line that speaks of them
var linger=null,lingerTimer=0;
function lingerOn(d){linger={d,sh:shapes()};clearTimeout(lingerTimer);lingerTimer=setTimeout(()=>{linger=null;redraw();},2000);redraw();}
function drawArrow(c,a,b){
  const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d,h=Math.min(13,d*0.7),base=[b[0]-ux*h,b[1]-uy*h];
  const shaft=(w,col)=>{c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(base[0],base[1]);c.lineWidth=w;c.strokeStyle=col;c.stroke();};
  c.lineCap='round';c.lineJoin='round';shaft(8,'#15161c');shaft(4,'#ffd23f');
  c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(base[0]-uy*h*0.7,base[1]+ux*h*0.7);c.lineTo(base[0]+uy*h*0.7,base[1]-ux*h*0.7);c.closePath();
  c.lineWidth=3.5;c.strokeStyle='#15161c';c.stroke();c.fillStyle='#ffd23f';c.fill();
}
function drawPushMarks(c,M,d){
  const m=pushMarks(M,d);if(!m)return;
  c.save();
  if(m.dots)for(const [x,y] of m.dots){c.beginPath();c.arc(x,y,7,0,7);c.fillStyle='#ffd23f';c.fill();c.lineWidth=2.5;c.strokeStyle='#15161c';c.stroke();}
  else for(const [a,b] of m.arrows)drawArrow(c,a,b);
  c.restore();
}
// the sides that can move, lit for a moment after a push on a mirror side
let lit=null,litTimer=0;
function lightSides(o){
  const list=tileSides().filter(side=>side.s===o.s&&!onMirror(side)).map(side=>{const pts=side.loop.edge||side.loop.pts;return side.idx.map(i=>ap(o.t,...pts[i]));});
  if(!list.length)return false;
  lit={list,sh:shapes()};clearTimeout(litTimer);litTimer=setTimeout(()=>{lit=null;redraw();},1500);redraw();return true;
}
function drawLit(c,M){
  if(!lit)return;if(lit.sh!==shapes()){lit=null;return;}
  c.save();c.lineCap=c.lineJoin='round';
  for(const [w,col] of [[8,'rgba(20,20,30,.6)'],[4,'#ffd23f']]){c.lineWidth=w;c.strokeStyle=col;
    for(const l of lit.list){c.beginPath();l.forEach((p,i)=>{const q=PT(M,...p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.stroke();}}
  c.restore();
}
// ----- the words, on release
const lineSeen=new Set();
// the exact outline can move with no cell changing hands (26)
const outlineMoved=start=>!!S.curve&&!!start.curve&&S.curve!==start.curve&&S.curve.P.some((p,i)=>{const q=start.curve.P[i];return !q||p.length!==q.length||p.some((v,j)=>Math.hypot(v[0]-q[j][0],v[1]-q[j][1])>1e-3);});
const cellsSame=(a,b)=>a.s.length===b.s.length&&a.s.every((v,k)=>v===b.s[k]&&same(a.h[k],b.h[k]));
const tileCells=(t,s)=>t.s.reduce((n,v)=>n+(s===undefined?v!==AIR:v===s),0);
// would a push from the press by (dx, dy) screen pixels change any cell? Tried with the real push on a copy without paint.
function wouldPush(d,dx,dy){
  const keep=S,view=d.M;S=copy(keep);S.art=NOART;S.paint=[null,null];const start=copy(S);
  push(d.from,toGrid(d.info.at[0]+dx,d.info.at[1]+dy),start,d.R||pushRadius(view),view);
  if($('one').checked&&!cellsSame(S,start))tidy();
  const r=!cellsSame(S,start);S=keep;cache=null;return r;
}
const MIRROR_SAY='This side is on a mirror, so it stays straight.';
// a small Why? beside the message on screen: opens the card (42) that tells it with a picture. Goes when the message goes
// (at: where the push began, on the screen: the card then shows that side, on the tile it belongs to)
function sayWhy(kind,at){
  if(!$('explainOn').checked)return;
  const b=document.createElement('button');b.className='sayWhy';b.textContent='Why?';b.title='A small card with a moving picture of why';
  b.onclick=()=>{const g=at&&!spiralOn()?toGrid(...at):null,o=g&&ownerAtIn(...g);say('');explainOpen(kind,null,o&&o.s!==AIR?ap(inv(o.t),...g):null);};$('status').append(b);
}
// Why a push moved nothing: only what is certain
function whyStill(d,i,up){
  const M=screen(),R=pushRadius(M),dx=up[0]-i.at[0],dy=up[1]-i.at[1];
  if(i.mirror<=R&&i.mirror<=i.other+1)return MIRROR_SAY+(lightSides(i)?' Try another side.':'');
  const across=()=>wouldPush(d,-dy,dx)||wouldPush(d,dy,-dx);
  // a turning point: pressed really near one, and a push the other way does not move it either
  if(i.s!==AIR&&!i.held&&symmetryMarks(i.s).turns.some(({p})=>{const q=PT(M,...ap(i.t,...p));return Math.hypot(q[0]-i.at[0],q[1]-i.at[1])<=Math.max(12,R/4);})&&!across())
    return 'This is a turning point. It stays put; push beside it.';
  // along the side pressed, and across it would have moved something
  if(i.dir&&Math.min(i.other,i.mirror)<=R){
    const pts=i.dir.map(p=>PT(M,...ap(i.t,...p)));let k=0;
    pts.forEach((q,n)=>{if(Math.hypot(q[0]-i.at[0],q[1]-i.at[1])<Math.hypot(pts[k][0]-i.at[0],pts[k][1]-i.at[1]))k=n;});
    const a=pts[Math.max(0,k-6)],b=pts[Math.min(pts.length-1,k+6)],ux=b[0]-a[0],uy=b[1]-a[1],l=Math.hypot(ux,uy),len=Math.hypot(dx,dy);
    if(l&&Math.abs(dx*ux+dy*uy)>Math.abs(dx*uy-dy*ux)&&(wouldPush(d,-uy/l*len,ux/l*len)||wouldPush(d,uy/l*len,-ux/l*len)))return 'Push across the edge, not along it.';
  }
  return 'Nothing moved. Try a longer push.';
}
// d: the stroke just ended, up: where the pointer let go, told: another message has already said what happened
function pushSays(d,up,told,moved){
  const i=d.info;if(!i||tour||told||d.saidMin||d.saidStrip||isLocked())return;
  if(!moved){
    if(d.kind!=='push'||Math.hypot(up[0]-i.at[0],up[1]-i.at[1])<8)return;
    const why=whyStill(d,i,up);say(why);if(why.startsWith(MIRROR_SAY))sayWhy('mirror',i.at);return;
  }
  const key=S.sym+'|'+S.count;
  // (a strip's free top and bottom have no partner and change the tile's size: nothing is said there)
  if(lineSeen.has(key)||G.strip&&(!i.g||tileCells(S)!==tileCells(d.start)))return;
  lineSeen.add(key);lingerOn(d);
  say(S.count===2&&tileCells(S,0)!==tileCells(d.start,0)?'What one shape gains, the other gives up.':'Add here, and the same amount comes off there. Your tile stays the same size.');
}
