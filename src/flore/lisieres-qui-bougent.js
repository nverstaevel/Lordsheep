/* ================= v429 : les forêts qui partent ailleurs =================
   Une forêt a un devant et un derrière. Devant, dans l'herbe, le geai a enterré des glands, et de petits arbres se protègent du mouton dans les ronces.
   Derrière, des troncs blancs debout, des souches, et les fleurs de la lumière revenue. Il suffit d'attendre assez longtemps pour la voir passer. */
class LisieresQuiBougent extends Systeme {
  on = 1;
  essai = 10;
  regard = 0;
  F = null;
  an = null;
  st = { devant: 0, derriere: 0 };

  constructor() {
    super('LQB');
  }

  recommencer() {
    this.F = null;
    this.essai = 10;
    this.an = null;
  }

  /* les grands bois : on en cherche le cœur, puis le bord, du côté où ils vont et de celui qu'ils quittent */
  peupler() {
    const m = memoireDePlanete.m,
      B = arbres.filter(t => !t.dead && !t.sap && t.amt >= 1 && Math.abs(t.p.y) < 0.85),
      F = [];
    const V = B.map(t => ({ t, n: B.reduce((s, o) => s + (o.p.dot(t.p) > 0.9925 ? 1 : 0), 0) })).sort(
      (a, b) => b.n - a.n || a.t.p.x - b.t.p.x
    );
    for (const v of V) {
      if (F.length >= 3 || v.n < 6) break;
      if (F.some(f => Sphere.distance(f.c, v.t.p) < 0.4)) continue;
      const g = hasardSeme(((m && m.seed) || 7) + 4290 + F.length),
        c = v.t.p.clone(),
        h = Sphere.capTire(c, g);
      F.push({ c, h, A: this.bord(B, c, h, 1, g), D: this.bord(B, c, h, -1, g) });
    }
    this.F = F;
    this.st.devant = F.reduce((s, f) => s + f.A.length, 0);
    this.st.derriere = F.reduce((s, f) => s + f.D.length, 0);
  }

  bord(B, c, h, sens, g) {
    const L = [],
      x = new V3().crossVectors(c, h);
    for (let i = 0; i < 46 && L.length < 13; i++) {
      const a = (g() - 0.5) * 1.9;
      _lqA
        .copy(h)
        .multiplyScalar(sens * Math.cos(a))
        .addScaledVector(x, Math.sin(a));
      /* on sort du bois dans cette direction, jusqu'au dernier arbre */
      let d = 0.03,
        fin = 0;
      for (; d < 0.3; d += 0.012) {
        _lqB.copy(c).multiplyScalar(Math.cos(d)).addScaledVector(_lqA, Math.sin(d)).normalize();
        if (B.some(t => t.p.dot(_lqB) > 0.99935)) fin = d;
        else if (d - fin > 0.06) break;
      }
      if (!fin) continue;
      d = fin + 0.022 + 0.05 * g() * g();
      const p = new V3().copy(c).multiplyScalar(Math.cos(d)).addScaledVector(_lqA, Math.sin(d)).normalize();
      if (!Planete.convientALHerbe(p) || L.some(o => Sphere.distance(o.p, p) < 0.014) || arbres.some(t => !t.dead && t.p.dot(p) > 0.99985))
        continue;
      L.push({ p, h: Sphere.capTire(p, g), y: Planete.rayonDuSol(p), u: g(), k: Math.floor(g() * 3), ph: g() * 9, d: d - fin });
    }
    return L;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const an = memoireDePlanete.m ? memoireDePlanete.m.an : 0;
    if (this.F && this.an === an) {
      if ((this.regard -= dt) <= 0) this.laisserLaPlace();
      return;
    }
    if (!this.monTour(dt)) return;
    /* après chaque hiver, la lisière n'est plus tout à fait au même endroit */
    this.essai = 6;
    this.an = an;
    this.peupler();
  }

  /* l'eau a pu bouger depuis : ce qui se retrouve dans un ruisseau ou un lac s'en va */
  laisserLaPlace() {
    this.regard = 5;
    const auSec = o => Planete.convientALHerbe(o.p);
    for (const f of this.F) {
      f.A = f.A.filter(auSec);
      f.D = f.D.filter(auSec);
    }
  }

