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
  const setAtool=t=>{tool=t;document.querySelectorAll('[data-atool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.atool===t));acv.style.cursor=t==='move'?'grab':'crosshair';};
  document.querySelectorAll('[data-atool]').forEach(b=>b.onclick=()=>setAtool(b.dataset.atool));
  $('aclear').onclick=()=>{const mine=s=>INK[D.tiling]?s.on.startsWith(INK[D.tiling]):s.on===D.tiling;if(D.strokes.some(mine))edit(()=>{D={...D,strokes:D.strokes.filter(s=>!mine(s))};});};
  for(const id of ['atheme','aby','alines'])$(id).onchange=()=>{draw();keep();};
  for(const id of ['azoom','azoomN','arot','arotN'])for(const type of ['input','change'])$(id).addEventListener(type,()=>{draw();keep();});
  $('asvg').onclick=()=>save(FILE()+'-tile.svg',tileSvg());$('apng').onclick=tilePicture;
  $('apatsvg').onclick=()=>save(FILE()+'-pattern.svg',patternSvg());
  $('apatpng').onclick=()=>{drawTiles();const name=FILE()+'-pattern.png';acv.toBlob(b=>save(name,b));};
  $('astl').onclick=()=>solid(false);$('acutter').onclick=()=>solid(true);
  $('asave').onclick=()=>save('aperiodic-project.json',JSON.stringify(wrapSave('aperiodic',design(),meta)));
  $('aopen').onclick=()=>$('afile').click();
  $('afile').onchange=async()=>{const f=$('afile').files[0];$('afile').value='';if(f)openFile(await f.text(),f.name);};
  // open an upgraded saved design (see project files); throws, changing nothing, if it does not check out
  function open(w){const next=parse(w.design);enter();edit(()=>{D=next;picked=-1;});meta=w.meta;}

  function enter(){
    if(on)return;
    stopReplay();if($('jelly').checked)stopJelly();$('breed').hidden=true;drag=null;lasso=null;lassoOn=false;
    layout();on=true;document.body.dataset.aper='1';
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',false));$('amode').setAttribute('aria-pressed',true);
    say('Aperiodic: patterns that never repeat. Your other designs are kept.');changed();
    try{localStorage.setItem('monotile-aper-on','1');}catch(err){}
  }
  function leave(){
    if(!on)return;
    on=false;act=null;delete document.body.dataset.aper;$('amode').setAttribute('aria-pressed',false);say('');showMode();redraw();
    try{localStorage.removeItem('monotile-aper-on');}catch(err){}
  }
  // the buttons along the top act on whichever editor is showing
  for(const [id,fn] of [['undo',undo],['redo',redo],['view',()=>{pan=centre.slice();setSlider('azoom',26);setSlider('arot',0);draw();keep();}],
      ['reset',()=>edit(()=>{const base=fresh_(),k=D.tiling;
        // only the tiling on screen goes back to its starting shape
        const mine=s=>INK[k]?s.on.startsWith(INK[k]):s.on===k;
        D={...D,strokes:D.strokes.filter(s=>!mine(s)),...(k==='spectre'?{pts:base.pts,smooth:base.smooth}:k==='hat'?{angle:60}:PAIRS[k]?{[PAIRS[k].store]:base[PAIRS[k].store]}:SOLO[k]?{[SOLO[k]]:base[SOLO[k]]}:{})};picked=-1;})]]){
    const usual=$(id).onclick;$(id).onclick=ev=>on?fn():usual(ev);
  }
  $('amode').onclick=enter;
  document.querySelectorAll('[data-mode]').forEach(b=>{const usual=b.onclick;b.onclick=ev=>{leave();usual(ev);};});
  addEventListener('keydown',ev=>{
    if(!on||ev.target.type==='number'||ev.target.type==='text')return;
    const k=ev.key.toLowerCase();
    if((ev.ctrlKey||ev.metaKey)&&k==='z'){ev.preventDefault();ev.shiftKey?redo():undo();}
    else if((ev.ctrlKey||ev.metaKey)&&k==='y'){ev.preventDefault();redo();}
  });

  const TIPS={
    amode:'Tiles that cover the plane without ever repeating',akind:'Which never-repeating tiling to play with',ahat:'Proportions of the hat tile: 60 is the hat, 30 the turtle',edge:'Drag the blue dots; the red dashed line shows how far the held dot can go. Click the line to add a dot, double-click one to remove it',
    ashape:'Start from a ready-made edge',arandom:'Try a random edge',asmooth:'Curved edges, or straight lines between dots',adel:'Remove the highlighted dot',
    aclear:'Remove every doodle',apen:'Doodle colour',awidth:'Thickness of the doodle line',atheme:'Colour scheme',aby:'What decides each tile’s colour',
    alines:'Show or hide the lines between tiles',azoom:'Make the tiles bigger or smaller',arot:'Turn the whole pattern',
    amm:'Real-world length of one short side of a tile, for SVG and 3D exports',asvg:'Save one of each tile as a vector file',apng:'Save one of each tile as a picture',
    apatsvg:'Save what is on screen as a vector file',apatpng:'Save what is on screen as a picture',adepth:'How tall the 3D print is',
    astl:'Save a solid 3D tile (STL file in a zip)',acutter:'Save a thin-walled outline for cutting (STL file in a zip)',asave:'Save your shapes and doodles to a file',ashare:'Copy a link that opens this design. The design travels inside the link; nothing is uploaded',aopen:'Open a design you saved earlier (any version, one tile, two tiles or aperiodic)'
  };
  for(const [id,tip] of Object.entries(TIPS)){const el=$(id);(el.closest('label,.sl')||el).title=tip;el.title=tip;}
  document.querySelector('[data-atool=move]').title='Drag the pattern around';
  document.querySelector('[data-atool=doodle]').title='Draw on a tile; every tile gets the same';

  try{const s=localStorage.getItem('monotile-aper');if(s){const w=upgradeSave(JSON.parse(s)),o=w.design;if(w.mode!=='aperiodic')throw 0;D=parse(o);meta=w.meta;
    if(Object.hasOwn(THEMES,o.theme))$('atheme').value=o.theme;if(['turn','family','odd'].includes(o.by))$('aby').value=o.by;$('alines').checked=o.lines!==false;}}catch(err){}
  for(const b of document.querySelectorAll('[data-angle]'))b.title='Jump to this shape';
  setAtool('move');
  new ResizeObserver(draw).observe($('main'));
  try{if(localStorage.getItem('monotile-aper-on'))enter();}catch(err){}
  return {get on(){return on;},get canRedo(){return future.length>0;},enter,leave,open,save:()=>wrapSave('aperiodic',design(),meta),get meta(){return meta;},drawEdge,get data(){return D;},outlines:()=>shape.map(s=>s.def),tiles:()=>model.tiles,fits,tileAt,toWorld};
})();
