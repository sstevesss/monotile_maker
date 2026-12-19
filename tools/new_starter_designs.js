// The I13 starters for the recent kinds of repeat, drawn by tools/make_starters.py --new (after starter_designs.js, whose mk they use).
// Grid first (CLAUDE.md): each motif's angles pick the grid, then the repeat. Every design keeps its kind's own start tile, so it can be
// sculpted afterwards (the last one is a kaleidoscope: paint only). Strokes are recipes, so they repeat in every copy.
const rot2=(p,c,a)=>{const x=p[0]-c[0],y=p[1]-c[1];return [c[0]+x*Math.cos(a)-y*Math.sin(a),c[1]+x*Math.sin(a)+y*Math.cos(a)];};
const ringPts=(x,y,r,n=40)=>{const p=[];for(let i=0;i<n;i++){const a=i/n*2*Math.PI;p.push([x+r*Math.cos(a),y+r*Math.sin(a)]);}return p;};
const gear=(x,y,R,teeth,depth)=>{const p=[];for(let i=0;i<teeth;i++){const a=i/teeth*2*Math.PI,w=Math.PI/teeth;
  for(const [da,r] of [[-.5,R-depth],[-.3,R],[.3,R],[.5,R-depth]])p.push([x+r*Math.cos(a+da*w*2*.95),y+r*Math.sin(a+da*w*2*.95)]);}return p;};
const heartP=(x,y,k,ang)=>{const p=[];for(let i=0;i<60;i++){const t=i/60*2*Math.PI;p.push(rot2([x+k*.0205*16*Math.pow(Math.sin(t),3),y+k*.0259*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))],[x,y],ang));}return p;};
Object.assign(window.DES,{
Whirlybirds(){
  // Grid: seeds spin, so third turns, and the fine triangle grid (60 and 30 degree angles). The start tile is a rhombus whose 120 degree corners
  // are the turning points; one seed in the tile appears three times round every turning point.
  return mk({sym:'fp3',N:54,sm:3,cols:['#cfe8c8','#bde0bf','#dcefc4','#aedbba'],zoom:22,art(T){
    const c=[.75,-.433],a=Math.PI*.2,Q=1.45,at=(u,v)=>rot2([c[0]+Q*u,c[1]+Q*v],c,a),L=.3;
    const top=[],bot=[];for(let i=0;i<=14;i++){const t=i/14,x=-.1+L*t;top.push(at(x,.012+.085*Math.sin(Math.PI*Math.pow(t,.75))));bot.push(at(x,.012-.05*Math.sin(Math.PI*Math.pow(t,.9))));}
    T.fill([...top,...bot.reverse()],'#e0903c');
    T.fill([...top.slice(0,9),...top.slice(0,9).reverse().map(p=>rot2(p,at(0,.012),0))],'#e0903c');
    for(const [d,w] of [[.05,.02],[.11,.032],[.17,.034],[.22,.024]])T.line([at(-.1+d,.012),at(-.1+d+.05,.012+w)],.008,'#a85a1f',{raw:1});
    T.line([at(-.06,.012),at(.17,.012)],.013,'#a85a1f',{raw:1});
    T.oval(...at(-.1,.012),.05*Q,.042*Q,'#6b4423',a);T.oval(...at(-.115,.025),.014*Q,.01*Q,'#b98a5e',a);
  }});},
Cogwheels(){
  // Grid: a gear has 60 degree teeth rhythms and turns in sixes, so the fine triangle grid with sixth turns. The start tile is a thin wedge
  // at a sixth-turn point; a big gear sits on that point and a small one on each third-turn point.
  return mk({sym:'fp6',N:54,sm:3,cols:['#fdf0d3','#f8e2b8','#fff5e0','#f3d9a4'],zoom:16,art(T){
    const k=8/9,big=[.75*k,-1.299*k],mid=[.75*k,-.433*k];   // (the plane is 8/9 as big at this Detail)
    T.fill(gear(big[0],big[1],.4*k,12,.06*k),'#7d97a8');T.fill(ringPts(big[0],big[1],.3*k),'#9fb6c4');T.fill(ringPts(big[0],big[1],.07*k),'#5c7488');
    for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;T.line([[big[0]+.1*k*Math.cos(a),big[1]+.1*k*Math.sin(a)],[big[0]+.27*k*Math.cos(a),big[1]+.27*k*Math.sin(a)]],.04*k,'#7d97a8',{raw:1});}
    T.fill(gear(mid[0],mid[1],.3*k,9,.055*k),'#c8923a');T.fill(ringPts(mid[0],mid[1],.21*k),'#e2b25a');T.fill(ringPts(mid[0],mid[1],.05*k),'#8a5a1c');
    for(let i=0;i<3;i++){const a=i*2*Math.PI/3+Math.PI/2;T.line([[mid[0]+.06*k*Math.cos(a),mid[1]+.06*k*Math.sin(a)],[mid[0]+.19*k*Math.cos(a),mid[1]+.19*k*Math.sin(a)]],.035*k,'#c8923a',{raw:1});}
  }});},
Clover(){
  // Grid: four leaves, quarter turns, fine square grid. The tile's corners are the turning points: a four-leaf clover on one, a flower on the other.
  return mk({sym:'qp4',N:64,sm:3,cols:['#e8f3c8','#dcedb5','#f1f7d6','#d0e6a8'],zoom:26,art(T){
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;const hx=.16*Math.cos(a),hy=.16*Math.sin(a);
      T.fill(heartP(hx,hy,1.05,a-Math.PI/2),'#2f9a4a');T.line([[hx*.3,hy*.3],[hx*1.4,hy*1.4]],.008,'#1f7a35',{raw:1});}
    T.oval(0,0,.02,.02,'#1f7a35');
    const f=[.703,-.703];
    for(let i=0;i<4;i++){const a=i*Math.PI/2;T.oval(f[0]+.1*Math.cos(a),f[1]+.1*Math.sin(a),.085,.06,'#ec5a52',a);T.oval(f[0]+.1*Math.cos(a),f[1]+.1*Math.sin(a),.02,.02,'#2b2b2b');}
    T.oval(f[0],f[1],.045,.045,'#ffd23f');
  }});},
