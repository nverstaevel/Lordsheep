/* ================= v259 : du torrent au delta =================
   Là-haut, l'eau est blanche entre les pierres. En bas, elle ne sait plus par où aller : elle pose son sable en éventail, et des petits échassiers marchent dessus. */
class TorrentEtDelta extends Systeme {
  D = [];
  T = null;
  src = null;
  st = {};

  constructor() {
    super('DLT');
  }

  recommencer() {
    this.src = null;
    this.D = [];
    this.T = null;
  }

  vivre(dt) {
    if (relief.play || !enContemplation() || !ruisseaux.on) return;
    if (this.src !== ruisseaux.P) this.fait();
    for (const D of this.D)
      if (D.p.dot(contemplation.vc) > 0.99) {
        if (positionDeVue.d < 15) quatreBois.noter('dldelta', D.p);
        for (const o of D.O) {
          if ((o.t -= dt) <= 0) {
            o.t = o.go ? rnd(0.6, 2.2) : rnd(0.3, 0.9);
            o.go = !o.go;
            if (Math.random() < 0.4 || Math.abs(o.x) > 0.38) o.h = o.x > 0 ? -1 : 1;
          }
          if (o.go) o.x = clamp(o.x + o.h * dt * 0.16, -0.42, 0.42);
        }
      }
  }

  dessiner(rdt, now) {
    dlE.count = dlB.count = dlO.count = 0;
    if (relief.play || !ruisseaux.on || !this.T || positionDeVue.d > 24) return;
    const nu = 1 - 0.6 * Horloge.partDeNuit(contemplation.vc);
    if (ruisseaux.ice < 0.7)
      for (const o of this.T) {
        if (o.p.dot(contemplation.vc) < 0.965 || dlE.count >= DLN - 2) continue;
        for (let j = 0; j < 2; j++) {
          const u = (now * (0.5 + o.s * 0.4) + o.i * 0.37 + j * 0.5) % 1,
            l = ((o.i * 7 + j * 5) % 9) / 9 - 0.5;
          _pl1
            .copy(o.p)
            .addScaledVector(o.d, (u - 0.5) * 0.011)
            .addScaledVector(o.n, (l * 1.3 * (o.w || o.w0)) / R)
            .normalize();
          const s = Math.sin(Math.PI * u) * clamp((o.s - 0.15) * 2, 0.25, 1) * (o.w || o.w0);
          Dessin.repereEn(_pl1, o.d, ruisseauxVivants.rayon(_pl1) + 0.012, 1);
          _zM.scale(_pl2.set(0.3 * s, 1, 0.95 * s));
          Dessin.ajouter(dlE, _zM, _plC.setRGB(nu, nu, nu));
        }
      }
    for (const D of this.D) {
      if (D.p.dot(contemplation.vc) < 0.94) continue;
      const m = littoral.n || 0;
      for (const b of D.B) {
        Dessin.repereEn(b.p, b.h, R * (1 + MEU.value) + 0.022 + b.z * 0.3, b.s * 2);
        Dessin.ajouter(dlB, _zM);
      }
      if (D.p.dot(directionDuSoleil) > -0.1)
        for (const o of D.O) {
          const b = o.b;
          if (dlO.count >= 18) break;
          _pl1.copy(b.p).addScaledVector(b.h, 0);
          _pl3.crossVectors(b.p, b.h).normalize();
          _pl1.addScaledVector(_pl3, (o.x * b.s * 1.5) / R).normalize();
          const h = _pl2.copy(_pl3).multiplyScalar(o.h);
          Dessin.repereEn(
            _pl1,
            h,
            R * (1 + MEU.value) +
              0.022 +
              b.z * 0.3 +
              b.s * 0.13 * Math.sqrt(1 - o.x * o.x * 1.6) +
              (o.go ? 0.006 * Math.abs(Math.sin(now * 13)) : 0),
            1.25,
            !o.go && Math.sin(now * 2.6 + b.s * 40) > 0.2 ? 0.55 : 0
          );
          Dessin.ajouter(dlO, _zM);
        }
    }
    for (const m of [dlE, dlB, dlO])
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    for (const D of this.D)
      if (D.p.dot(contemplation.vc) > 0.97)
        for (const b of D.B) L.push({ k: 'lieu', p: b.p, o: b, t: 'Un banc de sable. La rivière l’a apporté grain par grain' });
  }

