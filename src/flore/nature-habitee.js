/* ================= v101 : la nature habitée =================
   Les lieux de la v100 trouvent leurs habitants. Les abeilles se partagent la lavande, une fleur chacune ; les merles vident le cerisier et replantent sans le savoir ;
   les manchots prennent l'iceberg comme on prend le bac ; la rémiz tisse un nid qui pend du saule ; les souris montent aux épis sous la crécerelle ;
   et les belles-dames, nées du désert en fleurs, traversent la planète jusqu'à la lavande. */
class Souris extends Animal {}
class ManchotVoyageur extends Animal {}
class PhoqueVoyageur extends Animal {}
const HBN = SUR_TELEPHONE ? { ab: 5, me: 2, ma: 3, so: 3, bd: 7, ce: 7 } : { ab: 10, me: 3, ma: 5, so: 5, bd: 14, ce: 12 },
  HBV = () => ({ on: 0, st: {}, A: [], M: [], C: [], P: [], Q: null, R: null, S: [], K: null, D: [], ds: 'dort', dt: 0, vt: 0, nj: 0 });
class NatureHabitee extends Systeme {
  constructor() {
    super('HB');
    Object.assign(this, HBV());
  }

  recommencer() {
    Object.assign(this, HBV());
    for (const m of hbAll) m.count = 0;
    if (!natureDesPays.on) return;
    this.on = 1;
    if (natureDesPays.L.length > 4)
      this.A = Array.from({ length: HBN.ab }, (_, i) => ({
        ...ozOis(Sphere.decaler(natureDesPays.cl, 0.07, i, new V3()), 0.3),
        i,
        k: 0,
        t: i * 0.4,
        fl: -1,
        bu: 0
      }));
    const ce = natureDesPays.T.filter(t => t.k === 'cerisier');
    if (ce.length) {
      this.C = ce.map(t => ({ t, k: HBC.map(() => 0), a: 0 }));
      this.M = Array.from({ length: HBN.me }, (_, i) => {
        const t = ce[i % ce.length],
          [q, y] = hbCime(t, i, 0.47);
        return { ...ozOis(q, y), i, t: rnd(2, 8), a: t, st: 'perche', ny: 0 };
      });
    }
    const sa =
      natureDesPays.T.find(
        t => t.k === 'saule' && natureDesPays.T.filter(o => o !== t && Sphere.distance(o.p, t.p) < 0.025).length === 0
      ) || natureDesPays.T.find(t => t.k === 'saule');
    if (sa) {
      const [q, y] = hbCime(sa, 1, 0.5);
      this.R = {
        t: sa,
        k: ecosysteme.si === 1 ? 1 : 0,
        st: 'rien',
        j: 0,
        fa: 0,
        O: [0, 1].map(i => ({ ...ozOis(q, y), i, t: rnd(1, 5), st: 'perche', po: 0 })),
        n: 0,
        J: []
      };
      const dir = _hb1
        .copy(sa.e || sa.p)
        .sub(sa.p)
        .addScaledVector(sa.p, -sa.p.dot(_hb1))
        .normalize();
      this.R.q = Sphere.decalerVers(sa.p, dir, 0.019 * sa.s);
      this.R.h = dir.clone();
    }
    if (natureDesPays.F.length > 10) {
      this.S = Array.from({ length: HBN.so }, (_, i) => {
        const f = natureDesPays.F[natureDesPays.F.length - 1 - i * 5] || natureDesPays.F[0];
        return new Souris({
          i,
          p: f.p.clone(),
          h: Sphere.capAuHasard(f.p),
          vp: f.p.clone(),
          y: 0,
          st: 'bas',
          t: rnd(1, 6),
          f,
          mg: 0,
          moving: 0
        });
      });
      const n = natureDesPays.F[natureDesPays.F.length - 3];
      this.bo = n;
      const c = Sphere.decaler(natureDesPays.cb, 0.05, 1, new V3());
      this.K = { ...ozOis(c, 2.2), st: 'loin', t: rnd(8, 16), ny: 0, n: 0 };
    }
    if (natureDesPays.D && natureDesPays.cl)
      this.D = Array.from({ length: HBN.bd }, (_, i) => ({
        i,
        p: natureDesPays.D.c.clone(),
        h: Sphere.capAuHasard(natureDesPays.D.c),
        y: 0.2,
        ph: rnd(0, 9),
        k: 0,
        f: null,
        t: 0
      }));
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    this.vivreAbeilles(dt);
    this.vivreMerles(dt);
    this.glacer(dt);
    this.vivreRemiz(dt);
    this.vivreBle(dt);
    this.vivreDames(dt);
    if ((this.vt -= dt) <= 0) {
      this.vt = 1;
      if (positionDeVue.d < 16) {
        const v = (k, p, a = 0.09) => p && Regard.estAutour(p, a) && Carnet.inscrire(k);
        if (this.R && this.R.O[0].vu > 0.5) v('remiz', this.R.O[0].p);
        if (this.S[0]) v('sourismoisson', this.S[0].p, 0.06);
        if (this.K && this.K.st === 'plane') v('crecerelle', this.K.p);
        if (this.D[0] && this.D[0].k > 0.5) v('belledame', this.D[0].p);
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of hbAll) m.count = 0;
    if (this.on && !relief.play) {
      const cv = Math.cos(1),
        loin = positionDeVue.d,
        see = p => p.dot(contemplation.vc) > cv && !Regard.estCache(p);
      if (loin < 19)
        for (const a of this.A)
          if (a.k > 0.03 && see(a.p)) {
            const v = a.u < 1;
            Dessin.repereEn(
              a.p,
              a.h,
              gfHaut(a, a.y) + (v ? 0.008 * Math.sin(now * 5 + a.ph) : 0),
              1.25 * a.k,
              v ? 0.1 : 0.5,
              0,
              v ? 0 : 0.5 * Math.sin(now * 1.3 + a.ph)
            );
            Dessin.ajouter(hbAbC, _zM);
            _zM.scale(_hb1.set(1, v || Math.sin(now * 2 + a.ph) > 0.8 ? 0.4 + 2.6 * Math.abs(Math.sin(now * 47 + a.ph)) : 1, 1));
            Dessin.ajouter(hbAbA, _zM);
          }
      if (loin < 24) {
        for (const C of this.C)
          if (see(C.t.p) && C.k.some(k => k > 0.02)) {
            ntBase(C.t, _hbA);
            HBC.forEach(([x, y, z], i) => {
              if (C.k[i] < 0.03) return;
              Dessin.attacher(_hbB, _hbA, x, y, z, 0.12 * leVent * Math.sin(now * 1.9 + i), i, 0);
              _hbB.scale(_hb1.setScalar(C.k[i] * 1.25));
              Dessin.ajouter(hbCer, _hbB);
            });
          }
        for (const o of this.M)
          if (see(o.p)) {
            const v = o.u < 1,
              dort = !v && Horloge.soleil(o.p) < -0.05;
            o.ny =
              (o.ny || 0) +
              ((v || dort ? 0 : 1.1 * Math.sin(Dessin.parPaliers(now * 0.6 + o.ph) * 2.4)) - (o.ny || 0)) * Math.min(1, rdt * 6);
            Dessin.repereEn(
              o.p,
              o.h,
              gfHaut(o, o.y),
              1.6,
              v ? 0.08 : o.st === 'sol' ? 0.3 * Math.max(0, Math.sin(now * 4 + o.ph)) : ecosysteme.si === 0 ? -0.3 : -0.1,
              0,
              o.ny,
              dort ? 0.86 : 1
            );
            _hbA.copy(_zM);
            Dessin.ajouter(hbMeC, _hbA);
            hbVole(_hbA, 0.7 * Math.sin(now * 17 + o.ph), !v, '#25222b', 0.85);
          }
        const R = this.R;
        if (R && see(R.t.p)) {
          const y = (R.y0 = 0.34 * R.t.s);
          if (R.k > 0.04) {
            const w = 0.05 + 0.09 * leVent;
            Dessin.repereEn(
              R.q,
              R.h,
              Planete.rayonDuSol(R.q) + y,
              1.35 * Math.cbrt(R.k),
              w * Math.sin(now * 1.4),
              w * Math.sin(now * 1.1 + 1)
            );
            _hbA.copy(_zM);
            Dessin.ajouter(hbNid, _hbA, _hbK.set(ecosysteme.si >= 2 ? '#c8c0b0' : '#ffffff'));
            if (R.j)
              for (let i = 0; i < R.j; i++) {
                Dessin.attacher(
                  _hbB,
                  _hbA,
                  (i - 1) * 0.011,
                  -0.034 + 0.006 * (i % 2),
                  0.062 + (R.be > 0 ? 0.009 * Math.abs(Math.sin(now * 13 + i)) : 0),
                  -0.35,
                  0,
                  0
                );
                Dessin.ajouter(hbBec, _hbB);
              }
          }
          for (const o of [...R.O, ...R.J]) {
            const vis = o.vu ?? (o.dl > 0 ? 0 : o.k);
            if (vis < 0.05 || !see(o.p)) continue;
            const v = o.u < 1,
              ni = o.st === 'nid' && !v;
            Dessin.repereEn(
              o.p,
              ni ? _hb2.copy(R.h).negate().addScaledVector(o.p, o.p.dot(R.h)).normalize() : o.h,
              gfHaut(o, o.y) + (v ? 0 : 0),
              1.15 * vis,
              v ? 0.05 : ni ? -0.5 : -0.15,
              0,
              v || ni ? 0.25 * Math.sin(now * 11) * (ni ? 1 : 0) : 0.9 * Math.sin(Dessin.parPaliers(now * 0.8 + o.ph) * 2)
            );
            _hbA.copy(_zM);
            Dessin.ajouter(hbReC, _hbA);
            hbVole(_hbA, 0.8 * Math.sin(now * 23 + o.ph), !v && !ni, '#8a5a3a', 0.7);
          }
        }
      }
      if (this.K && see(natureDesPays.cb)) {
        if (loin < 17) {
          for (const s of this.S) {
            Dessin.suivreLeSol(s.vp, s.p, Math.min(1, rdt * 14));
            const f = s.f,
              ac = s.y > 0.004,
              w = ac ? leVent * 0.3 * Math.sin((f.x || 0) - now * 2.1) : 0;
            if (!s.vh) s.vh = s.h.clone();
            rvCap(s, rdt * 10);
            Dessin.repereEn(
              s.vp,
              s.vh,
              Planete.rayonDuSol(s.vp) + s.y + (s.moving ? 0.004 * Math.abs(Math.sin(now * 17 + s.i)) : 0),
              1.3,
              ac ? (s.st === 'haut' ? -0.75 : s.st === 'monte' ? -1.35 : 1.2) : 0,
              w
            );
            Dessin.ajouter(hbSoC, _zM);
          }
          const n = this.bo,
            k =
              ecosysteme.si === 1
                ? 1
                : ecosysteme.si === 0
                  ? clamp(ecosysteme.f * 3 - 2, 0, 1)
                  : ecosysteme.si === 2
                    ? clamp(2 - ecosysteme.f * 4, 0, 1)
                    : 0;
          if (n && k > 0.03) {
            Dessin.repereEn(
              n.p,
              n.h || n.hh || (n.hh = Sphere.capAuHasard(n.p)),
              Planete.rayonDuSol(n.p) + 0.062 * n.s,
              1.3 * k,
              0.08 * leVent * Math.sin(now * 1.6)
            );
            Dessin.ajouter(hbBou, _zM);
          }
        }
      }
      const K = this.K;
      if (K && see(K.p) && (K.st !== 'loin' || K.u < 1)) {
        const pl = K.st === 'plane',
          pi = K.st === 'pique';
        Dessin.repereEn(
          K.p,
          K.h,
          gfHaut(K, K.y) + (pl ? 0.02 * Math.sin(now * 1.7) : 0),
          2,
          pi ? 1.25 : pl ? 0.45 + 0.06 * Math.sin(now * 2.3) : 0,
          pl ? 0.1 * Math.sin(now * 1.9) : 0
        );
        _hbA.copy(_zM);
        Dessin.ajouter(hbCrC, _hbA);
        hbVole(_hbA, pi ? 1.1 : pl ? 0.25 + 0.4 * Math.sin(now * 21) : 0.5 * Math.sin(now * 9), false, '#a85a32', 1.3);
      }
      for (const o of this.P)
        if (see(o.p) && o.mi > 0.05) {
          const m = o.st === 'vient' || o.st === 'part',
            po = m ? Math.sin(now * 2.6 + o.ph) : 0,
            r = o.st === 'pose' || o.st === 'saut' || o.st === 'monte' ? R - 0.015 : R - 0.03;
          Dessin.repereEn(
            o.p,
            o.h,
            r + o.y + (m ? 0.05 * po : 0),
            1.25 * o.mi,
            m ? 1.35 - 0.5 * po : o.st === 'pose' ? 0.04 * Math.sin(now * 1.3 + o.ph) : 0.5,
            o.st === 'pose' ? 0.07 * Math.sin(now * 0.9 + o.ph) : 0,
            o.st === 'pose' ? 0.7 * Math.sin(Dessin.parPaliers(now * 0.4 + o.i) * 2) : 0
          );
          Dessin.ajouter(hbMaC, _zM);
        }
      const Q = this.Q;
      if (Q && see(Q.p) && Q.mi > 0.05) {
        const po = Q.st === 'pose';
        Dessin.repereEn(
          Q.p,
          Q.h,
          (po ? R - 0.015 : R - 0.05) + Q.y,
          1.3 * Q.mi,
          po ? 0 : 0.12 * Math.sin(now * 1.8),
          po ? 0.16 * Math.sin(Dessin.parPaliers(now * 0.15) * 3) : 0,
          0,
          po ? 1 + 0.03 * Math.sin(now * 1.5) : 1
        );
        Dessin.ajouter(hbPhC, _zM);
      }
      if (loin < 22)
        for (const o of this.D)
          if (o.k > 0.04 && see(o.p)) {
            const b = o.vo ? 1.05 * Math.sin(now * 13 + o.ph) + 0.15 : 0.75 + 0.5 * Math.sin(now * 1.6 + o.ph);
            Dessin.repereEn(o.p, o.h, gfHaut(o, o.y) + (o.vo ? 0.012 * Math.sin(now * 13 + o.ph + 1) : 0), 1.5 * o.k);
            _hbA.copy(_zM);
            Dessin.ajouter(hbPaC, _hbA);
            hbPaA.forEach((m, j) => {
              Dessin.attacher(_hbB, _hbA, 0, 0.001, 0, 0, 0, (j ? -1 : 1) * b);
              Dessin.ajouter(m, _hbB);
            });
          }
    }
    for (const m of hbAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => t && L.push({ k, p: p || o.p, o, t }),
      R = this.R,
      K = this.K;
    for (const a of this.A)
      if (a.k > 0.5)
        at('bee', a, a.u < 1 ? 'Une abeille cherche une lavande libre' : 'Une abeille, une fleur : la lavande est bien rangée');
    for (const o of this.M)
      at(
        'merle',
        o,
        ecosysteme.si === 1 && o.st === 'mange'
          ? 'Le merle a vu une cerise. Il l’avait vue hier, déjà'
          : o.noy
            ? 'Le merle emporte un noyau. Il ne sait pas qu’il plante un arbre'
            : ecosysteme.si === 0
              ? 'Le merle chante du haut du cerisier'
              : 'Un merle, dans son cerisier'
      );
    for (const t of natureDesPays.T)
      if (t.je) at('cerisier', t, t.s < 0.6 ? 'Un tout jeune cerisier, planté par un merle' : 'Le cerisier du merle');
    if (this.P.length)
      for (const o of this.P)
        if (o.mi > 0.4)
          at(
            'peng',
            o,
            o.st === 'pose'
              ? 'Des manchots prennent l’iceberg, sans demander où il va'
              : o.st === 'saut'
                ? 'Terminus. Tout le monde descend'
                : 'Un manchot rejoint l’iceberg à la nage'
          );
    if (this.Q && this.Q.mi > 0.4)
      at('seal', this.Q, this.Q.st === 'pose' ? 'Le phoque fait la sieste sur son glaçon' : 'Un phoque cherche un glaçon à son goût');
    if (R)
      for (const o of R.O)
        if (o.vu > 0.5)
          at(
            'remiz',
            o,
            R.st === 'tisse'
              ? o.po
                ? 'La rémiz rapporte du duvet'
                : 'La rémiz tisse un nid qui pend. Il lui faut deux semaines'
              : R.st === 'couve'
                ? 'Quelqu’un couve, dans la bourse du saule'
                : R.st === 'nourrit'
                  ? 'Trois becs dépassent du nid'
                  : 'La rémiz, son masque noir sur les yeux'
          );
    for (const s of this.S)
      at(
        'sourismoisson',
        s,
        s.st === 'haut'
          ? 'La souris des moissons pèse moins qu’une pièce de monnaie : l’épi ne plie même pas'
          : s.st === 'monte'
            ? 'La souris grimpe au blé, la queue en guise de cinquième main'
            : 'La souris des moissons court entre les tiges'
      );
    if (K && (K.st !== 'loin' || K.u < 1))
      at(
        'crecerelle',
        K,
        K.st === 'plane'
          ? 'La crécerelle tient sur place dans le vent. Sa tête ne bouge pas'
          : K.st === 'pique'
            ? 'La crécerelle tombe'
            : 'La crécerelle passe'
      );
    for (const o of this.D)
      if (o.k > 0.5)
        at(
          'belledame',
          o,
          this.ds === 'route'
            ? 'Les belles-dames traversent la planète. Aucune ne fera le retour, ce seront leurs enfants'
            : this.ds === 'lavande'
              ? 'La belle-dame a trouvé la lavande'
              : 'Les belles-dames sont nées avec les fleurs du désert'
        );
  }

  toucher(p) {
    for (const o of this.M)
      if (Sphere.distance(o.p, p) < 0.02 && o.u >= 1) {
        o.t = 0;
        o.st = 'perche';
        o.C = null;
      }
    for (const s of this.S) if (Sphere.distance(s.p, p) < 0.012 && s.y > 0) s.st = 'descend';
    if (this.K && natureDesPays.cb && Sphere.distance(natureDesPays.cb, p) < 0.05 && this.K.st === 'loin') this.K.t = 0;
    for (const a of this.A) if (Sphere.distance(a.p, p) < 0.01) a.t = 0;
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const a = (k, p, d, w) => p && L.push({ k, p, d, w });
    if (this.P.some(o => o.st === 'pose')) a('peng', this.P[0].b.p, 13.1, 20);
    if (this.Q && this.Q.st === 'pose') a('seal', this.Q.p, 13, 14);
    if (this.R && ['tisse', 'nourrit'].includes(this.R.st)) a('remiz', this.R.t.p, 12.8, 18);
    if (this.K && this.K.st === 'plane') a('crecerelle', natureDesPays.cb, 13, 20);
    if (this.A[0] && this.A[0].k > 0.7) a('bee', natureDesPays.cl, 12.4, 14);
    if (this.M[0] && ecosysteme.si === 1 && ecosysteme.f < 0.6) a('merle', natureDesPays.ce, 13.2, 16);
    if (this.D[0] && this.D[0].k > 0.5) a('belledame', this.D[0].p, this.ds === 'route' ? 14.6 : 12.9, this.ds === 'route' ? 24 : 16);
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  vivreAbeilles(dt) {
    if (!this.A.length) return;
    const act = ecosysteme.si === 1 && Horloge.soleil(natureDesPays.cl) > 0.05 && !Planete.pleut(natureDesPays.cl),
      pris = new Set(this.A.map(a => a.fl));
    let n = 0;
    for (const a of this.A) {
      a.k = clamp(a.k + (act ? dt : -dt) * 0.5, 0, 1);
      if (a.k <= 0) {
        a.fl = -1;
        continue;
      }
      a.t -= dt;
      if (a.u < 1) {
        ozFil(a, dt, 0.1);
        continue;
      }
      if (a.fl >= 0) n++;
      if (a.t <= 0) {
        let b = -1,
          bd = 9;
        for (let j = 0; j < 9; j++) {
          const g = Math.floor(Math.random() * natureDesPays.L.length);
          if (pris.has(g)) continue;
          const d = Sphere.distance(natureDesPays.L[g].p, a.p);
          if (d < bd && d > 0.001) {
            bd = d;
            b = g;
          }
        }
        if (b < 0) {
          a.t = 1;
          continue;
        }
        pris.delete(a.fl);
        pris.add(b);
        a.fl = b;
        const f = natureDesPays.L[b];
        ozVol(a, f.p, 0.064 * f.s + 0.012, clamp(bd * 22 + 0.4, 0.5, 2));
        a.t = a.T + rnd(1.4, 4.5);
        a.bu++;
      }
    }
    if (n > HBN.ab * 0.6 && !this.ab) {
      this.ab = 1;
      this.noter('lavandeabeille', natureDesPays.cl);
    }
    if (!act) this.ab = 0;
  }

  vivreMerles(dt) {
    if (!this.C.length) return;
    const mur = ecosysteme.si === 1 && ecosysteme.f > 0.08 && ecosysteme.f < 0.8;
    let reste = 0;
    for (const C of this.C) {
      if (C.an !== ecosysteme.year && mur) {
        C.an = ecosysteme.year;
        C.v = HBC.map(() => 1);
      }
      C.k = C.k.map((k, i) => clamp(k + ((mur && C.v && C.v[i] ? 1 : 0) - k > 0 ? dt * 0.12 : -dt * (C.v && !C.v[i] ? 9 : 0.3)), 0, 1));
      if (C.v && mur) reste += C.v.reduce((a, b) => a + b, 0);
    }
    const jour = Horloge.soleil(natureDesPays.ce) > -0.06;
    for (const o of this.M) {
      if (!ozFil(o, dt, 0.2)) continue;
      o.t -= dt;
      if (o.st === 'mange' && o.C) {
        const C = o.C;
        if (C.v && C.v[o.j]) {
          C.v[o.j] = 0;
          this.noter('merlecerise', o.p);
          if (Math.random() < 0.3 && this.nj < 3) o.noy = 1;
        }
        o.C = null;
        o.st = 'perche';
        o.t = rnd(2.5, 6);
        continue;
      }
      if (o.st === 'sol' && o.noy) {
        o.noy = 0;
        const q = o.p.clone();
        if (hbSec(q) && ntNu(q, 0.022) && natureDesPays.T.every(t => Sphere.distance(t.p, q) > 0.028)) {
          this.nj++;
          natureDesPays.T.push({
            k: 'cerisier',
            p: q,
            h: Sphere.capAuHasard(q),
            s: 0.12,
            s1: rnd(1, 1.3),
            d: rnd(-0.05, 0.05),
            ph: rnd(0, 9),
            je: 1
          });
          this.noter('noyau', q);
        }
      }
      if (o.t > 0 || !jour) continue;
      o.t = rnd(3, 8);
      if (mur && reste > 0 && Math.random() < 0.75) {
        const L = this.C.filter(C => C.v && C.v.some(v => v));
        if (L.length) {
          const C = pick(L),
            js = C.v.map((v, i) => (v ? i : -1)).filter(i => i >= 0),
            j = pick(js),
            [x, y, z] = HBC[j];
          ntBase(C.t, _hbA);
          _hb1.set(x * 0.82, y + 0.02, z * 0.82).applyMatrix4(_hbA);
          const r = _hb1.length();
          _hb1.multiplyScalar(1 / r);
          o.C = C;
          o.j = j;
          o.st = 'mange';
          ozVol(o, _hb1, r - Planete.rayonDuSol(_hb1), 1.1);
          continue;
        }
      }
      if (o.noy || Math.random() < 0.3) {
        const q = Sphere.autourDe(natureDesPays.ce, 0.1, q => hbSec(q) && ntNu(q, 0.02), 16);
        if (q) {
          o.st = 'sol';
          ozVol(o, q, 0);
          continue;
        }
      }
      const t = pick(this.C).t;
      let q, y;
      for (let n = 0; n < 8; n++) {
        [q, y] = hbCime(t, Math.floor(rnd(0, 9)), 0.46);
        if (!this.M.some(x => x !== o && Sphere.distance(x.u < 1 ? x.b : x.p, q) < 0.007)) break;
      }
      o.st = 'perche';
      ozVol(o, q, y);
      if (ecosysteme.si === 0 && Horloge.soleil(natureDesPays.ce) < 0.3) this.noter('merlechante', q);
    }
    for (const t of natureDesPays.T)
      if (t.je && t.s < t.s1) {
        const s0 = t.s;
        t.s = Math.min(t.s1, t.s + dt * 0.0032);
        if (s0 < 0.6 && t.s >= 0.6) this.noter('jeunecerisier', t.p);
      }
  }

  glacer(dt) {
    const libre = natureDesPays.B.find(b => b.t > 7 && b.k > 0.72 && !b.occ && Math.abs(b.p.y) > 0.5);
    if (libre && !this.P.length && !(this.Q && this.Q.b === libre)) {
      libre.occ = 1;
      this.P = Array.from(
        { length: HBN.ma },
        (_, i) =>
          new ManchotVoyageur({
            i,
            b: libre,
            p: Sphere.decaler(libre.p, 0.13 + 0.012 * i, 1 + i * 0.08, new V3()),
            h: Sphere.capAuHasard(libre.p),
            y: 0,
            st: 'vient',
            t: 1 + i * 0.9,
            u: 0,
            ph: rnd(0, 9),
            mi: 1
          })
      );
    } else if (libre && !this.Q && natureDesPays.B.length > 1) {
      libre.occ = 1;
      this.Q = new PhoqueVoyageur({
        b: libre,
        p: Sphere.decaler(libre.p, 0.12, 3, new V3()),
        h: Sphere.capAuHasard(libre.p),
        y: 0,
        st: 'vient',
        t: 0,
        u: 0,
        ph: rnd(0, 9),
        i: 0,
        mi: 1
      });
    }
    const pas = (o, v, seal) => {
      const b = o.b,
        fini = !natureDesPays.B.includes(b) || b.k < 0.5;
      if (o.st === 'vient' && fini) {
        o.st = 'part';
        o.u = 0;
      }
      if (o.st === 'vient') {
        Animal.tournerVers(o, b.p, dt * 3);
        if ((o.t -= dt) > 0) return;
        const d = Sphere.distance(o.p, b.p);
        if (d < 0.034 * b.s + 0.008) {
          o.st = 'monte';
          o.u = 0;
          o.a = o.p.clone();
        } else o.p.addScaledVector(o.h, dt * v).normalize();
      } else if (o.st === 'monte') {
        o.u = Math.min(1, o.u + dt / 0.7);
        o.monterSurLaGlace(_hb1, seal);
        o.p.copy(o.a).lerp(_hb1, o.u).normalize();
        o.y = hbY(b) * o.u + 0.16 * Math.sin(Math.PI * o.u);
        if (o.u >= 1) {
          o.st = 'pose';
          this.noter(seal ? 'phoqueglace' : 'bacdeglace', o.p);
        }
      } else if (o.st === 'pose') {
        o.monterSurLaGlace(o.p, seal);
        o.y = hbY(b) + b.y;
        o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
        if (fini) {
          o.t = o.i * 0.5;
          o.st = 'saut';
          o.u = 0;
          o.a = o.p.clone();
          o.b1 = Sphere.decaler(o.p, 0.035, o.i * 0.9, new V3());
          Animal.tournerVers(o, o.b1, 9);
          if (!o.i && !seal) this.noter('terminus', o.p);
        }
      } else if (o.st === 'saut') {
        if ((o.t -= dt) > 0) return;
        o.u = Math.min(1, o.u + dt / 0.6);
        o.p.copy(o.a).lerp(o.b1, o.u).normalize();
        o.y = hbY(b) * (1 - o.u) + 0.12 * Math.sin(Math.PI * o.u);
        if (o.u >= 1) {
          o.st = 'part';
          o.u = 0;
          if (Regard.estAutour(o.p, 0.25)) lancerGerbe(2, o.p, ['#dff6ff'], 3, 0.3, 0.5, 0.8, 0.03, 1.5);
        }
      } else {
        o.y = 0;
        o.u += dt / 9;
        _hb1
          .copy(o.p)
          .addScaledVector(o.h, dt * v)
          .normalize();
        if (Planete.altitude(_hb1) < -0.012) o.p.copy(_hb1);
        else o.h.negate();
        o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
        o.mi = clamp(3 - o.u * 3, 0, 1);
      }
    };
    for (const o of this.P) pas(o, 0.021, 0);
    if (this.P.length && this.P.every(o => o.st === 'part' && o.u >= 1)) this.P = [];
    if (this.Q) {
      pas(this.Q, 0.016, 1);
      if (this.Q.st === 'part' && this.Q.u >= 1) this.Q = null;
    }
  }

  vivreRemiz(dt) {
    const R = this.R;
    if (!R) return;
    const jour = Horloge.soleil(R.t.p) > -0.05,
      la = ecosysteme.si < 2;
    if (ecosysteme.si === 0 && R.st === 'rien' && ecosysteme.f > 0.1) {
      R.st = 'tisse';
      R.k = Math.min(R.k, 0.05);
      R.J = [];
    }
    if (R.st === 'tisse' && R.k >= 1) {
      R.st = 'couve';
      R.t0 = 14;
      this.noter('remiznid', R.q);
    }
    if (R.st === 'couve' && (R.t0 -= dt) <= 0) {
      R.st = 'nourrit';
      R.j = 3;
      R.t0 = 34;
      this.noter('remizpetits', R.q);
    }
    if (R.st === 'nourrit' && ((R.t0 -= dt) <= 0 || !la)) {
      R.st = 'vide';
      R.J = Array.from({ length: R.j }, (_, i) => {
        const o = { ...ozOis(R.q, R.y0 || 0.3), i, dl: i * 1.4, k: 1 };
        return o;
      });
      R.j = 0;
      this.noter('remizenvol', R.q);
    }
    if (R.st === 'vide' && ecosysteme.si === 3) {
      R.k = Math.max(0, R.k - dt * 0.03);
      if (R.k <= 0) R.st = 'rien';
    }
    if (R.st === 'rien' && ecosysteme.si === 1 && R.k >= 1) ((R.st = 'couve'), (R.t0 = 6));
    for (const o of R.O) {
      o.vu = clamp((o.vu ?? 1) + (la || R.st === 'nourrit' ? dt : -dt) * 0.4, 0, 1);
      if (!ozFil(o, dt, 0.18)) continue;
      o.t -= dt;
      if (o.t > 0 || !jour || o.vu < 0.5) continue;
      if (o.st === 'cherche') {
        o.po = 1;
        o.st = 'nid';
        ozVol(o, Sphere.decalerVers(R.t.p, R.h, 0.024 * R.t.s), (R.y0 || 0.3) - 0.06);
        o.t = o.T + rnd(1.2, 2.4);
      } else if (o.st === 'nid') {
        if (o.po) {
          o.po = 0;
          if (R.st === 'tisse') R.k = Math.min(1, R.k + 0.13);
          else if (R.st === 'nourrit') R.be = 1;
        }
        o.st = 'perche';
        const [q, y] = hbCime(R.t, Math.floor(rnd(0, 9)), 0.52);
        ozVol(o, q, y);
        o.t = o.T + rnd(1, 4);
      } else if (R.st === 'tisse' || R.st === 'nourrit') {
        const q = Sphere.autourDe(R.t.p, 0.06, hbSec, 14);
        if (q) {
          o.st = 'cherche';
          ozVol(o, q, 0.05);
          o.t = o.T + rnd(1, 2.5);
        }
      } else {
        const [q, y] = hbCime(R.t, Math.floor(rnd(0, 9)), 0.52);
        ozVol(o, q, y);
        o.t = o.T + rnd(3, 9);
      }
    }
    R.be = Math.max(0, (R.be || 0) - dt * 0.5);
    for (const j of R.J) {
      if ((j.dl -= dt) > 0) continue;
      if (!j.pa) {
        j.pa = 1;
        const q = Sphere.autourDe(R.t.p, 0.2, hbSec, 20) || R.t.p.clone();
        ozVol(j, q, 1.6, 5);
      }
      ozFil(j, dt, 0.5);
      if (j.u >= 1) j.k = Math.max(0, j.k - dt);
    }
    R.J = R.J.filter(j => j.k > 0);
  }

  vivreBle(dt) {
    const K = this.K;
    if (!K) return;
    const ha = hbEpi(natureDesPays.F[natureDesPays.F.length - 1]),
      jour = Horloge.soleil(natureDesPays.cb) > 0;
    for (const s of this.S) {
      s.t -= dt;
      s.moving = 0;
      const dg = K.st === 'plane' || K.st === 'pique';
      if (s.st === 'haut' && ((dg && Math.random() < dt * 1.5) || s.t <= 0 || ha < 0.6)) {
        s.st = 'descend';
        if (dg && !K.vu) {
          K.vu = 1;
          this.noter('sourisplonge', s.p);
        }
      }
      if (s.st === 'descend') {
        s.y = Math.max(0, s.y - dt * (dg ? 0.5 : 0.12));
        if (s.y <= 0) {
          s.st = 'bas';
          s.t = dg ? rnd(5, 9) : rnd(2, 5);
        }
      } else if (s.st === 'monte') {
        const h = s.f.s * 0.085;
        s.y = Math.min(h, s.y + dt * 0.055);
        if (dg) s.st = 'descend';
        else if (s.y >= h) {
          s.st = 'haut';
          s.t = rnd(5, 12);
          this.noter('sourisepi', s.p);
        }
      } else if (s.st === 'bas') {
        if (s.tg) {
          Animal.tournerVers(s, s.tg, dt * 9);
          const d = Sphere.distance(s.p, s.tg);
          if (d < 0.0012) {
            s.p.copy(s.tg);
            s.tg = null;
            if (ha > 0.6 && !dg && s.f.k === 'b') {
              s.st = 'monte';
            }
          } else {
            s.moving = 1;
            s.p.addScaledVector(_hb1.copy(s.tg).sub(s.p).normalize(), Math.min(d, dt * 0.022)).normalize();
          }
        } else if (s.t <= 0) {
          s.t = rnd(1, 4);
          const bl = natureDesPays.F.filter(
            f => f.k === 'b' && Sphere.distance(f.p, s.p) < 0.05 && !this.S.some(o => o !== s && o.f === f)
          );
          if (bl.length) {
            s.f = pick(bl);
            s.tg = s.f.p.clone();
          }
        }
      }
    }
    K.t -= dt;
    const c = natureDesPays.cb;
    if (K.st === 'loin') {
      ozFil(K, dt);
      if (K.u >= 1 && K.t <= 0 && jour && !Planete.pleut(c)) {
        K.st = 'arrive';
        ozVol(K, Sphere.decaler(c, rnd(0, 0.03), rnd(0, 6), new V3()), 1.15, 4);
      }
    } else if (K.st === 'arrive') {
      if (ozFil(K, dt, 0.1)) {
        K.st = 'plane';
        K.t = rnd(9, 15);
        K.vu = 0;
        this.noter('crecerelle', K.p);
      }
    } else if (K.st === 'plane') {
      orages.vitesse(K.p, _hb1);
      if (_hb1.lengthSq() > 1e-9) {
        _hb1.negate().addScaledVector(K.p, -K.p.dot(_hb1)).normalize();
        K.h.lerp(_hb1, Math.min(1, dt * 2)).normalize();
      }
      if (K.t <= 0) {
        const p = this.S.filter(s => s.y > 0.03)[0] || (Math.random() < 0.4 ? pick(this.S) : null);
        if (p) {
          K.st = 'pique';
          K.pr = p;
          ozVol(K, p.p, 0.02, 0.75);
        } else {
          K.st = 'loin';
          K.t = rnd(20, 40);
          ozVol(K, Sphere.decaler(c, 0.3, rnd(0, 6), new V3()), 2.2, 6);
        }
      }
    } else if (K.st === 'pique') {
      if (ozFil(K, dt, 0)) {
        K.n++;
        this.noter('crecerellerate', K.p);
        K.st = 'loin';
        K.t = rnd(24, 45);
        ozVol(K, Sphere.decaler(c, 0.3, rnd(0, 6), new V3()), 2.2, 6);
        if (Regard.estAutour(K.p, 0.2)) lancerGerbe(0, K.p, ['#f0d878', '#c8b060'], 5, 0.3, 0.4, 0.9, 0.02, 1.2);
      }
    }
  }

  vivreDames(dt) {
    const D = natureDesPays.D;
    if (!this.D.length || !D) return;
    this.dt -= dt;
    if (this.ds === 'dort') {
      if (D.k > 0.75 && Horloge.soleil(D.c) > 0.1) {
        this.ds = 'butine';
        this.dt = 26;
        for (const o of this.D) {
          const f = pick(D.F);
          if (!f) return;
          o.f = f;
          o.p.copy(f.p);
          o.y = 0.06;
          o.t = rnd(0, 3);
        }
        this.noter('belledamenait', D.c);
      }
    } else if (this.ds === 'butine' || this.ds === 'lavande') {
      const la = this.ds === 'lavande',
        F = la ? natureDesPays.L : D.F;
      for (const o of this.D) {
        o.k = Math.min(1, o.k + dt * 0.4);
        o.t -= dt;
        if (o.t <= 0) {
          o.f = pick(F);
          o.t = rnd(3, 7);
        }
        const d = Sphere.distance(o.p, o.f.p);
        if (d > 0.0015) {
          Animal.tournerVers(o, o.f.p, dt * 5);
          o.p.addScaledVector(_hb1.copy(o.f.p).sub(o.p).normalize(), Math.min(d, dt * 0.02)).normalize();
          o.y += (0.16 + 0.05 * Math.sin(heureDuMonde * 3 + o.ph) - o.y) * dt * 2;
          o.vo = 1;
        } else {
          o.y += ((la ? 0.066 * o.f.s : 0.036 * o.f.s) - o.y) * Math.min(1, dt * 4);
          o.vo = 0;
        }
      }
      if (this.dt <= 0) {
        if (la) this.ds = 'finit';
        else {
          this.ds = 'route';
          this.u = 0;
          this.a = D.c.clone();
          this.w = Sphere.distance(D.c, natureDesPays.cl);
          this.noter('belledameroute', D.c);
        }
      }
    } else if (this.ds === 'route') {
      this.u = Math.min(1, this.u + (dt * 0.028) / this.w);
      for (const o of this.D) {
        const u = clamp(this.u - 0.02 * (o.i % 5) * (1 - this.u), 0, 1);
        lnArc(this.a, natureDesPays.cl, u, o.p);
        lnDir(this.a, natureDesPays.cl, o.p, o.h);
        _hb1.crossVectors(o.p, o.h);
        o.p.addScaledVector(_hb1, 0.022 * Math.sin(o.i * 2.4) + 0.006 * Math.sin(heureDuMonde * 1.3 + o.ph)).normalize();
        o.h.addScaledVector(o.p, -o.p.dot(o.h)).normalize();
        o.y = 0.45 + 0.5 * Math.sin(Math.PI * u) + 0.06 * Math.sin(heureDuMonde * 3 + o.ph);
        o.vo = 1;
      }
      if (this.u >= 1) {
        this.ds = 'lavande';
        this.dt = 45;
        for (const o of this.D) o.t = 0;
        this.noter('belledamelavande', natureDesPays.cl);
      }
    } else {
      for (const o of this.D) {
        o.k = Math.max(0, o.k - dt * 0.3);
        o.vo = 1;
        o.y += dt * 0.1;
      }
      if (this.D.every(o => o.k <= 0) && D.k < 0.1) this.ds = 'dort';
    }
  }
}
const natureHabitee = new NatureHabitee();
const _hbA = new THREE.Matrix4(),
  _hbB = new THREE.Matrix4(),
  _hb1 = new V3(),
  _hb2 = new V3(),
  _hb3 = new V3(),
  _hbK = new THREE.Color();
const hbSec = q => Planete.altitude(q) > NIVEAU_DES_TERRES + 0.003 && !Planete.estPolaire(q) && !Planete.estMouille(q, 0.005);
const hbAbC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0105, 7, 5), '#f0b52e', Forme.place(0, 0, 0, 0.9, 0.9, 1.35)],
      [Forme.cylindre(0.0099, 0.0099, 0.004, 7), '#33261c', Forme.place(0, 0, 0.001, 1, 1, 1, Math.PI / 2)],
      [Forme.cylindre(0.0085, 0.0085, 0.004, 7), '#33261c', Forme.place(0, 0, -0.009, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0075, 6, 5), '#33261c', Forme.place(0, 0.001, 0.0145)],
      ...Forme.oeil(0.0045, 0.003, 0.0195, 0.0021)
    ]),
    HBN.ab,
    0.0018
  ),
  hbAbA = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.011, 6, 4), '#eef8ff', Forme.place(0.012, 0.009, -0.002, 1.2, 0.12, 0.6)],
      [Forme.sphere(0.011, 6, 4), '#eef8ff', Forme.place(-0.012, 0.009, -0.002, 1.2, 0.12, 0.6)]
    ]),
    HBN.ab,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false })
  );
