// ---------- R1 batch 6: one list of commands and their keys ----------
// COMMANDS is the only place a key is given to anything. It drives the keys themselves, the shortcut window (#keys, where
// any key can be changed), the keys named in tooltips and the menu, and the search window (36, Ctrl+K or /). Keys that belong
// to what is being edited stay where they were and cannot be changed: Space, Esc, Delete, arrows (17, 11c, 08e), Alt, the mouse.
// A key is written as 'ctrl+shift+e', 'shift+r', 'b', '[' or '?': signs are named by what they type, so no shift+ for them.
// Letters go by what they type too, so other keyboard layouts work as printed on the keys.

// put a paint tool in hand, in whichever editor is showing (the never-repeating one has its Doodle tool for this)
function cmdPaint(t){
  if(aperOn()){if(document.body.dataset.adraw!=='doodle')document.querySelector('[data-atool=doodle]').click();}else setTool('paint');
  setPaintTool(t);
}
const cmdPainting=()=>aperOn()?aperDoodling():tool==='paint';
const cmdBrush=()=>aperOn()&&!APER_TOOLS.includes(lastBrush)?'pencil':lastBrush;
function cmdMode(n){document.querySelector(`[data-mode="${n}"]`).click();}
function cmdTick(id,name){const c=$(id);c.click();say(`${name}: ${c.checked?'on':'off'}`);}
const cmdPanel=()=>!folded();   // the panel (or phone sheet) holds these then; otherwise they are pop-ups
function cmdRepeat(){
  if(phone()&&!folded())fold(true);
  popOpen('repeat',true);if(!phone())$('repFind').focus();
}
function cmdSize(up){
  if(cmdPainting()){setSlider('pen',Math.min(6,Math.max(0.3,Math.round(val('pen')*(up?1.25:0.8)*10)/10)));if(!aperOn())sizeBump(false);}
  else if(!aperOn()&&SCULPT[tool]&&tool!=='curve')setSlider('brush',Math.min(12,Math.max(1,val('brush')+(up?1:-1))));
}
function cmdOpacity(by){if(cmdPainting())setSlider('op',Math.min(100,Math.max(5,val('op')+by)));}
function cmdTurn(by){const id=aperOn()?'arot':'rot';setSlider(id,(val(id)+by+540)%360-180);$(id).dispatchEvent(new Event('input'));}
function cmdLayers(){
  if(tool!=='paint')cmdPaint(lastBrush);
  if(cmdPanel()){$('layersBox').open=true;cmdShow('lyAdd');}else{popOpen('layers',true);$('lyAdd').focus();}
}
function cmdFx(v){
  if(!cmdPainting()||!fxTool(paintTool))cmdPaint(cmdBrush());
  say({neon:'Neon',metal:'Metallic',flat:'Flat colour'}[v]+': draw to see it.');setFx(v);
}
// hide everything but the drawing
function barePage(on){
  const was=document.body.classList.contains('bare');if(on===undefined)on=!was;if(on===was)return;
  if(on)popsClose();document.body.classList.toggle('bare',on);$('showAll').hidden=!on;
  const k=keyWords('bare');say(on?`Only the drawing is showing. ${k?k+' or ':''}Show buttons brings the rest back.`:'');
}
$('showAll').onclick=()=>barePage(false);

