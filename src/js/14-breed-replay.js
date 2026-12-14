// ---------- random changes (Surprise me), replay ----------
function mutate(strength){
  const M={...basis(val('rot')),s:1},N=S.N; // push measures in screen units (S.N*M.s): without s it moves nothing
  for(let i=0;i<1+Math.ceil(strength/3);i++){
    const from=[Math.random()*N,Math.random()*N],a=Math.random()*7,R=N*(0.18+Math.random()*0.22),len=R*(0.15+strength*0.05);
    const st=copy(S),f=push(from,[from[0]+Math.cos(a)*len,from[1]+Math.sin(a)*len],st,R,M);S.art=artPushed(st.art,f);
  }
  if($('one').checked)return tidy();
  return true;
}
let timer=null,latest=null;
function stopReplay(){if(!timer)return;clearInterval(timer);timer=null;load(latest);cache=null;$('replay').textContent='Play my editing history';say('');redraw();}
function replay(){
  if(timer){stopReplay();return;}
  if(!past.length){say('Nothing to replay yet. Make a few edits first.');return;}
  latest=copy(S);const frames=[...past,latest];let i=0;
  $('replay').textContent='Stop replay';
  const step=()=>{if(i>=frames.length){stopReplay();return;}load(frames[i++]);cache=null;redraw();say(`Replay ${i} / ${frames.length}`);};
  step();timer=setInterval(step,Math.max(90,Math.min(500,8000/frames.length)));
}
