/* une part du monde qui trébuche ne fige pas la planète : le reste vit, l'image se dessine, et l'erreur se voit */
require('../navigateur')({ vp: { width: 300, height: 300 } }).then(async h => {
  const r = await h.ev(() => {
    window.requestAnimationFrame = () => 0;
    const R = __ev('REGISTRE'),
      c = __ev('cadence'),
      fl = __ev('fluidite');
    __frame(0.05);
    const malade = c.L[c.L.length - 3],
      vie0 = malade,
      i = c.L.indexOf(malade);
    let essais = 0,
      dessins = 0;
    c.L[i] = () => {
      essais++;
      throw new Error('panne voulue : la vie');
    };
    const g = R[R.length - 3],
      frame0 = g.frame;
    g.frame = () => {
      throw new Error('panne voulue : le dessin');
    };
    const rendre = fl.rendre;
    fl.rendre = function (...a) {
      dessins++;
      return rendre.apply(this, a);
    };
    const t0 = __ev('T');
    let figee = 0;
    for (let k = 0; k < 20; k++)
      try {
        __frame(0.05);
      } catch (e) {
        figee++;
      }
    c.L[i] = vie0;
    g.frame = frame0;
    return { figee, essais, dessins, temps: +(__ev('T') - t0).toFixed(2) };
  });
  await h.ev(() => new Promise(ok => setTimeout(ok, 300)));
  const vues = h.errs.filter(e => /panne voulue/.test(e)).length,
    autres = h.errs.filter(e => !/panne voulue/.test(e)),
    bon = !r.figee && r.essais >= 1 && r.essais <= 2 && r.dessins === 20 && r.temps > 0.9 && vues === 2 && !autres.length;
  console.log(bon ? 'OK' : 'ECHEC', JSON.stringify(r), 'erreurs signalées', vues, autres.join(' ; '));
  h.errs.length = 0;
  await h.end();
  if (!bon) process.exit(1);
});
