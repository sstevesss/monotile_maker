// ---------- shapes made of corners (I8 step 2a) ----------
// Triangle and Rounded rectangle are dragged corner to corner, like the Rectangle (Shift: a square box). Polygon and Star are
// dragged out from their middle: the drag points at a corner (Shift: in steps of 15 degrees). Corners places one corner per
// click and closes on the first corner, a second click on the last one (a double click), or Enter; Backspace or Undo takes
// the last corner back, Esc drops them all. Every one is stored as a recipe that already exists: an outline is a closed line,
// a filled shape a fill with one loop (as the freehand shape), so files, pushing, Select and SVG needed nothing new.
const DRAG_SHAPES=['tri','ngon','star','round'];
const STAR_IN=0.5,CORNER_SNAP=10;
// the shape's corners in screen pixels, from where the drag started (a) to where it is (b)
function cornerPoints(t,a,b,shift){
  let dx=b[0]-a[0],dy=b[1]-a[1];
  if(t==='ngon'||t==='star'){
    const R=Math.hypot(dx,dy);if(R<2)return [];
    let ang=Math.atan2(dy,dx);if(shift)ang=Math.round(ang/(Math.PI/12))*(Math.PI/12);
    const n=Math.round(val(t==='ngon'?'sides':'points')),out=[];
    if(t==='ngon')for(let i=0;i<n;i++){const q=ang+i*2*Math.PI/n;out.push([a[0]+R*Math.cos(q),a[1]+R*Math.sin(q)]);}
    else for(let i=0;i<2*n;i++){const q=ang+i*Math.PI/n,r=i%2?R*STAR_IN:R;out.push([a[0]+r*Math.cos(q),a[1]+r*Math.sin(q)]);}
    return out;
  }
  if(shift){const s=Math.max(Math.abs(dx),Math.abs(dy));dx=s*(dx<0?-1:1);dy=s*(dy<0?-1:1);}
  const x0=Math.min(a[0],a[0]+dx),x1=Math.max(a[0],a[0]+dx),y0=Math.min(a[1],a[1]+dy),y1=Math.max(a[1],a[1]+dy);
  if(x1-x0<2&&y1-y0<2)return [];
  if(t==='tri')return [[(x0+x1)/2,y0],[x1,y1],[x0,y1]];
  // the rounded rectangle: each corner an arc, its radius a share of half the shorter side
  const r=Math.min(x1-x0,y1-y0)/2*val('corner')/100;
  if(r<0.5)return [[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
  const k=Math.max(2,Math.min(16,Math.ceil(r/4))),out=[];
  for(const [cx,cy,from] of [[x1-r,y0+r,-Math.PI/2],[x1-r,y1-r,0],[x0+r,y1-r,Math.PI/2],[x0+r,y0+r,Math.PI]])
    for(let i=0;i<=k;i++){const q=from+i*Math.PI/2/k;out.push([cx+r*Math.cos(q),cy+r*Math.sin(q)]);}
  return out;
}
// the recipe of a closed shape through grid points pts (flat): a fill, or an outline of width w
function cornerRec(pts,c,w){
  if($('filled').checked)return withLook({k:'fill',c,loops:[pts]});
  return withLook({k:'line',c,w,p:pts.concat([pts[0],pts[1]])});
}
const cornerBox=(pts,m)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<pts.length;i+=2){
  if(pts[i]<x0)x0=pts[i];if(pts[i]>x1)x1=pts[i];if(pts[i+1]<y0)y0=pts[i+1];if(pts[i+1]>y1)y1=pts[i+1];}return [x0-m,y0-m,x1+m,y1+m];};
// a dragged shape, remade on every move (from shapeTo, 08b)
function cornerTo(g){
  const M=drag.M,pts=[];
  for(const q of cornerPoints(paintTool,P(M,...drag.from),P(M,...g),drag.shift))pts.push(...toGridM(M,q[0],q[1]));
  if(!pts.length){drag.art=null;S.art=drag.start.art;return;}
  const w=brushPx(M)/M.s;strokeOnce(cornerRec(pts,drag.ink,w),cornerBox(pts,gridReach(Bm(),w)));
}

