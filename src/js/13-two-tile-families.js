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
  checker:{size:50,make:N=>(x,y)=>around(x,y,N,(u,v)=>diamond(u,v)<N/2-1e-7||(diamond(u,v)<=N/2+1e-7&&u<0),0,0,diamond)},
  // two squares of sides a and b repeat along (a,b) and (-b,a): tilt them so that fits the grid
  squares:{size:80,make:bigFirst((N,p)=>{
    const a=N*Math.sqrt(p),b=N*Math.sqrt(1-p),c=a/N,t=b/N,turn=(u,v)=>[c*u-t*v,t*u+c*v];
    const inA=(u,v)=>turn(u,v).every(w=>w>=-a/2+1e-7&&w<a/2+1e-7);
    // middle of the small square beside the big one
    const U=(a+b)/2,V=(b-a)/2,bx=N/2+c*U+t*V,by=N/2-t*U+c*V;
    return (x,y)=>around(x,y,N,inA,bx,by,(u,v)=>Math.max(...turn(u,v).map(Math.abs)));
  })},
  octagon:{size:80,make:bigFirst((N,p)=>{
    const d=N*Math.sqrt((1-p)/2);
    return (x,y)=>around(x,y,N,(u,v)=>u>=-N/2&&u<N/2&&v>=-N/2&&v<N/2&&diamond(u,v)<N-d,0,0,diamond);
  })},
  circles:{size:75,make:(N,p)=>{
    const r=Math.min(N/2,N*Math.sqrt(p/Math.PI));
    return (x,y)=>around(x,y,N,(u,v)=>u*u+v*v<r*r,0,0,Math.hypot);
  }},
  // two bands with wavy edges, their joints staggered like brickwork
  waves:{size:50,make:(N,p)=>(x,y)=>{
    const v=y-N/8*Math.sin(2*Math.PI*x/N)-N*(1-p)/2,n=Math.floor(v/N);
    return v-n*N<N*p?[0,Math.floor(x/N),n]:[1,Math.floor(x/N-0.5),n];
  }}
};
// Triangle pairs (phase 10): a family on the triangle grid is a group plus two seed points A and B (lattice coordinates, neither on a
// turning point). Every cell goes to the nearest copy of a seed, counting B's distance squared lowered by a weight so A gets the
// slider's share of the cells (a power diagram: pieces are convex where the maps allow, and cover everything once).
// A tile's own frame is its seed's place, so a cell won by the copy g(seed) gets S.h[k]=g.
const TFAMILIES={
  hexTri:{sym:'p3',size:80,tip:'A hexagon and a triangle that fit together, with third turns. Slide "Size of tile A": the hexagon loses its corners to triangles until both are triangles. Uses a grid of triangles',seeds:W=>[[W/3,0],[2*W/3,0]]},          // A = the regular hexagon's middle, B = one of its corners that does not turn
  triChecker:{sym:'p3',size:50,fixed:true,tip:'Two triangles of the same size, one pointing each way, with third turns. Uses a grid of triangles',seeds:W=>[[W/3,0],[2*W/3,0]]}
};
const famOf=name=>FAMILIES[name]||TFAMILIES[name];
// for each base cell and seed: the nearest copy of the seed (screen distance squared, map of the copy)
function nearSeed(seed){
  const b=basis(0),d2=new Float64Array(G.K),gs=new Array(G.K);
  for(let k=0;k<G.K;k++){
    const [cx,cy]=G.centres[k];let best=Infinity;
    for(const op of G.ops){
      const [px,py]=ap(op,seed[0],seed[1]),m0=Math.round((cx-px)/G.W),n0=Math.round((cy-py)/G.H);
      for(let m=m0-1;m<=m0+1;m++)for(let n=n0-1;n<=n0+1;n++){
        const dx=px+m*G.W-cx,dy=py+n*G.H-cy,X=b.a*dx+b.c*dy,Y=b.b*dx+b.d*dy,d=X*X+Y*Y;
        if(d<best-1e-7){best=d;gs[k]=comp([1,0,0,1,m*G.W,n*G.H],op);}
      }
    }
    d2[k]=best;
  }
  return {d2,gs};
}
function buildTriPair(F){
  const [A,B]=F.seeds(G.W).map(nearSeed.bind(null)),want=Math.round(shareA()*G.K),order=[...Array(G.K).keys()];
  // A wins where its distance is shortest relative to B's; the first "want" cells in that order are A's
  order.sort((i,j)=>(A.d2[i]-B.d2[i])-(A.d2[j]-B.d2[j])||i-j);
  order.forEach((k,i)=>{if(i<want){S.s[k]=0;S.h[k]=A.gs[k];}else{S.s[k]=1;S.h[k]=B.gs[k];}});
}
let family=null; // the last family built, while its shape is untouched
const untouched=()=>!!family&&S.count===2&&S.sym===family.sym&&S.N===family.N&&S.s.every((v,k)=>v===family.s[k]&&same(S.h[k],family.h[k]));
function buildPair(name){
  const F=famOf(name),N=S.N;
  if(F.seeds)buildTriPair(F);
  else{
    const at=F.make(N,shareA());
    for(let k=0;k<G.K;k++){
      const [s,m,n]=at(...G.centres[k]);
      S.s[k]=s;S.h[k]=[1,0,0,1,m*N,n*N];
    }
  }
  tidy();recentre();
  family={name,N,sym:S.sym,s:S.s.slice(),h:S.h.slice()};
}
function pickFamily(){
  const name=$('family').value;if(!name||S.count!==2)return;
  stopReplay();
  const before=copy(S),F=famOf(name),sym=F.sym||'p1';
  fresh(sizeFor(sym,before.N),sym,2);$('sym').value=sym;syncAngle();setSlider('angle',F.sym?GRID.angle:90);setSlider('stretch',1);setSlider('balance',F.size);
  buildPair(name);remember(before);refresh();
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

