// ---------- matching edges, turning points and mirrors (shown when pointing at an edge) ----------
// Each tile outline is split into sides at its junctions (where three or more tiles meet), so each side borders
// exactly one neighbouring copy, (s2, t2) as seen from the central tile. That neighbour's map run backwards,
// inv(t2), carries the side onto the side it must match. Turning points are the fixed points of the group's
// turns, mirror lines the fixed lines of its mirrors. Worked out once per shape, looked up as the pointer moves.
let sidesFor=null,sideList=[];
function tileSides(){
  const sh=shapes();if(sidesFor===sh)return sideList;
  sidesFor=sh;sideList=[];
  // with a curve in use (11c) the sides are the curve's own, so the marks follow the line as it is drawn, not the cells
  const cur=!G.fixed&&sh[0]&&sh[0][0]&&sh[0][0].edge?curveNow():null;
  if(cur){
    const flats=curveFlats(cur);
    cur.lp.forEach((list,s)=>{for(const i of list){
      const [,b,g]=cur.sd[i],nb={s:cur.sd[b][0],t:inv(g)},pts=flats[i].pts;
      if(!is(nb,{s,t:I}))sideList.push({s,loop:{pts,raw:pts},idx:pts.map((_,k)=>k),nb});
    }});
    return sideList;
  }
  sh.forEach((loops,s)=>loops.forEach(loop=>{
    const n=loop.raw.length,js=loop.js.length?loop.js:[0];
    js.forEach((j,x)=>{
      const end=js[(x+1)%js.length],len=mod(end-j,n)||n,mid=(j+(len>>1))%n,a=loop.raw[mid],b=loop.raw[(mid+1)%n];
      // the copies on either side of the middle step of this side: one is the central tile, the other its neighbour
      const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],nx=-(b[1]-a[1])*0.2,ny=(b[0]-a[0])*0.2;
      const o1=ownerAt(m[0]+nx,m[1]+ny),o2=ownerAt(m[0]-nx,m[1]-ny),me={s,t:I};
      const other=is(o1,me)?o2:is(o2,me)?o1:null;if(!other||is(other,me)||other.s===AIR)return;   // (a strip's free top and bottom have no partner edge, 02e)
      const idx=[];for(let i=0;i<=len;i++)idx.push((j+i)%n);
      sideList.push({s,loop,idx,nb:other});
    });
  }));
  return sideList;
}
// the side under the pointer (within a few pixels of the outline), as {side, t: the copy it is on}
function sideAt(M,at){
  if(!at)return null;
  // One tile view: only the shown tile (copy I of each species) answers; the hidden copies around it do not
  const g=toGrid(...at),o=single?{s:-1,t:I}:ownerAt(g[0],g[1]),near=Math.max(8,M.s*0.8);let best=null,bestD=near*near;
  if(G.strip&&!single&&!stripShown(o))return null;   // (a strip: only the row that is shown answers, never a hidden row or the air)
  for(const side of tileSides()){
    if(!single&&side.s!==o.s)continue;const pts=side.loop.edge||side.loop.pts;
    for(const i of side.idx){const q=PT(M,...ap(o.t,...pts[i])),dx=q[0]-at[0],dy=q[1]-at[1],d=dx*dx+dy*dy;if(d<bestD){bestD=d;best={side,t:o.t};}}
  }
  return best;
}
// how many turns make a full circle for the turning part of map g (2, 3, 4 or 6); 1 if it does not turn
function turnOrder(g){let r=[g[0],g[1],g[2],g[3],0,0];for(let k=1;k<=6;k++){if(r[0]===1&&r[1]===0&&r[2]===0&&r[3]===1)return k;r=comp(r,[g[0],g[1],g[2],g[3],0,0]);}return 1;}
// turning points and mirror lines that touch tile s (in the central tile's own coordinates)
function symmetryMarks(s){
  const raw=shapes()[s].flatMap(l=>l.raw),xs=raw.map(p=>p[0]),ys=raw.map(p=>p[1]);
  const box=[Math.min(...xs)-0.5,Math.max(...xs)+0.5,Math.min(...ys)-0.5,Math.max(...ys)+0.5];
  const onEdge=p=>raw.some(q=>Math.abs(q[0]-p[0])<0.51&&Math.abs(q[1]-p[1])<0.51);
  const turns=[],mirrors=[],seen=new Set();
  for(const op of G.ops){
    const det=op[0]*op[3]-op[1]*op[2];if(same(op,I))continue;
    for(let m=-3;m<=3;m++)for(let n=-3;n<=3;n++){
      const v=[op[4]+m*G.W,op[5]+n*G.H],a=1-op[0],b=-op[1],c=-op[2],d=1-op[3],D=a*d-b*c; // (I-R)x = v, R as x'=op0 x+op2 y
      if(det>0&&Math.abs(D)>1e-9){
        const p=[(d*v[0]-c*v[1])/D,(-b*v[0]+a*v[1])/D],k=Math.round(p[0]*1000)+','+Math.round(p[1]*1000);
        if(p[0]>=box[0]&&p[0]<=box[1]&&p[1]>=box[2]&&p[1]<=box[3]&&!seen.has(k)&&onEdge(p)){seen.add(k);turns.push({p,k:turnOrder(op)});}
      }else if(det<0){
        // a mirror (not a glide): v has no part along the mirror's own direction e1 (R e1 = e1)
        const e1=Math.hypot(op[2],1-op[0])>1e-9?[op[2],1-op[0]]:[1-op[3],op[1]],e2=Math.hypot(op[2],-1-op[0])>1e-9?[op[2],-1-op[0]]:[-1-op[3],op[1]];
        const E=e1[0]*e2[1]-e2[0]*e1[1],al=(v[0]*e2[1]-e2[0]*v[1])/E,be=(e1[0]*v[1]-v[0]*e1[1])/E;
        if(Math.abs(al)>1e-9)continue;
        const o=[be*e2[0]/2,be*e2[1]/2],key='m'+Math.round(o[0]*1000)+','+Math.round(o[1]*1000)+','+e1;
        // keep the part of the line inside the box around the tile
        let lo=-1e9,hi=1e9;
        for(const [i,a0,a1] of [[0,box[0],box[1]],[1,box[2],box[3]]]){
          if(Math.abs(e1[i])<1e-12){if(o[i]<a0||o[i]>a1){lo=1;hi=0;}continue;}
          const t0=(a0-o[i])/e1[i],t1=(a1-o[i])/e1[i];lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1));}
        if(G.strip){  // (02e) a strip has air above and below: the line is drawn only as far as the tile reaches along it
          const l2=e1[0]*e1[0]+e1[1]*e1[1],on=raw.filter(q=>Math.abs((q[0]-o[0])*e1[1]-(q[1]-o[1])*e1[0])<0.51*Math.sqrt(l2)).map(q=>((q[0]-o[0])*e1[0]+(q[1]-o[1])*e1[1])/l2);
          if(on.length){lo=Math.max(lo,Math.min(...on));hi=Math.min(hi,Math.max(...on));}else hi=lo;
        }
        if(hi>lo&&!seen.has(key)){seen.add(key);mirrors.push([[o[0]+lo*e1[0],o[1]+lo*e1[1]],[o[0]+hi*e1[0],o[1]+hi*e1[1]]]);}
      }
    }
  }
  return {turns,mirrors};
}
let marks=null;
// Draw the side under the pointer and the side it must match (on the same copy), with arrows showing which
// way round they match, the tile's turning points (numbered) and its mirror lines (dashed).
function drawMatches(c,M,at){
  const hit=sideAt(M,at);if(!hit)return false;
  const {side,t}=hit,pts=side.loop.edge||side.loop.pts,line=g=>side.idx.map(i=>PT(M,...ap(g,...pts[i])));
  if(!marks||marks.sh!==shapes()||marks.s!==side.s){marks=symmetryMarks(side.s);marks.sh=shapes();marks.s=side.s;}
  const own=line(t),lines=[own];
  if(side.nb.s===side.s){
    const other=line(comp(t,inv(side.nb.t))),mid=a=>a[a.length>>1];
    if(Math.hypot(mid(other)[0]-mid(own)[0],mid(other)[1]-mid(own)[1])>1)lines.push(other);
  }
  const stroke=(l,w,col)=>{c.beginPath();l.forEach((q,i)=>i&&!l[i-1].far&&!(spiralOn()&&spiral.kind==='solid'&&Math.hypot(q[0]-l[i-1][0],q[1]-l[i-1][1])>60)?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=col;c.stroke();};
  c.lineCap=c.lineJoin='round';
  for(const m of marks.mirrors){const a=PT(M,...ap(t,...m[0])),b=PT(M,...ap(t,...m[1])),ab=spiralOn()?spLine(ap(t,...m[0]),ap(t,...m[1])):[a,b];c.setLineDash([7,6]);stroke(ab,3.5,'rgba(0,0,0,.55)');stroke(ab,1.6,'#fff');c.setLineDash([]);}
  for(const l of lines){
    stroke(l,7,'rgba(20,20,30,.55)');stroke(l,3.5,'#ffd23f');
    // an arrow part way along shows which end matches which
    const k=Math.max(1,Math.min(l.length-2,Math.round(l.length*0.6))),a=l[k-1],b=l[k+1]||l[k],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d,q=l[k];
    c.beginPath();c.moveTo(q[0]+ux*7,q[1]+uy*7);c.lineTo(q[0]-ux*5-uy*6,q[1]-uy*5+ux*6);c.lineTo(q[0]-ux*5+uy*6,q[1]-uy*5-ux*6);c.closePath();
    c.fillStyle='#15161c';c.fill();
  }
  c.font='bold 11px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
  for(const {p,k} of marks.turns){const q=PT(M,...ap(t,...p));
    c.beginPath();c.arc(q[0],q[1],8,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=2;c.strokeStyle='#15161c';c.stroke();
    c.fillStyle='#15161c';c.fillText(k,q[0],q[1]+0.5);}
  return true;
}

// ---------- mirror marks ----------
// A small M in the middle of each mirror edge, so it is clear why that edge stays straight. A side is a mirror edge
// when its neighbour is the tile's own mirror image and that mirror keeps both ends of the side in place (a glide
// keeps nothing in place, so glide edges get no M). Sides on one mirror line that join up count as one edge.
// Each edge is kept as its two ends in the tile's own coordinates, taken from the outline as drawn (smoothed or
// curved), worked out once per shape. Drawn by draw() only, so exports never have them.
let mirrorFor=null,mirrorList=[];
function mirrorRuns(){
  const sh=shapes();if(mirrorFor===sh)return mirrorList;
  mirrorFor=sh;mirrorList=sh.map(()=>[]);
  const fixed=(g,p)=>{const q=ap(g,p[0],p[1]);return Math.abs(q[0]-p[0])<1e-6&&Math.abs(q[1]-p[1])<1e-6;},lines=new Map();
  for(const side of tileSides()){
    const t=side.nb.t;if(side.nb.s!==side.s||t[0]*t[3]-t[1]*t[2]>0)continue;
    const raw=side.loop.raw,a=raw[side.idx[0]],b=raw[side.idx[side.idx.length-1]];
    if(!fixed(t,a)||!fixed(t,b))continue;
    const key=side.s+'|'+t.join(',');if(!lines.has(key))lines.set(key,{s:side.s,segs:[]});lines.get(key).segs.push([a,b]);
  }
  for(const {s,segs} of lines.values()){
    // along the line: o + u*d
    const o=segs[0][0],d0=[segs[0][1][0]-o[0],segs[0][1][1]-o[1]],l=Math.hypot(...d0);if(!l)continue;
    const d=[d0[0]/l,d0[1]/l],u=p=>(p[0]-o[0])*d[0]+(p[1]-o[1])*d[1],off=p=>Math.abs((p[0]-o[0])*d[1]-(p[1]-o[1])*d[0]);
    const iv=segs.map(([a,b])=>[Math.min(u(a),u(b)),Math.max(u(a),u(b))]).sort((x,y)=>x[0]-y[0]),runs=[];
    for(const r of iv){const last=runs[runs.length-1];if(last&&r[0]<=last[1]+1e-6)last[1]=Math.max(last[1],r[1]);else runs.push(r.slice());}
    // the drawn outline may end a little before or after the cells' corner (smoothing, curves): use its own ends
    const drawn=sh[s].flatMap(lp=>lp.pts).filter(p=>off(p)<0.05).map(u);
    for(const [lo,hi] of runs){
      const len=hi-lo,near=drawn.filter(v=>v>=lo-len/2&&v<=hi+len/2);
      const a=near.length>1?Math.min(...near):lo,b=near.length>1?Math.max(...near):hi;
      mirrorList[s].push([[o[0]+a*d[0],o[1]+a*d[1]],[o[0]+b*d[0],o[1]+b*d[1]]]);
    }
  }
  return mirrorList;
}
// one mark: a white dot with a thin black edge and a black M, the letter's own outline centred in the dot
function mirrorMark(c,x,y){
  c.beginPath();c.arc(x,y,6,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=1.2;c.strokeStyle='#15161c';c.stroke();
  c.font='700 7.5px system-ui,sans-serif';c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='#15161c';
  const m=c.measureText('M');c.fillText('M',x+(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
}
// Which copies get marks: in One tile view the tile itself; with a Sculpt tool the copy under the pointer (in Curves
// the copy whose points are shown). During a Push, Grow or Carve stroke they stay on the copy the stroke started on
// (drag.brush), and the edges are worked out again at most every 150 ms, since the shape changes every frame and
// finding them costs a few ms. None when zoomed right out (tile under about 60 pixels) and none on an edge
// shorter than about three marks.
function drawMirrorMarks(c,M){
  if(!$('mirrorMarks').checked)return;
  let copies;
  if(single)copies=shapes().map((_,s)=>({s,t:I}));
  else if(tool==='curve'&&cFocus)copies=[cFocus];
  else if(drag&&drag.brush)copies=[drag.brush];
  else if(hover&&SCULPT[tool]){const g=toGrid(...hover),o=ownerAt(g[0],g[1]);if(G.strip&&!stripShown(o))return;copies=[o];}
  else return;
  if(Math.sqrt(G.K/S.count*GRID.cellArea*Math.abs(M.a*M.d-M.b*M.c))<60)return;
  let runs;
  if(drag){const now=performance.now();if(!drag.marks||now-drag.marksAt>150){drag.marks=mirrorRuns();drag.marksAt=now;}runs=drag.marks;}
  else runs=mirrorRuns();
  for(const {s,t} of copies)for(const [a,b] of runs[s]||[]){
    const p=PT(M,...ap(t,...a)),q=PT(M,...ap(t,...b));
    if(Math.hypot(q[0]-p[0],q[1]-p[1])>=36)mirrorMark(c,(p[0]+q[0])/2,(p[1]+q[1])/2);
  }
}
// Kaleidoscopes: the mirrors inside the tile, dashed, with an M in the middle of each (the M follows the mirror marks
// switch). Shown on the copy under the pointer, or the tile in One tile view, with any tool, painting included, so you
// can see where what you paint will be mirrored. Drawn by draw() only, never by exports.
function drawInnerMirrors(c,M){
  if(!G.inner||S.count!==1)return;
  let t=I;if(!single){if(!hover)return;const g=toGrid(...hover);t=ownerAt(g[0],g[1]).t;}
  innerMaps();
  const marks=$('mirrorMarks').checked&&Math.sqrt(G.K*GRID.cellArea*Math.abs(M.a*M.d-M.b*M.c))>=60;
  for(const [a,b] of innerSegs){
    const p=PT(M,...ap(t,...a)),q=PT(M,...ap(t,...b)),pp=spiralOn()?spLine(ap(t,...a),ap(t,...b)):[p,q];
    c.save();c.setLineDash([7,6]);c.lineCap='round';
    c.beginPath();pp.forEach((x,i)=>i?c.lineTo(x[0],x[1]):c.moveTo(x[0],x[1]));c.lineWidth=3.2;c.strokeStyle='rgba(0,0,0,.45)';c.stroke();
    c.beginPath();pp.forEach((x,i)=>i?c.lineTo(x[0],x[1]):c.moveTo(x[0],x[1]));c.lineWidth=1.4;c.strokeStyle='#fff';c.stroke();c.restore();
    if(marks&&Math.hypot(q[0]-p[0],q[1]-p[1])>=36)mirrorMark(c,(p[0]+q[0])/2,(p[1]+q[1])/2);
  }
}
