// ---------- frame: picture cards, zoom and view buttons, light/dark, shortcuts ----------
// The floating pieces around the artwork. They act on whichever editor is showing.
// (function declarations here: the code above calls some of these while the page starts)
function pressed(el,on){const v=String(!!on);if(el.getAttribute('aria-pressed')!==v)el.setAttribute('aria-pressed',v);}
// "How copies repeat": one card per group, named and described by its grid
for(const b of document.querySelectorAll('[data-sym]')){
  const g=gridOf(b.dataset.sym),[name,tip]=g.names[b.dataset.sym];
  b.querySelector('span').textContent=name;b.title=tip+'. Switching keeps your tile for each type';
  b.onclick=()=>{if(b.dataset.sym!==S.sym){$('sym').value=b.dataset.sym;$('sym').onchange();}};
}
// Detail: coarse, medium or fine, whichever grid is in use
document.querySelectorAll('[data-detail]').forEach(b=>b.onclick=()=>{
  const N=GRID.sizes[+b.dataset.detail];if(N!==S.N){$('detail').value=N;$('detail').onchange();}});
// a kaleidoscope with one tile: the sculpt buttons look switched off (greyed in CSS) and their tooltips say why
const SCULPT_OFF="Switched off here: this tile's shape is fixed. Paint it, or pick it in Two tiles to sculpt.";
function lockTips(){
  const on=isLocked();
  for(const el of document.querySelectorAll('[data-st],#sculptSeg [data-tool],#sculptBtn,[data-pst]')){
    if(on){if(el.dataset.tip0===undefined)el.dataset.tip0=el.title;const t=el.dataset.tip0+' '+(G.fixed?"Switched off here: this tile's shape is fixed. Paint it.":SCULPT_OFF);if(el.title!==t)el.title=t;}
    else if(el.dataset.tip0!==undefined){el.title=el.dataset.tip0;delete el.dataset.tip0;}
  }
}
var fixedWas=false;
function syncControls(){
  if(!S)return;
  // a tile that cannot be reshaped (an exact pattern, a kaleidoscope with one tile): a sculpt tool in hand makes way for the last paint tool; going
  // back to a tile that can be reshaped gives the sculpt tool back
  if(!document.body.dataset.aper){
    if(isLocked()&&SCULPT[tool]){autoTool=true;lockedFrom=tool;setTool('paint');setPaintTool(lastPaintTool);autoTool=false;}
    else if(!isLocked()&&lockedFrom&&tool==='paint'){const t=lockedFrom;autoTool=true;setTool(t);autoTool=false;lockedFrom=null;}
  }
  stripSync();gallerySync();syncLayers();if(popLent)repSync();if(typeof objSync==='function')objSync();
  document.body.toggleAttribute('data-locked',isLocked());lockTips();syncSculptBar();
  {const t=G.strip?TIPS.soften.split('. For ')[0]:TIPS.soften;if($('soften').title!==t)$('soften').title=t;}   // (Curves are closed on strips)
  if(fixedWas!==!!(G&&G.fixed)){fixedWas=!!(G&&G.fixed);if(typeof syncPaintBar==='function'&&typeof paintTool!=='undefined')syncPaintBar();}   // the paint-mode switch shows only on an exact pattern
  for(const el of [$('detailSeg').parentNode,$('angle').closest('.sl'),$('stretch').closest('.sl')])if(el)el.classList.toggle('exactOff',!!(G&&G.fixed));   // an exact pattern has one size, one angle and no stretch (02d)
  if(isLocked()&&$('lockNote').textContent!==lockText())$('lockNote').textContent=lockText();
  if(document.querySelector('#kalGroup [data-sym="'+S.sym+'"]'))$('kalGroup').open=true;
  for(const b of document.querySelectorAll('[data-sym]'))pressed(b,b.dataset.sym===S.sym);
  const i=GRID.sizes.indexOf(S.N);
  for(const b of document.querySelectorAll('[data-detail]')){
    pressed(b,+b.dataset.detail===i);if(G&&G.fixed){b.disabled=true;b.dataset.fx=1;}else if(b.dataset.fx){b.disabled=false;delete b.dataset.fx;}  // (a fixed pattern has one size, 02d)
    const t=`${GRID.sizes[+b.dataset.detail]} ${GRID.cells} along each side of the repeat. Finer is smoother but slower`;if(b.title!==t)b.title=t;
  }
}
// Aperiodic tilings as picture cards
function syncAkind(){for(const b of document.querySelectorAll('[data-akind]'))pressed(b,b.dataset.akind===$('akind').value);if(popLent)repSync();if(phoneReady&&aperOn())phoneSync();}
document.querySelectorAll('[data-akind]').forEach(b=>{b.title=b.textContent.trim();b.onclick=()=>{if($('akind').value!==b.dataset.akind){$('akind').value=b.dataset.akind;$('akind').onchange();}syncAkind();};});
syncAkind();
for(const [side,tip] of [['one','Shape the side marked with one arrow'],['two','Shape the side marked with two arrows']])document.querySelector(`[data-side=${side}]`).title=tip;
// Redo shows only when there is something to redo (in the editor showing)
function showRedo(n){if($('redo').hidden===!!n)$('redo').hidden=!n;}
// zoom, shown as a percentage of the usual size
function aperOn(){return !!document.body.dataset.aper;}
function showZoom(){tilesSync();const t=Math.round(aperOn()?val('azoom')/26*100:val('zoom')/32*100)+'%',el=$('zoomPct');if(el.textContent!==t)el.textContent=t;}
function zoomBy(f){
  if(aperOn()){setSlider('azoom',val('azoom')*f);$('azoom').dispatchEvent(new Event('input'));}
  else setSlider('zoom',val('zoom')*f);
}
$('zoomIn').onclick=()=>zoomBy(1.25);$('zoomOut').onclick=()=>zoomBy(0.8);
for(const id of ['azoom','azoomN'])$(id).addEventListener('input',showZoom);
// guides: tile outlines, the central tile's outline and the A/B labels
function toggleGuides(){
  if(aperOn()){$('alines').checked=!$('alines').checked;$('alines').dispatchEvent(new Event('change'));pressed($('guides'),!$('alines').checked);return;}
  guides=!guides;pressed($('guides'),!guides);redraw();
}
$('guides').onclick=toggleGuides;
// light or dark: follows the device until the switch is used, then remembers
function isDark(){const l=document.documentElement.dataset.look;return l?l==='dark':matchMedia('(prefers-color-scheme: dark)').matches;}
function showLook(){aper.drawEdge();$('look').querySelector('use').setAttribute('href',isDark()?'#i-sun':'#i-moon');$('look').title=isDark()?'Switch to light':'Switch to dark';}
try{const l=localStorage.getItem('monotile-look');if(l==='light'||l==='dark')document.documentElement.dataset.look=l;}catch(e){}
$('look').onclick=()=>{const l=isDark()?'light':'dark';document.documentElement.dataset.look=l;try{localStorage.setItem('monotile-look',l);}catch(e){}showLook();};
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',showLook);
showLook();
// (keys are commands: 35)
addEventListener('keydown',e=>{if(e.key==='Escape'&&asking)answer(false);});
// the panel follows the editor when switching between the tile editor and the aperiodic one
new MutationObserver(()=>{syncPage();repSync();showZoom();showRedo(aperOn()?aper.canRedo:future.length>0);pressed($('guides'),aperOn()?!$('alines').checked:!guides);}).observe(document.body,{attributes:true,attributeFilter:['data-aper','data-adraw']});
syncPage();syncControls();showZoom();

