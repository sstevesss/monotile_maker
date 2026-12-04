// ---------- geometry ----------
const val=id=>+$(id).value;
const angle=()=>(FREE_ANGLE[S.sym]?val('angle'):90)*Math.PI/180;
// linear map from pixel units to a space where one pixel edge has length 1
function basis(rotDeg){
  const th=angle(),r=rotDeg*Math.PI/180+Math.PI/4;
  return {a:Math.cos(r-th/2),b:Math.sin(r-th/2),c:Math.cos(r+th/2),d:Math.sin(r+th/2)};
}
function screen(){
  const M=basis(val('rot')),s=Math.min(cv.clientWidth,cv.clientHeight)*val('zoom')/100/S.N;
  const a=M.a*s,b=M.b*s,c=M.c*s,d=M.d*s,mid=S.N/2;
  return {a,b,c,d,e:cv.clientWidth/2-(a+c)*mid,f:cv.clientHeight/2-(b+d)*mid,s};
}
const P=(M,x,y)=>[M.a*x+M.c*y+M.e,M.b*x+M.d*y+M.f];
function toGrid(px,py){const M=screen(),det=M.a*M.d-M.b*M.c,x=px-M.e,y=py-M.f;return [(M.d*x-M.c*y)/det,(-M.b*x+M.a*y)/det];}
const dist=(M,u,v)=>Math.hypot(M.a*u+M.c*v,M.b*u+M.d*v);

