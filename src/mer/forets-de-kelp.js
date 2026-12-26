/* ================= v312 : les forêts de kelp =================
   Les vagues que l'on voit en surface descendent dans la forêt : le haut des algues part le premier, le pied à peine, et l'onde passe d'un bord à l'autre.
   Des alevins vivent sous la canopée, là où les feuilles se couchent ; quand une ombre passe, ils se serrent contre les tiges et les demoiselles descendent.
   Les loutres s'enroulent dans une algue pour dormir. Et là où les oursins ont trop brouté, la forêt n'est plus que des souches, le temps de repousser. */
const KEN = SUR_TELEPHONE ? 9 : 16;
class ForetsDeKelp extends Systeme {
  st = { abris: 0, refuges: 0, coupees: 0 };
  /* les deux grands trains de la surface (voir WVGL), pour que l'algue suive la vague qu'on voit */
  static TRAINS = [
    [new V3(23, 7, -11), 1.1, 1],
    [new V3(-9, 19, 15), -1.5, 0.6]
  ];
  D = [new V3(), new V3()];
  f = [0, 0];

  constructor() {
    super('KEL');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
  }

  vivre(dt) {
    if (!profondeurs.on) return;
    for (const F of profondeurs.F) {
      if (F.abri === undefined) {
        F.abri = 0;
        F.E = Array.from({ length: KEN }, (_, i) => ({
          k: i % F.A.length,
          u: i * 2.4,
          y: 0.72 + 0.26 * ((i * 0.618) % 1),
          q: 0.4 + 0.6 * ((i * 0.37) % 1)
        }));
        F.sm = sousLaSurface.F.find(s => Sphere.distance(s.p, F.c) < 0.12) || null;
      }
      if (F.c.dot(contemplation.vc) < 0.8) continue;
      if ((F.vue = (F.vue || 0) - dt) <= 0) {
        F.vue = 0.4;
        const m = !!ocean.menace(F.c, 0.13);
        if (m && !F.men) this.st.abris++;
        F.men = m;
      }
      F.abri += ((F.men ? 1 : 0) - F.abri) * Math.min(1, dt * (F.men ? 1.8 : 0.35));
      const v = F.sm ? F.sm.v : 1;
      F.A.forEach((a, i) => {
        /* une algue broutée au pied tombe ; elle repousse depuis sa souche */
        const debout = (i + 0.5) / F.A.length < (v - 0.45) / 0.45 ? 1 : 0.24;
        if (a.v === undefined) a.v = debout;
        if (debout < 1 && a.v > 0.9 && !a.cp) this.st.coupees++;
        a.cp = debout < 1;
        a.v += (debout - a.v) * Math.min(1, dt * (debout < 1 ? 0.25 : 0.05));
      });
    }
  }

  /* les vagues au-dessus d'un lieu ; à relire avant `pousser` */
  lire(p) {
    const T = ForetsDeKelp.TRAINS;
    for (let i = 0; i < 2; i++) {
      this.f[i] = T[i][0].dot(p) + vagues.t.value * T[i][1];
      this.D[i].copy(T[i][0]).addScaledVector(p, -T[i][0].dot(p)).normalize();
    }
    return this;
  }

  /* le déplacement de l'eau à une hauteur donnée : 0 au fond, 1 à la surface ; le bas répond après le haut */
  pousser(y, out) {
    const T = ForetsDeKelp.TRAINS,
      g = (0.05 + 0.075 * leVent) * y * (0.35 + 0.65 * y);
    out.set(0, 0, 0);
    for (let i = 0; i < 2; i++) out.addScaledVector(this.D[i], g * T[i][2] * Math.sin(this.f[i] - Math.sign(T[i][1]) * (1 - y) * 1.3));
    return out;
  }

