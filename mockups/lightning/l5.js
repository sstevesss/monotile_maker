// L5: how long the app's own relax takes, in the real page; and over-relaxation factors on the same systems. node mockups/lightning/l5.js
'use strict';
const { open } = require('./page.js');
(async () => {
  const { browser, page, errors } = await open();
  const res = await page.evaluate(() => {
    const real = relax; let last = null, spent = 0;
    relax = function (corners, free) {          // the same function, timed; the first system is kept for the study below
      if (!last) { const all = [...corners.values()], at = new Map(all.map((c, i) => [c, i])); last = { u: all.map(c => c.u), v: all.map(c => c.v), free: free.map(c => at.get(c)), nb: free.map(c => c.near.map(m => at.get(m))) }; }
      const t = performance.now(); real(corners, free); spent = performance.now() - t; last.corners = corners.size;
    };
    const out = [];
    for (const sym of ['p1', 'p2', 'p4', 'p4m', 'p3', 'p6', 'p6m', 'fp4', 'fp4m', 'fp6', 'fp6m', 'fp2']) {
      if (!document.querySelector(`#sym option[value="${sym}"]`)) continue;
      const N = Math.max(...gridOf(sym).sizes); $('sym').value = sym; fresh(N, sym, 1); setSlider('zoom', 32); setSlider('rot', 0); refresh(); draw();
      const start = copy(S), times = [], whole = []; last = null; let sys = null, skipped = 0, corners = 0, freeN = 0;
      const [cx, cy] = G.centres[0];
      for (let i = 0; i < 300 && times.length < 40; i++) {
        load(copy(start)); const M = screen(), R0 = pushRadius(M), a = i * 2.399, from = [cx + N * .2 * Math.cos(a), cy + N * .2 * Math.sin(a)];
        push(from, [from[0] + N * .12 * Math.cos(a + 1), from[1] + N * .12 * Math.sin(a + 1)], start, R0, M); cache = null;
        spent = -1; const t = performance.now(), w = tileWarps(start, [0]); const all = performance.now() - t;
        if (spent < 0 || !w[0]) { skipped++; continue; }
        times.push(spent); whole.push(all);
        if (last.corners >= corners) { corners = last.corners; freeN = w[0].n.corners.size - [...w[0].n.corners.values()].filter(c => c.edge).length; }
        if (!sys) sys = last; else last = sys;
      }
      load(start);
      const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(p * a.length))];
      out.push({ sym, N, grid: G.K, runs: times.length, skipped, corners, free: freeN, median: q(times, .5), p95: q(times, .95), whole: q(whole, .5), sys });
    }
    return out;
  });
  await browser.close();
  if (errors.length) console.log('page errors', errors.slice(0, 3));
  console.log('relax (250 rounds, factor 1.7) in headless Chromium, the largest detail each grid offers, one tile, after a push; times in ms');
  console.log('kind   detail  base cells  runs  corners  free   relax median  p95    whole tileWarps median');
  for (const r of res) console.log(`${r.sym.padEnd(7)}${String(r.N).padStart(6)}${String(r.grid).padStart(12)}${String(r.runs).padStart(7)}${String(r.corners).padStart(9)}${String(r.free).padStart(7)}${r.median.toFixed(2).padStart(14)}${r.p95.toFixed(2).padStart(7)}${r.whole.toFixed(2).padStart(12)}`);

  console.log('\nrounds needed to be as close to the settled answer as 1.7 is after 250 (largest corner error, lattice units)');
  console.log('kind   error at 1.7/250   rounds at 1.7   best factor   rounds at best   rounds at 1.7 to 0.05 lattice units   at best');
  for (const r of res) {
    const { u, v, free, nb } = r.sys;
    const run = (om, rounds, exact, target) => {
      const U = Float64Array.from(u), V = Float64Array.from(v);
      for (let it = 1; it <= rounds; it++) {
        for (let f = 0; f < free.length; f++) { const i = free[f], n = nb[f]; let a = 0, b = 0; for (const j of n) { a += U[j]; b += V[j]; } U[i] += om * (a / n.length - U[i]); V[i] += om * (b / n.length - V[i]); }
        if (exact) { let w = 0; for (const i of free) w = Math.max(w, Math.abs(U[i] - exact.U[i]), Math.abs(V[i] - exact.V[i])); if (w <= target) return { it, U, V }; }
      }
      return { it: rounds, U, V };
    };
    const exact = run(1.7, 6000), at = run(1.7, 250);
    let err = 0; for (const i of free) err = Math.max(err, Math.abs(at.U[i] - exact.U[i]), Math.abs(at.V[i] - exact.V[i]));
    const target = Math.max(err, 1e-9), same = run(1.7, 6000, exact, target).it;
    let best = 1.7, bestIt = same;
    for (let om = 1.5; om < 1.985; om += .02) { const k = run(om, 2000, exact, target).it; if (k < bestIt) { bestIt = k; best = om; } }
    let b05 = 6000, om05 = 0; for (let om = 1.3; om < 1.985; om += .02) { const k = run(om, 2000, exact, .05).it; if (k < b05) { b05 = k; om05 = om; } }
    console.log(`${r.sym.padEnd(7)}${err.toExponential(1).padStart(16)}${String(same).padStart(16)}${best.toFixed(2).padStart(14)}${String(bestIt).padStart(17)}${String(run(1.7, 6000, exact, .05).it).padStart(22)}${`${b05} at ${om05.toFixed(2)}`.padStart(22)}`);
  }
})();
