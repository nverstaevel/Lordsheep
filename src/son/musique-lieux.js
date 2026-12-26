/* ================= v202 : la musique des lieux =================
   Un seul air, celui de la ballade, et partout d'autres mains pour le jouer. La cornemuse douce sur les cimes, l'accordéon sur le rivage, la boîte à musique au fond du terrier.
   Sous la terre et sous l'eau, le son lui-même change : il s'étouffe, il résonne, il descend avec nous. */
Object.assign(MUI, {
  concertina: { d: 3, s: [1, 0.7, 0.62, 0.4, 0.34, 0.2, 0.16, 0.1, 0.06], br: 0.006, a: 0.06, vib: 6.1, vd: 0.0022 },
  uilleann: { d: 3.2, s: [0.8, 1, 0.75, 0.62, 0.4, 0.3, 0.2, 0.13, 0.08], br: 0.008, a: 0.05, vib: 5, vd: 0.0035 },
  hang: {
    d: 3.4,
    f(P, f) {
      P(f, 0.8, 1.5);
      P(f * 2.003, 0.34, 0.9);
      P(f * 2.997, 0.16, 0.5);
      P(f * 5.1, 0.03, 0.08);
    },
    a: 0.004
  }
});
Object.assign(MUL, { concertina: 0.16, uilleann: 0.14 });
Object.assign(MUCO, {
  concertina: [
    [700, 0.5, 260],
    [1700, 0.4, 500]
  ],
  uilleann: [
    [900, 0.6, 260],
    [1900, 0.4, 420]
  ]
});
Object.assign(MUV, { concertina: 0.1, uilleann: 0.1, hang: 0.12 });
/* les lieux qui n'avaient pas encore leurs musiciens */
{
  const L = (n, r, m, s, pad, mg, me, st, ba, x) => ({
    n,
    r,
    m,
    s,
    b: 12,
    p: [0, 5, 3, 4, 0, 2, 3, 4],
    pad,
    ac: [mg, [], 0, 0.1],
    me: [me, 1, 0.1],
    ba,
    gb: ba,
    st,
    mg,
    hi: false,
    bo: 0,
    ...x
  });
  Object.assign(MA, {
    cimes: L('Les cimes', 50, 'maj', 0.3, [0.022, 900], 'harpe', 'uilleann', 'c', 0.06, { air: 2 }),
    tourbe: L('La tourbière', 45, 'min', 0.3, [0.024, 620], 'harpe', 'ocarina', 'n', 0.055),
    racines: L('Sous les racines', 48, 'maj', 0.3, [0.02, 520], 'guitare', 'boite', 'b', 0.06),
    grotte: L('La grotte', 45, 'min', 0.305, [0.02, 760], 'harpe', 'hang', 'c', 0.06),
    braises: L('Sous le volcan', 41, 'min', 0.29, [0.03, 420], 'oud', 'cello', 'v', 0.09),
    gel: L('Dans la glace', 52, 'maj', 0.305, [0.018, 1300], 'harpe', 'verre', 'c', 0.045),
    sable: L('Sous le sable de la mer', 47, 'maj', 0.3, [0.028, 480], 'harpe', 'vibra', 'b', 0.07, { air: 2, houle: 1 })
  });
}
Object.assign(vaEcho, { cimes: 1, grotte: 1.4, gel: 0.8 });
/* les deux voix qui portent l'air, lieu par lieu ; ailleurs, la flûte et le violon */
class MusiqueDesLieux {
  ctx = null;
  z = 0;
  vu = {};
  n = 0;
  lp = 20000;
  ec = 0;

  /* le son traverse la terre, l'eau, la pierre */
  noeud() {
    const c = sortieAudio.ctx;
    if (this.ctx !== c) {
      const f = c.createBiquadFilter(),
        d = c.createDelay(1),
        g = c.createGain(),
        e = c.createGain(),
        l = c.createBiquadFilter();
      f.type = l.type = 'lowpass';
      f.frequency.value = 20000;
      f.Q.value = 0.4;
      l.frequency.value = 1900;
      d.delayTime.value = 0.43;
      g.gain.value = 0;
      e.gain.value = 0.42;
      f.connect(sortieAudio.czM);
      f.connect(g);
      g.connect(d);
      d.connect(l);
      l.connect(e);
      e.connect(d);
      l.connect(sortieAudio.czM);
      Object.assign(this, { ctx: c, f, g });
    }
    return this.f;
  }

