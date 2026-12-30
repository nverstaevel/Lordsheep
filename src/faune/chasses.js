/* ================= v322 : la chasse =================
   La plupart des chasses échouent. On approche, on hésite, on jauge ; souvent on se relève et l'on s'en va. Quand on s'élance, le souffle manque avant les jambes d'en face.
   Celui qui a couru pour sa vie s'arrête plus loin, se retourne, s'ébroue, et se remet à brouter. */
class Chasses extends Systeme {
  st = { assauts: 0, renonce: 0, crochets: 0, souffles: 0, prises: 0, vu: 0, sauves: 0 };
  S = [];

  constructor() {
    super('CHS');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
    this.S = [];
  }

  /* ce qui pèse : l'âge, la fatigue, la neige, et surtout les siens tout autour */
  static chance(e, n) {
    const G = e.hd || (e.hc && e.hc.G),
      loin = G && G.m ? clamp(Sphere.distance(e.p, G.m) / 0.2, 0, 1) : 0.5,
      vieux = e.life && e.ag > e.life * 0.8 ? 0.18 : 0,
      jeune = e.lamb || e.fa ? 0.1 : 0,
      las = e.stam !== undefined ? 0.1 * (1 - clamp(e.stam / 3, 0, 1)) : 0;
    return clamp(
      0.06 +
        0.12 * Blessures.mal(e) +
        vieux +
        jeune +
        las +
        0.14 * loin +
        0.02 * n +
        (Planete.estEnneige(e.p) ? 0.05 : 0) +
        (Horloge.faitNuit(e.p) ? 0.06 * (1 - Horloge.lune()) : 0),
      0.08,
      0.5
    );
  }

  /* autour de la proie, personne ne bouge. Vrai : on y va ; faux : on attend encore ; null : on renonce */
  jauger(P, dt) {
    if (P.hes === undefined) {
      P.hes = rnd(3, 7);
      P.ch = Chasses.chance(P.prey, betes.wolves.length);
    }
    if (P.prey.al > 0) return true;
    if (!(P.hold > 0)) return false;
    if (P.hold < P.hes) return false;
    return Math.random() < 0.25 + P.ch * 2.2 ? true : null;
  }

  oublier(P) {
    P.hes = P.ch = P.sort = undefined;
    P.el = 0;
  }

  renoncer(P) {
    this.st.renonce++;
    this.oublier(P);
    P.souf = rnd(4, 7);
    P.souk = 'renonce';
  }

  assaut(P) {
    P.sort = Math.random() < (P.ch ?? Chasses.chance(P.prey, betes.wolves.length));
    P.el = 0;
    this.st.assauts++;
  }

  /* l'élan d'un loup : entier au départ, il s'use ; celui qui a manqué son coup perd un instant */
  elan(P, w, dt) {
    if (!w.id) P.el = (P.el || 0) + dt;
    w.rat = Math.max(0, (w.rat || 0) - dt);
    const u = P.sort ? 0.012 : 0.05;
    return (1 - Math.min(0.4, u * (P.el || 0))) * (w.rat > 0 ? 0.45 : 1);
  }

  /* tout près : prise, ou crochet */
  atteindre(P, w, d) {
    if (d > 0.026) return false;
    if (P.sort) {
      if (d > 0.017) return false;
      this.st.prises++;
      this.oublier(P);
      return true;
    }
    const e = P.prey;
    if (!(w.rat > 0)) {
      w.rat = 1.1;
      this.st.crochets++;
      e.stam = 3;
      if (e.hop !== undefined) e.hop = 1.2;
      const s = new V3().crossVectors(e.p, e.head).normalize();
      e.head.addScaledVector(s, rnd(0.7, 1.1) * (Math.random() < 0.5 ? -1 : 1)).normalize();
      if (e.vp && e.vp.dot(contemplation.vc) > 0.9) lancerGerbe(0, e.p, ['#a58a5c', '#c9b07a'], 5, 0.7, 0.8, 0.6, 0.03, 3);
    }
    return false;
  }

