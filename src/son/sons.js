/** Faire entendre un bruit ou une voix, là où ils naissent. */
class Sons {
  static bruit(k, p) {
  if (!enContemplation() || !sortieAudio || sndMode === 2 || sortieAudio.ctx.state !== 'running') return; if (p && p.dot(_zt.copy(camera.position).normalize()) < .55) return;
  const t = sortieAudio.ctx.currentTime + .02, F = muPan(p, plongee.on && sortieAudio.muS || sortieAudio.czF || sortieAudio.amb); { const s = { rainbow: 'arc', shoot: 'etoile' }[k]; if (s) musique.signer(s); }
  if (k === 'volcan') { hiss(t, 6, .13, 'lowpass', 130, F, { a: 1.2, f1: 70, q: .8 }); tone('sine', 44, 33, t, 5, .09, F, { a: 1 }); for (let i = 0; i < 5; i++) hiss(t + rnd(.6, 5), .5, .035, 'bandpass', rnd(300, 700), F, { a: .05, q: .8 }); }
  if (k === 'page') { hiss(t, .22, .03, 'bandpass', 2600, F, { a: .06, q: .7, f1: 1400 }); hiss(t + .2, .06, .02, 'bandpass', 1500, F, { a: .004, q: 1.4 }); }
  if (k === 'pictoc') { for (let i = 0; i < 9; i++) hiss(t + i * .055, .03, .05, 'bandpass', 1300, F, { a: .001, q: 3 }); }
  if (k === 'geyser') { hiss(t, 2.6, .05, 'bandpass', 700, F, { a: .5, q: .6, f1: 1500 }); hiss(t, 3, .03, 'lowpass', 260, F, { a: .3 }); for (let i = 0; i < 6; i++) tone('sine', rnd(180, 300), 420, t + i * .16, .09, .02, F, { glide: .07 }); }
  else if (k === 'glace') { hiss(t, .5, .05, 'lowpass', 520, F, { a: .01 }); tone('sine', 1500, 420, t, .22, .02, F, { a: .003, glide: .18 }); tone('sine', 95, 48, t + .06, 1.3, .06, F, { a: .02, glide: 1 }); hiss(t + .7, 1.2, .04, 'bandpass', 900, F, { a: .15, q: .7, f1: 400 }); }
  else if (k === 'plip') { tone('sine', 700, 1500, t, .07, .05, F, { glide: .05 }); hiss(t, .05, .02, 'bandpass', 2500, F, { q: 2 }); }
  else if (k === 'drop') { tone('sine', 520, 1300, t, .12, .07, F, { glide: .1 }); tone('sine', 900, 1700, t + .18, .08, .03, F); }
  else if (k === 'spout') hiss(t, 1.3, .06, 'bandpass', 1100, F, { a: .15, q: .8, f1: 500 });
  else if (k === 'chime') { const b = pick([72, 74, 76, 79, 81]); [0, 3, 7].forEach((d, i) => { const m = CZS[Math.min(CZS.length - 1, CZS.indexOf(b) + [0, 2, 4][i])]; tone('sine', mtof(m), 0, t + i * .09, 1.6, .05, F, { a: .003 }); tone('sine', mtof(m) * 2.76, 0, t + i * .09, .5, .01, F); }); }
  else if (k === 'rainbow') [72, 76, 79, 83, 86, 91].forEach((m, i) => tone('sine', mtof(m), 0, t + i * .14, 2.4, .03, F, { a: .01 }));
  else if (k === 'flap') for (let i = 0; i < 6; i++) hiss(t + i * .07, .06, .025, 'bandpass', 900, F, { q: 1.2 });
  else if (k === 'shoot') tone('sine', 3200, 1400, t, .9, .012, F, { a: .05, glide: .8 });
  else if (k === 'caw') for (let i = 0; i < 2; i++) tone('sawtooth', 640, 470, t + i * .2, .13, .022, F, { lp: 1500, bp: 1, q: 2, glide: .1 });
  else if (k === 'eagle') { tone('sine', 2500, 1900, t, .5, .02, F, { glide: .4, vib: 14, vd: 90 }); tone('sine', 2300, 1700, t + .55, .35, .012, F, { glide: .3 }); }
  else if (k === 'heron') tone('sawtooth', 260, 170, t, .4, .03, F, { lp: 700, vib: 30, vd: 25 });
  else if (k === 'corne') { tone('triangle', 620, 180, t, .09, .07, F); hiss(t, .05, .05, 'bandpass', 2400, F, { q: 1.4, a: .002 }); tone('sine', 240, 120, t + .01, .16, .04, F); }
  else if (k === 'martin') { for (let i = 0; i < 3; i++) tone('sine', 3900, 3300, t + i * .13, .08, .014, F); }
  else if (k === 'merle') { let x = t; for (let i = 0; i < 6; i++) { const f = pick([1650, 1850, 2080, 2350, 2600]), d = rnd(.12, .26); tone('sine', f, f * rnd(.86, 1.16), x, d, .017, F, { a: .02, vib: 7, vd: 14 }); x += d + rnd(.02, .1); } }
  else if (k === 'adieu') { [392, 523, 659, 587].forEach((f, i) => tone('sine', f, f, t + i * .55, 2.2, .022, F, { a: .25 })); }
  else if (k === 'geai') for (let i = 0; i < 3; i++) { tone('sawtooth', 1500, 1050, t + i * .2, .15, .02, F, { lp: 2900, bp: 1, q: 1.6, vib: 55, vd: 170, a: .008 }); hiss(t + i * .2, .13, .02, 'bandpass', 2300, F, { q: 1.3, a: .01 }); }
  else if (k === 'coasseb' || k === 'coasseh') { const f = (k === 'coasseh' ? 620 : 470) * rnd(.97, 1.03); for (let i = 0; i < 3; i++) tone('sawtooth', f, f * 1.12, t + i * .075, .06, .02, F, { lp: f * 2.4, bp: 1, q: 3.5, a: .008 }); }
  else if (k === 'grebe') for (let i = 0; i < 3; i++) tone('sawtooth', 430, 360, t + i * .19, .13, .012, F, { lp: 1250, bp: 1, q: 3, a: .02 });
  else if (k === 'patte') hiss(t, .05, .04, 'lowpass', 620, F, { a: .003 });
  else if (k === 'roucou') { tone('sine', 440, 520, t, 1.5, .02, F, { vib: 11, vd: 70, a: .1, glide: .7 }); tone('sine', 350, 400, t + .05, 1.4, .01, F, { vib: 11, vd: 40, a: .1 }); }
  else if (k === 'tchouich') { hiss(t, .12, .03, 'bandpass', 2300, F, { q: 1.4, a: .02 }); hiss(t + .14, .42, .045, 'bandpass', 3400, F, { q: 1.1, a: .06, f1: 1700 }); }
  else if (k === 'baille') { tone('sine', 330, 520, t, .5, .014, F, { a: .15, glide: .4 }); tone('sine', 500, 190, t + .45, .8, .014, F, { a: .05, glide: .75 }); hiss(t + .1, 1.2, .012, 'bandpass', 900, F, { q: 1.2, a: .4 }); }
  else if (k === 'bailleh') { tone('triangle', 420, 560, t, .35, .008, F, { a: .1, glide: .3 }); tone('triangle', 560, 300, t + .32, .55, .008, F, { a: .04, glide: .5 }); hiss(t + .1, .8, .008, 'bandpass', 1300, F, { q: 1.2, a: .25 }); }
  else if (k === 'atchoum') { hiss(t, .06, .02, 'bandpass', 1500, F, { q: 1.5, a: .03 }); hiss(t + .09, .22, .05, 'bandpass', 2600, F, { q: .8, a: .005 }); tone('triangle', 620, 260, t + .09, .12, .012, F, { a: .004, glide: .1 }); }
  else if (k === 'gratte') { for (let i = 0; i < 9; i++) hiss(t + i * .165, .06, .011, 'bandpass', rnd(1700, 2300), F, { q: 2, a: .01 }); }
  else if (k === 'crrr') { for (let i = 0; i < 2; i++) { hiss(t + i * .24, .17, .013, 'bandpass', 3400, F, { q: 5, a: .02 }); tone('triangle', 2500, 2100, t + i * .24, .14, .004, F, { a: .02 }); } }
  else if (k === 'tchak') { for (let i = 0; i < 6; i++) { const u = t + i * .085; hiss(u, .035, .02, 'bandpass', 2700, F, { q: 3, a: .004 }); tone('square', 1500, 1150, u, .03, .003, F, { a: .003 }); } }
  else if (k === 'hum') { tone('sine', 92, 78, t, 2.2, .03, F, { a: .5, glide: 1.8 }); tone('sine', 184, 156, t, 2.2, .011, F, { a: .5, glide: 1.8 }); }
  else if (k === 'mgclac') { hiss(t, .02, .014, 'bandpass', 2600, F, { q: 3 }); tone('triangle', 900, 500, t, .03, .01, F, { a: .002, glide: .02 }); }
  else if (k === 'capcri') { for (let i = 0; i < 3; i++) { tone('sawtooth', 520, 260, t + i * .19, .08, .014, F, { a: .004, glide: .07 }); hiss(t + i * .19, .05, .01, 'bandpass', 1100, F, { q: 1 }); } }
  else if (k === 'sapcri') { for (let i = 0; i < 5; i++) { const f = 1350 + 260 * (i % 2) + Math.random() * 120; tone('sawtooth', f, f * .7, t + i * .11, .07, .007, F, { a: .004, glide: .06 }); tone('sine', f, f * .7, t + i * .11, .07, .009, F, { a: .004, glide: .06 }); } }
  else if (k === 'jagr') { for (let i = 0; i < 4; i++) { tone('sawtooth', 92, 62, t + i * .27, .2, .024, F, { a: .03, glide: .16 }); hiss(t + i * .27, .17, .014, 'lowpass', 520, F, { a: .04 }); } }
  else if (k === 'jgtoc') { tone('triangle', 410, 190, t, .07, .028, F, { a: .002, glide: .05 }); hiss(t, .03, .012, 'bandpass', 1900, F, { q: 2 }); }
  else if (k === 'jgpof') { tone('sine', 190, 90, t, .08, .014, F, { a: .003, glide: .06 }); }
  else if (k === 'toucri') { for (let i = 0; i < 5; i++) tone('sawtooth', 620, 430, t + i * .24, .13, .007, F, { a: .01, glide: .1 }); }
  else if (k === 'aracri') { for (let i = 0; i < 5; i++) { const u = t + i * .23 + Math.random() * .09, f = 900 + Math.random() * 350; tone('sawtooth', f, f * .75, u, .15, .0055, F, { a: .012, glide: .12 }); hiss(u, .13, .005, 'bandpass', 1900, F, { q: 2 }); } }
  else if (k === 'kbond') { for (let i = 0; i < 4; i++) { tone('sine', 95, 52, t + i * .3, .12, .03, F, { a: .005, glide: .08 }); hiss(t + i * .3, .05, .008, 'lowpass', 500, F, {}); } }
  else if (k === 'ktamb') { for (let i = 0; i < 3; i++) tone('sine', 120, 48, t + i * .22, .16, .05, F, { a: .003, glide: .1 }); }
  else if (k === 'ktape') { tone('triangle', 170, 70, t, .09, .03, F, { a: .002, glide: .07 }); hiss(t, .05, .014, 'bandpass', 900, F, { q: 1 }); }
  else if (k === 'orplouf') { tone('sine', 420, 180, t, .12, .025, F, { a: .004, glide: .1 }); hiss(t + .02, .14, .012, 'bandpass', 1300, F, { q: 1 }); }
  else if (k === 'kooka') { for (let i = 0; i < 17; i++) { const v = i / 17, u = t + i * (.17 - .05 * Math.sin(v * Math.PI)), f = 520 + 420 * Math.sin(v * Math.PI) + (i % 2 ? 90 : 0); tone('sawtooth', f, f * .72, u, .09, .009, F, { a: .008, glide: .07 }); tone('sine', f * 1.02, f * .74, u, .1, .018, F, { a: .008, glide: .07 }); } }
  else if (k === 'galah') { for (let i = 0; i < 6; i++) { const u = t + i * .14 + Math.random() * .06, f = 1500 + Math.random() * 500; tone('sawtooth', f, f * .8, u, .1, .0045, F, { a: .01, glide: .08 }); hiss(u, .08, .005, 'bandpass', 2600, F, { q: 3 }); } }
  else if (k === 'jardin') { hiss(t, .3, .008, 'bandpass', 2400, F, { q: 8, a: .1 }); for (let i = 0; i < 4; i++) tone('triangle', 1900 - i * 160, 1500, t + .35 + i * .08, .05, .006, F, { a: .004 }); }
  else if (k === 'jase') { const n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { const f = rnd(1900, 3600); tone('sine', f, f * rnd(.6, 1.35), t + i * rnd(.07, .13), rnd(.05, .11), .009, F, { a: .008 }); } }
  else if (k === 'fend') hiss(t, 1.1, .03, 'bandpass', 1500, F, { q: 1.6, a: .5 });
  else if (k === 'houp') for (let i = 0; i < 3; i++) tone('sine', 560, 510, t + i * .2, .13, .03, F, { a: .02 });
  else if (k === 'tchip') tone('sine', rnd(3100, 3600), 2700, t, .07, .012, F, { a: .006 });
  else if (k === 'lape') { for (let i = 0; i < 3; i++) hiss(t + i * .17, .06, .018, 'bandpass', 900 + i * 130, F, { q: 3, a: .01 }); }
  else if (k === 'pouf') { hiss(t, .28, .05, 'lowpass', 900, F, { a: .01, f1: 260 }); tone('sine', 150, 70, t, .16, .05, F, { glide: .12 }); }
  else if (k === 'coeur') { tone('sine', 62, 44, t, .2, .16, F, { glide: .14, a: .012 }); tone('sine', 54, 40, t + .27, .22, .1, F, { glide: .15, a: .012 }); }
  else if (k === 'mesange') for (let i = 0; i < 4; i++) { tone('sine', rnd(7000, 7600), 6700, t + i * .13 + rnd(0, .03), .07, .009, F, { a: .006 }); }
  else if (k === 'glacechante') { const f = rnd(1500, 2600); tone('sine', f, f * .07, t, .75, .035, F, { glide: .32, a: .002 }); tone('sine', f * 1.5, f * .09, t + .02, .5, .014, F, { glide: .2, a: .002 }); tone('sine', 120, 66, t + .12, 1.8, .035, F, { glide: 1.2, a: .1 }); }
  else if (k === 'sifflet') tone('sine', 2850, 2500, t, .2, .03, F, { glide: .16, a: .006 });
  else if (k === 'sifflets') for (let i = 0; i < 5; i++) tone('sine', 2850, 2450, t + i * .2, .12, .026, F, { glide: .1, a: .006 });
  else if (k === 'coucou') for (let i = 0; i < 3; i++) { tone('sine', 698, 690, t + i * 1.1, .2, .032, F, { a: .03 }); tone('sine', 554, 548, t + i * 1.1 + .3, .34, .032, F, { a: .03 }); }
  else if (k === 'pepie') for (let i = 0; i < 5; i++) tone('sine', 3300, 3900, t + i * .11, .06, .009, F, { glide: .05 });
  else if (k === 'soin') [1180, 1480, 1760].forEach((f, i) => tone('sine', f, f * 1.12, t + i * .11, .12, .018, F, { a: .01, glide: .08 }));
  else if (k === 'clac') { tone('square', 2100, 300, t, .03, .02, F); hiss(t, .05, .03, 'bandpass', 3000, F, { q: 2 }); }
  else if (k === 'barrit') { tone('sawtooth', 310, 520, t, .28, .03, F, { a: .03, glide: .2, lp: 1900, vib: 24, vd: 22 }); tone('sawtooth', 540, 400, t + .24, .75, .034, F, { a: .03, glide: .6, lp: 2100, vib: 29, vd: 30 }); tone('sine', 88, 70, t, 1.1, .03, F, { a: .1 }); }
  else if (k === 'souffle') hiss(t, .5, .03, 'bandpass', 900, F, { q: .8, a: .05 });
  else if (k === 'drongo') { for (let i = 0; i < 4; i++) { tone('square', 1700 + 260 * (i % 2), 1250, t + i * .12, .08, .012, F, { lp: 3400, glide: .06 }); } tone('sine', 2300, 1500, t + .52, .16, .016, F, { glide: .12 }); }
  else if (k === 'siffle') hiss(t, .9, .03, 'highpass', 3600, F, { q: .7, a: .12 });
  else if (k === 'flamant') for (let i = 0; i < 5; i++) tone('sawtooth', rnd(300, 390), rnd(240, 280), t + i * .11 + rnd(0, .05), .12, .013, F, { lp: 1300, bp: 1, q: 1.4, vib: 40, vd: 25 });
  else if (k === 'plouf') { hiss(t, .18, .03, 'lowpass', 1300, F, { q: .8, a: .004 }); tone('sine', 220, 90, t, .16, .03, F, { glide: .12 }); }
  else if (k === 'orque') { tone('sine', 720, 1500, t, .5, .02, F, { a: .06, glide: .3 }); tone('triangle', 1250, 820, t + .55, .6, .014, F, { a: .05, glide: .4 }); tone('sine', 900, 1900, t + 1.25, .35, .012, F, { a: .04, glide: .25 }); }
  else if (k === 'bulles') { for (let i = 0; i < 7; i++) { const f = rnd(260, 620); tone('sine', f, f * 1.9, t + i * .09 + rnd(0, .05), .09, .014, F, { a: .01, glide: .07 }); } }
  else if (k === 'gue') { hiss(t, .22, .03, 'bandpass', 1500, F, { q: .8, a: .01 }); tone('sine', 480, 980, t, .07, .015, F, { glide: .05 }); }
  else if (k === 'debacle') { for (let i = 0; i < 6; i++) { const u = t + i * .23 + Math.random() * .15; hiss(u, .08, .06, 'bandpass', 900 + Math.random() * 2200, F, { q: 3 }); tone('sine', 190 - i * 14, 90, u, .3, .05, F, { glide: .2 }); } }
  else if (k === 'grondement') { tone('sine', 46, 38, t, 7, .09, F, { a: 1.5 }); tone('triangle', 62, 44, t + .6, 6, .04, F, { a: 1.5 }); }
  else if (k === 'peng') { tone('sawtooth', 340, 300, t, .16, .02, F, { lp: 1100, bp: 1, q: 3, vib: 38, vd: 40 }); tone('sawtooth', 360, 280, t + .2, .3, .02, F, { lp: 1100, bp: 1, q: 3, vib: 34, vd: 46 }); }
  else if (k === 'seal') tone('sawtooth', 170, 120, t, .5, .025, F, { lp: 520, bp: 1, q: 3, vib: 9, vd: 16, a: .06 });
  else if (k === 'surialarm') for (let i = 0; i < 6; i++) tone('sawtooth', 1250 - i * 25, 880, t + i * .13, .08, .02, F, { lp: 2300, bp: 1, q: 3, glide: .07 });
  else if (k === 'suriwatch') { tone('sine', 980, 860, t, .09, .012, F, { glide: .08 }); tone('sine', 940, 820, t + .2, .1, .01, F, { glide: .09 }); }
  else if (k === 'crac') { tone('sawtooth', 170, 60, t, .5, .02, F, { lp: 700 }); tone('triangle', 90, 38, t + .75, .6, .05, F, { a: .01, lp: 400 }); }
  else if (k === 'squeak') for (let i = 0; i < 7; i++) tone('sine', 3600, 3000, t + i * .06, .035, .008, F);
  else if (k === 'drum') for (let i = 0; i < 14; i++) { hiss(t + i * .055, .025, .03 * (1 - i / 18), 'bandpass', 1400, F, { q: 6 }); tone('sine', 900, 500, t + i * .055, .03, .01 * (1 - i / 18), F); }
  else if (k === 'grunt') for (let i = 0; i < 3; i++) tone('sawtooth', 110, 80, t + i * .22, .16, .03, F, { lp: 400, vib: 20, vd: 10 });
  else if (k === 'hoot') { tone('sine', 410, 380, t, .55, .045, F, { a: .06, glide: .4, lp: 900 }); tone('sine', 400, 380, t + 1.05, .2, .03, F, { a: .03, lp: 900 }); tone('sine', 420, 360, t + 1.4, 1, .04, F, { a: .06, glide: .9, vib: 22, vd: 18, lp: 900 }); }
  else if (k === 'kewick') { tone('sine', 1300, 1900, t, .12, .025, F, { glide: .08 }); tone('sine', 1900, 1500, t + .13, .18, .02, F, { glide: .15 }); }
  else if (k === 'grele') for (let i = 0; i < 4; i++) hiss(t + i * .04 * rnd(.5, 1.4), .03, .02 * rnd(.4, 1), 'bandpass', rnd(2600, 5200), F, { a: .001, q: 2.2 });
  else if (k === 'thunder') { hiss(t, .18, .12, 'highpass', 1400, F, { a: .002 }); hiss(t + .05, 3.2, .16, 'lowpass', 260, F, { a: .08, f1: 55, q: .7 }); tone('sine', 55, 38, t, 2.4, .1, F, { a: .1 }); }
  else if (k === 'splash') { hiss(t, .5, .05, 'bandpass', 1800, F, { q: .7, a: .02 }); tone('sine', 400, 900, t, .1, .02, F, { glide: .08 }); }
  else if (k === 'surf') { const v = .028 + orages.s * .012; hiss(t, 2.8, v, 'lowpass', 380, F, { a: 1.1, f1: 1300 }); hiss(t + 1.2, 2.4, v * .7, 'bandpass', 2400, F, { a: .5, f1: 700, q: .5 }); }
  else if (k === 'clack') { tone('triangle', 820, 520, t, .05, .06, F); tone('triangle', 640, 400, t + .07, .05, .045, F); hiss(t, .08, .04, 'bandpass', 1500, F, { q: 3 }); }
  else if (k === 'roar') { tone('sawtooth', 150, 95, t, 1.6, .03, F, { a: .25, glide: 1.4, lp: 500, vib: 6, vd: 6 }); tone('sine', 300, 190, t, 1.6, .02, F, { a: .25, glide: 1.4 }); }
  else if (k === 'buzz') { tone('sawtooth', 210, 240, t, 2.2, .012, F, { a: .3, vib: 28, vd: 14, lp: 1100 }); tone('sawtooth', 260, 230, t + .3, 1.8, .009, F, { a: .3, vib: 31, vd: 12, lp: 1200 }); }
  else if (k === 'lamb') bleat(t, .05, 1.7);
  else if (k === 'alarm') { bleat(t, .05, 1.25); bleat(t + .28, .04, 1.4); bleat(t + .5, .035, 1.1); }
}

