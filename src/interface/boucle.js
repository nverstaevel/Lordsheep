/* ---------- La boucle : vider la planète, en commencer une autre, puis une image après l'autre ---------- */
function resetWorld() {
  contemplation.terminer();
  reset();
  bumps = [];
  relief.on = 0;
  relief.L = [];
  ruisseaux.recommencer();
  hTop = HMAX;
  hv.set(hv0);
  refresh();
  for (const e of effects) scene.remove(e.m);
  effects = [];
  T = 0;
  heureDuMonde = 0;

  nextGrass = 0;
  sec = 0;
}

function snap() {
  return {};
}

function reset() {
  lesBarrages.vider();

  parts.length = 0;

  lapins = [];
  averses.forEach(s => scene.remove(s.g));
  averses = [];
  ecosysteme.last = -1;

  herbes = [];
  arbres = [];
  rochers = [];
}

function start(d) {
  window.claude?.hot?.snapshot?.(snap);

  czBoot();
  return boucle();
}
function boucle() {
  let last = performance.now();
  const frameStep = rdt => {
    const part = cadenceAlternee.partager(rdt);
    if (!enPause && part.vie) {
      let dt = part.vie * speed * (heureBleue.on ? 0.45 : 1);
      const pm = speed > 1 || rdt > 0.034 || cadenceAlternee.on ? 0.1 : 0.05,
        t0 = performance.now(),
        /* des pas égaux : un reste d'un millième de seconde coûterait autant qu'un pas entier */
        pas = dt / Math.max(1, Math.ceil(dt / pm - 0.2));
      while (dt > 1e-6) {
        const s = Math.min(pas, dt);
        Secours.tenter('vie', sim, s);
        dt -= s;
        if (pm > 0.05 && performance.now() - t0 > 7) break;
      }
      phrasesDeBallade.sim += performance.now() - t0;
      phrasesDeBallade.n++;
    }

    const t1 = performance.now();
    if (commence) {
      if (part.gestes) Secours.tenter('gestes', (a, b) => contemplation.dessiner(a, b), part.gestes, rdt);
      else contemplation.cadrer(rdt);
      if (part.suite) Secours.tenter('suite', a => betesDesPays.dessinerLaSuite(a, performance.now() / 1000), part.suite);
      if (part.pays) Secours.tenter('pays', a => betesDesPays.dessinerLesPays(a), part.pays);
      czNotes(rdt);
    }
    const t2 = performance.now();
    draw(rdt);
    fluidite.gestes += t2 - t1;
    fluidite.image3D += performance.now() - t2;
  };
  window.__frame = rdt => {
    frameStep(rdt);
    if (sortieAudio) vieDuSon();
  };
  const loop = now => {
    requestAnimationFrame(loop);
    if (window.__capOn || chargement.on) {
      last = now;
      return;
    }
    {
      const c = Math.max(performances.cap || 0, repitDuTelephone.attente(now), reposDeLEcran.avancer(now));
      if (c && now - last < c) return;
    } /* économe : trente images par seconde, le téléphone reste froid */
    surveillerLaCadence(now - last);
    const _ms = now - last,
      rdt = Math.min(0.05, _ms / 1000);
    last = now;
    const _t0 = performance.now();
    frameStep(rdt);
    fluidite.image(_ms, performance.now() - _t0);
    if ((tempsLong.ph -= rdt) < 0) tempsLong.photo();
  };
  requestAnimationFrame(loop);
}
sonsDAmbiance.demarrer();
window.__lordsheep = {
  get mode() {
    return chargement.on ? 'genese' : 'cozy';
  }
};
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
