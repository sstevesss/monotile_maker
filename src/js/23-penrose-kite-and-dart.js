// ---------- Penrose kite and dart ----------
// Half-tiles [type, A, B, C]: type 0 is half a kite, 1 half a dart, and A to B is the line of symmetry.
// The way round of each child is the only one that obeys Penrose's matching rules.
function kiteTriangles(levels){
  const PHI=(1+Math.sqrt(5))/2,polar=a=>[Math.cos(a),Math.sin(a)],at=(p,q,f)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
  let list=[];
  for(let i=0;i<10;i++){
    let B=polar((2*i-1)*Math.PI/10),C=polar((2*i+1)*Math.PI/10);if(i%2===0)[B,C]=[C,B];
    list.push([0,[0,0],B,C]);
  }
  for(let n=0;n<levels;n++){
    const next=[];
    for(const [type,A,B,C] of list){
      if(type===0){const Q=at(A,B,1/PHI),R=at(A,C,1/(PHI*PHI));next.push([0,C,Q,B],[0,C,Q,R],[1,R,A,Q]);}
      else{const R=at(B,C,1/PHI);next.push([0,B,A,R],[1,R,C,A]);}
    }
    list=next;
  }
  const scale=PHI**(levels+1);// short sides come out 1 long
  return list.map(([t,...v])=>[t,...v.map(p=>[p[0]*scale,p[1]*scale])]);
}
// whole tiles as corner lists, anticlockwise: kites from the nose, darts from a wing tip
function kiteTiles(levels){
  const seen=new Map(),out=[];
  const area=v=>v.reduce((sum,p,i)=>{const q=v[(i+1)%v.length];return sum+p[0]*q[1]-q[0]*p[1];},0);
  for(const [type,A,B,C] of kiteTriangles(levels)){
    const key=type+':'+[A,B].map(p=>Math.round(p[0]*1000)+','+Math.round(p[1]*1000)).join(';');
    const other=seen.get(key);
    if(!other){seen.set(key,C);continue;}
    seen.delete(key);
    let v=type===0?[A,other,B,C]:[other,B,C,A];
    if(area(v)<0)v=type===0?[A,C,B,other]:[C,B,other,A];
    out.push({col:type,v,A,B});
  }
  return out;
}

