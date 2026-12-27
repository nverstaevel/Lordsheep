/* ================= v115 : les liens =================
   Chaque année a son climat, et tout s'enchaîne : la pluie fait l'herbe, l'herbe les faons, les faons les loups, les loups la peur, et la peur laisse pousser les arbres. La planète s'en souvient d'une visite à l'autre. */
class LiensDuMonde extends Systeme {
  on = 0;
  t = 0;
  ap = 0;
  bT = 20;
  gT = 0;
  pT = 0;
  yr = null;
  dit = {};

  constructor() {
    super('LKD');
  }

  recommencer() {
    this.on = 0;
    this.ap = 0;
    this.t = 0;
    this.dit = {};
  }

  vivre(dt) {
    if (!memoireDePlanete.on || relief.play || !vieDesPlantes.on) return;
    this.t += dt;
    if (!this.ap) {
      if (this.t > 0.2) this.appliquer();
      return;
    }
    const E = equilibreDuMonde();
    if (!E) {
      this.ap = 0;
      return;
    }
    /* les jeunes arbres : les cerfs y viennent, sauf là où rôde la meute */
    if ((this.bT -= dt) <= 0) {
      this.bT = rnd(14, 26) * clamp(8 / Math.max(3, cerfsVivants().length), 0.7, 2);
      const L = cerfsVivants().filter(
        e =>
          !e.fa &&
          !e.moving &&
          !e.duel &&
          !e.z3 &&
          !(e.run > 0) &&
          !(e.al > 0) &&
          !Horloge.faitNuit(e.p) &&
          e.st === 'graze' &&
          !lkPeur(e.p)
      );
      const e = pick(L),
        s = e && Sphere.plusProche(arbres, e.p, 0.34, t => t.sap && !t.dead && t.amt < 0.75 && !lkPeur(t.p) && e.ok(t.p));
      if (s) {
        e.tg = Sphere.decalerVers(s.p, e.p, 0.022, new V3());
        e.st = 'walk';
        e.t = 45;
        e.broute = s;
      } else if (e) {
        /* loin des yeux, la même chose arrive */ const x = Sphere.plusProche(
          arbres,
          e.p,
          1.1,
          t => t.sap && !t.dead && t.amt < 0.75 && !lkPeur(t.p) && t.p.dot(contemplation.vc) < 0.6
        );
        if (x && Math.random() < 0.5) {
          x.dead = true;
          vieDesPlantes.st.browse++;
        }
      }
    }
    for (const e of contemplation.walkers) {
      const s = e.broute;
      if (!s || s.dead) continue;
      if (e.run > 0 || e.al > 0 || s.amt > 0.9) {
        e.broute = null;
        continue;
      }
      if (Sphere.distance(e.p, s.p) < 0.034 && !e.moving) {
        Animal.orienter(e, s.p, Math.min(1, dt * 4));
        e.st = 'graze';
        e.t = Math.max(e.t, 1);
        if ((e.brT = (e.brT || 0) + dt) > 3.5) {
          e.brT = 0;
          e.broute = null;
          s.dead = true;
          vieDesPlantes.st.browse++;
          lancerGerbe(0, s.p, ['#6cc24a', '#9be07a'], 6, 0.3, 0.6, 0.6, 0.04, 2);
          contemplation.evenement('browse', s.p);
          Carnet.remarquer('browse', s.p);
        }
      }
    }
    if (ecosysteme.si === 0 && E.c > 0.35 && (this.pT -= dt) <= 0 && ecosysteme.f > 0.2 && ecosysteme.f < 0.85) {
      this.pT = rnd(5, 9);
      const g = pick(herbes.filter(g => g.amount > 0.3 && !(g.bloom > 0) && !Planete.estDesert(g.p)));
      if (g) {
        g.bloom = 45;
        lancerGerbe(0, g.p, ['#ffc4dc', '#ffffff', '#ffe58a'], 5, 0.3, 0.7, 1.4, 0.035, -0.1);
        contemplation.evenement('grandprintemps', g.p);
        Carnet.remarquer('grandprintemps', g.p);
      }
    }
    /* l'année à glands : les chênes donnent tout, d'un coup, tous ensemble */
    if (E.g && ecosysteme.si === 2 && ecosysteme.f > 0.15 && ecosysteme.f < 0.85 && (this.gT -= dt) <= 0) {
      this.gT = rnd(1.6, 3.4);
      const v = arbres.filter(t => !t.sap && !t.dead && t.amt > 1.4 && !Planete.estPolaire(t.p) && !Planete.estDesert(t.p)),
        pr = v.filter(t => t.p.dot(contemplation.vc) > 0.92),
        t = pick(pr.length && Math.random() < 0.7 ? pr : v);
      if (t) {
        const h = Planete.rayonDuSol(t.p) + Dessin.cime(t) * 0.75;
        for (let i = 0; i < 4; i++) {
          const q = Sphere.decaler(t.p, rnd(0.008, 0.028), rnd(0, TAU), new V3());
          lancerParticule(0, q.clone().multiplyScalar(h), q, 0.05, 0, 1.3, 0.035, Math.random() < 0.3 ? '#7a9a3a' : '#9a6a34');
        }
        if (vieDesPlantes.nuts.length < 14 && Math.random() < 0.3) {
          const q = Sphere.autourDe(t.p, 0.07, Planete.estLibrePourPousser, 10);
          if (q) vieDesPlantes.nuts.push({ p: q, t: 0, w: rnd(2, 30) });
        }
        if (Math.random() < 0.25) {
          contemplation.evenement('glandee', t.p);
          Carnet.remarquer('glandee', t.p);
        }
      }
    }
    if ((this.sT = (this.sT || 0) - dt) <= 0) {
      this.sT = 6;
      lkMeuteVa(E);
      for (const t of arbres) if (t.sap) t.jeu = 1;
      const s = arbres.find(t => t.jeu && !t.dead && t.age < 0.66 && t.amt > 0.6 && lkPeur(t.p) && t.p.dot(contemplation.vc) > 0.93);
      if (s && Math.random() < 0.12) {
        contemplation.evenement('lkpeur', s.p);
        Carnet.remarquer('lkpeur', s.p);
      }
      /* la sécheresse prend les plus jeunes, loin de l'eau */
      if (E.c < -0.4 && ecosysteme.si === 1 && ecosysteme.f > 0.4) {
        const t = pick(arbres.filter(t => t.sap && !t.dead && t.amt < 0.5 && !(t.wet > 0) && !Planete.estMouille(t.p, 0.05)));
        if (t && Math.random() < 0.3) {
          t.dead = true;
          lancerGerbe(0, t.p, ['#b98a45', '#d8b36a'], 4, 0.2, 0.5, 0.9, 0.035, 1);
        }
      }
    }
  }

