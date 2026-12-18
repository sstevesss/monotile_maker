// The fine square grid (phase 15, reviews/15-fine-square-prototype-plan.md and 15-fine-square-step1-plan.md): a grid like the others.
// Each square of the square grid is cut into eight right-angled triangles by its two diagonals and its two middle lines, so straight
// lines run every 45 degrees. Cell corners must stay whole-number lattice points, so the lattice unit is HALF a coarse square's side:
// each 1 x 1 lattice square (a "unit") holds 2 cells, cut by one diagonal whose direction alternates like a checkerboard, so the
// diagonals of every 2 x 2 block of units make an X.
//   Cell [x,y]: x = 2*ux + t, y = uy, (ux,uy) the unit, t = 0|1 the cell of it. The unit's parity par = (ux+uy)&1 says which way its
//   diagonal runs, and the cell's "type" j = 2*par + t (0..3) fixes its neighbours: type is a function of x AND y here
//   (GRID.type(x,y), GRID.steps(x,y) are asked with both, as the callers do).
//     par 0: diagonal (0,0)-(1,1): t=0 {(0,0),(1,0),(1,1)}, t=1 {(0,0),(1,1),(0,1)}
//     par 1: diagonal (1,0)-(0,1): t=0 {(0,0),(1,0),(0,1)}, t=1 {(1,0),(1,1),(0,1)}
//   Vertices: every lattice point. Where both coordinates have the same parity (coarse corners and square middles) 8 cells meet;
//   where they differ (edge middles) 4 meet. Every cell has area 1/2.
// Kinds of repeat (names are unique across grids): qp4 (quarter turns, the square tile of p4), qp4d (quarter turns whose tile starts as a
// square turned 45 degrees: a diamond with its sides along cell diagonals), qp4m (the real square kaleidoscope: tile = the 45-45-90
// triangle (0,0),(N,0),(N,N) between mirrors that all run along cell edges, locked in One tile). Detail N = 16 / 32 / 64 as for
// the square grid; the tiles are scaled so cell counts sit near the square grid's (256 / 1,024 / 4,096): see the groups.
const FINESQ=(()=>{
  // corners of the 4 kinds of cell in a unit at the origin, turned the same way as the other grids' (cross product > 0)
  const C=[[[0,0],[1,0],[1,1]],[[0,0],[1,1],[0,1]],[[0,0],[1,0],[0,1]],[[1,0],[1,1],[0,1]]];
  const cen=C.map(c=>[(c[0][0]+c[1][0]+c[2][0])/3,(c[0][1]+c[1][1]+c[2][1])/3]);
  const typeOf=(x,y)=>(((x>>1)+y)&1)*2+(x&1);
  // neighbours across each of a cell's three edges (edge i runs from corner i to corner i+1), as offsets of [x,y], per type
  const eKey=(a,b)=>(a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1])?a+'|'+b:b+'|'+a);
  const nb=[0,1,2,3].map(j=>{
    const par=j>>1,t=j&1,self=C[j].map(p=>[p[0]+par,p[1]]);   // a unit of that parity: (par,0)
    return [0,1,2].map(i=>{
      const k=eKey(self[i],self[(i+1)%3]);
      for(let da=-1;da<=1;da++)for(let db=-1;db<=1;db++)for(let t2=0;t2<2;t2++){
        if(!da&&!db&&t2===t)continue;
        const ux=par+da,uy=db,c=C[2*((ux+uy)&1)+t2].map(p=>[p[0]+ux,p[1]+uy]);
        for(let e=0;e<3;e++)if(eKey(c[e],c[(e+1)%3])===k)return [2*da+t2-t,db];
      }
      throw new Error('fine square grid: a cell has no neighbour across an edge');
    });
  });
  // the cells round a vertex, in order round it, and its neighbouring vertices: the same for every vertex of one parity class
  // (vx&1, vy&1). Entries are [dux,duy,t] (the cell is x = 2*(vx+dux)+t, y = vy+duy) and [dx,dy].
  const aroundAt=[],nbrAt=[];
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){
    const list=[];
    for(let da=-1;da<=0;da++)for(let db=-1;db<=0;db++)for(let t=0;t<2;t++){
      const ux=a+da,uy=b+db,c=C[2*((ux+uy)&1)+t].map(p=>[p[0]+ux-a,p[1]+uy-b]);
      if(!c.some(p=>!p[0]&&!p[1]))continue;
      const m=[(c[0][0]+c[1][0]+c[2][0])/3,(c[0][1]+c[1][1]+c[2][1])/3];
      list.push({da,db,t,ang:Math.atan2(m[1],m[0]),c});
    }
    list.sort((p,q)=>p.ang-q.ang);
    aroundAt[a*2+b]=list.map(e=>[e.da,e.db,e.t]);
    const seen=new Set(),out=[];
    for(const e of list)for(const p of e.c)if((p[0]||p[1])&&!seen.has(p+'')){seen.add(p+'');out.push([p[0],p[1]]);}
    nbrAt[a*2+b]=out;
  }
  // x of the cell under a point (y is floor(py)); no arrays. A point on a diagonal belongs to the cell with t = 1.
  function sqX(px,py){
    const ux=Math.floor(px),uy=Math.floor(py),fx=px-ux,fy=py-uy;
    return 2*ux+(((ux+uy)&1)?(fx+fy<1?0:1):(fx>fy?0:1));
  }
  // barycentric weights of (px,py) in cell [x,y] (every cell has twice-area 1)
  function weights(x,y,px,py){
    const ux=x>>1,c=C[2*((ux+y)&1)+(x&1)],x0=ux+c[0][0],y0=y+c[0][1],
      e1x=c[1][0]-c[0][0],e1y=c[1][1]-c[0][1],e2x=c[2][0]-c[0][0],e2y=c[2][1]-c[0][1],det=e1x*e2y-e1y*e2x,qx=px-x0,qy=py-y0,
      s=(qx*e2y-qy*e2x)/det,t=(e1x*qy-e1y*qx)/det;
    return [1-s-t,s,t];
  }
  const memo=new Map();
  return {
    name:'finesq',
    groups:{
      // qp4: p4's maps (quarter turns about (0,0), half turn, and the repeat 2T). The tile is a T x T square, T = N/sqrt 2, so it has
      // 2T^2 cells (242 / 1,058 / 4,050) where p4 has N^2. Turning points are lattice points: 4-fold ones at (kT,mT) with k+m even,
      // whose two coordinates always have the same parity, so they are always points where 8 cells meet.
      qp4:N=>{const T=Math.round(N/Math.SQRT2);return {W:2*T,H:2*T,ops:[I,[0,1,-1,0,0,0],[-1,0,0,-1,0,0],[0,-1,1,0,0,0]],T};},
      // qp4d: the same kind of repeat on the lattice turned 45 degrees, so the tile can be a diamond with side vector (p,p) (area 2p^2,
      // 4p^2 cells = 256 / 1,024 / 4,096). Quarter turns about (p,0) (p is even, so it has 8 cells), plus the slide (2p,2p); the repeat
      // is axis-aligned 4p x 4p and holds 8 maps. The diamond's sides run along cell diagonals because p is even.
      qp4d:N=>{const p=2*Math.round(N/4),W=4*p,Gr={W,H:W,ops:closure(W,W,[[0,1,-1,0,p,-p],[1,0,0,1,2*p,2*p]]),p};
        // colours: the diamonds sit on a turned square lattice (steps (p,p) and (-p,p)); each copy is coloured by the parity of its
        // place in it (a 2 x 2 pattern), so copies that touch, even at a corner, never match (the repeat holds 8 diamonds: even in both)
        Gr.paint4=Gr.ops.map(o=>{const c=ap(o,p,p),i=Math.round((c[0]+c[1]-2*p)/(2*p)),j=Math.round((c[1]-c[0])/(2*p));return mod(i,2)+2*mod(j,2);});
        return Gr;},
      // qp4m: the real square kaleidoscope. Mirrors on the sides of the triangle (0,0),(N,0),(N,N): y = 0, x = N (grid lines) and y = x
      // (a line of cell diagonals), so every mirror runs along cell edges; N*N cells (256 / 1,024 / 4,096). The repeat is 2N x 2N with
      // the eight maps of the square's symmetry about the origin. Locked in One tile. Colours: eight copies meet at a quarter-turn point,
      // so eight colours, by the copy's number: the theme's four and four lighter (Gr.shade, read by colour() in 07).
      qp4m:N=>{const W=2*N,Gr={W,H:W,ops:closure(W,W,[[0,1,-1,0,0,0],[1,0,0,-1,0,0]]),locked:true,L:N};
        Gr.paint4=Gr.ops.map((o,i)=>i);Gr.shade=(list,i)=>mix(list[i-4],255,0.32);
        return Gr;}
    },
    freeAngle:{},
    angle:90,
    sizes:[16,32,64],
    cells:'triangles',
    names:{qp4:['Fine quarter turns','Copies turn a quarter of the way round, like Quarter turns, on a finer grid of squares: edges can run straight in 8 directions (also diagonally)','Whirligig','p4','442'],
      qp4d:['Diamond quarter turns','Copies turn a quarter of the way round, starting from a square turned on its corner: its sides run diagonally and stay crisp. A finer grid of squares','Argyle','p4','442'],
      qp4m:['Fine 8-way kaleidoscope','A small triangle between three mirrors, copied eight ways round each corner point, like a real kaleidoscope. The tile\'s own edges are mirrors, so it stays put with one tile: split it into two tiles to sculpt. A finer grid of squares','Compass rose','p4m','*442']},
    brushUnit:()=>1,
    cellArea:0.5,
    kernel:1,
    // The base cells are the cells of the starting shape (every cell whose middle is inside it, in rows): one from each set of matching
    // cells, because each shape is a fundamental region of its group. Cached per kind and size.
    base(N,Gr){
      const key=Gr.sym+':'+N;
      if(memo.has(key))return memo.get(key);
      const sh=FINESQ.start(Gr),out=[],[u0,u1,v0,v1]=sh.box;
      for(let uy=v0;uy<v1;uy++)for(let ux=u0;ux<u1;ux++)for(let t=0;t<2;t++){
        const x=2*ux+t,c=FINESQ.centre(x,uy);if(sh.inside(c[0],c[1]))out.push([x,uy]);
      }
      memo.set(key,out);return out;
    },
    start(Gr){
      if(Gr.sym==='qp4')return {box:[0,Gr.T,0,Gr.T],inside:()=>true};
      if(Gr.sym==='qp4d'){const p=Gr.p;return {box:[0,2*p,0,2*p],inside:(u,v)=>Math.abs(u-p)+Math.abs(v-p)<p,half:u=>u>p};}   // two tiles: cut straight down through the middle point (a grid line)
      if(Gr.sym==='qp4m'){const L=Gr.L,c=Math.round(L*Math.SQRT1_2);return {box:[0,L,0,L],inside:(u,v)=>v>0&&v<u&&u<L,half:u=>u>c};}   // two tiles: cut along the grid line x = 0.7 L, so both halves are whole
      return null;
    },
    centre(x,y){const j=typeOf(x,y);return [(x>>1)+cen[j][0],y+cen[j][1]];},
    cellAt(px,py){return [sqX(px,py),Math.floor(py)];},
    key(px,py){return sqX(px,py)+','+Math.floor(py);},
    id(px,py){return sqX(px,py)*65536+Math.floor(py);},
    ownerAt(px,py){return owner(sqX(px,py),Math.floor(py));},
    // the two cells of the lattice unit square [ux,ux+1) x [uy,uy+1)
    inUnit(ux,uy){return [[2*ux,uy],[2*ux+1,uy]];},
    slots:(W,H)=>2*W*H,
    wrap(x,y,W,H){const ux=x>>1,m=Math.floor(ux/W),n=Math.floor(y/H);return [m,n,((y-n*H)*W+(ux-m*W))*2+(x&1)];},
    lookupFor(W,H,table){
      return (x,y)=>{const ux=x>>1,m=Math.floor(ux/W),n=Math.floor(y/H),e=table[((y-n*H)*W+(ux-m*W))*2+(x&1)];
        return {k:e.k,g:comp([1,0,0,1,m*W,n*H],e.g)};};
    },
    steps:(x,y)=>nb[typeOf(x,y)],
    types:[0,1,2,3],type:typeOf,
    near(M,R,reach,type){
      const out=[],par=type>>1,t0=type&1,c0=cen[type],unit=Math.sqrt(Math.abs(M.a*M.d-M.b*M.c))||1,cu=Math.min(reach,Math.ceil(R/unit)+1);
      for(let db=-cu;db<=cu;db++)for(let da=-cu;da<=cu;da++)for(let t=0;t<2;t++){
        const j=2*((par+da+db)&1)+t,d=dist(M,da+cen[j][0]-c0[0],db+cen[j][1]-c0[1]);
        if(d<=R)out.push([2*da+t-t0,db,d]);
      }
      return out;
    },
    // edges in the same turning direction as the other grids', so outline areas come out positive
    boundary(x,y,mine,add){
      const ux=x>>1,c=C[2*((ux+y)&1)+(x&1)],n=nb[typeOf(x,y)];
      for(let i=0;i<3;i++)if(!mine(x+n[i][0],y+n[i][1])){const a=c[i],b=c[(i+1)%3];add([ux+a[0],y+a[1]],[ux+b[0],y+b[1]]);}
    },
    // 4 or 8 cells, in order round the vertex
    around(vx,vy){return aroundAt[(vx&1)*2+(vy&1)].map(([da,db,t])=>[2*(vx+da)+t,vy+db]);},
    corners(x,y){const ux=x>>1,c=C[2*((ux+y)&1)+(x&1)];return [[ux+c[0][0],y+c[0][1]],[ux+c[1][0],y+c[1][1]],[ux+c[2][0],y+c[2][1]]];},
    // the neighbouring vertices along cell edges: 8 at a vertex where 8 cells meet, 4 where 4 meet
    vertexNb(vx,vy){return nbrAt[(vx&1)*2+(vy&1)];},
    vertexSteps:[[1,0],[-1,0],[0,1],[0,-1]],
    clamp(x,y,px,py){
      let [a,b,c]=weights(x,y,px,py);
      a=Math.max(0,a);b=Math.max(0,b);c=Math.max(0,c);const s=a+b+c;a/=s;b/=s;c/=s;
      // a little towards the middle, so the point is strictly inside
      a=1/3+(a-1/3)*0.998;b=1/3+(b-1/3)*0.998;c=1/3+(c-1/3)*0.998;
      const ux=x>>1,k=C[2*((ux+y)&1)+(x&1)];
      return [ux+k[0][0]*a+k[1][0]*b+k[2][0]*c,y+k[0][1]*a+k[1][1]*b+k[2][1]*c];
    },
    // pixels whose centres fall in this cell (decided by sqX, so every pixel belongs to exactly one cell), blended between its corners
    raster(x,y,k,off,vals,emit){
      const ux=x>>1,c=C[2*((ux+y)&1)+(x&1)],[A,B,Cc]=vals,
        x0=ux+c[0][0],y0=y+c[0][1],e1x=c[1][0]-c[0][0],e1y=c[1][1]-c[0][1],e2x=c[2][0]-c[0][0],e2y=c[2][1]-c[0][1],det=e1x*e2y-e1y*e2x;
      for(let Y=Math.max(0,Math.ceil((y+off)*k-0.5));Y<Math.min(L,(y+1+off)*k-0.5);Y++)
        for(let X=Math.max(0,Math.ceil((ux+off)*k-0.5));X<Math.min(L,(ux+1+off)*k-0.5);X++){
          const u=(X+0.5)/k-off,v=(Y+0.5)/k-off;
          if(sqX(u,v)!==x||Math.floor(v)!==y)continue;
          const qx=u-x0,qy=v-y0,s=(qx*e2y-qy*e2x)/det,t=(e1x*qy-e1y*qx)/det,a=1-s-t;
          emit(X,Y,u,v,A[0]*a+B[0]*s+Cc[0]*t,A[1]*a+B[1]*s+Cc[1]*t);
        }
    },
    blend(x,y,px,py,vals){
      const [a,s,t]=weights(x,y,px,py),[A,B,Cc]=vals;
      return [A[0]*a+B[0]*s+Cc[0]*t,A[1]*a+B[1]*s+Cc[1]*t];
    },
    basis:SQUARE.basis
  };
})();
GRIDS.push(FINESQ);
// the hidden kind-of-repeat menu must know the new kinds (menus set by value)
for(const v of ['qp4','qp4d','qp4m'])$('sym').append(new Option(FINESQ.names[v][0],v));
