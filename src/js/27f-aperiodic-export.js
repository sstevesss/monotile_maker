  // ---------- aperiodic: exports ----------
  // (still inside the aperiodic closure, which 27a opens and 27g closes)
  // exports: one of each tile type, side by side
  const FILE=()=>({kite:'kite-dart',ab:'ammann-beenker',bee:'ammann-a2'})[D.tiling]||D.tiling;
  function oneEach(k){
    let x=0,h=0;
    const parts=shape.map((s,i)=>{
      const xs=s.def.map(p=>p[0]),ys=s.def.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=(Math.max(...xs)-x0)*k,hh=(Math.max(...ys)-y0)*k;
      const matrix=[k,0,0,k,x-x0*k,-y0*k];x+=w+k*0.5;h=Math.max(h,hh);
      return {i,matrix,loop:s.def.map(p=>apT(matrix,p))};
    });
    return {parts,w:x-k*0.5,h};
  }
  const sample=i=>colours()({turn:0,family:i*4,odd:!!INK[D.tiling]&&i===(D.tiling==='kite'||D.tiling==='bee'?1:0)});
  const rich=i=>ink(i).some(e=>e.rich);
  const boxOf=i=>{const xs=shape[i].def.map(p=>p[0]),ys=shape[i].def.map(p=>p[1]);return [Math.min(...xs)-1,Math.min(...ys)-1,Math.max(...xs)+1,Math.max(...ys)+1];};
  // P13: doodles with the paint panel's brushes are written by aperSvg (08g)
  const svgInk=(i,id)=>!ink(i).length?'':rich(i)?`<g clip-path="url(#${id})">${aperSvg(ink(i),boxOf(i),id+'d')}</g>`:
    `<g clip-path="url(#${id})" fill="none" stroke-linecap="round" stroke-linejoin="round">`+
    ink(i).map(k=>`<path d="M${(k.p.length>1?k.p:[k.p[0],k.p[0]]).map(q=>f3(q[0])+' '+f3(q[1])).join('L')}" stroke="${k.c}" stroke-width="${f3(k.w)}"/>`).join('')+'</g>';
  const clips=()=>shape.map((s,i)=>`<clipPath id="t${i}"><path d="${dPath([s.def])}"/></clipPath>`).join('');
  function tileSvg(){
    const k=val('amm'),{parts,w,h}=oneEach(k);
    const body=parts.map(p=>`<g transform="matrix(${p.matrix.map(f3).join(' ')})"><path d="${dPath([shape[p.i].def])}" fill="${sample(p.i)}"${$('alines').checked||!ink(p.i).length?` stroke="#15161c" stroke-width="${f3(0.2/k)}"`:''}/>${svgInk(p.i,'t'+p.i)}</g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${f3(w)}mm" height="${f3(h)}mm" viewBox="0 0 ${f3(w)} ${f3(h)}"><defs>${clips()}</defs>${body}</svg>`;
  }
  function patternSvg(){
    const w=acv.clientWidth,h=acv.clientHeight,{s,m}=view(w,h),fill=colours(),lines=$('alines').checked;
    // doodles with the paint panel's brushes are written once (in defs) and used by every tile, so their ids stay unique
    const d=shape.map(x=>dPath([thin(x.def,x.corners,0.002)])),defs=shape.map((_,i)=>rich(i)?`<g id="dk${i}">${svgInk(i,'t'+i)}</g>`:'').join(''),
      doodles=shape.map((_,i)=>rich(i)?`<use href="#dk${i}"/>`:svgInk(i,'t'+i));
    const body=visible(w,h).map(q=>`<g transform="matrix(${mulT(m,q.t).map(v=>v.toFixed(4)).join(' ')})"><path d="${d[q.k]}" fill="${fill(q)}"`+
      (lines?` stroke="#15161c" stroke-width="${f3(1.1/s)}"`:'')+`/>${doodles[q.k]}</g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${clips()}${defs}</defs>${body}</svg>`;
  }
  function tileCanvas(){
    const probe=oneEach(1),f=1200/Math.max(probe.w,probe.h),{parts,w,h}=oneEach(f),c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);
    const x=c.getContext('2d');
    for(const p of parts){x.save();x.setTransform(...p.matrix);x.fillStyle=sample(p.i);x.fill(shape[p.i].path);x.clip(shape[p.i].path);strokeOn(x,ink(p.i));x.restore();}
    return c;
  }
  // the pattern as a W x H picture: tiles keep their size compared with the shorter side of the window
  function patternCanvas(W,H){
    const sw=acv.clientWidth||W,sh=acv.clientHeight||H,f=Math.min(W,H)/Math.min(sw,sh),c=document.createElement('canvas');c.width=W;c.height=H;
    paintTiles(c.getContext('2d'),W/f,H/f,f,'#fff');return c;
  }
  // tile sizes in mm for the export window
  // each tile's outline in millimetres, for the thinnest-part note (32)
  const tileOutlines=()=>oneEach(val('amm')).parts.map(p=>[p.loop]);
  const tileMm=()=>{const {w,h}=oneEach(val('amm'));return [w,h];};
  function solid(cutter){
    say('Building the mesh…');
    setTimeout(()=>{const {parts,w,h}=oneEach(val('amm')),name=FILE()+(cutter?'-cutter':'-solid');
      save(name+'.zip',zip(name+'.stl',stl(mesh(cutter,{parts:parts.map(p=>({loops:[p.loop]})),w,h,height:val('adepth')}))));},30);
  }

