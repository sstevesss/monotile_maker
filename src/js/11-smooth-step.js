// ---------- smooth step ----------
// Each pixel joins whichever tile holds most of the area around it. The same rule applies
// to every copy, so the result still tiles.
function soften(){
  const orig=copy(S);stripRoom();   // (strips: air round the tile first; orig is what Undo and a refusal go back to)
  const m=basis(0),ku=GRID.kernel||1,near=GRID.types.map(t=>GRID.near(m,2.5*ku,4*ku,t).map(([x,y,d])=>[x,y,Math.exp(-d*d/(4*ku*ku))]));
  const before=copy(S),h=S.h.slice(),sp=S.s.slice();
  // Each cell is looked at by about 40 neighbours, so its owner is worked out once and remembered, in a
  // flat list over the box around the tile's cells. Votes are kept in small lists in the order they first
  // appear, so ties resolve as they always did.
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(let k=0;k<G.K;k++){const [x,y]=G.strip?stripPlace(k):G.cells[k];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  const pad=GRID.pad||12,bx=x0-pad,by=y0-pad,bw=x1-x0+1+2*pad,bh=y1-y0+1+2*pad,seen=new Array(bw*bh),keys=[],ws=[],os=[];
  const span=G.strip?stripSpan():null;   // (strips: air far from the tile stays air)
  for(let k=0;k<G.K;k++){
    if(span&&S.s[k]===AIR){const y=stripPlace(k)[1];if(y<span[0]-pad||y>span[1]+pad)continue;}
    const [x,y]=G.strip?stripPlace(k):G.cells[k],mine=G.strip?tileKey(...(o=>[o.s,o.t])(ownerIn(x,y))):tileKey(S.s[k],S.h[k]),list=near[GRID.type(x,y)];keys.length=ws.length=os.length=0;
    for(let n=0;n<list.length;n++){
      const nx=x+list[n][0],ny=y+list[n][1],w=list[n][2],at=(ny-by)*bw+(nx-bx);let e=seen[at];
      if(!e){const o=ownerIn(nx,ny);e={o,key:tileKey(o.s,o.t)};seen[at]=e;}
      const j=keys.indexOf(e.key);if(j<0){keys.push(e.key);ws.push(w);os.push(e.o);}else ws[j]+=w;
    }
    const j=keys.indexOf(mine);let best=j,top=j<0?0:ws[j]+1e-9;
    for(let i=0;i<keys.length;i++)if(ws[i]>top){best=i;top=ws[i];}
    h[k]=G.strip?(os[best].s===AIR?I.slice():comp(inv(lookup(x,y).g),os[best].t)):os[best].t.slice();sp[k]=os[best].s;
  }
  S.h=h;S.s=sp;
  if($('one').checked&&!tidy()){load(orig);say('Smoothing would have torn the tile, so nothing changed.');return;}
  if(G.strip&&stripTouch()){load(orig);say('Smoothing would have made the tile taller than this strip can go, so nothing changed.');return;}
  if(!changed(before)){load(orig);say('This is as smooth as a step can make it.');return;}
  if(minOn()){const now=S;S=before;const was=tileSizes();S=now;
    if(tooSmall(minCells(),was)){load(orig);say('Smoothing would have made a tile smaller than a small brush, so nothing changed. '+MIN_SAY.split('. ')[1]);return;}}
  cache=null;morphPaint(before);stripShrink();
  say('');remember(orig);refresh();
}

