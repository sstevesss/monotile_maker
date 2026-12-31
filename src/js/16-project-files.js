// ---------- project files ----------
// Every saved design (files, autosaves, the kept design of the other mode; later the gallery and share links)
// uses one wrapper:   {app:'monotile', v:4, mode:'tiles'|'aperiodic', design, meta:{name, created, saved}}
// design is the tile editor's data (N, sym, count, s, h, pal, paint, art, theme, straight, view) or the aperiodic
// editor's (tiling, pts, smooth, angle, pen, kd, ab, which, strokes; its autosave adds theme, by, lines).
// upgradeSave() turns every older shape into this one, and nothing else reads the old shapes:
//   version 1: {app:'monotile', N, tm, tn, angle, rot}: slides only, as whole-repeat moves
//   version 2: {app:'monotile', v:2, ...tile editor data}   (the first ones carry doodles as deco strokes)
//   aperiodic: {app:'spectre', ...aperiodic data}            (the first ones only pts, smooth, strokes)
//   version 3: as version 4, without strokes (art). Version 4 (the paint update) adds design.art, the strokes
//   (artSave / artRead in 08b), and older pages refuse it as "newer" instead of losing the painting.
// tests/saves/ holds a sample of each; a check opens them all.
const SAVE_V=6;   // the newest this page reads. A design saves as version 4, unless it holds a photo: then version 5 (design.pics, or design.picKept in autosaves),
// or words (I15, art kind 'text'): then version 6. Older pages refuse both as newer
function wrapSave(mode,design,meta={}){
  const now=new Date().toISOString();
  return {app:'monotile',v:design&&design.art&&design.art.g&&design.art.g.some(g=>g.k==='text')?6:design&&(design.pics||design.picKept)?5:4,mode,design,meta:{name:meta.name||'',created:meta.created||now,saved:now,...(mode==='tiles'&&meta.spiral?{spiral:meta.spiral}:{})}};   // meta.spiral (07b): only once the Spiral view was used on this design; an older page ignores it
}
// is this saved design a strip? (its ring is read with other limits, 07b)
function isStripSym(d){const g=d&&gridOf(d.sym);return !!(g&&g.strip);}
function upgradeSave(o){
  const bad=()=>{throw new Error('bad');},str=v=>typeof v==='string'?v.slice(0,200):null;
  if(!o||typeof o!=='object'||Array.isArray(o))bad();
  const meta={name:'',created:null,saved:null};
  if(o.app==='monotile'&&Number.isFinite(o.v)&&o.v>SAVE_V)throw new Error('newer');
  if(o.app==='monotile'&&(o.v===6||o.v===5||o.v===4||o.v===3)){
    if(!['tiles','aperiodic'].includes(o.mode)||!o.design||typeof o.design!=='object'||Array.isArray(o.design))bad();
    const m=o.meta&&typeof o.meta==='object'?o.meta:{};
    return {app:'monotile',v:o.v>=5?o.v:4,mode:o.mode,design:o.design,meta:{name:str(m.name)||'',created:str(m.created),saved:str(m.saved),...(o.mode==='tiles'&&spiralRead(m.spiral,isStripSym(o.design))?{spiral:spiralRead(m.spiral,isStripSym(o.design))}:{})}};
  }
  // as before version 3: any other version number reads as version 2, none (or 0) as version 1
  if(o.app==='monotile'&&o.v){const {app,v,...design}=o;return {app:'monotile',v:4,mode:'tiles',design,meta};}
  if(o.app==='monotile'){
    const num=v=>Number.isFinite(v)&&Math.abs(v)<1e5,N=o.N,n=N*N;
    if(!SQUARE.sizes.includes(N)||!Array.isArray(o.tm)||!Array.isArray(o.tn)||o.tm.length!==n||o.tn.length!==n||![...o.tm,...o.tn].every(num))bad();
    const design={N,sym:'p1',count:1,s:Array(n).fill(0),h:o.tm.flatMap((m,k)=>[1,0,0,1,m*N,o.tn[k]*N]),view:{angle:o.angle,rot:o.rot}};
    if(o.deco)design.deco=o.deco;
    return {app:'monotile',v:4,mode:'tiles',design,meta};
  }
  if(o.app==='spectre'){const {app,...design}=o;return {app:'monotile',v:4,mode:'aperiodic',design,meta};}
  bad();
}
const NEWER='That file was made by a newer version of Monotile Sculptor. Reload the page to get the latest version.';
let tileMeta={};
// pm: nothing = the whole design (files, My designs, the clipboard), with its pictures; 'light' = autosaves and the kept design of the other mode: the ids of the pictures only (they are kept apart, 08k);
// 'none' = links: the photos are left out
const project=(pm)=>{const art=pm==='none'?S.art.filter(r=>r.g.k!=='photo'):S.art,T=art===S.art?S:{...S,art};return wrapSave('tiles',{N:S.N,sym:S.sym,count:S.count,theme:$('theme').value,...($('theme').value===MY_MIX?{mix:THEMES[MY_MIX]}:{}),straight:$('straight').checked,...(S.tall?tallDesign():{s:S.s,h:S.h.flat()}),pal,paint:S.paint.map(packLayer),...(art.length||!plainLayers(S)?{art:{...artSave(art,!!G.fixed),...layersSave(T)}}:{}),...picFields(art,pm),
  view:{...Object.fromEntries(['angle','stretch','rot','zoom','smooth'].map(id=>[id,val(id)])),...($('night').checked&&$('nightKeep').checked?{night:1}:{})},...(curveNow()&&S.curve?{curve:curveSave(S.curve)}:{})},spiralOn()?{...tileMeta,spiral:{kind:spiral.kind,m:spiral.m,n:spiral.n,on:true,...spOwn()}}:tileMeta);};   // (in the Spiral view the design is written as left in it, even if it was opened or begun flat)
