/* ================= v146 : les petits =================
   Le renardeau et l'ourson copiaient déjà leur mère. L'agneau, le faon, l'éléphanteau, le girafon, le petit capybara et le petit bœuf musqué s'y mettent.
   On regarde un grand, on essaie, on se trompe ; chaque essai apprend un peu, et un jour les deux gestes tombent ensemble. */
class Petits extends Systeme {
  st = {};
  t = 0;

  constructor() {
    super('PTI');
  }

  recommencer() {
    this.st = {};
  }

  plus(e, d) {
    const a = ptSait(e),
      b = clamp(a + d, 0, 1);
    if (e.me) {
      e.me.ap = Math.round(b * 100) / 100;
      memoireDePlanete.sale = 1;
    } else e.ap = b;
    if (a < 1 && b >= 1) {
      this.st.sait = (this.st.sait || 0) + 1;
      noterMouvementVu('ptsait', e);
      if (e.me) memoireDePlanete.noter('🌱', `${e.me.n} sait faire comme les grands`, e.me);
    }
  }

  imiter(k, e, c, dt, q) {
    const m = c.m;
    if (!m || m.dead || (m.moving && Sphere.distance(e.p, m.p) > 0.11)) return finirMouvement(e);
    const K = MOUVEMENTS_DE_TOUS[k],
      t = c.t,
      s = ptSait(e);
    if (c.et === undefined) {
      c.et = 0;
      c.te = 0;
    }
    c.te += dt;
    /* 0 : venir tout près ; 1 : bien regarder ; 2 : essayer ; 3 : le résultat */
    if (c.et === 0) {
      const w = cxW(k, e, 0) + cxW(k, m, 0) * 1 + 0.012;
      if (Sphere.distance(e.p, m.p) > w * 1.45 && c.te < 9) {
        if (!e.marcherVers(c, m.p, K.v * 1.5, dt) || !c.mur) {
          q.hd = -0.05;
          return;
        }
      }
      c.et = 1;
      c.te = 0;
      e.moving = 0;
      c.ph = 1;
      c.le = m.teinterLePetit();
    }
    if (c.et === 1) {
      tournerLaTeteVers(e, m.p, dt * 3);
      q.hd = -0.12 + 0.12 * Math.sin(t * 2.2);
      q.ny = 0.15 * Math.sin(t * 3.1);
      q.rl = 0.1 * Math.sin(t * 1.3);
      if (c.te > 2.2) {
        c.et = 2;
        c.te = 0;
        c.r = Math.random() < 0.12 + 0.85 * s;
      }
      return;
    }
    if (c.et === 2) {
      const u = c.te,
        f = 1 - s;
      /* le geste : juste quand il sait, trop grand et de travers quand il ne sait pas */ _cxB.copy(cxTete(m));
      tournerLaTeteVers(e, _cxB.clone(), dt * 2);
      if (c.le === 'regarde') {
        q.hd = -0.3 - 0.35 * f * Math.sin(u * 2.4);
        q.ny = 0.7 * Math.sin(u * 1.1) * (1 + 0.6 * f) + f * 0.3 * Math.sin(u * 7);
        q.rl = f * 0.09 * Math.sin(u * 2.4);
      } else if (c.le === 'couche') {
        q.co = u > 0.6 + f && Math.sin(u * 3) > -1 + f ? 1 : 0;
        q.rl = f * 0.16 * Math.sin(u * 5);
      } else if (c.le === 'frotte') {
        q.rl = (0.09 + 0.13 * f) * Math.sin(u * 5.2);
        q.hd = 0.15 * Math.sin(u * 5.2 + f * 2);
      } else {
        q.hd = 1.15 + 0.08 * Math.sin(u * 8) - f * 0.75 * Math.max(0, Math.sin(u * 2.1));
        q.ny = f * 0.7 * Math.sin(u * 3.3);
        q.rl = f * 0.07 * Math.sin(u * 2.1);
        if (Math.random() < dt * 1.5) lancerGerbe(0, e.p, ['#8ccf5a', '#b6e07a'], 1, 0.3, 0.5, 0.6, 0.014, 2);
      }
      if (!c.dit) {
        c.dit = 1;
        noterMouvementVu('ptessai', e);
        leconsDuMonde.essayer(k, e, m);
      }
      if (u > 4.6) {
        c.et = 3;
        c.te = 0;
        this.plus(e, c.r ? 0.2 : 0.11);
        leconsDuMonde.finir(k, e, m, c.r);
        this.st[c.r ? 'bon' : 'rate'] = (this.st[c.r ? 'bon' : 'rate'] || 0) + 1;
        if (!c.r && s < 0.75 && Math.random() < 0.6) {
          const o = c.m;
          finirMouvement(e);
          lancerMouvement(k, e, 'chute', { m: o });
        }
      }
      return;
    }
    /* réussi : un petit saut de joie ; raté : on s'ébroue et on regarde ailleurs */
    if (c.r) {
      q.g = 1;
      q.hd = -0.3 + 0.3 * Math.sin(t * 9);
      if (k === 'agneau' && !(e.hop > 0)) e.hop = 1;
    } else {
      q.rl = 0.12 * Math.sin(c.te * 34) * Math.max(0, 1 - c.te);
      q.hd = -0.1;
      q.ny = 0.8 * c.s;
    }
    if (c.te > 1.8) finirMouvement(e);
  }
}
const lesPetits = new Petits();
Object.assign(MOUVEMENTS_DE_TOUS, {
  agneau: {
    j: 1,
    es: 'sheep',
    L: () => betes.flock.filter(s => s.lamb && s.mom && !s.broute),
    v: 0.011,
    w: () => [0.21, 0.36],
    ok: q => Planete.convientALaCourse(q)
  },
  faon: {
    j: 1,
    es: 'deer',
    L: () => contemplation.walkers.filter(e => e.fa && e.mom),
    v: 0.013,
    w: () => [0.09, 0.29],
    ok: q => Planete.convientAuxCerfs(q)
  }
});
Object.assign(CXD, { imite: 11, chute: 3.4 });
Object.assign(CADIT, { imite: 'regarde un grand, et essaie', chute: 's’est emmêlé les pattes' });
const ptPar = (k, e) => {
  const m = e.mom && e.mom.p ? e.mom : e.mere && e.mere.p ? e.mere : null;
  if (m) return m;
  const K = MOUVEMENTS_DE_TOUS[k];
  return Sphere.plusProche(
    K.L().filter(x => x !== e && !x.petit),
    e.p,
    0.2,
    () => true
  );
};
/* ce qu'il a compris : 0 rien, 1 tout ; un petit qui porte un nom le garde en mémoire */
const ptSait = e => (e.me ? e.me.ap || 0 : e.ap || 0);

