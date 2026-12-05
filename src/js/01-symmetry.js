// ---------- symmetry ----------
// A group element is an integer affine map [a,b,c,d,e,f]: (x,y) -> (ax+cy+e, bx+dy+f).
const I=[1,0,0,1,0,0];
const comp=(g,h)=>[g[0]*h[0]+g[2]*h[1], g[1]*h[0]+g[3]*h[1], g[0]*h[2]+g[2]*h[3], g[1]*h[2]+g[3]*h[3],
  g[0]*h[4]+g[2]*h[5]+g[4], g[1]*h[4]+g[3]*h[5]+g[5]];
const inv=g=>{const det=g[0]*g[3]-g[1]*g[2],a=g[3]*det,b=-g[1]*det,c=-g[2]*det,d=g[0]*det;
  return [a,b,c,d,-(a*g[4]+c*g[5]),-(b*g[4]+d*g[5])];};
const ap=(g,x,y)=>[g[0]*x+g[2]*y+g[4], g[1]*x+g[3]*y+g[5]];
const same=(g,h)=>g.every((v,i)=>v===h[i]);
const GROUPS={
  p1:N=>({W:N,H:N,ops:[I]}),
  p2:N=>({W:2*N,H:N,ops:[I,[-1,0,0,-1,0,0]]}),
  p4:N=>({W:2*N,H:2*N,ops:[I,[0,1,-1,0,0,0],[-1,0,0,-1,0,0],[0,-1,1,0,0,0]]}),
  pg:N=>({W:N,H:2*N,ops:[I,[-1,0,0,1,0,N]]}),
  pgg:N=>({W:2*N,H:2*N,ops:[I,[-1,0,0,-1,0,0],[1,0,0,-1,N,N],[-1,0,0,1,N,N]]}),
  // mirror groups (phase 9c). Mirrors run along cell edges (x = whole multiples of N), so no cell is cut and
  // the N x N square base is a whole tile. pm: mirrors x=0 and x=N. cm: the same mirrors, with every other
  // strip slid half a step (the slide (N,N)), so top and bottom match flipped. pmg: the same mirrors, with
  // half turns about (N/2,0) and (N/2,N) between them.
  pm:N=>({W:2*N,H:N,ops:[I,[-1,0,0,1,0,0]]}),
  cm:N=>({W:2*N,H:2*N,ops:[I,[-1,0,0,1,0,0],[1,0,0,1,N,N],[-1,0,0,1,N,N]]}),
  pmg:N=>({W:2*N,H:2*N,ops:[I,[-1,0,0,1,0,0],[-1,0,0,-1,N,0],[1,0,0,-1,N,0]]})
};
const FREE_ANGLE={p1:true,p2:true};

