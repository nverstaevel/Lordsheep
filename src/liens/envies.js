const _caA = new V3(),
  _caB = new V3(),
  _caC = new V3();
const CAN = [
  'curieux',
  'prudent',
  'gourmand',
  'reveur',
  'tetu',
  'joueur',
  'calme',
  'matinal',
  'frileux',
  'bavard',
  'patient',
  'distrait',
  'solitaire',
  'tendre'
];
/* ce que chaque caractère a envie de faire, du plus fréquent au plus rare */
const CAE = {
  curieux: ['approche', 'approche', 'ami'],
  prudent: ['guette', 'guette', 'ami'],
  gourmand: ['touffe', 'touffe', 'ami', 'frotte'],
  reveur: ['contemple', 'contemple', 'ecart'],
  tetu: ['plante', 'plante', 'ami', 'frotte'],
  joueur: ['gambade', 'gambade', 'invite'],
  calme: ['repos', 'ami', 'frotte'],
  matinal: ['coin', 'contemple', 'ami', 'frotte'],
  frileux: ['blotti', 'blotti', 'repos'],
  bavard: ['appelle', 'appelle', 'ami'],
  patient: ['repos', 'contemple', 'ami'],
  distrait: ['oubli', 'oubli', 'approche'],
  solitaire: ['ecart', 'ecart', 'coin', 'frotte'],
  tendre: ['ami', 'ami', 'blotti']
};
const CAD_ = {
  halte: 18,
  loup: 18,
  natal: 15,
  cede: 5,
  compagnon: 24,
  soiree: 17,
  debout: 11,
  approche: 13,
  guette: 7,
  touffe: 15,
  contemple: 13,
  plante: 11,
  gambade: 6,
  invite: 9,
  repos: 18,
  coin: 16,
  blotti: 17,
  appelle: 6,
  oubli: 8,
  ecart: 20,
  ami: 13,
  frotte: 9
};
const MOUVEMENTS = {
  sheep: { v: 0.011, d: 0.056, ok: () => Planete.convientALaCourse },
  deer: { v: 0.013, d: 0.05, ok: e => e.ok || Planete.convientAuxCerfs },
  fox: { v: 0.015, d: 0.034, ok: () => Planete.convientAuxCerfs },
  wolf: { v: 0.013, d: 0.042, ok: () => Planete.convientALaCourse }
};
const CADIT = {
  loup: 'joue au loup',
  natal: 'est revenu là où tout a commencé',
  cede: 'laisse passer. La dernière fois a suffi',
  compagnon: 'a retrouvé quelqu’un d’une autre espèce',
  soiree: 'regarde le soir, à côté de quelqu’un',
  debout: 'atteint une branche, debout sur ses pattes arrière',
  approche: 'va voir ça de plus près',
  guette: 'vérifie, une fois encore',
  touffe: 'a trouvé la meilleure touffe',
  contemple: 'regarde au loin, longtemps',
  plante: 'a décidé de ne pas bouger',
  gambade: 'gambade pour rien',
  invite: 'invite son ami à jouer',
  repos: 'prend son temps',
  coin: 'est dans son coin préféré',
  blotti: 'se blottit contre son ami',
  appelle: 'appelle, et attend la réponse',
  oubli: 'a oublié où aller',
  ecart: 'préfère sa propre compagnie',
  ami: 'est avec son ami',
  frotte: 'a trouvé où se gratter'
};
const motDeCaractere = e => (e && e.me ? CAN[e.me.c] || null : null);
const caGroupe = (k, e) =>
  k === 'sheep'
    ? betes.flock.filter(s => s.hd === e.hd && !s.lamb)
    : k === 'deer'
      ? contemplation.walkers.filter(x => x.kind === 'deer' && x.hc === e.hc && !x.fa)
      : k === 'wolf'
        ? betes.wolves.filter(w => !w.pup)
        : k === 'fox'
          ? betes.foxes.filter(f => !f.kit)
          : typeof MOUVEMENTS_DE_TOUS === 'object' && MOUVEMENTS_DE_TOUS[k]
            ? MOUVEMENTS_DE_TOUS[k].L()
            : [];
