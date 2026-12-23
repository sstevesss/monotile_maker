// ---------- share by link ----------
// A link carries the whole design after '#', which browsers never send to the server:  page#d=<text>
// <text> is base64url of the deflate-compressed JSON of the v3 wrapper (meta: the name only). Tile designs are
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
async function linkSqueeze(text){
  const st=new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return linkB64(new Uint8Array(await new Response(st).arrayBuffer()));
}
// the text of a link, refusing anything that would unpack to more than LINK_TEXT_MAX bytes
async function linkUnsqueeze(t){
  if(t.length>LINK_READ_MAX)throw new Error('long');
  const s=atob(t.replace(/-/g,'+').replace(/_/g,'/')),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);
  const r=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let n=0;
  for(;;){const {done,value}=await r.read();if(done)break;n+=value.length;if(n>LINK_TEXT_MAX){r.cancel();throw new Error('big');}parts.push(value);}
  return new TextDecoder().decode(await new Blob(parts).arrayBuffer());
}
// a link to what is on screen: {url, dropped (the painting was left out), long (over LINK_MAX even so)}
async function shareLink(){
  const ap=aperOn(),w0=ap?aper.save():project('none'),photos=ap?0:picIdsOf(S.art).size;
  const w={app:w0.app,v:w0.v,mode:w0.mode,design:ap?w0.design:compactDesign(w0.design),meta:{name:w0.meta.name||''}};
  let t=await linkSqueeze(JSON.stringify(w)),dropped=false;
  if(t.length>LINK_MAX&&!ap&&(w.design.paint.some(Boolean)||w.design.art)){
    const {art,...rest}=w.design;w.design={...rest,pal:[],paint:[null,null]};t=await linkSqueeze(JSON.stringify(w));dropped=true;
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
  const m=/^#[dx]=([A-Za-z0-9_-]+)$/.exec(location.hash);if(!m)return;hideHello();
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
  const go=()=>{opened=openFile(JSON.stringify(o),'the shared design'+name+'. Undo brings yours back')===true;};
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