// Each command: id, group, name, its keys, what it does, and options:
//   ed    where it works: nothing = repeating tiles only, 'both' = the never-repeating editor too, 'aper' = only there
//   tool  holding its key uses that tool only for as long as it is held;  rep  holding the key repeats it
//   any   its Ctrl key works while typing too;  open  shows something, so hidden buttons come back first
//   words other words people may search for;  was  what it used to be called, or where it used to be
//   at    controls whose tooltips name the key;  tip  a plain line for the search (else the control's own tooltip)
const COMMANDS=[];
function command(id,group,name,keys,run,o={}){COMMANDS.push({id,group,name,keys:keys?keys.split(' '):[],run,...o});}
{
  const G1='Shape',G2='Paint',G3='Pattern and view',G4='Design',G5='Help and looks';
  command('push',G1,'Push','1',()=>aperOn()?document.querySelector('[data-atool=push]').click():pickTool('push'),{tool:1,ed:'both',was:'Sculpt',words:'bend stretch drag edge',at:'[data-tool=push],[data-st=push],[data-atool=push]'});
  command('edge',G1,'Edge in detail','',()=>{document.querySelector('[data-atool=push]').click();if(cmdPanel())cmdShow('edge','The edge editor');else if($('edgeDetail').hidden)say('This tiling has no edges to shape.');else popOpen('edge',true);},{ed:'aper',open:1,words:'curve dots shape side spectre',at:'#edgeDetail'});
  command('randomEdge',G1,'Random edge','',()=>{if(canPushEdge())$('arandom').click();else say('This tiling has no edges to shape.');},{ed:'aper',words:'surprise shape side spectre',at:'#arandom'});
  command('grow',G1,'Grow','2',()=>pickTool('add'),{tool:1,words:'add bigger spread sculpt',at:'[data-tool=add],[data-st=add]'});
  command('carve',G1,'Carve','3',()=>pickTool('remove'),{tool:1,words:'remove cut smaller sculpt',at:'[data-tool=remove],[data-st=remove]'});
  command('curves',G1,'Curves','4',()=>pickTool('curve'),{tool:1,words:'points handles edge node pen sculpt',at:'[data-tool=curve],[data-st=curve]'});
  command('soften',G1,'Smooth step','s',()=>$('soften').click(),{rep:1,words:'soften even trim spikes',at:'#soften'});
  command('breed',G1,'Eight characters','',()=>$('breedBtn').click(),{open:1,words:'variations mutations breed shapes explore pebble cushion ribbon cookie stretch octopus zigzag hedgehog smooth spiky wavy teeth arms long',was:'Variations',at:'#breedBtn'});
  command('lookTile',G1,'Look: what could it be?','',()=>$('lookBtn').click(),{open:1,words:'silhouette dark creature animal eye eyes smile face name turn see imagine explore',at:'#lookBtn'});
  command('apart',G1,'Take it apart','',()=>$('apartBtn').click(),{open:1,words:'pieces puzzle dissect cut jigsaw explore plain shape start animation',at:'#apartBtn'});
  command('round',G1,'Reset to roundest','',()=>$('round').click(),{words:'plain start again circle',at:'#round'});
  command('fitDraw',G1,'Fit a shape I draw','',()=>{if(!lassoOn)$('lasso').click();},{open:1,words:'silhouette outline lasso trace explore',at:'#lasso'});
  command('fitImage',G1,'Fit a picture of a shape','',()=>$('upload').click(),{words:'silhouette upload image photo explore',at:'#upload'});

  command('paint',G2,'Paint','p',()=>cmdPaint(aperOn()&&!APER_TOOLS.includes(paintTool)?'pencil':paintTool),{tool:1,ed:'both',words:'draw doodle colour',at:'[data-tool=paint],[data-atool=doodle]'});
  command('brush',G2,'Brush','b',()=>cmdPaint(cmdBrush()),{tool:1,ed:'both',words:'pencil pen draw doodle line',at:'#brushBtn'});
  for(const [m,n] of [['i','Inside'],['f','Flow'],['m','Matching'],['s','Spin']])command('pmode'+m,G2,'Paint mode: '+n,'',()=>{if(!G.fixed){say('Paint modes belong to the exact-shape repeats (Clock faces, Poker chips, Cairo paving and the rest): pick one in the Repeat library, Unsculptables.');return;}setPaintMode(m);},{open:1,words:'exact shapes stroke where paint goes inside flow matching spin kepler clock faces'});  // (02d)
  command('erase',G2,'Eraser','e',()=>cmdPaint('erase'),{tool:1,ed:'both',words:'rub out remove erase',at:'[data-paint=erase]'});
  command('straighten',G2,'Hold still to straighten','k',()=>cmdTick('straighten','Hold still to straighten'),{words:'snap line circle freehand wobbly hold stroke toggle off on settings',was:'Hold to straighten',at:'#straightRow,#straighten'});
  command('fill',G2,'Fill','g',()=>cmdPaint('fill'),{tool:1,words:'bucket pour gradient flood',at:'[data-paint=fill]'});
  command('shapes',G2,'Shapes','u',()=>cmdPaint(isShape(paintTool)?paintTool:lastShape),{tool:1,words:'line rectangle square ellipse circle freehand triangle polygon hexagon star rounded corners',at:'#shapesBtn'});
  command('stamp',G2,'Stamp','',()=>cmdPaint('stamp'),{tool:1,words:'sticker eye smile heart star',at:'#paintTools [data-paint=stamp]'});
  command('text',G2,'Text','',()=>cmdPaint('text'),{tool:1,words:'type words letters write font label name',at:'#paintTools [data-paint=text]'});
  command('photo',G2,'Photo in a tile','',()=>photoPick(),{words:'picture image photograph camera upload import stamp jpg png',at:'#photoBar,#photoBtn,#photoLib,#photoExp'});
  command('photoFill',G2,'Fill the tile with the picked photo','',()=>photoFill(),{words:'photo picture cover fit stretch background size',tip:'Pick a photo with Select first. It then covers its whole tile again, keeping its proportions'});
  command('select',G2,'Select and move','v m',()=>cmdPaint('select'),{tool:1,words:'pick strokes lasso resize turn rotate',at:'[data-paint=select]'});
  command('pick',G2,'Pick a colour from the drawing','i',()=>cmdPaint('pick'),{tool:1,words:'eyedropper dropper sample',at:'[data-paint=pick],#dropper'});
  command('thread',G2,'Follow the thread','t',()=>cmdPaint('thread'),{tool:1,words:'line loop light up forever',at:'[data-paint=thread]'});
  command('smaller',G2,'Smaller brush','[',()=>cmdSize(false),{rep:1,ed:'both',words:'size thinner width',tip:'Smaller brush, for painting or sculpting. Works while drawing too'});
  command('bigger',G2,'Bigger brush',']',()=>cmdSize(true),{rep:1,ed:'both',words:'size thicker width',tip:'Bigger brush, for painting or sculpting. Works while drawing too'});
  command('fainter',G2,'Less opacity','{',()=>cmdOpacity(-10),{rep:1,ed:'both',words:'see-through transparent fainter'});
  command('stronger',G2,'More opacity','}',()=>cmdOpacity(10),{rep:1,ed:'both',words:'solid stronger'});
  command('swap',G2,'Swap to the colour used before','x',()=>{const c=recent.find(c=>c!==ink);if(c&&cmdPainting())chooseInk(c);},{ed:'both',words:'last previous colour ink'});
  command('colours',G2,'Colours and palettes','',()=>{if(!cmdPainting())cmdPaint(cmdBrush());if(cmdPanel())cmdShow(aperOn()?'fxs':'tileInks');else{colourPop(true);$('hex').focus();}},{open:1,ed:'both',was:'Colours',words:'ink picker swatches hex recent bright soft earth metal night',at:'#inkBtn'});
  command('brushes',G2,'All brushes and stamps','',()=>{if(!cmdPainting()||!isBrush(paintTool))cmdPaint(cmdBrush());galOpen(true);},{open:1,ed:'both',words:'library gallery pattern brush make import svg',at:'#brushLib'});
  command('neon',G2,'Neon','',()=>cmdFx('neon'),{ed:'both',words:'glow light effect tube',at:'[data-fx=neon]'});
  command('metal',G2,'Metallic','',()=>cmdFx('metal'),{ed:'both',words:'gold silver copper shine effect',at:'[data-fx=metal]'});
  command('flat',G2,'Flat colour (no effect)','',()=>cmdFx('flat'),{ed:'both',words:'plain normal effect off',at:'[data-fx=flat]'});
  command('rainbow',G2,'Rainbow ink','',()=>{if(tool!=='paint')cmdPaint(lastBrush);$('rainbowSw').click();say('Rainbow ink: '+($('rainbow').checked?'on':'off'));},{words:'changing colours',at:'#rainbowSw'});
  command('cut',G2,'Cut','ctrl+x',()=>cutNow(),{clip:1,words:'clipboard remove move strokes select objects',at:'#selCut'});
  command('copyArt',G2,'Copy','ctrl+c',()=>copyNow(),{clip:1,words:'clipboard strokes select objects',at:'#selCopy'});
  command('paste',G2,'Paste','ctrl+v',()=>pasteNow(),{clip:1,words:'clipboard strokes insert objects',at:'#selPaste'});
  command('dup',G2,'Duplicate','ctrl+d',()=>dupNow(),{clip:1,words:'copy clone again strokes select objects',at:'#selDup'});
  command('layers',G2,'Layers','',cmdLayers,{open:1,words:'blend opacity order hide merge',at:'#layersBtn'});
  command('objects',G2,'Objects list','l',()=>{if(tool!=='paint')cmdPaint(lastBrush);popOpen('objects');},{open:1,words:'layers order hide show group stack front behind rename list pick',at:'#objectsBtn,#pbObjects'});
  command('objTop',G2,'Object: to the front','ctrl+}',()=>objRestackNow('top'),{words:'top stack order in front objects',at:'#objTop,#stackTop,#pbStackTop'});
  command('objUp',G2,'Object: one step forward','ctrl+]',()=>objRestackNow('up'),{words:'up stack order in front objects',at:'#objUp,#stackUp,#pbStackUp'});
  command('objDown',G2,'Object: one step back','ctrl+[',()=>objRestackNow('down'),{words:'down stack order behind objects',at:'#objDown,#stackDown,#pbStackDown'});
  command('objBottom',G2,'Object: to the back','ctrl+{',()=>objRestackNow('bottom'),{words:'bottom stack order behind objects',at:'#objBottom,#stackBottom,#pbStackBottom'});
  command('group',G2,'Group objects','ctrl+g',()=>objGroupNow(),{words:'join together objects select',at:'#objGroup'});
  command('ungroup',G2,'Ungroup','ctrl+shift+g',()=>objUngroupNow(),{words:'split apart break objects select',at:'#objUngroup'});
  command('newLayer',G2,'New layer','',()=>{$('lyAdd').click();say('New layer added. Paint goes on it.');},{words:'add layers',at:'#lyAdd'});
  command('clear',G2,'Clear drawing','',()=>{$(aperOn()?'aclear':'clear').click();say((aperOn()?'Doodles':'Drawing')+' cleared. Undo brings '+(aperOn()?'them':'it')+' back.');},{ed:'both',words:'delete all paint doodles wipe empty',tip:'Rub out everything painted. The shape stays, and Undo brings the paint back'});

  command('repeat',G3,'How the tiles repeat','r',cmdRepeat,{open:1,ed:'both',was:'Pattern',words:'symmetry mirrors turns library kind wallpaper group detail tiling',at:'#repeatBtn'});
  command('one',G3,'One tile alone, or the whole pattern','o',()=>setView(!single),{words:'single isolate view',at:'[data-view=one],[data-view=all]'});
  command('spiral',G3,'Curved view','',()=>spiralSet(!spiral.on),{words:'spiral swirl roll round rings ring circle wreath plate centre curved bend twist arms ball globe sphere planet disc circle limit escher hyperbolic solid cube dice tetrahedron octahedron icosahedron dodecahedron platonic',tip:'Bend the pattern into a spiral, a ball or a disc (a strip into a ring) that you can still draw, push and select on, or wrap it round a cube or another solid to look at, and save it as a picture',at:'[data-view=spiral]'});
  command('viewpop',G3,'View settings','',()=>{if(phone())cmdShow(aperOn()?'azoom':'zoom','View settings');else popOpen('view',true);},{ed:'both',open:1,words:'rotate turn zoom outlines mirror marks jelly metamorphosis',at:'#viewBtn'});
  command('guides',G3,'Hide or show guides',"'",toggleGuides,{ed:'both',words:'outlines labels lines marks eye',at:'#guides'});
  command('tilecols',G3,'Tile colours','',()=>{if($('tilesPop').hidden)$('tilesBtn').click();},{ed:'both',open:1,words:'theme mix palette scheme night',at:'#tilesBtn'});
  command('night',G3,'Night tiles','n',()=>cmdTick(aperOn()?'anight':'night','Night tiles'),{ed:'both',words:'dark black tiles glow',at:'#night,#anight'});
  command('bare',G3,'Hide everything but the drawing','f',()=>barePage(),{ed:'both',words:'panels buttons full screen focus clean interface',tip:'Hide every button and panel. The same key, or Show buttons, brings them back'});
  command('turn',G3,'Turn the view','shift+r',()=>cmdTurn(15),{rep:1,ed:'both',words:'rotate canvas angle',tip:'Turn the view 15 degrees. Your tile is not changed, and Fit puts the view back'});
  command('ring',G3,'Hot ring','q',()=>ringKey(),{ed:'both',tip:'Eight brushes and tools of your own on the drawing. Tap the key to show or hide the ring; hold it and the ring springs up at the pointer: slide to a slot and let go',words:'palette quick slots favourite brushes wheel own tools',at:'#ringBtn'});
  command('zoomIn',G3,'Zoom in','+ = ctrl++ ctrl+=',()=>zoomBy(1.25),{rep:1,ed:'both',words:'closer bigger',at:'#zoomIn'});
  command('zoomOut',G3,'Zoom out','- ctrl+-',()=>zoomBy(0.8),{rep:1,ed:'both',words:'further smaller',at:'#zoomOut'});
  command('fit',G3,'Fit: put the view back','0 ctrl+0',()=>$('view').click(),{ed:'both',words:'reset zoom centre middle',at:'#view'});
  command('pan',G3,'Pan: move the view by dragging','h',()=>aperOn()?document.querySelector('[data-atool=move]').click():setTool('pan'),{tool:1,ed:'both',words:'hand move scroll',at:'[data-tool=pan],[data-atool=move]'});
  command('oneMode',G3,'One tile','',()=>cmdMode(1),{ed:'both',words:'single shape mode',at:'[data-mode="1"]'});
  command('twoMode',G3,'Two tiles','',()=>cmdMode(2),{ed:'both',words:'pair two shapes mode',at:'[data-mode="2"]'});
  command('aperMode',G3,'Never repeating','',()=>{if(!aperOn())$('amode').click();},{ed:'both',was:'Aperiodic',words:'spectre hat penrose einstein mode',at:'#amode'});
  command('explore',G3,'Explore: fit a shape, replay','',()=>{if($('explorePop').hidden)$('exploreBtn').click();},{open:1,words:'silhouette mutations history',at:'#exploreBtn'});
  command('replay',G3,'Play my editing history','',()=>$('replay').click(),{words:'film animation explore',at:'#replay'});

  command('undo',G4,'Undo','ctrl+z',()=>$('undo').click(),{rep:1,ed:'both',words:'back step',at:'#undo'});
  command('redo',G4,'Redo','ctrl+shift+z ctrl+y',()=>$('redo').click(),{rep:1,ed:'both',words:'forward again',at:'#redo'});
  command('new',G4,'New','ctrl+alt+n',()=>openNew(),{open:1,ed:'both',was:'Reset',words:'start blank plain starter fresh',at:'#newBtn'});
  command('surprise',G4,'Surprise me','',()=>$('surprise').click(),{words:'random dice shape explore',at:'#surprise'});
  command('save',G4,'Save a version','ctrl+s',()=>galleryVersion(),{any:1,ed:'both',words:'keep copy my designs',at:'#gSave,[data-menu=gSave]'});
  command('copy',G4,'Duplicate this design','',()=>$('gSaveNew').click(),{ed:'both',words:'copy branch save as',at:'#gSaveNew'});
  command('designs',G4,'My designs','',()=>openDesigns(),{open:1,ed:'both',words:'gallery saved open rename delete',at:'#designsBtn'});
  command('backup',G4,'Back up all designs','',()=>$('gBackup').click(),{ed:'both',words:'export everything file safe',at:'#gBackup'});
  command('open',G4,'Open a file','',()=>$(aperOn()?'aopen':'open').click(),{ed:'both',words:'load project backup import',at:'[data-menu=open]'});
  command('share',G4,'Share and save','ctrl+e',()=>openExport(),{any:1,open:1,ed:'both',was:'Export',words:'download print picture link png svg stl border tape bookmark frieze long strip',at:'#exportBtn'});
  command('hidden',G4,'Hidden 3D picture','',()=>{openExport();if(!xClosed('hidden')){xKind='hidden';xShow();}},{open:1,words:'magic eye stereogram autostereogram 3d hidden illusion float look through',tip:'A picture from your pattern: look through it and a shape floats out'});
  command('bauble',G4,'Paper bauble','',()=>{openExport();if(!xClosed('bauble')){xKind='bauble';xShow();}},{open:1,words:'christmas ornament ball globe paper craft fold cut',tip:'A sheet of card to cut, fold and glue into a ball with your pattern on it'});
  command('solidkit',G4,'Paper solid','',()=>{openExport();if(!xClosed('solidkit')){xKind='solidkit';xShow();}},{open:1,words:'cube tetrahedron octahedron icosahedron dodecahedron dice net paper craft fold cut glue platonic',tip:'A sheet of card to cut, fold and glue into a cube or one of four other solids, with your pattern on it'});
  command('tiles',G4,'Cut-out tiles','',()=>{openExport();if(!xClosed('tiles')){xKind='tiles';xShow();}},{open:1,words:'print cut scissors tiles paper jigsaw puzzle classroom teacher colouring sitting cat moves',tip:'Two pages to print: your tile many times over to cut out, and how the tiles go together'});
  command('again',G4,'Save the last kind of file again','ctrl+shift+e',()=>exportAgain(),{any:1,ed:'both',words:'export repeat download share',tip:'Saves the same kind of file as last time, with the same settings'});
  command('link',G4,'Copy a link to this design','',()=>{openExport();$('qLink').click();},{ed:'both',words:'share url send',at:'#qLink'});
  command('code',G4,'Add from a link or code','',()=>takeCode(),{ed:'both',words:'brush palette gradient paste import',tip:'Paste a link or code someone gave you: a design, brush, palette or gradient'});

  command('find',G5,'Find any command','ctrl+k /',()=>cmdOpen(),{any:1,ed:'both',words:'search palette everything',at:'#findBtn'});
  command('tour',G5,'Show me round','',()=>tourStart(true),{ed:'both',open:1,words:'tour help start learn introduction first steps guide',tip:'A short look round: four things to try. A design on screen comes back afterwards',at:'[data-menu=tour]'});
  command('explain',G5,'What am I looking at?','',()=>showPress($('explainBtn')),{ed:'both',open:1,words:'help why what explain how maths show animation move slide turn flip',tip:'Watch how your tile gets to every other place',at:'[data-menu=explain]'});
  command('why',G5,'Why does it work?','',()=>explainOpen(null,$('explainBtn')),{ed:'both',open:1,words:'why does it work explain reason maths card gaps mirror turn',tip:'A small card about why the pattern repeats as it does',at:'[data-menu=why]'});
  command('keys',G5,'Keyboard shortcuts, and changing them','?',()=>keysOpen(),{ed:'both',words:'help hotkeys bindings list',at:'#help,[data-menu=help]'});
  command('prefs',G5,'Settings','',()=>prefsOpen(),{ed:'both',open:1,words:'preferences options fade ghost cursors straighten wheel finger pen',at:'[data-menu=prefs]'});
  command('ideas',G5,'Suggest an idea','',()=>ideasOpen(),{ed:'both',words:'feedback suggestion feature request wish github discussion vote bug problem',at:'[data-menu=ideas]'});
  command('read',G5,'Further reading','',()=>readOpen(),{ed:'both',open:1,words:'credits sources books papers who made about escher penrose kaplan history references',at:'[data-menu=read]'});
  command('look',G5,'Light or dark','',()=>$('look').click(),{ed:'both',words:'theme night mode appearance',at:'[data-menu=look]'});
  command('menu',G5,'Menu','',()=>{if(phone())$('moreBtn').click();else popOpen('menu',true);},{open:1,ed:'both',was:'More',words:'clear open save',tip:'Clear the drawing, save a version, open a file, light or dark'});
}
const canPushEdge=()=>!$('arandom').parentNode.hidden;
const cmdById=new Map(COMMANDS.map(c=>[c.id,c]));
// why a command cannot run just now ('' when it can)
function cmdNot(c){
  if(aperOn())return c.ed?'':'Only for tiles that repeat';
  if(c.ed==='aper')return 'Only for never-repeating tiles';
  if(c.id==='undo'&&!past.length)return 'Nothing to undo yet';
  if(c.id==='redo'&&!future.length)return 'Nothing to redo';
  return '';
}
function cmdRun(c){
  const no=cmdNot(c);if(no){if(c.id!=='undo'&&c.id!=='redo')say(`${c.name}: ${no.toLowerCase()}.`);return false;}
  if(c.open)barePage(false);
  c.run();
  if(c.tool&&document.body.classList.contains('bare'))say(c.name);
  return true;
}

