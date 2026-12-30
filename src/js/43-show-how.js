// ---------- the pattern shows how it is made (phase 20c, reviews/20c-show-how-plan.md) ----------
// "?" plays a short show on the wall itself: all but the person's own tile goes pale, and copies of that tile travel (slide, flip,
// flip then slide, slide then turn, turn) to the other places, which come back in full colour. It is drawn over the finished
// picture by draw() (07) only: never part of the design, Undo, autosave or exports. Every move ends exactly on its lattice map g.
var showSt=null;   // null: nothing; .playing while the show runs, .done once the pill only offers Again, Why? and the cross
const SHOW_INK='#15161c',SHOW_AND_ON='...and so on, for ever.';
// ----- what a copy's map is, and how a move of the screen is made of legs -----
const showKind=g=>exFlips(g)?(same(comp(g,g),I)?'flip':'glide'):g[0]===1&&!g[1]&&!g[2]&&g[3]===1?'slide':'turn';
// the lattice map g as a map of the screen
function showScreenMap(M,g){
  const det=M.a*M.d-M.b*M.c,back=[M.d/det,-M.b/det,-M.c/det,M.a/det,(M.c*M.f-M.d*M.e)/det,(M.b*M.e-M.a*M.f)/det];
  return comp([M.a,M.b,M.c,M.d,M.e,M.f],comp(g,back));
}
// The legs that carry the tile (outline points `own`, middle m, width `size`, on the screen) to its copy g.
// Each leg is {type, map(f,x,y)} with f from 0 to 1, applied on top of where the legs before it ended. A third leg is never needed.
function showLegs(M,g,own,m,size){
  const A=showScreenMap(M,g),kind=showKind(g),legs=[];
  const slide=(dx,dy)=>({type:'slide',map:(f,x,y)=>[x+f*dx,y+f*dy],d:[dx,dy]});
  const turn=(c,th)=>({type:'turn',c,th,map:(f,x,y)=>{const C=Math.cos(th*f),Sn=Math.sin(th*f);return [c[0]+(x-c[0])*C-(y-c[1])*Sn,c[1]+(x-c[0])*Sn+(y-c[1])*C];}});
  if(kind==='slide')legs.push(slide(A[4],A[5]));
  else if(kind==='turn'){
    const th=Math.atan2(A[1],A[0]),C=Math.cos(th),Sn=Math.sin(th),D=(1-C)*(1-C)+Sn*Sn;
    const c=[((1-C)*A[4]-Sn*A[5])/D,(Sn*A[4]+(1-C)*A[5])/D];
    if(showDist(c,own)<=.6*size)legs.push(turn(c,th));
    else{const q=ap(A,...m);legs.push(slide(q[0]-m[0],q[1]-m[1]),turn(q,th));}
  }else{   // a flip: over the line it has (for a flip-slide the glide axis), then along it
    const th=Math.atan2(A[1],A[0])/2,e=[Math.cos(th),Math.sin(th)],n=[-e[1],e[0]],sl=A[4]*e[0]+A[5]*e[1],off=(A[4]*n[0]+A[5]*n[1])/2;
    let R=1,am=m[0]*e[0]+m[1]*e[1];for(const [x,y] of own.all)R=Math.max(R,Math.abs(x*n[0]+y*n[1]-off));
    legs.push({type:'flip',e,n,off,am,R,axis:[[off*n[0],off*n[1]],e],map:(f,x,y)=>{
      const r=x*n[0]+y*n[1]-off,an=Math.PI*f,k=Math.cos(an),z=1/(1-r*Math.sin(an)*.22/R),al=am+(x*e[0]+y*e[1]-am)*z,pe=off+r*k*z;
      return [al*e[0]+pe*n[0],al*e[1]+pe*n[1]];}});
    if(kind==='glide')legs.push(slide(e[0]*sl,e[1]*sl));
  }
  return {A,legs,kind};
}
// where the screen point (x,y) of the tile is, with leg i at f (the legs before it done). The last leg ends exactly on A.
function showAt(mv,i,f,x,y){
  let p=[x,y];const L=mv.legs;
  for(let j=0;j<i;j++)p=L[j].map(1,p[0],p[1]);
  p=L[i].map(f,p[0],p[1]);
  if(i===L.length-1){let q=[x,y];for(const l of L)q=l.map(1,q[0],q[1]);const t=ap(mv.A,x,y);p=[p[0]+f*(t[0]-q[0]),p[1]+f*(t[1]-q[1])];}   // (a stretched view: a turn is not quite a circle)
  return p;
}
const showWordsOf=mv=>mv.legs.map(l=>l.type);
function showDist(p,own){
  if(showInside(p,own))return 0;
  let best=Infinity;
  for(const l of own)for(let i=0,j=l.length-1;i<l.length;j=i++){
    const ax=l[j][0],ay=l[j][1],dx=l[i][0]-ax,dy=l[i][1]-ay;let u=((p[0]-ax)*dx+(p[1]-ay)*dy)/(dx*dx+dy*dy||1);u=u<0?0:u>1?1:u;
    best=Math.min(best,Math.hypot(p[0]-ax-u*dx,p[1]-ay-u*dy));
  }
  return best;
}
function showInside([x,y],loops){let c=false;for(const l of loops)for(let i=0,j=l.length-1;i<l.length;j=i++)if((l[i][1]>y)!==(l[j][1]>y)&&x<(l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0])c=!c;return c;}
// ----- the own tile on the screen, the copies, and the free space -----
// all the shapes at home: their loops on the screen, their middle, box and width
function showOwn(M){
  const loops=shapes().flatMap(ls=>ls.map(l=>l.pts.map(p=>P(M,...p)))),all=loops.flat();
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity,sx=0,sy=0;
  for(const [x,y] of all){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;sx+=x;sy+=y;}
  loops.all=all;
  return {loops,m:[sx/all.length,sy/all.length],box:{l,r,t,b},size:Math.sqrt((r-l)*(b-t))||1};
}
// the maps of the copies on screen, each once, with where the copy's middle and box are
function showCopies(M,o,pad=20){
  const out=[],seen=new Set();
  for(const {g} of exCopies(M,cv.clientWidth,cv.clientHeight,pad)){
    const k=g.join();if(seen.has(k))continue;seen.add(k);
    if(same(g,I))continue;
    const A=showScreenMap(M,g),m=ap(A,...o.m),a=ap(A,o.box.l,o.box.t),b=ap(A,o.box.r,o.box.t),c=ap(A,o.box.l,o.box.b),d=ap(A,o.box.r,o.box.b);
    out.push({g,m,d:Math.hypot(m[0]-o.m[0],m[1]-o.m[1]),box:{l:Math.min(a[0],b[0],c[0],d[0]),r:Math.max(a[0],b[0],c[0],d[0]),t:Math.min(a[1],b[1],c[1],d[1]),b:Math.max(a[1],b[1],c[1],d[1])}});
  }
  return out;
}
// the space of the drawing that the bars and the pill leave free, in the canvas's own pixels
function showFree(){
  const c=cv.getBoundingClientRect();let l=c.left+4,r=c.right-4,t=c.top+4,b=c.bottom-4;
  for(const id of ['topLeft','topRight','sculptBar','paintBar','viewPill','undoPill','phoneBar','strip','paintTools','showPill','side']){
    const e=$(id);if(!e||!e.getClientRects().length||getComputedStyle(e).visibility==='hidden')continue;const q=e.getBoundingClientRect();
    if(q.right<=l||q.left>=r||q.bottom<=t||q.top>=b)continue;
    if(q.height>q.width*1.5){if(q.left+q.width/2<innerWidth/2)l=Math.max(l,q.right+6);else r=Math.min(r,q.left-6);}
    else if(q.height<innerHeight/2&&id!=='side'){if(q.top+q.height/2<innerHeight/2)t=Math.max(t,q.bottom+6);else b=Math.min(b,q.top-6);}
  }
  return {l:l-c.left,r:r-c.left,t:t-c.top,b:b-c.top};
}
const showIn=(b,f)=>b.l>=f.l-1&&b.r<=f.r+1&&b.t>=f.t-1&&b.b<=f.b+1;
// ----- which copies to show slowly: the nearest of each kind of move, turns by how far they turn (two of those at most) -----
// A flip-slide whose line is a mirror is only that mirror and a slide: nothing new to show. (Lattice maps, so exact.)
function showMirrorLine(g){
  const s=comp(g,g);   // twice the slide along the line
  const half=[1,0,0,1,-s[4]/2,-s[5]/2],m=comp(half,g);   // the flip over the same line, with no slide
  if(!m.every(v=>Math.abs(v-Math.round(v))<1e-9))return false;
  const q=m.map(Math.round);
  return G.ops.some(o=>o[0]===q[0]&&o[1]===q[1]&&o[2]===q[2]&&o[3]===q[3]&&mod(q[4]-o[4],G.W)===0&&mod(q[5]-o[5],G.H)===0);
}
function showPick(M){
  const o=showOwn(M),f=showFree(),copies=showCopies(M,o);
  for(const c of copies){
    const mv=showLegs(M,c.g,o.loops,o.m,o.size);c.kind=mv.kind;c.two=mv.legs.length>1;c.key=c.kind==='turn'?'turn'+turnOrder(c.g):c.kind;
    c.inside=showIn(c.box,f);
    // nearest first; a turn about a point on the tile beats one that has to slide first; off the free space only if there is nothing else
    c.score=c.d/o.size+(c.kind==='turn'&&c.two?.9:0)+(c.inside?0:20);
  }
  const keys=[...new Set(copies.map(c=>c.key))];
  const turns=keys.filter(k=>k.startsWith('turn')).sort((a,b)=>+b.slice(4)-+a.slice(4)),keep=turns.length>2?[turns[0],turns[turns.length-1]]:turns;
  const order=['slide',...keep,'flip','glide'].filter(k=>keys.includes(k)&&(k!=='glide'||copies.some(c=>c.kind==='glide'&&!showMirrorLine(c.g)))),picks=[];
  const angle=(a,b)=>{const u=[a.m[0]-o.m[0],a.m[1]-o.m[1]],v=[b.m[0]-o.m[0],b.m[1]-o.m[1]];return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)||1))));};
  const best=key=>{
    let top=null,bs=Infinity;
    for(const c of copies){
      if(c.key!==key||picks.includes(c)||key==='glide'&&showMirrorLine(c.g))continue;
      // (a new direction is easier to follow than one already used)
      let s=c.score;for(const p of picks){const a=angle(c,p);if(a<.5)s+=.7*(1-a/.5)+.1;if(Math.hypot(c.m[0]-p.m[0],c.m[1]-p.m[1])<o.size*.3)s+=3;}
      if(s<bs-1e-6){bs=s;top=c;}
    }
    if(top)picks.push(top);
  };
  for(const k of order)best(k);
  if(picks.length===1&&picks[0].kind==='slide')best('slide');   // a plain Slides kind: two, in different directions
  return {picks:picks.slice(0,5),copies,o,keys};
}
// ----- the view: the person's own if the tile is a good size and the places it goes to are in the free space -----
function showGoodView(){
  const M=screen(),p=showPick(M),f=showFree(),px=p.o.size;
  return px>=60&&px<=220&&showIn(p.o.box,f)&&p.picks.every(c=>c.inside);
}
function showFrameView(){
  if(showGoodView())return;
  const f=showFree(),px=Math.max(60,Math.min(220,Math.min(f.r-f.l,f.b-f.t)/3.4));
  setSlider('zoom',val('zoom')*px/showOwn(screen()).size);
  const q=showOwn(screen()).box;panX+=(f.l+f.r)/2-(q.l+q.r)/2;panY+=(f.t+f.b)/2-(q.t+q.b)/2;
  for(let i=0;i<3;i++){
    const p=showPick(screen());if(p.picks.every(c=>c.inside))return;
    const o0=p.o.m;const z=val('zoom');setSlider('zoom',z*.82);if(val('zoom')>=z)return;
    const o1=showOwn(screen()).m;panX+=o0[0]-o1[0];panY+=o0[1]-o1[1];
  }
}
// ----- the timing: slow beats, then the neighbours quickly, then the rest of the wall in a ripple -----
const SHOW_LEAD=.6,SHOW_TAIL=.35;
function showPlan(){
  const st=showSt,p=showPick(screen()),o=p.o;
  const beats=p.picks.map(c=>({g:c.g,d:c.two?1.75:1.4}));
  const chosen=new Set(beats.map(b=>b.g.join()));
  const rest=p.copies.filter(c=>!chosen.has(c.g.join())).sort((a,b)=>a.d-b.d);
  // (six at most, one after another round the clock, so that they fan out instead of piling up)
  const turnOf=c=>Math.atan2(c.m[1]-o.m[1],c.m[0]-o.m[0]);
  const near=rest.filter(c=>c.d<2.1*o.size).slice(0,6).sort((a,b)=>turnOf(a)-turnOf(b)),flying=new Set(near);
  const far=rest.filter(c=>!flying.has(c));
  let Q=1.4,R=1.6,sum=beats.reduce((s,b)=>s+b.d,0);const min=7.6,max=10.4,fixed=SHOW_LEAD+SHOW_TAIL;
  if(fixed+Q+R+sum<min){
    const add=Math.min(min-fixed-Q-R-sum,beats.length*2-sum);if(add>0){for(const b of beats)b.d+=add/beats.length;sum+=add;}
    if(fixed+Q+R+sum<min){const more=(min-fixed-Q-R-sum)/2;Q+=more;R+=more;}
  }else if(fixed+Q+R+sum>max){
    Q=1.2;R=1.4;const k=Math.min(1,(max-fixed-Q-R)/sum);for(const b of beats)b.d*=k;sum*=k;
  }
  let t=SHOW_LEAD;for(const b of beats){b.t0=t;t+=b.d;}
  const tq=t,dur=.55,step=near.length>1?(Q-dur)/(near.length-1):0;
  const flights=near.map((c,i)=>({g:c.g,t0:tq+i*step,d:dur,quick:true}));
  const tr=tq+Q,dmin=far.length?far[0].d:0,dmax=far.length?far[far.length-1].d:1;
  const ripple=far.map(c=>({g:c.g,t0:tr-.3+(c.d-dmin)/(dmax-dmin||1)*(R-.35),d:.35}));
  st.plan={beats,flights,ripple,quickAt:tq,total:tr+R+SHOW_TAIL};
}
// ----- drawing -----
const showCanvas=(c,w,h)=>{if(!c)c=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;};
// everything that belongs to one view: the picture, the pale veil with its holes, the tile's own picture cut out, the moves
function showBuild(c,M,key){
  const st=showSt,dpr=window.devicePixelRatio||1,W=cv.width,H=cv.height;
  st.snap=showCanvas(st.snap,W,H);const sx=st.snap.getContext('2d');sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='copy';sx.drawImage(cv,0,0);sx.globalCompositeOperation='source-over';
  st.veil=showCanvas(st.veil,W,H);const v=st.veil.getContext('2d');v.setTransform(1,0,0,1,0,0);v.globalCompositeOperation='source-over';v.globalAlpha=1;v.clearRect(0,0,W,H);
  const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||'#f4f2ee';v.fillStyle=bg;v.globalAlpha=.8;v.fillRect(0,0,W,H);v.globalAlpha=1;
  const o=showOwn(M),path=pathOf(o.loops),b=o.box,pad=3,bx=Math.floor((b.l-pad)*dpr),by=Math.floor((b.t-pad)*dpr),bw=Math.ceil((b.r+pad)*dpr)-bx,bh=Math.ceil((b.b+pad)*dpr)-by;
  st.sprite=showCanvas(st.sprite,Math.max(1,bw),Math.max(1,bh));const s=st.sprite.getContext('2d');s.setTransform(1,0,0,1,0,0);s.clearRect(0,0,bw,bh);s.save();
  s.setTransform(dpr,0,0,dpr,-bx,-by);s.clip(path);s.setTransform(1,0,0,1,0,0);s.drawImage(st.snap,-bx,-by);s.restore();
  st.geo={key,o,path,M,box:[bx/dpr,by/dpr,bw/dpr,bh/dpr],moves:new Map(),done:new Map()};
  showPunch(I,1);
}
const showMove=g=>{const geo=showSt.geo,k=g.join();let m=geo.moves.get(k);if(!m){m=showLegs(geo.M,g,geo.o.loops,geo.o.m,geo.o.size);geo.moves.set(k,m);}return m;};
// let the finished picture through the veil at copy g, as far as k (0 to 1)
function showPunch(g,k){
  const st=showSt,done=st.geo.done,id=g.join(),was=done.get(id)||0;if(k<=was+1e-3)return;done.set(id,k);
  const v=st.veil.getContext('2d'),dpr=window.devicePixelRatio||1,A=showScreenMap(st.geo.M,g);
  v.setTransform(dpr,0,0,dpr,0,0);v.transform(...A);v.globalCompositeOperation='destination-out';v.globalAlpha=k>=1?1:1-(1-k)/(1-was);
  v.fillStyle=v.strokeStyle='#000';v.lineJoin='round';v.lineWidth=1.6;v.fill(st.geo.path,'evenodd');v.stroke(st.geo.path);v.globalAlpha=1;v.globalCompositeOperation='source-over';
}
// how a beat stands at u (0 to 1 of its time): which leg, how far (with the lean back and the little overshoot), how lifted
function showPose(mv,u){
  const n=mv.legs.length,ramp=(a,b)=>exSeg(u,a,b);
  const spans=n>1?[[.2,.47],[.53,.8]]:[[.22,.76]];
  let i=0;while(i<n-1&&u>=spans[i+1][0])i++;
  const [a,b]=spans[i];let f=Math.max(0,Math.min(1,(u-a)/(b-a)));f=f*f*(3-2*f);
  if(i===0)f-=.045*ramp(.07,.19)*(1-ramp(a,a+(b-a)*.45));
  if(i===n-1)f+=.045*ramp(a+(b-a)*.55,b)*(1-ramp(b,b+.11));
  return {i,f,lift:ramp(0,.18)*(1-ramp(b+.02,b+.13)),squash:u>b+.08?Math.sin(Math.PI*Math.min(1,(u-b-.08)/.12))*.035:0,land:b+.05};
}
// the tile at pose p: its own picture, carried along (a flip in strips, for a little depth), with its dark outline
function showTraveller(c,mv,p,alpha,quick){
  const st=showSt,o=st.geo.o,dpr=window.devicePixelRatio||1,leg=mv.legs[p.i],scale=1+.065*p.lift;
  const q=showAt(mv,p.i,Math.max(0,Math.min(1,p.f)),...o.m),sx=scale*(1+p.squash),sy=scale*(1-p.squash);
  const at=(x,y)=>{const r=showAt(mv,p.i,p.f,x,y);return [q[0]+(r[0]-q[0])*sx,q[1]+(r[1]-q[1])*sy];};
  const loops=o.loops.map(l=>l.map(v=>at(v[0],v[1]))),path=pathOf(loops);
  const face=leg.type==='flip'?Math.abs(Math.cos(Math.PI*p.f)):1;
  c.save();c.setTransform(dpr,0,0,dpr,0,0);c.globalAlpha=alpha;
  if(p.lift>.01){c.save();c.translate(3*p.lift,10*p.lift);c.fillStyle=`rgba(0,0,0,${.2*p.lift*alpha})`;c.fill(path,'evenodd');c.restore();}
  c.save();c.clip(path,'evenodd');
  const [bx,by,bw,bh]=st.geo.box;
  if(leg.type!=='flip'||Math.sin(Math.PI*p.f)<.04&&Math.sin(Math.PI*p.f)>-.04){
    const u=at(o.m[0],o.m[1]),ux=at(o.m[0]+40,o.m[1]),uy=at(o.m[0],o.m[1]+40),a=(ux[0]-u[0])/40,b=(ux[1]-u[1])/40,cc=(uy[0]-u[0])/40,d=(uy[1]-u[1])/40;
    c.transform(a,b,cc,d,u[0]-a*o.m[0]-cc*o.m[1],u[1]-b*o.m[0]-d*o.m[1]);c.drawImage(st.sprite,bx,by,bw,bh);
  }else{
    // strips along the line the tile turns over on, each with the straight map that fits its middle
    const {e,n,off}=leg,N=quick?8:18;
    // (the tile's own places in front of this leg: a flip is always the first leg)
    let lo=Infinity,hi=-Infinity,al=Infinity,ar=-Infinity;
    for(const [x,y] of o.loops.all){const r=x*n[0]+y*n[1],a=x*e[0]+y*e[1];if(r<lo)lo=r;if(r>hi)hi=r;if(a<al)al=a;if(a>ar)ar=a;}
    const w=(hi-lo)/N,am=(al+ar)/2;
    for(let k=0;k<N;k++){
      const r=lo+(k+.5)*w,x=am*e[0]+r*n[0],y=am*e[1]+r*n[1],h=Math.max(2,w/2),A=at(x+e[0]*40,y+e[1]*40),B=at(x-e[0]*40,y-e[1]*40),C=at(x+n[0]*h,y+n[1]*h),D=at(x-n[0]*h,y-n[1]*h),O=at(x,y);
      const ex=[(A[0]-B[0])/80,(A[1]-B[1])/80],nx=[(C[0]-D[0])/(2*h),(C[1]-D[1])/(2*h)];
      c.save();c.transform(ex[0],ex[1],nx[0],nx[1],O[0],O[1]);   // (from here on x runs along the line, y across it, from the strip's middle)
      c.beginPath();c.rect(al-am-4,-w/2-.8,ar-al+8,w+1.6);c.clip();
      c.transform(e[0],n[0],e[1],n[1],-am,-r);c.drawImage(st.sprite,bx,by,bw,bh);c.restore();
    }
  }
  c.restore();
  if(face<.999){c.fillStyle=`rgba(10,10,30,${.34*(1-face)})`;c.fill(path,'evenodd');}
  c.lineJoin='round';c.lineWidth=quick?3.5:6;c.strokeStyle='rgba(255,255,255,.9)';c.stroke(path);c.lineWidth=quick?1.8:3;c.strokeStyle=SHOW_INK;c.stroke(path);
  c.restore();
}
// the line a flip turns over on, and the dot a turn goes round
function showMarks(c,mv,p,a){
  const o=showSt.geo.o,leg=mv.legs[p.i];c.save();c.globalAlpha=a;c.lineCap='round';
  if(leg.type==='flip'){
    const {e,n,off}=leg;let lo=Infinity,hi=-Infinity;const end=ap(mv.A,...o.m);
    for(const [x,y] of o.loops.all.concat([end])){const v=x*e[0]+y*e[1];if(v<lo)lo=v;if(v>hi)hi=v;}
    const pt=v=>[e[0]*v+n[0]*off,e[1]*v+n[1]*off],A=pt(lo-26),B=pt(hi+26);
    c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineWidth=5;c.strokeStyle=SHOW_INK;c.stroke();c.setLineDash([9,8]);c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();
  }else if(leg.type==='turn'){
    c.beginPath();c.arc(leg.c[0],leg.c[1],7,0,EX_TAU);c.fillStyle=SHOW_INK;c.fill();c.lineWidth=2.5;c.strokeStyle='#fff';c.stroke();
  }
  c.restore();
}
function showDraw(c,M){
  const st=showSt,key=[M.a,M.b,M.c,M.d,M.e,M.f,cv.width,cv.height].join();
  if(showChanged()){showStop();return;}
  const dpr=window.devicePixelRatio||1,t=st.t,plan=st.plan,calm=exCalm();
  if(!st.geo||st.geo.key!==key||t<st.geo.t)showBuild(c,M,key);
  st.geo.t=t;
  // 1. what has landed by now lets the picture through
  for(const b of plan.beats){const u=(t-b.t0)/b.d;if(u<=0)continue;const n=showMove(b.g).legs.length,from=calm?.1:(n>1?.85:.81);showPunch(b.g,exSeg(u,from,calm?.7:from+.15));}
  for(const f of plan.flights){const u=(t-f.t0)/f.d;if(u>0)showPunch(f.g,calm?exSeg(u,0,1):exSeg(u,.82,1.1));}
  for(const r of plan.ripple){const u=(t-r.t0)/r.d;if(u>0)showPunch(r.g,Math.min(1,u));}
  // 2. the veil (it comes in at the start and goes right away at the end)
  const va=exSeg(t,0,.4)*(1-exSeg(t,plan.total-SHOW_TAIL,plan.total));
  c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=va;c.drawImage(st.veil,0,0);c.restore();
  c.save();c.setTransform(dpr,0,0,dpr,0,0);
  // 3. the own tile's dark outline
  const fade=1-exSeg(t,plan.total-SHOW_TAIL,plan.total);
  c.globalAlpha=exSeg(t,0,.3)*fade;c.lineJoin='round';c.lineWidth=7;c.strokeStyle='#fff';c.stroke(st.geo.path);c.lineWidth=3.5;c.strokeStyle=SHOW_INK;c.stroke(st.geo.path);c.globalAlpha=1;
  // 4. the travelling copies, and the ring where one has just landed
  if(!calm){
    for(const f of plan.flights){const u=(t-f.t0)/f.d;if(u<=0||u>=1.1)continue;const mv=showMove(f.g),n=mv.legs.length,x=exE(u/.85)*n,i=Math.min(n-1,x|0);
      showTraveller(c,mv,{i,f:Math.min(1,x-i),lift:.35*Math.sin(Math.PI*Math.min(1,u)),squash:0},exSeg(u,0,.3)*(1-exSeg(u,.82,1.1)),true);}
    for(const b of plan.beats){
      const u=(t-b.t0)/b.d;if(u<=0||u>=1.35)continue;const mv=showMove(b.g),p=showPose(mv,Math.min(1,u)),a=1-exSeg(u,p.land+.02,p.land+.16);
      if(u>p.land+.02){const k=exSeg(u,p.land+.02,p.land+.45),q=ap(mv.A,...st.geo.o.m),s=1+.13*k;c.save();c.translate(q[0],q[1]);c.scale(s,s);c.translate(-q[0],-q[1]);c.transform(...mv.A);
        c.globalAlpha=(1-k)*.9;c.lineWidth=5*(1-k)+1.5;c.strokeStyle=SHOW_INK;c.stroke(st.geo.path);c.restore();}
      if(a>.01){showMarks(c,mv,p,exSeg(u,.05,.18)*a);showTraveller(c,mv,p,a,false);if(mv.legs[p.i].type==='turn')showMarks(c,mv,p,a);}
    }
  }
  c.restore();
}
// ----- the words -----
function showSay(){
  const st=showSt,plan=st.plan,t=st.done?plan.total:st.t;let html=SHOW_AND_ON;
  if(t<plan.quickAt&&plan.beats.length){
    let b=plan.beats[0];for(const x of plan.beats)if(x.t0<=t)b=x;
    let mv;if(st.geo)mv=showMove(b.g);else{const o=showOwn(screen());mv=showLegs(screen(),b.g,o.loops,o.m,o.size);}
    const words=showWordsOf(mv);
    const at=showPose(mv,Math.max(0,Math.min(1,(t-b.t0)/b.d))).i;
    html=words.map((w,i)=>i===at?'<b>'+w+'</b>':w).join(', then ');
  }
  if(html!==st.said){st.said=html;$('showWords').innerHTML=html;showPlace();}
}
// bottom middle, above whatever bar is there
function showPlace(){
  const e=$('showPill');if(e.hidden)return;e.style.bottom='';let bottom=12;
  for(let pass=0;pass<2;pass++)for(const id of ['phoneBar','sculptBar','paintBar','viewPill','undoPill','spBar','strip','paintTools','edgeBar']){
    const b=$(id);if(!b||!b.getClientRects().length||getComputedStyle(b).visibility==='hidden')continue;
    const q=b.getBoundingClientRect(),w=e.offsetWidth,l=(innerWidth-w)/2,h=e.offsetHeight,t=innerHeight-bottom-h;
    if(q.right>l&&q.left<l+w&&q.bottom>t&&q.top<t+h&&q.top>innerHeight/2)bottom=innerHeight-q.top+8;
  }
  e.style.bottom=bottom+'px';
}
// ----- the clock -----
const showSig=()=>[S.sym,S.count,past.length,future.length,shapes(),S.art,(S.art||[]).length,S.s,aperOn(),single,!!spiral.on,$('morph').checked];
const showChanged=()=>{const a=showSt.sig,b=showSig();return tour!==null&&!!tour||!!document.querySelector('dialog[open]')||!!popNow()||b.some((v,i)=>v!==a[i]);};
function showTick(now){
  const st=showSt;if(!st||!st.playing)return;st.raf=0;
  if(showChanged()){showStop();return;}
  if(!st.paused){const dt=st.last===null?0:Math.min(.1,(now-st.last)/1000);st.t+=dt;}
  st.last=now;
  if(st.ease){   // the view slides to where the show reads well, at the start
    const k=exE(st.t/.5),a=st.flat,b=st.ease;setSlider('zoom',a.z*Math.pow(b.z/a.z,k));panX=a.x+(b.x-a.x)*k;panY=a.y+(b.y-a.y)*k;if(k>=1)st.ease=null;redraw();
  }else redrawHover();
  if(st.t>=st.plan.total){showFinish();return;}
  showSay();st.raf=requestAnimationFrame(showTick);
}
// put the clock at t seconds and draw at once (the checks use it: no real waiting)
function showSeek(t){
  const st=showSt;if(!st||!st.playing)return;st.paused=true;st.t=Math.max(0,t);
  if(st.ease){setSlider('zoom',st.ease.z);panX=st.ease.x;panY=st.ease.y;st.ease=null;draw();}
  if(st.t>=st.plan.total){showFinish();draw();return;}
  draw(true);showSay();
}
// the views the show took away (curved, one tile, morph) and, if the view was moved, where the person had it
function showRestore(glide){
  const st=showSt,w=st.was;if(st.restored)return;st.restored=true;
  $('morph').checked=w.morph;cv.style.cursor=w.cursor;
  const modes=w.single||w.spiral;
  const after=()=>{if(localStorage.getItem('monotile')!==w.saved&&!timer)autosave();};
  // (a view the person chose meanwhile stays as they chose it)
  if(spiralOn()||single){redraw();after();return;}
  const unchanged=!aperOn()&&S.sym===w.sym&&S.count===w.count;
  const flat=()=>{if(unchanged&&st.moved){setSlider('zoom',st.flat.z);panX=st.flat.x;panY=st.flat.y;}
    if(w.single)setView(true);
    else if(w.spiral&&!aperOn()){spiralSet(true);if(unchanged){setSlider('zoom',w.z);panX=w.x;panY=w.y;}}
    viewSync();redraw();after();};
  if(!glide||modes||!st.moved||!unchanged||exCalm()){flat();return;}
  const from={z:val('zoom'),x:panX,y:panY},to=st.flat;let t0=null,mine=from;
  const step=now=>{
    if(val('zoom')!==mine.z||panX!==mine.x||panY!==mine.y){st.back=null;after();return;}   // (the person moved it: theirs now)
    if(t0===null)t0=now;const k=exE((now-t0)/450);
    setSlider('zoom',k>=1?to.z:from.z*Math.pow(to.z/from.z,k));panX=k>=1?to.x:from.x+(to.x-from.x)*k;panY=k>=1?to.y:from.y+(to.y-from.y)*k;mine={z:val('zoom'),x:panX,y:panY};redraw();
    if(k<1)st.back=requestAnimationFrame(step);else{st.back=null;after();}
  };
  st.back=requestAnimationFrame(step);
}
function showFinish(){
  const st=showSt;if(!st||!st.playing)return;
  st.playing=false;st.done=true;cancelAnimationFrame(st.raf);st.raf=0;st.t=st.plan.total;
  showSay();showRestore(!st.paused);$('showAgain').hidden=$('showWhy').hidden=false;showPlace();redraw();
  edgeSync();st.sig=showSig();clearInterval(st.watch);st.watch=setInterval(()=>{if(showSt===st&&showChanged())showStop();},250);
}
// ----- presses: during the show, and on its pill afterwards, a press on the drawing only ends it -----
let showEat=null,showEatMenu=false;   // the press that ended the show: its moves, release and menu reach nothing either
function showGate(e){
  const type=e.type,stop=()=>{e.preventDefault();e.stopPropagation();};
  if(type==='pointerdown'){
    showEat=null;showEatMenu=false;
    if(showSt&&e.target===cv){stop();showEat=e.pointerId;showEatMenu=e.button===2;showStop();}
    return;
  }
  if(type==='contextmenu'||type==='dblclick'){if(e.target===cv&&(showSt||showEatMenu)){stop();showEatMenu=false;}return;}
  const eaten=e.pointerId===showEat;
  if(eaten&&type!=='pointermove')showEat=null;
  if(e.target===cv&&(showSt&&showSt.playing||eaten))stop();
}
const SHOW_EVENTS=['pointerdown','pointermove','pointerup','pointercancel','contextmenu','dblclick'];
for(const type of SHOW_EVENTS)addEventListener(type,showGate,true);
// ----- on and off -----
function showStart(){
  if(showSt)showStop();
  if(tour||drag||aperOn()||exBall())return;
  explainClose(false);popsClose();if(phone()&&!folded())fold(true);say('');
  if(document.activeElement&&document.activeElement.blur&&document.activeElement!==document.body&&!document.activeElement.closest('#showPill'))document.activeElement.blur();
  curveSettle();textDone(true);stopReplay();
  const was={z:val('zoom'),x:panX,y:panY,single,spiral:!!spiral.on,sym:S.sym,count:S.count,morph:$('morph').checked,saved:localStorage.getItem('monotile'),cursor:cv.style.cursor};
  spiralSet(false);if(single)setView(false);
  $('morph').checked=false;hover=null;cv.style.cursor='pointer';
  const flat={z:val('zoom'),x:panX,y:panY};
  showSt={was,flat,playing:true,done:false,t:0,last:null,raf:0,watch:0,paused:false,geo:null,plan:null,said:null,ease:null,moved:false,restored:false,back:null,sig:null,snap:null,veil:null,sprite:null};
  $('showPill').hidden=false;$('showAgain').hidden=$('showWhy').hidden=true;$('showWords').textContent=' ';showPlace();
  edgeSync();
  showFrameView();showPlan();
  const to={z:val('zoom'),x:panX,y:panY};
  if(to.z!==flat.z||to.x!==flat.x||to.y!==flat.y){showSt.moved=true;if(!exCalm()){showSt.ease=to;setSlider('zoom',flat.z);panX=flat.x;panY=flat.y;}}
  showSt.sig=showSig();showSay();redraw();showSt.raf=requestAnimationFrame(showTick);
}
function showStop(){
  const st=showSt;if(!st)return;
  cancelAnimationFrame(st.raf);cancelAnimationFrame(st.back||0);clearInterval(st.watch);
  const had=$('showPill').contains(document.activeElement);
  if(!st.restored)showRestore(false);
  else if(st.back){st.back=null;if(!spiralOn()&&!single){setSlider('zoom',st.flat.z);panX=st.flat.x;panY=st.flat.y;}}
  showSt=null;$('showPill').hidden=true;edgeSync();redraw();
  if(had){document.activeElement.blur();const b=[$('explainBtn'),$('menuBtn'),$('moreBtn')].find(e=>e&&e.offsetParent);if(b)b.focus();}
}
// the "?" button, the command and the menu rows: play, or end what is playing; where there is nothing true to play, the card
function showPress(from){
  if(showSt){showStop();return;}
  if(tour)return;
  if(aperOn()||exBall()){explainOpen(null,from);return;}
  showStart();
}
$('explainBtn').onclick=()=>showPress($('explainBtn'));
$('showClose').onclick=()=>showStop();
$('showAgain').onclick=()=>{showStop();showStart();};
$('showWhy').onclick=()=>{showStop();explainOpen(null,$('explainBtn'));};
$('exShowMe').onclick=()=>{explainClose(false);showStart();};
addEventListener('resize',()=>{if(showSt)showPlace();});
addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!showSt||e.defaultPrevented||asking||wheel||tour||popNow()||document.querySelector('dialog[open]')||e.target.type==='text')return;
  e.stopPropagation();e.preventDefault();showStop();
},true);
