// ---------- pattern brushes: the Make a brush window (P9d) ----------
// A mini canvas to draw a piece on (brush lines, filled freehand shapes, filled ellipses). The piece box is len brush
// widths long and one brush width high (v -0.5..0.5); faint copies left and right show the join. "Use this brush" makes a
// frozen brush (see patternParts in 08b) and paints with it. Brushes made this visit, and those in the design, show as
// buttons in the magic row. Function declarations and var: 17b calls syncBrushRow while the page starts.
var curBrush=null,madeBrushes=[],brushVer=0,goneBrushes=new Set();
// brushVer counts changes to the row (an edited brush takes the old one's place); goneBrushes holds pbKey of brushes deleted
var bw={art:[],tool:'line',ly:'follow',drag:null,mode:'bend'};  // Bend first (owner: the strip with its neighbours invites pieces that join up)
// ----- ready-made brushes (P9e). Pieces in grey: #888888 (bc) becomes the ink, lighter and darker greys its shades.
var READY=readyBrushes();
function readyBrushes(){
  const INK='#888888',LIGHT='#bbbbbb',DARK='#4b4b4b',DEEP='#2d2d2d',flat=a=>a.flat().map(r3);
  const fill=(c,pts)=>({k:'fill',c,loops:[flat(pts)]});
  // a strand: a band running across the cord from v0 to v1, slanted, rounded at both ends, with a groove and a highlight
  // (u in repeats here, times len below)
  const strand=(u0,v0,v1,slant,th,n=12)=>{const vc=(v0+v1)/2,half=(v1-v0)/2,side=f=>{const out=[];for(let i=0;i<=n;i++){const q=-1+2*i/n,v=vc+q*half,r=Math.sqrt(Math.max(0,1-q*q)),c=u0+slant*(v-vc);out.push(f(c,v,r));}return out;};
    const Lf=side((c,v,r)=>[c-th/2*(0.35+0.65*r),v]),Rt=side((c,v,r)=>[c+th/2*(0.35+0.65*r),v]).reverse();
    const Hl=side((c,v,r)=>[c+th*0.12*r,v]),Hr=side((c,v,r)=>[c+th*0.3*r,v]).reverse();
    return [[DARK,Lf.concat(Rt)],[INK,Lf.map(([u,v])=>[u+th*0.1,v]).concat(Rt.map(([u,v])=>[u-th*0.02,v]))],[LIGHT,Hl.concat(Hr)]];};
  const make=(len,gap,mode,parts,f=true)=>{const pb={len,gap,mode,f,...(f?{bc:INK}:{}),art:Object.freeze(parts.map(([c,p])=>Object.freeze(fill(c,p.map(([u,v])=>[u*len,v])))))};
    Object.defineProperty(pb,'ready',{value:true});return Object.freeze(pb);};
  const rope=make(0.95,0,'bend',[[DEEP,[[-0.2,-0.4],[1.2,-0.4],[1.2,0.4],[-0.2,0.4]]],...[0,0.5,1].flatMap(o=>strand(o,-0.5,0.5,-0.62,0.56))]);
  const braid=make(0.8,0,'bend',[[DEEP,[[-0.2,-0.18],[1.2,-0.18],[1.2,0.18],[-0.2,0.18]]],
    ...[0,1].flatMap(o=>strand(o,-0.5,0.12,0.8,0.8)),...[0.5,1.5].flatMap(o=>strand(o,-0.12,0.5,-0.8,0.8))]);
  // a ribbon twists: its width follows a cosine, the front in the ink and the back darker
  const rib=[];for(let j=0;j<2;j++){const p=[],q=[];for(let i=0;i<=20;i++){const u=(j+i/20)/2,h=0.42*Math.cos(u*Math.PI*2);p.push([u,h]);q.unshift([u,-h]);}rib.push([j?DARK:INK,p.concat(q)]);}
  const ribbon=make(3,0,'bend',rib);
  // hearts stand upright across the stroke (u in repeats: one heart is 1.1 brush widths long)
  const heart=[];for(let i=0;i<48;i++){const t=i/48*2*Math.PI,x=16*Math.sin(t)**3,y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);heart.push([0.5+x/(38*1.1),-y/38-0.05]);}
  const shine=[];for(let i=0;i<16;i++){const a=i/16*2*Math.PI;shine.push([0.5-7/(38*1.1)+0.055*Math.cos(a),-0.26+0.07*Math.sin(a)]);}
  const hearts=make(1.1,0.25,'stamp',[[INK,heart],[LIGHT,shine]]);
  // ----- P9i: fun presets, each showing an idea (u in repeats, as above)
  const oval=(cu,cv,rx,ry,n=28,a0=0)=>{const o=[];for(let i=0;i<n;i++){const a=a0+i/n*2*Math.PI;o.push([cu+rx*Math.cos(a),cv+ry*Math.sin(a)]);}return o;};
  const box=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  const make2=(len,gap,mode,parts,f=true)=>{const pb=make(len,gap,mode,[],f);  // parts may have holes: [colour, [loop, loop...]]
    const art=Object.freeze(parts.map(([c,ls])=>Object.freeze({k:'fill',c,loops:ls.map(l=>flat(l.map(([u,v])=>[u*len,v])))})));
    const o={...pb,art};Object.defineProperty(o,'ready',{value:true});return Object.freeze(o);};
  // Chain: links that interlock, one lying flat (a ring with a hole) and one seen edge-on, in turn
  const chain=make2(1.3,0,'bend',[[DARK,[oval(0.5,0,0.44,0.36,32),oval(0.5,0,0.29,0.19,32)]],[INK,[oval(0.5,-0.02,0.41,0.33,32),oval(0.5,0,0.3,0.2,32)]],
    [LIGHT,[oval(0.5,-0.2,0.18,0.05,20)]],[DARK,[box(-0.24,-0.09,0.24,0.09)]],[INK,[box(-0.22,-0.07,0.22,0.03)]]]);
  // Footprints: a left foot and a right foot taking turns either side of the line (a stamp with a gap)
  // (in brush widths here, divided by the piece length 2.4 at the end, so the feet are not stretched)
  const foot=(cu,cv,side)=>{const L=2.4,sc=l=>l.map(([u,v])=>[u/L,v]);
    const parts=[[INK,[sc(oval(cu-0.26,cv,0.19,0.14,20))]],[INK,[sc(oval(cu+0.06,cv+side*0.02,0.25,0.18,24))]]];
    [[0.075,-0.1,0.36],[0.058,-0.02,0.38],[0.05,0.05,0.36],[0.044,0.11,0.32],[0.038,0.16,0.27]].forEach(([r,dv,du])=>
      parts.push([INK,[sc(oval(cu+du,cv+side*dv,r,r,14))]]));
    return parts;};
  const feet=make2(2.4,0.1,'stamp',[...foot(0.65,-0.23,1),...foot(1.75,0.23,-1)]);
  // Train tracks: sleepers across, two rails along, bending round the curves
  const track=make2(0.7,0,'bend',[[DARK,[box(0.28,-0.5,0.72,0.5)]],[INK,[box(0.3,-0.48,0.7,0.46)]],[DEEP,[box(-0.02,-0.36,1.02,-0.25)]],[DEEP,[box(-0.02,0.25,1.02,0.36)]],
    [LIGHT,[box(-0.02,-0.35,1.02,-0.32)]],[LIGHT,[box(-0.02,0.26,1.02,0.29)]]]);
  // ----- more fun (owner: "have some fun with it"). These use brush widths for u directly (no stretching).
  const W3=(len,gap,mode,parts,f)=>{  // parts: ['F',colour,[loop,...]] filled, ['L',colour,width,[[u,v],...]] a line
    // (P10b: a part ending in 'k' keeps its colour when the rest follows; f may be the colour that becomes the ink)
    const art=Object.freeze(parts.map(q=>Object.freeze({...(q[0]==='L'?{k:'line',c:q[1],w:q[2],p:flat(q[3])}:{k:'fill',c:q[1],loops:q[2].map(flat)}),...(f&&q[q[0]==='L'?4:3]==='k'?{kp:true}:{})})));
    const pb={len,gap,mode,f:!!f,...(f?{bc:typeof f==='string'?f:INK}:{}),art};Object.defineProperty(pb,'ready',{value:true});return Object.freeze(pb);};
  const ell=(cu,cv,rx,ry,rot=0,n=24)=>{const o=[],c=Math.cos(rot),s=Math.sin(rot);for(let i=0;i<n;i++){const a=i/n*2*Math.PI,x=rx*Math.cos(a),y=ry*Math.sin(a);o.push([cu+x*c-y*s,cv+x*s+y*c]);}return o;};
  const rect=(u0,v0,u1,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  const wave=(u0,u1,f,n=40)=>{const o=[];for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;o.push([u,f(u)]);}return o;};
  // Bunting: a string of party flags in turn
  const flags=[];flags.push(['L','#6b5a48',0.05,[[-0.05,-0.4],[3.65,-0.4]]]);
  ['#ff5a5f','#ffd23f','#3bb4c1'].forEach((c,i)=>{const o=i*1.2;flags.push(['F',c,[[[o+0.12,-0.4],[o+1.08,-0.4],[o+0.6,0.45]]]],['F','#ffffff',[ell(o+0.6,-0.12,0.09,0.09)]]);});
  const bunting=W3(3.6,0,'bend',flags);
  // Fairy lights: a wire that sags between bulbs that glow
  const fl=[['L','#3d5a3d',0.05,wave(-0.05,3.65,u=>-0.25+0.12*Math.cos(u/0.9*2*Math.PI))]];  // (a piece is at most 4 widths long: files check it)
  ['#ff5a5f','#ffd23f','#6bdc6b','#5ab4ff'].forEach((c,i)=>{const u=0.45+i*0.9;
    fl.push(['F',mix(c,'#ffffff',0.6),[ell(u,0.12,0.3,0.3)]]);
    fl.push(['F','#2d2d2d',[rect(u-0.07,-0.17,u+0.07,-0.04)]],['F',c,[ell(u,0.12,0.11,0.17)]],['F','#ffffff',[ell(u-0.03,0.06,0.03,0.06)]]);});
  const lights=W3(3.6,0,'bend',fl);
  // Piano: one octave of keys, the black ones where they belong
  const keys=[['F','#222222',[rect(-0.02,-0.5,3.52,0.5)]]];
  for(let k=0;k<7;k++)keys.push(['F','#fbfaf6',[rect(k*0.5+0.02,-0.48,k*0.5+0.48,0.48)]]);
  for(const k of [0,1,3,4,5])keys.push(['F','#151515',[rect(k*0.5+0.33,-0.48,k*0.5+0.67,0.08)]],['F','#4a4a4a',[rect(k*0.5+0.38,-0.45,k*0.5+0.44,0.02)]]);
  const piano=W3(3.5,0,'bend',keys);
  // Candy cane: red stripes slanting round a white stick, with a shine
  // (each copy's white covers what its neighbour reaches over with, so every stripe stays inside its own piece)
  const cane=[['F','#fdf7f2',[rect(-0.004,-0.5,1.004,0.5)]]];
  for(const o of [0.03,0.53])cane.push(['F','#e8303f',[[[o,-0.5],[o+0.18,-0.5],[o+0.44,0.5],[o+0.26,0.5]]]],['F','#ff8f99',[[[o+0.18,-0.5],[o+0.22,-0.5],[o+0.48,0.5],[o+0.44,0.5]]]]);
  cane.push(['F','#ffffff',[rect(-0.004,-0.33,1.004,-0.29)]]);
  const candy=W3(1,0,'bend',cane);
  // DNA: two strands twisting round each other, joined by rungs in two colours
  const dna=[],sw=u=>0.36*Math.sin(u/2*2*Math.PI);
  dna.push(['L','#2f6fb5',0.11,wave(-0.02,2.02,u=>-sw(u))]);
  for(let k=0;k<8;k++){const u=0.125+k*0.25;dna.push(['L',k&1?'#f2b134':'#4fc1a6',0.07,[[u,-sw(u)],[u,sw(u)]]]);}
  dna.push(['L','#e2557a',0.11,wave(-0.02,2.02,sw)]);
  const helix=W3(2,0,'bend',dna);
  // Ducklings: a mother duck and three little ones following her
  const duck=(cu,sc,body,wing)=>{const S=(u,v)=>[cu+u*sc,0.12+v*sc],E=(u,v,rx,ry,r=0)=>ell(cu+u*sc,0.12+v*sc,rx*sc,ry*sc,r);
    return [['F','#e58a1f',[[S(-0.2,0.32),S(-0.08,0.42),S(0.02,0.32)],[S(0.1,0.32),S(0.22,0.42),S(0.3,0.32)]],'k'],
      ['F',body,[E(0,0.05,0.42,0.27),[S(-0.32,0),S(-0.58,-0.16),S(-0.36,0.14)]]],['F',wing,[E(-0.06,0.02,0.22,0.12,-0.2)]],
      ['F',body,[E(0.3,-0.3,0.18,0.17)]],['F','#f39a1e',[[S(0.44,-0.33),S(0.64,-0.27),S(0.44,-0.22)]],'k'],['F','#1d1d1d',[E(0.36,-0.36,0.035,0.035)],'k']];};
  const ducks=W3(3.4,0.25,'stamp',[...duck(0.7,1,'#fffdf5','#d9d4c5'),...duck(1.65,0.55,'#ffe14d','#f2c51f'),...duck(2.3,0.55,'#ffe14d','#f2c51f'),...duck(2.95,0.55,'#ffe14d','#f2c51f')],'#ffe14d');  // P10b: the ducks take the ink, beaks, feet and eyes stay
  // Ants: marching in a line, in the ink
  const ant=[];for(const [du,dv,a] of [[0,-0.2,0.5],[0.05,0,0],[0.1,0.2,-0.5]])ant.push(['L',DEEP,0.035,[[0.42+du,0],[0.32+du+0.1*Math.sin(a),-0.32+dv*0.2],[0.25+du,-0.42]]],['L',DEEP,0.035,[[0.42+du,0],[0.32+du+0.1*Math.sin(a),0.32-dv*0.2],[0.25+du,0.42]]]);
  ant.push(['F',INK,[ell(0.2,0,0.17,0.12)]],['F',INK,[ell(0.44,0,0.09,0.07)]],['F',INK,[ell(0.62,0,0.09,0.085)]],
    ['L',DEEP,0.03,[[0.68,-0.04],[0.78,-0.16],[0.86,-0.14]]],['L',DEEP,0.03,[[0.68,0.04],[0.78,0.16],[0.86,0.14]]],['F',LIGHT,[ell(0.16,-0.04,0.06,0.03)]]);
  const ants=W3(1,0.15,'stamp',ant,true);
  // Fish: a little school, swimming the way you draw
  const fish=(cu,cv,sc,c,st)=>{const E=(u,v,rx,ry)=>ell(cu+u*sc,cv+v*sc,rx*sc,ry*sc),P=(u,v)=>[cu+u*sc,cv+v*sc];
    return [['F',c,[[P(-0.3,0),P(-0.55,-0.2),P(-0.5,0),P(-0.55,0.2)]]],['F',c,[E(0,0,0.38,0.22)]],['F',st,[[P(0.02,-0.21),P(0.12,-0.2),P(0.1,0.2),P(0,0.21)]]],
      ['F',c,[[P(-0.05,-0.18),P(0.1,-0.32),P(0.15,-0.17)]]],['F','#ffffff',[E(0.22,-0.05,0.07,0.07)]],['F','#1d1d1d',[E(0.24,-0.05,0.035,0.035)]]];};
  const school=W3(2.2,0.1,'stamp',[...fish(0.6,-0.15,0.9,'#ff8a3d','#ffffff'),...fish(1.6,0.2,0.65,'#36b3c4','#fff3a6')]);
  // Garland: a stem with flowers and leaves along it
  const gl=[['L','#4f9a4a',0.07,wave(-0.02,1.62,u=>0.08*Math.sin(u/1.6*2*Math.PI))],
    ['F','#5fb35a',[ell(0.8,0.2,0.2,0.08,0.6)]],['F','#5fb35a',[ell(0,-0.18,0.2,0.08,0.6)]]];
  for(const [u,c] of [[0.4,'#ff7eb6'],[1.2,'#9b7bff']]){for(let k=0;k<5;k++){const a=k/5*2*Math.PI-Math.PI/2;gl.push(['F',c,[ell(u+0.17*Math.cos(a),0.17*Math.sin(a),0.14,0.09,a)]]);}
    gl.push(['F','#ffd23f',[ell(u,0,0.1,0.1)]],['F','#f2a81d',[ell(u+0.02,0.02,0.05,0.05)]]);}
  const garland=W3(1.6,0,'bend',gl);
  // Music: a staff with notes dancing along it, in the ink
  const mu=[];for(const v of [-0.4,-0.2,0,0.2,0.4])mu.push(['F',LIGHT,[rect(-0.02,v-0.012,2.42,v+0.012)]]);
  const head=(u,v)=>['F',DEEP,[ell(u,v,0.11,0.075,-0.4)]];
  mu.push(head(0.4,0.3),['L',DEEP,0.03,[[0.5,0.28],[0.5,-0.3]]],head(1.1,0.1),head(1.6,-0.1),['L',DEEP,0.03,[[1.2,0.08],[1.2,-0.5]]],['L',DEEP,0.03,[[1.7,-0.12],[1.7,-0.62]]],
    ['F',DEEP,[[[1.2,-0.5],[1.7,-0.62],[1.7,-0.52],[1.2,-0.4]]]],head(2.1,0.2),['L',DEEP,0.03,[[2.2,0.18],[2.2,-0.4]]],['L',DEEP,0.03,[[2.2,-0.4],[2.32,-0.22]]]);
  const music=W3(2.4,0,'bend',mu,true);
  // Zap: a lightning bolt zigzag with an orange glow
  const zz=[[-0.05,0.18],[0.3,-0.2],[0.45,0.05],[0.9,-0.25],[1.25,0.18]];
  const zap=W3(1.2,0,'bend',[['L','#ff9f1c',0.32,zz],['L','#ffd23f',0.18,zz],['L','#fff8c4',0.06,zz]]);
  // ----- the zany ones (owner: "anything really zany that you thought might be too much")
  // Bacon: a wavy rasher, fat and lean in stripes
  const bw2=(f0,f1,c)=>['F',c,[wave(-0.02,2.02,u=>f0+0.12*Math.sin(u*Math.PI)).concat(wave(-0.02,2.02,u=>f1+0.12*Math.sin(u*Math.PI)).reverse())]];
  const bacon=W3(2,0,'bend',[bw2(-0.45,0.45,'#b8432f'),bw2(-0.45,-0.3,'#f6d7c3'),bw2(-0.12,0.02,'#f3c9b0'),bw2(0.25,0.33,'#f6d7c3'),
    bw2(-0.27,-0.17,'#d85a40'),bw2(0.08,0.18,'#a33a28')]);
  // Tentacle: purple on top, pale underneath, with a row of suckers
  const tent=[['F','#7b3f9e',[rect(-0.02,-0.5,1.02,0.1)]],['F','#e7b9e8',[rect(-0.02,0.1,1.02,0.5)]],['F','#9b5cc0',[ell(0.25,-0.25,0.12,0.05)]]];
  for(const u of [0.25,0.75])tent.push(['F','#c98fd0',[ell(u,0.3,0.17,0.15)]],['F','#f7dcf7',[ell(u,0.3,0.11,0.09)]],['F','#b075bb',[ell(u,0.3,0.05,0.04)]]);
  const tentacle=W3(1,0,'bend',tent);
  // Chomp: a monster mouth, gums and teeth top and bottom, a tongue in the dark
  const chompP=[['F','#3a0d18',[rect(-0.004,-0.5,1.004,0.5)]],['F','#c2185b',[ell(0.5,0.05,0.34,0.12)]],['F','#e86a9a',[ell(0.42,0.02,0.1,0.05)]],
    ['F','#e86a9a',[rect(-0.004,-0.5,1.004,-0.38)]],['F','#e86a9a',[rect(-0.004,0.38,1.004,0.5)]]];
  // teeth: two on top, two below in between (one of them split at the ends of the piece, so it joins its neighbour)
  for(const o of [0,0.5])chompP.push(['F','#fffbe8',[[[o+0.02,-0.39],[o+0.48,-0.39],[o+0.25,-0.1]]]]);
  chompP.push(['F','#fffbe8',[[[0.27,0.39],[0.73,0.39],[0.5,0.1]]]],['F','#fffbe8',[[[0.77,0.39],[1.004,0.39],[1.004,0.1]]]],['F','#fffbe8',[[[-0.004,0.39],[0.23,0.39],[-0.004,0.1]]]]);
  const chomp=W3(1,0,'bend',chompP);
  // Pizza parade: slices marching along, pepperoni and all
  const slice=(cu,a)=>{const R=(u,v)=>{const c=Math.cos(a),s=Math.sin(a);return [cu+u*c-v*s,v*c+u*s];},E=(u,v,r)=>ell(...R(u,v),r,r);
    return [['F','#c9822f',[[R(-0.36,-0.4),R(-0.36,0.4),R(-0.46,0.4),R(-0.46,-0.4)].map(x=>x)]],['F','#f5c242',[[R(-0.38,-0.4),R(0.42,0),R(-0.38,0.4)]]],
      ['F','#ffe27a',[[R(-0.3,-0.3),R(0.3,0),R(-0.3,0.3)]]],['F','#c0392b',[E(-0.18,-0.12,0.07)]],['F','#c0392b',[E(-0.2,0.15,0.065)]],['F','#c0392b',[E(0.08,0.02,0.06)]],
      ['F','#4f9a4a',[ell(...R(-0.05,-0.08),0.04,0.02,a+0.5)]]];};
  const pizza=W3(2,0.1,'stamp',[...slice(0.5,0),...slice(1.5,0.25)]);
  // Caterpillar: fuzzy green segments, and every one of them has googly eyes
  const cat=[['F','#3e7d32',[ell(0.25,0.4,0.05,0.1)]],['F','#3e7d32',[ell(0.25,-0.4,0.05,0.1)]],['F','#4caf50',[ell(0.25,0,0.3,0.4)]],['F','#7bd36f',[ell(0.18,-0.12,0.12,0.12)]]];
  for(const dv of [-0.13,0.13])cat.push(['F','#ffffff',[ell(0.33,dv,0.1,0.1)],'k'],['F','#111111',[ell(0.37+0.02*Math.sign(dv),dv+0.03,0.045,0.045)],'k']);
  const caterpillar=W3(0.5,0,'bend',cat,'#4caf50');  // P10b: the body takes the ink, the googly eyes stay
  // Tape measure: yellow tape with ticks every tenth, longer at the half and the whole
  const tape=[['F','#f7c815',[rect(-0.02,-0.5,1.02,0.5)]],['F','#d9a90d',[rect(-0.02,0.4,1.02,0.5)]]];
  for(let k=0;k<10;k++){const u=k/10,l=k===0?0.55:k===5?0.4:0.22;tape.push(['F','#222222',[rect(u-0.012,-0.5,u+0.012,-0.5+l)]]);}
  tape.push(['F','#d62828',[ell(0.5,0.18,0.06,0.06)]]);
  const measure=W3(1,0,'bend',tape);
  return [['Rope',rope],['Braid',braid],['Ribbon',ribbon],['Hearts',hearts],['Ducklings',ducks],['Ants',ants],['Fish',school],['Bunting',bunting],
    ['Fairy lights',lights],['Piano',piano],['Candy cane',candy],['DNA',helix],['Garland',garland],['Music',music],['Zap',zap],['Chain',chain],['Footprints',feet],['Train tracks',track],
    ['Bacon',bacon],['Tentacle',tentacle],['Chomp',chomp],['Pizza parade',pizza],['Caterpillar',caterpillar],['Tape measure',measure]];
}
const BW_S=150;  // pixels per brush width on the mini canvas
// the piece's length: the slider's, or the exact length of the brush or drawing opened, until the slider is moved
function bwLen(){return bw.len??val('bwLen')/10;}
function bwMode(){return bw.mode==='one'?{mode:'stamp',one:true}:{mode:bw.mode};}
function bwBox(){const cv=$('bwCv'),L=bwLen()*BW_S;return {x0:(cv.width-L)/2,yc:cv.height/2,L};}
// from one copy to the next (a gap below zero: they overlap)
function bwStep(){return bw.mode==='one'?bwLen():bwLen()*(1+val('bwGap')/100);}
function bwToPiece(e){const cv=$('bwCv'),r=cv.getBoundingClientRect(),k=cv.width/r.width,b=bwBox();
  return [((e.clientX-r.left)*k-b.x0)/BW_S,((e.clientY-r.top)*k-b.yc)/BW_S];}
