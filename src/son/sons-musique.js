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
    st: null,
    stT: 0
  };
  initBeds();
  applySnd();
  if (!window.__capCtx) sortieAudio.iv = setInterval(vieDuSon, 40);
}
function applySnd() {
  if (!sortieAudio) return;
  const t = sortieAudio.ctx.currentTime;
  sortieAudio.music.gain.setTargetAtTime(sndMode === 0 ? 0.22 : 0, t, 0.1);
  sortieAudio.sfx.gain.setTargetAtTime(sndMode < 2 ? 0.5 * confortDeVue.vn : 0, t, 0.05);
  sortieAudio.amb.gain.setTargetAtTime(sndMode < 2 && commence ? confortDeVue.vn : 0, t, 0.3);
  sortieAudio.mlp.frequency.setTargetAtTime(18000, t, 0.25);
  czApplySnd();
}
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

/* Ambiance : vent, mer, pluie en boucle */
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
  const vc = pickDir(innerWidth / 2, innerHeight / 2) || camN;
  let rain = 0;
  for (const st of averses) if (st.raining) rain = Math.max(rain, clamp((st.p.dot(camN) - 0.88) / 0.12, 0, 1));
  return { rain, sea: Planete.altitude(vc) < 0 ? 1 : 0 };
}
function vieDuSon() {
  if (!sortieAudio || sortieAudio.ctx.state !== 'running') return;
  const now = sortieAudio.ctx.currentTime;
  if (commence && (sortieAudio.stT -= 0.04) <= 0) {
    sortieAudio.stT = 0.25;
    sortieAudio.st = audioState();
    avancerLAmbiance(now);
  }
  if (commence || chargement.on) czAudio(now);
}
function avancerLAmbiance(now) {
  const S = sortieAudio.st,
    B = sortieAudio.beds;
  if (!B) return;
  const k = 0.6;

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

  const sn = ecosysteme.si === 3 && ecosysteme.f > 0.08;
  B.rain.g.gain.setTargetAtTime(S.rain * (sn ? 0.02 : 0.09), now, k);
  B.rain2.g.gain.setTargetAtTime(S.rain * (sn ? 0.01 : 0.05), now, k);
}
