// The fine triangle grid (phase 13, reviews/13-fine-grid-prototype-plan.md and 13-fine-grid-step1-plan.md): a grid like the others.
// Each triangle of the triangle grid is cut into six along its three medians (the 30-60-90 triangles of the "kisrhombille"
// tiling). Cell corners must stay whole-number lattice points, so the lattice unit is 1/6 of a coarse triangle's side:
// one coarse unit rhombus is 6 x 6 lattice units and holds 12 fine cells.
//   Cell [x,y]: x = 12*ux + 6*t + s, y = uy, where (ux,uy) is the coarse unit, t the coarse triangle (0 lower, 1 upper)
//   and s = 0..5 the piece of it (cyclic round its middle). So j = x mod 12 is the cell's "type" (0..11) and the
//   neighbours of a cell are the same offsets for every cell of its type.
//   Vertices (inside a 6 x 6 unit): coarse corners (0,0) (12 cells meet), triangle middles (2,2) and (4,4) (6 meet),
//   edge middles (3,0), (0,3), (3,3) (4 meet). Every cell has the same area (3 lattice units squared).
// Groups fp3 and fp6 use the same matrices as p3 and p6 (they are linear, so scaling the lattice changes nothing).
const FINE=(()=>{
  const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
  // the 12 cells of unit (0,0): corners in lattice units, turned the same way as the other grids' (cross product > 0)
  const piece=(V,M,G)=>((M[0]-V[0])*(G[1]-V[1])-(M[1]-V[1])*(G[0]-V[0])>0?[V,M,G]:[V,G,M]);
  const cells=[];
  for(const [A,B,C,G] of [[[0,0],[6,0],[0,6],[2,2]],[[6,0],[6,6],[0,6],[4,4]]]){
    const AB=mid(A,B),BC=mid(B,C),CA=mid(C,A);
    // the order matches the rank table in fineX: (corner, edge middle) round the middle
    for(const [V,M] of [[A,AB],[B,AB],[B,BC],[C,BC],[C,CA],[A,CA]])cells.push(piece(V,M,G));
  }
  const cen=cells.map(c=>[(c[0][0]+c[1][0]+c[2][0])/3,(c[0][1]+c[1][1]+c[2][1])/3]);
  // neighbours across each of the three edges (edge i runs from corner i to corner i+1), as index offsets
  const eKey=(a,b)=>(a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1])?a+'|'+b:b+'|'+a);
  const byEdge=new Map();
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)cells.forEach((c,j)=>{
    for(let i=0;i<3;i++){const a=[c[i][0]+6*dx,c[i][1]+6*dy],b=[c[(i+1)%3][0]+6*dx,c[(i+1)%3][1]+6*dy],k=eKey(a,b);
      if(!byEdge.has(k))byEdge.set(k,[]);byEdge.get(k).push([dx,dy,j]);}
  });
  const nb=cells.map((c,j)=>[0,1,2].map(i=>{
    const a=c[i],b=c[(i+1)%3],hit=byEdge.get(eKey(a,b)).find(([dx,dy,j2])=>dx||dy||j2!==j);
    return [12*hit[0]+hit[2]-j,hit[1]];}));
  // which cells meet at each vertex of a unit, in order round it; also its neighbouring vertices along cell edges
  const flat=(u,v)=>[u+v/2,v*Math.sqrt(3)/2];
  const aroundAt=new Array(36).fill(null),nbrAt=new Array(36).fill(null);
  for(let a=0;a<6;a++)for(let b=0;b<6;b++){
    const list=[];
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)cells.forEach((c,j)=>{
      if(c.some(p=>p[0]+6*dx===a&&p[1]+6*dy===b)){
        const [X,Y]=flat(cen[j][0]+6*dx-a,cen[j][1]+6*dy-b);list.push({dx,dy,j,ang:Math.atan2(Y,X),c:c.map(p=>[p[0]+6*dx-a,p[1]+6*dy-b])});}
    });
    if(!list.length)continue;
    list.sort((p,q)=>p.ang-q.ang);
    aroundAt[a*6+b]=list.map(e=>[12*e.dx+e.j,e.dy]);
    const seen=new Set(),out=[];
    for(const e of list)for(const p of e.c)if((p[0]||p[1])&&!seen.has(p+'')){seen.add(p+'');out.push([p[0],p[1]]);}
    nbrAt[a*6+b]=out;
  }
  // lattice-unit squares [a,a+1) x [b,b+1) of the unit and every cell that overlaps each (cells of the neighbouring units too:
  // a cell is up to 3 units across). Overlap = interiors meet, found by the separating-axis test (affine maps keep it true).
  const inAt=Array.from({length:36},()=>[]);
  for(let a=0;a<6;a++)for(let b=0;b<6;b++)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)cells.forEach((c,j)=>{
    const P=c.map(p=>[p[0]+6*dx,p[1]+6*dy]);
    if(Math.max(...P.map(p=>p[0]))<=a||Math.min(...P.map(p=>p[0]))>=a+1||Math.max(...P.map(p=>p[1]))<=b||Math.min(...P.map(p=>p[1]))>=b+1)return;
    for(let i=0;i<3;i++){const p=P[i],q=P[(i+1)%3];
      if([[a,b],[a+1,b],[a,b+1],[a+1,b+1]].every(r=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])<=0))return;}
    inAt[a*6+b].push([12*dx+j,dy]);
  });
  // the cell number j and its corner offsets, for the hot loops
  const mod12=x=>x-12*Math.floor(x/12);
  // x of the cell under a point (y is floor(py/6)); no arrays
  function fineX(px,py){
    const ux=Math.floor(px/6),lx=px-6*ux,ly=py-6*Math.floor(py/6);
    let a,b,c,t;
    if(lx+ly<6){t=0;a=6-lx-ly;b=lx;c=ly;}else{t=6;a=6-ly;b=lx+ly-6;c=6-lx;}
    return 12*ux+t+(a>b?(b>c?0:(a>c?5:4)):(a>c?1:(b>c?2:3)));
  }
  // barycentric weights of (px,py) in cell [x,y]; every cell has twice-area 6
  function weights(x,y,px,py){
    const j=mod12(x),c=cells[j],bx=6*((x-j)/12),by=6*y,x0=bx+c[0][0],y0=by+c[0][1],
      e1x=c[1][0]-c[0][0],e1y=c[1][1]-c[0][1],e2x=c[2][0]-c[0][0],e2y=c[2][1]-c[0][1],det=e1x*e2y-e1y*e2x,qx=px-x0,qy=py-y0,
      s=(qx*e2y-qy*e2x)/det,t=(e1x*qy-e1y*qx)/det;
    return [1-s-t,s,t];
  }
  const slotsOf=(W,H)=>12*(W/6)*(H/6);
  const base=new Map();
  return {
    name:'fine',
    groups:{
      fp3:T=>({W:T,H:T,ops:[I,R3,R3b]}),
      // W is the nearest multiple of 36 to 4T/3, so the third-turn point (W/3,W/3) and the sides of the starting shape
      // lie on coarse grid lines (a repeat of 120 would put them in the middle of cells)
      fp6:T=>{const W=36*Math.round(T/27);return {W,H:W,ops:R6s};},
      // fp31m: the triangle grid's p31m on the fine grid, repeating over the same length as fp6 (a multiple of 36, so the third-turn
      // points and the mirrors lie on coarse grid lines). Mirrors only along edges, so it can be sculpted.
      fp31m:T=>{const W=36*Math.round(T/27);return {W,H:W,ops:[I,R3,R3b,MX,comp(MX,R3),comp(MX,R3b)]};},
      // phase 13 step 2. fp6m: the real six-way kaleidoscope. The tile is the 30-60-90 triangle (0,0),(3k,0),(2k,2k) between
      // three mirrors (a sixth-turn point, a third-turn point, a half-turn point), k*k cells, half as many as fp6's tile (the tile has to stay near the middle of the view).
      // Every mirror of the group runs along cell edges, so (unlike the triangle grid's p6m) none needs to act on paint only.
      // Locked in One tile. Colours: twelve copies meet at the sixth-turn point, so copies that touch (even at a corner) can only all
      // differ with twelve colours: the theme's four, four lighter and four darker (Gr.shade, read by colour() in 07).
      // A copy's number is its turn (0-5), plus 6 when mirrored.
      fp6m:T=>{const k=6*Math.round(T/27),W=6*k,Gr={W,H:W,ops:closure(W,W,[R6,MX]),locked:true},same=(o,r)=>r[0]===o[0]&&r[1]===o[1]&&r[2]===o[2]&&r[3]===o[3];
        Gr.paint4=Gr.ops.map(o=>{const m=o[0]*o[3]-o[1]*o[2]<0;return R6s.findIndex(r=>same(o,m?comp(MX,r):r))+(m?6:0);});
        Gr.shade=(list,i)=>i<8?mix(list[i-4],255,0.32):mix(list[i-8],0,0.32);
        return Gr;}
    },
    freeAngle:{},
    angle:60,
    sizes:[54,90,180],
    cells:'triangles',
    names:{fp3:['Fine third turns','Copies turn a third of the way round. A finer grid of triangles: edges can run straight in 12 directions','Whorl','p3','333'],
      fp6:['Fine sixth turns','Copies turn a sixth of the way round. A finer grid of triangles: edges can run straight in 12 directions','Cogwheel','p6','632'],
      fp31m:['Fine third turns + mirrors','Three copies turn round the middle of a mirror triangle; the edges along the mirrors stay straight. A finer grid of triangles','Shamrock','p31m','3*3'],
      fp6m:['Fine 12-way kaleidoscope','A small triangle between three mirrors, copied twelve ways round each point, like a real kaleidoscope. The tile stays a triangle: paint it, or split it into two tiles. A finer grid of triangles','Mandala','p6m','*632','Fine six-way kaleidoscope']},
    brushUnit:N=>{const i=FINE.sizes.indexOf(N);return i<0?2.5:N/TRIANGLE.sizes[i];},   // lattice units per plain-triangle lattice unit at the same Detail
    cellArea:3,
    kernel:Math.sqrt(6),   // a cell is about this many lattice units across (smoothing and brushes count in cells)
    pad:48,                // how far (in cell numbers) smoothing looks beyond the tile's cells
    // One cell from each set of matching cells: the nearest to a point near the middle of the screen (as the triangle grid does),
    // looked for in a window of 0.7 repeats round it (enough to hold the nearest member of every set).
    base(N,Gr){
      const memo=N+':'+Gr.ops.length+':'+Gr.W+':'+Gr.H;
      if(base.has(memo))return base.get(memo);
      const W=Gr.W,H=Gr.H,want=slotsOf(W,H)/Gr.ops.length,c=[N/2+0.0123,N/2+0.0371],cand=[];
      const u0=Math.floor((c[0]-0.7*W)/6),u1=Math.ceil((c[0]+0.7*W)/6),v0=Math.floor((c[1]-0.7*H)/6),v1=Math.ceil((c[1]+0.7*H)/6);
      for(let uy=v0;uy<v1;uy++)for(let ux=u0;ux<u1;ux++)for(let j=0;j<12;j++){
        const x=12*ux+j,dx=6*ux+cen[j][0]-c[0],dy=6*uy+cen[j][1]-c[1];cand.push([dx*dx+dy*dy+dx*dy,x,uy]);
      }
      cand.sort((a,b)=>a[0]-b[0]||a[2]-b[2]||a[1]-b[1]);
      const taken=new Set(),out=[];
      for(const [,x,y] of cand){
        let key=Infinity;
        for(const op of Gr.ops){
          const [px,py]=ap(op,...FINE.centre(x,y)),m=Math.floor(px/W),n=Math.floor(py/H),q=FINE.cellAt(px-m*W,py-n*H);
          key=Math.min(key,FINE.wrap(q[0],q[1],W,H)[2]);
        }
        if(taken.has(key))continue;
        taken.add(key);out.push([x,y]);if(out.length===want)break;
      }
      out.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
      base.set(memo,out);return out;
    },
    // Same shapes as the triangle grid's, scaled: fp3 a regular hexagon of side W/3 centred at (W/3,0), fp6 the four-sided
    // (0,0),(r,0),(r,r),(0,2r). Their sides run along coarse grid lines because W/3 is a multiple of 6 at every size.
    start(Gr){
      const r=Gr.W/3;
      if(Gr.sym==='fp3')return {box:[0,2*r,-r,r],inside:(u,v)=>Math.max(Math.abs(u-r),Math.abs(v),Math.abs(u-r+v))<r,half:(u,v)=>v>0};   // two tiles: the hexagon cut through two opposite corners (the middle is a point 12 cells meet at, so the cut runs along cell edges)
      if(Gr.sym==='fp6')return {box:[0,r,0,2*r],inside:(u,v)=>u<r&&u+v<2*r,half:(u,v)=>u+2*v>2*r};   // two tiles: cut straight across from the middle of the long side, at right angles to it (a line of cell edges; both halves get half the cells)
      if(Gr.sym==='fp31m')return {box:[0,2*r,0,r],inside:(u,v)=>v<r&&u+v<2*r};
      if(Gr.sym==='fp6m'){const k=Gr.W/6;return {box:[0,3*k,0,2*k],inside:(u,v)=>v>0&&v<u&&2*u+v<6*k,half:(u)=>u>6*Math.round(k/4)};}   // two tiles: cut along a coarse grid line, so no cell is left on its own
      return null;
    },
    centre(x,y){const j=mod12(x);return [6*((x-j)/12)+cen[j][0],6*y+cen[j][1]];},
    cellAt(px,py){return [fineX(px,py),Math.floor(py/6)];},
    key(px,py){return fineX(px,py)+','+Math.floor(py/6);},
    id(px,py){return fineX(px,py)*65536+Math.floor(py/6);},
    ownerAt(px,py){return owner(fineX(px,py),Math.floor(py/6));},
    // the cells that overlap the lattice unit square [ux,ux+1) x [uy,uy+1) (several, and a cell may appear for more than one unit)
    inUnit(ux,uy){
      const cx=Math.floor(ux/6),cy=Math.floor(uy/6);
      return inAt[(ux-6*cx)*6+(uy-6*cy)].map(([dx,dy])=>[12*cx+dx,cy+dy]);
    },
    slots:slotsOf,
    wrap(x,y,W,H){const j=mod12(x),ux=(x-j)/12,Wc=W/6,Hc=H/6,m=Math.floor(ux/Wc),n=Math.floor(y/Hc);return [m,n,((y-n*Hc)*Wc+(ux-m*Wc))*12+j];},
    lookupFor(W,H,table){
      const Wc=W/6,Hc=H/6;
      return (x,y)=>{const j=x-12*Math.floor(x/12),ux=(x-j)/12,m=Math.floor(ux/Wc),n=Math.floor(y/Hc),e=table[((y-n*Hc)*Wc+(ux-m*Wc))*12+j];
        return {k:e.k,g:comp([1,0,0,1,m*W,n*H],e.g)};};
    },
    steps:x=>nb[x-12*Math.floor(x/12)],
    types:[0,1,2,3,4,5,6,7,8,9,10,11],type:x=>x-12*Math.floor(x/12),
    near(M,R,reach,type){
      const out=[],cu=Math.ceil(reach/6)+1,cx0=cen[type][0],cy0=cen[type][1];
      for(let uy=-cu;uy<=cu;uy++)for(let ux=-cu;ux<=cu;ux++)for(let j=0;j<12;j++){
        const d=dist(M,6*ux+cen[j][0]-cx0,6*uy+cen[j][1]-cy0);if(d<=R)out.push([12*ux+j-type,uy,d]);
      }
      return out;
    },
    // edges in the same turning direction as the other grids', so outline areas come out positive
    boundary(x,y,mine,add){
      const j=mod12(x),c=cells[j],bx=6*((x-j)/12),by=6*y,n=nb[j];
      for(let i=0;i<3;i++)if(!mine(x+n[i][0],y+n[i][1])){const a=c[i],b=c[(i+1)%3];add([bx+a[0],by+a[1]],[bx+b[0],by+b[1]]);}
    },
    // 4, 6 or 12 cells, in order round the vertex
    around(vx,vy){
      const cx=Math.floor(vx/6),cy=Math.floor(vy/6),l=aroundAt[(vx-6*cx)*6+(vy-6*cy)];
      return l?l.map(([dx,dy])=>[12*cx+dx,cy+dy]):[];
    },
    corners(x,y){const j=mod12(x),c=cells[j],bx=6*((x-j)/12),by=6*y;return [[bx+c[0][0],by+c[0][1]],[bx+c[1][0],by+c[1][1]],[bx+c[2][0],by+c[2][1]]];},
    // neighbouring vertices along cell edges differ from vertex to vertex here (4, 6 or 12 cells meet): ask the vertex
    vertexNb(vx,vy){const cx=Math.floor(vx/6),cy=Math.floor(vy/6);return nbrAt[(vx-6*cx)*6+(vy-6*cy)]||[];},
    vertexSteps:[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],
    clamp(x,y,px,py){
      let [a,b,c]=weights(x,y,px,py);
      a=Math.max(0,a);b=Math.max(0,b);c=Math.max(0,c);const s=a+b+c;a/=s;b/=s;c/=s;
      // a little towards the middle, so the point is strictly inside
      a=1/3+(a-1/3)*0.998;b=1/3+(b-1/3)*0.998;c=1/3+(c-1/3)*0.998;
      const j=mod12(x),k=cells[j],bx=6*((x-j)/12),by=6*y;
      return [bx+k[0][0]*a+k[1][0]*b+k[2][0]*c,by+k[0][1]*a+k[1][1]*b+k[2][1]*c];
    },
    // pixels whose centres fall in this cell (decided by fineX, so every pixel belongs to exactly one cell), blended between its corners
    raster(x,y,k,off,vals,emit){
      const j=mod12(x),c=cells[j],bx=6*((x-j)/12),by=6*y,[A,B,C]=vals,
        x0=bx+c[0][0],y0=by+c[0][1],e1x=c[1][0]-c[0][0],e1y=c[1][1]-c[0][1],e2x=c[2][0]-c[0][0],e2y=c[2][1]-c[0][1],det=e1x*e2y-e1y*e2x;
      const lo=[Math.min(c[0][0],c[1][0],c[2][0]),Math.min(c[0][1],c[1][1],c[2][1])],hi=[Math.max(c[0][0],c[1][0],c[2][0]),Math.max(c[0][1],c[1][1],c[2][1])];
      for(let Y=Math.max(0,Math.ceil((by+lo[1]+off)*k-0.5));Y<Math.min(L,(by+hi[1]+off)*k-0.5);Y++)
        for(let X=Math.max(0,Math.ceil((bx+lo[0]+off)*k-0.5));X<Math.min(L,(bx+hi[0]+off)*k-0.5);X++){
          const u=(X+0.5)/k-off,v=(Y+0.5)/k-off;
          if(fineX(u,v)!==x||Math.floor(v/6)!==y)continue;
          const qx=u-x0,qy=v-y0,s=(qx*e2y-qy*e2x)/det,t=(e1x*qy-e1y*qx)/det,a=1-s-t;
          emit(X,Y,u,v,A[0]*a+B[0]*s+C[0]*t,A[1]*a+B[1]*s+C[1]*t);
        }
    },
    blend(x,y,px,py,vals){
      const [a,s,t]=weights(x,y,px,py),[A,B,C]=vals;
      return [A[0]*a+B[0]*s+C[0]*t,A[1]*a+B[1]*s+C[1]*t];
    },
    basis:SQUARE.basis
  };
})();
GRIDS.push(FINE);
// the hidden kind-of-repeat menu must know the two new kinds (menus set by value)
for(const v of ['fp3','fp6','fp31m','fp6m'])$('sym').append(new Option(FINE.names[v][0],v));
