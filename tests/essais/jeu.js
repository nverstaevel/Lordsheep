const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const p = await b.newPage({ viewport: { width: 1280, height: 760 }, deviceScaleFactor: +(process.env.DSF||1) });
  const errs=[]; p.on('pageerror', e => errs.push('ERR ' + e.message + ' ' + (e.stack||'').split('\n').slice(1,3).join(' | ')));
  await p.route('**/three.min.js', r => r.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'application/javascript' }));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.addInitScript(() => { try { localStorage.setItem('lordsheep.introSeen','1'); } catch (e) {} });
  await p.goto('file://' + process.env.PAGES + '/index.html');
  await p.waitForFunction(() => !document.getElementById('go').disabled, null, { timeout: 60000 });
  await p.evaluate(() => window.__lordsheep.startMode('tuto')); await p.waitForTimeout(800);
  const step = () => p.evaluate(() => { const m = (document.querySelector('#tuto small')||{}).textContent || ''; const r = /étape (\d+)/.exec(m); return r ? +r[1] : 0; });
  const txt = () => p.evaluate(() => (document.querySelector('#tuto p')||{}).textContent.slice(0, 70));
  const t0 = Date.now(); let last = -1, simT = 0;
  for (let it = 0; it < 400; it++) {
    const st = await step(); if (!st) { console.log('fin du tutoriel (panneau fermé)'); break; }
    if (st !== last) { console.log(`étape ${st} (t=${simT.toFixed(0)}s jeu) : ${await txt()}`); last = st; }
    const btns = await p.evaluate(() => [...document.querySelectorAll('#tuto [data-tu]')].map(b => b.dataset.tu));
    if (btns.includes('scen')) { console.log('→ écran final atteint'); await p.screenshot({ path: process.env.IMAGES + '/fin.png' }); break; }
    const acted = await p.evaluate((st) => { const L = window.__lordsheep, c = L.cols[0];
      if (st === 2) { L.camS.th += .5; return 'cam'; }
      if (st === 3) { const s = L.sheep.find(s => s.alive); L.sel(s); return 'sel'; }
      if (st === 4) { const s = L.sheep.find(s => s.alive && s.act === 1); if (s) { L.applyReal('bless', s.p.clone()); return 'bless brouteur'; } return ''; }
      if (st === 5) { const t = L.trees.filter(t => t.amt >= 1 && !(t.fire > 0) && !L.sheep.some(s => s.p.dot(t.p) > Math.cos(.06))).sort((a, b) => b.p.dot(c.p) - a.p.dot(c.p))[0]; if (t) { L.applyReal('bolt', t.p.clone()); return 'bolt arbre'; } return ''; }
      if (st === 6) { const t = L.trees.find(t => t.fire > 0); if (t) { L.applyReal('bless', t.p.clone()); return 'bless feu'; } return ''; }
      if (st === 7) { const s = L.sheep.find(s => s.love && s.alive); if (s) { L.applyReal('bless', s.p.clone()); return 'bless amoureux ' + s.name; } return 'pas d’amoureux'; }
      if (st === 9) { const w = L.wolves.find(w => !w.gone); if (w && L.mana >= 10) { L.applyReal('bless', w.p.clone()); return 'bless loup'; } return ''; }
      if (st === 10) { document.getElementById('achBtn').click(); return 'hauts faits'; }
      return ''; }, st);
    await p.evaluate(() => { const L = window.__lordsheep; for (let k = 0; k < 40; k++) L.sim(1/20); });
    simT += 2; await p.waitForTimeout(250);
    const nx = await p.evaluate(() => !!document.querySelector('#tuto [data-tu=next]'));
    if ([1, 8, 9].includes(st) || (nx && simT > 0 && st !== last)) {}
    if (nx && ([1].includes(st) || (await p.evaluate(() => !!document.querySelector('#tuto [data-tu=next].on'))) && st !== 4 && st !== 5 && st !== 6 && st !== 7)) { await p.click('#tuto [data-tu=next]'); console.log('   (Suivant)'); }
    if (acted && acted !== 'cam' && acted !== 'sel') { /* log only first */ }
  }
  console.log(errs.slice(0,5).join('\n') || 'no errors'); await b.close();
})();
