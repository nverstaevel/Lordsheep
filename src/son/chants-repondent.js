/* ================= v283 : des chants qui se répondent =================
   Quelqu'un chante. Un peu plus loin, un autre de la même espèce lui répond, plus bas, plus sourd. Parfois le premier reprend. */
class ChantsQuiSeRepondent extends Systeme {
  q = [];
  c = {};
  st = {};

  constructor() {
    super('RPD');
  }

  recommencer() {
    this.q = [];
    this.c = {};
    this.st = {};
  }

  ensuite(k, p, v) {
    if (this.z || !(v > 0.2) || !RPK.has(k) || !p || !contemplation.vc || plongee.on || sousLaTerre.on || this.q.length) return;
    const t = sortieAudio.ctx.currentTime;
    if ((this.c[k] || 0) > t || Math.random() > 0.45) return;
    this.c[k] = t + rnd(14, 26);
    let q = null,
      bd = 0;
    for (const o of musique.V)
      if (o[0] === k && o[1] !== p) {
        const d = Sphere.distance(o[1], p);
        if (d > 0.04 && d > bd) {
          bd = d;
          q = o[1];
        }
      }
    if (!q) q = Sphere.decaler(contemplation.vc, rnd(0.2, 0.32), rnd(0, TAU), new V3());
    const L = [[k, q, t + rnd(1.3, 2.2), 0.42]];
    if (Math.random() < 0.4) L.push([k, p, L[0][2] + rnd(1.5, 2.4), v * 0.7]);
    this.q = L;
  }

  jouer(now) {
    const Q = this.q[0];
    if (!Q || Q[2] > now) return;
    this.q.shift();
    if (leSilence.t > 0 || leSilence.r > 0) {
      this.q = [];
      return;
    }
    this.z = 1;
    try {
      Sons.voix(Q[0], Q[1], '', Math.max(0.22, Q[3] * clamp(1.3 - Sphere.distance(Q[1], contemplation.vc) * 2, 0.3, 1)));
    } finally {
      this.z = 0;
    }
    musique.vg = Math.max(musique.vg, 1);
    this.st[Q[0]] = (this.st[Q[0]] || 0) + 1;
  }
}
const chantsQuiSeRepondent = new ChantsQuiSeRepondent();
const RPK = new Set([
  'merle',
  'coucou',
  'owl',
  'birds',
  'frog',
  'wolf',
  'geai',
  'marmotte',
  'perdrix',
  'duck',
  'mouette',
  'goeland',
  'crow',
  'sheep',
  'deer',
  'milan',
  'fauvettelisiere',
  'peng',
  'macaque',
  'ibex',
  'woodpecker'
]);

chantsQuiSeRepondent.brancher();