  raconter(L) {
    if (!this.on) return;
    const E = equilibreDuMonde();
    if (!E) return;
    for (const e of contemplation.walkers)
      if (e.broute) {
        if (e.broute.dead || e.st === 'rest' || Sphere.distance(e.p, e.broute.p) > 0.45) e.broute = null;
        else L.push({ k: 'deer', p: e.p, o: e, t: 'Un cerf a trouvé un jeune arbre. Ce sera vite fait' });
      }
    if (pousseesDeLAnnee())
      for (const t of arbres)
        if (t.sap && !t.dead && t.p.dot(contemplation.vc) > 0.9)
          L.push({
            k: 'arbrisseau',
            p: t.p,
            o: t,
            t: lkPeur(t.p)
              ? 'Un jeune arbre pousse en paix : les cerfs n’osent pas venir si près des loups'
              : 'Un jeune arbre. S’il échappe aux cerfs, il sera grand'
          });
  }

  toucher() {
    return false;
  }

  centre() {
    const E = this.on && equilibreDuMonde();
    return E ? E.c : 0;
  }

  /* ce que l'année raconte, avec sa cause */
  raconterLk(E, a, muet) {
    const n = E.h.length,
      y = E.h[n - 1],
      x = E.h[n - 2];
    if (!x) return;
    const L = [];
    if (y.D > x.D && y.c > 0.2) L.push(['🦌', 'La pluie a fait l’herbe, l’herbe a fait des faons : les cerfs sont plus nombreux.']);
    else if (y.D < x.D && y.W >= 4) L.push(['🦌', 'La meute est grande. Les cerfs sont moins nombreux, et ne s’attardent nulle part.']);
    else if (y.D < x.D && y.c < -0.2) L.push(['🦌', 'L’herbe a manqué : peu de faons cette année.']);
    if (y.W > x.W && y.D >= 8) L.push(['🐺', 'Là où vivent beaucoup de cerfs, les loups s’installent.']);
    else if (y.W < x.W && y.D <= 6) L.push(['🐺', 'Trop peu de cerfs pour toute la meute : un loup est parti chercher ailleurs.']);
    if (y.J > x.J + 2 && y.W >= 3)
      L.push([
        '🌳',
        x.g
          ? 'Les glands de l’automne passé ont levé. Les loups veillent sans le savoir sur les jeunes arbres.'
          : 'Les cerfs craignent les loups, et les jeunes arbres en profitent.'
      ]);
    else if (y.J < x.J - 2 && y.D >= 8) L.push(['🌱', 'Beaucoup de cerfs, peu de jeunes arbres : ils sont croqués avant de grandir.']);
    else if (y.J < x.J - 2 && y.c < -0.3) L.push(['🌱', 'La sécheresse a eu raison des plus jeunes pousses.']);
    if (y.L > x.L + 7) L.push(['🐇', 'L’année des lapins. Les renards ne s’en plaindront pas.']);
    if (!L.length || (muet && Math.random() < 0.5)) return;
    const l = L.sort((p, q) => (this.dit[p[1]] || 0) - (this.dit[q[1]] || 0))[0];
    this.dit[l[1]] = a;
    memoireDePlanete.noter(l[0], l[1]);
    memoireDePlanete.m.J[memoireDePlanete.m.J.length - 1].s = 3;
    if (!muet && contemplation.noteQ.length < 3) contemplation.noteQ.push(l[0] + ' ' + l[1]);
  }

