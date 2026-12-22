// ---------- text in tiles (I15 step 1: on screen, in pictures and in the SVG; plan reviews/I15-text-tool-plan.md) ----------
// Words are a paint recipe like a photo: text{c, x, o, F, tw, ff, b?, i?, al?, lh?, op?, fx?, fs?, ly?, nm?, hd?, gi?}.
// x: the words, lines split by \n (200 characters, 12 lines). o: the middle of the box (grid units). F: the frame of the
// unit square -1..1, which is the box round all the words (never slanted). tw: the box's width in ems, taken when the words
// were made or changed; its height in ems is lines x lh. The words are always fitted to the box, so another computer's
// slightly different font is squeezed or widened to the same width. ff is a key of FONTS, never a font name from a file.
// al: 'l' or 'r' (centre when absent). The words belong to every tile copy they touch, as shapes do.
const TEXT_MAX=200,TEXT_LINES=12,TEXT_LH=1.2;
const FONTS={   // key -> [name, font stack]; only fonts computers and phones already have, nothing is downloaded
  sans:['Plain',"system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"],
  serif:['Serif',"Georgia,'Times New Roman','Noto Serif',serif"],
  round:['Round',"'Arial Rounded MT Bold',ui-rounded,Nunito,'Trebuchet MS',sans-serif"],
  mono:['Typewriter',"Consolas,Menlo,'Roboto Mono','Droid Sans Mono','Courier New',monospace"],
  hand:['Hand',"'Segoe Print','Bradley Hand',Noteworthy,'Comic Sans MS','Dancing Script','Coming Soon',cursive"]};
