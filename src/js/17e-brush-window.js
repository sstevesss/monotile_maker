// ---------- pattern brushes: the Make a brush window (P9d) ----------
// A mini canvas to draw a piece on (brush lines, filled freehand shapes, filled ellipses). The piece box is len brush
// widths long and one brush width high (v -0.5..0.5); faint copies left and right show the join. "Use this brush" makes a
// frozen brush (see patternParts in 08b) and paints with it. Brushes made this visit, and those in the design, show as
// buttons in the magic row. Function declarations and var: 17b calls syncBrushRow while the page starts.
var curBrush=null,madeBrushes=[],brushVer=0,goneBrushes=new Set();
// brushVer counts changes to the row (an edited brush takes the old one's place); goneBrushes holds pbKey of brushes deleted
var bw={art:[],tool:'line',f:true,drag:null,mode:'stamp'};
// ----- ready-made brushes (P9e). Pieces in grey: #888888 (bc) becomes the ink, lighter and darker greys its shades.
var READY=readyBrushes();
function readyBrushes(){
  const INK='#888888',LIGHT='#bbbbbb',DARK='#4b4b4b',DEEP='#2d2d2d',flat=a=>a.flat().map(r3);
  const fill=(c,pts)=>({k:'fill',c,loops:[flat(pts)]});
  // a strand: a band running across the cord from v0 to v1, slanted, rounded at both ends, with a groove and a highlight
  // (u in repeats here, times len below)
  const strand=(u0,v0,v1,slant,th,n=12)=>{const vc=(v0+v1)/2,half=(v1-v0)/2,side=f=>{const out=[];for(let i=0;i<=n;i++){const q=-1+2*i/n,v=vc+q*half,r=Math.sqrt(Math.max(0,1-q*q)),c=u0+slant*(v-vc);out.push(f(c,v,r));}return out;};
    const Lf=side((c,v,r)=>[c-th/2*(0.35+0.65*r),v]),Rt=side((c,v,r)=>[c+th/2*(0.35+0.65*r),v]).reverse();
    const Hl=side((c,v,r)=>[c+th*0.12*r,v]),Hr=side((c,v,r)=>[c+th*0.3*r,v]).reverse();
    return [[DARK,Lf.concat(Rt)],[INK,Lf.map(([u,v])=>[u+th*0.1,v]).concat(Rt.map(([u,v])=>[u-th*0.02,v]))],[LIGHT,Hl.concat(Hr)]];};
  const make=(len,gap,mode,parts)=>{const pb={len,gap,mode,f:true,bc:INK,art:Object.freeze(parts.map(([c,p])=>Object.freeze(fill(c,p.map(([u,v])=>[u*len,v])))))};
    Object.defineProperty(pb,'ready',{value:true});return Object.freeze(pb);};
  const rope=make(0.95,0,'bend',[[DEEP,[[-0.2,-0.4],[1.2,-0.4],[1.2,0.4],[-0.2,0.4]]],...[0,0.5,1].flatMap(o=>strand(o,-0.5,0.5,-0.62,0.56))]);
  const braid=make(0.8,0,'bend',[[DEEP,[[-0.2,-0.18],[1.2,-0.18],[1.2,0.18],[-0.2,0.18]]],
    ...[0,1].flatMap(o=>strand(o,-0.5,0.12,0.8,0.8)),...[0.5,1.5].flatMap(o=>strand(o,-0.12,0.5,-0.8,0.8))]);
  // a ribbon twists: its width follows a cosine, the front in the ink and the back darker
  const rib=[];for(let j=0;j<2;j++){const p=[],q=[];for(let i=0;i<=20;i++){const u=(j+i/20)/2,h=0.42*Math.cos(u*Math.PI*2);p.push([u,h]);q.unshift([u,-h]);}rib.push([j?DARK:INK,p.concat(q)]);}
  const ribbon=make(3,0,'bend',rib);
  // hearts stand upright across the stroke (u in repeats: one heart is 1.1 brush widths long)
  const heart=[];for(let i=0;i<48;i++){const t=i/48*2*Math.PI,x=16*Math.sin(t)**3,y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);heart.push([0.5+x/(38*1.1),-y/38-0.05]);}
  const shine=[];for(let i=0;i<16;i++){const a=i/16*2*Math.PI;shine.push([0.5-7/(38*1.1)+0.055*Math.cos(a),-0.26+0.07*Math.sin(a)]);}
  const hearts=make(1.1,0.25,'stamp',[[INK,heart],[LIGHT,shine]]);
  return [['Rope',rope],['Braid',braid],['Ribbon',ribbon],['Hearts',hearts]];
}
const BW_S=120;  // pixels per brush width on the mini canvas
function bwLen(){return val('bwLen')/10;}
function bwBox(){const cv=$('bwCv'),L=bwLen()*BW_S;return {x0:(cv.width-L)/2,yc:cv.height/2,L};}
function bwToPiece(e){const cv=$('bwCv'),r=cv.getBoundingClientRect(),k=cv.width/r.width,b=bwBox();
  return [((e.clientX-r.left)*k-b.x0)/BW_S,((e.clientY-r.top)*k-b.yc)/BW_S];}
