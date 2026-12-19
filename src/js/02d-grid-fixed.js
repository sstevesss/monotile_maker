// ---------- exact shapes, hidden prototype (phase 16 step 2: reviews/16-exact-shapes-prototype-plan.md) ----------
// Only with ?fixed=kepler (or window.FIXED_GRID). Without it this file defines two small helpers and nothing else changes.
// The idea: the pattern's symmetry maps stay WHOLE NUMBERS in the pattern's own lattice (a 60 degree lattice, like the triangle grid's);
// only the corners of the shapes are real numbers, and they are only drawn, and tested with point-in-polygon. So comp, inv, same,
// tileKey and the colours keep working exactly. There are no cells: one stand-in base cell per shape keeps the start-up code happy.
//
// Kepler's 4.6.12 (a 12-gon, a hexagon and a square meet at every corner). Lattice basis u = (1,0), v at 60 degrees; the repeat is
// P x P lattice units (P = 48), the edge a = P/(3+sqrt 3). In real space a lattice point (x,y) is (x + y/2, y sqrt3/2). Per repeat:
//   species 0: the 12-gon, centre (0,0), first corner at 15 degrees. Placements: I.
//   species 1: the hexagon, centre (P/3,P/3), first corner at 0 degrees. Placements: I, half turn about the origin.
//   species 2: the square, centre (P/2,0), first corner at 45 degrees. Placements: I, R60, R120 about the origin.
// (areas: 11.196 + 2 x 2.598 + 3 x 1 = 19.392 a^2 = the repeat's 0.866 P^2)
// The three maps R60 = [0,1,-1,1,0,0] and R120 = [-1,1,-1,0,0,0] are exact quarter... sixth turns in this lattice.
const FIXED_ON=/[?&]fixed=kepler\b/.test(location.search)||!!window.FIXED_GRID;
// strokes: by default a stroke belongs to the tile it starts on and is cut at that tile's edge (and shows on every tile of the same
// shape, turned with it); with &flow (or window.FIXED_FLOW) it also paints each other tile it passes over, as the rest of the app does
const fixedFlow=()=>/[?&]flow\b/.test(location.search)||!!window.FIXED_FLOW;
// the placements (maps) of tile kind s inside one repeat: per kind for a fixed pattern, the group's maps for every other
const opsFor=s=>G.opsOf?G.opsOf[s]:G.ops;
// the box [x0,x1,y0,y1] round the box (x0,y0)-(x1,y1) after the map op (all four corners: op may turn it)
const boxUnder=(op,x0,y0,x1,y1)=>{const q=[ap(op,x0,y0),ap(op,x1,y0),ap(op,x0,y1),ap(op,x1,y1)],xs=q.map(p=>p[0]),ys=q.map(p=>p[1]);
  return [Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];};
