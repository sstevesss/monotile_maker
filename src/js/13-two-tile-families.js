// ---------- two-tile families ----------
// Each family says, for a point of the plane (N = repeat distance, p = share of tile A), which
// tile it is in and which repeat of that tile: [species, repeats across, repeats down].
// A is a shape around the middle of the square; B is what is left, centred on (bx,by)
const around=(x,y,N,inA,bx,by,metric)=>{
  for(let m=-2;m<=2;m++)for(let n=-2;n<=2;n++)if(inA(x-m*N-N/2,y-n*N-N/2))return [0,m,n];
  let best=null;
  for(let m=-2;m<=2;m++)for(let n=-2;n<=2;n++){const d=metric(x-m*N-bx,y-n*N-by);if(!best||d<best.d-1e-7)best={d,m,n};}
  return [1,best.m,best.n];
};
// where the bigger share is B, build the family the other way round and swap the names
const bigFirst=make=>(N,p)=>{const f=make(N,Math.max(p,1-p));return p<0.5?(x,y)=>{const [s,m,n]=f(x,y);return [1-s,m,n];}:f;};
const diamond=(u,v)=>Math.abs(u)+Math.abs(v);
const FAMILIES={
  checker:{label:'Diamond checkerboard',nick:'Harlequin',maths:'p1 · 2 tiles',orb:'o',was:'Checkerboard (diamonds)',size:50,make:N=>(x,y)=>around(x,y,N,(u,v)=>diamond(u,v)<N/2-1e-7||(diamond(u,v)<=N/2+1e-7&&u<0),0,0,diamond)},
  // two squares of sides a and b repeat along (a,b) and (-b,a): tilt them so that fits the grid
  squares:{label:'Big & small squares',nick:'Pythagoras',maths:'p1 · 2 tiles',orb:'o',was:'Big and small squares',size:80,make:bigFirst((N,p)=>{
    const a=N*Math.sqrt(p),b=N*Math.sqrt(1-p),c=a/N,t=b/N,turn=(u,v)=>[c*u-t*v,t*u+c*v];
    const inA=(u,v)=>turn(u,v).every(w=>w>=-a/2+1e-7&&w<a/2+1e-7);
    // middle of the small square beside the big one
    const U=(a+b)/2,V=(b-a)/2,bx=N/2+c*U+t*V,by=N/2-t*U+c*V;
    return (x,y)=>around(x,y,N,inA,bx,by,(u,v)=>Math.max(...turn(u,v).map(Math.abs)));
  })},
  octagon:{label:'Octagons & squares',nick:'Kepler tiling',maths:'p1 · 2 tiles',orb:'o',was:'Octagon and square Stop signs',tip:'An octagon and a square that fit together. Johannes Kepler first listed all the tilings made of regular shapes, this one among them, in 1619',size:80,make:bigFirst((N,p)=>{
    const d=N*Math.sqrt((1-p)/2);
    return (x,y)=>around(x,y,N,(u,v)=>u>=-N/2&&u<N/2&&v>=-N/2&&v<N/2&&diamond(u,v)<N-d,0,0,diamond);
  })},
  circles:{label:'Circles & stars',nick:'Sparkle',maths:'p1 · 2 tiles',orb:'o',was:'Circles and stars',size:75,make:(N,p)=>{
    const r=Math.min(N/2,N*Math.sqrt(p/Math.PI));
    return (x,y)=>around(x,y,N,(u,v)=>u*u+v*v<r*r,0,0,Math.hypot);
  }},
  // two bands with wavy edges, their joints staggered like brickwork
  waves:{label:'Wave strips',nick:'Ripple',maths:'p1 · 2 tiles',orb:'o',was:'Wavy strips',size:50,make:(N,p)=>(x,y)=>{
    const v=y-N/8*Math.sin(2*Math.PI*x/N)-N*(1-p)/2,n=Math.floor(v/N);
    return v-n*N<N*p?[0,Math.floor(x/N),n]:[1,Math.floor(x/N-0.5),n];
  }}
};
// Triangle pairs (phase 10): a family on the triangle grid is a group plus two seed points A and B (lattice coordinates, neither on a
// turning point). Every cell goes to the nearest copy of a seed, counting B's distance squared lowered by a weight so A gets the
// slider's share of the cells (a power diagram: pieces are convex where the maps allow, and cover everything once).
// A tile's own frame is its seed's place, so a cell won by the copy g(seed) gets S.h[k]=g.
const TFAMILIES={
  hexTri:{label:'Hexagons & triangles',nick:'Corner cuts',maths:'p3 · 2 tiles',orb:'333',was:'Hexagons and triangles',sym:'p3',size:80,tip:'A hexagon and a triangle that fit together, with third turns. Slide "Size of tile A": the hexagon loses its corners to triangles until both are triangles. Uses a grid of triangles',seeds:W=>[[W/3,0],[2*W/3,0]]},          // A = the regular hexagon's middle, B = one of its corners that does not turn
  triChecker:{label:'Triangle checkerboard',nick:'Sawtooth',maths:'p3 · 2 tiles',orb:'333',sym:'p3',size:50,fixed:true,tip:'Two triangles of the same size, one pointing each way, with third turns. Uses a grid of triangles',seeds:W=>[[W/3,0],[2*W/3,0]]},
  // Fine third turns (phase 13 step 3b): found by tools/find_fine_pairs.py, picked from its contact sheet. A six-sided tile (every corner
  // 120 degrees; sides long, short, short, long, short, short) and a 60/120 diamond, all sides along cell edges, so there is no curve.
  // Seeds A (2,2) and B (8,W-4) give the same picture at every Detail. It only exists at one share: 25%, and 21% at Detail 54 (the
  // short sides there are 2 steps long, not 2.4), so the slider is not offered (fixed) and the Detail change rebuilds it (again).
  hexDiamond:{label:'Hexagons & diamonds',nick:'Cube trick',maths:'p3 · 2 tiles',orb:'333',was:'Hexagons and diamonds',sym:'fp3',size:25,sizeAt:{54:21},fixed:true,again:true,plain:true,tip:'A six-sided tile and a diamond that fit together, with third turns. Every side is straight and the six-sided tile has long and short sides. Only comes in this one size. Uses a finer grid of triangles',seeds:W=>[[2,2],[8,W-4]]}
};
const famOf=name=>FAMILIES[name]||TFAMILIES[name];
// for each base cell and seed: the nearest copy of the seed (screen distance squared, map of the copy)
function nearSeed(seed){
  const b=basis(0),d2=new Float64Array(G.K),gs=new Array(G.K),at=new Array(G.K);
  for(let k=0;k<G.K;k++){
    const [cx,cy]=G.centres[k];let best=Infinity;
    for(const op of G.ops){
      const [px,py]=ap(op,seed[0],seed[1]),m0=Math.round((cx-px)/G.W),n0=Math.round((cy-py)/G.H);
      for(let m=m0-1;m<=m0+1;m++)for(let n=n0-1;n<=n0+1;n++){
        const dx=px+m*G.W-cx,dy=py+n*G.H-cy,X=b.a*dx+b.c*dy,Y=b.b*dx+b.d*dy,d=X*X+Y*Y;
        if(d<best-1e-7){best=d;gs[k]=comp([1,0,0,1,m*G.W,n*G.H],op);at[k]=[X,Y];}
      }
    }
    d2[k]=best;
  }
  return {d2,gs,at};
}
function buildTriPair(F){
  const [A,B]=F.seeds(G.W).map(nearSeed.bind(null)),want=Math.round(shareA()*G.K),hair=curveMetric().to(CELL_HAIR);
  // A wins where A.d2 < B.d2 + w. The cells are told apart as cellsFor will see them: a hair to one side (CELL_HAIR), so a row of
  // centres lying exactly on a side goes to one tile or the other as a whole, by the way that side faces. w goes in a gap between two
  // different differences, the one that gives A the share nearest the slider's.
  const df=Float64Array.from(A.d2,(d,k)=>d-B.d2[k]+2*((B.at[k][0]-A.at[k][0])*hair[0]+(B.at[k][1]-A.at[k][1])*hair[1])),
    sorted=Array.from(df).sort((x,y)=>x-y);
  let w=sorted[0]-1,bestErr=Math.abs(want);
  for(let i=0;i<sorted.length;i++){
    if(i+1<sorted.length&&sorted[i+1]-sorted[i]<1e-9)continue;
    const err=Math.abs(i+1-want);
    if(err<bestErr){bestErr=err;w=i+1<sorted.length?(sorted[i]+sorted[i+1])/2:sorted[i]+1;}
  }
  for(let k=0;k<G.K;k++){if(df[k]<w){S.s[k]=0;S.h[k]=A.gs[k];}else{S.s[k]=1;S.h[k]=B.gs[k];}}
  return w;
}
// The exact outline of a seed pair: the power diagram's own straight sides, as a curve (see 11c). Every junction the cells traced is
// moved to the point where three seed copies cost the same (A: distance squared, B: distance squared + w, distances as drawn).
// Needs no frame: the copies of a seed are the same set in any tile frame. Null if anything does not work out.
function exactSnap(F,w,v){
  const b=basis(0),B=curveMetric(),cs=[],seen=new Set();
  F.seeds(G.W).forEach((seed,sp)=>{
    for(const op of G.ops){
      const [px,py]=ap(op,seed[0],seed[1]),m0=Math.round((v[0]-px)/G.W),n0=Math.round((v[1]-py)/G.H);
      for(let m=m0-1;m<=m0+1;m++)for(let n=n0-1;n<=n0+1;n++){
        const x=px+m*G.W,y=py+n*G.H,key=Math.round(x*64)+','+Math.round(y*64)+','+sp;
        if(seen.has(key))continue;seen.add(key);
        const q=B.to([x,y]);cs.push({q,w:sp?w:0,sp});
      }
    }
  });
  const V=B.to(v),cost=(c,X)=>(c.q[0]-X[0])**2+(c.q[1]-X[1])**2+c.w;
  cs.forEach(c=>c.d=cost(c,V));cs.sort((a,c)=>a.d-c.d);
  const top=cs.slice(0,6);
  for(let i=0;i<top.length;i++)for(let j=i+1;j<top.length;j++)for(let k=j+1;k<top.length;k++){
    const [a,c1,c2]=[top[i],top[j],top[k]];
    // |X-q|^2 + w equal: 2(q1-q0).X = |q1|^2-|q0|^2 + w1-w0
    const r1=[2*(c1.q[0]-a.q[0]),2*(c1.q[1]-a.q[1])],r2=[2*(c2.q[0]-a.q[0]),2*(c2.q[1]-a.q[1])],
      e1=c1.q[0]**2+c1.q[1]**2-a.q[0]**2-a.q[1]**2+c1.w-a.w,e2=c2.q[0]**2+c2.q[1]**2-a.q[0]**2-a.q[1]**2+c2.w-a.w,
      det=r1[0]*r2[1]-r1[1]*r2[0];
    if(Math.abs(det)<1e-9)continue;
    const X=[(e1*r2[1]-e2*r1[1])/det,(r1[0]*e2-r2[0]*e1)/det],c0=cost(a,X);
    if(Math.hypot(X[0]-V[0],X[1]-V[1])>2.5||cs.some(c=>cost(c,X)<c0-1e-6))continue;
    return B.from(X);
  }
  return null;
}
function exactCurve(F,w){
  const t=curveTopo();if(t.why)return null;
  const snap=new Map(),at=p=>{const k=p[0]+','+p[1];if(!snap.has(k))snap.set(k,exactSnap(F,w,p));return snap.get(k);};
  // the cells' junctions cluster round a true corner (a staircase edge meets it in several places): sides that start and end on the
  // same exact point are dropped, and the sides left are numbered again
  const ends=t.sd.map(d=>{const a=at(d.raw[0]),z=at(d.raw[d.raw.length-1]);return a&&z?[a,z]:null;});
  if(ends.some(e=>!e))return null;
  const keep=[],num=[];
  ends.forEach(([a,z],i)=>{if(Math.hypot(a[0]-z[0],a[1]-z[1])>1e-6){num[i]=keep.length;keep.push(i);}});
  const sd=keep.map(i=>{const [s,b,g,rev]=t.sd[i].pair;return num[b]===undefined?null:[s,num[b],g,rev];});
  if(sd.some(d=>!d))return null;
  const P=[];
  for(let n=0;n<keep.length;n++){
    if(P[n])continue;
    const [a,z]=ends[keep[n]],[,b,g,rev]=sd[n];P[n]=bezLine(a,z);
    if(b!==n)P[b]=(rev?P[n].slice().reverse():P[n]).map(p=>ap(g,p[0],p[1]));
  }
  const lp=t.lp.map(l=>l.filter(i=>num[i]!==undefined).map(i=>num[i]));
  if(lp.some(l=>l.length<3))return null;
  const sm=P.map(p=>Array.from({length:(p.length-1)/3+1},()=>false));
  return {P,sm,sd,lp,sig:cellSig()};
}
// hand the exact outline to the tile: the cells it holds become the curve's cells, and the curve is the tile's own
function exactTile(F,w){
  S.curve=null;cache=null;
  let cur;try{cur=exactCurve(F,w);}catch(e){cur=null;}
  if(!cur||rigOf(cur).bad)return false;
  const r=cellsFor(cur);if(!r)return false;
  const os=S.s,oh=S.h;S.s=r.s;S.h=r.h;
  if(![...Array(S.count).keys()].every(s=>S.s.includes(s))||!whole()){S.s=os;S.h=oh;cache=null;return false;}
  S.curve={...cur,sig:cellSig()};cache=null;return true;
}
let family=null; // the last family built, while its shape is untouched
const untouched=()=>!!family&&S.count===2&&S.sym===family.sym&&S.N===family.N&&S.s.every((v,k)=>v===family.s[k]&&same(S.h[k],family.h[k]));
function buildPair(name){
  const F=famOf(name),N=S.N;let w=0;
  if(F.seeds){S.curve=null;w=buildTriPair(F);}
  else{
    const at=F.make(N,shareA());
    for(let k=0;k<G.K;k++){
      const [s,m,n]=at(...G.centres[k]);
      S.s[k]=s;S.h[k]=[1,0,0,1,m*N,n*N];
    }
  }
  tidy();recentre();
  if(F.seeds&&!F.plain)exactTile(F,w);
  family={name,N,sym:S.sym,s:S.s.slice(),h:S.h.slice()};
}
function pickFamily(){
  const name=$('family').value;if(!name||S.count!==2)return;
  stopReplay();galleryLeave();if(!mineHold)lastMade=null;
  const before=copy(S),F=famOf(name),sym=F.sym||'p1';before.view=viewNow();
  fresh(sizeFor(sym,before.N),sym,2);galleryNewDoc();tileMeta={};$('sym').value=sym;syncAngle();setSlider('angle',F.sym?GRID.angle:90);setSlider('stretch',1);setSlider('balance',famSize(F));
  buildPair(name);remember(before);refresh();galleryStart();
}
// the share a pair starts at (some come out right only at one share per Detail)
const famSize=F=>(F.sizeAt&&F.sizeAt[S.N])||F.size;
// the Detail was changed on an untouched pair that has to be rebuilt (not resampled): same pair at the new Detail
function rebuildFamily(N){
  const name=family.name,F=famOf(name);
  fresh(N,S.sym,2);setSlider('balance',famSize(F));buildPair(name);
}
// resizing an untouched family rebuilds it (the checkerboards only come in equal halves)
function resizeFamily(){
  if(!untouched()||famOf(family.name).fixed||family.name==='checker')return;
  stopReplay();commit(()=>buildPair(family.name));
}

