// The starter designs, drawn by tools/make_starters.py inside the page (not part of the app or the build).
// mk: a repeating design. The tile is given as an exact outline (plane units: one repeat across is 1, y up), worked out so
// that its sides fit its neighbours; each cell goes to the one copy whose outline holds its middle. Then strokes, as
// recipes in the app's own format, so they can be reshaped and repainted like any other.
// mkA: a never-repeating design: doodles on the tile, in the tile's own units.
const r2=v=>Math.round(v*100)/100;
window.mk=function(o){
  // o: count,sym,N,angle,stretch,theme or cols,night,poly:[[x,y]...] (plane, N cells = 1) or fam, smooth, art:(T)=>{}
  $('fadeUi').checked=false;$('night').checked=!!o.night;
  $('sym').value=o.sym;fresh(o.N,o.sym,o.count||1);
  setSlider('angle',isFree(o.sym)?(o.angle||90):GRID.angle);syncAngle();setSlider('stretch',o.stretch||1);setSlider('smooth',o.sm===undefined?8:o.sm);setSlider('rot',0);
  if(o.cols){keepMix(o.cols);useTheme($('theme').value=MY_MIX);}else useTheme($('theme').value=o.theme);
  const B0=Bm(),N=o.N,a0=Math.atan2(B0[1],B0[0]),ca=Math.cos(a0),sa=Math.sin(a0),B=[B0[0]*ca+B0[1]*sa,0,B0[2]*ca+B0[3]*sa,-B0[2]*sa+B0[3]*ca],det=B[0]*B[3]-B[1]*B[2];
  const toG=(x,y)=>{x*=N;y*=-N;return [(B[3]*x-B[2]*y)/det,(-B[1]*x+B[0]*y)/det];};   // plane (y up) -> grid
  const toP=(u,v)=>[(B[0]*u+B[2]*v)/N,-(B[1]*u+B[3]*v)/N];
  const inside=(q,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [x1,y1]=p[i],[x2,y2]=p[j];if((y1>q[1])!==(y2>q[1])&&q[0]<(x2-x1)*(q[1]-y1)/(y2-y1)+x1)c=!c;}return c;};
  let miss=0,dup=0;
  if(o.fam){setSlider("balance",o.share||50);$('family').value=o.fam;buildPair(o.fam);}
  if(o.poly){
    for(let k=0;k<G.K;k++){const c=G.centres[k],hits=[];let best=null,bd=1e9;
      for(const op of G.ops)for(let m=-3;m<=3;m++)for(let n=-3;n<=3;n++){const t=[op[0],op[1],op[2],op[3],op[4]+m*G.W,op[5]+n*G.H],q=toP(...P6(inv(t),c));
        if(inside(q,o.poly))hits.push(t);else{let d=1e9;for(const p of o.poly)d=Math.min(d,Math.hypot(p[0]-q[0],p[1]-q[1]));if(d<bd){bd=d;best=t;}}}
      if(!hits.length){miss++;hits.push(best);}if(hits.length>1)dup++;S.h[k]=hits[0];if(o.species)S.s[k]=o.species(toP(...P6(inv(hits[0]),c)));}
    tidy();
  }
  cache=null;S.art=NOART;
  const recs=[];const add=g=>{S.art=S.art.concat(recordsFor(Object.freeze(g)));};
  const sm=(p,n=8)=>{const out=[];for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)];for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;out.push([0,1].map(k=>0.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)));}}out.push(p[p.length-1]);return out;};
  const T={N,B,toG,toP,sm,inside,
    line(p,w,c,x={}){const q=(x.raw?p:sm(p)).flatMap(a=>toG(...a)).map(r2);const n=q.length/2,W=w*N;let ws;
      if(x.taper){ws=[];for(let i=0;i<n;i++){const t=i/(n-1);ws.push(r2(W*(x.taper==='both'?0.25+0.75*Math.sin(Math.PI*t):1-0.8*t)));}}
      const {raw,taper,...r}=x;add({k:'line',c,w:r2(W),p:q,...(ws?{ws}:{}),...r});},
    fill(p,c,x={}){add({k:'fill',c,loops:[p.flatMap(a=>toG(...a)).map(r2)],...x});},
    oval(x,y,rx,ry,c,a=0){const p=[];for(let i=0;i<36;i++){const t=i/36*2*Math.PI,u=rx*Math.cos(t),v=ry*Math.sin(t);p.push([x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)]);}T.fill(p,c);},
    grad(p,c1,c2,a,b,round){add({k:'fill',c:c1,c2,gr:[...toG(...a),...toG(...b)].map(r2),...(round?{gk:'r'}:{}),loops:[p.flatMap(q=>toG(...q)).map(r2)]});}};
  setSlider('rot',-a0*180/Math.PI+(o.rot||0));if(o.art)o.art(T);
  S.art=Object.freeze(S.art);setTool('push');guides=false;hover=null;setSlider('zoom',o.zoom||22);panX=panY=0;cache=null;refresh();draw();artSettle();draw();
  const gaps=shapes().length;return {v2:toP(0,N),o:toP(0,0),miss,dup,loops:shapes().map(s=>s.loops?s.loops.length:'?'),recs:S.art.length};
};
window.P6=(t,c)=>[t[0]*c[0]+t[2]*c[1]+t[4],t[1]*c[0]+t[3]*c[1]+t[5]];
// cubic bezier from a to b
window.bz=(a,c1,c2,b,n=16)=>{const o=[];for(let i=0;i<n;i++){const t=i/n,u=1-t;o.push([0,1].map(k=>u*u*u*a[k]+3*u*u*t*c1[k]+3*u*t*t*c2[k]+t*t*t*b[k]));}return o;};
window.rotA=(p,c,deg)=>{const a=deg*Math.PI/180,x=p[0]-c[0],y=p[1]-c[1];return [c[0]+x*Math.cos(a)-y*Math.sin(a),c[1]+x*Math.sin(a)+y*Math.cos(a)];};

