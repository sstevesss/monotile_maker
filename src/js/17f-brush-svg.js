// ---------- brushes and stamps in and out as SVG files ----------
// Out: brushSvg(pb) writes a brush's piece as plain shapes, 100 units to a brush width (the piece box runs from 0,0 to
// len*100,100), with its settings in <metadata id="monotile-brush">. Read back, unchanged or edited in a drawing program,
// it keeps those settings. In: svgRead(text) turns any SVG drawing into piece parts (see brushRead in 08b) and
// svgLoad opens them in the brush window, where they can be changed before they are kept.
// The file is only read as shapes: it is parsed into a document of its own that is never shown, so nothing in it runs or
// loads. Its colours and numbers are checked, and its words (title) only ever go in as text.
const SVG_U=100,SVG_MAX=5e6,SVG_PARTS=400,SVG_POINTS=12000;
const svgEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function brushSvg(pb,name){
  const n=v=>String(Math.round(v*SVG_U*1000)/1000),pt=(p,i)=>n(p[i])+' '+n(p[i+1]+0.5);
  let x0=0,y0=-0.5,x1=pb.len,y1=0.5,body='';
  for(const q of pb.art){
    const fill=q.k==='fill',h=fill?0:q.w/2,keep=q.kp?' data-keep="1"':'';let d='';
    for(const p of fill?q.loops:[q.p]){
      for(let i=0;i<p.length;i+=2){d+=(i?'L':'M')+pt(p,i);x0=Math.min(x0,p[i]-h);x1=Math.max(x1,p[i]+h);y0=Math.min(y0,p[i+1]-h);y1=Math.max(y1,p[i+1]+h);}
      if(fill)d+='Z';else if(p.length===2)d+='L'+pt(p,0);
    }
    body+=fill?`<path d="${d}" fill="${q.c}" fill-rule="evenodd"${keep}/>\n`
      :`<path d="${d}" fill="none" stroke="${q.c}" stroke-width="${n(q.w)}" stroke-linecap="round" stroke-linejoin="round"${keep}/>\n`;
  }
  const set={len:pb.len,gap:pb.gap,mode:pb.mode,f:pb.f,...(pb.bc?{bc:pb.bc}:{}),...(pb.one?{one:true}:{})};
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${n(x0)} ${n(y0+0.5)} ${n(x1-x0)} ${n(y1-y0)}" width="${n(x1-x0)}" height="${n(y1-y0)}">\n`
    +`<title>${svgEsc(name)}</title>\n<metadata id="monotile-brush">${svgEsc(JSON.stringify(set))}</metadata>\n${body}</svg>\n`;
}
function saveBrushSvg(pb){save((brushName(pb).replace(/[^\p{L}\p{N} _-]+/gu,'').trim()||'brush')+'.svg',brushSvg(pb,brushName(pb)));}

