/* ================= v145 : des caractères pour tous =================
   Moutons, cerfs, loups et renards avaient déjà leurs envies. Voici celles des éléphants, des girafes, des kangourous, des capybaras, des bœufs musqués, des loups blancs et de l'ours.
   Une seule couche pour tous : quand rien ne presse, l'envie prend la bête par la main ; dès que son troupeau file, elle la lâche. */
const CXS = (S, m) => {
  const g = S.C.geometry,
    h = S.H.geometry;
  g.boundingBox || g.computeBoundingBox();
  h.boundingBox || h.computeBoundingBox();
  return [g.boundingBox.max.x * 0.9, S.hz + h.boundingBox.max.z];
};
const MOUVEMENTS_DE_TOUS = {
  eleph: {
    L: () => (savaneEtLagune.on && savaneEtLagune.G ? savaneEtLagune.G.M : []),
    v: 0.013,
    f: 0.06,
    w: () => [0.27, 0.74],
    ok: q => Planete.convientAuxElephants(q)
  },
  girafe: {
    L: () => (savane.on && savane.G ? savane.G.M : []),
    v: 0.011,
    w: () => [0.17, 0],
    ok: q => Planete.convientAuxElephants(q),
    non: ['museau', 'repos']
  },
  kangourou: {
    L: () => (bushAustralien.on && bushAustralien.K ? bushAustralien.K.M : []),
    v: 0.016,
    f: 0.075,
    w: () => [0.085, 0.3],
    ok: q => convientAuBush(q)
  },
  capybara: {
    L: () => (jungle.on && jungle.C ? jungle.C.M.filter(m => !(m.eau > 0.1)) : []),
    v: 0.007,
    w: () => CXS(jgQd.cap),
    ok: q => convientALaJungle(q)
  },
  boeufmusque: {
    L: () => (toundra.on && toundra.M ? [...toundra.M.L, ...toundra.M.V] : []),
    v: 0.008,
    w: m => CXS(m.petit ? tuQd.muv : tuQd.mus),
    ok: q => Planete.altitude(q) > NIVEAU_DES_TERRES + 0.01
  },
  loupblanc: {
    L: () => (toundra.on && toundra.W ? toundra.W.L : []),
    v: 0.013,
    w: () => CXS(tuQd.lar),
    ok: q => Planete.altitude(q) > NIVEAU_DES_TERRES + 0.01
  },
  bear: { L: () => betes.bears.filter(b => !b.mere), v: 0.008, w: () => [0.15, 0.36], ok: q => Planete.convientALaCourse(q) }
};
class CaracteresPourTous extends Systeme {
  n = {};
  t = 0;
  on = 1;

  constructor() {
    super('CXA');
  }

  recommencer() {
    this.n = {};
  }

  vivre(dt) {
    this.t += dt;
    if (!this.on || !memoireDePlanete.on || relief.play) return;
    for (const k in MOUVEMENTS_DE_TOUS) {
      const K = MOUVEMENTS_DE_TOUS[k],
        L = K.L();
      if (!L.length) continue;
      const m = _cxA.set(0, 0, 0);
      for (const e of L) m.add(e.p);
      m.normalize();
      const cen = (K.cen = (K.cen || new V3()).copy(m));
      for (const e of L) {
        const c = e.cax,
          q = e.cxp || (e.cxp = e.p.clone()),
          d = Sphere.distance(q, e.p) / Math.max(dt, 0.001);
        e.cxv = (e.cxv || 0) + (Math.min(d, 0.2) - (e.cxv || 0)) * Math.min(1, dt * 1.6);
        if (c) {
          /* sa vie l'appelle ailleurs : on la laisse filer, d'où elle est */ c.bad =
            e.cxv > (K.f || K.v * 2.6) ? c.bad + dt : Math.max(0, c.bad - dt);
          if (
            c.bad > 0.5 ||
            Sphere.distance(q, e.p) > 0.06 ||
            (K.j ? e.mom && Sphere.distance(e.mom.p, q) > 0.18 : k !== 'bear' && Sphere.distance(cen, q) > 0.24) ||
            e.p.dot(directionDuSoleil) < -0.05 ||
            orages.entrer(e.p, 'blizzard') ||
            (k === 'capybara' && e.eau > 0.1) ||
            (k === 'bear' && !['walk', 'stand', 'sniff'].includes(e.st))
          ) {
            if (Sphere.distance(q, e.p) < 0.06) e.p.copy(q);
            finirMouvement(e);
          } else {
            e.p.copy(q);
            const h = cxTete(e);
            if (c.h) h.copy(c.h);
            cxTient(k, e, dt);
            if (e.cax) {
              (c.h = c.h || new V3()).copy(h);
              if (k === 'kangourou') {
                e.saut = e.moving;
                e.but = e.moving ? 'bond' : c.q.co ? 'couche' : c.k === 'guette' || c.k === 'contemple' ? 'guet' : 'x';
              }
            }
          }
          q.copy(e.p);
          continue;
        }
        q.copy(e.p);
        if ((!e.me && !K.j) || e.p.dot(contemplation.vc) < 0.8) continue;
        if (e.cxr === undefined) e.cxr = rnd(5, 45);
        if ((e.cxr -= dt) > 0) continue;
        e.cxr = rnd(5, 12);
        const n = motDeCaractere(e);
        if ((!n && !K.j) || !estLibrePourUnMouvement(k, e)) continue;
        if (n && rythmes.lancerAutre(k, e)) continue;
        let x = n ? pick(e.vag > 0.4 ? ['repos', 'contemple', 'blotti', 'plante'] : CXE[n]) : '';
        if (K.j || e.petit) x = ptQuoi(k, e);
        lancerMouvement(k, e, x);
      }
    }
  }

