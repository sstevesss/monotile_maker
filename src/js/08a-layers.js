// ---------- layers (paint update P5) ----------
// S.layers: the stroke layers, bottom to top, each {id,name,op,blend,hide}, frozen: a change makes a new list, so Undo
// keeps the old one. A stroke's recipe names its layer in ly (left out for layer 1, so designs from before need nothing).
// S.old: how the Old painting (the pixels from before strokes, 08) is shown, {op,hide}; it always lies under the layers.
// Each layer has its own ready pictures (08b) and is laid on the tiles as a whole with its opacity and blend mode, so a
// see-through layer's strokes never darken each other. curLayer is the layer you paint on (not saved; 0 = the Old
// painting, which can only be rubbed out).
const BLENDS={normal:'Normal',multiply:'Multiply',screen:'Screen',overlay:'Overlay',darken:'Darken',lighten:'Lighten',color:'Colour'};
const LAYERS_MAX=12;
const mkLayer=(id,name,o)=>Object.freeze({id,name,op:1,blend:'normal',hide:false,...o});
const LAYER1=Object.freeze([mkLayer(1,'Layer 1')]);
const OLD1=Object.freeze({op:1,hide:false});
const layersOf=t=>t&&t.layers||LAYER1;
const oldOf=t=>t&&t.old||OLD1;
const lyOf=g=>g.ly||1;
// I8 step 3: objects. A recipe may carry nm (its own name), hd (1 = hidden: drawn nowhere, picked by nothing) and gi (the number
// of its group). S.groups = {gi: name}, frozen, for the groups that exist; Undo carries it like the layers.
const NOGROUPS=Object.freeze({});
const groupsOf=t=>t&&t.groups||NOGROUPS;
const compOf=b=>b==='normal'?'source-over':b;
let curLayer=1;
// one plain layer and an Old painting shown as it is: nothing about layers needs saving
const plainLayers=t=>{const L=layersOf(t),o=oldOf(t);return L.length===1&&L[0].id===1&&L[0].name==='Layer 1'&&L[0].op===1&&L[0].blend==='normal'&&!L[0].hide&&o.op===1&&!o.hide;};
// the layers drawn, bottom to top (hidden ones left out)
const shownLayers=()=>layersOf(S).filter(L=>!L.hide);
const layerById=id=>layersOf(S).find(L=>L.id===id)||null;
// the layer painted on: still there after Undo or a file, else the top one
function paintLayer(){
  if(curLayer===0&&S.paint.some(Boolean))return 0;
  if(!layerById(curLayer))curLayer=layersOf(S).at(-1).id;
  return curLayer;
}
// The strokes of one layer (hidden objects left out: every drawing, picking and export goes through here), as a list kept per S.art, so the ready pictures can tell what was added since they were drawn.
// When every stroke is on that layer it is S.art itself.
const byLayer=new WeakMap();
function layerArt(art,id){
  if(!art||!art.length)return NOART;
  let m=byLayer.get(art);if(!m)byLayer.set(art,m=new Map());
  let l=m.get(id);if(l)return l;
  l=art.filter(r=>lyOf(r.g)===id&&!r.g.hd);if(l.length===art.length)l=art;else if(!l.length)l=NOART;
  m.set(id,l);return l;
}
// the Old painting of tile kind s, as shown (08 paintDeco with its opacity)
function oldDeco(c,s){
  const o=oldOf(S);if(o.hide||!S.paint[s])return;
  if(oldMove&&oldMove.s===s){const T=oldMove.T;c.save();c.transform(T[0],T[1],T[2],T[3],T[4],T[5]);oldMove=null;try{oldDeco(c,s);}finally{oldMove={s,T};c.restore();}return;}  // P7: being moved
  if(o.op===1){paintDeco(c,s);return;}
  const a=c.globalAlpha;c.globalAlpha=a*o.op;paintDeco(c,s);c.globalAlpha=a;
}
// a new name: "Layer n" with the next free number
function layerName(){const used=new Set(layersOf(S).map(L=>L.name));let n=layersOf(S).length+1;while(used.has('Layer '+n))n++;return 'Layer '+n;}
// Changes to the layers. Each makes a new list (Undo is handled by the caller).
function layersSet(list){S.layers=Object.freeze(list.map(L=>Object.isFrozen(L)?L:Object.freeze(L)));}
function layerAdd(){
  const L=layersOf(S);if(L.length>=LAYERS_MAX)return null;
  const id=Math.max(...L.map(x=>x.id))+1,at=Math.max(0,L.findIndex(x=>x.id===paintLayer()))+1,n=mkLayer(id,layerName());
  layersSet([...L.slice(0,at),n,...L.slice(at)]);curLayer=id;return n;
}
function layerChange(id,o){layersSet(layersOf(S).map(L=>L.id===id?mkLayer(L.id,L.name,{op:L.op,blend:L.blend,hide:L.hide,...o}):L));}
function layerMove(id,to){
  const L=layersOf(S).slice(),from=L.findIndex(x=>x.id===id);if(from<0||to<0||to>=L.length||to===from)return false;
  const [x]=L.splice(from,1);L.splice(to,0,x);layersSet(L);return true;
}
// a layer and its strokes go; the last layer left cannot go (its strokes are cleared instead)
function layerDelete(id){
  const L=layersOf(S);
  S.art=(S.art||NOART).filter(r=>lyOf(r.g)!==id);if(!S.art.length)S.art=NOART;
  if(L.length>1){const i=L.findIndex(x=>x.id===id);layersSet(L.filter(x=>x.id!==id));curLayer=layersOf(S)[Math.max(0,i-1)].id;}
}
// A layer joins the one below it: its strokes move down (in their order, above the lower layer's), and its opacity and
// blend mode are given up, so the merged layer can look different when they were not plain.
function layerMergeDown(id){
  const L=layersOf(S),i=L.findIndex(x=>x.id===id);if(i<1)return false;
  const below=L[i-1].id,gm=new Map(),moved=[],kept=[];
  for(const r of S.art||NOART){
    if(lyOf(r.g)!==id){kept.push(r);continue;}
    let g=gm.get(r.g);if(!g){g={...r.g};if(below===1)delete g.ly;else g.ly=below;gm.set(r.g,g);}
    moved.push({s:r.s,T:r.T,g});
  }
  S.art=kept.concat(moved);if(!S.art.length)S.art=NOART;
  layersSet(L.filter(x=>x.id!==id));curLayer=below;return true;
}
// saved with the strokes as art.ly (the list) and art.old (the Old painting's look), only when not plain
function layersSave(t){return {...layersSaveLy(t),...groupsSave(t)};}
// the group names of the groups that still have a member (art.gn, only when there are some)
function groupsSave(t){
  const g=groupsOf(t),on=new Set();for(const r of t.art||NOART)if(r.g.gi)on.add(r.g.gi);
  const out={};for(const k of Object.keys(g))if(on.has(+k))out[k]=g[k];
  return Object.keys(out).length?{gn:out}:{};
}
function layersSaveLy(t){return plainLayers(t)?{}:{ly:layersOf(t).map(L=>({id:L.id,name:L.name,...(L.op!==1?{op:L.op}:{}),...(L.blend!=='normal'?{blend:L.blend}:{}),...(L.hide?{hide:true}:{})})),
  ...(oldOf(t)!==OLD1&&(oldOf(t).op!==1||oldOf(t).hide)?{old:{op:oldOf(t).op,...(oldOf(t).hide?{hide:true}:{})}}:{})};}
