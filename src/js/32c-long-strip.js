// ---------- phase 18d step 3: a long picture of a strip (a border, tape or bookmark), reviews/18d-strips-step3-plan.md ----------
// The flat strip, drawn by the same render as the saved pattern picture: level (Stretch kept, the view's turn not), from the lowest to the
// highest point of the row plus a hair of air, and a whole number of colour repeats long, so copies laid end to end join: the step of one
// repeat (G.W) is a whole number of pixels, and the picture is exactly a whole number of those. 300 dots per inch, fewer for a very big one.
// The PNG says its size itself (a pHYs chunk, PNG specification section 11.3, written here), so it prints at that size.
const LS_FOR={washi:[15,250],bookmark:[40,150],page:[20,190]};   // [height, about how long] in mm
const LS_DPI=300,LS_SIDE=16000,LS_AREA=1e8,LS_HAIR=0.01,LS_MOST=1000;
let lsSet={for:'washi',h:15,n:18,bg:'clear'};
const lsNum=(v,a,b,d)=>Number.isFinite(+v)&&v!==''&&v!==null?Math.min(b,Math.max(a,+v)):d;
// the tiles in one colour repeat: the picture is a whole number of these
function lsUnit(){return spTable().PW*G.W/G.N;}
// everything about the picture: its height and length in mm, the tiles along, the pixels and the dots per inch
function lsPlan(){
  const B=basis(0),[y0,y1]=stripExtent(B),E=(y1-y0)*(1+2*LS_HAIR),u=lsUnit(),ready=LS_FOR[lsSet.for],hmm=ready?ready[0]:lsSet.h,
    tileMm=hmm*G.N*B.a/E,tiles=ready?Math.max(1,Math.round(ready[1]/(tileMm*u)))*u:Math.max(1,Math.round(Math.min(lsSet.n,LS_MOST)/u))*u,wmm=tiles*tileMm,
    most=Math.min(LS_DPI,LS_SIDE*25.4/Math.max(wmm,hmm),Math.sqrt(LS_AREA/(wmm*hmm))*25.4),
    H=Math.max(1,Math.round(hmm/25.4*most)),per=Math.max(1,Math.round(G.W*B.a*H/E)),W=tiles*G.N/G.W*per,ppm=H/hmm*1000;
  return {hmm,tiles,u,W,H,ppm,dpi:Math.round(ppm*0.0254),wmm:W/ppm*1000,per,E,mid:(y0+y1)/2,B};
}
// the picture, scale times its full size (the preview is small)
function lsCanvas(q,scale){
  const H=Math.max(1,Math.round(q.H*scale)),per=Math.max(1,Math.round(q.per*H/q.H)),W=q.tiles*G.N/G.W*per,c=document.createElement('canvas'),s=H/q.E;
  c.width=W;c.height=H;
  const M={a:per/G.W,b:0,c:0,d:q.B.d*s,e:0,f:H/2-s*q.mid,s},x=c.getContext('2d');
  freshCache=new Map();freshPx=0;
  try{render(x,M,W,H,1,{lines:$('lines').checked,fresh:true});}
  finally{for(const t of freshCache.values())letGoCv(t);freshCache=null;freshPx=0;letGoCv(freshCv);letGoCv(strokePlane);}
  if(lsSet.bg==='white'){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-over';x.fillStyle='#fff';x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';}
  return c;
}
// the same PNG with its size written in: pixels per metre, both ways, right after the header chunk
async function pngSized(blob,ppm){
  const b=new Uint8Array(await blob.arrayBuffer()),c=new Uint8Array(21),v=new DataView(c.buffer),n=Math.round(ppm);
  v.setUint32(0,9);c.set([112,72,89,115],4);v.setUint32(8,n);v.setUint32(12,n);c[16]=1;v.setUint32(17,crc32(c.subarray(4,17)));
  return new Blob([b.subarray(0,33),c,b.subarray(33)],{type:'image/png'});   // (8 bytes of signature and 25 of IHDR)
}
const lsName=q=>`monotile-strip-${Math.round(q.wmm)}x${Math.round(q.hmm)}mm.png`;
function lsSave(){
  const q=lsPlan();$('xDone').textContent='Making the picture…';
  setTimeout(()=>{const c=lsCanvas(q,1);c.toBlob(async b=>{letGoCv(c);if(!b){$('xDone').textContent='This picture is too big for this browser: try a smaller height or fewer tiles.';return;}save(lsName(q),await pngSized(b,q.ppm));});},30);
}
// the controls say what the picture will be (a box being typed in is left alone)
function lsShow(q){
  const put=(id,v)=>{if(document.activeElement!==$(id))$(id).value=v;};
  $('lsFor').value=lsSet.for;put('lsH',q.hmm);put('lsN',q.tiles);$('lsN').step=q.u;$('lsN').min=q.u;
  for(const b of $('lsBg').children)b.setAttribute('aria-pressed',b.dataset.lsbg===lsSet.bg);
}
const lsText=q=>`${q.tiles} tile${q.tiles===1?'':'s'}, ${Math.round(q.wmm)} x ${Math.round(q.hmm)} mm. The ends meet, so copies can be laid end to end.`;
const lsNotes=q=>[[`${q.W} x ${q.H} pixels, ${q.dpi} dots per inch`+(q.dpi<LS_DPI-1?': fewer than usual, or the file would be too big.':''),false]];
// what a design remembers (with the other export settings)
function lsRead(o){
  o=o&&typeof o==='object'?o:{};
  lsSet={for:Object.hasOwn(LS_FOR,o.for)||o.for==='own'?o.for:'washi',h:lsNum(o.h,5,300,15),n:Math.round(lsNum(o.n,1,LS_MOST,18)),bg:o.bg==='white'?'white':'clear'};
}
$('lsFor').onchange=()=>{const q=lsPlan();lsSet.h=q.hmm;lsSet.n=q.tiles;lsSet.for=$('lsFor').value;xPreview();};
for(const id of ['lsH','lsN']){
  $(id).oninput=()=>{const q=lsPlan(),v=$(id).value;if(v==='')return;lsSet={...lsSet,for:'own',h:id==='lsH'?lsNum(v,5,300,q.hmm):q.hmm,n:id==='lsN'?Math.round(lsNum(v,1,LS_MOST,q.tiles)):q.tiles};xPreview();};
  $(id).onchange=()=>{$(id).blur();xPreview();};   // (the box then shows the number really used)
}
$('lsBg').onclick=e=>{const b=e.target.closest('[data-lsbg]');if(!b)return;lsSet.bg=b.dataset.lsbg;xPreview();};
