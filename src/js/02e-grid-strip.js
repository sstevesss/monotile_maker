// ---------- strips (phase 18d step 1: reviews/18d-strips-plan.md) ----------
// A strip repeats one way only, and its tiles have free top and bottom edges: beyond them there is nothing.
// The idea: a strip is an ordinary repeat on the square grid whose rows are 3N apart while the tile is N high. The 2N left over is AIR (N above the tile, N below):
// base cells whose species is AIR (01; S.s[k] === AIR, S.h[k] is always I) and which owner() (03) answers with one shared object.
// So everything that keeps tiles gap-free (one owner per base cell, push, undo, files) is as it was. Only row 0 is drawn (instancesBox, 07).
// Kinds (the seven Conway friezes): p111 Hop, p1a1 Step, p1m1 Sidle, p112 Spinning hop, p2mg Spinning sidle (H = 3N) and the two jumps p11m, p2mm
// (a mirror under the tile, H = 4N). The tile is always the N x N square (y in [0,N)).
// Base cells (x first, then y, for ever: files keep this order): the tile and the air above it, N x 3N of them, or N x 2N in a jump. A row's own WINDOW is
// y in [G.top,G.bot): the row with N of air each side, one whole repeat high. Nothing done to row 0 reaches outside its window (push, grow, carve, smooth
// only look inside it; outside it counts as air), so another row can never change this one. The tile may use the window except its edge rows (stripTouch).
// NO HEIGHT LIMIT (reviews/18d-strips-height-plan.md): S.tall = e, a whole number (0 as above), adds e tile heights of air above and below:
// H = (3+2e)N, window [-(1+e)N, (2+e)N); the jumps H = (4+2e)N, window [-(1+e)N, (3+e)N). The ops are the same at every e, so changing e (stripRegrown)
// changes nothing on screen. The air grows by itself while the tile is worked (stripRoom, stripRaise, stripShrink); END is the end stop.
const STRIP=(()=>{
  // H(e) rows of a repeat N tiles high; a jump has a mirror under the tile, so its window reaches one N further down
  const grid=(N,e,W,ops,jump)=>({W:W*N,H:((jump?4:3)+2*e)*N,top:-(1+e)*N,bot:((jump?3:2)+e)*N,ops,strip:true,jump,tall:e});
  const groups={
    p111:(N,e=0)=>grid(N,e,1,[I],false),
    p1a1:(N,e=0)=>grid(N,e,2,[I,[1,0,0,-1,N,N]],false),
    // sidle: a mirror up each side; spinning hop: a half turn half way up each side; spinning sidle: a mirror up one side, a half turn on the other
    p1m1:(N,e=0)=>grid(N,e,2,[I,[-1,0,0,1,0,0]],false),
    p112:(N,e=0)=>grid(N,e,2,[I,[-1,0,0,-1,0,N]],false),
    p2mg:(N,e=0)=>grid(N,e,4,[I,[-1,0,0,1,0,0],[-1,0,0,-1,2*N,N],[1,0,0,-1,2*N,N]],false),
    // the two jumps: a mirror runs along y = N, under the tile, so a row is the tile and its image (2N high, window [-N,3N) at e = 0) and only the top is free
    p11m:(N,e=0)=>grid(N,e,1,[I,[1,0,0,-1,0,2*N]],true),
    p2mm:(N,e=0)=>grid(N,e,2,[I,[-1,0,0,1,0,0],[1,0,0,-1,0,2*N],[-1,0,0,-1,0,2*N]],true)
  };
  return {...SQUARE,
    name:'strip',strip:true,END:8,groups,freeAngle:{},stretchy:{p111:true,p1a1:true,p1m1:true,p112:true,p2mg:true,p11m:true,p2mm:true},
    names:{
      p111:['Slides along a strip','One tile slid along a line, again and again. The top and bottom are free: nothing is beyond them','Hop','p111','','','Conway: hop, ∞∞'],
      p1a1:['Flip-slides along a strip','The tile and its mirror image take turns along a line, each slid half a step. The top and bottom are free: nothing is beyond them','Step','p1a1','','','Conway: step, ∞x'],
      p1m1:['Mirrors along a strip','The tile and its mirror image take turns along a line. The sides are mirrors and stay straight; the top and bottom are free','Sidle','p1m1','','','Conway: sidle, *∞∞'],
      p112:['Half turns along a strip','Every other tile along the line is turned upside down. The top and bottom are free: nothing is beyond them','Spinning hop','p112','','','Conway: spinning hop, 22∞'],
      p2mg:['Strip of mirrors and half turns','Each tile meets its mirror image on one side and an upside-down tile on the other. The mirror side stays straight; the top and bottom are free','Spinning sidle','p2mg','','','Conway: spinning sidle, 2*∞'],
      p11m:['Strip mirrored underneath','Each tile has its mirror image right under it, along a line. The bottom is that mirror and stays straight; only the top is free to shape','Jump','p11m','','','Conway: jump, ∞*'],
      p2mm:['Strip mirrored both ways','Mirrored left to right and top to bottom. The sides and the bottom are mirrors and stay straight; only the top is free to shape','Spinning jump','p2mm','','','Conway: spinning jump, *22∞']},
    // the tile's rows, then the air above it (at the end of the repeat). A 3N repeat has the air below the tile too; a jump has none (that is the image's).
    base(N,Gr){const out=[];for(let y=0;y<Gr.H;y++){if(Gr.jump&&y>=N&&y<Gr.bot)continue;for(let x=0;x<N;x++)out.push([x,y]);}return out;}
  };
})();
GRIDS.push(STRIP);
for(const v of Object.keys(STRIP.names))$('sym').append(new Option(STRIP.names[v][0],v));
// which row of the strip a copy with map t is in: its map is an op moved by whole repeats, and the row is how many H it moved up
function stripRow(t){
  for(const o of G.ops)if(o[0]===t[0]&&o[1]===t[1]&&o[2]===t[2]&&o[3]===t[3]&&mod(t[4]-o[4],G.W)===0&&mod(t[5]-o[5],G.H)===0)return (t[5]-o[5])/G.H;
  return 0;
}
// does a copy of a tile (not air) belong to the row that is shown?
const stripShown=o=>o.s!==AIR&&stripRow(o.t)===0;
// The tile must leave one cell of air at the edge rows of its window (they hold no tile): then no row can touch the next. A jump's window has
// a mirror across its middle, so its last row is the image of its first, and only the first is among the base cells. True when the tile has reached one.
function stripTouch(){
  const N=G.N,first=G.K+G.top*N,last=G.jump?first:first-N;  // base cells: the air above (the window's rows over the tile) is last; before it, in a 3N repeat, the window's bottom row
  for(let x=0;x<N;x++)if(S.s[first+x]!==AIR||S.s[last+x]!==AIR)return true;
  return false;
}
// base cell k at its place inside the row's window [G.top,G.bot) (the last -G.top rows of base cells are the window's rows above the tile)
function stripPlace(k){const c=G.cells[k];return c[1]>=G.bot?[c[0],c[1]-G.H]:c;}
// the owner of a cell or point: anything outside the window is air (the rows are cut apart, 02e)
function ownerIn(x,y){return G.strip&&(y<G.top||y>=G.bot)?AIRO:owner(x,y);}
function ownerAtIn(x,y){return G.strip&&(y<G.top||y>=G.bot)?AIRO:ownerAt(x,y);}
// ---------- no height limit: more or less air ----------
// The design t (its grid set up or not) with e tile heights of extra air: a new state, the grid left set up for it. Every cell, outline, stroke and
// pixel stays: the new window's cells take their owner from the same place in the old window (row 0's maps are the same at every e), the rest is air.
function stripRegrown(t,e){
  if(!G||G.N!==t.N||G.sym!==t.sym||G.tall!==(t.tall||0))setup(t.N,t.sym,t.tall);
  if((t.tall||0)===e)return t;
  const was=lookup,top=G.top,bot=G.bot;
  setup(t.N,t.sym,e);
  const s=new Array(G.K),h=new Array(G.K);
  for(let k=0;k<G.K;k++){
    const [x,y]=stripPlace(k);s[k]=AIR;h[k]=I;
    if(y<top||y>=bot)continue;
    const o=was(x,y);if(t.s[o.k]===AIR)continue;
    const m=comp(inv(lookup(x,y).g),comp(o.g,t.h[o.k]));s[k]=t.s[o.k];h[k]=same(m,I)?I:same(m,t.h[o.k])?t.h[o.k]:m;
  }
  return {...t,tall:e,s,h};
}
// the rows [lo,hi) of cells the tile fills in its window, with those of its turned and mirrored copies in the row (S, on the grid set up)
function stripSpan(){
  let y0=Infinity,y1=-Infinity;
  for(let k=0;k<G.K;k++)if(S.s[k]!==AIR){const y=stripPlace(k)[1];if(y<y0)y0=y;if(y+1>y1)y1=y+1;}
  if(y0>y1)return [0,G.N];
  let lo=Infinity,hi=-Infinity;
  for(const op of G.ops)for(const y of [y0,y1]){const v=op[3]*y+op[5];if(v<lo)lo=v;if(v>hi)hi=v;}
  return [lo,hi];
}
// the air the tile needs to have a whole tile height of it beyond itself
function stripMargin(){
  const [lo,hi]=stripSpan(),N=G.N;
  return Math.min(STRIP.END,Math.max(0,Math.ceil(-lo/N),Math.ceil((hi-(G.jump?2:1)*N)/N)));
}
// a strip's plain starting tile (the N x N square, all else air), its grid set up: what "Reset to roundest" gives
function stripStart(){
  if(G.tall)setup(S.N,S.sym,0);
  return {tall:0,s:G.centres.map(c=>c[1]<G.N?0:AIR),h:G.centres.map(()=>I)};
}
// before the tile is worked (a press, Smooth step): leave that margin, so most drags need no regrow
function stripRoom(){
  if(!G.strip)return;
  const e=stripMargin();if(e>G.tall){S=stripRegrown(S,e);cache=null;}
}
// the tile reached the window's edge: one more tile height, for S and for the state at the press
function stripRaise(){
  const e=G.tall+1;
  if(drag&&drag.start)drag.start=stripRegrown(drag.start,e);
  S=stripRegrown(S,e);cache=null;
}
// after the work: back down to what the tile needs, so designs stay small
function stripShrink(){
  if(!G.strip||!G.tall)return;
  const e=stripMargin();if(e<G.tall){S=stripRegrown(S,e);cache=null;}
}
// Air that the tile closes in (not joined to the open air above and below) becomes the tile round it. Open air is a piece that reaches an edge row of
// the window (those hold no tile), or one that goes on for ever: followed through the repeat with its true place, it comes back to a cell it already has
// by a slide or a flip-slide. Coming back by a mirror or a half turn says nothing: a shut-in piece may lie across one.
function stripPockets(){
  const K=G.K,N=G.N,first=K+G.top*N,last=G.jump?first:first-N,done=new Uint8Array(K),px=new Int32Array(K),py=new Int32Array(K),out=[];
  const edge=k=>k>=first&&k<first+N||k>=last&&k<last+N;
  // Only the air near the tile is walked: a row wholly above or below it is open air (it slides into itself), so a piece that gets there is open.
  const [lo,hi]=stripSpan(),beyond=y=>y<lo-1||y>hi;
  for(let k0=0;k0<K;k0++){
    if(S.s[k0]!==AIR||done[k0]||beyond(stripPlace(k0)[1]))continue;
    const list=[k0],at=[stripPlace(k0)];let open=edge(k0);done[k0]=1;px[k0]=at[0][0];py[k0]=at[0][1];
    for(let i=0;i<list.length;i++){
      const x=at[i][0],y=at[i][1];
      for(const [dx,dy] of D){
        const X=x+dx,Y=y+dy;if(beyond(Y)){open=true;continue;}
        const {k,g}=lookup(X,Y);if(S.s[k]!==AIR)continue;
        if(done[k]){
          if((px[k]!==X||py[k]!==Y)&&!open){const t=comp(g,inv(lookup(px[k],py[k]).g));if(!same(comp(t,t),I))open=true;}
          continue;
        }
        done[k]=1;px[k]=X;py[k]=Y;list.push(k);at.push([X,Y]);if(edge(k))open=true;
      }
    }
    if(!open)out.push(at);
  }
  return out;
}
function stripFill(){
  for(let pass=0;pass<4;pass++){
    const pockets=stripPockets();if(!pockets.length)return;
    for(const cells of pockets){
      let left=cells.slice();
      for(let guard=0;left.length&&guard<400;guard++){
        const next=[];
        for(const c of left){
          let to=null;for(const [dx,dy] of D){const q=owner(c[0]+dx,c[1]+dy);if(q.s!==AIR){to=q;break;}}
          if(to)assign(c[0],c[1],to);else next.push(c);
        }
        if(next.length===left.length)break;left=next;
      }
    }
  }
}
// Opening a strip puts the view right: level, the row in the middle, about six tiles across. What the view was comes back when you leave it
// (the Disc does the same, 07b). fromFile: a design opened from a file keeps the view it was saved with.
var stripOn=false,stripBack=null;
// The view is centred on a lattice point (flatScreen, 05): the tile's middle, except that a strip may be centred higher or lower. stripMidT is the
// height at the screen's middle, in tile heights from the tile's top; null is the usual place: the row's middle (a jump's row is the tile and its image,
// so its middle is the mirror under the tile). Fit sets it to the middle of what is drawn (stripMidOne: the same for One tile view, kept apart). It is in the tile's own units, so zoom, Stretch, turning
// and Detail keep it, and panX / panY stay the person's own dragging. One tile view centres the tile itself.
var stripMidT=null,stripMidOne=null,stripWasJump=false,stripAuto=null;
const stripJump=()=>!!G&&!!G.strip&&G.jump;
// one: only the tile is shown. plain: without what Fit added (the colouring page)
function stripViewY(one,plain){
  if(!G||!G.strip)return S.N/2;
  if(one)return S.N*(stripMidOne===null?0.5:stripMidOne);
  return S.N*(plain||stripMidT===null?(stripJump()?1:0.5):stripMidT);
}
// a strip opens at its own zoom; while the person has not changed it, going between a jump and another strip changes it to that one's
function stripOpenZoom(){setSlider('zoom',stripZoom());stripAuto=val('zoom');}
function stripCentre(){
  const jump=stripJump();if(jump===stripWasJump)return;
  stripWasJump=jump;stripMidT=stripMidOne=null;
  if(!spiralOn()&&(val('zoom')===stripAuto||jump&&val('zoom')>stripZoom()))stripOpenZoom();
}
// How high the row is drawn: [lowest, highest] of M.b*x+M.d*y (screen y without M.f) over the tile and, unless one, its copies in the row
function stripExtent(M,one){
  let y0=Infinity,y1=-Infinity;
  for(const l of shapes()[0])for(const p of l.pts)for(const op of one?[I]:G.ops){const q=ap(op,p[0],p[1]),y=M.b*q[0]+M.d*q[1];if(y<y0)y0=y;if(y>y1)y1=y;}
  return [y0,y1];
}
// A picture of fixed size (colouring page, thumbnail): a tall strip is put in the middle of the height, and drawn smaller if it would be cut off. M changes in place.
function stripFitPicture(M,width,height){
  if(!G.strip||!S.tall)return;
  const [a,b]=stripExtent(M),z=Math.min(1,0.92*height/(b-a));
  M.e=width/2+(M.e-width/2)*z;   // what is in the middle column stays there
  for(const k of ['a','b','c','d','s'])M[k]*=z;
  M.f=height/2-z*(a+b)/2;
}
// Fit on a strip: the row in the middle and all of its height on screen (tall spikes too), with air round it; never closer than the opening view
function stripFit(){
  const one=single&&!!S.tall;   // One tile view of a tall strip: the tile itself is fitted
  let y0=Infinity,y1=-Infinity;
  for(const l of shapes()[0])for(const p of l.pts)for(const op of one?[I]:G.ops){const y=ap(op,p[0],p[1])[1];if(y<y0)y0=y;if(y>y1)y1=y;}
  const cw=cv.clientWidth||innerWidth,ch=cv.clientHeight||innerHeight,room=Math.max(0.4*ch,Math.min(0.68*ch,ch-300));   // (the bars take up to about 140 px)
  setSlider('zoom',Math.min(stripZoom(),Math.floor(100*room*S.N/(Math.min(cw,ch)*(y1-y0)*basis(0).d))));
  if(one)stripMidOne=(y0+y1)/2/S.N;else stripMidT=(y0+y1)/2/S.N;
  panX=panY=0;redraw();
}
function stripSync(fromFile){
  if(!G||!S)return;
  if(fromFile)stripMidT=stripMidOne=null;
  // the Curved view goes back to flat when the design turns into a strip or stops being one (not saved: the design's own memory is not touched)
  if(typeof spiral!=='undefined'&&!!G.strip!==stripOn&&spiral.on){spiral.on=false;spApplying=true;try{spiralSync();}finally{spApplying=false;}}
  if(typeof spiral!=='undefined'&&spiral.dev&&!G.strip)spSwap();
  if(G.strip&&!stripOn){
    stripOn=true;
    stripMidT=stripMidOne=null;stripWasJump=stripJump();stripAuto=null;
    if(fromFile)stripBack={z:32,x:0,y:0,r:0};
    else{stripBack={z:val('zoom'),x:panX,y:panY,r:val('rot')};panX=panY=0;setSlider('rot',0);stripOpenZoom();}
  }else if(!G.strip&&stripOn){
    const b=stripBack;stripDrop();
    if(b){panX=b.x;panY=b.y;setSlider('rot',b.r);setSlider('zoom',b.z);}
    return;
  }
  if(stripOn)stripCentre();
}
// a plain design opened from a file after a strip: what the strip remembered goes with it
function stripDrop(){stripOn=false;stripBack=null;stripMidT=stripMidOne=null;stripAuto=null;}
// the zoom that shows about six tiles across the screen (the slider counts the shorter side). A jump on a computer is opened smaller when needed,
// so that about 0.8 of a tile fits above its top (and below its image) under the bars, which take about 130 px: there is room to pull the top up.
function stripZoom(){
  const cw=cv.clientWidth||innerWidth,ch=cv.clientHeight||innerHeight,k=stretch(),across=100*cw*Math.sqrt(k)/(6*Math.min(cw,ch));
  const room=stripJump()&&!phone()&&ch>500?100*(ch/2-130)/(1.8*Math.min(cw,ch)*Math.sqrt(k)):across;
  return Math.max(10,Math.min(90,across,room));
}
// what is said when the tile meets the next row, and when a press lands on a row that is not shown
const STRIP_SAY='That is as tall as this strip can go for now.';
const STRIP_HIDDEN='Press on the strip itself.';
const STRIP_EMPTY='That is empty space: there is nothing here to pick up or fill. Press on the tile.';
// a feature that is not ready for strips: says so in one plain sentence and returns true (the caller stops)
function stripNo(what){
  if(!G||!G.strip)return false;
  say(what+' is not ready for strips yet. A strip has one tile in one row. Push, Grow, Carve, Smooth step, painting and saving all work.');return true;
}
// 3D files and the print kit (laser files) are closed on a strip: the sentence goes in the export window
function stripClosedExport(kind){
  if(!G||!G.strip||kind!=='3d'&&kind!=='kit')return false;
  $('xDone').textContent=(kind==='3d'?'3D files are':'The print kit is')+' not ready for strips yet. The picture, the tile outline, the colouring page and the project file all work.';return true;
}
