/* ================= v270 : c'est toi le loup =================
   On se poursuit, on se touche du museau, et l'on change de rôle. Quelquefois le mouton joue avec le cerf. Quelquefois quelqu'un s'arrête au milieu, parce qu'il y avait une fleur. */
class JeuxDePetits extends Systeme {
  t = 9;
  st = { parties: 0, touche: 0 };

  constructor() {
    super('JEU');
  }

  recommencer() {
    this.t = 9;
  }

  vivre(dt) {
    if (relief.play || !caracteres.on || (this.t -= dt) > 0) return;
    this.t = rnd(14, 28);
    if (contemplation.vc.dot(directionDuSoleil) < 0.15) return;
    const L = [...betes.flock.map(e => ['sheep', e]), ...contemplation.walkers.filter(e => e.kind === 'deer').map(e => ['deer', e])].filter(
      ([k, e]) => e.p.dot(contemplation.vc) > 0.86 && !e.cra && estLibrePourUneEnvie(k, e)
    );
    if (L.length < 2) return;
    const j = L.filter(([, e]) => !e.me || memoireDePlanete.vieillir(e.me) < 4),
      [k, e] = pick(j.length ? j : L);
    let b = null,
      bd = 0.16;
    for (const [k2, o] of L) {
      if (o === e) continue;
      const d = Sphere.distance(o.p, e.p) * (k2 !== k ? 0.7 : 1);
      if (d < bd) {
        bd = d;
        b = [k2, o];
      }
    }
    if (!b) return;
    const u = { a: e, b: b[1], loup: 0, n: 0, r: 0, c: new V3().copy(e.p).add(b[1].p).normalize(), an: 0, s: Math.random() < 0.5 ? -1 : 1 };
    if (!lancerEnvie(k, e, 'loup', { u, i: 0, d: rnd(15, 22), o: b[1] })) return;
    if (!lancerEnvie(b[0], b[1], 'loup', { u, i: 1, d: rnd(15, 22), o: e, sec: 1 })) {
      finirEnvie(e);
      return;
    }
    e.cra.ph = b[1].cra.ph = 1;
    this.st.parties++;
  }

  pointEn(k, e, c, dt, q, ok, tourne, pose, K) {
    const u = c.u,
      o = c.o;
    if (!u || !o.cra || o.cra.u !== u) {
      finirEnvie(e);
      return false;
    }
    const d = Sphere.distance(e.p, o.p),
      loup = u.loup === c.i;
    if (loup) u.r -= dt;
    if (loup && u.r > 0) {
      tourne(o.p);
      pose('idle');
      q.h = 0.5 * Math.max(0, Math.sin(u.r * 9));
      q.y = 0.2;
      return true;
    }
    if (loup) {
      if (d < K.d * 1.12) {
        u.loup = 1 - c.i;
        u.r = 1.1;
        u.n++;
        this.st.touche++;
        if (u.n === 2) quatreBois.noter('jeuloup', e.p, 200);
        if (k === 'sheep') e.hop = 0.85;
        if (caracteres.t && Math.random() < 0.12) {
          finirEnvie(e);
          return false;
        }
        return true;
      }
      e.st = 'walk';
      if (Animal.marcherVers(e, o.p, K.v * 3, dt, ok) || e.done) e.done = false;
      q.g = 0.8;
      q.h = -0.1 + 0.2 * Math.sin(c.t * 7);
    } else {
      u.an += dt * 1.15 * u.s * (d < 0.1 ? 1 : 0.25);
      Sphere.decaler(u.c, 0.06, u.an, _caB);
      if (!ok(_caB) || (d < 0.05 && u.r <= 0 && Math.random() < dt * 0.4)) {
        u.s = -u.s;
        u.an += u.s * 0.8;
        Sphere.decaler(u.c, 0.04, u.an, _caB);
      }
      if (u.r > 0.3) {
        tourne(o.p);
        pose('idle');
        q.h = -0.2;
        return true;
      }
      if (ok(_caB)) {
        e.st = 'walk';
        if (Animal.marcherVers(e, _caB, K.v * 2.75, dt, ok) || e.done) e.done = false;
      }
      q.g = 0.8;
      q.h = -0.25 + 0.25 * Math.sin(c.t * 6);
      q.y = d < 0.08 ? 0.7 * u.s : 0;
      if (k === 'sheep' && !(e.hop > 0) && Math.random() < dt * 0.7) e.hop = 0.85;
    }
    return true;
  }
}
const jeuxDePetits = new JeuxDePetits();

jeuxDePetits.brancher();
