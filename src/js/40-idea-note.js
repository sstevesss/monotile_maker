// ---------- the idea note (I1, owner 2026-12-16) ----------
// Someone who only tries the app briefly may never open the menu, so once, on a first visit (nothing saved yet), after a minute of
// actually using the page, a small note fades in beside the view bar inviting them to suggest an idea. It is a plain link to the
// ideas board (IDEAS_URL, 28d), goes away by itself after IDEA_SHOW_MS (not while the pointer is on it), and never comes back:
// `monotile-ideatip` remembers that it was shown, and so does using Suggest an idea. Computers and tablets only (phones have no room
// beside their toolbar). The time counts only while the page is visible, after a first press or key; it waits while drawing, while a
// window or the welcome note is open and with the buttons hidden. Tests set window.noIdeaTip (tests/common.py) and lower IDEA_MS.
let IDEA_MS=60000,IDEA_SHOW_MS=25000;
const ideaFresh=(()=>{try{return !localStorage.getItem('monotile-ideatip')&&!localStorage.getItem('monotile');}catch(e){return false;}})();
let ideaUsed=0,ideaGoing=false,ideaTimer=0,ideaLeft=0;
function ideaSeen(){try{localStorage.setItem('monotile-ideatip','1');}catch(e){}}
function ideaPlace(){
  const r=$('viewPill').getBoundingClientRect(),t=$('ideaTip'),w=t.offsetWidth,room=r.left-12-($('undoPill').getBoundingClientRect().right||0);
  if(room>w+10){t.style.right=(innerWidth-r.left+10)+'px';t.style.bottom=(innerHeight-r.bottom)+'px';}
  else{t.style.right=(innerWidth-r.right)+'px';t.style.bottom=(innerHeight-r.top+10)+'px';}
}
function ideaHide(){
  const t=$('ideaTip');clearTimeout(ideaLeft);if(t.hidden)return;
  t.classList.remove('on');setTimeout(()=>{t.hidden=true;},400);
}
function ideaShow(){
  const t=$('ideaTip');ideaSeen();t.hidden=false;ideaPlace();
  requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('on')));
  const later=()=>{clearTimeout(ideaLeft);ideaLeft=setTimeout(()=>{if(t.matches(':hover'))later();else ideaHide();},IDEA_SHOW_MS);};later();
}
const ideaWaits=()=>document.hidden||!!tour||!!drag||document.body.classList.contains('drawing')||document.body.classList.contains('bare')||phone()
  ||!!document.querySelector('dialog[open]')||!$('hello').hidden||!$('ask').hidden;
function ideaTick(){
  if(window.noIdeaTip||!ideaFresh||!ideaGoing){clearInterval(ideaTimer);return;}
  if(document.hidden)return;
  ideaUsed+=250;
  if(ideaUsed>=IDEA_MS&&!ideaWaits()){ideaGoing=false;clearInterval(ideaTimer);ideaShow();}
}
if(ideaFresh){
  const start=()=>{if(ideaGoing||ideaUsed)return;ideaGoing=true;ideaTimer=setInterval(ideaTick,250);};
  addEventListener('pointerdown',start,{capture:true,once:true});addEventListener('keydown',start,{capture:true,once:true});
}
$('ideaGo').href=IDEAS_URL;
$('ideaGo').onclick=()=>{ideaSeen();ideaHide();say('The ideas board opens on GitHub in a new tab. Thank you!');};
$('ideaX').onclick=()=>ideaHide();
addEventListener('resize',()=>{if(!$('ideaTip').hidden)ideaPlace();});
