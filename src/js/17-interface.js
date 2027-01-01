// ---------- interface ----------
let peeking=true,tool='push',shown='Shape',drag=null,spaceHeld=false,guides=true,single=false,hover=null,lassoOn=false,lasso=null,ink='#000000',pinch=null,paintTool='pencil',beforePick='pencil',recent=[];
const pointers=new Map();
for(const el of document.querySelectorAll('[data-slider]')){
  const [id,label,min,max,step,value]=el.dataset.slider.split('|');
  el.classList.add('sl');el.innerHTML=`<span>${label}</span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label}"><input id="${id}N" type="number" min="${min}" max="${max}" step="${step}" value="${value}" aria-label="${label} value">`;
  const r=$(id),n=$(id+'N'),after=()=>{if(id==='smooth'||id==='stretch'||id==='angle')cache=null;redraw();};
  r.oninput=()=>{n.value=r.value;after();};
  n.oninput=()=>{const v=n.valueAsNumber;if(v>=+r.min&&v<=+r.max){r.value=v;after();}};
  n.onchange=()=>{if(!Number.isNaN(n.valueAsNumber))r.value=n.valueAsNumber;n.value=r.value;after();};
}
function setSlider(id,v){$(id).value=v;$(id+'N').value=$(id).value;if(id==='smooth'||id==='stretch'||id==='angle')cache=null;redraw();if(ringReady)ringSync();}
function syncAngle(){const locked=!isFree($('sym').value),fixed=!stretchy($('sym').value);$('angle').disabled=$('angleN').disabled=locked;
  $('stretch').disabled=$('stretchN').disabled=fixed;syncControls();}
// The one panel shows the settings of the tool in use, or Explore or Export when those are opened.
// Each page is a section with data-page; the aperiodic editor has its own two pages.
const PAGE_TITLES={Shape:'Sculpt',Pattern:'Pattern',More:'Menu',Draw:'Colours',View:'Move and view',Aperiodic:'Never-repeating tiles'};
function showPage(name){
  if(lassoOn){lassoOn=false;lasso=null;$('lasso').setAttribute('aria-pressed',false);}
  shown=name;syncPage();redraw();
}
// P13: the aperiodic editor's Doodle tool, with its paint panel showing
function aperDoodling(){return !!document.body.dataset.aper&&document.body.dataset.adraw==='doodle'&&shown!=='More';}
function syncPage(){
  const aper=!!document.body.dataset.aper,page=aper?(shown==='More'?shown:document.body.dataset.adraw==='doodle'?'Draw':'Aperiodic'):shown;
  document.querySelectorAll('#pages>.page').forEach(p=>{const off=p.dataset.page!==page;if(p.hidden!==off)p.hidden=off;});
  $('panelTitle').textContent=PAGE_TITLES[page];
  $('moreBtn').setAttribute('aria-pressed',shown==='More');$('patternBtn').setAttribute('aria-pressed',shown==='Pattern');
  $('strip').classList.toggle('away',AWAY.includes(shown));
  gallerySync();
  // (on computers the old side panel is never shown since R3 step 7: what it holds is in the bars and pop-ups, 28c and 28d)
  const away=AWAY.includes(shown);
  if(folded()&&away&&phone())fold(false);
  else if(peeking&&phone())sizeSheet();
  syncPaintDock();
}
const HINTS={push:'Drag any edge or area. Every copy moves to match, and the art moves with it.',
  add:'Start inside a tile and drag outwards: it spreads wherever the brush goes, taking the area from the tile next to it. The art stays put.',
  remove:'Start inside a tile and drag over it to carve: the area goes to the nearest tile next to it. The art stays put.',
  curve:'Drag a point or handle: the matching edge follows. Click the edge to add a point; double-click a point to remove it. With Straight lines on, straight sides stay straight; switch it off to bend one.'};
// pages that are not a tool's own settings
const AWAY=['Pattern','More'];
// Push, Grow and Carve are one tool, Sculpt: its button shows the icon of the one picked last
const SCULPT={push:'#i-push',add:'#i-grow',remove:'#i-carve',curve:'#i-curve'};
let sculptWith='push',autoTool=false;
let lockedFrom=null;   // the sculpt tool that was in hand when a tile that cannot be reshaped took it away (put back when the tile can be reshaped again)
function setTool(t){
  if(!autoTool)lockedFrom=null;
  tool=t;curveToolOn(t==='curve');if(SCULPT[t])sculptWith=t;
  document.body.dataset.inhand=t;document.querySelectorAll('[data-st]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.st===t));
  document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tool===t));
  $('sculptBtn').setAttribute('aria-pressed',!!SCULPT[t]);$('sculptBtn').querySelector('use').setAttribute('href',SCULPT[sculptWith]);
  if(HINTS[t])$('toolHint').textContent=HINTS[t];
  cv.style.cursor=t==='pan'?'grab':'crosshair';
  showPage(t==='paint'?'Draw':t==='pan'?'View':'Shape');
  if(SCULPT[t]&&isLocked())say(cantReshape());
}
// what people pick (buttons, keys, find): a sculpt tool on a tile that cannot be reshaped says why and leaves the tool in hand as it was
function pickTool(t){if(SCULPT[t]&&isLocked()){say(cantReshape());return;}setTool(t);}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>pickTool(b.dataset.tool));
$('sculptBtn').onclick=()=>pickTool(sculptWith);
// Explore is a pop-up (28d). Export opens the export window (32).
const toolPage=()=>tool==='paint'?'Draw':tool==='pan'?'View':'Shape';
$('exportBtn').onclick=()=>openExport();
// Pattern: how copies repeat, detail, colours. Pressing it again goes back to the tool (on a phone, puts the sheet away)
$('patternBtn').onclick=()=>{
  if(shown!=='Pattern')showPage('Pattern');else if(!phone())showPage(toolPage());else if(folded())fold(false);else{fold(true);showPage(toolPage());}};
