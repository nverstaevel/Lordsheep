/* ================= v340 : celui qu'on ne veut plus =================
   Le troupeau est trop grand, ou son rival l'a trop souvent fait céder : un jour on lui tourne le dos. Il s'éloigne, s'arrête, se retourne ; personne ne vient.
   Il marche longtemps, trouve d'autres bêtes, reste au bord. On le chasse un peu. Il revient. Un soir quelqu'un s'approche, nez tendu, et il dort au milieu des autres. */
class Exil extends Systeme {
  t = 60;
  /* un seul à la fois : {e, k, de, vers, et, n, h} */
  X = null;
  st = { partis: 0, chasses: 0, accueillis: 0, perdus: 0 };

  constructor() {
    super('EXI');
  }

  recommencer() {
    this.t = rnd(50, 110);
    this.X = null;
    for (const k in this.st) this.st[k] = 0;
  }

  static bandes(k) {
    return k === 'sheep' ? betes.herds : [...new Set(contemplation.walkers.filter(e => e.kind === 'deer').map(e => e.hc))];
  }
  static de(k, e) {
    return k === 'sheep' ? e.hd : e.hc;
  }
  static membres(k, b) {
    return k === 'sheep' ? betes.flock.filter(e => e.hd === b) : contemplation.walkers.filter(e => e.kind === 'deer' && e.hc === b);
  }
  static coeur(k, b) {
    const m = new V3();
    for (const e of Exil.membres(k, b)) m.add(e.p);
    return m.lengthSq() > 1e-6 ? m.normalize() : null;
  }

  vivre(dt) {
    if (relief.play || !memoireDePlanete.on) return;
    if (this.X) return this.suivre(dt);
    if ((this.t -= dt) > 0) return;
    this.t = 15;
    for (const k of Math.random() < 0.5 ? ['sheep', 'deer'] : ['deer', 'sheep']) if (this.chasser(k)) return;
  }

  chasser(k) {
    const B = Exil.bandes(k);
    if (B.length < 2) return false;
    for (const de of B) {
      const M = Exil.membres(k, de).filter(e => !e.lamb && !e.fa),
        m = Exil.coeur(k, de);
      if (M.length < 5 || !m || m.dot(contemplation.vc) < 0.6 || m.dot(directionDuSoleil) < 0.3) continue;
      const chef = PasserLaMain.chef(k, M[0]),
        /* ni le meneur, ni une mère, ni un vieux : un adulte solide, de préférence celui qui a un rival */
        L = M.filter(
          e =>
            e !== chef &&
            e.me &&
            !(e.vag > 0.3) &&
            Retrouvailles.libre(k, e) &&
            !betes.flock.some(x => x.mom === e) &&
            !contemplation.walkers.some(x => x.mere === e || x.mom === e)
        ),
        e = L.find(x => x.me.ri !== undefined) || L[0];
      if (!e) continue;
      let vers = null,
        a = 1.25;
      for (const b of B) {
        const c = b !== de && Exil.coeur(k, b);
        if (c && Sphere.distance(c, m) < a && this.chemin(k, e, m, c) && Exil.membres(k, b).length < 10) {
          a = Sphere.distance(c, m);
          vers = b;
        }
      }
      /* personne d'autre à portée de pattes : il fera un grand tour, et reviendra */
      return this.partir(k, e, de, vers || de, M);
    }
    return false;
  }

  /* une route sans mer ni falaise */
  chemin(k, e, a, b) {
    const ok = MOUVEMENTS[k].ok(e),
      q = new V3();
    let n = 0;
    for (let i = 1; i < 24; i++) {
      q.copy(a)
        .lerp(b, i / 24)
        .normalize();
      if (ok(q)) n++;
    }
    return n > 20;
  }

  partir(k, e, de, vers, M) {
    const o = M.find(x => x !== e && e.me.ri !== undefined && x.me && x.me.id === e.me.ri) || M.find(x => x !== e);
    this.X = { e, k, de, vers, o, et: 'part', n: 0, h: 0 };
    this.st.partis++;
    this.lancer();
    memoireDePlanete.noter('🥾', `${e.me.n} a quitté les siens. On lui avait tourné le dos.`, e.me);
    return true;
  }

  lancer() {
    const X = this.X,
      c = lancerEnvie(X.k, X.e, 'exil', { d: 200, te: 0 });
    if (c) c.d = 200;
    return c;
  }

  /* l'histoire dure des jours : la nuit l'interrompt, le matin la reprend */
  suivre(dt) {
    const X = this.X,
      e = X.e;
    X.h += dt;
    const vit = (X.k === 'sheep' ? betes.flock : contemplation.walkers).includes(e) && !e.dead && !e.adieu;
    if (!vit || X.h > 600 || !Exil.membres(X.k, X.vers).length) {
      this.st.perdus++;
      this.finir();
      return;
    }
    if (!e.cra && Retrouvailles.libre(X.k, e)) this.lancer();
  }

  finir() {
    if (this.X.e.cra && this.X.e.cra.k === 'exil') finirEnvie(this.X.e);
    this.X = null;
    this.t = rnd(260, 420);
  }

