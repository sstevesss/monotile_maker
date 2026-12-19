import sketch_spirals_curved as E
E.JS=E.JS.rstrip()[:-1]+r"""
 // two centres: first send the two points -a and +a to the middle and to infinity, then the same spiral
 window.twoc=(A,m,n,W=900,H=600,a=210)=>{const u=m*A.W,v=n*A.H,V=[u*A.e[0]+v*A.f[0],u*A.e[1]+v*A.f[1]],t=2*Math.PI,c=[V[1]/t,-V[0]/t];
  return paint(W,H,(x,y)=>{const X=x-W/2,Y=y-H/2,p=[X+a,Y],q=[X-a,Y],A1=Math.hypot(...p),B1=Math.hypot(...q);if(A1<3||B1<3)return [30,32,40];
   const r=Math.log(A1/B1),b=Math.atan2(p[1],p[0])-Math.atan2(q[1],q[0]),l=A.lat(r*c[0]-b*c[1],r*c[1]+b*c[0]);return A.at(l[0],l[1]);});};
}"""
E.run([("two_fish","()=>twoc(atlas('Fish'),8,4)"),("two_leaves","()=>twoc(atlas('Leaves'),5,2)"),("two_hive","()=>twoc(atlas('Beehive'),6,3)"),("two_cats","()=>twoc(atlas('Cats'),8,2)")])
from PIL import Image
s=Image.new("RGB",(1620,1080),"white")
for k,n in enumerate(["two_fish","two_leaves","two_hive","two_cats"]): s.paste(Image.open(f"ex/{n}.png").resize((800,533)),(k%2*815,k//2*545))
s.save("ex/two.png")