  static voix(k, p, t, v) { if (leSilence.t > 0 && v < 1.1 && k !== 'eagle' && k !== 'wolf') return 0; if (p) regards.poserEn(p, .38 + .25 * Math.min(1, v || 0), p, 1.3); const X = VX[k]; if (!X || !sortieAudio || !sortieAudio.czF || sndMode === 2 || sortieAudio.ctx.state !== 'running') return 0; t = t || ''; vT = sortieAudio.ctx.currentTime + .03; vF = muPan(p, plongee.on ? sortieAudio.muS : airEntreNous.parent(p, sortieAudio.czF)); vG = v * musique.va * (VXG[k] || 1.5) * (VXN[k] || 1); muEfface(v * musique.va); vQ = (/agneau|faon|petit|chamelon|caneton|marcassin|louveteau|renardeau|éléphanteau|cabri|marmotton|baleineau|veau|jeune/i.test(t) && !/ses petits|leurs? petits/i.test(t) ? 1.45 : 1) * lgTon(p);
  if (/\bdor(t|ment|mant)|endormi|ronfle|sieste|sommeil/i.test(t) && !/i/.test(X[4] || '')) { const b = { bear: 1, eleph: 1, camel: 1, boar: 1, wolf: .7, deer: .6, sheep: .6, seal: .9 }[k] || .4; vh(1.3, .016 * (.5 + b), 'lowpass', 520, { a: .6 }); vh(1.2, .011 * (.5 + b), 'bandpass', 700, { a: .3, q: 1, f1: 380 }, 1.7); if (b > .8) vo('sawtooth', 58, 48, 1.1, .016, { lp: 260, a: .5, vib: 17, vd: 7 }); }
  else X[3](t); chantsQuiSeRepondent.ensuite(k, p, v); musique.dit = k; musique.jeu[k] = (musique.jeu[k] || 0) + 1; return 1; }
}
