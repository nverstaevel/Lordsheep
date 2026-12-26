/* ================= v96 : la toundra =================
   Tout au bout du monde, en face des manchots. Des bœufs musqués qui font cercle, des loups blancs qui comptent leurs pattes, un harfang, des lemmings, un renard qui change de manteau, des rennes qui passent, et des sternes qui vivent deux étés par an. */
class BoeufMusque extends Animal {}
class LoupBlanc extends Animal {}
class RenardPolaire extends Animal {}
class Lemming extends Animal {}
class Renne extends Animal {}
class Lagopede extends Animal {}
const TUN = SUR_TELEPHONE ? { mu: 6, re: 5, le: 5, st: 4, ta: 40, li: 30, pa: 14 } : { mu: 8, re: 8, le: 8, st: 7, ta: 70, li: 60, pa: 28 },
  TUR = 0.2,
  TUV = () => ({
    on: 0,
    st: {},
    c: null,
    M: null,
    W: null,
    F: null,
    L: [],
    T: [],
    H: null,
    G: [],
    N: null,
    S: null,
    P: [],
    ta: [],
    li: [],
    pv: [],
    bu: [],
    vt: 0,
    ve: 0,
    bl: 1
  });
class Toundra extends Systeme {
  constructor() {
    super('TU');
    Object.assign(this, TUV());
  }

