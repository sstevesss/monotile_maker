// A small conformal-map / Laplace solver of our own, written from the papers (no code copied).
//  - lightning poles: A. Gopal and L. N. Trefethen, "Solving Laplace problems with corner singularities via rational functions",
//    2019, https://arxiv.org/abs/1905.02960 ; conformal maps: L. N. Trefethen, "Numerical conformal mapping with rational
//    functions", 2019, https://arxiv.org/abs/1911.03696
//  - Arnoldi-orthogonalised polynomial: P. D. Brubeck, Y. Nakatsukasa, L. N. Trefethen, "Vandermonde with Arnoldi", 2021
//    (the recipe as listed in the appendix of the next paper)
//  - AAA-least squares: S. Costa and L. N. Trefethen, 2021, https://arxiv.org/abs/2107.01574
//  - AAA: Y. Nakatsukasa, O. Sete, L. N. Trefethen, "The AAA algorithm for rational approximation", 2018,
//    https://arxiv.org/abs/1612.00337 ; compressing a map with it: A. Gopal and L. N. Trefethen, "Representation of
//    conformal maps by rational functions", 2018, https://arxiv.org/abs/1804.08127
// Complex numbers are [re, im]. Run directly (node mockups/lightning/solver.js) for the two tests of step 2.
'use strict';

// ---------- real least squares by Householder QR, columns scaled to unit size ----------
function lstsq(cols, b) {               // cols: array of Float64Array(m); b: Float64Array(m)
  const n = cols.length, m = b.length, A = cols.map(c => Float64Array.from(c)), y = Float64Array.from(b), sc = new Float64Array(n);
  for (let j = 0; j < n; j++) { let s = 0; for (let i = 0; i < m; i++) s += A[j][i] ** 2; s = Math.sqrt(s) || 1; sc[j] = s; for (let i = 0; i < m; i++) A[j][i] /= s; }
  const diag = new Float64Array(n);
  for (let k = 0; k < n; k++) {
    const a = A[k]; let s = 0; for (let i = k; i < m; i++) s += a[i] * a[i]; s = Math.sqrt(s);
    if (s < 1e-13) { diag[k] = 0; continue; }           // dependent column: its unknown is set to 0
    const al = a[k] > 0 ? -s : s, v0 = a[k] - al, vv = s * s - a[k] * a[k] + v0 * v0; a[k] = v0; diag[k] = al;
    const reflect = c => { let d = 0; for (let i = k; i < m; i++) d += a[i] * c[i]; d *= 2 / vv; for (let i = k; i < m; i++) c[i] -= d * a[i]; };
    for (let j = k + 1; j < n; j++) reflect(A[j]);
    reflect(y);
  }
  const x = new Float64Array(n);
  for (let k = n - 1; k >= 0; k--) { if (!diag[k]) continue; let s = y[k]; for (let j = k + 1; j < n; j++) s -= A[j][k] * x[j]; x[k] = s / diag[k]; }
  return x.map((v, j) => v / sc[j]);
}

// ---------- Vandermonde with Arnoldi: an orthogonal polynomial basis on the sample points ----------
function arnoldi(Z, deg) {              // Z: [[x,y]] already centred and scaled
  const M = Z.length, H = [], Q = [{ r: new Float64Array(M).fill(1), i: new Float64Array(M) }];
  for (let k = 0; k < deg; k++) {
    const r = new Float64Array(M), im = new Float64Array(M), h = [];
    for (let s = 0; s < M; s++) { r[s] = Z[s][0] * Q[k].r[s] - Z[s][1] * Q[k].i[s]; im[s] = Z[s][0] * Q[k].i[s] + Z[s][1] * Q[k].r[s]; }
    for (let j = 0; j <= k; j++) {
      let a = 0, b = 0; for (let s = 0; s < M; s++) { a += Q[j].r[s] * r[s] + Q[j].i[s] * im[s]; b += Q[j].r[s] * im[s] - Q[j].i[s] * r[s]; } a /= M; b /= M;
      for (let s = 0; s < M; s++) { r[s] -= a * Q[j].r[s] - b * Q[j].i[s]; im[s] -= a * Q[j].i[s] + b * Q[j].r[s]; }
      h.push([a, b]);
    }
    let nn = 0; for (let s = 0; s < M; s++) nn += r[s] * r[s] + im[s] * im[s]; nn = Math.sqrt(nn / M);
    for (let s = 0; s < M; s++) { r[s] /= nn; im[s] /= nn; }
    h.push([nn, 0]); H.push(h); Q.push({ r, i: im });
  }
  return H;
}
function arnoldiAt(H, x, y) {           // values of the basis at one point: flat array [re0, im0, re1, im1, ...]
  const out = new Float64Array(2 * (H.length + 1)); out[0] = 1;
  for (let k = 0; k < H.length; k++) {
    let r = x * out[2 * k] - y * out[2 * k + 1], im = x * out[2 * k + 1] + y * out[2 * k];
    for (let j = 0; j <= k; j++) { const a = H[k][j][0], b = H[k][j][1], qr = out[2 * j], qi = out[2 * j + 1]; r -= a * qr - b * qi; im -= a * qi + b * qr; }
    const nn = H[k][k + 1][0]; out[2 * k + 2] = r / nn; out[2 * k + 3] = im / nn;
  }
  return out;
}

