// ---------- phase 19c: "Your picture" in the hidden 3D picture, reviews/19c-your-picture-plan.md ----------
// A picture from the person is read here, never sent anywhere, and made into one solid shape at HPP_SIDE points on its longer side:
// a see-through file by what is not see-through; any other by how far each point's colour is from the colours round the rim. The limit
// between the two is Otsu's: the point that best parts the histogram of those differences in two. Credit: Nobuyuki Otsu, "A Threshold
// Selection Method from Gray-Level Histograms", IEEE Transactions on Systems, Man, and Cybernetics 9(1), 1979, 62-66,
// https://doi.org/10.1109/TSMC.1979.4310076 (our own code). The shape, never the picture, is remembered on this computer.
const HPP_SIDE=256,HPP_KEY='monotile-hidden-picture',HPP_MAX=20000,HPP_NONE='The app could not find a clear shape. Move How much, or paint it in with Add.';
const HPP_LEAST=7;   // a smaller colour difference than this is not a shape (of CIELAB's steps, lightness counted 0.7)
let hpPic,hpPicJob=0,hpPicRub=false,hpPicLine=null,hpPicAt=null,hpPicErr='',hpPicWait=0;

// ----- finding the shape (no page needed: w x h points of RGBA in, numbers out)
// a score for every point, and the usual limit: {alpha, score, best}
function hpFind(data,w,h){
  const n=w*h;let clear=0;for(let i=0;i<n;i++)if(data[4*i+3]<64)clear++;
  if(clear>0.02*n){const score=new Float32Array(n);for(let i=0;i<n;i++)score[i]=data[4*i+3]/255;return {alpha:true,score,best:0.5};}
  // CIELAB, on white where it is a little see-through, then softened a little (grain and JPEG marks)
  const lin=new Float32Array(256);for(let v=0;v<256;v++){const c=v/255;lin[v]=c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4;}
  const f=t=>t>0.008856?Math.cbrt(t):7.787*t+16/116,L=new Float32Array(n),A=new Float32Array(n),B=new Float32Array(n);
  for(let i=0;i<n;i++){const a=data[4*i+3]/255,c=k=>lin[Math.round(data[4*i+k]*a+255*(1-a))],r=c(0),g=c(1),b=c(2),
    x=f((0.4124*r+0.3576*g+0.1805*b)/0.95047),y=f(0.2126*r+0.7152*g+0.0722*b),z=f((0.0193*r+0.1192*g+0.9505*b)/1.08883);
    L[i]=0.7*(116*y-16);A[i]=500*(x-y);B[i]=200*(y-z);}
  const soft=v=>{const t=new Float32Array(n),o=new Float32Array(n);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;t[i]=(v[x?i-1:i]+2*v[i]+v[x<w-1?i+1:i])/4;}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;o[i]=(t[y?i-w:i]+2*t[i]+t[y<h-1?i+w:i])/4;}
    return o;};
  const l=soft(soft(L)),a=soft(soft(A)),b=soft(soft(B)),bg=hpRimColours(l,a,b,w,h),score=new Float32Array(n);
  for(let i=0;i<n;i++){let m=1e9;for(const c of bg){const d=(l[i]-c[0])**2+(a[i]-c[1])**2+(b[i]-c[2])**2;if(d<m)m=d;}score[i]=Math.sqrt(m);}
  return {alpha:false,score,best:Math.max(HPP_LEAST,hpOtsu(score))};
}
// up to four colours of a band along the edge. A colour on little of the rim, or nearly all of it along one side and unlike the others,
// is a thing that reaches the edge, not the background
function hpRimColours(l,a,b,w,h){
  const band=Math.max(1,Math.round(0.03*Math.min(w,h))),rim=[];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const d=[y,h-1-y,x,w-1-x],m=Math.min(...d);if(m<band){const i=y*w+x;rim.push([l[i],a[i],b[i],d.indexOf(m)]);}}
  const far=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2,mean=[0,1,2].map(k=>rim.reduce((s,p)=>s+p[k],0)/rim.length);
  const near=(p,list)=>{let m=1e18,at=0;for(let j=0;j<list.length;j++){const d=far(p,list[j]);if(d<m){m=d;at=j;}}return [m,at];};
  let cs=[rim.reduce((q,p)=>far(p,mean)<far(q,mean)?p:q).slice(0,3)];
  while(cs.length<4){let best=null,bd=9;for(const p of rim){const d=near(p,cs)[0];if(d>bd){bd=d;best=p;}}if(!best)break;cs.push(best.slice(0,3));}
  let sum;
  for(let it=0;it<8;it++){
    sum=cs.map(()=>[0,0,0,0,0,0,0,0]);
    for(const p of rim){const s=sum[near(p,cs)[1]];s[0]+=p[0];s[1]+=p[1];s[2]+=p[2];s[3]++;s[4+p[3]]++;}
    cs=cs.map((c,j)=>sum[j][3]?[sum[j][0]/sum[j][3],sum[j][1]/sum[j][3],sum[j][2]/sum[j][3]]:c);
  }
  const top=sum.reduce((m,s,j)=>s[3]>sum[m][3]?j:m,0);
  return cs.filter((c,j)=>{
    const s=sum[j],share=s[3]/rim.length;if(j===top)return true;if(share<0.1)return false;
    return !(share<0.3&&Math.max(s[4],s[5],s[6],s[7])>0.75*s[3]&&cs.every((o,i)=>i===j||sum[i][3]<0.1*rim.length||far(c,o)>625));
  });
}
// Otsu 1979 (credit at the top): the limit with the greatest spread between the two sides of the histogram
function hpOtsu(v){
  const N=400,hist=new Float64Array(N);for(let i=0;i<v.length;i++)hist[Math.min(N-1,v[i]*2|0)]++;
  let all=0;for(let k=0;k<N;k++)all+=k*hist[k];
  let n0=0,s0=0,best=-1,lo=0,hi=0;
  for(let k=0;k<N;k++){n0+=hist[k];s0+=k*hist[k];const n1=v.length-n0;if(!n0||!n1)continue;
    const q=n0*n1*(s0/n0-(all-s0)/n1)**2;if(q>best*(1+1e-9)){best=q;lo=hi=k;}else if(q>=best*(1-1e-9))hi=k;}   // (an empty stretch between the two: its middle)
  return ((lo+hi)/2+1)/2;
}
// the points joined to a start by their sides (or corners too), of those `on` says yes to
function hpFill(w,h,starts,on,seen,corners){
  const out=[];for(const i of starts)if(!seen[i]&&on(i)){seen[i]=1;out.push(i);}
  for(let k=0;k<out.length;k++){const i=out[k],x=i%w,y=(i-x)/w;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!corners&&dx&&dy)continue;const u=x+dx,v=y+dy,j=v*w+u;if(u>=0&&v>=0&&u<w&&v<h&&!seen[j]&&on(j)){seen[j]=1;out.push(j);}}}
  return out;
}
// each point the most (or least) of the square of 2r+1 round it
function hpGrow(m,w,h,r,most){
  const pass=(src,len,lines,step,jump)=>{const out=new Uint8Array(src.length),want=most?1:0;
    for(let l=0;l<lines;l++){const o=l*jump;for(let i=0;i<len;i++){let v=1-want;for(let k=Math.max(0,i-r);k<=Math.min(len-1,i+r);k++)if(src[o+k*step]===want){v=want;break;}out[o+i*step]=v;}}
    return out;};
  return pass(pass(m,w,h,1,w),h,w,w,1);
}
// the shape at "How much" a (0 to 100, 50 the usual limit), tidied: little notches closed, the edge smoothed, specks dropped
function hpCut(src,w,h,a){
  const n=w*h,s=src.score;let m=new Uint8Array(n);
  if(src.alpha){const t=0.5+(50-a)/50*0.48;for(let i=0;i<n;i++)m[i]=s[i]>=t?1:0;}
  else{   // the background is what looks like the rim AND is joined to it: a white eye in a dark cat stays in the shape
    const t=src.best*2**((50-a)/25),rim=[];for(let x=0;x<w;x++)rim.push(x,(h-1)*w+x);for(let y=0;y<h;y++)rim.push(y*w,y*w+w-1);
    m.fill(1);for(const i of hpFill(w,h,rim,i=>s[i]<=t,new Uint8Array(n)))m[i]=0;
  }
  m=hpGrow(hpGrow(m,w,h,2,true),w,h,2,false);
  const o=new Uint8Array(n);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let c=0;for(let dy=-1;dy<=1;dy++){const v=Math.min(h-1,Math.max(0,y+dy))*w;for(let dx=-1;dx<=1;dx++)c+=m[v+Math.min(w-1,Math.max(0,x+dx))];}o[y*w+x]=c>4?1:0;}
  const seen=new Uint8Array(n);
  for(let i=0;i<n;i++)if(o[i]&&!seen[i]){const part=hpFill(w,h,[i],j=>o[j],seen,true);if(part.length<0.005*n)for(const j of part)o[j]=0;}
  return o;
}