// ----- the keys in use: each command's own, unless changed (kept on this device, never in a design) -----
// keySt.k: id -> its keys, only for commands whose keys were changed; keySt.one: false = keys without Ctrl or Alt are off
let keySt={k:{},one:true},keyMap=new Map();
const KEY_RE=/^(?:ctrl\+)?(?:alt\+)?(?:shift\+)?(?:[^\s+]+|\+)$/,keyPlain=k=>!/^(?:ctrl|alt)\+/.test(k);
try{const v=JSON.parse(localStorage.getItem('monotile-keys')||'null');
  if(v&&typeof v==='object'){keySt.one=v.one!==false;
    for(const [id,l] of Object.entries(v.k||{}))if(cmdById.has(id)&&Array.isArray(l))keySt.k[id]=l.filter(x=>typeof x==='string'&&x.length<24&&KEY_RE.test(x)).slice(0,6);}}catch(e){}
// changed keys come first; a command's own key steps aside if a changed one took it
function keysMake(){
  keyMap=new Map();
  for(const c of COMMANDS){c.now=[];for(const k of keySt.k[c.id]||[])if(!keyMap.has(k)){keyMap.set(k,c.id);c.now.push(k);}}
  for(const c of COMMANDS)if(!keySt.k[c.id])for(const k of c.keys)if(!keyMap.has(k)){keyMap.set(k,c.id);c.now.push(k);}
}
function keysSave(){
  try{if(keySt.one&&!Object.keys(keySt.k).length)localStorage.removeItem('monotile-keys');else localStorage.setItem('monotile-keys',JSON.stringify(keySt));}catch(e){}
  keysMake();keyTips();keysShow();
}
const onMac=/Mac|iP(hone|ad|od)/.test(navigator.platform||'');
// a key as its parts, for showing: 'ctrl+shift+e' -> ['Ctrl','Shift','E']
function keyParts(k){
  const m=/^((?:(?:ctrl|alt|shift)\+)*)(.+)$/.exec(k);let b=m[2];
  const out=m[1].split('+').filter(Boolean).map(x=>({ctrl:onMac?'Cmd':'Ctrl',alt:onMac?'Option':'Alt',shift:'Shift'})[x]);
  if(b==='{'||b==='}'){out.push('Shift');b=b==='{'?'[':']';}
  out.push(b.length===1?b.toUpperCase():b[0].toUpperCase()+b.slice(1));return out;
}
const keyWord=k=>k==="'"?"' (apostrophe)":keyParts(k).join('+');
// the zoom keys that go without saying (= is + without Shift; Ctrl works too) are not listed
const keyQuiet=k=>k==='='||/^ctrl\+[-+=0]$/.test(k),keysShown=c=>c.now.filter(k=>!keyQuiet(k));
const keyWords=id=>keysShown(cmdById.get(id)).filter(k=>keySt.one||!keyPlain(k)).map(keyWord).join(' or ');
function keyKbds(k){return keyParts(k).map(p=>{const e=document.createElement('kbd');e.textContent=p;return e;});}
// tooltips and the menu name the keys in use
const tipWas=new WeakMap();
function keyTips(){
  for(const c of COMMANDS)if(c.at)for(const el of document.querySelectorAll(c.at)){
    if(!tipWas.has(el))tipWas.set(el,el.title);
    const w=keyWords(c.id);el.title=tipWas.get(el)+(w?` (${w})`:'');
  }
  for(const el of document.querySelectorAll('[data-key]')){const k=keysShown(cmdById.get(el.dataset.key)).find(k=>keySt.one||!keyPlain(k));el.textContent=k?keyParts(k).join(' '):'';el.hidden=!k;}
}

