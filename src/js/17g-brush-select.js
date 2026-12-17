// ---------- the brush window: picked parts, bend dots, the kept drawing (I7) ----------
// Picks are remembered per version of the piece (bwSels: the art array -> the numbers of its picked parts), so anything else that
// changes the piece lets go of them by itself, and Undo brings back the picks that version had.
var bwSels=new WeakMap();
function bwPicks(){return bw.tool==='sel'?(bwSels.get(bw.art)||[]).filter(i=>bw.art[i]&&!!bw.art[i].kp===(bw.ly==='keep')):[];}
function bwPickSet(ids){bwSels.set(bw.art,ids);
  if(ids.length===1){const q=bw.art[ids[0]];$('bwInk').value=q.c;if(q.k==='line')setSlider('bwSize',Math.min(40,Math.max(1,Math.round(q.w*100))));}  // the colour and line size then change this part
  syncBw();bwDraw();}
// the room the parts take, line widths included: [u0,v0,u1,v1]
function bwBounds(art,ids){let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;
  for(const i of ids){const q=art[i],h=q.k==='line'?q.w/2:0;for(const p of q.k==='fill'?q.loops:[q.p])for(let j=0;j<p.length;j+=2){a=Math.min(a,p[j]-h);c=Math.max(c,p[j]+h);b=Math.min(b,p[j+1]-h);d=Math.max(d,p[j+1]+h);}}
  return [a,b,c,d];}
// the parts ids through f(u,v), their line widths times k; the rest as they are
function bwChange(art,ids,f,k=1){const s=new Set(ids);return art.map((q,i)=>{if(!s.has(i))return q;const o=bwRound(bwMap([q],f))[0];return o.k==='line'&&k!==1?{...o,w:r3(Math.min(2,Math.max(0.01,o.w*k)))}:o;});}
// mini canvas pixels per pixel of the screen
function bwK(){const cv=$('bwCv');return cv.width/(cv.getBoundingClientRect().width||cv.width);}
// the frame round the picked parts and its handles, in mini canvas pixels: corners, sides (when there is room) and the turning knob,
// all kept on the canvas. Small parts get a frame with room between its handles.
function bwFrame(box){
  const cv=$('bwCv'),b=bwBox(),k=bwK(),W=cv.width,H=cv.height,m=9*k,pad=7*k,least=34*k,in_=(v,M)=>Math.min(M-m,Math.max(m,v));
  let x0=b.x0+box[0]*BW_S-pad,x1=b.x0+box[2]*BW_S+pad,y0=b.yc+box[1]*BW_S-pad,y1=b.yc+box[3]*BW_S+pad;
  if(x1-x0<least){const c=(x0+x1)/2;x0=c-least/2;x1=c+least/2;}if(y1-y0<least){const c=(y0+y1)/2;y0=c-least/2;y1=c+least/2;}
  x0=in_(x0,W);x1=in_(x1,W);y0=in_(y0,H);y1=in_(y1,H);const mx=(x0+x1)/2,my=(y0+y1)/2,up=y0-26*k,dn=y1+26*k,h=[];
  h.push({x:mx,y:up>m?up:dn<H-m?dn:y0+26*k,turn:true,from:up>m?y0:dn<H-m?y1:y0});
  for(const sx of [-1,1])for(const sy of [-1,1])h.push({x:sx<0?x0:x1,y:sy<0?y0:y1,sx,sy});
  if(x1-x0>64*k)for(const sy of [-1,1])h.push({x:mx,y:sy<0?y0:y1,sx:0,sy});
  if(y1-y0>64*k)for(const sx of [-1,1])h.push({x:sx<0?x0:x1,y:my,sx,sy:0});
  return {x0,y0,x1,y1,h};
}
function bwHandleAt(e){const ids=bwPicks();if(!ids.length)return null;
  const cv=$('bwCv'),r=cv.getBoundingClientRect(),k=bwK(),x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k,F=bwFrame(bwBounds(bw.art,ids));let best=null,bd=(e.pointerType==='touch'?22:11)*k;
  for(const h of F.h){const d=Math.hypot(h.x-x,h.y-y);if(d<bd){bd=d;best=h;}}
  return best||(x>F.x0&&x<F.x1&&y>F.y0&&y<F.y1?{inside:true}:null);}
