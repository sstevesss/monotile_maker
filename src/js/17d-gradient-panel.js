// ---------- the gradient box and handles (paint update P6.5) ----------
// The Gradient box (Colours panel, shown with Fill set to Gradient) holds the gradient the next fill uses. Until you change
// its colours it follows the colour in use and the one used before (as in P6: gradSt null). Once changed it keeps its own
// stops; a colour you choose then goes to the highlighted stop. While the last thing painted is a gradient fill (lastGrad),
// any change in the box reshapes it (one Undo step per change), and handles on the pattern move its ends and its stops.
// 17b calls in here while the page starts, so these are function declarations and var.
var gradPin=false,gradIds=0,gradPinArt=null,gradPinRec=null,gradReopenTap=null;  // I16b: an older gradient opened again (double-click or Edit gradient)
var gradMine=new WeakMap(),gradSt=null,gradMd=[0.5],gradSel=-1,gradShape='l',gradRep='o',lastGrad=null,gradBefore=null,gradReady=false,pickFor=null;
const GRAD_PRESETS=[
  ['Sunset',[[0,'#2d1b69'],[0.4,'#c2185b'],[0.75,'#ff7043'],[1,'#ffd54f']]],
  ['Sea',[[0,'#0b3954'],[0.5,'#087e8b'],[1,'#bfd7ea']]],
  ['Steel',[[0,'#3a3d45'],[0.35,'#d9dbe0'],[0.55,'#6b6f78'],[0.8,'#f5f5f5'],[1,'#3a3d45']]],
  ['Rainbow',[[0,'#e63946'],[0.17,'#f77f00'],[0.33,'#fcbf49'],[0.5,'#06d6a0'],[0.67,'#2e86de'],[0.83,'#6a4c93'],[1,'#ff5d8f']]],
  ['Neon',[[0,'#ff2e92'],[0.5,'#b14dff'],[1,'#22e6ff']]],
  ['Fade out',null]];  // the colour in use, fading to clear
