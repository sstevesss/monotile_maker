// ---------- R1 batch 4: the Repeat library and the pop-ups ----------
// On a computer the side panel is not shown (R3 step 7). What it holds opens as pop-ups from its buttons: the Repeat library
// (#repeatBtn, top bar), colours (the colour dot), brushes (#brushLib), Effect, Layers and Last magic stroke. A pop-up
// borrows the panel's own controls while it is open (popLend) and gives them back when it closes, so every id exists once,
// and phones keep their sheets.
// Buttons marked .folded-only show only while the panel is away (always, on a computer; tests open it with keepPanel). Drawing, Esc or a click elsewhere closes a pop-up.
// popLent is a var: code that runs while the page starts checks it before calling anything here.
var popLent={},popRepeat='',repChip='',repTabWas='';
function popLend(name,els,into){
  if(popLent[name])return;popLent[name]=[];
  for(const el of els){if(!el)continue;const ph=document.createComment('lent to '+name);el.before(ph);popLent[name].push([el,ph]);into.append(el);}
}
function popReturn(name){for(const [el,ph] of popLent[name]||[])ph.replaceWith(el);delete popLent[name];}
// the tile colours button shows the colours in use, and its pop-up the themes to choose from (called with every drawn frame, so it compares first)
function tilesSync(){
  const never=aperOn(),sel=$(never?'atheme':'theme'),night=$(never?'anight':'night').checked,open=!$('tilesPop').hidden;
  if(open&&tilesSync.never!==undefined&&tilesSync.never!==never){tilesSync.never=never;popOpen('tiles',false);return;}
  tilesSync.never=never;
  const cols=never?THEMES[sel.value]||THEMES.Classic:G.fixed?[COLS[0][0],COLS[1][0],COLS[2][0],COLS[1][0]]:S.count===1?MONO:[COLS[0][0],COLS[1][0],COLS[1][2],COLS[0][2]],key=sel.value+cols+night+never;
  if(tilesSync.key===key)return;tilesSync.key=key;
  [...$('tilesPic').children].forEach((i,n)=>i.style.background=night?mix(cols[n],8,0.78):cols[n]);
  $('tilesBtn').title=`Tile colours: ${sel.value}${night?', night tiles':''}. Click for the themes, your own mix and night tiles`;
  const box=$('themeCards'),names=[...sel.options].map(o=>o.value);
  box.replaceChildren(...names.map(n=>{
    const b=document.createElement('button'),f=document.createElement('span');f.className='four';f.append(...THEMES[n].map(c=>{const i=document.createElement('i');i.style.background=c;return i;}));
    b.dataset.theme=n;b.title=n===MY_MIX?'The colours you mixed yourself':'Colour the tiles with the '+n+' theme';pressed(b,n===sel.value);b.append(f,n);
    b.onclick=()=>{const s=$(aperOn()?'atheme':'theme');s.value=n;s.dispatchEvent(new Event('change'));tilesSync();const c=box.querySelector(`[data-theme="${n}"]`);if(c)c.focus({preventScroll:true});};return b;}));
}
// put a pop-up under its button, inside the window (least: not further left than this, if it fits)
function popPlace(p,btn,least){
  if(phone()){p.style.top=p.style.left=p.style.maxHeight='';return;}   // a sheet above the toolbar (page.html)
  const r=btn.getBoundingClientRect();
  // a button on the strip: beside the strip, level with the button
  if(btn.closest('#strip')){const b=$('strip').getBoundingClientRect();
    p.style.maxHeight=innerHeight-24+'px';p.style.left=b.right+10+'px';p.style.top=Math.max(12,Math.min(innerHeight-p.offsetHeight-12,r.top+r.height/2-p.offsetHeight/2))+'px';return;}
  // a button at the bottom of the window: the pop-up stands on it
  if(r.top>innerHeight/2){
    p.style.maxHeight=r.top-20+'px';p.style.top=Math.max(8,r.top-12-p.offsetHeight)+'px';
    p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-12,r.left+r.width/2-p.offsetWidth/2))+'px';return;}
  const top=r.bottom+8;
  p.style.top=top+'px';p.style.maxHeight=Math.max(180,innerHeight-top-12)+'px';
  p.style.left=Math.max(8,Math.min(innerWidth-p.offsetWidth-12,Math.max(least||0,r.left-12)))+'px';
}
// the small pop-ups: name -> its box, its button, and what it borrows
const POPS={
  fx:{box:'fxPop',btn:'fxBtn',take:()=>[$('fxBox')]},
  layers:{box:'layersPop',btn:'layersBtn',take:()=>[$('layersBox'),$('clear')]},
  objects:{box:'objectsPop',btn:'objectsBtn',take:()=>[]},   // I8 step 3: the object list (17i)
  magic:{box:'magicPop',btn:'magicPopBtn',take:()=>[$('magicBox')]},
  menu:{box:'menuPop',btn:'menuBtn',take:()=>[]},
  // how the pattern is shown: the View button at the bottom right opens it, in either editor
  view:{box:'viewPop',btn:'viewBtn',take:()=>aperOn()?[$('azoom').closest('.sl'),$('arot').closest('.sl'),$('alines').closest('label')]
    :[$('viewSpiral').closest('label'),$('zoom').closest('.sl'),$('rot').closest('.sl'),$('viewGuides'),$('lines').closest('label'),$('mirrorMarks').closest('label'),$('pushShow').closest('label'),$('viewFun'),$('jelly').closest('label'),$('morph').closest('label')]},
  rules:{box:'rulesPop',btn:'rulesBtn',take:()=>[$('one').closest('label'),$('minSize').closest('label'),$('smooth').closest('.sl'),$('straight').closest('label'),$('round')]},
  // preferences: how the app behaves, not the design. Opened by the Settings item of the menu, and stands where the menu stood
  prefs:{box:'prefsPop',btn:'menuBtn',item:true,take:()=>[$('prefDraw'),...['fadeUi','ghosts','straighten'].map(i=>$(i).closest('label')),$('explainOn').closest('label'),$('prefTouch'),...['wheelOn','fingerPan'].map(i=>$(i).closest('label'))]},
  // what colour the tiles are: the four-colour button beside Repeat, on every size. Themes are cards (tilesSync), the rest is borrowed
  tiles:{box:'tilesPop',btn:'tilesBtn',take:()=>{tilesSync();return aperOn()?[$('aby').closest('label'),$('anight').closest('label')]:[$('mixRow'),$('nightRow')];}},
  // fitting a shape of your own, and replay. Variations open from the sculpt bar (28c); phones find them here too
  explore:{box:'explorePop',btn:'exploreBtn',take:()=>[]},
  edge:{box:'edgePop',btn:'edgeDetail',take:()=>[$('sideRow'),$('edge'),$('aedgeHint')]},
  repeat:{box:'repPop',btn:'repeatBtn',take:()=>[]}};
