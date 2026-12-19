// ---------- your own colour mix, the welcome note, starter designs ----------
// Mix from one colour: changing the colour or the kind of mix makes "My mix" the tile colours
function inkPreviews(){if(follows(ink))$('current').style.background=inkLook(ink);showRecent();}
function applyMix(){keepMix(harmony($('mixBase').value,$('mixKind').value));useTheme($('theme').value=MY_MIX);inkPreviews();autosave();redraw();}
$('mixBase').oninput=applyMix;$('mixKind').onchange=applyMix;
$('mixGo').onclick=()=>{
  $('mixBase').value=hslHex(Math.random()*360,0.4+Math.random()*0.3,0.42+Math.random()*0.16);
  $('mixKind').value=pickOne([...$('mixKind').options].map(o=>o.value));applyMix();};
{const was=$('theme').onchange;$('theme').onchange=()=>{was();inkPreviews();};}
// The welcome note shows on a first visit only (no saved work yet). Doing anything else puts it away for good.
function hideHello(){if($('hello').hidden)return;$('hello').hidden=true;try{localStorage.setItem('monotile-hello','seen');}catch(e){}}
try{if(!localStorage.getItem('monotile-hello')&&!localStorage.getItem('monotile'))$('hello').hidden=false;}catch(e){}
$('helloOk').onclick=hideHello;
$('helloStarters').onclick=()=>{hideHello();if(document.body.dataset.aper)$('modes').querySelector('[data-mode="1"]').click();openNew();};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#hello'))hideHello();},true);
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
$('starters').append(...STARTERS.map(st=>{
  const b=document.createElement('button'),img=new Image();img.src=st.thumb;img.alt='';
  b.append(img,st.name);b.title=`Start from "${st.name}": ${st.about}. Undo brings your tile back`;b.onclick=()=>useStarter(st);return b;}));
// The holiday wrapping paper gallery (HOLIDAYS, 29c, made by tools/make_starters.py --holiday): the same shape as a starter, opened the same way
$('holidays').append(...HOLIDAYS.map(st=>{
  const b=document.createElement('button'),img=new Image();img.src=st.thumb;img.alt='';
  b.append(img,st.name);b.title=`Start from "${st.name}": ${st.about}. Undo brings your tile back`;b.onclick=()=>useStarter(st);return b;}));
