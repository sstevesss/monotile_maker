// ---------- share by link ----------
// A link carries the whole design after '#', which browsers never send to the server:  page#d=<text>
// <text> is base64url of the deflate-compressed JSON of the wrapper (meta: the name only), its long lists of numbers packed (linkPack). Tile designs are
// stored compactly, as the starters are (compactDesign / expandDesign, marked c:1). A painting that makes the link
// longer than LINK_MAX characters is left out (the shape, colours and view still go), and the page says so.
const LINK_MAX=8000,LINK_READ_MAX=400000,LINK_TEXT_MAX=20e6;
function compactDesign(d){
  const maps=[],seen=new Map(),idx=[],n=d.h.length/6;   // (a tall strip has no s: h holds its own cells only)
  for(let k=0;k<n;k++){
    const m=d.h.slice(6*k,6*k+6),key=m.join(',');let i=seen.get(key);
    if(i===undefined){i=maps.length;seen.set(key,i);maps.push(m);}idx.push(i);
  }
  let w=1;while(64**w<maps.length)w++;
  const enc=idx.map(i=>{let s='';for(let j=0;j<w;j++){s=IDX[i%64]+s;i=Math.floor(i/64);}return s;}).join('');
  const {s,h,...rest}=d;return {...rest,c:1,...(s?{s:s.map(v=>v===AIR?'a':v).join('')}:{}),u:maps,i:enc,...(w>1?{w}:{})};
}
// back to the usual s and h; anything odd makes h fail the checks in openProject
function expandDesign(d){
  const own=d.s===undefined&&d.tall!==undefined;
  if(!own&&typeof d.s!=='string'||typeof d.i!=='string'||!Array.isArray(d.u))throw new Error('bad');
  const w=d.w||1,idx=[];
  for(let i=0;i<d.i.length;i+=w){let v=0;for(let j=0;j<w;j++)v=v*64+IDX.indexOf(d.i[i+j]);idx.push(v);}
  const {c,u,i,w:_,...rest}=d;
  return {...rest,...(own?{}:{s:[...d.s].map(c=>c==='a'?AIR:Number(c))}),h:idx.flatMap(k=>Array.isArray(u[k])&&u[k].length===6?u[k]:[NaN])};
}
const linkB64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
// ----- lists of numbers in a link. A stroke is hundreds of points close together, so its list is written as the small steps from point
// to point, in whole hundredths (or whatever the list needs), as bytes after the JSON with a 0 byte between (JSON never holds one).
// In the JSON the list leaves {"~":1}. Only lists that come back exactly the same are written this way; links made before
// (2026-12-25) hold plain JSON and open as ever. Each list: how many numbers, 2*(decimal places)+(1 if they are x,y pairs), the steps.
const LINK_NUMS_MIN=8,LINK_NUMS_MAX=2e6;
function stepsOf(v){
  let q=0;for(;q<7;q++){const m=10**q;if(v.every(x=>Math.abs(x)<1e8&&Math.round(x*m)/m===x))break;}if(q===7)return null;
  const m=10**q,put=(by,n)=>{while(n>127){by.push(n%128|128);n=Math.floor(n/128);}by.push(n);};let best=null;
  for(const dim of v.length%2?[1]:[2,1]){
    const by=[];put(by,v.length);put(by,2*q+dim-1);
    for(let i=0;i<v.length;i++){const d=Math.round(v[i]*m)-(i<dim?0:Math.round(v[i-dim]*m));put(by,d<0?-2*d-1:2*d);}
    if(!best||by.length<best.length)best=by;
  }
  return best;
}
function linkPack(o){
  const out=[];
  const walk=v=>{
    if(!v||typeof v!=='object')return v;
    if(Array.isArray(v)){if(v.length>=LINK_NUMS_MIN&&v.every(x=>typeof x==='number')){const by=stepsOf(v);if(by){out.push(by);return {'~':1};}}return v.map(walk);}
    return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,walk(x)]));
  };
  const text=JSON.stringify(walk(o));return out.length?[text,Uint8Array.of(0),...out.map(b=>Uint8Array.from(b))]:[text];
}
// the JSON text with its lists put back; throws if the bytes do not fit it
function linkUnpack(bytes){
  const cut=bytes.indexOf(0),dec=new TextDecoder();if(cut<0)return dec.decode(bytes);
  let at=cut+1,all=0;const bad=()=>{throw new Error('bad');};
  const get=()=>{let n=0,f=1;for(;;){if(at>=bytes.length||f>2**49)bad();const b=bytes[at++];n+=(b&127)*f;if(b<128)return n;f*=128;}};
  const o=JSON.parse(dec.decode(bytes.subarray(0,cut)),(k,v)=>{
    if(!v||v['~']!==1)return v;
    const n=get(),how=get(),dim=how%2+1,m=10**(how>>1),w=[];if(how>13||n>bytes.length-at||(all+=n)>LINK_NUMS_MAX)bad();
    for(let i=0;i<n;i++){const e=get();w.push((i<dim?0:w[i-dim])+(e%2?-(e+1)/2:e/2));}
    return w.map(x=>x/m);
  });
  if(at!==bytes.length)bad();return JSON.stringify(o);
}
// parts: texts and bytes, joined
async function linkSqueeze(...parts){
  const st=new Blob(parts).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return linkB64(new Uint8Array(await new Response(st).arrayBuffer()));
}
// the text of a link, refusing anything that would unpack to more than LINK_TEXT_MAX bytes
async function linkUnsqueeze(t){
  if(t.length>LINK_READ_MAX)throw new Error('long');
  const s=atob(t.replace(/-/g,'+').replace(/_/g,'/')),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
  const r=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let n=0;
  for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>LINK_TEXT_MAX){r.cancel();throw new Error('big');}parts.push(value);}
  return linkUnpack(new Uint8Array(await new Blob(parts).arrayBuffer()));
}
// a link to what is on screen: {url, dropped (the painting was left out), long (over LINK_MAX even so)}
async function shareLink(){
  const ap=aperOn(),w0=ap?aper.save():project('none'),photos=ap?0:picIdsOf(S.art).size;
  const w={app:w0.app,v:w0.v,mode:w0.mode,design:ap?w0.design:compactDesign(w0.design),meta:{name:w0.meta.name||''}};
  let t=await linkSqueeze(...linkPack(w)),dropped=false;
  if(t.length>LINK_MAX&&!ap&&(w.design.paint.some(Boolean)||w.design.art)){
    const {art,...rest}=w.design;w.design={...rest,pal:[],paint:[null,null]};t=await linkSqueeze(...linkPack(w));dropped=true;
  }
  return {url:location.href.split('#')[0]+'#d='+t,dropped,photos,long:t.length>LINK_MAX};
}
async function shareClick(note){
  const show=(html,link)=>{note.replaceChildren();note.hidden=false;
    for(const [i,line] of html.entries()){if(i)note.append(document.createElement('br'));note.append(line);}
    if(link){const f=document.createElement('input');f.type='text';f.readOnly=true;f.value=link;f.title='The link: select it and copy';f.className='linkField';
      f.onfocus=()=>f.select();note.append(f);f.focus();}};
  if(!self.CompressionStream){show(['Links cannot be made in this browser. Use Save instead, and send the file.']);return;}
  let r;try{r=await shareLink();}catch(e){show(['The link could not be made.']);return;}
  const extra=[];
  if(r.photos)extra.push(r.photos===1?'The photo was left out: links are too small to carry pictures. To share it, use Save and send the file.':'The photos were left out: links are too small to carry pictures. To share them, use Save and send the file.');
  if(r.dropped)extra.push('The painting is too detailed for a link, so it was left out. To share it too, use Save and send the file.');
  if(r.long)extra.push('This link is long: some chat apps may cut it short. Saving a file is safer.');
  // on a phone, the phone's own share sheet; otherwise copy it
  if(phone()&&navigator.share){
    try{await navigator.share({title:'Monotile design',url:r.url});show(['Shared.',...extra]);return;}
    catch(e){if(e&&e.name==='AbortError')return;}
  }
  try{await navigator.clipboard.writeText(r.url);show(['Link copied. Anyone who opens it sees this design (it opens in their own browser; nothing is uploaded).',...extra]);}
  catch(e){show(['Copy this link:',...extra],r.url);}
}
$('share').onclick=()=>shareClick($('shareNote'));
// Opening a page with a link in it opens the design (asking first if it would replace an edited tile).
// The link is then taken out of the address, so reloading keeps your own work.
async function openLink(){
  const m=/^#[dx]=([A-Za-z0-9_-]+)$/.exec(location.hash);if(!m)return;hideHello(true);
  history.replaceState(null,'',location.href.split('#')[0]);
  await galleryBrought;const r=await openShared(m[1]);if(r!==true)say(r,true);
}
// open what a link or code holds: a whole design, or a brush, palette or gradient (33). true, or what went wrong in words
async function openShared(text){
  const broken='That link is damaged or incomplete (it may have been cut short). Nothing was changed.';
  if(!self.DecompressionStream)return 'Links cannot be opened in this browser. Ask for the saved file instead.';
  let o;
  try{o=JSON.parse(await linkUnsqueeze(text));if(o&&o.design&&o.design.c===1)o.design=expandDesign(o.design);}catch(e){return broken;}
  if(o&&o.app==='monotile'&&typeof o.share==='string'){try{say(codeAdd(o),true);return true;}catch(e){return broken;}}
  const name=o&&o.meta&&typeof o.meta.name==='string'&&o.meta.name?` "${o.meta.name.slice(0,80)}"`:'';
  let opened=false;
  // "yours" only if there is something of theirs to bring back (not a first visit's creature or plain squares)
  const had=past.length>0||!!galleryCur[galleryKey()]||(typeof firstSt==='undefined'||!firstSt)&&!plainNow();
  const go=()=>{opened=openFile(JSON.stringify(o),'the shared design'+name+(had?'. Undo brings yours back':''))===true;};
  // a tile design goes to its own mode first, so the design it replaces is the one Undo brings back
  const count=o&&o.mode==='tiles'&&o.design?o.design.count:0;
  if(count===1||count===2||count>2){
    if(count<3&&(aperOn()||S.count!==count))$('modes').querySelector(`[data-mode="${count}"]`).click();
    ask(`Open the shared design${name}? Your tile is replaced (Undo brings it back).`,go,null,['Open it','Keep mine']);
  }else go();
  // it is only a look until something changes; "Make it mine" keeps it in My designs at once
  if(opened){
    const st=$('status');if(!st.querySelector('button'))say(st.textContent,true);
    const b=document.createElement('button');b.id='mine';b.textContent='Make it mine';b.title='Keep this design in My designs now (it is kept by itself once you change something)';b.onclick=galleryMine;st.append(' ',b);
  }
  return true;
}
openLink();
addEventListener('hashchange',()=>openLink());
