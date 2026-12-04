// ---------- tile state ----------
// Every set of matching pixels has one base pixel in the N x N square. For base pixel k we store
// which species and which copy owns it, so gaps and overlaps are impossible by construction.
let S, G, table;
function setup(N,sym){
  G=GROUPS[sym](N);G.N=N;G.sym=sym;
  table=new Array(G.W*G.H);
  for(let k=0;k<N*N;k++)for(const op of G.ops){
    const [px,py]=ap(op,k%N+0.5,(k/N|0)+0.5),m=Math.floor(px/G.W),n=Math.floor(py/G.H);
    table[(py-n*G.H-0.5)*G.W+(px-m*G.W-0.5)]={k,g:comp([1,0,0,1,-m*G.W,-n*G.H],op)};
  }
}
function fresh(N,sym,count){
  setup(N,sym);
  S={N,sym,count,h:Array.from({length:N*N},()=>I),s:Array.from({length:N*N},(_,k)=>count===2&&k%N>=N/2?1:0),paint:[null,null]};
}
const copy=t=>({N:t.N,sym:t.sym,count:t.count,h:t.h.slice(),s:t.s.slice(),paint:t.paint.slice()});
const load=t=>{S=copy(t);setup(S.N,S.sym);$('sym').value=S.sym;$('species').value=S.count;$('detail').value=S.N;syncAngle();
  if(document.body.classList.contains('one')!==(S.count===1)&&typeof showMode==='function')queueMicrotask(showMode);};
function lookup(x,y){
  const m=Math.floor(x/G.W),n=Math.floor(y/G.H),e=table[(y-n*G.H)*G.W+(x-m*G.W)];
  return {k:e.k,g:comp([1,0,0,1,m*G.W,n*G.H],e.g)};
}
function owner(x,y){const {k,g}=lookup(x,y);return {s:S.s[k],t:comp(g,S.h[k])};}
const is=(o,t)=>o.s===t.s&&same(o.t,t.t);
// give pixel (x,y), and every matching pixel, to tile "target" as seen from here
function assign(x,y,target){const {k,g}=lookup(x,y);S.s[k]=target.s;S.h[k]=comp(inv(g),target.t);}
// the pixels of the central copy of species s
function tilePixels(s){
  const out=[];
  for(let k=0;k<S.N*S.N;k++)if(S.s[k]===s){const [x,y]=ap(inv(S.h[k]),k%S.N+0.5,(k/S.N|0)+0.5);out.push([x-0.5,y-0.5]);}
  return out;
}
const D=[[1,0],[-1,0],[0,1],[0,-1]];
function components(s){
  const left=new Map(tilePixels(s).map(p=>[p+'',p])),out=[];
  while(left.size){
    const [key,start]=left.entries().next().value;left.delete(key);const c=[start];
    for(let i=0;i<c.length;i++)for(const [dx,dy] of D){const q=(c[i][0]+dx)+','+(c[i][1]+dy),p=left.get(q);if(p){left.delete(q);c.push(p);}}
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
      for(const [dx,dy] of D){const o=owner(x+dx,y+dy);if(!is(o,me)){assign(x,y,o);break;}}
    }
  }
  return whole();
}
const changed=a=>a.s.some((v,k)=>v!==S.s[k]||!same(a.h[k],S.h[k]))||a.paint.some((v,i)=>v!==S.paint[i]);