const hbOis = (c, v, b, L, n, sup = []) =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.021, 9, 7), c, Forme.place(0, 0.03, 0, 0.92, 0.95, 1.3)],
      [Forme.sphere(0.016, 8, 6), v, Forme.place(0, 0.024, 0.007, 0.92, 0.95, 1.1)],
      [Forme.sphere(0.0165, 9, 7), c, Forme.place(0, 0.052, 0.018)],
      [Forme.cone(0.0036, 0.015, 5), b, Forme.place(0, 0.051, 0.039, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.014, 0.003, L), c, Forme.place(0, 0.032, -0.024 - L / 2, 1, 1, 1, 0.18)],
      ...[1, -1].map(k => [Forme.cylindre(0.0013, 0.0013, 0.014, 4), b, Forme.place(k * 0.007, 0.006, 0.002)]),
      ...Forme.oeil(0.0098, 0.055, 0.0275, 0.0029),
      ...sup
    ]),
    n,
    0.003
  );
const hbMeC = hbOis('#25222b', '#2e2a35', '#ffab2e', 0.034, HBN.me),
  hbReC = hbOis('#c08a5a', '#f2e6d2', '#4a4650', 0.022, 6, [[Forme.boite(0.03, 0.0065, 0.012), '#1e1a1c', Forme.place(0, 0.054, 0.0225)]]),
  hbCrC = hbOis('#b8663a', '#f0d8b4', '#4a4650', 0.05, 1, [
    [Forme.sphere(0.0155, 8, 6), '#8f9ab0', Forme.place(0, 0.0565, 0.015, 1.05, 0.8, 1)],
    [Forme.boite(0.015, 0.0035, 0.01), '#25222b', Forme.place(0, 0.034, -0.072, 1, 1, 1, 0.18)]
  ]);
