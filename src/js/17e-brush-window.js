// ---------- pattern brushes: the Make a brush window (P9d) ----------
// A mini canvas to draw a piece on (brush lines, filled freehand shapes, filled ellipses). The piece box is len brush
// widths long and one brush width high (v -0.5..0.5); faint copies left and right show the join. "Use this brush" makes a
// frozen brush (see patternParts in 08b) and paints with it. Brushes made this visit, and those in the design, show as
// buttons in the magic row. Function declarations and var: 17b calls syncBrushRow while the page starts.
var curBrush=null,madeBrushes=[],brushVer=0;  // brushVer: counts changes to the row (an edited brush takes the old one's place)
var bw={art:[],tool:'line',f:true,drag:null};
const BW_S=120;  // pixels per brush width on the mini canvas
function bwLen(){return val('bwLen')/10;}
function bwBox(){const cv=$('bwCv'),L=bwLen()*BW_S;return {x0:(cv.width-L)/2,yc:cv.height/2,L};}
function bwToPiece(e){const cv=$('bwCv'),r=cv.getBoundingClientRect(),k=cv.width/r.width,b=bwBox();
  return [((e.clientX-r.left)*k-b.x0)/BW_S,((e.clientY-r.top)*k-b.yc)/BW_S];}
// the brush as it stands in the window (not frozen: the preview and the mini canvas draw it)
function bwBrush(){return {len:bwLen(),gap:val('bwGap')/100,mode:'stamp',f:bw.f,art:bw.art.length?bw.art:[{k:'line',p:[0,0],w:0.01,c:'#000000'}]};}
// draw the piece's parts with a map from piece space to the canvas
function bwPiece(c,pb,m,ink){
  for(const q of pb.art){c.fillStyle=c.strokeStyle=pbColour(pb,q.c,ink);
    const pt=(p,i)=>[m[0]*p[i]+m[2]*p[i+1]+m[4],m[1]*p[i]+m[3]*p[i+1]+m[5]];c.beginPath();
    if(q.k==='fill'){for(const l of q.loops){for(let i=0;i<l.length;i+=2){const a=pt(l,i);i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]);}c.closePath();}c.fill('evenodd');}
    else{c.lineWidth=q.w*Math.hypot(m[0],m[1]);c.lineCap=c.lineJoin='round';const n=q.p.length;for(let i=0;i<n;i+=2){const a=pt(q.p,i);i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]);}if(n===2){const a=pt(q.p,0);c.lineTo(a[0]+0.01,a[1]);}c.stroke();}}
}
function bwDraw(){
  const cv=$('bwCv'),c=cv.getContext('2d'),b=bwBox(),pb=bwBrush(),ink=pb.art[0].c,live=bw.drag&&bw.drag.q;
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
  bw.edit=pb||null;bw.picked=!!picked;bw.art=pb?pb.art.slice():[];bw.f=pb?pb.f:true;bw.fAuto=!pb;
  $('bwInk').value=pb?pb.art[pb.art.length-1].c:inkNow();
  if(pb){setSlider('bwLen',Math.round(pb.len*10));setSlider('bwGap',Math.round(pb.gap*100));}
  $('bwTitle').textContent=picked?'Change the picked strokes':pb?'Change this brush':'Make a brush';
  $('bwUse').textContent=picked?'Change picked strokes':'Use this brush';syncBw();$('brushWin').showModal();bwDraw();}
function syncBw(){for(const b of document.querySelectorAll('[data-bw]'))pressed(b,b.dataset.bw===bw.tool);
  for(const b of document.querySelectorAll('[data-bwc]'))pressed(b,(b.dataset.bwc==='follow')===bw.f);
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
  const pb=Object.freeze({len:bwLen(),gap:r3(val('bwGap')/100),mode:'stamp',f:bw.f,art:Object.freeze(bw.art.map(q=>Object.freeze({...q})))});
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
function brushList(){const out=madeBrushes.slice();for(const r of S.art)if(r.g.pb&&!out.includes(r.g.pb))out.push(r.g.pb);return out;}
function syncBrushRow(){
  const row=$('pbRow');if(!row||!madeBrushes)return;const list=brushList(),sig=brushVer+':'+list.length+':'+list.indexOf(curBrush)+':'+(paintTool==='pattern');
  $('editBrush').hidden=!(paintTool==='pattern'&&curBrush);
  if(row.dataset.sig===sig)return;row.dataset.sig=sig;row.innerHTML='';
  list.forEach((pb,i)=>{const b=document.createElement('button');b.dataset.pb=i;b.title='A pattern brush you made: click to paint with it';
    b.setAttribute('aria-label','Pattern brush '+(i+1));const cv=document.createElement('canvas');cv.width=80;cv.height=40;b.append(cv);
    const c=cv.getContext('2d'),ink0=pb.f?inkNow():pb.art[0].c;c.fillStyle=c.strokeStyle=ink0;
    magicDraw(c,{k:'line',mg:'pat',pb,p:[6,20,74,20],w:14,c:ink0},[1,0,0,1,0,0]);
    pressed(b,paintTool==='pattern'&&pb===curBrush);b.onclick=()=>{curBrush=pb;setPaintTool('pattern');};row.append(b);});
}
$('makeBrush').onclick=()=>openBrushWin();
$('selBrush').onclick=()=>{const it=selPatterns();if(it.length)openBrushWin(it[0].g.pb,true);};
$('editBrush').onclick=()=>{if(curBrush)openBrushWin(curBrush);};
$('bwCancel').onclick=()=>$('brushWin').close();
$('bwUse').onclick=useBrush;
$('bwUndo').onclick=()=>{bw.art=bw.art.slice(0,-1);syncBw();bwDraw();};
$('bwClear').onclick=()=>{bw.art=[];syncBw();bwDraw();};
for(const b of document.querySelectorAll('[data-bw]'))b.onclick=()=>{bw.tool=b.dataset.bw;syncBw();};
for(const b of document.querySelectorAll('[data-bwc]'))b.onclick=()=>{bw.f=b.dataset.bwc==='follow';bw.fAuto=false;syncBw();bwDraw();};
for(const id of ['bwLen','bwGap','bwSize'])$(id).addEventListener('input',bwDraw);
$('bwCv').onpointerdown=bwDown;$('bwCv').onpointermove=bwMove;$('bwCv').onpointerup=$('bwCv').onpointercancel=bwUp;