  /* l'année tourne ; "muet" : pendant notre absence */
  passerAnnee(muet) {
    const E = equilibreDuMonde(),
      a = memoireDePlanete.m.an;
    if (!E) return;
    if (muet || !this.on) lkCompte(E);
    else {
      E.D = cerfsVivants().length;
      E.W = loupsVivants().length;
      E.J = pousseesDeLAnnee();
      E.L = lapins.length;
    }
    lkNote(E, a);
    this.raconterLk(E, a, muet);
    lkCiel(E);
    if (!muet) {
      this.gT = this.pT = 0;
      if (E.c < -0.45) contemplation.noteQ.push('☀️ L’année sera sèche');
      else if (E.c > 0.5) contemplation.noteQ.push('🌧️ L’année sera généreuse en pluie');
    }
  }

  /* au premier souffle : la planète telle qu'on l'avait laissée, ou telle qu'elle est devenue */
  appliquer() {
    const m = memoireDePlanete.m;
    if (!m) return;
    let E = m.E;
    const D = cerfsVivants();
    this.ap = 1;
    this.on = 1;
    if (!E || !Array.isArray(E.h)) {
      E = m.E = { c: 0, c0: 0, an: 1, g: 0, ga: 0, D: D.length, W: loupsVivants().length, J: pousseesDeLAnnee(), L: lapins.length, h: [] };
      lkCiel(E);
      memoireDePlanete.sale = 1;
      return;
    }
    const meres = D.filter(e => !e.stag);
    for (let i = D.length; i < Math.round(E.D) && meres.length; i++) lkCerf(pick(meres));
    for (let i = D.length, k = 0; i > Math.round(E.D) && k < 20; k++) {
      const e = pick(meres),
        j = contemplation.walkers.indexOf(e);
      if (j >= 0) {
        contemplation.walkers.splice(j, 1);
        i--;
      }
    }
    for (let i = betes.wolves.length; i < Math.round(E.W); i++) lkLoup(0);
    for (let i = betes.wolves.length; i > Math.max(2, Math.round(E.W)); i--) betes.wolves.pop();
    if (MEI.wolf) MEI.wolf.cap = betes.wolves.length;
    for (let i = pousseesDeLAnnee(), k = 0; i < E.J && k < 90; k++) {
      const t = pick(arbres),
        q = t && Sphere.autourDe(t.p, 0.06, Planete.estLibrePourPousser, 8);
      if (q && arbres.length < MAXT) {
        const am = rnd(0.2, 2.2);
        ajouterRessource(arbres, MAXT, q, am);
        const s = arbres[arbres.length - 1];
        s.sap = am < 1;
        s.jeu = 1;
        s.age = am * 0.2;
        i++;
      }
    }
  }
}
const liensDuMonde = new LiensDuMonde();
const equilibreDuMonde = () => memoireDePlanete.m && memoireDePlanete.m.E;
const cerfsVivants = () => contemplation.walkers.filter(e => e.kind === 'deer' && !e.adieu),
  loupsVivants = () => betes.wolves.filter(w => !w.adieu),
  pousseesDeLAnnee = () => arbres.filter(t => !t.dead && (t.sap || (t.jeu && (t.age || 0) < 0.66))).length;
