/* ================= v410 : les grands voyageurs =================
   Au printemps, des anguilles pas plus larges qu'un brin d'herbe, transparentes, arrivent du large et remontent la rivière, à la file, par les nuits sans lune.
   Elles y passeront des années, cachées sous la berge. Puis une nuit de pluie, à l'automne, celles qui sont devenues argentées redescendent et traversent l'océan entier, jusqu'à l'endroit où elles sont nées. On ne les revoit pas. */
class Anguilles extends Systeme {
  on = 1;
  essai = 12;
  M = null;
  st = { arrivees: 0, departs: 0, rendues: 0 };

  constructor() {
    super('ANG');
  }

  recommencer() {
    this.M = null;
    this.essai = 12;
    for (const k in this.st) this.st[k] = 0;
  }

  peupler() {
    const r = (ruisseaux.R || []).filter(r => r.P.length > 14).sort((a, b) => b.P.length - a.P.length)[0];
    if (!r) return;
    const P = r.P.slice();
    if (Planete.altitude(P[0].p) > Planete.altitude(P[P.length - 1].p)) P.reverse();
    /* de l'embouchure au plus profond de la mer voisine */
    let m = null;
    for (let d = 0.02; d < 0.16 && !m; d += 0.02)
      for (let j = 0; j < 16 && !m; j++) {
        const q = Sphere.decaler(P[0].p, d, j * 0.393, _agA);
        if (Planete.altitude(q) < -0.025) m = q.clone();
      }
    if (!m) return;
    const f = SousLesVagues.meilleur(500, 410, (q, h) => {
      const d = Sphere.distance(q, m);
      return d > 0.25 && d < 0.9 ? -h : 0;
    });
    if (!f) return;
    const mer = SousLesVagues.route(m, f);
    this.f = mer[mer.length - 1];
    /* une seule route : la fosse, la mer, l'embouchure, la rivière */
    this.M = [...mer.reverse(), ...P.slice(0, Math.floor(P.length * 0.7)).map(o => o.p)];
    this.nm = mer.length;
    this.P = P;
    this.L = Array.from({ length: AGN.n }, (_, i) => ({
      i,
      u: 0,
      w: i,
      p: this.M[0].clone(),
      h: Sphere.capTire(this.M[0], () => 0.3),
      r: R,
      k: 0,
      ph: i * 2.4
    }));
    this.sens = 0;
  }

  vivre(dt) {
    if (!this.on || relief.play || !ocean.on) return;
    if (!this.M) {
      if (this.monTour(dt)) {
        this.essai = 16;
        this.peupler();
      }
      return;
    }
    const s = ArbreParArbre.saison(),
      nuit = Horloge.soleil(this.M[this.nm]) < 0.05,
      veut = s > 0.15 && s < 0.95 ? 1 : s > 2.1 && s < 2.85 ? -1 : 0;
    if (veut && veut !== this.sens && !this.L.some(o => o.k > 0.02)) {
      this.sens = veut;
      this.st[veut > 0 ? 'arrivees' : 'departs']++;
      this.L.forEach(o => {
        o.u = veut > 0 ? -0.012 * o.i : 1 + 0.012 * o.i;
        o.fini = 0;
      });
    }
    if (!veut && !this.L.some(o => !o.fini && o.k > 0.02)) this.sens = 0;
    if (!this.sens) return;
    const n = this.M.length - 1;
    for (const o of this.L) {
      if (o.fini) {
        o.k = Math.max(0, o.k - dt * 0.4);
        continue;
      }
      const enMer = o.u * n < this.nm,
        /* en rivière on n'avance que la nuit ; le jour, sous la berge */
        v = enMer ? 0.62 : nuit ? 0.34 : 0.02;
      o.v = v;
      o.u += (this.sens * dt * v * 1.35) / n;
      o.w += dt * (1.5 + v * 12);
      if ((this.sens > 0 && o.u >= 1) || (this.sens < 0 && o.u <= 0)) {
        o.fini = 1;
        if (this.sens < 0) this.st.rendues++;
        continue;
      }
      o.k = o.u < 0 || o.u > 1 ? 0 : Math.min(1, o.k + dt * 0.5);
      SousLesVagues.surRoute(this.M, o.u, _agA);
      SousLesVagues.surRoute(this.M, clamp(o.u + (this.sens * 0.3) / n, 0, 0.9999), _agB);
      _agB.addScaledVector(_agA, -_agA.dot(_agB));
      if (_agB.lengthSq() > 1e-12)
        o.h
          .lerp(_agB.normalize(), Math.min(1, dt * 2.5))
          .addScaledVector(_agA, -o.h.dot(_agA))
          .normalize();
      /* chacune à sa place dans la file, un peu à gauche, un peu à droite */
      o.p
        .copy(_agA)
        .addScaledVector(_agC.crossVectors(_agA, o.h), (enMer ? 0.0045 : 0.0016) * Math.sin(o.ph + o.w * 0.12))
        .normalize();
      const y = enMer
        ? clamp(R - (this.sens > 0 ? 0.13 : 0.3) + 0.03 * Math.sin(o.ph + o.w * 0.1), dpSol(o.p) + 0.05, R - 0.06)
        : ruisseauxVivants.rayon(o.p) - 0.001;
      o.r += (y - o.r) * Math.min(1, dt * 1.5);
    }
  }

