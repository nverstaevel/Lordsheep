/** Faire entendre un bruit ou une voix, là où ils naissent. */
class Sons {
  static bruit(k, p) {
    if (echos.retenir(Sons.bruit, k, p)) return;
    if (!sortieAudio || sndMode === 2 || sortieAudio.ctx.state !== 'running') return;
    if (p && p.dot(_zt.copy(camera.position).normalize()) < 0.55) return;
    const t = sortieAudio.ctx.currentTime + 0.02,
      F = muPan(p, (plongee.on && sortieAudio.muS) || sortieAudio.czF || sortieAudio.amb);
    {
      const s = { rainbow: 'arc', shoot: 'etoile' }[k];
      if (s) musique.signer(s);
    }
    if (k === 'volcan') {
      hiss(t, 6, 0.13, 'lowpass', 130, F, { a: 1.2, f1: 70, q: 0.8 });
      tone('sine', 44, 33, t, 5, 0.09, F, { a: 1 });
      for (let i = 0; i < 5; i++) hiss(t + rnd(0.6, 5), 0.5, 0.035, 'bandpass', rnd(300, 700), F, { a: 0.05, q: 0.8 });
    }
    if (k === 'page') {
      hiss(t, 0.22, 0.03, 'bandpass', 2600, F, { a: 0.06, q: 0.7, f1: 1400 });
      hiss(t + 0.2, 0.06, 0.02, 'bandpass', 1500, F, { a: 0.004, q: 1.4 });
    }
    if (k === 'pictoc') {
      for (let i = 0; i < 9; i++) hiss(t + i * 0.055, 0.03, 0.05, 'bandpass', 1300, F, { a: 0.001, q: 3 });
    }
    if (k === 'geyser') {
      hiss(t, 2.6, 0.05, 'bandpass', 700, F, { a: 0.5, q: 0.6, f1: 1500 });
      hiss(t, 3, 0.03, 'lowpass', 260, F, { a: 0.3 });
      for (let i = 0; i < 6; i++) tone('sine', rnd(180, 300), 420, t + i * 0.16, 0.09, 0.02, F, { glide: 0.07 });
    } else if (k === 'glace') {
      hiss(t, 0.5, 0.05, 'lowpass', 520, F, { a: 0.01 });
      tone('sine', 1500, 420, t, 0.22, 0.02, F, { a: 0.003, glide: 0.18 });
      tone('sine', 95, 48, t + 0.06, 1.3, 0.06, F, { a: 0.02, glide: 1 });
      hiss(t + 0.7, 1.2, 0.04, 'bandpass', 900, F, { a: 0.15, q: 0.7, f1: 400 });
    } else if (k === 'brin') {
      /* l'herbe qu'on coupe : deux petits froissements */
      const f = rnd(2400, 3600);
      hiss(t, 0.06, 0.012, 'bandpass', f, F, { a: 0.012, q: 1.4 });
      hiss(t + 0.09, 0.05, 0.007, 'bandpass', f * 0.8, F, { a: 0.01, q: 1.6 });
    } else if (k === 'goutte') {
      const f = pick([880, 1047, 1175, 1319, 1568]) * rnd(0.98, 1.02);
      tone('sine', f, f * 1.25, t, 0.09, rnd(0.006, 0.014), F, { a: 0.002, glide: 0.05 });
    } else if (k === 'plip') {
      tone('sine', 700, 1500, t, 0.07, 0.05, F, { glide: 0.05 });
      hiss(t, 0.05, 0.02, 'bandpass', 2500, F, { q: 2 });
    } else if (k === 'drop') {
      tone('sine', 520, 1300, t, 0.12, 0.07, F, { glide: 0.1 });
      tone('sine', 900, 1700, t + 0.18, 0.08, 0.03, F);
    } else if (k === 'spout') hiss(t, 1.3, 0.06, 'bandpass', 1100, F, { a: 0.15, q: 0.8, f1: 500 });
    else if (k === 'chime') {
      const b = pick([72, 74, 76, 79, 81]);
      [0, 3, 7].forEach((d, i) => {
        const m = CZS[Math.min(CZS.length - 1, CZS.indexOf(b) + [0, 2, 4][i])];
        tone('sine', mtof(m), 0, t + i * 0.09, 1.6, 0.05, F, { a: 0.003 });
        tone('sine', mtof(m) * 2.76, 0, t + i * 0.09, 0.5, 0.01, F);
      });
    } else if (k === 'rainbow')
      [72, 76, 79, 83, 86, 91].forEach((m, i) => tone('sine', mtof(m), 0, t + i * 0.14, 2.4, 0.03, F, { a: 0.01 }));
    else if (k === 'flap') for (let i = 0; i < 6; i++) hiss(t + i * 0.07, 0.06, 0.025, 'bandpass', 900, F, { q: 1.2 });
    else if (k === 'shoot') tone('sine', 3200, 1400, t, 0.9, 0.012, F, { a: 0.05, glide: 0.8 });
    else if (k === 'caw')
      for (let i = 0; i < 2; i++) tone('sawtooth', 640, 470, t + i * 0.2, 0.13, 0.022, F, { lp: 1500, bp: 1, q: 2, glide: 0.1 });
    else if (k === 'eagle') {
      tone('sine', 2500, 1900, t, 0.5, 0.02, F, { glide: 0.4, vib: 14, vd: 90 });
      tone('sine', 2300, 1700, t + 0.55, 0.35, 0.012, F, { glide: 0.3 });
    } else if (k === 'heron') tone('sawtooth', 260, 170, t, 0.4, 0.03, F, { lp: 700, vib: 30, vd: 25 });
    else if (k === 'corne') {
      tone('triangle', 620, 180, t, 0.09, 0.07, F);
      hiss(t, 0.05, 0.05, 'bandpass', 2400, F, { q: 1.4, a: 0.002 });
      tone('sine', 240, 120, t + 0.01, 0.16, 0.04, F);
    } else if (k === 'martin') {
      for (let i = 0; i < 3; i++) tone('sine', 3900, 3300, t + i * 0.13, 0.08, 0.014, F);
    } else if (k === 'merle') {
      let x = t;
      for (let i = 0; i < 6; i++) {
        const f = pick([1650, 1850, 2080, 2350, 2600]),
          d = rnd(0.12, 0.26);
        tone('sine', f, f * rnd(0.86, 1.16), x, d, 0.017, F, { a: 0.02, vib: 7, vd: 14 });
        x += d + rnd(0.02, 0.1);
      }
    } else if (k === 'adieu') {
      [392, 523, 659, 587].forEach((f, i) => tone('sine', f, f, t + i * 0.55, 2.2, 0.022, F, { a: 0.25 }));
    } else if (k === 'geai')
      for (let i = 0; i < 3; i++) {
        tone('sawtooth', 1500, 1050, t + i * 0.2, 0.15, 0.02, F, { lp: 2900, bp: 1, q: 1.6, vib: 55, vd: 170, a: 0.008 });
        hiss(t + i * 0.2, 0.13, 0.02, 'bandpass', 2300, F, { q: 1.3, a: 0.01 });
      }
    else if (k === 'coasseb' || k === 'coasseh') {
      const f = (k === 'coasseh' ? 620 : 470) * rnd(0.97, 1.03);
      for (let i = 0; i < 3; i++) tone('sawtooth', f, f * 1.12, t + i * 0.075, 0.06, 0.02, F, { lp: f * 2.4, bp: 1, q: 3.5, a: 0.008 });
    } else if (k === 'grebe')
      for (let i = 0; i < 3; i++) tone('sawtooth', 430, 360, t + i * 0.19, 0.13, 0.012, F, { lp: 1250, bp: 1, q: 3, a: 0.02 });
    else if (k === 'patte') hiss(t, 0.05, 0.04, 'lowpass', 620, F, { a: 0.003 });
    else if (k === 'roucou') {
      tone('sine', 440, 520, t, 1.5, 0.02, F, { vib: 11, vd: 70, a: 0.1, glide: 0.7 });
      tone('sine', 350, 400, t + 0.05, 1.4, 0.01, F, { vib: 11, vd: 40, a: 0.1 });
    } else if (k === 'tchouich') {
      hiss(t, 0.12, 0.03, 'bandpass', 2300, F, { q: 1.4, a: 0.02 });
      hiss(t + 0.14, 0.42, 0.045, 'bandpass', 3400, F, { q: 1.1, a: 0.06, f1: 1700 });
    } else if (k === 'baille') {
      tone('sine', 330, 520, t, 0.5, 0.014, F, { a: 0.15, glide: 0.4 });
      tone('sine', 500, 190, t + 0.45, 0.8, 0.014, F, { a: 0.05, glide: 0.75 });
      hiss(t + 0.1, 1.2, 0.012, 'bandpass', 900, F, { q: 1.2, a: 0.4 });
    } else if (k === 'bailleh') {
      tone('triangle', 420, 560, t, 0.35, 0.008, F, { a: 0.1, glide: 0.3 });
      tone('triangle', 560, 300, t + 0.32, 0.55, 0.008, F, { a: 0.04, glide: 0.5 });
      hiss(t + 0.1, 0.8, 0.008, 'bandpass', 1300, F, { q: 1.2, a: 0.25 });
    } else if (k === 'atchoum') {
      hiss(t, 0.06, 0.02, 'bandpass', 1500, F, { q: 1.5, a: 0.03 });
      hiss(t + 0.09, 0.22, 0.05, 'bandpass', 2600, F, { q: 0.8, a: 0.005 });
      tone('triangle', 620, 260, t + 0.09, 0.12, 0.012, F, { a: 0.004, glide: 0.1 });
    } else if (k === 'gratte') {
      for (let i = 0; i < 9; i++) hiss(t + i * 0.165, 0.06, 0.011, 'bandpass', rnd(1700, 2300), F, { q: 2, a: 0.01 });
    } else if (k === 'crrr') {
      for (let i = 0; i < 2; i++) {
        hiss(t + i * 0.24, 0.17, 0.013, 'bandpass', 3400, F, { q: 5, a: 0.02 });
        tone('triangle', 2500, 2100, t + i * 0.24, 0.14, 0.004, F, { a: 0.02 });
      }
    } else if (k === 'tchak') {
      for (let i = 0; i < 6; i++) {
        const u = t + i * 0.085;
        hiss(u, 0.035, 0.02, 'bandpass', 2700, F, { q: 3, a: 0.004 });
        tone('square', 1500, 1150, u, 0.03, 0.003, F, { a: 0.003 });
      }
    } else if (k === 'hum') {
      tone('sine', 92, 78, t, 2.2, 0.03, F, { a: 0.5, glide: 1.8 });
      tone('sine', 184, 156, t, 2.2, 0.011, F, { a: 0.5, glide: 1.8 });
    } else if (k === 'pas') {
      /* un petit choc mat : un fruit qui tombe, une pierre qui retombe */
      hiss(t, 0.09, 0.03, 'lowpass', 620, F, { a: 0.004, f1: 240 });
      tone('sine', 170, 95, t, 0.08, 0.028, F, { a: 0.004, glide: 0.06 });
    } else if (k === 'mgclac') {
      hiss(t, 0.02, 0.014, 'bandpass', 2600, F, { q: 3 });
      tone('triangle', 900, 500, t, 0.03, 0.01, F, { a: 0.002, glide: 0.02 });
    } else if (k === 'capcri') {
      for (let i = 0; i < 3; i++) {
        tone('sawtooth', 520, 260, t + i * 0.19, 0.08, 0.014, F, { a: 0.004, glide: 0.07 });
        hiss(t + i * 0.19, 0.05, 0.01, 'bandpass', 1100, F, { q: 1 });
      }
    } else if (k === 'sapcri') {
      for (let i = 0; i < 5; i++) {
        const f = 1350 + 260 * (i % 2) + Math.random() * 120;
        tone('sawtooth', f, f * 0.7, t + i * 0.11, 0.07, 0.007, F, { a: 0.004, glide: 0.06 });
        tone('sine', f, f * 0.7, t + i * 0.11, 0.07, 0.009, F, { a: 0.004, glide: 0.06 });
      }
    } else if (k === 'jagr') {
      for (let i = 0; i < 4; i++) {
        tone('sawtooth', 92, 62, t + i * 0.27, 0.2, 0.024, F, { a: 0.03, glide: 0.16 });
        hiss(t + i * 0.27, 0.17, 0.014, 'lowpass', 520, F, { a: 0.04 });
      }
    } else if (k === 'jgtoc') {
      tone('triangle', 410, 190, t, 0.07, 0.028, F, { a: 0.002, glide: 0.05 });
      hiss(t, 0.03, 0.012, 'bandpass', 1900, F, { q: 2 });
    } else if (k === 'jgpof') {
      tone('sine', 190, 90, t, 0.08, 0.014, F, { a: 0.003, glide: 0.06 });
    } else if (k === 'toucri') {
      for (let i = 0; i < 5; i++) tone('sawtooth', 620, 430, t + i * 0.24, 0.13, 0.007, F, { a: 0.01, glide: 0.1 });
    } else if (k === 'aracri') {
      for (let i = 0; i < 5; i++) {
        const u = t + i * 0.23 + Math.random() * 0.09,
          f = 900 + Math.random() * 350;
        tone('sawtooth', f, f * 0.75, u, 0.15, 0.0055, F, { a: 0.012, glide: 0.12 });
        hiss(u, 0.13, 0.005, 'bandpass', 1900, F, { q: 2 });
      }
    } else if (k === 'kbond') {
      for (let i = 0; i < 4; i++) {
        tone('sine', 95, 52, t + i * 0.3, 0.12, 0.03, F, { a: 0.005, glide: 0.08 });
        hiss(t + i * 0.3, 0.05, 0.008, 'lowpass', 500, F, {});
      }
    } else if (k === 'ktamb') {
      for (let i = 0; i < 3; i++) tone('sine', 120, 48, t + i * 0.22, 0.16, 0.05, F, { a: 0.003, glide: 0.1 });
    } else if (k === 'ktape') {
      tone('triangle', 170, 70, t, 0.09, 0.03, F, { a: 0.002, glide: 0.07 });
      hiss(t, 0.05, 0.014, 'bandpass', 900, F, { q: 1 });
    } else if (k === 'orplouf') {
      tone('sine', 420, 180, t, 0.12, 0.025, F, { a: 0.004, glide: 0.1 });
      hiss(t + 0.02, 0.14, 0.012, 'bandpass', 1300, F, { q: 1 });
    } else if (k === 'kooka') {
      for (let i = 0; i < 17; i++) {
        const v = i / 17,
          u = t + i * (0.17 - 0.05 * Math.sin(v * Math.PI)),
          f = 520 + 420 * Math.sin(v * Math.PI) + (i % 2 ? 90 : 0);
        tone('sawtooth', f, f * 0.72, u, 0.09, 0.009, F, { a: 0.008, glide: 0.07 });
        tone('sine', f * 1.02, f * 0.74, u, 0.1, 0.018, F, { a: 0.008, glide: 0.07 });
      }
    } else if (k === 'galah') {
      for (let i = 0; i < 6; i++) {
        const u = t + i * 0.14 + Math.random() * 0.06,
          f = 1500 + Math.random() * 500;
        tone('sawtooth', f, f * 0.8, u, 0.1, 0.0045, F, { a: 0.01, glide: 0.08 });
        hiss(u, 0.08, 0.005, 'bandpass', 2600, F, { q: 3 });
      }
    } else if (k === 'jardin') {
      hiss(t, 0.3, 0.008, 'bandpass', 2400, F, { q: 8, a: 0.1 });
      for (let i = 0; i < 4; i++) tone('triangle', 1900 - i * 160, 1500, t + 0.35 + i * 0.08, 0.05, 0.006, F, { a: 0.004 });
    } else if (k === 'jase') {
      const n = 2 + ((Math.random() * 3) | 0);
      for (let i = 0; i < n; i++) {
        const f = rnd(1900, 3600);
        tone('sine', f, f * rnd(0.6, 1.35), t + i * rnd(0.07, 0.13), rnd(0.05, 0.11), 0.009, F, { a: 0.008 });
      }
    } else if (k === 'fend') hiss(t, 1.1, 0.03, 'bandpass', 1500, F, { q: 1.6, a: 0.5 });
    else if (k === 'houp') for (let i = 0; i < 3; i++) tone('sine', 560, 510, t + i * 0.2, 0.13, 0.03, F, { a: 0.02 });
    else if (k === 'tchip') tone('sine', rnd(3100, 3600), 2700, t, 0.07, 0.012, F, { a: 0.006 });
    else if (k === 'lape') {
      for (let i = 0; i < 3; i++) hiss(t + i * 0.17, 0.06, 0.018, 'bandpass', 900 + i * 130, F, { q: 3, a: 0.01 });
    } else if (k === 'pouf') {
      hiss(t, 0.28, 0.05, 'lowpass', 900, F, { a: 0.01, f1: 260 });
      tone('sine', 150, 70, t, 0.16, 0.05, F, { glide: 0.12 });
    } else if (k === 'coeur') {
      tone('sine', 62, 44, t, 0.2, 0.16, F, { glide: 0.14, a: 0.012 });
      tone('sine', 54, 40, t + 0.27, 0.22, 0.1, F, { glide: 0.15, a: 0.012 });
    } else if (k === 'mesange')
      for (let i = 0; i < 4; i++) {
        tone('sine', rnd(7000, 7600), 6700, t + i * 0.13 + rnd(0, 0.03), 0.07, 0.009, F, { a: 0.006 });
      }
    else if (k === 'glacechante') {
      const f = rnd(1500, 2600);
      tone('sine', f, f * 0.07, t, 0.75, 0.035, F, { glide: 0.32, a: 0.002 });
      tone('sine', f * 1.5, f * 0.09, t + 0.02, 0.5, 0.014, F, { glide: 0.2, a: 0.002 });
      tone('sine', 120, 66, t + 0.12, 1.8, 0.035, F, { glide: 1.2, a: 0.1 });
    } else if (k === 'sifflet') tone('sine', 2850, 2500, t, 0.2, 0.03, F, { glide: 0.16, a: 0.006 });
    else if (k === 'sifflets') for (let i = 0; i < 5; i++) tone('sine', 2850, 2450, t + i * 0.2, 0.12, 0.026, F, { glide: 0.1, a: 0.006 });
    else if (k === 'coucou')
      for (let i = 0; i < 3; i++) {
        tone('sine', 698, 690, t + i * 1.1, 0.2, 0.032, F, { a: 0.03 });
        tone('sine', 554, 548, t + i * 1.1 + 0.3, 0.34, 0.032, F, { a: 0.03 });
      }
    else if (k === 'pepie') for (let i = 0; i < 5; i++) tone('sine', 3300, 3900, t + i * 0.11, 0.06, 0.009, F, { glide: 0.05 });
    else if (k === 'soin')
      [1180, 1480, 1760].forEach((f, i) => tone('sine', f, f * 1.12, t + i * 0.11, 0.12, 0.018, F, { a: 0.01, glide: 0.08 }));
    else if (k === 'clac') {
      tone('square', 2100, 300, t, 0.03, 0.02, F);
      hiss(t, 0.05, 0.03, 'bandpass', 3000, F, { q: 2 });
    } else if (k === 'barrit') {
      tone('sawtooth', 310, 520, t, 0.28, 0.03, F, { a: 0.03, glide: 0.2, lp: 1900, vib: 24, vd: 22 });
      tone('sawtooth', 540, 400, t + 0.24, 0.75, 0.034, F, { a: 0.03, glide: 0.6, lp: 2100, vib: 29, vd: 30 });
      tone('sine', 88, 70, t, 1.1, 0.03, F, { a: 0.1 });
    } else if (k === 'souffle') hiss(t, 0.5, 0.03, 'bandpass', 900, F, { q: 0.8, a: 0.05 });
    else if (k === 'drongo') {
      for (let i = 0; i < 4; i++) {
        tone('square', 1700 + 260 * (i % 2), 1250, t + i * 0.12, 0.08, 0.012, F, { lp: 3400, glide: 0.06 });
      }
      tone('sine', 2300, 1500, t + 0.52, 0.16, 0.016, F, { glide: 0.12 });
    } else if (k === 'siffle') hiss(t, 0.9, 0.03, 'highpass', 3600, F, { q: 0.7, a: 0.12 });
    else if (k === 'flamant')
      for (let i = 0; i < 5; i++)
        tone('sawtooth', rnd(300, 390), rnd(240, 280), t + i * 0.11 + rnd(0, 0.05), 0.12, 0.013, F, {
          lp: 1300,
          bp: 1,
          q: 1.4,
          vib: 40,
          vd: 25
        });
    else if (k === 'plouf') {
      hiss(t, 0.18, 0.03, 'lowpass', 1300, F, { q: 0.8, a: 0.004 });
      tone('sine', 220, 90, t, 0.16, 0.03, F, { glide: 0.12 });
    } else if (k === 'orque') {
      tone('sine', 720, 1500, t, 0.5, 0.02, F, { a: 0.06, glide: 0.3 });
      tone('triangle', 1250, 820, t + 0.55, 0.6, 0.014, F, { a: 0.05, glide: 0.4 });
      tone('sine', 900, 1900, t + 1.25, 0.35, 0.012, F, { a: 0.04, glide: 0.25 });
    } else if (k === 'bulles') {
      for (let i = 0; i < 7; i++) {
        const f = rnd(260, 620);
        tone('sine', f, f * 1.9, t + i * 0.09 + rnd(0, 0.05), 0.09, 0.014, F, { a: 0.01, glide: 0.07 });
      }
    } else if (k === 'gue') {
      hiss(t, 0.22, 0.03, 'bandpass', 1500, F, { q: 0.8, a: 0.01 });
      tone('sine', 480, 980, t, 0.07, 0.015, F, { glide: 0.05 });
    } else if (k === 'debacle') {
      for (let i = 0; i < 6; i++) {
        const u = t + i * 0.23 + Math.random() * 0.15;
        hiss(u, 0.08, 0.06, 'bandpass', 900 + Math.random() * 2200, F, { q: 3 });
        tone('sine', 190 - i * 14, 90, u, 0.3, 0.05, F, { glide: 0.2 });
      }
    } else if (k === 'grondement') {
      tone('sine', 46, 38, t, 7, 0.09, F, { a: 1.5 });
      tone('triangle', 62, 44, t + 0.6, 6, 0.04, F, { a: 1.5 });
    } else if (k === 'peng') {
      tone('sawtooth', 340, 300, t, 0.16, 0.02, F, { lp: 1100, bp: 1, q: 3, vib: 38, vd: 40 });
      tone('sawtooth', 360, 280, t + 0.2, 0.3, 0.02, F, { lp: 1100, bp: 1, q: 3, vib: 34, vd: 46 });
    } else if (k === 'seal') tone('sawtooth', 170, 120, t, 0.5, 0.025, F, { lp: 520, bp: 1, q: 3, vib: 9, vd: 16, a: 0.06 });
    else if (k === 'surialarm')
      for (let i = 0; i < 6; i++) tone('sawtooth', 1250 - i * 25, 880, t + i * 0.13, 0.08, 0.02, F, { lp: 2300, bp: 1, q: 3, glide: 0.07 });
    else if (k === 'suriwatch') {
      tone('sine', 980, 860, t, 0.09, 0.012, F, { glide: 0.08 });
      tone('sine', 940, 820, t + 0.2, 0.1, 0.01, F, { glide: 0.09 });
    } else if (k === 'crac') {
      tone('sawtooth', 170, 60, t, 0.5, 0.02, F, { lp: 700 });
      tone('triangle', 90, 38, t + 0.75, 0.6, 0.05, F, { a: 0.01, lp: 400 });
    } else if (k === 'squeak') for (let i = 0; i < 7; i++) tone('sine', 3600, 3000, t + i * 0.06, 0.035, 0.008, F);
    else if (k === 'drum')
      for (let i = 0; i < 14; i++) {
        hiss(t + i * 0.055, 0.025, 0.03 * (1 - i / 18), 'bandpass', 1400, F, { q: 6 });
        tone('sine', 900, 500, t + i * 0.055, 0.03, 0.01 * (1 - i / 18), F);
      }
    else if (k === 'grunt')
      for (let i = 0; i < 3; i++) tone('sawtooth', 110, 80, t + i * 0.22, 0.16, 0.03, F, { lp: 400, vib: 20, vd: 10 });
    else if (k === 'hoot') {
      tone('sine', 410, 380, t, 0.55, 0.045, F, { a: 0.06, glide: 0.4, lp: 900 });
      tone('sine', 400, 380, t + 1.05, 0.2, 0.03, F, { a: 0.03, lp: 900 });
      tone('sine', 420, 360, t + 1.4, 1, 0.04, F, { a: 0.06, glide: 0.9, vib: 22, vd: 18, lp: 900 });
    } else if (k === 'kewick') {
      tone('sine', 1300, 1900, t, 0.12, 0.025, F, { glide: 0.08 });
      tone('sine', 1900, 1500, t + 0.13, 0.18, 0.02, F, { glide: 0.15 });
    } else if (k === 'grele')
      for (let i = 0; i < 4; i++)
        hiss(t + i * 0.04 * rnd(0.5, 1.4), 0.03, 0.02 * rnd(0.4, 1), 'bandpass', rnd(2600, 5200), F, { a: 0.001, q: 2.2 });
    else if (k === 'thunder') {
      hiss(t, 0.18, 0.12, 'highpass', 1400, F, { a: 0.002 });
      hiss(t + 0.05, 3.2, 0.16, 'lowpass', 260, F, { a: 0.08, f1: 55, q: 0.7 });
      tone('sine', 55, 38, t, 2.4, 0.1, F, { a: 0.1 });
    } else if (k === 'splash') {
      hiss(t, 0.5, 0.05, 'bandpass', 1800, F, { q: 0.7, a: 0.02 });
      tone('sine', 400, 900, t, 0.1, 0.02, F, { glide: 0.08 });
    } else if (k === 'surf') {
      const v = 0.028 + orages.s * 0.012;
      hiss(t, 2.8, v, 'lowpass', 380, F, { a: 1.1, f1: 1300 });
      hiss(t + 1.2, 2.4, v * 0.7, 'bandpass', 2400, F, { a: 0.5, f1: 700, q: 0.5 });
    } else if (k === 'clack') {
      tone('triangle', 820, 520, t, 0.05, 0.06, F);
      tone('triangle', 640, 400, t + 0.07, 0.05, 0.045, F);
      hiss(t, 0.08, 0.04, 'bandpass', 1500, F, { q: 3 });
    } else if (k === 'roar') {
      tone('sawtooth', 150, 95, t, 1.6, 0.03, F, { a: 0.25, glide: 1.4, lp: 500, vib: 6, vd: 6 });
      tone('sine', 300, 190, t, 1.6, 0.02, F, { a: 0.25, glide: 1.4 });
    } else if (k === 'buzz') {
      tone('sawtooth', 210, 240, t, 2.2, 0.012, F, { a: 0.3, vib: 28, vd: 14, lp: 1100 });
      tone('sawtooth', 260, 230, t + 0.3, 1.8, 0.009, F, { a: 0.3, vib: 31, vd: 12, lp: 1200 });
    } else if (k === 'lamb') bleat(t, 0.05, 1.7);
    else if (k === 'alarm') {
      bleat(t, 0.05, 1.25);
      bleat(t + 0.28, 0.04, 1.4);
      bleat(t + 0.5, 0.035, 1.1);
    }
  }