  recommencer() {
    Object.assign(this, TUV());
    for (const m of tuAll) m.count = 0;
    if (!petitsMondesDeNuit.on && !cercleDeVie.on) return;
    const sg = vieDesManchots.C ? -Math.sign(vieDesManchots.C.home.y) : 1;
    let c = null,
      bs = 6;
    this.c = new V3(0, sg, 0);
    for (let i = 0; i < 150; i++) {
      const y = sg * rnd(0.8, 0.97),
        a = rnd(0, TAU),
        r = Math.sqrt(1 - y * y),
        q = new V3(Math.cos(a) * r, y, Math.sin(a) * r);
      if (!tuSec(q)) continue;
      let n = 0;
      for (let k = 0; k < 26; k++) if (tuSec(Sphere.decaler(q, [0.05, 0.1, 0.15, 0.2][k % 4], k * 2.4, _tu1))) n++;
      n -= Math.abs(Math.abs(y) - 0.88) * 22;
      for (const t of arbres) if (!t.dead && Sphere.distance(t.p, q) < 0.16) n -= 0.5;
      if (n > bs) {
        bs = n;
        c = q;
      }
    }
    if (!c) return;
    this.c = c;
    this.on = 1;
    this.bl = tuBlanc();
    const pr = [],
      met = (r, a) => {
        const q = Sphere.autourDe(
          c,
          r,
          q =>
            tuOk(q) &&
            pr.every(([p, b]) => Sphere.distance(p, q) > a + b) &&
            !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.03) &&
            !rochers.some(r => !r.dead && Sphere.distance(r.p, q) < 0.03),
          90
        );
        if (q) pr.push([q, a]);
        return q;
      };
    const bt = met(0.12, 0.02) || c.clone();
    this.H = { bt: { p: bt, h: Sphere.capAuHasard(bt) }, ...ozOis(bt), y: 0.055, st: 'guet', t: 8, ny: 0, n: 0 };
    this.H.p.copy(bt);
    const m0 = met(0.1, 0.06) || c.clone(),
      L = [];
    for (let i = 0; i < TUN.mu; i++)
      L.push(
        Animal.naitre(
          Sphere.placeLibre(
            m0,
            0.06,
            tuOk,
            L.map(m => m.p),
            0.026
          ) || m0,
          { i, petit: 0, sc: 1.35 - 0.03 * (i % 3) },
          BoeufMusque
        )
      );
    const V = [0, 1].map(i =>
      Animal.naitre(
        Sphere.placeLibre(
          m0,
          0.03,
          tuOk,
          L.map(m => m.p),
          0.016
        ) || m0,
        { i, petit: 1, sc: 0.68 },
        BoeufMusque
      )
    );
    this.M = { L, V, st: 'broute', t: 9, n: 0 };
    const w0 = met(0.2, 0.05) || this.zone(0.2);
    this.W = {
      L: [0, 1, 2].map(i => Animal.naitre(Sphere.placeLibre(w0, 0.04, tuOk, [], 0.02) || w0, { i, sc: 1.2 - 0.06 * i }, LoupBlanc)),
      st: 'repos',
      t: rnd(16, 24),
      n: 0
    };
    this.F = Animal.naitre(this.zone(0.15), { sc: 1.3, st: 'trotte', t: 4, bo: 0, n: 0 }, RenardPolaire);
    for (let i = 0; i < 6; i++) {
      const q = met(0.16, 0.012);
      if (q) this.T.push({ p: q, h: Sphere.capAuHasard(q) });
    }
    this.G =
      this.T.length > 1
        ? Array.from({ length: TUN.le }, (_, i) => {
            const a = this.T[i % this.T.length];
            return Animal.naitre(a.p, { i, sc: 1.35, k: 0, a, b: null, t: rnd(1, 8), st: 'trou' }, Lemming);
          })
        : [];
    const r0 = met(0.18, 0.05);
    this.N = r0
      ? {
          L: Array.from({ length: TUN.re }, (_, i) =>
            Animal.naitre(Sphere.placeLibre(r0, 0.07, tuOk, [], 0.026) || r0, { i, sc: i === TUN.re - 1 ? 0.8 : 1.15 }, Renne)
          ),
          st: 'broute',
          t: 10,
          n: 0
        }
      : null;
    this.P = [0, 1, 2].map(i => Animal.naitre(this.zone(0.14), { i, sc: 1.3, st: 'fige', t: rnd(2, 6) }, Lagopede));
    for (let i = 0; i < TUN.ta; i++) {
      const q = Sphere.autourDe(c, 0.24, tuOk, 12);
      if (q)
        this.ta.push({
          p: q,
          h: Sphere.capAuHasard(q),
          s: rnd(0.45, 1.15),
          sx: rnd(0.7, 1.3),
          c: pick(['#b8683a', '#8f9a4e', '#c98a3e', '#7f8f52', '#a0563e', '#c9b45a']),
          d: rnd(0, 0.4)
        });
    }
    const co = [0, 1, 2, 3].map(() => this.zone(0.17));
    for (let i = 0; i < TUN.li; i++) {
      const q = Sphere.autourDe(co[i % 4], 0.025, tuOk, 12);
      if (q) this.li.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.9, 1.5), ph: rnd(0, 9) });
    }
    for (let i = 0; i < TUN.pa; i++) {
      const q = Sphere.autourDe(c, 0.19, tuOk, 12);
      if (q) this.pv.push({ p: q, s: rnd(0.9, 1.4), h: Sphere.capAuHasard(q) });
    }
    if (vieDesManchots.C) {
      const ici = ecosysteme.si === 1 || (ecosysteme.si === 0 && ecosysteme.f > 0.4);
      this.S = {
        ici,
        st: 'sur',
        t: 6,
        u: 0,
        M: Array.from({ length: TUN.st }, (_, i) => ({
          i,
          a: (i * TAU) / TUN.st,
          ph: rnd(0, 9),
          p: (ici ? c : vieDesManchots.C.home).clone(),
          h: Sphere.capAuHasard(c),
          y: 1,
          di: 0
        }))
      };
      if (filsDuMonde.on) {
        filsDuMonde.L.push({ k: 'sternetour', c: '#9ad8ff', a: () => this.c, b: () => vieDesManchots.C.home, h: 2.6, mid: 1 });
        while (lnFils.length < filsDuMonde.L.length) lnFils.push(lnFil());
      }
    }
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const b0 = this.bl;
    this.bl = tuBlanc();
    if (b0 > 0.5 && this.bl <= 0.5) this.noter('degel', this.c);
    if (b0 <= 0.5 && this.bl > 0.5) this.noter('manteaublanc', this.F.p);
    this.vivreBoeufs(dt);
    this.vivreLoups(dt);
    this.vivrePetits(dt);
    this.vivreRennes(dt);
    this.vivreSternes(dt);
    if ((this.vt -= dt) <= 0) {
      this.vt = 1;
      if (positionDeVue.d < 16) {
        const v = (k, p, a) => p && Regard.estAutour(p, a) && Carnet.inscrire(k);
        v('boeufmusque', this.M.L[0].p, 0.13);
        v('loupblanc', this.W.L[0].p, 0.11);
        v('renardpolaire', this.F.p, 0.09);
        v('harfang', this.H.p, 0.1);
        if (this.G.some(g => g.k > 0.6 && Regard.estAutour(g.p, 0.07))) Carnet.inscrire('lemming');
        if (this.N) v('renne', this.N.L[0].p, 0.12);
        v('lagopede', this.P[0].p, 0.08);
        if (this.S && this.S.ici) v('sterne', this.S.M[0].p, 0.12);
        if (this.bl < 0.3 && this.li[0]) v('linaigrette', this.li[0].p, 0.1);
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of tuAll) m.count = 0;
    if (this.on && !relief.play) {
      const cv = Math.cos(0.85),
        see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p),
        k8 = Math.min(1, rdt * 8),
        b = this.bl,
        ici = this.c.dot(contemplation.vc) > 0.3;
      if (ici) {
        const e = 1 - b;
        if (e > 0.03) {
          for (const t of this.ta)
            if (see(t.p)) {
              const k = clamp(e * 1.4 - t.d, 0, 1);
              if (k < 0.03) continue;
              Dessin.repereEn(t.p, t.h, Planete.rayonDuSol(t.p) - 0.001, 1);
              _zM.scale(_tu1.set(t.s * t.sx * k, 0.7, t.s * k));
              Dessin.ajouter(tuTap, _zM, _tuK.set(t.c));
            }
          if (positionDeVue.d < 17) {
            for (const l of this.li)
              if (see(l.p)) {
                const w = 0.16 * leVent * Math.sin(now * 2 + l.ph);
                Dessin.repereEn(l.p, l.h, Planete.rayonDuSol(l.p) - 0.002, l.s * 1.35 * Math.min(1, e * 1.3), w, w);
                Dessin.ajouter(tuLin, _zM);
              }
            for (const l of this.pv)
              if (see(l.p)) {
                _tu1.copy(directionDuSoleil).addScaledVector(l.p, -l.p.dot(directionDuSoleil));
                if (_tu1.lengthSq() < 1e-6) _tu1.copy(l.h);
                Dessin.repereEn(
                  l.p,
                  _tu1.normalize(),
                  Planete.rayonDuSol(l.p) - 0.002,
                  l.s * 1.35 * Math.min(1, e * 1.2),
                  0.4 * clamp(1 - Horloge.soleil(l.p), 0, 1)
                );
                Dessin.ajouter(tuPav, _zM);
              }
          }
        }
        const G = this.M,
          bz = orages.entrer(this.c, 'blizzard');
        for (const m of [...G.L, ...G.V]) {
          m.suivreEnDouceur(k8);
          if (!see(m.vp)) continue;
          const c = G.st === 'cercle' && !m.tg,
            j = m.petit && G.jeu > 0;
          jgQF(m.petit ? tuQd.muv : tuQd.mus, m, rdt, now, {
            ga: m.moving && G.st === 'cercle',
            co: !m.moving && G.st === 'broute' && Math.sin(now * 0.05 + m.i * 2) > 0.6,
            hd: c
              ? 0.42 + 0.12 * Math.max(0, Math.sin(now * 2 + m.i))
              : j
                ? 0.5
                : !m.moving && G.st === 'broute'
                  ? 0.7 + 0.07 * Math.sin(now * 7 + m.ph)
                  : 0.15,
            ny: c ? 0.2 * Math.sin(now * 0.9 + m.i) : undefined
          });
        }
        const W = this.W;
        for (const m of W.L) {
          m.suivreEnDouceur(k8);
          if (!see(m.vp)) continue;
          const h = W.st === 'hurle';
          jgQF(tuQd.lar, m, rdt, now, {
            co: (W.st === 'repos' || (W.st === 'renonce' && W.t < 5)) && !m.moving,
            up: h ? 0.22 : 0,
            hd: h ? -1.15 + 0.1 * Math.sin(now * 2 + m.i) : W.st === 'tourne' ? 0.22 : W.st === 'approche' ? 0.3 : 0.08,
            ta: W.st === 'approche',
            ny: h ? 0 : undefined,
            ga: W.st === 'tourne' && m.moving
          });
        }
        const F = this.F;
        _tuK.set('#8a6a50').lerp(_lK.set('#fbfdff'), b);
        F.suivreEnDouceur(Math.min(1, rdt * 11));
        if (see(F.vp)) {
          const n = [tuQd.rpo.C, tuQd.rpo.H, tuQd.rpo.P, tuQd.rpo.Q],
            c0 = n.map(m => m.count),
            vol = F.st === 'saute';
          jgQF(tuQd.rpo, F, rdt, now, {
            dy: vol ? 0.3 * Math.sin(Math.PI * F.bo) : 0,
            co: F.st === 'dort',
            up: vol ? (F.bo > 0.5 ? 0.7 : -1.1) : 0,
            hd: F.st === 'ecoute' ? 0.35 : F.st === 'dort' ? 0.5 : 0.05,
            ny: F.st === 'ecoute' ? 0.35 * Math.sin(now * 5) : F.st === 'dort' ? 1.3 : undefined,
            qy: F.st === 'dort' ? 1.3 : undefined
          });
          n.forEach((m, i) => {
            for (let k = c0[i]; k < m.count; k++) m.setColorAt(k, _tuK);
          });
        }
        if (positionDeVue.d < 18) {
          for (const t of this.T)
            if (see(t.p)) {
              Dessin.repereEn(t.p, t.h, Planete.rayonDuSol(t.p), 1.2);
              Dessin.ajouter(tuTr, _zM, _tuK.set('#8f8a5a').lerp(_lK.set('#ffffff'), b));
            }
          for (const g of this.G) {
            g.suivreEnDouceur(Math.min(1, rdt * 14));
            if (g.k < 0.04 || !see(g.vp)) continue;
            g.pas += g.poserLesPattes(0.03 * g.sc, rdt, 0.4, 0.8);
            Dessin.repereEn(
              g.vp,
              g.h,
              Planete.rayonDuSol(g.vp) + 0.003 * Math.abs(Math.sin(g.pas)) - 0.015 * (1 - g.k),
              g.sc,
              g.st === 'guet' ? -0.55 : 0,
              0,
              0.06 * Math.sin(g.pas)
            );
            Dessin.ajouter(tuLeC, _zM);
          }
        }
        const S = this.H;
        if (see(S.bt.p)) {
          Dessin.repereEn(S.bt.p, S.bt.h, Planete.rayonDuSol(S.bt.p) - 0.01, 1);
          Dessin.ajouter(tuBut, _zM);
        }
        if (see(S.p)) {
          const v = S.u < 1 && S.st !== 'guet';
          Dessin.repereEn(S.p, S.h, gfHaut(S, S.y), 1.35, v ? 0.85 : 0, 0, 0);
          _tuA.copy(_zM);
          Dessin.ajouter(tuHaC, _tuA);
          const tour = 2.4 * Math.sin(Dessin.parPaliers(now * 0.35 + 2) * 2.2);
          S.ny += ((v ? 0 : tour) - S.ny) * Math.min(1, rdt * 4);
          Dessin.attacher(_tuB, _tuA, 0, 0.118, v ? 0.012 : 0, v ? -0.8 : 0, S.ny, 0);
          Dessin.ajouter(tuHaH, _tuB);
          Dessin.attacher(_tuB, _tuA, 0, 0.03, 0, v ? -0.85 : 0, 0, 0);
          jgVole(_tuB, 0.25 + 0.5 * Math.sin(now * 6), !v, '#ffffff', 1.75);
        }
        for (const l of this.P) {
          l.suivreEnDouceur(k8);
          if (!see(l.vp)) continue;
          Dessin.repereEn(
            l.vp,
            l.h,
            Planete.rayonDuSol(l.vp) + (l.moving ? 0.003 * Math.abs(Math.sin(now * 12)) : 0),
            l.sc,
            l.dg ? 0.12 : l.moving ? 0.05 * Math.sin(now * 12) : 0.25 * Math.max(0, Math.sin(now * 1.4 + l.ph)),
            0,
            0,
            l.dg ? 0.8 : 1
          );
          Dessin.ajouter(tuLaC, _zM, _tuK.set('#a07a52').lerp(_lK.set('#ffffff'), b));
        }
        const N = this.N;
        if (N)
          for (const m of N.L) {
            m.suivreEnDouceur(k8);
            if (see(m.vp))
              jgQF(tuQd.ren, m, rdt, now, {
                co: !m.moving && N.st === 'broute' && Math.sin(now * 0.04 + m.i * 2.3) > 0.75,
                hd: !m.moving && N.st === 'broute' ? 0.85 + 0.08 * Math.sin(now * 6 + m.ph) : 0.1,
                gr: !m.moving && N.st === 'broute' && b > 0.5 && Math.sin(now * 0.5 + m.i) > 0.4
              });
          }
      }
      const T = this.S;
      if (T)
        for (const o of T.M)
          if (see(o.p)) {
            const st = o.di > 0.4 && o.di < 1.2;
            Dessin.repereEn(o.p, o.h, gfHaut(o, o.y), 1.8, st ? 0.5 : -0.05, 0.25 * Math.sin(now * 0.9 + o.ph));
            _tuA.copy(_zM);
            Dessin.ajouter(tuStC, _tuA);
            Dessin.attacher(_tuB, _tuA, 0, -0.044, 0, 0, 0, 0);
            jgVole(_tuB, (st ? 0.75 : 0.5) * Math.sin(now * (st ? 17 : 8) + o.ph) + 0.12, false, '#e4eaf0', 1.15);
          }
    }
    for (const m of tuAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => t && L.push({ k, p: p || o.p, o, t }),
      G = this.M,
      W = this.W,
      F = this.F,
      S = this.H,
      b = this.bl;
    for (const m of [...G.L, ...G.V])
      at(
        'boeufmusque',
        m,
        G.st === 'cercle'
          ? m.petit
            ? 'Au milieu du cercle, le petit ne voit que des dos. C’est l’idée'
            : orages.entrer(this.c, 'blizzard')
              ? 'Les bœufs musqués font face à la tempête, épaule contre épaule'
              : 'Les bœufs musqués font le cercle : les cornes dehors, les petits dedans'
          : m.petit
            ? G.jeu > 0
              ? 'Les petits jouent au bélier, en attendant d’en être'
              : 'Un petit bœuf musqué, déjà habillé pour l’hiver'
            : 'Le bœuf musqué. Son manteau descend jusqu’aux chevilles'
      );
    for (const m of W.L)
      at(
        'loupblanc',
        m,
        {
          repos: 'Les loups blancs se reposent',
          marche: 'Les loups blancs voyagent en file',
          hurle: 'Les loups blancs s’appellent, à des kilomètres',
          approche: 'Les loups blancs s’approchent, l’air de rien',
          tourne: 'Les loups tournent. Ils cherchent une porte, et il n’y en a pas',
          renonce: 'Les loups renoncent. Ce sera pour une autre fois'
        }[W.st]
      );
    at(
      'renardpolaire',
      F,
      {
        trotte: b > 0.5 ? 'Le renard polaire, tout blanc sur tout blanc' : 'Le renard polaire a mis son manteau d’été',
        ecoute: 'Le renard écoute sous la neige',
        saute: 'Le renard plonge, la tête la première',
        dort: 'Le renard polaire dort dans sa queue'
      }[F.st]
    );
    at(
      'harfang',
      S,
      {
        guet: 'Le harfang guette de sa butte. Il tourne la tête, le reste ne bouge pas',
        glisse: 'Le harfang glisse sans un bruit',
        pose: S.po ? 'Le harfang a pris un lemming' : 'Le harfang regarde un trou vide',
        rentre: 'Le harfang rentre à sa butte'
      }[S.st]
    );
    for (const g of this.G)
      if (g.k > 0.5)
        at('lemming', g, g.st === 'guet' ? 'Le lemming vérifie : devant, derrière, au-dessus' : 'Le lemming court d’un trou à l’autre');
    for (const l of this.P)
      at(
        'lagopede',
        l,
        l.dg
          ? 'Le lagopède ne bouge plus. Vous ne l’avez pas vu'
          : b > 0.5
            ? 'Le lagopède porte des chaussons de plumes'
            : 'Le lagopède est devenu brun, comme les cailloux'
      );
    if (this.N)
      for (const m of this.N.L)
        at(
          'renne',
          m,
          this.N.st === 'file'
            ? 'Les rennes marchent. À chaque pas, leur cheville fait clic : on ne se perd pas'
            : b > 0.5
              ? 'Le renne creuse la neige pour trouver du lichen'
              : 'Le renne mange tout l’été pour tenir tout l’hiver'
        );
    if (this.S)
      for (const o of this.S.M)
        at(
          'sterne',
          o,
          this.S.st === 'vol'
            ? 'Les sternes changent de pôle. Elles verront deux étés cette année'
            : this.S.ici
              ? 'La sterne pêche sous le soleil de minuit'
              : 'La sterne passe ici son second été'
        );
    if (b < 0.4) {
      for (const l of this.li) at('linaigrette', l, 'La linaigrette, le coton de la toundra');
      for (const l of this.pv) at('pavotarctique', l, 'Le pavot arctique suit le soleil. Au creux de la fleur, il fait plus chaud');
    }
  }

  toucher(p) {
    if (!this.on) return;
    const n = (o, a) => Sphere.distance(o.p, p) < a;
    if (this.M.L.some(m => n(m, 0.025)) && this.M.st === 'broute') this.M.cercle && this.M.cercle();
    if (n(this.H, 0.03)) this.H.t = 0;
    for (const g of this.G) if (n(g, 0.03)) g.pe = 1;
    if (this.W.L.some(m => n(m, 0.03))) {
      this.W.st = 'hurle';
      this.W.t = 6;
    }
    if (n(this.F, 0.025)) {
      this.F.st = 'trotte';
      this.F.t = 3;
      this.F.tg = null;
    }
    for (const l of this.P)
      if (n(l, 0.02)) {
        l.dg = 1;
        l.st = 'fige';
        l.t = 4;
      }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const a = (k, p, d, w) => L.push({ k, p, d, w });
    a('boeufmusque', this.M.L[0].p, 13.7, this.M.st === 'cercle' ? 26 : 9);
    a('loupblanc', this.W.L[0].p, 13.5, { tourne: 14, hurle: 20 }[this.W.st] || 6);
    a('renardpolaire', this.F.p, 12.9, this.F.st === 'ecoute' ? 22 : 8);
    a('harfang', this.H.p, 13, this.H.st === 'glisse' ? 22 : 7);
    if (this.N) a('renne', this.N.L[0].p, 13.6, this.N.st === 'file' ? 14 : 7);
    if (this.S) a('sterne', this.S.M[0].p, this.S.st === 'vol' ? 17 : 13.8, this.S.st === 'vol' ? 24 : 6);
  }

  compterVies(a) {
    if (!this.on) return;
    a('renardpolaire', this.F.p, 6, this.F);
    a('boeufmusque', this.M.L[0].p, 9, this.M.L[0]);
    a('loupblanc', this.W.L[0].p, 8, this.W.L[0]);
    if (this.N) a('renne', this.N.L[0].p, 9, this.N.L[0]);
  }

  encombrer(O, vc, cv) {
    if (this.on && this.H.bt.p.dot(vc) > cv) O.push({ p: this.H.bt.p, r: 0.012, k: 'c', o: this.H.bt });
  }

  espacer(add) {
    if (!this.on) return;
    if (this.M.st !== 'cercle') {
      for (const m of this.M.L) add(m, 0.02, tuOk, 0, 0);
      if (!(this.M.jeu > 0)) for (const m of this.M.V) add(m, 0.011, tuOk, 0, 0);
    }
    for (const m of this.W.L) add(m, 0.015, tuOk);
    if (this.N) for (const m of this.N.L) add(m, 0.019, tuOk);
    if (this.F.st !== 'saute') add(this.F, 0.009, tuOk);
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  zone(r, p, m = 0.05) {
    return (
      Sphere.autourDe(
        this.c,
        r,
        q =>
          tuOk(q) &&
          !(this.M && this.M.L[0] !== p && Sphere.distance(this.M.L[0].p, q) < m) &&
          !(this.H && Sphere.distance(this.H.bt.p, q) < 0.016),
        50
      ) || (p && p.p ? p.p.clone() : this.c.clone())
    );
  }

  vivreBoeufs(dt) {
    const G = this.M,
      W = this.W,
      A = G.L,
      a0 = A[0];
    G.t -= dt;
    const cx = () => {
        const c = _tu1.set(0, 0, 0);
        for (const m of A) c.add(m.p);
        return c.normalize();
      },
      bliz = orages.entrer(this.c, 'blizzard');
    for (const m of [...A, ...G.V]) {
      m.moving = 0;
      if (m.tg) {
        if (
          Animal.allerA(m, m.tg, G.st === 'cercle' ? 0.042 : m.petit ? 0.017 : 0.0115, dt, G.st === 'cercle' ? 5 : 2.4, tuSec) ||
          m.bl > 2.5
        ) {
          m.tg = null;
          m.bl = 0;
        }
      }
    }
    const cercle = () => {
      const c = cx().clone();
      G.c = c;
      G.st = 'cercle';
      G.t = 9;
      G.di = 0;
      const P = A.map((_, i) => Sphere.decaler(c, 0.0052 * A.length, (i / A.length) * TAU, new V3())),
        lib = A.slice();
      for (const p of P) {
        lib.sort((x, y) => Sphere.distance(x.p, p) - Sphere.distance(y.p, p));
        const m = lib.shift();
        m.tg = p;
        m.bl = 0;
      }
      G.V.forEach((v, i) => {
        v.tg = Sphere.decaler(c, 0.009, i * 3.1, new V3());
      });
    };
    if (G.st === 'broute') {
      if (bliz && !G.bz) {
        G.bz = 1;
        cercle();
        G.st = 'cercle';
        this.noter('musblizzard', a0.p);
      } else if (!bliz) G.bz = 0;
      if (G.t <= 0 && G.st === 'broute') {
        G.t = rnd(13, 20);
        G.n++;
        const q = [0, 1, 2, 3]
            .map(() => this.zone(0.16, a0, 0))
            .sort((x, y) => (this.N ? x.dot(this.N.L[0].p) - y.dot(this.N.L[0].p) : 0))[0],
          P = [];
        for (const m of A) {
          const x = Sphere.placeLibre(q, 0.062, tuOk, P, 0.029);
          if (x) {
            P.push(x);
            m.tg = x;
            m.bl = 0;
          }
        }
        G.V.forEach((v, i) => {
          const x = Sphere.placeLibre(q, 0.035, tuOk, P, 0.015);
          v.tg = x || q;
        });
        if (G.n % 4 === 3) {
          G.jeu = 7;
          this.noter('musbelier', a0.p);
        }
      }
      if (G.jeu > 0) {
        G.jeu -= dt;
        const [a, b] = G.V;
        if (G.jeu < 6 && !a.tg && !b.tg) {
          const m = _tu1.copy(a.p).add(b.p).normalize().clone(),
            e = Math.sin(G.jeu * 2.2);
          a.tg = Sphere.decalerVers(m, _tu2.copy(a.p).sub(m), e > 0 ? 0.0105 : 0.022);
          b.tg = Sphere.decalerVers(m, _tu2.copy(b.p).sub(m), e > 0 ? 0.0105 : 0.022);
        }
      }
    } else if (G.st === 'cercle') {
      const po = A.every(m => !m.tg);
      if (po) {
        for (const m of A)
          Animal.prendreLeCap(
            m,
            _tu2
              .copy(m.p)
              .sub(G.c)
              .addScaledVector(m.p, -m.p.dot(_tu3.copy(m.p).sub(G.c)))
              .normalize(),
            dt * 3
          );
        if (!G.di) {
          G.di = 1;
          this.noter('muscercle', G.c);
        }
      }
      if ((W.st === 'tourne' || W.st === 'approche' || bliz) && G.t < 3) G.t = 3;
      if (G.t <= 0) {
        G.st = 'broute';
        G.t = 4;
      }
    }
    G.cercle = cercle;
  }

  vivreLoups(dt) {
    const W = this.W,
      G = this.M,
      a = W.L[0],
      nuit = Horloge.soleil(this.c) < -0.02;
    W.t -= dt;
    for (const m of W.L) {
      m.moving = 0;
      if (m.tg) {
        if (Animal.allerA(m, m.tg, W.st === 'tourne' ? 0.034 : W.st === 'approche' ? 0.02 : 0.019, dt, 4, tuSec) || m.bl > 2) {
          m.tg = null;
          m.bl = 0;
        }
      }
    }
    const suite = (q, r = 0.018) =>
      W.L.forEach((m, i) => {
        m.tg = i ? Sphere.autourDe(q, r + 0.008 * i, tuOk, 9) || q : q;
        m.bl = 0;
      });
    if (W.st === 'repos') {
      if (W.t <= 0) {
        W.n++;
        if (W.n % 3 === 1 && G.st === 'broute') {
          W.st = 'approche';
          W.t = 24;
          this.noter('loupblanc', a.p);
        } else {
          W.st = 'marche';
          W.t = 20;
          suite(this.zone(0.2, a, 0.09));
        }
      }
    } else if (W.st === 'marche') {
      if (W.L.every(m => !m.tg) || W.t <= 0) {
        W.st = W.n % 2 ? 'repos' : 'hurle';
        W.t = W.st === 'hurle' ? 8 : rnd(14, 22);
        if (W.st === 'hurle') this.noter('louphurleblanc', a.p);
      }
    } else if (W.st === 'hurle') {
      if (W.t <= 0) {
        W.st = 'repos';
        W.t = rnd(12, 20);
      }
    } else if (W.st === 'approche') {
      const c = G.L[0].p,
        d = Sphere.distance(a.p, c);
      if (d < 0.105 && G.st === 'broute') {
        G.cercle();
      }
      if (d < 0.085 || W.t <= 0) {
        W.st = 'tourne';
        W.t = 16;
      } else if (!a.tg)
        W.L.forEach((m, i) => {
          m.tg = Sphere.decalerVers(m.p, _tu1.copy(c).sub(m.p), 0.025);
        });
    } else if (W.st === 'tourne') {
      const c = G.c || G.L[0].p;
      W.L.forEach((m, i) => {
        if (!m.tg) {
          Sphere.repere(c);
          _tu1.copy(m.p).addScaledVector(c, -m.p.dot(c));
          const an = Math.atan2(_tu1.dot(_b2), _tu1.dot(_b1));
          m.tg = Sphere.decaler(c, 0.078 + 0.008 * i, an + 0.5, new V3());
          if (!tuSec(m.tg)) m.tg = Sphere.decaler(c, 0.078, an - 0.5, new V3());
        }
      });
      if (W.t <= 0) {
        W.st = 'renonce';
        W.t = 9;
        suite(Sphere.decalerVers(a.p, _tu1.copy(a.p).sub(c), 0.06));
        this.noter('louprenonce', a.p);
      }
    } else if (W.st === 'renonce') {
      if (W.t <= 0) {
        W.st = 'repos';
        W.t = rnd(20, 34);
      }
    }
    if (W.st !== 'tourne' && W.st !== 'approche' && nuit && W.st === 'repos' && !W.dn) {
      W.dn = 1;
    }
  }

  vivrePetits(dt) {
    const F = this.F,
      S = this.H,
      G = this.G,
      sorties = G.filter(g => g.k > 0.6 && g.st === 'court');
    for (const g of G) {
      g.t -= dt;
      if (g.st === 'trou') {
        g.k = Math.max(0, g.k - dt * 4);
        if (g.t <= 0) {
          const V = this.T.filter(t => t !== g.a && Sphere.distance(t.p, g.a.p) < 0.14);
          g.b = pick(V.length ? V : this.T);
          g.st = 'guet';
          g.t = rnd(1, 2.5);
          g.p.copy(Sphere.decaler(g.a.p, 0.003, rnd(0, 6), _tu1));
        }
      } else if (g.st === 'guet') {
        g.k = Math.min(1, g.k + dt * 3);
        if (g.t <= 0) {
          g.st = 'court';
          if (Math.random() < 0.12) this.noter('lemmingcourt', g.p);
        }
      } else if (g.st === 'court') {
        if (Animal.allerA(g, g.b.p, g.pe ? 0.055 : 0.032, dt, 8, tuSec) || g.bl > 1.5) {
          g.bl = 0;
          g.a = g.b;
          g.pe = 0;
          g.st = 'trou';
          g.t = rnd(3, 12);
          g.moving = 0;
        }
      } else if (g.st === 'pris') {
        g.k = 0;
        if (g.t <= 0) {
          g.st = 'trou';
          g.t = 6;
          g.a = pick(this.T);
        }
      }
    }
    /* le harfang */
    S.t -= dt;
    if (S.st === 'guet') {
      ozFil(S, dt);
      S.y = Math.max(0.055, S.y);
      const g = sorties.find(g => Sphere.distance(g.p, S.p) < 0.12 && Sphere.distance(g.p, S.p) > 0.02);
      if (S.t <= 0 && g) {
        S.n++;
        S.pr = g;
        S.rate = S.n % 3 !== 0;
        S.st = 'glisse';
        const q = _tu1.copy(g.p).lerp(g.b.p, 0.3).normalize();
        ozVol(S, q, 0.01, 1.3 + Sphere.distance(S.p, q) * 6);
      }
    } else if (S.st === 'glisse') {
      if (S.u > 0.7 && S.rate) S.pr.pe = 1;
      if (ozFil(S, dt, 0.22)) {
        if (!S.rate && S.pr.st === 'court') {
          S.pr.st = 'pris';
          S.pr.t = 14;
          S.po = 1;
          this.noter('harfangprise', S.p);
        } else this.noter('harfangrate', S.p);
        S.st = 'pose';
        S.t = 1.6;
      }
    } else if (S.st === 'pose') {
      if (S.t <= 0) {
        S.st = 'rentre';
        ozVol(S, S.bt.p, 0.055);
      }
    } else if (S.st === 'rentre') {
      if (ozFil(S, dt, 0.3)) {
        S.st = 'guet';
        S.t = rnd(9, 16);
        S.po = 0;
      }
    }
    /* le renard */
    F.t -= dt;
    F.moving = 0;
    F.bo = Math.max(0, F.bo - dt / 0.75);
    if (F.st === 'trotte') {
      if (!F.tg) F.tg = F.n % 4 === 2 && this.W.L[0] ? Sphere.decaler(this.W.L[2].p, 0.035, rnd(0, 6), new V3()) : this.zone(0.18, F, 0.04);
      const g = sorties.find(g => Sphere.distance(g.p, F.p) < 0.07);
      if (g && F.t <= 0) {
        F.st = 'ecoute';
        F.t = 2.2;
        F.pr = g;
      } else if (Animal.allerA(F, F.tg, 0.026, dt, 4, tuOk) || F.bl > 2) {
        if (F.n % 4 === 2) this.noter('renardsuit', F.p);
        F.bl = 0;
        F.tg = null;
        F.n++;
        if (F.n % 5 === 0) {
          F.st = 'dort';
          F.t = 14;
        }
      }
    } else if (F.st === 'ecoute') {
      Animal.tournerVers(F, F.pr.p, dt * 6);
      if (F.t <= 0) {
        F.st = 'saute';
        F.bo = 1;
        F.a0 = F.p.clone();
        F.a1 = Sphere.decalerVers(F.p, _tu1.copy(F.pr.p).sub(F.p), Math.min(0.03, Sphere.distance(F.p, F.pr.p)));
        if (!tuSec(F.a1)) F.a1 = F.a0;
        F.pr.pe = 1;
      }
    } else if (F.st === 'saute') {
      F.p
        .copy(F.a0)
        .lerp(F.a1, 1 - F.bo)
        .normalize();
      if (F.bo <= 0) {
        this.noter('renardplonge', F.p);
        lancerGerbe(0, F.p, ['#ffffff'], 8, 0.5, 0.9, 0.7, 0.035, 2);
        F.st = 'trotte';
        F.t = rnd(9, 16);
        F.tg = null;
      }
    } else if (F.st === 'dort') {
      if (F.t <= 0) {
        F.st = 'trotte';
        F.t = 3;
      }
    }
    for (const l of this.P) {
      l.t -= dt;
      l.moving = 0;
      const d = Sphere.plusProcheParmi([F, ...this.W.L], l.p, 0.035);
      if (l.st === 'fige') {
        if (d && !l.dg) {
          l.dg = 1;
          l.t = 5;
          this.noter('lagofige', l.p);
        }
        if (l.t <= 0) {
          l.dg = 0;
          l.st = 'marche';
          l.tg = Sphere.autourDe(l.p, 0.04, tuOk, 9);
          l.t = 9;
        }
      } else if (d || !l.tg || Animal.allerA(l, l.tg, 0.009, dt, 4, tuOk) || l.t <= 0) {
        l.st = 'fige';
        l.t = rnd(3, 7);
      }
    }
  }

  vivreRennes(dt) {
    const G = this.N;
    if (!G) return;
    G.t -= dt;
    const L = G.L,
      a = L[0];
    for (const m of L) m.moving = 0;
    if (G.st === 'broute') {
      for (const m of L)
        if (m.tg && (Animal.allerA(m, m.tg, 0.012, dt, 3, tuSec) || m.bl > 2)) {
          m.tg = null;
          m.bl = 0;
        }
      if (G.t <= 0) {
        G.st = 'file';
        G.but = [0, 1, 2, 3, 4].map(() => this.zone(0.26, a, 0.1)).sort((x, y) => x.dot(this.M.L[0].p) - y.dot(this.M.L[0].p))[0];
        G.t = 40;
        this.noter(this.bl > 0.6 ? 'rennefile' : 'renneclic', a.p);
      }
    } else {
      const f = Animal.allerA(a, G.but, 0.021, dt, 2, tuSec);
      for (let i = 1; i < L.length; i++) {
        const m = L[i],
          o = L[i - 1],
          d = Sphere.distance(m.p, o.p);
        if (d > 0.034) Animal.allerA(m, (m.k9 = o.p), Math.min(0.04, 0.021 + (d - 0.034) * 0.8), dt, 4, tuSec);
      }
      if (f || a.bl > 2.5 || G.t <= 0) {
        a.bl = 0;
        G.st = 'broute';
        G.t = rnd(14, 22);
        const P = [];
        for (const m of L) {
          m.bl = 0;
          m.tg = Sphere.placeLibre(a.p, 0.075, tuOk, P, 0.03) || null;
          if (m.tg) P.push(m.tg);
        }
        if (this.bl > 0.6) this.noter('rennecreuse', a.p);
      }
    }
  }

  vivreSternes(dt) {
    const S = this.S;
    if (!S || !vieDesManchots.C) return;
    const veut = ecosysteme.si === 1 || (ecosysteme.si === 0 && ecosysteme.f > 0.4),
      A = this.c,
      B = vieDesManchots.C.home;
    S.t -= dt;
    if (S.st === 'sur') {
      const c = S.ici ? A : B;
      for (const o of S.M) {
        o.a += dt * (0.32 + 0.05 * (o.i % 3));
        const r = 0.06 + 0.02 * Math.sin(o.a * 1.7 + o.ph),
          q = Sphere.decaler(c, r, o.a, _tu1);
        _tu2.copy(q).sub(o.p);
        o.p.lerp(q, Math.min(1, dt * 1.6)).normalize();
        _tu2.addScaledVector(o.p, -o.p.dot(_tu2));
        if (_tu2.lengthSq() > 1e-9) Animal.prendreLeCap(o, _tu2.normalize(), dt * 4);
        o.di = Math.max(0, o.di - dt);
        if (!o.di && Math.random() < dt * 0.04) o.di = 1.6;
        o.y = 0.75 + 0.15 * Math.sin(heureDuMonde * 0.8 + o.ph) - 0.5 * Math.sin(Math.PI * clamp(o.di / 1.6, 0, 1));
      }
      if (S.ici && !S.an && Regard.estAutour(A, 0.2)) {
        S.an = 1;
        this.noter('sterneete', S.M[0].p);
      }
      if (veut !== S.ici && S.t <= 0) {
        S.st = 'vol';
        S.u = 0;
        S.a = (S.ici ? A : B).clone();
        S.b = (S.ici ? B : A).clone();
        if (Sphere.distance(S.a, S.b) > 2.9) {
          S.m = _tu1.copy(contemplation.vc).addScaledVector(S.a, -S.a.dot(contemplation.vc)).normalize().clone();
        } else S.m = _tu1.copy(S.a).add(S.b).normalize().clone();
        this.noter('sternetour', S.a);
      }
    } else {
      S.u = Math.min(1, S.u + (dt * 0.055) / 3);
      const g = S.u < 0.5,
        x = g ? S.u * 2 : S.u * 2 - 1,
        a = g ? S.a : S.m,
        b = g ? S.m : S.b;
      lnArc(a, b, x, _tu1);
      lnDir(a, b, _tu1, _tu2);
      const X = _tu3.crossVectors(_tu1, _tu2).normalize().clone();
      for (const o of S.M) {
        o.p
          .copy(_tu1)
          .addScaledVector(_tu2, -0.012 * o.i)
          .addScaledVector(X, 0.022 * Math.sin(heureDuMonde * 0.6 + o.ph))
          .normalize();
        o.h.copy(_tu2);
        o.y = 1.3 + 0.12 * Math.sin(heureDuMonde + o.ph);
      }
      if (S.u >= 1) {
        S.st = 'sur';
        S.ici = !S.ici;
        S.t = 10;
        S.an = 0;
      }
    }
  }
}
const toundra = new Toundra();
const _tuA = new THREE.Matrix4(),
  _tuB = new THREE.Matrix4(),
  _tu1 = new V3(),
  _tu2 = new V3(),
  _tu3 = new V3(),
  _tuK = new THREE.Color();