// On a phone the panel is a sheet above the bottom toolbar: folded means put away, and its height
// (sheetH, in pixels) can be dragged by the handle. The floating buttons sit just above it.
const phone=()=>matchMedia('(max-width:700px)').matches;
const folded=()=>$('side').classList.contains('folded');
let sheetH=0;
// full height leaves room above the sheet for the top bar, a message and Undo/Fit
const sheetMost=()=>Math.max(200,innerHeight-260),sheetHalf=()=>Math.round(innerHeight*0.45);
// The panel on a computer: only the checks open it (window.keepPanel, tests/common.py), as they use its controls directly
var panelOpen=!!self.keepPanel;
function fold(on){if(!on)peeking=true;if(popLent)popsClose();$('side').classList.toggle('folded',on);document.body.classList.toggle('folded-panel',on);
  $('fold').textContent=on?'‹':'›';$('fold').title='Put the settings away';sizeSheet();if(popLent)syncSculptBar();
  if(on&&phone()&&AWAY.includes(shown))showPage(toolPage());}   // a menu or My designs sheet put away: back to the tool
// The sheet opens low ("peeking"), down to the element marked data-peek on the page shown (pages without
// one open halfway); "Pull up for more" shows when there is more below.
function peekH(){
  const page=document.querySelector('#pages>.page:not([hidden])');let m=page&&page.querySelector('[data-peek]');
  if(!m||folded())return sheetHalf();
  if(!m.offsetParent)m=[...page.querySelectorAll('[data-peek]')].find(e=>e.offsetParent)||null;
  if(!m)return sheetHalf();
  $('pages').scrollTop=0;return Math.round(m.getBoundingClientRect().bottom-$('side').getBoundingClientRect().top+6+44);
}
function sizeSheet(h){
  // the chosen height is kept; a smaller window (or a phone's keyboard) only shrinks it while it lasts
  if(h!==undefined){sheetH=Math.max(120,Math.min(sheetMost(),h));peeking=false;}if(!sheetH)sheetH=sheetHalf();
  const on=phone()&&!folded(),used=Math.max(120,Math.min(sheetMost(),peeking&&on?peekH():sheetH));
  $('side').style.height=phone()?used+'px':'';
  const now=on?used+'px':'0px',moved=document.body.style.getPropertyValue('--sheetH')!==now;
  document.body.style.setProperty('--sheetH',now);
  if(moved&&spiral.on)redraw();   // (the Curved view's shapes stand in the room that is free: spFree, 07b)
  const pages=$('pages'),more=on&&used<sheetMost()-10&&pages.scrollHeight>pages.clientHeight+($('pullUp').hidden?0:44)+4;
  if($('pullUp').hidden===more)$('pullUp').hidden=!more;
}
$('pullUp').onclick=()=>sizeSheet(sheetMost());
addEventListener('resize',()=>sizeSheet());
// crossing into or out of phone size puts the sheet away
matchMedia('(max-width:700px)').addEventListener('change',e=>{if(!e.matches&&AWAY.includes(shown))showPage(toolPage());fold(e.matches||!panelOpen);if(!e.matches){syncPage.was='';syncPage();}});
$('fold').onclick=()=>fold(!folded());
// a colour button for the palettes (17b) and Recent colours
function swatch(c){const b=document.createElement('button');b.className='sw';b.style.background=inkLook(c);b.title=inkName(c);b.setAttribute('aria-label',inkName(c));b.onclick=()=>chooseInk(c);return b;}
let hsl=[0,0,0];
function hslHex(h,s,l){
  const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');};
  return '#'+f(0)+f(8)+f(4);
}
function hexHsl(c){
  const [r,g,b]=rgbOf(c).map(v=>v/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
  const h=!d?0:60*(max===r?mod((g-b)/d,6):max===g?(b-r)/d+2:(r-g)/d+4);
  return [h,d?d/(1-Math.abs(2*l-1)):0,l];
}
const spec=$('spectrum').getContext('2d'),shade=$('shade').getContext('2d');
// the rectangle: hue across, vivid at the top fading to grey at the bottom
// (R2 item 21: the rectangle and the shade strip are drawn when the picker is opened, not at start-up)
let specBase=null;
function specBaseMake(){
  specBase=document.createElement('canvas');specBase.width=180;specBase.height=120;
  const x=specBase.getContext('2d');for(let i=0;i<180;i++){const g=x.createLinearGradient(0,0,0,120);g.addColorStop(0,hslHex(i*2,1,0.5));g.addColorStop(1,'#808080');x.fillStyle=g;x.fillRect(i,0,1,120);}
}
function paintPicker(){
  const [h,sat,l]=hsl,x=h/360*180,y=(1-sat)*120;
  if(!specBase)specBaseMake();
  spec.drawImage(specBase,0,0);
  for(const [col,r] of [['#000',6],['#fff',4.5]]){spec.strokeStyle=col;spec.lineWidth=1.5;spec.beginPath();spec.arc(x,y,r,0,7);spec.stroke();}
  const g=shade.createLinearGradient(0,0,0,120);g.addColorStop(0,'#fff');g.addColorStop(0.5,hslHex(h,sat,0.5));g.addColorStop(1,'#000');
  shade.fillStyle=g;shade.fillRect(0,0,22,120);
  const Y=Math.min(117,Math.max(0,(1-l)*120-1.5));shade.fillStyle='#000';shade.fillRect(0,Y,22,4);shade.fillStyle='#fff';shade.fillRect(0,Y+1,22,2);
}
function drawPicker(){
  if(!$('colourPop').hidden)paintPicker();
  $('current').style.background=inkLook(ink);showInk();
}
function setInk(c,keepHsl){textTakesInk(c);ink=c;$('hex').value=follows(c)?'':c;if(!keepHsl&&!follows(c))hsl=hexHsl(c);drawPicker();}
for(const id of ['spectrum','shade']){
  const el=$(id);
  const pick=e=>{
    const r=el.getBoundingClientRect(),x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));
    if(id==='shade')hsl=[hsl[0],hsl[1],1-y];
    // picking a hue while the shade is black or white would look like nothing happened
    else hsl=[x*359.9,1-y,hsl[2]<0.08||hsl[2]>0.92?0.5:hsl[2]];
    $('rainbow').checked=false;setInk(hslHex(...hsl),true);gradTakesInk(ink,false);  // the highlighted gradient colour follows (I16)
  };
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pick(e);};
  el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))pick(e);};
  el.onpointerup=el.onpointercancel=()=>gradTakesInk(ink,true);   // letting go ends one Undo step
}
function readHex(){
  let v=$('hex').value.trim().replace(/^#/,'').toLowerCase();
  if(/^[0-9a-f]{3}$/.test(v))v=[...v].map(c=>c+c).join('');
  return /^[0-9a-f]{6}$/.test(v)?'#'+v:null;
}
$('hex').oninput=()=>{if($('hex').value.replace('#','').length===6){const c=readHex();if(c){$('rainbow').checked=false;ink=c;hsl=hexHsl(c);drawPicker();gradTakesInk(c,false);textTakesInk(c);}}};
$('hex').onchange=()=>chooseInk(readHex()||ink);
// Recent colours, in the palettes and (the newest five) on the paint bar
function showRecent(){$('recent').replaceChildren(...recent.map(swatch));$('inkRecent').replaceChildren(...recent.slice(0,5).map(swatch));}
function used(c){recent=[c,...recent.filter(x=>x!==c)].slice(0,10);showRecent();
  try{localStorage.setItem('monotile-recent',JSON.stringify(recent));}catch(e){}showGrad();
  const sp=$('savePal');if(sp)sp.disabled=!recent.length;}
let lastPaintTool='pencil';   // the paint tool in hand last (not Pick), so a tile that cannot be reshaped can put it back in hand
function setPaintTool(t){
  if(t==='thread')spiralNeedsFlat();
  if(t!=='pick')lastPaintTool=t;
  if(textEdit&&t!=='text')textDone(true);
  textTool(t);   // 08l: another tool keeps the words typed
  if(t==='text')cv.style.cursor='text';else if(paintTool==='text')cv.style.cursor='crosshair';
  if(t==='pick'&&paintTool!=='pick')beforePick=paintTool;
  if(t!=='select'){sel=null;oldMove=null;if(paintTool==='select')cv.style.cursor='crosshair';}
  if(t!=='thread')threadOff();  // P11: another tool puts the lit thread away
  if(t!=='poly')corners=null;  // I8: another tool drops unfinished corners
  if(t!=='fill'&&t!=='pick')gradPin=false;  // I16b: another tool ends editing an older gradient
  paintTool=t;document.querySelectorAll('[data-paint]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.paint===t));syncPaintBar();redraw();
}
document.querySelectorAll('[data-paint]').forEach(b=>b.onclick=()=>setPaintTool(b.dataset.paint));
setPaintTool('pencil');setInk(ink);
$('clear').onclick=()=>{textDone(true);if(S.paint.some(a=>a)||S.art.length){const before=copy(S);S.paint=[null,null];S.art=NOART;remember(before);refresh();}};

const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
// everything but the artwork fades while a stroke is drawn (unless switched off)
function fadeUi(on){document.body.classList.toggle('drawing',on&&$('fadeUi').checked);}
// A switch remembered on this device (a function declaration: later files call it while the page starts): off is kept as 'off', anything
// else means on; `after` runs when it changes. Used for the fade switch, the minimum tile size, the mirror marks, the ghost cursors,
// Hold to straighten, keeping night tiles, the quick wheel and one-finger panning.
function keepSwitch(id,key,after){
  try{if(localStorage.getItem(key)==='off')$(id).checked=false;}catch(e){}
  $(id).onchange=()=>{try{localStorage.setItem(key,$(id).checked?'on':'off');}catch(e){}if(after)after();};
}
keepSwitch('fadeUi','monotile-fade');
keepSwitch('minSize','monotile-minsize');
keepSwitch('cLines','monotile-lines');
// Mirror marks (the small M on mirror edges) and ghost cursors while painting (P4)
keepSwitch('ghosts','monotile-ghosts',()=>redraw());
keepSwitch('mirrorMarks','monotile-mirrors',()=>redraw());
keepSwitch('pushShow','monotile-pushshow',()=>redraw());
// One tile view: the shown tile (copy I) whose outline comes within r screen pixels of screen point at, or null
function shownNear(at,r){
  const M=screen();let best=null,bd=r*r;
  shapes().forEach((loops,s)=>{for(const l of loops)for(const p of l.pts){const q=P(M,...p),d=(q[0]-at[0])**2+(q[1]-at[1])**2;if(d<bd){bd=d;best={s,t:I};}}});
  return best;
}
// the push in hand, carried on to g (also from Look, 28h, with its own view and reach)
function pushTo(g){
  // with the minimum size switched on, a push that would squeeze a tile below it keeps the last shape that did not
  const was=copy(S),R=drag.R||pushRadius(drag.M);
  // (26) a tile with a curve: its exact outline is pushed (11f), in finer steps that cannot fold it
  if(drag.finer===undefined)drag.finer=keepsCurve(drag.start)?PUSH_FINER:1;
  // (pressed near a turning point, it takes hold beside it: pushHold, 11f)
  const by=drag.finer>1?pushHold(drag,g):[0,0];
  let f=push([drag.from[0]+by[0],drag.from[1]+by[1]],[g[0]+by[0],g[1]+by[1]],drag.start,R,drag.M,drag.finer);
  // (02e) a strip's tile reached the window's edge: more air, and the same push worked out again from the press
  while(G.strip&&stripTouch()&&G.tall<STRIP.END){stripRaise();f=push(drag.from,g,drag.start,R,drag.M);}
  // then the cells follow that outline; where it would cross itself or a neighbour, the push stops at the last good place
  const kept=drag.finer>1?pushKeeps(drag.start,f):null;
  if(drag.finer>1&&!kept&&!drag.good)f.cells();
  if(kept===false&&drag.good){S.s=drag.good.s;S.h=drag.good.h;S.curve=drag.good.curve;S.paint=drag.good.paint;drag.field=drag.good.field;drag.stopped=true;cache=null;return;}
  if(drag.sizes&&tooSmall(minCells(),drag.sizes)){S.s=was.s;S.h=was.h;S.curve=was.curve;S.paint=was.paint;minHit=true;cache=null;}
  else if(G.strip&&stripTouch()){S=stripRegrown(was,G.tall);stripHit=true;}   // the end stop: keep the last shape that did not touch
  else{drag.field=f;drag.stopped=false;if(kept)drag.good={s:S.s,h:S.h,curve:S.curve,paint:S.paint,field:f};}
}
// an edit let go of the exact outline made with Curves: say so, and how to get it back
function curveLost(what,base){const lines=hasStraight(base);say(what+' made the '+(lines?'straight sides':'smooth outline')+' ordinary again. Undo brings '+(lines?'them':'it')+' back.');}
function finish(){
  fadeUi(false);
  if(!drag)return;
  const d=drag;drag=null;
  if(d.kind==='pan'){if(d.ball)spiralKeep();cv.style.cursor=tool==='pan'||spaceHeld?'grab':'crosshair';return;}
  if(d.kind==='size'){redraw();return;}  // P9j: resizing changes nothing else
  if(d.kind==='curve'){curveUp(d);return;}
  if(d.kind==='draw')paintUp(d);
  let told=false;
  if(d.kind==='push'&&changed(d.start)){
    if(!$('one').checked);   // the tile may come apart: nothing to put right
    else if(!tidy()||G.strip&&stripTouch()){load(d.orig||d.start);told=true;say('That push would have torn the tile, so it was undone. Try a smaller drag or less push strength.');}
    else if(d.sizes&&tooSmall(minCells(),d.sizes)){load(d.orig||d.start);told=true;say(MIN_SAY);}
    if(!told&&d.field){cache=null;pushPaint(d.start,d.field);S.art=artPushed(d.start.art,d.field);}   // the painting goes with the push
  }
  // bucket fills that met the edge follow to the new line (a push moved them; Grow and Carve leave them where they are)
  if((d.kind==='push'&&d.field&&!told||d.kind==='add'||d.kind==='remove')&&!cellsSame(S,d.start)){
    cache=null;fillsFollow(d.start,d.kind==='push'?pushCarry(d.field):null);}
  // Grow and Carve leave the art where it is: cells a tile gains take the nearest colour, cells it loses take
  // their art with them (Push is the tool that moves art along)
  if((d.kind==='add'||d.kind==='remove')&&S.s.some((v,k)=>v!==d.start.s[k]||!same(S.h[k],d.start.h[k]))){cache=null;pushPaint(d.start,()=>[0,0]);}
  const moved=d.info&&(!cellsSame(S,d.start)||outlineMoved(d.start));
  // (strips: Undo goes back to the state at the press, before any air was added; a drag that changed nothing goes back to it at once)
  if(changed(d.start)){if(d.orig){stripShrink();remember(d.orig);}else remember(d.start);}
  else if(d.orig&&d.orig.tall!==S.tall)load(d.orig);
  refresh();
  if(d.info&&d.up)pushSays(d,d.up,told,moved);
  // (26) Grow and Carve let the whole curve go, straight sides too; so does a push that the exact outline cannot follow
  if((d.kind==='push'||d.kind==='add'||d.kind==='remove')&&!told&&!cellsSame(S,d.start)&&keepsCurve(d.start)&&!curveNow())
    curveLost(d.kind==='push'?'The push':d.kind==='add'?'Growing':'Carving',d.start.curve);
  else if(d.stopped&&!told)say('The push stopped there: further would make the tiles overlap.');
}
// Pen: its pressure sets the size of the pencil, eraser and spray (light 0.4x to firm 1.6x), and a hand
// resting on the screen while the pen is in use is ignored.
let pressure=1,penAt=-1e9;
// R1 batch 7: once a pen has been used, one finger moves the view (switch on the Move and view page)
var penUsed=false;
function touchPans(e){return e.pointerType==='touch'&&penUsed&&$('fingerPan').checked;}
// take back what the pointer on the drawing had started
function dropStroke(){if(drag){if(drag.start)load(drag.orig||drag.start);drag=null;cache=null;}lasso=null;fadeUi(false);}
function letGo(){dropStroke();pointers.clear();pinch=null;redraw();}
function penInfo(e){if(e.pointerType==='pen'){penUsed=true;penAt=performance.now();pressure=e.pressure>0?0.4+1.2*e.pressure:1;}else pressure=1;}
// Every pen point (R4a): the browser hands over about one pointer position a frame and keeps the ones in between
// (MDN, "PointerEvent: getCoalescedEvents()"; a browser feature). The events of one move, oldest first, ending with e itself.
function movesIn(e){const a=e.getCoalescedEvents?e.getCoalescedEvents():null;return a&&a.length>1?a.slice(0,-1).concat(e):[e];}
// is the stroke in hand a freehand line (pencil, eraser, vine, pattern brush)? Only those take every point.
const freeLine=()=>drag.kind==='draw'&&(drag.oldOnly?paintTool==='erase':!!drag.art&&drag.art.g.k==='line'&&!drag.own&&!SHAPE_TOOLS.includes(paintTool));
// A plain tap on the pattern that put a panel away (28d) leaves no mark; a drag from the same press works as always.
var tapShut=null;   // {id,x,y} while that press is down and has not moved
cv.onpointerdown=e=>{
  if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
  if(e.button>1&&!(e.button===5&&e.pointerType==='pen'))return;   // 5: the rubber end of a pen
  if(e.pointerType==='touch'&&performance.now()-penAt<1000)return;
  if(e.pointerType==='pen'&&pointers.size)letGo();   // a hand was resting there first: the pen draws, the hand is let go
  penInfo(e);stopReplay();cv.setPointerCapture(e.pointerId);pointers.set(e.pointerId,pos(e));
  if(pointers.size===2){// two fingers zoom and move the view: abandon the stroke the first finger started
    dropStroke();
    const [a,b]=[...pointers.values()],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),z:val('zoom'),px:panX,py:panY,g:toGrid(...mid),m0:mid};
    if(spBallOn())pinch.ball=spBallGrab(mid,Math.atan2(b[1]-a[1],b[0]-a[0]));   // the ball: two fingers turn it and zoom it
    redraw();return;}
  if(pointers.size>1)return;
  // moving the view: the Pan tool, Space held down, or the middle mouse button
  if(e.button===5)penRub();
  // (the ball: a press outside it, or the Pan tool anywhere, turns it)
  if(e.button===1||tool==='pan'||spaceHeld||touchPans(e)||spBallOn()&&spBallOutside(pos(e))){e.preventDefault();drag={kind:'pan',at:pos(e)};if(spBallOn())drag.ball=spBallGrab(pos(e));cv.style.cursor='grabbing';return;}
  if(lassoOn){lasso=[pos(e)];redraw();return;}
  if($('morph').checked){setSlider('zoom',val('zoom'));say('Turn off Metamorphosis (Pattern, under More settings) to edit.');return;}
  say('');
  if(SCULPT[tool]&&lockedSay())return;
  if(tool==='curve'){curveDown(pos(e));return;}
  if(spiralOn())hover=pos(e);   // the tangent map (07b) is taken at the press
  if(spiralOn()&&spiral.kind==='solid')solidBegin(pos(e));   // (07c) the drag keeps to this face's places
  const g=toGrid(...pos(e)),kind=tool==='paint'?'draw':tool;
  let brush=ownerAt(g[0],g[1]);
  if(G.strip&&(brush.s===AIR?g[1]<G.top||g[1]>=G.bot:stripRow(brush.t)!==0)){say(STRIP_HIDDEN);return;}   // a strip's other rows are not shown (02e)
  // One tile view: a stroke has to start on the shown tile (Push and Carve: or with the brush reaching it);
  // the hidden copies around it do not react
  if(single&&!same(brush.t,I)){
    const M=screen(),r=kind==='push'?pushRadius(M):kind==='remove'?(bv()-0.5)*M.s+M.s/2:0,near=r?shownNear(pos(e),r):null;
    if(!near){say('One tile view: start on the tile, or switch to Whole pattern.');return;}
    brush=near;
  }
  if(kind==='draw'&&e.altKey&&paintTool!=='select'){chooseInk(pickAt(g));return;}
  // P9j: hold Ctrl and drag sideways to change the brush size (a big ring and the number show it)
  if(kind==='draw'&&(e.ctrlKey||e.metaKey)&&paintTool!=='select'){drag={kind:'size',at:pos(e),x:pos(e)[0],p0:val('pen')};redraw();return;}
  let orig=null;if(G.strip&&kind!=='draw'){orig=copy(S);stripRoom();}   // (strips: air to pull into; orig is what Undo goes back to)
  drag={kind,orig,from:g,last:g,start:copy(S),owned:new Set(),brush,M:screen(),sizes:minOn()?tileSizes():null,shift:e.shiftKey,alt:e.altKey,ctrl:e.ctrlKey||e.metaKey};minHit=false;stripHit=false;
  if(spiralOn()){drag.spAt=pos(e);spdAnchor(pos(e));spdTrackStart(pos(e));}
  if(kind!=='draw'&&SCULPT[kind])drag.info=pushInfo(pos(e),brush,kind);   // (11b2: where the same change comes out)
  if(kind==='draw'){if(paintTool!=='pick'&&paintTool!=='erase'&&paintTool!=='select')used(ink);paintDown(g);}else if(kind!=='push')paint(g,drag.brush);
  if(paintTool!=='pick'||kind!=='draw')fadeUi(true);
  cache=null;redraw();
};
cv.onpointermove=e=>{
  if(e.pointerType==='touch'&&!pointers.has(e.pointerId))return;
  if(e.pointerType==='pen')penInfo(e);
  hover=pos(e);if(pointers.has(e.pointerId))pointers.set(e.pointerId,hover);
  if(tapShut&&tapShut.id===e.pointerId&&Math.hypot(e.clientX-tapShut.x,e.clientY-tapShut.y)>6)tapShut=null;
  if(spiralOn()&&spiral.kind==='solid'&&solidLift(e))return;   // (07c) a line that left the solid: the pen is off the paper
  const many=drag&&freeLine()?movesIn(e):null;   // (the Spiral view's tracking then follows point by point, below)
  if(drag&&drag.spT&&!many)spdTrackMove(hover);
  if(corners)corners.shift=e.shiftKey;
  if(pinch&&pinch.ball&&pointers.size===2){const [a,b]=[...pointers.values()];setSlider('zoom',pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d);spBallMove(pinch.ball,[(a[0]+b[0])/2,(a[1]+b[1])/2],Math.atan2(b[1]-a[1],b[0]-a[0]));redraw();return;}
  if(pinch&&pointers.size===2){const [a,b]=[...pointers.values()];panX=pinch.px;panY=pinch.py;
    zoomAt(pinch.z*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d,pinch.g,[(a[0]+b[0])/2,(a[1]+b[1])/2],pinch);return;}
  if(lasso&&pointers.size){lasso.push(hover);redraw();return;}
  if(drag&&drag.kind==='pan'&&drag.ball){spBallMove(drag.ball,hover);redraw();return;}
  if(drag&&drag.kind==='pan'){panX+=hover[0]-drag.at[0];panY+=hover[1]-drag.at[1];drag.at=hover;redraw();return;}
  if(spiralOn()&&spiral.kind==='solid'&&!drag)cv.style.cursor=tool==='pan'||spaceHeld||solidOutside(hover)?'grab':'crosshair';   // (07c)
  if(drag&&drag.kind==='size'){setSlider('pen',Math.min(6,Math.max(0.3,Math.round(drag.p0*Math.exp((hover[0]-drag.x)/120)*100)/100)));redraw();return;}
  if(drag&&drag.kind==='curve'){cAlt=e.altKey;curveMove(hover);redraw();return;}
  if(!drag&&tool==='curve')curveHover(hover);
  if(drag)drag.shift=e.shiftKey;
  if(!drag&&tool==='paint'&&paintTool==='select'&&!spaceHeld){selAlt=e.altKey;cv.style.cursor=selCursor(hover);selHover(hover);}
  if(spiralOn()&&spiral.kind==='solid'&&!drag&&solidOutside(hover))cv.style.cursor='grab';
  if(drag){
    const g=many?null:toGrid(...hover);
    if(drag.info)drag.tip=g;
    if(many)many.forEach((m,i)=>{
      const at=m===e?hover:pos(m);if(m.pointerType==='pen')penInfo(m);if(drag.spT)spdTrackMove(at);
      paintMove(toGrid(...at),i<many.length-1,i>0);
    });
    else if(drag.kind==='push')pushTo(g);
    else if(drag.kind==='draw')paintMove(g);
    else{
      const n=Math.min(200,Math.ceil(Math.hypot(g[0]-drag.last[0],g[1]-drag.last[1])));
      for(let i=1;i<=n;i++)paint([drag.last[0]+(g[0]-drag.last[0])*i/n,drag.last[1]+(g[1]-drag.last[1])*i/n],drag.brush);
      drag.last=g;
    }
    if(drag.kind!=='draw')cache=null;
    if(drag.info&&drag.tip)pushLate(drag);   // (11b2: the drag has reached a side)
    if(minHit){minHit=false;if(!drag.saidMin){drag.saidMin=true;say(MIN_SAY);}}
    if(stripHit){stripHit=false;if(!drag.saidStrip){drag.saidStrip=true;say(STRIP_SAY);}}
  }
  if(drag)redraw();else redrawHover();  // only pointing: the finished scene is copied back (07 draw)
};
cv.onpointerup=cv.onpointercancel=e=>{
  if(!pointers.delete(e.pointerId))return; // a hand resting on the screen while a pen draws was never counted
  const shut=tapShut;tapShut=null;
  if(shut&&shut.id===e.pointerId&&drag&&drag.start&&!pinch){dropStroke();redraw();return;}
  if(drag&&drag.info&&e.type==='pointerup')drag.up=pos(e);
  if(pinch){if(!pointers.size){if(pinch.ball)spiralKeep();pinch=null;}return;}
  if(lasso){const pts=lasso;lasso=null;lassoOn=false;$('lasso').setAttribute('aria-pressed',false);
    if(e.type==='pointerup'&&pts.length>5)fitOpen(maskFromPoints(pts));redraw();return;}
  finish();
};
cv.onpointerleave=()=>{hover=null;cAdd=null;redrawHover();};
cv.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault();}); // no auto-scroll on middle click
// zoom so that lattice point g ends up at screen point at (the point under the fingers or the mouse stays put)
function zoomAt(z,g,at,base){
  if(spiralOn()&&(spiral.kind==='disc'||spiral.kind==='solid')){setSlider('zoom',z);return;}   // the disc and the solids: plain size about the middle
  if(spiralOn()){  // the Spiral view (07b): a plain magnification about the point under the pointer, which keeps it where it is
    const z0=base?base.z:val('zoom'),a0=base?base.m0:at;setSlider('zoom',z);const k=val('zoom')/z0,mx=cv.clientWidth/2+panX,my=cv.clientHeight/2+panY;
    panX=at[0]+(mx-a0[0])*k-cv.clientWidth/2;panY=at[1]+(my-a0[1])*k-cv.clientHeight/2;return;}
  setSlider('zoom',z);const p=P(screen(),...g);panX+=at[0]-p[0];panY+=at[1]-p[1];}