function popOpen(name,open){
  const d=POPS[name],p=$(d.box),btn=$(d.btn);if(open===undefined)open=p.hidden;if(p.hidden===!open)return;
  if(name==='repeat')queueMicrotask(mineSync);   // (20b: the button moves into the list's top row and back)
  if(open)popsClose();
  p.hidden=!open;pressed(btn,open);btn.setAttribute('aria-expanded',open);
  if(!open){
    popReturn(name);if(name==='layers')$('layersBox').open=popOpen.layersWere;if(name==='objects')objShown(false);
    if(name==='repeat'){popReturn('repeatSet');popReturn('repeatModes');popRepeat='';spSayPlace();}
    return;
  }
  if(name==='layers'){popOpen.layersWere=$('layersBox').open;$('layersBox').open=true;}
  popLend(name,d.take(),p);if(name==='objects')objShown(true);if(name==='edge')aper.drawEdge();if(name==='repeat'){popLend('repeatModes',[$('modes')],$('repModes'));repShow();}if(name==='menu')menuSync();
  popPlace(p,btn,name==='repeat'?innerWidth/2+60:0);if(name==='repeat')spSayPlace();
}
function popsClose(){for(const k in POPS)if(!$(POPS[k].box).hidden)popOpen(k,false);colourPop(false);galOpen(false);}
// the colour pop-up borrows the palettes too while the panel is away: recent colours first, then the tile's own
function colourPopLend(open){
  const p=$('colourPop');if(!open){popReturn('colour');p.classList.remove('full');return;}
  if(!folded())return;
  p.classList.add('full');
  const head=el=>el.previousElementSibling,pal=n=>document.querySelector(`[data-pal=${n}]`);
  popLend('colour',[$('gradBox'),head($('recent')),$('recent'),head($('tileInks')),$('tileInks'),head(pal('ink')),pal('ink'),
    head(pal('bright')),pal('bright'),$('morePals'),$('myPals'),$('savePal'),$('addPal')],$('popMore'));
}
function prefsOpen(){popOpen('prefs',true);$('fadeUi').focus();}
// what is open, the button it came from, and how to close it
function popNow(){
  for(const k in POPS)if(!$(POPS[k].box).hidden)return [$(POPS[k].box),$(POPS[k].btn),()=>popOpen(k,false)];
  if(!$('colourPop').hidden)return [$('colourPop'),$('inkBtn'),()=>colourPop(false)];
  if(!$('brushGal').hidden)return [$('brushGal'),galButton(),()=>galOpen(false)];
  return null;
}
// close it and give the keyboard back to its button
function popBack(){const now=popNow();if(!now)return;now[2]();if(now[1].offsetParent)now[1].focus();}
for(const k in POPS)if(!POPS[k].item){
  const btn=$(POPS[k].btn);btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
  btn.onclick=()=>popOpen(k);
}
addEventListener('pointerdown',e=>{
  tapShut=null;
  // (the paint pop-ups are not among these: after choosing an effect, a tap is meant to paint)
  if(e.target===cv&&e.button===0&&['repeat','menu','view','rules','prefs','tiles','explore'].some(k=>POPS[k]&&!$(POPS[k].box).hidden))tapShut={id:e.pointerId,x:e.clientX,y:e.clientY};
  for(const k in POPS)if(k!=='objects'&&!$(POPS[k].box).hidden&&!e.target.closest('#'+POPS[k].box+',#'+POPS[k].btn+',#phoneBar,#dockRepeat,#ask,#undoPill,#tourCard'+(k==='view'?',#viewPill':'')))popOpen(k,false);},true);