// ----- pressing keys -----
let cmdBy='';  // the key a command is being run by ('' = a click or the search)
// what was pressed, as it could be written in the list: what it typed first, then (other alphabets, Alt on a Mac, number
// and bracket keys of other layouts) the key's place on the keyboard
function keyRead(e){
  let k=e.key;if(!k||/^(Control|Shift|Alt|Meta|AltGraph|CapsLock|Process|Unidentified|NumLock)$/.test(k))return [];
  if(k===' ')k='space';
  if(e.shiftKey&&(k==='['||k===']'))k=k==='['?'{':'}';   // Shift+bracket is the brace, whichever way the browser reports it
  const gr=e.getModifierState&&e.getModifierState('AltGraph'),ctrl=!gr&&(e.ctrlKey||e.metaKey),alt=!gr&&e.altKey;
  const low=k.toLowerCase(),letter=/^[a-z]$/.test(low),mod=sh=>(ctrl?'ctrl+':'')+(alt?'alt+':'')+(sh?'shift+':''),out=[mod(e.shiftKey&&(letter||k.length>1))+low];
  const spot=/^(?:Key([A-Z])|Digit(\d))$/.exec(e.code||'');
  if(spot&&spot[1]&&!letter&&(k.charCodeAt(0)>127||k==='Dead'))out.push(mod(e.shiftKey)+spot[1].toLowerCase());
  if(spot&&spot[2]&&!e.shiftKey&&low!==spot[2])out.push(mod(false)+spot[2]);
  if((e.code==='BracketLeft'||e.code==='BracketRight')&&!/^[[\]{}]$/.test(k)&&!ctrl&&!alt)out.push(e.code==='BracketLeft'?(e.shiftKey?'{':'['):e.shiftKey?'}':']');
  return out;
}
const typingIn=t=>!!(t.matches&&t.matches('input[type=text],input[type=number],input[type=search],textarea,select,[contenteditable]'));
addEventListener('keydown',e=>{
  if(e.defaultPrevented)return;
  const k=keyRead(e).find(k=>keyMap.has(k));if(!k)return;
  const c=cmdById.get(keyMap.get(k)),plain=keyPlain(k);
  if(plain&&!keySt.one||typingIn(e.target)&&(plain||!c.any))return;
  if(document.querySelector('dialog[open]')){
    if(plain||c.clip)return;e.preventDefault();   // cut, copy and paste stay the window's own (its text boxes, the brush window's Duplicate)
    if(c.id==='find'&&$('cmdWin').open)$('cmdWin').close();else if(c.id==='save'&&!e.repeat)cmdRun(c);return;
  }
  if(asking||!$('breed').hidden)return;
  e.preventDefault();
  if(e.repeat&&!c.rep||heldDown.size&&(c.tool||c.open))return;   // no change of tool in the middle of a stroke
  const from=c.tool&&handNow();
  cmdBy=e.code||k;const ran=cmdRun(c);cmdBy='';if(!ran)return;
  if(c.tool)errand={code:e.code,from,at:performance.now(),used:false,over:false};
  keyMoved(k,c);
});
// Hold a tool's key and draw: the tool is yours only while the key is down. A tap, or a hold with nothing drawn, keeps it.
const ERRAND_MS=350,heldDown=new Set();
let errand=null;
function handNow(){return {aper:aperOn(),tool:aperOn()?document.body.dataset.adraw:tool,paint:paintTool};}
function errandOver(){
  if(!errand)return;
  if(!errand.used||!errand.over&&performance.now()-errand.at<ERRAND_MS){errand=null;return;}
  if(heldDown.size){errand.over=true;return;}   // let go in the middle of a stroke: finish it first
  const f=errand.from;errand=null;if(f.aper!==aperOn())return;
  if(f.aper){const b=document.querySelector(`[data-atool="${f.tool}"]`);if(b)b.click();}else pickTool(f.tool);
  if(paintTool!==f.paint)setPaintTool(f.paint);
}
for(const c of [cv,$('ac')])c.addEventListener('pointerdown',e=>{heldDown.add(e.pointerId);if(errand)errand.used=true;},true);
for(const t of ['pointerup','pointercancel'])addEventListener(t,e=>{if(heldDown.delete(e.pointerId)&&errand&&errand.over)setTimeout(errandOver,0);},true);
addEventListener('keyup',e=>{if(errand&&!errand.over&&e.code===errand.code)errandOver();});
addEventListener('blur',()=>{heldDown.clear();errandOver();});
// V and G mean something new (R1): say where the old meaning went, three times each, to people who used the app before
let keyOld={};
try{const s=localStorage.getItem('monotile-keysmoved');keyOld=s?JSON.parse(s)||{}:localStorage.getItem('monotile')?{v:3,g:3}:{};
  if(!s)localStorage.setItem('monotile-keysmoved',JSON.stringify(keyOld));}catch(e){}
