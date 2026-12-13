// ---------- the hot ring (I5, step 1) ----------
// A small palette on the drawing: eight slots round the colour in hand, dragged about by its middle or its grip, folded to one
// button, shown and hidden with Q or the button beside the eye. Computers and tablets only (phones have the quick wheel). Off at first.
// A slot holds {k:'hand',...} = a paint tool as it was held (its brush, size, opacity, effect: what ringUses lists), {k:'do',id} = a
// command, {k:'colour',c}, or null. While you paint with a slot, what you change on the bar is what the slot remembers.
const RING_R=70;
const RING_DO={undo:['Undo','#i-undo'],redo:['Redo','#i-redo'],bare:['Hide all buttons','#i-eye']};
const RING_TOOLS={pencil:'#i-brush',line:'#i-line',rect:'#i-rect',ellipse:'#i-ellipse',free:'#i-free',stamp:'#i-stamp',fill:'#i-fill',erase:'#i-erase',pick:'#i-pick',select:'#i-select',thread:'#i-thread'};
const RING_NAMES={line:'Line',rect:'Rectangle',ellipse:'Ellipse',free:'Freehand shape',fill:'Fill',erase:'Eraser',pick:'Pick colour',select:'Select',thread:'Follow the thread',spray:'Speckle',vine:'Vine'};
const ringNoInk=()=>!cmdPainting()||['erase','pick','select','thread'].includes(paintTool);
// what a tool has that is worth remembering
function ringUses(h){
  const t=h.t,out=[];if(['pick','select','thread'].includes(t))return out;
  if(t!=='fill')out.push('pen');if(t!=='stamp')out.push('op');
  if(t==='pencil'&&h.br==='soft')out.push('soft');if(t==='erase')out.push('esoft');if(t==='spray')out.push('density');if(t==='fill')out.push('tol');
  if(h.fx&&h.fx!=='flat'){out.push('fxs');if(h.fx==='neon')out.push('fxc');}
  return out;
}
// what is in hand now, as a slot
function ringHand(){
  const t=paintTool,h={k:'hand',t};
  if(t==='pencil')h.br=brushStyle;if(t==='pattern'){if(!curBrush)return null;h.pb=curBrush;}if(t==='stamp')h.st=$('stampKind').value;
  if(t==='rect'||t==='ellipse'||t==='free')h.fi=$('filled').checked;if(t==='fill')h.fk=fillKind;if(fxTool(t))h.fx=paintFx;
  for(const id of ringUses(h))h[id]=val(id);
  return h;
}
const ringSame=(a,b)=>!!a&&!!b&&a.k==='hand'&&b.k==='hand'&&a.t===b.t&&a.br===b.br&&a.st===b.st&&(!a.pb||pbKey(a.pb)===pbKey(b.pb));
const ringExact=(a,b)=>ringSame(a,b)&&a.fx===b.fx&&a.fi===b.fi&&a.fk===b.fk&&ringUses(a).every(id=>a[id]===b[id]);
function ringStart(){
  const hand=(t,o)=>({k:'hand',t,...(fxTool(t)?{fx:'flat'}:{}),...o});
  return [hand('pencil',{br:'smooth',pen:1.2,op:100}),hand('pencil',{br:'soft',pen:3,op:60,soft:60}),hand('spray',{pen:2,op:100,density:100}),
    hand('pattern',{pb:(READY.find(x=>x[0]==='Braid')||READY[0])[1],pen:2.4,op:100}),
    hand('erase',{pen:2,op:100,esoft:0}),hand('pick'),hand('fill',{fk:'plain',op:100,tol:25}),{k:'do',id:'undo'}];
}
let ring={on:false,folded:false,x:null,y:null,slots:ringStart()},ringAt=-1,ringLast=-1,ringBusy=false,ringEdit=-1,ringDrawn='',ringTimer=0;

