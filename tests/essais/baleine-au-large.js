/* garde-fou : la baleine a de l'eau sous le ventre, elle avance, et le regard n'entre jamais dans son corps */
require('../navigateur')({ vp: { width: 200, height: 200 }, dir: process.env.PAGES }).then(async h => {
  await h.p.evaluate(() => {
    const ev = __ev,
      C = ev('contemplation'),
      P = ev('Planete'),
      R = ev('R'),
      T = ev('TAILLES').whale,
      q = new (ev('V3'))();
    window.requestAnimationFrame = () => 0;
    ev('fluidite').rendre = () => {};
    const D = (window.D = { t: 0, n: 0, sol: 0, trajets: 0, surPlace: 0, dedans: 0 });
    window.vivre = ms => {
      const t0 = performance.now();
      while (performance.now() - t0 < ms) {
        for (let i = 0; i < 10; i++) __lordsheep.sim(0.05);
        D.t += 0.5;
        for (const w of C.whales) {
          D.n++;
          let creux = -9;
          for (const [a, ventre] of [
            [0.09, 0.2],
            [0.03, 0.33],
            [-0.05, 0.25]
          ]) {
            q.copy(w.p).addScaledVector(w.h, a).normalize();
            creux = Math.max(creux, R * (1 + P.altitude(q)) - (w.r - a * R * Math.sin(w.pitch) - ventre * T * (w.sc || 1)));
          }
          if (creux > 0.05) D.sol++;
          if (!w.vu || D.t - w.vu.t > 30) {
            if (w.vu) {
              D.trajets++;
              if (w.p.angleTo(w.vu.p) < 0.05) D.surPlace++;
            }
            w.vu = { p: w.p.clone(), t: D.t };
          }
          /* un œil posé en plein milieu de la bête est repoussé dehors */
          q.copy(w.p).multiplyScalar(w.r);
          const milieu = q.clone();
          w.contourner(q);
          if (q.distanceTo(milieu) < 0.8 * (w.sc || 1)) D.dedans++;
        }
      }
    };
  });
  for (let i = 0; i < 5; i++) await h.p.evaluate(() => vivre(9000));
  const D = await h.p.evaluate(() => D);
  console.log(JSON.stringify(D));
  if (!D.n || D.sol / D.n > 0.12 || D.surPlace / D.trajets > 0.4 || D.dedans) process.exit(1);
  await h.end('baleine-au-large');
});
