class SavaneEtLagune {
  on = 0;
  G = null;
  W = [];
  E = [];
  F = null;
  D = null;
  Q = null;
  B = null;
  N = [];
  st = {};

  recommencer() {
    Object.assign(this, {
      on: 0,
      G: null,
      W: [],
      E: [],
      F: null,
      D: null,
      Q: null,
      B: null,
      N: [],
      st: {
        puits: 0,
        boit: 0,
        cercle: 0,
        garde: 0,
        recueil: 0,
        parade: 0,
        envol: 0,
        vrai: 0,
        ruse: 0,
        rate: 0,
        cobra: 0,
        pique: 0,
        pris: 0,
        poudre: 0
      }
    });
    for (const m of svAll) m.count = 0;
  }

  choisir(G, dt) {
    const M0 = G.M[0];
    G.a0 = rnd(0, TAU);
    for (const e of G.M) e.but = null;
    if (naissances.route(G)) return;
    const os = betes.carcass.find(
      c => c.t > 20 && !G.vus.includes(c) && c.p.dot(M0.p) > Math.cos(0.5) && Planete.convientAuxElephants(c.p)
    );
    if (os) {
      G.vus.push(os);
      G.os = os;
      G.suite = 'recueil';
      G.tg = Sphere.decaler(os.p, 0.075, rnd(0, TAU), new V3());
      if (!Planete.convientAuxElephants(G.tg)) G.tg = os.p.clone();
      G.st = 'marche';
      G.t = 60;
      return;
    }
    if (G.soif > 0.6) {
      let W = this.W.find(w => w.t > 60 && w.p.dot(M0.p) > Math.cos(0.6));
      if (!W) W = naissances.puits(G, M0);
      if (!W) {
        const q =
          Sphere.chercherLieu(
            q =>
              convientAuxSuricates(q) &&
              Planete.altitude(q) > 0.012 &&
              Planete.convientAuxElephants(q) &&
              !(vieDesSuricates.C && vieDesSuricates.C.p.dot(q) > Math.cos(0.17)) &&
              !Planete.estMouille(q, 0.02) &&
              !cercleDeVie.L.some(l => l.on && l.p.dot(q) > Math.cos(0.08)),
            300,
            M0.p,
            0.34
          ) || Sphere.chercherLieu(q => convientAuxSuricates(q) && Planete.convientAuxElephants(q), 200, G.c, 0.28);
        if (q) {
          W = { p: q, h: Sphere.capAuHasard(q), k: 0, t: 200, n: 0, vu: {} };
          this.W.push(W);
          if (this.W.length > 3) this.W.shift();
        }
      }
      if (W) {
        G.W = W;
        G.suite = 'puits';
        G.tg = Sphere.decaler(W.p, 0.066, rnd(0, TAU), new V3());
        G.st = 'marche';
        G.t = 70;
        return;
      }
    }
    G.suite = Math.random() < 0.3 ? 'poudre' : 'broute';
    G.mnV = { t: 0, n: 0, a: Sphere.autourDe(M0.p, 0.2, Planete.convientAuxElephants, 12) || M0.p.clone() };
    G.tg = Sphere.autourDe(M0.p.dot(G.c) > Math.cos(0.42) ? M0.p : G.c, 0.36 * M0.voirAuLoin(), svLibre, 60) || G.c0.clone();
    G.st = 'marche';
    G.t = 55;
  }

