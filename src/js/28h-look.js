// ---------- look (Explore, I6): what could your tile be? ----------
// The tile alone, large and dark: turn it until you see something, give it eyes, a smile and pale lines, push its edge a little, name it.
// Nothing here is a copy of the design: marks are ordinary strokes on a layer of their own (LOOK_LAYER), a push is an ordinary push, each
// one Undo step, so the pattern beside it shows every copy at once. With two tiles both are shown, each turned its own way: the line
// between them is one line, so pushing it changes both. Closing turns the view the way the tile was looked at.
const LOOK_LAYER='Eyes and lines',LOOK_PALE='#fff6e0',LOOK_DARK='#1c1d26';
var lookSt={on:0,rot:[0,0],M:[],pM:null,tool:'turn',act:null,asked:0,turned:false};
// the canvases: tile A and B; an exact pattern (02d) has one for each SHAPE, showing that shape's first placement (lookSp: canvas -> tile number)
const lookSp=i=>G.fixed?G.kinds.findIndex(k=>k.shape===i&&k.j===0):i;
const lookCvs=()=>[$('lookA'),$('lookB'),$('lookC')].slice(0,G.fixed?G.words.length:S.count);
const lookLayer=()=>layersOf(S).find(L=>L.name===LOOK_LAYER)||null;
// where tile s sits on its canvas: its middle in the middle, and room to turn all the way round (css pixels)
function lookPlace(s,W,H,part=0.47){
  const b=basis(lookSt.rot[s]),pts=shapes()[s].flatMap(l=>l.pts).map(p=>[b.a*p[0]+b.c*p[1],b.b*p[0]+b.d*p[1]]);
  // the middle of its box, measured the same way at every angle
  const o=basis(0),q=shapes()[s].flatMap(l=>l.pts).map(p=>[o.a*p[0]+o.c*p[1],o.b*p[0]+o.d*p[1]]),lo=i=>q.reduce((m,p)=>Math.min(m,p[i]),Infinity),hi=i=>q.reduce((m,p)=>Math.max(m,p[i]),-Infinity),c=[(lo(0)+hi(0))/2,(lo(1)+hi(1))/2];
  const t=lookSt.rot[s]*Math.PI/180,x=c[0]*Math.cos(t)-c[1]*Math.sin(t),y=c[0]*Math.sin(t)+c[1]*Math.cos(t),R=pts.reduce((m,p)=>Math.max(m,Math.hypot(p[0]-x,p[1]-y)),1e-6),k=part*Math.min(W,H)/R;
  return {a:b.a*k,b:b.b*k,c:b.c*k,d:b.d*k,s:k,e:W/2-k*x,f:H/2-k*y};
}
function lookAsk(){if(!lookSt.asked)lookSt.asked=requestAnimationFrame(()=>{lookSt.asked=0;lookDraw();});}
function lookDraw(){
  if(!$('look_').open)return;const dpr=Math.min(2,window.devicePixelRatio||1),dark=$('lookDark').checked,ly=lookLayer(),held=drag&&drag.kind==='push';
  const fit=c=>{const W=c.clientWidth,H=c.clientHeight;if(c.width!==Math.round(W*dpr)||c.height!==Math.round(H*dpr)){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);}return [W,H];};
  lookCvs().forEach((c,i)=>{const s=lookSp(i),[W,H]=fit(c);if(!W||!shapes()[s].length)return;if(!held||!lookSt.M[s])lookSt.M[s]=lookPlace(s,W,H);
    render(c.getContext('2d'),lookSt.M[s],W,H,dpr,{single:true,only:s,slot:'look',...(dark?{dark:LOOK_DARK,ly:ly?ly.id:-1}:{centre:true})});
    if(lookSt.act&&lookSt.act.line&&lookSt.act.s===s)lookLine(c.getContext('2d'),dpr);});
  const p=$('lookP'),[W,H]=fit(p);if(W){if(!held||!lookSt.pM)lookSt.pM=lookPlace(lookSt.on,W,H,0.24);render(p.getContext('2d'),lookSt.pM,W,H,dpr,{slot:'mini',lines:true});}
}
// a line still being drawn
function lookLine(x,dpr){const a=lookSt.act;x.setTransform(dpr,0,0,dpr,0,0);x.strokeStyle=LOOK_PALE;x.lineWidth=lookW();x.lineCap=x.lineJoin='round';
  for(const l of a.line){x.beginPath();l.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));if(l.length===1)x.lineTo(l[0][0]+0.01,l[0][1]);x.stroke();}}