const kaleido=()=>typeof G!=='undefined'&&!!G&&!!S&&innerMaps().length>1;
function curStops(){return gradSt||[[0,ink],[1,secondInk()]];}
function curMids(){const n=curStops().length-1;return gradMd.length===n?gradMd:Array(n).fill(0.5);}
// the shape a new fill gets: in kaleidoscopes only round and sweep keep the mirrors true
function gradKind(){return kaleido()&&(gradShape==='l'||gradShape==='m')?'r':gradShape;}
// the look of a gradient from the box (everything but where it lies)
function gradLook(kind){
  const st=curStops(),md=curMids(),o={c:st[0][1],st:st.map(([f,c])=>[r3(f),c])};
  if(kind!=='l')o.gk=kind;
  if(md.some(v=>Math.abs(v-0.5)>1e-9))o.md=md.map(r3);
  const sh=val('gsharp')/100;if(sh>0)o.sh=r3(sh);
  if($('gradOk').checked)o.ok=1;
  if(kind==='s'&&kaleido()){o.rp='b';o.rn=innerMaps().length;}  // one round per mirror image, every other one backwards
  else if(gradRep!=='o'){o.rp=gradRep;if(kind==='s')o.rn=val('gcount');}
  return o;
}
// A sweep inside a kaleidoscope starts on the mirror line nearest the drag and runs back and forth between mirror lines,
// so each mirror image is the same.
function sweepSnap(gr){
  const B=Bm(),Bi=invA(B),v=[B[0]*(gr[2]-gr[0])+B[2]*(gr[3]-gr[1]),B[1]*(gr[2]-gr[0])+B[3]*(gr[3]-gr[1])],len=Math.hypot(...v)||1,an=Math.atan2(v[1],v[0]);
  let best=null,bd=Infinity;
  for(const J of innerMaps()){if(J[0]*J[3]-J[1]*J[2]>0)continue;
    const m=comp(B,comp(J,Bi)),th=Math.atan2(m[1],m[0])/2;
    for(const t of [th,th+Math.PI]){const d=Math.abs(Math.atan2(Math.sin(an-t),Math.cos(an-t)));if(d<bd){bd=d;best=t;}}}
  if(best===null)return gr;
  const w=[len*Math.cos(best),len*Math.sin(best)];
  return [gr[0],gr[1],gr[0]+Bi[0]*w[0]+Bi[2]*w[1],gr[1]+Bi[1]*w[0]+Bi[3]*w[1]];
}
// the last gradient fill made again from the box (where it lies kept)
function gradRemake(g){
  const kind=gradKind();let gr=g.gr.slice();
  if(kaleido()){gr[0]=innerC[0];gr[1]=innerC[1];if(kind==='s')gr=sweepSnap(gr);}
  const n={k:'fill',loops:g.loops,gr:gr.map(r3),...gradLook(kind)};
  for(const k of ['op','ly','nm','hd','gi'])if(g[k]!==undefined)n[k]=g[k];
  return n;
}
// Gradients made here (gradMine: recipe -> the tile kind, the copy its handles show on, and id, the same for every
// reshaped version of one gradient) stay editable while one is the last thing painted, also after Undo or Redo brings it
// back; the box then takes up that gradient's look. An older one opened again (gradReopen, gradPin) stays editable where it
// lies in the stacking order until a new gradient is made or another tool is taken; after Undo it is found again by its id.
function gradOwn(g){if(lastGrad.id===undefined)lastGrad.id=++gradIds;gradMine.set(g,{s:lastGrad.s,t:lastGrad.t,id:lastGrad.id});lastGrad.g=g;}
function curGrad(){
  if(!S||!S.art||!S.art.length)return null;
  if(gradPin&&lastGrad){
    if(S.art!==gradPinArt){gradPinArt=S.art;gradPinRec=null;   // looked for once per change of S.art (it is replaced, never changed in place)
      for(let i=S.art.length-1;i>=0;i--){const r=S.art[i],o=gradMine.get(r.g);if(o&&o.id===lastGrad.id&&!r.g.hd){gradPinRec=r;break;}}}
    const r=gradPinRec;
    if(r){if(r.g!==lastGrad.g){const o=gradMine.get(r.g);lastGrad={s:o.s,t:o.t,g:r.g,id:o.id};gradLoad(r.g);}return lastGrad;}
    gradPin=false;
  }
  const r=S.art[S.art.length-1],o=gradMine.get(r.g);if(!o)return null;
  if(!lastGrad||r.g!==lastGrad.g){lastGrad={s:o.s,t:o.t,g:r.g,id:o.id};gradLoad(r.g);}
  return lastGrad;
}
// every record of the gradient g (twins in the exact-shape modes too) takes the new recipe n, where it lies
const gradSwap=(art,g,n)=>art.map(r=>r.g===g?{s:r.s,T:r.T,g:n}:r);
// Open an older gradient fill again, as if just made: it (an item {g,h} of Select: h maps its recipe to the plane, on the
// copy that was clicked) gets its handles back and the box takes up its look. Fill with Gradient is taken up.
function gradReopen(it){
  const r=S.art.find(x=>x.g===it.g);if(!r||!r.g.gr||r.g.hd)return false;
  const o=gradMine.get(r.g),id=o?o.id:++gradIds;
  gradMine.set(r.g,{s:r.s,t:it.h,id});lastGrad={s:r.s,t:it.h,g:r.g,id};gradPin=true;gradPinArt=null;
  gradSt=stopsOf(r.g).map(e=>e.slice());gradMd=r.g.md?r.g.md.slice():Array(gradSt.length-1).fill(0.5);gradSel=-1;
  fillKind='gradient';setPaintTool('fill');gradLoad(r.g);redraw();
  say('This gradient can be changed again: drag its handles, or change its colours in the Colour box.');
  return true;
}
function gradLoad(g){
  if(gradSt){gradSt=stopsOf(g).map(e=>e.slice());gradMd=g.md?g.md.slice():Array(gradSt.length-1).fill(0.5);gradSel=Math.min(gradSel,gradSt.length-1);}
  setSlider('gsharp',Math.round((g.sh||0)*100));$('gradOk').checked=!!g.ok;
  if(!kaleido()){gradShape=g.gk||'l';gradRep=g.rp||'o';if(g.rn)setSlider('gcount',g.rn);}
  else if(g.gk==='r')gradRep=g.rp||'o';
  showGradBox();
}
function gradEditable(){return !document.body.hasAttribute('data-solid')&&tool==='paint'&&paintTool==='fill'&&fillKind==='gradient'&&!!curGrad();}
// the box takes up the last gradient's colours (when it reshapes that one), or the two colours it was following
function ensureCustom(){
  if(gradSt)return;
  if(gradEditable()){const g=lastGrad.g;gradSt=stopsOf(g).map(e=>e.slice());gradMd=g.md?g.md.slice():Array(gradSt.length-1).fill(0.5);}
  else{gradSt=[[0,ink],[1,secondInk()]];gradMd=[0.5];}
  if(gradSel<0)gradSel=0;
}
// A change in the box: fn changes it; the last gradient fill follows. done ends one Undo step (sliders: when let go).
function gradEdit(fn,done,custom=true){
  if(gradEditable()&&!gradBefore)gradBefore=copy(S);
  if(custom)ensureCustom();
  fn();
  if(gradEditable()){const g0=lastGrad.g,n=gradRemake(g0);S.art=gradSwap(S.art,g0,n);gradOwn(n);autosave();redraw();}
  if(done){const b=gradBefore;gradBefore=null;if(b&&changed(b))remember(b);}
  showGradBox();
}
// the box as it stands: the bar with its stops and midpoints, and which buttons are pressed
function showGradBox(){
  if(!gradReady||typeof S==='undefined'||!S)return;
  const st=curStops(),md=curMids(),look={st,md,sh:val('gsharp')/100,ok:$('gradOk').checked?1:0},css=gradCss(look);
  $('gradCols').style.background=css;$('gradDot').style.background=css+',repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/8px 8px';
  const stops=$('gradStops'),mids=$('gradMids');
  if(stops.children.length!==st.length)stops.replaceChildren(...st.map((_,i)=>{const b=document.createElement('button');b.className='gstop';b.dataset.i=i;
    b.title='A colour of the gradient: drag to move it, down off the bar to remove it; click to highlight it';b.setAttribute('aria-label','Gradient colour '+(i+1));return b;}));
  st.forEach(([f,c],i)=>{const b=stops.children[i];b.style.left=(f*100)+'%';b.style.background=inkLook(c);b.classList.toggle('on',!!gradSt&&i===gradSel);});
  if(mids.children.length!==md.length)mids.replaceChildren(...md.map((_,i)=>{const b=document.createElement('button');b.className='gmid';b.dataset.i=i;
    b.title='Where the change is halfway: drag it towards either colour';b.setAttribute('aria-label','Halfway point '+(i+1));return b;}));
  md.forEach((m,i)=>{mids.children[i].style.left=((st[i][0]+(st[i+1][0]-st[i][0])*m)*100)+'%';});
  const kal=kaleido();
  for(const b of document.querySelectorAll('[data-gshape]')){pressed(b,b.dataset.gshape===gradKind());b.disabled=kal&&(b.dataset.gshape==='l'||b.dataset.gshape==='m');}
  const kalSweep=kal&&gradKind()==='s';
  for(const b of document.querySelectorAll('[data-grep]')){pressed(b,kalSweep?b.dataset.grep==='b':b.dataset.grep===gradRep);b.disabled=kalSweep;}
  $('gcountRow').hidden=!(gradKind()==='s'&&gradRep!=='o'&&!kal);
  $('gstopRow').hidden=!gradSt||gradSel<0;
  const wi=Math.min(gradSt&&gradSel>=0?gradSel:0,st.length-1);$('gradWhichSw').style.background=inkLook(st[wi][1]);$('gradWhichName').textContent=gradWhichName();
  $('gradDel').disabled=!gradSt||gradSel<0||gradSt.length<=2;
  if(gradSt&&gradSel>=0&&document.activeElement!==$('gstop')&&document.activeElement!==$('gstopN')){$('gstop').value=Math.round(alphaOf(gradSt[gradSel][1])*100);$('gstopN').value=$('gstop').value;}
}
// A colour chosen goes to the highlighted stop: while the box keeps its own stops, and also while the last gradient fill
// can still be reshaped (the box then takes up that fill's colours and the start is highlighted unless another is), so a
// colour picked after a fill always lands on the gradient you see. Otherwise the box follows the colour in use.
// done=false while a drag in the colour field goes on (the same Undo step goes on too).
function gradTakesInk(c,done=true){
  if(!gradBoxOn()||(!gradSt&&!gradEditable()))return false;
  gradEdit(()=>{if(gradSel<0)gradSel=0;gradSt[gradSel][1]=c;},done);return true;
}
// a press on a handle on the pattern highlights its colour in the box (an end: the first or last colour)
function gradPickHandle(h){
  ensureCustom();gradSel=h.k==='a'?0:h.k==='b'?gradSt.length-1:Math.min(h.i,gradSt.length-1);showGradBox();redraw();
}
// which colour the next choice goes to, in words
function gradWhichName(){
  const n=curStops().length,i=gradSt&&gradSel>=0?gradSel:0;
  return i===0?'the start':i===n-1?'the end':'colour '+(i+1)+' of '+n;
}
const gradBoxOn=()=>tool==='paint'&&paintTool==='fill'&&fillKind==='gradient';
function gradReverse(){
  if(!gradSt&&!gradEditable()){const a=ink,b=secondInk();used(a);chooseInk(b);return;}  // two colours: swap them (as in P6)
  gradEdit(()=>{gradSt=gradSt.map(([f,c])=>[1-f,c]).reverse();gradMd=curMids().map(m=>1-m).reverse();if(gradSel>=0)gradSel=gradSt.length-1-gradSel;},true);
}
// ----- the bar: add, move, remove and highlight stops; move midpoints
let gdDrag=null;
const gdFrac=e=>{const r=$('gradView').getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));};
$('gradEdit').addEventListener('pointerdown',e=>{
  const stop=e.target.closest('.gstop'),mid=e.target.closest('.gmid');
  if(stop){ensureCustom();gradSel=+stop.dataset.i;gdDrag={k:'stop',i:gradSel,y:e.clientY,x:e.clientX,moved:false};stop.focus({preventScroll:true});}
  else if(mid){ensureCustom();gdDrag={k:'mid',i:+mid.dataset.i,moved:false};}
  else if(e.target.closest('#gradView')){
    const f=gdFrac(e);
    gradEdit(()=>{
      if(gradSt.length>=GRAD_STOPS_MAX){say('That is the most colours a gradient can have ('+GRAD_STOPS_MAX+').');return;}
      const md=curMids().slice();let i=gradSt.findIndex(s=>s[0]>f);if(i<0)i=gradSt.length;
      gradSt.splice(i,0,[f,ink]);if(i===0)md.unshift(0.5);else if(i===gradSt.length-1)md.push(0.5);else md.splice(i-1,1,0.5,0.5);gradMd=md;gradSel=i;
    },true);
    const nb=$('gradStops').children[gradSel];if(nb)nb.focus({preventScroll:true});
    return;
  }else return;
  $('gradEdit').setPointerCapture(e.pointerId);e.preventDefault();showGradBox();
});
$('gradEdit').addEventListener('pointermove',e=>{
  const d=gdDrag;if(!d)return;
  if(d.k==='stop'){
    if(!d.moved&&Math.abs(e.clientX-d.x)<3&&Math.abs(e.clientY-d.y)<3)return;d.moved=true;
    const st=gradSt,i=d.i,lo=i?st[i-1][0]:0,hi=i<st.length-1?st[i+1][0]:1,f=Math.max(lo,Math.min(hi,gdFrac(e)));
    d.away=st.length>2&&Math.abs(e.clientY-d.y)>30;$('gradStops').children[i].classList.toggle('away',d.away);
    gradEdit(()=>{st[i][0]=f;},false);
  }else{
    d.moved=true;const st=curStops(),i=d.i,f0=st[i][0],f1=st[i+1][0];if(!(f1>f0))return;
    const m=Math.max(0.05,Math.min(0.95,(gdFrac(e)-f0)/(f1-f0)));
    gradEdit(()=>{const md=curMids().slice();md[i]=m;gradMd=md;},false);
  }
});
// a colour taken out of the gradient (a gradient keeps at least two)
function gradRemove(i){
  if(!gradSt||gradSt.length<=2||i<0||i>=gradSt.length)return false;
  gradEdit(()=>{const md=curMids().slice();gradSt.splice(i,1);
    if(i===0)md.splice(0,1);else if(i===gradSt.length)md.splice(i-1,1);else md.splice(i-1,2,0.5);gradMd=md;gradSel=Math.min(i,gradSt.length-1);},true);
  return true;
}
function gdUp(){
  const d=gdDrag;gdDrag=null;if(!d)return;
  if(d.k==='stop'&&d.away)gradRemove(d.i);
  else gradEdit(()=>{},true);
}
// Delete or Backspace removes the highlighted colour while the bar has the keyboard
$('gradEdit').addEventListener('keydown',e=>{
  if(e.key!=='Delete'&&e.key!=='Backspace')return;
  e.preventDefault();e.stopPropagation();if(!gradRemove(gradSel))say('A gradient needs at least two colours.');
});
// Choose colour: the palettes are further down the panel, so bring them into view (the highlighted stop takes the next one)
$('gradColour').onclick=()=>{ensureCustom();if(gradSel<0)gradSel=0;showGradBox();redraw();const p=$('tileInks'),h=p.previousElementSibling||p;
  h.scrollIntoView({block:'start',behavior:'smooth'});p.classList.add('here');setTimeout(()=>p.classList.remove('here'),1600);};
