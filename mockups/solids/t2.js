const run=require('./h.js'),fs=require('fs');
run(async p=>{await p.evaluate(s=>__ev(s),fs.readFileSync('/tmp/w/solid.js','utf8'));
 const r=await p.evaluate(()=>__ev(`(()=>{const out=[];const o0=colour;colour=(s,g)=>{const c=window.__sc&&window.__sc(s,g);return c||o0(s,g);};
 for(const st of [...STARTERS,...HOLIDAYS]){if(!st.d){out.push(st.name+' (never repeats)');continue;}try{useStarter(st);}catch(e){out.push(st.name+' ERR '+e);continue;}
  let row=st.name+' '+G.sym+' x'+S.count;for(const n of ['tetrahedron','cube','octahedron','icosahedron']){const pl=SOL.plans(n,130,1.25),b=pl.filter(q=>q.k<1.001),q=(b.length?b:pl.slice().sort((a,b)=>a.k-b.k)).find(q=>q.tiles>=(n==='icosahedron'?30:12));if(!q)continue;const r=SOL.prove(n,q,61);row+=' ; '+n.slice(0,5)+' '+q.tiles.toFixed(0)+' k'+q.k.toFixed(2)+(r.bad?' BAD'+r.bad+'/'+r.tot+' '+r.pmax:' ok')+' K'+r.K;}out.push(row);}return out;})()`));console.log(r.join('\n'));});