  dessiner(rdt, now) {
    for (const m of lqTous) m.count = 0;
    if (!this.F || relief.play || positionDeVue.d > 19) return;
    const s = ArbreParArbre.saison(),
      te = s > 2 && s < 3 ? '#f0a850' : '#ffffff',
      fl = adoucirEntre(0.6, 1, s) * adoucirEntre(2.3, 1.9, s);
    for (const f of this.F) {
      if (f.c.dot(contemplation.vc) < 0.8) continue;
      for (const o of f.A) {
        if (!Regard.estAutour(o.p, 0.4) || Regard.estCache(o.p)) continue;
        /* plus il est loin du bois, plus il est jeune */
        const k = clamp(1.25 - o.d * 13 + 0.3 * o.u, 0.35, 1.25);
        Dessin.repereEn(o.p, o.h, o.y, 1.5 * k, 0.05 * leVent * Math.sin(now * 1.4 + o.ph));
        if (s < 3 || o.k === 2) Dessin.ajouter(lqJeune, _zM, _lqK.set(te));
        else Dessin.ajouter(lqNu, _zM);
        if (o.k === 0) {
          Dessin.repereEn(o.p, o.h, o.y, 1.25);
          Dessin.ajouterSiPlace(lqRonce);
        }
      }
      for (const o of f.D) {
        if (!Regard.estAutour(o.p, 0.4) || Regard.estCache(o.p)) continue;
        Dessin.repereEn(o.p, o.h, o.y - 0.003, 1.1 + 0.5 * o.u);
        Dessin.ajouterSiPlace(o.k ? lqSouche : lqTronc);
        if (fl > 0.02)
          for (let i = 0; i < 3; i++) {
            Sphere.decaler(o.p, 0.009 + 0.003 * i, o.ph + i * 2.1, _lqB);
            Dessin.repereEn(
              _lqB,
              o.h,
              Planete.rayonDuSol(_lqB),
              1.35 * fl * (0.8 + 0.1 * i),
              0.09 * leVent * Math.sin(now * 1.8 + o.ph + i),
              0,
              i * 2
            );
            Dessin.ajouterSiPlace(lqEpilobe);
          }
      }
    }
  }

  raconter(L) {
    if (!this.F || positionDeVue.d > 16) return;
    for (const f of this.F)
      for (const [T, t] of [
        [f.A, 'Le bord de la forêt. C’est par ici qu’elle s’en va, un gland après l’autre'],
        [f.D, 'La forêt était là. Il en reste des troncs blancs, et beaucoup de lumière']
      ]) {
        const o = T.find(o => o.p.dot(contemplation.vc) > 0.9985);
        if (o) L.push({ k: 'lieu', p: o.p, o, t });
      }
  }
}
const lisieresQuiBougent = new LisieresQuiBougent();
const _lqA = new V3(),
  _lqB = new V3(),
  _lqK = new THREE.Color();
