/* ================= v68 : le cercle de la vie =================
   Naître, grandir, vieillir, s'endormir, nourrir la terre, refleurir. Les bêtes ont un âge ; les anciens se couchent, les leurs les veillent, un plus jeune prend la relève.
   Rien n'est perdu : vautours, gypaète, nécrophores, bousiers, vers et champignons rendent tout au sol. Le sol nourri donne des fleurs plus hautes et de jeunes arbres.
   - Les vautours se repèrent entre eux : en voir un descendre suffit aux autres (réseau de Jackson, 2008) ;
   - le bousier garde son cap avec le soleil, et la nuit avec la Voie lactée (Dacke, 2013) ;
   - les plantes voyagent : au vent (pissenlit), ou dans le ventre des oiseaux et des bêtes (ronce). */
class Vautour extends Animal {}
class Gypaete extends Animal {}
class Bousier extends Animal {}
class Merle extends Animal {
  garderSonNid() {
    const n = alliances.N.find(n => n.m === this);
    return n && !n.tr.dead && n.tr.amt >= 1 && Math.random() < (n.st === 'petits' ? 0.85 : 0.5) ? n.tr : null;
  }
}
class CercleDeLaVie {
  vie = [2400, 3400];
  humus = 26;
  crottes = 14;
  vaut = SUR_TELEPHONE ? 3 : 4;
  bous = SUR_TELEPHONE ? 4 : 6;
  merle = SUR_TELEPHONE ? 3 : 5;
  piss = SUR_TELEPHONE ? 26 : 44;
  ronce = SUR_TELEPHONE ? 6 : 9;

  vieillir(e, jeune) {
    if (e.life === undefined || e.ag === undefined) {
      e.life = rnd(...this.vie);
      e.ag = jeune ? 0 : rnd(0.05, 0.97) * e.life;
    }
  }

  /* --- la terre nourrie --- */
  humusCe(p, k, who) {
    if (Planete.altitude(p) < NIVEAU_DES_TERRES) return null;
    const o = cercleDeVie.T.find(o => o.p.dot(p) > Math.cos(0.022));
    cercleDeVie.fa.humus = (cercleDeVie.fa.humus || 0) + k;
    if (o) {
      o.k = Math.min(1, o.k + k);
      if (who && ceNom[who]) o.who = who;
      return o;
    }
    if (cercleDeVie.T.length >= this.humus) {
      const i = cercleDeVie.T.reduce((b, x, j) => (x.k < cercleDeVie.T[b].k && !(cercleDeVie.G && cercleDeVie.G.T === x) ? j : b), 0);
      cercleDeVie.T.splice(i, 1);
    }
    const n = { p: p.clone(), h: Sphere.capAuHasard(p), k, t: 0, n: 0, who: who || null, v: 0 };
    cercleDeVie.T.push(n);
    cercleDeVie.st.humus++;
    return n;
  }

  /* --- crottes et bousiers --- */
  crotte(e, seed) {
    if (cercleDeVie.D.length >= this.crottes)
      cercleDeVie.D.splice(
        cercleDeVie.D.findIndex(d => !d.by),
        1
      );
    _ka.copy(e.head || e.h || Sphere.capAuHasard(e.p));
    const p = e.p.clone().addScaledVector(_ka, -0.03).normalize();
    if (Planete.altitude(p) < NIVEAU_DES_TERRES || Planete.estMouille(p, 0.003)) return null;
    const d = { p, t: 0, seed: seed || 0, by: null };
    cercleDeVie.D.push(d);
    cercleDeVie.fa.crotte = (cercleDeVie.fa.crotte || 0) + 0.35;
    return d;
  }

  sourdre(dt) {
    const hiv = ecosysteme.si === 3 || ecosysteme.snow > 0.3;
    for (const o of cercleDeVie.P) {
      o.t += dt * (hiv ? 0 : 1);
      if (hiv) {
        o.k = Math.max(0, o.k - dt * 0.05);
        if (o.st !== 'ros') {
          o.st = 'ros';
          o.t = rnd(-20, 6);
        }
        continue;
      }
      o.k = Math.min(1, o.k + dt * 0.12);
      if (o.st === 'ros' && o.t > 16 && o.p.dot(directionDuSoleil) > 0.1) {
        o.st = 'fl';
        o.t = rnd(0, 6);
      } else if (o.st === 'fl' && o.t > 38) {
        o.st = 'fer';
        o.t = 0;
      } else if (o.st === 'fer' && o.t > 9) {
        o.st = 'cl';
        o.t = 0;
        o.n = 1;
      } else if (o.st === 'cl') {
        const g = czGustAt(o.p),
          e = o.t > 5 && (Sphere.plusProcheParmi(betes.flock, o.p, 0.022) || Sphere.plusProcheParmi(lapins, o.p, 0.014));
        if (o.t > 6 && ((e && e.moving) || Math.random() < dt * (0.012 + 0.5 * g + 0.02 * Math.max(0, orages.s - 0.7)))) {
          o.st = 'nu';
          o.t = 0;
          o.n = 0;
          const n = 6;
          for (let i = 0; i < n; i++)
            cercleDeVie.S.push({ p: o.p.clone(), y: 0.12, t: 0, l: rnd(9, 19), ph: rnd(0, 9), a: rnd(-0.5, 0.5), s: rnd(0.7, 1.3) });
          if (cercleDeVie.S.length > 48) cercleDeVie.S.splice(0, cercleDeVie.S.length - 48);
          contemplation.evenement('envol', o.p);
          Carnet.remarquer('envol', o.p);
        }
      } else if (o.st === 'nu' && o.t > 14) {
        o.x = 1;
        this.humusCe(o.p, 0.05);
      }
    }
    if (cercleDeVie.P.some(o => o.x)) cercleDeVie.P = cercleDeVie.P.filter(o => !o.x);
    for (const g of cercleDeVie.S) {
      g.t += dt;
      const k = g.t / g.l;
      orages.vitesse(g.p, _ka);
      const sp = _ka.length();
      _kb.crossVectors(g.p, _ka).normalize();
      g.p
        .addScaledVector(_ka, (dt * 0.014 * g.s * (0.5 + orages.s)) / Math.max(0.35, sp))
        .addScaledVector(_kb, dt * 0.006 * (g.a + Math.sin(g.t * 0.9 + g.ph) * 0.6))
        .normalize();
      g.y = 0.12 + 0.75 * g.s * Math.sin(Math.PI * Math.min(1, k * 0.97 + 0.03));
      if (k >= 1) {
        g.x = 1;
        if (
          Planete.convientAuxFleurs(g.p) &&
          cercleDeVie.P.length < this.piss &&
          !cercleDeVie.P.some(o => o.p.dot(g.p) > Math.cos(0.012)) &&
          !vgBusy(g.p)
        ) {
          const o = cePis(g.p);
          o.t = 0;
          if (cercleDeVie.G && cercleDeVie.G.gr === g) cercleDeVie.G.pi = o;
        }
      }
    }
    if (cercleDeVie.S.some(g => g.x)) cercleDeVie.S = cercleDeVie.S.filter(g => !g.x);
    if (cercleDeVie.P.length < this.piss * 0.5 && !hiv && Math.random() < dt * 0.1) {
      const q = Sphere.autourDe(contemplation.vc, 0.7, Planete.convientAuxFleurs, 10);
      if (q) cePis(q);
    }
  }

  /* --- ronces --- */
  ronceCe(p, k = 0.12) {
    if (cercleDeVie.R.length >= this.ronce + 3) return null;
    const q = Sphere.autourDe(
      p,
      0.03,
      q =>
        Planete.estLibrePourPousser(q) &&
        Planete.pente(q) < 0.8 &&
        !cercleDeVie.R.some(r => r.p.dot(q) > Math.cos(0.075)) &&
        (k > 0.5 || !vgBusy(q)),
      24
    );
    if (!q) return null;
    const r = {
      p: q,
      h: Sphere.capAuHasard(q),
      k,
      b: 0,
      mu: 0,
      fl: 0,
      ag: k > 0.5 ? rnd(0, 1800) : 0,
      l: rnd(2600, 3800),
      sc: rnd(0.9, 1.15),
      m: Array.from({ length: 12 }, () => [rnd(0, TAU), rnd(0.25, 1.25)])
    };
    cercleDeVie.R.push(r);
    if (k < 0.5) {
      contemplation.evenement('semeur', q);
      Carnet.remarquer('semeur', q);
      cercleDeVie.st.semis = (cercleDeVie.st.semis || 0) + 1;
    }
    return r;
  }

  vivreRonds(dt) {
    for (const r of cercleDeVie.R) {
      r.ag += dt;
      r.k = Math.min(1, r.k + (dt / 260) * ecosysteme.grow);
      const si = ecosysteme.si,
        f = ecosysteme.f;
      r.fl += (((si === 0 && f > 0.35) || (si === 1 && f < 0.2) ? 1 : 0) * r.k - r.fl) * Math.min(1, dt * 0.1);
      if (si === 1 && f > 0.25 && r.b < r.k && !r.av) {
        r.b = Math.min(r.k, r.b + dt * 0.025);
        if (r.b >= r.k * 0.98) r.av = 1;
      }
      r.mu = si === 1 ? clamp((f - 0.4) / 0.4, 0, 1) : si === 2 ? 1 : 0;
      if (si === 3 || si === 0) {
        r.b = Math.max(0, r.b - dt * 0.03);
        r.av = 0;
      }
      if (r.b > 0.1 && r.mu > 0.7 && (r.eT = (r.eT || 0) - dt) <= 0) {
        r.eT = 1;
        const e = Sphere.plusProcheParmi(
          [
            ...betes.bears,
            ...betes.foxes,
            ...betesDesPays.boars,
            ...betes.hogs,
            ...(alliances.B && alliances.B.st !== 'in' ? [alliances.B] : []),
            ...contemplation.walkers.filter(w => w.kind === 'deer')
          ],
          r.p,
          0.065
        );
        if (e && !e.moving && e.st !== 'sleep' && e.st !== 'rest') {
          r.b = Math.max(0, r.b - 0.1);
          if (!(e.grn > 0)) e.grn = rnd(30, 60);
          contemplation.evenement('mures', r.p);
        }
      }
      if (r.ag > r.l) {
        r.x = 1;
        this.humusCe(r.p, 0.6);
      }
    }
    if (cercleDeVie.R.some(r => r.x)) cercleDeVie.R = cercleDeVie.R.filter(r => !r.x);
    if (cercleDeVie.R.length < this.ronce - 3 && Math.random() < dt * 0.02) {
      const c = Sphere.chercherLieu(Planete.estLibrePourPousser, 80);
      if (c) this.ronceCe(c, 0.2);
    }
  }

  comptes() {
    const n = L => L.length;
    return {
      plantes: [n(reveries.fl.filter(f => f.b > 0.2)) + n(arbres) + n(relief.S) + n(cercleDeVie.P) + n(cercleDeVie.R), 1500],
      herbi: [n(betes.flock) + n(contemplation.walkers.filter(e => e.kind !== 'peng')) + n(lapins) + n(ruisseauxVivants.X), 120],
      pred: [n(betes.wolves) + n(betes.foxes) + n(betes.bears) + n(betes.owls) + (betes.eagle ? 1 : 0), 20],
      restes: [n(betes.carcass) + n(cercleDeVie.N) + n(cercleDeVie.L), 10],
      decomp: [n(cercleDeVie.V) + 1 + n(cercleDeVie.B) + n(cercleDeVie.W) + 2 * n(cercleDeVie.N) + n(sousBois.C), 60],
      sol: [n(cercleDeVie.T), this.humus]
    };
  }
}
const cercleDeLaVie = new CercleDeLaVie();
const _ka = new V3(),
  _kb = new V3(),
  _kc = new V3();
function ceReset() {
  Object.assign(cercleDeVie, {
    on: 0,
    T: [],
    V: [],
    J: null,
    B: [],
    D: [],
    W: [],
    M: [],
    L: [],
    P: [],
    S: [],
    R: [],
    N: [],
    G: null,
    mT: 60,
    tk: 0,
    fx: {},
    fa: {},
    ev: {},
    tours: cercleDeVie.tours || 0,
    st: { mort: 0, ne: 0, humus: 0, arbre: 0, fleur: 0 }
  });
}
const ceNom = {
  sheep: 'une vieille brebis',
  deer: 'une vieille biche',
  stag: 'un grand cerf',
  wolf: 'un vieux loup',
  camel: 'un vieux dromadaire',
  lapin: 'un lapin',
  renard: 'un vieux renard',
  tronc: 'un grand arbre',
  eleph: 'une vieille matriarche',
  proie: 'une bête du troupeau'
};
const ceKind = e => (e.kind ? (e.stag ? 'stag' : e.kind) : 'sheep');

function ceFleur(p, r, sp) {
  const q = Sphere.autourDe(p, r, Planete.convientAuxFleurs, 8);
  if (!q) return null;
  let f;
  if (reveries.fl.length < Math.min(FLN - 6, cercleDeVie.fl0 + 150)) reveries.fl.push((f = {}));
  else f = reveries.fl.reduce((b, x) => (x.p.dot(contemplation.vc) < b.p.dot(contemplation.vc) ? x : b), reveries.fl[0]);
  const s = sp ?? Math.floor(Math.random() * FLS.length),
    S = FLS[s];
  Object.assign(f, {
    p: q,
    sp: s,
    sc: rnd(1.35, 1.85) * S.z,
    ph: rnd(0, 9),
    b: 0,
    o: 1,
    col: new THREE.Color(pick(S.c)),
    cc: new THREE.Color(S.cc),
    lean: rnd(-0.12, 0.12)
  });
  cercleDeVie.st.fleur++;
  return f;
}
function ceSol(dt) {
  for (const o of cercleDeVie.T) {
    o.t += dt;
    o.k -= dt / 700;
    const g = ecosysteme.grow;
    o.v += (1 - o.v) * Math.min(1, dt * 0.2);
    for (const x of herbes)
      if (x.p.dot(o.p) > Math.cos(0.055)) {
        const d = Math.min(1 - x.amount, 0.012 * o.k * g * dt);
        if (d > 0) x.amount += d;
      }
    if (o.t > 9 && ecosysteme.si < 3 && ecosysteme.snow < 0.3 && o.n < 12 * o.k && Math.random() < dt * 0.22) {
      if (
        ceFleur(
          o.p,
          0.034,
          o.ss === ecosysteme.si
            ? o.sp
            : ((o.ss = ecosysteme.si),
              (o.sp = [[0, 1, 4], [2, 3], [5]][Math.min(2, ecosysteme.si)][(Math.random() * [3, 2, 1][Math.min(2, ecosysteme.si)]) | 0]))
        )
      ) {
        o.n++;
        cercleDeVie.fa.nourrit = (cercleDeVie.fa.nourrit || 0) + 0.5;
        if (o.n === 3 && o.k > 0.5) {
          contemplation.evenement('refleurit', o.p);
          Carnet.remarquer('refleurit', o.p);
        }
      }
    }
    if (!o.a && o.k > 0.55 && o.t > 35 && g > 0.6 && arbres.length < vegetationVivante.foret + 22 && Math.random() < dt * 0.05) ceArbre(o);
  }
  if (cercleDeVie.T.some(o => o.k <= 0)) cercleDeVie.T = cercleDeVie.T.filter(o => o.k > 0);
}
function ceArbre(o) {
  o.a = 1;
  const q = Sphere.autourDe(o.p, 0.02, Planete.estLibrePourPousser, 20);
  if (!q || arbres.length >= MAXT) return null;
  addRes(arbres, MAXT, q, 0.1);
  const t = arbres[arbres.length - 1];
  t.sap = true;
  t.age = 0;
  t.nee = ceNom[o.who] ? o.who : null;
  cercleDeVie.st.arbre++;
  cercleDeVie.fa.nourrit = (cercleDeVie.fa.nourrit || 0) + 1;
  lancerGerbe(0, q, ['#9be07a', '#ffe9a0'], 6, 0.3, 1.1, 1.1, 0.035, -0.2);
  contemplation.evenement('arbrene', q);
  Carnet.remarquer('arbrene', q);
  return t;
}
/* --- vieillir, se coucher, être veillé --- */

