/* ================= v393 : le dégel de la toundra =================
   La neige s'en va par taches. Dessous, le sol reste gelé : l'eau ne peut pas descendre, elle s'étale en dizaines de petites mares rondes où flottent les derniers glaçons.
   Alors les linaigrettes sortent leurs flocons de coton, les oies des neiges arrivent du sud en file, et chaque couple choisit un bord de mare. Au milieu de l'été, des boules de duvet jaune les suivent partout. */
class DegelDeLaToundra extends Systeme {
  static TEINTES = { bord: '#b9b08a', clair: '#6f9fb4', fond: '#3f6f8c', vase: '#6b5a40', sec: '#8f8458' };
  N = null;
  essai = 2;
  st = { arrivees: 0, eclosions: 0, departs: 0 };

  constructor() {
    super('DGT');
  }

  recommencer() {
    if (this.N) for (const n of this.N) n.retirer();
    this.N = null;
    this.essai = 2;
    this.ici = 0;
    this.nes = 0;
  }

  peupler() {
    const c = toundra.c,
      g = hasardSeme(Math.abs(Math.floor(c.x * 99991)) + 393),
      C = [];
    for (let i = 0; i < DGLN.mares; i++) {
      const r = 0.017 + 0.016 * g(),
        q = NappeDeSaison.creux(
          c,
          0.15,
          r * 0.8,
          q => convientALaToundra(q) && !C.some(o => Sphere.distance(o.q, q) < (o.r + r) * 0.8),
          g,
          70
        );
      if (q) C.push({ q, r });
    }
    if (!C.length) return;
    this.N = C.map(o => new NappeDeSaison(o.q, o.r, DegelDeLaToundra.TEINTES));
    const auBord = (n, k) => Sphere.decaler(n.c, n.r * k, g() * TAU, new V3());
    this.G = [];
    this.L = [];
    for (const n of this.N) {
      for (let i = 0; i < 3; i++) this.G.push({ n, p: auBord(n, 0.2 + 0.4 * g()), a: g() * TAU, s: 0.6 + 0.8 * g(), ph: g() * 9 });
      for (let i = 0; i < DGLN.coton / this.N.length; i++) {
        const p = auBord(n, 0.86 + 0.5 * g());
        if (convientALaToundra(p)) this.L.push({ p, h: Sphere.capTire(p, g), s: 0.8 + 0.5 * g(), ph: g() * 9 });
      }
    }
    this.O = this.N.slice(0, 3).flatMap((n, i) => {
      const a = g() * TAU;
      return [0, 1].map(k => ({
        n,
        i,
        k,
        a: a + k * 0.5,
        nid: Sphere.decaler(n.c, n.r * 1.08, a, new V3()),
        p: new V3(),
        h: Sphere.capTire(n.c, g),
        but: null,
        t: g() * 6,
        ph: g() * 9,
        m: 0
      }));
    });
    this.y = Sphere.capTire(c, g);
  }

