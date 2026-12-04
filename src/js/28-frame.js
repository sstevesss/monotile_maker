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
function syncControls(){
  if(!S)return;
  for(const b of document.querySelectorAll('[data-sym]'))pressed(b,b.dataset.sym===S.sym);
  const i=GRID.sizes.indexOf(S.N);
  for(const b of document.querySelectorAll('[data-detail]')){
    pressed(b,+b.dataset.detail===i);
    const t=`${GRID.sizes[+b.dataset.detail]} ${GRID.cells} along each side of the repeat. Finer is smoother but slower`;if(b.title!==t)b.title=t;
  }
}
// Aperiodic tilings as picture cards
function syncAkind(){for(const b of document.querySelectorAll('[data-akind]'))pressed(b,b.dataset.akind===$('akind').value);}
document.querySelectorAll('[data-akind]').forEach(b=>{b.title=b.textContent.trim();b.onclick=()=>{if($('akind').value!==b.dataset.akind){$('akind').value=b.dataset.akind;$('akind').onchange();}syncAkind();};});
syncAkind();
for(const [side,tip] of [['one','Shape the side marked with one arrow'],['two','Shape the side marked with two arrows']])document.querySelector(`[data-side=${side}]`).title=tip;
// zoom, shown as a percentage of the usual size
function aperOn(){return !!document.body.dataset.aper;}
function showZoom(){const t=Math.round(aperOn()?val('azoom')/26*100:val('zoom')/32*100)+'%',el=$('zoomPct');if(el.textContent!==t)el.textContent=t;}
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
// keys that work in every mode
$('help').onclick=()=>$('keys').showModal();
addEventListener('keydown',e=>{
  const t=e.target;
  if(e.key==='Escape'&&asking){answer(false);return;}
  if(e.ctrlKey||e.metaKey||e.altKey||t.type==='number'||t.type==='text'||t.tagName==='SELECT'||$('keys').open||!$('breed').hidden)return;
  if(e.key==='?'){e.preventDefault();$('keys').showModal();}
  else if(e.key==='g'||e.key==='G')toggleGuides();
  else if(e.key==='+'||e.key==='=')zoomBy(1.25);
  else if(e.key==='-'||e.key==='_')zoomBy(0.8);
  else if(e.key==='0')$('view').click();
});
// the panel follows the editor when switching between the tile editor and the aperiodic one
new MutationObserver(()=>{syncPage();showZoom();pressed($('guides'),aperOn()?!$('alines').checked:!guides);}).observe(document.body,{attributes:true,attributeFilter:['data-aper']});
syncPage();syncControls();showZoom();
