// ---------- phase 19b: hidden 3D pictures (single-picture stereograms), reviews/19b-hidden-picture-plan.md ----------
// A pattern that repeats sideways is seen at the depth its repeat says: look through the picture and a repeat that is a little SHORTER
// looks NEARER. The pattern of the design is turned until a slide that brings it back, colours included, is level; one repeat of it (the
// "strip") is drawn once by the same render as the saved pictures, and every other point of a row takes its colour from the place in the
// strip that the points joined to it have. Credit (the idea of linking the pairs of points the two eyes join, with the distance set by the
// depth): Harold W. Thimbleby, Stuart Inglis and Ian H. Witten, "Displaying 3D Images: Algorithms for Single-Image Random-Dot
// Stereograms", IEEE Computer 27(10), 1994, 38-48, https://researchcommons.waikato.ac.nz/handle/10289/47. Their printed program is not
// used here. This carries the PLACE in the strip rather than a colour, so no colour is copied twice and nothing blurs.
const HPSIZES=[['screen','This screen'],['2480x3508','A4 page, upright (300 dpi)'],['3508x2480','A4 page, sideways (300 dpi)'],
  ['2550x3300','Letter page, upright (300 dpi)'],['3300x2550','Letter page, sideways (300 dpi)'],['1080x1080','Square post (1080 x 1080)']];
const HP_FILE={screen:'screen','2480x3508':'A4','3508x2480':'A4-sideways','2550x3300':'Letter','3300x2550':'Letter-sideways','1080x1080':'square'};
const HP_HIDE={tile:'tile',heart:'heart',star:'star',cat:'cat',word:'word',draw:'drawing',picture:'picture'};
// how much shorter the repeat is where the shape is, the softening of the shape's edge, and the grain of the speckle, in 128ths of a repeat
const HP_LOOK={gentle:{d:10,speck:false},deep:{d:16,speck:false},speck:{d:10,speck:true}};
const HP_SOFT=6,HP_SOFT_WORD=8,HP_GRAIN=2,HP_PAGE=295,HP_DPI=300,HP_K=2,HP_WIDE=1.2,HP_NARROW=0.65,HP_LINE=205;
const HP_PLAIN=0.55;   // under this share of the pattern with something for the eyes to hold, it says the design is plain
const HP_PAD=[240,180],HP_PEN=22,HP_SEP=[60,150,94];
const hpFresh=()=>({hide:'heart',look:'gentle',word:'HELLO',draw:[],sep:HP_SEP[2]});
let hpSet=hpFresh(),hpShowMe=false,hpStripKept=null,hpInfo={plain:false,thin:false,none:''};

// what a design remembers (with the other export settings): read strictly, anything odd is the usual value
function hpRead(o){
  o=o&&typeof o==='object'?o:{};const f=hpFresh(),int=(v,hi)=>Number.isInteger(v)&&v>=0&&v<=hi;
  const draw=Array.isArray(o.draw)&&o.draw.length<=60&&o.draw.every(l=>Array.isArray(l)&&l.length>=2&&l.length%2===0&&l.every((v,i)=>int(v,HP_PAD[i%2])))
    &&o.draw.reduce((n,l)=>n+l.length,0)<=4000?o.draw.map(l=>l.slice()):f.draw;
  hpSet={hide:Object.hasOwn(HP_HIDE,o.hide)?o.hide:f.hide,look:Object.hasOwn(HP_LOOK,o.look)?o.look:f.look,
    word:typeof o.word==='string'?o.word.slice(0,12):f.word,draw,sep:Number.isInteger(o.sep)&&o.sep>=HP_SEP[0]&&o.sep<=HP_SEP[1]?o.sep:f.sep};
}
const hpState=()=>({...hpSet,draw:hpSet.draw.map(l=>l.slice())});

