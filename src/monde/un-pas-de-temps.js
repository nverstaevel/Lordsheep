/* ---------- Un pas de temps : tout ce qui vit avance d'un petit moment ---------- */
let skyCls = '';

function sim(dt) {
  echos.ouvrir();
  try {
    vivreUnPas(dt);
  } finally {
    echos.fermer();
  }
}

function vivreUnPas(dt) {
  T += dt;
  /* pendant une mesure de fluidité, le soleil attend : toutes les vues ont la même lumière */
  if (!fluidite.on) heureDuMonde += dt * czDayK * journeeEntiere.ralentir();

  if (lapins.length < 4 && ecosysteme.grow >= 0.9 && (rabbitImmT -= dt) <= 0) {
    rabbitImmT = 120;
    seedRabbits(1);
  }
  const ang = (clk() / DAY) * TAU;
  directionDuSoleil.set(Math.cos(ang), 0.35, Math.sin(ang)).normalize();

  ecosysteme.battre(dt);
  pousserLHerbe(dt);
  if (eauDuMonde.on) eauDuMonde.vivreNuages(dt);
  for (const r of lapins) if (r.alive) r.vivreSaJournee(dt);
  if (lapins.some(r => !r.alive)) lapins = lapins.filter(r => r.alive);
  vieDeLaFaune(dt);

  pousserLesArbres(dt);

  if (T > nextGrass) {
    nextGrass = T + 3;
    if (herbes.length < 80 && Math.random() < ecosysteme.grow * 0.7) {
      const p = Sphere.lieuAuHasard();
      if (Planete.convientALHerbe(p)) teintesDeNuit.herbe(p, 0.3);
    }
  }
  if ((sec -= dt) <= 0) {
    sec = 1;

    lesBarrages.battreUneFois();
  }
  contemplation.vivre(dt);
}
