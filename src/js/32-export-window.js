// ---------- the export window: pictures, prints, 3D files, links and project files in one place ----------
// The Export button (on a phone: More, then Export and save) opens it in either editor. Pick what to make on the
// left; the preview and its options follow. Pictures come in ready-made sizes; "Same as the window" is what
// is on screen, at the screen's own sharpness.
const XSIZES=[['screen','Same as the window'],['1080x1080','Square post (1080 x 1080)'],['1080x1920','Story or phone (1080 x 1920)'],
  ['1080x2340','Tall phone wallpaper (1080 x 2340)'],['1920x1080','Desktop wallpaper (1920 x 1080)'],['2560x1440','Large desktop (2560 x 1440)'],
  ['3840x2160','4K screen (3840 x 2160)'],['2480x3508','A4 page, upright (300 dpi)'],['3508x2480','A4 page, sideways (300 dpi)'],
  ['2550x3300','Letter page, upright (300 dpi)'],['3300x2550','Letter page, sideways (300 dpi)']];
const XPAGES=XSIZES.slice(7);
const XGO={pattern:'Save picture',colouring:'Save page',tile:'Save picture',svg:'Save SVG',patsvg:'Save SVG',['3d']:'Save 3D file'};
let xKind='pattern',xSolid=true,xQueued=false,xUrl=null;
const xPick={pattern:'screen',colouring:'2480x3508'};
function xPixels(){
  const v=xPick[xKind]||'screen';
  if(v==='screen'){const c=aperOn()?$('ac'):cv;return [c.width||800,c.height||600];}
  return v.split('x').map(Number);
}
function openExport(){
  $('xDone').textContent='';$('shareNote').hidden=true;
  $('xwin').showModal();$('exportBtn').setAttribute('aria-pressed',true);xShow();
  $('xKinds').querySelector('[aria-checked=true]').focus();
}
$('xwin').addEventListener('close',()=>$('exportBtn').setAttribute('aria-pressed',false));
$('xClose').onclick=()=>$('xwin').close();
$('xwin').addEventListener('click',e=>{if(e.target===$('xwin'))$('xwin').close();}); // a click on the dimmed page around it
// opening a project file from here closes the window, so the design shows
for(const id of ['file','afile'])$(id).addEventListener('change',()=>$('xwin').close());
// what each kind of export offers, for the editor on screen
const xKinds=()=>[...$('xKinds').children].filter(b=>getComputedStyle(b).display!=='none');
function xShow(){
  if(!xKinds().some(b=>b.dataset.x===xKind))xKind='pattern';
  for(const b of $('xKinds').children){b.setAttribute('aria-checked',b.dataset.x===xKind);b.setAttribute('role','radio');}
  for(const el of $('xOpts').querySelectorAll('[data-for]'))el.style.display=el.dataset.for.split(' ').includes(xKind)?'':'none';
  if(xPick[xKind]){
    const list=xKind==='colouring'?XPAGES:XSIZES;
    $('xSize').replaceChildren(...list.map(([v,t])=>new Option(t,v)));$('xSize').value=xPick[xKind];
  }
  $('xGo').hidden=!XGO[xKind];$('xGo').textContent=XGO[xKind]||'';
  for(const b of $('x3d').children)b.setAttribute('aria-pressed',(b.dataset.solid==='1')===xSolid);
  xPreview();
}
$('xKinds').onclick=e=>{const b=e.target.closest('[data-x]');if(!b)return;xKind=b.dataset.x;$('xDone').textContent='';xShow();};
$('xKinds').onkeydown=e=>{
  if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();
  const l=xKinds(),i=l.findIndex(b=>b.dataset.x===xKind),n=l[(i+(e.key==='ArrowDown'||e.key==='ArrowRight'?1:l.length-1))%l.length];
  xKind=n.dataset.x;xShow();n.focus();};
$('xSize').onchange=()=>{xPick[xKind]=$('xSize').value;xPreview();};
$('x3d').onclick=e=>{const b=e.target.closest('[data-solid]');if(!b)return;xSolid=b.dataset.solid==='1';xShow();};
$('xOpts').addEventListener('input',xPreview);$('xOpts').addEventListener('change',xPreview);
const mmText=(w,h)=>`about ${Math.round(w)} x ${Math.round(h)} mm`;
function xTileMm(){if(aperOn())return aper.exports.tileMm();const {w,h}=flat(val('mm'));return [w,h];}
// the preview: a small version of the picture, or the SVG itself; redrawn at most once a frame
function xPreview(){if(!xQueued){xQueued=true;requestAnimationFrame(xDraw);}}
function xDraw(){
  xQueued=false;if(!$('xwin').open)return;
  const ap=aperOn(),X=ap?aper.exports:null,img=$('xImg');let info='',src=null,svg=null;
  if(xUrl){URL.revokeObjectURL(xUrl);xUrl=null;}
  if(xKind==='pattern'||xKind==='colouring'||xKind==='link'||xKind==='project'){
    const [W,H]=xPixels(),r=Math.min(1,480/Math.max(W,H)),w=Math.max(1,Math.round(W*r)),h=Math.max(1,Math.round(H*r));
    src=(ap?X.patternCanvas(w,h):printCanvas(w,h,xKind==='colouring')).toDataURL();
    if(xKind==='pattern'||xKind==='colouring')info=`${W} x ${H} pixels`+(xPick[xKind]==='screen'?' (as on screen)':'');
  }else if(xKind==='tile'){
    src=(ap?X.tileCanvas():tileCanvas()).toDataURL();info='About 1200 pixels across, with a see-through background';
  }else if(xKind==='patsvg'){
    svg=X.patternSvg();info='What is on screen, as shapes that stay sharp at any size';
  }else{
    svg=ap?X.tileSvg():svgText();const [w,h]=xTileMm();
    info=xKind==='3d'?`${xSolid?'Solid tile':'Cutter'}, ${mmText(w,h)}, ${val(ap?'adepth':'depth')} mm tall`:`Printed at full size: ${mmText(w,h)}`;
  }
  if(svg){xUrl=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));src=xUrl;}
  img.src=src;$('xInfo').textContent=info;
}
$('xGo').onclick=()=>{
  const ap=aperOn(),X=ap?aper.exports:null,png=(c,name)=>c.toBlob(b=>save(name,b));
  if(xKind==='pattern'||xKind==='colouring'){
    const [W,H]=xPixels(),blank=xKind==='colouring';$('xDone').textContent='Making the picture…';
    setTimeout(()=>{
      if(ap)png(X.patternCanvas(W,H),X.file()+`-pattern-${W}x${H}.png`);
      else png(printCanvas(W,H,blank,true),blank?`monotile-colouring-page-${W}x${H}.png`:`monotile-pattern-${W}x${H}.png`);},30);
  }
  else if(xKind==='tile')png(ap?X.tileCanvas():tileCanvas(),ap?X.file()+'-tile.png':'monotile.png');
  else if(xKind==='svg')save(ap?X.file()+'-tile.svg':'monotile.svg',ap?X.tileSvg():svgText());
  else if(xKind==='patsvg')save(X.file()+'-pattern.svg',X.patternSvg());
  else if(xKind==='3d'){$('xDone').textContent='Building the 3D file…';if(ap)X.solid(!xSolid);else export3d(xSolid?'monotile-solid':'monotile-cutter');}
};