// the brush as it stands in the window (not frozen: the preview and the mini canvas draw it)
// P10b: in the window every part carries kp (true: on the "Keeps its colours" layer); a brush follows the ink when any part
// is on the "Follows my ink" layer, and only its keep parts are marked
function bwFollows(){return bw.art.some(q=>!q.kp);}
function bwOut(q,f){const {kp,...o}=q;return f&&kp?{...o,kp:true}:o;}
function bwBrush(){const f=bw.art.length?bwFollows():bw.ly==='follow';return {len:bwLen(),gap:val('bwGap')/100,...bwMode(),f,...(bw.bc?{bc:bw.bc}:{}),art:bw.art.length?bw.art.map(q=>bwOut(q,f)):[{k:'line',p:[0,0],w:0.01,c:'#000000'}]};}
// draw the piece's parts with a map from piece space to the canvas
function bwPiece(c,pb,m,ink,dim){
  const a0=c.globalAlpha;
  for(const q of pb.art){c.fillStyle=c.strokeStyle=pbColour(pb,q.c,ink,q.kp);if(dim)c.globalAlpha=a0*(!!q.kp===(bw.ly==='keep')?1:0.3);
    const pt=(p,i)=>[m[0]*p[i]+m[2]*p[i+1]+m[4],m[1]*p[i]+m[3]*p[i+1]+m[5]];c.beginPath();
    if(q.k==='fill'){for(const l of q.loops){for(let i=0;i<l.length;i+=2){const a=pt(l,i);i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]);}c.closePath();}c.fill('evenodd');}
    else{c.lineWidth=q.w*Math.hypot(m[0],m[1]);c.lineCap=c.lineJoin='round';const n=q.p.length;for(let i=0;i<n;i+=2){const a=pt(q.p,i);i?c.lineTo(a[0],a[1]):c.moveTo(a[0],a[1]);}if(n===2){const a=pt(q.p,0);c.lineTo(a[0]+0.01,a[1]);}c.stroke();}}
  c.globalAlpha=a0;
}
function bwDraw(){
  const cv=$('bwCv'),c=cv.getContext('2d'),b=bwBox(),pb=bwBrush(),ink=pb.bc||(pb.art.find(q=>!q.kp)||pb.art[0]).c,live=bw.drag&&bwAs(bw.drag.q);
  // the mini canvas shows the parts as drawn (kp kept, so the other layer can be dimmed); the preview draws the brush itself
  const mine=live?bw.art.concat([{...live,kp:bw.ly==='keep'}]):bw.art,pv0=live?{...bwBrush(),art:mine.map(q=>bwOut(q,mine.some(x=>!x.kp)))}:pb;
  const shown={...pb,f:false,art:mine.length?mine:pb.art};
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
  c.fillStyle='#f3f1ec';c.fillRect(0,b.yc-BW_S/2,cv.width,BW_S);
  // the faint neighbours stand where the stroke will put them; the piece itself lies on top, so it stays easy to draw on
  const st=bwStep()*BW_S,far=bw.mode==='one'?0:Math.min(8,Math.ceil(cv.width/2/st)+1);
  c.globalAlpha=0.3;for(let k=-far;k<=far;k++)if(k)bwPiece(c,shown,[BW_S,0,0,BW_S,b.x0+k*st,b.yc],ink,true);
  c.globalAlpha=1;bwPiece(c,shown,[BW_S,0,0,BW_S,b.x0,b.yc],ink,true);c.setLineDash([6,5]);c.strokeStyle='#888';c.lineWidth=1.5;c.strokeRect(b.x0,b.yc-BW_S/2,b.L,BW_S);c.setLineDash([]);
  if(dotsOn){const k=bwK(),bend=bw.mode==='bend';if(bend){c.setLineDash([5*k,4*k]);c.lineWidth=1.3*k;c.strokeStyle='#333';c.beginPath();c.moveTo(0,b.yc);c.lineTo(cv.width,b.yc);c.stroke();c.setLineDash([]);}
    for(let j=-far;j<=far;j++){if(bend)dotPut(c,[b.x0+j*st+b.L,b.yc],false,k);dotPut(c,[b.x0+j*st+(bend?0:b.L/2),b.yc],true,k);}}
  bwSelDraw(c);bwKeep();
  // the preview: a real pattern stroke along a curve, drawn as the pattern draws it
  const pv=$('bwPrev'),pc=pv.getContext('2d'),one=bw.mode==='one',W=one?Math.min(96,(pv.width-24)/pb.len):26,p=one?[pv.width/2,pv.height/2]:[];
  if(!one)for(let i=0;i<=80;i++){const t=i/80;p.push(20+t*(pv.width-40),pv.height/2+30*Math.sin(t*Math.PI*1.7));}
  pc.setTransform(1,0,0,1,0,0);pc.clearRect(0,0,pv.width,pv.height);
  pc.fillStyle=pc.strokeStyle=pv0.f?inkNow():ink;magicDraw(pc,{k:'line',mg:'pat',pb:pv0,p,w:W,c:pv0.f?inkNow():ink},[1,0,0,1,0,0]);
  if(dotsOn){const q=[];for(let i=0;i<p.length;i+=2)q.push([p[i],p[i+1]]);dotDraw(pc,q,W,{pb:pv0},false,0.8);}
}
// the ink the preview follows: the colour in hand on the paint bar
function inkNow(){return typeof ink==='string'?solidOf(ink):'#000000';}
// pb: the brush to change (Edit), else a new one. Editing makes a new brush that takes the old one's place in the row;
// strokes already painted keep the old one (a brush never changes once made)
function openBrushWin(pb,picked){
  bw.drag=bw.before=null;clearTimeout(bw.wait);bw.edit=pb||null;bw.picked=!!picked;bw.art=pb?pb.art.map(q=>({...q,kp:!pb.f||!!q.kp})):[];bw.hist=[];bw.ly=pb&&!pb.f?'keep':'follow';bw.mode=pb?pb.one?'one':pb.mode:'bend';bw.bc=pb&&pb.bc||null;bw.len=pb?pb.len:undefined;$('bwNote').hidden=true;
  $('bwInk').value=pb?pb.art[pb.art.length-1].c:inkNow();
  if(pb){setSlider('bwLen',Math.round(pb.len*10));setSlider('bwGap',Math.round(pb.gap*100));}
  $('bwTitle').textContent=picked?'Change the picked strokes':pb?'Change this brush':'Make a brush';
  $('bwUse').textContent=picked?'Save and change picked strokes':'Save and use';$('bwOnce').textContent=picked?'Change picked strokes once':'Try it';
  $('bwName').value=pb&&!pb.ready&&brushInfo.get(pb)?brushName(pb):pb&&pb.ready?brushName(pb)+' (mine)':nextName();Object.assign(bw,{art0:bw.art,mode0:bw.mode,gap0:val('bwGap'),L0:val('bwLen')});
  bwBack(pb?bwDrafts.get(pb):bwDraftNew);syncBw();$('brushWin').showModal();bwDraw();}
