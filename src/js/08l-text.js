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
const TEXT_SIZES=6;   // the size slider's size to one em, in brush units (bu): a line of words is about as tall as a stamp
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