const lkPlafond = () => clamp(Math.round(9 + 3 * liensDuMonde.centre() - (betes.wolves.length - 3) * 0.7), 6, 13),
  lkMeute = () => {
    const n = cerfsVivants().length;
    return n >= 9 ? 5 : n >= 6 ? 4 : 3;
  };
/* le temps qu'il fera cette année : il ressemble un peu à l'an passé, et surprend parfois */
function lkCiel(E) {
  const u = (Math.random() + Math.random() + Math.random()) / 1.5 - 1;
  E.c = +lcAnnee(E.c, u, E.an).toFixed(2);
  E.g = E.c0 > 0.1 && E.an - (E.ga || -9) >= 3 && Math.random() < 0.6 ? 1 : 0;
  if (E.g) E.ga = E.an;
  E.c0 = E.c;
  E.an++;
}
/* une année qu'on n'a pas vue : les mêmes liens, en quelques nombres */
function lkCompte(E) {
  const D = E.D;
  E.D = clamp(D + 0.5 * D * (1 + 0.7 * E.c) * (1 - D / 14.5) - 0.078 * E.W * D + rnd(-0.4, 0.4), 4, 13);
  E.W = clamp(E.W + (D - 7.6) * 0.3 + rnd(-0.2, 0.2), 2, 5);
  E.J = clamp(E.J * 0.62 + (E.g ? 9 : 3.6) * (1 + 0.5 * E.c) - Math.max(0, E.D - E.W * 1.7 - 1) * 0.8, 0, 26);
  E.L = clamp(E.L * 0.5 + 14 + 8 * E.c + rnd(-3, 3), 6, 40);
}
function lkNote(E, a) {
  E.h.push({ a, c: E.c, D: Math.round(E.D), W: Math.round(E.W), J: Math.round(E.J), L: Math.round(E.L), g: E.g });
  if (E.h.length > 40) E.h.shift();
  memoireDePlanete.sale = 1;
}

function lkCerf(m) {
  const q =
    Sphere.placeLibre(
      m.p,
      0.08,
      m.ok,
      cerfsVivants().map(x => x.p),
      0.045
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
      t: rnd(1, 5),
      sc: rnd(1.32, 1.48),
      stag: false,
      id: 40 + contemplation.walkers.length,
      ph: rnd(0, 9)
    })
  );
}
function lkLoup(loin) {
  const P = betes.pack;
  if (!P || betes.wolves.length >= 6) return null;
  const q = loin
    ? Sphere.autourDe(
        P.home,
        0.5,
        q => Planete.convientAuxCerfs(q) && q.dot(contemplation.vc) < 0.55 && Sphere.distance(q, P.home) > 0.22,
        80
      )
    : Sphere.autourDe(P.home, 0.07, Planete.convientAuxCerfs, 40);
  if (!q) return null;
  const w = new LoupSauvage({ p: q.clone(), head: Sphere.capAuHasard(q), id: betes.wolves.length, ph: rnd(0, 9), sc: rnd(0.95, 1) });
  betes.wolves.push(w);
  return w;
}

