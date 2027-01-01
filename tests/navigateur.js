/* banc d'essai : page contemplation + __ev (accès interne) + caméra de gros plan */
const { chromium } = require('playwright'),
  fs = require('fs');
module.exports = async (opt = {}) => {
  const dir = opt.dir || process.env.PAGES,
    b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', ...(opt.args || [])] });
  const p = await b.newPage({ viewport: opt.vp || { width: 900, height: 600 }, ...(opt.page || {}) }),
    errs = [];
  p.on('pageerror', e => errs.push('ERR ' + e.message + (e.stack || '').split('\n').slice(1, 3).join('|')));
  p.on('console', m => {
    if (/error|THREE/i.test(m.text()) && !/ERR_|Failed to load/.test(m.text())) errs.push('LOG ' + m.text().slice(0, 600));
  });
  await p.route('**/three.min.js', r =>
    r.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'application/javascript' })
  );
  await p.route('**/fonts.googleapis.com/**', r => r.abort());
  await p.route(/\/contemplation\.html(\?.*)?$/, r => {
    let s = fs.readFileSync(dir + '/contemplation.html', 'utf8');
    s = s.replace('window.__lordsheep = ', 'window.__ev = s => eval(window.__tr ? __tr(s) : s); window.__lordsheep = ');
    r.fulfill({ body: s, contentType: 'text/html' });
  });
  await p.goto('file://' + dir + '/contemplation.html' + (opt.suite || ''));
  await p.waitForFunction(() => window.__lordsheep && __lordsheep.mode === 'cozy', null, { timeout: 40000 });
  await p.evaluate(() => {
    try {
      __ev('ouPart = () => {}');
      __ev('ouFin()');
    } catch (e) {}
    document.querySelectorAll('#czBar,#czNote,#poem').forEach(e => (e.style.visibility = 'hidden'));
    window.__go = (n, f, at) => {
      for (let k = 0; k < n; k++) {
        if (at) __lordsheep.CZ.vc.copy(at);
        __lordsheep.sim(1 / 20);
        if (f && f()) return k;
      }
      return -1;
    };
    window.__see = (P, up, d, a = 0, dir = null, n = 14) => {
      const L = __lordsheep;
      let u = P.clone().set(P.y, -P.x, 0).normalize(),
        B = u;
      if (dir) B = dir.clone().addScaledVector(P, -dir.dot(P)).normalize();
      else {
        const T = L.trees.filter(t => !t.dead);
        let bs = -99;
        for (let k = 0; k < 16; k++) {
          const w = u.clone().applyAxisAngle(P, k * 0.3927),
            C = P.clone()
              .addScaledVector(w, d / 11)
              .normalize(),
            s = -Math.max(-1, ...T.map(t => t.p.dot(C))) + 0.02 * w.dot(L.sunD());
          if (s > bs) {
            bs = s;
            B = w;
          }
        }
      }
      const g = 10 * (1 + Math.max(0, L.H(P))) + a;
      window.__camOv = cam => {
        cam.position
          .copy(P)
          .multiplyScalar(g + up)
          .addScaledVector(B, d);
        cam.up.copy(P);
        cam.lookAt(P.clone().multiplyScalar(g + 0.1));
      };
      L.CZ.vc.copy(P);
      for (let k = 0; k < n; k++) window.__frame(1 / 30);
    };
  });
  return {
    b,
    p,
    errs,
    ev: (f, a) => p.evaluate(f, a),
    shot: n => p.screenshot({ path: process.env.IMAGES + '/' + n + '.png', timeout: 60000 }),
    end: async t => {
      /* les erreurs mises à part par le secours arrivent un instant plus tard */
      await p.evaluate(() => new Promise(ok => setTimeout(ok, 50))).catch(() => {});
      console.log(t || '', errs.length ? errs.slice(0, 6).join('\n') : 'no errors');
      await b.close();
    }
  };
};
