// ---------- push, grow and carve ----------
const pushRadius=M=>Math.max(2,bv()*1.8)*M.s;
// A displacement field with the same symmetry as the tiling: every copy of the grab moves its own way.
function field(from,delta,R,M){
  // A strip (02e) works inside one row's window, y from Yo up one repeat, and only the grabs of that row count, so no other row reaches this one.
  // Heights never wrap round there: a grab dragged out past the bottom of the window must not come back in at its top.
  const src=[],Yo=G.strip?G.top:0,m0=Math.floor(from[0]/G.W),n0=G.strip?0:Math.floor((from[1]-Yo)/G.H),c=[from[0]-m0*G.W,from[1]-n0*G.H];
  // the furthest apart, in pixels, that two points within R of each other can be
  const sq=M.a*M.a+M.b*M.b+M.c*M.c+M.d*M.d,det=M.a*M.d-M.b*M.c;
  const reach=R/Math.sqrt(Math.max(1e-12,(sq-Math.sqrt(Math.max(0,sq*sq-4*det*det)))/2))+1;
  for(const op of G.ops){
    let [x,y]=ap(op,...c);x-=Math.floor(x/G.W)*G.W;if(!G.strip)y-=Math.floor((y-Yo)/G.H)*G.H;
    // the delta was measured at "from"; carry it to this copy
    const v=[op[0]*delta[0]+op[2]*delta[1],op[1]*delta[0]+op[3]*delta[1]];
    for(let m=-2;m<=2;m++)for(let n=G.strip?0:-2;n<=(G.strip?0:2);n++){
      const X=x+m*G.W,Y=y+n*G.H;
      // skip copies too far away to reach any point we will ask about
      if(X>-reach&&X<G.W+reach&&Y>Yo-reach&&Y<Yo+G.H+reach)src.push([X,Y,v[0],v[1]]);
    }
  }
  // flat arrays, and a cheap box test before the true distance: a point within R pixels is within "reach"
  // lattice units on each axis. Sums keep the same order, so results are exactly as before.
  const S4=Float64Array.from(src.flat()),n4=S4.length;
  // a 32 x 32 map of the repeat marking where any copy's grab can reach: elsewhere the answer is no movement at all,
  // without looking at every copy (the same answer the full sum gives there)
  const NB=32,bw=G.W/NB,bh=G.H/NB,near=new Uint8Array(NB*NB);
  for(let i=0;i<n4;i+=4){
    const a=Math.max(0,Math.floor((S4[i]-reach)/bw)),b=Math.min(NB-1,Math.floor((S4[i]+reach)/bw));
    const c=Math.max(0,Math.floor((S4[i+1]-Yo-reach)/bh)),d=Math.min(NB-1,Math.floor((S4[i+1]-Yo+reach)/bh));
    for(let y=c;y<=d;y++)for(let x=a;x<=b;x++)near[y*NB+x]=1;
  }
  const Ma=M.a,Mb=M.b,Mc=M.c,Md=M.d;
  const fn=(px,py)=>{
    const qx=px-Math.floor(px/G.W)*G.W,qy=G.strip?py:py-Math.floor((py-Yo)/G.H)*G.H;let u=0,v=0;
    if(G.strip&&(qy<Yo||qy>=Yo+G.H))return [0,0];
    if(!near[Math.min(NB-1,Math.floor((qy-Yo)/bh))*NB+Math.min(NB-1,Math.floor(qx/bw))])return [0,0];
    for(let i=0;i<n4;i+=4){
      const ex=qx-S4[i],ey=qy-S4[i+1];if(ex>reach||ex<-reach||ey>reach||ey<-reach)continue;
      const gx=Ma*ex+Mc*ey,gy=Mb*ex+Md*ey,d=Math.sqrt(gx*gx+gy*gy);if(d<R){const w=(1-(d/R)**2)**2;u+=S4[i+2]*w;v+=S4[i+3]*w;}
    }
    return [u,v];
  };
  // (strips) mark the rows of the window, counted from its top edge, that any grab reaches: nowhere else moves
  fn.rows=mark=>{for(let i=0;i<n4;i+=4)for(let y=Math.max(0,Math.floor(S4[i+1]-reach-Yo)-1),end=Math.min(mark.length-1,Math.ceil(S4[i+1]+reach-Yo)+1);y<=end;y++)mark[y]=1;};
  // could any point in the grid box x0..x1, y0..y1 move? (box tests only, with the repeat's wrap-round)
  fn.reaches=(x0,y0,x1,y1)=>{
    if(x1-x0>=G.W||y1-y0>=G.H)return true;
    const sx=Math.floor(x0/G.W)*G.W,sy=Yo+Math.floor((y0-Yo)/G.H)*G.H,a0=x0-sx,a1=x1-sx,b0=y0-sy,b1=y1-sy;
    for(let i=0;i<n4;i+=4)for(const ox of [0,G.W])for(const oy of [0,G.H]){
      const X=S4[i]+ox,Y=S4[i+1]-Yo+oy;if(X+reach>=a0&&X-reach<=a1&&Y+reach>=b0&&Y-reach<=b1)return true;}
    return false;
  };
  return fn;
}
// finer: each short push is cut into this many again (a tile whose exact outline is pushed, 11f, needs steps that never
// fold, also where a grab and its turned copy meet at a turning point); every other push is as it always was (1)
function push(from,to,start,R,M,finer=1){
  let dx=(to[0]-from[0])*val('strength'),dy=(to[1]-from[1])*val('strength');
  // the longest push: one tile. On a strip one tile sideways, but up and down as far as the brush can go in one piece (no height limit, 02e)
  if(G.strip&&Math.abs(dx)>S.N)dx=Math.sign(dx)*S.N;
  const len=dist(M,dx,dy),most=G.strip?12*R:Math.min(S.N*M.s,12*R);if(len>most){dx*=most/len;dy*=most/len;}
  // A long push is made of many short ones, each too small to fold the tile over itself.
  const n=Math.max(1,Math.ceil(Math.min(len,most)/(R*0.5)))*finer,steps=[];
  for(let i=0;i<n;i++)steps.push(field([from[0]+dx*i/n,from[1]+dy*i/n],[dx/n,dy/n],R,M));
  // where each point came from: undo the short pushes, last one first
  const f=(px,py)=>{let x=px,y=py;for(let i=n-1;i>=0;i--){const [u,v]=steps[i](x,y);x-=u;y-=v;}return [px-x,py-y];};
  f.brush=R/M.s;  // the brush's radius in cells (11f: how tightly a pushed edge may bend)
  f.steps=steps; // the strokes are moved through them when you let go (artPushed, 08b)
  // the cells handed out by the movement itself, into S. With finer steps the exact outline hands them out instead (11f),
  // so the caller asks for these only when that cannot be done
  f.cells=()=>{
  const h=new Array(G.K),s=new Array(G.K);
  const now=S;S=start;
  if(G.strip){
    // (02e) each base cell at its place inside the row's window; what lies outside the window is air; the map is stored for the base cell itself.
    // Rows no grab reaches stay as they were (a tall strip is mostly such rows). A map that comes out as it was keeps the old list.
    const reached=new Uint8Array(G.H);for(const st of steps)st.rows(reached);
    for(let k=0;k<G.K;k++){
      const sh=G.cells[k][1]>=G.bot?G.H:0;
      if(!reached[G.cells[k][1]-sh-G.top]){s[k]=start.s[k];h[k]=start.h[k];continue;}
      const x=G.centres[k][0],y=G.centres[k][1]-sh,[u,v]=f(x,y),o=ownerAtIn(x-u,y-v);
      s[k]=o.s;
      if(o.s===AIR){h[k]=I;continue;}
      const m=comp(inv(lookup(G.cells[k][0],G.cells[k][1]-sh).g),o.t);h[k]=same(m,start.h[k])?start.h[k]:m;
    }
  }
  else for(let k=0;k<G.K;k++){
    const [x,y]=G.centres[k],[u,v]=f(x,y),o=ownerAt(x-u,y-v);
    h[k]=o.t;s[k]=o.s;
  }
  S=now;S.h=h;S.s=s;
  pushPaint(start,f);
  };
  if(finer===1)f.cells();
  return f;
}
function brushAt(g){
  const M=screen(),R=(bv()-0.5)*M.s,[cx,cy]=GRID.cellAt(g[0],g[1]),reach=Math.min(S.N,Math.ceil(bv()*4));
  const type=GRID.type(cx,cy),key=GRID.name+'|'+M.a+'|'+M.b+'|'+M.c+'|'+M.d+'|'+R+'|'+reach+'|'+type;
  // the same brush on the same view asks again and again (Grow and Carve once per move): keep the offsets of the last few
  if(!nearMemo.has(key)){if(nearMemo.size>=24)nearMemo.clear();nearMemo.set(key,GRID.near(M,R+0.01,reach,type));}
  return nearMemo.get(key).map(([dx,dy])=>[cx+dx,cy+dy]);
}
const nearMemo=new Map();
let minHit=false,stripHit=false; // a brush step was held back by the minimum tile size (the pointer code says so once)
function paint(g,brushTile){
  const adding=tool==='add',keep=$('one').checked,oldS=S.s.slice(),oldH=S.h.slice(),done=[],was=minOn()?tileSizes():null;let pending=brushAt(g),progress=true,moved=false;
  while(progress&&pending.length){
    progress=false;const next=[];
    for(const [x,y] of pending){
      if(G.strip&&(y<G.top||y>=G.bot))continue;  // (02e) outside the row's window nothing is touched
      const o=ownerIn(x,y);
      if(adding?is(o,brushTile):!is(o,brushTile))continue;
      let to=null;
      for(const [dx,dy] of GRID.steps(x,y)){if(mirrorOf(x,y,x+dx,y+dy))continue;const q=ownerIn(x+dx,y+dy);if(adding?is(q,brushTile):!is(q,brushTile)){to=q;break;}}
      if(!to){if(adding&&!keep)to=brushTile;else{next.push([x,y]);continue;}}
      assign(x,y,to);done.push([x,y,to]);progress=moved=true;
    }
    pending=next;
  }
  if(!moved){if(keep)tidy();return;}
  // In two-tile mode a stroke can take every last cell of the other tile, or (with "keep in one piece")
  // leave a bit that tidying cannot join back up. Then only as much of this step is kept as leaves every
  // tile whole (the cells nearest the tile first, found by halving), so the brush keeps spreading instead
  // of sticking; if none of it can be kept, the step is undone, like a push.
  const fine=()=>!tooSmall(minCells(),was)&&(!keep||tidy())&&!(G.strip&&stripTouch());
  if(fine())return;
  if(G.strip&&stripTouch()){
    // (02e) the tile reached the window's edge: more air, and the same brush step again; at the end stop it says so
    if(G.tall<STRIP.END){S.s=oldS;S.h=oldH;stripRaise();paint(g,brushTile);return;}
    stripHit=true;
  }
  if(was&&tooSmall(minCells(),was)&&!tooSmall(1))minHit=true;
  const upTo=n=>{S.s=oldS.slice();S.h=oldH.slice();for(let i=0;i<n;i++)assign(...done[i]);return fine();};
  let lo=0,hi=done.length-1;
  while(lo<hi){const mid=(lo+hi+1)>>1;if(upTo(mid))lo=mid;else hi=mid-1;}
  if(!lo||!upTo(lo)){S.s=oldS;S.h=oldH;}
}