function bwSelDown(e,p){
  const ids=bwPicks(),h=bwHandleAt(e),more=e.shiftKey||bw.more,d={from:p,art0:bw.art,ids,at:[e.clientX,e.clientY],touch:e.pointerType==='touch'};
  if(ids.length)d.box=bwBounds(bw.art,ids);
  if(h&&!h.inside&&!(more&&bwPartAt(e)>=0&&!h.turn&&!h.sx&&!h.sy)){bw.drag={...d,sel:h.turn?'turn':'size',h};bwDraw();return;}
  const i=bwPartAt(e);
  if(i>=0&&more){bwPickSet(ids.includes(i)?ids.filter(j=>j!==i):ids.concat([i]));bw.drag=null;return;}
  if(i<0&&!h){if(ids.length&&!more)bwPickSet([]);bw.drag=null;return;}
  if(i>=0&&!ids.includes(i)){bwPickSet([i]);d.ids=[i];d.box=bwBounds(bw.art,[i]);}
  bw.drag={...d,sel:'move',letGo:i<0};  // a click inside the frame, beside every part, lets go; a drag there moves
}
function bwSelMove(e){
  const d=bw.drag,p=bwToPiece(e),[a,b,c,f]=d.box,cu=(a+c)/2,cv=(b+f)/2;
  if(!d.moved){if(Math.hypot(e.clientX-d.at[0],e.clientY-d.at[1])<(d.touch?6:3))return;d.moved=true;}
  let m,k=1;
  if(d.sel==='move'){let x=p[0]-d.from[0],y=p[1]-d.from[1];if(e.shiftKey){if(Math.abs(x)>Math.abs(y))y=0;else x=0;}m=(u,v)=>[u+x,v+y];}
  else if(d.sel==='turn'){let t=Math.atan2(p[1]-cv,p[0]-cu)-Math.atan2(d.from[1]-cv,d.from[0]-cu);if(e.shiftKey)t=Math.round(t*12/Math.PI)*Math.PI/12;d.t=Math.atan2(Math.sin(t),Math.cos(t));
    const C=Math.cos(t),s=Math.sin(t);m=(u,v)=>[cu+(u-cu)*C-(v-cv)*s,cv+(u-cu)*s+(v-cv)*C];}
  else{  // resizing is about the far corner or side; with Alt about the middle
    const {sx,sy}=d.h,o=e.altKey?[cu,cv]:[sx<0?c:sx>0?a:cu,sy<0?f:sy>0?b:cv],q=[d.from[0]-o[0],d.from[1]-o[1]],r=[p[0]-o[0],p[1]-o[1]],lim=v=>Number.isFinite(v)?Math.min(40,Math.max(0.05,v)):1;
    let fx,fy;if(sx&&sy&&!e.shiftKey){fx=fy=lim((r[0]*q[0]+r[1]*q[1])/(q[0]*q[0]+q[1]*q[1]));k=fx;}else{fx=sx?lim(r[0]/q[0]):1;fy=sy?lim(r[1]/q[1]):1;}
    m=(u,v)=>[o[0]+(u-o[0])*fx,o[1]+(v-o[1])*fy];}
  bw.art=bwChange(d.art0,d.ids,m,k);bwSels.set(bw.art,d.ids);bwDraw();
}
function bwSelUp(d){
  if(d.moved){const now=bw.art;bw.art=d.art0;bwCommit(now,d.ids);}
  else if(d.letGo)bwPickSet([]);else bwDraw();
}
// one change to the piece (one Undo step) that keeps parts picked
function bwCommit(art,ids){bwSet(art);bwPickSet(ids);}
// changes that come in many small steps (colour, line size, arrow keys): shown at once, one Undo step when they settle
function bwSettle(){clearTimeout(bw.wait);if(bw.before){const b=bw.before;bw.before=null;if(b!==bw.art)bwPush(b);syncBw();}}
function bwLive(f,wait){const ids=bwPicks();if(!ids.length)return false;if(!bw.before)bw.before=bw.art;
  const s=new Set(ids);bw.art=f(bw.art,ids,s);bwSels.set(bw.art,ids);clearTimeout(bw.wait);if(wait)bw.wait=setTimeout(bwSettle,wait);bwDraw();return true;}