const lqTiges = Array.from({ length: 4 }, (_, i) => {
  const a = i * 1.9 + 0.4,
    y = 0.045 + 0.018 * i;
  return Forme.branche(
    Forme.point(0, y - 0.008, 0),
    Forme.point(0.024 * Math.sin(a), y + 0.02, 0.024 * Math.cos(a)),
    0.0016,
    0.0008,
    '#8a6a4c'
  );
});
const lqJeune = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.0032, 0.11, 5), '#8a6a4c', Forme.place(0, 0.055, 0)],
      ...lqTiges,
      ...[
        [0, 0.118, 0, 0.03],
        [0.021, 0.094, 0.006, 0.026],
        [-0.018, 0.09, 0.012, 0.025],
        [-0.002, 0.086, -0.02, 0.025],
        [0.003, 0.144, -0.002, 0.021]
      ].map(([x, y, z, r], i) => [Forme.sphere(r, 9, 6), i % 2 ? '#8cc255' : '#79b048', Forme.place(x, y, z, 1, 0.82, 1)])
    ]),
    SUR_TELEPHONE ? 16 : 30,
    0.0018
  ),
  lqNu = Forme.enNombre(
    Forme.assembler([[Forme.cylindre(0.0014, 0.0032, 0.12, 5), '#8a6a4c', Forme.place(0, 0.06, 0)], ...lqTiges]),
    SUR_TELEPHONE ? 16 : 30
  ),
  lqRonce = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 5 }, (_, i) => {
        const a = i * 1.257,
          x = r => r * Math.sin(a),
          z = r => r * Math.cos(a);
        return [
          Forme.branche(Forme.point(x(0.012), 0, z(0.012)), Forme.point(x(0.027), 0.026, z(0.027)), 0.0014, 0.0011, '#8a5a50'),
          Forme.branche(Forme.point(x(0.027), 0.026, z(0.027)), Forme.point(x(0.046), 0.008, z(0.046)), 0.0011, 0.0006, '#9a6a5c'),
          ...[0.02, 0.029, 0.039].map((r, j) => [
            Forme.sphere(0.0062, 6, 4),
            j % 2 ? '#4f8a44' : '#5f9a4c',
            Forme.place(x(r), [0.016, 0.027, 0.017][j], z(r), 1, 0.35, 1)
          ])
        ];
      }).flat()
    ),
    SUR_TELEPHONE ? 8 : 14
  ),
  lqSouche = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.017, 0.022, 0.028, 9), '#a89a88', Forme.place(0, 0.013, 0)],
      [Forme.cylindre(0.0155, 0.0155, 0.002, 9), '#d8c8a8', Forme.place(0, 0.0275, 0)],
      [Forme.cylindre(0.0085, 0.0085, 0.0024, 9), '#c0ac88', Forme.place(0, 0.0279, 0)],
      [Forme.sphere(0.0135, 8, 4), '#7fa858', Forme.place(-0.012, 0.0165, 0.007, 0.7, 0.9, 0.9)]
    ]),
    SUR_TELEPHONE ? 14 : 26,
    0.0018
  ),
  lqTronc = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0085, 0.0165, 0.21, 8), '#d4ccc0', Forme.place(0, 0.1, 0)],
      [Forme.cone(0.0088, 0.03, 6), '#c4bab0', Forme.place(0.002, 0.217, 0, 1, 1, 1, 0.2, 0, 0.15)],
      Forme.branche(Forme.point(0, 0.13, 0), Forme.point(0.043, 0.178, 0.01), 0.0052, 0.0016, '#c8beb2'),
      Forme.branche(Forme.point(0, 0.155, 0), Forme.point(-0.031, 0.193, -0.014), 0.0045, 0.0014, '#c8beb2'),
      [Forme.sphere(0.0052, 7, 5), '#4a3e38', Forme.place(0.002, 0.118, 0.0112, 0.85, 1.15, 0.4)]
    ]),
    SUR_TELEPHONE ? 10 : 18,
    0.002
  ),
  lqEpilobe = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0008, 0.0012, 0.075, 4), '#8a9a5a', Forme.place(0, 0.037, 0)],
      ...Array.from({ length: 9 }, (_, i) => [
        Forme.sphere(0.0052 - 0.00034 * i, 6, 4),
        i % 2 ? '#e070b8' : '#cc5aa6',
        Forme.place((0.0055 - 0.0004 * i) * Math.sin(i * 2.4), 0.042 + 0.0044 * i, (0.0055 - 0.0004 * i) * Math.cos(i * 2.4), 1, 0.75, 1)
      ]),
      ...[0, 1, 2].map(i => [
        Forme.sphere(0.0062, 6, 4),
        '#6f9a4c',
        Forme.place(0.005 * Math.sin(i * 2.1), 0.012 + 0.009 * i, 0.005 * Math.cos(i * 2.1), 0.5, 0.35, 1.3, 0, i * 2.1)
      ])
    ]),
    SUR_TELEPHONE ? 30 : 66
  );
const lqTous = [lqJeune, lqNu, lqRonce, lqSouche, lqTronc, lqEpilobe];
Z2M.push(lqNu, lqRonce, lqEpilobe);
lisieresQuiBougent.brancher();
