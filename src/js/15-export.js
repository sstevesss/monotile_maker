// ---------- export ----------
const host=window.claude&&window.claude.use?window.claude.use('downloads'):Promise.resolve(null);
// messages also show inside the export window, which covers the usual message spot
function xNote(t){const el=document.getElementById('xDone');if(el)el.textContent=t;}
async function save(filename,data){
  try{
    const dl=await host,bytes=(data instanceof Blob?data:new Blob([data])).size,size=' ('+(bytes<1e6?Math.max(1,Math.round(bytes/1e3))+' KB':(bytes/1e6).toFixed(1)+' MB')+')';
    if(dl)await dl.save({filename,data});
    else{const a=document.createElement('a'),type=filename.endsWith('.svg')?'image/svg+xml':'application/octet-stream';
      a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);}
    say('Saved '+filename+size);xNote('Saved '+filename+size);
  }catch(e){const m=e&&e.code==='declined'?'Export cancelled':'Could not export: '+(e&&(e.code||e.message));say(m);xNote(m);}
}
// the tiles a tile export has one of: one each, or for an exact pattern (02d) one of each SHAPE (its first placement), not one per placement
const exportKinds=()=>G.fixed?G.kinds.map((k,s)=>s).filter(s=>G.kinds[s].j===0):[...Array(S.count).keys()];
// tiles in output units, "edge" = length of one side of the starting square; species sit side by side
function flat(edge){
  const m=basis(val('rot')),k=edge/S.N,T=p=>[(m.a*p[0]+m.c*p[1])*k,(m.b*p[0]+m.d*p[1])*k];
  let x=0,h=0;
  const only=S.count===2||G.fixed?$('which').value:'both';
  const parts=shapes().map((loops,s)=>({loops,s})).filter(t=>exportKinds().includes(t.s)&&(only==='both'||t.s===+only)).map(({loops,s})=>{
    const ls=loops.map(l=>l.pts.map(T)),all=ls.flat(),x0=Math.min(...all.map(p=>p[0])),y0=Math.min(...all.map(p=>p[1]));
    const w=Math.max(...all.map(p=>p[0]))-x0,hh=Math.max(...all.map(p=>p[1]))-y0,dx=x-x0,dy=-y0;
    x+=w+edge*0.15;h=Math.max(h,hh);
    return {s,w,h:hh,loops:ls.map(l=>l.map(p=>[p[0]+dx,p[1]+dy])),matrix:[m.a*k,m.b*k,m.c*k,m.d*k,dx,dy]};
  });
  return {parts,w:x-edge*0.15,h};
}
const f3=v=>v.toFixed(3);
const dPath=loops=>loops.map(l=>'M'+l.map(p=>f3(p[0])+' '+f3(p[1])).join('L')+'Z').join('');
function svgText(){
  const {parts,w,h}=flat(val('mm'));
  const body=parts.map(p=>{
    const a=S.paint[p.s];
    // the painting: the Old painting as a picture, then the strokes as shapes (P1c), in the tile's B-space, cut to the tile
    const B=Bm(),ol=oldOf(S),old=a&&!ol.hide?`<image${ol.op<1?` opacity="${f3(ol.op)}"`:''} href="${layerCanvas(a).toDataURL()}" x="${-1.5*S.N}" y="${-1.5*S.N}" width="${4*S.N}" height="${4*S.N}" style="image-rendering:pixelated" transform="matrix(${B.join(' ')})"/>`:'';
    const tb=tileBoxB(p.s,B),pad=0.1*Math.max(tb[2]-tb[0],tb[3]-tb[1])+2,box=[tb[0]-pad,tb[1]-pad,tb[2]+pad,tb[3]+pad];
    return `<path d="${dPath(p.loops)}" fill="${tileFill(p.s)}"${linesShown()||!(a||artHas(p.s))?' stroke="#15161c" stroke-width="0.2"':''}/>`+
      (a||artHas(p.s)?`<clipPath id="c${p.s}"><path d="${dPath(p.loops)}"/></clipPath><g clip-path="url(#c${p.s})">`+
        `<g transform="matrix(${comp(p.matrix,invA(B)).map(f3).join(' ')})">${artHas(p.s)?svgArt(p.s,B,old,box,'m'+p.s):old}</g></g>`:'');
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${f3(w)}mm" height="${f3(h)}mm" viewBox="0 0 ${f3(w)} ${f3(h)}">${body}</svg>`;
}
function tileCanvas(){
  const probe=flat(1),k=1200/Math.max(probe.w,probe.h),{parts,w,h}=flat(k);
  const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);const x=c.getContext('2d');
  for(const p of parts){const path=pathOf(p.loops);x.fillStyle=tileFill(p.s);x.fill(path);
    x.save();x.clip(path);x.setTransform(...p.matrix);oldDeco(x,p.s);
    for(const Ly of shownLayers()){x.globalAlpha=Ly.op;x.globalCompositeOperation=compOf(Ly.blend);artFresh(x,p.s,Ly.id);}x.restore();}
  letGoCv(freshCv);return c;
}
// Rasterise each tile at fine resolution and build a closed mesh from the filled cells.
function mesh(cutter,shape){
  const {parts,w,h,height=val('depth')}=shape||flat(val('mm')),pad=3,step=Math.max(0.25,Math.max(w,h)/300);
  const W=Math.ceil((w+2*pad)/step),H=Math.ceil((h+2*pad)/step),c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d');x.setTransform(1/step,0,0,1/step,pad/step,pad/step);x.lineJoin='round';
  for(const p of parts){const path=pathOf(p.loops);if(cutter){x.lineWidth=1.2;x.stroke(path);}else x.fill(path);}
  const d=x.getImageData(0,0,W,H).data,on=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++)on[i]=d[4*i+3]>127?1:0;
  const at=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&on[j*W+i];
  // fill diagonal pinches so every edge of the mesh joins exactly two faces
  for(let again=true;again;){again=false;
    for(let j=0;j<H-1;j++)for(let i=0;i<W-1;i++){const a=at(i,j),b=at(i+1,j),e=at(i,j+1),f=at(i+1,j+1);
      if(a&&f&&!b&&!e){on[j*W+i+1]=1;again=true;}if(b&&e&&!a&&!f){on[j*W+i]=1;again=true;}}}
  const tris=[];
  const quad=(a,b,c2,d2)=>tris.push([a,b,c2],[a,c2,d2]);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    if(!at(i,j))continue;
    // y is flipped so the print is not a mirror image of the screen
    const X=i*step,X2=(i+1)*step,Y=(H-j-1)*step,Y2=(H-j)*step,z=height;
    quad([X,Y,z],[X2,Y,z],[X2,Y2,z],[X,Y2,z]);
    quad([X,Y,0],[X,Y2,0],[X2,Y2,0],[X2,Y,0]);
    if(!at(i-1,j))quad([X,Y,0],[X,Y,z],[X,Y2,z],[X,Y2,0]);
    if(!at(i+1,j))quad([X2,Y,0],[X2,Y2,0],[X2,Y2,z],[X2,Y,z]);
    if(!at(i,j+1))quad([X,Y,0],[X2,Y,0],[X2,Y,z],[X,Y,z]);
    if(!at(i,j-1))quad([X,Y2,0],[X,Y2,z],[X2,Y2,z],[X2,Y2,0]);
  }
  return tris;
}
function stl(tris){
  const buf=new ArrayBuffer(84+50*tris.length),v=new DataView(buf);v.setUint32(80,tris.length,true);let o=84;
  for(const [a,b,c] of tris){o+=12;for(const p of [a,b,c])for(const q of p){v.setFloat32(o,q,true);o+=4;}o+=2;}
  return new Uint8Array(buf);
}
// a store-only zip of one or more files: [[name, Uint8Array], ...]
const CRC_TABLE=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let i=0;i<8;i++)c=(c>>>1)^(0xedb88320&-(c&1));t[n]=c>>>0;}return t;})();
function crc32(data){let crc=~0;for(let i=0;i<data.length;i++)crc=(crc>>>8)^CRC_TABLE[(crc^data[i])&255];return ~crc>>>0;}
function zipMany(files){
  const enc=new TextEncoder(),rec=(size,fields)=>{const u=new Uint8Array(size),v=new DataView(u.buffer);
    for(const [at,val2,len] of fields)len===4?v.setUint32(at,val2,true):v.setUint16(at,val2,true);return u;};
  const locals=[],centrals=[];let offset=0,central=0;
  for(const [name,data] of files){
    const crc=crc32(data),n=enc.encode(name);
    const local=rec(30,[[0,0x04034b50,4],[4,20,2],[12,33,2],[14,crc,4],[18,data.length,4],[22,data.length,4],[26,n.length,2]]);
    const cen=rec(46,[[0,0x02014b50,4],[4,20,2],[6,20,2],[14,33,2],[16,crc,4],[20,data.length,4],[24,data.length,4],[28,n.length,2],[42,offset,4]]);
    locals.push(local,n,data);centrals.push(cen,n);offset+=30+n.length+data.length;central+=46+n.length;
  }
  const end=rec(22,[[0,0x06054b50,4],[8,files.length,2],[10,files.length,2],[12,central,4],[16,offset,4]]);
  return new Blob([...locals,...centrals,end]);
}
const zip=(name,data)=>zipMany([[name,data]]);
const export3d=name=>{say('Building the mesh…');setTimeout(()=>save(name+'.zip',zip(name+'.stl',stl(mesh(name.includes('cutter'))))),30);};

