// ---------- smooth step ----------
// Each pixel joins whichever tile holds most of the area around it. The same rule applies
// to every copy, so the result still tiles.
function soften(){
  const m=basis(0),near=[];
  for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const d=dist(m,x,y);if(d<=2.5)near.push([x,y,Math.exp(-d*d/4)]);}
  const before=copy(S),h=S.h.slice(),sp=S.s.slice();
  for(let k=0;k<S.N*S.N;k++){
    const x=k%S.N,y=k/S.N|0,votes=new Map(),mine=S.s[k]+':'+S.h[k];
    for(const [dx,dy,w] of near){const o=owner(x+dx,y+dy),key=o.s+':'+o.t,v=votes.get(key)||{o,w:0};v.w+=w;votes.set(key,v);}
    let best=votes.get(mine),top=best?best.w+1e-9:0;
    for(const v of votes.values())if(v.w>top){best=v;top=v.w;}
    h[k]=best.o.t;sp[k]=best.o.s;
  }
  S.h=h;S.s=sp;
  if($('one').checked&&!tidy()){load(before);say('Smoothing would have torn the tile, so nothing changed.');return;}
  if(!changed(before)){say('This is as smooth as a step can make it.');return;}
  cache=null;morphPaint(before);
  say('');remember(before);refresh();if(target){moves++;report();}
}

