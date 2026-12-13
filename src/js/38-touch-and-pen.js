// ---------- R1 batch 7: fingers and pens: the quick wheel, and one finger to move the view once a pen is used ----------
// The quick wheel opens where a finger is held still on the drawing (or where a pen's side button is pressed): the last six
// colours round the middle, the last four brushes and a few things to do round them. Slide to one and let go, or let go first
// and tap. Everything on it has its own button elsewhere. What the finger had started is taken back, as for two fingers.
const WHEEL_MS=500,WHEEL_IN=52,WHEEL_OUT=106;
let wheel=null,wheelHold=null,wheelBrushes=[{k:'smooth'},{k:'soft'},{k:'vine'},{pb:READY[0][1]}];
const touchOpt={wheelOn:'monotile-wheel',fingerPan:'monotile-fingerpan'};
for(const id in touchOpt){
  try{if(localStorage.getItem(touchOpt[id])==='off')$(id).checked=false;}catch(e){}
  $(id).onchange=()=>{try{localStorage.setItem(touchOpt[id],$(id).checked?'on':'off');}catch(e){}};
}
// small tips, each said once ever on this device
let touchSaid={};try{touchSaid=JSON.parse(localStorage.getItem('monotile-touchtips')||'{}')||{};}catch(e){}
function touchTip(k,text){if(touchSaid[k])return;touchSaid[k]=1;try{localStorage.setItem('monotile-touchtips',JSON.stringify(touchSaid));}catch(e){}say(text);}
// the brush a stroke starts with goes to the front of the wheel's four
function wheelUsed(){
  if(!cmdPainting()||!isBrush(paintTool))return;
  const b=paintTool==='pattern'?{pb:curBrush}:{k:paintTool==='pencil'?brushStyle:paintTool};if(paintTool==='pattern'&&!curBrush)return;
  wheelBrushes=[b,...wheelBrushes.filter(x=>b.pb?!x.pb||pbKey(x.pb)!==pbKey(b.pb):x.k!==b.k)].slice(0,5);
}
const wheelIcon=h=>{const s=document.createElement('span');s.innerHTML=`<svg class="ic"><use href="${h}"/></svg>`;return s.firstChild;};
function wheelItems(){
  const never=aperOn(),painting=never||tool==='paint',out=[],ins=[];
  const cmd=(id,name,icon)=>out.push({name,pic:wheelIcon(icon),go:()=>cmdRun(cmdById.get(id))});
  if(painting){
    for(const c of [...new Set([...recent,ink,...PALETTES.bright])].slice(0,6))ins.push({colour:c,name:'Colour '+c,go:()=>{chooseInk(c);if(paintTool==='erase'||paintTool==='pick'||!cmdPainting())cmdPaint(cmdBrush());}});
    for(const b of wheelBrushes.filter(b=>!(never&&b.k==='spray')).slice(0,4)){
      const p=b.k&&PLAIN.find(x=>x[0]===b.k);
      out.push({name:p?p[1]:brushName(b.pb),pic:p?plainThumb(b.k):brushThumb(b.pb),go:()=>{if(!cmdPainting())cmdPaint('pencil');if(p)p[3]();else{curBrush=b.pb;setPaintTool('pattern');}}});
    }
    cmd('erase','Eraser','#i-erase');if(!never)cmd('pick','Pick','#i-pick');
  }else{cmd('push','Push','#i-push');cmd('grow','Grow','#i-grow');cmd('carve','Carve','#i-carve');cmd('curves','Curves','#i-curve');cmd('brush','Brush','#i-brush');}
  cmd('undo','Undo','#i-undo');if(!painting||never)cmd('redo','Redo','#i-redo');cmd('bare','Hide all','#i-eye');
  return {ins,out};
}
// open it round a point of the window; id = the finger still down, if any
function wheelOpen(x,y,id,of){
  wheelClose();popsClose();say('');
  const box=$('wheel'),edge=WHEEL_OUT+36,cx=Math.max(edge,Math.min(innerWidth-edge,x)),cy=Math.max(edge,Math.min(innerHeight-edge,y)),{ins,out}=of||wheelItems();
  box.replaceChildren();box.style.left=cx+'px';box.style.top=cy+'px';
  const items=[],put=(it,i,n,r)=>{
    const b=document.createElement('button'),a=-Math.PI/2+i/n*2*Math.PI;b.setAttribute('role','menuitem');b.title=it.name;b.setAttribute('aria-label',it.name);
    b.style.left=r*Math.cos(a)+'px';b.style.top=r*Math.sin(a)+'px';
    if(it.colour){b.className='wCol';const d=document.createElement('span');d.style.background=inkLook(it.colour);b.append(d);}
    else{const t=document.createElement('small');t.textContent=it.name;b.append(it.pic,t);}
    b.onclick=()=>{wheelClose();it.go();};box.append(b);items.push({...it,b,a,r});
  };
  ins.forEach((it,i)=>put(it,i,ins.length,WHEEL_IN));out.forEach((it,i)=>{if(it)put(it,i,out.length,WHEEL_OUT);});
  box.hidden=false;wheel={cx,cy,id,from:[x,y],items,at:null};
  if(id===undefined&&items[0])items[0].b.focus({preventScroll:true});
}
function wheelClose(){if(!wheel)return;wheel=null;$('wheel').hidden=true;$('wheel').replaceChildren();}
// what a finger at this place means: the direction counts, so a quick slide does not have to stop on the button
function wheelAt(x,y){
  if(Math.hypot(x-wheel.from[0],y-wheel.from[1])<16)return null;
  const dx=x-wheel.cx,dy=y-wheel.cy,d=Math.hypot(dx,dy);if(d<24)return null;
  const inner=d<(WHEEL_IN+WHEEL_OUT)/2&&wheel.items[0].r===WHEEL_IN,a=Math.atan2(dy,dx),off=q=>Math.abs(Math.atan2(Math.sin(a-q.a),Math.cos(a-q.a)));
  return wheel.items.filter(q=>(q.r===WHEEL_IN)===inner).filter(q=>off(q)<0.6).sort((p,q)=>off(p)-off(q))[0]||null;
}
for(const t of ['pointermove','pointerup','pointercancel'])addEventListener(t,e=>{
  if(wheelHold&&e.pointerId===wheelHold.id&&(t!=='pointermove'||Math.hypot(e.clientX-wheelHold.x,e.clientY-wheelHold.y)>10))wheelDrop();
  if(!wheel||wheel.id!==e.pointerId)return;
  e.stopPropagation();const it=wheelAt(e.clientX,e.clientY);
  if(it!==wheel.at){if(wheel.at)wheel.at.b.classList.remove('on');if(it)it.b.classList.add('on');wheel.at=it;}
  if(t==='pointermove')return;
  wheel.id=undefined;wheel.let=performance.now();if(t==='pointerup'&&it){wheelClose();it.go();}
},true);
function wheelDrop(){if(wheelHold){clearTimeout(wheelHold.timer);wheelHold=null;}}
// a press anywhere else puts it away (and does nothing more)
addEventListener('pointerdown',e=>{if(wheel&&!e.target.closest('#wheel')){if(wheel.id===undefined)wheelClose();e.stopPropagation();e.preventDefault();}},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&wheel){e.stopPropagation();wheelClose();}},true);
// lifting the finger can also send a click; near an edge the wheel lies under the finger, so that click does not count
$('wheel').addEventListener('click',e=>{if(wheel&&performance.now()-wheel.let<350)e.stopPropagation();},true);
addEventListener('blur',()=>{wheelDrop();wheelClose();});
for(const c of [cv,$('ac')])c.addEventListener('pointerdown',e=>{
  wheelUsed();const one=!wheelHold;wheelDrop();
  if(e.pointerType!=='touch'||!one||heldDown.size>1||!$('wheelOn').checked||performance.now()-penAt<1000||lassoOn||$('morph').checked)return;
  // holding still means something else with these
  if(!aperOn()&&(tool==='curve'||tool==='paint'&&['pick','select','thread'].includes(paintTool)))return;
  const x=e.clientX,y=e.clientY,id=e.pointerId;
  wheelHold={id,x,y,timer:setTimeout(()=>{
    wheelHold=null;if(aperOn())aper.letGo();else letGo();
    taps.at.clear();heldDown.delete(id);wheelOpen(x,y,id);if(navigator.vibrate)try{navigator.vibrate(12);}catch(err){}
  },WHEEL_MS)};
},true);

// ----- pens -----
// the other end of a pen rubs out, and turning it back gives the tool that was in hand (the errand of 35)
function penRub(){const from=handNow();cmdPaint('erase');errand={code:'',from,at:0,used:true,over:true};}
addEventListener('pointerdown',e=>{if(e.pointerType==='pen'&&$('fingerPan').checked)setTimeout(()=>touchTip('pen','Pen found: from now on one finger moves the view. (To change it: Settings, in the menu.)'),0);},true);
// tips for fingers
$('undo').addEventListener('click',e=>{if(e.pointerType==='touch')touchTip('undo','Undone. Tapping the drawing with two fingers does this too.');});
for(const q of ['#strip [data-tool=paint]','#strip [data-atool=doodle]'])document.querySelector(q).addEventListener('click',e=>{if(phone()&&$('wheelOn').checked)touchTip('wheel','Hold a finger still on the drawing for colours and brushes.');});