/* s'emmêler les pattes : le nez d'abord, le derrière ensuite, et debout comme si de rien n'était */
function ptChute(k, e, c, dt, q) {
  const u = c.t;
  c.ph = 1;
  if (u < 0.3) {
    q.pi = 0.55 * Math.sin(((u / 0.3) * Math.PI) / 2);
    q.rl = c.s * 0.3 * u;
  } else if (u < 1.5) {
    const a = 1 - clamp((u - 1.1) / 0.4, 0, 1);
    q.co = u < 1.2 ? 1 : 0;
    q.pi = 0.3 * a;
    q.rl = c.s * 0.55 * a * Math.min(1, (u - 0.1) * 3);
    q.hd = -0.35;
    if (!c.po) {
      c.po = 1;
      lancerGerbe(0, e.p, ecosysteme.si === 3 ? ['#ffffff', '#eaf4ff'] : ['#d8c7a8', '#a9c86a'], 7, 0.7, 0.8, 0.8, 0.02, 2);
      noterMouvementVu('ptchute', e);
    }
  } else if (u < 2.4) {
    q.rl = 0.15 * Math.sin(u * 36) * (2.4 - u);
    q.ny = 0.3 * Math.sin(u * 34);
  } else {
    q.hd = -0.25;
    q.ny = 0.9 * Math.sin((u - 2.4) * 3) * c.s;
  }
}
function ptQuoi(k, e) {
  const s = ptSait(e);
  return Math.random() < 0.62 ? 'imite' : Math.random() < 0.45 * (1 - s) ? 'chute' : 'gambade';
}
lesPetits.brancher();
