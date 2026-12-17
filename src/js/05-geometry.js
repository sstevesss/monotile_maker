// ---------- geometry ----------
const val=id=>+$(id).value;
// a brush's or pen's size is counted in the plain triangle grid's lattice units: the fine grid's units are smaller, so its sliders count more of them (1 exactly on the other grids)
const bu=()=>GRID.brushUnit(S.N),bv=()=>val('brush')*bu();
const angle=()=>(GRID.freeAngle[S.sym]?val('angle'):GRID.angle)*Math.PI/180;
// Stretch (phase 9g): above 1 the repeat gets taller, below 1 wider; the area stays the same. Turns of a quarter
// would no longer fit, so only kinds without them may stretch (STRETCHY); for the rest it is 1.
const stretch=()=>stretchy(S.sym)?val('stretch'):1;
// linear map from lattice units to a space where one cell edge has length 1 (before stretching)
const basis=rotDeg=>{const b=GRID.basis(angle(),rotDeg),k=stretch();if(k===1)return b;
  const x=1/Math.sqrt(k),y=Math.sqrt(k);return {a:b.a*x,b:b.b*x,c:b.c*y,d:b.d*y};};
// how far the view has been dragged (Pan tool, Space or the middle mouse button), in screen pixels
let panX=0,panY=0;
function screen(){
  const M=basis(val('rot')),s=Math.min(cv.clientWidth,cv.clientHeight)*val('zoom')/100/S.N;
  const a=M.a*s,b=M.b*s,c=M.c*s,d=M.d*s,mid=S.N/2;
  return {a,b,c,d,e:cv.clientWidth/2-(a+c)*mid+panX,f:cv.clientHeight/2-(b+d)*mid+panY,s};
}
const P=(M,x,y)=>[M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f];
function toGrid(px,py){const M=screen(),det=M.a*M.d-M.b*M.c,x=px-M.e,y=py-M.f;return [(M.d*x-M.c*y)/det,(-M.b*x+M.a*y)/det];}
const dist=(M,u,v)=>Math.hypot(M.a*u+M.c*v,M.b*u+M.d*v);