// ----- 1. the repeat: a slide that brings every tile back with its colour (as the Curved view asks of colour(), 07b)
function hpSlides(){
  const n=shapes().length,base=G.ops.filter(o=>o[0]===1&&!o[1]&&!o[2]&&o[3]===1),R=8,seen=new Set(),out=[];
  const back=(u,v)=>{for(let i=0;i<6;i++)for(let j=0;j<6;j++){const t0=[1,0,0,1,i*G.W,j*G.H],t1=[1,0,0,1,i*G.W+u,j*G.H+v];
    for(let s=0;s<n;s++)for(const op of G.ops)if(colour(s,comp(t0,op))!==colour(s,comp(t1,op)))return false;}return true;};
  for(const o of base)for(let m=-R;m<=R;m++)for(let k=-R;k<=R;k++){
    const u=o[4]+m*G.W,v=o[5]+k*G.H,key=u+','+v;if((!u&&!v)||seen.has(key))continue;seen.add(key);out.push([u,v]);}
  return {list:out,back};
}
// The view turned so that the chosen slide is level: M (lattice units to basis units), its length, and the width of a tile (the square root
// of one tile's area). The slide is the shortest one at least HP_WIDE tiles long (so a narrow one is used a few times over); among those
// within 15% of it, the one nearest to level in the view the person has now.
function hpRepeat(){
  const B=basis(val('rot')),det=Math.abs(B.a*B.d-B.b*B.c),tile=Math.sqrt(det*G.W*G.H/(G.ops.length*shapes().length)),{list,back}=hpSlides();
  const at=list.map(t=>{const x=B.a*t[0]+B.c*t[1],y=B.b*t[0]+B.d*t[1];let a=Math.atan2(y,x);if(a>Math.PI/2)a-=Math.PI;if(a<=-Math.PI/2)a+=Math.PI;return {t,len:Math.hypot(x,y),a};})
    .filter(q=>q.len>=HP_WIDE*tile*(1-1e-9)).sort((p,q)=>p.len-q.len||Math.abs(p.a)-Math.abs(q.a));
  let best=null;
  for(const q of at){
    if(best&&q.len>best.first*1.15)break;
    if(best&&Math.abs(q.a)>=Math.abs(best.a)-1e-9)continue;
    if(back(...q.t))best={...q,first:best?best.first:q.len};
  }
  if(!best)return null;
  const c=Math.cos(best.a),s=Math.sin(best.a);
  return {t:best.t,len:best.len,turn:best.a,tile,M:{a:c*B.a+s*B.b,b:-s*B.a+c*B.b,c:c*B.c+s*B.d,d:-s*B.c+c*B.d}};
}
// The strip: one repeat, P picture pixels wide (HP_K times as fine sideways) and high rows, drawn by render once. Kept until something it
// depends on changes. Rows are averaged down to the picture's height.
function hpStrip(R,P,high){
  const key=[...sceneStateKey(),val('rot'),P,high,$('lines').checked,R.t[0],R.t[1]],k=hpStripKept;
  if(k&&k.key.length===key.length&&k.key.every((v,i)=>v===key[i]))return k;
  const s=P/R.len,z=Math.max(0.35,P/110),dpr=HP_K*z,mid=S.N/2,w=P*HP_K,
    M={a:R.M.a*s/z,b:R.M.b*s/z,c:R.M.c*s/z,d:R.M.d*s/z,e:0,f:0,s:s/z};
  M.f=high/2/z-(M.b+M.d)*mid;M.e=-(M.a+M.c)*mid;
  const big=document.createElement('canvas');big.width=w;big.height=high*HP_K;const x=big.getContext('2d');
  // as for a saved picture, the pattern's smallest slides are made whole pixels, so that copies facing the same way are drawn once
  // (artFresh): several times faster. Only if the chosen slide still comes out at exactly one strip
  {const W={a:M.a*dpr,b:M.b*dpr,c:M.c*dpr,d:M.d*dpr};wholePixels(W);const u=W.a*R.t[0]+W.c*R.t[1],v=W.b*R.t[0]+W.d*R.t[1];
    if(Math.abs(Math.abs(u)-w)<1e-6&&Math.abs(v)<1e-6){M.a=W.a/dpr;M.b=W.b/dpr;M.c=W.c/dpr;M.d=W.d/dpr;M.f=high/2/z-(M.b+M.d)*mid;M.e=-(M.a+M.c)*mid;}}
  freshCache=new Map();freshPx=0;
  try{render(x,M,w/dpr,big.height/dpr,dpr,{lines:$('lines').checked,fresh:true});}
  finally{for(const t of freshCache.values())letGoCv(t);freshCache=null;freshPx=0;letGoCv(freshCv);letGoCv(strokePlane);}
  const c=document.createElement('canvas');c.width=w;c.height=high;const y=c.getContext('2d',{willReadFrequently:true});
  y.fillStyle='#fff';y.fillRect(0,0,w,high);y.imageSmoothingQuality='high';y.drawImage(big,0,0,w,high);
  const data=y.getImageData(0,0,w,high).data;letGoCv(big);letGoCv(c);
  return hpStripKept={key,w,high,data,small:hpSmall(data,w,high,P)};   // (small: for hpHold)
}
// the strip brought down to 128 wide, grey: what there is to hold on to (step 6) does not depend on the size.
// (The plan's step 7, moving the pattern under the shape, is left out: over 88 pictures it never lowered the stretching by the quarter asked,
// the best was a sixth.)
function hpSmall(data,w,high,P){
  const sw=128,sh=Math.max(1,Math.round(high*sw/P)),g=new Float32Array(sw*sh),span=(i,n,len)=>{const a=Math.min(len-1,Math.floor(i*len/n));return [a,Math.max(a+1,Math.floor((i+1)*len/n))];};
  const cols=Array.from({length:sw},(_,x)=>span(x,sw,w));
  for(let j=0;j<sh;j++){const [y0,y1]=span(j,sh,high);
    for(let x=0;x<sw;x++){const [x0,x1]=cols[x];let v=0;
      for(let y=y0;y<y1;y++)for(let u=x0;u<x1;u++){const i=4*(y*w+u);v+=0.3*data[i]+0.6*data[i+1]+0.1*data[i+2];}
      g[j*sw+x]=v/((y1-y0)*(x1-x0));}}
  const detail=new Uint8Array(sw*sh);
  for(let j=0;j<sh;j++)for(let x=0;x<sw;x++)detail[j*sw+x]=Math.abs(g[j*sw+x]-g[j*sw+(x+sw-1)%sw])>14?1:0;
  return {w:sw,h:sh,detail};
}
// ----- 6. how much of the pattern has something for the eyes to hold: a change sideways within 21/128 of a repeat
function hpHold(st){
  const {w,h,detail}=st.small;let held=0;
  for(let j=0;j<h;j++){const r=j*w;let c=0;
    for(let x=-10;x<=10;x++)c+=detail[r+(x+w)%w];
    for(let x=0;x<w;x++){if(c)held++;c+=detail[r+(x+11)%w]-detail[r+(x-10+w)%w];}}
  return held/(w*h);
}