// ----- Corners: a click for each corner -----
var corners=null;  // the corners placed so far: {pts (grid, flat), c (the ink)}
// Shift: the edge from the last corner runs at a multiple of 15 degrees on the screen
function cornerSnap(M,at){
  const p=corners.pts,n=p.length>>1,l=PT(M,p[2*n-2],p[2*n-1]),dx=at[0]-l[0],dy=at[1]-l[1],d=Math.hypot(dx,dy);
  const a=Math.round(Math.atan2(dy,dx)/(Math.PI/12))*(Math.PI/12);return [l[0]+d*Math.cos(a),l[1]+d*Math.sin(a)];
}
// a press with Corners (from paintDown, after the layer checks): adds a corner, or closes the shape
function cornersDown(g){
  const M=drag.M,shift=drag.shift,c=drag.ink;drag=null;
  // (the Spiral view: this corner is taken in the copy of the pointer's point that lies nearest the last corner, so a shape round the centre stays one piece)
  if(corners&&spiralOn())g=spNear(g,[corners.pts[corners.pts.length-2],corners.pts[corners.pts.length-1]]);
  let at=PT(M,...g);
  if(!corners){corners={pts:[g[0],g[1]],c};redraw();return;}
  const p=corners.pts,n=p.length>>1,first=PT(M,p[0],p[1]),last=PT(M,p[2*n-2],p[2*n-1]);
  if(n>=3&&Math.hypot(at[0]-first[0],at[1]-first[1])<=CORNER_SNAP){cornersClose();return;}
  if(Math.hypot(at[0]-last[0],at[1]-last[1])<=4){if(n>=3)cornersClose();return;}  // the second click of a double click
  if(shift){at=cornerSnap(M,at);g=toGridM(M,...at);}
  p.push(g[0],g[1]);redraw();
}
// the shape is finished: one Undo step
function cornersClose(){
  const c=corners;corners=null;if(!c)return false;
  if(c.pts.length<6){say('A shape needs at least three corners.');redraw();return true;}
  const M=screen(),rec=cornerRec(c.pts.map(r3),c.c,r3(brushPx(M)/M.s));
  if(rec.p)rec.p=rec.p.map(r3);
  const recs=recordsFor(rec);if(!recs.length){redraw();return true;}
  const before=copy(S);S.art=S.art.concat(recs);remember(before);say('');refresh();return true;
}
// Backspace and Undo take the last corner back while placing them (true: there were corners)
function cornersBack(){
  if(!corners)return false;
  corners.pts.length-=2;if(!corners.pts.length)corners=null;redraw();return true;
}
function cornersKey(e){
  if(!corners)return false;
  if(e.key==='Escape'){corners=null;say('The corners were dropped.');redraw();return true;}
  if(e.key==='Enter'){cornersClose();return true;}
  if(e.key==='Backspace'){cornersBack();return true;}
  return false;
}
// the shape so far, with an edge to the pointer (from paintCursor, so never in exports)
function cornersDraw(c,M){
  if(!corners)return;
  if(tool!=='paint'||paintTool!=='poly'){corners=null;return;}
  const p=corners.pts,n=p.length>>1,pts=[],spv=spiralOn(),lat=[];for(let i=0;i<n;i++){pts.push(PT(M,p[2*i],p[2*i+1]));lat.push([p[2*i],p[2*i+1]]);}
  let at=hover&&!drag?hover:null;
  const shut=at&&n>=3&&Math.hypot(at[0]-pts[0][0],at[1]-pts[0][1])<=CORNER_SNAP;
  if(at&&!shut&&corners.shift)at=cornerSnap(M,at);
  const all=at&&!shut?pts.concat([at]):pts,path=new Path2D();
  if(spv){const L=lat.slice();if(at&&!shut)L.push(spNear(toGrid(...at),lat[lat.length-1]));spPoly(L).forEach((q,i,l)=>i&&!l[i-1].cut?path.lineTo(q[0],q[1]):path.moveTo(q[0],q[1]));}   // the edges bend with the pattern
  else all.forEach((q,i)=>i?path.lineTo(q[0],q[1]):path.moveTo(q[0],q[1]));
  c.save();c.lineCap=c.lineJoin='round';
  const col=inkLook(corners.c);
  if($('filled').checked){const f=new Path2D(path);f.closePath();c.globalAlpha=0.35;c.fillStyle=col;c.fill(f);c.globalAlpha=1;
    c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=3;c.stroke(path);c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke(path);}
  else{c.strokeStyle=col;c.lineWidth=brushPx(M);c.stroke(path);}
  for(let i=0;i<n;i++){const q=pts[i],r=i===0?(shut?7:5):3.5;c.beginPath();c.arc(q[0],q[1],r,0,2*Math.PI);
    c.fillStyle=i===0&&shut?'#2e86de':'#fff';c.fill();c.lineWidth=1.5;c.strokeStyle='#15161c';c.stroke();}
  c.restore();
}
