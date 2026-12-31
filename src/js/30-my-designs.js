// ---------- My designs: a gallery of saved designs, kept in this browser ----------
// Stored in IndexedDB (database 'monotile', store 'designs'), because painted designs are too big for
// localStorage. Each entry: {id, name, created, saved, mode:'tiles'|'aperiodic', kind (a plain label),
// thumb (a small webp picture), data (the design as a saved file would hold it: wrapSave text)}.
// Each editor remembers which entry it came from ('tiles1', 'tiles2', 'aper' in localStorage
// 'monotile-gallery'), so "Save" updates that entry. Opening a file or a starter, or New, forgets it.
// var, not let: syncPage and syncControls (in earlier files) call gallerySync while the page starts, before this runs
var galleryDb=null,galleryCur={},galleryList=null;
// Changing the repeat never loses a tile (reviews/20f): every design a change of kind puts on screen has a number (S[DOC]).
// galleryDoc: the number the editor is joined to, per key. galleryDocs: what a number was joined to when it was left
// {id, sig, base, meta}. galleryShut: the number on screen when the editor was taken off it (New, a file), so that the
// same state does not join it again. galleryGone: entries deleted, never brought back by joining. galleryBad: writes that failed.
var galleryDoc={},galleryShut={},galleryDocs=new Map(),galleryDocN=0,galleryGone_=new Set(),galleryBad=new Set();
try{galleryCur=JSON.parse(localStorage.getItem('monotile-gallery'))||{};}catch(e){}
function galleryDB(){
  return galleryDb||(galleryDb=new Promise((ok,no)=>{
    if(!self.indexedDB){no(new Error('none'));return;}
    const r=indexedDB.open('monotile',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('designs',{keyPath:'id'});
    r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('blocked'));
  }).catch(e=>{galleryDb=null;throw e;}));
}
// run fn on the store in one transaction; resolves with fn's request result once it is safely written
async function galleryDo(mode,fn){
  const db=await galleryDB();
  return new Promise((ok,no)=>{const t=db.transaction('designs',mode),r=fn(t.objectStore('designs'));
    t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error);});
}
const galleryAll=()=>galleryDo('readonly',st=>st.getAll()).then(l=>l.sort((a,b)=>b.saved<a.saved?-1:b.saved>a.saved?1:0));
const galleryGet=id=>galleryDo('readonly',st=>st.get(id));
const galleryPut=e=>galleryDo('readwrite',st=>st.put(e));
const galleryDel=id=>galleryDo('readwrite',st=>st.delete(id));
const GALLERY_FAIL='My designs cannot be used in this browser (it may be in private mode). Share and save still work.';

