/* ================= v74 : la musique et les voix =================
   Instruments : chaque timbre est calculé une fois (corde pincée, lame, souffle…) puis rejoué à d'autres hauteurs.
   Ambiances : le lieu, l'heure et le temps choisissent l'orchestre ; chacune garde son thème, qui revient et varie.
   Voix : chaque espèce a la sienne, placée là où se trouve la bête. */
class Musique {
  cur = null;
  bus = null;
  t0 = 0;
  want = null;
  wt = 0;
  st = 0;
  sec = 0;
  th = {};
  B = {};
  Q = [];
  ch = 'auto';
  va = 1;
  V = [];
  vt = 0;
  vg = 0;
  n = {};
  st2 = 0;
  jeu = {};
  dit = null;
  nn = 0;

  sonner(i, m) { let r = Math.round(m / 4) * 4, k = i + r, b = this.B[k];
  if (!b && atelierDeMusique.demander(k, i, r)) { const q = muProche(i, r); if (q !== null) { r = q; b = this.B[i + r]; } }
  if (!b) { const x = muCalc(i, r); b = sortieAudio.ctx.createBuffer(1, x.length, MUR); b.copyToChannel(x, 0); this.B[k] = b; }
  return [b, Math.pow(2, (m - r) / 12)]; }

  /* une note : instrument, hauteur, départ, force, durée tenue, place dans la largeur */
  nombre(i, m, t, v, d, pan) { if (!(v > 0)) return; const c = sortieAudio.ctx, [b, r] = this.sonner(i, m), s = c.createBufferSource(), g = c.createGain(); s.buffer = b; const su = !!MUI[i].s; s.playbackRate.value = r * (1 + rnd(-.0016, .0016)); const L = Math.min(b.duration / r, d ? d + (MUL[i] || .9) : 99);
  /* une note tenue vit : elle s'ouvre, puis s'allège avant de passer la main */
  if (su && d > .3) { const w = Math.min(d, L - .02); g.gain.setValueAtTime(v * .74, t); g.gain.linearRampToValueAtTime(v * 1.06, t + w * .4); g.gain.linearRampToValueAtTime(v * .82, t + w); g.gain.linearRampToValueAtTime(0, t + L); } else { g.gain.setValueAtTime(v, t); if (d) { const w = Math.min(d, L - .02); g.gain.setValueAtTime(v, t + w); g.gain.linearRampToValueAtTime(0, t + L); } } s.connect(g); if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.bus); } else g.connect(this.bus); s.start(t); s.stop(t + L + .05); this.nn++; }

  versLe(k, vite) { const c = sortieAudio.ctx, t = c.currentTime; if (this.bus) { const o = this.bus; o.gain.cancelScheduledValues(t); o.gain.setValueAtTime(o.gain.value, t); o.gain.linearRampToValueAtTime(0, t + (vite ? 3 : 6)); setTimeout(() => o.disconnect(), 9000); }
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (this.cur ? vite ? 2 : 4 : 1.2)); g.connect(musiqueDesLieux.noeud()); this.bus = g; const o0 = MA[this.cur]; this.cur = k; this.t0 = t; { const m = o0 ? Math.floor(this.st / o0.b) + 1 : 46; this.st = (o0 && m % 48 >= 32 ? Math.ceil(m / 48) * 48 : m) * MA[k].b; } this.sec = 0; sortieAudio.czNext = t + .12; const A = MA[k], w = i => { for (let m = A.r - 4; m < A.r + 34; m += 4) this.Q.push([i, m]); }; this.Q.length = 0; if (t > 3 && !vite) [0, 2, 3, 5].forEach((i, j) => this.nombre(A.ac[0], muAc(A, A.p[0], i) + (A.r < 47 ? 12 : 0), t + .9 + j * .22, A.ac[3] * (.35 + .1 * j), 0, -.3 + .2 * j)); for (let m = 36; m < 88; m += 4) { this.Q.push(['harpe', m]); if (m > 54) this.Q.push(['whistle', m], ['violon', m]); } for (const i of mlDuo[k] || []) w(oreilleDuPromeneur.convient(i)); if (A.me[0] !== 'piano') w(A.me[0]); if (A.mg !== 'harpe' && A.mg !== A.me[0]) w(A.mg); this.mettreAJour(); }

  mettreAJour() { const s = $('czpMu'); if (s) s.options[0].textContent = 'auto' + (this.cur && this.ch === 'auto' ? ' · ' + MA[this.cur].n : ''); }

  choisir(k, sv) { concertDuMonde.force(0); this.ch = MA[k] ? k : 'auto'; if (k === 'concert') { this.mettreAJour(); return concertDuMonde.force(1, sv); } const s = $('czpMu'); if (s) s.value = this.ch; if (sv) { store.set('czMu', this.ch); if (sortieAudio && sortieAudio.czM) { this.want = null; const w = this.ch === 'auto' ? muLieu() : this.ch; if (w !== this.cur) this.versLe(w, 1); } } this.mettreAJour(); }

  dessinerMusique(now) { if (sndMode !== 0 || enPause && !chargement.on && $('czPanel').hidden) return;
  musiqueDesLieux.avancer(now); const w = this.ch === 'auto' ? muLieu() : this.ch; if (!this.cur) this.versLe(w); else if (w !== this.cur) { if (w !== this.want) { this.want = w; this.wt = now; } const u = w === 'fond' || this.cur === 'fond' || w === 'orage' || mlVite(w, this.cur); const at = now - this.wt; if (at > (u ? 1.5 : 5) && (u || now - this.t0 > 24) && (this.st % 48 < 2 || at > (u ? 6 : 18))) { this.versLe(w, u); if (!mlBas(w)) balladeIrlandaise.pont(); } } else this.want = null;
  if (this.Q.length && !chargement.on && atelierDeMusique.V.size < 3) { const q = this.Q.shift(), r = Math.round(q[1] / 4) * 4, k = q[0] + r; if (!this.B[k] && !atelierDeMusique.demander(k, q[0], r)) this.sonner(q[0], q[1]); }
  const A = MA[this.cur]; if (sortieAudio.czNext < now - .3) sortieAudio.czNext = now + .1; while (sortieAudio.czNext < now + (chargement.on ? 1.6 : .35)) { if (balladeDuMonde.dessinerSilence(now)) break; this.avancer(A, sortieAudio.czNext, this.st); sortieAudio.czNext += A.s * thSouffle(A, this.st) / musiqueDuRegard.t; this.st++; } }

  avancer(A0, t0, st) { const b = A0.b, s = st % b, bar = Math.floor(st / b), A = thHabit(A0, bar, s), ph = bar % 4, sec = Math.floor(bar / 8), c = A.c, t = t0 + rnd(0, .014), M = this.bus, T = b * A.s, si = ecosysteme.si;
  /* la musique respire : elle s'installe, chante, se retire, revient */
  const F = musiqueDuRegard.force(thForme(bar)); if (t0 < (this.tais || 0)) { F[1] *= .5; F[2] = 0; }
  if (paysageSonore.taire(bar)) return;
  const cc = concertDuMonde.avancer(A, t, s, c, F, b, ph, bar, T);
  thMain(A, t, s, bar, F, b); thChante(A, t, s, bar, cc ? [F[0], F[1], F[2] * .75] : F, T);
  if (A.or && s === b / 2 && Math.random() < .3) for (let j = 0; j < 3; j++) this.nombre(A.or[0], muAc(A, c, [4, 3, 5][j]) + 12 * (A.or[1] - 1), t + j * A.s * .5, A.or[2], MUI[A.or[0]].s ? .16 : 0, .5);
  if (A.tam && F[1] > .5 && sec % 4 !== 3) { if (s === 0 || s === 7) tone('sine', 92, 58, t, .42, .075, M, { a: .004, glide: .1 }); if (s === 3 || s === 10) { tone('sine', 190, 140, t, .14, .028, M, { glide: .05 }); hiss(t, .05, .012, 'bandpass', 1400, M, { q: 2 }); } if (s % 3 === 2) hiss(t, .05, .008, 'highpass', 6000, M, { a: .012 }); }
  if (A.tim && s === 0 && Math.random() < .5) for (let j = 0; j < 5; j++) tone('sine', 62, 50, t + j * .13, .5, .02 + j * .012, M, { a: .02 });
  if (A.glis && s === 4 && Math.random() < .4) { const f = mtof(muAc(A, c, pick([2, 3, 4]))); tone('sine', f * .75, f, t, 3.2, .02, M, { a: 1.1, glide: 1.8, vib: 4, vd: 3 }); }
  muVivant(A, t, s, c, F);
  if (si === 3 && !A.or && s === 0 && Math.random() < .14) this.nombre('cloche', muAc(A, c, 4) + 12, t, .02, 0, -.5); }

  /* de petites phrases pour ce qui n'arrive pas tous les jours, dans la tonalité du moment */
  signer(k) { if (!sortieAudio || !sortieAudio.czM || !this.cur || sndMode || sortieAudio.ctx.state !== 'running' || enPause) return; const A = thA(), t = sortieAudio.czNext + .05, D = { saison: ['harpe', [0, 1, 2, 4, 5, 4, 2, 1, 0], .22, .12], jour: ['harpe', [-3, -2, 0, 1, 2, 4], .22, .11], nuit: ['celesta', [4, 2, 1, 0, -2], .36, .08], arc: ['harpe', [0, 1, 2, 4, 5, 7, 8, 9, 11, 14], .09, .1], etoile: ['celesta', [21, 18, 16, 14], .07, .05] }[k]; if (D) D[1].forEach((d, j) => this.nombre(D[0], muD(A, d + 7) + (A.r < 47 ? 12 : 0), t + j * D[2], D[3], 0, -.4 + j * .8 / D[1].length)); }
}
var musique = new Musique();
const MUI = {
  piano: { d: 3.2, f(P, f) { for (let n = 1; n < 9; n++) for (const e of [-.0006, .0007]) P(f * n * Math.sqrt(1 + .0004 * n * n) * (1 + e), .42 / Math.pow(n, 1.55), 1.5 / (.6 + .4 * n)); }, a: .004, c: .02 },
  celesta: { d: 2.4, f(P, f) { P(f, .7, .9); P(f * 4.02, .16, .28); P(f * 9.8, .06, .07); }, a: .002, c: .01 },
  vibra: { d: 3, f(P, f) { P(f, .7, 1.3); P(f * 3.99, .13, .3); P(f * 9.2, .04, .06); }, a: .004, tr: 4.6 },
  kalimba: { d: 1.8, f(P, f) { P(f, .75, .5); P(f * 2.01, .1, .2); P(f * 5.42, .14, .06); P(f * 8.9, .06, .03); }, a: .002, c: .05 },
  verre: { d: 3.6, f(P, f) { P(f, .5, 1.6); P(f * 1.003, .3, 1.6); P(f * 2.32, .16, .9); P(f * 4.25, .07, .5); }, a: .09 },
  cloche: { d: 3.6, f(P, f) { P(f * .5, .22, 1.7); P(f, .45, 1.3); P(f * 1.19, .2, .8); P(f * 1.5, .16, .7); P(f * 2, .26, .7); P(f * 2.74, .12, .35); P(f * 4.1, .06, .2); }, a: .003 },
  harpe: { d: 2.6, ks: .4, k: .9965 }, guitare: { d: 2.4, ks: .62, k: .9955 }, oud: { d: 1.5, ks: .8, k: .989, dbl: 1 },
  flute: { d: 2.6, s: [1, .22, .1, .03], br: .05, a: .09, vib: 4.8, vd: .005 }, ney: { d: 2.8, s: [1, .42, .3, .12, .05], br: .13, a: .14, vib: 5.2, vd: .009 },
  cor: { d: 3, s: [1, .6, .36, .2, .1, .05], br: .01, a: .2, vib: 3.6, vd: .003 }, bois: { d: 2.6, s: [1, .06, .5, .04, .22, .03, .09], br: .025, a: .07, vib: 4.4, vd: .003 },
  corde: { d: 3.4, s: [1, .55, .42, .26, .2, .13, .1, .06], br: .02, a: .32, vib: 5, vd: .006 },
};
const MUR = 24000;
/* la caisse d'un violon, le tube d'une flûte : des résonances fixes, qui changent la couleur d'une note à l'autre */
const MUCO = { violon: [[285, .5, 60], [470, .9, 90], [720, .55, 130], [2600, .9, 700]], cello: [[110, .6, 30], [220, .8, 60], [420, .5, 110], [1500, .5, 500]], corde: [[300, .4, 90], [620, .5, 180], [2300, .5, 700]], whistle: [[1400, .3, 500]], bourdon: [[450, .5, 120], [1100, .7, 260]] };
const muCo = (i, f) => { const C = MUCO[i]; if (!C) return 1; let g = .62; for (const [c, a, l] of C) g += a / (1 + Math.pow((f - c) / l, 2)); return g; };
/* ce que dure la fin d'une note, une fois le souffle ou l'archet levé */
const MUL = { whistle: .1, violon: .17, flute: .14, ocarina: .13, bois: .14, ney: .2, cor: .22, cello: .24, corde: .4, choeur: .6, bourdon: .5, harpe: .7, guitare: .45, oud: .3, piano: .5 };
function muCalc(i, r) { const D = MUI[i], N = Math.floor(D.d * MUR), f = mtof(r), x = new Float32Array(N), w = TAU / MUR;
    if (D.ks) for (let u = 0; u < (D.dbl ? 2 : 1); u++) { const L = MUR / (f * (1 + u * .004)) - 1.5, n = Math.ceil(L), fr = n - L, z = new Float32Array(n + 2); let y = 0; for (let j = 0; j < n + 2; j++) { y += (Math.random() * 2 - 1 - y) * D.ks; z[j] = y; } const pl = Math.max(1, Math.floor(n * .22)), z2 = z.map((v, j) => v - z[(j + pl) % (n + 2)]); let p = 0, a0 = 0;
      for (let j = 0; j < N; j++) { const q = (p + 1) % (n + 1), v = z2[p] * (1 - fr) + z2[q] * fr; x[j] += v; z2[p] = (v + a0) * .5 * Math.pow(D.k, 220 / f); a0 = v; p = (p + 1) % (n + 1); } }
    else if (D.s) { let ph = 0, br = 0; const nh = Math.min(D.s.length, Math.ceil(11000 / f) - 1), S = D.s.map((a, h) => a * muCo(i, f * (h + 1))), dr = rnd(.7, 1.3), dp = rnd(0, 6), chif = D.br * (i === 'whistle' || i === 'flute' ? 9 : 3); for (let j = 0; j < N; j++) { const t = j / MUR, e = Math.min(1, t / D.a), vi = .0011 * Math.sin(dr * 2.1 * t + dp) * Math.sin(dr * 3.7 * t) + D.vd * Math.min(1, Math.max(0, t - .35) / .6) * Math.sin(TAU * D.vib * t); ph += w * f * (1 + vi - .012 * Math.exp(-t * 26)); let v = 0, s1 = Math.sin(ph), s0 = 0, eh = e; const k2 = 2 * Math.cos(ph), re = e < 1 ? Math.sqrt(e) : 1; for (let h = 0; h < nh; h++) { v += S[h] * s1 * eh; const s2 = k2 * s1 - s0; s0 = s1; s1 = s2; eh *= re; } br += (Math.random() * 2 - 1 - br) * .35; x[j] = (v * (1 + .05 * Math.sin(TAU * D.vib * t + 1) * Math.min(1, t)) + br * (D.br * 5 + chif * Math.exp(-t * 30))) * e * e * (3 - 2 * e) * Math.min(1, (D.d - t) / .7); } }
    else D.f((F, a, d) => { if (F > 11000) return; const c = 2 * Math.cos(w * F), g = Math.exp(-1 / (d * MUR)); let y1 = -Math.sin(w * F), y2 = -Math.sin(2 * w * F), e = a; for (let j = 0; j < N; j++) { const y = c * y1 - y2; y2 = y1; y1 = y; x[j] += y * e; e *= g; } }, f);
    if (D.c) for (let j = 0, e = D.c; e > .0005 && j < N; j++, e *= .994) x[j] += (Math.random() * 2 - 1) * e;
    let mx = .01; const at = D.s ? 1 : (D.a || .002) * MUR; for (let j = 0; j < N; j++) { if (D.tr) x[j] *= 1 - .22 * (1 - Math.cos(TAU * D.tr * j / MUR)) / 2; x[j] *= Math.min(1, j / at) * Math.min(1, (N - j) / 3000); mx = Math.max(mx, Math.abs(x[j])); } for (let j = 0; j < N; j++) x[j] /= mx;
    return x; }
 
 
