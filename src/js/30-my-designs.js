// ---------- My designs: a gallery of saved designs, kept in this browser ----------
// Stored in IndexedDB (database 'monotile', store 'designs'), because painted designs are too big for
// localStorage. Each entry: {id, name, created, saved, mode:'tiles'|'aperiodic', kind (a plain label),
// thumb (a small webp picture), data (the design as a saved file would hold it: wrapSave text)}.
// Each editor remembers which entry it came from ('tiles1', 'tiles2', 'aper' in localStorage
// 'monotile-gallery'), so "Save" updates that entry. Opening a file or a starter, or New, forgets it.
// var, not let: syncPage and syncControls (in earlier files) call gallerySync while the page starts, before this runs
var galleryDb=null,galleryCur={},galleryList=null;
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
const GALLERY_FAIL='My designs cannot be used in this browser (it may be in private mode). Export and save still work.';

const galleryKey=()=>aperOn()?'aper':'tiles'+S.count;
function galleryForget(key){if(galleryCur[key]){delete galleryCur[key];galleryKeep();gallerySync();}}
// the Save buttons and the highlighted card follow the editor on screen (New, another mode, an opened file)
function gallerySync(){
  if(!galleryList||shown!=='Designs')return;
  const cur=galleryCur[galleryKey()],mine=galleryList.find(e=>e.id===cur);
  $('gSave').textContent=mine?'Save changes':'Save to My designs';
  $('gSave').title=mine?`Save what is on screen over "${mine.name}"`:'Keep what is on screen in My designs, in this browser';
  $('gSaveNew').hidden=!mine;
  for(const c of $('gList').children)if((c.dataset.id===cur)!==(c.getAttribute('aria-current')==='true'))c.setAttribute('aria-current',c.dataset.id===cur);
}
function galleryKeep(){try{localStorage.setItem('monotile-gallery',JSON.stringify(galleryCur));}catch(e){}}
// a small picture of what is on screen: the tile editor draws the pattern afresh, the aperiodic one is cropped
function galleryThumb(){
  const t=document.createElement('canvas'),W=160;t.width=t.height=W;const c=t.getContext('2d');
  if(aperOn()){
    const a=$('ac'),s=Math.min(a.width,a.height)*0.6;
    c.drawImage(a,(a.width-s)/2,(a.height-s)/2,s,s,0,0,W,W);
  }else{
    const M0=screen(),k=(W/2.4)/(S.N*M0.s),M={a:M0.a*k,b:M0.b*k,c:M0.c*k,d:M0.d*k,s:M0.s*k},mid=S.N/2;
    M.e=W/2-(M.a+M.c)*mid;M.f=W/2-(M.b+M.d)*mid;
    render(c,M,W,W,1,{lines:$('lines').checked});
  }
  return t.toDataURL('image/webp',0.8);
}
// what is on screen, as a saved file holds it, with a plain label for the kind of design
function galleryDesign(){
  if(aperOn()){const w=aper.save();return {w,kind:$('akind').selectedOptions[0].text};}
  const w=project(),names=gridOf(S.sym).names[S.sym];
  return {w,kind:(names?names[0]:S.sym)+(S.count===2?', two tiles':'')};
}
async function galleryNewName(){
  const l=await galleryAll();let n=0;
  for(const e of l){const m=/^My design (\d+)$/.exec(e.name);if(m)n=Math.max(n,+m[1]);}
  return 'My design '+(n+1);
}
const galleryId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
// Save: update the entry this design came from, or (asNew, or none) make a new one
async function gallerySave(asNew){
  try{
    const key=galleryKey(),{w,kind}=galleryDesign(),thumb=galleryThumb();
    let old=!asNew&&galleryCur[key]?await galleryGet(galleryCur[key]):null;
    const name=old?old.name:asNew&&w.meta.name?w.meta.name+' (copy)':w.meta.name||await galleryNewName();
    w.meta.name=name;
    const e={id:old?old.id:galleryId(),name,created:old?old.created:w.meta.saved,saved:w.meta.saved,mode:w.mode,kind,thumb,data:JSON.stringify(w)};
    await galleryPut(e);
    galleryCur[key]=e.id;galleryKeep();galleryNameHere(name);
    say((old?'Saved the changes to "':'Saved to My designs as "')+name+'"');
    galleryShow();
  }catch(err){say(GALLERY_FAIL);}
}
// the name of the design on screen follows a rename of its entry
function galleryNameHere(name,id){
  const key=galleryKey();if(id&&galleryCur[key]!==id)return;
  if(aperOn())aper.meta.name=name;else tileMeta.name=name;
}
async function galleryOpen(e){
  const go=()=>{
    const w=JSON.parse(e.data),key=w.mode==='aperiodic'?'aper':'tiles'+w.design.count;
    if(openFile(e.data,'"'+e.name+'"')){galleryCur[key]=e.id;galleryKeep();galleryShow();}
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
    say('Made a copy: "'+name+'"');galleryShow();
  }catch(err){say(GALLERY_FAIL);}
}
async function galleryRename(e,name){
  name=name.trim().slice(0,80);if(!name||name===e.name){galleryShow();return;}
  try{
    const w=JSON.parse(e.data);w.meta={...w.meta,name};
    await galleryPut({...e,name,data:JSON.stringify(w)});
    galleryNameHere(name,e.id);
    galleryShow();
  }catch(err){say(GALLERY_FAIL);}
}
// Delete asks first, then offers Undo for 10 seconds
let galleryGone=null;
function galleryDelete(e){
  ask(`Delete "${e.name}" from My designs?`,async()=>{
    try{
      await galleryDel(e.id);
      clearTimeout(galleryGone&&galleryGone.timer);
      galleryGone={e,timer:setTimeout(()=>{galleryGone=null;$('gUndo').hidden=true;},10000)};
      $('gUndoText').textContent=`Deleted "${e.name}".`;$('gUndo').hidden=false;
      galleryShow();
    }catch(err){say(GALLERY_FAIL);}
  },null,['Delete','Keep it'],true);
}
$('gUndoBtn').onclick=async()=>{
  const g=galleryGone;if(!g)return;clearTimeout(g.timer);galleryGone=null;$('gUndo').hidden=true;
  try{await galleryPut(g.e);say('"'+g.e.name+'" is back');galleryShow();}catch(err){say(GALLERY_FAIL);}
};
$('gSave').onclick=()=>gallerySave(false);
$('gSaveNew').onclick=()=>gallerySave(true);
const galleryWhen=iso=>{const d=new Date(iso);return isNaN(d)?'':d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:d.getFullYear()===new Date().getFullYear()?undefined:'numeric'});};
// fill the page: the Save buttons, then one card per entry, newest first
let galleryDrawing=0;
async function galleryShow(){
  if(shown!=='Designs')return;
  const n=++galleryDrawing;let list;
  try{list=await galleryAll();}catch(err){if(n===galleryDrawing){$('gList').replaceChildren();$('gEmpty').textContent=GALLERY_FAIL;$('gEmpty').hidden=false;}return;}
  if(n!==galleryDrawing)return;
  galleryList=list;
  $('gEmpty').textContent='Nothing saved yet. Save what is on screen to keep it here, with a picture.';
  $('gEmpty').hidden=list.length>0;
  $('gList').replaceChildren(...list.map(e=>{
    const card=document.createElement('div');card.className='gcard';card.dataset.id=e.id;
    const open=document.createElement('button'),img=new Image();open.className='gopen';img.src=e.thumb;img.alt='';open.append(img);
    open.title=`Open "${e.name}"`;open.onclick=()=>galleryOpen(e);
    const name=document.createElement('div');name.className='gname';name.textContent=e.name;name.title=e.name;
    const when=document.createElement('div');when.className='gwhen';when.textContent=[e.kind,galleryWhen(e.saved)].filter(Boolean).join(' · ');
    const acts=document.createElement('div');acts.className='gacts';
    const btn=(text,tip,fn)=>{const b=document.createElement('button');b.textContent=text;b.title=tip;b.onclick=fn;return b;};
    acts.append(
      btn('Rename','Give this design a new name',()=>{
        const inp=document.createElement('input');inp.type='text';inp.value=e.name;inp.maxLength=80;inp.title='Type a name, then press Enter (Escape keeps the old one)';
        let done=false;const finish=ok=>{if(done)return;done=true;ok?galleryRename(e,inp.value):galleryShow();};
        inp.onkeydown=k=>{if(k.key==='Enter')finish(true);else if(k.key==='Escape'){k.stopPropagation();finish(false);}};
        inp.onblur=()=>finish(true);name.replaceWith(inp);inp.focus();inp.select();}),
      btn('Copy','Make a copy of this design in My designs',()=>galleryCopy(e)),
      btn('Delete','Remove this design from My designs (you can undo for a few seconds)',()=>galleryDelete(e)));
    card.append(open,name,when,acts);return card;}));
  gallerySync();
}
$('designsBtn').onclick=()=>{showPage(shown==='Designs'?toolPage():'Designs');galleryShow();};
