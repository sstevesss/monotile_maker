// ---------- smooth step ----------
// Each pixel joins whichever tile holds most of the area around it. The same rule applies
// to every copy, so the result still tiles.
// Two tiles: left to that rule alone, the bigger tile eats the smaller one a little at every step. So both keep their size: the
// cells are ranked by how much more of their surroundings the second tile holds than the first, and the second tile gets as many
// from the top of the list as it had. (The idea of keeping areas while smoothing by votes: Jacobs, Merkurjev and Esedoglu,
// Auction dynamics, J. Comput. Phys. 354, 2018; with only two tiles it comes down to this ranking.)
function soften(){
  const orig=copy(S);stripRoom();   // (strips: air round the tile first; orig is what Undo and a refusal go back to)
  const m=basis(0),ku=GRID.kernel||1,near=GRID.types.map(t=>GRID.near(m,2.5*ku,4*ku,t).map(([x,y,d])=>[x,y,Math.exp(-d*d/(4*ku*ku))]));
  const before=copy(S),h=S.h.slice(),sp=S.s.slice();
  // Each cell is looked at by about 40 neighbours, so its owner is worked out once and remembered, in a
  // flat list over the box around the tile's cells. Votes are kept in small lists in the order they first
  // appear, so ties resolve as they always did.
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(let k=0;k<G.K;k++){const [x,y]=G.strip?stripPlace(k):G.cells[k];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const pad=GRID.pad||12,bx=x0-pad,by=y0-pad,bw=x1-x0+1+2*pad,bh=y1-y0+1+2*pad,seen=new Array(bw*bh),keys=[],ws=[],os=[],pair=S.count===2;
  const lean=pair?new Float64Array(G.K):null,first=[],second=[];   // (pairs: how far each cell leans to the second tile, and its best copy of each)
  const span=G.strip?stripSpan():null;   // (strips: air far from the tile stays air)
  for(let k=0;k<G.K;k++){
    if(span&&S.s[k]===AIR){const y=stripPlace(k)[1];if(y<span[0]-pad||y>span[1]+pad)continue;}
    const [x,y]=G.strip?stripPlace(k):G.cells[k],mine=G.strip?tileKey(...(o=>[o.s,o.t])(ownerIn(x,y))):tileKey(S.s[k],S.h[k]),list=near[GRID.type(x,y)];keys.length=ws.length=os.length=0;
    for(let n=0;n<list.length;n++){
      const nx=x+list[n][0],ny=y+list[n][1],w=list[n][2],at=(ny-by)*bw+(nx-bx);let e=seen[at];
      if(!e){const o=ownerIn(nx,ny);e={o,key:tileKey(o.s,o.t)};seen[at]=e;}
      const j=keys.indexOf(e.key);if(j<0){keys.push(e.key);ws.push(w);os.push(e.o);}else ws[j]+=w;
    }
    if(pair){
      let a=-1,b=-1;
      for(let i=0;i<keys.length;i++){if(keys[i]===mine)ws[i]+=1e-9;if(os[i].s===0){if(a<0||ws[i]>ws[a])a=i;}else if(b<0||ws[i]>ws[b])b=i;}
      lean[k]=(b<0?0:ws[b])-(a<0?0:ws[a]);first[k]=a<0?null:os[a].t;second[k]=b<0?null:os[b].t;continue;
    }
    const j=keys.indexOf(mine);let best=j,top=j<0?0:ws[j]+1e-9;
    for(let i=0;i<keys.length;i++)if(ws[i]>top){best=i;top=ws[i];}
    h[k]=G.strip?(os[best].s===AIR?I.slice():comp(inv(lookup(x,y).g),os[best].t)):os[best].t.slice();sp[k]=os[best].s;
  }
  if(!pair){S.h=h;S.s=sp;}
  if(!(pair?softenPair(orig,lean,[first,second]):!$('one').checked||tidy())){load(orig);say('Smoothing would have torn the tile, so nothing changed.');return;}
  if(G.strip&&stripTouch()){load(orig);say('Smoothing would have made the tile taller than this strip can go, so nothing changed.');return;}
  // the drawn line may still show the cells' steps (Smooth edges set low): the press turns it up too, in the same Undo step
  const steps=val('smooth')<smoothNew(),turnUp=()=>{orig.view={smooth:val('smooth')};setSlider('smooth',smoothNew());};
  if(!changed(before)){load(orig);if(!steps){say('This is as smooth as it gets.');return;}
    turnUp();cache=null;fillsFollow(orig);remember(orig);refresh();say('Smooth edges turned up, so the steps no longer show. Undo brings them back.');return;}
  if(minOn()){const now=S;S=before;const was=tileSizes();S=now;
    if(tooSmall(minCells(),was)){load(orig);say('Smoothing would have made a tile smaller than a small brush, so nothing changed. '+MIN_SAY.split('. ')[1]);return;}}
  cache=null;const carry=morphPaint(before);if(steps)turnUp();cache=null;fillsFollow(before,carry);stripShrink();
  say(steps?'Smoother, and Smooth edges turned up. Undo brings both back.':'');remember(orig);refresh();
}
// Hand out the cells of a pair by rank (see above). Tidying up loose bits can move a few cells across, so the number asked for is
// corrected a few times. Where a step cuts a narrow neck, tidying would hand everything beyond it to the other tile: then the neck
// is held as it was and the step is tried again. False if no try leaves both tiles whole and (all but) their size.
function softenPair(orig,lean,best){
  const K=G.K,had=orig.s.reduce((n,v)=>n+v,0),tidies=$('one').checked;let keep=null,off=Infinity;
  for(let hold=0;hold<12&&off;hold++){
    const order=Float64Array.from(lean).sort();let ask=had,neck=null;
    for(let go=0;go<5&&off;go++){
      if(ask<1||ask>=K)break;
      const cut=order[K-ask];let room=ask;const s=new Array(K).fill(0),h=new Array(K);
      for(let k=0;k<K;k++)if(lean[k]>cut){s[k]=1;room--;}
      for(const now of [1,0])for(let k=0;k<K&&room;k++)if(lean[k]===cut&&!s[k]&&orig.s[k]===now){s[k]=1;room--;}   // (equal: who has the cell keeps it)
      for(let k=0;k<K;k++)h[k]=(best[s[k]][k]||orig.h[k]).slice();
      S.s=s;S.h=h;if(tidies&&!neck)neck=cutNecks(orig);
      if(tidies&&!tidy())break;
      const gap=had-tileSizes()[1];if(Math.abs(gap)<off){off=Math.abs(gap);keep=[S.s,S.h];}
      ask+=gap;
    }
    if(!off||!neck||!neck.size)break;
    for(const k of neck){lean[k]=orig.s[k]?1e9:-1e9;best[orig.s[k]][k]=orig.h[k];}
  }
  if(!keep||off>K/100)return false;
  [S.s,S.h]=keep;return true;
}
// the cells this step took from a tile right beside a bit that came loose from it
function cutNecks(orig){
  const out=new Set();
  for(let s=0;s<S.count;s++)for(const c of components(s).slice(1))for(const [x,y] of c)for(const [dx,dy] of GRID.steps(x,y)){
    const l=lookup(x+dx,y+dy),k=l.k;if(orig.s[k]===s&&same(comp(l.g,orig.h[k]),I)&&!(S.s[k]===s&&same(S.h[k],orig.h[k])))out.add(k);}
  return out;
}