// ---------- analytic function g = polynomial + sum d_j/(z - p_j), fitted so that Re g = h at the samples ----------
function fitReal(Z, h, { centre = [0, 0], scale = 1, deg = 20, poles = [], weight = null }) {
  const Zs = Z.map(p => [(p[0] - centre[0]) / scale, (p[1] - centre[1]) / scale]), H = arnoldi(Zs, deg);
  // column scale of a pole: its distance to the nearest sample
  const d = poles.map(p => { let m = 1e300; for (const z of Z) m = Math.min(m, Math.hypot(z[0] - p[0], z[1] - p[1])); return m; });
  const nf = deg + 1 + poles.length, m = Z.length, cols = [];
  for (let k = 0; k < 2 * nf; k++) cols.push(new Float64Array(m));
  for (let s = 0; s < m; s++) {
    const q = arnoldiAt(H, Zs[s][0], Zs[s][1]);
    for (let k = 0; k <= deg; k++) { cols[2 * k][s] = q[2 * k]; cols[2 * k + 1][s] = -q[2 * k + 1]; }
    for (let j = 0; j < poles.length; j++) {
      const ex = Z[s][0] - poles[j][0], ey = Z[s][1] - poles[j][1], e = (ex * ex + ey * ey) / d[j], k = deg + 1 + j;
      cols[2 * k][s] = ex / e; cols[2 * k + 1][s] = ey / e;      // -Im(d/(z-p)) = +d*ey/|z-p|^2
    }
  }
  const used = cols.filter((c, i) => i !== 1), b = Float64Array.from(h);                 // Im of the constant term does nothing
  if (weight) Z.forEach((p, s) => { const w = weight(p); for (const c of used) c[s] *= w; b[s] *= w; });
  const x = lstsq(used, b);
  const c = []; let t = 0; for (let k = 0; k < nf; k++) { const a = x[t++], b = k === 0 ? 0 : x[t++]; c.push([a, b]); }
  const g = (px, py) => {
    const q = arnoldiAt(H, (px - centre[0]) / scale, (py - centre[1]) / scale); let r = 0, im = 0;
    for (let k = 0; k <= deg; k++) { r += c[k][0] * q[2 * k] - c[k][1] * q[2 * k + 1]; im += c[k][0] * q[2 * k + 1] + c[k][1] * q[2 * k]; }
    for (let j = 0; j < poles.length; j++) {
      const ex = px - poles[j][0], ey = py - poles[j][1], e = (ex * ex + ey * ey) / d[j], k = deg + 1 + j, wr = ex / e, wi = -ey / e;
      r += c[k][0] * wr - c[k][1] * wi; im += c[k][0] * wi + c[k][1] * wr;
    }
    return [r, im];
  };
  return { g, rows: m, unknowns: used.length, deg, npoles: poles.length };
}

// ---------- conformal map of a region to the unit disk with f(z0) = 0 and f'(z0) > 0 ----------
function conformalMap(Z, z0, opts) {
  const fit = fitReal(Z, Z.map(p => -Math.log(Math.hypot(p[0] - z0[0], p[1] - z0[1]))), opts);
  const at0 = fit.g(z0[0], z0[1])[1];
  const f = (x, y) => { const g = fit.g(x, y), e = Math.exp(g[0]), c = Math.cos(g[1] - at0) * e, s = Math.sin(g[1] - at0) * e, dx = x - z0[0], dy = y - z0[1]; return [dx * c - dy * s, dx * s + dy * c]; };
  return { f, fit };
}

