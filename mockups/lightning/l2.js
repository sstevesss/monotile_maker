// L2: disc arrangements whose corners are not whole multiples of the flat ones. node mockups/lightning/l2.js
// (a) plain series (W3), (b) series + lightning poles at the bad corner, (c) series + terms with the known corner power.
// F maps the disc polygon so that the side BC lands on Re F = 1; F(w z) = e^(2 pi i/pf) F(z), F(conj z) = conj F(z) stay exact.
'use strict';
const path = require('path'), app = require('./app.js'), { lstsq } = require('./solver.js'), { writePng } = require('./png.js');

const badCorners = t => {
  const out = [];
  if (t.q % 2) out.push({ name: 'B', alpha: t.q / 2, beta: 0, rc: t.rB, theta: 0, lineTheta: 0, step: n => (2 * n + 1) * t.q / 2 });
  const fr = t.pf === 4 ? 4 : 3;
  if (t.r % fr) out.push({ name: 'C', alpha: t.r / fr, beta: t.hw, rc: t.rC, theta: Math.PI / t.pf, lineTheta: t.hw + Math.PI / t.pf, step: n => t.r / fr + n * t.r });
  return out;
};
// the orbit: w^k z and e^(-2 pi i k / pf), worked out once
function orbit(t) { return Array.from({ length: t.p }, (_, k) => [Math.cos(t.sw * k), Math.sin(t.sw * k), Math.cos(-2 * Math.PI * k / t.pf), Math.sin(-2 * Math.PI * k / t.pf)]); }
// basis functions: each returns [re, im] at z, already turned so that a REAL coefficient keeps the symmetry
function basisSet(t, S, extra) {
  const O = orbit(t), list = [];
  for (let n = 0; n < S; n++) { const unit = new Array(S).fill(0); unit[n] = 1; list.push({ kind: 'series', n }); }
  for (const e of extra) list.push(e);
  return (x, y, out) => {
    // series part
    let px = 1, py = 0; for (let i = 0; i < t.p; i++) { const a = px * x - py * y; py = px * y + py * x; px = a; }
    let qx = 1, qy = 0; for (let i = 0; i < t.m; i++) { const a = qx * x - qy * y; qy = qx * y + qy * x; qx = a; }
    for (let n = 0; n < S; n++) { out[2 * n] = qx; out[2 * n + 1] = qy; const a = qx * px - qy * py; qy = qx * py + qy * px; qx = a; }
    for (let j = S; j < list.length; j++) {
      const e = list[j]; let sr = 0, si = 0;
      for (let k = 0; k < t.p; k++) {
        const [wc, ws, mc, ms] = O[k], zx = wc * x - ws * y, zy = wc * y + ws * x; let vr, vi;
        if (e.kind === 'pole') { const a = zx - e.sx, b = zy - e.sy, q = a * a + b * b; vr = e.d * a / q; vi = -e.d * b / q; }
        else {   // (-zeta)^mu, zeta = (w - rc)/(1 - rc w), w = z turned back to the real axis
          const c = Math.cos(e.beta), s = Math.sin(e.beta), u = zx * c + zy * s, v = zy * c - zx * s,
            nr = e.rc - u, ni = -v, dr = 1 - e.rc * u, di = -e.rc * v, q = dr * dr + di * di, a = (nr * dr + ni * di) / q, b = (ni * dr - nr * di) / q,
            mod = Math.pow(a * a + b * b, e.mu / 2), ang = Math.atan2(b, a) * e.mu;
          vr = mod * Math.cos(ang); vi = mod * Math.sin(ang);
        }
        sr += mc * vr - ms * vi; si += mc * vi + ms * vr;
      }
      const c = Math.cos(e.theta), s = Math.sin(e.theta); out[2 * j] = c * sr - s * si; out[2 * j + 1] = c * si + s * sr;
    }
    return list.length;
  };
}
function fit(t, S, extra, nRows = 400) {
  const n = S + extra.length, basis = basisSet(t, S, extra), pts = app.arcPoints(t, nRows);
  // cluster the samples at both ends as finely as the poles
  const a0 = Math.atan2(t.B[1] - t.cen[1], t.B[0] - t.cen[0]), a1 = Math.atan2(t.C[1] - t.cen[1], t.C[0] - t.cen[0]);
  let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const R = Math.sqrt(t.r2), P = extra.filter(e => e.kind === 'pole').length;
  if (P) for (let j = 0; j <= 3 * P; j++) { const s = 0.5 * Math.exp(-4 * (Math.sqrt(P) - Math.sqrt(j / 3))); for (const u of [s, 1 - s]) pts.push([t.cen[0] + R * Math.cos(a0 + d * u), t.cen[1] + R * Math.sin(a0 + d * u)]); }
  const cols = Array.from({ length: n }, () => new Float64Array(pts.length)), out = new Float64Array(2 * n);
  pts.forEach((p, i) => { basis(p[0], p[1], out); for (let j = 0; j < n; j++) cols[j][i] = out[2 * j]; });
  const c = lstsq(cols, new Float64Array(pts.length).fill(1)), buf = new Float64Array(2 * n);
  const F = (x, y) => { basis(x, y, buf); let r = 0, im = 0; for (let j = 0; j < n; j++) { r += c[j] * buf[2 * j]; im += c[j] * buf[2 * j + 1]; } return [r, im]; };
  const big = () => { let m = 0; for (const p of [...app.triPoints(t, 500), t.B, t.C]) { basis(p[0], p[1], buf); for (let j = 0; j < n; j++) m = Math.max(m, Math.abs(c[j]) * Math.hypot(buf[2 * j], buf[2 * j + 1])); } return m; };
  return { F, c, n, big };
}
const poles = (t, bad, P) => bad.flatMap(b => Array.from({ length: P }, (_, k) => {
  const dist = 0.5 * Math.exp(-4 * (Math.sqrt(P) - Math.sqrt(k + 1))), rr = b.rc + dist;
  return { kind: 'pole', sx: rr * Math.cos(b.beta), sy: rr * Math.sin(b.beta), d: dist, theta: b.lineTheta };
}));
const powers = (bad, K) => bad.flatMap(b => Array.from({ length: K }, (_, n) => ({ kind: 'power', mu: b.step(n), rc: b.rc, beta: b.beta, theta: b.theta })));

