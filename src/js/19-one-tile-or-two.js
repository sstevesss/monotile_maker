// ---------- one tile or two ----------
const kept={},keptDoc={},keptSig={};
// the design each mode had last, so switching back brings it back
function keepDesign(count,text){if(tourHolds)return;kept[count]=text;keepLocal('monotile-mode'+count,text,'tiles'+count);}
function showMode(){
  // (toggled one by one: the body carries other classes too, such as folded-panel)
  document.body.classList.toggle('two-mode',S.count===2);document.body.classList.toggle('one',S.count!==2);
  document.querySelectorAll('[data-mode]').forEach(b=>{b.setAttribute('aria-pressed',!document.body.dataset.aper&&+b.dataset.mode===S.count);if(G&&G.fixed)b.setAttribute('aria-pressed',false);});  // (an exact pattern, 02d, is neither)
}
function setMode(count){
  if(count===S.count)return;
  if(G.strip&&count===2&&!repPicking&&stripNo('Two tiles'))return;
  if(G.fixed){   // leaving an exact pattern (02d) for One tile or Two tiles: back to the design it was opened from (else a plain tile)
    stopReplay();galleryFlush();$('sym').value=cameFrom&&cameFrom.count===count?cameFrom.sym:'p1';
    symChange($('sym').value,count);syncAngle();showMode();refresh();return;
  }
  stopReplay();if(!aperOn()){galleryFlush();galleryTag();keptDoc[S.count]=S[DOC];keptSig[S.count]=galleryMarkOf(S[DOC]);}
  if(!mineHold)lastMade=null;
  keepDesign(S.count,JSON.stringify(project('light')));picKeep('monotile-mode'+S.count,picIdsOf(S.art));
  const before=copy(S);before.view=viewNow();let saved=kept[count];
  if(!saved)try{saved=localStorage.getItem('monotile-mode'+count);}catch(e){}
  try{if(!saved)throw 0;openProject(JSON.parse(saved));if(S.count!==count)throw 0;
    if(kept[count]&&keptDoc[count]!==undefined){
      // (its entry may have moved on since: then the newest of it, never the old copy in that entry)
      S[DOC]=keptDoc[count];const c=galleryFresh({t:S,sig:keptSig[count]});
      if(!c)galleryNewDoc();else if(c.t!==S){load(c.t);setSlider('angle',c.angle);setSlider('stretch',c.stretch);setSlider('smooth',c.smooth);$('sym').value=S.sym;$('detail').value=S.N;syncAngle();cache=null;}
    }}
  catch(e){tileMeta={};fresh(before.N,before.sym,count);
    if(!tooBig['monotile-mode'+count])galleryNewDoc();  // (too big for localStorage: galleryBring puts it back below, in its entry)
    $('sym').value=S.sym;$('species').value=count;$('detail').value=S.N;syncAngle();}
  remember(before);say(count===2?'Two tiles: A and B fit together. Your one-tile design is kept.':'One tile. Your two-tile design is kept.');
  showMode();refresh();
  if(!kept[count])galleryBring('monotile-mode'+count);  // too big for localStorage: the full one is in My designs
}
$('family').onchange=()=>{const v=$('family').value;if(v)ask('Start from this pair? It replaces your two tiles (Undo brings them back).',()=>{$('family').value=v;pickFamily();},()=>{$('family').value='';});};
for(const id of ['balance','balanceN'])$(id).addEventListener('change',resizeFamily);
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>setMode(+b.dataset.mode));

