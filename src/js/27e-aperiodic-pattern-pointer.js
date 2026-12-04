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
  function zoomTo(z){setSlider('azoom',Math.max(6,Math.min(90,z)));draw();keep();}
  acv.onpointerdown=ev=>{
    if(ev.button)return;
    // a hand resting on the screen while a pen is in use is ignored (penAt: see the interface)
    if(ev.pointerType==='touch'&&performance.now()-penAt<1000)return;if(ev.pointerType==='pen')penAt=performance.now();
    acv.setPointerCapture(ev.pointerId);points.set(ev.pointerId,where(ev));
    if(points.size===2){
      if(act&&act.kind==='doodle'){D.strokes.pop();clearInk();fadeUi(false);}act=null;
      const [p,q]=[...points.values()],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];
      pinching={d:Math.hypot(p[0]-q[0],p[1]-q[1]),z:val('azoom'),pan:pan.slice(),w:toWorld(mid)};draw();return;}
    if(points.size>2)return; // a third finger (a three-finger tap) starts nothing
    say('');
    if(tool==='move'){act={kind:'move',from:where(ev),pan:pan.slice()};return;}
    const hit=tileAt(toWorld(where(ev)));if(!hit)return;
    const was=text(),stroke={c:$('apen').value,w:val('awidth')/20/size(),on:strokeKey(hit.q.k),p:[tidyPoint(unbend(hit.p,shape[hit.q.k]))]};
    D.strokes.push(stroke);clearInk();act={kind:'doodle',was,stroke,tile:hit.q,last:hit.p};fadeUi(true);draw();
  };
  acv.onpointermove=ev=>{
    if(ev.pointerType==='pen')penAt=performance.now();
    if(points.has(ev.pointerId))points.set(ev.pointerId,where(ev));
    // two fingers zoom and move the pattern: the spot that was between them stays between them
    if(pinching&&points.size===2){
      const [p,q]=[...points.values()],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];
      setSlider('azoom',Math.max(6,Math.min(90,pinching.z*Math.hypot(p[0]-q[0],p[1]-q[1])/pinching.d)));
      pan=pinching.pan.slice();const w=toWorld(mid);pan=[pan[0]+pinching.w[0]-w[0],pan[1]+pinching.w[1]-w[1]];
      const far=Math.hypot(pan[0]-centre[0],pan[1]-centre[1]);if(far>60)pan=pan.map((v,i)=>centre[i]+(v-centre[i])*60/far);
      draw();keep();return;}
    if(!act)return;
    if(act.kind==='move'){
      const {m}=view(acv.clientWidth,acv.clientHeight),inv_=invert([m[0],m[1],m[2],m[3],0,0]),now=where(ev),d=apT(inv_,[now[0]-act.from[0],now[1]-act.from[1]]);
      pan=[act.pan[0]-d[0],act.pan[1]-d[1]];
      const far=Math.hypot(pan[0]-centre[0],pan[1]-centre[1]);if(far>60)pan=pan.map((v,i)=>centre[i]+(v-centre[i])*60/far);
    }else{
      // the line stays on the tile it started on
      const p=apT(invert(act.tile.t),toWorld(where(ev)));
      const s=shape[act.tile.k];a.setTransform(1,0,0,1,0,0);if(!a.isPointInPath(s.path,p[0],p[1]))return;
      const n=Math.ceil(Math.hypot(p[0]-act.last[0],p[1]-act.last[1])/0.12);
      for(let i=1;i<=n;i++)act.stroke.p.push(tidyPoint(unbend([act.last[0]+(p[0]-act.last[0])*i/n,act.last[1]+(p[1]-act.last[1])*i/n],s)));
      act.last=p;clearInk();
    }
    draw();
  };
  acv.onpointerup=acv.onpointercancel=ev=>{
    if(!points.delete(ev.pointerId))return;
    if(pinching){if(!points.size){pinching=null;act=null;}return;}
    if(act&&act.kind==='doodle'){remember(act.was);keep();fadeUi(false);}act=null;
  };
  acv.addEventListener('wheel',ev=>{ev.preventDefault();zoomTo(val('azoom')*Math.exp(-ev.deltaY*0.001));},{passive:false});

