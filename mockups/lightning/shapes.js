// our own outlines, drawn here as dense closed curves (nothing copied): heart, cat, a wobbly drawn outline, a branching shape
'use strict';
const S = require('./solver.js');
const pt = (x, y) => [x, y];
function heart() {
  const R = [[pt(0, .55), pt(.2, 1.0), pt(1.05, 1.0), pt(1.05, .35)], [pt(1.05, .35), pt(1.05, -.2), pt(.45, -.55), pt(0, -1.0)]];
  const L = R.slice().reverse().map(b => b.slice().reverse().map(p => [-p[0], p[1]]));
  return { name: 'heart', ...S.outlineOf([...R, ...L], [0, 2]), z0: [0, 0] };
}
const CAT = [
  [[-.62, 1.55], [-.47, 1.42], [-.33, 1.25], [-.22, 1.13]],   // left ear, inner side
  [[-.22, 1.13], [-.08, 1.2], [.08, 1.2], [.22, 1.13]],        // top of head
  [[.22, 1.13], [.33, 1.25], [.47, 1.42], [.62, 1.55]],        // right ear, inner side
  [[.62, 1.55], [.68, 1.37], [.70, 1.16], [.70, .98]],
  [[.70, .98], [.70, .76], [.72, .42], [.40, .32]],            // cheek to neck
  [[.40, .32], [.62, .10], [.82, -.35], [.68, -.78]],          // back to the tail
  [[.68, -.78], [1.15, -.82], [1.70, -.55], [1.70, .05]],      // tail, upper side
  [[1.70, .05], [1.70, .19], [1.90, .19], [1.90, .05]],        // tip of the tail
  [[1.90, .05], [1.90, -.65], [1.35, -1.08], [.70, -1.05]],    // tail, lower side
  [[.70, -1.05], [.70, -1.13], [.60, -1.2], [.45, -1.2]],
  [[.45, -1.2], [.2, -1.2], [-.2, -1.2], [-.45, -1.2]],
  [[-.45, -1.2], [-.95, -1.2], [-.85, -.15], [-.40, .32]],
  [[-.40, .32], [-.72, .42], [-.70, .76], [-.70, .98]],
  [[-.70, .98], [-.70, 1.16], [-.68, 1.37], [-.62, 1.55]]];
function cat() { return { name: 'cat', ...S.outlineOf(CAT, [0, 1, 2, 3, 5, 6, 9, 12]), z0: [0, -.35] }; }
// a smooth closed curve given as radius over angle, parametrised by arc length
function polar(name, rad) {
  const n = 20000, at0 = u => { const a = 2 * Math.PI * u, r = rad(a); return [r * Math.cos(a), r * Math.sin(a)]; }, L = [0];
  let prev = at0(0); for (let k = 1; k <= n; k++) { const p = at0(k / n); L.push(L[k - 1] + Math.hypot(p[0] - prev[0], p[1] - prev[1])); prev = p; }
  const len = L[n], at = (c, s) => { let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; } return at0((lo + (s - L[lo]) / (L[hi] - L[lo])) / n); };
  return { name, chains: [{ len }], at, poly: Array.from({ length: Math.ceil(len * 600) }, (_, k) => at(0, len * k / Math.ceil(len * 600))), smooth: true, length: len, z0: [0, 0] };
}
const wobbly = () => polar('wobbly', a => 1 + .12 * Math.cos(3 * a) + .09 * Math.sin(5 * a) + .06 * Math.cos(8 * a + 1));
const branch = () => polar('branch', a => (.32 + .95 * ((1 + Math.cos(3 * a)) / 2) ** 10) * (1 + .05 * Math.sin(a)));
module.exports = { heart, cat, wobbly, branch, CAT };
