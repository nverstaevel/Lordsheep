/* audit : quels événements se produisent en ~1 an, la caméra passant de scène en scène */
const secs = +process.argv[3] || 85, dir = process.argv[4];
require('../navigateur')({ dir }).then(async h => { const src = require('fs').readFileSync((dir || process.env.PAGES) + '/index.html', 'utf8');
  const keys = [...new Set([...src.matchAll(/czEvent\(([^)]*?),/g)].flatMap(m => [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1])))];
  console.log(JSON.stringify(await h.ev(([keys, secs]) => { const L = __lordsheep, t0 = performance.now(); let k = 0, pois = {}, yr = L.ECO.si, sn = 0, tk = 0, stuck = 0;
    __ev("window.__czE = czEvent"); let at = null, last = '';
    while (performance.now() - t0 < secs * 1000) { if (k % 500 === 0) { const P = __ev('czPOIs()'); let tot = 0; for (const o of P) tot += 1; const o = P[Math.random() * tot | 0]; if (o) { at = o.p; pois[o.k] = (pois[o.k] || 0) + 1; } } L.CZ.vc.copy(at); L.sim(1 / 20); k++; if (L.ECO.si !== yr) { yr = L.ECO.si; sn++; } if (k % 200 === 0) window.__frame(1 / 30); }
    const n = L.Z2.evN; return { ticks: k, min: +(k / 1200).toFixed(1), saisons: sn, vus: Object.entries(n).sort((a, b) => b[1] - a[1]).map(([a, b]) => a + ':' + b).join(' '), jamais: keys.filter(q => !n[q]).join(' '), carnet: Object.keys(L.CZ.book).length, pois: Object.keys(pois).join(' ') }; }, [keys, secs]))); await h.end(); });
