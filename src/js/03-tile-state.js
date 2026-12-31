// ---------- tile state ----------
// Every set of matching cells has one base cell in the N x N tile. For base cell k we store
// which species and which copy owns it, so gaps and overlaps are impossible by construction.
// G.cells[k] / G.centres[k]: base cell k and its centre; G.K: how many base cells there are.
let S, G, table, lookup;
function setup(N,sym,tall){
  GRID=gridOf(sym);G=GRID.strip?GRID.groups[sym](N,tall||0):GRID.groups[sym](N);G.N=N;G.sym=sym;  // tall: a strip's extra air (02e)
  $('zoom').min=$('zoomN').min=G.strip?3:10;  // (a strip's tile may be many tiles high: it can be seen from further off)
  // the detail menu offers this grid's sizes
  const menu=$('detail');
  if(menu.dataset.grid!==GRID.name){menu.dataset.grid=GRID.name;menu.replaceChildren(...GRID.sizes.map(n=>new Option(n,n)));}
  G.cells=GRID.base(N,G);G.K=G.cells.length;G.centres=G.cells.map(c=>GRID.centre(c[0],c[1]));
  table=new Array(GRID.slots(G.W,G.H));
  for(let k=0;k<G.K;k++)for(const op of G.ops){
    const [px,py]=ap(op,...G.centres[k]),m=Math.floor(px/G.W),n=Math.floor(py/G.H),c=GRID.cellAt(px-m*G.W,py-n*G.H);
    table[GRID.wrap(c[0],c[1],G.W,G.H)[2]]={k,g:comp([1,0,0,1,-m*G.W,-n*G.H],op)};
  }
  lookup=GRID.lookupFor(G.W,G.H,table);
}
function fresh(N,sym,count){
  if(isFixedSym(sym)){count=FIXED.countOf(sym);N=FIXED.pOf(sym);}else count=count>2?1:count;  // exact shapes (02d): a fixed pattern always has all its shapes, one species each, and its own size; leaving one gives a plain tile
  if(count>1){const g=gridOf(sym).groups[sym](N);if(g.plain)sym=g.plain;}// kaleidoscopes have one tile only
  if(gridOf(sym).strip)count=1;  // a strip has one tile (02e)
  setup(N,sym);$('detail').value=N;
  S={N,sym,count,tall:0,h:Array.from({length:G.K},()=>I),s:Array.from({length:G.K},(_,k)=>G.fixed?k:count===2&&G.centres[k][0]>=N/2?1:0),paint:[null,null],art:NOART,layers:LAYER1,old:OLD1,groups:NOGROUPS};
  const shape=GRID.start&&GRID.start(G);if(shape)startTile(shape);
  if(G.strip)for(let k=0;k<G.K;k++)if(G.centres[k][1]>=N)S.s[k]=AIR;  // the upper half of the repeat is air (02e)
  pristine=copy(S);
}
// the tile as fresh() made it, so we can tell whether there is work to lose before replacing it
let pristine=null;
const edited=()=>!pristine||pristine.N!==S.N||pristine.sym!==S.sym||pristine.count!==S.count||pristine.tall!==S.tall||changed(pristine);
// Lay the first tile out as the grid's starting shape: every cell whose centre lies inside belongs to the
// central copy. Of all its copies (turned, mirrored, moved by whole repeats), the one whose middle is nearest
// the middle of the view is used. Two tiles split it along the grid line nearest its middle, so both halves
// have straight edges (a shape may give its own line, `half`, when the middle one would leave a cell on its own). If the shape does not fit, the start is unchanged.
function startTile({box:[u0,u1,v0,v1],inside,half}){
  const pts=[],met=new Set();  // met: a grid whose cells overlap several units (the fine grid) lists a cell more than once
  for(let uy=v0;uy<v1;uy++)for(let ux=u0;ux<u1;ux++)for(const c of GRID.inUnit(ux,uy)){const p=GRID.centre(c[0],c[1]);if(inside(p[0],p[1])&&!met.has(c[0]*65536+c[1])){met.add(c[0]*65536+c[1]);pts.push(p);}}
  if(pts.length!==G.K)return;
  const mid=pts.reduce((m,p)=>[m[0]+p[0]/G.K,m[1]+p[1]/G.K],[0,0]),want=S.N/2,b=basis(0);
  let best=null,bestD=Infinity;
  for(const op of G.ops){const c=ap(op,mid[0],mid[1]),m0=Math.round((want-c[0])/G.W),n0=Math.round((want-c[1])/G.H);
    for(let m=m0-1;m<=m0+1;m++)for(let n=n0-1;n<=n0+1;n++){const dx=c[0]+m*G.W-want,dy=c[1]+n*G.H-want,X=b.a*dx+b.c*dy,Y=b.b*dx+b.d*dy,d=X*X+Y*Y;
      if(d<bestD-1e-9){bestD=d;best=comp([1,0,0,1,m*G.W,n*G.H],op);}}}
  const split=Math.round(pts.map(p=>p[0]).sort((a,b)=>a-b)[G.K>>1]),got=pts.map(p=>{const q=GRID.cellAt(...ap(best,p[0],p[1]));return lookup(q[0],q[1]);});
  if(new Set(got.map(o=>o.k)).size!==G.K)return;
  got.forEach(({k,g},i)=>{S.h[k]=inv(g);S.s[k]=S.count===2&&(half?half(pts[i][0],pts[i][1]):pts[i][0]>=split)?1:0;});
}
// Which design a state belongs to, for My designs (30, galleryDocSync): a change of kind starts another one, and Undo,
// Redo and going back bring the number back. A symbol, so no saved file, signature or JSON ever holds it.
const DOC=Symbol('design');
const copy=t=>({[DOC]:t[DOC],N:t.N,sym:t.sym,count:t.count,tall:t.tall||0,h:t.h.slice(),s:t.s.slice(),paint:t.paint.slice(),art:t.art||NOART,curve:t.curve||null,layers:layersOf(t),old:oldOf(t),groups:groupsOf(t)});
const load=t=>{S=copy(t);if(!G||G.N!==S.N||G.sym!==S.sym||G.strip&&G.tall!==S.tall)setup(S.N,S.sym,S.tall);  // (the grid depends on nothing else)
  $('sym').value=S.sym;$('species').value=S.count;$('detail').value=S.N;syncAngle();
  if(document.body.classList.contains('one')!==(S.count===1))queueMicrotask(showMode);};