const hbAi = [0, 1].map(j => Forme.enNombreAvecContour(jgAi[j].geometry, 16, 0.003)),
  hbVole = (M4, bat, plie, c, sz = 1) => {
    if (_osV) {
      bat = osBat(_osV, bat);
      const t = gestesDuQuotidien.t - (_osV.uT ?? -9);
      if (plie && _osV.u >= 1 && t < 0.4) {
        plie = false;
        bat = 0.9 * (1 - t / 0.4) + 0.25 * Math.sin(t * 40);
      }
    }
    for (const [j, k] of [
      [0, 1],
      [1, -1]
    ]) {
      plie
        ? Dessin.attacher(_hbB, M4, k * 0.017, 0.036, 0.002, 0, k * 1.25, k * -0.5)
        : Dessin.attacher(_hbB, M4, k * 0.014, 0.04, 0, 0, 0, k * bat);
      _hbB.scale(_hb3.setScalar(sz));
      Dessin.ajouter(hbAi[j], _hbB, _hbK.set(c));
    }
  };
const hbCer = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.0125, 7, 5), '#e0203a', Forme.place(-0.008, 0, 0)],
    [Forme.sphere(0.0125, 7, 5), '#c8142e', Forme.place(0.009, -0.004, 0.004)],
    [Forme.cylindre(0.001, 0.001, 0.024, 3), '#6f8a3a', Forme.place(-0.004, 0.015, 0, 1, 1, 1, 0, 0, -0.3)],
    [Forme.cylindre(0.001, 0.001, 0.026, 3), '#6f8a3a', Forme.place(0.005, 0.012, 0.002, 1, 1, 1, 0, 0, 0.3)]
  ]),
  HBN.ce * 9,
  0.002
);
const hbMaC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.034, 10, 8), '#2a2e3a', Forme.place(0, 0.043, 0, 0.92, 1.3, 0.9)],
    [Forme.sphere(0.029, 9, 7), '#ffffff', Forme.place(0, 0.04, 0.0085, 0.88, 1.25, 0.85)],
    [Forme.sphere(0.0225, 9, 7), '#2a2e3a', Forme.place(0, 0.094, 0.003)],
    [Forme.sphere(0.012, 7, 5), '#ffffff', Forme.place(0.0085, 0.094, 0.0135, 0.9, 1, 0.8)],
    [Forme.sphere(0.012, 7, 5), '#ffffff', Forme.place(-0.0085, 0.094, 0.0135, 0.9, 1, 0.8)],
    [Forme.cone(0.0045, 0.017, 5), '#ff9a3c', Forme.place(0, 0.09, 0.03, 1, 1, 1, Math.PI / 2)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.012, 6, 5), '#2a2e3a', Forme.place(k * 0.033, 0.047, 0, 0.4, 2, 0.95, 0, 0, k * 0.22)],
      [Forme.sphere(0.011, 6, 4), '#ff9a3c', Forme.place(k * 0.013, 0.004, 0.01, 1, 0.45, 1.5)]
    ]),
    ...Forme.oeil(0.0098, 0.098, 0.0215, 0.003)
  ]),
  HBN.ma,
  0.004
);
const hbPhC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.052, 10, 8), '#8e959e', Forme.place(0, 0.036, -0.01, 0.9, 0.72, 1.9)],
    [Forme.sphere(0.042, 9, 7), '#c9ced4', Forme.place(0, 0.026, 0, 0.85, 0.6, 1.8)],
    [Forme.sphere(0.034, 9, 7), '#969da6', Forme.place(0, 0.056, 0.085)],
    [Forme.sphere(0.017, 7, 5), '#c9ced4', Forme.place(0, 0.047, 0.112, 1.2, 0.8, 0.8)],
    [Forme.sphere(0.0058, 5, 4), '#17110d', Forme.place(0, 0.053, 0.126)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.02, 6, 5), '#7d848e', Forme.place(k * 0.05, 0.017, 0.025, 1.5, 0.3, 0.8, 0, k * 0.5, 0)],
      [Forme.sphere(0.017, 6, 5), '#7d848e', Forme.place(k * 0.016, 0.03, -0.115, 0.7, 0.35, 1.8, 0, k * -0.35, 0)]
    ]),
    ...Forme.oeil(0.015, 0.064, 0.112, 0.0062)
  ]),
  1,
  0.005
);
const hbNid = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 9, 7), '#d8c8a4', Forme.place(0, -0.06, 0, 0.85, 1.25, 0.85)],
      [Forme.cone(0.026, 0.05, 7), '#c8b48c', Forme.place(0, 0.015, 0)],
      [Forme.cylindre(0.0165, 0.019, 0.036, 8), '#e4d6b4', Forme.place(0, -0.04, 0.042, 1, 1, 1, Math.PI / 2 + 0.25)],
      [Forme.cylindre(0.0115, 0.0115, 0.006, 8), '#3a2c22', Forme.place(0, -0.036, 0.0595, 1, 1, 1, Math.PI / 2 + 0.25)],
      ...[0, 1, 2, 3, 4].map(i => [
        Forme.sphere(0.012, 5, 4),
        '#f0e8d4',
        Forme.place(Math.cos(i * 1.3) * 0.04, -0.03 - i * 0.014, Math.sin(i * 1.3) * 0.034 - 0.008)
      ])
    ]),
    1,
    0.004
  ),
  hbBec = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0095, 7, 5), '#c08a5a', Forme.place(0, 0, 0)],
      [Forme.cone(0.0062, 0.013, 5), '#ffb03a', Forme.place(0, 0.001, 0.011, 1, 1, 1, Math.PI / 2)],
      ...Forme.oeil(0.0058, 0.004, 0.006, 0.0018)
    ]),
    3,
    0.002
  );