  vivreElephants(dt) {
    const G = this.G;
    if (!G) return;
    const M = G.M,
      M0 = G.M[0],
      S = G.S,
      nuit = Horloge.faitNuit(M0.p);
    G.t -= dt;
    G.cd = Math.max(0, G.cd - dt);
    G.soif = Math.min(1, G.soif + (dt / 150) * (ecosysteme.si === 1 ? 1.5 : 1));
    if (Planete.pleut(M0.p)) G.soif = Math.max(0, G.soif - dt * 0.05);
    for (const e of M) {
      e.moving = 0;
      e.t -= dt;
      e.bar = Math.max(0, (e.bar || 0) - dt);
      if (!e.petit && (e.dg -= dt) <= 0 && G.st !== 'cercle') {
        e.dg = rnd(70, 130);
        cercleDeLaVie.crotte(e, 1);
      }
    }
    /* les garde-bœufs voient venir de plus loin : s'ils sont là, l'alerte part plus tôt */
    if (!(G.cd > 0) && G.st !== 'cercle') {
      const gd = this.E.some(b => ['sol', 'dos'].includes(b.st) && b.p.dot(M0.p) > Math.cos(0.16)),
        th = Sphere.plusProcheParmi(svPred(), M0.p, gd ? 0.24 : 0.14);
      if (th) {
        G.st = 'cercle';
        G.t = 16;
        G.th = th;
        G.a0 = rnd(0, TAU);
        G.cc = S ? S.p.clone() : M0.p.clone();
        this.st.cercle++;
        contemplation.evenement('rempart', M0.p);
        Carnet.remarquer('rempart', M0.p);
        Sons.bruit('barrit', M0.p);
        M0.bar = 2.4;
        if (gd) {
          this.st.garde++;
          contemplation.evenement('gardeboeuf', M0.p);
          Carnet.remarquer('gardeboeuf', M0.p);
          for (const b of this.E) if (b.st === 'sol' || b.st === 'dos') svSaute(b, rnd(0, 0.8));
        }
      }
    }
    for (let i = 0; i < M.length; i++)
      for (let j = i + 1; j < M.length; j++) {
        const a = M[i],
          b = M[j],
          d = a.p.distanceTo(b.p),
          m = a.petit || b.petit ? 0.046 : 0.064;
        if (d > m) continue;
        _oa.copy(a.p).sub(b.p);
        if (d < 1e-6) _oa.copy(Sphere.capAuHasard(a.p));
        _oa.normalize().multiplyScalar(Math.min(m - d, 0.02 * dt));
        _ob.copy(a.p).add(_oa).normalize();
        if (Planete.convientAuxElephants(_ob)) a.p.copy(_ob);
        _ob.copy(b.p).sub(_oa).normalize();
        if (Planete.convientAuxElephants(_ob)) b.p.copy(_ob);
      }
    /* la tempête de sable ou l'orage : on se serre autour du petit */
    if (!(G.cd > 0) && G.st !== 'cercle' && (orages.entrer(M0.p, 'sable') || orages.entrer(M0.p, 'orage'))) {
      G.st = 'cercle';
      G.t = 20;
      G.th = null;
      G.a0 = rnd(0, TAU);
      G.cc = S ? S.p.clone() : M0.p.clone();
      G.temp = 1;
      this.st.cercle++;
      contemplation.evenement('rempart', M0.p);
      Carnet.remarquer('rempart', M0.p);
      Sons.bruit('barrit', M0.p);
      M0.bar = 2;
    }
    if (nuit && !G.R && !['cercle', 'repos'].includes(G.st)) {
      G.st = 'repos';
      G.cc = M0.p.clone();
      G.a0 = rnd(0, TAU);
    }
    if (G.st === 'repos' && !nuit) {
      G.st = 'broute';
      G.t = rnd(6, 12);
      for (const e of M) e.but = null;
    }
    if (G.st === 'cercle') {
      const n = M.length - (S ? 1 : 0);
      let j = 0;
      if (S) svVa(S, G.cc, 0.02, dt);
      for (const e of M) {
        if (e === S) continue;
        const i = j++;
        svRond(G.cc, 0.068, i, n, G.a0, _sp);
        if (!Planete.convientAuxElephants(_sp)) _sp.copy(G.cc);
        if (svVa(e, _sp, 0.022, dt)) {
          _sq.copy(e.p).multiplyScalar(2).sub(G.cc).normalize();
          const f = G.th && G.th.p.dot(e.p) > Math.cos(0.24) && _sq.dot(G.th.p) > G.cc.dot(G.th.p);
          Animal.orienter(e, f ? G.th.p : _sq, Math.min(1, dt * 2));
        }
      }
      const P = betes.pack,
        th = G.th;
      if (th && th.p.dot(M0.p) > Math.cos(0.13) && !(M0.bar > 0)) {
        M0.bar = 2.4;
        Sons.bruit('barrit', M0.p);
        if (P && P.st === 'hunt' && betes.wolves.includes(th) && !(P.prey && P.prey.p.dot(M0.p) > Math.cos(0.05))) {
          P.st = 'roam';
          P.cd = rnd(30, 50);
          P.prey = null;
          P.tg = null;
        }
      }
      if (G.t <= 0 || (G.t < 9 && !Sphere.plusProcheParmi(svPred(), M0.p, 0.26))) {
        G.st = 'broute';
        G.t = rnd(12, 20);
        G.cd = 45;
        for (const e of M) e.but = null;
      }
      return;
    }
    if (G.st === 'repos') {
      let j = 0;
      const n = M.length - (S ? 1 : 0);
      if (S) svVa(S, G.cc, 0.008, dt);
      for (const e of M) {
        if (e === S) continue;
        svRond(G.cc, 0.056, j++, n, G.a0, _sp);
        if (Planete.convientAuxElephants(_sp)) svVa(e, _sp, 0.008, dt);
      }
      return;
    }
    if (G.st !== 'marche') G.mnV = null;
    else if (meneurs.voter(G, dt)) return;
    if (G.st === 'marche') {
      const v = G.R ? 0.0135 : 0.0095,
        cp = meneurs.compter(G, dt);
      if (!cp && (svVa(M0, G.tg, v, dt) || G.t <= 0 || M0.stall > 2)) {
        G.st = G.suite;
        G.t = G.R ? 1.2 : { puits: 46, broute: rnd(24, 40), poudre: 16, recueil: 17 }[G.suite];
        G.pk = 0;
        for (const e of M) e.but = null;
        if (G.st === 'recueil') {
          if (Sphere.distance(M0.p, G.os.p) > 0.16) {
            G.st = 'broute';
            return;
          }
          this.st.recueil++;
          contemplation.evenement('recueil', M0.p);
          Carnet.remarquer('recueil', M0.p);
        }
        return;
      }
      /* en file : chacun dans les pas du précédent, le petit tient la queue de sa mère */
      const O = [M0, M[1], S, ...M.slice(2)].filter((e, i, L) => e && L.indexOf(e) === i);
      for (let i = 1; i < O.length; i++) {
        const a = O[i - 1],
          e = O[i],
          g = e.petit || a.petit ? 0.1 : 0.128;
        _sp.copy(a.p).addScaledVector(a.head, -g).normalize();
        if (!Planete.convientAuxElephants(_sp)) _sp.copy(a.p);
        if (Sphere.distance(e.p, a.p) > g * 0.8) svVa(e, _sp, v * 1.12, dt);
        e.tient = e.petit && Sphere.distance(e.p, a.p) < 0.108 && e.moving;
      }
      return;
    }
    if (S) S.tient = 0;
    if (G.st === 'broute' || G.st === 'poudre') {
      for (const e of M) {
        if (e.petit) {
          /* le petit charge les oiseaux, pour rire */ const b = this.E.find(b => b.st === 'sol' && b.p.dot(e.p) > Math.cos(0.09));
          if (e.jeu > 0) {
            e.jeu -= dt;
            if (e.pr && e.pr.st === 'sol') {
              svVa(e, e.pr.p, 0.024, dt);
              if (Sphere.distance(e.p, e.pr.p) < 0.022) {
                svSaute(e.pr, 0);
                e.jeu = 0;
                e.bar = 0.9;
                contemplation.evenement('charge2', e.p);
              }
            } else e.jeu = 0;
            continue;
          }
          if (b && G.st === 'broute' && Math.random() < dt * 0.05) {
            e.jeu = 5;
            e.pr = b;
            continue;
          }
        }
        if (!e.but || (e.t <= 0 && e.la)) {
          const near = e.petit ? M[1].p : e.i ? M0.p : e.p;
          e.but =
            Sphere.autourDe(
              near,
              e.petit ? 0.12 : 0.2,
              q =>
                svLibre(q) &&
                Sphere.cheminLibre(e.p, q, Planete.convientAuxElephants) &&
                !M.some(o => o !== e && (o.but || o.p).dot(q) > Math.cos(o.petit || e.petit ? 0.09 : 0.13)),
              14
            ) || e.p.clone();
          e.la = 0;
        }
        if (!e.la) {
          if (svVa(e, e.but, 0.0105, dt)) {
            e.la = 1;
            e.t = rnd(7, 15);
          }
        } else if (G.st === 'poudre' && !(e.pou > 0) && Math.random() < dt * 0.3) {
          e.pou = 2.2;
        }
        if (e.pou > 0) {
          const p0 = e.pou;
          e.pou -= dt;
          if (p0 > 1.1 && e.pou <= 1.1 && e.p.dot(contemplation.vc) > 0.8) {
            for (let i = 0; i < 3; i++)
              lancerGerbe(
                0,
                Sphere.decaler(e.p, 0.012 * i, i * 2, _sq),
                ['#e2c48c', '#d2ae70', '#efdcae'],
                SUR_TELEPHONE ? 4 : 7,
                0.5,
                1.6 + 0.3 * i,
                1.5,
                0.1,
                1.2
              );
            Sons.bruit('souffle', e.p);
            this.st.poudre++;
            if (G.st === 'poudre') {
              if (!G.pk) {
                G.pk = 1;
                contemplation.evenement('poudre', e.p);
              }
              Carnet.remarquer('poudre', e.p);
            }
          }
        }
      }
      if (G.t <= 0) this.choisir(G, dt);
      return;
    }
    if (G.st === 'puits') {
      const W = G.W,
        n = M.length;
      if (!W) {
        G.st = 'broute';
        G.t = 10;
        return;
      }
      W.t = Math.max(W.t, 60);
      for (const e of M) {
        const r = e.petit ? 0.06 : 0.086;
        svRond(W.p, r, e.i, n, G.a0, _sp);
        if (W.k < 1 && e.i) svRond(W.p, 0.11, e.i, n, G.a0, _sp);
        e.boit = 0;
        /* sa place est dans l'eau : au bord du cercle, là où il est, sans se serrer sur le puits */
        if (!Planete.convientAuxElephants(_sp)) _sp.copy(Sphere.decalerVers(W.p, e.p, r));
        const pr = svVa(e, _sp, 0.012, dt),
          dw = Sphere.distance(e.p, W.p);
        e.at = !pr && dw < 0.115 && dw > 0.04 && e.p.dot(W.p) ? (e.at || 0) + dt : 0;
        if (pr || e.at > 5) {
          e.moving = 0;
          Animal.orienter(e, W.p, Math.min(1, dt * 2));
          if (!e.i && W.k < 1) {
            e.creuse = 1;
            W.k = Math.min(1, W.k + dt / 11);
            if (Math.random() < dt * 5 && e.p.dot(contemplation.vc) > 0.8)
              lancerGerbe(0, W.p, ['#d9b06a', '#c49a55'], 2, 0.8, 1.1, 0.7, 0.07, 3);
            if (W.k >= 1) {
              this.st.puits++;
              W.t = 210;
              contemplation.evenement('puits', W.p);
              Carnet.remarquer('puits', W.p);
              Sons.bruit('drink', W.p);
              G.t = 24;
            }
          } else if (W.k >= 1) e.boit = 1;
        }
        if (W.k >= 1) e.creuse = 0;
      }
      if (G.t <= 0) {
        for (const e of M) {
          e.boit = e.creuse = 0;
          e.but = null;
        }
        G.soif = 0;
        G.st = Math.random() < 0.75 ? 'poudre' : 'broute';
        G.t = 18;
        G.pk = 0;
      }
      return;
    }
    if (G.st === 'recueil') {
      const c = G.os.p;
      for (const e of M) {
        svRond(c, e.petit ? 0.06 : 0.078, e.i, M.length, G.a0, _sp);
        if (!Planete.convientAuxElephants(_sp)) continue;
        if (svVa(e, _sp, 0.009, dt)) Animal.orienter(e, c, Math.min(1, dt * 2));
      }
      if (G.t <= 0) {
        G.st = 'broute';
        G.t = rnd(8, 14);
        for (const e of M) e.but = null;
        G.vus = G.vus.filter(v => betes.carcass.includes(v));
      }
    }
  }

