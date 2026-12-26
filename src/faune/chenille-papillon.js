/* ================= v345 : de la chenille au papillon =================
   Le tour complet, et personne n'en manque un morceau : un papillon goûte la feuille du bout des pattes, y colle ses œufs ; la chenille mange, change de peau deux fois, se pend ;
   puis des ailes froissées se déplient, un premier vol maladroit autour de la plante, et l'on s'en va. L'été d'après, il en revient un. */
class DeLaChenilleAuPapillon extends Systeme {
  st = { mues: 0, envols: 0, pontes: 0 };

  constructor() {
    super('CPA');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
  }

  /* la peau devient trop petite : un arrêt, une déchirure, et l'on sort plus grand. Vrai pendant la mue */
  muer(P, dt) {
    const pas = P.g > 0.82 ? 2 : P.g > 0.55 ? 1 : 0;
    if (pas > (P.mu || 0)) {
      P.mu = pas;
      P.mue = 6;
    }
    if (!(P.mue > 0)) return false;
    P.mue -= dt;
    P.moving = false;
    if (P.mue <= 0) {
      P.peau = P.y - 0.02;
      this.st.mues++;
    }
    return true;
  }

  static papillon(P, d) {
    const p = Sphere.decaler(P.p, d, rnd(0, TAU), new V3());
    return { p, h: Sphere.capAuHasard(p), y: d > 0 ? 0.5 : 0.2, t: 0, bat: 0, ph: rnd(0, 9), a: rnd(0, TAU) };
  }

  /* le premier vol : en rond, de plus en plus large ; il touche presque la fleur, il recommence */
  envol(P, dt) {
    const v = P.v || (P.v = DeLaChenilleAuPapillon.papillon(P, 0));
    v.t += dt;
    v.a += dt * (1.9 - v.t * 0.06);
    const r = 0.004 + 0.0016 * v.t;
    _cpA.copy(v.p);
    Sphere.decaler(P.p, r, v.a, v.p);
    v.h.copy(v.p).sub(_cpA).addScaledVector(v.p, -v.p.dot(v.h));
    if (v.h.lengthSq() < 1e-12) v.h.copy(P.h);
    v.h.normalize();
    v.y = 0.2 + 0.012 * v.t + 0.05 * Math.sin(v.t * 1.9) - 0.05 * Math.exp(-((v.t - 2) ** 2));
    if (v.t < 15) return false;
    if (contemplation.bf.length < MAXBF)
      contemplation.bf.push({ p: v.p.clone(), h: v.h.clone(), t: 0, life: 45, ph: v.ph, c: '#ff9a3c', k: 1 });
    P.v = null;
    this.st.envols++;
    return true;
  }

  /* une mère cherche la bonne plante, elle la goûte avec ses pattes avant de pondre */
  pondre(P, dt) {
    const v = P.v || (P.v = DeLaChenilleAuPapillon.papillon(P, 0.12));
    v.t += dt;
    const d = Sphere.distance(v.p, P.p);
    if (!v.pose) {
      _cpA.copy(P.p).sub(v.p).normalize();
      _cpA.addScaledVector(_cpB.crossVectors(v.p, _cpA), 0.8 * Math.sin(v.t * 2.6 + v.ph) * Math.min(1, d * 25));
      v.h
        .lerp(_cpA, Math.min(1, dt * 5))
        .addScaledVector(v.p, -v.p.dot(v.h))
        .normalize();
      v.p.addScaledVector(_cpA, Math.min(d, 0.013 * dt)).normalize();
      v.y += (0.15 + 0.03 * Math.sin(v.t * 2.2) + Math.min(0.25, d * 4) - v.y) * Math.min(1, dt * 2);
      if (d < 0.0035 || v.t > 40) {
        v.pose = 0.001;
        v.oe = 0;
      }
      return false;
    }
    v.pose += dt;
    if (v.pose < 9) {
      v.y += (0.152 - v.y) * Math.min(1, dt * 5);
      /* trois petits coups d'abdomen, trois œufs */
      const n = Math.min(3, Math.floor(Math.max(0, v.pose - 3) / 1.8));
      if (n > v.oe) {
        v.oe = n;
        P.oe = n;
        this.st.pontes++;
      }
      return false;
    }
    v.y += dt * 0.09;
    Animal.faireAvancer(v, 0.014, dt);
    if (v.pose < 14) return false;
    P.v = null;
    return true;
  }

