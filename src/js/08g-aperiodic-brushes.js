// ---------- P13: the paint panel's brushes for aperiodic doodles ----------
// An aperiodic doodle {c,w,p,on} may also carry the look of a tile-editor line recipe: op (opacity), sf (soft edge),
// fx/fs (Neon or Metallic), e (eraser), mg 'vine' or 'pat' with sd (seed) and pb (pattern brush). Doodles with any of
// those (or a see-through ink) are drawn by drawRec into one picture per tile shape, which every copy of that shape reuses
// (27b); plain ones are drawn as before.
const APER_LOOK=['op','sf','fx','fs','fc','e','mg','sd','pb'];
// the paint tools a doodle can use (the rest stay tile-editor only)
const APER_TOOLS=['pencil','vine','pattern','erase'];
// the panel's Size (0.3-6, as cell edges in the tile editor) times this is the doodle's width in tile edges
const APER_PEN=0.1;
const aperRich=d=>d.c.length===9||APER_LOOK.some(k=>d[k]!==undefined);
// the brush in hand as a doodle: its colour and look fields (paint panel: brush, eraser, opacity, soft edge, effect)
function aperLook(){
  const t=APER_TOOLS.includes(paintTool)?paintTool:'pencil',o={},op=Math.round(val('op'))/100;
  if(t==='erase'){o.e=1;if(op<1)o.op=op;const sf=val('esoft')/100;if(sf>0)o.sf=r3(sf);return {c:'#000000',o};}
  if(op<1)o.op=op;
  if(t==='pencil'&&brushStyle==='soft')o.sf=r3(val('soft')/100);
  if(t==='vine'){o.mg='vine';o.sd=Math.floor(Math.random()*4294967296);}
  if(t==='pattern'&&curBrush){o.mg='pat';o.pb=curBrush;o.sd=Math.floor(Math.random()*4294967296);}
  if(paintFx!=='flat'){o.fx=paintFx==='neon'?'n':'m';o.fs=r3(val('fxs')/100);if(paintFx==='neon'&&val('fxc')<100)o.fc=r3(val('fxc')/100);}
  return {c:ink,o};
}
// check a saved doodle's look fields (files and links come from anywhere); returns them, or throws
function aperLookRead(k){
  const bad=()=>{throw new Error('bad');},num=v=>typeof v==='number'&&Number.isFinite(v),o={};
  // (other fields are left out, as older pages did)
  if(k.op!==undefined){if(!num(k.op)||k.op<=0||k.op>1)bad();if(k.op<1)o.op=k.op;}
  if(k.sf!==undefined){if(!num(k.sf)||k.sf<0||k.sf>1||k.mg)bad();if(k.sf>0)o.sf=k.sf;}
  if(k.e!==undefined){if(k.e!==1||k.mg||k.fx)bad();o.e=1;}
  if(k.fx!==undefined||k.fs!==undefined){if((k.fx!=='n'&&k.fx!=='m')||!num(k.fs)||k.fs<0||k.fs>1)bad();o.fx=k.fx;o.fs=k.fs;}
  if(k.fc!==undefined){if(k.fx!=='n'||!num(k.fc)||k.fc<0||k.fc>1)bad();if(k.fc<1)o.fc=k.fc;}
  if(k.mg!==undefined){if((k.mg!=='vine'&&k.mg!=='pat')||!Number.isInteger(k.sd)||k.sd<0||k.sd>4294967295)bad();o.mg=k.mg;o.sd=k.sd;
    if(k.mg==='pat')o.pb=readBrush(k.pb);else if(k.pb!==undefined)bad();}
  else if(k.sd!==undefined||k.pb!==undefined)bad();
  return o;
}
// a doodle bent onto its tile (pts: [[x,y],...] in the tile's own units) as a line recipe
function aperRecipe(d,pts){
  const p=new Array(pts.length*2);for(let i=0;i<pts.length;i++){p[2*i]=pts[i][0];p[2*i+1]=pts[i][1];}
  const g={k:'line',p,w:d.w,c:d.c};for(const f of APER_LOOK)if(d[f]!==undefined)g[f]=d[f];return g;
}
// draw recipe g on c (whose transform takes tile units to the picture's pixels, already clipped to the tile), as the tile
// editor's drawGroup does for one copy: see-through, soft and effect strokes go through a scratch canvas laid on once
let aperScratch=null;
const I6=[1,0,0,1,0,0];
function aperDrawRec(c,g){
  const a=opOf(g),soft=g.sf&&SOFT_OK;
  if(!g.e&&a>=1&&!soft&&!(g.fx&&SOFT_OK)){drawRec(c,g,I6,I6);return;}
  const W=c.canvas.width,H=c.canvas.height;
  if(!aperScratch)aperScratch=document.createElement('canvas');
  if(aperScratch.width<W||aperScratch.height<H){aperScratch.width=Math.max(W,aperScratch.width);aperScratch.height=Math.max(H,aperScratch.height);}
  const t=aperScratch.getContext('2d'),m=c.getTransform(),b=[0,0,W,H];
  t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,W,H);t.setTransform(m);drawRec(t,g,I6,I6);
  c.save();c.setTransform(1,0,0,1,0,0);
  if(g.e){c.globalCompositeOperation='destination-out';c.globalAlpha=g.op||1;}else c.globalAlpha=a;
  if(g.fx&&SOFT_OK&&!g.e){
    fxLay(c,aperScratch,m,g,b,false,soft);c.restore();
    const core=g.fx==='n'?neonCore(g):null;
    if(core)coreLay(c,aperScratch,m,g,b,a,x=>drawRec(x,core,I6,I6));
    return;
  }
  if(soft)c.filter=`blur(${softPx(m,g)}px)`;
  c.drawImage(aperScratch,0,0,W,H,0,0,W,H);c.filter='none';c.restore();
}
// a tile shape's doodles as SVG, as svgLayer (08c) writes a layer: es the bent doodles in order (rich ones carry their
// recipe g; plain ones p, c, w), box [x0,y0,x1,y1] the tile's box in its own units, id a prefix for filter and mask ids
function aperSvg(es,box,id){
  const [x0,y0,x1,y1]=box,reg=`x="${svN(x0)}" y="${svN(y0)}" width="${svN(x1-x0)}" height="${svN(y1-y0)}"`;let out='',n=0;
  for(const e of es){
    if(!e.rich){out+=`<path d="M${(e.p.length>1?e.p:[e.p[0],e.p[0]]).map(q=>svP(q[0],q[1])).join('L')}" stroke="${e.c}" stroke-width="${svN(e.w)}"${SV_LINE}/>`;continue;}
    const g=e.g,a=opOf(g);
    // svgFx sizes its filter from the recipe's grid box: here that is the tile's own box
    gridBoxes.set(g,[x0,y0,x1,y1]);
    const soft=body=>{if(!g.sf)return body;const fid=id+'s'+(n++);
      return `<filter id="${fid}" filterUnits="userSpaceOnUse" ${reg}><feGaussianBlur stdDeviation="${svN(SOFT_BLUR*g.w*g.sf)}"/></filter><g filter="url(#${fid})">${body}</g>`;};
    if(g.e){let m=soft(svgRec(g,I6,I6,undefined,'#000000'));if(g.op&&g.op<1)m=`<g opacity="${svN(g.op)}">${m}</g>`;const mid=id+'e'+(n++);
      out=`<mask id="${mid}" maskUnits="userSpaceOnUse" ${reg}><rect ${reg} fill="#ffffff"/>${m}</mask><g mask="url(#${mid})">${out}</g>`;continue;}
    let m=soft(svgRec(g,I6,I6));
    if(g.fx)m=svgFx(g,[I6],I6,m,id+'f'+(n++));
    out+=a<1?`<g opacity="${svN(a)}">${m}</g>`:m;
  }
  return out;
}
