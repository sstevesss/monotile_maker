// ---------- photos in tiles (phase 12, version A) ----------
// A photo is a paint recipe like a stamp: photo{id,o,F,op?} (o: its middle in grid units, F: the frame [x axis, y axis] in B-space
// of the unit square -1..1, so half the picture's width along x and half its height along y). It has ONE record, on the tile it
// lies on (the rule of the marks of Look: ownCopy, 08b), so every copy of that tile shows it, turned and flipped with the copy, cut
// at the tile's edge, and it never spills into a neighbour. On exact shapes (02d) it follows the Inside rule: the tile it lies on
// and the twins on every placement of its shape; it never carries a paint mode (pm).
// The picture itself is never in the recipe: `id` names it in PICS, one entry per picture for the whole visit (a short hash of
// its bytes), so Undo, copies and Paste share it. Pictures are made small on the way in (photoImport: redrawn on a canvas, the
// long side at most PIC_SIDE, as WebP; nothing of the original file is kept, so the place and time a phone writes into a photo
// never travel) and decoded once into an ImageBitmap, which drawing uses; nothing is ever decoded while drawing.
// Saving: design.pics {id: data URL} in a v5 file only when the design has a photo (16); autosaves keep them apart (picKeep).
const PIC_ID=/^p[0-9a-f]{12}$/;
const PIC_URL=/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/;
const PIC_SIDE=1024;            // the long side of a picture made by an import, in pixels
const PIC_READ_SIDE=2048;       // the longest side a picture in a file may have
const PIC_READ_AREA=3.2e6;      // and the most pixels
const PIC_CHARS=900000;         // the longest data URL of one picture
const PHOTO_MAX=8;              // photos in one design (different pictures)
const PHOTO_FILE_MAX=40e6;      // the biggest file an import looks at
const PHOTO_FAIL='This picture could not be read. Try a JPG or PNG.';
const PICS=new Map();           // id -> {url, w, h, bmp (ImageBitmap once decoded), state: 'idle'|'loading'|'ready'|'bad'}
let picsBad=new Set();          // pictures that would not decode (said once)
// a short name from the picture's bytes (two 32-bit hashes of the data URL): the same picture always gets the same id
function picHash(str){
  let h1=0xdeadbeef^str.length,h2=0x41c6ce57^str.length;
  for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return 'p'+(h2>>>0).toString(16).padStart(8,'0')+(h1>>>0).toString(16).padStart(8,'0').slice(0,4);
}
// what a picture in a file is, read from its own header without decoding it: {w,h} or null (not a PNG, JPEG or WebP data URL of
// the kind it says, too long, or too big in pixels). Files come from anywhere: never an SVG, never an address on the web.
function picInfo(url){
  if(typeof url!=='string'||url.length<60||url.length>PIC_CHARS)return null;
  const m=PIC_URL.exec(url);if(!m)return null;
  let bin;try{bin=atob(m[2]);}catch(e){return null;}
  const u=i=>bin.charCodeAt(i),be32=i=>((u(i)<<24)|(u(i+1)<<16)|(u(i+2)<<8)|u(i+3))>>>0,le24=i=>u(i)|(u(i+1)<<8)|(u(i+2)<<16);
  let w=0,h=0;
  if(m[1]==='png'){
    if(bin.length<33||bin.slice(0,8)!=='\x89PNG\r\n\x1a\n'||bin.slice(12,16)!=='IHDR')return null;
    w=be32(16);h=be32(20);
  }else if(m[1]==='jpeg'){
    if(bin.length<20||u(0)!==0xFF||u(1)!==0xD8)return null;
    let i=2;
    while(i+9<bin.length){
      if(u(i)!==0xFF){i++;continue;}
      const mk=u(i+1);
      if(mk===0xFF){i++;continue;}
      if(mk>=0xC0&&mk<=0xCF&&mk!==0xC4&&mk!==0xC8&&mk!==0xCC){h=(u(i+5)<<8)|u(i+6);w=(u(i+7)<<8)|u(i+8);break;}
      if(mk===0xD8||mk===0x01||(mk>=0xD0&&mk<=0xD7)){i+=2;continue;}
      i+=2+((u(i+2)<<8)|u(i+3));
    }
  }else{
    if(bin.length<30||bin.slice(0,4)!=='RIFF'||bin.slice(8,12)!=='WEBP')return null;
    const tag=bin.slice(12,16);
    if(tag==='VP8 '){if(u(23)!==0x9d||u(24)!==0x01||u(25)!==0x2a)return null;w=(u(26)|(u(27)<<8))&0x3fff;h=(u(28)|(u(29)<<8))&0x3fff;}
    else if(tag==='VP8L'){if(u(20)!==0x2f)return null;const b=u(21)|(u(22)<<8)|(u(23)<<16)|(u(24)<<24);w=(b&0x3fff)+1;h=((b>>>14)&0x3fff)+1;}
    else if(tag==='VP8X'){w=le24(24)+1;h=le24(27)+1;}
    else return null;
  }
  if(!(w>=1&&h>=1)||w>PIC_READ_SIDE||h>PIC_READ_SIDE||w*h>PIC_READ_AREA)return null;
  return {w,h};
}
// a picture into the registry, checked as for a file (throws if it is not one); returns its id. A picture with the same id and
// other bytes is refused (a clash could only be made on purpose).
function picPut(url,bmp){
  const info=picInfo(url);if(!info)throw new Error('bad picture');
  const id=picHash(url),was=PICS.get(id);
  if(was){if(was.url!==url)throw new Error('picture clash');if(bmp&&!was.bmp){was.bmp=bmp;was.state='ready';}else if(bmp&&bmp.close)bmp.close();return id;}
  PICS.set(id,{url,w:info.w,h:info.h,bmp:bmp||null,state:bmp?'ready':'idle'});
  return id;
}
// the decoded picture, or null while it is not ready (it is then being decoded, and the pictures are drawn again when it is)
function picBitmap(id){
  const e=PICS.get(id);if(!e)return null;
  if(e.state==='ready')return e.bmp;
  if(e.state==='idle')picDecode(id);
  return null;
}
const picReady=id=>{const e=PICS.get(id);return !!e&&e.state==='ready';};
function picDecode(id){
  const e=PICS.get(id);if(!e||e.state!=='idle')return e&&e.promise;
  e.state='loading';
  e.promise=(async()=>{
    try{
      const img=new Image();img.src=e.url;await img.decode();
      e.bmp=await createImageBitmap(img);e.state='ready';
    }catch(err){e.state='bad';picsBad.add(id);if(picsBad.size===1)say('A photo in this design could not be shown (its picture is damaged).');}
    picsFresh();
  })();
  return e.promise;
}
// a promise for the pictures of the strokes that are not decoded yet (null when all are, or will never be)
function picsPending(art){
  const ps=[];for(const id of picIdsOf(art||S.art)){const e=PICS.get(id);if(!e)continue;if(e.state==='idle')picDecode(id);if(e.state==='idle'||e.state==='loading')ps.push(e.promise);}
  return ps.length?Promise.all(ps):null;
}
// every picture that is wanted (the ids in a list of strokes), decoded: exports wait for this
function picsWait(art){
  const ps=[];for(const id of picIdsOf(art||S.art)){const e=PICS.get(id);if(e&&e.state==='idle')picDecode(id);if(e&&e.promise&&e.state!=='ready')ps.push(e.promise);}
  return Promise.all(ps);
}
// a picture became ready: the ready pictures of the strokes are made again (they were drawn without it)
function picsFresh(){
  for(const slot of Object.values(artPics))for(const e of slot)if(e){e.k=0;if(e.job)dropJob(e);}
  artVer++;if(typeof objThumbs!=='undefined')objThumbs=new WeakMap();
  redraw();if(typeof xPreview==='function'&&$('xwin')&&$('xwin').open)xPreview();
}
// ----- what a design uses
function picIdsOf(art){const ids=new Set();for(const r of art||NOART)if(r.g.k==='photo')ids.add(r.g.id);return ids;}
// the pictures of a list of strokes, as saved: {id: data URL}
function picsPack(art){const o={};for(const id of [...picIdsOf(art)].sort()){const e=PICS.get(id);if(e)o[id]=e.url;}return o;}
// design.pics read back, refusing anything odd: a Map id -> url (nothing is registered yet: picsAdd does that, once the whole file is accepted)
function picsRead(o){
  const out=new Map();
  if(o===undefined)return out;
  if(!o||typeof o!=='object'||Array.isArray(o))throw new Error('bad pictures');
  const ks=Object.keys(o);if(ks.length>PHOTO_MAX)throw new Error('bad pictures');
  for(const k of ks){
    const url=o[k];
    if(!PIC_ID.test(k)||typeof url!=='string'||!picInfo(url)||picHash(url)!==k)throw new Error('bad pictures');
    const was=PICS.get(k);if(was&&was.url!==url)throw new Error('bad pictures');
    out.set(k,url);
  }
  return out;
}
function picsAdd(map){for(const [id,url] of map)if(!PICS.has(id)){const got=picPut(url);if(got!==id)throw new Error('bad pictures');}}
// every photo of a list of strokes must have its picture (a file that does not is refused); with `soft` the photos without one are
// taken out instead (autosaves keep their pictures apart, and the other copy may be gone): the list, and how many went
function photosCheck(art,have,soft){
  const ok=id=>soft?PICS.has(id):have.has(id);
  let bad=0;for(const r of art)if(r.g.k==='photo'&&!ok(r.g.id))bad++;
  if(!bad)return {art,lost:0};
  if(!soft)throw new Error('bad paint');
  return {art:art.filter(r=>r.g.k!=='photo'||ok(r.g.id)),lost:bad};
}
// ----- drawing
// the photo as drawn into the canvas set to B-space; m: the frame (frameOf, 08b). The unit square -1..1 is the whole picture.
function photoDraw(c,g,m){
  const b=picBitmap(g.id);if(!b)return;
  c.save();c.transform(m.a,m.b,m.c,m.d,m.e,m.f);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(b,-1,-1,2,2);c.restore();
}
// the colour of the photo at u (-1..1 across and down its frame): '#rrggbb', or null outside it or where it is see-through
let photoCx=null;
function photoSample(g,u){
  if(Math.abs(u[0])>1||Math.abs(u[1])>1)return null;
  const b=picBitmap(g.id);if(!b)return '#808080';
  if(!photoCx)photoCx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  photoCx.canvas.width=photoCx.canvas.height=1;
  const x=Math.min(b.width-1,Math.max(0,Math.floor((u[0]+1)/2*b.width))),y=Math.min(b.height-1,Math.max(0,Math.floor((u[1]+1)/2*b.height)));
  photoCx.clearRect(0,0,1,1);photoCx.drawImage(b,x,y,1,1,0,0,1,1);
  const d=photoCx.getImageData(0,0,1,1).data;if(d[3]<30)return null;
  return '#'+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,'0')).join('');
}
// ----- placing a photo in a tile
// the tile's own box in B-space, and the half sizes of a photo of proportions w:h that covers it, keeping its proportions
// (like "background-size: cover"), centred
function photoCover(s,w,h){
  const B=Bm(),tb=tileBoxB(s,B),cx=(tb[0]+tb[2])/2,cy=(tb[1]+tb[3])/2,bw=Math.max(1e-3,tb[2]-tb[0]),bh=Math.max(1e-3,tb[3]-tb[1]),a=w/h;
  let hw=bw/2,hh=hw/a;if(hh<bh/2){hh=bh/2;hw=hh*a;}
  return {cx,cy,hw,hh};
}
// the recipe of picture `id` filling tile copy o ({s,t}): upright in the tile's own frame, then carried to where that copy lies in
// the plane (the records turn it back), with the layer and opacity of the moment
function photoRecipe(id,o,op){
  const e=PICS.get(id),{cx,cy,hw,hh}=photoCover(o.s,e.w,e.h),Bi=invA(Bm());
  const g0={k:'photo',id,o:[Bi[0]*cx+Bi[2]*cy,Bi[1]*cx+Bi[3]*cy],F:[hw,0,0,hh],fill:1};   // fill:1 = "covers its tile": after a change of the tile's shape it covers it again (photoRefill)
  const g=affineRecipe(g0,o.t);delete g.live;
  const ly=paintLayer()||layersOf(S).at(-1).id;if(ly>1)g.ly=ly;
  if(op!==undefined&&op<1)g.op=op;
  return g;
}
// picture `id` into the tile nearest the middle of the view, as one Undo step, picked with Select. Says why and returns false when it cannot
function photoPlace(id){
  if(aperOn()){say('Photos go into tiles that repeat. Pick One tile or Two tiles first.');return false;}
  if(!PICS.has(id))return false;
  const have=picIdsOf(S.art);
  if(!have.has(id)&&have.size>=PHOTO_MAX){say(`A design can hold ${PHOTO_MAX} photos at most. Delete one first.`);return false;}
  const mid=toGrid(...viewMid()),o0=ownerAt(mid[0],mid[1]),o=G.strip&&!stripShown(o0)?{s:0,t:I}:o0;   // (a strip: a photo put down over the air or a row not shown goes on the tile of row 0)
  const op=Math.round(val('op'))/100,g=photoRecipe(id,o,op);
  let recs=recordsFor(g);
  if(!recs.length||(!G.fixed&&recs[0].s!==o.s))recs=G.fixed?recs:[{s:o.s,T:inv(o.t),g}];  // (an odd shape: the tile in the middle of the view it is)
  if(!recs.length){say('There was nothing to put down.');return false;}
  const before=copy(S);
  if(!(tool==='paint'&&paintTool==='select'))cmdPaint('select');
  S.art=S.art.concat(recs);remember(before);
  const items=[{g,h:[1,0,0,1,0,0]}];spdPinsClear();sel={items,...selBoxFor(items),art:S.art};
  refresh();syncSelBar();
  say('Photo placed in the tile. Drag it to move it; the corners size it and the round knob turns it. Undo takes it away.');
  return true;
}