// ----- the shape in hand: {w,h, src (null after a reload), stored, amount, swap, strokes, base, mask, count, box, ink}
// a round brush from (x0,y0) to (x1,y1)
function hpStamp(p,l,x0,y0,x1,y1){
  const r=l.r,v=l.add?1:0,dx=x1-x0,dy=y1-y0,d2=dx*dx+dy*dy;
  for(let y=Math.max(0,Math.floor(Math.min(y0,y1)-r));y<=Math.min(p.h-1,Math.ceil(Math.max(y0,y1)+r));y++)
    for(let x=Math.max(0,Math.floor(Math.min(x0,x1)-r));x<=Math.min(p.w-1,Math.ceil(Math.max(x0,x1)+r));x++){
      const px=x+0.5-x0,py=y+0.5-y0,t=d2?Math.min(1,Math.max(0,(px*dx+py*dy)/d2)):0;
      if((px-t*dx)**2+(py-t*dy)**2<=r*r)p.mask[y*p.w+x]=v;
    }
}
function hpMeasure(p){
  let x0=p.w,y0=p.h,x1=-1,y1=-1,c=0;
  for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)if(p.mask[y*p.w+x]){c++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  p.count=c;p.box=c?[x0,y0,x1+1,y1+1]:null;p.ink=null;
}
// the guess (or the remembered shape), swapped or not, with the brush strokes over it
function hpBuild(p,guess){
  if(guess||!p.base){const b=p.src?hpCut(p.src,p.w,p.h,p.amount):p.stored;p.base=p.swap?b.map(v=>1-v):b;}
  p.mask=p.base.slice();
  for(const l of p.strokes){const q=l.pts;for(let i=0;i<q.length;i+=2)hpStamp(p,l,q[Math.max(0,i-2)],q[Math.max(0,i-1)],q[i],q[i+1]);}
  hpMeasure(p);
}
const hpNewPic=(w,h,src,stored,faint)=>({w,h,src,stored,faint,amount:50,swap:false,strokes:[],base:null,mask:null,count:0,box:null,ink:null});

