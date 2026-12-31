// ---------- history ----------
let past=[],future=[];
// Undo keeps 150 steps, fewer once there are many different versions of the drawing to hold.
const PAINT_VERSIONS=80;
// Strokes: a push over a busy painting moves every stroke, and each step then holds its own copy of them all (about 5 MB
// for 1,000 strokes). The oldest steps go once the strokes held only by Undo pass UNDO_BYTES, but never the last UNDO_LEAST.
let UNDO_BYTES=120e6;const UNDO_LEAST=10;
// roughly the memory of the strokes in list a that are not in list b (the step before), worked out once per pair
const artNews=new WeakMap();
function artNew(a,b){
  if(!a||a===b||!a.length)return 0;
  const was=artNews.get(a);if(was&&was.b===b)return was.n;
  const recs=new Set(b),seen=new Set(b.map(r=>r.g));let n=0;
  for(const r of a){
    if(recs.has(r))continue;n+=250;const g=r.g;if(seen.has(g))continue;seen.add(g);
    n+=500;for(const l of [g.p,g.ws,g.cs,...(g.loops||[])])if(l)n+=8*l.length;
  }
  artNews.set(a,{b,n});return n;
}
// Get mine back (20b, 17): the last tile the person really made, still on offer while only untouched kinds have been tried since.
// It stays through the first five edits of the new kind; a change of kind holds on to it (mineHold) and does not count. var: start-up code comes through refresh before 17 has run
var lastMade=null,mineHold=false;
function remember(before){
  if(!mineHold&&lastMade&&(lastMade.edits=(lastMade.edits||0)+1)>5)lastMade=null;
  past.push(before);if(past.length>150)past.shift();future=[];if(!aperOn())showRedo(false);
  const held=new Set();
  for(let i=past.length-1;i>=0;i--){
    for(const a of past[i].paint)if(a)held.add(a);
    if(held.size>PAINT_VERSIONS){past.splice(0,i+1);break;}
  }
  let bytes=0;
  for(let i=past.length-1;i>=0;i--){
    bytes+=artNew(past[i].art,i<past.length-1?past[i+1].art:S.art);
    if(bytes>UNDO_BYTES&&past.length-i>UNDO_LEAST){past.splice(0,i+1);break;}
  }
}
function commit(fn){const before=copy(S);fn();cache=null;const carry=morphPaint(before);fillsFollow(before,carry);remember(before);refresh();}
// A step that moved the view sliders (a change of kind moves the corner angle and stretch, Fit my shape turns the view as
// well, Smooth step and a new plain tile may turn Smooth edges up) keeps what they were in `view`, so Undo and Redo put them back with the tile. Ordinary steps have no `view`.
const viewNow=()=>({angle:val('angle'),stretch:val('stretch'),smooth:val('smooth')});
// (a step that changes the tile colours with the design keeps them in its view too: a person's own mix as well)
const themeNow=()=>({name:$('theme').value,mix:THEMES[MY_MIX]});
function themeBack(t){if(t.mix)keepMix(t.mix);useTheme($('theme').value=t.name);inkPreviews();}
const viewWith=b=>{const c=copy(S);if(b.view)c.view=Object.fromEntries(Object.keys(b.view).map(k=>[k,k==='theme'?themeNow():val(k)]));return c;};
function undo(){curveSettle();if(!drag&&cornersBack())return;if(drag||!past.length)return;stopReplay();{const b=past.pop();galleryStepOut(b,future);future.push(viewWith(b));load(b);if(b.view)fitSet(b.view);}curGrad();refresh();syncSelBar();showRedo(true);}
function redo(){curveSettle();if(drag||!future.length)return;stopReplay();{const b=future.pop();galleryStepOut(b);past.push(viewWith(b));load(b);if(b.view)fitSet(b.view);}curGrad();refresh();syncSelBar();showRedo(future.length>0);}

