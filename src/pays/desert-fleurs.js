/* ================= v273 : le désert en fleurs =================
   Les graines attendaient sous le sable, parfois depuis des années. Il a plu une fois. En quelques jours tout est rose, blanc, violet ; puis le vent reprend tout, et elles attendent encore. */
class DesertEnFleurs extends Systeme {
  L = null;
  k = 0;
  fin = -1;
  cd = 0;
  n = 0;

  constructor() {
    super('DFL');
  }

  recommencer() {
    this.L = null;
    this.k = 0;
    this.fin = -1;
    this.an = -1;
  }

  vivre(dt) {
    if (relief.play || !enContemplation() || !biomes.des) return;
    const D = biomes.des;
    if (!this.L) {
      const rn = meGraine(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 273),
        T = Array.from({ length: 7 }, () => ({
          p: Sphere.decaler(D.p, D.r * 0.8 * Math.sqrt(rn()), rn() * TAU, new V3()),
          r: 0.03 + 0.035 * rn(),
          c: Math.floor(rn() * 4)
        }));
      this.L = [];
      for (let i = 0; i < dfN * 3 && this.L.length < dfN; i++) {
        const t = T[i % 7],
          p = Sphere.decaler(t.p, t.r * Math.sqrt(rn()), rn() * TAU, new V3());
        if (!Planete.estDesert(p) || Planete.altitude(p) < NIVEAU_DES_TERRES + 0.002) continue;
        this.L.push({ p, h: Sphere.capTire(p, rn), s: 0.8 + 0.7 * rn(), d: rn() * 0.4, c: rn() < 0.82 ? t.c : Math.floor(rn() * 4) });
      }
    }
    this.cd -= dt;
    if (this.cd <= 0) {
      this.cd = 1;
      if (
        (this.fin < heureDuMonde && Planete.pleut(D.p)) ||
        (this.an !== ecosysteme.year &&
          ecosysteme.si === 0 &&
          ecosysteme.f > 0.45 &&
          ecosysteme.f < 0.55 &&
          (((memoireDePlanete.m && memoireDePlanete.m.an) || 1) + ((memoireDePlanete.m && memoireDePlanete.m.seed) || 0)) % 2 === 0)
      ) {
        this.an = ecosysteme.year;
        this.fin = heureDuMonde + 60;
      }
    }
    const on = this.fin > heureDuMonde && this.fin < heureDuMonde + 61;
    this.k = clamp(this.k + (on ? dt / 25 : -dt / 40), 0, 1);
    if (this.k > 0.85 && contemplation.vc.dot(D.p) > 0.96) quatreBois.noter('dffleurs', contemplation.vc, 400);
  }

  dessiner(rdt, now) {
    dfM.count = 0;
    if (this.k < 0.02 || !this.L || relief.play || positionDeVue.d > 30) return;
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.9) continue;
      const k = Sphere.adoucir(0, 1, clamp(this.k * 1.4 - o.d, 0, 1));
      if (k < 0.03) continue;
      Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.004, o.s * k * 1.7, 0.06 * Math.sin(now * 1.7 + o.d * 20 + o.p.x * 30), 0);
      Dessin.ajouter(dfM, _zM, _plC.set(DFC[o.c]));
    }
    if (dfM.count) {
      dfM.instanceMatrix.needsUpdate = true;
      dfM.instanceColor.needsUpdate = true;
    }
  }

  signaler(L) {
    if (this.k > 0.4 && biomes.des) L.push({ k: 'desert', p: biomes.des.p, d: 13.6, w: 9 });
  }
}
const desertEnFleurs = new DesertEnFleurs();
const dfN = SUR_TELEPHONE ? 130 : 280,
  dfM = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.05, 0), 0.004, 0.003, '#7f9a56'),
      ...Array.from({ length: 6 }, (_, i) => [
        Forme.sphere(0.017, 6, 4),
        '#ffffff',
        Forme.place(0.02 * Math.cos(i * 1.047), 0.054, 0.02 * Math.sin(i * 1.047), 1.15, 0.28, 0.8, 0, -i * 1.047, 0)
      ]),
      [Forme.sphere(0.009, 6, 4), '#ffe07a', Forme.place(0, 0.058, 0)],
      [Forme.sphere(0.02, 6, 3), '#8aa862', Forme.place(0.018, 0.008, 0, 1.2, 0.25, 0.7)],
      [Forme.sphere(0.02, 6, 3), '#8aa862', Forme.place(-0.014, 0.008, 0.012, 1.2, 0.25, 0.7)]
    ]),
    dfN,
    0.0015
  );

const DFC = ['#f07ab4', '#fdf6f0', '#b487e8', '#ffc24a'];

desertEnFleurs.brancher();
