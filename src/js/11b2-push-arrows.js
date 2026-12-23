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
function pushInfo(at,o,kind){
  const M=screen(),reach=Math.max(8,M.s*0.8,reachNow(M,kind));
  // a press on an edge is between two tiles: the outlined tile in the middle is meant if the press is on its edge
  const outline=(s,t)=>Math.min(...shapes()[s].map(l=>sideFar(M,at,l.pts.concat([l.pts[0]]),t)));
  if(o.s!==AIR){const mid=shapes().map((_,s)=>s).filter(s=>outline(s,I)<=6).sort((a,b)=>(b===o.s)-(a===o.s))[0];if(mid!==undefined)o={s:mid,t:I};}
  const info={at,t:o.t,s:o.s,g:null,mirror:Infinity,other:Infinity};
  if(o.s===AIR)return info;
  let near=null;
  for(const side of tileSides()){
    if(side.s!==o.s)continue;
    const pts=side.loop.edge||side.loop.pts,d=sideFar(M,at,side.idx.map(i=>pts[i]),o.t);
    if(onMirror(side)){if(d<info.mirror)info.mirror=d;}
    else if(d<info.other){info.other=d;near=side;}
  }
  // (a strip's free top and bottom are not in the list of sides: a press nearer to one of them than to any side has no partner)
  const whole=outline(o.s,o.t);
  if(near&&info.other<=reach&&info.other<info.mirror&&info.other<=whole+4&&near.nb.s===near.s)info.g=comp(o.t,comp(inv(near.nb.t),inv(o.t)));
  return info;
}
// the arrows (dots) of a sculpt stroke in hand: the ends on screen, one pair here and one where it comes out
function pushMarks(M){
  const d=drag,i=d.info;if(!i||!i.g||!$('pushShow').checked)return null;
  if(d.kind!=='push'){const p=d.tip||d.from;return {dots:[PT(M,...p),PT(M,...ap(i.g,...p))]};}
  if(!d.tip)return null;
  const a=d.from,v=[d.tip[0]-a[0],d.tip[1]-a[1]],A=PT(M,...a),B=PT(M,...d.tip),len=Math.hypot(B[0]-A[0],B[1]-A[1]);
  if(len<6)return null;
  const f=Math.min(1,PUSH_ARROW/len),b=[a[0]+v[0]*f,a[1]+v[1]*f];
  return {arrows:[[A,PT(M,...b)],[PT(M,...ap(i.g,...a)),PT(M,...ap(i.g,...b))]]};
}
function drawArrow(c,a,b){
  const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d,h=Math.min(13,d*0.7),base=[b[0]-ux*h,b[1]-uy*h];
  const shaft=(w,col)=>{c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(base[0],base[1]);c.lineWidth=w;c.strokeStyle=col;c.stroke();};
  c.lineCap='round';c.lineJoin='round';shaft(8,'#15161c');shaft(4,'#ffd23f');
  c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(base[0]-uy*h*0.7,base[1]+ux*h*0.7);c.lineTo(base[0]+uy*h*0.7,base[1]-ux*h*0.7);c.closePath();
  c.lineWidth=3.5;c.strokeStyle='#15161c';c.stroke();c.fillStyle='#ffd23f';c.fill();
}
function drawPushMarks(c,M){
  const m=pushMarks(M);if(!m)return;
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
const cellsSame=(a,b)=>a.s.length===b.s.length&&a.s.every((v,k)=>v===b.s[k]&&same(a.h[k],b.h[k]));
const tileCells=(t,s)=>t.s.reduce((n,v)=>n+(s===undefined?v!==AIR:v===s),0);
// d: the stroke just ended, up: where the pointer let go, told: another message has already said what happened
function pushSays(d,up,told,moved){
  const i=d.info;if(!i||tour||told||d.saidMin||d.saidStrip||isLocked())return;
  if(!moved){
    if(d.kind!=='push'||Math.hypot(up[0]-i.at[0],up[1]-i.at[1])<8)return;
    const M=screen(),R=pushRadius(M);
    if(i.mirror<=R&&i.mirror<=i.other+1){say('This side is on a mirror, so it stays straight.'+(lightSides(i)?' Try another side.':''));return;}
    if(i.s!==AIR&&symmetryMarks(i.s).turns.some(({p})=>{const q=PT(M,...ap(i.t,...p));return Math.hypot(q[0]-i.at[0],q[1]-i.at[1])<=R;})){say('This is a turning point. It stays put; push beside it.');return;}
    say('Nothing moved. Push from an edge, or a bit further.');return;
  }
  const key=S.sym+'|'+S.count;
  // (a strip's free top and bottom have no partner and change the tile's size: nothing is said there)
  if(lineSeen.has(key)||G.strip&&(!i.g||tileCells(S)!==tileCells(d.start)))return;
  lineSeen.add(key);
  say(S.count===2&&tileCells(S,0)!==tileCells(d.start,0)?'What one shape gains, the other gives up.':'Add here, and the same amount comes off there. Your tile stays the same size.');
}
