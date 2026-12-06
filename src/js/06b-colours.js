// ---------- colours: your own mix, and inks that follow the tile colour ----------
// (before the drawing code: it sets the tile colours while the page starts, and they show up in Paint)
// "My mix" is a set of four tile colours made from one starting colour. It is saved with the design.
const MY_MIX='My mix';
function keepMix(cols){
  THEMES[MY_MIX]=cols.map(c=>c.toLowerCase());
  if(![...$('theme').options].some(o=>o.value===MY_MIX))$('theme').append(new Option(MY_MIX));
}
// Four colours that go together, worked out from one: kind says how (see the Kind of mix menu)
function harmony(base,kind){
  const [h,s,l]=hexHsl(base),cl=(v,a,b)=>Math.min(b,Math.max(a,v));
  const c=(dh,S=s,L=l)=>hslHex(mod(h+dh,360),cl(S,0,1),cl(L,0.14,0.9));
  if(kind==='neighbours')return [c(0),c(30,s,l+0.12),c(-30,s,l-0.1),c(60,s,l+0.22)];
  if(kind==='three')return [c(0),c(120),c(240),c(0,s*0.6,l+0.25)];
  if(kind==='earthy')return [c(0,s*0.45,0.42),c(25,s*0.4,0.64),c(-20,s*0.5,0.3),c(40,s*0.35,0.76)];
  if(kind==='soft')return [c(0,0.62,0.82),c(90,0.55,0.84),c(180,0.5,0.8),c(270,0.55,0.86)];
  return [c(0),c(180),c(0,s,l+0.22),c(180,s,l-0.18)]; // opposites
}
// Inks that follow the tile colour are see-through white or black (#rrggbbaa): painted over a tile they
// give a lighter or darker shade of that copy's own colour, whatever the tile colours are.
function followInks(){return [['#ffffff4d','+','Lighter'],['#ffffff99','++','Much lighter'],['#0000004d','−','Darker'],['#00000099','−−','Much darker']];}
const follows=c=>typeof c==='string'&&c.length===9;
function shadeOf(base,ink){const a=parseInt(ink.slice(7,9),16)/255;return mix(base,ink[1]==='f'?255:0,a);}
// how an ink looks on a swatch: a following ink shows its shade of each tile colour
function inkLook(c){return follows(c)?`linear-gradient(135deg,${MONO.slice(0,4).map(m=>shadeOf(m,c)).join(',')})`:c;}
function inkName(c){const f=followInks().find(x=>x[0]===c);return f?f[2]+' tile colour (follows the tile colours)':c;}
// Paint's "From your tiles" palette: the four tile colours, deeper and lighter versions of them, then the four
// following inks (data-follow 0-3)
function showTileInks(){
  const row=$('tileInks');if(!row)return;
  const tiles=MONO.slice(0,4),fixed=[[tiles,'This tile colour'],[tiles.map(c=>mix(c,0,0.4)),'A deeper tile colour'],[tiles.map(c=>mix(c,255,0.55)),'A lighter tile colour']]
    .flatMap(([cols,what])=>cols.map(c=>{const b=swatch(c);b.title=what+', '+c+'. It stays this colour';return b;}));
  const moving=followInks().map(([c,mark,name],i)=>{const b=swatch(c);b.textContent=mark;b.dataset.follow=i;
    b.title=name+' version of each tile\'s own colour. It changes when the tile colours change';return b;});
  row.replaceChildren(...fixed,...moving);
}