function owner(x,y){const {k,g}=lookup(x,y),s=S.s[k];return s===AIR?AIRO:{s,t:comp(g,S.h[k])};}   // (air, 02e: one shared answer)
// the owner of the cell under a point in lattice coordinates
const ownerAt=(px,py)=>GRID.ownerAt(px,py);
const is=(o,t)=>o.s===t.s&&same(o.t,t.t);
// one number per tile copy (species s, map t), faster than text keys. Every group's maps have turning
// parts made of -1, 0 and 1 and whole-number shifts well under a million, so no two copies share a number.
// Room for 16 kinds (the exact shapes, 02d, have six): s < 16, the turning part (81 values) times 16, the shifts times 1296.
// Largest value: 15 + 16*80 + 1296*(2097151 + 2097152*2097151) = 5.7e15, under 2^53 = 9.007e15.
const tileKey=(s,t)=>s+16*((t[0]+1)+3*((t[1]+1)+3*((t[2]+1)+3*(t[3]+1))))+1296*((t[4]+1048576)+2097152*(t[5]+1048576));
// give cell (x,y), and every matching cell, to tile "target" as seen from here
function assign(x,y,target){const {k,g}=lookup(x,y);S.s[k]=target.s;S.h[k]=target.s===AIR?I:comp(inv(g),target.t);}
// the cells of the central copy of species s
function tilePixels(s){
  const out=[];
  for(let k=0;k<G.K;k++)if(S.s[k]===s){const c=G.centres[k],[x,y]=ap(inv(S.h[k]),c[0],c[1]);out.push(GRID.cellAt(x,y));}
  return out;
}
function components(s){
  // same order of work as a Map of the cells (first cell not yet taken starts a part; neighbours in GRID.steps order),
  // but with a flat array over the tile's bounding box: no hashing of big numbers, which was most of the time at Fine
  const px=tilePixels(s),n=px.length,out=[];
  if(!n)return out;
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  for(let i=0;i<n;i++){const p=px[i];if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
  const w=x1-x0+1,h=y1-y0+1,at=new Int32Array(w*h);     // position in px plus 1; 0 = no cell / already taken
  for(let i=0;i<n;i++){const j=(px[i][1]-y0)*w+px[i][0]-x0;if(!at[j])at[j]=i+1;}
  let first=0;
  for(;;){
    while(first<n&&!at[(px[first][1]-y0)*w+px[first][0]-x0])first++;
    if(first>=n)break;
    const start=px[first];at[(start[1]-y0)*w+start[0]-x0]=0;const c=[start];
    for(let i=0;i<c.length;i++){const cx=c[i][0],cy=c[i][1],st=GRID.steps(cx,cy);
      for(let k=0;k<st.length;k++){const X=cx+st[k][0]-x0,Y=cy+st[k][1]-y0;
        if(X<0||X>=w||Y<0||Y>=h)continue;const j=Y*w+X,a=at[j];if(a){at[j]=0;c.push(px[a-1]);}}}
    out.push(c);
  }
  return out.sort((a,b)=>b.length-a.length);
}
// Kinds of repeat whose every edge is a mirror (pmm, p3m1): with one tile its shape cannot change ("locked").
const isLocked=()=>!!(G&&G.locked)&&(S.count===1||!!G.fixed);  // a fixed pattern (exact shapes prototype, 02d) is locked whatever the count
const cantReshape=()=>G.fixed?"These tiles can't be reshaped: their shapes are fixed. Paint them.":"This tile can't be reshaped: its edges are all mirrors. Paint it, or pick it in Two tiles to sculpt.";
const lockText=()=>G.fixed?"This tile's shape is fixed (exact straight sides), so it can't be reshaped. Paint it: the paint switch (Inside, Flow, Matching, Spin) says where a stroke goes.":G.inner?"Every edge of this tile is a mirror, so its shape can't change. Paint it: what you paint is mirrored inside it too, like a kaleidoscope."
  :"Every edge of this tile is a mirror, so its shape can't change. Paint it, or switch to Two tiles to split it into two shapes you can sculpt.";
const lockedSay=()=>{if(!isLocked())return false;say(lockText());return true;};
// Kaleidoscopes (p4m, p6m): paint is mirrored inside the tile too. G.inner holds those maps for the starting tile;
// the tile may lie anywhere in the pattern (it is the copy that started nearest the middle, or what a file says),
// so they are moved onto it: g is the map that takes the starting tile onto the tile, found from its middle.
let innerFor=null,innerG=null,innerList=[I],innerSegs=[],innerC=[0,0];  // innerC: the centre the inner mirrors meet at, in the tile's own frame
function innerMaps(){
  if(!G.inner||S.count!==1)return [I];
  if(innerFor===S.h&&innerG===G)return innerList;
  const px=tilePixels(0),c=[0,0];for(const p of px){const q=GRID.centre(...p);c[0]+=q[0]/px.length;c[1]+=q[1]/px.length;}
  let g=I;
  for(const op of G.ops){const q=ap(op,...G.innerAt),m=Math.round((c[0]-q[0])/G.W),n=Math.round((c[1]-q[1])/G.H);
    if(Math.abs(q[0]+m*G.W-c[0])+Math.abs(q[1]+n*G.H-c[1])<1e-6){g=comp([1,0,0,1,m*G.W,n*G.H],op);break;}}
  innerFor=S.h;innerG=G;innerList=G.inner.map(J=>comp(g,comp(J,inv(g))));
  innerSegs=G.innerLines.map(l=>l.map(p=>ap(g,...p)));innerC=ap(g,...G.innerAt);return innerList;
}
// Minimum tile size. With more than one tile, an edit could squeeze a tile down to nothing. Every tile always
// keeps at least one cell; with the switch "Keep every tile at least brush-sized" (#minSize) it keeps at least the
// area of a small brush (size MIN_BRUSH). Counts cells per tile from S.s, so it works for any number of tiles.
const MIN_BRUSH=3;
const minOn=()=>S.count>1&&$('minSize').checked;
const minCells=()=>minOn()?Math.ceil(Math.PI*(MIN_BRUSH-0.5)**2/GRID.cellArea):1;
function tileSizes(){const n=new Array(S.count).fill(0);for(const v of S.s)if(v<S.count)n[v]++;return n;}
// is a tile below the least size? A tile that was already smaller (sizes "before") only may not shrink further.
function tooSmall(least=minCells(),before=null){const n=tileSizes();return n.some((c,t)=>c<(before?Math.min(least,before[t]):least));}
const MIN_SAY='Each tile keeps at least the area of a small brush. Switch off "Keep every tile at least brush-sized" (Sculpt) to go smaller.';
const whole=()=>[...Array(S.count).keys()].every(s=>components(s).length===1);
function tidy(){
  if(G.strip)stripFill();  // air the tile has closed in becomes tile (02e)
  for(let pass=0;pass<40;pass++){
    if(whole())return true;
    for(let s=0;s<S.count;s++)for(const c of components(s).slice(1))for(const [x,y] of c){
      const me={s,t:I};if(!is(owner(x,y),me))continue;
      for(const [dx,dy] of GRID.steps(x,y)){if(mirrorOf(x,y,x+dx,y+dy))continue;const o=owner(x+dx,y+dy);if(!is(o,me)){assign(x,y,o);break;}}
    }
  }
  return whole();
}
// is cell b the mirror image of cell a? Handing a cell to its own mirror image across a mirror line does
// nothing useful (the mirror hands the matching cell straight back), so tidying and the brush skip it.
// Every group with mirrors (p31m, pm, cm, pmg...) puts cells beside their own mirror image.
function mirrorOf(ax,ay,bx,by){const a=lookup(ax,ay),b=lookup(bx,by);
  return a.k===b.k&&Math.sign(a.g[0]*a.g[3]-a.g[1]*a.g[2])!==Math.sign(b.g[0]*b.g[3]-b.g[1]*b.g[2]);}
const changed=a=>(a.curve||null)!==(S.curve||null)||a.s.some((v,k)=>v!==S.s[k]||!same(a.h[k],S.h[k]))||a.paint.some((v,i)=>v!==S.paint[i])||(a.art||NOART)!==(S.art||NOART)||layersOf(a)!==layersOf(S)||oldOf(a)!==oldOf(S)||groupsOf(a)!==groupsOf(S);

