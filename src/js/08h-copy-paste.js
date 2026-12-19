// ---------- cut, copy, paste and duplicate (I8 step 1) ----------
// They work on what Select holds (08e). A copy keeps the picked strokes as they show in the copy they were picked in: each
// recipe moved by its instance h into plain plane coordinates, in stacking order, with the box's middle c and the design's
// basis B and Detail N. Paste puts them under the pointer when it is over the drawing (else where they were), on the layer
// in use, on top, picked, so they can be moved at once; Duplicate puts the copies a little below and to the right without
// touching what was copied. Into another design (another kind of repeat, corner angle, stretch or Detail) they keep the shape
// they had on screen, measured in cells and grown with the Detail like the rest of the art (Lb in affineRecipe). Each is one
// Undo step. The copy is kept for the visit (clipMem, holding pattern brushes as they are) and in localStorage `monotile-clip`
// (written with artSave and read with artRead, the file format's own checks) so another tab can paste it; the newer one wins.
let clipMem=null;
const CLIP_MAX=3e6;   // characters; a bigger copy stays in this tab only
const clipN=n=>n===1?'1 stroke':n+' strokes';
// the picked strokes as a copy (null, saying why, when there is nothing to copy)
function clipFrom(s){
  if(!s){say('Pick strokes with Select first (V), then copy them.');return null;}
  if(s.old){say("The Old painting can't be copied, only strokes.");return null;}
  const at=new Map();S.art.forEach((r,i)=>{if(!at.has(r.g))at.set(r.g,i);});
  const items=s.items.slice().sort((a,b)=>(at.get(a.g)??0)-(at.get(b.g)??0));
  const gs=items.map(it=>{const g=affineRecipe(it.g,it.h);delete g.live;return g;});
  return {t:Date.now(),B:Bm().slice(0,4),N:S.N,c:s.c.slice(),gs};
}
function clipKeep(clip){
  clipMem=clip;
  try{
    const txt=JSON.stringify({app:'monotile',clip:1,t:clip.t,B:clip.B,N:clip.N,c:clip.c,art:artSave(clip.gs.map(g=>({s:0,T:[1,0,0,1,0,0],g}))),...picFields(clip.gs.map(g=>({g})))});
    if(txt.length<=CLIP_MAX)localStorage.setItem('monotile-clip',txt);else localStorage.removeItem('monotile-clip');
  }catch(e){}
}
// what Paste would put down: this tab's copy, or a newer one made in another tab
function clipGet(){
  try{
    const o=JSON.parse(localStorage.getItem('monotile-clip')||'null'),num=v=>typeof v==='number'&&Number.isFinite(v);
    if(o&&o.clip===1&&num(o.t)&&(!clipMem||o.t>clipMem.t)&&Array.isArray(o.B)&&o.B.length===4&&o.B.every(num)&&Math.abs(o.B[0]*o.B[3]-o.B[1]*o.B[2])>1e-9
      &&num(o.N)&&o.N>0&&Array.isArray(o.c)&&o.c.length===2&&o.c.every(num)){
      const pics=picsRead(o.pics),art=artRead(o.art,G.fixed?G.kinds.length:1,G.fixed?G.sym:undefined);photosCheck(art,pics,false);  // (the pictures of copied photos come along; a copy without one is passed over)
      const gs=[...new Set(art.map(r=>r.g))];
      if(gs.length){picsAdd(pics);clipMem={t:o.t,B:o.B,N:o.N,c:o.c,gs};}
    }
  }catch(e){}
  return clipMem;
}
// put a copy down with its middle at `at` (grid units; null = where it was), as one Undo step, and pick it
function clipPut(clip,at,words){
  const B0=[...clip.B,0,0],k=S.N/clip.N,L=comp(invA(Bm()),comp([k,0,0,k,0,0],B0)),c1=ap(L,...clip.c),to=at||c1;
  const A=[L[0],L[1],L[2],L[3],to[0]-c1[0],to[1]-c1[1]],ly=paintLayer()||layersOf(S).at(-1).id;
  // a pasted group is a new group of its own (I8 step 3): the parts keep their names but get unused group numbers
  const used=new Set(S.art.map(r=>r.g.gi)),gmap=new Map();let nxt=1;
  const gs=clip.gs.map(g=>{const o=affineRecipe(g,A,[k,0,0,k,0,0]);delete o.live;if(ly>1)o.ly=ly;else delete o.ly;
    if(o.gi){if(!gmap.has(o.gi)){while(used.has(nxt))nxt++;gmap.set(o.gi,nxt);used.add(nxt);}o.gi=gmap.get(o.gi);}return o;});
  {const ids=picIdsOf(S.art);for(const g of gs)if(g.k==='photo')ids.add(g.id);if(ids.size>PHOTO_MAX){say(`A design can hold ${PHOTO_MAX} photos at most. Delete one first.`);return;}}
  const before=copy(S),recs=[];for(const g of gs)for(const r of recordsFor(g))recs.push(r);
  if(!recs.length){say('There was nothing to put down.');return;}
  if(!(tool==='paint'&&paintTool==='select'))cmdPaint('select');
  S.art=S.art.concat(recs);remember(before);
  const items=gs.map(g=>({g,h:[1,0,0,1,0,0]}));sel={items,...selBox(items,screen()),art:S.art};
  refresh();syncSelBar();say(`${words} ${clipN(gs.length)}. Drag to move ${gs.length===1?'it':'them'}; Undo takes ${gs.length===1?'it':'them'} away.`);
}
function copyNow(){const clip=clipFrom(selNow());if(!clip)return false;clipKeep(clip);say(`Copied ${clipN(clip.gs.length)}. Paste with Ctrl+V, here or in another design.`);return true;}
function cutNow(){const n=selNow()&&!sel.old?sel.items.length:0;if(!copyNow())return;selDelete();say(`Cut ${clipN(n)}. Paste with Ctrl+V; Undo brings ${n===1?'it':'them'} back here.`);}
function pasteNow(){
  const clip=clipGet();if(!clip){say('Nothing is copied yet. Pick strokes with Select (V) and press Ctrl+C.');return;}
  clipPut(clip,hover&&!drag?toGridM(screen(),...hover):null,'Pasted');
}
function dupNow(){
  const s=selNow(),clip=clipFrom(s);if(!clip)return;
  const M=screen(),c=P(M,...s.c);clipPut(clip,toGridM(M,c[0]+16,c[1]+16),'Duplicated');
}
