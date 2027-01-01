/* Chrome peut couper son optimisation de JavaScript, par sécurité : le même code va alors deux à trois fois moins vite.
   La planète doit s'en apercevoir, passer à trois images, et rester régulière.
   Les durées se comptent en « petits calculs » faits sur la même machine : le résultat ne dépend pas de l'ordinateur des essais. */
const ouvrir = require('../navigateur');

/* mesuré à la 1.1.2 : 1,3 par image, et 2,3 pour l'image la plus lente sur cent */
const MILIEU = 1.6,
  LENTE = 2.9;

/* ?mesure : toujours la même planète ; on retient seulement la mesure, qui partirait toute seule */
ouvrir({ vp: { width: 500, height: 715 }, suite: '?mesure', args: ['--js-flags=--disable-optimizing-compilers'] }).then(async h => {
  const r = await h.ev(async () => {
    window.requestAnimationFrame = () => 0;
    const gl = __ev('renderer').getContext(),
      cadence = __ev('cadenceAlternee'),
      fluidite = __ev('fluidite'),
      reglages = __ev('performances'),
      contemplation = __ev('contemplation');
    for (const f of ['drawArraysInstanced', 'drawElementsInstanced', 'drawArrays', 'drawElements']) gl[f] = () => {};
    __ev('arrivee').finir();
    __ev('Regard').viser(__ev('arbres')[40].p.clone());
    __ev('Regard').viser = () => {};
    __ev('fuPart = () => {}');
    __ev('positionDeVue').d = __ev('confortDeVue').zd = 17;
    const image = () => {
        reglages.demi = reglages.lowFx = reglages.lent = true;
        contemplation.idle = 0;
        const t = performance.now();
        __frame(0.033);
        return performance.now() - t;
      },
      souffler = () => new Promise(ok => setTimeout(ok, 0));
    /* la décision, avec le temps de calcul d'un téléphone : rapide, moyen, lent, puis de mieux en mieux */
    const passer = __ev('SUR_TELEPHONE') ? null : cadence.decider;
    if (passer)
      cadence.decider = function () {
        this.on = fluidite.jm > 12;
        this.enTrois = this.on && this.trois();
        if (!this.on) this.peine = false;
        return this.on;
      };
    const choix = [4, 22, 40, 18, 15, 22, 4].map(ms => {
      fluidite.jm = ms;
      cadence.decider();
      return cadence.enTrois ? 3 : cadence.on ? 2 : 1;
    });
    fluidite.jm = 40;
    for (let i = 0; i < 120; i++) {
      image();
      if (i % 5 === 0) await souffler();
    }
    const unite = __ev('phnEntier()'),
      T = [];
    for (let i = 0; i < 420; i++) {
      T.push(image());
      if (i % 5 === 0) await souffler();
    }
    T.sort((a, b) => a - b);
    return {
      fin: cadence.enTrois,
      appels: fluidite.dessins.calls,
      choix,
      unite,
      aussi: __ev('phnEntier()'),
      milieu: T[210],
      lente: T[Math.floor(420 * 0.99)],
      coupee: __ev('sansAcceleration()')
    };
  });
  const u = (r.unite + r.aussi) / 2,
    milieu = r.milieu / u,
    lente = r.lente / u;
  console.log(
    `cadences ${r.choix}, ${r.fin ? 'à trois' : 'pas à trois'}, ${r.appels} dessins ; image ${r.milieu.toFixed(1)} ms (${milieu.toFixed(2)}), la plus lente sur cent ${r.lente.toFixed(1)} ms (${lente.toFixed(2)})`
  );
  const mauvais = [];
  if (r.choix.join() !== '1,2,3,3,2,2,1') mauvais.push('la cadence ne suit pas la vitesse de l’appareil : ' + r.choix);
  if (!r.coupee) mauvais.push('l’optimisation coupée n’est pas reconnue');
  if (milieu > MILIEU) mauvais.push('une image est trop longue : ' + milieu.toFixed(2));
  if (lente > LENTE) mauvais.push('les à-coups reviennent : ' + lente.toFixed(2));
  for (const m of mauvais) console.log('MAUVAIS : ' + m);
  await h.end();
  process.exit(mauvais.length ? 1 : 0);
});
