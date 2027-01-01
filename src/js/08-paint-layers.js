// ---------- paint layers ----------
// One pixel layer per species, in the tile's own coordinates, covering -1.5N .. 2.5N.
// A layer holds palette numbers (0 = unpainted) and is never edited once it is in the history.
// Since the paint update (P1a) this is the "Old painting": designs from before keep it, drawn and moved exactly as
// before, and new paint is strokes (08b). The painting tools no longer write here, except the eraser.
const L=768, pal=[''];
let stampCount=0;
const layerScale=()=>L/(4*S.N);
function colourIndex(hex){
  hex=hex.toLowerCase();let i=pal.indexOf(hex);if(i>0)return i;
  if(pal.length<256)return pal.push(hex)-1;
  const want=rgbOf(hex);let best=1e9;
  for(let k=1;k<pal.length;k++){const d=Math.hypot(...rgbOf(pal[k]).map((v,j)=>v-want[j]));if(d<best){best=d;i=k;}}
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
  // inks that follow the tile colour are see-through white or black (#rrggbbaa), so each copy shows its own shade
  const lut=pal.map(h=>h?((h.length===9?parseInt(h.slice(7,9),16):255)<<24|parseInt(h.slice(5,7),16)<<16|parseInt(h.slice(3,5),16)<<8|parseInt(h.slice(1,3),16))>>>0:0);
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
  // only the box around the tile is drawn and read back, which is much quicker than the whole layer
  const k=layerScale(),off=1.5*S.N;let x0=L,y0=L,x1=0,y1=0;
  for(const l of sh[s])for(const [u,v] of l.pts){const X=(u+off)*k,Y=(v+off)*k;if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y;}
  x0=Math.max(0,Math.floor(x0)-2);y0=Math.max(0,Math.floor(y0)-2);x1=Math.min(L,Math.ceil(x1)+2);y1=Math.min(L,Math.ceil(y1)+2);
  const m=new Uint8Array(L*L),w=x1-x0,h=y1-y0;if(w<=0||h<=0)return masks[s]=m;
  sctx.setTransform(1,0,0,1,0,0);sctx.clearRect(x0,y0,w,h);
  sctx.setTransform(k,0,0,k,off*k,off*k);sctx.fillStyle='#000';sctx.fill(pathOf(sh[s].map(l=>l.pts)));
  const d=sctx.getImageData(x0,y0,w,h).data;
  for(let y=0;y<h;y++)for(let x=0,i=(y+y0)*L+x0,j=3+4*y*w;x<w;x++,i++,j+=4)m[i]=d[j]>20?1:0;
  return masks[s]=m;
}
// Draw a shape given in screen coordinates into every tile it touches.
function stampShape(M,box,render,ci,owned){
  const det=M.a*M.d-M.b*M.c,Mi=[M.d/det,-M.b/det,-M.c/det,M.a/det,(M.c*M.f-M.d*M.e)/det,(M.b*M.e-M.a*M.f)/det];
  const corners=[[box[0],box[1]],[box[2],box[1]],[box[2],box[3]],[box[0],box[3]]];
  const grid=corners.map(p=>ap(Mi,...p)),lo=i=>Math.floor(Math.min(...grid.map(p=>p[i])))-2,hi=i=>Math.ceil(Math.max(...grid.map(p=>p[i])))+2;
  const x0=lo(0),x1=Math.min(hi(0),x0+4*S.N),y0=lo(1),y1=Math.min(hi(1),y0+4*S.N),tiles=new Map();
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)for(const c of GRID.inUnit(x,y)){const o=owner(c[0],c[1]);tiles.set(o.s+':'+o.t,o);}
  const k=layerScale(),A=[k,0,0,k,1.5*S.N*k,1.5*S.N*k];
  // kaleidoscopes: the shape is drawn again at each mirror image inside the tile (innerMaps is just I otherwise)
  for(const {s,t} of tiles.values())for(const J of innerMaps()){
    const T=comp(A,comp(J,comp(inv(t),Mi))),q=corners.map(p=>ap(T,...p));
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
  const o=ownerAt(g[0],g[1]),p=ap(inv(o.t),g[0],g[1]),k=layerScale();
  const X=Math.floor((p[0]+1.5*S.N)*k),Y=Math.floor((p[1]+1.5*S.N)*k);
  return {s:o.s,t:o.t,i:X>=0&&Y>=0&&X<L&&Y<L?Y*L+X:-1};
}
// fill from g, and in a kaleidoscope from each mirror image of g inside the tile as well
function floodFill(g,ci,owned){
  const t=ownerAt(g[0],g[1]).t;
  for(const J of innerMaps())floodOne(ap(comp(t,comp(J,inv(t))),g[0],g[1]),ci,owned);
}
function floodOne(g,ci,owned){
  const {s,t,i}=probe(g);if(i<0)return;
  const mask=maskOf(s),old=S.paint[s]?S.paint[s][i]:0;if(old===ci||!mask[i])return;
  const a=writable(s,owned),stack=[i];a[i]=ci;
  while(stack.length){
    const j=stack.pop(),x=j%L;
    for(const n of [x?j-1:-1,x<L-1?j+1:-1,j-L,j+L])if(n>=0&&n<L*L&&mask[n]&&a[n]===old){a[n]=ci;stack.push(n);}
  }
}
const brushPx=M=>Math.max(1,val('pen')*bu()*M.s*pressure);
// The eraser also rubs out the Old painting (the picture underneath the strokes), the way it always did
function legacyErase(from,to){
  const M=drag.M,w=brushPx(M),a=P(M,...from),b=P(M,...to);
  const box=[Math.min(a[0],b[0])-w,Math.min(a[1],b[1])-w,Math.max(a[0],b[0])+w,Math.max(a[1],b[1])+w];
  stampShape(M,box,c=>{c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(...a);c.lineTo(b[0]+0.01,b[1]);c.stroke();},0,drag.owned);
}
// Carry the paint along with a push. A tile only ever takes paint from its own old self,
// so colours cannot drift across tile edges.
// Which layer pixels lay inside each tile before the push, worked out once per drag.
const oldMasks=new WeakMap();
function masksBefore(start){
  let m=oldMasks.get(start);if(m)return m;
  const now=S,kept=cache;S=start;cache=null;
  m=start.paint.map((a,t)=>a&&t<start.count?maskOf(t):null);
  S=now;cache=kept;oldMasks.set(start,m);return m;
}
function pushPaint(start,f){
  if(!start.paint.some(a=>a)){S.paint=start.paint;return;}
  const k=layerScale(),off=1.5*S.N,nodes=new Map(),inOld=masksBefore(start);
  // (11f: an edge the push had to even out, the paint beside it goes the same little way further)
  if(f.bent){const g=f;f=(x,y)=>{const d=g.bent(x,y),u=g(x-d[0],y-d[1]);return [u[0]+d[0],u[1]+d[1]];};}
  // the displacement is worked out once per cell corner and blended in between
  const node=(u,v)=>{const key=v*10000+u;let d=nodes.get(key);if(!d)nodes.set(key,d=f(u,v));return d;};
  S.paint=start.paint.map((old,t)=>{
    if(!old)return null;
    // was the cell under this point part of tile t before the push?
    const was=new Map(),wasMine=(px,py)=>{const key=GRID.id(px,py);let m=was.get(key);
      if(m===undefined){const now=S;S=start;m=is(ownerAt(px,py),{s:t,t:I});S=now;was.set(key,m);}return m;};
    const a=new Uint8Array(L*L),done=new Uint8Array(L*L);let edge=[],holes=null;
    for(const [cx,cy] of tilePixels(t)){
      const [mx,my]=GRID.centre(cx,cy),centre=f(mx,my),[sx,sy]=GRID.cellAt(mx-centre[0],my-centre[1]);
      if(!wasMine(mx-centre[0],my-centre[1])){
        // a cell this tile was given while being tidied: it has no old paint here, so mark it to fill below
        holes=holes||new Uint8Array(L*L);
        GRID.raster(cx,cy,k,off,GRID.corners(cx,cy).map(()=>[0,0]),(X,Y)=>{holes[Y*L+X]=1;});
        continue;
      }
      GRID.raster(cx,cy,k,off,GRID.corners(cx,cy).map(c=>node(c[0],c[1])),(X,Y,u,v,du,dv)=>{
        let wx=u-du,wy=v-dv;
        if(!wasMine(wx,wy))[wx,wy]=GRID.clamp(sx,sy,wx,wy);
        const i=Math.floor((wx+off)*k),j=Math.floor((wy+off)*k),at=Y*L+X,from=j*L+i;
        if(i<0||j<0||i>=L||j>=L)return;
        // just outside the old outline nothing could be painted, so take the nearest colour instead of none
        if(!old[from]&&!inOld[t][from]){(holes=holes||new Uint8Array(L*L))[at]=1;return;}
        a[at]=old[from];done[at]=1;edge.push(at);
      });
    }
    // fill the tidied cells with the nearest colour, however far in they reach
    if(holes){
      let ring=edge.slice();
      while(ring.length){
        const next=[];
        for(const i of ring){const x=i%L;
          for(const n of [x?i-1:-1,x<L-1?i+1:-1,i-L,i+L])if(n>=0&&n<L*L&&holes[n]&&!done[n]){done[n]=1;a[n]=a[i];next.push(n);edge.push(n);}}
        ring=next;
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
    if(!Number.isInteger(n)||n<1||at+n>L*L||(v!==0&&!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(colours[v])))throw new Error('bad paint');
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