  vivre(dt) {
    if (relief.play || !toundra.on || !toundra.c) return;
    if (!this.N) {
      if (!this.monTour(dt)) return;
      this.essai = 6;
      return this.peupler();
    }
    const s = (this.s = ArbreParArbre.saison());
    /* elles arrivent au printemps, repartent à l'automne */
    const la = s > 0.35 && s < 2.35 ? 1 : 0,
      v0 = this.ici;
    this.ici = clamp((this.ici || 0) + (la ? dt : -dt) / 14, 0, 1);
    if (!v0 && this.ici) this.st.arrivees++;
    if (v0 && !this.ici) this.st.departs++;
    const nes = s > 1.05 && la ? 1 : 0;
    if (nes && !this.nes) this.st.eclosions++;
    this.nes = nes;
    if (!this.ici || !Regard.estAutour(toundra.c, 0.5)) return;
    for (const o of this.O) {
      o.t -= dt;
      o.m = 0;
      const couve = s > 0.62 && s < 1.05 && !o.k;
      if (couve) {
        o.p.copy(o.nid);
        o.y = 1;
        continue;
      }
      o.y = 0;
      if (o.p.lengthSq() < 0.5) o.p.copy(o.nid);
      if (!o.but || o.t <= 0) {
        o.t = rnd(5, 13);
        const chef = o.k && nes ? this.O.find(x => x.i === o.i && !x.k) : null;
        o.but = chef
          ? Sphere.decaler(chef.p, 0.009, rnd(0, TAU), new V3())
          : Sphere.decaler(o.n.c, o.n.r * rnd(0.2, 1.25), rnd(0, TAU), new V3());
      }
      _dgl2.copy(o.but).addScaledVector(o.p, -o.p.dot(o.but));
      const d = _dgl2.length();
      if (d > 0.0015) {
        o.h.lerp(_dgl2.normalize(), Math.min(1, dt * 2.5)).normalize();
        o.p.addScaledVector(o.h, dt * 0.0045).normalize();
        o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
        o.m = 1;
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of dglTous) m.count = 0;
    if (!this.N) return;
    const s = this.s || 0,
      c = toundra.c;
    if (relief.play || !Regard.estAutour(c, 0.6)) {
      for (const n of this.N) n.m.visible = false;
      return;
    }
    const A = Sphere.adoucir,
      eau = A(0.12, 0.6, s) * (1 - 0.45 * A(1.2, 2, s)) + (s > 2.4 ? 0.2 * A(2.4, 2.9, s) : 0),
      gel = Math.max(1 - A(0.15, 0.5, s), A(2.45, 2.95, s));
    for (const n of this.N) n.regler(0.002 + 0.021 * eau, gel, A(0.3, 0.5, s) * (1 - A(2.5, 2.9, s)));
    if (Dessin.auLoin(19)) return;
    /* les glaçons du dégel, qui tournent et rapetissent */
    const gl = A(0.18, 0.32, s) * (1 - A(0.55, 1.05, s));
    if (gl > 0.03)
      for (const o of this.G) {
        if (o.n.profondeur(o.p) < 0.003) continue;
        Sphere.decaler(o.p, 0.0014, now * 0.15 + o.ph, _dgl1);
        Dessin.repereEn(
          _dgl1,
          this.y,
          o.n.rayonEn(_dgl1) + 0.004 + 0.0008 * Math.sin(now + o.ph),
          o.s * (0.35 + 0.65 * gl),
          0.03 * Math.sin(now * 0.8 + o.ph),
          0,
          o.a + now * 0.05
        );
        Dessin.ajouter(dglGlace, _zM);
      }
    const co = A(0.45, 0.95, s) * (1 - A(1.9, 2.4, s));
    if (co > 0.03)
      for (const l of this.L) {
        if (l.p.dot(contemplation.vc) < 0.93) continue;
        const v = leVent * (0.1 + 0.25 * rafaleEn(l.p)) * (1 + 0.6 * Math.sin(now * 2.2 + l.ph));
        Dessin.repereEn(l.p, l.h, Planete.rayonDuSol(l.p) - 0.002, l.s * (0.5 + 0.5 * co), 0.05, v);
        Dessin.ajouter(dglTige, _zM);
        const k = A(0.35, 0.8, co);
        if (k > 0.03) Dessin.ajouter(dglCoton, _zM);
      }
    if (this.ici) for (const o of this.O) this.peindreOie(o, s, now);
  }

  peindreOie(o, s, now) {
    const A = Sphere.adoucir,
      k = this.ici,
      vol = 1 - A(0, 1, clamp(k * 1.5 - 0.08 * (o.i * 2 + o.k), 0, 1));
    let y, h;
    if (vol > 0.002) {
      /* en file, par le même chemin du ciel */
      Sphere.decaler(o.p, 0, 0, _dgl1);
      _dgl1
        .copy(o.p)
        .addScaledVector(this.y, -0.5 * vol)
        .normalize();
      h = _dgl2.copy(this.y).multiplyScalar(s > 2 ? -1 : 1);
      h.addScaledVector(_dgl1, -_dgl1.dot(h)).normalize();
      y = Planete.rayonDuSol(o.p) + 0.9 * vol ** 0.8 + 0.012;
    } else {
      _dgl1.copy(o.p);
      h = o.h;
      const d = o.n.profondeur(o.p);
      y = d > 0.007 ? o.n.rayonEn(o.p) + 0.0015 : Math.max(Planete.rayonDuSol(o.p), o.n.rayonEn(o.p) - 0.006) + (o.y ? 0.007 : 0.0355);
    }
    const nage = vol < 0.002 && o.n.profondeur(o.p) > 0.007,
      mange = !vol && !o.m && !o.y ? Math.max(0, Math.sin(now * 0.6 + o.ph)) : 0;
    Dessin.repereEn(_dgl1, h, y + 0.006, TAILLES.oieDesNeiges, vol > 0 ? -0.08 : 0, o.m && !nage ? 0.07 * Math.sin(now * 7 + o.ph) : 0);
    _dglM.copy(_zM);
    Dessin.ajouter(dglOie, _dglM);
    Dessin.ajouter(
      dglCou,
      Dessin.attacher(
        _dglN,
        _dglM,
        0,
        0.0065,
        0.0125,
        vol > 0 ? 1.25 : o.y ? 0.35 : 1.75 * A(0.3, 0.8, mange),
        vol ? 0 : 0.5 * Math.sin(Dessin.parPaliers(now * 0.4 + o.ph) * 3) * (1 - mange)
      )
    );
    for (const c of [1, -1])
      Dessin.ajouter(
        dglAile[c > 0 ? 0 : 1],
        vol > 0.01
          ? Dessin.attacher(_dglN, _dglM, c * 0.007, 0.006, 0, 0, 0, c * 0.75 * Math.sin(now * 9 + o.ph))
          : Dessin.attacher(_dglN, _dglM, c * 0.0105, 0.004, 0.007, 0, c * 1.35, -c * 0.95)
      );
    if (!vol && !nage && !o.y)
      for (const c of [1, -1])
        Dessin.ajouter(dglPatte, Dessin.attacher(_dglN, _dglM, c * 0.0045, -0.0055, 0, o.m ? c * 0.6 * Math.sin(now * 7 + o.ph) : 0));
    if (o.y) {
      Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) + 0.001, 1.7);
      Dessin.ajouter(dglNid, _zM);
    }
    /* les petits, en file derrière la mère */
    if (this.nes && !o.k && !vol) {
      const t = 0.55 + 0.45 * A(1.05, 2, s);
      for (let i = 0; i < 4; i++) {
        Sphere.decaler(o.p, 0, 0, _dgl1);
        _dgl1.copy(o.p).addScaledVector(o.h, -0.0058 - 0.0034 * i);
        _dgl2.crossVectors(o.p, o.h);
        _dgl1.addScaledVector(_dgl2, 0.0012 * Math.sin(now * 1.3 + i * 1.9)).normalize();
        const d = o.n.profondeur(_dgl1);
        Dessin.repereEn(
          _dgl1,
          o.h,
          d > 0.003 ? o.n.rayonEn(_dgl1) + 0.002 : Planete.rayonDuSol(_dgl1) + 0.005,
          t * 1.6,
          0,
          o.m ? 0.12 * Math.sin(now * 11 + i) : 0,
          o.m ? 0 : 0.8 * Math.sin(now * 0.5 + i * 2)
        );
        Dessin.ajouter(dglPetit, _zM, _dglC.set('#f3d774').lerp(_dglD.set('#cfcac0'), A(1.4, 2, s)));
      }
    }
  }

  raconter(L) {
    if (!this.N || !Regard.estAutour(toundra.c, 0.4)) return;
    const s = this.s || 0;
    if (s > 0.15 && s < 2.5)
      for (const n of this.N)
        L.push({
          k: 'lieu',
          p: n.c,
          o: n,
          t: s < 0.7 ? 'Dessous, la terre est gelée : l’eau du dégel n’a nulle part où aller' : 'Une mare ronde, parmi cent autres'
        });
    if (this.L.length && s > 0.6 && s < 2.2)
      L.push({ k: 'lieu', p: this.L[0].p, o: this.L[0], t: 'Des linaigrettes. On dirait que la neige a oublié quelques flocons' });
    if (this.ici > 0.9)
      for (const o of this.O)
        L.push({
          k: 'lieu',
          p: o.p,
          o,
          t: o.y
            ? 'Une oie des neiges couve, le cou posé. L’autre surveille'
            : this.nes
              ? 'Les oisons suivent leur mère, où qu’elle aille'
              : 'Des oies des neiges. Elles ont traversé la moitié du monde pour cette mare'
        });
  }
}
const degelDeLaToundra = new DegelDeLaToundra();
const DGLN = SUR_TELEPHONE ? { mares: 4, coton: 26 } : { mares: 7, coton: 56 };
const _dgl1 = new V3(),
  _dgl2 = new V3(),
  _dglM = new THREE.Matrix4(),
  _dglN = new THREE.Matrix4(),
  _dglC = new THREE.Color(),
  _dglD = new THREE.Color();
