// The holiday wrapping paper designs, drawn by tools/make_starters.py --holiday (after starter_designs.js, whose mk/mkA/bz/rotA they use).
// Same rules as the starters: an exact outline in plane units (one repeat across is 1, y up) so the tile's sides fit its
// neighbours, then strokes as recipes so they repeat in every copy and can be repainted.
window.mkInside=(q,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [x1,y1]=p[i],[x2,y2]=p[j];if((y1>q[1])!==(y2>q[1])&&q[0]<(x2-x1)*(q[1]-y1)/(y2-y1)+x1)c=!c;}return c;};
const star5=(x,y,r,q,rot=0)=>{const p=[];for(let i=0;i<10;i++){const a=rot+Math.PI/2+i*Math.PI/5,d=i%2?r*q:r;p.push([x+d*Math.cos(a),y+d*Math.sin(a)]);}return p;};
const circ=(x,y,r,n=28)=>{const p=[];for(let i=0;i<=n;i++){const a=i/n*2*Math.PI;p.push([x+r*Math.cos(a),y+r*Math.sin(a)]);}return p;};
Object.assign(window.DES,{
"Fir trees"(){
  // Grid first: a fir tree is a 60 degree triangle, so the triangle grid, and an upright tree can only slide (any turn or flip would hang it
  // upside down), so the repeat is "Hexagon slides" (tp1). Its tile holds six triangles of the grid: here a tree (a triangle two grid steps
  // long, tile A) and the two small inverted triangles under its base (the sky, tile B). Every side lies on a grid line, so it is exactly straight.
  const s=1/3,X=(i,m)=>[(i-.5*m)*s,.8660254*m*s];
  const poly=[X(0,0),X(0,-1),X(1,0),X(1,-1),X(2,0),X(2,2)];   // sawtooth base (two small points down) and the apex
  // (X(i,m): i steps along the base, m steps up the slant)
  const tree=[X(0,0),X(2,0),X(2,2)];
  const inTree=q=>window.mkInside(q,tree);
  return mk({sym:'tp1',N:72,count:2,sm:2,poly,species:q=>inTree(q)?0:1,cols:['#2f8f5b','#1d4e9a','#2f8f5b','#1d4e9a'],zoom:30,art(T){
    const cx=s,top=1.7320508*s,e=.004,w=y=>(top-y)/1.7320508;   // half width of the tree at height y
    // the tree: bands of two greens (exactly between its two straight sides), a gold star below the tip, zigzag garlands, baubles
    const bands=[0,.17,.30,.42,.52,top];
    for(let i=0;i<bands.length-1;i++){const y0=bands[i]-(i?0:e),y1=bands[i+1];
      T.fill([[cx-w(y0)-e,y0],[cx+w(y0)+e,y0],[cx+w(y1)+e,y1],[cx-w(y1)-e,y1]],i%2?'#37a06a':'#2a8554');}
    T.fill(star5(cx,top*.80,.05,.45),'#ffd24a');
    T.line([[cx-.17,.20],[cx-.085,.25],[cx,.20],[cx+.085,.25],[cx+.17,.20]],.014,'#fff6e0',{raw:1});
    T.line([[cx-.26,.09],[cx-.13,.14],[cx,.09],[cx+.13,.14],[cx+.26,.09]],.014,'#fff6e0',{raw:1});
    for(const [x,y,c] of [[0,.31,'#ff6a6a'],[-.1,.14,'#ffd24a'],[.1,.14,'#ff6a6a'],[-.2,.05,'#ffd24a'],[.2,.05,'#ffd24a'],[0,.04,'#fff6e0'],[-.07,.36,'#ffd24a'],[.07,.36,'#fff6e0']])T.oval(cx+x,y,.016,.016,c);
    // the sky: two small triangles under the base, deep blue with a snowflake dot
    T.fill([X(0,0),X(0,-1),X(1,0)],'#1d4e9a');T.fill([X(1,0),X(1,-1),X(2,0)],'#1d4e9a');
    for(const [x,y] of [[.5*s,-.35*s],[1.5*s,-.35*s]])T.oval(x,y,.012,.012,'#ffffff');
  }});},
Snowflakes(){
  // twelve-way mirrors on the fine triangle grid: a whole snowflake round every sixth-turn point (the mirrors build its six arms from one),
  // a small star where three meet. Deep blue so the white flakes read clearly
  return mk({sym:'fp6m',N:54,cols:['#2a6fc9','#3a86dc','#2f78d0','#4a95e6'],zoom:34,art(T){
    const W='#ffffff',on=(d,a,x=0,y=0)=>[x+d*Math.cos(a*Math.PI/180),y+d*Math.sin(a*Math.PI/180)];
    T.line([[0,0],[.44,0]],.034,W,{raw:1});
    // feathers lean outward at 60 degrees, shorter towards the tip
    for(const [d,l] of [[.1,.11],[.2,.11],[.3,.08]])T.line([[d,0],on(l,60,d,0)],.022,W,{raw:1});
    T.oval(.455,0,.03,.03,W);
    // the hub: a ring and a six-point star
    T.line(Array.from({length:7},(_,i)=>on(.06,i*5)),.022,W,{raw:1});
    T.oval(0,0,.026,.026,W);
    // where three flakes meet: a small round flower
    T.oval(.5,.2887,.034,.034,W);
    for(let i=0;i<3;i++)T.line([[.5,.2887],on(.085,210+i*120,.5,.2887)],.018,W,{raw:1});
    T.oval(.5,0,.026,.026,W);
  }});},
"Star of David"(){
  // a hexagon and a triangle on the triangle grid (third turns): a six-point star in every hexagon, a gold spark in every triangle
  return mk({count:2,sym:'p3',N:72,fam:'hexTri',share:80,cols:['#2f6fb5','#a8d4ff','#4a8bd0','#8fc6ff'],zoom:30,art(T){
    const c=[1/3,0],at=(r,a,o=c)=>[o[0]+r*Math.cos(a*Math.PI/180),o[1]+r*Math.sin(a*Math.PI/180)];
    for(const r of [.23]){
      T.line([...[0,120,240,0].map(a=>at(r,a+90))],.026,'#ffffff',{raw:1});
      T.line([...[60,180,300,60].map(a=>at(r,a+90))],.026,'#ffffff',{raw:1});}
    T.oval(c[0],c[1],.025,.025,'#ffd86b');
    T.oval(2/3,0,.03,.03,'#ffd86b');
  }});},
Rangoli(){
  // eight-way mirrors on the fine square grid: a rangoli flower round every corner, lamp-lit dots where the corners meet.
  // (Here one plane unit is half the distance between two flowers: the tile is the triangle (0,0), (1,0), (1,1).)
  return mk({sym:'qp4m',N:64,cols:['#ffb347','#ffa23a','#ffc266','#ffad52'],zoom:20,art(T){
    const P=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)];
    const petal=(a,r0,r1,w,c,o=[0,0])=>{const side=sg=>{const o2=[];for(let i=0;i<=10;i++){const t=sg>0?i/10:1-i/10,r=r0+(r1-r0)*t,hw=w*Math.sin(Math.PI*Math.pow(t,.7));const [x,y]=P(r,a),[nx,ny]=P(1,a+90);o2.push([o[0]+x+sg*nx*hw,o[1]+y+sg*ny*hw]);}return o2;};T.fill([...side(1),...side(-1)],c);};
    const dot=(p,r,c)=>T.oval(p[0],p[1],r,r,c);
    dot([0,0],.78,'#c2185b');dot([0,0],.7,'#ffe9c2');
    petal(0,.1,.76,.17,'#ffffff');petal(0,.14,.64,.1,'#c2185b');
    petal(45,.1,.72,.17,'#ffd54f');petal(45,.14,.6,.1,'#7b1fa2');
    dot([0,0],.15,'#7b1fa2');dot([0,0],.08,'#ffd54f');
    dot(P(.52,22.5),.05,'#c2185b');dot(P(.86,22.5),.07,'#ffffff');
    // a small four-petal flower at the four-way corner, a lamp dot on the two-way point
    dot([1,1],.12,'#7b1fa2');dot([1,1],.065,'#ffd54f');
    for(const a of [90,270,0,180,45,225,135,315])petal(a,.1,.3,.05,'#00897b',[1,1]);
    dot([1,0],.07,'#00897b');
  }});},