// the brush as it stands in the window (not frozen: the preview and the mini canvas draw it)
function bwBrush(){return {len:bwLen(),gap:val('bwGap')/100,mode:bw.mode,f:bw.f,...(bw.bc?{bc:bw.bc}:{}),art:bw.art.length?bw.art:[{k:'line',p:[0,0],w:0.01,c:'#000000'}]};}
// draw the piece's parts with a map from piece space to the canvas
function bwPiece(c,pb,m,ink){
  for(const q of pb.art){c.fillStyle=c.strokeStyle=pbColour(pb,q.c,ink);
    const pt=(p,i)=>[m[0]*p[i]+m[2]*p[i+1]+m[4],m[1]*p[i]+m[3]*p[i+1]+m[5]];c.beginPath();
    if(q.k==='fill'){for(const l of q.loops){for(let i=0;i<l.length;i+=2){const a=pt(l,i);i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]);}c.closePath();}c.fill('evenodd');}
    else{c.lineWidth=q.w*Math.hypot(m[0],m[1]);c.lineCap=c.lineJoin='round';const n=q.p.length;for(let i=0;i<n;i+=2){const a=pt(q.p,i);i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]);}if(n===2){const a=pt(q.p,0);c.lineTo(a[0]+0.01,a[1]);}c.stroke();}}
}
function bwDraw(){
  const cv=$('bwCv'),c=cv.getContext('2d'),b=bwBox(),pb=bwBrush(),ink=pb.bc||pb.art[0].c,live=bw.drag&&bw.drag.q;
  const shown=live?{...pb,art:bw.art.concat([live])}:pb;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
  c.fillStyle='#f3f1ec';c.fillRect(0,b.yc-BW_S/2,cv.width,BW_S);
  for(let k=-3;k<=3;k++){c.globalAlpha=k?0.3:1;bwPiece(c,shown,[BW_S,0,0,BW_S,b.x0+k*b.L,b.yc],ink);}
  c.globalAlpha=1;c.setLineDash([6,5]);c.strokeStyle='#888';c.lineWidth=1.5;c.strokeRect(b.x0,b.yc-BW_S/2,b.L,BW_S);c.setLineDash([]);
  // the preview: a real pattern stroke along a curve, drawn as the pattern draws it
  const pv=$('bwPrev'),pc=pv.getContext('2d'),W=26,p=[];
  for(let i=0;i<=80;i++){const t=i/80;p.push(20+t*(pv.width-40),pv.height/2+30*Math.sin(t*Math.PI*1.7));}
  pc.setTransform(1,0,0,1,0,0);pc.clearRect(0,0,pv.width,pv.height);
  pc.fillStyle=pc.strokeStyle=bw.f?inkNow():ink;magicDraw(pc,{k:'line',mg:'pat',pb:shown,p,w:W,c:bw.f?inkNow():ink},[1,0,0,1,0,0]);
}
// the ink the preview follows: the colour in hand on the paint bar
function inkNow(){return typeof ink==='string'?solidOf(ink):'#000000';}
// pb: the brush to change (Edit), else a new one. Editing makes a new brush that takes the old one's place in the row;
// strokes already painted keep the old one (a brush never changes once made)
function openBrushWin(pb,picked){
  bw.edit=pb||null;bw.picked=!!picked;bw.art=pb?pb.art.slice():[];bw.f=pb?pb.f:true;bw.fAuto=!pb;bw.mode=pb?pb.mode:'stamp';bw.bc=pb&&pb.bc||null;
  $('bwInk').value=pb?pb.art[pb.art.length-1].c:inkNow();
  if(pb){setSlider('bwLen',Math.round(pb.len*10));setSlider('bwGap',Math.round(pb.gap*100));}
  $('bwTitle').textContent=picked?'Change the picked strokes':pb?'Change this brush':'Make a brush';
  $('bwUse').textContent=picked?'Change picked strokes':'Use this brush';syncBw();$('brushWin').showModal();bwDraw();}