const hbSoC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0155, 8, 6), '#d08a4a', Forme.place(0, 0.013, 0, 0.88, 0.85, 1.35)],
      [Forme.sphere(0.011, 7, 5), '#fff4e2', Forme.place(0, 0.008, 0.003, 0.85, 0.7, 1.3)],
      [Forme.sphere(0.0105, 7, 5), '#d8924e', Forme.place(0, 0.0185, 0.0195)],
      [Forme.sphere(0.0024, 4, 3), '#e88a8a', Forme.place(0, 0.0175, 0.0305)],
      ...[1, -1].map(k => [Forme.sphere(0.0055, 6, 4), '#e8b088', Forme.place(k * 0.0082, 0.0275, 0.015, 1, 1, 0.45)]),
      ...[0, 1, 2, 3].map(i => [
        Forme.cylindre(0.0011, 0.0008, 0.013, 4),
        '#e0a878',
        Forme.place(0, 0.012 + 0.004 * i, -0.022 - 0.01 * i, 1, 1, 1, -1.1 + 0.35 * i)
      ]),
      ...Forme.oeil(0.006, 0.0215, 0.0268, 0.0023)
    ]),
    HBN.so,
    0.002
  ),
  hbBou = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 8, 6), '#c8b060', Forme.place(0, 0, 0)],
      [Forme.sphere(0.009, 6, 5), '#4a3a22', Forme.place(0, 0.002, 0.02, 1, 1, 0.6)],
      ...Array.from({ length: 7 }, (_, i) => [
        Forme.cylindre(0.0252, 0.0252, 0.0025, 9),
        i % 2 ? '#e0cc80' : '#b09848',
        Forme.place(0, 0, 0, 1.04, 1, 1.04, i * 0.45, 0, i * 0.8)
      ])
    ]),
    1,
    0.002
  );