// ----- 5. the hidden shape, in any units: the box round it and how to fill it. null: nothing to hide yet
// the box the shape may fill. Only about half a repeat at each side has no partner, so a narrow picture (under 7 repeats, an upright
// phone) gives the shape more of its width
const hpRoom=plan=>[Math.max(plan.W*0.1,plan.W-2*(plan.W<7*plan.P?HP_NARROW:HP_WIDE)*plan.P),plan.Hb*plan.tall];
// A word, on one line or broken over two or three where that makes the letters bigger (by a seventh or more): at the spaces, or, in one
// long word, into pieces as equal as can be, none of a single letter
function hpWord(plan){
  const t=hpSet.word.trim();if(!t)return null;
  const font=`900 200px ${FONTS.round[1]}`,m=document.createElement('canvas').getContext('2d');m.font=font;
  const words=t.split(/\s+/),tries=[[words.join(' ')]];
  if(words.length>1){
    for(let i=1;i<words.length;i++){const a=words.slice(0,i).join(' ');tries.push([a,words.slice(i).join(' ')]);
      for(let j=i+1;j<words.length;j++)tries.push([a,words.slice(i,j).join(' '),words.slice(j).join(' ')]);}
  }else for(const n of [2,3])if(t.length>=2*n)tries.push(Array.from({length:n},(_,i)=>t.slice(Math.ceil(i*t.length/n),Math.ceil((i+1)*t.length/n))));
  const [bw,bh]=hpRoom(plan);let best=null;
  for(const lines of tries){
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    const at=lines.map((l,i)=>{const q=m.measureText(l),x=-(q.actualBoundingBoxRight-q.actualBoundingBoxLeft)/2,y=i*HP_LINE;
      x0=Math.min(x0,x-q.actualBoundingBoxLeft-6);x1=Math.max(x1,x+q.actualBoundingBoxRight+6);
      y0=Math.min(y0,y-q.actualBoundingBoxAscent-6);y1=Math.max(y1,y+q.actualBoundingBoxDescent+6);return [l,x,y];});
    const k=Math.min(bw/(x1-x0),bh/(y1-y0));
    if(!best||k>best.k*(lines.length>best.at.length?1.15:1))best={k,at,box:[x0,y0,x1,y1]};
  }
  return {box:best.box,lines:best.at.map(q=>q[0]),fill:x=>{x.font=font;x.textBaseline='alphabetic';x.textAlign='left';x.lineWidth=12;x.lineJoin='round';
    for(const [l,px,py] of best.at){x.fillText(l,px,py);x.strokeText(l,px,py);}}};
}
function hpShape(R,plan){
  const k=hpSet.hide;
  if(k==='heart'){const p=new Path2D('M50 90C20 70 3 52 3 31C3 15 15 5 29 5C39 5 46 11 50 19C54 11 61 5 71 5C85 5 97 15 97 31C97 52 80 70 50 90Z');
    return {box:[3,5,97,90],fill:x=>x.fill(p)};}
  if(k==='star'){const p=new Path2D();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?52:100;p[i?'lineTo':'moveTo'](r*Math.cos(a),r*Math.sin(a));}p.closePath();
    return {box:[-95.2,-100,95.2,80.9],fill:x=>x.fill(p)};}
  if(k==='cat'){   // a sitting cat from the front, its tail up at one side; every part wide (the test picture of 19a, tools/make_magic_eye_test.py)
    const fill=x=>{
      const oval=(cx,cy,rx,ry)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,7);x.fill();},poly=l=>{x.beginPath();l.forEach(p=>x.lineTo(...p));x.fill();};
      oval(0,290,190,150);poly([[-188,270],[-196,60],[-40,165]]);poly([[188,270],[196,60],[40,165]]);
      x.beginPath();x.moveTo(-105,400);x.bezierCurveTo(-160,470,-235,580,-215,690);x.bezierCurveTo(-200,790,-100,785,0,785);
      x.bezierCurveTo(100,785,200,790,215,690);x.bezierCurveTo(235,580,160,470,105,400);x.fill();
      x.lineWidth=78;x.lineCap='round';x.beginPath();x.moveTo(150,735);x.bezierCurveTo(310,790,385,640,330,520);x.bezierCurveTo(295,440,300,390,355,360);x.stroke();};
    return {box:[-215,60,394,785],fill};}
  if(k==='tile'){   // tile A, turned as it lies in the picture
    const loops=shapes()[0].map(l=>l.pts.map(p=>[R.M.a*p[0]+R.M.c*p[1],R.M.b*p[0]+R.M.d*p[1]])),all=loops.flat();
    if(!all.length)return null;const p=pathOf(loops),xs=all.map(q=>q[0]),ys=all.map(q=>q[1]);
    return {box:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],fill:x=>x.fill(p,'evenodd')};}
  if(k==='word')return hpWord(plan);
  if(k==='picture')return hpPicShape();
  if(!hpSet.draw.length)return null;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const l of hpSet.draw)for(let i=0;i<l.length;i+=2){x0=Math.min(x0,l[i]);x1=Math.max(x1,l[i]);y0=Math.min(y0,l[i+1]);y1=Math.max(y1,l[i+1]);}
  const h=HP_PEN/2;return {box:[x0-h,y0-h,x1+h,y1+h],fill:x=>hpInk(x,hpSet.draw)};
}
// the pad's strokes, drawn with its one thick round brush
function hpInk(x,draw){
  x.lineWidth=HP_PEN;x.lineCap='round';x.lineJoin='round';
  for(const l of draw){x.beginPath();x.moveTo(l[0],l[1]);for(let i=0;i<l.length;i+=2)x.lineTo(l[i],l[i+1]);x.stroke();}
}
// the shape on a canvas q times the picture's size: inside hpRoom, at most `tall` of the height
function hpMask(shape,plan,q){
  const w=Math.max(1,Math.round(plan.W*q)),h=Math.max(1,Math.round(plan.Hb*q)),c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d',{willReadFrequently:true});
  if(!shape)return c;
  const [a,b,d,e]=shape.box,[bw,bh]=hpRoom(plan),k=Math.min(bw/(d-a),bh/(e-b));
  x.setTransform(w/plan.W,0,0,h/plan.Hb,0,0);x.translate(plan.W/2-k*(a+d)/2,plan.Hb/2-k*(b+e)/2);x.scale(k,k);
  x.fillStyle='#000';x.strokeStyle='#000';shape.fill(x);
  return c;
}
// Parts thinner than about 0.35 of a repeat get lost: how much of the shape goes when it is shrunk by half that and grown again
function hpThin(shape,plan){
  if(!shape)return false;
  const q=24/plan.P,c=hpMask(shape,plan,q),w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,r=0.175*24,n=w*h;
  letGoCv(c);
  const dist=on=>{const v=new Float32Array(n).fill(1e9),at=(i,x,y,add)=>x>=0&&y>=0&&x<w&&y<h&&v[y*w+x]+add<v[i]&&(v[i]=v[y*w+x]+add);
    for(let i=0;i<n;i++)if(on(i))v[i]=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;at(i,x-1,y,1);at(i,x,y-1,1);at(i,x-1,y-1,1.41);at(i,x+1,y-1,1.41);}
    for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;at(i,x+1,y,1);at(i,x,y+1,1);at(i,x+1,y+1,1.41);at(i,x-1,y+1,1.41);}
    return v;};
  const inside=i=>d[4*i+3]>127,out=dist(i=>!inside(i)),core=dist(i=>out[i]>r);
  let all=0,lost=0;for(let i=0;i<n;i++)if(inside(i)){all++;if(core[i]>r)lost++;}
  return all>0&&lost/all>0.25;
}
// ----- 3. the depth, 0 (background) to 1 (the shape), softened like a Gaussian of HP_SOFT/128 of a repeat (three box blurs), on a
// coarser grid for big pictures: the softened edge has nothing finer in it
function hpDepth(shape,plan){
  const sigma=(hpSet.hide==='word'?HP_SOFT_WORD:HP_SOFT)/128*plan.P,   // (a little softer for words: long ones bent the pattern a lot)
    q=Math.min(1,3/sigma),c=hpMask(shape,plan,q),w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;
  letGoCv(c);
  let a=new Float32Array(w*h),b=new Float32Array(w*h);for(let i=0;i<w*h;i++)a[i]=d[4*i+3]/255;
  const r=Math.max(1,Math.round((Math.sqrt(4*(sigma*q)**2+1)-1)/2)),k=1/(2*r+1);
  const pass=(src,dst,len,lines,step,jump)=>{for(let l=0;l<lines;l++){const o=l*jump,at=i=>src[o+Math.min(len-1,Math.max(0,i))*step];let s=0;
    for(let i=-r;i<=r;i++)s+=at(i);
    for(let i=0;i<len;i++){dst[o+i*step]=s*k;s+=at(i+r+1)-at(i-r);}}};
  for(let n=0;n<3;n++){pass(a,b,w,h,1,w);pass(b,a,h,w,w,1);}
  return {a,w,h};
}
// one picture row of the depth, W long
function hpDepthRow(dp,plan,y,row){
  const {a,w,h}=dp,fy=Math.min(h-1,Math.max(0,(y+0.5)*h/plan.Hb-0.5)),y0=fy|0,y1=Math.min(h-1,y0+1),ty=fy-y0;
  for(let x=0;x<row.length;x++){const fx=Math.min(w-1,Math.max(0,(x+0.5)*w/plan.W-0.5)),x0=fx|0,x1=Math.min(w-1,x0+1),tx=fx-x0,
    u=a[y0*w+x0]*(1-tx)+a[y0*w+x1]*tx,v=a[y1*w+x0]*(1-tx)+a[y1*w+x1]*tx,z=u*(1-ty)+v*ty;row[x]=z<1e-4?0:z;}   // (exactly nothing away from the shape: those rows repeat exactly)
}
// ----- 4. linking, from the middle outwards: cen[x] = where in the strip the middle of pixel x is. Two points the eyes join are the same
// place one repeat on: cen(x) = cen(x - s) + P, where s = P - d * depth at the point midway between them
function hpLink(dr,cen,P,d){
  const W=cen.length,x0=Math.max(0,Math.round(W/2-P/2));
  const depth=u=>{const f=u-0.5;if(f<=0)return dr[0];if(f>=W-1)return dr[W-1];const i=f|0;return dr[i]+(dr[i+1]-dr[i])*(f-i);};
  const at=u=>{const f=u-0.5,i=Math.min(W-2,f|0);return cen[i]+(cen[i+1]-cen[i])*(f-i);};
  // the first stretch, from x0 to the first point joined back to x0 (s0 long), holds the strip once over: what is linked to it then goes on
  // without a step, whatever the depth does in the middle
  let s0=P;for(let n=0;n<8;n++)s0=P-d*depth(x0+s0/2);
  let s=s0;   // (each point starts from its neighbour's distance)
  for(let x=x0;x<W;x++){const c=x+0.5;for(let n=0;n<3;n++)s=P-d*depth(c-s/2);
    const u=c-s;cen[x]=u<x0?(c-x0)*P/s0:(u<x0+0.5?(u-x0)*P/s0:at(u))+P;}
  s=s0;
  for(let x=x0-1;x>=0;x--){const c=x+0.5;for(let n=0;n<3;n++)s=P-d*depth(c+s/2);
    cen[x]=at(c+s)-P;}
}
// ----- the picture's plan: W x H pixels with a repeat of P, a white band on top for the two dots
function hpPlan(W,H,P,tall){
  P=Math.max(16,Math.min(Math.round(P),Math.floor(W/4)));
  const band=Math.min(Math.round(0.44*P),H-1);
  return {W,H,P,band,Hb:H-band,d:HP_LOOK[hpSet.look].d,tall:tall||0.8};
}
// The work, in pieces (a generator), so that a big picture does not freeze the window. Returns {canvas, plain, thin, hold}; null when
// the pattern has no repeat
function*hpWork(plan){
  const R=hpRepeat();if(!R)return null;
  const {W,Hb,P,band}=plan,look=HP_LOOK[hpSet.look],shape=hpShape(R,plan),st=hpStrip(R,P,Hb),hold=hpHold(st);
  yield;
  const dp=hpDepth(shape,plan),sw=st.w;
  yield;
  // the speckle: grains that repeat with the strip, about HP_GRAIN/128 of a repeat and never under 2 pixels
  let dots=null,ng=0,gh=0;
  if(look.speck){ng=Math.max(2,Math.round(P/Math.max(2,HP_GRAIN*P/128)));gh=P/ng;let seed=19;const rows=Math.ceil(Hb/gh)+1;dots=new Float32Array(rows*ng);
    for(let i=0;i<dots.length;i++){seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);const g=((t^t>>>14)>>>0)/4294967296;dots[i]=g<0.1?-1:g>0.9?1:0;}}
  const out=document.createElement('canvas');out.width=W;out.height=plan.H;const x=out.getContext('2d',{willReadFrequently:true});
  x.fillStyle='#fff';x.fillRect(0,0,W,plan.H);
  const dr=new Float32Array(W),cen=new Float64Array(W),row=new Float32Array(sw*3),cum=new Float64Array(sw*3+3),
    d=plan.d/128*P,STEP=Math.max(1,Math.round(400000/W)),x0=Math.max(0,Math.round(W/2-P/2)),one=Math.min(P,W);
  for(let y0=0;y0<Hb;y0+=STEP){
    const n=Math.min(STEP,Hb-y0),img=x.createImageData(W,n),px=img.data;
    for(let j=0;j<n;j++){
      const y=y0+j,line=j*W*4;
      // the strip's row, speckled, and its running totals
      const from=y*sw*4,gr=dots?Math.floor(y/gh)*ng:0;
      for(let u=0,q=0;u<sw;u++,q+=3){const i=from+u*4,g=dots?dots[gr+Math.min(ng-1,Math.floor(u/HP_K/gh))]:0;
        for(let c=0;c<3;c++){let v=st.data[i+c];if(g<0)v*=0.87;else if(g>0)v+=(255-v)*0.18;row[q+c]=v;cum[q+3+c]=cum[q+c]+v;}}
      hpDepthRow(dp,plan,y,dr);let flat=true;for(let i=0;i<W;i++)if(dr[i]){flat=false;break;}
      if(flat){   // no shape in this row: it is the strip, over and over
        for(let i=0,o=line;i<one;i++,o+=4){let u=((i-x0)*HP_K)%sw;if(u<0)u+=sw;const q=u*3;px[o]=(row[q]+row[q+3])/2+0.5;px[o+1]=(row[q+1]+row[q+4])/2+0.5;px[o+2]=(row[q+2]+row[q+5])/2+0.5;px[o+3]=255;}
        for(let have=one*4;have<W*4;have*=2)px.copyWithin(line+have,line,line+Math.min(have,W*4-have));
        continue;
      }
      hpLink(dr,cen,P,d);
      for(let i=0,o=line;i<W;i++,o+=4){
        let wd=i===0?cen[1]-cen[0]:i===W-1?cen[i]-cen[i-1]:(cen[i+1]-cen[i-1])/2;wd=(wd<0.5?0.5:wd>8?8:wd)*HP_K;   // (a squeezed place covers more of the strip, and all of it is averaged)
        let a=(cen[i]*HP_K-wd/2)%sw;if(a<0)a+=sw;if(a>=sw)a=0;const b=a+wd,ia=a|0,over=b>=sw,bb=over?b-sw:b,ib=bb|0,fa=a-ia,fb=bb-ib,qa=ia*3,qb=ib*3,end=sw*3,k=1/wd;
        px[o]=((over?cum[end]:0)+cum[qb]+fb*row[qb]-cum[qa]-fa*row[qa])*k+0.5;
        px[o+1]=((over?cum[end+1]:0)+cum[qb+1]+fb*row[qb+1]-cum[qa+1]-fa*row[qa+1])*k+0.5;
        px[o+2]=((over?cum[end+2]:0)+cum[qb+2]+fb*row[qb+2]-cum[qa+2]-fa*row[qa+2])*k+0.5;
        px[o+3]=255;
      }
    }
    x.putImageData(img,0,band+y0);
    if(y0+n<Hb)yield;
  }
  // the two dots, one repeat apart
  x.fillStyle='#141414';for(const cx of [W/2-P/2,W/2+P/2]){x.beginPath();x.arc(cx,band/2,Math.max(3,Math.min(band*0.4,P*9/128)),0,7);x.fill();}
  return {canvas:out,plan,shape,repeat:R,hold,plain:hold<HP_PLAIN&&!look.speck,thin:['word','draw','picture'].includes(hpSet.hide)&&hpThin(shape,plan)};
}
// all at once (previews), or a piece at a time with the window free in between (saving, the full screen)
function hpMake(plan){const g=hpWork(plan);let r;do r=g.next();while(!r.done);return r.value;}
async function hpMakeSlowly(plan,stale){
  const g=hpWork(plan);let t=performance.now();
  for(;;){
    const r=g.next();if(r.done)return r.value;
    if(performance.now()-t>60){await new Promise(f=>setTimeout(f));t=performance.now();if(stale&&stale())return null;}
  }
}
// Show me: the hidden shape in one see-through colour, the picture's size (the band left clear)
function hpOver(made){
  const c=document.createElement('canvas');c.width=made.plan.W;c.height=made.plan.H;const x=c.getContext('2d');
  if(made.shape){const m=hpMask(made.shape,made.plan,1),y=m.getContext('2d');y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#3c3a5c';y.fillRect(0,0,m.width,m.height);
    x.globalAlpha=0.72;x.drawImage(m,0,made.plan.band);letGoCv(m);}
  return c;
}