"Lucky coins"(){
  // quarter turns on the fine square grid: the tile is a diamond (half a unit across each way, middle (.5,-.5)); a gold coin
  // in every diamond, a four-petal bloom in the gaps where four diamonds meet
  return mk({sym:'qp4d',N:64,cols:['#d92d3f','#e5485a','#c81f33','#ee6272'],zoom:20,art(T){
    const c=[.5,-.5],R=.32,tr=(p,a,o=c)=>p.map(q=>[o[0]+q[0]*Math.cos(a)-q[1]*Math.sin(a),o[1]+q[0]*Math.sin(a)+q[1]*Math.cos(a)]);
    T.oval(c[0],c[1],R+.012,R+.012,'#b8860b');T.oval(c[0],c[1],R,R,'#ffcc4d');
    T.line(circ(c[0],c[1],R-.035,36),.01,'#d9961a',{raw:1});
    const h=.085;T.fill(tr([[-h,-h],[h,-h],[h,h],[-h,h]],Math.PI/4),'#d9961a');T.fill(tr([[-h+.014,-h+.014],[h-.014,-h+.014],[h-.014,h-.014],[-h+.014,h-.014]],Math.PI/4),'#a81428');
    // four marks round the hole, like the writing on a coin
    for(let i=0;i<4;i++)T.line(tr([[.15,-.05],[.2,-.015],[.225,0],[.2,.015],[.15,.05]],i*Math.PI/2),.016,'#d9961a',{raw:1});
    for(const [x,y] of [[.5,0],[.5,-1],[0,-.5],[1,-.5]])for(let i=0;i<4;i++){
      const p=tr([[0,0],[.045,.03],[.115,.115],[.03,.045]],i*Math.PI/2+Math.PI/4,[x,y]);T.fill(p,'#ffcc4d');T.fill(p.map(q=>[x+(q[0]-x)*.55,y+(q[1]-y)*.55]),'#ee6272');}
  }});},
