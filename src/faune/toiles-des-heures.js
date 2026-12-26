/* ================= v346 : les toiles, au fil des heures =================
   Neuve à l'aube et couverte d'eau ; à midi l'épeire se met à l'ombre, un fil dans la patte. Le vent casse un rayon, un renard emporte la moitié sans le savoir, une feuille s'y pose et tourne.
   Le soir elle décroche la feuille, mange ce qui reste, et recommence. */
class ToilesDesHeures extends Systeme {
  st = { fils: 0, dechirures: 0, feuilles: 0, refaites: 0 };

  constructor() {
    super('TDH');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
  }

  static jour() {
    return Math.floor(heureDuMonde / Horloge.DUREE_JOUR);
  }

  /* refaire la toile : tout ce qui manquait est oublié */
  refaire(W) {
    W.trou = null;
    W.fe = null;
    W.cas = 0;
    this.st.refaites++;
  }

  casser(W, i) {
    (W.trou = W.trou || new Set()).add(i);
    this.st.fils++;
  }

  vivre(dt) {
    if (relief.play || !petitsMondesDeNuit.on) return;
    for (const W of petitsMondesDeNuit.W) {
      if (W.p.dot(contemplation.vc) < 0.93) continue;
      const pl = Planete.pleut(W.p);
      /* après l'averse les fils restent lourds */
      W.mou = clamp((W.mou || 0) + (pl ? dt * 0.5 : -dt / 26), 0, 1);
      if (W.u < 1 || W.st === 'nid') continue;
      W.fil = (W.fil ?? rnd(4, 20)) - dt * (0.5 + Math.max(0, leVent - 0.7) * 3 + (pl ? 0.8 : 0));
      if (W.fil <= 0) {
        W.fil = rnd(9, 26);
        if ((W.trou ? W.trou.size : 0) < 16) this.casser(W, 15 + Math.floor(Math.random() * (PMT.length - 15)));
      }
      this.dechirer(W, dt);
      if (!W.fe && ecosysteme.si === 2 && Math.random() < dt * 0.012 * (0.5 + leVent)) {
        const a = rnd(0, TAU),
          r = rnd(0.03, 0.085);
        W.fe = { x: Math.cos(a) * r, y: Math.sin(a) * r, a: rnd(0, TAU), c: pick(['#e0a030', '#c85a28', '#d8c04a']), t: 0 };
        W.sec = 1.2;
        this.st.feuilles++;
      }
      if (W.fe) W.fe.t += dt;
    }
  }

  /* une bête passe au travers : tout un côté s'en va avec elle */
  dechirer(W, dt) {
    W.vt = (W.vt || 0) - dt;
    if (W.vt > 0) return;
    W.vt = 0.4;
    if (W.cas) return;
    for (const e of betes.toutesLesBetes()) {
      if (!e || !e.p || !e.moving || Sphere.distance(e.p, W.p) > 0.016) continue;
      W.cas = 1;
      W.sec = 2;
      const a = rnd(0, TAU),
        x = Math.cos(a),
        y = Math.sin(a);
      PMT.forEach((s, i) => {
        if (i > 3 && s.x * x + s.y * y > 0.02 + 0.03 * Math.sin(i * 3.1) ** 2) this.casser(W, i);
      });
      this.st.dechirures++;
      return;
    }
  }

  /* où se tient l'épeire : au milieu, ou sous un coin de feuille quand il pleut ou qu'il fait trop chaud */
  abri(W) {
    if (Planete.pleut(W.p) || W.mou > 0.6 || (ecosysteme.si === 1 && pmEl(W.p) > 0.72)) return [0.118, 0.122];
    return [0, 0];
  }

  /* les fils au soleil rasant : un peu d'arc-en-ciel, selon l'angle */
  couleur(W, s, i, now, out) {
    const el = pmEl(W.p),
      k = el > 0 ? 1 - Sphere.adoucir(0.12, 0.55, el) : 0;
    if (k < 0.02) return out.setScalar(s.t ? 0.95 : 0.8);
    const h = (s.a * 0.22 + i * 0.011 + 0.03 * leVent * Math.sin(now * 1.3 + W.pt)) % 1;
    return out.setHSL(h < 0 ? h + 1 : h, 0.75 * k, 0.8 + 0.08 * k);
  }

  dessiner(rdt, now) {
    tdFeuille.count = 0;
    if (!petitsMondesDeNuit.on || relief.play || positionDeVue.d > 17) return;
    for (const W of petitsMondesDeNuit.W) {
      const f = W.fe;
      if (!f || W.p.dot(contemplation.vc) < 0.9) continue;
      Dessin.repereEn(W.p, W.h, Planete.rayonDuSol(W.p) + 0.17, 1, 0.05 * leVent * Math.sin(now * 1.3 + W.pt));
      const k = Math.min(1, f.t * 3);
      /* elle tient par un fil, et tourne */
      Dessin.attacher(_tdM, _zM, f.x, f.y - 0.01, 0.004, 0, Math.sin(now * (0.7 + leVent)) * 1.2 * leVent, f.a);
      _tdM.scale(_zS.set(k, k, k));
      Dessin.ajouter(tdFeuille, _tdM, _souK.set(f.c));
    }
    tdFeuille.instanceMatrix.needsUpdate = true;
    if (tdFeuille.instanceColor) tdFeuille.instanceColor.needsUpdate = true;
  }
}
const toilesDesHeures = new ToilesDesHeures();
const _tdM = new THREE.Matrix4();
const tdFeuille = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.014, 7, 5), '#ffffff', Forme.place(0, -0.012, 0, 0.72, 1.2, 0.08)],
    [Forme.cylindre(0.0009, 0.0009, 0.016, 4), '#8a5a30', Forme.place(0, 0.008, 0)]
  ]),
  PMC.web,
  0.0012
);
toilesDesHeures.brancher();
