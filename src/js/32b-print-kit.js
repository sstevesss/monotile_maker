// ---------- print kit: a laser sheet or a 3D printer bed filled with whole tiles (ROADMAP phase 11) ----------
// Everything is worked out in millimetres. A tile kind's outline is first turned into millimetres once (`kitBase`, copy map =
// identity, y down like the screen); a copy is that outline moved by R = a plane move (comp(copy in mm, inv(lattice to mm))).
// Laser: the copies lying wholly inside the sheet go into one SVG, shared edges cut once. 3D: the patch is spread out by the
// gap, each tile is shrunk by the clearance (`insetLoop`), stood up as a straight-walled solid (`kitSolid`, ear clipping, written
// here) and written as one 3MF (a part per tile colour) or one STL in a zip. The fit test uses the outline before shrinking,
// which is always the larger one, so every shrunk tile is inside too.
let kitMode='laser',kitFile='3mf',kitMemo=null,kitNone=false;
const KIT_MARGIN=5;
const KIT_SHEETS={
  laser:[['300x200','300 x 200 mm (small laser bed)'],['400x300','400 x 300 mm'],['600x400','600 x 400 mm'],['210x297','A4 (210 x 297 mm)'],['297x420','A3 (297 x 420 mm)'],['305x305','12 x 12 inch (305 x 305 mm)']],
  '3d':[['180x180','180 x 180 mm bed'],['220x220','220 x 220 mm bed'],['256x256','256 x 256 mm bed'],['300x300','300 x 300 mm bed'],['350x350','350 x 350 mm bed']]};
const kitPick={laser:'300x200','3d':'220x220'};
const kitSize=()=>kitPick[kitMode].split('x').map(Number);
function kitState(){return {mode:kitMode,file:kitFile,pick:{...kitPick},colour:$('kitColour').checked};}
function kitRead(q){
  q=q&&typeof q==='object'?q:{};
  kitMode=q.mode==='3d'?'3d':'laser';kitFile=q.file==='stl'?'stl':'3mf';
  for(const m of ['laser','3d']){const v=q.pick&&q.pick[m];kitPick[m]=KIT_SHEETS[m].some(z=>z[0]===v)?v:m==='laser'?'300x200':'220x220';}
  $('kitColour').checked=q.colour===true;
}
// the window's own controls: which mode, which sheet list, what each option shows
function kitShow(){
  for(const b of $('kitFor').children)b.setAttribute('aria-pressed',b.dataset.kitmode===kitMode);
  for(const b of $('kitFile').children)b.setAttribute('aria-pressed',b.dataset.kitfile===kitFile);
  const sel=$('kitSheet');
  if(sel.dataset.mode!==kitMode){sel.dataset.mode=kitMode;sel.replaceChildren(...KIT_SHEETS[kitMode].map(([v,t])=>new Option(t,v)));}
  sel.value=kitPick[kitMode];
  for(const el of $('xOpts').querySelectorAll('[data-kit]'))if(xKind==='kit'&&el.dataset.kit!==kitMode)el.style.display='none';
}
$('kitFor').onclick=e=>{const b=e.target.closest('[data-kitmode]');if(!b)return;kitMode=b.dataset.kitmode;xShow();};
$('kitFile').onclick=e=>{const b=e.target.closest('[data-kitfile]');if(!b)return;kitFile=b.dataset.kitfile;xShow();};
$('kitSheet').onchange=()=>{kitPick[kitMode]=$('kitSheet').value;xPreview();};