const tuSec = q =>
    Planete.altitude(q) > 0.005 && Planete.altitude(q) < 0.13 && !(relief.on && Planete.estTropRaide(q)) && !Planete.estMouille(q, 0.006),
  tuOk = q => tuSec(q) && Sphere.distance(q, toundra.c) < TUR + 0.05;
/* 1 : manteau d'hiver, 0 : manteau d'été */
const tuBlanc = () =>
  ecosysteme.si === 3
    ? 1
    : ecosysteme.si === 2
      ? clamp(ecosysteme.f * 1.6 - 0.5, 0, 1)
      : ecosysteme.si === 0
        ? clamp(1.1 - ecosysteme.f * 1.7, 0, 1)
        : 0;

/* ---------- les bêtes ---------- */
class CielDeToundra {
  m = '#4a362a';
  c = '#6a4e3a';
  b = '#e8dcc4';
  r = '#8a7462';

  cote(k) {
    return [
      Forme.branche(new V3(k * 0.012, 0.052, 0.01), new V3(k * 0.05, 0.035, 0.012), 0.016, 0.012, this.b),
      Forme.branche(new V3(k * 0.05, 0.036, 0.012), new V3(k * 0.058, -0.005, 0.03), 0.012, 0.008, '#cdbd9e'),
      Forme.branche(new V3(k * 0.058, -0.004, 0.029), new V3(k * 0.072, 0.018, 0.052), 0.008, 0.0025, '#3a2c22')
    ];
  }
}
const cielDeToundra = new CielDeToundra();
const tuBois = k => [
  Forme.branche(new V3(k * 0.012, 0.045, -0.004), new V3(k * 0.04, 0.115, -0.035), 0.0062, 0.0052, '#a58c6c'),
  Forme.branche(new V3(k * 0.04, 0.114, -0.035), new V3(k * 0.05, 0.19, 0.01), 0.0052, 0.0036, '#a58c6c'),
  Forme.branche(new V3(k * 0.049, 0.185, 0.008), new V3(k * 0.035, 0.225, 0.04), 0.0036, 0.002, '#c9b494'),
  Forme.branche(new V3(k * 0.044, 0.14, -0.022), new V3(k * 0.062, 0.165, -0.06), 0.004, 0.002, '#c9b494'),
  Forme.branche(new V3(k * 0.014, 0.055, -0.002), new V3(k * 0.012, 0.075, 0.05), 0.004, 0.002, '#c9b494')
];
const tuQd = {
  mus: {
    y: 0.165,
    hy: 0.02,
    hz: 0.15,
    lx: 0.05,
    ly: 0.07,
    lf: 0.085,
    lb: -0.09,
    f: 8,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.115, 11, 8), cielDeToundra.m, Forme.place(0, 0.015, -0.01, 0.84, 0.9, 1.45)],
        [Forme.sphere(0.09, 9, 7), cielDeToundra.c, Forme.place(0, 0.06, 0.055, 0.85, 0.8, 1.05)],
        [Forme.sphere(0.06, 8, 6), '#c9b08c', Forme.place(0, 0.092, -0.035, 0.85, 0.5, 1.3)],
        ...Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * TAU;
          return [
            Forme.cone(0.034, 0.11, 5),
            i % 2 ? cielDeToundra.m : '#5a4232',
            Forme.place(Math.sin(a) * 0.075, -0.075, Math.cos(a) * 0.135 - 0.01, 1, 1, 1, Math.PI)
          ];
        })
      ]),
      TUN.mu,
      0.012
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.055, 9, 7), cielDeToundra.m, Forme.place(0, 0.008, 0.018, 0.9, 1, 1.1)],
        [Forme.sphere(0.036, 8, 6), '#5a4232', Forme.place(0, -0.018, 0.066, 0.9, 0.9, 1)],
        [Forme.sphere(0.022, 7, 5), '#d8c8b0', Forme.place(0, -0.024, 0.09, 1.1, 0.8, 0.5)],
        [Forme.sphere(0.026, 7, 5), cielDeToundra.b, Forme.place(0, 0.05, 0.02, 1.3, 0.55, 0.9)],
        ...cielDeToundra.cote(1),
        ...cielDeToundra.cote(-1),
        ...Forme.oeil(0.04, 0.016, 0.048, 0.0066)
      ]),
      TUN.mu,
      0.009
    ),
    P: Forme.enNombreAvecContour(jgPa(0.021, 0.09, '#d8ccb4', '#2c221c'), TUN.mu * 4, 0.007)
  },
  muv: {
    y: 0.165,
    hy: 0.02,
    hz: 0.14,
    lx: 0.046,
    ly: 0.06,
    lf: 0.08,
    lb: -0.085,
    f: 11,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.112, 11, 8), '#5a4232', Forme.place(0, 0.01, -0.01, 0.86, 0.9, 1.35)],
        [Forme.sphere(0.085, 9, 7), '#6f523c', Forme.place(0, 0.045, 0.04, 0.85, 0.8, 1.05)],
        ...Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * TAU;
          return [
            Forme.cone(0.034, 0.08, 5),
            i % 2 ? '#5a4232' : '#6a4e3a',
            Forme.place(Math.sin(a) * 0.07, -0.06, Math.cos(a) * 0.115 - 0.01, 1, 1, 1, Math.PI)
          ];
        })
      ]),
      2,
      0.012
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.06, 9, 7), '#5a4232', Forme.place(0, 0.01, 0.018, 0.95, 1, 1.05)],
        [Forme.sphere(0.036, 8, 6), '#7a5c46', Forme.place(0, -0.012, 0.066, 0.95, 0.9, 0.9)],
        ...jgOr(0.052, 0.03, -0.006, 0.016, '#5a4232', '#c9b08c'),
        ...Forme.oeil(0.04, 0.02, 0.05, 0.0082)
      ]),
      2,
      0.009
    ),
    P: Forme.enNombreAvecContour(jgPa(0.021, 0.1, '#d8ccb4', '#2c221c'), 8, 0.007)
  },
  lar: {
    y: 0.155,
    hy: 0.045,
    hz: 0.14,
    lx: 0.034,
    ly: 0.03,
    lf: 0.08,
    lb: -0.085,
    qy: 0.02,
    qz: -0.13,
    f: 11,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.068, 10, 8), '#f4f1ea', Forme.place(0, 0, -0.005, 0.82, 0.95, 1.75)],
        [Forme.sphere(0.064, 9, 7), '#ffffff', Forme.place(0, 0.01, 0.08, 0.92, 1.05, 0.95)],
        [Forme.sphere(0.05, 8, 6), '#dcd6ca', Forme.place(0, 0.035, -0.02, 0.7, 0.6, 1.8)]
      ]),
      3,
      0.009
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.043, 9, 7), '#f4f1ea', Forme.place(0, 0.012, 0.01, 1, 0.92, 1)],
        [Forme.sphere(0.022, 8, 6), '#ffffff', Forme.place(0, -0.002, 0.056, 0.85, 0.75, 1.4)],
        [Forme.sphere(0.008, 6, 4), '#1a1614', Forme.place(0, 0.008, 0.085)],
        ...[1, -1].map(k => [Forme.cone(0.016, 0.038, 4), '#e8e2d6', Forme.place(k * 0.026, 0.056, -0.004, 1, 1, 0.5)]),
        ...Forme.oeil(0.0195, 0.02, 0.044, 0.0058, '#ffc83a')
      ]),
      3,
      0.007
    ),
    P: Forme.enNombreAvecContour(jgPa(0.0145, 0.118, '#f4f1ea', '#e4ddd0'), 12, 0.006),
    Q: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.026, 8, 6), '#f4f1ea', Forme.place(0, -0.012, -0.05, 0.8, 0.85, 2.3, -0.45)],
        [Forme.sphere(0.016, 6, 5), '#b8b0a4', Forme.place(0, -0.035, -0.105, 0.8, 0.8, 1.3, -0.45)]
      ]),
      3,
      0.006
    )
  },
  rpo: {
    y: 0.088,
    hy: 0.032,
    hz: 0.078,
    lx: 0.02,
    ly: 0.02,
    lf: 0.045,
    lb: -0.045,
    qy: 0.012,
    qz: -0.07,
    f: 15,
    C: Forme.enNombreAvecContour(
      Forme.assembler([[Forme.sphere(0.046, 9, 7), '#ffffff', Forme.place(0, 0, -0.004, 0.88, 0.95, 1.6)]]),
      1,
      0.006
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.031, 9, 7), '#ffffff', Forme.place(0, 0.008, 0.006, 1.02, 0.92, 1)],
        [Forme.sphere(0.014, 7, 5), '#ffffff', Forme.place(0, -0.002, 0.035, 0.85, 0.75, 1.35)],
        [Forme.sphere(0.0055, 5, 4), '#1a1614', Forme.place(0, 0.003, 0.053)],
        ...[1, -1].map(k => [Forme.sphere(0.0125, 6, 5), '#ffffff', Forme.place(k * 0.0195, 0.036, -0.002, 1, 1.1, 0.5)]),
        ...Forme.oeil(0.0135, 0.013, 0.029, 0.005)
      ]),
      1,
      0.005
    ),
    P: Forme.enNombreAvecContour(jgPa(0.0095, 0.062, '#ffffff', '#f0ece4'), 4, 0.004),
    Q: Forme.enNombreAvecContour(
      Forme.assembler([[Forme.sphere(0.03, 8, 6), '#ffffff', Forme.place(0, 0.004, -0.055, 0.85, 0.85, 1.9)]]),
      1,
      0.005
    )
  },
  ren: {
    y: 0.2,
    hy: 0.07,
    hz: 0.15,
    lx: 0.036,
    ly: 0.035,
    lf: 0.09,
    lb: -0.095,
    f: 9,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.082, 10, 8), cielDeToundra.r, Forme.place(0, 0, -0.01, 0.8, 0.92, 1.6)],
        [Forme.sphere(0.052, 9, 7), '#f0e8da', Forme.place(0, 0.03, 0.105, 0.8, 1.35, 0.85, 0.5)],
        [Forme.sphere(0.045, 8, 6), '#f0e8da', Forme.place(0, 0.0, -0.125, 0.9, 0.9, 0.7)],
        [Forme.sphere(0.062, 8, 6), '#a8927e', Forme.place(0, -0.03, 0, 0.8, 0.7, 1.6)]
      ]),
      TUN.re,
      0.009
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.036, 9, 7), cielDeToundra.r, Forme.place(0, 0.012, 0.012, 0.88, 1, 1.15)],
        [Forme.sphere(0.024, 8, 6), '#6a5646', Forme.place(0, -0.006, 0.052, 0.9, 0.9, 1.3)],
        [Forme.sphere(0.015, 7, 5), '#efe6d8', Forme.place(0, -0.008, 0.076, 1.05, 0.9, 0.6)],
        ...jgOr(0.034, 0.03, -0.012, 0.014, cielDeToundra.r, '#efe6d8'),
        ...tuBois(1),
        ...tuBois(-1),
        ...Forme.oeil(0.026, 0.018, 0.036, 0.0058)
      ]),
      TUN.re,
      0.006
    ),
    P: Forme.enNombreAvecContour(jgPa(0.0145, 0.158, cielDeToundra.r, '#3a2c22', 1.5), TUN.re * 4, 0.006)
  }
};
const tuLeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.019, 8, 6), '#c98a4a', Forme.place(0, 0.0145, 0, 0.92, 0.85, 1.35)],
      [Forme.sphere(0.0135, 7, 5), '#3a2a20', Forme.place(0, 0.021, -0.002, 0.6, 0.5, 1.7)],
      [Forme.sphere(0.013, 7, 5), '#e8c89a', Forme.place(0, 0.013, 0.019, 1, 0.9, 0.9)],
      [Forme.sphere(0.003, 4, 3), '#e88a8a', Forme.place(0, 0.014, 0.031)],
      ...[1, -1].map(k => [Forme.sphere(0.0045, 5, 4), '#8a5a34', Forme.place(k * 0.01, 0.024, 0.012)]),
      ...Forme.oeil(0.0075, 0.0185, 0.0265, 0.0026)
    ]),
    TUN.le,
    0.003
  ),
  tuTr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.016, 7, 4), '#ffffff', Forme.place(0, 0.001, 0, 1.2, 0.35, 1.2)],
      [Forme.sphere(0.009, 7, 4), '#3a4048', Forme.place(0, 0.005, 0.003, 1, 0.35, 1)]
    ]),
    6,
    0.002
  );
const tuHaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.048, 10, 8), '#ffffff', Forme.place(0, 0.06, 0, 0.95, 1.22, 0.95)],
      ...Array.from({ length: 12 }, (_, i) => [
        Forme.boite(0.012, 0.0035, 0.003),
        '#7a746c',
        Forme.place(
          Math.sin(i * 0.9 - 2.4 + (i % 3)) * 0.043,
          0.045 + 0.009 * (i % 4),
          -0.02 + Math.cos(i * 1.1) * 0.012 - 0.018,
          1,
          1,
          1,
          0,
          i
        )
      ]),
      [Forme.boite(0.034, 0.008, 0.05), '#f4f2ee', Forme.place(0, 0.022, -0.045, 1, 1, 1, 0.5)],
      ...[1, -1].map(k => [Forme.sphere(0.013, 6, 4), '#ffffff', Forme.place(k * 0.016, 0.008, 0.012, 1, 0.7, 1.5)])
    ]),
    1,
    0.006
  ),
  tuHaH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.036, 10, 8), '#ffffff', Forme.place(0, 0.012, 0, 1.05, 0.92, 0.95)],
      [Forme.sphere(0.029, 9, 6), '#f6f4f0', Forme.place(0, 0.008, 0.012, 1.1, 0.85, 0.8)],
      [Forme.cone(0.0055, 0.014, 5), '#2a2622', Forme.place(0, 0.003, 0.037, 1, 1, 1, Math.PI / 2 + 0.6)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0098, 8, 6), '#ffcf2e', Forme.place(k * 0.0145, 0.013, 0.0265, 1, 1, 0.6)],
        [Forme.sphere(0.0054, 6, 5), '#17130f', Forme.place(k * 0.0147, 0.013, 0.0315)],
        [Forme.sphere(0.0019, 4, 3), '#ffffff', Forme.place(k * 0.0165, 0.0155, 0.0355)]
      ])
    ]),
    1,
    0.005
  );
