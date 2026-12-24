const run=require('./h.js'),fs=require('fs');
run(async p=>{await p.evaluate(s=>__ev(s),fs.readFileSync('/tmp/w/solid2.js','utf8'));
 const r=await p.evaluate(()=>__ev(`(async()=>{const log=[];const o0=colour;colour=(s,g)=>{const c=window.__sc&&window.__sc(s,g);return c||o0(s,g);};
 const med=a=>a.sort((x,y)=>x-y)[a.length>>1].toFixed(1);
 for(const [d,n,t] of [['Pinwheels','cube',24],['Leaves','octahedron',16],['Cogwheels','icosahedron',60],['Neon','icosahedron',60],['Snowflakes','icosahedron',120]]){useStarter([...STARTERS,...HOLIDAYS].find(s=>s.name===d));await new Promise(r=>setTimeout(r,400));
  const pl=SOL.plans(n,200,1.25).sort((x,y)=>Math.abs(x.tiles-t)-Math.abs(y.tiles-t)||x.k-y.k)[0],pr=SOL.prove(n,pl,61),c=document.createElement('canvas').getContext('2d');
  for(const sl of ['x','screen']){window.__slot=sl;SOL.pictures(n,pl,pr,400);await new Promise(r=>setTimeout(r,400));const a=[];for(let i=0;i<7;i++){const t0=performance.now(),q=SOL.pictures(n,pl,pr,400);c.drawImage(q[q.length-1],0,0);c.getImageData(0,0,1,1);a.push(performance.now()-t0);}log.push(d+' '+n+' all faces '+pr.ch.length+' '+sl+' '+med(a)+' ms');}}
 // today's one flat repeat, for comparison
 useStarter(STARTERS.find(s=>s.name==='Cogwheels'));await new Promise(r=>setTimeout(r,300));{const cv2=document.createElement('canvas');cv2.width=cv2.height=2048;const x=cv2.getContext('2d'),T=spTable(),row=spRowSpan(T),B=basis(0),W=Math.round(2048/T.PW),H=Math.round(2048/T.PH),a=[];for(let i=0;i<7;i++){const t0=performance.now();render(x,spAtlasMap(W,H,T,row,W/G.W),2048,2048,1,{slot:'screen'});x.getImageData(0,0,1,1);a.push(performance.now()-t0);}log.push('flat repeat 2048 as the Ball draws it '+med(a)+' ms');}
 // badly sculpted tiles: random cells handed to a neighbour, then the same proof
 let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;let runs=0,bad=0,worst=0;
 for(const [sym,ns] of [['p4',['cube','tetrahedron']],['p2',['tetrahedron']],['p3',['octahedron']],['p6',['tetrahedron','octahedron','icosahedron']],['p31m',['octahedron']],['fp6',['icosahedron','octahedron']],['qp4d',['cube']],['p4g',['cube']],['tpgg',['tetrahedron']],['cmm',['tetrahedron']]])for(const cnt of [1,2]){fresh(gridOf(sym).sizes[0],sym,cnt);
  for(let i=0,ch=0;i<4000&&ch<150;i++){const k=Math.floor(rnd()*G.K),c=G.cells[k],st=GRID.steps(c[0],c[1]),d=st[Math.floor(rnd()*st.length)],a=owner(c[0],c[1]),b=owner(c[0]+d[0],c[1]+d[1]);if(is(a,b))continue;S.h=S.h.slice();S.s=S.s.slice();assign(c[0],c[1],b);ch++;}
  for(const n of ns){const pl=SOL.plans(n,260,1.25).filter(q=>q.tiles>=(n==='icosahedron'?60:12)).sort((a,b)=>a.k-b.k||a.tiles-b.tiles)[0];const r=SOL.prove(n,pl,97);runs++;if(r.bad)bad++;worst=Math.max(worst,r.K);}}
 log.push('sculpted at random: '+runs+' solids, with a mismatch '+bad+', most colours needed '+worst);
 return log;})()`));console.log(r.join('\n'));});
