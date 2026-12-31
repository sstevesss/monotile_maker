// ---------- Surprise me: a tile worth a big button (reviews/20g) ----------
// surpriseTile(rnd,count) puts a new creature on screen: a kind of repeat that takes curves well, two mild random changes,
// one of the characters (14b) on a well smoothed side, bright colours and two eyes in the roomiest part of each tile.
// A result with a hook, a thin neck or a side left straight is turned down (surpriseFault) and another is made. Every choice comes from rnd, so a seeded one gives the same tile again. It only changes the state and the
// sliders: the Undo step, saving and redrawing are the caller's (18, and the first screen, 44).
// (p6, fp6, p31m and p4g tried: tiles too small and busy at the usual zoom, or they read as a grid. The kinds listed once are
// the small busy ones, picked a third as often as the square ones.)
const SURPRISE_KINDS=['p1','p1','p1','p2','p2','p2','p4','p4','p4','pg','pg','pg','pgg','pgg','pgg','p3','tp1','tp2','fp3'];
const SURPRISE_CHARS=['Ribbon','Ribbon','Octopus','Octopus','Cushion','Cushion'];   // (Zigzag and Cookie tried: teeth and round bites read as hooks and stubs at the corners)
const SURPRISE_COLOURS=['Classic','Ocean','Sunset','Neon','Forest','Pastel'];
const SURPRISE_TRIES=24;
// the last surprise (never the same kind or the same character twice in a row) and the one now on screen (the tour, 41)
var surpriseLast=null,surpriseSig='';
// how strong each character is (the least; up to 0.2 more): where it mostly passes the quality gate
const SURPRISE_STRENGTH={Cushion:0.5,Ribbon:0.4,Octopus:0.45};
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
// ----- the quality gate: measured on the curves themselves, as seen on screen -----
// What is wrong with the tile's edge, or '': 'spur' (a corner drawn out to a needle), 'hook' (a sharp curl), 'nick' (a small
// wiggle beside a corner),
// 'thin' (a neck or a slit much thinner than the rest) or 'straight' (a side left as it was, though its kind lets it move).
// Distances are shares of U, the width of a tile; the sides are walked in steps of U/80.
function surpriseFault(cur){
  const B=basis(val('rot')),U=tileSize(),h=U/80,seen=p=>[B.a*p[0]+B.c*p[1],B.b*p[0]+B.d*p[1]];
  const angle=(a,b,c)=>Math.atan2((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]),(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]));
  for(const list of cur.lp){
    const loop=[],starts=[];
    for(const i of list){
      const P=cur.P[i],[,b,,rev]=cur.sd[i],d=[seen(P[0])];
      for(let k=0;k+3<P.length;k+=3){const [p,q,r,t]=[seen(P[k]),seen(P[k+1]),seen(P[k+2]),seen(P[k+3])];for(let j=1;j<=24;j++)d.push(bezAt(p,q,r,t,j/24));}
      let L=0;for(let j=1;j<d.length;j++)L+=Math.hypot(d[j][0]-d[j-1][0],d[j][1]-d[j-1][1]);
      const a=d[0],z=d[d.length-1],chord=Math.hypot(z[0]-a[0],z[1]-a[1])||1;
      if(!(b===i&&!rev)&&L>0.3*U&&d.every(p=>Math.abs((p[0]-a[0])*(z[1]-a[1])-(p[1]-a[1])*(z[0]-a[0]))/chord<0.025*U))return 'straight';
      const n=Math.max(2,Math.round(L/h)),e=evenly(d,n)[0];
      // a sharp curl: much turning within 0.075 U, anywhere on the side
      const turn=[0];for(let j=1;j<n;j++)turn.push(angle(e[j-1],e[j],e[j+1]));
      for(let from=1;from<n-5;from++)if(Math.abs(turn[from]+turn[from+1]+turn[from+2]+turn[from+3]+turn[from+4])>1.6)return 'hook';
      // a nick: within 0.14 U of a corner the side turns one way and back again
      for(const [a,b] of [[1,Math.min(n,12)],[Math.max(1,n-11),n]]){
        let one=0,other=0;for(let j=a;j<b;j++)if(turn[j]>0)one+=turn[j];else other-=turn[j];
        if(one>0.4&&other>0.4)return 'nick';
      }
      starts.push(loop.length);loop.push(...e.slice(0,-1));
    }
    const n=loop.length,at=i=>loop[(i+n)%n];
    for(const c of starts){const o=at(c),a=at(c-5),z=at(c+5),u=[a[0]-o[0],a[1]-o[1]],v=[z[0]-o[0],z[1]-o[1]];
      if((u[0]*v[0]+u[1]*v[1])/(Math.hypot(...u)*Math.hypot(...v)||1)>0.77)return 'spur';}   // (under 40 degrees)
    // two places on the outline close to each other but far apart along it
    const near=0.075*U;
    for(let i=0;i<n;i++)for(let j=i+5;j<n;j++){
      const dx=loop[i][0]-loop[j][0],dy=loop[i][1]-loop[j][1];
      if(dx>near||dx<-near||dy>near||dy<-near)continue;
      const d=Math.sqrt(dx*dx+dy*dy),along=Math.min(j-i,n-j+i)*h;
      if(d<near&&along>2.6*d&&along>0.07*U)return 'thin';
    }
  }
  return '';
}
function surpriseTile(rnd,count){
  count=count===2?2:1;
  const pick=a=>a[rnd()*a.length|0],last=surpriseLast||{};
  const kinds=SURPRISE_KINDS.filter(s=>surpriseCan(s,count)&&s!==last.sym),chars=SURPRISE_CHARS.filter(n=>n!==last.name);
  const change=n=>{const was=copy(S);if(!mutate(n,rnd))load(was);cache=null;};
  let out=null,tries=0;
  while(!out&&tries<SURPRISE_TRIES){
    tries++;
    // after two turned-down tiles: no random changes (each try costs some 25 ms) and a gentle character
    const late=tries>2,sym=pick(kinds),name=late?pick(['Ribbon','Cushion'].filter(n=>n!==last.name)):pick(chars);
    surpriseStart(sym,count,90,1,14);
    setSlider('angle',isFree(sym)?pick([75,90,90]):GRID.angle);cache=null;
    const plain=Array.from({length:S.count},(_,s)=>uprightLoops(s));
    if(!late){change(3);change(3);}
    const kid=characterOf(name,SURPRISE_STRENGTH[name]+0.2*rnd()-(late?0.05:0),1+(rnd()*999|0),true);
    if(!kid)continue;
    load(kid.tile);cache=null;
    if(!S.curve||surpriseFault(S.curve)||surpriseFar(plain)<SURPRISE_FAR||!surpriseEyes(rnd))continue;
    out={sym,name,tries,eyes:true,from:kid.from,to:kid.to};
  }
  if(!out){
    // (not met in thousands of seeds) a wave or a cushion on the plain tile
    const sym=last.sym==='p1'?'p2':'p1',name=last.name==='Cushion'?'Ribbon':'Cushion';
    surpriseStart(sym,count,90,1,14);
    const kid=characterOf(name,0.5,1+(rnd()*999|0),true);if(kid){load(kid.tile);cache=null;}
    out={sym,name,tries,eyes:surpriseEyes(rnd),from:kid&&kid.from,to:kid&&kid.to,fallback:true};
  }
  surpriseLast={sym:out.sym,name:out.name};
  cache=null;useTheme($('theme').value=pick(SURPRISE_COLOURS));
  return out;
}
// the eyes off again, as one step
function eyesOff(){
  const before=copy(S);S.art=S.art.filter(r=>!hasEyes(r));remember(before);refresh();say('Eyes off. Undo puts them back.',true);
}
const hasEyes=r=>r.g.k==='stamp'&&r.g.kind==='eye';
