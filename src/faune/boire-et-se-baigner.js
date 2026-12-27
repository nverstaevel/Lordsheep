/* ================= v334 : boire et se baigner =================
   Le mouton, le cerf et le dromadaire aspirent, le museau posé sur l'eau, sans bouger ; le loup, le renard et l'ours lapent. Puis la tête se relève, et le menton goutte.
   Quand il fait bon, on entre dans le lac : on frappe l'eau de la patte, on s'y assoit un moment, et l'on s'ébroue en sortant. */
class BoireEtSeBaigner extends Systeme {
  t = 0;
  B = [];
  st = { gorgees: 0, laper: 0, gouttes: 0, bains: 0, entres: 0, sortis: 0 };
  static LAPENT = new Set(['wolf', 'fox', 'bear']);
  /* qui aime l'eau, et combien */
  static BAIGNEURS = { bear: 0.5, wolf: 0.25, deer: 0.2 };

  constructor() {
    super('BSB');
  }

  recommencer() {
    this.t = 0;
    this.B = [];
    for (const k in this.st) this.st[k] = 0;
  }

  static boit(e, q) {
    if ((q.h || 0) < 0.3) return false;
    if (e.buvT !== undefined && partageDeLEau.t - e.buvT < 0.4) return true;
    return !!(betes.pack && betes.pack.st === 'drink' && !e.moving && betes.wolves.includes(e));
  }

  /* --- la pose de qui boit --- */
  nuancer(e, r, rdt, q, sp) {
    if (r.rn || sp > 0.02 || positionDeVue.d > 19 || !BoireEtSeBaigner.boit(e, q)) {
      if (r.bv && r.bv.t > 1.5) r.bvg = 2.6;
      r.bv = null;
      return this.goutter(e, r, rdt, q);
    }
    const lape = BoireEtSeBaigner.LAPENT.has((MangerPourDeVrai.maniere(e), e.mmk)),
      o = r.bv || (r.bv = { t: 0, d: rnd(3.5, 7), haut: 0, r: 0 }),
      n = Object.assign({}, q);
    o.t += rdt;
    if (o.haut > 0) {
      /* on relève la tête, on avale, on regarde l'autre rive */
      o.haut -= rdt;
      n.h = -0.12;
      n.y = 0.5 * Math.sin(o.t * 0.9);
      if (o.haut <= 0) o.d = o.t + rnd(3.5, 7);
      return this.goutter(e, r, rdt, n);
    }
    if (o.t > o.d) {
      o.haut = rnd(1.2, 2.4);
      r.bvg = 2.2;
      this.st.gorgees++;
    }
    n.h = Math.max(q.h, 1.15) + (lape ? 0.07 * Math.sin(o.t * 19) : 0.012 * Math.sin(o.t * 5));
    n.y = (q.y || 0) * 0.15;
    if ((o.r -= rdt) <= 0) {
      o.r = lape ? 0.32 : 0.9;
      if (lape) this.st.laper++;
      if (e.vp.dot(contemplation.vc) > 0.96 && positionDeVue.d < 16) {
        const p = _bainA
          .copy(e.vp)
          .addScaledVector(e.head, 0.02 * (e.sc || 1))
          .normalize();
        lancerParticule(2, p.clone().multiplyScalar(Planete.rayonDuSol(p) + 0.018), p, 0, 0, 0.9, lape ? 0.05 : 0.08, '#fff');
      }
    }
    return n;
  }

  /* le menton goutte */
  goutter(e, r, rdt, q) {
    if (!(r.bvg > 0)) return q;
    r.bvg -= rdt;
    if (Math.random() < rdt * 3 && positionDeVue.d < 14 && e.vp.dot(contemplation.vc) > 0.97) {
      this.st.gouttes++;
      const p = _bainA
        .copy(e.vp)
        .addScaledVector(e.head, 0.018 * (e.sc || 1))
        .normalize();
      lancerParticule(0, p.clone().multiplyScalar(Planete.rayonDuSol(p) + 0.16 * (e.sc || 1)), p, 0, 0, 0.45, 0.016, '#cfeaff', 3);
    }
    return q;
  }

  /* --- le bain --- */
  vivre(dt) {
    if (relief.play || !ruisseaux.on) return;
    if (this.B.length) this.ramener(dt);
    if ((this.t -= dt) > 0) return;
    this.t = 4;
    if (ecosysteme.si === 3 || ruisseaux.ice > 0.05) return;
    for (const l of ruisseaux.L) {
      if (l.c.dot(contemplation.vc) < 0.9 || l.c.dot(directionDuSoleil) < 0.15 || Planete.pleut(l.c)) continue;
      const S = [
        ...betes.bears.map(e => ['bear', e]),
        ...betes.wolves.map(e => ['wolf', e]),
        ...contemplation.walkers.filter(e => e.kind === 'deer').map(e => ['deer', e])
      ].filter(([, e]) => Sphere.distance(e.p, l.c) < l.r + 0.2);
      if (S.some(([, e]) => (e.cra || e.cax || {}).k === 'bain')) continue;
      const [k, e] = S.length ? pick(S) : [];
      if (!e || (e.bnT || 0) > heureDuMonde || Math.random() > BoireEtSeBaigner.BAIGNEURS[k] * (ecosysteme.si === 1 ? 1.6 : 0.6)) continue;
      this.lancer(k, e, l);
    }
  }

