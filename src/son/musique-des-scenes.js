/* ================= v372 : la musique accompagne la scène =================
   Quand le regard se pose sur une histoire, la ballade la suit. Pour un affût elle retient son souffle et il ne reste qu'un cœur qui bat ; pour un nid, la harpe tresse des brins ;
   pour deux bêtes qui se retrouvent, le violoncelle vient marcher sous la flûte ; pour un jeu, l'air sautille. Et quand la scène s'achève, une phrase la referme. */
const HUMEURS_DE_SCENE = {
  chasse: 'tension',
  affut: 'tension',
  loup: 'tension',
  nid: 'ouvrage',
  terrier: 'ouvrage',
  ami: 'tendre',
  compagnon: 'tendre',
  rencontre: 'tendre',
  natal: 'tendre',
  soiree: 'tendre',
  voisin: 'tendre',
  approche: 'tendre',
  halte: 'tendre',
  cherche: 'attente',
  appelle: 'attente',
  egare: 'attente',
  exil: 'attente',
  jeu: 'jeu',
  bain: 'jeu',
  averse: 'jeu'
};
class MusiqueDesScenes extends Systeme {
  st = { tension: 0, ouvrage: 0, tendre: 0, attente: 0, jeu: 0, fins: 0 };
  /* l'humeur de la scène, sa force, et depuis quand on la regarde */
  h = '';
  k = 0;
  t = 1;
  depuis = 0;
  z = 0;
  fin = '';

  constructor() {
    super('MDS');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
    Object.assign(this, { h: '', k: 0, t: 1, depuis: 0, z: 0, fin: '' });
  }

  /* ce que l'on suit : la scène de la caméra, ou la bête choisie par la personne */
  static sujet() {
    const o = regardPose.o;
    if (o && (!o.vit || o.vit()) && HUMEURS_DE_SCENE[o.k]) return HUMEURS_DE_SCENE[o.k];
    const e = confortDeVue.fol && confortDeVue.fol.o;
    if (!e) return '';
    if (e.st === 'stalk' || e.st === 'chase' || e.st === 'flee') return 'tension';
    const c = e.cra || e.cax;
    return (c && !c.sec && HUMEURS_DE_SCENE[c.k]) || '';
  }

  dessiner(rdt) {
    if ((this.z -= rdt) > 0) return;
    this.z = 0.3;
    const h = sousLaTerre.on || plongee.on || chargement.on ? '' : MusiqueDesScenes.sujet();
    if (h === this.h) this.depuis += 0.3;
    else if (this.k < 0.12 || !this.h) {
      this.h = h;
      this.depuis = 0;
      if (h) this.st[h]++;
    } else if (this.depuis > 7 && !this.fin && !h) {
      this.fin = this.h;
      this.depuis = 0;
    }
    this.k = clamp(this.k + (h && h === this.h ? 0.09 : -0.12), 0, 1);
    if (!h && this.k <= 0) this.h = '';
    this.t = 1 + this.k * ({ tension: -0.05, ouvrage: 0.03, tendre: -0.04, attente: -0.07, jeu: 0.07 }[this.h] || 0);
  }

  /* [basse et nappe, accompagnement, chant] */
  force(F) {
    const W = {
      tension: [1, 0.45, 0.22],
      ouvrage: [0.9, 0.7, 0.9],
      tendre: [1, 0.9, 1],
      attente: [0.8, 0.5, 0.75],
      jeu: [0.9, 1.05, 1.05]
    }[this.h];
    if (W) for (let i = 0; i < 3; i++) F[i] *= 1 + (W[i] - 1) * this.k;
    return F;
  }

  jouer(A, t, s, bar, F) {
    const M = musique.bus,
      K = A.K,
      B = thBase(A),
      g = this.k * Math.max(0.5, F[0]);
    if (this.fin && s === 0) {
      this.fermer(A, t, B);
      return;
    }
    if (g < 0.1 || !this.h) return;
    const n = i => K[i % K.length] + 12 * Math.floor(i / K.length);
    if (this.h === 'tension') {
      /* un cœur, et une corde tenue tout bas */
      if (s % 6 === 0 || s % 6 === 1) {
        const w = s % 6 ? 0.6 : 1;
        tone('sine', 58, 41, t, 0.2, 0.085 * w * g, M, { a: 0.012, glide: 0.14 });
      }
      if (s === 0) musique.nombre('cello', B - 24 + K[0] + (A.r < 43 ? 12 : 0), t, 0.05 * g, Math.min(2.9, 11 * A.s), -0.2);
      if (s === 6 && bar % 2) musique.nombre('violon', B + K[2], t, 0.022 * g, Math.min(2.4, 5 * A.s), 0.35);
    } else if (this.h === 'ouvrage') {
      /* un brin par-dessus, un brin par-dessous */
      const i = [0, 2, 1, 3, 2, 4, 1, 3, 2, 4, 3, 5][s];
      if (s % 3 !== 2 || bar % 2)
        musique.nombre(s % 2 ? 'kalimba' : 'harpe', B + n(i), t, 0.055 * g * (s % 6 ? 0.8 : 1), 0, s % 2 ? 0.35 : -0.35);
    } else if (this.h === 'tendre') {
      if (s === 0 || s === 6) musique.nombre('cello', B - 12 + n(s ? 2 : 1), t, 0.055 * g, Math.min(2.6, 5.8 * A.s), -0.3);
      if (s === 4 && bar % 2) musique.nombre('celesta', B + 12 + n(2), t, 0.028 * g, 0, 0.4);
    } else if (this.h === 'attente') {
      /* une question, et de la place pour la réponse */
      if (bar % 4 === 1 && (s === 0 || s === 2 || s === 4))
        musique.nombre(
          'bois',
          B + [0, 4, 7][s / 2] - (A.m === 'min' && s === 2 ? 1 : 0),
          t,
          0.05 * g,
          s === 4 ? Math.min(2.4, 7 * A.s) : 1.8 * A.s,
          0.4
        );
    } else if (this.h === 'jeu') {
      if (s % 3 === 0) hiss(t, 0.035, 0.009 * g * (s % 6 ? 0.6 : 1), 'bandpass', 1300, M, { a: 0.002, q: 1.4 });
      if ((s === 2 || s === 5 || s === 8 || s === 11) && bar % 2)
        musique.nombre('whistle', B + 12 + n((s + bar) % 4), t, 0.03 * g, 0.6 * A.s, 0.4);
    }
  }

  /* la dernière phrase : chacun la sienne, toujours la même porte pour rentrer */
  fermer(A, t, B) {
    const h = this.fin,
      m = A.m === 'min' ? 3 : 4,
      [i, L, v, u] = {
        tension: ['harpe', [7, m, 2, 0], 0.09, 0.42],
        ouvrage: ['kalimba', [0, m, 7, 12, 12 + m], 0.1, 0.2],
        tendre: ['violon', [m, 7, 9, 7, m, 0], 0.06, 0.36],
        attente: ['whistle', [0, 2, m, 7, 12], 0.055, 0.32],
        jeu: ['whistle', [7, 9, 7, m, 2, 0], 0.05, 0.16]
      }[h] || ['harpe', [0], 0.05, 0.3];
    L.forEach((x, j) => {
      const der = j === L.length - 1;
      musique.nombre(i, B + x, t + j * u, v, MUI[i].s ? u * (der ? 4 : 0.95) : 0, 0.1);
    });
    this.fin = '';
    this.st.fins++;
    musique.tais = Math.max(musique.tais || 0, t + L.length * u + 0.6);
  }
}
const musiqueDesScenes = new MusiqueDesScenes();
musiqueDesScenes.brancher();
