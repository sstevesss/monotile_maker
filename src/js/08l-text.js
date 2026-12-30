// ---------- text in tiles (I15 step 1: on screen, in pictures and in the SVG; plan reviews/I15-text-tool-plan.md) ----------
// Words are a paint recipe like a photo: text{c, x, o, F, tw, ff, b?, i?, al?, lh?, op?, fx?, fs?, fc?, ly?, nm?, hd?, gi?}.
// x: the words, lines split by \n (200 characters, 12 lines). o: the middle of the box (grid units). F: the frame of the
// unit square -1..1, which is the box round the real ink of all the words, tails and all (never slanted). tw: the box's width in
// ems, taken when the words were made or changed. The height in ems is not kept: each computer measures its own font, and the
// words are always fitted to the box both ways, so another computer's slightly different font is squeezed or widened to the
// same size and place. ff is a key of FONTS, never a font name from a file. lh: line spacing 0.5 to 2.5 (1.2 when absent).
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
const TEXT_REF='Hbdlgjpqy';   // letters with the usual heights and tails: every line is given at least their room, so the box does not jump while typing
// words that may not be in a recipe: control characters but the line break, line and paragraph separators, unpaired halves of
// a character, and the two that XML cannot hold
// (no look-behind here: Safari before 16.4 could not read the page. With the u flag a whole surrogate pair is one character,
// so the range below only finds unpaired halves)
const TEXT_BAD=/[\x00-\x09\x0b-\x1f\x7f-\x9f\u2028\u2029\ud800-\udfff\ufffe\uffff]/u;
const textOk=x=>typeof x==='string'&&x.length>0&&x.length<=TEXT_MAX&&x.split('\n').length<=TEXT_LINES&&!!x.trim()&&!TEXT_BAD.test(x);
// typed words made fit to keep (tabs become spaces, other oddities go, too many lines or letters are cut)
function textClean(x){
  x=x.replace(/\r\n?/g,'\n').replace(/\t/g,' ').replace(new RegExp(TEXT_BAD.source,'gu'),'');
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
  const ref=textMeasure.measureText(TEXT_REF),refA=ref.actualBoundingBoxAscent/100,refD=ref.actualBoundingBoxDescent/100;
  let top=Infinity,bottom=-Infinity;
  const lines=g.x.split('\n').map((s,i)=>{
    const m=textMeasure.measureText(s),adv=m.width/100,l=Math.max(0,m.actualBoundingBoxLeft||0)/100,r=Math.max(adv,(m.actualBoundingBoxRight||0)/100);   // (italics and script letters reach past their advance)
    top=Math.min(top,i*lh-Math.max(refA,m.actualBoundingBoxAscent/100));bottom=Math.max(bottom,i*lh+Math.max(refD,m.actualBoundingBoxDescent/100));
    return {s,adv,l,w:l+r};
  });
  const W=Math.max(0.5,...lines.map(q=>q.w)),H=Math.max(0.5,bottom-top);
  lines.forEach((q,i)=>{q.x=g.al==='l'?0:g.al==='r'?W-q.w:(W-q.w)/2;q.y=i*lh-top;});   // x: left of the ink; y: the baseline
  L={font,W,H,lines};
  if(textLays.size>300)textLays.clear();
  textLays.set(key,L);return L;
}
// one em in B units (used for glows, the reach and the size slider)
const textEm=g=>2*Math.hypot(g.F[2],g.F[3])/textLay(g).H;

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
const TEXT_KEYS=['k','c','x','o','F','tw','ff','b','i','al','lh','op','fx','fs','fc','ly','nm','hd','gi'];
function textRead(q,bad,num,nums,col){
  if(!Object.keys(q).every(k=>TEXT_KEYS.includes(k))||!col(q.c)||!textOk(q.x)||!nums(q.o,2)||q.o.length!==2||!nums(q.F,4)||q.F.length!==4||Math.abs(q.F[0]*q.F[3]-q.F[1]*q.F[2])<1e-9)bad();
  if(!num(q.tw)||q.tw<=0||q.tw>1e4||typeof q.ff!=='string'||!Object.hasOwn(FONTS,q.ff))bad();
  const g={k:'text',c:q.c.toLowerCase(),x:q.x,o:q.o.slice(),F:q.F.slice(),tw:q.tw,ff:q.ff};
  for(const k of ['b','i'])if(q[k]!==undefined){if(q[k]!==1)bad();g[k]=1;}
  if(q.al!==undefined){if(q.al!=='l'&&q.al!=='r')bad();g.al=q.al;}
  if(q.lh!==undefined){if(!num(q.lh)||q.lh<0.5||q.lh>2.5)bad();g.lh=q.lh;}
  if(q.op!==undefined){if(!num(q.op)||q.op<=0||q.op>1)bad();if(q.op<1)g.op=q.op;}
  if(q.fx!==undefined||q.fs!==undefined){if((q.fx!=='n'&&q.fx!=='m')||!num(q.fs)||q.fs<0||q.fs>1)bad();g.fx=q.fx;g.fs=q.fs;}
  if(q.fc!==undefined){if(q.fx!=='n'||!num(q.fc)||q.fc<0||q.fc>1)bad();g.fc=q.fc;}
  if(q.ly!==undefined){if(!Number.isInteger(q.ly)||q.ly<1||q.ly>9999)bad();if(q.ly>1)g.ly=q.ly;}
  if(q.nm!==undefined){if(typeof q.nm!=='string'||!q.nm.trim()||q.nm.length>60)bad();g.nm=q.nm;}
  if(q.hd!==undefined){if(q.hd!==1)bad();g.hd=1;}
  if(q.gi!==undefined){if(!Number.isInteger(q.gi)||q.gi<1||q.gi>9999)bad();g.gi=q.gi;}
  return g;
}
const hasText=art=>!!art&&art.some(r=>r.g.k==='text');
// ----- the settings new words start with: those last used on any words (kept on this device); the colour is the ink in hand
const TEXT_PREF='monotile-text';
var textPrefs={ff:'sans',b:0,i:0,al:'',lh:TEXT_LH,op:1,fx:'flat',fs:0.5,fc:1,size:0};   // size: the size slider's value, 0 = never chosen
try{const o=JSON.parse(localStorage.getItem(TEXT_PREF))||{},n=(k,a,b)=>{if(typeof o[k]==='number'&&o[k]>=a&&o[k]<=b)textPrefs[k]=o[k];};
  if(Object.hasOwn(FONTS,o.ff))textPrefs.ff=o.ff;if(o.al==='l'||o.al==='r')textPrefs.al=o.al;if(o.fx==='neon'||o.fx==='metal')textPrefs.fx=o.fx;
  n('b',0,1);n('i',0,1);n('lh',0.5,2.5);n('op',0.01,1);n('fs',0,1);n('fc',0,1);n('size',0,6);}catch(e){}
