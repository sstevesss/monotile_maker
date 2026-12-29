const run=require('./h.js'),fs=require('fs');
run(async p=>{await p.evaluate(s=>__ev(s),fs.readFileSync('/tmp/w/solid.js','utf8'));
 const r=await p.evaluate(()=>__ev(`(async()=>{const log=[];const o0=colour;colour=(s,g)=>{const c=window.__sc&&window.__sc(s,g);return c||o0(s,g);};
 const jobs=[['Cogwheels','tetrahedron',24,'Tetrahedron: Cogwheels'],['Pinwheels','cube',24,'Cube: Pinwheels'],['Leaves','octahedron',16,'Octahedron: Leaves'],['Cogwheels','icosahedron',60,'Icosahedron: Cogwheels'],['Snowflakes','dodecahedron',120,'Dodecahedron: Snowflakes'],['Neon','icosahedron',60,'Icosahedron: Neon']];
 const Z=560,out=document.createElement('canvas');out.width=3*Z;out.height=2*(Z+50);const c=out.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,out.width,out.height);
 let i=0;for(const [d,n,t,cap] of jobs){useStarter([...STARTERS,...HOLIDAYS].find(s=>s.name===d));await new Promise(r=>setTimeout(r,500));const b=n==='dodecahedron'?'icosahedron':n,pl=SOL.plans(b,200,1.25).sort((x,y)=>Math.abs(x.tiles-t)-Math.abs(y.tiles-t)||x.k-y.k)[0];if(!pl){log.push(d+' '+n+' none');i++;continue;}
  let t0=performance.now();const pr=SOL.prove(b,pl,61),t1=performance.now();SOL.pictures(b,pl,pr,460);await new Promise(r=>setTimeout(r,500));const t2=performance.now(),pics=SOL.pictures(b,pl,pr,460);const t3=performance.now();
  const cx=(i%3+.5)*Z,cy=Math.floor(i/3)*(Z+50)+Z/2,ax=.42,ay=b==='cube'?.62:n==='tetrahedron'?.25:.35;const go=()=>n==='dodecahedron'?SOL.dodeca(c,cx,cy,Z*.46,pr,pics,460,ax,ay):SOL.show(c,cx,cy,Z*.46,n,pl,pr,pics,460,ax,ay);go();c.fillStyle='#222';c.font='26px sans-serif';c.textAlign='center';c.fillText(cap,cx,cy+Z/2+22);
  log.push([d,n,'tiles',pl.tiles.toFixed(1),'stretch',pl.k.toFixed(3),'bad',pr.bad,'colours',pr.K,'plan ms',(t1-t0).toFixed(0),'faces ms',(t3-t2).toFixed(0)].join(' '));i++;}
 window.__png=out.toDataURL('image/png');return log;})()`));console.log(r.join('\n'));
 fs.writeFileSync('/tmp/w/solids5.png',Buffer.from((await p.evaluate(()=>window.__png)).split(',')[1],'base64'));});
