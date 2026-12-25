// ---------- paint panel (paint update P3) ----------
// A slim column of paint tools beside the strip (#paintTools), a bar with the settings of the tool in hand (#paintBar),
// a colour picker that opens from the colour dot (#colourPop), and palettes in the panel (page Draw, titled Colours).
// On phones the column and the bar move into the sheet, above the palettes. Code above calls some of these while the
// page starts, so they are function declarations that only use $() and their own literals.
function isShape(t){return t==='line'||t==='rect'||t==='ellipse'||t==='free'||t==='tri'||t==='ngon'||t==='star'||t==='round'||t==='poly';}
var lastShape='line';
// Brush styles (P4): Smooth and Soft are the pencil (Soft adds a soft edge), Speckle is the old spray. The Brush button
// goes back to the last one used.
var brushStyle='smooth',lastBrush='pencil';
function isBrush(t){return t==='pencil'||t==='spray'||isMagic(t);}
function isMagic(t){return t==='vine'||t==='pattern';}
var lastMagic='vine';
// the bar shows only what the tool in hand uses
var fillKind='plain';  // Fill: 'plain' or 'gradient' (P6)
function syncPaintBar(){
  const t=paintTool,names={pencil:'Brush',spray:'Brush',vine:'Brush',pattern:'Brush',line:'Shapes',rect:'Shapes',ellipse:'Shapes',free:'Shapes',tri:'Shapes',ngon:'Shapes',star:'Shapes',round:'Shapes',poly:'Shapes',stamp:'Stamp',text:'Text',fill:'Fill',erase:'Eraser',pick:'Pick colour',select:'Select',thread:'Follow the thread'};
  const hints={text:'Click the tile and type: the words repeat with it',fill:fillKind==='gradient'?(innerMaps().length>1?'Press in an area and drag outwards: the colours spread from the middle, so the mirrors stay true'
    :'Press in an area and drag the way the colours should run'):'Fills an area of one tile, stopping at your lines',pick:'Click the pattern to take its colour',thread:'Tap a painted line: everything it joins lights up, and you see whether it loops or goes on forever',vine:'Draw a line and leaves grow along it',pattern:'Draw a line and your piece repeats along it',free:'Draw round a shape: it closes when you let go',tri:'Drag corner to corner. Shift: as wide as it is tall',round:'Drag corner to corner. Shift: a square',ngon:'Drag out from the middle to a corner. Shift: turns in small steps',star:'Drag out from the middle to a point. Shift: turns in small steps',
    poly:'Click each corner, then the first one again to finish (or Enter). Backspace: one back. Esc: drop',
    select:paintLayer()===0?'Click a tile to pick its Old painting, then drag to move it, a corner to resize, the round handle to turn'
      :selBy==='lasso'?'Draw round the strokes to pick them, then drag to move, a corner to resize, the round handle to turn'
      :'Click a stroke to pick it (Shift adds more). Drag to move; corners resize, side handles slant, the round one turns'};
  if(isShape(t))lastShape=t;if(isBrush(t))lastBrush=t;if(isMagic(t))lastMagic=t;
  $('paintName').textContent=names[t]||'';
  $('shapeSeg').hidden=!isShape(t);$('filledRow').hidden=!isShape(t)||t==='line';
  $('sidesRow').hidden=t!=='ngon';$('pointsRow').hidden=t!=='star';$('cornerRow').hidden=t!=='round';
  $('stampSeg').hidden=t!=='stamp';$('penRow').hidden=t==='fill'||t==='pick'||t==='select'||t==='thread';
  $('textSeg').hidden=t!=='text';$('textSpaceRow').hidden=t!=='text';
  $('selSeg').hidden=t!=='select';$('selDel').hidden=t!=='select';$('selClip').hidden=t!=='select';syncSelBar();if(t!=='select'){$('selBrush').hidden=true;$('selGrad').hidden=true;$('selText').hidden=true;}
  $('modeSeg').hidden=!(G&&G.fixed)||t==='text'||t==='pick'||t==='select'||t==='thread';for(const b of document.querySelectorAll('[data-pmode]'))pressed(b,b.dataset.pmode===paintMode);  // exact shapes (02d)
  $('brushSeg').hidden=!isBrush(t);$('opRow').hidden=t==='stamp'||t==='pick'||t==='select'||t==='thread';
  $('softRow').hidden=!(t==='pencil'&&brushStyle==='soft');$('esoftRow').hidden=t!=='erase';
  $('gradBox').hidden=!(t==='fill'&&fillKind==='gradient');syncFx();showMagicBox();
  $('fillSeg').hidden=t!=='fill';$('tolRow').hidden=t!=='fill';$('gradBtn').hidden=!(t==='fill'&&fillKind==='gradient');
  for(const b of document.querySelectorAll('[data-fill]'))pressed(b,b.dataset.fill===fillKind);showGrad();
  $('densityRow').hidden=t!=='spray';$('steadyRow').hidden=t!=='pencil'&&t!=='erase'&&!isMagic(t);
  for(const b of document.querySelectorAll('[data-brush]'))pressed(b,t==='pencil'&&b.dataset.brush===brushStyle);
  pressed($('brushBtn'),isBrush(t));$('magicSeg').hidden=!isMagic(t);pressed($('magicBtn'),isMagic(t));syncBrushRow();
  const hint=t==='pattern'&&ownStamp()?'Click to place it. Drag as you place it to turn it.':hints[t]||'';$('paintHint').hidden=!hint;$('paintHint').dataset.base=hint;$('paintHint').textContent=hint+(t==='select'?selGroupHint():'');
  $('inkBtn').hidden=t==='erase'||t==='pick'||t==='select';
  pressed($('shapesBtn'),isShape(t));
  for(const b of document.querySelectorAll('[data-stamp]'))pressed(b,b.dataset.stamp===$('stampKind').value);
  $('inkRecent').hidden=$('inkBtn').hidden;if(popLent)syncPopBtns();
  if(t==='erase'||t==='pick'||t==='select')colourPop(false);
  if(ringReady)ringSync();
}
var ringReady=false;  // true once the hot ring (39) is there
// the column and the bar float beside the strip while painting (phones: they sit in the sheet instead)
function syncPaintDock(){
  // (P13: in the aperiodic editor, while doodling with the Colours page shown)
  const aper=!!document.body.dataset.aper,on=aper?aperDoodling():tool==='paint'&&shown==='Draw',inSheet=phone();
  // R1: on a computer the paint tools sit in the strip and stay there
  for(const id of ['paintTools','paintBar']){const off=inSheet||id==='paintTools'?false:!on;if($(id).hidden!==off)$(id).hidden=off;}
  syncSculptBar();
  if(!on){colourPop(false);if(popLent){galOpen(false);for(const k of ['fx','layers','magic'])popOpen(k,false);}}
  if(ringReady)ringSync();
}
function placePaintDock(){
  const page=document.querySelector('[data-page="Draw"]'),inSheet=phone();
  if(inSheet&&$('paintTools').parentNode!==page)page.prepend($('paintTools'),$('paintBar'));
  else if(!inSheet&&$('paintTools').parentNode!==$('strip')){$('patternBtn').before($('paintTools'));$('side').before($('paintBar'));}
  syncPaintDock();
}
// the colour dot, and the colour picker it opens
function showInk(){const rb=$('rainbow').checked;$('inkDot').classList.toggle('rainbow',rb);$('inkDot').style.background=rb?'':inkLook(ink);
  const r=$('rainbowSw');if(r)pressed(r,rb);showGrad();if(phoneReady)phoneSync();if(ringReady)ringSync();}
