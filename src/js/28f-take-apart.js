// ---------- take it apart (Explore, I6): the tile as pieces of the plain shape it started as ----------
// The plain shape (what fresh() makes) fills the plane with its copies too. Cut the tile along the edges of those copies: the bit
// lying in copy t, moved back by inv(t), is a bit of the plain shape itself, and all of them together are exactly that shape.
// Every such move is one of the pattern's own (a slide, a turn or a flip), so painting comes along and fits as well.
// With two tiles the pair is taken apart together, as cells may have passed from one to the other.
var apSt={at:0,pieces:[],anim:0,wait:0,none:true,back:null,whole:null,ghost:null,dir:1};
const AP_COLS=['#e0a13f','#4cc9f0','#80ed99','#f2789f','#c9a7ff','#ffe066','#3fb8a0','#ff9f6b','#9fb8ff','#d6ee6a','#ef9fe0','#8fd3c7'];
// the plain tile as it started, without touching the one on screen: {S, out: its outlines}
function plainTile(){
  const keep=S,was=pristine;let t;fresh(S.N,S.sym,S.count);cache=null;t={S,out:shapes()};S=keep;pristine=was;cache=null;return t;
}
// the pieces: [{g: the move, n: its share of the tile, bits: how many separate bits worth counting, box, kind}], the biggest staying put
function apartPieces(){
  const now=shapes(),b=basis(0),plain=plainTile(),px=3;
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const l of now.flat())for(const p of l.pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
  x0--;y0--;x1++;y1++;const k=Math.min(px,700/Math.max(x1-x0,y1-y0)),W=Math.ceil((x1-x0)*k),H=Math.ceil((y1-y0)*k),c=document.createElement('canvas');c.width=W;c.height=H;
  const x=c.getContext('2d',{willReadFrequently:true}),tile=pathOf(now.flat().map(q=>q.pts)),flat=pathOf(plain.out.flat().map(q=>q.pts)),lay=T=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.save();x.setTransform(k,0,0,k,-x0*k,-y0*k);x.clip(tile);if(T){x.transform(...T);x.fill(flat);}else x.fillRect(x0,y0,x1-x0,y1-y0);x.restore();return x.getImageData(0,0,W,H).data;};
  // which copies of the plain tile lie under this one (by their cells)
  let d=lay(null),all=0;const by=new Map(),list=[],keep=S;S=plain.S;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){if(d[4*(j*W+i)+3]<128)continue;all++;const t=ownerAt(x0+(i+0.5)/k,y0+(j+0.5)/k).t,key=t.join();if(!by.has(key)){by.set(key,1);list.push({t,g:inv(t)});}}
  S=keep;
  // then each one's share, by the edges as they are drawn (cells step where a drawn edge is straight, which would leave crumbs)
  for(const p of list){
    d=lay(p.t);p.n=p.bits=0;p.box=[Infinity,Infinity,-Infinity,-Infinity];const on=new Uint8Array(W*H);
    for(let at=0;at<on.length;at++)if(d[4*at+3]>=128){on[at]=1;p.n++;const u=x0+(at%W+0.5)/k,v=y0+((at/W|0)+0.5)/k,b=p.box;if(u<b[0])b[0]=u;if(u>b[2])b[2]=u;if(v<b[1])b[1]=v;if(v>b[3])b[3]=v;}
    for(let at=0;at<on.length;at++){if(!on[at])continue;let size=0;const q=[at];on[at]=0;
      while(q.length){const i=q.pop(),X=i%W;size++;for(const m of [X?i-1:-1,X<W-1?i+1:-1,i-W,i+W])if(m>=0&&m<on.length&&on[m]){on[m]=0;q.push(m);}}
      if(size>=0.004*all)p.bits++;}
  }
  letGoCv(c);for(let i=list.length;i--;)if(list[i].n<=all*0.0004)list.splice(i,1);
  list.sort((p,q)=>q.n-p.n);const first=list[0]?list[0].g:I,home=inv(first);
  for(const p of list){p.n/=all;p.g=comp(home,p.g);const g=p.g,turned=g[0]*g[3]-g[1]*g[2]<0;p.kind=same(g,I)?'stay':turned?'flip':g[0]===1&&g[3]===1&&!g[1]&&!g[2]?'slide':'turn';}
  return {list,plain:plain.out,home,now};
}
// the move g, e of the way (0-1), on screen (M: grid to screen): slides go straight, turns turn about their own centre, flips turn over
// like a card about their mirror line (and slide along it)
function apartMove(p,e,M){
  const T=[M.a,M.b,M.c,M.d,M.e,M.f],G1=p.a||(p.a=((m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]])(mulA(T,p.g),invA(T)));
  if(p.kind==='stay')return [1,0,0,1,0,0];
  if(p.kind==='slide')return [1,0,0,1,G1[4]*e,G1[5]*e];
  if(p.kind==='turn'){
    const th=Math.atan2(G1[1],G1[0]),det=(1-G1[0])*(1-G1[3])-G1[2]*G1[1],cx=((1-G1[3])*G1[4]+G1[2]*G1[5])/det,cy=(G1[1]*G1[4]+(1-G1[0])*G1[5])/det,c=Math.cos(th*e),s=Math.sin(th*e);
    return [c,s,-s,c,cx-c*cx+s*cy,cy-s*cx-c*cy];
  }
  const ph=Math.atan2(G1[1],G1[0])/2,c=Math.cos(ph),s=Math.sin(ph),along=G1[4]*c+G1[5]*s,off=(G1[5]*c-G1[4]*s)/2,f=Math.cos(Math.PI*e);
  // in the mirror line's own frame: x slides by "along", y goes to off+f*(y-off)
  return [c*c+f*s*s,c*s*(1-f),c*s*(1-f),s*s+f*c*c,c*along*e-s*off*(1-f),s*along*e+c*off*(1-f)];
}
const mulA=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
function apart(){
  if(stripNo('Take it apart')||lockedSay())return;
  popsClose();if(!$('apart').open)$('apart').showModal();
  $('apTint').checked=!((S.art||NOART).length||S.paint.some(p=>p));apartSet();
}
// get everything ready: the pieces, and a small picture of each
function apartSet(){
  cancelAnimationFrame(apSt.anim);apartDrop();
  const {list,plain,home,now}=apartPieces(),cv2=$('apCv'),dpr=Math.min(2,window.devicePixelRatio||1),W=Math.max(200,Math.round(cv2.clientWidth)),w=Math.round(W*dpr);cv2.width=cv2.height=w;
  const m=basis(val('rot')),start=plain.map(l=>l.map(q=>q.pts.map(p=>ap(home,p[0],p[1]))));
  // both shapes fit the picture, with room for what swings out
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;const see=p=>{const X=m.a*p[0]+m.c*p[1],Y=m.b*p[0]+m.d*p[1];x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);};
  for(const l of now.flat())l.pts.forEach(see);for(const l of start.flat())l.forEach(see);
  const s=0.72*w/Math.max(x1-x0,y1-y0),M={a:m.a*s,b:m.b*s,c:m.c*s,d:m.d*s,s,e:w/2-s*(x0+x1)/2,f:w/2-s*(y0+y1)/2},T=[M.a,M.b,M.c,M.d,M.e,M.f];
  const mk=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b||a;return c;};
  apSt.M=M;apSt.w=w;apSt.back=mk(w);render(apSt.back.getContext('2d'),M,w,w,1,{lines:true});
  apSt.whole=mk(w);render(apSt.whole.getContext('2d'),M,w,w,1,{single:true,centre:true});
  const tile=pathOf(now.flat().map(q=>q.pts)),tiles=now.map(l=>pathOf(l.map(q=>q.pts))),shape=pathOf(start.flat()),shapesS=start.map(l=>pathOf(l)),tint=$('apTint').checked,line=1.6*dpr;
  apSt.shape=shape;apSt.tiles=tiles;
  apSt.pieces=list.map((p,i)=>{
    // its place on screen, a little roomy
    const q=[[p.box[0]-2,p.box[1]-2],[p.box[2]+2,p.box[1]-2],[p.box[0]-2,p.box[3]+2],[p.box[2]+2,p.box[3]+2]].map(([x,y])=>P(M,x,y)),
      X0=Math.floor(Math.max(0,Math.min(...q.map(v=>v[0])))),Y0=Math.floor(Math.max(0,Math.min(...q.map(v=>v[1])))),X1=Math.ceil(Math.min(w,Math.max(...q.map(v=>v[0])))),Y1=Math.ceil(Math.min(w,Math.max(...q.map(v=>v[1]))));
    const c=mk(Math.max(1,X1-X0),Math.max(1,Y1-Y0)),x=c.getContext('2d'),grid=()=>x.setTransform(...T.slice(0,4),T[4]-X0,T[5]-Y0),back=()=>{grid();x.transform(...inv(p.g));};
    x.save();grid();x.clip(tile);back();x.clip(shape);
    x.setTransform(1,0,0,1,0,0);if(tint){x.fillStyle=AP_COLS[i%AP_COLS.length];x.fillRect(0,0,c.width,c.height);}else x.drawImage(apSt.whole,-X0,-Y0);
    // the cut, half of its width inside the piece
    x.strokeStyle='#15161c';x.lineJoin='round';x.lineWidth=2*line/M.s;grid();for(const t of tiles)x.stroke(t);back();x.stroke(shape);
    x.restore();return {...p,c,x:X0,y:Y0,far:0};
  });
  const n=apSt.pieces.reduce((t,p)=>t+p.bits,0),crumbs=apSt.pieces.some(p=>!p.bits),num=kind=>apSt.pieces.reduce((t,p)=>t+(p.kind===kind?p.bits:0),0);
  const whole=apSt.pieces.length<2||n<2&&!crumbs,two=S.count>1,words=[['stay','stays','stay'],['slide','slides','slide'],['turn','turns','turn'],['flip','turns over','turn over']].map(([k,a,b])=>num(k)?num(k)+' '+(num(k)===1?a:b):'').filter(Boolean).join(', ');
  apSt.none=whole;
  $('apSay').textContent=two&&whole?G.locked?'Together these two always make the same plain shape: every outer edge is a mirror, and only the line between them can change. So there is nothing to take apart.'
    :'Together your two tiles still make the plain shape they started as. Push their outer edges about, or pick a character, then come back.'
    :whole?`This tile is still the plain shape it started as. Push its edges about, or pick a character, then come back.`
    :`${n} pieces${crumbs?' and some crumbs':''}: ${words}. Nothing is cut off and nothing is left over, so ${two?'your pair':'your tile'} and the plain shape are exactly the same size.`;
  for(const id of ['apAt','apGo','apTint'])$(id).disabled=whole;
  apSt.at=0;apartDraw();if(!whole&&!matchMedia('(prefers-reduced-motion:reduce)').matches)apSt.wait=setTimeout(()=>apartGo(1),700);
}
function apartDraw(){
  const {pieces,w,M}=apSt,x=$('apCv').getContext('2d'),t=apSt.none?0:apSt.at,n=pieces.length;
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,w);x.globalAlpha=0.16;x.drawImage(apSt.back,0,0);x.globalAlpha=1;
  // where it is going (or came from), dashed
  const dash=(p,a)=>{x.save();x.globalAlpha=a;x.setTransform(M.a,M.b,M.c,M.d,M.e,M.f);x.strokeStyle=getComputedStyle($('apart')).color;x.lineWidth=w/350/M.s;x.setLineDash([w/90/M.s,w/120/M.s]);x.stroke(p);x.restore();};
  if(t>0)for(const p of apSt.tiles)dash(p,0.5*Math.min(1,4*t));
  if(t<1&&!apSt.none)dash(apSt.shape,0.6);
  if(t<=0)x.drawImage(apSt.whole,0,0);
  else pieces.forEach((p,i)=>{
    // one after another, overlapping in time
    const len=n>2?0.55:1,from=n>2?(1-len)*(i-1)/(n-2):0,u=p.kind==='stay'?0:Math.min(1,Math.max(0,(t-from)/len)),e=u*u*(3-2*u);
    x.setTransform(...apartMove(p,e,M));if(u>0&&u<1){x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=w/60;}x.drawImage(p.c,p.x,p.y);x.shadowColor='transparent';x.shadowBlur=0;
  });
  x.setTransform(1,0,0,1,0,0);
  $('apAt').value=Math.round(t*1000);$('apGo').textContent=apSt.dir>0&&t<1?'Make the plain shape':t>=1||apSt.dir<0&&t>0?'Back to your tile':'Make the plain shape';
}
// run it to the plain shape (1) or back to the tile (-1)
function apartGo(dir){
  clearTimeout(apSt.wait);cancelAnimationFrame(apSt.anim);if(apSt.none)return;apSt.dir=dir;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){apSt.at=dir>0?1:0;apartDraw();return;}
  const all=Math.min(3600,1300+180*apSt.pieces.length);let last=performance.now();
  const step=t=>{if(!$('apart').open)return;apSt.at=Math.min(1,Math.max(0,apSt.at+dir*(t-last)/all));last=t;apartDraw();if(apSt.at>0&&dir<0||apSt.at<1&&dir>0)apSt.anim=requestAnimationFrame(step);};
  apSt.anim=requestAnimationFrame(t=>{last=t;step(t);});
}
function apartTo(v){clearTimeout(apSt.wait);cancelAnimationFrame(apSt.anim);const t=Math.min(1,Math.max(0,v));if(t!==apSt.at)apSt.dir=t>apSt.at?1:-1;apSt.at=t;apartDraw();}
function apartDrop(){clearTimeout(apSt.wait);for(const p of apSt.pieces)letGoCv(p.c);letGoCv(apSt.back);letGoCv(apSt.whole);apSt.pieces=[];}
// dragging across the picture moves the pieces, like the slider under it
{
  const c=$('apCv');let from=null;
  c.onpointerdown=e=>{if(apSt.none||e.button)return;c.setPointerCapture(e.pointerId);from=[e.clientX,apSt.at];apartTo(apSt.at);};
  c.onpointermove=e=>{if(from)apartTo(from[1]+(e.clientX-from[0])/(0.8*c.clientWidth));};
  c.onpointerup=c.onpointercancel=()=>{from=null;};
  $('apAt').oninput=()=>apartTo($('apAt').value/1000);
  $('apGo').onclick=()=>apartGo(apSt.at>=1||apSt.at>0&&apSt.dir<0?-1:1);
  $('apTint').onchange=()=>{const at=apSt.at;apartSet();clearTimeout(apSt.wait);apartTo(at);};
  $('apClose').onclick=()=>$('apart').close();shutOutside($('apart'));
  $('apart').addEventListener('close',()=>{cancelAnimationFrame(apSt.anim);apartDrop();});
  $('fitClose').onclick=$('fitDone').onclick=()=>$('fitWin').close();shutOutside($('fitWin'));
  $('apartBtn').onclick=()=>{stopReplay();apart();};
}