function symmetryError(t, F) {
  let worst = 0; const c = Math.cos(t.sw), s = Math.sin(t.sw), cf = Math.cos(t.rf), sf = Math.sin(t.rf);
  for (const [x, y] of app.triPoints(t, 200)) {
    const a = F(x, y), r = F(c * x - s * y, s * x + c * y), m = F(x, -y);
    worst = Math.max(worst, Math.hypot(r[0] - (cf * a[0] - sf * a[1]), r[1] - (sf * a[0] + cf * a[1])), Math.hypot(m[0] - a[0], m[1] + a[1]));
  }
  return worst;
}
const time = (t, F) => { const P = app.triPoints(t, 2000); let s = 0; const t0 = process.hrtime.bigint(); for (let k = 0; k < 10; k++) for (const [x, y] of P) s += F(x, y)[0]; return Number(process.hrtime.bigint() - t0) / 20000 + 0 * s; };
const e = v => v.toExponential(1);

const list = [[6, 3, 3, 6], [4, 3, 4, 4], [6, 2, 4, 6], [4, 6, 3, 4]];
const keep = {};
for (const [p, q, r, pf] of list) {
  const t = app.arrangement(p, q, r, pf), bad = badCorners(t);
  console.log(`\n(${p},${q},${r}) on the ${pf === 6 ? 'six-sided' : 'square'} lattice; bad corner(s): ${bad.map(b => `${b.name}, F - F(corner) ~ distance^${b.alpha}`).join('; ')}`);
  const row = (label, m) => console.log(`  ${label.padEnd(36)} unknowns ${String(m.n).padStart(3)}  error on BC ${e(app.bcError(t, m.F))}  largest single term ${e(m.big())}  ${time(t, m.F).toFixed(0)} ns/point`);
  for (const S of [8, 12, 20, 30, 40]) row(`(a) plain series ${S}`, fit(t, S, []));
  for (const [S, P] of [[6, 4], [8, 8], [10, 14], [12, 20]]) row(`(b) series ${S} + ${P} poles a bad corner`, fit(t, S, poles(t, bad, P)));
  for (const [S, K] of [[6, 1], [8, 1], [8, 2], [12, 2], [14, 3]]) row(`(c) series ${S} + ${K} power terms`, fit(t, S, powers(bad, K)));
  const bm = fit(t, 12, poles(t, bad, 20)), cm = fit(t, 14, powers(bad, 3));
  let gap = 0; for (const [x, y] of app.triPoints(t, 1000)) { const a = bm.F(x, y), b = cm.F(x, y); gap = Math.max(gap, Math.hypot(a[0] - b[0], a[1] - b[1])); }
  console.log(`  (b) and (c) largest difference inside the triangle ${e(gap)}; symmetry error (b) ${e(symmetryError(t, bm.F))}, (c) ${e(symmetryError(t, cm.F))}`);
  // what the design needs: going once round the corner in the disc turns the flat plane by (2 x corner copies x flat angle)
  for (const [name, order, flat] of [['B', q, 90], ['C', r, 90 - 180 / pf]]) {
    const turn = (2 * order * flat) % 360;
    console.log(`  round ${name}: ${2 * order} triangles x ${flat} degrees of the flat plane = ${2 * order * flat} degrees -> ${turn < 1e-9 ? 'closes for every design' : `the design needs a ${360 / gcd(Math.round(turn), 360)}-fold turn at the ${name === 'B' ? 'side middles' : 'cell middles'}`}`);
  }
  keep[`${p},${q},${r}`] = { t, F: cm.F };
}
function gcd(a, b) { return b ? gcd(b, a % b) : a; }

