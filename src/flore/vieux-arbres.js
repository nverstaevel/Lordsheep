/* ================= v316 : les vieux arbres =================
   Un arbre ne tombe pas du jour au lendemain. Des branches sèchent, des champignons montent le long du tronc, un creux s'ouvre, et quelqu'un s'y installe.
   Puis un jour de vent il se couche ; son tronc nourrit la terre, et de jeunes pousses prennent sa place au soleil. */
const VXMAX = SUR_TELEPHONE ? 7 : 11;
class VieuxArbres extends Systeme {
  st = { anciens: 0, creux: 0, tombes: 0, pousses: 0, nourris: 0 };
  L = [];
  t = 0;

  constructor() {
    super('VXA');
  }

  recommencer() {
    this.L = [];
    this.t = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  /* --- vieillir --- */
  vivre(dt) {
    if (relief.play || !vieDesPlantes.on || (this.t -= dt) > 0) return;
    const d = 2 - this.t;
    this.t = 2;
    this.L = this.L.filter(o => !o.t.dead && o.t.amt >= 1 && arbres.includes(o.t));
    const debut = !this.st.anciens;
    while (this.L.length < VXMAX) {
      const t = this.choisir();
      if (!t) break;
      this.L.push(this.accueillir(t, debut));
    }
    for (const o of this.L) {
      const avant = o.t.vx;
      o.t.vx = Math.min(1, avant + d / 1500);
      if (avant < 0.55 && o.t.vx >= 0.55) this.st.creux++;
      /* les nuits de vent, on l'entend travailler */
      if (o.t.vx > 0.9 && orages.s > 0.6 && Math.random() < 0.04 && o.t.p.dot(contemplation.vc) > 0.96) o.t.shk = 0.12;
    }
  }

  choisir() {
    let b = null,
      m = 0.35;
    for (const t of arbres) {
      if (t.dead || t.sap || t.doy || t.jeu || t.amt < 2 || t.vx !== undefined || Planete.estDesert(t.p)) continue;
      const a = (t.age || 0) + 0.25 * (t.s - 1);
      if (a > m && !this.L.some(o => Sphere.distance(o.t.p, t.p) < 0.22)) {
        m = a;
        b = t;
      }
    }
    return b;
  }

  accueillir(t, debut) {
    const g = n => (((t.r * 91.7 + n * 0.618) % 1) + 1) % 1;
    t.vx = debut ? 0.25 + 0.7 * g(1) : 0;
    this.st.anciens++;
    return {
      t,
      a: g(2) * TAU,
      qui: ['chouette', 'mesange', 'loir'][this.st.anciens % 3],
      B: [0, 1, 2, 3].map(i => ({
        a: g(3 + i) * TAU,
        y: 0.3 + 0.13 * i,
        i: 0.75 + 0.35 * g(9 + i),
        s: 0.8 + 0.5 * g(14 + i),
        n: 0.2 + i * 0.16
      })),
      P: [0, 1, 2, 3, 4].map(i => ({
        a: g(2) * TAU + 1.4 + 1.1 * (g(20 + i) - 0.5),
        y: 0.05 + i * 0.045,
        s: 1.15 - i * 0.12,
        n: 0.4 + i * 0.1
      })),
      ph: g(30) * 9,
      v: 0
    };
  }

  /* celui qui doit tomber : le plus usé */
  prochain() {
    let b = null;
    for (const o of this.L)
      if (o.t.vx > 0.8 && (!b || o.t.vx > b.vx) && !vieDesAbeilles.pris(o.t) && !z7Big(o.t) && !betes.squirrels.some(s => s.tree === o.t))
        b = o.t;
    return b;
  }

  /* un arbre se couche : le tronc reste, et la lumière revient au sol */
  coucher(t) {
    t.amt = 0;
    t.vig = 0;
    t.fall = 1;
    t.deadT = 0;
    if (t.vx !== undefined) this.st.tombes++;
    if (cercleDeVie.on) cercleDeVie.poserSurLeTronc(t);
    for (let i = 0; i < 4; i++) {
      const q = Sphere.autourDe(t.p, 0.026, Planete.convientALHerbe, 6);
      if (q && herbes.length < 78) {
        teintesDeNuit.herbe(q, 0.4);
        herbes[herbes.length - 1].bloom = 70;
      }
    }
  }

  /* le tronc a fini de se défaire : là où il était, une ou deux pousses */
  relever(l) {
    tracesDesSaisons.marquer(l.p, 0.03, TRA.terre, 1);
    if (arbres.length >= MAXT) return;
    const libre = q =>
        Planete.convientAuxFleurs(q) &&
        !arbres.some(t => !t.dead && t.amt >= 1 && Sphere.distance(t.p, q) < 0.026) &&
        !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < 0.026),
      q = Sphere.autourDe(l.p, 0.034, libre, 30);
    if (!q) return;
    ajouterRessource(arbres, MAXT, q.clone(), 0.08);
    const t = arbres[arbres.length - 1];
    t.sap = true;
    t.age = 0;
    this.st.pousses++;
  }