  dessiner(rdt, now) {
    for (const m of agTous) m.count = 0;
    if (!this.M || !this.sens || Dessin.auLoin(17, distanceDeLaMer())) return;
    const gr = this.sens < 0,
      s = gr ? 1.5 : 0.75;
    for (const o of this.L) {
      if (o.k < 0.02 || !SousLesVagues.vu(o.p, 0.4) || Regard.estCache(o.p)) continue;
      const k = o.k * s * SousLesVagues.recul(o.p, o.r, 0.2);
      Dessin.repereEn(o.p, o.h, o.r, k);
      _agM.copy(_zM);
      /* le corps est une onde : chaque anneau suit celui de devant */
      for (let j = 0; j < AGS; j++) {
        const v = j / (AGS - 1),
          f = x => 0.016 * (0.25 + x) * Math.sin(o.w * 1.6 - x * 5.2),
          x = f(v),
          dx = (f(v + 0.05) - f(v - 0.05)) / 0.1;
        Dessin.attacher(_agN, _agM, x, 0, 0.055 - 0.125 * v, 0, -Math.atan2(dx, 0.125), 0);
        const e = (1 - 0.72 * v * v) * (j ? 1 : 0.92);
        _agN.scale(_agA.set(e, e, 1));
        Dessin.ajouter(gr ? agArgent : agVerre, _agN);
      }
      Dessin.ajouter(
        gr ? agTete : agTeteVerre,
        Dessin.attacher(_agN, _agM, 0.004 * Math.sin(o.w * 1.6), 0, 0.064, 0, 0.12 * Math.sin(o.w * 1.6 + 1), 0)
      );
    }
  }

  raconter(L) {
    if (!this.M || !this.sens || distanceDeLaMer() > 16) return;
    for (const o of this.L)
      if (o.k > 0.4 && Regard.estAutour(o.p, 0.12))
        L.push({
          k: 'lieu',
          p: o.p,
          o,
          t:
            this.sens > 0
              ? o.u * (this.M.length - 1) < this.nm
                ? 'Des civelles, claires comme du verre. Elles viennent de traverser l’océan'
                : 'Les civelles remontent la rivière, à la file, la nuit'
              : 'Une anguille argentée. Elle retourne là où elle est née, et n’en reviendra pas'
        });
  }
}
const anguilles = new Anguilles();
const AGN = SUR_TELEPHONE ? { n: 7 } : { n: 12 },
  AGS = 11;
const _agA = new V3(),
  _agB = new V3(),
  _agC = new V3(),
  _agM = new THREE.Matrix4(),
  _agN = new THREE.Matrix4();
const agAnneau = (c, v) =>
    Forme.assembler([
      [Forme.sphere(0.0062, 8, 6), c, Forme.place(0, 0, 0, 0.85, 1, 1.45)],
      [Forme.sphere(0.0056, 7, 5), v, Forme.place(0, -0.0016, 0, 0.8, 0.85, 1.4)],
      [
        Modelage.nageoire(
          [
            [0, 0.004],
            [0.0095, 0.004],
            [0.0085, 0.0084],
            [-0.0085, 0.0084],
            [-0.0095, 0.004]
          ],
          0.0012
        ),
        c,
        Forme.place(0, 0, 0)
      ]
    ]),
  agLaTete = (c, v, y) =>
    Forme.assembler([
      [Forme.sphere(0.0066, 9, 7), c, Forme.place(0, 0, 0, 0.88, 0.9, 1.7)],
      [Forme.sphere(0.0055, 8, 5), v, Forme.place(0, -0.0024, 0.0008, 0.85, 0.6, 1.6)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0028, 7, 5), y, Forme.place(k * 0.0042, 0.0016, 0.0052)],
        [Forme.sphere(0.0017, 6, 4), '#14181e', Forme.place(k * 0.0058, 0.0017, 0.0062)],
        [Forme.sphere(0.005, 7, 4), c, Forme.place(k * 0.0075, -0.0005, -0.0095, 0.85, 0.12, 0.6, 0, 0, k * 0.4)]
      ])
    ]);
const agArgent = Forme.enNombreAvecContour(agAnneau('#6d8296', '#eef4f8'), AGN.n * AGS, 0.0011),
  agTete = Forme.enNombreAvecContour(agLaTete('#6d8296', '#eef4f8', '#f4f0d8'), AGN.n, 0.0011),
  agMV = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false }),
  agVerre = Forme.enNombre(agAnneau('#d8f0f4', '#f6fdff'), AGN.n * AGS, agMV),
  agTeteVerre = Forme.enNombre(agLaTete('#d8f0f4', '#f6fdff', '#ffffff'), AGN.n, agMV);
const agTous = [agArgent, agTete, agVerre, agTeteVerre];
Z2M.push(agVerre, agTeteVerre);
anguilles.brancher();