cv.addEventListener('wheel',e=>{e.preventDefault();
  // P9j: while painting a stroke, or with Ctrl held, the wheel changes the brush size instead of zooming
  if(tool==='paint'&&((drag&&drag.kind==='draw'&&drag.art)||e.ctrlKey||e.metaKey)){penBy(Math.exp(-e.deltaY*0.0015));sizeBump();if(!drag)hover=pos(e);redraw();return;}
  const at=pos(e);zoomAt(val('zoom')*Math.exp(-e.deltaY*0.001),toGrid(...at),at);},{passive:false});

$('undo').onclick=undo;$('redo').onclick=redo;
$('view').onclick=()=>{panX=panY=0;setSlider('rot',0);setSlider('zoom',32);if(G&&G.strip&&!aperOn()){if(spiralOn())spRingFit();else stripFit();}spBallReset();if(spBallOn())spiralKeep();redraw();};
// Before replacing work, ask first (Undo would bring it back too, but that is easy to miss)
let asking=null;
// R1: replacing work no longer asks: the design is kept in My designs first, and a note offers Undo.
// always: a real question (deleting something kept, which Undo cannot bring back)
function ask(text,yes,no,words=['Replace','Keep mine'],always=false){
  if(!always){
    if(aperOn()||!edited()||(untouched()&&!S.paint.some(a=>a)&&!S.art.length)){if($('status').querySelector('button'))say('');yes();return;}
    galleryFlush();const filed=!!galleryCur[galleryKey()];   // (an untouched surprise has no entry: nothing is "kept")
    say('');yes();galleryReplaced('',filed);return;
  }
  $('askText').textContent=text;$('askYes').textContent=words[0];$('askNo').textContent=words[1];$('ask').hidden=false;asking={yes,no};$('askYes').focus();
}
function answer(ok){const a=asking;asking=null;$('ask').hidden=true;if(a)(ok?a.yes:a.no||(()=>{}))();}
$('askYes').onclick=()=>answer(true);$('askNo').onclick=()=>answer(false);
// doing anything else means "keep mine", so the question never acts on a tile you have moved on from
document.addEventListener('pointerdown',e=>{if(asking&&!e.target.closest('#ask'))answer(false);},true);
$('reset').onclick=()=>ask('Start again from a plain tile? Your tile is replaced (Undo brings it back).',()=>{
  galleryForget('tiles'+S.count,true);const before=copy(S);before.view=viewNow();tileMeta={};fresh(S.N,S.sym,S.count);setSlider('smooth',smoothNew());spRingFresh();lastMade=null;remember(before);refresh();});
