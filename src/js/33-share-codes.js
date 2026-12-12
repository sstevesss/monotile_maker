// ---------- codes for brushes, palettes and gradients (R1 batch 2) ----------
// A brush, a palette or a gradient travels as a link, page#x=<text>, or as the <text> alone (its code). <text> is packed
// like a design link (linkSqueeze, 31): JSON {app:'monotile', share:'brush'|'palette'|'gradient', name, data}. Opening or
// pasting one adds it to your own and, for a brush, puts it in your hand. Everything read is checked; names go in as text.
const CODE_KINDS={brush:'brush',palette:'palette',gradient:'gradient'};
const codeName=(v,n,d)=>typeof v==='string'&&v.trim()?v.trim().slice(0,n):d;
const codeText=(kind,name,data)=>linkSqueeze(JSON.stringify({app:'monotile',share:kind,name,data}));
let codeNow=null;
async function shareCode(kind,name,data){
  $('codeTitle').textContent=`Share the ${CODE_KINDS[kind]} "${name}"`;$('codeGive').hidden=false;$('codeTake').hidden=true;$('codeNote').textContent='';
  codeNow=null;$('codeLink').value='';
  if(!$('codeWin').open)$('codeWin').showModal();
  if(!self.CompressionStream){$('codeNote').textContent='Links cannot be made in this browser.';return;}
  try{const t=await codeText(kind,name,data);codeNow={code:t,url:location.href.split('#')[0]+'#x='+t};}
  catch(e){$('codeNote').textContent='The link could not be made.';return;}
  $('codeLink').value=codeNow.url;await codeCopy('url');
}
async function codeCopy(what){
  if(!codeNow)return;const t=codeNow[what];
  try{await navigator.clipboard.writeText(t);
    $('codeNote').textContent=(what==='url'?'Link copied. Whoever opens it gets a copy of their own.':'Code copied. It can be pasted under "Add from a code".')+
      (t.length>LINK_MAX?' It is long: some chat apps may cut it short.':'');}
  catch(e){$('codeLink').value=t;$('codeLink').focus();$('codeLink').select();$('codeNote').textContent='Select the text above and copy it.';}
}
function shareBrush(pb){shareCode('brush',brushName(pb),readBrush(pb));}
// paste a link or a code
function takeCode(){
  $('codeTitle').textContent='Add from a link or code';$('codeGive').hidden=true;$('codeTake').hidden=false;$('codeNote').textContent='';$('codeIn').value='';
  if(!$('codeWin').open)$('codeWin').showModal();$('codeIn').focus();
}
async function codePaste(){
  const raw=$('codeIn').value.trim(),m=/#([dx])=([A-Za-z0-9_-]+)/.exec(raw),t=m?m[2]:/^[A-Za-z0-9_-]{20,}$/.test(raw.replace(/\s+/g,''))?raw.replace(/\s+/g,''):'';
  if(!t){$('codeNote').textContent='That does not look like a Monotile link or code.';return;}
  const r=await openShared(t);if(r===true)$('codeWin').close();else $('codeNote').textContent=r;
}
// a gradient's look from outside, checked; throws if odd
function readGrad(o){
  const bad=()=>{throw new Error('bad gradient');},num=v=>typeof v==='number'&&Number.isFinite(v);
  if(!o||!Array.isArray(o.st)||o.st.length<2||o.st.length>GRAD_STOPS_MAX)bad();let last=0;
  const g={st:o.st.map(e=>{if(!Array.isArray(e)||!num(e[0])||e[0]<last||e[0]>1||!inkOk(e[1]))bad();last=e[0];return [e[0],e[1]];})};
  if(o.md!==undefined){if(!Array.isArray(o.md)||o.md.length!==g.st.length-1||!o.md.every(v=>num(v)&&v>=0.02&&v<=0.98))bad();g.md=o.md.slice();}
  if(o.sh!==undefined){if(!num(o.sh)||o.sh<0||o.sh>1)bad();g.sh=o.sh;}
  if(o.ok!==undefined)g.ok=o.ok?1:0;
  if(o.gk!==undefined){if(!['r','s','m'].includes(o.gk))bad();g.gk=o.gk;}
  if(o.rp!==undefined&&o.rp!==''){if(!['r','b'].includes(o.rp))bad();g.rp=o.rp;}
  if(o.rn!==undefined){if(!Number.isInteger(o.rn)||o.rn<1||o.rn>GRAD_CYCLES)bad();g.rn=o.rn;}
  return g;
}
const codeFree=(name,list)=>{const used=new Set(list.map(x=>x.name));if(!used.has(name))return name;let n=2;while(used.has(name+' '+n))n++;return name+' '+n;};
// add what a code holds; returns what to tell the person, or throws if it is damaged
function codeAdd(o){
  const kind=o.share;
  if(kind==='brush'){
    let pb=readBrush(o.data);const key=pbKey(pb),ready=READY.find(x=>pbKey(x[1])===key),mine=madeBrushes.find(b=>pbKey(b)===key);
    if(ready)pb=ready[1];
    else{
      const name=codeName(o.name,30,'Shared brush');goneBrushes.delete(key);
      if(mine)pb=mine;else madeBrushes=madeBrushes.concat([pb]);
      const was=brushInfo.get(pb);brushInfo.set(pb,{name:was?was.name:name,kept:true});keepBrushes();brushVer++;
    }
    curBrush=pb;
    if(aperOn())document.querySelector('[data-atool="doodle"]').click();else setTool('paint');
    setPaintTool('pattern');
    return `The brush "${brushName(pb)}" is in your hand`+(ready||mine?' (you already had it).':', and kept with your brushes.');
  }
  if(kind==='palette'){
    const cs=o.data&&o.data.cs;if(!Array.isArray(cs)||!cs.length||cs.length>40||!cs.every(inkOk))throw new Error('bad palette');
    const p=myPals(),same=p.find(x=>x.cs.join()===cs.join());let name=same&&same.name;
    if(!same){if(p.length>=MY_PALS_MAX)return 'You have the most palettes you can keep ('+MY_PALS_MAX+'). Delete one, then open the link again.';
      name=codeFree(codeName(o.name,40,'Shared colours'),p);p.push({name,cs:cs.slice()});keepPals(p);}
    codeColours();return `The palette "${name}" is in My palettes`+(same?' (you already had it).':'.');
  }
  if(kind==='gradient'){
    const g=readGrad(o.data),p=myGrads(),key=x=>JSON.stringify([x.st,x.md,x.sh,x.ok,x.gk,x.rp,x.rn]),same=p.find(x=>key(x)===key(g));let name=same&&same.name;
    if(!same){if(p.length>=MY_GRADS_MAX)return 'You have the most gradients you can keep ('+MY_GRADS_MAX+'). Delete one, then open the link again.';
      name=codeFree(codeName(o.name,40,'Shared gradient'),p);p.push({name,...g});keepGrads(p);}
    codeColours();if(!aperOn())setPaintTool('fill');
    return `The gradient "${name}" is in My gradients, under Fill, Gradient`+(same?' (you already had it).':'.');
  }
  throw new Error('unknown');
}
function codeColours(){if(aperOn())document.querySelector('[data-atool="doodle"]').click();else setTool('paint');}
$('codeCopy').onclick=()=>codeCopy('url');$('codeCopy2').onclick=()=>codeCopy('code');
$('codeAdd').onclick=codePaste;$('codeIn').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();codePaste();}};
for(const id of ['codeClose','codeClose2'])$(id).onclick=()=>$('codeWin').close();
$('codeWin').addEventListener('click',e=>{if(e.target===$('codeWin'))$('codeWin').close();});
$('addBrush').onclick=()=>{galOpen(false);takeCode();};$('addPal').onclick=takeCode;
