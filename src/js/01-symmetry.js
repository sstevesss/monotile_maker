// ---------- symmetry ----------
// A group element is an integer affine map [a,b,c,d,e,f]: (x,y) -> (ax+cy+e, bx+dy+f).
const I=[1,0,0,1,0,0];
const comp=(g,h)=>[g[0]*h[0]+g[2]*h[1], g[1]*h[0]+g[3]*h[1], g[0]*h[2]+g[2]*h[3], g[1]*h[2]+g[3]*h[3],
  g[0]*h[4]+g[2]*h[5]+g[4], g[1]*h[4]+g[3]*h[5]+g[5]];
const inv=g=>{const det=g[0]*g[3]-g[1]*g[2],a=g[3]*det,b=-g[1]*det,c=-g[2]*det,d=g[0]*det;
  return [a,b,c,d,-(a*g[4]+c*g[5]),-(b*g[4]+d*g[5])];};
const ap=(g,x,y)=>[g[0]*x+g[2]*y+g[4], g[1]*x+g[3]*y+g[5]];
const same=(g,h)=>g.every((v,i)=>v===h[i]);
// every map the generators make, each once, shifts taken within the W x H repeat (I first)
function closure(W,H,gens){
  const key=g=>g.join(','),norm=g=>[g[0],g[1],g[2],g[3],mod(g[4],W),mod(g[5],H)],out=[I],seen=new Set([key(I)]);
  for(let i=0;i<out.length;i++)for(const h of gens){const c=norm(comp(out[i],h));if(!seen.has(key(c))){seen.add(key(c));out.push(c);}}
  return out;
}
// Groups with more than four copies in a repeat get a colour plan: each copy's colour comes from where its
// starting square sits, in a 2 x 2 pattern (like Slide), so no two copies that touch, even at a corner, match.
// Needs W/N and H/N even.
function withPlan(N,Gr){
  Gr.paint4=Gr.ops.map(o=>{const c=ap(o,N/2,N/2);return mod(Math.floor(c[0]/N),2)+2*mod(Math.floor(c[1]/N),2);});return Gr;}
// Strips (phase 18d, 02e): a kind of cell that belongs to no tile, the air between the rows of a one-way repeat. It is stored as species AIR
// (tileKey has room for s < 16) and owner() always answers the one shared object AIRO, whatever the copy.
const AIR=15,AIRO=Object.freeze({s:AIR,t:I});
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
  pmg:N=>({W:2*N,H:2*N,ops:[I,[-1,0,0,1,0,0],[-1,0,0,-1,N,0],[1,0,0,-1,N,0]]}),
  // phase 9d. cmm: mirrors x=0, x=N, y=0, y=2N, and the slide (N,2N); the square's top edge matches itself turned
  // round its middle (N/2,N). p4g: a box of mirrors x,y = 0 and 2N with a quarter turn about its middle (N,N);
  // the square's left and bottom edges lie on mirrors, its right and top edges are matched by the quarter turn.
  cmm:N=>withPlan(N,{W:2*N,H:4*N,ops:closure(2*N,4*N,[[-1,0,0,1,0,0],[1,0,0,-1,0,0],[1,0,0,1,N,2*N]])}),
  p4g:N=>withPlan(N,{W:4*N,H:4*N,ops:closure(4*N,4*N,[[-1,0,0,1,0,0],[1,0,0,-1,0,0],[0,1,-1,0,2*N,0]])}),
  // phase 9e. pmm: mirrors on all four sides of the square (x,y = 0 and N), so in One tile its shape is fixed
  // ("locked"); in Two tiles the line between A and B inside it can move.
  pmm:N=>({W:2*N,H:2*N,ops:[I,[-1,0,0,1,0,0],[1,0,0,-1,0,0],[-1,0,0,-1,0,0]],locked:true}),
  // phase 9f. p4m: the Mirror boxes tile, with one more mirror across its diagonal that would cut cells in half, so it
  // only acts on paint ("inner" maps, in the starting square's own coordinates; innerAt is that square's middle and
  // innerLines its inner mirrors). One tile only: with two tiles it becomes its "plain" kind.
  p4m:N=>({...GROUPS.pmm(N),inner:[I,[0,1,1,0,0,0]],innerAt:[N/2,N/2],innerLines:[[[0,0],[N,N]]],plain:'pmm'})
};
const FREE_ANGLE={p1:true,p2:true};
// phase 9g: kinds of repeat that may be stretched (Stretch slider): every square kind without quarter turns
const STRETCHY={p1:true,p2:true,pg:true,pgg:true,pm:true,cm:true,pmg:true,cmm:true,pmm:true};