// the gradient's two colours, beside the colour dot while Fill is set to Gradient
function showGrad(){showGradBox();}
function colourPop(open){
  const p=$('colourPop');if(open===undefined)open=p.hidden;
  if(p.hidden===!open)return;p.hidden=!open;pressed($('inkBtn'),open);if(open)paintPicker();
  if(popLent)colourPopLend(open);
  if(open&&!phone())popPlace(p,$('inkBtn'));else p.style.maxHeight='';
}
// a colour chosen from a palette or the picker ends rainbow ink
function chooseInk(c){$('rainbow').checked=false;setInk(c);gradTakesInk(c);}
function rainbowSwatch(){
  const b=document.createElement('button');b.id='rainbowSw';b.className='sw rainbow tiles-only';b.title='Rainbow ink: the colour changes along the line. Press again to stop';
  b.setAttribute('aria-label','Rainbow ink');b.onclick=()=>{$('rainbow').checked=!$('rainbow').checked;showInk();};return b;
}
// ready palettes (the tile colours' own palette is #tileInks, made by showTileInks)
const PALETTES={
  ink:['#15161c','#3a3d45','#6b6f78','#a7abb3','#d9dbe0','#ffffff','#fbf7ee','#efe6d2','#5b3a29','#1f2f4a'],
  bright:['#e63946','#f77f00','#fcbf49','#06d6a0','#2a9d8f','#2e86de','#118ab2','#6a4c93','#ff5d8f','#ffd60a'],
  soft:['#ffd1dc','#ffe5b4','#fff1b8','#d4f0c4','#c9f2e7','#c1e1f5','#d7c9f2','#e8dff5','#f7c6c7','#fde2e4'],
  earth:['#3e2c23','#6b4226','#a0522d','#b7472a','#c68642','#e0ac69','#d4a373','#8a9a5b','#556b2f','#7d5a50'],
  night:['#ff2e92','#ff7a1a','#ffe14d','#9dff3c','#22e6ff','#4d7cff','#b14dff','#ff5cf0','#7dffd8','#ffffff'],
  // P10: picking one of these also turns on Metallic
  metal:['#d4a62a','#f0c75e','#b8bcc4','#e3e6ea','#c0703a','#e0a080','#a97142','#7c8a96','#4a5560','#e8b4b8']};
