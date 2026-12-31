// ---------- R1 batch 3: every tool on the strip, and a settings bar for sculpting ----------
// On a computer the strip holds Push, Grow, Carve and Curves (buttons [data-st]), then the paint tools (#paintTools,
// moved in by placePaintDock), then Pattern and Explore. The Sculpt and Paint buttons are for phones (.phone-only).
// Picking a paint tool from the strip also switches to painting. #sculptBar, at the top like #paintBar, holds the
// sculpt settings while Push, Grow or Carve is in hand; on phones they go back to the Sculpt page.
const STRIP_SCULPT=[['push','Push','Push: drag an edge or area of the tile; every copy follows'],['add','Grow','Grow: brush outwards from inside a tile to make it bigger'],
  ['remove','Carve','Carve: brush over a tile to take that part away'],['curve','Curves','Curves: smooth edges with points and handles you drag']];
{
  const first=$('strip').firstElementChild,sep=document.createElement('span');sep.className='sep tiles-only desk-only';
  for(const [t,name,tip] of STRIP_SCULPT){
    const b=document.createElement('button');b.className='tiles-only desk-only';b.dataset.st=t;b.title=tip;b.setAttribute('aria-pressed',tool===t);
    b.innerHTML=`<svg class="ic"><use href="${SCULPT[t]}"/></svg>${name}`;b.onclick=()=>pickTool(t);first.before(b);
  }
  first.before(sep);
  // the paint tools get their names under the icons
  const NAMES={brushBtn:'Brush',shapesBtn:'Shapes',stamp:'Stamp',text:'Text',fill:'Fill',erase:'Eraser',pick:'Pick',select:'Select',thread:'Thread'};
  for(const b of $('paintTools').children){const n=NAMES[b.id]||NAMES[b.dataset.paint];if(n){const s=document.createElement('span');s.className='tl';s.textContent=n;b.append(s);}}
  const sep2=document.createElement('span');sep2.className='sep tiles-only desk-only';$('patternBtn').before(sep2);
  // a paint tool picked while sculpting switches to painting first
  $('paintTools').addEventListener('click',e=>{if(!e.target.closest('button'))return;
    if(aperOn()){if(document.body.dataset.adraw!=='doodle')document.querySelector('[data-atool=doodle]').click();}else if(tool!=='paint')setTool('paint');},true);
}
// the sculpt settings bar: the same controls as the Sculpt page (moved, not copied, so every id still works)
var sculptMoved=null,curveMoved=null,edgeMoved=null;
{
  sculptMoved=[];const page=document.querySelector('[data-page="Shape"]'),hint=document.createElement('p');hint.id='barHint';

  for(const el of [page.querySelector('[data-slider^="brush|"]'),page.querySelector('[data-slider^="strength|"]'),$('soften')]){
    const ph=document.createComment('sculpt bar');el.before(ph);sculptMoved.push([el,ph]);
  }
  // what the edges do and what a tile may not do: set now and then, so one button for all of it (POPS.rules, 28d)
  const r=document.createElement('button');r.id='rulesBtn';r.innerHTML='Edges and rules <span aria-hidden="true">&#9662;</span>';
  r.title='Smooth or straighten edges, keep tiles in one piece, or go back to the roundest tile';
  $('sculptBar').append(...sculptMoved.map(m=>m[0]),r,hint);
  // Curves (batch 4): while the panel is away its controls are in the bar too
  curveMoved=[$('cSmooth').parentNode,$('cRemove').parentNode,$('cTidy'),$('cLines').closest('label'),$('cCells').closest('label'),$('cLock').closest('label')].map(el=>{
    const ph=document.createComment('curves bar');el.before(ph);return [el,ph];});
  // never-repeating tiles (batch 5): #edgeBar holds the edge and hat settings while Push is in hand and the panel is away
  edgeMoved=[$('ashape').parentNode,$('adel').parentNode,$('ahat').closest('.sl'),document.querySelector('[data-angle]').parentNode].map(el=>{
    const ph=document.createComment('edge bar');el.before(ph);return [el,ph];});
}
const BAR_HINTS={push:'Push: drag an edge or area; every copy follows.',add:'Grow: start inside a tile and drag outwards.',
  remove:'Carve: start inside a tile and drag over it.',
  curve:'Curves: drag a point or handle. Click an edge to add a point, double-click one to remove it. Arrow keys nudge the picked one. With Straight lines on, straight sides stay straight: switch it off to bend one. Hold Alt to drag a corner without the pull.'};
function syncSculptBar(){
  if(!sculptMoved)return;
  const inSheet=phone(),bar=$('sculptBar'),home=sculptMoved.length&&sculptMoved[0][0].parentNode!==bar;
  // phones: the controls live on the Sculpt page; computers: in the bar
  if(inSheet&&!home)for(const [el,ph] of sculptMoved)ph.after(el);
  else if(!inSheet&&home)bar.prepend(...sculptMoved.map(m=>m[0]));
  const inBar=!inSheet&&folded();
  if(inBar!==(curveMoved[0][0].parentNode===bar)){if(inBar)bar.append(...curveMoved.map(m=>m[0]));else for(const [el,ph] of curveMoved)ph.after(el);}
  const eb=$('edgeBar'),eOn=inBar&&aperOn()&&document.body.dataset.adraw==='push';
  if(inBar!==(edgeMoved[0][0].parentNode===eb)){if(inBar)eb.prepend(...edgeMoved.map(m=>m[0]));else for(const [el,ph] of edgeMoved)ph.after(el);}
  if(eb.hidden===eOn)eb.hidden=!eOn;
  bar.classList.toggle('curves',tool==='curve');$('rulesPop').classList.toggle('curves',tool==='curve');
  const on=!inSheet&&!aperOn()&&(tool==='push'||tool==='add'||tool==='remove'||inBar&&tool==='curve');
  if(bar.hidden===on)bar.hidden=!on;if(!on&&!$('rulesPop').hidden)popOpen('rules',false);
  const hint=isLocked()?lockText():BAR_HINTS[tool];if(on&&hint&&$('barHint').textContent!==hint)$('barHint').textContent=hint;
}
placePaintDock();syncSculptBar();
addEventListener('resize',syncSculptBar);
