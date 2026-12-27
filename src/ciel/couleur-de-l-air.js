/* ================= v426 : la couleur de l'air =================
   Entre nous et les collines, il y a de l'air, et l'air a une couleur : rose au lever, presque rien à midi, miel le soir, puis violet, puis bleu profond.
   Il s'épaissit avec la brume et la pluie. Ce qui est loin s'y dissout un peu, et l'on sent la distance. */
class CouleurDeLAir extends Systeme {
  on = 1;
  k = 0;
  c = new THREE.Color('#bfe0f2');
  st = {};

  constructor() {
    super('CDA');
  }

  /* [hauteur du soleil, couleur, épaisseur], du plus noir au plus clair ; le matin et le soir n'ont pas le même air */
  static MATIN = [
    [-0.5, '#1b2858', 0.34],
    [-0.16, '#4a5590', 0.36],
    [-0.02, '#eab4b4', 0.4],
    [0.14, '#ffdcc0', 0.38],
    [0.4, '#cfe8f0', 0.26],
    [0.8, '#c4e4f4', 0.2]
  ];
  static SOIR = [
    [-0.5, '#1b2858', 0.34],
    [-0.16, '#5a4a8c', 0.38],
    [-0.02, '#d8849c', 0.42],
    [0.14, '#ffbf78', 0.42],
    [0.4, '#ffe6bc', 0.28],
    [0.8, '#c4e4f4', 0.2]
  ];

  static melange(T, e, out) {
    let i = 0;
    while (i < T.length - 2 && e > T[i + 1][0]) i++;
    const a = T[i],
      b = T[i + 1],
      u = clamp((e - a[0]) / (b[0] - a[0]), 0, 1);
    out.set(a[1]).lerp(_cdaK.set(b[1]), u);
    return lerp(a[2], b[2], u);
  }

  dessiner(rdt) {
    const vc = contemplation.vc,
      T = Horloge.montee({ p: vc }) > 0 ? CouleurDeLAir.MATIN : CouleurDeLAir.SOIR;
    let k = CouleurDeLAir.melange(T, vc.dot(directionDuSoleil), _cdaC);
    if (Planete.pleut(vc)) {
      k += 0.16;
      _cdaC.lerp(_cdaK.set('#a8b4c0'), 0.45);
    }
    if (!this.on || relief.play || plongee.on || sousLaTerre.on) k = 0;
    const v = Math.min(1, rdt * 0.9);
    this.k += (k - this.k) * v;
    this.c.lerp(_cdaC, v);
    const c = camera.position.length(),
      pres = Math.max(0, c - R),
      horizon = Math.sqrt(Math.max(0.5, c * c - R * R));
    AIRU.value.set(this.c.r, this.c.g, this.c.b, plongee.on || sousLaTerre.on ? 0 : this.k);
    /* où l'air commence à se voir, et sur quelle épaisseur */
    AIRD.value.set(pres, Math.max(0.8, horizon - pres));
  }
}
const couleurDeLAir = new CouleurDeLAir();
const _cdaK = new THREE.Color(),
  _cdaC = new THREE.Color();
couleurDeLAir.brancher();
