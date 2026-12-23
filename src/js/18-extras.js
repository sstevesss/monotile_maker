// ---------- extras ----------
for(const name of Object.keys(THEMES))$('theme').append(new Option(name));
$('theme').onchange=()=>{useTheme($('theme').value);autosave();redraw();};
const pickOne=a=>a[Math.random()*a.length|0];
$('surprise').onclick=()=>{
  stopReplay();
  const before=copy(S);before.view=viewNow();{
    // a fixed-shape kind (every edge a mirror) is only picked with two tiles, where it can be sculpted;
    // kaleidoscopes have one tile only
    const sym=pickOne(GRIDS.flatMap(g=>Object.keys(g.groups).filter(s=>{const k=g.groups[s](g.sizes[0]);return !k.fixed&&!k.strip&&(before.count>1?!k.inner:!k.locked);})));
    $('sym').value=sym;fresh(sizeFor(sym,+$('detail').value),sym,before.count);
    if(!isFree(sym))setSlider('angle',GRID.angle);else setSlider('angle',pickOne([60,75,90]));
    setSlider('stretch',stretchy(sym)?pickOne([1,1,0.7,1.4]):1);syncAngle();
    for(let i=0;i<4;i++){const was=copy(S);if(!mutate(5))load(was);}
  }
  remember(before);
  useTheme($('theme').value=pickOne(Object.keys(THEMES)));setSlider('smooth',pickOne([0,6,14]));refresh();
  say('Here you go. Undo gets your old tile back.',true);
  const b=document.createElement('button');b.id='again';b.textContent='Another';b.title='Make another surprise';b.onclick=()=>$('surprise').click();$('status').append(' ',b);
};
// jelly: the finished picture is bent by a travelling wave, so tiles and drawings stay joined
const still=document.createElement('canvas');let wobbling=0;
function jellyFrame(t){
  if(!$('jelly').checked){wobbling=0;redraw();return;}
  const w=cv.width,h=cv.height,k=window.devicePixelRatio||1,amp=9*k,x=still.getContext('2d');
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
  // wave sideways, then up and down, drawing slightly oversize so no gaps show at the edges
  const mid=jellyFrame.mid||(jellyFrame.mid=document.createElement('canvas'));mid.width=w;mid.height=h;
  const m=mid.getContext('2d');
  for(let y=0;y<h;y+=3)m.drawImage(still,0,y,w,3,Math.sin(y/(55*k)+t/320)*amp-amp,y,w+2*amp,3);
  for(let X=0;X<w;X+=3)ctx.drawImage(mid,X,0,3,h,X,Math.sin(X/(70*k)+t/410)*amp-amp,3,h+2*amp);
  wobbling=requestAnimationFrame(jellyFrame);
}
function startJelly(){
  const h=hover;hover=null;hideLabels=true;draw();hover=h;hideLabels=false;still.width=cv.width;still.height=cv.height;still.getContext('2d').drawImage(cv,0,0);
  if(!wobbling)wobbling=requestAnimationFrame(jellyFrame);
}
function stopJelly(){$('jelly').checked=false;cancelAnimationFrame(wobbling);wobbling=0;letGoCv(still);letGoCv(jellyFrame.mid);redraw();}
$('jelly').onchange=()=>$('jelly').checked?startJelly():stopJelly();
// any other action ends the wobble
document.addEventListener('pointerdown',e=>{
  if(!$('jelly').checked||e.target.closest('label'))return;
  stopJelly();if(e.target===cv)e.stopPropagation(); // the click that stops the wobble does not edit
},true);
for(const type of ['input','keydown'])document.addEventListener(type,e=>{if($('jelly').checked&&e.target.id!=='jelly')stopJelly();},true);
addEventListener('resize',()=>{if($('jelly').checked)stopJelly();});
// The pattern as a width x height picture, placed as on screen (tiles keep their size compared with the shorter
// side, and the view's pan scales with it). blank: outlines on white, tiles a little bigger, for colouring in.
// the two shortest shifts that move the pattern onto itself (the repeat and any plain shift among the copies), made whole
// pixels by changing M slightly
function wholePixels(M){
  const T=[[G.W,0],[0,G.H]];
  for(const op of G.ops)if(op[0]===1&&op[1]===0&&op[2]===0&&op[3]===1&&(op[4]||op[5]))T.push([op[4],op[5]]);
  const px=t=>[M.a*t[0]+M.c*t[1],M.b*t[0]+M.d*t[1]],len=t=>Math.hypot(...px(t));
  T.sort((a,b)=>len(a)-len(b));const t1=T[0];
  const t2=T.find(t=>Math.abs(t1[0]*t[1]-t1[1]*t[0])>1e-9*(len(t1)*len(t)+1));if(!t2)return;
  const p1=px(t1).map(Math.round),p2=px(t2).map(Math.round),det=t1[0]*t2[1]-t2[0]*t1[1];
  // M' [t1 t2] = [p1 p2]
  const i00=t2[1]/det,i01=-t2[0]/det,i10=-t1[1]/det,i11=t1[0]/det;
  M.a=p1[0]*i00+p2[0]*i10;M.c=p1[0]*i01+p2[0]*i11;M.b=p1[1]*i00+p2[1]*i10;M.d=p1[1]*i01+p2[1]*i11;
}
// fresh: draw the strokes copy by copy at full sharpness (saving; previews leave it out, it is slower)
function printCanvas(width,height,blank,fresh,keep){
  // keep (the colouring page's tick, blank only): the drawing on the white tiles, without the bucket fills
  keep=blank&&keep;if(keep)fresh=true;   // (drawn fresh, so the ready pictures of the whole drawing are left alone)
  const c=document.createElement('canvas');c.width=width;c.height=height;
  const f=Math.min(width,height)/Math.min(cv.clientWidth||width,cv.clientHeight||height);
  const m=basis(val('rot')),s=Math.min(width,height)*val('zoom')/100*(blank?0.8:1)/S.N,M={a:m.a*s,b:m.b*s,c:m.c*s,d:m.d*s,s};
  const mid=S.N/2,cy=stripViewY(false,blank);   // (a strip's picture is centred on its row, as on screen; the colouring page without what Fit added)
  M.e=width/2-(cy===mid?(M.a+M.c)*mid:M.a*mid+M.c*cy)+(blank?0:panX*f);M.f=height/2-(cy===mid?(M.b+M.d)*mid:M.b*mid+M.d*cy)+(blank?0:panY*f);
  // drawn fresh: the pattern's smallest shifts are made whole pixels (a change of well under half a pixel per shift), so
  // copies facing the same way look exactly alike and each is drawn once (artFresh)
  if(blank)stripFitPicture(M,width,height);
  if(fresh)wholePixels(M);
  const x=c.getContext('2d');
  if(blank){x.fillStyle='#fff';x.fillRect(0,0,width,height);}
  freshCache=fresh?new Map():null;freshPx=0;
  const all=S.art;if(keep)S.art=all.filter(r=>r.g.k!=='fill');
  try{render(x,M,width,height,1,{lines:blank||$('lines').checked,blank,keep,morph:!blank&&$('morph').checked,fresh});}
  finally{S.art=all;for(const t of freshCache?freshCache.values():[])letGoCv(t);freshCache=null;freshPx=0;letGoCv(freshCv);letGoCv(strokePlane);}
  return c;
}