// ----- sizes: the size picked in the Share window, in picture pixels
const hpDpr=()=>window.devicePixelRatio||1;
// the widest the repeat can be in this window, in CSS pixels: the slider ends there (a fifth of a phone's width, a quarter of any window)
const hpSepMax=()=>Math.floor(Math.min(150,innerWidth/(phone()?5:4)));
// the repeat on this screen, in its own pixels: what the person wished for (hpSet.sep, kept), as far as there is room
const hpScreenP=()=>Math.round(Math.min(hpSet.sep,hpSepMax())*hpDpr());
function hpSlider(){const e=$('hpSep'),hi=hpSepMax();e.min=Math.min(60,hi);e.max=hi;e.value=Math.min(hpSet.sep,hi);}
function hpSize(){
  const v=xPick.hidden;
  if(v==='screen')return {W:Math.round(innerWidth*hpDpr()),H:Math.round(innerHeight*hpDpr()),P:hpScreenP(),name:HP_FILE.screen,page:false};
  const [W,H]=v.split('x').map(Number),square=W===H;
  return {W,H,P:square?Math.round(W/8):HP_PAGE,name:HP_FILE[v],page:!square};
}
// what to say about parts too thin to show
const hpThinSay=page=>`Thin parts may not show. ${hpSet.hide==='picture'?'Try a bolder picture, or thicken it with Add.':hpSet.hide!=='word'?'Try a thicker drawing.':!page&&phone()&&innerHeight>innerWidth?'Turn the phone sideways or use fewer letters.':'Try a shorter word.'}`;
const hpName=z=>`monotile-hidden-${HP_HIDE[hpSet.hide]}-${z.name}.png`;
const hpNothing=()=>hpSet.hide==='picture'?!hpPicGet()?'Choose a picture first.':hpPic.count?'':HPP_NONE:hpSet.hide==='word'&&!hpSet.word.trim()?'Type a word to hide.':hpSet.hide==='draw'&&!hpSet.draw.length?'Draw a shape in the box first.':'';
// ----- the Share window's side of it: the controls, the preview (the real picture, made small) and saving
function hpControls(){
  $('hpHide').value=hpSet.hide;if(document.activeElement!==$('hpWord'))$('hpWord').value=hpSet.word;
  $('hpWordRow').hidden=hpSet.hide!=='word';$('hpPadBox').hidden=hpSet.hide!=='draw';
  $('hpPicBox').hidden=hpSet.hide!=='picture';if(hpSet.hide==='picture')hpPicShow();
  for(const b of document.querySelectorAll('[data-hplook]'))b.setAttribute('aria-pressed',b.dataset.hplook===hpSet.look);
  for(const b of [$('hpShow'),$('hpShow2')])b.setAttribute('aria-pressed',hpShowMe);
  hpSlider();
  if(hpSet.hide==='draw')hpPadDraw();
}
// the picture for the preview: the same picture with every length scaled down
function hpPreview(){
  hpControls();
  const z=hpSize(),r=Math.min(1,(phone()?720:1080)/Math.max(z.W,z.H)),made=hpMake(hpPlan(Math.round(z.W*r),Math.round(z.H*r),z.P*r,z.name==='screen'?0.76:0.8));
  if(!made)return null;
  if(hpShowMe){const o=hpOver(made);made.canvas.getContext('2d').drawImage(o,0,0);letGoCv(o);}
  const none=hpNothing();hpInfo={plain:made.plain,thin:made.thin,none,hold:made.hold};
  $('hpPlain').hidden=!made.plain;
  const maker=[];
  if(made.thin)maker.push([hpThinSay(z.page),true]);
  if(z.page)maker.push(['Print at full size (100%) so the dots stay 25 mm apart.',false]);
  return {src:xShot(made.canvas),info:none||`${z.W} x ${z.H} pixels. Look through it and a shape floats out.`,maker,off:!!none};
}
function hpSave(){
  const z=hpSize();$('xDone').textContent='Making the picture…';$('xGo').disabled=true;
  setTimeout(async()=>{
    const made=await hpMakeSlowly(hpPlan(z.W,z.H,z.P,z.name==='screen'?0.76:0.8));$('xGo').disabled=false;
    if(!made){$('xDone').textContent='This pattern has no repeat to hide a shape in.';return;}
    const c=made.canvas;c.toBlob(async b=>{letGoCv(c);if(!b){$('xDone').textContent='This picture is too big for this browser: try a smaller size.';return;}
      save(hpName(z),z.page?await pngSized(b,HP_DPI/0.0254):b);});
  },30);
}
// a change to any setting: kept with the design, and the pictures made again
function hpChanged(){xKeep();hpControls();if($('hpWin').open)hpViewAsk();xPreview();}