function syncBw(){for(const b of document.querySelectorAll('[data-bw]'))pressed(b,b.dataset.bw===bw.tool);
  for(const b of document.querySelectorAll('[data-bwc]'))pressed(b,b.dataset.bwc===bw.ly);
  for(const b of document.querySelectorAll('[data-bwm]'))pressed(b,b.dataset.bwm===bw.mode);
  $('bwUse').disabled=$('bwOnce').disabled=$('bwSvgOut').disabled=!bw.art.length;$('bwGap').closest('label,.row,[data-slider]').hidden=bw.mode==='one';
  const picks=bwPicks().length;$('bwPicked').hidden=bw.tool!=='sel';$('bwLyHint').textContent=picks?'Press the other one to change the picked parts.':bw.ly==='keep'?'Parts you draw now stay exactly these colours.':'Parts you draw now take the colour you paint with; lighter and darker parts become shades of it.';
  $('bwJoin').hidden=bw.mode==='one';$('bwJoin').disabled=!bw.art.length;for(const id of ['bwDup','bwFront','bwBack','bwDel','bwSpin'])$(id).disabled=!picks;$('bwAll').disabled=!bw.art.length;
  $('bwHint').textContent=bw.tool==='sel'?picks?'Drag to move. Corners resize, sides stretch, the round knob turns. Click beside it to let go.':'Click a part to pick it. Hold Shift, or press Pick several, for more than one.':bw.mode==='one'?'The stamp is as tall as the box; parts may reach past it.':'Draw inside the dashed box. The faint copies show how it joins its neighbours.';$('bwUndo').disabled=!(bw.hist&&bw.hist.length);
  $('bwCv').style.cursor=bw.tool==='sel'?'default':bw.tool==='move'?'move':bw.tool==='pick'||bw.tool==='can'||bw.tool==='rub'?'pointer':'crosshair';}