Pumpkins(){
  // two strips with wavy edges (halves of the pattern's width apart): pumpkins in the orange strip, bats in the purple one
  const pump=(T,x,y,s)=>{
    T.oval(x,y,.2*s,.17*s,'#c24a00');T.oval(x-.1*s,y,.13*s,.165*s,'#d95d0a');T.oval(x+.1*s,y,.13*s,.165*s,'#d95d0a');T.oval(x,y,.115*s,.18*s,'#f07f13');
    T.line([[x,y+.17*s],[x+.01*s,y+.23*s],[x+.05*s,y+.27*s]],.03*s,'#3d6b24',{raw:1});
    T.fill([[x-.09*s,y+.04*s],[x-.03*s,y+.065*s],[x-.06*s,y-.03*s]],'#2b1a3c');T.fill([[x+.09*s,y+.04*s],[x+.03*s,y+.065*s],[x+.06*s,y-.03*s]],'#2b1a3c');
    T.fill([[x-.11*s,y-.06*s],[x-.06*s,y-.1*s],[x-.03*s,y-.07*s],[x,y-.1*s],[x+.03*s,y-.07*s],[x+.06*s,y-.1*s],[x+.11*s,y-.06*s],[x+.06*s,y-.135*s],[x,y-.11*s],[x-.06*s,y-.135*s]],'#2b1a3c');};
  const bat=(T,x,y,s)=>{
    const half=sg=>[[0,.02],[.04,.06],[.09,.07],[.15,.05],[.2,.02],[.22,-.03],[.17,-.02],[.14,-.06],[.09,-.03],[.05,-.07],[0,-.05]].map(q=>[x+sg*q[0]*s,y+q[1]*s]);
    T.fill(half(1),'#2a1840');T.fill(half(-1),'#2a1840');T.oval(x,y,.035*s,.055*s,'#2a1840');
    T.fill([[x-.03*s,y+.04*s],[x-.025*s,y+.09*s],[x-.005*s,y+.05*s]],'#2a1840');T.fill([[x+.03*s,y+.04*s],[x+.025*s,y+.09*s],[x+.005*s,y+.05*s]],'#2a1840');
    T.oval(x-.012*s,y+.035*s,.007*s,.007*s,'#ffd23f');T.oval(x+.012*s,y+.035*s,.007*s,.007*s,'#ffd23f');};
  return mk({count:2,sym:'p1',N:64,fam:'waves',share:50,cols:['#ffb457','#a98ae0','#ffa23a','#bda0ee'],zoom:26,art(T){
    const wave=x=>.125*Math.sin(2*Math.PI*x);
    for(const x of [.25,.75])pump(T,x,-.5-wave(x),1);
    for(const x of [-.25,.25])bat(T,x,-wave(x),1.1);
    for(const [x,y] of [[.0,.2],[.4,-.2],[-.4,.15],[.1,-.25]])T.fill(star5(x,y,.035,.45),'#ffd23f');
  }});},