// ----- bringing a picture in: decoded once, drawn again on a canvas (so no hidden camera details, place or turn tag travel with it), shrunk, kept as WebP
// A picture is read on this computer only. Nothing is sent anywhere.
const PHOTO_TIP='Photo: put a picture from your computer into the tile nearest the middle of the view. It is read here and never sent anywhere. Then move, turn or size it with Select. Paint goes over it';
const photoLast={ms:0,w:0,h:0,chars:0};
function blobUrl(b){return new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b);});}
const canvasBlob=(c,type,q)=>new Promise(ok=>c.toBlob(ok,type,q));
async function photoPrepare(file){
  const t0=performance.now();
  if(file.size>PHOTO_FILE_MAX)throw new Error('big');
  let bmp;
  try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'});}catch(e){throw new Error('read');}   // the turn tag in the file is honoured here, and only here
  let w=bmp.width,h=bmp.height;
  if(!w||!h||w*h>2.5e8){bmp.close();throw new Error('read');}
  let k=Math.min(1,PIC_SIDE/Math.max(w,h)),q=0.85,out=null,url='';
  for(let tries=0;tries<5;tries++){
    const cw=Math.max(1,Math.round(w*k)),ch=Math.max(1,Math.round(h*k)),c=document.createElement('canvas');c.width=cw;c.height=ch;
    const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(bmp,0,0,cw,ch);
    let blob=await canvasBlob(c,'image/webp',q);
    if(!blob||blob.type!=='image/webp'){const f=document.createElement('canvas');f.width=cw;f.height=ch;const y=f.getContext('2d');y.fillStyle='#fff';y.fillRect(0,0,cw,ch);y.drawImage(c,0,0);blob=await canvasBlob(f,'image/jpeg',q);}
    if(!blob)throw new Error('read');
    url=await blobUrl(blob);out=c;
    if(url.length<=PIC_CHARS)break;
    k*=0.8;q=Math.max(0.6,q-0.08);url='';
  }
  bmp.close();
  if(!url)throw new Error('read');
  const fin=await createImageBitmap(out);
  photoLast.ms=performance.now()-t0;photoLast.w=out.width;photoLast.h=out.height;photoLast.chars=url.length;
  return {url,bmp:fin};
}
let photoBusy=false;
async function photoImport(file){
  if(!file||photoBusy)return false;
  if(aperOn()){say('Photos go into tiles that repeat. Pick One tile or Two tiles first.');return false;}
  const have=picIdsOf(S.art);
  if(have.size>=PHOTO_MAX){say(`A design can hold ${PHOTO_MAX} photos at most. Delete one first.`);return false;}
  photoBusy=true;say('Reading the picture...');
  try{
    const {url,bmp}=await photoPrepare(file),id=picPut(url,bmp);
    if(!id){say(PHOTO_FAIL,true);return false;}
    return photoPlace(id);
  }catch(e){say(PHOTO_FAIL,true);return false;}
  finally{photoBusy=false;}
}
function photoPick(){if(aperOn()){say('Photos go into tiles that repeat. Pick One tile or Two tiles first.');return;}$('photoIn').click();}

