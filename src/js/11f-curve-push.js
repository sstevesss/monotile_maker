// ---------- curves: a push keeps the straight sides it did not touch ----------
// A push is a movement of points that is nothing outside the brush and agrees on partner sides. So the exact outline is
// pushed by the push's own short steps (pushCarry, 08b): each side is cut where the movement starts and ends, only the
// part that moved is fitted again (bezFit), the rest stays as it was, and the cells are handed out from the new outline
// (cellsFor), so they stay the truth and gaps and overlaps stay impossible.
const PUSH_STILL=1e-3;          // lattice units: a point that moves less than this has not moved
const PUSH_KEEP=[0.25,4];        // an unmoved bit shorter than this (cells) is fitted with the part beside it: straight, curved
// the two parts of a curve cut at t (de Casteljau), and the part from a to b
function bezSplit(c,t){
  const p=lerp(c[0],c[1],t),q=lerp(c[1],c[2],t),r=lerp(c[2],c[3],t),u=lerp(p,q,t),v=lerp(q,r,t),m=lerp(u,v,t);
  return [[c[0],p,u,m],[m,v,r,c[3]]];
}
const bezPart=(c,a,b)=>{const left=b<1?bezSplit(c,b)[0]:c;return a>0?bezSplit(left,a/b)[1]:left;};
// Cut one piece into parts that moved and parts that did not: [{c, move, line}]. gone(p): how far point p moves.
function pushParts(c,mirror,gone,M){
  const N=24,moved=t=>gone(bezAt(...c,t))>PUSH_STILL,at=[];for(let i=0;i<=N;i++)at.push(moved(i/N));
  if(!at.includes(true))return [{c,move:false}];
  if(mirror)return [{c,move:true,line:true}];   // a piece on a mirror stays a line: its ends only slide along the mirror
  const edge=(lo,hi)=>{const was=moved(lo);for(let n=0;n<14;n++){const m=(lo+hi)/2;if(moved(m)===was)lo=m;else hi=m;}return (lo+hi)/2;};
  const cuts=[0];for(let i=1;i<=N;i++)if(at[i]!==at[i-1])cuts.push(edge((i-1)/N,i/N));cuts.push(1);
  const short=PUSH_KEEP[pieceStraight(c,0)?0:1],long=(a,b)=>{let l=0,q=M.to(bezAt(...c,a));for(let i=1;i<=8;i++){const p=M.to(bezAt(...c,a+(b-a)*i/8));l+=Math.hypot(p[0]-q[0],p[1]-q[1]);q=p;}return l;};
  const spans=[];
  for(let k=0;k+1<cuts.length;k++){
    const a=cuts[k],b=cuts[k+1],move=moved((a+b)/2)||long(a,b)<short,last=spans[spans.length-1];
    if(last&&last.move===move)last.b=b;else spans.push({a,b,move});
  }
  return spans.map(s=>({c:s.a===0&&s.b===1?c:bezPart(c,s.a,s.b),move:s.move}));
}
// Side pieces parts=[{c, move, line, sm: smooth where it starts}] pushed: the new points and flags, at most "most" pieces.
function pushRun(parts,carry,M,tol,most){
  // the moved parts beside each other are fitted as one; a corner with a real angle in it stays a corner
  const angled=(a,b)=>{const u=M.to(a.c[3]),v=M.to(a.c[2]),w=M.to(b.c[1]),x=[u[0]-v[0],u[1]-v[1]],y=[w[0]-u[0],w[1]-u[1]];
    return Math.abs(Math.atan2(x[0]*y[1]-x[1]*y[0],x[0]*y[0]+x[1]*y[1]))>0.02;};
  const groups=[];
  parts.forEach((p,i)=>{const g=groups[groups.length-1],joins=g&&p.move&&!p.line&&g.move&&!g.line&&(p.sm||!angled(parts[i-1],p));
    if(joins)g.parts.push(p);else groups.push({move:p.move,line:p.line,sm:p.sm,parts:[p]});});
  const fitted=groups.filter(g=>g.move&&!g.line).length,room=most-(groups.length-fitted);
  if(room<fitted)return null;
  const P=[],sm=[];let used=0,left=fitted;
  for(const g of groups){
    let pts;
    if(!g.move)pts=g.parts[0].c;
    else if(g.line)pts=bezLine(carry(g.parts[0].c[0]),carry(g.parts[0].c[3]));
    else{
      const dense=[];
      for(const {c} of g.parts){
        let long=0;for(let k=1;k<4;k++){const a=M.to(c[k-1]),b=M.to(c[k]);long+=Math.hypot(b[0]-a[0],b[1]-a[1]);}
        const n=Math.max(8,Math.min(200,Math.ceil(long*2)));
        for(let i=dense.length?1:0;i<=n;i++)dense.push(carry(bezAt(...c,i/n)));
      }
      const max=Math.max(1,Math.floor((room-used)/left)),f=bezFit(dense.map(M.to),tol,max).map(M.from);
      f[0]=dense[0];f[f.length-1]=dense[dense.length-1];used+=(f.length-1)/3;left--;pts=f;
    }
    if(!P.length){P.push(...pts);sm.push(false);}else{sm.push(!!g.sm);P.push(...pts.slice(1));}
    for(let k=3;k+1<pts.length;k+=3)sm.push(true);
    g.from=P.length-pts.length;
  }
  sm.push(false);
  // where a fitted run meets a part left as it was at a smooth point, its handle is turned along that part's, so there is no kink
  const turn=(j,h,other)=>{
    const p=M.to(P[j]),a=M.to(P[other]),b=M.to(P[h]),ux=p[0]-a[0],uy=p[1]-a[1],l=Math.hypot(ux,uy),len=Math.hypot(b[0]-p[0],b[1]-p[1]);
    if(l>1e-9)P[h]=M.from([p[0]+ux/l*len,p[1]+uy/l*len]);
  };
  groups.forEach((g,n)=>{
    if(!g.move||g.line)return;
    const a=g.from,z=n+1<groups.length?groups[n+1].from:P.length-1,prev=groups[n-1],next=groups[n+1];
    if(prev&&!prev.move&&sm[a/3])turn(a,a+1,a-1);
    if(next&&!next.move&&sm[z/3])turn(z,z-1,z+1);
  });
  return {P,sm};
}
// The curve "base" pushed by f, or base itself when the push does not reach the outline, or null when it cannot be done.
function pushCurve(base,f){
  const r=rigOf(base),move=pushCarry(f),M=curveMetric(),tol=0.3*curveTol(),seen=new Map();
  // (the same point is asked about again and again; a step that reaches nowhere near it is not worth working out)
  const carry=p=>{const k=p[0]+','+p[1];let q=seen.get(k);if(!q){seen.set(k,q=f.steps.some(st=>st.reaches(p[0],p[1],p[0],p[1]))?move(...p):p);}return q;};
  const gone=p=>{const q=carry(p);return Math.hypot(q[0]-p[0],q[1]-p[1]);};
  const P=base.P.slice(),sm=base.sm.slice();let any=false;
  for(let i=0;i<base.P.length;i++){
    const [,b,g,rev]=base.sd[i];if(b<i)continue;
    const p=base.P[i],n=(p.length-1)/3,half=b===i&&rev;   // a side that is its own partner: one half is done, the other follows
    let pieces=[];
    for(let k=0;k<n;k++)pieces.push({c:p.slice(3*k,3*k+4),sm:base.sm[i][k],mirror:pieceOnMirror(r,i,k)});
    if(half){
      const h=n>>1;
      if(n%2){const [x]=bezSplit(pieces[h].c,0.5);pieces=pieces.slice(0,h).concat({...pieces[h],c:x});}else pieces=pieces.slice(0,h);
    }
    // (a quick look first: a piece no step comes near cannot move)
    const near=c=>{const xs=c.map(q=>q[0]),ys=c.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);return f.steps.some(st=>st.reaches(x0,y0,x1,y1));};
    const parts=[];let hit=false;
    for(const q of pieces){
      const list=near(q.c)?pushParts(q.c,q.mirror,gone,M):[{c:q.c,move:false}];
      list.forEach((s,k)=>{parts.push({...s,sm:k?true:q.sm});if(s.move)hit=true;});
    }
    if(!hit)continue;
    const out=pushRun(parts,carry,M,tol,half?(CURVE_MAX-1)>>1:CURVE_MAX-1);if(!out)return null;
    let pts=out.P,flags=out.sm;
    if(half){
      pts=pts.concat(pts.slice(0,-1).reverse().map(q=>ap(g,q[0],q[1])));
      flags=flags.slice(0,-1).concat(true,flags.slice(0,-1).reverse());
    }
    any=true;P[i]=pts;sm[i]=flags;
    if(b!==i){P[b]=(rev?pts.slice().reverse():pts).map(q=>ap(g,q[0],q[1]));sm[b]=rev?flags.slice().reverse():flags.slice();}
  }
  if(!any)return base;
  const cur={...base,P,sm},rig=rigOf(cur);
  return rig.bad?null:rigCurve(rig,cur);   // (every point exactly where its partners put it)
}
// has the state a curve in use? A push from it keeps the curve, whether or not it has straight sides: a push must not turn
// a smooth outline into cells halfway through a session
const PUSH_FINER=4;
function keepsCurve(start){
  const base=start.curve;if(!base||G.fixed||G.strip)return false;
  const now=S;S=start;const sig=cellSig();S=now;return base.sig===sig;
}
// After a push from such a state has handed the cells out its own way: push the curve instead and hand the cells out from
// it. True: done. False: the outline cannot be pushed like that (it would cross itself or a neighbour, or come apart).
function pushKeeps(start,f){
  const base=start.curve,cur=pushCurve(base,f);
  if(cur===base){S.s=start.s.slice();S.h=start.h.slice();S.curve=base;}
  else{
    const was={s:S.s,h:S.h},r=cur&&(!doublesBack(cur)||doublesBack(base))&&cellsFor(cur);
    if(!r)return false;
    S.s=r.s;S.h=r.h;
    if([...Array(S.count).keys()].some(s=>!S.s.includes(s))||!whole()&&!tidy()){S.s=was.s;S.h=was.h;return false;}
    S.curve={...cur,sig:cellSig()};
  }
  cache=null;pushPaint(start,f);
  return true;
}