const ceGrp = e =>
  e.kind ? contemplation.walkers.filter(x => x.kind === e.kind && x.hc === e.hc) : betes.flock.filter(x => x.hd === e.hd);
function ceAdieu(e) {
  e.adieu = 17;
  e.veil = null;
  cercleDeVie.mT = rnd(70, 120);
  e.von = { on: 1, p: e.p };
  const L = ceGrp(e)
      .filter(x => x !== e && !x.adieu && Sphere.distance(x.p, e.p) < 0.32)
      .sort((a, b) => Sphere.distance(a.p, e.p) - Sphere.distance(b.p, e.p))
      .slice(0, 5),
    a0 = rnd(0, TAU);
  L.forEach((x, i) => {
    const sp = Sphere.decaler(e.p, 0.068 * (e.sc > 1.2 ? 1.15 : 1), a0 + (i * TAU) / L.length, new V3());
    if (!(e.ok || Planete.convientALaCourse)(sp)) return;
    const v = { a: e, sp, t: 0 };
    Object.defineProperty(v, 'on', { get: () => e.von.on });
    x.veil = v;
  });
  Sons.bruit('adieu', e.p);
}

function ceAges(dt) {
  cercleDeVie.mT -= dt;
  const jour = e => e.p.dot(directionDuSoleil) > 0.15;
  for (const e of [...betes.flock, ...contemplation.walkers]) {
    if (e.kind === 'peng') continue;
    cercleDeLaVie.vieillir(e, e.lamb || e.fa);
    e.ag += dt;
    if (e.fa) {
      e.sc = Math.min(1.38, e.sc + dt / 700);
      if (e.sc >= 1.3) e.fa = 0;
    }
    if (
      cercleDeVie.mT <= 0 &&
      e.ag > e.life &&
      jour(e) &&
      !(e.al > 0) &&
      !(e.run > 0) &&
      !e.duel &&
      !e.z3 &&
      !e.moving &&
      ceGrp(e).filter(x => !x.lamb && !x.fa).length > 3
    )
      ceAdieu(e);
  }
  const P = betes.pack,
    W = betes.wolves;
  for (const w of W) {
    cercleDeLaVie.vieillir(w, w.pup);
    w.ag += dt;
    if (w.pup && (w.sc = Math.min(0.98, w.sc + dt / 1100)) >= 0.97) {
      w.pup = 0;
      if (W.length > 3 && P && P.st === 'rest' && Math.random() < 0.5) grandir.partir(w, W[0], 'wolf');
    }
  }
  if (P && P.st === 'rest' && W.length) {
    const v = W.find(w => w.adieu > 0);
    if (v) {
      if ((v.adieu -= dt) <= 0) {
        lancerGerbe(0, v.p, ['#e0a03a', '#c8642a', '#cfd6e0'], 14, 0.8, 1.5, 2.6, 0.055, -0.15);
        betes.carcass.push({ p: v.p.clone(), t: 165, who: 'wolf', h: v.head.clone(), z: 1 });
        W.splice(W.indexOf(v), 1);
        W.forEach((w, i) => {
          w.id = i;
          w.rs = null;
        });
        if (v.id === 0 && W[0]) {
          W[0].sc = 1.08;
          contemplation.evenement('releve', W[0].p);
          Carnet.remarquer('releve', W[0].p);
        }
        cercleDeVie.st.mort++;
        cercleDeVie.fa.mortp = (cercleDeVie.fa.mortp || 0) + 1;
        contemplation.evenement('adieu', v.p);
        Carnet.remarquer('adieu', v.p);
      }
    } else if (cercleDeVie.mT <= 0 && W.filter(w => !w.pup).length > 2) {
      const o = W.find(w => w.ag > w.life && jour(w) && !w.moving);
      if (o) {
        o.adieu = 16;
        cercleDeVie.mT = rnd(70, 120);
        Sons.bruit('adieu', o.p);
      }
    }
  }
  for (const f of betes.foxes) {
    cercleDeLaVie.vieillir(f, f.sc < 1);
    f.ag += dt;
    if (f.ag > f.life && f.st === 'sleep' && betes.foxes.length > 2 && !f.dead) {
      f.dead = 1;
      cePetit(f.p, 'renard');
    }
  }
  /* le printemps : faons et louveteaux */
  if (ecosysteme.si === 0 && ecosysteme.f > 0.1) {
    if (Math.random() < dt / 30) {
      const D = contemplation.walkers.filter(e => e.kind === 'deer'),
        m = pick(D.filter(e => !e.stag && !e.fa && e.sc > 1.2));
      if (m && D.length < lkPlafond() && Math.random() < 0.75 + 0.5 * liensDuMonde.centre() && !Horloge.faitNuit(m.p)) {
        const q =
          Sphere.placeLibre(
            m.p,
            0.05,
            m.ok,
            D.map(x => x.p),
            0.035
          ) || m.p.clone();
        contemplation.walkers.push(
          new Marcheur({
            kind: 'deer',
            p: q.clone(),
            head: Sphere.capAuHasard(q),
            hc: m.hc,
            ok: m.ok,
            tg: null,
            st: 'graze',
            t: 3,
            sc: 0.68,
            stag: false,
            id: 20 + cercleDeVie.st.ne,
            ph: rnd(0, 9),
            fa: 1,
            mom: m,
            nais: 0,
            male: Math.random() < 0.5
          })
        );
        ceNe(q, 'faon');
      }
    }
    if (P && P.st === 'rest' && W.length && W.length < lkMeute() && W.filter(w => w.pup).length < 2 && Math.random() < dt / 40) {
      const m = W[W.length - 1],
        q = Sphere.decaler(m.p, 0.04, rnd(0, TAU), new V3());
      if (Planete.convientAuxCerfs(q)) {
        W.push(new LoupSauvage({ p: q, head: Sphere.capAuHasard(q), id: W.length, ph: rnd(0, 9), sc: 0.5, pup: 1 }));
        ceNe(q, 'louveteau');
      }
    }
  }
}
function ceNe(p, k) {
  cercleDeVie.st.ne++;
  lancerGerbe(0, p, ['#ffe9a0', '#ffd0e0', '#ffffff'], 8, 0.4, 1.3, 1.2, 0.04, -0.2);
  contemplation.evenement(k, p);
  Carnet.remarquer(k, p);
}
/* --- les petits fossoyeurs --- */
function cePetit(p, who) {
  if (Planete.altitude(p) < NIVEAU_DES_TERRES || cercleDeVie.N.length > 5) return;
  const a = rnd(0, TAU);
  cercleDeVie.fa.mort = (cercleDeVie.fa.mort || 0) + 0.5;
  cercleDeVie.N.push({ p: p.clone(), h: Sphere.capAuHasard(p), who, t: 0, b: [0, 1].map(i => ({ a: a + i * Math.PI, d: 0.05 })) });
}
function ceNec(dt) {
  for (const n of cercleDeVie.N) {
    n.t += dt * (ecosysteme.si === 3 ? 0.5 : 1);
    for (const b of n.b) {
      b.a += dt * (n.t > 8 ? 0.9 : 0.1) * (b === n.b[0] ? 1 : -0.8);
      b.d += ((n.t > 5 ? 0.0095 : 0.05) - b.d) * Math.min(1, dt * 0.8);
    }
    if (!n.e && n.t > 10) {
      n.e = 1;
      contemplation.evenement('necro', n.p);
    }
    if (n.t > 45) {
      n.x = 1;
      cercleDeVie.fa.recycle = (cercleDeVie.fa.recycle || 0) + 0.5;
      cercleDeLaVie.humusCe(n.p, 0.55, n.who);
    }
  }
  if (cercleDeVie.N.some(n => n.x)) cercleDeVie.N = cercleDeVie.N.filter(n => !n.x);
}
/* --- vautours --- */
const ceLoups = p =>
  betes.wolves.some(w => w.p.dot(p) > Math.cos(0.06)) || betes.bears.some(b => b.p.dot(p) > Math.cos(0.06) && b.st !== 'sleep');
function ceVol(v, tp, sp, dt, k = 2) {
  Animal.orienter(v, tp, Math.min(1, dt * k));
  Animal.faireAvancer(v, sp, dt);
}
function ceVau(dt) {
  for (const v of cercleDeVie.V) {
    v.t -= dt;
    const nt = Horloge.faitNuit(v.p);
    v.sp = Math.max(0, (v.sp || 0) - dt);
    if (v.st === 'vol') {
      if (nt || (orages.ev && orages.ev.k === 'orage' && orages.vis > 0.5)) {
        v.st = 'gite';
        continue;
      }
      v.a += dt * 0.3;
      if ((v.rt -= dt) <= 0) {
        v.rt = rnd(30, 60);
        const g = pick([...betes.herds.map(h => h.c), ...relief.L.filter(m => m.top).map(m => m.top), contemplation.vc]);
        if (g) v.go = g.clone();
      }
      if (v.go) v.c.lerp(v.go, Math.min(1, dt * 0.06)).normalize();
      ceVol(v, Sphere.decaler(v.c, 0.13 + 0.025 * v.id, v.a + (v.id * TAU) / cercleDeVie.V.length, _ka), 0.042, dt);
      v.alt += (3 + 0.28 * v.id + 0.3 * Math.sin(T * 0.2 + v.id) - v.alt) * Math.min(1, dt * 0.5);
      if ((v.sc -= dt) <= 0) {
        v.sc = rnd(0.8, 1.8);
        let c = Sphere.plusProcheParmi(
            betes.carcass.filter(c => c.t > 45),
            v.p,
            0.42
          ),
          vu = 0;
        if (!c) {
          const o = cercleDeVie.V.find(
            o => o !== v && (o.st === 'desc' || o.st === 'sol') && o.cc && o.cc.t > 45 && Sphere.distance(o.p, v.p) < 1.1
          );
          if (o) {
            c = o.cc;
            vu = 1;
          }
        }
        if (c && !ceLoups(c.p)) {
          v.st = 'desc';
          v.cc = c;
          v.vu = vu;
          v.sl = Sphere.decaler(c.p, 0.036 + 0.006 * (v.id % 2), (v.id * TAU) / cercleDeVie.V.length + 0.4, new V3());
          for (let i = 1; i < 12 && (Planete.altitude(v.sl) < NIVEAU_DES_TERRES || Planete.estMouille(v.sl, 0.008)); i++)
            Sphere.decaler(c.p, 0.038, (v.id * TAU) / cercleDeVie.V.length + 0.4 + i * 0.52, v.sl);
        }
      }
    } else if (v.st === 'desc') {
      const c = v.cc;
      if (!c || c.t < 20 || ceLoups(c.p)) {
        v.st = 'vol';
        v.c.copy(v.p);
        continue;
      }
      const d = Sphere.distance(v.p, v.sl);
      ceVol(v, v.sl, Math.min(0.05, d * 0.7 + 0.004), dt, d < 0.15 ? 6 : 2.5);
      v.alt += (Math.min(3, (d / 0.16) * 2.2) - v.alt) * Math.min(1, dt * 1.6);
      if (d < 0.006 && v.alt < 0.12) {
        v.st = 'sol';
        v.alt = 0;
        v.p.copy(v.sl);
        v.t = rnd(4, 9);
        if (!c.cu) {
          c.cu = 1;
          contemplation.evenement('curee', c.p);
          Carnet.remarquer('curee', c.p);
        }
      }
    } else if (v.st === 'sol') {
      const c = v.cc;
      v.alt = 0;
      if (!c || c.t < 32 || ceLoups(v.p) || nt) {
        v.st = 'vol';
        v.c.copy(v.p);
        v.sc = 12;
        Sons.bruit('flap', v.p);
        continue;
      }
      Animal.orienter(v, c.p, Math.min(1, dt * 4));
      c.t -= dt * 0.45;
      cercleDeVie.fa.recycle = (cercleDeVie.fa.recycle || 0) + dt * 0.012;
      if (v.t <= 0) {
        v.t = rnd(4, 10);
        if (Math.random() < 0.5) v.sp = 1.7;
      }
    } else if (v.st === 'gite') {
      const d = Sphere.distance(v.p, v.r);
      if (d > 0.006) {
        ceVol(v, v.r, Math.min(0.045, d + 0.004), dt, d < 0.2 ? 6 : 2.5);
        const y = Math.max(0, Planete.rayonDuSol(v.r) - Planete.rayonDuSol(v.p));
        v.alt += (y + Math.min(2.6, (d / 0.12) * 1.6) - v.alt) * Math.min(1, dt * 2);
      } else {
        v.alt += (0 - v.alt) * Math.min(1, dt * 4);
        v.ps = 1;
        if (!nt && !(orages.ev && orages.ev.k === 'orage')) {
          if ((v.w = (v.w || rnd(4, 18)) - dt) <= 0) {
            v.w = 0;
            v.ps = 0;
            v.st = 'vol';
            v.c.copy(v.p);
            v.a = rnd(0, TAU);
          }
        }
      }
    }
  }
}
/* --- gypaète : l'os et le rocher --- */
function ceGyp(dt) {
  const j = cercleDeVie.J;
  if (!j) return;
  j.t -= dt;
  const nt = Horloge.faitNuit(j.p);
  if (j.os) {
    const b = j.os;
    b.v += dt * 7;
    b.y -= b.v * dt;
    if (b.y <= Planete.rayonDuSol(b.p) + 0.04) {
      lancerGerbe(0, b.p, ['#f2ede2', '#e6dfcf', '#ffffff'], 8, 0.6, 1.5, 0.8, 0.035, 3);
      Sons.bruit('corne', b.p);
      cercleDeVie.st.os = (cercleDeVie.st.os || 0) + 1;
      contemplation.evenement('os', b.p);
      Carnet.remarquer('os', b.p);
      j.os = null;
      j.casse = Math.random() < 0.6 || j.n > 2;
    }
  }
  if (j.st === 'vol') {
    if (nt) {
      j.st = 'gite';
      return;
    }
    j.a += dt * 0.26;
    ceVol(j, Sphere.decaler(j.c, 0.17, j.a, _ka), 0.045, dt);
    j.alt += (2.5 - j.alt) * Math.min(1, dt * 0.5);
    if ((j.sc -= dt) <= 0) {
      j.sc = 1.5;
      const c = Sphere.plusProcheParmi(
        betes.carcass.filter(c => c.t > 6 && c.t < 48 && !c.os),
        j.p,
        1.3
      );
      if (c && !ceLoups(c.p) && !cercleDeVie.V.some(v => v.cc === c && v.st === 'sol')) {
        j.cc = c;
        j.st = 'vers';
      }
    }
  } else if (j.st === 'vers' || j.st === 'bas') {
    const p = j.st === 'vers' ? j.cc.p : j.ro,
      d = Sphere.distance(j.p, p);
    if (j.st === 'vers' && (j.cc.t <= 0 || ceLoups(p))) {
      j.st = 'vol';
      j.c.copy(j.p);
      return;
    }
    ceVol(j, p, Math.min(0.06, d * 0.8 + 0.004), dt, d < 0.15 ? 6 : 2.5);
    j.alt += (Math.min(2.5, (d / 0.12) * 2) - j.alt) * Math.min(1, dt * 2);
    if (d < 0.008 && j.alt < 0.15) {
      j.alt = 0;
      if (j.st === 'vers') {
        if (j.t2 === undefined) j.t2 = 2.5;
        if ((j.t2 -= dt) > 0) return;
        j.t2 = undefined;
        j.cc.os = 1;
        j.cc.t = Math.max(j.cc.t, 6);
        j.porte = 1;
        j.n = 0;
        const L = [...rochers.filter(r => !r.dead && r.amt >= 1), ...relief.B].filter(
            r => Sphere.distance(r.p, j.p) < 0.7 && Sphere.distance(r.p, j.p) > 0.05
          ),
          r = L.sort((a, b) => Sphere.distance(a.p, j.p) - Sphere.distance(b.p, j.p))[0];
        j.ro = r ? Sphere.decaler(r.p, 0.022, rnd(0, TAU), new V3()) : Sphere.decaler(j.p, 0.12, rnd(0, TAU), new V3());
        j.st = 'monte';
      } else {
        if (j.casse) {
          j.st = 'mange';
          j.t = 7;
        } else {
          j.porte = 1;
          j.st = 'monte';
        }
      }
    }
  } else if (j.st === 'monte') {
    const d = Sphere.distance(j.p, j.ro);
    j.alt += (2.7 - j.alt) * Math.min(1, dt * 0.9);
    if (d > 0.012 || j.alt < 2.3) ceVol(j, d > 0.05 ? j.ro : Sphere.decaler(j.ro, 0.05, (j.a += dt * 0.9), _ka), 0.04, dt, 3);
    if (d < 0.06 && j.alt > 2.3) {
      j.porte = 0;
      j.n++;
      j.os = { p: j.ro.clone(), y: Planete.rayonDuSol(j.p) + j.alt, v: 0 };
      j.st = 'bas';
      j.casse = 0;
    }
  } else if (j.st === 'mange') {
    j.alt = 0;
    if (j.t <= 0) {
      cercleDeVie.fa.recycle = (cercleDeVie.fa.recycle || 0) + 0.3;
      j.st = nt ? 'gite' : 'vol';
      j.c.copy(j.p);
    }
  } else if (j.st === 'gite') {
    const d = Sphere.distance(j.p, j.r);
    if (d > 0.006) {
      ceVol(j, j.r, Math.min(0.045, d + 0.004), dt, d < 0.2 ? 6 : 2.5);
      j.alt +=
        (Math.max(0, Planete.rayonDuSol(j.r) - Planete.rayonDuSol(j.p)) + Math.min(2.4, (d / 0.12) * 1.5) - j.alt) * Math.min(1, dt * 2);
    } else {
      j.alt *= 0.94;
      if (!nt) {
        j.st = 'vol';
        j.c.copy(j.p);
      }
    }
  }
}

