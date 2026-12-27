/* ================= v418 : les voix de la nuit, lieu par lieu =================
   Le jour, chaque pays a son chœur. La nuit, il a une voix, une seule à la fois, et beaucoup de silence autour.
   Le potou pleure sous la canopée, l'hyène demande quelque chose dans la savane, le ninoxe répète son nom dans le bush, le butor souffle dans une bouteille au bord de l'eau, et sous la glace un phoque glisse d'une note à l'autre. */
const NDL = {
  foret: ['hulottine', 'petitduc'],
  herbe: ['petitduc', 'rale', 'engoulevent'],
  eau: ['butor', 'rale'],
  jungle: ['potou', 'grenouilledeverre'],
  savane: ['hyene', 'petitduc', 'engoulevent'],
  rouge: ['ninoxe', 'dingo'],
  sable: ['geckochanteur', 'petitduc'],
  mer: ['puffin', 'chantlointain'],
  mont: ['cheveche', 'petitduc'],
  glace: ['phoquesouslaglace', 'glacequichante']
};
Object.assign(PSCH, {
  /* un moteur minuscule qui change deux fois de vitesse */
  engoulevent(F, t) {
    let x = 0;
    for (let i = 0; i < 4; i++) {
      const d = 0.9 + 0.35 * (i % 2);
      tone('triangle', i % 2 ? 1180 : 1330, i % 2 ? 1170 : 1320, t + x, d, 0.006, F, { a: 0.08, lp: 2400, vib: i % 2 ? 27 : 33, vd: 260 });
      x += d;
    }
  },
  /* une note, toujours la même, posée dans le noir comme une goutte */
  petitduc(F, t) {
    for (let i = 0; i < 3; i++) tone('sine', 1290, 1240, t + i * 1.5, 0.2, 0.013, F, { a: 0.03 });
  },
  hulottine(F, t) {
    tone('sine', 620, 640, t, 0.55, 0.014, F, { a: 0.08 });
    tone('sine', 600, 610, t + 1.3, 0.12, 0.01, F, { a: 0.03 });
    tone('sine', 640, 560, t + 1.62, 1.1, 0.014, F, { a: 0.08, vib: 12, vd: 16, glide: 1 });
  },
  /* un peigne qu'on gratte, deux fois */
  rale(F, t) {
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 7; j++)
        hiss(t + i * 0.42 + (i % 2 ? -0.06 : 0) + j * 0.017, 0.012, 0.008, 'bandpass', 3400, F, { a: 0.002, q: 3 });
  },
  /* quelqu'un souffle dans une bouteille, tout au bout des roseaux */
  butor(F, t) {
    for (let i = 0; i < 3; i++) {
      hiss(t + i * 1.7 - 0.25, 0.2, 0.003, 'bandpass', 500, F, { a: 0.1, q: 1.2 });
      tone('sine', 158, 142, t + i * 1.7, 0.55, 0.05, F, { a: 0.06 });
      tone('sine', 316, 284, t + i * 1.7, 0.4, 0.008, F, { a: 0.06 });
    }
  },
  /* quatre notes qui descendent un escalier, de plus en plus tristes */
  potou(F, t) {
    let x = 0;
    [820, 690, 585, 490, 415].forEach((f, i) => {
      tone('sine', f * 1.04, f * 0.9, t + x, 0.42 + 0.06 * i, 0.015 - 0.0016 * i, F, { a: 0.06, glide: 0.4 });
      x += 0.56 + 0.05 * i;
    });
  },
  grenouilledeverre(F, t) {
    for (let i = 0; i < 5; i++) tone('sine', 2850 + 60 * (i % 2), 2900, t + i * 0.7 + 0.1 * (i % 2), 0.05, 0.007, F, { a: 0.004 });
  },
  /* « ou… ouoUP ? » : une question posée à toute la plaine */
  hyene(F, t) {
    for (let i = 0; i < 3; i++) {
      tone('sine', 260, 300, t + i * 1.5, 0.5, 0.013, F, { a: 0.12 });
      tone('sine', 300, 780, t + i * 1.5 + 0.42, 0.4, 0.013, F, { a: 0.05, glide: 0.34 });
    }
  },
  ninoxe(F, t) {
    for (let i = 0; i < 2; i++) {
      tone('sine', 760, 770, t + i * 1.7, 0.26, 0.014, F, { a: 0.04 });
      tone('sine', 620, 600, t + i * 1.7 + 0.36, 0.34, 0.014, F, { a: 0.04 });
    }
  },
  dingo(F, t) {
    tone('triangle', 420, 640, t, 0.5, 0.008, F, { a: 0.12, lp: 1500, glide: 0.4 });
    tone('triangle', 640, 600, t + 0.48, 1.5, 0.009, F, { a: 0.05, lp: 1500, vib: 4, vd: 7 });
    tone('triangle', 520, 480, t + 1.6, 1.3, 0.004, F, { a: 0.2, lp: 1200 });
  },
  /* il claque de la langue à l'entrée de son terrier, comme deux cailloux */
  geckochanteur(F, t) {
    for (let i = 0; i < 8; i++) hiss(t + i * 0.19, 0.02, 0.014, 'bandpass', 1900 - 40 * i, F, { a: 0.001, q: 6 });
  },
  /* des voix presque humaines, dans la falaise */
  puffin(F, t) {
    for (let i = 0; i < 3; i++) {
      tone('sawtooth', 330, 470, t + i * 1.05, 0.42, 0.006, F, { a: 0.1, lp: 1300, vib: 14, vd: 22 });
      tone('sawtooth', 440, 300, t + i * 1.05 + 0.46, 0.46, 0.006, F, { a: 0.06, lp: 1100, vib: 14, vd: 18 });
    }
  },
  chantlointain(F, t) {
    tone('sine', 190, 340, t, 1.6, 0.016, F, { a: 0.4, glide: 1.4 });
    tone('sine', 340, 210, t + 1.7, 2, 0.014, F, { a: 0.2, glide: 1.8, vib: 3, vd: 6 });
  },
  cheveche(F, t) {
    for (let i = 0; i < 6; i++) tone('sine', 1480, 1500, t + i * 0.62, 0.13, 0.008, F, { a: 0.02 });
  },
  /* une longue glissade, de l'aigu au grave, sous un mètre de glace */
  phoquesouslaglace(F, t) {
    tone('sine', 3200, 420, t, 2.8, 0.009, F, { a: 0.3, glide: 2.7, vib: 9, vd: 60 });
    tone('sine', 700, 380, t + 3.1, 0.7, 0.007, F, { a: 0.05, glide: 0.6 });
  },
  glacequichante(F, t) {
    for (let i = 0; i < 3; i++) tone('sine', 1900 - 300 * i, 240, t + i * 0.85, 0.5, 0.008, F, { a: 0.002, glide: 0.35 });
  }
});
class NuitDesLieux extends Systeme {
  t = 12;
  st = { voix: 0 };
  Q = [];

