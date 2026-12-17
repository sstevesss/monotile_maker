// ---------- the object list (I8 step 3) ----------
// A pop-up (POPS.objects, #objectsPop; a sheet on phones) listing the objects of the layer in hand, top first: a picture, a name
// (its own, or colour and kind, numbered from the bottom when alike), the kind, and an eye. A click picks the object with Select
// (Shift adds), a group row picks the whole group, the eye hides it everywhere (hd), a double-click on the name renames it, the
// grip drags it to a new place, the buttons below restack, move to another layer and group. The data and the changes are in 08j.
// The rows are made again only when the list, the groups, the layer, the search or the look changed (objSig); picking only changes
// their classes. Pointing at a row outlines that object on the drawing (objDraw, from draw()). State is var: syncControls runs
// this before the file has loaded.
var objReady=false,objSearch='',objSig=null,objRows=[],objEditing=false,objHover=null,objVer=0,objDrag=null;
var objThumbs=new WeakMap();
const OBJ_ROWS=200;      // the most rows shown when not searching
const OBJ_PX=104;        // thumbnails are drawn at this size (shown at 44 to 52)
function objThumb(gs,bg){
  if(gs.length===1){const c=objThumbs.get(gs[0]);if(c&&c.bg===bg)return c.cv;}
  const cv=document.createElement('canvas');cv.width=cv.height=OBJ_PX;const x=cv.getContext('2d');
  x.fillStyle=bg;x.fillRect(0,0,OBJ_PX,OBJ_PX);
  const B=Bm();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const g of gs){
    const q=selSamples(g),pad=((g.w||0)/2+(g.k==='dots'?g.r:0));
    for(let i=0;i<q.length;i+=2){const X=B[0]*q[i]+B[2]*q[i+1],Y=B[1]*q[i]+B[3]*q[i+1];if(X-pad<x0)x0=X-pad;if(X+pad>x1)x1=X+pad;if(Y-pad<y0)y0=Y-pad;if(Y+pad>y1)y1=Y+pad;}
  }
  if(x0<=x1){
    const w=Math.max(x1-x0,0.3),h=Math.max(y1-y0,0.3),k=OBJ_PX*0.82/Math.max(w,h),ox=OBJ_PX/2-k*(x0+x1)/2,oy=OBJ_PX/2-k*(y0+y1)/2;
    const X=comp([k,0,0,k,ox,oy],B);
    for(const g of gs){x.save();try{drawRec(x,g.e?{...g,e:undefined,c:'#8a8a8a'}:g,X,B);}catch(e){}x.restore();}
  }
  if(gs.length===1)objThumbs.set(gs[0],{bg,cv});
  return cv;
}
const objIcon=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;
// the rows to show, top first: [{type:'o'|'g', g, gs (a group's parts, top first), gi, kid, name, sub}], and how many objects there are
function objModel(cur){
  const list=objectsOf(S.art,cur),names=new Map();objNames(list).forEach((n,i)=>names.set(list[i],n));
  const words=objSearch.toLowerCase().split(/\s+/).filter(Boolean),rows=[];
  const oRow=(g,kid)=>({type:'o',g,gi:g.gi||0,kid,name:names.get(g),sub:objKind(g)[1]});
  const hay=r=>(r.name+' '+objKind(r.g)[1]+' '+objKind(r.g)[0]+' '+objColour(r.g)).toLowerCase();
  if(words.length){
    for(let i=list.length-1;i>=0;i--){const r=oRow(list[i],false),h=hay(r);if(words.every(w=>h.includes(w)))rows.push(r);}
    const seen=new Set();
    for(const g of list)if(g.gi&&!seen.has(g.gi)){seen.add(g.gi);const gs=groupMembers(g).reverse(),nm=groupName(g.gi);
      if(words.every(w=>nm.toLowerCase().includes(w)||'group'.includes(w)))rows.unshift({type:'g',gi:g.gi,gs,name:nm,sub:'Group of '+gs.length});}
    return {rows,total:list.length,all:rows.length};
  }
  const lay=objLayout(S.art),L=lay.lays.get(cur),units=L?L.units:[];
  let more=0;
  for(let u=units.length-1;u>=0;u--){
    const un=units[u],gs=un.runs.map(i=>lay.runs[i].g).reverse();
    if(rows.length>=OBJ_ROWS){more+=gs.length;continue;}
    if(un.gi){
      const nm=groupName(un.gi);rows.push({type:'g',gi:un.gi,gs,name:nm,sub:'Group of '+gs.length,g:gs[0]});
      if(objOpened.has(un.gi))for(const g of gs)rows.push(oRow(g,true));
    }else rows.push(oRow(gs[0],false));
  }
  return {rows,total:list.length,more};
}
function objBg(){return getComputedStyle($('objectsPop')).getPropertyValue('--chip').trim()||'#eee';}
function objMake(r,i,bg,picked){
  const el=document.createElement('div'),hid=r.type==='g'?r.gs.every(g=>g.hd):!!r.g.hd;
  el.className='orow'+(r.type==='g'?' grp':'')+(r.kid?' kid':'')+(hid?' off':'');el.dataset.i=i;el.setAttribute('role','option');
  const grip=document.createElement('span');grip.className='og';grip.innerHTML='<svg><use href="#i-grip"/></svg>';grip.title='Drag to move it in front of or behind the others';grip.setAttribute('aria-hidden','true');
  el.append(grip);
  if(r.type==='g'){
    const t=document.createElement('button');t.className='ot';t.textContent=objOpened.has(r.gi)?'▼':'▶';t.setAttribute('aria-label',(objOpened.has(r.gi)?'Close ':'Open ')+r.name);
    t.title=objOpened.has(r.gi)?'Close this group':'Open this group to see its parts';t.setAttribute('aria-expanded',objOpened.has(r.gi));el.append(t);
  }
  // the picture is drawn when the row comes into view (objSeen), so opening a long list costs only the rows you can see
  const pic=document.createElement('canvas');pic.width=pic.height=OBJ_PX;pic.setAttribute('aria-hidden','true');
  el._pic=()=>pic.getContext('2d').drawImage(objThumb(r.type==='g'?r.gs.slice().reverse():[r.g],bg),0,0);
  const tx=document.createElement('span'),b=document.createElement('b'),sm=document.createElement('small');tx.className='on_';b.textContent=r.name;b.title=r.type==='g'?'Double-click to rename this group':'Double-click to rename';sm.textContent=r.sub;tx.append(b,sm);
  const eye=document.createElement('button');eye.className='oe';eye.setAttribute('aria-label',(hid?'Show ':'Hide ')+r.name);
  eye.title=hid?'Hidden: click to show it again, in every copy':'Click to hide it, in every copy and in every picture and file you save';eye.innerHTML=objIcon(hid?'eyeoff':'eye');
  el.append(pic,tx,eye);return el;
}
function objCurrent(){return paintLayer();}
var objIO=null;
function objWatch(list){
  if(objIO)objIO.disconnect();
  if(!self.IntersectionObserver){for(const el of list.children)if(el._pic)el._pic();return;}
  objIO=new IntersectionObserver(es=>{for(const en of es)if(en.isIntersecting){objIO.unobserve(en.target);if(en.target._pic)en.target._pic();}},{root:list,rootMargin:'120px 0px'});
  for(const el of list.children)if(el._pic)objIO.observe(el);
}
// the list, rebuilt when something it shows changed
function objBuildList(force){
  const pop=$('objectsPop'),list=$('objList'),cur=objCurrent(),Ly=cur?layerById(cur):null,bg=objBg();
  const sig=[S.art,S.groups,cur,objSearch,objVer,bg,Ly&&Ly.name];
  if(!force&&objSig&&sig.every((v,i)=>v===objSig[i]))return false;
  objSig=sig;
  const foot=['objTop','objUp','objDown','objBottom','objLayer','objGroup','objUngroup'];
  if(!cur){
    list.replaceChildren();objRows=[];$('objCount').textContent='The Old painting is one picture, not objects.';$('objMore').hidden=true;$('objFind').disabled=true;
    for(const id of foot)$(id).disabled=true;return true;
  }
  $('objFind').disabled=false;
  const m=objModel(cur),picked=objPicked();objRows=m.rows;
  list.replaceChildren(...m.rows.map((r,i)=>objMake(r,i,bg,picked)));objWatch(list);
  $('objCount').textContent=m.all!==undefined?`On ${Ly.name} · ${m.all} of ${m.total} objects match`:`On ${Ly.name} · ${m.total} object${m.total===1?'':'s'}${m.total?', top first':''}`;
  $('objMore').hidden=!m.more;if(m.more)$('objMore').textContent=`Showing the top ${OBJ_ROWS}. Type in the box above to find the ${m.more} older ones.`;
  if(!m.rows.length){const e=document.createElement('p');e.className='objNone';e.style.cssText='margin:8px 4px;font-size:12.5px;opacity:.75';e.textContent=objSearch?'Nothing matches that.':'Nothing is painted on this layer yet.';list.append(e);}
  return true;
}
// which rows are picked, and what the buttons can do now
function objMark(){
  const pop=$('objectsPop');if(!objReady||pop.hidden)return;
  const P=objPicked(),on=r=>r.type==='g'?r.gs.every(g=>P.has(g)):P.has(r.g),fullGi=new Set();
  for(const r of objRows)if(r.type==='g'&&on(r))fullGi.add(r.gi);
  [...$('objList').children].forEach(el=>{
    const r=objRows[+el.dataset.i];if(!r)return;const o=on(r),inGrp=r.kid&&fullGi.has(r.gi);
    el.classList.toggle('on',o&&!inGrp);el.classList.toggle('in',!!inGrp&&o);el.setAttribute('aria-selected',o);
  });
  const any=P.size>0,hasG=[...P].some(g=>g.gi),many=new Set([...P].flatMap(g=>groupMembers(g))).size>1;
  for(const id of ['objTop','objUp','objDown','objBottom','objLayer'])$(id).disabled=!any;
  $('objGroup').disabled=!many;$('objUngroup').disabled=!hasG;$('objLayer').hidden=layersOf(S).length<2;
}
function objSelSync(){if(objReady&&!$('objectsPop').hidden&&!objEditing)objMark();}
function objSync(force){
  if(!objReady)return;const pop=$('objectsPop');if(!pop||pop.hidden||!S)return;
  if(tool!=='paint'){popOpen('objects',false);return;}
  if(objEditing)return;
  objBuildList(force);objMark();
}
function objShown(open){
  if(!open){objHover=null;objSig=null;$('objLayers').hidden=true;objEditing=false;redraw();return;}
  objSig=null;objBuildList(true);objMark();
}
// ----- the rows: pick, eye, open, rename
function objRowOf(e){const el=e.target.closest('.orow');return el?{el,r:objRows[+el.dataset.i]}:null;}
$('objList').addEventListener('click',e=>{
  const o=objRowOf(e);if(!o||objEditing)return;const {r}=o;
  if(e.target.closest('.og'))return;
  if(e.target.closest('.oe')){objHide(r.type==='g'?r.gs:[r.g],!(r.type==='g'?r.gs.every(g=>g.hd):r.g.hd));return;}
  if(e.target.closest('.ot')){if(objOpened.has(r.gi))objOpened.delete(r.gi);else objOpened.add(r.gi);objVer++;objSync();return;}
  if(e.target.closest('input'))return;
  if(r.type==='g'||!r.g.hd)objPick(r.type==='g'?r.gs:[r.g],e.shiftKey||e.ctrlKey||e.metaKey);
  else say('That one is hidden. Click the eye to show it, then pick it.');
});
$('objList').addEventListener('dblclick',e=>{
  const o=objRowOf(e);if(!o||!e.target.closest('.on_'))return;
  const {el,r}=o,b=el.querySelector('b'),inp=document.createElement('input');inp.type='text';inp.maxLength=60;inp.value=r.type==='g'?r.name:r.g.nm||'';inp.placeholder=r.type==='g'?'Group name':r.name;
  inp.setAttribute('aria-label','Name');objEditing=true;b.replaceWith(inp);inp.focus();inp.select();
  let done=false;const end=ok=>{if(done)return;done=true;objEditing=false;
    if(ok){if(r.type==='g')groupRename(r.gi,inp.value);else objRename(r.g,inp.value);}
    objSig=null;objSync(true);};
  inp.onkeydown=k=>{k.stopPropagation();if(k.key==='Enter'){k.preventDefault();end(true);}else if(k.key==='Escape'){k.preventDefault();end(false);}};
  inp.onblur=()=>end(true);
});
// pointing at a row outlines its object on the drawing
$('objList').addEventListener('pointerover',e=>{
  const o=e.pointerType==='touch'?null:objRowOf(e);const gs=o?o.r.type==='g'?o.r.gs:[o.r.g]:null;
  if((objHover&&objHover.gs[0])===(gs&&gs[0])&&(objHover?objHover.gs.length:0)===(gs?gs.length:0))return;
  objHover=gs?{gs}:null;redraw();
});
$('objList').addEventListener('pointerleave',()=>{if(objHover){objHover=null;redraw();}});
function objDraw(c,M){
  if(!objHover||drag||$('objectsPop').hidden||$('morph').checked)return;
  const gs=objHover.gs.filter(g=>S.art.some(r=>r.g===g));if(!gs.length)return;
  const items=objItems(gs),b=selBox(items,M),cs=selCorners(b,M),p=new Path2D();p.moveTo(...cs[0]);for(const q of cs.slice(1))p.lineTo(...q);p.closePath();
  c.setLineDash([]);c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=3;c.stroke(p);c.setLineDash([6,4]);c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke(p);c.setLineDash([]);
}
// ----- dragging a row to a new place (the grip; works with a finger too)
$('objList').addEventListener('pointerdown',e=>{
  const grip=e.target.closest('.og');if(!grip||e.button>0||objEditing)return;
  const o=objRowOf(e);if(!o)return;e.preventDefault();
  const list=$('objList');grip.setPointerCapture(e.pointerId);
  objDrag={el:o.el,r:o.r,y0:e.clientY,on:false,to:null,id:e.pointerId};
  const gap=document.createElement('div');gap.className='ogap';gap.hidden=true;list.append(gap);objDrag.gap=gap;
  const move=ev=>{
    const d=objDrag;if(!d)return;
    if(!d.on&&Math.abs(ev.clientY-d.y0)>5){d.on=true;d.el.classList.add('dragging');}
    if(!d.on)return;
    d.el.style.transform=`translateY(${ev.clientY-d.y0}px)`;
    // the row the pointer is over (rows of its own kind only): above its middle = in front of it
    d.to=null;gap.hidden=true;const lr=list.getBoundingClientRect();
    for(const el of list.querySelectorAll('.orow')){
      if(el===d.el)continue;const rr=objRows[+el.dataset.i],b=el.getBoundingClientRect();
      if(ev.clientY<b.top||ev.clientY>b.bottom)continue;
      const ok=d.r.kid?rr.kid&&rr.gi===d.r.gi:!rr.kid;if(!ok)break;
      const above=ev.clientY<b.top+b.height/2;d.to={r:rr,above};
      gap.hidden=false;gap.style.top=(above?b.top-lr.top-1:b.bottom-lr.top-1)+list.scrollTop+'px';break;
    }
    if(ev.clientY<lr.top+24)list.scrollTop-=8;else if(ev.clientY>lr.bottom-24)list.scrollTop+=8;
  };
  const end=ev=>{
    grip.removeEventListener('pointermove',move);grip.removeEventListener('pointerup',end);grip.removeEventListener('pointercancel',end);
    const d=objDrag;objDrag=null;if(!d)return;gap.remove();d.el.classList.remove('dragging');d.el.style.transform='';
    if(d.on&&d.to&&ev.type==='pointerup'){
      const g=d.r.g||d.r.gs[0],t=d.to.r.g||d.to.r.gs[0],out=objMoveTo(S.art,g,t,d.to.above);
      if(out!==S.art)objStep(()=>{S.art=out;});
    }
    // a drag is not a click
    if(d.on){const sw=ev2=>ev2.stopPropagation();list.addEventListener('click',sw,true);setTimeout(()=>list.removeEventListener('click',sw,true),60);}
  };
  grip.addEventListener('pointermove',move);grip.addEventListener('pointerup',end);grip.addEventListener('pointercancel',end);
});
// ----- the buttons
$('objTop').onclick=()=>objRestackNow('top');$('objUp').onclick=()=>objRestackNow('up');
$('objDown').onclick=()=>objRestackNow('down');$('objBottom').onclick=()=>objRestackNow('bottom');
$('objGroup').onclick=()=>objGroupNow();$('objUngroup').onclick=()=>objUngroupNow();
$('objLayer').onclick=()=>{
  const m=$('objLayers');if(!m.hidden){m.hidden=true;return;}
  m.replaceChildren(...layersOf(S).slice().reverse().map(L=>{const b=document.createElement('button');b.setAttribute('role','menuitem');b.textContent=L.name;b.title='Move the picked objects to '+L.name;b.onclick=()=>{m.hidden=true;objToLayerNow(L.id);};return b;}));
  m.hidden=false;
};
$('objFind').addEventListener('input',()=>{objSearch=$('objFind').value;objSync();});
// Esc in the box clears the search first, then closes the list
$('objFind').addEventListener('keydown',e=>{if(e.key!=='Escape')return;e.stopPropagation();e.preventDefault();if($('objFind').value){$('objFind').value='';objSearch='';objSync();}else popBack();});
$('objectsPop').addEventListener('pointerdown',e=>{if(!e.target.closest('#objLayers,#objLayer'))$('objLayers').hidden=true;});
$('pbObjects').onclick=()=>popOpen('objects');
objReady=true;
