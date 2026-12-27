/* ================= v419 : des yeux qui brillent =================
   Un œil ne brille pas tout seul : il renvoie ce qu'on lui donne. À la pleine lune, ils s'allument quand on les croise en face ; les nuits sans lune, il n'en reste presque rien.
   Et dans les buissons, deux points apparaissent, clignent, se déplacent un peu. Si l'on approche, il n'y a jamais eu personne. */
class RegardsDansLaNuit extends Systeme {
  on = 1;
  Y = [];
  t = 4;
  st = { regards: 0, fuites: 0 };

  constructor() {
    super('RGN');
  }

  recommencer() {
    this.Y = [];
    this.t = 4;
    for (const k in this.st) this.st[k] = 0;
  }

  /* ce que la nuit offre à un œil : les étoiles d'abord, la lune surtout, si le ciel est ouvert */
  static lumiere() {
    return 0.16 + 0.95 * adoucirEntre(0.1, 0.85, Horloge.lune()) * (Planete.pleut(contemplation.vc) ? 0.4 : 1);
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const vc = contemplation.vc;
    for (const y of this.Y) {
      y.t -= dt;
      y.cl -= dt;
      if (y.cl < -0.14) y.cl = rnd(1.4, 5);
      /* il tourne la tête, il se penche pour mieux voir */
      if ((y.b -= dt) <= 0) {
        y.b = rnd(1.5, 4);
        y.dx = rnd(-0.0022, 0.0022);
        y.dy = rnd(-0.008, 0.012);
      }
      y.x += (y.dx - y.x) * Math.min(1, dt * 2);
      y.y += (y.dy - y.y) * Math.min(1, dt * 2);
      const pres = plongee.on || (_rgA.copy(y.p).multiplyScalar(y.r).distanceTo(camera.position) < 1.05 && positionDeVue.d < 13.2);
      if (pres && y.t > 0.3) {
        y.t = 0.3;
        this.st.fuites++;
      }
      y.k = clamp(y.k + (y.t > 0.3 ? dt * 0.7 : -dt * 4), 0, 1);
    }
    this.Y = this.Y.filter(y => y.t > 0 || y.k > 0);
    if ((this.t -= dt) > 0) return;
    this.t = rnd(3, 7);
    if (!Horloge.faitNuit(vc) || positionDeVue.d > 15.5 || this.Y.length >= 3 || RegardsDansLaNuit.lumiere() < 0.3 || !roncesEtHaies.L)
      return;
    /* un buisson, un pied d'arbre, pas trop près */
    const B = [...roncesEtHaies.L, ...arbres.filter(a => !a.dead && !a.sap && a.amt >= 1)].filter(b => {
      const d = Sphere.distance(b.p, vc);
      return d > 0.03 && d < 0.16 && !this.Y.some(y => Sphere.distance(y.p, b.p) < 0.03);
    });
    if (!B.length) return;
    const p = pick(B).p.clone(),
      g = Math.random() < 0.35;
    _rgA.copy(camera.position).addScaledVector(p, -p.dot(camera.position)).normalize();
    p.addScaledVector(_rgA, 0.0125)
      .addScaledVector(_rgB.crossVectors(p, _rgA), pick([-1, 1]) * 0.011)
      .normalize();
    this.Y.push({
      p,
      r: Planete.rayonDuSol(p) + (g ? 0.105 : 0.05),
      g,
      k: 0,
      t: rnd(7, 16),
      cl: 1.5,
      b: 1,
      x: 0,
      y: 0,
      dx: 0,
      dy: 0,
      c: pick(['#d8f08a', '#f4d070', '#a8f0c8', '#ffb070'])
    });
    this.st.regards++;
  }

  dessiner() {
    LUOL.value = RegardsDansLaNuit.lumiere();
    rgOeil.count = 0;
    if (!this.Y.length || relief.play) return;
    for (const y of this.Y) {
      if (y.k < 0.02 || Regard.estCache(y.p)) continue;
      const cl = y.cl < 0 ? 0.08 : 1,
        nuit = adoucirEntre(0, -0.12, y.p.dot(directionDuSoleil));
      _rgA.copy(camera.position).addScaledVector(y.p, -y.p.dot(camera.position)).normalize();
      _rgB.crossVectors(y.p, _rgA);
      for (const k of [1, -1]) {
        _rgC
          .copy(y.p)
          .addScaledVector(_rgB, k * (y.g ? 0.002 : 0.0013) + y.x)
          .normalize();
        Dessin.repereEn(_rgC, _rgA, y.r + y.y, (y.g ? 2 : 1.35) * y.k, 0, 0, 0, cl);
        Dessin.ajouter(rgOeil, _zM, _rgK.set(y.c).multiplyScalar(nuit * y.k * Math.min(1, LUOL.value)));
      }
    }
  }

  raconter(L) {
    if (positionDeVue.d > 15.5) return;
    for (const y of this.Y) if (y.k > 0.6) L.push({ k: 'lieu', p: y.p, o: y, t: 'Quelqu’un vous regarde. Vous ne saurez pas qui' });
  }
}
const regardsDansLaNuit = new RegardsDansLaNuit();
const _rgA = new V3(),
  _rgB = new V3(),
  _rgC = new V3(),
  _rgK = new THREE.Color();
const rgOeil = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.0042, 9, 7), '#ffffff', Forme.place(0, 0, 0, 1, 1, 0.5)],
    [Forme.sphere(0.0072, 9, 7), '#4a4a4a', Forme.place(0, 0, 0, 1, 1, 0.5)],
    [Forme.sphere(0.0125, 9, 7), '#161616', Forme.place(0, 0, 0, 1, 1, 0.5)]
  ]),
  6,
  new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, ...LUEUR })
);
Z2M.push(rgOeil);
regardsDansLaNuit.brancher();
