/* ================= v186 : la nuit, tout près =================
   Les nuits d'été ne sont jamais tout à fait noires : très haut, des nuages de glace attrapent encore le soleil, et brillent d'un bleu électrique.
   L'hiver, la neige rend sa lumière à la lune. Et dans l'herbe, deux petits points s'allument : quelqu'un vous regarde. */
class NuitToutPres extends Systeme {
  on = 1;
  C = [];
  k = 0;
  t = 0;
  st = {};
  e = 0;
  vu = 0;
  lu = 0;

  constructor() {
    super('NLC');
  }

  recommencer() {
    this.C = [];
    this.k = 0;
    this.st = {};
    this.ye = 0;
    this.lu = 0;
  }

  vivre(dt) {
    if (!this.on || !enContemplation()) return;
    const vc = contemplation.vc,
      e = vc.dot(directionDuSoleil);
    if ((this.t -= dt) <= 0) {
      this.t = 2;
      const ok = ecosysteme.si === 1 && ecosysteme.f < 0.9 && e < -0.1 && e > -0.62 && !Planete.pleut(vc) && Math.abs(vc.y) > 0.2;
      this.g = ok ? 1 : 0;
      if (ok && !this.C.length) {
        const s = nlS.copy(directionDuSoleil).addScaledVector(vc, -directionDuSoleil.dot(vc)).normalize(),
          b = nlB.crossVectors(vc, s);
        for (let k = 0; k < 2; k++)
          for (let i = 0; i < nlM.instanceMatrix.count / 2; i++) {
            const p = vc
              .clone()
              .addScaledVector(s, rnd(0.36, 0.62))
              .addScaledVector(b, (k ? 1 : -1) * rnd(0, 0.55))
              .normalize();
            this.C.push({ p, l: rnd(1.5, 3.2), h: rnd(4.2, 4.7), y: rnd(-0.14, 0.14), ph: rnd(0, 9) });
          }
      }
    }
    this.k = clamp(this.k + (this.g ? dt / 9 : -dt / 7), 0, 1);
    if (this.k <= 0 && !this.g) {
      this.C = [];
      this.vu = 0;
    }
    if (this.k > 0.9 && !this.vu && positionDeVue.d < 22) {
      this.vu = 1;
      this.noterVu('nlnuage', vc);
    }
  }

  dessiner(rdt, now) {
    nlM.count = 0;
    if (!this.on || !enContemplation() || relief.play || plongee.on) return;
    const vc = contemplation.vc,
      cp = camera.position;
    let n = 0;
    if (this.k > 0.02)
      for (const c of this.C) {
        const r = R + c.h,
          q = clamp((nlA.copy(c.p).multiplyScalar(r).distanceTo(cp) - 1.5) / 1.6, 0, 1) * this.k;
        if (q < 0.03) continue;
        nlB.crossVectors(directionDuSoleil, c.p).normalize().applyAxisAngle(c.p, c.y);
        Dessin.repereEn(c.p, nlB, r, c.l * 1.7);
        _nuM.copy(_zM);
        _nuM.scale(_zS.set(1, 1, 1.5));
        const o = q * (0.55 + 0.3 * Math.sin(now * 0.35 + c.ph));
        Dessin.ajouter(nlM, _nuM, nlK.setRGB(0.42 * o, 0.78 * o, 1.15 * o));
      }
    if (n || nlM.count) {
      nlM.instanceMatrix.needsUpdate = true;
      if (nlM.instanceColor) nlM.instanceColor.needsUpdate = true;
    }
    /* la pleine lune sur la neige : la nuit devient bleue et claire */
    const lu =
      Horloge.faitNuit(vc) && Planete.estEnneige(vc) && !Planete.pleut(vc) ? 0.5 - 0.5 * Math.cos(ambianceLumineuse.ph + Math.PI) : 0;
    this.lu += (lu - this.lu) * Math.min(1, rdt * 0.4);
    if (lu > 0.85 && this.lu > 0.8 && !this.lv && positionDeVue.d < 20) {
      this.lv = 1;
      this.noterVu('nlneige', vc);
    }
    if (!lu) this.lv = 0;
    if (!this.ye && positionDeVue.d < 14 && Horloge.faitNuit(vc)) {
      const e = [...betes.wolves, ...betes.foxes].find(e => e.p.dot(vc) > 0.992 && e.st !== 'sleep' && e.st !== 'rest');
      if (e) {
        this.ye = 1;
        this.noterVu('nlyeux', e.p);
      }
    }
  }

  /* les yeux qui luisent sont dans le dessin des bêtes elles-mêmes (vOe) : un œil fermé ne brille pas */
  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }
}
const nuitToutPres = new NuitToutPres();
const nlA = new V3(),
  nlB = new V3(),
  nlK = new THREE.Color(),
  nlS = new V3();
const nlM = Forme.enNombre(
  (() => {
    const g = new THREE.PlaneGeometry(1, 0.34, 10, 1);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      p.setY(i, -0.09 * Math.pow(x * 2, 2) * 0.5);
      p.setZ(i, p.getZ(i) + 0.07 * Math.sin(x * 9));
    }
    return g;
  })(),
  SUR_TELEPHONE ? 26 : 40,
  new THREE.MeshBasicMaterial({ map: nuTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0.8, ...LUEUR })
);
nlM.renderOrder = 2;

nuitToutPres.brancher();