/* n nom, r fondamentale, m mode, p accords (degrés), s durée d'un pas, b pas par mesure, pad [force, filtre], ac accompagnement, me mélodie */
const MM = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], lyd: [0, 2, 4, 6, 7, 9, 11], mix: [0, 2, 4, 5, 7, 9, 10], hij: [0, 1, 4, 5, 7, 8, 10] };
const MA = {
  prairie: { n: 'La prairie', r: 48, m: 'maj', p: [0, 5, 3, 4, 0, 2, 3, 4], s: .36, b: 8, pad: [.02, 950], ac: ['piano', [[0, 0, 1], [2, 2, .6], [3, 1, .5], [5, 3, .6], [6, 2, .45]], 0, .13], me: ['piano', 2, .2], ba: .06 },
  aube: { n: 'L’aube', r: 53, m: 'lyd', p: [0, 1, 0, 4, 5, 1, 0, 0], s: .3, b: 12, pad: [.024, 1100], ac: ['harpe', [[0, 0, 1], [1, 1, .7], [2, 2, .75], [3, 3, .8], [4, 4, .7], [5, 5, .6], [8, 3, .4]], 0, .16], me: ['flute', 1, .11], ba: .05 },
  soir: { n: 'Le crépuscule', r: 50, m: 'dor', p: [0, 3, 6, 0, 5, 3, 4, 0], s: .34, b: 8, pad: [.022, 800], ac: ['guitare', [[0, 0, 1], [1, 2, .6], [2, 3, .7], [3, 4, .6], [4, 1, .7], [5, 3, .55], [6, 2, .6], [7, 3, .45]], 0, .15], me: ['bois', 1, .1], ba: .06 },
  nuit: { n: 'La nuit', r: 45, m: 'min', p: [0, 5, 2, 6, 3, 5, 0, 4], s: .46, b: 8, pad: [.022, 620], ac: ['celesta', [[0, 4, .8], [3, 3, .5], [5, 5, .5]], 1, .09], me: ['celesta', 2, .17], ba: .06 },
  foret: { n: 'La forêt', r: 55, m: 'mix', p: [0, 6, 3, 0, 4, 3, 6, 0], s: .33, b: 12, pad: [.019, 900], ac: ['harpe', [[0, 0, 1], [3, 2, .6], [6, 1, .7], [8, 3, .5], [9, 2, .6]], -1, .17], me: ['bois', 1, .1], ba: .05, or: ['flute', 2, .045] },
  mer: { n: 'Le rivage', r: 50, m: 'maj', p: [0, 4, 5, 3, 0, 2, 3, 4], s: .31, b: 12, pad: [.024, 850], ac: ['guitare', [[0, 0, 1], [2, 1, .6], [4, 2, .7], [6, 3, .75], [8, 2, .6], [10, 1, .5]], 0, .14], me: ['vibra', 1, .17], ba: .06, houle: 1 },
  fond: { n: 'Sous la mer', r: 45, m: 'lyd', p: [0, 0, 1, 1, 5, 5, 4, 0], s: .5, b: 8, pad: [.036, 480], ac: ['verre', [[0, 2, .7], [4, 4, .5]], 1, .07], me: ['vibra', 1, .13], ba: .09, houle: 1, glis: 1 },
  savane: { n: 'La savane', r: 55, m: 'maj', pe: 1, p: [0, 3, 0, 4, 5, 3, 4, 0], s: .235, b: 12, pad: [.014, 800], ac: ['kalimba', [[0, 0, 1], [2, 2, .7], [3, 3, .8], [5, 1, .6], [6, 4, .8], [8, 2, .7], [9, 3, .8], [11, 1, .5]], 0, .13], me: ['kalimba', 1, .2], ba: .05, tam: 1 },
  desert: { n: 'Le désert', r: 50, m: 'hij', p: [0, 0, 1, 0, 3, 0, 1, 0], s: .4, b: 8, pad: [.02, 560], bo: 1, ac: ['oud', [[0, 0, 1], [3, 2, .6], [4, 0, .7], [6, 1, .5]], 0, .17], me: ['ney', 1, .11], ba: .05 },
  mont: { n: 'La montagne', r: 43, m: 'mix', p: [0, 0, 6, 3, 0, 4, 6, 0], s: .48, b: 8, pad: [.027, 760], bo: 1, ac: ['cloche', [[0, 4, .7], [5, 2, .4]], 1, .055], me: ['cor', 1, .1], ba: .08, echo: 1 },
  glace: { n: 'La banquise', r: 52, m: 'min', p: [0, 5, 3, 5, 0, 2, 5, 6], s: .5, b: 8, pad: [.022, 1500], ac: ['verre', [[0, 3, .8], [3, 4, .5], [6, 5, .4]], 1, .075], me: ['verre', 2, .12], ba: .05 },
  aurore: { n: 'L’aurore', r: 49, m: 'lyd', p: [0, 0, 5, 5, 1, 1, 4, 4], s: .42, b: 8, pad: [.032, 1700], ac: ['celesta', [[0, 5, .7], [1, 4, .5], [2, 3, .45], [3, 5, .4], [5, 6, .5]], 1, .06], me: ['corde', 1, .075], ba: .07 },
  orage: { n: 'La tempête', r: 38, m: 'min', p: [0, 0, 5, 5, 3, 3, 4, 0], s: .44, b: 8, pad: [.034, 420], bo: 1, ac: ['corde', [[0, 0, .8]], 1, .1], me: ['corde', 2, .085], ba: .1, tim: 1 },
  hiver: { n: 'La neige', r: 53, m: 'maj', p: [0, 2, 5, 3, 0, 2, 3, 4], s: .4, b: 12, pad: [.02, 1000], ac: ['celesta', [[0, 2, .7], [4, 3, .5], [8, 4, .5]], 1, .075], me: ['piano', 2, .16], ba: .05, or: ['cloche', 2, .025] },
};
function muLieu0() { const C = contemplation.C; if (chargement.on || !C.tod) return 'aube'; if (plongee.on || plongee.k > .5) return 'fond'; if (C.orage || C.blizzard || C.sable) return 'orage'; if (C.aurora > .4 && C.nuit) return 'aurore'; if (C.polar) return 'glace';
  if (positionDeVue.d < 24) { const G = savaneEtLagune.G; if (C.flamant || savaneEtLagune.on && G && G.M && G.M.some(e => e.p.dot(contemplation.vc) > .96)) return C.nuit ? 'nuit' : 'savane'; if (C.desert) return 'desert'; if (C.mountain) return 'mont'; if (C.sea && !C.nuit) return 'mer'; if (C.forest && C.jour && !C.winter) return 'foret'; }
  return C.nuit ? 'nuit' : C.aube ? 'aube' : C.crep ? 'soir' : C.winter ? 'hiver' : 'prairie'; }
const muD = (A, k) => { const M = MM[A.m], n = M.length, o = Math.floor(k / n); return A.r + 12 * o + M[k - o * n]; };
const muAc = (A, c, i) => A.K ? A.r + A.K[i % 3] + 12 * Math.floor(i / 3) : muD(A, c + (A.bo ? [0, 4, 7, 11, 14, 18, 21] : [0, 2, 4, 7, 9, 11, 14])[i]);
 
 
 
 
 
 