  /* --- à l'image --- */
  dessiner(rdt, now) {
    for (const m of vxAll) m.count = 0;
    if (relief.play || Dessin.auLoin(19)) return;
    const vc = contemplation.vc;
    for (const o of this.L) {
      const t = o.t;
      if (t.p.dot(vc) < 0.9 || t.amt < 1 || Regard.estCache(t.p)) continue;
      const S = Dessin.hauteurDuTronc(t),
        g = R * (1 + t.h);
      for (const b of o.B) {
        const k = Sphere.adoucir(b.n, b.n + 0.25, t.vx);
        if (k > 0.03) this.surLeTronc(vxBr, t, S, g, b.a, b.y, b.s * S * k, 0.6, b.i);
      }
      for (const p of o.P) {
        const k = Sphere.adoucir(p.n, p.n + 0.3, t.vx);
        if (k > 0.03) this.surLeTronc(vxPo, t, S, g, p.a, p.y, p.s * S * k, 0.97);
      }
      const k = Sphere.adoucir(0.5, 0.7, t.vx);
      if (k < 0.03) continue;
      this.surLeTronc(vxCr, t, S, g, o.a, 0.19, S * k, 0.98);
      if (k > 0.9 && positionDeVue.d < 19) {
        Dessin.fondu = Dessin.presence(16);
        this.locataire(o, S, g, rdt, now);
        Dessin.fondu = Dessin.presence(19);
      }
    }
    for (const m of vxAll) if (m.count) m.instanceMatrix.needsUpdate = true;
  }

  /* le repère d'un point de l'écorce : z sort du tronc, y monte */
  surLeTronc(m, t, S, g, a, y, s, r = 1, inc = 0) {
    const d = Dessin.rayonDuTronc(t, y * S) - 0.022 / R;
    _vxD.copy(offsetDirT(t.p, a));
    _vxP
      .copy(t.p)
      .addScaledVector(_vxD, d * r)
      .normalize();
    Dessin.repereEn(_vxP, _vxD, g + y * S, s, -inc);
    if (m) Dessin.ajouter(m, _zM);
  }

  /* quelqu'un habite là */
  locataire(o, S, g, rdt, now) {
    const nuit = Horloge.faitNuit(o.t.p),
      si = ecosysteme.si;
    if (o.qui === 'mesange') return this.mesanges(o, S, g, rdt, now);
    const dehors = o.qui === 'chouette' ? nuit : si === 3 || (nuit && si !== 3);
    /* la chouette sort la nuit ; le loir dort l'hiver et ne montre le nez que le soir */
    const but = o.qui === 'chouette' ? (dehors ? 0 : 1) : si === 3 ? 0 : nuit ? 1 : 0.0;
    o.v += (but - o.v) * Math.min(1, rdt * 0.7);
    if (o.v < 0.04) return;
    const regard = Dessin.parPaliers(now * 0.22 + o.ph),
      tete = 0.5 * Math.sin(regard * 2.3 + o.ph);
    this.surLeTronc(null, o.t, S, g, o.a, 0.19 + 0.004 * Math.sin(now * 1.1 + o.ph), S * 0.95, 0.72 + 0.24 * o.v);
    _zM.multiply(_vxM.makeRotationY(tete));
    if (o.qui === 'chouette') {
      Dessin.ajouter(vxCh, _zM);
      /* le jour elle garde les paupières presque closes */
      const bat = Math.sin(now * 0.31 + o.ph) > 0.86 ? 1 : 0.12;
      for (const k of [-1, 1]) {
        _vxM.makeScale(1, bat, 1).setPosition(k * 0.0125, 0.007, 0.0285);
        Dessin.ajouter(vxOe, _vxM.premultiply(_zM));
      }
    } else Dessin.ajouter(vxLo, _zM);
  }

