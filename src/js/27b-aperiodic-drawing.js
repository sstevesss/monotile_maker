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
  let bentCache=new WeakMap();
  function bentStroke(d,x){
    let e=bentCache.get(d);
    if(!e||e.shape!==x||e.size!==size()){e={shape:x,size:size(),c:d.c,w:d.w,p:[],path:new Path2D(),d,rich:aperRich(d),g:null};bentCache.set(d,e);}
    if(e.p.length<d.p.length){
      const more=d.p.slice(e.p.length).map(p=>bend(p,x));
      more.forEach(q=>{if(e.p.length)e.path.lineTo(q[0],q[1]);else{e.path.moveTo(q[0],q[1]);e.path.lineTo(q[0]+0.001,q[1]);e.path.moveTo(q[0],q[1]);}e.p.push(q);});
      e.g=null;
    }
    if(e.rich&&!e.g)e.g=aperRecipe(d,e.p);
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
  // P13: a tile shape's doodles drawn once into a picture (in the tile's own units at about sc pixels per unit, clipped to
  // the tile), laid on every copy of that shape. The finished doodles are kept as one picture (x.base); while a doodle is
  // being drawn it goes on a copy of that each frame (x.view), so only the newest stroke is drawn again.
  const PIC_MAX=2048;let picId=0;
  function inkPicture(x,list,sc){
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for(const q of x.def){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];}
    sc=Math.min(sc,PIC_MAX/Math.max(x1-x0,y1-y0,1e-6));
    const live=act&&act.kind==='doodle'?act.stroke:null,done=list.filter(e=>e.d!==live),cur=list.find(e=>e.d===live);
    const W=Math.ceil((x1-x0)*sc)+2,H=Math.ceil((y1-y0)*sc)+2,M=[sc,0,0,sc,1-x0*sc,1-y0*sc];
    const fresh=b=>{if(!b)b=document.createElement('canvas');if(b.width!==W||b.height!==H){b.width=W;b.height=H;}const c=b.getContext('2d');
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.setTransform(...M);return b;};
    const draw_=(c,es)=>{c.save();c.clip(x.path);for(const e of es){if(e.rich)aperDrawRec(c,e.g);else{c.lineCap=c.lineJoin='round';c.strokeStyle=e.c;c.lineWidth=e.w;c.stroke(e.path);}}c.restore();};
    let B=x.base;
    if(!B||B.sc!==sc||B.list.length!==done.length||B.list.some((e,i)=>e!==done[i])){
      const cv=fresh(B&&B.cv);draw_(cv.getContext('2d'),done);B=x.base={sc,list:done,cv,box:[x0-1/sc,y0-1/sc,W/sc,H/sc],id:++picId};}
    if(!cur)return B;
    const v=fresh(x.view);x.view=v;const c=v.getContext('2d');c.setTransform(1,0,0,1,0,0);c.drawImage(B.cv,0,0);c.setTransform(...M);draw_(c,[cur]);
    return {cv:v,box:B.box,id:++picId};
  }
  function strokeOn(x,list){
    x.lineCap=x.lineJoin='round';
    for(const k of list){if(k.rich){aperDrawRec(x,k.g);x.lineCap=x.lineJoin='round';continue;}x.strokeStyle=k.c;x.lineWidth=k.w;x.beginPath();k.p.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));if(k.p.length===1)x.lineTo(k.p[0][0]+0.001,k.p[0][1]);x.stroke();}
  }

  function colours(){
    const night=$('anight').checked,dim=c=>night?mix(c,8,0.78):c;   // night tiles, as in the tile editor
    const base=THEMES[$('atheme').value]||THEMES.Classic,twelve=[0,1,2].flatMap(i=>base.map(c=>dim(i===0?c:i===1?mix(c,255,0.3):mix(c,0,0.22))));
    const odd=dim(base[0]),rest=[0,1,2].map(i=>dim(mix(base[1],255,i*0.14)));
    const by=$('aby').value;
    return q=>by==='turn'?twelve[q.turn]:by==='family'?twelve[q.family]:q.odd?odd:rest[q.turn%3];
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
  // Item 12 (R2 batch B): while the pattern is only being moved (drawPan), the finished picture is slid over by a whole number of
  // pixels and only the strips that came into view are drawn, in the same order and the same way as a full draw. Anything else
  // (draw) makes a full draw; so does a change in anything the picture is made of (sceneKey).
  const SETTLE_MS=140;
  let lastScene=null,scratchCv=null,panNext=false,fullNext=true,slid=0,settleTimer=0;
  const sceneKey=(w,h,k,bg)=>[w,h,k,bg,model,D.tiling,shape,D.strokes.length,$('atheme').value,$('aby').value,$('anight').checked,$('alines').checked,
    ...shape.flatMap(x=>[x.path,x.def,x.ink]),!!act&&act.kind!=='move'];
  function drawTiles(){
    queued=false;if(!on)return;
    const w=acv.clientWidth,h=acv.clientHeight,k=window.devicePixelRatio||1;if(!w||!h)return;
    if(acv.width!==Math.round(w*k)||acv.height!==Math.round(h*k)){acv.width=Math.round(w*k);acv.height=Math.round(h*k);lastScene=null;}
    const bg=getComputedStyle(document.body).backgroundColor,pn=panNext&&!fullNext;panNext=false;fullNext=false;
    const key=sceneKey(w,h,k,bg),m=view(w,h).m,ls=lastScene;let done=false;
    if(pn&&ls&&ls.key.length===key.length&&key.every((v,i)=>v===ls.key[i])&&[0,1,2,3].every(i=>m[i]===ls.m[i])){
      const dx=(m[4]-ls.m[4])*k,dy=(m[5]-ls.m[5])*k,ix=Math.round(dx),iy=Math.round(dy),Wd=acv.width,Hd=acv.height;
      if(Math.abs(dx-ix)<1e-3&&Math.abs(dy-iy)<1e-3&&Math.abs(ix)<Wd&&Math.abs(iy)<Hd){
        if(ix||iy){
          if(!scratchCv)scratchCv=document.createElement('canvas');
          if(scratchCv.width!==Wd||scratchCv.height!==Hd){scratchCv.width=Wd;scratchCv.height=Hd;}
          const sx=scratchCv.getContext('2d');sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='copy';sx.drawImage(acv,0,0);sx.globalCompositeOperation='source-over';
          a.setTransform(1,0,0,1,0,0);a.globalCompositeOperation='copy';a.drawImage(scratchCv,ix,iy);a.globalCompositeOperation='source-over';
          const rows=iy>0?[iy,Hd]:[0,Hd+iy],strips=[];
          if(iy)strips.push(iy>0?[0,0,Wd,iy]:[0,Hd+iy,Wd,Hd]);
          if(ix)strips.push(ix>0?[0,rows[0],ix,rows[1]]:[Wd+ix,rows[0],Wd,rows[1]]);
          for(const r of strips)paintTiles(a,w,h,k,bg,r);
        }
        done=true;slid++;
      }
    }
    if(!done)paintTiles(a,w,h,k,bg);
    // a slid picture can differ from a drawn one by a shade at a few edge pixels (the browser rounds coordinates a hair differently
    // after a shift): when the pattern comes to rest it is drawn in full, so what stays on screen is exactly the drawn one
    clearTimeout(settleTimer);if(done)settleTimer=setTimeout(()=>{if(on)draw();},SETTLE_MS);
    lastScene={key:sceneKey(w,h,k,bg),m};drawOver();  // (the key again: painting makes each shape's doodle list the first time)
  }
  // the pattern in context a: w x h screen units at k pixels each, on background bg (also used for pictures).
  // clip = [x0,y0,x1,y1] in pixels: only that part is drawn (everything else in a stays as it was)
  function paintTiles(a,w,h,k,bg,clip){
    a.setTransform(1,0,0,1,0,0);
    if(clip){a.save();a.beginPath();a.rect(clip[0],clip[1],clip[2]-clip[0],clip[3]-clip[1]);a.clip();}
    a.fillStyle=bg;a.fillRect(0,0,Math.round(w*k),Math.round(h*k));
    const {s,m}=view(w,h),fill=colours(),lines=$('alines').checked,list=visible(w,h);
    const paths=shape.map(x=>lighter(x,0.35/(s*k)));
    // does a copy (its map v, in pixels) reach into the clipped part? (its shape's box, a little wider than the lines)
    const pad=2*k+3,hits=(i,v)=>{
      const x=shape[i];if(!x.bb||x.bbOf!==x.def){let a0=Infinity,b0=Infinity,a1=-Infinity,b1=-Infinity;for(const q of x.def){if(q[0]<a0)a0=q[0];if(q[0]>a1)a1=q[0];if(q[1]<b0)b0=q[1];if(q[1]>b1)b1=q[1];}x.bb=[a0,b0,a1,b1];x.bbOf=x.def;}
      let X0=Infinity,Y0=Infinity,X1=-Infinity,Y1=-Infinity;
      for(const [u,t] of [[x.bb[0],x.bb[1]],[x.bb[2],x.bb[1]],[x.bb[0],x.bb[3]],[x.bb[2],x.bb[3]]]){const X=v[0]*u+v[2]*t+v[4],Y=v[1]*u+v[3]*t+v[5];
        if(X<X0)X0=X;if(X>X1)X1=X;if(Y<Y0)Y0=Y;if(Y>Y1)Y1=Y;}
      return X1+pad>=clip[0]&&X0-pad<=clip[2]&&Y1+pad>=clip[1]&&Y0-pad<=clip[3];};
    // all tiles of one colour go into one path: far fewer drawing calls than tile by tile
    const groups=new Map(),places=list.map(q=>{
      const v=mulT([k,0,0,k,0,0],mulT(m,q.t));return {q,v,as:{a:v[0],b:v[1],c:v[2],d:v[3],e:v[4],f:v[5]}};});
    for(const {q,as,v} of places){const c=fill(q);let g=groups.get(c);if(!g)groups.set(c,g=new Path2D());if(!clip||hits(q.k,v))g.addPath(paths[q.k],as);}
    for(const [c,g] of groups){a.fillStyle=c;a.fill(g);}
    // WORKAROUND: a hairline in the fill colour hides the seams between neighbours (outlines off), and softens the edges by half a dot.
    // Proper fix: add the fills ('lighter', as render in 07 does). Not done: 5 to 12 ms more a redraw without a graphics card. See
    // reviews/R5-workarounds.md, 1: exact at rest and in saved pictures, this only while moving. The owner's choice.
    // lines one screen pixel wide or less are far quicker to draw, so use those when tiles are small
    a.lineJoin='round';a.lineWidth=s<14?1:lines?Math.max(1,k):0.8*k;
    for(const [c,g] of groups){a.strokeStyle=lines?'#15161c':c;a.stroke(g);}
    shape.forEach((x,i)=>{
      const here=places.filter(p=>p.q.k===i),list=ink(i);
      // (plain doodles too: drawing them as lines over every copy, or clipping copy by copy, was many times slower)
      if(!here.length||!list.length)return;
      {
        // pictures at a resolution that changes in steps of about a fifth, so zooming does not redraw them every frame
        const v=here[0].v,sc=2**(Math.ceil(Math.log2(Math.sqrt(Math.abs(v[0]*v[3]-v[1]*v[2]))||1)*4)/4),pic=inkPicture(x,list,sc),b=pic.box;
        // copies face only a few ways: the picture is turned once for each way (kept while the picture and the way stay the
        // same), then laid on every copy facing that way without turning or resizing, which is far quicker
        a.setTransform(1,0,0,1,0,0);a.imageSmoothingEnabled=true;
        if(!x.spr||x.spr.pic!==pic.id)x.spr={pic:pic.id,ways:x.spr?x.spr.ways:new Map(),made:new Set()};
        for(const p of here){
          if(clip&&!hits(i,p.v))continue;
          const v=p.v,key=Math.round(v[0]*1e3)+','+Math.round(v[1]*1e3)+','+Math.round(v[2]*1e3)+','+Math.round(v[3]*1e3);
          let sp=x.spr.ways.get(key);
          if(!x.spr.made.has(key)){
            let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
            for(const [u,w] of [[b[0],b[1]],[b[0]+b[2],b[1]],[b[0],b[1]+b[3]],[b[0]+b[2],b[1]+b[3]]]){const X=v[0]*u+v[2]*w,Y=v[1]*u+v[3]*w;
              if(X<x0)x0=X;if(X>x1)x1=X;if(Y<y0)y0=Y;if(Y>y1)y1=Y;}
            if(!sp){if(x.spr.ways.size>64)x.spr.ways.clear();sp={cv:document.createElement('canvas')};x.spr.ways.set(key,sp);}
            const W=Math.ceil(x1-x0)+2,H=Math.ceil(y1-y0)+2;if(sp.cv.width!==W||sp.cv.height!==H){sp.cv.width=W;sp.cv.height=H;}
            const c=sp.cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.imageSmoothingEnabled=true;
            c.setTransform(v[0],v[1],v[2],v[3],1-x0,1-y0);c.drawImage(pic.cv,b[0],b[1],b[2],b[3]);sp.ox=x0-1;sp.oy=y0-1;x.spr.made.add(key);
          }
          a.drawImage(sp.cv,v[4]+sp.ox,v[5]+sp.oy);
        }
        return;
      }
    });
    if(clip)a.restore();
  }
  const draw=()=>{fullNext=true;if(on&&!queued){queued=true;requestAnimationFrame(drawTiles);}};
  // only the pattern was moved (a drag, a pan): drawTiles may slide the finished picture instead of drawing it all again
  const drawPan=()=>{if(on&&!queued){queued=true;panNext=true;requestAnimationFrame(drawTiles);}};

