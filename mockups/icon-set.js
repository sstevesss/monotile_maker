// The icons, one drawing each, on a 48 x 48 square. Shown by icon-paper-4.html.
// f(path,colour) = a filled paper shape; s(path,colour,width) = a round-ended strip; g(transform,shapes) = a group;
// W(x,y,size) = a small wavy tile that fits its own copies (they stand `size` apart); tile = the big wavy tile; eye(x,y,radius,lookx,looky).
// Colours: a orange (your tile), b blue (the tool), c green (what Grow adds), d pink, e tan sheet (how it was), k dark ink (turns pale in the dark look), w white.
const W=(x,y,z=16)=>{const k=z/16;return `M${x} ${y}c${5*k} ${-5*k} ${10*k} ${5*k} ${16*k} 0c${5*k} ${5*k} ${-5*k} ${10*k} 0 ${16*k}c${-6*k} ${5*k} ${-11*k} ${-5*k} ${-16*k} 0c${-5*k} ${-6*k} ${5*k} ${-11*k} 0 ${-16*k}Z`;};
const f=(d,c,x='')=>`<path d="${d}" fill="var(--${c})" ${x}/>`,s=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,g=(t,h)=>`<g transform="${t}">${h}</g>`;
const eye=(x,y,r=4.6,dx=1.2,dy=.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x+dx}" cy="${y+dy}" r="${r*.52}" fill="#23262d"/>`;
const tile='M10 9C18 4 28 14 39 9C44 19 34 28 39 39C28 44 20 34 10 39C5 29 15 20 10 9Z';