const TEXT_SIZES=4;   // the size slider's size to one em, in brush units (bu): at the usual size a few words fit across a tile
const TEXT_PLACEHOLDER='Your words';
// words that may not be in a recipe: control characters but the line break, line and paragraph separators, unpaired halves of
// a character, and the two that XML cannot hold
const TEXT_BAD=/[\x00-\x09\x0b-\x1f\x7f-\x9f\u2028\u2029\ufffe\uffff]|[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/;
const textOk=x=>typeof x==='string'&&x.length>0&&x.length<=TEXT_MAX&&x.split('\n').length<=TEXT_LINES&&!!x.trim()&&!TEXT_BAD.test(x);
// typed words made fit to keep (tabs become spaces, other oddities go, too many lines or letters are cut)
function textClean(x){
  x=x.replace(/\r\n?/g,'\n').replace(/\t/g,' ').replace(new RegExp(TEXT_BAD.source,'g'),'');
  x=x.split('\n').slice(0,TEXT_LINES).join('\n');
  if(x.length>TEXT_MAX)x=x.slice(0,TEXT_MAX).replace(/[\ud800-\udbff]$/,'');
  return x;
}

// ----- layout: the lines in ems, kept by words, font, style, alignment and spacing (no measuring in a frame unless those changed)
let textMeasure=null;
const textLays=new Map();
function textLay(g){
  const lh=g.lh||TEXT_LH,key=JSON.stringify([g.x,g.ff,g.b?1:0,g.i?1:0,g.al||'',lh]);
  let L=textLays.get(key);if(L)return L;
  const font=`${g.i?'italic ':''}${g.b?'bold ':''}100px ${FONTS[g.ff][1]}`;
  if(!textMeasure)textMeasure=document.createElement('canvas').getContext('2d');
  textMeasure.font=font;
  const lines=g.x.split('\n').map(s=>{
    const m=textMeasure.measureText(s),adv=m.width/100,l=Math.max(0,m.actualBoundingBoxLeft||0)/100,r=Math.max(adv,(m.actualBoundingBoxRight||0)/100);   // (italics and script letters reach past their advance)
    return {s,adv,l,w:l+r};
  });
  const W=Math.max(0.5,...lines.map(q=>q.w)),H=lines.length*lh;
  lines.forEach((q,i)=>{q.x=g.al==='l'?0:g.al==='r'?W-q.w:(W-q.w)/2;q.y=(i+0.5)*lh+0.34;});   // x: left of the ink; y: the baseline
  L={font,W,H,lines};
  if(textLays.size>300)textLays.clear();
  textLays.set(key,L);return L;
}
// one em in B units, and the least box sizes (used for glows and the reach)
const textEm=g=>2*Math.hypot(g.F[2],g.F[3])/(g.x.split('\n').length*(g.lh||TEXT_LH));

// ----- drawing: into a canvas set to B-space, with the frame m (frameOf, 08b). Drawn at one font size under a scaled
// transform, so zoom never changes the layout. The colour is the canvas's fill.
function textPaint(c,g,m){
  const L=textLay(g);
  c.save();c.transform(m.a,m.b,m.c,m.d,m.e,m.f);c.transform(2/L.W,0,0,2/L.H,-1,-1);c.scale(0.01,0.01);
  c.font=L.font;c.textAlign='left';c.textBaseline='alphabetic';c.direction='ltr';
  for(const q of L.lines)c.fillText(q.s,(q.x+q.l)*100,q.y*100);
  c.restore();
}
// whether there is ink of the words at B-space point q (the colour picker takes the words' colour only on a letter)
let textHitCx=null;
function textInkAt(g,m,q){
  if(!textHitCx){textHitCx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});textHitCx.canvas.width=textHitCx.canvas.height=3;}
  const c=textHitCx,k=3/Math.max(1e-6,textEm(g)*0.05);   // (a pixel: about a sixtieth of an em)
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,3,3);c.setTransform(k,0,0,k,1.5-k*q[0],1.5-k*q[1]);textPaint(c,g,m);
  return c.getImageData(1,1,1,1).data[3]>60;
}
// the SVG of the words (08c): one line each, its width held by textLength, the words escaped
const textEsc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function textSvg(g,X,B,fill){
  const L=textLay(g),q=frameOf(g,X,B),tw=g.tw,k=tw/L.W,sx=(2/(tw*100)).toPrecision(9),sy=(2/(L.H*100)).toPrecision(9);
  return `<g transform="matrix(${svM(q.a)} ${svM(q.b)} ${svM(q.c)} ${svM(q.d)} ${svN(q.e)} ${svN(q.f)}) translate(-1 -1) scale(${sx} ${sy})" fill="${fill}" font-family="${textEsc(FONTS[g.ff][1])}" font-size="100"`+
    `${g.b?' font-weight="bold"':''}${g.i?' font-style="italic"':''}>`+
    L.lines.map(l=>l.s?`<text xml:space="preserve" style="white-space:pre" x="${svN((l.x+l.l)*k*100)}" y="${svN(l.y*100)}" textLength="${svN(Math.max(0.01,l.adv*k)*100)}" lengthAdjust="spacingAndGlyphs">${textEsc(l.s)}</text>`:'').join('')+'</g>';
}
// a text recipe read from a file (08b artRead): strict, and nothing a text does not use
const TEXT_KEYS=['k','c','x','o','F','tw','ff','b','i','al','lh','op','fx','fs','ly','nm','hd','gi'];
function textRead(q,bad,num,nums,col){
  if(!Object.keys(q).every(k=>TEXT_KEYS.includes(k))||!col(q.c)||!textOk(q.x)||!nums(q.o,2)||q.o.length!==2||!nums(q.F,4)||q.F.length!==4||Math.abs(q.F[0]*q.F[3]-q.F[1]*q.F[2])<1e-9)bad();
  if(!num(q.tw)||q.tw<=0||q.tw>1e4||typeof q.ff!=='string'||!Object.hasOwn(FONTS,q.ff))bad();
  const g={k:'text',c:q.c.toLowerCase(),x:q.x,o:q.o.slice(),F:q.F.slice(),tw:q.tw,ff:q.ff};
  for(const k of ['b','i'])if(q[k]!==undefined){if(q[k]!==1)bad();g[k]=1;}
  if(q.al!==undefined){if(q.al!=='l'&&q.al!=='r')bad();g.al=q.al;}
  if(q.lh!==undefined){if(!num(q.lh)||q.lh<0.8||q.lh>2.5)bad();g.lh=q.lh;}
  if(q.op!==undefined){if(!num(q.op)||q.op<=0||q.op>1)bad();if(q.op<1)g.op=q.op;}
  if(q.fx!==undefined||q.fs!==undefined){if((q.fx!=='n'&&q.fx!=='m')||!num(q.fs)||q.fs<0||q.fs>1)bad();g.fx=q.fx;g.fs=q.fs;}
  if(q.ly!==undefined){if(!Number.isInteger(q.ly)||q.ly<1||q.ly>9999)bad();if(q.ly>1)g.ly=q.ly;}
  if(q.nm!==undefined){if(typeof q.nm!=='string'||!q.nm.trim()||q.nm.length>60)bad();g.nm=q.nm;}
  if(q.hd!==undefined){if(q.hd!==1)bad();g.hd=1;}
  if(q.gi!==undefined){if(!Number.isInteger(q.gi)||q.gi<1||q.gi>9999)bad();g.gi=q.gi;}
  return g;
}
const hasText=art=>!!art&&art.some(r=>r.g.k==='text');
// ----- typing them in: the window (#textWin), live on the design, one Undo step for a whole visit to the window
var textEdit=null;   // {before (the design as it was), old (the recipe reopened, or null), g (what shows now, null: no words), at, ux, uy, em, c, op, fx, fs, keep..., back}
// the picked thing when it is one piece of text (Edit text, double press)
function selTextItem(){const s=selNow();return s&&!s.old&&s.items.length===1&&s.items[0].g.k==='text'?s.items[0]:null;}
const textUnit=(x,y)=>{const d=Math.hypot(x,y)||1;return [x/d,y/d];};
// the recipe the window describes now, or null when there are no words (words: what to put in it)
function textNow(words){
  const t=textEdit;if(!textOk(words))return null;
  const g={...(t.old||{}),k:'text',c:t.c,x:words,o:t.at.slice(),ff:$('textFont').value};
  for(const k of ['b','i','al','lh','op','fx','fs','live'])delete g[k];
  if($('textB').getAttribute('aria-pressed')==='true')g.b=1;
  if($('textI').getAttribute('aria-pressed')==='true')g.i=1;
  const al=document.querySelector('[data-tal][aria-pressed=true]');if(al&&al.dataset.tal)g.al=al.dataset.tal;
  const lh=Math.round(Math.min(2.5,Math.max(0.8,val('lsp')))*100)/100;if(lh!==TEXT_LH)g.lh=lh;
  if(t.op<1)g.op=t.op;
  if(t.fx){g.fx=t.fx;g.fs=t.fs;}
  if(t.ly>1)g.ly=t.ly;
  const L=textLay(g),hw=L.W*t.em/2,hh=L.H*t.em/2;
  g.tw=r3(L.W);g.F=[r3(t.ux[0]*hw),r3(t.ux[1]*hw),r3(t.uy[0]*hh),r3(t.uy[1]*hh)];
  return g;
}
// the design with the words as they are now
function textShow(){
  const t=textEdit;t.dirty=true;
  const g=t.g=textNow($('textIn').value);
  if(t.old)S.art=artWith(t.before.art,new Map([[t.old,g]]));
  else if(g){const recs=recordsFor(g);S.art=recs.length?t.before.art.concat(recs):t.before.art;}
  else S.art=t.before.art;
  t.art=S.art;autosave();redraw();
}
function textButtons(g){
  $('textFont').value=g?g.ff:$('textFont').value;
  if(!g)return;
  pressed($('textB'),!!g.b);pressed($('textI'),!!g.i);
  for(const b of document.querySelectorAll('[data-tal]'))pressed(b,b.dataset.tal===(g.al||''));
  setSlider('lsp',g.lh||TEXT_LH);
}
const textControls=()=>({ff:$('textFont').value,b:$('textB').getAttribute('aria-pressed')==='true'?1:0,i:$('textI').getAttribute('aria-pressed')==='true'?1:0,
  al:(document.querySelector('[data-tal][aria-pressed=true]')||{dataset:{tal:''}}).dataset.tal,lh:val('lsp')});