function bwDuplicate(){const ids=bwPicks();if(!ids.length)return;bwSettle();const n=bw.art.length,two=bwChange(bw.art,ids,(u,v)=>[u+0.08,v+0.08]);
  bwCommit(bw.art.concat(ids.map(i=>two[i])),ids.map((_,j)=>n+j));}
function bwOrder(front){const ids=bwPicks();if(!ids.length)return;bwSettle();const s=new Set(ids),mine=bw.art.filter((_,i)=>s.has(i)),rest=bw.art.filter((_,i)=>!s.has(i));
  const art=front?rest.concat(mine):mine.concat(rest),n=front?rest.length:0;if(art.every((q,i)=>q===bw.art[i]))return;bwCommit(art,mine.map((_,j)=>n+j));}
function bwDelete(){const s=new Set(bwPicks());if(s.size){bwSettle();bwSet(bw.art.filter((_,i)=>!s.has(i)));}}
function bwAll(){bwPickSet(bw.art.map((_,i)=>i).filter(i=>!!bw.art[i].kp===(bw.ly==='keep')));}
function bwSelDraw(c){
  const d=bw.drag,ids=d&&d.sel?d.ids:bwPicks();if(!ids.length)return;const k=bwK(),turning=d&&d.sel==='turn'&&d.moved,F=bwFrame(turning?d.box:bwBounds(bw.art,ids)),b=bwBox();
  if(!d){const x=b.x0+b.L/2,r=6*k;c.beginPath();c.moveTo(x-r,b.yc);c.lineTo(x+r,b.yc);c.moveTo(x,b.yc-r);c.lineTo(x,b.yc+r);c.lineWidth=3*k;c.strokeStyle='rgba(255,255,255,.8)';c.stroke();c.lineWidth=1.2*k;c.strokeStyle='#555';c.stroke();}  // the middle, which Spin copies turns about
  c.save();
  if(turning){const x=b.x0+(d.box[0]+d.box[2])/2*BW_S,y=b.yc+(d.box[1]+d.box[3])/2*BW_S;c.translate(x,y);c.rotate(d.t);c.translate(-x,-y);}
  const line=p=>{c.lineWidth=3*k;c.strokeStyle='rgba(255,255,255,.9)';c.stroke(p);c.lineWidth=1.3*k;c.strokeStyle='#1f5fd0';c.stroke(p);};
  const p=new Path2D();p.rect(F.x0,F.y0,F.x1-F.x0,F.y1-F.y0);const t=F.h[0];p.moveTo(t.x,t.from);p.lineTo(t.x,t.y);line(p);
  for(const h of F.h){const q=new Path2D();if(h.turn)q.arc(h.x,h.y,6*k,0,2*Math.PI);else{const r=(h.sx&&h.sy?4.5:3.5)*k;q.rect(h.x-r,h.y-r,2*r,2*r);}c.fillStyle='#fff';c.fill(q);c.lineWidth=1.6*k;c.strokeStyle='#1f5fd0';c.stroke(q);}
  c.restore();
  if(turning){const x=10*k,y=20*k,s=Math.round(d.t*180/Math.PI)+'\u00B0';c.font=`bold ${14*k}px system-ui,sans-serif`;c.lineWidth=4*k;c.strokeStyle='#fff';c.strokeText(s,x,y);c.fillStyle='#1f5fd0';c.fillText(s,x,y);}
}
function bwCursor(e){if(bw.tool!=='sel')return;const h=bwHandleAt(e);$('bwCv').style.cursor=h&&h.turn?'grab':h&&!h.inside?(h.sx&&h.sy?(h.sx===h.sy?'nwse-resize':'nesw-resize'):h.sx?'ew-resize':'ns-resize'):h||bwPartAt(e)>=0?'move':'default';}
$('bwDup').onclick=bwDuplicate;$('bwFront').onclick=()=>bwOrder(true);$('bwBack').onclick=()=>bwOrder(false);$('bwDel').onclick=bwDelete;$('bwAll').onclick=bwAll;
$('bwMore').onclick=()=>{bw.more=!bw.more;pressed($('bwMore'),bw.more);};
$('bwInk').addEventListener('input',()=>{const c=$('bwInk').value.toLowerCase();bwLive((art,ids,s)=>art.map((q,i)=>s.has(i)&&q.c!==c?{...q,c}:q));});
$('bwInk').addEventListener('change',bwSettle);
for(const el of [$('bwSize'),$('bwSizeN')]){el.addEventListener('input',()=>{const w=val('bwSize')/100;bwLive((art,ids,s)=>art.map((q,i)=>s.has(i)&&q.k==='line'?{...q,w}:q));});el.addEventListener('change',bwSettle);}
$('brushWin').addEventListener('keydown',e=>{
  const t=e.target,typing=t.matches&&t.matches('input[type=text],input[type=number]'),field=t.matches&&t.matches('input'),ctrl=e.ctrlKey||e.metaKey,key=e.key.toLowerCase(),done=()=>{e.preventDefault();e.stopPropagation();};
  if(typing)return;
  if(ctrl&&key==='z'&&!e.shiftKey){done();$('bwUndo').click();return;}
  if(bw.tool!=='sel'||bw.drag)return;
  if(ctrl&&key==='a'){done();bwAll();return;}
  if(!bwPicks().length)return;
  if(ctrl&&key==='d'){done();bwDuplicate();}
  else if(ctrl)return;
  else if(key==='delete'||key==='backspace'){done();bwDelete();}
  else if(key==='escape'){done();bwPickSet([]);}
  else if(key===']'){done();bwOrder(true);}
  else if(key==='['){done();bwOrder(false);}
  else if(key.startsWith('arrow')&&!field){done();const n=e.shiftKey?0.1:0.01,x=key==='arrowleft'?-n:key==='arrowright'?n:0,y=key==='arrowup'?-n:key==='arrowdown'?n:0;bwLive((art,ids)=>bwChange(art,ids,(u,v)=>[u+x,v+y]),600);}
});

