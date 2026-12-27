/* ================= v430 : les lieux qui portent un souvenir =================
   Une naissance, deux cerfs qui se mesurent, un arc-en-ciel : l'endroit où c'est arrivé ne l'oublie pas. Au printemps suivant, des myosotis y poussent.
   On passe devant, on les touche, et l'endroit raconte. Au bout de quelques années il n'en reste qu'un, puis plus. */
class Myosotis extends Systeme {
  on = 1;
  L = null;
  st = { lieux: 0, nes: 0 };

  constructor() {
    super('MYO');
  }

  recommencer() {
    this.L = null;
  }

  /* ce qui mérite qu'on s'en souvienne, et comment on le dira */
  static MOTS = {
    lamb: 'un agneau est né',
    mere: 'une mère a défendu son petit',
    alevin: 'des alevins ont éclos',
    kit: 'des renardeaux sont sortis au jour',
    duel: 'deux cerfs se sont mesurés',
    fousaide: 'quelqu’un a aidé quelqu’un',
    salut: 'on s’est salué longuement',
    amitie: 'deux bêtes se sont trouvées',
    adieu: 'on s’est dit adieu',
    treefall: 'un grand arbre est tombé',
    frtombe: 'un vieil arbre s’est couché',
    choeuraube: 'l’aube a chanté tout entière',
    honey: 'un ours a trouvé du miel',
    foretnourrie: 'un ours a laissé un saumon à la forêt',
    danse: 'une abeille a dit où étaient les fleurs',
    essaim: 'la ruche est partie avec sa reine',
    loupseul: 'un loup est arrivé seul',
    chassecoucou: 'on a chassé le coucou',
    geant: 'un petit oiseau a nourri plus grand que lui',
    cercle: 'la terre a repris quelqu’un',
    refleurit: 'tout a refleuri',
    wallow: 'on s’est roulé dans la boue avec bonheur',
    lambplay: 'les agneaux ont sauté pour rien',
    howl: 'les loups ont chanté'
  };

  liste() {
    const m = memoireDePlanete.m;
    if (!m) return [];
    if (!this.L || this.m !== m) {
      this.m = m;
      this.L = (m.LS || []).map(o => this.garnir(o));
      this.st.lieux = this.L.length;
    }
    return this.L;
  }

  garnir(o) {
    const p = depuisTroisNombres(o.p),
      g = hasardSeme(Math.floor((o.p[0] + 1) * 4300 + (o.p[1] + 1) * 977)),
      F = [];
    for (let i = 0; i < 9; i++) {
      const q = Sphere.decaler(p, 0.0035 + 0.011 * Math.sqrt((i + 0.4) / 9), i * 2.4 + 0.5 * g(), new V3());
      if (Planete.convientAuxFleurs(q))
        F.push({ p: q, h: Sphere.capTire(q, g), y: Planete.rayonDuSol(q), s: 0.8 + 0.5 * g(), ph: g() * 9 });
    }
    return { o, p, F };
  }

  /* la planète vient de voir quelque chose, ici */
  retenir(k, p) {
    const m = memoireDePlanete.m,
      t = Myosotis.MOTS[k];
    if (!this.on || !t || !m || !p || !p.isVector3 || relief.play) return;
    const q = p.clone().normalize();
    if (!Planete.convientAuxFleurs(q)) return;
    const L = this.liste();
    if (L.some(l => Sphere.distance(l.p, q) < 0.07 || (l.o.k === k && l.o.an === m.an))) return;
    const o = { k, p: enTroisNombres(q), an: m.an, s: ecosysteme.si };
    m.LS = [...(m.LS || []), o].slice(-14);
    L.push(this.garnir(o));
    while (L.length > 14) L.shift();
    this.st.nes++;
    this.st.lieux = L.length;
    memoireDePlanete.sale = 1;
  }

  /* pas la même année ; puis beaucoup, puis de moins en moins */
  static force(o) {
    const a = memoireDePlanete.m.an - o.an;
    if (a < 1) return 0;
    const s = ArbreParArbre.saison();
    return adoucirEntre(0.2, 0.55, s) * adoucirEntre(1.9, 1.4, s) * clamp(1.15 - (a - 1) * 0.12, 0, 1);
  }

  dessiner(rdt, now) {
    myM.count = 0;
    if (!this.on || relief.play || !memoireDePlanete.on || positionDeVue.d > 17) return;
    for (const l of this.liste()) {
      if (!Regard.estAutour(l.p, 0.4) || Regard.estCache(l.p)) continue;
      const k = Myosotis.force(l.o);
      if (k < 0.03) continue;
      l.F.forEach((f, i) => {
        const q = clamp((k * 1.2 - i / 9) * 5, 0, 1);
        if (q < 0.03) return;
        Dessin.repereEn(f.p, f.h, f.y, 1.7 * f.s * q, 0.07 * leVent * Math.sin(now * 1.9 + f.ph), 0.05 * Math.sin(now * 1.3 + f.ph));
        Dessin.ajouterSiPlace(myM);
      });
    }
  }

  static quand(o) {
    const a = memoireDePlanete.m.an - o.an;
    return a < 1 ? 'Cette année' : a === 1 ? 'L’an passé' : a < 10 ? `Il y a ${a} ans` : 'Il y a longtemps';
  }

  raconter(L) {
    if (!memoireDePlanete.m || positionDeVue.d > 16) return;
    for (const l of this.liste())
      if (l.p.dot(contemplation.vc) > 0.995 && Myosotis.force(l.o) > 0.1)
        L.push({ k: 'lieu', p: l.p, o: l, t: `Des myosotis. ${Myosotis.quand(l.o)}, ici, ${Myosotis.MOTS[l.o.k]}` });
  }
}
const myosotis = new Myosotis();
const myM = Forme.enNombre(
  Forme.assembler([
    ...[0, 1, 2, 3].map(i => [
      Forme.sphere(0.0066, 6, 4),
      i % 2 ? '#6fa850' : '#82ba5e',
      Forme.place(0.0062 * Math.sin(i * 1.57), 0.0045, 0.0062 * Math.cos(i * 1.57), 0.5, 0.25, 1.3, -0.45, i * 1.57)
    ]),
    ...[
      [0, 0.0285, 0],
      [0.0068, 0.0245, 0.003],
      [-0.006, 0.0255, 0.0036],
      [0.0008, 0.0232, -0.0068]
    ].flatMap(([x, y, z]) => [
      Forme.branche(Forme.point(0, 0.002, 0), Forme.point(x, y, z), 0.0006, 0.0005, '#7fae5c'),
      ...[0, 1, 2, 3, 4].map(j => [
        Forme.sphere(0.0019, 6, 4),
        '#7db4f4',
        Forme.place(x + 0.0025 * Math.sin(j * 1.257), y + 0.0008, z + 0.0025 * Math.cos(j * 1.257), 1, 0.4, 1)
      ]),
      [Forme.sphere(0.0011, 5, 4), '#ffe070', Forme.place(x, y + 0.0014, z)]
    ])
  ]),
  SUR_TELEPHONE ? 40 : 80
);
Z2M.push(myM);
myosotis.brancher();
