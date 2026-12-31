// ---------- fit my shape (Explore, I6): the tile closest to a drawn shape, in every kind of repeat ----------
// The shape is laid over the pattern's grid: each cell of the tile may be taken from any of its copies, so a shape fits well when it
// covers every cell once and none twice. fitFind() looks for the place, the turn and (where the kind allows) the corner angle and
// stretch that come nearest to that on a coarse grid, then grows the tile on the real one.
// The shape, read from a mask (black on see-through): {area, cx, cy, at(x,y): how far inside (+) or outside (-), pts, loops}, or null
function fitShape(mask){
  const w=mask.width,h=mask.height,data=mask.getContext('2d').getImageData(0,0,w,h).data,inside=new Uint8Array(w*h);let area=0,cx=0,cy=0;
  for(let i=0;i<w*h;i++)if(data[4*i+3]>128){inside[i]=1;area++;cx+=i%w+0.5;cy+=(i/w|0)+0.5;}
  if(area<50)return null;
  cx/=area;cy/=area;
  // distance to the edge, from both sides (two sweeps, close enough)
  const far=want=>{const d=new Float32Array(w*h).fill(1e6);
    for(let i=0;i<w*h;i++)if(inside[i]===want)d[i]=0;
    const near=(i,j,by)=>{if(d[j]+by<d[i])d[i]=d[j]+by;};
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(x)near(i,i-1,1);if(y){near(i,i-w,1);if(x)near(i,i-w-1,1.41);if(x<w-1)near(i,i-w+1,1.41);}}
    for(let y=h-1,i=w*h-1;y>=0;y--)for(let x=w-1;x>=0;x--,i--){if(x<w-1)near(i,i+1,1);if(y<h-1){near(i,i+w,1);if(x<w-1)near(i,i+w+1,1.41);if(x)near(i,i+w-1,1.41);}}
    return d;},dIn=far(0),dOut=far(1);
  const at=(x,y)=>{const X=Math.floor(x+cx),Y=Math.floor(y+cy);return X<0||Y<0||X>=w||Y>=h?-1e4-Math.hypot(x,y):dIn[Y*w+X]-dOut[Y*w+X];};
  // every point is measured from the shape's middle
  const loops=traceRegion(inside,w,h).map(l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push([l[i]+0.5-cx,l[i+1]+0.5-cy]);return o;});
  return {area,at,loops,dots:n=>{const step=Math.sqrt(area/n),o=[];for(let y=step/2;y<h;y+=step)for(let x=step/2;x<w;x+=step)if(inside[(y|0)*w+(x|0)])o.push(x-cx,y-cy);return o;}};
}
// a kind's own map at a turn, corner angle and stretch, without touching the sliders
function fitBasis(sym,p){const b=GRID.basis((GRID.freeAngle[sym]?p.angle:GRID.angle)*Math.PI/180,p.rot),k=stretchy(sym)?p.stretch:1,x=1/Math.sqrt(k),y=Math.sqrt(k);return {a:b.a*x,b:b.b*x,c:b.c*y,d:b.d*y};}
// run fn with S free to change; everything comes back afterwards
function fitAside(fn){
  const was=S,pr=pristine,a=$('angle').value,s=$('stretch').value,r=$('rot').value;
  try{return fn();}finally{$('angle').value=a;$('stretch').value=s;$('rot').value=r;setup(was.N,was.sym,was.tall);S=was;pristine=pr;cache=null;}
}
// how alike the tile on hand, as it is drawn, and the shape are: the area they share over the area of both
function fitAlike(loops,which){
  const all=loops.flat().concat(shapes()[which].flatMap(l=>l.pts)),b=fitBasis(S.sym,{rot:0,angle:val('angle'),stretch:val('stretch')}),at=p=>[b.a*p[0]+b.c*p[1],b.b*p[0]+b.d*p[1]],q=all.map(at),x0=q.reduce((m,p)=>Math.min(m,p[0]),Infinity),y0=q.reduce((m,p)=>Math.min(m,p[1]),Infinity),x1=q.reduce((m,p)=>Math.max(m,p[0]),-Infinity),y1=q.reduce((m,p)=>Math.max(m,p[1]),-Infinity);
  const W=200,k=196/Math.max(x1-x0,y1-y0),c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d',{willReadFrequently:true});
  const px=p=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,W);x.setTransform(b.a*k,b.b*k,b.c*k,b.d*k,2-x0*k,2-y0*k);x.fill(pathOf(p),'evenodd');return x.getImageData(0,0,W,W).data;};
  const A=px(shapes()[which].map(l=>l.pts)),B=px(loops);let both=0,any=0;for(let i=3;i<A.length;i+=4){const s=A[i]>127,t=B[i]>127;if(s&&t)both++;if(s||t)any++;}
  letGoCv(c);return any?both/any:0;
}
// The closest tile of one kind: {sym,count,tile,rot,angle,stretch,alike,loops}; alike = shared area over the area of both, 0 to 1
function fitFind(T,sym,N,count,which,seed=1){return fitAside(()=>{
  const rnd=seeded(seed*7919+sym.length*31+sym.charCodeAt(sym.length-1)),share=count>1?(which?1-shareA():shareA()):1,free=!!gridOf(sym).freeAngle[sym],str=stretchy(sym);
  const few=gridOf(sym).name===GRIDS[0].name?16:gridOf(sym).sizes[0];fresh(few,sym,count);
  const limit=()=>Math.max(1,Math.round(G.K*share)),dots=T.dots(2*limit()),seen=new Int32Array(G.K),wrap=GRID.wrap;let turn=0;  // (wrap and table: a cell's number alone, without working out which copy it is as lookup does)
  const scale=b=>Math.sqrt(T.area/(limit()*GRID.cellArea*Math.abs(b.a*b.d-b.b*b.c)));
  // how many of the tile's cells the shape covers when laid down this way
  const covers=p=>{
    const b=fitBasis(sym,p),s=scale(b)*(b.a*b.d-b.b*b.c),ia=b.d/s,ib=-b.b/s,ic=-b.c/s,id=b.a/s;let n=0;turn++;
    for(let i=0;i<dots.length;i+=2){const c=GRID.cellAt(ia*dots[i]+ic*dots[i+1]+p.u*few,ib*dots[i]+id*dots[i+1]+p.v*few),k=table[wrap(c[0],c[1],G.W,G.H)[2]].k;if(seen[k]!==turn){seen[k]=turn;n++;}}
    return Math.min(1,n/limit());
  };
  const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),W=G.W/few,H=G.H/few,list=[];
  for(let i=0;i<160;i++){const p={u:rnd()*W,v:rnd()*H,rot:rnd()*360-180,angle:free?(i%3?35+rnd()*55:90):90,stretch:str?2**(i%3?rnd()*1.8-0.9:0):1};p.n=covers(p);list.push(p);}
  list.sort((a,b)=>b.n-a.n);
  const best=list.slice(0,8).map(p=>{
    for(let i=0,w=1;i<60;i++,w*=0.95){
      const g=()=>(rnd()+rnd()-1)*w,q={u:p.u+g()*0.15,v:p.v+g()*0.15,rot:p.rot+g()*25,angle:free?clamp(p.angle+g()*18,25,90):90,stretch:str?clamp(p.stretch*2**(g()*0.4),0.5,2):1};
      q.n=covers(q);if(q.n>=p.n)p=q;}
    // upright, square and unstretched where that is as good
    for(const [f,r] of [['rot',15],['angle',15],['stretch',0.25]]){if(f==='angle'&&!free||f==='stretch'&&!str)continue;const q={...p,[f]:Math.round(p[f]/r)*r};q.n=covers(q);if(q.n>=p.n-0.004)p=q;}
    return p;
  }).sort((a,b)=>b.n-a.n);
  // the tile itself, on the real grid
  fresh(N,sym,count);let top=null;
  for(const p of best.slice(0,count>1?8:3)){
    const rot=+(((p.rot+540)%360)-180).toFixed(2),q={...p,rot,angle:+p.angle.toFixed(2),stretch:+p.stretch.toFixed(2)},b=fitBasis(sym,q),s=scale(b),cu=p.u*N,cv=p.v*N,score=(x,y)=>T.at((b.a*(x-cu)+b.c*(y-cv))*s,(b.b*(x-cu)+b.d*(y-cv))*s);
    // start at the cell deepest inside the shape
    let start=null,deep=-1e9;const R=Math.ceil(N/3);for(let y=Math.floor(cv-R);y<cv+R;y++)for(let x=Math.floor(cu-R);x<cu+R;x++)for(const c of GRID.inUnit(x,y)){const v=score(...GRID.centre(...c));if(v>deep){deep=v;start=c;}}
    if(count>1)S.s=S.s.map(()=>1-which);
    const used=grow(score,start,which,limit());
    // the other tile takes the rest. Bits of it cut off by the shape go to the shape's tile, so what counts is how it ends up
    if(count>1)growRest(used,1-which);if(!tidy()||!S.s.includes(0)||count>1&&!S.s.includes(1))continue;
    let m=0,all=0;for(let k=0;k<G.K;k++)if(S.s[k]===which){all++;if(score(...ap(inv(S.h[k]),...G.centres[k]))>0)m++;}
    const alike=m/(limit()+all-m);if(!top||alike>top.alike)top={alike,h:S.h.slice(),s:S.s.slice(),q,b,sc:s,cu,cv};
  }
  if(!top)return null;
  S.h=top.h;S.s=top.s;
  const mid=()=>{const l=tilePixels(which).map(c=>GRID.centre(...c));return [0,1].map(i=>l.reduce((t,p)=>t+p[i],0)/l.length);},m0=mid();
  // the repeat of it nearest the middle of the view
  let go=[0,0],near=Infinity;const bb=top.b,off=(m,n)=>Math.hypot(bb.a*(m0[0]+m*G.W-N/2)+bb.c*(m0[1]+n*G.H-N/2),bb.b*(m0[0]+m*G.W-N/2)+bb.d*(m0[1]+n*G.H-N/2));
  for(let m=-4;m<=4;m++)for(let n=-4;n<=4;n++)if(off(m,n)<near){near=off(m,n);go=[m,n];}
  S.h=S.h.map(h=>comp(h,[1,0,0,1,-go[0]*G.W,-go[1]*G.H]));const m1=mid();
  const {b,sc:k,q}=top,det=b.a*b.d-b.b*b.c,loops=T.loops.map(l=>l.map(([x,y])=>[(b.d*x-b.c*y)/det/k+top.cu+m1[0]-m0[0],(b.a*y-b.b*x)/det/k+top.cv+m1[1]-m0[1]]));
  // clean lines along the cells' edges, as Curves would trace them
  $('angle').value=q.angle;$('stretch').value=q.stretch;cache=null;S.curve=curveTrace(cellSig());cache=null;
  return {sym,count,which,tile:copy(S),mid:m1,rot:q.rot,angle:q.angle,stretch:q.stretch,alike:fitAlike(loops,which),loops};
});}