/* l'amitié se choisit une fois, et se garde : elle vit dans la mémoire de la planète */
function caAmi(k, e) {
  const i = e.me;
  if (!i) return null;
  const lm = rencontres.moitie(k, e);
  if (lm) return lm;
  const G = caGroupe(k, e).filter(x => x !== e && x.me);
  let a = i.am && G.find(x => i.am.includes(x.me.id));
  if (!a) {
    if (i.am && i.am.length > 1) return null;
    a =
      Sphere.plusProche(
        G.filter(x => !(x.me.am && x.me.am.length)),
        e.p,
        1,
        () => true
      ) ||
      Sphere.plusProche(
        G.filter(x => !(x.me.am && x.me.am.length > 1)),
        e.p,
        1,
        () => true
      );
    if (!a) return null;
    (i.am = i.am || []).push(a.me.id);
    (a.me.am = a.me.am || []).push(i.id);
    memoireDePlanete.sale = 1;
  }
  return a;
}
/* le coin préféré : un arbre, un rocher, toujours le même */
function caCoin(k, e) {
  const i = e.me;
  if (!i) return null;
  const ok = MOUVEMENTS[k].ok(e);
  {
    const h = mereEtPetit.coin(k, i, ok, e);
    if (h) {
      quatreBois.noter('trscoin', e.p, 300);
      return h;
    }
  }
  if (i.coi) {
    const q = depuisTroisNombres(i.coi);
    if (ok(q) && Sphere.distance(q, e.p) < 0.32) return q;
  }
  const t = Sphere.plusProche(
    [...arbres.filter(t => t.amt > 1.2 && !t.dead), ...rochers.filter(r => !r.dead)],
    e.p,
    0.2,
    x => Sphere.distance(x.p, e.p) > 0.03
  );
  const q = t ? Sphere.decaler(t.p, 0.05, rnd(0, TAU), new V3()) : Sphere.autourDe(e.p, 0.1, ok, 12);
  if (!q || !ok(q)) return null;
  i.coi = enTroisNombres(q);
  memoireDePlanete.sale = 1;
  return q;
}
/* ce qui intrigue : une autre espèce, une fleur, un visiteur */
function caIntrigue(k, e) {
  const L = [];
  const a = (M, n) => {
    for (const x of M) if (x !== e && x.p && x.p.dot(e.p) > Math.cos(0.2) && x.p.dot(e.p) < Math.cos(0.045)) L.push([x, n]);
  };
  if (k !== 'sheep') a(betes.flock, 'sheep');
  if (k !== 'deer')
    a(
      contemplation.walkers.filter(x => x.kind === 'deer'),
      'deer'
    );
  a(betes.hogs, 'hog');
  a(betes.frogs, 'frog');
  a(
    lapins.filter(r => r.alive && !r.held),
    'rabbit'
  );
  if (k !== 'fox')
    a(
      betes.ducks.map(d => d.mom),
      'duck'
    );
  if (!L.length) {
    const g = Sphere.plusProche(
      herbes.filter(g => g.bloom > 0 || g.amount > 0.5),
      e.p,
      0.12,
      g => Sphere.distance(g.p, e.p) > 0.03
    );
    return g ? { p: g.p } : null;
  }
  return pick(L)[0];
}
const estLibrePourUneEnvie = (k, e) =>
  !(e.al > 0) &&
  !(e.run > 0) &&
  !e.adieu &&
  !e.duel &&
  !e.z3 &&
  !e.broute &&
  !e.et &&
  !e.ot &&
  !e.rnj &&
  !e.lamb &&
  !e.fa &&
  !(e.rg && e.rg.rn) &&
  (k === 'wolf'
    ? betes.pack && betes.pack.st === 'rest'
    : k === 'fox'
      ? ['walk', 'sit'].includes(e.st)
      : !Horloge.faitNuit(e.p) && ['graze', 'idle', 'walk', 'look'].includes(e.st)) &&
  !orages.entrer(e.p, 'blizzard');
