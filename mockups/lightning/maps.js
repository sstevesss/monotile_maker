// the ways of building the map from an outline to the disc
'use strict';
const S = require('./solver.js');
const ms = t => Number(process.hrtime.bigint() - t) / 1e6, logB = shape => p => -Math.log(Math.hypot(p[0] - shape.z0[0], p[1] - shape.z0[1]));
const finish = (shape, t, Z, deg, poles, extra, weight) => {
  const m = S.conformalMap(Z, shape.z0, { centre: shape.z0, scale: 1.5, deg, poles, weight });
  return { f: m.f, ms: ms(t), unknowns: m.fit.unknowns, rows: m.fit.rows, poles: poles.length, deg, ...extra };
};
// poles from AAA on the boundary data of each piece between corners, keeping those outside (Costa and Trefethen 2021)
function aaaPolesOf(shape, tol, mmax) {
  const out = [];
  shape.chains.forEach((ch, c) => {
    const parts = shape.smooth ? 1 : Math.max(1, Math.ceil(ch.len / 3)), N = shape.smooth ? 900 : 300;
    for (let k = 0; k < parts; k++) {
    const Z = [];
    for (let i = 0; i < N; i++) { let u = (i + .5) / N; if (!shape.smooth && parts === 1) u = (1 - Math.cos(Math.PI * u)) / 2; Z.push(shape.at(c, ch.len * (k + u) / parts)); }
    const r = S.aaa(Z, Z.map(p => [logB(shape)(p), 0]), tol, mmax);
    out.push(...S.aaaPoles(r).filter(p => Number.isFinite(p[0]) && !S.inside(shape.poly, p[0], p[1]) && Math.hypot(...p) < 20 && Z.every(z => Math.hypot(z[0] - p[0], z[1] - p[1]) > 1e-6)));
    }
  });
  return out;
}
// polynomial + lightning poles outside each corner (none for a smooth outline: then it is polynomial only)
function lightning(shape, deg, n, sigma = 3) {
  const t = process.hrtime.bigint(), Z = S.samples(shape, shape.smooth ? 70 : 100, n, 0, sigma);
  return finish(shape, t, Z, deg, S.cornerPoles(shape, n, .5, sigma));
}
// AAA poles only (smooth outlines)
function aaaLS(shape, deg, tol = 1e-9, mmax = 100) {
  const t = process.hrtime.bigint(), poles = aaaPolesOf(shape, tol, mmax), Z = S.samples(shape, 120, 0);
  return finish(shape, t, Z, deg, poles);
}
// both: AAA poles for the shape's thin parts and curves, lightning poles for its corners
function hybrid(shape, deg, n, sigma = 2.5, weight = null) {
  const t = process.hrtime.bigint(), a = aaaPolesOf(shape, 1e-9, 40), poles = a.concat(S.cornerPoles(shape, n, .5, sigma)), Z = S.samples(shape, 200, n, 0, sigma);
  return finish(shape, t, Z, deg, poles, { aaa: a.length }, weight);
}
// compress the finished map to a short barycentric rational (Gopal and Trefethen 2018)
function compress(shape, f, tol = 1e-7, perLength = 90) {
  const t = process.hrtime.bigint(), Z = S.samples(shape, perLength, shape.smooth ? 0 : 24, 0, 3);
  const r = S.aaa(Z, Z.map(p => f(p[0], p[1])), tol, 160), poles = S.aaaPoles(r);
  const spent = ms(t), bad = poles.filter(p => Number.isFinite(p[0]) && S.inside(shape.poly, p[0], p[1])).length;
  const o = [0, 0, 0, 0];
  return { r, ms: spent, m: r.m, badPoles: bad, map: r.evalInto, f: (x, y) => { r.evalInto(x, y, o); return [o[0], o[1]]; } };
}
module.exports = { lightning, aaaLS, hybrid, compress };
