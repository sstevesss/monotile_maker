// Puts the icons into src/page.html.   Run from the repo root:  node tools/make_icons.js   then  python build.py
// The drawings live in mockups/icon-set.js (look at them with mockups/icon-paper-6.html). Never edit the symbols in page.html by hand.
const fs=require('fs'),PAGE='src/page.html';
const {I,J,K}=new Function(fs.readFileSync('mockups/icon-set.js','utf8')+';return {I,J,K}')();
// symbol name in the page -> the drawing
const USE={push:'Push',grow:'Grow',carve:'Carve',curve:'Curves',brush:'Brush',shape:'Shapes',stamp:'Stamp',text:'Text',fill:'Fill',erase:'Eraser',pick:'Pick',select:'Select',thread:'Follow the thread',spone:'Spiral one centre',sptwo:'Spiral two centres',spring:'Spiral rings',spball:'Spiral ball',spdisc:'Spiral disc',spsolid:'Spiral solid',sptetra:'Tetrahedron',spcube:'Cube',spocta:'Octahedron',spicosa:'Icosahedron',spdodeca:'Dodecahedron',
  smooth:'Smooth',pattern:'Repeat',pan:'Pan',explore:'Explore',look:'Look',surprise:'Surprise',designs:'My designs',export:'Share',new:'New',undo:'Undo',redo:'Redo',
  magic:'Magic brushes',vine:'Vine',line:'Line',rect:'Rectangle',ellipse:'Ellipse',free:'Freehand shape',tri:'Triangle',ngon:'Polygon',starshape:'Star shape',rrect:'Rounded rectangle',corners:'Corners',star:'Star',photo:'Photo',eyes:'Googly eyes',smile:'Smile',heart:'Heart',layers:'Layers',ring:'Hot ring',one:'One tile',
  plus:'Zoom in',minus:'Zoom out',fit:'Fit',x:'Close',more:'Menu',menu:'Menu (phone)',find:'Find',eye:'Guides shown',eyeoff:'Guides hidden',sun:'Light look',moon:'Dark look',tune:'Settings',down:'Fold',grip:'Grip',help:'Help',info:'Info'};
const all={...I,...J,...K},left=Object.keys(all).filter(n=>!Object.values(USE).includes(n));
if(left.length)throw Error('not given a name in the page: '+left);
const ids=new Set(),rows=Object.entries(USE).map(([id,name])=>{
  let d=all[name];if(!d)throw Error('no drawing called '+name);
  const pre=id+'-';   // masks get the icon's own name in front, so two icons never share one
  d=d.replace(/id="/g,'id="im-'+pre).replace(/url\(#/g,'url(#im-'+pre).replace(/var\(--(\w+)\)/g,'var(--i-$1)').replace(/-?\d+\.\d{3,}/g,v=>String(+(+v).toFixed(2))).replace(/\s+(?=\/?>)/g,'');
  for(const m of d.matchAll(/id="([^"]+)"/g)){if(ids.has(m[1]))throw Error('mask used twice: '+m[1]);ids.add(m[1]);}
  return `    <symbol id="i-${id}" viewBox="0 0 48 48">${d}</symbol>`;
});
const raw=fs.readFileSync(PAGE,'utf8'),crlf=raw.includes('\r\n');let t=raw.replace(/\r\n/g,'\n');
const A='    <!-- icons: made by tools/make_icons.js from mockups/icon-set.js -->\n',Z='    <!-- end of the icons -->\n';
const a=t.indexOf(A),z=t.indexOf(Z);if(a<0||z<a)throw Error('the icon marks are missing in '+PAGE);
t=t.slice(0,a+A.length)+rows.join('\n')+'\n'+t.slice(z);
fs.writeFileSync(PAGE,crlf?t.replace(/\n/g,'\r\n'):t);console.log(rows.length+' icons, '+rows.join('\n').length+' characters');
