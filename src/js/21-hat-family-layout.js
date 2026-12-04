// ---------- hat family layout ----------
// Metatile substitution from Smith, Myers, Kaplan and Goodman-Strauss, "An aperiodic monotile" (2023).
const hexPt=(x,y)=>[x+0.5*y,HR3*y];
const HAT=[[0,0],[-1,-1],[0,-2],[2,-2],[2,-1],[4,-2],[5,-1],[4,0],[3,0],[2,2],[0,3],[0,2],[-1,2]].map(p=>hexPt(...p));
// the same outline with its one double-length side split, and which kind of side follows each corner
const HAT14=[...HAT.slice(0,3),[0,HAT[2][1]],...HAT.slice(3)];
const HAT_SIDES=['b','a','a','a','a','b','b','a','a','b','b','a','a','b'];
const invT=t=>{const d=t[0]*t[3]-t[1]*t[2];return [t[3]/d,-t[1]/d,-t[2]/d,t[0]/d,(t[2]*t[5]-t[3]*t[4])/d,(t[1]*t[4]-t[0]*t[5])/d];};
const seg=(p,q)=>[q[0]-p[0],q[1]-p[1],p[1]-q[1],q[0]-p[0],p[0],p[1]];
const matchTwo=(p1,q1,p2,q2)=>mulT(seg(p2,q2),invT(seg(p1,q1)));
function hatPatch(levels){
  const add=(p,q)=>[p[0]+q[0],p[1]+q[1]],sub=(p,q)=>[p[0]-q[0],p[1]-q[1]];
  const rotAbout=(p,deg)=>mulT([1,0,0,1,p[0],p[1]],mulT(turnT(deg),[1,0,0,1,-p[0],-p[1]]));
  const half=[0.5,0,0,0.5,0,0],hat=kind=>({kind});
  const H_out=[[0,0],[4,0],[4.5,HR3],[2.5,5*HR3],[1.5,5*HR3],[-0.5,HR3]];
  let H={shape:H_out,kids:[
    [hat('H'),matchTwo(HAT[5],HAT[7],H_out[5],H_out[0])],
    [hat('H'),matchTwo(HAT[9],HAT[11],H_out[1],H_out[2])],
    [hat('H'),matchTwo(HAT[5],HAT[7],H_out[3],H_out[4])],
    [hat('H1'),mulT([1,0,0,1,2.5,HR3],mulT([-0.5,HR3,-HR3,-0.5,0,0],[0.5,0,0,-0.5,0,0]))]]};
  let T={shape:[[0,0],[3,0],[1.5,3*HR3]],kids:[[hat('T'),[0.5,0,0,0.5,0.5,HR3]]]};
  const pair=kind=>[[hat(kind),[0.5,0,0,0.5,1.5,HR3]],[hat(kind),mulT([1,0,0,1,0,2*HR3],mulT([0.5,-HR3,HR3,0.5,0,0],half))]];
  let P={shape:[[0,0],[4,0],[3,2*HR3],[-1,2*HR3]],kids:pair('P')};
  let F={shape:[[0,0],[3,0],[3.5,HR3],[3,2*HR3],[-1,2*HR3]],kids:pair('F')};
  const RULE=[['H'],[0,0,'P',2],[1,0,'H',2],[2,0,'P',2],[3,0,'H',2],[4,4,'P',2],[0,4,'F',3],[2,4,'F',3],[4,1,3,2,'F',0],
    [8,3,'H',0],[9,2,'P',0],[10,2,'H',0],[11,4,'P',2],[12,0,'H',2],[13,0,'F',3],[14,2,'F',1],[15,3,'H',4],[8,2,'F',1],
    [17,3,'H',0],[18,2,'P',0],[19,2,'H',2],[20,4,'F',3],[20,0,'P',2],[22,0,'H',2],[23,4,'F',3],[23,0,'F',3],[16,0,'P',2],
    [9,4,0,2,'T',2],[4,0,'F',3]];
  for(let level=0;level<levels;level++){
    const shapes={H,T,P,F},kids=[];
    const at=(n,i)=>apT(kids[n][1],kids[n][0].shape[i%kids[n][0].shape.length]);
    for(const r of RULE){
      if(r.length===1){kids.push([H,[1,0,0,1,0,0]]);continue;}
      const long=r.length===6,next=shapes[r[long?4:2]],j=r[long?5:3],s=next.shape;
      const p=long?at(r[2],r[3]):at(r[0],r[1]+1),q=at(r[0],r[1]);
      kids.push([next,matchTwo(s[j],s[(j+1)%s.length],p,q)]);
    }
    const b1=at(8,2),b2=at(21,2),rb=apT(rotAbout(b1,-120),b2),p72=at(7,2),p252=at(25,2),p62=at(6,2);
    // where the line b1-rb meets the line p62-p72
    const d=(p72[1]-p62[1])*(rb[0]-b1[0])-(p72[0]-p62[0])*(rb[1]-b1[1]);
    const u=((p72[0]-p62[0])*(b1[1]-p62[1])-(p72[1]-p62[1])*(b1[0]-p62[0]))/d;
    const llc=[b1[0]+u*(rb[0]-b1[0]),b1[1]+u*(rb[1]-b1[1])];
    let w=sub(p62,llc);
    const h=[llc,b1];w=apT(turnT(-60),w);h.push(add(h[1],w));h.push(at(14,2));w=apT(turnT(-60),w);h.push(sub(h[3],w));h.push(p62);
    const make=(shape,list)=>({shape,kids:list.map(i=>kids[i])});
    const B=add(h[1],sub(h[4],h[5])),C=apT(rotAbout(B,-60),h[2]);
    H=make(h,[0,9,16,27,26,6,1,8,10,15]);
    P=make([p72,add(p72,sub(b1,llc)),b1,llc],[7,2,3,4,28]);
    F=make([b2,at(24,2),at(25,0),p252,add(p252,sub(llc,b1))],[21,20,22,23,24,25]);
    T=make([B,C,h[2]],[11]);
  }
  const out=[];
  // hats are half size inside the metatiles; scale everything up so their short sides are 1 long
  const walk=(node,t)=>{if(node.kids)for(const [child,u] of node.kids)walk(child,mulT(t,u));else out.push({t,kind:node.kind});};
  walk(H,[2,0,0,2,0,0]);
  return out;
}
// Re-proportion a hat patch. a and b are the two side lengths: every hat keeps its facing, and
// neighbours are placed corner to corner, spreading out from the first one.
function hatShape(a,b){
  const out=[[0,0]];
  for(let i=0;i<13;i++){
    const p=HAT14[i],q=HAT14[i+1],len=HAT_SIDES[i]==='a'?a:b/Math.sqrt(3),last=out[i];
    out.push([last[0]+(q[0]-p[0])*len,last[1]+(q[1]-p[1])*len]);
  }
  return out;
}
function hatLinks(tiles){
  const at=new Map();
  tiles.forEach((q,n)=>HAT14.forEach((p,i)=>{const w=apT(q.t,p),k=Math.round(w[0]*100)+','+Math.round(w[1]*100);if(!at.has(k))at.set(k,[]);at.get(k).push([n,i]);}));
  const near=tiles.map(()=>[]);
  for(const list of at.values())for(const [n,i] of list)for(const [m,j] of list)if(n!==m)near[n].push([m,i,j]);
  const order=[],seen=new Uint8Array(tiles.length);seen[0]=1;const queue=[0];
  for(let h=0;h<queue.length;h++)for(const [m,i,j] of near[queue[h]])if(!seen[m]){seen[m]=1;queue.push(m);order.push([queue[h],m,i,j]);}
  return {order,reached:queue.length};
}
function hatPlace(tiles,links,outline){
  const t=tiles.map(q=>[q.t[0],q.t[1],q.t[2],q.t[3],0,0]);
  t[0]=tiles[0].t.slice();
  for(const [n,m,i,j] of links.order){
    const w=apT(t[n],outline[i]),v=apT(t[m],outline[j]);t[m][4]=w[0]-v[0];t[m][5]=w[1]-v[1];
  }
  return t;
}
