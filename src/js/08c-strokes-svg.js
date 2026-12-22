// ---------- strokes as SVG ----------
// The SVG export writes the strokes as real shapes, following drawRec, drawGroup and drawRun (08b): the same order, the same
// unit shapes, see-through inks as a solid group laid on see-through (so a stroke never darkens itself), rainbow ink piece
// by piece, eyes layer by layer in kaleidoscopes, and the eraser as a mask over everything drawn before it (the Old
// painting included). Everything is in the tile's B-space (cell edge 1), so widths need no change.
const svN=v=>String(Math.round(v*1000)/1000);
const svP=(x,y)=>svN(x)+' '+svN(y);
// unit shapes as path commands (M/L/C/Z with their points), the same as UNIT in 08b
const svEllipse=(cx,cy,r)=>{const k=0.5523*r;return [['M',cx+r,cy],['C',cx+r,cy+k,cx+k,cy+r,cx,cy+r],['C',cx-k,cy+r,cx-r,cy+k,cx-r,cy],
  ['C',cx-r,cy-k,cx-k,cy-r,cx,cy-r],['C',cx+k,cy-r,cx+r,cy-k,cx+r,cy],['Z']];};
const SV_UNIT=(()=>{
  const u={rect:[['M',-1,-1],['L',1,-1],['L',1,1],['L',-1,1],['Z']],ellipse:svEllipse(0,0,1),
    heart:[['M',0,0.85],['C',-1.6,-0.2,-0.6,-1.25,0,-0.35],['C',0.6,-1.25,1.6,-0.2,0,0.85],['Z']],star:[],smile:[]};
  for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,R=i%2?0.45:1;u.star.push([i?'L':'M',R*Math.cos(a),R*Math.sin(a)]);}
  u.star.push(['Z']);
  for(let i=0;i<=32;i++){const a=0.35+(Math.PI-0.7)*i/32;u.smile.push([i?'L':'M',0.8*Math.cos(a),-0.25+0.8*Math.sin(a)]);}
  return u;
})();
// path data for commands placed by m ({a,b,c,d,e,f}, as frameOf gives)
function svD(cmds,m){
  let d='';
  for(const c of cmds){
    if(c[0]==='Z'){d+='Z';continue;}
    d+=c[0];for(let i=1;i<c.length;i+=2)d+=(i>1?' ':'')+svP(m.a*c[i]+m.c*c[i+1]+m.e,m.b*c[i]+m.d*c[i+1]+m.f);
  }
  return d;
}
const SV_LINE=' fill="none" stroke-linecap="round" stroke-linejoin="round"';
// one recipe, as drawRec draws it (col: a colour to use instead, black for the eraser's mask)
let svGradN=0;  // gradient ids, unique on the page
function svgRec(g,X,B,part,col){
  if(g.k==='photo'){const e=PICS.get(g.id);if(!e||!PIC_URL.test(e.url))return '';const q=frameOf(g,X,B);   // the picture, drawn once as the page keeps it (a checked data address: nothing else ever reaches the file)
    return `<image href="${e.url}" x="-1" y="-1" width="2" height="2" preserveAspectRatio="none" transform="matrix(${svM(q.a)} ${svM(q.b)} ${svM(q.c)} ${svM(q.d)} ${svN(q.e)} ${svN(q.f)})"/>`;}
  const pt=(p,i)=>[X[0]*p[i]+X[2]*p[i+1]+X[4],X[1]*p[i]+X[3]*p[i+1]+X[5]],c=col||solidOf(g.c),k=g.k;
  if(k==='line'&&g.mg){
    const dark=col||darkOf(c),pick=s=>col||(typeof s==='string'?s:s?dark:c);let out='';
    for(const op of magicOps(g,X,solidOf(g.c))){
      if(op[0]==='P'){let d='';for(const l of op[2]){d+='M'+svP(l[0][0],l[0][1]);for(let i=1;i<l.length;i++)d+='L'+svP(l[i][0],l[i][1]);d+='Z';}
        if(d)out+=`<path d="${d}" fill="${pick(op[1])}" fill-rule="evenodd"/>`;continue;}
      if(op[0]==='F'){let d='';for(const f of op[2])d+='M'+svP(f[0],f[1])+'Q'+svP(f[2],f[3])+' '+svP(f[4],f[5])+'Q'+svP(f[6],f[7])+' '+svP(f[0],f[1])+'Z';
        if(d)out+=`<path d="${d}" fill="${op[1]?dark:c}"/>`;continue;}
      const q=op[3];let d='';
      if(op[0]==='L'){d='M'+svP(q[0][0],q[0][1]);if(q.length===1)d+='L'+svP(q[0][0]+1e-3,q[0][1]);else for(let i=1;i<q.length;i++)d+='L'+svP(q[i][0],q[i][1]);}
      else for(let i=0;i<q.length;i+=4)d+='M'+svP(q[i],q[i+1])+'L'+svP(q[i+2],q[i+3]);
      if(d)out+=`<path d="${d}" stroke="${pick(op[2])}" stroke-width="${svN(op[1])}"${SV_LINE}/>`;
    }
    return out;
  }
  if(k==='line'){
    const p=g.p,n=p.length>>1,kw=softCore(g);
    if(!g.ws&&!g.cs){
      let d='';
      if(n===1){const q=pt(p,0);d='M'+svP(q[0],q[1])+'L'+svP(q[0]+1e-3,q[1]);}
      else for(let i=0;i<n;i++){const q=pt(p,2*i);d+=(i?'L':'M')+svP(q[0],q[1]);}
      return `<path d="${d}" stroke="${c}" stroke-width="${svN(g.w*kw)}"${SV_LINE}/>`;
    }
    let out='';
    for(let i=0;i<n;){
      const w=g.ws?g.ws[i]:g.w,pc=g.cs&&!col?g.cs[i]:c;let j=i+1;
      while(j<n&&(!g.cs||g.cs[j]===g.cs[i])&&(!g.ws||Math.abs(g.ws[j]-w)<=0.04*w))j++;
      const a=i?pt(p,2*i-2):pt(p,0);let d='M'+svP(i?a[0]:a[0]-1e-3,a[1]);
      for(let k2=i;k2<j;k2++){const b=pt(p,2*k2);d+='L'+svP(b[0],b[1]);}
      out+=`<path d="${d}" stroke="${pc}" stroke-width="${svN(w*kw)}"${SV_LINE}/>`;i=j;
    }
    return out;
  }
  if(k==='dots'){
    const p=g.p,n=p.length>>1,r=g.r,dot=q=>`M${svP(q[0]+r,q[1])}A${svN(r)} ${svN(r)} 0 1 0 ${svP(q[0]-r,q[1])}A${svN(r)} ${svN(r)} 0 1 0 ${svP(q[0]+r,q[1])}Z`;
    if(!g.cs||col){let d='';for(let i=0;i<n;i++)d+=dot(pt(p,2*i));return `<path d="${d}" fill="${c}"/>`;}
    let out='';for(let i=0;i<n;i++)out+=`<path d="${dot(pt(p,2*i))}" fill="${g.cs[i]}"/>`;return out;
  }
  if(k==='fill'){
    let d='';
    for(const l of g.loops){for(let i=0;i<l.length;i+=2){const x=X[0]*l[i]+X[2]*l[i+1]+X[4],y=X[1]*l[i]+X[3]*l[i+1]+X[5];d+=(i?'L':'M')+svP(x,y);}d+='Z';}
    if(g.gr)return gradSvg(g,X,B,d,'gr'+(svGradN++));  // P6.5 (08d)
    return `<path d="${d}" fill="${c}" fill-rule="evenodd"/>`;
  }
  if(k==='text')return textSvg(g,X,B,c);  // 08l
  const m=frameOf(g,X,B);
  if(k==='rect'||k==='ellipse')return `<path d="${svD(SV_UNIT[k],m)}" fill="${g.f?c:'none'}" stroke="${c}" stroke-width="${svN(g.w)}" stroke-linejoin="round"/>`;
  if(k==='stamp'){
    if(g.kind==='eye'){
      const dk=col||'#000000',lt=col||'#ffffff';let out='';
      if(part===undefined||part===0)out+=`<path d="${svD(svEllipse(0,0,1),m)}" fill="${dk}"/>`;
      if(part===undefined||part===1)out+=`<path d="${svD(svEllipse(0,0,0.85),m)}" fill="${lt}"/>`;
      if(part===undefined||part===2)out+=`<path d="${svD(svEllipse(Math.cos(g.a)*0.3,Math.sin(g.a)*0.3,0.42),m)}" fill="${dk}"/>`;
      return out;
    }
    if(g.kind==='smile')return `<path d="${svD(SV_UNIT.smile,m)}" stroke="${c}" stroke-width="${svN(0.22*Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)))}"${SV_LINE}/>`;
    return `<path d="${svD(SV_UNIT[g.kind],m)}" fill="${c}"/>`;
  }
  return '';
}
// All the copies of a recipe (Xs: where each goes). The first is written out with an id and every other copy is a <use> of it
// moved by the plane's own movement between the two, so a stroke in a kaleidoscope is written once, not once per copy and mirror
// image. Only where the movement keeps lengths (always so for copies of a tile: widths and round ends come out the same, the
// check is made each time); magic brushes (their details turn to the side of a mirror) and gradients (their own ids) are written copy by copy.
let svUseN=0;  // ids of written-once strokes, unique on the page
const svM=v=>String(Math.round(v*1e6)/1e6);
function svCopies(g,Xs,B,part,col){
  let out='';
  if(Xs.length>1&&!(g.k==='line'&&g.mg)&&!(g.k==='fill'&&g.gr)){
    const I0=invA(Xs[0]),id='u'+(svUseN++);let first=true;
    for(const X of Xs){
      if(first){out+=`<g id="${id}">${svgRec(g,X,B,part,col)}</g>`;first=false;continue;}
      const Y=comp(X,I0),det=Y[0]*Y[3]-Y[1]*Y[2];
      if(Math.abs(Math.abs(det)-1)<1e-6&&Math.abs(Y[0]*Y[2]+Y[1]*Y[3])<1e-6&&Math.abs(Y[0]*Y[0]+Y[1]*Y[1]-1)<1e-6)
        out+=`<use href="#${id}" transform="matrix(${svM(Y[0])} ${svM(Y[1])} ${svM(Y[2])} ${svM(Y[3])} ${svN(Y[4])} ${svN(Y[5])})"/>`;
      else out+=svgRec(g,X,B,part,col);
    }
    return out;
  }
  for(const X of Xs)out+=svgRec(g,X,B,part,col);
  return out;
}
// tile kind s's strokes as SVG in its B-space, on top of under (the Old painting, if any), a group per shown layer (P5)
// with its opacity and blend mode. box: a B-space box covering the tile (for the eraser's masks); id: a prefix that keeps
// the masks' names apart. An eraser rubs out only its own layer, as on screen.
function svgArt(s,B,under,box,id){
  let out=under||'';
  for(const Ly of shownLayers()){
    if(!artHas(s,Ly.id))continue;
    const body=svgLayer(s,B,layerArt(S.art,Ly.id),box,id+'l'+Ly.id+'_'),blend=Ly.blend!=='normal'?` style="mix-blend-mode:${Ly.blend}"`:'';
    out+=Ly.op<1||blend?`<g${Ly.op<1?` opacity="${svN(Ly.op)}"`:''}${blend}>${body}</g>`:body;
  }
  return out;
}
// the box (in B-space) all of a stroke's copies cover, and the x, y, width, height of a filter or mask over it
function svBox(g,Xs){
  const q=gridBox(g);let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const X of Xs)for(let k=0;k<4;k++){const gx=k&1?q[2]:q[0],gy=k&2?q[3]:q[1],x=X[0]*gx+X[2]*gy+X[4],y=X[1]*gx+X[3]*gy+X[5];
    if(x<x0)x0=x;if(y<y0)y0=y;if(x>x1)x1=x;if(y>y1)y1=y;}
  return [x0,y0,x1,y1];
}
const svReg=([x0,y0,x1,y1])=>`x="${svN(x0)}" y="${svN(y0)}" width="${svN(x1-x0)}" height="${svN(y1-y0)}"`;
// P10: Neon as a glow filter (two blurs under the stroke) and a pale core along plain lines; Metallic as bands of light and
// shade laid over the stroke through a mask of its own shape, fixed to the tile like the picture's
function svgFx(g,Xs,B,body,fid){
  const reg=svReg(svBox(g,Xs)),fs=g.fs??0.5;
  if(g.fx==='n'){
    const R=fxSize(g)*(0.5+1.6*fs),c=neonCore(g),P=fxPasses(g,false),melt=g.fc===undefined?0:(1-g.fc)*fxSize(g);let core='';
    if(c)core=svCopies(c,Xs,B);
    if(core&&melt)core=`<filter id="${fid}c" filterUnits="userSpaceOnUse" ${reg}><feGaussianBlur stdDeviation="${svN(melt*MELT_CORE)}"/></filter><g filter="url(#${fid}c)">${core}</g>`;
    return `<filter id="${fid}" filterUnits="userSpaceOnUse" ${reg}>`+P.map(([k,al],i)=>`<feGaussianBlur in="SourceGraphic" stdDeviation="${svN(R*k)}" result="g${i}"/>`+
      `<feComponentTransfer in="g${i}" result="h${i}"><feFuncA type="linear" slope="${svN(al)}"/></feComponentTransfer>`).join('')+
      (melt?`<feGaussianBlur in="SourceGraphic" stdDeviation="${svN(melt*MELT)}" result="s"/><feComponentTransfer in="s" result="s2"><feFuncA type="linear" slope="${svN(0.7*(1-g.fc))}"/></feComponentTransfer>`:'')+
      `<feMerge>${P.map((_,i)=>`<feMergeNode in="h${i}"/>`).join('')}<feMergeNode in="${melt?'s':'SourceGraphic'}"/>${melt?'<feMergeNode in="s2"/>':''}</feMerge></filter><g filter="url(#${fid})">${body}</g>${core}`;
  }
  const shape=svCopies(g,Xs,B,undefined,'#ffffff');
  const k=0.25+0.75*fs,P=fxBand(g),st=[[0,'#000000',0.42*k],[0.22,'#ffffff',0.75*k],[0.32,'#ffffff',0.15*k],[0.55,'#ffffff',0],[0.78,'#000000',0.25*k],[1,'#000000',0.42*k]];
  return body+`<linearGradient id="${fid}g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${svN(P)}" y2="0" spreadMethod="repeat" gradientTransform="rotate(-35)">`+
    st.map(([o,c,a])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${svN(a)}"/>`).join('')+`</linearGradient>`+
    `<mask id="${fid}m" maskUnits="userSpaceOnUse" ${reg}>${shape}</mask><rect ${reg} fill="url(#${fid}g)" mask="url(#${fid}m)"/>`;
}
function svgLayer(s,B,art,box,id){
  const Js=innerMaps();let out='',n=0;
  for(let i=0;i<art.length;){
    const g=art[i].g,recs=[];let j=i;
    for(;j<art.length&&art[j].g===g;j++)if(art[j].s===s)recs.push(art[j]);
    i=j;if(!recs.length)continue;
    const Xs=[];for(const r of recs)for(const J of Js)Xs.push(comp(B,comp(J,r.T)));
    const a=opOf(g);let m='';
    // a soft line (P4) is blurred as a whole, as drawGroup does; the filter covers the stroke's box in this B-space
    const soft=(body)=>{if(!g.sf)return body;
      const fid=id+'s'+(n++);
      return `<filter id="${fid}" filterUnits="userSpaceOnUse" ${svReg(svBox(g,Xs))}>`+
        `<feGaussianBlur stdDeviation="${svN(SOFT_BLUR*g.w*g.sf)}"/></filter><g filter="url(#${fid})">${body}</g>`;};
    if(g.e){m+=svCopies(g,Xs,B,undefined,'#000000');m=soft(m);if(g.op&&g.op<1)m=`<g opacity="${svN(g.op)}">${m}</g>`;
      const mid=id+'e'+(n++),[x0,y0,x1,y1]=box;
      out=`<mask id="${mid}" maskUnits="userSpaceOnUse" x="${svN(x0)}" y="${svN(y0)}" width="${svN(x1-x0)}" height="${svN(y1-y0)}">`+
        `<rect x="${svN(x0)}" y="${svN(y0)}" width="${svN(x1-x0)}" height="${svN(y1-y0)}" fill="#ffffff"/>${m}</mask><g mask="url(#${mid})">${out}</g>`;
      continue;}
    if(g.k==='stamp'&&g.kind==='eye'&&Js.length>1){for(let part=0;part<3;part++)for(const X of Xs)m+=svgRec(g,X,B,part);}
    else if(g.cs&&a>=1&&!g.sf){for(let k=0;k<pointsOf(g);k++){const q=pieceOf(g,k);for(const X of Xs)m+=svgRec(q,X,B);}}
    else m+=svCopies(g,Xs,B);
    m=soft(m);
    if(g.fx)m=svgFx(g,Xs,B,m,id+'f'+(n++));
    out+=a<1?`<g opacity="${svN(a)}">${m}</g>`:m;
  }
  return out;
}