const hbPaC = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0035, 5, 4), '#3a2a24', Forme.place(0, 0, 0, 1, 1, 3.4)],
      [Forme.sphere(0.0038, 5, 4), '#3a2a24', Forme.place(0, 0.001, 0.012)]
    ]),
    HBN.bd,
    Forme.matiere(1)
  ),
  hbPaA = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.017, 7, 4), '#ff9448', Forme.place(k * 0.015, 0, 0.006, 1, 0.12, 0.85)],
        [Forme.sphere(0.013, 7, 4), '#f07a34', Forme.place(k * 0.012, 0, -0.011, 1, 0.12, 0.85)],
        [Forme.sphere(0.0065, 6, 4), '#2e2220', Forme.place(k * 0.027, 0.0012, 0.012, 1, 0.2, 0.9)],
        [Forme.sphere(0.0028, 4, 3), '#ffffff', Forme.place(k * 0.0275, 0.003, 0.0135, 1, 0.3, 1)],
        [Forme.sphere(0.0028, 4, 3), '#2e2220', Forme.place(k * 0.015, 0.0022, -0.015, 1, 0.3, 1)]
      ]),
      HBN.bd,
      0.0022
    )
  );
const hbAll = [hbAbC, hbAbA, hbMeC, hbReC, hbCrC, ...hbAi, hbCer, hbMaC, hbPhC, hbNid, hbBec, hbSoC, hbBou, hbPaC, ...hbPaA];
/* où pendent les cerises, dans le repère de l'arbre */
const HBC = Array.from({ length: 9 }, (_, i) => {
  const a = i * 0.698 + 0.2;
  return [Math.cos(a) * (0.15 + 0.05 * (i % 2)), 0.27 + 0.03 * (i % 3), Math.sin(a) * (0.15 + 0.05 * (i % 2))];
});
/* un point du feuillage : direction et hauteur, dans le monde */
const hbCime = (t, i, h) => [Sphere.decaler(t.p, (i % 3 ? 0.009 : 0.003) * t.s, i * 2.3, new V3()), h * t.s];

/* ---------- la lavande : chacune sa fleur ---------- */

/* ---------- le cerisier et ses voleurs ---------- */

function ntBase(t, out) {
  Dessin.repereEn(t.p, t.h, Planete.rayonDuSol(t.p) - 0.012, t.s);
  return out.copy(_zM);
}
/* ---------- le bac de glace ---------- */

const hbY = b => 0.035 + 0.05 * b.s * Math.cbrt(Math.max(0, b.k));
/* ---------- la rémiz ---------- */

/* ---------- le blé : en bas les souris, en haut la crécerelle ---------- */
const hbEpi = f =>
  ecosysteme.si === 0
    ? clamp((ecosysteme.f + f.d - 0.1) / 0.5, 0, 1)
    : ecosysteme.si === 1
      ? 1
      : ecosysteme.si === 2
        ? 1 - clamp((ecosysteme.f + f.d - 0.5) / 0.4, 0, 1)
        : 0;

/* ---------- les belles-dames ---------- */

/* ---------- le dessin ---------- */

/* ---------- la légende ---------- */

natureHabitee.brancher();