// ----- plain geometry
const kitArea=l=>{let a=0;for(let i=0,n=l.length;i<n;i++){const p=l[i],q=l[(i+1)%n];a+=p[0]*q[1]-q[0]*p[1];}return a/2;};
// leave out points closer than tol to the one before (and a last one that comes back to the first)
function kitClean(l,tol=0.05){
  const o=[];for(const p of l){const q=o[o.length-1];if(!q||Math.hypot(p[0]-q[0],p[1]-q[1])>=tol)o.push(p);}
  while(o.length>1&&Math.hypot(o[0][0]-o[o.length-1][0],o[0][1]-o[o.length-1][1])<tol)o.pop();
  return o;
}
// move a loop d mm toward the tile's material: an outer loop shrinks, a hole grows (hole = true). Which side the material is on
// is read from the loop's signed area, so a mirror copy (which runs the other way round) needs nothing special.
// The corner is moved along the average of the two edge normals by d / cos(half the turn), never more than 3 d.
function insetLoop(loop,d,hole){
  if(!d)return loop;
  const l=kitClean(loop),n=l.length;if(n<3)return l;
  const sg=(kitArea(l)>0?1:-1)*(hole?-1:1),nm=[];
  for(let i=0;i<n;i++){const a=l[i],b=l[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;nm.push([-dy/len*sg,dx/len*sg]);}
  return l.map((p,i)=>{
    const u=nm[(i+n-1)%n],v=nm[i],bx=u[0]+v[0],by=u[1]+v[1],bl=Math.hypot(bx,by);
    if(bl<1e-9)return [p[0]+u[0]*d,p[1]+u[1]*d];
    const k=Math.min(2*d/bl,3*d);   // 1 / cos(half) = 2 / |b|
    return [p[0]+bx/bl*k,p[1]+by/bl*k];
  });
}

// ----- ear clipping: a triangulation of an outer loop (counter-clockwise) with holes (clockwise); no code taken from elsewhere
// pts: [[x,y]], ring: ids of the points in order. Returns triples of ids that run counter-clockwise.
function kitEars(pts,ring){
  const n=ring.length,prev=new Int32Array(n),next=new Int32Array(n),out=[];
  for(let i=0;i<n;i++){prev[i]=(i+n-1)%n;next[i]=(i+1)%n;}
  const X=i=>pts[ring[i]][0],Y=i=>pts[ring[i]][1];
  const cross=(a,b,c)=>(X(b)-X(a))*(Y(c)-Y(a))-(Y(b)-Y(a))*(X(c)-X(a));
  const same=(i,j)=>X(i)===X(j)&&Y(i)===Y(j);
  const ear=i=>{
    const a=prev[i],c=next[i];if(cross(a,i,c)<=1e-12)return false;
    const x0=Math.min(X(a),X(i),X(c)),x1=Math.max(X(a),X(i),X(c)),y0=Math.min(Y(a),Y(i),Y(c)),y1=Math.max(Y(a),Y(i),Y(c));
    for(let j=next[c];j!==a;j=next[j]){
      if(X(j)<x0||X(j)>x1||Y(j)<y0||Y(j)>y1||same(j,a)||same(j,i)||same(j,c))continue;
      if(cross(a,i,j)>=0&&cross(i,c,j)>=0&&cross(c,a,j)>=0)return false;
    }
    return true;
  };
  const clip=i=>{out.push([ring[prev[i]],ring[i],ring[next[i]]]);next[prev[i]]=next[i];prev[next[i]]=prev[i];};
  let left=n,cur=0,fails=0;
  while(left>3){
    if(ear(cur)){const nx=next[cur];clip(cur);left--;cur=nx;fails=0;continue;}
    cur=next[cur];
    if(++fails>left){
      // nothing is an ear (a squeezed or touching outline): take a flat one, else the best looking one, so it always ends
      let pick=cur,best=-Infinity;for(let i=next[cur],k=0;k<left;i=next[i],k++){const c=cross(prev[i],i,next[i]);if(Math.abs(c)<=1e-12){pick=i;best=Infinity;break;}if(c>best){best=c;pick=i;}}
      const nx=next[pick];clip(pick);left--;cur=nx;fails=0;
    }
  }
  out.push([ring[prev[cur]],ring[cur],ring[next[cur]]]);
  return out;
}
const kitInside=(pts,ids,x,y)=>{let r=false;for(let i=0,j=ids.length-1;i<ids.length;j=i++){const a=pts[ids[i]],b=pts[ids[j]];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r;}return r;};
// join each hole to the outer ring by a bridge from its rightmost point to a point of the ring it can see to the right
function kitBridge(pts,outer,holes){
  const ring=outer.slice();
  const order=holes.map(h=>{let m=0;for(let i=1;i<h.length;i++)if(pts[h[i]][0]>pts[h[m]][0])m=i;return {h,m};}).sort((a,b)=>pts[b.h[b.m]][0]-pts[a.h[a.m]][0]);
  for(const {h,m} of order){
    const M=pts[h[m]],mx=M[0],my=M[1];
    let best=Infinity,at=-1;
    for(let i=0;i<ring.length;i++){
      const a=pts[ring[i]],b=pts[ring[(i+1)%ring.length]];
      if((a[1]<=my&&b[1]>=my||a[1]>=my&&b[1]<=my)&&a[1]!==b[1]){
        const x=a[0]+(my-a[1])*(b[0]-a[0])/(b[1]-a[1]);
        if(x>=mx&&x<best){best=x;at=a[0]>b[0]?i:(i+1)%ring.length;}
      }
    }
    if(at<0){let d=Infinity;for(let i=0;i<ring.length;i++){const q=pts[ring[i]],e=Math.hypot(q[0]-mx,q[1]-my);if(e<d){d=e;at=i;}}}
    else{
      // a point of the ring inside the triangle (M, hit, end) blocks the way: the one at the smallest angle sees M
      const P=pts[ring[at]],I=[best,my];let ang=Infinity,bl=Infinity;
      const side=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
      for(let i=0;i<ring.length;i++){
        const q=pts[ring[i]];if(q===P||q[0]<mx)continue;
        const s1=side(M,I,q),s2=side(I,P,q),s3=side(P,M,q);
        if((s1>=0&&s2>=0&&s3>=0)||(s1<=0&&s2<=0&&s3<=0)){
          const dx=q[0]-mx,dy=Math.abs(q[1]-my),t=Math.atan2(dy,dx),dist=dx*dx+dy*dy;
          if(t<ang||(t===ang&&dist<bl)){ang=t;bl=dist;at=i;}
        }
      }
    }
    const around=[];for(let k=0;k<h.length;k++)around.push(h[(m+k)%h.length]);
    ring.splice(at+1,0,...around,h[m],ring[at]);
  }
  return ring;
}
// A tile as a stand-up solid in a frame with y up. loops: millimetres, y down, already shrunk; hole[i]: loop i is a hole.
// Returns {pts, top (id triples, counter-clockwise: facing up), walls (a ring of ids per loop, material on its left)}.
function kitSolid(loops,hole){
  const pts=[],L=[];
  loops.forEach((l,i)=>{
    let ids=l.map(p=>{pts.push([p[0],-p[1]]);return pts.length-1;});
    const a=kitArea(ids.map(k=>pts[k])),want=hole[i]?-1:1;
    if(a*want<0)ids=ids.reverse();
    L.push({ids,hole:hole[i],a:Math.abs(a)});
  });
  const outers=L.filter(x=>!x.hole),holes=L.filter(x=>x.hole),own=outers.map(()=>[]);
  for(const h of holes){
    const p=pts[h.ids[0]];let k=-1;
    outers.forEach((o,i)=>{if(kitInside(pts,o.ids,p[0],p[1])&&(k<0||o.a<outers[k].a))k=i;});
    if(k<0)k=outers.reduce((b,o,i)=>o.a>outers[b].a?i:b,0);
    own[k].push(h.ids);
  }
  const top=[];
  outers.forEach((o,i)=>{for(const t of kitEars(pts,kitBridge(pts,o.ids,own[i])))top.push(t);});
  return {pts,top,walls:L.map(x=>x.ids)};
}

// ----- the layout
// Each tile kind in millimetres (copy map = identity): loops, which are holes, centre of its outline, box of its outer loops
function kitBases(lin){
  return shapes().map(loops=>{
    const ls=loops.map(l=>l.pts.map(p=>ap(lin,p[0],p[1]))).filter(l=>l.length>2);
    if(!ls.length)return null;
    const ar=ls.map(kitArea);let big=0;ar.forEach((a,i)=>{if(Math.abs(a)>Math.abs(ar[big]))big=i;});
    const sg=Math.sign(ar[big])||1,hole=ar.map(a=>a*sg<0),outer=ls.map((_,i)=>i).filter(i=>!hole[i]);
    const l=ls[big],n=l.length;let cx=0,cy=0;
    for(let i=0;i<n;i++){const p=l[i],q=l[(i+1)%n],c=p[0]*q[1]-q[0]*p[1];cx+=(p[0]+q[0])*c;cy+=(p[1]+q[1])*c;}
    const A6=6*ar[big];
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(const i of outer)for(const p of ls[i]){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
    return {loops:ls,hole,outer,cx:cx/A6,cy:cy/A6,area:Math.abs(ar[big]),box:[x0,y0,x1,y1]};
  });
}
// a true inverse of any plane map (the shared inv() is for moves that keep sizes)
const kitInv=g=>{const det=g[0]*g[3]-g[1]*g[2],a=g[3]/det,b=-g[1]/det,c=-g[2]/det,d=g[0]/det;return [a,b,c,d,-(a*g[4]+c*g[5]),-(b*g[4]+d*g[5])];};
const kitMap=(R,loops)=>loops.map(l=>l.map(p=>ap(R,p[0],p[1])));
// the pattern's settings that change the layout
function kitKey(){
  const [W,H]=kitSize();
  return [kitMode,W,H,val('mm'),val('rot'),val('angle'),val('stretch'),$('sym').value,S.count,G.W,G.H,val('kitGap'),val('kitClear'),MONO.join(),nightOn()].join('|');
}
function kitLayout(){
  const sh=shapes(),key=kitKey();
  if(kitMemo&&kitMemo.sh===sh&&kitMemo.key===key)return kitMemo.L;
  const [SW,SH]=kitSize(),d3=kitMode==='3d',gap=val('kitGap'),clr=val('kitClear'),m=KIT_MARGIN;
  const mb=basis(val('rot')),k=val('mm')/S.N,lin=[mb.a*k,mb.b*k,mb.c*k,mb.d*k,0,0],linInv=kitInv(lin);
  const bases=kitBases(lin),real=bases.filter(Boolean);
  const L={W:SW,H:SH,mode:kitMode,pieces:[],counts:bases.map(()=>0),bases,lin,clear:d3?clr:0,height:val('depth')};
  if(real.length){
    const C=[SW/2,SH/2],uW=ap(lin,G.W,0),uH=ap(lin,0,G.H);
    const typical=Math.sqrt(real.reduce((a,b)=>a+b.area,0)/real.length),spread=d3?1+gap/typical:1;
    const e0=C[0]-(uW[0]+uH[0])/2,f0=C[1]-(uW[1]+uH[1])/2,lo=[m,m],hi=[SW-m,SH-m];
    let best=null;
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const M={a:lin[0],b:lin[1],c:lin[2],d:lin[3],e:e0+uW[0]*i/6+uH[0]*j/6,f:f0+uW[1]*i/6+uH[1]*j/6},found=[];
      for(const {s,g} of instances(M,SW,SH)){
        const b=bases[s];if(!b)continue;
        const R=comp([M.a,M.b,M.c,M.d,M.e,M.f],g).slice(),Rf=comp(R,linInv),cm=ap(Rf,b.cx,b.cy),dx=(cm[0]-C[0])*(spread-1),dy=(cm[1]-C[1])*(spread-1);
        // corners of the tile's box give a box that holds the real one: quick yes, quick no, else measure
        let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
        for(const [px,py] of [[b.box[0],b.box[1]],[b.box[2],b.box[1]],[b.box[0],b.box[3]],[b.box[2],b.box[3]]]){const q=ap(Rf,px,py);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
        x0+=dx;x1+=dx;y0+=dy;y1+=dy;
        if(x1<lo[0]||x0>hi[0]||y1<lo[1]||y0>hi[1])continue;
        if(!(x0>=lo[0]&&x1<=hi[0]&&y0>=lo[1]&&y1<=hi[1])){
          x0=y0=Infinity;x1=y1=-Infinity;
          for(const li of b.outer)for(const p of b.loops[li]){const q=ap(Rf,p[0],p[1]),qx=q[0]+dx,qy=q[1]+dy;if(qx<x0)x0=qx;if(qx>x1)x1=qx;if(qy<y0)y0=qy;if(qy>y1)y1=qy;}
          if(!(x0>=lo[0]&&x1<=hi[0]&&y0>=lo[1]&&y1<=hi[1]))continue;
        }
        found.push({s,g,R:[Rf[0],Rf[1],Rf[2],Rf[3],Rf[4]+dx,Rf[5]+dy]});
      }
      if(!best||found.length>best.length)best=found;
    }
    for(const c of best){
      const b=bases[c.s],rigid=Math.abs(Math.abs(c.R[0]*c.R[3]-c.R[1]*c.R[2])-1)<1e-6;
      let loops=kitMap(c.R,b.loops),R=c.R;
      if(d3&&clr>0){
        if(rigid){loops=kitMap(R,kitInsetBase(L,c.s));}
        else{loops=loops.map((l,i)=>insetLoop(l,clr,b.hole[i]));R=[1,0,0,1,0,0];c.flat=true;}   // not a plain move: shrunk where it lies
      }
      L.pieces.push({s:c.s,g:c.g,R,loops,hole:b.hole,rigid:!c.flat,colour:colour(c.s,c.g)});
      L.counts[c.s]++;
    }
  }
  if(d3&&L.pieces.length>1&&kitClash(L.pieces))kitPack(L,gap);   // tiles that interlock cannot be pulled apart in place: lay them out in rows
  kitMemo={sh,key,L};
  return L;
}
// Do any two pieces overlap? A point of one lying inside the other (checked both ways, for the points in the shared box)
const kitBox=p=>{let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;for(const l of p.loops)for(const q of l){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}return [x0,y0,x1,y1];};
function kitHas(p,x,y){
  let r=false;
  for(const l of p.loops)for(let i=0,j=l.length-1;i<l.length;j=i++){const a=l[i],b=l[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r;}
  return r;
}
function kitClash(pieces){
  const boxes=pieces.map(kitBox);
  for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++){
    const a=boxes[i],b=boxes[j],x0=Math.max(a[0],b[0]),y0=Math.max(a[1],b[1]),x1=Math.min(a[2],b[2]),y1=Math.min(a[3],b[3]);
    if(x0>=x1||y0>=y1)continue;
    for(const [u,v] of [[pieces[i],pieces[j]],[pieces[j],pieces[i]]])
      for(const l of u.loops)for(const q of l)if(q[0]>x0&&q[0]<x1&&q[1]>y0&&q[1]<y1&&kitHas(v,q[0],q[1]))return true;
  }
  return false;
}
// rows, left to right then down, boxes a gap apart, the two kinds of a pair taken in turn; what does not fit is left out
function kitPack(L,gap){
  const by=L.counts.map(()=>[]);for(const p of L.pieces)by[p.s].push(p);
  const order=[];for(let i=0;order.length<L.pieces.length;i++)for(const list of by)if(list[i])order.push(list[i]);
  const m=KIT_MARGIN,right=L.W-m,bottom=L.H-m,kept=[];let x=m,y=m,row=0;
  for(const p of order){
    const b=kitBox(p),w=b[2]-b[0],h=b[3]-b[1];
    if(x>m&&x+w>right){x=m;y+=row+gap;row=0;}
    if(x+w>right||y+h>bottom)continue;
    const dx=x-b[0],dy=y-b[1];
    p.loops=p.loops.map(l=>l.map(q=>[q[0]+dx,q[1]+dy]));
    if(p.rigid){p.R=p.R.slice();p.R[4]+=dx;p.R[5]+=dy;}
    kept.push(p);x+=w+gap;row=Math.max(row,h);
  }
  L.pieces=kept;L.counts=L.counts.map(()=>0);for(const p of kept)L.counts[p.s]++;L.packed=true;
}
// the shrunk outline of a tile kind in its own frame (made once)
function kitInsetBase(L,s){
  const b=L.bases[s];
  return b.inset||(b.inset=b.loops.map((l,i)=>insetLoop(l,L.clear,b.hole[i])));
}

// ----- laser: one SVG, shared edges cut once
function kitCutPaths(L){
  const grid=new Map(),cellKey=(i,j)=>(i+20000)*40000+(j+20000);
  const near=(x,y)=>{
    const ci=Math.floor(x),cj=Math.floor(y);
    for(let di=-1;di<=1;di++)for(let dj=-1;dj<=1;dj++){
      const list=grid.get(cellKey(ci+di,cj+dj));if(!list)continue;
      for(const [ax,ay,bx,by] of list){
        const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy,t=l2?Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)):0;
        if(Math.hypot(x-ax-t*dx,y-ay-t*dy)<=0.02)return true;
      }
    }
    return false;
  };
  const add=(a,b)=>{
    const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/0.5)),seen=new Set(),seg=[a[0],a[1],b[0],b[1]];
    for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n,kk=cellKey(Math.floor(x),Math.floor(y));
      if(seen.has(kk))continue;seen.add(kk);let l=grid.get(kk);if(!l)grid.set(kk,l=[]);l.push(seg);}
  };
  const out=[];
  for(const pc of L.pieces)for(const l of pc.loops){
    const n=l.length,keep=[];let skipped=-1;
    for(let i=0;i<n;i++){
      const a=l[i],b=l[(i+1)%n];
      if(a[0]===b[0]&&a[1]===b[1]){keep.push(false);continue;}
      const dup=near((a[0]+b[0])/2,(a[1]+b[1])/2);
      keep.push(!dup);if(dup&&skipped<0)skipped=i;
    }
    // runs of kept sides become one line each; start just after a skipped side so a run is not cut in two
    const from=skipped<0?0:(skipped+1)%n;let cur=null;
    for(let t=0;t<n;t++){
      const i=(from+t)%n,a=l[i],b=l[(i+1)%n];
      if(keep[i]){if(!cur)cur=[a];cur.push(b);add(a,b);}
      else if(cur){out.push(cur);cur=null;}
    }
    if(cur){out.push(cur);if(skipped<0)out[out.length-1].closed=true;}
  }
  return out.map(p=>'M'+p.map(q=>f3(q[0])+' '+f3(q[1])).join('L')+(p.closed?'Z':''));
}
function kitSvg(L,o={}){
  const W=f3(L.W),H=f3(L.H),pre=o.preview;
  let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}">`;
  if(L.mode==='3d')s+=`<rect x="0" y="0" width="${W}" height="${H}" fill="#f4f1ea" stroke="#999" stroke-width="0.5"><title>Printer bed</title></rect>`;
  else s+=`<rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="#0000ff" stroke-width="${pre?0.5:0.1}"><title>Sheet edge, do not cut</title></rect>`;
  if(o.colours||L.mode==='3d')s+=`<g id="colours" stroke="none">`+L.pieces.map(p=>`<path d="${dPath(p.loops)}" fill="${p.colour}" fill-rule="evenodd"${L.mode==='3d'?' stroke="#15161c" stroke-width="0.3"':''}/>`).join('')+'</g>';
  if(L.mode!=='3d')s+=`<g id="cut" fill="none" stroke="#ff0000" stroke-width="${pre?0.3:0.01}">`+kitCutPaths(L).map(d=>`<path d="${d}"/>`).join('')+'</g>';
  return s+'</svg>';
}