// Fill the tile: the picked photos made to cover their own tile again (proportions kept, centred), as one Undo step
// photo g (record r) covering its tile again, with the same layer, name, hiding, group and opacity
function photoRefit(r,g){
  const n=photoRecipe(g.id,{s:r.s,t:inv(r.T)},g.op);
  for(const k of ['ly','nm','hd','gi','op']){if(g[k]!==undefined)n[k]=g[k];else delete n[k];}
  return n;
}
// After any change of the tile's shape (called by refresh, 06, which every such change ends with; Undo goes back to the state before, so it is the same step): a photo that covers its tile
// (fill:1) and no longer does is made to cover the new tile box again, keeping its proportions. One that still covers it stays put.
// (While a push is dragged the ready picture is bent and the photo itself moves on release: filling live would cost speed.)
function photoRefill(){
  if(G.fixed||aperOn())return;
  let any=false;for(const r of S.art)if(r.g.fill){any=true;break;}
  if(!any)return;
  const B=Bm(),seen=new Set();let map=null;
  for(const r of S.art){
    const g=r.g;if(!g.fill||seen.has(g))continue;seen.add(g);
    if(!PICS.has(g.id)||!isOwn(g))continue;
    const m=frameOf(affineRecipe(g,r.T),B,B),im=invA([m.a,m.b,m.c,m.d,m.e,m.f]),tb=tileBoxB(r.s,B);
    let ok=true;
    for(const [x,y] of [[tb[0],tb[1]],[tb[2],tb[1]],[tb[0],tb[3]],[tb[2],tb[3]]]){const u=ap(im,x,y);if(Math.abs(u[0])>1.004||Math.abs(u[1])>1.004){ok=false;break;}}
    if(!ok)(map||(map=new Map())).set(g,photoRefit(r,g));
  }
  if(map)S.art=artWith(S.art,map);
}
function photoFill(){
  const its=sel&&sel.art===S.art?sel.items.filter(i=>i.g.k==='photo'):[];
  if(!its.length){say('Pick a photo with Select first, then Fill the tile.');return false;}
  const map=new Map(),now=new Map();
  for(const it of its){
    const r=S.art.find(r=>r.g===it.g);if(!r||!PICS.has(it.g.id))continue;
    const g=photoRefit(r,it.g);
    map.set(it.g,g);now.set(it.g,g);
  }
  if(!map.size)return false;
  const before=copy(S);S.art=artWith(S.art,map);remember(before);
  const items=sel.items.map(i=>now.has(i.g)?{g:now.get(i.g),h:[1,0,0,1,0,0]}:i);
  spdPinsClear();sel={items,...selBoxFor(items),art:S.art};refresh();syncSelBar();
  say('The photo now fills its tile.');return true;
}