function ceBou(dt) {
  const cv = Math.cos(0.9);
  for (const e of [...betes.flock, ...contemplation.walkers, ...betesDesPays.boars, ...betes.bears, ...betes.foxes, ...betes.hogs]) {
    if (e.kind === 'peng' || e.lamb || e.p.dot(contemplation.vc) < cv) continue;
    if (e.grn > 0) {
      if ((e.grn -= dt) <= 0) cercleDeLaVie.crotte(e, 1);
    } else if (e.st === 'graze' && !e.moving && Math.random() < dt / 150) cercleDeLaVie.crotte(e);
  }
  for (const d of cercleDeVie.D) {
    d.t += dt;
    if (d.t > 110 && !d.by) {
      d.x = 1;
      cercleDeLaVie.humusCe(d.p, 0.12);
      if (d.seed) cercleDeLaVie.ronceCe(d.p);
    }
  }
  if (cercleDeVie.D.some(d => d.x)) cercleDeVie.D = cercleDeVie.D.filter(d => !d.x);
  for (const b of cercleDeVie.B) {
    b.t -= dt;
    if ((ecosysteme.si === 3 && ecosysteme.f > 0.1) || ecosysteme.snow > 0.5) {
      if (b.d) {
        b.d.by = null;
        b.d = null;
      }
      b.st = 'dort';
      b.y = 0;
      continue;
    }
    if (b.st === 'dort') {
      b.st = 'repos';
      b.t = rnd(2, 15);
    }
    if (b.st === 'repos') {
      if (b.t > 0) continue;
      const L = cercleDeVie.D.filter(d => !d.by && d.t > 2);
      const d = b.want && L.includes(b.want) ? b.want : Sphere.plusProcheParmi(L, b.p, 1.2);
      b.want = null;
      if (!d || (Horloge.faitNuit(b.p) && Math.random() < 0.5)) {
        b.t = rnd(2, 5);
        if (b.p.dot(contemplation.vc) < Math.cos(1.2)) {
          const q = Sphere.autourDe(contemplation.vc, 0.4, Planete.convientAuxFleurs, 10);
          if (q) b.p.copy(q);
        }
        continue;
      }
      b.d = d;
      d.by = b;
      b.st = 'vole';
    }
    if (b.st === 'vole') {
      if (!b.d || b.d.x) {
        b.st = 'repos';
        b.t = 3;
        continue;
      }
      const a = Sphere.distance(b.p, b.d.p);
      Animal.orienter(b, b.d.p, Math.min(1, dt * 5));
      Animal.faireAvancer(b, Math.min(0.05, a + 0.004), dt);
      b.y += (Math.min(0.35, a * 6) - b.y) * Math.min(1, dt * 3);
      if (a < 0.006) {
        b.st = 'boule';
        b.t = 4;
        b.y = 0;
        b.k = 0;
      }
    } else if (b.st === 'boule') {
      b.y = 0;
      b.k = 1 - Math.max(0, b.t) / 4;
      if (b.t <= 0) {
        b.d.x = 1;
        b.st = 'danse';
        b.t = 2.2;
        b.h.copy(Sphere.capAuHasard(b.p));
      }
    } else if (b.st === 'danse') {
      Animal.faireTourner(b, dt * 4.2);
      if (b.t <= 0) {
        b.st = 'roule';
        b.t = 13;
        b.nu = Horloge.faitNuit(b.p);
        let k = 0;
        while (k++ < 10 && !Planete.convientAuxFleurs(_ka.copy(b.p).addScaledVector(b.h, 0.05).normalize())) Animal.faireTourner(b, 0.7);
        contemplation.evenement('boule', b.p);
        Carnet.remarquer('boule', b.p);
        if (b.nu) {
          contemplation.evenement('voielactee', b.p);
          Carnet.remarquer('voielactee', b.p);
        }
      }
    } else if (b.st === 'roule') {
      _ka.copy(b.p).addScaledVector(b.h, 0.012).normalize();
      if (!Planete.convientAuxFleurs(_ka) || [...arbres, ...rochers].some(t => !t.dead && t.p.dot(_ka) > Math.cos(0.016)))
        Animal.faireTourner(b, dt * 2.5);
      else Animal.faireAvancer(b, 0.0042, dt);
      b.ro = (b.ro || 0) + dt * 2.4;
      if (b.t <= 0) {
        b.st = 'enterre';
        b.t = 3.5;
      }
    } else if (b.st === 'enterre') {
      b.k = Math.max(0, b.t / 3.5);
      if (b.t <= 0) {
        cercleDeVie.fa.recycle = (cercleDeVie.fa.recycle || 0) + 0.4;
        b.der = cercleDeLaVie.humusCe(b.p, 0.4);
        if (b.d && b.d.seed) cercleDeLaVie.ronceCe(b.p);
        b.d = null;
        b.st = 'repos';
        b.t = rnd(5, 16);
      }
    }
  }
}
/* --- vers et merles --- */
const cePluie = q => averses.some(c => c.raining && !c.sn && c.p.dot(q) > Math.cos(0.15));
function ceMer(dt) {
  if ((cercleDeVie.wT = (cercleDeVie.wT || 0) - dt) <= 0) {
    cercleDeVie.wT = 1.4;
    if (ecosysteme.si < 3 && cercleDeVie.W.length < 9) {
      const q = Sphere.autourDe(contemplation.vc, 0.35, Planete.convientAuxFleurs, 6),
        h = pick(cercleDeVie.T),
        z = q && cePluie(q) ? q : h && Math.random() < 0.25 ? Sphere.autourDe(h.p, 0.025, Planete.convientAuxFleurs, 6) : null;
      if (z) cercleDeVie.W.push({ p: z.clone(), h: Sphere.capAuHasard(z), t: 0, l: rnd(30, 60), k: 0 });
    }
  }
  for (const w of cercleDeVie.W) {
    w.t += dt;
    w.k += ((w.t < w.l && !w.pris ? 1 : 0) - w.k) * Math.min(1, dt * 2);
    if (w.t > w.l + 3) w.x = 1;
  }
  if (cercleDeVie.W.some(w => w.x)) cercleDeVie.W = cercleDeVie.W.filter(w => !w.x);
  const fly = (m, to, y, nx) => {
      m.st = 'vole';
      m.f = m.p.clone();
      m.to = to.clone();
      m.y0 = m.y;
      m.y1 = y;
      m.k = 0;
      m.nx = nx;
      m.dur = 0.7 + Sphere.distance(m.p, to) / 0.075;
    },
    arbre = m => {
      const t =
        (alliances.on && m.garderSonNid()) ||
        Sphere.plusProche(
          arbres,
          m.p,
          0.6,
          t => z7Tree(null)(t) && !cercleDeVie.M.some(o => o !== m && o.tr === t) && Math.random() < 0.7
        ) ||
        Sphere.plusProche(arbres, m.p, 3, t => t.amt >= 1);
      if (t) {
        m.tr = t;
        fly(m, t.p, Planete.rayonDuSol(t.p) + Dessin.cime(t) - 0.03, 'arbre');
      }
    };
  for (const m of cercleDeVie.M) {
    m.t -= dt;
    const nt = Horloge.faitNuit(m.p),
      nd = m.p.dot(directionDuSoleil);
    if (m.gr > 0 && (m.gr -= dt) <= 0) {
      const q = Sphere.autourDe(m.p, 0.03, Planete.convientAuxFleurs, 8);
      if (q) cercleDeLaVie.ronceCe(q);
    }
    if (m.st === 'vole') {
      m.k = Math.min(1, m.k + dt / m.dur);
      _ka.copy(m.p);
      {
        const w = Sphere.distance(m.f, m.to),
          s = Math.sin(w);
        if (w > 0.02 && s > 0.02)
          m.p
            .copy(m.f)
            .multiplyScalar(Math.sin((1 - m.k) * w) / s)
            .addScaledVector(m.to, Math.sin(m.k * w) / s)
            .normalize();
        else m.p.copy(m.f).lerp(m.to, m.k).normalize();
      }
      _kb.copy(m.p).sub(_ka).addScaledVector(m.p, -m.p.dot(_kb));
      if (_kb.lengthSq() > 1e-14) m.h.lerp(_kb.normalize(), Math.min(1, dt * 9)).normalize();
      m.y = Math.max(lerp(m.y0, m.y1, m.k) + 0.5 * Math.sin(Math.PI * m.k), Planete.rayonDuSol(m.p) + 0.02);
      if (m.k >= 1) {
        m.st = m.nx;
        if (alliances.on && m.nx === 'arbre') alNourrit(m);
        m.y = m.y1;
        m.t = m.nx === 'arbre' ? rnd(7, 16) : rnd(12, 25);
        m.sub = 0;
      }
      continue;
    }
    if (m.st === 'arbre') {
      if (!m.tr || m.tr.dead || m.tr.amt < 1) {
        arbre(m);
        continue;
      }
      m.y = Planete.rayonDuSol(m.tr.p) + Dessin.cime(m.tr) - 0.03;
      if (nd > -0.12 && nd < 0.3 && ecosysteme.si < 2 && (m.sT = (m.sT || rnd(2, 8)) - dt) <= 0) {
        m.sT = rnd(7, 13);
        m.ch = 1.7;
        Sons.bruit('merle', m.p);
        contemplation.evenement('merle', m.p);
      }
      m.ch = Math.max(0, (m.ch || 0) - dt);
      if (nt || m.t > 0) continue;
      const w = Sphere.plusProche(cercleDeVie.W, m.p, 0.45, w => !w.by && w.k > 0.5),
        r = cercleDeVie.R.find(r => r.b > 0.3 && r.mu > 0.8 && Sphere.distance(r.p, m.p) < 0.7);
      if (r && Math.random() < 0.6) {
        const q = Sphere.decaler(r.p, 0.026, rnd(0, TAU), new V3());
        m.ron = r;
        fly(m, q, Planete.rayonDuSol(q), 'baies');
      } else {
        const q = w
          ? Sphere.decaler(w.p, 0.012, rnd(0, TAU), new V3())
          : Sphere.autourDe(
              m.p.dot(contemplation.vc) > 0.6 ? m.p : contemplation.vc,
              0.16,
              q => Planete.convientAuxFleurs(q) && !z2Beasts().some(e => e.p.dot(q) > Math.cos(0.05)),
              20
            );
        if (q) {
          m.w = w || null;
          if (w) w.by = m;
          fly(m, q, Planete.rayonDuSol(q), 'sol');
        } else m.t = 4;
      }
      continue;
    }
    const th =
      Sphere.plusProcheParmi([...betes.foxes, ...betes.wolves, ...betes.bears], m.p, 0.05) ||
      Sphere.plusProcheParmi(
        [...betes.flock, ...contemplation.walkers].filter(e => e.moving),
        m.p,
        0.035
      );
    if (th || nt || (m.t <= 0 && !m.w)) {
      if (m.w) {
        m.w.by = null;
        m.w = null;
      }
      m.tir = 0;
      arbre(m);
      continue;
    }
    m.y = Planete.rayonDuSol(m.p);
    if (m.st === 'baies') {
      const r = m.ron;
      Animal.orienter(m, r.p, Math.min(1, dt * 5));
      if (r.b > 0.05) {
        r.b -= dt * 0.02;
        if (m.t < 8) {
          m.gr = rnd(25, 50);
          m.t = 0;
        }
      } else m.t = 0;
      continue;
    }
    if (m.w) {
      const w = m.w;
      if (w.x || w.pris) {
        m.w = null;
        m.t = 2;
        continue;
      }
      Animal.orienter(m, w.p, Math.min(1, dt * 6));
      if (Sphere.distance(m.p, w.p) > 0.0085) {
        Animal.faireAvancer(m, 0.012, dt);
        m.run = 1;
        continue;
      }
      m.run = 0;
      m.tir = (m.tir || 0) + dt;
      w.l = Math.max(w.l, w.t + 1);
      w.tir = m;
      if (m.tir > 0.6 && !m.vu) {
        m.vu = 1;
        contemplation.evenement('tirever', m.p);
        Carnet.remarquer('tirever', m.p);
      }
      if (m.tir > 3.2) {
        m.tir = 0;
        m.vu = 0;
        w.pris = 1;
        w.x = Math.random() < 0.7 ? 1 : 0;
        m.w = null;
        m.t = rnd(3, 7);
        Sons.bruit('plip', m.p);
      }
      continue;
    }
    /* trois pas, un arrêt, la tête penchée */
    if ((m.sub -= dt) <= 0) {
      m.run = m.run ? 0 : 1;
      m.sub = m.run ? rnd(0.35, 0.8) : rnd(1.2, 2.8);
      if (m.run) Animal.faireTourner(m, rnd(-1.2, 1.2));
      else {
        const w = Sphere.plusProche(cercleDeVie.W, m.p, 0.08, w => !w.by && w.k > 0.5);
        if (w) {
          m.w = w;
          w.by = m;
        }
      }
    }
    if (m.run) {
      _ka.copy(m.p).addScaledVector(m.h, 0.01).normalize();
      if (Planete.convientAuxFleurs(_ka)) Animal.faireAvancer(m, 0.013, dt);
      else Animal.faireTourner(m, dt * 6);
    }
  }
}
/* --- le tronc-nourrice --- */
function ceTronc(t) {
  upright(t.p, 1, 1, 1, 1, t.r);
  _ka.set(0, 0, 1).transformDirection(m4);
  _ka.addScaledVector(t.p, -t.p.dot(_ka)).normalize();
  const a = u => t.p.clone().addScaledVector(_ka, u).normalize(),
    l = {
      p: a(0.034),
      h: _ka.clone(),
      s: t.s * 1.05,
      t: -1.1,
      life: rnd(480, 640),
      q: [a(0.018), a(0.034), a(0.05)],
      m: Array.from({ length: 9 }, () => [rnd(-0.24, 0.24), rnd(-1.1, 1.1), rnd(0.55, 1.1), rnd(0, 1)]),
      on: 0
    };
  if (l.q.some(q => Planete.estMouille(q, 0.004) || Planete.altitude(q) < NIVEAU_DES_TERRES)) return;
  if (cercleDeVie.L.length > 6) cercleDeVie.L.shift();
  cercleDeVie.L.push(l);
  cercleDeVie.fa.feuille = (cercleDeVie.fa.feuille || 0) + 1;
}
function ceTro(dt) {
  for (const l of cercleDeVie.L) {
    l.t += dt * (cePluie(l.p) ? 2 : 1);
    if (l.t > 0) l.on = 1;
    if (l.t > 90 && !l.e) {
      l.e = 1;
      contemplation.evenement('tronc', l.p);
      Carnet.remarquer('tronc', l.p);
    }
    if (l.t > l.life) {
      l.x = 1;
      cercleDeVie.fa.recycle = (cercleDeVie.fa.recycle || 0) + 1;
      for (const q of [l.q[0], l.q[2]]) {
        const o = cercleDeLaVie.humusCe(q, 0.9, 'tronc');
        if (o) o.t = 20;
      }
    }
  }
  if (cercleDeVie.L.some(l => l.x)) cercleDeVie.L = cercleDeVie.L.filter(l => !l.x);
}
/* --- pissenlits --- */
function cePis(p) {
  const o = { p: p.clone(), h: Sphere.capAuHasard(p), st: 'ros', t: rnd(0, 6), k: 0, ph: rnd(0, 9), n: 0, sc: rnd(0.9, 1.25) };
  cercleDeVie.P.push(o);
  return o;
}