const tuBut = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.11, 9, 6), '#7a7a5c', Forme.place(0, -0.03, 0, 1.2, 0.8, 1.1)],
      [Forme.sphere(0.05, 7, 5), '#a08a4e', Forme.place(0.04, 0.035, 0.02, 1.3, 0.35, 1.1)],
      [Forme.sphere(0.04, 7, 5), '#8f9a62', Forme.place(-0.045, 0.03, -0.02, 1.3, 0.35, 1.1)]
    ]),
    1,
    0.008
  ),
  tuLaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.032, 9, 7), '#ffffff', Forme.place(0, 0.032, 0, 0.9, 0.85, 1.25)],
      [Forme.sphere(0.0165, 8, 6), '#ffffff', Forme.place(0, 0.062, 0.026)],
      [Forme.cone(0.004, 0.011, 5), '#2a2622', Forme.place(0, 0.06, 0.043, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.018, 0.004, 0.03), '#2a2622', Forme.place(0, 0.034, -0.044, 1, 1, 1, 0.25)],
      ...[1, -1].map(k => [Forme.sphere(0.0035, 5, 4), '#e8382e', Forme.place(k * 0.009, 0.073, 0.027, 1.2, 0.5, 1)]),
      ...[1, -1].map(k => [Forme.cylindre(0.0045, 0.004, 0.02, 5), '#ffffff', Forme.place(k * 0.011, 0.008, 0.002)]),
      ...Forme.oeil(0.0128, 0.064, 0.031, 0.0026)
    ]),
    3,
    0.004
  );