  relire(L) {
    for (const o of L) {
      const e = o.o && o.o.cax ? o.o : null;
      if (e && e.cax.ph) o.t = cap(e.cax.mot || CADIT[e.cax.k] || o.t);
    }
  }

  compterVies(a) {
    for (const k in MOUVEMENTS_DE_TOUS)
      for (const e of MOUVEMENTS_DE_TOUS[k].L())
        if (e.cax && e.cax.ph && e.p.dot(contemplation.vc) > 0.3) a(MOUVEMENTS_DE_TOUS[k].es || k, e.p, 7, e);
  }
}
const caracteresPourTous = new CaracteresPourTous();
const _cxA = new V3(),
  _cxB = new V3(),
  CXD = { ami: 14, blotti: 20, frotte: 11, contemple: 13, guette: 7, gambade: 7, repos: 18, plante: 10, appelle: 6 };
/* chaque caractère, traduit : ce que tout le monde sait faire */
const CXE = {
  curieux: ['guette', 'ami', 'frotte'],
  prudent: ['guette', 'guette', 'ami'],
  gourmand: ['frotte', 'repos'],
  reveur: ['contemple', 'contemple', 'repos'],
  tetu: ['plante', 'frotte'],
  joueur: ['gambade', 'gambade', 'ami'],
  calme: ['repos', 'ami'],
  matinal: ['contemple', 'frotte'],
  frileux: ['blotti', 'repos'],
  bavard: ['appelle', 'ami'],
  patient: ['repos', 'contemple'],
  distrait: ['guette', 'plante'],
  solitaire: ['contemple', 'frotte'],
  tendre: ['ami', 'ami', 'blotti']
};
const cxTete = e => (e.h && e.h.isVector3 ? e.h : e.head),
  cxW = (k, e, i) => (MOUVEMENTS_DE_TOUS[k].w(e)[i] * (e.sc || 1)) / R;
const estLibrePourUnMouvement = (k, e, x = 1.4) =>
  !e.cax &&
  (e.me || MOUVEMENTS_DE_TOUS[k].j) &&
  !e.cra &&
  !(e.al > 0) &&
  !(e.run > 0) &&
  !e.z3 &&
  !(e.rg && e.rg.rn) &&
  (e.cxv || 0) < MOUVEMENTS_DE_TOUS[k].v * x &&
  !e.jeu &&
  !e.bar &&
  !e.tete &&
  !e.ea &&
  !e.et &&
  e.p.dot(directionDuSoleil) > 0.02 &&
  !(k === 'bear' && !['walk', 'stand', 'sniff'].includes(e.st)) &&
  !orages.entrer(e.p, 'blizzard') &&
  !Planete.pleut(e.p);