// every change to the piece goes through bwSet, so Undo takes back the last one, whatever it was (P9h2)
// (a new part goes on the layer in hand; changed parts keep theirs)
function bwPush(a){(bw.hist||(bw.hist=[])).push(a);if(bw.hist.length>100)bw.hist.shift();}
function bwSet(art){bwSettle();bwPush(bw.art);bw.art=art.map(q=>'kp' in q?q:{...q,kp:bw.ly==='keep'});syncBw();bwDraw();}
function bwAdd(q){bwSet(bw.art.concat([q]));}
const r3p=a=>a.map(r3);
// keep a point only once it is a fiftieth of a brush width from the last one kept (a mouse gives far more points than a
// piece needs, and each one is drawn again in every copy along every stroke)
function bwThin(p,closed){const o=[p[0],p[1]];for(let i=2;i<p.length;i+=2){const n=o.length;if(Math.hypot(p[i]-o[n-2],p[i+1]-o[n-1])>=0.02||(!closed&&i===p.length-2))o.push(p[i],p[i+1]);}return r3p(o);}
function bwDown(e){
  if(e.button||bw.drag)return;bwSettle();const p=bwToPiece(e),c=$('bwInk').value.toLowerCase();$('bwCv').setPointerCapture(e.pointerId);bw.by=e.pointerId;
  if(bw.tool==='sel'){bwSelDown(e,p);return;}
  if(bw.tool==='line')bw.drag={q:{k:'line',p:[p[0],p[1]],w:val('bwSize')/100,c}};
  else if(bw.tool==='shape')bw.drag={q:{k:'fill',loops:[[p[0],p[1]]],c}};
  else if(bw.tool==='pick'){const i=bwPartAt(e);if(i>=0)$('bwInk').value=bw.art[i].c;bw.drag=null;return;}
  else if(bw.tool==='rub'){bw.drag={rub:true,art0:bw.art};bwRub(e);return;}
  else if(bw.tool==='can'){bw.drag=null;bwCan(e,p,c);return;}
  else if(bw.tool==='move')bw.drag={from:p,art0:bw.art,q:null};
  else bw.drag={from:p,q:null,c};
  bw.drag.at=[e.clientX,e.clientY];   // where the freehand line is (bwMove)
  bwDraw();
}
function bwMove(e){
  const d=bw.drag;if(!d){bwCursor(e);return;}if(e.pointerId!==bw.by)return;if(d.sel){bwSelMove(e);return;}const p=bwToPiece(e);
  if(d.rub){bwRub(e);return;}
  if(bw.tool==='line'||bw.tool==='shape'){   // freehand: every pen point that adds shape (R4a: movesIn, penKeep in 08b)
    const to=bw.tool==='line'?d.q.p:d.q.loops[0],many=movesIn(e),at=penSteady([d.at,...many.map(m=>[m.clientX,m.clientY])]);
    for(const j of penKeep(at)){const q=j===many.length?p:bwToPiece({clientX:at[j][0],clientY:at[j][1]});to.push(q[0],q[1]);}
    d.at=at[many.length];}
  else if(bw.tool==='move'){bw.art=bwMap(d.art0,(u,v)=>[u+p[0]-d.from[0],v+p[1]-d.from[1]]);}
  else if(bw.tool==='straight')d.q={k:'line',p:[d.from[0],d.from[1],p[0],p[1]],w:val('bwSize')/100,c:d.c};
  else if(bw.tool==='rect'){const [a,b]=d.from;d.q={k:'fill',loops:[[a,b,p[0],b,p[0],p[1],a,p[1]]],c:d.c};}
  else{const cx=(d.from[0]+p[0])/2,cy=(d.from[1]+p[1])/2,rx=Math.abs(p[0]-d.from[0])/2,ry=Math.abs(p[1]-d.from[1])/2,l=[];
    for(let i=0;i<40;i++){const a=i/40*2*Math.PI;l.push(cx+rx*Math.cos(a),cy+ry*Math.sin(a));}d.q={k:'fill',loops:[l],c:d.c};}
  bwDraw();
}
function bwUp(e){
  if(e&&e.pointerId!==bw.by)return;const d=bw.drag;bw.drag=null;if(d&&d.sel){bwSelUp(d);return;}
  // rubbing out and moving change the piece as they go: one Undo step each, kept here
  if(d&&(d.rub||d.art0)){const now=bw.art;bw.art=d.art0;if(now!==d.art0)bwSet(bwRound(now));else bwDraw();return;}
  if(!d||!d.q){bwDraw();return;}
  const q=d.q;
  if(bw.tool==='straight'){if(Math.hypot(q.p[2]-q.p[0],q.p[3]-q.p[1])>0.01)bwAdd({...q,p:r3p(q.p),w:r3(q.w)});else bwDraw();}
  else if(bw.tool==='rect'){const l=q.loops[0];if(Math.abs(l[2]-l[0])>0.01&&Math.abs(l[5]-l[1])>0.01)bwAdd(bwAs({...q,loops:[r3p(l)]}));else bwDraw();}
  else if(q.k==='line')bwAdd({...q,p:bwThin(q.p,false),w:r3(q.w)});
  else if(q.loops[0].length>=6){const l=bwThin(q.loops[0],true);if(l.length>=6)bwAdd(bwAs({...q,loops:[l]}));else bwDraw();}
  else bwDraw();
}
// ----- more canvas tools (P9h2): straight line, rectangle, paint can, rub out, pick a colour, move, flip and turn
// every point of the piece through f(u,v)
function bwMap(art,f){const m=p=>{const o=new Array(p.length);for(let i=0;i<p.length;i+=2){const q=f(p[i],p[i+1]);o[i]=q[0];o[i+1]=q[1];}return o;};
  return art.map(q=>q.k==='fill'?{...q,loops:q.loops.map(m)}:{...q,p:m(q.p)});}
