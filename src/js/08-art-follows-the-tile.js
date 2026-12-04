// ---------- art follows the tile ----------
// spread painted values a little way outwards from the pixels already set
function spread(a,done,edge){
  for(let ring=0;ring<Math.ceil(1.5*layerScale());ring++){
    const next=[];
    for(const i of edge){const x=i%L;
      for(const n of [x?i-1:-1,x<L-1?i+1:-1,i-L,i+L])if(n>=0&&n<L*L&&!done[n]){done[n]=1;a[n]=a[i];next.push(n);}}
    edge=next;
  }
}
// pixels of a tile, its corner points, and which corners lie on the edge
function anatomy(s){
  const px=tilePixels(s),set=new Set(px.map(p=>p+'')),corners=new Map();
  for(const [x,y] of px)for(const [dx,dy] of [[0,0],[1,0],[0,1],[1,1]]){
    const key=(x+dx)+','+(y+dy);
    if(!corners.has(key))corners.set(key,{x:x+dx,y:y+dy,edge:false,u:0,v:0});
  }
  for(const c of corners.values())c.edge=![[-1,-1],[0,-1],[-1,0],[0,0]].every(([dx,dy])=>set.has((c.x+dx)+','+(c.y+dy)));
  const mean=[0,1].map(i=>px.reduce((t,p)=>t+p[i]+0.5,0)/px.length);
  return {px,set,corners,mean};
}
// Stretch each tile's art from its old outline onto its new one: edge points are matched to the
// nearest point of the old edge, and the movement is blended smoothly across the inside.
function morphPaint(before){
  if(!before.paint.some(a=>a)||before.sym!==S.sym||before.count!==S.count){S.paint=before.paint;return;}
  const k=layerScale(),off=1.5*S.N,now=S;
  S=before;const olds=before.paint.map((a,t)=>a&&t<S.count?anatomy(t):null);S=now;
  S.paint=before.paint.map((old,t)=>{
    const o=olds[t];if(!old||!o)return old;
    const n=anatomy(t);if(!n.px.length||!o.px.length)return old;
    const shared=n.px.filter(p=>o.set.has(p+'')).length/n.px.length;
    if(shared===1&&n.px.length===o.px.length)return old;
    // after a wholesale change, line the two centres up first
    const shift=shared<0.7?[n.mean[0]-o.mean[0],n.mean[1]-o.mean[1]]:[0,0];
    const rim=[...o.corners.values()].filter(c=>c.edge),free=[];
    for(const c of n.corners.values()){
      if(!c.edge){c.near=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>n.corners.get((c.x+dx)+','+(c.y+dy))).filter(Boolean);free.push(c);continue;}
      let best=1e18;
      for(const r of rim){const dx=c.x-shift[0]-r.x,dy=c.y-shift[1]-r.y,d=dx*dx+dy*dy;if(d<best){best=d;c.u=c.x-r.x;c.v=c.y-r.y;}}
    }
    for(const c of free){c.u=shift[0];c.v=shift[1];}
    for(let it=0;it<250;it++)for(const c of free){
      let u=0,v=0;for(const m of c.near){u+=m.u;v+=m.v;}
      c.u+=1.7*(u/c.near.length-c.u);c.v+=1.7*(v/c.near.length-c.v);
    }
    const a=new Uint8Array(L*L),done=new Uint8Array(L*L),edge=[];
    for(const [cx,cy] of n.px){
      const A=n.corners.get(cx+','+cy),B=n.corners.get((cx+1)+','+cy),C=n.corners.get(cx+','+(cy+1)),E=n.corners.get((cx+1)+','+(cy+1));
      for(let Y=Math.max(0,Math.ceil((cy+off)*k-0.5));Y<Math.min(L,(cy+1+off)*k-0.5);Y++)
        for(let X=Math.max(0,Math.ceil((cx+off)*k-0.5));X<Math.min(L,(cx+1+off)*k-0.5);X++){
          const u=(X+0.5)/k-off,v=(Y+0.5)/k-off,p=u-cx,q=v-cy;
          let wx=u-((A.u*(1-p)+B.u*p)*(1-q)+(C.u*(1-p)+E.u*p)*q),wy=v-((A.v*(1-p)+B.v*p)*(1-q)+(C.v*(1-p)+E.v*p)*q);
          // if that lands outside the old tile, pull towards its centre
          for(let tries=0;tries<10&&!o.set.has(Math.floor(wx)+','+Math.floor(wy));tries++){wx+=(o.mean[0]-wx)*0.1;wy+=(o.mean[1]-wy)*0.1;}
          const i=Math.floor((wx+off)*k),j=Math.floor((wy+off)*k),at=Y*L+X;
          a[at]=i>=0&&j>=0&&i<L&&j<L?old[j*L+i]:0;done[at]=1;edge.push(at);
        }
    }
    spread(a,done,edge);
    if(!a.some(v=>v))return null;
    a.stamp=++stampCount;return a;
  });
}

