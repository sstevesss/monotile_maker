// pixel -> map -> disc point -> the app's fold and series -> flat lattice -> the Cats tile picture, filtered by the footprint
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), app = require('./app.js'), { inside } = require('./solver.js'), { writePng } = require('./png.js');
if (!fs.existsSync('/tmp/lightning/tile.json')) execFileSync('node', [path.join(__dirname, 'tile.js')], { stdio: 'inherit' });
const T = JSON.parse(fs.readFileSync('/tmp/lightning/tile.json')), raw = fs.readFileSync('/tmp/lightning/tile.rgba');
const tri = app.arrangement(T.tri.p, T.tri.q, T.tri.r, T.tri.pf); tri.c = T.tri.c;
// mip levels of the tile picture
const mips = [{ w: T.w, h: T.h, d: raw }];
while (mips[mips.length - 1].w > 4) {
  const a = mips[mips.length - 1], w = a.w >> 1, h = a.h >> 1, d = Buffer.alloc(4 * w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) { const i = 4 * (2 * y * a.w + 2 * x) + c; d[4 * (y * w + x) + c] = (a.d[i] + a.d[i + 4] + a.d[i + 4 * a.w] + a.d[i + 4 * a.w + 4] + 2) >> 2; }
  mips.push({ w, h, d });
}
function bilinear(m, u, v, out, k) {
  const x = u * m.w - .5, y = v * m.h - .5, xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
  const x0 = ((xi % m.w) + m.w) % m.w, x1 = (x0 + 1) % m.w, y0 = ((yi % m.h) + m.h) % m.h, y1 = (y0 + 1) % m.h;
  const a = 4 * (y0 * m.w + x0), b = 4 * (y0 * m.w + x1), c = 4 * (y1 * m.w + x0), d = 4 * (y1 * m.w + x1);
  for (let j = 0; j < 3; j++) out[j] += k * ((m.d[a + j] * (1 - fx) + m.d[b + j] * fx) * (1 - fy) + (m.d[c + j] * (1 - fx) + m.d[d + j] * fx) * fy);
}
// which pixels are inside the outline (scanline)
function maskOf(shape, view) {
  const { W, H, cx, cy, s } = view, m = new Uint8Array(W * H), P = shape.poly;
  for (let py = 0; py < H; py++) {
    const y = cy - (py + .5 - H / 2) / s, xs = [];
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y)) xs.push((b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]); }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const from = Math.max(0, Math.ceil((xs[k] - cx) * s + W / 2 - .5)), to = Math.min(W - 1, Math.floor((xs[k + 1] - cx) * s + W / 2 - .5));
      for (let px = from; px <= to; px++) m[py * W + px] = 1;
    }
  }
  return m;
}
const fit = (shape, W = 1600, H = 1000) => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of shape.poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { W, H, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, s: Math.min(W / (x1 - x0), H / (y1 - y0)) * .96 };
};
// map(x, y, out) gives out = [wr, wi, dw/dz real, dw/dz imag]; or cache (4 numbers a pixel) to skip the map
// rim: how close to the circle a point may come. The app's own SPD_RIM (0.995) would freeze everything in thin parts
function render(map, mask, view, stats, cache, rim = 1 - 1e-9) {
  const { W, H, cx, cy, s } = view, img = new Uint8ClampedArray(4 * W * H), o = [0, 0, 0, 0], F = [0, 0, 0, 0], col = [0, 0, 0];
  const su = T.w / T.LW, sv = T.h / T.LH, Cc = T.Cc;
  let maxN = 0, notDone = 0, held = 0, count = 0, past = 0;
  for (let py = 0; py < H; py++) {
    const y = cy - (py + .5 - H / 2) / s;
    for (let px = 0; px < W; px++) {
      const i = py * W + px, at = 4 * i;
      if (!mask[i]) { img[at] = 251; img[at + 1] = 248; img[at + 2] = 240; img[at + 3] = 255; continue; }
      count++;
      if (cache) { o[0] = cache[4 * i]; o[1] = cache[4 * i + 1]; o[2] = cache[4 * i + 2]; o[3] = cache[4 * i + 3]; }
      else map(cx + (px + .5 - W / 2) / s, y, o);
      let zx = o[0], zy = o[1]; const r = Math.hypot(zx, zy); if (r > app.SPD_RIM) past++; if (r > rim) { zx *= rim / r; zy *= rim / r; held++; }
      const a = o[2] / s, b = o[3] / s, J = [a, b, b, -a];           // dw/dpx = w'/s, dw/dpy = -i w'/s
      const f = app.spdFold(tri, zx, zy, J, false); if (f.n > maxN) maxN = f.n; if (!f.ok) notDone++;
      const Tm = f.Tm; app.spdF(tri, f.wx, f.wy, F);
      const X = Tm[0] * F[0] + Tm[1] * F[1] + f.Tt[0], Y = Tm[2] * F[0] + Tm[3] * F[1] + f.Tt[1], U = T.J0[0] + Cc[0] * X + Cc[1] * Y, V = T.J0[1] + Cc[2] * X + Cc[3] * Y;
      // derivative of (U, V) by pixel
      const m0 = F[2] * J[0] - F[3] * J[2], m1 = F[2] * J[1] - F[3] * J[3], m2 = F[3] * J[0] + F[2] * J[2], m3 = F[3] * J[1] + F[2] * J[3];
      const n0 = Tm[0] * m0 + Tm[1] * m2, n1 = Tm[0] * m1 + Tm[1] * m3, n2 = Tm[2] * m0 + Tm[3] * m2, n3 = Tm[2] * m1 + Tm[3] * m3;
      const gux = (Cc[0] * n0 + Cc[1] * n2) * su, guy = (Cc[0] * n1 + Cc[1] * n3) * su, gvx = (Cc[2] * n0 + Cc[3] * n2) * sv, gvy = (Cc[2] * n1 + Cc[3] * n3) * sv;
      const lod = Math.min(mips.length - 1, Math.max(0, .5 * Math.log2(Math.max(gux * gux + gvx * gvx, guy * guy + gvy * gvy)))), l0 = Math.floor(lod), t = lod - l0;
      const u = U / T.LW, v = V / T.LH;
      col[0] = col[1] = col[2] = 0; bilinear(mips[l0], u, v, col, 1 - t); if (t > 0) bilinear(mips[l0 + 1], u, v, col, t);
      img[at] = col[0]; img[at + 1] = col[1]; img[at + 2] = col[2]; img[at + 3] = 255;
    }
  }
  if (stats) Object.assign(stats, { maxN, notDone, held, count, past });
  return img;
}
// several 1600 x 1000 renders side by side, each brought down to half size, with the outline drawn over
function sheet(file, shape, panels) {
  const w = 800, h = 500, gap = 12, out = new Uint8ClampedArray(4 * (panels.length * (w + gap) - gap) * h).fill(255), OW = panels.length * (w + gap) - gap;
  panels.forEach(({ img, view }, k) => {
    const x0 = k * (w + gap);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) { const i = 4 * (2 * y * view.W + 2 * x) + c; out[4 * (y * OW + x0 + x) + c] = (img[i] + img[i + 4] + img[i + 4 * view.W] + img[i + 4 * view.W + 4]) / 4; }
    for (const [px, py] of shape.poly) {
      const x = Math.round(((px - view.cx) * view.s + view.W / 2) / 2), y = Math.round((view.H / 2 - (py - view.cy) * view.s) / 2);
      if (x >= 0 && x < w && y >= 0 && y < h) out.set([40, 30, 30], 4 * (y * OW + x0 + x));
    }
  });
  writePng(path.join(__dirname, file), OW, h, out);
}
module.exports = { T, tri, maskOf, fit, render, sheet };