// ----- the window (#fitWin): the shape first, then every kind of repeat, the closest first -----
var fitSt={shape:null,run:0,list:[]};
const fitLook=()=>({angle:val('angle'),stretch:val('stretch'),rot:val('rot')});
function fitSet(v){for(const k of ['angle','stretch','rot','smooth'])if(k in v)setSlider(k,v[k]);if(v.theme)themeBack(v.theme);}
function fitOpen(mask){
  if(stripNo('Fit my shape')||lockedSay())return;
  const T=fitShape(mask);if(!T){say('That shape is too small or blank. Try a solid shape.');return;}
  fitSt.shape=T;$('fitAgain').hidden=false;fitShow();
}
async function fitShow(){
  const T=fitSt.shape,run=++fitSt.run,box=$('fitList'),count=S.count,which=count>1?+$('fitWhich').value:0;if(!T||lockedSay())return;
  popsClose();if(!$('fitWin').open)$('fitWin').showModal();
  const dpr=Math.min(2,window.devicePixelRatio||1),w=Math.round(180*dpr),card=(tag,text)=>{const b=document.createElement(tag),c=document.createElement('canvas'),s=document.createElement('span');c.width=c.height=w;s.textContent=text;b.className='fitCard';b.append(c,s);return [b,c,s];};
  const [mine,mc]=card('div','Your shape');box.replaceChildren(mine);
  const x=mc.getContext('2d'),far=Math.max(...T.loops.flat().map(p=>Math.max(Math.abs(p[0]),Math.abs(p[1])))),k=w*0.4/far;x.setTransform(k,0,0,k,w/2,w/2);x.fillStyle=getComputedStyle($('fitWin')).color;x.fill(pathOf(T.loops),'evenodd');
  const kinds=GRIDS.flatMap(g=>Object.keys(g.groups).map(sym=>[g,sym])).filter(([g,sym])=>{const a=g.groups[sym](g.sizes[0]);return !a.plain&&!a.fixed&&!a.strip&&(count>1||!a.locked);});
  fitSt.list=[];let done=0;$('fitSay').textContent='Trying every kind of repeat\u2026';
  for(const [,sym] of kinds){
    await new Promise(r=>setTimeout(r));if(run!==fitSt.run||!$('fitWin').open)return;
    const r=fitFind(T,sym,sizeFor(sym,S.N),count,which);done++;if(!r)continue;
    const i=repInfo(sym),pc=Math.round(r.alike*100),[b,c,s]=card('button',i.name);r.card=b;b.dataset.fit=sym;b.title=`${i.name} (${i.maths}): ${pc}% the same as your shape. Click to make it ${count>1?'your two tiles':'your tile'}`;
    const n=document.createElement('b');n.textContent=pc+'%';s.append(' ',n);b.onclick=()=>fitTake(r);
    fitPaint(c,r,T);
    const at=fitSt.list.findIndex(o=>o.alike<r.alike);if(at<0){fitSt.list.push(r);box.append(b);}else{fitSt.list[at].card.before(b);fitSt.list.splice(at,0,r);}
  }
  const top=fitSt.list[0];$('fitSay').textContent=top?count>1?`Closest first. Tile ${'AB'[which]} takes your shape (the dashed line) and the other tile fills the gaps, so it can come out nearly exact.`:'Closest first, not exact: a tile must fit its own copies with no gaps, so your shape (the dashed line) bends a little.':'No kind of repeat could take this shape. Try a simpler one.';
}
// a card: the fitted tile in the middle of its pattern, with the shape as it was drawn over it
function fitPaint(c,r,T){fitAside(()=>{
  setup(r.tile.N,r.sym,r.tile.tall);S=copy(r.tile);$('angle').value=r.angle;$('stretch').value=r.stretch;$('rot').value=r.rot;cache=null;
  const w=c.width,x=c.getContext('2d'),m=basis(r.rot);let far=1;for(const p of r.loops.flat()){const u=p[0]-r.mid[0],v=p[1]-r.mid[1];far=Math.max(far,Math.hypot(m.a*u+m.c*v,m.b*u+m.d*v));}
  const s=w*0.36/far,M={a:m.a*s,b:m.b*s,c:m.c*s,d:m.d*s,s};M.e=w/2-M.a*r.mid[0]-M.c*r.mid[1];M.f=w/2-M.b*r.mid[0]-M.d*r.mid[1];
  render(x,M,w,w,1,{lines:true});x.setTransform(M.a,M.b,M.c,M.d,M.e,M.f);
  const path=pathOf(r.loops);x.lineJoin='round';x.strokeStyle='#fff';x.lineWidth=w/60/s;x.stroke(path);x.strokeStyle='#15161c';x.lineWidth=w/110/s;x.setLineDash([w/40/s,w/55/s]);x.stroke(path);
});}
function fitTake(r){
  $('fitWin').close();stopReplay();
  // another kind (or another Detail: the painting cannot move along) is a new design, with the Repeat list's promise: the
  // old one stays in its entry, and Get mine back
  const other=r.sym!==S.sym||r.tile.N!==S.N,mine=other?mineNow():null,leftIn=other?galleryLeave():null;
  const before=copy(S);before.view=fitLook();
  if(r.sym!==S.sym)slots[S.count+S.sym]={t:copy(S),angle:before.view.angle,stretch:before.view.stretch,plain:plainNow(),sig:galleryMarkOf(before[DOC])};
  load(r.tile);if(other)galleryNewDoc();fitSet(r);syncAngle();
  // the same kind and detail: the painting moves along with the tile, as before; another kind starts clean, like choosing it
  if(before.sym===S.sym&&before.N===S.N){S.paint=before.paint.slice();S.art=before.art;S.layers=before.layers;S.old=before.old;S.groups=before.groups;cache=null;morphPaint(before);}else tileMeta={};
  const held=mineHold;if(other)mineHold=true;remember(before);mineHold=held;
  // (the shape drawn is the person's own work: it is kept without waiting for a first change)
  if(other){if(mine.work)lastMade=mineHeld(mine);galleryTag();galleryBase[galleryKey()]='';}
  refresh();
  sayNewKind(leftIn,`${repInfo(r.sym).name}: ${Math.round(r.alike*100)}% the same as your shape. ${r.count>1?'The other tile fills the gaps. ':''}Undo brings your old tile back.`);
  mineSync();
}
