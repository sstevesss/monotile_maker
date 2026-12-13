// ---------- breed, replay ----------
function mutate(strength){
  const M={...basis(val('rot')),s:1},N=S.N; // push measures in screen units (S.N*M.s): without s it moves nothing
  for(let i=0;i<1+Math.ceil(strength/3);i++){
    const from=[Math.random()*N,Math.random()*N],a=Math.random()*7,R=N*(0.18+Math.random()*0.22),len=R*(0.15+strength*0.05);
    const st=copy(S),f=push(from,[from[0]+Math.cos(a)*len,from[1]+Math.sin(a)*len],st,R,M);S.art=artPushed(st.art,f);
  }
  if($('one').checked)return tidy();
  return true;
}
function child(){const parent=copy(S);let t;for(let i=0;i<6;i++){load(parent);if(mutate(val('wild'))){break;}}t=copy(S);load(parent);return t;}
function breed(){
  $('breed').hidden=false;const grid=$('grid');grid.innerHTML='';
  const parent=copy(S),kids=[parent,...Array.from({length:8},child)];
  kids.forEach((kid,i)=>{
    const b=document.createElement('button'),c=document.createElement('canvas');c.width=c.height=240;
    b.title=i?'Variation '+i+': click to make it your tile':'Your tile now';b.setAttribute('aria-pressed',!i);b.append(c);grid.append(b);
    load(kid);cache=null;
    const s=240*0.42/S.N,m=basis(val('rot')),M={a:m.a*s,b:m.b*s,c:m.c*s,d:m.d*s,s};
    M.e=120-(M.a+M.c)*S.N/2;M.f=120-(M.b+M.d)*S.N/2;
    render(c.getContext('2d'),M,240,240,1,{lines:true,centre:true});
    b.onclick=()=>{if(i){remember(copy(S));load(kid);refresh();}breed();};
  });
  load(parent);cache=null;redraw();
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