// ----- in a design, and kept between visits
// design.pics (files, My designs, the clipboard): {id: data URL}, read strictly (picsRead). design.picKept (autosaves): the ids only.
function picFields(art,pm){
  const ids=picIdsOf(art);if(!ids.size||pm==='none')return {};
  return pm==='light'?{picKept:[...ids].sort()}:{pics:picsPack(art)};
}
function picKeptRead(a){
  const s=new Set();if(a===undefined)return s;
  if(!Array.isArray(a)||a.length>PHOTO_MAX)throw new Error('bad pictures');
  for(const id of a){if(typeof id!=='string'||!PIC_ID.test(id))throw new Error('bad pictures');s.add(id);}
  return s;
}
// The pictures of the autosaves are kept apart from the designs (the design text stays small and quick) under 'monotile-pics'
// ({id: data URL}, only the pictures some autosave names) and 'monotile-picuse' ({autosave: [ids]}). They are written only when the set
// of pictures of an autosave changes, and read back when the page opens (below).
const PIC_STORE='monotile-pics',PIC_USE='monotile-picuse';
let picUse={},picFull=false;
try{const u=JSON.parse(localStorage.getItem(PIC_USE));if(u&&typeof u==='object'&&!Array.isArray(u))for(const [k,v] of Object.entries(u))if(Array.isArray(v)&&v.length<=PHOTO_MAX&&v.every(id=>PIC_ID.test(id)))picUse[k]=v;}catch(e){}
// Other tabs write the same two keys, so nothing here trusts what this tab remembers: the small 'picuse' is read fresh each
// time, the big store only when something must be written (or checked for a missing id by a plain text search).
function picUseRead(){
  const u={};
  try{const x=JSON.parse(localStorage.getItem(PIC_USE));if(x&&typeof x==='object'&&!Array.isArray(x))for(const [k,v] of Object.entries(x))if(Array.isArray(v)&&v.length<=PHOTO_MAX&&v.every(id=>PIC_ID.test(id)))u[k]=v;}catch(e){}
  return u;
}
function picKeep(item,ids){
  const list=[...ids].sort(),fresh=picUseRead(),was=fresh[item]||[];
  if(list.join()===was.join()){
    if(!list.length)return;
    let raw='';try{raw=localStorage.getItem(PIC_STORE)||'';}catch(e){}
    if(list.every(id=>raw.includes('"'+id+'"')))return;   // named and really there
  }
  if(list.length)fresh[item]=list;else delete fresh[item];
  const all=new Set();for(const l of Object.values(fresh))for(const id of l)all.add(id);
  let old={};try{const x=JSON.parse(localStorage.getItem(PIC_STORE));if(x&&typeof x==='object'&&!Array.isArray(x))old=x;}catch(e){}
  const o={};
  for(const id of [...all].sort()){
    const e=PICS.get(id);
    if(e)o[id]=e.url;
    else if(typeof old[id]==='string'&&picInfo(old[id])&&picHash(old[id])===id){o[id]=old[id];try{picPut(old[id]);}catch(e2){}}   // another tab's picture: carried over
  }
  try{localStorage.setItem(PIC_STORE,JSON.stringify(o));localStorage.setItem(PIC_USE,JSON.stringify(fresh));picUse=fresh;picFull=false;}
  catch(e){
    // no room: say so, once, and let the page open the whole design from My designs next time (16: tooBig, 30: galleryBring)
    const key=item==='monotile'?'tiles'+S.count:'tiles'+item.slice(-1);
    tooBig[item]=key;try{localStorage.setItem('monotile-toobig',JSON.stringify(tooBig));}catch(e2){}
    if(!picFull){picFull=true;say('There is no room left in this browser to keep your photos between visits. Your design is still saved in My designs.',true);}
  }
}
function picStoreLoad(){
  let o=null;try{o=JSON.parse(localStorage.getItem(PIC_STORE));}catch(e){}
  if(!o||typeof o!=='object'||Array.isArray(o))return;
  for(const [k,url] of Object.entries(o).slice(0,PHOTO_MAX*3)){
    try{if(PIC_ID.test(k)&&typeof url==='string'&&picInfo(url)&&picHash(url)===k&&!PICS.has(k))picPut(url);}catch(e){}
  }
}
picStoreLoad();
