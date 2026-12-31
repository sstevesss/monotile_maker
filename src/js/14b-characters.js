// ---------- characters (Explore, I6): eight ways to take the tile's edge further ----------
// Each character redraws every side of the tile as a curve (11c): the side as it is now, with bites, waves, teeth, spikes
// or arms laid along it. A side and its partner are one line, so the copies fit; a side with a half turn in its middle is
// made from its first half; a side on a mirror stays straight. The result is tried as Curves tries a drag (no overlaps, every
// cell in exactly one copy, tiles in one piece), and made gentler until it passes. Stretch is the odd one out: it deals the
// cells out again, by a distance that reaches further one way than the other.
const CHARACTERS={
  Pebble:'Worn smooth, like a stone from a river',Cushion:'Every edge puffs out or curves in',Ribbon:'One long flowing wave',
  Cookie:'Round bites, and the knobs that fill them',Stretch:'Pulled out long and thin',Octopus:'Long arms with round ends',
  Zigzag:'Even teeth all the way round',Hedgehog:'Sharp spikes, far apart'};
const SOFT_SIDE=350;   // how many times a side of 96 pieces is evened out under a surprise's character
function seeded(n){let s=Math.imul(n|0,2654435761)^0x5bd1e995;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// the side of a square with the tile's area, where a cell edge is one unit long
function tileSize(){const b=basis(0);return Math.sqrt(G.K/S.count*GRID.cellArea*Math.abs(b.a*b.d-b.b*b.c));}
// a line as n+1 points evenly spaced along it
function evenly(d,n){
  const u=[0];for(let i=1;i<d.length;i++)u.push(u[i-1]+Math.hypot(d[i][0]-d[i-1][0],d[i][1]-d[i-1][1]));
  const L=u[u.length-1]||1e-9,out=[];let k=0;
  for(let i=0;i<=n;i++){const t=L*i/n;while(k<d.length-2&&u[k+1]<t)k++;const w=u[k+1]-u[k]||1;out.push(lerp(d[k],d[k+1],Math.min(1,Math.max(0,(t-u[k])/w))));}
  return [out,L];
}
// One side (or its first half) as runs of points, each run a smooth curve or (2 points) a straight line; sharp where runs meet.
// d: the side now, U: the tile's size, k: strength 0-1, close: follow the side as it is, unsmoothed, R: random numbers, the same ones whatever the strength
// soft (Surprise me, 18b): every character is laid on a well smoothed side, so random changes leave no hooks under it
function characterRuns(name,d,U,k,R,half,close,well){
  const n=96,[raw,L]=evenly(d,n),ends=t=>Math.min(1,t/0.06,(1-t)/0.06);
  const base=smoothRun(raw,well?Math.max(SOFT_SIDE,name==='Pebble'?Math.round(400*k):0):name==='Pebble'?Math.round(400*k):name==='Cushion'||name==='Ribbon'?Math.round(60*k):close?0:6),soft=smoothRun(base,60);
  // the place x along the side (0-1) and h out from it
  const at=(x,h)=>{
    if(well){const e=Math.max(0,Math.min(1,(half?x:Math.min(x,1-x))/0.22));h*=e*e*(3-2*e);}   // (the side leaves its corners as it was: two decorated sides there made needles)
    const f=Math.min(n-1e-9,Math.max(0,x*n)),i=Math.floor(f),p=lerp(base[i],base[i+1],f-i),a=soft[Math.max(0,i-2)],b=soft[Math.min(n,i+3)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    return [p[0]+(b[1]-a[1])/l*h,p[1]-(b[0]-a[0])/l*h];
  };
  const run=(x0,x1,f,m)=>{const c=Math.max(4,m||Math.ceil((x1-x0)*n));return Array.from({length:c+1},(_,i)=>{const x=x0+(x1-x0)*i/c;return at(x,f?f(x):0);});};
  const sg=R()<0.5?-1:1,size=Math.min(L,U),many=(gap,most,least)=>Math.max(least||1,Math.min(most,Math.round(L/(gap*U))));
  if(name==='Pebble'){const a=(R()<0.5?-1:1)*(0.03+0.05*R()),b=(R()-0.5)*0.1;return [run(0,1,x=>k*size*(a*Math.sin(Math.PI*x)+b*Math.sin(2*Math.PI*x)))];}
  if(name==='Cushion')return [run(0,1,x=>sg*k*0.24*size*Math.sin(Math.PI*x))];
  if(name==='Ribbon'){const w=many(half?0.6:1.1,3);return [run(0,1,x=>sg*k*0.2*Math.min(L/w,U)*Math.sin(2*Math.PI*w*x)*(1+0.25*Math.sin(Math.PI*x)))];}
  if(name==='Cookie'){
    const w=many(0.3,half?3:6),out=[],flip=R()<0.5;let x=0;
    for(let i=0;i<w;i++){
      const c=(i+0.5)/w+(R()-0.5)*0.12/w,r=L/w*(0.27+R()*0.1),h=r*k*1.5,s=(i%2===0)===flip?-1:1,x0=c-r/L,x1=c+r/L;
      // the round part: the circle through both ends and the top
      const rad=(r*r+h*h)/(2*h||1e-9),a0=Math.atan2(rad-h,r),arc=[];
      for(let j=0;j<=20;j++){const a=Math.PI+a0-(Math.PI+2*a0)*j/20;arc.push(at(c+rad*Math.cos(a)/L,s*(h-rad+rad*Math.sin(a))));}
      out.push([at(x,0),...run(x,x0).slice(1,-1),arc[0]],arc);x=x1;
    }
    out.push(run(x,1));return out;
  }
  if(name==='Zigzag'){
    const w=many(0.17,half?5:11,half?1:3),h=k*0.19*Math.min(U,L*2.2),v=[at(0,0)];
    for(let i=0;i<w;i++)v.push(at((i+0.5)/w,(i%2?-1:1)*sg*h*(i===0||i===w-1&&!half?0.6:1)));v.push(at(1,0));
    return v.slice(1).map((q,i)=>[v[i],q]);
  }
  if(name==='Hedgehog'){
    const w=many(0.27,half?2:5),out=[];let x=0,p=at(0,0);
    for(let i=0;i<w;i++){
      const c=(i+0.5)/w+(R()-0.5)*0.35/w,b=Math.min(0.3/w,0.045*U/L),h=(R()<0.5?-1:1)*k*(0.24+0.2*R())*Math.min(U,L*1.6),lean=(R()-0.5)*0.12*U/L*k;
      const a=at(c-b,0),z=at(c+b,0);out.push([p,...run(x,c-b).slice(1,-1),a],[a,at(c+lean,h)],[at(c+lean,h),z]);x=c+b;p=z;
    }
    out.push(run(x,1));return out;
  }
  // Octopus: each arm goes out, round its end and back, bending a little
  const w=many(0.55,half?1:3),out=[];let x=0;
  for(let i=0;i<w;i++){
    const c=(i+0.5)/w+(R()-0.5)*0.2/w,s=(i%2?-1:1)*sg,h=k*(0.42+0.16*R())*Math.min(U,L*1.1),r=well?Math.min(0.11*U,0.26*L/w):Math.min(0.085*U,0.22*L/w),bend=(R()-0.5)*0.5*h;
    const line=y=>bend*y*y/(h*h||1),pts=[];
    out.push(...run(x,Math.max(x+0.01,c-1.9*r/L)));
    for(let j=1;j<=10;j++){const y=(h-r)*j/10;pts.push([-r*(1+0.5*Math.pow(1-j/10,3)),y]);}
    for(let j=1;j<10;j++){const a=Math.PI-Math.PI*j/10;pts.push([r*Math.cos(a),h-r+r*Math.sin(a)]);}
    for(let j=10;j>=1;j--){const y=(h-r)*j/10;pts.push([r*(1+0.5*Math.pow(1-j/10,3)),y]);}
    for(const [a,y] of pts)out.push(at(c+(a+line(y))/L,s*Math.max(0,y)));
    x=Math.min(0.99,c+1.9*r/L);
  }
  out.push(...run(x,1));return [out];
}
// the whole tile in a character: a curve to try, or null
function characterCurve(cur,name,k,seed,close,well){
  const B=curveMetric(),flat=curveFlats(cur),U=tileSize(),P=[],sm=[],tol=close?0.06:Math.max(0.12,S.N/400);
  cur.sd.forEach(([s,b,g,rev],i)=>{
    if(P[i])return;
    const d=flat[i].pts,a=d[0],z=d[d.length-1],R=seeded(seed*131+i*17);
    if(b===i&&!rev){P[i]=bezLine(a,z);sm[i]=[false,false];return;}   // on a mirror
    const half=b===i;let use=d;
    if(half){const c=lerp(a,z,0.5);let m=1,best=Infinity;d.forEach((p,j)=>{const e=(p[0]-c[0])**2+(p[1]-c[1])**2;if(j&&e<best){best=e;m=j;}});use=d.slice(0,m).concat([c]);}
    const runs=characterRuns(name,use.map(B.to),U,k,R,half,close,well),most=half?(CURVE_MAX-1)>>1:CURVE_MAX-1;
    const lines=runs.filter(r=>r.length<4).length,each=Math.max(1,Math.floor((most-lines)/Math.max(1,runs.length-lines)));
    let p=[use[0].slice()],f=[false];
    for(const r of runs){const c=bezFit(r,tol,each).map(B.from);p.push(...c.slice(1));for(let j=3;j<c.length;j+=3)f.push(j<c.length-1);}
    p[p.length-1]=use[use.length-1].slice();
    if(half){f[f.length-1]=true;f=f.concat(f.slice(0,-1).reverse());p=p.concat(p.slice(0,-1).reverse().map(q=>ap(g,q[0],q[1])));}
    P[i]=p;sm[i]=f;f[0]=f[f.length-1]=false;
    if(!half){P[b]=(rev?p.slice().reverse():p).map(q=>ap(g,q[0],q[1]));sm[b]=rev?f.slice().reverse():f;}
  });
  return {P,sm,sd:cur.sd,lp:cur.lp};
}
// Deal the cells out again by a distance that counts for less along one direction, so the tiles come out long. Twelve
// directions are tried; the seed picks one of the longest. Returns cells, or null.
function stretchedCells(k,seed){
  // (cells further off than far are never the nearest, however much the distance is stretched)
  const B=basis(0),e=1+1.1*k,tries=[],near=[],far=(3.5*tileSize())**2*S.count;
  const mid=Array.from({length:S.count},(_,s)=>{const c=tilePixels(s).map(p=>GRID.centre(...p));return [0,1].map(i=>c.reduce((t,p)=>t+p[i],0)/c.length);});
  for(let j=0;j<G.K;j++)for(const op of G.ops){const p=ap(op,...G.centres[j]);
    for(let s=0;s<S.count;s++){const m0=Math.round((mid[s][0]-p[0])/G.W),n0=Math.round((mid[s][1]-p[1])/G.H);
      for(let m=m0-1;m<=m0+1;m++)for(let n=n0-1;n<=n0+1;n++){
      const x=p[0]+m*G.W,y=p[1]+n*G.H,u=x-mid[s][0],v=y-mid[s][1],X=B.a*u+B.c*v,Y=B.b*u+B.d*v;if(X*X+Y*Y<far)near.push([j,s,x,y,X,Y]);}}}
  for(let q=0;q<12;q++){
    const a=(q+0.5)*Math.PI/12,c=Math.cos(a),d=Math.sin(a),best=Array.from({length:S.count},()=>new Float64Array(G.K).fill(Infinity)),who=best.map(()=>new Int32Array(G.K));
    near.forEach(([j,s,,,u,v],i)=>{const l=(u*c+v*d)/e,w=(v*c-u*d)*e,t=l*l+w*w;if(t<best[s][j]-1e-9){best[s][j]=t;who[s][j]=i;}});
    const gap=S.count===2?[...best[0]].map((t,j)=>t-best[1][j]).sort((x,y)=>x-y)[Math.min(G.K-1,Math.floor(S.s.filter(v=>!v).length))]:0;
    let uu=0,uv=0,vv=0;const pick=Array.from({length:G.K},(_,j)=>{const s=S.count===2&&best[0][j]-best[1][j]>=gap?1:0,i=who[s][j],[,,,,u,v]=near[i];uu+=u*u;uv+=u*v;vv+=v*v;return i;});
    const t=(uu+vv)/2,r=Math.sqrt(Math.max(0,((uu-vv)/2)**2+uv*uv));tries.push({pick,long:Math.sqrt((t+r)/Math.max(1e-9,t-r))});
  }
  tries.sort((x,y)=>y.long-x.long);const first=seed%4;
  for(let i=0;i<4;i++){
    const l=tries[(first+i)%4].pick,o=copy(S);
    l.forEach((i,j)=>{const [,s,x,y]=near[i];S.s[j]=s;S.h[j]=inv(lookup(...GRID.cellAt(x,y)).g);});S.curve=null;cache=null;
    const ok=[...Array(S.count).keys()].every(s=>S.s.includes(s))&&(whole()||tidy()),r=ok&&{s:S.s,h:S.h};
    S.s=o.s;S.h=o.h;S.curve=o.curve;cache=null;if(r)return r;
  }
  return null;
}
// A character redraws the tile's edge, so the painting stays where it is in the pattern and the edge changes round it (carrying
// it along, as smoothing does, blew marks up or shrank them where arms grow out). Only a bucket fill follows: what a tile gains
// takes the fill of the nearest part of the tile as it was. oldSh: the outlines before; S: the tile now
function artStays(art,oldSh){
  const B=Bm(),Bi=invA(B),maps=[],now=shapes();
  // per tile kind, a picture of the tile in pixels: for each one of the new tile, the nearest one of the old
  const mapOf=s=>{
    if(maps[s])return maps[s];
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(const sh of [oldSh,now])for(const l of sh[s])for(const p of l.pts){const x=B[0]*p[0]+B[2]*p[1],y=B[1]*p[0]+B[3]*p[1];x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
    x0--;y0--;const k=Math.min(16,900/Math.max(x1-x0+1,y1-y0+1)),W=Math.ceil((x1-x0+1)*k),H=Math.ceil((y1-y0+1)*k),c=document.createElement('canvas');c.width=W;c.height=H;
    const x=c.getContext('2d',{willReadFrequently:true});
    const bits=draw=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.setTransform(k,0,0,k,-x0*k,-y0*k);x.transform(...B,0,0);draw();const d=x.getImageData(0,0,W,H).data,o=new Uint8Array(W*H);for(let i=0;i<o.length;i++)o[i]=d[4*i+3]>127?1:0;return o;};
    const was=bits(()=>x.fill(pathOf(oldSh[s].map(l=>l.pts)))),is=bits(()=>x.fill(pathOf(now[s].map(l=>l.pts)))),src=new Int32Array(W*H).fill(-1);
    // (spread outwards from the old tile, and two pixels past the new one, so a fill meets the outline without a gap)
    // what lies under a mark is no guide to the fill round it: those spots take theirs from beside the mark as well
    const fills=art.filter(r=>r.s===s&&r.g.k==='fill'),marks=art.filter(r=>r.s===s&&r.g.k!=='fill'&&!r.g.e);
    const full=fills.length&&bits(()=>{for(const r of fills){x.save();x.transform(...r.T);x.fill(pathOf(r.g.loops.map(l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push([l[i],l[i+1]]);return o;})),'evenodd');x.restore();}});
    let under=null;if(full&&marks.length){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);x.setTransform(k,0,0,k,-x0*k,-y0*k);drawRun(x,marks,0,marks.length,s,B);
      const d=x.getImageData(0,0,W,H).data;under=i=>!full[i]&&(d[4*i+3]>0||d[4*i+7]>0||d[4*i-1]>0||d[4*(i+W)+3]>0||d[4*(i-W)+3]>0);}
    let q=[];for(let i=0;i<src.length;i++)if(was[i]&&!(under&&under(i))){src[i]=i;q.push(i);}
    let past=new Uint8Array(W*H);
    while(q.length){const next=[];for(const i of q){const X=i%W;for(const n of [X?i-1:-1,X<W-1?i+1:-1,i-W,i+W])if(n>=0&&n<src.length&&src[n]<0){const p=is[n]?0:past[i]+1;if(p>2&&!is[n]&&!was[n])continue;past[n]=p;src[n]=src[i];next.push(n);}}q=next;}
    return maps[s]={k,x0,y0,W,H,bits,was,is,src,c,x};
  };
  const bucket=(r,at)=>{
    const m=mapOf(r.s),{W,k}=m,T=r.T,loops=r.g.loops.map(l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push(ap(T,l[i],l[i+1]));return o;});
    const F=m.bits(()=>m.x.fill(pathOf(loops),'evenodd')),R=new Uint8Array(F.length);let more=false;
    for(let i=0;i<R.length;i++){if(m.was[i])R[i]=F[i];else if(m.src[i]>=0&&F[m.src[i]]){R[i]=1;if(m.is[i]&&!F[i])more=true;}}
    if(!more)return r.g; // it gained nothing: the tile trims it
    // it stays clear of marks made before it, as it did when it was poured
    const first=[],seen=new Set();for(let i=0;i<at;i++){const g=art[i].g;if(g.k!=='fill'&&!g.e&&!seen.has(g)){seen.add(g);for(const q of recordsFor(g))if(q.s===r.s)first.push(q);}}
    if(first.length){const x=m.x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,m.H);x.setTransform(k,0,0,k,-m.x0*k,-m.y0*k);drawRun(x,first,0,first.length,r.s,B);
      const d=x.getImageData(0,0,W,m.H).data;for(let i=0;i<R.length;i++)if(!m.was[i]&&d[4*i+3]>200)R[i]=0;}
    const Ti=inv(T),out=traceRegion(R,W,m.H).map(l=>{const o=[];for(let i=0;i<l.length;i+=2){const bx=m.x0+(l[i]+0.5)/k,by=m.y0+(l[i+1]+0.5)/k,q=ap(Ti,Bi[0]*bx+Bi[2]*by,Bi[1]*bx+Bi[3]*by);o.push(r3(q[0]),r3(q[1]));}return o;});
    return out.length?Object.freeze({...r.g,loops:out}):r.g;
  };
  const a=moveArt(art,(x,y)=>[x,y],true,bucket);for(const m of maps)if(m)letGoCv(m.c);return a;
}
// how many times longer than wide the tiles are (from the spread of their cells)
function longness(){
  const b=basis(0);let sum=0;
  for(let s=0;s<S.count;s++){
    const l=tilePixels(s).map(p=>{const q=GRID.centre(...p);return [b.a*q[0]+b.c*q[1],b.b*q[0]+b.d*q[1]];}),n=l.length,mx=l.reduce((t,p)=>t+p[0],0)/n,my=l.reduce((t,p)=>t+p[1],0)/n;
    let uu=0.01,uv=0,vv=0.01;for(const [x,y] of l){uu+=(x-mx)**2;uv+=(x-mx)*(y-my);vv+=(y-my)**2;}
    const t=(uu+vv)/2,r=Math.sqrt(((uu-vv)/2)**2+uv*uv);sum+=Math.sqrt((t+r)/(t-r))/S.count;
  }
  return sum;
}
// The tile on screen taken into a character: {tile, k: the strength that worked, from and to: the curves, when the sides are
// the same ones}, or null if it would not fit (or, for Stretch, if the tiles cannot come out longer here).
// S is left as it was.
function characterOf(name,strength,seed,well){
  const before=copy(S),sizes=tileSizes(),oldSh=shapes(),traced=S.curve&&S.curve.sig===cellSig()?S.curve:curveTrace(cellSig());let out=null;
  const take=(r,cur,k)=>{
    S.s=r.s.slice();S.h=r.h.slice();S.curve=null;
    if([...Array(S.count).keys()].every(s=>S.s.includes(s))&&(whole()||tidy())&&!tooSmall(minCells(),sizes)){
      cache=null;S.curve=cur?{...cur,sig:cellSig()}:curveTrace(cellSig());cache=null;if((before.art||NOART).length)S.art=artStays(before.art,oldSh);if(before.paint.some(p=>p))pushPaint(before,()=>[0,0]);out={tile:copy(S),k,from:cur&&traced,to:cur&&S.curve};}
    load(before);cache=null;
  };
  if(name==='Stretch'){const was=longness(),r=stretchedCells(strength,seed);if(r)take(r,null,strength);
    if(out){load(out.tile);const now=longness();load(before);cache=null;if(now<1.15*was)out=null;}
    return out;}
  if(!traced)return null;
  // several layouts are tried at each strength before settling for a gentler one, so arms and spikes find room
  const ways=name==='Octopus'||name==='Hedgehog'?8:name==='Cookie'||name==='Zigzag'?3:2;
  for(let k=strength,i=0;i<16&&!out;i++,k*=i>8?0.7:0.86)for(let w=0;w<ways&&!out;w++){
    const cur=characterCurve(traced,name,k,seed*31+w,!well&&i>3,well);if(rigOf(cur).bad)continue;const r=cellsFor(cur);if(r)take(r,cur,k);}
  return out;
}

