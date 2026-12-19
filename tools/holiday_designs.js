// The holiday wrapping paper designs, drawn by tools/make_starters.py --holiday (after starter_designs.js, whose mk/mkA/bz/rotA they use).
// Same rules as the starters: an exact outline in plane units (one repeat across is 1, y up) so the tile's sides fit its
// neighbours, then strokes as recipes so they repeat in every copy and can be repainted.
const star5=(x,y,r,q,rot=0)=>{const p=[];for(let i=0;i<10;i++){const a=rot+Math.PI/2+i*Math.PI/5,d=i%2?r*q:r;p.push([x+d*Math.cos(a),y+d*Math.sin(a)]);}return p;};
const circ=(x,y,r,n=28)=>{const p=[];for(let i=0;i<=n;i++){const a=i/n*2*Math.PI;p.push([x+r*Math.cos(a),y+r*Math.sin(a)]);}return p;};
Object.assign(window.DES,{
"Fir trees"(){
  // a triangle whose two slanting sides are stepped (tiers) and whose three edges each turn into themselves by a half turn,
  // so one tree stands up, the next hangs down, and every tier of one sits in the steps of the next (half turns, 60 degrees, stretch 2)
  const th=60,k=2,L=1/Math.sqrt(k),H=Math.sqrt(k)*Math.sin(th*Math.PI/180),n=4,s=.13,uy=H/n,ux=(L+(n-1)*s)/n;
  const left=[[0,0]];for(let i=0;i<n;i++){const [x,y]=left[left.length-1];left.push([x+ux,y+uy]);if(i<n-1)left.push([x+ux-s,y+uy]);}
  const poly=[...left,...left.slice(0,-1).reverse().map(p=>[2*L-p[0],p[1]])];
  return mk({sym:'p2',N:64,angle:th,stretch:k,sm:3,poly,cols:["#2f8f5b","#d94a45","#1f7f78","#e8695c"],zoom:(window.ZZ||20),art(T){
    const cx=L;
    T.fill([[cx-.055,0],[cx+.055,0],[cx+.055,.1],[cx-.055,.1]],'#8c5a3c');
    // a garland of white loops across each tier, and baubles hanging on its dips
    const spot=[];
    for(let i=0;i<n;i++){const yb=uy*i+.14,yt=uy*(i+1)-.03,half=(y)=>L*(1-y/H)+.0;
      const w=half(yb)-.07,pts=[];for(let j=0;j<=12;j++){const t=j/12,x=cx-w+2*w*t;pts.push([x,yb+.05*Math.sin(Math.PI*t*3)]);}
      T.line(pts,.02,'#fff6e0',{taper:'both'});
      const w2=half((yb+yt)/2)-.1;
      for(const [fx,c] of [[-.55,'#ffd24a'],[0,'#fff6e0'],[.55,'#ffd24a']])T.oval(cx+fx*w2,(yb+yt)/2+.02+.05*(i%2?fx:-fx*.5),.032,.032,c);
    }
    T.fill(star5(cx,H-.2,.07,.45),'#ffd24a');
  }});},
Snowflakes(){
  // twelve-way mirrors on the fine triangle grid: one snowflake round every sixth-turn point, small flakes where three meet
  return mk({sym:'fp6m',N:54,cols:['#3fb0ff','#7cd0ff','#5cc0ff','#a8e0ff'],zoom:34,art(T){
    const W='#ffffff',on=(d,a,x=0,y=0)=>[x+d*Math.cos(a*Math.PI/180),y+d*Math.sin(a*Math.PI/180)];
    T.line([[0,0],[.43,0]],.03,W,{raw:1,taper:1});
    // feathers lean outward at 60 degrees, shorter towards the tip; the ones on the mirror lines pair up into diamonds
    for(const [d,l] of [[.1,.1],[.2,.1],[.3,.07]])T.line([[d,0],on(l,60,d,0)],.02,W,{raw:1});
    T.line([[.43,0],on(.05,35,.43,0)],.02,W,{raw:1});T.oval(.46,0,.022,.022,W);
    T.line(Array.from({length:7},(_,i)=>on(.055,i*5)),.02,W,{raw:1});
    T.oval(.5,.2887,.03,.03,W);T.oval(.5,0,.024,.024,W);
    for(let i=0;i<3;i++)T.line([[.5,.2887],on(.075,210+i*120,.5,.2887)],.014,W,{raw:1,taper:1});
  }});},
"Star of David"(){
  // a hexagon and a triangle on the triangle grid (third turns): a six-point star in every hexagon, a gold spark in every triangle
  return mk({count:2,sym:'p3',N:72,fam:'hexTri',share:80,cols:['#2f6fb5','#e3edf9','#4a8bd0','#cfe0f3'],zoom:30,art(T){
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
    dot(P(.52,22.5),.05,'#c2185b');dot(P(.86,22.5),.07,'#ffffff');dot(P(.94,0),.05,'#ffd54f');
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
  // big and small tilted squares (the Pythagoras pair): a big decorated egg that fills every big square, a daisy in every small one
  const tilt=Math.atan2(Math.sqrt(.2),Math.sqrt(.8));   // how far the big square is turned
  return mk({count:2,sym:'p1',N:64,fam:'squares',share:80,cols:['#c9b2ff','#8fe0b0','#d6c4ff','#a8e8c4'],zoom:30,art(T){
    const K=1.3,c=[.5,-.5],at=(u,v,rot=tilt,o=c)=>[o[0]+K*(u*Math.cos(rot)-v*Math.sin(rot)),o[1]+K*(u*Math.sin(rot)+v*Math.cos(rot))];
    const W=v=>.235*Math.sqrt(Math.max(0,1-Math.pow(v/.31,2)))*(1-.16*(v/.31));   // half width of the egg at height v
    const body=[];for(let i=0;i<72;i++){const t=i/72*2*Math.PI;body.push(at(.235*Math.sin(t)*(1-.16*Math.cos(t)),.31*Math.cos(t)));}
    T.fill(body,'#fff1b0');
    const band=(v0,v1,col)=>T.fill([at(-W(v0),v0),at(W(v0),v0),at(W(v1),v1),at(-W(v1),v1)],col);
    // from the top: a pink cap with white dots, a blue band with a zigzag, a row of small flowers, a green band with dots, a stripe pair at the base
    band(.19,.32,'#ff8fb0');for(let i=-1;i<=1;i++)T.oval(...at(i*.07,.25),.014*K,.014*K,'#ffffff');
    band(.1,.15,'#ffffff');band(.045,.1,'#6fc2f5');
    const zz=[];for(let i=0;i<=12;i++)zz.push(at(-.2+i*.0333,i%2?.14:.105));T.line(zz.map(q=>q),.012*K,'#ffffff',{raw:1});
    for(let i=-2;i<=2;i++){const q=at(i*.075,-.02);for(let j=0;j<5;j++){const a=j*2*Math.PI/5;T.oval(q[0]+.017*K*Math.cos(a),q[1]+.017*K*Math.sin(a),.009*K,.009*K,'#ff6b8e');}T.oval(q[0],q[1],.008*K,.008*K,'#ffcf3f');}
    band(-.115,-.045,'#7fd6a6');for(let i=-3;i<=3;i++)T.oval(...at(i*.058,-.08),.009*K,.009*K,'#ffffff');
    band(-.2,-.16,'#ffcf3f');band(-.26,-.225,'#ff8fb0');
    // a daisy on every small square
    for(let i=0;i<6;i++){const a=i*Math.PI/3,x=.05*Math.cos(a),y=.05*Math.sin(a);T.oval(x,y,.034,.02,'#ffffff',a);}
    T.oval(0,0,.022,.022,'#ffcf3f');
  }});},
Balloons(){
  // a round tile and a star-shaped gap tile (the "circles and stars" pair): a bunch of three balloons tied together, confetti in the gaps
  const balloon=(T,x,y,r,c1,c2)=>{
    const pts=[];for(let i=0;i<40;i++){const t=i/40*2*Math.PI;pts.push([x+r*.92*Math.sin(t),y+r*(Math.cos(t)>0?1.08:.98)*Math.cos(t)]);}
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
  const heart=(x,y,k,c)=>{const p=[];for(let i=0;i<48;i++){const t=i/48*2*Math.PI;p.push([x+k*.0205*16*Math.pow(Math.sin(t),3)/1.0*1.0,y+k*.0259*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))-k*.0259*2.5]);}return p;};
  return mk({count:2,sym:'p1',N:64,fam:'checker',share:50,cols:['#ff7fa8','#ffb8d0','#ff6f9c','#ffc9dc'],zoom:24,art(T){
    for(const [x,y,main,hi] of [[.5,-.5,'#fff4ee','#ffffff'],[1,0,'#d81f4d','#ffffff']]){
      T.fill(heart(x,y,1.0),main);
      T.oval(x-.14,y+.1,.07,.03,'#ffffffb0',2.3);T.oval(x-.2,y+.03,.015,.015,'#ffffffb0');
    }
    for(const [x,y] of [[.5,0],[.5,-1],[0,-.5],[1,-.5],[0,0],[1,0],[0,-1],[1,-1]])T.oval(x,y,.012,.012,'#d81f4d');
  }});}
});