addEventListener('keydown',e=>{
  if(e.key!=='Escape'||asking||!popNow()||document.querySelector('dialog[open]'))return;
  if(e.target.type==='text'&&e.target!==$('hex')&&e.target!==$('repFind'))return;  // renaming something: Esc is for that
  e.stopPropagation();e.preventDefault();
  if(!$('repNote').hidden){repNoteSet(false);$('repInfo').focus();return;}   // the "i" note first
  popBack();
},true);
// opened from the keyboard: go into the pop-up
for(const id of ['menuBtn','repeatBtn','tilesBtn','exploreBtn','viewBtn','rulesBtn','fxBtn','layersBtn','objectsBtn','magicPopBtn','inkBtn','brushPick','brushLib','edgeDetail'])$(id).addEventListener('click',e=>{
  const now=e.detail===0&&e.isTrusted&&popNow();if(!now)return;
  const first=id==='repeatBtn'?$('repFind'):[...now[0].querySelectorAll('input:not([type=file]),button,select')].find(x=>x.offsetParent&&!x.matches('.popX,#popClose,#galClose'));
  if(first)first.focus();});
addEventListener('resize',()=>{if(!phone()&&popNow())popsClose();});
for(const b of document.querySelectorAll('.popX'))b.onclick=popBack;

// a click on the dimmed page around a window closes it: only when the press began there too (letting go of a drag or a
// selection in another part of the window also counts as a click on the window itself)
function shutOutside(win){
  let out=false;const off=e=>{const r=win.getBoundingClientRect();return e.target===win&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
  win.addEventListener('pointerdown',e=>out=off(e));win.addEventListener('click',e=>{if(out&&off(e))win.close();out=false;});
}

// ----- windows and pop-ups move: drag one by its top strip to see the pattern behind it (computers; on phones they are
// sheets). It stays where it was put during the visit; a double-click on the strip puts it back. The grey behind a window
// clears once it is moved (.moved), since it was moved to look at the pattern.
const MOVERS={newWin:'header',textWin:'header',desWin:'header',xwin:'header',codeWin:'header',apart:'header',look_:'header',fitWin:'header',keys:'header',readWin:'header',brushWin:'#bwTitle',cmdWin:'#cmdTop',
  repPop:'header',explorePop:'header',colourPop:'header',brushGal:'header',objectsPop:'header'};
function winMove(el,x,y){
  // the strip can always be reached: some of it stays on screen, and never above the top
  el.style.translate='';const r=el.getBoundingClientRect();
  if(x||y){x=Math.max(170-r.right,Math.min(innerWidth-90-r.left,x));y=Math.max(4-r.top,Math.min(innerHeight-44-r.top,y));}
  el.moved=x||y?[x,y]:null;el.style.translate=el.moved?x+'px '+y+'px':'';if(el.localName==='dialog')el.classList.toggle('moved',!!el.moved);
}
for(const id in MOVERS){
  const el=$(id),strip=el.querySelector(MOVERS[id]);
  strip.classList.add('strip');if(!strip.title)strip.title='Drag to move this window; double-click puts it back';
  strip.addEventListener('pointerdown',e=>{
    if(phone()||e.button||e.target.closest('button,input,select,a'))return;
    const [x0,y0]=el.moved||[0,0],x=e.clientX,y=e.clientY,go=v=>winMove(el,x0+v.clientX-x,y0+v.clientY-y),end=()=>{strip.removeEventListener('pointermove',go);};
    e.preventDefault();strip.setPointerCapture(e.pointerId);strip.addEventListener('pointermove',go);
    strip.addEventListener('pointerup',end,{once:true});strip.addEventListener('pointercancel',end,{once:true});});
  strip.addEventListener('dblclick',e=>{if(!e.target.closest('button,input'))winMove(el,0,0);});
  // opened again (perhaps in a smaller window, or as a sheet)
  new MutationObserver(()=>{if(el.moved&&(el.localName==='dialog'?el.open:!el.hidden)){if(phone())winMove(el,0,0);else winMove(el,...el.moved);}}).observe(el,{attributes:true,attributeFilter:['open','hidden']});
}

// ----- the menu at the top right: Clear, and the things done now and then. Each item clicks the real button
// Suggest an idea (I1): the ideas board is GitHub Discussions' Ideas category of the app's own repository; the app only opens the page
const IDEAS_URL='https://github.com/sstevesss/monotile_maker/discussions/categories/ideas';
function ideasOpen(){ideaSeen();ideaHide();window.open(IDEAS_URL,'_blank','noopener');say('The ideas board opens on GitHub in a new tab. Thank you!');}
function menuSync(){
  const never=aperOn(),item=k=>document.querySelector(`[data-menu=${k}]`),c=item('clear');
  c.firstElementChild.textContent=never?'Clear doodles':'Clear drawing';c.disabled=never?!aper.hasDoodles():!(S.art.length||S.paint.some(Boolean));
  c.title=c.disabled?'Nothing is painted yet':'Rub out everything painted on the '+(never?'tiles on screen':'tile, on every layer')+'. The shape stays, and Undo brings the paint back';
  item('look').firstElementChild.textContent=isDark()?'Switch to light':'Switch to dark';
  item('gSave').disabled=$('gSave').disabled;
}
for(const b of document.querySelectorAll('[data-menu]'))b.onclick=()=>{
  const k=b.dataset.menu;if(k==='prefs'){prefsOpen();return;}
  if(k==='ideas'){popBack();ideasOpen();return;}
  if(k==='tour'){popBack();tourStart(true);return;}
  if(k==='read'){popBack();readOpen();return;}
  if(k==='explain'){popBack();showPress($('menuBtn'));return;}
  if(k==='why'){popBack();explainOpen(null,$('menuBtn'));return;}
  popBack();
  if(k==='clear'){$(aperOn()?'aclear':'clear').click();say((aperOn()?'Doodles':'Drawing')+' cleared. Undo brings '+(aperOn()?'them':'it')+' back.');}
  else $(k).click();
};

// the words on the paint bar's pop-up buttons, and which of them show
const STAMP_NAMES={eye:'Googly eye',smile:'Smile',heart:'Heart',star:'Star'},STAMP_ICONS={eye:'eyes',smile:'smile',heart:'heart',star:'star'};
function syncPopBtns(){
  const t=paintTool,set=(el,txt)=>{if(el.textContent!==txt)el.textContent=txt;};
  $('fxBtn').hidden=!fxTool(t);set($('fxNow'),{flat:'Effect',neon:'Neon',metal:'Metallic'}[paintFx]);
  $('magicPopBtn').hidden=$('magicBox').hidden;
  $('brushLib').hidden=!isBrush(t)&&t!=='stamp';
  $('photoBar').hidden=t!=='stamp';   // the Photo button sits beside the stamps' pop-up button (a folded bar hides the stamp row)
  set($('brushLibName'),t==='pattern'?(curBrush?brushName(curBrush):'Pattern brushes'):t==='vine'?'Vine':t==='spray'?'Speckle':t==='stamp'?STAMP_NAMES[$('stampKind').value]:brushStyle==='soft'?'Soft':'Smooth');
  // a tool with no effects, or no magic stroke to reshape: its pop-up goes too
  if($('fxBtn').hidden)popOpen('fx',false);if($('magicPopBtn').hidden)popOpen('magic',false);
  if(phoneReady)phoneSync();
}

// ----- the brush library's first rows: the plain brushes and the stamps, each brush with a picture of its stroke
function plainThumb(kind){
  const cv=document.createElement('canvas');cv.width=80;cv.height=40;const c=cv.getContext('2d'),col=inkNow();
  const at=i=>[8+i*64/24,20+7*Math.sin(i/24*2*Math.PI)];c.strokeStyle=c.fillStyle=col;c.lineCap=c.lineJoin='round';
  const line=w=>{c.lineWidth=w;c.beginPath();for(let i=0;i<=24;i++)c.lineTo(...at(i));c.stroke();};
  if(kind==='smooth')line(8);
  else if(kind==='soft'){c.globalAlpha=0.13;for(let w=20;w>=2;w-=2)line(w);}
  else if(kind==='spray'){
    let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
    for(let i=0;i<230;i++){const p=at(r()*24),a=r()*6.3,d=10*Math.sqrt(r());c.beginPath();c.arc(p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d,0.9,0,7);c.fill();}
  }else{const p=[];for(let i=0;i<=24;i++)p.push(...at(i));magicDraw(c,{k:'line',mg:'vine',sd:5,p,w:3.5,c:col},[1,0,0,1,0,0]);}
  return cv;
}
const PLAIN=[['smooth','Smooth','Smooth: a line with a crisp edge',()=>{brushStyle='smooth';setPaintTool('pencil');}],
  ['soft','Soft','Soft: a line that fades out at its edge, like an airbrush',()=>{brushStyle='soft';setPaintTool('pencil');}],
  ['spray','Speckle','Speckle: sprays dots that build up where you linger',()=>setPaintTool('spray')],
  ['vine','Vine','Vine: draw a line and a stem with leaves grows along it',()=>setPaintTool('vine')]];
function syncPlain(){
  if(!popLent||!folded())return;
  const now=paintTool==='pencil'?brushStyle:paintTool,box=$('plainRow');box.replaceChildren();
  for(const [k,name,tip,pick] of PLAIN){
    if(k==='spray'&&aperOn())continue;
    const t=document.createElement('div'),b=document.createElement('button'),n=document.createElement('span');
    t.className='bgTile'+(now===k?' cur':'');b.dataset.plain=k;b.title=tip;pressed(b,now===k);n.className='bgName';n.textContent=name;
    b.append(plainThumb(k),n);b.onclick=()=>{galOpen(false);pick();};t.append(b);box.append(t);
  }
  $('stampRow').replaceChildren(...Object.entries(STAMP_NAMES).map(([k,name])=>{
    const b=document.createElement('button');b.dataset.libstamp=k;pressed(b,paintTool==='stamp'&&$('stampKind').value===k);
    b.innerHTML=`<svg class="ic"><use href="#i-${STAMP_ICONS[k]}"/></svg>${name}`;b.title=name+': click on a tile to place it';
    b.onclick=()=>{galOpen(false);$('stampKind').value=k;setPaintTool('stamp');};return b;}));
  const pb=document.createElement('button');pb.id='photoLib';pb.innerHTML='<svg class="ic"><use href="#i-photo"/></svg>Photo';pb.title=PHOTO_TIP;pb.onclick=()=>{galOpen(false);photoPick();};
  $('stampRow').append(pb);
  const tb=document.createElement('button');tb.id='textLib';tb.innerHTML='<svg class="ic"><use href="#i-text"/></svg>Text';tb.title='Text: tap the tile and type';tb.onclick=()=>{galOpen(false);setPaintTool('text');};
  $('stampRow').append(tb);
}
$('brushLib').onclick=()=>galOpen();

// ----- the Repeat library: every way the tiles can repeat, on one page
// A key is 'p4' (a kind of repeat), 'pair:circles' (a starting pair) or 'aper:spectre' (a never-repeating tiling). The
// pictures (28b) are made by tools/make_repeats.py; a new kind needs a run of it and a place in REP_GROUPS.
// One tile, Two tiles and Never repeating (#modes) are its tabs: each shows only its own kinds (REP_TABS, in this order).
// The chips narrow the tab down; a search looks through all three.
const REP_GROUPS=[['Popular','good ones to start with',['p1','p2','p4','p6','p4g']],
  ['Slide and turn','no mirrors: every edge can move',['p1','p2','p3','p4','p6','fp3','fp6','qp4','qp4d','tp1','tp2']],
  ['With flips','blue ones are flipped over; an edge on a mirror line stays straight',['pg','pgg','pm','cm','pmg','cmm','p4g','p31m','fp31m','tpg','tpgg','tpgg2']],
  ['Strips','repeat one way, with a free top and bottom',['p111','p1a1','p1m1','p112','p2mg','p11m','p2mm']],
  ['Kaleidoscopes','fixed shapes, for painting',['pmm','p4m','qp4m','p3m1','p6m','fp6m']],
  ['Exact shapes','true straight sides, at any angle',['x4612','x31212','x3464','x33336','x33434','xcairo','xfloret','xkites']],
  ['Pairs','two tiles that fit together',['checker','squares','octagon','circles','waves','hexTri','triChecker','hexDiamond'].map(k=>'pair:'+k)],
  ['Never repeating','the pattern never comes round again',['spectre','hat','penrose','kite','ab','bee'].map(k=>'aper:'+k)]];
// Unsculptables: the one-tile kaleidoscopes, whose shape cannot change (they stay in Two tiles too, where they can be sculpted).
// repPeek is the tab pressed on purpose (a tab can be looked at without changing the design); picking a card or opening the library clears it.
const REP_TABS={1:['Popular','Slide and turn','With flips','Strips'],2:['Pairs','Slide and turn','With flips','Kaleidoscopes'],never:['Never repeating'],fixed:['Kaleidoscopes','Exact shapes']};
let repPeek='';
function repTabsSync(){const t=repTab();   // the tab buttons follow the tab shown
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.mode===t));
  $('amode').setAttribute('aria-pressed',t==='never');$('fmode').setAttribute('aria-pressed',t==='fixed');}
