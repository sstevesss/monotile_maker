  // ---------- aperiodic: controls, switching editors, starting up ----------
  // (still inside the aperiodic closure, which 27a opens and 27g closes)
  // controls
  for(const name of Object.keys(THEMES))$('atheme').append(new Option(name));
  $('akind').onchange=()=>{
    const was=text();D={...D,tiling:$('akind').value};picked=-1;say('');remember(was);changed();
  };
  document.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{D={...D,which:b.dataset.side};picked=-1;panel();drawEdge();keep();});
  // Two-piece tilings have less room, so ready-made shapes are squashed until they fit
  $('ashape').onchange=()=>{
    const p=PRESETS[$('ashape').value];$('ashape').value='';if(!p)return;
    // (upside down as a last resort, which often fits better against the other side)
    for(const f of INK[D.tiling]?[1,0.75,0.55,0.4,0.28,-0.75,-0.4,-0.2]:[1]){
      const e_={smooth:p.smooth,pts:p.pts.map(([x,y])=>[x,INK[D.tiling]?y*f:y])};
      if(fits(withE(D,e_))){offer(e_,'');return;}
    }
    say('That shape will not fit beside the other side. Flatten the other one first.');
  };
  $('arandom').onclick=()=>{
    const rose=!!INK[D.tiling];
    for(let tries=0;tries<300;tries++){
      const n=2+(Math.random()*(rose?2:3)|0),pts=Array.from({length:n},(_,i)=>[(i+0.5+Math.random()*0.8-0.4)/n,(Math.random()-0.5)*(rose?0.28:0.5)]);
      const e_={pts,smooth:Math.random()<0.7};
      if(fits(withE(D,e_))){offer(e_,'');return;}
    }
  };
  $('asmooth').onchange=()=>{
    if(!offer({pts:E().pts,smooth:$('asmooth').checked},'That would make a tile cross itself. Move the dots in a little first.'))$('asmooth').checked=E().smooth;
  };
  let sliding=null;
  const setAngle=v=>{if(sliding===null)sliding=text();D={...D,angle:Math.max(10,Math.min(80,v))};changed();};
  const settle=()=>{if(sliding!==null){remember(sliding);sliding=null;}};
  $('ahat').addEventListener('input',()=>setAngle(val('ahat')));
  $('ahatN').addEventListener('input',()=>{const v=$('ahatN').valueAsNumber;if(v>=10&&v<=80)setAngle(v);});
  for(const id of ['ahat','ahatN'])$(id).addEventListener('change',()=>{setAngle(val('ahat'));settle();});
  document.querySelectorAll('[data-angle]').forEach(b=>b.onclick=()=>{setAngle(+b.dataset.angle);setSlider('ahat',D.angle);settle();});
  $('adel').onclick=()=>remove(picked);
  // Push (R1 batch 5, 27d2) and Pan show the tile settings, Doodle (the paint tools) the paint panel
  const setAtool=t=>{tool=t;document.querySelectorAll('[data-atool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.atool===t));aCursor();if(t!=='push'){over=null;picked=-1;}drawOver();
    if(t==='doodle'&&!APER_TOOLS.includes(paintTool))setPaintTool('pencil');document.body.dataset.adraw=t;};
  $('aclear2').onclick=()=>$('aclear').click();$('aback').onclick=()=>setAtool('push');
  document.querySelectorAll('[data-atool]').forEach(b=>b.onclick=()=>setAtool(b.dataset.atool));
  $('aclear').onclick=()=>{const mine=s=>INK[D.tiling]?s.on.startsWith(INK[D.tiling]):s.on===D.tiling;if(D.strokes.some(mine))edit(()=>{D={...D,strokes:D.strokes.filter(s=>!mine(s))};});};
  for(const id of ['atheme','aby','alines','anight'])$(id).onchange=()=>{draw();keep();};
  for(const id of ['azoom','azoomN','arot','arotN'])for(const type of ['input','change'])$(id).addEventListener(type,()=>draw());  // (the view is not part of the design: nothing to save)
  $('asave').onclick=()=>save('aperiodic-project.json',JSON.stringify(wrapSave('aperiodic',design(),meta)));
  $('aopen').onclick=()=>$('afile').click();
  $('afile').onchange=async()=>{const f=$('afile').files[0];$('afile').value='';if(f)openFile(await f.text(),f.name);};
  // open an upgraded saved design (see project files); throws, changing nothing, if it does not check out
  function open(w){const next=parse(w.design);enter();const was=textLook();D=next;picked=-1;setLook(w.design);if(was!==textLook())remember(was);changed();meta=w.meta;}

  // the full design from My designs, when the autosave did not fit (galleryBring, 30): no Undo step, nothing to save
  function reopen(w){D=parse(w.design);picked=-1;setLook(w.design);meta=w.meta;if(on){layout();rebuild();panel();drawEdge();draw();}}

  function enter(){
    if(on)return;galleryFlush();
    stopReplay();if($('jelly').checked)stopJelly();$('breed').hidden=true;drag=null;lasso=null;lassoOn=false;
    layout();on=true;document.body.dataset.aper='1';
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',false));$('amode').setAttribute('aria-pressed',true);
    say('Tiles that never repeat. Your other designs are kept.');changed();
    try{localStorage.setItem('monotile-aper-on','1');}catch(err){}
  }
  function leave(){
    if(!on)return;galleryFlush();  // a change of the last two seconds is kept before the other editor shows
    on=false;act=null;delete document.body.dataset.aper;$('amode').setAttribute('aria-pressed',false);say('');showMode();redraw();
    try{localStorage.removeItem('monotile-aper-on');}catch(err){}
  }
  // the buttons along the top act on whichever editor is showing
  for(const [id,fn] of [['undo',undo],['redo',redo],['view',()=>{pan=centre.slice();setSlider('azoom',26);setSlider('arot',0);draw();}],
      ['reset',()=>edit(()=>{const base=fresh_(),k=D.tiling;
        // only the tiling on screen goes back to its starting shape
        const mine=s=>INK[k]?s.on.startsWith(INK[k]):s.on===k;
        D={...D,strokes:D.strokes.filter(s=>!mine(s)),...(k==='spectre'?{pts:base.pts,smooth:base.smooth}:k==='hat'?{angle:60}:PAIRS[k]?{[PAIRS[k].store]:base[PAIRS[k].store]}:SOLO[k]?{[SOLO[k]]:base[SOLO[k]]}:{})};picked=-1;})]]){
    const usual=$(id).onclick;$(id).onclick=ev=>on?fn():usual(ev);
  }
  $('amode').onclick=enter;
  document.querySelectorAll('[data-mode]').forEach(b=>{const usual=b.onclick;b.onclick=ev=>{leave();usual(ev);};});

  const TIPS={
    amode:'Tiles that cover the plane without ever repeating',akind:'Which never-repeating tiling to play with',ahat:'Proportions of the hat tile: 60 is the hat, 30 the turtle',edge:'Drag the blue dots; the red dashed line shows how far the held dot can go. Click the line to add a dot, double-click one to remove it',
    edgeHint:'Space, the middle button or two fingers also move the pattern',ashape:'Start from a ready-made edge',arandom:'Try a random edge',asmooth:'Curved edges, or straight lines between dots',adel:'Remove the highlighted dot',
    aclear:'Remove every doodle',aclear2:'Remove every doodle',aback:'Back to the tile shapes, edges and colours (the Push tool)',atheme:'Colour scheme',anight:'Dark tiles, so bright and neon paint glows. Saved with the design',edgeDetail:'The edge on its own, large, with its dots',aby:'What decides each tile’s colour',
    alines:'Show or hide the lines between tiles',azoom:'Make the tiles bigger or smaller',arot:'Turn the whole pattern',
    amm:'Real-world length of one short side of a tile, for SVG and 3D exports',
    adepth:'How tall the 3D print is',
    asave:'Save your shapes and doodles to a file',aopen:'Open a design you saved earlier (any version, one tile, two tiles or never repeating)'
  };
  for(const [id,tip] of Object.entries(TIPS)){const el=$(id);(el.closest('label,.sl')||el).title=tip;el.title=tip;}
  document.querySelector('[data-atool=move]').title='Drag to move the pattern. Space or the middle button does it with any tool';
  document.querySelector('[data-atool=push]').title='Push: drag an edge of a tile; every tile follows';
  document.querySelector('[data-atool=doodle]').title='Draw on a tile; every tile gets the same';

  try{const s=localStorage.getItem('monotile-aper');if(s){const w=upgradeSave(JSON.parse(s)),o=w.design;if(w.mode!=='aperiodic')throw 0;D=parse(o);meta=w.meta;
    setLook(o);$('alines').checked=o.lines!==false;}}catch(err){}
  for(const b of document.querySelectorAll('[data-angle]'))b.title='Jump to this shape';
  setAtool('push');
  new ResizeObserver(draw).observe($('main'));
  try{if(localStorage.getItem('monotile-aper-on'))enter();}catch(err){}
  return {get on(){return on;},get canRedo(){return future.length>0;},hasDoodles:()=>D.strokes.some(s=>INK[D.tiling]?s.on.startsWith(INK[D.tiling]):s.on===D.tiling),enter,leave,open,reopen,letGo,exports:{file:FILE,tileCanvas,patternCanvas,tileSvg,patternSvg,solid,tileMm,outlines:tileOutlines},save:()=>wrapSave('aperiodic',design(),meta),get meta(){return meta;},draw,get slid(){return slid;},drawEdge,get data(){return D;},outlines:()=>shape.map(s=>s.def),tiles:()=>model.tiles,fits,tileAt,toWorld};
})();