// ----- reading: numbers, transforms, paths -----
const svgNums=s=>(String(s||'').match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)||[]).map(Number);
const svgMul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
function svgTransform(s){
  let m=[1,0,0,1,0,0];
  for(const [,k,v] of String(s||'').matchAll(/([a-z]+)\s*\(([^)]*)\)/gi)){
    const a=svgNums(v),r=(a[0]||0)*Math.PI/180;let t;
    if(k==='matrix'&&a.length===6)t=a;
    else if(k==='translate')t=[1,0,0,1,a[0]||0,a[1]||0];
    else if(k==='scale')t=[a[0]??1,0,0,a[1]??a[0]??1,0,0];
    else if(k==='rotate'){const c=Math.cos(r),n=Math.sin(r),x=a[1]||0,y=a[2]||0;t=[c,n,-n,c,x-c*x+n*y,y-n*x-c*y];}
    else if(k==='skewX')t=[1,0,Math.tan(r),1,0,0];
    else if(k==='skewY')t=[1,Math.tan(r),0,1,0,0];
    else continue;
    m=svgMul(m,t);
  }
  return m;
}
// path text -> subpaths {p0:[x,y], c:[[x1,y1,x2,y2,x,y],...], z:closed}, every piece a cubic curve (a straight one has l:true)
function svgPath(d){
  const out=[];let cur=null,x=0,y=0,sx=0,sy=0,lx=0,ly=0,last='';
  const t=String(d||'').match(/[a-df-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)||[];let i=0;
  // an arc's two flags may be written without spaces ("a5 5 0 01 10 10"), so they are read digit by digit
  const num=()=>{const v=Number(t[i++]);if(!Number.isFinite(v))throw 0;return v;};
  const flag=()=>{const s=t[i];if(s===undefined||!/^[01]/.test(s))throw 0;if(s.length===1)i++;else t[i]=s.slice(1);return +s[0];};
  const start=()=>{if(!cur){cur={p0:[x,y],c:[],z:false};out.push(cur);}};
  const line=(a,b)=>{start();const c=[x+(a-x)/3,y+(b-y)/3,x+2*(a-x)/3,y+2*(b-y)/3,a,b];c.l=true;cur.c.push(c);x=a;y=b;};
  const curve=(a,b,c,e,f,g)=>{start();cur.c.push([a,b,c,e,f,g]);lx=c;ly=e;x=f;y=g;};
  const quad=(a,b,f,g)=>{curve(x+2*(a-x)/3,y+2*(b-y)/3,f+2*(a-f)/3,g+2*(b-g)/3,f,g);lx=a;ly=b;};
  try{while(i<t.length){
    let k=t[i];if(/[a-z]/i.test(k)&&k.length===1)i++;else k=last==='M'?'L':last==='m'?'l':last;
    if(!k)break;const R=k===k.toLowerCase(),K=k.toUpperCase(),ox=R?x:0,oy=R?y:0;
    if(K==='Z'){if(cur){cur.z=true;cur=null;}x=sx;y=sy;last=k;if(i<t.length&&!/^[a-z]$/i.test(t[i]))break;continue;}
    if(K==='M'){x=ox+num();y=oy+num();sx=x;sy=y;cur=null;}
    else if(K==='L')line(ox+num(),oy+num());
    else if(K==='H')line(ox+num(),y);
    else if(K==='V')line(x,oy+num());
    else if(K==='C')curve(ox+num(),oy+num(),ox+num(),oy+num(),ox+num(),oy+num());
    else if(K==='S'){const s=/[cs]/i.test(last),a=s?2*x-lx:x,b=s?2*y-ly:y;curve(a,b,ox+num(),oy+num(),ox+num(),oy+num());}
    else if(K==='Q')quad(ox+num(),oy+num(),ox+num(),oy+num());
    else if(K==='T'){const s=/[qt]/i.test(last),a=s?2*x-lx:x,b=s?2*y-ly:y;quad(a,b,ox+num(),oy+num());}
    else if(K==='A'){const rx=num(),ry=num(),q=num(),big=flag(),sw=flag(),a=ox+num(),b=oy+num(),cs=svgArc(x,y,rx,ry,q,big,sw,a,b);
      if(cs)for(const c of cs)curve(...c);else line(a,b);x=a;y=b;}
    else break;
    last=k;
  }}catch(e){if(e!==0)throw e;}  // a damaged path is drawn up to where it goes wrong, as browsers do
  return out;
}
// an elliptical arc as cubic curves (the SVG standard's own recipe), or null for a straight line
function svgArc(x1,y1,rx,ry,q,big,sweep,x2,y2){
  rx=Math.abs(rx);ry=Math.abs(ry);if(!rx||!ry||(x1===x2&&y1===y2))return null;
  const f=q*Math.PI/180,c=Math.cos(f),s=Math.sin(f),dx=(x1-x2)/2,dy=(y1-y2)/2,a=c*dx+s*dy,b=-s*dx+c*dy,L=(a/rx)**2+(b/ry)**2;
  if(L>1){rx*=Math.sqrt(L);ry*=Math.sqrt(L);}
  const n=rx*rx*ry*ry-rx*rx*b*b-ry*ry*a*a,k=(big===sweep?-1:1)*Math.sqrt(Math.max(0,n/(rx*rx*b*b+ry*ry*a*a))),u=k*rx*b/ry,v=-k*ry*a/rx;
  const cx=c*u-s*v+(x1+x2)/2,cy=s*u+c*v+(y1+y2)/2,t0=Math.atan2((b-v)/ry,(a-u)/rx);let dt=Math.atan2((-b-v)/ry,(-a-u)/rx)-t0;
  if(sweep&&dt<0)dt+=2*Math.PI;if(!sweep&&dt>0)dt-=2*Math.PI;
  const m=Math.max(1,Math.ceil(Math.abs(dt)/(Math.PI/2)-1e-6)),h=dt/m,w=4/3*Math.tan(h/4),out=[],P=(X,Y)=>[cx+rx*X*c-ry*Y*s,cy+rx*X*s+ry*Y*c];
  for(let i=0;i<m;i++){const A=t0+i*h,B=A+h,ca=Math.cos(A),sa=Math.sin(A),cb=Math.cos(B),sb=Math.sin(B);
    out.push([...P(ca-w*sa,sa+w*ca),...P(cb+w*sb,sb-w*cb),...P(cb,sb)]);}
  return out;
}
// a colour as #rrggbb with its see-through share, or null when it is none of a colour
let svgCtx=null;
function svgColour(v){
  if(!svgCtx)svgCtx=document.createElement('canvas').getContext('2d');
  svgCtx.fillStyle='#010203';svgCtx.fillStyle=v;const a=svgCtx.fillStyle;svgCtx.fillStyle='#040506';svgCtx.fillStyle=v;
  if(a!==svgCtx.fillStyle)return null;
  if(a[0]==='#')return {c:a.slice(0,7).toLowerCase(),a:1};
  const n=svgNums(a);if(n.length<3)return null;
  return {c:'#'+n.slice(0,3).map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join(''),a:n[3]??1};
}
const SVG_LOOK=['fill','stroke','stroke-width','fill-rule','color','display','visibility','opacity','fill-opacity','stroke-opacity','stroke-dasharray','stop-color','clip-path','mask','filter'];
const SVG_PASSED=['fill','stroke','stroke-width','fill-rule','color','visibility','fill-opacity','stroke-opacity','stroke-dasharray'];
// an SVG drawing -> {art, len, name, set (a brush saved from here), notes (what could not be used), colours}. Throws a plain
// sentence when there is nothing to use.
function svgRead(text,fileName){
  const fail=m=>{const e=new Error(m);e.plain=true;throw e;};
  if(text.length>SVG_MAX)fail('That file is too big to be a brush (5 MB at most).');
  const doc=new DOMParser().parseFromString(text,'image/svg+xml'),root=doc.documentElement;
  if(!root||root.localName!=='svg'||doc.querySelector('parsererror'))fail('That does not look like an SVG drawing.');
  const left={},note=k=>{left[k]=(left[k]||0)+1;};
  // style sheets inside the file (Illustrator and Figma write their colours this way), later rules winning
  const rules=[];
  for(const s of root.querySelectorAll('style'))for(const [,sel,body] of s.textContent.replace(/\/\*[\s\S]*?\*\//g,'').replace(/<!--|-->/g,'').matchAll(/([^{}]+)\{([^{}]*)\}/g))
    if(!sel.trim().startsWith('@')&&rules.length<500)rules.push([sel.trim(),svgDecl(body)]);
  const own=el=>{
    const o={};for(const k of SVG_LOOK){const v=el.getAttribute(k);if(v!==null)o[k]=v.trim();}
    for(const [sel,d] of rules){let hit=false;try{hit=el.matches(sel);}catch(e){}if(hit)Object.assign(o,d);}
    return Object.assign(o,svgDecl(el.getAttribute('style')));
  };
  const vb=svgNums(root.getAttribute('viewBox')),W=vb[2]||parseFloat(root.getAttribute('width'))||100,H=vb[3]||parseFloat(root.getAttribute('height'))||100;
  const len=(el,k,of,d=0)=>{const v=el.getAttribute(k);if(v===null)return d;const n=parseFloat(v);return Number.isFinite(n)?/%\s*$/.test(v)?n/100*of:n:d;};
  const link=el=>{const h=el.getAttribute('href')||el.getAttributeNS('http://www.w3.org/1999/xlink','href')||'';return h[0]==='#'?doc.getElementById(h.slice(1)):null;};
  // a paint: a colour, or the middle colour of a gradient
  const paint=(v,look)=>{
    if(!v||v==='none'||v==='transparent')return null;
    if(/^currentcolor$/i.test(v))return svgColour(look.color||'#000000');
    const u=/^url\(\s*["']?#([^"')]+)["']?\s*\)/.exec(v);
    if(!u)return svgColour(v)||{c:'#000000',a:1};
    let g=doc.getElementById(u[1]),stops=[];
    for(let i=0;g&&i<8&&!stops.length;i++){stops=[...g.children].filter(e=>e.localName==='stop');if(!stops.length)g=link(g);}
    if(!stops.length){note(g&&g.localName==='pattern'?'pattern fills':'fills it could not read');return null;}
    note('gradients');return svgColour(own(stops[stops.length>>1])['stop-color']||'#000000');
  };
  const shapes=[];  // {m, subs, fill, stroke, w, rule, keep}
  const box=(el,w,h)=>{const v=svgNums(el.getAttribute('viewBox'));if(v.length!==4||!(v[2]>0)||!(v[3]>0))return [1,0,0,1,0,0];
    const k=Math.min(w/v[2],h/v[3]);return [k,0,0,k,(w-k*v[2])/2-k*v[0],(h-k*v[3])/2-k*v[1]];};
  let steps=0;  // (a file can repeat its parts inside each other without end)
  const walk=(el,m,look,depth)=>{
    if(el.nodeType!==1||depth>40||shapes.length>4*SVG_PARTS||++steps>1e5)return;
    const n=el.localName;
    if(['defs','symbol','clipPath','mask','pattern','marker','linearGradient','radialGradient','filter','style','script','title','desc','metadata'].includes(n))return;
    if(el.namespaceURI!=='http://www.w3.org/2000/svg')return;
    const o=own(el);if(o.display==='none')return;
    const l={...look};for(const k of SVG_PASSED)if(o[k]!==undefined&&o[k]!=='inherit')l[k]=o[k];
    l.o=look.o*(o.opacity!==undefined?Math.max(0,Math.min(1,/%$/.test(o.opacity)?parseFloat(o.opacity)/100:parseFloat(o.opacity)))||0:1);
    for(const k of ['clip-path','mask'])if(o[k]&&o[k]!=='none')note('clips and masks');
    if(o.filter&&o.filter!=='none')note('blurs and other effects');
    if(n!=='svg'||depth)m=svgMul(m,svgTransform(el.getAttribute('transform')));
    if(n==='text'){note('texts');return;}if(n==='image'||n==='foreignObject'){note('pictures');return;}
    if(n==='use'){const t=link(el);if(!t)return;let q=svgMul(m,[1,0,0,1,len(el,'x',W),len(el,'y',H)]);
      if(t.localName==='symbol'||t.localName==='svg'){q=svgMul(q,box(t,len(el,'width',W,W),len(el,'height',H,H)));for(const c of t.children)walk(c,q,l,depth+8);}
      else walk(t,q,l,depth+8);return;}
    if(n==='svg'&&depth)m=svgMul(svgMul(m,[1,0,0,1,len(el,'x',W),len(el,'y',H)]),box(el,len(el,'width',W,W),len(el,'height',H,H)));
    const N=k=>len(el,k,/y|height/.test(k)?H:W);let d='';
    if(n==='path')d=el.getAttribute('d');
    else if(n==='rect'){const x=N('x'),y=N('y'),w=N('width'),h=N('height');if(!(w>0)||!(h>0))return;
      let rx=el.hasAttribute('rx')?N('rx'):N('ry'),ry=el.hasAttribute('ry')?N('ry'):rx;rx=Math.min(Math.max(0,rx),w/2);ry=Math.min(Math.max(0,ry),h/2);
      d=rx&&ry?`M${x+rx} ${y}H${x+w-rx}A${rx} ${ry} 0 0 1 ${x+w} ${y+ry}V${y+h-ry}A${rx} ${ry} 0 0 1 ${x+w-rx} ${y+h}H${x+rx}A${rx} ${ry} 0 0 1 ${x} ${y+h-ry}V${y+ry}A${rx} ${ry} 0 0 1 ${x+rx} ${y}Z`
        :`M${x} ${y}H${x+w}V${y+h}H${x}Z`;}
    else if(n==='circle'||n==='ellipse'){const x=N('cx'),y=N('cy'),rx=n==='circle'?N('r'):N('rx'),ry=n==='circle'?rx:N('ry');if(!(rx>0)||!(ry>0))return;
      d=`M${x+rx} ${y}A${rx} ${ry} 0 0 1 ${x-rx} ${y}A${rx} ${ry} 0 0 1 ${x+rx} ${y}Z`;}
    else if(n==='line')d=`M${N('x1')} ${N('y1')}L${N('x2')} ${N('y2')}`;
    else if(n==='polyline'||n==='polygon'){const p=svgNums(el.getAttribute('points'));if(p.length<4)return;d='M'+p.slice(0,p.length&~1).join(' ')+(n==='polygon'?'Z':'');}
    else{for(const c of el.children)walk(c,m,l,depth+1);return;}
    if(l.visibility==='hidden'||l.visibility==='collapse')return;
    const subs=svgPath(d).filter(q=>q.c.length);if(!subs.length)return;
    const see=(p,k)=>{if(!p)return null;const v=l[k],a=p.a*l.o*(v===undefined?1:/%$/.test(v)?parseFloat(v)/100:parseFloat(v)??1);if(!(a>0.04))return null;if(a<0.97)note('see-through parts');return p.c;};
    const sw=parseFloat(l['stroke-width']),fill=n==='line'?null:see(paint(l.fill===undefined?'#000000':l.fill,l),'fill-opacity'),stroke=sw===0?null:see(paint(l.stroke,l),'stroke-opacity');
    if(stroke&&l['stroke-dasharray']&&l['stroke-dasharray']!=='none')note('dashed lines');
    if(fill||stroke)shapes.push({m,subs,fill,stroke,w:Number.isFinite(sw)?sw:1,rule:l['fill-rule'],keep:el.getAttribute('data-keep')==='1'});
  };
  walk(root,[1,0,0,1,0,0],{o:1},0);
  const md=[...root.querySelectorAll('metadata')].find(e=>e.getAttribute('id')==='monotile-brush'),ours=!!md;
  if(!shapes.length)fail(left.texts?'There are only words in that drawing. Turn the text into outlines (paths) in your drawing program, then save it again.'
    :left.pictures?'That SVG holds a picture (a photo or scan), not shapes. Only drawn shapes can become a brush.':'There are no shapes to use in that drawing.');
  if(shapes.some(s=>s.subs.length>4000))fail('That drawing has too much fine detail for a brush. Simplify its paths in your drawing program, then try again.');
  const count=shapes.reduce((a,s)=>a+(s.fill?1:0)+(s.stroke?s.subs.length:0),0);
  if(count>SVG_PARTS)fail(`That drawing has ${shapes.length>=4*SVG_PARTS?'too many':count} shapes; a brush holds ${SVG_PARTS} at most. Join some in your drawing program, then try again.`);
  // how big it is: first from the curves' handles (near enough to know how finely to draw the curves)
  const at=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];let ex=[Infinity,Infinity,-Infinity,-Infinity];
  const grow=(x,y,h=0)=>{if(!(Math.abs(x)<1e9&&Math.abs(y)<1e9))fail('The numbers in that drawing make no sense.');ex=[Math.min(ex[0],x-h),Math.min(ex[1],y-h),Math.max(ex[2],x+h),Math.max(ex[3],y+h)];};
  for(const s of shapes)for(const q of s.subs){grow(...at(s.m,...q.p0));for(const c of q.c)for(let i=0;i<6;i+=2)grow(...at(s.m,c[i],c[i+1]));}
  const tol=0.0012*Math.max(ex[3]-ex[1],(ex[2]-ex[0])/4,1e-9);
  const flat=(s,q)=>{  // a subpath as points
    const a=at(s.m,...q.p0),p=[a[0],a[1]];let x=a[0],y=a[1];
    for(const c of q.c){const [x1,y1]=at(s.m,c[0],c[1]),[x2,y2]=at(s.m,c[2],c[3]),[X,Y]=at(s.m,c[4],c[5]);
      const bend=c.l?0:Math.max(Math.hypot(x-2*x1+x2,y-2*y1+y2),Math.hypot(x1-2*x2+X,y1-2*y2+Y)),n=Math.min(200,Math.max(1,Math.ceil(Math.sqrt(0.75*bend/tol))));
      for(let i=1;i<=n;i++){const t=i/n,u=1-t;p.push(u*u*u*x+3*u*u*t*x1+3*u*t*t*x2+t*t*t*X,u*u*u*y+3*u*u*t*y1+3*u*t*t*y2+t*t*t*Y);}x=X;y=Y;}
    return p;
  };
  ex=[Infinity,Infinity,-Infinity,-Infinity];const raw=[];
  for(const s of shapes){
    const P=s.subs.map(q=>flat(s,q));
    if(s.fill)for(const loops of svgGroups((ours?P:P.map(svgOpen)).filter(p=>p.length>=6),s.rule==='evenodd')){raw.push({k:'fill',c:s.fill,loops,keep:s.keep});for(const l of loops)for(let i=0;i<l.length;i+=2)grow(l[i],l[i+1]);}
    if(s.stroke){const w=s.w*Math.sqrt(Math.abs(s.m[0]*s.m[3]-s.m[1]*s.m[2]));
      if(w>0)P.forEach((p,j)=>{const z=s.subs[j].z;if(z&&(p[0]!==p[p.length-2]||p[1]!==p[p.length-1]))p=p.concat([p[0],p[1]]);
        raw.push({k:'line',c:s.stroke,w,p,keep:s.keep});for(let i=0;i<p.length;i+=2)grow(p[i],p[i+1],w/2);});}
  }
  if(!raw.length||!(ex[2]>ex[0]||ex[3]>ex[1]))fail('There are no shapes to use in that drawing.');
  if(raw.length>SVG_PARTS)fail(`That drawing has ${raw.length} shapes; a brush holds ${SVG_PARTS} at most. Join some in your drawing program, then try again.`);
  // a brush saved from here keeps its settings and its place in the box
  let set=null;
  if(md)try{const o=JSON.parse(md.textContent),test={k:'fill',c:'#000000',loops:[[0,0,1,0,1,1]]};set=readBrush({...o,f:!!o.f,art:[test]});}catch(e){set=null;}
  if(set&&(ex[0]<-2*SVG_U||ex[1]<-2*SVG_U||ex[2]>(set.len+2)*SVG_U||ex[3]>3*SVG_U))set=null;  // redrawn at another size: fitted like any drawing
  const bw_=ex[2]-ex[0],bh=ex[3]-ex[1],k=set?1/SVG_U:1/Math.max(bh,bw_/4),L=set?set.len:Math.max(0.3,r3(bw_*k));
  const ox=set?0:(L-bw_*k)/2-ex[0]*k,oy=set?-0.5:-(ex[1]+ex[3])/2*k,r4=v=>Math.round(v*1e4)/1e4;
  const put=p=>{const o=new Array(p.length);for(let i=0;i<p.length;i+=2){o[i]=r4(p[i]*k+ox);o[i+1]=r4(p[i+1]*k+oy);}return o;};
  let art=raw.map(q=>{const keep=set&&set.f&&q.keep?{kp:true}:{};
    if(q.k==='fill')return {k:'fill',c:q.c,loops:q.loops.map(put),...keep};
    let p=put(q.p);if(p.every((v,i)=>Math.abs(v-p[i&1])<2e-4))p=p.slice(0,2);return {k:'line',c:q.c,w:Math.min(2,Math.max(0.001,r4(q.w*k))),p,...keep};});
  // as few points as the shape needs
  const points=a=>a.reduce((n,q)=>n+(q.k==='fill'?q.loops.reduce((m,l)=>m+l.length/2,0):q.p.length/2),0);
  if(!set)for(let t=0.0008;t<0.05;t*=1.6){art=art.map(q=>q.k==='fill'?{...q,loops:q.loops.map(l=>simplify(l,true,t))}:{...q,p:simplify(q.p,false,t)});if(points(art)<=SVG_POINTS)break;}
  if(points(art)>40000)fail('That drawing has too much fine detail for a brush. Simplify its paths in your drawing program, then try again.');
  const title=[...root.children].find(e=>e.localName==='title'),name=((title&&title.textContent.trim())||String(fileName||'').replace(/\.svg$/i,'').replace(/[_-]+/g,' ').trim()||'My stamp').slice(0,30);
  const first=art[0],back=!set&&art.length>1&&first.k==='fill'&&first.loops.length===1&&first.loops[0].length<=10&&Math.abs(svgArea(first.loops[0]))>0.98*L*Math.min(1,bh*k);
  return {art,len:L,name,set,left,back,colours:new Set(art.map(q=>q.c)).size};
}
// "a:b;c:d" -> the entries this page understands
function svgDecl(s){const o={};for(const d of String(s||'').split(';')){const i=d.indexOf(':');if(i<0)continue;const k=d.slice(0,i).trim().toLowerCase();if(SVG_LOOK.includes(k))o[k]=d.slice(i+1).replace(/!important/i,'').trim();}return o;}
function svgArea(p){let a=0;for(let i=0,n=p.length;i<n;i+=2){const j=(i+2)%n;a+=p[i]*p[j+1]-p[j]*p[i+1];}return a/2;}
// a closed outline without its last point, when that repeats the first
function svgOpen(p){const n=p.length;return n>4&&Math.hypot(p[0]-p[n-2],p[1]-p[n-1])<1e-9*(1+Math.abs(p[0])+Math.abs(p[1]))?p.slice(0,n-2):p;}
// Brush pieces fill by the even-odd rule. SVG's usual rule (nonzero) counts which way round each outline runs, so each outline
// that is not a border there is left out, and each separate shape becomes a part with its own holes.
function svgGroups(P,evenodd){
  P=P.filter(p=>p.some((v,i)=>i>1&&!(i&1)&&v!==p[0])&&p.some((v,i)=>i&1&&v!==p[1]));  // (a figure of eight has no area either way round, but shows)
  if(evenodd||P.length<2)return P.length?[P]:[];
  const dir=P.map(p=>Math.sign(svgArea(p))),size=P.map(p=>Math.abs(svgArea(p)));
  const inside=polyHas;
  const round=P.map((p,i)=>P.map((_,j)=>j).filter(j=>j!==i&&size[j]>=size[i]&&(size[j]>size[i]||j<i)&&inside(p[0],p[1],P[j])));
  const out=new Map();
  P.forEach((p,i)=>{const w=round[i].reduce((a,j)=>a+dir[j],0);if(!w)out.set(i,[p]);});
  P.forEach((p,i)=>{const w=round[i].reduce((a,j)=>a+dir[j],0);if(!w||w+dir[i])return;  // a hole: it goes with the smallest shape round it
    const own=round[i].filter(j=>out.has(j)).sort((a,b)=>size[a]-size[b])[0];if(own!==undefined)out.get(own).push(p);});
  return [...out.values()];
}

// ----- into the brush window -----
function svgLoad(text,fileName){
  let r;try{r=svgRead(text,fileName);}catch(e){svgSay(e.plain?e.message:'That drawing could not be read.');return false;}
  const open=$('brushWin').open,f=r.set?r.set.f:r.colours===1,art=r.art.map(q=>({...q,kp:r.set?!f||!!q.kp:!f}));
  if(!open)openBrushWin();
  const was={art:bw.art,ly:bw.ly,mode:bw.mode,bc:bw.bc,len:bw.len,L:val('bwLen'),gap:val('bwGap'),name:$('bwName').value};  // what Undo brings back
  bw.ly=f?'follow':'keep';bw.mode=r.set?(r.set.one?'one':r.set.mode):'one';bw.bc=r.set&&r.set.bc||null;bw.tool='move';
  setSlider('bwLen',Math.round(r.len*10));bw.len=r.len;setSlider('bwGap',Math.round((r.set?r.set.gap:0.2)*100));
  if(!bw.edit&&!bw.picked)$('bwName').value=r.name;
  bwSet(art);if(open||was.art.length)bw.hist[bw.hist.length-1]=was;else bw.hist=[];syncBw();bwDraw();
  const out=Object.entries(r.left).filter(([k])=>!['gradients','see-through parts','dashed lines'].includes(k)).map(([k,n])=>`${k} (${n})`),say_=[`${r.art.length} of ${SVG_PARTS} shapes used.`];
  if(out.length)say_.push('Left out: '+out.join(', ')+'.'+(r.left.texts?' Turn text into outlines in your drawing program to bring it along.':''));
  if(r.left.gradients)say_.push('Gradients became plain colours.');if(r.left['see-through parts'])say_.push('See-through parts became solid.');
  if(r.left['dashed lines'])say_.push('Dashed lines became plain lines.');
  if(r.back)say_.push('It has a background: Erase part takes it away.');
  if(!r.set)say_.push(f?'It has one colour, so it takes the ink you paint with.':'It keeps its own colours. To let a part take the colour you paint with, pick it with Select, then press Uses my paint colour.');
  svgSay(say_.join(' '));return true;
}
function svgSay(t){if($('brushWin').open){$('bwNote').textContent=t;$('bwNote').hidden=!t;}else if(t)say(t,true);}
async function svgFile(f){if(!f)return;if(f.size>SVG_MAX){svgSay('That file is too big to be a brush (5 MB at most).');return;}svgLoad(await f.text(),f.name);}
$('svgIn').onchange=()=>{const f=$('svgIn').files[0];$('svgIn').value='';svgFile(f);};
$('photoIn').onchange=()=>{const f=$('photoIn').files[0];$('photoIn').value='';photoImport(f);};
$('photoBtn').onclick=$('photoBar').onclick=()=>photoPick();
$('photoExp').onclick=()=>{popOpen('explore',false);photoPick();};
for(const id of ['svgBrush','bwSvg'])$(id).onclick=()=>{galOpen(false);$('svgIn').click();};
$('bwSvgOut').onclick=()=>{if(bw.art.length)save(($('bwName').value.replace(/[^\p{L}\p{N} _-]+/gu,'').trim()||'brush')+'.svg',brushSvg(bwBrush(),$('bwName').value.trim()||'Brush'));};
// files dropped on the page: an SVG becomes a brush, a saved design opens
addEventListener('dragover',e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files'))e.preventDefault();});
addEventListener('drop',async e=>{
  const f=e.dataTransfer&&e.dataTransfer.files[0];if(!f)return;e.preventDefault();
  if(hpPicHere()){if(/^image\//.test(f.type))hpPicFile(f);return;}   // the Share window on "Your picture" (32e)
  if(document.querySelector('dialog[open]')&&!$('brushWin').open)return;
  if(/\.svg$/i.test(f.name)||f.type==='image/svg+xml')svgFile(f);
  else if(/^image\//.test(f.type)&&!$('brushWin').open&&!document.querySelector('dialog[open]'))photoImport(f);
  else if(/\.json$/i.test(f.name)&&!$('brushWin').open)openFile(await f.text(),f.name);
  else svgSay('Drop an SVG drawing to make a brush or stamp from it, a picture to put in a tile, or a design you saved as a file.');
});
