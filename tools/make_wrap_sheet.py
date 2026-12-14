"""The paper test for "Wrap it" (ROADMAP I6): mockups/wrap-test.pdf, tiles to print, cut out and fold.
A third-turns tile wraps both sides of a flat triangle, a half-turns tile wraps a pyramid with four equal faces (corner
angle 60, stretch 2). The fold lines are the triangles between the tile's turning points.
Grey glue flaps stick out on one side of each seam and slide under the other, so they end up hidden. Run: python tools/make_wrap_sheet.py
It also checks the wrap: every spot of the solid is covered exactly once, and the two edges at each number meet."""
import pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
JS = r"""async()=>{
const cart=(b,p)=>[b.a*p[0]+b.c*p[1],b.b*p[0]+b.d*p[1]];
const lat=(sym,N)=>sym==='p2'?{u:[N,0],v:[0,N/2],lab:(i,j)=>(i&1)+2*(j&1)}:{u:[N/3,N/3],v:[-N/3,2*N/3],lab:(i,j)=>(((i-j)%3)+3)%3};
function tris(sym,N){const L=lat(sym,N),at=(i,j)=>[i*L.u[0]+j*L.v[0],i*L.u[1]+j*L.v[1]],out=[];
 for(let i=-8;i<8;i++)for(let j=-8;j<8;j++)[[[i,j],[i+1,j],[i,j+1]],[[i+1,j+1],[i,j+1],[i+1,j]]].forEach((t,k)=>out.push({p:t.map(q=>at(...q)),l:t.map(q=>L.lab(...q)),k}));return out;}
const inside=(q,x,y)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;};
// the affine map that carries triangle a onto triangle b (2D), as a canvas transform
const onto=(a,b)=>{const m=t=>[t[1][0]-t[0][0],t[1][1]-t[0][1],t[2][0]-t[0][0],t[2][1]-t[0][1],t[0][0],t[0][1]];return comp(m(b),invA(m(a)));};
const out=[];
for(const job of [{sym:'p3',N:36,name:'Octopus',K:0.5,seed:5,mm:112},{sym:'p2',N:32,name:'Octopus',K:0.75,seed:2,mm:74}]){
 const {sym,N}=job;fresh(N,sym,1);setSlider('rot',0);if(sym==='p2'){setSlider('angle',60);setSlider('stretch',2);}cache=null;refresh();
 load(characterOf(job.name,job.K,job.seed).tile);S.art=NOART;cache=null;
 const pts=shapes()[0][0].pts,b=basis(0),B=Bm(),T=tris(sym,N),edge=Math.hypot(...cart(b,lat(sym,N).u));
 // every copy of the tile near it
 const ops=[];for(const o of G.ops)for(let m=-4;m<=4;m++)for(let n=-4;n<=4;n++)ops.push([o[0],o[1],o[2],o[3],o[4]+m*G.W,o[5]+n*G.H]);
 // turn the page so the tile stands upright: try angles, keep the one with the narrowest box that has the face the right way
 // ----- painting: a face on the biggest whole triangle, and bands that run on across every edge
 const area=t=>{let n=0;for(let i=1;i<20;i++)for(let j=1;j<20-i;j++){const u=i/20,v=j/20;if(inside(pts,t.p[0][0]+u*(t.p[1][0]-t.p[0][0])+v*(t.p[2][0]-t.p[0][0]),t.p[0][1]+u*(t.p[1][1]-t.p[0][1])+v*(t.p[2][1]-t.p[0][1])))n++;}return n/171;};
 const face=T.map(t=>[area(t),t]).sort((a,b)=>b[0]-a[0])[0][1],mid=[0,1].map(i=>(face.p[0][i]+face.p[1][i]+face.p[2][i])/3);
 // up on the face: towards one of its corners
 const M0=cart(b,mid),tip=cart(b,face.p[job.sym==='p3'?1:0]),up=[(tip[0]-M0[0])/Math.hypot(tip[0]-M0[0],tip[1]-M0[1]),(tip[1]-M0[1])/Math.hypot(tip[0]-M0[0],tip[1]-M0[1])],side=[-up[1],up[0]];
 const spot=(x,y)=>ap(invA([b.a,b.b,b.c,b.d,0,0]),M0[0]+edge*(x*side[0]+y*up[0]),M0[1]+edge*(x*side[1]+y*up[1]));
 const stamp=(kind,x,y,r,c)=>recordsFor({k:'stamp',kind,c,o:spot(x,y),F:[side[0]*r*edge,side[1]*r*edge,-up[0]*r*edge,-up[1]*r*edge],a:1.2});
 // bands round every turning point, so each corner of the solid gets rings that must join up
 let art=[];const L=lat(sym,N),ring=(i,j,r,w,c)=>{const o=[i*L.u[0]+j*L.v[0],i*L.u[1]+j*L.v[1]],C=cart(b,o),p=[];for(let a=0;a<=72;a++)p.push(...ap(invA([b.a,b.b,b.c,b.d,0,0]),C[0]+r*edge*Math.cos(a*Math.PI/36),C[1]+r*edge*Math.sin(a*Math.PI/36)));art=art.concat(recordsFor({k:'line',p,w:w*edge,c}));};
 for(const [i,j] of [[0,0],[1,0],[0,1],[1,1]].slice(0,sym==='p3'?3:4)){ring(i,j,0.13,0.035,'#2b5d8a');ring(i,j,0.2,0.035,'#fff6e0');ring(i,j,0.27,0.035,'#2b5d8a');}
 art=art.concat(stamp('eye',-0.115,0.07,0.085,'#000000'),stamp('eye',0.115,0.07,0.085,'#000000'),stamp('smile',0,-0.07,0.11,'#7a2e1f'));S.art=art;refresh();
 // ----- the picture of the tile, upright with the face
 const q0=pts.map(p=>cart(b,p));let best=null;const A0=Math.atan2(-up[0],-up[1]);
 for(const add of sym==='p3'?[0]:[...Array(36).keys()].map(i=>i*Math.PI/18)){const c=Math.cos(A0+add),s=Math.sin(A0+add),r=q0.map(p=>[c*p[0]-s*p[1],s*p[0]+c*p[1]]),x=r.map(p=>p[0]),y=r.map(p=>p[1]),w=Math.max(...x)-Math.min(...x),h=Math.max(...y)-Math.min(...y);
  const score=sym==='p3'?0:Math.max(w/180,h/200);if(!best||score<best.score)best={score,c,s,x0:Math.min(...x),y0:Math.min(...y),w,h};}
 const mm=job.mm/edge,pad=11,px=300/25.4,k=mm*px,R=best,V={a:(R.c*b.a-R.s*b.b)*k,b:(R.s*b.a+R.c*b.b)*k,c:(R.c*b.c-R.s*b.d)*k,d:(R.s*b.c+R.c*b.d)*k,s:k,e:(pad-R.x0*mm)*px,f:(pad-R.y0*mm)*px};
 const W=Math.ceil((R.w*mm+2*pad)*px),H=Math.ceil((R.h*mm+2*pad)*px),cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const col=colour;render(cv.getContext('2d'),V,W,H,1,{single:true,fresh:true});
 const pic=cv.toDataURL('image/png'),P_=p=>P(V,p[0],p[1]),svgPts=pts.map(p=>P_(p).map(v=>v/px));
 // ----- fold lines, cut to the tile (sampled), without those that only run along its edge
 const folds=[],seen=new Set();for(const t of T)for(let e=0;e<3;e++){const p=t.p[e],q=t.p[(e+1)%3],key=[p,q].map(v=>v.map(z=>Math.round(z*100)).join()).sort().join('|');if(seen.has(key))continue;seen.add(key);let run=null;const n=400;
  const nx=-(q[1]-p[1]),ny=q[0]-p[0],l=Math.hypot(nx,ny);
  for(let i=0;i<=n+1;i++){const x=p[0]+(q[0]-p[0])*i/n,y=p[1]+(q[1]-p[1])*i/n,d=0.25/l,ok=i<=n&&inside(pts,x+nx*d,y+ny*d)&&inside(pts,x-nx*d,y-ny*d);if(ok&&!run)run=[[x,y],[x,y]];else if(ok)run[1]=[x,y];else if(run){if(Math.hypot(run[1][0]-run[0][0],run[1][1]-run[0][1])>l*0.03)folds.push(run.map(v=>P_(v).map(z=>z/px)));run=null;}}}
 // ----- numbers: spots on the edge that meet once it is folded (the same point of the pattern, seen from two copies)
 const per=[];let len=0;const C=pts.map(p=>cart(b,p));for(let i=0;i<pts.length;i++){const j=(i+1)%pts.length;per.push(len);len+=Math.hypot(C[j][0]-C[i][0],C[j][1]-C[i][1]);}
 const at=s=>{s=((s%len)+len)%len;let i=per.length-1;while(per[i]>s)i--;const j=(i+1)%pts.length,d=(j?per[j]:len)-per[i],u=d?(s-per[i])/d:0;return {p:lerp(pts[i],pts[j],u),i};};
 const near=p=>{const c=cart(b,p);let bd=1e9,bs=0;for(let i=0;i<pts.length;i++){const a=C[i],z=C[(i+1)%pts.length],dx=z[0]-a[0],dy=z[1]-a[1],l=dx*dx+dy*dy,u=l?Math.min(1,Math.max(0,((c[0]-a[0])*dx+(c[1]-a[1])*dy)/l)):0,d=Math.hypot(a[0]+u*dx-c[0],a[1]+u*dy-c[1]);if(d<bd){bd=d;bs=per[i]+u*Math.sqrt(l);}}return [bd,bs];};
 const pairs=[];for(let s=0;s<len;s+=edge/job.mm/2){const p=at(s).p,hit=[];for(const o of ops){if(same(o,I))continue;const q=ap(o,...p),[d,t]=near(q);if(d<0.02)hit.push(t);}if(hit.length===1)pairs.push([s,hit[0]]);else if(!hit.length)pairs.push([s,null]);}
 const alone=pairs.filter(p=>p[1]===null).length;
 const inward=(s,d)=>{const a=at(s-edge*0.03).p,z=at(s+edge*0.03).p,p=cart(b,at(s).p),A=cart(b,a),Z=cart(b,z);let nx=-(Z[1]-A[1]),ny=Z[0]-A[0];const l=Math.hypot(nx,ny);nx/=l;ny/=l;const g=invA([b.a,b.b,b.c,b.d,0,0]);for(const m of [1,-1]){const q=ap(g,p[0]+m*nx*d,p[1]+m*ny*d);if(inside(pts,...q))return q;}return null;};
 const pickd=[],want=sym==='p3'?9:9,clear=3.4/mm;for(;pickd.length<want;){let bestP=null;for(const [s,t] of pairs){if(t===null)continue;const a=inward(s,clear),z=inward(t,clear);if(!a||!z)continue;const A=cart(b,a),Z=cart(b,z),others=pickd.flatMap(q=>q.c),lat_=T.flatMap(t=>t.p).map(p=>cart(b,p));
   const dmin=Math.min(Math.hypot(A[0]-Z[0],A[1]-Z[1]),...[A,Z].flatMap(v=>[...others.map(o=>Math.hypot(v[0]-o[0],v[1]-o[1])),...lat_.map(o=>1.1*Math.hypot(v[0]-o[0],v[1]-o[1]))]));if(!bestP||dmin>bestP.d)bestP={d:dmin,c:[A,Z],g:[a,z],e:[at(s).p,at(t).p]};}
  if(!bestP||bestP.d<0.13*edge)break;pickd.push(bestP);}
 // ----- glue flaps: pieces sticking out along one side of a seam, which slide in under the other side. They lie in the same
 // flat face as the edge they grow from (so nothing to fold), or start on a fold line and bend with it. (All in mm on the sheet.)
 const Pm=p=>P_(p).map(v=>v/px),Lmm=len*mm,twin=new Map(pairs.map(p=>[Math.round(p[0]*mm*2),p[1]===null?null:p[1]*mm])),n2=Math.round(Lmm*2),twinAt=s=>twin.get(((Math.round(s*2)%n2)+n2)%n2);
 const Q=svgPts,sgn=Q.reduce((a,p,i)=>{const q=Q[(i+1)%Q.length];return a+p[0]*q[1]-p[1]*q[0];},0)>0?1:-1,em=s=>Pm(at(s/mm).p);
 const out_=s=>{const a=em(s-0.8),z=em(s+0.8),l=Math.hypot(z[0]-a[0],z[1]-a[1]);return [sgn*(z[1]-a[1])/l,-sgn*(z[0]-a[0])/l];};
 const Tm=T.map(t=>t.p.map(Pm)),deep=(t,p)=>Math.min(...[0,1,2].map(i=>{const a=t[i],b=t[(i+1)%3],c=t[(i+2)%3],l=Math.hypot(b[0]-a[0],b[1]-a[1]),f=q=>((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]))/l;return f(p)*Math.sign(f(c));}));
 const segd=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy,u=l?Math.min(1,Math.max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/l)):0;return Math.hypot(a[0]+u*dx-p[0],a[1]+u*dy-p[1]);};
 const ring_=l=>l.map((p,i)=>[p,l[(i+1)%l.length]]),rimDist=(p,l)=>Math.min(...ring_(l).map(([a,b])=>segd(p,a,b)));
 const flaps=[],used=new Uint8Array(n2),mark=(s0,s1)=>{for(let s=s0-1;s<=s1+1;s+=0.5){used[((Math.round(s*2)%n2)+n2)%n2]=1;const w=twinAt(s);if(w!=null)for(const d of [-1,0,1])used[((Math.round(w*2)+d)%n2+n2)%n2]=1;}};
 const tryFlap=(s0,l,w)=>{
  for(let s=s0;s<=s0+l;s+=0.5)if(used[((Math.round(s*2)%n2)+n2)%n2]||twinAt(s)==null)return null;
  // simple to cut: a straight-sided flap on a stretch of edge that is nearly straight
  const base=[],m=Math.round(l);for(let i=0;i<=m;i++)base.push(em(s0+l*i/m));
  const A=base[0],Z=base[m],c=Math.hypot(Z[0]-A[0],Z[1]-A[1]),d=[(Z[0]-A[0])/c,(Z[1]-A[1])/c],o=[sgn*d[1],-sgn*d[0]],off=base.map(p=>(p[0]-A[0])*o[0]+(p[1]-A[1])*o[1]),hi=Math.max(...off),lo=Math.min(...off);
  if(hi>1.8||lo<-1.8||c<l*0.93)return null;
  const cut=w*0.55,rim=[A,[A[0]+d[0]*cut+o[0]*(w+hi),A[1]+d[1]*cut+o[1]*(w+hi)],[Z[0]-d[0]*cut+o[0]*(w+hi),Z[1]-d[1]*cut+o[1]*(w+hi)],Z];
  const tr=Tm.find(t=>deep(t,[(rim[1][0]+rim[2][0])/2,(rim[1][1]+rim[2][1])/2])>0);if(!tr||deep(tr,rim[1])<0.3||deep(tr,rim[2])<0.3)return null;
  const side=k=>base.filter((p,i)=>{const n=out_(s0+l*i/m);return deep(tr,[p[0]+k*n[0]*0.5,p[1]+k*n[1]*0.5])>0;}).length;
  if(side(1)<base.length)return null;const fold=side(-1)===0;if(!fold&&side(-1)<base.length)return null;if(fold&&hi-lo>0.4)return null;
  // clear of the rest of the tile (room for the scissors) and of the other flaps
  for(let e=0;e<3;e++)for(let i=1;i<=12;i++){const u=i/12,p=[rim[e][0]+(rim[e+1][0]-rim[e][0])*u,rim[e][1]+(rim[e+1][1]-rim[e][1])*u],end=Math.min(Math.hypot(p[0]-A[0],p[1]-A[1]),Math.hypot(p[0]-Z[0],p[1]-Z[1]));if(end<0.01)continue;
   if(inside(Q,...p)||rimDist(p,Q)<Math.min(1.8,0.5*end))return null;for(const f of flaps)if(inside(f.poly,...p)||rimDist(p,f.poly)<2)return null;}
  return {base,rim,poly:[...base,rim[2],rim[1]],fold,s0,l,bend:hi-lo};};
 for(const l of [30,26,22,19,16,13])for(const w of [8,6.5]){const c=[];for(let s=0;s<Lmm;s+=1){const f=tryFlap(s,l,w);if(f)c.push(f);}
  c.sort((a,b)=>a.bend-b.bend);for(const q of c){const f=tryFlap(q.s0,l,w);if(f){flaps.push(f);mark(q.s0-1.5,q.s0+l+1.5);}}}
 const held=used.reduce((a,v)=>a+v,0)/n2;
 // the longest stretch of seam with no flap on either side (mm)
 let gap=0,run_=0;for(let i=0;i<2*n2;i++){if(used[i%n2])run_=0;else gap=Math.max(gap,Math.min(++run_,n2)/2);}
 // ----- the solid: where each corner of each little triangle goes in space
 const F3=sym==='p2'?[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(p=>p.map(v=>v/Math.sqrt(8))):null;
 const where=p=>{for(const t of T){const m=invA([t.p[1][0]-t.p[0][0],t.p[1][1]-t.p[0][1],t.p[2][0]-t.p[0][0],t.p[2][1]-t.p[0][1],t.p[0][0],t.p[0][1]]),[u,v]=ap(m,...p);if(u>=-1e-9&&v>=-1e-9&&u+v<=1+1e-9){const w=[0,0,0,0];w[t.l[0]]+=1-u-v;w[t.l[1]]+=u;w[t.l[2]]+=v;return {w,f:sym==='p2'?t.l.slice().sort().join(''):'side '+t.k};}}};
 // check 1: each spot of each face is covered once
 const away=t=>Math.hypot(t.p[0][0]-face.p[0][0],t.p[0][1]-face.p[0][1]),faces=new Map();for(const t of T.slice().sort((a,b)=>away(a)-away(b))){const f=sym==='p2'?t.l.slice().sort().join(''):'side '+t.k;if(!faces.has(f))faces.set(f,t);}
 const tally={};let n=0,bad=0;for(const t of faces.values())for(let i=1;i<60;i++)for(let j=1;j<60-i;j++){const u=i/60,v=j/60,p=[0,1].map(c=>t.p[0][c]+u*(t.p[1][c]-t.p[0][c])+v*(t.p[2][c]-t.p[0][c]));let hits=0;for(const o of ops)if(inside(pts,...ap(o,...p)))hits++;n++;tally[hits]=(tally[hits]||0)+1;if(hits!==1)bad++;}
 // check 2: the two spots of each number come to the same place
 const meet=Math.max(...pickd.map(q=>{const [a,z]=q.e.map(where);return Math.max(...a.w.map((v,i)=>Math.abs(v-z.w[i])));}));
 // ----- pictures of the finished thing, the tile's picture carried over triangle by triangle
 const views=[],shot=(get,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';let wrong=0;
  for(const t of T){const to=get(t);if(!to)continue;const from=t.p.map(P_),m=onto(from,to);if(m[0]*m[3]-m[1]*m[2]<0){wrong++;continue;}
   x.save();x.beginPath();to.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.clip();x.transform(...m);x.drawImage(cv,0,0);x.beginPath();pts.forEach((p,i)=>i?x.lineTo(...P_(p)):x.moveTo(...P_(p)));x.closePath();x.lineWidth=9;x.strokeStyle='#222';x.stroke();x.restore();}
  for(const t of T){const to=get(t);if(!to)continue;x.beginPath();to.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=3;x.stroke();}
  views.push(c.toDataURL());return wrong;};
 let wrong=0;
 if(sym==='p2'){
  // put the face towards the viewer, its up pointing up; the mirror image of the solid is tried if the print would come out inside
  const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);};
  for(const flip of [1,-1]){const X=F3.map(p=>[p[0]*flip,p[1],p[2]]),f=face.l.map(l=>X[l]),c=[0,1,2].map(i=>(f[0][i]+f[1][i]+f[2][i])/3),z=unit(c),y=unit(sub(f[0],c)),x=cross(y,z);
   const test=onto(face.p.map(p=>P_(p)),f.map(p=>[dot(p,x),-dot(p,y)]));if(test[0]*test[3]-test[1]*test[2]<0)continue;
   for(const [ry,rx] of [[-0.5,0.35],[2.3,0.35]]){const g=p=>{let a=dot(p,x),d=dot(p,z),h=dot(p,y);[a,d]=[a*Math.cos(ry)+d*Math.sin(ry),-a*Math.sin(ry)+d*Math.cos(ry)];[h,d]=[h*Math.cos(rx)-d*Math.sin(rx),h*Math.sin(rx)+d*Math.cos(rx)];return [a,h,d];};
    wrong+=shot(t=>{const q=t.l.map(l=>g(X[l])),ctr=[0,1,2].map(i=>(q[0][i]+q[1][i]+q[2][i])/3);return ctr[2]>0.02?q.map(p=>[300+p[0]*480,300-p[1]*480]):null;},600,600);}}
 }else{
  // front as printed, back as seen after turning it over
  const fr=face.p.map(P_),cx=(fr[0][0]+fr[1][0]+fr[2][0])/3,cy=(fr[0][1]+fr[1][1]+fr[2][1])/3,z=480/(edge*k),pos={};face.l.forEach((l,i)=>pos[l]=[(fr[i][0]-cx)*z,(fr[i][1]-cy)*z]);
  for(const s of [1,-1])wrong+=shot(t=>(t.k===face.k)===(s===1)?t.l.map(l=>[300+s*pos[l][0],340+pos[l][1]]):null,600,600);
 }
 out.push({flaps:flaps.map(f=>({base:f.base,rim:f.rim,fold:f.fold})),sym,pic,w:W/px,h:H/px,pts:svgPts,folds,edge:job.mm,nums:pickd.map(q=>q.g.map(p=>P_(p).map(v=>v/px))),ticks:pickd.map(q=>q.e.map(p=>P_(p).map(v=>v/px))),views,check:{spots:n,bad,tally,meet,alone,wrong,sides:faces.size,flaps:flaps.length,bent:flaps.filter(f=>f.fold).length,held:+held.toFixed(2),gap}});
}
return out;}"""