function bwRound(art){return art.map(q=>q.k==='fill'?{...q,loops:q.loops.map(r3p)}:{...q,p:r3p(q.p)});}
// the part under the pointer, top first (on the piece or one of its faint neighbours), else -1
function bwPartAt(e){
  const cv=$('bwCv'),r=cv.getBoundingClientRect(),k=cv.width/r.width,b=bwBox(),st=bwStep()*BW_S,c=cv.getContext('2d'),x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k;
  for(const os of bw.mode==='one'?[[0]]:[[0],[-st,st]])for(let i=bw.art.length-1;i>=0;i--){const q=bw.art[i],path=new Path2D(),pt=(p,j,o)=>[b.x0+o+p[j]*BW_S,b.yc+p[j+1]*BW_S];
    if(!!q.kp!==(bw.ly==='keep'))continue;  // only parts on the layer in hand answer
    for(const o of os){
      if(q.k==='fill'){for(const l of q.loops){for(let j=0;j<l.length;j+=2){const a=pt(l,j,o);j?path.lineTo(a[0],a[1]):path.moveTo(a[0],a[1]);}path.closePath();}}
      else{for(let j=0;j<q.p.length;j+=2){const a=pt(q.p,j,o);j?path.lineTo(a[0],a[1]):path.moveTo(a[0],a[1]);}if(q.p.length===2){const a=pt(q.p,0,o);path.lineTo(a[0]+0.01,a[1]);}}}
    c.save();c.setTransform(1,0,0,1,0,0);c.lineWidth=Math.max(10,q.k==='line'?q.w*BW_S:0);c.lineCap=c.lineJoin='round';
    const hit=q.k==='fill'?c.isPointInPath(path,x,y,'evenodd'):c.isPointInStroke(path,x,y);c.restore();
    if(hit)return i;}
  return -1;
}
// rub out: takes away the parts the pointer passes over
function bwRub(e){const i=bwPartAt(e);if(i>=0){bw.art=bw.art.filter((_,j)=>j!==i);bwDraw();}}
// paint can: on a part, gives it the colour; elsewhere fills the empty area round the pointer inside the dashed box (lines and
// shapes, and their neighbours' copies, are its walls). The fill goes under everything, reaching a little under its walls.
const BW_R=60;  // fill pixels per brush width
function bwCan(e,p,col){
  const i=bwPartAt(e);
  if(i>=0){if(bw.art[i].c!==col)bwSet(bw.art.map((q,j)=>j===i?{...q,c:col}:q));return;}
  const L=bwLen(),W=Math.max(2,Math.round(L*BW_R)),H=BW_R;
  if(p[0]<0||p[0]>L||p[1]<-0.5||p[1]>0.5)return;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const gap_=bwStep(),n=bw.mode==='one'?0:Math.min(8,Math.ceil(L/gap_));for(let o=-n;o<=n;o++)bwPiece(c,{...bwBrush(),f:false},[BW_R,0,0,BW_R,o*gap_*BW_R,H/2],'#000000');
  const d=c.getImageData(0,0,W,H).data,wall=new Uint8Array(W*H);for(let j=0;j<W*H;j++)wall[j]=d[4*j+3]>40?1:0;
  const sx=Math.min(W-1,Math.max(0,Math.floor(p[0]*BW_R))),sy=Math.min(H-1,Math.max(0,Math.floor((p[1]+0.5)*BW_R)));
  if(wall[sy*W+sx])return;
  const R=new Uint8Array(W*H),st=[sy*W+sx];R[sy*W+sx]=1;
  while(st.length){const j=st.pop(),x=j%W,y=(j-x)/W;
    for(const n of [x>0?j-1:-1,x<W-1?j+1:-1,y>0?j-W:-1,y<H-1?j+W:-1])if(n>=0&&!R[n]&&!wall[n]){R[n]=1;st.push(n);}}
  // the fill lies under its walls (it goes in first), so it reaches two pixels in under them, and never out past a thin one
  for(let g=0;g<2;g++){const G=R.slice();for(let j=0;j<W*H;j++)if(!R[j]&&wall[j]){const x=j%W;
    if((x>0&&R[j-1])||(x<W-1&&R[j+1])||(j>=W&&R[j-W])||(j<W*H-W&&R[j+W]))G[j]=1;}R.set(G);}
  const loops=traceRegion(R,W,H).map(l=>{const o=[];for(let j=0;j<l.length;j+=2){const u=(l[j]+0.5)/BW_R;o.push(r3(u<=1.5/BW_R?-0.02:u>=L-1.5/BW_R?L+0.02:u),r3(Math.min(0.5,Math.max(-0.5,(l[j+1]+0.5)/BW_R-0.5))));}return bwThin(o,true);}).filter(l=>l.length>=6);
  if(loops.length)bwSet([{k:'fill',loops,c:col}].concat(bw.art));
}
function useBrush(keep){
  if(!bw.art.length)return;bwSettle();
  const f=bwFollows(),pb=Object.freeze({len:bwLen(),gap:r3(val('bwGap')/100),...bwMode(),f,...(bw.bc?{bc:bw.bc}:{}),art:Object.freeze(bw.art.map(q=>Object.freeze(bwOut(q,f))))});
  brushInfo.set(pb,{name:$('bwName').value.trim().slice(0,30)||nextName(),kept:!!keep});
  // picked strokes (Select): only they take the changed brush, as one Undo step; everything else stays as painted
  if(bw.picked){
    const items=selPatterns();$('brushWin').close();bwDone();if(!items.length)return;
    const before=copy(S),map=new Map();for(const it of items)map.set(it.g,{...it.g,pb});
    S.art=artWith(S.art,map);sel={...sel,items:sel.items.map(it=>map.has(it.g)?{g:map.get(it.g),h:it.h}:it),art:S.art};
    madeBrushes=madeBrushes.concat([pb]);keepBrushes();brushVer++;curBrush=pb;
    if(changed(before))remember(before);refresh();syncSelBar();return;
  }
  const at=bw.edit?madeBrushes.indexOf(bw.edit):-1;
  madeBrushes=at>=0?madeBrushes.map((b,i)=>i===at?pb:b):madeBrushes.concat([pb]);
  keepBrushes();brushVer++;curBrush=pb;$('brushWin').close();bwDone();setPaintTool('pattern');bwWelcome(pb,keep);
}
// the brushes to offer: made this visit, then any others the design's strokes use
const pbKeys=new WeakMap(),pbKey=pb=>{let k=pbKeys.get(pb);if(!k){k=JSON.stringify([pb.len,pb.gap,pb.mode,pb.f,pb.bc||null,pb.art.map(q=>[q.k,q.c,q.w||0,q.p||q.loops,q.kp?1:0]),...(pb.one?[1]:[])]);pbKeys.set(pb,k);}return k;};
function brushList(){const out=madeBrushes.slice(),seen=new Set(READY.map(x=>pbKey(x[1])).concat(out.map(pbKey),[...goneBrushes]));
  for(const r of S.art)if(r.g.pb&&!out.includes(r.g.pb)&&!seen.has(pbKey(r.g.pb))){out.push(r.g.pb);seen.add(pbKey(r.g.pb));}return out;}
