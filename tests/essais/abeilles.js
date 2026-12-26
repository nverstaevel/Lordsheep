const { chromium } = require('playwright');
const [dir, tag = 'a'] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const p = await b.newPage({ viewport: { width: 900, height: 600 } });
  const errs=[]; p.on('pageerror', e => errs.push('ERR ' + e.message + (e.stack||'').split('\n').slice(1,3).join('|'))); p.on('console', m => { if (/error|THREE/i.test(m.text()) && !/ERR_|Failed to load/.test(m.text())) errs.push('LOG ' + m.text().slice(0,400)); });
  await p.route('**/three.min.js', r => r.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'application/javascript' }));
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.goto('file://' + dir + '/contemplation.html');
  await p.waitForFunction(() => window.__lordsheep && window.__lordsheep.mode === 'cozy', null, { timeout: 25000 });
  const ev = () => p.evaluate(() => ['danse','beeseed','essaim','quorum','honey'].map(k => k + ':' + (__lordsheep.Z2.evN[k]||0)).join(' '));
  const shot = async n => { await p.evaluate(() => { for (let k = 0; k < 8; k++) window.__frame(1/30); }); await p.screenshot({ path: `bee_${tag}_${n}.png` }).catch(e => console.log(n, 'shot KO')); };
  console.log(tag, await p.evaluate(() => { const L = __lordsheep, ZA = L.ZA; document.querySelectorAll('#czBar,#czNote,#poem').forEach(e => e.style.visibility = 'hidden'); const h = window.h = ZA.H[0]; if (!h) return 'pas de ruche'; window.h0 = h; const o = [];
    window.__cam = (f, up, dst) => { window.__camOv = cam => { const [P, dir, a] = f(); cam.position.copy(P).multiplyScalar(10*(1+Math.max(0,L.H(P)))+a+up).addScaledVector(dir, dst); cam.up.copy(P); cam.lookAt(P.clone().multiplyScalar(10*(1+Math.max(0,L.H(P)))+a)); }; };
    window.__run = (n, stop) => { for (let k = 0; k < n; k++) { L.CZ.vc.copy(window.h.p); L.sim(1/20); if (stop && stop()) return k; } return -1; };
    for (let k = 0; k < 16 && k < 400; k++) { __run(200); const c = {}; h.B.forEach(b => c[b.st] = (c[b.st]||0)+1); const g = h.pat.filter(g => g.go).sort((a,b) => b.go - a.go).map(g => g.go + '@' + (g.nec*Math.min(1,g.bl/8)*(1.05-.6*g.d/.34)).toFixed(2)).join('+'); o.push((h.act ? '' : 'z') + 'in' + (c.in||0) + ' d' + (c.dance||0) + ' [' + g + ']'); }
    return ZA.H.length + ' ruches, prés ' + h.pat.map(g => g.fl.length + 'fl/' + g.d.toFixed(2)).join(' ') + ' | ' + o.join(' | ') + ' stock ' + h.stock.toFixed(2); }), await ev());
  console.log(tag, 'danse', await p.evaluate(() => { const r = __run(8000, () => h.act && h.dance > 1); __cam(() => [h.p, h.o, h.alt], .35, 1.3); return r; })); await shot('danse');
  await p.evaluate(() => __cam(() => [h.p, h.o, 0], 2.2, 2.6)); await shot('large');
  console.log(tag, 'essaim', await p.evaluate(() => { __run(6000, () => h.act && h.B.length > 12); const S = __lordsheep.zaEssaim(h); if (!S) return 'pas possible'; window.h = S; const r = __run(1200, () => S.act && S.B.filter(b => b.st === 'in').length > 8 && S.life > 14); __cam(() => [S.p, S.o, S.alt], .4, 1.7); return r; })); await shot('essaim');
  console.log(tag, 'ours', await p.evaluate(() => { const L = __lordsheep, B = L.Z2.bears[0]; window.h = h0; if (!B) return 'pas d ours'; __run(6000, () => h0.act); h0.stock = .9; B.p.copy(h0.p).addScaledVector(h0.o, .12).normalize(); B.hc = B.p.clone(); B.hcd = 0; B.st = 'walk'; B.tg = null; const r = __run(2400, () => B.hive && B.honey && B.st === 'scratch' && B.t < 6); __cam(() => [h0.p, h0.s, .3], .9, 2.3); return r + ' stock ' + h0.stock.toFixed(2); })); await shot('ours');
  console.log(tag, await ev(), errs.slice(0,3).join('\n') || 'no errors'); await b.close();
})();
