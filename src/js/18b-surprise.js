// ---------- Surprise me: a tile worth a big button (reviews/20g) ----------
// surpriseTile(rnd,count) puts a new creature on screen: a kind of repeat that takes curves well, two mild random changes,
// one of the characters (14b) for smooth sides, bright colours and, three times in four, two eyes in the roomiest part of
// each tile. Every choice comes from rnd, so a seeded one gives the same tile again. It only changes the state and the
// sliders: the Undo step, saving and redrawing are the caller's (18, and the first screen, 44).
const SURPRISE_KINDS=['p1','p2','p3','p4','pg','pgg','p4g','tp1','tp2','fp3'];   // (p6, fp6 and p31m tried: tiles too small and busy at the usual zoom)
const SURPRISE_CHARS=['Ribbon','Ribbon','Octopus','Octopus','Cookie','Cookie','Cushion','Cushion','Zigzag'];
const SURPRISE_COLOURS=['Classic','Ocean','Sunset','Neon','Forest','Pastel'];
const SURPRISE_TRIES=6;
// how far (as a share of the tile's width, on average along the edge) a result must be from the plain tile
const SURPRISE_FAR=0.035;
// the kinds that can be drawn at all with this many tiles: never a strip or a locked kind
const surpriseCan=(s,count)=>{const g=gridOf(s);if(!g||!g.groups[s])return false;const k=g.groups[s](g.sizes[0]);return !k.fixed&&!k.strip&&(count>1?!k.inner:!k.locked);};
// the outlines of tile s as seen on screen at zoom 1 (turned with the view): flat lists x,y,x,y...
function uprightLoops(s){const b=basis(val('rot'));return shapes()[s].map(l=>l.pts.flatMap(([x,y])=>[b.a*x+b.c*y,b.b*x+b.d*y]));}
// how far the point is from the nearest edge of these loops
function edgeDistance(x,y,loops){
  let best=Infinity;
  for(const l of loops)for(let i=0,n=l.length,j=n-2;i<n;j=i,i+=2){
    const ax=l[j],ay=l[j+1],dx=l[i]-ax,dy=l[i+1]-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),u=x-ax-t*dx,v=y-ay-t*dy,d=u*u+v*v;
    if(d<best)best=d;
  }
  return Math.sqrt(best);
}
const insideLoops=(x,y,loops)=>loops.reduce((c,l)=>c!==polyHas(x,y,l),false);
// Two eyes side by side, upright, for tile s: {x,y,r} (the middle between them and the eye size, as seen on screen at
// zoom 1), or null if the tile has no room. Each eye keeps clear of the edge by a quarter of its size again.
function eyeSpot(s,size){
  const loops=uprightLoops(s);
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const l of loops)for(let i=0;i<l.length;i+=2){x0=Math.min(x0,l[i]);x1=Math.max(x1,l[i]);y0=Math.min(y0,l[i+1]);y1=Math.max(y1,l[i+1]);}
  const n=36,step=Math.max(x1-x0,y1-y0)/n,pts=[];let far=0,mx=0,my=0,in_=0;
  for(let y=y0+step/2;y<y1;y+=step)for(let x=x0+step/2;x<x1;x+=step)if(insideLoops(x,y,loops)){
    const d=edgeDistance(x,y,loops);mx+=x;my+=y;in_++;pts.push([x,y,d]);far=Math.max(far,d);}
  if(!in_)return null;
  // the face: a little above the middle of the tile
  const fx=mx/in_,fy=my/in_-0.08*size,most=0.12*size,apart=1.03,room=1.25;
  const fits=(x,y,r)=>[-1,1].every(k=>{const ex=x+k*apart*r;return insideLoops(ex,y,loops)&&edgeDistance(ex,y,loops)>=room*r;});
  const can=[];let best=0;
  for(const [x,y,d] of pts){
    if(d<0.35*far)continue;   // (between the two eyes the middle may be narrow, but not this narrow)
    let lo=0,hi=most;if(fits(x,y,most))lo=most;else for(let i=0;i<7;i++){const m=(lo+hi)/2;if(fits(x,y,m))lo=m;else hi=m;}
    if(lo>0){can.push([x,y,lo]);best=Math.max(best,lo);}
  }
  if(best<0.055*size)return null;
  let pick=null,near=Infinity;
  for(const [x,y,r] of can){if(r<0.9*best)continue;const d=Math.hypot(x-fx,y-fy);if(d<near){near=d;pick={x,y,r};}}
  return pick;
}
// eyes on every tile (ordinary marks, as Look makes them, 28h); false if one of the tiles has no room
function surpriseEyes(rnd){
  const spots=[];
  for(let s=0;s<S.count;s++){const q=eyeSpot(s,tileSize());if(!q)return false;spots.push(q);}
  const M={...basis(val('rot')),e:0,f:0,s:1};
  spots.forEach(({x,y,r},s)=>{
    const look=rnd()*7,small=rnd()<0.5?0:1;
    lookPut([0,1].map(i=>{const q=i===small?r*0.86:r;return {k:'stamp',kind:'eye',c:'#000000',o:toGridM(M,x+(i?1:-1)*r*1.03,y).map(r3),F:screenFrame(M,q,0,0,q).map(r3),a:r3(look)};}),s);
  });
  return true;
}
// a plain tile of a kind with the sliders set for it
function surpriseStart(sym,count,angle,stretch,smooth){
  $('sym').value=sym;fresh(sizeFor(sym,+$('detail').value),sym,count);
  setSlider('angle',angle);setSlider('stretch',stretch);setSlider('smooth',smooth);syncAngle();cache=null;
}
// how far the tile's edge now is from these loops, on average, as a share of its width
function surpriseFar(plain){
  let sum=0,n=0;
  for(let s=0;s<S.count;s++)for(const l of uprightLoops(s))for(let i=0;i<l.length;i+=2){sum+=edgeDistance(l[i],l[i+1],plain[s]);n++;}
  return n?sum/n/tileSize():0;
}
function surpriseTile(rnd,count){
  count=count===2?2:1;
  const pick=a=>a[rnd()*a.length|0],eyes=rnd()<0.75,kinds=SURPRISE_KINDS.filter(s=>surpriseCan(s,count));
  const change=n=>{const was=copy(S);if(!mutate(n,rnd))load(was);cache=null;};
  let out=null,tries=0;
  while(!out&&tries<SURPRISE_TRIES){
    tries++;
    const sym=pick(kinds),name=pick(SURPRISE_CHARS);
    surpriseStart(sym,count,90,1,14);
    setSlider('angle',isFree(sym)?pick([75,90,90]):GRID.angle);cache=null;
    const plain=Array.from({length:S.count},(_,s)=>uprightLoops(s));
    change(4);change(4);
    const kid=characterOf(name,0.55+0.35*rnd(),1+(rnd()*999|0));
    if(!kid)continue;
    load(kid.tile);cache=null;
    if(surpriseFar(plain)<SURPRISE_FAR)continue;
    if(eyes&&!surpriseEyes(rnd)&&tries<SURPRISE_TRIES)continue;
    out={sym,name,tries,eyes:!!S.art.length,from:kid.from,to:kid.to};
  }
  if(!out){
    // nothing took a character: a tile made of random changes alone, from any kind
    const sym=pick(GRIDS.flatMap(g=>Object.keys(g.groups)).filter(s=>surpriseCan(s,count)));
    surpriseStart(sym,count,90,stretchy(sym)?pick([1,1,0.7,1.4]):1,pick([0,6,14]));
    setSlider('angle',isFree(sym)?pick([60,75,90]):GRID.angle);cache=null;
    for(let i=0;i<4;i++)change(5);
    if(eyes)surpriseEyes(rnd);
    out={sym,name:'',tries,eyes:!!S.art.length};
  }
  cache=null;useTheme($('theme').value=pick(SURPRISE_COLOURS));
  return out;
}
