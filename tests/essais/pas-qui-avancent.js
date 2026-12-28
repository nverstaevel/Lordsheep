/* Une bête qui marche avance. On suit chacune sur 24 pas : si elle a fait du chemin en se retournant sans cesse, elle tremble sur place. */
const ouvrir = require('../navigateur');

ouvrir({ vp: { width: 200, height: 200 } }).then(async h => {
  const r = await h.ev(() => {
    window.requestAnimationFrame = () => 0;
    __ev('fluidite').rendre = () => {};
    const collisions = __ev('collisions'),
      presents = new Set(),
      renoncer = collisions.renoncer.bind(collisions);
    collisions.renoncer = (x, dt) => {
      presents.add(x);
      renoncer(x, dt);
    };
    const chemins = __ev('cheminsDesBetes').C,
      toundra = __ev('toundra'),
      reperes = [
        ...(toundra.N ? toundra.N.L : []),
        ...(toundra.M ? toundra.M.L : []),
        ...(chemins ? chemins.M : []),
        ...__ev('betes').flock,
        ...__ev('contemplation').walkers.filter(e => e.kind !== 'peng')
      ];
    const suivis = new Map(),
      especes = {},
      debut = performance.now();
    let n = 0,
      vues = 0,
      tremblent = 0;
    while (performance.now() - debut < 45000) {
      n++;
      __ev('faceAuCiel').copy(reperes[(Math.floor(n / 90) * 7) % reperes.length].p);
      presents.clear();
      __frame(0.12);
      if (n % 90 < 12) {
        suivis.clear();
        continue;
      }
      for (const x of presents) {
        const s = suivis.get(x);
        if (!s || s.n < n - 2) {
          suivis.set(x, { n, p: x.p.clone(), pas: null, chemin: 0, retours: 0, k: 0 });
          continue;
        }
        const pas = x.p.clone().sub(s.p),
          l = pas.length();
        s.n = n;
        s.p.copy(x.p);
        s.chemin += l;
        if (l > 2e-4) {
          if (s.pas && pas.dot(s.pas) < -0.3 * l * s.pas.length()) s.retours++;
          s.pas = pas;
        }
        if (++s.k < 24) continue;
        vues++;
        if (s.chemin > 0.006 && s.retours >= 5) {
          tremblent++;
          especes[x.constructor.name] = (especes[x.constructor.name] || 0) + 1;
        }
        suivis.delete(x);
      }
    }
    return { vues, tremblent, part: tremblent / Math.max(1, vues), especes };
  });
  console.log(JSON.stringify(r));
  await h.end();
  /* 7,4 % avant la v464, de 2 à 3 % depuis */
  if (r.vues < 200 || r.part > 0.05) process.exit(1);
});
