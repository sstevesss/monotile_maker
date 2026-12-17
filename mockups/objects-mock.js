// Picture-only mockup of the object list (I8 step 3): injected into the real page to make mockups/objects-*.jpg. Not part of the build.
(function(){
const css=`
#objPop{position:fixed;right:16px;top:112px;width:300px;max-height:calc(100% - 190px);display:flex;flex-direction:column;gap:8px;padding:12px;box-sizing:border-box;background:var(--panel);border:1px solid var(--line);border-radius:12px;box-shadow:var(--shadow);z-index:5;font:13px system-ui,sans-serif;color:var(--ink)}
#objPop header{display:flex;align-items:center;justify-content:space-between;font-weight:600;font-size:14px}
#objPop .x{width:28px;height:28px;border:0;background:none;color:var(--ink);border-radius:8px}
#objPop .top{display:flex;gap:6px;align-items:center}
#objPop .lay{border:1px solid var(--line);background:var(--chip);color:var(--ink);border-radius:8px;padding:5px 9px;font:inherit}
#objPop .count{color:var(--soft);font-size:12px;margin-left:auto}
#objPop input{border:1px solid var(--line);background:var(--chip);color:var(--ink);border-radius:8px;padding:6px 9px;font:inherit}
#objPop .list{overflow:auto;display:flex;flex-direction:column;gap:2px;min-height:0;flex:1;margin:0 -4px;padding:0 4px}
#objPop .r{display:flex;align-items:center;gap:7px;height:42px;padding:0 4px 0 2px;border-radius:8px;position:relative;flex:none}
#objPop .r .g{color:var(--soft);width:14px;display:flex;justify-content:center;opacity:.7}
#objPop .r .g svg{width:12px;height:16px}
#objPop .r img{width:34px;height:34px;border-radius:6px;box-shadow:0 0 0 1px var(--line)}
#objPop .r .t{flex:1;min-width:0;line-height:1.2}
#objPop .r .t b{font-weight:500;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#objPop .r .t small{color:var(--soft);font-size:11px}
#objPop .r .e{width:30px;height:30px;border:0;background:none;color:var(--ink);border-radius:8px;display:flex;align-items:center;justify-content:center;opacity:.75}
#objPop .r .e svg{width:18px;height:18px}
#objPop .r.on{background:var(--plate)}
#objPop .r.on::before{content:"";position:absolute;left:0;top:6px;bottom:6px;width:3px;border-radius:2px;background:var(--on)}
#objPop .r.off img,#objPop .r.off .t{opacity:.4}
#objPop .r.hov{box-shadow:inset 0 0 0 1px var(--on)}
#objPop .r.grp .t b{font-weight:600}
#objPop .r .tw{width:14px;color:var(--soft);font-size:10px;text-align:center}
#objPop .r.kid{margin-left:22px}
#objPop .r.drag{background:var(--panel);box-shadow:0 4px 14px rgba(0,0,0,.25);transform:translateX(6px) rotate(-1deg);z-index:2}
#objPop .gap{height:3px;border-radius:2px;background:var(--on);margin:1px 8px;flex:none}
#objPop footer{display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--line);padding-top:8px}
#objPop footer .row{display:flex;gap:4px}
#objPop footer button{flex:1;border:1px solid var(--line);background:var(--chip);color:var(--ink);border-radius:8px;padding:6px 4px;font:inherit;font-size:12px;white-space:nowrap}
#objPop footer button[disabled]{opacity:.45}
#objPop footer p{margin:0;color:var(--soft);font-size:11.5px;line-height:1.35}
#objPop kbd{font:11px system-ui;color:var(--soft);margin-left:4px}
#objBtnMock{border-radius:8px}
.phoneObj #objPop{left:0;right:0;top:auto;bottom:64px;width:auto;max-height:none;height:430px;border-radius:16px 16px 0 0;padding:10px 14px 12px}
.phoneObj #objPop .r{height:52px}.phoneObj #objPop .r img{width:42px;height:42px}
.phoneObj #objPop .r .e{width:44px;height:44px}
.phoneObj #objPop footer button{min-height:44px}
.phoneObj #objPop footer .row[hidden]{display:none}.phoneObj #objPop footer button{font-size:15px}
.phoneObj #objPop .handle{width:40px;height:5px;border-radius:3px;background:var(--line);margin:0 auto 2px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const NAMES=[[255,156,168,'pink'],[232,112,127,'pink'],[255,253,242,'cream'],[29,27,27,'black'],[255,255,255,'white'],[0,0,0,'black'],[128,128,128,'grey'],[230,150,60,'orange']];
function colName(c){const r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16),a=c.length>7?parseInt(c.slice(7,9),16):255;
  if(a<180&&r<60&&g<60&&b<60)return 'grey';let best='',d=1e9;for(const n of NAMES){const e=(n[0]-r)**2+(n[1]-g)**2+(n[2]-b)**2;if(e<d){d=e;best=n[3];}}return best;}
function kindName(g){return g.k==='fill'?'shape':g.k==='line'?(g.mg==='vine'?'vine':'line'):g.k==='stamp'?'stamp':g.k==='rect'?'rectangle':g.k==='ellipse'?'ellipse':g.k==='dots'?'speckle':g.k;}
function kindSub(g){return g.k==='fill'?'Filled shape':g.k==='line'?'Line':kindName(g);}
const cap=s=>s[0].toUpperCase()+s.slice(1);
window.autoName=g=>cap(colName(g.c))+' '+kindName(g);
const ic=n=>`<svg class="ic"><use href="#${n}"/></svg>`;
window.mockPop=function(o){
  const dark=document.documentElement.dataset.look==='dark',bg=dark?'#3a3e47':'#e6e1d6';
  const objs=objList().slice().reverse();  // top first
  const picked=new Set(sel&&sel.items?sel.items.map(i=>i.g):[]);
  const row=(g,extra={})=>{const nm=(o.names&&o.names.get(g))||autoName(g),on=picked.has(g)?' on':'',off=o.hidden&&o.hidden.has(g)?' off':'',hov=o.hover===g?' hov':'',drag=o.drag===g?' drag':'';
    return `<div class="r${on}${off}${hov}${drag}${extra.kid?' kid':''}"><span class="g">${ic('i-grip')}</span><img src="${mkThumb(g,34,bg)}"><span class="t"><b>${nm}</b><small>${kindSub(g)}</small></span><button class="e" title="${off?'Show':'Hide'}">${ic(off?'i-eyeoff':'i-eye')}</button></div>`;};
  let rows='';
  if(o.groups){
    const done=new Set();
    for(const g of objs){if(done.has(g))continue;const grp=o.groups.find(x=>x.items.includes(g));
      if(!grp){rows+=row(g);done.add(g);continue;}
      grp.items.forEach(x=>done.add(x));
      const allOn=grp.items.every(x=>picked.has(x));
      rows+=`<div class="r grp${allOn?' on':''}"><span class="tw">${grp.open?'▼':'▶'}</span><img src="${mkThumbMany(grp.items,34,bg)}"><span class="t"><b>${grp.name}</b><small>Group of ${grp.items.length}</small></span><button class="e">${ic('i-eye')}</button></div>`;
      if(grp.open)for(const x of objs.filter(x=>grp.items.includes(x)))rows+=row(x,{kid:1});
    }
  } else objs.forEach((g,i)=>{if(o.gapAt===i)rows+='<div class="gap"></div>';rows+=row(g);});
  const d=document.createElement('div');d.id='objPop';
  d.innerHTML=`${o.phone?'<div class="handle"></div>':''}<header>Objects <button class="x">${ic('i-x')}</button></header>
  <div class="top"><button class="lay">${ic('i-layers').replace('class="ic"','class="ic" style="width:15px;height:15px;vertical-align:-3px;margin-right:4px"')}Layer 1 ▾</button><span class="count">${objs.length} objects, top first</span></div>
  <input placeholder="Find by name, kind or colour: pink, line…" value="${o.find||''}">
  <div class="list">${rows}</div>
  <footer>${o.phone?'<div class="row"><button>⤒</button><button>↑</button><button>↓</button><button>⤓</button><button style="flex:2">Move to layer ▾</button></div>':''}<div class="row"${o.phone?' hidden':''}><button title="To the top (Ctrl+Shift+])">⤒ Top</button><button title="One step up (Ctrl+])">↑ Up</button><button title="One step down (Ctrl+[)">↓ Down</button><button title="To the bottom (Ctrl+Shift+[)">⤓ Bottom</button></div>
  <div class="row"${o.phone?' hidden':''}><button>Move to layer ▾</button>${o.groups?'<button>Group</button><button disabled>Ungroup</button>':''}</div>
  ${o.phone?'':'<p>Click picks, Shift+click adds. Drag a row to restack. Double-click a name to rename. The eye hides an object here only.</p>'}</footer>`;
  document.body.appendChild(d);const on=d.querySelector('.r.on');if(on)on.scrollIntoView({block:'center'});const st=document.getElementById('status');if(st)st.style.visibility='hidden';
};
window.mkThumbMany=function(gs,size,bg){
  const c=document.createElement('canvas');c.width=c.height=size*2;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,c.width,c.height);
  const B=Bm();let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const g of gs){const q=selSamples(g);for(let i=0;i<q.length;i+=2){const X=B[0]*q[i]+B[2]*q[i+1],Y=B[1]*q[i]+B[3]*q[i+1];x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);}}
  const w=x1-x0+0.6,h=y1-y0+0.6,k=c.width*0.84/Math.max(w,h),ox=c.width/2-k*(x0+x1)/2,oy=c.height/2-k*(y0+y1)/2;
  const X=comp([k,0,0,k,ox,oy],[B[0],B[1],B[2],B[3],0,0]);
  for(const g of objList())if(gs.includes(g)){x.save();drawRec(x,g,X,B);x.restore();}
  return c.toDataURL();
};
window.mockBtn=function(){const lb=document.getElementById('layersBtn');const b=document.createElement('button');b.id='objBtnMock';b.className=lb.className;b.innerHTML='Objects <span aria-hidden="true">&#9662;</span>';b.style.background='var(--on)';b.style.color='#fff';lb.after(b);};
})();
