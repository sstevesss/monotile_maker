  // ---------- aperiodic: moving, zooming and doodling on the pattern ----------
  // (still inside the aperiodic closure, which 27a opens and 27g closes)
  // canvas: drag to move around, or doodle on a tile
  const where=ev=>{const r=acv.getBoundingClientRect();return [ev.clientX-r.left,ev.clientY-r.top];};
  const invert=t=>{const d=t[0]*t[3]-t[1]*t[2];return [t[3]/d,-t[1]/d,-t[2]/d,t[0]/d,(t[2]*t[5]-t[3]*t[4])/d,(t[1]*t[4]-t[0]*t[5])/d];};
  const toWorld=p=>apT(invert(view(acv.clientWidth,acv.clientHeight).m),p);
  function tileAt(w){
    a.setTransform(1,0,0,1,0,0);
    for(const q of model.tiles){
      if(Math.abs(q.c[0]-w[0])>7||Math.abs(q.c[1]-w[1])>7)continue;
      const p=apT(invert(q.t),w);if(a.isPointInPath(shape[q.k].path,p[0],p[1]))return {q,p};
    }
    return null;
  }
  function zoomTo(z){setSlider('azoom',Math.max(6,Math.min(90,z)));draw();}
  const dropDoodle=()=>{if(act&&act.kind==='edge'){edgeDrop();return;}if(act&&act.kind==='doodle'){D.strokes.splice(act.from);clearInk();fadeUi(false);}act=null;};
  function letGo(){dropDoodle();points.clear();pinching=null;draw();}
  acv.onpointerdown=ev=>{
    if(ev.button&&ev.button!==1&&!(ev.button===5&&ev.pointerType==='pen'))return;
    // a hand resting on the screen while a pen is in use is ignored (penAt: see the interface)
    if(ev.pointerType==='touch'&&performance.now()-penAt<1000)return;if(ev.pointerType==='pen'){if(points.size)letGo();penUsed=true;penAt=performance.now();}
    if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();   // the drawing takes the keyboard back
    if(ev.button===5)penRub();
    acv.setPointerCapture(ev.pointerId);points.set(ev.pointerId,where(ev));
    if(points.size===2){
      dropDoodle();
      const [p,q]=[...points.values()],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];
      pinching={d:Math.hypot(p[0]-q[0],p[1]-q[1]),z:val('azoom'),pan:pan.slice(),w:toWorld(mid)};draw();return;}
    if(points.size>2)return; // a third finger (a three-finger tap) starts nothing
    say('');
    if(tool==='push'&&ev.button!==1&&!spaceHeld&&!touchPans(ev)&&edgeDown(ev))return;
    if(tool!=='doodle'||ev.button===1||spaceHeld||touchPans(ev)){acv.style.cursor='grabbing';act={kind:'move',from:where(ev),pan:pan.slice()};return;}
    const hit=tileAt(toWorld(where(ev)));if(!hit)return;
    // P13: the brush, colour, size and look come from the paint panel (aperLook, 08g)
    const was=text(),look=aperLook(),stroke={c:look.c,w:r3(val('pen')*APER_PEN*(look.o.pb&&look.o.pb.one?OWN_SIZE:1)/size()),on:strokeKey(hit.q.k),p:[tidyPoint(unbend(hit.p,shape[hit.q.k]))],...look.o};
    D.strokes.push(stroke);clearInk();act={kind:'doodle',was,stroke,tile:hit.q,lastW:toWorld(where(ev)),lastAt:where(ev),from:D.strokes.length-1};fadeUi(true);
    // a stamp of your own: one copy, upright on the screen (see ownStampAt, 08b)
    if(look.o.pb&&look.o.pb.one){const [x,y]=where(ev),v=size()*val('azoom'),q=apT(invert(hit.q.t),toWorld([x+0.3*look.o.pb.len*stroke.w*v,y]));
      stroke.p.push(tidyPoint(unbend(q,shape[hit.q.k])));act.placed=true;clearInk();}
    draw();
  };
  acv.onpointermove=ev=>{
    if(ev.pointerType==='pen')penAt=performance.now();
    if(ev.pointerType==='touch'&&!points.has(ev.pointerId))return;
    if(points.has(ev.pointerId))points.set(ev.pointerId,where(ev));
    // two fingers zoom and move the pattern: the spot that was between them stays between them
    if(pinching&&points.size===2){
      const [p,q]=[...points.values()],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];
      setSlider('azoom',Math.max(6,Math.min(90,pinching.z*Math.hypot(p[0]-q[0],p[1]-q[1])/pinching.d)));
      pan=pinching.pan.slice();const w=toWorld(mid);pan=[pan[0]+pinching.w[0]-w[0],pan[1]+pinching.w[1]-w[1]];
      const far=Math.hypot(pan[0]-centre[0],pan[1]-centre[1]);if(far>60)pan=pan.map((v,i)=>centre[i]+(v-centre[i])*60/far);
      draw();return;}
    if(!act&&tool==='push'&&!points.size&&!spaceHeld)edgeHover(where(ev));
    if(!act||act.placed)return;
    if(act.kind==='edge'){edgeMove(ev);return;}
    if(act.kind==='move'){
      const {m}=view(acv.clientWidth,acv.clientHeight),inv_=invert([m[0],m[1],m[2],m[3],0,0]),now=where(ev),d=apT(inv_,[now[0]-act.from[0],now[1]-act.from[1]]);
      pan=[act.pan[0]-d[0],act.pan[1]-d[1]];
      const far=Math.hypot(pan[0]-centre[0],pan[1]-centre[1]);if(far>60)pan=pan.map((v,i)=>centre[i]+(v-centre[i])*60/far);
    }else{
      // the line goes on into the next tile: the rest is that tile's own doodle, so every tile of its shape shows it, entering
      // at the same place on its edge (joined up only where the same tiles meet the same way, as here)
      // every pen point of the move (R4a, movesIn); a middle one too near the last one used is passed over
      a.setTransform(1,0,0,1,0,0);
      const many=movesIn(ev);let from=act.lastAt;
      for(let j=0;j<many.length;j++){
      const at=where(many[j]);if(j<many.length-1&&from&&Math.hypot(at[0]-from[0],at[1]-from[1])<PEN_GAP)continue;
      from=at;
      const W=toWorld(at),L=act.lastW,n=Math.ceil(Math.hypot(W[0]-L[0],W[1]-L[1])/0.12);
      let prev=L;
      for(let i=1;i<=n;i++){
        const w=[L[0]+(W[0]-L[0])*i/n,L[1]+(W[1]-L[1])*i/n],x=shape[act.tile.k],p=apT(invert(act.tile.t),w);
        if(a.isPointInPath(x.path,p[0],p[1])){act.stroke.p.push(tidyPoint(unbend(p,x)));prev=w;continue;}
        const hit=tileAt(w);if(!hit){prev=w;continue;}  // past the edge of the patch
        // each piece runs a step past the edge on both sides (each is cut to its own tile), so the line has no gap here
        act.stroke.p.push(tidyPoint(unbend(p,x)));
        const y=shape[hit.q.k],{p:_,on:__,...look}=act.stroke,stroke={...look,on:strokeKey(hit.q.k),
          p:[tidyPoint(unbend(apT(invert(hit.q.t),prev),y)),tidyPoint(unbend(hit.p,y))]};
        D.strokes.push(stroke);act.stroke=stroke;act.tile=hit.q;prev=w;
      }
      act.lastW=W;
      }
      act.lastAt=from;clearInk();
    }
    if(act.kind==='move')drawPan();else draw();
  };
  acv.onpointerup=acv.onpointercancel=ev=>{
    if(!points.delete(ev.pointerId))return;
    if(pinching){if(!points.size){pinching=null;act=null;}return;}
    if(act&&act.kind==='edge'){edgeUp();return;}
    if(act&&act.kind==='doodle'){remember(act.was);keep();fadeUi(false);}act=null;aCursor();
  };
  acv.addEventListener('wheel',ev=>{ev.preventDefault();zoomTo(val('azoom')*Math.exp(-ev.deltaY*0.001));},{passive:false});