function brushThumb(pb,cv){cv=cv||document.createElement('canvas');cv.width=80;cv.height=40;
  const c=cv.getContext('2d'),ink0=pb.f?inkNow():pb.art[0].c,p=pb.one?[40,20]:[];if(!pb.one)for(let i=0;i<=24;i++)p.push(6+i*68/24,20+5*Math.sin(i/24*2*Math.PI));
  c.clearRect(0,0,80,40);c.fillStyle=c.strokeStyle=ink0;magicDraw(c,{k:'line',mg:'pat',pb,p,w:pb.one?Math.min(36,74/pb.len):pb.len>2?16:13,c:ink0},[1,0,0,1,0,0]);return cv;}
// ----- My brushes (P9f): names, and which are kept for next time (localStorage monotile-brushes, {v:1,list:[{name,b}]})
var brushInfo=new WeakMap();
function brushName(pb){const r=READY.find(x=>x[1]===pb);return r?r[0]:(brushInfo.get(pb)||{}).name||'From this design';}
function keepBrushes(){
  const list=madeBrushes.filter(b=>(brushInfo.get(b)||{}).kept).map(b=>({name:brushName(b),b}));
  try{localStorage.setItem('monotile-brushes',JSON.stringify({v:1,list}));}catch(e){}
}
function loadBrushes(){
  let o;try{o=JSON.parse(localStorage.getItem('monotile-brushes')||'null');}catch(e){return;}
  if(!o||!Array.isArray(o.list))return;
  for(const x of o.list.slice(0,200)){try{const pb=readBrush(x.b);brushInfo.set(pb,{name:String(x.name||'My brush').slice(0,30),kept:true});madeBrushes.push(pb);}catch(e){}}
}
function nextName(){const used=new Set(brushList().map(brushName));let n=1;while(used.has('My brush '+n))n++;return 'My brush '+n;}
// ----- the gallery: one button on the bar opens a grid of every brush, each with its picture, name and symbols
// the button that opens it: the brush's name on the bar while the panel is away (28d), else the pattern brush button
function galButton(){return $('brushLib').offsetParent?$('brushLib'):$('brushPick');}
function galOpen(open){
  const p=$('brushGal');if(open===undefined)open=p.hidden;if(p.hidden===!open)return;p.hidden=!open;pressed($('brushPick'),open);pressed($('brushLib'),open);
  if(open){syncGallery();if(!phone())popPlace(p,galButton());else p.style.maxHeight='';}
}
function galTile(pb,attr,val,mine){
  const t=document.createElement('div');t.className='bgTile'+(paintTool==='pattern'&&pb===curBrush?' cur':'');
  const b=document.createElement('button'),name=brushName(pb),info=brushInfo.get(pb);b.dataset[attr]=val;b.title='Paint with '+name;
  pressed(b,paintTool==='pattern'&&pb===curBrush);b.append(brushThumb(pb));
  const n=document.createElement('span');n.className='bgName';n.textContent=name;
  const sy=document.createElement('span');sy.className='bgSym';
  for(const [ch,tip] of [pb.one?['\u2316','A stamp: click to place one']:pb.mode==='bend'?['\u223F','Bends round curves']:['\u2058','Stamps whole copies'],pb.f?['\u25CF','Follows your ink']:['\u25D1','Keeps its own colours'],
      ...(mine&&!(info&&info.kept)?[['\u25CB','Only tried: not kept for next time']]:[])]){const e=document.createElement('span');e.textContent=ch;e.title=tip;if(ch==='\u25CF')e.style.color=inkNow();sy.append(e);}
  b.append(n,sy);b.onclick=()=>{curBrush=pb;galOpen(false);setPaintTool('pattern');};t.append(b);
  const acts=document.createElement('span');acts.className='bgActs';
  const act=(label,key,tip,fn)=>{const x=document.createElement('button');x.textContent=label;x.dataset[key]=val;x.title=tip;x.onclick=fn;acts.append(x);};
  act('Edit','bedit',mine?'Change this brush (strokes already painted keep their look)':'Make your own copy of this brush to change',()=>{galOpen(false);openBrushWin(pb);});
  act('Share','bshare','Copy a link that gives this brush to someone else',()=>{galOpen(false);shareBrush(pb);});
  act('SVG','bsvg','Save it as an SVG file: open it in a drawing program, or give it to someone',()=>saveBrushSvg(pb));
  if(mine){
    act('Rename','bren','Give this brush a new name',()=>renameBrush(pb,n));
    act('Delete','bdel','Take this brush off the list (strokes already painted with it stay as they are)',()=>deleteBrush(pb));
  }
  t.append(acts);return t;
}
// what a tile shows of a brush, so a list that came out the same is not drawn again (opening the library again costs nothing)
const galIds=new WeakMap();let galIdN=0;
const galKey=pb=>{let i=galIds.get(pb);if(!i)galIds.set(pb,i=++galIdN);return i+(pb.f?'f':'')+((brushInfo.get(pb)||{}).kept?'k':'')+brushName(pb);};
function syncGallery(){
  const p=$('brushGal');if(p.hidden)return;const list=brushList();
  const sig=brushVer+':'+list.map(galKey).join(',')+':'+(paintTool==='pattern'?curBrush&&pbKey(curBrush):'')+':'+inkNow();if(p.dataset.sig===sig)return;p.dataset.sig=sig;
  syncPlain();const rr=$('readyRow'),pr=$('pbRow'),ps=$('myStamps');rr.innerHTML='';pr.innerHTML='';ps.innerHTML='';
  for(const [name,pb] of READY)rr.append(galTile(pb,'ready',name,false));
  list.forEach((pb,i)=>(pb.one?ps:pr).append(galTile(pb,'pb',i,true)));$('pbNone').hidden=pr.children.length>0;$('myStampsHead').hidden=!ps.children.length;
}
function syncBrushRow(){
  if(!READY||!madeBrushes)return;
  const pick=$('brushPick');if(!pick)return;const pb=paintTool==='pattern'&&curBrush?curBrush:null,sig=(pb?pbKey(pb):'')+':'+inkNow()+':'+brushVer;
  pressed(pick,!$('brushGal').hidden);
  if(pick.dataset.sig!==sig){pick.dataset.sig=sig;const cv=pick.querySelector('canvas');cv.hidden=!pb;if(pb)brushThumb(pb,cv);$('brushPickName').textContent=pb?brushName(pb):'Pattern brushes';}
  if(popLent)syncPopBtns();
  syncGallery();
}
function renameBrush(pb,span){
  const inp=document.createElement('input');inp.type='text';inp.maxLength=30;inp.value=brushName(pb);inp.title='Type a name, then press Enter';
  span.replaceWith(inp);inp.focus();inp.select();let done=false;
  const end=ok=>{if(done)return;done=true;const v=inp.value.trim().slice(0,30);
    if(ok&&v){const i=brushInfo.get(pb)||{kept:false};brushInfo.set(pb,{...i,name:v});keepBrushes();brushVer++;}
    $('brushGal').dataset.sig='';syncBrushRow();};
  inp.onkeydown=e=>{if(e.key==='Enter')end(true);if(e.key==='Escape'){e.stopPropagation();end(false);}};inp.onblur=()=>end(true);
}
$('makeBrush').onclick=()=>{galOpen(false);openBrushWin();};
$('brushPick').onclick=()=>galOpen();
$('galClose').onclick=()=>galOpen(false);
addEventListener('pointerdown',e=>{if(!$('brushGal').hidden&&!e.target.closest('#brushGal,#brushPick,#brushLib,#pbBrush,#ask'))galOpen(false);},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('brushGal').hidden)galOpen(false);});
$('selBrush').onclick=()=>{const it=selPatterns();if(it.length)openBrushWin(it[0].g.pb,true);};
// Delete takes your own brush off the list (and out of My brushes, after asking): strokes painted with it keep it (and it
// stays in their file), and a brush read back from a file that was deleted this visit stays off the list.
function deleteBrush(pb){
  pb=pb||curBrush;if(!pb||pb.ready)return;
  const go=()=>{const list=brushList(),i=list.indexOf(pb);goneBrushes.add(pbKey(pb));
    madeBrushes=madeBrushes.filter(b=>b!==pb);keepBrushes();brushVer++;
    if(pb===curBrush){const rest=brushList();curBrush=rest[Math.max(0,Math.min(i-1,rest.length-1))]||READY[0][1];}
    if(paintTool==='pattern')setPaintTool('pattern');else syncBrushRow();
    say('Brush deleted. Strokes already painted with it stay as they are.');};
  if((brushInfo.get(pb)||{}).kept)ask('Delete "'+brushName(pb)+'"? It is not kept for next time any more. Strokes already painted with it stay as they are.',go,null,['Delete','Keep it'],true);
  else go();
}
loadBrushes();
$('bwCancel').onclick=()=>$('brushWin').close();
$('bwUse').onclick=()=>useBrush(true);
$('bwOnce').onclick=()=>useBrush(false);
$('bwUndo').onclick=()=>{bwSettle();if(!bw.hist||!bw.hist.length)return;const h=bw.hist.pop();
  if(Array.isArray(h))bw.art=h;else{Object.assign(bw,{art:h.art,ly:h.ly,mode:h.mode,bc:h.bc});setSlider('bwLen',h.L);setSlider('bwGap',h.gap);bw.len=h.len;$('bwName').value=h.name;$('bwNote').hidden=true;}  // an SVG was loaded: its settings go too
  syncBw();bwDraw();};