// ----- remembered: the shape only, as run lengths ("w.h.off.on.off..." in base 36)
function hpPack(m,w,h){
  const runs=[];let v=0,c=0;for(let i=0;i<m.length;i++){if(m[i]!==v){runs.push(c.toString(36));v=m[i];c=0;}c++;}
  runs.push(c.toString(36));return `${w}.${h}.${runs.join('.')}`;
}
// read strictly: anything odd is null
function hpUnpack(s){
  if(typeof s!=='string'||s.length>HPP_MAX||!/^[1-9]\d{0,2}\.[1-9]\d{0,2}(\.[0-9a-z]{1,4})+$/.test(s))return null;
  const q=s.split('.'),w=+q[0],h=+q[1];if(w>HPP_SIDE||h>HPP_SIDE)return null;
  const m=new Uint8Array(w*h);let at=0;
  for(let i=2;i<q.length;i++){const n=parseInt(q[i],36);if(at+n>w*h)return null;if(i%2)m.fill(1,at,at+n);at+=n;}
  return at===w*h?{w,h,m}:null;
}
function hpStore(){
  const p=hpPic;if(!p)return;
  try{
    if(!p.count){localStorage.removeItem(HPP_KEY);return;}
    let {w,h,mask:m}=p,s=hpPack(m,w,h);
    while(s.length>HPP_MAX&&w>1&&h>1){const W=w>>1,H=h>>1,o=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)o[y*W+x]=m[2*y*w+2*x];w=W;h=H;m=o;s=hpPack(m,w,h);}   // (a very speckled one is kept coarser)
    localStorage.setItem(HPP_KEY,s);
  }catch(e){try{localStorage.removeItem(HPP_KEY);}catch(f){}}   // storage full: it is just not remembered
}
function hpPicGet(){
  if(hpPic===undefined){
    hpPic=null;let got=null;try{got=hpUnpack(localStorage.getItem(HPP_KEY));}catch(e){}
    if(got){hpPic=hpNewPic(got.w,got.h,null,got.m,null);hpBuild(hpPic);if(!hpPic.count)hpPic=null;}
  }
  return hpPic;
}