Argyle(){
  // Grid: diamonds at 45 degrees on the fine square grid; the quarter turns round their corners give four colours round each corner.
  return mk({sym:'qp4d',N:64,sm:3,cols:['#1f6f78','#e0a526','#8c2f4a','#d9d2bd'],zoom:22,art(T){
    const c=[.5,-.5];
    T.fill([[.5,-.5+.34],[.5+.34,-.5],[.5,-.5-.34],[.5-.34,-.5]],'#ffffff20');
    T.line([[.5,-.5+.34],[.5+.34,-.5],[.5,-.5-.34],[.5-.34,-.5],[.5,-.5+.34]],.012,'#f4ead0',{raw:1});
    T.line([[.5,0],[.5,-1]],.01,'#f4ead0cc',{raw:1});T.line([[0,-.5],[1,-.5]],.01,'#f4ead0cc',{raw:1});
    for(const [x,y] of [[.5,0],[.5,-1],[0,-.5],[1,-.5]])T.oval(x,y,.022,.022,'#f4ead0');
    T.oval(c[0],c[1],.03,.03,'#f4ead0');
  }});},
Beehive(){
  // Grid: honeycomb cells have 60 degree angles, so the triangle grid, and bees fly upright, so only slides: Hexagon slides.
  return mk({sym:'tp1',N:72,sm:2,cols:['#fbd46d','#f9c846','#fde297','#f6bd2c'],zoom:24,art(T){
    const c=[.75,-.433],r=.3333;
    T.line([...ringPts(c[0],c[1],r*.88,6).map(p=>rot2(p,c,0)),rot2([c[0]+r*.88,c[1]],c,0)],.012,'#d99a00',{raw:1});
    const K=1.55,P=(dx,dy)=>[c[0]+K*dx,c[1]+K*dy];
    // wings, body with stripes, head, sting, feelers
    T.oval(...P(-.045,.1),.065*K,.035*K,'#ffffffcc',1.9);T.oval(...P(.045,.1),.065*K,.035*K,'#ffffffcc',1.2);
    T.oval(...P(0,-.01),.105*K,.07*K,'#2b2118');T.oval(...P(0,-.01),.1*K,.065*K,'#f5b700');
    for(const dx of [-.04,.015,.065])T.oval(...P(dx,-.01),.014*K,.06*K,'#2b2118');
    T.oval(...P(-.115,-.005),.038*K,.036*K,'#2b2118');T.oval(...P(-.125,.005),.007*K,.007*K,'#ffffff');
    T.fill([P(.105,-.01),P(.14,-.012),P(.105,-.03)],'#2b2118');
    T.line([P(-.13,.025),P(-.16,.07)],.007*K,'#2b2118',{raw:1});T.line([P(-.115,.03),P(-.12,.08)],.007*K,'#2b2118',{raw:1});
    // a drop of honey
    T.oval(c[0]+.15,c[1]-.19,.018,.024,'#c97a00');
  }});},
"Water lilies"(){
  // Grid: a kaleidoscope with eight-way mirrors needs 45 degree angles: the square grid. The tile cannot be shaped, only painted.
  return mk({sym:'p4m',N:64,sm:8,cols:['#6cc3d3','#58b4c8','#7ccfdc','#4aa5bc'],zoom:26,art(T){
    const c=[.5,-.5],pet=(a,r0,r1,w,col)=>{const o=[];for(let i=0;i<=12;i++){const t=i/12,r=r0+(r1-r0)*t,hw=w*Math.sin(Math.PI*Math.pow(t,.8));o.push([c[0]+r*Math.cos(a)-hw*Math.sin(a),c[1]+r*Math.sin(a)+hw*Math.cos(a)]);}
      for(let i=12;i>=0;i--){const t=i/12,r=r0+(r1-r0)*t,hw=w*Math.sin(Math.PI*Math.pow(t,.8));o.push([c[0]+r*Math.cos(a)+hw*Math.sin(a),c[1]+r*Math.sin(a)-hw*Math.cos(a)]);}T.fill(o,col);};
    T.fill(ringPts(c[0],c[1],.46,60),'#3f9c68');T.fill(ringPts(c[0],c[1],.43,60),'#4fb07a');
    for(let i=0;i<8;i++)pet(i*Math.PI/4+Math.PI/8,.05,.4,.075,'#ffffff');
    for(let i=0;i<8;i++)pet(i*Math.PI/4,.05,.33,.07,'#ff9fc0');
    for(let i=0;i<8;i++)pet(i*Math.PI/4+Math.PI/8,.04,.2,.05,'#ff6f9f');
    T.fill(ringPts(c[0],c[1],.07,24),'#ffd23f');
    for(const [x,y] of [[0,0],[1,0],[0,-1],[1,-1]])T.oval(x,y,.05,.05,'#fff3b0');
  }});}
});
