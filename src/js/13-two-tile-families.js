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
let family=null; // the last family built, while its shape is untouched
const untouched=()=>!!family&&S.count===2&&S.sym==='p1'&&S.N===family.N&&S.s.every((v,k)=>v===family.s[k]&&same(S.h[k],family.h[k]));
function buildPair(name){
  const N=S.N,at=FAMILIES[name].make(N,shareA());
  for(let k=0;k<G.K;k++){
    const [s,m,n]=at(...G.centres[k]);
    S.s[k]=s;S.h[k]=[1,0,0,1,m*N,n*N];
  }
  tidy();recentre();
  family={name,N,s:S.s.slice(),h:S.h.slice()};
}
function pickFamily(){
  const name=$('family').value;if(!name||S.count!==2)return;
  stopReplay();
  const before=copy(S);
  fresh(sizeFor('p1',before.N),'p1',2);$('sym').value='p1';syncAngle();setSlider('angle',90);setSlider('stretch',1);setSlider('balance',FAMILIES[name].size);
  buildPair(name);remember(before);refresh();
}
// resizing an untouched family rebuilds it (the checkerboard only comes in equal halves)
function resizeFamily(){
  if(!untouched()||family.name==='checker')return;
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

