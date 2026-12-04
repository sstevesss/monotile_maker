// ---------- Ammann A2 ----------
// Two golden bees: an L shape that splits into two smaller copies of itself.
const BEE_ROOT=Math.sqrt((1+Math.sqrt(5))/2);
const BEE=(p=>[[0,0],[p(5),0],[p(5),p(2)],[p(3),p(2)],[p(3),p(4)],[0,p(4)]])(k=>BEE_ROOT**k);
function beeTiles(levels){
  const r=1/BEE_ROOT,out=[];
  const kids=[[[0,-r,r,0,0,BEE_ROOT**4],1],[[-r*r,0,0,r*r,BEE_ROOT**5,0],2]];
  (function split(t,n){if(n<2){out.push({t,k:n});return;}for(const [m,down] of kids)split(mulT(t,m),n-down);})([1,0,0,1,0,0],levels);
  // put a roomy part of the big L at the middle, with the small tile's shortest side 1 long
  const g=BEE_ROOT**levels,all=[g,0,0,g,-1.25*g,-1.15*g];
  return out.map(q=>{const t=mulT(all,q.t),f=q.k?r:1;return {k:q.k,t:[t[0]*f,t[1]*f,t[2]*f,t[3]*f,t[4],t[5]]};});
}