// ---------- the picture: (6,3,3) with a flat pattern that has the half turn at side middles (p6) and one that has not (p3) ----------
function pattern(order) {          // a comma-shaped motif turned `order` times about every point of the lattice (2,0), (1, sqrt 3)
  const rt = Math.sqrt(3), rots = Array.from({ length: order }, (_, k) => [Math.cos(2 * Math.PI * k / order), Math.sin(2 * Math.PI * k / order)]);
  const blob = (x, y, cx, cy, rr) => Math.max(0, 1 - ((x - cx) ** 2 + (y - cy) ** 2) / rr ** 2);
  return (X, Y) => {
    const j = Math.round(Y / rt), i = Math.round((X - j) / 2); let a = 0, b = 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const x = X - (2 * (i + di) + (j + dj)), y = Y - rt * (j + dj);
      if (x * x + y * y > 3.2) continue;
      for (const [c, s] of rots) {
        const u = c * x + s * y, v = c * y - s * x;
        if (blob(u, v, 0.55, 0.05, 0.3) > 0 || blob(u, v, 0.82, 0.22, 0.2) > 0 || blob(u, v, 1.0, 0.42, 0.12) > 0) a = 1;
        if (blob(u, v, 0.5, 0.1, 0.09) > 0) b = 1;
      }
    }
    return b ? [30, 30, 40] : a ? [242, 120, 75] : [15, 110, 132];
  };
}
function discPicture(t, F, pat, W) {
  const img = new Uint8ClampedArray(4 * W * W), R = W / 2 - 6, out = [0, 0];
  let maxN = 0;
  for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
    let r = 0, g = 0, b = 0;
    for (let sy = 0; sy < 3; sy++) for (let sx = 0; sx < 3; sx++) {
      let x = (px + (sx + 0.5) / 3 - W / 2) / R, y = -(py + (sy + 0.5) / 3 - W / 2) / R, c = [251, 248, 240];
      if (x * x + y * y < 0.985 ** 2) {
        const s = app.spdFold(t, x, y, [1, 0, 0, 1], false); maxN = Math.max(maxN, s.n);
        const f = F(s.wx, s.wy), T = s.Tm, X = T[0] * f[0] + T[1] * f[1] + s.Tt[0], Y = T[2] * f[0] + T[3] * f[1] + s.Tt[1];
        c = pat(X, Y);
      }
      r += c[0]; g += c[1]; b += c[2];
    }
    img.set([r / 9, g / 9, b / 9, 255], 4 * (py * W + px));
  }
  return img;
}
const { t, F } = keep['6,3,3'], W = 640, both = new Uint8ClampedArray(4 * (2 * W + 20) * W).fill(255);
[pattern(6), pattern(3)].forEach((pat, k) => { const img = discPicture(t, F, pat, W); for (let y = 0; y < W; y++) both.set(img.subarray(4 * W * y, 4 * W * (y + 1)), 4 * (y * (2 * W + 20) + k * (W + 20))); });
writePng(path.join(__dirname, 'l2-633-with-and-without-turn.png'), 2 * W + 20, W, both);
console.log('\npicture: l2-633-with-and-without-turn.png (left: p6 pattern, has the half turn; right: p3 pattern, has not)');

// the same proof as numbers: walk a small circle in the disc round corner B and watch a smooth flat pattern
const k3 = [[Math.PI, -Math.PI / Math.sqrt(3)], [0, 2 * Math.PI / Math.sqrt(3)], [-Math.PI, -Math.PI / Math.sqrt(3)]];
const even = (X, Y) => k3.reduce((s, k) => s + Math.cos(k[0] * X + k[1] * Y), 0), odd = (X, Y) => even(X, Y) + k3.reduce((s, k, i) => { const n = k3[(i + 1) % 3]; return s + Math.sin((3 * k[0] + n[0]) * X + (3 * k[1] + n[1]) * Y); }, 0);
for (const [name, g] of [['with the half turn (p6)', even], ['without it (p3)', odd]]) {
  let prev = null, worst = 0; const N = 20000, rad = 0.05;
  for (let i = 0; i <= N; i++) {
    const a = 0.4 + 2 * Math.PI * i / N, s = app.spdFold(t, t.rB + rad * Math.cos(a), rad * Math.sin(a), [1, 0, 0, 1], false), f = F(s.wx, s.wy), T = s.Tm;
    const v = g(T[0] * f[0] + T[1] * f[1] + s.Tt[0], T[2] * f[0] + T[3] * f[1] + s.Tt[1]);
    if (prev !== null) worst = Math.max(worst, Math.abs(v - prev));
    prev = v;
  }
  console.log(`(6,3,3), round corner B, pattern ${name}: largest jump between neighbouring points of the circle ${worst.toExponential(2)}`);
}
