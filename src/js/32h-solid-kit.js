// ---------- the paper solid (phase 23 step 3, reviews/23-solids-step3-plan.md): the Solid view's pattern on a flat sheet to cut, fold and glue ----------
// Cut along the solid's own straight edges, never along tiles. The faces and their pattern come from 07c (only read), the sheet from 32f.
// Past a free edge the picture of the face that will meet it there is laid on for SK_BLEED mm, so the pattern runs on over every glued edge.
// Lengths are mm, y down, the printed side up; a face's corners run clockwise.
const SK_MIN=20,SK_GAP=3,SK_BLEED=1.5,SK_DPI=300,SK_PRE=60,SK_FINE=1.25;
// The nets: [i, r] = the next face hangs on face i (in this list's order, the first face is 0), r edges clockwise from the edge that
// face i hangs by itself (for face 0: its edge r). turn: degrees on the page. map: the edge length on the little map
const SK_NETS={
  tetra:{turn:30,map:15,net:[[0,0],[0,1],[0,2]]},
  cube:{turn:0,map:11,net:[[0,2],[1,2],[2,2],[1,1],[1,3]]},
  octa:{turn:15,map:12,net:[[0,1],[1,2],[2,1],[3,2],[4,1],[1,1],[4,2]]},
  icosa:{turn:15,map:10,net:[[0,1],[1,2],[2,1],[3,2],[4,1],[5,2],[6,1],[7,2],[8,1],[0,2],[2,2],[4,2],[6,2],[8,2],[1,1],[3,1],[5,1],[7,1],[9,1]]},
  dodeca:{turn:0,map:8,net:[[0,0],[0,1],[0,2],[0,3],[0,4],[1,2],[6,3],[7,1],[7,2],[7,3],[7,4]]}
};
let skSet={so:'',seen:'',size:0,folds:true,paper:'a4',file:'pdf'};   // (so '': the one on screen; seen: what was on screen when so was picked; size 0: as big as fits)
function skRead(o){
  o=o&&typeof o==='object'?o:{};
  skSet={so:SP_SOLIDS.includes(o.so)?o.so:'',seen:typeof o.seen==='string'?o.seen:'',size:typeof o.size==='number'&&isFinite(o.size)&&o.size>0?Math.round(Math.max(SK_MIN,Math.min(300,o.size))):0,
    folds:o.folds!==false,paper:Object.hasOwn(PAPERS,o.paper)?o.paper:'a4',file:o.file==='svg'?'svg':'pdf'};
}
const skSeen=()=>spiral.on&&spiral.kind==='solid'&&spiral.so||'';
// which solid: the one picked here, else the one on screen, else the one the design was last seen on, else the first that fits; null: none does
function skWhich(){
  if(!G||G.strip)return null;
  const seen=skSeen(),note=tileMeta.spiral;
  return [skSet.seen===seen?skSet.so:'',seen,spiral.so,note&&note.so].find(id=>id&&solidFits(id))||solidAny();
}
// the pattern on solid `id` (07c's solidPlan), with the view left exactly as it was
function skPlanOf(id){
  if(spiral.so===id&&solid.curKey)return solidPlan();
  const was=[spiral.so,spiral.st2,solid.cur,solid.curKey,solid.miss,solid.made],same=was[0]===id;
  spiral.so=id;if(!same)spiral.st2=null;solid.cur=solid.curKey=null;
  try{return solidPlan();}finally{[spiral.so,spiral.st2,solid.cur,solid.curKey,solid.miss,solid.made]=was;}
}
// ----- the net -----
// the faces of the solid: {N: outward, Q: corners in space}, edge length 1; link[f][e] = [the face over edge e, its edge]
const skSolids={};
function skSolid(id){
  if(skSolids[id])return skSolids[id];
  const s=solidShape(id==='dodeca'?'icosa':id),mid=P=>[0,1,2].map(k=>P.reduce((t,p)=>t+p[k],0)/P.length);let faces,ring;
  if(id==='dodeca'){   // one face round each corner of the icosahedron, its corners over the middles of that one's faces
    const c=s.F.map(F=>sunit(mid(F.map(v=>s.V[v]))));   // (on the ball of radius 1, as solidMesh has them)
    ring=s.V.map((N,v)=>{const round=s.F.map((F,f)=>f).filter(f=>s.F[f].includes(v)),out=[round[0]];
      // the next face clockwise shares the edge from v to the corner that comes last in this one
      while(out.length<5){const F=s.F[out[out.length-1]],w=F[(F.indexOf(v)+2)%3];out.push(round.find(f=>!out.includes(f)&&s.F[f].includes(w)));}
      return out;});
    faces=ring.map((r,v)=>({N:s.V[v],Q:r.map(f=>c[f])}));
  }else{ring=s.F;faces=s.F.map(F=>({N:sunit(mid(F.map(v=>s.V[v]))),Q:F.map(v=>s.V[v])}));}
  const n=ring[0].length,L=Math.hypot(...ssub(faces[0].Q[0],faces[0].Q[1]));
  const link=ring.map((r,f)=>r.map((a,e)=>{const b=r[(e+1)%n],g=ring.findIndex((R,j)=>j!==f&&R.includes(a)&&R.includes(b));return [g,ring[g].indexOf(b)];}));
  return skSolids[id]={n,L,faces,link};
}
// face f laid in the plane with its edge e from p to q: {o, x, y}: the place of corner 0 and the directions of its own flat axes
function skLay(S0,f,e,p,q){
  const c=skFlat(S0,f),a=c[e],b=c[(e+1)%S0.n],ux=b[0]-a[0],uy=b[1]-a[1],vx=q[0]-p[0],vy=q[1]-p[1],d=ux*ux+uy*uy,co=(ux*vx+uy*vy)/d,si=(ux*vy-uy*vx)/d;
  return {o:[p[0]-co*a[0]+si*a[1],p[1]-si*a[0]-co*a[1]],x:[co,si],y:[-si,co]};
}
const skAt=(t,p)=>[t.o[0]+t.x[0]*p[0]+t.y[0]*p[1],t.o[1]+t.x[1]*p[0]+t.y[1]*p[1]];
// a place in space on face f, in the face's own flat axes (corner 0 at 0, corner 1 at (1, 0))
function skLocal(S0,f,P){
  const {N,Q}=S0.faces[f],x=sunit(ssub(Q[1],Q[0])),y=scross(N,x),d=ssub(P,Q[0]);return [sdot(d,x)/S0.L,sdot(d,y)/S0.L];
}
function skFlat(S0,f){const F=S0.faces[f];return F.flat||(F.flat=F.Q.map(P=>skLocal(S0,f,P)));}
// the net with edge length 1: faces {f, up: the face it hangs on, e0: its edge there, lay, pts}, and the free edges in the order they
// are met walking clockwise round it: {j, e, a, b, no: the number it shares with its partner, mate, gapA, gapB: degrees free at its ends}
const skNets={};
function skNet(id){
  if(skNets[id])return skNets[id];
  const S0=skSolid(id),n=S0.n,def=SK_NETS[id],a=def.turn*Math.PI/180,out=[],add=(f,e0,up,p,q)=>{const lay=skLay(S0,f,e0,p,q);out.push({f,e0,up,lay,pts:skFlat(S0,f).map(c=>skAt(lay,c)),fold:new Array(n).fill(false)});};
  add(0,0,-1,[0,0],[Math.cos(a),Math.sin(a)]);
  for(const [i,r] of def.net){const F=out[i],e=(F.e0+r)%n,[g,ge]=S0.link[F.f][e];F.fold[e]=true;add(g,ge,i,F.pts[(e+1)%n],F.pts[e]);out[out.length-1].fold[ge]=true;}
  const free=[],where=f=>out.findIndex(F=>F.f===f);
  let j=out.length-1,e=(out[j].e0+1)%n;   // (the last face hangs by one edge only)
  for(const j0=j,e0=e;;){
    free.push({j,e,a:out[j].pts[e],b:out[j].pts[(e+1)%n]});
    let turns=1;e=(e+1)%n;while(out[j].fold[e]){const [g,ge]=S0.link[out[j].f][e];j=where(g);e=(ge+1)%n;turns++;}
    free[free.length-1].gapB=360-turns*(180-360/n);if(j===j0&&e===e0)break;
  }
  free.forEach((v,k)=>{v.gapA=free[(k+free.length-1)%free.length].gapB;const [g,ge]=S0.link[out[v.j].f][v.e];v.mate=free.findIndex(w=>out[w.j].f===g&&w.e===ge);});
  // numbered as it zips up: neighbours on the outline first, then those that have become neighbours
  let left=free.map((_,k)=>k),no=0;
  while(left.length){const k=left.findIndex((v,i)=>free[v].mate===left[(i+1)%left.length]),v=left[k],w=free[v].mate;no++;free[v].no=free[w].no=no;left=left.filter(x=>x!==v&&x!==w);}
  return skNets[id]={id,S0,n,faces:out,free};
}
// ----- on the page -----
// the tabs with edge length `a`: the two ways of giving every second edge one, the better of them
function skTabs(N,a){
  const big=p=>[p[0]*a,p[1]*a],polys=N.faces.map(F=>F.pts.map(big)),deep=Math.min(8,Math.max(4,a*0.14));let best=null;
  for(const odd of [0,1]){
    const tabs=[];let least=99;
    N.free.forEach((v,k)=>{
      if(k%2!==odd)return;
      const p=big(v.a),q=big(v.b);let t=null;
      for(let d=deep;d>=2.5&&!t;d-=0.5){
        // where the next face stands close, the tab starts further along, so that its corner keeps clear of it
        const off=g=>{if(g>=90)return 0.8;const r=g*Math.PI/180;return Math.max(0.8,(1.1+d*Math.cos(r))/Math.sin(r)-0.8*d);},s0=off(v.gapA)/a,s1=1-off(v.gapB)/a;
        if((s1-s0)*a<8)continue;
        const at=s=>[p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s];t=psTooth([at(s0),at(s1)],d,[...polys.filter((_,j)=>j!==v.j),...tabs.map(t=>t.rim)]);
      }
      if(t)tabs.push({k,...t});least=Math.min(least,t?t.depth:0);
    });
    const box=psBox([...polys.flat(),...tabs.flatMap(t=>t.rim)]),area=(box[2]-box[0])*(box[3]-box[1]);
    if(!best||least>best.least+1e-9||least>best.least-1e-9&&area<best.area-1e-6)best={polys,tabs,least,area,box};
  }
  return best;
}
const skBox=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
const SK_STEPS=['Print at 100% ("Actual size") on card, 160 to 200 gsm.',
  'Press along the dotted lines with an empty pen and a ruler, so they fold sharply.',
  'Cut the solid lines; the grey tabs stay on. As you cut an edge, pencil its number on the back. Keep the map.',
  'Fold back along every dotted line, away from the print.',
  'Glue each tab behind the edge with the same number, from 1 up. The map shows where each number goes.',
  'Hold each one until it grips. The last ones are the fiddliest: press from outside.'];