for(const el of document.querySelectorAll('[data-pal]')){
  el.append(...PALETTES[el.dataset.pal].map(swatch));
  if(el.dataset.pal==='bright')el.append(rainbowSwatch());
}
document.querySelectorAll('[data-stamp]').forEach(b=>b.onclick=()=>{$('stampKind').value=b.dataset.stamp;syncPaintBar();});
document.querySelectorAll('[data-fill]').forEach(b=>b.onclick=()=>{fillKind=b.dataset.fill;setPaintTool('fill');});
// swap the gradient's colours: the colour now in use becomes the one used before
// (with the panel away it opens the colours, with the Gradient box at the top)
$('gradBtn').onclick=()=>{if(!phone()&&folded())colourPop();else gradReverse();};
$('brushBtn').onclick=()=>setPaintTool(lastBrush);
// exact shapes (02d): where a stroke goes. Remembered ('monotile-paintmode'); changes new strokes only
function setPaintMode(m){paintMode=m;try{localStorage.setItem('monotile-paintmode',m);}catch(e){}syncPaintBar();say(PMODE_SAY[m]);}
const PMODE_SAY={i:'Inside: a stroke stays on the shape it starts on, and shows on every shape of that kind.',f:'Flow: a stroke runs across every shape it passes over, and shows on every shape of each kind.',
  m:'Matching: a stroke runs across every shape it passes, and shows only on shapes of the same kind facing the same way, so a line carries on across every edge.',s:'Spin: a stroke runs across every shape it passes and is turned all the way round the turning points of the pattern (sixths or quarters), like a kaleidoscope without mirrors.'};