  /* le puits reste : les autres y viennent quand les éléphants sont partis */
  vivrePuits(dt) {
    for (const W of this.W) {
      if (W.k >= 1) W.t -= dt * (ecosysteme.si === 1 ? 1.4 : 1);
      else if (!(this.G && this.G.W === W)) W.t -= dt * 4;
    }
    if (this.W.some(w => w.t <= 0)) this.W = this.W.filter(w => w.t > 0);
    const G = this.G;
    for (const e of contemplation.walkers) {
      if (e.kind !== 'camel') continue;
      e.sf = (e.sf ?? rnd(10, 60)) - dt;
      if (e.pt) {
        const W = e.pt;
        if (!this.W.includes(W) || e.st === 'rest' || (e.ptT -= dt) < 0) {
          e.pt = null;
          e.sf = rnd(40, 80);
          continue;
        }
        const d = Sphere.distance(e.p, W.p);
        if (d < 0.07) {
          Animal.orienter(e, W.p, Math.min(1, dt * 2));
          if (!e.pb) {
            e.pb = 1;
            e.st = 'graze';
            e.t = e.ptT = rnd(9, 14);
            e.tg = null;
            this.st.boit++;
            W.n++;
            contemplation.evenement('puits2', W.p);
            Carnet.remarquer('puits2', W.p);
          }
        } else if (e.st === 'graze' && !e.pb) e.t = 0;
        continue;
      }
      if (e.sf <= 0 && !Horloge.faitNuit(e.p) && e.st !== 'rest') {
        e.sf = 12;
        const W = this.W.find(w => w.k >= 1 && w.p.dot(e.p) > Math.cos(0.65));
        if (W && !(G && G.st === 'puits' && G.W === W)) {
          e.pt = W;
          e.pb = 0;
          e.ptT = 70;
          e.st = 'walk';
          e.tg = Sphere.decaler(W.p, 0.055, rnd(0, TAU), new V3());
        }
      }
    }
  }

  garder(dt) {
    const G = this.G;
    if (!G) return;
    const cal = G.st !== 'cercle';
    for (const b of this.E) {
      b.moving = 0;
      b.g = Math.max(0, b.g - dt);
      if (b.st === 'vole') {
        b.k = Math.min(1, b.k);
        if (b.nx === 'dos') b.to.copy(b.ho.p);
        if (b.battreEnVol(dt) && b.st !== 'vole') b.t = b.st === 'dos' ? rnd(10, 24) : rnd(12, 40);
        continue;
      }
      b.t -= dt;
      const h = b.ho,
        nt = Horloge.faitNuit(b.p);
      if (b.saut > 0 && (b.saut -= dt) <= 0) {
        const q = Sphere.autourDe(h.p, 0.14, Planete.convientAuxElephants, 12);
        if (q) {
          alliances.sEnvolerVers(b, q, Planete.rayonDuSol(q), 'sol');
          b.dur *= 0.8;
          continue;
        }
      }
      if (nt && b.st !== 'perche') {
        const t = Sphere.plusProche(arbres, b.p, 0.5, t => t.amt >= 1.2 && !t.dead && !t.sap);
        if (t) {
          b.tr = t;
          const L = Perchoirs.de(t),
            q = Perchoirs.placer(t, L[(b.i * 3) % L.length], new V3()),
            y = q.length() + 0.02;
          alliances.sEnvolerVers(b, q.normalize(), y, 'perche');
          continue;
        }
      }
      if (b.st === 'perche') {
        if ((!nt && b.t <= 0) || (b.tr && (b.tr.dead || b.tr.amt < 1))) {
          const q = Sphere.autourDe(h.p, 0.08, Planete.convientAuxElephants, 12);
          if (q) alliances.sEnvolerVers(b, q, Planete.rayonDuSol(q), 'sol');
        }
        continue;
      }
      if (b.st === 'dos') {
        b.p.copy(h.p).addScaledVector(h.head, -0.012).normalize();
        b.y = h.hauteurDuDos();
        Animal.orienter(b, _sp.copy(h.p).addScaledVector(h.head, 0.1), 1);
        if (b.t <= 0 && cal && !nt) {
          const q = Sphere.autourDe(h.p, 0.06, Planete.convientAuxElephants, 12);
          if (q) alliances.sEnvolerVers(b, q, Planete.rayonDuSol(q), 'sol');
        }
        continue;
      }
      b.y = Planete.rayonDuSol(b.p);
      const d = Sphere.distance(b.p, h.p);
      if (d > 0.2) {
        const q = Sphere.autourDe(h.p, 0.07, Planete.convientAuxElephants, 12);
        if (q) alliances.sEnvolerVers(b, q, Planete.rayonDuSol(q), 'sol');
        continue;
      }
      if (b.t <= 0) {
        const L = G.M.filter(e => !e.petit);
        if (
          cal &&
          Math.random() < 0.35 &&
          !this.E.some(o => o !== b && (o.st === 'dos' || (o.nx === 'dos' && o.st === 'vole')) && o.ho === h)
        ) {
          alliances.sEnvolerVers(b, h.p, h.hauteurDuDos(), 'dos');
          continue;
        }
        b.ho = pick(L);
        b.t = rnd(12, 30);
      }
      if (!b.tg || (b.tt = (b.tt || 0) - dt) <= 0) {
        b.a = rnd(-1, 1);
        b.tg = _sp
          .copy(h.p)
          .addScaledVector(h.head, 0.02 + 0.05 * Math.random())
          .clone();
        _sq.crossVectors(h.p, h.head);
        b.tg.addScaledVector(_sq, (b.i % 2 ? 1 : -1) * rnd(0.04, 0.065)).normalize();
        b.tt = rnd(1.6, 4);
        if (!Planete.convientAuxElephants(b.tg)) b.tg = null;
      }
      if (b.tg && !(b.g > 0)) {
        if (Animal.marcherVers(b, b.tg, Sphere.distance(b.p, b.tg) > 0.05 ? 0.03 : 0.013, dt, Planete.convientAuxElephants) || b.done) {
          b.done = false;
        }
      }
      if (!b.moving && !(b.g > 0) && Math.random() < dt * (h.moving ? 0.7 : 0.12)) {
        b.g = 0.5;
        if (h.moving && Math.random() < 0.1) {
          contemplation.evenement('gardebec', b.p);
          Carnet.remarquer('gardebec', b.p);
        }
      }
    }
  }

