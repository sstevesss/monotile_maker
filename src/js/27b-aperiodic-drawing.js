  // ---------- aperiodic: laying out, bending doodles, drawing ----------
  // (still inside the aperiodic closure, which 27a opens and 27g closes)
  // switch to the chosen tiling, and move hats if their proportions changed
  function layout(){
    const swap=model!==models[D.tiling]||!model;
    if(swap){
      if(model)model.pan=pan;
      if(!models[D.tiling])models[D.tiling]=makeModel(D.tiling);
      model=models[D.tiling];
    }
    if(D.tiling==='hat'&&model.angle!==D.angle){
      const th=D.angle*Math.PI/180,o=hatShape(2*Math.cos(th),2*Math.sin(th)),placed=hatPlace(model.raw,model.links,o),mid=mean(o);
      // keep the tile in the middle of the screen where it is
      let anchor=-1,best=1e18;
      if(!swap)model.tiles.forEach((q,i)=>{const d=(q.c[0]-pan[0])**2+(q.c[1]-pan[1])**2;if(d<best){best=d;anchor=i;}});
      const was=anchor<0?null:model.tiles[anchor].c;
      model.tiles.forEach((q,i)=>{q.t=placed[i];q.c=apT(placed[i],mid);});
      if(was){pan=[pan[0]+model.tiles[anchor].c[0]-was[0],pan[1]+model.tiles[anchor].c[1]-was[1]];}
      model.angle=D.angle;model.centre=null;
    }
    if(!model.centre)model.centre=mean(model.tiles.map(q=>q.c));
    centre=model.centre;
    if(swap)pan=(model.pan||centre).slice();
  }
  // how far a point inside the straight-edged tile travels, blended from how far the edges travel
  function shift(p,s){
    const {ref,move}=s,n=ref.length,d=ref.map(v=>[v[0]-p[0],v[1]-p[1]]),r=d.map(v=>Math.hypot(...v));
    const t=new Array(n);
    for(let i=0;i<n;i++){
      const j=(i+1)%n,cross=d[i][0]*d[j][1]-d[i][1]*d[j][0],dot=d[i][0]*d[j][0]+d[i][1]*d[j][1];
      if(r[i]<1e-6)return move[i];
      if(Math.abs(cross)<1e-9&&dot<0){const f=r[i]/(r[i]+r[j]);return [move[i][0]*(1-f)+move[j][0]*f,move[i][1]*(1-f)+move[j][1]*f];}
      t[i]=(r[i]*r[j]-dot)/(cross||1e-9);
    }
    let x=0,y=0,w=0;
    for(let i=0;i<n;i++){const k=(t[(i+n-1)%n]+t[i])/r[i];x+=k*move[i][0];y+=k*move[i][1];w+=k;}
    return Math.abs(w)<1e-9?[0,0]:[x/w,y/w];
  }
  const tidyPoint=p=>p.map(v=>Math.round(v*1000)/1000);
  const bend=(p,s)=>{const v=shift(p,s);return [p[0]+v[0],p[1]+v[1]];};
  const unbend=(q,s)=>{let p=q.slice();for(let i=0;i<12;i++){const b=bend(p,s);p=[p[0]+0.7*(q[0]-b[0]),p[1]+0.7*(q[1]-b[1])];}return p;};
  // doodles are stored on the straight-edged tile, so they bend when the edges do
  const strokeKey=k=>INK[D.tiling]?INK[D.tiling]+k:D.tiling;
  // is the whole line clear of the tile's edge? then it never needs clipping
  function wellInside(pts,x,w){
    const r=w/2+0.02,def=x.def,n=def.length;
    a.setTransform(1,0,0,1,0,0);
    return pts.every(q=>{
      if(!a.isPointInPath(x.path,q[0],q[1]))return false;
      for(let i=0;i<n;i++){
        const P=def[i],Q=def[(i+1)%n],dx=Q[0]-P[0],dy=Q[1]-P[1],t=Math.max(0,Math.min(1,((q[0]-P[0])*dx+(q[1]-P[1])*dy)/(dx*dx+dy*dy||1)));
        if((q[0]-P[0]-t*dx)**2+(q[1]-P[1]-t*dy)**2<r*r)return false;
      }
      return true;
    });
  }
  let bentCache=new WeakMap();
  function bentStroke(d,x){
    let e=bentCache.get(d);
    if(!e||e.shape!==x||e.size!==size()){e={shape:x,size:size(),c:d.c,w:d.w,p:[],path:new Path2D(),inside:true};bentCache.set(d,e);}
    if(e.p.length<d.p.length){
      const more=d.p.slice(e.p.length).map(p=>bend(p,x));
      more.forEach(q=>{if(e.p.length)e.path.lineTo(q[0],q[1]);else{e.path.moveTo(q[0],q[1]);e.path.lineTo(q[0]+0.001,q[1]);e.path.moveTo(q[0],q[1]);}e.p.push(q);});
      e.inside=e.inside&&wellInside(more,x,e.w);
    }
    return e;
  }
  const ink=k=>{const x=shape[k];return x.ink||(x.ink=D.strokes.filter(d=>d.on===strokeKey(k)).map(d=>bentStroke(d,x)));};
  const clearInk=()=>shape.forEach(s=>s.ink=null);
  // the outline with points left out where that moves it by less than "tol"; corners stay put
  function thin(def,corners,tol){
    const keep_=[],n=def.length;
    corners.forEach((from,c)=>{
      const to=c+1<corners.length?corners[c+1]:n,mark=new Set([from]),todo=[[from,to]];
      while(todo.length){
        const [i,j]=todo.pop(),A=def[i],B=def[j%n],dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy)||1;
        let far=tol,at=-1;
        for(let p=i+1;p<j;p++){const d=Math.abs(dx*(def[p][1]-A[1])-dy*(def[p][0]-A[0]))/len;if(d>far){far=d;at=p;}}
        if(at>=0){mark.add(at);todo.push([i,at],[at,j]);}
      }
      keep_.push(...[...mark].sort((x,y)=>x-y).map(i=>def[i]));
    });
    return keep_;
  }
  const pathFrom=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1]));p.closePath();return p;};
  function lighter(x,tol){
    // round to a few steps so that zooming does not rebuild it every frame
    const step=Math.floor(Math.log(tol)/Math.log(1.5)),key=step;
    let p=x.light.get(key);if(!p)x.light.set(key,p=pathFrom(thin(x.def,x.corners,1.5**step)));
    return p;
  }
  function strokeOn(x,list){
    x.lineCap=x.lineJoin='round';
    for(const k of list){x.strokeStyle=k.c;x.lineWidth=k.w;x.beginPath();k.p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));if(k.p.length===1)x.lineTo(k.p[0][0]+0.001,k.p[0][1]);x.stroke();}
  }

  function colours(){
    const base=THEMES[$('atheme').value]||THEMES.Classic,twelve=[0,1,2].flatMap(i=>base.map(c=>i===0?c:i===1?mix(c,255,0.3):mix(c,0,0.22)));
    const by=$('aby').value;
    return q=>by==='turn'?twelve[q.turn]:by==='family'?twelve[q.family]:q.odd?base[0]:mix(base[1],255,q.turn%3*0.14);
  }
  // rhombs are much smaller than the other tiles, so they are shown larger
  const size=()=>({penrose:2.4,kite:1.9,ab:2.2})[D.tiling]||1;
  const view=(w,h)=>{
    const s=val('azoom')*size(),r=val('arot')*Math.PI/180,c=Math.cos(r)*s,n=Math.sin(r)*s;
    return {s,m:[c,n,-n,c,w/2-c*pan[0]+n*pan[1],h/2-n*pan[0]-c*pan[1]]};
  };
  function visible(w,h){
    const {s,m}=view(w,h),pad=5*s;
    return model.tiles.filter(q=>{const [x,y]=apT(m,q.c);return x>-pad&&y>-pad&&x<w+pad&&y<h+pad;});
  }
  function drawTiles(){
    queued=false;if(!on)return;
    const w=acv.clientWidth,h=acv.clientHeight,k=window.devicePixelRatio||1;if(!w||!h)return;
    if(acv.width!==Math.round(w*k)||acv.height!==Math.round(h*k)){acv.width=Math.round(w*k);acv.height=Math.round(h*k);}
    paintTiles(a,w,h,k,getComputedStyle(document.body).backgroundColor);
  }
  // the pattern in context a: w x h screen units at k pixels each, on background bg (also used for pictures)
  function paintTiles(a,w,h,k,bg){
    a.setTransform(1,0,0,1,0,0);a.fillStyle=bg;a.fillRect(0,0,Math.round(w*k),Math.round(h*k));
    const {s,m}=view(w,h),fill=colours(),lines=$('alines').checked,list=visible(w,h);
    const paths=shape.map(x=>lighter(x,0.35/(s*k)));
    // all tiles of one colour go into one path: far fewer drawing calls than tile by tile
    const groups=new Map(),places=list.map(q=>{
      const v=mulT([k,0,0,k,0,0],mulT(m,q.t));return {q,v,as:{a:v[0],b:v[1],c:v[2],d:v[3],e:v[4],f:v[5]}};});
    for(const {q,as} of places){const c=fill(q);let g=groups.get(c);if(!g)groups.set(c,g=new Path2D());g.addPath(paths[q.k],as);}
    for(const [c,g] of groups){a.fillStyle=c;a.fill(g);}
    // a hairline in the fill colour hides the seams between neighbours
    // lines one screen pixel wide or less are far quicker to draw, so use those when tiles are small
    a.lineJoin='round';a.lineWidth=s<14?1:lines?Math.max(1,k):0.8*k;
    for(const [c,g] of groups){a.strokeStyle=lines?'#15161c':c;a.stroke(g);}
    shape.forEach((x,i)=>{
      const here=places.filter(p=>p.q.k===i);
      for(const d of ink(i)){
        a.strokeStyle=d.c;a.lineCap=a.lineJoin='round';
        if(d.inside){// wholly inside the tile: no clipping needed, so draw them all at once
          const all=new Path2D();for(const p of here)all.addPath(d.path,p.as);
          a.setTransform(1,0,0,1,0,0);a.lineWidth=d.w*s*k;a.stroke(all);
        }else for(const p of here){a.save();a.setTransform(...p.v);a.clip(x.path);a.lineWidth=d.w;a.stroke(d.path);a.restore();}
      }
      a.setTransform(1,0,0,1,0,0);
    });
  }
  const draw=()=>{if(on&&!queued){queued=true;requestAnimationFrame(drawTiles);}};

