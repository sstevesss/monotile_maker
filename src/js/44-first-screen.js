// ---------- the first screen (reviews/20g) ----------
// A first visit (the welcome note's own condition, 29b; not a link with a design) opens on a creature instead of on plain
// squares: the same one every time (FIRST_SEED), grown out of straight sides, the eyes popping in at the end. It is nobody's
// design yet: no Undo step, not saved, not in My designs, until something about it changes (firstHolds, asked by autosave);
// then it is like any other. var: autosave is asked while the page starts.
var firstSt=null;   // {sig: the creature as it was made, grow: the running animation}
var firstPlain=null;   // what a first visit would have shown without the creature
const FIRST_SEED=681,GROW_MS=900,POP_MS=260;
const stillPlease=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// is the creature still untouched? Then nothing is stored.
function firstHolds(){
  if(!firstSt)return false;
  // (colours chosen by hand are a change too: they are kept, with the creature)
  if(firstSt.grow||gallerySig()===firstSt.sig&&MONO.join()===firstSt.cols)return true;
  firstSt=null;return false;
}
// show what is on screen without any of it counting as a change
function firstShow(){$('family').value='';cache=null;photoRefill();redraw();showMode();syncControls();mineSync();}
// Plain tile and the tour: an untouched creature goes, and the page is as it was before it
function firstDrop(){
  firstGrown();
  if(!firstHolds())return false;
  firstSt=null;firstSquares();firstShow();return true;
}
// the plain squares back, with their colours and sliders; not yet a change of anyone's
function firstSquares(){
  const p=firstPlain;load(p.tile);pristine=p.pristine;useTheme($('theme').value=p.theme);for(const id of ['angle','stretch','smooth'])setSlider(id,p[id]);
  cache=null;galleryBase[galleryKey()]=gallerySig();
}
// straight to the end of the growing (a press, a key, a hidden page, a slow frame)
function firstGrown(){
  const g=firstSt&&firstSt.grow;if(!g)return;
  cancelAnimationFrame(g.id);firstSt.grow=null;S.art=g.art;cache=null;redraw();
}
// the sides slide from straight to curved (as the characters' window does, 14b), then the eyes pop in
function firstGrow(to){
  const art=S.art,flat=curveFlats(to),Z=flat.map(f=>evenly(f.pts,90)[0]),A=flat.map(f=>evenly([f.pts[0],f.pts[f.pts.length-1]],90)[0]);
  const at=e=>to.lp.map(l=>{const pts=l.flatMap(i=>A[i].slice(1).map((p,j)=>lerp(p,Z[i][j+1],e)));return {pts,chord:pts,raw:pts,js:[]};});
  const g=firstSt.grow={art,id:0};let t0=0,last=0,settle=2;   // (the first frames of a page are slow whatever is drawn: the clock starts after them)
  S.art=NOART;cache=[at(0)];redraw();
  const step=t=>{
    if(!firstSt||firstSt.grow!==g)return;
    if(settle){settle--;g.id=requestAnimationFrame(step);return;}
    if(!t0)t0=last=t;
    if(t-last>150||document.hidden){firstGrown();return;}
    last=t;const x=(t-t0)/GROW_MS,u=(t-t0-GROW_MS)/POP_MS;
    if(x<1){const e=x*x*(3-2*x);cache=[at(e)];}
    else if(u<1){
      // out a little past full size, then back
      const k=Math.max(0.05,1+2.7*(u-1)**3+1.7*(u-1)**2);cache=null;
      S.art=art.map(r=>({...r,g:{...r.g,F:r.g.F.map(v=>v*k)}}));
    }else{firstGrown();return;}
    redraw();g.id=requestAnimationFrame(step);
  };
  g.id=requestAnimationFrame(step);
}
function firstStart(){
  if($('hello').hidden||aperOn()||edited())return;
  firstPlain={tile:copy(S),pristine,theme:$('theme').value,angle:val('angle'),stretch:val('stretch'),smooth:val('smooth')};
  const got=surpriseTile(seeded(FIRST_SEED),1);
  pristine=copy(S);   // (nothing of anyone's to lose yet)
  firstShow();
  firstSt={sig:gallerySig(),cols:MONO.join(),grow:null};galleryBase[galleryKey()]=firstSt.sig;
  if(got.to&&!stillPlease()&&!document.hidden)firstGrow(got.to);
}
// any press or key ends the growing at once, before it does anything else
for(const type of ['pointerdown','keydown','wheel'])addEventListener(type,firstGrown,{capture:true,passive:true});
addEventListener('visibilitychange',firstGrown,true);
// the note's buttons
$('helloSurprise').onclick=()=>{
  firstGrown();$('surprise').onclick({quiet:true});
  if(!stillPlease())cv.animate([{opacity:0.3},{opacity:1}],{duration:260,easing:'ease-out'});
};
$('helloOk').onclick=()=>{
  // after surprises: the plain squares as one more Undo step
  if(!firstDrop()&&firstPlain&&(edited()||S.art.length))plainStep();
  hideHello();
};
firstStart();
// the plain squares as one more Undo step (the note's Plain tile; the tour after surprises, 41)
function plainStep(){
  const before=copy(S);before.view={...viewNow(),smooth:val('smooth'),theme:themeNow()};newDesign();
  if(firstPlain)firstSquares();else{surpriseStart('p1',S.count,90,1,+$('smooth').defaultValue);galleryBase[galleryKey()]=gallerySig();}
  remember(before);refresh();
}
