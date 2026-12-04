// ---------- Ammann-Beenker ----------
// Squares and 45-degree rhombs, taken as a slice through a four-dimensional grid. Each side
// carries an arrow, which depends only on where that side sits in the two hidden dimensions.
function abTiles(radius){
  const dir=[0,1,2,3].map(k=>[Math.cos(k*Math.PI/4),Math.sin(k*Math.PI/4)]),hidden=[0,1,2,3].map(k=>[Math.cos(3*k*Math.PI/4),Math.sin(3*k*Math.PI/4)]);
  const proj=(n,B)=>[n[0]*B[0][0]+n[1]*B[1][0]+n[2]*B[2][0]+n[3]*B[3][0],n[0]*B[0][1]+n[1]*B[1][1]+n[2]*B[2][1]+n[3]*B[3][1]];
  const H=0.5+Math.SQRT1_2,H2=H*Math.SQRT2;
  const inside=([x,y])=>Math.abs(x)<H&&Math.abs(y)<H&&Math.abs(x+y)<H2&&Math.abs(x-y)<H2;
  const id=n=>((n[0]+100)*201+n[1]+100)*40401+(n[2]+100)*201+n[3]+100;
  const seen=new Map(),todo=[[0,0,0,0]];seen.set(id(todo[0]),{n:todo[0],p:[0,0]});
  while(todo.length){
    const n=todo.pop();
    for(let k=0;k<4;k++)for(const d of [1,-1]){
      const m=n.slice();m[k]+=d;const key=id(m);if(seen.has(key)||!inside(proj(m,hidden)))continue;
      const p=proj(m,dir);if(Math.hypot(p[0],p[1])>radius)continue;
      seen.set(key,{n:m,p});todo.push(m);
    }
  }
  const step=(n,k)=>{const m=n.slice();m[k]++;return m;},out=[];
  // does the arrow on the side from a to b run from b back to a?
  const back=(a,b)=>{
    const k=a.n.findIndex((v,i)=>v!==b.n[i]),m=proj(a.n.map((v,i)=>(v+b.n[i])/2),hidden);
    return (m[0]*hidden[k][0]+m[1]*hidden[k][1]>0)===(b.n[k]>a.n[k])?0:1;
  };
  for(const {n} of seen.values())for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
    let v=[n,step(n,i),step(step(n,i),j),step(n,j)].map(m=>seen.get(id(m)));
    if(v.some(x=>!x))continue;
    const square=j-i===2;
    if(j-i===3)v=[v[1],v[2],v[3],v[0]];// start rhombs at a sharp corner
    const area=v.reduce((sum,x,c)=>{const y=v[(c+1)%4];return sum+x.p[0]*y.p[1]-y.p[0]*x.p[1];},0);
    if(area<0)v=[v[0],v[3],v[2],v[1]];
    if(square){// start squares so their arrows read: with, with, against, against
      const flags=v.map((x,c)=>back(x,v[(c+1)%4])).join(''),at=[0,1,2,3].find(r=>(flags+flags).slice(r,r+4)==='0011');
      v=v.map((_,c)=>v[(c+at)%4]);
    }
    out.push({col:square?0:1,v:v.map(x=>x.p)});
  }
  return out;
}