// ----- the full screen view: the picture at the screen's own pixels (never resized by the browser), and one low bar that fades away
let hpShown=null,hpJob=0,hpAsked=false,hpQuiet=0,hpWasFull=false,hpCost=0;
function hpViewAsk(coarse){
  if(hpAsked){hpAsked.coarse=coarse;return;}
  hpAsked={coarse};requestAnimationFrame(()=>{const q=hpAsked;hpAsked=false;hpViewMake(q.coarse);});
}
// coarse (while the slider is dragged, when a full picture takes long): half the pixels each way
async function hpViewMake(coarse){
  if(!$('hpWin').open)return;
  const job=++hpJob,half=coarse&&hpCost>110?0.5:1,W=Math.round($('hpWin').clientWidth*hpDpr()),H=Math.round($('hpWin').clientHeight*hpDpr());
  if(W<50||H<50)return;
  const wait=picsPending();if(wait){$('hpSay').textContent='Getting the photos ready…';await wait;}
  if(job!==hpJob)return;
  if(!hpShown)$('hpSay').textContent='Making the picture…';
  await new Promise(f=>setTimeout(f));
  const t=performance.now(),made=await hpMakeSlowly(hpPlan(Math.round(W*half),Math.round(H*half),hpScreenP()*half,0.76),()=>job!==hpJob);
  if(!made||job!==hpJob)return;
  if(half===1)hpCost=performance.now()-t;
  hpShown=made;$('hpSay').textContent=made.thin?hpThinSay(false):hpNothing();
  const c=$('hpCv');c.width=made.plan.W;c.height=made.plan.H;c.getContext('2d').drawImage(made.canvas,0,0);letGoCv(made.canvas);
  c.style.width=W/hpDpr()+'px';c.style.height=H/hpDpr()+'px';
  $('hpWin').style.setProperty('--hpband',Math.ceil(made.plan.band/(half*hpDpr()))+'px');   // the How to look card stays under the dots
  hpViewOver();
}
function hpViewOver(){
  const o=$('hpOver');o.hidden=!hpShowMe||!hpShown;if(o.hidden)return;
  const c=hpOver(hpShown);o.width=c.width;o.height=c.height;o.getContext('2d').drawImage(c,0,0);letGoCv(c);
  o.style.width=$('hpCv').style.width;o.style.height=$('hpCv').style.height;
}
// the bar is there while something moves, then fades (it stays while the keyboard is on it or the help is up)
function hpWake(){
  $('hpWin').classList.remove('away');clearTimeout(hpQuiet);
  hpQuiet=setTimeout(()=>{if(!$('hpHelp').hidden||$('hpBar').matches(':hover')&&!phone()||$('hpBar').querySelector(':focus-visible'))return hpWake();$('hpWin').classList.add('away');},3500);
}
function hpHelp(on){$('hpHelp').hidden=!on;if(on)$('hpGot').focus();hpWake();}
function hpOpen(){
  if(hpNothing()){$('xDone').textContent=hpNothing();return;}
  xKeep();hpShown=null;const c=$('hpCv');c.width=c.height=1;c.style.width=c.style.height='0';$('hpOver').hidden=true;
  $('hpWin').showModal();hpControls();hpWasFull=false;
  // real full screen where the browser has it (the whole page, so that the window shows in it); else the window covers the page
  const root=document.documentElement;
  if(root.requestFullscreen&&!document.fullscreenElement)root.requestFullscreen().then(()=>{hpWasFull=true;if(!$('hpWin').open)document.exitFullscreen().catch(()=>{});}).catch(()=>{});
  let seen=false;try{seen=!!localStorage.getItem('monotile-hidden-seen');}catch(e){}
  hpHelp(!seen);if(seen)$('hpShut').focus();
  hpViewAsk();
}
$('hpWin').addEventListener('close',()=>{
  hpJob++;clearTimeout(hpQuiet);hpShown=null;for(const id of ['hpCv','hpOver']){$(id).width=$(id).height=1;}
  if(hpWasFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});hpWasFull=false;
  if($('xwin').open){xPreview();$('hpFull').focus();}
});
// In real full screen the browser takes Esc itself and only leaves full screen (the page gets no key): with the card up, that puts the
// card away and the window stays, covering the page; else it closes the window too
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&hpWasFull&&$('hpWin').open){hpWasFull=false;if($('hpHelp').hidden)$('hpWin').close();else hpGotIt();}});
addEventListener('resize',()=>{if($('hpWin').open){hpSlider();hpViewAsk();}});
for(const type of ['pointermove','pointerdown','keydown','focusin'])$('hpWin').addEventListener(type,hpWake);
$('hpShut').onclick=()=>$('hpWin').close();
$('hpHow').onclick=()=>hpHelp($('hpHelp').hidden);
function hpGotIt(){try{localStorage.setItem('monotile-hidden-seen','1');}catch(e){}hpHelp(false);$('hpShut').focus();}
$('hpGot').onclick=hpGotIt;
// Esc puts the How to look card away first; a second Esc closes the window
$('hpWin').addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('hpHelp').hidden){e.preventDefault();e.stopPropagation();hpGotIt();}});
$('hpSep').oninput=()=>{hpSet.sep=+$('hpSep').value;hpViewAsk(true);};
$('hpSep').onchange=()=>{hpSet.sep=+$('hpSep').value;hpChanged();};
$('hpFull').onclick=hpOpen;
for(const b of [$('hpShow'),$('hpShow2')])b.onclick=()=>{hpShowMe=!hpShowMe;hpControls();if($('hpWin').open)hpViewOver();xPreview();};
for(const g of [$('hpLook'),$('hpLook2')])g.onclick=e=>{const b=e.target.closest('[data-hplook]');if(!b)return;hpSet.look=b.dataset.hplook;hpChanged();};
$('hpSpeck').onclick=()=>{hpSet.look='speck';hpChanged();$('hpLook').querySelector('[data-hplook=speck]').focus();};
$('hpHide').onchange=()=>{hpSet.hide=$('hpHide').value;hpPicErr='';hpChanged();};
$('hpWord').oninput=()=>{hpSet.word=$('hpWord').value.slice(0,12);hpChanged();};