$('bwClear').onclick=()=>{if(bw.art.length)bwSet([]);};
// the whole piece: flipped across or along, or turned half round (inside its box)
// with Copy pressed (owner, 2026-12-11), the flipped or turned piece is added beside the original, for symmetry
// (with parts picked, only they, about their own middle)
function bwFlip(su,sv){if(!bw.art.length)return;bwSettle();const ids=bwPicks(),b=ids.length?bwBounds(bw.art,ids):[0,0,bwLen(),0],f=(u,v)=>[su<0?b[0]+b[2]-u:u,sv<0?b[1]+b[3]-v:v];
  if(!ids.length){const m=bwRound(bwMap(bw.art,f));bwSet(bw.copy?bw.art.concat(m):m);return;}
  const m=bwChange(bw.art,ids,f),n=bw.art.length;if(bw.copy)bwCommit(bw.art.concat(ids.map(i=>m[i])),ids.map((_,j)=>n+j));else bwCommit(m,ids);}
$('bwFlipV').onclick=()=>bwFlip(1,-1);
$('bwFlipU').onclick=()=>bwFlip(-1,1);
$('bwTurn').onclick=()=>bwFlip(-1,-1);
$('bwCopy').onclick=()=>{bw.copy=!bw.copy;pressed($('bwCopy'),bw.copy);};
for(const b of document.querySelectorAll('[data-bw]'))b.onclick=()=>{bwSettle();bw.tool=b.dataset.bw;syncBw();bwDraw();};
for(const b of document.querySelectorAll('[data-bwm]'))b.onclick=()=>{bw.mode=b.dataset.bwm;syncBw();bwDraw();};
$('bwLen').addEventListener('input',()=>{bw.len=undefined;});$('bwLenN').addEventListener('input',()=>{bw.len=undefined;});
for(const id of ['bwLen','bwGap','bwSize'])$(id).addEventListener('input',bwDraw);
$('bwCv').onpointerdown=bwDown;$('bwCv').onpointermove=bwMove;$('bwCv').onpointerup=$('bwCv').onpointercancel=bwUp;

