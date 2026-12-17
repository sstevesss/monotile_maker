// ---------- the brush window, step 2 (I7): outlines, ready shapes, Spin copies, sliding to the join, first size ----------
// Outline: Shape, Box, Ellipse and the ready shapes become a closed line of the line size in hand, so files need nothing new
function bwAs(q){return q&&bw.outline&&q.k==='fill'?{k:'line',p:r3p(q.loops[0].concat(q.loops[0].slice(0,2))),w:r3(val('bwSize')/100),c:q.c}:q;}
// ready shapes round the middle of the box (one brush width = 1, up is minus), as curves [x1,y1,x2,y2,x,y] from a start, or as corners.
// The petal stands on the middle, so Spin copies makes a flower of it at once.
const BW_READY=[
  ['Petal',[0,0],[[-0.28,-0.2,-0.2,-0.46,0,-0.46],[0.2,-0.46,0.28,-0.2,0,0]]],
  ['Leaf',[-0.45,0],[[-0.2,-0.3,0.2,-0.26,0.45,0],[0.2,0.26,-0.2,0.3,-0.45,0]]],
  ['Heart',[0,0.4],[[-0.64,-0.04,-0.42,-0.52,0,-0.2],[0.42,-0.52,0.64,-0.04,0,0.4]]],
  ['Star',null,Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2?0.19:0.45;return [r*Math.cos(a),r*Math.sin(a)];})],
  ['Triangle',null,[[0,-0.4],[0.44,0.34],[-0.44,0.34]]],
  ['Moon',[0.16,-0.43],[[-0.5,-0.43,-0.5,0.43,0.16,0.43],[-0.16,0.25,-0.16,-0.25,0.16,-0.43]]]
];
function bwReadyLoop([,from,seg]){
  if(!from)return seg.flat();const o=[];let a=from;
  for(const s of seg){for(let i=0;i<14;i++){const t=i/14,u=1-t;for(const j of [0,1])o.push(u*u*u*a[j]+3*u*u*t*s[j]+3*u*t*t*s[2+j]+t*t*t*s[4+j]);}a=[s[4],s[5]];}
  return o;
}
for(const r of BW_READY){
  const b=document.createElement('button'),l=bwReadyLoop(r);let d='';for(let i=0;i<l.length;i+=2){const k=r[0]==='Petal'?38:20;d+=(i?'L':'M')+(12+l[i]*k).toFixed(1)+' '+(12+(l[i+1]+(k>20?0.23:0))*k).toFixed(1);}
  b.dataset.bwr=r[0];b.title='Add a '+r[0].toLowerCase()+' in the middle, picked and ready to move';b.setAttribute('aria-label',r[0]);b.innerHTML=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${d}Z" fill="currentColor"/></svg>`;
  b.onclick=()=>{const k=Math.min(1,Math.max(0.4,bwLen())),c=bwLen()/2;bw.tool='sel';bwCommit(bw.art.concat([bwAs({k:'fill',loops:[r3p(l.map((v,i)=>v*k+(i%2?0:c)))],c:$('bwInk').value.toLowerCase(),kp:bw.ly==='keep'})]).map(q=>'kp' in q?q:{...q,kp:bw.ly==='keep'}),[bw.art.length]);};
  $('bwReady').append(b);
}
$('bwOutline').onclick=()=>{bw.outline=!bw.outline;pressed($('bwOutline'),bw.outline);};
// Spin copies: the picked parts, repeated in a ring round the middle of the box (the small cross)
function bwSpin(){
  const ids=bwPicks(),n=+$('bwSpinN').value,c=bwLen()/2;if(!ids.length)return;bwSettle();
  if(bw.art.length+ids.length*(n-1)>400){svgSay('That would be too many parts: a brush can have 400.');return;}
  let art=bw.art,all=ids.slice();
  for(let j=1;j<n;j++){const t=j*2*Math.PI/n,C=Math.cos(t),s=Math.sin(t),m=bwChange(bw.art,ids,(u,v)=>[c+(u-c)*C-v*s,(u-c)*s+v*C]);for(const i of ids){all.push(art.length);art=art.concat([m[i]]);}}
  bwCommit(art,all);
}
$('bwSpin').onclick=bwSpin;
// Slide to the join: every part goes half a step along, and the ones that leave the end come in at the start. The copies are a step
// apart, so the stroke looks the same, but the place where two copies meet is now in the middle of the box. Nothing is cut.
function bwJoin(){
  if(!bw.art.length||bw.mode==='one')return;bwSettle();const st=bwStep(),c=bwLen()/2,ids=bwPicks();
  bwCommit(bw.art.map((q,i)=>{const b=bwBounds(bw.art,[i]),m=(b[0]+b[2])/2+st/2-c,by=st/2-st*Math.floor(m/st+0.5);return bwChange([q],[0],(u,v)=>[u+by,v])[0];}),ids);
}
$('bwJoin').onclick=bwJoin;
// with parts picked, the two colour buttons change those parts (else only what is drawn from now on)
function bwKind(ly){
  const ids=bwPicks();bwSettle();
  if(!ids.length||ly===bw.ly){bw.ly=ly;syncBw();bwDraw();return;}
  const s=new Set(ids),art=bw.art.map((q,i)=>s.has(i)?{...q,kp:ly==='keep'}:q);bw.ly=ly;bwCommit(art,ids);
}
for(const b of document.querySelectorAll('[data-bwc]'))b.onclick=()=>bwKind(b.dataset.bwc);
// after Save and use, or Try it: a new brush starts big enough to see, and the message says what happened to it
function bwWelcome(pb,keep){
  let big='';
  if(!bw.edit&&!pb.one&&!aperDoodling()){const s=screen().s;if(val('pen')*bu()*s<34){setSlider('pen',Math.min(6,Math.ceil(400/(s*bu()))/10));big=` The size is now ${val('pen')}, so you can see it.`;}}
  say((keep?`"${brushName(pb)}" is saved with your brushes.`:`Trying "${brushName(pb)}". It is not kept for next time: to keep it, choose Edit in the brush library, then Save and use.`)+(pb.f?' It paints in the colour in hand.':'')+big);
}
