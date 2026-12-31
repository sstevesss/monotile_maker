// ---------- explainers (phase 20 step 1, reviews/20-explainers-step1-plan.md) ----------
// A "?" that waits: a small card with a question, a moving picture of the person's own wall, one or two sentences and one thing to try.
// Not a modal and never part of the drawing: its own canvas, no change to S, Undo or the main scene. The words are the plain voice of
// mockups/explainers.html, and the pictures for Never repeating, the Ball and the plain "gaps" fallback are that mock-up's own.
const EX_TAU=Math.PI*2,EX_INK='#20222a',exE=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);},exSeg=(t,a,b)=>exE((t-a)/(b-a));
var exSt={on:false,kind:null,sig:'',play:true,t:0,last:0,raf:0,timer:0,from:null,wall:null,key:'',pic:null,move:null};
const exCalm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// ----- which card -----
const exBall=()=>spiralOn()&&spiral.kind==='ball';
// every map of the wall near the middle: the group's maps with whole repeats added
function exMaps(n=3){const out=[];for(const op of G.ops)for(let m=-n;m<=n;m++)for(let k=-n;k<=n;k++)out.push([op[0],op[1],op[2],op[3],op[4]+m*G.W,op[5]+k*G.H]);return out;}
const exFlips=g=>g[0]*g[3]-g[1]*g[2]<0;
const exTurns=()=>G.ops.reduce((m,o)=>exFlips(o)?m:Math.max(m,turnOrder(o)),1);
// flip-slides and no mirror: a mirror done twice is nothing at all
function exGlide(){const f=exMaps(2).filter(exFlips);return f.length>0&&!f.some(g=>same(comp(g,g),I));}
function explainFor(){
  if(aperOn())return 'never';
  if(exBall())return 'ball';
  return exGlide()?'glide':exTurns()>1?'turn':exCards()[0];
}
// the sides of the tile that lie on a mirror (11b2)
const exMirrors=()=>G.fixed?[]:tileSides().filter(onMirror);
// can a push come out somewhere else on the tile? Not on a strip whose sides all lie on mirrors: only its top or bottom moves
const exBites=()=>!G.strip||tileSides().some(s=>!onMirror(s));
function exCards(){
  if(aperOn())return ['never'];
  return [...(exBites()?['gaps']:[]),...(exMirrors().length?['mirror']:[]),...(exTurns()>1?['turn']:[]),...(exGlide()?['glide']:[]),'k17',...(exBall()?['ball']:[])];
}
// ----- the words (one wording per fact, and what never to say: reviews/20-one-plan.md) -----
const EX_NUM={2:['half','Two'],3:['third','Three'],4:['quarter','Four'],6:['sixth','Six']};
function exWords(kind){
  const locked=!aperOn()&&isLocked(),paint='Paint an eye, and see which way each copy looks.';
  if(kind==='gaps'&&locked)return {tab:'No gaps',q:'Why is there never a gap?',
    say:'The copies fill the whole wall, with no gap and no overlap. This shape is fixed, so paint is how you change it.',go:paint,
    more:'<p>Each kind of repeat has shapes that fill the wall by following its rule. Here every side has to stay where it is, so the shape cannot be pushed.</p>'};
  if(kind==='gaps'){
    const map='<p>The app keeps a map of the whole wall, made of tiny squares or triangles. Each one belongs to exactly one tile. Pushing only changes who owns them, so a gap has nowhere to appear.</p>';
    if(S.count>1)return {tab:'No gaps',q:'I only pushed one shape. Why did the other change?',
      say:'The two shapes share this edge. What one shape gains, the other gives up, so there is never a gap.',
      go:'Push a bump out of one shape, and find the bite in the other.',more:map};
    if(G.strip)return {tab:'No gaps',q:'I only pulled one side. What moved the other?',
      say:'Every tile in the strip is a copy of yours. Push a bump into next door, and the same bite comes out of your own tile. A free top or bottom touches nobody, so it just grows.',
      go:'Push a side, then the top. Which one comes out somewhere else?',more:map};
    const slides=G.ops.length===1;return {tab:'No gaps',q:slides?'I only pulled one side. What moved the other?':'I only pushed here. What moved over there?',
    say:slides?'The bump you push out here is bitten out of the tile next door. Next door is the same tile, so yours gets that same bite on its opposite side.':'Every tile is a copy of yours. Push a bump into next door, and the same bite comes out of your own tile, so it stays the same size.',
    go:'Push a bump out, then look for the matching bite.',
    more:map+(slides?'<p>Here every copy is slid, never turned or flipped. Mathematicians call a slide a translation. With other kinds of repeat the bite can come out on another side, or further along the same one.</p>':
      '<p>Where the bite comes out depends on the kind of repeat: on another side, or further along the same one, and perhaps turned or flipped.</p>')};}
  if(kind==='mirror')return {tab:'Mirror sides',q:'Why won’t this side move?',
    say:'This side is on a mirror, so it stays straight. Push a bump out, and its reflection pushes one back at the same spot. That spot cannot belong to both tiles.',
    go:locked?paint:exBites()?'Push a side that is not on a mirror. That one can move.':'Push the top instead. That one can move.',
    more:'<p>Mathematicians call a mirror move a reflection. With Push in hand, point at your tile: every mirror side shows a small M.'+(locked?' Here every side is on a mirror, so the whole shape is fixed.':'')+'</p>'};
  if(kind==='turn'){const n=exTurns(),[part,many]=EX_NUM[n]||EX_NUM[2];return {tab:'The dots',q:`Why is there a ${n} on this dot?`,
    say:`The whole wall can turn around this dot. Give it a ${part} turn and every tile lands exactly on a tile. ${many} of those bring you home.`,
    go:locked?paint:'Push an edge near a numbered dot, and watch it change all the way round.',
    more:'<p>A 2 means half turns, a 3 third turns, a 4 quarter turns and a 6 sixth turns. The shapes land on each other; the colours may not. Mathematicians call a turn a rotation.</p><p>There is never a 5: a flat pattern that repeats has no fifth turns. <a href="https://en.wikipedia.org/wiki/Crystallographic_restriction_theorem" target="_blank" rel="noopener" title="Opens Wikipedia in a new tab">Why there is no 5</a></p>'};}
  if(kind==='glide')return {tab:'Flip-slides',q:'Why are some tiles back to front?',
    say:'They were flipped over and slid along, in one move. Your footprints do the same: left, right, left, right.',go:paint,
    more:'<p>A flip and a slide done as one move is called a glide reflection.'+(locked?'':' A side that lies on a mirror has to stay straight. This kind has no mirrors, so every side of the tile can be pushed.')+'</p>'};
  if(kind==='k17')return {tab:'Only 17?',q:'Only 17? I have made loads already.',
    say:'You can make endless tile shapes. What runs out is the rules for repeating them over a flat wall: there are exactly 17.',
    go:'Look at a floor, a scarf or a brick wall. Can you find one with a turn in it?',
    more:'<p>Evgraf Fedorov proved it in 1891. The Repeat menu has more than 17 cards: some use the same rule with another starting shape, and strips and never-repeating patterns are different families.</p><p>A card names the rule you start from. The finished wall can have more: plain squares made with Slides only can also be turned and mirrored.</p><p><a href="https://en.wikipedia.org/wiki/Wallpaper_group" target="_blank" rel="noopener" title="Opens Wikipedia in a new tab">The 17 kinds of repeat</a></p>'};
  if(kind==='never')return {tab:'Never repeats',q:'It is all the same few shapes. How can it never repeat?',
    say:'Lay a copy on top and slide it. At a good spot, many tiles match (the coloured ones). The whole pattern never does, wherever else you slide it. Mathematicians proved it.',
    go:'Pick two patches that look alike and face the same way. Follow them outwards until they differ.',
    more:'<p>The picture shows two diamonds found by Roger Penrose in the 1970s, with a rule about which edges may touch. In 2023 four people found one shape that does it alone, if some copies may be flipped over: the hat. Its relative, the spectre, needs no flipping.</p><p>N. G. de Bruijn showed in 1981 that five sets of parallel lines give this pattern, which is another way to see why it never repeats. Our picture is made his way.</p><p><a href="https://cs.uwaterloo.ca/~csk/hat/" target="_blank" rel="noopener" title="Opens the authors’ page in a new tab">The hat</a>, <a href="https://en.wikipedia.org/wiki/Penrose_tiling" target="_blank" rel="noopener" title="Opens Wikipedia in a new tab">Penrose tilings</a>, <a href="https://doi.org/10.1016/1385-7258(81)90016-0" target="_blank" rel="noopener" title="Opens the paper’s page in a new tab. It is written for mathematicians">de Bruijn’s paper</a></p>'};
  return {tab:'The ball',q:'Why do the tiles shrink near the top of the ball?',
    say:'A flat sheet cannot wrap a ball without stretching or shrinking somewhere. Here every corner keeps its angle, so the tiles have to change size.',
    go:'Drag beside the ball to turn it, and look down on the top. The bottom does the same.',
    more:'<p>Carl Friedrich Gauss proved in 1827 that no flat map of a ball can keep every distance true. Every map has to choose what to spoil.</p><p><a href="https://en.wikipedia.org/wiki/Theorema_Egregium" target="_blank" rel="noopener" title="Opens Wikipedia in a new tab">Gauss’s theorem</a></p>'};
}
// ----- geometry of the own-wall pictures -----
const exPath=(x,pts)=>{pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();};
// The outlines for the small pictures: the cells' stairs are averaged away with the app's own smoothing (06), which keeps
// junctions and gives both neighbours the same line. Curves and exact shapes are smooth already.
let exSm=null,exSmFor=null;
function exSh(){
  const sh=shapes();if(exSmFor===sh)return exSm;
  exSmFor=sh;return exSm=G.fixed||sh[0].some(l=>l.edge)?sh:sh.map((_,s)=>outline(s,Math.max(val('smooth'),SMOOTH_START)));
}
// a side of the tile (11b) as a line of the smoothed outline
const exLine=side=>{const l=exSh()[side.s][shapes()[side.s].indexOf(side.loop)]||side.loop,p=l.edge||l.pts;return side.idx.map(i=>p[i]).filter(Boolean);};
// the outline of the copy g of tile s on the card's picture
function exLoops(x,M,s,g){for(const l of exSh()[s])exPath(x,l.pts.map(p=>P(M,...ap(g,...p))));}
// lattice -> picture, as lookPlace (28h) does: the view's turn, stretch and corner angle, with lattice point mid at the middle
function exPlace(mid,w,h,tiles){
  const b=basis(val('rot')),area=G.K/S.count*GRID.cellArea*Math.abs(b.a*b.d-b.b*b.c),k=h/(tiles*Math.sqrt(area));
  const M={a:b.a*k,b:b.b*k,c:b.c*k,d:b.d*k,s:k,e:0,f:0},q=P(M,...mid);M.e=w/2-q[0];M.f=h/2-q[1];return M;
}
const exMiddle=s=>{const p=shapes()[s].flatMap(l=>l.pts);return p.reduce((m,q)=>[m[0]+q[0]/p.length,m[1]+q[1]/p.length],[0,0]);};
// what the lattice map g does on the picture, part way there: f turns, flips or slides it (a flip goes over first, then slides).
// Returns a point map; at f = 0 nothing moves and at f = 1 it is exactly g.
// mid (a point on the picture): a flip then swings over with a little depth about it, so it never looks like a squashed tile
function exMotion(M,g,f,mid){
  const o=P(M,0,0),det=M.a*M.d-M.b*M.c,back=(x,y)=>[(M.d*(x-M.e)-M.c*(y-M.f))/det,(-M.b*(x-M.e)+M.a*(y-M.f))/det];
  const to=(x,y)=>P(M,...ap(g,...back(x,y))),t=to(0,0),u=to(1,0),a=u[0]-t[0],b=u[1]-t[1];
  if(exFlips(g)){
    const th=Math.atan2(b,a)/2,e=[Math.cos(th),Math.sin(th)],n=[-e[1],e[0]],sl=t[0]*e[0]+t[1]*e[1],off=(t[0]*n[0]+t[1]*n[1])/2;
    const an=Math.PI*exE(f*1.8),k=Math.cos(an),go=exE(f*1.8-.8)*sl;
    const am=mid?mid[0]*e[0]+mid[1]*e[1]:0,deep=mid&&an<Math.PI?Math.sin(an)/(M.s*Math.sqrt(G.K/S.count)*2.2):0;
    const map=(x,y)=>{const r=y*n[1]+x*n[0]-off,z=deep?1/Math.max(.4,1-r*deep):1,al=am+(x*e[0]+y*e[1]-am)*z+go,pe=off+r*k*z;return [al*e[0]+pe*n[0],al*e[1]+pe*n[1]];};
    map.side=Math.abs(k);map.axis=[[off*n[0],off*n[1]],e];return map;
  }
  const th=Math.atan2(b,a);
  if(Math.abs(th)<1e-9)return (x,y)=>[x+f*t[0],y+f*t[1]];
  const c=1-Math.cos(th),s=Math.sin(th),d=c*c+s*s,cx=(c*t[0]-s*t[1])/d,cy=(s*t[0]+c*t[1])/d,C=Math.cos(th*f),Sn=Math.sin(th*f);
  const map=(x,y)=>[cx+(x-cx)*C-(y-cy)*Sn,cy+(x-cx)*Sn+(y-cy)*C];map.centre=[cx,cy];return map;
}
// the side to show on the "gaps" card: the longest that is pushed and not on a mirror, with the side it matches
function exSide(){
  let best=null,bs=0;const u=Math.sqrt(G.K/S.count),far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(const side of tileSides()){
    const pts=exLine(side);if(pts.length<3||(side.nb.s!==side.s)!==S.count>1)continue;   // (two tiles: an edge the two share)
    const a=pts[0],z=pts[pts.length-1],L=far(a,z)||1,g=inv(side.nb.t);
    if(exFlips(g)&&far(ap(side.nb.t,...a),a)<1e-6&&far(ap(side.nb.t,...z),z)<1e-6)continue;   // (on a mirror)
    const dev=pts.reduce((m,p)=>Math.max(m,Math.abs((z[0]-a[0])*(p[1]-a[1])-(z[1]-a[1])*(p[0]-a[0]))/L),0);if(dev<u*.07)continue;
    let len=0;for(let i=1;i<pts.length;i++)len+=far(pts[i-1],pts[i]);
    const mid=pts[pts.length>>1],score=len*(far(ap(g,...mid),mid)>u*.2?1:.01);
    if(score>bs){bs=score;best={side,pts,g};}
  }
  return best;
}
// the highest turning point of the tile, and the map that turns the wall about it by one step
function exTurn(){
  const n=exTurns(),c=exMiddle(0),near=p=>Math.hypot(p[0]-c[0],p[1]-c[1]),maps=exMaps().filter(g=>!exFlips(g)&&turnOrder(g)===n);
  let pts=symmetryMarks(0).turns.filter(t=>t.k===n).map(t=>t.p);
  if(!pts.length)pts=maps.map(g=>{const a=1-g[0],b=-g[1],cc=-g[2],d=1-g[3],D=a*d-b*cc;return [(d*g[4]-cc*g[5])/D,(-b*g[4]+a*g[5])/D];});
  pts.sort((a,b)=>near(a)-near(b));
  const p=pts[0];if(!p)return null;
  const g=maps.find(m=>{const q=ap(m,...p);return Math.abs(q[0]-p[0])<1e-6&&Math.abs(q[1]-p[1])<1e-6;});
  return g?{p,g,n}:null;
}
// the flip-slide that carries the tile the shortest way
function exSlide(){
  const c=exMiddle(0),d=g=>{const q=ap(g,...c);return Math.hypot(q[0]-c[0],q[1]-c[1]);};
  const g=exMaps().filter(m=>exFlips(m)&&!same(comp(m,m),I)&&!(G.strip&&m[5]%G.H&&d(m)>G.H/2)).sort((a,b)=>d(a)-d(b))[0];
  return g?{g,c}:null;
}
// the wall, drawn once into a canvas of its own; pad: how far beyond the picture it reaches (a turning wall needs more)
function exWall(M,w,h,dpr,pad){
  const cv2=document.createElement('canvas');cv2.width=Math.round(w*dpr);cv2.height=Math.round(h*dpr);const x=cv2.getContext('2d');
  x.setTransform(dpr,0,0,dpr,0,0);x.fillStyle='#fff';x.fillRect(0,0,w,h);x.lineJoin='round';
  for(const {s,g} of exCopies(M,w,h,pad)){x.beginPath();exLoops(x,M,s,g);x.fillStyle=colour(s,g);x.fill('evenodd');x.lineWidth=1;x.strokeStyle=EX_INK;x.stroke();}
  return cv2;
}
function exCopies(M,w,h,pad){
  const det=M.a*M.d-M.b*M.c,c=[[-pad,-pad],[w+pad,-pad],[-pad,h+pad],[w+pad,h+pad]].map(([px,py])=>{const x=px-M.e,y=py-M.f;return [(M.d*x-M.c*y)/det,(-M.b*x+M.a*y)/det];});
  return instancesBox(Math.min(...c.map(p=>p[0])),Math.max(...c.map(p=>p[0])),Math.min(...c.map(p=>p[1])),Math.max(...c.map(p=>p[1])));
}
// ----- the pictures: each is a function (x, w, h, t) that draws one moment -----
// The sitting cat (SHOW_SIGN, 43: the app's one sign for which way round a tile is), carried by a moving map, so a flip
// mirrors it and a turn turns it. Its curves are cut into short lines once, so that any map can move them.
let exCatPts=null;
function exCatUnit(){
  if(exCatPts)return exCatPts;
  const body=[];for(const s of sheetCat()[0]){const p=body[body.length-1];if(s[0]==='M'||s[0]==='L')body.push([s[1],s[2]]);
    else if(s[0]==='C')for(let i=1;i<=8;i++){const t=i/8,u=1-t;body.push([0,1].map(k=>u*u*u*p[k]+3*u*u*t*s[1+k]+3*u*t*t*s[3+k]+t*t*t*s[5+k]));}}
  const [,x,y,r]=sheetCat()[1],eye=Array.from({length:16},(_,i)=>[x+r*Math.cos(i*EX_TAU/16),y+r*Math.sin(i*EX_TAU/16)]);
  return exCatPts={body,eye};
}
// spot: {p: its middle, h: its height} on the picture, before the map
function exCat(x,map,{p,h}){
  const k=h/SHOW_SIGN_TALL,{body,eye}=exCatUnit(),lay=pts=>{x.beginPath();exPath(x,pts.map(([a,b])=>map(p[0]+k*(a-SHOW_SIGN_MID[0]),p[1]+k*(b-SHOW_SIGN_MID[1]))));};
  lay(body);x.lineJoin='round';x.lineWidth=Math.max(2,4.5*k);x.strokeStyle=SHOW_SIGN_PALE;x.stroke();x.fillStyle=SHOW_SIGN_DARK;x.fill();lay(eye);x.fillStyle=SHOW_SIGN_PALE;x.fill();
}
// where it sits on the card's own tile, whose outline on the picture is `loops`
const exCatSpot=(M,loops)=>{const f=showSignFit(loops,M.s*Math.sqrt(G.K/S.count*GRID.cellArea));return {p:f.at.p,h:f.h};};
// white, a little darker while a flipping tile stands on its side (k: 1 flat, 0 on its side)
const exShade=k=>{const v=Math.round(215+40*(k===undefined?1:k));return `rgb(${v},${v},${v-4})`;};
const exStroke=(x,pts,glow=1)=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.lineCap=x.lineJoin='round';x.lineWidth=7;x.strokeStyle=EX_INK;x.stroke();x.lineWidth=3.5;x.strokeStyle=glow<1?`rgba(255,210,63,${glow})`:'#ffd23f';x.stroke();};
// the slide of a flip-slide: an arrow along its line (a mirror's line has none), for the lattice point c moved by g
function exAlong(x,M,g,c,[at,e]){const on=q=>{const p=P(M,...q),k=(p[0]-at[0])*e[0]+(p[1]-at[1])*e[1];return [at[0]+e[0]*k,at[1]+e[1]*k];};drawArrow(x,on(c),on(ap(g,...c)));}
// a side on a mirror: a bump out of the tile, its reflection pushed back at the same spot, and neither can be
function exMirror(w,h,dpr){
  // (the side that was pushed, when "Why?" asked; else the longest)
  const o=exSt.near;let best=null,bl=-Infinity;for(const side of exMirrors()){const p=side.loop.raw,a=p[side.idx[0]],b=p[side.idx[side.idx.length-1]],l=!o?Math.hypot(b[0]-a[0],b[1]-a[1]):-Math.hypot((a[0]+b[0])/2-o[0],(a[1]+b[1])/2-o[1]);if(l>bl){bl=l;best={side,a,b};}}
  if(!best)return null;
  const {side,a,b}=best,m=[(a[0]+b[0])/2,(a[1]+b[1])/2],M=exPlace(m,w,h,2.1),wall=exWall(M,w,h,dpr,0),A=P(M,...a),B=P(M,...b),c=P(M,...exMiddle(side.s)),L=Math.hypot(B[0]-A[0],B[1]-A[1]),e=[(B[0]-A[0])/L,(B[1]-A[1])/L];
  let n=[-e[1],e[0]];if((c[0]-A[0])*n[0]+(c[1]-A[1])*n[1]>0)n=[-n[0],-n[1]];   // (out of the tile)
  const mid=P(M,...m),hi=Math.min(L*.36,h*.16),bump=(k,up)=>Array.from({length:41},(_,i)=>{const s=(i/40-.5)*.7,u=up*k*hi*Math.exp(-((s/.16)**2))*(1-(2*s/.7)**2);return [mid[0]+e[0]*s*L+n[0]*u,mid[1]+e[1]*s*L+n[1]*u];});
  const arrow=(x,up,k)=>{const at=q=>[mid[0]+n[0]*up*q,mid[1]+n[1]*up*q];drawArrow(x,at(-hi*2.3),at(-hi*2.3+Math.max(8,hi*1.15*k)));};
  return {still:1.6,g:side.nb.t,M,draw(x,t){t%=4.4;const k=exSeg(t,.6,1.5)*(1-exSeg(t,2.7,3.2))*(1+(t>1.5&&t<2.7?.05*Math.sin(t*28):0));
    x.drawImage(wall,0,0,w,h);x.lineWidth=3;x.strokeStyle=EX_INK;x.beginPath();exLoops(x,M,side.s,I);x.stroke();
    if(k>.02){const p=bump(k,1),q=bump(k,-1);x.beginPath();exPath(x,p.concat(q.slice().reverse()));x.fillStyle='#d6243f';x.globalAlpha=.8;x.fill();x.globalAlpha=1;x.lineWidth=2.5;x.strokeStyle='#fff';
      for(const l of [p,q]){x.beginPath();l.forEach((v,i)=>i?x.lineTo(...v):x.moveTo(...v));x.stroke();}arrow(x,1,k);arrow(x,-1,k);}
    x.beginPath();x.moveTo(A[0]-e[0]*(w+h),A[1]-e[1]*(w+h));x.lineTo(A[0]+e[0]*(w+h),A[1]+e[1]*(w+h));x.lineWidth=5;x.strokeStyle=EX_INK;x.stroke();x.setLineDash([9,7]);x.lineWidth=2.5;x.strokeStyle='#fff';x.stroke();x.setLineDash([]);}};
}
function exOwn(kind,w,h,dpr){
  if(kind==='mirror')return exMirror(w,h,dpr);
  if(kind==='gaps'){
    const f=exSide();if(!f)return null;
    if(S.count>1){
      const m=f.pts[f.pts.length>>1],M=exPlace(m,w,h,2.6),wall=exWall(M,w,h,dpr,0),line=f.pts.map(p=>P(M,...p));
      return {still:1,M,draw(x,t){x.drawImage(wall,0,0,w,h);x.lineWidth=3;x.strokeStyle=EX_INK;x.beginPath();exLoops(x,M,f.side.s,I);exLoops(x,M,f.side.nb.s,f.side.nb.t);x.stroke();exStroke(x,line,.55+.45*Math.sin(t*2.5));}};
    }const mid=f.pts[f.pts.length>>1],B=ap(f.g,...mid),M=exPlace([(mid[0]+B[0])/2,(mid[1]+B[1])/2],w,h,2.3),wall=exWall(M,w,h,dpr,0);
    const line=f.pts.map(p=>P(M,...p));
    return {still:3.6,g:f.g,M,draw(x,t){t%=6;x.drawImage(wall,0,0,w,h);x.beginPath();exLoops(x,M,f.side.s,I);x.lineWidth=3;x.strokeStyle=EX_INK;x.stroke();
      if(t<.4)return;exStroke(x,line);const go=exSeg(t,1.2,3.2);if(t<1.2)return;const map=exMotion(M,f.g,go);exStroke(x,line.map(p=>map(...p)));}};
  }
  if(kind==='turn'){
    const f=exTurn();if(!f)return null;const M=exPlace(f.p,w,h,2.9),pad=Math.hypot(w,h)/2,wall=exWall(M,w,h,dpr,0),o=P(M,...f.p);
    const all=document.createElement('canvas'),side=Math.ceil(Math.hypot(w,h))+4;all.width=all.height=Math.round(side*dpr);const a=all.getContext('2d');
    a.setTransform(dpr,0,0,dpr,dpr*(side/2-o[0]),dpr*(side/2-o[1]));a.lineJoin='round';a.lineWidth=2;a.strokeStyle='#fff';for(const {s,g} of exCopies(M,w,h,pad)){a.beginPath();exLoops(a,M,s,g);a.stroke();}
    const step=exMotion(M,f.g,1),q=step(o[0]+1,o[1]),th=Math.atan2(q[1]-o[1],q[0]-o[0]);
    const one=[].concat(...exSh()[0].map(l=>[l.pts.map(p=>P(M,...p))])),cat=exCatSpot(M,one);
    return {still:1.9,g:f.g,M,p:f.p,n:f.n,cat,draw(x,t){const k=Math.floor(t/2.2),go=exSeg(t%2.2,.5,1.7),land=1-exSeg(t%2.2,.1,.5);
      x.drawImage(wall,0,0,w,h);
      x.save();x.translate(...o);x.rotate(go*th);x.globalAlpha=go>0&&go<1?.95:.95*land*(k>0?1:0);x.drawImage(all,-side/2,-side/2,side,side);x.restore();
      x.save();x.translate(...o);x.rotate((k%f.n+go)*th);x.translate(-o[0],-o[1]);x.globalAlpha=.9;x.beginPath();one.forEach(l=>exPath(x,l));x.fillStyle='#fff';x.fill('evenodd');x.globalAlpha=1;x.lineWidth=2.5;x.strokeStyle=EX_INK;x.stroke();exCat(x,(a,b)=>[a,b],cat);x.restore();
      x.fillStyle=EX_INK;x.beginPath();x.arc(o[0],o[1],13,0,EX_TAU);x.fill();x.lineWidth=2;x.strokeStyle='#fff';x.stroke();x.fillStyle='#fff';x.font='700 16px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(f.n,o[0],o[1]+1);}};
  }
  const f=exSlide();if(!f)return null;const end=ap(f.g,...f.c),M=exPlace([(f.c[0]+end[0])/2,(f.c[1]+end[1])/2],w,h,3.2),wall=exWall(M,w,h,dpr,0);
  const one=exSh()[0].map(l=>l.pts.map(p=>P(M,...p))),c=P(M,...f.c),cat=exCatSpot(M,one);
  return {still:3,g:f.g,M,cat,draw(x,t){t%=5;const go=exSeg(t,.6,3),al=1-exSeg(t,4.3,4.8),map=exMotion(M,f.g,go,c);x.drawImage(wall,0,0,w,h);
    const [at,e]=map.axis,L=w+h,mid=(c[0]-at[0])*e[0]+(c[1]-at[1])*e[1];x.beginPath();x.moveTo(at[0]+e[0]*(mid-L),at[1]+e[1]*(mid-L));x.lineTo(at[0]+e[0]*(mid+L),at[1]+e[1]*(mid+L));
    x.lineWidth=4;x.strokeStyle=EX_INK;x.stroke();x.setLineDash([9,7]);x.lineWidth=2;x.strokeStyle='#fff';x.stroke();x.setLineDash([]);exAlong(x,M,f.g,f.c,[at,e]);
    x.save();x.globalAlpha=al*.9;x.beginPath();one.forEach(l=>exPath(x,l.map(p=>map(...p))));x.fillStyle=exShade(map.side);x.fill('evenodd');x.globalAlpha=al;x.lineWidth=2.5;x.strokeStyle=EX_INK;x.stroke();
    exCat(x,map,cat);x.restore();}};
}
// the mock-up's own tile, for a tile with nothing pushed yet
function exStock(w,h){
  const N=40,bump=(s,c,wd,hi)=>hi*Math.exp(-(((s-c)/wd)**2))*Math.min(1,s*8,(1-s)*8),run=f=>Array.from({length:N+1},(_,i)=>f(i/N));
  return {still:3.1,draw(x,t){t%=7;const u=h/2.3,a=.44*exSeg(t,.4,1.7)*(1-exSeg(t,6.2,6.8)),r=s=>bump(s,.5,.17,a),top=s=>-bump(s,.3,.13,.13)+bump(s,.72,.1,.09);
    const Q=[...run(s=>[s,top(s)]),...run(s=>[1+r(s),s]),...run(s=>[1-s,1+top(1-s)]),...run(s=>[r(1-s),1-s])];
    const tile=(c,lw)=>{x.beginPath();exPath(x,Q);x.fillStyle=c;x.fill();x.lineWidth=lw;x.strokeStyle=EX_INK;x.lineJoin='round';x.stroke();};
    x.save();x.translate(w/2-u/2,h/2-u/2);x.scale(u,u);
    for(let j=-2;j<3;j++)for(let i=-3;i<4;i++){x.save();x.translate(i,j);tile(colour(0,[1,0,0,1,i*G.W,j*G.H]),.02);x.restore();}
    tile(colour(0,I),.045);
    const g=exSeg(t,2.4,4.2),show=Math.min(exSeg(t,1.8,2.3),1-exSeg(t,5.4,6));
    if(show>0){const B=run(s=>{const q=.17+.66*s;return [1+r(q),q];});x.globalAlpha=show;x.translate(-g,0);x.beginPath();exPath(x,B);x.fillStyle='#ffd58a';x.fill();x.lineWidth=.04;x.strokeStyle=EX_INK;x.setLineDash([.09,.07]);x.stroke();x.setLineDash([]);}
    x.restore();}};
}
// Penrose rhombs by de Bruijn's five sets of parallel lines (N. G. de Bruijn, "Algebraic theory of Penrose's non-periodic
// tilings of the plane" I and II, Indagationes Mathematicae 84, 1981, doi 10.1016/1385-7258(81)90016-0 and 90017-2; read: part I sections 1, 4 and 5, part II
// sections 9 and 16). A tile for every crossing of two lines (his 4.2 to 5.2); the five shifts `g` add up to 0 (4.1) and no three lines meet, which his Theorem
// 5.1 asks for. Corners are five whole numbers, so "the same tile" is exact. Why no slide `V` ever fits everywhere, and why its `per` (V with the angles doubled)
// says how much fits: II, section 16: `per` would have to be 0, and that is only so for V = 0. Built on first use.
let exPen=null;
function exPenrose(){
  if(exPen)return exPen;
  const e=[0,1,2,3,4].map(j=>[Math.cos(EX_TAU*j/5+.3),Math.sin(EX_TAU*j/5+.3)]),g=[.21,.34,-.47,.13,-.21],R=[],L=16;
  const at=K=>[0,1].map(c=>K.reduce((s,k,j)=>s+k*e[j][c],0));
  for(let i=0;i<5;i++)for(let j=i+1;j<5;j++){const d=e[i][0]*e[j][1]-e[i][1]*e[j][0];for(let a=-L;a<=L;a++)for(let b=-L;b<=L;b++){
    const A=a-g[i],B=b-g[j],X=(A*e[j][1]-B*e[i][1])/d,Y=(B*e[i][0]-A*e[j][0])/d;if(Math.hypot(X,Y)>12)continue;
    const K=e.map((v,m)=>m===i?a:m===j?b:Math.ceil(X*v[0]+Y*v[1]+g[m])),c=(p,q)=>at(K.map((k,m)=>k+(m===i?p:m===j?q:0))),p=[c(0,0),c(1,0),c(1,1),c(0,1)];
    R.push({key:i+''+j+':'+K,i,j,K,p,c:[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2],fat:Math.abs(Math.cos(EX_TAU*(j-i)/5))<.5});}}
  const m=[0,1].map(c=>R.reduce((s,r)=>s+r.c[c],0)/R.length);for(const r of R){r.c=r.c.map((v,c)=>v-m[c]);r.p=r.p.map(q=>q.map((v,c)=>v-m[c]));}
  const keys=new Set(R.map(r=>r.key)),near=R.filter(r=>Math.abs(r.c[0])<9&&Math.abs(r.c[1])<6),T=[];
  for(let n=0;n<7**4;n++){let z=n;const V=[];for(let q=0;q<4;q++){V.push(z%7-3);z=z/7|0;}V.push(-V[0]-V[1]-V[2]-V[3]);const v=at(V),l=Math.hypot(...v);if(l<2.5||l>9||Math.abs(V[4])>4)continue;
    const per=Math.hypot(...[0,1].map(c=>V.reduce((s,k,j)=>s+k*[Math.cos,Math.sin][c](EX_TAU*2*j/5),0)));T.push({V,v,l,per});}
  T.sort((a,b)=>a.per-b.per||a.l-b.l);const pick=[];
  for(const q of T){if(pick.length===3)break;if(pick.some(p=>Math.hypot(p.v[0]-q.v[0],p.v[1]-q.v[1])<3))continue;const hit=new Set();for(const r of near)if(keys.has(r.i+''+r.j+':'+r.K.map((k,m)=>k-q.V[m])))hit.add(r.key);
    q.hit=hit;const share=hit.size/near.length;if(share<.35||share>.93)continue;pick.push(q);}
  return exPen={R,T:pick};
}
function exNever(w,h){
  const PEN=exPenrose(),path=(x,p)=>{x.beginPath();exPath(x,p);};
  return {still:4.5,draw(x,t){const S0=[{v:[0,0],hit:null},...PEN.T],n=S0.length,k=Math.floor(t/5)%n,A=S0[k],B=S0[(k+1)%n],q=t%5,f=exSeg(q,1.8,3.4),u=h/8.5,on=1-exSeg(q,1.8,2.2),on2=exSeg(q,3.4,3.9),W=w/2/u+1.2,H=h/2/u+1.2;
    const dx=A.v[0]+(B.v[0]-A.v[0])*f,dy=A.v[1]+(B.v[1]-A.v[1])*f,o=Math.max(on,on2),C=on>0?A:B;
    x.save();x.translate(w/2,h/2);x.scale(u,u);x.lineJoin='round';
    for(const r of PEN.R){if(Math.abs(r.c[0])>W||Math.abs(r.c[1])>H)continue;const hit=!C.hit||C.hit.has(r.key);path(x,r.p);x.fillStyle='#efebe3';x.fill();if(o>0&&hit){x.globalAlpha=o;x.fillStyle=r.fat?MONO[0]:MONO[1];x.fill();x.globalAlpha=1;}x.lineWidth=.05;x.strokeStyle='#77736b';x.stroke();}
    x.translate(dx,dy);x.lineWidth=.085;x.strokeStyle='#b3123a';
    for(const r of PEN.R){if(Math.abs(r.c[0]+dx)>W||Math.abs(r.c[1]+dy)>H)continue;x.globalAlpha=.9-.62*o;path(x,r.p);x.stroke();}x.restore();}};
}
function exBallPic(w,h){
  return {still:5,draw(x,t){const n=12,k=EX_TAU/n,R=h*.41,cx=w*.62,cy=h*.54,spin=.1+.4*Math.sin(t*.5),tilt=.62,ct=Math.cos(tilt),st=Math.sin(tilt);
    const col=(i,j)=>i===0?MONO[0]:((i+j)&1?'#bcd6e6':'#e4eef4'),path=p=>{x.beginPath();exPath(x,p);};
    const s=h/11,fx=w*.04;for(let j=-4;j<5;j++)for(let i=0;i<4;i++){const c=i===1?0:i+2;x.fillStyle=col(c,j+1);x.fillRect(fx+i*s,cy-(j+.5)*s,s,s);x.strokeStyle=EX_INK;x.lineWidth=1;x.strokeRect(fx+i*s,cy-(j+.5)*s,s,s);}
    const pt=(a,b)=>{const lat=Math.asin(Math.tanh(b)),X=Math.cos(lat)*Math.sin(a),Y=Math.sin(lat),Z=Math.cos(lat)*Math.cos(a);return [cx+R*X,cy-R*(Y*ct-Z*st),Y*st+Z*ct];};
    x.fillStyle='#e4eef4';x.beginPath();x.arc(cx,cy,R,0,EX_TAU);x.fill();
    for(let j=-9;j<9;j++)for(let i=0;i<n;i++){const a0=i*k+spin,b0=j*k,q=[];for(const [e,f] of [[0,0],[1,0],[1,1],[0,1]])for(let m=0;m<5;m++){const g=m/5,A=e===0&&f===0?g:e===1&&f===0?1:e===1?1-g:0,B=e===0&&f===0?0:e===1&&f===0?g:e===1?1:1-g;q.push(pt(a0+A*k,b0+B*k));}
      if(q.every(p=>p[2]<0))continue;const Q=q.map(p=>{if(p[2]>=0)return p;const d=Math.hypot(p[0]-cx,p[1]-cy)||1;return [cx+(p[0]-cx)*R/d,cy+(p[1]-cy)*R/d];});
      path(Q);x.fillStyle=col(i,j);x.fill();x.strokeStyle=EX_INK;x.lineWidth=1;x.stroke();}
    x.lineWidth=2.5;x.beginPath();x.arc(cx,cy,R,0,EX_TAU);x.stroke();
    const e=(t*.55)%7,b=(e<6?exE(e/6)*3.6:3.6)-.5,q=[],j=Math.round(b);x.lineWidth=4;x.strokeStyle='#d6243f';x.strokeRect(fx+s,cy-(j+.5)*s,s,s);
    for(let m=0;m<=5;m++)q.push(pt(spin+m/5*k,j*k));for(let m=0;m<=5;m++)q.push(pt(spin+k,(j+m/5)*k));for(let m=0;m<=5;m++)q.push(pt(spin+(1-m/5)*k,(j+1)*k));for(let m=0;m<=5;m++)q.push(pt(spin,(j+1-m/5)*k));
    if(q.every(p=>p[2]>0)){path(q);x.stroke();}
    x.font=`600 ${Math.max(11,h/15)}px system-ui,sans-serif`;x.fillStyle=EX_INK;x.textBaseline='alphabetic';x.textAlign='left';x.fillText('Flat: one size',fx,h*.08);x.textAlign='right';x.fillText('Wrapped',w-6,h*.08);}};
}
// the 17 kinds, from the Repeat menu's own cards
const EX_17=['p1','p2','p3','p4','p6','pg','pgg','pm','cm','pmg','cmm','p4g','p31m','pmm','p4m','p3m1','p6m'];
let exImgs=null;
function ex17(w,h){
  exImgs=exImgs||EX_17.map(k=>{const i=new Image();i.onload=()=>{if(exSt.on&&exSt.kind==='k17')exPaint();};i.src=REPEAT_PICS[k];return i;});
  return {still:0,draw(x,t){const now=Math.floor(t/1.1)%17,cw=(w-10)/6,ch=(h-30)/3;x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle=EX_INK;x.textBaseline='alphabetic';
    if(w<230){   // (a small card: one at a time, big enough to see)
      const img=exImgs[now],d=h-22;if(img.complete&&img.naturalWidth)x.drawImage(img,(w-d)/2,2,d,d);
      x.font='600 11px system-ui,sans-serif';x.textAlign='center';x.fillText((now+1)+' of 17: '+repInfo(EX_17[now]).name,w/2,h-6,w-8);return;}
    const put=(i,big)=>{const img=exImgs[i];if(!img.complete||!img.naturalWidth)return;const d=Math.min(cw,ch)*(big?1.18:.9),X=5+(i%6+.5)*cw,Y=4+(Math.floor(i/6)+.5)*ch;x.globalAlpha=big?1:.55;x.drawImage(img,X-d/2,Y-d/2,d,d);x.globalAlpha=1;};
    for(let i=0;i<17;i++)if(i!==now)put(i,false);put(now,true);
    x.fillStyle=EX_INK;x.font='600 13px system-ui,sans-serif';x.textAlign='left';x.textBaseline='alphabetic';x.fillText((now+1)+' of 17: '+repInfo(EX_17[now]).name,8,h-9);}};
}
// ----- the card -----
// what a change of would call for a new card, and what would call for the wall to be drawn again
const exSig=()=>aperOn()?'aper':S.sym+'|'+S.count+'|'+exBall();
const exKey=(w,h,dpr)=>[exSt.kind,w,h,dpr,MONO.join(),nightOn(),aperOn()?'':[S.sym,S.count,val('rot'),angle(),stretch()].join()].join('|');
let exShapes=null;
function exBuild(){
  const c=$('exCanvas'),w=c.clientWidth,h=c.clientHeight,dpr=Math.min(2,devicePixelRatio||1);if(!w||!h)return false;
  const own=['gaps','mirror','turn','glide'].includes(exSt.kind),sh=own?shapes():null,key=exKey(w,h,dpr);
  if(exSt.pic&&key===exSt.key&&sh===exShapes)return true;
  c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);let pic=null;
  try{pic=own?exOwn(exSt.kind,w,h,dpr):exSt.kind==='never'?exNever(w,h):exSt.kind==='ball'?exBallPic(w,h):ex17(w,h);}catch(err){console.warn('explain',err);}
  exSt.stock=!pic;exSt.pic=pic||exStock(w,h);exSt.key=key;exShapes=sh;return true;
}
function exPaint(){
  if(!exSt.on||drag||!exBuild())return;
  const c=$('exCanvas'),x=c.getContext('2d'),w=c.clientWidth,h=c.clientHeight,d=c.width/w;
  x.setTransform(d,0,0,d,0,0);x.globalAlpha=1;x.fillStyle='#fff';x.fillRect(0,0,w,h);exSt.pic.draw(x,exSt.play||exSt.t?exSt.t:exSt.pic.still);
}
function exTick(now){
  exSt.raf=0;if(!exSt.on||!exSt.play)return;
  if(now-exSt.last>=32){const dt=Math.min(.1,(now-exSt.last)/1000);exSt.last=now;if(!drag&&!document.hidden&&!document.body.classList.contains('bare')){exSt.t+=dt;exPaint();}}
  exSt.raf=requestAnimationFrame(exTick);
}
function exPlay(on){
  if(on&&!exSt.play&&!exSt.t&&exSt.pic&&exCalm())exSt.t=.001;   // (from the start, not from the still picture)
  exSt.play=on;const b=$('exPlay');b.innerHTML=on?'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>':'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5l11 7-11 7z"/></svg>';
  b.title=on?'Pause the picture':'Play the picture';b.setAttribute('aria-label',on?'Pause':'Play');
  if(on&&!exSt.raf){exSt.last=performance.now();exSt.raf=requestAnimationFrame(exTick);}
}
function exShow(kind){
  exSt.kind=kind;exSt.sig=exSig();$('exShowMe').hidden=kind==='never'||aperOn()||exBall();exSt.pic=null;exSt.t=0;const v=exWords(kind);
  $('exQ').textContent=v.q;$('exSay').textContent=v.say;$('exGo').textContent=v.go;$('exMoreText').innerHTML=v.more;$('exMore').open=false;
  $('exCanvas').setAttribute('aria-label','Moving picture: '+v.q);
  $('exOthers').replaceChildren(...exCards().filter(k=>k!==kind).map(k=>{const b=document.createElement('button'),o=exWords(k);b.dataset.explain=k;b.textContent=o.tab;b.title=o.q;b.onclick=()=>{exShow(k);$('explainCard').focus({preventScroll:true});};return b;}));
  exPlay(!exCalm());exPaint();
}
// another design, repeat or editor, a tour or a window: swap the card or put it away
function exWatch(){
  if(!exSt.on||drag)return;
  if(tour||document.querySelector('dialog[open]')){explainClose(false);return;}
  if(exSt.sig!==exSig()){exShow(exSt.kind==='k17'&&!aperOn()?'k17':explainFor());return;}
  if(!exSt.play)exPaint();else if(exShapes&&shapes()!==exShapes)exPaint();
}
function explainOpen(kind,from,near){
  if(tour)return;
  if(showSt)showStop();
  popsClose();if(phone()&&!folded())fold(true);
  exSt.from=from||null;exSt.near=near||null;exSt.on=true;$('explainCard').hidden=false;exShow(kind||explainFor());
  clearInterval(exSt.timer);exSt.timer=setInterval(exWatch,250);
  $('explainCard').scrollTop=0;$('explainCard').focus({preventScroll:true});
}
function explainClose(back=true){
  if(!exSt.on)return;const had=$('explainCard').contains(document.activeElement);
  exSt.on=false;$('explainCard').hidden=true;clearInterval(exSt.timer);cancelAnimationFrame(exSt.raf);exSt.raf=0;exSt.pic=null;exShapes=null;
  if(had){document.activeElement.blur();if(back){const b=[exSt.from,$('explainBtn'),$('menuBtn'),$('moreBtn')].find(e=>e&&e.offsetParent);if(b)b.focus();}}
}
keepSwitch('explainOn','monotile-explain',()=>document.body.classList.toggle('noExplain',!$('explainOn').checked));
document.body.classList.toggle('noExplain',!$('explainOn').checked);
$('explain17').onclick=()=>explainOpen('k17',$('repeatBtn'));
$('explainBall').onclick=()=>explainOpen('ball',$('explainBall'));
$('exClose').onclick=()=>explainClose();
$('exPlay').onclick=()=>{exPlay(!exSt.play);exPaint();};
addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!exSt.on||e.defaultPrevented||asking||wheel||tour||popNow()||document.querySelector('dialog[open]')||e.target.type==='text')return;
  e.stopPropagation();e.preventDefault();explainClose();
},true);