const vgBusy = q => arbres.some(t => !t.dead && t.p.dot(q) > Math.cos(0.014)) || rochers.some(r => !r.dead && r.p.dot(q) > Math.cos(0.02));

/* --- l'étincelle : suivre une vie, de corps en corps --- */
const CEN = {
  plante: 'plantes',
  bete: 'herbi',
  pred: 'pred',
  reste: 'restes',
  rapace: 'decomp',
  crotte: 'decomp',
  boule: 'decomp',
  sol: 'sol',
  graine: 'plantes',
  arbre: 'plantes'
};
const ceMots = { sheep: 'un mouton', deer: 'une biche', stag: 'un cerf', camel: 'un dromadaire' };
function ceDit(G, st, t) {
  G.st = st;
  G.tt = 0;
  G.t = t;
  G.res = CEN[st];
  if (confortDeVue.fol && confortDeVue.fol.k === 'vie') {
    confortDeVue.fol.t = t;
    $('czFolT').textContent = t;
  }
}
function ceSuivre() {
  if (!cercleDeVie.on || relief.play) return;
  const L = betes.flock
    .concat(contemplation.walkers.filter(e => e.kind === 'deer'))
    .filter(e => !e.lamb && !e.fa && !e.adieu && !Horloge.faitNuit(e.p));
  const e =
    L.filter(e => e.st === 'graze' && !e.moving).sort(
      (a, b) => Sphere.distance(a.p, contemplation.vc) - Sphere.distance(b.p, contemplation.vc)
    )[0] ||
    L.sort((a, b) => Sphere.distance(a.p, contemplation.vc) - Sphere.distance(b.p, contemplation.vc))[0] ||
    betes.flock[0];
  if (!e) return;
  const p = Sphere.decaler(e.p, 0.03, rnd(0, TAU), new V3());
  cercleDeVie.G = { p, h: Sphere.capAuHasard(p), y: Planete.rayonDuSol(p) + 0.1, st: '', tt: 0, t: '', n: 0, al: 1 };
  ceShow(true);
  Regard.suivre({ p, k: 'vie', t: '' });
  confortDeVue.zd = 13.3;
  ceDit(cercleDeVie.G, 'plante', 'Un brin d’herbe boit la lumière');
}
function ceTour(G) {
  cercleDeVie.tours++;
  G.n++;
  contemplation.evenement('cercle', G.p);
  Carnet.inscrire('s_cercle');
  Sons.bruit('chime', G.p);
}
function ceVie(dt) {
  const G = cercleDeVie.G;
  if (!G) return;
  if (!confortDeVue.fol || confortDeVue.fol.k !== 'vie') {
    if ((G.lost = (G.lost || 0) + dt) > 0.5) cercleDeVie.G = null;
    return;
  }
  G.lost = 0;
  G.tt += dt;
  const go = (p, y, k = 3) => {
      const d = Sphere.distance(G.p, p);
      if (d > 0.0005) {
        _ka.copy(p).addScaledVector(G.p, -p.dot(G.p)).normalize();
        G.p.addScaledVector(_ka, Math.min(d, Math.max(0.02 * dt, d * Math.min(1, dt * k)))).normalize();
      }
      G.ty = y;
    },
    gr = Planete.rayonDuSol(G.p);
  if (G.st === 'plante') {
    const q = G.hp;
    if (q && q.p) go(q.p, Planete.rayonDuSol(q.p) + 0.16);
    else G.ty = gr + 0.1;
    if (G.tt < 6) return;
    let e = Sphere.plusProche(
      [...betes.flock, ...contemplation.walkers.filter(w => w.kind === 'deer'), ...(G.n && !G.lap ? lapins.filter(r => r.alive) : [])],
      G.p,
      0.6,
      e => !e.lamb && !e.fa && !e.adieu && !(e.al > 0) && !e.dead
    );
    if (e && Horloge.faitNuit(e.p) && G.tt < 45) {
      if (!G.nu) {
        G.nu = 1;
        const x = G.tt;
        ceDit(G, 'plante', 'La plante attend le matin, et que quelqu’un ait faim');
        G.tt = x;
      }
      return;
    }
    if (!e) {
      const L = [...betes.flock, ...lapins.filter(r => r.alive)];
      e = Sphere.plusProche(L, G.p, 3, e => !e.lamb);
      if (!e) return;
    }
    if (Sphere.distance(e.p, G.p) > 0.035 && G.tt < 20) {
      if (!e.moving && !e.duel && !e.z3 && G.tt > 7) Animal.marcherVers(e, G.p, 0.008, dt, e.ok || Planete.convientALaCourse);
      return;
    }
    G.nu = 0;
    G.hp = null;
    G.e = e;
    const a = lapins.includes(e) ? 'un lapin' : ceMots[ceKind(e)];
    G.bt = rnd(24, 38);
    /* un ancien parmi les siens : c'est son dernier été */ G.lap = lapins.includes(e);
    G.fin = !G.lap && !(G.fini && Math.random() < 0.5);
    G.fini = G.fin;
    if (G.fin && ceGrp(e).filter(x => !x.lamb && !x.fa).length > 3) {
      const v = ceGrp(e)
        .filter(x => !x.lamb && !x.fa && !x.adieu && Sphere.distance(x.p, G.p) < 0.3)
        .sort((x, y) => (y.ag || 0) - (x.ag || 0))[0];
      if (v) G.e = v;
    } else G.fin = 0;
    cercleDeLaVie.vieillir(G.e);
    cercleDeVie.fa.broute = (cercleDeVie.fa.broute || 0) + 1;
    ceDit(G, 'bete', G.fin ? `L’herbe est devenue ${ceNom[ceKind(G.e)]}` : `L’herbe est devenue ${a}`);
    Sons.bruit('plip', G.p);
    return;
  }
  if (G.st === 'bete') {
    const e = G.e,
      parti = e.dead || e.alive === false || e.mort;
    if (!parti) {
      go(e.p, Planete.rayonDuSol(e.p) + 0.3 * (e.sc || 1), 6);
      if (G.fin && G.tt > 75 && !e.adieu) G.fin = 0;
      if (G.fin && G.tt > 16 && !e.adieu && !Horloge.faitNuit(e.p) && !(e.al > 0) && !(e.run > 0) && !e.duel) {
        e.z3 = null;
        ceAdieu(e);
        const x = G.tt;
        ceDit(G, 'bete', 'Il est temps. Les siens s’approchent');
        G.tt = x;
      }
      if ((!G.fin && G.tt > G.bt && !e.moving) || G.tt > 150) {
        const d = cercleDeLaVie.crotte(e) || { p: e.p.clone(), t: 0 };
        if (!cercleDeVie.D.includes(d)) cercleDeVie.D.push(d);
        G.d = d;
        const b = cercleDeVie.B.filter(b => b.st === 'repos').sort((x, y) => Sphere.distance(x.p, d.p) - Sphere.distance(y.p, d.p))[0];
        if (b) {
          b.want = d;
          b.t = 0;
          d.t = 3;
          if (Sphere.distance(b.p, d.p) > 0.3) Sphere.decaler(d.p, 0.2, rnd(0, TAU), b.p);
        }
        ceDit(G, 'crotte', 'Ce qui reste d’un repas intéresse déjà quelqu’un');
      }
      return;
    }
    if (e.car) {
      G.c = e.car;
      ceDit(G, 'reste', `Ici dort ${ceNom[e.car.who] || 'une vie'}`);
      return;
    }
    const P = [...betes.wolves, ...betes.foxes, ...(betes.eagle ? [betes.eagle] : []), ...betes.owls],
      x = P.sort((a, b) => Sphere.distance(a.p, G.p) - Sphere.distance(b.p, G.p))[0];
    if (x && Sphere.distance(x.p, G.p) < 0.12) {
      G.e = x;
      G.bt = rnd(22, 34);
      ceDit(
        G,
        'pred',
        betes.wolves.includes(x)
          ? 'Le mouton est devenu loup'
          : betes.foxes.includes(x)
            ? 'Le lapin est devenu renard'
            : 'La vie a pris des ailes'
      );
      if (betes.wolves.includes(x) && betes.pack) G.at = betes.pack.at;
    } else {
      const o = cercleDeLaVie.humusCe(G.p, 0.5, 'lapin');
      G.T = o;
      ceDit(G, 'sol', 'La terre l’accueille');
    }
    return;
  }
  if (G.st === 'pred') {
    const x = G.e;
    if (x.dead) {
      G.T = cercleDeLaVie.humusCe(G.p, 0.6, 'renard');
      ceDit(G, 'sol', 'La terre l’accueille');
      return;
    }
    go(x.p, Planete.rayonDuSol(x.p) + (x.alt || 0) + 0.35, 6);
    if ((G.tt > G.bt && !(x.alt > 0.3)) || G.tt > 60) {
      const d = { p: G.p.clone(), t: 3 };
      cercleDeVie.D.push(d);
      G.d = d;
      const b = cercleDeVie.B.find(b => b.st === 'repos');
      if (b) {
        b.want = d;
        b.t = 0;
        if (Sphere.distance(b.p, d.p) > 0.3) Sphere.decaler(d.p, 0.2, rnd(0, TAU), b.p);
      }
      cercleDeVie.fa.crotte = (cercleDeVie.fa.crotte || 0) + 0.5;
      ceDit(G, 'crotte', 'Le chasseur rend à la terre ce qu’il lui doit');
    }
    return;
  }
  if (G.st === 'reste') {
    const c = G.c;
    go(c.p, Planete.rayonDuSol(c.p) + 0.2);
    const v = cercleDeVie.V.find(v => v.st === 'sol' && v.cc === c);
    if (v && G.tt > 12 && !G.rp && Math.random() < dt * 0.06) {
      G.rp = 1;
      G.v = v;
      ceDit(G, 'rapace', 'La vie s’envolera avec le vautour');
      return;
    }
    if (v && !G.vv) {
      G.vv = 1;
      const x = G.tt;
      ceDit(G, 'reste', 'Les vautours font le grand ménage');
      G.tt = x;
    }
    if (G.tt > 25 && !v) c.t -= dt * 0.8;
    if (c.t <= 0 || !betes.carcass.includes(c)) {
      G.T = cercleDeVie.T.find(o => o.p.dot(c.p) > Math.cos(0.025)) || cercleDeLaVie.humusCe(c.p, 0.8, c.who);
      G.vv = G.rp = 0;
      ceDit(G, 'sol', 'La terre l’accueille');
    }
    return;
  }
  if (G.st === 'rapace') {
    const v = G.v;
    go(v.p, Planete.rayonDuSol(v.p) + v.alt + 0.3, 8);
    if (v.st === 'vol' && G.t.startsWith('La vie s’en')) {
      const x = 0;
      ceDit(G, 'rapace', 'Portée par l’air chaud, très haut');
      confortDeVue.zd = 16;
    }
    if (
      (v.st === 'vol' && G.tt > 16 && Planete.altitude(v.p) > NIVEAU_DES_TERRES + 0.004 && Planete.convientAuxFleurs(v.p)) ||
      G.tt > 50 ||
      (v.st === 'gite' && G.tt > 25)
    ) {
      confortDeVue.zd = 13.3;
      G.rp = 0;
      const q = Planete.convientAuxFleurs(v.p) ? v.p : Sphere.autourDe(v.p, 0.6, Planete.convientAuxFleurs, 60) || G.p;
      lancerGerbe(0, q, ['#ffffff', '#f2ede2'], 3, 0.2, 0.6, 0.6, 0.03, 2);
      G.T = cercleDeLaVie.humusCe(q, 0.5);
      ceDit(G, 'sol', 'Retombée du ciel, la vie retrouve la terre');
      if (G.T) G.p.copy(G.p);
    }
    return;
  }
  if (G.st === 'crotte') {
    const b = cercleDeVie.B.find(b => b.d === G.d);
    go(G.d.p, Planete.rayonDuSol(G.d.p) + 0.1);
    if (b && b.st === 'boule') {
      G.b = b;
      ceDit(G, 'boule', 'Un bousier façonne sa boule');
    } else if (G.tt > 40 || (G.d.x && !b)) {
      G.T = cercleDeLaVie.humusCe(G.p, 0.4);
      G.d.x = 1;
      ceDit(G, 'sol', 'La pluie et les vers s’en chargent');
    }
    return;
  }
  if (G.st === 'boule') {
    const b = G.b;
    go(b.p, Planete.rayonDuSol(b.p) + 0.16, 8);
    if (b.st === 'roule' && !G.r) {
      G.r = 1;
      ceDit(G, 'boule', b.nu ? 'Il pousse, guidé par la Voie lactée' : 'Il pousse tout droit, guidé par le soleil');
    }
    if (b.st === 'enterre' && G.r === 1) {
      G.r = 2;
      ceDit(G, 'boule', 'La boule descend sous l’herbe');
    }
    if (b.st === 'repos' || b.st === 'dort') {
      G.r = 0;
      G.T = b.der || cercleDeLaVie.humusCe(G.p, 0.4);
      ceDit(G, 'sol', 'La terre l’accueille');
    }
    return;
  }
  if (G.st === 'sol') {
    const o = G.T;
    if (o) go(o.p, Planete.rayonDuSol(o.p) + 0.03, 1.5);
    else G.ty = gr + 0.03;
    if (G.tt > 4 && !G.sv) {
      G.sv = 1;
      const x = G.tt;
      ceDit(G, 'sol', ecosysteme.si === 3 ? 'Sous la neige, la terre garde tout' : 'Vers et racines travaillent en silence');
      G.tt = x;
    }
    if (G.tt < (ecosysteme.si === 3 ? 26 : 11)) return;
    G.sv = 0;
    const p = o ? o.p : G.p;
    if (ecosysteme.si < 3 && Math.random() < 0.3 && arbres.length < MAXT) {
      const t = o && ceArbre(o);
      if (t) {
        G.hp = t;
        ceTour(G);
        ceDit(G, 'arbre', ceNom[o.who] ? `Un arbre naît là où dormait ${ceNom[o.who]}` : 'Un jeune arbre sort de cette terre bien nourrie');
        return;
      }
    }
    if (ecosysteme.si < 2 && Math.random() < 0.5) {
      const q = Sphere.autourDe(p, 0.02, q => Planete.convientAuxFleurs(q) && !vgBusy(q), 12);
      if (q) {
        const x = cePis(q);
        x.st = 'ros';
        x.t = 8;
        x.k = 0.4;
        G.hp = x;
        ceTour(G);
        ceDit(G, 'graine', 'Un pissenlit ouvre son soleil');
        return;
      }
    }
    const f = ecosysteme.si < 3 && ceFleur(p, 0.018);
    if (f) {
      f.b = 0.15;
      G.hp = f;
    } else G.hp = null;
    ceTour(G);
    ceDit(G, 'plante', f ? 'La terre refleurit. Tout recommence' : 'Un brin d’herbe perce. Tout recommence');
    return;
  }
  if (G.st === 'arbre') {
    const t = G.hp;
    go(t.p, Planete.rayonDuSol(t.p) + 0.3);
    if (G.tt > 13) {
      G.hp = null;
      const q = Sphere.autourDe(t.p, 0.025, Planete.convientAuxFleurs, 10);
      if (q) G.hp = { p: q };
      ceDit(G, 'plante', 'À son pied, l’herbe profite de l’ombre');
    }
    return;
  }
  if (G.st === 'graine') {
    if (G.gr) {
      const g = G.gr;
      go(g.p, Planete.rayonDuSol(g.p) + g.y + 0.1, 9);
      if (g.x || G.tt > 25) {
        const o = G.pi;
        G.gr = G.pi = null;
        G.hp = o || (Planete.convientAuxFleurs(G.p) ? { p: G.p.clone() } : null);
        if (!G.hp) {
          const q = Sphere.autourDe(G.p, 0.8, Planete.convientAuxFleurs, 90);
          G.hp = q ? { p: q } : null;
        }
        confortDeVue.zd = 13.3;
        ceDit(G, 'plante', 'La graine s’est posée loin de chez elle');
      }
      return;
    }
    const o = G.hp;
    go(o.p, Planete.rayonDuSol(o.p) + 0.17);
    if ((o.st === 'ros' && G.tt > 4) || (o.st === 'fl' && o.t > 14 && !o.vit)) {
      o.vit = 1;
      if (o.st === 'ros') {
        o.st = 'fl';
        o.t = 0;
        o.vit = 0;
      } else {
        o.st = 'fer';
        o.t = 4;
      }
    }
    if (o.st === 'cl' && G.t[0] === 'U') {
      const x = G.tt;
      ceDit(G, 'graine', 'Le soleil est devenu lune. Il attend le vent');
      G.tt = x;
      o.t = 0;
    }
    if (o.st === 'cl' && o.t > 11 && Math.random() < dt * 0.4) {
      o.st = 'nu';
      o.t = 0;
      o.n = 0;
      for (let i = 0; i < 7; i++)
        cercleDeVie.S.push({ p: o.p.clone(), y: 0.12, t: 0, l: rnd(11, 19), ph: rnd(0, 9), a: rnd(-0.5, 0.5), s: rnd(0.8, 1.3) });
      contemplation.evenement('envol', o.p);
      Carnet.remarquer('envol', o.p);
    }
    if (o.st === 'nu' && cercleDeVie.S.length) {
      G.gr = cercleDeVie.S[cercleDeVie.S.length - 1];
      confortDeVue.zd = 14;
      ceDit(G, 'graine', 'Une graine part avec le vent');
    } else if (o.x || G.tt > 90) {
      G.hp = null;
      ceDit(G, 'plante', 'Un brin d’herbe boit la lumière');
    }
  }
}
/* --- départ et simulation --- */
function ceStart() {
  ceReset();
  if (!ruisseaux.on || !relief.on || !eauDuMonde.on) return;
  cercleDeVie.on = 1;
  cercleDeVie.fl0 = reveries.fl.length;
  const m = relief.L.filter(m => m.top).sort((a, b) => b.h - a.h)[0],
    c = m ? m.top : contemplation.vc,
    gite = i => {
      for (let k = 0; k < 200; k++) {
        const q = Sphere.decaler(c, rnd(0.03, 0.12), rnd(0, TAU), new V3());
        if (
          Planete.altitude(q) > 0.1 &&
          !Planete.estMouille(q, 0.01) &&
          !relief.S.some(t => t.p.dot(q) > Math.cos(0.016)) &&
          !cercleDeVie.V.some(v => v.r.dot(q) > Math.cos(0.03))
        )
          return q;
      }
      return c.clone();
    };
  for (let i = 0; i < cercleDeLaVie.vaut; i++) {
    const r = gite(i),
      p = Sphere.decaler(contemplation.vc, 0.3, i, new V3());
    cercleDeVie.V.push(
      new Vautour({
        id: i,
        p,
        h: Sphere.capAuHasard(p),
        c: contemplation.vc.clone(),
        a: 0,
        alt: 3,
        st: 'vol',
        t: 0,
        sc: rnd(1, 4),
        rt: rnd(5, 30),
        r,
        ph: rnd(0, 9)
      })
    );
  }
  {
    const r = gite(9);
    cercleDeVie.J = new Gypaete({ p: r.clone(), h: Sphere.capAuHasard(r), c: r.clone(), a: 0, alt: 2, st: 'vol', t: 0, sc: 3, r, n: 0 });
  }
  for (let i = 0; i < cercleDeLaVie.bous; i++) {
    const h = pick(betes.herds),
      p = Sphere.autourDe(h ? h.c : contemplation.vc, 0.25, Planete.convientAuxFleurs, 40) || contemplation.vc.clone();
    cercleDeVie.B.push(new Bousier({ p: p.clone(), h: Sphere.capAuHasard(p), st: 'repos', t: rnd(2, 20), y: 0, k: 0, ph: rnd(0, 9) }));
  }
  for (let i = 0; i < cercleDeLaVie.merle; i++) {
    const t =
      pick(
        arbres.filter(t => t.amt >= 1.5 && t.p.dot(contemplation.vc) > Math.cos(i < 3 ? 0.6 : 3.2) && !cercleDeVie.M.some(m => m.tr === t))
      ) || pick(arbres);
    cercleDeVie.M.push(
      new Merle({ p: t.p.clone(), h: Sphere.capAuHasard(t.p), tr: t, st: 'arbre', t: rnd(2, 12), y: 0, id: i, fe: i % 2, ph: rnd(0, 9) })
    );
  }
  for (let i = 0; i < cercleDeLaVie.piss * 0.7; i++) {
    const q =
      i % 2 ? Sphere.autourDe(contemplation.vc, 0.5, Planete.convientAuxFleurs, 20) : Sphere.chercherLieu(Planete.convientAuxFleurs, 60);
    if (q) {
      const o = cePis(q);
      o.st = pick(['ros', 'fl', 'cl']);
      o.t = rnd(0, 12);
      o.k = 1;
      o.n = o.st === 'cl' ? 1 : 0;
    }
  }
  for (let i = 0; i < cercleDeLaVie.ronce; i++) {
    const q =
      i < 4
        ? Sphere.autourDe(contemplation.vc, 0.55, Planete.estLibrePourPousser, 60)
        : Sphere.chercherLieu(Planete.estLibrePourPousser, 200);
    if (q) cercleDeLaVie.ronceCe(q, 1);
  }
  for (const e of [...betes.flock, ...contemplation.walkers, ...betes.wolves]) cercleDeLaVie.vieillir(e, e.lamb);
  cercleDeVie.mT = rnd(40, 80);
}
const CEV = { chasse: ['feast', 'foxmeal', 'owleat', 'eaglecatch', 'foxmouse', 'oursaumon'] };
function ceSim(dt) {
  if (!cercleDeVie.on || relief.play) return;
  ceAges(dt);
  ceVau(dt);
  ceGyp(dt);
  ceBou(dt);
  ceMer(dt);
  ceNec(dt);
  ceTro(dt);
  cercleDeLaVie.sourdre(dt);
  ceVie(dt);
  if ((cercleDeVie.tk += dt) > 1) {
    const d = cercleDeVie.tk;
    cercleDeVie.tk = 0;
    ceSol(d);
    cercleDeLaVie.vivreRonds(d);
    const F = cercleDeVie.fa;
    F.lum = (F.lum || 0) + 0.5 * ecosysteme.grow * Math.max(0.1, contemplation.vc.dot(directionDuSoleil)) * d;
    for (const e of betes.flock) if (e.st === 'graze' && !e.moving) F.broute = (F.broute || 0) + 0.03 * d;
    for (const r of lapins) if (r.job) F.broute = (F.broute || 0) + 0.02 * d;
    F.feuille = (F.feuille || 0) + (ecosysteme.si === 2 ? 0.45 : 0.06) * d;
    F.nourrit = (F.nourrit || 0) + 0.16 * ecosysteme.grow * d;
    for (const k of CEV.chasse) {
      const n = betes.evN[k] || 0,
        o = cercleDeVie.ev[k] ?? n;
      if (n > o) F.chasse = (F.chasse || 0) + (n - o) * 1.6;
      if (k === 'feast' && n > o) F.mort = (F.mort || 0) + 1;
      cercleDeVie.ev[k] = n;
    }
    for (const k of CEF) {
      cercleDeVie.fx[k] =
        (cercleDeVie.fx[k] || 0) + ((F[k] || 0) / d - (cercleDeVie.fx[k] || 0)) * Math.min(1, d * (F[k] > 0.6 ? 0.5 : 0.035));
      F[k] = 0;
    }
  }
}
/* --- rendu --- */
const ceVg = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.06, 10, 8), '#a9814f', Forme.placeSimple(0, 0.075, 0, 0.85, 0.85, 1.35)],
    [Forme.boite(0.075, 0.012, 0.085), '#4a3a30', Forme.placeSimple(0, 0.06, -0.105)],
    [Forme.sphere(0.036, 9, 7), '#f6efe2', Forme.placeSimple(0, 0.11, 0.06, 1.15, 0.7, 0.9)],
    [Forme.cylindre(0.013, 0.016, 0.07, 6), '#eadcd2', Forme.placeSimple(0, 0.137, 0.078, 1, 1, 1, 0.5)],
    [Forme.sphere(0.022, 8, 6), '#f0e4da', Forme.placeSimple(0, 0.168, 0.098, 0.9, 0.85, 1.15)],
    [Forme.cone(0.011, 0.036, 5), '#5a5048', Forme.placeSimple(0, 0.16, 0.128, 1, 1, 1, 2)],
    [Forme.sphere(0.0055, 5, 4), '#111111', Forme.placeSimple(0.017, 0.173, 0.106)],
    [Forme.sphere(0.0055, 5, 4), '#111111', Forme.placeSimple(-0.017, 0.173, 0.106)],
    [Forme.cylindre(0.008, 0.008, 0.05, 5), '#8b8378', Forme.placeSimple(0.022, 0.02, 0.005)],
    [Forme.cylindre(0.008, 0.008, 0.05, 5), '#8b8378', Forme.placeSimple(-0.022, 0.02, 0.005)]
  ]),
  6,
  0.01
);
const ceGg = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.055, 10, 8), '#d98a3c', Forme.placeSimple(0, 0.075, 0, 0.85, 0.9, 1.4)],
    [Forme.boite(0.06, 0.012, 0.13), '#3b3a44', Forme.placeSimple(0, 0.07, -0.125)],
    [Forme.sphere(0.04, 8, 6), '#3b3a44', Forme.placeSimple(0, 0.09, -0.03, 1, 0.7, 1.3)],
    [Forme.sphere(0.028, 9, 7), '#f3d9ae', Forme.placeSimple(0, 0.125, 0.075, 0.95, 0.95, 1.15)],
    [Forme.boite(0.05, 0.009, 0.03), '#1c1a1e', Forme.placeSimple(0, 0.133, 0.092)],
    [Forme.cone(0.011, 0.035, 5), '#4a4450', Forme.placeSimple(0, 0.118, 0.115, 1, 1, 1, 2)],
    [Forme.cone(0.007, 0.03, 4), '#1c1a1e', Forme.placeSimple(0, 0.096, 0.1, 1, 1, 1, Math.PI)],
    [Forme.sphere(0.006, 5, 4), '#e8432e', Forme.placeSimple(0.02, 0.13, 0.09)],
    [Forme.sphere(0.006, 5, 4), '#e8432e', Forme.placeSimple(-0.02, 0.13, 0.09)],
    [Forme.cylindre(0.008, 0.009, 0.05, 5), '#e6b070', Forme.placeSimple(0.02, 0.02, 0.005)],
    [Forme.cylindre(0.008, 0.009, 0.05, 5), '#e6b070', Forme.placeSimple(-0.02, 0.02, 0.005)]
  ]),
  1,
  0.009
);
const ceAil = (s, a, b) =>
  Forme.assembler([
    [Forme.boite(0.17, 0.011, 0.1), a, Forme.placeSimple(s * 0.085, 0, 0)],
    [Forme.boite(0.1, 0.01, 0.085), b, Forme.placeSimple(s * 0.2, 0, -0.008)],
    ...[0, 1, 2, 3].map(i => [Forme.boite(0.075, 0.008, 0.014), b, Forme.placeSimple(s * 0.275, 0, 0.024 - i * 0.021)])
  ]);