function syncBw(){for(const b of document.querySelectorAll('[data-bw]'))pressed(b,b.dataset.bw===bw.tool);
  for(const b of document.querySelectorAll('[data-bwc]'))pressed(b,(b.dataset.bwc==='follow')===bw.f);
  for(const b of document.querySelectorAll('[data-bwm]'))pressed(b,b.dataset.bwm===bw.mode);
  $('bwUse').disabled=!bw.art.length;}
// a piece in several colours starts on "Keeps its colours" (until the switch is touched)
function bwAdd(q){bw.art=bw.art.concat([q]);if(bw.fAuto!==false)bw.f=new Set(bw.art.map(a=>a.c)).size<2;syncBw();bwDraw();}
const r3p=a=>a.map(r3);
// keep a point only once it is a fiftieth of a brush width from the last one kept (a mouse gives far more points than a
// piece needs, and each one is drawn again in every copy along every stroke)
function bwThin(p,closed){const o=[p[0],p[1]];for(let i=2;i<p.length;i+=2){const n=o.length;if(Math.hypot(p[i]-o[n-2],p[i+1]-o[n-1])>=0.02||(!closed&&i===p.length-2))o.push(p[i],p[i+1]);}return r3p(o);}
function bwDown(e){
  if(e.button)return;const p=bwToPiece(e),c=$('bwInk').value.toLowerCase();$('bwCv').setPointerCapture(e.pointerId);
  if(bw.tool==='line')bw.drag={q:{k:'line',p:[p[0],p[1]],w:val('bwSize')/100,c}};
  else if(bw.tool==='shape')bw.drag={q:{k:'fill',loops:[[p[0],p[1]]],c}};
  else bw.drag={from:p,q:null,c};
  bwDraw();
}
function bwMove(e){
  const d=bw.drag;if(!d)return;const p=bwToPiece(e);
  if(bw.tool==='line')d.q.p.push(p[0],p[1]);
  else if(bw.tool==='shape')d.q.loops[0].push(p[0],p[1]);
  else{const cx=(d.from[0]+p[0])/2,cy=(d.from[1]+p[1])/2,rx=Math.abs(p[0]-d.from[0])/2,ry=Math.abs(p[1]-d.from[1])/2,l=[];
    for(let i=0;i<40;i++){const a=i/40*2*Math.PI;l.push(cx+rx*Math.cos(a),cy+ry*Math.sin(a));}d.q={k:'fill',loops:[l],c:d.c};}
  bwDraw();
}
function bwUp(){
  const d=bw.drag;bw.drag=null;if(!d||!d.q){bwDraw();return;}
  const q=d.q;
  if(q.k==='line')bwAdd({...q,p:bwThin(q.p,false),w:r3(q.w)});
  else if(q.loops[0].length>=6){const l=bwThin(q.loops[0],true);if(l.length>=6)bwAdd({...q,loops:[l]});else bwDraw();}
  else bwDraw();
}
function useBrush(){
  if(!bw.art.length)return;
  const pb=Object.freeze({len:bwLen(),gap:r3(val('bwGap')/100),mode:bw.mode,f:bw.f,...(bw.bc?{bc:bw.bc}:{}),art:Object.freeze(bw.art.map(q=>Object.freeze({...q})))});
  // picked strokes (Select): only they take the changed brush, as one Undo step; everything else stays as painted
  if(bw.picked){
    const items=selPatterns();$('brushWin').close();if(!items.length)return;
    const before=copy(S),map=new Map();for(const it of items)map.set(it.g,{...it.g,pb});
    S.art=artWith(S.art,map);sel={...sel,items:sel.items.map(it=>map.has(it.g)?{g:map.get(it.g),h:it.h}:it),art:S.art};
    madeBrushes=madeBrushes.concat([pb]);brushVer++;curBrush=pb;
    if(changed(before))remember(before);refresh();syncSelBar();return;
  }
  const at=bw.edit?madeBrushes.indexOf(bw.edit):-1;
  madeBrushes=at>=0?madeBrushes.map((b,i)=>i===at?pb:b):madeBrushes.concat([pb]);
  brushVer++;curBrush=pb;$('brushWin').close();setPaintTool('pattern');
}
// the brushes to offer: made this visit, then any others the design's strokes use
const pbKeys=new WeakMap(),pbKey=pb=>{let k=pbKeys.get(pb);if(!k){k=JSON.stringify([pb.len,pb.gap,pb.mode,pb.f,pb.bc||null,pb.art.map(q=>[q.k,q.c,q.w||0,q.p||q.loops])]);pbKeys.set(pb,k);}return k;};
function brushList(){const out=madeBrushes.slice(),seen=new Set(READY.map(x=>pbKey(x[1])).concat(out.map(pbKey),[...goneBrushes]));
  for(const r of S.art)if(r.g.pb&&!out.includes(r.g.pb)&&!seen.has(pbKey(r.g.pb))){out.push(r.g.pb);seen.add(pbKey(r.g.pb));}return out;}