  static voix(k, p, t, v) {
    if (echos.retenir(Sons.voix, k, p, t, v)) return 0;
    if (leSilence.t > 0 && v < 1.1 && k !== 'eagle' && k !== 'wolf') return 0;
    if (p) regards.poserEn(p, 0.38 + 0.25 * Math.min(1, v || 0), p, 1.3);
    const X = VX[k];
    if (!X || !sortieAudio || !sortieAudio.czF || sndMode === 2 || sortieAudio.ctx.state !== 'running') return 0;
    t = t || '';
    vT = sortieAudio.ctx.currentTime + 0.03;
    vF = muPan(p, plongee.on ? sortieAudio.muS : airEntreNous.parent(p, sortieAudio.czF));
    vG = v * musique.va * (VXG[k] || 1.5) * (VXN[k] || 1);
    muEfface(v * musique.va);
    vQ =
      (/agneau|faon|petit|chamelon|caneton|marcassin|louveteau|renardeau|éléphanteau|cabri|marmotton|baleineau|veau|jeune/i.test(t) &&
      !/ses petits|leurs? petits/i.test(t)
        ? 1.45
        : 1 + 0.5 * enfances.voix(k, p)) *
      lgTon(p) *
      voixDeChacun.accorder(k, p);
    if (/\bdor(t|ment|mant)|endormi|ronfle|sieste|sommeil/i.test(t) && !/i/.test(X[4] || '')) {
      const b = { bear: 1, eleph: 1, camel: 1, boar: 1, wolf: 0.7, deer: 0.6, sheep: 0.6, seal: 0.9 }[k] || 0.4;
      vh(1.3, 0.016 * (0.5 + b), 'lowpass', 520, { a: 0.6 });
      vh(1.2, 0.011 * (0.5 + b), 'bandpass', 700, { a: 0.3, q: 1, f1: 380 }, 1.7);
      if (b > 0.8) vo('sawtooth', 58, 48, 1.1, 0.016, { lp: 260, a: 0.5, vib: 17, vd: 7 });
    } else X[3](t);
    chantsQuiSeRepondent.ensuite(k, p, v);
    musique.dit = k;
    musique.jeu[k] = (musique.jeu[k] || 0) + 1;
    return 1;
  }
}