  signaler(L) {
    for (const D of this.D) L.push({ k: 'cascade', p: D.p, d: 13, w: 1.6 });
  }

  fait() {
    this.src = ruisseaux.P;
    this.D = [];
    this.T = [];
    const E = ruisseaux.R.filter(r => r.sea && r.P.length > 14)
        .sort((a, b) => b.area - a.area)
        .slice(0, 5),
      rn = meGraine(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 259);
    for (const r of E) {
      let i = r.P.length - 1;
      while (i > 4 && Planete.altitude(r.P[i].p) < NIVEAU_DES_TERRES) i--;
      const o = r.P[i],
        D = { p: o.p.clone(), d: o.d.clone(), B: [], O: [], w: o.w0 / R };
      for (let k = 0; k < 16 && D.B.length < 6; k++) {
        const a = (rn() - 0.5) * 1.7,
          x = 0.012 + 0.055 * rn(),
          h = o.d.clone().applyAxisAngle(o.p, a),
          q = o.p.clone().addScaledVector(h, x).normalize(),
          z = Planete.altitude(q);
        if (z > 0.004 || z < -0.03 || D.B.some(b => Sphere.distance(b.p, q) < 0.014)) continue;
        D.B.push({ p: q, h: h.addScaledVector(q, -h.dot(q)).normalize(), s: 0.16 + 0.17 * rn(), z: rn() * 0.03 });
      }
      for (let k = 0; k < Math.min(4, D.B.length); k++) D.O.push({ b: D.B[k], x: 0, z: 0, v: 1, t: rn() * 3, h: 1 });
      if (D.B.length > 1) this.D.push(D);
    }
    for (const o of ruisseaux.P) if (o.s > 0.2 && !o.lac) this.T.push(o);
  }
}
const torrentEtDelta = new TorrentEtDelta();
const DLN = SUR_TELEPHONE ? 60 : 130,
  dlE = Forme.enNombre(
    (() => {
      const g = new THREE.CircleGeometry(0.5, 9);
      g.rotateX(-Math.PI / 2);
      return g;
    })(),
    DLN,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.62, depthWrite: false })
  ),
  dlB = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.5, 12, 6), '#e8d6a4', Forme.place(0, 0, 0, 1, 0.16, 0.42)],
      [Forme.sphere(0.34, 10, 5), '#f1e3b8', Forme.place(0.05, 0.02, 0.02, 1, 0.17, 0.4)]
    ]),
    26,
    0.006
  );
const dlO = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.03, 8, 6), '#b49a78', Forme.place(0, 0.07, 0, 0.85, 0.85, 1.35)],
    [Forme.sphere(0.026, 7, 5), '#f4efe4', Forme.place(0, 0.062, 0.006, 0.8, 0.8, 1.2)],
    [Forme.sphere(0.017, 7, 5), '#a88c68', Forme.place(0, 0.1, 0.034)],
    [Forme.cone(0.0035, 0.032, 4), '#2c2620', Forme.place(0, 0.098, 0.062, 1, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.003, 4, 3), '#101010', Forme.place(0.012, 0.104, 0.042)],
    [Forme.sphere(0.003, 4, 3), '#101010', Forme.place(-0.012, 0.104, 0.042)],
    [Forme.cylindre(0.002, 0.002, 0.05, 4), '#3a332a', Forme.place(0.009, 0.025, 0)],
    [Forme.cylindre(0.002, 0.002, 0.05, 4), '#3a332a', Forme.place(-0.009, 0.025, 0)]
  ]),
  18,
  0.0024
);

torrentEtDelta.brancher();