  tenir(k, e, c, dt, { aller, tourner, poser, v }) {
    const X = this.X;
    if (!X || X.e !== e) return false;
    c.ph = 1;
    X.te = (X.te || 0) + dt;
    const t = X.te,
      va = s => {
        X.et = s;
        X.te = 0;
      };
    if (X.et === 'part') {
      /* on recule devant l'autre, puis on s'en va ; deux fois l'on se retourne */
      const m = Exil.coeur(k, X.de),
        tour = X.vers === X.de;
      if (tour && !X.p)
        X.p =
          Sphere.autourDe(e.p, 0.45, q => MOUVEMENTS[k].ok(e)(q) && !Planete.estTropRaide(q) && Sphere.distance(q, e.p) > 0.3, 50) ||
          e.p.clone();
      if (!m || Sphere.distance(e.p, m) > (tour ? 0.36 : 0.32) || t > (tour ? 80 : 45)) {
        va(tour ? 'seul' : 'cherche');
        return true;
      }
      if (t % 13 > 9) {
        tourner(m);
        poser(-0.3, 0.2 * Math.sin(t), 0);
      } else {
        poser(0.32, 0, 0);
        if (aller(X.p || Exil.coeur(k, X.vers) || m, v * 0.85)) va(tour ? 'seul' : 'cherche');
      }
      return true;
    }
    if (X.et === 'seul') {
      /* il broute seul, il dort seul ; puis il n'y tient plus */
      poser(t % 11 < 7 ? 0.95 : -0.32, t % 11 < 7 ? 0 : 0.7 * Math.sin(t), 0);
      if (t > 35) va('cherche');
      return true;
    }
    const M = Exil.membres(k, X.vers),
      p = Sphere.plusProche(M, e.p, 9, x => x !== e);
    if (!p) return false;
    const d = Sphere.distance(p.p, e.p);
    if (X.et === 'cherche') {
      const halte = t % 17 > 13.5;
      if (halte) poser(-0.35, 0.8 * Math.sin(t * 1.3), 0);
      else {
        poser(0.05, 0, 0);
        aller(p.p, v * 1.2);
      }
      if (d < 0.15) va('bord');
      return t < 150;
    }
    if (X.et === 'bord') {
      /* il broute à distance, il lève la tête, il fait semblant de rien */
      tourner(p.p);
      poser(t % 8 < 5 ? 0.95 : -0.3, 0, 0);
      if (d > 0.24) va('cherche');
      else if (t > 14 + X.n * 5) va('approche');
      return true;
    }
    if (X.et === 'approche') {
      poser(0.25, 0, 0);
      aller(p.p, v * 0.6);
      if (d < 0.085) {
        if (X.n < 2) {
          X.n++;
          this.st.chasses++;
          this.repousser(k, p, e);
          va('recule');
        } else va('accueil');
      }
      return t < 40 || (va('bord'), true);
    }
    if (X.et === 'recule') {
      poser(-0.1, 0, 0.6);
      const q = X.q || (X.q = Sphere.autourDe(e.p, 0.12, q => MOUVEMENTS[k].ok(e)(q) && Sphere.distance(q, p.p) > 0.12, 25) || e.p.clone());
      if (aller(q, v * 2) || t > 8) {
        X.q = null;
        va('bord');
      }
      return true;
    }
    /* accueil : nez contre nez, longtemps */
    if (!X.h2 && Retrouvailles.libre(k, p) && !p.cra) {
      const r = lancerEnvie(k, p, 'ami', { o: e, d: 14 });
      if (r) r.v = 'museau';
      X.h2 = 1;
    }
    tourner(p.p);
    poser(0.05 + 0.05 * Math.sin(t * 4), 0, 0);
    if (t > 9) {
      this.accueillir(k, e, X, p);
      return false;
    }
    return true;
  }

  /* on le chasse : tête basse, deux pas, rien de plus */
  repousser(k, p, e) {
    if (!Retrouvailles.libre(k, p) || p.cra) return;
    lancerEnvie(k, p, 'doute', { d: 5, v: [e] });
  }

  accueillir(k, e, X, p) {
    if (k === 'sheep') {
      e.hd = X.vers;
      e.th3 = null;
    } else {
      e.hc = X.vers;
      e.tg = null;
    }
    for (const b of [X.de, X.vers]) {
      const G = k === 'sheep' ? b : b.G;
      if (G) z7Group(G, Exil.membres(k, b));
    }
    if (e.me && p.me) {
      Retrouvailles.attacher(e.me, p.me.id, 0.35);
      Retrouvailles.attacher(p.me, e.me.id, 0.35);
      e.me.am = [...new Set([...(e.me.am || []), p.me.id])];
      if (X.vers !== X.de) e.me.ex = memoireDePlanete.m.an;
      memoireDePlanete.noter(
        '🤝',
        X.vers === X.de
          ? `${e.me.n} est revenu${meE(e.me)}. ${p.me.n} lui a fait une place, sans un mot.`
          : `${e.me.n} a trouvé d’autres épaules où dormir. ${p.me.n} s’est approché${meE(p.me)} le premier soir.`,
        e.me
      );
    }
    this.st.accueillis++;
    this.finir();
  }

  fiche(i) {
    return i.ex !== undefined ? ' Venu d’un autre troupeau.' : '';
  }

  relire(L) {
    const X = this.X;
    if (!X) return;
    for (const o of L)
      if (o.o === X.e && X.e.cra && X.e.cra.k === 'exil')
        o.t = {
          part: 'S’en va. Personne ne le retient',
          seul: 'Broute seul, et lève souvent la tête',
          cherche: X.vers === X.de ? 'Revient sur ses pas' : 'Marche seul, depuis longtemps',
          bord: 'Reste au bord, et fait semblant de brouter',
          approche: 'Essaie encore',
          recule: 'Pas aujourd’hui',
          accueil: 'Quelqu’un l’a laissé venir'
        }[X.et];
  }
}
const exil = new Exil();
Object.assign(CAD_, { exil: 200 });
Object.assign(CXD, { exil: 200 });
Object.assign(CADIT, { exil: 'cherche d’autres épaules' });
exil.brancher();
