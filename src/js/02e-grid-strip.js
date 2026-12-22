// ---------- strips (phase 18d step 1: reviews/18d-strips-plan.md) ----------
// A strip repeats one way only, and its tiles have free top and bottom edges: beyond them there is nothing.
// The idea: a strip is an ordinary repeat on the square grid whose rows are 3N apart while the tile is N high. The 2N left over is AIR (N above the tile, N below):
// base cells whose species is AIR (01; S.s[k] === AIR, S.h[k] is always I) and which owner() (03) answers with one shared object.
// So everything that keeps tiles gap-free (one owner per base cell, push, undo, files) is as it was. Only row 0 is drawn (instancesBox, 07).
// Kinds (the Conway frieze names): p111 Hop (slides, W = N), p1a1 Step (flip-slides over the row's middle line, W = 2N); both H = 3N.
// The first N x 3N cells (x first, then y, for ever: files keep this order) are the tile (centre y < N) and air above it. A row's own WINDOW is y in [-N,2N):
// the tile in the middle with N of air each side, one whole repeat high. Nothing done to row 0 reaches outside its window (push, grow, carve, smooth
// only look inside it; outside it counts as air), so another row can never change this one. The tile may use the window except its edge rows (stripTouch).
// Step 2 adds sidle, spinning hop, spinning sidle, jump and spinning jump (more groups here; none of this blocks them).
const STRIP=(()=>{
  const groups={
    p111:N=>({W:N,H:3*N,top:-N,bot:2*N,ops:[I],strip:true}),
    p1a1:N=>({W:2*N,H:3*N,top:-N,bot:2*N,ops:[I,[1,0,0,-1,N,N]],strip:true})
  };
  return {...SQUARE,
    name:'strip',strip:true,groups,freeAngle:{},stretchy:{p111:true,p1a1:true},
    names:{
      p111:['Slides along a strip','One tile slid along a line, again and again. The top and bottom are free: nothing is beyond them','Hop','p111','','','Conway: hop, ∞∞'],
      p1a1:['Flip-slides along a strip','The tile and its mirror image take turns along a line, each slid half a step. The top and bottom are free: nothing is beyond them','Step','p1a1','','','Conway: step, ∞x']},
    base(N,Gr){const out=[];for(let y=0;y<3*N;y++)for(let x=0;x<N;x++)out.push([x,y]);return out;}
  };
})();
GRIDS.push(STRIP);
for(const v of ['p111','p1a1'])$('sym').append(new Option(STRIP.names[v][0],v));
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
  const N=G.N,first=G.K-N*N,last=G.bot-G.top===3*N?first-N:first;  // base cells: the air above (the window's top N rows) is last; before it, in a 3N repeat, the window's bottom row
  for(let x=0;x<N;x++)if(S.s[first+x]!==AIR||S.s[last+x]!==AIR)return true;
  return false;
}
// base cell k at its place inside the row's window [G.top,G.bot) (the last N rows of base cells are the window's top N rows)
function stripPlace(k){const c=G.cells[k];return c[1]>=G.bot?[c[0],c[1]-G.H]:c;}
// the owner of a cell or point: anything outside the window is air (the rows are cut apart, 02e)
function ownerIn(x,y){return G.strip&&(y<G.top||y>=G.bot)?AIRO:owner(x,y);}
function ownerAtIn(x,y){return G.strip&&(y<G.top||y>=G.bot)?AIRO:ownerAt(x,y);}
// Air that the tile closes in (not joined to the open air above and below) becomes the tile round it. A piece of air is followed through the
// repeat with its true place; one that comes back to a cell it already has at another place goes on for ever (open air), one that does not is shut in.
function stripPockets(){
  const K=G.K,done=new Uint8Array(K),px=new Int32Array(K),py=new Int32Array(K),out=[];
  for(let k0=0;k0<K;k0++){
    if(S.s[k0]!==AIR||done[k0])continue;
    const list=[k0],at=[G.cells[k0]];let open=false;done[k0]=1;px[k0]=at[0][0];py[k0]=at[0][1];
    for(let i=0;i<list.length;i++){
      const x=at[i][0],y=at[i][1];
      for(const [dx,dy] of D){
        const X=x+dx,Y=y+dy,{k}=lookup(X,Y);if(S.s[k]!==AIR)continue;
        if(done[k]){if(px[k]!==X||py[k]!==Y)open=true;continue;}
        done[k]=1;px[k]=X;py[k]=Y;list.push(k);at.push([X,Y]);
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
function stripSync(fromFile){
  if(!G||!S)return;
  if(G.strip&&!stripOn){
    stripOn=true;
    if(typeof spiral!=='undefined'&&spiral.on){spiral.on=false;spiralSync();say('The Curved view is switched off: it is not ready for strips yet.');}
    if(fromFile){stripBack={z:32,x:0,y:0,r:0};return;}
    stripBack={z:val('zoom'),x:panX,y:panY,r:val('rot')};
    panX=panY=0;setSlider('rot',0);setSlider('zoom',stripZoom());
  }else if(!G.strip&&stripOn){
    stripOn=false;const b=stripBack;stripBack=null;
    if(b){panX=b.x;panY=b.y;setSlider('rot',b.r);setSlider('zoom',b.z);}
  }
}
// the zoom that shows about six tiles across the screen (the slider counts the shorter side)
function stripZoom(){
  const cw=cv.clientWidth||innerWidth,ch=cv.clientHeight||innerHeight,k=stretch();
  return Math.max(10,Math.min(90,100*cw*Math.sqrt(k)/(6*Math.min(cw,ch))));
}
// what is said when the tile meets the next row, and when a press lands on a row that is not shown
const STRIP_SAY='The tile stops here: any further and it would touch the next row of the strip.';
const STRIP_HIDDEN='Only one row of the strip is shown. Press on the row you can see.';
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
