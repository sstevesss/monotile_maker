// ---------- exact shapes (phase 16 steps 2 and 3: reviews/16-exact-shapes-prototype-plan.md, 16-kepler-finish-plan.md, 16-more-tilings-plan.md) ----------
// A kind of repeat whose shapes are fixed and exact (Kepler's 4.6.12, key x4612, and the others in KINDS). A new exact tiling is one more entry in KINDS and one in names.
// The idea: the pattern's symmetry maps stay WHOLE NUMBERS in the pattern's own lattice (a 60 degree or a square one);
// only the corners of the shapes are real numbers, and they are only drawn, and tested with point-in-polygon. So comp, inv, same,
// tileKey and the colours keep working exactly. There are no cells: one stand-in base cell per placement keeps the start-up code happy.
// Each kind says: P (the repeat is P x P lattice units, whole), ang (60 or 90: the lattice), turn and n (the turn about the origin that the pattern repeats under,
// and how many of it make a full turn: Spin uses them), and make(P) -> {shapes, places}: the shapes' corners in lattice units, and the places: {shape, op} with op a
// whole-number map. A shape is placed by every op of its places; each (shape, op) is one SPECIES (S.s, one stand-in cell each), so S.count = places.length.
// G.kinds[s] = {shape, op, j, c}: which shape, the map that placed it, its number among that shape's places (for the exports) and its shade (for the colours).
// A paint MODE is only a rule for which records a stroke writes (FIXED.reach, recordsOf, recordsFor below); drawing, pictures, Pick,
// Fill and the exports are those of any other design. A twin record on another placement i of the same shape is T' = op_i . op_s^-1 . T.
// Kepler's 4.6.12 (a 12-gon, a hexagon and a square meet at every corner): lattice basis u = (1,0), v at 60 degrees; P = 48, the edge a = P/(3+sqrt 3).
// In real space a lattice point (x,y) is (x + y/2, y sqrt3/2). Species: 0 the 12-gon (centre (0,0), first corner at 15 degrees), 1 and 2 the hexagon (centre (P/3,P/3),
// first corner at 0 degrees) placed by I and by the half turn about the origin, 3, 4 and 5 the square (centre (P/2,0), first corner at 45 degrees) placed by I, R60 and R120.
// (areas: 11.196 + 2 x 2.598 + 3 x 1 = 19.392 a^2 = the repeat's 0.866 P^2)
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
  const KINDS={
    x4612:{P:48,ang:60,turn:R60,n:6,make(P){
      const a=P/(3+SQ3);
      return {shapes:[regular(0,0,12,a/(2*Math.sin(Math.PI/12)),15),regular(P/3,P/3,6,a,0),regular(P/2,0,4,a/Math.SQRT2,45)],
        places:[{shape:0,op:I},{shape:1,op:I},{shape:1,op:HALF},{shape:2,op:I},{shape:2,op:R60},{shape:2,op:R120}],shade:'j',words:[['12-gon','12-gons'],['hexagon','hexagons'],['square','squares']]};
    }}
  };
  const kindOf=sym=>KINDS[sym]||KINDS.x4612;
  const box=pts=>{let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const p of pts){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}return [x0,x1,y0,y1];};
  // everything about a pattern, worked out once
  function build(sym){
    if(memo.has(sym))return memo.get(sym);
    const K=kindOf(sym),P=K.P,M=K.make(P),shapes=M.shapes,places=M.places,njs=new Array(shapes.length).fill(0),
      kinds=places.map(q=>({shape:q.shape,op:q.op,j:njs[q.shape]++,c:0})),
      // a flipping map turns a polygon the other way round: put its corners back in turning order
      polys=kinds.map(k=>{const q=shapes[k.shape].map(p=>ap(k.op,p[0],p[1]));return k.op[0]*k.op[3]-k.op[1]*k.op[2]<0?q.reverse():q;}),
      ctr=polys.map(p=>[p.reduce((t,q)=>t+q[0],0)/p.length,p.reduce((t,q)=>t+q[1],0)/p.length]),
      opInv=kinds.map(k=>inv(k.op)),twins=kinds.map(k=>kinds.map((_,i)=>i).filter(i=>kinds[i].shape===k.shape));
    let turn=I;const turns=[];for(let i=0;i<K.n;i++){turns.push(turn);turn=comp(K.turn,turn);}   // the n turns about the origin
    // every copy (species, shift) whose box meets the repeat, its polygon and box in the repeat's own frame
    const base=[];
    polys.forEach((pts0,s)=>{
      const b=box(pts0);
      for(let m=Math.floor(-b[1]/P);m<=Math.ceil((P-b[0])/P);m++)for(let n=Math.floor(-b[3]/P);n<=Math.ceil((P-b[2])/P);n++){
        const pts=pts0.map(p=>[p[0]+m*P,p[1]+n*P]),bb=box(pts);
        if(bb[1]<0||bb[0]>P||bb[3]<0||bb[2]>P)continue;
        base.push({s,t:[1,0,0,1,m*P,n*P],pts,box:bb});
      }
    });
    // buckets over the repeat: which copies could cover a point of each
    const bk=[];for(let i=0;i<NB*NB;i++)bk.push([]);
    for(const c of base)for(let i=Math.max(0,Math.floor(c.box[0]/P*NB));i<=Math.min(NB-1,Math.floor(c.box[1]/P*NB));i++)
      for(let j=Math.max(0,Math.floor(c.box[2]/P*NB));j<=Math.min(NB-1,Math.floor(c.box[3]/P*NB));j++)bk[j*NB+i].push(c);
    kinds.forEach(k=>k.c=k.j);
    const info={sym,P,K,polys,kinds,ctr,opInv,twins,turns,base,bk,words:M.words};memo.set(sym,info);return info;
  }
  const cur=()=>build(G&&G.fixed?G.sym:'x4612');
  // how far inside a convex polygon (corners in turning order) a point is: the least of the sides' cross products, in units of
  // length; >= 0 inside (negative: outside, by that far)
  function depth(pts,x,y){
    let m=Infinity;
    for(let i=0,n=pts.length;i<n;i++){const p=pts[i],q=pts[(i+1)%n],e=((q[0]-p[0])*(y-p[1])-(q[1]-p[1])*(x-p[0]))/Math.hypot(q[0]-p[0],q[1]-p[1]);if(e<m)m=e;}
    return m;
  }
  return {
    name:'fixed',
    groups:Object.fromEntries(Object.keys(KINDS).map(sym=>[sym,()=>{const f=build(sym);return {W:f.P,H:f.P,ops:[I],polys:f.polys,kinds:f.kinds,fixed:true,locked:true,P:f.P,turns:f.turns.length,words:f.words};}])),
    freeAngle:{},
    get angle(){return cur().K.ang;},   // the corner angle of the kind in hand (60 or 90)
    sizes:[...new Set(Object.values(KINDS).map(k=>k.P))],   // (Detail is hidden: one size each kind)
    kindKeys:Object.keys(KINDS),
    pOf:sym=>kindOf(sym).P,
    countOf:sym=>build(sym).kinds.length,
    cells:'triangles',
    names:{x4612:['12-gon, hex, square','Kepler, 1619: a 12-sided shape, a hexagon and a square meet at every corner. The shapes are fixed and exact: you paint them. The paint switch (Inside, Flow, Matching, Spin) says where a stroke goes','Clock faces','p6m','*632','Kepler dodecagon 12-gon Archimedean 4.6.12 truncated trihexagonal exact fixed','Corners 4.6.12: going round each corner you meet a square (4 sides), a hexagon (6) and a 12-gon (12)']},
    brushUnit:()=>1,
    cellArea:0.5,
    kernel:1,
    // one stand-in cell per species (so S.s = [0..count-1] and S.h are all I); nothing asks for the cells of a fixed pattern
    base:(N,g)=>g.kinds.map((_,i)=>[i,0]),
    centre:(x)=>{const f=cur(),b=box(f.polys[x]);return [(b[0]+b[1])/2,(b[2]+b[3])/2];},
    get P(){return cur().P;},
    cellAt:()=>[0,0],
    // the copy under a point: {s, t} with t a whole shift
    ownerAt(px,py){
      const f=cur(),P=f.P,m=Math.floor(px/P),n=Math.floor(py/P),x=px-m*P,y=py-n*P,
        list=f.bk[Math.min(NB-1,Math.max(0,Math.floor(y/P*NB)))*NB+Math.min(NB-1,Math.max(0,Math.floor(x/P*NB)))];
      let best=null,bd=-Infinity;
      for(let i=0;i<list.length;i++){const c=list[i],d=depth(c.pts,x,y);if(d>=-EPS)return {s:c.s,t:[1,0,0,1,c.t[4]+m*P,c.t[5]+n*P]};if(d>bd){bd=d;best=c;}}
      // (a point on an edge that rounding put just outside both: the nearest copy takes it, never nothing)
      return {s:best.s,t:[1,0,0,1,best.t[4]+m*P,best.t[5]+n*P]};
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
    // every copy that meets the box [x0,x1] x [y0,y1] (lattice units, boxes of the shapes: a few more than touch it), as {s,t},
    // new ones added to the map seen (tileKey -> copy) and returned
    copiesIn(x0,y0,x1,y1,seen){
      const f=cur(),P=f.P,out=[];
      for(let m=Math.floor(x0/P)-1;m<=Math.floor(x1/P);m++)for(let n=Math.floor(y0/P)-1;n<=Math.floor(y1/P);n++)
        for(const c of f.base){
          const b=c.box;if(b[1]+m*P<x0||b[0]+m*P>x1||b[3]+n*P<y0||b[2]+n*P>y1)continue;
          const t=[1,0,0,1,c.t[4]+m*P,c.t[5]+n*P],key=tileKey(c.s,t);
          if(!seen.has(key)){const o={s:c.s,t};seen.set(key,o);out.push(o);}
        }
      return out;
    },
    // the copies that could lie on the unit [x,x+1) x [y,y+1)
    unit(x,y){const seen=new Map();FIXED.copiesIn(x,y,x+1,y+1,seen);return [...seen.values()];},
    // the polygons as shapes() gives them (the same objects every time): every corner is a junction of three shapes
    shapes(){const f=cur();return f.shapesMemo||(f.shapesMemo=f.polys.map(p=>[{pts:p,chord:p.slice(),raw:p,js:[...p.keys()]}]));},
    depth,
    // ----- paint modes: which records a stroke writes. recipe field pm: 'i' Inside (the tile it starts on, twins on every placement of its shape),
    // 'f' Flow (the same twins for every tile it passes), 'm' Matching (one record per tile passed: only the same shape AND direction),
    // 's' Spin (for every tile passed and each sixth turn about the 12-gons, the tile it lands on)
    // the records ({s,T}) one copy o gives in mode md
    recordsOf(o,md){
      const f=cur(),s=o.s,T=inv(o.t);
      if(md==='m')return [{s,T}];
      if(md==='s'){
        const c=ap(o.t,f.ctr[s][0],f.ctr[s][1]),out=[];
        for(const R of f.turns){const q=ap(R,c[0],c[1]),o2=FIXED.ownerAt(q[0],q[1]);out.push({s:o2.s,T:comp(inv(o2.t),R)});}
        return out;
      }
      const base=comp(f.opInv[s],T);   // into the shape's own frame
      return f.twins[s].map(i=>({s:i,T:i===s?T:comp(f.kinds[i].op,base)}));
    },
    // the new records for a stroke a (drag.art, or {g,seen}) now reaching the box; state in a.fx
    reach(a,x0,y0,x1,y1){
      const st=a.fx||(a.fx={keys:new Set(),home:false}),md=a.g.pm||'i',out=[];
      let cs;
      if(md==='i'){if(st.home)return out;st.home=true;cs=[FIXED.ownerAt((x0+x1)/2,(y0+y1)/2)];}
      else cs=FIXED.copiesIn(Math.floor(x0)-2,Math.floor(y0)-2,Math.ceil(x1)+2,Math.ceil(y1)+2,a.seen);
      for(const o of cs)for(const r of FIXED.recordsOf(o,md)){const k=r.s+'|'+r.T.join();if(!st.keys.has(k)){st.keys.add(k);out.push(r);}}
      return out;
    },
    // all the records of a finished recipe g, from its boxes (moving, scaling, pasting)
    recordsFor(g,boxes){
      const a={g,seen:new Map()},out=[];
      for(const b of boxes)for(const r of FIXED.reach(a,b[0],b[1],b[2],b[3]))out.push({s:r.s,T:r.T,g});
      return out;
    },
    // the records a whole-tile mark (a fill) on species s, in its own frame, gives in g's mode
    markRecs(s,g){return FIXED.recordsOf({s,t:I},g.pm||'i').map(r=>({s:r.s,T:r.T,g}));}
  };
})();
GRIDS.push(FIXED);
const isFixedSym=sym=>gridOf(sym)===FIXED;
for(const k of FIXED.kindKeys)$('sym').append(new Option(FIXED.names[k][0],k));   // (the kind-of-repeat menu is set by value)
