  // ---------- aperiodic: dragging dots in the edge editor ----------
  // (still inside the aperiodic closure, which 27a opens and 27g closes)
  // edge editor pointer handling
  const edPos=ev=>{const r=ed.getBoundingClientRect();return [(ev.clientX-r.left)/r.width*ed.width,(ev.clientY-r.top)/r.height*ed.height];};
  let grab=null,fence=null,fencing=0;
  const BOX={x0:-0.15,x1:1.15,y0:-0.65,y1:0.65};
  // may dot i sit at (x,y)? Inside the editor's limits, and no tile crossing itself.
  function allowed(i,x,y){
    if(x<BOX.x0-1e-9||x>BOX.x1+1e-9||y<BOX.y0-1e-9||y>BOX.y1+1e-9)return false;
    const pts=E().pts.slice();pts[i]=[x,y];return fits(withE(D,{pts,smooth:E().smooth}));
  }
  // Walk round the edge of the area the held dot can reach. It depends only on the other dots,
  // so once per grab is enough. Yields often so that dragging stays smooth.
  function* trace(i,[sx,sy]){
    const g=0.04,seen=new Map(),ring=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
    function* ok(a,b){const k=a+','+b;if(!seen.has(k)){seen.set(k,allowed(i,sx+a*g,sy+b*g));yield;}return seen.get(k);}
    let a=0;
    for(;;){
      while(yield* ok(a+1,0))a++;
      // follow the boundary round anticlockwise, from the point just right of the dot
      const cells=[];let c=[a,0],from=0,first=null;
      for(let steps=0;steps<800;steps++){
        let d=-1,out=from;
        for(let n=0;n<8;n++){
          const t=(from+n)%8;
          if(yield* ok(c[0]+ring[t][0],c[1]+ring[t][1])){d=t;break;}
          out=t;
        }
        // back at the start and about to repeat the first move: the loop is closed
        if(d>=0&&c[0]===a&&c[1]===0){if(first===null)first=d;else if(d===first)break;}
        cells.push([c,ring[out]]);
        if(d<0)break;
        c=[c[0]+ring[d][0],c[1]+ring[d][1]];from=(d+(d%2?5:6))%8;
      }
      // a clockwise loop only went round an island inside the area: keep looking further right
      let area=0;cells.forEach(([p],n)=>{const q=cells[(n+1)%cells.length][0];area+=p[0]*q[1]-q[0]*p[1];});
      if(area>=0||a>40){
        const line=[];
        for(const [p,d] of cells){// nudge each point out to where the limit really is
          let lo=0,hi=1;
          for(let n=0;n<3;n++){const m=(lo+hi)/2;if(allowed(i,sx+(p[0]+d[0]*m)*g,sy+(p[1]+d[1]*m)*g))lo=m;else hi=m;yield;}
          line.push([sx+(p[0]+d[0]*lo)*g,sy+(p[1]+d[1]*lo)*g]);
        }
        return line;
      }
      a++;while(!(yield* ok(a,0))&&a<40)a++;
    }
  }
  function showFence(i){
    const job=trace(i,E().pts[i]),mine=++fencing;
    const run=()=>{
      if(mine!==fencing)return;
      const until=performance.now()+10;
      do{const r=job.next();if(r.done){fence=r.value;drawEdge();drawOver();return;}}while(performance.now()<until);
      setTimeout(run,4);
    };
    run();
  }
  const hideFence=()=>{fencing++;fence=null;drawEdge();};
  const dotAt=at=>E().pts.findIndex(p=>{const q=toEd(p);return Math.hypot(q[0]-at[0],q[1]-at[1])<24;});
  ed.onpointerdown=ev=>{
    const at=edPos(ev),was=text();ed.setPointerCapture(ev.pointerId);
    let i=dotAt(at);
    if(i<0){
      const pts=E().pts;
      if(pts.length>=8){say('Eight dots is the limit. Remove one first.');return;}
      // add a dot to whichever stretch of the side is closest
      const all=[[0,0],...pts,[1,0]].map(toEd);let best=1e9;
      for(let j=0;j<all.length-1;j++){
        const [A,B]=[all[j],all[j+1]],dx=B[0]-A[0],dy=B[1]-A[1],t=Math.max(0,Math.min(1,((at[0]-A[0])*dx+(at[1]-A[1])*dy)/(dx*dx+dy*dy||1)));
        const d=Math.hypot(at[0]-A[0]-t*dx,at[1]-A[1]-t*dy);if(d<best){best=d;i=j;}
      }
      const next=withE(D,{pts:[...pts.slice(0,i),fromEd(at),...pts.slice(i)],smooth:E().smooth});
      if(!fits(next)){say('A dot there would make a tile cross itself.');return;}
      D=next;
    }
    picked=i;grab={i,was};say('');changed();showFence(i);
  };
  ed.onpointermove=ev=>{
    if(grab)moveDot(grab.i,...fromEd(edPos(ev)));
  };
  // take dot i towards a place (in the side's own units) as far as the tiles allow
  function moveDot(i,x,y){
    x=Math.max(-0.15,Math.min(1.15,x));y=Math.max(-0.65,Math.min(0.65,y));
    // travel towards the pointer in small steps, so the dot can never hop over the line
    const here=E().pts[i],n=Math.min(40,Math.ceil(Math.hypot(x-here[0],y-here[1])/0.025))||1;
    const way=t=>[here[0]+(x-here[0])*t,here[1]+(y-here[1])*t];
    let reach=0,stopped=false;
    for(let k=1;k<=n&&!stopped;k++){
      if(allowed(i,...way(k/n))){reach=k/n;continue;}
      stopped=true;
      let hi=k/n;for(let m=0;m<5;m++){const mid=(reach+hi)/2;if(allowed(i,...way(mid)))reach=mid;else hi=mid;}
    }
    [x,y]=way(reach);
    say(stopped?'Stopped there: a tile would cross itself.':'');
    const pts=E().pts.slice();pts[i]=[x,y];
    D=withE(D,{pts,smooth:E().smooth});changed(true);
  }
  ed.onpointerup=ed.onpointercancel=()=>{if(grab){remember(grab.was);grab=null;hideFence();panel();}};
  // try a new shape for the selected side; says why if it will not go
  function offer(e_,why){
    const next=withE(D,e_);
    if(!fits(next)){say(why);return false;}
    say('');edit(()=>{D=next;picked=-1;});return true;
  }
  const remove=i=>{if(i>=0&&i<E().pts.length)offer({pts:E().pts.filter((_,j)=>j!==i),smooth:E().smooth},'Removing that dot would make a tile cross itself.');};
  ed.ondblclick=ev=>remove(dotAt(edPos(ev)));