// a never-repeating design: built as a saved design and opened. Doodles are in the tile's own units (y down, as the app keeps them)
window.mkA=function(o){
  if(!aperOn())aper.enter();
  const strokes=[],r=v=>Math.round(v*1000)/1000;
  const A={line(p,w,c,x={},on){strokes.push({c,w,p:p.map(q=>q.map(r)),on:on||o.k,...x});},
    oval(x,y,rx,ry,c,on){ // a short fat stroke, or rings of it: doodles are lines only
      const n=Math.max(rx,ry),m=Math.min(rx,ry),d=n-m,h=rx>ry;strokes.push({c,w:r(2*m),on:on||o.k,p:(d<.005?[[x-.002,y],[x+.002,y]]:h?[[x-d,y],[x+d,y]]:[[x,y-d],[x,y+d]]).map(q=>q.map(r))});},
    blob(p,c,on){const cx=p.reduce((s,q)=>s+q[0],0)/p.length,cy=p.reduce((s,q)=>s+q[1],0)/p.length,out=[];for(let f=1;f>.1;f-=.22)for(const q of [...p,p[0]])out.push([cx+(q[0]-cx)*f*.86,cy+(q[1]-cy)*f*.86]);A.line(out,.1,c,{},on);}};
  o.art(A);
  const w=aper.save(),d=w.design;d.tiling=o.k;d.strokes=strokes;d.theme=o.theme;d.by=o.by||'turn';if(o.night)d.night=1;else delete d.night;
  if(o.flat)d.kd={one:{smooth:true,pts:[]},two:{smooth:true,pts:[]}};
  const ok=openFile(JSON.stringify(w),'x');setSlider('azoom',o.zoom*1.6);$('azoom').dispatchEvent(new Event('input'));
  return {ok,strokes:aper.data.strokes.length,said:$('status').textContent};
};