// ----- keeping it on this device -----
function ringRead(q){
  if(!q||typeof q!=='object')return null;
  if(q.k==='do')return Object.hasOwn(RING_DO,q.id)?{k:'do',id:q.id}:null;
  if(q.k==='colour')return typeof q.c==='string'&&/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(q.c)?{k:'colour',c:q.c.toLowerCase()}:null;
  if(q.k!=='hand'||!(q.t==='pattern'||q.t==='spray'||q.t==='vine'||Object.hasOwn(RING_TOOLS,q.t)))return null;
  const h={k:'hand',t:q.t};
  if(q.t==='pencil')h.br=q.br==='soft'?'soft':'smooth';
  if(q.t==='stamp'){if(!Object.hasOwn(STAMP_NAMES,q.st))return null;h.st=q.st;}
  if(q.t==='pattern'){
    const pb=readBrush(q.pb),k=pbKey(pb),r=READY.find(x=>pbKey(x[1])===k),m=madeBrushes.find(b=>pbKey(b)===k);
    h.pb=r?r[1]:m||pb;if(!r&&!m)brushInfo.set(pb,{name:String(q.name||'My brush').slice(0,30)});
  }
  if(q.t==='rect'||q.t==='ellipse'||q.t==='free')h.fi=!!q.fi;if(q.t==='fill')h.fk=q.fk==='gradient'?'gradient':'plain';
  if(fxTool(q.t))h.fx=q.fx==='neon'||q.fx==='metal'?q.fx:'flat';
  for(const id of ringUses(h)){const r=$(id),v=q[id];h[id]=typeof v==='number'&&Number.isFinite(v)?Math.max(+r.min,Math.min(+r.max,v)):val(id);}
  return h;
}
try{
  const o=JSON.parse(localStorage.getItem('monotile-ring')||'null');
  if(o&&Array.isArray(o.slots)){
    ring.on=!!o.on;ring.folded=!!o.folded;if(Number.isFinite(o.x)&&Number.isFinite(o.y)){ring.x=o.x;ring.y=o.y;}
    ring.slots=Array.from({length:8},(_,i)=>{try{return ringRead(o.slots[i]);}catch(e){return null;}});
  }
}catch(e){}
function ringSave(now){
  clearTimeout(ringTimer);if(!now){ringTimer=setTimeout(ringSave,400,true);return;}ringTimer=0;
  try{localStorage.setItem('monotile-ring',JSON.stringify({v:1,on:ring.on,folded:ring.folded,x:ring.x,y:ring.y,slots:ring.slots.map(s=>s&&s.pb?{...s,name:brushName(s.pb)}:s)}));}catch(e){}
}
addEventListener('pagehide',()=>{if(ringTimer)ringSave(true);});