// open the window: a new piece of text at grid point `at` (M: the view matrix of the press), or the picked one again (item)
function textOpen(at,M,item){
  if(textEdit)textDone(true);
  popsClose();
  const old=item?item.g:null,back={tool:paintTool,pen:val('pen'),op:val('op'),ink,ctl:textControls()};
  if(paintTool!=='text')setPaintTool('text');
  const t={before:copy(S),old,g:old,back,dirty:false,h:item?item.h:[1,0,0,1,0,0]};
  t.art=S.art;
  if(old){
    t.at=old.o.slice();t.c=old.c;t.op=old.op??1;t.fx=old.fx;t.fs=old.fs;t.ly=old.ly||1;
    t.ux=textUnit(old.F[0],old.F[1]);t.uy=textUnit(old.F[2],old.F[3]);t.em=textEm(old);
    textButtons(old);setInk(old.c);
    setSlider('pen',Math.round(Math.min(6,Math.max(0.3,t.em/(TEXT_SIZES*bu())))*10)/10);setSlider('op',Math.round(t.op*100));
  }else{
    t.at=at.map(r3);t.c=ink;t.op=Math.round(val('op'))/100;t.ly=paintLayer()||layersOf(S).at(-1).id;
    if(paintFx!=='flat'){t.fx=paintFx==='neon'?'n':'m';t.fs=r3(val('fxs')/100);}
    // upright on the screen as it is turned now, at the size slider's size (never smaller than 14 screen pixels an em)
    t.em=Math.max(14/M.s,val('pen')*bu()*TEXT_SIZES);
    const f=screenFrame(M,1,0,0,1);t.ux=textUnit(f[0],f[1]);t.uy=textUnit(f[2],f[3]);
  }
  textEdit=t;
  // the controls are the paint bar's own, lent to the window while it is open
  popLend('text',[$('inkBtn'),$('inkRecent'),$('textSeg'),$('textSpaceRow'),$('penRow'),$('opRow')],$('textOpts'));
  $('textIn').value=old?old.x:'';
  const w=$('textWin');w.show();textPlace(M||screen());
  $('textIn').focus();$('textIn').setSelectionRange($('textIn').value.length,$('textIn').value.length);
  redraw();
}
// the window never covers the spot: on a computer it goes to the side of the drawing away from it; on a phone it sits at the
// top (the keyboard takes the bottom), and the view moves down if the spot would be underneath
function textPlace(M){
  const w=$('textWin');w.style.left=w.style.top='';
  const t=textEdit,r=cv.getBoundingClientRect(),p=PT(M,...(t.old?ap(t.h,...t.at):t.at)),x=r.left+p[0],y=r.top+p[1],ww=w.offsetWidth,wh=w.offsetHeight;
  if(phone()){
    w.style.left=Math.max(0,(innerWidth-ww)/2)+'px';w.style.top='6px';
    const need=wh+60-y;if(need>0){panY+=need;redraw();}
    return;
  }
  const right=x<innerWidth/2+20;
  w.style.left=Math.max(8,right?innerWidth-ww-12:Math.min(150,innerWidth-ww-8))+'px';
  w.style.top=Math.max(8,Math.min(innerHeight-wh-12,y-wh/2))+'px';
}
// close the window. keep: the words stay (as one Undo step) and are picked with Select; else everything goes back
function textDone(keep){
  const t=textEdit;if(!t)return;
  textEdit=null;
  popReturn('text');$('textWin').close();colourPop(false);
  if(t.old){   // the settings in hand are as before reopening
    textButtons({ff:t.back.ctl.ff,b:t.back.ctl.b,i:t.back.ctl.i,al:t.back.ctl.al,lh:t.back.ctl.lh});
    setSlider('pen',t.back.pen);setSlider('op',t.back.op);if(ink===t.c)setInk(t.back.ink);
  }
  if(S.art!==t.art){redraw();return;}   // (the design was replaced meanwhile: nothing to put back)
  const g=t.g,kept=keep&&t.dirty&&!!g&&S.art!==t.before.art;
  if(kept){const now=t.old?S.art.find(r=>r.g===g):true;if(now){remember(t.before);if(g.c)used(g.c);}}
  else S.art=t.before.art;
  const pick=kept?g:t.old;
  if(pick&&S.art.some(r=>r.g===pick)){
    cmdPaint('select');
    const items=[{g:pick,h:t.h}];spdPinsClear();sel={items,...selBox(items,selWin()),art:S.art};
  }else if(t.back.tool==='select')cmdPaint('select');
  refresh();syncSelBar();
}
function textReopen(item){textOpen(null,screen(),item);}
// a colour chosen anywhere while the window is open goes to these words (setInk, 17)
function textTakesInk(c){
  const t=textEdit;if(!t||typeof c!=='string'||c===t.c)return;
  t.c=c;textShow();
}
// while typing: the box of the words, dashed, and a faint "Your words" before there are any (draw, 07: over the picture)
function textOverlay(c,M){
  const t=textEdit;if(!t)return;
  if(S.art!==t.art||tool!=='paint'){setTimeout(()=>textDone(false),0);return;}
  const g=t.g||textNow(TEXT_PLACEHOLDER);if(!g)return;
  const Bi=invA(Bm()),o=ap(t.h,...g.o),lin=v=>linOf(t.h,linOf(Bi,v)),a=lin([g.F[0],g.F[1]]),b=lin([g.F[2],g.F[3]]);
  c.save();
  if(!t.g){
    const p=PT(M,...o),m=mArr(M),A=linOf(m,linOf(t.h,[Bi[0],Bi[1]])),Bb=linOf(m,linOf(t.h,[Bi[2],Bi[3]]));
    c.translate(p[0],p[1]);c.transform(A[0],A[1],Bb[0],Bb[1],0,0);c.globalAlpha=0.45;c.fillStyle=solidOf(t.c);
    textPaint(c,g,{a:g.F[0],b:g.F[1],c:g.F[2],d:g.F[3],e:0,f:0});
  }
  c.restore();c.save();
  c.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y],i)=>{const p=PT(M,o[0]+x*a[0]+y*b[0],o[1]+x*a[1]+y*b[1]);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);});c.closePath();
  c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=2.5;c.stroke();c.strokeStyle='#fff';c.lineWidth=1.2;c.setLineDash([4,4]);c.stroke();
  c.restore();
}
// ----- the window and its controls
$('textIn').addEventListener('input',()=>{
  if(!textEdit)return;
  const el=$('textIn'),x=textClean(el.value);
  if(x!==el.value){const at=Math.min(x.length,el.selectionStart);el.value=x;el.setSelectionRange(at,at);say(`Words can be ${TEXT_MAX} letters and ${TEXT_LINES} lines at most.`);}
  textShow();
});
$('textFont').addEventListener('change',()=>{if(textEdit){textShow();$('textIn').focus();}});
for(const id of ['textB','textI'])$(id).addEventListener('click',()=>{pressed($(id),$(id).getAttribute('aria-pressed')!=='true');if(textEdit)textShow();});
for(const b of document.querySelectorAll('[data-tal]'))b.addEventListener('click',()=>{for(const o of document.querySelectorAll('[data-tal]'))pressed(o,o===b);if(textEdit)textShow();});
$('textSpaceRow').addEventListener('input',()=>{if(textEdit)textShow();});
$('penRow').addEventListener('input',()=>{if(textEdit){textEdit.em=val('pen')*bu()*TEXT_SIZES;textShow();}});
$('opRow').addEventListener('input',()=>{if(textEdit){textEdit.op=Math.round(val('op'))/100;textShow();}});
$('textOk').onclick=()=>textDone(true);
$('textCancel').onclick=()=>textDone(false);
$('selText').onclick=()=>{const it=selTextItem();if(it)textReopen(it);};
addEventListener('keydown',e=>{
  if(!textEdit)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!$('colourPop').hidden)colourPop(false);else textDone(false);}
  else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.stopImmediatePropagation();textDone(true);}
},true);
// a press anywhere else keeps the words (on the drawing it does nothing more than that)
addEventListener('pointerdown',e=>{
  if(!textEdit||e.target.closest&&e.target.closest('#textWin,#colourPop,#inkBtn,#inkRecent,#ask'))return;
  const onDrawing=e.target===cv;textDone(true);
  if(onDrawing){e.stopPropagation();e.preventDefault();}
},true);
addEventListener('drop',()=>textDone(true),true);   // a file dropped on the page: the words stay with the design they were typed on
// a touch that opened the window would go on to press whatever is now under the finger, and take the keyboard from the box
cv.addEventListener('touchend',e=>{if(textEdit&&e.cancelable)e.preventDefault();},{passive:false});
