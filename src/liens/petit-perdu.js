/* ================= v338 : le petit perdu =================
   Un papillon passe, on le suit, et soudain il n'y a plus personne. Le petit appelle. Là-bas une tête se lève, puis dix ; la mère répond, et la voilà qui court. */
class PetitPerdu extends Systeme {
  t = 40;
  st = { partis: 0, appels: 0, cherches: 0, retrouves: 0, seuls: 0 };

  constructor() {
    super('PTP');
  }

  recommencer() {
    this.t = rnd(30, 70);
    for (const k in this.st) this.st[k] = 0;
  }

  static mere(e) {
    const m = e.mom || e.mere;
    return m && !m.dead && !m.adieu ? m : null;
  }

  vivre(dt) {
    if (relief.play || (this.t -= dt) > 0) return;
    this.t = 8;
    const L = [
      ...betes.flock.filter(s => s.lamb).map(s => ['sheep', s]),
      ...contemplation.walkers.filter(e => e.kind === 'deer' && e.fa).map(e => ['deer', e])
    ].filter(([, e]) => PetitPerdu.mere(e) && e.p.dot(contemplation.vc) > 0.85 && e.p.dot(directionDuSoleil) > 0.4 && !Planete.pleut(e.p));
    if (!L.length || Math.random() > 0.35) return;
    const [k, e] = pick(L);
    if (this.egarer(k, e)) this.t = rnd(150, 280);
  }

  /* loin de tous, mais sur un sol où l'on sait marcher */
  plusLoin(k, e, m) {
    const ok = MOUVEMENTS[k].ok(e);
    return Sphere.autourDe(
      e.p,
      0.26,
      q => ok(q) && !Planete.estTropRaide(q) && Sphere.distance(q, m.p) > 0.17 && Sphere.distance(q, e.p) > 0.1,
      40
    );
  }

  egarer(k, e) {
    const m = PetitPerdu.mere(e);
    if (!m || e.cra || e.cax || e.al > 0 || e.run > 0 || m.al > 0 || (e.rg && e.rg.rn)) return null;
    const p = this.plusLoin(k, e, m);
    if (!p) return null;
    const c = lancerEnvie(k, e, 'egare', { p, m, et: 'suit', te: 0, d: 120 });
    if (!c) return null;
    c.d = 120;
    this.st.partis++;
    return c;
  }

  tenir(k, e, c, dt, { aller, tourner, poser, v }) {
    c.ph = 1;
    c.te += dt;
    const m = c.m,
      t = c.te,
      va = s => {
        c.et = s;
        c.te = 0;
      };
    if (!m || m.dead || m.adieu) return false;
    const d = Sphere.distance(e.p, m.p);
    if (c.et === 'suit') {
      /* trois bonds, un arrêt, le nez en l'air */
      const halte = t % 4.2 > 3.1;
      poser(halte ? -0.35 : -0.15, 0.5 * Math.sin(t * 1.7), halte ? 0 : 0.5);
      if (!halte && aller(c.p, v * 2)) {
        /* encore là ? alors un peu plus loin */
        const q = d < 0.15 && t < 40 && this.plusLoin(k, e, m);
        if (q) c.p = q;
        else va('seul');
      }
      if (t > 50) va('seul');
      return true;
    }
    if (c.et === 'seul') {
      poser(-0.38, [0.9, -0.9, 0.9, 0][Math.floor(t / 0.8) % 4], 0);
      if (d < 0.09) return false;
      if (t > 3) va('appelle');
      return true;
    }
    if (c.et === 'appelle') {
      if (d < 0.11) {
        va('court');
        return true;
      }
      if (c.n) tourner(m.p);
      poser(-0.2 - 0.4 * monterPuisRedescendre(t % 5, 0.3, 0.6, 1.1, 1.6), t % 5 > 2 ? 0.7 * Math.sin(t * 1.4) : 0, 0);
      if (t % 5 > 0.6 && c.n !== Math.floor(t / 5) + 1) {
        c.n = Math.floor(t / 5) + 1;
        this.appeler(k, e, m, c);
      }
      if (t > 60) {
        this.st.seuls++;
        return false;
      }
      return true;
    }
    /* la voilà : on court, on se cogne presque */
    tourner(m.p);
    poser(-0.2, 0, 1);
    aller(m.p, v * 2.6);
    if (d < MOUVEMENTS[k].d * 0.95 || t > 9) {
      this.st.retrouves++;
      const x = m.cra;
      if (x && x.k === 'cherche') x.et = 'nez';
      return false;
    }
    return true;
  }

  appeler(k, e, m, c) {
    this.st.appels++;
    Retrouvailles.crier(k, e, 0.8);
    /* les têtes se lèvent, de plus en plus loin */
    for (const x of k === 'sheep' ? betes.flock : contemplation.walkers) {
      const a = Sphere.distance(x.p, e.p),
        o = x.rg && x.rg.vs;
      if (x === e || x === m || !o || a > 0.22 + 0.08 * c.n || x.moving || (x.kind || '') !== (e.kind || '')) continue;
      o.at = 0.3 + a * 5;
      o.ay = yeuxVivants.angle(x, e.vp || e.p);
    }
    if (m.cra && m.cra.k !== 'cherche' && c.n > 1) finirEnvie(m);
    if (!m.cra && !m.cax && !(m.al > 0) && !m.duel && !m.z3) {
      const r = lancerEnvie(k, m, 'cherche', { o: e, sec: 1, et: 'repond', te: 0, d: 80 });
      if (r) {
        r.d = 80;
        this.st.cherches++;
      }
    }
  }

  relire(L) {
    for (const o of L) {
      const c = o.o && o.o.cra;
      if (c && c.k === 'egare')
        o.t = {
          suit: 'Suit quelque chose, sans regarder où',
          seul: 'Où sont-ils tous passés ?',
          appelle: 'Appelle sa mère',
          court: 'La voilà !'
        }[c.et];
    }
  }
}
const petitPerdu = new PetitPerdu();
Object.assign(CAD_, { egare: 120 });
Object.assign(CXD, { egare: 120 });
Object.assign(CADIT, { egare: 's’est éloigné' });
petitPerdu.brancher();
