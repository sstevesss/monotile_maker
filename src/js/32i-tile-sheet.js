// ---------- cut-out tiles (phase 20 step 4a, reviews/20d-cut-out-sheet-plan.md): the tile many times over to cut out, and how they go together ----------
// Two pages for the sheet maker (32f), lengths in mm, y down. Page 1: separate copies with a cutting line and the sitting cat (SHOW_SIGN, 43).
// Page 2: the pattern at the same size in thin lines, with one of each kind of move picked and named as the show does (43). Only reads the design.
// A "piece" is what is cut out: a shape (rep) as it is, or its mirror image (flip). A "place" is where one lies on page 2: {rep, flip, T}, T
// the map from the rep's own outline to the page. rep outlines are the tile's own, at lattice -> mm with no shift.
const TS_SIZES={small:35,medium:50,large:70},TS_GAP=4.5,TS_NECK=4,TS_DPI=300,TS_PRE=60;
let tsSet={size:'medium',paper:'a4'};
function tsRead(o){o=o&&typeof o==='object'?o:{};tsSet={size:Object.hasOwn(TS_SIZES,o.size)?o.size:'medium',paper:Object.hasOwn(PAPERS,o.paper)?o.paper:'a4'};}
// one paper for all three kits: a printer has one
function kitPaper(p){bkSet={...bkSet,paper:p};skSet={...skSet,paper:p};tsSet={...tsSet,paper:p};}
// ----- the cat as plain shapes: [the body's segments, ['O', x, y, r] the eye], in SHOW_SIGN's own units -----
var tsCat=null;
function sheetCat(){
  if(tsCat)return tsCat;
  const d=SHOW_SIGN.match(/ d="([^"]+)"/)[1].match(/[MLCZ]|-?\d*\.?\d+/g),segs=[],len={M:2,L:2,C:6,Z:0};
  for(let i=0,c='';i<d.length;){if(/[MLCZ]/.test(d[i]))c=d[i++];const n=len[c];segs.push([c,...d.slice(i,i+n).map(Number)]);i+=n;}
  return tsCat=[segs,['O',...['cx','cy','r'].map(a=>+SHOW_SIGN.match(new RegExp(' '+a+'="([^"]+)"'))[1])]];
}
const tsMapSegs=(segs,A)=>segs.map(s=>{const out=[s[0]];for(let i=1;i<s.length;i+=2)out.push(...ap(A,s[i],s[i+1]));return out;});
function tsCircle(x,y,r){const c=r*0.5523;return [['M',x+r,y],['C',x+r,y+c,x+c,y+r,x,y+r],['C',x-c,y+r,x-r,y+c,x-r,y],['C',x-r,y-c,x-c,y-r,x,y-r],['C',x+c,y-r,x+r,y-c,x+r,y],['Z']];}
// the cat at spot {p, h} carried by the map A, solid or in outline
function tsCatItems(spot,A,solid,halo){
  const [segs,eye]=sheetCat(),k=spot.h/SHOW_SIGN_TALL,B=comp(A,[k,0,0,k,spot.p[0]-k*SHOW_SIGN_MID[0],spot.p[1]-k*SHOW_SIGN_MID[1]]),body=tsMapSegs(segs,B),dot=tsMapSegs(tsCircle(eye[1],eye[2],solid?eye[3]:eye[3]*0.75),B);
  const out=halo?[{k:'art',segs:body,w:1.1,ink:'#ffffff'}]:[];
  out.push(solid?{k:'art',segs:body,fill:'#000000',w:0,cat:true}:{k:'art',segs:body,fill:'#ffffff',w:0.3,cat:true},{k:'art',segs:dot,fill:solid?'#ffffff':'#000000',w:0});
  return out;
}
// ----- geometry -----
const tsMap=(A,loops)=>loops.map(l=>l.map(p=>ap(A,p[0],p[1])));
const tsBox=loops=>psBox(loops.flat());
const tsDet=A=>A[0]*A[3]-A[1]*A[2];
// the map that lays outline R on outline Q, both one shape: a turn where one will do, else a mirror image; null when neither fits
function tsIso(R,Q){
  const a=R[0],b=Q[0],n=a.length;if(R.length!==1||Q.length!==1||b.length!==n)return null;
  const mid=l=>l.reduce((m,p)=>[m[0]+p[0]/n,m[1]+p[1]/n],[0,0]),ca=mid(a),cb=mid(b),far=Math.hypot(a[0][0]-ca[0],a[0][1]-ca[1]);
  for(const flip of [1,-1]){
    let best=null,turn=9;
    for(let o=0;o<n;o++){
      const x=a[0][0]-ca[0],y=(a[0][1]-ca[1])*flip,u=b[o][0]-cb[0],v=b[o][1]-cb[1];if(Math.abs(Math.hypot(u,v)-far)>0.05)continue;
      const th=Math.atan2(v,u)-Math.atan2(y,x),C=Math.cos(th),Sn=Math.sin(th),A=[C,Sn,-Sn*flip,C*flip,0,0];
      A[4]=cb[0]-A[0]*ca[0]-A[2]*ca[1];A[5]=cb[1]-A[1]*ca[0]-A[3]*ca[1];
      if(a.every((p,i)=>{const q=ap(A,p[0],p[1]),w=b[((o+i*flip)%n+n)%n];return Math.abs(q[0]-w[0])<0.05&&Math.abs(q[1]-w[1])<0.05;})){
        const t=Math.abs(Math.atan2(Sn,C));if(t<turn-1e-9){turn=t;best=A;}}
    }
    if(best)return best;
  }
  return null;
}
// the shapes at k mm to a unit: {M, reps: the shapes to cut, of[s]: which of them tile s is, iso[s]: how it lies}
function tsShapes(k){
  const b=basis(val('rot')),M={a:b.a*k,b:b.b*k,c:b.c*k,d:b.d*k,e:0,f:0,s:k},all=shapes().map(ls=>ls.map(l=>l.pts.map(p=>P(M,...p)))),reps=[],of=[],iso=[];
  const add=s=>{of[s]=reps.length;iso[s]=I;reps.push({s,loops:all[s]});};
  for(const s of exportKinds())if(all[s].length)add(s);
  all.forEach((loops,s)=>{
    if(of[s]!==undefined||!loops.length)return;
    for(let r=0;r<reps.length;r++){const A=G.fixed&&G.kinds[reps[r].s].shape===G.kinds[s].shape&&tsIso(reps[r].loops,loops);if(A){of[s]=r;iso[s]=A;return;}}
    add(s);
  });
  return {M,all,reps,of,iso};
}
// the cat on a shape, wholly inside it, and room for the word "flipped" beside it
function tsSpot(loops){
  const b=tsBox(loops),fit=showSignFit(loops,Math.sqrt((b[2]-b[0])*(b[3]-b[1]))),body=exCatUnit().body;let h=fit.h;
  const inside=(p,room)=>showInside(p,loops)&&showEdgeDist(p,loops)>=room;
  for(let i=0;i<40;i++){
    const k=h/SHOW_SIGN_TALL,at=([x,y])=>[fit.at.p[0]+k*(x-SHOW_SIGN_MID[0]),fit.at.p[1]+k*(y-SHOW_SIGN_MID[1])];
    if(body.every(p=>inside(at(p),0.6))){
      const cat=psBox(body.map(at));
      for(const size of [3,2.6,2.2]){
        const w=psTextW('flipped',size)+0.4,hh=size;let best=null,bd=Infinity;
        for(let x=b[0]+w/2;x<=b[2]-w/2;x+=1)for(let y=b[1]+hh/2;y<=b[3]-hh/2;y+=1){
          if(x+w/2>cat[0]-0.6&&x-w/2<cat[2]+0.6&&y+hh/2>cat[1]-0.6&&y-hh/2<cat[3]+0.6)continue;
          const d=Math.hypot(x-fit.at.p[0],(y-fit.at.p[1])*1.3+(y<fit.at.p[1]?4:0));if(d>=bd)continue;
          if([-0.5,0,0.5].every(i=>[-0.5,0.5].every(j=>inside([x+i*w,y+j*hh],0.5)))){bd=d;best=[x,y];}
        }
        if(best)return {p:fit.at.p,h,word:{p:best,size}};
      }
      if(h<=8)return {p:fit.at.p,h,word:{p:[fit.at.p[0],cat[3]+1.6],size:2.2}};
    }
    h*=0.92;
  }
  return {p:fit.at.p,h,word:{p:fit.at.p,size:2.2}};
}
// ----- page 2's places and moves -----
const tsArea=(W,H)=>[PS_MARGIN+1.3,PS_MARGIN+16,W-PS_MARGIN-1.3,H-PS_MARGIN-15];   // (the pattern's room on page 2; 1.3: thick lines and arrow casings stay inside the margin)
function tsPlaces(Q,W,H,shift){
  const box=tsArea(W,H),home=psBox(Q.all.flat(2)),e=(box[0]+box[2])/2-(home[0]+home[2])/2+shift[0],f=(box[1]+box[3])/2-(home[1]+home[3])/2+shift[1],M={...Q.M,e,f},places=[];
  for(const {s,g} of exCopies(M,W,H,0)){
    if(Q.of[s]===undefined)continue;
    const T=comp(showScreenMap(M,g),comp([1,0,0,1,e,f],Q.iso[s])),b=tsBox(tsMap(T,Q.reps[Q.of[s]].loops));
    if(b[0]>=box[0]-1e-6&&b[1]>=box[1]-1e-6&&b[2]<=box[2]+1e-6&&b[3]<=box[3]+1e-6)places.push({s,g,rep:Q.of[s],flip:tsDet(T)<0,T,box:b});
  }
  return {M,box,places};
}
// one of each kind of move, as the show picks them (43), all ending inside the drawing
function tsMoves(Q,pl){
  const {M,box}=pl,o=showOwn(M),free={l:box[0],r:box[2],t:box[1],b:box[3]};
  const copies=showCopies(M,o,0,PAPERS[tsSet.paper][0],PAPERS[tsSet.paper][1]).map(c=>{const b=tsBox(tsMap(showScreenMap(M,c.g),o.loops));return {...c,box:{l:b[0],t:b[1],r:b[2],b:b[3]}};}).filter(c=>showIn(c.box,free));
  const p=showPick(M,o,free,copies);
  return {o,picks:p.picks,keys:p.keys,home:showIn(o.box,free)};
}
function tsLayTwo(Q,W,H){
  const b=psBox(Q.all.flat(2)),w=b[2]-b[0],h=b[3]-b[1];let best=null,bs=-Infinity;
  for(const [x,y] of [[0,0],[.5,0],[0,.5],[.5,.5],[-.5,0],[0,-.5],[-.5,-.5],[.25,.25],[-.25,-.25]]){
    const pl=tsPlaces(Q,W,H,[x*w,G.strip?0:y*h]),mv=tsMoves(Q,pl),s=(mv.home?1000:0)+mv.keys.length*100+mv.picks.length*10+pl.places.length/1000-Math.hypot(x,y)/100;
    if(s>bs+1e-9){bs=s;best={...pl,...mv};}
  }
  return best;
}
// ----- page 1: rows of pieces -----
const tsTiles=(W,H)=>[PS_MARGIN+0.4,PS_MARGIN+22,W-PS_MARGIN-0.4,H-PS_MARGIN-10];
// the pieces in rows in the given order, or null when they do not all go on
function tsPack(list,box){
  const wide=box[2]-box[0],rows=[{items:[],w:-TS_GAP,h:0}];
  for(const it of list){
    let r=rows[rows.length-1];
    if(r.w+TS_GAP+it.w>wide+1e-6){r={items:[],w:-TS_GAP,h:0};rows.push(r);}
    if(it.w>wide+1e-6)return null;
    r.items.push(it);r.w+=TS_GAP+it.w;r.h=Math.max(r.h,it.h);
  }
  const tall=rows.reduce((t,r)=>t+r.h+TS_GAP,-TS_GAP);if(tall>box[3]-box[1]+1e-6)return null;
  let y=box[1];const out=[];
  for(const r of rows){let x=box[0]+(wide-r.w)/2;for(const it of r.items){out.push({...it,x,y:y+(r.h-it.h)/2});x+=it.w+TS_GAP;}y+=r.h+TS_GAP;}
  return out;
}
// as many pieces as fit, each sort in about the share page 2 needs
function tsFill(Q,places,box){
  const sorts=new Map();for(const p of places){const key=p.rep*2+p.flip;sorts.set(key,(sorts.get(key)||0)+1);}
  const keys=[...sorts.keys()].sort((a,b)=>a-b),total=places.length,size=keys.map(k=>{const b=tsBox(Q.reps[k>>1].loops);return {rep:k>>1,flip:!!(k&1),w:b[2]-b[0],h:b[3]-b[1]};});
  if(!keys.length)return null;
  const most=Math.floor((box[2]-box[0]+TS_GAP)*(box[3]-box[1]+TS_GAP)/Math.min(...size.map(s=>(s.w+TS_GAP)*(s.h+TS_GAP))));
  for(let n=Math.min(most,400);n>=keys.length;n--){
    const count=keys.map(()=>1);
    for(let i=keys.length;i<n;i++){let top=0,d=-Infinity;keys.forEach((k,j)=>{const v=sorts.get(k)/total*(i+1)-count[j];if(v>d){d=v;top=j;}});count[top]++;}
    const out=tsPack(count.flatMap((c,j)=>Array(c).fill(size[j])),box);if(out)return out;
  }
  return null;
}
// everything both pages are drawn from
let tsKept=null;
function tsPlan(){
  const [W,H]=PAPERS[tsSet.paper],key=[shapes(),S.sym,val('rot'),angle(),stretch(),tsSet.size,tsSet.paper];
  if(tsKept&&tsKept.key.every((v,i)=>v===key[i]))return tsKept.plan;
  const unit=tsShapes(1),sizes=unit.reps.map(r=>{const b=tsBox(r.loops);return [b[2]-b[0],b[3]-b[1]];}),box=tsTiles(W,H),area=tsArea(W,H),want=TS_SIZES[tsSet.size];
  let k=want/Math.max(...sizes.map(([w,h])=>Math.sqrt(w*h)));
  const fit=Math.min(...sizes.flatMap(([w,h])=>[(box[2]-box[0])/w,(box[3]-box[1])/h]));
  const home=psBox(unit.all.flat(2)),room=Math.min((area[2]-area[0])/(home[2]-home[0]),(area[3]-area[1])/(home[3]-home[1]));
  let asked=k,Q,two,pieces;k=Math.min(k,fit,room);
  for(let i=0;i<40;i++,k*=0.95){Q=tsShapes(k);two=tsLayTwo(Q,W,H);pieces=two&&two.home&&tsFill(Q,two.places,box);if(pieces)break;}
  if(!pieces)return null;
  for(const r of Q.reps)r.spot=tsSpot(r.loops);
  for(const p of pieces){   // Q: the rep's outline to where the piece is printed
    const r=Q.reps[p.rep],b=tsBox(r.loops);p.Q=p.flip?[-1,0,0,1,p.x+b[2],p.y-b[1]]:[1,0,0,1,p.x-b[0],p.y-b[1]];p.loops=tsMap(p.Q,r.loops);
  }
  const necks=Q.reps.map(r=>thinnest(r.loops)).filter(v=>v!==null),b=tsBox(Q.reps[0].loops);
  const plan={W,H,paper:tsSet.paper,...Q,...two,pieces,small:k<asked*0.999,wide:b[2]-b[0],tall:b[3]-b[1],neck:necks.length?Math.min(...necks):null,flips:pieces.some(p=>p.flip)};
  tsKept={key,plan};return plan;
}
// ----- the two pages -----
const tsLine=(pts,w,more)=>({k:'art',segs:pts.map((p,i)=>[i?'L':'M',p[0],p[1]]),w,...more});
const tsLoops=(loops,w,more)=>({k:'art',segs:loops.flatMap(l=>[...l.map((p,i)=>[i?'L':'M',p[0],p[1]]),['Z']]),w,...more});
function tsFirst(q,paint){
  const M=PS_MARGIN,x=M+1,items=[{k:'text',x,y:M+4,t:'Name',size:5,at:'start',bold:true},tsLine([[x+15,M+6],[Math.min(q.W-M,x+110),M+6]],0.3)];
  items.push({k:'text',x,y:M+12,t:paint?'Cut round each tile. Then lay them on page 2, cat on cat.':'Colour them if you like. Cut round each tile. Then lay them on page 2, cat on cat.',size:3.5,at:'start'});
  if(q.flips)items.push({k:'text',x,y:M+17,t:'A tile marked "flipped" is a mirror image. It goes where the page needs one.',size:3.5,at:'start'});
  for(const p of q.pieces){
    const spot=q.reps[p.rep].spot;
    for(const l of p.loops)items.push({k:'cut',pts:l,close:true});
    items.push(...tsCatItems(spot,p.Q,true,paint));
    if(p.flip){const at=ap(p.Q,...spot.word.p),size=spot.word.size;
      if(paint){const w=psTextW('flipped',size)/2+0.5,h=size/2+0.3;items.push(tsLoops([[[at[0]-w,at[1]-h],[at[0]+w,at[1]-h],[at[0]+w,at[1]+h],[at[0]-w,at[1]+h]]],0,{fill:'#ffffff'}));}
      items.push({k:'text',x:at[0],y:at[1],t:'flipped',size,flipped:true});}
  }
  items.push(...psRuler(Math.max(M+2,(q.W-100)/2),q.H-M-4.5));
  return {w:q.W,h:q.H,pic:paint?tsPicture(q,paint):null,items};
}
// each piece with the tile's own picture on it
function tsPicture(q,dpi){
  const d=dpi/25.4,c=document.createElement('canvas');c.width=Math.round(q.W*d);c.height=Math.round(q.H*d);const x=c.getContext('2d',{willReadFrequently:true});
  x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  for(const p of q.pieces){
    const s=q.reps[p.rep].s;x.setTransform(d,0,0,d,0,0);const path=pathOf(p.loops);x.fillStyle=tileFill(s);x.fill(path,'evenodd');
    x.save();x.clip(path,'evenodd');x.setTransform(...comp([d,0,0,d,0,0],comp(p.Q,[q.M.a,q.M.b,q.M.c,q.M.d,0,0])));oldDeco(x,s);
    for(const Ly of shownLayers()){x.globalAlpha=Ly.op;x.globalCompositeOperation=compOf(Ly.blend);artFresh(x,s,Ly.id);}x.restore();
  }
  letGoCv(freshCv);return {cv:c,x:0,y:0,w:c.width/d,h:c.height/d};
}
// an arrow along the line pts: a white band under it, and a solid head
function tsArrow(pts){
  const n=pts.length,b=pts[n-1];let i=n-2;while(i>0&&Math.hypot(b[0]-pts[i][0],b[1]-pts[i][1])<1.5)i--;
  const u=[b[0]-pts[i][0],b[1]-pts[i][1]],l=Math.hypot(...u)||1;u[0]/=l;u[1]/=l;
  const at=(back,side)=>[b[0]-u[0]*back-u[1]*side,b[1]-u[1]*back+u[0]*side],head=[b,at(4.2,2.2),at(4.2,-2.2)],shaft=[...pts.slice(0,-1).filter(p=>(b[0]-p[0])*u[0]+(b[1]-p[1])*u[1]>3.6||Math.hypot(b[0]-p[0],b[1]-p[1])>6),at(3.6,0)];
  return [tsLine(shaft,2.4,{ink:'#ffffff'}),tsLoops([head],1.6,{ink:'#ffffff'}),tsLine(shaft,0.9,{arrow:true}),tsLoops([head],0,{fill:'#000000'})];
}
// the line a-b cut to the box; null when it misses
function tsClip(a,b,box){
  let t0=0,t1=1;const d=[b[0]-a[0],b[1]-a[1]];
  for(const [p,q] of [[-d[0],a[0]-box[0]],[d[0],box[2]-a[0]],[-d[1],a[1]-box[1]],[d[1],box[3]-a[1]]]){
    if(Math.abs(p)<1e-12){if(q<0)return null;continue;}const t=q/p;if(p<0)t0=Math.max(t0,t);else t1=Math.min(t1,t);
  }
  return t0<t1?[[a[0]+d[0]*t0,a[1]+d[1]*t0],[a[0]+d[0]*t1,a[1]+d[1]*t1]]:null;
}
// the line pts with `from` mm off its start and `to` mm off its end
function tsTrim(pts,from,to){
  const cut=(list,room)=>{
    const a=list[0];let i=1;while(i<list.length&&Math.hypot(list[i][0]-a[0],list[i][1]-a[1])<=room)i++;
    if(i>=list.length)return list;const p=list[i-1],q=list[i];let lo=0,hi=1;
    for(let k=0;k<20;k++){const m=(lo+hi)/2;if(Math.hypot(p[0]+(q[0]-p[0])*m-a[0],p[1]+(q[1]-p[1])*m-a[1])>room)hi=m;else lo=m;}
    return [[p[0]+(q[0]-p[0])*hi,p[1]+(q[1]-p[1])*hi],...list.slice(i)];
  };
  return cut(cut(pts,from).reverse(),to).reverse();
}
const tsLength=l=>l.reduce((t,p,i)=>i?t+Math.hypot(p[0]-l[i-1][0],p[1]-l[i-1][1]):0,0);
// the moves as they are drawn: {g, words, line: the arrow, label, dot, axis}
function tsDrawn(q){
  const {M,o,picks,box}=q,first=q.places.find(p=>p.rep===0&&p.g.join()===I.join()),spot=q.reps[0].spot,cat=ap(first.T,...spot.p),catR=spot.h*0.55,out=[];
  const dests=picks.map(c=>ap(showScreenMap(M,c.g),...cat)),slides=picks.length===2&&picks.every(c=>c.kind==='slide');
  picks.forEach((c,n)=>{
    const mv=showLegs(M,c.g,o.loops,o.m,o.size);let words=showWordsOf(mv).join(', then ');
    if(slides&&n){const [a,b]=picks.map(c=>[c.m[0]-o.m[0],c.m[1]-o.m[1]]);if((a[0]*b[0]+a[1]*b[1])/(Math.hypot(...a)*Math.hypot(...b)||1)<Math.cos(1))words+=' the other way';}
    // the place followed is the cat's; where that is all but on a turning point, one further out from it
    let start=cat,pre=cat;
    for(const [i,leg] of mv.legs.entries())if(leg.type==='turn'){
      const at=i?showAt(mv,0,1,...start):start,r=Math.hypot(at[0]-leg.c[0],at[1]-leg.c[1]);
      if(r<catR){const v=[o.m[0]-leg.c[0],o.m[1]-leg.c[1]],l=Math.hypot(...v)||1;if(!i)start=[leg.c[0]+v[0]/l*catR*1.5,leg.c[1]+v[1]/l*catR*1.5];}
    }
    const m={g:c.g,kind:c.kind,words,legs:mv.legs.map(l=>l.type)},path=from=>{const line=[from];mv.legs.forEach((leg,i)=>{const steps=leg.type==='turn'?36:1;for(let j=1;j<=steps;j++)line.push(showAt(mv,i,j/steps,...from));});return line;};
    let line=path(start);
    // a plain turn may go round nearer the dot, or further out, so that its arrow does not run over another move's cat
    if(mv.legs.length===1&&c.kind==='turn'){const at=mv.legs[0].c,others=dests.filter((_,i)=>i!==n),over=l=>l.filter(p=>others.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<catR*1.1)||p[0]<box[0]||p[0]>box[2]||p[1]<box[1]||p[1]>box[3]).length;
      for(const f of [0.6,0.45,1.3]){const l=path([at[0]+(start[0]-at[0])*f,at[1]+(start[1]-at[1])*f]);if(tsLength(l)>2*catR+10&&over(l)<over(line))line=l;}}
    for(const leg of mv.legs){
      if(leg.type==='turn')m.dot=leg.c;
      if(leg.type==='flip'){const [at,e]=leg.axis,all=[...o.loops.all,...o.loops.all.map(p=>ap(mv.A,...p))].map(p=>(p[0]-at[0])*e[0]+(p[1]-at[1])*e[1]),lo=Math.min(...all)-5,hi=Math.max(...all)+5;
        m.axis=tsClip([at[0]+e[0]*lo,at[1]+e[1]*lo],[at[0]+e[0]*hi,at[1]+e[1]*hi],box);}
    }
    const room=Math.max(0,Math.min(catR,(tsLength(line)-7)/2));
    m.line=tsTrim(line,room,room);m.to=ap(mv.A,...cat);out.push(m);
  });
  // the words: by the cat each move ends on, clear of the other words, the cats, the dots and the arrows
  const size=4,taken=[...out.map(m=>m.to),cat].map(p=>[p[0]-catR*0.8,p[1]-catR*0.9,p[0]+catR*0.8,p[1]+catR*0.9]);
  for(const m of out){if(m.dot)taken.push([m.dot[0]-2.2,m.dot[1]-2.2,m.dot[0]+2.2,m.dot[1]+2.2]);}
  for(const m of out){const e=m.line[m.line.length-1];taken.push([e[0]-2.5,e[1]-2.5,e[0]+2.5,e[1]+2.5]);}   // (no words over an arrow's head)
  // points every millimetre or so along the arrows
  const marks=out.flatMap(m=>m.line.flatMap((p,i)=>{if(!i)return [p];const a=m.line[i-1],n=Math.ceil(Math.hypot(p[0]-a[0],p[1]-a[1]))||1;return Array.from({length:n},(_,j)=>[a[0]+(p[0]-a[0])*(j+1)/n,a[1]+(p[1]-a[1])*(j+1)/n]);}));
  for(const m of out){
    const w=psTextW(m.words,size,true)+2.4,h=size+1.8;let best=null,bs=Infinity;
    for(let r=0;r<6&&bs>0;r++)for(const [ux,uy] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]]){
      const x=m.to[0]+ux*(w/2+catR*0.6+r*3),y=m.to[1]+uy*(h/2+catR+r*3),b=[x-w/2,y-h/2,x+w/2,y+h/2];
      if(b[0]<box[0]||b[1]<box[1]||b[2]>box[2]||b[3]>box[3])continue;
      let s=r*0.3+(ux&&uy?0.15:0)+Math.abs(ux)*0.1;
      for(const t of taken)if(b[0]<t[2]+0.8&&t[0]<b[2]+0.8&&b[1]<t[3]+0.8&&t[1]<b[3]+0.8)s+=20;
      s+=marks.filter(p=>p[0]>b[0]-0.8&&p[0]<b[2]+0.8&&p[1]>b[1]-0.8&&p[1]<b[3]+0.8).length*0.2;
      if(s<bs){bs=s;best=b;}
    }
    if(!best)best=[box[0],box[1],box[0]+w,box[1]+h];
    m.label=best;taken.push(best);
  }
  return out;
}
function tsSecond(q){
  const M=PS_MARGIN,x=M+1,moves=tsDrawn(q),dest=new Set(moves.map(m=>m.g.join())),home=I.join();
  const items=[{k:'text',x,y:M+4,t:'How they go together',size:6,at:'start',bold:true},
    {k:'text',x,y:M+11,t:'Lay your tiles on top, cat on cat. Start with the thick one.',size:3.5,at:'start'}];
  const thick=[];
  for(const p of q.places){
    const loops=tsMap(p.T,q.reps[p.rep].loops),id=p.g.join();
    items.push({...tsLoops(loops,0.25),place:p});
    if(id===home)thick.push(tsLoops(loops,1.2));else if(dest.has(id))thick.push(tsLoops(loops,0.6));
  }
  items.push(...thick);
  for(const p of q.places){const id=p.g.join();items.push(...tsCatItems(q.reps[p.rep].spot,p.T,id===home||dest.has(id)));}
  for(const m of moves)if(m.axis)items.push(tsLine(m.axis,1.6,{ink:'#ffffff'}),tsLine(m.axis,0.6,{dash:[2.6,1.6]}));
  for(const m of moves)items.push(...tsArrow(m.line));
  for(const m of moves)if(m.dot)items.push({k:'art',segs:tsCircle(m.dot[0],m.dot[1],2.3),fill:'#ffffff',w:0},{k:'art',segs:tsCircle(m.dot[0],m.dot[1],1.6),fill:'#000000',w:0,dot:true});
  for(const m of moves){const [a,b,c,d]=m.label;items.push(tsLoops([[[a,b],[c,b],[c,d],[a,d]]],0.3,{fill:'#ffffff'}),{k:'text',x:(a+c)/2,y:(b+d)/2,t:m.words,size:4,bold:true,move:m});}
  // the foot says what the marks are
  const keys=[[5,'the start',(x,y)=>[tsLoops([[[x,y-1.8],[x+5,y-1.8],[x+5,y+1.8],[x,y+1.8]]],1.2)]],[9,'where the tile goes',(x,y)=>tsArrow([[x,y],[x+9,y]])]];
  if(moves.some(m=>m.dot))keys.push([4,'turn about this dot',(x,y)=>[{k:'art',segs:tsCircle(x+2,y,1.6),fill:'#000000',w:0}]]);
  if(moves.some(m=>m.axis))keys.push([9,'flip over this line',(x,y)=>[tsLine([[x,y],[x+9,y]],0.6,{dash:[2.6,1.6]})]]);
  let at=x,row=q.H-M-9;
  for(const [wide,word,draw] of keys){const need=wide+2+psTextW(word,3.4);
    if(at+need>q.W-M){at=x;row+=6;}items.push(...draw(at,row),{k:'text',x:at+wide+2,y:row,t:word,size:3.4,at:'start'});at+=need+8;}
  return {w:q.W,h:q.H,pic:null,items,moves};
}
// the two pages; dpi: how fine the painting is, when it is printed
function tsPages(dpi){
  const q=tsPlan();if(!q)return null;
  return {q,pages:[tsFirst(q,$('tsPaint').checked?dpi:0),tsSecond(q)]};
}
// ----- in the Share window -----
let tsNone=false;
function tsShow(){
  for(const [id,key,v] of [['tsSize','tssize',tsSet.size],['tsPaper','tspaper',tsSet.paper]])for(const b of $(id).children)b.setAttribute('aria-pressed',b.dataset[key]===v);
}
function tsPreview(){
  tsShow();const made=tsPages(TS_PRE);tsNone=!made;
  if(!made)return {svg:null,info:'This tile is too long and thin to print on this paper.',maker:[]};
  const {q,pages}=made,gap=8,W=q.W,name=PAPERS[q.paper][2];
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W*2+gap}mm" height="${q.H}mm" viewBox="0 0 ${W*2+gap} ${q.H}">`+pages.map((p,i)=>psSvg(p,'image/jpeg').replace('<svg ',`<svg x="${i*(W+gap)}" `).replace(/width="[\d.]+mm" height="[\d.]+mm"/,`width="${W}" height="${q.H}"`)).join('')+'</svg>';
  if(pages[0].pic)letGoCv(pages[0].pic.cv);
  const maker=[['Print at 100% ("Actual size"). Thin card is easier to lay than paper.',false]];
  if(q.small)maker.push([`${tsSet.size[0].toUpperCase()+tsSet.size.slice(1)} tiles do not fit on ${name}, so they are made as large as fits.`,true]);
  if(q.neck!==null&&q.neck<TS_NECK)maker.push([`Part of the tile is only ${Math.max(0.1,q.neck).toFixed(1)} mm wide and may tear.`+(tsSet.size==='large'?'':' Try a bigger size.'),true]);
  if(q.flips)maker.push(['Some tiles are printed flipped, because paper has a back.',false]);
  return {svg,info:`${q.pieces.length} tiles to cut out, each ${Math.round(q.wide)} x ${Math.round(q.tall)} mm, and a page that shows how they go together. Two pages of ${name}.`,maker};
}
function tsGo(){
  $('xDone').textContent='Making the sheets…';
  setTimeout(async()=>{
    const made=tsPages(TS_DPI);if(!made){$('xDone').textContent='';return;}
    try{save(`monotile-cut-out-tiles-${tsSet.size}-${tsSet.paper}.pdf`,await psPdf(made.pages));}
    catch(e){console.warn(e);$('xDone').textContent='This browser could not make the file.';}
    if(made.pages[0].pic)letGoCv(made.pages[0].pic.cv);
  },30);
}
function tsPick(patch){tsSet={...tsSet,...patch};$('xDone').textContent='';xPreview();}
$('tsSize').onclick=e=>{const b=e.target.closest('[data-tssize]');if(b)tsPick({size:b.dataset.tssize});};
$('tsPaper').onclick=e=>{const b=e.target.closest('[data-tspaper]');if(b){kitPaper(b.dataset.tspaper);tsPick({});}};
try{if(localStorage.getItem('monotile-tiles-paint')==='on')$('tsPaint').checked=true;}catch(e){}
keepSwitch('tsPaint','monotile-tiles-paint');   // (the window redraws from its own change listener)