const dglGlace = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0095, 0.0085, 0.005, 6), '#eaf6fb', Forme.place(0, 0, 0, 1.15, 1, 0.85)],
      [Forme.cylindre(0.0068, 0.0076, 0.0012, 6), '#ffffff', Forme.place(-0.0006, 0.0029, 0, 1.15, 1, 0.85)]
    ]),
    DGLN.mares * 3,
    0.002
  ),
  dglTige = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 5 }, (_, i) => {
        const a = i * 1.26,
          l = 0.03 + 0.008 * ((i * 0.618) % 1);
        return Forme.branche(
          Forme.point(Math.cos(a) * 0.003, 0, Math.sin(a) * 0.003),
          Forme.point(Math.cos(a) * 0.009, l, Math.sin(a) * 0.009),
          0.0007,
          0.0005,
          i % 2 ? '#8a9a52' : '#a0a860'
        );
      })
    ),
    DGLN.coton + 8
  ),
  dglCoton = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 5 }, (_, i) => {
        const a = i * 1.26,
          l = 0.03 + 0.008 * ((i * 0.618) % 1),
          x = Math.cos(a) * 0.009,
          z = Math.sin(a) * 0.009;
        return [
          [Forme.sphere(0.0043, 6, 5), '#ffffff', Forme.place(x, l + 0.0018, z, 1, 1.1, 1)],
          [Forme.sphere(0.0032, 6, 4), '#f1efe6', Forme.place(x + 0.0022, l - 0.001, z + 0.001, 1, 1.3, 1)]
        ];
      }).flat()
    ),
    DGLN.coton + 8
  ),
  dglOie = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0105, 10, 7), '#fbfaf5', Forme.place(0, 0.001, 0.001, 0.92, 0.86, 1.5)],
      [Forme.sphere(0.0065, 8, 6), '#ffffff', Forme.place(0, 0.0032, -0.0105, 0.85, 0.7, 1.4, 0.3)],
      [Forme.boite(0.0065, 0.0016, 0.0085), '#ecebe4', Forme.place(0, 0.0055, -0.0195, 1, 1, 1, 0.35)]
    ]),
    8,
    0.002
  ),
  dglCou = Forme.enNombre(
    Forme.assembler([
      Carrures.tube(
        [
          [new V3(0, -0.004, -0.003), 0.0052, '#fbfaf5'],
          [new V3(0, 0.0075, 0.0025), 0.0034, '#fbfaf5'],
          [new V3(0, 0.0165, 0.0022), 0.0029, '#fbf6ea'],
          [new V3(0, 0.0205, 0.0035), 0.0031, '#f8ead2']
        ],
        8,
        3
      ),
      [Forme.sphere(0.0041, 8, 6), '#f9ecd6', Forme.place(0, 0.0215, 0.005, 0.9, 0.95, 1.2)],
      [Forme.cone(0.0024, 0.0068, 6), '#ef8f86', Forme.place(0, 0.0208, 0.0112, 0.9, 1, 1.15, Math.PI / 2 + 0.12)],
      ...[1, -1].map(k => [Forme.sphere(0.0007, 5, 4), '#1a1614', Forme.place(k * 0.0033, 0.0226, 0.0068)])
    ]),
    8
  ),
  dglAile = [1, -1].map(k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.0085, 8, 4), '#ffffff', Forme.place(k * 0.0075, 0, 0, 1.15, 0.14, 0.85)],
        [Forme.sphere(0.0075, 8, 4), '#f6f5ef', Forme.place(k * 0.0165, 0, -0.0015, 1.1, 0.12, 0.7, 0, k * 0.15)],
        [Forme.sphere(0.0062, 7, 4), '#2c2a2c', Forme.place(k * 0.0245, 0, -0.0035, 1.15, 0.12, 0.6, 0, k * 0.35)]
      ]),
      8
    )
  ),
  dglPatte = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0.002, 0), Forme.point(0, -0.004, 0), 0.001, 0.0008, '#e08a80'),
      [Forme.sphere(0.0026, 6, 3), '#e08a80', Forme.place(0, -0.0044, 0.0014, 0.9, 0.2, 1.2)]
    ]),
    16
  ),
  dglPetit = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0038, 7, 5), '#ffffff', Forme.place(0, 0, 0, 0.9, 0.9, 1.25)],
      [Forme.sphere(0.0026, 7, 5), '#ffffff', Forme.place(0, 0.0042, 0.0032)],
      [Forme.cone(0.0009, 0.0024, 4), '#5a4a44', Forme.place(0, 0.0038, 0.0063, 1, 1, 1, Math.PI / 2)],
      ...[1, -1].map(k => [Forme.sphere(0.0005, 4, 3), '#1a1614', Forme.place(k * 0.0019, 0.0049, 0.0046)])
    ]),
    16
  ),
  dglNid = Forme.enNombre(
    Forme.assembler([
      [new THREE.TorusGeometry(0.0105, 0.0026, 5, 14), '#a58f62', Forme.place(0, 0.001, 0, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0095, 8, 4), '#e9e4d6', Forme.place(0, 0, 0, 1, 0.2, 1)]
    ]),
    4
  );
const dglTous = [dglGlace, dglTige, dglCoton, dglOie, dglCou, ...dglAile, dglPatte, dglPetit, dglNid];
Z2M.push(...dglTous.filter(m => m !== dglGlace && m !== dglOie));
degelDeLaToundra.brancher();