const ceVL = Forme.enNombreAvecContour(ceAil(1, '#a9814f', '#4a3a30'), 6, 0.008),
  ceVR = Forme.enNombreAvecContour(ceAil(-1, '#a9814f', '#4a3a30'), 6, 0.008),
  ceGL = Forme.enNombreAvecContour(ceAil(1, '#4a4856', '#33323c'), 1, 0.008),
  ceGR = Forme.enNombreAvecContour(ceAil(-1, '#4a4856', '#33323c'), 1, 0.008),
  ceOs = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.01, 0.01, 0.12, 6), '#f6f0e4', Forme.placeSimple(0, 0, 0, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.017, 6, 5), '#f6f0e4', Forme.placeSimple(0, 0, 0.06)],
      [Forme.sphere(0.017, 6, 5), '#f6f0e4', Forme.placeSimple(0, 0, -0.06)]
    ]),
    3,
    0.008
  );
const ceBg = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 9, 7), '#26303c', Forme.placeSimple(0, 0.02, 0, 0.95, 0.7, 1.25)],
      [Forme.sphere(0.017, 7, 5), '#1b222b', Forme.placeSimple(0, 0.017, 0.036, 1.2, 0.7, 0.8)],
      [Forme.boite(0.003, 0.004, 0.06), '#4b6076', Forme.placeSimple(0, 0.042, -0.006)],
      ...[-1, 1].flatMap(s =>
        [-0.02, 0.004, 0.026].map(z => [
          Forme.cylindre(0.003, 0.003, 0.034, 4),
          '#1b222b',
          MR(s * 0.03, 0.01, z, 1, 1, 1, 0, 0).multiply(new THREE.Matrix4().makeRotationZ(s * 0.95))
        ])
      )
    ]),
    8,
    0.006
  ),
  ceNg = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 8, 6), '#1d1a1a', Forme.placeSimple(0, 0.015, 0, 0.95, 0.7, 1.4)],
      [Forme.boite(0.043, 0.012, 0.011), '#f08a24', Forme.placeSimple(0, 0.023, 0.006)],
      [Forme.boite(0.04, 0.012, 0.01), '#f08a24', Forme.placeSimple(0, 0.022, -0.017)],
      [Forme.sphere(0.012, 6, 5), '#1d1a1a', Forme.placeSimple(0, 0.014, 0.036)]
    ]),
    12,
    0.006
  ),
  ceBo = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.034, 9, 7), '#7a5a34', Forme.placeSimple(0, 0, 0)],
      [Forme.sphere(0.012, 5, 4), '#8d6c42', Forme.placeSimple(0.02, 0.02, 0.005)],
      [Forme.sphere(0.012, 5, 4), '#674a29', Forme.placeSimple(-0.018, -0.012, 0.018)]
    ]),
    8,
    0.006
  ),
  ceCr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 6, 5), '#6b4d2c', Forme.placeSimple(0, 0.01, 0, 1.1, 0.7, 1)],
      [Forme.sphere(0.015, 6, 5), '#7a5a34', Forme.placeSimple(0.02, 0.008, 0.008, 1, 0.7, 1)],
      [Forme.sphere(0.014, 6, 5), '#5d4225', Forme.placeSimple(-0.016, 0.008, 0.012, 1, 0.7, 1)]
    ]),
    16,
    0.005
  );