// Each kind of repeat keeps its own tile (one set for one tile, one for two), so going back brings it back.
// Kept for this visit only: autosave and files hold the tile on screen.
const slots={};
// Get mine back (phase 20b): while a kind picked in the Repeat list is being set up, the design that was on screen
let mineBefore=null;
// the design on screen, worth bringing back if it is not a plain untouched one
// (taken as its entry holds it, once it has been left)
const mineHeld=m=>{m.sig=galleryMarkOf(m.t[DOC]);return m;};
const mineNow=()=>{galleryTag();return {sym:S.sym,count:S.count,t:copy(S),...viewNow(),work:!plainNow()};};
// is the tile on screen just as its kind starts: nothing painted, and the shape of a fresh one (or of an untouched pair)
function plainNow(){
  if(S.art.length||S.paint.some(a=>a))return false;
  if(!edited()||untouched())return true;
  if(S.curve)return false;
  const keep=S,was=pristine,detail=$('detail').value;fresh(keep.N,keep.sym,keep.count);
  const f=S;S=keep;pristine=was;$('detail').value=detail;setup(keep.N,keep.sym,keep.tall);cache=null;
  return f.sym===keep.sym&&f.tall===keep.tall&&f.s.every((v,k)=>v===keep.s[k]&&same(f.h[k],keep.h[k]));
}
// The button Get mine back sits beside Undo, or in the top row of the Repeat list while that is open
function mineSync(){
  const b=$('mineBack');if(!b)return;
  if(lastMade&&!aperOn()&&S[DOC]===lastMade.t[DOC])lastMade=null;  // (Undo brought it back: nothing to get)
  b.hidden=!lastMade||!!tour||aperOn();
  const list=!$('repPop').hidden,home=list?$('repPop').querySelector('header'):$('undoPill');
  if(b.parentNode!==home)home.insertBefore(b,list?home.lastElementChild:null);
}
function mineBack(){
  if(!lastMade)return;
  galleryFlush();galleryTag();  // (what was made on this kind stays in My designs)
  let m=galleryFresh(lastMade);
  if(!m){m=lastMade;m.t[DOC]=++galleryDocN;}  // (its entry went on to another kind: yours comes back as a design of its own)
  slots[m.count+m.sym]={t:m.t,angle:m.angle,stretch:m.stretch,sig:m.sig};say('');
  if(m.sym===S.sym&&m.count===S.count){const before=copy(S);before.view=viewNow();load(m.t);fitSet(m);remember(before);refresh();}
  else symChange(m.sym,m.count);
  lastMade=null;showMode();mineSync();
  if(!$('repPop').hidden)repSync();
}
$('mineBack').onclick=mineBack;
// A few Tabs at most: one Tab from the kind just picked (or from the Repeat button) reaches it, and Tab from it goes on from there
let mineFrom=null;
addEventListener('keydown',e=>{
  const b=$('mineBack');if(e.key!=='Tab'||e.shiftKey||b.hidden||tour)return;
  const t=e.target,list=!$('repPop').hidden;
  if(t===b){if(mineFrom&&mineFrom.offsetParent)mineFrom.focus();mineFrom=null;}
  else if(list?t.matches('#repList [data-rep]')&&t.dataset.rep===repNow():t===$('repeatBtn')){e.preventDefault();mineFrom=t;b.focus();}
},true);
// cameFrom: the one-tile or two-tile design an exact pattern (02d) was opened from, so One tile / Two tiles lead back to it
let cameFrom=null;
$('sym').onchange=()=>symChange($('sym').value,S.count>2?1:S.count);
function symChange(v,count){
  if(v===S.sym&&(isFixedSym(v)||count===S.count))return;
  const mine=mineBefore||mineNow();
  if(isFixedSym(v)&&!G.fixed)cameFrom={count:S.count,sym:S.sym};
  stopReplay();const leftIn=galleryLeave();  // the design leaving is kept in its own entry (30)
  const cnt=isFixedSym(v)?FIXED.countOf(v):count,before=copy(S),kept=galleryFresh(slots[cnt+v]),wasFree=isFree(S.sym),wasStretchy=stretchy(S.sym);before.view=viewNow();
  slots[S.count+S.sym]={t:copy(S),angle:val('angle'),stretch:val('stretch'),plain:plainNow(),sig:galleryMarkOf(before[DOC])};
  if(kept){load(kept.t);if(kept.plain)pristine=copy(S);}else{tileMeta={};fresh(sizeFor(v,S.N),v,cnt);galleryNewDoc();}
  // the corner angle: fixed groups set their own; a kept tile gets its angle back; coming from a fixed
  // group, a new tile starts square
  if(!isFree(v))setSlider('angle',GRID.angle);else if(kept)setSlider('angle',kept.angle);else if(!wasFree)setSlider('angle',90);
  // the same for Stretch: a kept tile gets its stretch back; coming from a kind that cannot stretch, it starts at 1
  if(!stretchy(v))setSlider('stretch',1);else if(kept)setSlider('stretch',kept.stretch||1);else if(!wasStretchy)setSlider('stretch',1);
  syncAngle();
  // an untouched tile kept from before counts as a fresh one: nothing of the person's is "back"
  const blank=!kept||kept.plain,held=mineHold;
  mineHold=true;remember(before);mineHold=held;
  if(!blank)lastMade=null;else if(mine.work)lastMade=mineHeld(mine);
  refresh();galleryStart();
  if(blank&&mine.work&&!tour)sayNewKind(leftIn);else say(!blank?'Your earlier tile for this type is back.':'');
}
// a kind just set up that is in no entry: it counts as changed from here on
function galleryStart(){if(!galleryCur[galleryKey()]&&!tour)galleryBase[galleryKey()]=gallerySig();}
// "Yours is kept" only when the write of the tile left behind is known to have worked
function sayNewKind(id,first='New kind, fresh shape.'){
  say(first);const s=$('status').firstChild;if(!id)return;
  Promise.resolve(galleryBusy).then(()=>galleryGet(id)).then(e=>{
    if(e&&!galleryBad.has(id)&&s.isConnected)say(first+' Yours is kept in My designs.');}).catch(()=>{});
}
$('detail').onchange=()=>{const before=copy(S);mineHold=plainNow();   // (another detail of an untouched tile is no edit: Get mine back stays)
  if(untouched()&&famOf(family.name).again){rebuildFamily(+$('detail').value);remember(before);mineHold=false;refresh();return;}{
  // scale by the repeat's own length (on Fine sixth turns it does not grow in step with N)
  const old=copy(S),N=+$('detail').value,W0=G.W;
  fresh(N,old.sym,old.count);if(old.tall)S=stripRegrown(S,old.tall);   // (a tall strip keeps its height, 02e)
  const next=copy(S),centres=G.centres,r=G.W/W0;
  load(old);  // once: the old tile is only read below
  for(let k=0;k<centres.length;k++){
    const o=ownerAt(centres[k][0]/r,centres[k][1]/r);
    next.s[k]=o.s;next.h[k]=[o.t[0],o.t[1],o.t[2],o.t[3],Math.round(o.t[4]*r),Math.round(o.t[5]*r)];
  }
  next.paint=old.paint.slice();next.art=artScaled(old.art,r);next.layers=old.layers;next.old=old.old;next.groups=old.groups;
  load(next);tidy();
}remember(before);mineHold=false;refresh();};
$('angle').addEventListener('change',autosave);$('stretch').addEventListener('change',autosave);
// Angle and Stretch change what shape a tile has on screen but are not Undo steps: a photo covering its tile covers it again quietly
for(const id of ['angle','angleN','stretch','stretchN'])$(id).addEventListener('change',()=>{refresh();});
$('round').onclick=()=>lockedSay()||ask('Replace your tile with the roundest one?',()=>{
  galleryForget('tiles'+S.count,true);tileMeta={};roundest(galleryNewDoc);});   // (yours stays in its own entry of My designs)
