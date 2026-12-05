// ---------- matching edges, turning points and mirrors (shown when pointing at an edge) ----------
// Each tile outline is split into sides at its junctions (where three or more tiles meet), so each side borders
// exactly one neighbouring copy, (s2, t2) as seen from the central tile. That neighbour's map run backwards,
// inv(t2), carries the side onto the side it must match. Turning points are the fixed points of the group's
// turns, mirror lines the fixed lines of its mirrors. Worked out once per shape, looked up as the pointer moves.
let sidesFor=null,sideList=[];
function tileSides(){
  const sh=shapes();if(sidesFor===sh)return sideList;
  sidesFor=sh;sideList=[];
  sh.forEach((loops,s)=>loops.forEach(loop=>{
    const n=loop.raw.length,js=loop.js.length?loop.js:[0];
    js.forEach((j,x)=>{
      const end=js[(x+1)%js.length],len=mod(end-j,n)||n,mid=(j+(len>>1))%n,a=loop.raw[mid],b=loop.raw[(mid+1)%n];
      // the copies on either side of the middle step of this side: one is the central tile, the other its neighbour
      const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],nx=-(b[1]-a[1])*0.2,ny=(b[0]-a[0])*0.2;
      const o1=ownerAt(m[0]+nx,m[1]+ny),o2=ownerAt(m[0]-nx,m[1]-ny),me={s,t:I};
      const other=is(o1,me)?o2:is(o2,me)?o1:null;if(!other||is(other,me))return;
      const idx=[];for(let i=0;i<=len;i++)idx.push((j+i)%n);
      sideList.push({s,loop,idx,nb:other});
    });
  }));
  return sideList;
}
// the side under the pointer (within a few pixels of the outline), as {side, t: the copy it is on}
function sideAt(M,at){
  if(!at)return null;
  const g=toGrid(...at),o=ownerAt(g[0],g[1]),near=Math.max(8,M.s*0.8);let best=null,bestD=near*near;
  for(const side of tileSides()){
    if(side.s!==o.s)continue;const pts=side.loop.edge||side.loop.pts;
    for(const i of side.idx){const q=P(M,...ap(o.t,...pts[i])),dx=q[0]-at[0],dy=q[1]-at[1],d=dx*dx+dy*dy;if(d<bestD){bestD=d;best={side,t:o.t};}}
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
  const {side,t}=hit,pts=side.loop.edge||side.loop.pts,line=g=>side.idx.map(i=>P(M,...ap(g,...pts[i])));
  if(!marks||marks.sh!==shapes()||marks.s!==side.s){marks=symmetryMarks(side.s);marks.sh=shapes();marks.s=side.s;}
  const own=line(t),lines=[own];
  if(side.nb.s===side.s){
    const other=line(comp(t,inv(side.nb.t))),mid=a=>a[a.length>>1];
    if(Math.hypot(mid(other)[0]-mid(own)[0],mid(other)[1]-mid(own)[1])>1)lines.push(other);
  }
  const stroke=(l,w,col)=>{c.beginPath();l.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.lineWidth=w;c.strokeStyle=col;c.stroke();};
  c.lineCap=c.lineJoin='round';
  for(const m of marks.mirrors){const a=P(M,...ap(t,...m[0])),b=P(M,...ap(t,...m[1]));c.setLineDash([7,6]);stroke([a,b],3.5,'rgba(0,0,0,.55)');stroke([a,b],1.6,'#fff');c.setLineDash([]);}
  for(const l of lines){
    stroke(l,7,'rgba(20,20,30,.55)');stroke(l,3.5,'#ffd23f');
    // an arrow part way along shows which end matches which
    const k=Math.max(1,Math.min(l.length-2,Math.round(l.length*0.6))),a=l[k-1],b=l[k+1]||l[k],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d,q=l[k];
    c.beginPath();c.moveTo(q[0]+ux*7,q[1]+uy*7);c.lineTo(q[0]-ux*5-uy*6,q[1]-uy*5+ux*6);c.lineTo(q[0]-ux*5+uy*6,q[1]-uy*5-ux*6);c.closePath();
    c.fillStyle='#15161c';c.fill();
  }
  c.font='bold 11px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
  for(const {p,k} of marks.turns){const q=P(M,...ap(t,...p));
    c.beginPath();c.arc(q[0],q[1],8,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=2;c.strokeStyle='#15161c';c.stroke();
    c.fillStyle='#15161c';c.fillText(k,q[0],q[1]+0.5);}
  return true;
}