document.querySelectorAll('[data-pmode]').forEach(b=>b.onclick=()=>setPaintMode(b.dataset.pmode));
document.querySelectorAll('[data-brush]').forEach(b=>b.onclick=()=>{brushStyle=b.dataset.brush;setPaintTool('pencil');});
$('magicBtn').onclick=()=>setPaintTool(lastMagic);
$('shapesBtn').onclick=()=>setPaintTool(isShape(paintTool)?paintTool:lastShape);
$('inkBtn').onclick=()=>colourPop();
$('popClose').onclick=()=>colourPop(false);
$('dropper').onclick=()=>{colourPop(false);setPaintTool('pick');};
// pressing anywhere else (the pattern included) closes the picker
addEventListener('pointerdown',e=>{if(!$('colourPop').hidden&&!e.target.closest('#colourPop,#inkBtn,#ringHub,#gradBtn,#pbInk,#ask'))colourPop(false);},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('colourPop').hidden)colourPop(false);});
// The cursor shows the brush at its true size (Speckle: where dots can land; Soft: a faint ring where the softness fades out;
// Steadiness: the brush on its string). Faint ghosts on the other copies of the tile (and its mirror images inside the
// tile, in kaleidoscopes) show where the same paint lands. Called by draw() while painting.
const GHOSTS_MAX=600;
function paintCursor(c,M,W,H){
  if(spBallOn()&&hover&&!drag&&spBallOutside(hover))return;   // (outside the ball a press turns it: no brush ring)
  const spdWas=spdRefTmp;try{paintCursor1(c,M,W,H);}finally{spdRefTmp=spdWas;}
}
function paintCursor1(c,M,W,H){
  if(paintTool==='text')return;   // (the text cursor shows)
  const t=paintTool,steady=drag&&drag.kind==='draw'&&drag.lead&&val('steady')>0&&(t==='pencil'||t==='erase');
  const sizing=drag&&drag.kind==='size',at=sizing?drag.at:steady?P(drag.M,...drag.lead):hover,bp=Math.max(1,val('pen')*bu()*M.s*pressure);
  if(spiral.kind==='disc'&&spiralOn())spdRefTmp=at;   // (the disc: the ring and the ghosts are the places nearest the brush)
  const r=t==='spray'?2*bp:t==='stamp'||ownStamp()?Math.max(8,val('pen')*bu()*M.s*3.5):t==='fill'||t==='pick'||t==='thread'?4:Math.max(1.5,bp/2);
  const sf=t==='erase'?val('esoft')/100:t==='pencil'&&brushStyle==='soft'?val('soft')/100:0;
  // (the ball: the ring is a circle in the tangent window, drawn where it lies on the ball, so it squashes towards the rim)
  const ring=(p,rad)=>{
    if(spBallOn()&&!sizing&&!(spiral.kind==='disc'&&rad<0.1*spPar().sc)){const g0=toGrid(...at),det=M.a*M.d-M.b*M.c;
      if(spiral.kind==='solid'){solidRing(p,g0,M,det,rad);return;}
      for(let i=0;i<=48;i++){const t=i*Math.PI/24,x=rad*Math.cos(t),y=rad*Math.sin(t),q=spiralFrom(g0[0]+(M.d*x-M.c*y)/det,g0[1]+(-M.b*x+M.a*y)/det);i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]);}
      p.closePath();return;}
    p.moveTo(at[0]+rad,at[1]);p.arc(at[0],at[1],rad,0,2*Math.PI);};
  const look=(p,dash,a)=>{c.setLineDash([]);c.strokeStyle=`rgba(0,0,0,${0.45*a})`;c.lineWidth=3;c.stroke(p);
    c.setLineDash(dash);c.strokeStyle=`rgba(255,255,255,${a})`;c.lineWidth=1.5;c.stroke(p);c.setLineDash([]);};
  // ghosts first, under the brush
  if(guides&&$('ghosts').checked&&t!=='pick'&&!(G.strip&&!single&&!stripShown(ownerAt(...toGrid(...at))))){   // (a strip: ghosts only while pointing at the tile that is shown)
    const g=toGrid(...at),o=ownerAt(g[0],g[1]),local=ap(inv(o.t),g[0],g[1]),Js=innerMaps(),p=new Path2D();let n=0;
    const items=single?shapes().map((_,s)=>({s,g:I})):instancesSeen(M,W,H),spv=spiralOn(),cell=spv?spCellFn():null,c0=spv?cell(at[0],at[1]):1,seen=spv?new Set():null;
    const gt0=performance.now();
    outer:for(const pass of spv&&spiral.kind==='disc'?[0,1]:[0])for(const it of items){if(it.s!==o.s)continue;
      if(pass&&spv&&spiral.kind==="disc"&&performance.now()-gt0>5)break;   // (the disc: the way back of each copy costs, so the ghosts get 8 ms a frame)
      for(const J of Js){const Lq=ap(it.g,...ap(J,...local));
       for(const q of spv&&spiral.kind==='disc'?spdGhostQs(Lq,at,pass):[PT(M,...Lq)]){
        if(Math.abs(q[0]-at[0])<1&&Math.abs(q[1]-at[1])<1)continue;
        // (the Spiral view: a ring is as big there as the brush is, so it grows and shrinks with the cells; none on a tile under 12 px, and each place once)
        const rq=spv?r*cell(q[0],q[1])/c0:r;
        if(spv&&(!(rq>=1.2)||cell(q[0],q[1])*spTileEdge()<SP_TILE_MIN||!(rq<W)))continue;
        if(q[0]<-rq||q[1]<-rq||q[0]>W+rq||q[1]>H+rq)continue;
        if(spv){const k=Math.round(q[0]*2)+','+Math.round(q[1]*2);if(seen.has(k))continue;seen.add(k);}
        if(++n>GHOSTS_MAX)break outer;p.moveTo(q[0]+rq,q[1]);p.arc(q[0],q[1],rq,0,2*Math.PI);}}}
    if(n&&n<=GHOSTS_MAX)look(p,[],0.5);
    paintCursor.ghosts=n<=GHOSTS_MAX?n:0;
  }else paintCursor.ghosts=0;
  dotsPaint(c,M);
  paintCursor.r=r;  // read by the checks
  const p=new Path2D();ring(p,r);look(p,[5,4],1);
  // Pick: a dot beside the pointer shows the colour a click would take (P6)
  if(t==='pick'&&!drag){const col=pickAt(toGrid(...at)),x=at[0]+20,y=at[1]-20;paintCursor.picked=col;
    c.beginPath();c.arc(x,y,12,0,2*Math.PI);c.fillStyle='#ffffff';c.fill();c.fillStyle=inkLook(col);c.fill();
    c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.45)';c.stroke();c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke();}
  if(sf>0){const q=new Path2D();ring(q,r*(1+sf));look(q,[2,4],0.6);}
  if(steady){const q=new Path2D();q.moveTo(...at);q.lineTo(...hover);look(q,[2,3],0.8);}
  // P9j: resizing with Ctrl held: the ring stays where the press began, with the size written beside it
  if(sizing){const txt=val('pen').toFixed(1),x=at[0]+r+10,y=at[1]+5;c.font='bold 15px system-ui,sans-serif';c.lineWidth=4;c.strokeStyle='rgba(0,0,0,.55)';
    c.strokeText(txt,x,y);c.fillStyle='#fff';c.fillText(txt,x,y);}
}
// ----- recent colours are kept on this device (P6), and My palettes: recent colours kept as a palette of your own
const inkOk=c=>typeof c==='string'&&/^#[0-9a-f]{6}([0-9a-f]{2})?$/.test(c);
try{const r=JSON.parse(localStorage.getItem('monotile-recent')||'[]');if(Array.isArray(r))recent=r.filter(inkOk).slice(0,10);}catch(e){}
showRecent();
const MY_PALS_MAX=20;
function myPals(){try{const p=JSON.parse(localStorage.getItem('monotile-palettes')||'[]');
  return Array.isArray(p)?p.filter(x=>x&&typeof x.name==='string'&&Array.isArray(x.cs)&&x.cs.length&&x.cs.every(inkOk)).slice(0,MY_PALS_MAX):[];}catch(e){return [];}}