// ----- names and pictures -----
function ringName(s){
  if(!s)return 'Empty';if(s.k==='do')return RING_DO[s.id][0];if(s.k==='colour')return 'Colour';
  return s.t==='pattern'?brushName(s.pb):s.t==='stamp'?STAMP_NAMES[s.st]:s.t==='pencil'?(s.br==='soft'?'Soft':'Smooth'):RING_NAMES[s.t];
}
function ringSays(s){
  if(!s||s.k!=='hand')return s&&s.k==='colour'?'Colour '+s.c:ringName(s);
  const out=[ringName(s)];if(s.fx==='neon')out.push('Neon');if(s.fx==='metal')out.push('Metallic');if(s.fk==='gradient')out.push('gradient');if(s.fi)out.push('filled');
  if(s.pen!==undefined)out.push('size '+s.pen);if(s.op!==undefined)out.push(s.op+'%');return out.join(', ');
}
const ringSvg=h=>`<svg class="ic"><use href="${h}"/></svg>`;
const ringPale=c=>{const n=parseInt(c.slice(1,7),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11>205;};
const ringDark=c=>{const n=parseInt(c.slice(1,7),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11<70;};
// a brush is shown as a short stroke of it, in the ink in hand, thicker when its size is bigger and fainter when see-through
function ringStroke(s){
  const p=document.createElement('span'),pic=document.createElement('canvas'),n=72,c=pic.getContext('2d'),col=inkNow();pic.width=pic.height=n;p.className='paper';p.append(pic);
  const own=s.pb&&!s.pb.f?s.pb.art[0].c:col,pts=[];if(ringPale(own))p.classList.add('dark');
  for(let i=0;i<=24;i++)pts.push(9+i*54/24,n/2-10*Math.sin(i/24*2*Math.PI));
  const w=Math.max(4,Math.min(26,3+s.pen*6)),line=w=>{c.lineWidth=w;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke();};
  pic.style.opacity=Math.max(.3,(s.op??100)/100);c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=col;
  if(s.fx==='metal'){const g=c.createLinearGradient(0,12,0,60);for(const [a,t] of [[0,0],[.3,75],[.5,0],[.75,50],[1,0]])g.addColorStop(a,`color-mix(in srgb,white ${t}%,${col})`);c.strokeStyle=c.fillStyle=g;}
  if(s.fx==='neon'){p.classList.toggle('dark',!ringDark(own));c.shadowColor=col;c.shadowBlur=14;}
  if(s.t==='vine')magicDraw(c,{k:'line',mg:'vine',sd:5,p:pts,w:Math.max(3,Math.min(6,s.pen*2)),c:col},[1,0,0,1,0,0]);
  else if(s.t==='pattern'){const pb=s.pb;magicDraw(c,{k:'line',mg:'pat',pb,p:pb.one?[n/2,n/2]:pts,w:pb.one?Math.min(54,60/pb.len):Math.max(12,Math.min(24,s.pen*7)),c:own},[1,0,0,1,0,0]);}
  else if(s.t==='spray'){let z=7;const r=()=>(z=z*16807%2147483647)/2147483647;
    for(let i=0;i<200;i++){const k=2*Math.floor(r()*25),a=r()*6.3,d=(w/2+5)*Math.sqrt(r());c.beginPath();c.arc(pts[k]+Math.cos(a)*d,pts[k+1]+Math.sin(a)*d,1.5,0,7);c.fill();}}
  else if(s.br==='soft'){c.globalAlpha=.13;for(let v=w*1.5;v>=2;v-=w/7)line(v);}
  else line(w);
  if(s.fx==='neon'&&s.t==='pencil'){c.shadowBlur=0;c.strokeStyle=`color-mix(in srgb,white 70%,${col})`;line(w*.4);}
  return p;
}
function ringPic(s){
  if(s.k==='hand'&&isBrush(s.t))return ringStroke(s);
  const e=document.createElement('span');
  if(s.k==='colour'){e.className='dotc';e.style.background=inkLook(s.c);}
  else e.innerHTML=ringSvg(s.k==='do'?RING_DO[s.id][1]:s.t==='stamp'?'#i-'+STAMP_ICONS[s.st]:RING_TOOLS[s.t]);
  return e;
}
// the never-repeating editor has fewer paint tools
const ringNot=s=>aperOn()&&!!s&&s.k==='hand'&&!APER_TOOLS.includes(s.t);

// ----- using a slot -----
function ringTake(i){
  const s=ring.slots[i];if(!s){ringEditAt(i);return;}
  if(s.k==='do'){cmdRun(cmdById.get(s.id));return;}
  if(ringNot(s)){say(`${ringName(s)} is only for tiles that repeat.`);return;}
  if(s.k==='colour'){if(ringNoInk())cmdPaint(cmdBrush());chooseInk(s.c);return;}
  ringSync();ringBusy=true;
  try{
    if(s.br)brushStyle=s.br;if(s.pb)curBrush=s.pb;if(s.st)$('stampKind').value=s.st;if(s.fi!==undefined)$('filled').checked=s.fi;if(s.fk)fillKind=s.fk;
    for(const id of ringUses(s))setSlider(id,s[id]);
    cmdPaint(s.t);if(s.fx&&s.fx!==paintFx)setFx(s.fx);
  }finally{ringBusy=false;}
  ringAt=ringLast=i;ringSync();
}
// called when the tool, brush, colour or a setting may have changed: the slot in use learns it, and the pictures follow
function ringSync(){
  if(ringBusy)return;
  if(!phone()&&cmdPainting()){
    const h=ringHand();
    if(ringAt>=0&&!ringSame(ring.slots[ringAt],h))ringAt=-1;
    if(ringAt<0&&ringLast>=0&&ringExact(ring.slots[ringLast],h))ringAt=ringLast;   // back from a short use of another tool
    else if(ringAt>=0&&!ringExact(ring.slots[ringAt],h)){ring.slots[ringAt]=h;ringSave();}
  }
  ringShow();
}
const ringKeyOf=o=>JSON.stringify(o,(k,v)=>k==='pb'?pbKey(v):v);
function ringShow(){
  const on=ring.on&&!phone(),open=on&&!ring.folded,painting=cmdPainting();
  pressed($('ringBtn'),ring.on);if(!open)ringEdit=-1;
  if($('ring').hidden===open)$('ring').hidden=!open;if($('ringDot').hidden===(on&&ring.folded))$('ringDot').hidden=!(on&&ring.folded);
  if(!on){$('ringCard').hidden=true;return;}
  const h=painting?ringHand():null,rb=$('rainbow').checked,key=[ink,inkNow(),rb,painting,ringAt,ringEdit,ring.folded,aperOn(),ringKeyOf(ring.slots),ringKeyOf(h),tool,document.body.dataset.adraw].join('|');
  if(key===ringDrawn)return;ringDrawn=key;
  for(const d of [$('ringHub').firstElementChild,$('ringDot').lastElementChild]){d.classList.toggle('rainbow',rb);d.style.background=rb?'':inkLook(ink);}
  if(open){
    $('ring').classList.toggle('editing',ringEdit>=0);pressed($('ringEd'),ringEdit>=0);
    ring.slots.forEach((s,i)=>{
      const b=$('ringSlots').children[i],no=ringNot(s),cur=painting&&i===ringAt;b.className='slot'+(s?'':' empty')+(no?' off':'')+(cur&&ringEdit<0?' cur':'')+(i===ringEdit?' sel':'');
      const look=s?ringKeyOf(s)+inkNow():'';if(b.look!==look){b.look=look;if(s)b.replaceChildren(ringPic(s));else b.innerHTML=ringSvg('#i-plus');}
      b.title=ringEdit>=0?`Slot ${i+1}: ${ringSays(s)}. Click to choose what goes here, or drag it onto another slot to swap them`:s?ringSays(s)+(no?' (only for tiles that repeat)':''):'Empty slot: click to put something here';
      b.setAttribute('aria-label',b.title);pressed(b,cur);
    });
  }else{
    const now=$('ringDot').firstElementChild;
    if(h)now.replaceChildren(ringPic(h));
    else now.innerHTML=ringSvg(aperOn()?(document.body.dataset.adraw==='move'?'#i-pan':'#i-push'):{push:'#i-push',add:'#i-grow',remove:'#i-carve',curve:'#i-curve',pan:'#i-pan'}[tool]||'#i-brush');
  }
  if(ringEdit>=0)ringCard();else $('ringCard').hidden=true;
}

// ----- showing, folding and dragging it about -----
// ring.x, ring.y is where it was left; it is drawn as near to there as the window allows
function ringPlace(){
  if(ring.x===null){ring.x=230;ring.y=Math.round(innerHeight*.55);}
  const put=(e,l,t,r,b)=>{e.style.left=Math.max(l,Math.min(innerWidth-r,ring.x))+'px';e.style.top=Math.max(t,Math.min(innerHeight-b,ring.y))+'px';};
  put($('ring'),100,100,100,138);put($('ringDot'),28,28,28,28);
  if(!$('ringCard').hidden)ringCardPlace();
}
function ringTipOff(){$('ringTip').hidden=true;try{localStorage.setItem('monotile-ringtip','1');}catch(e){}}
function ringSet(on,folded){
  colourPop(false);ring.on=on;ring.folded=folded;ringEdit=-1;ringPlace();ringShow();ringSave();ringTipOff();
}
// Q: show it, open it when folded, or put it away
function ringKey(){
  if(phone()){say('The hot ring is for bigger screens. Here, hold a finger still on the drawing for colours and brushes.');return;}
  ringSet(!ring.on||ring.folded,false);
}
function ringDrag(el,click){
  let moved=false;
  el.addEventListener('pointerdown',e=>{
    moved=false;if(e.button)return;
    const x=e.clientX,y=e.clientY,box=(ring.folded?$('ringDot'):$('ring')).style,x0=parseFloat(box.left),y0=parseFloat(box.top);
    const go=v=>{
      if(v.pointerId!==e.pointerId||!moved&&Math.hypot(v.clientX-x,v.clientY-y)<5)return;
      if(!moved){moved=true;colourPop(false);}ring.x=x0+v.clientX-x;ring.y=y0+v.clientY-y;ringPlace();
    };
    const end=v=>{
      if(v.pointerId!==e.pointerId)return;el.removeEventListener('pointermove',go);el.removeEventListener('pointerup',end);el.removeEventListener('pointercancel',end);
      if(moved){ring.x=parseFloat(box.left);ring.y=parseFloat(box.top);ringSave();}
    };
    el.setPointerCapture(e.pointerId);el.addEventListener('pointermove',go);el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  });
  el.addEventListener('click',()=>{if(moved){moved=false;return;}if(click)click();});
}
ringDrag($('ringGrip'));ringDrag($('ringDot'),()=>ringSet(true,false));
ringDrag($('ringHub'),()=>{
  if(!$('colourPop').hidden){colourPop(false);return;}
  if(ringNoInk())cmdPaint(cmdBrush());
  colourPop(true);const p=$('colourPop'),r=$('ringHub').getBoundingClientRect(),x=r.left+r.width/2;winMove(p,0,0);
  p.style.maxHeight=innerHeight-24+'px';p.style.left=(x+110+p.offsetWidth>innerWidth-12?Math.max(12,x-110-p.offsetWidth):x+110)+'px';
  p.style.top=Math.max(12,Math.min(innerHeight-p.offsetHeight-12,r.top+r.height/2-p.offsetHeight/2))+'px';
});
$('ringBtn').onclick=()=>ringSet(!ring.on,false);$('ringFold').onclick=()=>ringSet(true,true);
$('ringEd').onclick=()=>ringEditAt(ringEdit>=0?-1:Math.max(0,ringAt));
// pressing the ring leaves the keyboard where it is, so Space still pans and the arrow keys still nudge
for(const id of ['ring','ringDot'])$(id).addEventListener('mousedown',e=>e.preventDefault());
// the slots: click to use; while editing, click to choose one, and drag one onto another to swap them
for(let i=0;i<8;i++){
  const b=document.createElement('button'),a=-Math.PI/2+i*Math.PI/4;let moved=false;
  b.style.left=RING_R*Math.cos(a)+'px';b.style.top=RING_R*Math.sin(a)+'px';b.className='slot';$('ringSlots').append(b);
  b.addEventListener('pointerdown',e=>{
    moved=false;if(e.button||ringEdit<0)return;const x=e.clientX,y=e.clientY;b.setPointerCapture(e.pointerId);
    const go=v=>{if(!moved&&Math.hypot(v.clientX-x,v.clientY-y)<7)return;moved=true;b.classList.add('drag');b.style.translate=`${v.clientX-x}px ${v.clientY-y}px`;};
    const end=v=>{
      b.removeEventListener('pointermove',go);b.removeEventListener('pointerup',end);b.removeEventListener('pointercancel',end);
      b.classList.remove('drag');b.style.translate='';if(!moved||v.type==='pointercancel')return;
      const c=$('ring').getBoundingClientRect(),dx=v.clientX-c.left,dy=v.clientY-c.top,j=(Math.round((Math.atan2(dy,dx)+Math.PI/2)/(Math.PI/4))+8)%8,d=Math.hypot(dx,dy);
      if(j===i||d<RING_R-34||d>RING_R+40)return;
      const s=ring.slots,to=q=>q===i?j:q===j?i:q;[s[i],s[j]]=[s[j],s[i]];ringAt=to(ringAt);ringLast=to(ringLast);ringEdit=j;ringSave();ringShow();
    };
    b.addEventListener('pointermove',go);b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
  });
  b.onclick=()=>{if(moved){moved=false;return;}if(ringEdit>=0)ringEditAt(i);else ringTake(i);};
}

// ----- choosing what a slot holds -----
function ringEditAt(i){ringEdit=i;ringBackSay();ringShow();}
function ringPut(s,mine){
  const i=ringEdit;if(i<0)return;ring.slots[i]=s;ringBackSay();
  if(mine)ringAt=ringLast=i;else{if(ringAt===i)ringAt=-1;if(ringLast===i)ringLast=-1;}
  ringSave();ringShow();
}
function ringCard(){
  const s=ring.slots[ringEdit],h=cmdPainting()?ringHand():null,first=$('ringCard').hidden,look=inkNow()+ink+brushVer;$('ringCard').hidden=false;
  $('ringCardT').textContent=`Slot ${ringEdit+1}: ${ringName(s)}`;$('ringStore').disabled=!h;
  $('ringHolding').textContent=h?ringSays(h):'Pick a brush or paint tool first';$('ringEmpty').disabled=!s;
  if(first||$('ringPicks').dataset.look!==look){
    $('ringPicks').dataset.look=look;
    const fill=(box,list)=>$(box).replaceChildren(...list.map(q=>{const b=document.createElement('button');b.append(ringPic(q));b.title=q.k==='colour'?'The colour in hand, one click away':ringName(q);b.setAttribute('aria-label',b.title);b.onclick=()=>ringPut(q);return b;}));
    const st=ringStart(),hand=(t,o)=>({k:'hand',t,pen:1.8,op:100,fx:'flat',...o});
    fill('ringPicks',[st[0],st[1],st[2],hand('vine'),...brushList().concat(READY.map(x=>x[1])).map(pb=>hand('pattern',{pb,pen:2.4}))]);
    fill('ringPicks2',[{k:'colour',c:ink},st[4],st[5],st[6],{k:'hand',t:'select'},hand('line'),hand('rect',{fi:false}),hand('ellipse',{fi:false}),
      ...Object.keys(STAMP_NAMES).map(q=>({k:'hand',t:'stamp',st:q,fx:'flat',pen:1.8})),...Object.keys(RING_DO).map(id=>({k:'do',id}))]);
  }
  ringCardPlace();
}
function ringCardPlace(){
  const c=$('ringCard'),x=parseFloat($('ring').style.left),y=parseFloat($('ring').style.top),w=c.offsetWidth,h=c.offsetHeight;
  c.style.left=(x+108+w>innerWidth-12?Math.max(12,x-108-w):x+108)+'px';c.style.top=Math.max(12,Math.min(innerHeight-h-12,y-h/2+20))+'px';
}
$('ringStore').onclick=()=>{const h=cmdPainting()&&ringHand();if(h)ringPut(h,true);};
$('ringEmpty').onclick=()=>ringPut(null);$('ringCardX').onclick=()=>ringEditAt(-1);
// Back to starters can be taken back until the next change
let ringOld=null;
function ringBackSay(){ringOld=null;$('ringBack').textContent='Back to starters';}
$('ringBack').onclick=()=>{
  const was=ringOld?null:ring.slots;ring.slots=ringOld||ringStart();ringAt=ringLast=-1;ringBackSay();
  if(was){ringOld=was;$('ringBack').textContent='Undo that';}ringSave();ringShow();
};
addEventListener('keydown',e=>{
  if(e.key!=='Escape'||ringEdit<0||popNow()||document.querySelector('dialog[open]'))return;
  e.preventDefault();e.stopPropagation();ringEditAt(-1);
},true);

// ----- keeping up with the rest of the page -----
for(const t of ['input','change'])document.addEventListener(t,e=>{if(e.target.closest('#paintBar,#fxPop,#colourPop,#side'))ringSync();});
addEventListener('resize',()=>{ringPlace();ringSync();});
// once ever, for people who change tools a lot: say that it is there
let ringSwaps=0,ringWas='';
for(const c of [cv,$('ac')])c.addEventListener('pointerdown',()=>{
  if(ring.on||phone()||ringSwaps>5||!cmdPainting())return;
  const h=paintTool+brushStyle;if(h!==ringWas){ringWas=h;ringSwaps++;}if(ringSwaps!==5)return;ringSwaps=9;
  try{if(localStorage.getItem('monotile-ringtip'))return;}catch(e){}
  ringTipOff();const k=keyWords('ring');$('ringTip').textContent=`Swapping tools a lot? ${k?k+' or the ring button below shows':'The ring button below shows'} the hot ring: eight tools of your own, beside the drawing.`;
  $('ringTip').hidden=false;setTimeout(()=>{$('ringTip').hidden=true;},9000);
});
ringReady=true;ringPlace();ringSync();