  alerter(th) {
    const D = this.D;
    if (!D || !th || th.k === 'd' || D.st !== 'perche' || Horloge.faitNuit(D.p)) return;
    svCri(D, th.p);
    D.cf = Math.min(1, D.cf + 0.3);
    this.st.vrai++;
    contemplation.evenement('drongovrai', D.p);
    Carnet.remarquer('drongovrai', D.p);
  }

  butin(s) {
    const D = this.D,
      C = vieDesSuricates.C;
    if (!this.on || !D || !C || D.st !== 'perche' || D.cd > 0 || C.al > 0 || Math.random() > 0.6 || s.p.dot(D.p) < Math.cos(0.32))
      return false;
    D.cd = rnd(34, 60);
    const cru = Math.random() < D.cf;
    svCri(D, s.p);
    D.cf = Math.max(0.12, D.cf - 0.3);
    if (!cru) {
      this.st.rate++;
      s.st = 'up';
      s.t = 2.6;
      s.lk = D.p.clone().addScaledVector(s.p, -s.p.dot(D.p)).normalize();
      contemplation.evenement('drongorate', D.p);
      Carnet.remarquer('drongorate', D.p);
      return false;
    }
    this.st.ruse++;
    const n = { p: s.p.clone(), t: 14 };
    this.N.push(n);
    vieDesSuricates.alarme(C, { p: D.p, k: 'd' });
    C.al = 4.5;
    C.calm = Math.max(C.calm, 8);
    D.vise = n;
    D.att = 1.1;
    contemplation.evenement('drongoruse', D.p);
    Carnet.remarquer('drongoruse', D.p);
    return true;
  }

  vivreDrongo(dt) {
    for (const n of this.N) n.t -= dt;
    if (this.N.some(n => n.t <= 0)) this.N = this.N.filter(n => n.t > 0);
    const D = this.D,
      C = vieDesSuricates.C;
    if (!D || !C) return;
    D.cd = Math.max(0, D.cd - dt);
    D.cri = Math.max(0, D.cri - dt);
    D.cf = Math.min(1, D.cf + dt * 0.002);
    if (D.battreEnVol(dt)) return;
    D.t -= dt;
    if (D.st === 'sol') {
      D.y = Planete.rayonDuSol(D.p);
      if (D.t <= 0 || (D.mange && (D.mange -= dt) <= 0)) {
        if (D.vise) {
          this.N = this.N.filter(n => n !== D.vise);
          D.vise = null;
        }
        D.mange = 0;
        const q = svPerchoir() || C.p;
        alliances.sEnvolerVers(D, q, svHaut(q), 'perche');
      }
      return;
    }
    if (D.vise) {
      if ((D.att -= dt) <= 0) {
        alliances.sEnvolerVers(D, D.vise.p, Planete.rayonDuSol(D.vise.p), 'sol');
        D.dur *= 0.7;
        D.mange = 2.4;
      }
      return;
    }
    if (!Horloge.faitNuit(D.p) && D.t <= 0) {
      D.t = rnd(14, 26);
      if (D.p.dot(C.f) < Math.cos(0.13) || Math.random() < 0.3) {
        const q = svPerchoir();
        if (q && q.dot(D.p) < Math.cos(0.01)) alliances.sEnvolerVers(D, q, svHaut(q), 'perche');
      }
    }
  }

