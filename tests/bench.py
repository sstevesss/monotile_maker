"""Speed check in milliseconds. Run before and after a change:  python tests/bench.py
Numbers depend on the computer, so only compare runs made on the same one."""
from common import page_with_hooks

HOOK = ("get S(){return S},set cache(v){cache=v},push,pushPaint,tidy,copy,fresh,roundest,soften,refresh,draw,"
        "project,screen,pushRadius,setSlider")

MAIN = """()=>{
const R={},T=__t,$=id=>document.getElementById(id),
 time=(name,fn,n=5)=>{const t=performance.now();for(let i=0;i<n;i++)fn(i);R[name]=+((performance.now()-t)/n).toFixed(1);};
for(const [N,sym] of [[32,'p1'],[32,'pgg'],[64,'p1'],[64,'pgg'],[36,'p3'],[72,'p3'],[72,'p6'],[72,'p31m']]){
  const tag=N+' '+sym+' ';
  $('detail').value=N;$('sym').value=sym;T.fresh(N,sym,1);T.refresh();T.draw();
  const M=T.screen(),R0=T.pushRadius(M),start=T.copy(T.S),from=[N*0.9,N*0.4];
  time(tag+'push move',i=>{T.push(from,[from[0]+3+i,from[1]+2],start,R0,M);T.cache=null;T.draw();},8);
  const a=new Uint8Array(768*768);for(let i=0;i<a.length;i++)a[i]=(i>>9)%3;a.stamp=999;T.S.paint=[a,null];T.cache=null;
  time(tag+'painted push move',i=>{T.push(from,[from[0]+3+i,from[1]+2],start,R0,M);T.draw();},4);
  const st=T.copy(start);st.paint=[a,null];const f=T.push(from,[from[0]+4,from[1]+2],st,R0,M);
  time(tag+'painted push release',()=>T.pushPaint(st,f),3);
  time(tag+'autosave painted',()=>JSON.stringify(T.project()),3);
  time(tag+'smooth step',()=>T.soften(),2);
}
return R;}"""

APERIODIC = """async()=>{
const R={},$=id=>document.getElementById(id),wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
$('amode').click();await wait();
for(const kind of ['spectre','hat','penrose','kite','ab','bee']){
  let t=performance.now();$('akind').value=kind;$('akind').onchange();R[kind+' switch to']=+(performance.now()-t).toFixed(1);await wait();
  const ctx=$('ac').getContext('2d');
  for(const z of [26,6]){
    __t.setSlider('azoom',z);await wait();
    t=performance.now();for(let i=0;i<10;i++){$('azoom').dispatchEvent(new Event('input'));await new Promise(r=>requestAnimationFrame(r));ctx.getImageData(0,0,1,1);}
    R[kind+' frame zoom '+z]=+((performance.now()-t)/10).toFixed(1);
  }
  __t.setSlider('azoom',26);
}
return R;}"""

with page_with_hooks(HOOK, 1280, 900) as (page, errors):
    page.evaluate("localStorage.clear()")
    page.reload()
    page.wait_for_timeout(300)
    for script in (MAIN, APERIODIC):
        for name, ms in page.evaluate(script).items():
            print(f"{name:36}{ms:>9}")
    print("errors", errors)