// ----- the window (#breed): your tile in the middle, the eight round it, always in the same places -----
const CH_PLACES=['Pebble','Cushion','Ribbon','Cookie',null,'Stretch','Octopus','Zigzag','Hedgehog'];
// seed: which layout is shown; kids: what each character made of the tile; on: the one shown in the middle; trail: the picks
// so far, each with the tile before it; run: counts the rounds, so an older one stops
var chSt={seed:1,kids:{},on:null,trail:[],run:0,anim:0,say:''};
const chCell=name=>$('grid').children[CH_PLACES.indexOf(name)];
function chView(c){const w=c.width,s=w*0.4/S.N,m=basis(val('rot')),M={a:m.a*s,b:m.b*s,c:m.c*s,d:m.d*s,s};
  M.e=w/2-(M.a+M.c)*S.N/2;M.f=w/2-(M.b+M.d)*S.N/2;render(c.getContext('2d'),M,w,w,1,{lines:true,centre:true});}
function chBuild(){
  const grid=$('grid');if(grid.children.length)return;
  for(const name of CH_PLACES){
    const b=document.createElement(name?'button':'div'),c=document.createElement('canvas'),t=document.createElement('span'),o=document.createElement('span');c.width=c.height=name?240:320;
    t.className='chName';t.textContent=name||'Your tile';o.className='chNote';b.append(c,o,t);grid.append(b);
    if(!name){b.id='chMid';continue;}
    b.title=name+': '+CHARACTERS[name].toLowerCase()+'. Click to make it your tile';b.dataset.ch=name;let touch=false;
    b.onpointerdown=e=>{touch=e.pointerType==='touch';};
    b.onpointerenter=e=>{if(e.pointerType!=='touch')chShow(name);};b.onpointerleave=e=>{if(e.pointerType!=='touch')chShow(null);};
    b.onfocus=()=>{if(b.matches(':focus-visible'))chShow(name);};
    // a finger cannot rest on a square: its first tap shows, the second (or Keep) takes it
    b.onclick=()=>{if(touch&&chSt.on!==name)chShow(name);else chTake(name);touch=false;};
  }
}
function characters(){if(stripNo('Eight characters'))return;chSt.trail=[];chSt.seed=1;$('breed').hidden=false;chBuild();chRound();}
// make the eight again from the tile as it is, one at a time so the page stays quick
async function chRound(){
  const run=++chSt.run,K=0.2+0.08*val('wild');chSt.kids={};chShow(null,true);chTrail();
  cache=null;chView($('chMid').firstChild);
  // until its turn comes a square says it is being made (not that it failed)
  for(const name of CH_PLACES)if(name){const cell=chCell(name);cell.dataset.wait=1;cell.removeAttribute('aria-disabled');cell.querySelector('.chNote').textContent='Making…';}
  const why=S.curve&&S.curve.sig===cellSig()||curveTrace(cellSig())?'':cTraced.why;cache=null;
  for(const name of CH_PLACES){
    if(!name)continue;
    const kid=characterOf(name,K,chSt.seed),cell=chCell(name),before=copy(S);chSt.kids[name]=kid||{none:why&&name!=='Stretch'?why.replace('Curves need','This needs'):name==='Stretch'?'Tiles in this kind of repeat cannot come out longer.':'There is no room left for this one. Try less, or Other layouts.'};
    if(kid){load(kid.tile);cache=null;chView(cell.firstChild);load(before);cache=null;}
    else{const c=cell.firstChild;const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);}   // (not an older round's picture)
    cell.setAttribute('aria-disabled',!kid);delete cell.dataset.wait;
    // a few words in the square itself (the longer reason shows when it is pointed at)
    cell.querySelector('.chNote').textContent=kid?'':name==='Stretch'?'Cannot get longer here':why?'Not on this tile':'No room on this tile';
    if(chSt.on===name)chShow(name,true);
    await new Promise(r=>setTimeout(r));if(run!==chSt.run||$('breed').hidden)return;
  }
}
function chWords(){
  const n=chSt.on,k=n&&chSt.kids[n],tap=phone();
  $('chSay').textContent=n?n+': '+(k&&k.none||CHARACTERS[n]+'.'):tap?'Tap one to see it in the middle. Tap it again to keep it.':'Point at one to see it in the middle. Click to keep it.';
  $('chKeep').hidden=!tap||!k||!k.tile;$('chKeep').textContent='Keep '+(n||'');$('chMid').lastChild.textContent=k&&k.tile?n:'Your tile';
}
// turn the middle tile into a character (null: back to your own). The sides are the same ones, so they can slide across;
// painted tiles and Stretch (a newly made tile, so no sides to slide) fade across instead
function chShow(name,now){
  if(chSt.on===name&&!now)return;
  cancelAnimationFrame(chSt.anim);const was=chSt.on&&chSt.kids[chSt.on],kid=name&&chSt.kids[name],mid=$('chMid').firstChild;chSt.on=name;
  for(const b of $('grid').querySelectorAll('button'))b.classList.toggle('cur',b.dataset.ch===name);
  chWords();if(now&&!kid)return;
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches,painted=(S.art||NOART).length>0||S.paint.some(p=>p);
  const last=()=>{if(kid&&kid.tile){const b=copy(S);load(kid.tile);cache=null;chView(mid);load(b);}else chView(mid);cache=null;};
  const a=was&&was.to,z=kid&&kid.to,own=(z&&kid.from)||(a&&was.from);cache=null;
  if(now||still){last();return;}
  if(painted||!own||was&&was.tile&&!a||kid&&kid.tile&&!z){chFade(mid,last);return;}
  const side=c=>curveFlats(c).map((f,i)=>evenly(f.pts,90)[0]),A=side(a||own),Z=side(z||own),t0=performance.now();
  const step=t=>{
    const x=Math.min(1,(t-t0)/260),e=x*x*(3-2*x);if($('breed').hidden)return;if(x>=1){last();return;}
    cache=own.lp.map(l=>{const pts=l.flatMap(i=>A[i].slice(1).map((p,j)=>lerp(p,Z[i][j+1],e)));return [{pts,chord:pts,raw:pts,js:[]}];});
    chView(mid);cache=null;chSt.anim=requestAnimationFrame(step);
  };
  chSt.anim=requestAnimationFrame(step);
}
// from the picture on a canvas to the one draw() puts there, softly: the two add up to exactly one picture all the way
function chFade(c,draw){
  const snap=()=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;o.getContext('2d').drawImage(c,0,0);return o;};
  const from=snap();draw();const to=snap(),x=c.getContext('2d'),t0=performance.now();
  const mix=e=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.globalAlpha=1-e;x.drawImage(from,0,0);x.globalCompositeOperation='lighter';x.globalAlpha=e;x.drawImage(to,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';};
  const step=t=>{
    if($('breed').hidden)return;const u=Math.min(1,Math.max(0,(t-t0)/260));
    mix(u*u*(3-2*u));if(u<1)chSt.anim=requestAnimationFrame(step);else{letGoCv(from);letGoCv(to);}
  };
  mix(0);chSt.anim=requestAnimationFrame(step);
}
function chTake(name){
  const kid=chSt.kids[name];if(!kid||!kid.tile){chShow(name);return;}
  const before=copy(S);remember(before);load(kid.tile);chSt.trail.push({name,before});chSt.seed++;refresh();chRound();
}
function chBack(all){
  const t=chSt.trail;if(!t.length)return;
  do{const {before}=t.pop();if(past[past.length-1]===before)undo();else{remember(copy(S));load(before);refresh();}}while(all&&t.length);
  chRound();
}
function chTrail(){
  const l=$('chTrail');l.textContent='';['Your tile',...chSt.trail.map(t=>t.name)].forEach((n,i)=>{if(i)l.append(' \u203a ');const s=document.createElement(i===chSt.trail.length?'b':'span');s.textContent=n;l.append(s);});
  $('chBack').disabled=$('chStart').disabled=!chSt.trail.length;
}