const ceWg = Forme.enNombreAvecContour(
  Forme.assembler(
    [0, 1, 2, 3, 4].map(i => [
      Forme.sphere(0.011 - (i === 4 ? 0.002 : 0), 6, 5),
      i === 2 ? '#e8958c' : '#d9776d',
      Forme.placeSimple(0.006 * Math.sin(i * 1.6), 0.012 + i * 0.013, 0.004 * i)
    ])
  ),
  10,
  0.005
);
const ceMg = c =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.032, 9, 7), c, Forme.placeSimple(0, 0.045, 0, 0.85, 0.85, 1.3)],
        [Forme.sphere(0.022, 8, 6), c, Forme.placeSimple(0, 0.078, 0.032)],
        [Forme.boite(0.026, 0.008, 0.065), c, Forme.placeSimple(0, 0.05, -0.065)],
        [Forme.cone(0.007, 0.028, 5), c === '#22222a' ? '#ff9a1f' : '#b98048', Forme.placeSimple(0, 0.076, 0.062, 1, 1, 1, Math.PI / 2)],
        [Forme.sphere(0.0052, 5, 4), c === '#22222a' ? '#ffb347' : '#111111', Forme.placeSimple(0.015, 0.083, 0.043)],
        [Forme.sphere(0.0052, 5, 4), c === '#22222a' ? '#ffb347' : '#111111', Forme.placeSimple(-0.015, 0.083, 0.043)],
        [Forme.cylindre(0.003, 0.003, 0.034, 4), '#a8763a', Forme.placeSimple(0.011, 0.014, 0.004)],
        [Forme.cylindre(0.003, 0.003, 0.034, 4), '#a8763a', Forme.placeSimple(-0.011, 0.014, 0.004)]
      ]),
      5,
      0.006
    ),
  ceMm = ceMg('#22222a'),
  ceMf = ceMg('#6b5138'),
  ceMa = s => Forme.enNombre(Forme.assembler([[Forme.boite(0.07, 0.006, 0.042), '#ffffff', Forme.placeSimple(s * 0.035, 0, -0.004)]]), 5),
  ceML = ceMa(1),
  ceMR = ceMa(-1);
const ceMo = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 10, 7), '#ffffff', Forme.placeSimple(0, 0, 0, 1, 0.42, 1.5)],
      [Forme.sphere(0.05, 8, 6), '#ffffff', Forme.placeSimple(0, 0.005, 0.15, 1, 0.6, 1.1)]
    ]),
    14,
    0.009
  ),
  ceFe = Forme.enNombre(Forme.assembler([[Forme.sphere(0.02, 5, 3), '#ffffff', Forme.placeSimple(0, 0, 0, 1, 0.18, 1.7)]]), 72);
const ceTe = Forme.enNombre(
  Forme.assembler([[Forme.sphere(0.3, 14, 5), '#5a3d26', Forme.placeSimple(0, 0, 0, 1, 0.035, 1)]]),
  26,
  new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false })
);
const ceLg = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.055, 0.07, 0.52, 8), '#ffffff', Forme.placeSimple(0, 0.05, 0, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.056, 0.056, 0.012, 8), '#e8cfa0', Forme.placeSimple(0, 0.05, 0.262, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.016, 0.022, 0.12, 5), '#ffffff', Forme.placeSimple(0.05, 0.1, 0.06, 1, 1, 1, 0.5)]
    ]),
    8,
    0.012
  ),
  ceLm = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.05, 7, 5), '#6fae3f', Forme.placeSimple(0, 0.098, 0.02, 1.05, 0.32, 2.6)],
      [Forme.sphere(0.035, 7, 5), '#83c24d', Forme.placeSimple(0.03, 0.09, -0.14, 1, 0.35, 1.5)]
    ]),
    8
  ),
  ceCh = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.009, 0.012, 0.036, 6), '#f6ecd6', Forme.placeSimple(0, 0.016, 0)],
      [new THREE.SphereGeometry(0.026, 9, 5, 0, TAU, 0, Math.PI / 2), '#ffffff', Forme.placeSimple(0, 0.03, 0, 1, 0.8, 1)]
    ]),
    64,
    0.006
  );
const cePf = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2, 3, 4, 5].map(i => [
        Forme.boite(0.012, 0.004, 0.06),
        i % 2 ? '#5fae3e' : '#4f9a36',
        MR(Math.cos((i * TAU) / 6) * 0.03, 0.008, Math.sin((i * TAU) / 6) * 0.03, 1, 1, 1, -0.25, Math.PI / 2 - (i * TAU) / 6)
      ])
    ),
    56
  ),
  cePt = Forme.enNombre(Forme.assembler([[Forme.cylindre(0.0045, 0.005, 0.12, 5), '#8fc26a', Forme.placeSimple(0, 0.06, 0)]]), 56),
  cePh = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 9, 6), '#ffffff', Forme.placeSimple(0, 0, 0, 1, 0.55, 1)],
      [Forme.sphere(0.014, 7, 5), '#ffffff', Forme.placeSimple(0, 0.009, 0, 1, 0.7, 1)]
    ]),
    56,
    0.005
  ),
  cePc = Forme.enNombre(
    new THREE.IcosahedronGeometry(0.036, 1),
    56,
    new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#8a94a0', transparent: true, opacity: 0.62, depthWrite: false })
  ),
  ceGr = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0022, 0.0022, 0.03, 3), '#8a7a5a', Forme.placeSimple(0, -0.012, 0)],
      [Forme.cone(0.017, 0.01, 7), '#ffffff', Forme.placeSimple(0, 0.008, 0, 1, 1, 1, Math.PI)],
      [Forme.sphere(0.004, 4, 3), '#5a4a32', Forme.placeSimple(0, -0.028, 0)]
    ]),
    48
  );
const ceRg = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.11, 10, 7), '#ffffff', Forme.placeSimple(0, 0.075, 0, 1.1, 0.85, 1.1)],
      [Forme.sphere(0.085, 9, 7), '#eaf3e0', Forme.placeSimple(0.1, 0.06, 0.03, 1, 0.85, 1)],
      [Forme.sphere(0.085, 9, 7), '#dfeccf', Forme.placeSimple(-0.09, 0.055, -0.04, 1, 0.85, 1)],
      [Forme.sphere(0.07, 9, 7), '#f2f8ea', Forme.placeSimple(-0.02, 0.06, 0.1, 1, 0.85, 1)],
      [Forme.cylindre(0.005, 0.007, 0.17, 4), '#8a6248', Forme.placeSimple(0.05, 0.13, -0.05, 1, 1, 1, 0.7)],
      [Forme.cylindre(0.005, 0.007, 0.15, 4), '#8a6248', Forme.placeSimple(-0.06, 0.13, 0.03, 1, 1, 1, -0.6)]
    ]),
    14,
    0.011
  ),
  ceRb = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.013, 6, 5), '#ffffff', Forme.placeSimple(0, 0, 0)],
      [Forme.sphere(0.009, 5, 4), '#ffffff', Forme.placeSimple(0.008, 0.007, 0.003)]
    ]),
    170
  );
const ceGm = (() => {
    const g = new THREE.Group(),
      geo = Forme.assembler([
        [Forme.sphere(0.05, 12, 9), '#ffffff', Forme.placeSimple(0, 0, 0)],
        [Forme.cone(0.044, 0.11, 12), '#ffffff', Forme.placeSimple(0, 0.066, 0)]
      ]),
      m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffd24a' })),
      h = new THREE.Mesh(geo, Forme.matiereDuContour(0.012)),
      z = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({ color: '#ffb81f', transparent: true, opacity: 0.7, depthWrite: false, depthFunc: THREE.GreaterDepth })
      );
    z.renderOrder = 998;
    z.scale.setScalar(1.15);
    g.add(m, h, z);
    g.visible = false;
    g.matrixAutoUpdate = false;
    scene.add(g);
    return g;
  })(),
  ceGs = glowSprite('#ffd76a');
const ceAll = [
  ceVg,
  ceGg,
  ceVL,
  ceVR,
  ceGL,
  ceGR,
  ceOs,
  ceBg,
  ceNg,
  ceBo,
  ceCr,
  ceWg,
  ceMm,
  ceMf,
  ceML,
  ceMR,
  ceMo,
  ceFe,
  ceTe,
  ceLg,
  ceLm,
  ceCh,
  cePf,
  cePt,
  cePh,
  cePc,
  ceGr,
  ceRg,
  ceRb
];
const ceMC = {
    eleph: '#a8a09a',
    sheep: '#efe6d8',
    deer: '#b87a45',
    stag: '#a5683a',
    wolf: '#7d8592',
    camel: '#cfa468',
    lapin: '#b9a183',
    renard: '#d9773a',
    proie: '#d8c8b4'
  },
  ceCo = {};
