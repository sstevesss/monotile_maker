// ---------- layers panel (paint update P5) ----------
// In the Colours panel, folded to one line ("Layers: Layer 2") until opened. The list shows the top layer first, each with
// an eye, its name and its opacity and blend mode; the Old painting (pixels from before strokes) sits at the bottom when
// the design has one. Clicking a layer paints on it; dragging moves it; double-clicking the name renames it. Every change
// can be undone. syncLayers runs from syncControls (also while the page starts), so these are function declarations.
var layerUndo=null;  // the design before a slider drag, remembered once the drag ends
function layerRow(id,name,note,hidden,on){
  const r=document.createElement('div');r.className='lay'+(hidden?' off':'');r.dataset.ly=id;r.setAttribute('role','option');
  r.setAttribute('aria-selected',on);
  const eye=document.createElement('button');eye.className='b lyEye';eye.setAttribute('aria-label',hidden?'Show '+name:'Hide '+name);
  eye.title=hidden?'Hidden: click to show this layer':'Click to hide this layer';
  eye.innerHTML=`<svg class="ic"><use href="#i-${hidden?'eyeoff':'eye'}"/></svg>`;
  const nm=document.createElement('span');nm.className='nm';nm.textContent=name;nm.title=id?'Double-click to rename':'The painting from before layers. It can only be rubbed out';
  const op=document.createElement('span');op.className='op';op.textContent=note;
  r.append(eye,nm,op);return r;
}
function syncLayers(){
  const list=$('layerList');if(!list||!S)return;
  const L=layersOf(S),cur=paintLayer(),hasOld=S.paint.some(Boolean),editing=list.querySelector('input');if(editing)return;
  const note=(op,blend)=>Math.round(op*100)+'%'+(blend&&blend!=='normal'?' · '+BLENDS[blend]:'');
  // the rows are made again only when something in them changed (a click that only picks a layer keeps them, so a
  // double-click on a name still reaches it)
  const want=L.slice().reverse().map(Ly=>[Ly.id,Ly.name,note(Ly.op,Ly.blend),Ly.hide]);
  if(hasOld){const o=oldOf(S);want.push([0,'Old painting',note(o.op),o.hide]);}
  const sig=JSON.stringify(want);
  if(list.dataset.sig!==sig){list.dataset.sig=sig;list.replaceChildren(...want.map(([id,name,n,h])=>layerRow(id,name,n,h,id===cur)));}
  else for(const r of list.children)r.setAttribute('aria-selected',+r.dataset.ly===cur);
  const now=cur===0?{name:'Old painting',op:oldOf(S).op,blend:'normal'}:layerById(cur);
  $('layerNow').textContent=$('layersBtnNow').textContent=now.name;
  if(document.activeElement!==$('lyop')&&document.activeElement!==$('lyopN')){$('lyop').value=Math.round(now.op*100);$('lyopN').value=$('lyop').value;}
  if(!$('lyBlend').options.length)for(const [k,v] of Object.entries(BLENDS))$('lyBlend').append(new Option(v,k));
  $('lyBlend').value=now.blend;$('lyBlendRow').hidden=cur===0;
  $('lyAdd').disabled=L.length>=LAYERS_MAX;
  $('lyMerge').disabled=cur===0||L.findIndex(x=>x.id===cur)<1;
  $('lyDel').disabled=cur!==0&&L.length===1&&!layerArt(S.art,cur).length;
}
// a change to the layers, as one step to undo
function layerStep(fn){textSettle();const before=copy(S);const r=fn();if(changed(before)){remember(before);refresh();}else syncLayers();textRebase();return r;}
$('lyAdd').onclick=()=>{if(!layerStep(layerAdd))say('That is the most layers a design can have ('+LAYERS_MAX+').');};
$('lyMerge').onclick=()=>layerStep(()=>layerMergeDown(paintLayer()));
$('lyDel').onclick=()=>{
  const cur=paintLayer();
  if(cur===0){layerStep(()=>{S.paint=[null,null];curLayer=layersOf(S).at(-1).id;});return;}
  const Ly=layerById(cur),n=layerArt(S.art,cur).length;
  const go=()=>layerStep(()=>layerDelete(cur));
  if(n)ask(`Delete "${Ly.name}" and everything painted on it? (Undo brings it back.)`,go,null,['Delete','Keep it'],true);else go();
};
$('lyBlend').onchange=()=>layerStep(()=>layerChange(paintLayer(),{blend:$('lyBlend').value}));
// the opacity slider shows the change at once and is one Undo step when let go
function layerOpacity(){
  const cur=paintLayer(),v=Math.min(100,Math.max(0,val('lyop')))/100;if(!layerUndo){textSettle();layerUndo=copy(S);}
  if(cur===0)S.old=Object.freeze({op:v,hide:oldOf(S).hide});else layerChange(cur,{op:v});
  autosave();redraw();
}
function layerOpacityDone(){if(!layerUndo)return;const b=layerUndo;layerUndo=null;if(changed(b))remember(b);syncLayers();textRebase();}
for(const id of ['lyop','lyopN']){$(id).addEventListener('input',layerOpacity);$(id).addEventListener('change',layerOpacityDone);}
// the list: the eye, picking, renaming and dragging
let lyDrag=null;
$('layerList').addEventListener('pointerdown',e=>{
  const row=e.target.closest('.lay');if(!row||e.target.closest('input'))return;
  const id=+row.dataset.ly;
  if(e.target.closest('.lyEye')){
    layerStep(()=>{if(id===0)S.old=Object.freeze({op:oldOf(S).op,hide:!oldOf(S).hide});else layerChange(id,{hide:!layerById(id).hide});});
    e.preventDefault();return;
  }
  if(curLayer!==id){curLayer=id;syncLayers();}
  if(id===0)return;
  const r=$('layerList').querySelector(`[data-ly="${id}"]`);r.setPointerCapture(e.pointerId);
  lyDrag={id,y:e.clientY,row:r,moved:false,to:-1};
});
$('layerList').addEventListener('pointermove',e=>{
  if(!lyDrag)return;const d=lyDrag;
  if(!d.moved&&Math.abs(e.clientY-d.y)<6)return;
  d.moved=true;d.row.classList.add('lifted');d.row.style.transform=`translateY(${e.clientY-d.y}px)`;
  // where it would go: the place among the other layer rows nearest the pointer (rows show the top layer first)
  const rows=[...$('layerList').querySelectorAll('.lay')].filter(x=>x!==d.row&&x.dataset.ly!=='0');
  let above=rows.length;for(let i=0;i<rows.length;i++){const b=rows[i].getBoundingClientRect();if(e.clientY<b.top+b.height/2){above=i;break;}}
  for(const x of rows)x.classList.remove('gapAbove','gapBelow');
  if(above<rows.length)rows[above].classList.add('gapAbove');else if(rows.length)rows[rows.length-1].classList.add('gapBelow');
  d.to=rows.length-above;  // index in S.layers (bottom first) once the dragged one is taken out
});
function layerDrop(){
  const d=lyDrag;lyDrag=null;if(!d)return;
  d.row.classList.remove('lifted');d.row.style.transform='';
  for(const x of $('layerList').children)x.classList.remove('gapAbove','gapBelow');
  if(d.moved&&d.to>=0&&!layerStep(()=>layerMove(d.id,d.to)))syncLayers();
}
$('layerList').addEventListener('pointerup',layerDrop);$('layerList').addEventListener('pointercancel',layerDrop);
$('layerList').addEventListener('dblclick',e=>{
  const row=e.target.closest('.lay'),nm=row&&row.querySelector('.nm');if(!nm||row.dataset.ly==='0')return;
  const id=+row.dataset.ly,Ly=layerById(id),inp=document.createElement('input');inp.value=Ly.name;inp.maxLength=40;
  inp.setAttribute('aria-label','Layer name');nm.replaceChildren(inp);inp.focus();inp.select();
  let done=false;
  const end=keep=>{if(done)return;done=true;const v=inp.value.trim();inp.remove();
    delete $('layerList').dataset.sig;
    if(keep&&v&&v!==Ly.name)layerStep(()=>layersSet(layersOf(S).map(x=>x.id===id?mkLayer(x.id,v,{op:x.op,blend:x.blend,hide:x.hide}):x)));else syncLayers();};
  inp.onkeydown=k=>{if(k.key==='Enter')end(true);else if(k.key==='Escape')end(false);k.stopPropagation();};
  inp.onblur=()=>end(true);
});
syncLayers();
