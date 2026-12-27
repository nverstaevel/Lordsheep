/* ================= v72 : la spirale des manchots =================
   Dans le blizzard, la colonie s'enroule en double spirale. Un bras mène au centre, l'autre en ressort : chacun avance d'un pas après l'autre,
   se réchauffe au milieu, puis revient prendre sa part de vent. Personne ne reste dehors, personne ne garde la meilleure place. */
function spCourbe(n, s) {
  const b = (s * 1.5) / Math.PI,
    L = n * s * 0.9;
  let th = 2;
  while (b * th * (th + Math.PI) < L && th < 40) th += 0.05;
  const P = [],
    add = (r, a) => P.push([r * Math.cos(a), r * Math.sin(a)]),
    N = 90;
  for (let i = 0; i <= N; i++) {
    const t = th * (1 - i / N);
    add(b * t, t);
  }
  for (let i = 1; i <= N; i++) {
    const t = (th * i) / N;
    add(b * t, t + Math.PI);
  }
  for (let i = 1; i < 24; i++) add(b * th * (1 + 0.1 * Math.sin((Math.PI * i) / 24)), th + Math.PI + (Math.PI * i) / 24);
  const D = [0];
  for (let i = 1; i <= P.length; i++) {
    const a = P[i - 1],
      c = P[i % P.length];
    D.push(D[i - 1] + Math.hypot(c[0] - a[0], c[1] - a[1]));
  }
  return { P, D, L: D[D.length - 1], n };
}
function spAt(C, s, o) {
  const { P, D, L } = C;
  s = ((s % L) + L) % L;
  let a = 0,
    b = D.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (D[m] <= s) a = m;
    else b = m;
  }
  const k = (s - D[a]) / (D[a + 1] - D[a] || 1),
    p = P[a],
    q = P[(a + 1) % P.length];
  o[0] = p[0] + (q[0] - p[0]) * k;
  o[1] = p[1] + (q[1] - p[1]) * k;
  return o;
}
const _so = [0, 0];
function vieDeLaSpirale(C, S, dt) {
  const M = S.filter(e => e.st === 'col');
  if (M.length < 5) {
    C.spi = null;
    return;
  }
  const u = C.su || (C.su = C.tan.clone());
  u.addScaledVector(C.home, -C.home.dot(u)).normalize();
  const v = _oc.crossVectors(C.home, u),
    pos = (s, out) => {
      spAt(C.spi, s, _so);
      const c = Math.cos(C.sa),
        n = Math.sin(C.sa),
        x = _so[0] * c - _so[1] * n,
        y = _so[0] * n + _so[1] * c;
      return out.copy(C.home).addScaledVector(u, x).addScaledVector(v, y).normalize();
    };
  if (!C.spi || C.spi.n !== M.length) {
    const neuf = !C.spi;
    C.spi = spCourbe(M.length, colonieDeManchots.serre);
    C.sa = C.sa || 0;
    if (neuf) {
      C.sp = 0;
      C.sT = 0;
    }
    const L = C.spi.L,
      lib = M.map((_, i) => i);
    if (neuf) {
      for (const i of lib.slice()) {
        pos((i * L) / M.length, _ob);
        let b = null,
          bd = 9;
        for (const e of M) {
          if (e.si !== undefined && e.si >= 0 && e.sn === C.spi) continue;
          const d = Sphere.distance(e.p, _ob);
          if (d < bd) {
            bd = d;
            b = e;
          }
        }
        b.si = i;
        b.sn = C.spi;
        b.sok = 0;
      }
    } else
      M.sort((a, b) => (a.si ?? 99) - (b.si ?? 99)).forEach((e, i) => {
        e.si = i;
        e.sn = C.spi;
        e.sok = 0;
      });
    C.sp = C.sp % L;
  }
  let pr = 0;
  const L = C.spi.L;
  for (const e of M) {
    pos((e.si * L) / M.length + C.sp, _ob);
    const d = Sphere.distance(e.p, _ob);
    if (d < 0.006) pr++;
    e.act = 'spirale';
    e.slide = 0;
    e.tour = 0;
    if (d < 0.0035) e.sok = 1;
    if (d > 0.03) e.sok = 0;
    const t = pos((e.si * L) / M.length + C.sp + 0.006, e._t || (e._t = new V3()));
    if (d > 0.0004) {
      if (e.sok) {
        e.moving = C.sr > 0.4 ? 1 : 0;
        e.p.lerp(_ob, Math.min(1, dt * 3)).normalize();
        betes.tournerVers(e, t, dt * 3);
      } else pgGo(e, _ob, 0.011, dt);
    }
  }
  const ok = pr / M.length;
  C.sr = (C.sr || 0) + ((ok > 0.7 ? 1 : ok * 0.5) - (C.sr || 0)) * Math.min(1, dt * 0.8);
  C.sp += 0.0056 * C.sr * dt;
  C.sa += 0.012 * C.sr * dt;
  C.sok = ok;
  if (ok > 0.85 && (C.sT += dt) > 5 && C.sT < 900) {
    C.sT = 1000;
    contemplation.evenement('spirale', C.home);
    Carnet.remarquer('spirale', C.home);
  }
  if (Math.random() < dt * 5 && C.home.dot(contemplation.vc) > Math.cos(0.3)) {
    const e = pick(M);
    lancerGerbe(0, e.p, ['#ffffff', '#eaf6ff'], 1, 0.12, 0.5, 1.6, 0.035, -0.2);
  }
}