// ----- 3D: solids and files
// the pieces as indexed meshes, one per tile colour: [{colour, v:[x,y,z,...], t:[i,j,k,...]}]. y is flipped so the print is not a mirror image.
function kitMeshes(L){
  const h=L.height,groups=new Map(),cache=new Map();
  for(const p of L.pieces){
    let g=groups.get(p.colour);if(!g)groups.set(p.colour,g={colour:p.colour,v:[],t:[]});
    // rigid pieces reuse the solid of their tile kind; the others were shrunk where they lie
    let sol;
    if(p.rigid){sol=cache.get(p.s);if(!sol)cache.set(p.s,sol=kitSolid(L.clear>0?kitInsetBase(L,p.s):L.bases[p.s].loops.map(l=>kitClean(l)),L.bases[p.s].hole));}
    else sol=kitSolid(p.loops,p.hole);
    const R=p.R,flip=R[0]*R[3]-R[1]*R[2]<0,n=sol.pts.length,o=g.v.length/3;
    for(const z of [h,0])for(const q of sol.pts){const r=ap(R,q[0],-q[1]);g.v.push(r[0],L.H-r[1],z);}
    const T=(a,b,c)=>flip?g.t.push(a+o,c+o,b+o):g.t.push(a+o,b+o,c+o);
    for(const [a,b,c] of sol.top){T(a,b,c);T(a+n,c+n,b+n);}
    for(const w of sol.walls)for(let i=0;i<w.length;i++){
      const a=w[i],b=w[(i+1)%w.length];
      T(a+n,b+n,b);T(a+n,b,a);
    }
  }
  return [...groups.values()];
}
function kitTris(meshes){
  const out=[];
  for(const m of meshes)for(let i=0;i<m.t.length;i+=3){const P=j=>[m.v[3*m.t[j]],m.v[3*m.t[j]+1],m.v[3*m.t[j]+2]];out.push([P(i),P(i+1),P(i+2)]);}
  return out;
}
function kit3mf(meshes){
  const up=c=>c.toUpperCase(),enc=new TextEncoder();
  let x=`<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">\n<metadata name="Title">Monotile print kit</metadata>\n<resources>\n<basematerials id="1">`;
  meshes.forEach((m,i)=>{x+=`<base name="Colour ${i+1}" displaycolor="${up(m.colour)}FF"/>`;});
  x+='</basematerials>\n';
  meshes.forEach((m,i)=>{
    const r=v=>+v.toFixed(4),vs=[];
    for(let j=0;j<m.v.length;j+=3)vs.push(`<vertex x="${r(m.v[j])}" y="${r(m.v[j+1])}" z="${r(m.v[j+2])}"/>`);
    const ts=[];for(let j=0;j<m.t.length;j+=3)ts.push(`<triangle v1="${m.t[j]}" v2="${m.t[j+1]}" v3="${m.t[j+2]}"/>`);
    x+=`<object id="${i+2}" type="model" name="Colour ${i+1} (${m.colour})" pid="1" pindex="${i}"><mesh><vertices>${vs.join('')}</vertices><triangles>${ts.join('')}</triangles></mesh></object>\n`;
  });
  x+='</resources>\n<build>'+meshes.map((_,i)=>`<item objectid="${i+2}"/>`).join('')+'</build>\n</model>\n';
  const types='<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>',
    rels='<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>';
  return zipMany([['[Content_Types].xml',enc.encode(types)],['_rels/.rels',enc.encode(rels)],['3D/3dmodel.model',enc.encode(x)]]);
}

