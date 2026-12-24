// L3 and L4: is the same small fit good enough in between two disc arrangements, and for a ball? node mockups/lightning/l34.js
// F(z) = z^(p/pf) * sum c_n z^(p n), with Re F = 1 along the side BC, for a triangle with angles pi/p at A = 0, pi/q at B, pi/r at C:
// on the disc (hyperbolic, sg = 1) or on the ball seen from its south pole (spherical, sg = -1). p need not be a whole number.
'use strict';
const { lstsq } = require('./solver.js');
function tri(p, q, r) {
  const a = Math.PI / p, b = Math.PI / q, g = Math.PI / r, sg = a + b + g < Math.PI ? 1 : -1,
    side = (x, y, z) => { const c = (Math.cos(x) * Math.cos(y) + Math.cos(z)) / (Math.sin(x) * Math.sin(y)); return Math.sqrt(sg * (c - 1) / (c + 1)); },
    rB = side(a, b, g), rC = side(a, g, b), B = [rB, 0], C = [rC * Math.cos(a), rC * Math.sin(a)],
    cx = (rB * rB + sg) / (2 * rB), cy = (rC * rC + sg - 2 * cx * C[0]) / (2 * C[1]);
  return { p, a, rC, B, C, cx, cy, R: Math.sqrt(cx * cx + cy * cy - sg) };
}
function arc(t, n, off) {   // points on BC, crowded towards both ends
  const a0 = Math.atan2(t.B[1] - t.cy, t.B[0] - t.cx); let d = Math.atan2(t.C[1] - t.cy, t.C[0] - t.cx) - a0; d -= 2 * Math.PI * Math.round(d / (2 * Math.PI));
  return Array.from({ length: n }, (_, k) => { const u = (1 - Math.cos(Math.PI * (k + off) / n)) / 2; return [t.cx + t.R * Math.cos(a0 + d * u), t.cy + t.R * Math.sin(a0 + d * u)]; });
}
function error(t, pf, N) {
  const term = ([x, y], n) => { const m = t.p / pf + t.p * n; return Math.pow(Math.hypot(x, y) / t.rC, m) * Math.cos(Math.atan2(y, x) * m); },
    P = arc(t, 300, .5), c = lstsq(Array.from({ length: N }, (_, n) => Float64Array.from(P, z => term(z, n))), new Float64Array(P.length).fill(1));
  return Math.max(...arc(t, 1777, .31).map(z => Math.abs(c.reduce((s, v, n) => s + v * term(z, n), 0) - 1)));
}
const show = (name, p, q, r, pf) => { const t = tri(p, q, r), turn = 2 * p * 180 / pf % 360;
  console.log(name.padEnd(30), `(${p},${q},${r}) flat ${pf}`.padEnd(20), [6, 12, 20].map(N => error(t, pf, N).toExponential(1)).join('  '), '  left over going round the middle:', +turn.toFixed(1)); };
console.log('worst error on side BC with 6, 12, 20 terms');
show('check: our disc sq1', 8, 2, 4, 4);
for (const p of [5, 6, 7, 8.5, 9, 9.5, 10, 11, 12]) show('disc, square lattice', p, 2, 4, 4);
for (const p of [7, 9, 10.5]) show('disc, six-sided lattice', p, 2, 3, 6);
show('ball, icosahedron (5 meet)', 5, 2, 3, 6); show('ball, octahedron (4 meet)', 4, 2, 3, 6); show('ball, tetrahedron (3 meet)', 3, 2, 3, 6); show('ball, cube (3 meet)', 3, 2, 4, 4);
