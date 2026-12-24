// L1: the race. node mockups/lightning/l1.js [heart cat wobbly branch]     (no argument: all four)
// A: our lightning / AAA-least squares map, compressed by AAA to a barycentric rational. B: averaging on nested grids.
'use strict';
const fs = require('fs'), S = require('./solver.js'), sh = require('./shapes.js'), M = require('./maps.js'), { gridMap } = require('./grid.js'), V = require('./view.js');
const e = v => v.toExponential(1), now = () => process.hrtime.bigint(), since = t => Number(now() - t) / 1e6;
const median = a => a.slice().sort((x, y) => x - y)[a.length >> 1], pct = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(p * a.length))];

const PLAN = {
  heart: { make: s => M.lightning(s, 30, 40), how: 'lightning, 40 poles a corner, polynomial 30', tol: 1e-5, zoom: [0, .55, 8] },
  cat: { make: s => M.hybrid(s, 30, 32), how: 'AAA-LS poles + 32 lightning poles a corner, polynomial 30', tol: 1e-4, zoom: [1.62, -.25, 4.5] },
  wobbly: { make: s => M.aaaLS(s, 20), how: 'AAA-LS, polynomial 20', tol: 1e-5, zoom: [.45, .6, 6] },
  branch: { make: s => M.aaaLS(s, 30, 1e-10, 140), how: 'AAA-LS, polynomial 30', tol: 1e-5, zoom: [1.05, 0, 6] },
};
// largest and 99th percentile of |log|f|| on fresh outline points
function outline(shape, f) {
  const all = S.samples(shape, 997, shape.smooth ? 0 : 47, .29).map(p => Math.abs(Math.log(Math.hypot(...f(p[0], p[1])))));
  return { max: all.reduce((a, b) => Math.max(a, b), 0), p99: pct(all, .99), median: median(all) };
}
function insidePoints(shape, n) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of shape.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const out = []; for (let k = 1; out.length < n; k++) { const x = x0 + ((k * .7548776662) % 1) * (x1 - x0), y = y0 + ((k * .569840291) % 1) * (y1 - y0); if (S.inside(shape.poly, x, y)) out.push([x, y]); }
  return out;
}
// how far from 90 degrees the images of the x and y directions are (the map as used in the picture, numerical derivative)
function angles(f, pts) {
  const h = 1e-6, out = pts.map(([x, y]) => {
    const a = f(x + h, y), b = f(x - h, y), c = f(x, y + h), d = f(x, y - h), ux = a[0] - b[0], uy = a[1] - b[1], vx = c[0] - d[0], vy = c[1] - d[1];
    return Math.abs(Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) - Math.PI / 2) * 180 / Math.PI;
  });
  return { max: out.reduce((a, b) => Math.max(a, b), 0), p99: pct(out, .99) };
}
// the barycentric formula with every operation rounded to single precision, as a graphics card would do it
function single(r) {
  const F = Math.fround, q = Object.fromEntries(Object.entries(r.f32).map(([k, v]) => [k, Float32Array.from(v)])), m = r.m;
  return (x, y) => {
    x = F(x); y = F(y); let nr = 0, ni = 0, dr = 0, di = 0;
    for (let k = 0; k < m; k++) {
      let a = F(x - q.zr[k]), b = F(y - q.zi[k]); let s = F(F(a * a) + F(b * b)); if (s === 0) return [q.fr[k], q.fi[k]];
      const cr = F(a / s), ci = F(-b / s), ar = F(F(q.wr[k] * cr) - F(q.wi[k] * ci)), ai = F(F(q.wr[k] * ci) + F(q.wi[k] * cr));
      dr = F(dr + ar); di = F(di + ai); nr = F(nr + F(F(ar * q.fr[k]) - F(ai * q.fi[k]))); ni = F(ni + F(F(ar * q.fi[k]) + F(ai * q.fr[k])));
    }
    const s = F(F(dr * dr) + F(di * di));
    return [F(F(F(nr * dr) + F(ni * di)) / s), F(F(F(ni * dr) - F(nr * di)) / s)];
  };
}
const results = {};
for (const name of (process.argv.length > 2 ? process.argv.slice(2) : Object.keys(PLAN))) {
  const plan = PLAN[name], shape = sh[name](), pts = insidePoints(shape, 3000);
  console.log(`\n=== ${name}: ${plan.how}`);
  const A = plan.make(shape), C = M.compress(shape, A.f, plan.tol, name === 'cat' ? 50 : 90);
  console.log(`A prepare: ${A.ms.toFixed(0)} ms (rows ${A.rows}, real unknowns ${A.unknowns}, poles ${A.poles}); compression ${C.ms.toFixed(0)} ms to ${C.m} terms (tolerance ${plan.tol}); poles of the compressed form inside the shape: ${C.badPoles}`);
  let ea = outline(shape, A.f), ec = outline(shape, C.f);
  console.log(`A |log|f|| on fresh outline points: before compression max ${e(ea.max)} p99 ${e(ea.p99)}; after max ${e(ec.max)} p99 ${e(ec.p99)} median ${e(ec.median)}`);
  let dmax = 0; for (const [x, y] of pts) { const a = A.f(x, y), c = C.f(x, y); dmax = Math.max(dmax, Math.hypot(a[0] - c[0], a[1] - c[1])); }
  const gA = angles(C.f, pts);
  console.log(`A compressed against uncompressed, 3000 inside points: largest |difference| ${e(dmax)}; angle error max ${e(gA.max)} deg, p99 ${e(gA.p99)} deg`);
  const Bs = [];
  for (const n of [256, 512, 1024]) {
    const g = gridMap(shape, n), eb = outline(shape, g.f), ang = angles(g.f, pts);
    const diff = pts.map(([x, y]) => { const a = A.f(x, y), c = g.f(x, y); return Math.hypot(a[0] - c[0], a[1] - c[1]); });
    console.log(`B ${String(n).padStart(4)}: ${g.ms.toFixed(0)} ms (solve ${g.solveMs.toFixed(0)}), ${g.nodes} points, sweeps ${g.iterations}; outline max ${e(eb.max)} p99 ${e(eb.p99)} median ${e(eb.median)}; inside against A max ${e(diff.reduce((a, b) => Math.max(a, b), 0))} median ${e(median(diff))}; angle error max ${ang.max.toFixed(2)} deg p99 ${ang.p99.toFixed(2)} deg`);
    Bs.push(g);
  }
  const B = Bs[1];
  // --- pictures and frame times at 1600 x 1000 ---
  const whole = V.fit(shape), zoom = { W: 1600, H: 1000, cx: plan.zoom[0], cy: plan.zoom[1], s: whole.s * plan.zoom[2] };
  const mask = V.maskOf(shape, whole), zmask = V.maskOf(shape, zoom), o = [0, 0, 0, 0];
  const cache = new Float64Array(4 * 1600 * 1000);
  let t = now(), n = 0;
  for (let py = 0; py < 1000; py++) for (let px = 0; px < 1600; px++) if (mask[py * 1600 + px]) { C.map(whole.cx + (px + .5 - 800) / whole.s, whole.cy - (py + .5 - 500) / whole.s, o); cache.set(o, 4 * (py * 1600 + px)); n++; }
  const mapA = since(t);
  t = now(); for (let py = 0; py < 1000; py += 2) for (let px = 0; px < 1600; px += 2) if (mask[py * 1600 + px]) B.map(whole.cx + (px + .5 - 800) / whole.s, whole.cy - (py + .5 - 500) / whole.s, o);
  const mapB = 4 * since(t);
  t = now(); for (let py = 0; py < 1000; py += 4) for (let px = 0; px < 1600; px += 4) if (mask[py * 1600 + px]) A.f(whole.cx + (px + .5 - 800) / whole.s, whole.cy - (py + .5 - 500) / whole.s);
  const mapRaw = 16 * since(t);
  const stats = {}, times = { a: [], b: [], c: [] }; let imgA, imgB;
  for (let k = 0; k < 3; k++) {
    t = now(); imgA = V.render(C.map, mask, whole, stats); times.a.push(since(t));
    t = now(); imgB = V.render(B.map, mask, whole); times.b.push(since(t));
    t = now(); V.render(C.map, mask, whole, null, cache); times.c.push(since(t));
  }
  console.log(`frame 1600x1000, ${n} pixels inside, one JS thread: map only A ${mapA.toFixed(0)} ms (uncompressed ${mapRaw.toFixed(0)}), B ${mapB.toFixed(0)} ms; whole picture A ${median(times.a).toFixed(0)} ms, B ${median(times.b).toFixed(0)} ms; with the map remembered per pixel ${median(times.c).toFixed(0)} ms`);
  console.log(`fold: most rounds ${stats.maxN} of ${require('./app.js').SPD_MAXIT}; pixels that did not settle ${stats.notDone}; pixels beyond the app's rim hold (|w| > 0.995) ${stats.past} (${(100 * stats.past / stats.count).toFixed(1)}%); pixels where |w| came out >= 1 - 1e-9 (the fit has given out) ${stats.held} (${(100 * stats.held / stats.count).toFixed(2)}%)`);
  // --- single precision, on the pixel points ---
  const f32 = single(C.r); let worst32 = 0, rel = [], outc = 0, tot = 0;
  for (let py = 1; py < 1000; py += 5) for (let px = 1; px < 1600; px += 5) if (mask[py * 1600 + px]) {
    const x = whole.cx + (px + .5 - 800) / whole.s, y = whole.cy - (py + .5 - 500) / whole.s, a = C.f(x, y), b = f32(x, y), d = Math.hypot(a[0] - b[0], a[1] - b[1]), gap = 1 - Math.hypot(...a);
    worst32 = Math.max(worst32, d); tot++; if (gap <= 0) outc++; rel.push(d / Math.max(gap, 1e-12));
  }
  console.log(`single precision (compressed form), ${tot} pixel points: largest |difference| ${e(worst32)}; difference / (1 - |f|): median ${e(median(rel))}, p99.9 ${e(pct(rel, .999))}; points where double already gives |f| >= 1: ${outc}`);
  const zimgA = V.render(C.map, zmask, zoom), zimgB = V.render(B.map, zmask, zoom);
  if (name === 'heart' || name === 'cat') {
    V.sheet(`l1-${name}-whole-A-B.png`, shape, [{ img: imgA, view: whole }, { img: imgB, view: whole }]);
    V.sheet(`l1-${name}-zoom-A-B.png`, shape, [{ img: zimgA, view: zoom }, { img: zimgB, view: zoom }]);
    if (name === 'cat') {   // the right ear too: a hard place that is not a long thin part
      const ear = { W: 1600, H: 1000, cx: .55, cy: 1.3, s: whole.s * 5 }, m = V.maskOf(shape, ear);
      V.sheet('l1-cat-ear-A-B.png', shape, [{ img: V.render(C.map, m, ear), view: ear }, { img: V.render(B.map, m, ear), view: ear }]);
    }
  } else V.sheet(`l1-${name}-whole-zoom-A.png`, shape, [{ img: imgA, view: whole }, { img: zimgA, view: zoom }]);
  // --- crowding down a thin part ---
  const lines = { cat: u => S.bezier([[.69, -.915], [1.30, -.95], [1.80, -.60], [1.80, .06]], u), branch: u => [.3 + .95 * u * (1.27 - .3) / .95, 0] }[name];
  if (lines) {
    console.log('down the thin part (centre line): distance s, width, 1-|f| (double), largest single-precision slip there, fold rounds');
    let s = 0, prev = lines(0);
    for (let k = 1; k <= 400; k++) {
      const p = lines(k / 400); s += Math.hypot(p[0] - prev[0], p[1] - prev[1]); prev = p;
      if (k % 50 && k !== 390 && k !== 398) continue;
      let w = 1e9; for (const q of shape.poly) w = Math.min(w, Math.hypot(q[0] - p[0], q[1] - p[1]));
      const a = A.f(p[0], p[1]), c = C.f(p[0], p[1]), b = f32(p[0], p[1]), z = Math.min(Math.hypot(...a), .9999999999);
      const f = require('./app.js').spdFold(V.tri, a[0] / Math.hypot(...a) * z, a[1] / Math.hypot(...a) * z, [1, 0, 0, 1], false);
      console.log(`  s ${s.toFixed(2)}  width ${(2 * w).toFixed(3)}  1-|f| ${e(1 - Math.hypot(...a))}  compressed differs ${e(Math.hypot(a[0] - c[0], a[1] - c[1]))}  single differs ${e(Math.hypot(b[0] - c[0], b[1] - c[1]))}  folds ${f.n}${f.ok ? '' : ' (did not settle)'}`);
    }
  }
}
