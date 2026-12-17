// ---------- aperiodic mode ----------
// A separate editor, written as one closure split over files 27a-27g (they only work joined, in order). Only the shapes of sides change; the layouts come from the substitutions above.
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
  let on=false,model=null,centre=[0,0],pan=[0,0],shape=null,past=[],future=[],picked=-1,tool='push',act=null,pinching=null,queued=false;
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
  function outlines(d,defOnly){
    // defOnly: the straight copies (ref) are left out (nobody reads them)
    if(d.tiling==='spectre'){const c=curve(d);return [{def:spectreOutline(c),ref:defOnly?null:spectreOutline(straightCurve(c)),sides:Array(14).fill(c.length-1)}];}
    if(d.tiling==='ab'){
      const now=curve(d.ab),flat_=straightCurve(now);
      return [0,1].map(col=>({def:abOutline(col,now),ref:defOnly?null:abOutline(col,flat_),sides:Array(4).fill(now.length-1)}));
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
      return [0,1].map(col=>({def:pairOutline(d.tiling,col,now),ref:defOnly?null:pairOutline(d.tiling,col,flat_),sides:pair.arrows[col].map(([name])=>now[name].length-1)}));
    }
    const sides=(a,b)=>{const v=hatShape(a,b),out=[];for(let i=0;i<14;i++){const P=v[i],Q=v[(i+1)%14];for(let j=0;j<8;j++)out.push([P[0]+(Q[0]-P[0])*j/8,P[1]+(Q[1]-P[1])*j/8]);}return out;};
    const th=d.angle*Math.PI/180;
    return [{def:sides(2*Math.cos(th),2*Math.sin(th)),ref:defOnly?null:sides(1,ROOT3),sides:Array(14).fill(8)}];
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
  // (fits reads only the outlines as they are now: the straight copies are left out)
  const fits=d=>d.tiling==='hat'||!outlines(d,true).some(o=>crosses(o.def));
  // the same numbers (a point list or a list of whole numbers)?
  const sameList=(a,b)=>{if(a.length!==b.length)return false;for(let i=0;i<a.length;i++){const p=a[i],q=b[i];if(p!==q&&(typeof p!=='object'||p[0]!==q[0]||p[1]!==q[1]))return false;}return true;};
  // R2 batch C item 18: a tile shape that comes out exactly as before (Undo of a doodle, a colour change) is the same object, so
  // what is kept on it (its lighter outlines, the doodles bent to it, the picture of them) is not made again
  function rebuild(){
    const was=shape;
    shape=outlines(D).map(({def,ref,sides},n)=>{
      const old=was&&was[n];
      if(old&&old.src&&sameList(old.src.def,def)&&sameList(old.src.ref,ref)&&sameList(old.src.sides,sides)){old.ink=null;return old;}
      // where each side starts in the list of outline points
      const cornerList=()=>{let at=0;return sides.map(n=>{const from=at;at+=n;return from;});};
      // doodles are bent using a dozen points per side, which is plenty and much quicker
      const corners=cornerList,few=[];
      corners(def.length).forEach((from,c,all)=>{const to=c+1<all.length?all[c+1]:def.length,m=Math.min(12,to-from);
        for(let j=0;j<m;j++)few.push(from+Math.round(j*(to-from)/m));});
      return {src:{def,ref,sides},def,corners:corners(def.length),path:pathFrom(def),light:new Map(),
        ref:few.map(i=>ref[i]),move:few.map(i=>[def[i][0]-ref[i][0],def[i][1]-ref[i][1]]),ink:null};
    });
  }
