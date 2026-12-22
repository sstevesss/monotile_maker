// ---------- objects: names, order, groups, hiding (I8 step 3) ----------
// An object is one recipe of S.art (its records sit side by side). The list (17i) shows the objects of the layer in hand, top
// first. Three optional recipe fields: nm (its own name), hd (1 = hidden: layerArt leaves it out, so nothing draws, picks or fills
// it, and every export skips it) and gi (its group's number; S.groups = {gi: name}). A group is only a set of recipes with the
// same gi on one layer; its parts stay side by side in the list. Changing these fields makes new recipes but keeps their records
// (artFields), so nothing is worked out again. The ordering functions are pure: they take the list and give a new one (or the same
// list when nothing would change), so the checks can test them.

// ----- the order -----
// the runs of records of each recipe, and per layer its units (a loose object, or a whole group) from bottom to top; a group
// sits where its topmost part is
function objLayout(art){
  const runs=[];
  for(let i=0;i<art.length;){const g=art[i].g;let j=i+1;while(j<art.length&&art[j].g===g)j++;runs.push({g,from:i,to:j});i=j;}
  const lays=new Map();
  runs.forEach((r,i)=>{const ly=lyOf(r.g);let L=lays.get(ly);if(!L)lays.set(ly,L={idx:[],units:[]});L.idx.push(i);});
  for(const L of lays.values()){
    const ug=new Map(),us=[];
    for(const i of L.idx){const gi=runs[i].g.gi;if(gi){let u=ug.get(gi);if(!u){u={gi,runs:[]};ug.set(gi,u);us.push(u);}u.runs.push(i);}else us.push({gi:0,runs:[i]});}
    us.sort((a,b)=>a.runs[a.runs.length-1]-b.runs[b.runs.length-1]);
    L.units=us;
  }
  return {runs,lays};
}
// the list again with some layers' units in a new order (changed: layer -> units); the same list when nothing moved
function objBuild(art,lay,changed){
  const order=lay.runs.map((_,i)=>i);let any=false;
  for(const [ly,units] of changed){const L=lay.lays.get(ly),flat=units.flatMap(u=>u.runs);flat.forEach((ri,n)=>{if(order[L.idx[n]]!==ri){any=true;order[L.idx[n]]=ri;}});}
  if(!any)return art;
  const out=[];for(const ri of order){const r=lay.runs[ri];for(let k=r.from;k<r.to;k++)out.push(art[k]);}
  return out;
}
// the objects of a layer, bottom to top (every object, hidden ones too)
function objectsOf(art,id){
  const out=[];for(let i=0;i<art.length;){const g=art[i].g;let j=i+1;while(j<art.length&&art[j].g===g)j++;if(lyOf(g)===id)out.push(g);i=j;}
  return out;
}
// the picked recipes (a Set) one step up or down, or to the top or bottom, within their layer; a group moves as one
function objRestack(art,picked,how){
  const lay=objLayout(art),ch=new Map();
  for(const [ly,L] of lay.lays){
    const us=L.units.slice(),on=us.map(u=>u.runs.some(i=>picked.has(lay.runs[i].g)));
    if(!on.some(Boolean))continue;
    const sw=(a,b)=>{[us[a],us[b]]=[us[b],us[a]];[on[a],on[b]]=[on[b],on[a]];};
    if(how==='up')for(let k=us.length-2;k>=0;k--){if(on[k]&&!on[k+1])sw(k,k+1);}
    else if(how==='down')for(let k=1;k<us.length;k++){if(on[k]&&!on[k-1])sw(k,k-1);}
    else{const a=us.filter((_,i)=>on[i]),b=us.filter((_,i)=>!on[i]);us.splice(0,us.length,...(how==='top'?[...b,...a]:[...a,...b]));}
    ch.set(ly,us);
  }
  return objBuild(art,lay,ch);
}
// the object g to just above (above=true) or just below the object t in the list. A part of a group moves among the parts of its
// own group (t must be one of them); a loose object or a whole group moves among the units of its layer
function objMoveTo(art,g,t,above){
  if(g===t||lyOf(g)!==lyOf(t))return art;
  const lay=objLayout(art),ly=lyOf(g),L=lay.lays.get(ly),ri=r=>lay.runs.findIndex(x=>x.g===r);
  const ui=L.units.findIndex(u=>u.runs.includes(ri(g))),uj=L.units.findIndex(u=>u.runs.includes(ri(t))),us=L.units.slice();
  if(ui===uj){
    if(!g.gi)return art;
    const u={...us[ui],runs:us[ui].runs.slice()},a=ri(g),b=ri(t);u.runs.splice(u.runs.indexOf(a),1);u.runs.splice(u.runs.indexOf(b)+(above?1:0),0,a);us[ui]=u;
  }else{
    const [x]=us.splice(ui,1),at=us.indexOf(L.units[uj]);us.splice(at+(above?1:0),0,x);
  }
  return objBuild(art,lay,new Map([[ly,us]]));
}
// the same records with some recipes replaced by new ones (map: old -> new); records, order and layers stay
function artFields(art,map){
  const out=new Array(art.length);let any=false;
  for(let i=0;i<art.length;i++){const r=art[i],g=map.get(r.g);if(g&&g!==r.g){out[i]={s:r.s,T:r.T,g};any=true;}else out[i]=r;}
  return any?out:art;
}
// ----- groups -----
// the whole group of g on its layer (g itself when it is loose)
function groupMembers(g,art=S.art){
  if(!g.gi)return [g];
  const out=[],seen=new Set();
  for(const r of art){const q=r.g;if(q.gi===g.gi&&lyOf(q)===lyOf(g)&&!seen.has(q)){seen.add(q);out.push(q);}}
  return out.length?out:[g];
}
// picked objects with each one's whole group
function selExpand(items){
  const have=new Set(items.map(i=>i.g)),out=items.slice();
  for(const it of items)if(it.g.gi)for(const q of groupMembers(it.g))if(!have.has(q)){have.add(q);out.push({g:q,h:it.h});}
  return out;
}
// the recipes (a Set) joined into one group on the layer of the topmost, side by side where the last of them stood. Returns
// {art,groups,gi,moved,mem} or null with fewer than two (a group counts as its parts: a group joined to more makes one bigger group)
function objGroup(art,picked,groups,lyOrder){
  const all=new Set();
  for(const g of picked)for(const q of groupMembers(g,art))all.add(q);
  if(all.size<2)return null;
  const runs=objLayout(art).runs;let top=-1,topRank=-1,gi=0;
  runs.forEach((r,i)=>{
    if(!all.has(r.g))return;
    const rk=lyOrder.indexOf(lyOf(r.g));if(rk>topRank||(rk===topRank&&i>top)){topRank=rk;top=i;}
    if(r.g.gi)gi=r.g.gi;
  });
  const target=lyOf(runs[top].g);
  if(!gi){const used=new Set(runs.map(r=>r.g.gi));gi=1;while(used.has(gi))gi++;}
  const map=new Map();let moved=0;
  for(const q of all){const n={...q,gi};if(target===1)delete n.ly;else n.ly=target;if(lyOf(q)!==target)moved++;map.set(q,n);}
  const out=artFields(art,map),lay=objLayout(out),mem=new Set(map.values()),blk=[],keep=[];
  lay.runs.forEach((r,i)=>{(mem.has(r.g)?blk:keep).push(i);});
  const lastIdx=blk[blk.length-1],order=[];let placed=false;
  for(const i of keep){if(!placed&&i>lastIdx){order.push(...blk);placed=true;}order.push(i);}
  if(!placed)order.push(...blk);
  const res=[];for(const ri of order){const r=lay.runs[ri];for(let k=r.from;k<r.to;k++)res.push(out[k]);}
  const g2={...groups};if(!g2[gi])g2[gi]='Group '+gi;
  return {art:res,groups:Object.freeze(g2),gi,moved,mem:[...map.values()],target};
}
// the groups of the picked recipes broken up
function objUngroup(art,picked,groups){
  const gis=new Set();for(const g of picked)if(g.gi)gis.add(g.gi);
  if(!gis.size)return null;
  const map=new Map();for(const r of art)if(gis.has(r.g.gi)&&!map.has(r.g)){const n={...r.g};delete n.gi;map.set(r.g,n);}
  const g2={...groups};for(const k of gis)delete g2[k];
  return {art:artFields(art,map),groups:Object.freeze(g2),map};
}
// recipes (whole groups) to another layer, on top of it
function objToLayer(art,picked,id){
  const all=new Set();for(const g of picked)for(const q of groupMembers(g,art))all.add(q);
  const map=new Map();for(const q of all){if(lyOf(q)===id)continue;const n={...q};if(id===1)delete n.ly;else n.ly=id;map.set(q,n);}
  if(!map.size)return null;
  const a=artFields(art,map),nw=new Set(map.values()),keep=[],mv=[];
  for(const r of a)(nw.has(r.g)?mv:keep).push(r);
  return {art:keep.concat(mv),map};
}
// ----- names -----
const OBJ_COLOURS=[[214,64,58,'red'],[240,150,50,'orange'],[245,215,60,'yellow'],[80,170,80,'green'],[40,160,160,'teal'],[60,110,220,'blue'],[140,80,190,'purple'],
  [240,140,175,'pink'],[130,85,50,'brown'],[245,235,205,'cream'],[255,255,255,'white'],[128,128,128,'grey'],[20,20,20,'black']];