function cxPlace(k, e, o, v, out) {
  const h = cxTete(o);
  if (v === 'museau')
    return out
      .copy(o.p)
      .addScaledVector(h, (cxW(k, e, 1) + cxW(k, o, 1)) * 0.97)
      .normalize();
  _cxA.crossVectors(o.p, h).normalize();
  if (_cxA.dot(e.p) < 0) _cxA.negate();
  return out
    .copy(o.p)
    .addScaledVector(_cxA, cxW(k, e, 0) + cxW(k, o, 0))
    .normalize();
}
function lancerMouvement(k, e, quoi, o) {
  const K = MOUVEMENTS_DE_TOUS[k],
    c = {
      k: quoi,
      b: k,
      t: 0,
      ph: 0,
      d: CXD[quoi] * rnd(0.85, 1.15),
      s: Math.random() < 0.5 ? -1 : 1,
      q: {},
      p: e.p.clone(),
      b0: e.but,
      sa: e.saut,
      bad: 0,
      ...o
    };
  if ((K.non || []).includes(quoi)) return null;
  if (['ami', 'blotti', 'appelle'].includes(quoi) && !c.o) {
    c.o = caAmi(k, e);
    if (!c.o || Sphere.distance(c.o.p, e.p) > 0.22 || !estLibrePourUnMouvement(k, c.o, 2.6)) return null;
  }
  if (quoi === 'ami' && !c.sec) c.v = c.v || pick(['cote', 'beche', 'museau'].filter(v => !(K.non || []).includes(v)));
  if (quoi === 'frotte') {
    const t = (c.o2 = e.sAppuyerALArbre());
    if (!t) return null;
    _cxA.copy(e.p).addScaledVector(t.p, -e.p.dot(t.p)).normalize();
    c.g = t.p
      .clone()
      .addScaledVector(_cxA, (0.07 * Dessin.hauteurDuTronc(t)) / R + cxW(k, e, 0) * 1.03)
      .normalize();
    if (!cxSol(k, e, c.g)) return null;
    c.dx = new V3().crossVectors(c.g, _cxA).normalize().multiplyScalar(c.s);
    c.ar = _cxA.clone();
  }
  if (quoi === 'gambade') {
    c.c = e.p.clone();
    c.a = rnd(0, TAU);
  }
  if (quoi === 'imite') {
    c.m = ptPar(k, e);
    if (!c.m || Sphere.distance(c.m.p, e.p) > 0.16) return null;
  }
  e.cax = c;
  caracteresPourTous.n[k + ':' + quoi] = (caracteresPourTous.n[k + ':' + quoi] || 0) + 1;
  return c;
}
function finirMouvement(e) {
  const c = e.cax;
  if (!c) return;
  e.cax = null;
  if (c.o && c.o.cax && c.o.cax.o === e) finirMouvement(c.o);
  if (c.b === 'kangourou') {
    e.but = c.b0;
    e.saut = 0;
  }
  e.moving = 0;
  if (c.b === 'eleph' || (c.b === 'bear' && e.st === 'walk')) e.tg = null;
  e.cxr = rnd(30, 70) * (confortDeVue.fol && confortDeVue.fol.p === e.p ? 0.35 : 1);
}
/* un pas, tête la première, en contournant ce qui gêne ; vrai quand on y est */
const cxSol = (k, e, q) =>
    MOUVEMENTS_DE_TOUS[k].ok(q) || (!MOUVEMENTS_DE_TOUS[k].ok(e.p) && Planete.altitude(q) > NIVEAU_DES_TERRES + 0.004),
  cxPris = (e, c, q) =>
    !cxSol(c.b, e, q) ||
    (c.o && c.o.p.dot(q) > Math.cos((cxW(c.b, e, 0) + cxW(c.b, c.o, 0)) * 0.9) && c.o.p.dot(q) > c.o.p.dot(e.p)) ||
    collisions.O.some(
      o => o.k !== 'n' && o.o !== c.o2 && o.o !== e && o.p.dot(q) > Math.cos(o.r + cxW(c.b, e, 0) * 0.9) && o.p.dot(q) > o.p.dot(e.p)
    );

/* le même pas, sans tourner : les derniers centimètres */
function cxGlisse(e, q, v, dt) {
  const a = Sphere.distance(e.p, q);
  if (a < 1e-5) return;
  e.p.lerp(q, Math.min(1, (v * dt) / a)).normalize();
  const h = cxTete(e);
  h.addScaledVector(e.p, -h.dot(e.p)).normalize();
}
function tournerLaTeteVers(e, d, k) {
  const h = cxTete(e);
  _cxA.copy(d).addScaledVector(e.p, -d.dot(e.p)).normalize();
  if (h.dot(_cxA) < -0.98) h.addScaledVector(_cxB.crossVectors(e.p, h), 0.15);
  h.lerp(_cxA, Math.min(1, k)).addScaledVector(e.p, -h.dot(e.p)).normalize();
  if (e.head && e.h && e.head !== h && e.h === h && e.head.isVector3) e.head.copy(h);
}

