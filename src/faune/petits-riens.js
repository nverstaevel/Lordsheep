/* ================= v87 : les petits riens =================
   Entre les grandes scènes, une vie discrète : on bâille, on éternue, on se gratte, on suit un papillon des yeux.
   Un geste s'ajoute à la pose (rgStep), il se dessine avec la bête (rgPut) et s'efface dès qu'elle s'en va. */
class PetitsRiens extends Chronique {
  on = 0;
  L = [];
  cd = 4;
  n = {};
  st = {};
  F = null;
  ch = 0;
  att = null;
  file = [];

  partir(k, e, g, o) {
    if (!e.rg || e.rg.rn || e.rnj) return null;
    /* une scène à plusieurs ne s'interrompt pas pour se gratter */
    if (e.cra && Membres.ENVIES[e.cra.k]) return null;
    if (g === 'feuille' || g === 'queue') {
      this.jeu(e, g);
      return e.rnj;
    }
    if (g === 'passe' && !(o && o.o)) {
      const b = rnOiseau(e.p);
      if (!b) return null;
      o = { ...o, o: b };
    }
    const G = {
      k: g,
      e,
      b: k,
      t: 0,
      d: RND[g] * rnd(0.92, 1.08),
      s: Math.random() < 0.5 ? -1 : 1,
      fr: -9,
      nz: new V3(),
      M: new THREE.Matrix4(),
      ph: rnd(0, 9),
      gen: 0,
      ...o
    };
    if (g === 'papillon') G.c = ['#ff9a3c', '#6cb8ff', '#ffe066', '#ff8fb8', '#ffffff'][(Math.random() * 5) | 0];
    e.rg.rn = G;
    e.rnc = 0;
    this.L.push(G);
    return G;
  }

  choisir(k, e, dort) {
    const C = rnPeut(k, e, dort)
      .map(g => [(this.n[g] || 0) + rnd(0, 1.6), g])
      .sort((a, b) => a[0] - b[0]);
    const g = C[0][1];
    this.n[g] = (this.n[g] || 0) + 1;
    return g;
  }

  jeu(f, g) {
    const G = {
      k: 'jeu',
      b: 'fox',
      e: f,
      g,
      t: 0,
      d: RND.jeu,
      q: {},
      tete: 0,
      fr: -9,
      nz: new V3(),
      M: new THREE.Matrix4(),
      gen: 0,
      st: 'vu',
      s: Math.random() < 0.5 ? -1 : 1
    };
    if (g === 'feuille') {
      const q = Sphere.autourDe(f.p, 0.045, q => Planete.convientAuxFleurs(q) && Sphere.distance(q, f.p) > 0.03, 12);
      if (!q) return;
      this.F = {
        p: q,
        a: q.clone(),
        b: q.clone(),
        k: 1,
        y: 0,
        h: Sphere.capAuHasard(q),
        c: ['#e8862a', '#d94f2a', '#f0b83a', '#7fb04a'][(Math.random() * 4) | 0],
        ph: rnd(0, 9),
        n: 0,
        v: 1
      };
      G.n = 2 + ((Math.random() * 2) | 0);
    }
    f.rnj = f.rg.rn = G;
    f.st = 'sit';
    f.moving = 0;
    f.tg = null;
    this.L.push(G);
  }

  finirJeu(f) {
    const G = f.rnj;
    f.rnj = null;
    if (G) rnFin(G);
    f.st = 'sit';
    f.t = rnd(3, 6);
    f.tg = null;
    f.moving = 0;
    f.rnc = 0;
    if (this.F) this.F.va = 1;
    return false;
  }

