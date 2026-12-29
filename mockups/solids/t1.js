const run=require('./h.js'),fs=require('fs');
run(async p=>{await p.evaluate(s=>__ev(s),fs.readFileSync('/tmp/w/solid.js','utf8'));
 const r=await p.evaluate(()=>__ev(`(()=>{const out=[];for(const g of GRIDS)for(const sym of Object.keys(g.groups)){if(g.strip)continue;
  fresh(g.sizes[0],sym,1);const row=[sym,(g.names[sym]||[])[0],(g.names[sym]||[])[3]];
  for(const n of ['tetrahedron','cube','octahedron','icosahedron']){let pl=[];try{pl=SOL.plans(n,150,n==='tetrahedron'?1.6:1.02);}catch(e){row.push('ERR '+e);continue;}
   if(!pl.length){row.push('-');continue;}
   const b=pl.filter(q=>q.k<1.001),use=(b.length?b:pl.slice().sort((a,b)=>a.k-b.k)).slice(0,2);let t='';
   for(const q of use){const r=SOL.prove(n,q,61);t+=(t?' | ':'')+r.big+(r.small?'+'+r.small:'')+'/'+q.tiles.toFixed(1)+' k'+q.k.toFixed(2)+(r.bad?' BAD'+r.bad:' ok')+' col'+r.K+(r.self?' self'+r.self:'')+(r.clash?' clash'+r.clash:'')+' a'+r.areas;}
   row.push(t+' {'+pl.filter(q=>q.k<1.001).map(q=>Math.round(q.tiles)).slice(0,9)+'}');}
  out.push(row.join(' ; '));}return out;})()`));console.log(r.join('\n'));});