$('gradDel').onclick=()=>{if(!gradRemove(gradSel))say('A gradient needs at least two colours.');};
$('gradEdit').addEventListener('pointerup',gdUp);
// the highlighted colour takes the keyboard once the press is over (so Delete reaches it; a press itself would move it away)
$('gradEdit').addEventListener('click',()=>{const b=$('gradStops').children[gradSel];if(gradSt&&b)b.focus({preventScroll:true});});$('gradEdit').addEventListener('pointercancel',gdUp);
document.querySelectorAll('[data-gshape]').forEach(b=>b.onclick=()=>gradEdit(()=>{gradShape=b.dataset.gshape;},true));
document.querySelectorAll('[data-grep]').forEach(b=>b.onclick=()=>gradEdit(()=>{gradRep=b.dataset.grep;},true));
for(const id of ['gsharp','gcount','gstop']){
  const live=()=>gradEdit(()=>{if(id==='gstop'&&gradSt&&gradSel>=0){const c=gradSt[gradSel][1],a=Math.round(val('gstop')*255/100);
    gradSt[gradSel][1]=solidOf(c)+(a<255?a.toString(16).padStart(2,'0'):'');}},false);
  for(const el of [$(id),$(id+'N')]){el.addEventListener('input',live);el.addEventListener('change',()=>gradEdit(()=>{},true));}
}
$('gradOk').onchange=()=>gradEdit(()=>{},true);
$('gradRev').onclick=gradReverse;
$('gradAuto').onclick=()=>gradEdit(()=>{gradSt=null;gradMd=[0.5];gradSel=-1;},true,false);
$('gradPick').onclick=()=>{ensureCustom();if(gradSel<0)gradSel=0;pickFor='stop';setPaintTool('pick');showGradBox();};
// ready gradients, and your own (kept on this device, like My palettes)
function gradApply(o){
  gradEdit(()=>{gradSt=o.st.map(e=>e.slice());gradMd=o.md?o.md.slice():Array(gradSt.length-1).fill(0.5);gradSel=0;
    if(o.sh!==undefined)setSlider('gsharp',Math.round(o.sh*100));if(o.ok!==undefined)$('gradOk').checked=!!o.ok;
    if(o.gk!==undefined)gradShape=o.gk;if(o.rp!==undefined)gradRep=o.rp;if(o.rn)setSlider('gcount',o.rn);},true);
}
function gradSwatch(name,look,click){const b=document.createElement('button');b.className='gsw';b.title=name;b.setAttribute('aria-label',name);
  b.style.background=gradCss(look)+',repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/8px 8px';b.onclick=click;return b;}
