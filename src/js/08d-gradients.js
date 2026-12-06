// ---------- gradients (paint update P6.5) ----------
// A gradient fill's recipe (08b): gr=[ax,ay,bx,by] in the grid coordinates of the tile it was made in; gk: left out for
// straight, 'r' round (centre a, through b), 's' sweep (round the centre a like a clock hand, starting towards b), 'm' mirrored
// (straight, out both ways from a). st=[[at,colour],...] the stops (P6 recipes have c and c2 instead: two stops). md: where
// the halfway colour falls between each pair of stops (0..1 within the pair, 0.5 when left out); sh: sharpness 0..1 (1: a
// crisp edge); ok: smooth mixing (through OKLab, so blue to yellow does not pass through grey); rp: 'r' repeat or 'b' back and
// forth (straight, round and mirrored repeat beyond the drag over the whole area; a sweep goes round rn times).
// Canvas and SVG gradients only know colour stops, so midpoints, sharpness, smooth mixing and repeats become extra stops,
// worked out once per recipe (gradInfo). The geometry is kept in the tile's own B-space; drawing sets the canvas to the
// copy's map (an isometry of B-space), so round stays round and a mirrored copy's sweep turns the other way.
const GRAD_STOPS_MAX=32,GRAD_STOPS_DRAWN=4000,GRAD_CYCLES=64;
const stopsOf=g=>g.st||[[0,g.c],[1,g.c2]];
// colours as [r,g,b,a], 0..1
function rgbaOf(c){const v=i=>parseInt(c.slice(i,i+2),16)/255;return [v(1),v(3),v(5),c.length===9?v(7):1];}
function hexOf(q){const h=x=>Math.round(Math.max(0,Math.min(1,x))*255).toString(16).padStart(2,'0');return '#'+h(q[0])+h(q[1])+h(q[2])+(q[3]<0.998?h(q[3]):'');}
// sRGB <-> OKLab (Björn Ottosson's published matrices)
const gdLin=x=>x<=0.04045?x/12.92:Math.pow((x+0.055)/1.055,2.4),gdGam=x=>x<=0.0031308?12.92*x:1.055*Math.pow(Math.max(0,x),1/2.4)-0.055;
function toLab(p){const r=gdLin(p[0]),g=gdLin(p[1]),b=gdLin(p[2]);
  const l=Math.cbrt(0.4122214708*r+0.5363325363*g+0.0514459929*b),m=Math.cbrt(0.2119034982*r+0.6806995451*g+0.1073969566*b),s=Math.cbrt(0.0883024619*r+0.2817188376*g+0.6299787005*b);
  return [0.2104542553*l+0.7936177850*m-0.0040720468*s,1.9779984951*l-2.4285922050*m+0.4505937099*s,0.0259040371*l+0.7827717662*m-0.8086757660*s];}
function fromLab(q){const l=(q[0]+0.3963377774*q[1]+0.2158037573*q[2])**3,m=(q[0]-0.1055613458*q[1]-0.0638541728*q[2])**3,s=(q[0]-0.0894841775*q[1]-1.2914855480*q[2])**3;
  return [gdGam(4.0767416621*l-3.3077115913*m+0.2309699292*s),gdGam(-1.2684380046*l+2.6097574011*m-0.3413193965*s),gdGam(-0.0041960863*l-0.7034186147*m+1.7076147010*s)];}
