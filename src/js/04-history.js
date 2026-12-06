// ---------- history ----------
let past=[],future=[];
// Undo keeps 150 steps, fewer once there are many different versions of the drawing to hold.
const PAINT_VERSIONS=80;
function remember(before){
  past.push(before);if(past.length>150)past.shift();future=[];if(!aperOn())showRedo(false);
  const held=new Set();
  for(let i=past.length-1;i>=0;i--){
    for(const a of past[i].paint)if(a)held.add(a);
    if(held.size>PAINT_VERSIONS){past.splice(0,i+1);break;}
  }
}
function commit(fn){const before=copy(S);fn();cache=null;morphPaint(before);remember(before);refresh();}
function undo(){curveSettle();if(drag||!past.length)return;stopReplay();future.push(copy(S));load(past.pop());if(typeof curGrad==='function')curGrad();refresh();showRedo(true);}
function redo(){curveSettle();if(drag||!future.length)return;stopReplay();past.push(copy(S));load(future.pop());if(typeof curGrad==='function')curGrad();refresh();showRedo(future.length>0);}

