// one flat colour period of the app's Cats starter, drawn by the app's own render, saved for l1.js (in /tmp/lightning)
'use strict';
const fs = require('fs'), { open } = require('./page.js');
(async () => {
  const { browser, page, errors } = await open();
  const r = await page.evaluate(() => {
    openFile(JSON.stringify(starterSave(STARTERS.find(s => s.name === 'Cats'))), 'Cats');
    const T = spTable(), cfg = spdCfg(), pxPerRepeat = 768, Wpx = pxPerRepeat, l = basis(0),
      Hpx = Math.round(pxPerRepeat * Math.hypot(l.c, l.d) * G.H / (Math.hypot(l.a, l.b) * G.W));
    const c = document.createElement('canvas'); c.width = T.PW * Wpx; c.height = T.PH * Hpx;
    const M = spAtlasMap(Wpx, Hpx, T, [0, T.PH * G.H], Wpx / G.W);
    freshCache = new Map(); freshPx = 0;
    render(c.getContext('2d'), M, c.width, c.height, 1, { lines: false, blank: false, morph: false, fresh: true });
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let s = ''; for (let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode.apply(null, d.subarray(i, i + 0x8000));
    const t = cfg.t;
    return { w: c.width, h: c.height, LW: T.PW * G.W, LH: T.PH * G.H, Cc: cfg.Cc, J0: cfg.J0, tri: { p: t.p, q: t.q, r: t.r, pf: t.pf, c: t.c }, sym: S.sym, data: btoa(s) };
  });
  await browser.close();
  if (errors.length) console.log('page errors:', errors.slice(0, 3));
  fs.mkdirSync('/tmp/lightning', { recursive: true });
  fs.writeFileSync('/tmp/lightning/tile.rgba', Buffer.from(r.data, 'base64')); delete r.data;
  fs.writeFileSync('/tmp/lightning/tile.json', JSON.stringify(r));
  console.log('tile', r.w, 'x', r.h, 'px for', r.LW, 'x', r.LH, 'lattice units, kind', r.sym, 'disc triangle', r.tri.p, r.tri.q, r.tri.r);
})();
