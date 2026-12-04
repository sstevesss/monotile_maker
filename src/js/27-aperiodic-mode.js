// ---------- aperiodic mode ----------
// A separate editor. Only the shapes of sides change; the layouts come from the substitutions above.
const aper=(()=>{
  const acv=$('ac'),a=acv.getContext('2d'),ed=$('edge'),e=ed.getContext('2d');
  const PRESETS={
    wave:{smooth:true,pts:[[0.3,0.18],[0.7,-0.18]]},straight:{smooth:true,pts:[]},
    bump:{smooth:true,pts:[[0.3,0],[0.4,0.2],[0.6,0.2],[0.7,0]]},zigzag:{smooth:false,pts:[[0.3,0.2],[0.7,-0.2]]},
    hook:{smooth:true,pts:[[0.35,0.1],[0.68,0.2],[0.75,0.02]]},notch:{smooth:false,pts:[[0.38,0],[0.38,0.2],[0.62,0.2],[0.62,0]]}
  };
  const clone=o=>JSON.parse(JSON.stringify(o));
  const fresh_=()=>({tiling:'spectre',...clone(PRESETS.wave),angle:60,which:'one',
    pen:{one:{smooth:true,pts:[[0.25,0.12],[0.55,0.07]]},two:{smooth:false,pts:[[0.45,-0.03],[0.7,-0.13]]}},
    kd:{one:{smooth:true,pts:[[0.3,-0.13],[0.7,0.08]]},two:{smooth:true,pts:[[0.3,-0.12],[0.7,0.07]]}},
    ab:{smooth:true,pts:[[0.3,0.12],[0.7,-0.07]]},strokes:[]});
  let D=fresh_();
  let on=false,model=null,centre=[0,0],pan=[0,0],shape=null,past=[],future=[],picked=-1,tool='move',act=null,pinching=null,queued=false;
  const points=new Map(),models={};
  const ROOT3=Math.sqrt(3),mean=list=>list.reduce((m,p)=>[m[0]+p[0]/list.length,m[1]+p[1]/list.length],[0,0]);
  const turnOf=(t,step)=>mod(Math.round(Math.atan2(t[1],t[0])*180/Math.PI/step),Math.round(360/step));

  // Penrose sides: which kind of arrow each side carries, and whether it runs backwards
  const ARROWS=[[['two',0],['two',1],['one',1],['one',0]],[['two',1],['two',0],['one',1],['one',0]]];
  // Kite and dart: "one" is the short side, "two" the long side
  const KITE_ARROWS=[[['two',0],['one',1],['one',0],['two',1]],[['two',0],['two',1],['one',0],['one',1]]];
  const PAIRS={penrose:{store:'pen',arrows:ARROWS},kite:{store:'kd',arrows:KITE_ARROWS}};
  const protosOf={};
  // Ammann-Beenker has one kind of side, arrowed
  const AB_ARROWS=[[0,0,1,1],[0,1,0,1]];
  // tilings with their own single edge, and the names doodles are filed under
  const SOLO={ab:'ab'},INK={penrose:'rose',kite:'kite',ab:'ab',bee:'bee'};
  function makeModel(kind,depth=8){
    if(kind==='spectre'){
      const mid=mean(SPECTRE),names=[...KINDS,'Mystic'];
      return {tiles:spectrePatch(4).map(({t,kind:k})=>({t,k:0,c:apT(t,mid),turn:turnOf(t,30),family:names.indexOf(k),odd:k==='Mystic'})),centre:null};
    }
    if(kind==='hat'){
      const raw=hatPatch(4),names=['H1','H','T','P','F'];
      return {raw,links:hatLinks(raw),centre:null,angle:null,
        tiles:raw.map(q=>({t:q.t,k:0,c:[0,0],turn:turnOf(q.t,30),family:names.indexOf(q.kind),odd:q.t[0]*q.t[3]-q.t[1]*q.t[2]<0}))};
    }
    if(kind==='ab'){
      const protos=[],tiles=[];
      for(const r of abTiles(depth===8?56:6)){
        const [A,B]=r.v,t=[B[0]-A[0],B[1]-A[1],A[1]-B[1],B[0]-A[0],A[0],A[1]];
        if(!protos[r.col])protos[r.col]=r.v.map(p=>apT(invT(t),p));
        tiles.push({t,k:r.col,c:mean(r.v),turn:turnOf(t,45),family:r.col*4,odd:r.col===0});
      }
      protosOf.ab=protos;
      return {tiles,centre:[0,0]};
    }
    if(kind==='bee'){
      const mid=[BEE,BEE.map(p=>[p[0]*BEE_ROOT,p[1]*BEE_ROOT])].map(v=>apT([1,0,0,1,0,0],mean(v)));
      return {tiles:beeTiles(19).map(q=>({t:q.t,k:q.k,c:apT(q.t,mid[q.k]),turn:turnOf(q.t,90),family:q.k*4,odd:q.t[0]*q.t[3]-q.t[1]*q.t[2]<0})),centre:[0,0]};
    }
    if(kind==='kite'){
      const protos=[],tiles=[];
      for(const r of kiteTiles(depth)){
        const dx=r.B[0]-r.A[0],dy=r.B[1]-r.A[1],len=Math.hypot(dx,dy),t=[dx/len,dy/len,-dy/len,dx/len,r.A[0],r.A[1]];
        if(!protos[r.col])protos[r.col]=r.v.map(p=>apT(invT(t),p));
        tiles.push({t,k:r.col,c:mean(r.v),turn:turnOf(t,36),family:r.col*4,odd:r.col===1});
      }
      protosOf.kite=protos;
      return {tiles,centre:[0,0]};
    }
    // every rhomb of one type is the same piece turned round, so one outline serves them all
    const protos=[],tiles=[];
    for(const r of roseRhombs(depth)){
      let [A,B,E,C]=r.v;
      if((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])<0)[A,E]=[E,A];
      const dx=E[0]-A[0],dy=E[1]-A[1],len=Math.hypot(dx,dy),t=[dx/len,dy/len,-dy/len,dx/len,A[0],A[1]];
      if(!protos[r.col])protos[r.col]=[A,B,E,C].map(p=>apT(invT(t),p));
      tiles.push({t,k:r.col,c:mean([A,B,E,C]),turn:turnOf(t,36),family:r.col*4,odd:r.col===0});
    }
    protosOf.penrose=protos;
    return {tiles,centre:[0,0]};
  }
  // the edge as a list of points from (0,0) to (1,0)
  function curve(d){
    const p=[[0,0],...d.pts,[1,0]],out=[];
    for(let i=0;i<p.length-1;i++){
      const [A,B,C,E]=[p[Math.max(0,i-1)],p[i],p[i+1],p[Math.min(p.length-1,i+2)]];
      const n=d.smooth?12:6;
      for(let j=0;j<n;j++){
        const t=j/n,t2=t*t,t3=t2*t;
        out.push([0,1].map(k=>d.smooth?0.5*(2*B[k]+(C[k]-A[k])*t+(2*A[k]-5*B[k]+4*C[k]-E[k])*t2+(3*B[k]-A[k]-3*C[k]+E[k])*t3):B[k]+(C[k]-B[k])*t));
      }
    }
    out.push([1,0]);return out;
  }
  // put a curve on the side from P to Q, leaving off the far end
  function along(out,P,Q,c){
    const dx=Q[0]-P[0],dy=Q[1]-P[1];
    for(let j=0;j<c.length-1;j++){const [x,y]=c[j];out.push([P[0]+x*dx-y*dy,P[1]+x*dy+y*dx]);}
  }
  // Spectre: every side gets the same curve, every other one turned round, so neighbours fit.
  function spectreOutline(c){
    const turned=c.map(([x,y])=>[1-x,-y]).reverse(),out=[];
    for(let i=0;i<14;i++)along(out,SPECTRE[i],SPECTRE[(i+1)%14],i%2?turned:c);
    return out;
  }
  // Two-piece tilings: each curve follows its arrow, so both tiles sharing a side draw the same line.
  function pairOutline(kind,col,curves){
    const v=protosOf[kind][col],out=[];
    for(let i=0;i<4;i++){
      const [name,back]=PAIRS[kind].arrows[col][i],P=v[i],Q=v[(i+1)%4],c=curves[name];
      if(!back)along(out,P,Q,c);
      else{const side=[];along(side,Q,P,c);side.push(P);side.reverse();side.pop();out.push(...side);}
    }
    return out;
  }
  const straightCurve=c=>c.map((_,i)=>[i/(c.length-1),0]);
  function abOutline(col,c){
    const v=protosOf.ab[col],out=[];
    AB_ARROWS[col].forEach((back,i)=>{
      const P=v[i],Q=v[(i+1)%4];
      if(!back)along(out,P,Q,c);
      else{const side=[];along(side,Q,P,c);side.push(P);side.reverse();side.pop();out.push(...side);}
    });
    return out;
  }
  // each tile type as it is now, and with straight sides (the frame doodles are stored in)
  function outlines(d){
    if(d.tiling==='spectre'){const c=curve(d);return [{def:spectreOutline(c),ref:spectreOutline(straightCurve(c)),sides:Array(14).fill(c.length-1)}];}
    if(d.tiling==='ab'){
      const now=curve(d.ab),flat_=straightCurve(now);
      return [0,1].map(col=>({def:abOutline(col,now),ref:abOutline(col,flat_),sides:Array(4).fill(now.length-1)}));
    }
    if(d.tiling==='bee'){
      // no shaping here: every side meets a mirror image of itself somewhere, so it must stay straight
      return [1,BEE_ROOT].map(f=>{
        const out=[];BEE.forEach((P,i)=>{const Q=BEE[(i+1)%6];for(let j=0;j<8;j++)out.push([(P[0]+(Q[0]-P[0])*j/8)*f,(P[1]+(Q[1]-P[1])*j/8)*f]);});
        return {def:out,ref:out,sides:Array(6).fill(8)};
      });
    }
    const pair=PAIRS[d.tiling];
    if(pair){
      const side=d[pair.store],now={one:curve(side.one),two:curve(side.two)},flat_={one:straightCurve(now.one),two:straightCurve(now.two)};
      return [0,1].map(col=>({def:pairOutline(d.tiling,col,now),ref:pairOutline(d.tiling,col,flat_),sides:pair.arrows[col].map(([name])=>now[name].length-1)}));
    }
    const sides=(a,b)=>{const v=hatShape(a,b),out=[];for(let i=0;i<14;i++){const P=v[i],Q=v[(i+1)%14];for(let j=0;j<8;j++)out.push([P[0]+(Q[0]-P[0])*j/8,P[1]+(Q[1]-P[1])*j/8]);}return out;};
    const th=d.angle*Math.PI/180;
    return [{def:sides(2*Math.cos(th),2*Math.sin(th)),ref:sides(1,ROOT3),sides:Array(14).fill(8)}];
  }
  function crosses(poly){
    const n=poly.length,side=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
    const lo=new Float64Array(n),hi=new Float64Array(n),order=new Array(n);
    for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n];lo[i]=Math.min(p[0],q[0]);hi[i]=Math.max(p[0],q[0]);order[i]=i;}
    order.sort((x,y)=>lo[x]-lo[y]);
    // sweeping from left to right, each segment meets only those that start before it ends
    for(let u=0;u<n;u++){
      const i=order[u],p=poly[i],q=poly[(i+1)%n],top=Math.max(p[1],q[1]),bottom=Math.min(p[1],q[1]);
      for(let v=u+1;v<n&&lo[order[v]]<=hi[i];v++){
        const j=order[v],gap=Math.abs(i-j);if(gap<2||gap===n-1)continue;
        const r=poly[j],s=poly[(j+1)%n];
        // touching also counts: two parts of the outline must not meet
        // (points a few steps apart are just the two arms of a sharp corner)
        if(Math.min(gap,n-gap)>6&&Math.abs(p[0]-r[0])<0.02&&Math.hypot(p[0]-r[0],p[1]-r[1])<0.02)return true;
        if(Math.max(r[1],s[1])>=bottom&&Math.min(r[1],s[1])<=top&&side(p,q,r)*side(p,q,s)<0&&side(r,s,p)*side(r,s,q)<0)return true;
      }
    }
    return false;
  }
  const fits=d=>d.tiling==='hat'||!outlines(d).some(o=>crosses(o.def));
  function rebuild(){
    shape=outlines(D).map(({def,ref,sides})=>{
      // where each side starts in the list of outline points
      const cornerList=()=>{let at=0;return sides.map(n=>{const from=at;at+=n;return from;});};
      // doodles are bent using a dozen points per side, which is plenty and much quicker
      const corners=cornerList,few=[];
      corners(def.length).forEach((from,c,all)=>{const to=c+1<all.length?all[c+1]:def.length,m=Math.min(12,to-from);
        for(let j=0;j<m;j++)few.push(from+Math.round(j*(to-from)/m));});
      return {def,corners:corners(def.length),path:pathFrom(def),light:new Map(),
        ref:few.map(i=>ref[i]),move:few.map(i=>[def[i][0]-ref[i][0],def[i][1]-ref[i][1]]),ink:null};
    });
  }
  // switch to the chosen tiling, and move hats if their proportions changed
  function layout(){
    const swap=model!==models[D.tiling]||!model;
    if(swap){
      if(model)model.pan=pan;
      if(!models[D.tiling])models[D.tiling]=makeModel(D.tiling);
      model=models[D.tiling];
    }
    if(D.tiling==='hat'&&model.angle!==D.angle){
      const th=D.angle*Math.PI/180,o=hatShape(2*Math.cos(th),2*Math.sin(th)),placed=hatPlace(model.raw,model.links,o),mid=mean(o);
      // keep the tile in the middle of the screen where it is
      let anchor=-1,best=1e18;
      if(!swap)model.tiles.forEach((q,i)=>{const d=(q.c[0]-pan[0])**2+(q.c[1]-pan[1])**2;if(d<best){best=d;anchor=i;}});
      const was=anchor<0?null:model.tiles[anchor].c;
      model.tiles.forEach((q,i)=>{q.t=placed[i];q.c=apT(placed[i],mid);});
      if(was){pan=[pan[0]+model.tiles[anchor].c[0]-was[0],pan[1]+model.tiles[anchor].c[1]-was[1]];}
      model.angle=D.angle;model.centre=null;
    }
    if(!model.centre)model.centre=mean(model.tiles.map(q=>q.c));
    centre=model.centre;
    if(swap)pan=(model.pan||centre).slice();
  }
  // how far a point inside the straight-edged tile travels, blended from how far the edges travel
  function shift(p,s){
    const {ref,move}=s,n=ref.length,d=ref.map(v=>[v[0]-p[0],v[1]-p[1]]),r=d.map(v=>Math.hypot(...v));
    const t=new Array(n);
    for(let i=0;i<n;i++){
      const j=(i+1)%n,cross=d[i][0]*d[j][1]-d[i][1]*d[j][0],dot=d[i][0]*d[j][0]+d[i][1]*d[j][1];
      if(r[i]<1e-6)return move[i];
      if(Math.abs(cross)<1e-9&&dot<0){const f=r[i]/(r[i]+r[j]);return [move[i][0]*(1-f)+move[j][0]*f,move[i][1]*(1-f)+move[j][1]*f];}
      t[i]=(r[i]*r[j]-dot)/(cross||1e-9);
    }
    let x=0,y=0,w=0;
    for(let i=0;i<n;i++){const k=(t[(i+n-1)%n]+t[i])/r[i];x+=k*move[i][0];y+=k*move[i][1];w+=k;}
    return Math.abs(w)<1e-9?[0,0]:[x/w,y/w];
  }
  const tidyPoint=p=>p.map(v=>Math.round(v*1000)/1000);
  const bend=(p,s)=>{const v=shift(p,s);return [p[0]+v[0],p[1]+v[1]];};
  const unbend=(q,s)=>{let p=q.slice();for(let i=0;i<12;i++){const b=bend(p,s);p=[p[0]+0.7*(q[0]-b[0]),p[1]+0.7*(q[1]-b[1])];}return p;};
  // doodles are stored on the straight-edged tile, so they bend when the edges do
  const strokeKey=k=>INK[D.tiling]?INK[D.tiling]+k:D.tiling;
  // is the whole line clear of the tile's edge? then it never needs clipping
  function wellInside(pts,x,w){
    const r=w/2+0.02,def=x.def,n=def.length;
    a.setTransform(1,0,0,1,0,0);
    return pts.every(q=>{
      if(!a.isPointInPath(x.path,q[0],q[1]))return false;
      for(let i=0;i<n;i++){
        const P=def[i],Q=def[(i+1)%n],dx=Q[0]-P[0],dy=Q[1]-P[1],t=Math.max(0,Math.min(1,((q[0]-P[0])*dx+(q[1]-P[1])*dy)/(dx*dx+dy*dy||1)));
        if((q[0]-P[0]-t*dx)**2+(q[1]-P[1]-t*dy)**2<r*r)return false;
      }
      return true;
    });
  }
  let bentCache=new WeakMap();
  function bentStroke(d,x){
    let e=bentCache.get(d);
    if(!e||e.shape!==x||e.size!==size()){e={shape:x,size:size(),c:d.c,w:d.w,p:[],path:new Path2D(),inside:true};bentCache.set(d,e);}
    if(e.p.length<d.p.length){
      const more=d.p.slice(e.p.length).map(p=>bend(p,x));
      more.forEach(q=>{if(e.p.length)e.path.lineTo(q[0],q[1]);else{e.path.moveTo(q[0],q[1]);e.path.lineTo(q[0]+0.001,q[1]);e.path.moveTo(q[0],q[1]);}e.p.push(q);});
      e.inside=e.inside&&wellInside(more,x,e.w);
    }
    return e;
  }
  const ink=k=>{const x=shape[k];return x.ink||(x.ink=D.strokes.filter(d=>d.on===strokeKey(k)).map(d=>bentStroke(d,x)));};
  const clearInk=()=>shape.forEach(s=>s.ink=null);
  // the outline with points left out where that moves it by less than "tol"; corners stay put
  function thin(def,corners,tol){
    const keep_=[],n=def.length;
    corners.forEach((from,c)=>{
      const to=c+1<corners.length?corners[c+1]:n,mark=new Set([from]),todo=[[from,to]];
      while(todo.length){
        const [i,j]=todo.pop(),A=def[i],B=def[j%n],dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1;
        let far=tol,at=-1;
        for(let p=i+1;p<j;p++){const d=Math.abs(dx*(def[p][1]-A[1])-dy*(def[p][0]-A[0]))/len;if(d>far){far=d;at=p;}}
        if(at>=0){mark.add(at);todo.push([i,at],[at,j]);}
      }
      keep_.push(...[...mark].sort((x,y)=>x-y).map(i=>def[i]));
    });
    return keep_;
  }
  const pathFrom=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p;};
  function lighter(x,tol){
    // round to a few steps so that zooming does not rebuild it every frame
    const step=Math.floor(Math.log(tol)/Math.log(1.5)),key=step;
    let p=x.light.get(key);if(!p)x.light.set(key,p=pathFrom(thin(x.def,x.corners,1.5**step)));
    return p;
  }
  function strokeOn(x,list){
    x.lineCap=x.lineJoin='round';
    for(const k of list){x.strokeStyle=k.c;x.lineWidth=k.w;x.beginPath();k.p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));if(k.p.length===1)x.lineTo(k.p[0][0]+0.001,k.p[0][1]);x.stroke();}
  }

  function colours(){
    const base=THEMES[$('atheme').value]||THEMES.Classic,twelve=[0,1,2].flatMap(i=>base.map(c=>i===0?c:i===1?mix(c,255,0.3):mix(c,0,0.22)));
    const by=$('aby').value;
    return q=>by==='turn'?twelve[q.turn]:by==='family'?twelve[q.family]:q.odd?base[0]:mix(base[1],255,q.turn%3*0.14);
  }
  // rhombs are much smaller than the other tiles, so they are shown larger
  const size=()=>({penrose:2.4,kite:1.9,ab:2.2})[D.tiling]||1;
  const view=(w,h)=>{
    const s=val('azoom')*size(),r=val('arot')*Math.PI/180,c=Math.cos(r)*s,n=Math.sin(r)*s;
    return {s,m:[c,n,-n,c,w/2-c*pan[0]+n*pan[1],h/2-n*pan[0]-c*pan[1]]};
  };
  function visible(w,h){
    const {s,m}=view(w,h),pad=5*s;
    return model.tiles.filter(q=>{const [x,y]=apT(m,q.c);return x>-pad&&y>-pad&&x<w+pad&&y<h+pad;});
  }
  function drawTiles(){
    queued=false;if(!on)return;
    const w=acv.clientWidth,h=acv.clientHeight,k=window.devicePixelRatio||1;if(!w||!h)return;
    if(acv.width!==Math.round(w*k)||acv.height!==Math.round(h*k)){acv.width=Math.round(w*k);acv.height=Math.round(h*k);}
    a.setTransform(1,0,0,1,0,0);a.fillStyle=getComputedStyle(document.body).backgroundColor;a.fillRect(0,0,acv.width,acv.height);
    const {s,m}=view(w,h),fill=colours(),lines=$('alines').checked,list=visible(w,h);
    const paths=shape.map(x=>lighter(x,0.35/(s*k)));
    // all tiles of one colour go into one path: far fewer drawing calls than tile by tile
    const groups=new Map(),places=list.map(q=>{
      const v=mulT([k,0,0,k,0,0],mulT(m,q.t));return {q,v,as:{a:v[0],b:v[1],c:v[2],d:v[3],e:v[4],f:v[5]}};});
    for(const {q,as} of places){const c=fill(q);let g=groups.get(c);if(!g)groups.set(c,g=new Path2D());g.addPath(paths[q.k],as);}
    for(const [c,g] of groups){a.fillStyle=c;a.fill(g);}
    // a hairline in the fill colour hides the seams between neighbours
    // lines one screen pixel wide or less are far quicker to draw, so use those when tiles are small
    a.lineJoin='round';a.lineWidth=s<14?1:lines?Math.max(1,k):0.8*k;
    for(const [c,g] of groups){a.strokeStyle=lines?'#15161c':c;a.stroke(g);}
    shape.forEach((x,i)=>{
      const here=places.filter(p=>p.q.k===i);
      for(const d of ink(i)){
        a.strokeStyle=d.c;a.lineCap=a.lineJoin='round';
        if(d.inside){// wholly inside the tile: no clipping needed, so draw them all at once
          const all=new Path2D();for(const p of here)all.addPath(d.path,p.as);
          a.setTransform(1,0,0,1,0,0);a.lineWidth=d.w*s*k;a.stroke(all);
        }else for(const p of here){a.save();a.setTransform(...p.v);a.clip(x.path);a.lineWidth=d.w;a.stroke(d.path);a.restore();}
      }
      a.setTransform(1,0,0,1,0,0);
    });
  }
  const draw=()=>{if(on&&!queued){queued=true;requestAnimationFrame(drawTiles);}};

  // the edge editor in the side panel
  const toEd=([x,y])=>[(x+0.2)/1.4*ed.width,(0.7-y)/1.4*ed.height];
  const fromEd=([X,Y])=>[X/ed.width*1.4-0.2,0.7-Y/ed.height*1.4];
  const E=()=>PAIRS[D.tiling]?D[PAIRS[D.tiling].store][D.which]:SOLO[D.tiling]?D[SOLO[D.tiling]]:D;
  const withE=(d,e)=>{
    const pair=PAIRS[d.tiling];
    const one={pts:e.pts,smooth:e.smooth};
    return pair?{...d,[pair.store]:{...d[pair.store],[d.which]:one}}:SOLO[d.tiling]?{...d,[SOLO[d.tiling]]:one}:{...d,...one};
  };
  function drawEdge(){
    if(D.tiling==='hat'||D.tiling==='bee')return;
    const css=getComputedStyle(document.body);
    e.clearRect(0,0,ed.width,ed.height);
    e.strokeStyle=css.color;e.globalAlpha=0.3;e.lineWidth=2;e.setLineDash([6,6]);
    e.beginPath();e.moveTo(...toEd([0,0]));e.lineTo(...toEd([1,0]));e.stroke();e.setLineDash([]);e.globalAlpha=1;
    if(fence){e.strokeStyle='rgba(225,70,70,0.6)';e.lineWidth=3;e.setLineDash([10,8]);e.beginPath();
      // curve through the midpoints to take the jitter out of the line
      const at=i=>toEd(fence[i%fence.length]),mid=i=>{const p=at(i),q=at(i+1);return [(p[0]+q[0])/2,(p[1]+q[1])/2];};
      e.moveTo(...mid(0));for(let i=1;i<=fence.length;i++)e.quadraticCurveTo(...at(i),...mid(i));e.stroke();e.setLineDash([]);e.strokeStyle=css.color;}
    e.lineWidth=4;e.beginPath();curve(E()).forEach((q,i)=>i?e.lineTo(...toEd(q)):e.moveTo(...toEd(q)));e.stroke();
    for(const [p,end] of [[[0,0],1],[[1,0],1]]){e.fillStyle=css.color;e.beginPath();e.arc(...toEd(p),7,0,7);e.fill();}
    E().pts.forEach((p,i)=>{e.fillStyle=i===picked?'#e76f51':'#2e5eaa';e.strokeStyle='#fff';e.lineWidth=3;e.beginPath();e.arc(...toEd(p),11,0,7);e.fill();e.stroke();});
    $('adel').disabled=picked<0||picked>=E().pts.length;
  }

  const data=()=>({app:'spectre',tiling:D.tiling,pts:D.pts,smooth:D.smooth,angle:D.angle,pen:D.pen,kd:D.kd,ab:D.ab,which:D.which,strokes:D.strokes});
  const text=()=>JSON.stringify(data());
  // saved files and the autosave use the shared wrapper (see project files); data() stays the undo snapshot
  let saving,meta={};
  const design=()=>{const {app,...d}=data();return d;};
  const keep=()=>{clearTimeout(saving);saving=setTimeout(()=>{try{localStorage.setItem('monotile-aper',JSON.stringify(wrapSave('aperiodic',{...design(),theme:$('atheme').value,by:$('aby').value,lines:$('alines').checked},meta)));}catch(err){}},400);};
  const INTRO={spectre:'<b>Spectre:</b> one tile that covers the plane but never repeats. Shape its edge and every edge of every tile follows.',
    hat:'<b>The hat family:</b> one tile, sometimes flipped over, that never repeats. Slide to change its proportions.',
    penrose:'<b>Penrose rhombs:</b> two tiles that never repeat. Their sides come in two kinds; shape each one.',
    kite:'<b>Penrose kite and dart:</b> two tiles that never repeat. Shape the short sides and the long sides.',
    ab:'<b>Ammann-Beenker:</b> squares and skinny diamonds making eight-point stars in a pattern that never repeats. One edge shapes every side.',
    bee:'<b>Ammann A2:</b> two L-shaped tiles, one a golden-ratio step bigger, in a pattern that never repeats. Their sides must stay straight, so decorate them with colour and doodles. Loose pieces could also be laid out to repeat.'};
  const BY={spectre:['by which way it faces','by cluster family','to pick out the odd ones'],hat:['by which way it faces','by cluster family','to pick out flipped ones'],
    penrose:['by which way it faces','by tile shape','to pick out the thin ones'],
    kite:['by which way it faces','by tile shape','to pick out the darts'],
    ab:['by which way it faces','by tile shape','to pick out the squares'],
    bee:['by which way it faces','by tile size','to pick out flipped ones']};
  function panel(){
    $('akind').value=D.tiling;$('aintro').innerHTML=INTRO[D.tiling];
    $('edgeBox').hidden=D.tiling==='hat'||D.tiling==='bee';$('hatBox').hidden=D.tiling!=='hat';$('sideRow').hidden=!PAIRS[D.tiling];
    $('aedgeHint').textContent=D.tiling==='ab'?'Drag a dot, or click the line to add one. Left to themselves, these two pieces could also be laid out so they repeat.'
      :D.tiling==='kite'?'Drag a dot, or click the line to add one. Keep the sides lopsided, so the pieces cannot repeat.':PAIRS[D.tiling]?'Drag a dot, or click the line to add one. Keep the two sides different and lopsided, so the pieces cannot repeat.'
      :'Drag a dot, or click the line to add one. Curved or wiggly edges are what stop flipped copies from fitting.';
    const names=D.tiling==='kite'?{one:['Short side','Shape the short sides of both tiles'],two:['Long side','Shape the long sides of both tiles']}
      :{one:['One-arrow side','Shape the sides marked with one arrow'],two:['Two-arrow side','Shape the sides marked with two arrows']};
    document.querySelectorAll('[data-side]').forEach(b=>{[b.textContent,b.title]=names[b.dataset.side];b.setAttribute('aria-pressed',b.dataset.side===D.which);});
    [...$('aby').options].forEach((o,i)=>o.textContent=BY[D.tiling][i]);
    if(D.tiling!=='hat')$('asmooth').checked=E().smooth;
    if(+$('ahat').value!==D.angle)setSlider('ahat',D.angle);
  }
  function changed(){layout();rebuild();panel();drawEdge();draw();keep();}
  function remember(was){if(was===text())return;past.push(was);if(past.length>150)past.shift();future=[];}
  function restore(t){const {app,...o}=JSON.parse(t);D=o;picked=-1;changed();}
  const undo=()=>{if(act||!past.length)return;future.push(text());restore(past.pop());};
  const redo=()=>{if(act||!future.length)return;past.push(text());restore(future.pop());};
  function edit(fn){const was=text();fn();remember(was);changed();}
  // check an aperiodic design (the design part of a saved file) and fill in what older files lack
  function parse(o){
    const num=v=>Number.isFinite(v)&&Math.abs(v)<200,pt=p=>Array.isArray(p)&&p.length===2&&p.every(num);
    const side=e=>e&&Array.isArray(e.pts)&&e.pts.length<=8&&e.pts.every(pt);
    if(!o||!side(o)||!Array.isArray(o.strokes)||
       !o.strokes.every(k=>/^#[0-9a-f]{6}$/i.test(k.c)&&num(k.w)&&Array.isArray(k.p)&&k.p.length&&k.p.every(pt)))throw new Error('bad');
    const base=fresh_(),one=e=>({smooth:e.smooth!==false,pts:e.pts});
    const d={...base,pts:o.pts,smooth:o.smooth!==false,
      tiling:['spectre','hat','penrose','kite','ab','bee'].includes(o.tiling)?o.tiling:'spectre',which:o.which==='two'?'two':'one',
      angle:num(o.angle)?Math.max(10,Math.min(80,o.angle)):60,
      pen:o.pen&&side(o.pen.one)&&side(o.pen.two)?{one:one(o.pen.one),two:one(o.pen.two)}:base.pen,
      kd:o.kd&&side(o.kd.one)&&side(o.kd.two)?{one:one(o.kd.one),two:one(o.kd.two)}:base.kd,
      ab:side(o.ab)?one(o.ab):base.ab,
      strokes:o.strokes.map(k=>({c:k.c,w:k.w,p:k.p,on:['hat','rose0','rose1','kite0','kite1','ab0','ab1','bee0','bee1'].includes(k.on)?k.on:'spectre'}))};
    if((PAIRS[d.tiling]||d.tiling==='ab')&&!protosOf[d.tiling])makeModel(d.tiling,3);
    if(!fits({...d,tiling:'spectre'})||(INK[d.tiling]&&!fits(d)))throw new Error('bad');
    return d;
  }

  // edge editor pointer handling
  const edPos=ev=>{const r=ed.getBoundingClientRect();return [(ev.clientX-r.left)/r.width*ed.width,(ev.clientY-r.top)/r.height*ed.height];};
  let grab=null,fence=null,fencing=0;
  const BOX={x0:-0.15,x1:1.15,y0:-0.65,y1:0.65};
  // may dot i sit at (x,y)? Inside the editor's limits, and no tile crossing itself.
  function allowed(i,x,y){
    if(x<BOX.x0-1e-9||x>BOX.x1+1e-9||y<BOX.y0-1e-9||y>BOX.y1+1e-9)return false;
    const pts=E().pts.slice();pts[i]=[x,y];return fits(withE(D,{pts,smooth:E().smooth}));
  }
  // Walk round the edge of the area the held dot can reach. It depends only on the other dots,
  // so once per grab is enough. Yields often so that dragging stays smooth.
  function* trace(i,[sx,sy]){
    const g=0.04,seen=new Map(),ring=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
    function* ok(a,b){const k=a+','+b;if(!seen.has(k)){seen.set(k,allowed(i,sx+a*g,sy+b*g));yield;}return seen.get(k);}
    let a=0;
    for(;;){
      while(yield* ok(a+1,0))a++;
      // follow the boundary round anticlockwise, from the point just right of the dot
      const cells=[];let c=[a,0],from=0,first=null;
      for(let steps=0;steps<800;steps++){
        let d=-1,out=from;
        for(let n=0;n<8;n++){
          const t=(from+n)%8;
          if(yield* ok(c[0]+ring[t][0],c[1]+ring[t][1])){d=t;break;}
          out=t;
        }
        // back at the start and about to repeat the first move: the loop is closed
        if(d>=0&&c[0]===a&&c[1]===0){if(first===null)first=d;else if(d===first)break;}
        cells.push([c,ring[out]]);
        if(d<0)break;
        c=[c[0]+ring[d][0],c[1]+ring[d][1]];from=(d+(d%2?5:6))%8;
      }
      // a clockwise loop only went round an island inside the area: keep looking further right
      let area=0;cells.forEach(([p],n)=>{const q=cells[(n+1)%cells.length][0];area+=p[0]*q[1]-q[0]*p[1];});
      if(area>=0||a>40){
        const line=[];
        for(const [p,d] of cells){// nudge each point out to where the limit really is
          let lo=0,hi=1;
          for(let n=0;n<3;n++){const m=(lo+hi)/2;if(allowed(i,sx+(p[0]+d[0]*m)*g,sy+(p[1]+d[1]*m)*g))lo=m;else hi=m;yield;}
          line.push([sx+(p[0]+d[0]*lo)*g,sy+(p[1]+d[1]*lo)*g]);
        }
        return line;
      }
      a++;while(!(yield* ok(a,0))&&a<40)a++;
    }
  }
  function showFence(i){
    const job=trace(i,E().pts[i]),mine=++fencing;
    const run=()=>{
      if(mine!==fencing)return;
      const until=performance.now()+10;
      do{const r=job.next();if(r.done){fence=r.value;drawEdge();return;}}while(performance.now()<until);
      setTimeout(run,4);
    };
    run();
  }
  const hideFence=()=>{fencing++;fence=null;drawEdge();};
  const dotAt=at=>E().pts.findIndex(p=>{const q=toEd(p);return Math.hypot(q[0]-at[0],q[1]-at[1])<24;});
  ed.onpointerdown=ev=>{
    const at=edPos(ev),was=text();ed.setPointerCapture(ev.pointerId);
    let i=dotAt(at);
    if(i<0){
      const pts=E().pts;
      if(pts.length>=8){say('Eight dots is the limit. Remove one first.');return;}
      // add a dot to whichever stretch of the side is closest
      const all=[[0,0],...pts,[1,0]].map(toEd);let best=1e9;
      for(let j=0;j<all.length-1;j++){
        const [A,B]=[all[j],all[j+1]],dx=B[0]-A[0],dy=B[1]-A[1],t=Math.max(0,Math.min(1,((at[0]-A[0])*dx+(at[1]-A[1])*dy)/(dx*dx+dy*dy||1)));
        const d=Math.hypot(at[0]-A[0]-t*dx,at[1]-A[1]-t*dy);if(d<best){best=d;i=j;}
      }
      const next=withE(D,{pts:[...pts.slice(0,i),fromEd(at),...pts.slice(i)],smooth:E().smooth});
      if(!fits(next)){say('A dot there would make a tile cross itself.');return;}
      D=next;
    }
    picked=i;grab={i,was};say('');changed();showFence(i);
  };
  ed.onpointermove=ev=>{
    if(!grab)return;
    let [x,y]=fromEd(edPos(ev));x=Math.max(-0.15,Math.min(1.15,x));y=Math.max(-0.65,Math.min(0.65,y));
    // travel towards the pointer in small steps, so the dot can never hop over the line
    const here=E().pts[grab.i],n=Math.min(40,Math.ceil(Math.hypot(x-here[0],y-here[1])/0.025))||1;
    const way=t=>[here[0]+(x-here[0])*t,here[1]+(y-here[1])*t];
    let reach=0,stopped=false;
    for(let k=1;k<=n&&!stopped;k++){
      if(allowed(grab.i,...way(k/n))){reach=k/n;continue;}
      stopped=true;
      let hi=k/n;for(let m=0;m<5;m++){const mid=(reach+hi)/2;if(allowed(grab.i,...way(mid)))reach=mid;else hi=mid;}
    }
    [x,y]=way(reach);
    say(stopped?'Stopped there: a tile would cross itself.':'');
    const pts=E().pts.slice();pts[grab.i]=[x,y];
    D=withE(D,{pts,smooth:E().smooth});changed();
  };
  ed.onpointerup=ed.onpointercancel=()=>{if(grab){remember(grab.was);grab=null;hideFence();}};
  // try a new shape for the selected side; says why if it will not go
  function offer(e_,why){
    const next=withE(D,e_);
    if(!fits(next)){say(why);return false;}
    say('');edit(()=>{D=next;picked=-1;});return true;
  }
  const remove=i=>{if(i>=0&&i<E().pts.length)offer({pts:E().pts.filter((_,j)=>j!==i),smooth:E().smooth},'Removing that dot would make a tile cross itself.');};
  ed.ondblclick=ev=>remove(dotAt(edPos(ev)));

  // canvas: drag to move around, or doodle on a tile
  const where=ev=>{const r=acv.getBoundingClientRect();return [ev.clientX-r.left,ev.clientY-r.top];};
  const invert=t=>{const d=t[0]*t[3]-t[1]*t[2];return [t[3]/d,-t[1]/d,-t[2]/d,t[0]/d,(t[2]*t[5]-t[3]*t[4])/d,(t[1]*t[4]-t[0]*t[5])/d];};
  const toWorld=p=>apT(invert(view(acv.clientWidth,acv.clientHeight).m),p);
  function tileAt(w){
    a.setTransform(1,0,0,1,0,0);
    for(const q of model.tiles){
      if(Math.abs(q.c[0]-w[0])>7||Math.abs(q.c[1]-w[1])>7)continue;
      const p=apT(invert(q.t),w);if(a.isPointInPath(shape[q.k].path,p[0],p[1]))return {q,p};
    }
    return null;
  }
  function zoomTo(z){setSlider('azoom',Math.max(6,Math.min(90,z)));draw();keep();}
  acv.onpointerdown=ev=>{
    if(ev.button)return;acv.setPointerCapture(ev.pointerId);points.set(ev.pointerId,where(ev));
    if(points.size===2){
      if(act&&act.kind==='doodle'){D.strokes.pop();clearInk();}act=null;
      const [p,q]=[...points.values()];pinching={d:Math.hypot(p[0]-q[0],p[1]-q[1]),z:val('azoom')};draw();return;}
    say('');
    if(tool==='move'){act={kind:'move',from:where(ev),pan:pan.slice()};return;}
    const hit=tileAt(toWorld(where(ev)));if(!hit)return;
    const was=text(),stroke={c:$('apen').value,w:val('awidth')/20/size(),on:strokeKey(hit.q.k),p:[tidyPoint(unbend(hit.p,shape[hit.q.k]))]};
    D.strokes.push(stroke);clearInk();act={kind:'doodle',was,stroke,tile:hit.q,last:hit.p};draw();
  };
  acv.onpointermove=ev=>{
    if(points.has(ev.pointerId))points.set(ev.pointerId,where(ev));
    if(pinching&&points.size===2){const [p,q]=[...points.values()];zoomTo(pinching.z*Math.hypot(p[0]-q[0],p[1]-q[1])/pinching.d);return;}
    if(!act)return;
    if(act.kind==='move'){
      const {m}=view(acv.clientWidth,acv.clientHeight),inv_=invert([m[0],m[1],m[2],m[3],0,0]),now=where(ev),d=apT(inv_,[now[0]-act.from[0],now[1]-act.from[1]]);
      pan=[act.pan[0]-d[0],act.pan[1]-d[1]];
      const far=Math.hypot(pan[0]-centre[0],pan[1]-centre[1]);if(far>60)pan=pan.map((v,i)=>centre[i]+(v-centre[i])*60/far);
    }else{
      // the line stays on the tile it started on
      const p=apT(invert(act.tile.t),toWorld(where(ev)));
      const s=shape[act.tile.k];a.setTransform(1,0,0,1,0,0);if(!a.isPointInPath(s.path,p[0],p[1]))return;
      const n=Math.ceil(Math.hypot(p[0]-act.last[0],p[1]-act.last[1])/0.12);
      for(let i=1;i<=n;i++)act.stroke.p.push(tidyPoint(unbend([act.last[0]+(p[0]-act.last[0])*i/n,act.last[1]+(p[1]-act.last[1])*i/n],s)));
      act.last=p;clearInk();
    }
    draw();
  };
  acv.onpointerup=acv.onpointercancel=ev=>{
    points.delete(ev.pointerId);if(pinching){if(!points.size)pinching=null;return;}
    if(act&&act.kind==='doodle'){remember(act.was);keep();}act=null;
  };
  acv.addEventListener('wheel',ev=>{ev.preventDefault();zoomTo(val('azoom')*Math.exp(-ev.deltaY*0.001));},{passive:false});

  // exports: one of each tile type, side by side
  const FILE=()=>({kite:'kite-dart',ab:'ammann-beenker',bee:'ammann-a2'})[D.tiling]||D.tiling;
  function oneEach(k){
    let x=0,h=0;
    const parts=shape.map((s,i)=>{
      const xs=s.def.map(p=>p[0]),ys=s.def.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=(Math.max(...xs)-x0)*k,hh=(Math.max(...ys)-y0)*k;
      const matrix=[k,0,0,k,x-x0*k,-y0*k];x+=w+k*0.5;h=Math.max(h,hh);
      return {i,matrix,loop:s.def.map(p=>apT(matrix,p))};
    });
    return {parts,w:x-k*0.5,h};
  }
  const sample=i=>colours()({turn:0,family:i*4,odd:!!INK[D.tiling]&&i===(D.tiling==='kite'||D.tiling==='bee'?1:0)});
  const svgInk=(i,id)=>ink(i).length?`<g clip-path="url(#${id})" fill="none" stroke-linecap="round" stroke-linejoin="round">`+
    ink(i).map(k=>`<path d="M${(k.p.length>1?k.p:[k.p[0],k.p[0]]).map(q=>f3(q[0])+' '+f3(q[1])).join('L')}" stroke="${k.c}" stroke-width="${f3(k.w)}"/>`).join('')+'</g>':'';
  const clips=()=>shape.map((s,i)=>`<clipPath id="t${i}"><path d="${dPath([s.def])}"/></clipPath>`).join('');
  function tileSvg(){
    const k=val('amm'),{parts,w,h}=oneEach(k);
    const body=parts.map(p=>`<g transform="matrix(${p.matrix.map(f3).join(' ')})"><path d="${dPath([shape[p.i].def])}" fill="${sample(p.i)}" stroke="#15161c" stroke-width="${f3(0.2/k)}"/>${svgInk(p.i,'t'+p.i)}</g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${f3(w)}mm" height="${f3(h)}mm" viewBox="0 0 ${f3(w)} ${f3(h)}"><defs>${clips()}</defs>${body}</svg>`;
  }
  function patternSvg(){
    const w=acv.clientWidth,h=acv.clientHeight,{s,m}=view(w,h),fill=colours(),lines=$('alines').checked;
    const d=shape.map(x=>dPath([thin(x.def,x.corners,0.002)])),doodles=shape.map((_,i)=>svgInk(i,'t'+i));
    const body=visible(w,h).map(q=>`<g transform="matrix(${mulT(m,q.t).map(v=>v.toFixed(4)).join(' ')})"><path d="${d[q.k]}" fill="${fill(q)}"`+
      (lines?` stroke="#15161c" stroke-width="${f3(1.1/s)}"`:'')+`/>${doodles[q.k]}</g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${clips()}</defs>${body}</svg>`;
  }
  function tilePicture(){
    const probe=oneEach(1),f=1200/Math.max(probe.w,probe.h),{parts,w,h}=oneEach(f),c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);
    const x=c.getContext('2d');
    for(const p of parts){x.save();x.setTransform(...p.matrix);x.fillStyle=sample(p.i);x.fill(shape[p.i].path);x.clip(shape[p.i].path);strokeOn(x,ink(p.i));x.restore();}
    const name=FILE()+'-tile.png';c.toBlob(b=>save(name,b));
  }
  function solid(cutter){
    say('Building the mesh…');
    setTimeout(()=>{const {parts,w,h}=oneEach(val('amm')),name=FILE()+(cutter?'-cutter':'-solid');
      save(name+'.zip',zip(name+'.stl',stl(mesh(cutter,{parts:parts.map(p=>({loops:[p.loop]})),w,h,height:val('adepth')}))));},30);
  }

  // controls
  for(const name of Object.keys(THEMES))$('atheme').append(new Option(name));
  $('akind').onchange=()=>{
    const was=text();D={...D,tiling:$('akind').value};picked=-1;say('');remember(was);changed();
  };
  document.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{D={...D,which:b.dataset.side};picked=-1;panel();drawEdge();keep();});
  // Two-piece tilings have less room, so ready-made shapes are squashed until they fit
  $('ashape').onchange=()=>{
    const p=PRESETS[$('ashape').value];$('ashape').value='';if(!p)return;
    // (upside down as a last resort, which often fits better against the other side)
    for(const f of INK[D.tiling]?[1,0.75,0.55,0.4,0.28,-0.75,-0.4,-0.2]:[1]){
      const e_={smooth:p.smooth,pts:p.pts.map(([x,y])=>[x,INK[D.tiling]?y*f:y])};
      if(fits(withE(D,e_))){offer(e_,'');return;}
    }
    say('That shape will not fit beside the other side. Flatten the other one first.');
  };
  $('arandom').onclick=()=>{
    const rose=!!INK[D.tiling];
    for(let tries=0;tries<300;tries++){
      const n=2+(Math.random()*(rose?2:3)|0),pts=Array.from({length:n},(_,i)=>[(i+0.5+Math.random()*0.8-0.4)/n,(Math.random()-0.5)*(rose?0.28:0.5)]);
      const e_={pts,smooth:Math.random()<0.7};
      if(fits(withE(D,e_))){offer(e_,'');return;}
    }
  };
  $('asmooth').onchange=()=>{
    if(!offer({pts:E().pts,smooth:$('asmooth').checked},'That would make a tile cross itself. Move the dots in a little first.'))$('asmooth').checked=E().smooth;
  };
  let sliding=null;
  const setAngle=v=>{if(sliding===null)sliding=text();D={...D,angle:Math.max(10,Math.min(80,v))};changed();};
  const settle=()=>{if(sliding!==null){remember(sliding);sliding=null;}};
  $('ahat').addEventListener('input',()=>setAngle(val('ahat')));
  $('ahatN').addEventListener('input',()=>{const v=$('ahatN').valueAsNumber;if(v>=10&&v<=80)setAngle(v);});
  for(const id of ['ahat','ahatN'])$(id).addEventListener('change',()=>{setAngle(val('ahat'));settle();});
  document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>{setAngle(+b.dataset.angle);setSlider('ahat',D.angle);settle();});
  $('adel').onclick=()=>remove(picked);
  const setAtool=t=>{tool=t;document.querySelectorAll('[data-atool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.atool===t));acv.style.cursor=t==='move'?'grab':'crosshair';};
  document.querySelectorAll('[data-atool]').forEach(b=>b.onclick=()=>setAtool(b.dataset.atool));
  $('aclear').onclick=()=>{const mine=s=>INK[D.tiling]?s.on.startsWith(INK[D.tiling]):s.on===D.tiling;if(D.strokes.some(mine))edit(()=>{D={...D,strokes:D.strokes.filter(s=>!mine(s))};});};
  for(const id of ['atheme','aby','alines'])$(id).onchange=()=>{draw();keep();};
  for(const id of ['azoom','azoomN','arot','arotN'])for(const type of ['input','change'])$(id).addEventListener(type,()=>{draw();keep();});
  $('asvg').onclick=()=>save(FILE()+'-tile.svg',tileSvg());$('apng').onclick=tilePicture;
  $('apatsvg').onclick=()=>save(FILE()+'-pattern.svg',patternSvg());
  $('apatpng').onclick=()=>{drawTiles();const name=FILE()+'-pattern.png';acv.toBlob(b=>save(name,b));};
  $('astl').onclick=()=>solid(false);$('acutter').onclick=()=>solid(true);
  $('asave').onclick=()=>save('aperiodic-project.json',JSON.stringify(wrapSave('aperiodic',design(),meta)));
  $('aopen').onclick=()=>$('afile').click();
  $('afile').onchange=async()=>{const f=$('afile').files[0];$('afile').value='';if(f)openFile(await f.text(),f.name);};
  // open an upgraded saved design (see project files); throws, changing nothing, if it does not check out
  function open(w){const next=parse(w.design);enter();edit(()=>{D=next;picked=-1;});meta=w.meta;}

  function enter(){
    if(on)return;
    stopReplay();if($('jelly').checked)stopJelly();$('breed').hidden=true;drag=null;lasso=null;lassoOn=false;
    layout();on=true;document.body.dataset.aper='1';
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',false));$('amode').setAttribute('aria-pressed',true);
    say('Aperiodic: patterns that never repeat. Your other designs are kept.');changed();
    try{localStorage.setItem('monotile-aper-on','1');}catch(err){}
  }
  function leave(){
    if(!on)return;
    on=false;act=null;delete document.body.dataset.aper;$('amode').setAttribute('aria-pressed',false);say('');showMode();redraw();
    try{localStorage.removeItem('monotile-aper-on');}catch(err){}
  }
  // the buttons along the top act on whichever editor is showing
  for(const [id,fn] of [['undo',undo],['redo',redo],['view',()=>{pan=centre.slice();setSlider('azoom',26);setSlider('arot',0);draw();keep();}],
      ['reset',()=>edit(()=>{const base=fresh_(),k=D.tiling;
        // only the tiling on screen goes back to its starting shape
        const mine=s=>INK[k]?s.on.startsWith(INK[k]):s.on===k;
        D={...D,strokes:D.strokes.filter(s=>!mine(s)),...(k==='spectre'?{pts:base.pts,smooth:base.smooth}:k==='hat'?{angle:60}:PAIRS[k]?{[PAIRS[k].store]:base[PAIRS[k].store]}:SOLO[k]?{[SOLO[k]]:base[SOLO[k]]}:{})};picked=-1;})]]){
    const usual=$(id).onclick;$(id).onclick=ev=>on?fn():usual(ev);
  }
  $('amode').onclick=enter;
  document.querySelectorAll('[data-mode]').forEach(b=>{const usual=b.onclick;b.onclick=ev=>{leave();usual(ev);};});
  addEventListener('keydown',ev=>{
    if(!on||ev.target.type==='number'||ev.target.type==='text')return;
    const k=ev.key.toLowerCase();
    if((ev.ctrlKey||ev.metaKey)&&k==='z'){ev.preventDefault();ev.shiftKey?redo():undo();}
    else if((ev.ctrlKey||ev.metaKey)&&k==='y'){ev.preventDefault();redo();}
  });

  const TIPS={
    amode:'Tiles that cover the plane without ever repeating',akind:'Which never-repeating tiling to play with',ahat:'Proportions of the hat tile: 60 is the hat, 30 the turtle',edge:'Drag the blue dots; the red dashed line shows how far the held dot can go. Click the line to add a dot, double-click one to remove it',
    ashape:'Start from a ready-made edge',arandom:'Try a random edge',asmooth:'Curved edges, or straight lines between dots',adel:'Remove the highlighted dot',
    aclear:'Remove every doodle',apen:'Doodle colour',awidth:'Thickness of the doodle line',atheme:'Colour scheme',aby:'What decides each tile’s colour',
    alines:'Show or hide the lines between tiles',azoom:'Make the tiles bigger or smaller',arot:'Turn the whole pattern',
    amm:'Real-world length of one short side of a tile, for SVG and 3D exports',asvg:'Save one of each tile as a vector file',apng:'Save one of each tile as a picture',
    apatsvg:'Save what is on screen as a vector file',apatpng:'Save what is on screen as a picture',adepth:'How tall the 3D print is',
    astl:'Save a solid 3D tile (STL file in a zip)',acutter:'Save a thin-walled outline for cutting (STL file in a zip)',asave:'Save your shapes and doodles to a file',aopen:'Open a design you saved earlier (any version, one tile, two tiles or aperiodic)'
  };
  for(const [id,tip] of Object.entries(TIPS)){const el=$(id);(el.closest('label,.sl')||el).title=tip;el.title=tip;}
  document.querySelector('[data-atool=move]').title='Drag the pattern around';
  document.querySelector('[data-atool=doodle]').title='Draw on a tile; every tile gets the same';

  try{const s=localStorage.getItem('monotile-aper');if(s){const w=upgradeSave(JSON.parse(s)),o=w.design;if(w.mode!=='aperiodic')throw 0;D=parse(o);meta=w.meta;
    if(Object.hasOwn(THEMES,o.theme))$('atheme').value=o.theme;if(['turn','family','odd'].includes(o.by))$('aby').value=o.by;$('alines').checked=o.lines!==false;}}catch(err){}
  for(const b of document.querySelectorAll('[data-angle]'))b.title='Jump to this shape';
  setAtool('move');
  new ResizeObserver(draw).observe($('main'));
  try{if(localStorage.getItem('monotile-aper-on'))enter();}catch(err){}
  return {get on(){return on;},enter,leave,open,get data(){return D;},outlines:()=>shape.map(s=>s.def),tiles:()=>model.tiles,fits,tileAt,toWorld};
})();