  /* dans la boucle des renards ; vrai tant que le jeu le tient */
  renard(f, dt) {
    const G = f.rnj;
    if (!this.on || !G || f.rg.rn !== G || G.t > 45 || Planete.pleut(f.p)) return this.finirJeu(f);
    G.p = (G.p || 0) + dt;
    f.moving = 0;
    f.sniff = 0;
    f.cd = Math.max(f.cd || 0, 8);
    const va = s => {
      G.st = s;
      G.p = 0;
    };
    if (G.g === 'queue') {
      if (G.st === 'vu') {
        f.st = 'sit';
        G.q = { y: 1.2 * G.s, h: 0.1 };
        if (G.p > 1.4) va('tourne');
      } else if (G.st === 'tourne') {
        f.st = 'walk';
        const w = 5.6 * monterPuisRedescendre(G.p, 0, 0.5, 3.3, 3.9);
        G.q = { y: 1.25 * G.s, h: 0.3, g: 0.6, tp: 0.5 };
        _rA.crossVectors(f.p, f.head);
        f.head
          .multiplyScalar(Math.cos(w * dt))
          .addScaledVector(_rA, G.s * Math.sin(w * dt))
          .normalize();
        _rA.copy(f.p).addScaledVector(f.head, 0.0035 * w * dt);
        if (Planete.convientAuxFleurs(_rA.normalize())) {
          f.p.copy(_rA);
          f.head.addScaledVector(f.p, -f.p.dot(f.head)).normalize();
          f.moving = 1;
        }
        if (G.p > 3.9) {
          this.noter('tournequeue', f.p);
          va('etourdi');
        }
      } else {
        f.st = 'sit';
        G.tete = Math.max(0, 1 - G.p / 2.8);
        G.q = { h: 0.2, y: 0.25 * Math.sin(G.p * 4.2) * G.tete };
        if (G.p > 3.2) return this.finirJeu(f);
      }
      return true;
    }
    const F = this.F;
    if (!F) return this.finirJeu(f);
    const d = Sphere.distance(f.p, F.p);
    if (G.st === 'vu') {
      f.st = 'stalk';
      Animal.orienter(f, F.p, Math.min(1, dt * 5));
      G.q = { f: 0.4, h: 0.3, y: 0, tp: 0.3 * Math.sin(G.p * 14) };
      if (G.p > 1.5) va('court');
    } else if (G.st === 'court') {
      f.st = 'walk';
      G.q = { g: 1, h: 0.1, y: 0, tp: 0.5, f: 0 };
      Animal.marcherVers(f, F.p, 0.05, dt, Planete.estTerre);
      f.moving = 1;
      if (F.k >= 1 && F.n < G.n && d < 0.022) {
        F.n++;
        const o = Sphere.autourDe(F.p, 0.06, q => Planete.convientAuxFleurs(q) && Sphere.distance(q, f.p) > 0.035, 14);
        if (o) {
          F.a.copy(F.p);
          F.b.copy(o);
          F.k = 0;
          Sons.bruit('flap', F.p);
        }
      }
      if ((F.k >= 1 && d < 0.016) || G.p > 9) {
        F.n >= G.n || G.p > 9 ? va('attrape') : va('vu');
      }
    } else if (G.st === 'attrape') {
      f.st = 'stalk';
      Animal.orienter(f, F.p, Math.min(1, dt * 6));
      G.q = { h: 1.1, f: 0.3, y: 0 };
      if (G.p > 1) {
        F.sur = f;
        va('coiffe');
        this.noter('jeufeuille', f.p);
      }
    } else {
      f.st = 'sit';
      G.q = { h: G.p > 3.2 ? 0 : -0.1, y: G.p > 3.4 && G.p < 4 ? 0.7 * Math.sin(G.p * 30) : 0.15 * Math.sin(G.p * 2) };
      if (G.p > 3.5) {
        F.sur = null;
        if (!F.va) {
          F.va = 1;
          F.a.copy(f.p);
          Sphere.decaler(f.p, 0.05, G.s, F.b);
          F.k = 0;
        }
      }
      if (G.p > 4.4) return this.finirJeu(f);
    }
    return true;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    for (const G of this.L) {
      if (G.fini || G.k === 'jeu' || G.k === 'reve') continue;
      const e = G.e;
      if (rnAlerte(G) || (G.p0 && Sphere.distance(G.p0, e.p) > 0.03)) {
        rnFin(G);
        continue;
      }
      if (!G.p0) {
        G.p0 = e.p.clone();
        G.h0 = e.head.clone();
      } else {
        e.p.copy(G.p0);
        e.head.copy(G.h0);
        if (e.t > 0) e.t += dt;
      }
      e.moving = 0;
    }
  }