function keyMoved(k,c){
  const to={v:['select','One tile alone','one'],g:['fill','Hiding the guides','guides']}[k];if(!to||to[0]!==c.id||!(keyOld[k]>0))return;
  const now=keyWords(to[2]);if(!now)return;
  keyOld[k]--;try{localStorage.setItem('monotile-keysmoved',JSON.stringify(keyOld));}catch(e){}
  say(`${k.toUpperCase()} is now ${c.name}. ${to[1]} is now ${now}.`);
}

// ----- the shortcut window: click a key, press another -----
let keyWait=null;   // {id,i}: the key being changed; with k too while asking about a key another command has
// Further reading: the people whose published ideas the app builds on, and where to read more (plain markup in page.html; README has the same list)
function readOpen(){$('readWin').showModal();$('readScroll').scrollTop=0;$('readTitle').focus();}
$('spInfo').onclick=$('repNoteRead').onclick=()=>readOpen();
function keysOpen(){keyWait=null;keyNote('');keysShow();$('keys').showModal();$('keysTitle').focus();}
function keysShow(){
  const list=$('keyList'),more=$('keyMore');list.replaceChildren();more.replaceChildren();
  $('keysOne').checked=keySt.one;$('keysReset').disabled=keySt.one&&!Object.keys(keySt.k).length;
  let box=null,head='';
  for(const c of COMMANDS){
    const own=keysShown(c),asks=keyWait&&keyWait.id===c.id,spare=!own.length&&!c.keys.length;
    if(!spare&&c.group!==head){const h=document.createElement('h3');h.textContent=head=c.group;box=document.createElement('div');box.className='keyRows';list.append(h,box);}
    const row=document.createElement('div'),n=document.createElement('span'),ks=document.createElement('span');row.className='keyRow';ks.className='keyKs';n.textContent=c.name;
    const add=(k,i)=>{
      const b=document.createElement('button'),now=asks&&keyWait.i===i;b.className='keyBtn'+(now?' wait':'')+(k&&!keySt.one&&keyPlain(k)?' off':'');b.dataset.keyof=c.id;b.dataset.i=i;
      if(now)b.textContent=keyWait.k?keyWord(keyWait.k)+'?':'Press a key';else if(k)b.append(...keyKbds(k));else b.textContent='Add key';
      b.title=now?'Press the key you want, Backspace for no key, or Esc to leave it as it was':k?`Change this key for "${c.name}"`:`Give "${c.name}" a key`;
      b.setAttribute('aria-label',now?'Press the key you want':`${c.name}: ${k?keyWord(k)+'. Change it':'add a key'}`);
      b.onclick=()=>{keyWait=now?null:{id:c.id,i};keyNote('');keysShow();keyFocus(c.id,i);};ks.append(b);
    };
    if(own.length)own.forEach(add);else add('',0);
    row.append(n,ks);(spare?more:box).append(row);
  }
}
function keyFocus(id,i){const b=document.querySelector(`#keys [data-keyof="${id}"][data-i="${i}"]`)||document.querySelector(`#keys [data-keyof="${id}"]`);if(b)b.focus();}
// keys the browser or the app's own editing needs
const KEY_TAKEN=/^(?:(?:ctrl|alt|shift)\+)*(?:space|tab|enter|escape|delete|backspace|insert|arrow\w+|home|end|page\w+|f\d+|contextmenu|dead)$|^ctrl\+(?:shift\+)?[ntwqacv]$|^alt\+[a-z0-9]$/;
function keyNote(text,...btns){const n=$('keyNote');n.replaceChildren(text);for(const [t,tip,fn] of btns){const b=document.createElement('button');b.textContent=t;b.title=tip;b.onclick=fn;n.append(' ',b);}}
// give command id the key k in place i ('' = no key); give = the command that had k, which gets the old key instead
function keyTake(id,i,k,give){
  const c=cmdById.get(id),shown=keysShown(c),old=shown[i]||'',swap=(l,a,b)=>[...new Set(l.map(x=>x===a?b:x).filter(Boolean))];
  if(give)keySt.k[give]=swap(cmdById.get(give).now,k,old);
  keySt.k[id]=old?swap(c.now,old,k):[...new Set([...c.now,k])];
  // back to what it started as: nothing to remember
  for(const x of [id,give]){const d=x&&cmdById.get(x);if(d&&JSON.stringify(keySt.k[x])===JSON.stringify(d.keys))delete keySt.k[x];}
  keyWait=null;keysSave();
  const g=give&&cmdById.get(give);
  keyNote(k?`${c.name} is now ${keyWord(k)}.${g?` ${g.name} is now ${keyWords(give)||'without a key'}.`:''}`:`${c.name} has one key less. The search still finds it.`);keyFocus(id,i);
}
function keyStop(){if(!keyWait)return;const {id,i}=keyWait;keyWait=null;keyNote('');keysShow();keyFocus(id,i);}
$('keys').addEventListener('keydown',e=>{
  if(!keyWait)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();keyStop();return;}
  if(keyWait.k)return;
  const l=keyRead(e);if(!l.length)return;
  if(e.key==='Tab'){keyWait=null;keyNote('');return;}
  e.preventDefault();e.stopPropagation();if(e.repeat)return;
  const {id,i}=keyWait,c=cmdById.get(id),had=keysShown(c)[i],k=l.find(x=>/^[\x21-\x7e]+$/.test(x))||l[0];
  if(k==='backspace'||k==='delete'){if(had)keyTake(id,i,'');else keyStop();return;}
  if(KEY_TAKEN.test(k)&&!(c.clip&&c.keys.includes(k))||!KEY_RE.test(k)){keyNote(`${keyWord(k)} belongs to the browser or to editing, so it can't be used here. Press another key.`);return;}
  const other=keyMap.get(k);
  if(other===id){if(had===k)keyStop();else keyNote(`${c.name} already has ${keyWord(k)}. Press another key.`);return;}
  if(!other){keyTake(id,i,k);return;}
  const o=cmdById.get(other);keyWait={id,i,k};keysShow();
  keyNote(`${keyWord(k)} is already "${o.name}".`,
    [had?'Swap':'Use it here',had?`"${o.name}" gets ${keyWord(had)} instead`:`"${o.name}" loses this key`,()=>keyTake(id,i,k,other)],
    ['Cancel','Leave both as they are',keyStop]);
  $('keyNote').querySelector('button').focus();
},true);
$('keys').addEventListener('cancel',e=>{if(keyWait){e.preventDefault();keyStop();}});
$('keysOne').onchange=()=>{keySt.one=$('keysOne').checked;keysSave();keyNote(keySt.one?'':`Single keys are off. ${onMac?'Cmd':'Ctrl'}+K still finds everything.`);};
$('keysReset').onclick=()=>{keySt={k:{},one:true};keyWait=null;keysSave();keyNote('Every key is back to how it started.');$('keysTitle').focus();};
$('help').onclick=keysOpen;