const lkPeur = p => {
  const P = betes.pack;
  return (
    !!P &&
    betes.wolves.length > 2 &&
    (P.home.dot(p) > Math.cos(0.2 + 0.04 * betes.wolves.length) || betes.wolves.some(w => w.p.dot(p) > Math.cos(0.16)))
  );
};
/* la meute s'agrandit ou se défait, toujours hors de vue */
function lkMeuteVa(E) {
  const P = betes.pack,
    W = betes.wolves;
  if (!P || P.st !== 'rest' || E.va === memoireDePlanete.m.an) return;
  const n = cerfsVivants().length;
  if (W.length <= 2 && n >= 6 && ecosysteme.si >= 2) {
    const w = lkLoup(1);
    if (w) {
      E.va = memoireDePlanete.m.an;
      memoireDePlanete.relier();
      memoireDePlanete.noter('🐺', `${w.me ? w.me.n : 'Un loup'}, venu${w.me ? meE(w.me) : ''} de loin, a rejoint la meute.`, w.me);
      contemplation.evenement('loupseul', w.p);
      Carnet.remarquer('loupseul', w.p);
    }
  } else if (W.length > 3 && n <= 5 && ecosysteme.si >= 2) {
    const w = W.slice(1).find(w => !w.pup && !w.adieu && !w.moving && w.p.dot(contemplation.vc) < 0.5);
    if (w) {
      E.va = memoireDePlanete.m.an;
      W.splice(W.indexOf(w), 1);
      W.forEach((x, i) => {
        x.id = i;
        x.rs = null;
      });
      if (w.me) {
        w.me.mo = memoireDePlanete.m.an;
        memoireDePlanete.noter('🐺', `${w.me.n} est parti${meE(w.me)} chercher une autre meute.`, w.me);
      }
      if (MEI.wolf) MEI.wolf.cap = W.length;
    }
  }
}
/* dans le journal : les courbes, une par ligne, chacune à son échelle */
function lkHtml() {
  const E = equilibreDuMonde();
  if (!E) return '';
  const h = E.h.slice(-24),
    mot =
      E.c < -0.45
        ? 'une année sèche'
        : E.c < -0.15
          ? 'une année plutôt sèche'
          : E.c > 0.5
            ? 'une année de grandes pluies'
            : E.c > 0.15
              ? 'une année bien arrosée'
              : 'une année tranquille',
    D = cerfsVivants().length,
    W = betes.wolves.length,
    J = pousseesDeLAnnee();
  const suite =
    E.c < -0.3
      ? 'L’herbe sera courte, il naîtra peu de faons.'
      : E.c > 0.3
        ? 'L’herbe sera haute, il naîtra beaucoup de faons.'
        : D > 9 && W < 4
          ? 'Les cerfs sont nombreux : les jeunes arbres ont la vie dure.'
          : W >= 4
            ? 'La meute est grande : les cerfs restent sur leurs gardes, et les jeunes arbres poussent.'
            : 'Chacun tient l’autre, sans le savoir.';
  const ligne = (n, k, c, u) => {
    const V = h.map(x => x[k]),
      lo = k === 'c' ? -1 : 0,
      hi = k === 'c' ? 1 : Math.max(4, ...V) * 1.1,
      X = i => 4 + (i * 192) / Math.max(1, h.length - 1),
      Y = v => 30 - ((v - lo) / (hi - lo)) * 26,
      d = V.at(-1),
      t = k === 'c' ? (d < -0.3 ? 'sec' : d > 0.3 ? 'pluvieux' : 'doux') : d;
    return `<div class="lk"><b>${n}</b><svg viewBox="0 0 200 34" preserveAspectRatio="none" role="img" aria-label="${n}, de l’année ${h[0].a} à l’année ${h.at(-1).a} : ${V.map(v => (k === 'c' ? (v < -0.3 ? 'sec' : v > 0.3 ? 'pluvieux' : 'doux') : v)).join(', ')}">${k === 'c' ? '<path d="M4 17H196" stroke="#c9d4de" stroke-width="1" vector-effect="non-scaling-stroke"/>' : ''}<path d="M${V.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L')}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>${V.map((v, i) => `<rect x="${(X(i) - 4).toFixed(1)}" y="0" width="8" height="34" fill="transparent"><title>${enOrdinal(h[i].a)} année : ${k === 'c' ? (v < -0.3 ? 'sec' : v > 0.3 ? 'pluvieux' : 'doux') : v + ' ' + u}</title></rect>`).join('')}</svg><i>${t}</i></div>`;
  };
  return (
    `<h4 class="bkh">Les liens</h4><p>C’est ${mot}. ${suite}${a4Quoi(memoireDePlanete.m.an) ? ' On s’en souviendra comme de ' + A4T[a4Quoi(memoireDePlanete.m.an)][1].replace('L’', 'l’') + '.' : ''}</p>` +
    (h.length < 2
      ? '<p class="czsmall">Les courbes se dessineront ici, une année après l’autre.</p>'
      : ligne('Le temps', 'c', '#2f7fc0', '') +
        ligne('Les cerfs', 'D', '#a0622d', 'cerfs') +
        ligne('Les loups', 'W', '#5b6472', 'loups') +
        ligne('Les jeunes arbres', 'J', '#3a8a3f', 'jeunes arbres') +
        ligne('Les lapins', 'L', '#b0567f', 'lapins'))
  );
}

liensDuMonde.brancher();