  dessiner(rdt, now) {
    for (const m of cpAll) m.count = 0;
    if (!petitsMondesDeNuit.on || relief.play || positionDeVue.d > 17) return;
    for (const P of petitsMondesDeNuit.P) {
      if (P.p.dot(contemplation.vc) < 0.9) continue;
      const ve = 0.05 * leVent * Math.sin(now * 1.5 + P.ph);
      if (ecosysteme.si !== 3) {
        Dessin.repereEn(P.p, P.h, Planete.rayonDuSol(P.p) - 0.006, 1, ve, ve);
        _cpM.copy(_zM);
        if (P.oe && (P.st === 'oeuf' || P.st === 'pond'))
          for (let i = 0; i < P.oe; i++) {
            /* sous la deuxième feuille, à l'abri */
            Dessin.attacher(_cpN, _cpM, 0.034 * Math.cos(2.2) + 0.006 * (i - 1), 0.124, -0.03 * Math.sin(2.2) + 0.004 * (i % 2));
            Dessin.ajouter(cpOeuf, _cpN);
          }
        if (P.peau && (P.st === 'mange' || P.st === 'pend')) {
          Dessin.attacher(_cpN, _cpM, 0, P.peau, 0.008, 0.2);
          Dessin.ajouter(cpPeau, _cpN);
        }
      }
      const v = P.v;
      if (v) {
        const pose = v.pose > 0 && v.pose < 9,
          s = v.t < 1 && P.st === 'pond' ? v.t : 1;
        Dessin.repereEn(
          v.p,
          Dessin.tourDeFace(v.p, v.h),
          Planete.rayonDuSol(v.p) + v.y,
          0.95 * s || 1e-4,
          pose ? -0.25 - 0.25 * Math.max(0, Math.sin((v.pose - 3) * 3.5)) : 0.1,
          0.12 * Math.sin(now * 2 + v.ph)
        );
        _cpM.copy(_zM);
        Dessin.ajouter(cpCorps, _cpM);
        const b = pose ? 1.15 + 0.25 * Math.sin(now * 2.2) : 0.35 + 0.95 * Math.sin(now * (P.st === 'envol' ? 13 : 16) + v.ph);
        for (const i of [0, 1]) {
          Dessin.attacher(_cpN, _cpM, 0, 0.002, 0, 0, 0, (i ? -1 : 1) * b);
          Dessin.ajouter(cpAiles[i], _cpN);
        }
      }
    }
    for (const m of cpAll) m.instanceMatrix.needsUpdate = true;
  }
}
const deLaChenilleAuPapillon = new DeLaChenilleAuPapillon();
const _cpA = new V3(),
  _cpB = new V3(),
  _cpM = new THREE.Matrix4(),
  _cpN = new THREE.Matrix4();
const cpOeuf = Forme.enNombre(Forme.assembler([[Forme.sphere(0.0034, 7, 6), '#fbf6d8', Forme.place(0, 0, 0, 1, 1.25, 1)]]), PMC.che * 3),
  cpPeau = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.006, 6, 5), '#d8d4c4', Forme.place(0, 0, 0, 0.8, 1.5, 0.5)],
      [Forme.sphere(0.0045, 6, 4), '#3a3530', Forme.place(0, 0.01, 0.001)]
    ]),
    PMC.che
  ),
  cpCorps = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.005, 7, 5), '#1d1512', Forme.place(0, 0, -0.008, 0.8, 0.8, 3.4)],
      [Forme.sphere(0.0048, 6, 5), '#1d1512', Forme.place(0, 0.001, 0.016)],
      [Forme.cylindre(0.0006, 0.0006, 0.022, 4), '#1d1512', Forme.place(0.005, 0.007, 0.026, 1, 1, 1, 1, 0.4, 0)],
      [Forme.cylindre(0.0006, 0.0006, 0.022, 4), '#1d1512', Forme.place(-0.005, 0.007, 0.026, 1, 1, 1, 1, -0.4, 0)]
    ]),
    PMC.che
  ),
  cpAiles = pmPap.map(m => Forme.enNombre(m.geometry, PMC.che)),
  cpAll = [cpOeuf, cpPeau, cpCorps, ...cpAiles];
Z2M.push(...cpAll);
deLaChenilleAuPapillon.brancher();
