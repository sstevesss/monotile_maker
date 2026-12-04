// ---------- one tile or two ----------
const kept={};
function showMode(){
  document.body.className=S.count===2?'two-mode':'one';
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',!document.body.dataset.aper&&+b.dataset.mode===S.count));
  // the triangle grid has one tile only, for now
  for(const o of $('sym').options)o.disabled=S.count===2&&gridOf(o.value)!==SQUARE;
}
function setMode(count){
  if(count===S.count)return;
  stopReplay();endPuzzle();
  const text=JSON.stringify(project());kept[S.count]=text;try{localStorage.setItem('monotile-mode'+S.count,text);}catch(e){}
  const before=copy(S);let saved=kept[count];
  if(!saved)try{saved=localStorage.getItem('monotile-mode'+count);}catch(e){}
  try{if(!saved)throw 0;openProject(JSON.parse(saved));if(S.count!==count)throw 0;}
  catch(e){const sym=count===2&&gridOf(before.sym)!==SQUARE?'p1':before.sym;fresh(sizeFor(sym,before.N),sym,count);$('sym').value=S.sym;$('species').value=count;$('detail').value=S.N;syncAngle();}
  remember(before);say(count===2?'Two tiles: A and B fit together. Your one-tile design is kept.':'One tile. Your two-tile design is kept.');
  showMode();refresh();
}
$('family').onchange=pickFamily;
for(const id of ['balance','balanceN'])$(id).addEventListener('change',resizeFamily);
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(+b.dataset.mode));