/* une envie commence */
function lancerEnvie(k, e, quoi, o) {
  const K = MOUVEMENTS[k],
    ok = K.ok(e),
    c = { k: quoi, b: k, t: 0, ph: 0, d: CAD_[quoi] * rnd(0.85, 1.15), o: null, p: null, s: Math.random() < 0.5 ? -1 : 1, q: {}, ...o };
  if (['ami', 'blotti', 'invite', 'appelle'].includes(quoi) && !c.o) {
    c.o = caAmi(k, e);
    if (!c.o || Sphere.distance(c.o.p, e.p) > 0.3 || !estLibrePourUneEnvie(k, c.o)) return null;
  }
  if (quoi === 'approche' && !c.o) {
    c.o = caIntrigue(k, e);
    if (!c.o) return null;
  }
  if (quoi === 'touffe') {
    const g = Sphere.plusProche(
      herbes.filter(g => g.amount > 0.35),
      e.p,
      0.14,
      g => ok(g.p) && Sphere.distance(g.p, e.p) > 0.025
    );
    if (!g || k === 'fox' || k === 'wolf') return null;
    c.p = g.p.clone();
    c.g = g;
  }
  if (quoi === 'frotte') {
    c.o2 = e.sAppuyerALArbre();
    if (!c.o2) return null;
  }
  if (quoi === 'ami' && !c.sec) c.v = pick(['cote', 'beche', 'beche', 'museau', 'museau']);
  if (quoi === 'coin') {
    c.p = caCoin(k, e);
    if (!c.p) return null;
  }
  if (quoi === 'ecart') {
    const G = caGroupe(k, e),
      m = new V3();
    for (const x of G) m.add(x.p);
    if (G.length < 2 || m.lengthSq() < 1e-6) return null;
    m.normalize();
    c.m = m;
    c.p = Sphere.autourDe(
      e.p,
      0.12,
      q => ok(q) && Sphere.distance(q, m) > 0.1 && G.every(x => x === e || Sphere.distance(x.p, q) > 0.075),
      30
    );
    if (!c.p) return null;
  }
  if (quoi === 'gambade') {
    c.c = e.p.clone();
    c.a = rnd(0, TAU);
  }
  if (quoi === 'oubli') {
    c.p = Sphere.autourDe(e.p, 0.09, ok, 15);
    if (!c.p) return null;
  }
  if (quoi === 'guette') {
    const x = caIntrigue(k, e);
    c.p = Sphere.autourDe(e.p, 0.04, q => ok(q) && (!x || Sphere.distance(q, x.p) > Sphere.distance(e.p, x.p) + 0.015), 15);
  }
  e.cra = c;
  e.tg = null;
  e.goal = null;
  caracteres.n[quoi] = (caracteres.n[quoi] || 0) + 1;
  return c;
}
function finirEnvie(e) {
  const c = e.cra;
  if (!c) return;
  e.cra = null;
  if (c.o && c.o.cra && c.o.cra.o === e && c.o.cra.sec) finirEnvie(c.o);
  e.tg = e.goal = null;
  e.done = false;
  e.moving = 0;
  if (c.b === 'fox') {
    e.st = 'sit';
    e.t = rnd(2, 4);
  } else if (c.b !== 'wolf') {
    e.st = 'graze';
    e.t = rnd(3, 6);
  }
  e.crv = rnd(28, 60) * (confortDeVue.fol && confortDeVue.fol.p === e.p ? 0.35 : 1);
}

const caPose = (q, u) => {
  const o = Object.assign({}, q);
  for (const x in u) if (u[x] !== undefined) o[x] = u[x];
  return o;
};
/* tourner la tête vers son voisin */
function caCote(e, o, q, t, k) {
  const p = e.vp || e.p;
  _caA.copy(o.vp || o.p).addScaledVector(p, -(o.vp || o.p).dot(p));
  if (_caA.lengthSq() < 1e-10) return;
  _caA.normalize();
  _caB.crossVectors(p, e.head).normalize();
  q.y = clamp(Math.atan2(_caA.dot(_caB), _caA.dot(e.head)) / 1.1, -1.2, 1.2) * k;
}

caracteres.brancher();
/* dans la fiche : son caractère, son ami */
function caFiche(i) {
  const a = i.am && memoireDePlanete.m.A.find(x => i.am.includes(x.id) && x.mo === undefined);
  return (
    mnFiche(i) +
    lzFiche(i) +
    retrouvailles.fiche(i) +
    blessures.fiche(i) +
    exil.fiche(i) +
    (a ? ` Inséparable ${/^[AEIOUYÉÈÊHaeiouyéè]/.test(a.n) ? 'd’' : 'de '}${a.n}.` : '')
  );
}
