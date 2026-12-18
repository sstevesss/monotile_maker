"""Phase 13 step 3a: look for straight-sided pairs of tiles (and twelve-sided starts) on the Fine triangle grid.
Run from the repo root:  python tools/find_fine_pairs.py [--workers 8] [--quick] [--no-pairs] [--no-starts] [--html-only]
Needs index.html freshly built (python build.py) and Python with Playwright and its Chromium (see CLAUDE.md).
It changes nothing in the app: it opens index.html in a headless browser, builds each candidate through the page's own functions
(buildTriPair, without the exact outline, so what is measured is the cells) and measures every tile's outline: sides left after
joining points on one straight line, and the corner angles. Results go to tools/_fine_pairs.json (not kept in git) and the
contact sheet mockups/fine-pairs.html (self-contained, pictures inline)."""
import base64, json, pathlib, sys, time, multiprocessing as mp
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
CACHE = ROOT / "tools" / "_fine_pairs.json"
SHEET = ROOT / "mockups" / "fine-pairs.html"
SHARES = list(range(5, 100, 5))    # the plan asked for 20/35/50/65/80; a straight cut only exists at certain shares, so more are tried
KINDS = ["fp3", "fp6", "fp31m"]
DETAIL = 90
MAXSIDES = 12

# Everything the page needs, put in one object. It reads the page's own names (fresh, buildTriPair, outline, basis, ...).
PAGE_JS = r"""
window.FP=(()=>{
  const TYPES=[[0,0],[2,2],[4,4],[3,0],[0,3],[3,3]];       // vertices of a 6 x 6 unit: coarse corner, two triangle middles, three edge middles
  const mod=(a,n)=>((a%n)+n)%n;
  let sym=null,pts=[],reps=[],imgs=[],nz=[];
  const key=p=>p[0]*100000+p[1];
  const norm=p=>[mod(p[0],G.W),mod(p[1],G.H)];
  const orbit=(p)=>G.ops.map(o=>norm(ap(o,p[0],p[1])));
  const repOf=p=>orbit(p).reduce((m,q)=>key(q)<key(m)?q:m);
  function begin(s,n){
    sym=s;fresh(n,s,2);$('sym').value=s;syncAngle();setSlider('angle',GRID.angle);setSlider('stretch',1);
    $('balance').value=50;
    const all=[];
    for(let j=0;j<G.H/6;j++)for(let i=0;i<G.W/6;i++)for(const [a,b] of TYPES)all.push([6*i+a,6*j+b]);
    // points no turn or mirror fixes (mod the repeat), one for each orbit
    const seen=new Map();
    for(const p of all){const o=orbit(p);if(new Set(o.map(key)).size<G.ops.length)continue;const r=repOf(p);seen.set(key(r),r);}
    reps=[...seen.values()].sort((p,q)=>key(p)-key(q));
    const idx=new Map(reps.map((p,i)=>[key(p),i]));
    // the turns and flips about the origin that keep the group's own set of maps: the pair of orbits (a,b) is the same picture after any of them
    const lin=g=>g.slice(0,4).join();
    const have=new Set(G.ops.map(lin));
    nz=[];
    for(const r of R6s)for(const m of [I,MX]){
      const n=comp(r,m);
      if(G.ops.every(g=>have.has(lin(comp(comp(n,g),inv(n))))))nz.push(n);
    }
    imgs=nz.map(n=>reps.map(p=>idx.get(key(repOf(ap(n,p[0],p[1]))))));
    return {points:all.length,orbits:reps.length,W:G.W,K:G.K,ops:G.ops.length,normalizer:nz.length};
  }
  // every pair of orbits once, counting a pair and its turned/flipped images as one
  function pairs(){
    const out=[];
    for(let a=0;a<reps.length;a++)for(let b=a+1;b<reps.length;b++){
      let ok=true;
      for(const im of imgs){const x=im[a],y=im[b],lo=Math.min(x,y),hi=Math.max(x,y);if(lo<a||lo===a&&hi<b){ok=false;break;}}
      if(ok)out.push(a,b);
    }
    return out;
  }
  const pt=i=>reps[i];
  // sides of a tile: points on one straight line are joined (exact, in lattice units); then the corner angles as drawn
  function sidesOf(s){
    const loops=outline(s,0);if(loops.length!==1)return null;
    let P=loops[0].raw.slice(),again=true;
    while(again&&P.length>3){
      again=false;
      for(let i=0;i<P.length;i++){
        const n=P.length,a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n];
        if((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])===0){P.splice(i,1);again=true;break;}
      }
    }
    const bs=basis(0),Q=P.map(p=>[bs.a*p[0]+bs.c*p[1],bs.b*p[0]+bs.d*p[1]]),n=Q.length;
    let area=0;for(let i=0;i<n;i++){const p=Q[i],q=Q[(i+1)%n];area+=p[0]*q[1]-q[0]*p[1];}
    const sg=area>0?1:-1,ang=[];
    for(let i=0;i<n;i++){
      const a=Q[(i+n-1)%n],b=Q[i],c=Q[(i+1)%n],e=[b[0]-a[0],b[1]-a[1]],f=[c[0]-b[0],c[1]-b[1]];
      const turn=Math.atan2(sg*(e[0]*f[1]-e[1]*f[0]),e[0]*f[0]+e[1]*f[1])*180/Math.PI;
      ang.push(Math.round(180-turn));
    }
    const len=Q.map((q,i)=>Math.hypot(Q[(i+1)%n][0]-q[0],Q[(i+1)%n][1]-q[1])),top=Math.max(...len);
    return {n,ang,convex:ang.every(x=>x<=180),pts:P,short:Math.round(100*Math.min(...len)/top)};   // short: shortest side as a percent of the longest
  }
  function build(A,B,share){
    $('balance').value=share;S.curve=null;cache=null;
    const F={sym,seeds:()=>[A,B]};
    buildTriPair(F);
    const clean=whole();            // pieces as the power diagram made them, before tidy could change anything
    if(!clean)return {why:'pieces'};
    recentre();cache=null;
    return {clean};
  }
  function measure(){
    const t=[0,1].map(sidesOf);if(t.some(x=>!x))return {why:'loops'};
    const a=S.s.filter(v=>v===0).length/S.s.length;
    return {sides:[t[0].n,t[1].n],ang:[t[0].ang,t[1].ang],convex:[t[0].convex,t[1].convex],short:[t[0].short,t[1].short],share:a};
  }
  function run(list,shares,limit){
    const out=[];let tried=0,gone=0;
    for(let i=0;i<list.length;i+=2){
      const A=pt(list[i]),B=pt(list[i+1]);
      for(const sh of shares){
        tried++;
        const r=build(A,B,sh);if(r.why){gone++;continue;}
        const m=measure();if(m.why){gone++;continue;}
        // kept: both tiles convex (a staircase has reflex corners; the power diagram's own pieces never do), or no short sides at all
        const clean=m.convex[0]&&m.convex[1]||m.short[0]>=25&&m.short[1]>=25;
        if(clean&&m.sides[0]<=limit&&m.sides[1]<=limit)out.push({sym,A,B,want:sh,...m});
      }
    }
    return {out,tried,gone};
  }
  
    // ---------- twelve-sided starts: bend the sides of the starting tile along 30-degree lines, through the Curves system ----------
    const DIRS=[[1,0],[1,1],[0,1],[-1,2],[-1,1],[-2,1],[-1,0],[-1,-1],[0,-1],[1,-2],[1,-1],[2,-1]];   // the 12 straight directions, as lattice vectors (30 degrees apart)
    const par=(v,u)=>v[0]*u[1]-v[1]*u[0]===0&&(v[0]!==0||v[1]!==0);
    const onDir=v=>DIRS.some(u=>par(v,u));
    let sv=null;
    function chain(V){const P=[V[0].slice()];for(let i=1;i<V.length;i++){const a=V[i-1],z=V[i];P.push(lerp(a,z,1/3),lerp(a,z,2/3),z.slice());}return P;}
    function startBegin(s){
      sym=s;fresh(90,s,1);$('sym').value=s;syncAngle();cache=null;S.curve=null;
      const t=curveTopo();if(t.why)return {why:t.why};
      const seen=new Set(),cls=[];
      t.sd.forEach((d,i)=>{if(seen.has(i))return;const [,b,g,rev]=d.pair;seen.add(i);seen.add(b);cls.push({i,b,g,rev,self:b===i&&rev,a:d.raw[0],z:d.raw[d.raw.length-1]});});
      sv={t,cls,s0:S.s.slice(),h0:S.h.slice(),sig:cellSig()};
      return {classes:cls.map(c=>({i:c.i,b:c.b,self:c.self,a:c.a,z:c.z})),corners:sidesOf(0).n,W:G.W};
    }
    // interior corner lists for one class (in its first side's own direction), nb bends, within a depth limit
    function candidates(c,nb,maxDepth){
      const a=c.a,z=c.z,len=Math.hypot(z[0]-a[0],z[1]-a[1]),out=[];
      const ch=[z[0]-a[0],z[1]-a[1]],bs=basis(0);
      const dist=(p)=>{ // distance of p from the chord a-z, as drawn
        const X=q=>[bs.a*q[0]+bs.c*q[1],bs.b*q[0]+bs.d*q[1]],A=X(a),Z=X(z),P=X(p),vx=Z[0]-A[0],vy=Z[1]-A[1];
        return Math.abs(vx*(P[1]-A[1])-vy*(P[0]-A[0]))/Math.hypot(vx,vy);};
      const chordLen=(()=>{const A=[bs.a*a[0]+bs.c*a[1],bs.b*a[0]+bs.d*a[1]],Z=[bs.a*z[0]+bs.c*z[1],bs.b*z[0]+bs.d*z[1]];return Math.hypot(Z[0]-A[0],Z[1]-A[1]);})();
      const lim=maxDepth*chordLen,L=Math.ceil(len*1.2);
      if(c.self){
        if(nb!==2)return out;               // a side turned a half turn about its middle has its bends in pairs
        const m0=[(a[0]+z[0])/2,(a[1]+z[1])/2];
        for(const u of DIRS)for(let s=1;s<=L;s++){const m=[a[0]+s*u[0],a[1]+s*u[1]];
          if(!onDir([m0[0]-m[0],m0[1]-m[1]]))continue;if(dist(m)<2||dist(m)>lim)continue;
          out.push([m,ap(c.g,m[0],m[1])]);}
        return out.map(([m,mi])=>[m,[m0[0],m0[1]],mi]).map(v=>({V:v,inner:[v[0]]}));
      }
      if(nb===1){
        for(const u of DIRS)for(let s=1;s<=L;s++){const m=[a[0]+s*u[0],a[1]+s*u[1]];
          if(!onDir([z[0]-m[0],z[1]-m[1]])||dist(m)<2||dist(m)>lim)continue;out.push({V:[m]});}
      }else if(nb===2){
        for(const u of DIRS)for(let s=1;s<=L;s++){const m1=[a[0]+s*u[0],a[1]+s*u[1]];if(dist(m1)>lim)continue;
          for(const w of DIRS)for(let r=1;r<=L;r++){const m2=[m1[0]+r*w[0],m1[1]+r*w[1]];
            if(!onDir([z[0]-m2[0],z[1]-m2[1]])||dist(m2)>lim||dist(m1)+dist(m2)<4)continue;out.push({V:[m1,m2]});}}
      }
      return out;
    }
    function curveFrom(choice){
      const {t,cls}=sv,P=new Array(t.sd.length);
      cls.forEach((c,k)=>{
        const V=choice[k];let pts;
        if(c.self){pts=chain([c.a,...V.V,c.z]);}
        else{pts=chain([c.a,...V.V,c.z]);}
        P[c.i]=pts;
        if(c.b!==c.i)P[c.b]=(c.rev?pts.slice().reverse():pts).map(p=>ap(c.g,p[0],p[1]));
      });
      const sm=P.map(p=>Array.from({length:(p.length-1)/3+1},()=>false));
      return {P,sm,sd:t.sd.map(d=>d.pair),lp:t.lp,sig:sv.sig};
    }
    // put the curve's cells in S; returns the measurements, or null when it does not tile or is not in one piece
    function startTry(choice){
      const cur=curveFrom(choice);
      if(rigOf(cur).bad)return null;
      const r=cellsFor(cur);if(!r)return null;
      S.s=r.s;S.h=r.h;cache=null;S.curve=null;
      let ok=[...Array(S.count).keys()].every(s=>S.s.includes(s))&&whole();
      const m=ok?sidesOf(0):null;
      if(ok){const o=outline(0,0);ok=o.length===1;}
      const keep={s:S.s,h:S.h};
      S.s=sv.s0;S.h=sv.h0;cache=null;
      return ok&&m?{m,keep}:null;
    }
    // random search over the classes' candidates, nbs = bends for each class
    function startRun(nbs,maxDepth,evals,seed){
      let x=seed>>>0||1;const rnd=()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296;};
      const lists=sv.cls.map((c,k)=>candidates(c,nbs[k],maxDepth));
      const out=[];let tried=0,failed=0,total=1;
      for(const l of lists){if(!l.length)return {out,tried:0,failed:0,empty:true,sizes:lists.map(l=>l.length)};total*=l.length;}
      const pickAll=total<=evals;
      const one=pickAll?null:null;
      const combos=[];
      if(pickAll){let idx=lists.map(()=>0);for(let n=0;n<total;n++){combos.push(idx.slice());for(let k=0;k<idx.length;k++){if(++idx[k]<lists[k].length)break;idx[k]=0;}}}
      else for(let n=0;n<evals;n++)combos.push(lists.map(l=>Math.floor(rnd()*l.length)));
      for(const ix of combos){
        tried++;
        const r=startTry(ix.map((j,k)=>lists[k][j]));
        if(!r){failed++;continue;}
        out.push({nbs,sides:r.m.n,ang:r.m.ang,convex:r.m.convex,short:r.m.short,keep:r.keep,pick:ix.map((j,k)=>lists[k][j].V)});
      }
      return {out,tried,failed,sizes:lists.map(l=>l.length)};
    }
    // draw a patch of the pattern from a stored tile; width x height pixels, zoom as a share of the usual
    function show(s,count,keep,pair,w,h,zoom){
      sym=s;fresh(90,s,count);$('sym').value=s;syncAngle();
      if(pair){$('balance').value=pair.want;S.curve=null;cache=null;buildTriPair({sym:s,seeds:()=>[pair.A,pair.B]});recentre();}
      else{S.s=keep.s;S.h=keep.h;}
      cache=null;S.curve=null;if(zoom)setSlider('zoom',zoom);
      const c=printCanvas(w,h,false,false);return c.toDataURL('image/webp',0.85);
    }
  
  return {begin,pairs,run,sidesOf,pt,startBegin,startRun,show,candidates:(...a)=>candidates(...a)};
})();
0
"""