"Easter eggs"(){
  // half-drop eggs: one tile with its sides on the lattice lines (a 60 degree rhombus), so every side is exactly straight; a big decorated egg in
  // the middle of every tile and a daisy at the four corners (each tile paints its own part, the four parts make one whole daisy)
  return mk({sym:'p1',N:64,angle:60,sm:0,cols:['#cdeedd','#d9f3e6','#c4ead6','#e3f6ec'],zoom:22,art(T){
    const N=T.N,c=T.toP(N/2,N/2),K=1.25;
    const at=(u,v)=>[c[0]+K*u,c[1]+K*v];
    const W=v=>.235*Math.sqrt(Math.max(0,1-Math.pow(v/.31,2)))*(1-.16*(v/.31));   // half width of the egg at height v
    const body=[];for(let i=0;i<72;i++){const t=i/72*2*Math.PI;body.push(at(.235*Math.sin(t)*(1-.16*Math.cos(t)),.31*Math.cos(t)));}
    T.fill(body,'#fff1b0');
    const band=(v0,v1,col)=>T.fill([at(-W(v0),v0),at(W(v0),v0),at(W(v1),v1),at(-W(v1),v1)],col);
    // from the top: a pink cap with dots, a white and a blue band, a zigzag, small flowers, a green dotted band, gold and pink stripes
    band(.2,.3085,'#ff8fb0');for(let i=-1;i<=1;i++)T.oval(...at(i*.065,.235),.013*K,.013*K,'#ffffff');
    band(.1,.15,'#ffffff');band(.045,.1,'#6fc2f5');
    const zz=[];for(let i=0;i<=12;i++)zz.push(at(-.2+i*.0333,i%2?.17:.135));T.line(zz,.011*K,'#ffffff',{raw:1});
    for(let i=-2;i<=2;i++){const q=at(i*.07,-.02);for(let j=0;j<5;j++){const a=j*2*Math.PI/5;T.oval(q[0]+.017*K*Math.cos(a),q[1]+.017*K*Math.sin(a),.009*K,.009*K,'#ff6b8e');}T.oval(q[0],q[1],.008*K,.008*K,'#ffcf3f');}
    band(-.115,-.045,'#7fd6a6');for(let i=-3;i<=3;i++)T.oval(...at(i*.055,-.08),.009*K,.009*K,'#ffffff');
    band(-.2,-.16,'#ffcf3f');band(-.26,-.225,'#ff8fb0');
    // a daisy on every corner
    for(const [u,v] of [[0,0],[N,0],[0,N],[N,N]]){const q=T.toP(u,v);
      for(let i=0;i<6;i++){const a=i*Math.PI/3;T.oval(q[0]+.05*Math.cos(a),q[1]+.05*Math.sin(a),.036,.02,'#ffffff',a);}
      T.oval(q[0],q[1],.024,.024,'#ffcf3f');}
  }});},