// ---------- phone: bottom toolbar, pull-up sheet, More, finger taps ----------
// Tapping the tool already in use pulls its sheet up (or puts it away); picking another tool only switches.
$('strip').addEventListener('click',e=>{
  const b=e.target.closest('[data-tool],[data-atool],#sculptBtn');
  if(!b||!phone()||![...$('strip').children].includes(b))return;
  const away=AWAY.includes(shown);
  if(b.getAttribute('aria-pressed')!=='true'){if(away&&b.dataset.atool)showPage(toolPage());return;}
  // the tool in use: show its settings, or put the sheet away if they are already showing
  e.stopPropagation();
  if(folded()){if(away)showPage(toolPage());fold(false);}else if(away)showPage(toolPage());else fold(true);
},true);
$('moreBtn').onclick=()=>{
  if(shown==='More'&&!folded())fold(true);else showPage('More');
};
// the More page stands in for buttons that have no room on a phone
for(const b of document.querySelectorAll('[data-proxy]'))b.onclick=()=>{
  const k=b.dataset.proxy;
  if(k==='pan')setTool('pan');else if(k==='view1')setView(!single);else $(k).click();
};
// the sheet's handle: drag to resize, tap to switch between half and full height, drag down to put away
let grabbing=null;
$('grab').onpointerdown=e=>{grabbing={y:e.clientY,h:$('side').offsetHeight,moved:false};$('grab').setPointerCapture(e.pointerId);};
$('grab').onpointermove=e=>{if(!grabbing)return;const dy=e.clientY-grabbing.y;if(Math.abs(dy)>6)grabbing.moved=true;if(grabbing.moved)sizeSheet(grabbing.h-dy);};
$('grab').onpointerup=$('grab').onpointercancel=()=>{
  if(!grabbing)return;const g=grabbing,half=sheetHalf(),most=sheetMost();grabbing=null;
  // a tap switches between the low sheet and full height; a drag settles on whichever is nearer
  const low=Math.min(peekH(),most);
  if(!g.moved){if(peeking||sheetH<most-10)sizeSheet(most);else{peeking=true;sizeSheet();}}
  else if(sheetH<Math.max(low*0.6,110)){sheetH=half;fold(true);}
  else if(Math.abs(sheetH-low)<Math.abs(sheetH-most)){peeking=true;sizeSheet();}else sizeSheet(most);
};
// Two-finger tap undoes, three-finger tap redoes: all fingers down and up within 0.4 s, none moving more
// than 12 pixels (so a pinch or a drag is never taken for a tap). The small zoom the fingers made is put back.
const taps={at:new Map(),most:0,t0:0,moved:false,zoom:0,pan:[0,0]};
for(const c of [cv,$('ac')]){
  c.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||performance.now()-penAt<1000)return;
    if(taps.at.size&&performance.now()-taps.t0>2000)taps.at.clear(); // a finger whose lift was never seen
    if(!taps.at.size)Object.assign(taps,{most:0,t0:performance.now(),moved:false,zoom:aperOn()?val('azoom'):val('zoom'),pan:[panX,panY]});
    taps.at.set(e.pointerId,[e.clientX,e.clientY]);taps.most=Math.max(taps.most,taps.at.size);
  },true);
  c.addEventListener('pointermove',e=>{const s=taps.at.get(e.pointerId);if(s&&Math.hypot(e.clientX-s[0],e.clientY-s[1])>12)taps.moved=true;},true);
  const up=e=>{
    if(!taps.at.delete(e.pointerId)||taps.at.size)return;
    if(e.type!=='pointerup'||taps.most<2||taps.moved||performance.now()-taps.t0>400)return;
    if(aperOn()){setSlider('azoom',taps.zoom);$('azoom').dispatchEvent(new Event('input'));}else{[panX,panY]=taps.pan;setSlider('zoom',taps.zoom);}
    const two=taps.most===2;$(two?'undo':'redo').click();say(two?'Undone (two-finger tap)':'Redone (three-finger tap)');
  };
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
}
$('moreBtn').title='Menu: new, your designs, open, clear, explore and other settings';
// the panel starts put away
if(phone()||!panelOpen)fold(true);else sizeSheet();
// A drag is not a click, but letting go of one sends a click all the same. dragNoClick(el), called as a drag inside el ends, drops
// that one click. A new press means the next click is a real one, whenever it comes (no waiting time to guess at).
var dragLeft=null;
function dragNoClick(el){dragLeft=el;}
addEventListener('pointerdown',()=>{dragLeft=null;},true);
addEventListener('click',e=>{
  if(!dragLeft||!e.detail)return;   // (detail 0: a key or the page itself, never the end of a drag)
  const el=dragLeft;dragLeft=null;if(el.contains(e.target)){e.stopPropagation();e.preventDefault();}
},true);
// Rows that scroll sideways (the repeat cards on narrow windows, the paint tools in the sheet) also scroll by dragging them
// with the mouse (owner, 2026-12-11); fingers already do. A drag past a few pixels is not a click on the card under it.
function dragScroll(el){
  let d=null;
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button||el.scrollWidth<=el.clientWidth+1)return;d={x:e.clientX,s:el.scrollLeft,moved:false,id:e.pointerId};});
  el.addEventListener('pointermove',e=>{if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.x;
    if(!d.moved&&Math.abs(dx)>5){d.moved=true;el.setPointerCapture(d.id);el.style.cursor='grabbing';}
    if(d.moved){el.scrollLeft=d.s-dx;e.preventDefault();}});
  const end=e=>{if(!d||e.pointerId!==d.id)return;const moved=d.moved;d=null;el.style.cursor='';
    if(moved)dragNoClick(el);};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('dragstart',e=>e.preventDefault());
}
for(const el of document.querySelectorAll('#symCards .cards,#paintTools'))dragScroll(el);