// read them back, refusing anything odd (files and links come from anywhere)
function layersRead(o){
  const bad=()=>{throw new Error('bad paint');};
  let layers=LAYER1,old=OLD1;
  if(o&&o.ly!==undefined){
    if(!Array.isArray(o.ly)||!o.ly.length||o.ly.length>LAYERS_MAX)bad();
    const ids=new Set();
    layers=Object.freeze(o.ly.map(L=>{
      if(!L||typeof L!=='object'||!Number.isInteger(L.id)||L.id<1||L.id>9999||ids.has(L.id)||typeof L.name!=='string'||L.name.length>40)bad();ids.add(L.id);
      const op=L.op===undefined?1:L.op;if(typeof op!=='number'||!(op>=0&&op<=1))bad();
      const blend=L.blend===undefined?'normal':L.blend;if(!Object.hasOwn(BLENDS,blend))bad();
      return mkLayer(L.id,L.name.trim()||'Layer',{op,blend,hide:L.hide===true});
    }));
  }
  if(o&&o.old!==undefined){
    const op=o.old&&o.old.op===undefined?1:o.old&&o.old.op;if(typeof op!=='number'||!(op>=0&&op<=1))bad();
    old=Object.freeze({op,hide:o.old.hide===true});
  }
  let groups=NOGROUPS;
  if(o&&o.gn!==undefined){
    if(!o.gn||typeof o.gn!=='object'||Array.isArray(o.gn))bad();const ks=Object.keys(o.gn);if(ks.length>5000)bad();const g={};
    for(const k of ks){if(!/^[1-9]\d{0,3}$/.test(k)||typeof o.gn[k]!=='string'||!o.gn[k].trim()||o.gn[k].length>60)bad();g[k]=o.gn[k];}
    groups=Object.freeze(g);
  }
  return {layers,old,groups};
}
