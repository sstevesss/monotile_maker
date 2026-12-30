// ---------- a letter on the tile and "Moved how?" (phase 20 step 2, reviews/20-moved-how-plan.md) ----------
// A face of the explainer card (42, kind 'how'). Every copy carries a big R; the person taps a copy, says how their tile got there, and
// the tile travels to it (exMotion). Marks are drawn over the finished picture by draw() (07) only: never in the design, Undo or exports.
// While it is on, presses on the drawing never reach the drawing tools: a window-level listener takes them first.
var howSt=null;   // null: off
// the letter, our own polygon (not a font) in a box 1 tall, the middle at HOW_MID: outline, then the hole
const HOW_R=[[[0,0],[.42,0],[.57,.03],[.68,.13],[.72,.28],[.68,.42],[.58,.51],[.49,.56],[.75,1],[.51,1],[.3,.61],[.2,.61],[.2,1],[0,1]],
  [[.2,.17],[.4,.17],[.48,.2],[.52,.28],[.49,.37],[.4,.42],[.2,.42]]],HOW_MID=[.37,.5],HOW_PTS=HOW_R[0].concat(HOW_R[1]);
const HOW_WORD={slide:'slide',turn:'turn',mirror:'mirror',flip:'flip-slide'};
const HOW_MATHS={slide:'translation',turn:'rotation',mirror:'reflection',flip:'glide reflection'};
const howKind=g=>exFlips(g)?(same(comp(g,g),I)?'mirror':'flip'):g[0]===1&&!g[1]&&!g[2]&&g[3]===1?'slide':'turn';
const howName=g=>howKind(g)==='turn'?(EX_NUM[turnOrder(g)]||EX_NUM[2])[0]+' turn':HOW_WORD[howKind(g)];
// ----- geometry, in "unit screen": the view's turn and shape, one lattice unit about 1 long -----
function howSegDist(p,loops){
  let best=Infinity;const x=p[0],y=p[1];
  for(const l of loops)for(let i=0,j=l.length-1;i<l.length;j=i++){
    const ax=l[j][0],ay=l[j][1],dx=l[i][0]-ax,dy=l[i][1]-ay;let u=((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1);u=u<0?0:u>1?1:u;
    const ex=x-ax-u*dx,ey=y-ay-u*dy,d=ex*ex+ey*ey;if(d<best)best=d;
  }
  return Math.sqrt(best);
}
const howInside=([x,y],loops)=>{let c=false;for(const l of loops)for(let i=0,j=l.length-1;i<l.length;j=i++)if((l[i][1]>y)!==(l[j][1]>y)&&x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0])c=!c;return c;};
// the point inside furthest from the outline, the one nearest the middle where several are as good: {p, d}
function howRoom(loops){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const l of loops)for(const [x,y] of l){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const mx=(x0+x1)/2,my=(y0+y1)/2;let best={p:[mx,my],d:0,w:0},sx=(x1-x0)/32,sy=(y1-y0)/32,ax=x0,ay=y0,n=32;
  for(let pass=0;pass<3;pass++){
    for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){const p=[ax+i*sx,ay+j*sy];if(!howInside(p,loops))continue;const d=howSegDist(p,loops),w=d-.02*Math.hypot(p[0]-mx,p[1]-my);if(w>best.w+1e-9)best={p,d,w};}
    ax=best.p[0]-sx;ay=best.p[1]-sy;sx/=4;sy/=4;n=8;
  }
  return best;
}
// per design and view angle: each shape's outline in unit screen, its letter in lattice places and the letter's height there
function howHome(M){
  const U=[M.a/M.s,M.b/M.s,M.c/M.s,M.d/M.s],sh=shapes(),key=U.map(v=>v.toFixed(5)).join(),h=howSt.home;
  if(h&&h.sh===sh&&h.key===key)return h;
  const det=U[0]*U[3]-U[1]*U[2],back=(x,y)=>[(U[3]*x-U[2]*y)/det,(-U[1]*x+U[0]*y)/det];
  return howSt.home={sh,key,U,back,fits:new Map(),each:sh.map(loops=>{
    const u=loops.map(l=>l.pts.map(([x,y])=>[U[0]*x+U[2]*y,U[1]*x+U[3]*y]));if(!u.length||!u[0].length)return null;
    const at=howRoom(u),tall=1.1*at.d,R=HOW_PTS.map(([a,b])=>back(at.p[0]+(a-HOW_MID[0])*tall,at.p[1]+(b-HOW_MID[1])*tall));
    return {u,tall,R,mid:back(...at.p)};
  })};
}
// the middle of a shape (area centroid of its largest loop), in unit screen
function howCentroid(loops){
  let best=null;
  for(const l of loops){let a=0,x=0,y=0;for(let i=0,j=l.length-1;i<l.length;j=i++){const c=l[j][0]*l[i][1]-l[i][0]*l[j][1];a+=c;x+=(l[j][0]+l[i][0])*c;y+=(l[j][1]+l[i][1])*c;}
    if(!best||Math.abs(a)>best.a)best={a:Math.abs(a),p:[x/(3*a),y/(3*a)]};}
  return best.p;
}
// the turns and flips that lay the outline on itself, as maps [a,b,c,d,e,f] of unit screen (the do-nothing map first)
function howSelf(loops){
  const c=howCentroid(loops),all=[].concat(...loops),tol=.35,step=Math.max(1,Math.floor(all.length/160)),test=all.filter((p,i)=>!(i%step));
  const far=all.reduce((m,p)=>Math.hypot(p[0]-c[0],p[1]-c[1])>Math.hypot(m[0]-c[0],m[1]-c[1])?p:m),r=Math.hypot(far[0]-c[0],far[1]-c[1]),a0=Math.atan2(far[1]-c[1],far[0]-c[0]);
  const about=(a,b,cc,d)=>[a,b,cc,d,c[0]-a*c[0]-cc*c[1],c[1]-b*c[0]-d*c[1]],fits=h=>test.every(p=>howSegDist(ap(h,p[0],p[1]),loops)<=tol);
  const out=[[1,0,0,1,0,0]],seen=[[],[]];
  for(const p of all){
    if(Math.abs(Math.hypot(p[0]-c[0],p[1]-c[1])-r)>tol*2)continue;
    const a1=Math.atan2(p[1]-c[1],p[0]-c[0]);
    for(let flip=0;flip<2;flip++){
      const th=flip?a1+a0:a1-a0,C=Math.cos(th),S_=Math.sin(th);
      if(seen[flip].some(t=>Math.cos(t-th)>.9995))continue;seen[flip].push(th);
      if(!flip&&C>.9995)continue;
      const h=about(C,S_,flip?S_:-S_,flip?-C:C);if(fits(h))out.push(h);
    }
  }
  return out;
}
// which kinds of move would put the OUTLINE on the copy g of shape s: always holds the true one
function howFits(s,g,M=screen()){
  const H=howHome(M),set=new Set([howKind(g)]),one=H.each[s];if(!one)return set;
  let self=H.fits.get(s);if(!self){self=howSelf(one.u);H.fits.set(s,self);}
  const U=H.U,to=(x,y)=>{const q=ap(g,...H.back(x,y));return [U[0]*q[0]+U[2]*q[1],U[1]*q[0]+U[3]*q[1]];};
  const o=to(0,0),x=to(1,0),y=to(0,1),W=[x[0]-o[0],x[1]-o[1],y[0]-o[0],y[1]-o[1],o[0],o[1]];
  for(const h of self){
    const [a,b,c,d,e,f]=comp(W,h);
    if(a*d-b*c>0)set.add(a>.9999&&Math.abs(b)<.02?'slide':'turn');
    else{const th=Math.atan2(b,a)/2;set.add(Math.abs(e*Math.cos(th)+f*Math.sin(th))<.35?'mirror':'flip');}
  }
  return set;
}
// the letter of shape s carried to copy g, on the screen (outline points, then the hole's)
const howLetter=(M,s,g,map)=>howHome(M).each[s].R.map(p=>{if(map){const q=P(M,...p);return map(q[0],q[1]);}return P(M,...ap(g,...p));});
function howLetterPath(path,pts){
  let k=0;for(const loop of HOW_R){for(let i=0;i<loop.length;i++,k++)i?path.lineTo(pts[k][0],pts[k][1]):path.moveTo(pts[k][0],pts[k][1]);path.closePath();}
}
function howInk(c,path){c.lineJoin='round';c.lineWidth=6;c.strokeStyle='#fff';c.stroke(path);c.fillStyle='#15161c';c.fill(path,'evenodd');}
// ----- the marks -----
// every copy on screen, and all their letters as one path; kept until the view or the design moves
function howWall(M){
  const H=howHome(M),W=cv.clientWidth,T=cv.clientHeight,key=[M.a,M.b,M.c,M.d,M.e,M.f,W,T].join(),w=howSt.wall;
  if(w&&w.key===key&&w.H===H&&w.G===G)return w;
  const copies=exCopies(M,W,T,20),path=new Path2D(),small=H.each.some(o=>o&&o.tall*M.s<18);
  if(!small)for(const {s,g} of copies)if(H.each[s])howLetterPath(path,howLetter(M,s,g));
  return howSt.wall={key,H,G,copies,path,small};
}
const howOutline=(M,s,g,map)=>{const p=new Path2D();for(const l of shapes()[s]){l.pts.forEach((v,i)=>{let q=P(M,...ap(g,v[0],v[1]));if(map)q=map(q[0],q[1]);i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]);});p.closePath();}return p;};
const howTwo=(c,path,w1,col1,w2,col2)=>{c.lineJoin='round';c.lineWidth=w1;c.strokeStyle=col1;c.stroke(path);c.lineWidth=w2;c.strokeStyle=col2;c.stroke(path);};
// how far the tile has travelled: 0 at home, 1 on the copy
const howAt=()=>howSt.t0===null?0:exCalm()?1:Math.min(1,(performance.now()-howSt.t0)/(howSt.pick&&exFlips(howSt.pick.g)?2400:1600));
function howDraw(c,M){
  howFresh();
  const w=howWall(M),pick=howSt.pick,s=pick?pick.s:howSt.own;
  if($('howZoom').hidden===w.small)$('howZoom').hidden=!w.small;
  c.save();
  if(!w.small)howInk(c,w.path);
  howTwo(c,howOutline(M,s,I),8,'#fff',4,'#15161c');
  if(pick){
    howTwo(c,howOutline(M,pick.s,pick.g),7,'#15161c',3.5,'#ffd23f');
    if(howSt.t0!==null)howTravel(c,M,w);
  }
  c.restore();
}
function howTravel(c,M,w){
  const {s,g}=howSt.pick,f=howAt(),one=howHome(M).each[s];if(!one)return;
  const mid=P(M,...one.mid),end=P(M,...ap(g,...one.mid)),kind=howKind(g),map=exMotion(M,g,exE(f),mid),path=howOutline(M,s,I,map);
  c.globalAlpha=f<1?1:.5;c.fillStyle=exShade(map.side);c.fill(path,'evenodd');c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#15161c';if(f<1)c.stroke(path);   // (landed: the yellow line of the copy shows)
  if(!w.small){const R=new Path2D();howLetterPath(R,howLetter(M,s,I,map));howInk(c,R);}
  c.globalAlpha=1;
  if(kind==='slide')drawArrow(c,mid,end);
  else if(kind==='turn'){
    const o=map.centre,arc=new Path2D();
    for(let i=0;i<=32;i++){const q=exMotion(M,g,i/32)(mid[0],mid[1]);i?arc.lineTo(q[0],q[1]):arc.moveTo(q[0],q[1]);}
    howTwo(c,arc,4,'#fff',2,'#15161c');
    c.fillStyle='#15161c';c.beginPath();c.arc(o[0],o[1],13,0,EX_TAU);c.fill();c.lineWidth=2;c.strokeStyle='#fff';c.stroke();
    c.fillStyle='#fff';c.font='700 16px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(turnOrder(g),o[0],o[1]+1);
  }else{
    const flip=exMotion(M,g,1),[at,e]=flip.axis,m=(mid[0]-at[0])*e[0]+(mid[1]-at[1])*e[1],L=cv.clientWidth+cv.clientHeight,line=new Path2D();
    line.moveTo(at[0]+e[0]*(m-L),at[1]+e[1]*(m-L));line.lineTo(at[0]+e[0]*(m+L),at[1]+e[1]*(m+L));
    c.lineWidth=5;c.strokeStyle='#15161c';c.stroke(line);c.setLineDash([9,7]);c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke(line);c.setLineDash([]);
    if(kind==='flip')exAlong(c,M,g,one.mid,flip.axis);
  }
}
function howTick(){
  if(!howSt)return;howSt.raf=0;const done=howAt()>=1;
  if(done&&howSt.said){$('howSmall').textContent=howSt.said;howSt.said='';}
  redrawHover();if(!done)howSt.raf=requestAnimationFrame(howTick);
}
function howGo(){cancelAnimationFrame(howSt.raf);howSt.t0=performance.now();howTick();redraw();}
// ----- the card -----
// the question, the line under it, a small line, and which buttons can be used
function howSay(q,line,small=''){
  $('exQ').textContent=q;$('howLine').textContent=line;$('howSmall').textContent=small;
  const asking=!!howSt.pick&&howSt.ask==='moved',had=$('howKinds').contains(document.activeElement);
  for(const b of $('howKinds').children){b.disabled=!asking;if(howSt.ask!=='done'||howSt.back){b.removeAttribute('aria-pressed');b.classList.remove('was');}}
  if(had&&!asking)$('howAny').focus({preventScroll:true});
  $('howAgain').hidden=howSt.ask!=='done';
}
const howIntro=()=>howSay('Moved how?',(shapes().length>1?'Each copy is one of your tiles, moved.':'Every copy is your tile, moved.')+' Tap one, then say how it got there.');
// the design's shape changed (Undo, a push by key): forget the picked copy
function howFresh(){
  if(howSt.sh===shapes())return;
  howSt.sh=shapes();howSt.pick=null;howSt.own=0;howSt.t0=null;howSt.ask='';howSt.back=false;howSt.said='';cancelAnimationFrame(howSt.raf);howSt.raf=0;howIntro();
}
function howPick(s,g){
  howFresh();cancelAnimationFrame(howSt.raf);howSt.raf=0;howSt.t0=null;howSt.said='';
  const other=s!==howSt.own;howSt.own=s;   // (two or more shapes: the one tapped is "your tile" from now on)
  if(same(g,I)){howSt.pick=null;howSt.ask='';howSay('Moved how?','That is your tile. Pick another copy.');howShow(s,g);redraw();return;}
  howSt.pick={s,g};howShow(s,g);
  if(howSt.back&&!exFlips(g)){howSt.ask='done';howSay('Moved how?','Not this one. Watch how it got there.');howGo();return;}
  const found=howSt.back;howSt.back=false;howSt.ask='moved';
  howSay('How did your tile get there?',found?'Yes, that one was flipped. How did it get there?':other?'That is another kind of tile. Yours is now the one with the black edge.':'');redraw();
}
// slide the view until the whole copy is clear of the card and the bars
function howShow(s,g){
  const f=howFree(),q=howBox(screen(),s,g),by=(a,b,l,r)=>b-a>r-l?(l+r-a-b)/2:a<l?l-a:b>r?r-b:0,dx=by(q.l,q.r,f.l,f.r),dy=by(q.t,q.b,f.t,f.b),h=howSt;
  cancelAnimationFrame(h.pan);h.pan=0;if(!dx&&!dy)return;
  const x=panX,y=panY,t0=performance.now(),step=()=>{if(howSt!==h)return;const f=exCalm()?1:exE((performance.now()-t0)/300);panX=x+dx*f;panY=y+dy*f;redraw();h.pan=f<1?requestAnimationFrame(step):0;};step();
}
function howAnswer(b){
  const pick=howSt&&howSt.pick;if(!pick||howSt.ask!=='moved')return;
  const {s,g}=pick,kind=howKind(g),name=howName(g);howSt.ask='done';
  if(b===kind)howSay('How did your tile get there?',`Yes, a ${name}.`,`Mathematicians call it a ${HOW_MATHS[kind]}.`);
  else if(howFits(s,g).has(b))howSay('How did your tile get there?',`A ${HOW_WORD[b]} fits the shape too, but not the letter. It was a ${name}.`);
  else{howSay('How did your tile get there?','Not that move. Watch it.');howSt.said=`It was a ${name}.`;}
  for(const x of $('howKinds').children){x.setAttribute('aria-pressed',x.dataset.how===b);x.classList.toggle('was',x.dataset.how===kind);}   // (was: the true move, marked as the right one)
  howGo();
}
// the space of the drawing that the bars and the card leave free, in the canvas's own pixels
function howFree(){
  const c=cv.getBoundingClientRect(),k=$('explainCard').getBoundingClientRect();let l=c.left+4,r=c.right-4,t=c.top+4,b=c.bottom-4;
  if(k.width>innerWidth*.7)b=Math.min(b,k.top-6);else r=Math.min(r,k.left-6);
  for(const id of ['topLeft','topRight','sculptBar','paintBar','viewPill','undoPill','phoneBar','strip','side']){
    const e=$(id);if(!e||!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')continue;const q=e.getBoundingClientRect();
    if(q.right<=l||q.left>=r||q.bottom<=t||q.top>=b)continue;
    if(q.height>q.width*1.5){if(q.left+q.width/2<innerWidth/2)l=Math.max(l,q.right+6);else r=Math.min(r,q.left-6);}
    else if(q.height<innerHeight/2&&id!=='side'){if(q.top+q.height/2<innerHeight/2)t=Math.max(t,q.bottom+6);else b=Math.min(b,q.top-6);}
  }
  return {l:l-c.left,r:r-c.left,t:t-c.top,b:b-c.top};
}
const howBox=(M,s,g)=>{let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;for(const lp of shapes()[s])for(const v of lp.pts){const [x,y]=P(M,...ap(g,v[0],v[1]));if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;}return {l,r,t,b};};
// the own tile in the middle of the free space, about three tiles across its shorter side
function howFrame(){
  const f=howFree(),was=howBox(screen(),0,I),side=Math.sqrt((was.r-was.l)*(was.b-was.t));   // (the outline itself: exact shapes have no cells to count)
  const px=Math.max(60,Math.min(220,Math.min(f.r-f.l,f.b-f.t)/3));
  setSlider('zoom',val('zoom')*px/side);
  const q=howBox(screen(),0,I);panX+=(f.l+f.r)/2-(q.l+q.r)/2;panY+=(f.t+f.b)/2-(q.t+q.b)/2;
  $('howBack').hidden=!(G.ops.some(exFlips)&&exCopies(screen(),cv.clientWidth,cv.clientHeight,0).some(o=>exFlips(o.g)));
  redraw();
}
// a copy near the middle for the button: whole and in the free space where possible, the kind of move shown least so far
function howAny(){
  howFresh();
  const M=screen(),f=howFree(),own=howBox(M,0,I),cx=(own.l+own.r)/2,cy=(own.t+own.b)/2,now=howSt.pick;
  let list=[];
  for(const {s,g} of howWall(M).copies){
    if(same(g,I)||now&&now.s===s&&same(now.g,g))continue;
    const q=howBox(M,s,g),inside=q.l>=f.l&&q.r<=f.r&&q.t>=f.t&&q.b<=f.b,d=Math.hypot((q.l+q.r)/2-cx,(q.t+q.b)/2-cy);
    list.push({s,g,inside,d,kind:howKind(g)});
  }
  if(list.some(o=>o.inside))list=list.filter(o=>o.inside);
  const n=k=>howSt.seen[k]||0;list.sort((a,b)=>n(a.kind)-n(b.kind)||a.d-b.d);
  const o=list[0];if(!o)return;
  howSt.seen[o.kind]=n(o.kind)+1;howSt.back=false;howPick(o.s,o.g);
}
// ----- presses on the drawing: a tap picks, a drag moves the view, two fingers zoom; nothing reaches a tool -----
function howGate(e){
  if(!howSt)return;const type=e.type,at=howSt.pointers;
  if(type==='contextmenu'||type==='dblclick'){if(e.target===cv){e.preventDefault();e.stopPropagation();}return;}
  if(type==='pointerdown'){
    if(e.target!==cv)return;e.preventDefault();e.stopPropagation();popsClose();
    if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
    try{cv.setPointerCapture(e.pointerId);}catch(err){}
    cancelAnimationFrame(howSt.pan);howSt.pan=0;
    const p=pos(e);at.set(e.pointerId,{p,from:p,tap:e.button===0&&!at.size});
    if(at.size===2){const [a,b]=[...at.values()];a.tap=b.tap=false;const m=[(a.p[0]+b.p[0])/2,(a.p[1]+b.p[1])/2];
      howSt.pinch={d:Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])||1,z:val('zoom'),x:panX,y:panY,g:toGrid(...m),m0:m};}
    return;
  }
  const one=at.get(e.pointerId);
  if(!one){if(e.target===cv&&type==='pointermove')e.stopPropagation();return;}
  e.stopPropagation();
  const p=pos(e);
  if(type==='pointermove'){
    const was=one.p;one.p=p;
    if(Math.hypot(p[0]-one.from[0],p[1]-one.from[1])>8)one.tap=false;
    const pin=howSt.pinch;
    if(pin&&at.size===2){const [a,b]=[...at.values()];panX=pin.x;panY=pin.y;zoomAt(pin.z*Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])/pin.d,pin.g,[(a.p[0]+b.p[0])/2,(a.p[1]+b.p[1])/2],pin);redraw();}
    else if(!pin&&!one.tap){const from=one.moved?was:one.from;one.moved=true;panX+=p[0]-from[0];panY+=p[1]-from[1];redraw();}
    return;
  }
  at.delete(e.pointerId);if(!at.size)howSt.pinch=null;
  if(type!=='pointerup'||!one.tap)return;
  const g=toGrid(...p),o=ownerAtIn(g[0],g[1]);
  if(o.s===AIR||G.strip&&!stripShown(o))return;
  howPick(o.s,o.t);
}
const HOW_EVENTS=['pointerdown','pointermove','pointerup','pointercancel','contextmenu','dblclick'];
function howResize(){if(!howSt||aperOn())return;howFrame();if(howSt.pick)howShow(howSt.pick.s,howSt.pick.g);}
// ----- on and off -----
function howStart(){
  if(howSt||aperOn())return;
  const was={z:val('zoom'),x:panX,y:panY,single,spiral:!!spiral.on,sym:S.sym,count:S.count,morph:$('morph').checked,labels:hideLabels,saved:localStorage.getItem('monotile'),cursor:cv.style.cursor};
  spiralSet(false);const flat={z:val('zoom'),x:panX,y:panY};
  if(single)setView(false);
  $('morph').checked=false;hideLabels=true;hover=null;cv.style.cursor='pointer';
  howSt={was,flat,sym:S.sym,count:S.count,sh:shapes(),own:0,pick:null,ask:'',back:false,said:'',t0:null,raf:0,pan:0,home:null,wall:null,seen:{},pointers:new Map(),pinch:null};
  for(const t of HOW_EVENTS)addEventListener(t,howGate,true);
  addEventListener('resize',howResize);
  document.body.classList.add('howOn');edgeSync();howIntro();howFrame();
}
function howStop(){
  const h=howSt;if(!h)return;howSt=null;document.body.classList.remove('howOn');cancelAnimationFrame(h.raf);cancelAnimationFrame(h.pan);edgeSync();
  for(const t of HOW_EVENTS)removeEventListener(t,howGate,true);
  removeEventListener('resize',howResize);
  const w=h.was,unchanged=!aperOn()&&S.sym===w.sym&&S.count===w.count;
  hideLabels=w.labels;$('morph').checked=w.morph;cv.style.cursor=w.cursor;$('howZoom').hidden=true;
  // (a view the person chose while it was on stays as they chose it)
  if(!spiralOn()&&!single){
    if(unchanged){setSlider('zoom',h.flat.z);panX=h.flat.x;panY=h.flat.y;}
    if(w.single)setView(true);
    else if(w.spiral&&!aperOn()){spiralSet(true);if(unchanged){setSlider('zoom',w.z);panX=w.x;panY=w.y;}}
  }
  // (an autosave that was waiting may have written the view as it was here: write it again as it is now)
  if(localStorage.getItem('monotile')!==w.saved)autosave();
  redraw();
}
// from the card's clock (42 exWatch)
function howWatch(){
  if(aperOn()){exShow(explainFor());return;}
  if(spiralOn()||single){explainClose(false);return;}
  if(S.sym!==howSt.sym||S.count!==howSt.count){howSt.sym=S.sym;howSt.count=S.count;howSt.seen={};howSt.sh=null;howFresh();howFrame();return;}
  if(howSt.sh!==shapes())redraw();
}
for(const b of $('howKinds').children)b.onclick=()=>howAnswer(b.dataset.how);
$('howAny').onclick=e=>{howAny();if(!e.detail&&howSt&&howSt.ask==='moved')$('howKinds').firstElementChild.focus({preventScroll:true});};
$('howAgain').onclick=()=>{if(howSt&&howSt.pick){$('howSmall').textContent=$('howSmall').textContent||howSt.said;howGo();}};
$('howBack').onclick=()=>{if(!howSt)return;howFresh();cancelAnimationFrame(howSt.raf);howSt.raf=0;howSt.pick=null;howSt.t0=null;howSt.ask='';howSt.back=true;howSay('Moved how?','Tap a copy with a backwards R.');redraw();};
$('howBtn').onclick=()=>{popsClose();explainOpen('how',$('exploreBtn'));};
