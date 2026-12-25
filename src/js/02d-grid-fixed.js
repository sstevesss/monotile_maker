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
  // ----- the other tilings (phase 16 step 3, tools/sketch_exact_tilings.py has the same geometry and its proof): shapes drawn in real units with edge 1,
  // then scaled onto the lattice by k = P/p (p is the repeat in edge lengths). Their maps are whole numbers. A dual is the tiling whose tiles are made
  // from the middles of the tiles round one corner of another (a Laves tiling): the same repeat, one shape turned n times.
  const rad=a=>a*Math.PI/180,T3=1/SQ3,R90=[0,1,-1,0,0,0],DEF={};
  const ng=(n,cx,cy,r,a0)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(rad(a0+360*i/n)),cy+r*Math.sin(rad(a0+360*i/n))]);
  const pol=(r,a)=>[r*Math.cos(rad(a)),r*Math.sin(rad(a))];
  const pw=(g,n)=>{let r=I;for(let i=0;i<n;i++)r=comp(g,r);return r;};
  const mid=q=>[q.reduce((t,w)=>t+w[0],0)/q.length,q.reduce((t,w)=>t+w[1],0)/q.length];
  const latOf=(ang,P,p)=>{const c=ang===60?0.5:0,s=ang===60?SQ3/2:1,k=P/p;return q=>{const v=q[1]/s*k;return [q[0]*k-c*v,v];};};
  const W3=[['triangle','triangles']],t33336=-Math.atan2(SQ3/2,2.5)*180/Math.PI;
  DEF.x31212={P:48,ang:60,p:2+SQ3,words:[['12-gon','12-gons'],...W3],list:(P,p)=>[[ng(12,0,0,0.5/Math.sin(rad(15)),15),[I]],[ng(3,...pol(p/SQ3,30),T3,30),[I,HALF]]]};
  DEF.x3464={P:48,ang:60,p:1+SQ3,words:[['hexagon','hexagons'],['square','squares'],...W3],list:(P,p)=>[[ng(6,0,0,1,30),[I]],[ng(4,p/2,0,Math.SQRT1_2,45),[I,R60,R120]],[ng(3,...pol(p/SQ3,30),T3,90),[I,HALF]]]};
  // Windswept: the two triangles at the half-turn places are the same shape as the six turned ones, moved by a whole shift (P = 42: every triangle corner is on a grid of steps P/7)
  DEF.x33336={P:42,ang:60,p:Math.sqrt(7),words:[['hexagon','hexagons'],...W3],fold:[2,1],list:(P,p)=>[[ng(6,0,0,1,t33336),[I]],[ng(3,...pol(2*T3,t33336+30),T3,t33336+30),[0,1,2,3,4,5].map(i=>pw(R60,i))],[ng(3,...pol(p/SQ3,30),T3,t33336+90),[I,HALF]]]};
  DEF.x33434={P:48,ang:90,p:Math.sqrt(2+SQ3),words:[['square','squares'],...W3],list:(P,p)=>[[ng(4,0,0,Math.SQRT1_2,30),[I,[1,0,0,-1,P/2,P/2]]],[ng(3,...pol(0.5+T3/2,-15),T3,-15),[0,1,2,3].map(i=>pw(R90,i))]]};
  const PENT=[['pentagon','pentagons']];
  DEF.xcairo={P:48,ang:90,dual:'x33434',v:()=>pol(Math.SQRT1_2,30),words:PENT};
  DEF.xfloret={P:42,ang:60,dual:'x33336',v:()=>pol(1,t33336),words:PENT};
  DEF.xkites={P:48,ang:60,dual:'x3464',v:()=>pol(1,30),words:[['kite','kites']]};
  const sketchKind=(key,d)=>({P:d.P,ang:d.ang,turn:d.ang===60?R60:R90,n:d.ang===60?6:4,make(P){
    const words=d.words,turn=d.ang===60?R60:R90,n=d.ang===60?6:4;
    if(d.dual){   // the middles of the tiles round one corner of the other tiling, in turning order
      const pd=DEF[d.dual],lat=latOf(pd.ang,P,pd.p),v=lat(d.v(pd.p)),around=[];
      for(const [poly,ops] of pd.list(P,pd.p)){const L=poly.map(lat);for(const op of ops){const B=L.map(q=>ap(op,q[0],q[1]));
        for(let m=-2;m<=2;m++)for(let k=-2;k<=2;k++){const q=B.map(w=>[w[0]+m*P,w[1]+k*P]);if(q.some(w=>Math.hypot(w[0]-v[0],w[1]-v[1])<1e-6))around.push(mid(q));}}}
      const c=mid(around);around.sort((a,b)=>Math.atan2(a[1]-c[1],a[0]-c[0])-Math.atan2(b[1]-c[1],b[0]-c[0]));
      return {shapes:[around],places:Array.from({length:n},(_,i)=>({shape:0,op:pw(turn,i)})),words};
    }
    const lat=latOf(d.ang,P,d.p),list=d.list(P,d.p),shapes=list.map(e=>e[0].map(lat)),places=[];
    list.forEach(([,ops],si)=>ops.forEach(op=>places.push({shape:si,op})));
    if(d.fold){   // a shape that is another one turned and moved by a whole shift: place it so, and it shares paint with it
      const [from,to]=d.fold,A=shapes[to],out=places.filter(q=>q.shape!==from);
      for(const q of places.filter(q=>q.shape===from)){
        const placed=shapes[from].map(w=>ap(q.op,w[0],w[1])),c1=mid(placed);let found=null;
        for(let i=0;i<n&&!found;i++){const t=pw(turn,i),A2=A.map(w=>ap(t,w[0],w[1])),c2=mid(A2),dx=c1[0]-c2[0],dy=c1[1]-c2[1];
          if(Math.abs(dx-Math.round(dx))<1e-6&&Math.abs(dy-Math.round(dy))<1e-6&&A2.every(w=>placed.some(z=>Math.hypot(z[0]-w[0]-dx,z[1]-w[1]-dy)<1e-6)))found=comp([1,0,0,1,Math.round(dx),Math.round(dy)],t);}
        if(!found)throw new Error('exact tiling '+key+': a shape does not fold onto the turned ones');
        out.push({shape:to,op:found});
      }
      shapes.splice(from,1);return {shapes,places:out,words};
    }
    return {shapes,places,words};
  }});
  for(const k of Object.keys(DEF))KINDS[k]=sketchKind(k,DEF[k]);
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
    // the shade of each species: its own number among the shape's places (Kepler), or else the first shade no touching tile of the same shape has
    // (two copies touch when they share two corners). A species that touches its own copies (the 12-gons of 3.12.12) is told apart by where the copy
    // lies: kind.cl = [a, b, k, shades] gives the copy at repeat (m, n) the shade shades[(a m + b n) mod k]. info.selfTouch: that was not possible.
    let selfTouch=false,shades=0;
    if(M.shade==='j')kinds.forEach(k=>k.c=k.j);
    else{
      const cp=[];polys.forEach((p,s)=>{for(let m=-2;m<=2;m++)for(let n=-2;n<=2;n++){const pts=p.map(w=>[w[0]+m*P,w[1]+n*P]);cp.push({s,m,n,pts,box:box(pts)});}});
      const adj=kinds.map(()=>kinds.map(()=>false)),selfV=kinds.map(()=>[]);
      for(let i=0;i<cp.length;i++)for(let j=i+1;j<cp.length;j++){
        const a=cp[i],b=cp[j];if(a.box[1]<b.box[0]-1e-6||b.box[1]<a.box[0]-1e-6||a.box[3]<b.box[2]-1e-6||b.box[3]<a.box[2]-1e-6)continue;
        let shared=0;for(const p of a.pts)if(b.pts.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1e-6))shared++;
        if(shared>=2){adj[a.s][b.s]=adj[b.s][a.s]=true;if(a.s===b.s)selfV[a.s].push([b.m-a.m,b.n-a.n]);}
      }
      kinds.forEach((k,s)=>{
        let cl=null;
        if(selfV[s].length){
          for(let kk=2;kk<=4&&!cl;kk++)for(let a=0;a<kk&&!cl;a++)for(let b=0;b<kk&&!cl;b++)if(selfV[s].every(v=>(((a*v[0]+b*v[1])%kk)+kk)%kk!==0))cl=[a,b,kk];
          if(!cl)selfTouch=true;
        }
        const need=cl?cl[2]:1,used=new Set(),list=[];
        kinds.forEach((q,t)=>{if(t<s&&q.shape===k.shape&&adj[s][t])for(const c of q.cl?q.cl[3]:[q.c])used.add(c);});
        for(let c=0;list.length<need;c++)if(!used.has(c))list.push(c);
        k.c=list[0];if(cl)k.cl=[cl[0],cl[1],cl[2],list];
        shades=Math.max(shades,Math.max(...list)+1);
      });
    }
    const info={sym,P,K,polys,kinds,ctr,opInv,twins,turns,base,bk,words:M.words,selfTouch,shades};memo.set(sym,info);return info;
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
    infoOf:sym=>build(sym),
    countOf:sym=>build(sym).kinds.length,
    cells:'triangles',
    names:{x4612:['12-gon, hex, square','Kepler, 1619: a 12-sided shape, a hexagon and a square meet at every corner. The shapes are fixed and exact: you paint them. The paint switch (Inside, Flow, Matching, Spin) says where a stroke goes','Clock faces','p6m','*632','Kepler dodecagon 12-gon Archimedean 4.6.12 truncated trihexagonal exact fixed','Corners 4.6.12: going round each corner you meet a square (4 sides), a hexagon (6) and a 12-gon (12)'],
      x31212:["12-gons & triangles", "Twelve-sided shapes with a triangle in each gap between three of them. The shapes are fixed and exact: you paint them. The paint switch (Inside, Flow, Matching, Spin) says where a stroke goes", "Poker chips", "p6m", "*632", "Kepler 12-gon dodecagon Archimedean 3.12.12 truncated hexagonal triangle exact fixed", "Corners 3.12.12: at every corner a triangle and two 12-gons meet, as Kepler listed it in 1619"],
      x3464:["Hex, square, triangle", "A hexagon with a square on each side, and a triangle in each gap between three squares. The shapes are fixed and exact: you paint them. The paint switch (Inside, Flow, Matching, Spin) says where a stroke goes", "Picture frames", "p6m", "*632", "Kepler Archimedean 3.4.6.4 rhombitrihexagonal hexagon square triangle exact fixed", "Corners 3.4.6.4: at every corner a triangle, a square, a hexagon and a square meet, as Kepler listed it in 1619"],
      x33336:["Hex & leaning triangle", "Hexagons with triangles all leaning the same way between them. The shapes are fixed and exact: you paint them. The paint switch (Inside, Flow, Matching, Spin) says where a stroke goes", "Windswept", "p6", "632", "Kepler Archimedean 3.3.3.3.6 snub hexagonal chiral left right hexagon triangle exact fixed", "Corners 3.3.3.3.6: four triangles and a hexagon meet at every corner, as Kepler listed it in 1619. It turns but has no mirrors, so it has a left-handed and a right-handed form"],
      x33434:["Tipped square, triangle", "Squares standing on a corner, with triangles in the gaps. The shapes are fixed and exact: you paint them. The paint switch (Inside, Flow, Matching, Spin) says where a stroke goes", "Seesaw", "p4g", "4*2", "Kepler Archimedean 3.3.4.3.4 snub square tipped square triangle exact fixed", "Corners 3.3.4.3.4: three triangles and two squares meet at every corner, as Kepler listed it in 1619. It has quarter turns, and mirror lines that miss the turn centres"],
      xcairo:["Pentagons in fours", "Five-sided shapes in sets of four, each turned a quarter from the one before. The shapes are fixed and exact: you paint them. The paint switch (Inside, Flow, Matching, Spin) says where a stroke goes", "Cairo paving", "p4g", "4*2", "Cairo pentagonal MacMahon net Laves dual 3.3.4.3.4 snub square pentagon exact fixed", "The dual of 3.3.4.3.4 (join the middle of each of its tiles round a corner), also called MacMahon's net, and seen in the paving of Cairo"],
      xfloret:["Pentagons in sixes", "Five-sided shapes in sets of six, like petals round a point. The shapes are fixed and exact: you paint them. The paint switch (Inside, Flow, Matching, Spin) says where a stroke goes", "Daisies", "p6", "632", "floret pentagonal Laves dual 3.3.3.3.6 snub hexagonal pentagon petals chiral exact fixed", "The dual of 3.3.3.3.6, with turns and no mirrors, so the six petals lean one way"],
      xkites:["Kites in sixes", "Kites in sets of six, points together like a star. The shapes are fixed and exact: you paint them. The paint switch (Inside, Flow, Matching, Spin) says where a stroke goes", "Hex stars", "p6m", "*632", "kite deltoidal trihexagonal Laves dual 3.4.6.4 star exact fixed", "The dual of 3.4.6.4, and the kite the \"hat\" tile is built from (eight of them)"]
    },
    brushUnit:()=>1,
    cellArea:0.5,
    kernel:1,
    // one stand-in cell per species (so S.s = [0..count-1] and S.h are all I); nothing asks for the cells of a fixed pattern
    base:(N,g)=>g.kinds.map((_,i)=>[i,0]),
    centre:(x)=>{const f=cur(),b=box(f.polys[x]);return [(b[0]+b[1])/2,(b[2]+b[3])/2];},
    get P(){return cur().P;},
    cellAt:()=>[0,0],
    // the copy under a point: {s, t} with t a whole shift
    ownerAt(px,py,fi){
      const f=fi||cur(),P=f.P,m=Math.floor(px/P),n=Math.floor(py/P),x=px-m*P,y=py-n*P,
        list=f.bk[Math.min(NB-1,Math.max(0,Math.floor(y/P*NB)))*NB+Math.min(NB-1,Math.max(0,Math.floor(x/P*NB)))];
      let best=null,bd=-Infinity;
      for(let i=0;i<list.length;i++){const c=list[i],d=depth(c.pts,x,y);if(d>=-EPS)return {s:c.s,t:[1,0,0,1,c.t[4]+m*P,c.t[5]+n*P]};if(d>bd){bd=d;best=c;}}
      // (EPS takes in every point on an edge, checked; this is for places so far out, beyond ten million cells, that the numbers themselves are coarser)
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
    recordsOf(o,md,sym){   // sym: a kind that is not the one in hand (opening a file)
      const f=sym?build(sym):cur(),s=o.s,T=inv(o.t);
      if(md==='m')return [{s,T}];
      if(md==='s'){
        const c=ap(o.t,f.ctr[s][0],f.ctr[s][1]),out=[];
        for(const R of f.turns){const q=ap(R,c[0],c[1]),o2=FIXED.ownerAt(q[0],q[1],f);out.push({s:o2.s,T:comp(inv(o2.t),R)});}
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