const repTab=()=>aperOn()?'never':repPeek||(isLocked()?'fixed':S.count);
// The never-repeating kinds: name (also the #akind option text), nickname, what it is. The maths line is 'no repeat' for all of them.
// never-repeating kinds keep only their own names; the middle line credits who found them
const APER={spectre:['Spectre','Smith and team, 2023','One tile that covers everything without ever repeating, and is never flipped over'],
  hat:['Hat to turtle','Smith and team, 2023','One tile that never repeats; a slider takes it from turtle to hat'],
  penrose:['Penrose rhombs','Roger Penrose','Two diamonds that make patterns full of five-pointed stars'],
  kite:['Penrose kite & dart','Roger Penrose','A kite and a dart that make five-way patterns','Penrose kite and dart'],
  ab:['Ammann-Beenker','Ammann & Beenker','A square and a thin diamond that make eight-way patterns'],
  bee:['Ammann A2','Robert Ammann','A big and a small L-shape whose edges stay straight']};
for(const [k,a] of Object.entries(APER))$('akind').querySelector(`option[value=${k}]`).textContent=a[0];
// Conway's orbifold code in words: digits are turning points of that order (before a * off the mirrors, after it on them), * mirrors, x flip-slide, o slides only
function orbWords(o){
  const nm=['','one','two','three','four'],kinds=d=>[...new Set(d)];
  const fold=d=>kinds(d).length===d.length&&d.length>1?[...d].map(c=>c+'-').join(', ').replace(/, ([^,]*)$/,' and $1')+'fold'
    :kinds(d).map(c=>nm[[...d].filter(x=>x===c).length]+' '+c+'-fold').join(' and ');
  if(o==='o')return 'slides only, no turning points, mirrors or flips';
  if(o==='**')return 'two kinds of mirror line, no turning points';
  if(o==='*x')return '* a mirror line and x a flip-slide';
  const [,pre,star,post,x]=/^(\d*)(\*?)(\d*)(x*)$/.exec(o),bits=[];
  if(pre)bits.push(fold(pre)+(pre.length>1?' turning points':' turning point')+(star?' off the mirrors':''));
  if(star)bits.push('* mirrors'+(post?' meeting at '+fold(post)+(post.length>1?' points':' point'):''));
  if(x)bits.push(x.length>1?'two flip-slide directions (x)':'x a flip-slide');
  return bits.join(', ');
}
// the picture of a kind when it starts as two tiles (made from its real two-tile start): only on the Two tiles tab, and only for kinds that have one
const hasTwo=k=>('two:'+k) in REPEAT_PICS;
function repInfo(key,two){
  const [a,b]=key.split(':');let r;two=!!two&&hasTwo(key);
  if(a==='pair'){const F=famOf(b);r={name:F.label,nick:F.nick,maths:F.maths,orb:F.orb,was:F.was||'',expl:F.tip||'Two tiles that fit together, ready to shape'};}
  else if(a==='aper'){const x=APER[b];r={name:x[0],nick:'',by:x[1],maths:'no repeat',orb:'',was:x[3]||'',expl:x[2]+'. Your own tile is kept'};}
  else{const [name,tip,nick,maths,orb,was,extra]=gridOf(a).names[a];r={name,nick,maths,orb,was:was||'',expl:tip,extra:extra||''};}
  // the tooltip: both names, what it does, then the orbifold with a decoder
  if(two)r.maths+=' · 2 tiles';
  r.top=r.nick||r.name;r.mid=r.nick?r.name:r.by;   // the card's first two lines
  r.tip=(r.nick?r.nick+', '+r.name:r.name+', found by '+r.by)+'. '+r.expl+(r.orb?'. Conway: '+r.orb+' ('+orbWords(r.orb)+')':'')+(r.extra?'. '+r.extra:'')+(r.maths.includes('paint')?'. The tile keeps its shape: only what you paint is mirrored this far':'')+(two?'. Two tiles: A and B share this repeat.':'');
  r.pic=two?REPEAT_PICS['two:'+key]:REPEAT_PICS[key];
  return r;
}
function repNow(){
  if(aperOn())return 'aper:'+$('akind').value;
  return S.count===2&&$('family').value?'pair:'+$('family').value:S.sym;
}
// kinds that only work with one tile (their inner mirrors act on paint alone)
function oneTileOnly(sym){const g=gridOf(sym),a=g.groups[sym](g.sizes[0]);return !!(a.plain||a.fixed||a.strip);}
const lockedKind=a=>{const g=gridOf(a);return !!g.groups[a](g.sizes[0]).locked;};
let repPicking=false;
function pickRepeat(key){
  const [a,b]=key.split(':'),fromFixed=repTab()==='fixed',here=S.count>2?1:S.count;repPeek='';if(key===repNow()){repFilter();return;}repPicking=true;if(!aperOn())mineBefore=mineNow();mineHold=true;try{
  if(a==='aper'){if(!aperOn())$('amode').click();if($('akind').value!==b){$('akind').value=b;$('akind').onchange();}syncAkind();}
  else{
    const count=a==='pair'?2:oneTileOnly(a)||(a!=='aper'&&fromFixed&&lockedKind(a))?1:here;
    if(aperOn()||count!==here)document.querySelector(`[data-mode="${count}"]`).click();
    if(a==='pair'){$('family').value=b;pickFamily();}
    else if(a!==S.sym){$('sym').value=a;$('sym').onchange();}
  }
  }finally{repPicking=false;mineHold=false;
    // (a pair is picked without symChange: the tile it took the place of is on offer too)
    if(mineBefore&&mineBefore.work&&!aperOn()&&a==='pair'&&plainNow()){lastMade=mineHeld(mineBefore);sayNewKind(galleryDocs.get(mineBefore.t[DOC])?.id);mineSync();}
    mineBefore=null;mineSync();}
  repSync();
}
function repShow(){
  repNoteSet(false);repPeek='';
  const box=$('repList');
  if(!box.children.length)for(const [head,small,keys] of REP_GROUPS){
    const s=document.createElement('section'),h=document.createElement('h3'),g=document.createElement('div'),sm=document.createElement('small');
    s.dataset.group=head;h.textContent=head;sm.textContent=small;h.append(sm);g.className='repGrid';
    for(const k of keys){
      const i=repInfo(k),b=document.createElement('button'),img=new Image(),n=document.createElement('span'),d=document.createElement('span'),m=document.createElement('small');
      b.dataset.rep=k;b.title=i.tip;img.src=REPEAT_PICS[k];img.alt='';n.className='rNick';n.textContent=i.top;if(!i.nick)b.classList.add('rOwn');d.className='rName';d.textContent=i.mid;m.textContent=i.maths;b.append(img,n,d,m);
      b.dataset.words=(i.top+' '+i.mid+' '+i.maths+' '+i.orb+' '+i.was+' '+k+' '+i.tip+' '+head+(head==='With flips'?' mirrors':'')).toLowerCase().replace(/&/g,'and');
      b.onclick=()=>pickRepeat(k);b.onmouseenter=b.onfocus=()=>repTell(k);b.onmouseleave=b.onblur=()=>repTell();g.append(b);
    }
    s.append(h,g);box.append(s);
  }
  $('repFind').value='';repChip='';repFilter();repSync();
}
// the line at the bottom: what the kind under the pointer (else the one in use) does
function repTell(k){const i=repInfo(k||repNow(),repTab()===2),b=document.createElement('b');b.textContent=i.name+' ('+i.maths+'). ';$('repTip').replaceChildren(b,i.expl+(i.orb?'. Conway: '+i.orb:'')+'.');}
function repFilter(){
  const q=$('repFind').value.trim().toLowerCase().split(/\s+/).filter(Boolean),tab=repTab(),groups=REP_TABS[tab];let any=false;
  for(const b of $('repList').querySelectorAll('[data-rep]')){   // the picture, maths line and tip follow the tab
    const i=repInfo(b.dataset.rep,tab===2),m=b.querySelector('small'),img=b.querySelector('img');
    if(img.getAttribute('src')!==i.pic)img.src=i.pic;
    m.textContent=i.maths;b.title=i.tip;
  }
  for(const s of $('repList').children){
    // searching looks in every tab, but leaves out Popular, whose kinds all show again further down
    const g=s.dataset.group,shows=q.length?g!=='Popular':repChip?g===repChip:groups.includes(g);let n=0;
    s.style.order=q.length?'':groups.indexOf(g);
    for(const b of s.querySelectorAll('[data-rep]')){const ok=shows&&q.every(w=>b.dataset.words.includes(w))&&(q.length||tab!==2||b.dataset.rep.includes(':')||!oneTileOnly(b.dataset.rep));b.hidden=!ok;if(ok)n++;}
    s.hidden=!n;if(n)any=true;
  }
  $('repNone').hidden=any;$('fixNote').hidden=tab!=='fixed'||!!q.length;
  $('repChips').hidden=q.length||groups.length<2;
  for(const b of $('repChips').children){pressed(b,b.dataset.chip===repChip);b.hidden=!!b.dataset.chip&&!groups.includes(b.dataset.chip);b.style.order=groups.indexOf(b.dataset.chip);}
}
$('repFind').oninput=repFilter;
// pressing a tab always shows that tab from its top, even the one already open (a search is put away)
$('modes').addEventListener('click',e=>{const bt=e.target.closest('button');if(!bt||$('repPop').hidden||repPicking)return;
  repPeek=bt.id==='fmode'?'fixed':bt.dataset.mode?+bt.dataset.mode:'';repTabsSync();$('repFind').value='';repChip='';repFilter();$('repPop').scrollTop=0;});
