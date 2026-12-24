// way B: the same problem (u harmonic, u = -log|z - z0| on the outline) by averaging on a grid, coarse to fine.
// Where a grid line crosses the outline between two points, the true distance to the crossing is used (Shortley and Weller 1938,
// the usual textbook stencil; written from memory, not from a paper read here). Over-relaxation (SOR) on each grid, started from
// the coarser one. The conjugate v comes from integrating the Cauchy-Riemann equations outwards from z0.
'use strict';
const ms = t => Number(process.hrtime.bigint() - t) / 1e6;
function crossings(poly, along, value) {      // coordinates along the other axis where the outline crosses the line axis = value
  const o = along, a = 1 - along, xs = [];
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const p = poly[i], q = poly[j]; if ((p[a] > value) !== (q[a] > value)) xs.push(p[o] + (q[o] - p[o]) * (value - p[a]) / (q[a] - p[a])); }
  return xs.sort((x, y) => x - y);
}
function level(shape, h, coarse, box) {
  const [x0, y0, x1, y1] = box, nx = Math.ceil((x1 - x0) / h) + 7, ny = Math.ceil((y1 - y0) / h) + 7, ox = x0 - 3 * h, oy = y0 - 3 * h;
  const g = (x, y) => -Math.log(Math.hypot(x - shape.z0[0], y - shape.z0[1]));
  const rows = Array.from({ length: ny }, (_, j) => crossings(shape.poly, 0, oy + j * h + 1e-9)), cols = Array.from({ length: nx }, (_, i) => crossings(shape.poly, 1, ox + i * h + 1e-9));
  const inn = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) { const xs = rows[j]; for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil((xs[k] - ox) / h)); i <= Math.min(nx - 1, Math.floor((xs[k + 1] - ox) / h)); i++) inn[j * nx + i] = 1; }
  // distance from a node to the outline in one of the four directions (at most h)
  const cut = (list, c, dir) => { let best = h; for (const v of list) { const d = (v - c) * dir; if (d > 0 && d < best) best = d; } return best; };
  const u = new Float64Array(nx * ny), ids = [], nb = [], wt = [], rhs = [], off = [-1, 1, -nx, nx], arms = [];
  if (coarse) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) u[j * nx + i] = coarse.value(ox + i * h, oy + j * h);
  for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const k = j * nx + i; if (!inn[k]) continue;
    const x = ox + i * h, y = oy + j * h, d = [0, 0, 0, 0], bnd = [null, null, null, null];
    for (let q = 0; q < 4; q++) {
      const dir = q % 2 ? 1 : -1, hor = q < 2;
      if (inn[k + off[q]]) d[q] = h;
      else { d[q] = Math.max(cut(hor ? rows[j] : cols[i], hor ? x : y, dir), 1e-6 * h); bnd[q] = g(x + (hor ? dir * d[q] : 0), y + (hor ? 0 : dir * d[q])); }
    }
    const c = [2 / (d[0] * (d[0] + d[1])), 2 / (d[1] * (d[0] + d[1])), 2 / (d[2] * (d[2] + d[3])), 2 / (d[3] * (d[2] + d[3]))], diag = 2 / (d[0] * d[1]) + 2 / (d[2] * d[3]);
    let r = 0; ids.push(k); arms.push({ d, bnd });
    for (let q = 0; q < 4; q++) { if (bnd[q] === null) { nb.push(k + off[q]); wt.push(c[q] / diag); } else { nb.push(k); wt.push(0); r += c[q] / diag * bnd[q]; } }
    rhs.push(r);
  }
  const I = Int32Array.from(ids), NB = Int32Array.from(nb), W = Float64Array.from(wt), R = Float64Array.from(rhs);
  const omega = 2 / (1 + Math.sin(Math.PI * h / Math.max(x1 - x0, y1 - y0)));
  let it = 0;
  for (; it < 20000; it++) {
    let worst = 0;
    for (let n = 0, m = 0; n < I.length; n++, m += 4) {
      const k = I[n], d = R[n] + W[m] * u[NB[m]] + W[m + 1] * u[NB[m + 1]] + W[m + 2] * u[NB[m + 2]] + W[m + 3] * u[NB[m + 3]] - u[k];
      u[k] += omega * d; if (d > worst) worst = d; else if (-d > worst) worst = -d;
    }
    if (worst < 1e-8) break;
  }
  // continue u a few nodes beyond the outline (from the boundary value and the node behind), so the interpolation has neighbours
  const known = Uint8Array.from(inn), sum = new Float64Array(nx * ny), num = new Float64Array(nx * ny);
  arms.forEach((a, n) => {
    const k = I[n];
    for (let q = 0; q < 4; q++) if (a.bnd[q] !== null) {
      const t = a.d[q] / h, back = k - off[q], out = k + off[q];
      const v = t > .25 || !inn[back] ? u[k] + (a.bnd[q] - u[k]) / Math.max(t, .25) : u[back] + (a.bnd[q] - u[back]) / (1 + t) * 2;
      sum[out] += v; num[out]++;
    }
  });
  for (let k = 0; k < u.length; k++) if (num[k]) { u[k] = sum[k] / num[k]; known[k] = 1; }
  for (let pass = 0; pass < 3; pass++) {
    const add = [];
    for (let j = 2; j < ny - 2; j++) for (let i = 2; i < nx - 2; i++) {
      const k = j * nx + i; if (known[k]) continue;
      let s = 0, m = 0; for (const o of off) if (known[k + o] && known[k + 2 * o]) { s += 2 * u[k + o] - u[k + 2 * o]; m++; }
      if (m) add.push(k, s / m);
    }
    for (let a = 0; a < add.length; a += 2) { u[add[a]] = add[a + 1]; known[add[a]] = 1; }
  }
  return { nx, ny, ox, oy, h, u, inn, known, nodes: I.length, iterations: it,
    value: (x, y) => { const fx = (x - ox) / h, fy = (y - oy) / h, i = Math.max(0, Math.min(nx - 2, Math.floor(fx))), j = Math.max(0, Math.min(ny - 2, Math.floor(fy))), a = fx - i, b = fy - j, k = j * nx + i; return (u[k] * (1 - a) + u[k + 1] * a) * (1 - b) + (u[k + nx] * (1 - a) + u[k + nx + 1] * a) * b; } };
}
function conjugate(L, z0) {
  const { nx, ny, h, u, inn, known, ox, oy } = L, v = new Float64Array(nx * ny), have = new Uint8Array(nx * ny);
  const ux = k => (u[k + 1] - u[k - 1]) / (2 * h), uy = k => (u[k + nx] - u[k - nx]) / (2 * h);
  const start = Math.round((z0[1] - oy) / h) * nx + Math.round((z0[0] - ox) / h), queue = [start]; have[start] = 1;
  const grow = (allowed) => {
    for (let at = 0; at < queue.length; at++) {
      const k = queue[at];
      for (const [o, dv] of [[1, m => -(uy(k) + uy(m)) / 2 * h], [-1, m => (uy(k) + uy(m)) / 2 * h], [nx, m => (ux(k) + ux(m)) / 2 * h], [-nx, m => -(ux(k) + ux(m)) / 2 * h]]) {
        const m = k + o; if (have[m] || !allowed[m]) continue;
        const i = m % nx, j = (m / nx) | 0; if (i < 1 || j < 1 || i > nx - 2 || j > ny - 2) continue;
        v[m] = v[k] + dv(m); have[m] = 1; queue.push(m);
      }
    }
  };
  grow(inn); grow(known);
  // the paths of that walk need not agree, which shows as a tear; so v is then fitted to ALL the edges at once (least squares,
  // by over-relaxation again, started from the walk)
  const E = [[1, m => -(uy(m - 1) + uy(m)) / 2 * h], [-1, m => (uy(m + 1) + uy(m)) / 2 * h], [nx, m => (ux(m - nx) + ux(m)) / 2 * h], [-nx, m => -(ux(m + nx) + ux(m)) / 2 * h]];
  const list = [], from = [0], nbs = [], dvs = [];
  for (const k of queue) {
    if (!inn[k]) continue;
    for (const [o, dv] of E) { const m = k - o; if (have[m] && inn[m]) { nbs.push(m); dvs.push(dv(k)); } }
    list.push(k); from.push(nbs.length);
  }
  const L0 = Int32Array.from(list), F0 = Int32Array.from(from), N0 = Int32Array.from(nbs), D0 = Float64Array.from(dvs), omega = 2 / (1 + Math.sin(Math.PI / Math.max(nx, ny)));
  for (let it = 0; it < 4000; it++) {
    let worst = 0;
    for (let n = 0; n < L0.length; n++) {
      const a = F0[n], b = F0[n + 1]; if (a === b) continue;
      let sum = 0; for (let j = a; j < b; j++) sum += v[N0[j]] + D0[j];
      const k = L0[n], d = sum / (b - a) - v[k]; v[k] += omega * d; if (Math.abs(d) > worst) worst = Math.abs(d);
    }
    if (worst < 1e-8) break;
  }
  // then the nodes outside again from their inside neighbours
  for (const k of queue) if (!inn[k]) for (const [o, dv] of E) { const m = k - o; if (have[m] && inn[m]) { v[k] = v[m] + dv(k); break; } }
  // beyond that: continue linearly
  for (let pass = 0; pass < 3; pass++) {
    const add = [];
    for (let j = 2; j < ny - 2; j++) for (let i = 2; i < nx - 2; i++) {
      const k = j * nx + i; if (have[k]) continue;
      let s = 0, m = 0; for (const o of [-1, 1, -nx, nx]) if (have[k + o] && have[k + 2 * o]) { s += 2 * v[k + o] - v[k + 2 * o]; m++; }
      if (m) add.push(k, s / m);
    }
    for (let a = 0; a < add.length; a += 2) { v[add[a]] = add[a + 1]; have[add[a]] = 1; }
  }
  return v;
}
// n: grid points across the larger side of the outline's box, on the finest grid
function gridMap(shape, n) {
  const t = process.hrtime.bigint();
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of shape.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const size = Math.max(x1 - x0, y1 - y0), box = [x0, y0, x1, y1]; let L = null, iterations = [];
  const sizes = []; for (let m = n; m >= 48; m >>= 1) sizes.unshift(m);
  for (const m of sizes) { L = level(shape, size / m, L, box); iterations.push(`${m}:${L.iterations}`); }
  const tSolve = ms(t), v = conjugate(L, shape.z0), { nx, ny, ox, oy, h, u } = L;
  // smooth (Catmull-Rom) reading of u and v, with derivatives
  const read = (x, y, out) => {
    const fx = (x - ox) / h, fy = (y - oy) / h, i = Math.max(1, Math.min(nx - 3, Math.floor(fx))), j = Math.max(1, Math.min(ny - 3, Math.floor(fy))), a = fx - i, b = fy - j;
    const w = t => [((2 - t) * t - 1) * t / 2, ((3 * t - 5) * t * t + 2) / 2, ((4 - 3 * t) * t + 1) * t / 2, (t - 1) * t * t / 2], dw = t => [(-3 * t * t + 4 * t - 1) / 2, (9 * t * t - 10 * t) / 2, (-9 * t * t + 8 * t + 1) / 2, (3 * t * t - 2 * t) / 2];
    const wx = w(a), wy = w(b), dx = dw(a), dy = dw(b);
    let U = 0, Ux = 0, Uy = 0, V = 0, Vx = 0, Vy = 0;
    for (let q = 0; q < 4; q++) {
      let r = 0, rd = 0, s = 0, sd = 0; const k = (j + q - 1) * nx + i - 1;
      for (let p = 0; p < 4; p++) { r += wx[p] * u[k + p]; rd += dx[p] * u[k + p]; s += wx[p] * v[k + p]; sd += dx[p] * v[k + p]; }
      U += wy[q] * r; Ux += wy[q] * rd; Uy += dy[q] * r; V += wy[q] * s; Vx += wy[q] * sd; Vy += dy[q] * s;
    }
    out[0] = U; out[1] = V; out[2] = Ux / h; out[3] = Uy / h; out[4] = Vx / h; out[5] = Vy / h;
  };
  const buf = new Float64Array(6); read(shape.z0[0], shape.z0[1], buf); const at0 = buf[1], z0 = shape.z0;
  // f = (z - z0) e^(u + iv); out = [f, df/dz] with df/dz = (f_x - i f_y)/2
  const map = (x, y, out) => {
    read(x, y, buf);
    const e = Math.exp(buf[0]), c = Math.cos(buf[1] - at0) * e, s = Math.sin(buf[1] - at0) * e, dx = x - z0[0], dy = y - z0[1], fr = dx * c - dy * s, fi = dx * s + dy * c;
    const xr = c + fr * buf[2] - fi * buf[4], xi = s + fr * buf[4] + fi * buf[2], yr = -s + fr * buf[3] - fi * buf[5], yi = c + fr * buf[5] + fi * buf[3];
    out[0] = fr; out[1] = fi; out[2] = (xr + yi) / 2; out[3] = (xi - yr) / 2; return out;
  };
  const o = [0, 0, 0, 0];
  return { ms: ms(t), solveMs: tSolve, nodes: L.nodes, iterations: iterations.join(' '), map, f: (x, y) => { map(x, y, o); return [o[0], o[1]]; } };
}
module.exports = { gridMap };
