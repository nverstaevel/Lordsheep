/* ================= v257 : ce qui grimpe =================
   Le lierre monte aux vieux arbres, un peu plus haut chaque année. La mousse préfère le côté sans soleil. Et l'automne, une vigne vierge rougit avant tout le monde. */
class PlantesGrimpantes extends Systeme {
  V = new Map();
  t = 0;
  L = [];

  constructor() {
    super('LIE');
  }

  recommencer() {
    this.L = [];
  }

  vivre(dt) {
    if (relief.play || !enContemplation() || (this.t -= dt) > 0) return;
    this.t = 1.2;
    this.L = [];
    if (positionDeVue.d > 20) return;
    for (const t of arbres) {
      if (t.dead || t.sap || t.amt < 1.4 || t.p.dot(contemplation.vc) < 0.955) continue;
      const u = liSort(t);
      if (u < 0.55) this.L.push({ t, u, d: t.p.dot(contemplation.vc) });
    }
    this.L.sort((a, b) => b.d - a.d);
    if (this.L.length > 14) this.L.length = 14;
    if (this.L[0] && this.L[0].u < 0.3 && this.L[0].d > 0.9985 && positionDeVue.d < 14) quatreBois.noter('lilierre', this.L[0].t.p, 400);
  }

  dessiner(rdt, now) {
    liL.count = liU.count = 0;
    if (relief.play || positionDeVue.d > 19) return;
    const an = (memoireDePlanete.m && memoireDePlanete.m.an) || 1,
      pose = (t, a, y, s, m, c) => {
        const S = Dessin.hauteurDuTronc(t);
        Sphere.decaler(t.p, Dessin.rayonDuTronc(t, y * S) + 0.0002, a, _pl1);
        _pl2.copy(_pl1).sub(t.p).addScaledVector(_pl1, -_pl1.dot(_pl2));
        if (_pl2.lengthSq() < 1e-12) return;
        Dessin.repereEn(_pl1, _pl2.normalize(), Planete.rayonDuSol(t.p) + y * S, s);
        Dessin.ajouter(m, _zM, c);
      };
    for (const { t, u } of this.L) {
      if (t.dead) continue;
      const nord = t.p.y > 0 ? 1 : -1;
      if (u < 0.3) {
        const haut = Math.min(0.3, 0.1 + 0.03 * an + u * 0.2),
          n = SUR_TELEPHONE ? 7 : 11,
          vg = u > 0.2;
        for (let i = 0; i < n; i++) {
          const y = 0.02 + (haut * i) / n,
            a = u * 40 + 1.1 * Math.sin(i * 1.3 + u * 20) + ((i % 3) - 1) * 0.5;
          if (liL.count >= LIEN) return;
          const s = ecosysteme.si,
            f = ecosysteme.f;
          _plC.set(i % 2 ? '#4f8a3e' : '#3f7836');
          if (vg) {
            if (s === 2) _plC.lerp(_plD.set(i % 2 ? '#d8324a' : '#b8283c'), Sphere.adoucir(0, 0.22, f));
            else if (s === 3) continue;
            else if (s === 0) _plC.lerp(_plD.set('#a8d05a'), 1 - f);
          }
          pose(t, a, y, (0.75 + 0.3 * Math.sin(i * 7 + u * 9)) * (1 - (0.35 * i) / n), liL, _plC);
        }
        if (vg && ecosysteme.si === 2 && lieRouge(t)) quatreBois.noter('livigne', t.p, 300);
      } else {
        for (let i = 0; i < 4; i++) {
          if (liU.count >= LIEN >> 1) break;
          let a = 0,
            b = -9;
          for (let k = 0; k < 6; k++) {
            const y = Sphere.decaler(t.p, 0.01, k * 1.047, _pl2).y * nord;
            if (y > b) {
              b = y;
              a = k * 1.047;
            }
          }
          pose(t, a + (i - 1.5) * 0.42, 0.015 + 0.035 * ((i * 7 + u * 30) % 3), 0.9 + 0.3 * Math.sin(i + u * 50), liU);
        }
      }
    }
    for (const m of [liL, liU])
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }
}
const plantesGrimpantes = new PlantesGrimpantes();
const LIEN = SUR_TELEPHONE ? 60 : 130,
  liL = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 5, 3), '#ffffff', Forme.place(0, 0, 0.004, 1, 1.1, 0.28)],
      [Forme.sphere(0.02, 5, 3), '#dcdcdc', Forme.place(0.026, 0.02, 0.003, 1, 1.1, 0.28)],
      [Forme.sphere(0.021, 5, 3), '#eeeeee', Forme.place(-0.024, 0.026, 0.003, 1, 1.1, 0.28)],
      [Forme.sphere(0.018, 5, 3), '#d2d2d2', Forme.place(0.004, 0.048, 0.003, 1, 1.1, 0.28)]
    ]),
    LIEN,
    0.0022
  ),
  liU = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 6, 4), '#6f9c3e', Forme.place(0, 0, 0, 1, 1.5, 0.22)],
      [Forme.sphere(0.022, 6, 4), '#86b34c', Forme.place(0.02, 0.034, 0.002, 1, 1.2, 0.22)]
    ]),
    LIEN >> 1,
    0
  );
/* chaque arbre a son sort, écrit dans sa place */
const liSort = t => {
  const x = Math.sin(t.p.x * 917.3 + t.p.y * 331.7 + t.p.z * 711.1) * 43758.5;
  return x - Math.floor(x);
};

const lieRouge = t => ecosysteme.f > 0.1 && ecosysteme.f < 0.5 && t.p.dot(contemplation.vc) > 0.998 && positionDeVue.d < 14;
plantesGrimpantes.brancher();
