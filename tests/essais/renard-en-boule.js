/* garde-fou : le renard qui dort est roulé en boule, et redevient un renard debout au réveil */
require('../navigateur')({ vp: { width: 300, height: 300 }, dir: process.env.PAGES }).then(async h => {
  const r = await h.p.evaluate(() => {
    const ev = __ev,
      f = ev('betes').foxes[0];
    window.requestAnimationFrame = () => 0;
    ev('arrivee').finir();
    let st = 'sleep';
    Object.defineProperty(f, 'st', { get: () => st, set() {}, configurable: true, enumerable: true });
    const vivre = n => {
      for (let i = 0; i < n; i++) {
        ev('faceAuCiel').copy(f.p);
        ev('contemplation').idle = 0;
        __frame(0.05);
      }
      return [f.boule, ev('z2FoxBoule').count, ev('z2Fox').count + ev('z2FoxBoule').count];
    };
    const dort = vivre(160);
    st = 'sit';
    return { dort, assis: vivre(60), n: ev('betes').foxes.length };
  });
  console.log(JSON.stringify(r));
  if (r.dort[0] !== 1 || r.dort[1] < 1 || r.assis[0] !== 0 || r.assis[2] !== r.n) process.exit(1);
  await h.end('renard-en-boule');
});
