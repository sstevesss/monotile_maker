// ---------- R1 batch 7: phones: the bar above the toolbar, and the sliders at the edge ----------
// The toolbar at the bottom (#strip) holds Sculpt, the paint tool in hand, Eraser, Repeat and Share. Above it #phoneBar holds
// the most used settings of the tool in hand: for sculpting the four tools, for painting the colour, brush, effect and layers,
// which open as sheets (the pop-ups of 28d), and a button for every setting. At the left edge #edgeA and #edgeB set size and opacity (or
// strength) without opening anything. All of it shows only on a phone with its sheet put away; the plain sliders are in the sheet.
var phoneReady=true,phonePaint='pencil';
const DOCK_TOOLS={brush:['Brush','#i-brush'],shape:['Shapes','#i-shape'],stamp:['Stamp','#i-stamp'],text:['Text','#i-text'],fill:['Fill','#i-fill'],pick:['Pick','#i-pick'],select:['Select','#i-select'],thread:['Thread','#i-thread']};
const DOCK_SHAPES={line:'Line',rect:'Rectangle',ellipse:'Ellipse',free:'Freehand'};
const dockKind=t=>isBrush(t)?'brush':isShape(t)?'shape':t;
for(const [t,tip] of STRIP_SCULPT.map(x=>[x[0],x[2]])){
  const b=document.createElement('button');b.dataset.pst=t;b.title=tip;b.innerHTML=`<svg class="ic"><use href="${SCULPT[t]}"/></svg>`;b.append(STRIP_SCULPT.find(x=>x[0]===t)[1]);b.onclick=()=>pickTool(t);$('pbSculpt').append(b);
}
// what the bar, the toolbar's paint button and the edge sliders show (from setPaintTool, setTool and showInk)
function phoneSync(){
  const never=aperOn(),on=cmdPainting(),t=paintTool;if(t!=='erase')phonePaint=never&&!APER_TOOLS.includes(t)?'pencil':t;
  if(phone()){
    const [name,icon]=DOCK_TOOLS[dockKind(phonePaint)]||DOCK_TOOLS.brush;
    for(const b of document.querySelectorAll('#strip [data-tool=paint],#strip [data-atool=doodle]')){
      if(b.lastChild.textContent!==name){b.lastChild.textContent=name;b.querySelector('use').setAttribute('href',icon);}
      pressed(b,on&&t!=='erase');
    }
  }else for(const [q,name,icon] of [['[data-tool=paint]','Paint','#i-brush'],['[data-atool=doodle]','Doodle','#i-brush']]){
    const b=document.querySelector('#strip '+q);if(b.lastChild.textContent!==name){b.lastChild.textContent=name;b.querySelector('use').setAttribute('href',icon);}
  }
  pressed($('dockErase'),on&&t==='erase');
  const sculpt=!never&&!!SCULPT[tool];$('phoneBar').hidden=!sculpt&&!on;$('pbSculpt').hidden=!sculpt;$('pbPaint').hidden=!on;
  const edge=never&&document.body.dataset.adraw==='push';$('pbNever').hidden=!edge;if(edge){$('phoneBar').hidden=false;const can=canPushEdge();$('pbRandom').hidden=$('pbEdge').hidden=!can;$('pbNote').hidden=can;$('pbNote').textContent=$('edgeHint').textContent;}
  for(const b of $('pbSculpt').children)pressed(b,b.dataset.pst===tool);
  $('pbInk').hidden=$('inkBtn').hidden;$('pbInk').firstElementChild.className=$('inkDot').className;$('pbInk').firstElementChild.style.background=$('inkDot').style.background;
  const kind=dockKind(t),lab=kind==='brush'||kind==='stamp'?$('brushLibName').textContent:kind==='fill'?(fillKind==='gradient'?'Gradient':'One colour'):kind==='text'?FONTS[$('textFont').value][0]:DOCK_SHAPES[t]||'';
  $('pbBrush').hidden=!lab;$('pbBrush').firstElementChild.textContent=lab;
  $('pbFx').hidden=!fxTool(t);$('pbFx').firstElementChild.textContent=$('fxNow').textContent;
  $('pbLayers').hidden=never;$('pbObjects').hidden=never;edgeSync();
}
// the paint button gives back what was in hand before the eraser; the eraser's own button turns to it and, pressed again, back
for(const q of ['#strip [data-tool=paint]','#strip [data-atool=doodle]'])document.querySelector(q).addEventListener('click',()=>{if(phone()&&paintTool==='erase')setPaintTool(phonePaint);});
$('dockErase').onclick=()=>{if(cmdPainting()&&paintTool==='erase')setPaintTool(phonePaint);else cmdPaint('erase');if(AWAY.includes(shown))showPage(toolPage());};
$('dockRepeat').onclick=()=>{const open=$('repPop').hidden;if(!folded())fold(true);popOpen('repeat',open);};
$('dockShare').onclick=()=>openExport();
$('pbInk').onclick=()=>colourPop();
$('pbBrush').onclick=()=>{const k=dockKind(paintTool);if(k==='brush'||k==='stamp')galOpen();else if(k==='fill'){fillKind=fillKind==='gradient'?'plain':'gradient';setPaintTool('fill');}else fold(false);};
$('pbFx').onclick=()=>popOpen('fx');$('pbLayers').onclick=()=>popOpen('layers');
$('pbRandom').onclick=()=>$('arandom').click();$('pbEdge').onclick=()=>popOpen('edge');
$('pbAll').onclick=()=>{if(AWAY.includes(shown))showPage(toolPage());fold(false);};
// the menu's own buttons run commands (35); the sheet goes first, so what they do can be seen
for(const b of document.querySelectorAll('#more [data-cmd]'))b.onclick=()=>{const c=cmdById.get(b.dataset.cmd);fold(true);cmdRun(c);};

