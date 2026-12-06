// ---------- paint panel (paint update P3) ----------
// A slim column of paint tools beside the strip (#paintTools), a bar with the settings of the tool in hand (#paintBar),
// a colour picker that opens from the colour dot (#colourPop), and palettes in the panel (page Draw, titled Colours).
// On phones the column and the bar move into the sheet, above the palettes. Code above calls some of these while the
// page starts, so they are function declarations that only use $() and their own literals.
function isShape(t){return t==='line'||t==='rect'||t==='ellipse';}
var lastShape='line';
// the bar shows only what the tool in hand uses
function syncPaintBar(){
  const t=paintTool,names={pencil:'Brush',spray:'Spray',line:'Shapes',rect:'Shapes',ellipse:'Shapes',stamp:'Stamp',fill:'Fill',erase:'Eraser',pick:'Pick colour'};
  const hints={fill:'Fills an area of one tile, stopping at your lines',pick:'Click the pattern to take its colour'};
  if(isShape(t))lastShape=t;
  $('paintName').textContent=names[t]||'';
  $('shapeSeg').hidden=!isShape(t);$('filledRow').hidden=t!=='rect'&&t!=='ellipse';
  $('stampSeg').hidden=t!=='stamp';$('penRow').hidden=t==='fill'||t==='pick';
  $('paintHint').hidden=!hints[t];$('paintHint').textContent=hints[t]||'';
  $('inkBtn').hidden=t==='erase'||t==='pick';
  pressed($('shapesBtn'),isShape(t));
  for(const b of document.querySelectorAll('[data-stamp]'))pressed(b,b.dataset.stamp===$('stampKind').value);
  if(t==='erase'||t==='pick')colourPop(false);
}
// the column and the bar float beside the strip while painting (phones: they sit in the sheet instead)
function syncPaintDock(){
  const on=tool==='paint'&&shown==='Draw'&&!document.body.dataset.aper,inSheet=phone();
  for(const id of ['paintTools','paintBar']){const off=inSheet?false:!on;if($(id).hidden!==off)$(id).hidden=off;}
  if(!on)colourPop(false);
}
function placePaintDock(){
  const page=document.querySelector('[data-page="Draw"]'),inSheet=phone();
  if(inSheet&&$('paintTools').parentNode!==page)page.prepend($('paintTools'),$('paintBar'));
  else if(!inSheet&&$('paintTools').parentNode===page)$('side').before($('paintTools'),$('paintBar'));
  syncPaintDock();
}
// the colour dot, and the colour picker it opens
function showInk(){const rb=$('rainbow').checked;$('inkDot').classList.toggle('rainbow',rb);$('inkDot').style.background=rb?'':inkLook(ink);
  const r=$('rainbowSw');if(r)pressed(r,rb);}
function colourPop(open){
  const p=$('colourPop');if(open===undefined)open=p.hidden;
  if(p.hidden===!open)return;p.hidden=!open;pressed($('inkBtn'),open);
  if(open&&!phone()){const r=$('inkBtn').getBoundingClientRect();p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-8,r.left-12))+'px';p.style.top=(r.bottom+8)+'px';}
}
// a colour chosen from a palette or the picker ends rainbow ink
function chooseInk(c){$('rainbow').checked=false;setInk(c);}
function rainbowSwatch(){
  const b=document.createElement('button');b.id='rainbowSw';b.className='sw rainbow';b.title='Rainbow ink: the colour changes along the line. Press again to stop';
  b.setAttribute('aria-label','Rainbow ink');b.onclick=()=>{$('rainbow').checked=!$('rainbow').checked;showInk();};return b;
}
// ready palettes (the tile colours' own palette is #tileInks, made by showTileInks)
const PALETTES={
  ink:['#15161c','#3a3d45','#6b6f78','#a7abb3','#d9dbe0','#ffffff','#fbf7ee','#efe6d2','#5b3a29','#1f2f4a'],
  bright:['#e63946','#f77f00','#fcbf49','#06d6a0','#2a9d8f','#2e86de','#118ab2','#6a4c93','#ff5d8f','#ffd60a'],
  soft:['#ffd1dc','#ffe5b4','#fff1b8','#d4f0c4','#c9f2e7','#c1e1f5','#d7c9f2','#e8dff5','#f7c6c7','#fde2e4'],
  earth:['#3e2c23','#6b4226','#a0522d','#b7472a','#c68642','#e0ac69','#d4a373','#8a9a5b','#556b2f','#7d5a50'],
  night:['#ff2e92','#ff7a1a','#ffe14d','#9dff3c','#22e6ff','#4d7cff','#b14dff','#ff5cf0','#7dffd8','#ffffff']};
for(const el of document.querySelectorAll('[data-pal]')){
  el.append(...PALETTES[el.dataset.pal].map(swatch));
  if(el.dataset.pal==='bright')el.append(rainbowSwatch());
}
document.querySelectorAll('[data-stamp]').forEach(b=>b.onclick=()=>{$('stampKind').value=b.dataset.stamp;syncPaintBar();});
$('shapesBtn').onclick=()=>setPaintTool(isShape(paintTool)?paintTool:lastShape);
$('inkBtn').onclick=()=>colourPop();
$('popClose').onclick=()=>colourPop(false);
$('dropper').onclick=()=>{colourPop(false);setPaintTool('pick');};
// pressing anywhere else (the pattern included) closes the picker
addEventListener('pointerdown',e=>{if(!$('colourPop').hidden&&!e.target.closest('#colourPop,#inkBtn'))colourPop(false);},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('colourPop').hidden)colourPop(false);});
matchMedia('(max-width:700px)').addEventListener('change',placePaintDock);
placePaintDock();syncPaintBar();showInk();
