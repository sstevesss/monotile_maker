// ---------- paint layers ----------
// One pixel layer per species, in the tile's own coordinates, covering -1.5N .. 2.5N.
// A layer holds palette numbers (0 = unpainted) and is never edited once it is in the history.
const L=768, pal=[''];
let stampCount=0;
const layerScale=()=>L/(4*S.N);
function colourIndex(hex){
  hex=hex.toLowerCase();let i=pal.indexOf(hex);if(i>0)return i;
  if(pal.length<256)return pal.push(hex)-1;
  const rgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),want=rgb(hex);let best=1e9;
  for(let k=1;k<pal.length;k++){const d=Math.hypot(...rgb(pal[k]).map((v,j)=>v-want[j]));if(d<best){best=d;i=k;}}
  return i;
}
// Each ready-to-draw picture takes a few megabytes, so only the most recently used are kept.
const layerCache=new Map(),CACHED_LAYERS=6;
function layerCanvas(a){
  let e=layerCache.get(a);
  if(e){layerCache.delete(a);layerCache.set(a,e);if(e.stamp===a.stamp)return e.canvas;}
  else{
    if(layerCache.size>=CACHED_LAYERS){const [old,entry]=layerCache.entries().next().value;layerCache.delete(old);e={canvas:entry.canvas};}
    else{e={canvas:document.createElement('canvas')};e.canvas.width=e.canvas.height=L;}
    layerCache.set(a,e);
  }
  const x=e.canvas.getContext('2d'),img=x.createImageData(L,L),out=new Uint32Array(img.data.buffer);
  const lut=pal.map(h=>h?(0xff000000|parseInt(h.slice(5,7),16)<<16|parseInt(h.slice(3,5),16)<<8|parseInt(h.slice(1,3),16))>>>0:0);
  for(let i=0;i<L*L;i++)if(a[i])out[i]=lut[a[i]];
  x.putImageData(img,0,0);e.stamp=a.stamp;return e.canvas;
}
function paintDeco(c,s){
  const a=S.paint[s];if(!a)return;
  c.imageSmoothingEnabled=false;c.drawImage(layerCanvas(a),-1.5*S.N,-1.5*S.N,4*S.N,4*S.N);
}
// a layer this stroke is allowed to change (copied the first time)
function writable(s,owned){
  if(!owned.has(s)){S.paint=S.paint.slice();S.paint[s]=S.paint[s]?S.paint[s].slice():new Uint8Array(L*L);owned.add(s);}
  const a=S.paint[s];a.stamp=++stampCount;return a;
}
const scratch=document.createElement('canvas');scratch.width=scratch.height=L;
const sctx=scratch.getContext('2d',{willReadFrequently:true});
let masks={for:null};
// which layer pixels lie inside the tile of species s, as it is drawn
function maskOf(s){
  const sh=shapes();if(masks.for!==sh)masks={for:sh};
  if(masks[s])return masks[s];
  const k=layerScale();sctx.setTransform(1,0,0,1,0,0);sctx.clearRect(0,0,L,L);
  sctx.setTransform(k,0,0,k,1.5*S.N*k,1.5*S.N*k);sctx.fillStyle='#000';sctx.fill(pathOf(sh[s].map(l=>l.pts)));
  const d=sctx.getImageData(0,0,L,L).data,m=new Uint8Array(L*L);
  for(let i=0;i<L*L;i++)m[i]=d[4*i+3]>20?1:0;
  return masks[s]=m;
}
// Draw a shape given in screen coordinates into every tile it touches.
function stampShape(M,box,render,ci,owned){
  const det=M.a*M.d-M.b*M.c,Mi=[M.d/det,-M.b/det,-M.c/det,M.a/det,(M.c*M.f-M.d*M.e)/det,(M.b*M.e-M.a*M.f)/det];
  const corners=[[box[0],box[1]],[box[2],box[1]],[box[2],box[3]],[box[0],box[3]]];
  const grid=corners.map(p=>ap(Mi,...p)),lo=i=>Math.floor(Math.min(...grid.map(p=>p[i])))-2,hi=i=>Math.ceil(Math.max(...grid.map(p=>p[i])))+2;
  const x0=lo(0),x1=Math.min(hi(0),x0+4*S.N),y0=lo(1),y1=Math.min(hi(1),y0+4*S.N),tiles=new Map();
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const o=owner(x,y);tiles.set(o.s+':'+o.t,o);}
  const k=layerScale(),A=[k,0,0,k,1.5*S.N*k,1.5*S.N*k];
  for(const {s,t} of tiles.values()){
    const T=comp(A,comp(inv(t),Mi)),q=corners.map(p=>ap(T,...p));
    const bx=Math.max(0,Math.floor(Math.min(...q.map(p=>p[0])))),by=Math.max(0,Math.floor(Math.min(...q.map(p=>p[1]))));
    const bw=Math.min(L,Math.ceil(Math.max(...q.map(p=>p[0]))))-bx,bh=Math.min(L,Math.ceil(Math.max(...q.map(p=>p[1]))))-by;
    if(bw<=0||bh<=0)continue;
    const mask=maskOf(s);
    sctx.setTransform(1,0,0,1,0,0);sctx.clearRect(bx,by,bw,bh);sctx.setTransform(...T);
    sctx.fillStyle=sctx.strokeStyle='#000';render(sctx);
    const d=sctx.getImageData(bx,by,bw,bh).data;let a=null;
    for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){
      const i=(y+by)*L+x+bx;
      if(d[4*(y*bw+x)+3]>100&&mask[i]&&(S.paint[s]?S.paint[s][i]:0)!==ci){a=a||writable(s,owned);a[i]=ci;}
    }
  }
}
// layer pixel under a grid position
function probe(g){
  const o=owner(Math.floor(g[0]),Math.floor(g[1])),p=ap(inv(o.t),g[0],g[1]),k=layerScale();
  const X=Math.floor((p[0]+1.5*S.N)*k),Y=Math.floor((p[1]+1.5*S.N)*k);
  return {s:o.s,t:o.t,i:X>=0&&Y>=0&&X<L&&Y<L?Y*L+X:-1};
}
function floodFill(g,ci,owned){
  const {s,t,i}=probe(g);if(i<0)return;
  const mask=maskOf(s),old=S.paint[s]?S.paint[s][i]:0;if(old===ci||!mask[i])return;
  const a=writable(s,owned),stack=[i];a[i]=ci;
  while(stack.length){
    const j=stack.pop(),x=j%L;
    for(const n of [x?j-1:-1,x<L-1?j+1:-1,j-L,j+L])if(n>=0&&n<L*L&&mask[n]&&a[n]===old){a[n]=ci;stack.push(n);}
  }
}
const brushPx=M=>Math.max(1,val('pen')*M.s);
function paintShape(from,to,owned){
  const M=drag.M,w=brushPx(M),ci=paintTool==='erase'?0:$('rainbow').checked?drag.ci:colourIndex(ink),a=P(M,...from),b=P(M,...to),filled=$('filled').checked;
  const box=[Math.min(a[0],b[0])-w,Math.min(a[1],b[1])-w,Math.max(a[0],b[0])+w,Math.max(a[1],b[1])+w];
  if(paintTool==='spray'){
    const R=w*2,dots=Array.from({length:14},()=>{const r=R*Math.sqrt(Math.random()),q=Math.random()*7;return [b[0]+r*Math.cos(q),b[1]+r*Math.sin(q)];});
    const d=Math.max(1.5,M.s*0.35);
    stampShape(M,[b[0]-R-d,b[1]-R-d,b[0]+R+d,b[1]+R+d],c=>{for(const p of dots){c.beginPath();c.arc(p[0],p[1],d,0,7);c.fill();}},ci,owned);
    return;
  }
  stampShape(M,box,c=>{
    c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();
    if(paintTool==='rect')c.rect(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));
    else if(paintTool==='ellipse')c.ellipse((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(b[0]-a[0])/2,Math.abs(b[1]-a[1])/2,0,0,7);
    else{c.moveTo(...a);c.lineTo(b[0]+0.01,b[1]);}
    if(filled&&(paintTool==='rect'||paintTool==='ellipse'))c.fill();
    c.stroke();
  },ci,owned);
}
const SHAPE_TOOLS=['line','rect','ellipse'];
let hue=0;
const nextRainbow=()=>{hue=(hue+10)%360;return colourIndex(hslHex(hue,0.9,0.55));};
function stampAt(g,owned){
  const M=drag.M,[x,y]=P(M,...g),r=Math.max(8,val('pen')*M.s*3.5),kind=$('stampKind').value;
  const ci=$('rainbow').checked?nextRainbow():colourIndex(ink),box=[x-r*1.2,y-r*1.2,x+r*1.2,y+r*1.2];
  const disc=(c,X,Y,R)=>{c.beginPath();c.arc(X,Y,R,0,7);c.fill();};
  if(kind==='eye'){
    const a=Math.random()*7;
    stampShape(M,box,c=>disc(c,x,y,r),colourIndex('#000000'),owned);
    stampShape(M,box,c=>disc(c,x,y,r*0.85),colourIndex('#ffffff'),owned);
    stampShape(M,box,c=>disc(c,x+Math.cos(a)*r*0.3,y+Math.sin(a)*r*0.3,r*0.42),colourIndex('#000000'),owned);
  }else stampShape(M,box,c=>{
    c.beginPath();
    if(kind==='smile'){c.lineWidth=r*0.22;c.lineCap='round';c.arc(x,y-r*0.25,r*0.8,0.35,Math.PI-0.35);c.stroke();return;}
    if(kind==='heart'){c.moveTo(x,y+r*0.85);c.bezierCurveTo(x-r*1.6,y-r*0.2,x-r*0.6,y-r*1.25,x,y-r*0.35);
      c.bezierCurveTo(x+r*0.6,y-r*1.25,x+r*1.6,y-r*0.2,x,y+r*0.85);}
    else for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,R=i%2?r*0.45:r;c.lineTo(x+R*Math.cos(a),y+R*Math.sin(a));}
    c.fill();
  },ci,owned);
}
function paintDown(g){
  if(paintTool==='pick'){
    const {s,t,i}=probe(g),v=i>=0&&S.paint[s]?S.paint[s][i]:0;
    setInk(v?pal[v]:colour(s,t).toLowerCase());setPaintTool(beforePick);drag=null;return;
  }
  if(paintTool==='fill')floodFill(g,$('rainbow').checked?nextRainbow():colourIndex(ink),drag.owned);
  else if(paintTool==='stamp')stampAt(g,drag.owned);
  else{if($('rainbow').checked)drag.ci=nextRainbow();paintShape(g,g,drag.owned);}
}
function paintMove(g){
  if(paintTool==='fill'||paintTool==='stamp')return;
  if(SHAPE_TOOLS.includes(paintTool)){// redraw the preview from the untouched layers
    S.paint=drag.start.paint.slice();drag.owned=new Set();paintShape(drag.from,g,drag.owned);
  }else{if($('rainbow').checked&&paintTool!=='erase')drag.ci=nextRainbow();paintShape(drag.last,g,drag.owned);drag.last=g;}
}
// Carry the paint along with a push. A tile only ever takes paint from its own old self,
// so colours cannot drift across tile edges.
function pushPaint(start,f){
  if(!start.paint.some(a=>a)){S.paint=start.paint;return;}
  const k=layerScale(),off=1.5*S.N,nodes=new Map(),was=new Map();
  // the displacement is worked out once per tile pixel corner and blended in between
  const node=(u,v)=>{const key=v*10000+u;let d=nodes.get(key);if(!d)nodes.set(key,d=f(u,v));return d;};
  S.paint=start.paint.map((old,t)=>{
    if(!old)return null;
    const wasMine=(x,y)=>{const key=t+':'+x+':'+y;let m=was.get(key);
      if(m===undefined){const now=S;S=start;m=is(owner(x,y),{s:t,t:I});S=now;was.set(key,m);}return m;};
    const a=new Uint8Array(L*L),done=new Uint8Array(L*L);let edge=[];
    for(const [cx,cy] of tilePixels(t)){
      const centre=f(cx+0.5,cy+0.5),sx=Math.floor(cx+0.5-centre[0]),sy=Math.floor(cy+0.5-centre[1]);
      if(!wasMine(sx,sy))continue;
      const A=node(cx,cy),B=node(cx+1,cy),C=node(cx,cy+1),E=node(cx+1,cy+1);
      for(let Y=Math.max(0,Math.ceil((cy+off)*k-0.5));Y<Math.min(L,(cy+1+off)*k-0.5);Y++)
        for(let X=Math.max(0,Math.ceil((cx+off)*k-0.5));X<Math.min(L,(cx+1+off)*k-0.5);X++){
          const u=(X+0.5)/k-off,v=(Y+0.5)/k-off,p=u-cx,q=v-cy;
          let wx=u-((A[0]*(1-p)+B[0]*p)*(1-q)+(C[0]*(1-p)+E[0]*p)*q),wy=v-((A[1]*(1-p)+B[1]*p)*(1-q)+(C[1]*(1-p)+E[1]*p)*q);
          if(!wasMine(Math.floor(wx),Math.floor(wy))){wx=Math.min(sx+0.999,Math.max(sx,wx));wy=Math.min(sy+0.999,Math.max(sy,wy));}
          const i=Math.floor((wx+off)*k),j=Math.floor((wy+off)*k),at=Y*L+X;
          a[at]=i>=0&&j>=0&&i<L&&j<L?old[j*L+i]:0;done[at]=1;edge.push(at);
        }
    }
    // spread a little way outwards, so smoothed outlines and tidied pixels are covered too
    spread(a,done,edge);
    if(!a.some(v=>v))return null;
    a.stamp=++stampCount;return a;
  });
}
function packLayer(a){
  if(!a||!a.some(v=>v))return null;
  const out=[];let n=0,v=a[0];
  for(let i=0;i<L*L;i++){if(a[i]===v)n++;else{out.push(n,v);v=a[i];n=1;}}
  out.push(n,v);return out;
}
function unpackLayer(runs,colours){
  if(!runs)return null;
  const a=new Uint8Array(L*L);let at=0;
  for(let r=0;r<runs.length;r+=2){
    const n=runs[r],v=runs[r+1];
    if(!Number.isInteger(n)||n<1||at+n>L*L||(v!==0&&!/^#[0-9a-f]{6}$/i.test(colours[v])))throw new Error('bad paint');
    if(v)a.fill(colourIndex(colours[v]),at,at+n);at+=n;
  }
  if(at!==L*L)throw new Error('bad paint');
  a.stamp=++stampCount;return a;
}
// drawings saved by the previous version were lists of strokes
function strokesToPaint(strokes){
  const k=layerScale(),owned=new Set();
  for(const q of strokes){
    if(!S.paint)S.paint=[null,null];
    sctx.setTransform(1,0,0,1,0,0);sctx.clearRect(0,0,L,L);sctx.setTransform(k,0,0,k,1.5*S.N*k,1.5*S.N*k);
    sctx.strokeStyle='#000';sctx.lineWidth=q.w;sctx.lineCap=sctx.lineJoin='round';sctx.beginPath();
    q.p.forEach((p,i)=>i?sctx.lineTo(p[0],p[1]):sctx.moveTo(p[0],p[1]));if(q.p.length===1)sctx.lineTo(q.p[0][0]+0.01,q.p[0][1]);sctx.stroke();
    const d=sctx.getImageData(0,0,L,L).data,a=writable(q.s===1?1:0,owned),ci=colourIndex(q.c);
    for(let i=0;i<L*L;i++)if(d[4*i+3]>100)a[i]=ci;
  }
}