window.DES={
Fish(){
  const th=50,k=1/(2*Math.cos(th*Math.PI/180)),L=1/Math.sqrt(k),H=Math.sqrt(k)*Math.sin(th*Math.PI/180),t=0.2*L;
  const B=[L/2,t*0.75],A=[L/2,-t*0.75],tt=t*0.75,C=[0,H-tt],D=[-L/2,tt];
  const nose=bz(A,[L/2+.1,-tt*.55],[L/2+.1,tt*.55],B);                       // the snout, and the notch of the tail
  const e2=bz(B,[L*.44,H*.5],[L*.2,H-tt+.02],C);                               // forehead: rounded
  const e3=bz(C,[-L*.12,H*.72],[-L*.4,-H*.22],D,28);                          // back, narrowing to the tail
  const mv=(p,x,y)=>p.map(q=>[q[0]+x,q[1]+y]);
  const tail=mv(nose,-L,0).reverse().concat([]),lowL=mv([...e2,C],-L/2,-H).reverse(),lowR=mv([...e3,D],L/2,-H);
  const poly=[...nose,...e2,...e3,D,...mv([A,...nose.slice(1)],-L,0).reverse(),...lowL,...lowR];
  return mk({sym:'p1',N:64,angle:th,stretch:k,poly,cols:['#0f6e84','#f2784b','#f7c873','#2bb3a3'],zoom:20,art(T){
    for(const [x,n] of [[-.02,3],[-.13,2],[-.24,1],[.09,4]])for(let i=0;i<n;i++){const y=(i-(n-1)/2)*.115;T.line([[x-.03,y+.05],[x+.035,y],[x-.03,y-.05]],.011,'#ffffff80',{taper:'both'});}
    T.line([[.24,.2],[.175,.07],[.175,-.07],[.24,-.2]],.02,'#00000059',{taper:'both'});
    T.fill(T.sm([[.12,-.05],[.0,-.13],[-.06,-.11],[-.03,-.05],[.12,-.05]]),'#0000002e');
    for(const y of [-.03,0,.03])T.line([[-.36,y*.8],[-.44,y*1.5]],.012,'#00000047',{taper:1});
    T.oval(.4,.075,.058,.058,'#ffffff');T.oval(.412,.075,.032,.032,'#16232b');T.oval(.424,.09,.011,.011,'#ffffff');
    T.line([[.555,-.04],[.51,-.075],[.46,-.07]],.014,'#00000080',{taper:'both'});
  }});},
Cats(){
  const h=.866,ex=.25,top=x=>{x=Math.abs(x);const base=.36-.28*Math.pow(x/.5,3.2);const e=Math.max(0,1-Math.abs(x-ex)/(x<ex?.13:.17));return base+.24*Math.pow(e,.85);};
  const up=[],lo=[];for(let i=0;i<=100;i++){const x=-.5+i/100;up.push([x,top(x)]);lo.push([.5-i/100,top(Math.abs(.5-i/100)-.5)-h]);}
  return mk({sym:'p1',N:64,angle:60,poly:[...up,...lo],cols:['#e8913a','#4a4e69','#f4e3c8','#8c5a3c'],zoom:20,art(T){
    for(const s of [-1,1]){T.fill([[s*.17,.39],[s*.245,.53],[s*.34,.33]],'#f29ca899');
      T.oval(s*.2,.1,.085,.095,'#fffdf2');T.oval(s*.185,.1,.03,.08,'#1d1b1b');T.oval(s*.185+.015,.14,.013,.016,'#ffffff');
      for(const [a,b] of [[.02,.05],[-.035,-.035],[-.09,-.12]])T.line([[s*.17,-.12+a*.4],[s*.3,-.11+a*.8],[s*.43,-.1+b]],.012,'#000000a0',{taper:1});
      T.line([[0,-.12],[s*.035,-.17],[s*.1,-.155]],.014,'#1d1b1b');}
    T.fill(T.sm([[-.045,-.055],[0,-.048],[.045,-.055],[0,-.115],[-.045,-.055]]),'#e8707f');
    for(const x of [-.07,0,.07])T.line([[x,.34],[x*.8,.24]],.026,'#00000047',{taper:1});
  }});},
Leaves(){
  const v=[1,0],P0=[.5,.28868],Q=[.5,-.28868],O=[0,0],K=4/4;
  const c1=bz(P0,[.36,.12],[.2,.2],O,20);                                   // P -> left tip
  const c2=c1.map(p=>rotA(p,P0,120));                                       // P -> right tip
  const d1=c1.map(p=>[1-p[0],-p[1]]),d2=c2.map(p=>[1-p[0],-p[1]]);
  const poly=[O,...c1.slice().reverse(),...c2.slice(1),v,...d1.slice().reverse(),...d2.slice(1)];
  return mk({sym:'p3',N:72,poly,cols:['#2f7d4f','#e2a23b','#b5482a','#8fbf6b'],zoom:24,art(T){
    const mid=T.sm([[.04,-.005],[.22,.02],[.5,0],[.78,-.02],[.96,.005]],14);
    T.line(mid,.02,'#ffffffa0',{raw:1,taper:1});
    for(let i=0;i<6;i++){const u=.17+i*.115,j=Math.round(u*(mid.length-1)),[x,y]=mid[j],l=.12*Math.sin(Math.PI*(u+.05))+.03;
      T.line([[x,y],[x+l*.55,y+l*.62],[x+l*.95,y+l]],.011,'#ffffff8c',{taper:1});T.line([[x,y],[x+l*.55,y-l*.62],[x+l*.95,y-l]],.011,'#ffffff8c',{taper:1});}
  }});},
Waves(){
  const th=45,k=1/(2*Math.cos(th*Math.PI/180)),L=1/Math.sqrt(k),r=L/2,up=[],lo=[];
  for(let i=0;i<=60;i++){const a=Math.PI*(1-i/60);up.push([r*Math.cos(a),r*Math.sin(a)]);}
  const hh=Math.sqrt(k)*Math.sin(th*Math.PI/180);for(let i=0;i<=30;i++){const a=Math.PI/2*(i/30);}
  for(let i=0;i<=30;i++){const a=Math.PI/2+Math.PI/2*i/30;lo.push([r+r*Math.cos(a),r*Math.sin(a)-hh]);}
  for(let i=0;i<=30;i++){const a=Math.PI/2*i/30;lo.push([-r+r*Math.cos(a),r*Math.sin(a)-hh]);}
  const poly=[...up,...lo];
  return mk({sym:'p1',N:64,angle:th,stretch:k,poly,cols:['#12355b','#1f7a8c','#2d5d9f','#4ba3b7'],zoom:20,art(T){
    [.86,.68,.5,.32].forEach((f,i)=>{let run=[];const go=()=>{if(run.length>20)T.line(run,.035,i%2?'#f7e3b5':'#ffffff',{raw:1});run=[];};
      for(let j=0;j<=96;j++){const a=-Math.PI/2+j/96*2*Math.PI,q=[r*f*Math.cos(a),r*f*Math.sin(a)];
        if(T.inside([q[0]*1.0,q[1]],poly)&&[[.02,.02],[-.02,.02],[0,-.02]].every(d=>T.inside([q[0]+d[0],q[1]+d[1]],poly)))run.push(q);else go();}go();});
    T.oval(0,-.02,.075,.075,'#f2784b');
  }});},
Pinwheels(){
  const O=[0,0],C=[1,1],X=[1,0],Y=[0,1];
  const e=bz(O,[-.22,.42],[.42,.5],X,24),l=[...e,X].map(p=>rotA(p,O,90)).reverse();           // O to X, and its quarter turn Y to O
  const u=e.map(p=>[1-p[0],1-p[1]]),r=[...u,Y].map(p=>rotA(p,C,90)).reverse();                // the same about the other turning point
  const poly=[...e,...r,...u,...l];
  return mk({sym:'p4',N:64,poly,cols:['#ef476f','#ffd166','#118ab2','#06d6a0'],zoom:20,art(T){
    // lines that follow the blade, from one turning point to the other
    const mixp=(a,b,f)=>a.map((p,i)=>[p[0]*(1-f)+b[i][0]*f,p[1]*(1-f)+b[i][1]*f]),side1=[...e,...r],side2=[...[...l].reverse(),...[...u].reverse()];
    const n=Math.min(side1.length,side2.length),a=side1.slice(0,n),b=side2.slice(0,n);
    for(const [f,c,w] of [[.2,'#ffffff66',.016],[.35,'#ffffff99',.022],[.5,'#ffffffd0',.03],[.65,'#ffffff99',.022],[.8,'#ffffff66',.016]])
      T.line(mixp(a,b,f).filter((p,i)=>i>5&&i<n-5&&i%3===0),w,c,{taper:'both'});
    T.oval(0,0,.075,.075,'#ffffff');T.oval(0,0,.04,.04,'#26303f');T.oval(1,1,.075,.075,'#26303f');T.oval(1,1,.04,.04,'#ffffff');
  }});},
Suns(){
  return mk({count:2,sym:'p1',N:64,fam:'octagon',share:84,cols:['#27406f','#f2a541','#f26419','#33658a'],zoom:26,sm:3,art(T){
    const c=[.5,.5],at=(r,a)=>[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)];
    for(let i=0;i<16;i++){const a=i/16*2*Math.PI,l=i%2?.36:.42;T.line([at(.2,a),at((.2+l)/2,a+(i%2?0:.09)),at(l,a)],i%2?.03:.045,i%2?'#f2784b':'#ffc857',{taper:1});}
    T.oval(.5,.5,.215,.215,'#f2784b');T.oval(.5,.5,.19,.19,'#ffc857');
    for(const s of [-1,1]){T.line([[.5+s*.115,.53],[.5+s*.078,.51],[.5+s*.04,.53]],.015,'#6b2d1a');T.oval(.5+s*.11,.46,.027,.019,'#f2784bb0');}
    T.line([[.445,.45],[.5,.415],[.555,.45]],.017,'#6b2d1a');
    const st=(x,y,r,q,col)=>{const p=[];for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?r*q:r;p.push([x+d*Math.sin(a),y+d*Math.cos(a)]);}T.fill(p,col);};
    st(0,0,.2,.3,'#fff4d6');st(0,0,.1,.4,'#f2784b');
  }});},