// a strip with extra air (S.tall, 02e) writes only the tile's own cells: `own` as runs [first k, length, ...] and `h` for those cells, in that order.
// The air is not written. (An older page has no `s` to read and refuses the file.) At tall 0 a strip is written as before.
function tallDesign(){
  const own=[],h=[];
  for(let k=0;k<G.K;k++)if(S.s[k]!==AIR){const n=own.length;if(n&&own[n-2]+own[n-1]===k)own[n-1]++;else own.push(k,1);h.push(...S.h[k]);}
  return {tall:S.tall,own,h};
}
// and read back, strictly: the design with s and h for all n base cells
function tallRead(p,n){
  const int=Number.isInteger,bad=()=>{throw new Error('bad');};
  if(p.count!==1||p.s!==undefined||!Array.isArray(p.own)||!p.own.length||p.own.length%2||!Array.isArray(p.h))bad();
  const s=new Array(n).fill(AIR),h=Array.from({length:n},()=>I);let end=0,at=0;
  for(let r=0;r<p.own.length;r+=2){
    const a=p.own[r],len=p.own[r+1];
    if(!int(a)||!int(len)||a<end||len<1||a+len>n)bad();
    for(let k=a;k<a+len;k++,at+=6){s[k]=0;h[k]=p.h.slice(at,at+6);}
    end=a+len;
  }
  if(p.h.length!==at)bad();
  return {...p,s,h:h.flat()};
}
// open a tile design (any version); throws if it is not one
function openProject(saved){
  const w=upgradeSave(saved);if(w.mode!=='tiles')throw new Error('not tiles');
  let p=w.design;const num=v=>Number.isFinite(v)&&Math.abs(v)<1e5,grid=gridOf(p.sym);
  if(!grid||!grid.sizes.includes(p.N))throw new Error('bad');
  const tall=p.tall===undefined?0:p.tall;  // a strip's extra air (02e)
  if(p.tall!==undefined&&!(grid.strip&&Number.isInteger(tall)&&tall>=1&&tall<=grid.END))throw new Error('bad');
  const gr=grid.strip?grid.groups[p.sym](p.N,tall):grid.groups[p.sym](p.N),n=grid.base(p.N,Object.assign(gr,{N:p.N,sym:p.sym})).length;  // as setup() makes it: the fine square grid's base reads the kind of repeat
  if(tall)p=tallRead(p,n);
  if(gr.fixed){   // an exact pattern (02d): all its shapes, one species each, every map the identity
    if(p.N!==gr.P||p.count!==gr.kinds.length||!Array.isArray(p.s)||!Array.isArray(p.h)||p.s.length!==n||!p.s.every((v,k)=>v===k)||p.h.length!==6*n||!p.h.every((v,i)=>v===[1,0,0,1,0,0][i%6]))throw new Error('bad');
  }else if(![1,2].includes(p.count)||!Array.isArray(p.s)||!Array.isArray(p.h)||p.s.length!==n||!p.s.every(v=>v===0||v===1&&p.count===2||v===AIR&&gr.strip)||p.h.length!==6*n||!p.h.every(num)||gr.strip&&(p.count!==1||!p.s.every((v,k)=>v!==AIR||same(p.h.slice(6*k,6*k+6),I))))throw new Error('bad');
  const paint=[0,1].map(i=>unpackLayer(p.paint&&p.paint[i],p.pal||[]));
  // the pictures of photos: a file brings its own (read strictly, nothing registered until the whole design is accepted); an autosave names them and they are kept apart (08k)
  let pics,kept;try{pics=picsRead(p.pics);kept=picKeptRead(p.picKept);}catch(e){throw new Error('pics');}
  if(pics.size&&kept.size)throw new Error('pics');
  let art=p.art===undefined?NOART:artRead(p.art,p.count,p.sym),lost=0;
  const {layers,old,groups}=layersRead(p.art);
  {const got=photosCheck(art,pics.size?pics:kept,!!p.picKept);art=got.art;lost=got.lost;}
  if(pics.size)picsAdd(pics);
  if(art.some(r=>!layers.some(L=>L.id===lyOf(r.g))))throw new Error('bad paint');  // every stroke on a layer of the design
  load({N:p.N,sym:p.sym,count:p.count,tall,s:p.s.slice(),h:Array.from({length:n},(_,k)=>p.h.slice(6*k,6*k+6)),paint,art,layers,old,groups});
  // every copy must be one the kind of repeat makes (a Fine sixth turns tile saved by a faulty Detail change, 2026-12-18, was not)
  if(!G.fixed)for(let k=0;k<G.K;k++){const c=GRID.cellAt(...ap(S.h[k],...G.centres[k]));if(lookup(c[0],c[1]).k!==k)throw new Error('bad');}
  if(p.theme===MY_MIX&&Array.isArray(p.mix)&&p.mix.length===4&&p.mix.every(c=>/^#[0-9a-f]{6}$/i.test(c)))keepMix(p.mix);
  useTheme($('theme').value=Object.hasOwn(THEMES,p.theme)?p.theme:'Classic');
  if(Array.isArray(p.deco)&&p.deco.length)strokesToPaint(p.deco.filter(k=>/^#[0-9a-f]{6}$/i.test(k.c)&&num(k.w)&&Array.isArray(k.p)&&k.p.length&&k.p.every(q=>num(q[0])&&num(q[1]))));
  $('straight').checked=p.straight===true;cache=null;
  if(p.curve)S.curve=curveRead(p.curve); // a curve that no longer ties together is left out
  setSlider('stretch',1); // designs from before Stretch are not stretched
  setSlider('smooth',0);  // and one saved without a number for Smooth edges was drawn with none
  $('night').checked=!!(p.view&&p.view.night===1);  // P10: night tiles only when saved with the design
  for(const [id,v] of Object.entries(p.view||{}))if(id!=='night'&&$(id)&&num(v))setSlider(id,v);
  if(G.strip)stripSync(true);else if(stripOn)stripDrop();  // a strip opened from a file keeps its own view (02e)
  tileMeta=w.meta;spiralOpen(w.meta.spiral);
  if(lost)say(lost===1?'A photo of this design could not be found on this computer, so it was left out.':lost+' photos of this design could not be found on this computer, so they were left out.',true);
}
// open any saved design from a file, switching editors if needed
function openFile(text,name){
  let w;
  // a backup of My designs adds its designs there
  try{const o=JSON.parse(text);if(o&&o.app==='monotile'&&o.backup===1&&Array.isArray(o.designs)){galleryRestore(o);return true;}}catch(e){}
  try{w=upgradeSave(JSON.parse(text));}catch(e){say(e.message==='newer'?NEWER:'That file is not a Monotile Sculptor design.');return false;}
  tourAway();galleryFlush();  // the last change to what is on screen, before it goes
  // a file is not an entry of My designs: let go of the entry first (before the refresh, which may join entries up)
  const gk=w.mode==='aperiodic'?'aper':'tiles'+(w.design&&w.design.count),gWas=galleryCur[gk],gLost=galleryLost[gk];
  galleryForget(gk,true);
  try{
    if(w.mode==='aperiodic')aper.open(w);
    else{
      // a design with the other number of tiles switches mode: the one on screen is kept for its own mode
      const before=copy(S),angle0=val('angle'),stretch0=val('stretch'),smooth0=val('smooth'),theme=$('theme').value,mixWas=THEMES[MY_MIX],straight=$('straight').checked,mine=w.design.count!==S.count?JSON.stringify(project('light')):null;
      try{openProject(w);}catch(e){load(before);fitSet({angle:angle0,stretch:stretch0,smooth:smooth0});if(mixWas)keepMix(mixWas);useTheme($('theme').value=theme);$('straight').checked=straight;cache=null;refresh();throw e;}
      if(mine){keepDesign(before.count,mine);keptDoc[before.count]=before[DOC];keptSig[before.count]=galleryMarkOf(before[DOC]);}
      if(G.fixed&&!(before.count>2)){slots[before.count+before.sym]={t:before,angle:angle0,stretch:stretch0,sig:galleryMarkOf(before[DOC])};cameFrom={count:before.count,sym:before.sym};}  // One tile / Two tiles lead back to it (17)
      aper.leave();before.view={angle:angle0,stretch:stretch0,smooth:smooth0,theme:{name:theme,mix:mixWas}};remember(before);refresh();
    }
    say('Opened '+name);return true;
  }catch(e){if(gWas){galleryCur[gk]=gWas;galleryKeep();}if(gLost)galleryLost[gk]=gLost;else delete galleryLost[gk];gallerySync();say(e&&e.message==='pics'?'That file has a picture this page cannot use (it is not a plain PNG, JPEG or WebP, or it is too big), so it was not opened.':'That file could not be opened. It may be damaged.');return false;}
}
// The autosaves live in localStorage, which holds about 5 million characters: a huge painting does not fit, and what is
// there stays an older one. tooBig remembers that (item -> its editor's key in My designs), so the page opens the full
// design from My designs instead (galleryBring, 30).
let tooBig={};try{tooBig=JSON.parse(localStorage.getItem('monotile-toobig'))||{};}catch(e){}
function keepLocal(item,text,key){
  const mark=()=>localStorage.setItem('monotile-toobig',JSON.stringify(tooBig));
  try{localStorage.setItem(item,text);if(tooBig[item]){delete tooBig[item];mark();}}
  catch(e){
    if(tooBig[item]===key)return;
    tooBig[item]=key;
    // not even room for the mark: the old copy goes, if the design has an entry to come back from
    try{mark();}catch(e2){try{if(galleryCur[key]){localStorage.removeItem(item);mark();}}catch(e3){}}
  }
}
let saveTimer;
function autosaveWrite(){try{keepLocal('monotile',JSON.stringify(project('light')),'tiles'+S.count);picKeep('monotile',picIdsOf(S.art));}catch(e){}}
function autosave(){clearTimeout(saveTimer);if(timer||tourHolds||firstHolds())return;galleryAuto();saveTimer=setTimeout(autosaveWrite,600);}
