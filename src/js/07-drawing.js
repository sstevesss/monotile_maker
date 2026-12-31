// ---------- drawing ----------
const THEMES={
  Classic:['#e9a23b','#4f8fc0','#7fb069','#c86b85'],Pastel:['#ffd1dc','#c1e1f5','#d4f0c4','#fff1b8'],
  Ocean:['#0b4f6c','#01baef','#20bf9a','#b8e1f2'],Sunset:['#f94144','#f3722c','#f9c74f','#7b2cbf'],
  Forest:['#2d6a4f','#95d5b2','#bc6c25','#dda15e'],Neon:['#ff006e','#3a86ff','#ccff33','#8338ec'],
  Greyscale:['#2b2b2b','#d9d9d9','#7a7a7a','#ababab'],Paper:['#fbf7ee','#efe6d2','#f6f0e1','#e8dcc2']};
// the red, green and blue (0-255) of '#rrggbb' (a see-through '#rrggbbaa' too: its alpha is left out)
const rgbOf=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// h moved a share f of the way to `to`: a grey level (0 or 255) or another '#rrggbb'
const mix=(h,to,f)=>{const o=typeof to==='number'?null:rgbOf(to);return '#'+rgbOf(h).map((v,i)=>Math.round(v*(1-f)+(o?o[i]:to)*f).toString(16).padStart(2,'0')).join('');};
let MONO,COLS;
// with two species, each gets its own family of shades
function useTheme(name){
  MONO=THEMES[name]||THEMES.Classic;
  COLS=[0,1,2].map(i=>[MONO[i],mix(MONO[i],0,0.2),mix(MONO[i],255,0.28),mix(MONO[i],0,0.38),mix(MONO[i],255,0.5),mix(MONO[i],0,0.5),mix(MONO[i],255,0.68),mix(MONO[i],0,0.62)]);   // (the exact shapes, 02d, use up to eight shades of a colour: neighbours of one shape differ)
  showTileInks();
}
useTheme('Classic');
function colour(s,g){
  if(G.fixed){  // exact shapes (02d): each shape has its own family of shades, one for each way it is placed
    const k=G.kinds[s],c=COLS[k.shape][k.cl?k.cl[3][mod(k.cl[0]*Math.round(g[4]/G.P)+k.cl[1]*Math.round(g[5]/G.P),k.cl[2])]:k.c];
    return nightOn()?mix(c,8,0.78):c;
  }
  const op=G.ops.findIndex(o=>o[0]===g[0]&&o[1]===g[1]&&o[2]===g[2]&&o[3]===g[3]&&mod(g[4]-o[4],G.W)===0&&mod(g[5]-o[5],G.H)===0);
  const o=G.ops[op],m=(g[4]-o[4])/G.W,n=(g[5]-o[5])/G.H;
  const i=G.paint4?(G.paintX&&mod(m,2)?G.paint4[op]^G.paintX:G.paint4[op]):G.ops.length===1?mod(m,2)+2*mod(n,2):G.ops.length===2?op+2*mod(m+n,2):op,list=S.count===1?MONO:COLS[s];
  // groups with more members than the theme has colours: the later ones get darker shades of the first three
  const c=i<4?list[i]:G.shade?G.shade(list,i):mix(list[i%3],0,0.3);
  // P10: night tiles: much darker, so neon glows
  return nightOn()?mix(c,8,0.78):c;
}
// a single tile's own colour (tile exports), night tiles included
function tileFill(s){const c=G.fixed?COLS[G.kinds[s].shape][G.kinds[s].c]:S.count===1?MONO[0]:COLS[s][0];return nightOn()?mix(c,8,0.78):c;}
function nightOn(){const n=document.getElementById('night');return !!(n&&n.checked);}
function instances(M,W,H){
  const cs=[[0,0],[W,0],[0,H],[W,H]].map(p=>{const det=M.a*M.d-M.b*M.c,x=p[0]-M.e,y=p[1]-M.f;return [(M.d*x-M.c*y)/det,(-M.b*x+M.a*y)/det];});
  return instancesBox(Math.min(...cs.map(p=>p[0])),Math.max(...cs.map(p=>p[0])),Math.min(...cs.map(p=>p[1])),Math.max(...cs.map(p=>p[1])));
}
// the copies for marks drawn over the picture: on the Spiral view the ones lying in a box of lattice that holds what is on screen (07b); render uses instances
const instancesSeen=(M,W,H)=>spiralOn()?spInstances():instances(M,W,H);
// every copy of every tile that can touch the lattice box x0..x1, y0..y1: {s, g: the map from the tile's own place}
function instancesBox(x0,x1,y0,y1){
  const out=[];
  shapes().forEach((loops,s)=>{
    const all=loops.flatMap(l=>l.pts);if(!all.length)return;
    const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),box=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
    for(const op of G.ops){
      const a=ap(op,box[0],box[2]),b=ap(op,box[1],box[3]),ax=Math.min(a[0],b[0]),bx=Math.max(a[0],b[0]),ay=Math.min(a[1],b[1]),by=Math.max(a[1],b[1]);
      for(let m=Math.ceil((x0-bx)/G.W);m<=Math.floor((x1-ax)/G.W);m++)
        for(let n=Math.ceil((y0-by)/G.H);n<=Math.floor((y1-ay)/G.H);n++)if(!G.strip||!n)out.push({s,g:comp([1,0,0,1,m*G.W,n*G.H],op)});   // (a strip shows its row 0 only, 02e)
    }
  });
  return out;
}
// draw the pattern into any canvas context
// Strokes (08b) are trimmed to each copy with a soft edge; where two copies meet, their soft edges add up to exactly one
// (they are added together on a separate layer, "lighter"), so a line crossing a tile edge shows no seam. Outlines are
// drawn after the paint, so they stay on top.
let strokePlane=null;
// On screen, the strokes come from one repeat picture: the W x H block of the grid that the whole pattern repeats, with
// the strokes of every copy overlapping it (cut and added as below), at the screen's own fineness. The screen is then
// filled with it as a pattern, instead of drawing every copy. It is made again only when the tile, the scale, or the
// paint changes (panning and turning keep it). Not used when the block would be too big (zoomed far in): copy by copy then.
// Each shown layer (08a) has its own repeat picture (reps, by layer id), laid on with the layer's opacity and blend mode.
const reps=new Map();
const repSize=(M,dpr)=>[Math.max(1,Math.ceil(dpr*Math.hypot(M.a,M.b)*G.W)),Math.max(1,Math.ceil(dpr*Math.hypot(M.c,M.d)*G.H))];
const repFits=(M,dpr)=>{const [pw,ph]=repSize(M,dpr);return pw<=4096&&ph<=4096&&pw*ph<=8e6;};
function repeatArt(c,M,dpr,sh,paths,Ly){
  const L=[dpr*M.a,dpr*M.b,dpr*M.c,dpr*M.d],GW=G.W,GH=G.H,[pw,ph]=repSize(M,dpr);
  const sx=pw/GW,sy=ph/GH,B=Bm(),k=Math.sqrt(sx*sy/Math.abs(B[0]*B[3]-B[1]*B[2]));
  const id=Ly.id;let ver='';
  for(let s=0;s<sh.length;s++)if(artHas(s,id)){const e=artPicture(s,k,'screen',id);ver+=e.pk+':'+(e.v||0)+(e.job?'j':'')+',';}  // brings the ready pictures up to date first
  // during a push the pictures are bent by its latest step (artDeco): also after a step, or a release, that moved no cell
  const bend=drag&&drag.kind==='push'&&drag.field||null;
  let rep=reps.get(id);
  if(!rep||rep.sh!==sh||rep.pw!==pw||rep.ph!==ph||rep.ver!==ver||rep.bend!==bend||rep.cell!==GW+','+GH){
    if(!rep)reps.set(id,rep={cv:document.createElement('canvas')});
    const cv=rep.cv;if(cv.width!==pw||cv.height!==ph){cv.width=pw;cv.height=ph;}
    const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,pw,ph);x.globalCompositeOperation='lighter';
    sh.forEach((loops,s)=>{
      if(!artHas(s,id))return;
      let bx0=1e9,by0=1e9,bx1=-1e9,by1=-1e9;for(const l of loops)for(const q of l.pts){if(q[0]<bx0)bx0=q[0];if(q[0]>bx1)bx1=q[0];if(q[1]<by0)by0=q[1];if(q[1]>by1)by1=q[1];}
      for(const op of G.ops){
        const a=ap(op,bx0,by0),b=ap(op,bx1,by1),ax=Math.min(a[0],b[0])-1,bx=Math.max(a[0],b[0])+1,ay=Math.min(a[1],b[1])-1,by=Math.max(a[1],b[1])+1;
        for(let m=Math.ceil(-bx/GW);m<=Math.floor((GW-ax)/GW);m++)for(let n=Math.ceil(-by/GH);n<=Math.floor((GH-ay)/GH);n++){
          const g=comp([1,0,0,1,m*GW,n*GH],op);
          x.save();x.setTransform(sx,0,0,sy,0,0);x.transform(...g);x.clip(paths[s]);artDeco(x,s,'screen',id);x.restore();
        }
      }
    });
    Object.assign(rep,{sh,pw,ph,ver,bend,cell:GW+','+GH});
  }
  if(reps.size>LAYERS_MAX+1)for(const key of reps.keys())if(!layerById(key)){letGoCv(reps.get(key).cv);reps.delete(key);}
  const pat=c.createPattern(rep.cv,'repeat');
  pat.setTransform(new DOMMatrix([L[0]/sx,L[1]/sx,L[2]/sy,L[3]/sy,dpr*M.e,dpr*M.f]));
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.globalAlpha=Ly.op;c.globalCompositeOperation=compOf(Ly.blend);
  c.fillStyle=pat;c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore();
}
// Are the lines between tiles shown? The Lines switch and the eye button (guides) both hide them: on screen and in every
// picture of the pattern that is saved or printed (not the colouring page, which is always outlined, or My designs).
function linesShown(){return guides&&$('lines').checked;}
function render(c,M,W,H,dpr,opts={}){
  const set=g=>{c.setTransform(dpr,0,0,dpr,0,0);c.transform(M.a,M.b,M.c,M.d,M.e,M.f);if(g)c.transform(...g);};
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  const sh=shapes(),paths=sh.map(loops=>pathOf(loops.map(l=>l.pts))),morph=opts.morph;
  // "One tile" view: only the central copy of each tile
  const items=opts.single?sh.map((_,s)=>({s,g:I})).filter(o=>opts.only===undefined||o.s===opts.only):instances(M,W,H),slot=opts.slot||(c===ctx?'screen':'x'),cw=c.canvas.width,ch=c.canvas.height;
  // on screen: strokes from the repeat picture, after the fills (below), unless zoomed far in
  const viaRep=slot==='screen'&&!morph&&!opts.single&&!opts.blank&&!G.strip&&(S.art||NOART).length>0&&repFits(M,dpr);  // (a strip draws its copies one by one: the repeat picture would show every row)
  const drawn=[],artCopies=[],painted=[];
  // Tiles without hairlines (R4a): two neighbours each half cover a dot on the edge they share. Painted over one another
  // the two halves make less than a whole and the background shows through; ADDED ('lighter') they make exactly one.
  // Right only because render has just cleared the canvas, tile colours are solid and copies do not overlap. So every
  // fill comes first, before anything that is painted on top of one. (An idea the app already used for strokes; Skia
  // developers, "Adjacent polygons don't line up well if antialiased",
  // https://groups.google.com/g/skia-discuss/c/NlKpD2X_5uc; no code used.)
  c.globalCompositeOperation='lighter';
  for(const {s,g} of items){
    let path=paths[s];
    if(morph)path=pathOf(sh[s].map(l=>l.pts.map((p,i)=>{
      const q=ap(g,...l.chord[i]),t=Math.min(1,Math.max(0,(P(M,...q)[0]/W-0.2)/0.6)),r=ap(g,...p);
      return [q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t];})));
    const base=morph?null:g;drawn.push([base,path]);
    set(base);c.fillStyle=opts.blank?'#fff':opts.dark||(opts.tint?opts.tint(s,g):colour(s,g));c.fill(path);
    if(opts.blank&&!opts.keep)continue;
    let t=1;if(morph){const q=ap(g,S.N/2,S.N/2);t=Math.min(1,Math.max(0,(P(M,...q)[0]/W-0.2)/0.6));}
    if(S.paint[s]&&!opts.dark&&!opts.blank)painted.push([s,g,base,path,t]);
    if(!artHas(s)||viaRep)continue;
    artCopies.push([s,g,base,path,t]);
  }
  c.globalCompositeOperation='source-over';
  for(const [s,g,base,path,t] of painted){c.save();set(base);c.clip(path);set(g);c.globalAlpha=t;oldDeco(c,s);c.restore();}  // the Old painting (08), in the tiles' order
  // then each shown layer (08a), bottom to top: on screen from its repeat picture, else copy by copy
  if(viaRep)for(const Ly of shownLayers())repeatArt(c,M,dpr,sh,paths,Ly);
  else for(const Ly of opts.dark?layersOf(S).filter(L=>L.id===opts.ly):shownLayers()){  // dark (Look, 28h): the shape in one colour, with one layer on it
    let plane=null;
    for(const [s,g,base,path,t] of artCopies){
    if(!artHas(s,Ly.id))continue;
    // this copy's strokes, cut to its outline, added onto the stroke layer: where two copies meet, their soft cut edges
    // add up to exactly full strength ('lighter'), so a line crossing the edge shows no seam
    if(!plane){
      if(!strokePlane)strokePlane=document.createElement('canvas');
      if(strokePlane.width!==cw||strokePlane.height!==ch){strokePlane.width=cw;strokePlane.height=ch;}
      plane=strokePlane.getContext('2d');plane.setTransform(1,0,0,1,0,0);plane.globalCompositeOperation='source-over';plane.clearRect(0,0,cw,ch);
      plane.globalCompositeOperation='lighter';
    }
    plane.save();plane.setTransform(dpr,0,0,dpr,0,0);plane.transform(M.a,M.b,M.c,M.d,M.e,M.f);if(base)plane.transform(...base);plane.clip(path);
    plane.setTransform(dpr,0,0,dpr,0,0);plane.transform(M.a,M.b,M.c,M.d,M.e,M.f);plane.transform(...g);plane.globalAlpha=t;if(opts.fresh)artFresh(plane,s,Ly.id);else artDeco(plane,s,slot,Ly.id);plane.restore();
    }
    if(plane){plane.globalCompositeOperation='source-over';c.save();c.setTransform(1,0,0,1,0,0);c.globalAlpha=Ly.op;c.globalCompositeOperation=compOf(Ly.blend);
      c.drawImage(strokePlane,0,0);c.restore();}
  }
  if(opts.lines){c.lineWidth=(opts.blank?4:1.2)/M.s;c.strokeStyle=opts.blank?'#000':'rgba(20,20,30,.6)';for(const [base,path] of drawn){set(base);c.stroke(path);}}
  if(opts.centre&&!morph){set();c.lineWidth=3/M.s;c.strokeStyle='#15161c';paths.forEach((p,s)=>{if(opts.only===undefined||s===opts.only)c.stroke(p);});}
}
// Item 4 (R2 batch B): a frame where only the pointer moved copies back the finished scene instead of drawing it again.
// sceneKey lists everything the scene depends on; sceneCv holds a copy of it (made on the first pointing frame after a change).
let sceneCv=null,sceneKey=null;
function sceneKeyNow(M,W,H,dpr){
  return [W,H,dpr,...(spiralOn()?spiralKey():[M.a,M.b,M.c,M.d,M.e,M.f]),...sceneStateKey()];
}
// what the picture itself depends on, not where it is looked at (the Spiral view's atlas, 07b, is kept by this alone)
function sceneStateKey(){
  return [shapes(),S,S.art,S.layers,S.old,S.paint,S.paint.map(a=>a?a.stamp:0).join(),artVer,MONO,MONO.join(),COLS,
    nightOn(),guides,$('lines').checked,$('morph').checked,single,S.count,S.N,G.W,G.H,G.ops,hideLabels,artJobs.size,!!drag&&drag.kind!=='pan',!!showSt];   // (turning the ball or moving the view changes nothing in the picture itself)
}
function draw(hoverOnly){
  showZoom();
  if(typeof thread!=='undefined'&&thread)threadView();  // P11: the lit thread follows the view (or goes)
  if(document.body.dataset.aper)return;
  const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  const M=screen();
  let key=null,hit=false;
  if(hoverOnly&&!drag&&artJobs.size===0){
    key=sceneKeyNow(M,W,H,dpr);
    if(sceneCv&&sceneKey&&sceneCv.width===cv.width&&sceneCv.height===cv.height&&key.length===sceneKey.length&&key.every((v,i)=>v===sceneKey[i])){
      ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='copy';ctx.drawImage(sceneCv,0,0);ctx.globalCompositeOperation='source-over';hit=true;
    }
  }
  const spv=spiralOn();
  if(!hit){
    if(!spv)render(ctx,M,W,H,dpr,{lines:linesShown(),centre:guides&&!showSt,morph:$('morph').checked,single});
    else if(!spiralScene(W,H,dpr))return;
    if(key){  // a pointing frame: keep this scene for the next one
      if(!sceneCv)sceneCv=document.createElement('canvas');
      if(sceneCv.width!==cv.width||sceneCv.height!==cv.height){sceneCv.width=cv.width;sceneCv.height=cv.height;}
      const sx=sceneCv.getContext('2d');sx.setTransform(1,0,0,1,0,0);sx.globalCompositeOperation='copy';sx.drawImage(cv,0,0);sx.globalCompositeOperation='source-over';
      sceneKey=key;
    }else sceneKey=null;
  }
  if(spv&&spiral.kind==='solid'){ctx.setTransform(dpr,0,0,dpr,0,0);solidOverlay(ctx,W,H);return;}   // (07c) the marks, bent over the faces
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(showSt&&!spv){$('cBar').hidden=true;showDraw(ctx,M);return;}
  if(!spv&&S.count===2&&linesShown()&&!$('morph').checked&&!hideLabels){
    ctx.font='bold 18px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    for(let s=0;s<2;s++){
      const px=tilePixels(s);if(!px.length)continue;
      const cs=px.map(p=>GRID.centre(...p)),m=[0,1].map(i=>cs.reduce((t,p)=>t+p[i],0)/px.length),at=P(M,...m);
      // a letter never sits on an eye: it moves down below any it would touch
      const eyes=S.art.filter(r=>r.s===s&&hasEyes(r)).map(r=>{
        const Bi=invA(Bm()),F=r.g.F,d=linOf(r.T,[Bi[0]*F[0]+Bi[2]*F[1],Bi[1]*F[0]+Bi[3]*F[1]]);
        return [...P(M,...ap(r.T,...r.g.o)),Math.hypot(M.a*d[0]+M.c*d[1],M.b*d[0]+M.d*d[1])];});
      for(let i=0;i<8;i++){const e=eyes.find(e=>Math.hypot(at[0]-e[0],at[1]-e[1])<e[2]+13);if(!e)break;at[1]=e[1]+e[2]+14;}
      ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.strokeText('AB'[s],...at);ctx.fillStyle='#15161c';ctx.fillText('AB'[s],...at);
    }
  }
  if(!spv&&lasso&&lasso.length){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();lasso.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();}
  // pointing at an edge with Push, Grow or Carve shows the edge it must match, turning points and mirrors
  spdRefTmp=spdHoverRef();   // (the disc: the marks that follow the pointer are drawn at the places nearest to it, 07a)
  if(hover&&guides&&!drag&&!lassoOn&&!spaceHeld&&SCULPT[tool]&&tool!=='curve'&&!$('morph').checked)drawMatches(ctx,M,hover);
  // the small M on mirror edges (kept while sculpting; not while painting or panning)
  if(guides&&(!drag||SCULPT[drag.kind])&&!lassoOn&&!spaceHeld&&tool!=='paint'&&!$('morph').checked)drawMirrorMarks(ctx,M);
  if(guides&&!lassoOn&&!spaceHeld&&!$('morph').checked)drawInnerMirrors(ctx,M);
  // 11b2: the sides that can move, lit for a moment, and where a push comes out
  if(guides&&!$('morph').checked){drawLit(ctx,M);if(drag&&SCULPT[drag.kind])drawPushMarks(ctx,M);else if(linger&&linger.sh===shapes())drawPushMarks(ctx,M,linger.d);}
  spdRefTmp=null;
  // Curves: the points, handles and partner sides
  if(tool==='curve'&&guides&&!$('morph').checked&&!isLocked())curveDraw(ctx,M,W,H);else if(!$('cBar').hidden)$('cBar').hidden=true;
  if(tool==='paint'&&!lassoOn&&!spaceHeld&&!$('morph').checked)gradHandles(ctx,M);  // P6.5: the last gradient fill's handles
  if(tool==='paint'&&paintTool==='select'&&!lassoOn&&!spaceHeld&&!$('morph').checked)selDraw(ctx,M);  // P7
  if(typeof objDraw==='function'&&tool==='paint')objDraw(ctx,M);  // I8 step 3: the object the pointer is on in the list
  if(corners)cornersDraw(ctx,M);  // I8: the corners placed so far (08i)
  textOverlay(ctx,M);  // the box of the words being typed (08l)
  if(hover&&!lassoOn&&tool==='paint'&&!spaceHeld){if(paintTool!=='select')paintCursor(ctx,M,W,H);}
  else if(hover&&!lassoOn&&tool!=='pan'&&tool!=='curve'&&!spaceHeld){
    const r=tool==='push'?pushRadius(M):(bv()-0.5)*M.s+M.s/2;
    ctx.beginPath();ctx.arc(hover[0],hover[1],r,0,7);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);ctx.stroke();ctx.setLineDash([]);
  }
  spdRefTmp=null;
}
let queued=false,hideLabels=false;
let fullWanted=false;
const redraw=()=>{fullWanted=true;if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;const full=fullWanted;fullWanted=false;draw(!full);});}};
// the pointer only moved: the finished scene may be copied back (draw's hoverOnly); a redraw() in the same frame still wins
const redrawHover=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;const full=fullWanted;fullWanted=false;draw(!full);});}};
// A message shows for a few seconds (longer ones a little longer), then fades. stay: keep it until the next one.
let sayTimer=0;
const say=(t,stay)=>{const st=$('status');clearTimeout(sayTimer);st.classList.remove('gone');st.innerHTML='';
  if(!t)return;const s=document.createElement('span');s.textContent=t;st.append(s);spSayPlace();
  if(!stay)sayTimer=setTimeout(()=>{st.classList.add('gone');sayTimer=setTimeout(()=>{st.innerHTML='';st.classList.remove('gone');},650);},Math.min(9000,2500+45*t.length));};

