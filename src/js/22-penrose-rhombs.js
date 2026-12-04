// ---------- Penrose rhombs ----------
// Made by repeatedly splitting Robinson triangles; two mirror-image halves make each rhomb.
function roseTriangles(levels){
  const PHI=(1+Math.sqrt(5))/2,polar=a=>[Math.cos(a),Math.sin(a)];
  const between=(p,q)=>[p[0]+(q[0]-p[0])/PHI,p[1]+(q[1]-p[1])/PHI];
  let list=[];
  for(let i=0;i<10;i++){
    let B=polar((2*i-1)*Math.PI/10),C=polar((2*i+1)*Math.PI/10);if(i%2===0)[B,C]=[C,B];
    list.push([0,[0,0],B,C]);
  }
  for(let n=0;n<levels;n++){
    const next=[];
    for(const [col,A,B,C] of list){
      if(col===0){const P=between(A,B);next.push([0,C,P,B],[1,P,C,A]);}
      else{const Q=between(B,A),R=between(B,C);next.push([1,R,C,A],[1,Q,R,B],[0,R,Q,A]);}
    }
    list=next;
  }
  const scale=PHI**levels;
  return list.map(([c,...v])=>[c,...v.map(p=>[p[0]*scale,p[1]*scale])]);
}
// whole rhombs as corner lists [A, B, D, C]
function roseRhombs(levels){
  const seen=new Map(),out=[];
  for(const [col,A,B,C] of roseTriangles(levels)){
    const key=col+':'+Math.round((B[0]+C[0])*500)+','+Math.round((B[1]+C[1])*500);
    const other=seen.get(key);
    if(other){const same=Math.hypot(other.B[0]-B[0],other.B[1]-B[1])<1e-6;out.push({col,v:[other.A,other.B,A,other.C],same});seen.delete(key);}
    else seen.set(key,{A,B,C});
  }
  return out;
}

