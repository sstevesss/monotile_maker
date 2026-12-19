// ---------- one tile or two ----------
const kept={};
// the design each mode had last, so switching back brings it back
function keepDesign(count,text){kept[count]=text;keepLocal('monotile-mode'+count,text,'tiles'+count);}
function showMode(){
  // (toggled one by one: the body carries other classes too, such as folded-panel)
  document.body.classList.toggle('two-mode',S.count===2);document.body.classList.toggle('one',S.count!==2);
  document.querySelectorAll('[data-mode]').forEach(b=>{b.setAttribute('aria-pressed',!document.body.dataset.aper&&+b.dataset.mode===S.count);if(G&&G.fixed){b.disabled=true;b.dataset.fx=1;}else if(b.dataset.fx){b.disabled=false;delete b.dataset.fx;}});  // (off for a fixed pattern, 02d)
}
function setMode(count){
  if(count===S.count)return;
  if(FIXED_ON&&G.fixed){say('The shapes of this test pattern are fixed: there is no One tile / Two tiles switch here.');return;}
  stopReplay();if(!aperOn())galleryFlush();
  keepDesign(S.count,JSON.stringify(project()));
  const before=copy(S);let saved=kept[count];
  if(!saved)try{saved=localStorage.getItem('monotile-mode'+count);}catch(e){}
  try{if(!saved)throw 0;openProject(JSON.parse(saved));if(S.count!==count)throw 0;}
  catch(e){tileMeta={};fresh(before.N,before.sym,count);$('sym').value=S.sym;$('species').value=count;$('detail').value=S.N;syncAngle();}
  remember(before);say(count===2?'Two tiles: A and B fit together. Your one-tile design is kept.':'One tile. Your two-tile design is kept.');
  showMode();refresh();
  if(!kept[count])galleryBring('monotile-mode'+count);  // too big for localStorage: the full one is in My designs
}
$('family').onchange=()=>{const v=$('family').value;if(v)ask('Start from this pair? It replaces your two tiles (Undo brings them back).',()=>{$('family').value=v;pickFamily();},()=>{$('family').value='';});};
for(const id of ['balance','balanceN'])$(id).addEventListener('change',resizeFamily);
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(+b.dataset.mode));