for (const k in ceMC) ceCo[k] = new THREE.Color(ceMC[k]);
const ceC = (...a) => a.map(c => new THREE.Color(c)),
  ceHC = ceC('#d98a2b', '#e8d3a8', '#c4452a', '#f0b04a'),
  ceFC = ceC('#d98a2b', '#c4572a', '#8fae4a', '#e3b23c'),
  [ceCw, ceCy, ceCn, ceCg, ceCr0, ceCb, ceCt, ceCm] = ceC(
    '#ffffff',
    '#ffcf1f',
    '#3c7a3a',
    '#7fae5a',
    '#d8433a',
    '#2f2340',
    '#8a5f3c',
    '#6d5a44'
  );
function ceFrame(rdt, now) {
  const G = cercleDeVie.on ? cercleDeVie.G : null;
  ceGm.visible = !!G;
  if (!G) ceGs.material.opacity = 0;
  for (const m of ceAll) m.count = 0;
  if (!cercleDeVie.on || relief.play) return;
  const vc = contemplation.vc,
    cv = Math.cos(0.8),
    see = p => p.dot(vc) > cv && !Regard.estCache(p),
    put = (m, c) => {
      const i = m.count;
      if (i >= m.instanceMatrix.count) return -1;
      m.setMatrixAt(i, _zM);
      if (c) m.setColorAt(i, c);
      m.count++;
      return i;
    },
    loc = (x, y, z, s, c, m, ry = 0, rx = 0) => {
      const i = m.count;
      if (i >= m.instanceMatrix.count) return;
      _zW.compose(_ka.set(x, y, z), _kq.setFromEuler(_ke.set(rx, ry, 0)), _kb.set(s, s, s));
      m.setMatrixAt(i, _zR.multiplyMatrices(_zM, _zW));
      if (c) m.setColorAt(i, c);
      m.count++;
    };
  for (const o of cercleDeVie.T)
    if (see(o.p)) {
      Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), Planete.rayonDuSol(o.p) + 0.012, (0.35 + 0.65 * clamp(o.k, 0, 1)) * o.v * 0.85);
      put(ceTe);
    }
  for (const c of betes.carcass) {
    if (!c.who || c.t < 60 || !see(c.p)) continue;
    const k = clamp((c.t - 60) / 70, 0, 1),
      z = (c.z || 1) * (c.who === 'sheep' ? 1.05 : c.who === 'wolf' ? 0.85 : 0.8);
    Dessin.repereEn(
      c.p,
      Dessin.tourDeFace(c.p, c.h),
      Planete.rayonDuSol(c.p) + 0.015 * k - 0.03 * (1 - k),
      z * (0.7 + 0.3 * k),
      0,
      0,
      0,
      0.35 + 0.65 * k
    );
    put(ceMo, ceCo[c.who] || ceCo.proie);
    for (let i = 0; i < 8; i++) {
      const a = i * 2.4 + (c.t % 1) * 0;
      loc(Math.cos(a) * 0.085, 0.042 - 0.012 * (i % 3), Math.sin(a) * 0.14, 1, ceFC[i % 4], ceFe, a, 0.2);
    }
  }
  for (const n of cercleDeVie.N) {
    if (!see(n.p)) continue;
    const k = clamp((n.t - 12) / 30, 0, 1);
    Dessin.repereEn(n.p, Dessin.tourDeFace(n.p, n.h), Planete.rayonDuSol(n.p) + 0.012 - 0.05 * k, 0.42 * (1 - 0.3 * k));
    put(ceMo, ceCo[n.who] || ceCo.lapin);
    for (const b of n.b) {
      Sphere.decaler(n.p, b.d, b.a, _ka);
      _kb.crossVectors(n.p, _ka).normalize();
      Dessin.repereEn(_kc.copy(_ka), _kb, Planete.rayonDuSol(_ka), 1.15);
      put(ceNg);
    }
  }
  const ois = (v, B, L, Rr, sc, i0) => {
    if (!see(v.p) && v.alt < 1) return;
    const fl = v.alt > 0.06 || v.st === 'desc',
      g = v.st === 'sol' || v.st === 'mange',
      eat = g && !(v.sp > 0),
      bat =
        (v.st === 'desc' && v.alt < 0.6) || (v.st === 'monte' && v.alt < 2)
          ? Math.sin(now * 9 + (v.id || 0)) * 0.55
          : -0.12 + 0.05 * Math.sin(now * 1.1 + (v.id || 0));
    Dessin.repereEn(
      v.p,
      Dessin.tourDeFace(v.p, v.h),
      gfHaut(v, v.alt) + (fl ? 0 : 0.002),
      sc,
      fl ? (v.st === 'desc' && v.alt > 0.5 ? 0.25 : 0) : eat ? 0.55 + 0.22 * Math.sin(now * 5 + (v.id || 0) * 2) : 0,
      fl ? 0.22 : 0
    );
    const i = put(B);
    if (i < 0) return;
    const sp = v.sp > 0 ? Math.min(1, v.sp * 3, (1.7 - v.sp) * 5) : 0;
    Dessin.aile(L, i, 1, fl ? -bat : sp > 0 ? 0.35 * sp + (1 - sp) * -1.25 : -1.25, 0.092, !fl && sp < 0.5);
    Dessin.aile(Rr, i, -1, fl ? -bat : sp > 0 ? 0.35 * sp + (1 - sp) * -1.25 : -1.25, 0.092, !fl && sp < 0.5);
    L.count = Rr.count = B.count;
  };
  for (const v of cercleDeVie.V) ois(v, ceVg, ceVL, ceVR, 2.3);
  const j = cercleDeVie.J;
  if (j) {
    ois(j, ceGg, ceGL, ceGR, 2.2);
    if (j.porte) {
      Dessin.repereEn(j.p, Dessin.tourDeFace(j.p, j.h), gfHaut(j, j.alt) + 0.02, 1.3);
      put(ceOs);
    }
    if (j.os) {
      Dessin.repereEn(j.os.p, _kc.copy(tgFixe(j.os.p)), j.os.y, 1.3, now * 9);
      put(ceOs);
    }
  }
  for (const d of cercleDeVie.D)
    if (!(d.by && ['boule'].includes(d.by.st) && d.by.k > 0.7) && see(d.p)) {
      Dessin.repereEn(d.p, _kc.set(0, 1, 0), Planete.rayonDuSol(d.p), 1.15);
      put(ceCr);
    }
  for (const b of cercleDeVie.B) {
    if (b.st === 'dort' || !see(b.p)) continue;
    const ro = b.st === 'roule',
      da = b.st === 'danse',
      g = Planete.rayonDuSol(b.p),
      bk = b.st === 'boule' ? b.k : ro || da ? 1 : b.st === 'enterre' ? b.k : 0;
    if (bk > 0.05) {
      _ka
        .copy(b.p)
        .addScaledVector(b.h, da ? 0 : 0.0062)
        .normalize();
      Dessin.repereEn(
        _kc.copy(_ka),
        b.h,
        Planete.rayonDuSol(_ka) + (b.st === 'enterre' ? -0.05 + 0.085 * b.k : 0.036),
        1.15 * (0.4 + 0.6 * bk),
        ro ? b.ro || 0 : 0
      );
      put(ceBo);
    }
    _kc.copy(b.h);
    if (ro) _kc.negate();
    Dessin.repereEn(
      b.p,
      _kc,
      g + b.y + (da ? 0.075 : 0),
      1.25,
      ro ? 0.75 : b.st === 'vole' ? -0.3 : 0,
      b.st === 'vole' ? 0.2 * Math.sin(now * 40) : 0,
      ro ? 0.12 * Math.sin(now * 9) : 0
    );
    put(ceBg);
  }
  for (const w of cercleDeVie.W)
    if (w.k > 0.05 && see(w.p)) {
      const t = w.tir && !w.pris;
      Dessin.repereEn(
        w.p,
        Dessin.tourDeFace(w.p, w.h),
        Planete.rayonDuSol(w.p) - 0.06 * (1 - w.k),
        1.05,
        0.35 * Math.sin(now * 1.4 + w.t),
        0,
        now * 0.3,
        t ? 1.3 + 0.5 * Math.abs(Math.sin(now * 5)) : 0.75 + 0.2 * Math.sin(now * 2)
      );
      put(ceWg);
    }
  for (const m of cercleDeVie.M) {
    if (!see(m.p)) continue;
    const fl = m.st === 'vole',
      t = m.tir > 0;
    Dessin.repereEn(
      m.p,
      Dessin.tourDeFace(m.p, m.h),
      m.y + (m.run ? Math.abs(Math.sin(now * 13)) * 0.015 : 0),
      1.5,
      fl
        ? 0.1
        : t
          ? 0.25 - 0.45 * Math.abs(Math.sin(now * 5))
          : m.ch > 0
            ? -0.4
            : m.st === 'baies'
              ? 0.3 * Math.max(0, Math.sin(now * 6))
              : m.run
                ? 0.15
                : -0.12,
      !fl && !m.run && m.st === 'sol' ? 0.3 * Math.sin(now * 0.9 + m.ph) : 0
    );
    const B = m.fe ? ceMf : ceMm;
    if (put(B) < 0) continue;
    const i = ceML.count++;
    ceMR.count = ceML.count;
    const a = fl ? Math.sin(now * 24 + m.id) * 0.9 : -1.2;
    Dessin.aile(ceML, i, 1, a, 0.055, !fl);
    Dessin.aile(ceMR, i, -1, a, 0.055, !fl);
    const c = m.fe ? ceCm : ceCb;
    ceML.setColorAt(i, c);
    ceMR.setColorAt(i, c);
  }
  for (const l of cercleDeVie.L) {
    if (!l.on || !see(l.p)) continue;
    const u = l.t / l.life,
      a = clamp(l.t / 1.2, 0, 1),
      f = clamp((u - 0.75) / 0.25, 0, 1);
    Dessin.repereEn(l.p, Dessin.tourDeFace(l.p, l.h), Planete.rayonDuSol(l.p) - 0.05 * f, l.s * a, 0, 0, 0, 1 - 0.55 * f);
    put(ceLg, _zc.copy(ceCt).lerp(ceCm, u));
    if (u > 0.18) {
      _zM.multiply(_lm.makeScale(1, clamp((u - 0.18) * 4, 0.05, 1), 1));
      put(ceLm);
    }
    Dessin.repereEn(l.p, Dessin.tourDeFace(l.p, l.h), Planete.rayonDuSol(l.p) - 0.05 * f, l.s);
    for (const [z, an, s, t0] of l.m) {
      const k = clamp((l.t - 45 - t0 * 150) / 14, 0, 1) * (1 - f) * (ecosysteme.si === 3 ? 0.35 : 1);
      if (k > 0.02) loc(Math.sin(an) * 0.062, 0.05 + Math.cos(an) * 0.052, z, s * k * 1.25, ceHC[(z * 40) & 3], ceCh);
    }
  }
  for (const o of cercleDeVie.P) {
    if (o.k < 0.03 || !see(o.p)) continue;
    const h = o.st === 'ros' ? 0 : o.st === 'fl' ? clamp(o.t / 4, 0, 1) * 0.8 : 1,
      bd = 0.1 * leVent * Math.sin(now * 2 + o.ph) + czGustAt(o.p) * 0.35,
      nu = o.st === 'fl' ? (Horloge.faitNuit(o.p) ? 0.55 : 1) : 0.5;
    orages.vitesse(o.p, _v5);
    Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), Planete.rayonDuSol(o.p), 1.35 * o.sc * (0.3 + 0.7 * o.k));
    put(cePf);
    if (!h) continue;
    Dessin.repereEn(o.p, _v5, Planete.rayonDuSol(o.p), 1.35 * o.sc, bd, 0, 0, h);
    put(cePt);
    Dessin.repereEn(o.p, _v5, Planete.rayonDuSol(o.p), 1.35 * o.sc, bd);
    if (o.st === 'cl') loc(0, 0.125 * h, 0, 1, null, cePc);
    else loc(0, 0.122 * h, 0, o.st === 'nu' ? 0.4 : nu * 1.55, o.st === 'fl' ? ceCy : ceCg, cePh);
  }
  for (const g of cercleDeVie.S)
    if (see(g.p)) {
      Dessin.repereEn(
        g.p,
        _kc.set(0, 1, 0),
        gfHaut(g, g.y),
        1.35,
        0.3 * Math.sin(now * 1.7 + g.ph),
        0.3 * Math.cos(now * 1.3 + g.ph),
        now * 0.6 + g.ph
      );
      put(ceGr);
    }
  for (const r of cercleDeVie.R) {
    if (!see(r.p)) continue;
    const hv = ecosysteme.si === 3 ? 0.5 : 0,
      ot = ecosysteme.aut * (ecosysteme.si === 2 ? 1 : 0.3);
    Dessin.repereEn(
      r.p,
      Dessin.tourDeFace(r.p, r.h),
      Planete.rayonDuSol(r.p),
      1.5 * r.sc * r.k,
      0.02 * leVent * Math.sin(now * 1.5 + r.ag),
      0,
      0,
      1 - 0.15 * hv
    );
    put(
      ceRg,
      _zc
        .copy(ceCn)
        .lerp(ceCr0, ot * 0.45)
        .lerp(ceCw, ecosysteme.snow * 0.75)
    );
    const n = Math.round((r.fl > 0.1 ? r.fl : r.b) * 12),
      bl = r.fl > 0.1;
    for (let i = 0; i < n; i++) {
      const [a, e] = r.m[i],
        q = 0.118;
      loc(
        Math.cos(a) * Math.cos(e) * q * 1.12,
        0.075 + Math.sin(e) * q * 0.86,
        Math.sin(a) * Math.cos(e) * q * 1.12,
        bl ? 1.1 : 1.25,
        bl
          ? ceCw
          : _zc
              .copy(ceCg)
              .lerp(ceCr0, clamp(r.mu * 2, 0, 1))
              .lerp(ceCb, clamp(r.mu * 2 - 1, 0, 1)),
        ceRb
      );
    }
  }
  for (const m of ceAll)
    if (m.count) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  if (G) {
    G.y += ((G.ty || G.y) - G.y) * Math.min(1, rdt * 7);
    const ug = G.st === 'sol';
    Dessin.repereEn(
      G.p,
      Dessin.tourDeFace(G.p, G.h),
      G.y + 0.05,
      (ug ? 0.75 : 1.15) * (1 + 0.08 * Math.sin(now * 4)),
      0,
      0.12 * Math.sin(now * 2.3),
      now
    );
    ceGm.matrix.copy(_zM);
    ceGm.matrixWorldNeedsUpdate = true;
    ceGs.position.copy(G.p).multiplyScalar(G.y + 0.08);
    ceGs.scale.setScalar(1.15 + 0.12 * Math.sin(now * 3));
    ceGs.material.opacity = 0.5;
    if (Math.random() < rdt * 2) lancerParticule(0, ceGs.position.clone(), G.p, 0, 0.4, 1.1, 0.03, '#ffe08a', -0.1);
  }
}
const _kq = new THREE.Quaternion(),
  _ke = new THREE.Euler();