const noterMouvementVu = (s, e) => {
  if (e.p.dot(contemplation.vc) < 0.95 || caracteres.vus[s] > caracteres.t - 90) return;
  caracteres.vus[s] = caracteres.t;
  contemplation.evenement(s, e.p);
  Carnet.remarquer(s, e.p);
};
function cxTient(k, e, dt) {
  const c = e.cax,
    K = MOUVEMENTS_DE_TOUS[k],
    v = K.v,
    q = c.q;
  q.hd = 0;
  q.ny = 0;
  q.co = 0;
  q.rl = 0;
  q.pi = 0;
  q.g = 0;
  c.t += dt;
  e.moving = 0;
  const t = c.t;
  const va = (p, vv = v) => {
    if (c.ph) return true;
    if (e.marcherVers(c, p, vv, dt) || t > 16) {
      if (Sphere.distance(e.p, p) > 0.012) {
        finirMouvement(e);
        return false;
      }
      c.ph = 1;
      c.t = 0;
      e.moving = 0;
    }
    return false;
  };
  if (Membres.ENVIES[c.k]) {
    if (!Membres.ENVIES[c.k]().tenir(k, e, c, dt, Membres.desAutres(k, e, c, dt, q)) && e.cax === c) finirMouvement(e);
    return;
  }
  if (c.k === 'halte') {
    if (!rythmes.tenirAutre(k, e, c, dt, q)) finirMouvement(e);
    return;
  }
  if (c.k === 'rencontre') {
    if (greTient(k, e, c, dt, q)) return finirMouvement(e);
  } else if (c.k === 'contemple') {
    c.ph = 1;
    _cxB.copy(directionDuSoleil).addScaledVector(e.p, 0.2);
    tournerLaTeteVers(e, _cxB.clone(), dt * 2);
    q.hd = -0.22 - 0.05 * Math.sin(t * 0.7);
    q.ny = 0.1 * Math.sin(t * 0.4);
    noterMouvementVu('cxreve', e);
  } else if (c.k === 'defi') {
    c.ph = 1;
    if (
      lzDefi(
        k,
        e,
        c,
        dt,
        (p, vv) => e.marcherVers(c, p, vv, dt),
        p => tournerLaTeteVers(e, p, dt * 2.5)
      )
    )
      return finirMouvement(e);
  } else if (c.k === 'attend') {
    c.ph = 1;
    if (vgAttend(k, e, c.vx, c, q, dt)) return finirMouvement(e);
  } else if (c.k === 'imite') {
    lesPetits.imiter(k, e, c, dt, q);
    if (e.cax !== c) return;
  } else if (c.k === 'chute') ptChute(k, e, c, dt, q);
  else if (c.k === 'guette') {
    c.ph = 1;
    q.hd = -0.28;
    q.ny = [0.9, -0.9, 0.4, -0.8, 0.7, 0][Math.floor(t / 1.2) % 6] * c.s;
  } else if (c.k === 'plante') {
    c.ph = 1;
    q.hd = Math.sin(t * 1.3) > 0.9 ? 0.35 : -0.05;
  } else if (c.k === 'repos') {
    c.ph = 1;
    q.co = 1;
    q.hd = 0.05 + 0.05 * Math.sin(t * 5);
    q.ny = 0.3 * Math.sin(t * 0.35);
  } else if (c.k === 'gambade') {
    c.ph = 1;
    c.a += dt * 1.5 * c.s;
    Sphere.decaler(c.c, cxW(k, e, 0) * 3.2 + 0.012, c.a, _cxA);
    const but = _cxA.clone();
    if (e.marcherVers(c, but, v * 2.3, dt) && c.mur) {
      c.mur = 0;
      c.s = -c.s;
      c.c.copy(e.p);
      if ((c.nm = (c.nm || 0) + 1) > 4) return finirMouvement(e);
    }
    q.g = 1;
    q.hd = -0.12 + 0.25 * Math.sin(t * 6);
    q.ny = 0.3 * Math.sin(t * 4);
    if (e.petit || t > 2) noterMouvementVu('cxjoue', e);
  } else if (c.k === 'frotte') {
    if (!va(c.g)) return;
    _cxB.copy(c.dx);
    tournerLaTeteVers(e, _cxB.clone(), dt * 2.4);
    const u = Math.sin(t * 4.2) * (Math.sin(t * 0.9) > -0.35 ? 1 : 0);
    if (t > 0.6)
      cxGlisse(
        e,
        _cxB
          .copy(c.g)
          .addScaledVector(c.dx, cxW(k, e, 0) * 0.22 * u)
          .normalize()
          .clone(),
        0.03,
        dt
      );
    const cote = Math.sign(_cxA.crossVectors(e.p, cxTete(e)).dot(c.ar)) || 1;
    q.rl = -cote * (0.06 + 0.035 * u) * Math.min(1, t);
    q.hd = -0.1 + 0.15 * u;
    if (c.o2.dead) return finirMouvement(e);
    if (Math.abs(u) > 0.9) {
      c.o2.shk = Math.max(c.o2.shk || 0, k === 'eleph' || k === 'bear' ? 0.5 : 0.22);
      if (Math.random() < dt * 5) lancerGerbe(0, e.p, ['#a9855a', '#d8c7a8'], 1, 0.5, 0.7, 0.9, 0.016, 1.6);
    }
    if (t > 1.5) noterMouvementVu('toufrotte', e);
  } else if (c.k === 'appelle') {
    c.ph = 1;
    tournerLaTeteVers(e, c.o.p, dt * 2.5);
    q.hd = -0.1 - 0.5 * monterPuisRedescendre(t, 0.3, 0.7, 1.5, 2);
    if (!c.sec && !c.rep && t > 2.6) {
      c.rep = 1;
      if (estLibrePourUnMouvement(k, c.o)) lancerMouvement(k, c.o, 'appelle', { o: e, sec: 1, d: 3.6 });
    }
    if (!c.cri && t > 0.7) {
      c.cri = 1;
      if (k === 'eleph') {
        Sons.bruit('grunt', e.p);
        e.bar = 0;
      }
    }
  } else {
    const o = c.o;
    if (c.sec) {
      if (!o.cax || o.cax.o !== e) return finirMouvement(e);
      q.ny = e.regarderVers(o) * 0.8;
      q.hd = 0.02;
      if (o.cax.ph) {
        if (c.k === 'blotti') q.co = 1;
        else if (o.cax.v === 'museau') {
          tournerLaTeteVers(e, o.p, dt * 2);
          q.ny = 0;
          q.hd = 0.05 + 0.06 * Math.sin(t * 2.1);
        } else q.hd = Math.sin(t * 0.8 + 2) > -0.2 ? 0.25 + 0.06 * Math.sin(t * 8.3) : -0.05;
      }
    } else {
      if (!o.cax && !c.lie) {
        c.lie = 1;
        if (!estLibrePourUnMouvement(k, o, 3) || !lancerMouvement(k, o, c.k, { o: e, sec: 1, d: 60 })) return finirMouvement(e);
        o.cax.ph = 1;
      }
      if (!o.cax || o.cax.o !== e) return finirMouvement(e);
      let vv = c.k === 'blotti' ? 'cote' : c.v,
        cib = cxPlace(k, e, o, vv, new V3());
      if (!cxSol(k, e, cib) && vv === 'museau') cib = cxPlace(k, e, o, (vv = c.v = 'cote'), cib);
      if (!cxSol(k, e, cib)) return finirMouvement(e);
      if (!c.ph) {
        va(cib, v * 1.35);
        if (e.cax !== c) return;
        if (Sphere.distance(e.p, cib) < 0.0045) {
          c.ph = 1;
          c.t = 0;
          e.moving = 0;
        }
        if (!c.ph) return;
      }
      if (t < 9) cxGlisse(e, cib, 0.01, dt);
      if (c.passe && t > 5) {
        const f = c.passe;
        c.passe = 0;
        f();
      }
      if (vv === 'museau') {
        tournerLaTeteVers(e, o.p, dt * 2.4);
        q.hd = 0.04 + 0.06 * Math.sin(t * 2.6);
        q.tr = 1;
        if (t > 1.2) noterMouvementVu('toumuseau', e);
      } else {
        _cxB.copy(cxTete(o)).multiplyScalar(vv === 'beche' ? -1 : 1);
        tournerLaTeteVers(e, _cxB.clone(), dt * 2.4);
        q.ny = e.regarderVers(o) * 0.85;
        if (c.k === 'blotti') {
          q.co = 1;
          if (t > 2) noterMouvementVu('cxblotti', e);
        } else {
          q.hd = Math.sin(t * 0.8) > -0.3 ? 0.25 + 0.07 * Math.sin(t * 9) : -0.05;
          q.tr = 1;
          if (t > 2) noterMouvementVu(vv === 'beche' ? 'toubeche' : 'caramis', e);
        }
      }
    }
  }
  if (e.cax === c && c.t > c.d + (c.k === 'imite' ? 12 : 0) && (c.ph || c.t > 17)) finirMouvement(e);
}

/* pendant une envie, on tient sa place : les voisins s'écartent, pas elle */
function cxGarde(a) {
  for (const k in MOUVEMENTS_DE_TOUS)
    for (const e of MOUVEMENTS_DE_TOUS[k].L())
      if (e.cax) {
        if (a) (e.cxs = e.cxs || new V3()).copy(e.p);
        else if (e.cxs) e.p.copy(e.cxs);
      }
}
caracteresPourTous.brancher();
