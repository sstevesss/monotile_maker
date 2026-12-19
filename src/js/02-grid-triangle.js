// The triangle grid. The lattice is sheared to 60 degrees and each unit rhombus is cut along its
// short diagonal, from (1,0) to (0,1), into two equilateral triangles:
//   type 0 ("lower"): corners (ux,uy), (ux+1,uy), (ux,uy+1)        centre (ux+1/3, uy+1/3)
//   type 1 ("upper"): corners (ux+1,uy), (ux+1,uy+1), (ux,uy+1)    centre (ux+2/3, uy+2/3)
// Cell [x,y] is the triangle of type x&1 in unit (x>>1, y). Six triangles meet at every vertex.
// Third turns: R3 maps the lattice direction (1,0) to (-1,1) and (0,1) to (-1,0), a 120-degree turn
// about the origin when the lattice is drawn at 60 degrees. R6 is a 60-degree turn (R6 twice = R3).
// MX mirrors in the line along (1,0), which runs along triangle edges. With a repeat length divisible
// by 6, every turning point is a vertex and every mirror runs along edges, so no triangle is turned or
// mirrored onto itself. p6m needs mirrors through the middles of triangles, which would cut cells in half,
// so this grid cannot offer it. p3m1's smallest repeat is turned 30 degrees, but a repeat three times as long
// (3t x 3t, t the side of its mirror triangle) is a plain W x H repeat: 18 maps (6 turns and mirrors x 3 slides).
const R3=[-1,1,-1,0,0,0],R3b=[0,-1,1,-1,0,0],R6=[0,1,-1,1,0,0],MX=[1,0,1,-1,0,0];
const R6s=[I];for(let i=1;i<6;i++)R6s.push(comp(R6,R6s[i-1]));
// four colours for the hexagon kinds with many maps: the middle of the tile on screen is (2r,r) + m(2r,-r) + n(r,r); colour = m's parity + twice n's
const hexPlan=(Gr,r)=>Gr.ops.map(o=>{const c=ap(o,2*r,r),u=c[0]/r-2,v=c[1]/r-1;return mod(Math.round((u-v)/3),2)+2*mod(Math.round((u+2*v)/3),2);});
const TRI_STEPS=[[[1,0],[-1,0],[1,-1]],[[-1,0],[1,0],[-1,1]]];
const triBase=new Map();
const TRIANGLE={
  name:'triangle',
  // six-member groups repeat over 4/3 of the length, so their tiles have about as many cells as p3's
  groups:{
    p3:T=>({W:T,H:T,ops:[I,R3,R3b]}),
    p6:T=>({W:T*4/3,H:T*4/3,ops:R6s}),
    // phase 14: the hexagon kinds with no turning round the middle. r = T/3 is the side of the starting hexagon (centre (r,0));
    // the hexagons' centres form the lattice spanned by a=(2r,-r) and b=(r,r) (a+b=(3r,0), 2b-a=(0,3r)).
    //   tp1 Slide: every copy is a plain slide, the three slides inside the repeat are (0,0), (r,r), (2r,2r).
    //   tp2 Half turns: a half turn x -> (3r,r)-x moves the hexagon at (r,0) to (r,0)+b; with the slide a (and 2b) that is the group
    //     of index 2 in the centres lattice. Its turning points are the middles of sides only (centre + a half-sum of two centres),
    //     never a corner and never the middle of a hexagon or of a triangle. W x H = 2T x T holds 6 copies.
    //   tpg Flip-slides: MX in the grid line v = r/2, then a slide of 3r/2 along it, x -> (u+v+r, r-v): the hexagon at (r,0) goes to
    //     (r,0)+b. With the slide a-b=(r,-2r) that is the group (a glide has no fixed point); W x H = T x 2T holds 6 copies.
    tp1:T=>{const r=T/3;return {W:T,H:T,ops:[I,[1,0,0,1,r,r],[1,0,0,1,2*r,2*r]]};},
    tp2:T=>{const r=T/3;return {W:2*T,H:T,ops:closure(2*T,T,[[1,0,0,1,2*r,-r],[-1,0,0,-1,3*r,r]])};},
    tpg:T=>{const r=T/3;return {W:T,H:2*T,ops:closure(T,2*T,[[1,0,1,-1,r,r],[1,0,0,1,r,-2*r]])};},
    //   tpgg Flip-slides both ways (phase 17): the half turn x -> (0,r)-x, the glide along the grid lines (u,v) -> (u+v,3r-v) and the slides
    //     (3r,0), (-2r,4r); the glide across the grid lines (u,v) -> (r-u-v,2r+v) is a product. Every map is whole-number, so triangles go to triangles.
    //     W x H = T x 4T holds 12 copies (6 flipped, 3 half turns). Sides: sector 0 with 4 (glide along), 2 with 5 (glide across), 1 and 3 turn onto themselves.
    //     Colours: a 2 x 2 plan on the hexagons' own lattice (hexPlan): touching tiles differ, and so do the two at the ends of any side, which a push can bring together.
    //     One repeat to the right (a+b) changes both halves of the plan, so every other one swaps colours 0-3 and 1-2 (paintX, read by colour()).
    tpgg:T=>{const r=T/3,Gr={W:T,H:4*T,ops:closure(T,4*T,[[-1,0,0,-1,0,r],[1,0,1,-1,0,3*r],[1,0,0,1,-2*r,4*r]])};
      Gr.paint4=hexPlan(Gr,r);Gr.paintX=3;return Gr;},
    //   tpgg2 Busy bee (phase 17): one pair of sides slides, the other two kinds of side are flipped or turned: half turn x -> (3r,r)-x, glide (u,v) -> (u+v+3r, -v), slide (-r,2r); W x H = 2T x 4T holds 24 copies (12 flipped, 6 half turns). Same colours as tpgg.
    tpgg2:T=>{const r=T/3,Gr={W:2*T,H:4*T,ops:closure(2*T,4*T,[[-1,0,0,-1,3*r,r],[1,0,1,-1,3*r,0],[1,0,0,1,-r,2*r]])};
      Gr.paint4=hexPlan(Gr,r);return Gr;},
    p31m:T=>({W:T*4/3,H:T*4/3,ops:[I,R3,R3b,MX,comp(MX,R3),comp(MX,R3b)]}),
    // phase 9e. p3m1: the triangle (0,0),(t,0),(0,t) between three mirrors, t = 5/6 of the detail size so the tile
    // has about as many cells as p3's. Locked in One tile. Colours: mirrored copies (pointing down) share the fourth
    // colour; the upright ones get three colours so that no two meeting at a corner match.
    p3m1:T=>{const t=T*5/6,W=3*t,Gr={W,H:W,ops:closure(W,W,[MX,[-1,1,0,1,0,0],[1,0,0,1,t,t],[1,0,0,1,-t,2*t]]),locked:true};
      Gr.paint4=Gr.ops.map(o=>{if(o[0]*o[3]-o[1]*o[2]<0)return 3;const p=ap(o,t/3,t/3);return mod(Math.floor(p[0]/t)+2*Math.floor(p[1]/t),3);});
      return Gr;},
    // phase 9f. p6m: the Triangle kaleidoscope tile with three more mirrors through its middle (its six turns and
    // mirrors), which only act on paint. One tile only (with two tiles it becomes p3m1).
    p6m:T=>{const t=T*5/6;return Object.assign(TRIANGLE.groups.p3m1(T),{inner:closure(1e9,1e9,[[-1,1,-1,0,t,0],[0,1,1,0,0,0]]),
      innerAt:[t/3,t/3],innerLines:[[[0,0],[t/2,t/2]],[[t,0],[0,t/2]],[[0,t],[t/2,0]]],plain:'p3m1'});}
  },
  freeAngle:{},
  angle:60,
  sizes:[18,36,72],
  cells:'triangles',
  names:{tp1:['Hexagon slides','Copies of a hexagon only slide, never turn: each pair of opposite sides can be shaped on its own. Uses a grid of triangles. Evgraf Fedorov showed in 1891 that a tile copied only by slides is a parallelogram or a hexagon like this one','Fedorov','p1','o','Hexagon slide Honeycomb'],
    tp2:['Hexagon half turns','Copies of a hexagon turn half way round about the middle of a side. Uses a grid of triangles','Waggle','p2','2222'],
    tpg:['Hexagon flip-slides','Copies of a hexagon are flipped over and slid along a line, row by row. Uses a grid of triangles','Bee line','pg','xx'],
    tpgg:['Hexagon crossed flips','Copies of a hexagon are flipped and slid both ways, and turned upside down. Uses a grid of triangles','Bumble','pgg','22x'],
    tpgg2:['Hexagon flips + half turns','Copies of a hexagon slide one way, and are flipped or turned upside down the other way. Uses a grid of triangles','Busy bee','pgg','22x'],
    p3:['Third turns','Copies turn a third of the way round, three around each turning point. Uses a grid of triangles','Triskelion','p3','333'],
    p6:['Sixth turns','Copies turn a sixth of the way round, six around each turning point. Uses a grid of triangles','Pinwheel','p6','632'],
    p31m:['Third turns + mirrors','Three copies turn round the middle of a mirror triangle; the edges along the mirrors stay straight. Uses a grid of triangles','Clover','p31m','3*3'],
    p3m1:['6-way kaleidoscope','Copies are mirrored across every edge of a triangle, six copies meet round each point, like a kaleidoscope. The tile stays a triangle: paint it, or split it into two tiles. Uses a grid of triangles','Prism','p3m1','*333','Triangle kaleidoscope'],
    p6m:['12-way kaleidoscope','A triangle between three mirrors, with three more mirrors through its middle: what you paint is mirrored twelve ways round each point. The tile stays a triangle. Uses a grid of triangles','Snowflake','p6m · paint','*632','Six-way kaleidoscope']},
  brushUnit:()=>1,
  cellArea:0.5,
  // One triangle from each matching set: those nearest a point near the middle of the screen, so the
  // starting tile is a compact six-sided patch. Worked out once per size and group.
  base(N,Gr){
    const memo=N+':'+Gr.ops.length+':'+Gr.W+':'+Gr.H+':'+Gr.ops[1].join(',');   // (tp1 and p3 both have 3 maps on a T x T repeat: the maps tell them apart)
    if(triBase.has(memo))return triBase.get(memo);
    const W=Gr.W,H=Gr.H,want=2*W*H/Gr.ops.length,c=[N/2+0.0123,N/2+0.0371],cand=[];
    for(let uy=-N;uy<2*N;uy++)for(let x=-2*N;x<4*N;x++){
      const [px,py]=TRIANGLE.centre(x,uy),dx=px-c[0],dy=py-c[1];cand.push([dx*dx+dy*dy+dx*dy,x,uy]);
    }
    cand.sort((a,b)=>a[0]-b[0]||a[2]-b[2]||a[1]-b[1]);
    const taken=new Set(),out=[];
    for(const [,x,y] of cand){
      let key=Infinity;
      for(const op of Gr.ops){
        const [px,py]=ap(op,...TRIANGLE.centre(x,y)),m=Math.floor(px/W),n=Math.floor(py/H),q=TRIANGLE.cellAt(px-m*W,py-n*H);
        key=Math.min(key,TRIANGLE.wrap(q[0],q[1],W,H)[2]);
      }
      if(taken.has(key))continue;
      taken.add(key);out.push([x,y]);if(out.length===want)break;
    }
    out.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
    triBase.set(memo,out);return out;
  },
  // The starting tile: a shape with straight edges along grid lines whose copies fill the plane, in lattice
  // coordinates (box: the units [u0,u1) x [v0,v1) it lies in). base() picks which cell of each matching set
  // is stored; this only says where each set's cell sits in the first tile, so saved files are unaffected.
  //   p3:   a regular hexagon of side W/3 centred at (W/3,0); turning points at its corners.
  //   tp1, tp2, tpg, tpgg, tpgg2: the same hexagon, side T/3 (r = N/3, N the Detail).
  //   p6:   (0,0),(r,0),(r,r),(0,2r) with r=W/3: sixth-turn point at the origin, third-turn point at (r,r).
  //   p31m: (0,0),(2r,0),(r,r),(0,r): a third of the triangle between three mirrors, turned about its middle.
  //   p3m1: (0,0),(r,0),(0,r): the mirror triangle itself (r = t).
  start(Gr){
    const r=Gr.W/3;
    if(Gr.sym==='tp1'||Gr.sym==='tp2'||Gr.sym==='tpg'||Gr.sym==='tpgg'||Gr.sym==='tpgg2'){const q=Gr.N/3;return {box:[0,2*q,-q,q],inside:(u,v)=>Math.max(Math.abs(u-q),Math.abs(v),Math.abs(u-q+v))<q};}
    if(Gr.sym==='p3')return {box:[0,2*r,-r,r],inside:(u,v)=>Math.max(Math.abs(u-r),Math.abs(v),Math.abs(u-r+v))<r};
    if(Gr.sym==='p6')return {box:[0,r,0,2*r],inside:(u,v)=>u<r&&u+v<2*r};
    if(Gr.sym==='p31m')return {box:[0,2*r,0,r],inside:(u,v)=>v<r&&u+v<2*r};
    if(Gr.sym==='p3m1'||Gr.sym==='p6m')return {box:[0,r,0,r],inside:(u,v)=>u+v<r};
    return null;
  },
  centre(x,y){const t=x&1,f=t?2/3:1/3;return [(x-t)/2+f,y+f];},
  cellAt(px,py){const ux=Math.floor(px),uy=Math.floor(py);return [2*ux+(px-ux+py-uy>=1?1:0),uy];},
  key(px,py){const ux=Math.floor(px),uy=Math.floor(py);return (2*ux+(px-ux+py-uy>=1?1:0))+','+uy;},
  id(px,py){const ux=Math.floor(px),uy=Math.floor(py);return (2*ux+(px-ux+py-uy>=1?1:0))*65536+uy;},
  ownerAt(px,py){const ux=Math.floor(px),uy=Math.floor(py);return owner(2*ux+(px-ux+py-uy>=1?1:0),uy);},
  inUnit:(ux,uy)=>[[2*ux,uy],[2*ux+1,uy]],
  slots:(W,H)=>2*W*H,
  wrap(x,y,W,H){const t=x&1,ux=(x-t)/2,m=Math.floor(ux/W),n=Math.floor(y/H);return [m,n,((y-n*H)*W+(ux-m*W))*2+t];},
  lookupFor(W,H,table){
    return (x,y)=>{const t=x&1,ux=(x-t)/2,m=Math.floor(ux/W),n=Math.floor(y/H),e=table[((y-n*H)*W+(ux-m*W))*2+t];
      return {k:e.k,g:comp([1,0,0,1,m*W,n*H],e.g)};};
  },
  steps:x=>TRI_STEPS[x&1],
  types:[0,1],type:x=>x&1,
  near(M,R,reach,type){
    const out=[],f0=type?2/3:1/3;
    for(let uy=-reach;uy<=reach;uy++)for(let ux=-reach;ux<=reach;ux++)for(let t=0;t<2;t++){
      const f=(t?2/3:1/3)-f0,d=dist(M,ux+f,uy+f);if(d<=R)out.push([2*ux+t-type,uy,d]);
    }
    return out;
  },
  // edges in the same turning direction as the square grid's, so outline areas come out positive
  boundary(x,y,mine,add){
    const t=x&1,ux=(x-t)/2;
    if(!t){
      if(!mine(x+1,y-1))add([ux,y],[ux+1,y]);
      if(!mine(x+1,y))add([ux+1,y],[ux,y+1]);
      if(!mine(x-1,y))add([ux,y+1],[ux,y]);
    }else{
      if(!mine(x+1,y))add([ux+1,y],[ux+1,y+1]);
      if(!mine(x-1,y+1))add([ux+1,y+1],[ux,y+1]);
      if(!mine(x-1,y))add([ux,y+1],[ux+1,y]);
    }
  },
  around:(vx,vy)=>[[2*vx,vy],[2*vx-1,vy],[2*vx-2,vy],[2*vx-1,vy-1],[2*vx,vy-1],[2*vx+1,vy-1]],
  corners(x,y){const t=x&1,ux=(x-t)/2;return t?[[ux+1,y],[ux+1,y+1],[ux,y+1]]:[[ux,y],[ux+1,y],[ux,y+1]];},
  vertexSteps:[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]],
  clamp(x,y,px,py){
    const t=x&1,ux=(x-t)/2;let p=px-ux,q=py-y;
    if(t){p=1-p;q=1-q;}
    p=Math.max(0,p);q=Math.max(0,q);const s=p+q;if(s>1){p/=s;q/=s;}
    // a little towards the centre, so the point is strictly inside
    p=1/3+(p-1/3)*0.998;q=1/3+(q-1/3)*0.998;
    if(t){p=1-p;q=1-q;}
    return [ux+p,y+q];
  },
  // like the square version, but only pixels whose centres fall in this half of the unit, blended
  // between the three corners
  raster(x,y,k,off,vals,emit){
    const t=x&1,ux=(x-t)/2,[A,B,C]=vals;
    for(let Y=Math.max(0,Math.ceil((y+off)*k-0.5));Y<Math.min(L,(y+1+off)*k-0.5);Y++)
      for(let X=Math.max(0,Math.ceil((ux+off)*k-0.5));X<Math.min(L,(ux+1+off)*k-0.5);X++){
        const u=(X+0.5)/k-off,v=(Y+0.5)/k-off,p=u-ux,q=v-y;
        if(t?p+q<1:p+q>=1)continue;
        const a=t?1-q:1-p-q,b=t?p+q-1:p,c=t?1-p:q;
        emit(X,Y,u,v,A[0]*a+B[0]*b+C[0]*c,A[1]*a+B[1]*b+C[1]*c);
      }
  },
  blend(x,y,px,py,vals){
    const t=x&1,ux=(x-t)/2,[A,B,C]=vals,p=px-ux,q=py-y;
    const a=t?1-q:1-p-q,b=t?p+q-1:p,c=t?1-p:q;
    return [A[0]*a+B[0]*b+C[0]*c,A[1]*a+B[1]*b+C[1]*c];
  },
  basis:SQUARE.basis
};
const GRIDS=[SQUARE,TRIANGLE];
// which grid a symmetry group belongs to (group names are unique across grids)
const gridOf=sym=>GRIDS.find(g=>Object.hasOwn(g.groups,sym));
const isFree=sym=>{const g=gridOf(sym);return !!g&&!!g.freeAngle[sym];};
const stretchy=sym=>{const g=gridOf(sym);return !!g&&!!g.stretchy&&!!g.stretchy[sym];};
// the repeat length on sym's grid at the same detail level as length N on the current grid
const sizeFor=(sym,N)=>{const g=gridOf(sym);if(g===FIXED)return FIXED.pOf(sym);const i=GRID.sizes.indexOf(N);return g.sizes[Math.min(i<0?1:i,g.sizes.length-1)];};