  vivreCobra(dt) {
    const Q = this.Q,
      C = vieDesSuricates.C;
    if (!Q || !C) return;
    Q.t -= dt;
    Q.tir = Math.max(0, Q.tir - dt);
    const nuit = Q.p.dot(directionDuSoleil) < 0.1 || Planete.pleut(Q.p);
    Q.v = 0;
    const glisse = (to, sp) => {
      const d = Sphere.distance(Q.p, to);
      if (d < 0.008) return true;
      _sq.copy(to).addScaledVector(Q.p, -Q.p.dot(to)).normalize();
      Q.w += sp * dt * 95;
      _sp.crossVectors(Q.p, _sq);
      const a = 0.95 * Math.cos(Q.w) * clamp(d / 0.03, 0.2, 1);
      _sq.multiplyScalar(Math.cos(a)).addScaledVector(_sp, Math.sin(a));
      Q.h
        .lerp(_sq, Math.min(1, dt * 9))
        .addScaledVector(Q.p, -Q.p.dot(Q.h))
        .normalize();
      _oa
        .copy(Q.p)
        .addScaledVector(Q.h, sp * dt)
        .normalize();
      if (Planete.altitude(_oa) > NIVEAU_DES_TERRES) Q.p.copy(_oa);
      else Q.t = 0;
      Q.v = sp;
      if (!Q.T.length || Q.T[0].distanceToSquared(Q.p) > 0.0028 * 0.0028) {
        Q.T.unshift(Q.p.clone());
        if (Q.T.length > 44) Q.T.pop();
      }
      return false;
    };
    if (Q.st === 'in') {
      if (Q.t <= 0) {
        if (nuit) {
          Q.t = 15;
          return;
        }
        Q.p.copy(Q.nid);
        Q.T = [Q.p.clone()];
        Q.st = 'glisse';
        Q.t = 60;
      }
      return;
    }
    const S = C.S.filter(s => zsOut(s) && !s.pup),
      pres = S.filter(s => s.p.dot(Q.p) > Math.cos(0.075));
    if (Q.st === 'glisse') {
      if (nuit || Q.t <= 0) Q.st = 'rentre';
      else {
        if (glisse(C.f, 0.014)) Q.st = 'rentre';
        if (S.length > 2 && !(C.al > 0) && (pres.length || Sphere.distance(Q.p, C.f) < 0.05)) {
          Q.st = 'front';
          Q.t = rnd(15, 21);
          Q.ft = 3;
          Q.n = 0;
          for (const s of C.S)
            if (zsOut(s)) {
              if (s.pup) {
                s.st = 'run';
                s.wait = rnd(0, 0.6);
                s.hole = C.holes.slice().sort((a, b) => b.p.dot(s.p) - a.p.dot(s.p))[0];
              } else if (s.st !== 'guard' && s.p.dot(Q.p) > Math.cos(0.2)) {
                s.st = 'mob';
                s.mi = Q.n++;
              }
            }
          this.st.cobra++;
          Sons.bruit('siffle', Q.p);
          contemplation.evenement('cobra', Q.p);
          Carnet.remarquer('cobra', Q.p);
        }
      }
    } else if (Q.st === 'front') {
      const L = C.S.filter(s => s.st === 'mob');
      if (!L.length || Q.t <= 0 || C.al > 0) {
        Q.st = 'rentre';
        Q.t = 60;
        for (const s of L) {
          s.st = 'up';
          s.t = rnd(2, 5);
          s.tg = null;
        }
        if (L.length) contemplation.evenement('cobrafuit', Q.p);
        return;
      }
      const near = L.sort((a, b) => b.p.dot(Q.p) - a.p.dot(Q.p))[0];
      if (!(Q.tir > 0)) Animal.orienter(Q, near.p, Math.min(1, dt * 3));
      if ((Q.ft -= dt) <= 0) {
        Q.ft = rnd(2.2, 4);
        Q.tir = 0.5;
        near.rec = 0.9;
        Sons.bruit('siffle', Q.p);
      }
      /* la colonie le pousse vers son trou */ if (Math.random() < dt * 1.5 && Q.p.dot(contemplation.vc) > 0.8)
        lancerGerbe(0, pick(L).p, ['#e8c98a', '#d9b06a'], 3, 0.7, 0.8, 0.6, 0.045, 2.4);
    } else if (Q.st === 'rentre') {
      if (glisse(Q.nid, 0.02) || Q.t < -70) {
        Q.st = 'in';
        Q.t = rnd(120, 200);
        Q.p.copy(Q.nid);
      }
    }
    const tu = Q.st === 'front' ? 1 : 0;
    Q.up += (tu - Q.up) * Math.min(1, dt * 2.5);
  }

  mobile(s, dt) {
    const Q = this.Q;
    if (!Q || Q.st !== 'front') {
      s.st = 'walk';
      s.tg = null;
      return;
    }
    s.rec = Math.max(0, (s.rec || 0) - dt);
    const n = Math.max(3, Q.n),
      a = (s.mi / (n - 1) - 0.5) * 3.5 + 0.18 * Math.sin(Q.t * 0.7 + s.i),
      r = 0.043 + 0.008 * Math.sin(Q.t * 2.1 + s.i * 2) + (s.rec > 0 ? 0.02 : 0);
    _sp.crossVectors(Q.p, Q.fh || (Q.fh = Q.h.clone()));
    Q.fh
      .lerp(Q.h, Math.min(1, dt * 0.15))
      .addScaledVector(Q.p, -Q.p.dot(Q.fh))
      .normalize();
    s.mt = s.mt || new V3();
    s.mt
      .copy(Q.p)
      .addScaledVector(Q.fh, r * Math.cos(a))
      .addScaledVector(_sp, r * Math.sin(a))
      .normalize();
    const d = Sphere.distance(s.p, s.mt);
    if (d > 0.004 && Planete.altitude(s.mt) > NIVEAU_DES_TERRES) {
      s.p.addScaledVector(_sq.copy(s.mt).sub(s.p).normalize(), Math.min(d, (s.rec > 0 ? 0.07 : 0.03) * dt)).normalize();
      s.moving = d > 0.014 ? 1 : 0;
    }
    betes.tournerVers(s, s.moving && !(s.rec > 0) ? s.mt : Q.p, dt * 7);
  }

  envoler(F, p) {
    if (['vole', 'part', 'migre'].includes(F.st) || naissances.tenu(F)) return;
    const c = svLagune(F.c);
    if (!c) return;
    F.to = c;
    F.st = 'part';
    F.t = 0;
    F.org = (p || F.c).clone();
    this.st.envol++;
    Sons.bruit('flamant', F.c);
    for (const m of F.M) {
      m.dl = Sphere.distance(m.p, F.org) * 14 + rnd(0, 0.35);
      m.dest = Sphere.autourDe(c, 0.1, convientALaLagune, 40) || c.clone();
    }
    if (F.c.dot(contemplation.vc) > 0.8) {
      contemplation.evenement('nuagerose', F.c);
      Carnet.remarquer('nuagerose', F.c);
    }
  }