function showPresets(){
  $('gradPresets').replaceChildren(...GRAD_PRESETS.map(([name,st])=>{
    const s=()=>st||[[0,solidOf(ink)],[1,solidOf(ink)+'00']];
    return gradSwatch(name+(st?'':' (the colour in use, fading to clear)'),{st:s(),ok:1},()=>gradApply({st:s(),sh:0}));}));
}
const MY_GRADS_MAX=20;
function myGrads(){try{const p=JSON.parse(localStorage.getItem('monotile-gradients')||'[]');
  return Array.isArray(p)?p.filter(x=>x&&typeof x.name==='string'&&Array.isArray(x.st)&&x.st.length>=2&&x.st.every(e=>Array.isArray(e)&&typeof e[0]==='number'&&inkOk(e[1]))).slice(0,MY_GRADS_MAX):[];}catch(e){return [];}}
function keepGrads(p){try{localStorage.setItem('monotile-gradients',JSON.stringify(p));}catch(e){say('Your gradients could not be kept (this browser has no room).');}showMyGrads();}
function showMyGrads(){
  const p=myGrads(),box=$('myGrads');box.replaceChildren();
  if(p.length){const h=document.createElement('h3');h.textContent='My gradients';box.append(h);}
  p.forEach((x,i)=>{
    const row=document.createElement('div');row.className='myPal';
    const nm=document.createElement('span');nm.className='nm';nm.textContent=x.name;nm.title='Double-click to rename';
    const del=document.createElement('button');del.className='b del';del.innerHTML='<svg class="ic"><use href="#i-x"/></svg>';
    del.title='Delete this gradient (asks first)';del.setAttribute('aria-label','Delete '+x.name);
    del.onclick=()=>ask(`Delete the gradient "${x.name}"?`,()=>{const q=myGrads();q.splice(i,1);keepGrads(q);},null,['Delete','Keep it'],true);
    nm.ondblclick=()=>{const inp=document.createElement('input');inp.value=x.name;inp.maxLength=40;inp.setAttribute('aria-label','Gradient name');
      nm.replaceChildren(inp);inp.focus();inp.select();let done=false;
      const end=keep=>{if(done)return;done=true;const v=inp.value.trim();if(keep&&v&&v!==x.name){const q=myGrads();if(q[i])q[i].name=v;keepGrads(q);}else showMyGrads();};
      inp.onkeydown=k=>{if(k.key==='Enter')end(true);else if(k.key==='Escape')end(false);k.stopPropagation();};inp.onblur=()=>end(true);};
    const {name:_,...look}=x;
    const shr=document.createElement('button');shr.className='b';shr.dataset.share='gradient';shr.textContent='Share';shr.title='Copy a link that gives this gradient to someone else';shr.onclick=()=>shareCode('gradient',x.name,look);
    row.append(nm,shr,del);const sw=document.createElement('div');sw.className='gpal';sw.append(gradSwatch(x.name,x,()=>gradApply(x)));box.append(row,sw);
  });
}
$('saveGrad').onclick=()=>{
  const p=myGrads();if(p.length>=MY_GRADS_MAX){say('That is the most gradients you can keep ('+MY_GRADS_MAX+'). Delete one first.');return;}
  const look=gradLook(gradShape),o={st:look.st};for(const k of ['md','sh','ok','rp','rn'])if(look[k]!==undefined)o[k]=look[k];if(gradShape!=='l')o.gk=gradShape;
  if(p.some(x=>JSON.stringify(x.st)===JSON.stringify(o.st)&&JSON.stringify(x.md)===JSON.stringify(o.md)&&x.sh===o.sh&&x.ok===o.ok&&x.gk===o.gk&&x.rp===o.rp)){say('You already have this gradient.');return;}
  const used=new Set(p.map(x=>x.name));let n=p.length+1;while(used.has('My gradient '+n))n++;
  p.push({name:'My gradient '+n,...o});keepGrads(p);say('Kept as "My gradient '+n+'". Double-click its name to rename it.');
};
// ----- handles on the pattern for the last gradient fill: its two ends and (except sweeps) its stops along the line
const GRAD_HIT=11;
function gradHandlePts(M){
  const G=lastGrad,g=G.g,sc=p=>PT(M,...ap(G.t,...p)),a=[g.gr[0],g.gr[1]],b=[g.gr[2],g.gr[3]],out=[];
  if(!kaleido())out.push({k:'a',p:sc(a)});
  out.push({k:'b',p:sc(b)});
  if(g.gk!=='s')stopsOf(g).forEach(([f],i)=>{if(f>0.001&&f<0.999)out.push({k:'s',i,p:sc([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f])});});
  return out;
}
function gradHandles(c,M){
  if(!guides||!gradEditable())return;
  const G=lastGrad,g=G.g,sc=p=>PT(M,...ap(G.t,...p)),a=sc([g.gr[0],g.gr[1]]),b=sc([g.gr[2],g.gr[3]]),line=new Path2D(),spv=spiralOn();
  if(spv){  // the Spiral view: the line bends with the pattern (pieces of it), the radial circle is a ring of lattice points
    const lp=p=>ap(G.t,...p),A=lp([g.gr[0],g.gr[1]]),Bp=lp([g.gr[2],g.gr[3]]),st0=g.gk==='m'?[2*A[0]-Bp[0],2*A[1]-Bp[1]]:A;
    spPath(line,[st0,Bp]);}
  else{if(g.gk==='m')line.moveTo(2*a[0]-b[0],2*a[1]-b[1]);else line.moveTo(...a);line.lineTo(...b);}
  c.save();c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.45)';c.stroke(line);c.setLineDash([6,4]);c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke(line);c.setLineDash([]);
  if(g.gk==='r'){c.beginPath();
    if(spv){  // a circle of the same size in the tile's own picture (a lattice ellipse), bent
      const A=ap(G.t,g.gr[0],g.gr[1]),Bp=ap(G.t,g.gr[2],g.gr[3]),Bs=Bm(),bi=invA(Bs),dx=Bp[0]-A[0],dy=Bp[1]-A[1],vx=Bs[0]*dx+Bs[2]*dy,vy=Bs[1]*dx+Bs[3]*dy,r=Math.hypot(vx,vy),ring=[];
      for(let k=0;k<=48;k++){const t=k/48*2*Math.PI,x=r*Math.cos(t),y=r*Math.sin(t);ring.push([A[0]+bi[0]*x+bi[2]*y,A[1]+bi[1]*x+bi[3]*y]);}
      const pp=spPoly(ring);pp.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));}
    else c.arc(a[0],a[1],Math.hypot(b[0]-a[0],b[1]-a[1]),0,2*Math.PI);
    c.setLineDash([2,5]);c.strokeStyle='rgba(255,255,255,.8)';c.stroke();c.setLineDash([]);}
  const st=stopsOf(g);
  for(const h of gradHandlePts(M)){
    const r=h.k==='s'?5:7;c.beginPath();if(h.k==='s')c.rect(h.p[0]-r,h.p[1]-r,2*r,2*r);else c.arc(h.p[0],h.p[1],r,0,2*Math.PI);
    c.fillStyle=h.k==='s'?inkLook(st[h.i][1]):h.k==='a'?inkLook(st[0][1]):inkLook(st[st.length-1][1]);c.fill();
    c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.5)';c.stroke();c.lineWidth=1.5;c.strokeStyle='#fff';c.stroke();
    const hi=h.k==='a'?0:h.k==='b'?st.length-1:h.i;   // the highlighted colour gets a ring, as in the box
    if(gradSt&&gradSel===hi){c.beginPath();c.arc(h.p[0],h.p[1],r+5,0,2*Math.PI);c.lineWidth=2.5;c.strokeStyle='#5b8fe0';c.stroke();}
  }
  c.restore();
}
function gradHandleAt(pt){
  let best=null,bd=GRAD_HIT;
  for(const h of gradHandlePts(screen())){const d=Math.hypot(h.p[0]-pt[0],h.p[1]-pt[1]);if(d<=bd){bd=d;best=h;}}
  return best;
}
// a handle dragged (from paintMove, 08b): the ends move; a stop slides along the line (and in the box)
function gradHandleMove(gp){
  const h=drag.gh,G=lastGrad,base=drag.start.art,g0=drag.ghG||(drag.ghG=G.g);   // g0: the recipe as it was when the drag began
  if(spiralOn()){gp=spNear(gp,drag.ghRef||ap(G.t,...(h.k==='b'?[g0.gr[2],g0.gr[3]]:[g0.gr[0],g0.gr[1]])));drag.ghRef=gp;}   // the Spiral view: the copy of the pointer's point nearest the handle
  const p=ap(inv(G.t),gp[0],gp[1]);let n;
  if(h.k==='s'){
    const B=Bm(),bv=(x,y)=>[B[0]*x+B[2]*y,B[1]*x+B[3]*y],a=bv(g0.gr[0],g0.gr[1]),b=bv(g0.gr[2],g0.gr[3]),q=bv(p[0],p[1]),vx=b[0]-a[0],vy=b[1]-a[1],L2=vx*vx+vy*vy;
    let f=g0.gk==='r'?Math.hypot(q[0]-a[0],q[1]-a[1])/Math.sqrt(L2):((q[0]-a[0])*vx+(q[1]-a[1])*vy)/L2;
    const st=gradSt,i=h.i;f=Math.max(i?st[i-1][0]:0,Math.min(i<st.length-1?st[i+1][0]:1,f));st[i][0]=f;gradSel=i;
    n=gradRemake(g0);n.gr=g0.gr.slice();
  }else{
    const gr=g0.gr.slice();if(h.k==='a'){gr[0]=p[0];gr[1]=p[1];}else{gr[2]=p[0];gr[3]=p[1];}
    n={...g0,gr:kaleido()&&g0.gk==='s'?sweepSnap(gr):gr};
  }
  n.live=true;S.art=gradSwap(base,g0,n);drag.art={g:n,recs:S.art.filter(r=>r.g===n)};gradOwn(n);
  if(h.k==='s')showGradBox();
}
$('selGrad').onclick=()=>{const it=selGradItem();if(it)gradReopen(it);};   // Edit gradient on the Select bar (I16b)
gradReady=true;showPresets();showMyGrads();showGradBox();
