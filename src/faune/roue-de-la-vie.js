class RoueDeLaVie {
  on = 0;
  T = [];
  V = [];
  B = [];
  D = [];
  W = [];
  M = [];
  L = [];
  P = [];
  S = [];
  R = [];
  N = [];
  G = null;

  recommencer() {
    Object.assign(this, {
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
      tours: this.tours || 0,
      st: { mort: 0, ne: 0, humus: 0, arbre: 0, fleur: 0 }
    });
  }

  especeDe(e) {
    return e.kind ? (e.stag ? 'stag' : e.kind) : 'sheep';
  }

  fleurirIci(p, r, sp) {
    const q = Sphere.autourDe(p, r, Planete.convientAuxFleurs, 8);
    if (!q) return null;
    let f;
    if (reveries.fl.length < Math.min(FLN - 6, this.fl0 + 150)) reveries.fl.push((f = {}));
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
    this.st.fleur++;
    return f;
  }

  nourrirLeSol(dt) {
    for (const o of this.T) {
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
          this.fleurirIci(
            o.p,
            0.034,
            o.ss === ecosysteme.si
              ? o.sp
              : ((o.ss = ecosysteme.si),
                (o.sp = [[0, 1, 4], [2, 3], [5]][Math.min(2, ecosysteme.si)][(Math.random() * [3, 2, 1][Math.min(2, ecosysteme.si)]) | 0]))
          )
        ) {
          o.n++;
          this.fa.nourrit = (this.fa.nourrit || 0) + 0.5;
          if (o.n === 3 && o.k > 0.5) {
            contemplation.evenement('refleurit', o.p);
            Carnet.remarquer('refleurit', o.p);
          }
        }
      }
      if (!o.a && o.k > 0.55 && o.t > 35 && g > 0.6 && arbres.length < vegetationVivante.foret + 22 && Math.random() < dt * 0.05)
        this.arbreQuiTombe(o);
    }
    if (this.T.some(o => o.k <= 0)) this.T = this.T.filter(o => o.k > 0);
  }

  arbreQuiTombe(o) {
    o.a = 1;
    const q = Sphere.autourDe(o.p, 0.02, Planete.estLibrePourPousser, 20);
    if (!q || arbres.length >= MAXT) return null;
    ajouterRessource(arbres, MAXT, q, 0.1);
    const t = arbres[arbres.length - 1];
    t.sap = true;
    t.age = 0;
    t.nee = ceNom[o.who] ? o.who : null;
    this.st.arbre++;
    this.fa.nourrit = (this.fa.nourrit || 0) + 1;
    lancerGerbe(0, q, ['#9be07a', '#ffe9a0'], 6, 0.3, 1.1, 1.1, 0.035, -0.2);
    contemplation.evenement('arbrene', q);
    Carnet.remarquer('arbrene', q);
    return t;
  }

  groupeDe(e) {
    return e.kind ? contemplation.walkers.filter(x => x.kind === e.kind && x.hc === e.hc) : betes.flock.filter(x => x.hd === e.hd);
  }

  direAdieu(e) {
    if (modeEnfants.on) return;
    e.adieu = 17;
    e.veil = null;
    this.mT = rnd(70, 120);
    e.von = { on: 1, p: e.p };
    const L = this.groupeDe(e)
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

  vivreLesAges(dt) {
    this.mT -= dt;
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
        this.mT <= 0 &&
        e.ag > e.life &&
        jour(e) &&
        !(e.al > 0) &&
        !(e.run > 0) &&
        !e.duel &&
        !e.z3 &&
        !e.moving &&
        this.groupeDe(e).filter(x => !x.lamb && !x.fa).length > 3
      )
        this.direAdieu(e);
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
          this.st.mort++;
          this.fa.mortp = (this.fa.mortp || 0) + 1;
          contemplation.evenement('adieu', v.p);
          Carnet.remarquer('adieu', v.p);
        }
      } else if (this.mT <= 0 && W.filter(w => !w.pup).length > 2) {
        const o = W.find(w => w.ag > w.life && jour(w) && !w.moving);
        if (o) {
          o.adieu = 16;
          this.mT = rnd(70, 120);
          Sons.bruit('adieu', o.p);
        }
      }
    }
    for (const f of betes.foxes) {
      cercleDeLaVie.vieillir(f, f.sc < 1);
      f.ag += dt;
      if (f.ag > f.life && f.st === 'sleep' && betes.foxes.length > 2 && !f.dead) {
        f.dead = 1;
        this.faireNaitrePetit(f.p, 'renard');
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
              id: 20 + this.st.ne,
              ph: rnd(0, 9),
              fa: 1,
              mom: m,
              nais: 0,
              male: Math.random() < 0.5
            })
          );
          this.naitre(q, 'faon');
        }
      }
      if (P && P.st === 'rest' && W.length && W.length < lkMeute() && W.filter(w => w.pup).length < 2 && Math.random() < dt / 40) {
        const m = W[W.length - 1],
          q = Sphere.decaler(m.p, 0.04, rnd(0, TAU), new V3());
        if (Planete.convientAuxCerfs(q)) {
          W.push(new LoupSauvage({ p: q, head: Sphere.capAuHasard(q), id: W.length, ph: rnd(0, 9), sc: 0.5, pup: 1 }));
          this.naitre(q, 'louveteau');
        }
      }
    }
  }

  naitre(p, k) {
    this.st.ne++;
    lancerGerbe(0, p, ['#ffe9a0', '#ffd0e0', '#ffffff'], 8, 0.4, 1.3, 1.2, 0.04, -0.2);
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  /* --- les petits fossoyeurs --- */
  faireNaitrePetit(p, who) {
    if (modeEnfants.on || Planete.altitude(p) < NIVEAU_DES_TERRES || this.N.length > 5) return;
    const a = rnd(0, TAU);
    this.fa.mort = (this.fa.mort || 0) + 0.5;
    this.N.push({ p: p.clone(), h: Sphere.capAuHasard(p), who, t: 0, b: [0, 1].map(i => ({ a: a + i * Math.PI, d: 0.05 })) });
  }

  vivreNecrophores(dt) {
    for (const n of this.N) {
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
        this.fa.recycle = (this.fa.recycle || 0) + 0.5;
        cercleDeLaVie.humusCe(n.p, 0.55, n.who);
      }
    }
    if (this.N.some(n => n.x)) this.N = this.N.filter(n => !n.x);
  }

  vivreLoups(p) {
    return betes.wolves.some(w => w.p.dot(p) > Math.cos(0.06)) || betes.bears.some(b => b.p.dot(p) > Math.cos(0.06) && b.st !== 'sleep');
  }

  voler(v, tp, sp, dt, k = 2) {
    Animal.orienter(v, tp, Math.min(1, dt * k));
    Animal.faireAvancer(v, sp, dt);
  }

  vivreVautours(dt) {
    for (const v of this.V) {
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
        this.voler(v, Sphere.decaler(v.c, 0.13 + 0.025 * v.id, v.a + (v.id * TAU) / this.V.length, _ka), 0.042, dt);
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
            const o = this.V.find(
              o => o !== v && (o.st === 'desc' || o.st === 'sol') && o.cc && o.cc.t > 45 && Sphere.distance(o.p, v.p) < 1.1
            );
            if (o) {
              c = o.cc;
              vu = 1;
            }
          }
          if (c && !this.vivreLoups(c.p)) {
            v.st = 'desc';
            v.cc = c;
            v.vu = vu;
            v.sl = Sphere.decaler(c.p, 0.036 + 0.006 * (v.id % 2), (v.id * TAU) / this.V.length + 0.4, new V3());
            for (let i = 1; i < 12 && (Planete.altitude(v.sl) < NIVEAU_DES_TERRES || Planete.estMouille(v.sl, 0.008)); i++)
              Sphere.decaler(c.p, 0.038, (v.id * TAU) / this.V.length + 0.4 + i * 0.52, v.sl);
          }
        }
      } else if (v.st === 'desc') {
        const c = v.cc;
        if (!c || c.t < 20 || this.vivreLoups(c.p)) {
          v.st = 'vol';
          v.c.copy(v.p);
          continue;
        }
        const d = Sphere.distance(v.p, v.sl);
        this.voler(v, v.sl, Math.min(0.05, d * 0.7 + 0.004), dt, d < 0.15 ? 6 : 2.5);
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
        if (!c || c.t < 32 || this.vivreLoups(v.p) || nt) {
          v.st = 'vol';
          v.c.copy(v.p);
          v.sc = 12;
          Sons.bruit('flap', v.p);
          continue;
        }
        Animal.orienter(v, c.p, Math.min(1, dt * 4));
        c.t -= dt * 0.45;
        this.fa.recycle = (this.fa.recycle || 0) + dt * 0.012;
        if (v.t <= 0) {
          v.t = rnd(4, 10);
          if (Math.random() < 0.5) v.sp = 1.7;
        }
      } else if (v.st === 'gite') {
        const d = Sphere.distance(v.p, v.r);
        if (d > 0.006) {
          this.voler(v, v.r, Math.min(0.045, d + 0.004), dt, d < 0.2 ? 6 : 2.5);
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
  vivreGypaete(dt) {
    const j = this.J;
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
        this.st.os = (this.st.os || 0) + 1;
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
      this.voler(j, Sphere.decaler(j.c, 0.17, j.a, _ka), 0.045, dt);
      j.alt += (2.5 - j.alt) * Math.min(1, dt * 0.5);
      if ((j.sc -= dt) <= 0) {
        j.sc = 1.5;
        const c = Sphere.plusProcheParmi(
          betes.carcass.filter(c => c.t > 6 && c.t < 48 && !c.os),
          j.p,
          1.3
        );
        if (c && !this.vivreLoups(c.p) && !this.V.some(v => v.cc === c && v.st === 'sol')) {
          j.cc = c;
          j.st = 'vers';
        }
      }
    } else if (j.st === 'vers' || j.st === 'bas') {
      const p = j.st === 'vers' ? j.cc.p : j.ro,
        d = Sphere.distance(j.p, p);
      if (j.st === 'vers' && (j.cc.t <= 0 || this.vivreLoups(p))) {
        j.st = 'vol';
        j.c.copy(j.p);
        return;
      }
      this.voler(j, p, Math.min(0.06, d * 0.8 + 0.004), dt, d < 0.15 ? 6 : 2.5);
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
      if (d > 0.012 || j.alt < 2.3) this.voler(j, d > 0.05 ? j.ro : Sphere.decaler(j.ro, 0.05, (j.a += dt * 0.9), _ka), 0.04, dt, 3);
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
        this.fa.recycle = (this.fa.recycle || 0) + 0.3;
        j.st = nt ? 'gite' : 'vol';
        j.c.copy(j.p);
      }
    } else if (j.st === 'gite') {
      const d = Sphere.distance(j.p, j.r);
      if (d > 0.006) {
        this.voler(j, j.r, Math.min(0.045, d + 0.004), dt, d < 0.2 ? 6 : 2.5);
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

  vivreBousiers(dt) {
    const cv = Regard.cone(0.9);
    for (const e of [...betes.flock, ...contemplation.walkers, ...betesDesPays.boars, ...betes.bears, ...betes.foxes, ...betes.hogs]) {
      if (e.kind === 'peng' || e.lamb || e.p.dot(contemplation.vc) < cv) continue;
      if (e.grn > 0) {
        if ((e.grn -= dt) <= 0) cercleDeLaVie.crotte(e, 1);
      } else if (e.st === 'graze' && !e.moving && Math.random() < dt / 150) cercleDeLaVie.crotte(e);
    }
    for (const d of this.D) {
      d.t += dt;
      if (d.t > 110 && !d.by) {
        d.x = 1;
        cercleDeLaVie.humusCe(d.p, 0.12);
        if (d.seed) cercleDeLaVie.ronceCe(d.p);
      }
    }
    if (this.D.some(d => d.x)) this.D = this.D.filter(d => !d.x);
    for (const b of this.B) {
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
        const L = this.D.filter(d => !d.by && d.t > 2);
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
          this.fa.recycle = (this.fa.recycle || 0) + 0.4;
          b.der = cercleDeLaVie.humusCe(b.p, 0.4);
          if (b.d && b.d.seed) cercleDeLaVie.ronceCe(b.p);
          b.d = null;
          b.st = 'repos';
          b.t = rnd(5, 16);
        }
      }
    }
  }

  pleuvoir(q) {
    return averses.some(c => c.raining && !c.sn && c.p.dot(q) > Math.cos(0.15));
  }

  lieuEnMer(dt) {
    if ((this.wT = (this.wT || 0) - dt) <= 0) {
      this.wT = 1.4;
      if (ecosysteme.si < 3 && this.W.length < 9) {
        const q = Sphere.autourDe(contemplation.vc, 0.35, Planete.convientAuxFleurs, 6),
          h = pick(this.T),
          z = q && this.pleuvoir(q) ? q : h && Math.random() < 0.25 ? Sphere.autourDe(h.p, 0.025, Planete.convientAuxFleurs, 6) : null;
        if (z) this.W.push({ p: z.clone(), h: Sphere.capAuHasard(z), t: 0, l: rnd(30, 60), k: 0 });
      }
    }
    for (const w of this.W) {
      w.t += dt;
      w.k += ((w.t < w.l && !w.pris ? 1 : 0) - w.k) * Math.min(1, dt * 2);
      if (w.t > w.l + 3) w.x = 1;
    }
    if (this.W.some(w => w.x)) this.W = this.W.filter(w => !w.x);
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
          Sphere.plusProche(arbres, m.p, 0.6, t => z7Tree(null)(t) && !this.M.some(o => o !== m && o.tr === t) && Math.random() < 0.7) ||
          Sphere.plusProche(arbres, m.p, 3, t => t.amt >= 1);
        if (t) {
          m.tr = t;
          fly(m, t.p, Planete.rayonDuSol(t.p) + Dessin.cime(t) - 0.03, 'arbre');
        }
      };
    for (const m of this.M) {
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
          m.y = m.y1;
          m.t = m.nx === 'arbre' ? rnd(7, 16) : rnd(12, 25);
          if (alliances.on && m.nx === 'arbre') {
            alliances.nourrit(m);
            batisseurs.poser(m);
          }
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
        const w = Sphere.plusProche(this.W, m.p, 0.45, w => !w.by && w.k > 0.5),
          r = this.R.find(r => r.b > 0.3 && r.mu > 0.8 && Sphere.distance(r.p, m.p) < 0.7);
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
                q => Planete.convientAuxFleurs(q) && !betes.toutesLesBetes().some(e => e.p.dot(q) > Math.cos(0.05)),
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
          const w = Sphere.plusProche(this.W, m.p, 0.08, w => !w.by && w.k > 0.5);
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
  poserSurLeTronc(t) {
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
    if (this.L.length > 6) this.L.shift();
    this.L.push(l);
    this.fa.feuille = (this.fa.feuille || 0) + 1;
  }

  vivreTroncs(dt) {
    for (const l of this.L) {
      l.t += dt * (this.pleuvoir(l.p) ? 2 : 1);
      if (l.t > 0) l.on = 1;
      if (l.t > 90 && !l.e) {
        l.e = 1;
        contemplation.evenement('tronc', l.p);
        Carnet.remarquer('tronc', l.p);
      }
      if (l.t > l.life) {
        l.x = 1;
        this.fa.recycle = (this.fa.recycle || 0) + 1;
        for (const q of [l.q[0], l.q[2]]) {
          const o = cercleDeLaVie.humusCe(q, 0.9, 'tronc');
          if (o) o.t = 20;
        }
        vieuxArbres.relever(l);
      }
    }
    if (this.L.some(l => l.x)) this.L = this.L.filter(l => !l.x);
  }

  /* --- pissenlits --- */
  pissenlit(p) {
    const o = { p: p.clone(), h: Sphere.capAuHasard(p), st: 'ros', t: rnd(0, 6), k: 0, ph: rnd(0, 9), n: 0, sc: rnd(0.9, 1.25) };
    this.P.push(o);
    return o;
  }

  noter(G, st, t) {
    G.st = st;
    G.tt = 0;
    G.t = t;
    G.res = CEN[st];
    if (confortDeVue.fol && confortDeVue.fol.k === 'vie') {
      confortDeVue.fol.t = t;
      $('czFolT').textContent = t;
    }
  }

  suivre() {
    if (!this.on || relief.play) return;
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
    this.G = { p, h: Sphere.capAuHasard(p), y: Planete.rayonDuSol(p) + 0.1, st: '', tt: 0, t: '', n: 0, al: 1 };
    this.montrer(true);
    Regard.suivre({ p, k: 'vie', t: '' });
    confortDeVue.zd = 13.3;
    this.noter(this.G, 'plante', 'Un brin d’herbe boit la lumière');
  }

  tourDuCercle(G) {
    this.tours++;
    G.n++;
    contemplation.evenement('cercle', G.p);
    Carnet.inscrire('s_cercle');
    Sons.bruit('chime', G.p);
  }

  vivreLEtincelle(dt) {
    const G = this.G;
    if (!G) return;
    if (!confortDeVue.fol || confortDeVue.fol.k !== 'vie') {
      if ((G.lost = (G.lost || 0) + dt) > 0.5) this.G = null;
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
          this.noter(G, 'plante', 'La plante attend le matin, et que quelqu’un ait faim');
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
      const a = lapins.includes(e) ? 'un lapin' : ceMots[this.especeDe(e)];
      G.bt = rnd(24, 38);
      /* un ancien parmi les siens : c'est son dernier été */ G.lap = lapins.includes(e);
      G.fin = !modeEnfants.on && !G.lap && !(G.fini && Math.random() < 0.5);
      G.fini = G.fin;
      if (G.fin && this.groupeDe(e).filter(x => !x.lamb && !x.fa).length > 3) {
        const v = this.groupeDe(e)
          .filter(x => !x.lamb && !x.fa && !x.adieu && Sphere.distance(x.p, G.p) < 0.3)
          .sort((x, y) => (y.ag || 0) - (x.ag || 0))[0];
        if (v) G.e = v;
      } else G.fin = 0;
      cercleDeLaVie.vieillir(G.e);
      this.fa.broute = (this.fa.broute || 0) + 1;
      this.noter(G, 'bete', G.fin ? `L’herbe est devenue ${ceNom[this.especeDe(G.e)]}` : `L’herbe est devenue ${a}`);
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
          this.direAdieu(e);
          const x = G.tt;
          this.noter(G, 'bete', 'Il est temps. Les siens s’approchent');
          G.tt = x;
        }
        if ((!G.fin && G.tt > G.bt && !e.moving) || G.tt > 150) {
          const d = cercleDeLaVie.crotte(e) || { p: e.p.clone(), t: 0 };
          if (!this.D.includes(d)) this.D.push(d);
          G.d = d;
          const b = this.B.filter(b => b.st === 'repos').sort((x, y) => Sphere.distance(x.p, d.p) - Sphere.distance(y.p, d.p))[0];
          if (b) {
            b.want = d;
            b.t = 0;
            d.t = 3;
            if (Sphere.distance(b.p, d.p) > 0.3) Sphere.decaler(d.p, 0.2, rnd(0, TAU), b.p);
          }
          this.noter(G, 'crotte', 'Ce qui reste d’un repas intéresse déjà quelqu’un');
        }
        return;
      }
      if (e.car) {
        G.c = e.car;
        this.noter(G, 'reste', `Ici dort ${ceNom[e.car.who] || 'une vie'}`);
        return;
      }
      const P = [...betes.wolves, ...betes.foxes, ...(betes.eagle ? [betes.eagle] : []), ...betes.owls],
        x = P.sort((a, b) => Sphere.distance(a.p, G.p) - Sphere.distance(b.p, G.p))[0];
      if (x && Sphere.distance(x.p, G.p) < 0.12) {
        G.e = x;
        G.bt = rnd(22, 34);
        this.noter(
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
        this.noter(G, 'sol', 'La terre l’accueille');
      }
      return;
    }
    if (G.st === 'pred') {
      const x = G.e;
      if (x.dead) {
        G.T = cercleDeLaVie.humusCe(G.p, 0.6, 'renard');
        this.noter(G, 'sol', 'La terre l’accueille');
        return;
      }
      go(x.p, Planete.rayonDuSol(x.p) + (x.alt || 0) + 0.35, 6);
      if ((G.tt > G.bt && !(x.alt > 0.3)) || G.tt > 60) {
        const d = { p: G.p.clone(), t: 3 };
        this.D.push(d);
        G.d = d;
        const b = this.B.find(b => b.st === 'repos');
        if (b) {
          b.want = d;
          b.t = 0;
          if (Sphere.distance(b.p, d.p) > 0.3) Sphere.decaler(d.p, 0.2, rnd(0, TAU), b.p);
        }
        this.fa.crotte = (this.fa.crotte || 0) + 0.5;
        this.noter(G, 'crotte', 'Le chasseur rend à la terre ce qu’il lui doit');
      }
      return;
    }
    if (G.st === 'reste') {
      const c = G.c;
      go(c.p, Planete.rayonDuSol(c.p) + 0.2);
      const v = this.V.find(v => v.st === 'sol' && v.cc === c);
      if (v && G.tt > 12 && !G.rp && Math.random() < dt * 0.06) {
        G.rp = 1;
        G.v = v;
        this.noter(G, 'rapace', 'La vie s’envolera avec le vautour');
        return;
      }
      if (v && !G.vv) {
        G.vv = 1;
        const x = G.tt;
        this.noter(G, 'reste', 'Les vautours font le grand ménage');
        G.tt = x;
      }
      if (G.tt > 25 && !v) c.t -= dt * 0.8;
      if (c.t <= 0 || !betes.carcass.includes(c)) {
        G.T = this.T.find(o => o.p.dot(c.p) > Math.cos(0.025)) || cercleDeLaVie.humusCe(c.p, 0.8, c.who);
        G.vv = G.rp = 0;
        this.noter(G, 'sol', 'La terre l’accueille');
      }
      return;
    }
    if (G.st === 'rapace') {
      const v = G.v;
      go(v.p, Planete.rayonDuSol(v.p) + v.alt + 0.3, 8);
      if (v.st === 'vol' && G.t.startsWith('La vie s’en')) {
        const x = 0;
        this.noter(G, 'rapace', 'Portée par l’air chaud, très haut');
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
        this.noter(G, 'sol', 'Retombée du ciel, la vie retrouve la terre');
        if (G.T) G.p.copy(G.p);
      }
      return;
    }
    if (G.st === 'crotte') {
      const b = this.B.find(b => b.d === G.d);
      go(G.d.p, Planete.rayonDuSol(G.d.p) + 0.1);
      if (b && b.st === 'boule') {
        G.b = b;
        this.noter(G, 'boule', 'Un bousier façonne sa boule');
      } else if (G.tt > 40 || (G.d.x && !b)) {
        G.T = cercleDeLaVie.humusCe(G.p, 0.4);
        G.d.x = 1;
        this.noter(G, 'sol', 'La pluie et les vers s’en chargent');
      }
      return;
    }
    if (G.st === 'boule') {
      const b = G.b;
      go(b.p, Planete.rayonDuSol(b.p) + 0.16, 8);
      if (b.st === 'roule' && !G.r) {
        G.r = 1;
        this.noter(G, 'boule', b.nu ? 'Il pousse, guidé par la Voie lactée' : 'Il pousse tout droit, guidé par le soleil');
      }
      if (b.st === 'enterre' && G.r === 1) {
        G.r = 2;
        this.noter(G, 'boule', 'La boule descend sous l’herbe');
      }
      if (b.st === 'repos' || b.st === 'dort') {
        G.r = 0;
        G.T = b.der || cercleDeLaVie.humusCe(G.p, 0.4);
        this.noter(G, 'sol', 'La terre l’accueille');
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
        this.noter(G, 'sol', ecosysteme.si === 3 ? 'Sous la neige, la terre garde tout' : 'Vers et racines travaillent en silence');
        G.tt = x;
      }
      if (G.tt < (ecosysteme.si === 3 ? 26 : 11)) return;
      G.sv = 0;
      const p = o ? o.p : G.p;
      if (ecosysteme.si < 3 && Math.random() < 0.3 && arbres.length < MAXT) {
        const t = o && this.arbreQuiTombe(o);
        if (t) {
          G.hp = t;
          this.tourDuCercle(G);
          this.noter(
            G,
            'arbre',
            ceNom[o.who] ? `Un arbre naît là où dormait ${ceNom[o.who]}` : 'Un jeune arbre sort de cette terre bien nourrie'
          );
          return;
        }
      }
      if (ecosysteme.si < 2 && Math.random() < 0.5) {
        const q = Sphere.autourDe(p, 0.02, q => Planete.convientAuxFleurs(q) && !vgBusy(q), 12);
        if (q) {
          const x = this.pissenlit(q);
          x.st = 'ros';
          x.t = 8;
          x.k = 0.4;
          G.hp = x;
          this.tourDuCercle(G);
          this.noter(G, 'graine', 'Un pissenlit ouvre son soleil');
          return;
        }
      }
      const f = ecosysteme.si < 3 && this.fleurirIci(p, 0.018);
      if (f) {
        f.b = 0.15;
        G.hp = f;
      } else G.hp = null;
      this.tourDuCercle(G);
      this.noter(G, 'plante', f ? 'La terre refleurit. Tout recommence' : 'Un brin d’herbe perce. Tout recommence');
      return;
    }
    if (G.st === 'arbre') {
      const t = G.hp;
      go(t.p, Planete.rayonDuSol(t.p) + 0.3);
      if (G.tt > 13) {
        G.hp = null;
        const q = Sphere.autourDe(t.p, 0.025, Planete.convientAuxFleurs, 10);
        if (q) G.hp = { p: q };
        this.noter(G, 'plante', 'À son pied, l’herbe profite de l’ombre');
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
          this.noter(G, 'plante', 'La graine s’est posée loin de chez elle');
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
        this.noter(G, 'graine', 'Le soleil est devenu lune. Il attend le vent');
        G.tt = x;
        o.t = 0;
      }
      if (o.st === 'cl' && o.t > 11 && Math.random() < dt * 0.4) {
        o.st = 'nu';
        o.t = 0;
        o.n = 0;
        for (let i = 0; i < 7; i++)
          this.S.push({ p: o.p.clone(), y: 0.12, t: 0, l: rnd(11, 19), ph: rnd(0, 9), a: rnd(-0.5, 0.5), s: rnd(0.8, 1.3) });
        contemplation.evenement('envol', o.p);
        Carnet.remarquer('envol', o.p);
      }
      if (o.st === 'nu' && this.S.length) {
        G.gr = this.S[this.S.length - 1];
        confortDeVue.zd = 14;
        this.noter(G, 'graine', 'Une graine part avec le vent');
      } else if (o.x || G.tt > 90) {
        G.hp = null;
        this.noter(G, 'plante', 'Un brin d’herbe boit la lumière');
      }
    }
  }

  aile(s, a, b) {
    return Forme.assembler([
      [Forme.boite(0.17, 0.011, 0.1), a, Forme.placeSimple(s * 0.085, 0, 0)],
      [Forme.boite(0.1, 0.01, 0.085), b, Forme.placeSimple(s * 0.2, 0, -0.008)],
      ...[0, 1, 2, 3].map(i => [Forme.boite(0.075, 0.008, 0.014), b, Forme.placeSimple(s * 0.275, 0, 0.024 - i * 0.021)])
    ]);
  }

  geometrie(c) {
    return Forme.enNombreAvecContour(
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
    );
  }

  matiere(s) {
    return Forme.enNombre(Forme.assembler([[Forme.boite(0.07, 0.006, 0.042), '#ffffff', Forme.placeSimple(s * 0.035, 0, -0.004)]]), 5);
  }

  couleurs(...a) {
    return a.map(c => new THREE.Color(c));
  }

  montrer(v) {
    eauDuMonde.montrer(v);
    this.show = v ? 1 : 0;
    $('czpDgV').textContent = 'caché';
    $('czpDg').setAttribute('aria-pressed', 'false');
    $('czpVg').setAttribute('aria-pressed', v ? 'true' : 'false');
    $('czpVgV').textContent = v ? 'visible' : 'caché';
    $('cyc').setAttribute('aria-label', 'Le cercle de la vie');
  }

  /* --- balade, étiquettes, carnet --- */
  signaler(L) {
    if (!this.on || relief.play) return;
    const v = [...betes.flock, ...contemplation.walkers, ...betes.wolves].find(e => e.adieu > 0);
    if (v) L.push({ k: 'adieu', p: v.p, d: 13.8, w: 14 });
    const s = this.V.find(v => v.st === 'sol');
    if (s) L.push({ k: 'vautour', p: s.p, d: 13.6, w: 7 });
    const j = this.J;
    if (j && ['monte', 'bas', 'mange'].includes(j.st)) L.push({ k: 'gypaete', p: j.ro, d: 14, w: 7 });
    const b = this.B.find(b => b.st === 'roule' || b.st === 'danse');
    if (b) L.push({ k: 'bousier', p: b.p, d: 12, w: 4 });
    const m = this.M.find(m => m.w || m.st === 'baies');
    if (m) L.push({ k: 'merle', p: m.p, d: 12.2, w: 4 });
    const o = this.T.find(o => o.n > 4 && o.k > 0.4);
    if (o) L.push({ k: 'humus', p: o.p, d: 12.6, w: 3 });
    const l = this.L.find(l => l.e);
    if (l) L.push({ k: 'tronc', p: l.p, d: 12.6, w: 2.6 });
    if (this.S.length > 3) L.push({ k: 'pissenlit', p: this.S[0].p, d: 12.6, w: 5 });
    const w = betes.wolves.find(w => w.pup);
    if (w) L.push({ k: 'louveteau', p: w.p, d: 13.4, w: 3 });
    const f = contemplation.walkers.find(e => e.fa);
    if (f) L.push({ k: 'deer', p: f.p, d: 13.6, w: 3 });
  }

  raconter(L) {
    if (relief.play) return;
    const G = this.G;
    if (G) L.push({ k: 'vie', p: G.p, t: G.t });
    for (const e of [...betes.flock, ...contemplation.walkers]) {
      if (e.adieu > 0)
        L.push({
          k: 'adieu',
          p: e.p,
          t: `${ceNom[this.especeDe(e)][0].toUpperCase() + ceNom[this.especeDe(e)].slice(1)} s’endort, entourée des siens`.replace(
            /^(Un [^,]*), entourée/,
            '$1, entouré'
          )
        });
      else if (e.veil && e.veil.ok)
        L.push({ k: this.especeDe(e) === 'sheep' ? 'sheep' : 'deer', p: e.p, t: 'Il reste un moment auprès d’un ancien' });
      else if (e.ag !== undefined && e.vieillirEtPartir() && this.especeDe(e) !== 'peng')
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
    for (const n of this.N) L.push({ k: 'necro', p: n.p, t: 'Deux nécrophores rendent une petite vie à la terre' });
    for (const v of this.V)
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
    const j = this.J;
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
    for (const b of this.B)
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
    for (const m of this.M)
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
    for (const w of this.W) if (w.k > 0.5) L.push({ k: 'ver', p: w.p, t: 'Un ver de terre prend la pluie' });
    for (const l of this.L)
      if (l.on) L.push({ k: 'tronc', p: l.p, t: l.e ? 'Un tronc couché nourrit tout un petit monde' : 'Un arbre vient de tomber' });
    for (const o of this.P)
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
    for (const r of this.R)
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
    for (const o of this.T)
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

  contexte(C, vc) {
    if (!this.on) return;
    const n = (L, a) => L.some(x => x.p.dot(vc) > Math.cos(a));
    Object.assign(C, {
      vautour: n(this.V, 0.35),
      gypaete: !!this.J && n([this.J], 0.35),
      bousier: n(
        this.B.filter(b => b.st !== 'dort' && b.st !== 'repos'),
        0.2
      ),
      necro: n(this.N, 0.22),
      merle: n(this.M, 0.25),
      ver: n(
        this.W.filter(w => w.k > 0.6),
        0.2
      ),
      pissenlit: n(
        this.P.filter(o => o.st === 'fl' || o.st === 'cl'),
        0.2
      ),
      ronce: n(
        this.R.filter(r => r.k > 0.5),
        0.25
      )
    });
  }
}
var cercleDeVie = new RoueDeLaVie();