  vivreFlamants(dt) {
    const F = this.F;
    if (!F) return;
    F.t -= dt;
    F.al = Math.max(0, F.al - dt);
    if (naissances.flamants(F, dt)) return;
    const nuit = Horloge.faitNuit(F.c),
      M = F.M;
    if (F.st === 'part' || F.st === 'vole') {
      let sol = 0;
      F.t += dt * 2;
      for (const m of M) {
        if (m.st === 'vole') {
          m.battreEnVol(dt);
          continue;
        }
        if (m.dl !== null && F.t > m.dl) {
          alliances.sEnvolerVers(m, m.dest, 0, 'eau');
          m.y0 = svEau(m.p);
          m.y1 = svEau(m.dest);
          m.dur *= 0.82 + (0.1 * (m.i % 5)) / 5;
          m.dl = null;
        } else if (m.dl === null) sol++;
      }
      if (sol === M.length) {
        F.c.copy(F.to);
        F.st = 'filtre';
        F.t = rnd(30, 50);
        for (const m of M) m.tg = null;
      }
      return;
    }
    const th = Sphere.plusProcheParmi(
      [...betes.foxes.filter(f => f.st !== 'sleep'), ...svPred(), ...(betes.eagle && betes.eagle.st === 'dive' ? [betes.eagle] : [])],
      F.c,
      0.15
    );
    if ((th || Planete.estGelee(F.c)) && !naissances.tenu(F)) {
      this.envoler(F, th && th.p);
      return;
    }
    if (nuit) {
      if (F.st !== 'dort') {
        F.st = 'dort';
        for (const m of M) m.tg = null;
      }
    } else if (F.st === 'dort') {
      F.st = 'filtre';
      F.t = rnd(20, 35);
    }
    if (F.st === 'filtre' && F.t <= 0) {
      if (++F.n % 5 === 0) {
        this.envoler(F);
        return;
      }
      F.st = 'parade';
      F.t = 34;
      F.vu = 0;
      F.D = Sphere.capAuHasard(F.c);
      F.pc = F.c.clone();
      F.sg = 1;
      F.dt = 0;
      for (const m of M) m.th = rnd(0, TAU);
      Sons.bruit('flamant', F.c);
    } else if (F.st === 'parade' && F.t <= 0) {
      F.st = 'filtre';
      F.t = rnd(40, 70);
      for (const m of M) m.tg = null;
    }
    let cx = 0,
      sx = 0;
    if (F.st === 'parade') {
      for (const m of M) {
        cx += Math.cos(m.th);
        sx += Math.sin(m.th);
      }
      cx /= M.length;
      sx /= M.length;
      F.sy = Math.hypot(cx, sx);
      const psi = Math.atan2(sx, cx);
      F.psi = psi;
      for (const m of M) m.th += (m.om + 1.15 * F.sy * Math.sin(psi - m.th) + 0.25 * Math.sin(psi - m.th)) * dt;
      if (F.sy > 0.9 && !F.vu) {
        F.vu = 1;
        this.st.parade++;
        contemplation.evenement('parade', F.c);
        Carnet.remarquer('parade', F.c);
      }
      if (F.sy > 0.8 && Math.random() < dt * 0.3) Sons.bruit('flamant', F.c);
      /* le groupe marche d'un bloc, puis tourne d'un bloc */ F.dt -= dt;
      _sp
        .copy(F.pc)
        .addScaledVector(F.D, 0.03 * F.sg)
        .normalize();
      if (
        F.dt <= 0 &&
        (!convientALaLagune(_sp) || (Sphere.distance(F.pc, F.c) > 0.05 && F.pc.dot(F.c) > _sp.dot(F.c)) || Math.random() < dt * 0.06)
      ) {
        F.sg *= -1;
        F.dt = 2.2;
      }
      _sp
        .copy(F.pc)
        .addScaledVector(F.D, 0.008 * F.sg * dt)
        .normalize();
      if (convientALaLagune(_sp)) F.pc.copy(_sp);
      F.D.addScaledVector(F.pc, -F.pc.dot(F.D)).normalize();
    }
    const col = Math.ceil(Math.sqrt(M.length * 0.7));
    for (const m of M) {
      m.moving = 0;
      m.t -= dt;
      m.y = svEau(m.p);
      if (m.nid) {
        m.couver(dt);
        continue;
      }
      if (F.st === 'parade') {
        _sq.crossVectors(F.pc, F.D);
        const x = ((m.i % col) - (col - 1) / 2) * 0.031 + 0.003 * Math.sin(m.ph),
          z = (Math.floor(m.i / col) - (M.length / col - 1) / 2) * 0.033;
        _sp.copy(F.pc).addScaledVector(_sq, x).addScaledVector(F.D, z).normalize();
        const d = Sphere.distance(m.p, _sp);
        if (d > 0.0012 && convientALaLagune(_sp)) {
          const v = Math.min(d, (d > 0.012 ? 0.022 : 0.0095) * dt);
          _oa.copy(_sp).sub(m.p).normalize();
          m.p.addScaledVector(_oa, v).normalize();
          m.moving = 1;
        }
        Animal.orienter(m, d > 0.02 ? _sp : _oa.copy(m.p).addScaledVector(F.D, 0.1 * F.sg), Math.min(1, dt * 5));
        continue;
      }
      if (F.st === 'dort') {
        m.moving = 0;
        if (!m.tg) m.tg = Sphere.autourDe(F.c, 0.075, convientALaLagune, 20) || m.p.clone();
      }
      if (!m.tg || (F.st === 'filtre' && m.t <= 0)) {
        m.t = rnd(5, 12);
        /* chacun son coin d'eau : on choisit une place où personne ne filtre déjà */
        m.tg =
          Sphere.autourDe(F.c, 0.14, q => convientALaLagune(q) && M.every(o => o === m || o.p.distanceToSquared(q) > 0.0016), 30) ||
          m.p.clone();
      }
      if (Sphere.distance(m.p, m.tg) > 0.012) {
        if (Animal.marcherVers(m, m.tg, F.st === 'dort' ? 0.009 : 0.0042, dt, convientALaLagune) || m.done) {
          m.done = false;
          m.tg = m.p.clone();
        }
      }
      if (F.st === 'filtre') m.k = Math.min(1, m.k + dt * 0.0011);
    }
    for (let i = 0; i < M.length; i++)
      for (let j = i + 1; j < M.length; j++) {
        const a = M[i],
          b = M[j],
          d = a.p.distanceTo(b.p),
          r = F.st === 'dort' ? 0.028 : F.st === 'parade' ? 0.029 : 0.038;
        if (d > r || d < 1e-7 || a.nid || b.nid) continue;
        _oa
          .copy(a.p)
          .sub(b.p)
          .multiplyScalar(((r - d) / d) * Math.min(0.5, dt * 3));
        _ob.copy(a.p).add(_oa).normalize();
        if (convientALaLagune(_ob)) a.p.copy(_ob);
        _ob.copy(b.p).sub(_oa).normalize();
        if (convientALaLagune(_ob)) b.p.copy(_ob);
      }
  }

  foretSonore() {
    const B = this.B;
    let s = null,
      bv = -9;
    for (const S of vieDesBancs.S) {
      const d = Sphere.distance(S.p, B.p);
      if (d > 1.1 || Planete.altitude(S.p) > -0.022 || Planete.estPolaire(S.p)) continue;
      const v =
        (S.al > 0.15 ? 0.6 : 0) +
        (ocean.K && ocean.K.S === S && ocean.K.st === 'ronde' ? 0.7 : 0) +
        (ocean.T && ocean.T.st === 'chasse' && ocean.T.p.dot(S.p) > Math.cos(0.15) ? 0.7 : 0) +
        (contemplation.whales.some(w => w.fi && w.fi.S === S) ? 0.7 : 0) +
        S.p.dot(contemplation.vc) * 0.3 -
        d;
      if (v > bv) {
        bv = v;
        s = S;
      }
    }
    return s;
  }

