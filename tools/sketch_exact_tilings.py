"""Sketch and proof of the next exact tilings (phase 16 step 3, reviews/16-more-tilings-plan.md). Run in an empty folder: it draws each one
there and prints its area against the repeat, and how many tiles cover each of 3,000 random points (must all be 1). Needs Pillow."""
import math,random,itertools
from PIL import Image,ImageDraw
S3=3**.5; rad=math.radians
I=(1,0,0,1,0,0)
def comp(g,h): return (g[0]*h[0]+g[2]*h[1],g[1]*h[0]+g[3]*h[1],g[0]*h[2]+g[2]*h[3],g[1]*h[2]+g[3]*h[3],g[0]*h[4]+g[2]*h[5]+g[4],g[1]*h[4]+g[3]*h[5]+g[5])
def pw(g,n):
    r=I
    for _ in range(n): r=comp(g,r)
    return r
R6=(0,1,-1,1,0,0); R4=(0,1,-1,0,0,0)
P=48.
def run(name,ang,p,shapes):
    """p: repeat in edge lengths; shapes: (real polygon with edge 1, [ops])"""
    c,s=(.5,S3/2) if ang==60 else (0.,1.)
    k=P/p; lat=lambda q:((q[0]-c*q[1]/s)*k,q[1]/s*k)
    polys=[]
    for si,(poly,ops) in enumerate(shapes):
        L=[lat(q) for q in poly]
        for oi,g in enumerate(ops):
            base=[(g[0]*x+g[2]*y+g[4],g[1]*x+g[3]*y+g[5]) for x,y in L]
            for m in range(-3,5):
                for n in range(-3,5): polys.append((si,oi,[(x+m*P,y+n*P) for x,y in base]))
    def has(L,x,y):
        r=False;j=len(L)-1
        for i in range(len(L)):
            if (L[i][1]>y)!=(L[j][1]>y) and x<(L[j][0]-L[i][0])*(y-L[i][1])/(L[j][1]-L[i][1])+L[i][0]: r=not r
            j=i
        return r
    boxes=[(min(q[0] for q in L),max(q[0] for q in L),min(q[1] for q in L),max(q[1] for q in L)) for _,_,L in polys]
    random.seed(1);cnt={}
    for _ in range(3000):
        x,y=random.random()*P,random.random()*P
        n=sum(b[0]<=x<=b[1] and b[2]<=y<=b[3] and has(L,x,y) for (_,_,L),b in zip(polys,boxes));cnt[n]=cnt.get(n,0)+1
    area=sum(abs(sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(q,q[1:]+q[:1])))/2*len(o) for q,o in shapes)
    cell=p*p*s
    im=Image.new('RGB',(600,420),'white');d=ImageDraw.Draw(im);z=600/(3.2*p)
    pal=['#e9a23b','#4f8fc0','#7fb069']
    for si,oi,L in polys:
        f=[1,.8,.62,1.25,.9,.72,1.1,.55][oi%8];col=tuple(min(255,int(int(pal[si][i:i+2],16)*f)) for i in (1,3,5))
        d.polygon([((x+c*y)/k*z+20,(s*y)/k*z+20) for x,y in L],fill=col,outline='black')
    im.save(name+'.png');print(f'{name:10} species {sum(len(o) for _,o in shapes):2} area {area:.9f} cell {cell:.9f} cover {cnt}')
