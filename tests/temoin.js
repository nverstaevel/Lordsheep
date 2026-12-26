/* témoin : même hasard, même horloge → même monde. node temoin.js DOSSIER [tours] [graine] [pas] : une empreinte par étape */
const { chromium } = require('playwright'),
  fs = require('fs');
const [, , dir, tours = 12, graine = 7, si = 0] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }),
    p = await b.newPage({ viewport: { width: 200, height: 260 } }),
    errs = [];
  p.on('pageerror', e => errs.push(e.message + (e.stack || '').split('\n')[1]));
  await p.route('**/three.min.js', r =>
    r.fulfill({ path: require.resolve('three/build/three.min.js'), contentType: 'application/javascript' })
  );
  await p.route('**/fonts.g*/**', r => r.abort());
  await p.route('**/contemplation.html', r => {
    let s = fs.readFileSync(dir + '/contemplation.html', 'utf8');
    if (!s.includes('window.__lordsheep = ')) throw 'accès';
    s = s.replace('window.__lordsheep = ', 'window.__ev = s => eval(window.__tr ? __tr(s) : s); window.__lordsheep = ');
    r.fulfill({ body: s, contentType: 'text/html' });
  });
  await p.addInitScript(g => {
    let a = g * 7919 + 1;
    window.__n = 0;
    Math.random = () => {
      window.__n++;
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    let T = 1000,
      id = 1;
    const Q = new Map();
    performance.now = () => T;
    const D0 = 1.7e12;
    Date.now = () => D0 + T;
    const DD = Date;
    window.Date = class extends DD {
      constructor(...x) {
        x.length ? super(...x) : super(D0 + T);
      }
      static now() {
        return D0 + T;
      }
    };
    window.setTimeout = (f, d = 0, ...x) => {
      Q.set(id, { f, t: T + Math.max(1, +d || 0), x, i: id });
      return id++;
    };
    window.setInterval = (f, d = 10, ...x) => {
      Q.set(id, { f, t: T + Math.max(1, d), x, i: id, d: Math.max(1, d) });
      return id++;
    };
    window.clearTimeout =
      window.clearInterval =
      window.cancelAnimationFrame =
        i => {
          Q.delete(i);
        };
    window.requestAnimationFrame = f => {
      Q.set(id, { f, t: (Math.floor(T / 50) + 1) * 50, x: null, i: id });
      return id++;
    };
    window.requestIdleCallback = undefined;
    window.Worker = undefined;
    window.AudioContext = window.webkitAudioContext = undefined;
    try {
      Object.defineProperty(Navigator.prototype, 'getBattery', { value: undefined });
    } catch (e) {}
    window.Image = function () {
      return {};
    };
    MessageChannel = undefined;
    window.__avance = ms => {
      const fin = T + ms;
      for (let k = 0; k < 20000; k++) {
        let m = null;
        for (const q of Q.values()) if (q.t <= fin && (!m || q.t < m.t || (q.t === m.t && q.i < m.i))) m = q;
        if (!m) break;
        T = Math.max(T, m.t);
        if (m.d) m.t = T + m.d;
        else Q.delete(m.i);
        if (m.x) m.f(...m.x);
        else m.f(T);
      }
      T = fin;
    };
  }, +graine);
  await p.goto('file://' + dir + '/contemplation.html');
  let ok = 0;
  for (let i = 0; i < 900 && !ok; i++)
    ok = await p.evaluate(() => {
      __avance(50);
      return window.__lordsheep && __lordsheep.mode === 'cozy' ? 1 : 0;
    });
  if (!ok) {
    console.log('PAS DEMARRE', errs[0]);
    process.exit(1);
  }
  const emp = () => {
    let h = 2166136261,
      o = 0;
    const f = new Float32Array(1),
      u = new Uint32Array(f.buffer),
      m = x => {
        f[0] = x;
        h = Math.imul(h ^ u[0], 16777619);
      };
    __ev(window.__sc).traverse(x => {
      if (!x.visible) return;
      o++;
      m(x.position.x);
      m(x.position.y);
      m(x.position.z);
      m(x.scale.x);
      if (x.isInstancedMesh) {
        m(x.count);
        const a = x.instanceMatrix.array,
          n = Math.min(a.length, x.count * 16);
        for (let i = 0; i < n; i++) m(a[i]);
      }
    });
    return (h >>> 0).toString(16) + ' objets ' + o + ' hasard ' + window.__n;
  };
  await p.evaluate(s => {
    window.__sc = s;
  }, 'scene');
  if (+si) await p.evaluate(s => __ev(s), 'CLK' + ' = ' + (288 + si * 72 + 30));
  const A = 'trees',
    P = 'CF';
  for (let t = 0; t < tours; t++) {
    await p.evaluate(
      ([A, V, t]) => {
        if (t % 2) __ev(V)(__ev(A)[(t * 37) % 60].p);
        for (let q = 0; q < 8; q++) __avance(500);
      },
      [A, `(p => { CF.copy(p); CN.addScaledVector(p, -p.dot(CN)).normalize(); camToAngles(); camS.d = 13; })`, t]
    );
    console.log(t, await p.evaluate(emp));
  }
  console.log(errs.length ? 'ERREURS ' + errs.slice(0, 3).join(' | ') : 'sans erreur');
  await b.close();
})().catch(e => {
  console.log('KO', String(e).slice(0, 600));
  process.exit(1);
});
