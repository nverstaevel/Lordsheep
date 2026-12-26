/* ================= v219 : trouver sans chercher =================
   Aucun message. Ce qui se touche se montre : quelques martinets tournent autour d'un nuage où l'on peut monter, une trace fraîche luit un instant dans l'herbe, et l'étoile du berger, le soir, mène à l'heure bleue. */
class Trouvailles extends Systeme {
  s = null;
  t = 0;
  k = 0;
  L = Array.from({ length: 5 }, (_, i) => ({ a: i * 1.26, r: rnd(0.75, 1.15), h: rnd(-0.1, 0.3), v: rnd(0.8, 1.15), ph: rnd(0, 6) }));
  g = [];
  n = 0;

  constructor() {
    super('SGC');
  }

  recommencer() {
    this.s = null;
    this.k = 0;
  }

  dessiner(rdt, now) {
    const co =
      enContemplation() && !relief.play && !dansLesNuages.on && !heureBleue.on && vieNocturne.k < 0.5 && plongee.k < 0.5 && !sousLaTerre.on;
    if ((this.t -= rdt) <= 0) {
      this.t = 2;
      let b = null,
        bd = 0.55;
      if (co && positionDeVue.d > 13.6 && positionDeVue.d < 27 && dansLesNuages.estLibre())
        for (const s of averses) {
          if (s.dead || s.raining || !s.g || !s.g.visible || s.p.dot(directionDuSoleil) < 0.1) continue;
          const d = s.p.dot(contemplation.vc) + (s === this.s ? 0.15 : 0);
          if (d > bd) {
            bd = d;
            b = s;
          }
        }
      if (b !== this.s) {
        if (this.k < 0.05) this.s = b;
        else this.q = 1;
      } else this.q = 0;
    }
    const v = this.s && !this.q && co && !this.s.dead ? 1 : 0;
    this.k += (v - this.k) * Math.min(1, rdt * 1.2);
    if (this.q && this.k < 0.05) {
      this.q = 0;
      this.t = 0;
    }
    sgcO.count = 0;
    if (this.s && this.s.g && this.k > 0.03) {
      this.s.g.getWorldPosition(_sg1);
      const n = _sg2.copy(_sg1).normalize(),
        u = _sg3.set(n.y, -n.x, 0).normalize(),
        w = _sg4.crossVectors(n, u),
        sc = this.s.g.scale.x || 1;
      for (const o of this.L) {
        const a = o.a + now * o.v * 0.75,
          r = (o.r + 0.12 * Math.sin(now * 0.7 + o.ph)) * sc,
          c = Math.cos(a),
          s = Math.sin(a),
          h = o.h + 0.1 * Math.sin(now * 0.9 + o.ph);
        const px = _sg1.x + (u.x * c + w.x * s) * r + n.x * h,
          py = _sg1.y + (u.y * c + w.y * s) * r + n.y * h,
          pz = _sg1.z + (u.z * c + w.z * s) * r + n.z * h;
        const fx = w.x * c - u.x * s,
          fy = w.y * c - u.y * s,
          fz = w.z * c - u.z * s,
          k = 1.5 * this.k,
          b = 0.8 + 0.2 * Math.sin(now * (Math.sin(now * 0.8 + o.ph) > 0 ? 17 : 3) + o.ph),
          ic = -(u.x * c + w.x * s) * 0.5,
          id = -(u.y * c + w.y * s) * 0.5,
          ie = -(u.z * c + w.z * s) * 0.5;
        let ux = n.x + ic,
          uy = n.y + id,
          uz = n.z + ie;
        const ul = Math.hypot(ux, uy, uz);
        ux /= ul;
        uy /= ul;
        uz /= ul;
        const rx = uy * fz - uz * fy,
          ry = uz * fx - ux * fz,
          rz = ux * fy - uy * fx;
        _sgM.set(rx * k * b, ux * k, fx * k, px, ry * k * b, uy * k, fy * k, py, rz * k * b, uz * k, fz * k, pz, 0, 0, 0, 1);
        Dessin.ajouter(sgcO, _sgM, _sgK);
      }
    }
    /* une trace luit, une à la fois, lentement */
    let i = 0;
    if (co && positionDeVue.d < 16.5)
      for (const x of pistes.L) {
        if (i >= this.g.length) break;
        if (x.a < 1 || x.p.dot(contemplation.vc) < 0.93 || Regard.estCache(x.p) || Planete.estEnneige(x.p)) continue;
        const e = this.g[i++],
          q = Math.max(0, Math.sin(now * 0.55 + i * 1.9 + x.s * 9)) ** 6;
        e.position.copy(x.p).multiplyScalar(Planete.rayonDuSol(x.p) + 0.05);
        e.scale.setScalar(0.09 + 0.13 * q);
        e.material.opacity = 0.75 * q * Math.min(1, (x.v - x.a) / 10);
        e.visible = q > 0.02;
      }
    for (; i < this.g.length; i++) this.g[i].visible = false;
  }
}
const trouvailles = new Trouvailles();
const _sg1 = new V3(),
  _sg2 = new V3(),
  _sg3 = new V3(),
  _sg4 = new V3(),
  _sgM = new THREE.Matrix4(),
  _sgK = new THREE.Color('#ffffff');
const sgcO = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.03, 7, 5), '#3a3d4c', Forme.place(0, 0, 0, 0.7, 0.6, 2)],
    [Forme.sphere(0.045, 7, 4), '#343746', Forme.place(0.055, 0.004, 0, 1.4, 0.12, 0.5, 0, 0.35)],
    [Forme.sphere(0.045, 7, 4), '#343746', Forme.place(-0.055, 0.004, 0, 1.4, 0.12, 0.5, 0, -0.35)],
    [Forme.boite(0.03, 0.006, 0.05), '#343746', Forme.place(0, 0, -0.06)]
  ]),
  5,
  0.004
);
for (let i = 0; i < 5; i++) trouvailles.g.push(glowSprite('#fff2b8'));
/* le ciel aussi se touche */
function sgCiel(x, y) {
  if (x === undefined || relief.play || plongee.on || sousLaTerre.on || chargement.on) return false;
  if (dansLesNuages.on) {
    dansLesNuages.taper(x, y);
    return true;
  }
  if (cielDeNuit.k > 0.35 && !heureBleue.on && !vieNocturne.on) {
    _sg1.copy(etoN.position).project(camera);
    if (_sg1.z < 1 && Math.hypot((_sg1.x * 0.5 + 0.5) * innerWidth - x, (0.5 - _sg1.y * 0.5) * innerHeight - y) < 44) {
      bleVa();
      return true;
    }
  }
  if (!vieNocturne.on && dansLesNuages.taper(x, y)) return true;
  return false;
}

trouvailles.brancher();