def open_page(p):
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1000, "height": 800})
    page.add_init_script("localStorage.setItem('monotile-hello','1');window.noIdeaTip=1")
    page.goto((ROOT / "index.html").as_uri())
    page.wait_for_timeout(400)
    page.evaluate(PAGE_JS)
    return browser, page


def worker(args):
    sym, mine, shares = args
    with sync_playwright() as p:
        browser, page = open_page(p)
        page.evaluate("([s,n])=>FP.begin(s,n)", [sym, DETAIL])
        out, tried, gone = [], 0, 0
        for i in range(0, len(mine), 400):      # 200 pairs at a time
            r = page.evaluate("([l,s,m])=>FP.run(l,s,m)", [mine[i:i + 400], shares, MAXSIDES])
            out += r["out"]; tried += r["tried"]; gone += r["gone"]
        browser.close()
    return out, tried, gone


def find_pairs(workers, quick):
    result = {}
    shares = [50] if quick else SHARES
    with sync_playwright() as p:
        browser, page = open_page(p)
        for sym in KINDS:
            t0 = time.time()
            info = page.evaluate("([s,n])=>FP.begin(s,n)", [sym, DETAIL])
            allp = page.evaluate("FP.pairs()")
            if quick:
                allp = allp[: 2 * 3000]
            print(sym, info, "pairs of orbits:", len(allp) // 2, flush=True)
            chunks = [[] for _ in range(workers)]
            for i in range(0, len(allp), 2):
                chunks[(i // 2) % workers] += allp[i:i + 2]
            with mp.Pool(workers) as pool:
                rs = pool.map(worker, [(sym, c, shares) for c in chunks])
            out = [x for r in rs for x in r[0]]
            result[sym] = {"info": info, "pairs": len(allp) // 2, "tried": sum(r[1] for r in rs), "gone": sum(r[2] for r in rs),
                           "kept": out, "seconds": round(time.time() - t0)}
            print(sym, "tried", result[sym]["tried"], "lost", result[sym]["gone"], "kept", len(out), "in", result[sym]["seconds"], "s", flush=True)
        browser.close()
    return result



def canon(a):
    """a list of corner angles, the same whichever corner it starts at and whichever way round it is read"""
    n = len(a)
    return min(tuple(r[i:] + r[:i]) for r in (a, a[::-1]) for i in range(n))


def tile_key(n, ang):
    return (n, canon(ang))


def distinct_pairs(found):
    """Drop duplicates: same kind, same two shapes (sides and angles up to turning and flipping), share within 3%."""
    out = {}
    for sym, v in found.items():
        reps = []
        for r in v["kept"]:
            t = [tile_key(r["sides"][i], r["ang"][i]) for i in (0, 1)]
            sh = [r["share"], 1 - r["share"]]
            o = sorted(range(2), key=lambda i: t[i])
            key = (t[o[0]], t[o[1]])
            share = sh[o[0]]                     # the share of whichever tile comes first in the order
            for q in reps:
                if q["key"] == key and abs(q["sh"] - share) <= 0.03:
                    if min(r["short"]) > min(q["r"]["short"]):
                        q["r"] = r
                    q["n"] += 1
                    break
            else:
                reps.append({"key": key, "sh": share, "r": r, "n": 1})
        out[sym] = reps
    return out


def pair_rank(q):
    r = q["r"]
    return (sum(r["sides"]), -min(r["short"]), -q["n"])


# ---------- twelve-sided starts ----------
START_SETS = {"fp3": [[1, 1, 1]], "fp6": [[1, 2, 2], [2, 2, 1], [2, 2, 2], [1, 2, 1]]}


def find_starts():
    out = {}
    with sync_playwright() as p:
        browser, page = open_page(p)
        for sym, sets in START_SETS.items():
            t0 = time.time()
            info = page.evaluate("s=>FP.startBegin(s)", sym)
            tried = failed = 0
            found = []
            for nbs in sets:
                r = page.evaluate("([n,d,e,seed])=>FP.startRun(n,d,e,seed)", [nbs, 0.5, 4000, 11])
                tried += r["tried"]; failed += r["failed"]
                for o in r["out"]:
                    o["nbs"] = nbs
                found += r["out"]
            # ranked: twelve sides first, then few needle-sharp corners, then no tiny sides
            def needles(o):
                return sum(1 for a in o["ang"] if a <= 30 or a >= 330)
            twelve = [o for o in found if o["sides"] == 12 and not o["convex"]]
            seen, keep = {}, []
            for o in sorted(twelve, key=lambda o: (needles(o), -o["short"])):
                c = canon(o["ang"])
                if seen.get(c, 0) >= 2:
                    continue
                seen[c] = seen.get(c, 0) + 1
                keep.append(o)
            out[sym] = {"info": info, "tried": tried, "failed": failed, "worked": len(found), "twelve": len(twelve),
                        "patterns": len(seen), "best": keep[:12], "seconds": round(time.time() - t0, 1),
                        "counts": {str(k): sum(1 for o in found if o["sides"] == k) for k in sorted({o["sides"] for o in found})}}
            print(sym, "starts: tried", tried, "tiled", len(found), "twelve-sided non-convex", len(twelve), "patterns", len(seen), flush=True)
        browser.close()
    return out


# ---------- the contact sheet ----------
CSS = """body{font:15px/1.45 system-ui,Segoe UI,sans-serif;margin:0;background:#f6f4ef;color:#222}
main{max-width:1180px;margin:0 auto;padding:24px 20px 60px}h1{font-size:26px;margin:0 0 6px}h2{font-size:20px;margin:34px 0 4px;border-bottom:2px solid #ddd;padding-bottom:4px}
p.lead{max-width:760px;color:#444}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:18px;margin-top:14px}
figure{margin:0;background:#fff;border:1px solid #ddd;border-radius:10px;overflow:hidden;box-shadow:0 1px 3px #0001}figure img{display:block;width:100%}
figcaption{padding:9px 12px 11px}figcaption b{display:block;font-size:15px}.kind{color:#555}.small{color:#777;font-size:12px;margin-top:4px;line-height:1.35}
.tag{display:inline-block;background:#e9eef5;border-radius:4px;padding:1px 6px;margin-right:4px;font-size:12px}.note{background:#fff;border:1px solid #ddd;border-radius:8px;padding:10px 14px;max-width:820px}"""


def words(n, ang):
    names = {3: "triangle", 4: "four-sided", 5: "five-sided", 6: "six-sided", 7: "seven-sided", 8: "eight-sided", 9: "nine-sided", 10: "ten-sided", 11: "eleven-sided", 12: "twelve-sided"}
    return names.get(n, f"{n}-sided")


def angs(a):
    return ", ".join(str(x) for x in a)


def make_sheet(data):
    pairs, starts = data["pairs"], data["starts"]
    with sync_playwright() as p:
        browser, page = open_page(p)
        names = page.evaluate("FINE.names")
        figs_pairs, figs_starts, chosen = [], [], 0
        dist = distinct_pairs(pairs)
        for sym in KINDS:
            reps = sorted(dist[sym], key=pair_rank)[:PER_KIND]
            for q in reps:
                r = q["r"]
                page.evaluate("([s,n])=>FP.begin(s,n)", [sym, DETAIL])
                png = page.evaluate("([p,w,h])=>FP.show(p.sym,2,null,p,w,h,0)", [r, 520, 330])
                share = round(r["share"] * 100)
                figs_pairs.append(
                    f'<figure><img alt="" src="{png}"><figcaption><b>{r["sides"][0]} + {r["sides"][1]} sides</b>'
                    f'<span class="kind">{names[sym][0]}</span><br>'
                    f'<span class="tag">tile A: {words(r["sides"][0], r["ang"][0])}</span><span class="tag">tile B: {words(r["sides"][1], r["ang"][1])}</span><br>'
                    f'Size of tile A: {share}%'
                    f'<div class="small">corners of A: {angs(r["ang"][0])} degrees<br>corners of B: {angs(r["ang"][1])} degrees<br>'
                    f'seed points (lattice units, repeat {pairs[sym]["info"]["W"]} wide): A at {tuple(r["A"])}, B at {tuple(r["B"])}; found {q["n"]} times</div></figcaption></figure>')
        for sym in ("fp3", "fp6"):
            for o in starts[sym]["best"][:PER_START]:
                png = page.evaluate("([s,k,w,h])=>FP.show(s,1,k,null,w,h,0)", [sym, o["keep"], 520, 330])
                figs_starts.append(
                    f'<figure><img alt="" src="{png}"><figcaption><b>{o["sides"]} sides, one tile</b><span class="kind">{names[sym][0]}</span>'
                    f'<div class="small">corners: {angs(o["ang"])} degrees; shortest side {o["short"]}% of the longest; bends per side {o["nbs"]}</div></figcaption></figure>')
        browser.close()
    stat = lambda sym: pairs[sym]
    summary = "".join(
        f"<li><b>{names[s][0]}</b>: {stat(s)['pairs']:,} pairs of seed points, {stat(s)['tried']:,} builds, {len(stat(s)['kept']):,} straight-sided results, {len(dist[s])} different pictures</li>" for s in KINDS)
    html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Fine triangles: straight pairs and twelve-sided starts</title><style>{CSS}</style></head><body><main>
<h1>Fine triangles: straight pairs and twelve-sided starts</h1>
<p class="lead">Candidates for phase 13 step 3, found by <code>tools/find_fine_pairs.py</code> on the Fine grid at Detail {DETAIL}. Nothing here is in the app yet: pick the ones you like and they get built. Tiles are cut from the cells exactly, so every side is a straight run along one of the 12 directions.</p>
<div class="note"><b>What was searched.</b><ul>{summary}</ul>Best first (fewest sides, no tiny sides). A pair is kept only if both tiles are one piece, have at most 12 sides once points on a straight line are joined, and have no zigzag (every corner of a straight-sided piece turns the same way).</div>
<h2>Two tiles that fit together</h2>
<p class="lead">Each picture is a patch of the pattern; the two tiles have different colour families. "Size of tile A" is where the slider would sit.</p>
<div class="grid">{''.join(figs_pairs)}</div>
<h2>Twelve-sided starting shapes (one tile)</h2>
<p class="lead">Each side of the starting tile is bent along 30-degree lines through the Curves system; the partner side bends the matching way, so the shape still tiles. All are hollow in places (not convex): twelve-sided tiles with straight sides can only be like this, because a convex twelve-sided tile cannot come from two tiles on these kinds of repeat.</p>
<div class="grid">{''.join(figs_starts)}</div>
</main></body></html>"""
    SHEET.write_text(html, encoding="utf-8")
    print("wrote", SHEET, len(html) // 1024, "KB,", len(figs_pairs), "pair pictures,", len(figs_starts), "start pictures")


PER_KIND = 7
PER_START = 5

if __name__ == "__main__":
    mp.freeze_support()
    args = sys.argv[1:]
    workers = int(args[args.index("--workers") + 1]) if "--workers" in args else 8
    data = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    if "--no-pairs" not in args and "--html-only" not in args:
        data["pairs"] = find_pairs(workers, "--quick" in args)
        CACHE.write_text(json.dumps(data))
    if "--no-starts" not in args and "--html-only" not in args:
        data["starts"] = find_starts()
        CACHE.write_text(json.dumps(data))
    print("saved", CACHE)
    if "--no-html" not in args:
        make_sheet(data)
