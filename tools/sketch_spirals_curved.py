import pathlib,base64,sys,time
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(r"D:/html tools/monotile_maker");OUT=pathlib.Path(__file__).parent/"ex"
JS=r"""()=>{
 window.atlas=(name,o={})=>{ // the design flat, over one colour period, in lattice coordinates
  const st=[...STARTERS,...HOLIDAYS].find(s=>s.name===name);useStarter(st);$('fadeUi').checked=false;
  if(o.mono){MONO=MONO.map(()=>o.mono);COLS=COLS.map((c,i)=>c.map(()=>i?o.mono2||o.mono:o.mono));}
  guides=false;hover=null;cache=null;setSlider('rot',0);setSlider('zoom',o.zoom||30);redraw();draw();
  const M=screen(),k=devicePixelRatio||1,w=cv.width,h=cv.height,d=ctx.getImageData(0,0,w,h).data,det=M.a*M.d-M.b*M.c,PW=G.W*(G.ops.length===1?2:1),PH=G.H*(G.ops.length===1?2:1);
  const A={d,w,h,M,k,PW,PH,N:S.N,W:G.W,H:G.H,e:[M.a/M.s,M.b/M.s],f:[M.c/M.s,M.d/M.s]};
  // cells on a tile's edge, so outlines can be drawn the same on every copy
  A.edge=(u,v,r)=>{const a=ownerAt(u,v);return !is(a,ownerAt(u+r,v))||!is(a,ownerAt(u-r,v))||!is(a,ownerAt(u,v+r))||!is(a,ownerAt(u,v-r));};
  const u0=S.N/2-PW/2,v0=S.N/2-PH/2;
  A.at=(u,v)=>{u=u0+mod(u-u0,PW);v=v0+mod(v-v0,PH);const x=Math.round((M.a*u+M.c*v+M.e)*k),y=Math.round((M.b*u+M.d*v+M.f)*k),i=(Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x)))*4;return [d[i],d[i+1],d[i+2]];};
  A.lat=(X,Y)=>[(M.d*X-M.c*Y)/det*M.s,(-M.b*X+M.a*Y)/det*M.s];   // flat plane (cells) to lattice
  return A;};
 window.paint=(W,H,f,ss=2)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),I2=g.createImageData(W,H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,q=0,b=0;for(let j=0;j<ss;j++)for(let i=0;i<ss;i++){const p=f(x+(i+.5)/ss,y+(j+.5)/ss);r+=p[0];q+=p[1];b+=p[2];}const n=ss*ss,k=(y*W+x)*4;I2.data[k]=r/n;I2.data[k+1]=q/n;I2.data[k+2]=b/n;I2.data[k+3]=255;}
  g.putImageData(I2,0,0);return c.toDataURL('image/png');};
 // spiral or rings: the plane rolled up by the logarithm; V = (m,n) whole repeats go once round
 window.spiral=(A,m,n,R=450,turn=0)=>{const u=m*A.W,v=n*A.H,V=[u*A.e[0]+v*A.f[0],u*A.e[1]+v*A.f[1]],t=2*Math.PI,c=[V[1]/t,-V[0]/t];
  return paint(2*R,2*R,(x,y)=>{const X=x-R,Y=y-R,r=Math.hypot(X,Y);if(r<5)return [30,32,40];const a=Math.log(r/R),b=Math.atan2(Y,X)+turn,l=A.lat(a*c[0]-b*c[1],a*c[1]+b*c[0]);return A.at(l[0],l[1]);});};
 // curved: fold into one triangle (angles pi/p, pi/q, pi/r), hyperbolic (s=-1) or on a ball (s=+1); T = the flat triangle's corners, T2 = its mirror image (kinds with turns only)
 window.curved=(A,[p,q,r],T,T2,R=450,line=0,tilt=0)=>{
  const al=Math.PI/p,be=Math.PI/q,ga=Math.PI/r,s=al+be+ga>Math.PI?1:-1;
  const side=(a,b,c)=>(Math.cos(a)*Math.cos(b)+Math.cos(c))/(Math.sin(a)*Math.sin(b)),ch=side(al,be,ga),bh=side(al,ga,be);
  const sn=c=>Math.sqrt(Math.abs(c*c-1)),AA=[0,0,1],B=[sn(ch),0,ch],C=[sn(bh)*Math.cos(al),sn(bh)*Math.sin(al),bh];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+s*a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],s*(a[0]*b[1]-a[1]*b[0])];
  const nrm=(a,b,o)=>{let n=cr(a,b),l=Math.sqrt(Math.abs(dot(n,n)));n=n.map(v=>v/l);return dot(n,o)<0?n.map(v=>-v):n;},ns=[nrm(AA,B,C),nrm(B,C,AA),nrm(C,AA,B)];
  const D=AA[0]*(B[1]*C[2]-B[2]*C[1])-B[0]*(AA[1]*C[2]-AA[2]*C[1])+C[0]*(AA[1]*B[2]-AA[2]*B[1]);
  const bar=P=>{const d3=(a,b,c)=>a[0]*(b[1]*c[2]-b[2]*c[1])-b[0]*(a[1]*c[2]-a[2]*c[1])+c[0]*(a[1]*b[2]-a[2]*b[1]);return [d3(P,B,C)/D,d3(AA,P,C)/D,d3(AA,B,P)/D];};
  const ct=Math.cos(tilt),st=Math.sin(tilt);
  return paint(2*R,2*R,(x,y)=>{let X=(x-R)/(R*.97),Y=(y-R)/(R*.97),q2=X*X+Y*Y,P,sh=1;if(q2>=.9995)return [245,243,238];
   if(s<0)P=[2*X/(1-q2),2*Y/(1-q2),(1+q2)/(1-q2)];else{const Z=Math.sqrt(1-q2);P=[X,Y*ct-Z*st,Y*st+Z*ct];sh=.55+.45*Math.max(0,Z*.8-X*.35-Y*.45);}
   let odd=0;for(let i=0,ok=0;i<200&&ok<3;i++){const n=ns[i%3],e=dot(P,n);if(e<-1e-9){P=[P[0]-2*e*n[0],P[1]-2*e*n[1],P[2]-2*e*n[2]];odd^=1;ok=0;}else ok++;}
   const w=bar(P),t=w[0]+w[1]+w[2],Q=odd&&T2?T2:T,u=(w[0]*Q[0][0]+w[1]*Q[1][0]+w[2]*Q[2][0])/t,v=(w[0]*Q[0][1]+w[1]*Q[1][1]+w[2]*Q[2][1])/t;
   const c=line&&A.edge(u,v,line)?[35,35,45]:A.at(u,v);return [c[0]*sh,c[1]*sh,c[2]*sh];});};
}"""
def run(jobs):
    with sync_playwright() as p:
        b=p.chromium.launch();pg=b.new_page(viewport={"width":2000,"height":2000});errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('monotile-hello','1')");pg.goto((ROOT/"index.html").as_uri());pg.wait_for_timeout(400);pg.evaluate(JS)
        for n,js in jobs:
            t=time.time()
            try: u=pg.evaluate(js);(OUT/(n+".png")).write_bytes(base64.b64decode(u.split(",")[1]));print(n,round(time.time()-t,1),"s")
            except Exception as e: print(n,"ERR",str(e)[:300])
        print(errs);b.close()
