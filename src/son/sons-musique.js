/* ---------- Sons et musique (synthèse WebAudio, aucun fichier) ---------- */
const SND = ['tout', 'bruitages', 'muet'];
let sndMode = 0,
  sortieAudio = null;
if (window.__lsAU) {
  try {
    clearInterval(window.__lsAU.iv);
    window.__lsAU.ctx.close();
  } catch (e) {}
  window.__lsAU = null;
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function audioInit() {
  if (sortieAudio) {
    if (sortieAudio.ctx.state !== 'running') sortieAudio.ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  const ctx = window.__capCtx || new AC(),
    comp = ctx.createDynamicsCompressor(),
    master = ctx.createGain(),
    music = ctx.createGain(),
    sfx = ctx.createGain(),
    amb = ctx.createGain(),
    mlp = ctx.createBiquadFilter();
  mlp.type = 'lowpass';
  mlp.frequency.value = 18000;
  mlp.Q.value = 0.8;
  master.gain.value = 0.85;
  master.connect(comp);
  ctx._fin = ctx.createGain();
  comp.connect(ctx._fin);
  ctx._fin.connect(ctx.destination);
  music.connect(mlp);
  mlp.connect(master);
  sfx.connect(master);
  amb.connect(master);
  amb.gain.value = 0;
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate),
    nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  sortieAudio = window.__lsAU = {
    ctx,
    master,
    music,
    sfx,
    amb,
    mlp,
    noise,
    next: 0,
    step: 0,
    theme: 'calm',
    bar: 0,
    last: {},
    baa: 8,
    st: null,
    stT: 0,
    bird: 3,
    crk: 0,
    hb: 0,
    tick: 0
  };
  initBeds();
  applySnd();
  if (!window.__capCtx) sortieAudio.iv = setInterval(audioTick, 40);
}
function applySnd() {
  $('sndBtn').textContent = 'Son : ' + SND[sndMode];
  if (!sortieAudio) return;
  const t = sortieAudio.ctx.currentTime;
  sortieAudio.music.gain.setTargetAtTime(sndMode === 0 ? (slowmo ? 0.13 : 0.22) : 0, t, 0.1);
  sortieAudio.sfx.gain.setTargetAtTime(sndMode < 2 ? 0.5 * (enContemplation() ? confortDeVue.vn : 1) : 0, t, 0.05);
  sortieAudio.amb.gain.setTargetAtTime(sndMode < 2 && commence ? (enContemplation() ? confortDeVue.vn : 1) : 0, t, 0.3);
  sortieAudio.mlp.frequency.setTargetAtTime(slowmo ? 650 : 18000, t, 0.25);
  czApplySnd();
}
$('sndBtn').addEventListener('click', () => {
  audioInit();
  sndMode = (sndMode + 1) % 3;
  applySnd();
});
document.addEventListener('pointerdown', () => {
  if (commence) audioInit();
});
function env(g, t, a, d, v) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function tone(type, f0, f1, t, dur, v, dest, o = {}) {
  const c = sortieAudio.ctx,
    os = c.createOscillator(),
    g = c.createGain();
  os.type = type;
  os.frequency.setValueAtTime(f0, t);
  if (f1 && f1 !== f0) os.frequency.exponentialRampToValueAtTime(f1, t + (o.glide || dur));
  if (o.vib) {
    const l = c.createOscillator(),
      lg = c.createGain();
    l.frequency.value = o.vib;
    lg.gain.value = o.vd || f0 * 0.02;
    l.connect(lg);
    lg.connect(os.frequency);
    l.start(t);
    l.stop(t + dur + 0.1);
  }
  let n = os;
  if (o.lp) {
    const f = c.createBiquadFilter();
    f.type = o.bp ? 'bandpass' : 'lowpass';
    f.frequency.value = o.lp;
    f.Q.value = o.q || 1;
    os.connect(f);
    n = f;
  }
  n.connect(g);
  g.connect(dest || sortieAudio.sfx);
  env(g, t, o.a || 0.005, dur, v);
  os.start(t);
  os.stop(t + dur + 0.05);
}
function hiss(t, dur, v, type, freq, dest, o = {}) {
  const c = sortieAudio.ctx,
    src = c.createBufferSource(),
    f = c.createBiquadFilter(),
    g = c.createGain();
  src.buffer = sortieAudio.noise;
  f.type = type;
  f.frequency.setValueAtTime(freq, t);
  if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
  f.Q.value = o.q || 1;
  src.connect(f);
  f.connect(g);
  g.connect(dest || sortieAudio.sfx);
  env(g, t, o.a || 0.003, dur, v);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.05);
}
function bleat(t, v, pitch = 1) {
  const f = rnd(380, 470) * pitch;
  tone('sawtooth', f, f * 0.85, t, 0.5, v * 0.5, null, { vib: 9, vd: f * 0.06, lp: 1300, bp: 1, q: 2.5, a: 0.03 });
  tone('sawtooth', f * 2, f * 1.7, t, 0.45, v * 0.2, null, { vib: 9, vd: f * 0.1, lp: 2600, bp: 1, q: 3, a: 0.03 });
}
const SFX = {
  TADA: (t, v) => {
    [72, 76, 79, 84].forEach((m, i) => tone('triangle', mtof(m), 0, t + i * 0.07, 0.5, v * 0.5));
    tone('sine', mtof(96), 0, t + 0.28, 1, v * 0.2);
  },
  BRAOUM: (t, v) => {
    hiss(t, 1.1, v, 'lowpass', 1400, null, { f1: 120 });
    tone('sine', 95, 32, t, 0.9, v);
    hiss(t, 0.08, v * 0.8, 'highpass', 3000);
  },
  CROC: (t, v) => {
    hiss(t, 0.06, v * 0.9, 'bandpass', 1900, null, { q: 2 });
    hiss(t + 0.09, 0.07, v * 0.9, 'bandpass', 1500, null, { q: 2 });
    tone('square', 260, 110, t, 0.12, v * 0.25, null, { lp: 900 });
  },
  BE: (t, v) => bleat(t, v),
  AOU: (t, v) => tone('sine', 300, 560, t, 1.5, v * 0.7, null, { glide: 0.5, vib: 5.5, vd: 14, a: 0.25 }),
  POP: (t, v) => tone('sine', 380, 1300, t, 0.09, v * 0.7),
  BROUM: (t, v) => {
    tone('sine', 75, 40, t, 0.7, v);
    hiss(t, 0.6, v * 0.5, 'lowpass', 300);
  },
  CRAC: (t, v) => {
    for (let i = 0; i < 3; i++) hiss(t + i * 0.045, 0.04, v * 0.8, 'highpass', 2200);
  },
  GLOUB: (t, v) => {
    for (let i = 0; i < 4; i++) tone('sine', rnd(250, 400), rnd(700, 1000), t + i * 0.11, 0.08, v * 0.5);
  },
  PAF: (t, v) => {
    hiss(t, 0.12, v, 'lowpass', 700);
    tone('sine', 170, 55, t, 0.18, v * 0.8);
  },
  AIE: (t, v) => tone('square', 950, 480, t, 0.28, v * 0.3, null, { lp: 1800 }),
  OUSTE: (t, v) => {
    tone('sine', 1100, 2500, t, 0.32, v * 0.35, null, { a: 0.03 });
    hiss(t, 0.25, v * 0.3, 'bandpass', 3000, null, { q: 3 });
  },
  VOILA: (t, v) => {
    tone('triangle', mtof(79), 0, t, 0.18, v * 0.5);
    tone('triangle', mtof(84), 0, t + 0.16, 0.5, v * 0.5);
  },
  HOURRA: (t, v) => {
    [
      [60, 0, 0.12],
      [64, 0.13, 0.12],
      [67, 0.26, 0.12],
      [72, 0.39, 0.8]
    ].forEach(([m, d, l]) => {
      tone('sawtooth', mtof(m), 0, t + d, l, v * 0.35, null, { lp: 1600, a: 0.02, vib: 5, vd: 3 });
      tone('sawtooth', mtof(m - 12), 0, t + d, l, v * 0.25, null, { lp: 900, a: 0.02 });
    });
    hiss(t + 0.39, 0.7, v * 0.15, 'highpass', 6000);
  },
  EUREKA: (t, v) => {
    tone('sine', 1320, 0, t, 1.6, v * 0.4);
    tone('sine', 1320 * 2.76, 0, t, 0.7, v * 0.12);
    tone('sine', 1980, 0, t + 0.1, 1.2, v * 0.2);
  },
  TOPE: (t, v) => {
    tone('square', 988, 0, t, 0.08, v * 0.25, null, { lp: 4000 });
    tone('square', 1319, 0, t + 0.08, 0.35, v * 0.25, null, { lp: 4000 });
  },
  CRAAAC: (t, v) => {
    for (let i = 0; i < 9; i++) hiss(t + i * 0.06 + rnd(0, 0.03), 0.05, v * rnd(0.5, 0.9), 'highpass', rnd(1200, 3000));
    tone('sine', 110, 40, t + 0.5, 0.5, v);
    hiss(t + 0.5, 0.5, v * 0.6, 'lowpass', 500);
  },
  CHOIR: (t, v) =>
    [60, 64, 67, 72].forEach((m, i) => {
      tone('triangle', mtof(m), 0, t + i * 0.02, 1.3, v * 0.22, null, { a: 0.25, vib: 5, vd: 3 });
      tone('sine', mtof(m + 12), 0, t, 1.2, v * 0.06, null, { a: 0.3 });
    }),
  GLOIRE: (t, v) => {
    [
      [60, 64, 67],
      [65, 69, 72],
      [67, 72, 76]
    ].forEach((c, i) =>
      c.forEach(m =>
        tone('sawtooth', mtof(m), 0, t + i * 0.22, i === 2 ? 1 : 0.2, v * 0.14, null, { lp: 1800, a: 0.02, vib: i === 2 ? 5 : 0, vd: 3 })
      )
    );
    tone('sine', mtof(96), 0, t + 0.44, 1.2, v * 0.15);
  },
  BOUH: (t, v) =>
    [
      [58, 0],
      [57, 0.3],
      [56, 0.6],
      [55, 0.9]
    ].forEach(([m, d], i) =>
      tone('sawtooth', mtof(m), i === 3 ? mtof(m) * 0.97 : 0, t + d, i === 3 ? 0.9 : 0.28, v * 0.3, null, {
        lp: 900,
        a: 0.03,
        vib: i === 3 ? 6 : 0,
        vd: 6
      })
    ),
  MIAM: (t, v) => {
    hiss(t, 0.05, v * 0.7, 'bandpass', 1400, null, { q: 2 });
    tone('sine', 500, 900, t + 0.07, 0.1, v * 0.4);
  },
  POUF: (t, v) => {
    hiss(t, 0.35, v * 0.8, 'lowpass', 2500, null, { f1: 300 });
    tone('sine', 220, 90, t, 0.25, v * 0.4);
  },
  TAM: (t, v) => {
    for (let i = 0; i < 4; i++) {
      tone('sine', i % 2 ? 140 : 95, 55, t + i * 0.16, 0.22, v * (i % 2 ? 0.5 : 0.8));
      hiss(t + i * 0.16, 0.05, v * 0.2, 'bandpass', 900, null, { q: 1.5 });
    }
  },
  RITE: (t, v) => {
    SFX.TAM(t, v);
    [57, 60, 64].forEach(m => tone('triangle', mtof(m), 0, t + 0.6, 1.2, v * 0.18, null, { a: 0.2, vib: 4, vd: 3 }));
  },
  SACRI: (t, v) => {
    tone('sawtooth', 200, 70, t, 1, v * 0.3, null, { lp: 700 });
    hiss(t, 0.8, v * 0.3, 'lowpass', 400);
  },
  TICK: (t, v) => {
    for (let i = 0; i < 3; i++) tone('square', 1800, 0, t + i * 0.14, 0.03, v * 0.2, null, { lp: 4000 });
  },
  TOC: (t, v) => {
    tone('sine', 520, 260, t, 0.09, v * 0.7);
    hiss(t, 0.04, v * 0.5, 'bandpass', 1200, null, { q: 3 });
  },
  TCHAC: (t, v) => {
    hiss(t, 0.07, v * 0.8, 'highpass', 3500);
    tone('square', 1800, 900, t, 0.05, v * 0.15, null, { lp: 5000 });
  },
  TAPTAP: (t, v) => {
    for (let i = 0; i < 2; i++) {
      tone('sine', 700, 420, t + i * 0.13, 0.06, v * 0.5);
      hiss(t + i * 0.13, 0.03, v * 0.4, 'bandpass', 2500, null, { q: 2 });
    }
  },
  CROUNCH: (t, v) => {
    for (let i = 0; i < 3; i++) hiss(t + i * 0.07, 0.05, v * 0.45, 'bandpass', 2200 + i * 300, null, { q: 1.5 });
  },
  KAI: (t, v) => {
    tone('sine', 900, 1500, t, 0.1, v * 0.5);
    tone('sine', 1500, 600, t + 0.1, 0.3, v * 0.5);
  }
};
const IMPORTANT = { HOURRA: 1, EUREKA: 1, AOU: 1, CRAAAC: 1, CHOIR: 1, GLOIRE: 1, BOUH: 1, RITE: 1, SACRI: 1, TICK: 1 };
function sfxKey(txt) {
  const k = txt
    .normalize('NFD')
    .replace(/[^A-Za-z]/g, '')
    .toUpperCase();
  if (k.startsWith('TOC')) return 'TOC';
  if (k.startsWith('TCHAC')) return 'TCHAC';
  if (k.startsWith('TAPTAP')) return 'TAPTAP';
  if (k.startsWith('CROUNCH')) return 'CROUNCH';
  if (k.startsWith('CRAAAC')) return 'CRAAAC';
  if (k.startsWith('TADA')) return 'TADA';
  if (k.startsWith('BRAOU')) return 'BRAOUM';
  if (k.startsWith('CROC') || k.startsWith('GRR')) return 'CROC';
  if (k.startsWith('BE')) return 'BE';
  if (k.startsWith('AOU')) return 'AOU';
  if (k.startsWith('POP')) return 'POP';
  if (k.startsWith('BROUM')) return 'BROUM';
  if (k.startsWith('CRAAA')) return 'CRAAAC';
  if (k.startsWith('CRAC')) return 'CRAC';
  if (k.startsWith('GLOU')) return 'GLOUB';
  if (k.startsWith('PAF')) return 'PAF';
  if (k.startsWith('AI')) return 'AIE';
  if (k.startsWith('OUST')) return 'OUSTE';
  if (k.startsWith('ETVOIL')) return 'VOILA';
  if (k.startsWith('HOUR')) return 'HOURRA';
  if (k.startsWith('OGRAND') || k.startsWith('ECOUTEZ')) return 'CHOIR';
  if (k.startsWith('GLOIRE')) return 'GLOIRE';
  if (k.startsWith('BOUH')) return 'BOUH';
  if (k.startsWith('HOUUU')) return 'AOU';
  if (k.startsWith('TABOU')) return 'SACRI';
  if (k.startsWith('BRAVO')) return 'VOILA';
  if (k.startsWith('TAMTAM')) return 'TAM';
  if (k.startsWith('UNRITE')) return 'RITE';
  if (k.startsWith('SACRI')) return 'SACRI';
  if (k.startsWith('VITE')) return 'TICK';
  if (k.startsWith('MIAM')) return 'MIAM';
  if (k.startsWith('POUF')) return 'POUF';
  if (k.startsWith('TING')) return 'EUREKA';
  if (k.startsWith('EUR')) return 'EUREKA';
  if (k.startsWith('TOPE')) return 'TOPE';
  if (k.startsWith('KA')) return 'KAI';
  return 'POP';
}
function sfx(txt, visible) {
  if (!sortieAudio || sndMode === 2 || sortieAudio.ctx.state !== 'running') return;
  const k = sfxKey(txt);
  if (!visible && !IMPORTANT[k]) return;
  const t = sortieAudio.ctx.currentTime;
  if (sortieAudio.last[k] && t - sortieAudio.last[k] < 0.12) return;
  sortieAudio.last[k] = t;
  SFX[k](t + 0.01, visible ? 1 : 0.4);
}
/* Musique adaptative : le thème suit ce que regarde le joueur (jour, nuit, danger, famine, prière, saison) */
const E8_ = bpm => 60 / bpm / 2,
  _ = null;