function maskFromPoints(pts){
  const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys);
  const k=300/Math.max(1,Math.max(...xs)-x0,Math.max(...ys)-y0),c=document.createElement('canvas');c.width=c.height=320;
  c.getContext('2d').fill(pathOf([pts.map(p=>[(p[0]-x0)*k+10,(p[1]-y0)*k+10])]));return c;
}
async function maskFromFile(f){
  const img=await createImageBitmap(f),k=300/Math.max(img.width,img.height),c=document.createElement('canvas');
  c.width=Math.ceil(img.width*k)+20;c.height=Math.ceil(img.height*k)+20;const x=c.getContext('2d');
  x.drawImage(img,10,10,img.width*k,img.height*k);
  const d=x.getImageData(0,0,c.width,c.height),iw=Math.floor(img.width*k),ih=Math.floor(img.height*k);
  // transparent pictures: the opaque part is the shape. Otherwise: whatever differs from the corner colour.
  const at=(X,Y)=>4*(Y*c.width+X);let clear=0;
  for(let Y=11;Y<9+ih;Y++)for(let X=11;X<9+iw;X++)if(d.data[at(X,Y)+3]<128)clear++;
  const byAlpha=clear>iw*ih*0.005,corner=at(11,11),bg=[0,1,2].map(i=>d.data[corner+i]);
  const differs=i=>Math.hypot(d.data[i]-bg[0],d.data[i+1]-bg[1],d.data[i+2]-bg[2])>70;
  // a picture that is one solid colour edge to edge counts as a filled shape
  let any=byAlpha;for(let i=0;!any&&i<d.data.length;i+=4)any=d.data[i+3]>128&&differs(i);
  for(let i=0;i<d.data.length;i+=4){
    d.data[i+3]=d.data[i+3]>128&&(byAlpha||!any||differs(i))?255:0;d.data[i]=d.data[i+1]=d.data[i+2]=0;
  }
  x.putImageData(d,0,0);return c;
}