// ----- the shape for the picture (hpShape): the shape's points as one canvas, cut to its own box
function hpPicShape(){
  const p=hpPicGet();if(!p||!p.box)return null;
  if(!p.ink){const c=document.createElement('canvas');c.width=p.w;c.height=p.h;const x=c.getContext('2d'),img=x.createImageData(p.w,p.h);
    for(let i=0;i<p.mask.length;i++)if(p.mask[i])img.data[4*i+3]=255;x.putImageData(img,0,0);p.ink=c;}
  return {box:p.box,fill:x=>x.drawImage(p.ink,0,0)};
}

// ----- the box in the Share window
const hpPicHere=()=>$('xwin').open&&!$('hpWin').open&&xKind==='hidden'&&hpSet.hide==='picture';
function hpPicShow(){
  const p=hpPicGet();
  $('hpPicMore').hidden=!p;$('hpPicCv').hidden=!p;
  $('hpPicSay').textContent=hpPicErr||(p&&(!p.count||p.count>0.95*p.w*p.h)?HPP_NONE:'');
  if(!p)return;
  const c=$('hpPicCv'),k=2*HPP_SIDE/Math.max(p.w,p.h),W=Math.round(p.w*k),H=Math.round(p.h*k);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H;}
  const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);
  if(p.faint){x.globalAlpha=0.3;x.drawImage(p.faint,0,0,W,H);x.globalAlpha=1;}
  if(hpPicShape()){const t=hpPic.tint||(hpPic.tint=document.createElement('canvas'));t.width=p.w;t.height=p.h;const y=t.getContext('2d');
    y.drawImage(p.ink,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#3c3a5c';y.fillRect(0,0,p.w,p.h);y.globalCompositeOperation='source-over';
    x.globalAlpha=0.88;x.drawImage(t,0,0,W,H);x.globalAlpha=1;}
  if(hpPicAt){x.beginPath();x.arc(hpPicAt[0]*k,hpPicAt[1]*k,+$('hpPicSize').value*k,0,7);x.lineWidth=4;x.strokeStyle='#fff';x.stroke();x.lineWidth=2;x.strokeStyle='#e0572c';x.stroke();}
  $('hpMuch').value=p.amount;$('hpMuch').disabled=!p.src;
  $('hpMuch').title=$('hpMuchRow').title=p.src?'Take in more or less of the picture':'How much needs the picture itself, which is not kept: choose it again. Add and Rub out still work';
  $('hpSwap').setAttribute('aria-pressed',p.swap);
  $('hpPicAdd').setAttribute('aria-pressed',!hpPicRub);$('hpPicRub').setAttribute('aria-pressed',hpPicRub);
  $('hpPicUndo').disabled=!p.strokes.length;$('hpPicReset').disabled=!p.strokes.length&&!p.swap&&p.amount===50;
}
// after a change of the shape: remembered, and the pictures made again
function hpPicChanged(){hpPicErr='';hpStore();hpChanged();}