  /* au printemps les mésanges font l'aller et retour, une chenille au bec */
  mesanges(o, S, g, rdt, now) {
    if (Horloge.faitNuit(o.t.p) || ecosysteme.si === 3) return;
    const presse = ecosysteme.si === 0 ? 1 : 0.35,
      u = (now * 0.075 * (0.5 + presse * 0.5) + o.ph) % 1;
    /* 0 → 0,2 : au bord du trou ; puis dehors, puis retour */
    const pose = u < 0.2,
      w = pose ? 0 : (u - 0.2) / 0.8,
      l = Math.sin(Math.PI * w);
    if (!pose && l > 0.995 && !o.pris) {
      o.pris = 1;
      this.st.nourris++;
    } else if (pose) o.pris = 0;
    const a = o.a + 0.7 * Math.sin(TAU * w),
      d = Dessin.rayonDuTronc(o.t, 0.17 * S) - 0.018 / R + (0.05 * l * S) / 1;
    _vxD.copy(offsetDirT(o.t.p, a));
    _vxP.copy(o.t.p).addScaledVector(_vxD, d).normalize();
    _vxE.copy(offsetDirT(o.t.p, o.a + 0.7 * Math.sin(TAU * Math.min(1, w + 0.02))));
    _vxQ
      .copy(o.t.p)
      .addScaledVector(_vxE, Dessin.rayonDuTronc(o.t, 0.17 * S) - 0.018 / R + 0.05 * Math.sin(Math.PI * Math.min(1, w + 0.02)) * S)
      .normalize()
      .sub(_vxP);
    if (pose) _vxQ.copy(_vxD).negate();
    _vxQ.addScaledVector(_vxP, -_vxQ.dot(_vxP)).normalize();
    const y = 0.165 * S + 0.12 * l + (pose ? 0 : 0.02 * Math.abs(Math.sin(now * 5 + o.ph)) * l);
    Dessin.repereEn(_vxP, _vxQ, g + y, 1.25, pose ? -0.7 : 0);
    Dessin.ajouter(vxMe, _zM);
    _vxN.copy(_zM);
    const b = pose ? 1.35 : 0.2 + 0.9 * Math.sin(now * 34 + o.ph);
    for (const k of [0, 1]) {
      Dessin.attacher(_vxM, _vxN, k ? -0.007 : 0.007, 0.015, 0, 0, k ? Math.PI : 0, (k ? -1 : 1) * (pose ? -b : b));
      Dessin.ajouter(vxAi, _vxM);
    }
  }

  raconter(L) {
    if (positionDeVue.d > 16) return;
    for (const o of this.L) {
      const v = o.t.vx;
      if (v < 0.3 || o.t.p.dot(contemplation.vc) < 0.96) continue;
      L.push({
        k: 'tronc',
        p: o.t.p,
        o: o.t,
        t:
          v > 0.93
            ? 'Un très vieil arbre. Il craque un peu quand le vent se lève'
            : v < 0.6
              ? 'Des branches sèches, des champignons : cet arbre devient vieux'
              : o.qui === 'chouette'
                ? 'L’arbre s’est creusé. Une chouette y passe ses journées'
                : o.qui === 'loir'
                  ? 'L’arbre s’est creusé. Un loir y dort'
                  : 'L’arbre s’est creusé. Des mésanges y élèvent leurs petits'
      });
    }
  }
}
const vieuxArbres = new VieuxArbres();
const _vxC = new THREE.Color('#9a8f6a'),
  _vxP = new V3(),
  _vxQ = new V3(),
  _vxD = new V3(),
  _vxE = new V3(),
  _vxM = new THREE.Matrix4(),
  _vxN = new THREE.Matrix4();