const lookW=()=>+$('lookSize').value*lookCvs()[0].clientWidth*0.003;
const lookTo=(s,q)=>toGridM(lookSt.M[s],q[0],q[1]);
// is this point of canvas s on the tile?
function lookOn(s,q){const g=lookTo(s,q),x=$('lookA').getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);const on=x.isPointInPath(pathOf(shapes()[s].map(l=>l.pts)),g[0],g[1],'evenodd');x.restore();return on;}
function lookSync(){
  for(const b of document.querySelectorAll('[data-look-tool]'))pressed(b,b.dataset.lookTool===lookSt.tool);
  const nc=lookCvs().length,two=nc>1,w=$('look_');$('lookB').hidden=nc<2;$('lookC').hidden=nc<3;w.classList.toggle('two',S.count===2&&!G.fixed);w.classList.toggle('multi',two&&!!G.fixed);lookCvs().forEach((c,i)=>c.classList.toggle('on',two&&lookSt.on===lookSp(i)));
  if(G.fixed)lookCvs().forEach((c,i)=>{const n=G.words[i][0];c.title=`The ${n} alone. What a drag or click does is chosen beside it`;c.setAttribute('aria-label',`The ${n} alone`);});
  document.querySelector('[data-look-tool=push]').hidden=isLocked();if(isLocked()&&lookSt.tool==='push')lookSt.tool='turn';
  $('lookRot').value=lookSt.rot[lookSt.on];$('lookSizeRow').hidden=lookSt.tool==='turn';$('lookUndo').disabled=!past.length;
  const ly=lookLayer();$('lookClear').disabled=!ly||!layerArt(S.art,ly.id).length;
  for(const c of lookCvs())c.style.cursor=lookSt.tool==='turn'?'grab':'crosshair';
  $('lookHint').textContent={turn:'Drag to turn it. What do you see?',eye:'Click where an eye should go.',smile:'Click where the smile should go.',line:'Draw a pale line: a wing, a gill, whiskers.',push:two?'Drag the edge. The line between the two belongs to both, so watch the other one.':'Drag the edge to pull out an ear or a nose. The other sides follow, so it still fits.'}[lookSt.tool];
}
function lookOpen(){
  stopReplay();popsClose();if(drag)return;lookSt.rot=Array(16).fill(+val('rot'));lookSt.on=0;lookSt.M=[];lookSt.turned=false;lookSt.act=null;lookSt.tool='turn';
  $('lookName').value='';$('lookName').placeholder=S.count===2?'Such as: Fish and birds':'Such as: Grumpy cat';$('lookSay').textContent='';$('look_').showModal();lookSync();lookDraw();
}
// add marks (recipes) to the layer of marks; own: each stays on its own tile (08b). lookPut leaves Undo to the caller (18b)
function lookPut(list,s){
  const was=curLayer;let ly=lookLayer();
  if(!ly){if(layersOf(S).length<LAYERS_MAX){ly=layerAdd();layerChange(ly.id,{});layersSet(layersOf(S).map(L=>L.id===ly.id?mkLayer(L.id,LOOK_LAYER):L));layerMove(ly.id,layersOf(S).length-1);curLayer=was;}else ly=layersOf(S).at(-1);}
  else if(ly.hide)layerChange(ly.id,{hide:false});
  let art=S.art||NOART;for(const g of list){const gg=ly.id===1?{...g,own:1}:{...g,ly:ly.id,own:1};
    art=art.concat(G.fixed?FIXED.recordsOf({s,t:I},'i').map(r=>({s:r.s,T:r.T,g:gg})):[{s,T:I,g:gg}]);}   // (an exact pattern: the mark is on every placement of the shape)
  S.art=art;
}
// as one Undo step (in the Look window)
function lookMark(list,s){const before=copy(S);lookPut(list,s);remember(before);lookAfter();}
function lookAfter(){refresh();lookSync();lookAsk();}
function lookAt(e){const r=e.currentTarget.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
function lookTurn(s,v){v=((v+180)%360+360)%360-180;lookSt.rot[s]=Math.round(v*10)/10;lookSt.turned=true;$('lookRot').value=lookSt.rot[s];lookAsk();}
function lookDown(e,s){
  if(e.button||lookSt.act)return;const c=e.currentTarget,q=lookAt(e),t=lookSt.tool;$('lookSay').textContent='';
  if(lookSt.on!==s){lookSt.on=s;lookSync();lookAsk();}
  const ang=p=>Math.atan2(p[1]-c.clientHeight/2,p[0]-c.clientWidth/2)*180/Math.PI;
  if(t==='turn'){c.setPointerCapture(e.pointerId);lookSt.act={id:e.pointerId,s,ang,a:ang(q),turn:lookSt.rot[s]};c.style.cursor='grabbing';return;}
  if(t==='push'){
    if(lockedSay())return;const M=lookSt.M[s],g=lookTo(s,q);c.setPointerCapture(e.pointerId);lookSt.act={id:e.pointerId,s,push:true,q};say('');
    let orig=null;if(G.strip){orig=copy(S);stripRoom();}
    drag={kind:'push',orig,from:g,last:g,start:copy(S),owned:new Set(),brush:ownerAt(g[0],g[1]),M,R:+$('lookSize').value*c.clientWidth*0.035,sizes:minOn()?tileSizes():null};return;
  }
  if(!lookOn(s,q)&&t!=='line'){$('lookSay').textContent='That is beside the tile. Click on the dark shape.';return;}
  if(t==='line'){c.setPointerCapture(e.pointerId);lookSt.act={id:e.pointerId,s,line:lookOn(s,q)?[[q]]:[],out:!lookOn(s,q)};lookAsk();return;}
  const M=lookSt.M[s],r=+$('lookSize').value*c.clientWidth*(t==='eye'?0.011:0.018);
  lookMark([{k:'stamp',kind:t,c:t==='eye'?'#000000':LOOK_PALE,o:lookTo(s,q).map(r3),F:screenFrame(M,r,0,0,r).map(r3),a:t==='eye'?r3(Math.random()*7):0}],s);
}
function lookMove(e){
  const a=lookSt.act;if(!a||a.id!==e.pointerId)return;const q=lookAt(e);
  if(a.turn!==undefined){lookTurn(a.s,a.turn+a.ang(q)-a.a);return;}
  if(a.push){pushTo(lookTo(a.s,q));cache=null;minHit=false;lookAsk();return;}
  // a line stays on the tile: where it leaves, it stops, and goes on where it comes back
  if(!lookOn(a.s,q)){a.out=true;return;}
  if(a.out){a.line.push([q]);a.out=false;}else{const l=a.line.at(-1),p=l.at(-1);if(Math.hypot(q[0]-p[0],q[1]-p[1])<2)return;l.push(q);}
  lookAsk();
}
function lookUp(e){
  const a=lookSt.act;if(!a||a.id!==e.pointerId)return;lookSt.act=null;
  if(a.push){
    const stuck=!changed(drag.start)&&Math.hypot(...lookAt(e).map((v,i)=>v-a.q[i]))>12;finish();
    $('lookSay').textContent=$('status').textContent||(stuck?'Nothing moved there.'+(mirrorRuns().some(l=>l.length)?' Edges on a mirror stay straight, so try another part of the edge.':' Start close to the edge.'):'');lookAfter();return;
  }
  if(a.line&&a.line.length){const M=lookSt.M[a.s],w=r3(lookW()/M.s);lookMark(a.line.map(l=>({k:'line',p:l.flatMap(q=>lookTo(a.s,q).map(r3)),w,c:LOOK_PALE})),a.s);return;}
  lookSync();
}
// the name goes to the design: at once if it is already kept in My designs, else when it first is
async function lookNameIt(name){
  name=name.trim().slice(0,80);if(!name)return;const id=galleryCur[galleryKey()];if(!id){tileMeta.name=name;galleryStatus();return;}
  // (the design has its id before it is written: the writes under way come first, so the entry is there)
  await galleryBusy;const e=await galleryGet(id).catch(()=>null);
  if(e)await galleryRename(e,name);else if(galleryCur[galleryKey()]===id)tileMeta.name=name;   // (that write failed: Retry takes the name along)
  galleryStatus();
}
[$('lookA'),$('lookB'),$('lookC')].forEach((c,i)=>{c.onpointerdown=e=>lookDown(e,lookSp(i));c.onpointermove=lookMove;c.onpointerup=c.onpointercancel=lookUp;});
for(const b of document.querySelectorAll('[data-look-tool]'))b.onclick=()=>{lookSt.tool=b.dataset.lookTool;$('lookSay').textContent='';lookSync();};
$('lookRot').oninput=()=>lookTurn(lookSt.on,+$('lookRot').value);
$('lookDark').onchange=lookAsk;
$('lookUndo').onclick=()=>{undo();lookSync();lookAsk();};
$('lookClear').onclick=()=>{const ly=lookLayer();if(!ly)return;const before=copy(S),l=S.art.filter(r=>lyOf(r.g)!==ly.id);S.art=l.length?l:NOART;remember(before);lookAfter();};
$('lookName').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('look_').close();}};
$('look_').addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&e.target!==$('lookName')){e.preventDefault();e.stopPropagation();if(lookSt.act)return;if(e.shiftKey)redo();else undo();lookSync();lookAsk();}});
$('look_').addEventListener('close',()=>{
  if(lookSt.act&&lookSt.act.push)finish();lookSt.act=null;const name=$('lookName').value.trim();
  if(lookSt.turned)setSlider('rot',lookSt.rot[lookSt.on]);lookNameIt(name);autosave();redraw();
  for(const k of ['look','mini']){artPics[k].forEach(e=>dropPic(e));artPics[k]=[];}
  for(const c of [$('lookA'),$('lookB'),$('lookC'),$('lookP')])c.width=c.height=1;
  if(name||lookSt.turned)say((name?`"${name}" it is. `:'')+(lookSt.turned?'The pattern is turned the way you were looking at it.':''));
});
$('lookDone').onclick=$('lookClose').onclick=()=>$('look_').close();shutOutside($('look_'));
$('lookBtn').onclick=lookOpen;
