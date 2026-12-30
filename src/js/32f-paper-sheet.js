// ---------- the sheet maker: paper things to print, cut and fold (phase 22, reviews/22-bauble-kit-plan.md) ----------
// Shared with the solids' paper kit, so it knows nothing about balls or petals: the pieces arrive as plain polygons in
// millimetres, y down. A page is plain data {w, h, pic, items}. pic is null or {cv, x, y, w, h}: a canvas laid over that
// box in mm, opaque white where nothing is. items, in drawing order: {k:'cut'|'fold'|'thin', pts, close}, {k:'tab', pts}
// (grey, no line), {k:'ring', x, y, r}, {k:'text', x, y, t, size, turn, at:'start'|'middle', bold} (x, y: the middle of the
// letters' height; turn in degrees, clockwise on the page), {k:'art', segs, fill, w, dash}: a free shape, segs a list of
// ['M',x,y], ['L',x,y], ['C',x1,y1,x2,y2,x,y] and ['Z']; fill a colour '#rrggbb' or none; a line w mm wide (0: none), black unless ink is another '#rrggbb';
// dash [on, off] in mm, or none.
const PAPERS={a4:[210,297,'A4'],letter:[215.9,279.4,'Letter'],a3:[297,420,'A3']},PS_MARGIN=6;   // (home printers leave the rim white)
const PS_CUT=0.25,PS_CASE=0.65,PS_FOLD=0.4,PS_GAP=1.2,PS_UNDER=0.85,PS_THIN=0.2,PS_TAB='#e2e2de',PS_BASE=0.35;   // (PS_BASE: how far under the middle the letters stand, in sizes)
let psMeter=null;
function psTextW(t,size,bold){
  psMeter=psMeter||document.createElement('canvas').getContext('2d');
  psMeter.font=(bold?'bold ':'')+'100px Helvetica, Arial, sans-serif';return psMeter.measureText(t).width*size/100;
}
const psNum=v=>+v.toFixed(3);
const psPath=(pts,close)=>'M'+pts.map(p=>psNum(p[0])+' '+psNum(p[1])).join('L')+(close?'Z':'');
const psSegs=segs=>segs.map(s=>s[0]+s.slice(1).map(psNum).join(' ')).join('');
const psRgb=hex=>[1,3,5].map(i=>(parseInt(hex.slice(i,i+2),16)/255).toFixed(4)).join(' ');
const psXml=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
// one SVG at true size; `as` is the kind the picture is packed as (a preview may take the quicker 'image/jpeg')
function psSvg(page,as){
  const out=[`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${page.w}mm" height="${page.h}mm" viewBox="0 0 ${page.w} ${page.h}">`,
    `<rect width="${page.w}" height="${page.h}" fill="#fff"/>`],p=page.pic;
  if(p)out.push(`<image x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" preserveAspectRatio="none" xlink:href="${p.cv.toDataURL(as||'image/png',0.85)}"/>`);
  const line=(d,w,more)=>`<path fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more||''} d="${d}"/>`;
  for(const it of page.items){
    if(it.k==='cut'){const d=psPath(it.pts,it.close);   // (a faint white band under it, so it shows on dark tiles)
      out.push(`<path fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="${PS_CASE}" stroke-linecap="round" d="${d}"/>`,line(d,PS_CUT));}
    else if(it.k==='thin')out.push(line(psPath(it.pts,it.close),PS_THIN));
    else if(it.k==='fold'){const d=psPath(it.pts,it.close);
      out.push(`<path fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="${PS_UNDER}" stroke-linecap="round" d="${d}"/>`,line(d,PS_FOLD,` stroke-dasharray="0.001 ${PS_GAP}"`));}
    else if(it.k==='art')out.push(`<path fill="${it.fill||'none'}" fill-rule="evenodd"${it.w?` stroke="${it.ink||'#000'}" stroke-width="${it.w}" stroke-linejoin="round" stroke-linecap="${it.dash?'butt':'round'}"${it.dash?` stroke-dasharray="${it.dash.join(' ')}"`:''}`:''} d="${psSegs(it.segs)}"/>`);
    else if(it.k==='tab')out.push(`<path fill="${PS_TAB}" d="${psPath(it.pts,true)}"/>`);
    else if(it.k==='ring')out.push(`<circle fill="none" stroke="#000" stroke-width="${PS_THIN}" cx="${psNum(it.x)}" cy="${psNum(it.y)}" r="${it.r}"/>`);
    else if(it.k==='text')out.push(`<text font-family="Helvetica, Arial, sans-serif" font-size="${psNum(it.size)}"${it.bold?' font-weight="700"':''} fill="#111" text-anchor="${it.at==='start'?'start':'middle'}" transform="translate(${psNum(it.x)} ${psNum(it.y)}) rotate(${psNum(it.turn||0)})" y="${psNum(it.size*PS_BASE)}">${psXml(it.t)}</text>`);
  }
  out.push('</svg>');return out.join('');
}
// ----- PDF 1.4, written here (ISO 32000 names; no library): one page per page at true size, the picture kept exactly
// Words are WinAnsiEncoding: anything outside Latin-1 would come out wrong, so it becomes '?'
const psPdfText=t=>String(t).replace(/[^\x20-\x7e\xa0-\xff]/g,'?').replace(/[\\()]/g,'\\$&');
const psBytes=s=>{const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i)&255;return b;};
async function psDeflate(bytes){
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
}
// the drawing instructions of one page; the first line turns the PDF's points, y up, into millimetres, y down
function psStream(page){
  const k=72/25.4,o=[`q ${(k).toFixed(6)} 0 0 ${(-k).toFixed(6)} 0 ${(page.h*k).toFixed(4)} cm`,'1 J 1 j'],p=page.pic;
  const path=(pts,close)=>pts.map((q,i)=>`${psNum(q[0])} ${psNum(q[1])} ${i?'l':'m'}`).join(' ')+(close?' h':'');
  if(p)o.push(`q ${p.w} 0 0 ${-p.h} ${p.x} ${p.y+p.h} cm /Im Do Q`);
  for(const it of page.items){
    if(it.k==='cut'||it.k==='thin'){const d=path(it.pts,it.close);
      if(it.k==='cut')o.push(`q /Faint gs 1 1 1 RG ${PS_CASE} w [] 0 d ${d} S Q`);
      o.push(`0 0 0 RG ${it.k==='cut'?PS_CUT:PS_THIN} w [] 0 d ${d} S`);}
    else if(it.k==='fold'){const d=path(it.pts,it.close);
      o.push(`q /Faint gs 1 1 1 RG ${PS_UNDER} w [] 0 d ${d} S Q`,`0 0 0 RG ${PS_FOLD} w [0 ${PS_GAP}] 0 d ${d} S`);}
    else if(it.k==='art'){const n=psNum,d=it.segs.map(s=>s[0]==='M'?`${n(s[1])} ${n(s[2])} m`:s[0]==='L'?`${n(s[1])} ${n(s[2])} l`:s[0]==='C'?`${s.slice(1).map(n).join(' ')} c`:'h').join(' ');
      o.push(`q ${it.fill?psRgb(it.fill)+' rg ':''}${it.w?`${psRgb(it.ink||'#000000')} RG ${it.w} w [${it.dash?it.dash.join(' '):''}] 0 d ${it.dash?'0 J ':''}`:''}${d} ${it.fill?it.w?'B*':'f*':'S'} Q`);}
    else if(it.k==='tab')o.push(`${[1,3,5].map(i=>(parseInt(PS_TAB.slice(i,i+2),16)/255).toFixed(4)).join(' ')} rg ${path(it.pts,true)} f`);
    else if(it.k==='ring'){const {x,y,r}=it,c=r*0.5523,n=psNum;   // (a circle as four curves)
      o.push(`0 0 0 RG ${PS_THIN} w [] 0 d ${n(x+r)} ${n(y)} m ${n(x+r)} ${n(y+c)} ${n(x+c)} ${n(y+r)} ${n(x)} ${n(y+r)} c ${n(x-c)} ${n(y+r)} ${n(x-r)} ${n(y+c)} ${n(x-r)} ${n(y)} c ${n(x-r)} ${n(y-c)} ${n(x-c)} ${n(y-r)} ${n(x)} ${n(y-r)} c ${n(x+c)} ${n(y-r)} ${n(x+r)} ${n(y-c)} ${n(x+r)} ${n(y)} c S`);}
    else if(it.k==='text'){const a=(it.turn||0)*Math.PI/180,c=Math.cos(a),s=Math.sin(a),half=it.at==='start'?0:psTextW(it.t,it.size,it.bold)/2,down=it.size*PS_BASE,
        x=it.x-half*c-down*s,y=it.y-half*s+down*c;
      o.push(`BT 0.067 0.067 0.067 rg /${it.bold?'F2':'F1'} ${psNum(it.size)} Tf ${c.toFixed(5)} ${s.toFixed(5)} ${s.toFixed(5)} ${(-c).toFixed(5)} ${psNum(x)} ${psNum(y)} Tm (${psPdfText(it.t)}) Tj ET`);}
  }
  o.push('Q');return o.join('\n');
}
async function psPdf(pages){
  const objs=[],add=v=>objs.push(v),parts=[],at=[];let len=0;
  const put=b=>{if(typeof b==='string')b=psBytes(b);parts.push(b);len+=b.length;};
  const stream=(dict,data)=>[`<<${dict}/Length ${data.length}>>\nstream\n`,data,'\nendstream'];
  add('<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</PrintScaling/None>>>>');add('');   // (2: the page list, filled below)
  for(const f of ['Helvetica','Helvetica-Bold'])add(`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`);
  add('<</Type/ExtGState/CA 0.6/ca 0.6>>');
  const kids=[];
  for(const page of pages){
    const p=page.pic;let im=0;
    if(p){const W=p.cv.width,H=p.cv.height,d=p.cv.getContext('2d').getImageData(0,0,W,H).data,rgb=new Uint8Array(W*H*3);
      for(let i=0,j=0;i<d.length;i+=4){rgb[j++]=d[i];rgb[j++]=d[i+1];rgb[j++]=d[i+2];}
      im=add(stream(`/Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/FlateDecode`,await psDeflate(rgb)));}
    const cont=add(stream('/Filter/FlateDecode',await psDeflate(psBytes(psStream(page))))),k=72/25.4;
    kids.push(add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${(page.w*k).toFixed(3)} ${(page.h*k).toFixed(3)}]/Contents ${cont} 0 R/Resources<</Font<</F1 3 0 R/F2 4 0 R>>/ExtGState<</Faint 5 0 R>>${im?`/XObject<</Im ${im} 0 R>>`:''}>>>>`));
  }
  objs[1]=`<</Type/Pages/Kids[${kids.map(k=>k+' 0 R').join(' ')}]/Count ${kids.length}>>`;
  put('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');   // (bytes over 127 near the top: this file is binary)
  objs.forEach((o,i)=>{at.push(len);put(`${i+1} 0 obj\n`);for(const b of Array.isArray(o)?o:[o])put(b);put('\nendobj\n');});
  const xref=len;
  put(`xref\n0 ${objs.length+1}\n0000000000 65535 f \n${at.map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${objs.length+1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts,{type:'application/pdf'});
}
// ----- shapes -----
function psSegDist(p,a,b){
  const dx=b[0]-a[0],dy=b[1]-a[1],qx=p[0]-a[0],qy=p[1]-a[1],l=dx*dx+dy*dy,u=l?Math.max(0,Math.min(1,(qx*dx+qy*dy)/l)):0;
  return Math.hypot(qx-dx*u,qy-dy*u);
}
function psInside(poly,p){
  let c=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];
    if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c;}
  return c;
}
function psBox(pts){
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of pts){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
  return [x0,y0,x1,y1];
}
// is any point of the line pts within `room` of the polygon (or in it), or the polygon's corner within `room` of the line?
function psNear(pts,poly,room,closed){
  const a=psBox(pts),b=psBox(poly);if(a[0]>b[2]+room||b[0]>a[2]+room||a[1]>b[3]+room||b[1]>a[3]+room)return false;
  for(const p of pts){if(psInside(poly,p))return true;for(let i=0,j=poly.length-1;i<poly.length;j=i++)if(psSegDist(p,poly[j],poly[i])<room)return true;}
  for(const p of poly){
    if(closed&&psInside(pts,p))return true;
    for(let i=1;i<pts.length;i++)if(psSegDist(p,pts[i-1],pts[i])<room)return true;
    if(closed&&psSegDist(p,pts[pts.length-1],pts[0])<room)return true;
  }
  return false;
}
function psCrosses(a,b,c,d){
  const s=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  return s(a,b,c)*s(a,b,d)<-1e-12&&s(c,d,a)*s(c,d,b)<-1e-12;
}
// A glue tooth on the polyline `edge`. It grows to the LEFT of the way the edge runs, as seen on the page (y down): the
// material it belongs to is on the right. Its sides slope in (by 0.8 of its depth) and its rim follows the edge. As deep
// as fits, up to `depth` in steps of 0.25 mm, with `room` mm clear of every polygon in `blockers` and its rim not
// crossing itself; null when less than 2.5 mm fits. {base: the edge, rim: from edge's first point to its last, depth}
function psTooth(edge,depth,blockers,room=1){
  const run=[0];for(let i=1;i<edge.length;i++)run.push(run[i-1]+Math.hypot(edge[i][0]-edge[i-1][0],edge[i][1]-edge[i-1][1]));
  const L=run[run.length-1];if(!(L>0))return null;
  const at=l=>{let i=1;while(i<edge.length-1&&run[i]<l)i++;const a=edge[i-1],b=edge[i],f=(l-run[i-1])/(run[i]-run[i-1]||1);return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];};
  for(let d=depth;d>=2.5-1e-9;d-=0.25){
    const inset=Math.min(d*0.8,L*0.42),rim=[edge[0]],h=L/40;
    for(let k=0;k<=12;k++){
      const l=inset+(L-2*inset)*k/12,a=at(Math.max(0,l-h)),b=at(Math.min(L,l+h)),p=at(l),m=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
      rim.push([p[0]+(b[1]-a[1])/m*d,p[1]-(b[0]-a[0])/m*d]);
    }
    rim.push(edge[edge.length-1]);
    const mid=rim.slice(1,-1);
    if(blockers.some(q=>psNear(mid,q,room)))continue;
    let knot=false;for(let i=1;i<rim.length&&!knot;i++)for(let j=i+2;j<rim.length;j++)if(psCrosses(rim[i-1],rim[i],rim[j-1],rim[j])){knot=true;break;}
    if(!knot)return {base:edge,rim,depth:d};
  }
  return null;
}
// ----- things every sheet has -----
// a 100 mm line to check that the print came out at full size
function psRuler(x,y){
  const out=[{k:'thin',pts:[[x,y],[x+100,y]]}],word=(dx,t)=>({k:'text',x:x+dx,y:y+2.8,t,size:2.8});
  for(let i=0;i<=10;i++)out.push({k:'thin',pts:[[x+10*i,y-(i%5?1.8:3)],[x+10*i,y]]});
  out.push(word(0,'0'),word(100,'100 mm'),word(50,'print check: this line must be 100 mm'));
  return out;
}
// a heading and its lines, left edge at x, the heading's middle at y
function psWords(x,y,title,lines,size){
  return [{k:'text',x,y,t:title,size:size*1.7,at:'start',bold:true},...lines.map((t,i)=>({k:'text',x,y:y+size*2+size*1.4*i,t,size,at:'start'}))];
}
