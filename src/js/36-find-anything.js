// ---------- R1 batch 6: the search window: everything the app can do, by typing a word ----------
// #cmdWin (Ctrl+K, / or the magnifying glass). It lists the commands (35) and, made fresh each time it opens, every kind of
// repeat, brush, stamp, shape, colour theme, starter, kind of file and setting. Old names ("Pattern", "Export", "More") say
// where the thing is now. Things that do not work in the editor showing stay listed, greyed, with the reason.
let cmdList=[],cmdRows=[],cmdAt=0,cmdRecent=[];
function cmdPoint(el){const r=el.closest('label,.sl')||el;r.scrollIntoView({block:'center'});el.focus();r.classList.add('here');setTimeout(()=>r.classList.remove('here'),1600);}
// show a setting where it lives: open its page (or bar), point at it and give it the keyboard
// the pop-up a setting lives in, if any
const CMD_POPS={view:['zoom','rot','azoom','arot'],rules:['smooth'],repeat:['angle','stretch','balance'],tiles:['aby']};
const cmdPopOf=id=>Object.keys(CMD_POPS).find(k=>CMD_POPS[k].includes(id))||cmdPopIn($(id));
// on a computer the paint settings are in pop-ups as well: by the box the setting is in
const cmdPopIn=el=>phone()||!folded()?'':el.closest('#fxBox')?'fx':el.closest('#layersBox')?'layers':el.closest('#magicBox')?'magic':el.closest('[data-page=Draw]')?'colour':'';
function cmdShow(id,name){
  popsClose();barePage(false);const el=$(id),page=el.closest('.page');
  // on a computer with the panel away, the settings that have a pop-up are shown there
  const pop=cmdPopOf(id);
  if(pop&&(pop==='repeat'||pop==='tiles'||!phone())){
    if(pop==='rules'&&(!SCULPT[tool]||tool==='curve'))setTool('push');
    if(['fx','layers','magic','colour'].includes(pop)){
      if(el.closest('#gradBox')){fillKind='gradient';cmdPaint('fill');}else if(!cmdPainting())cmdPaint(cmdBrush());
      if(aperOn())syncPage();
      if(pop==='colour')colourPop(true);else if($(POPS[pop].btn).offsetParent)popOpen(pop,true);
      for(let d=el.closest('details');d;d=d.parentElement.closest('details'))d.open=true;
    }else if(pop!=='rules'||$('rulesBtn').offsetParent){if(phone()&&!folded())fold(true);popOpen(pop,true);}
    const first={fx:'choose Neon or Metallic first (Solid middle is for Neon).',magic:'paint with a magic brush first, then reshape that stroke here.',colour:'only some gradients use it.'}[pop];
    if(!el.offsetParent){if(pop!=='fx')popsClose();say(`${name||'That setting'} is hidden just now: ${first||'it does nothing for this kind of tile.'}`);return;}
    cmdPoint(el);return;
  }
  if(page){
    const n=page.dataset.page;
    if(n==='Aperiodic'){if(document.body.dataset.adraw==='doodle')document.querySelector('[data-atool=push]').click();}
    else if(n==='Draw'&&!cmdPainting())cmdPaint(cmdBrush());
    if(shown!==n&&n!=='Aperiodic')showPage(n);
    if(folded()&&phone())fold(false);
    for(let d=el.closest('details');d;d=d.parentElement.closest('details'))d.open=true;
    if(phone())sizeSheet(sheetMost());
  }else if(el.closest('#edgeBar'))document.querySelector('[data-atool=push]').click();
  else if(el.closest('#sculptBar')&&(!SCULPT[tool]||tool==='curve'))setTool('push');
  if(!el.offsetParent){say(`${name||'That setting'} is hidden just now: it does nothing for this kind of tile or tool.`);return;}
  cmdPoint(el);if(el.disabled)say(`${name||'That setting'} is here, but does nothing for this kind of tile.`);
}
// a slider on the paint bar shows only with a tool that uses it: try the one in hand, then the tools that have it
function cmdBar(id,name){
  barePage(false);if(phone())fold(false);const el=$(id),was=paintTool,style=brushStyle;
  const tries=[()=>cmdPaint(aperOn()&&!APER_TOOLS.includes(was)?'pencil':was),()=>cmdPaint(cmdBrush()),()=>cmdPaint('erase'),
    ...(aperOn()?[]:[()=>{brushStyle='soft';cmdPaint('pencil');},()=>cmdPaint('spray'),()=>cmdPaint('fill')])];
  for(const go of tries){brushStyle=style;go();if(aperOn())syncPage();if(el.offsetParent){cmdPoint(el);return;}}
  brushStyle=style;cmdPaint(was);say(`${name} is not used by the tools here.`);
}
// settings whose label would not say enough on its own ('' = found another way, so not listed as a setting)
const CMD_NAMES={mirrorMarks:'Mirror marks',pushShow:'Show where a push comes out',aby:'What decides each tile’s colour',ashape:'Ready-made edge',lyBlend:'Layer blend',family:'',theme:'',atheme:'',fitWhich:'',night:'',anight:'',
  esoft:'Eraser soft edge',soft:'Brush soft edge',tol:'Fill tolerance',density:'Speckle density',pen:'Brush size (paint)',brush:'Brush size (sculpt)'};