J=[("sp_fish","()=>spiral(atlas('Fish'),8,4)"),("sp_cats","()=>spiral(atlas('Cats'),6,-2)"),("ring_cats","()=>spiral(atlas('Cats'),8,0)"),("sp_leaves","()=>spiral(atlas('Leaves'),5,2)"),
 ("sp_pin","()=>spiral(atlas('Pinwheels'),4,1)"),("sp_hive","()=>spiral(atlas('Beehive'),6,3)"),
 ("hy_neon","()=>{const A=atlas('Neon',{mono:'#191b3a'}),t=A.N*5/6;return curved(A,[7,3,2],[[0,0],[t/3,t/3],[t/2,0]],null)}"),
 ("ba_neon","()=>{const A=atlas('Neon',{mono:'#191b3a'}),t=A.N*5/6;return curved(A,[5,3,2],[[0,0],[t/3,t/3],[t/2,0]],null,450,0,.5)}"),
 ("hy_pin","()=>{const A=atlas('Pinwheels',{mono:'#f3b04c'}),N=A.N;return curved(A,[5,4,2],[[0,0],[N,N],[N,0]],[[0,0],[N,N],[0,N]],450,.6)}"),
 ("ba_pin","()=>{const A=atlas('Pinwheels',{mono:'#f3b04c'}),N=A.N;return curved(A,[4,3,2],[[0,0],[N,N],[N,0]],[[0,0],[N,N],[0,N]],450,.6,.5)}")]
if __name__=="__main__": run([j for j in J if len(sys.argv)<2 or sys.argv[1] in j[0]])