  chercher(rdt) {
    for (const f of this.file) f.t -= rdt;
    for (const f of this.file.filter(f => f.t <= 0))
      if (rnVu(f.e)) {
        this.partir(f.b, f.e, f.k, { gen: f.gen, o: f.o });
      }
    this.file = this.file.filter(f => f.t > 0);
    if (this.att) {
      const A = this.att;
      A.t += rdt;
      if (A.t > 8 || !A.e.p) {
        this.att = null;
        if (!A.re && (!confortDeVue.fol || confortDeVue.fol.p === A.e.p)) {
          this.voir();
          if (this.att) this.att.re = 1;
        }
      } else if (A.t > 1.6 && rnVu(A.e) && A.e.p.dot(faceAuCiel) > 0.9995) {
        const L = rnBetes().find(x => x[1] === A.e);
        if (L) {
          this.partir(L[0], L[1], this.choisir(...L));
          this.att = null;
          this.cd = 5;
        }
      }
      return;
    }
    this.rv = (this.rv || 0) - rdt;
    if ((this.cd -= rdt) > 0 || this.L.length > 2 || plongee.on || positionDeVue.d > 17.5) return;
    this.cd = rnd(1.4, 3.2);
    const fo = confortDeVue.fol && confortDeVue.fol.p,
      L = rnBetes().filter(
        ([, e, d]) =>
          rnVu(e) &&
          !e.rg.rn &&
          (e.rnc === undefined || e.rnc > 10) &&
          (!d || !(this.rv > 0)) &&
          e.p.dot(contemplation.vc) > 0.9 &&
          (e.vp || e.p).distanceTo(_rA.copy(camera.position).normalize()) < 0.5
      );
    if (!L.length) return;
    const x = L.map(x => [rnd(0, 1) * (x[1].p === fo ? 4 : 1) * (x[2] ? 0.5 : 1), x]).sort((a, b) => b[0] - a[0])[0][1],
      g = this.choisir(...x);
    if (g === 'reve') this.rv = rnd(9, 15);
    if (g === 'passe') {
      const o = rnOiseau(x[1].p);
      if (!o) return;
      let n = 0;
      for (const [k, e, d] of L)
        if (k === x[0] && !d && Sphere.distance(e.p, x[1].p) < 0.14 && n < 6) {
          this.file.push({ t: rnd(0, 0.7), b: k, e, k: 'passe', o, gen: 0 });
          n++;
        }
      if (n > 2) this.noter('touspasse', x[1].p);
    } else this.partir(x[0], x[1], g);
  }