const vxCr = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.05, 12, 8), '#8a6a48', Forme.place(0, 0, 0, 0.8, 1.15, 0.2)],
      [Forme.sphere(0.041, 12, 8), '#2a1c14', Forme.place(0, 0, 0.0035, 0.78, 1.15, 0.2)]
    ]),
    VXMAX
  ),
  vxBr = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0.01, 0.02, 0.24), 0.017, 0.009, '#a39684'),
      Forme.branche(Forme.point(0.01, 0.02, 0.24), Forme.point(-0.02, 0.07, 0.38), 0.009, 0.003, '#b3a794'),
      Forme.branche(Forme.point(0.006, 0.015, 0.15), Forme.point(0.07, 0.05, 0.25), 0.008, 0.003, '#ab9e8b')
    ]),
    VXMAX * 4,
    0.003
  ),
  vxPo = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 10, 5), '#c98a4e', Forme.place(0, 0, 0.004, 1.1, 0.34, 0.85)],
      [Forme.sphere(0.036, 10, 5), '#f3e6cc', Forme.place(0, -0.005, 0.006, 1.1, 0.2, 0.88)],
      [Forme.sphere(0.022, 8, 4), '#a86a3a', Forme.place(0, 0.006, 0, 1.1, 0.34, 0.85)]
    ]),
    VXMAX * 5,
    0.0022
  ),
  vxCh = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 10, 8), '#a5815a', Forme.place(0, 0, 0, 1, 1.05, 0.85)],
      [Forme.sphere(0.0155, 9, 7), '#ead9bd', Forme.place(-0.0115, 0.006, 0.017, 1, 1.1, 0.55)],
      [Forme.sphere(0.0155, 9, 7), '#ead9bd', Forme.place(0.0115, 0.006, 0.017, 1, 1.1, 0.55)],
      [Forme.cone(0.0035, 0.01, 5), '#d8a545', Forme.place(0, -0.002, 0.028, 1, 1, 1, Math.PI * 0.85)]
    ]),
    VXMAX,
    0.0022
  ),
  vxOe = Forme.enNombre(Forme.assembler([[Forme.sphere(0.0058, 8, 6), '#241812', Forme.place(0, 0, 0, 1, 1, 0.5)]]), VXMAX * 2),
  vxLo = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.021, 9, 7), '#a99a8c', Forme.place(0, -0.006, 0, 1, 0.9, 1.15)],
      [Forme.sphere(0.009, 7, 5), '#c9beb2', Forme.place(-0.014, 0.011, -0.004, 1, 1, 0.4)],
      [Forme.sphere(0.009, 7, 5), '#c9beb2', Forme.place(0.014, 0.011, -0.004, 1, 1, 0.4)],
      [Forme.sphere(0.0045, 7, 5), '#1c1512', Forme.place(-0.0095, -0.001, 0.018)],
      [Forme.sphere(0.0045, 7, 5), '#1c1512', Forme.place(0.0095, -0.001, 0.018)],
      [Forme.sphere(0.0032, 6, 4), '#d98a8a', Forme.place(0, -0.007, 0.0245)]
    ]),
    VXMAX,
    0.002
  ),
  vxMe = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.012, 8, 6), '#e8cf52', Forme.place(0, 0.011, 0, 0.9, 0.9, 1.3)],
      [Forme.sphere(0.011, 8, 5), '#7f9a68', Forme.place(0, 0.015, -0.003, 0.95, 0.75, 1.3)],
      [Forme.sphere(0.0088, 8, 6), '#26344a', Forme.place(0, 0.02, 0.014)],
      [Forme.sphere(0.0048, 6, 5), '#ffffff', Forme.place(-0.0052, 0.0185, 0.0165)],
      [Forme.sphere(0.0048, 6, 5), '#ffffff', Forme.place(0.0052, 0.0185, 0.0165)],
      [Forme.cone(0.0018, 0.006, 4), '#2a2a30', Forme.place(0, 0.0195, 0.025, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.007, 0.002, 0.02), '#5f7a90', Forme.place(0, 0.014, -0.023)]
    ]),
    VXMAX,
    0.0018
  ),
  vxAi = Forme.enNombre(Forme.assembler([[Forme.sphere(0.011, 7, 4), '#6f8aa0', Forme.place(0.01, 0, 0, 1.2, 0.16, 0.7)]]), VXMAX * 2);
const vxAll = [vxCr, vxBr, vxPo, vxCh, vxOe, vxLo, vxMe, vxAi];
for (const m of vxAll) m.count = 0;
vieuxArbres.brancher();