function keepPals(p){try{localStorage.setItem('monotile-palettes',JSON.stringify(p));}catch(e){say('Your palettes could not be kept (this browser has no room).');}showPals();}
function showPals(){
  const p=myPals(),box=$('myPals');box.replaceChildren();
  if(p.length){const h=document.createElement('h3');h.textContent='My palettes';box.append(h);}
  p.forEach((x,i)=>{
    const row=document.createElement('div');row.className='myPal';
    const nm=document.createElement('span');nm.className='nm';nm.textContent=x.name;nm.title='Double-click to rename';
    const del=document.createElement('button');del.className='b del';del.innerHTML='<svg class="ic"><use href="#i-x"/></svg>';
    del.title='Delete this palette (asks first)';del.setAttribute('aria-label','Delete '+x.name);
    del.onclick=()=>ask(`Delete the palette "${x.name}"?`,()=>{const q=myPals();q.splice(i,1);keepPals(q);},null,['Delete','Keep it'],true);
    nm.ondblclick=()=>{const inp=document.createElement('input');inp.value=x.name;inp.maxLength=40;inp.setAttribute('aria-label','Palette name');
      nm.replaceChildren(inp);inp.focus();inp.select();let done=false;
      const end=keep=>{if(done)return;done=true;const v=inp.value.trim();if(keep&&v&&v!==x.name){const q=myPals();if(q[i])q[i].name=v;keepPals(q);}else showPals();};
      inp.onkeydown=k=>{if(k.key==='Enter')end(true);else if(k.key==='Escape')end(false);k.stopPropagation();};inp.onblur=()=>end(true);};
    const shr=document.createElement('button');shr.className='b';shr.dataset.share='palette';shr.textContent='Share';shr.title='Copy a link that gives this palette to someone else';shr.onclick=()=>shareCode('palette',x.name,{cs:x.cs});
    row.append(nm,shr,del);const sw=document.createElement('div');sw.className='pal';sw.append(...x.cs.map(swatch));box.append(row,sw);
  });
  $('savePal').disabled=!recent.length;
}
$('savePal').onclick=()=>{
  const p=myPals();if(!recent.length){say('Paint with a few colours first: your recent colours become the palette.');return;}
  if(p.some(x=>x.cs.join()===recent.join())){say('You already have a palette with these colours.');return;}
  if(p.length>=MY_PALS_MAX){say('That is the most palettes you can keep ('+MY_PALS_MAX+'). Delete one first.');return;}
  const used=new Set(p.map(x=>x.name));let n=p.length+1;while(used.has('My colours '+n))n++;
  p.push({name:'My colours '+n,cs:recent.slice()});keepPals(p);say('Kept as "My colours '+n+'". Double-click its name to rename it.');
};
showPals();
matchMedia('(max-width:700px)').addEventListener('change',placePaintDock);
placePaintDock();syncPaintBar();showInk();
// Select (P7): Tap or Lasso, and Delete
document.querySelectorAll('[data-selby]').forEach(b=>b.onclick=()=>{selBy=b.dataset.selby;syncPaintBar();});
$('selDel').onclick=()=>selDelete();$('selCut').onclick=()=>cutNow();$('selCopy').onclick=()=>copyNow();$('selPaste').onclick=()=>pasteNow();$('selDup').onclick=()=>dupNow();

