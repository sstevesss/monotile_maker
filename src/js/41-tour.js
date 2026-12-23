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
  const pad=phone()?24:36;
  x0=Math.max(4,c.left+x0-pad);y0=Math.max(4,c.top+y0-pad);x1=Math.min(innerWidth-4,c.left+x1+pad);y1=Math.min(innerHeight-4,c.top+y1+pad);
  return x1-x0>20&&y1-y0>20?{left:x0,top:y0,right:x1,bottom:y1}:null;
}
const tourBox=el=>{const r=el.getBoundingClientRect(),p=5;return {left:r.left-p,top:r.top-p,right:r.right+p,bottom:r.bottom+p};};
// what the copies do under the kind of repeat in use, in plain words (from its maps: a turn keeps the hand, a flip does not)
function tourMoves(){
  const same=o=>o[0]===1&&!o[1]&&!o[2]&&o[3]===1,det=o=>o[0]*o[3]-o[1]*o[2];
  const turns=G.ops.some(o=>det(o)>0&&!same(o)),flips=G.ops.some(o=>det(o)<0);
  return turns&&flips?'see how the copies turn and flip this time.':turns?'see how the copies turn this time.':
    flips?'see how some copies are flipped over this time.':'this time the copies only slide.';
}
// ----- what each moment shows: {n, text, el (a lit control) or tile (the middle tile), next, end}
function tourView(){
  const t=tour,f=t.phase,ph=phone();
  if(t.step===1)return f==='done'?{n:1,text:'Every copy moved too.'}:{n:1,text:'Drag an edge of this tile.',tile:true};
  if(t.step===2){
    if(f==='button')return {n:2,text:'Now change how the copies repeat. Press Repeat.',el:$(ph?'dockRepeat':'repeatBtn')};
    if(f==='list')return {n:2,text:'Pick any one you like.',el:$('repPop')};
    if(f==='fixed')return {n:2,text:'This one has a fixed shape. You can paint it later.'};
    if(f==='never')return {n:2,text:'This one never comes round again. Next takes you back to repeating tiles.'};
    if(f==='push')return {n:2,text:'A new kind starts with a fresh tile. Push an edge again: '+tourMoves(),tile:true};
    return {n:2,text:'There: every copy follows.'};
  }
  if(t.step===3){
    if(f==='button')return {n:3,text:ph?'Now bend the whole pattern. Open the menu.':'Now bend the whole pattern. Press Curved.',el:$(ph?'moreBtn':'spiralBtn')};
    if(f==='item')return {n:3,text:'Press Curved view.',el:document.querySelector('#more [data-cmd=spiral]')};
    return {n:3,text:G.strip?'Your strip as a ring. Try Tiles round and Tops on this bar.':'Your pattern in a spiral. Try the other shapes on this bar.'};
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
  if(r)Object.assign(dim.style,{left:r.left+'px',top:r.top+'px',width:r.right-r.left+'px',height:r.bottom-r.top+'px'});
  // the card stays where it is while the dim is lifted for a drag
  if(!r&&tour.lifted)return;
  const key=[v.text,innerWidth,innerHeight,r&&[r.left,r.top,r.right,r.bottom].map(Math.round)].join();
  if(key===tour.placed)return;tour.placed=key;
  const vw=innerWidth,vh=innerHeight,m=8,gap=14;
  // things the card had better not cover: what is lit, then Undo and the Curved bar
  const also=[['undoPill',4],['spBar',4],['topLeft',1],['strip',.05],['phoneBar',.05]].map(([id,k])=>{const e=tourSeen($(id));return e&&[e.getBoundingClientRect(),k];}).filter(Boolean);
  // how far apart two boxes are
  const apart=(a,b)=>Math.hypot(Math.max(0,b.left-a.right,a.left-b.right),Math.max(0,b.top-a.bottom,a.top-b.bottom));
  const over=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
  let best=null;
  for(const wide of [310,270,230]){
    card.style.width=Math.min(wide,vw-2*m)+'px';
    const w=card.offsetWidth,h=card.offsetHeight,h0=r||{left:vw/2,right:vw/2,top:64,bottom:64},cx=(h0.left+h0.right)/2-w/2,cy=(h0.top+h0.bottom)/2-h/2;
    const spots=r?[[h0.right+gap,cy],[h0.left-gap-w,cy],[cx,h0.bottom+gap],[cx,h0.top-gap-h],[h0.right+gap,h0.top],[h0.left-gap-w,h0.top],[m,vh-h-m],[vw-w-m,vh-h-m],[m,m],[vw-w-m,m]]:[[vw/2-w/2,64]];
    spots.forEach(([x,y],i)=>{
      const X=Math.max(m,Math.min(vw-w-m,x)),Y=Math.max(m,Math.min(vh-h-m,y)),b={left:X,top:Y,right:X+w,bottom:Y+h};
      const cost=(r?over(b,r)*1000+apart(b,r)*5:0)+also.reduce((s,[a,k])=>s+over(b,a)*k,0)+Math.hypot(X-x,Y-y)*3+i*20+(310-wide)*2+h;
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
  tourPlace();
}
const tourPhase=p=>{tour.phase=p;tour.at=performance.now();tour.lifted=p==='done';   // (the praise stays where the card was, on an undimmed page)
  tour.snap=copy(S);tourShow();};
function tourGo(n){
  if(!tour)return;
  if(n>4){tourEnd();return;}
  tour.step=n;barePage(false);popsClose();if(phone()&&!folded())fold(true);
  if(n===3&&aperOn()){tourGo(4);return;}
  if(n===2)tour.kind=repNow();
  if(n===3&&!phone()&&!tourSeen($('spiralBtn'))){tourGo(4);return;}
  tourPhase(n===2?'button':n===3?(spiralOn()?'on':'button'):'do');
  $('tourCard').focus({preventScroll:true});
}
// what has really happened since the last look
function tourTick(){
  const t=tour;if(!t)return;
  try{
    const f=t.phase,moved=()=>!drag&&changed(t.snap);
    if(t.step===1){
      if(f!=='done'&&moved())tourPhase('done');
      else if(f==='done'&&performance.now()-t.at>TOUR_STAY){tourGo(2);return;}
    }else if(t.step===2){
      const kind=repNow(),open=!$('repPop').hidden;
      if(kind!==t.kind&&!drag){t.kind=kind;popsClose();tourPhase(aperOn()?'never':isLocked()?'fixed':'push');}
      else if(f==='button'&&open)tourPhase('list');
      else if(f==='list'&&!open)tourPhase('button');
      else if(f==='push'&&moved())tourPhase('done');
      else if(f==='done'&&performance.now()-t.at>TOUR_STAY){tourGo(3);return;}
    }else if(t.step===3){
      const want=spiralOn()?'on':phone()&&!folded()&&shown==='More'?'item':'button';
      if(want!==f){if(want==='on'&&phone()&&!folded())fold(true);tourPhase(want);
        if(want==='item'){document.querySelector('#more [data-cmd=spiral]').scrollIntoView({block:'nearest'});}}
    }
    tourShow();
  }catch(err){console.warn('tour',err);tourEnd();}
}
// ----- their own design, put aside and brought back
const tourOwn=()=>aperOn()||S.count!==1||S.sym!=='p1'||edited()||S.art.length>0||S.paint.some(Boolean)||past.length>0||spiralOn();
const TOUR_SPIRAL=['kind','m','n','wm','wn','dsz','dst','o','rt','sIn','rimT','chosen','dev','metaSym'];
function tourKeep(){
  galleryFlush();
  // written now, so a reload in the middle of the tour finds it
  clearTimeout(saveTimer);try{keepLocal('monotile',JSON.stringify(project('light')),'tiles'+S.count);picKeep('monotile',picIdsOf(S.art));}catch(e){}
  return {aper:aperOn(),akind:$('akind').value,S:copy(S),meta:tileMeta,past,future,slots:{...slots},cameFrom,pristine,
    theme:$('theme').value,mix:THEMES[MY_MIX],night:$('night').checked,straight:$('straight').checked,
    view:['angle','stretch','rot','zoom'].map(id=>[id,val(id)]),pan:[panX,panY],single,tool,
    spiralOn:spiral.on,spiral:Object.fromEntries(TOUR_SPIRAL.map(k=>[k,spiral[k]])),spStore:localStorage.getItem(SP_STORE),
    gal:[galleryCur,galleryBase,galleryWritten,galleryLost].map(o=>({...o}))};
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
  [galleryCur,galleryBase,galleryWritten,galleryLost].forEach((o,i)=>{for(const n in o)delete o[n];Object.assign(o,k.gal[i]);});galleryKeep();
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
      load(S);setSlider('angle',90);setSlider('stretch',1);setSlider('rot',0);setSlider('zoom',32);panX=panY=0;showMode();
    }
    if(single)setView(false);
    setTool('push');if(own){refresh();showRedo(false);}
    $('tourCard').hidden=false;tourGate=tourPress;
    tour.timer=setInterval(tourTick,TOUR_TICK);
    tourGo(1);
  }catch(err){console.warn('tour',err);tourEnd();}
}
// quiet: something else is taking the screen (New, a file, saving): no message of the tour's own
function tourEnd(quiet){
  const t=tour;if(!t)return;
  clearInterval(t.timer);tour=null;tourGate=null;
  const had=document.activeElement&&document.activeElement.closest('#tourCard');
  $('tourCard').hidden=$('tourDim').hidden=true;if(had)document.activeElement.blur();
  if(t.own)try{tourBack(t.own);if(!quiet)say('Your own design is back, just as you left it.');}
  finally{tourHolds=false;}
}
// something that acts on the design on screen is starting: give them theirs back first
function tourAway(){if(tour)tourEnd(true);}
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
    t.eat=false;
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
    }else if(drag&&!t.lifted){t.lifted=true;tourPlace();}
  }else if(e.type==='pointerup'||e.type==='pointercancel'){
    if(t.held.delete(id))tourStop(e);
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
for(const type of ['resize','scroll','wheel'])addEventListener(type,()=>{if(tour)requestAnimationFrame(tourPlace);},{passive:true,capture:true});
