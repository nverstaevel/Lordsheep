/* ================= v326 : l'eau vue de près =================
   Un lac calme prend la couleur de ce qui l'entoure : les arbres de la rive y tremblent, le ciel s'y couche. En été on voit le fond ; à la fonte et après l'averse, l'eau charrie sa vase.
   Dessus, les gerris filent par à-coups et laissent un rond à chaque coup de patte ; dessous, une truite les regarde. */
const EDP = { value: new THREE.Vector4(1, 0.5, 0, 0) };
class EauDePres extends Systeme {
  G = [];
  t = 0;
  clair = 0.7;
  st = { ronds: 0, gobes: 0 };

  constructor() {
    super('EDP');
  }

  recommencer() {
    this.G = [];
    this.t = 0;
  }

  /* la limpidité : l'eau basse de l'été se dépose, la fonte et les orages la troublent */
  limpide() {
    const s = ecosysteme.si,
      f = ecosysteme.f,
      a = [0.4, 0.8, 0.95, 0.85, 0.4];
    return clamp(lerp(a[s], a[s + 1], f) - 0.4 * Math.min(1, orages.s || 0), 0.1, 1);
  }

  /* il leur faut une eau libre, tiède, sans averse */
  propice(l) {
    return ecosysteme.si !== 3 && ruisseaux.ice < 0.1 && !Planete.pleut(l.c) && l.c.dot(directionDuSoleil) > -0.1;
  }

  peupler() {
    const L = ruisseaux.L.filter(l => l.c.dot(contemplation.vc) > 0.97);
    this.G = this.G.filter(g => L.includes(g.l) && ruisseaux.L.includes(g.l));
    for (const l of L) {
      const n = this.propice(l) ? (SUR_TELEPHONE ? 6 : 10) : 0;
      let k = this.G.filter(g => g.l === l).length;
      while (k < n && this.G.length < 20) {
        const p = Sphere.decaler(l.c, l.r * rnd(0.45, 0.78), rnd(0, TAU), new V3());
        this.G.push({ l, p, h: Sphere.capAuHasard(p), t: rnd(0.2, 3), v: 0, k: 0, id: k });
        k++;
      }
    }
  }

  /* un coup de patte : il file, un rond reste derrière lui */
  filer(g) {
    const l = g.l,
      c = Sphere.distance(g.p, l.c) / l.r;
    if (c > 0.74 || c < 0.3) g.h.copy(c > 0.74 ? l.c : g.p).addScaledVector(g.p, -(c > 0.74 ? l.c : g.p).dot(g.p));
    if (g.h.lengthSq() < 1e-6 || c < 0.3) g.h.copy(Sphere.capAuHasard(g.p));
    g.h.normalize().applyAxisAngle(g.p, rnd(-0.9, 0.9));
    g.v = rnd(0.02, 0.045);
    g.t = Math.random() < 0.6 ? rnd(0.5, 1.1) : rnd(1.5, 5);
    this.rond(g.p, l, 0.045, 1);
  }

  rond(p, l, s, d) {
    this.st.ronds++;
    lancerParticule(2, p.clone().multiplyScalar(R * (1 + l.lv) + 0.016), p, 0, 0, d, s, '#fff');
  }

  /* la truite n'était pas loin */
  gober(g) {
    const t = ruisseauxVivants.on && ruisseauxVivants.T.find(t => t.l === g.l && !t.hid && t.k < 0 && Sphere.distance(t.p, g.p) < 0.012);
    if (!t || g.k < 1 || Math.random() > 0.25) return false;
    this.st.gobes++;
    this.rond(g.p, g.l, 0.17, 1.5);
    this.rond(g.p, g.l, 0.1, 1.1);
    Sons.bruit('plip', g.p);
    g.k = 0;
    g.t = rnd(6, 14);
    Sphere.decaler(g.l.c, g.l.r * rnd(0.5, 0.75), rnd(0, TAU), g.p);
    return true;
  }

  vivre(dt) {
    if (relief.play || !ruisseaux.on) return;
    if ((this.t -= dt) > 0) return;
    this.t = 1.5;
    this.clair += (this.limpide() - this.clair) * 0.08;
    if (positionDeVue.d < 18) this.peupler();
    for (const g of this.G) this.gober(g);
  }

  dessiner(rdt, now) {
    EDP.value.set(this.clair, clamp(leVent, 0.2, 1.6), now, relief.play || positionDeVue.d > 21 ? 0 : 1);
    edGe.count = 0;
    if (relief.play || !ruisseaux.on || positionDeVue.d > 15) return;
    for (const g of this.G) {
      const ok = this.propice(g.l);
      if ((g.t -= rdt) <= 0 && ok) this.filer(g);
      g.k = clamp(g.k + (ok && g.t < 5 ? rdt : -rdt), 0, 1);
      if (g.v > 0.0005) {
        g.p.addScaledVector(g.h, g.v * rdt).normalize();
        g.h.addScaledVector(g.p, -g.p.dot(g.h)).normalize();
        g.v *= Math.exp(-rdt * 4.5);
      }
      if (g.k <= 0) continue;
      Dessin.repereEn(g.p, g.h, R * (1 + g.l.lv) + 0.018, g.k);
      Dessin.ajouterSiPlace(edGe);
    }
    if (edGe.count) edGe.instanceMatrix.needsUpdate = true;
  }

  raconter(L) {
    for (const g of this.G)
      if (g.k > 0.5 && !(g.id % 4)) L.push({ k: 'gerris', p: g.p, o: g, t: 'Un gerris. L’eau le porte et garde la trace de ses pas' });
  }
}
const eauDePres = new EauDePres();
const edGe = Forme.enNombre(
  (() => {
    const L = [[Forme.sphere(0.006, 6, 5), '#3a3026', Forme.placeSimple(0, 0.007, 0, 0.6, 0.55, 2.4)]];
    /* deux grandes paires de pattes, en croix sur l'eau */
    for (const a of [0.6, -0.6]) {
      const g = new THREE.CylinderGeometry(0.0012, 0.0012, 0.058, 3);
      g.rotateZ(Math.PI / 2);
      g.rotateY(a);
      L.push([g, '#4a3d30', Forme.placeSimple(0, 0.004, 0)]);
    }
    return Forme.assembler(L);
  })(),
  20
);
eauDePres.brancher();