function brushThumb(pb){const cv=document.createElement('canvas');cv.width=80;cv.height=40;
  const c=cv.getContext('2d'),ink0=pb.f?inkNow():pb.art[0].c,p=[];for(let i=0;i<=24;i++)p.push(6+i*68/24,20+5*Math.sin(i/24*2*Math.PI));
  c.fillStyle=c.strokeStyle=ink0;magicDraw(c,{k:'line',mg:'pat',pb,p,w:pb.len>2?16:13,c:ink0},[1,0,0,1,0,0]);return cv;}
function syncReadyRow(){
  const row=$('readyRow');if(!row)return;const sig=(paintTool==='pattern'?READY.findIndex(x=>x[1]===curBrush):-1)+':'+inkNow();
  if(row.dataset.sig===sig)return;row.dataset.sig=sig;row.innerHTML='';
  for(const [name,pb] of READY){const b=document.createElement('button');b.dataset.ready=name;b.title=name+': a ready-made pattern brush';
    b.setAttribute('aria-label',name);b.append(brushThumb(pb));pressed(b,paintTool==='pattern'&&pb===curBrush);
    b.onclick=()=>{curBrush=pb;setPaintTool('pattern');};row.append(b);}
}
function syncBrushRow(){
  if(!READY)return;syncReadyRow();
  const row=$('pbRow');if(!row||!madeBrushes)return;const list=brushList(),sig=brushVer+':'+list.length+':'+list.indexOf(curBrush)+':'+(paintTool==='pattern');
  $('editBrush').hidden=!(paintTool==='pattern'&&curBrush);$('delBrush').hidden=!(paintTool==='pattern'&&curBrush&&!curBrush.ready);
  if(row.dataset.sig===sig)return;row.dataset.sig=sig;row.innerHTML='';
  list.forEach((pb,i)=>{const b=document.createElement('button');b.dataset.pb=i;b.title='A pattern brush you made: click to paint with it';
    b.setAttribute('aria-label','Pattern brush '+(i+1));b.append(brushThumb(pb));
    pressed(b,paintTool==='pattern'&&pb===curBrush);b.onclick=()=>{curBrush=pb;setPaintTool('pattern');};row.append(b);});
}
$('makeBrush').onclick=()=>openBrushWin();
$('selBrush').onclick=()=>{const it=selPatterns();if(it.length)openBrushWin(it[0].g.pb,true);};
// Delete takes your own brush off the list only: strokes painted with it keep it (and it stays in their file), and a brush
// read back from a file that was deleted this visit stays off the list. The brush in hand becomes the one before it, else Rope.
function deleteBrush(){
  if(!curBrush||curBrush.ready)return;
  const list=brushList(),i=list.indexOf(curBrush);goneBrushes.add(pbKey(curBrush));
  madeBrushes=madeBrushes.filter(b=>b!==curBrush);const rest=brushList();
  curBrush=rest[Math.max(0,Math.min(i-1,rest.length-1))]||READY[0][1];brushVer++;setPaintTool('pattern');
  say('Brush deleted. Strokes already painted with it stay as they are.');
}
$('delBrush').onclick=deleteBrush;
$('editBrush').onclick=()=>{if(curBrush)openBrushWin(curBrush);};
$('bwCancel').onclick=()=>$('brushWin').close();
$('bwUse').onclick=useBrush;
$('bwUndo').onclick=()=>{bw.art=bw.art.slice(0,-1);syncBw();bwDraw();};
$('bwClear').onclick=()=>{bw.art=[];syncBw();bwDraw();};
for(const b of document.querySelectorAll('[data-bw]'))b.onclick=()=>{bw.tool=b.dataset.bw;syncBw();};
for(const b of document.querySelectorAll('[data-bwm]'))b.onclick=()=>{bw.mode=b.dataset.bwm;syncBw();bwDraw();};
for(const b of document.querySelectorAll('[data-bwc]'))b.onclick=()=>{bw.f=b.dataset.bwc==='follow';bw.fAuto=false;syncBw();bwDraw();};
for(const id of ['bwLen','bwGap','bwSize'])$(id).addEventListener('input',bwDraw);
$('bwCv').onpointerdown=bwDown;$('bwCv').onpointermove=bwMove;$('bwCv').onpointerup=$('bwCv').onpointercancel=bwUp;
