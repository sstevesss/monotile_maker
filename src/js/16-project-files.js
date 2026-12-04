// ---------- project files ----------
const project=()=>({app:'monotile',v:2,N:S.N,sym:S.sym,count:S.count,theme:$('theme').value,straight:$('straight').checked,s:S.s,h:S.h.flat(),pal,paint:S.paint.map(packLayer),
  view:Object.fromEntries(['angle','rot','zoom','smooth'].map(id=>[id,val(id)]))});
function openProject(p){
  const num=v=>Number.isFinite(v)&&Math.abs(v)<1e5;
  // files without a grid-specific group are square-grid files (all files from before the triangle grid)
  const grid=p&&p.v?gridOf(p.sym):SQUARE;
  if(!p||p.app!=='monotile'||!grid||!grid.sizes.includes(p.N))throw new Error('bad');
  const n=p.v?grid.base(p.N,grid.groups[p.sym](p.N)).length:p.N*p.N;let t;
  if(!p.v){// files from the first version
    if(p.tm.length!==n||p.tn.length!==n||![...p.tm,...p.tn].every(num))throw new Error('bad');
    t={N:p.N,sym:'p1',count:1,s:Array(n).fill(0),h:p.tm.map((m,k)=>[1,0,0,1,m*p.N,p.tn[k]*p.N]),paint:[null,null]};
    p.view={angle:p.angle,rot:p.rot};
  }else{
    if(![1,2].includes(p.count)||p.count===2&&grid!==SQUARE||p.s.length!==n||!p.s.every(v=>v===0||v===1&&p.count===2)||p.h.length!==6*n||!p.h.every(num))throw new Error('bad');
    const paint=[0,1].map(i=>unpackLayer(p.paint&&p.paint[i],p.pal||[]));
    t={N:p.N,sym:p.sym,count:p.count,s:p.s.slice(),h:Array.from({length:n},(_,k)=>p.h.slice(6*k,6*k+6)),paint};
  }
  load(t);useTheme($('theme').value=Object.hasOwn(THEMES,p.theme)?p.theme:'Classic');if(p.deco&&p.deco.length)strokesToPaint(p.deco.filter(k=>/^#[0-9a-f]{6}$/i.test(k.c)&&num(k.w)&&Array.isArray(k.p)&&k.p.length&&k.p.every(q=>num(q[0])&&num(q[1]))));
  $('straight').checked=p.straight===true;cache=null;
  for(const [id,v] of Object.entries(p.view||{}))if($(id)&&num(v))setSlider(id,v);
}
let saveTimer;
function autosave(){clearTimeout(saveTimer);if(timer)return;saveTimer=setTimeout(()=>{try{localStorage.setItem('monotile',JSON.stringify(project()));}catch(e){}},600);}