function objColourWord(c,op){
  if(typeof c!=='string'||!/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c))return '';
  if(c.length===9)return c[1].toLowerCase()==='f'?'lighter':'darker';   // an ink that follows the tile colour (06b)
  const r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);
  // colourless: black, grey or white by how light (a dark grey is grey, not brown)
  if(Math.max(r,g,b)-Math.min(r,g,b)<28){const l=(r+g+b)/3,w=l<55?'black':l<225?'grey':'white';return w==='black'&&op!==undefined&&op<0.7?'grey':w;}
  let best='',d=1e9;for(const n of OBJ_COLOURS){const e=(n[0]-r)**2+(n[1]-g)**2+(n[2]-b)**2;if(e<d){d=e;best=n[3];}}
  return best==='black'&&op!==undefined&&op<0.7?'grey':best;
}
// the colour word of a recipe: rainbow, a gradient's first stop, else its colour
function objColour(g){
  if(g.e||g.k==='photo')return '';
  if(g.cs&&new Set(g.cs).size>1)return 'rainbow';
  if(g.st)return objColourWord(g.st[0][1]);
  return objColourWord(g.c,g.op);
}
// what kind of object: a short word for the name, and the line under it in the list
function objKind(g){
  if(g.k==='fill')return ['shape','Filled shape'];
  if(g.k==='line'){
    if(g.e)return ['eraser stroke','Eraser stroke'];
    if(g.mg==='vine')return ['vine','Vine'];
    if(g.mg==='pat'){let n='';try{n=g.pb&&brushName(g.pb)||'';}catch(e){}return ['pattern',n&&n!=='From this design'?n:'Pattern brush'];}
    return ['line','Line'];
  }
  if(g.k==='stamp')return ['stamp','Stamp'];
  if(g.k==='photo')return ['photo','Photo'];
  if(g.k==='text')return ['text','Words'];
  if(g.k==='rect')return [g.f?'shape':'rectangle',g.f?'Filled rectangle':'Rectangle'];
  if(g.k==='ellipse')return [g.f?'shape':'ellipse',g.f?'Filled ellipse':'Ellipse'];
  if(g.k==='dots')return ['speckle','Speckle'];
  return [g.k,g.k];
}
// words are named by their first words
const objWords=g=>{const x=g.x.replace(/\s+/g,' ').trim();return 'Text: '+(x.length>20?x.slice(0,19)+'\u2026':x);};
const objAuto=g=>{if(g.k==='text')return objWords(g);const [w]=objKind(g),c=objColour(g);return (c?c+' ':'')+w;};
const objCap=s=>s[0].toUpperCase()+s.slice(1);
// the names of a layer's objects (bottom to top, as objectsOf gives them): their own, else colour and kind, numbered from the
// bottom when the same name is there more than once
function objNames(list){
  const auto=list.map(objAuto),count=new Map(),seen=new Map();for(const a of auto)count.set(a,(count.get(a)||0)+1);
  return list.map((g,i)=>{
    if(g.nm)return g.nm;
    const a=auto[i];if(count.get(a)===1)return objCap(a);
    const n=(seen.get(a)||0)+1;seen.set(a,n);return objCap(a)+' '+n;
  });
}
const groupName=gi=>groupsOf(S)[gi]||'Group '+gi;
// how many objects are hidden
function hiddenCount(){let n=0;const seen=new Set();for(const r of S.art||NOART)if(r.g.hd&&!seen.has(r.g)){seen.add(r.g);n++;}return n;}
// ----- picking from the list -----
// the middle of some objects (grid units): the mean of their sample points
function objCentre(gs){
  let x=0,y=0,n=0;for(const g of gs){const q=selSamples(g);for(let i=0;i<q.length;i+=2){x+=q[i];y+=q[i+1];n++;}}
  return n?[x/n,y/n]:[0,0];
}
// the items for objects gs (a group's parts share one place): the copy lying nearest the middle of the screen. Every copy of the
// pattern is a repeat operation (G.ops) and a whole number of repeats (W x H); each operation with each inner map gives one, and the
// repeats nearest the middle are tried (the screen decides which is nearest)
function objItems(gs){
  if(!gs.length)return [];
  const r0=S.art.find(r=>r.g===gs[0]);if(!r0)return [];
  const vm=viewMid(),mid=toGrid(...vm),M=spiralOn()?spiralWin(mid):screen(),c=objCentre(gs),mp=P(M,...mid);
  let best=null,bd=Infinity;
  for(const op of G.ops)for(const J of innerMaps()){
    const e=comp(op,comp(J,r0.T)),p=ap(e,c[0],c[1]),m0=Math.round((mid[0]-p[0])/G.W),n0=Math.round((mid[1]-p[1])/G.H);
    for(let m=m0-1;m<=m0+1;m++)for(let n=n0-1;n<=n0+1;n++){
      const h=[e[0],e[1],e[2],e[3],e[4]+m*G.W,e[5]+n*G.H],q=P(M,...ap(h,c[0],c[1])),d=(q[0]-mp[0])**2+(q[1]-mp[1])**2;
      if(d<bd){bd=d;best=h;}}
  }
  return gs.map(g=>({g,h:best||[1,0,0,1,0,0]}));
}
// the same by looking at the cells round the middle (slower; kept for the checks to compare with)
function objItemsScan(gs){
  const vm=viewMid(),mid=toGrid(...vm),M=spiralOn()?spiralWin(mid):screen(),c=objCentre(gs);
  const r0=S.art.find(r=>r.g===gs[0]);if(!r0)return [];
  const Js=innerMaps(),seen=new Map(),units=new Set(),R=Math.max(G.W,G.H)*1.1,st=4*S.N;
  for(let y=mid[1]-R;y<=mid[1]+R;y+=st)for(let x=mid[0]-R;x<=mid[0]+R;x+=st)copiesIn(x,y,Math.min(x+st,mid[0]+R),Math.min(y+st,mid[1]+R),seen,units);
  const mp=P(M,...mid);let best=null,bd=Infinity;
  for(const o of seen.values()){
    if(o.s!==r0.s)continue;
    for(const J of Js){const h=comp(o.t,comp(J,r0.T)),p=P(M,...ap(h,c[0],c[1])),d=(p[0]-mp[0])**2+(p[1]-mp[1])**2;if(d<bd){bd=d;best=h;}}
  }
  return gs.map(g=>({g,h:best||[1,0,0,1,0,0]}));
}
// pick objects from the list: Select in hand, each one's whole group; Shift adds (or takes away what is all picked already)
function objPick(gs,add){
  if(!(tool==='paint'&&paintTool==='select'))cmdPaint('select');
  const all=[];for(const g of gs)for(const q of groupMembers(g))if(!all.includes(q))all.push(q);
  const s=add&&selNow()&&!sel.old?sel:null;
  let items=s?s.items.slice():[];
  const has=new Set(items.map(i=>i.g));
  if(s&&all.every(g=>has.has(g))){const out=new Set(all);items=items.filter(i=>!out.has(i.g));}
  else items=items.concat(objItems(all.filter(g=>!has.has(g))));
  sel=items.length?{items,...selBoxFor(items),art:S.art}:null;
  syncSelBar();redraw();
}
// the picked recipes (a Set); none for the Old painting
function objPicked(){const s=selNow();return s&&!s.old?new Set(s.items.map(i=>i.g)):new Set();}
// after some recipes were replaced (map old -> new): the picked ones follow, hidden ones are let go
function selRemap(map){
  const s=selNow();if(!s||s.old)return;
  const items=s.items.map(it=>map.has(it.g)?{g:map.get(it.g),h:it.h}:it).filter(it=>!it.g.hd);
  sel=items.length?{items,...selBoxFor(items),art:S.art}:null;
}
var objOpened=new Set();   // the groups shown open in the list (not saved)
// ----- changes, each one Undo step -----
function objStep(fn){
  const before=copy(S);fn();
  if(changed(before)){remember(before);refresh();}else objSync(true);
  syncSelBar();
}
function objHide(gs,on){
  objStep(()=>{
    const map=new Map();for(const q of gs){if(!!q.hd===on)continue;const n={...q};if(on)n.hd=1;else delete n.hd;map.set(q,n);}
    if(!map.size)return;
    S.art=artFields(S.art,map);selRemap(map);
  });
}
function objRename(g,name){
  const nm=(name||'').trim().slice(0,60);
  objStep(()=>{
    const n={...g};if(nm)n.nm=nm;else delete n.nm;
    if((g.nm||'')===(n.nm||''))return;
    const map=new Map([[g,n]]);S.art=artFields(S.art,map);selRemap(map);
  });
}
function groupRename(gi,name){
  const nm=(name||'').trim().slice(0,60)||'Group '+gi;
  objStep(()=>{if(groupName(gi)===nm)return;S.groups=Object.freeze({...groupsOf(S),[gi]:nm});});
}
// Up, Down, To top, To bottom for what Select holds
function objRestackNow(how){
  const p=objPicked();if(!p.size){say('Pick something with Select first, then move it in front or behind.');return false;}
  const out=objRestack(S.art,p,how);
  if(out===S.art){say(how==='up'||how==='top'?'It is in front of everything on its layer already.':'It is behind everything on its layer already.');return false;}
  objStep(()=>{S.art=out;});return true;
}
function objGroupNow(){
  const p=objPicked(),r=p.size>1?objGroup(S.art,p,groupsOf(S),layersOf(S).map(L=>L.id)):null;
  if(!r){say('Pick two or more objects with Select first (Shift adds more), then group them.');return false;}
  objStep(()=>{
    S.art=r.art;S.groups=r.groups;
    const items=objItems(r.mem);sel=items.length?{items,...selBoxFor(items),art:S.art}:null;
  });
  objOpened.add(r.gi);
  if(r.moved)say(`Grouped. ${r.moved===1?'One object was':r.moved+' objects were'} moved to ${layerById(r.target).name}, the layer of the topmost.`);
  objSync(true);return true;
}
function objUngroupNow(){
  const r=objUngroup(S.art,objPicked(),groupsOf(S));
  if(!r){say('Pick a group with Select first, then take it apart.');return false;}
  objStep(()=>{S.art=r.art;S.groups=r.groups;selRemap(r.map);});return true;
}
function objToLayerNow(id){
  const p=objPicked(),r=objToLayer(S.art,p,id);
  if(!r){say(p.size?'It is on that layer already.':'Pick something with Select first.');return false;}
  objStep(()=>{S.art=r.art;selRemap(r.map);});return true;
}

// quick buttons on the Select bar (and the phone bar): shown while something is picked, greyed where nothing would move
function stackSync(){
  const box=document.getElementById('selStack');if(!box)return;
  const p=paintTool==='select'?objPicked():new Set(),on=p.size>0;
  box.hidden=!on;$('pbStack').hidden=!on;if(!on)return;
  const up=objRestack(S.art,p,'up')===S.art,down=objRestack(S.art,p,'down')===S.art;
  for(const pre of ['stack','pbStack']){$(pre+'Top').disabled=$(pre+'Up').disabled=up;$(pre+'Down').disabled=$(pre+'Bottom').disabled=down;}
}
for(const pre of ['stack','pbStack'])for(const [k,how] of [['Top','top'],['Up','up'],['Down','down'],['Bottom','bottom']])
  $(pre+k).onclick=()=>{objRestackNow(how);stackSync();};