  temps(G, rdt) {
    const e = G.e,
      a = G.t;
    G.t += rdt;
    const passe = x => a < x && G.t >= x;
    if (G.k === 'jeu') return;
    if (G.t > G.d || rnAlerte(G) || (G.t > 0.5 && czIm - G.fr > 20) || e.alive === false || e.et || e.ot) {
      rnFin(G);
      return;
    }
    if (G.k === 'baille') {
      if (passe(0.9)) {
        this.noter(G.gen ? 'contagion' : 'baille', e.p);
        Sons.bruit(G.b === 'sheep' || G.b === 'kid' ? 'bailleh' : 'baille', e.p);
      }
      if (passe(1.9) && G.gen < 3) {
        let n = 0;
        for (const [k, o, d] of rnBetes())
          if (
            k === G.b &&
            o !== e &&
            !d &&
            n < 2 &&
            rnVu(o) &&
            !o.rg.rn &&
            (o.rnc === undefined || o.rnc > 8) &&
            Sphere.distance(o.p, e.p) < 0.13 &&
            Math.random() < 0.8
          ) {
            this.file.push({ t: rnd(0.5, 1.8), b: k, e: o, k: 'baille', gen: G.gen + 1 });
            n++;
          }
      }
    } else if (G.k === 'atchoum') {
      if (passe(1.9)) {
        this.noter('atchoum', e.p);
        Sons.bruit('atchoum', e.p);
        _rA.copy(G.nz).normalize();
        lancerGerbe(0, _rA.clone(), ['#ffffff', '#dff4ff'], 7, 0.5, 0.7, 0.5, 0.025, 2.5);
        for (const [k, o] of rnBetes())
          if (o !== e && rnVu(o) && !o.rg.rn && Sphere.distance(o.p, e.p) < 0.1)
            this.file.push({ t: rnd(0.15, 0.5), b: k, e: o, k: 'voir', o: { p: e.p }, gen: 0 });
      }
    } else if (G.k === 'gratte') {
      if (passe(1.2)) {
        this.noter('grattepuce', e.p);
        Sons.bruit('gratte', e.p);
      }
      if (G.t > 0.8 && G.t < 3 && Math.random() < rdt * 5)
        lancerGerbe(0, e.p, [{ sheep: '#ffffff', wolf: '#8a93b8', fox: '#f0a050' }[G.b] || '#c0a080'], 1, 0.5, 0.6, 0.7, 0.018, 1);
    } else if (GQT[G.k]) {
      if (passe(GQS[G.k])) this.noter(G.k, e.p);
    } else if (G.k === 'etire') {
      if (passe(0.05) && e.rg) {
        e.rg.et = 1.9;
        e.rg.gq_b = G.b;
      }
    } else if (G.k === 'reve') {
      if (passe(1.5)) this.noter('revecourt', e.p);
    } else if (G.k === 'roulade') {
      if (passe(2)) this.noter('roulade', e.p);
      if (G.t > 1.4 && G.t < 4.2 && Math.random() < rdt * 5) lancerGerbe(0, e.p, ['#8ccf5a', '#b5a58a'], 1, 0.6, 0.7, 0.5, 0.02, 2);
    } else if (G.k === 'flocon') {
      if (passe(4.6)) {
        rnFin(G);
        this.partir(G.b, e, 'atchoum');
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of rnAll) m.count = 0;
    if (this.on && !relief.play) {
      if (!enPause) {
        for (const S of [
          betes.flock,
          contemplation.walkers,
          betes.foxes,
          betes.wolves,
          betes.bears,
          betesDesPays.boars,
          betesDesPays.kids,
          ruisseauxVivants.X || []
        ])
          for (const e of S) if (e.rnc !== undefined) e.rnc += rdt;
        if (alliances.L && alliances.L.rnc !== undefined) alliances.L.rnc += rdt;
        for (const G of this.L) this.temps(G, rdt);
        this.L = this.L.filter(G => !G.fini);
        this.chercher(rdt);
      }
      for (const G of this.L) {
        if (czIm - G.fr > 1 || !G.S || Regard.estCache(G.e.p)) continue;
        if (G.k === 'baille') {
          const u = rnDoux(monterPuisRedescendre(G.t, 0.5, 1.3, 2.1, 2.7));
          if (u > 0.04 && G.bz) {
            const z = G.S.bo;
            _rM.copy(G.M).setPosition(G.bz);
            _rN.makeTranslation(0, -z * 0.3 * u, -z * 0.5);
            _rM.multiply(_rN).scale(_rC.set(z * 0.8, z * 0.95 * u, z * 0.85));
            Dessin.ajouter(rnBou, _rM);
          }
        } else if (G.k === 'papillon') rnPap(G, enPause ? 0 : rdt);
        else if (G.k === 'flocon') rnFlo(G, rdt);
      }
      const F = this.F;
      if (F) {
        F.k = Math.min(1, F.k + (enPause ? 0 : rdt) / 0.9);
        if (F.va && F.k >= 1 && (F.v -= rdt * 0.7) <= 0) this.F = null;
        else {
          F.p.copy(F.a).lerp(F.b, rnDoux(F.k)).normalize();
          const G = F.sur && F.sur.rnj;
          if (G && G.S) {
            Dessin.attacher(_rM, G.M, 0, 0.03, -0.035, 0.15, 0.6);
            const E = _rM.elements,
              s = 1.5 / Math.hypot(E[0], E[1], E[2]);
            _rM.scale(_rC.set(s, s, s));
          } else {
            const v = Math.sin(Math.PI * F.k);
            Dessin.repereEn(
              F.p,
              F.h,
              Planete.rayonDuSol(F.p) + 0.008 + 0.28 * v,
              1.5 * F.v,
              v * 1.2 * Math.sin(now * 7),
              v * 1.4 * Math.sin(now * 5 + 1) + 0.08 * leVent * Math.sin(now * 3),
              now * 2 * v
            );
            _rM.copy(_zM);
          }
          Dessin.ajouter(rnFeu, _rM, _zc.set(F.c));
        }
      }
    }
    for (const m of rnAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  /* la légende dit ce que la bête est en train de faire */
  lire(L) {
    if (!this.L.length) return L;
    for (const o of L)
      for (const G of this.L)
        if (o.p === G.e.p) {
          o.t = G.k === 'jeu' ? rnTJ(G) : RNT[G.k](RNK[G.b][1], G);
          break;
        }
    return L;
  }

  /* toucher une bête tranquille lui donne une idée */
  toucher(p) {
    if (!this.on || plongee.on) return;
    let b = null,
      bd = Math.cos(0.04);
    for (const x of rnBetes()) {
      const d = x[1].p.dot(p);
      if (d > bd && rnVu(x[1]) && !x[1].rg.rn) {
        bd = d;
        b = x;
      }
    }
    if (b && rnVu(b[1])) {
      const g = this.choisir(...b);
      this.partir(b[0], b[1], g);
    }
  }

  voir() {
    const L = rnBetes().filter(x => !x[2]),
      T = L.length ? L : rnBetes();
    if (!T.length) {
      contemplation.noteQ.unshift('Tout le monde est occupé. Un petit rien, ça ne se commande pas');
      return;
    }
    const K = [...new Set(T.map(x => x[0]))];
    const k = K[this.ch++ % K.length],
      C = T.filter(x => x[0] === k).sort((a, b) => b[1].p.dot(directionDuSoleil) - a[1].p.dot(directionDuSoleil)),
      x = C[0];
    Regard.suivre({ k: k === 'kid' ? 'boar' : k, p: x[1].p, o: x[1], t: RNK[k][1] + ' ne fait rien. Regardez bien' });
    confortDeVue.zd = 12.7;
    this.att = { e: x[1], t: 0 };
  }
}
const petitsRiens = new PetitsRiens();
