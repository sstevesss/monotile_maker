// ---------- your own colour mix, the welcome note, starter designs ----------
// Mix from one colour: changing the colour or the kind of mix makes "My mix" the tile colours
function inkPreviews(){if(follows(ink))$('current').style.background=inkLook(ink);$('recent').replaceChildren(...recent.map(swatch));}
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
$('helloStarters').onclick=()=>{hideHello();if(document.body.dataset.aper)$('modes').querySelector('[data-mode="1"]').click();showPage('Explore');};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#hello'))hideHello();},true);
addEventListener('keydown',e=>{if(e.key==='Escape')hideHello();});
// Starter designs are stored compactly: s as a string of 0s and 1s; each cell's map as an index (one or two
// characters of IDX) into a list of the different maps. They open like a file, so Undo brings your tile back.
const IDX='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
function starterSave(st){
  const d=st.d,w=d.w||1,idx=[];
  for(let i=0;i<d.i.length;i+=w){let v=0;for(let j=0;j<w;j++)v=v*64+IDX.indexOf(d.i[i+j]);idx.push(v);}
  return {app:'monotile',v:3,mode:'tiles',meta:{name:st.name},design:{N:d.N,sym:d.sym,count:d.count,theme:d.theme,...(d.mix?{mix:d.mix}:{}),
    straight:!!d.straight,s:[...d.s].map(Number),h:idx.flatMap(k=>d.u[k]),pal:d.pal,paint:d.paint,view:d.view}};
}
function useStarter(st){
  ask(`Replace your tile with the starter design "${st.name}"? Undo brings yours back.`,()=>openFile(JSON.stringify(starterSave(st)),'the starter design "'+st.name+'"'));
}
$('starters').append(...STARTERS.map(st=>{
  const b=document.createElement('button'),img=new Image();img.src=st.thumb;img.alt='';
  b.append(img,st.name);b.title=`Start from "${st.name}": ${st.about}. Undo brings your tile back`;b.onclick=()=>useStarter(st);return b;}));