const galleryKey=()=>aperOn()?'aper':'tiles'+S.count;
// lost: the design is being replaced (New, opening something): remember the entry, so Undo back joins it up again
function galleryForget(key,lost){
  if(lost){galleryRemember(key);if(galleryDoc[key]!==undefined&&key===galleryKey())galleryShut[key]=S[DOC];delete galleryDoc[key];}
  if(galleryCur[key]){if(galleryReady&&galleryWritten[key])galleryLost[key]={id:galleryCur[key],sig:galleryWritten[key]};delete galleryCur[key];galleryKeep();}
  if(galleryReady)delete galleryBase[key];
  gallerySync();
}
// the Save buttons and the highlighted card follow the editor on screen (New, another mode, an opened file)
function gallerySync(){
  galleryStatus();
  if(!galleryList||!$('desWin').open)return;
  const cur=galleryCur[galleryKey()];
  for(const c of $('gList').children)if((c.dataset.id===cur)!==(c.getAttribute('aria-current')==='true'))c.setAttribute('aria-current',c.dataset.id===cur);
}
function galleryRemember(key){
  const d=galleryDoc[key];if(d===undefined)return;const old=galleryDocs.get(d);
  // (tileMeta belongs to the editor on screen: for another key, keep what was known)
  galleryDocs.set(d,{id:galleryCur[key],sig:galleryWritten[key],base:galleryBase[key],meta:key===galleryKey()?tileMeta:old&&old.meta});
}
// a number for the design on screen
function galleryTag(){
  const key=galleryKey();
  if(S[DOC]===undefined)S[DOC]=galleryDoc[key]===undefined?galleryDoc[key]=++galleryDocN:galleryDoc[key];
  else{galleryDocSync(key);if(galleryDoc[key]===undefined)galleryDoc[key]=S[DOC];}
}
const galleryNewDoc=()=>{S[DOC]=++galleryDocN;};
// Before a change of kind replaces the design on screen: keep it now, and take the editor off its entry. What is made on the
// new kind gets an entry of its own, once it is changed. Returns the entry it was in (if any).
function galleryLeave(){
  if(!galleryReady)return null;
  galleryFlush();galleryTag();
  const key=galleryKey(),id=galleryCur[key];galleryForget(key,true);return id||null;
}
// The design on screen is another one than the editor is joined to (Undo, Redo, going back to a kind): join its own
// entry, or none. A state without a number stays where it is.
function galleryDocSync(key){
  const d=S&&S[DOC];
  if(key==='aper'||d===undefined||d===galleryDoc[key]||d===galleryShut[key])return;
  delete galleryShut[key];galleryRemember(key);
  const r=galleryDocs.get(d),id=r&&r.id&&!galleryGone_.has(r.id)?r.id:null;
  galleryDoc[key]=d;
  if(id){galleryCur[key]=id;if(r.sig===undefined)delete galleryWritten[key];else galleryWritten[key]=r.sig;galleryBase[key]=r.sig;}
  else{delete galleryCur[key];delete galleryWritten[key];if(r)galleryBase[key]=r.base;else delete galleryBase[key];}
  if(r&&r.meta)tileMeta=r.meta;else if(!id)tileMeta={...tileMeta,name:undefined};
  galleryState='';galleryKeep();if(id)galleryRename_(id);gallerySync();
}
// galleryStored: the link as this tab last read or wrote it. Never compared with the storage itself: another tab's link there
// would look like a change of ours, and this tab would write its design over the one being drawn in the other.
let galleryStored={...galleryCur};
function galleryStore(){galleryStored={...galleryCur};try{localStorage.setItem('monotile-gallery',JSON.stringify(galleryCur));}catch(e){}}
// The stored link and the stored design change together, so a reload never finds one without the other: both are written
// once the step that moved the link is done. Nothing of the link is stored during the tour (its tile is not the person's).
let galleryKeeping=false;
function galleryKeep(){
  if(tourHolds)return;
  if(!galleryReady){galleryStore();return;}
  if(galleryKeeping)return;galleryKeeping=true;
  queueMicrotask(()=>{
    galleryKeeping=false;if(tourHolds)return;
    // (only a link that goes or changes needs the design written with it: a new link is for the design already stored)
    if(!timer&&Object.keys(galleryStored).some(k=>galleryStored[k]!==galleryCur[k])){clearTimeout(saveTimer);autosaveWrite();}
    galleryStore();
  });
}
// The rule (reviews/20f): a copy of a design kept in memory (a kind's own tile, the other mode's, Get mine back) whose
// entry has moved on since it was taken is never joined to that entry again. galleryNow: what each entry was last given
// or opened as, this visit. A copy carries `sig`, the state it was taken as.
const galleryNow=new Map();
function galleryNote(id,sig){galleryNow.set(id,{sig,t:copy(S),sym:S.sym,count:S.count,...viewNow()});}
function galleryIdOf(d){
  for(const k in galleryDoc)if(galleryDoc[k]===d)return galleryCur[k];
  return (galleryDocs.get(d)||{}).id;
}
// the state a design's entry holds as the design stands now (or as first seen, if it never changed)
function galleryMarkOf(d){
  for(const k in galleryDoc)if(galleryDoc[k]===d)return galleryWritten[k]??galleryBase[k];
  const r=galleryDocs.get(d);return r&&(r.sig??r.base);
}
// The copy c, or if its entry has moved on: the newest of that entry (the same kind only), or null (start afresh)
function galleryFresh(c){
  if(!c||c.t[DOC]===undefined)return c;
  const id=galleryIdOf(c.t[DOC]),now=id&&galleryNow.get(id);
  if(!now||now.sig===c.sig||galleryGone_.has(id))return c;
  return now.sym===c.t.sym&&now.count===c.t.count?{...c,t:now.t,angle:now.angle,stretch:now.stretch,sig:now.sig,plain:false}:null;
}
// Undo or Redo is about to leave this design for another (a change of kind or a replacement): its entry is given the
// furthest of it. Undo passes the states ahead (Redo's pile), so it writes the latest one, not the first one it got back
// to. Redo writes the state on screen.
function galleryStepOut(b,ahead){
  if(!galleryReady||tourHolds||aperOn()||b[DOC]===undefined||S[DOC]===undefined||b[DOC]===S[DOC])return;
  if(!ahead){galleryFlush();return;}
  const far=ahead.find(x=>x[DOC]===S[DOC]);if(!far)return;
  const keep=S,was=pristine;load(far);cache=null;galleryFlush();S=keep;pristine=was;setup(keep.N,keep.sym,keep.tall);cache=null;
}
// a small picture of what is on screen: the tile editor draws the pattern afresh, the aperiodic one is cropped
function galleryThumb(){
  const t=document.createElement('canvas'),W=160;t.width=t.height=W;const c=t.getContext('2d');
  if(aperOn()){
    const a=$('ac'),s=Math.min(a.width,a.height)*0.6;
    c.drawImage(a,(a.width-s)/2,(a.height-s)/2,s,s,0,0,W,W);
  }else{
    const M0=flatScreen(),k=(W/2.4)/(S.N*M0.s),M={a:M0.a*k,b:M0.b*k,c:M0.c*k,d:M0.d*k,s:M0.s*k},mid=S.N/2;
    const midY=G.strip?(G.top+G.bot)/2:mid;M.e=W/2-M.a*mid-M.c*midY;M.f=W/2-M.b*mid-M.d*midY;   // (a jump's row has its middle on the mirror under the tile)
    stripFitPicture(M,W,W);
    render(c,M,W,W,1,{lines:$('lines').checked});
  }
  return t.toDataURL('image/webp',0.8);
}
// what is on screen, as a saved file holds it, with a plain label for the kind of design
function galleryDesign(light){
  if(aperOn()){const w=aper.save();return {w,kind:$('akind').selectedOptions[0].text};}
  const w=project(light?'light':undefined),names=gridOf(S.sym).names[S.sym];
  return {w,kind:(names?names[0]:S.sym)+(S.count===2?', two tiles':'')};
}
async function galleryNewName(){
  const l=await galleryAll();let n=0;
  for(const e of l){const m=/^My design (\d+)$/.exec(e.name);if(m)n=Math.max(n,+m[1]);}
  return 'My design '+(n+1);
}
const galleryId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
// an entry for what is on screen (id and created kept from old, if given)
function galleryEntry(old,name,design){
  const {w,kind}=design||galleryDesign();w.meta.name=name;
  return {id:old?old.id:galleryId(),name,created:old?old.created:w.meta.saved,saved:w.meta.saved,mode:w.mode,kind,thumb:galleryThumb(),data:JSON.stringify(w)};
}
// the name of the design on screen follows a rename of its entry
function galleryNameHere(name,id){
  const key=galleryKey();if(id&&galleryCur[key]!==id)return;
  if(aperOn())aper.meta.name=name;else tileMeta.name=name;
}
async function galleryOpen(e){
  // what is on screen is kept first, and the entry read again: the list may hold it as it was before the last change
  galleryFlush();try{await galleryBusy;e=await galleryGet(e.id)||e;}catch(err){}
  const go=()=>{
    const w=JSON.parse(e.data),key=w.mode==='aperiodic'?'aper':'tiles'+w.design.count;
    if(openFile(e.data,'"'+e.name+'"')){galleryCur[key]=e.id;galleryKeep();galleryBase[key]=galleryWritten[key]=gallerySig();if(key!=='aper'){galleryTag();galleryNote(e.id,galleryWritten[key]);}galleryPending='';galleryStatus('saved');galleryShow();}
  };
  // a tile design replaces the tile of its own count: ask first if that one has been changed
  let same=false;try{const w=JSON.parse(e.data);same=w.mode==='tiles'&&w.design&&w.design.count===S.count;}catch(err){}
  if(same)ask(`Open "${e.name}"? Your tile is replaced (Undo brings it back).`,go);else go();
}
async function galleryCopy(e){
  try{
    const w=JSON.parse(e.data),now=new Date().toISOString(),name=e.name+' (copy)';
    w.meta={...w.meta,name,created:now,saved:now};
    await galleryPut({...e,id:galleryId(),name,created:now,saved:now,data:JSON.stringify(w)});
    gallerySay('Made a copy: "'+name+'"');galleryShow();
  }catch(err){gallerySay(GALLERY_FAIL);}
}
async function galleryRename(e,name){
  // (the writes under way first, and the entry read again: a name put on an older copy would undo the last change)
  await galleryBusy;e=await galleryGet(e.id).catch(()=>null)||e;
  name=name.trim().slice(0,80);if(!name||name===e.name){galleryShow();return;}
  try{
    const w=JSON.parse(e.data);w.meta={...w.meta,name};
    await galleryPut({...e,name,data:JSON.stringify(w)});
    galleryNameHere(name,e.id);
    galleryShow();
  }catch(err){gallerySay(GALLERY_FAIL);}
}
// Delete asks first, then offers Undo for 10 seconds
let galleryGone=null;
function galleryDelete(e){
  if($('desWin').open)$('desWin').append($('ask'));
  ask(`Delete "${e.name}" from My designs?`,async()=>{
    try{
      // the design on screen stops being kept there (a later change makes a new entry)
      const held=[];
      for(const k in galleryCur)if(galleryCur[k]===e.id){held.push([k,galleryDoc[k],galleryWritten[k]]);galleryForget(k);delete galleryLost[k];galleryBase[k]=gallerySig();}
      galleryGone_.add(e.id);await galleryDel(e.id);
      clearTimeout(galleryGone&&galleryGone.timer);
      galleryGone={e,held,timer:setTimeout(()=>{galleryGone=null;$('gUndo').hidden=true;},10000)};
      $('gUndoText').textContent=`Deleted "${e.name}".`;$('gUndo').hidden=false;
      galleryShow();
    }catch(err){gallerySay(GALLERY_FAIL);}
  },null,['Delete','Keep it'],true);
}
$('gUndoBtn').onclick=async()=>{
  const g=galleryGone;if(!g)return;clearTimeout(g.timer);galleryGone=null;$('gUndo').hidden=true;
  try{await galleryPut(g.e);galleryGone_.delete(g.e.id);
    // the design that was on screen is in it again (else its next change would make a second card)
    for(const [k,d,sig] of g.held)if(!galleryCur[k]&&galleryDoc[k]===d){galleryCur[k]=g.e.id;galleryWritten[k]=galleryBase[k]=sig;}
    galleryKeep();gallerySync();gallerySay('"'+g.e.name+'" is back');galleryShow();}catch(err){gallerySay(GALLERY_FAIL);}
};
const galleryWhen=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'});};
// fill the page: the Save buttons, then one card per entry, newest first
let galleryDrawing=0;
async function galleryShow(){
  if(!$('desWin').open)return;
  const n=++galleryDrawing;let list;
  try{list=await galleryAll();}catch(err){if(n===galleryDrawing){$('gList').replaceChildren();$('gEmpty').textContent=GALLERY_FAIL;$('gEmpty').hidden=false;}return;}
  if(n!==galleryDrawing)return;
  galleryList=list;
  $('gEmpty').textContent='Nothing here yet. Designs are kept here by themselves as you work, each with a picture.';
  $('gEmpty').hidden=list.length>0;
  $('gList').replaceChildren(...list.map(e=>{
    const card=document.createElement('div');card.className='gcard';card.dataset.id=e.id;
    const open=document.createElement('button'),img=new Image();open.className='gopen';img.src=e.thumb;img.alt='';open.append(img);
    open.title=`Open "${e.name}"`;open.onclick=()=>{$('desWin').close();galleryOpen(e);};
    const name=document.createElement('div');name.className='gname';name.textContent=e.name;name.title=e.name;
    const when=document.createElement('div');when.className='gwhen';when.textContent=[e.kind,galleryWhen(e.saved)].filter(Boolean).join(' · ');
    const acts=document.createElement('div');acts.className='gacts';
    const btn=(text,tip,fn)=>{const b=document.createElement('button');b.textContent=text;b.title=tip;b.onclick=fn;return b;};
    acts.append(
      btn('Rename','Give this design a new name',()=>{
        const inp=document.createElement('input');inp.type='text';inp.value=e.name;inp.maxLength=80;inp.title='Type a name, then press Enter (Escape keeps the old one)';
        let done=false;const finish=ok=>{if(done)return;done=true;ok?galleryRename(e,inp.value):galleryShow();};
        inp.onkeydown=k=>{if(k.key==='Enter')finish(true);else if(k.key==='Escape'){k.stopPropagation();k.preventDefault();finish(false);}};
        inp.onblur=()=>finish(true);name.replaceWith(inp);inp.focus();inp.select();}),
      btn('Copy','Make a copy of this design in My designs',()=>galleryCopy(e)),
      btn('Delete','Remove this design from My designs (you can undo for a few seconds)',()=>galleryDelete(e)));
    card.append(open,name,when,acts);return card;}));
  gallerySync();
}
// The window (R3 step 6). Messages show in it while it is open, as the page's own line is behind it; so does the question
// before Delete, which goes back to the page when the window closes.
function openDesigns(){const w=$('desWin');if(w.open)return;tourAway();gallerySay('');w.showModal();galleryShow();}
function gallerySay(t){const w=$('desWin');$('gNote').textContent=w.open?t:'';$('gNote').hidden=!w.open||!t;if(!w.open&&t)say(t);}
$('designsBtn').onclick=openDesigns;$('desClose').onclick=()=>$('desWin').close();shutOutside($('desWin'));
// Escape answers the question first, and closes the window only when there is none (cancel: a phone's back button)
$('desWin').addEventListener('keydown',e=>{if(e.key==='Escape'&&asking){e.preventDefault();e.stopPropagation();answer(false);}});
$('desWin').addEventListener('cancel',e=>{if(asking){e.preventDefault();answer(false);}});
$('desWin').addEventListener('close',()=>{if(asking&&$('ask').closest('#desWin'))answer(false);if($('ask').closest('#desWin'))$('newWin').before($('ask'));gallerySay('');});

