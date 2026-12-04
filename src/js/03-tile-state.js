// ---------- tile state ----------
// Every set of matching cells has one base cell in the N x N tile. For base cell k we store
// which species and which copy owns it, so gaps and overlaps are impossible by construction.
// G.cells[k] / G.centres[k]: base cell k and its centre; G.K: how many base cells there are.
let S, G, table, lookup;
function setup(N,sym){
  GRID=gridOf(sym);G=GRID.groups[sym](N);G.N=N;G.sym=sym;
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
  setup(N,sym);$('detail').value=N;
  S={N,sym,count,h:Array.from({length:G.K},()=>I),s:Array.from({length:G.K},(_,k)=>count===2&&G.centres[k][0]>=N/2?1:0),paint:[null,null]};
}
const copy=t=>({N:t.N,sym:t.sym,count:t.count,h:t.h.slice(),s:t.s.slice(),paint:t.paint.slice()});
const load=t=>{S=copy(t);setup(S.N,S.sym);$('sym').value=S.sym;$('species').value=S.count;$('detail').value=S.N;syncAngle();
  if(document.body.classList.contains('one')!==(S.count===1)&&typeof showMode==='function')queueMicrotask(showMode);};
function owner(x,y){const {k,g}=lookup(x,y);return {s:S.s[k],t:comp(g,S.h[k])};}
// the owner of the cell under a point in lattice coordinates
const ownerAt=(px,py)=>GRID.ownerAt(px,py);
const is=(o,t)=>o.s===t.s&&same(o.t,t.t);
// one number per tile copy (species s, map t), faster than text keys. Every group's maps have turning
// parts made of -1, 0 and 1 and whole-number shifts well under a million, so no two copies share a number.
const tileKey=(s,t)=>s+2*((t[0]+1)+3*((t[1]+1)+3*((t[2]+1)+3*(t[3]+1))))+162*((t[4]+1048576)+2097152*(t[5]+1048576));
// give cell (x,y), and every matching cell, to tile "target" as seen from here
function assign(x,y,target){const {k,g}=lookup(x,y);S.s[k]=target.s;S.h[k]=comp(inv(g),target.t);}
// the cells of the central copy of species s
function tilePixels(s){
  const out=[];
  for(let k=0;k<G.K;k++)if(S.s[k]===s){const c=G.centres[k],[x,y]=ap(inv(S.h[k]),c[0],c[1]);out.push(GRID.cellAt(x,y));}
  return out;
}
function components(s){
  const left=new Map(tilePixels(s).map(p=>[p+'',p])),out=[];
  while(left.size){
    const [key,start]=left.entries().next().value;left.delete(key);const c=[start];
    for(let i=0;i<c.length;i++)for(const [dx,dy] of GRID.steps(c[i][0],c[i][1])){const q=(c[i][0]+dx)+','+(c[i][1]+dy),p=left.get(q);if(p){left.delete(q);c.push(p);}}
    out.push(c);
  }
  return out.sort((a,b)=>b.length-a.length);
}
const whole=()=>[...Array(S.count).keys()].every(s=>components(s).length===1);
function tidy(){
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
// Square groups never put a cell beside its own mirror image, so this only matters on the triangle grid.
function mirrorOf(ax,ay,bx,by){const a=lookup(ax,ay),b=lookup(bx,by);
  return a.k===b.k&&Math.sign(a.g[0]*a.g[3]-a.g[1]*a.g[2])!==Math.sign(b.g[0]*b.g[3]-b.g[1]*b.g[2]);}
const changed=a=>a.s.some((v,k)=>v!==S.s[k]||!same(a.h[k],S.h[k]))||a.paint.some((v,i)=>v!==S.paint[i]);