// ----- bringing a picture in (opened as a photo is, 08k photoPrepare, but only looked at: nothing of it is kept)
async function hpPicFile(file){
  if(!file)return;
  const job=++hpPicJob;hpPicErr='Reading the picture…';hpPicShow();
  try{
    if(file.size>PHOTO_FILE_MAX)throw new Error('big');
    const bmp=await createImageBitmap(file,{imageOrientation:'from-image'});
    if(!bmp.width||!bmp.height||bmp.width*bmp.height>2.5e8){bmp.close();throw new Error('read');}
    const k=HPP_SIDE/Math.max(bmp.width,bmp.height),w=Math.max(1,Math.round(bmp.width*k)),h=Math.max(1,Math.round(bmp.height*k));
    const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(bmp,0,0,w,h);bmp.close();
    if(job!==hpPicJob)return;
    hpPic=hpNewPic(w,h,hpFind(x.getImageData(0,0,w,h).data,w,h),null,c);hpBuild(hpPic);
    hpPicChanged();
  }catch(e){if(job===hpPicJob){hpPicErr=PHOTO_FAIL;hpPicShow();}}
}
$('hpPick').onclick=()=>$('hpFile').click();
$('hpFile').onchange=()=>{const f=$('hpFile').files[0];$('hpFile').value='';hpPicFile(f);};
// pasting a picture, only while the window shows this choice
addEventListener('paste',e=>{
  if(!hpPicHere()||!e.clipboardData)return;
  const f=[...e.clipboardData.files].find(f=>/^image\//.test(f.type));if(f){e.preventDefault();hpPicFile(f);}
});

// How much: the box follows at once; the big picture when the slider rests
$('hpMuch').oninput=e=>{
  e.stopPropagation();const p=hpPic;if(!p||!p.src)return;
  p.amount=+$('hpMuch').value;hpPicErr='';hpBuild(p,true);hpPicShow();
  clearTimeout(hpPicWait);hpPicWait=setTimeout(xPreview,150);
};
$('hpMuch').onchange=e=>{e.stopPropagation();clearTimeout(hpPicWait);hpPicChanged();};
$('hpSwap').onclick=()=>{const p=hpPic;if(!p)return;p.swap=!p.swap;for(const l of p.strokes)l.add=!l.add;hpBuild(p,true);hpPicChanged();};
$('hpPicAdd').onclick=$('hpPicRub').onclick=e=>{hpPicRub=e.currentTarget.id==='hpPicRub';hpPicShow();};
$('hpPicSize').oninput=$('hpPicSize').onchange=e=>e.stopPropagation();
$('hpPicUndo').onclick=()=>{const p=hpPic;if(!p||!p.strokes.length)return;p.strokes.pop();hpBuild(p);hpPicChanged();};
$('hpPicReset').onclick=()=>{const p=hpPic;if(!p)return;p.strokes=[];p.amount=50;p.swap=false;hpBuild(p,true);hpPicChanged();};

// the brush on the shape itself: mouse, finger or pen
function hpPicXY(e){
  const c=$('hpPicCv'),r=c.getBoundingClientRect();
  return [(e.clientX-r.left-c.clientLeft)/c.clientWidth*hpPic.w,(e.clientY-r.top-c.clientTop)/c.clientHeight*hpPic.h];
}
$('hpPicCv').onpointerdown=e=>{
  if(e.button||hpPicLine||!hpPic)return;
  e.preventDefault();try{$('hpPicCv').setPointerCapture(e.pointerId);}catch(f){}
  const [x,y]=hpPicXY(e),l={add:!hpPicRub,r:+$('hpPicSize').value,pts:[x,y]};
  hpPicLine={l,id:e.pointerId};hpPic.strokes.push(l);hpStamp(hpPic,l,x,y,x,y);hpMeasure(hpPic);hpPicErr='';hpPicAt=[x,y];hpPicShow();
};
$('hpPicCv').onpointermove=e=>{
  if(!hpPic)return;
  const at=hpPicXY(e),g=hpPicLine;
  if(g){if(e.pointerId!==g.id)return;const q=g.l.pts,n=q.length;if(Math.hypot(at[0]-q[n-2],at[1]-q[n-1])<1)return;
    q.push(...at);hpStamp(hpPic,g.l,q[n-2],q[n-1],at[0],at[1]);hpMeasure(hpPic);}
  hpPicAt=at;hpPicShow();
};
$('hpPicCv').onpointerup=$('hpPicCv').onpointercancel=e=>{
  if(!hpPicLine||e.pointerId!==hpPicLine.id)return;hpPicLine=null;if(e.pointerType!=='mouse')hpPicAt=null;hpPicChanged();
};
$('hpPicCv').onpointerleave=()=>{if(!hpPicLine&&hpPicAt){hpPicAt=null;hpPicShow();}};