// ---------- AAA ----------
// smallest right singular vector of the complex matrix with columns C (each {r,i}): QR (modified Gram-Schmidt, twice),
// then inverse iteration on R
function smallestVector(C) {
  const n = C.length, M = C[0].r.length, Q = [], R = [];
  for (let j = 0; j < n; j++) R.push({ r: new Float64Array(n), i: new Float64Array(n) });
  for (let j = 0; j < n; j++) {
    const r = Float64Array.from(C[j].r), im = Float64Array.from(C[j].i);
    for (let pass = 0; pass < 2; pass++) for (let k = 0; k < j; k++) {
      let a = 0, b = 0; const q = Q[k]; for (let s = 0; s < M; s++) { a += q.r[s] * r[s] + q.i[s] * im[s]; b += q.r[s] * im[s] - q.i[s] * r[s]; }
      for (let s = 0; s < M; s++) { r[s] -= a * q.r[s] - b * q.i[s]; im[s] -= a * q.i[s] + b * q.r[s]; }
      R[k].r[j] += a; R[k].i[j] += b;
    }
    let nn = 0; for (let s = 0; s < M; s++) nn += r[s] * r[s] + im[s] * im[s]; nn = Math.sqrt(nn) || 1e-300;
    for (let s = 0; s < M; s++) { r[s] /= nn; im[s] /= nn; }
    R[j].r[j] = nn; Q.push({ r, i: im });
  }
  let vr = new Float64Array(n).fill(1), vi = new Float64Array(n);
  for (let it = 0; it < 8; it++) {
    // solve R^H y = v (forward), then R x = y (back)
    const yr = new Float64Array(n), yi = new Float64Array(n);
    for (let k = 0; k < n; k++) { let a = vr[k], b = vi[k]; for (let j = 0; j < k; j++) { a -= R[j].r[k] * yr[j] + R[j].i[k] * yi[j]; b -= R[j].r[k] * yi[j] - R[j].i[k] * yr[j]; } yr[k] = a / R[k].r[k]; yi[k] = b / R[k].r[k]; }
    for (let k = n - 1; k >= 0; k--) { let a = yr[k], b = yi[k]; for (let j = k + 1; j < n; j++) { a -= R[k].r[j] * vr[j] - R[k].i[j] * vi[j]; b -= R[k].r[j] * vi[j] + R[k].i[j] * vr[j]; } vr[k] = a / R[k].r[k]; vi[k] = b / R[k].r[k]; }
    let nn = 0; for (let k = 0; k < n; k++) nn += vr[k] ** 2 + vi[k] ** 2; nn = Math.sqrt(nn);
    for (let k = 0; k < n; k++) { vr[k] /= nn; vi[k] /= nn; }
  }
  return { r: vr, i: vi };
}
// F ~ r(Z), barycentric form. tol is relative to max |F|
function aaa(Z, F, tol = 1e-8, mmax = 120) {
  const M = Z.length, sup = [], used = new Uint8Array(M), mean = [0, 0];
  for (const f of F) { mean[0] += f[0] / M; mean[1] += f[1] / M; }
  const Rv = F.map(() => mean.slice()); let fmax = 0; for (const f of F) fmax = Math.max(fmax, Math.hypot(...f));
  let w = null, err = Infinity; const C = [];
  while (sup.length < mmax) {
    let jm = -1, e = -1; for (let s = 0; s < M; s++) if (!used[s]) { const d = Math.hypot(F[s][0] - Rv[s][0], F[s][1] - Rv[s][1]); if (d > e) { e = d; jm = s; } }
    used[jm] = 1; sup.push(jm);
    const Cr = new Float64Array(M), Ci = new Float64Array(M);              // new Cauchy column 1/(Z - z_j)
    for (let s = 0; s < M; s++) { const a = Z[s][0] - Z[jm][0], b = Z[s][1] - Z[jm][1], q = a * a + b * b; if (q) { Cr[s] = a / q; Ci[s] = -b / q; } }
    C.push({ r: Cr, i: Ci });
    const L = C.map((c, k) => {
      const j = sup[k], r = new Float64Array(M), im = new Float64Array(M);
      for (let s = 0; s < M; s++) if (!used[s]) { const a = F[s][0] - F[j][0], b = F[s][1] - F[j][1]; r[s] = a * c.r[s] - b * c.i[s]; im[s] = a * c.i[s] + b * c.r[s]; }
      return { r, i: im };
    });
    w = smallestVector(L);
    err = 0;
    for (let s = 0; s < M; s++) {
      if (used[s]) { Rv[s] = F[s].slice(); continue; }
      let nr = 0, ni = 0, dr = 0, di = 0;
      for (let k = 0; k < sup.length; k++) {
        const a = w.r[k] * C[k].r[s] - w.i[k] * C[k].i[s], b = w.r[k] * C[k].i[s] + w.i[k] * C[k].r[s], f = F[sup[k]];
        dr += a; di += b; nr += a * f[0] - b * f[1]; ni += a * f[1] + b * f[0];
      }
      const q = dr * dr + di * di; Rv[s] = [(nr * dr + ni * di) / q, (ni * dr - nr * di) / q];
      err = Math.max(err, Math.hypot(Rv[s][0] - F[s][0], Rv[s][1] - F[s][1]));
    }
    if (err <= tol * fmax) break;
  }
  const z = sup.map(j => Z[j]), f = sup.map(j => F[j]), m = sup.length;
  // value and derivative, flat arrays for speed
  const zr = Float64Array.from(z, p => p[0]), zi = Float64Array.from(z, p => p[1]), wr = w.r, wi = w.i,
    fr = Float64Array.from(f, p => p[0]), fi = Float64Array.from(f, p => p[1]);
  const evalInto = (x, y, out) => {           // out = [r, i, dr, di]
    let nr = 0, ni = 0, dr = 0, di = 0, n2r = 0, n2i = 0, d2r = 0, d2i = 0;
    for (let k = 0; k < m; k++) {
      let a = x - zr[k], b = y - zi[k]; let q = a * a + b * b; if (q < 1e-28) { a = 1e-14; b = 0; q = 1e-28; }
      const cr = a / q, ci = -b / q, ar = wr[k] * cr - wi[k] * ci, ai = wr[k] * ci + wi[k] * cr, br = ar * cr - ai * ci, bi = ar * ci + ai * cr,
        pr = ar * fr[k] - ai * fi[k], pi = ar * fi[k] + ai * fr[k];
      dr += ar; di += ai; nr += pr; ni += pi; d2r -= br; d2i -= bi; n2r -= br * fr[k] - bi * fi[k]; n2i -= br * fi[k] + bi * fr[k];
    }
    const q = dr * dr + di * di, vr = (nr * dr + ni * di) / q, vi = (ni * dr - nr * di) / q;
    const er = n2r - (vr * d2r - vi * d2i), ei = n2i - (vr * d2i + vi * d2r);
    out[0] = vr; out[1] = vi; out[2] = (er * dr + ei * di) / q; out[3] = (ei * dr - er * di) / q; return out;
  };
  return { m, z, f, w, err, evalInto, f32: { zr, zi, wr, wi, fr, fi } };
}
// poles = zeros of sum w_k/(z - z_k), found all at once by Aberth-Ehrlich iteration
function aaaPoles(r) {
  const { zr, zi, wr, wi } = r.f32, m = zr.length, n = m - 1;
  let cx = 0, cy = 0; for (let k = 0; k < m; k++) { cx += zr[k] / m; cy += zi[k] / m; }
  const P = []; for (let k = 0; k < n; k++) { const j = k + (k >= m / 2 ? 1 : 0), dx = zr[j] - cx, dy = zi[j] - cy; P.push([cx + 1.1 * dx + 0.01 * Math.cos(k), cy + 1.1 * dy + 0.01 * Math.sin(k)]); }
  for (let it = 0; it < 500; it++) {
    let worst = 0;
    for (let i = 0; i < n; i++) {
      const [x, y] = P[i]; let dr = 0, di = 0, er = 0, ei = 0, sr = 0, si = 0;
      for (let k = 0; k < m; k++) {
        const a = x - zr[k], b = y - zi[k], q = a * a + b * b || 1e-300, cr = a / q, ci = -b / q, ar = wr[k] * cr - wi[k] * ci, ai = wr[k] * ci + wi[k] * cr;
        dr += ar; di += ai; er -= ar * cr - ai * ci; ei -= ar * ci + ai * cr; sr += cr; si += ci;
      }
      const q = dr * dr + di * di || 1e-300; let lr = (er * dr + ei * di) / q + sr, li = (ei * dr - er * di) / q + si;   // p'/p
      for (let j = 0; j < n; j++) if (j !== i) { const a = x - P[j][0], b = y - P[j][1], qq = a * a + b * b || 1e-300; lr -= a / qq; li += b / qq; }
      const ql = lr * lr + li * li || 1e-300, sx = lr / ql, sy = -li / ql;
      P[i] = [x - sx, y - sy]; worst = Math.max(worst, Math.hypot(sx, sy) / (1 + Math.hypot(x, y)));
    }
    if (worst < 1e-13) break;
  }
  return P;
}

