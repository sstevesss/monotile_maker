// ---------- your own colour mix, the welcome note, starter designs ----------
// Mix from one colour: changing the colour or the kind of mix makes "My mix" the tile colours
function inkPreviews(){if(follows(ink))$('current').style.background=inkLook(ink);showRecent();}
function applyMix(){keepMix(harmony($('mixBase').value,$('mixKind').value));useTheme($('theme').value=MY_MIX);inkPreviews();autosave();redraw();}
$('mixBase').oninput=applyMix;$('mixKind').onchange=applyMix;
$('mixGo').onclick=()=>{
  $('mixBase').value=hslHex(Math.random()*360,0.4+Math.random()*0.3,0.42+Math.random()*0.16);
  $('mixKind').value=pickOne([...$('mixKind').options].map(o=>o.value));applyMix();};
{const was=$('theme').onchange;$('theme').onchange=()=>{was();inkPreviews();};}
// The welcome note shows on a first visit only (no saved work yet). A press elsewhere or a shared link puts it away for now
// (quiet): until something is changed, Escape pressed or one of its three quiet buttons used, a reload is a first visit again.
function hideHello(quiet){if($('hello').hidden)return;$('hello').hidden=true;if(quiet!==true)try{localStorage.setItem('monotile-hello','seen');}catch(e){}}
try{if(!localStorage.getItem('monotile-hello')&&!localStorage.getItem('monotile'))$('hello').hidden=false;}catch(e){}
$('helloOk').onclick=hideHello;
$('helloStarters').onclick=()=>{hideHello();if(document.body.dataset.aper)$('modes').querySelector('[data-mode="1"]').click();openNew();};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#hello'))hideHello(true);},true);
addEventListener('keydown',e=>{if(e.key==='Escape')hideHello();});
// Starter designs (STARTERS, 29a): {name, about, thumb} and either d, a repeating design stored compactly (s as a string of
// 0s and 1s; each cell's map as an index, one or two characters of IDX, into a list of the different maps), or a, a
// never-repeating design as saved, with z, the zoom it looks best at. They open like a file, so Undo brings your tile back.
const IDX='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
// (share links use the same packing: expandDesign is in 31)
function starterSave(st){return {app:'monotile',v:4,mode:st.a?'aperiodic':'tiles',meta:{name:st.name},design:st.a||expandDesign(st.d)};}
function useStarter(st){
  ask(`Replace your tile with the starter design "${st.name}"? Undo brings yours back.`,()=>{
    if(openFile(JSON.stringify(starterSave(st)),'the starter design "'+st.name+'"')&&st.a){setSlider('azoom',st.z);$('azoom').dispatchEvent(new Event('input'));}});
}
// The galleries on the New sheet: each is a heading row that folds its 3 x 3 grid. A new gallery is one entry here (its data,
// plus a `<div data-gallery="id">` slot in the New sheet). The folded/open state is kept in localStorage `monotile-folds`.
// A gallery with no `name` is always shown, with no heading row. FEATURED_STARTERS (in this order) are the three always on show;
// every other starter, and any new one added to STARTERS, goes under "More starters".
const FEATURED_STARTERS=['Cats','Pinwheels','Neon'];
const GALLERIES=[
  {id:'starters',list:FEATURED_STARTERS.map(n=>STARTERS.find(s=>s.name===n))},
  {id:'moreStarters',name:'More starters',list:STARTERS.filter(s=>!FEATURED_STARTERS.includes(s.name)),open:false},
  {id:'holidays',name:'Holiday wrapping paper',list:HOLIDAYS,open:false}];
let foldSaved={};try{foldSaved=JSON.parse(localStorage.getItem('monotile-folds'))||{};}catch(e){}
function fillGallery(grid,list){
  grid.append(...list.map(st=>{
    const b=document.createElement('button'),img=new Image();img.src=st.thumb;img.alt='';
    b.append(img,st.name);b.title=`Start from "${st.name}": ${st.about}. Undo brings your tile back`;b.onclick=()=>useStarter(st);return b;}));
}
function foldSet(g,open,keep){
  const btn=$('fold-'+g.id);btn.setAttribute('aria-expanded',open);$('foldBody-'+g.id).toggleAttribute('data-shut',!open);
  if(keep){foldSaved[g.id]=open;try{localStorage.setItem('monotile-folds',JSON.stringify(foldSaved));}catch(e){}}
}
for(const g of GALLERIES){
  if(!g.name){const grid=document.createElement('div');grid.id=g.id;document.querySelector(`[data-gallery="${g.id}"]`).replaceWith(grid);fillGallery(grid,g.list);continue;}
  const slot=document.querySelector(`[data-gallery="${g.id}"]`),h=document.createElement('h3'),btn=document.createElement('button'),
    body=document.createElement('div'),inner=document.createElement('div'),grid=document.createElement('div');
  h.className='foldH';btn.className='foldBtn';btn.id='fold-'+g.id;btn.setAttribute('aria-controls','foldBody-'+g.id);
  btn.title=`Show or hide the ${g.name.toLowerCase()} designs`;
  btn.innerHTML=`<span></span><svg class="ic"><use href="#i-down"/></svg>`;btn.firstChild.textContent=g.name;
  body.className='foldBody';body.id='foldBody-'+g.id;grid.id=g.id;inner.append(grid);body.append(inner);h.append(btn);slot.replaceWith(h,body);
  // the designs: each opens the same way (useStarter), Undo brings the tile back
  fillGallery(grid,g.list);
  btn.onclick=()=>foldSet(g,btn.getAttribute('aria-expanded')!=='true',true);
  foldSet(g,g.id in foldSaved?!!foldSaved[g.id]:g.open,false);
}
