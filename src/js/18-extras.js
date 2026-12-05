// ---------- extras ----------
for(const name of Object.keys(THEMES))$('theme').append(new Option(name));
$('theme').onchange=()=>{useTheme($('theme').value);autosave();redraw();};
const pickOne=a=>a[Math.random()*a.length|0];
$('surprise').onclick=()=>{
  stopReplay();
  const before=copy(S);{
    // a fixed-shape kind (every edge a mirror) is only picked with two tiles, where it can be sculpted;
    // kaleidoscopes have one tile only
    const sym=pickOne(GRIDS.flatMap(g=>Object.keys(g.groups).filter(s=>{const k=g.groups[s](g.sizes[0]);return before.count>1?!k.inner:!k.locked;})));
    $('sym').value=sym;fresh(sizeFor(sym,+$('detail').value),sym,before.count);
    if(!isFree(sym))setSlider('angle',GRID.angle);else setSlider('angle',pickOne([60,75,90]));
    setSlider('stretch',stretchy(sym)?pickOne([1,1,0.7,1.4]):1);syncAngle();
    for(let i=0;i<4;i++){const was=copy(S);if(!mutate(5))load(was);}
  }
  remember(before);
  useTheme($('theme').value=pickOne(Object.keys(THEMES)));setSlider('smooth',pickOne([0,6,14]));refresh();
  say('Here you go. Press it again for another, or Undo to get your old tile back.');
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
function stopJelly(){$('jelly').checked=false;cancelAnimationFrame(wobbling);wobbling=0;redraw();}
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
function printCanvas(width,height,blank){
  const c=document.createElement('canvas');c.width=width;c.height=height;
  const f=Math.min(width,height)/Math.min(cv.clientWidth||width,cv.clientHeight||height);
  const m=basis(val('rot')),s=Math.min(width,height)*val('zoom')/100*(blank?0.8:1)/S.N,M={a:m.a*s,b:m.b*s,c:m.c*s,d:m.d*s,s};
  M.e=width/2-(M.a+M.c)*S.N/2+(blank?0:panX*f);M.f=height/2-(M.b+M.d)*S.N/2+(blank?0:panY*f);
  const x=c.getContext('2d');
  if(blank){x.fillStyle='#fff';x.fillRect(0,0,width,height);}
  render(x,M,width,height,1,{lines:blank||$('lines').checked,blank,morph:!blank&&$('morph').checked});
  return c;
}