  /* une algue entière : ses tronçons, puis la feuille couchée en surface */
  dresser(a, now) {
    this.lire(a.p);
    Dessin.repereEn(a.p, a.n, a.r - 0.004, 1);
    _keA.copy(_zM);
    Dessin.ajouter(prCra, _keA);
    _keI.copy(_keA).invert();
    const v = a.v ?? 1,
      N = Math.max(1, Math.round(PRS * v)),
      l = (a.d - 0.012) / PRS;
    const pli = (i, o) => {
      this.pousser(i / PRS, o).transformDirection(_keI);
      return o;
    };
    let x = 0,
      z = 0;
    const bout = v > 0.93 ? N + 3 : N;
    for (let i = 0; i < bout; i++) {
      let x1, z1, dy;
      const tige = i < N;
      if (tige) {
        const y = (i + 1) / PRS,
          m = this.pousser(y, _keP).length();
        if (m > 1e-6) pli(i + 1, _keP).multiplyScalar(m);
        x1 = _keP.x + 0.02 * Math.sin(a.ph + i * 1.1 + now * 0.13) * y;
        z1 = _keP.z + 0.02 * Math.cos(a.ph * 1.7 + i * 0.9 + now * 0.11) * y;
        dy = l;
      } else {
        /* couchée dans le sens de l'eau, elle monte et descend avec la vague */
        const w = a.ph + 0.35 * Math.sin(now * 0.21 + a.ph) + (i - N) * 0.22 * Math.sin(this.f[0]);
        x1 = x + Math.cos(w) * 0.13;
        z1 = z + Math.sin(w) * 0.13;
        dy = 0.012 * Math.sin(this.f[0] - (i - N) * 0.7);
      }
      const dx = x1 - x,
        dz = z1 - z,
        L = Math.hypot(dx, dy, dz);
      _keQ.setFromUnitVectors(UP, _keP.set(dx / L, dy / L, dz / L));
      _keB.compose(_keT.set(x, tige ? l * i : l * N, z), _keQ, _keS.set(1, L * 1.02, 1));
      Dessin.ajouter(prAlg, _keC.multiplyMatrices(_keA, _keB));
      x = x1;
      z = z1;
    }
  }

  /* là où l'eau porte un poisson */
  porter(p, y, out) {
    this.lire(p).pousser(y, _keP);
    return out
      .copy(p)
      .addScaledVector(_keP, 1 / R)
      .normalize();
  }

  /* les alevins de la canopée */
  montrerAlevins(F, now) {
    if (!F.E || F.c.dot(contemplation.vc) < 0.93) return;
    for (const e of F.E) {
      const a = F.A[e.k];
      if ((a.v ?? 1) < 0.8) continue;
      const u = e.u + now * (0.22 + 0.1 * e.q),
        r = (0.0025 + 0.011 * e.q * (0.8 + 0.2 * Math.sin(now * 0.6 + e.u))) * (1 - 0.78 * F.abri),
        y = e.y - 0.16 * F.abri + 0.02 * Math.sin(now * 0.7 + e.u);
      Sphere.decaler(a.p, r, u, _keT);
      Sphere.decaler(a.p, r, u + 0.4, _keS)
        .sub(_keT)
        .normalize();
      this.porter(_keT, y, _keT);
      Dessin.repereEn(_keT, _keS, a.r + a.d * y, 0.62, 0, 0, 0.16 * Math.sin(now * 11 + e.u));
      Dessin.ajouter(kePe, _zM);
    }
  }

  /* une loutre au repos s'enroule dans une feuille */
  enrouler() {
    for (const l of sousLaSurface.L) {
      if (!l.vp || (l.st !== 'flotte' && l.st !== 'radeau') || l.vp.dot(contemplation.vc) < 0.93) continue;
      Dessin.repereEn(l.vp, l.vh, l.vr + 0.036 * l.z, 1.5 * l.z);
      _keA.copy(_zM);
      for (const [z, g] of [
        [-0.012, 0.16],
        [0.02, -0.12]
      ]) {
        _keQ.setFromUnitVectors(UP, _keP.set(1, -0.02, g).normalize());
        _keB.compose(_keT.set(-0.075, 0, z - g * 0.075), _keQ, _keS.set(0.5, 0.15, 0.35));
        Dessin.ajouter(prAlg, _keC.multiplyMatrices(_keA, _keB));
      }
    }
  }

  /* la forêt la plus proche, pour un banc qui a peur */
  refuge(p, r = 0.3) {
    if (!profondeurs.on) return null;
    return Sphere.plusProcheParmi(
      profondeurs.F.map(F => ({ p: F.c, F })),
      p,
      r
    );
  }
}
const foretsDeKelp = new ForetsDeKelp();
const _keA = new THREE.Matrix4(),
  _keB = new THREE.Matrix4(),
  _keC = new THREE.Matrix4(),
  _keI = new THREE.Matrix4(),
  _keP = new V3(),
  _keT = new V3(),
  _keS = new V3(),
  _keQ = new THREE.Quaternion();
const kePe = Forme.enNombre(prPoi('#c9d8a0', '#f2f4d0', '#a8b860'), 3 * KEN);
prAll.push(kePe);
foretsDeKelp.brancher();