// the colour a share t of the way from c1 to c2: plain mixing (premultiplied, as the canvas mixes) or smooth (OKLab)
function mixAt(c1,c2,t,ok){
  const p=rgbaOf(c1),q=rgbaOf(c2),a=p[3]+(q[3]-p[3])*t;if(!(a>0))return [0,0,0,0];
  const wp=p[3]*(1-t)/a,wq=q[3]*t/a;
  if(ok){const x=toLab(p),y=toLab(q);return fromLab([0,1,2].map(i=>x[i]*wp+y[i]*wq)).concat(a);}
  return [0,1,2].map(i=>p[i]*wp+q[i]*wq).concat(a);
}
// how far between two stops the colour has gone, u (0..1) the place between them: the midpoint bends it, sharpness squeezes
// the change into the middle (at full sharpness, a step)
function gradShare(u,m,sh){
  const t=m===0.5?u:Math.pow(u,Math.log(0.5)/Math.log(m)),w=1-sh;
  return w<1e-3?(t<0.5?0:1):Math.max(0,Math.min(1,(t-0.5+w/2)/w));
}
// the exact colour at f (0..1) in one round of the gradient
function colourAt(g,f){
  const st=stopsOf(g);if(f<=st[0][0])return rgbaOf(st[0][1]);
  for(let i=0;i<st.length-1;i++){const [f0,c0]=st[i],[f1,c1]=st[i+1];if(f>f1)continue;
    return mixAt(c0,c1,gradShare(f1>f0?(f-f0)/(f1-f0):1,g.md?g.md[i]:0.5,g.sh||0),!!g.ok);}
  return rgbaOf(st[st.length-1][1]);
}
// one round of the gradient as plain colour stops (offsets 0..1, never decreasing)
function cycleStops(g){
  const st=stopsOf(g),sh=g.sh||0,ok=!!g.ok,out=[[0,st[0][1]],[st[0][0],st[0][1]]];
  for(let i=0;i<st.length-1;i++){
    const [f0,c0]=st[i],[f1,c1]=st[i+1],m=g.md?g.md[i]:0.5;
    if(!ok&&m===0.5&&!sh){out.push([f1,c1]);continue;}
    const p=m===0.5?1:Math.log(0.5)/Math.log(m),at=t=>f0+(f1-f0)*Math.pow(t,1/p),w=1-sh;
    if(w<1e-3){const f=at(0.5);out.push([f,c0],[f,c1],[f1,c1]);continue;}
    const ta=0.5-w/2,tb=0.5+w/2,K=!ok&&p===1?1:16;
    for(let j=0;j<=K;j++)out.push([at(ta+(tb-ta)*j/K),j===0?c0:j===K?c1:hexOf(mixAt(c0,c1,j/K,ok))]);
    out.push([f1,c1]);
  }
  out.push([1,st[st.length-1][1]]);
  return out;
}
// Everything drawing needs, worked out once per recipe: the shape's points in the tile's B-space and the stops as drawn
// (repeats laid out over the area).
const gradCache=new WeakMap();
function gradInfo(g){
  let q=gradCache.get(g);if(q)return q;
  const B=Bm(),bv=(x,y)=>[B[0]*x+B[2]*y,B[1]*x+B[3]*y];
  const a=bv(g.gr[0],g.gr[1]),b=bv(g.gr[2],g.gr[3]),vx=b[0]-a[0],vy=b[1]-a[1],L=Math.hypot(vx,vy),kind=g.gk||'l',rep=g.rp||'';
  q={kind,a,b,L,rep,ang:Math.atan2(vy,vx),n:1,stops:null};
  if(!(L>1e-9)){q.solid=stopsOf(g)[0][1];if(!g.live)gradCache.set(g,q);return q;}
  const base=cycleStops(g),maxC=Math.max(1,Math.min(GRAD_CYCLES,Math.floor(GRAD_STOPS_DRAWN/base.length)));
  const round=j=>rep==='b'&&(j&1)?base.map(([f,c])=>[1-f,c]).reverse():base;
  const cycles=(k0,k1,place)=>{const out=[];for(let j=k0;j<k1;j++)for(const [f,c] of round(j))out.push([place(j,f),c]);return out;};
  // how far the area reaches along the gradient, in rounds (for repeats)
  let lo=0,hi=1;
  if(rep&&kind!=='s'){
    lo=Infinity;hi=-Infinity;
    for(const l of g.loops)for(let i=0;i<l.length;i+=2){const p=bv(l[i],l[i+1]),dx=p[0]-a[0],dy=p[1]-a[1];
      let t=kind==='r'?Math.hypot(dx,dy)/L:(dx*vx+dy*vy)/(L*L);if(kind==='m')t=Math.abs(t);if(t<lo)lo=t;if(t>hi)hi=t;}
    if(kind!=='l')lo=0;lo=Math.floor(lo);hi=Math.max(lo+1,Math.ceil(hi));if(hi-lo>maxC)hi=lo+maxC;
  }
  if(kind==='s'){q.n=rep?Math.max(1,Math.min(maxC,g.rn||1)):1;q.stops=rep?cycles(0,q.n,(j,f)=>(j+f)/q.n):base;}
  else if(kind==='r'){q.R=L*hi;q.stops=rep?cycles(0,hi,(j,f)=>(j+f)/hi):base;}
  else if(kind==='m'){
    const K=hi,fw=rep?cycles(0,K,(j,f)=>(j+f)/K):base;  // distance from a, in K rounds
    q.stops=fw.map(([d,c])=>[0.5-d/2,c]).reverse().concat(fw.map(([d,c])=>[0.5+d/2,c]));
    q.p0=[a[0]-K*vx,a[1]-K*vy];q.p1=[a[0]+K*vx,a[1]+K*vy];
  }else{
    q.stops=rep?cycles(lo,hi,(j,f)=>(j-lo+f)/(hi-lo)):base;
    q.p0=[a[0]+lo*vx,a[1]+lo*vy];q.p1=[a[0]+hi*vx,a[1]+hi*vy];
  }
  if(!g.live)gradCache.set(g,q);
  return q;
}
// the canvas style, in the tile's own B-space
function gradPaint(c,g){
  const q=gradInfo(g);if(q.solid)return q.solid;
  let s;
  if(q.kind==='s'&&c.createConicGradient)s=c.createConicGradient(q.ang,q.a[0],q.a[1]);
  else if(q.kind==='r'||q.kind==='s')s=c.createRadialGradient(q.a[0],q.a[1],0,q.a[0],q.a[1],q.R||q.L);
  else s=c.createLinearGradient(q.p0[0],q.p0[1],q.p1[0],q.p1[1]);
  for(const [o,col] of q.stops)s.addColorStop(Math.max(0,Math.min(1,o)),col);
  return s;
}
// draw a gradient fill: X maps its grid coordinates into the canvas's B-space (drawRec, 08b)
function gradFill(c,g,X,B){
  const L=comp(X,invA(B));c.save();c.transform(L[0],L[1],L[2],L[3],L[4],L[5]);
  c.fillStyle=gradPaint(c,g);c.fill(fillPath(g,B),'evenodd');c.restore();
}
// where p (the tile's B-space) falls in one round of the gradient (0..1)
function gradFrac(g,p){
  const q=gradInfo(g);if(q.solid)return 0;
  const dx=p[0]-q.a[0],dy=p[1]-q.a[1],vx=q.b[0]-q.a[0],vy=q.b[1]-q.a[1];let s;
  if(q.kind==='s'){const T=2*Math.PI;let an=Math.atan2(dy,dx)-q.ang;an=((an%T)+T)%T;s=an/T*q.n;}
  else if(q.kind==='r')s=Math.hypot(dx,dy)/q.L;
  else{s=(dx*vx+dy*vy)/(q.L*q.L);if(q.kind==='m')s=Math.abs(s);}
  if(!q.rep)return Math.max(0,Math.min(1,s));
  const j=Math.floor(s);let f=s-j;if(q.rep==='b'&&(j&1))f=1-f;return f;
}
// the colour at q (the drawing's B-space; X as for gradFill), as Pick takes it
function gradAt(g,X,q){
  const p=ap(invA(comp(X,invA(Bm()))),q[0],q[1]);
  return hexOf(colourAt(g,gradFrac(g,p)));
}
// one round as a CSS gradient, for the bar and the preset buttons (left to right)
function gradCss(g){return 'linear-gradient(90deg,'+cycleStops(g).map(([f,c])=>`${inkLook(c)} ${(f*100).toFixed(2)}%`).join(',')+')';}
// the SVG of a gradient fill: d is the outline's path data (already in the drawing's B-space); id names the gradient
function gradSvg(g,X,B,d,id){
  const q=gradInfo(g);if(q.solid)return `<path d="${d}" fill="${solidOf(q.solid)}"${alphaOf(q.solid)<1?` fill-opacity="${svN(alphaOf(q.solid))}"`:''} fill-rule="evenodd"/>`;
  const L=comp(X,invA(B)),tf=`matrix(${L.map(v=>svN(v)).join(' ')})`;
  const stop=([o,c])=>`<stop offset="${+Math.max(0,Math.min(1,o)).toFixed(5)}" stop-color="${solidOf(c)}"${alphaOf(c)<1?` stop-opacity="${svN(alphaOf(c))}"`:''}/>`;
  if(q.kind==='l'||q.kind==='m')return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${svN(q.p0[0])}" y1="${svN(q.p0[1])}" x2="${svN(q.p1[0])}" y2="${svN(q.p1[1])}" gradientTransform="${tf}">`+
    q.stops.map(stop).join('')+`</linearGradient><path d="${d}" fill="url(#${id})" fill-rule="evenodd"/>`;
  if(q.kind==='r')return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${svN(q.a[0])}" cy="${svN(q.a[1])}" r="${svN(q.R)}" gradientTransform="${tf}">`+
    q.stops.map(stop).join('')+`</radialGradient><path d="${d}" fill="url(#${id})" fill-rule="evenodd"/>`;
  // a sweep: SVG has none, so thin wedges of flat colour round the centre, cut to the outline (sharp at any size)
  const B4=Bm();let R=0;
  for(const l of g.loops)for(let i=0;i<l.length;i+=2){const x=B4[0]*l[i]+B4[2]*l[i+1]-q.a[0],y=B4[1]*l[i]+B4[3]*l[i+1]-q.a[1];R=Math.max(R,Math.hypot(x,y));}
  R=R*1.05+1;
  const T=2*Math.PI,cuts=new Set();for(let i=0;i<=720;i++)cuts.add(i/720);for(const [o] of q.stops)cuts.add(Math.max(0,Math.min(1,o)));
  const fr=[...cuts].sort((u,v)=>u-v),col=f=>hexOf(colourAt(g,gradFrac(g,[q.a[0]+Math.cos(q.ang+f*T),q.a[1]+Math.sin(q.ang+f*T)])));
  let w='',i=0;
  while(i<fr.length-1){
    let j=i+1;const c=col((fr[i]+fr[i+1])/2);
    while(j<fr.length-1&&col((fr[j]+fr[j+1])/2)===c)j++;
    const op=alphaOf(c),f0=fr[i],f1=Math.min(1,fr[j]+(op>=1?0.5/720:0)),pt=f=>svP(q.a[0]+R*Math.cos(q.ang+f*T),q.a[1]+R*Math.sin(q.ang+f*T));
    let p='M'+svP(q.a[0],q.a[1]);for(let k=0;k<=8;k++)p+='L'+pt(f0+(f1-f0)*k/8);
    w+=`<path d="${p}Z" fill="${solidOf(c)}"${op<1?` fill-opacity="${svN(op)}"`:''}/>`;i=j;
  }
  return `<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})"><g transform="${tf}">${w}</g></g>`;
}