const CH = {
  C: [48, 55, [64, 67, 72]],
  F: [53, 48, [65, 69, 72]],
  G: [43, 50, [62, 67, 71]],
  Am: [45, 52, [64, 69, 72]],
  Dm: [50, 45, [62, 65, 69]],
  E: [40, 47, [64, 68, 71]],
  Em: [40, 47, [64, 67, 71]]
};
const THEMES = {
  calm: {
    e8: E8_(132),
    prog: ['C', 'F', 'C', 'G', 'C', 'F', 'G', 'C'],
    mel: [
      [72, _, 76, 79, 76, _, 72, _],
      [77, _, 77, 76, 74, _, 72, _],
      [76, 79, 84, 79, 76, _, 72, 74],
      [74, _, 71, 74, 79, _, _, _],
      [72, 72, 76, 76, 79, 79, 76, _],
      [77, _, 81, _, 79, 77, 76, 74],
      [74, 76, 77, 79, 74, _, 71, _],
      [72, _, 79, _, 72, _, _, _]
    ]
  },
  danger: {
    e8: E8_(150),
    prog: ['Am', 'Am', 'Dm', 'E'],
    bass: [
      [45, 48, 52, 48],
      [45, 47, 48, 50],
      [50, 53, 57, 53],
      [52, 56, 59, 56]
    ],
    mel: [
      [76, _, _, 75, 76, _, 72, _],
      [71, _, _, 69, 71, _, 68, _],
      [74, _, 77, _, 76, _, 74, _],
      [71, _, 68, _, 64, _, _, _]
    ]
  },
  night: {
    e8: E8_(84),
    prog: ['F', 'C', 'Dm', 'G', 'F', 'C', 'G', 'C'],
    mel: [
      [81, _, 79, _, 77, _, 76, _],
      [79, _, _, _, 76, _, 72, _],
      [77, _, 76, _, 74, _, 72, _],
      [74, _, _, _, 71, _, _, _],
      [81, _, 84, _, 81, _, 79, _],
      [79, _, 77, _, 76, _, 72, _],
      [74, _, 76, _, 77, _, 71, _],
      [72, _, _, _, _, _, _, _]
    ]
  },
  sad: {
    e8: E8_(96),
    prog: ['Am', 'F', 'C', 'E'],
    mel: [
      [76, _, 74, 72, 74, _, _, _],
      [72, _, 71, 69, 72, _, _, _],
      [67, _, 69, 72, 71, _, 67, _],
      [68, _, 71, _, 76, _, _, _]
    ]
  }
};
function playStep(t, st) {
  const M = sortieAudio.music,
    i = st % 8,
    th = THEMES[sortieAudio.theme] || THEMES.calm,
    bar = sortieAudio.bar % th.prog.length,
    ch = CH[th.prog[bar]],
    mel = th.mel[bar],
    e8 = th.e8,
    ss = sortieAudio.st || {};
  const n = mel[i];
  let len = 1;
  if (n != null) while (i + len < 8 && mel[i + len] == null) len++;
  if (sortieAudio.theme === 'calm') {
    const si = ecosysteme.si,
      full = ss.busy == null ? 1 : 0.45 + ss.busy * 0.55;
    if (i === 0 || i === 4) tone('triangle', mtof(i === 0 ? ch[0] : ch[1]), 0, t, e8 * 1.6, 0.55, M, { lp: 600, a: 0.01 });
    if ((i === 2 || i === 6) && full > 0.6)
      ch[2].forEach(m =>
        tone(si === 2 ? 'sawtooth' : 'sawtooth', mtof(m), 0, t, e8 * 0.55, 0.08 * full, M, { lp: si === 3 ? 1400 : 2200 })
      );
    if ((i === 3 || i === 7) && si !== 3) tone('sine', 1250, 900, t, 0.05, 0.18 * full, M);
    if (si === 3 && i % 2 === 0) {
      hiss(t, 0.09, 0.07, 'bandpass', 7000, M, { q: 6 });
      hiss(t + 0.05, 0.06, 0.04, 'bandpass', 8500, M, { q: 6 });
    } else if (i % 2 === 0) hiss(t, 0.06, 0.06 * full, 'highpass', 5000, M);
    if (n != null) {
      if (si === 0) {
        tone('square', mtof(n), 0, t, e8 * len * 0.85, 0.1, M, { lp: 2400, a: 0.02, vib: 5.5, vd: 4 });
        tone('sine', mtof(n + 12), 0, t, e8 * len * 0.8, 0.05, M, { a: 0.04 });
      } else if (si === 1) tone('square', mtof(n), 0, t, e8 * len * 0.85, 0.13, M, { lp: 2600, a: 0.015, vib: 5.5, vd: 4 });
      else if (si === 2) {
        tone('sawtooth', mtof(n), 0, t, e8 * len * 0.9, 0.1, M, { lp: 1500, a: 0.03, vib: 6.5, vd: 5 });
        tone('sawtooth', mtof(n) * 1.005, 0, t, e8 * len * 0.9, 0.06, M, { lp: 1500, a: 0.03 });
      } else {
        tone('sine', mtof(n + 12), 0, t, 0.9, 0.14, M, { a: 0.003 });
        tone('sine', mtof(n + 12) * 2.76, 0, t, 0.35, 0.03, M, { a: 0.002 });
      }
    }
  } else if (sortieAudio.theme === 'danger') {
    const k = ss.dangerK || 0.5;
    if (i % 2 === 0) tone('triangle', mtof(THEMES.danger.bass[bar][i / 2]), 0, t, e8 * 0.8, 0.5, M, { lp: 700 });
    if (i === 0 || (k > 0.7 && i === 4)) {
      tone('sine', 90, 50, t, 0.4, 0.45, M);
      hiss(t, 0.3, 0.1, 'lowpass', 400, M);
    }
    if (i % 2 === 1 || k > 0.7) hiss(t, 0.03, 0.08, 'highpass', 6000, M);
    if (i === 4) ch[2].forEach(m => tone('sawtooth', mtof(m), 0, t, e8 * 0.4, 0.07, M, { lp: 1600 }));
    if (n != null) tone('triangle', mtof(n), 0, t, e8 * 0.45, 0.22, M, { a: 0.003 });
  } else if (sortieAudio.theme === 'night') {
    if (i === 0) tone('sine', mtof(ch[0]), 0, t, e8 * 6, 0.32, M, { a: 0.2 });
    if (i === 4) tone('sine', mtof(ch[1]), 0, t, e8 * 3.5, 0.2, M, { a: 0.2 });
    if (i % 2 === 1) tone('sine', mtof(ch[2][(i >> 1) % 3] + 12), 0, t, 0.5, 0.035, M, { a: 0.005 });
    if (n != null) {
      tone('sine', mtof(n), 0, t, 1.2, 0.13, M, { a: 0.004 });
      tone('sine', mtof(n) * 3.01, 0, t, 0.4, 0.025, M, { a: 0.002 });
      tone('sine', mtof(n), 0, t + e8 * 1.5, 0.9, 0.04, M, { a: 0.004 });
    }
  } else {
    if (i === 0 || i === 4) tone('triangle', mtof(i === 0 ? ch[0] : ch[1]), 0, t, e8 * 3, 0.4, M, { lp: 500, a: 0.05 });
    if (i === 2 || i === 6) ch[2].forEach(m => tone('sawtooth', mtof(m - 12), 0, t, e8 * 1.6, 0.045, M, { lp: 900, a: 0.08 }));
    if (n != null) tone('sawtooth', mtof(n), 0, t, e8 * len * 0.95, 0.1, M, { lp: 1300, a: 0.06, vib: 5, vd: 6 });
  }
  if (ss.late && (i === 0 || i === 4)) tone('square', i === 0 ? 1900 : 1500, 0, t, 0.025, 0.1, M, { lp: 5000 });
}
function themeSting(from, to, t) {
  const M = sortieAudio.music;
  if (to === 'danger') {
    hiss(t, 1.2, 0.25, 'bandpass', 600, M, { f1: 4000, q: 1.5, a: 0.6 });
    tone('sawtooth', 110, 0, t, 1.2, 0.2, M, { lp: 800, a: 0.5 });
  } else if (from === 'danger') [60, 64, 67, 72].forEach((m, k) => tone('triangle', mtof(m), 0, t + k * 0.06, 1.2, 0.12, M, { a: 0.05 }));
  else if (to === 'night') tone('sine', mtof(84), mtof(72), t, 1.5, 0.1, M, { a: 0.2 });
  else if (from === 'night' && to === 'calm') {
    tone('square', mtof(72), 0, t, 0.15, 0.1, M, { lp: 2400 });
    tone('square', mtof(79), 0, t + 0.14, 0.3, 0.1, M, { lp: 2400 });
  }
}
/* Ambiance : vent, mer, pluie en boucle ; oiseaux, grillons, cœur battant en événements */
function bed(type, freq, q) {
  const c = sortieAudio.ctx,
    src = c.createBufferSource(),
    f = c.createBiquadFilter(),
    g = c.createGain();
  src.buffer = sortieAudio.noise;
  src.loop = true;
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  g.gain.value = 0;
  src.connect(f);
  f.connect(g);
  g.connect(sortieAudio.amb);
  src.start();
  return { g, f };
}
function initBeds() {
  sortieAudio.beds = {
    wind: bed('lowpass', 420, 0.7),
    sea: bed('lowpass', 700, 0.5),
    rain: bed('bandpass', 2600, 0.6),
    rain2: bed('highpass', 6000, 0.4),
    ruis: bed('bandpass', 1250, 0.8),
    casc: bed('lowpass', 1500, 0.4)
  };
}
function audioState() {
  camN.copy(camera.position).normalize();
  const vc = pickDir(innerWidth / 2, innerHeight / 2) || camN,
    night = Horloge.faitNuit(vc);
  let dk = 0;
  for (const w of loups) {
    if (w.gone) continue;
    const d = w.p.dot(vc);
    if (d < Math.cos(0.55)) continue;
    const hunt = w.job === 2 || w.job === 4 || w.job === 5 ? 1 : w.job === 3 || w.job === 10 ? 0.5 : 0;
    dk = Math.max(dk, hunt * clamp(((d - Math.cos(0.55)) / (1 - Math.cos(0.55))) * 1.6, 0.35, 1));
  }
  if (colonies.some(c => c.alertT > 0)) dk = Math.max(dk, 0.5);
  let n = 0,
    hu = 0,
    busy = 0;
  for (const s of moutons)
    if (s.alive && s.p.dot(vc) > Math.cos(0.5)) {
      n++;
      hu += s.hunger;
      if (s.act >= 7) busy++;
    }
  const hungry = n ? hu / n : 0,
    late = colonies.some(c => c.prayer && c.prayer.left < 20);
  let rain = 0;
  for (const st of averses) if (st.raining) rain = Math.max(rain, clamp((st.p.dot(camN) - 0.88) / 0.12, 0, 1));
  const zoom = clamp((positionDeVue.d - 14) / 28, 0, 1),
    sea = Planete.altitude(vc) < 0 ? 1 : 0;
  const theme = dk > 0.3 ? 'danger' : night ? 'night' : hungry > 1.1 && n > 2 ? 'sad' : 'calm';
  return { theme, dangerK: dk, night, late, busy: n ? clamp((busy / n) * 2.5, 0, 1) : 0, rain, zoom, sea, n, vc };
}
function audioTick() {
  if (!sortieAudio || sortieAudio.ctx.state !== 'running') return;
  const now = sortieAudio.ctx.currentTime;
  if (sortieAudio.next < now - 0.3) sortieAudio.next = now + 0.05;
  if (commence && (sortieAudio.stT -= 0.04) <= 0) {
    sortieAudio.stT = 0.25;
    sortieAudio.st = audioState();
    updAmb(now);
  }
  while (sortieAudio.next < now + 0.15) {
    if (sortieAudio.step % 8 === 0) {
      const want = cine ? cine.theme : sortieAudio.st ? sortieAudio.st.theme : 'calm';
      if (want !== sortieAudio.theme) {
        if (sndMode === 0 && commence && mode !== 'cozy') themeSting(sortieAudio.theme, want, sortieAudio.next);
        sortieAudio.theme = want;
        sortieAudio.bar = 0;
      } else if (sortieAudio.step) sortieAudio.bar++;
    }
    if (sndMode === 0 && commence && !enPause && mode !== 'cozy') playStep(sortieAudio.next, sortieAudio.step);
    sortieAudio.next += (THEMES[sortieAudio.theme] || THEMES.calm).e8 * (slowmo ? 1.6 : 1);
    sortieAudio.step++;
  }
  if (mode === 'cozy' && (commence || chargement.on)) czAudio(now);
  if (!commence || enPause || sndMode === 2) return;
  const S = sortieAudio.st || {};
  if ((sortieAudio.baa -= 0.04) <= 0) {
    sortieAudio.baa = rnd(6, 12) * (S.night ? 2 : 1);
    if (S.n) bleat(now + 0.02, 0.25, rnd(0.85, 1.25));
  }
  if (S.vc && !enContemplation() && !S.night && ecosysteme.si !== 3 && !S.rain && (sortieAudio.bird -= 0.04) <= 0) {
    sortieAudio.bird = rnd(1.5, 5) / Math.max(0.4, ecosysteme.grow);
    const f = rnd(2600, 4200);
    for (let k = 0; k < (Math.random() < 0.5 ? 2 : 3); k++)
      tone('sine', f, f * rnd(1.15, 1.4), now + k * 0.11, 0.08, 0.05 * (1 - S.zoom * 0.7), sortieAudio.amb, { glide: 0.07 });
  }
  if (S.night && !enContemplation() && ecosysteme.si !== 3 && (sortieAudio.crk -= 0.04) <= 0) {
    sortieAudio.crk = rnd(0.5, 1.4);
    const f = rnd(4300, 4700);
    for (let k = 0; k < 3; k++) tone('square', f, 0, now + k * 0.045, 0.02, 0.02 * (1 - S.zoom * 0.6), sortieAudio.amb, { lp: 6000 });
  }
  if (S.dangerK > 0.55 && (sortieAudio.hb -= 0.04) <= 0) {
    sortieAudio.hb = 0.75 - S.dangerK * 0.25;
    tone('sine', 62, 40, now, 0.14, 0.4, sortieAudio.amb);
    tone('sine', 58, 38, now + 0.2, 0.12, 0.28, sortieAudio.amb);
  }
}
function updAmb(now) {
  const S = sortieAudio.st,
    B = sortieAudio.beds;
  if (!B) return;
  const k = 0.6,
    w = ecosysteme.si === 3 ? 0.07 : 0.025;
  if (enContemplation()) {
    B.wind.g.gain.setTargetAtTime(
      0.012 +
        orages.s * 0.03 +
        orages.vis *
          (orages.ev && (orages.ev.k === 'blizzard' || orages.ev.k === 'sable')
            ? 0.12
            : orages.ev && (orages.ev.k === 'neige' || orages.ev.k === 'bruine')
              ? 0
              : 0.03),
      now,
      k
    );
    B.wind.f.frequency.setTargetAtTime(
      280 +
        orages.s * 220 +
        (orages.ev && orages.ev.k === 'blizzard' ? 600 : orages.ev && orages.ev.k === 'sable' ? 250 : 0) * orages.vis +
        120 * Math.sin(now * 0.7) * orages.gust,
      now,
      k
    );
  } else {
    B.wind.g.gain.setTargetAtTime((w + 0.05 * S.zoom) * (slowmo ? 0.5 : 1), now, k);
    B.wind.f.frequency.setTargetAtTime(300 + 500 * S.zoom + (ecosysteme.si === 3 ? 300 : 0), now, k);
  }
  B.sea.g.gain.setTargetAtTime((enContemplation() ? 0 : S.sea) * (0.045 + 0.02 * Math.sin(now * 0.5)) * (1 - S.zoom * 0.5), now, k);
  const sn = ecosysteme.si === 3 && ecosysteme.f > 0.08;
  B.rain.g.gain.setTargetAtTime(S.rain * (sn ? 0.02 : 0.09), now, k);
  B.rain2.g.gain.setTargetAtTime(S.rain * (sn ? 0.01 : 0.05), now, k);
}
/* Retour sonore des commandes */
function uiSnd(kind, x) {
  if (!sortieAudio || sndMode === 2 || sortieAudio.ctx.state !== 'running') return;
  const t = sortieAudio.ctx.currentTime + 0.01,
    F = sortieAudio.sfx;
  if (kind === 'div') [76, 83, 88].forEach((m, k) => tone('sine', mtof(m + (x || 0)), 0, t + k * 0.045, 0.4, 0.12, F, { a: 0.004 }));
  else if (kind === 'nat') {
    tone('triangle', mtof(55 + (x || 0)), mtof(62 + (x || 0)), t, 0.18, 0.3, F, { lp: 1200, glide: 0.06 });
    hiss(t, 0.12, 0.08, 'bandpass', 1200, F, { q: 3 });
  } else if (kind === 'look') tone('sine', 1500, 1300, t, 0.05, 0.12, F);
  else if (kind === 'cat') hiss(t, 0.18, 0.12, 'bandpass', 900, F, { f1: 2600, q: 2 });
  else if (kind === 'lock') {
    if (t - (sortieAudio.last.lock || 0) < 0.12) return;
    sortieAudio.last.lock = t;
    tone('sine', x ? 1760 : 1320, 0, t, 0.05, 0.1, F);
  } else if (kind === 'ko') {
    tone('square', 220, 150, t, 0.18, 0.16, F, { lp: 900 });
    tone('square', 160, 110, t + 0.14, 0.22, 0.14, F, { lp: 700 });
  } else if (kind === 'poor') {
    tone('sine', 300, 120, t, 0.35, 0.25, F, { a: 0.01 });
    hiss(t, 0.2, 0.06, 'lowpass', 500, F);
  } else if (kind === 'wolf') {
    tone('sawtooth', 110, 85, t, 0.4, 0.12, F, { lp: 500, vib: 14, vd: 8, a: 0.04 });
  }
}