def tile(o):
    poly = " ".join(f"{x:.2f},{y:.2f}" for x, y in o["pts"])
    line = lambda l: "M" + "L".join(f"{x:.2f} {y:.2f}" for x, y in l)
    s = f'<svg class="tile" style="width:{o["w"]:.1f}mm;height:{o["h"]:.1f}mm" viewBox="0 0 {o["w"]:.2f} {o["h"]:.2f}"><image href="{o["pic"]}" width="{o["w"]:.2f}" height="{o["h"]:.2f}"/>'
    s += f'<polygon points="{poly}" fill="none" stroke="#111" stroke-width=".45" stroke-linejoin="round"/>'
    for f in o["flaps"]:
        s += f'<path d="{line(f["base"] + f["rim"][1:-1][::-1])}Z" fill="#e4e4e0"/><path d="{line(f["rim"])}" fill="none" stroke="#111" stroke-width=".45" stroke-linejoin="round"/>'
        s += f'<path d="{line(f["base"])}" fill="none" stroke="#e4e4e0" stroke-width=".7"/><path d="{line(f["base"])}" fill="none" stroke="#111" ' + ('stroke-width=".4" stroke-dasharray="2.4 1.6"/>' if f["fold"] else 'stroke-width=".2"/>')
    for a, b in o["folds"]:
        s += f'<path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}" stroke="#fff" stroke-width=".9" opacity=".8"/><path d="M{a[0]:.2f} {a[1]:.2f}L{b[0]:.2f} {b[1]:.2f}" stroke="#111" stroke-width=".4" stroke-dasharray="2.4 1.6"/>'
    for i, (g, e) in enumerate(zip(o["nums"], o["ticks"])):
        for p, t in zip(g, e):
            s += f'<path d="M{t[0]:.2f} {t[1]:.2f}L{t[0]+(p[0]-t[0])*.38:.2f} {t[1]+(p[1]-t[1])*.38:.2f}" stroke="#111" stroke-width=".45"/><circle cx="{p[0]:.2f}" cy="{p[1]:.2f}" r="2" fill="#fff"/><text x="{p[0]:.2f}" y="{p[1]+1.1:.2f}" font-size="3.1" font-weight="700" text-anchor="middle">{i+1}</text>'
    return s + "</svg>"