function cmdAll(){
  const never=aperOn(),rep=never?'Only for tiles that repeat':'',tip1=c=>{const el=c.at&&document.querySelector(c.at);return c.tip||el&&tipWas.get(el)||'';};
  const out=COMMANDS.map(c=>({id:c.id,name:c.name,small:c.group,words:c.words||'',was:c.was||'',keys:keysShown(c).filter(k=>keySt.one||!keyPlain(k)),not:cmdNot(c),tip:tip1(c),go:()=>cmdRun(c)}));
  const add=(name,small,words,go,tip,not,was)=>out.push({name,small,words,was:was||'',keys:[],go,tip:tip||'',not:not||''});
  for(const [head,,keys] of REP_GROUPS.slice(1))for(const key of keys){const i=repInfo(key);
    add(i.name,'Way to repeat, '+(i.nick||i.mid)+', '+i.maths,head+(head==='With flips'?' mirrors':'')+' '+key+' '+i.orb+' '+i.tip+' symmetry'+(head==='Strips'?' frieze border band ribbon one way row':''),()=>{pickRepeat(key);say(i.name);},i.tip,'',i.was);}
  ['Coarse','Medium','Fine'].forEach((n,i)=>add('Detail: '+n,'Pattern','cells resolution smooth',()=>{document.querySelector(`[data-detail="${i}"]`).click();say('Detail: '+n.toLowerCase());},'',rep));
  for(const [k,name,tip,pick] of PLAIN)add('Brush: '+name,'Brush','paint draw',()=>{if(!cmdPainting())cmdPaint(cmdBrush());pick();},tip,k==='spray'?rep:'');
  for(const [name,pb,small] of [...READY.map(x=>[...x,'Pattern brush']),...brushList().map(pb=>[brushName(pb),pb,'Yours'])])
    add((pb.one?'Stamp: ':'Brush: ')+name,small,'paint draw magic pattern',()=>{curBrush=pb;cmdPaint('pattern');});
  for(const [k,name] of Object.entries(STAMP_NAMES))add('Stamp: '+name,'Stamp','sticker',()=>{$('stampKind').value=k;cmdPaint('stamp');},'',rep);
  for(const [k,name] of [['line','Line'],['rect','Rectangle'],['ellipse','Ellipse or circle'],['free','Freehand shape'],['tri','Triangle'],['ngon','Polygon (hexagon, pentagon...)'],['star','Star'],['round','Rounded rectangle'],['poly','Corners (click each corner)']])add('Shape: '+name,'Paint','draw',()=>cmdPaint(k),'',rep);
  if(S.art.some(hasEyes))add('No eyes','Look','eyes take off remove creature face',eyesOff,'Take the eyes off (Undo puts them back)',rep);
  const th=$(never?'atheme':'theme');
  for(const o of th.options)add('Tile colours: '+o.textContent,'Colours','theme palette scheme',()=>{th.value=o.value;th.dispatchEvent(new Event('change'));});
  for(const b of [...$('starters').children,...$('moreStarters').children])add('Starter design: '+b.textContent,'New','start example ready',()=>b.click(),b.title);
  for(const b of $('holidays').children)add('Holiday design: '+b.textContent,'New','start example ready holiday wrapping paper gift christmas hanukkah diwali lunar new year halloween easter birthday valentine',()=>b.click(),b.title);
  for(const b of $('xKinds').querySelectorAll('[data-x]'))if(!b.classList.contains(never?'tiles-only':'aper-only')&&b.dataset.x!=='link')
    add('Save: '+b.querySelector('b').textContent,'Share','download export file '+b.querySelector('small').textContent,()=>{openExport();b.click();},b.title);
  // every other setting: sliders and lists are shown where they are, ticks are switched on the spot
  for(const el of document.querySelectorAll(['.page','#sculptBar','#edgeBar','#paintBar'].map(p=>`${p} [data-slider],${p} label input[type=checkbox],${p} label select`).join())){
    const page=el.closest('.page'),pn=page?page.dataset.page:el.closest('#edgeBar')?'Aperiodic':'',bar=!!el.closest('#paintBar'),lab=el.closest('label');
    if(pn==='Aperiodic'?!never:never&&(!bar&&pn!=='Draw'||el.closest('.tiles-only')))continue;
    const sl=el.dataset.slider&&el.dataset.slider.split('|'),id=sl?sl[0]:el.id;if(!id||CMD_NAMES[id]==='')continue;
    let name=CMD_NAMES[id]||(sl?sl[1]:[...lab.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join(' ').replace(/\s+/g,' ').trim()||lab.textContent.trim());if(!name)continue;
    if(el.closest('#gradBox'))name='Gradient: '+name;else if(el.closest('#magicBox'))name='Last magic stroke: '+name;
    const tick=el.type==='checkbox',tip=$(id).title||'';
    add(name,tick?(el.checked?'Setting, on now':'Setting, off now'):'Setting',tip,()=>tick?cmdTick(id,name):bar?cmdBar(id,name):cmdShow(id,name),tip);
  }
  return out;
}
const cmdPlain=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/color/g,'colour').replace(/[^a-z0-9+]+/g,' ').trim();
const cmdOld=(c,q)=>q.length>2&&!!c.o&&c.o.startsWith(q);
// how well a command fits what was typed (lower is better, null = not at all): every word has to be found
function cmdScore(c,q,words){
  if(c.n===undefined){c.n=cmdPlain(c.name);c.w=cmdPlain(c.words+' '+c.small);c.o=cmdPlain(c.was);}
  if(cmdOld(c,q))return -4;
  let s=c.n===q?-5:c.n.startsWith(q)?-1:0;const n=' '+c.n+' ',o=' '+c.w+' ';
  for(const w of words){
    const v=n.includes(' '+w+' ')?0:n.includes(' '+w)?1:o.includes(' '+w+' ')?3:o.includes(' '+w)?4:w.length>2&&n.includes(w)?5:-1;if(v<0)return null;s+=v;
  }
  return s+(c.not?3:0)+(c.id?0:0.5);
}
function cmdFind(){
  const q=cmdPlain($('cmdIn').value),words=q.split(' ').filter(Boolean),box=$('cmdRows');
  if(words.length)cmdRows=cmdList.map((c,i)=>[cmdScore(c,q,words),i,c]).filter(x=>x[0]!==null).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).slice(0,40).map(x=>x[2]);
  else if($('cmdIn').value.trim())cmdRows=[];
  // nothing typed yet: what was used last, then the commands
  else{const last=cmdRecent.map(n=>cmdList.find(c=>c.name===n)).filter(Boolean);cmdRows=[...last,...cmdList.filter(c=>c.id&&c.id!=='find'&&!c.not&&!last.includes(c))];}
  box.replaceChildren(...cmdRows.map((c,i)=>{
    const r=document.createElement('div'),n=document.createElement('span'),s=document.createElement('small'),k=document.createElement('span');
    r.id='cmd'+i;r.setAttribute('role','option');r.className='cmdRow'+(c.not?' not':'');r.title=c.tip||c.name;if(c.not)r.setAttribute('aria-disabled','true');
    n.textContent=c.name;s.textContent=c.not||(words.length&&cmdOld(c,q)&&!c.n.startsWith(q)?`“${c.was}” is here now`:!words.length&&cmdRecent.includes(c.name)?'Used just now':c.small);
    k.className='cmdKeys';if(c.keys.length)k.append(...keyKbds(c.keys[0]));
    r.append(n,s,k);r.onclick=()=>{cmdAt=i;cmdGo();};r.onpointermove=()=>{if(cmdAt!==i){cmdAt=i;cmdMark();}};return r;}));
  $('cmdNone').hidden=cmdRows.length>0;cmdAt=0;box.scrollTop=0;cmdMark();
}
function cmdMark(scroll){
  const rows=$('cmdRows').children;for(let i=0;i<rows.length;i++)rows[i].setAttribute('aria-selected',i===cmdAt);
  const r=rows[cmdAt];if(r){$('cmdIn').setAttribute('aria-activedescendant',r.id);if(scroll)r.scrollIntoView({block:'nearest'});}else $('cmdIn').removeAttribute('aria-activedescendant');
}
function cmdOpen(){
  if($('cmdWin').open)return;
  cmdList=cmdAll();$('cmdIn').value='';$('cmdWin').showModal();cmdFind();$('cmdIn').focus();
}
function cmdGo(){
  const c=cmdRows[cmdAt];if(!c||c.not)return;
  cmdRecent=[c.name,...cmdRecent.filter(n=>n!==c.name)].slice(0,5);
  $('cmdWin').close();popsClose();if(document.activeElement)document.activeElement.blur();
  c.go();
}
$('cmdIn').oninput=cmdFind;
$('cmdIn').onkeydown=e=>{
  const n=cmdRows.length,by={ArrowDown:1,ArrowUp:-1,PageDown:8,PageUp:-8}[e.key];
  if(by){e.preventDefault();if(n){cmdAt=Math.abs(by)===1?(cmdAt+by+n)%n:Math.max(0,Math.min(n-1,cmdAt+by));cmdMark(true);}}
  else if(e.key==='Enter'&&!e.isComposing){e.preventDefault();cmdGo();}
};
shutOutside($('cmdWin'));
$('cmdClose').onclick=()=>$('cmdWin').close();
$('findBtn').onclick=cmdOpen;
keysMake();keyTips();
