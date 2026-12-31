// ---------- fit to a target shape ----------
// Grow a tile cell by cell, always taking the best-scoring neighbour whose matching set is unused.
function grow(score,start,species=0,limit=G.K,used=new Set()){
  const heap=[],seen=new Set();let taken=0;
  const put=(x,y)=>{const key=x+','+y;if(seen.has(key))return;seen.add(key);
    const item=[score(...GRID.centre(x,y)),x,y];let i=heap.push(item)-1;
    while(i){const p=(i-1)>>1;if(heap[p][0]>=item[0])break;heap[i]=heap[p];i=p;}heap[i]=item;};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;
      if(c+1<heap.length&&heap[c+1][0]>heap[c][0])c++;if(heap[c][0]<=last[0])break;heap[i]=heap[c];i=c;}heap[i]=last;}return top;};
  put(...start);
  while(heap.length&&taken<limit&&used.size<G.K){
    const [,x,y]=pop(),{k,g}=lookup(x,y);if(used.has(k))continue;
    used.add(k);taken++;S.h[k]=inv(g);S.s[k]=species;for(const [dx,dy] of GRID.steps(x,y))put(x+dx,y+dy);
  }
  return used;
}
const shareA=()=>val('balance')/100;
// the second tile takes everything the first left over
function growRest(used,other){
  const N=S.N,first=1-other;
  // start beside the first tile
  let start=null;
  for(const [x,y] of tilePixels(first)){for(const [dx,dy] of GRID.steps(x,y))if(!used.has(lookup(x+dx,y+dy).k)){start=[x+dx,y+dy];break;}if(start)break;}
  if(!start)return;
  // distances are measured from the start cell's first corner
  const c0=GRID.corners(...start)[0];
  grow((x,y)=>-Math.hypot(x-c0[0],y-c0[1]),start,other,G.K,used);
  // pockets it could not reach join whichever tile they touch
  for(let pass=0;used.size<G.K&&pass<N;pass++)for(let k=0;k<G.K;k++){
    if(used.has(k))continue;
    search:for(const op of G.ops){
      const [x,y]=GRID.cellAt(...ap(op,...G.centres[k]));
      for(const [dx,dy] of GRID.steps(x,y)){const n=lookup(x+dx,y+dy);if(used.has(n.k)){const o=owner(x+dx,y+dy);used.add(k);assign(x,y,o);break search;}}
    }
  }
}
// relabel which copy counts as "the" tile, so each highlighted tile sits near the middle
function recentre(){
  for(let s=0;s<S.count;s++){
    const px=tilePixels(s);if(!px.length)continue;
    const cs=px.map(p=>GRID.centre(...p)),mean=[0,1].map(i=>cs.reduce((t,p)=>t+p[i],0)/px.length);
    const shift=lookup(...GRID.cellAt(mean[0],mean[1])).g;
    if(shift[0]===1&&shift[3]===1)S.h=S.h.map((h,k)=>S.s[k]===s?comp(h,shift):h);
  }
}
// begin: done right after the state for Undo is taken (the button makes the round tile a design of its own)
function roundest(begin){
  commit(()=>{
    if(begin)begin();
    if(G.strip){S={...S,...stripStart()};return;}   // growing a round shape would fill the air round a strip (02e)
    const N=S.N,M=screen();
    if(S.count===1){const c=[N/2,N/2];grow((x,y)=>-dist(M,x-c[0],y-c[1]),GRID.cellAt(c[0],c[1]));return;}
    // two tiles: each cell set goes to the nearer of two centres, weighted to give the chosen sizes
    const centres=[[N/4,N/4],[3*N/4,3*N/4]],near=[0,1].map(()=>[]);
    for(let k=0;k<G.K;k++)for(let s=0;s<2;s++){
      let best=null;
      for(const op of G.ops){
        const [px,py]=ap(op,...G.centres[k]);
        for(let m=-2;m<=2;m++)for(let n=-2;n<=2;n++){
          const x=px+m*G.W,y=py+n*G.H,d=dist(M,x-centres[s][0],y-centres[s][1])**2;
          if(!best||d<best.d-1e-9)best={d,x,y};
        }
      }
      near[s][k]=best;
    }
    // weight w favours tile A; take the value that gives A its share
    const gap=near[0].map((a,k)=>a.d-near[1][k].d).sort((a,b)=>a-b),w=gap[Math.min(G.K-1,Math.floor(shareA()*G.K))];
    for(let k=0;k<G.K;k++){
      const s=near[0][k].d-near[1][k].d<w?0:1,p=near[s][k],{g}=lookup(...GRID.cellAt(p.x,p.y));
      S.s[k]=s;S.h[k]=inv(g);
    }
    tidy();recentre();
  });
}
