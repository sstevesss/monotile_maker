// ---------- the export window: pictures, prints, 3D files, links and project files in one place ----------
// The Share button (on a phone: More, then Share and save) opens it in either editor. Pick what to make on the
// left; the preview and its options follow. Pictures come in ready-made sizes; "Same as the window" is what
// is on screen, at the screen's own sharpness.
const XSIZES=[['screen','Same as the window'],['1080x1080','Square post (1080 x 1080)'],['1080x1920','Story or phone (1080 x 1920)'],
  ['1080x2340','Tall phone wallpaper (1080 x 2340)'],['1920x1080','Desktop wallpaper (1920 x 1080)'],['2560x1440','Large desktop (2560 x 1440)'],
  ['3840x2160','4K screen (3840 x 2160)'],['2480x3508','A4 page, upright (300 dpi)'],['3508x2480','A4 page, sideways (300 dpi)'],
  ['2550x3300','Letter page, upright (300 dpi)'],['3300x2550','Letter page, sideways (300 dpi)']];
const XPAGES=XSIZES.slice(7);
const XGO={hidden:'Save picture',strip:'Save picture',pattern:'Save picture',colouring:'Save page',tile:'Save picture',svg:'Save SVG',patsvg:'Save SVG',['3d']:'Save 3D file',kit:'Save kit',bauble:'Save sheet',solidkit:'Save sheet',tiles:'Save sheet'};
let hpOff=false,xKind='pattern',xSolid=true,xQueued=false,xUrl=null,xSpiral=true;   // xSpiral: with the Spiral view on, the picture is the spiral one (the other choice is the flat pattern)
const xSpiralPic=()=>xKind==='pattern'&&xSpiral&&spiralOn();
const xPick={pattern:'screen',colouring:'2480x3508',hidden:'screen'};
const xList=k=>k==='colouring'?XPAGES:k==='hidden'?HPSIZES:XSIZES;
function xPixels(){
  const v=xPick[xKind]||'screen';
  if(v==='screen'){const c=aperOn()?$('ac'):cv;return [c.width||800,c.height||600];}
  return v.split('x').map(Number);
}
function openExport(){
  $('xDone').textContent='';$('shareNote').hidden=$('qNote').hidden=true;xLoad();
  $('xwin').showModal();$('exportBtn').setAttribute('aria-pressed',true);xShow();
  $('xKinds').querySelector('[aria-checked=true]').focus();
}
$('xwin').addEventListener('close',()=>$('exportBtn').setAttribute('aria-pressed',false));
$('xClose').onclick=()=>$('xwin').close();
shutOutside($('xwin'));
// opening a project file from here closes the window, so the design shows
for(const id of ['file','afile'])$(id).addEventListener('change',()=>$('xwin').close());
// what each kind of export offers, for the editor on screen
const xKinds=()=>[...$('xKinds').children].filter(b=>getComputedStyle(b).display!=='none');
function xShow(){
  $('xNo').hidden=true;
  $('xStrip').style.display=G&&G.strip?'':'none';   // (the long picture: strips only, 32c)
  if(!xKinds().some(b=>b.dataset.x===xKind)||G&&G.strip&&(xKind==='3d'||xKind==='kit'||xKind==='bauble'||xKind==='solidkit')||xKind==='hidden'&&(aperOn()||G.strip)||xKind==='tiles'&&aperOn())xKind='pattern';
  for(const b of $('xKinds').children){b.setAttribute('aria-checked',b.dataset.x===xKind);b.setAttribute('role','radio');}
  for(const el of $('xOpts').querySelectorAll('[data-for]'))el.style.display=el.dataset.for.split(' ').includes(xKind)?'':'none';
  if(xPick[xKind]){
    const list=xList(xKind);
    $('xSize').replaceChildren(...list.map(([v,t])=>new Option(t,v)));$('xSize').value=xPick[xKind];
  }
  {const w=$('which'),fx=!!(G&&G.fixed),two=S.count===2,key=fx?'x'+S.sym:two?'t':'';   // the Include list: tile A / B, or the three shapes of an exact pattern
    if(w.dataset.k!==key){w.dataset.k=key;const v=w.value;w.replaceChildren(...(fx?[['both',['The shape','Both shapes','All three shapes'][G.words.length-1]],...G.kinds.map((k,s)=>[String(s),k]).filter(([s,k])=>k.j===0).map(([s,k])=>[s,G.words[k.shape][0].replace(/^./,c=>c.toUpperCase())+' only'])]:[['both','Both tiles'],['0','Tile A only'],['1','Tile B only']]).map(([a,b])=>new Option(b,a)));w.value=[...w.options].some(o=>o.value===v)?v:'both';}
    const lab=w.closest('label');lab.style.display=(fx||two)&&lab.dataset.for.split(' ').includes(xKind)?'':'none';}
  $('xSp').style.display=xKind==='pattern'&&spiralOn()?'':'none';
  for(const b of $('xSp').children)b.setAttribute('aria-pressed',(b.dataset.xsp==='spiral')===xSpiral);
  kitShow();
  $('xGo').hidden=!XGO[xKind];$('xGo').textContent=XGO[xKind]||'';
  for(const b of $('x3d').children)b.setAttribute('aria-pressed',(b.dataset.solid==='1')===xSolid);
  xPreview();
}
// a hidden 3D picture needs a pattern that repeats sideways: not the never-repeating tiles, nor (yet) strips
function xClosed(kind){
  $('xNo').hidden=true;
  if(stripClosedExport(kind))return true;
  if(kind==='bauble'&&G&&G.strip&&!aperOn()){$('xDone').textContent='A paper bauble is not ready for strips yet.';return true;}
  if(kind==='solidkit'&&G&&G.strip&&!aperOn()){$('xDone').textContent='A strip has nothing to go round a solid with.';return true;}
  // (said under the choice itself: down by the Save button it reads as if it were about that)
  if(kind==='tiles'&&aperOn()){$('xDone').textContent='';$('xNo').textContent='Cut-out tiles are not ready for never-repeating patterns yet.';$('xNo').hidden=false;return true;}
  if(kind!=='hidden'||!aperOn()&&!(G&&G.strip))return false;
  $('xDone').textContent=aperOn()?'A hidden 3D picture needs a pattern that repeats, so it is only for the repeating tiles.':'A hidden 3D picture is not ready for strips yet.';return true;
}
$('xKinds').onclick=e=>{const b=e.target.closest('[data-x]');if(!b)return;if(xClosed(b.dataset.x))return;xKind=b.dataset.x;$('xDone').textContent='';xShow();};
$('xKinds').onkeydown=e=>{
  if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();
  const l=xKinds(),i=l.findIndex(b=>b.dataset.x===xKind),n=l[(i+(e.key==='ArrowDown'||e.key==='ArrowRight'?1:l.length-1))%l.length];
  if(xClosed(n.dataset.x))return;xKind=n.dataset.x;xShow();n.focus();};