// ----- bend dots: where a pattern brush turns or joins -----
// Repeat and Stamp: the middle of each copy, the point it turns about. Bend: where each copy begins (white) and ends (black), and the
// line down its middle; nothing hinges inside a bent piece. dotSpots gives them for a stroke along pts (in pixels), w its width there.
let dotsOn=false;try{dotsOn=localStorage.getItem('monotile-bends')==='1';}catch(e){}
function dotSpots(pts,w,g,live){
  const pb=g.pb,R=pb.len*w*(g.pl||1),step=R*(1+(g.gp??pb.gap)),a=[],b=[];let total=0;for(let i=1;i<pts.length;i++)total+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  if(!(step>0)||total/step>3000)return {a,b,step};
  if(pb.mode!=='bend'){along(pts,0.5*R,()=>step,(x,y)=>a.push([x,y]));if(!a.length&&(!live||pb.one))a.push(pts[0].slice());return {a,b,step};}
  along(pts,0,()=>step,(x,y)=>a.push([x,y]));if(a.length>1&&Math.abs((a.length-1)*step-total)<1e-6*total)a.pop();
  along(pts,R,()=>step,(x,y)=>{if(b.length<a.length)b.push([x,y]);});
  if(!live&&b.length<a.length&&pts.length>1){const n=pts.length-1,x=pts[n][0]-pts[n-1][0],y=pts[n][1]-pts[n-1][1],m=Math.hypot(x,y)||1;
    for(let k=b.length;k<a.length;k++){const s=k*step+R-total;b.push([pts[n][0]+x/m*s,pts[n][1]+y/m*s]);}}
  return {a,b,step};
}
function dotPut(c,q,white,k=1){c.beginPath();c.arc(q[0],q[1],4.5*k,0,2*Math.PI);c.fillStyle=white?'#000':'#fff';c.fill();c.beginPath();c.arc(q[0],q[1],3*k,0,2*Math.PI);c.fillStyle=white?'#fff':'#000';c.fill();}
function dotDraw(c,pts,w,g,live,k=1){
  const d=dotSpots(pts,w,g,live);c.save();c.setLineDash([]);
  if(g.pb.mode==='bend'&&pts.length>1){const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));c.lineWidth=3*k;c.strokeStyle='rgba(0,0,0,.5)';c.stroke(p);c.setLineDash([5*k,4*k]);c.lineWidth=1.5*k;c.strokeStyle='#fff';c.stroke(p);c.setLineDash([]);}
  const n=d.step>0?Math.max(1,Math.ceil(9*k/d.step)):1;  // copies packed closer than the dots are wide: every second, third... one shows
  d.b.forEach((q,i)=>{if(i%n===0)dotPut(c,q,false,k);});d.a.forEach((q,i)=>{if(i%n===0)dotPut(c,q,true,k);});
  c.restore();return d;
}
// on the drawing, with a pattern brush in hand: the stroke being drawn, else the last one
function dotsPaint(c,M){
  dotsPaint.last=null;if(!dotsOn||tool!=='paint'||paintTool!=='pattern'||!S.art.length)return;
  let g=null;for(let i=S.art.length-1;i>=0;i--)if(S.art[i].g.mg==='pat'&&!S.art[i].g.hd){g=S.art[i].g;break;}if(!g)return;
  const pts=[];for(let i=0;i<g.p.length;i+=2)pts.push(P(M,g.p[i],g.p[i+1]));
  dotsPaint.M=M;dotsPaint.last=dotDraw(c,pts,g.w*M.s,g,!!g.live);
}
function dotsSet(on){dotsOn=!!on;try{localStorage.setItem('monotile-bends',dotsOn?'1':'0');}catch(e){}$('bwDots').checked=$('mDots').checked=dotsOn;if($('brushWin').open)bwDraw();redraw();}
for(const id of ['bwDots','mDots']){$(id).checked=dotsOn;$(id).onchange=()=>dotsSet($(id).checked);}

