const run=require('./h.js'),fs=require('fs');
run(async p=>{await p.evaluate(s=>__ev(s),fs.readFileSync('/tmp/w/solid.js','utf8'));
 const r=await p.evaluate(()=>__ev(`(async()=>{const o0=colour;colour=(s,g)=>{const c=window.__sc&&window.__sc(s,g);return c||o0(s,g);};
 const out=document.createElement('canvas');out.width=1760;out.height=900;const c=out.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,1760,900);const log=[];
 for(const [d,name,t,ox,oy,L] of [['Pinwheels','cube',24,60,270,200],['Cogwheels','icosahedron',60,920,270,140]]){
  useStarter(STARTERS.find(s=>s.name===d));await new Promise(r=>setTimeout(r,400));
  const pl=SOL.plans(name,200,1.25).sort((x,y)=>Math.abs(x.tiles-t)-Math.abs(y.tiles-t)||x.k-y.k)[0],pr=SOL.prove(name,pl,61),px=460;SOL.pictures(name,pl,pr,px);await new Promise(r=>setTimeout(r,400));const pics=SOL.pictures(name,pl,pr,px),F=SOL.SO[name].F,n=pr.n,h=Math.sqrt(3)/2;
  // lay the faces flat: start with face 0 and grow along edges to the wanted places
  const want=name==='cube'?[[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]].map(q=>[[0,0],[1,0],[1,1],[0,1]].map(e=>[q[0]+e[0],q[1]+e[1]])):[].concat(...[0,1,2,3,4].map(i=>[[[i+.5,0],[i+1,h],[i,h]],[[i,h],[i+1,h],[i+.5,2*h]],[[i+1,h],[i+1.5,2*h],[i+.5,2*h]],[[i+.5,2*h],[i+1.5,2*h],[i+1,3*h]]].map(t=>t)));
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<1e-6,placed=want.map(()=>null);
  // flat corners go clockwise on paper seen from outside: y down keeps the pictures' own handedness
  placed[0]={f:0,c:want[0]};const todo=[0];while(todo.length){const i=todo.shift(),a=placed[i];for(let e=0;e<n;e++){const A=a.c[e],B=a.c[(e+1)%n],j=want.findIndex((w,k)=>!placed[k]&&w.some(q=>near(q,A))&&w.some(q=>near(q,B)));if(j<0)continue;const lk=pr.links.find(l=>l[0]===a.f&&l[1]===e),g=lk[2],ee=lk[3],w=want[j],s=w.findIndex(q=>near(q,B));const cs=[];for(let k=0;k<n;k++)cs[(ee+k)%n]=w[(s+k)%n];if(!near(cs[(ee+1)%n],A)){log.push('turned '+name);}placed[j]={f:g,c:cs};todo.push(j);}}
  log.push(name+' faces used '+new Set(placed.map(q=>q.f)).size+' of '+F.length);
  const Pp=q=>[ox+q[0]*L,oy-(name==='cube'?L*1:0)+q[1]*L],line=(a,b,dash,w)=>{c.setLineDash(dash);c.lineWidth=w;c.beginPath();c.moveTo(...Pp(a));c.lineTo(...Pp(b));c.stroke();c.setLineDash([]);};
  const tabs=[],folds=[],cuts=[],seen=new Set();
  placed.forEach((q,i)=>{for(let e=0;e<n;e++){const A=q.c[e],B=q.c[(e+1)%n],j=placed.findIndex((z,k)=>k!==i&&z.c.some(v=>near(v,A))&&z.c.some(v=>near(v,B)));if(j>=0){if(i<j)folds.push([A,B]);continue;}
   const vs=[F[q.f][e],F[q.f][(e+1)%n]].sort().join();if(seen.has(vs))cuts.push([A,B]);else{seen.add(vs);tabs.push([A,B]);}}});
  const tab=(A,B)=>{const u=[B[0]-A[0],B[1]-A[1]],m=[u[1],-u[0]],d=.17,s=.17*1;return [A,[A[0]+u[0]*s+m[0]*d,A[1]+u[1]*s+m[1]*d],[B[0]-u[0]*s+m[0]*d,B[1]-u[1]*s+m[1]*d],B];};
  for(const [A,B] of tabs){const T=tab(A,B).map(Pp);c.beginPath();T.forEach((z,i)=>c[i?'lineTo':'moveTo'](...z));c.fillStyle='#e6e6e6';c.fill();c.strokeStyle='#111';c.lineWidth=2.5;c.stroke();}
  for(const q of placed){const [a,b]=[Pp(q.c[0]),Pp(q.c[1])],z=Pp(q.c[n-1]),hy=n===3?px*h:px,u=n===3?px/2:0,m0=(b[0]-a[0])/px,m1=(b[1]-a[1])/px,m2=(z[0]-a[0]-m0*u)/hy,m3=(z[1]-a[1]-m1*u)/hy;c.save();c.beginPath();const P3=q.c.map(Pp),g=P3.reduce((t,v)=>[t[0]+v[0]/n,t[1]+v[1]/n],[0,0]);P3.forEach((v,i)=>{const e=.6/Math.hypot(v[0]-g[0],v[1]-g[1]);c[i?'lineTo':'moveTo'](v[0]+(v[0]-g[0])*e,v[1]+(v[1]-g[1])*e);});c.clip();c.transform(m0,m1,m2,m3,a[0]-m0*8-m2*8,a[1]-m1*8-m3*8);c.imageSmoothingQuality='high';c.drawImage(pics[q.f],0,0);c.restore();}
  c.strokeStyle='#111';for(const [A,B] of cuts)line(A,B,[],3);for(const [A,B] of [...folds,...tabs]){c.strokeStyle='#fff';line(A,B,[],3.5);c.strokeStyle='#111';line(A,B,[7,6],2);}
  c.fillStyle='#222';c.font='26px sans-serif';c.textAlign='center';c.fillText(name==='cube'?'A cube with Pinwheels':'An icosahedron with Cogwheels',name==='cube'?460:1305,770);log.push(tabs.length+' tabs '+cuts.length+' plain cut edges '+folds.length+' folds');
 }
 c.fillStyle='#222';c.font='24px sans-serif';c.fillText('Solid line: cut.   Dashed line: fold.   Grey: glue tab.   The pattern simply runs across them.',880,850);
 window.__png=out.toDataURL('image/png');return log;})()`));console.log(r.join('\n'));
 fs.writeFileSync('/tmp/w/net.png',Buffer.from((await p.evaluate(()=>window.__png)).split(',')[1],'base64'));});
