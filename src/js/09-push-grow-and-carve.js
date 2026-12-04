// ---------- push, grow and carve ----------
const pushRadius=M=>Math.max(2,val('brush')*1.8)*M.s;
// A displacement field with the same symmetry as the tiling: every copy of the grab moves its own way.
function field(from,delta,R,M){
  const src=[],m0=Math.floor(from[0]/G.W),n0=Math.floor(from[1]/G.H),c=[from[0]-m0*G.W,from[1]-n0*G.H];
  // the furthest apart, in pixels, that two points within R of each other can be
  const sq=M.a*M.a+M.b*M.b+M.c*M.c+M.d*M.d,det=M.a*M.d-M.b*M.c;
  const reach=R/Math.sqrt(Math.max(1e-12,(sq-Math.sqrt(Math.max(0,sq*sq-4*det*det)))/2))+1;
  for(const op of G.ops){
    let [x,y]=ap(op,...c);x-=Math.floor(x/G.W)*G.W;y-=Math.floor(y/G.H)*G.H;
    // the delta was measured at "from"; carry it to this copy
    const v=[op[0]*delta[0]+op[2]*delta[1],op[1]*delta[0]+op[3]*delta[1]];
    for(let m=-2;m<=2;m++)for(let n=-2;n<=2;n++){
      const X=x+m*G.W,Y=y+n*G.H;
      // skip copies too far away to reach any point we will ask about
      if(X>-reach&&X<G.W+reach&&Y>-reach&&Y<G.H+reach)src.push([X,Y,v[0],v[1]]);
    }
  }
  return (px,py)=>{
    const bx=Math.floor(px/G.W)*G.W,by=Math.floor(py/G.H)*G.H;let u=0,v=0;
    for(const [x,y,dx,dy] of src){
      const d=dist(M,px-bx-x,py-by-y);if(d<R){const w=(1-(d/R)**2)**2;u+=dx*w;v+=dy*w;}
    }
    return [u,v];
  };
}
function push(from,to,start,R,M){
  let dx=(to[0]-from[0])*val('strength'),dy=(to[1]-from[1])*val('strength');
  const len=dist(M,dx,dy),most=Math.min(S.N*M.s,12*R);if(len>most){dx*=most/len;dy*=most/len;}
  // A long push is made of many short ones, each too small to fold the tile over itself.
  const n=Math.max(1,Math.ceil(Math.min(len,most)/(R*0.5))),steps=[];
  for(let i=0;i<n;i++)steps.push(field([from[0]+dx*i/n,from[1]+dy*i/n],[dx/n,dy/n],R,M));
  // where each point came from: undo the short pushes, last one first
  const f=(px,py)=>{let x=px,y=py;for(let i=n-1;i>=0;i--){const [u,v]=steps[i](x,y);x-=u;y-=v;}return [px-x,py-y];};
  const h=new Array(S.N*S.N),s=new Array(S.N*S.N);
  const now=S;S=start;
  for(let k=0;k<S.N*S.N;k++){
    const x=k%S.N+0.5,y=(k/S.N|0)+0.5,[u,v]=f(x,y),o=owner(Math.floor(x-u),Math.floor(y-v));
    h[k]=o.t;s[k]=o.s;
  }
  S=now;S.h=h;S.s=s;
  pushPaint(start,f);
  return f;
}
function brushAt(g){
  const M=screen(),R=(val('brush')-0.5)*M.s,out=[],cx=Math.floor(g[0]),cy=Math.floor(g[1]),reach=Math.min(S.N,Math.ceil(val('brush')*4));
  for(let y=cy-reach;y<=cy+reach;y++)for(let x=cx-reach;x<=cx+reach;x++)if(dist(M,x-cx,y-cy)<=R+0.01)out.push([x,y]);
  return out;
}
function paint(g,brushTile){
  const adding=tool==='add',keep=$('one').checked;let pending=brushAt(g),progress=true;
  while(progress&&pending.length){
    progress=false;const next=[];
    for(const [x,y] of pending){
      const o=owner(x,y);
      if(adding?is(o,brushTile):!is(o,brushTile))continue;
      let to=null;
      for(const [dx,dy] of D){const q=owner(x+dx,y+dy);if(adding?is(q,brushTile):!is(q,brushTile)){to=q;break;}}
      if(!to){if(adding&&!keep)to=brushTile;else{next.push([x,y]);continue;}}
      assign(x,y,to);progress=true;
    }
    pending=next;
  }
  if(keep)tidy();
}
