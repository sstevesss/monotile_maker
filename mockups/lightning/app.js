// The app's own disc code (spdTri, spdF, spdFold), taken from the source text of src/js/07a-disc.js, not retyped;
// and the series fit of W3 (reviews/R4-maths-review.md) in our own words.
'use strict';
const fs = require('fs'), path = require('path'), { lstsq } = require('./solver.js');
const src = fs.readFileSync(path.join(__dirname, '../../src/js/07a-disc.js'), 'utf8');
const cut = src.slice(0, src.indexOf('// --- the cell:'));
const api = new Function(cut + '\nreturn {SPD_CO,spdTri,spdF,spdFold,SPD_MAXIT,SPD_RIM};')();
// any arrangement (p,q,r) on the square (pf 4) or six-sided (pf 6) flat lattice, through the app's spdTri
function arrangement(p, q, r, pf) {
  const key = `x${p}_${q}_${r}_${pf}`;
  api.SPD_CO[key] = { p, q, r, pf, hex: pf === 6 ? 1 : 0, c: [] };
  return api.spdTri(key);
}
// points of the side BC (the arc), clustered at both ends
function arcPoints(t, n, offset = 0) {
  const a0 = Math.atan2(t.B[1] - t.cen[1], t.B[0] - t.cen[0]), a1 = Math.atan2(t.C[1] - t.cen[1], t.C[0] - t.cen[0]);
  let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const R = Math.sqrt(t.r2), out = [];
  for (let k = 0; k < n; k++) {
    const s = (1 - Math.cos(Math.PI * (k + 0.5 + offset) / (n + 2 * offset))) / 2, a = a0 + d * s;
    out.push([t.cen[0] + R * Math.cos(a), t.cen[1] + R * Math.sin(a)]);
  }
  return out;
}
// F(z) = z^m sum c_n z^(pn), real c_n
function series(t, c, x, y) {
  let px = 1, py = 0; for (let i = 0; i < t.p; i++) { const a = px * x - py * y; py = px * y + py * x; px = a; }
  let qx = 1, qy = 0; for (let i = 0; i < t.m; i++) { const a = qx * x - qy * y; qy = qx * y + qy * x; qx = a; }
  let fx = 0, fy = 0; for (let n = 0; n < c.length; n++) { fx += c[n] * qx; fy += c[n] * qy; const a = qx * px - qy * py; qy = qx * py + qy * px; qx = a; }
  return [fx, fy];
}
function fitSeries(t, terms, rows = 12 * terms + 40) {
  const Z = arcPoints(t, rows), cols = [];
  for (let n = 0; n < terms; n++) { const unit = new Array(terms).fill(0); unit[n] = 1; cols.push(Float64Array.from(Z, p => series(t, unit, p[0], p[1])[0])); }
  return Array.from(lstsq(cols, new Float64Array(rows).fill(1)));
}
// largest |Re F - 1| on fresh points of BC, very close to both ends included
function bcError(t, F) {
  const pts = arcPoints(t, 4001, 0.31);
  const a0 = Math.atan2(t.B[1] - t.cen[1], t.B[0] - t.cen[0]), a1 = Math.atan2(t.C[1] - t.cen[1], t.C[0] - t.cen[0]);
  let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const R = Math.sqrt(t.r2);
  for (let k = 1; k <= 12; k++) for (const s of [10 ** -k, 1 - 10 ** -k]) pts.push([t.cen[0] + R * Math.cos(a0 + d * s), t.cen[1] + R * Math.sin(a0 + d * s)]);
  pts.push(t.B, t.C);
  let worst = 0; for (const [x, y] of pts) worst = Math.max(worst, Math.abs(F(x, y)[0] - 1));
  return worst;
}
// points inside the triangle A, B, C (the third side bent)
function triPoints(t, n) {
  const out = []; let k = 0;
  while (out.length < n) {
    k++; const u = (k * 0.7548776662) % 1, v = (k * 0.5698402909) % 1, x = u * t.B[0], y = v * t.C[1];
    if (Math.atan2(y, x) > t.hw) continue;
    if ((x - t.cen[0]) ** 2 + (y - t.cen[1]) ** 2 < t.r2) continue;
    out.push([x, y]);
  }
  return out;
}
module.exports = { ...api, arrangement, arcPoints, series, fitSeries, bcError, triPoints };
