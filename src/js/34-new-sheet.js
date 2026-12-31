// ---------- the New sheet (R1 batch 2) ----------
// One place to start from: a plain tile (one, two or never repeating), a starter design, a surprise, a shape of your own, a
// file, a link or code, or one of your latest designs. Nothing is lost by starting: the design on screen is kept in My
// designs first, and Undo brings it back. #reset (hidden) is still what starts a plain tile in the editor on screen.
function openNew(){
  tourAway();
  // only what has an entry, or is about to get one, is "kept"
  let kept=!!galleryCur[galleryKey()];try{kept=kept||galleryReady&&gallerySig()!==galleryBase[galleryKey()];}catch(e){}
  $('newKept').textContent=kept?'What you have now is kept in My designs.':'Undo brings back what you have now.';
  $('newWin').showModal();$('newWin').querySelector('[data-new]').focus();newRecent();
}
$('newBtn').onclick=openNew;
$('newClose').onclick=()=>$('newWin').close();
shutOutside($('newWin'));
// what comes next is a new design: keep the one on screen and let go of its entry (Undo joins it up again)
function newDesign(){
  tourAway();
  galleryFlush();const key=galleryKey();galleryForget(key,true);
  if(aperOn())aper.meta.name='';else{tileMeta={};spRingFresh();}
  try{galleryBase[key]=gallerySig();}catch(e){}
}
function newPlain(kind){
  $('newWin').close();
  if(kind==='aper'){if(!aperOn())$('amode').click();newDesign();$('reset').onclick();say('A plain tile to start from. Undo brings back what you had.');return;}
  if(aperOn()||S.count!==+kind)$('modes').querySelector(`[data-mode="${kind}"]`).click();
  $('reset').onclick();
}
for(const b of $('newWin').querySelectorAll('[data-new]'))b.onclick=()=>newPlain(b.dataset.new);
// these work on the repeating editor
function newHere(id){$('newWin').close();if(aperOn())$('modes').querySelector('[data-mode="1"]').click();newDesign();$(id).click();}
{
  const was=$('surprise').onclick;
  $('surprise').onclick=how=>{if($('newWin').open){$('newWin').close();if(aperOn())$('modes').querySelector('[data-mode="1"]').click();}newDesign();was(how);
    // like a starter, a surprise is kept once you change it, so trying ten does not fill My designs
    try{galleryBase[galleryKey()]=gallerySig();}catch(e){}};
  for(const id of ['starters','moreStarters','holidays'])$(id).addEventListener('click',e=>{if(e.target.closest('button'))$('newWin').close();},true);
}
$('newDraw').onclick=()=>newHere('lasso');$('newUpload').onclick=()=>newHere('upload');
$('newFile').onclick=()=>{$('newWin').close();$(aperOn()?'aopen':'open').click();};
$('newCode').onclick=()=>{$('newWin').close();takeCode();};
$('newAll').onclick=()=>{$('newWin').close();openDesigns();};
async function newRecent(){
  let l=[];try{l=(await galleryAll()).slice(0,4);}catch(e){}
  $('newRecentBox').hidden=!l.length;
  $('newRecent').replaceChildren(...l.map(e=>{const b=document.createElement('button'),img=new Image(),n=document.createElement('span');img.src=e.thumb;img.alt='';n.textContent=e.name;
    b.append(img,n);b.title=`Open "${e.name}"`;b.onclick=()=>{$('newWin').close();galleryOpen(e);};return b;}));
}
// ----- the design's name in the top bar: click it to rename
$('docName').onclick=()=>{
  const id=galleryCur[galleryKey()];if(!id)return;
  const b=$('docName'),was=b.textContent,inp=document.createElement('input');inp.type='text';inp.id='docNameIn';inp.value=was;inp.maxLength=80;inp.title='Type a name, then press Enter (Escape keeps the old one)';
  let done=false;const finish=ok=>{if(done)return;done=true;const v=inp.value;inp.remove();b.style.display='';
    if(ok&&v.trim()&&v.trim()!==was)galleryGet(id).then(e=>e&&galleryRename(e,v)).then(()=>galleryStatus()).catch(()=>say(GALLERY_FAIL));};
  inp.onkeydown=k=>{k.stopPropagation();if(k.key==='Enter')finish(true);else if(k.key==='Escape')finish(false);};inp.onblur=()=>finish(true);
  b.style.display='none';b.after(inp);inp.focus();inp.select();
};
