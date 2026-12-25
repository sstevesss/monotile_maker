// ---------- right-click: the other one of two ----------
// On the drawing, a right-click swaps whatever has exactly two choices with the tool in hand (owner, 2026-12-12):
// Curves: the point under the pointer, smooth or sharp. Grow and Carve: each other. Brushes and stamps: the eraser, and back
// to what was in hand. Closed shapes: filled or outline. Fill: one colour or a gradient. Other tools have no pair, so it does
// nothing there. The browser's own menu stays away from the drawing. Pressing the right button while drawing changes nothing
// (browsers send no new press then), and neither does a long press on a touch screen
// (that, and a pen's side button, opens the quick wheel: 38).
let eraseBack='pencil';
function rightClick(at,aperiodic){
  if(aperiodic?!aperDoodling():$('morph').checked)return;
  if(!aperiodic&&spiralOn()&&spiral.kind==='solid')return;   // (07c) right click: not yet on a solid
  if(!aperiodic&&tool==='curve'){curveFlip(at);return;}
  if(!aperiodic&&(tool==='add'||tool==='remove')){const t=tool==='add'?'remove':'add';setTool(t);say(t==='add'?'Grow':'Carve');redraw();return;}
  if(!aperiodic&&tool!=='paint')return;
  if(paintTool==='erase'){setPaintTool(eraseBack);say('Eraser put down');}
  else if(isBrush(paintTool)||(paintTool==='stamp'||paintTool==='text')&&!aperiodic){eraseBack=paintTool;setPaintTool('erase');say('Eraser. Right-click again to go back');}
  else if(aperiodic)return;
  else if(isShape(paintTool)&&paintTool!=='line'){const f=$('filled');f.checked=!f.checked;f.dispatchEvent(new Event('change'));say(f.checked?'Shapes are filled':'Shapes are outlines');}
  else if(paintTool==='fill'){fillKind=fillKind==='gradient'?'plain':'gradient';setPaintTool('fill');say(fillKind==='gradient'?'Fill: gradient':'Fill: one colour');}
  redraw();
}
// Curves: pick the point under the pointer and turn it smooth or sharp, as the panel's buttons do (one Undo step)
function curveFlip(at){
  if(lockedSay())return;
  curveSettle();curveFocus(at);let h=curveHit(at);
  if(cSel&&!h){cSel=null;curveFocus(at,true);h=curveHit(at);}
  if(!h||h.curve){say('Right-click a point to switch it between smooth and sharp.');curveUi();redraw();return;}
  // a handle belongs to the point beside it
  cSel={i:h.i,j:h.j%3?Math.round(h.j/3)*3:h.j,s:cFocus.s,t:cFocus.t};
  const cur=selAnchor();if(!cur){say('Edges meet here, so this point stays as it is.');curveUi();redraw();return;}
  const on=!cur.sm[cSel.i][cSel.j/3];curveSmooth(on);
  const now=selAnchor();if(now&&!!now.sm[cSel.i][cSel.j/3]===on)say(on?'Smooth point':'Sharp point');
  redraw();
}
for(const id of ['c','ac']){
  $(id).addEventListener('contextmenu',e=>e.preventDefault());
  $(id).addEventListener('pointerdown',e=>{if(e.button!==2||e.pointerType==='touch'||e.ctrlKey&&e.buttons===1)return;e.preventDefault();if(id==='c'&&spiralOn()&&spiral.kind==='solid')return;if(e.pointerType==='pen'){if(phone())wheelOpen(e.clientX,e.clientY);else ringSpring(e.clientX,e.clientY);}else rightClick(pos(e),id==='ac');});
}