$('repChips').append(...['',...REP_GROUPS.slice(1).map(g=>g[0])].map(g=>{const b=document.createElement('button');b.dataset.chip=g;b.textContent=g||'All';
  b.title=g?'Show only: '+g:'Show everything on this tab';b.onclick=()=>{repChip=g;repFilter();};return b;}));
// the "i" note: opens on a click or tap (stays until closed), and also while the pointer or the keyboard is on the button
let repNoteOn=false;
const repNoteShow=on=>{$('repNote').hidden=!on;$('repInfo').setAttribute('aria-expanded',String(on));};
function repNoteSet(on){repNoteOn=on;repNoteShow(on);}   // on = stays open until closed
$('repInfo').onclick=()=>repNoteSet(!repNoteOn);
$('repNoteX').onclick=()=>{repNoteSet(false);$('repInfo').focus();};
$('repInfo').addEventListener('mouseenter',()=>{if(matchMedia('(hover:hover)').matches)repNoteShow(true);});
$('repInfo').addEventListener('mouseleave',()=>{if(!repNoteOn)repNoteShow(false);});
$('repInfo').addEventListener('focus',()=>{if($('repInfo').matches(':focus-visible'))repNoteShow(true);});
$('repInfo').addEventListener('blur',e=>{if(!repNoteOn&&!$('repNote').contains(e.relatedTarget))repNoteShow(false);});
// the button in the top bar names the kind in use; while the library is open its cards and settings follow
function repSync(){
  const k=repNow(),b=$('repeatBtn'),two=!aperOn()&&S.count===2&&!k.startsWith('pair:'),now=k+(two?' two':'');
  if(b.dataset.now!==now){
    const i=repInfo(k,two);b.dataset.now=now;$('repeatName').textContent=(k.startsWith('pair:')?'Pair: ':two?'Two tiles: ':'')+i.name;$('repeatPic').src=i.pic;
    b.title=`How the copies repeat: ${i.name}. Click to see every kind, with Detail and corner angle`;
  }
  repTabsSync();
  if($('repPop').hidden){repNoteSet(false);return;}
  if(repTabWas!==repTab()){repTabWas=repTab();repChip='';repFilter();}
  for(const c of $('repList').querySelectorAll('[data-rep]'))pressed(c,c.dataset.rep===k);
  if(!$('repList').querySelector('[data-rep]:hover'))repTell();
  // Detail and the grid, borrowed from the Pattern page (never-repeating tiles have neither)
  const want=aperOn()?'aper':'tiles';
  if(popRepeat!==want){
    popReturn('repeatSet');popRepeat=want;
    popLend('repeatSet',want==='aper'?[]:[$('detailSeg').parentNode,$('angle').closest('.sl'),$('stretch').closest('.sl'),$('balance').closest('.sl')],$('repSet'));
  }
}
for(const [b,k] of [['tilesBtn','tiles'],['exploreBtn','explore']])$(b).onclick=()=>{const open=$(POPS[k].box).hidden;if(phone()&&!folded())fold(true);popOpen(k,open);};
repSync();syncPopBtns();showRecent();
