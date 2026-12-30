// ---------- the paper bauble (phase 22): the Ball view's pattern on a flat sheet of card that is cut, folded and glued ----------
// Petals grow from a flat bottom cap, with glue teeth on one side of each and a separate flat lid (reviews/22-bauble-research.md;
// the working model is tools/make_bauble_sheet.py). A petal is bent one way only, along its length, so it lies on a cylinder of
// radius R that touches the ball down the petal's middle. Two such cylinders a petal apart cross in a flat curve, so the petal's
// flat half width is w(s) = R tan(180/N) cos(s/R), s being the distance from the equator along the middle, and neighbouring
// edges are exactly the same line. Worked out from the geometry; the same formula is at The Math Doctors, "Making a Sphere
// from Flat Material" (https://www.themathdoctors.org/?p=4260).
const BK_SIZE=[40,110],BK_PETALS=[8,10,12,14,16],BK_CUT={small:70,medium:65,large:58},BK_GAP=3,BK_BLEED=1,BK_DPI=300,BK_PRE=60,BK_SIDE=4096,BK_TINY=5;
let bkSet={size:75,petals:12,cap:'medium',teeth:true,paper:'a4',file:'pdf'};
function bkRead(o){
  o=o&&typeof o==='object'?o:{};
  bkSet={size:typeof o.size==='number'&&isFinite(o.size)?Math.round(Math.min(BK_SIZE[1],Math.max(BK_SIZE[0],o.size))):75,
    petals:BK_PETALS.includes(o.petals)?o.petals:12,cap:Object.hasOwn(BK_CUT,o.cap)?o.cap:'medium',teeth:o.teeth!==false,
    paper:Object.hasOwn(PAPERS,o.paper)?o.paper:'a4',file:o.file==='svg'?'svg':'pdf'};
  if($('bkSize'))setSlider('bkSize',bkSet.size);
}
// ----- the pieces, about the middle of the flower and of the lid -----
function bkShape(size,petals,cap,teeth){
  const R=size/2,N=petals,CUT=BK_CUT[cap]*Math.PI/180,HALF=Math.PI/N,SC=R*CUT,HUB=R*Math.cos(CUT),w=s=>R*Math.tan(HALF)*Math.cos(s/R),pet=[];
  for(let i=0;i<N;i++){
    const a=Math.PI/2+HALF-i*2*HALF,d=[Math.cos(a),-Math.sin(a)];
    pet.push({i,o:[d[0]*(HUB+SC),d[1]*(HUB+SC)],d,e:[-d[1],d[0]],lon:i*2*HALF});
  }
  const at=(p,s,u)=>[p.o[0]+p.d[0]*s+p.e[0]*u,p.o[1]+p.d[1]*s+p.e[1]*u];
  const edge=(p,side,s0,s1,n=60)=>Array.from({length:n+1},(_,k)=>{const s=s0+(s1-s0)*k/n;return at(p,s,side*w(s));});
  const outline=p=>[...edge(p,-1,-SC,SC),...edge(p,1,SC,-SC)];
  // the teeth of the first petal (every petal is the same, turned): three a seam at the model's share of the length,
  // more on a big ball, with some always near the equator, where gaps show
  const tl=[];
  if(teeth){
    const count=Math.max(3,Math.floor(2*SC/22)),others=pet.slice(1).map(outline);
    const tooth=(f,long,taken)=>{const s0=f*SC-long/2,s1=Math.min(SC,f*SC+long/2),t=psTooth(edge(pet[0],1,s1,s0,20),6,[...others,...taken]);return t&&{s0,s1,depth:t.depth,base:t.base,rim:t.rim};};
    let where=count===3?[-0.282,0.188,0.659]:Array.from({length:count},(_,k)=>-0.5+1.16*k/(count-1));
    // on a small ball the petals lie too close together there for the lowest tooth: all start higher up, as low as one fits
    let low=where[0];while(low<0.3&&!tooth(low,Math.min(13,(0.66-low)/(count-1)*SC*0.85),[]))low+=0.04;
    if(low>where[0])where=where.map((f,k)=>low+(0.66-low)*k/(count-1));
    const long=Math.min(13,(where[1]-where[0])*SC*0.85);
    for(const f of where){const t=tooth(f,long,tl.map(t=>t.rim));if(t)tl.push(t);}
  }
  // a tooth of petal i is the first petal's, turned about the middle of the flower
  const turn=i=>{const a=i*2*HALF,c=Math.cos(a),s=Math.sin(a);return q=>[c*q[0]-s*q[1],s*q[0]+c*q[1]];};
  // the lid: seen from outside, side k fits the end of petal k (its longitude runs the other way round from the bottom cap's)
  const rc=HUB/Math.cos(HALF),corner=Array.from({length:N},(_,k)=>{const a=-Math.PI/2+(2*k-1)*HALF;return [rc*Math.cos(a),-rc*Math.sin(a)];});
  const side=2*HUB*Math.tan(HALF),dep=Math.min(5,Math.max(2.5,side*0.9)),inset=Math.min(2.6,side*0.28);
  const lidTabs=corner.map((a,k)=>{
    const b=corner[(k+1)%N],d=[(b[0]-a[0])/side,(b[1]-a[1])/side],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],o=[mid[0]/HUB,mid[1]/HUB];
    return {a,b,o,mid,rim:[a,[a[0]+d[0]*inset+o[0]*dep,a[1]+d[1]*inset+o[1]*dep],[b[0]-d[0]*inset+o[0]*dep,b[1]-d[1]*inset+o[1]*dep],b]};
  });
  return {R,N,CUT,HALF,SC,HUB,w,at,edge,outline,pet,tl,turn,corner,side,dep,lidTabs,teeth};
}
// the lines of the instructions, broken to fit `wide` mm
function bkWrap(text,wide,size){
  const out=[];let line='';
  for(const word of text.split(' ')){const next=line?line+' '+word:word;if(line&&psTextW(next,size)>wide){out.push(line);line=word;}else line=next;}
  if(line)out.push(line);return out;
}
// where everything lies on the page; fits: false when something would touch or leave the margin
function bkLayout(size,petals,cap,teeth,paper){
  const Q=bkShape(size,petals,cap,teeth),{N,SC,pet}=Q,[W,H]=PAPERS[paper],M=PS_MARGIN;
  // the flower: at the top, in the middle across
  const flower=pet.map(Q.outline);
  if(teeth)for(let i=0;i<N;i++)for(const t of Q.tl)flower.push(t.rim.map(Q.turn(i)));
  else for(const p of pet){const c=Q.at(p,SC+3.4,0);flower.push([[c[0]-2,c[1]-2],[c[0]+2,c[1]-2],[c[0]+2,c[1]+2],[c[0]-2,c[1]+2]]);}   // (the numbers past the tips)
  const fb=psBox(flower.flat()),mid=[W/2-(fb[0]+fb[2])/2,M-fb[1]],move=(o,q)=>[q[0]+o[0],q[1]+o[1]];
  // the lid at the lower right
  const lb=psBox(Q.lidTabs.flatMap(t=>t.rim)),lidMid=[W-M-lb[2],H-M-lb[3]],lid=Q.lidTabs.map(t=>t.rim.map(q=>move(lidMid,q)));
  const lidLeft=lidMid[0]+lb[0];
  // the print check at the lower left, the words above it
  const ry=H-M-4.5,ruler=[M+2,ry],size3=3.1,wide=Math.min(150,lidLeft-BK_GAP-M-1);
  const lines=[`Print at 100% ("Actual size"), on card of 160 to 200 gsm.`,
    'Cut the solid lines. Fold the dotted ones back, away from the print.',
    'Write 1 on the back of petal 1, near its tip.','Curl each petal over a pencil, printed side out.',
    'The middle of the flower is the bottom of the ball: start there and work up.',
    teeth?'Glue the grey teeth behind the next petal.':'Tape the petals edge to edge on the inside.',
    ...(teeth?['A bit of tape inside helps where the ball is widest.']:[]),
    'Poke a hole at the small circle in the lid. Put a ribbon through and knot it inside.',
    'Glue the lid on last, its grey flaps inside: flap 1 behind petal 1.'
  ].flatMap(t=>bkWrap(t,Math.max(40,wide),size3));
  const wy=ry-9-(size3*2+size3*1.4*(lines.length-1)),words=psWords(M+1,wy,'Paper bauble',lines,size3);
  const boxes=words.map(t=>{const x1=t.x+psTextW(t.t,t.size,t.bold),h=t.size*0.6;return [[t.x,t.y-h],[x1,t.y-h],[x1,t.y+h],[t.x,t.y+h]];});
  boxes.push([[M,ry-3],[M+109,ry-3],[M+109,ry+4.5],[M,ry+4.5]]);
  const placed=flower.map(p=>p.map(q=>move(mid,q))),lidAll=Q.corner.map(q=>move(lidMid,q));
  const inPage=p=>p.every(q=>q[0]>=M-1e-6&&q[0]<=W-M+1e-6&&q[1]>=M-1e-6&&q[1]<=H-M+1e-6);
  const lidParts=[lidAll,...lid];
  const fits=placed.every(inPage)&&lidParts.every(inPage)&&boxes.every(inPage)&&
    !placed.some(f=>lidParts.some(l=>psNear(f,l,BK_GAP,true))||boxes.some(b=>psNear(f,b,BK_GAP,true)))&&
    !lidParts.some(l=>boxes.some(b=>psNear(l,b,BK_GAP,true)));
  return {...Q,W,H,paper,mid,lidMid,flower:placed,lid:lidParts,boxes,words,ruler,fits};
}
// the biggest ball this paper takes with these choices
const bkMostOf=new Map();
function bkMost(petals,cap,teeth,paper){
  const key=[petals,cap,teeth,paper].join();let v=bkMostOf.get(key);
  if(v===undefined){let lo=BK_SIZE[0],hi=BK_SIZE[1];
    while(lo<hi){const m=Math.ceil((lo+hi)/2);if(bkLayout(m,petals,cap,teeth,paper).fits)lo=m;else hi=m-1;}
    bkMostOf.set(key,v=lo);}
  return v;
}
let bkPlanned=null;
function bkPlan(){
  const s=bkSet,most=bkMost(s.petals,s.cap,s.teeth,s.paper),size=Math.min(s.size,most),key=[size,s.petals,s.cap,s.teeth,s.paper].join();
  if(!bkPlanned||bkPlanned.key!==key)bkPlanned={key,plan:{...bkLayout(size,s.petals,s.cap,s.teeth,s.paper),size,most}};
  return bkPlanned.plan;
}
// (turned every way, a bare 6 could be read as a 9)
const bkNo=n=>n===6||n===9?n+'.':String(n);
// the lines, teeth and words of a plan
function bkItems(q){
  const {N,SC,pet,tl}=q,move=o=>p=>[p[0]+o[0],p[1]+o[1]],at=move(q.mid),lm=move(q.lidMid),tabs=[],lines=[],texts=[];
  const cut=pts=>lines.push({k:'cut',pts}),fold=pts=>lines.push({k:'fold',pts}),heading=d=>Math.atan2(d[0],-d[1])*180/Math.PI;
  for(const p of pet){
    cut(q.edge(p,-1,-SC,SC).map(at));
    // the east side, without the stretches where a tooth grows
    let s=-SC;for(const t of tl){if(t.s0-s>1e-6)cut(q.edge(p,1,s,t.s0).map(at));s=t.s1;}
    if(SC-s>1e-6)cut(q.edge(p,1,s,SC).map(at));
    cut([q.at(p,SC,-q.w(SC)),q.at(p,SC,q.w(SC))].map(at));
    fold([q.at(p,-SC,-q.w(SC)),q.at(p,-SC,q.w(SC))].map(at));
    const turn=q.turn(p.i);
    for(const t of tl){
      const base=t.base.map(v=>at(turn(v))),rim=t.rim.map(v=>at(turn(v)));
      
      // the grey starts 0.8 mm out, so the pattern's spill, not grey, shows where a seam gapes a hair
      const out=Array.from({length:21},(_,j)=>{const s=t.s1-0.8+(t.s0-t.s1+1.6)*j/20;return at(q.at(p,s,q.w(s)+0.8));});
      tabs.push({k:'tab',pts:[...out,...rim.slice(1,-1).reverse()]});cut(rim);fold(base);
    }
    // numbers never show on the finished ball: on the top tooth, or past the tip and off the piece
    const top=tl[tl.length-1];
    if(q.teeth&&top){
      const s2=(top.s0+top.s1)/2,size=Math.min(2.6,top.depth*0.7),[x,y]=at(q.at(p,s2,q.w(s2)+top.depth*0.5));
      texts.push({k:'text',x,y,t:bkNo(p.i+1),size,turn:heading(p.d)});
    }else{const [x,y]=at(q.at(p,SC+3.4,0));texts.push({k:'text',x,y,t:bkNo(p.i+1),size:2.6,turn:heading(p.d)});}
  }
  q.lidTabs.forEach((t,k)=>{
    const rim=t.rim.map(lm),f=0.8/q.dep,mix=(a,b)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
    tabs.push({k:'tab',pts:[mix(rim[0],rim[1]),rim[1],rim[2],mix(rim[3],rim[2])]});cut(rim);fold([t.a,t.b].map(lm));
    const [x,y]=lm([t.mid[0]+t.o[0]*q.dep*0.5,t.mid[1]+t.o[1]*q.dep*0.5]);
    texts.push({k:'text',x,y,t:bkNo(k+1),size:Math.min(2.5,q.dep*0.65,q.side*0.55),turn:Math.atan2(t.o[0],-t.o[1])*180/Math.PI+180});
  });
  return [...tabs,...lines,{k:'ring',x:q.lidMid[0],y:q.lidMid[1],r:Math.min(1.2,q.HUB*0.2)},...texts,...q.words,...psRuler(q.ruler[0],q.ruler[1])];
}
// ----- the pattern: the Ball view's own map, read from one drawing of the whole colour repeat -----
// How many repeats go round: the Ball view's own when its kind is the ball (on, or remembered), else the usual. null: no good value.
function bkRepeats(){
  if(!G||G.strip)return null;
  const mine=spiral.kind==='ball'&&!spiral.dev?[spiral.wm,spiral.wn]:tileMeta.spiral&&tileMeta.spiral.kind==='ball'?[tileMeta.spiral.m,tileMeta.spiral.n]:null;
  const got=spSnap('ball',...(mine||SP_WISH.ball));
  return got?{m:got[0],n:got[1],own:!!mine}:null;
}
// The flat plane is (a + ib) * k, one turn round being V = m repeats along the first side and n along the second (as spPar)
function bkMap(){
  const r=bkRepeats();if(!r)return null;
  // The Ball view may have either end up; here the lid is the end that the top of the flat pattern points to, so that cats hang the right
  // way up. Going round the other way (-V) is the same ball turned end over end, never a mirror image.
  const B=basis(0),g=B.a*r.m*G.W+B.c*r.n*G.H>0?-1:1,u=g*r.m*G.W,v=g*r.n*G.H,V=[B.a*u+B.c*v,B.b*u+B.d*v];
  return {...r,g,B,det:B.a*B.d-B.b*B.c,k:[V[1]/SP_TURN,-V[0]/SP_TURN],turn:val('rot')*Math.PI/180,mid:S.N/2};
}
// the lattice point shown at a latitude (north positive) and longitude (east positive) of the ball
function bkLattice(P,lat,lon){
  const a=-Math.asinh(Math.tan(lat)),b=P.turn-lon,fx=P.k[0]*a-P.k[1]*b,fy=P.k[1]*a+P.k[0]*b,B=P.B;
  return [(B.d*fx-B.c*fy)/P.det+P.mid,(-B.b*fx+B.a*fy)/P.det+P.mid];
}
// The drawing: one whole colour repeat in the lattice, wrapped round, so no longitudes run out; with halved copies for the
// places near the caps, where the pattern shrinks. No graphics card. Kept while the design is the same (one for the preview).
let bkKept=null;
function bkAtlas(need,keep){
  const T=spTable(),B=basis(0),l1=Math.hypot(B.a,B.b),l2=Math.hypot(B.c,B.d),cap=Math.min(BK_SIDE/(T.PW*G.W*l1),BK_SIDE/(T.PH*G.H*l2)),
    cellpx=Math.min(cap,2**(Math.ceil(Math.log2(Math.max(1,need))*2)/2)),lines=$('lines').checked,key=[...spAtlasKey(),G,lines,cellpx];
  if(keep&&bkKept&&bkKept.key.length===key.length&&bkKept.key.every((v,i)=>v===key[i]))return bkKept;
  const Wpx=Math.max(1,Math.round(cellpx*l1*G.W)),Hpx=Math.max(1,Math.round(cellpx*l2*G.H)),w=T.PW*Wpx,h=T.PH*Hpx;
  let c=document.createElement('canvas');c.width=w;c.height=h;
  const x=c.getContext('2d',{willReadFrequently:true});
  freshCache=new Map();freshPx=0;
  try{render(x,spAtlasMap(Wpx,Hpx,T,[0,0],cellpx),w,h,1,{lines,blank:false,morph:false,fresh:true});}
  finally{for(const t of freshCache.values())letGoCv(t);freshCache=null;freshPx=0;letGoCv(freshCv);letGoCv(strokePlane);}
  x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-over';x.fillStyle=nightOn()?'#0a0a0e':'#fff';x.fillRect(0,0,w,h);
  const lv=[];
  for(let l=0;l<3;l++){
    const g=c.getContext('2d');lv.push({d:g.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height,sx:c.width/(T.PW*G.W),sy:c.height/(T.PH*G.H)});
    const n=document.createElement('canvas');n.width=Math.max(1,c.width>>1);n.height=Math.max(1,c.height>>1);
    n.getContext('2d',{willReadFrequently:true}).drawImage(c,0,0,n.width,n.height);letGoCv(c);c=n;
  }
  letGoCv(c);
  const got={key,lv,cellpx};if(keep)bkKept=got;return got;
}
// The sheet's picture at `dpi` with `n` x `n` samples a dot. BK_BLEED mm of pattern spills past every cut line, so a shaky cut
// shows no white; where two pieces are that close the nearer one wins.
function bkPaint(q,P,dpi,n,keep){
  const {R,N,CUT,HALF,SC,HUB,W,H,pet,mid,lidMid}=q,dpm=dpi/25.4,kk=Math.hypot(P.k[0],P.k[1]),TAN=Math.tan(HALF),STEP=2*HALF,TURN=2*Math.PI;
  const A=bkAtlas(dpi/25.4*R/kk,keep),top=R*Math.sin(CUT);
  const out=document.createElement('canvas');out.width=Math.round(W*dpm);out.height=Math.round(H*dpm);
  const ctx=out.getContext('2d',{willReadFrequently:true}),img=ctx.createImageData(out.width,out.height),D=img.data;D.fill(255);
  // the spot of the sheet (X, Y) as a place on the ball: its longitude, and the tangent of its latitude. over: mm outside its piece
  let lon=0,tan=0,over=0;
  const rim=HUB/Math.cos(HALF)+2*BK_BLEED,far=HUB+2*SC+BK_BLEED+1;
  const petal=(p,qx,qy)=>{
    const s=qx*p.d[0]+qy*p.d[1]-HUB-SC;if(s<-SC||s>SC+BK_BLEED)return;
    const u=qx*p.e[0]+qy*p.e[1],c=Math.cos(s/R),o=Math.max(Math.abs(u)-R*TAN*c,s-SC);
    if(o<over){over=o;const x=R*c;lon=p.lon+Math.atan2(u,x);tan=R*Math.sin(s/R)/Math.sqrt(x*x+u*u);}
  };
  // a flat cap: its middle is (0, 0), its corners' first side faces down the page
  const flat=(hx,hy,isLid)=>{
    const h=Math.sqrt(hx*hx+hy*hy);if(h>rim)return;
    const l=isLid?Math.atan2(hy,hx)+Math.PI/2:Math.PI/2+HALF-Math.atan2(hy,hx),t=(((l+HALF)%STEP)+STEP)%STEP-HALF,o=h*Math.cos(t)-HUB;
    if(o<over){over=o;lon=l;tan=(isLid?top:-top)/Math.max(h,1e-9);}
  };
  const find=(X,Y)=>{
    over=BK_BLEED;
    const lx=X-lidMid[0],ly=lidMid[1]-Y;flat(lx,ly,true);
    const qx=X-mid[0],qy=Y-mid[1];
    flat(qx,-qy,false);if(over<=0)return true;
    if(qx*qx+qy*qy>far*far)return over<BK_BLEED;
    const i=Math.round((Math.PI/2+HALF-Math.atan2(-qy,qx))/STEP);
    for(let j=i-1;j<=i+1;j++){petal(pet[((j%N)+N)%N],qx,qy);if(over<=0)break;}
    return over<BK_BLEED;
  };
  const near=(X,Y)=>{const d=1/dpm;return find(X-d,Y-d)||find(X+d,Y-d)||find(X-d,Y+d)||find(X+d,Y+d);};
  const lv=A.lv,sub=1/(n*dpm);
  let r=0,g=0,b=0;
  const look=()=>{
    const a=-Math.log(tan+Math.sqrt(tan*tan+1)),bb=P.turn-lon,fx=P.k[0]*a-P.k[1]*bb,fy=P.k[1]*a+P.k[0]*bb,B=P.B,
      x=(B.d*fx-B.c*fy)/P.det+P.mid,y=(-B.b*fx+B.a*fy)/P.det+P.mid;
    // the copy that has about one of its dots to a sample: the pattern is shrunk by cos(latitude) on the ball
    const step=A.cellpx*kk/R*Math.sqrt(1+tan*tan)*sub,l=step<1.5?0:step<3?1:2,m=lv[l],w=m.w,h=m.h,d=m.d;
    let u=x*m.sx-0.5,v=y*m.sy-0.5;u-=Math.floor(u/w)*w;v-=Math.floor(v/h)*h;
    const i=u|0,j=v|0,du=u-i,dv=v-j,i1=i+1<w?i+1:0,j1=j+1<h?j+1:0,p=(j*w+i)*4,s=(j*w+i1)*4,t=(j1*w+i)*4,z=(j1*w+i1)*4,
      e=(1-du)*(1-dv),f=du*(1-dv),gg=(1-du)*dv,hh=du*dv;
    r+=d[p]*e+d[s]*f+d[t]*gg+d[z]*hh;g+=d[p+1]*e+d[s+1]*f+d[t+1]*gg+d[z+1]*hh;b+=d[p+2]*e+d[s+2]*f+d[t+2]*gg+d[z+2]*hh;
  };
  // only the dots an edge of a piece runs through take n x n samples: inside a piece the drawing is already smooth
  const dot=0.75/dpm,all=n*n;
  for(let j=0;j<out.height;j++)for(let i=0;i<out.width;i++){
    const found=find((i+0.5)/dpm,(j+0.5)/dpm),t=(j*out.width+i)*4;
    r=g=b=0;
    if(found&&(n===1||over<-dot)){look();D[t]=r;D[t+1]=g;D[t+2]=b;continue;}
    if(!found){
      if(n===1)continue;
      const X=(i+0.5)/dpm,Y=(j+0.5)/dpm,qx=X-mid[0],qy=Y-mid[1],lx=X-lidMid[0],ly=Y-lidMid[1];
      if(qx*qx+qy*qy>far*far&&lx*lx+ly*ly>rim*rim||!near(X,Y))continue;
    }
    let hit=0;
    for(let v=0;v<n;v++)for(let u=0;u<n;u++)if(find((i+(u+0.5)/n)/dpm,(j+(v+0.5)/n)/dpm)){look();hit++;}
    if(!hit)continue;
    const white=255*(all-hit);D[t]=(r+white)/all;D[t+1]=(g+white)/all;D[t+2]=(b+white)/all;
  }
  ctx.putImageData(img,0,0);
  return out;
}
// one page for the sheet maker; null when the design has no good way round a ball
function bkPage(dpi,n,keep){
  const P=bkMap();if(!P)return null;
  const q=bkPlan(),cv=bkPaint(q,P,dpi,n,keep);
  return {w:q.W,h:q.H,pic:{cv,x:0,y:0,w:cv.width*25.4/dpi,h:cv.height*25.4/dpi},items:bkItems(q)};
}
// ----- in the Share window -----
let bkNone=false;
function bkShow(){
  if(document.activeElement!==$('bkPetals'))$('bkPetals').value=bkSet.petals;
  $('bkTeeth').checked=bkSet.teeth;
  for(const [id,key,v] of [['bkCap','bkcap',bkSet.cap],['bkPaper','bkpaper',bkSet.paper],['bkFile','bkfile',bkSet.file]])for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset[key]===v);
}
function bkPreview(){
  const page=bkPage(BK_PRE,1,true);bkNone=!page;bkShow();
  if(!page)return {svg:null,info:'This design has no way to go round a ball without a seam of clashing colours.',maker:[]};
  const svg=psSvg(page,'image/jpeg');letGoCv(page.pic.cv);
  const q=bkPlan(),r=bkRepeats(),name=PAPERS[q.paper][2];
  const maker=[['Print at 100% on card of 160 to 200 gsm. Cutting takes half an hour or more.',false]];
  if(bkSet.size>q.most)maker.push([`The biggest ball on ${name} with these choices is ${q.most} mm.`,true]);
  if(q.side<BK_TINY)maker.push([`Very fiddly: the flaps of the lid are only ${q.side.toFixed(1)} mm wide. A bigger ball or fewer petals is easier.`,true]);
  maker.push([`The pattern goes round ${r.m} times${r.own?', as in your Ball view':''}. To change that, use Curved, then Ball.`,false]);
  return {svg,info:`A ball ${q.size} mm across, ${q.N} petals, on one ${name} page.`,maker};
}
function bkGo(){
  $('xDone').textContent='Making the sheet…';
  setTimeout(async()=>{
    const page=bkPage(BK_DPI,2,false);if(!page){$('xDone').textContent='';return;}
    const name=`monotile-bauble-${bkPlan().size}mm-${bkSet.paper}.${bkSet.file}`;
    try{save(name,bkSet.file==='svg'?new Blob([psSvg(page)],{type:'image/svg+xml'}):await psPdf([page]));}
    catch(e){console.warn(e);$('xDone').textContent='This browser could not make the file.';}
    letGoCv(page.pic.cv);
  },30);
}
function bkPick(patch){bkSet={...bkSet,...patch};xPreview();}
$('bkPetals').onchange=()=>bkPick({petals:+$('bkPetals').value});
$('bkTeeth').onchange=()=>bkPick({teeth:$('bkTeeth').checked});
$('bkCap').onclick=e=>{const b=e.target.closest('[data-bkcap]');if(b)bkPick({cap:b.dataset.bkcap});};
$('bkPaper').onclick=e=>{const b=e.target.closest('[data-bkpaper]');if(b){kitPaper(b.dataset.bkpaper);bkPick({});}};
$('bkFile').onclick=e=>{const b=e.target.closest('[data-bkfile]');if(b)bkPick({file:b.dataset.bkfile});};
// (the slider keeps the wished size, so a bigger paper gives it back)
for(const t of ['input','change'])$('bkSize').closest('[data-for]').addEventListener(t,()=>{bkSet.size=Math.round(val('bkSize'));});