const SK_ENDS='The dots at both ends show where to fold: lay the ruler from one to the other and press with an empty pen.';
// which 2 mm squares of the page lie within SK_GAP of the shapes, summed up so that any box is asked in one go
function skRoom(shapes,W,H){
  const C=2,w=Math.ceil(W/C),h=Math.ceil(H/C),on=new Uint8Array(w*h),far=SK_GAP+C*Math.SQRT1_2,sum=new Int32Array((w+1)*(h+1));
  for(const s of shapes){const b=psBox(s);
    for(let y=Math.max(0,Math.floor((b[1]-far)/C));y<Math.min(h,(b[3]+far)/C);y++)for(let x=Math.max(0,Math.floor((b[0]-far)/C));x<Math.min(w,(b[2]+far)/C);x++){
      if(on[y*w+x])continue;const p=[(x+0.5)*C,(y+0.5)*C];let hit=psInside(s,p);
      for(let i=0,j=s.length-1;i<s.length&&!hit;j=i++)hit=psSegDist(p,s[j],s[i])<far;if(hit)on[y*w+x]=1;}}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)sum[(y+1)*(w+1)+x+1]=on[y*w+x]+sum[y*(w+1)+x+1]+sum[(y+1)*(w+1)+x]-sum[y*(w+1)+x];
  return {free:(x,y,bw,bh)=>{const x0=Math.floor(x/C),y0=Math.floor(y/C),x1=Math.min(w,Math.ceil((x+bw)/C)),y1=Math.min(h,Math.ceil((y+bh)/C)),k=w+1;return !(sum[y1*k+x1]-sum[y0*k+x1]-sum[y1*k+x0]+sum[y0*k+x0]);}};
}
// a group of words: its lines and its height
function skText(id,wide){const lines=SK_STEPS.flatMap((t,i)=>{if(i===1&&!skSet.folds)t=SK_ENDS;if(i===3&&!skSet.folds)t='Fold back along every pressed line, away from the print.';return bkWrap((i+1)+'. '+t,wide-1,3.1);});return {lines,w:Math.max(psTextW('Paper '+SOLID_NAMES[id],3.1*1.7,true),...lines.map(t=>psTextW(t,3.1)))+1,h:3.1*2+3.1*1.4*(lines.length-1)+4.5};}
// where everything lies on the page with edges of `a` mm; fits: false when there is not the room
function skLayout(id,a,paper){
  const N=skNet(id),[W,H]=PAPERS[paper],M=PS_MARGIN,none={fits:false,W,H},wide=b=>b[2]-b[0]>W-2*M||b[3]-b[1]>H-2*M;
  if(wide(psBox(N.faces.flatMap(F=>F.pts)).map(v=>v*a)))return none;
  const T=skTabs(N,a),[x0,y0,x1,y1]=T.box;if(T.least<2.5||wide(T.box))return none;
  // the little map
  const mb=psBox(N.faces.flatMap(F=>F.pts)),ms=SK_NETS[id].map,mapOf=f=>({f,w:Math.max((mb[2]-mb[0])*ms*f,34),h:(mb[3]-mb[1])*ms*f+6}),SLIDE=5.5;
  // (as high as it goes, or a little lower or further in, so that every number beside an edge has a place)
  for(const [mx,my] of [0,SLIDE].flatMap(d=>[(W-x0-x1)/2,M-x0,W-M-x1,M-x0+SLIDE,W-M-x1-SLIDE].map(x=>[x,M-y0+d]))){
    if(mx+x0<M-1e-6||mx+x1>W-M+1e-6||my+y1>H-M+1e-6)continue;
    const mid=[mx,my],on=p=>[p[0]+mid[0],p[1]+mid[1]],polys=T.polys.map(p=>p.map(on)),tabs=T.tabs.map(t=>({...t,base:t.base.map(on),rim:t.rim.map(on)}));
    const solidParts=[...polys,...tabs.map(t=>t.rim)];
    // the numbers beside the plain edges, off the piece, where there is room for them
    const notes=[];
    let place=0;for(const t of tabs){const v=N.free[N.free[t.k].mate],p=on([v.a[0]*a,v.a[1]*a]),q=on([v.b[0]*a,v.b[1]*a]),nx=(q[1]-p[1])/a,ny=-(q[0]-p[0])/a;
      const n0=notes.length;for(const [s,o] of [3.6,3].flatMap(o=>[0.5,0.4,0.6,0.3,0.7,0.2,0.8,0.12,0.88].map(s=>[s,o]))){const c=[p[0]+(q[0]-p[0])*s+nx*o,p[1]+(q[1]-p[1])*s+ny*o],b=skBox(c[0]-1.7,c[1]-1.4,3.4,2.8);
        if(b[0][0]<M||b[2][0]>W-M||b[0][1]<M||b[2][1]>H-M||solidParts.some(s=>psNear(b,s,0.5,true)))continue;
        notes.push({x:c[0],y:c[1],no:v.no,box:b});break;}if(notes.length===n0)break;place++;}
    if(place<tabs.length)continue;
    // the ruler, the words and the map: from the bottom up, at the left, the right or the middle
    const room=skRoom([...solidParts,...notes.map(n=>n.box)],W,H),blocks=[];
    const put=(w,h)=>{
      for(let y=H-M-h;y>=M;y-=2)for(const x of [M,W-M-w,(W-w)/2])if(x>=M-1e-6&&room.free(x,y,w,h)&&!blocks.some(b=>x<b[1][0]+SK_GAP&&b[0][0]<x+w+SK_GAP&&y<b[2][1]+SK_GAP&&b[0][1]<y+h+SK_GAP)){const b=skBox(x,y,w,h);blocks.push(b);return b;}
      return null;};
    const r=put(109,7.5);if(!r)continue;
    let words=null,mp=null;
    for(const wide of [150,118,96,80,64,52,44]){
      const t=skText(id,wide),keep=blocks.length,b=put(t.w,t.h);if(!b)continue;
      for(const f of [1.6,1.3,1]){const m=mapOf(f);mp=put(m.w,m.h);if(mp){mp.f=f;words={...t,x:b[0][0],y:b[0][1]};break;}}
      if(mp)break;
      blocks.length=keep;
    }
    if(!words)continue;
    return {id,a,N,W,H,paper,mid,polys,tabs,notes,blocks,words,ruler:[r[0][0]+2,r[0][1]+3],map:{x:mp[0][0]-mb[0]*ms*mp.f,y:mp[0][1]+6-mb[1]*ms*mp.f,left:mp[0][0],top:mp[0][1],s:ms*mp.f,f:mp.f},least:T.least,fits:true};
  }
  return none;
}
// the longest edge this paper takes
const skMostOf=new Map();
function skMost(id,paper){
  const key=id+paper+skSet.folds;let v=skMostOf.get(key);
  if(v===undefined){let lo=SK_MIN,hi=300;while(lo<hi){const m=Math.ceil((lo+hi)/2);if(skLayout(id,m,paper).fits)lo=m;else hi=m-1;}skMostOf.set(key,v=lo);}
  return v;
}
let skPlanned=null;
function skPlan(id){
  const most=skMost(id,skSet.paper),a=Math.min(skSet.size||most,most),key=[id,a,skSet.paper,skSet.folds].join();
  if(!skPlanned||skPlanned.key!==key)skPlanned={key,plan:{...skLayout(id,a,skSet.paper),most}};
  return skPlanned.plan;
}
// the lines, tabs and words of a plan
function skItems(q){
  const {N,a}=q,tabs=[],folds=[],cuts=[],texts=[],n=N.n,tab=new Map(q.tabs.map(t=>[t.k,t]));
  N.faces.forEach((F,j)=>{if(F.up>=0)folds.push({k:'fold',pts:[q.polys[j][F.e0],q.polys[j][(F.e0+1)%n]]});});
  N.free.forEach((v,k)=>{
    const p=q.polys[v.j][v.e],e=q.polys[v.j][(v.e+1)%n],t=tab.get(k);
    if(!t){cuts.push({k:'cut',pts:[p,e]});return;}
    const [b0,b1]=t.base,rim=t.rim,f=SK_BLEED/t.depth,mix=(s,r)=>[s[0]+(r[0]-s[0])*f,s[1]+(r[1]-s[1])*f];
    tabs.push({k:'tab',pts:[mix(b0,rim[1]),...rim.slice(1,-1),mix(b1,rim[rim.length-2])]});   // (the grey starts where the pattern's spill ends)
    folds.push({k:'fold',pts:[b0,b1]});cuts.push({k:'cut',pts:[p,...rim,e]});
    const x=(e[0]-p[0])/a,y=(e[1]-p[1])/a,d=(t.depth+SK_BLEED)/2,m=[(b0[0]+b1[0])/2+y*d,(b0[1]+b1[1])/2-x*d];
    texts.push({k:'text',x:m[0],y:m[1],t:bkNo(v.no),size:Math.min(3.2,(t.depth-SK_BLEED)*0.75),turn:Math.atan2(y,x)*180/Math.PI});
  });
  for(const t of q.notes)texts.push({k:'text',x:t.x,y:t.y,t:bkNo(t.no),size:2.6});
  // the map: the net again, small, with every number just inside its edge
  const m=q.map,on=p=>[m.x+p[0]*m.s,m.y+p[1]*m.s];
  texts.push({k:'text',x:m.left,y:m.top+1.6,t:'Map of the numbers',size:3.1,at:'start',bold:true});
  for(const F of N.faces)cuts.push({k:'thin',pts:F.pts.map(on),close:true});
  for(const v of N.free){const p=on(v.a),e=on(v.b),d=1.7*m.f/m.s;texts.push({k:'text',x:(p[0]+e[0])/2-(e[1]-p[1])*d,y:(p[1]+e[1])/2+(e[0]-p[0])*d,t:bkNo(v.no),size:2.1*m.f});}
  // (without lines across the pattern: a few dots at both ends of each fold)
  const ends=skSet.folds?folds:folds.flatMap(({pts:[p,e]})=>{const l=Math.hypot(e[0]-p[0],e[1]-p[1]),d=[(e[0]-p[0])/l*2.5,(e[1]-p[1])/l*2.5];return [{k:'fold',pts:[p,[p[0]+d[0],p[1]+d[1]]]},{k:'fold',pts:[e,[e[0]-d[0],e[1]-d[1]]]}];});
  return [...tabs,...ends,...cuts,...texts,...psWords(q.words.x,q.words.y+2.7,'Paper '+SOLID_NAMES[q.id],q.words.lines,3.1),...psRuler(q.ruler[0],q.ruler[1])];
}
// ----- the picture -----
// every face picture of the pattern p with sides of about px dots, and `rim` dots more all round: {d, w, h, M: lattice -> dots}
function skFaces(p,px,rim){
  const cvs=document.createElement('canvas'),lines=$('lines').checked,out=[],[w,h]=solidSizeOf(p,px).map(v=>v-16+2*rim),dpr=Math.max(1,px/300);   // (lines as wide as on a solid about 300 dots a side on screen)
  cvs.width=w;cvs.height=h;const x=cvs.getContext('2d',{willReadFrequently:true});
  const miss=solid.miss;freshCache=new Map();freshPx=0;
  try{for(let f=0;f<p.ch.length;f++){
    const M=solidFaceMap(p,f,px,dpr);M.e+=rim-8;M.f+=rim-8;
    render(x,M,w,h,1,{lines,blank:false,morph:false,fresh:true,tint:solidTint(p,f,M,w,h)});
    x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-over';x.fillStyle=nightOn()?'#0a0a0e':'#fff';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';
    out.push({d:x.getImageData(0,0,w,h).data,w,h,M});
  }}finally{for(const t of freshCache.values())letGoCv(t);freshCache=null;freshPx=0;letGoCv(freshCv);letGoCv(strokePlane);solid.miss=miss;}
  letGoCv(cvs);return out;
}
// face f of the solid laid by `lay` (edge length 1): its pieces, each with the map from the page (mm) to the dots of a face picture and
// the straight lines round it (inside where all are >= 0). One piece; on the dodecahedron ten
function skPieces(q,p,pics,f,lay){
  const S0=q.N.S0,a=q.a,out=[];
  for(const t of solidMesh(p)){
    if(sdot(t.n,S0.faces[f].N)<1-1e-6)continue;
    const c=t.P.map(P=>{const v=skAt(lay,skLocal(S0,f,P));return [v[0]*a+q.mid[0],v[1]*a+q.mid[1]];}),k=pics[t.f],d=t.L.map(l=>[k.M.a*l[0]+k.M.c*l[1]+k.M.e,k.M.b*l[0]+k.M.d*l[1]+k.M.f]);
    out.push({k,A:solidAffine(...c,...d),c});
  }
  return q.id==='dodeca'?out:out.slice(0,1);   // (a flat face is one plain stretch of the pattern)
}
// the face pictures of the preview: big enough for the biggest one, kept while the design is the same, so that the size slider only lays them down again
let skKept=null;
function skKeptFaces(q,p,px,rim){
  const key=[...spAtlasKey(),G,$('lines').checked,nightOn(),q.id,p.pl.n,p.col.join(),px,rim];
  if(!skKept||skKept.key.length!==key.length||!key.every((v,i)=>v===skKept.key[i]))skKept={key,pics:skFaces(p,px,rim)};
  return skKept.pics;
}
function skPaint(q,p,dpi,keep){
  // side: a face picture's side for edges of 1 mm (the dodecahedron's pictures are the icosahedron's faces inside it)
  const dpm=dpi/25.4,{N,a}=q,n=N.n,iv=solidShape('icosa'),side=q.id==='dodeca'?Math.hypot(...ssub(iv.V[iv.F[0][0]],iv.V[iv.F[0][1]]))/N.S0.L:1;
  // (a little finer than the sheet, where that costs little; the preview's are always as for the biggest solid, so that they can be kept)
  const want=(keep?skMost(q.id,'a3'):a)*side*dpm,px=solidSnap(p,Math.max(48,keep?want:Math.max(want,Math.min(want*SK_FINE,1000)))),rim=Math.ceil(SK_BLEED*2*px/((keep?SK_MIN:a)*side))+4,pics=keep?skKeptFaces(q,p,px,rim):skFaces(p,px,rim);
  const out=document.createElement('canvas');out.width=Math.round(q.W*dpm);out.height=Math.round(q.H*dpm);
  const ctx=out.getContext('2d',{willReadFrequently:true}),img=ctx.createImageData(out.width,out.height),D=img.data,Wp=out.width,Hp=out.height;D.fill(255);
  const near=new Uint8Array(Wp*Hp).fill(255);   // (how far outside its face a dot of spill is: where two spills meet the nearer one wins)
  N.faces.forEach((F,j)=>{
    const c=q.polys[j],line=c.map((v,e)=>{const w=c[(e+1)%n],l=Math.hypot(w[0]-v[0],w[1]-v[1]);return [(w[1]-v[1])/l,-(w[0]-v[0])/l,-((w[1]-v[1])*v[0]-(w[0]-v[0])*v[1])/l];});   // (mm outside edge e)
    const own=skPieces(q,p,pics,F.f,F.lay),over=F.fold.map((fold,e)=>{if(fold)return null;const [g,ge]=N.S0.link[F.f][e];return skPieces(q,p,pics,g,skLay(N.S0,g,ge,F.pts[(e+1)%n],F.pts[e]));});
    const b=psBox(c),x0=Math.max(0,Math.floor((b[0]-2)*dpm)),x1=Math.min(Wp,Math.ceil((b[2]+2)*dpm)),y0=Math.max(0,Math.floor((b[1]-2)*dpm)),y1=Math.min(Hp,Math.ceil((b[3]+2)*dpm));
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const X=(x+0.5)/dpm,Y=(y+0.5)/dpm;let o=-1e9,e=0;for(let i=0;i<n;i++){const l=line[i],d=l[0]*X+l[1]*Y+l[2];if(d>o){o=d;e=i;}}
      let list=own,cover=1;const at=y*Wp+x;
      if(o>1e-6){list=over[e];if(!list||o>=SK_BLEED)continue;const r=1+Math.floor(o/SK_BLEED*250);if(near[at]<=r)continue;near[at]=r;cover=Math.min(1,(SK_BLEED-o)*dpm);}
      else near[at]=0;
      let s=list[0];
      if(list.length>1){let m=-1e9;for(const z of list){const w=solidLeast(z.c,X,Y);if(w>m){m=w;s=z;}}}
      const A=s.A,k=s.k,w=k.w,d=k.d;let u=A[0]*X+A[2]*Y+A[4]-0.5,v=A[1]*X+A[3]*Y+A[5]-0.5;
      u=u<0?0:u>w-1.001?w-1.001:u;v=v<0?0:v>k.h-1.001?k.h-1.001:v;
      const i=u|0,jj=v|0,du=u-i,dv=v-jj,z=(jj*w+i)*4,t=at*4,e0=(1-du)*(1-dv),e1=du*(1-dv),e2=(1-du)*dv,e3=du*dv,z2=z+w*4;
      for(let h=0;h<3;h++){const col=d[z+h]*e0+d[z+4+h]*e1+d[z2+h]*e2+d[z2+4+h]*e3;D[t+h]=255+(col-255)*cover;}
    }
  });
  ctx.putImageData(img,0,0);return out;
}
// how far inside triangle c the place is (the least of its three shares; under 0 outside)
function solidLeast(c,x,y){
  const a=c[0],b=c[1],d=c[2],D=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]),v=((x-a[0])*(d[1]-a[1])-(y-a[1])*(d[0]-a[0]))/D,w=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))/D;
  return Math.min(1-v-w,v,w);
}
// one page for the sheet maker; null when no solid fits the design
function skPage(dpi,keep){
  const id=skWhich();if(!id)return null;
  const q=skPlan(id),p=skPlanOf(id),cv=skPaint(q,p,dpi,keep);
  return {q,p,w:q.W,h:q.H,pic:{cv,x:0,y:0,w:cv.width*25.4/dpi,h:cv.height*25.4/dpi},items:skItems(q)};
}
// ----- in the Share window -----
let skNone=false;
function skShow(id){
  for(const b of $('skSolids').children){const o=b.dataset.sksolid,fits=!G.strip&&solidFits(o);b.setAttribute('aria-pressed',o===id);b.setAttribute('aria-disabled',!fits);b.title=SK_TIPS[o]+(fits||G.strip?'':'. '+solidWhy(o));}
  for(const [i,key,v] of [['skPaper','skpaper',skSet.paper],['skFile','skfile',skSet.file]])for(const b of $(i).children)b.setAttribute('aria-pressed',b.dataset[key]===v);
  for(const el of $('xOpts').querySelectorAll('[data-for=solidkit]'))if(xKind==='solidkit'&&!el.contains($('skSolids')))el.style.display=id?'':'none';
  $('skName').textContent=id?SOLID_NAMES[id].replace(/^./,c=>c.toUpperCase()):'';$('skFolds').checked=skSet.folds;if(!id)return;
  // the slider goes as far as this solid does on this paper; a bigger wish, from a bigger paper, is kept
  const top=skMost(id,skSet.paper),v=Math.min(skSet.size||top,top);for(const i of ['skSize','skSizeN'])$(i).max=top;
  $('skSize').value=v;if(document.activeElement!==$('skSizeN'))$('skSizeN').value=$('skSize').value;
  $('skBig').setAttribute('aria-pressed',!skSet.size);
}
// how tall it stands on a face, and how wide at most (corner to corner), for edges of 1
const SK_TALL={tetra:0.8165,cube:1,octa:0.8165,icosa:1.5115,dodeca:2.2270};
function skPreview(){
  const id=skWhich();skNone=!id;skShow(id);
  if(!id)return {svg:null,info:solidNoneText()+' Pick a repeat that turns (the button at the top left), or a design such as Pinwheels under New.',maker:[]};
  const page=skPage(SK_PRE,true),q=page.q,svg=psSvg(page,'image/jpeg'),name=PAPERS[q.paper][2],what=SOLID_NAMES[id],maker=[['Print at 100% on card of 160 to 200 gsm.',false]];letGoCv(page.pic.cv);
  if(skSet.size>q.most)maker.push([`The biggest ${what} on one ${name} page has edges of ${q.most} mm`+(q.paper!=='a3'?`; on A3, ${skMost(id,'a3')} mm.`:'.'),true]);
  else if(q.a===q.most&&q.paper!=='a3')maker.push([`That is the biggest on ${name}. A3 takes ${skMost(id,'a3')} mm.`,false]);
  if(q.a<25)maker.push(['Very fiddly: a bigger one is easier to glue.',true]);
  if(page.p.pl.k>1.005)maker.push([`The pattern is stretched ${Math.round((page.p.pl.k-1)*100)}% to fit this solid.`,false]);
  maker.push([`${page.p.count} tiles go round it. To change that, use Curved, then Solid.`,false]);
  return {svg,info:`A ${what} with edges of ${q.a} mm, ${Math.round(q.a*SK_TALL[id])} mm tall, ${q.tabs.length} tabs, on one ${name} page.`.replace('A octa','An octa').replace('A icosa','An icosa'),maker};
}
function skGo(){
  $('xDone').textContent='Making the sheet…';
  setTimeout(async()=>{
    const page=skPage(SK_DPI);if(!page){$('xDone').textContent='';return;}
    const name=`monotile-${SOLID_NAMES[page.q.id]}-${page.q.a}mm-${skSet.paper}.${skSet.file}`;
    try{save(name,skSet.file==='svg'?new Blob([psSvg(page)],{type:'image/svg+xml'}):await psPdf([page]));}
    catch(e){console.warn(e);$('xDone').textContent='This browser could not make the file.';}
    letGoCv(page.pic.cv);
  },30);
}
const SK_TIPS={tetra:'Tetrahedron: four triangles, the quickest to make',cube:'Cube: six squares',octa:'Octahedron: eight triangles',icosa:'Icosahedron: twenty triangles',dodeca:'Dodecahedron: twelve pentagons, the most gluing'};
function skPick(patch){skSet={...skSet,...patch};$('xDone').textContent='';xPreview();}
$('skSolids').onclick=e=>{const b=e.target.closest('[data-sksolid]');if(!b)return;const id=b.dataset.sksolid;if(!solidFits(id)){$('xDone').textContent=solidWhy(id);return;}skPick({so:id,seen:skSeen()});};
$('skFolds').onchange=()=>skPick({folds:$('skFolds').checked});
$('skBig').onclick=()=>skPick({size:0});
$('skPaper').onclick=e=>{const b=e.target.closest('[data-skpaper]');if(b){kitPaper(b.dataset.skpaper);skPick({});}};
$('skFile').onclick=e=>{const b=e.target.closest('[data-skfile]');if(b)skPick({file:b.dataset.skfile});};
// (a wish bigger than this paper takes is kept, so a bigger paper gives it back)
for(const t of ['input','change'])$('skSize').closest('[data-for]').addEventListener(t,()=>{const v=Math.round(val('skSize'));if(isFinite(v)&&v>=SK_MIN)skSet.size=v;});