/* --- le schéma --- */
const CEF = ['lum', 'broute', 'chasse', 'mort', 'mortp', 'crotte', 'recycle', 'feuille', 'humus', 'nourrit'];
const CEB = {
  plantes: [122, 34, 96, 38, 'Plantes'],
  herbi: [246, 62, 88, 38, 'Herbivores'],
  pred: [246, 124, 88, 38, 'Prédateurs'],
  restes: [152, 152, 78, 36, 'Restes'],
  decomp: [14, 128, 104, 38, 'Recycleurs'],
  sol: [14, 66, 84, 38, 'Sol nourri']
};
const CEA = [
  ['lum', 60, 26, 96, 22, 126, 36],
  ['broute', 218, 46, 240, 44, 262, 62],
  ['chasse', 300, 100, 306, 112, 300, 124],
  ['mort', 256, 100, 232, 126, 208, 152],
  ['mortp', 252, 162, 244, 174, 230, 172],
  ['crotte', 246, 88, 170, 104, 118, 138],
  ['recycle', 152, 174, 134, 178, 112, 166],
  ['feuille', 146, 72, 126, 108, 96, 128],
  ['humus', 52, 128, 48, 116, 50, 104],
  ['nourrit', 86, 66, 102, 48, 122, 54]
];

function ceDraw(now) {
  const cv = $('cycC'),
    dpr = Math.min(2, devicePixelRatio || 1),
    W = cv.clientWidth,
    k = W / 340;
  if (!W || !cercleDeVie.on) return;
  if (cv.width !== Math.round(W * dpr)) {
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(226 * k * dpr);
  }
  const x = cv.getContext('2d');
  x.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
  x.clearRect(0, 0, 340, 226);
  const N = cercleDeLaVie.comptes(),
    G = cercleDeVie.G;
  x.lineCap = 'round';
  x.save();
  x.translate(40, 30);
  x.strokeStyle = '#e0981a';
  x.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + now * 0.15;
    x.beginPath();
    x.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
    x.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
    x.stroke();
  }
  x.fillStyle = '#ffcf4a';
  x.beginPath();
  x.arc(0, 0, 11, 0, TAU);
  x.fill();
  x.lineWidth = 1.3;
  x.stroke();
  x.restore();
  for (const [f, ax, ay, bx, by, cx, cy] of CEA) {
    const w = clamp(Math.sqrt(cercleDeVie.fx[f] || 0) * 4.6, 0, 6),
      c = f === 'lum' ? '#d08a12' : '#3f7d3a';
    x.beginPath();
    x.moveTo(ax, ay);
    x.quadraticCurveTo(bx, by, cx, cy);
    x.strokeStyle = '#dde3d2';
    x.lineWidth = 1.2;
    x.setLineDash([]);
    x.stroke();
    if (w < 0.3) continue;
    x.strokeStyle = c;
    x.lineWidth = Math.max(1, w);
    x.setLineDash([0.1, 7 + w]);
    x.lineDashOffset = -(now * 20) % (7.1 + w);
    x.stroke();
    x.setLineDash([]);
    const an = Math.atan2(cy - by, cx - bx),
      z = 4.5 + w * 0.5;
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx - z * Math.cos(an - 0.5), cy - z * Math.sin(an - 0.5));
    x.lineTo(cx - z * Math.cos(an + 0.5), cy - z * Math.sin(an + 0.5));
    x.fill();
  }
  for (const n in CEB) {
    const [a, b, w, h, t] = CEB[n],
      on = G && G.res === n,
      r = 11,
      q = new Path2D();
    q.moveTo(a + r, b);
    q.arcTo(a + w, b, a + w, b + h, r);
    q.arcTo(a + w, b + h, a, b + h, r);
    q.arcTo(a, b + h, a, b, r);
    q.arcTo(a, b, a + w, b, r);
    q.closePath();
    x.fillStyle = '#ffffff';
    x.fill(q);
    x.save();
    x.clip(q);
    const lv = clamp(N[n][0] / N[n][1], 0.04, 1) * h;
    x.fillStyle = n === 'sol' || n === 'restes' ? '#e6d2b5' : n === 'pred' ? '#f6cfc0' : '#cfe8bd';
    x.fillRect(a, b + h - lv, w, lv);
    x.restore();
    x.strokeStyle = on ? '#b36a00' : '#8a9a78';
    x.lineWidth = on ? 3 : 1.3;
    x.stroke(q);
    x.fillStyle = '#26301f';
    x.textAlign = 'center';
    x.font = '600 12.5px Georgia, serif';
    x.fillText(t, a + w / 2, b + h / 2 - 1);
    x.font = '11px Georgia, serif';
    x.fillText(N[n][0], a + w / 2, b + h / 2 + 12);
    if (on) {
      x.fillStyle = '#ffc42e';
      x.beginPath();
      x.arc(a + w - 4, b + 2 + Math.sin(now * 3), 5.5, 0, TAU);
      x.fill();
      x.strokeStyle = '#8a5200';
      x.lineWidth = 1.2;
      x.stroke();
    }
  }
  x.fillStyle = '#46523a';
  x.textAlign = 'center';
  x.font = 'italic 12px Georgia, serif';
  x.fillText(
    cercleDeVie.tours
      ? `Tout se transmet · ${cercleDeVie.tours} cercle${cercleDeVie.tours > 1 ? 's' : ''} accompli${cercleDeVie.tours > 1 ? 's' : ''}`
      : 'Tout se transmet, rien ne se perd',
    170,
    214
  );
}
function ceShow(v) {
  eauDuMonde.montrer(v);
  cercleDeVie.show = v ? 1 : 0;
  $('czpDgV').textContent = 'caché';
  $('czpDg').setAttribute('aria-pressed', 'false');
  $('czpVg').setAttribute('aria-pressed', v ? 'true' : 'false');
  $('czpVgV').textContent = v ? 'visible' : 'caché';
  $('cyc').setAttribute('aria-label', 'Le cercle de la vie');
}
/* --- balade, étiquettes, carnet --- */
function cePOI(L) {
  if (!cercleDeVie.on || relief.play) return;
  const v = [...betes.flock, ...contemplation.walkers, ...betes.wolves].find(e => e.adieu > 0);
  if (v) L.push({ k: 'adieu', p: v.p, d: 13.8, w: 14 });
  const s = cercleDeVie.V.find(v => v.st === 'sol');
  if (s) L.push({ k: 'vautour', p: s.p, d: 13.6, w: 7 });
  const j = cercleDeVie.J;
  if (j && ['monte', 'bas', 'mange'].includes(j.st)) L.push({ k: 'gypaete', p: j.ro, d: 14, w: 7 });
  const b = cercleDeVie.B.find(b => b.st === 'roule' || b.st === 'danse');
  if (b) L.push({ k: 'bousier', p: b.p, d: 12, w: 4 });
  const m = cercleDeVie.M.find(m => m.w || m.st === 'baies');
  if (m) L.push({ k: 'merle', p: m.p, d: 12.2, w: 4 });
  const o = cercleDeVie.T.find(o => o.n > 4 && o.k > 0.4);
  if (o) L.push({ k: 'humus', p: o.p, d: 12.6, w: 3 });
  const l = cercleDeVie.L.find(l => l.e);
  if (l) L.push({ k: 'tronc', p: l.p, d: 12.6, w: 2.6 });
  if (cercleDeVie.S.length > 3) L.push({ k: 'pissenlit', p: cercleDeVie.S[0].p, d: 12.6, w: 5 });
  const w = betes.wolves.find(w => w.pup);
  if (w) L.push({ k: 'louveteau', p: w.p, d: 13.4, w: 3 });
  const f = contemplation.walkers.find(e => e.fa);
  if (f) L.push({ k: 'deer', p: f.p, d: 13.6, w: 3 });
}
function ceLook(L) {
  if (relief.play) return;
  const G = cercleDeVie.G;
  if (G) L.push({ k: 'vie', p: G.p, t: G.t });
  for (const e of [...betes.flock, ...contemplation.walkers]) {
    if (e.adieu > 0)
      L.push({
        k: 'adieu',
        p: e.p,
        t: `${ceNom[ceKind(e)][0].toUpperCase() + ceNom[ceKind(e)].slice(1)} s’endort, entourée des siens`.replace(
          /^(Un [^,]*), entourée/,
          '$1, entouré'
        )
      });
    else if (e.veil && e.veil.ok)
      L.push({ k: ceKind(e) === 'sheep' ? 'sheep' : 'deer', p: e.p, t: 'Il reste un moment auprès d’un ancien' });
    else if (e.ag !== undefined && e.vieillirEtPartir() && ceKind(e) !== 'peng')
      L.push({
        k: e.kind || 'sheep',
        p: e.p,
        t: e.kind
          ? e.stag
            ? 'Un très vieux cerf, qui a vu bien des hivers'
            : e.kind === 'camel'
              ? 'Un vieux dromadaire'
              : 'Une vieille biche, prudente'
          : 'Une vieille brebis, qui connaît tous les prés'
      });
  }
  for (const w of betes.wolves)
    if (w.adieu > 0 || w.pup || w.vieillirEtPartir())
      L.push({
        k: 'wolf',
        p: w.p,
        t:
          w.adieu > 0
            ? 'Le vieux loup s’endort parmi les siens'
            : w.pup
              ? 'Un louveteau apprend, dans les pas du chef'
              : 'Un vieux loup au museau blanchi'
      });
  for (const c of betes.carcass)
    if (c.who) L.push({ k: 'carcass', p: c.p, t: c.t > 60 ? `Ici dort ${ceNom[c.who]}` : 'Il ne reste que des os blancs' });
  for (const n of cercleDeVie.N) L.push({ k: 'necro', p: n.p, t: 'Deux nécrophores rendent une petite vie à la terre' });
  for (const v of cercleDeVie.V)
    L.push({
      k: 'vautour',
      p: v.p,
      t:
        v.st === 'sol'
          ? v.sp > 0
            ? 'Le vautour ouvre ses ailes : c’est mon tour'
            : 'Un vautour fait le ménage'
          : v.st === 'desc'
            ? v.vu
              ? 'Il a vu l’autre descendre : il descend aussi'
              : 'Un vautour a repéré quelque chose'
            : v.st === 'gite'
              ? 'Un vautour dort sur sa corniche'
              : 'Un vautour plane sans un battement'
    });
  const j = cercleDeVie.J;
  if (j)
    L.push({
      k: 'gypaete',
      p: j.p,
      t:
        j.st === 'monte'
          ? 'Le gypaète monte, un os dans les serres'
          : j.st === 'bas'
            ? 'L’os tombe, le gypaète le suit'
            : j.st === 'mange'
              ? 'Le gypaète avale la moelle'
              : 'Un gypaète barbu, le dernier convive'
    });
  for (const b of cercleDeVie.B)
    if (b.st !== 'dort')
      L.push({
        k: 'bousier',
        p: b.p,
        t:
          b.st === 'danse'
            ? 'Il danse sur sa boule pour lire le ciel'
            : b.st === 'roule'
              ? b.nu
                ? 'Un bousier suit la Voie lactée'
                : 'Un bousier roule sa boule, tout droit'
              : b.st === 'enterre'
                ? 'La boule disparaît sous l’herbe'
                : b.st === 'boule'
                  ? 'Un bousier façonne sa boule'
                  : 'Un bousier'
      });
  for (const m of cercleDeVie.M)
    L.push({
      k: 'merle',
      p: m.p,
      t:
        m.tir > 0
          ? 'Le merle tire. Le ver aussi'
          : m.ch > 0
            ? 'Un merle chante la fin du jour'
            : m.st === 'baies'
              ? 'Un merle picore les mûres. Il sèmera plus loin'
              : m.st === 'sol'
                ? 'Le merle penche la tête : il écoute la terre'
                : m.fe
                  ? 'Une merlette, toute brune'
                  : 'Un merle au bec d’or'
    });
  for (const w of cercleDeVie.W) if (w.k > 0.5) L.push({ k: 'ver', p: w.p, t: 'Un ver de terre prend la pluie' });
  for (const l of cercleDeVie.L)
    if (l.on) L.push({ k: 'tronc', p: l.p, t: l.e ? 'Un tronc couché nourrit tout un petit monde' : 'Un arbre vient de tomber' });
  for (const o of cercleDeVie.P)
    if (o.k > 0.5)
      L.push({
        k: 'pissenlit',
        p: o.p,
        t:
          o.st === 'cl'
            ? 'Un pissenlit attend le vent'
            : o.st === 'nu'
              ? 'Toutes ses graines sont parties'
              : o.st === 'fl'
                ? 'Un pissenlit ouvert comme un soleil'
                : 'Un pissenlit, encore à ras de terre'
      });
  for (const r of cercleDeVie.R)
    L.push({
      k: 'ronce',
      p: r.p,
      t:
        r.k < 0.5
          ? 'Une jeune ronce, semée par un gourmand'
          : r.fl > 0.3
            ? 'La ronce est en fleurs'
            : r.b > 0.2
              ? r.mu > 0.8
                ? 'Des mûres bien noires'
                : 'Les mûres rougissent'
              : 'Une ronce'
    });
  for (const o of cercleDeVie.T)
    if (o.n > 1)
      L.push({
        k: 'humus',
        p: o.p,
        t: ceNom[o.who]
          ? `Ici dormait ${ceNom[o.who]}. Les fleurs y sont plus hautes`
          : 'Une terre bien nourrie : les fleurs y sont plus hautes'
      });
  for (const t of arbres)
    if (t.nee && !t.dead) L.push({ k: 'arbrene', p: t.p, t: `Cet arbre est né là où dormait ${ceNom[t.nee] || 'une vie'}` });
}
function ceCtx(C, vc) {
  if (!cercleDeVie.on) return;
  const n = (L, a) => L.some(x => x.p.dot(vc) > Math.cos(a));
  Object.assign(C, {
    vautour: n(cercleDeVie.V, 0.35),
    gypaete: !!cercleDeVie.J && n([cercleDeVie.J], 0.35),
    bousier: n(
      cercleDeVie.B.filter(b => b.st !== 'dort' && b.st !== 'repos'),
      0.2
    ),
    necro: n(cercleDeVie.N, 0.22),
    merle: n(cercleDeVie.M, 0.25),
    ver: n(
      cercleDeVie.W.filter(w => w.k > 0.6),
      0.2
    ),
    pissenlit: n(
      cercleDeVie.P.filter(o => o.st === 'fl' || o.st === 'cl'),
      0.2
    ),
    ronce: n(
      cercleDeVie.R.filter(r => r.k > 0.5),
      0.25
    )
  });
}
