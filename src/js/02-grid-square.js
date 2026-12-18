// ---------- grid ----------
// Everything that depends on the shape of the base pixels ("cells") lives in a grid object, so a
// triangle grid can later sit beside the square one. Words used below:
//  - lattice coordinates: where the symmetry maps in GROUPS act. A whole tile is N x N lattice units.
//  - a cell is named by a pair of whole numbers [x,y] (its "cell coordinates"); the grid says where
//    its centre and corners sit in lattice coordinates. Symmetry maps move cell centres onto cell
//    centres, which is what keeps tiles gap-free.
//  - vertices (cell corners) must be lattice points with whole-number coordinates (paint code keys
//    them as v*10000+u). A triangle grid on a sheared lattice meets this.
// Callers must not assume 4 neighbours, 4 corners, or "pixel x,y has centre x+0.5,y+0.5": ask the grid.
const D=[[1,0],[-1,0],[0,1],[0,-1]];
const SQUARE={
  name:'square',
  groups:GROUPS,          // symmetry groups this grid supports
  freeAngle:FREE_ANGLE,   // groups whose corner angle the user may change
  stretchy:STRETCHY,      // groups the user may stretch (squares become rectangles): no quarter turns
  angle:90,               // corner angle in degrees when it is not free
  sizes:[16,32,64],       // "detail" choices: the tile's repeat length N in lattice units
  cells:'squares',        // what the cells are called in plain words
  // plain names and descriptions of the groups, for the picture cards
  names:{p1:['Slides only','Copies are only slid, never turned or flipped','Rubber stamp','p1','o','Slide'],p2:['Half turns','Copies are slid, and every other one is turned upside down','Topsy-turvy','p2','2222'],
    p4:['Quarter turns','Copies turn a quarter of the way round, four around each corner point','Windmill','p4','442'],
    pg:['Flip-slides','Every other row is flipped over and slid along. No edge has to stay straight','Footsteps','pg','xx','Flip and slide rows'],
    pgg:['Crossed flip-slides','Copies are flipped and slid both ways, and turned upside down. No edge has to stay straight','Herringbone','pgg','22x','Flip-slides + half turns'],
    pm:['Mirror strips','Copies are mirrored side to side in strips. The edges along the mirrors stay straight; the top and bottom are free','Paper dolls','pm','**'],
    cm:['Staggered mirrors','Copies are mirrored side to side, and every other strip is slid half a step, so the top matches the bottom flipped over. The edges along the mirrors stay straight','Zipper','cm','*x'],
    pmg:['Mirror strips + half turns','Copies are mirrored side to side and turned upside down between the mirrors. The edges along the mirrors stay straight','Hopscotch','pmg','22*'],
    cmm:['Staggered mirror boxes','Copies are mirrored side to side and up and down, and turned upside down between the mirrors. Three edges lie on mirrors and stay straight; the fourth matches itself turned round','Diamond plate','cmm','2*22','Mirror boxes + half turns'],
    pmm:['Mirror boxes','Copies are mirrored across every edge, like a box of mirrors. The tile stays a square: paint it, or split it into two tiles','Mirror maze','pmm','*2222'],
    p4m:['8-way kaleidoscope','A square between four mirrors, with a mirror across its middle too: what you paint is mirrored eight ways round each corner. The tile stays a square','Compass','p4m · paint','*442','Square kaleidoscope'],
    p4g:['Quarter turns + mirrors','Four copies turn round the middle of a box of mirrors. Two edges lie on mirrors and stay straight; the other two match each other by a quarter turn','Weathervane','p4g','4*2','Mirror pinwheel']},
  brushUnit:()=>1,
  cellArea:1,             // area of one cell in lattice units
  // the base cells of a tile, in storage order (S.s[k], S.h[k] belong to cell k): one cell from each
  // set of matching cells. Gr is the group (W, H, ops). Here: the N x N square, whatever the group.
  base(N,Gr){const out=[];for(let k=0;k<N*N;k++)out.push([k%N,k/N|0]);return out;},
  centre:(x,y)=>[x+0.5,y+0.5],
  cellAt:(px,py)=>[Math.floor(px),Math.floor(py)],
  // the owner of the cell under a point (same as owner(...cellAt(px,py)), without the extra list)
  ownerAt:(px,py)=>owner(Math.floor(px),Math.floor(py)),
  // the cell under a point, as a text key (cheaper than cellAt when only identity matters)
  key:(px,py)=>Math.floor(px)+','+Math.floor(py),
  // the cell under a point, as a number (fastest key; unique for cells within 32768 of the origin)
  id:(px,py)=>Math.floor(px)*65536+Math.floor(py),
  // cells inside the lattice unit square [ux,ux+1) x [uy,uy+1)
  inUnit:(ux,uy)=>[[ux,uy]],
  // which copy of the W x H repeat a cell is in ([m,n]) and its slot inside that repeat
  slots:(W,H)=>W*H,
  wrap(x,y,W,H){const m=Math.floor(x/W),n=Math.floor(y/H);return [m,n,(y-n*H)*W+(x-m*W)];},
  // a fast lookup(x,y) for one repeat: which base cell k a cell matches, and the map g taking
  // base cell k onto it. Same answer as using wrap, but built once per setup because it runs
  // thousands of times per push.
  lookupFor(W,H,table){
    return (x,y)=>{const m=Math.floor(x/W),n=Math.floor(y/H),e=table[(y-n*H)*W+(x-m*W)];
      return {k:e.k,g:comp([1,0,0,1,m*W,n*H],e.g)};};
  },
  // edge neighbours, as offsets; the same list for every cell of a given type
  steps:()=>D,
  types:[0],type:()=>0,
  // cells whose centres lie within R (in the metric of basis M) of a cell of this type, as
  // [dx,dy,distance], searching offsets up to "reach" cells away; row by row
  near(M,R,reach,type){
    const out=[];
    for(let y=-reach;y<=reach;y++)for(let x=-reach;x<=reach;x++){const d=dist(M,x,y);if(d<=R)out.push([x,y,d]);}
    return out;
  },
  // walk the boundary: for each side whose neighbour is not "mine", add(from,to) with the tile on the left
  // in screen terms (clockwise in lattice coordinates). Order matters for outline tracing.
  boundary(x,y,mine,add){
    if(!mine(x,y-1))add([x,y],[x+1,y]);
    if(!mine(x+1,y))add([x+1,y],[x+1,y+1]);
    if(!mine(x,y+1))add([x+1,y+1],[x,y+1]);
    if(!mine(x-1,y))add([x,y+1],[x,y]);
  },
  // the cells around a vertex, in order around it
  around:(x,y)=>[[x-1,y-1],[x,y-1],[x,y],[x-1,y]],
  // the corners of a cell, in the order raster() expects their values
  corners:(x,y)=>[[x,y],[x+1,y],[x,y+1],[x+1,y+1]],
  // neighbouring vertices along cell edges
  vertexSteps:D,
  // keep a point inside a cell
  clamp:(x,y,px,py)=>[Math.min(x+0.999,Math.max(x,px)),Math.min(y+0.999,Math.max(y,py))],
  // Visit every paint-layer pixel whose centre lies in cell [x,y]. The layer has k pixels per lattice
  // unit and starts "off" lattice units before 0. vals holds a displacement [du,dv] per corner;
  // emit(X,Y,u,v,du,dv) gets the pixel, its lattice position and the displacement blended there.
  raster(x,y,k,off,vals,emit){
    const [A,B,C,E]=vals;
    for(let Y=Math.max(0,Math.ceil((y+off)*k-0.5));Y<Math.min(L,(y+1+off)*k-0.5);Y++)
      for(let X=Math.max(0,Math.ceil((x+off)*k-0.5));X<Math.min(L,(x+1+off)*k-0.5);X++){
        const u=(X+0.5)/k-off,v=(Y+0.5)/k-off,p=u-x,q=v-y;
        emit(X,Y,u,v,(A[0]*(1-p)+B[0]*p)*(1-q)+(C[0]*(1-p)+E[0]*p)*q,(A[1]*(1-p)+B[1]*p)*(1-q)+(C[1]*(1-p)+E[1]*p)*q);
      }
  },
  // the displacement at lattice point (px,py) in cell [x,y], blended from its corners' values as raster() blends them
  blend(x,y,px,py,vals){
    const [A,B,C,E]=vals,p=px-x,q=py-y;
    return [(A[0]*(1-p)+B[0]*p)*(1-q)+(C[0]*(1-p)+E[0]*p)*q,(A[1]*(1-p)+B[1]*p)*(1-q)+(C[1]*(1-p)+E[1]*p)*q];
  },
  // linear map from lattice units to a space where one cell edge has length 1: th = corner angle
  // between the two lattice directions, rotDeg = view rotation
  basis(th,rotDeg){
    const r=rotDeg*Math.PI/180+Math.PI/4;
    return {a:Math.cos(r-th/2),b:Math.sin(r-th/2),c:Math.cos(r+th/2),d:Math.sin(r+th/2)};
  }
};
let GRID=SQUARE;