CSS = """@page{size:letter;margin:0}*{box-sizing:border-box}body{margin:0;font:10.5pt/1.4 'Segoe UI',system-ui,sans-serif;color:#111}
section{width:215.9mm;height:279.3mm;padding:10mm 12mm;page-break-after:always;position:relative;overflow:hidden}section:last-child{page-break-after:auto}
h1{font-size:17pt;margin:0 0 1mm}p{margin:0 0 2mm}ol{margin:0;padding-left:5mm}li{margin:0 0 1mm}.top{display:flex;gap:6mm}.top>div:first-child{flex:1}.pics{display:flex;gap:3mm}.pics figure{margin:0;width:42mm;text-align:center;font-size:8.5pt}.pics img{width:100%;display:block}
.tile{display:block;margin:3mm auto 0}.key{position:absolute;left:12mm;right:14mm;bottom:8mm;font-size:8.5pt;color:#444}"""

def main():
    with sync_playwright() as p:
        b = p.chromium.launch()
        g = b.new_page(viewport={"width": 1200, "height": 900})
        g.goto((ROOT / "index.html").as_uri())
        g.wait_for_timeout(500)
        tri, pyr = g.evaluate(JS)
        for o in (tri, pyr):
            print(o["sym"], o["check"], f'{o["w"]:.0f} x {o["h"]:.0f} mm, {len(o["folds"])} folds, {len(o["nums"])} numbers')
            c = o["check"]
            assert c["bad"] <= c["spots"] * .004 and c["meet"] < .01 and not c["wrong"] and not c["alone"], c
        fig = lambda o, a, z: f'<div class="pics"><figure><img src="{o["views"][0]}">{a}</figure><figure><img src="{o["views"][1]}">{z}</figure></div>'
        key = '<div class="key">Thick line: cut. Dashed line: fold away from the picture. Thin line at a grey flap: do not cut or fold, the other edge comes up to it. Any print size works, so "fit to page" is fine.</div>'
        html = f"""<meta charset="utf-8"><style>{CSS}</style>
<section><div class="top"><div><h1>1. The triangle (start here)</h1><ol><li>Cut along the outside, <b>round the grey glue flaps too</b>.</li><li>Fold the three big parts back along the dashed lines, picture outside.</li><li>On the back they lock together, number to number. Put glue on the grey flaps and slide them <b>underneath</b>, so they disappear.</li></ol></div>{fig(tri, "front", "back")}</div>{tile(tri)}{key}</section>
<section><div class="top"><div><h1>2. The pyramid</h1><ol><li>Cut along the outside, <b>round the grey glue flaps too</b>.</li><li>Fold every dashed line firmly, away from the picture, then open it up again.</li><li>Glue the grey flaps and tuck each one <b>inside</b>, behind the edge with the matching number. Leave one arm till last, so you can still reach in.</li></ol></div>{fig(pyr, "one side", "the other side")}</div>{tile(pyr)}{key}</section>"""
        g.set_content(html)
        g.wait_for_timeout(400)
        g.pdf(path=str(ROOT / "mockups/wrap-test.pdf"), prefer_css_page_size=True, print_background=True)
        g.set_viewport_size({"width": 816, "height": 3168})
        g.emulate_media(media="print")
        import sys
        if len(sys.argv) > 1:
            for i, s in enumerate(g.query_selector_all("section")):
                s.screenshot(path=f"{sys.argv[1]}/wrap_page{i+1}.png")
        b.close()

if __name__ == "__main__":
    main()
