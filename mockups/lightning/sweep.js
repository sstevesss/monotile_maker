// how the outline error falls with the size of the sum, and what fails. node mockups/lightning/sweep.js
'use strict';
const S = require('./solver.js'), sh = require('./shapes.js'), M = require('./maps.js');
const row = (name, label, m, shape) => console.log(`${name.padEnd(7)}${label.padEnd(44)} unknowns ${String(m.unknowns).padStart(4)} rows ${String(m.rows).padStart(5)}  ${m.ms.toFixed(0).padStart(5)} ms  outline error ${S.boundaryError(shape, m.f, shape.smooth ? 0 : 47).worst.toExponential(1)}`);
const h = sh.heart(), c = sh.cat(), w = sh.wobbly(), b = sh.branch();
for (const n of [8, 16, 24, 40, 60]) row('heart', `lightning, ${n} poles a corner (spacing 3)`, M.lightning(h, 30, n), h);
for (const sigma of [2, 4, 6]) row('heart', `lightning, 40 poles a corner (spacing ${sigma})`, M.lightning(h, 30, 40, sigma), h);
for (const n of [16, 32, 40]) row('cat', `lightning only, ${n} poles a corner`, M.lightning(c, 30, n, 2.5), c);
for (const n of [16, 24, 32, 40]) row('cat', `AAA-LS + ${n} lightning poles a corner`, M.hybrid(c, 30, n), c);
for (const [shape, name] of [[w, 'wobbly'], [b, 'branch']]) {
  for (const deg of [20, 60, 100]) row(name, `polynomial only, degree ${deg}`, M.lightning(shape, deg, 0), shape);
  row(name, 'AAA-LS', M.aaaLS(shape, name === 'wobbly' ? 20 : 30, name === 'wobbly' ? 1e-9 : 1e-10, name === 'wobbly' ? 100 : 140), shape);
}