  /* c'est manqué : la meute souffle, la proie se retourne */
  manquer(P) {
    if (P.sort === undefined) return;
    this.oublier(P);
    P.souf = rnd(11, 17);
    P.souk = 'souffle';
    this.st.souffles++;
    if (P.prey && !P.prey.dead) this.S.push({ e: P.prey, t: 0 });
  }

  /* la meute à l'arrêt ; vrai tant qu'elle souffle */
  souffler(P, W, dt) {
    if (!(P.souf > 0)) return false;
    P.souf -= dt;
    for (const w of W) w.moving = 0;
    return P.st === 'roam';
  }

  vivre(dt) {
    for (const s of this.S) {
      const e = s.e;
      s.t += dt;
      if (e.dead || s.t > 40) s.fini = 1;
      else if (!(e.al > 0) && !(e.run > 0) && !e.moving && s.t > 4 && e.rg) {
        e.rg.eb = 1.3;
        s.fini = 1;
        this.st.sauves++;
        /* on n'en sort pas toujours indemne */
        if (Math.random() < 0.4) blessures.blesser(e, rnd(0.5, 1));
      }
    }
    if (this.S.some(s => s.fini)) this.S = this.S.filter(s => !s.fini);
  }

  /* le renard et le lapin : ramper, se figer, faire semblant de rien, ou bondir */
  approcher(f, dt) {
    const r = f.gibier,
      d = r && Sphere.distance(f.p, r.p),
      laisser = t => {
        f.gibier = null;
        f.st = 'sit';
        f.t = rnd(2, 5);
        f.cd = t;
      };
    f.gt = (f.gt || 0) - dt;
    if (!r || !r.alive || r.ss || r.job === 4 || d > 0.24 || f.gt < -26) return laisser(8);
    /* le lapin a levé la tête : statue */
    if (f.fige > 0) {
      f.fige -= dt;
      f.moving = 0;
      Animal.orienter(f, r.p, Math.min(1, dt * 3));
      if (f.fige <= 0 && f.vu) {
        f.vu = 0;
        if (Math.random() < 0.45) {
          this.st.renonce++;
          return laisser(rnd(9, 16));
        }
      }
      return;
    }
    if (d < 0.072 || (d < 0.1 && Math.random() < dt * 0.08)) {
      f.gibier = null;
      f.st = 'chase';
      f.prey = r;
      f.t = rnd(4, 6);
      this.st.assauts++;
      return;
    }
    if (d < 0.12 && Math.random() < dt * 0.16) {
      f.fige = rnd(1.5, 3.5);
      f.vu = 1;
      this.st.vu++;
      Animal.orienter(r, f.p, 1);
      return;
    }
    if (Animal.marcherVers(f, r.p, d > 0.12 ? 0.014 : 0.009, dt, Planete.estTerre) || f.done) {
      f.done = false;
      if ((f.stall || 0) > 2) laisser(6);
    }
    f.moving = 1;
  }

  relire(L) {
    const P = betes.pack;
    for (const o of L) {
      const e = o.o;
      if (!e) continue;
      if (betes.wolves.includes(e) && P) {
        if (P.souf > 0 && P.st === 'roam')
          o.t = P.souk === 'renonce' ? 'La meute se relève. Ce ne sera pas cette fois' : 'À bout de souffle. La proie est déjà loin';
        else if (P.st === 'hunt' && P.ph === 'stalk' && P.hold > 0) o.t = 'Un loup ne bouge plus. Il jauge';
      } else if (e.gibier)
        o.t = e.fige > 0 ? 'Le lapin a levé la tête. Le renard regarde ailleurs' : 'Un renard s’approche d’un lapin, ventre à terre';
      else if (this.S.some(s => s.e === e)) o.t = e.moving ? 'Court encore, par prudence' : 'A échappé aux loups. Son cœur bat fort';
    }
  }
}
const chasses = new Chasses();
chasses.brancher();
