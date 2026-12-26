const { chromium } = require('playwright');
const [dir, secs = '900'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const p = await b.newPage({ viewport: { width: 400, height: 300 } });
  const errs=[]; p.on('pageerror', e => errs.push('ERR ' + e.message + (e.stack||'').split('\n').slice(1,3).join('|')));
  await p.route('**/three.min.js', r => r.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'application/javascript' }));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + dir + '/contemplation.html');
  await p.waitForFunction(() => window.__lordsheep && window.__lordsheep.mode === 'cozy', null, { timeout: 60000 });
  const r = await p.evaluate(secs => { const L = window.__lordsheep, Z = L.Z2, ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, a.dot(b))));
    const o = { nn: 0, n: 0, day: [0,0,0], night: [0,0,0], pol: 0, pn: 0, walk: 0, wn: 0, tree: 0, hunts: 0, ph: {}, gaps: [], kills: 0, start: Z.flock.length, leads: new Set, multi: 0 }; let pk = null, ws = [], drift = 0;
    for (let s = 0; s < secs; s++) { if (s % 10 == 0) { const t = [Z.flock[0], Z.wolves[0], L.CZ.walkers[0]].filter(Boolean)[(s / 10) % 3]; if (t) L.CZ.vc.copy(t.p); }
      for (let k = 0; k < 20; k++) { L.sim(1/20); const P = Z.pack; if (P.st === 'hunt') { if (pk !== P.prey) { pk = P.prey; o.hunts++; } if (P.ph === 'strike' && P.gap && !P._g) { P._g = 1; o.gaps.push(Math.round(P.gap * 57)); } } else { P._g = 0; pk = null; } }
      if (s % 3) continue;
      const gs = [...Z.herds.map(h => Z.flock.filter(x => x.hd === h))];
      for (const g of gs) { if (g.length < 3) continue; const m = g[0].p.clone().set(0,0,0); g.forEach(x => m.add(x.p)); m.normalize(); const nt = L.isNight(m), D = nt ? o.night : o.day; let ra = 0, nn = 0; for (const x of g) { ra += ang(x.p, m); nn += Math.min(...g.filter(y => y !== x).map(y => ang(x.p, y.p))); } D[0] += nn / g.length; D[1] += ra / g.length; D[2]++;
        const w = g.filter(x => x.moving && !x.lamb); if (!nt) { o.walk += w.length / g.length; o.wn++; } if (w.length > 3) { const v = m.clone().set(0,0,0); w.forEach(x => v.add(x.head)); o.pol += v.length() / w.length; o.pn++; } }
      for (const c of L.crows) if (c.cz && ['roost','wait'].includes(c.cz.job) && c.st === 'roost' && Z.owls.some(w => w.st === 'perch' && w.tree === c.cz.tree)) o.tree++;
    }
    const f = a => 'voisin ' + (a[0]/a[2]).toFixed(3) + ' rayon ' + (a[1]/a[2]).toFixed(3);
    return { jour: f(o.day), nuit: f(o.night), polar: (o.pol/o.pn).toFixed(2) + ' (' + o.pn + ')', marche: (o.walk/o.wn).toFixed(2), corbeauSurChouette: o.tree, chasses: o.hunts, ecarts: o.gaps, moutons: o.start + '→' + Z.flock.length, cerfs: L.CZ.walkers.filter(e => e.kind === 'deer').length, ev: ['herdgo','alarm','circle','hunt','feast'].map(k => k + ':' + (Z.evN[k]||0)).join(' ') }; }, +secs);
  console.log(dir.slice(-12), JSON.stringify(r)); console.log(errs.slice(0,3).join('\n') || 'no errors'); await b.close();
})();
