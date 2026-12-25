// The icons, one drawing each, on a 48 x 48 square. Shown by icon-paper-4.html.
// f(path,colour) = a filled paper shape; s(path,colour,width) = a round-ended strip; g(transform,shapes) = a group;
// W(x,y,size) = a small wavy tile that fits its own copies (they stand `size` apart); tile = the big wavy tile; eye(x,y,radius,lookx,looky).
// Colours: a orange (your tile), b blue (the tool), c green (what Grow adds), d pink, e tan sheet (how it was), k dark ink (turns pale in the dark look), w white.
const W=(x,y,z=16)=>{const k=z/16;return `M${x} ${y}c${5*k} ${-5*k} ${10*k} ${5*k} ${16*k} 0c${5*k} ${5*k} ${-5*k} ${10*k} 0 ${16*k}c${-6*k} ${5*k} ${-11*k} ${-5*k} ${-16*k} 0c${-5*k} ${-6*k} ${5*k} ${-11*k} 0 ${-16*k}Z`;};
const f=(d,c,x='')=>`<path d="${d}" fill="var(--${c})" ${x}/>`,s=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,g=(t,h)=>`<g transform="${t}">${h}</g>`;
const eye=(x,y,r=4.6,dx=1.2,dy=.6,pr=.52)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x+dx}" cy="${y+dy}" r="${r*pr}" fill="#23262d"/>`;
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
const cr=(tx,ty,sc,col,lx,ly,lw,pr)=>g(`translate(${tx} ${ty}) scale(${sc})`,frs(tile,col,sc)+eye(19,21,5.6,lx,ly,pr).replace(/#fff/,lw||'#fff')+eye(31,21,5.6,lx,ly,pr).replace(/#fff/,lw||'#fff'));
// cap(x,y,angle,w,c): rounds the square end of a stroke of width w that ends at (x,y) heading `angle` degrees (adds 1.5 with a 1.5 corner)
const cap=(x,y,a,w,c)=>g(`translate(${x} ${y}) rotate(${a})`,fr(`M-1.5 ${-(w-3)/2}H0V${(w-3)/2}H-1.5Z`,c));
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
const hand=(x,y,ang,L,r=4,q=3.5)=>{const a=ang*Math.PI/180,dx=Math.cos(a)*L,dy=Math.sin(a)*L;return ln(x-dx,y-dy,x+dx,y+dy,4,'b')+`<circle cx="${x-dx}" cy="${y-dy}" r="${r}" fill="var(--b)"/><circle cx="${x+dx}" cy="${y+dy}" r="${r}" fill="var(--b)"/>`+g(`translate(${x} ${y}) rotate(${ang})`,fr(`M${-q} ${-q}H${q}V${q}H${-q}Z`,'k'));};
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="var(--${c})"/>`;
// a strip along a path, square ends; a hole cut clean through (so the background shows); star with n points
const st_=(d,c,w)=>`<path d="${d}" fill="none" stroke="var(--${c})" stroke-width="${w}" stroke-linejoin="round"/>`;
const hole=(id,content,black)=>`<mask id="${id}" maskUnits="userSpaceOnUse" x="-5" y="-5" width="60" height="60"><rect x="-5" y="-5" width="60" height="60" fill="#fff"/><g style="--k:#000;--w:#fff">${black}</g></mask><g mask="url(#${id})">${content}</g>`;
const starP=(x,y,r,k,n=5)=>'M'+[...Array(2*n)].map((_,i)=>{const a=i*Math.PI/n-Math.PI/2,q=i%2?r*k:r;return (x+Math.cos(a)*q).toFixed(2)+' '+(y+Math.sin(a)*q).toFixed(2);}).join('L')+'Z';
const corners=(a,b,l,w,c)=>[[a,a,1,1],[b,a,-1,1],[b,b,-1,-1],[a,b,1,-1]].map(([x,y,i,j])=>fr(`M${x} ${y}H${x+i*l}V${y+j*(w-3)}H${x+i*(w-3)}V${y+j*l}H${x}Z`,c)).join('');
const I={

Push:cut('pm',fr('M19 9.5H34V38.5H19Z','e'),tileP)+fr(tileP,'a')+poly([[3,21.5],[8.5,21.5],[8.5,16],[15,24],[8.5,32],[8.5,26.5],[3,26.5]],'b'),
Grow:fr('M20 13C34 8 46 14 45 25S34 40 20 37Z','c')+g('translate(-3.5 7) scale(.75)',frs(tile,'a',.75))+ln(28,25,41.5,25,5.5,'w')+ln(34.75,18.25,34.75,31.75,5.5,'w'),
Carve:biteTile('cb')+ln(27.5,25,41.5,25,5.5,'k'),
Curves:`<path d="M6 41C6 16.5 18 16 24 16S42 16.5 42 41" fill="none" stroke="var(--a)" stroke-width="7"/>`+fr('M4 38H8V41.5H4Z','a')+fr('M40 38H44V41.5H40Z','a')+hand(24,16,0,17,4,3.5),
Brush:g('rotate(42 24 24)',fr('M21 -3H27L28.5 17H19.5Z','b')+fr('M19 16H29V25H19Z','e')+fr('M19 30.5H29C30.5 37 28 39.5 24 46C20 39.5 17.5 37 19 30.5Z','a')),
Shapes:cut('sh1',fr('M6 6H25V25H6Z','b'),'M27 36m-13 0a13 8.5 0 1 0 26 0a13 8.5 0 1 0 -26 0')+`<ellipse cx="27" cy="36" rx="13" ry="8.5" fill="var(--a)" stroke="var(--a)" stroke-width="3"/>`+ln(30,18,44,5,5,'k'),
Stamp:fr('M24 3.5A6.5 6.5 0 0 1 28.5 15L29 22H19L19.5 15A6.5 6.5 0 0 1 24 3.5Z','b')+fr('M8.5 25H39.5V31H8.5Z','b')+fr('M13.5 38H34.5V42H13.5Z','a'),
Text:fr('M8 7H40V18H34V14H28V33H32V37H16V33H20V14H14V18H8Z','b')+fr('M8 40H40V43H8Z','a'),
Fill:g('translate(24 24) scale(.94) translate(-24 -24) rotate(-38 22 24)',fr('M10.5 9H33.5L31 35.5L28.5 38H15.5L13 35.5Z','b')+fr('M7.5 7H36.5V10.5H7.5Z','e'))+g('translate(24 24) scale(.94) translate(-24 -24)',fr('M31 12C42 10 46 18 45.5 30C45.4 35 38.5 35 38.4 30C38.3 25 36 22 28 22Z','a')),
Eraser:g('translate(48 0) scale(-1 1)',g('rotate(-42 25 21)',fr('M18 12.5H11A3 3 0 0 0 8 15.5V27.5A3 3 0 0 0 11 30.5H18Z','e')+fr('M23 12.5H39A3 3 0 0 1 42 15.5V27.5A3 3 0 0 1 39 30.5H23Z','b'))+ln(4.5,43.5,19,43.5,5,'a')),
Pick:g('rotate(45 24 24)',fr('M18.5 8V4A5.5 5.5 0 0 1 29.5 4V8Z','b')+fr('M19.25 12H28.75V31H19.25Z','e')+fr('M17 8.5H31V12H17Z','b')+fr('M19 36H29L24 44.5Z','a')),
Smooth:g('translate(0 -2.5)',cut('sm',fr('M4.5 44V36H17V24H31V10.5H44.5V44Z','e'),'M4.5 44V43C18 43 30 20 44.5 20V44Z')+fr('M4.5 44V43C18 43 30 20 44.5 20V44Z','a')),
Repeat:flock(10.8,[[0,0],[1,0],[0,1],[1,1]],2.4,.20),
Explore:g('translate(5 14) scale(.76)',frs(tile,'a',.76)+eye(18.4,18.5,6.6,0,-2)+eye(31.6,18.5,6.6,0,-2))+dot(7.5,13.5,5.2,'b')+dot(24,6.2,5.2,'b')+dot(40.5,13.5,5.2,'b'),
Look:g('translate(4.8 4.6) scale(.92)',cut('lk',cr(-8,-5,.74,'a',0,0).replace(/<circle[^>]*>/g,''),tile,'translate(6.5 5.5) scale(.9)',.9)+g('translate(6.5 5.5) scale(.9)',frs(tile,'k',.9)+(eye(17.4,21,7.2,1.6,.5,.5)+eye(32.4,21,7.2,1.6,.5,.5)).replace(/#fff/g,'var(--lw)'))),
'My designs':cut('md2',cut('md1',fr('M5.5 13.5H17L20.5 17.5H42.5V42H5.5Z','e'),W(14,4,20)),'M5.5 28.5H42.5L40 42H8Z')+cut('md3',fr(W(14,4,20),'a'),'M5.5 28.5H42.5L40 42H8Z')+fr('M5.5 28.5H42.5L40 42H8Z','e'),
Share:fr('M6.5 25H11.5V38H36.5V25H41.5V43H6.5Z','e')+poly([[21.5,30.5],[21.5,16],[13,16],[24,2.5],[35,16],[26.5,16],[26.5,30.5]],'b'),
Undo:`<path d="M20 35H28A10 10 0 0 0 28 15H16" fill="none" stroke="var(--b)" stroke-width="6"/>`+fr('M18 33.5H20V36.5H18Z','b')+poly([[17.5,5],[5.5,15],[17.5,25]],'b'),
Surprise:cr(3.5,-4.6,.86,'a',0,-1.5)+g('translate(24 43) scale(.9) translate(-24 -43)',fr('M9.5 31H38.5V43H9.5Z','b')+fr('M9.5 31L3.5 22L9 21L14 31Z','b')+fr('M38.5 31L44.5 22L39 21L34 31Z','b'))};
// the rest of the family, in colour: tools and things
const lens='M3 24C9 13.5 16 9.5 24 9.5S39 13.5 45 24C39 34.5 32 38.5 24 38.5S9 34.5 3 24Z';
const J={
Redo:g('translate(48 0) scale(-1 1)',I.Undo),
Pan:ln(14.5,8,14.5,28,6,'b')+ln(22.7,3,22.7,28,6,'b')+ln(30.9,5,30.9,28,6,'b')+ln(39.1,11,39.1,28,6,'b')+fr('M13 26L7.2 20.4L4.2 23L14.5 36.5C18 41.2 22 43.5 28 43.5C35.5 43.5 40.6 39.5 40.6 31V24.5H13Z','b'),
Select:[[5.5,5.5,1,1],[38.5,5.5,-1,1],[5.5,38.5,1,-1]].map(([x,y,i,j])=>fr(`M${x} ${y}H${x+i*10}V${y+j*2}H${x+i*2}V${y+j*10}H${x}Z`,'b')).join('')+fr('M20 18.5L43.5 28L33.5 32L29.5 42.5Z','a'),
New:cut('nw',fr('M9.5 3.5H27L36.5 13V43H9.5Z','e'),'M27 32.5H33V26.5H37V32.5H43V36.5H37V42.5H33V36.5H27Z')+ln(25.5,34.5,44.5,34.5,6.5,'b')+ln(35,25,35,44,6.5,'b'),
'Magic brushes':g('translate(7 8.5) scale(.85)',I.Brush)+fr(starP(13.5,14.5,12,.42,4),'a','',2),
Vine:st_('M7 44C9 28 22 30 25 20S32 8 41 5','c',6)+cap(7,44,97,6,'c')+cap(41,5,-18.4,6,'c')+g('translate(1 .5)',fr('M11 30C3 27 3 19 5 15C13 16 17 22 14.5 29Z','c'))+g('translate(-1 -.5)',fr('M23 31C27 24 35 24 40 27C38 35 30 38 24 34Z','c'))+g('translate(1 1)',fr('M22 17C14 14 13 8 15 3.5C22 4 27 9 25 15Z','c')),
Line:ln(5.5,42.5,42.5,5.5,6.5,'k'),
Rectangle:fr('M6 10.5H42V37.5H6Z','b'),
Ellipse:`<ellipse cx="24" cy="24" rx="19.5" ry="14.5" fill="var(--a)"/>`,
Triangle:fr('M24 7L42 39.5H6Z','b'),
Polygon:fr('M'+[...Array(6)].map((_,i)=>{const a=i*Math.PI/3;return (24+19*Math.cos(a)).toFixed(2)+' '+(24+19*Math.sin(a)).toFixed(2);}).join('L')+'Z','b'),
'Star shape':fr(starP(24,26,20,.5),'b'),
'Rounded rectangle':fr('M15 10.5H33A9 9 0 0 1 42 19.5V28.5A9 9 0 0 1 33 37.5H15A9 9 0 0 1 6 28.5V19.5A9 9 0 0 1 15 10.5Z','b'),
Corners:fr('M9 37L18 10L40 30Z','a')+dot(9,37,5.5,'b')+dot(18,10,5.5,'b')+dot(40,30,5.5,'b'),
'Freehand shape':fr('M9 35C1 27 8 20 12 17C17 13 13 8 20 6.5C28 5 28 13 34 14C43 15 45 24 39 29C35 33 39 39 31 41C24 43 24 35 18 36Z','a')+dot(10.5,36,6.2,'b'),
'Follow the thread':fr('M8.5 6H39.5V9H8.5Z','b')+fr('M8.5 39H39.5V42H8.5Z','b')+[15.6,24,32.4].map(y=>ln(13,y+.5,35,y-.5,6.2,'a')).join(''),
Layers:cut('ly1',fr('M24 24L43 33.5L24 43L5 33.5Z','e'),'M24 14.5L43 24L24 33.5L5 24Z')+cut('ly2',fr('M24 14.5L43 24L24 33.5L5 24Z','b'),'M24 5L43 14.5L24 24L5 14.5Z')+fr('M24 5L43 14.5L24 24L5 14.5Z','a'),
'Hot ring':dot(24,24,8,'a')+[...Array(8)].map((_,i)=>dot(+(24+18.2*Math.cos(i*Math.PI/4)).toFixed(2),+(24+18.2*Math.sin(i*Math.PI/4)).toFixed(2),5,'b')).join(''),
'One tile':corners(5,43,7,5,'b')+g('translate(9.4 9.8) scale(.59)',frs(tile,'a',.59)),
Star:fr(starP(24,26,20,.47),'a'),
Photo:fr('M5 10H43V38H5Z','e')+fr('M5 38L18 20L27 31L33 25L43 38Z','b')+dot(33,17,4.5,'a'),
'Googly eyes':`<circle cx="14" cy="24" r="12.5" fill="var(--k)"/><circle cx="35.5" cy="24" r="10.5" fill="var(--k)"/>`+`<circle cx="14" cy="24" r="8.9" fill="#fff"/><circle cx="35.5" cy="24" r="6.9" fill="#fff"/><circle cx="16.2" cy="26" r="4.4" fill="#23262d"/><circle cx="37" cy="25.6" r="3.5" fill="#23262d"/>`,
Smile:st_('M7 16C11 36 37 36 41 16','k',6.5)+cap(7,16,-101.3,6.5,'k')+cap(41,16,-78.7,6.5,'k'),
Heart:g('translate(24 26) scale(.93) translate(-24 -26)',fr('M24 41.5C7 29 5 21 5.5 16C6.5 6 19 4.5 24 14C29 4.5 41.5 6 42.5 16C43 21 41 29 24 41.5Z','d'))};
// plain ones: one dark ink, strips 5.5 thick
const K={
'Zoom in':ln(8,24,40,24,6,'k')+ln(24,8,24,40,6,'k'),
'Zoom out':ln(8,24,40,24,6,'k'),
Fit:corners(7,41,11,5.5,'k'),
Close:ln(10,10,38,38,5.5,'k')+ln(38,10,10,38,5.5,'k'),
Menu:[8.5,24,39.5].map(x=>dot(x,24,4.8,'k')).join(''),
'Menu (phone)':[11.5,24,36.5].map(y=>ln(6,y,42,y,5.5,'k')).join(''),
Find:`<circle cx="20" cy="20" r="12.5" fill="none" stroke="var(--k)" stroke-width="5.5"/>`+ln(28,28,43,43,6.5,'k'),
'Guides shown':hole('ey',fr(lens,'k'),'<circle cx="24" cy="24" r="10" fill="#000"/>')+dot(24,24,5.4,'k'),
'Guides hidden':hole('eo',fr(lens,'k'),'<circle cx="24" cy="24" r="9.5" fill="#000"/>'+st_('M5 43L43 5','k',10.5))+ln(6,42,42,6,5.5,'k'),
'Light look':dot(24,24,9.5,'k')+[...Array(8)].map((_,i)=>g(`rotate(${i*45} 24 24)`,ln(24,3,24,10.5,5,'k'))).join(''),
'Dark look':g('translate(2.5 -2)',fr('M20 6.5A18 18 0 1 0 41.5 29A15 15 0 0 1 20 6.5Z','k')),
Settings:[[14,29.5],[34,18.5]].map(([y,x])=>hole('tu'+y,ln(5,y,43,y,5.5,'k'),`<circle cx="${x}" cy="${y}" r="8.4" fill="#000"/>`)+dot(x,y,6.2,'k')).join(''),
Fold:st_('M9 17L24 32L39 17','k',5.5)+cap(9,17,-135,5.5,'k')+cap(39,17,-45,5.5,'k'),
Grip:[[12,16],[24,16],[36,16],[12,32],[24,32],[36,32]].map(([x,y])=>dot(x,y,4.2,'k')).join(''),
Help:hole('hp',dot(24,24,20,'k'),st_('M17 17.5C17 10 31 10 31 19C31 25 24 24 24 29','k',5.2)+cap(17,17.5,90,5.2,'k')+cap(24,29,90,5.2,'k')+'<circle cx="24" cy="36.5" r="3.2" fill="#000"/>'),
Info:hole('if',dot(24,24,20,'k'),dot(24,14,3.4,'k')+ln(24,22,24,35,5.2,'k'))};

// ---- the Spiral view's three kinds (18b): a spiral from one centre, lines flowing between two centres, and rings
const spiralD=(()=>{const pts=[];for(let t=0;t<=3.7*Math.PI;t+=.35){const r=2.2*Math.exp(.19*t);pts.push([24+r*Math.cos(t+3.4),24+r*Math.sin(t+3.4)]);}return 'M'+pts.map(q=>q.map(v=>+v.toFixed(1)).join(' ')).join('L');})();
const K2={
'Spiral one centre':s(spiralD,'a',4.2)+dot(24,24,3.4,'b'),
'Spiral two centres':s('M12 24C16 8 32 8 36 24','a',3.6)+s('M12 24C16 40 32 40 36 24','a',3.6)+s('M12 24C20 15 28 15 36 24','a',3.6)+s('M12 24C20 33 28 33 36 24','a',3.6)+dot(12,24,5,'b')+dot(36,24,5,'b'),
'Spiral ball':`<circle cx="24" cy="24" r="17.5" fill="none" stroke="var(--a)" stroke-width="3.6"/><ellipse cx="24" cy="24" rx="17.5" ry="6.5" fill="none" stroke="var(--b)" stroke-width="3"/><ellipse cx="24" cy="24" rx="7" ry="17.5" fill="none" stroke="var(--b)" stroke-width="3"/>`,
'Spiral disc':`<circle cx="24" cy="24" r="17.5" fill="none" stroke="var(--a)" stroke-width="3.6"/><path d="M24 24L24 6.5M24 24L8.8 32.8M24 24L39.2 32.8" fill="none" stroke="var(--b)" stroke-width="3" stroke-linecap="round"/><path d="M13.5 12.5C17 17 17 31 13.5 35.5M34.5 12.5C31 17 31 31 34.5 35.5" fill="none" stroke="var(--b)" stroke-width="2.4" stroke-linecap="round"/>`,
'Spiral rings':[17,11,5].map((r,i)=>`<circle cx="24" cy="24" r="${r+2}" fill="none" stroke="var(--${i===1?'b':'a'})" stroke-width="3.6"/>`).join('')+dot(24,24,2.2,'b')};
Object.assign(K,K2);
// ---- phase 23: the Solid view and its five solids, drawn as their outline with the edges in front
const sol=(out,lines,o)=>`<path d="${out}" fill="none" stroke="var(--a)" stroke-width="3.6" stroke-linejoin="round"/><path d="${lines}" fill="none" stroke="var(--b)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
Object.assign(K,{
'Spiral solid':sol('M24 5L40.5 14.5V33.5L24 43L7.500 33.500V14.500Z','M7.5 14.5L24 24L40.500 14.500M24 24V43'),
Tetrahedron:sol('M24 5.5L43 37L24 43L5 37Z','M24 5.5V43'),
Cube:sol('M24 5L40.5 14.5V33.5L24 43L7.500 33.500V14.500Z','M7.5 14.5L24 24L40.500 14.500M24 24V43'),
Octahedron:sol('M24 4L42 24L24 44L6 24Z','M6 24L24 30L42 24M24 4V30V44'),
Icosahedron:sol('M24 4.500L41 14.200V33.800L24 43.500L7 33.800V14.200Z','M24 13L34 31H14ZM24 4.5V13M41 14.2L24 13L7 14.2L14 31L7 33.8M41 14.2L34 31L41 33.800M14 31L24 43.500L34 31'),
Dodecahedron:sol('M24 4.500L35.500 8.200L42.600 18V30L35.500 39.800L24 43.500L12.500 39.800L5.400 30V18L12.500 8.200Z','M24 14L33.500 21L30 32H18L14.500 21ZM24 14V4.500M33.500 21L42.600 18M30 32L35.500 39.800M18 32L12.500 39.800M14.500 21L5.400 18')});

