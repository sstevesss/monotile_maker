// ---------- spectre layout ----------
// Substitution rules from Smith, Myers, Kaplan and Goodman-Strauss, "A chiral aperiodic monotile"
// (2023): a patch of spectres is built from clusters, and each cluster from eight smaller ones.
const HR3=Math.sqrt(3)/2;
const SPECTRE=[[0,0],[1,0],[1.5,-HR3],[1.5+HR3,0.5-HR3],[1.5+HR3,1.5-HR3],[2.5+HR3,1.5-HR3],[3+HR3,1.5],[3,2],
  [3-HR3,1.5],[2.5-HR3,1.5+HR3],[1.5-HR3,1.5+HR3],[0.5-HR3,1.5+HR3],[-HR3,1.5],[0,1]];
// transforms are [a,b,c,d,e,f]: (x,y) -> (a x + c y + e, b x + d y + f), as the canvas uses them
const mulT=(p,q)=>[p[0]*q[0]+p[2]*q[1],p[1]*q[0]+p[3]*q[1],p[0]*q[2]+p[2]*q[3],p[1]*q[2]+p[3]*q[3],p[0]*q[4]+p[2]*q[5]+p[4],p[1]*q[4]+p[3]*q[5]+p[5]];
const apT=(t,p)=>[t[0]*p[0]+t[2]*p[1]+t[4],t[1]*p[0]+t[3]*p[1]+t[5]];
const turnT=deg=>{const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [c,s,-s,c,0,0];};
const moveTo=(from,to)=>[1,0,0,1,to[0]-from[0],to[1]-from[1]];
const KINDS=['Gamma','Delta','Theta','Lambda','Xi','Pi','Sigma','Phi','Psi'];
const RULES={
  Gamma:['Pi','Delta',null,'Theta','Sigma','Xi','Phi','Gamma'],
  Delta:['Xi','Delta','Xi','Phi','Sigma','Pi','Phi','Gamma'],
  Theta:['Psi','Delta','Pi','Phi','Sigma','Pi','Phi','Gamma'],
  Lambda:['Psi','Delta','Xi','Phi','Sigma','Pi','Phi','Gamma'],
  Xi:['Psi','Delta','Pi','Phi','Sigma','Psi','Phi','Gamma'],
  Pi:['Psi','Delta','Xi','Phi','Sigma','Psi','Phi','Gamma'],
  Sigma:['Xi','Delta','Xi','Phi','Sigma','Pi','Lambda','Gamma'],
  Phi:['Psi','Delta','Psi','Phi','Sigma','Pi','Phi','Gamma'],
  Psi:['Psi','Delta','Psi','Phi','Sigma','Psi','Phi','Gamma']
};
function spectrePatch(levels){
  const quad=[SPECTRE[3],SPECTRE[5],SPECTRE[7],SPECTRE[11]];
  let sys={};
  for(const k of KINDS)sys[k]={kind:k,quad};
  // Gamma is a pair of spectres joined together
  sys.Gamma={quad,kids:[[{kind:'Gamma',quad},[1,0,0,1,0,0]],[{kind:'Mystic',quad},mulT([1,0,0,1,...SPECTRE[8]],turnT(30))]]};
  for(let level=0;level<levels;level++){
    const q=sys.Delta.quad,Ts=[[1,0,0,1,0,0]];
    let angle=0,rot=Ts[0],tq=q.slice();
    for(const [turn,from,to] of [[60,3,1],[0,2,0],[60,3,1],[60,3,1],[0,2,0],[60,3,1],[-120,3,3]]){
      angle+=turn;
      if(turn){rot=turnT(angle);tq=q.map(p=>apT(rot,p));}
      Ts.push(mulT(moveTo(tq[to],apT(Ts[Ts.length-1],q[from])),rot));
    }
    const flipped=Ts.map(t=>mulT([-1,0,0,1,0,0],t));
    const up=[apT(flipped[6],q[2]),apT(flipped[5],q[1]),apT(flipped[3],q[2]),apT(flipped[0],q[1])];
    const next={};
    for(const k of KINDS)next[k]={quad:up,kids:RULES[k].map((child,i)=>child&&[sys[child],flipped[i]]).filter(Boolean)};
    sys=next;
  }
  const out=[];
  const walk=(node,t)=>{if(node.kids)for(const [child,u] of node.kids)walk(child,mulT(t,u));else out.push({t,kind:node.kind});};
  walk(sys.Delta,[1,0,0,1,0,0]);
  return out;
}
