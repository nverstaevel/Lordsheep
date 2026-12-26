/* ================= v275 : une pluie plus légère =================
   Même pluie à l'œil, moins de travail : seuls les nuages qu'on peut voir font tomber leur pluie, et quand l'appareil peine, deux suffisent.
   Et plus personne ne se pose dans le cratère. */
const PLG = { max: 4 };
const plgVoit = c => (positionDeVue.d > 21 ? 0.3 : positionDeVue.d > 16 ? 0.62 : 0.78),
  plgMax = () => (performances.demi || performances.lent ? 2 : 4);
const ilChaud = p => ileVolcan.on && ileVolcan.c && p.dot(ileVolcan.c) > Math.cos((ileVolcan.largeur() * 0.72) / R);
/* le relevé dit aussi ce que vaut l'appareil sans le son, et s'il pleuvait */
function phnEntier() {
  let b = 99;
  for (let k = 0; k < 4; k++) {
    const t = performance.now(),
      o = { a: 1 };
    let x = 1;
    for (let i = 0; i < 400000; i++) {
      x = (x * 31 + i) | 0;
      o.a = (o.a ^ x) & 1023;
    }
    b = Math.min(b, performance.now() - t + (o.a > 9999 ? 1 : 0));
  }
  return b;
}
function phnMuet() {
  phrasesDeBallade.pl = averses.some(s => s.raining && s.p.dot(contemplation.vc) > 0.8) || Planete.pleut(contemplation.vc) ? 1 : 0;
  phrasesDeBallade.c2 = 0;
  if (!sortieAudio || sortieAudio.ctx.state !== 'running') return;
  const c = sortieAudio.ctx;
  c.suspend().then(
    () =>
      setTimeout(() => {
        phrasesDeBallade.c2 = phnTest();
        if (!document.hidden) c.resume();
      }, 1200),
    () => {}
  );
}