// ---- Refined set (round 2). RULES: every shape is drawn as a "core" path and given a 3-unit stroke of its own colour (fr), so each
// convex corner is rounded to radius 1.5 and the shape grows 1.5 all round; concave corners stay sharp (scissors). Gaps between pieces
// of one thing are 2.5 visible: cut(id,content,cover) hides content within 2.5 of cover's outline (a mask), so the background shows through.
// Lines/arrows are drawn as filled polygons (square ends), never round-capped strokes. Waves: S edges with +-5 bumps per 16 (see W).
const GAP=2.5;
const fr=(d,c,x='',w=3)=>`<path d="${d}" fill="var(--${c})" stroke="var(--${c})" stroke-width="${w}" stroke-linejoin="round" ${x}/>`;
const ln=(x1,y1,x2,y2,w,c)=>{const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy*(w-3)/2,ny=ux*(w-3)/2,a=1.5,p=[[x1+ux*a+nx,y1+uy*a+ny],[x2-ux*a+nx,y2-uy*a+ny],[x2-ux*a-nx,y2-uy*a-ny],[x1+ux*a-nx,y1+uy*a-ny]];return fr('M'+p.map(q=>q.map(v=>+v.toFixed(2)).join(' ')).join('L')+'Z',c);};
const poly=(p,c,x='')=>fr('M'+p.map(q=>q.join(' ')).join('L')+'Z',c,x);
const cut=(id,content,d,t='',sc=1)=>`<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="90" height="90"><rect x="-20" y="-20" width="90" height="90" fill="#fff"/><g transform="${t}"><path d="${d}" fill="#000" stroke="#000" stroke-width="${(2*GAP+3)/sc}" stroke-linejoin="round"/></g></mask><g mask="url(#${id})">${content}</g>`;
const frs=(d,c,sc,x='')=>fr(d,c,x,3/sc);
const cr=(tx,ty,sc,col,lx,ly,lw)=>g(`translate(${tx} ${ty}) scale(${sc})`,frs(tile,col,sc)+eye(19,21,5.6,lx,ly).replace(/#fff/,lw||'#fff')+eye(31,21,5.6,lx,ly).replace(/#fff/,lw||'#fff'));
const tileP='M19 9.5H34C34 16 44 16 44 24S34 32 34 38.5H19C19 32 29 32 29 24S19 16 19 9.5Z';

const biteTile=(id)=>`<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="90" height="90"><rect x="-20" y="-20" width="90" height="90" fill="#fff"/><circle cx="27" cy="25" r="11.5" fill="#000"/></mask><g mask="url(#${id})">${g('translate(-3.5 7) scale(.75)',frs(tile,'a',.75))}</g>`;
// the two helpers below: Repeat's tiles (hexT, flock) and Curves' handle (hand)
// a six-sided tile with wavy sides that fits its own copies by sliding (A, B) ; drawn as one path
const hexT=(u,k=.24)=>{const P=[[0,-1],[.866,-.5],[.866,.5],[0,1],[-.866,.5],[-.866,-.5]].map(p=>p.map(v=>v*u));
 const seg=(a,b,s)=>{const dx=b[0]-a[0],dy=b[1]-a[1],n=[-dy*s,dx*s];return [[a[0]+dx*.33+n[0],a[1]+dy*.33+n[1]],[a[0]+dx*.67-n[0],a[1]+dy*.67-n[1]],b];};
 const S=[k,-k,k],out=[];for(let i=0;i<3;i++)out.push(seg(P[i],P[i+1],S[i]));
 const op=(i)=>{const t=[P[(i+4)%6][0]-P[i][0],P[(i+4)%6][1]-P[i][1]],[c1,c2]=out[i],a=P[i];const q=p=>[p[0]+t[0],p[1]+t[1]];return [q(c2),q(c1),q(a)];};
 for(let i=0;i<3;i++)out.push(op(i));
 return {P,d:'M'+P[0].map(v=>v.toFixed(2)).join(' ')+out.map(c=>'C'+c.map(p=>p.map(v=>v.toFixed(2)).join(' ')).join(' ')).join('')+'Z'};};
const flock=(u,cells,gap,k,rot=0,cols)=>{const t=hexT(u,k),A=[1.732*u,0],B=[.866*u,1.5*u],c=cells.map(([i,j])=>[i*A[0]+j*B[0],i*A[1]+j*B[1]]),mx=(Math.min(...c.map(p=>p[0]))+Math.max(...c.map(p=>p[0])))/2,my=(Math.min(...c.map(p=>p[1]))+Math.max(...c.map(p=>p[1])))/2,sc=1-(gap+3)/(1.732*u);
 return g(`translate(24 24) rotate(${rot})`,c.map((p,i)=>g(`translate(${(p[0]-mx).toFixed(2)} ${(p[1]-my).toFixed(2)}) scale(${sc.toFixed(3)})`,fr(t.d,cols?cols[i]:'a','',(3/sc).toFixed(2)))).join(''));};
const hand=(x,y,ang,L,r=4.4,q=4)=>{const a=ang*Math.PI/180,dx=Math.cos(a)*L,dy=Math.sin(a)*L;return ln(x-dx,y-dy,x+dx,y+dy,4,'b')+`<circle cx="${x-dx}" cy="${y-dy}" r="${r}" fill="var(--b)"/><circle cx="${x+dx}" cy="${y+dy}" r="${r}" fill="var(--b)"/>`+g(`translate(${x} ${y}) rotate(${ang})`,fr(`M${-q} ${-q}H${q}V${q}H${-q}Z`,'k'));};
const I={

Push:cut('pm',fr('M19 9.5H34V38.5H19Z','e'),tileP)+fr(tileP,'a')+poly([[3,21.5],[8.5,21.5],[8.5,16],[15,24],[8.5,32],[8.5,26.5],[3,26.5]],'b'),
Grow:fr('M20 13C34 8 46 14 45 25S34 40 20 37Z','c')+g('translate(-3.5 7) scale(.75)',frs(tile,'a',.75))+ln(29.5,25,43,25,5.5,'w')+ln(36.25,18.25,36.25,31.75,5.5,'w'),
Carve:biteTile('cb')+ln(29,25,43,25,5.5,'k'),
Curves:`<path d="M6 43C6 16.5 18 16 24 16S42 16.5 42 43" fill="none" stroke="var(--a)" stroke-width="7"/>`+hand(24,16,0,17),
Brush:g('rotate(42 24 24)',fr('M21 -3H27L28.5 17H19.5Z','b')+fr('M19 16H29V25H19Z','e')+fr('M19 30.5H29C30.5 37 28 39.5 24 46C20 39.5 17.5 37 19 30.5Z','a')),
Shapes:cut('sh1',fr('M6 6H25V25H6Z','b'),'M27 36m-13 0a13 8.5 0 1 0 26 0a13 8.5 0 1 0 -26 0')+`<ellipse cx="27" cy="36" rx="13" ry="8.5" fill="var(--a)" stroke="var(--a)" stroke-width="3"/>`+ln(30,18,44,5,5,'k'),
Stamp:fr('M24 3.5A6.5 6.5 0 0 1 28.5 15L29 22H19L19.5 15A6.5 6.5 0 0 1 24 3.5Z','b')+fr('M8.5 25H39.5V31H8.5Z','b')+fr('M13.5 38H34.5V42H13.5Z','a'),
Fill:g('translate(24 24) scale(.94) translate(-24 -24) rotate(-38 22 24)',fr('M10.5 9H33.5L31 35.5L28.5 38H15.5L13 35.5Z','b')+fr('M7.5 7H36.5V10.5H7.5Z','e'))+g('translate(24 24) scale(.94) translate(-24 -24)',fr('M31 12C42 10 46 18 45.5 30C45.4 35 38.5 35 38.4 30C38.3 25 36 22 28 22Z','a')),
Eraser:g('rotate(-42 25 21)',fr('M18 12.5H11A3 3 0 0 0 8 15.5V27.5A3 3 0 0 0 11 30.5H18Z','e')+fr('M23 12.5H39A3 3 0 0 1 42 15.5V27.5A3 3 0 0 1 39 30.5H23Z','b'))+ln(4.5,43.5,19,43.5,5,'a'),
Pick:g('rotate(45 24 24)',fr('M19.5 8V3.5A4.5 4.5 0 0 1 28.5 3.5V8Z','b')+fr('M20 12H28V31H20Z','e')+fr('M17.5 8.5H30.5V12H17.5Z','b')+fr('M19.5 36H28.5L24 44.5Z','a')),
Smooth:cut('sm',fr('M4.5 44V36H17V24H31V12H44.5V44Z','e'),'M4.5 44V43C18 43 30 20 44.5 20V44Z')+fr('M4.5 44V43C18 43 30 20 44.5 20V44Z','a'),
Repeat:flock(10.8,[[0,0],[1,0],[0,1],[1,1]],1.7,.26),
Explore:cr(-5,4,.95,'a',2,-1)+ln(43,5,43,44,4.5,'k')+poly([[43,3.5],[25,10],[43,16.5]],'b'),
Look:cut('lk',cr(-8,-5,.74,'a',0,0).replace(/<circle[^>]*>/g,''),tile,'translate(6.5 5.5) scale(.9)',.9)+cr(6.5,5.5,.9,'k',1.5,.4,'var(--lw)'),
'My designs':cut('md2',cut('md1',fr('M5.5 12.5H17L20.5 16.5H42.5V42H5.5Z','e'),W(14,4,20)),'M5.5 28.5H42.5L40 42H8Z')+cut('md3',fr(W(14,4,20),'a'),'M5.5 28.5H42.5L40 42H8Z')+fr('M5.5 28.5H42.5L40 42H8Z','e'),
Share:fr('M6.5 23H12.5V35H35.5V23H41.5V43H6.5Z','e')+poly([[21.5,30.5],[21.5,16],[13,16],[24,3.5],[35,16],[26.5,16],[26.5,30.5]],'b'),
Undo:`<path d="M17 35H28A10 10 0 0 0 28 15H16" fill="none" stroke="var(--b)" stroke-width="6.5"/>`+poly([[17.5,4],[4.5,15],[17.5,26]],'b'),
Surprise:cr(3.5,-6,.86,'a',0,-1.5)+fr('M9.5 31H38.5V43H9.5Z','b')+fr('M9.5 31L3.5 22L9 21L14 31Z','b')+fr('M38.5 31L44.5 22L39 21L34 31Z','b')};