// ---------- kept as you go (R1 batch 1) ----------
// Every design is kept in My designs by itself: about 2 seconds after the last change (never while a pointer is down),
// and at once when the tab is hidden or closed. A design is only kept once it changed during this visit, so a quick
// look does not fill the list. "Saved" shows only after the write succeeded. The localStorage autosaves stay too.
// galleryBase: the design as first seen per editor (key); galleryWritten: as last written; galleryLost: the entry an
// editor was taken off (New, opening something), so Undo back to that very design joins it up again.
var galleryReady=false,galleryBase={},galleryWritten={},galleryLost={},galleryTimer=0,galleryHeld=0,galleryState='',galleryAsked=false;
// galleryPending: the editor with a change not written yet; galleryWriting: the one being written; galleryBusy: done when every write so far is
var galleryPending='',galleryWriting='',galleryBusy=null;
// what counts as a change: the design without the view (zoom, pan, turn)
function gallerySig(design){
  const {w}=design||galleryDesign(true),d={...w.design};for(const k of ['view','pan','zoom','rot'])delete d[k];
  if(d.pics){d.picKept=Object.keys(d.pics).sort();delete d.pics;}   // (the pictures count by their ids: they are big, and an id is its picture's fingerprint)
  return JSON.stringify(d);
}
function galleryAuto(){
  if(!galleryReady)return;
  // the starting point of a design just opened is taken now, before its first change (else that change would be the
  // starting point, and not be kept)
  if(galleryBase[galleryKey()]===undefined)try{galleryBase[galleryKey()]=gallerySig();}catch(e){}
  // after Undo or Redo across a change of kind or a replacement, join the design on screen to its own entry at once
  galleryDocSync(galleryKey());
  if(galleryBase[galleryKey()]===undefined)try{galleryBase[galleryKey()]=gallerySig();}catch(e){}
  if(galleryLost[galleryKey()])try{galleryRelink(galleryKey(),gallerySig());}catch(e){}
  clearTimeout(galleryTimer);galleryTimer=setTimeout(galleryRun,2000);
  galleryPending=galleryKey();galleryStatus();  // the sign says Saving until it is really written
}
addEventListener('pointerdown',()=>galleryHeld++,true);
addEventListener('pointerup',()=>{galleryHeld=Math.max(0,galleryHeld-1);},true);
addEventListener('pointercancel',()=>{galleryHeld=Math.max(0,galleryHeld-1);},true);
function galleryRun(){
  if(galleryHeld||(typeof drag!=='undefined'&&drag)){galleryTimer=setTimeout(galleryRun,500);return;}
  galleryFlush();
}
// write what is on screen now, if it changed; the entry is made at once, the write finishes later
function galleryFlush(){
  clearTimeout(galleryTimer);
  if(!galleryReady||timer||tourHolds)return null;
  const key=galleryKey();let sig,gd;galleryPending='';galleryDocSync(key);
  try{gd=galleryDesign();sig=gallerySig(gd);}catch(e){return null;}  // (the design is packed once, for the check and for the entry)
  if(galleryRelink(key,sig)&&galleryWritten[key]===sig)return null;
  let id=galleryCur[key];
  if(galleryBase[key]===undefined){galleryBase[key]=sig;galleryStatus();return null;}
  if(!id){
    if(sig===galleryBase[key])return null;
  }else if(sig===galleryWritten[key]){galleryStatus();return null;}
  galleryWriting=key;galleryStatus('saving');
  // the picture, the design and the entry's id are settled now, before anything changes
  const now=galleryEntry(null,'',gd);id=id||now.id;
  galleryCur[key]=id;galleryKeep();galleryWritten[key]=sig;
  if(key!=='aper'){galleryTag();galleryNote(id,sig);}
  const job=(async()=>{
    const old=await galleryGet(id).catch(()=>null);
    const name=old?old.name:(key==='aper'?aper.meta.name:tileMeta.name)||await galleryNewName();
    const w=JSON.parse(now.data);w.meta.name=name;if(old)w.meta.created=old.created;
    await galleryPut({...now,id,created:old?old.created:now.created,name,data:JSON.stringify(w)});
    galleryBad.delete(id);
    if(!galleryAsked&&navigator.storage&&navigator.storage.persist){galleryAsked=true;navigator.storage.persist().catch(()=>{});}
    if(galleryCur[key]===id)galleryNameHere(name,id);
    if(galleryWriting===key)galleryWriting='';if(galleryKey()===key)galleryStatus(galleryPending===key?'saving':'saved');
    galleryShow();
  })().catch(()=>{galleryBad.add(id);if(galleryWriting===key)galleryWriting='';if(galleryWritten[key]===sig)delete galleryWritten[key];if(galleryKey()===key)galleryStatus('failed');});
  galleryBusy=Promise.all([galleryBusy,job]).then(()=>{});return job;
}
// the design on screen is the one an entry was taken off (Undo after New or opening something): join them again,
// and remember the entry it leaves, so Redo joins that one back
function galleryRelink(key,sig){
  const lost=galleryLost[key];if(!lost||lost.id&&galleryGone_.has(lost.id))return false;
  // a design without an entry of its own (a plain tile after New): remember it too, so Redo does not leave it joined to
  // the old design's entry (which the next autosave would then write over)
  if(lost.sig!==sig){if(!galleryCur[key])lost.bare=sig;return false;}
  const prev=galleryCur[key]&&galleryWritten[key]?{id:galleryCur[key],sig:galleryWritten[key]}:lost.bare?{id:null,sig:lost.bare}:null;
  if(!lost.id){
    if(prev)galleryLost[key]=prev;else delete galleryLost[key];
    delete galleryCur[key];delete galleryWritten[key];galleryBase[key]=sig;galleryKeep();
    if(aperOn())aper.meta.name='';else tileMeta={};
    galleryState='';gallerySync();return true;
  }
  // (the entry may hold another state by now, after Undo went further back: then this one is written to it again)
  galleryCur[key]=lost.id;galleryKeep();galleryBase[key]=sig;galleryWritten[key]=(galleryNow.get(lost.id)||{sig}).sig;
  if(S&&S[DOC]!==undefined&&key!=='aper'){galleryDoc[key]=S[DOC];delete galleryShut[key];}
  if(prev)galleryLost[key]=prev;else delete galleryLost[key];
  galleryRename_(lost.id);galleryStatus('saved');gallerySync();return true;
}
// the name on screen follows the entry joined up again
function galleryRename_(id){galleryGet(id).then(e=>{if(e)galleryNameHere(e.name,id);}).catch(()=>{});}
// the Saved button beside the mode switch: Saving..., Saved, or Not saved (click to try again)
function galleryStatus(st){
  const b=$('saveState');if(!b||!galleryReady)return;
  const key=galleryKey();
  if(st)galleryState=st;else galleryState=galleryCur[key]?(galleryState==='failed'?'failed':galleryPending===key||galleryWriting===key?'saving':'saved'):(galleryState==='failed'?'failed':'');
  b.hidden=!galleryState;
  b.dataset.state=galleryState;
  b.querySelector('.lbl').textContent=galleryState==='saving'?'Saving…':galleryState==='failed'?'Not saved · Retry':'Saved';
  const name=aperOn()?aper.meta.name:tileMeta.name,dn=$('docName');
  dn.hidden=!galleryCur[key]||!name;if(dn.textContent!==(name||''))dn.textContent=name||'';
  b.title=galleryState==='failed'?'This design could not be kept in My designs (the browser may be in private mode, or full). Click to try again, or use Share and save':
    `Kept in My designs${name?' as "'+name+'"':''}, by itself as you work. Click to see My designs`;
}
$('saveState').onclick=()=>{
  if(galleryState==='failed'){delete galleryWritten[galleryKey()];galleryFlush();return;}
  openDesigns();
};
// before something replaces the design on screen: keep it now, and after: say so, with Undo
function galleryReplaced(msg,filed){
  const key=galleryKey(),id=galleryCur[key];
  const st=$('status'),txt=(st.textContent?st.textContent.replace(/\.?$/,'. '):(msg||'Done. '))+
    (galleryState==='failed'||!filed?'Undo brings yours back.':'Your earlier design is kept in My designs.');
  say(txt,true);
  const u=document.createElement('button');u.textContent='Undo';u.title='Put back the design you had (Ctrl+Z)';
  u.onclick=()=>{$('undo').click();say('');};st.append(' ',u);
  return id;
}
// Save a version (Ctrl+S): a dated copy of this moment in My designs; you carry on with the design as it is
async function galleryVersion(){
  tourAway();
  await galleryFlush();
  try{
    const key=galleryKey(),cur=galleryCur[key],old=cur?await galleryGet(cur):null;
    const base=old?old.name:(aperOn()?aper.meta.name:tileMeta.name)||await galleryNewName();
    const d=new Date(),name=base+' · '+d.toLocaleDateString(undefined,{day:'numeric',month:'short'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});
    await galleryPut(galleryEntry(null,name));
    if(!cur){const e=galleryEntry(null,base);await galleryPut(e);galleryCur[key]=e.id;galleryKeep();galleryNameHere(base);galleryWritten[key]=gallerySig();galleryStatus('saved');}
    gallerySay('Saved a version: "'+name+'"');galleryShow();
  }catch(err){gallerySay(GALLERY_FAIL);}
}
// Make it mine (a shared design just opened): an entry of your own, at once
async function galleryMine(){
  try{
    const key=galleryKey();if(!galleryCur[key]){
      const name=(aperOn()?aper.meta.name:tileMeta.name)||await galleryNewName(),e=galleryEntry(null,name);
      galleryCur[key]=e.id;galleryKeep();galleryWritten[key]=galleryBase[key]=gallerySig();
      await galleryPut(e);galleryNameHere(name,e.id);galleryStatus('saved');galleryShow();
    }
    gallerySay('It is yours: kept in My designs as "'+(aperOn()?aper.meta.name:tileMeta.name)+'"');
  }catch(err){delete galleryCur[galleryKey()];galleryKeep();gallerySay(GALLERY_FAIL);}
}
// Duplicate: a copy to carry on with; the original stays as it is now
async function galleryDuplicate(){
  tourAway();
  await galleryFlush();
  try{
    const key=galleryKey(),cur=galleryCur[key],old=cur?await galleryGet(cur):null;
    const base=old?old.name:(aperOn()?aper.meta.name:tileMeta.name)||await galleryNewName();
    if(!old){const e=galleryEntry(null,base);await galleryPut(e);}
    const name=base+' (copy)',e=galleryEntry(null,name);
    await galleryPut(e);galleryCur[key]=e.id;galleryKeep();galleryNameHere(name);galleryWritten[key]=galleryBase[key]=gallerySig();galleryStatus('saved');
    gallerySay('Now working on "'+name+'". "'+base+'" stays as it was.');galleryShow();
  }catch(err){gallerySay(GALLERY_FAIL);}
}
// Back up all designs: one file holding every entry; opening it (Open a file) adds the ones not already here
async function galleryBackup(){
  await galleryFlush();
  try{
    const list=await galleryAll(),d=new Date().toISOString();
    await save('monotile-designs-'+d.slice(0,10)+'.json',JSON.stringify({app:'monotile',backup:1,saved:d,designs:list}));
  }catch(err){gallerySay(GALLERY_FAIL);}
}
async function galleryRestore(o){
  try{
    const have=new Set((await galleryAll()).map(e=>e.id));let n=0,m=0;
    for(const e of o.designs){
      if(!e||typeof e.id!=='string'||typeof e.data!=='string'||typeof e.name!=='string'){continue;}
      if(have.has(e.id)){m++;continue;}
      await galleryPut({id:e.id,name:e.name.slice(0,80),created:e.created,saved:e.saved,mode:e.mode,kind:e.kind,thumb:typeof e.thumb==='string'?e.thumb:'',data:e.data});n++;
    }
    say(`Added ${n} design${n===1?'':'s'} to My designs`+(m?` (${m} already there)`:''));
    openDesigns();galleryShow();gallerySay($('status').textContent);
  }catch(err){gallerySay(GALLERY_FAIL);}
}
$('gSave').onclick=galleryVersion;$('gSaveNew').onclick=galleryDuplicate;$('gBackup').onclick=galleryBackup;
// leaving or hiding the page keeps the design at once
addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')galleryFlush();});
addEventListener('pagehide',()=>galleryFlush());
// A design too big for localStorage (16) is still in its entry: bring that one back, if nothing was changed meanwhile.
async function galleryBring(item){
  const key=tooBig[item];if(!key)return;
  const aperiodic=key==='aper',sigOf=()=>aperiodic?JSON.stringify(aper.save().design):JSON.stringify(project('light').design),was=sigOf();
  let e=null;try{e=galleryCur[key]?await galleryGet(galleryCur[key]):null;}catch(err){}
  if(drag||sigOf()!==was)return;
  const missing='Your last changes were too big for this browser to keep. This is the design as it was before them.';
  const here=(aperiodic?aper.meta:tileMeta).saved;
  if(!e||(here&&e.saved<here)){say(missing,true);return;}
  try{
    const w=upgradeSave(JSON.parse(e.data));
    if(aperiodic)aper.reopen(w);else{openProject(w);cache=null;if(!aperOn())showMode();}
    if(galleryKey()===key){galleryBase[key]=galleryWritten[key]=gallerySig();if(!aperiodic)refresh();galleryStatus('saved');}
  }catch(err){say(missing,true);}
}
galleryReady=true;
try{galleryBase[galleryKey()]=gallerySig();}catch(e){}
galleryStatus();
var galleryBrought=Promise.all(['monotile','monotile-aper'].map(galleryBring));  // (a link in the address waits for this, 31)
