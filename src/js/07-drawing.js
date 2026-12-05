// ---------- drawing ----------
const THEMES={
  Classic:['#e9a23b','#4f8fc0','#7fb069','#c86b85'],Pastel:['#ffd1dc','#c1e1f5','#d4f0c4','#fff1b8'],
  Ocean:['#0b4f6c','#01baef','#20bf9a','#b8e1f2'],Sunset:['#f94144','#f3722c','#f9c74f','#7b2cbf'],
  Forest:['#2d6a4f','#95d5b2','#bc6c25','#dda15e'],Neon:['#ff006e','#3a86ff','#ccff33','#8338ec'],
  Greyscale:['#2b2b2b','#d9d9d9','#7a7a7a','#ababab'],Paper:['#fbf7ee','#efe6d2','#f6f0e1','#e8dcc2']};
const mix=(h,to,f)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*(1-f)+to*f).toString(16).padStart(2,'0')).join('');
let MONO,COLS;
// with two species, each gets its own family of shades
function useTheme(name){
  MONO=THEMES[name]||THEMES.Classic;
  COLS=[0,1].map(i=>[MONO[i],mix(MONO[i],0,0.2),mix(MONO[i],255,0.28),mix(MONO[i],0,0.38)]);
  showTileInks();
}
useTheme('Classic');
function colour(s,g){
  const op=G.ops.findIndex(o=>o[0]===g[0]&&o[1]===g[1]&&o[2]===g[2]&&o[3]===g[3]&&mod(g[4]-o[4],G.W)===0&&mod(g[5]-o[5],G.H)===0);
  const o=G.ops[op],m=(g[4]-o[4])/G.W,n=(g[5]-o[5])/G.H;
  const i=G.paint4?G.paint4[op]:G.ops.length===1?mod(m,2)+2*mod(n,2):G.ops.length===2?op+2*mod(m+n,2):op,list=S.count===1?MONO:COLS[s];
  // groups with more members than the theme has colours: the later ones get darker shades of the first three
  return i<4?list[i]:mix(list[i%3],0,0.3);
}
function instances(M,W,H){
  const cs=[[0,0],[W,0],[0,H],[W,H]].map(p=>{const det=M.a*M.d-M.b*M.c,x=p[0]-M.e,y=p[1]-M.f;return [(M.d*x-M.c*y)/det,(-M.b*x+M.a*y)/det];});
  const x0=Math.min(...cs.map(p=>p[0])),x1=Math.max(...cs.map(p=>p[0])),y0=Math.min(...cs.map(p=>p[1])),y1=Math.max(...cs.map(p=>p[1]));
  const out=[];
  shapes().forEach((loops,s)=>{
    const all=loops.flatMap(l=>l.pts);if(!all.length)return;
    const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),box=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];
    for(const op of G.ops){
      const a=ap(op,box[0],box[2]),b=ap(op,box[1],box[3]),ax=Math.min(a[0],b[0]),bx=Math.max(a[0],b[0]),ay=Math.min(a[1],b[1]),by=Math.max(a[1],b[1]);
      for(let m=Math.ceil((x0-bx)/G.W);m<=Math.floor((x1-ax)/G.W);m++)
        for(let n=Math.ceil((y0-by)/G.H);n<=Math.floor((y1-ay)/G.H);n++)out.push({s,g:comp([1,0,0,1,m*G.W,n*G.H],op)});
    }
  });
  return out;
}
// draw the pattern into any canvas context
function render(c,M,W,H,dpr,opts={}){
  const set=g=>{c.setTransform(dpr,0,0,dpr,0,0);c.transform(M.a,M.b,M.c,M.d,M.e,M.f);if(g)c.transform(...g);};
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  const sh=shapes(),paths=sh.map(loops=>pathOf(loops.map(l=>l.pts))),morph=opts.morph;
  // "One tile" view: only the central copy of each tile
  const items=opts.single?sh.map((_,s)=>({s,g:I})):instances(M,W,H);
  for(const {s,g} of items){
    let path=paths[s];
    if(morph)path=pathOf(sh[s].map(l=>l.pts.map((p,i)=>{
      const q=ap(g,...l.chord[i]),t=Math.min(1,Math.max(0,(P(M,...q)[0]/W-0.2)/0.6)),r=ap(g,...p);
      return [q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t];})));
    const base=morph?null:g;
    set(base);c.fillStyle=opts.blank?'#fff':colour(s,g);c.fill(path);
    // hairline in the fill colour hides anti-aliasing seams
    c.lineWidth=0.8/M.s;c.strokeStyle=c.fillStyle;c.stroke(path);
    if(opts.lines){c.lineWidth=(opts.blank?4:1.2)/M.s;c.strokeStyle=opts.blank?'#000':'rgba(20,20,30,.6)';c.stroke(path);}
    if(S.paint[s]&&!opts.blank){
      let t=1;if(morph){const q=ap(g,S.N/2,S.N/2);t=Math.min(1,Math.max(0,(P(M,...q)[0]/W-0.2)/0.6));}
      c.save();set(base);c.clip(path);set(g);c.globalAlpha=t;paintDeco(c,s);c.restore();
    }
  }
  if(opts.centre&&!morph){set();c.lineWidth=3/M.s;c.strokeStyle='#15161c';for(const p of paths)c.stroke(p);}
}
function draw(){
  showZoom();
  if(document.body.dataset.aper)return;
  const dpr=window.devicePixelRatio||1,W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}
  const M=screen();
  render(ctx,M,W,H,dpr,{lines:guides&&$('lines').checked,centre:guides,morph:$('morph').checked,single});
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(S.count===2&&guides&&$('lines').checked&&!$('morph').checked&&!hideLabels){
    ctx.font='bold 18px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    for(let s=0;s<2;s++){
      const px=tilePixels(s);if(!px.length)continue;
      const cs=px.map(p=>GRID.centre(...p)),m=[0,1].map(i=>cs.reduce((t,p)=>t+p[i],0)/px.length),at=P(M,...m);
      ctx.lineWidth=4;ctx.strokeStyle='#fff';ctx.strokeText('AB'[s],...at);ctx.fillStyle='#15161c';ctx.fillText('AB'[s],...at);
    }
  }
  if(lasso&&lasso.length){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();lasso.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();}
  // pointing at an edge with Push, Grow or Carve shows the edge it must match, turning points and mirrors
  if(hover&&guides&&!drag&&!lassoOn&&!spaceHeld&&SCULPT[tool]&&tool!=='curve'&&!$('morph').checked)drawMatches(ctx,M,hover);
  // the small M on mirror edges (kept while sculpting; not while painting or panning)
  if(guides&&(!drag||SCULPT[drag.kind])&&!lassoOn&&!spaceHeld&&tool!=='paint'&&!$('morph').checked)drawMirrorMarks(ctx,M);
  if(guides&&!lassoOn&&!spaceHeld&&!$('morph').checked)drawInnerMirrors(ctx,M);
  // Curves: the points, handles and partner sides
  if(tool==='curve'&&guides&&!$('morph').checked&&!isLocked())curveDraw(ctx,M,W,H);else if(!$('cBar').hidden)$('cBar').hidden=true;
  if(hover&&!lassoOn&&tool!=='pan'&&tool!=='curve'&&!spaceHeld){
    const r=tool==='paint'?Math.max(3,val('pen')*M.s/2):tool==='push'?pushRadius(M):(val('brush')-0.5)*M.s+M.s/2;
    ctx.beginPath();ctx.arc(hover[0],hover[1],r,0,7);ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.setLineDash([5,4]);ctx.stroke();ctx.setLineDash([]);
  }
}
let queued=false,hideLabels=false;
const redraw=()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw();});}};
// A message shows for a few seconds (longer ones a little longer), then fades. stay: keep it until the next one.
let sayTimer=0;
const say=(t,stay)=>{const st=$('status');clearTimeout(sayTimer);st.classList.remove('gone');st.innerHTML='';
  if(!t)return;const s=document.createElement('span');s.textContent=t;st.append(s);
  if(!stay)sayTimer=setTimeout(()=>{st.classList.add('gone');sayTimer=setTimeout(()=>{st.innerHTML='';st.classList.remove('gone');},650);},Math.min(9000,2500+45*t.length));};

