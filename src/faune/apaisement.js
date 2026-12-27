/* ================= v444 : une planète apaisée =================
   En mode enfants, personne ne chasse et personne ne meurt. Plutôt que de semer des conditions dans chaque espèce, tout est ici :
   l'envie de chasser ne vient jamais, parce que son heure est sans cesse repoussée. Le reste de la vie suit son cours. */
class Apaisement extends Systeme {
  constructor() {
    super('APA');
  }

  vivre() {
    if (modeEnfants.on) this.apaiser();
  }

  /* on vient de choisir : ce qui était commencé s'arrête là, sans bruit */
  changer() {
    anciennesBaleines.on = modeEnfants.on ? 0 : 1;
    if (!modeEnfants.on || !betes.eagle) return;
    const P = betes.pack;
    if (P && ['hunt', 'feast'].includes(P.st)) Object.assign(P, { st: 'roam', prey: null, tg: null, cd: 30 });
    for (const f of betes.foxes) {
      if (['stalk', 'listen', 'chase', 'plonge', 'eat'].includes(f.st)) f.st = 'sit';
      Object.assign(f, { gibier: null, vole: null, prey: null, meal: 0, mouse: 0, t: 3 });
    }
    for (const e of [...betes.flock, ...contemplation.walkers, ...betes.wolves]) {
      if (e.adieu > 0) e.adieu = 0;
      if (e.von) e.von.on = 0;
      if (e.me && e.me.bl) blessures.guerir(e);
    }
    const L = alliances.L;
    if (L && ['rampe', 'bond', 'mange'].includes(L.st)) Object.assign(L, { st: 'affut0', t: 3, prey: null });
    betes.carcass.length = cercleDeVie.N.length = grandAutomne.C.length = 0;
    betes.eagle.cargo = null;
    if (['dive', 'fish', 'steal', 'scav', 'carry', 'eat'].includes(betes.eagle.st)) betes.eagle.st = 'climb';
    contemplation.evQ.length = 0;
    orages.th.length = 0;
    this.apaiser();
  }

  static tenir(o, champ, mini) {
    if (o && !(o[champ] > mini)) o[champ] = mini;
  }

  apaiser() {
    this.surTerre();
    this.dansLesPays();
    this.dansLeMonde();
    this.enMer();
    this.auCiel();
  }

  surTerre() {
    const { tenir } = Apaisement,
      P = betes.pack;
    tenir(P, 'full', 1);
    tenir(P, 'cd', 9);
    for (const f of betes.foxes) tenir(f, 'cd', 9);
    for (const o of betes.owls) {
      o.huntCd = 9;
      o.look = null;
    }
    tenir(alliances.L, 'cd', 9);
    for (const b of betes.bears) if (!b.ea) tenir(b, 'eac', 9);
    for (const h of betes.herons) tenir(h, 'zc', 9);
    for (const o of betesDesPays.otters) o.fish = 0;
    for (const s of vieDesManchots.seals || []) {
      s.hd = 1;
      s.eat = 2;
    }
    tenir(cercleDeVie, 'mT', 60);
    const G = savaneEtLagune.G;
    if (G) G.fin = 0;
    /* le cobra reste chez lui */
    if (savaneEtLagune.Q && savaneEtLagune.Q.st === 'in') tenir(savaneEtLagune.Q, 't', 9);
  }

  dansLesPays() {
    const { tenir } = Apaisement,
      { F: renard, H: harfang, W: loups } = toundra;
    tenir(savane.F, 'cd', 9);
    if (harfang && harfang.st === 'guet') tenir(harfang, 't', 5);
    if (renard && renard.st === 'trotte') tenir(renard, 't', 5);
    /* les loups blancs se promènent et chantent, sans tourner autour des bœufs */
    if (loups && loups.st === 'repos' && loups.n % 3 === 0) loups.n++;
    for (const m of mareDeSaison.M || []) if (m.st === 'attend') tenir(m, 't', 5);
    for (const p of petitsMondes.P || []) tenir(p.M, 't', 5);
    if (mangrove.A && !mangrove.A.mo) tenir(mangrove.A, 't', 5);
    for (const b of (bushAustralien.L && bushAustralien.L.B) || []) if (b.st === 'perche') tenir(b, 't', 5);
    const J = jungle.J;
    if (J && J.st === 'marche') while ([1, 2, 4].includes((J.n + 1) % 5)) J.n++;
  }

  dansLeMonde() {
    const { tenir } = Apaisement;
    for (const w of petitsMondesDeNuit.W || []) if (w.st === 'guet') tenir(w, 'pt', 9);
    for (const b of betes.bats) b.pmc = petitsMondesDeNuit.c + 26;
    if (natureHabitee.K && natureHabitee.K.st === 'loin') tenir(natureHabitee.K, 't', 5);
    if (grandAutomne.D) grandAutomne.D.fy = ecosysteme.year;
    /* la lande ne brûle pas cette année */
    feuEtRepousse.an = ecosysteme.year;
    if (feuEtRepousse.e === 'feu') feuEtRepousse.x = 1;
  }

  enMer() {
    const { tenir } = Apaisement;
    for (const d of betes.dolph) {
      d.hunt = null;
      tenir(d, 'cd', 9);
    }
    for (const f of contemplation.flocks) if (f.k.n === 'mouettes') tenir(f, 'dcd', 9);
    for (const s of ocean.Q || []) if (s.st === 'rode') tenir(s, 'f', 20);
    for (const o of [ocean.K, ocean.T]) if (o) tenir(o, 'cd', 20);
    for (const S of recif.S || []) tenir(S, 'hc', 20);
    tenir(savaneEtLagune.B, 'cd', 20);
    for (const b of grandLarge.B || []) if (b.st === 'plane') tenir(b, 't', 5);
    const { B: baudroie, F: chute } = grandsFonds;
    if (baudroie && baudroie.st === 'peche') tenir(baudroie, 't', 9);
    if (chute) {
      chute.st = 'attend';
      tenir(chute, 't', 60);
    }
    for (const g of profondeurs.G || []) if (g.L && g.L.st === 'repos') tenir(g.L, 't', 5);
  }

  /* la pluie, oui ; ni éclair ni tonnerre */
  auCiel() {
    const E = orages.ev;
    if (E && E.bT !== undefined) E.bT = 9;
    orages.flash = 0;
    orages.th.length = 0;
  }
}
const apaisement = new Apaisement();
apaisement.brancher();
