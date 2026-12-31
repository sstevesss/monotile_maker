// ---------- phase 24: the first-time tour (reviews/24-tour-plan.md) ----------
// Four steps, each done by the person on the real control: push an edge, switch the repeat, try Curved, find the rest. It
// starts from the welcome note (29b) or from "Show me round" (menu, Find anything), never by itself a second time. The page
// is dimmed with one clear hole (#tourDim: a huge box-shadow round it, which takes no presses); presses outside the hole are
// stopped by the gate in 00-basics, which runs before every other listener. It listens to what really happened (the tile, the
// kind of repeat, spiral.on), not to clicks, so keys and Find anything count too. A look every TOUR_TICK ms does that and
// moves the hole; nothing runs when no tour does.
// Run again with a design on screen, it works on a fresh One tile and puts theirs back at the end (tourKeep, tourBack):
// while tourHolds, nothing is autosaved or kept in My designs (16, 19, 30), so a reload mid-tour brings theirs back too.
// var: earlier files ask tour and tourHolds while the page starts and afterwards
var tour=null,tourHolds=false;
let TOUR_TICK=150,TOUR_STAY=1600;
const tourCanvas=e=>e.target===cv||e.target===$('ac');
// something on screen with a size
const tourSeen=el=>{if(!el)return null;const r=el.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(el).visibility!=='hidden'?el:null;};
// the box of the middle tile (both, with two), with room to take hold of its edges
function tourTileRect(){
  const M=screen(),c=cv.getBoundingClientRect();let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const loops of shapes())for(const l of loops)for(const p of l.pts){const [x,y]=P(M,p[0],p[1]);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const pad=phone()?24:36,fr=tourFree2({left:c.left+x0,right:c.left+x1});   // (only what the bars leave free is lit)
  x0=Math.max(4,c.left+x0-pad);y0=Math.max(fr.top,c.top+y0-pad);x1=Math.min(innerWidth-4,c.left+x1+pad);y1=Math.min(fr.bot,c.top+y1+pad);
  return x1-x0>20&&y1-y0>20?{left:x0,top:y0,right:x1,bottom:y1}:null;
}
// only a changed shape counts (a paint stroke is not a push)
const tourReshaped=a=>(a.curve||null)!==(S.curve||null)||a.s.some((v,k)=>v!==S.s[k]||!same(a.h[k],S.h[k]));
// an outline as its straight sides (points within 0.8 of the line between two kept corners are dropped)
function tourSides(pts){
  const keep=(a,b)=>{let far=0,at=-1;const A=pts[a%pts.length],B=pts[b%pts.length],l=Math.hypot(B[0]-A[0],B[1]-A[1])||1;
    for(let i=a+1;i<b;i++){const p=pts[i%pts.length],d=Math.abs((B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]))/l;if(d>far){far=d;at=i;}}
    return far>0.8?[...keep(a,at),...keep(at,b)]:[a];};
  // (begun at the two points furthest from each other, which are corners)
  const far=i=>pts.reduce((m,p,j)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])>Math.hypot(pts[m][0]-pts[i][0],pts[m][1]-pts[i][1])?j:m,i);
  const a=far(0),b=far(a),lo=Math.min(a,b),hi=Math.max(a,b),c=[...keep(lo,hi),...keep(hi,lo+pts.length)];
  return c.map((i,n)=>[pts[i%pts.length],pts[c[(n+1)%c.length]%pts.length]]).filter(([p,q])=>Math.hypot(q[0]-p[0],q[1]-p[1])>2);
}
// Which sides of the middle tile can be pushed: each is tried, out and in, with the real push, and the tile put back.
// Mirror edges stay straight, so nothing changes there. The same for every kind of repeat: nothing is listed by hand.
function tourEdges(){
  const M=screen(),R=pushRadius(M),keep=copy(S),out=[];
  shapes().flatMap(loops=>loops.flatMap(l=>tourSides(l.raw))).forEach(([a,b])=>{
    const A=P(M,...a),B=P(M,...b),len=Math.hypot(B[0]-A[0],B[1]-A[1]),n=[(A[1]-B[1])/len,(B[0]-A[0])/len],d=Math.max(30,len/4);
    let moves=false,m=null;
    // (the middle of a side can be a turning point, where a push cancels itself: a second place along it is tried too)
    for(const [u,k] of [[.5,1],[.5,-1],[.3,1],[.3,-1]]){
      m=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];const p=P(M,...m);
      if(G.strip)stripRoom();
      const start=copy(S);push(m,toGrid(p[0]+n[0]*d*k,p[1]+n[1]*d*k),start,R,M);
      if(tourReshaped(start)&&(!$('one').checked||tidy()))moves=tourReshaped(start);
      load(keep);cache=null;if(moves)break;
    }
    out.push({a,b,moves,m});
  });
  return out;
}
// the sides that move, named as they look on screen, and the one to put the ring on
function tourName(edges){
  const M=screen(),mid=P(M,...edges.reduce((s,e)=>[s[0]+(e.a[0]+e.b[0])/2/edges.length,s[1]+(e.a[1]+e.b[1])/2/edges.length],[0,0]));
  const list=edges.filter(e=>e.moves).map(e=>{const A=P(M,...e.a),B=P(M,...e.b),x=(A[0]+B[0])/2,y=(A[1]+B[1])/2,
    g=Math.abs(Math.atan2(B[1]-A[1],B[0]-A[0]))*180/Math.PI,way=g<12||g>168?'flat':g>78&&g<102?'up':'slant';
    return {e,way,side:way==='flat'?(y<mid[1]?'top':'bottom'):x<mid[0]?'left':'right',len:Math.hypot(B[0]-A[0],B[1]-A[1]),score:(x-mid[0])+(y-mid[1])/2};});
  if(!list.length)return null;
  const ways=new Set(list.map(l=>l.way)),sides=[...new Set(list.map(l=>l.side))];
  const words=ways.size>1?'the edge with the ring':ways.has('slant')?'one of the slanted edges':
    sides.length>1?(ways.has('flat')?'the top or bottom edge':'the left or right edge'):'the '+sides[0]+' edge';
  const longest=Math.max(...list.map(l=>l.len)),best=list.filter(l=>l.len>longest*0.6).sort((p,q)=>q.score-p.score)[0];
  return {words,at:best.e.m};
}
// was the press nearest to a side that cannot move?
function tourOnMirror(at){
  const M=screen(),c=cv.getBoundingClientRect();let best=null,bd=40;
  for(const e of tour.edges||[]){const A=P(M,...e.a),B=P(M,...e.b),x=at[0]-c.left,y=at[1]-c.top,dx=B[0]-A[0],dy=B[1]-A[1],
    u=Math.max(0,Math.min(1,((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-A[0]-u*dx,y-A[1]-u*dy);if(d<bd){bd=d;best=e;}}
  return !!best&&!best.moves;
}
// ----- short screens: bars lie over the middle tile, so the view is moved (and put back when the tile is done with)
// the space free of bars above and below the middle of the window
function tourFree2(box){
  let top=4,bot=innerHeight-4;
  for(const id of ['topLeft','topRight','sculptBar','paintBar','viewPill','undoPill','spBar','phoneBar','strip']){
    const e=tourSeen($(id));if(!e)continue;const r=e.getBoundingClientRect();
    if(r.right<=box.left||r.left>=box.right||r.height>innerHeight/2)continue;
    if(r.top+r.height/2<innerHeight/2)top=Math.max(top,r.bottom+4);else bot=Math.min(bot,r.top-4);
  }
  return {top,bot};
}
function tourTileBox(){
  const M=screen(),c=cv.getBoundingClientRect();let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const loops of shapes())for(const l of loops)for(const p of l.pts){const [x,y]=P(M,p[0],p[1]);if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  return {left:c.left+x0,top:c.top+y0,right:c.left+x1,bottom:c.top+y1};
}
function tourFit(){
  if(!tour||spiralOn()||tour.view)return;
  let b=tourTileBox();const fr=tourFree2(b),air=14,h=b.bottom-b.top,room=fr.bot-fr.top-2*air;
  if(b.top>=fr.top+air&&b.bottom<=fr.bot-air)return;
  const was={z:val('zoom'),x:panX,y:panY};
  if(h>room&&room>40){setSlider('zoom',val('zoom')*room/h);redraw();draw();b=tourTileBox();}
  panY+=(fr.top+fr.bot)/2-(b.top+b.bottom)/2;redraw();
  tour.view={was,now:{z:val('zoom'),x:panX,y:panY}};
}
function tourUnfit(){
  const v=tour&&tour.view;if(!v)return;tour.view=null;
  if(val('zoom')===v.now.z&&panX===v.now.x&&panY===v.now.y){setSlider('zoom',v.was.z);panX=v.was.x;panY=v.was.y;redraw();}
}
const tourBox=el=>{const r=el.getBoundingClientRect(),p=5;return {left:r.left-p,top:r.top-p,right:r.right+p,bottom:r.bottom+p};};
// what the copies do under the kind of repeat in use, in plain words (from its maps: a turn keeps the hand, a flip does not)
function tourMoves(){
  const same=o=>o[0]===1&&!o[1]&&!o[2]&&o[3]===1,det=o=>o[0]*o[3]-o[1]*o[2];
  const turns=G.ops.some(o=>det(o)>0&&!same(o)),flips=G.ops.some(o=>det(o)<0);
  return turns&&flips?'see how the copies turn and flip this time.':turns?'see how the copies turn this time.':
    flips?'see how some copies are flipped over this time.':'this time the copies only slide.';
}
// ----- what each moment shows: {n, text, el (a lit control) or tile (the middle tile), ring (a side to push), end}
const TOUR_SHAPE={one:'as a spiral',two:'round two centres',rings:'in rings',ball:'on a ball',disc:'in a disc',solid:'on a solid'};
const TOUR_MIRROR='This edge is a mirror, so it stays straight. Try another one.';
function tourView(){
  const t=tour,f=t.phase,ph=phone();
  if(t.step===1){
    if(f==='done')return {n:1,text:'Every copy moved too.'};
    return {n:1,text:(t.own?'Your design is put aside and comes back at the end. What you make here is not kept. ':'')+'Drag an edge of this tile.',tile:true};
  }
  if(t.step===2){
    if(f==='button')return {n:2,text:'Now change how the copies repeat. '+(ph?'Press Repeat.':'Press the lit button.'),el:$(ph?'dockRepeat':'repeatBtn')};
    if(f==='list')return {n:2,text:t.same?'That is the one you have. Pick a different one.':'Pick any one you like.',el:$('repPop')};
    if(f==='fixed')return {n:2,text:'This one has a fixed shape. You can paint it later.'};
    if(f==='never')return {n:2,text:'This one never comes round again. Next takes you back to repeating tiles.'};
    if(f==='push'){
      const name=t.name;
      return {n:2,tile:true,ring:name&&name.at,text:t.mirror?TOUR_MIRROR:name?'A new kind starts with a fresh tile. Push '+name.words+': '+tourMoves()+' Mirror edges stay straight.':
        'A new kind starts with a fresh tile. Push an edge again: '+tourMoves()};
    }
    return {n:2,text:'There: every copy follows.'};
  }
  if(t.step===3){
    const direct=!ph&&tourSeen($('spiralBtn'));
    if(f==='button')return {n:3,text:'Now bend the whole pattern. '+(ph?'Open the menu.':direct?'Press Curved.':'Press View.'),el:$(ph?'moreBtn':direct?'spiralBtn':'viewBtn')};
    if(f==='item')return {n:3,text:ph?'Press Curved view.':'Tick Curved view.',el:ph?document.querySelector('#more [data-cmd=spiral]'):$('viewSpiral').closest('label')};
    return {n:3,round:true,text:G.strip?'Your strip as a ring. Try Tiles round and Tops on the bar below.':'Your pattern '+TOUR_SHAPE[spiral.kind]+'. Try the other shapes on the bar below.'};
  }
  return {n:4,text:ph?'Everything else is in this menu: new designs, your own designs and Find anything.':'Everything else is here: type a word, like brush or mirror.',
    el:$(ph?'moreBtn':'findBtn'),end:true};
}
// ----- the hole and the card
function tourPlace(){
  if(!tour)return;
  const v=tourView(),dim=$('tourDim'),card=$('tourCard');
  let r=null;
  if(!tour.lifted&&!spiralOn()){if(v.tile)r=tourTileRect();else if(v.el&&tourSeen(v.el))r=tourBox(v.el);}
  if(!r&&!tour.lifted&&v.el&&spiralOn()&&tourSeen(v.el))r=tourBox(v.el);   // (the last step, with the pattern left curved)
  tour.rect=r;tour.el=v.el||null;
  dim.hidden=!r;
  const dot=$('tourDot');dot.hidden=!(r&&v.ring);
  if(!dot.hidden){const M=screen(),c=cv.getBoundingClientRect(),p=P(M,...v.ring);dot.style.left=c.left+p[0]+'px';dot.style.top=c.top+p[1]+'px';}
  if(r)Object.assign(dim.style,{left:r.left+'px',top:r.top+'px',width:r.right-r.left+'px',height:r.bottom-r.top+'px'});
  // the card stays where it is while the dim is lifted for a drag
  if(!r&&tour.lifted)return;
  const key=[v.text,innerWidth,innerHeight,$('tourNext').hidden,r&&[r.left,r.top,r.right,r.bottom].map(Math.round)].join();
  if(key===tour.placed)return;tour.placed=key;
  const vw=innerWidth,vh=innerHeight,m=8,gap=14;
  // things the card had better not cover: what is lit, then Undo and the Curved bar
  const also=[['undoPill',4],['spBar',4],['topLeft',1],['strip',.05],['phoneBar',.05]].map(([id,k])=>{const e=tourSeen($(id));return e&&[e.getBoundingClientRect(),k];}).filter(Boolean);
  // how far apart two boxes are
  const apart=(a,b)=>Math.hypot(Math.max(0,b.left-a.right,a.left-b.right),Math.max(0,b.top-a.bottom,a.top-b.bottom));
  const over=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
  // the pattern's middle, in the Curved view, stays in sight
  if(v.round){const c=cv.getBoundingClientRect(),x=c.left+c.width/2+panX,y=(spFree()||{cy:c.height/2}).cy+c.top+panY;also.push([{left:x-70,top:y-70,right:x+70,bottom:y+70},20]);}
  // on the tile steps: clear of the tile by a brush and a bit, and off the copies beside its sides where there is room
  let zone=r&&{left:r.left-gap,top:r.top-gap,right:r.right+gap,bottom:r.bottom+gap},near=[];
  if(r&&v.tile){
    const b=tourTileBox(),far=pushRadius(screen())+14,w=b.right-b.left,h=b.bottom-b.top;
    zone={left:b.left-far,top:b.top-far,right:b.right+far,bottom:b.bottom+far};
    near=[{left:b.left-w,top:b.top,right:b.right+w,bottom:b.bottom},{left:b.left,top:b.top-h,right:b.right,bottom:b.bottom+h}];
  }
  let best=null;
  for(const wide of [310,270,230]){
    card.style.width=Math.min(wide,vw-2*m)+'px';
    const w=card.offsetWidth,h=card.offsetHeight,h0=r||{left:vw/2,right:vw/2,top:64,bottom:64},cx=(h0.left+h0.right)/2-w/2,cy=(h0.top+h0.bottom)/2-h/2;
    const z=zone||h0,spots=r?[[z.right,cy],[z.left-w,cy],[cx,z.bottom],[cx,z.top-h],[z.right,z.bottom],[z.left-w,z.bottom],[z.right,z.top-h],[z.left-w,z.top-h],[h0.right+gap,cy],[h0.left-gap-w,cy],[cx,h0.bottom+gap],[cx,h0.top-gap-h],[h0.right+gap,h0.top],[h0.left-gap-w,h0.top],[m,vh-h-m],[vw-w-m,vh-h-m],[m,m],[vw-w-m,m]]:[[vw/2-w/2,64]];
    spots.forEach(([x,y],i)=>{
      const X=Math.max(m,Math.min(vw-w-m,x)),Y=Math.max(m,Math.min(vh-h-m,y)),b={left:X,top:Y,right:X+w,bottom:Y+h};
      const cost=(r?over(b,r)*1000+over(b,zone)*60+near.reduce((s,a)=>s+over(b,a)*.3,0)+apart(b,r)*5:0)+also.reduce((s,[a,k])=>s+over(b,a)*k,0)+Math.hypot(X-x,Y-y)*3+i*20+(310-wide)*2+h;
      if(!best||cost<best.cost)best={cost,X,Y,wide};
    });
  }
  card.style.width=Math.min(best.wide,vw-2*m)+'px';card.style.left=best.X+'px';card.style.top=best.Y+'px';
}
// words and buttons for this moment; the words are read out (aria-live) only when they change
function tourShow(){
  const v=tourView();
  if($('tourText').textContent!==v.text){$('tourText').textContent=v.text;$('tourCount').textContent=v.n+' of 4';}
  $('tourNext').hidden=!!v.end;$('tourStarters').hidden=$('tourDone').hidden=!v.end;
  const done=tour.own?'Back to my design':'Start making';if($('tourDone').textContent!==done)$('tourDone').textContent=done;
  tourPlace();
}
const tourPhase=p=>{tour.phase=p;tour.at=performance.now();tour.lifted=p==='done';   // (the praise stays where the card was, on an undimmed page)
  tour.snap=copy(S);tour.same=tour.mirror=false;tourUncover();
  if(p==='do'||p==='push')tourFit();
  if(p==='list')tourList();
  tourShow();};
// a low window: bring the choices into the list's sight
function tourList(){
  const pop=$('repPop'),card=$('repList').querySelector('[data-rep]:not([hidden])');if(!card)return;
  const c=card.getBoundingClientRect(),p=pop.getBoundingClientRect(),foot=pop.querySelector('footer').offsetHeight;
  if(c.bottom>p.bottom-foot)pop.scrollTop+=c.top-p.top-48;
}
const tourUncover=()=>$('tourCard').classList.remove('under');
function tourGo(n){
  if(!tour)return;
  if(n>4){tourEnd();return;}
  tour.step=n;barePage(false);popsClose();if(phone()&&!folded())fold(true);
  if(n===3&&aperOn()){tourGo(4);return;}
  if(n===2)tour.kind=tour.kind0=repNow();
  if(n===3){tourUnfit();tour.edges=tour.name=null;}
  // (Curved is a button, or, in a small window, a tick under View; the phones have it in the menu)
  if(n===3&&!phone()&&!tourSeen($('spiralBtn'))&&!tourSeen($('viewBtn'))){tourGo(4);return;}
  tourPhase(n===2?'button':n===3?(spiralOn()?'on':'button'):'do');
  $('tourCard').focus({preventScroll:true});
}
// what has really happened since the last look
function tourTick(){
  const t=tour;if(!t)return;
  try{
    const f=t.phase,moved=()=>!drag&&tourReshaped(t.snap);
    // a press that ended with the tile as it was: the dim comes back, and a mirror edge says why
    if(!drag&&t.lifted&&f!=='done'&&!tourReshaped(t.snap)){
      t.lifted=false;t.mirror=!!t.press&&t.far>8&&tourOnMirror(t.press);tourUncover();
    }
    if(t.step===1){
      if(f!=='done'&&moved())tourPhase('done');
      else if(f==='done'&&performance.now()-t.at>TOUR_STAY){tourGo(2);return;}
    }else if(t.step===2){
      const kind=repNow(),open=!$('repPop').hidden;
      // (a tab of the list can change the kind by itself: the list is left alone until a card is picked or it is closed)
      if(kind!==t.kind&&!drag&&(!open||t.picked)){
        t.kind=kind;t.picked=false;popsClose();t.edges=t.name=null;
        if(kind===t.kind0)tourPhase('button');   // (Undo took the pick back)
        else{
          const next=aperOn()?'never':isLocked()?'fixed':'push';
          if(next==='push'){tourUnfit();tourFit();t.edges=tourEdges();t.name=t.edges.every(e=>e.moves)?null:tourName(t.edges);}
          tourPhase(next);
        }
      }
      else if(f==='button'&&open)tourPhase('list');
      else if(f==='list'&&!open)tourPhase('button');
      else if(f==='push'&&moved())tourPhase('done');
      else if(f==='done'&&performance.now()-t.at>TOUR_STAY){tourGo(3);return;}
    }else if(t.step===3){
      const want=spiralOn()?'on':(phone()?!folded()&&shown==='More':!$('viewPop').hidden)?'item':'button';
      if(want!==f){
        if(want==='on'){popsClose();if(phone()&&!folded())fold(true);}
        tourPhase(want);
        if(want==='item'&&phone())document.querySelector('#more [data-cmd=spiral]').scrollIntoView({block:'nearest'});
      }
    }
    tourShow();
  }catch(err){console.warn('tour',err);tourEnd();}
}
// ----- their own design, put aside and brought back
const tourOwn=()=>aperOn()||S.count!==1||S.sym!=='p1'||edited()||S.art.length>0||S.paint.some(Boolean)||past.length>0||spiralOn();
const TOUR_SPIRAL=['kind','m','n','wm','wn','dsz','dst','o','rt','sIn','rimT','chosen','dev','metaSym','so','st2'];
function tourKeep(){
  galleryFlush();
  // written now, so a reload in the middle of the tour finds it
  clearTimeout(saveTimer);try{keepLocal('monotile',JSON.stringify(project('light')),'tiles'+S.count);picKeep('monotile',picIdsOf(S.art));}catch(e){}
  galleryStore();
  return {aper:aperOn(),akind:$('akind').value,S:copy(S),meta:tileMeta,past,future,slots:{...slots},cameFrom,pristine,
    theme:$('theme').value,mix:THEMES[MY_MIX],night:$('night').checked,straight:$('straight').checked,
    view:['angle','stretch','rot','zoom','smooth'].map(id=>[id,val(id)]),pan:[panX,panY],single,tool,
    spiralOn:spiral.on,spiral:Object.fromEntries(TOUR_SPIRAL.map(k=>[k,spiral[k]])),spStore:localStorage.getItem(SP_STORE),
    gal:[galleryCur,galleryBase,galleryWritten,galleryLost,galleryDoc,galleryShut].map(o=>({...o}))};
}
function tourBack(k){
  popsClose();spiralSet(false);
  if(aperOn()&&(!k.aper||$('akind').value!==k.akind)){
    if($('akind').value!==k.akind){$('akind').value=k.akind;$('akind').onchange();syncAkind();}
    aper.leave();
  }
  past=k.past;future=k.future;load(k.S);pristine=k.pristine;tileMeta=k.meta;cameFrom=k.cameFrom;
  for(const s in slots)delete slots[s];Object.assign(slots,k.slots);
  if(k.mix)keepMix(k.mix);useTheme($('theme').value=k.theme);$('night').checked=k.night;$('straight').checked=k.straight;
  for(const [id,v] of k.view)setSlider(id,v);
  if(G.strip)stripSync(true);else if(stripOn)stripDrop();
  Object.assign(spiral,k.spiral,{fixKey:null});
  [galleryCur,galleryBase,galleryWritten,galleryLost,galleryDoc,galleryShut].forEach((o,i)=>{for(const n in o)delete o[n];Object.assign(o,k.gal[i]);});galleryKeep();
  setTool(k.tool);single=k.single;viewSync();cache=null;showMode();
  if(k.spiralOn)spiralSet(true);
  for(const [id,v] of k.view)setSlider(id,v);[panX,panY]=k.pan;
  if(k.aper){
    if(!aperOn())$('amode').click();
    if($('akind').value!==k.akind){$('akind').value=k.akind;$('akind').onchange();syncAkind();}
  }else{refresh();showRedo(future.length>0);}
  try{if(k.spStore===null)localStorage.removeItem(SP_STORE);else localStorage.setItem(SP_STORE,k.spStore);}catch(e){}
}
// ----- starting and leaving
function tourStart(again){
  if(tour)return;
  hideHello();if(asking)answer(false);
  // (44: the tour's words fit the plain squares, not the first screen's creature or a surprise; Undo brings a surprise back)
  if(!firstDrop()&&surpriseSig&&!aperOn()&&gallerySig()===surpriseSig)plainStep();
  if(showSt)showStop();   // (43: its view is put back before the tour keeps the design and view)
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  stopReplay();textDone(true);curveSettle();barePage(false);popsClose();say('');$('breed').hidden=true;
  const own=again&&tourOwn();
  tour={step:0,phase:'',held:new Map(),own:null};
  try{
    if(own){tour.own=tourKeep();tourHolds=true;}
    if(aperOn()){const was=localStorage.getItem('monotile-aper-on');aper.leave();if(was)localStorage.setItem('monotile-aper-on',was);}
    spiralSet(false);$('morph').checked=false;if(phone()&&!folded())fold(true);
    if(own){
      fresh(32,'p1',1);tileMeta={};spRingFresh();past=[];future=[];cache=null;
      load(S);setSlider('smooth',smoothNew());setSlider('angle',90);setSlider('stretch',1);setSlider('rot',0);setSlider('zoom',32);panX=panY=0;showMode();
    }
    if(single)setView(false);
    setTool('push');if(own){refresh();showRedo(false);}
    $('tourCard').hidden=false;tourGate=tourPress;
    tour.timer=setInterval(tourTick,TOUR_TICK);
    tourGo(1);mineSync();
  }catch(err){console.warn('tour',err);tourEnd();}
}
// quiet: something else is taking the screen (New, a file, saving): no message of the tour's own
function tourEnd(quiet){
  const t=tour;if(!t)return;
  clearInterval(t.timer);tourUncover();tourUnfit();tour=null;tourGate=null;
  ideaUsed=0;   // (the idea note's minute starts again)
  const had=document.activeElement&&document.activeElement.closest('#tourCard');
  $('tourCard').hidden=$('tourDim').hidden=$('tourDot').hidden=true;if(had)document.activeElement.blur();
  if(t.own)try{tourBack(t.own);if(!quiet)say('Your own design is back, just as you left it.');}
  finally{tourHolds=false;}
  mineSync();
}
// something that acts on the design on screen is starting: give them theirs back first
function tourAway(){if(tour)tourEnd(true);lastMade=null;mineSync();}   // (another design: Get mine back goes, 20b)
// ----- presses and keys, before anything else sees them (00-basics)
function tourNudge(){const c=$('tourCard');c.classList.remove('nudge');void c.offsetWidth;c.classList.add('nudge');}
const tourInside=e=>{const r=tour.rect;return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;};
const tourFree=e=>!e.target.closest||!!e.target.closest('#tourCard,#undoPill,#ask,#showAll,#status,#wheel,dialog')||!!(tour.el&&tour.el.contains(e.target));
const tourStop=e=>{e.stopImmediatePropagation();e.preventDefault();};
function tourKeys(e){
  if(e.key==='Escape'){
    if(document.querySelector('dialog[open]')||popNow()||asking||wheel)return;   // (Esc closes that first)
    tourStop(e);tourEnd();
  }else if(e.key==='Tab'&&!document.querySelector('dialog[open]')){
    // Tab goes round the card and what is lit
    const all=el=>el?[el,...el.querySelectorAll('button,input,select,a[href]')].filter(x=>x.matches('button,input,select,a[href]')&&!x.disabled&&x.offsetParent&&x.tabIndex>=0):[];
    const list=[...all($('tourCard')),...all(tour.el)];if(!list.length)return;
    const i=list.indexOf(document.activeElement);
    tourStop(e);list[i<0?(e.shiftKey?list.length-1:0):(i+(e.shiftKey?list.length-1:1))%list.length].focus();
  }
}
function tourPress(e){
  if(e.type==='keydown'){tourKeys(e);return;}
  if(!e.isTrusted)return;
  const t=tour,id=e.pointerId;
  if(e.type==='pointerdown'){
    t.eat=false;t.press=tourCanvas(e)?[e.clientX,e.clientY]:null;t.far=0;
    if(!t.rect)return;
    // two fingers: a pinch that began outside the hole still zooms
    const touch=e.pointerType==='touch'&&tourCanvas(e);
    if(!(touch&&t.held.size)){
      if(tourFree(e)||tourInside(e))return;
      if(touch&&heldDown.size)return;
      tourNudge();
    }
    t.eat=true;if(touch)t.held.set(id,[e.clientX,e.clientY]);tourStop(e);
  }else if(e.type==='pointermove'){
    if(t.held.has(id)){
      const was=[...t.held.values()];t.held.set(id,[e.clientX,e.clientY]);
      if(was.length===2){const [a,b]=[...t.held.values()],d0=Math.hypot(was[0][0]-was[1][0],was[0][1]-was[1][1]),d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0>10&&d>10){zoomBy(d/d0);tourPlace();}}
      tourStop(e);
    // the dim lifts from the drawing as soon as a drag starts, so every copy is seen following
    }else if(drag){
      if(t.press)t.far=Math.max(t.far,Math.hypot(e.clientX-t.press[0],e.clientY-t.press[1]));
      if(!t.lifted){t.lifted=true;tourPlace();}
      // a drag that comes under the card: the card fades until the release
      const c=$('tourCard').getBoundingClientRect(),m=30;
      if(e.clientX>c.left-m&&e.clientX<c.right+m&&e.clientY>c.top-m&&e.clientY<c.bottom+m)$('tourCard').classList.add('under');
    }
  }else if(e.type==='pointerup'||e.type==='pointercancel'){
    tourUncover();if(t.held.delete(id))tourStop(e);
  }else if(e.type==='click'&&t.step===2&&t.phase==='list'&&e.target.closest&&e.target.closest('#repList [data-rep]')){
    const key=e.target.closest('[data-rep]').dataset.rep;
    if(key===repNow()&&key===t.kind)t.same=true;else t.picked=true;
  }else if(t.rect&&(e.type==='contextmenu'?!tourFree(e)&&!tourInside(e):t.eat&&e.detail>0))tourStop(e);   // (click, dblclick: the end of a press that was stopped)
}
$('tourSkip').onclick=()=>tourEnd();
$('tourNext').onclick=()=>{
  if(!tour)return;
  if(tour.step===2&&tour.phase==='never')document.querySelector('[data-mode="1"]').click();
  tourGo(tour.step+1);
};
$('tourDone').onclick=()=>tourEnd();
$('tourStarters').onclick=()=>{tourEnd();if(aperOn())$('modes').querySelector('[data-mode="1"]').click();openNew();};
$('helloTour').onclick=()=>tourStart(false);
for(const type of ['scroll','wheel'])addEventListener(type,()=>{if(tour)requestAnimationFrame(tourPlace);},{passive:true,capture:true});
// a resized window or a turned phone: the view is fitted again for what is now free
addEventListener('resize',()=>{if(tour)requestAnimationFrame(()=>{if(!tour)return;tourUnfit();if(tour.phase==='do'||tour.phase==='push')tourFit();tourPlace();});});