$('soften').onclick=()=>{stopReplay();if(lockedSay())return;
  const base=keepsCurve(S)?S.curve:null,n=past.length;soften();
  if(base&&past.length>n&&!keepsCurve(S))curveLost('Smooth step',base);};
$('lines').onchange=redraw;$('straight').onchange=()=>{refresh();};$('morph').onchange=()=>{say('');if($('morph').checked)spiralSet(false);redraw();};
$('lasso').onclick=()=>{lassoOn=!lassoOn;$('lasso').setAttribute('aria-pressed',lassoOn);if(lassoOn)popOpen('explore',false);say(lassoOn?'Draw a closed outline on the canvas in one stroke.':'',true);redraw();};
$('upload').onclick=()=>$('img').click();
$('img').onchange=async()=>{const f=$('img').files[0];$('img').value='';if(!f)return;try{fitOpen(await maskFromFile(f));}catch(e){say('Could not read that image.');}};
$('fitAgain').onclick=()=>fitShow();$('breedBtn').onclick=()=>{stopReplay();if(!lockedSay()){popsClose();characters();}};
$('breedMore').onclick=()=>{chSt.seed++;chRound();};for(const id of ['wild','wildN'])$(id).addEventListener('input',()=>{if(!$('breed').hidden)chRound();});
$('chBack').onclick=()=>chBack();$('chStart').onclick=()=>chBack(true);$('chKeep').onclick=()=>chTake(chSt.on);
$('closeBreed').onclick=()=>{$('breed').hidden=true;refresh();};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('breed').hidden){e.preventDefault();e.stopPropagation();$('closeBreed').click();}},true);
$('replay').onclick=replay;
$('save').onclick=()=>{save('monotile-project.json',JSON.stringify(project()));};
$('open').onclick=()=>$('file').click();
$('file').onchange=async()=>{const f=$('file').files[0];$('file').value='';if(f)openFile(await f.text(),f.name);};
// Keys that belong to what is being edited; every other key is a command (35)
addEventListener('keydown',e=>{
  if(typingIn(e.target)||document.querySelector('dialog[open]')||asking||!$('breed').hidden||document.body.dataset.aper)return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(tool==='curve'&&curveKey(e))return;
  if(e.key==='Escape'&&thread){threadOff();e.preventDefault();return;}  // P11: puts the lit thread away
  if(tool==='paint'&&cornersKey(e)){e.preventDefault();return;}  // I8: Enter, Backspace and Esc while placing corners
  if(selKey(e)){e.preventDefault();return;}  // P7: Delete, arrows and Esc move or drop the selection
  // hold Space to move the view, unless a control has the keyboard (then Space presses or ticks it as usual;
  // touching the canvas hands the keyboard back)
  if(e.key===' '&&!e.target.closest('button,input,select,textarea,summary,label')){e.preventDefault();
    if(!e.repeat){spaceHeld=true;if(!drag)cv.style.cursor='grab';redraw();}}
});
addEventListener('keyup',e=>{if(e.key===' '&&spaceHeld){spaceHeld=false;if(!drag)cv.style.cursor=tool==='pan'?'grab':'crosshair';redraw();}});
addEventListener('blur',()=>{spaceHeld=false;});
// One tile / Whole pattern
function setView(one){single=one;if(one)spiralSet(false);viewSync();redraw();}
// the three views: One tile, Whole pattern, Spiral (07b)
function viewSync(){if($('viewSpiral'))$('viewSpiral').checked=!!(spiral&&spiral.on);document.querySelectorAll('[data-view]').forEach(b=>{const v=b.dataset.view,sp=!!(spiral&&spiral.on);b.setAttribute('aria-pressed',v==='spiral'?sp:v==='one'?single:!single&&!sp);});}
$('viewSpiral').onchange=()=>{spiralSet($('viewSpiral').checked);viewSync();};   // (the View page of the sheets and the View pop-up: where phones and narrow windows look for views)
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{if(b.dataset.view==='spiral')spiralSet(!spiral.on);else{spiralSet(false);setView(b.dataset.view==='one');}});

document.querySelector('[data-mode="1"]').title='Design a single tile shape';
document.querySelector('[data-mode="2"]').title='Design two different tiles that fit together';

