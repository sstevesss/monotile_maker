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
// A push that piles the moved edge up against the still part folds it into a barb. The moved part leaves the still part as a
// wire bends: where the carried points d (metric, dense; was: the same points before the push) turn tighter than radius rmin,
// though they did not before, they are evened out, nothing else moving. lead, tail: the still points a smooth end runs on from.
const PUSH_BEND=1/6;   // of the brush's radius: the tightest a push may bend an edge
function pushBend(d,was,lead,tail,rmin){
  const radius=(a,b,c)=>{const x=b[0]-a[0],y=b[1]-a[1],u=c[0]-b[0],v=c[1]-b[1],t=Math.abs(Math.atan2(x*v-y*u,x*u+y*v));return t<1e-6?Infinity:(Math.hypot(x,y)+Math.hypot(u,v))/2/t;};
  const ds=rmin/3;
  // evenly spaced points along a line of points, each remembering whether it was that tight before the push
  const even=(pts,keep)=>{
    const run=[0];for(let i=1;i<pts.length;i++)run.push(run[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
    const L=run[run.length-1],n=Math.max(2,Math.min(400,Math.ceil(L/ds))),out=[],had=[];
    for(let k=0,i=1;k<=n;k++){const at=L*k/n;while(i<pts.length-1&&run[i]<at)i++;const u=run[i]>run[i-1]?Math.min(1,(at-run[i-1])/(run[i]-run[i-1])):0;
      out.push(lerp(pts[i-1],pts[i],u));had.push(keep[u<0.5?i-1:i]);}
    return {out,had};
  };
  const old=even(was,was.map(()=>false)).out,tight=old.map((p,i)=>i>0&&i<old.length-1&&radius(old[i-1],p,old[i+1])<rmin);
  const before=d.map((_,i)=>tight[Math.round(i/(d.length-1)*(old.length-1))]);
  let {out:p,had}=even(d,before);
  // the ends stay; a ghost one step back along the still part holds the tangent there
  const ghost=(end,from)=>{const l=Math.hypot(end[0]-from[0],end[1]-from[1])||1,s=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]);return [end[0]+(end[0]-from[0])/l*s,end[1]+(end[1]-from[1])/l*s];};
  const a=lead?ghost(p[0],lead):null,z=tail?ghost(p[p.length-1],tail):null;
  let q=(a?[a]:[]).concat(p,z?[z]:[]),keep=(a?[true]:[]).concat(had,z?[true]:[]),changed=false;
  for(let it=0;it<400;it++){
    const n=q.length,mark=new Uint8Array(n);let any=false;
    for(let i=1;i<n-1;i++)if(!keep[i]&&radius(q[i-1],q[i],q[i+1])<rmin){any=true;for(let j=Math.max(1,i-3);j<=Math.min(n-2,i+3);j++)mark[j]=1;}
    if(!any)break;
    changed=true;
    const next=q.slice(),lo=a?2:1,hi=n-(z?3:2);   // (the run's own ends, and the ghosts beyond them, stay)
    for(let i=lo;i<=hi;i++)if(mark[i])next[i]=[(q[i-1][0]+2*q[i][0]+q[i+1][0])/4,(q[i-1][1]+2*q[i][1]+q[i+1][1])/4];
    q=next;
  }
  return changed?q.slice(a?1:0,q.length-(z?1:0)):d;
}
// the point of the line through pts nearest q
function nearOn(pts,q){
  let best=pts[0],near=Infinity;
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],dx=pts[i][0]-a[0],dy=pts[i][1]-a[1],u=Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/(dx*dx+dy*dy||1))),x=a[0]+u*dx,y=a[1]+u*dy,d=(q[0]-x)**2+(q[1]-y)**2;
    if(d<near){near=d;best=[x,y];}
  }
  return best;
}
// The painting goes where the outline goes: where a push's edge was evened out (pushBend), what lies beside it moves the same
// little way further. list[s]: [point, offset] in tile s's own coordinates. The answer: the offset at a lattice point.
const PUSH_BENT_FAR=2;   // cells from the edge where it has faded away
function pushBentAt(list,M){
  const met=list.map(l=>l&&l.map(([p,d])=>{const q=M.to(p);return [q[0],q[1],d[0],d[1]];}));
  return (x,y)=>{
    const o=ownerAt(x,y),l=met[o.s];if(!l)return [0,0];
    const q=M.to(ap(inv(o.t),x,y));let sum=0,u=0,v=0,near=PUSH_BENT_FAR;
    for(const e of l){
      const dx=e[0]-q[0],dy=e[1]-q[1];if(dx>=PUSH_BENT_FAR||dx<=-PUSH_BENT_FAR||dy>=PUSH_BENT_FAR||dy<=-PUSH_BENT_FAR)continue;
      const r=Math.hypot(dx,dy);if(r>=PUSH_BENT_FAR)continue;
      const w=(1-r/PUSH_BENT_FAR)/(r+0.05)**2;sum+=w;u+=w*e[2];v+=w*e[3];if(r<near)near=r;
    }
    if(!sum)return [0,0];
    const fade=Math.min(1,(PUSH_BENT_FAR-near)/(PUSH_BENT_FAR-0.3))/sum,d=linOf(o.t,[u*fade,v*fade]);
    return d;
  };
}
// Points all but on top of each other (a cut beside an old point, push after push) are taken out: a piece shorter than
// PUSH_APART is joined with a neighbour into one curve, with the same two ends and the same way in and out, if that stays
// within the fit's tolerance. kept[k]: piece k must stay exactly as it is (a straight side the push did not reach).
const PUSH_APART=1.5;   // cells
function pushThin(P,sm,kept,M,tol){
  const stuck=new Set();
  const size=c=>{const a=M.to(c[0]),b=M.to(c[3]);return Math.hypot(b[0]-a[0],b[1]-a[1]);};
  const way=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return l>1e-9?[x/l,y/l]:null;};
  // one curve for the pieces a and b, or null: {c, err}
  const join=(a,b,joint)=>{
    const A=a.map(M.to),B=b.map(M.to),into=way(A[2],A[3])||way(A[0],A[3]),out=way(B[0],B[1])||way(B[0],B[3]);
    if(!joint&&into&&out&&Math.abs(Math.atan2(into[0]*out[1]-into[1]*out[0],into[0]*out[0]+into[1]*out[1]))>0.02)return null;   // a corner stays
    const d=[];for(const c of [A,B])for(let i=d.length?1:0;i<=24;i++)d.push(bezAt(...c,i/24));
    let c=bezFit(d,tol,1);if(c.length!==4)return null;
    const t1=way(A[0],A[1])||way(A[0],A[3]),t2=way(B[3],B[2])||way(B[3],B[0]),turn=(e,h,t)=>{const l=Math.hypot(h[0]-e[0],h[1]-e[1]);return t?[e[0]+t[0]*l,e[1]+t[1]*l]:h;};
    c=[d[0],turn(d[0],c[1],t1),turn(d[d.length-1],c[2],t2),d[d.length-1]];
    const line=[];for(let i=0;i<=64;i++)line.push(bezAt(...c,i/64));
    let err=0;for(const q of d){const r=nearOn(line,q);err=Math.max(err,Math.hypot(r[0]-q[0],r[1]-q[1]));}
    return err<=tol?{c:[a[0],M.from(c[1]),M.from(c[2]),b[3]],err}:null;
  };
  for(;;){
    let k=-1,least=PUSH_APART;
    for(let i=0;i<kept.length;i++){const l=size(P.slice(3*i,3*i+4));if(l<least&&!stuck.has(P[3*i])){least=l;k=i;}}
    if(k<0||kept.length<2)return;
    let best=null;
    for(const i of [k-1,k]){   // joined with the piece before, or the one after: pieces i and i+1
      if(i<0||i+1>=kept.length)continue;
      const other=i===k?i+1:i,a=P.slice(3*i,3*i+4),b=P.slice(3*i+3,3*i+7);
      // two lines in one line (along a mirror, say) become one line, exactly; else a long untouched side is left alone
      const inLine=pieceStraight(a,0)&&pieceStraight(b,0)&&pieceStraight(bezLine(a[0],b[3]),0)&&nearOn([M.to(a[0]),M.to(b[3])],M.to(a[3])).every((v,j)=>Math.abs(v-M.to(a[3])[j])<1e-3);
      if(!inLine&&kept[other]&&size(P.slice(3*other,3*other+4))>=PUSH_APART)continue;
      const r=inLine?{c:bezLine(a[0],b[3]),err:0}:join(a,b,sm[i+1]);
      if(r&&(!best||r.err<best.err))best={...r,i,kept:kept[i]&&kept[i+1]};
    }
    if(!best){stuck.add(P[3*k]);continue;}
    P.splice(3*best.i,7,...best.c);sm.splice(best.i+1,1);kept.splice(best.i,2,best.kept&&pieceStraight(best.c,0));
  }
}
// Side pieces parts=[{c, move, line, sm: smooth where it starts}] pushed: the new points and flags, at most "most" pieces.
function pushRun(parts,carry,M,tol,most,rmin){
  // the moved parts beside each other are fitted as one; a corner with a real angle in it stays a corner
  const angled=(a,b)=>{const u=M.to(a.c[3]),v=M.to(a.c[2]),w=M.to(b.c[1]),x=[u[0]-v[0],u[1]-v[1]],y=[w[0]-u[0],w[1]-u[1]];
    return Math.abs(Math.atan2(x[0]*y[1]-x[1]*y[0],x[0]*y[0]+x[1]*y[1]))>0.02;};
  const groups=[];
  parts.forEach((p,i)=>{const g=groups[groups.length-1],joins=g&&p.move&&!p.line&&g.move&&!g.line&&(p.sm||!angled(parts[i-1],p));
    if(joins)g.parts.push(p);else groups.push({move:p.move,line:p.line,sm:p.sm,parts:[p]});});
  const fitted=groups.filter(g=>g.move&&!g.line).length,room=most-(groups.length-fitted);
  if(room<fitted)return null;
  const P=[],sm=[],off=[];let used=0,left=fitted;
  for(const g of groups){
    let pts;
    if(!g.move)pts=g.parts[0].c;
    else if(g.line)pts=bezLine(carry(g.parts[0].c[0]),carry(g.parts[0].c[3]));
    else{
      const dense=[],was=[];
      for(const {c} of g.parts){
        let long=0;for(let k=1;k<4;k++){const a=M.to(c[k-1]),b=M.to(c[k]);long+=Math.hypot(b[0]-a[0],b[1]-a[1]);}
        const n=Math.max(8,Math.min(200,Math.ceil(long*2)));
        for(let i=dense.length?1:0;i<=n;i++){const v=bezAt(...c,i/n);was.push(v);dense.push(carry(v));}
      }
      // the still point beside a smooth end of the run, if there is one
      const n=groups.indexOf(g),prev=groups[n-1],next=groups[n+1];
      const lead=prev&&!prev.move&&g.sm?M.to(bezAt(...prev.parts[prev.parts.length-1].c,0.9)):null;
      const tail=next&&!next.move&&next.sm?M.to(bezAt(...next.parts[0].c,0.1)):null;
      const met=dense.map(M.to),bent=pushBend(met,was.map(M.to),lead,tail,1.5*rmin);   // (aimed higher: the fit may tighten it again)
      if(bent!==met)met.forEach((q,i)=>{const to=nearOn(bent,q);if(Math.hypot(to[0]-q[0],to[1]-q[1])>0.05){const b=M.from(to);off.push([dense[i],[b[0]-dense[i][0],b[1]-dense[i][1]]]);}});
      const max=Math.max(1,Math.floor((room-used)/left)),f=bezFit(bent,tol,max).map(M.from);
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
  // (which pieces may not be changed: straight ones the push left alone, and lines on a mirror)
  const kept=[];
  groups.forEach((g,n)=>{
    const z=n+1<groups.length?groups[n+1].from:P.length-1;
    for(let k=g.from;k<z;k+=3)kept.push(g.line||!g.move&&pieceStraight(P,k/3));
  });
  pushThin(P,sm,kept,M,tol);
  return {P,sm,off};
}
// The curve "base" pushed by f, or base itself when the push does not reach the outline, or null when it cannot be done.
function pushCurve(base,f){
  const r=rigOf(base),move=pushCarry(f),M=curveMetric(),tol=0.3*curveTol(),rmin=Math.max(0.6,f.brush*PUSH_BEND),seen=new Map();
  // (the same point is asked about again and again; a step that reaches nowhere near it is not worth working out)
  const carry=p=>{const k=p[0]+','+p[1];let q=seen.get(k);if(!q){seen.set(k,q=f.steps.some(st=>st.reaches(p[0],p[1],p[0],p[1]))?move(...p):p);}return q;};
  const gone=p=>{const q=carry(p);return Math.hypot(q[0]-p[0],q[1]-p[1]);};
  const P=base.P.slice(),sm=base.sm.slice(),off=[];let any=false;f.bent=null;
  const offAt=(s,g,p,d)=>(off[s]||(off[s]=[])).push([g?ap(g,p[0],p[1]):p,g?linOf(g,d):d]);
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
    const out=pushRun(parts,carry,M,tol,half?(CURVE_MAX-1)>>1:CURVE_MAX-1,rmin);if(!out)return null;
    let pts=out.P,flags=out.sm;
    if(half){
      pts=pts.concat(pts.slice(0,-1).reverse().map(q=>ap(g,q[0],q[1])));
      flags=flags.slice(0,-1).concat(true,flags.slice(0,-1).reverse());
    }
    any=true;P[i]=pts;sm[i]=flags;
    // (the partner's side moves the same way; so does the other half of a side that is its own partner)
    for(const [p0,d] of out.off){offAt(base.sd[i][0],null,p0,d);offAt(base.sd[b][0],g,p0,d);}
    if(b!==i){P[b]=(rev?pts.slice().reverse():pts).map(q=>ap(g,q[0],q[1]));sm[b]=rev?flags.slice().reverse():flags.slice();}
  }
  if(!any)return base;
  const cur={...base,P,sm},rig=rigOf(cur);
  if(off.length)f.bent=pushBentAt(off,M);
  return rig.bad?null:rigCurve(rig,cur);   // (every point exactly where its partners put it)
}
// has the state a curve in use? A push from it keeps the curve, whether or not it has straight sides: a push must not turn
// a smooth outline into cells halfway through a session
const PUSH_FINER=4;
function keepsCurve(start){
  const base=start.curve;if(!base||G.fixed||G.strip)return false;
  const now=S;S=start;const sig=cellSig();S=now;return base.sig===sig;
}
// A grab near a turning point meets its own turned copy, and the two cancel: the edge hardly moves. So a press that near takes
// hold this far (of the brush's reach) beside the turning point, along the edge; the point itself stays. d: the drag, g: where
// the pointer is now. The answer: how far the press and the pointer are both moved along, in lattice units.
const PUSH_HOLD=0.4;
function pushHold(d,g){
  let h=d.hold;
  if(h&&h.sure)return h.by;
  const M=d.M,scr=p=>[M.a*p[0]+M.c*p[1],M.b*p[0]+M.d*p[1]],from=scr(d.from),reach=PUSH_HOLD*(d.R||pushRadius(M));
  const apart=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  if(!h){h=d.hold={by:[0,0],sure:true,arms:holdArms(d,scr,from,reach)};}
  const arms=h.arms;if(!arms)return h.by;
  // how far along each way out of the turning point the press is
  const at=arms.map(arm=>{let best=null,run=0;
    for(let k=1;k<arm.length;k++){
      const a=scr(arm[k-1]),b=scr(arm[k]),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),u=l?Math.max(0,Math.min(1,((from[0]-a[0])*dx+(from[1]-a[1])*dy)/(l*l))):0;
      const off=apart(from,[a[0]+u*dx,a[1]+u*dy]);if(!best||off<best.off-1e-9)best={off,along:run+u*l};
      run+=l;
    }
    return best;});
  const armAt=(arm,along)=>{let run=0;for(let k=1;k<arm.length;k++){const l=apart(scr(arm[k-1]),scr(arm[k]));if(run+l>=along&&l)return lerp(arm[k-1],arm[k],(along-run)/l);run+=l;}return arm[arm.length-1];};
  let n=at[0].along-at[1].along>3?0:at[1].along-at[0].along>3?1:-1;
  if(n<0){   // pressed on the turning point itself: the way the drag goes picks the side, and it stays picked
    const v=scr([g[0]-d.from[0],g[1]-d.from[1]]),to=arms.map(arm=>{const a=scr(armAt(arm,reach)),b=scr(arm[0]);return v[0]*(a[0]-b[0])+v[1]*(a[1]-b[1]);});
    n=to[1]>to[0]?1:0;h.sure=Math.hypot(v[0],v[1])>=8;
  }else h.sure=true;
  const arm=arms[n],a=at[n].along,on=armAt(arm,a),off=apart(from,scr(on)),far=Math.sqrt(Math.max(0,reach*reach-off*off));
  if(far<=a)return h.by=[0,0];
  const to=armAt(arm,far);h.by=[to[0]-on[0],to[1]-on[1]];
  if(h.sure&&d.info){   // the arrows stand where the edge is taken hold of
    const now=S,c=cache;S=d.start;cache=null;
    try{const l=pushInfo(P(screen(),d.from[0]+h.by[0],d.from[1]+h.by[1]),{s:d.info.s,t:d.info.t},'push',true);if(l.g&&l.q){d.info.g=l.g;d.info.t=l.t;d.info.q=l.q;d.info.held=true;}}
    finally{S=now;cache=c;}
  }
  return h.by;
}
// the two ways along the outline out of the turning point the press is near, or null (a turning point a mirror runs through
// is pinned for good, and left as it is). Worked out at the press, on the state as it was then.
function holdArms(d,scr,from,reach){
  const o=d.info||ownerAtIn(d.from[0],d.from[1]);if(o.s===AIR)return null;
  const marks=symmetryMarks(o.s),onMirrorLine=p=>marks.mirrors.some(([a,b])=>Math.abs((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))<1e-6*Math.hypot(b[0]-a[0],b[1]-a[1]));
  let T=null,near=reach;
  for(const {p} of marks.turns){const w=ap(o.t,...p),q=scr(w),far=Math.hypot(q[0]-from[0],q[1]-from[1]);if(far<near&&!onMirrorLine(p)){near=far;T=w;}}
  if(!T)return null;
  const loop=curveLoop(d.start.curve,o.s).map(p=>ap(o.t,...p)),n=loop.length,at=scr(T);
  let k=0,best=Infinity;
  for(let i=0;i<n;i++){
    const a=scr(loop[i]),b=scr(loop[(i+1)%n]),dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((at[0]-a[0])*dx+(at[1]-a[1])*dy)/(dx*dx+dy*dy||1))),off=Math.hypot(at[0]-a[0]-u*dx,at[1]-a[1]-u*dy);
    if(off<best){best=off;k=i;}
  }
  if(best>d.M.s)return null;
  return [1,-1].map(way=>{
    const arm=[T];let run=0;
    for(let i=0;i<n&&run<2*reach;i++){const p=loop[((way>0?k+1+i:k-i)%n+n)%n],a=scr(arm[arm.length-1]),b=scr(p);run+=Math.hypot(b[0]-a[0],b[1]-a[1]);arm.push(p);}
    return arm;
  });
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
