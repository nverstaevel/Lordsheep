/* ---------- Apprentissage ---------- */
function trimMem(e) {
  e.mem = e.mem.filter(m => T - m.t < 12);
  if (e.mem.length > 20) e.mem = e.mem.slice(-20);
}
function remember(e, s, a, w, extra) {
  e.mem.push(Object.assign({ s, a, w, t: T }, extra));
  trimMem(e);
}
function signal(e, r, divine) {
  if (e.prophet) r *= 1.5;
  if (e.tr && e.tr.includes('pieux')) r *= 1.3;
  let bi = -1,
    bk = 0;
  const cc = !e.wolf && colonies[e.col],
    acc = cc ? (divine ? cc.div : cc.nat) : null,
    accN = cc ? (divine ? cc.divN : cc.natN) : null;
  for (const m of e.mem) {
    const age = T - m.t;
    if (age > 12) continue;
    const i = m.s * e.na + m.a,
      k = LR * r * m.w * Math.exp(-age / 4);
    e.Q[i] = clamp(e.Q[i] + k, -2.5, 2.5);
    if (acc) {
      if (k > 0) acc[i] += k;
      else accN[i] -= k;
    }
    if (Math.abs(k) > Math.abs(bk)) {
      bk = k;
      bi = i;
    }
  }
  if (bi >= 0 && Math.abs(bk) > 0.05) e.chg = { i: bi, d: bk, t: T };
  e.glow = r > 0 ? Math.max(e.glow, Math.min(1, r)) : Math.min(e.glow, Math.max(-1, r));
}
function softPick(e, st, ok, bias) {
  const w = [];
  let sum = 0;
  for (let a = 0; a < e.na; a++) {
    const v = ok(a) ? Math.exp((e.Q[st * e.na + a] + bias(a)) / TEMP) : 0;
    w.push(v);
    sum += v;
  }
  let r = Math.random() * sum,
    a = 0;
  while (a < e.na - 1 && (r -= w[a]) > 0) a++;
  while (!ok(a)) a = (a + 1) % e.na;
  return a;
}
const skillUp = (s, a) => {
  s.sk[a] = Math.min(3, s.sk[a] + (colonies[s.col].tech.has('metiers') ? 0.3 : 0.15));
};
const roleOf = s => {
  let b = 7;
  for (let a = 8; a < NA; a++) if (s.sk[a] > s.sk[b]) b = a;
  return s.sk[b] >= 1 ? ROLE[b] : null;
};