// ----- the drawing is kept: closing the window (Esc too) loses nothing -----
// One unfinished new brush, also after a reload (monotile-brushdraft), and for this visit one unfinished change per brush.
var bwDrafts=new WeakMap(),bwDraftNew=null,bwDraftWait=0;
function bwDraft(){return {art:bw.art,ly:bw.ly,mode:bw.mode,bc:bw.bc,len:bw.len,L:val('bwLen'),gap:val('bwGap'),name:$('bwName').value,hist:bw.hist};}
function bwKeep(){
  if(!$('brushWin').open||bw.drag)return;
  if(bw.edit){if(bw.art===bw.art0&&bw.mode===bw.mode0&&val('bwGap')===bw.gap0&&val('bwLen')===bw.L0)bwDrafts.delete(bw.edit);else bwDrafts.set(bw.edit,bwDraft());return;}
  bwDraftNew=bw.art.length?bwDraft():null;clearTimeout(bwDraftWait);bwDraftWait=setTimeout(bwDraftWrite,400);
}
function bwDraftWrite(){clearTimeout(bwDraftWait);bwDraftWait=0;const d=bwDraftNew;
  try{if(!d){localStorage.removeItem('monotile-brushdraft');return;}
    const f=d.art.some(q=>!q.kp);localStorage.setItem('monotile-brushdraft',JSON.stringify({v:1,name:d.name,ly:d.ly,b:{len:d.len??d.L/10,gap:d.gap/100,mode:d.mode==='bend'?'bend':'stamp',...(d.mode==='one'?{one:true}:{}),f,...(d.bc?{bc:d.bc}:{}),art:d.art.map(q=>bwOut(q,f))}}));}catch(e){}}
function bwBack(d){if(!d)return false;Object.assign(bw,{art:d.art,ly:d.ly,mode:d.mode,bc:d.bc,len:d.len,hist:d.hist.slice()});setSlider('bwLen',d.L);setSlider('bwGap',d.gap);$('bwName').value=d.name;
  $('bwInk').value=d.art.length?d.art[d.art.length-1].c:$('bwInk').value;$('bwNote').textContent=bw.edit?'Your unfinished changes to this brush are still here. Undo takes them back.':'The brush you were drawing is still here. Clear starts a new one.';$('bwNote').hidden=false;return true;}
function bwDone(){if(bw.edit)bwDrafts.delete(bw.edit);else{bwDraftNew=null;bwDraftWrite();}}
addEventListener('pagehide',()=>{if(bwDraftWait)bwDraftWrite();});
try{const o=JSON.parse(localStorage.getItem('monotile-brushdraft')||'null');if(o&&o.b){const b=readBrush(o.b);
  bwDraftNew={art:b.art.map(q=>({...q,kp:!b.f||!!q.kp})),ly:o.ly==='keep'?'keep':'follow',mode:b.one?'one':b.mode,bc:b.bc||null,len:b.len,L:Math.round(b.len*10),gap:Math.round(b.gap*100),name:String(o.name||'My brush').slice(0,30),hist:[]};}}catch(e){}
