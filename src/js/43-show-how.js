// ---------- the pattern shows how it is made (phase 20c, reviews/20c-show-how-plan.md) ----------
// "?" plays a short show on the wall itself: all but the person's own tile goes pale, and copies of that tile travel (slide, flip,
// flip then slide, slide then turn, turn) to the other places, which come back in full colour. It is drawn over the finished
// picture by draw() (07) only: never part of the design, Undo, autosave or exports. Every move ends exactly on its lattice map g.
var showSt=null;   // the show while it runs, else null: it ends by itself and leaves nothing behind
const SHOW_INK='#15161c',SHOW_AND_ON='...and so on, for ever.',SHOW_PAINT='Paint one, and every copy follows.';
// ----- what a copy's map is, and how a move of the screen is made of legs -----
const showKind=g=>exFlips(g)?(same(comp(g,g),I)?'flip':'glide'):g[0]===1&&!g[1]&&!g[2]&&g[3]===1?'slide':'turn';
// the lattice map g as a map of the screen
function showScreenMap(M,g){
  const det=M.a*M.d-M.b*M.c,back=[M.d/det,-M.b/det,-M.c/det,M.a/det,(M.c*M.f-M.d*M.e)/det,(M.b*M.e-M.a*M.f)/det];
  return comp([M.a,M.b,M.c,M.d,M.e,M.f],comp(g,back));
}
// The legs that carry the tile (outline points `own`, middle m, width `size`, on the screen) to its copy g.
// Each leg is {type, map(f,x,y)} with f from 0 to 1, applied on top of where the legs before it ended. A third leg is never needed.
function showLegs(M,g,own,m,size){
  const A=showScreenMap(M,g),kind=showKind(g),legs=[];
  const slide=(dx,dy)=>({type:'slide',map:(f,x,y)=>[x+f*dx,y+f*dy],d:[dx,dy]});
  const turn=(c,th)=>({type:'turn',c,th,map:(f,x,y)=>{const C=Math.cos(th*f),Sn=Math.sin(th*f);return [c[0]+(x-c[0])*C-(y-c[1])*Sn,c[1]+(x-c[0])*Sn+(y-c[1])*C];}});
  if(kind==='slide')legs.push(slide(A[4],A[5]));
  else if(kind==='turn'){
    const th=Math.atan2(A[1],A[0]),C=Math.cos(th),Sn=Math.sin(th),D=(1-C)*(1-C)+Sn*Sn;
    const c=[((1-C)*A[4]-Sn*A[5])/D,(Sn*A[4]+(1-C)*A[5])/D];
    if(showDist(c,own)<=.6*size)legs.push(turn(c,th));
    else{const q=ap(A,...m);legs.push(slide(q[0]-m[0],q[1]-m[1]),turn(q,th));}
  }else{   // a flip: over the line it has (for a flip-slide the glide axis), then along it
    const th=Math.atan2(A[1],A[0])/2,e=[Math.cos(th),Math.sin(th)],n=[-e[1],e[0]],sl=A[4]*e[0]+A[5]*e[1],off=(A[4]*n[0]+A[5]*n[1])/2;
    let R=1,am=m[0]*e[0]+m[1]*e[1];for(const [x,y] of own.all)R=Math.max(R,Math.abs(x*n[0]+y*n[1]-off));
    legs.push({type:'flip',e,n,off,am,R,axis:[[off*n[0],off*n[1]],e],map:(f,x,y)=>{
      const r=x*n[0]+y*n[1]-off,an=Math.PI*f,k=Math.cos(an),z=1/(1-r*Math.sin(an)*.36/R),al=am+(x*e[0]+y*e[1]-am)*z,pe=off+r*k*z;
      return [al*e[0]+pe*n[0],al*e[1]+pe*n[1]];}});
    if(kind==='glide')legs.push(slide(e[0]*sl,e[1]*sl));
  }
  return {A,legs,kind};
}
// where the screen point (x,y) of the tile is, with leg i at f (the legs before it done). The last leg ends exactly on A.
function showAt(mv,i,f,x,y){
  let p=[x,y];const L=mv.legs;
  for(let j=0;j<i;j++)p=L[j].map(1,p[0],p[1]);
  p=L[i].map(f,p[0],p[1]);
  if(i===L.length-1){let q=[x,y];for(const l of L)q=l.map(1,q[0],q[1]);const t=ap(mv.A,x,y);p=[p[0]+f*(t[0]-q[0]),p[1]+f*(t[1]-q[1])];}   // (a stretched view: a turn is not quite a circle)
  return p;
}
const showWordsOf=mv=>mv.legs.map(l=>l.type);
// what to add for the second of two slides going b after a (also on the sheet to cut out, 32i): 'the other way' only when it is
// straight back (within about 15 degrees), 'a new way' for any other direction
function showSecondWay(a,b){
  const t=(a[0]*b[0]+a[1]*b[1])/(Math.hypot(...a)*Math.hypot(...b)||1),near=Math.cos(Math.PI/12);
  return t<-near?' the other way':t<near?' a new way':'';
}
function showDist(p,own){
  if(showInside(p,own))return 0;
  let best=Infinity;
  for(const l of own)for(let i=0,j=l.length-1;i<l.length;j=i++){
    const ax=l[j][0],ay=l[j][1],dx=l[i][0]-ax,dy=l[i][1]-ay;let u=((p[0]-ax)*dx+(p[1]-ay)*dy)/(dx*dx+dy*dy||1);u=u<0?0:u>1?1:u;
    best=Math.min(best,Math.hypot(p[0]-ax-u*dx,p[1]-ay-u*dy));
  }
  return best;
}
function showInside([x,y],loops){let c=false;for(const l of loops)for(let i=0,j=l.length-1;i<l.length;j=i++)if((l[i][1]>y)!==(l[j][1]>y)&&x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0])c=!c;return c;}
// ----- the own tile on the screen, the copies, and the free space -----
// all the shapes at home: their loops on the screen, their middle, box and width
function showOwn(M){
  const loops=shapes().flatMap(ls=>ls.map(l=>l.pts.map(p=>P(M,...p)))),all=loops.flat();
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity,sx=0,sy=0;
  for(const [x,y] of all){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;sx+=x;sy+=y;}
  loops.all=all;
  return {loops,m:[sx/all.length,sy/all.length],box:{l,r,t,b},size:Math.sqrt((r-l)*(b-t))||1};
}
// the maps of the copies on screen, each once, with where the copy's middle and box are
function showCopies(M,o,pad=20,w=cv.clientWidth,h=cv.clientHeight){
  const out=[],seen=new Set();
  for(const {g} of exCopies(M,w,h,pad)){
    const k=g.join();if(seen.has(k))continue;seen.add(k);
    if(same(g,I))continue;
    const A=showScreenMap(M,g),m=ap(A,...o.m),a=ap(A,o.box.l,o.box.t),b=ap(A,o.box.r,o.box.t),c=ap(A,o.box.l,o.box.b),d=ap(A,o.box.r,o.box.b);
    out.push({g,m,d:Math.hypot(m[0]-o.m[0],m[1]-o.m[1]),box:{l:Math.min(a[0],b[0],c[0],d[0]),r:Math.max(a[0],b[0],c[0],d[0]),t:Math.min(a[1],b[1],c[1],d[1]),b:Math.max(a[1],b[1],c[1],d[1])}});
  }
  return out;
}
// the space of the drawing that the bars and the pill leave free, in the canvas's own pixels
function showFree(){
  const c=cv.getBoundingClientRect();let l=c.left+4,r=c.right-4,t=c.top+4,b=c.bottom-4;
  for(const id of ['topLeft','topRight','sculptBar','paintBar','viewPill','undoPill','phoneBar','strip','paintTools','showPill','side']){
    const e=$(id);if(!e||!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')continue;const q=e.getBoundingClientRect();
    if(q.right<=l||q.left>=r||q.bottom<=t||q.top>=b)continue;
    if(q.height>q.width*1.5){if(q.left+q.width/2<innerWidth/2)l=Math.max(l,q.right+6);else r=Math.min(r,q.left-6);}
    else if(q.height<innerHeight/2&&id!=='side'){if(q.top+q.height/2<innerHeight/2)t=Math.max(t,q.bottom+6);else b=Math.min(b,q.top-6);}
  }
  return {l:l-c.left,r:r-c.left,t:t-c.top,b:b-c.top};
}
const showIn=(b,f)=>b.l>=f.l-1&&b.r<=f.r+1&&b.t>=f.t-1&&b.b<=f.b+1;
// ----- which copies to show slowly: the nearest of each kind of move, turns by how far they turn (two of those at most) -----
// A flip-slide whose line is a mirror is only that mirror and a slide: nothing new to show. (Lattice maps, so exact.)
function showMirrorLine(g){
  const s=comp(g,g);   // twice the slide along the line
  const half=[1,0,0,1,-s[4]/2,-s[5]/2],m=comp(half,g);   // the flip over the same line, with no slide
  if(!m.every(v=>Math.abs(v-Math.round(v))<1e-9))return false;
  const q=m.map(Math.round);
  return G.ops.some(o=>o[0]===q[0]&&o[1]===q[1]&&o[2]===q[2]&&o[3]===q[3]&&mod(q[4]-o[4],G.W)===0&&mod(q[5]-o[5],G.H)===0);
}
function showPick(M,o=showOwn(M),f=showFree(),copies=showCopies(M,o)){   // (the sheet to cut out, 32i, gives its own tile, room and copies)
  for(const c of copies){
    const mv=showLegs(M,c.g,o.loops,o.m,o.size);c.kind=mv.kind;c.two=mv.legs.length>1;c.key=c.kind==='turn'?'turn'+turnOrder(c.g):c.kind;
    c.inside=showIn(c.box,f);
    // nearest first; a turn about a point on the tile beats one that has to slide first; off the free space only if there is nothing else
    c.score=c.d/o.size+(c.kind==='turn'&&c.two?.9:0)+(c.inside?0:20);
  }
  const keys=[...new Set(copies.map(c=>c.key))];
  const turns=keys.filter(k=>k.startsWith('turn')).sort((a,b)=>+b.slice(4)-+a.slice(4)),keep=turns.length>2?[turns[0],turns[turns.length-1]]:turns;
  const order=['slide',...keep,'flip','glide'].filter(k=>keys.includes(k)&&(k!=='glide'||copies.some(c=>c.kind==='glide'&&!showMirrorLine(c.g)))),picks=[];
  const angle=(a,b)=>{const u=[a.m[0]-o.m[0],a.m[1]-o.m[1]],v=[b.m[0]-o.m[0],b.m[1]-o.m[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)||1))));};
  const best=key=>{
    let top=null,bs=Infinity;
    for(const c of copies){
      if(c.key!==key||picks.includes(c)||key==='glide'&&showMirrorLine(c.g))continue;
      // (a new direction is easier to follow than one already used)
      let s=c.score;for(const p of picks){const a=angle(c,p);if(a<.5)s+=.7*(1-a/.5)+.1;if(Math.hypot(c.m[0]-p.m[0],c.m[1]-p.m[1])<o.size*.3)s+=3;}
      if(s<bs-1e-6){bs=s;top=c;}
    }
    if(top)picks.push(top);
  };
  for(const k of order)best(k);
  if(picks.length===1&&picks[0].kind==='slide')best('slide');   // a plain Slides kind: two, in different directions
  return {picks:picks.slice(0,5),copies,o,keys};
}
// ----- the view: the person's own if the tile is a good size and the places it goes to are in the free space -----
function showGoodView(){
  const M=screen(),p=showPick(M),f=showFree(),px=p.o.size;
  return px>=60&&px<=220&&showIn(p.o.box,f)&&p.picks.every(c=>c.inside);
}
function showFrameView(){
  if(showGoodView())return;
  const f=showFree(),px=Math.max(60,Math.min(220,Math.min(f.r-f.l,f.b-f.t)/3.4));
  setSlider('zoom',val('zoom')*px/showOwn(screen()).size);
  const q=showOwn(screen()).box;panX+=(f.l+f.r)/2-(q.l+q.r)/2;panY+=(f.t+f.b)/2-(q.t+q.b)/2;
  for(let i=0;i<3;i++){
    const p=showPick(screen());if(p.picks.every(c=>c.inside))return;
    const o0=p.o.m;const z=val('zoom');setSlider('zoom',z*.82);if(val('zoom')>=z)return;
    const o1=showOwn(screen()).m;panX+=o0[0]-o1[0];panY+=o0[1]-o1[1];
  }
}
// ----- the timing: slow beats, then the neighbours quickly, then the rest of the wall in a ripple -----
const SHOW_LEAD=.6,SHOW_TAIL=.35;
// how much of the home tile (0 to 1) lies under the copy, the move mv being at pose p
function showOverHome(mv,o,p){
  if(!o.samples){
    const {l,r,t,b}=o.box,out=[];
    for(let i=0;i<20;i++)for(let j=0;j<20;j++){const q=[l+(i+.5)*(r-l)/20,t+(j+.5)*(b-t)/20];if(showInside(q,o.loops))out.push(q);}
    o.samples=out;
  }
  const loops=o.loops.map(lp=>lp.map(v=>showAt(mv,p.i,p.f,v[0],v[1])));
  let n=0;for(const q of o.samples)if(showInside(q,loops))n++;
  return n/(o.samples.length||1);
}
// where a quick copy is at u (0 to 1 of its time)
function showFlightPose(mv,u){const n=mv.legs.length,x=exE(u/.85)*n,i=Math.min(n-1,x|0);return {i,f:Math.max(0,Math.min(1,x-i)),lift:.35*Math.sin(Math.PI*Math.max(0,Math.min(1,u))),squash:0};}
function showPlan(){
  const st=showSt,p=showPick(screen()),o=p.o;
  const beats=p.picks.map(c=>({g:c.g,d:c.two?1.75:1.4,other:false}));
  // slides only: the second one quicker, and said which way it goes
  if(p.picks.length===2&&p.picks.every(c=>c.kind==='slide')){
    const [a,b]=p.picks.map(c=>[c.m[0]-o.m[0],c.m[1]-o.m[1]]);
    beats[0].d=1.5;beats[1].d=1;beats[1].other=showSecondWay(a,b);
  }
  const chosen=new Set(beats.map(b=>b.g.join()));
  const rest=p.copies.filter(c=>!chosen.has(c.g.join())).sort((a,b)=>a.d-b.d);
  // four quick ones, each to a direction as far from the others as can be
  const turnOf=c=>Math.atan2(c.m[1]-o.m[1],c.m[0]-o.m[0]),apart=(a,b)=>{const d=Math.abs(turnOf(a)-turnOf(b));return Math.min(d,2*Math.PI-d);};
  const cands=rest.filter(c=>c.d<2.1*o.size),near=[];
  while(near.length<4&&near.length<cands.length){
    let top=null,bs=-Infinity;
    for(const c of cands){if(near.includes(c))continue;const sc=(near.length?Math.min(...near.map(n=>apart(n,c))):0)-.15*c.d/o.size+(c.inside?0:-9);if(sc>bs){bs=sc;top=c;}}
    near.push(top);
  }
  const flying=new Set(near),far=rest.filter(c=>!flying.has(c));
  let t=SHOW_LEAD;for(const b of beats){b.t0=t;t+=b.d;}
  // each starts only when the one before has mostly left the home tile
  const M=screen(),dur=.55,flights=[];let tq=t,next=t;
  for(const c of near){
    const mv=showLegs(M,c.g,o.loops,o.m,o.size);let last=0;
    for(let u=.04;u<1;u+=.04)if(showOverHome(mv,o,showFlightPose(mv,u))>.2)last=u;
    flights.push({g:c.g,t0:next,d:dur,quick:true});next+=dur*Math.max(.55,last+.05);
  }
  let Q=flights.length?flights[flights.length-1].t0+dur-tq:0,R=1.3;
  const max=10.1,min=5.6;let total=tq+Q+R+SHOW_TAIL;
  if(total>max){   // (too long: the slow ones give the time back)
    const sum=tq-SHOW_LEAD,k=Math.max(.6,(sum-(total-max))/sum),cut=sum*(1-k);let at=SHOW_LEAD;
    for(const b of beats){b.d*=k;b.t0=at;at+=b.d;}for(const f of flights)f.t0-=cut;tq-=cut;total-=cut;
  }else if(total<min){R+=min-total;total=min;}
  const tr=tq+Q,dmin=far.length?far[0].d:0,dmax=far.length?far[far.length-1].d:1;
  const ripple=far.map(c=>({g:c.g,t0:tr-.3+(c.d-dmin)/(dmax-dmin||1)*(R-.35),d:.35}));
  st.plan={beats,flights,ripple,quickAt:tq,wall:total,total:total+SHOW_PAINTS,planned:new Set(p.copies.map(c=>c.g.join()))};
}
// ----- the sign: a sitting cat (chosen by the owner, 2026-12-30), one on the own tile, upright and facing right (it shows which way up and
// which way round at once, and says nothing about moving), carried by every copy -----
// The app's one drawing of it, in a box from -32 to 32. tools/make_repeats.py (SIGN) draws the same cat on the Repeat menu's pictures;
// a check holds the two strings equal.
const SHOW_SIGN='<path fill="#2d3038" d="M-6 28 L-19 28 C-31 27-32 10-24 4 C-20 1-15 4-17 8 C-22 11-22 19-15 20 C-14 8-8-1 1-6 C-1-11 0-16 2-19 L2-31 L11-24 L17-24 L25-31 L26-17 C29-11 27-4 20-1 C23 8 22 18 21 22 L26 23 C29 24 29 28 25 28 Z"/><circle cx="19" cy="-13" r="3" fill="#fffaf0"/>';
const SHOW_SIGN_BODY=new Path2D(SHOW_SIGN.match(/ d="([^"]+)"/)[1]),SHOW_SIGN_EYE=(()=>{const [x,y,r]=['cx','cy','r'].map(a=>+SHOW_SIGN.match(new RegExp(' '+a+'="([^"]+)"'))[1]),p=new Path2D();p.arc(x,y,r,0,2*Math.PI);return p;})();
const [SHOW_SIGN_DARK,SHOW_SIGN_PALE]=SHOW_SIGN.match(/#\w+/g);
const SHOW_SIGN_MID=[0,-1.5],SHOW_SIGN_WIDE=57,SHOW_SIGN_TALL=59;   // (its middle and size in the drawing's units)
function showEdgeDist(p,loops){
  let best=Infinity;
  for(const l of loops)for(let i=0,j=l.length-1;i<l.length;j=i++){
    const ax=l[j][0],ay=l[j][1],dx=l[i][0]-ax,dy=l[i][1]-ay;let u=((p[0]-ax)*dx+(p[1]-ay)*dy)/(dx*dx+dy*dy||1);u=u<0?0:u>1?1:u;
    const ex=p[0]-ax-u*dx,ey=p[1]-ay-u*dy,d=ex*ex+ey*ey;if(d<best)best=d;
  }
  return Math.sqrt(best);
}
// the roomiest spot inside one shape, a little drawn to its middle: {p, d: how far it is from the edge}
function showRoom(loops){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const l of loops)for(const [x,y] of l){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const mx=(x0+x1)/2,my=(y0+y1)/2;let best={p:[mx,my],d:0},bw=0,sx=(x1-x0)/24,sy=(y1-y0)/24,ax=x0,ay=y0,n=24;
  for(let pass=0;pass<3;pass++){
    for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const p=[ax+i*sx,ay+j*sy];if(!showInside(p,loops))continue;const d=showEdgeDist(p,loops),w=d-.08*Math.hypot(p[0]-mx,p[1]-my);if(w>bw){bw=w;best={p,d};}}
    ax=best.p[0]-sx;ay=best.p[1]-sy;sx/=4;sy/=4;n=8;
  }
  return best;
}
// how much goes on in the picture under a sign of height h at p (the spread of its brightness): an eye scores high, plain fur low
function showBusy(snap,p,h){
  const dpr=window.devicePixelRatio||1,w=h*SHOW_SIGN_WIDE/SHOW_SIGN_TALL,x=Math.max(0,Math.round((p[0]-w/2)*dpr)),y=Math.max(0,Math.round((p[1]-h/2)*dpr));
  const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*dpr));c.height=Math.max(1,Math.round(h*dpr));
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(snap,-x,-y);   // (read from a copy: reading snap itself would slow every frame after)
  const d=g.getImageData(0,0,c.width,c.height).data;let n=0,sum=0,sq=0;
  for(let i=0;i<d.length;i+=4){const v=.3*d[i]+.59*d[i+1]+.11*d[i+2];n++;sum+=v;sq+=v*v;}
  return Math.sqrt(Math.max(0,sq/n-(sum/n)**2));
}
// where the sign of one shape goes: {p, h}. In the roomiest spot, about 42% of the tile tall, smaller if it would cross the edge;
// a little higher or lower where that covers clearly less of the picture (an eye, say) at the same size.
// how big a sign fits in the roomiest spot of the shape: about 42% of the tile tall, smaller where it would cross the edge
function showSignFit(loops,size){
  const at=showRoom(loops),ring=[[2,-31],[25,-31],[29,-8],[28,28],[-19,28],[-30,18],[-23,3],[-6,-4],[24,10],[13,-27]];
  const fits=(p,h)=>{const k=h/SHOW_SIGN_TALL;return ring.every(([x,y])=>showInside([p[0]+k*(x-SHOW_SIGN_MID[0]),p[1]+k*(y-SHOW_SIGN_MID[1])],loops));};
  let h=Math.min(.42*size,2.4*at.d);for(let i=0;i<8&&!fits(at.p,h);i++)h*=.9;
  return {at,h,fits};
}
function showSignSpot(loops,size,snap){
  const {at,h,fits}=showSignFit(loops,size);
  let best={p:at.p,h},busy=showBusy(snap,at.p,h);const limit=busy*.7;
  for(const f of [.2,-.2,.4,-.4,.6,-.6]){
    const p=[at.p[0],at.p[1]+f*h];if(!fits(p,h)||showEdgeDist(p,loops)<.75*at.d)continue;
    const b=showBusy(snap,p,h);if(b<limit&&b<busy){busy=b;best={p,h};}
  }
  return best;
}
// the signs of the own tile(s) on the screen, as two paths (bodies, eyes), with the width of the pale edge
function showSigns(M,size,snap){
  const body=new Path2D(),eye=new Path2D(),spots=[];let u=0;
  for(const ls of shapes()){
    const loops=ls.map(l=>l.pts.map(p=>P(M,...p)));if(!loops.length||!loops[0].length)continue;
    const at=showSignSpot(loops,size,snap);if(at.h<14)continue;
    const k=at.h/SHOW_SIGN_TALL,m=[k,0,0,k,at.p[0]-k*SHOW_SIGN_MID[0],at.p[1]-k*SHOW_SIGN_MID[1]];
    body.addPath(SHOW_SIGN_BODY,new DOMMatrix(m));eye.addPath(SHOW_SIGN_EYE,new DOMMatrix(m));spots.push({p:at.p,h:at.h,m});u=u?Math.min(u,at.h):at.h;
  }
  return {body,eye,spots,u,edge:Math.max(2,4.5*u/SHOW_SIGN_TALL)};   // (at least 1 px of it shows)
}
// dark with a pale eye, as in the Repeat menu, and a soft pale edge under it so that it reads on dark tiles too; about 85% there
// (edge and fill are laid one after the other, so the fill is a touch stronger to keep the edge from greying it)
function showSignDraw(c,b,edge,a){
  if(a<=0)return;
  c.lineJoin='round';c.globalAlpha=.85*a;c.lineWidth=edge;c.strokeStyle=SHOW_SIGN_PALE;c.stroke(b.body);c.globalAlpha=.92*a;c.fillStyle=SHOW_SIGN_DARK;c.fill(b.body);c.globalAlpha=a;c.fillStyle=SHOW_SIGN_PALE;c.fill(b.eye);c.globalAlpha=1;
}
const showSignAdd=(to,from,A)=>{const m=new DOMMatrix(A);to.body.addPath(from.body,m);to.eye.addPath(from.eye,m);};
// ----- the squiggle: one lopsided loop and tail, painted on the own tile and on every copy at once -----
const SHOW_SQUIG=[[-.5,.3],[-.3,.06],[-.06,-.14],[.14,-.34],[.06,-.47],[-.14,-.37],[-.14,-.13],[.02,.08],[.2,.15],[.34,.07],[.4,-.09],[.5,-.2]];
// smooth points of it (a curve through the ones above), in units of its own size
function showSquigUnit(){
  const P_=SHOW_SQUIG,out=[];
  for(let i=0;i<P_.length-1;i++){
    const a=P_[Math.max(0,i-1)],b=P_[i],c=P_[i+1],d=P_[Math.min(P_.length-1,i+2)];
    for(let k=0;k<8;k++){const t=k/8,t2=t*t,t3=t2*t;out.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)));}
  }
  out.push(P_[P_.length-1]);
  const xs=out.map(p=>p[0]),ys=out.map(p=>p[1]),mx=(Math.min(...xs)+Math.max(...xs))/2,my=(Math.min(...ys)+Math.max(...ys))/2;
  return out.map(([x,y])=>[x-mx,y-my]);
}
// the biggest place for it wholly inside the loops: {pts (screen), w (brush width), at (when the tip is at each point, 0 to 1)}.
// apart: the maps of a kind's inner repeats on the screen. The stroke stays clear of its own images, so it reads as one stroke
// and its repeats, not a blot.
function showSquigFit(loops,size,apart){
  const unit=showSquigUnit(),few=unit.filter((_,i)=>!(i%3)||i===unit.length-1);
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const l of loops)for(const [x,y] of l){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const wide=k=>Math.min(size/19,k/8);
  const fits=(cx,cy,k)=>{
    const m=Math.max(1.5,wide(k)*.75),at=few.map(([x,y])=>[cx+k*x,cy+k*y]);
    if(!at.every(p=>showInside(p,loops)&&showEdgeDist(p,loops)>=m))return false;
    for(const A of apart)for(const q of at){const [x,y]=ap(A,...q);for(const p of at)if((p[0]-x)*(p[0]-x)+(p[1]-y)*(p[1]-y)<m*m*4)return false;}
    return true;
  };
  const room=showRoom(loops),spots=[room.p];
  const N=apart.length?16:10;for(let i=1;i<N;i++)for(let j=1;j<N;j++)spots.push([x0+i*(x1-x0)/N,y0+j*(y1-y0)/N]);
  let best={k:0,c:room.p};
  for(const [cx,cy] of spots){
    if(!showInside([cx,cy],loops))continue;
    const try_=best.k*1.04+2;if(!fits(cx,cy,try_))continue;
    let lo=try_,hi=.56*size;if(fits(cx,cy,hi))lo=hi;else for(let i=0;i<6;i++){const m=(lo+hi)/2;if(fits(cx,cy,m))lo=m;else hi=m;}
    best={k:lo,c:[cx,cy]};
  }
  if(!best.k){if(apart.length)return showSquigFit(loops,size,[]);best.k=Math.max(6,room.d*1.2);}   // (a sliver of a tile: as big as its roomiest spot)
  const k=best.k*.94,pts=unit.map(([x,y])=>[best.c[0]+k*x,best.c[1]+k*y]),w=Math.max(2,wide(k));
  // a hand slows at the bends
  const at=[0];
  for(let i=1;i<pts.length;i++){
    const a=pts[Math.max(0,i-2)],b=pts[i-1],c=pts[i],u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]];
    const bend=i>1?Math.abs(Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1])):0;
    at.push(at[i-1]+Math.hypot(...v)/k+bend*.18);
  }
  return {pts,w,at:at.map(t=>t/at[at.length-1])};
}
const showSegWide=(q,i)=>{const n=q.pts.length;return q.w*(.6+.4*Math.min(1,i/7))*(1+.16*Math.sin(i*.21))*(1-.5*Math.max(0,(i-n+14)/14));};
// a colour that stands out against the tiles on screen: the ink in hand if it is a real colour (black, the ink a new page starts with, looks
// like a scribbling-out), else the cheerful one that does so most, else white or near-black, with a thin edge of the other if neither does much
const SHOW_CHEER=['#ff4f79','#1fc4b2','#ffd23f','#4f6df5'];
function showSquigColour(snap,o,copies){
  const dpr=window.devicePixelRatio||1,W=snap.width,H=snap.height,data=snap.getContext('2d').getImageData(0,0,W,H).data,cols=[];
  const {l,r,t,b}=o.box,maps=[I,...copies.slice().sort((a,c)=>a.d-c.d).slice(0,6).map(c=>showScreenMap(screen(),c.g))];
  for(let i=0;i<9;i++)for(let j=0;j<9;j++){
    const p=[l+(i+.5)*(r-l)/9,t+(j+.5)*(b-t)/9];if(!showInside(p,o.loops))continue;
    maps.forEach((A,m)=>{const q=ap(A,...p),x=Math.round(q[0]*dpr),y=Math.round(q[1]*dpr);if(x>=0&&y>=0&&x<W&&y<H){const k=4*(y*W+x);cols.push([data[k],data[k+1],data[k+2],m]);}});
  }
  const far=hex=>{const c=rgbOf(hex);return cols.map(d=>Math.hypot(.55*(c[0]-d[0]),.77*(c[1]-d[1]),.33*(c[2]-d[2])));};
  // (how much of a tile it stands out from, on the tile where that is least: an average hides one bad tile)
  const good=hex=>{const n=maps.map(()=>0),on=maps.map(()=>0);far(hex).forEach((d,i)=>{const m=cols[i][3];n[m]++;if(d>60)on[m]++;});return Math.min(1,...n.map((k,m)=>k?on[m]/k:1));},clear=hex=>far(hex).reduce((a,d)=>a+Math.min(d,110),0);
  const mine=follows(ink)?null:solidOf(ink),rgb=mine&&rgbOf(mine),vivid=rgb&&Math.max(...rgb)-Math.min(...rgb)>60;
  if(vivid&&good(mine)>=.75)return {ink:mine,edge:null};
  const cheer=SHOW_CHEER.filter(c=>good(c)>=.75).sort((a,b)=>clear(b)-clear(a))[0];if(cheer)return {ink:cheer,edge:null};
  const white=good('#ffffff'),dark=good(SHOW_INK),pick=white>dark?'#ffffff':SHOW_INK;
  return {ink:pick,edge:Math.max(white,dark)>=.75?null:pick==='#ffffff'?SHOW_INK:'#ffffff'};
}
// the maps that carry a stroke on the own tile to every copy on screen, as paint does (08b: copies, and a kind's inner repeats)
function showPaintMaps(M,copies){
  const out=[];
  for(const g of [I,...copies.map(c=>c.g)])for(const J of innerMaps()){const L=comp(g,J);out.push({g,J,A:showScreenMap(M,L)});}
  return out;
}
// draw the stroke as far as k (0 to 1): only the piece that is new goes onto the two layers, for all copies as one path
function showPaintTo(k){
  const st=showSt,geo=st.geo,q=geo.squig,n=q.pts.length;
  let to=q.done;while(to<n-1&&q.at[to+1]<=k)to++;
  if(to<=q.done)return;
  // (the piece that is new since the last frame as one line, so all the copies are one stroke call a layer)
  const dpr=window.devicePixelRatio||1,wide=Math.max(1,q.w*.18);
  for(let from=q.done;from<to;from+=6){
    const end=Math.min(to,from+6),seg=new Path2D();seg.moveTo(...q.pts[from]);for(let i=from+1;i<=end;i++)seg.lineTo(...q.pts[i]);
    const all=new Path2D();for(const m of q.maps)all.addPath(seg,new DOMMatrix(m.A));
    const w=showSegWide(q,(from+end)>>1);
    for(const [layer,col,extra] of [[st.under,q.edge,2*wide],[st.over,q.ink,0]]){
      if(!col)continue;const x=layer.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.lineCap=x.lineJoin='round';x.lineWidth=w+extra;x.strokeStyle=col;x.stroke(all);
    }
  }
  q.done=to;
}
// where the tip is at k
function showTip(q,k){
  let i=0;while(i<q.pts.length-2&&q.at[i+1]<=k)i++;
  const f=Math.max(0,Math.min(1,(k-q.at[i])/(q.at[i+1]-q.at[i]||1))),a=q.pts[i],b=q.pts[i+1];
  return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
}
function showBrush(c,x,y,q,size,a){
  if(a<=0)return;const w=Math.max(6,q.w),len=Math.max(34,size*.55);
  c.save();c.globalAlpha=a;c.translate(x,y);c.rotate(.65);c.lineJoin='round';c.strokeStyle=SHOW_INK;c.lineWidth=1.4;
  const part=(fill,f)=>{c.beginPath();f();c.closePath();c.fillStyle=fill;c.fill();c.stroke();};
  part(q.ink,()=>{c.moveTo(0,1);c.quadraticCurveTo(w*.95,-w*.8,w*.5,-w*1.9);c.lineTo(-w*.5,-w*1.9);c.quadraticCurveTo(-w*.95,-w*.8,0,1);});
  part('#c9ced6',()=>c.rect(-w*.55,-w*2.7,w*1.1,w*.8));
  part('#d9a05b',()=>{c.moveTo(-w*.45,-w*2.7);c.quadraticCurveTo(-w*.75,-w*2.7-len*.6,-w*.2,-w*2.7-len);c.quadraticCurveTo(0,-w*2.9-len,w*.2,-w*2.7-len);c.quadraticCurveTo(w*.75,-w*2.7-len*.6,w*.45,-w*2.7);});
  c.restore();
}
// (the two layers: the stroke, and its thin edge under it)
const showLayers=(c,a)=>{const st=showSt;c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=a;if(st.geo.squig.edge)c.drawImage(st.under,0,0);c.drawImage(st.over,0,0);c.restore();};
// when, after the wall is back: the signs go (0 to .35 s), the squiggle grows (.3 to 1.5 s), is held, and fades with the words
const SHOW_HAND=.3,SHOW_STROKE=1.2,SHOW_HOLD=.7,SHOW_OUT=.5,SHOW_PAINTS=SHOW_HAND+SHOW_STROKE+SHOW_HOLD+SHOW_OUT;
const showFade=t=>1-exSeg(t,showSt.plan.total-SHOW_OUT,showSt.plan.total);
// ----- drawing -----
const showCanvas=(c,w,h)=>{if(!c)c=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;};
// everything that belongs to one view: the picture, the pale veil with its holes, the tile's own picture cut out, the moves
function showBuild(c,M,key){
  const st=showSt,dpr=window.devicePixelRatio||1,W=cv.width,H=cv.height;
  st.snap=showCanvas(st.snap,W,H);const sx=st.snap.getContext('2d');sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='copy';sx.drawImage(cv,0,0);sx.globalCompositeOperation='source-over';
  st.veil=showCanvas(st.veil,W,H);const v=st.veil.getContext('2d');v.setTransform(1,0,0,1,0,0);v.globalCompositeOperation='source-over';v.globalAlpha=1;v.clearRect(0,0,W,H);
  const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||'#f4f2ee';v.fillStyle=bg;v.globalAlpha=.8;v.fillRect(0,0,W,H);v.globalAlpha=1;
  const o=showOwn(M),path=pathOf(o.loops),b=o.box,pad=3,bx=Math.floor((b.l-pad)*dpr),by=Math.floor((b.t-pad)*dpr),bw=Math.ceil((b.r+pad)*dpr)-bx,bh=Math.ceil((b.b+pad)*dpr)-by;
  st.sprite=showCanvas(st.sprite,Math.max(1,bw),Math.max(1,bh));const s=st.sprite.getContext('2d');s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,bw,bh);s.save();
  s.setTransform(dpr,0,0,dpr,-bx,-by);s.clip(path);s.setTransform(1,0,0,1,0,0);s.drawImage(st.snap,-bx,-by);
  // (the signs are part of the tile's picture, so they travel, turn over and land as one thing with it)
  const signs=showSigns(M,o.size,st.snap);s.setTransform(dpr,0,0,dpr,-bx,-by);showSignDraw(s,signs,signs.edge,1);s.restore();
  const copies=showCopies(M,o),squig={...showSquigFit(shapes()[0].map(l=>l.pts.map(p=>P(M,...p))),o.size,innerMaps().filter(J=>!same(J,I)).map(J=>showScreenMap(M,J))),...showSquigColour(st.snap,o,copies),maps:showPaintMaps(M,copies),done:0};
  for(const k of ['under','over']){st[k]=showCanvas(st[k],W,H);const x=st[k].getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);}
  st.geo={key,o,path,M,box:[bx/dpr,by/dpr,bw/dpr,bh/dpr],moves:new Map(),done:new Map(),gs:new Map(),punch:{},baked:new Set(),landed:{body:new Path2D(),eye:new Path2D()},signs,squig,
    extra:copies.filter(c=>!st.plan.planned.has(c.g.join())).map(c=>c.g)};   // (the view moved: copies the plan never saw)
  showPunch(I,1);showPunched();
}
const showMove=g=>{const geo=showSt.geo,k=g.join();let m=geo.moves.get(k);if(!m){m=showLegs(geo.M,g,geo.o.loops,geo.o.m,geo.o.size);geo.moves.set(k,m);}return m;};
// let the finished picture through the veil at copy g, as far as k (0 to 1, in fifths). showPunched does the work: all the
// copies that take the same step together are one path, so a ripple over a hundred tiles is a few fills, not hundreds.
function showPunch(g,k){
  const geo=showSt.geo,id=g.join(),was=geo.done.get(id)||0;k=Math.ceil(Math.min(1,k)*5-1e-6)/5;if(k<=was+1e-3)return;geo.done.set(id,k);geo.gs.set(id,g);
  const a=k>=1?1:1-(1-k)/(1-was),key=a.toFixed(3);
  (geo.punch[key]||(geo.punch[key]=new Path2D())).addPath(geo.path,new DOMMatrix(showScreenMap(geo.M,g)));
}
function showPunched(){
  const st=showSt,v=st.veil.getContext('2d'),dpr=window.devicePixelRatio||1,keys=Object.keys(st.geo.punch);if(!keys.length)return;
  v.setTransform(dpr,0,0,dpr,0,0);v.globalCompositeOperation='destination-out';v.fillStyle=v.strokeStyle='#000';v.lineJoin='round';v.lineWidth=1.6;
  for(const key of keys){v.globalAlpha=+key;v.fill(st.geo.punch[key],'evenodd');v.stroke(st.geo.punch[key]);}
  v.globalAlpha=1;v.globalCompositeOperation='source-over';st.geo.punch={};
}
// how a beat stands at u (0 to 1 of its time): which leg, how far (with the lean back and the little overshoot), how lifted
const SHOW_SPANS=[[[.22,.76]],[[.2,.47],[.53,.8]]];
function showPose(mv,u){
  const n=mv.legs.length,ramp=(a,b)=>exSeg(u,a,b),spans=SHOW_SPANS[n-1];
  let i=0;while(i<n-1&&u>=spans[i+1][0])i++;
  const [a,b]=spans[i];let f=Math.max(0,Math.min(1,(u-a)/(b-a)));f=f*f*(3-2*f);
  if(i===0)f-=.045*ramp(.07,.19)*(1-ramp(a,a+(b-a)*.45));
  if(i===n-1)f+=.045*ramp(a+(b-a)*.55,b)*(1-ramp(b,b+.08));
  return {i,f,lift:ramp(0,.18)*(1-ramp(b,b+.09)),squash:u>b?Math.sin(Math.PI*Math.min(1,(u-b)/.09))*.03:0};
}
// landing: a short pale flash, under which the copy takes its new colour (x: seconds since it landed)
const SHOW_SWAP=.04,SHOW_FLASH=.16;
const showLandOf=b=>b.t0+b.d*(SHOW_SPANS[showMove(b.g).legs.length-1].slice(-1)[0][1]+.09);
const showFlashAt=x=>x<0||x>=SHOW_FLASH?0:.85*(x<SHOW_SWAP?x/SHOW_SWAP:1-(x-SHOW_SWAP)/(SHOW_FLASH-SHOW_SWAP));
function showFlash(c,mv,x){
  const a=showFlashAt(x);if(a<=0)return;
  c.save();c.transform(...mv.A);c.globalAlpha=a;c.fillStyle='#fff';c.fill(showSt.geo.path,'evenodd');c.restore();
}
// the tile at pose p: its own picture, carried along (a flip in strips, for a little depth), with its dark outline
function showTraveller(c,mv,p,alpha,quick){
  const st=showSt,o=st.geo.o,dpr=window.devicePixelRatio||1,leg=mv.legs[p.i],scale=1+.065*p.lift;
  const q=showAt(mv,p.i,Math.max(0,Math.min(1,p.f)),...o.m),sx=scale*(1+p.squash),sy=scale*(1-p.squash);
  const at=(x,y)=>{const r=showAt(mv,p.i,p.f,x,y);return [q[0]+(r[0]-q[0])*sx,q[1]+(r[1]-q[1])*sy];};
  const loops=o.loops.map(l=>l.map(v=>at(v[0],v[1]))),path=pathOf(loops);
  const face=leg.type==='flip'?Math.abs(Math.cos(Math.PI*p.f)):1;
  c.save();c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=alpha;
  if(p.lift>.01){c.save();c.translate(3*p.lift,10*p.lift);c.fillStyle=`rgba(0,0,0,${.2*p.lift*alpha})`;c.fill(path,'evenodd');c.restore();}
  c.save();c.clip(path,'evenodd');
  const [bx,by,bw,bh]=st.geo.box;
  if(leg.type!=='flip'||Math.sin(Math.PI*p.f)<.04&&Math.sin(Math.PI*p.f)>-.04){
    const u=at(o.m[0],o.m[1]),ux=at(o.m[0]+40,o.m[1]),uy=at(o.m[0],o.m[1]+40),a=(ux[0]-u[0])/40,b=(ux[1]-u[1])/40,cc=(uy[0]-u[0])/40,d=(uy[1]-u[1])/40;
    c.transform(a,b,cc,d,u[0]-a*o.m[0]-cc*o.m[1],u[1]-b*o.m[0]-d*o.m[1]);c.drawImage(st.sprite,bx,by,bw,bh);
  }else{
    // strips along the line the tile turns over on, each with the straight map that fits its middle
    const {e,n,off}=leg,N=quick?12:32;
    // (the tile's own places in front of this leg: a flip is always the first leg)
    let lo=Infinity,hi=-Infinity,al=Infinity,ar=-Infinity;
    for(const [x,y] of o.loops.all){const r=x*n[0]+y*n[1],a=x*e[0]+y*e[1];if(r<lo)lo=r;if(r>hi)hi=r;if(a<al)al=a;if(a>ar)ar=a;}
    const w=(hi-lo)/N,am=(al+ar)/2;
    for(let k=0;k<N;k++){
      const r=lo+(k+.5)*w,x=am*e[0]+r*n[0],y=am*e[1]+r*n[1],h=Math.max(2,w/2),A=at(x+e[0]*40,y+e[1]*40),B=at(x-e[0]*40,y-e[1]*40),C=at(x+n[0]*h,y+n[1]*h),D=at(x-n[0]*h,y-n[1]*h),O=at(x,y);
      const ex=[(A[0]-B[0])/80,(A[1]-B[1])/80],nx=[(C[0]-D[0])/(2*h),(C[1]-D[1])/(2*h)];
      c.save();c.transform(ex[0],ex[1],nx[0],nx[1],O[0],O[1]);   // (from here on x runs along the line, y across it, from the strip's middle)
      c.beginPath();c.rect(al-am-4,-w/2-.8,ar-al+8,w+1.6);c.clip();
      c.transform(e[0],n[0],e[1],n[1],-am,-r);c.drawImage(st.sprite,bx,by,bw,bh);c.restore();
    }
  }
  c.restore();
  if(face<.999){c.fillStyle=`rgba(10,10,30,${.34*(1-face)})`;c.fill(path,'evenodd');}
  const thin=Math.max(.2,face*face);   // (a flip seen edge-on must not turn into a thick black bar)
  c.lineJoin='round';c.lineWidth=(quick?3.5:6)*thin;c.strokeStyle='rgba(255,255,255,.9)';c.stroke(path);c.lineWidth=(quick?1.8:3)*thin;c.strokeStyle=SHOW_INK;c.stroke(path);
  c.restore();
}
// the line a flip turns over on, and the dot a turn goes round
function showMarks(c,mv,p,a){
  const o=showSt.geo.o,leg=mv.legs[p.i];c.save();c.globalAlpha=a;c.lineCap='round';
  if(leg.type==='flip'){
    const {e,n,off}=leg;let lo=Infinity,hi=-Infinity;const end=ap(mv.A,...o.m);
    for(const [x,y] of o.loops.all){const v=x*e[0]+y*e[1];if(v<lo)lo=v;if(v>hi)hi=v;}
    const more=Math.max(30,.5*(hi-lo)),pt=v=>[e[0]*v+n[0]*off,e[1]*v+n[1]*off],A=pt(lo-more),B=pt(hi+more);
    c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineWidth=8;c.strokeStyle=SHOW_INK;c.stroke();c.lineWidth=4;c.strokeStyle='#ffd23f';c.stroke();
  }else if(leg.type==='turn'){
    c.beginPath();c.arc(leg.c[0],leg.c[1],7,0,EX_TAU);c.fillStyle=SHOW_INK;c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();
  }
  c.restore();
}
// how clearly the copies of the beats have left home (0: one is still on it, and the home outline would look like a printing slip)
function showHomeInk(t){
  const st=showSt,o=st.geo.o;let k=1;
  for(const b of st.plan.beats){
    const u=(t-b.t0)/b.d;if(u<=0||u>=1||t>=showLandOf(b))continue;
    const mv=showMove(b.g),p=showPose(mv,u);let d=0,n=0;
    for(let i=0;i<o.loops.all.length;i+=Math.max(1,o.loops.all.length>>5)){const v=o.loops.all[i],q=showAt(mv,p.i,p.f,v[0],v[1]);d+=Math.hypot(q[0]-v[0],q[1]-v[1]);n++;}
    const moved=d/n/o.size;
    // (before it has set off; a copy that has left and is on its way does not count)
    if(u<.55)k=Math.min(k,u<.08?1-exSeg(u,.02,.08):exSeg(moved,.18,.45));
  }
  return k;
}
// the signs on the own tile and on every place that has come back (finished ones are one path)
function showSignLayer(c,t){
  const st=showSt,geo=st.geo,plan=st.plan,A_=geo.signs,out=1-exSeg(t,plan.wall,plan.wall+.35);
  if(out<=0||!A_.u)return;
  const home=I.join(),live=[],small=A_.u<24;let fresh=null;
  // (each sign that is all there is drawn once, onto a layer of its own: a path that grew would be traced again every frame.
  // The ones still coming in go by how far they are.)
  if(small&&!geo.big)geo.big=new Set([...plan.beats,...plan.flights].map(x=>x.g.join()));
  for(const [id,k] of geo.done){
    if(id===home||geo.baked.has(id)||small&&!geo.big.has(id))continue;
    const g=geo.gs.get(id),A=showScreenMap(geo.M,g);
    if(k>=1){geo.baked.add(id);showSignAdd(geo.landed,A_,A);showSignAdd(fresh||(fresh={body:new Path2D(),eye:new Path2D()}),A_,A);}else{const n=Math.min(3,k*4|0);showSignAdd(live[n]||(live[n]={body:new Path2D(),eye:new Path2D()}),A_,A);}
  }
  if(fresh){
    if(!geo.layer){
      const e=document.createElement('canvas'),dpr=window.devicePixelRatio||1;e.width=cv.width;e.height=cv.height;
      geo.layer=e.getContext('2d');geo.layer.setTransform(dpr,0,0,dpr,0,0);
    }
    showSignDraw(geo.layer,fresh,A_.edge,1);
  }
  if(geo.layer){c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=out;c.drawImage(geo.layer.canvas,0,0);c.restore();}
  live.forEach((p,n)=>showSignDraw(c,p,A_.edge,(n+.5)/4*out));
  showSignDraw(c,A_,A_.edge,exSeg(t,.08,.4)*out);
}
// the squiggle and its brush, t seconds into the show
function showPaintLayer(c,t){
  const st=showSt,q=st.geo.squig,u=(t-st.plan.wall-SHOW_HAND)/SHOW_STROKE,calm=exCalm();
  if(calm){const a=exSeg(t,st.plan.wall+.1,st.plan.wall+1)*showFade(t);if(a>0){showPaintTo(1);showLayers(c,a);}return;}
  if(t<=st.plan.wall)return;
  const k=Math.max(0,Math.min(1,u));if(k>0){showPaintTo(k);showLayers(c,showFade(t));}
  const a=exSeg(t,st.plan.wall,st.plan.wall+SHOW_HAND)*(1-exSeg(u,1.03,1.25));
  if(a>0){const [x,y]=showTip(q,k),in_=1-exSeg(t,st.plan.wall,st.plan.wall+SHOW_HAND);showBrush(c,x+14*in_,y-18*in_,q,st.geo.o.size,a);}
}
function showDraw(c,M){
  const st=showSt,key=[M.a,M.b,M.c,M.d,M.e,M.f,cv.width,cv.height].join();
  if(showChanged()){showStop();return;}
  const dpr=window.devicePixelRatio||1,t=st.t,plan=st.plan,calm=exCalm();
  if(!st.geo||st.geo.key!==key||t<st.geo.t)showBuild(c,M,key);
  st.geo.t=t;
  // 1. what has landed by now lets the picture through
  for(const b of plan.beats){const u=(t-b.t0)/b.d;if(u<=0)continue;if(calm)showPunch(b.g,exSeg(u,.1,.7));else if(t>=showLandOf(b)+SHOW_SWAP)showPunch(b.g,1);}
  for(const f of plan.flights){const u=(t-f.t0)/f.d;if(u<=0)continue;if(calm)showPunch(f.g,exSeg(u,0,1));else if(t>=f.t0+f.d*.86+SHOW_SWAP)showPunch(f.g,1);}
  for(const r of plan.ripple){const u=(t-r.t0)/r.d;if(u>0)showPunch(r.g,Math.min(1,u));}
  for(const g of st.geo.extra)showPunch(g,exSeg(t,plan.quickAt,plan.wall-SHOW_TAIL));
  showPunched();
  // 2. the veil (it comes in at the start and goes right away at the end)
  const va=exSeg(t,0,.4)*(1-exSeg(t,plan.wall-SHOW_TAIL,plan.wall));
  if(va>0){c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=va;c.drawImage(st.veil,0,0);c.restore();}
  c.save();c.setTransform(dpr,0,0,dpr,0,0);
  // 3. the own tile's dark outline (the scene is drawn without it while the show plays): black to the very end; only its white rim goes, early
  const fade=1-exSeg(t,plan.wall-SHOW_TAIL,plan.wall),ink=calm?1:showHomeInk(t);
  c.lineJoin='round';
  if(ink>.01){
    c.globalAlpha=ink*exSeg(t,0,.3)*(1-exSeg(t,plan.quickAt,plan.quickAt+.6));c.lineWidth=7;c.strokeStyle='#fff';c.stroke(st.geo.path);
    c.globalAlpha=ink*(guides?1:fade);c.lineWidth=3;c.strokeStyle=SHOW_INK;c.stroke(st.geo.path);c.globalAlpha=1;
  }
  showSignLayer(c,t);
  // 4. the travelling copies, then the ring and the flash where one has just landed
  if(!calm){
    for(const f of plan.flights){
      const u=(t-f.t0)/f.d,x=t-(f.t0+f.d*.86);if(u<=0||x>=SHOW_FLASH)continue;const mv=showMove(f.g);
      if(x<SHOW_SWAP)showTraveller(c,mv,showFlightPose(mv,u),1,true);
      showFlash(c,mv,x);
    }
    for(const b of plan.beats){
      const u=(t-b.t0)/b.d;if(u<=0)continue;const mv=showMove(b.g),x=t-showLandOf(b);if(x>.5)continue;
      if(x>0){const k=exE(x/.5),q=ap(mv.A,...st.geo.o.m),s=1+.1*k;c.save();c.translate(q[0],q[1]);c.scale(s,s);c.translate(-q[0],-q[1]);c.transform(...mv.A);
        c.globalAlpha=(1-k)*.45;c.lineWidth=1.5;c.strokeStyle=SHOW_INK;c.stroke(st.geo.path);c.restore();}
      if(x<SHOW_SWAP){
        const p=showPose(mv,Math.min(1,u)),turn=mv.legs[p.i].type==='turn',a=exSeg(u,.05,.18);
        if(!turn&&mv.legs[p.i].type!=='flip')showMarks(c,mv,p,a);
        showTraveller(c,mv,p,1,false);
        if(mv.legs[p.i].type!=='slide')showMarks(c,mv,p,a);   // (the mirror line and the dot lie on top)
      }
      showFlash(c,mv,x);
    }
  }
  showPaintLayer(c,t);
  c.restore();
}
// ----- the words -----
function showSay(){
  const st=showSt,plan=st.plan,t=st.t;let html=t<plan.wall?SHOW_AND_ON:SHOW_PAINT;
  $('showPill').style.opacity=showFade(t);   // (the words go with the squiggle)
  if(t<plan.quickAt&&plan.beats.length){
    let b=plan.beats[0];for(const x of plan.beats)if(x.t0<=t)b=x;
    let mv;if(st.geo)mv=showMove(b.g);else{const o=showOwn(screen());mv=showLegs(screen(),b.g,o.loops,o.m,o.size);}
    const words=showWordsOf(mv);
    const at=showPose(mv,Math.max(0,Math.min(1,(t-b.t0)/b.d))).i;
    html=words.map((w,i)=>{const say_=w+(b.other||'');return i===at?'<b>'+say_+'</b>':say_;}).join(', then ');
  }
  if(html!==st.said){st.said=html;$('showWords').innerHTML=html;showPlace();}
}
// bottom middle, above whatever bar is there
function showPlace(){
  const e=$('showPill');if(e.hidden)return;e.style.bottom='';let bottom=12;
  for(let pass=0;pass<2;pass++)for(const id of ['phoneBar','sculptBar','paintBar','viewPill','undoPill','spBar','strip','paintTools','edgeBar']){
    const b=$(id);if(!b||!b.getClientRects().length||getComputedStyle(b).visibility==='hidden')continue;
    const q=b.getBoundingClientRect(),w=showSt&&showSt.pillW||e.offsetWidth,l=(innerWidth-w)/2,h=e.offsetHeight,t=innerHeight-bottom-h;
    if(q.right>l&&q.left<l+w&&q.bottom>t&&q.top<t+h&&q.top>innerHeight/2)bottom=innerHeight-q.top+8;
  }
  e.style.bottom=bottom+'px';
}
// ----- the clock -----
const showSig=()=>[S.sym,S.count,past.length,future.length,shapes(),S.art,(S.art||[]).length,S.s,aperOn(),single,!!spiral.on,$('morph').checked];
const showChanged=()=>{const a=showSt.sig,b=showSig();return tour!==null&&!!tour||!!document.querySelector('dialog[open]')||!!popNow()||b.some((v,i)=>v!==a[i]);};
function showTick(now){
  const st=showSt;if(!st)return;st.raf=0;
  if(showChanged()){showStop();return;}
  if(!st.paused){const dt=st.last===null?0:Math.min(.1,(now-st.last)/1000);st.t+=dt;}
  st.last=now;
  if(st.ease&&showMoved(st.mine)){st.ease=null;st.theirs=true;}   // (zoomed or moved by hand: theirs from now on)
  if(st.ease){   // the view slides to where the show reads well, at the start
    const k=exE(st.t/.5),a=st.flat,b=st.ease;showView({z:a.z*Math.pow(b.z/a.z,k),x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k});st.mine=showViewNow();if(k>=1)st.ease=null;
  }else redrawHover();
  if(st.t>=st.plan.total){showStop('glide');return;}   // (the end: the view slides back and everything is as before)
  showSay();st.raf=requestAnimationFrame(showTick);
}
// put the clock at t seconds and draw at once (the checks use it: no real waiting)
function showSeek(t){
  const st=showSt;if(!st)return;st.paused=true;st.t=Math.max(0,t);
  if(st.ease){if(showMoved(st.mine))st.theirs=true;else{showView(st.ease);st.mine=showViewNow();}st.ease=null;draw();}
  if(st.t>=st.plan.total){showStop('glide');draw();return;}
  draw(true);showSay();
}
// ----- the view -----
const showViewNow=()=>({z:val('zoom'),x:panX,y:panY});
const showView=v=>{setSlider('zoom',v.z);panX=v.x;panY=v.y;redraw();};
const showMoved=v=>val('zoom')!==v.z||panX!==v.x||panY!==v.y;
// the way back to where the person was, as a slide; anything they do meanwhile keeps the view as they have it
var showBack=null;
function showGlide(to,done){
  const from=showViewNow(),b={to,done,raf:0,mine:from};let t0=null;showBack=b;
  const step=now=>{
    if(showBack!==b)return;
    if(showMoved(b.mine)){showBack=null;done();return;}
    if(t0===null)t0=now;const k=exE((now-t0)/450);
    showView(k>=1?to:{z:from.z*Math.pow(to.z/from.z,k),x:from.x+(to.x-from.x)*k,y:from.y+(to.y-from.y)*k});b.mine=showViewNow();
    if(k<1)b.raf=requestAnimationFrame(step);else{showBack=null;done();}
  };
  b.raf=requestAnimationFrame(step);
}
function showGlideHalt(){   // (a press: the slide stops where it is, and the press works on what is on screen)
  const b=showBack;if(!b)return;showBack=null;cancelAnimationFrame(b.raf);b.done();
}
function showGlideEnd(){   // (a new show: there at once)
  const b=showBack;if(!b)return;showBack=null;cancelAnimationFrame(b.raf);if(!showMoved(b.mine))showView(b.to);b.done();
}
// what goes back when the show goes: the views the show took away (curved, one tile, morph) and the person's zoom and place
function showRestore(glide){
  const st=showSt,w=st.was;
  $('morph').checked=w.morph;cv.style.cursor=w.cursor;
  const theirs=st.theirs||showMoved(st.mine);
  const after=()=>{if(localStorage.getItem('monotile')!==w.saved&&!timer)autosave();};
  // (a view chosen meanwhile stays)
  if(spiralOn()||single){redraw();after();return;}
  const unchanged=!aperOn()&&S.sym===w.sym&&S.count===w.count,back=unchanged&&st.moved&&!theirs;
  if(w.single||w.spiral){
    if(back)showView(st.flat);
    if(w.single)setView(true);
    else if(!aperOn()){spiralSet(true);if(unchanged&&!theirs){setSlider('zoom',w.z);panX=w.x;panY=w.y;}}
    viewSync();redraw();after();return;
  }
  redraw();
  if(!back)after();else if(glide&&!exCalm())showGlide(st.flat,after);else{showView(st.flat);after();}
}
const showLowOff=()=>document.body.classList.remove('showLow');
// ----- presses -----
// While the show plays, a press on the drawing only ends it (a finger when it lifts, as a second one makes it a pinch).
// The middle button and the wheel move the view as ever. Once it is over, every press is an ordinary one.
let showEat=null,showEatMenu=false;   // a press that only ended the show: its moves, release and menu reach nothing either
let showHold=null;                    // the finger that is down during the show: {id, p}
const showPass=new Set();             // pointers that move the view while the show plays
function showGate(e){
  const type=e.type,stop=()=>{e.preventDefault();e.stopPropagation();},id=e.pointerId;
  if(type==='pointerdown'){
    showEatMenu=false;
    if(e.target!==cv)return;
    if(showEat!==null&&e.pointerType==='touch'&&!e.isPrimary){stop();return;}
    showEat=null;
    if(!showSt){showGlideHalt();return;}
    if(e.button===1){showPass.add(id);return;}
    if(e.pointerType==='touch'){
      if(showHold){   // a second finger: the two zoom and move the view (17), and the show goes on
        pointers.set(showHold.id,showHold.p);try{cv.setPointerCapture(showHold.id);}catch(err){}
        showPass.add(showHold.id);showPass.add(id);showHold=null;return;
      }
      stop();if(!showPass.size){showHold={id,p:pos(e)};try{cv.setPointerCapture(id);}catch(err){}}
      return;
    }
    stop();showEat=id;showEatMenu=e.button===2;showStop('glide');
    return;
  }
  if(type==='contextmenu'||type==='dblclick'){if(e.target===cv&&(showSt||showEatMenu)){stop();showEatMenu=false;}return;}
  const over=type!=='pointermove';
  if(showPass.has(id)){if(over)showPass.delete(id);return;}
  if(showHold&&showHold.id===id){stop();if(over){showHold=null;if(type==='pointerup')showStop('glide');}return;}
  const eaten=id===showEat;
  if(eaten&&over)showEat=null;
  if(e.target===cv&&(showSt||eaten))stop();
}
const SHOW_EVENTS=['pointerdown','pointermove','pointerup','pointercancel','contextmenu','dblclick'];
for(const type of SHOW_EVENTS)addEventListener(type,showGate,true);
// ----- on and off -----
function showStart(){
  if(showSt)showStop();
  showGlideEnd();
  if(tour||drag||aperOn()||exBall())return;
  explainClose(false);popsClose();if(phone()&&!folded())fold(true);say('');
  if(document.activeElement&&document.activeElement.blur&&document.activeElement!==document.body)document.activeElement.blur();
  curveSettle();textDone(true);stopReplay();
  const was={z:val('zoom'),x:panX,y:panY,single,spiral:!!spiral.on,sym:S.sym,count:S.count,morph:$('morph').checked,saved:localStorage.getItem('monotile'),cursor:cv.style.cursor};
  spiralSet(false);if(single)setView(false);
  $('morph').checked=false;hover=null;cv.style.cursor='pointer';
  const flat=showViewNow();
  showSt={was,flat,mine:flat,theirs:false,t:0,last:null,raf:0,paused:false,geo:null,plan:null,said:null,ease:null,moved:false,pillW:0,sig:null,snap:null,veil:null,sprite:null,under:null,over:null};
  // (a sideways phone: the tool column and the bars give their room to the show)
  if(matchMedia('(max-height:500px)').matches)document.body.classList.add('showLow');
  // the caption as wide as its longest words, so that it takes its row at once
  $('showPill').hidden=false;$('showPill').style.opacity=1;$('showWords').textContent=SHOW_PAINT;$('showPill').style.bottom='';
  showSt.pillW=$('showPill').offsetWidth;$('showWords').textContent=' ';showPlace();
  edgeSync();
  showFrameView();showPlan();
  const to=showViewNow();
  if(to.z!==flat.z||to.x!==flat.x||to.y!==flat.y){showSt.moved=true;if(!exCalm()){showSt.ease=to;showView(flat);}}
  showSt.mine=showViewNow();
  showSt.sig=showSig();showSay();redraw();showSt.raf=requestAnimationFrame(showTick);
}
// how: 'glide' slides back to the person's view (the end, Esc, "?", a press); else it is back at once
function showStop(how){
  const st=showSt;if(!st)return;
  cancelAnimationFrame(st.raf);showLowOff();showHold=null;
  showRestore(how==='glide');
  showSt=null;$('showPill').hidden=true;edgeSync();redraw();
}
// the "?" button, the command and the menu rows: play, or end what is playing; where there is nothing true to play, the card
function showPress(from){
  if(showSt){showStop('glide');return;}
  if(tour)return;
  if(aperOn()||exBall()){explainOpen(null,from);return;}
  showStart();
}
$('explainBtn').onclick=()=>showPress($('explainBtn'));
$('exShowMe').onclick=()=>{explainClose(false);showStart();};
addEventListener('resize',()=>{if(showSt)showPlace();});
addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!showSt||e.defaultPrevented||asking||wheel||tour||popNow()||document.querySelector('dialog[open]')||e.target.type==='text')return;
  e.stopPropagation();e.preventDefault();showStop('glide');
},true);