$('xSize').onchange=()=>{xPick[xKind]=$('xSize').value;xKeep();xPreview();};
$('xSp').onclick=e=>{const b=e.target.closest('[data-xsp]');if(!b)return;xSpiral=b.dataset.xsp==='spiral';xShow();};
$('x3d').onclick=e=>{const b=e.target.closest('[data-solid]');if(!b)return;xSolid=b.dataset.solid==='1';xShow();};
$('xOpts').addEventListener('input',xPreview);$('xOpts').addEventListener('change',xPreview);
const mmText=(w,h)=>`about ${Math.round(w)} x ${Math.round(h)} mm`;
function xTileMm(){if(aperOn())return aper.exports.tileMm();const {w,h}=flat(val('mm'));return [w,h];}
// the preview: a small version of the picture, or the SVG itself; redrawn at most once a frame
const xShot=c=>{const u=c.toDataURL();letGoCv(c);return u;};
function xPreview(){if(!xQueued){xQueued=true;requestAnimationFrame(xDraw);}}
function xDraw(){
  xQueued=false;if(!$('xwin').open)return;
  const ap=aperOn(),X=ap?aper.exports:null,img=$('xImg');let info='',maker=[],src=null,svg=null;
  if(xUrl){URL.revokeObjectURL(xUrl);xUrl=null;}
  if(xKind==='pattern'||xKind==='colouring'||xKind==='link'||xKind==='project'){
    const [W,H]=xPixels(),r=Math.min(1,480/Math.max(W,H)),w=Math.max(1,Math.round(W*r)),h=Math.max(1,Math.round(H*r));
    src=xShot(ap?X.patternCanvas(w,h):xSpiralPic()?(spiralPicture(w,h)||printCanvas(w,h,false)):printCanvas(w,h,xKind==='colouring',false,$('xKeepDraw').checked));
    if(xKind==='pattern'||xKind==='colouring'){info=`${W} x ${H} pixels`+(xPick[xKind]==='screen'?' (as on screen)':'');maker=printSizes(W,H);}
    if(xKind==='colouring'&&spiralOn())maker.push(['The page is the flat pattern: only the pattern picture follows the Curved view.',false]);
    if(xKind==='colouring')maker.push(coloursText(false));
  }else if(xKind==='hidden'){
    const wait=picsPending();if(wait){$('xInfo').textContent='Getting the photos ready…';wait.then(xPreview);return;}
    const q=hpPreview();if(q){src=q.src;info=q.info;maker=q.maker;}else info='This pattern has no repeat to hide a shape in.';
    $('hpFull').disabled=!q||q.off;hpOff=!q||q.off;
  }else if(xKind==='strip'){
    const q=lsPlan(),c=lsCanvas(q,Math.min(1,1400/q.W));lsShow(q);src=xShot(c);info=lsText(q);maker=lsNotes(q);
  }else if(xKind==='tile'){
    src=xShot(ap?X.tileCanvas():tileCanvas());info='About 1200 pixels across, with a see-through background';
  }else if(xKind==='patsvg'){
    svg=X.patternSvg();info='What is on screen, as shapes that stay sharp at any size';
  }else if(xKind==='kit'){
    const k=kitPreview();svg=k.svg;info=k.info;maker=k.maker;
  }else if(xKind==='bauble'){
    const wait=picsPending();if(wait){$('xInfo').textContent='Getting the photos ready…';wait.then(xPreview);return;}
    const q=bkPreview();svg=q.svg;info=q.info;maker=q.maker;
  }else if(xKind==='solidkit'){
    const wait=picsPending();if(wait){$('xInfo').textContent='Getting the photos ready…';wait.then(xPreview);return;}
    const q=skPreview();svg=q.svg;info=q.info;maker=q.maker;
  }else if(xKind==='tiles'){
    const wait=picsPending();if(wait){$('xInfo').textContent='Getting the photos ready…';wait.then(xPreview);return;}
    const q=tsPreview();svg=q.svg;info=q.info;maker=q.maker;
  }else{
    svg=ap?X.tileSvg():svgText();const [w,h]=xTileMm();
    info=xKind==='3d'?`${xSolid?'Solid tile':'Cutter'}, ${mmText(w,h)}, ${val(ap?'adepth':'depth')} mm tall`:`Printed at full size: ${mmText(w,h)}`;
    maker=makerNotes(ap);
  }
  if(spiralOn()&&['tile','svg','3d','kit','patsvg'].includes(xKind))maker=[...maker,['These are the flat tile: the Curved view only changes the pattern picture.',false]];
  if(svg){xUrl=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));src=xUrl;}
  $('xGo').disabled=xKind==='kit'&&kitNone||xKind==='hidden'&&hpOff||xKind==='bauble'&&bkNone||xKind==='solidkit'&&skNone||xKind==='tiles'&&tsNone;
  if(src)img.src=src;else img.removeAttribute('src');img.style.display=src?'':'none';$('xInfo').textContent=info;
  if(!ap&&['kit','3d'].includes(xKind)){const gone=[...(picIdsOf(S.art).size?['photos']:[]),...(hasText(S.art)?['words']:[])].join(' and ');
    if(gone)maker=[...maker,[gone[0].toUpperCase()+gone.slice(1)+' are left out: this file is only the shape of the tile.',false]];}
  if(!ap&&['pattern','tile','svg','strip','hidden','bauble','solidkit','tiles'].includes(xKind)){const n=hiddenCount();if(n)maker=[...maker,[`${n} hidden object${n===1?' is':'s are'} left out.`,false]];}
  $('xMaker').replaceChildren(...maker.flatMap(([t,warn],i)=>{const s=document.createElement('span');s.textContent=t;if(warn)s.className='warn';return i?[document.createElement('br'),s]:[s];}));
}
$('xGo').onclick=()=>{
  if(xKind==='kit'&&kitNone)return;
  xKeep();
  const ap=aperOn(),X=ap?aper.exports:null,png=(c,name)=>c.toBlob(b=>{save(name,b);letGoCv(c);});
  if(!ap&&(xKind==='pattern'||xKind==='colouring'||xKind==='tile'||xKind==='strip'||xKind==='hidden'||xKind==='bauble'||xKind==='solidkit'||xKind==='tiles')){const w=picsPending();if(w){$('xDone').textContent='Getting the photos ready…';w.then(()=>$('xGo').onclick());return;}}   // (a photo not drawn yet is drawn first)
  if(xKind==='pattern'||xKind==='colouring'){
    const [W,H]=xPixels(),blank=xKind==='colouring';$('xDone').textContent='Making the picture…';
    setTimeout(()=>{
      if(ap)png(X.patternCanvas(W,H),X.file()+`-pattern-${W}x${H}.png`);
      else if(xSpiralPic()){const c=spiralPicture(W,H);if(c)png(c,`monotile-spiral-${W}x${H}.png`);else{$('xDone').textContent='The graphics card could not make the curved picture, so the flat pattern is saved.';png(printCanvas(W,H,false,true),`monotile-pattern-${W}x${H}.png`);}}
      else png(printCanvas(W,H,blank,true,$('xKeepDraw').checked),blank?`monotile-colouring-page-${W}x${H}.png`:`monotile-pattern-${W}x${H}.png`);},30);
  }
  else if(xKind==='strip'){if(G.strip&&!ap)lsSave();else openExport();}
  else if(xKind==='hidden'){if(!ap&&!G.strip&&!hpNothing())hpSave();else openExport();}
  else if(xKind==='tile')png(ap?X.tileCanvas():tileCanvas(),ap?X.file()+'-tile.png':'monotile.png');
  else if(xKind==='svg')save(ap?X.file()+'-tile.svg':'monotile.svg',ap?X.tileSvg():svgText());
  else if(xKind==='kit')kitGo();
  else if(xKind==='bauble'){if(!ap&&!G.strip)bkGo();else openExport();}
  else if(xKind==='solidkit'){if(!ap&&!G.strip&&skWhich())skGo();else openExport();}
  else if(xKind==='tiles'){if(!ap)tsGo();else openExport();}
  else if(xKind==='patsvg')save(X.file()+'-pattern.svg',X.patternSvg());
  else if(xKind==='3d'){$('xDone').textContent='Building the 3D file…';if(ap)X.solid(!xSolid);else export3d(xSolid?'monotile-solid':'monotile-cutter');}
};
// ----- the two big buttons: a link, and a picture in the size used last
$('qLink').onclick=()=>shareClick($('qNote'));
$('qPic').onclick=()=>{xKind='pattern';xShow();$('xGo').onclick();};
// ----- what makers need to know: real sizes, the thinnest part, how many colours
// a picture prints sharp at 300 dots per inch and still looks fine at 150; below that it goes soft
function printSizes(W,H){
  const cm=d=>`${(W/d*2.54).toFixed(W/d<40?1:0)} x ${(H/d*2.54).toFixed(W/d<40?1:0)} cm`;
  return [[`Prints sharp up to ${cm(300)}. Larger than ${cm(150)} it looks soft.`,false]];
}
// the narrowest neck or limb of a tile outline, in the outline's own units; null when it has none. Two places on the
// outline count as a neck when the straight way across is inside and far shorter (a third) than the way round.
function thinnest(loops){
  let best=Infinity;
  for(const l of loops){
    const n=240,at=[0];for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length];at.push(at[i]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
    const L=at[l.length],p=[];if(!(L>0))continue;
    for(let i=0,j=0;i<n;i++){const d=L*i/n;while(at[j+1]<d)j++;const a=l[j],b=l[(j+1)%l.length],f=(d-at[j])/(at[j+1]-at[j]||1);p.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]);}
    const flatP=p.flat(),inside=(x,y)=>polyHas(x,y,flatP);
    for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
      const way=Math.min(j-i,n-j+i)*L/n,d=Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1]);
      if(d<best&&way>Math.max(3*d,0.06*L)&&inside((p[i][0]+p[j][0])/2,(p[i][1]+p[j][1])/2))best=d;
    }
  }
  return best<Infinity?best:null;
}
const THIN_MM=1.2;
function makerNotes(ap){
  const out=[],loops=ap?aper.exports.outlines():flat(val('mm')).parts.map(p=>p.loops);
  const t=loops.map(thinnest).filter(v=>v!==null);
  if(t.length){const m=Math.min(...t),bad=xKind==='3d'&&m<THIN_MM;
    out.push([`Thinnest part: about ${m.toFixed(1)} mm`+(bad?`. Under ${THIN_MM} mm may break or not print: make it bigger.`:''),bad]);}
  if(xKind==='svg')out.push(coloursText(true));
  return out;
}
// how many different colours: the tiles' own and the painting's (follow-the-tile inks count as shades, not colours)
function coloursText(tile){
  const tiles=new Set(),ink=new Set();
  if(aperOn()){for(const k of aper.save().design.strokes||[])if(!k.e&&typeof k.c==='string')ink.add(k.c.slice(0,7));return [`Doodle colours: ${ink.size}`,false];}
  if(tile)for(const s of exportKinds())tiles.add(tileFill(s));
  else for(let s=0;s<S.count;s++)for(const op of G.ops)for(let m=0;m<2;m++)for(let n=0;n<2;n++)tiles.add(colour(s,[op[0],op[1],op[2],op[3],op[4]+m*G.W,op[5]+n*G.H]));
  const hidden=new Set(S.layers.filter(l=>l.hide).map(l=>l.id));
  for(const g of new Set(S.art.map(r=>r.g))){
    if(g.e||g.hd||hidden.has(g.ly||1))continue;
    for(const c of g.st?g.st.map(x=>x[1]):g.cs||[g.c,g.c2])if(typeof c==='string'&&c.length===7)ink.add(c);
    if(g.pb)for(const q of g.pb.art)if(!g.pb.f||q.kp)ink.add(q.c);
  }
  if(!oldOf(S).hide)for(const a of S.paint)if(a){const seen=new Set(a);for(const i of seen)if(i&&pal[i]&&pal[i].length===7)ink.add(pal[i]);}
  return [`Colours used: ${new Set([...tiles,...ink]).size} (${tiles.size} on tiles, ${ink.size} painted)`,false];
}
// ----- the settings used last are kept with each design (this browser only: localStorage monotile-export, by My designs entry)
const X_IDS=['which','mm','depth','amm','adepth','kitGap','kitClear'],xStart={kind:'pattern',solid:true,pick:{...xPick},v:Object.fromEntries(X_IDS.map(i=>[i,$(i).value]))};
let xFor=null;
const xKey=()=>galleryCur[galleryKey()]||galleryKey();
function xAll(){try{const o=JSON.parse(localStorage.getItem('monotile-export')||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{};}catch(e){return {};}}
function xLoad(){
  const key=xKey(),o=xAll()[key];if(xFor===key)return;
  // a design just given its entry keeps what was set a moment ago
  const first=xFor===galleryKey()&&!o;xFor=key;if(first)return;
  const q=o&&typeof o==='object'?o:xStart;
  xKind=typeof q.kind==='string'&&$('xKinds').querySelector(`[data-x="${CSS.escape(q.kind)}"]`)?q.kind:'pattern';xSolid=q.solid!==false;xSpiral=q.spiral!==false;
  for(const k in xPick){const v=q.pick&&q.pick[k];xPick[k]=xList(k).some(z=>z[0]===v)?v:xStart.pick[k];}
  kitRead(q.kit);lsRead(q.ls);hpRead(q.hp);bkRead(q.bk);skRead(q.sk);tsRead(q.ts);
  for(const i of X_IDS){const v=q.v&&q.v[i];if(i==='which')$(i).value=['both','0','1','3'].includes(v)?v:'both';else setSlider(i,Number.isFinite(+v)&&v!==undefined&&v!==''?+v:+xStart.v[i]);}
}
function xKeep(){
  const all=xAll(),key=xKey();xFor=key;delete all[key];
  all[key]={kind:xKind,solid:xSolid,spiral:xSpiral,pick:{...xPick},kit:kitState(),ls:{...lsSet},hp:hpState(),bk:{...bkSet},sk:{...skSet},ts:{...tsSet},v:Object.fromEntries(X_IDS.map(i=>[i,$(i).value]))};
  const ks=Object.keys(all);for(const k of ks.slice(0,Math.max(0,ks.length-200)))delete all[k];
  try{localStorage.setItem('monotile-export',JSON.stringify(all));}catch(e){}
}
// Ctrl+E opens the window; Ctrl+Shift+E saves the same kind again with the same settings
function exportAgain(){
  if(!xAll()[xKey()]){openExport();return;}
  xLoad();if(!XGO[xKind]){openExport();return;}
  $('xGo').onclick();
}