// ----- preview, notes and saving
const kitWord=L=>L.mode==='3d'?'bed':'sheet';
function kitInfo(L){
  const n=L.pieces.length,names=G.fixed?` (${[0,1,2].map(sh=>`${L.counts.reduce((t,c,s)=>t+(G.kinds[s].shape===sh?c:0),0)} ${['12-gons','hexagons','squares'][sh]}`).join(', ')})`
    :L.counts.length>1?` (${L.counts.map((c,s)=>`${c} of tile ${'AB'[s]}`).join(', ')})`:'';
  return `${n} tile${n===1?'':'s'} on a ${L.W} x ${L.H} mm ${kitWord(L)}${L.counts.length>1?names:''}`;
}
function kitPreview(){
  const L=kitLayout(),maker=[];kitNone=!L.pieces.length;
  const t=L.bases.filter(Boolean).flatMap(b=>b.loops.map(thinnest)).filter(v=>v!==null);
  if(kitNone)maker.push(['No whole tile fits: make the tiles smaller or the sheet bigger.',true]);
  else{
    if(t.length){
      const m=Math.min(...t),eff=L.mode==='3d'?m-2*L.clear:m,bad=L.mode==='3d'&&eff<THIN_MM;
      maker.push([`Thinnest part: about ${eff.toFixed(1)} mm`+(bad?`. Under ${THIN_MM} mm may break or not print: make the tiles bigger.`:''),bad]);
    }
    if(L.packed)maker.push(['These tiles interlock too much to spread apart where they are, so they are laid out in rows instead.',false]);
    if(L.mode==='laser')maker.push(['Blue is the sheet edge (do not cut). Red is the cut: each shared edge once.',false]);
    else maker.push([kitFile==='3mf'?'One part for each tile colour, so a multi-colour printer can use them.':'Every tile in one colour.',false]);
  }
  return {svg:kitSvg(L,{colours:true,preview:true}),info:kitNone?`No tiles on a ${L.W} x ${L.H} mm ${kitWord(L)}`:kitInfo(L),maker};
}
function kitGo(){
  $('xDone').textContent='Building the kit…';
  setTimeout(()=>{
    try{
      const L=kitLayout(),name=`monotile-kit-${L.W}x${L.H}`;
      if(!L.pieces.length){xNote('No whole tile fits: make the tiles smaller or the sheet bigger.');return;}
      if(L.mode==='laser')save(name+'.svg',kitSvg(L,{colours:$('kitColour').checked}));
      else if(kitFile==='3mf')save(name+'.3mf',kit3mf(kitMeshes(L)));
      else save(name+'.zip',zip(name+'.stl',stl(kitTris(kitMeshes(L)))));
    }catch(e){say('Could not build the kit: '+(e&&e.message));xNote('Could not build the kit: '+(e&&e.message));}
  },30);
}