// ----- the drawing pad: one thick round brush, mouse, finger or pen
let hpLine=null;
function hpPadDraw(){
  const c=$('hpPad'),x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.save();x.scale(c.width/HP_PAD[0],c.height/HP_PAD[1]);
  x.strokeStyle='#3c3a5c';hpInk(x,hpSet.draw);x.restore();
  $('hpUndo').disabled=$('hpClear').disabled=!hpSet.draw.length;
}
function hpPadAt(e){
  const r=$('hpPad').getBoundingClientRect(),at=(v,hi)=>Math.round(Math.min(hi,Math.max(0,v)));
  return [at((e.clientX-r.left)/r.width*HP_PAD[0],HP_PAD[0]),at((e.clientY-r.top)/r.height*HP_PAD[1],HP_PAD[1])];
}
const hpPadRoom=()=>hpSet.draw.reduce((n,l)=>n+l.length,0)<3998;
$('hpPad').onpointerdown=e=>{
  if(e.button||hpLine||hpSet.draw.length>=60||!hpPadRoom())return;
  e.preventDefault();$('hpPad').setPointerCapture(e.pointerId);hpLine=hpPadAt(e);hpLine.id=e.pointerId;hpSet.draw.push(hpLine);hpPadDraw();
};
$('hpPad').onpointermove=e=>{
  if(!hpLine||e.pointerId!==hpLine.id||!hpPadRoom())return;
  const [x,y]=hpPadAt(e),n=hpLine.length;if(Math.hypot(x-hpLine[n-2],y-hpLine[n-1])<3)return;
  hpLine.push(x,y);hpPadDraw();
};
$('hpPad').onpointerup=$('hpPad').onpointercancel=e=>{if(!hpLine||e.pointerId!==hpLine.id)return;delete hpLine.id;hpLine=null;hpChanged();};
$('hpUndo').onclick=()=>{hpSet.draw.pop();hpChanged();};
$('hpClear').onclick=()=>{hpSet.draw=[];hpChanged();};