  avancer(now) {
    if (now < this.z || this.ctx !== sortieAudio.ctx) return;
    this.z = now + 0.25;
    const k =
      sousLaTerre.on && sousLaTerre.K
        ? sousLaTerre.K.fosse
          ? 'fosse'
          : mlSous[sousLaTerre.K.k] || 'racines'
        : plongee.on
          ? 'eau'
          : musique.cur === 'cimes' || musique.cur === 'mont'
            ? 'air'
            : '';
    this.lp =
      k === 'fosse'
        ? lerp(5200, 1500, clamp(sousLaTerre.y / 7, 0, 1))
        : { racines: 3400, sable: 2800, braises: 2600, grotte: 6500, gel: 9000, tourbe: 3200, abysses: 1900, eau: 5200 }[k] || 20000;
    this.ec = { grotte: 0.55, gel: 0.3, air: 0.14, fosse: 0.26, eau: 0.16, abysses: 0.24, braises: 0.12 }[k] || 0;
    this.f.frequency.setTargetAtTime(this.lp, now, 0.5);
    this.g.gain.setTargetAtTime(this.ec, now, 0.6);
    if (musique.cur && !this.vu[musique.cur]) {
      this.vu[musique.cur] = 1;
      if (++this.n === 6) Carnet.remarquer('airlieux', contemplation.vc);
    }
  }
}
const musiqueDesLieux = new MusiqueDesLieux();
const mlDuo = {
  mer: ['concertina', 'violon'],
  route: ['concertina', 'whistle'],
  mont: ['uilleann', 'cor'],
  cimes: ['uilleann', 'whistle'],
  tourbe: ['violon', 'ney'],
  racines: ['boite', 'whistle'],
  grotte: ['hang', 'choeur'],
  braises: ['cello', 'violon'],
  gel: ['verre', 'celesta'],
  sable: ['vibra', 'choeur'],
  fond: ['vibra', 'cello'],
  abysses: ['choeur', 'cello'],
  jungle: ['flute', 'kalimba'],
  mangrove: ['ocarina', 'concertina'],
  savane: ['kalimba', 'flute'],
  bush: ['ocarina', 'violon'],
  billabong: ['ocarina', 'cello'],
  desert: ['ney', 'oud'],
  glace: ['verre', 'violon'],
  toundra: ['ney', 'violon'],
  nuit: ['harpe', 'violon'],
  nuithiv: ['boite', 'choeur']
};
const mlSous = {
    grotte: 'grotte',
    glacier: 'gel',
    banquise: 'gel',
    lacgel: 'gel',
    volcan: 'braises',
    geyser: 'braises',
    fsable: 'sable',
    froche: 'sable',
    fcorail: 'sable',
    fabysse: 'abysses',
    tourbe: 'tourbe'
  },
  mlBas = k => k in mlSV;
const mlSV = { grotte: 1, gel: 1, braises: 1, sable: 1, racines: 1, abysses: 1, fond: 1 };
function muLieu() {
  if (!chargement.on && sousLaTerre.on && sousLaTerre.K)
    return sousLaTerre.K.fosse ? (sousLaTerre.Y > 3.4 ? 'abysses' : 'fond') : mlSous[sousLaTerre.K.k] || 'racines';
  const w = muLieu1();
  if (chargement.on || !contemplation.C.tod || ['fond', 'abysses', 'orage', 'aurore', 'glace'].includes(w) || positionDeVue.d > 22)
    return w;
  if (tourbiere.on && tourbiere.c.dot(contemplation.vc) > 0.975) return 'tourbe';
  if (hauteMontagne.on && hauteMontagne.m.top.dot(contemplation.vc) > 0.985 && positionDeVue.d < 16.5 && !contemplation.C.nuit)
    return 'cimes';
  return w;
}
/* passer une porte change l'air tout de suite ; se promener, à la fin de la phrase */
const mlVite = (w, c) => mlBas(w) !== mlBas(c);