function textSetControls(p){
  $('textFont').value=p.ff;pressed($('textB'),!!p.b);pressed($('textI'),!!p.i);
  for(const b of document.querySelectorAll('[data-tal]'))pressed(b,b.dataset.tal===p.al);
  setSlider('lsp',p.lh);setSlider('op',Math.round(p.op*100));
  paintFx=p.fx;setSlider('fxs',Math.round(p.fs*100));setSlider('fxc',Math.round(p.fc*100));syncFx();
}
// While Text is in hand the size, opacity and effect controls are the words' own; the brush's come back with another tool.
var textHand=null,textPenShown=0;
function textTool(t){
  if(t==='text'){
    if(textHand)return;
    textHand={pen:val('pen'),op:val('op'),fx:paintFx,fs:val('fxs'),fc:val('fxc')};
    textSetControls(textPrefs);if(textPrefs.size)setSlider('pen',textPrefs.size);textPenShown=val('pen');
  }else if(textHand){
    const h=textHand;textHand=null;
    setSlider('pen',h.pen);setSlider('op',h.op);paintFx=h.fx;setSlider('fxs',h.fs);setSlider('fxc',h.fc);syncFx();
  }
}

// ----- typing them in: the window (#textWin), live on the design, one Undo step for a whole visit to the window
var textEdit=null;   // {before (the design as it was), old (the recipe reopened, or null), g (what shows now, null: no words), at, h, ux, uy, em, c, op, fx, fs, fc, ly, sized, ink}
var textDrag=null;   // the words being dragged while the window is open: {id (pointer), h (the copy taken hold of), last (grid), at}
// the picked thing when it is one piece of text (Edit text, double press)
function selTextItem(){const s=selNow();return s&&!s.old&&s.items.length===1&&s.items[0].g.k==='text'?s.items[0]:null;}
const textUnit=(x,y)=>{const d=Math.hypot(x,y)||1;return [x/d,y/d];};
const textSlider=em=>Math.round(Math.min(6,Math.max(0.3,em/(TEXT_SIZES*bu())))*100)/100;
// the words under grid point g, topmost first, on the layers shown (hidden objects are not there): {g, h (recipe to plane)}
function textUnder(g,only){
  const B=Bm(),o=ownerAt(g[0],g[1]),t=ap(inv(o.t),g[0],g[1]),q=[B[0]*t[0]+B[2]*t[1],B[1]*t[0]+B[3]*t[1]],Js=innerMaps();
  for(const la of only?[only]:shownLayers().slice().reverse().map(L=>layerArt(S.art,L.id)))
    for(let i=la.length-1;i>=0;i--){const r=la[i];if(r.s!==o.s||r.g.k!=='text')continue;
      for(const J of Js)if(hitRec(r.g,comp(B,comp(J,r.T)),B,q))return {g:r.g,h:comp(o.t,comp(J,r.T))};}
  return null;
}
// the box of tile copy o ({s,t}) measured along the axes ux, uy (unit vectors, B space): {c: its middle (grid), w, h}
function textTileBox(o,ux,uy){
  const B=Bm(),P=comp(B,o.t);let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  for(const l of shapes()[o.s]||[])for(const p of l.pts){const q=ap(P,p[0],p[1]),x=q[0]*ux[0]+q[1]*ux[1],y=q[0]*uy[0]+q[1]*uy[1];
    if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x0>x1)return null;
  const mx=(x0+x1)/2,my=(y0+y1)/2;
  return {c:linOf(invA(B),[ux[0]*mx+uy[0]*my,ux[1]*mx+uy[1]*my]),w:x1-x0,h:y1-y0};
}
// the size (one em, B units) at which layout L lies within share k of the tile box
const textFitEm=(L,box,k)=>k*Math.min(box.w/L.W,box.h/L.H);
// the recipe the window describes now, or null when there are no words (words: what to put in it)
function textNow(words){
  const t=textEdit;if(!textOk(words))return null;
  const g={...(t.old||{}),k:'text',c:t.c,x:words,o:t.at.map(r3),ff:$('textFont').value};
  for(const k of ['b','i','al','lh','op','fx','fs','fc','live'])delete g[k];
  if($('textB').getAttribute('aria-pressed')==='true')g.b=1;
  if($('textI').getAttribute('aria-pressed')==='true')g.i=1;
  const al=document.querySelector('[data-tal][aria-pressed=true]');if(al&&al.dataset.tal)g.al=al.dataset.tal;
  const lh=Math.round(Math.min(2.5,Math.max(0.5,val('lsp')))*100)/100;if(lh!==TEXT_LH)g.lh=lh;
  if(t.op<1)g.op=t.op;
  if(t.fx){g.fx=t.fx;g.fs=t.fs;if(t.fx==='n'&&t.fc<1)g.fc=t.fc;}
  if(t.ly>1)g.ly=t.ly;
  const L=textLay(g),hw=L.W*t.em/2,hh=L.H*t.em/2;
  g.tw=r3(L.W);g.F=[r3(t.ux[0]*hw),r3(t.ux[1]*hw),r3(t.uy[0]*hh),r3(t.uy[1]*hh)];
  return g;
}
// the design with the words as they are now
function textShow(){
  const t=textEdit;t.dirty=t.typed=true;
  const g=t.g=textNow($('textIn').value);
  if(t.old)S.art=artWith(t.before.art,new Map([[t.old,g]]));
  else if(g){const recs=recordsFor(g);S.art=recs.length?t.before.art.concat(recs):t.before.art;}
  else S.art=t.before.art;
  t.art=S.art;autosave();redraw();
}
function textFxRead(t){
  t.fx=paintFx==='flat'?undefined:paintFx==='neon'?'n':'m';t.fs=r3(val('fxs')/100);t.fc=r3(val('fxc')/100);
}
// open the window: a new piece of text at grid point `at` (M: the view matrix of the press), or words already there (item)
function textOpen(at,M,item){
  if(textEdit)textDone(true);
  popsClose();
  const old=item?item.g:null,tool0=paintTool;
  if(tool0!=='text')setPaintTool('text');
  else if(Math.abs(val('pen')-textPenShown)>1e-9){textPrefs.size=textPenShown=val('pen');}   // the size was set on the bar
  const t={before:copy(S),old,g:old,tool:tool0,ink,dirty:false,typed:false,sized:false,h:item?item.h:[1,0,0,1,0,0]};
  t.art=S.art;
  if(old){
    t.at=old.o.slice();t.c=old.c;t.op=old.op??1;t.fx=old.fx;t.fs=old.fs??0.5;t.fc=old.fc??1;t.ly=old.ly||1;
    t.ux=textUnit(old.F[0],old.F[1]);t.uy=textUnit(old.F[2],old.F[3]);t.em=textEm(old);
    textSetControls({ff:old.ff,b:old.b|0,i:old.i|0,al:old.al||'',lh:old.lh||TEXT_LH,op:t.op,fx:old.fx==='n'?'neon':old.fx==='m'?'metal':'flat',fs:t.fs,fc:t.fc});
    setInk(old.c);setSlider('pen',textSlider(t.em));
  }else{
    t.at=at.map(r3);t.c=ink;t.op=Math.round(val('op'))/100;t.ly=paintLayer()||layersOf(S).at(-1).id;textFxRead(t);
    // upright on the screen as it is turned now; at the size last chosen, or so that the placeholder sits within its tile
    const f=screenFrame(M,1,0,0,1);t.ux=textUnit(f[0],f[1]);t.uy=textUnit(f[2],f[3]);
    const o=ownerAt(at[0],at[1]),box=!(G.strip&&o.s===AIR)&&textTileBox(o,t.ux,t.uy);
    if(textPrefs.size||!box)t.em=(textPrefs.size||val('pen'))*bu()*TEXT_SIZES;
    else t.em=textFitEm(textLay({x:TEXT_PLACEHOLDER,ff:$('textFont').value,b:textPrefs.b,i:textPrefs.i}),box,0.8);
    setSlider('pen',textSlider(t.em));
  }
  textEdit=t;document.body.classList.add('texting');
  // the controls are the paint bar's own, lent to the window while it is open
  popLend('text',[$('inkBtn'),$('inkRecent'),$('textSeg'),$('textSpaceRow'),$('penRow'),$('opRow'),$('fxBox')],$('textOpts'));
  $('penRow').after($('textFit'));
  $('textIn').value=old?old.x:'';
  const w=$('textWin');w.show();textPlace(M||screen());
  $('textIn').focus();$('textIn').setSelectionRange($('textIn').value.length,$('textIn').value.length);
  phoneSync();redraw();
}
// on a computer the window stays clear of the curved view's bar, whatever its height
function textClear(){
  const w=$('textWin');if(phone()){w.style.maxHeight='';return;}
  const bar=$('spBar'),low=!bar.hidden&&bar.offsetHeight?bar.getBoundingClientRect().top-6:innerHeight-6;
  w.style.maxHeight=low-6+'px';
  if(parseFloat(w.style.top)+w.offsetHeight>low)w.style.top=Math.max(6,low-w.offsetHeight)+'px';
}
// the window never covers the spot: on a computer it goes to the side of the drawing away from it; on a phone it sits at the
// top (the keyboard takes the bottom), and the view moves down if the spot would be underneath
function textPlace(M){
  const w=$('textWin');w.style.left=w.style.top=w.style.maxHeight='';
  const t=textEdit,r=cv.getBoundingClientRect(),p=PT(M,...ap(t.h,...t.at)),x=r.left+p[0],y=r.top+p[1],ww=w.offsetWidth,wh=w.offsetHeight;
  if(phone()){
    w.style.left=Math.max(0,(innerWidth-ww)/2)+'px';w.style.top='6px';
    const need=wh+60-y;if(need>0){panY+=need;t.down=need;redraw();}
    return;
  }
  // (a solid is in the middle with more room at its right, as the tools are at the left: there, unless the spot is under it)
  const right=x<(spiralOn()&&spiral.kind==='solid'?innerWidth-ww-40:innerWidth/2+20);
  w.style.left=Math.max(8,right?innerWidth-ww-12:Math.min(150,innerWidth-ww-8))+'px';
  w.style.top=Math.max(8,Math.min(innerHeight-wh-12,y-wh/2))+'px';
  textClear();
}
// close the window. keep: the words stay (as one Undo step) and are picked with Select; else everything goes back
function textDone(keep){
  const t=textEdit;if(!t)return;
  textEdit=null;textDrag=null;
  popReturn('text');$('textWin').close();colourPop(false);document.body.classList.remove('texting');
  if(t.down&&spiralOn()&&spiral.kind==='solid')panY-=t.down;   // (07c: a solid cannot be moved by hand, so it goes back up)
  const g=t.g,same=S.art===t.art,kept=same&&keep&&t.dirty&&!!g&&S.art!==t.before.art;
  if(same&&keep&&t.typed&&g){   // these are now the settings last used on words
    textPrefs={ff:g.ff,b:g.b|0,i:g.i|0,al:g.al||'',lh:g.lh||TEXT_LH,op:g.op??1,fx:g.fx==='n'?'neon':g.fx==='m'?'metal':'flat',fs:t.fs,fc:t.fc,size:t.sized||textPrefs.size?textSlider(t.em):0};
    try{localStorage.setItem(TEXT_PREF,JSON.stringify(textPrefs));}catch(e){}
  }
  textSetControls(textPrefs);setSlider('pen',textPrefs.size||textHand&&textHand.pen||val('pen'));textPenShown=val('pen');
  if(t.old&&ink===t.c)setInk(t.ink);
  phoneSync();
  if(!same){redraw();return;}   // (the design was replaced meanwhile: nothing to put back)
  if(kept){const now=t.old?S.art.find(r=>r.g===g):true;if(now){remember(t.before);used(g.c);}}
  else S.art=t.before.art;
  const pick=keep&&g?g:t.old;
  if(pick&&S.art.some(r=>r.g===pick)){
    cmdPaint('select');
    const items=[{g:pick,h:t.h}];spdPinsClear();sel={items,...selBox(items,selWin()),art:S.art};
  }else if(t.tool==='select')cmdPaint('select');
  refresh();syncSelBar();
}
function textReopen(item){textOpen(null,screen(),item);}
// a tap with the Text tool (08b paintUp): words that are there open again, anywhere else starts new ones
function textTap(at,M){const hit=textUnder(at);textOpen(at,M,hit);}
// a change to the layers while the window is open (17c): the words so far become their own Undo step first, and the window
// then goes on from the design as the change left it
function textSettle(){
  const t=textEdit;if(!t||S.art!==t.art)return;
  if(t.dirty&&S.art!==t.before.art){remember(t.before);t.dirty=false;t.before={...t.before,art:S.art};}
  t.settled=true;
}
function textRebase(){
  const t=textEdit;if(!t||!t.settled)return;t.settled=false;
  if(t.g){
    const r=S.art.find(r=>r.g===t.g)||S.art.find(r=>r.g.k==='text'&&r.g.x===t.g.x&&r.g.o.join()===t.g.o.join());
    if(!r){t.art=null;textDone(false);return;}   // the words went with their layer
    t.old=t.g=r.g;t.ly=r.g.ly||1;
  }else t.old=null;
  t.before=copy(S);t.dirty=false;t.art=S.art;
}
// sizes the words so their box lies within the box of the tile they are on, turned as they are, and centres them there
function textFitTile(){
  const t=textEdit;if(!t)return;
  const p=ap(t.h,...t.at),o=ownerAt(p[0],p[1]),B=Bm(),H=comp(B,comp([t.h[0],t.h[1],t.h[2],t.h[3],0,0],invA(B)));
  const box=!(G.strip&&o.s===AIR)&&textTileBox(o,textUnit(...linOf(H,t.ux)),textUnit(...linOf(H,t.uy)));
  const g=textNow($('textIn').value||TEXT_PLACEHOLDER);if(!box||!g){say('There is no tile under the words to fit them to.');return;}
  const em=textFitEm(textLay(g),box,0.9);
  if(em<0.2*TEXT_SIZES*bu()){say('These words are too long to fit this tile in one size. Start new lines with Enter, or use fewer words.');return;}
  t.em=em;t.at=ap(inv(t.h),...box.c);t.sized=true;setSlider('pen',textSlider(em));textShow();
}
// a colour chosen anywhere while the window is open goes to these words (setInk, 17)
function textTakesInk(c){
  const t=textEdit;if(!t||typeof c!=='string'||c===t.c)return;
  t.c=c;textShow();
}
// while typing: the box of the words, dashed, and a faint "Your words" before there are any (draw, 07: over the picture)
function textOverlay(c,M){
  const t=textEdit;if(!t)return;
  // WORKAROUND: drawing notices here that the design was replaced under the words, and closes the box a moment later. Proper fix: whatever
  // replaces the design closes the words first. Not done: about a dozen ways in, and no known fault (reviews/R5-workarounds.md, 5).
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
  if(spiralOn()&&spiral.kind==='solid'&&!solidTorn({c:o,u:a,v:b})){const p=new Path2D();spPath(p,[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>[o[0]+x*a[0]+y*b[0],o[1]+x*a[1]+y*b[1]]),true);c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=2.5;c.stroke(p);c.strokeStyle='#fff';c.lineWidth=1.2;c.setLineDash([4,4]);c.stroke(p);c.restore();return;}   // (07c: bent over the edges)
  c.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y],i)=>{const L=[o[0]+x*a[0]+y*b[0],o[1]+x*a[1]+y*b[1]],p=spiralOn()&&spiral.kind==='solid'?P(M,...L):PT(M,...L);i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]);});c.closePath();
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
$('textFont').addEventListener('change',()=>{if(textEdit){textShow();phoneSync();$('textIn').focus();}});
for(const id of ['textB','textI'])$(id).addEventListener('click',()=>{pressed($(id),$(id).getAttribute('aria-pressed')!=='true');if(textEdit)textShow();});
for(const b of document.querySelectorAll('[data-tal]'))b.addEventListener('click',()=>{for(const o of document.querySelectorAll('[data-tal]'))pressed(o,o===b);if(textEdit)textShow();});
$('textSpaceRow').addEventListener('input',()=>{if(textEdit)textShow();});
$('penRow').addEventListener('input',()=>{if(textEdit){textEdit.em=val('pen')*bu()*TEXT_SIZES;textEdit.sized=true;textShow();}});
$('opRow').addEventListener('input',()=>{if(textEdit){textEdit.op=Math.round(val('op'))/100;textShow();}});
// the effect's strength and the solid middle (the row's listener runs after the sliders' own)
function textFxChanged(){if(textEdit){textFxRead(textEdit);textShow();textClear();}}   // (the buttons call this from setFx, 17b)
for(const id of ['fxRow','fxcRow'])$(id).addEventListener('input',textFxChanged);
$('textFit').onclick=textFitTile;
$('textOk').onclick=()=>textDone(true);
$('textCancel').onclick=()=>textDone(false);
$('selText').onclick=()=>{const it=selTextItem();if(it)textReopen(it);};
addEventListener('keydown',e=>{
  if(!textEdit)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!$('colourPop').hidden)colourPop(false);else textDone(false);}
  else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();e.stopImmediatePropagation();textDone(true);}
},true);
// Presses while the window is open. On the words or their dashed box (any copy): they are dragged, in the same Undo step.
// On the settings (the window, the bars and their pop-ups, colours, layers): nothing closes. Anywhere else: the words are kept,
// and a press on the drawing does nothing more than that.
addEventListener('pointerdown',e=>{
  if(!textEdit||e.target.closest&&e.target.closest('#textWin,#colourPop,#inkBtn,#inkRecent,#ask,#paintBar,#phoneBar,#side,#fxPop,#layersPop,#objectsPop'))return;
  if(e.target!==cv){textDone(true);return;}
  if(e.button===1||spaceHeld)return;   // moving the view
  e.stopPropagation();e.preventDefault();
  if(textDrag)return;
  if(e.button===0){
    hover=pos(e);const g=toGrid(...hover),w=textEdit.g||textNow(TEXT_PLACEHOLDER),hit=w&&textUnder(g,recordsFor(w));
    if(hit){textDrag={id:e.pointerId,h:hit.h,last:g,at:textEdit.at.slice()};cv.setPointerCapture(e.pointerId);return;}
  }
  textDone(true);
},true);
addEventListener('pointermove',e=>{
  if(!textDrag||e.pointerId!==textDrag.id)return;
  e.stopPropagation();hover=pos(e);
  const g=spNear(toGrid(...hover),textDrag.last),d=linOf(inv(textDrag.h),[g[0]-textDrag.last[0],g[1]-textDrag.last[1]]);
  textDrag.at=[textDrag.at[0]+d[0],textDrag.at[1]+d[1]];textDrag.last=g;textEdit.at=textDrag.at;textShow();
},true);
for(const ev of ['pointerup','pointercancel'])addEventListener(ev,e=>{
  if(!textDrag||e.pointerId!==textDrag.id)return;
  e.stopPropagation();textDrag=null;if(textEdit)$('textIn').focus();
},true);
addEventListener('drop',()=>textDone(true),true);   // a file dropped on the page: the words stay with the design they were typed on
// a touch that opened the window would go on to press whatever is now under the finger, and take the keyboard from the box
cv.addEventListener('touchend',e=>{if(textEdit&&e.cancelable)e.preventDefault();},{passive:false});