def ng(n,cx,cy,r,a0): return [(cx+r*math.cos(rad(a0+360*i/n)),cy+r*math.sin(rad(a0+360*i/n))) for i in range(n)]
pol=lambda r,a:(r*math.cos(rad(a)),r*math.sin(rad(a)))
T=1/S3; H2=pw(R6,3)
p=2+S3; run('x31212',60,p,[(ng(12,0,0,.5/math.sin(rad(15)),15),[I]),(ng(3,*pol(p/S3,30),T,30),[I,H2])])
p=1+S3; run('x3464',60,p,[(ng(6,0,0,1,30),[I]),(ng(4,p/2,0,2**-.5,45),[I,R6,pw(R6,2)]),(ng(3,*pol(p/S3,30),T,90),[I,H2])])
run('xrhombs',60,S3,[([(0,0),pol(1,-30),(S3,0),pol(1,30)],[I,R6,pw(R6,2)])]) if False else None
p=7**.5; t=-math.degrees(math.atan2(S3/2,2.5))
hexa=ng(6,0,0,1,t)
run('x33336',60,p,[(hexa,[I]),(ng(3,*pol(2*T,t+30),T,t+30),[pw(R6,i) for i in range(6)]),(ng(3,*pol(p/S3,30),T,t+30+60),[I,H2])])
p=(2+S3)**.5
half=int(P/2); GL=(1,0,0,-1,half,half)
run('x33434',90,p,[(ng(4,0,0,2**-.5,30),[I,GL]),(ng(3,*pol(.5+T/2,-15),T,-15),[pw(R4,i) for i in range(4)])])
# one-shape tilings made from the centres of the tiles round a corner
def around(v,cs):
    d=min(math.dist(v,c) for c in cs);return
def dual(pts): # sort round their middle
    cx=sum(q[0] for q in pts)/len(pts);cy=sum(q[1] for q in pts)/len(pts)
    return sorted(pts,key=lambda q:math.atan2(q[1]-cy,q[0]-cx))
def tiles(ang,p,shapes):
    c,s=(.5,S3/2) if ang==60 else (0.,1.);out=[]
    for poly,ops in shapes:
        for g in ops:
            e=(g[4]/P*p,g[5]/P*p)
            for m in range(-2,3):
                for n in range(-2,3):
                    q=[]
                    for X,Y in poly:
                        y=Y/s;x=X-c*y;a=g[0]*x+g[2]*y+e[0]+m*p;b=g[1]*x+g[3]*y+e[1]+n*p;q.append((a+c*b,s*b))
                    out.append(q)
    return out
def vdual(ang,p,shapes,v):
    ts=[q for q in tiles(ang,p,shapes) if any(math.dist(v,w)<1e-6 for w in q)]
    return dual([(sum(w[0] for w in q)/len(q),sum(w[1] for w in q)/len(q)) for q in ts])
ss=[(ng(4,0,0,2**-.5,30),[I,GL]),(ng(3,*pol(.5+T/2,-15),T,-15),[pw(R4,i) for i in range(4)])]
D=vdual(90,p,ss,pol(2**-.5,30));print('cairo corners',len(D),'sides',[round(math.dist(a,b),4) for a,b in zip(D,D[1:]+D[:1])]);run('xcairo',90,p,[(D,[pw(R4,i) for i in range(4)])])
p=7**.5; sh=[(hexa,[I]),(ng(3,*pol(2*T,t+30),T,t+30),[pw(R6,i) for i in range(6)]),(ng(3,*pol(p/S3,30),T,t+90),[I,H2])]
D=vdual(60,p,sh,pol(1,t));print('floret corners',len(D),'sides',[round(math.dist(a,b),4) for a,b in zip(D,D[1:]+D[:1])]);run('xfloret',60,p,[(D,[pw(R6,i) for i in range(6)])])
p=1+S3; sh=[(ng(6,0,0,1,30),[I]),(ng(4,p/2,0,2**-.5,45),[I,R6,pw(R6,2)]),(ng(3,*pol(p/S3,30),T,90),[I,H2])]
D=vdual(60,p,sh,pol(1,30));run('xkites',60,p,[(D,[pw(R6,i) for i in range(6)])])
fs=['x31212','x3464','x33336','x33434','xcairo','xfloret','xkites'];o=Image.new('RGB',(1230,1740),'white');d=ImageDraw.Draw(o)
for i,f in enumerate(fs): o.paste(Image.open(f+'.png'),((i%2)*630,(i//2)*440));d.text(((i%2)*630+8,(i//2)*440+405),f,fill='red')
o.save('all.png')
