/* --- Sons : réverbération, musique générative, ambiances --- */
function czAudioInit() {
  if (!sortieAudio || sortieAudio.czM) return;
  const c = sortieAudio.ctx,
    len = Math.floor(c.sampleRate * 3.4),
    ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
  }
  const rv = c.createConvolver();
  rv.buffer = ir;
  const wet = c.createGain();
  wet.gain.value = 0.6;
  rv.connect(wet);
  wet.connect(sortieAudio.master);
  const m = c.createGain();
  m.gain.value = 0;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 4800;
  m.connect(lp);
  lp.connect(sortieAudio.master);
  const ms = c.createGain();
  ms.gain.value = 0.9;
  lp.connect(ms);
  ms.connect(rv);
  const as = c.createGain();
  as.gain.value = 0;
  sortieAudio.amb.connect(as);
  as.connect(rv);
  const fs = c.createGain();
  fs.gain.value = 0.7;
  fs.connect(sortieAudio.amb);
  Object.assign(sortieAudio, {
    czM: m,
    czAs: as,
    czF: fs,
    czNext: 0,
    czStep: 0,
    czIdx: 6,
    czOwl: 10,
    czFrog: 2,
    czWh: 8,
    czGull: 5,
    czCk: 14,
    czBb: 3,
    czTod: ''
  });
  czApplySnd();
}
function czApplySnd() {
  if (!sortieAudio || !sortieAudio.czM) return;
  const t = sortieAudio.ctx.currentTime;
  sortieAudio.czM.gain.setTargetAtTime(enContemplation() && sndMode === 0 ? 0.55 * confortDeVue.vm : 0, t, 0.8);
  sortieAudio.czAs.gain.setTargetAtTime(enContemplation() && sndMode < 2 ? 0.5 * confortDeVue.vn : 0, t, 0.5);
}
const CZS = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84, 86, 88];