// ----- sliders at the edge. Dragging moves the value from where it was, so touching one never makes it jump
const EDGE={edgeA:{},edgeB:{}};
// which settings they hold, for the tool in hand: [setting, label, how the bubble shows it]
function edgeWhat(){
  if(showSt&&showSt.playing)return [];   // (43: they would lie over the copies, and no tool is in use)
  if(cmdPainting()){const t=paintTool;return t==='fill'?[['tol','Tolerance'],['op','Opacity']]:t==='pick'||t==='select'||t==='thread'?[]:t==='stamp'?[['pen','Size']]:[['pen','Size'],['op','Opacity']];}
  return aperOn()?($('akind').value==='hat'&&document.body.dataset.adraw==='push'?[['ahat','Shape']]:[]):tool==='push'?[['brush','Size'],['strength','Strength']]:tool==='add'||tool==='remove'?[['brush','Size']]:[];
}
const edgeShare=id=>{const r=$(id),a=+r.min,b=+r.max,v=val(id);return id==='pen'?Math.log(v/a)/Math.log(b/a):(v-a)/(b-a);};
const edgeText=(id,v)=>id==='op'||id==='tol'?Math.round(v)+'%':String(Math.round(v*10)/10);
function edgeSync(){
  const w=edgeWhat();
  ['edgeA','edgeB'].forEach((k,i)=>{
    const el=$(k),x=w[i];if(el.hidden!==!x)el.hidden=!x;if(!x)return;
    const [id,name]=x,v=val(id);EDGE[k].id=id;EDGE[k].name=name;
    el.querySelector('i').style.height=100*Math.max(0,Math.min(1,edgeShare(id)))+'%';el.querySelector('b').textContent=name;
    el.title=`${name}: drag up for more, down for less`;el.setAttribute('aria-label',name);
    for(const [a,b] of [['valuemin',+$(id).min],['valuemax',+$(id).max],['valuenow',v],['valuetext',edgeText(id,v)]])el.setAttribute('aria-'+a,b);
  });
}
function edgeSet(id,share){
  const r=$(id),a=+r.min,b=+r.max,s=Math.max(0,Math.min(1,share));
  setSlider(id,id==='pen'?Math.round(a*Math.pow(b/a,s)*10)/10:a+(b-a)*s);r.dispatchEvent(new Event('input'));edgeSync();
}
// the bubble beside the finger: the number, and for a size the brush as big as it will draw
function edgeTip(el,id){
  const t=$('edgeTip');if(!el){t.hidden=true;return;}
  const r=el.getBoundingClientRect(),M=screen(),d=id==='pen'?(aperOn()?val('pen')*APER_PEN*val('azoom'):val('pen')*bu()*M.s):id==='brush'?(tool==='push'?2*pushRadius(M):(2*bv()-1)*M.s):0;
  t.hidden=false;const c=t.querySelector('i');c.hidden=!d;c.style.width=c.style.height=Math.min(220,Math.max(2,d))+'px';t.querySelector('b').textContent=edgeText(id,val(id));
  t.style.left=r.right+10+'px';t.style.top=r.top+r.height/2+'px';
}
for(const k in EDGE){
  const el=$(k),E=EDGE[k];
  el.onpointerdown=e=>{e.preventDefault();E.d={y:e.clientY,s:edgeShare(E.id),h:el.clientHeight,id:e.pointerId};el.setPointerCapture(e.pointerId);edgeTip(el,E.id);};
  el.onpointermove=e=>{if(E.d&&e.pointerId===E.d.id){edgeSet(E.id,E.d.s+(E.d.y-e.clientY)/E.d.h);edgeTip(el,E.id);}};
  el.onpointerup=el.onpointercancel=()=>{E.d=null;$(E.id).dispatchEvent(new Event('change'));edgeTip(null);};
  el.onkeydown=e=>{const by={ArrowUp:0.05,ArrowRight:0.05,ArrowDown:-0.05,ArrowLeft:-0.05}[e.key];if(by){e.preventDefault();e.stopPropagation();edgeSet(E.id,edgeShare(E.id)+by);}};
}
for(const id of ['pen','op','tol','brush','strength','ahat'])for(const x of [id,id+'N'])$(x).addEventListener('input',edgeSync);
new MutationObserver(phoneSync).observe(document.body,{attributes:true,attributeFilter:['data-aper','data-adraw','data-inhand']});
addEventListener('resize',phoneSync);
phoneSync();
