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
// with the Spiral view on (07b), screen() and toGrid() are the spiral's: screen() is the flat map that matches it to first order
// at the pointer, so every tool that measures with it works unchanged; flatScreen() is the plain flat view (the atlas, thumbnails)
function screen(){return spiralOn()?spiralScreen():flatScreen();}
function flatScreen(){
  const M=basis(val('rot')),s=Math.min(cv.clientWidth,cv.clientHeight)*val('zoom')/100/S.N;
  const a=M.a*s,b=M.b*s,c=M.c*s,d=M.d*s,mid=S.N/2;
  // the lattice point at the screen's middle is the tile's middle, except that a strip may be centred higher or lower (stripViewY, 02e)
  const cy=stripViewY(single),x=cy===mid?(a+c)*mid:a*mid+c*cy,y=cy===mid?(b+d)*mid:b*mid+d*cy;
  return {a,b,c,d,e:cv.clientWidth/2-x+panX,f:cv.clientHeight/2-y+panY,s};
}
const P=(M,x,y)=>[M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f];
// where a lattice point is really drawn: P(M,...) on the flat view; on the Spiral view (07b) the bent place, whatever M is. Overlays use PT for
// what they draw and for hit tests, and P with a flat window M (spiralWin) only for the sums of a drag in hand
const PT=(M,x,y)=>spiralOn()?spiralFrom(x,y):[M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f];
function toGrid(px,py){if(spiralOn())return spiralToGrid(px,py);const M=screen(),det=M.a*M.d-M.b*M.c,x=px-M.e,y=py-M.f;return [(M.d*x-M.c*y)/det,(-M.b*x+M.a*y)/det];}
// the middle of what is shown, where a new thing is put (a photo) or the copy nearest 'the middle' is looked for; on the Spiral view the middle is the
// centre (nothing sensible lives there), so it is a point to one side of it, or the middle of the screen when the centre is panned well away (07b)
function viewMid(){return spiralOn()?spViewMid():[(cv.clientWidth||innerWidth)/2,(cv.clientHeight||innerHeight)/2];}
const dist=(M,u,v)=>Math.hypot(M.a*u+M.c*v,M.b*u+M.d*v);

