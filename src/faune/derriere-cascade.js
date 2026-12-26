/* ================= v260 : derrière la cascade =================
   Un petit oiseau brun a fait son nid derrière le rideau d'eau. Il plonge à travers, se pose sur une pierre mouillée, fait trois révérences, et y retourne. */
class Cincle extends Systeme {
  O = [];
  src = null;

  constructor() {
    super('CIN');
  }

  recommencer() {
    this.src = null;
    this.O = [];
  }

  vivre(dt) {
    if (relief.play || !enContemplation() || !ruisseaux.on) return;
    if (this.src !== ruisseaux.F) this.fait();
    for (const o of this.O) {
      if (o.f.p.dot(contemplation.vc) < 0.9) continue;
      o.t -= dt;
      if (o.st === 'vol') {
        o.k += dt / 0.9;
        if (o.k >= 1) {
          o.st = o.vers;
          o.t = o.vers === 'nid' ? rnd(4, 8) : rnd(3, 7);
        }
        continue;
      }
      if (o.t > 0) continue;
      const y = q => (q === -1 ? Planete.rayonDuSol(o.f.foot.p) + Math.min(0.4, o.f.hd * 0.5) : Planete.rayonDuSol(o.P[q]) + 0.085);
      const d0 = o.st === 'nid' ? -1 : o.i;
      if (o.st === 'nid') {
        o.i = (Math.random() * 4) | 0;
        o.vers = 'pierre';
      } else o.vers = Math.random() < 0.45 ? 'nid' : ((o.i = (o.i + 1) % 4), 'pierre');
      const d1 = o.vers === 'nid' ? -1 : o.i;
      d0 < 0 ? ciNid(o, o.a) : o.a.copy(o.P[d0]);
      d1 < 0 ? ciNid(o, o.b) : o.b.copy(o.P[d1]);
      o.ya = y(d0);
      o.yb = y(d1);
      o.k = 0;
      o.st = 'vol';
      if (d1 < 0 && o.f.p.dot(contemplation.vc) > 0.992) {
        quatreBois.noter('cincle', o.f.p);
        Sons.bruit('flap', o.f.p);
      }
    }
  }

  dessiner(rdt, now) {
    cinM.count = cinA.count = cinP.count = 0;
    if (relief.play || !ruisseaux.on || positionDeVue.d > 20) return;
    for (const o of this.O) {
      if (o.f.p.dot(contemplation.vc) < 0.94) continue;
      for (const p of o.P) {
        Dessin.repereEn(p, tgFixe(p), Planete.rayonDuSol(p) + 0.03, 1);
        Dessin.ajouter(cinP, _zM);
      }
      if (o.st === 'nid' || o.f.p.dot(directionDuSoleil) < -0.12) continue;
      let ra = -1.2;
      if (o.st === 'vol') {
        const k = clamp(o.k, 0, 1);
        _pl1.copy(o.a).lerp(o.b, k).normalize();
        _pl2.copy(o.b).sub(o.a);
        _pl2.addScaledVector(_pl1, -_pl2.dot(_pl1));
        if (_pl2.lengthSq() < 1e-9) _pl2.copy(tgFixe(_pl1));
        Dessin.repereEn(_pl1, _pl2.normalize(), lerp(o.ya, o.yb, k) + 0.07 * Math.sin(Math.PI * k), 1.35, -0.1);
        ra = 1.1 * Math.sin(now * 34);
      } else {
        const p = o.P[o.i],
          u = (now * 1.1 + o.i) % 3,
          rv = u < 0.9 ? Math.abs(Math.sin(u * 10.5)) : 0;
        _pl2.copy(o.f.foot.p).sub(p);
        _pl2.addScaledVector(p, -_pl2.dot(p)).normalize();
        Dessin.repereEn(p, _pl2, Planete.rayonDuSol(p) + 0.094 + 0.012 - 0.02 * rv, 1.35, 0.32 * rv);
      }
      const M = _fdA.copy(_zM);
      Dessin.ajouter(cinM, M);
      for (const e of [1, -1]) {
        Dessin.attacher(_fdB, M, e * 0.022, 0.012, -0.002, 0, e > 0 ? 0 : Math.PI, ra);
        Dessin.ajouter(cinA, _fdB);
      }
    }
    for (const m of [cinM, cinA, cinP]) if (m.count) m.instanceMatrix.needsUpdate = true;
  }

  raconter(L) {
    for (const o of this.O)
      if (o.st === 'pierre' && o.f.p.dot(contemplation.vc) > 0.97)
        L.push({ k: 'cincle', p: o.P[o.i], o, t: 'Un cincle. Il habite derrière la cascade' });
  }

  fait() {
    this.src = ruisseaux.F;
    this.O = [];
    const rn = meGraine(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 260);
    for (const f of ruisseaux.F.slice(0, 4)) {
      const n = new V3().copy(f.foot.d),
        sd = new V3().crossVectors(f.foot.p, n).normalize(),
        P = [];
      for (let k = 0; k < 4; k++)
        P.push(
          f.foot.p
            .clone()
            .addScaledVector(n, 0.012 + 0.011 * k)
            .addScaledVector(sd, (k % 2 ? 1 : -1) * (((f.foot.w0 || 0.2) / R) * 0.9 + 0.003 * rn()))
            .normalize()
        );
      this.O.push({ f, P, i: 0, st: 'pierre', t: 2 + rn() * 3, k: 0, a: new V3(), b: new V3(), ya: 0, yb: 0 });
    }
  }
}
const cincle = new Cincle();
const cinM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.036, 9, 7), '#5a4234', Forme.place(0, 0, 0, 0.95, 0.95, 1.2)],
      [Forme.sphere(0.027, 8, 6), '#fdfaf2', Forme.place(0, -0.004, 0.022, 0.95, 0.95, 0.8)],
      [Forme.sphere(0.022, 8, 6), '#4a352a', Forme.place(0, 0.03, 0.03)],
      [Forme.cone(0.005, 0.02, 5), '#2a2420', Forme.place(0, 0.029, 0.056, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.018, 0.005, 0.034), '#463228', Forme.place(0, 0.012, -0.044, 1, 1, 1, 0.5)],
      [Forme.sphere(0.004, 4, 3), '#fff', Forme.place(0.013, 0.036, 0.041)],
      [Forme.sphere(0.004, 4, 3), '#fff', Forme.place(-0.013, 0.036, 0.041)],
      [Forme.cylindre(0.0025, 0.0025, 0.03, 4), '#8a7868', Forme.place(0.011, -0.04, 0)],
      [Forme.cylindre(0.0025, 0.0025, 0.03, 4), '#8a7868', Forme.place(-0.011, -0.04, 0)]
    ]),
    4,
    0.0026
  ),
  cinA = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.03, 7, 4), '#4e392c', Forme.place(0.028, 0, 0, 1.15, 0.12, 0.75)]]),
    8,
    0.0022
  ),
  cinP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 9, 6), '#7f8a86', Forme.place(0, 0, 0, 1.2, 0.62, 1)],
      [Forme.sphere(0.062, 8, 5), '#6f9a4c', Forme.place(-0.012, 0.016, -0.01, 1.1, 0.6, 0.95)]
    ]),
    16,
    0.006
  );

const ciNid = (o, out) => out.copy(o.f.foot.p).addScaledVector(o.f.foot.d, -0.004).normalize();

cincle.brancher();