Balloons(){
  // a round tile and a star-shaped gap tile (the "circles and stars" pair): a bunch of three balloons tied together, confetti in the gaps
  const balloon=(T,x,y,r,c1,c2)=>{
    const pts=[];for(let i=0;i<80;i++){const t=i/80*2*Math.PI;pts.push([x+r*.92*Math.sin(t),y+r*(Math.cos(t)>0?1.08:.98)*Math.cos(t)]);}
    T.grad(pts,c1,c2,[x-r*.5,y+r*.6],[x+r*.9,y-r*.8],true);
    T.fill([[x,y-r*.96],[x-r*.12,y-r*1.12],[x+r*.12,y-r*1.12]],c2);
    T.oval(x-r*.38,y+r*.45,r*.28,r*.15,'#ffffffa0',.7);};
  return mk({count:2,sym:'p1',N:64,fam:'circles',share:75,cols:['#7cc8ff','#f0d4ff','#6fc0ff','#e6c8ff'],zoom:26,art(T){
    const c=[.5,-.5],kx=c[0],ky=c[1]-.3;
    // strings first, meeting at a knot, then the balloons on top
    const B=[[-.2,.1,.165,'#ff8fb0','#ff3f87'],[.2,.1,.165,'#5fd3c6','#14a89b'],[0,.25,.15,'#ffd23f','#ffa31a']];
    for(const [dx,dy,r] of B){const x=c[0]+dx,y=c[1]+dy-r*1.0;T.line([[x,y],[x+(kx-x)*.4,y+(ky-y)*.5+.02*Math.sign(dx||1)],[kx,ky]],.007,'#7a6a8a',{raw:1});}
    for(const [dx,dy,r,c1,c2] of B)balloon(T,c[0]+dx,c[1]+dy,r,c1,c2);
    T.fill([[kx,ky],[kx-.045,ky-.03],[kx-.045,ky+.03]],'#ff3f87');T.fill([[kx,ky],[kx+.045,ky-.03],[kx+.045,ky+.03]],'#ff3f87');T.oval(kx,ky,.012,.012,'#c2185b');
    // confetti in the star-shaped gap
    T.fill(star5(0,.01,.11,.42),'#ffd23f');
    for(const [x,y,col] of [[.17,.17,'#ff6fa5'],[-.17,.17,'#14a89b'],[.17,-.17,'#14a89b'],[-.17,-.17,'#ff6fa5']])T.oval(x,y,.028,.028,col);
  }});},
Hearts(){
  // diamonds of two kinds (the harlequin pair), a heart that fills each one: pink hearts on cream, cream hearts on pink
  const heart=(x,y,k,c)=>{const p=[];for(let i=0;i<120;i++){const t=i/120*2*Math.PI;p.push([x+k*.0205*16*Math.pow(Math.sin(t),3)/1.0*1.0,y+k*.0259*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))-k*.0259*2.5]);}return p;};
  return mk({count:2,sym:'p1',N:64,fam:'checker',share:50,cols:['#ff8fb4','#ffa6c6','#ff7fa8','#ff99bd'],zoom:24,art(T){
    for(const [x,y,main,hi] of [[.5,-.5,'#fff4ee','#ffffff'],[1,0,'#d81f4d','#ffffff']]){
      T.fill(heart(x,y,1.0),main);
      T.oval(x-.14,y+.1,.07,.03,'#ffffffb0',2.3);T.oval(x-.2,y+.03,.015,.015,'#ffffffb0');
    }
    for(const [x,y] of [[.5,0],[.5,-1],[0,-.5],[1,-.5],[0,0],[1,0],[0,-1],[1,-1]])T.oval(x,y,.012,.012,'#d81f4d');
  }});}
});
