// can weighting the rows down the cat's tail push the crowding limit further? node mockups/lightning/weights.js
'use strict';
const S = require('./solver.js'), sh = require('./shapes.js'), M = require('./maps.js');
const shape = sh.cat(), mid = u => S.bezier([[.69, -.915], [1.30, -.95], [1.80, -.60], [1.80, .06]], u);
// distance travelled down the tail, for a boundary point of the tail (0 elsewhere)
const line = Array.from({ length: 201 }, (_, k) => mid(k / 200)), len = [0]; for (let k = 1; k <= 200; k++) len.push(len[k - 1] + Math.hypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]));
const down = p => { let best = 1e9, s = 0; line.forEach((q, k) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best) { best = d; s = len[k]; } }); return best < .2 ? s : 0; };
console.log('centre line of the tail: 1-|f| at distance s (tail 1.7 long, 0.2 wide; theory falls by e^(-pi ds / width), about e^-3 each 0.2)');
for (const [name, weight] of [['all rows equal', null], ['rows times e^(5 s), at most 1e4', p => Math.min(1e4, Math.exp(5 * down(p)))], ['rows times e^(10 s), at most 1e7', p => Math.min(1e7, Math.exp(10 * down(p)))], ['rows times e^(14 s), at most 1e10', p => Math.min(1e10, Math.exp(14 * down(p)))]]) {
  const m = M.hybrid(shape, 30, 32, 2.5, weight), outline = S.boundaryError(shape, m.f, 40).worst;
  const row = [.2, .4, .6, .8, 1.0, 1.2, 1.4, 1.6].map(s => { let k = 0; while (len[k] < s && k < 200) k++; const v = m.f(...line[k]); return `${s}:${(1 - Math.hypot(...v)).toExponential(1)}`; });
  console.log(`${name.padEnd(36)} outline error ${outline.toExponential(1)}   ${row.join(' ')}`);
}

// pictures of the tail: all rows equal (left) against weighted e^(8 s) (right), uncompressed map
const V = require('./view.js');
const maps = [null, p => Math.min(1e6, Math.exp(8 * down(p)))].map(w => M.hybrid(shape, 30, 32, 2.5, w));
const whole = V.fit(shape), zoom = { W: 1600, H: 1000, cx: 1.55, cy: -.35, s: whole.s * 3.2 }, mask = V.maskOf(shape, zoom);
const panels = maps.map((m, k) => {
  const h = 3e-5, map = (x, y, o) => { const a = m.f(x, y), b = m.f(x + h, y), c = m.f(x - h, y); o[0] = a[0]; o[1] = a[1]; o[2] = (b[0] - c[0]) / (2 * h); o[3] = (b[1] - c[1]) / (2 * h); return o; }, st = {};
  const img = V.render(map, mask, zoom, st);
  console.log(`${k ? 'weighted' : 'all rows equal'}: fold most rounds ${st.maxN}, pixels held at |w| >= 1 - 1e-9 ${st.held} of ${st.count} (${(100 * st.held / st.count).toFixed(1)}%), outline error ${S.boundaryError(shape, m.f, 40).worst.toExponential(1)}`);
  return { img, view: zoom };
});
V.sheet('l1-cat-tail-plain-vs-weighted.png', shape, panels);