  constructor() {
    super('NDL');
  }

  recommencer() {
    this.t = 12;
    this.Q = [];
    this.st.voix = 0;
  }

  /* f : la force, 0 à 1 */
  dire(k, p, f = 1) {
    if (typeof PSCH[k] !== 'function') return false;
    this.st.voix++;
    this.st[k] = (this.st[k] || 0) + 1;
    const c = sortieAudio.ctx;
    if (!c || c.state !== 'running' || !sortieAudio.czF) return false;
    const g = c.createGain();
    g.gain.value =
      f * clamp(1.1 - 2 * Sphere.distance(p, contemplation.vc), 0.25, 1) * (1 - 0.5 * clamp((positionDeVue.d - 14) / 20, 0, 1));
    g.connect(muPan(p, sortieAudio.czF));
    PSCH[k](g, c.currentTime + 0.05, { f: rnd(1750, 2250), m: psMotif() });
    setTimeout(() => g.disconnect(), 8000);
    return true;
  }

  /* en hiver, beaucoup se taisent ; les pays chauds et la glace n'ont pas d'hiver */
  static dehors(lieu) {
    const s = ecosysteme.si;
    return (
      ['jungle', 'savane', 'rouge', 'sable', 'mer', 'glace'].includes(lieu) ||
      s < 2 ||
      (s === 2 && Math.random() < 0.6) ||
      Math.random() < 0.25
    );
  }

  vivre(dt) {
    if (relief.play) return;
    for (const q of this.Q)
      if ((q.t -= dt) <= 0) {
        this.dire(q.k, q.p, q.f);
        q.fait = 1;
      }
    if (this.Q.length) this.Q = this.Q.filter(q => !q.fait);
    if ((this.t -= dt) > 0) return;
    this.t = 5;
    const vc = contemplation.vc;
    if (!Horloge.faitNuit(vc) || Planete.pleut(vc) || positionDeVue.d > 22 || plongee.on || sousLaTerre.on) return;
    const h = Math.abs(NuitQuiParle.heure(vc)),
      lieu = ChoeurDesLieux.pays(vc);
    this.t = rnd(11, 18) + 16 * h;
    if (!NuitDesLieux.dehors(lieu)) return;
    const k = pick(NDL[lieu] || NDL.herbe),
      p = Sphere.decaler(vc, rnd(0.12, 0.3), rnd(0, TAU), new V3());
    this.Q.push({ t: 0, k, p, f: 0.85 });
    /* un autre, plus loin, a entendu */
    if (Math.random() < 0.6) this.Q.push({ t: rnd(4, 6.5), k, p: Sphere.decaler(vc, 0.42, rnd(0, TAU), new V3()), f: 0.4 });
  }
}
const nuitDesLieux = new NuitDesLieux();
nuitDesLieux.brancher();
