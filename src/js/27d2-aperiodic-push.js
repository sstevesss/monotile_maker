  // ---------- aperiodic: Push, shaping an edge on the pattern itself (R1 batch 5) ----------
  // (still inside the aperiodic closure, which 27a opens and 27g closes)
  // With Push in hand the side under the pointer lights up with its dots. Dragging a dot, or the line between dots (which puts
  // a dot there), reshapes that kind of side on every tile, with the same limits as the edge editor (moveDot, showFence).
  // Dragging inside a tile moves the pattern. The lit side is drawn on its own canvas (#acOver), so pointing repaints no tiles.
  const ov=$('acOver'),o2=ov.getContext('2d');
  let over=null;   // the lit side: {q tile, i side, f frame, tiling}
  const canShape=()=>D.tiling!=='hat'&&D.tiling!=='bee';
  // side i of tile shape k: which curve it follows, and its ends in the order that curve runs (see the outlines in 27a)
  function sideFrame(k,i){
    const x=shape[k],n=x.corners.length,P=x.def[x.corners[i]],Q=x.def[x.corners[(i+1)%n]],pair=PAIRS[D.tiling];
    const [which,back]=pair?pair.arrows[k][i]:['',D.tiling==='ab'?AB_ARROWS[k][i]:i%2];
    return back?{which,P:Q,Q:P}:{which,P,Q};
  }
  // between the tile's own units and the side's (0,0) to (1,0)
  const toSide=({P,Q},p)=>{const dx=Q[0]-P[0],dy=Q[1]-P[1],a=p[0]-P[0],b=p[1]-P[1],l=dx*dx+dy*dy;return [(a*dx+b*dy)/l,(b*dx-a*dy)/l];};
  const fromSide=({P,Q},[x,y])=>{const dx=Q[0]-P[0],dy=Q[1]-P[1];return [P[0]+x*dx-y*dy,P[1]+x*dy+y*dx];};
  const sideAtScreen=(h,at)=>toSide(h.f,apT(invert(h.q.t),toWorld(at)));
  const onScreen=(h,m=view(acv.clientWidth,acv.clientHeight).m)=>p=>apT(m,apT(h.q.t,fromSide(h.f,p)));
  const sideEdge=h=>h.f.which?D[PAIRS[D.tiling].store][h.f.which]:E();
  // the side within reach (screen pixels) of a place on screen; tiny when tiles are too small to aim at one
  function edgeAt(at,reach){
    if(!canShape())return null;
    const hit=tileAt(toWorld(at));if(!hit)return null;
    const {s}=view(acv.clientWidth,acv.clientHeight),x=shape[hit.q.k],n=x.def.length,[px,py]=hit.p;let best=1e18,at_=0;
    for(let j=0;j<n;j++){
      const A=x.def[j],B=x.def[(j+1)%n],dx=B[0]-A[0],dy=B[1]-A[1],t=Math.max(0,Math.min(1,((px-A[0])*dx+(py-A[1])*dy)/(dx*dx+dy*dy||1)));
      const d=(px-A[0]-t*dx)**2+(py-A[1]-t*dy)**2;if(d<best){best=d;at_=j;}
    }
    if(Math.sqrt(best)*s>reach)return null;
    let i=0;while(i+1<x.corners.length&&x.corners[i+1]<=at_)i++;
    const f=sideFrame(hit.q.k,i);
    const len=Math.hypot(f.Q[0]-f.P[0],f.Q[1]-f.P[1]);
    return {q:hit.q,i,f,len,tiling:D.tiling,tiny:len*s<18};
  }
  function dotNear(h,at,reach){
    const scr=onScreen(h);let best=Math.min(reach,Math.max(7,0.3*h.len*view(acv.clientWidth,acv.clientHeight).s)),i=-1;
    sideEdge(h).pts.forEach((p,j)=>{const q=scr(p),d=Math.hypot(q[0]-at[0],q[1]-at[1]);if(d<best){best=d;i=j;}});
    return i;
  }
  function drawOver(){
    const w=acv.clientWidth,h=acv.clientHeight,k=window.devicePixelRatio||1;if(!w||!h)return;
    if(ov.width!==Math.round(w*k)||ov.height!==Math.round(h*k)){ov.width=Math.round(w*k);ov.height=Math.round(h*k);}
    else{o2.setTransform(1,0,0,1,0,0);o2.clearRect(0,0,ov.width,ov.height);}
    if(over&&over.tiling!==D.tiling)over=null;
    if(!over||over.tiny||tool!=='push')return;
    o2.setTransform(k,0,0,k,0,0);o2.lineCap=o2.lineJoin='round';
    const scr=onScreen(over),line=pts=>{o2.beginPath();pts.forEach((p,i)=>i?o2.lineTo(...scr(p)):o2.moveTo(...scr(p)));};
    // how far the held dot can go
    if(fence&&act&&act.kind==='edge'){line([...fence,fence[0]]);o2.setLineDash([6,5]);o2.lineWidth=4;o2.strokeStyle='rgba(255,255,255,.7)';o2.stroke();o2.lineWidth=2;o2.strokeStyle='rgb(225,70,70)';o2.stroke();o2.setLineDash([]);}
    const e_=sideEdge(over),r=Math.max(3.5,Math.min(7,0.1*over.len*view(w,h).s));   // small tiles get small dots
    line(curve(e_));o2.lineWidth=r+1;o2.strokeStyle='rgba(255,255,255,.85)';o2.stroke();o2.lineWidth=r/2;o2.strokeStyle='#2e5eaa';o2.stroke();
    e_.pts.forEach((p,i)=>{o2.beginPath();o2.arc(...scr(p),r,0,7);o2.fillStyle=i===picked&&(!over.f.which||over.f.which===D.which)?'#e76f51':'#2e5eaa';o2.strokeStyle='#fff';o2.lineWidth=r/3;o2.fill();o2.stroke();});
  }
  // the mouse or pen pointing, with nothing pressed
  function edgeHover(at){
    const h=edgeAt(at,13),same=h&&over&&h.q===over.q&&h.i===over.i&&h.tiny===over.tiny;
    if(!same&&(h||over)){over=h;drawOver();}
    acv.style.cursor=h&&!h.tiny?'pointer':'grab';
  }
  function edgeDown(ev){
    const at=where(ev),big=ev.pointerType==='touch',h=edgeAt(at,big?24:13);
    if(!h)return false;
    if(h.tiny){say('Zoom in to shape an edge.');return false;}
    // the kind of side pressed is the one the edge editor and the buttons work on (not a step to undo)
    if(h.f.which&&h.f.which!==D.which)D={...D,which:h.f.which};
    over=h;picked=dotNear(h,at,big?26:15);
    act={kind:'edge',was:text(),from:D,h,at,i:picked,moved:false,slop:big?8:4};
    panel();drawEdge();drawOver();return true;
  }
  // a new dot where the line was pressed (with eight there already, or no room, the nearest one is used)
  function dotOnLine(p){
    const {pts,smooth}=E(),c=curve(E());let at=2,best=1e9;
    for(let j=2;j<c.length-2;j++){const d=Math.hypot(c[j][0]-p[0],c[j][1]-p[1]);if(d<best){best=d;at=j;}}
    // close to a corner a curved line would loop back on itself: step towards the middle until it does not
    const per=smooth?12:6,mid=c.length>>1,dir=at<mid?1:-1;
    if(pts.length<8)for(let j=at;(mid-j)*dir>=0;j+=dir){
      const i=Math.floor(j/per),next=withE(D,{pts:[...pts.slice(0,i),c[j],...pts.slice(i)],smooth});
      if(fits(next)){D=next;return i;}
    }
    let near=-1;best=1e9;pts.forEach((q,j)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<best){best=d;near=j;}});return near;
  }
  function edgeMove(ev){
    const at=where(ev);
    if(!act.moved){
      if(Math.hypot(at[0]-act.at[0],at[1]-act.at[1])<act.slop)return;
      act.moved=true;const p=sideAtScreen(act.h,act.at);
      if(act.i<0)act.i=dotOnLine(p);
      if(act.i>=0){const d=E().pts[act.i];act.off=[d[0]-p[0],d[1]-p[1]];picked=act.i;showFence(act.i);fadeUi(true);}
    }
    if(act.i<0)return;
    const p=sideAtScreen(act.h,at);moveDot(act.i,p[0]+act.off[0],p[1]+act.off[1]);
  }
  function edgeUp(){const {moved,was}=act;act=null;if(moved){fadeUi(false);hideFence();remember(was);panel();keep();}drawOver();}
  // a second finger, or the quick wheel: as if the edge was never touched
  function edgeDrop(){const a=act;act=null;fadeUi(false);D=a.from;picked=-1;hideFence();changed();}
  acv.addEventListener('pointerleave',()=>{if(over&&!act){over=null;drawOver();}});
  acv.ondblclick=ev=>{if(tool!=='push')return;const at=where(ev),h=edgeAt(at,24),i=h&&!h.tiny?dotNear(h,at,18):-1;if(i>=0)remove(i);};
  acv.addEventListener('mousedown',ev=>{if(ev.button===1)ev.preventDefault();}); // no auto-scroll on middle click
  // keys of what is being edited: Space moves the view, Delete takes the picked dot away, Esc lets go of it
  addEventListener('keydown',ev=>{
    if(!on||typingIn(ev.target)||document.querySelector('dialog[open]')||asking||ev.ctrlKey||ev.metaKey||ev.altKey)return;
    if(ev.key===' '&&!ev.target.closest('button,input,select,textarea,summary,label')){ev.preventDefault();if(!ev.repeat){spaceHeld=true;acv.style.cursor='grab';}}
    else if(tool==='push'&&!act&&picked>=0&&(ev.key==='Delete'||ev.key==='Backspace')){ev.preventDefault();remove(picked);}
    else if(tool==='push'&&!act&&picked>=0&&ev.key==='Escape'){picked=-1;drawEdge();drawOver();}
  });
  addEventListener('keyup',ev=>{if(on&&ev.key===' ')aCursor();});
  const aCursor=()=>{acv.style.cursor=tool==='doodle'?'crosshair':'grab';};