  lancer(k, e, l) {
    if (e.cra || e.cax || !Intemperies.disponible(k, e)) return null;
    /* par où l'on entre : la berge d'en face de soi */
    const d = Sphere.distance(e.p, l.c),
      b = _bainA
        .copy(e.p)
        .lerp(l.c, clamp(1 - (l.r * 1.12) / Math.max(d, 1e-4), 0, 1))
        .normalize()
        .clone(),
      c = (MOUVEMENTS[k] ? lancerEnvie : lancerMouvement)(k, e, 'bain', { p: b, l, et: 'va', te: 0, d: 400 });
    if (!c) return null;
    c.d = 400;
    e.bnT = heureDuMonde + 60;
    this.st.bains++;
    this.B.push({ e, c });
    return c;
  }

  /* un bain interrompu : on regagne la berge, quoi qu'il arrive */
  ramener(dt) {
    this.B = this.B.filter(b => {
      const { e, c } = b;
      if (e.cra === c || e.cax === c) return true;
      const r = e.rg;
      if (Sphere.distance(e.p, c.l.c) > c.l.r * 1.05 || (b.t = (b.t || 0) + dt) > 15) {
        if (r) r.ybh = 0;
        return false;
      }
      BoireEtSeBaigner.nager(e, c.p, 0.012, dt);
      if (r) r.ybh = 0;
      return true;
    });
  }

  /* un pas dans l'eau, que personne d'autre ne saurait faire */
  static nager(e, but, v, dt) {
    const h = e.h || e.head,
      d = _bainB.copy(but).addScaledVector(e.p, -but.dot(e.p));
    if (d.lengthSq() < 1e-9) return true;
    d.normalize();
    for (const t of h === e.head ? [h] : [h, e.head])
      if (t && t.lerp)
        t.lerp(d, Math.min(1, dt * 2))
          .addScaledVector(e.p, -t.dot(e.p))
          .normalize();
    e.p.addScaledVector(h, v * dt).normalize();
    e.moving = 1;
    return Sphere.distance(e.p, but) < 0.006;
  }

  tenir(k, e, c, dt, { aller, poser, v }) {
    const l = c.l;
    c.ph = 1;
    c.te += dt;
    const r = e.rg,
      dedans = Sphere.distance(e.p, l.c) < l.r;
    if (r) r.ybh = c.et === 'va' ? 0 : -0.03 * (e.sc || 1) * (1 - Sphere.adoucir(l.r * 0.55, l.r * 1.02, Sphere.distance(e.p, l.c)));
    if (c.et === 'va') {
      poser(0.15, 0);
      /* la berge est molle : assez près, on y va */
      const pres = Sphere.distance(e.p, l.c) < l.r * 1.6 || (c.te > 6 && Sphere.distance(e.p, c.p) < 0.06);
      if (aller(c.p, v) || pres) {
        c.et = 'entre';
        c.te = 0;
        c.q2 = c.p.clone().lerp(l.c, 0.42).normalize();
      }
      return c.te < 30;
    }
    if (c.et === 'entre') {
      poser(0.35 + 0.05 * Math.sin(c.te * 3), 0);
      if (BoireEtSeBaigner.nager(e, c.q2, v * 0.55, dt) || c.te > 9) {
        c.et = 'joue';
        c.te = 0;
        c.d2 = rnd(8, 16);
        this.st.entres++;
      }
    } else if (c.et === 'joue') {
      e.moving = 0;
      /* tremper le museau, frapper l'eau, puis ne plus rien faire du tout */
      const u = c.te % 5;
      poser(u < 1.6 ? 0.9 : -0.1, u > 2.2 && u < 3.4 ? 0.7 * Math.sin(u * 9) * c.s : 0.25 * Math.sin(c.te * 0.7));
      if (c.q.rl !== undefined || MOUVEMENTS[k]) c.q.rl = u > 2.2 && u < 3.4 ? 0.07 * Math.sin(u * 11) : 0;
      if (u > 2.2 && u < 3.4 && Math.random() < dt * 9) this.eclabousser(e, l);
      if (c.te > c.d2) {
        c.et = 'sort';
        c.te = 0;
        c.q.rl = 0;
      }
    } else {
      poser(0.05, 0);
      if (BoireEtSeBaigner.nager(e, c.p, v * 0.8, dt) || c.te > 12) {
        if (r) {
          r.ybh = 0;
          r.we = 1;
          r.eb = 1.4;
          r.bvg = 5;
        }
        this.st.sortis++;
        this.eclabousser(e, l);
        return false;
      }
    }
    if (dedans && (c.o2 = (c.o2 || 0) - dt) <= 0) {
      c.o2 = e.moving ? 0.35 : 1.4;
      eauDePres.rond(e.p, l, 0.16, 1.4);
    }
    return true;
  }

  eclabousser(e, l) {
    if (e.p.dot(contemplation.vc) < 0.95) return;
    lancerGerbe(0, e.p, ['#ffffff', '#bfe6ff'], 3, 0.9, 1.5, 0.6, 0.03, 3);
    eauDePres.rond(e.p, l, 0.22, 1.2);
    if (Math.random() < 0.4) Sons.bruit('plip', e.p);
  }

  relire(L) {
    for (const o of L) {
      const c = o.o && (o.o.cra || o.o.cax);
      if (c && c.k === 'bain')
        o.t = c.et === 'va' ? 'Descend vers l’eau' : c.et === 'sort' ? 'Regagne la berge, tout trempé' : 'Prend un bain';
    }
  }
}
const boireEtSeBaigner = new BoireEtSeBaigner();
const _bainA = new V3(),
  _bainB = new V3();
boireEtSeBaigner.brancher();
Object.assign(CADIT, { bain: 'prend un bain' });