// ---------- outlines made of cubic Beziers; corners are joints where the direction jumps ----------
// pieces: [[p0,c1,c2,p3], ...] joined end to end and closed; corners: indices of the joints (0 = start of piece 0) that are sharp
function bezier(b, t) { const u = 1 - t, a = u * u * u, c = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t; return [a * b[0][0] + c * b[1][0] + d * b[2][0] + e * b[3][0], a * b[0][1] + c * b[1][1] + d * b[2][1] + e * b[3][1]]; }
function outlineOf(pieces, corners) {
  const n = pieces.length, K = 400;
  // chains run from corner to corner
  const starts = corners.length ? corners : [0];
  const chains = starts.map((s, i) => { const e = i + 1 < starts.length ? starts[i + 1] : starts[0] + n, list = []; for (let k = s; k < e; k++) list.push(pieces[k % n]); return list; });
  const table = chains.map(list => {
    const L = [0]; let prev = bezier(list[0], 0);
    list.forEach(b => { for (let k = 1; k <= K; k++) { const p = bezier(b, k / K); L.push(L[L.length - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1])); prev = p; } });
    return { list, L, len: L[L.length - 1] };
  });
  const at = (c, s) => {          // point of chain c at arc length s
    const t = table[c], L = t.L; let lo = 0, hi = L.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; }
    const frac = (s - L[lo]) / (L[hi] - L[lo] || 1), pos = (lo + frac) / K, i = Math.min(t.list.length - 1, Math.floor(pos));
    return bezier(t.list[i], Math.max(0, Math.min(1, pos - i)));
  };
  const poly = []; table.forEach((t, c) => { const m = Math.ceil(t.len * 600); for (let k = 0; k < m; k++) poly.push(at(c, t.len * k / m)); });
  return { chains: table, at, poly, smooth: !corners.length, length: table.reduce((a, t) => a + t.len, 0) };
}
function inside(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
// sample points: evenly spread, plus the same exponential clustering at corners as the poles
function samples(shape, perLength, npole, offset = 0, sigma = 4) {
  const Z = [];
  shape.chains.forEach((t, c) => {
    const m = Math.max(12, Math.ceil(t.len * perLength)), S = [];
    for (let k = 0; k < m; k++) S.push(t.len * (k + 0.5 + offset) / m);
    if (!shape.smooth && npole) for (let j = 0; j <= 3 * npole; j++) {
      const d = 0.5 * t.len * Math.exp(-sigma * (Math.sqrt(npole) - Math.sqrt((j + offset) / 3)));
      if (d > 0) S.push(d, t.len - d);
    }
    S.sort((a, b) => a - b);
    for (const s of S) if (s > 1e-13 && s < t.len - 1e-13) Z.push(shape.at(c, s));
  });
  return Z;
}
// lightning poles outside each corner, along the outward bisector
function cornerPoles(shape, npole, L = 0.5, sigma = 4) {
  const P = [];
  if (shape.smooth) return P;
  shape.chains.forEach((t, c) => {
    const prev = (c + shape.chains.length - 1) % shape.chains.length, w = shape.at(c, 0), h = 1e-5;
    const a = shape.at(c, h), b = shape.at(prev, shape.chains[prev].len - h);
    const u = [(a[0] - w[0]) / h, (a[1] - w[1]) / h], v = [(b[0] - w[0]) / h, (b[1] - w[1]) / h];
    let ex = u[0] + v[0], ey = u[1] + v[1], n = Math.hypot(ex, ey);
    if (n < 1e-6) { ex = -u[1]; ey = u[0]; n = 1; }
    ex /= n; ey /= n;
    if (inside(shape.poly, w[0] + 2e-4 * ex, w[1] + 2e-4 * ey)) { ex = -ex; ey = -ey; }
    for (let j = 1; j <= npole; j++) {
      const d = L * Math.exp(-sigma * (Math.sqrt(npole) - Math.sqrt(j))), p = [w[0] + d * ex, w[1] + d * ey];
      if (!inside(shape.poly, p[0], p[1])) P.push(p);
    }
  });
  return P;
}
// largest |log|f|| at boundary points the fit never saw
function boundaryError(shape, f, npole) {
  let worst = 0, where = null;
  for (const p of samples(shape, 997, npole ? npole + 7 : 0, 0.29)) { const v = f(p[0], p[1]), e = Math.abs(Math.log(Math.hypot(v[0], v[1]))); if (e > worst) { worst = e; where = p; } }
  return { worst, where };
}

module.exports = { lstsq, arnoldi, arnoldiAt, fitReal, conformalMap, aaa, aaaPoles, bezier, outlineOf, inside, samples, cornerPoles, boundaryError };

// ====================================================================================================================
if (require.main === module) {
  const app = require('./app.js');
  console.log('Test 1: the unit disc with f(0.6+0.2i)=0 (exact answer: a Moebius map)');
  const z0 = [0.6, 0.2], exact = (x, y) => { const nr = x - z0[0], ni = y - z0[1], dr = 1 - (z0[0] * x + z0[1] * y), di = -(z0[0] * y - z0[1] * x), q = dr * dr + di * di; return [(nr * dr + ni * di) / q, (ni * dr - nr * di) / q]; };
  for (const deg of [20, 30, 45, 60]) {
    const Z = Array.from({ length: 6 * deg }, (_, k) => [Math.cos(2 * Math.PI * k / (6 * deg)), Math.sin(2 * Math.PI * k / (6 * deg))]);
    const t = process.hrtime.bigint(), m = conformalMap(Z, z0, { deg }), ms = Number(process.hrtime.bigint() - t) / 1e6;
    let worst = 0; for (let k = 0; k < 2000; k++) { const r = Math.sqrt((k + 0.5) / 2000), a = k * 2.3999632, x = r * Math.cos(a), y = r * Math.sin(a), u = m.f(x, y), v = exact(x, y); worst = Math.max(worst, Math.hypot(u[0] - v[0], u[1] - v[1])); }
    for (let k = 0; k < 2000; k++) { const a = (k + 0.37) * Math.PI / 1000, x = Math.cos(a), y = Math.sin(a), u = m.f(x, y), v = exact(x, y); worst = Math.max(worst, Math.hypot(u[0] - v[0], u[1] - v[1])); }
    console.log(`  degree ${deg}: unknowns ${m.fit.unknowns}, rows ${m.fit.rows}, largest |f - exact| ${worst.toExponential(2)}, ${ms.toFixed(1)} ms`);
  }
  console.log('Test 2: our disc triangle (8,2,4): map to the flat triangle, Re F = 1 on BC, against spdF with SPD_CO.sq1');
  const t = app.spdTri('sq1');
  for (const terms of [5, 7, 10, 14]) {
    const start = process.hrtime.bigint(), c = app.fitSeries(t, terms), ms = Number(process.hrtime.bigint() - start) / 1e6;
    let inner = 0;
    for (const [x, y] of app.triPoints(t, 3000)) { const a = app.spdF(t, x, y, [0, 0, 0, 0]); const b = app.series(t, c, x, y); inner = Math.max(inner, Math.hypot(a[0] - b[0], a[1] - b[1])); }
    console.log(`  ${terms} terms: error on BC (fresh points) ${app.bcError(t, (x, y) => app.series(t, c, x, y)).toExponential(2)}, largest |F - spdF| inside ${inner.toExponential(2)}, ${ms.toFixed(1)} ms`);
  }
  console.log(`  spdF itself (7 stored numbers): error on BC ${app.bcError(t, (x, y) => app.spdF(t, x, y, [0, 0, 0, 0])).toExponential(2)}`);
}