Neon(){
  return mk({sym:'p6m',N:72,cols:['#3b1d6e','#123a6b','#5a1f5c','#1b4d5c'],night:1,zoom:38,art(T){
    const n={fx:'n',fs:.5,fc:.7},C=[.41667,.24056];
    T.line([[.03,.004],[.13,.012],[.25,.06],[.36,.05],[.4167,.05]],.018,'#39f5c8',{...n,mg:'vine',sd:7});
    T.line([[0,0],[.09,.045],[.17,.06],[.24,.125],[.33,.14],[.39,.2],C],.011,'#ff5db1',n);
    T.line([[.235,0],[.24,.03],[.3,.1],[.3,.14],[.27,.156]],.011,'#ffd166',n);
    const ring=[];for(let i=0;i<=24;i++){const a=i/24*2*Math.PI;ring.push([C[0]+.075*Math.cos(a),C[1]+.075*Math.sin(a)]);}T.line(ring,.01,'#62b6ff',{...n,raw:1});
    T.oval(.4167,0,.014,.014,'#ffffff');
  }});},
Ghosts(){return mkA({k:'spectre',theme:'Pastel',zoom:31,by:'turn',art(A){
    // two eyes, cheeks and a small mouth in the widest part; most of the tiles then stand the right way up
    for(const s of [-1,1]){A.oval(1.12+s*.33,1.05,.17,.24,'#2b2540');A.oval(1.12+s*.33+.05,1.15,.055,.07,'#ffffff');A.oval(1.12+s*.66,.66,.14,.08,'#ff8fabb0');}
    A.oval(1.12,.56,.1,.14,'#2b2540');
  }});},
Rings(){return mkA({k:'kite',theme:'Neon',zoom:21,by:'family',night:1,flat:1,art(A){
    const f=(Math.sqrt(5)+1)/2,arc=(x,y,r,a,b)=>{const p=[];for(let i=0;i<=24;i++){const t=(a+(b-a)*i/24)*Math.PI/180;p.push([x+r*Math.cos(t),y+r*Math.sin(t)]);}return p;};
    const n={fx:'n',fs:.5,fc:.7};
    A.line(arc(0,0,1,-36,36),.09,'#ff5db1',n,'kite0');A.line(arc(f,0,1/f,108,252),.09,'#39f5c8',n,'kite0');
    A.line(arc(1,0,1/f,144,216),.09,'#ff5db1',n,'kite1');A.line(arc(0,0,1-1/f,-108,108),.09,'#39f5c8',n,'kite1');
  }});}
};