  vivreFous(dt) {
    const B = this.B;
    if (!B) return;
    B.t -= dt;
    B.cd = Math.max(0, B.cd - dt);
    B.el = Math.max(0, B.el - dt * 0.55);
    B.a += dt * 0.62;
    const nuit = Horloge.faitNuit(B.p),
      F = B.F,
      orage = orages.entrer(B.p, 'orage');
    if (B.st === 'croise') {
      if (!B.tg || Sphere.distance(B.p, B.tg) < 0.06 || B.t <= 0) {
        B.tg =
          Sphere.chercherLieu(
            q => Planete.altitude(q) < -0.03 && !Planete.estPolaire(q),
            60,
            B.p.dot(contemplation.vc) > 0.3 ? contemplation.vc : B.p,
            0.8
          ) || B.p.clone();
        B.t = 40;
      }
      Animal.orienter(B, B.tg, Math.min(1, dt * 0.8));
      Animal.faireAvancer(B, 0.034, dt);
      if (nuit && okFo(B.p) && Planete.altitude(B.p) < -0.028 && !Planete.estGelee(B.p)) {
        B.st = 'pose';
      } else if (!nuit && !orage && B.cd <= 0) {
        B.cd = 6;
        const S = this.foretSonore();
        if (S) {
          B.S = S;
          B.st = 'va';
          B.t = 45;
        }
      }
    } else if (B.st === 'va') {
      if (!vieDesBancs.S.includes(B.S) || B.t <= 0) {
        B.st = 'croise';
        B.cd = 20;
      } else {
        Animal.orienter(B, B.S.p, Math.min(1, dt * 1.5));
        Animal.faireAvancer(B, 0.042, dt);
        if (Sphere.distance(B.p, B.S.p) < 0.03) {
          B.st = 'cercle';
          B.t = rnd(20, 28);
          B.pris = 0;
          B.vu = 0;
          B.aide =
            (ocean.K && ocean.K.S === B.S && ocean.K.st === 'ronde') ||
            (ocean.T && ocean.T.st === 'chasse' && ocean.T.p.dot(B.p) > Math.cos(0.2)) ||
            contemplation.whales.some(w => w.fi && w.fi.S === B.S);
        }
      }
    } else if (B.st === 'cercle') {
      if (!vieDesBancs.S.includes(B.S) || B.t <= 0 || nuit) {
        B.st = 'croise';
        B.cd = rnd(55, 95);
        B.S = null;
      } else {
        const d = Sphere.distance(B.p, B.S.p);
        if (d > 0.004) {
          _sq.copy(B.S.p).sub(B.p).normalize();
          B.p.addScaledVector(_sq, Math.min(d, 0.03 * dt)).normalize();
        }
      }
    } else if (B.st === 'pose' && !nuit) {
      B.st = 'croise';
      B.t = 30;
      B.cd = rnd(8, 20);
      B.tg = null;
    }
    const n = F.length;
    for (const f of F) {
      f.k += dt;
      f.gob = Math.max(0, (f.gob || 0) - dt);
      const vol = (to, y, sp) => {
        Animal.orienter(f, to, Math.min(1, dt * 3.2));
        Animal.faireAvancer(f, sp, dt);
        f.y += (y - f.y) * Math.min(1, dt * 1.1);
      };
      if (f.st === 'vol') {
        if (B.st === 'cercle') {
          const a = B.a * (1 + 0.04 * (f.i % 3)) + (f.i * TAU) / n,
            r = 0.062 + 0.014 * (f.i % 3);
          Sphere.decaler(B.p, r, a + 0.5, _sp);
          vol(_sp, R + 1.15 + 0.13 * (f.i % 4), 0.045);
          if (B.t > 2 && f.k > 2.5 && f.p.dot(B.p) > Math.cos(0.09) && Math.random() < dt * (0.035 + B.el * 0.75)) {
            const x = B.S.F[Math.floor(Math.random() * B.S.F.length)],
              q = x ? z9At(B.S, x.x, x.y, new V3()) : null;
            if (q && okFo(q)) {
              f.st = 'pique';
              f.k = 0;
              f.f = f.p.clone();
              f.to = q;
              f.y0 = f.y;
              f.gl = 0;
              B.el = Math.min(1.6, B.el + 0.5);
            }
          }
        } else if (B.st === 'pose') {
          Sphere.decaler(B.p, 0.012 + 0.009 * Math.sqrt(f.i) * 2, f.i * 2.4, _sp);
          const d = Sphere.distance(f.p, _sp);
          vol(_sp, d < 0.02 ? R + 0.02 : R + 0.3 + d * 3, clamp(d * 0.8, 0.004, 0.045));
          if (d < 0.008 && f.y < R + 0.06 && okFo(f.p)) {
            f.st = 'flotte';
            f.k = 0;
            f.nuit = 1;
          }
        } else {
          const g = Math.ceil(f.i / 2) * (f.i % 2 ? 1 : -1);
          _sq.crossVectors(B.p, B.h);
          _sp
            .copy(B.p)
            .addScaledVector(B.h, -Math.abs(g) * 0.03 + 0.06)
            .addScaledVector(_sq, g * 0.026)
            .normalize();
          const d = Sphere.distance(f.p, _sp),
            av = _oa.copy(_sp).sub(f.p).dot(f.h) > 0;
          vol(
            av || d > 0.15 ? _sp : _ob.copy(f.p).addScaledVector(B.h, 0.1),
            R + 1.05 + 0.05 * Math.sin(B.a + f.i),
            B.st === 'va' ? 0.044 + clamp(d * 0.15, 0, 0.03) : clamp(0.034 + (av ? d * 0.25 : -0.008), 0.024, 0.07)
          );
        }
      } else if (f.st === 'pique') {
        const u = Math.min(1, f.k / 0.85);
        _oa.copy(f.p);
        f.p
          .copy(f.f)
          .lerp(f.to, u * 0.4 + u * u * 0.6)
          .normalize();
        Animal.orienter(f, f.to, 1);
        f.y = f.y0 + (R - f.y0) * u * u;
        if (u >= 1) {
          f.st = 'sous';
          f.k = 0;
          f.gl = 0;
          this.st.pique++;
          lancerGerbe(0, f.p, ['#ffffff', '#dff4ff'], SUR_TELEPHONE ? 5 : 9, 0.35, 2.4, 0.7, 0.055, 3.4);
          lancerParticule(2, _zt.copy(f.p).multiplyScalar(R + 0.012), f.p, 0, 0, 1.1, 0.3, '#fff');
          Sons.bruit('plouf', f.p);
          if (!B.vu && F.filter(o => ['pique', 'sous', 'flotte'].includes(o.st)).length > 3) {
            B.vu = 1;
            contemplation.evenement(B.aide ? 'fousaide' : 'fous', f.p);
            Carnet.remarquer('fous', f.p);
            if (B.aide) Carnet.remarquer('fousaide', f.p);
          }
        }
      } else if (f.st === 'sous') {
        const u = Math.min(1, f.k / 1.7),
          pr = Math.min(0.55, -Planete.altitude(f.p) * R * 0.75);
        f.y = R - pr * Math.sin(Math.PI * Math.pow(u, 0.7));
        _oa
          .copy(f.p)
          .addScaledVector(f.h, 0.02 * dt)
          .normalize();
        if (okFo(_oa)) f.p.copy(_oa);
        if (ocean.on && Math.random() < dt * 14) ocean.bulles(f.p, f.y, 0.012, '#e8fbff', 1.1, 0.4);
        if (!f.gl && u > 0.25) {
          f.gl = 1;
          if (bancsDePoissons.manger(f.p, 0.035)) {
            f.gob = 5;
            this.st.pris++;
          }
        }
        if (u >= 1) {
          f.st = 'flotte';
          f.k = 0;
          f.nuit = 0;
          f.tf = rnd(1.6, 3.6);
        }
      } else if (f.st === 'flotte') {
        f.y = R + 0.025 + 0.006 * Math.sin(T * 1.6 + f.i);
        if (f.nuit ? B.st !== 'pose' && f.k > f.i * 0.5 : f.k > f.tf) {
          f.st = 'dec';
          f.k = 0;
        }
      } else if (f.st === 'dec') {
        const u = Math.min(1, f.k / 2);
        Animal.faireAvancer(f, 0.02 + 0.02 * u, dt);
        f.y += dt * (0.25 + 0.6 * u);
        if (u >= 1) {
          f.st = 'vol';
          f.k = 0;
        }
      }
    }
  }