const FIXED=(()=>{
  const SQ3=Math.sqrt(3),R60=[0,1,-1,1,0,0],R120=[-1,1,-1,0,0,0],HALF=[-1,0,0,-1,0,0],NB=16,EPS=1e-9;
  const memo=new Map();
  // a regular polygon: centre (lattice), n corners on a circle of radius r (real units), the first at angle a0 degrees; corners in
  // lattice coordinates, turning the same way as the other grids' outlines (positive cross product)
  const regular=(cx,cy,n,r,a0)=>{
    const X=cx+cy/2,Y=cy*SQ3/2,out=[];
    for(let i=0;i<n;i++){const a=(a0+360*i/n)*Math.PI/180,x=X+r*Math.cos(a),y=Y+r*Math.sin(a),v=2*y/SQ3;out.push([x-v/2,v]);}
    return out;
  };
  const box=pts=>{let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const p of pts){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}return [x0,x1,y0,y1];};
  // everything about a pattern of repeat P, worked out once
  function build(P){
    if(memo.has(P))return memo.get(P);
    const a=P/(3+SQ3),polys=[regular(0,0,12,a/(2*Math.sin(Math.PI/12)),15),regular(P/3,P/3,6,a,0),regular(P/2,0,4,a/Math.SQRT2,45)],
      opsOf=[[I],[I,HALF],[I,R60,R120]];
    // every placed copy inside the repeat's own frame: its polygon, its box, its map; and the shifts that put it near the repeat
    const base=[];
    polys.forEach((poly,s)=>opsOf[s].forEach((op,j)=>{
      const pts=poly.map(p=>ap(op,p[0],p[1])),b=box(pts);
      for(let m=Math.floor(-b[1]/P);m<=Math.ceil((P-b[0])/P);m++)for(let n=Math.floor(-b[3]/P);n<=Math.ceil((P-b[2])/P);n++){
        const sh=pts.map(p=>[p[0]+m*P,p[1]+n*P]),bb=box(sh);
        if(bb[1]<0||bb[0]>P||bb[3]<0||bb[2]>P)continue;
        base.push({s,t:comp([1,0,0,1,m*P,n*P],op),pts:sh,box:bb});
      }
    }));
    // buckets over the repeat: which copies could cover a point of each
    const bk=[];for(let i=0;i<NB*NB;i++)bk.push([]);
    for(const c of base)for(let i=Math.max(0,Math.floor(c.box[0]/P*NB));i<=Math.min(NB-1,Math.floor(c.box[1]/P*NB));i++)
      for(let j=Math.max(0,Math.floor(c.box[2]/P*NB));j<=Math.min(NB-1,Math.floor(c.box[3]/P*NB));j++)bk[j*NB+i].push(c);
    const info={P,polys,opsOf,base,bk};memo.set(P,info);return info;
  }
  // how far inside a convex polygon (corners in turning order) a point is: the least of the sides' cross products, in units of
  // length; >= 0 inside (negative: outside, by that far)
  function depth(pts,x,y){
    let m=Infinity;
    for(let i=0,n=pts.length;i<n;i++){const p=pts[i],q=pts[(i+1)%n],e=((q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0]))/Math.hypot(q[0]-p[0],q[1]-p[1]);if(e<m)m=e;}
    return m;
  }
  return {
    name:'fixed',
    groups:{
      kepler:N=>{const f=build(N);return {W:N,H:N,ops:[I],opsOf:f.opsOf,polys:f.polys,fixed:true,locked:true,P:N};}
    },
    freeAngle:{},
    angle:60,
    sizes:[48],
    cells:'triangles',
    names:{kepler:['Kepler 4.6.12','A 12-sided shape, a hexagon and a square meet at every corner. The shapes are fixed (exact), so you paint them: what you paint on one shows on every shape of that kind, turned with it','Cartwheel','p6m','*632']},
    brushUnit:()=>1,
    cellArea:0.5,
    kernel:1,
    // one stand-in cell per shape (so S.s = [0,1,2] and S.h are all I); nothing asks for the cells of a fixed pattern
    base:()=>[[0,0],[1,0],[2,0]],
    centre:(x)=>{const f=build(FIXED.P),b=box(f.polys[x]);return [(b[0]+b[1])/2,(b[2]+b[3])/2];},
    P:48,
    cellAt:()=>[0,0],
    ownerAt(px,py){
      const P=FIXED.P,f=build(P),m=Math.floor(px/P),n=Math.floor(py/P),x=px-m*P,y=py-n*P,
        list=f.bk[Math.min(NB-1,Math.max(0,Math.floor(y/P*NB)))*NB+Math.min(NB-1,Math.max(0,Math.floor(x/P*NB)))];
      let best=null,bd=-Infinity;
      for(let i=0;i<list.length;i++){const c=list[i],d=depth(c.pts,x,y);if(d>=-EPS)return {s:c.s,t:[c.t[0],c.t[1],c.t[2],c.t[3],c.t[4]+m*P,c.t[5]+n*P]};if(d>bd){bd=d;best=c;}}
      // (a point on an edge that rounding put just outside both: the nearest copy takes it, never nothing)
      return {s:best.s,t:[best.t[0],best.t[1],best.t[2],best.t[3],best.t[4]+m*P,best.t[5]+n*P]};
    },
    key:(px,py)=>Math.floor(px)+','+Math.floor(py),
    id:(px,py)=>Math.floor(px)*65536+Math.floor(py),
    inUnit:()=>[],
    slots:()=>1,
    wrap:()=>[0,0,0],
    lookupFor:()=>()=>({k:0,g:I}),
    steps:()=>[],
    types:[0],type:()=>0,
    near:()=>[],
    boundary(){},
    around:()=>[],
    corners:()=>[],
    vertexNb:()=>[],
    vertexSteps:[],
    clamp:(x,y,px,py)=>[px,py],
    raster(){},
    blend:()=>[0,0],
    basis:SQUARE.basis,
    // every placed copy that meets the box [x0,x1] x [y0,y1] (lattice units, boxes of the shapes: a few more than touch it), as
    // {s,t}, new ones added to the map seen (tileKey -> copy) and returned
    copiesIn(x0,y0,x1,y1,seen){
      const P=FIXED.P,f=build(P),out=[];
      for(let m=Math.floor(x0/P)-1;m<=Math.floor(x1/P);m++)for(let n=Math.floor(y0/P)-1;n<=Math.floor(y1/P);n++)
        for(const c of f.base){
          const b=c.box;if(b[1]+m*P<x0||b[0]+m*P>x1||b[3]+n*P<y0||b[2]+n*P>y1)continue;
          const t=[c.t[0],c.t[1],c.t[2],c.t[3],c.t[4]+m*P,c.t[5]+n*P],key=tileKey(c.s,t);
          if(!seen.has(key)){const o={s:c.s,t};seen.set(key,o);out.push(o);}
        }
      return out;
    },
    // the copies that could lie on the unit [x,x+1) x [y,y+1)
    unit(x,y){const seen=new Map();FIXED.copiesIn(x,y,x+1,y+1,seen);return [...seen.values()];},
    // the polygons as shapes() gives them (the same objects every time): every corner is a junction of three shapes
    shapes(){const f=build(FIXED.P);return f.shapesMemo||(f.shapesMemo=f.polys.map(p=>[{pts:p,chord:p.slice(),raw:p,js:[...p.keys()]}]));},
    depth
  };
})();
if(FIXED_ON){
  GRIDS.push(FIXED);
  // the hidden kind-of-repeat menu must know the new kind (menus set by value)
  $('sym').append(new Option(FIXED.names.kepler[0],'kepler'));
}