// P8: Hold to straighten, remembered
keepSwitch('straighten','monotile-straighten');

// ---------- P10: colour effects and night tiles ----------
// Flat, Neon (with glow strength) or Metallic (with shine) for the brushes, speckle, shapes, stamps and magic brushes.
// Picking Neon turns on night tiles (darker tiles, so the glow shows), which can be switched off again.
function fxTool(t){return t!=='erase'&&t!=='fill'&&t!=='pick'&&t!=='select'&&t!=='thread';}
function syncFx(){
  const t=paintTool,on=fxTool(t);$('fxBox').hidden=!on;$('fxRow').hidden=!on||paintFx==='flat';$('fxcRow').hidden=!on||paintFx!=='neon';
  for(const b of document.querySelectorAll('[data-fx]'))pressed(b,b.dataset.fx===paintFx);
  if(popLent)syncPopBtns();
  const lab=$('fxRow').querySelector('span');if(lab)lab.textContent=paintFx==='metal'?'Shine':'Glow';
}
function setFx(v){
  const n=$(aperOn()?'anight':'night');
  if(v==='neon'&&paintFx!=='neon'&&!n.checked&&!setFx.asked){setFx.asked=true;n.checked=true;n.onchange();say('Night tiles are on, so the glow shows. Switch them off under Tile colours, top left.');}
  paintFx=v;syncFx();if(ringReady)ringSync();textFxChanged();
}
document.querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>setFx(b.dataset.fx));
document.querySelectorAll('[data-pal="metal"] button').forEach(b=>b.addEventListener('click',()=>{if(paintFx!=='metal')setFx('metal');}));
function nightChanged(){cache=null;if(typeof reps!=='undefined')artVer++;autosave();redraw();}
$('night').onchange=nightChanged;
keepSwitch('nightKeep','monotile-nightkeep',()=>autosave());