const tuStC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.017, 8, 6), '#f4f6f8', Forme.place(0, 0, 0, 0.85, 0.85, 1.7)],
    [Forme.sphere(0.012, 8, 6), '#f4f6f8', Forme.place(0, 0.006, 0.024)],
    [Forme.sphere(0.0118, 7, 5), '#1c1c22', Forme.place(0, 0.0095, 0.023, 1.02, 0.65, 1.05)],
    [Forme.cone(0.003, 0.024, 4), '#e8382e', Forme.place(0, 0.004, 0.044, 1, 1, 1, Math.PI / 2)],
    ...[1, -1].map(k => [Forme.cone(0.0045, 0.06, 4), '#f4f6f8', Forme.place(k * 0.009, 0, -0.045, 1, 1, 0.35, -Math.PI / 2, 0, k * 0.16)]),
    ...Forme.oeil(0.0085, 0.008, 0.031, 0.0018)
  ]),
  TUN.st,
  0.003
);
const tuTap = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.1, 0.1, 0.004, 9), '#ffffff', Forme.place(0, 0.002, 0)],
      [Forme.cylindre(0.055, 0.055, 0.004, 7), '#f0f0e0', Forme.place(0.05, 0.004, 0.03)]
    ]),
    TUN.ta,
    Forme.matiere(1)
  ),
  tuLin = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.0024, 0.062, 4), '#7a8a4e', Forme.place(0, 0.031, 0)],
      [Forme.sphere(0.0105, 7, 5), '#ffffff', Forme.place(0, 0.066, 0, 0.95, 1.25, 0.95)],
      [Forme.cylindre(0.0016, 0.002, 0.045, 4), '#7a8a4e', Forme.place(0.014, 0.022, 0.008)],
      [Forme.sphere(0.0085, 6, 5), '#ffffff', Forme.place(0.014, 0.048, 0.008, 0.95, 1.25, 0.95)]
    ]),
    TUN.li,
    0.002
  ),
  tuPav = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.002, 0.045, 4), '#6f8a4a', Forme.place(0, 0.022, 0)],
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.0115, 6, 4),
        '#ffd83e',
        Forme.place(Math.cos(i * 1.57) * 0.0085, 0.05, Math.sin(i * 1.57) * 0.0085, 1, 0.35, 0.9, 0, -i * 1.57, 0.55)
      ]),
      [Forme.sphere(0.004, 5, 4), '#8a9a3e', Forme.place(0, 0.049, 0)]
    ]),
    TUN.pa,
    0.002
  );
const tuAll = [
  ...Object.values(tuQd).flatMap(S => [S.C, S.H, S.P, ...(S.Q ? [S.Q] : [])]),
  tuLeC,
  tuTr,
  tuHaC,
  tuHaH,
  tuBut,
  tuLaC,
  tuStC,
  tuTap,
  tuLin,
  tuPav
];

/* ---------- le lieu ---------- */

/* ---------- les bœufs musqués et les loups blancs ---------- */

/* ---------- le renard, les lemmings, le harfang, le lagopède ---------- */

/* ---------- les rennes, les sternes ---------- */

/* ---------- le dessin ---------- */

/* ---------- la légende ---------- */

toundra.brancher();
