  // ---------- aperiodic: edge editor picture, saving, side panel, undo ----------
  // (still inside the aperiodic closure, which 27a opens and 27g closes)
  // the edge editor in the side panel
  const toEd=([x,y])=>[(x+0.2)/1.4*ed.width,(0.7-y)/1.4*ed.height];
  const fromEd=([X,Y])=>[X/ed.width*1.4-0.2,0.7-Y/ed.height*1.4];
  const E=()=>PAIRS[D.tiling]?D[PAIRS[D.tiling].store][D.which]:SOLO[D.tiling]?D[SOLO[D.tiling]]:D;
  const withE=(d,e)=>{
    const pair=PAIRS[d.tiling];
    const one={pts:e.pts,smooth:e.smooth};
    return pair?{...d,[pair.store]:{...d[pair.store],[d.which]:one}}:SOLO[d.tiling]?{...d,[SOLO[d.tiling]]:one}:{...d,...one};
  };
  function drawEdge(){
    if(D.tiling==='hat'||D.tiling==='bee')return;
    const css=getComputedStyle(document.body);
    e.clearRect(0,0,ed.width,ed.height);
    e.strokeStyle=css.color;e.globalAlpha=0.3;e.lineWidth=2;e.setLineDash([6,6]);
    e.beginPath();e.moveTo(...toEd([0,0]));e.lineTo(...toEd([1,0]));e.stroke();e.setLineDash([]);e.globalAlpha=1;
    if(fence){e.strokeStyle='rgba(225,70,70,0.6)';e.lineWidth=3;e.setLineDash([10,8]);e.beginPath();
      // curve through the midpoints to take the jitter out of the line
      const at=i=>toEd(fence[i%fence.length]),mid=i=>{const p=at(i),q=at(i+1);return [(p[0]+q[0])/2,(p[1]+q[1])/2];};
      e.moveTo(...mid(0));for(let i=1;i<=fence.length;i++)e.quadraticCurveTo(...at(i),...mid(i));e.stroke();e.setLineDash([]);e.strokeStyle=css.color;}
    e.lineWidth=4;e.beginPath();curve(E()).forEach((q,i)=>i?e.lineTo(...toEd(q)):e.moveTo(...toEd(q)));e.stroke();
    for(const [p,end] of [[[0,0],1],[[1,0],1]]){e.fillStyle=css.color;e.beginPath();e.arc(...toEd(p),7,0,7);e.fill();}
    E().pts.forEach((p,i)=>{e.fillStyle=i===picked?'#e76f51':'#2e5eaa';e.strokeStyle='#fff';e.lineWidth=3;e.beginPath();e.arc(...toEd(p),11,0,7);e.fill();e.stroke();});
    $('adel').disabled=picked<0||picked>=E().pts.length;
  }

  const data=()=>({app:'spectre',tiling:D.tiling,pts:D.pts,smooth:D.smooth,angle:D.angle,pen:D.pen,kd:D.kd,ab:D.ab,which:D.which,strokes:D.strokes});
  const text=()=>JSON.stringify(data());
  // the colours are saved with the design, but only opening another design makes them part of an Undo step (textLook)
  const look=()=>({theme:$('atheme').value,by:$('aby').value,...($('anight').checked?{night:1}:{})});
  const textLook=()=>JSON.stringify({...data(),look:look()}),hasLook=t=>t.includes('"look":{');
  function setLook(o){if(Object.hasOwn(THEMES,o.theme||''))$('atheme').value=o.theme;if(['turn','family','odd'].includes(o.by))$('aby').value=o.by;$('anight').checked=o.night===1;}
  // saved files and the autosave use the shared wrapper (see project files); data() stays the undo snapshot
  let saving,meta={};
  const design=()=>{const {app,...d}=data();return {...d,...look()};};
  const keep=()=>{clearTimeout(saving);galleryAuto();saving=setTimeout(()=>{try{keepLocal('monotile-aper',JSON.stringify(wrapSave('aperiodic',{...design(),lines:$('alines').checked},meta)),'aper');}catch(err){}},400);};
  const INTRO={spectre:'<b>Spectre:</b> one tile that covers the plane but never repeats. Shape its edge and every edge of every tile follows.',
    hat:'<b>The hat family:</b> one tile, sometimes flipped over, that never repeats. Slide to change its proportions.',
    penrose:'<b>Penrose rhombs:</b> two tiles that never repeat. Their sides come in two kinds; shape each one.',
    kite:'<b>Penrose kite and dart:</b> two tiles that never repeat. Shape the short sides and the long sides.',
    ab:'<b>Ammann-Beenker:</b> squares and skinny diamonds making eight-point stars in a pattern that never repeats. One edge shapes every side.',
    bee:'<b>Ammann A2:</b> two L-shaped tiles, one a golden-ratio step bigger, in a pattern that never repeats. Their sides must stay straight, so decorate them with colour and doodles. Loose pieces could also be laid out to repeat.'};
  const BY={spectre:['by which way it faces','by cluster family','to pick out the odd ones'],hat:['by which way it faces','by cluster family','to pick out flipped ones'],
    penrose:['by which way it faces','by tile shape','to pick out the thin ones'],
    kite:['by which way it faces','by tile shape','to pick out the darts'],
    ab:['by which way it faces','by tile shape','to pick out the squares'],
    bee:['by which way it faces','by tile size','to pick out flipped ones']};
  function panel(){
    $('akind').value=D.tiling;syncAkind();$('aintro').innerHTML=INTRO[D.tiling];
    $('edgeBox').hidden=D.tiling==='hat'||D.tiling==='bee';$('hatBox').hidden=D.tiling!=='hat';$('sideRow').hidden=!PAIRS[D.tiling];
    $('aedgeHint').textContent=D.tiling==='ab'?'Drag a dot, or click the line to add one. Left to themselves, these two pieces could also be laid out so they repeat.'
      :D.tiling==='kite'?'Drag a dot, or click the line to add one. Keep the sides lopsided, so the pieces cannot repeat.':PAIRS[D.tiling]?'Drag a dot, or click the line to add one. Keep the two sides different and lopsided, so the pieces cannot repeat.'
      :'Drag a dot, or click the line to add one. Curved or wiggly edges are what stop flipped copies from fitting.';
    // the rows of the settings bar (28c) and of the side panel that this tiling has no use for
    const none=!canShape(),hat=D.tiling==='hat';
    for(const el of [$('ashape').parentNode,$('adel').parentNode,$('edgeDetail')])el.hidden=none;
    for(const el of [$('ahat').closest('.sl'),document.querySelector('[data-angle]').parentNode])el.hidden=!hat;
    $('edgeHint').textContent=hat?'Slide between turtle and hat. Dragging moves the pattern.':none?'These sides have to stay straight. Dragging moves the pattern.':'Push: drag any edge, or a dot on it; every tile follows. Drag inside a tile to move the pattern.';
    const names=D.tiling==='kite'?{one:['Short side','Shape the short sides of both tiles'],two:['Long side','Shape the long sides of both tiles']}
      :{one:['One-arrow side','Shape the sides marked with one arrow'],two:['Two-arrow side','Shape the sides marked with two arrows']};
    document.querySelectorAll('[data-side]').forEach(b=>{[b.textContent,b.title]=names[b.dataset.side];b.setAttribute('aria-pressed',b.dataset.side===D.which);});
    [...$('aby').options].forEach((o,i)=>o.textContent=BY[D.tiling][i]);
    if(D.tiling!=='hat')$('asmooth').checked=E().smooth;
    if(+$('ahat').value!==D.angle)setSlider('ahat',D.angle);
  }
  // quiet: a dot being dragged changes nothing the panel shows (it is set when the dot is picked)
  function changed(quiet){layout();rebuild();if(!quiet)panel();drawEdge();draw();keep();}
  function remember(was){if(was===text())return;past.push(was);if(past.length>150)past.shift();future=[];if(on)showRedo(false);}
  function restore(t){const {app,look:l,...o}=JSON.parse(t);if(l)setLook(l);
    // a pattern brush comes back from the snapshot as a plain copy: check it again, so it is the same kind of brush as one drawn
    // a doodle exactly as one already on the drawing stays that object (what is bent to the tile is kept per doodle, 27b): Undo of
    // one doodle does not bend all the others again
    const had=new Map();for(const d of D.strokes){const j=JSON.stringify(d);(had.get(j)||had.set(j,[]).get(j)).push(d);}
    o.strokes=o.strokes.map(k=>{const same=had.get(JSON.stringify(k));if(same&&same.length)return same.shift();return k.pb?{...k,pb:readBrush(k.pb)}:k;});D=o;picked=-1;changed();}
  const undo=()=>{if(act||!past.length)return;const t=past.pop();future.push(hasLook(t)?textLook():text());restore(t);showRedo(true);};
  const redo=()=>{if(act||!future.length)return;const t=future.pop();past.push(hasLook(t)?textLook():text());restore(t);showRedo(future.length>0);};
  function edit(fn){const was=text();fn();remember(was);changed();}
  // check an aperiodic design (the design part of a saved file) and fill in what older files lack
  function parse(o){
    const num=v=>Number.isFinite(v)&&Math.abs(v)<200,pt=p=>Array.isArray(p)&&p.length===2&&p.every(num);
    const side=e=>e&&Array.isArray(e.pts)&&e.pts.length<=8&&e.pts.every(pt);
    if(!o||!side(o)||!Array.isArray(o.strokes)||
       !o.strokes.every(k=>k&&/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(k.c)&&num(k.w)&&k.w>0&&Array.isArray(k.p)&&k.p.length&&k.p.every(pt)))throw new Error('bad');
    const base=fresh_(),one=e=>({smooth:e.smooth!==false,pts:e.pts});
    const d={...base,pts:o.pts,smooth:o.smooth!==false,
      tiling:['spectre','hat','penrose','kite','ab','bee'].includes(o.tiling)?o.tiling:'spectre',which:o.which==='two'?'two':'one',
      angle:num(o.angle)?Math.max(10,Math.min(80,o.angle)):60,
      pen:o.pen&&side(o.pen.one)&&side(o.pen.two)?{one:one(o.pen.one),two:one(o.pen.two)}:base.pen,
      kd:o.kd&&side(o.kd.one)&&side(o.kd.two)?{one:one(o.kd.one),two:one(o.kd.two)}:base.kd,
      ab:side(o.ab)?one(o.ab):base.ab,
      strokes:o.strokes.map(k=>({c:k.c.toLowerCase(),w:k.w,p:k.p,...aperLookRead(k),on:['hat','rose0','rose1','kite0','kite1','ab0','ab1','bee0','bee1'].includes(k.on)?k.on:'spectre'}))};
    if((PAIRS[d.tiling]||d.tiling==='ab')&&!protosOf[d.tiling])makeModel(d.tiling,3);
    if(!fits({...d,tiling:'spectre'})||(INK[d.tiling]&&!fits(d)))throw new Error('bad');
    return d;
  }

