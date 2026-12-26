const { chromium } = require('playwright');
const [file] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const p = await b.newPage({ viewport: { width: 900, height: 600 } });
  const errs=[]; p.on('pageerror', e => errs.push('ERR ' + e.message + ' ' + (e.stack||'').split('\n').slice(1,3).join(' | ')));
  await p.route('**/three.min.js', r => r.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'application/javascript' }));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('lordsheep.introSeen','1'); } catch (e) {} });
  await p.goto('file://' + file);
  await p.waitForFunction(() => window.__lordsheep && window.__lordsheep.mode === 'cozy' && !document.getElementById('czBar').hidden, null, { timeout: 60000 }); await p.waitForTimeout(1500);
  const poems = new Set(), cams = [];
  for (let i = 0; i < 6; i++) {
    const r = await p.evaluate(() => { const L = window.__lordsheep; for (let k = 0; k < 50 * 20; k++) L.sim(1/20); for (let k = 0; k < 60; k++) window.__frame(1/30);
      const C = L.CZ; return { T: Math.round(L.T), sheep: L.sheep.length, dead: Object.values(L.stats2.deaths || {}).length, n: [C.flocks.length, C.whales.length, C.walkers.length, C.bf.length, C.ff.length, C.drift.length, C.mist.length, C.fish.length, L.Z2.bees.length, L.Z2.foxes.map(f => f.st).join(','), L.Z2.bears.map(b => b.st).join(','), L.rabbits.length, Object.keys(C.book).length].join('/'), poem: document.getElementById('poem').textContent, info: document.getElementById('czInfo').textContent, cam: L.camInfo(), storms: L.storms.length, cats: document.querySelectorAll('#fx > *').length }; });
    poems.add(r.poem); cams.push(r.cam);
    if (i % 5 === 4) console.log(JSON.stringify(r));
  }
  console.log('poèmes distincts', poems.size, [...poems].slice(0, 8));
  console.log('caméra', cams.slice(0, 6).join(' | '));
  await p.evaluate(() => document.getElementById('czMenu').click()); await p.waitForTimeout(300); await p.evaluate(() => { const o = document.getElementById('thO'); if (o) o.children[2].click(); }); await p.click('#czpNew'); await p.waitForTimeout(1500);
  console.log('nouvelle planète', await p.evaluate(() => ({ cozy: document.body.classList.contains('cozy'), panel: document.getElementById('czPanel').hidden, T: window.__lordsheep.T.toFixed(1), book: Object.keys(window.__lordsheep.CZ.book).length })));
  console.log(errs.slice(0, 5).join('\n') || 'no errors'); await b.close();
})();