  /* un doigt posé près d'eux */
  toucher(p) {
    const F = this.F,
      G = this.G;
    if (F && F.M.some(m => m.p.dot(p) > Math.cos(0.035))) this.envoler(F, p);
    if (G) {
      const e = Sphere.plusProcheParmi(G.M, p, 0.05);
      if (e && !(e.bar > 0)) {
        e.bar = 1.8;
        Sons.bruit('barrit', e.p);
      }
      for (const b of this.E) if ((b.st === 'sol' || b.st === 'dos') && b.p.dot(p) > Math.cos(0.025)) svSaute(b, 0.01);
    }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const G = this.G,
      F = this.F,
      D = this.D,
      Q = this.Q,
      B = this.B;
    if (G)
      L.push({
        k: 'eleph',
        p: G.M[0].p,
        d: 14.2,
        w: { cercle: 15, puits: 13, recueil: 12, poudre: 10, marche: 7, broute: 6, repos: 2 }[G.st] || 4
      });
    for (const W of this.W)
      if (W.k >= 1 && contemplation.walkers.some(e => e.pt === W && e.pb)) L.push({ k: 'eleph', p: W.p, d: 13.6, w: 10 });
    if (F) L.push({ k: 'flamant', p: F.c, d: 13.3, w: { parade: 14, part: 12, filtre: 5, dort: 1.5 }[F.st] || 5 });
    if (D && (D.cri > 0 || D.vise)) L.push({ k: 'drongo', p: vieDesSuricates.C.f, d: 13.3, w: 14 });
    if (Q && Q.st !== 'in') L.push({ k: 'cobra', p: Q.p, d: 13, w: Q.st === 'front' ? 18 : 5 });
    if (B && B.st === 'cercle') L.push({ k: 'fou', p: B.p, d: 14.2, w: 15 });
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const G = this.G,
      F = this.F,
      D = this.D,
      Q = this.Q,
      B = this.B,
      at = (k, o, t) => L.push({ k, p: o.p, o, t });
    if (G)
      for (const e of G.M)
        at(
          'eleph',
          e,
          naissances.noterEvenement(G, e) ||
            (e.creuse
              ? 'La matriarche creuse : elle sent l’eau sous le sable'
              : e.boit
                ? 'Une trompe pleine, puis la bouche'
                : e.petit
                  ? e.tient
                    ? 'Le petit tient la queue de sa mère'
                    : e.jeu > 0
                      ? 'Le petit charge les oiseaux, très sérieusement'
                      : G.st === 'cercle'
                        ? 'Le petit est au milieu, bien gardé'
                        : 'Un éléphanteau'
                  : G.st === 'cercle'
                    ? 'Tournés vers le dehors, le petit au milieu'
                    : G.st === 'recueil'
                      ? 'Ils touchent les os, longtemps, en silence'
                      : e.pou > 0
                        ? 'Un bain de poussière contre le soleil et les insectes'
                        : G.st === 'repos'
                          ? 'Un éléphant dort debout'
                          : e.i
                            ? 'Un éléphant, oreilles en éventail'
                            : 'La matriarche. Elle se souvient des chemins de l’eau')
        );
    for (const W of this.W)
      if (W.k > 0.3)
        at(
          'eleph',
          W,
          W.k < 1
            ? 'Un trou, et l’eau n’est plus loin'
            : W.t < 45
              ? 'Le puits s’assèche'
              : 'Le puits des éléphants : tout le monde peut boire'
        );
    for (const b of this.E)
      at(
        'gardeboeuf',
        b,
        b.st === 'dos'
          ? 'Un garde-bœuf voyage sur le dos de l’éléphant'
          : b.st === 'perche'
            ? 'Les garde-bœufs dorment à la cime'
            : 'Il attend que l’éléphant fasse lever les insectes'
      );
    if (D)
      at(
        'drongo',
        D,
        D.vise || D.mange
          ? 'Voleur ! Il n’y avait aucun danger'
          : D.cri > 0
            ? 'Le drongo donne l’alerte. Vraie, ou fausse ?'
            : D.cf < 0.4
              ? 'Le drongo. Les suricates commencent à se méfier'
              : 'Le drongo veille, et surveille le repas des autres'
      );
    if (Q && Q.st !== 'in')
      at(
        'cobra',
        Q,
        Q.st === 'front'
          ? 'Le cobra se dresse. Personne ne recule'
          : Q.st === 'rentre'
            ? 'Le cobra rentre chez lui'
            : 'Un cobra glisse sur le sable'
      );
    if (F)
      for (const m of F.M)
        at(
          'flamant',
          m,
          naissances.noterForet(F, m) ||
            (m.st === 'vole'
              ? 'Les flamants changent de lagune'
              : F.st === 'parade'
                ? F.sy > 0.85
                  ? 'Tous ensemble, et personne ne compte'
                  : 'La danse commence, chacun cherche les autres'
                : F.st === 'dort'
                  ? 'Un flamant dort sur une patte'
                  : m.s < 0.85 && m.k < 0.6
                    ? 'Un jeune, encore gris : le rose viendra des crevettes'
                    : 'Un flamant filtre la vase, la tête à l’envers')
        );
    if (B)
      for (const f of B.F)
        at(
          'fou',
          f,
          f.st === 'pique'
            ? 'Un fou tombe comme une flèche'
            : f.st === 'sous'
              ? 'Sous l’eau, il poursuit la sardine'
              : f.st === 'flotte'
                ? 'Un fou de Bassan se repose sur l’eau'
                : B.st === 'cercle'
                  ? 'Les fous ont trouvé le banc'
                  : 'Les fous de Bassan cherchent, en ligne'
        );
  }

  contexte(C, vc) {
    if (!this.on) return;
    const n = (p, a) => p.dot(vc) > Math.cos(a),
      G = this.G;
    Object.assign(C, {
      eleph: !!G && n(G.M[0].p, 0.3),
      gardeboeuf: this.E.some(b => n(b.p, 0.22)),
      drongo: !!this.D && n(this.D.p, 0.22),
      cobra: !!this.Q && this.Q.st !== 'in' && n(this.Q.p, 0.2),
      flamant: !!this.F && this.F.M.some(m => n(m.p, 0.26)),
      fou: !!this.B && this.B.F.some(f => n(f.p, 0.26))
    });
  }
}
var savaneEtLagune = new SavaneEtLagune();