// ---------- P9g: reshaping the last magic stroke ----------
// The box (Colours page, shown with a magic brush in hand) changes the magic stroke drawn last: width (a share of the width
// it was drawn at), leaf size and spacing and Shuffle (vine), gap and piece length (pattern). magicMine remembers, for a
// recipe made here, the stroke as drawn (base) and its width share, so sliders always start from the stroke as drawn.
// A slider drag is one Undo step.
var magicMine=new WeakMap(),magicBefore=null;
function lastMagicRec(){if(typeof S==='undefined'||!S||!S.art)return null;for(let i=S.art.length-1;i>=0;i--){const g=S.art[i].g;if(g.mg&&!g.live&&!g.hd)return g;}return null;}
function magicLink(g){let m=magicMine.get(g);if(!m){m={base:g,wp:1};magicMine.set(g,m);}return m;}
function showMagicBox(){
  const box=$('magicBox');if(!box)return;const g=tool==='paint'&&isMagic(paintTool)?lastMagicRec():null;
  box.hidden=!g;if(popLent)syncPopBtns();if(!g||magicBefore)return;
  $('mVine').hidden=g.mg!=='vine';$('mPat').hidden=g.mg!=='pat';const m=magicLink(g);
  const put=(id,v)=>{const r=Math.round(v);if(+$(id).value!==r){$(id).value=r;$(id+'N').value=$(id).value;}};
  put('mWidth',m.wp*100);
  if(g.mg==='vine'){put('mLeaf',(g.ls||1)*100);put('mSpace',(g.lg||1)*100);}
  else{put('mGap',(g.gp??g.pb.gap)*100);put('mLen',(g.pl||1)*100);$('mGap').closest('label,.row,[data-slider]').hidden=!!g.pb.one;}
}
function magicEdit(done,shuffle){
  const g=lastMagicRec();if(!g){magicBefore=null;return;}
  if(!magicBefore)magicBefore=copy(S);
  const m=magicLink(g),wp=val('mWidth')/100,key=['mWidth','mLeaf','mSpace','mGap','mLen'].map(val).join();
  // (letting go of a slider: the last 'input' already made this very recipe, so only the Undo step is closed)
  if(done&&!shuffle&&m.k===key){const before=magicBefore;magicBefore=null;if(changed(before))remember(before);return;}
  if(shuffle)m.base={...m.base,sd:Math.floor(Math.random()*4294967296)};
  const b=m.base,n={...b};delete n.live;for(const k of ['ly','nm','hd','gi']){if(g[k]!==undefined)n[k]=g[k];else delete n[k];}
  n.w=r3(b.w*wp);if(b.ws)n.ws=b.ws.map(x=>r3(x*wp));
  const set=(k,v,plain)=>{if(Math.abs(v-plain)<1e-9)delete n[k];else n[k]=r3(v);};
  if(b.mg==='vine'){set('ls',val('mLeaf')/100,1);set('lg',val('mSpace')/100,1);}
  else{set('gp',val('mGap')/100,b.pb.gap);set('pl',val('mLen')/100,1);}
  S.art=artWith(S.art,new Map([[g,n]]));magicMine.set(n,{base:m.base,wp,k:key});autosave();redraw();
  if(done){const before=magicBefore;magicBefore=null;if(changed(before))remember(before);}
}
for(const id of ['mWidth','mLeaf','mSpace','mGap','mLen'])for(const el of [$(id),$(id+'N')]){
  el.addEventListener('input',()=>magicEdit(false));el.addEventListener('change',()=>magicEdit(true));}
$('mShuffle').onclick=()=>magicEdit(true,true);
