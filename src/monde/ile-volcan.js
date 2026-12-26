/* ================= v105 : l'île-volcan =================
   Une île sort de la mer. La lave touche l'eau, noircit, devient une plage. Puis le vent apporte des fougères, un oiseau une graine, un radeau de branches trois iguanes étonnés.
   Son âge est écrit dans la mémoire de la planète : elle continue de pousser quand on n'est pas là. */
class Iguane extends Animal {}
const ILN = SUR_TELEPHONE ? { fo: 22, oh: 9, pa: 4, ig: 4, fr: 3, fl: 10 } : { fo: 44, oh: 17, pa: 6, ig: 6, fr: 4, fl: 16 },
  ILV = () => ({
    on: 0,
    st: {},
    c: null,
    h: null,
    g: 0,
    A: 0,
    e: 'dort',
    t: 0,
    k: 0,
    F: [],
    O: [],
    P: [],
    C: [
      { a: 0.7, u: 0, v: 0 },
      { a: 2.9, u: 0, v: 0 },
      { a: 4.9, u: 0, v: 0 }
    ],
    I: [],
    R: null,
    B: [],
    T: null,
    vt: 0,
    x: {}
  });
class IleVolcan extends Systeme {
  constructor() {
    super('IL');
    Object.assign(this, ILV());
  }

  centreDuPays() {
    return this.c;
  }

  recommencer() {
    Object.assign(this, ILV());
    for (const m of ilAll) m.count = 0;
    if (!natureDesPays.on || !memoireDePlanete.m) return;
    const loin = q =>
        [mangrove.c, bordDeMer.c, bordDeMer.F && bordDeMer.F.p, bushAustralien.c].every(o => !o || Sphere.distance(o, q) > 0.34) &&
        !(recif.on && recif.S.some(S => Sphere.distance(S.p, q) < 0.5)) &&
        !(vieDesManchots.C && Sphere.distance(vieDesManchots.C.home, q) < 0.4),
      prof = (q, r, h) => {
        for (let i = 0; i < 12; i++) if (Planete.altitude(Sphere.decaler(q, r, i * 0.5236, _il1)) > h) return false;
        return true;
      },
      cher = (r, h, n) =>
        Sphere.chercherLieu(
          q =>
            Math.abs(q.y) < 0.66 && Planete.altitude(q) < -0.045 && loin(q) && !Planete.estGelee(q) && prof(q, r, h) && prof(q, r * 0.6, h),
          n
        );
    const c = cher(0.24, -0.02, 1200) || cher(0.2, -0.012, 1500);
    if (!c) return;
    ocean.fl = ocean.fl.filter(f => f.p.dot(c) < 0.987);
    this.c = c;
    this.h = Sphere.capAuHasard(c);
    const m = memoireDePlanete.m;
    if (!m.il || !(m.il.ne <= m.an)) {
      this.neuf = 1;
      this.t = 38;
    } else {
      this.x = { ...(m.il.x || {}) };
      this.A = Math.max(0, ilAge());
      this.g = clamp(this.A * 5, 0.25, 1);
      this.e = 'vit';
      this.t = 30;
    }
    const g = this.g;
    this.g = 1;
    const pl = (n, r0, r1, e, L) => {
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 14; j++) {
          const r = rnd(r0, r1),
            a = rnd(0, TAU),
            p = this.pointEn(r, a),
            y = Math.max(0, this.hauteur(r));
          if (
            this.C.some(c => Math.abs(Math.atan2(Math.sin(a - c.a), Math.cos(a - c.a))) * r < 0.085) ||
            L.some(o => Sphere.distance(o.p, p) < e)
          )
            continue;
          L.push({ p, y, r, a, h: Sphere.capAuHasard(p), s: rnd(0.85, 1.25), d: i / n, ph: rnd(0, 9) });
          break;
        }
    };
    pl(ILN.fo, 0.4, 1.1, 0.006, this.F);
    pl(ILN.oh, 0.48, 0.98, 0.02, this.O);
    pl(ILN.pa, 1.02, 1.14, 0.035, this.P);
    const cote = [1.55, 3.85, 5.6];
    for (let i = 0; i < ILN.ig; i++) {
      const a = cote[i % 2] + 0.1 * i,
        p = this.pointEn(1.1, a);
      this.I.push(
        new Iguane({
          i,
          a0: cote[0] + 0.13 * (i - ILN.ig / 2),
          p,
          vp: p.clone(),
          h: Sphere.capAuHasard(p),
          st: 'chauffe',
          t: rnd(3, 16),
          k: 0,
          moving: 0,
          na: 0,
          ph: rnd(0, 9),
          et: 0
        })
      );
    }
    for (let i = 0; i < ILN.fr; i++)
      this.B.push({ ...ozOis(this.pointEn(1.5, i * 2), 1.5), i, k: 0, az: i * 2.1, st: 'vol', t: rnd(4, 20), go: 0 });
    {
      const p = this.pointEn(0.98, 3.9);
      this.T = { p, vp: p.clone(), h: Sphere.capAuHasard(p), k: 0, t: 4, moving: 0, pas: 0, hd: 0, ma: 0 };
    }
    this.g = g;
    this.on = 1;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    this.t -= dt;
    const pr = Regard.estAutour(this.c, 0.4),
      haut = _il3.copy(this.c).multiplyScalar(R + 0.86 * this.g + 0.05);
    if (this.neuf) {
      if (this.e === 'dort') {
        if (this.t < 12 && pr && Math.random() < dt * 7)
          lancerParticule(
            2,
            _il1.copy(Sphere.decaler(this.c, rnd(0, 0.05), rnd(0, 6), _il2)).multiplyScalar(R + 0.02),
            this.c,
            0.2,
            0.6,
            1.4,
            0.06,
            pick(['#ffffff', '#dfeef4']),
            0.8
          );
        if (this.t < 12 && !this.bo) {
          this.bo = 1;
          this.noter('merbout', this.c);
        }
        if (this.t <= 0) {
          this.e = 'nait';
          this.g = 0.02;
          memoireDePlanete.m.il = { ne: memoireDePlanete.m.an, d: (ecosysteme.si + ecosysteme.f) / 4, x: {} };
          memoireDePlanete.noter('🌋', 'Une île est sortie de la mer.');
          this.unAUn('ilenait', this.c);
          Sons.bruit('volcan', this.c);
        }
      } else if (this.e === 'nait') {
        this.g = Math.min(1, this.g + dt / 70);
        this.k = 1;
        if (this.g >= 1) {
          this.neuf = 0;
          this.e = 'vit';
          this.t = 26;
          this.unAUn('terreneuve', this.c);
        }
      }
    }
    this.A = Math.max(0, ilAge());
    if (this.e === 'vit' && this.g < 1) this.g = Math.min(1, this.g + dt / 200);
    /* il respire : une coulée, un repos */
    if (this.e === 'vit') {
      if (this.t <= 0) {
        if (this.co) {
          this.co = 0;
          this.t = rnd(50, 95);
        } else {
          this.co = 1;
          this.t = rnd(32, 46);
          this.C[Math.floor(rnd(0, 3))].v = 1;
          Sons.bruit('volcan', this.c);
          this.noter('coulee', this.c);
        }
      }
      this.k += ((this.co ? 1 : 0) - this.k) * Math.min(1, dt * 0.5);
    }
    if (this.e === 'nait') for (const c of this.C) c.v = this.g > 0.2 ? 1 : 0;
    for (const c of this.C) {
      const on = this.e === 'nait' || (this.co && c.v);
      if (on) {
        c.u = Math.min(1, c.u + dt / 15);
        c.f = 0;
        if (c.u >= 1) {
          if (!c.mer) {
            c.mer = 1;
            this.noter('lavemer', this.pointEn(1.25, c.a));
          }
          if (pr && Math.random() < dt * 5) {
            const q = this.pointEn(1.24, c.a + rnd(-0.06, 0.06), _il1);
            lancerParticule(2, _il2.copy(q).multiplyScalar(R + 0.05), q, 0.3, 0.7, 1.6, 0.05, pick(['#ffffff', '#eef4f6', '#ffb060']), 0.6);
          }
        }
      } else if (c.u > 0) {
        c.v = 0;
        c.f = (c.f || 0) + dt / 22;
        if (c.f >= 1) {
          c.u = 0;
          c.f = 0;
          c.mer = 0;
        }
      }
    }
    if (pr && this.k > 0.3 && Math.random() < dt * 16 * this.k)
      lancerParticule(0, _il1.copy(haut), this.c, 0.5, 1.5, 1.3, 0.04, pick(['#ff6a1c', '#ffb02e', '#ffe08a']), 2.6);
    const A = this.A;
    if (this.e === 'vit') {
      if (A > 0.3) this.unAUn('fougere', this.F[0] ? this.F[0].p : this.c);
      if (A > 1.1) this.unAUn('ohia', this.O[0] ? this.O[0].p : this.c);
      if (A > 2.6) this.unAUn('ileforet', this.c);
    }
    this.vivreBetes(dt, A, pr);
    if ((this.vt -= dt) <= 0) {
      this.vt = 1;
      if (positionDeVue.d < 17 && Regard.estAutour(this.c, 0.22)) {
        Carnet.inscrire('volcan');
        if (this.I[0].k > 0.5) Carnet.inscrire('iguanemarin');
        if (this.B[0].k > 0.5) Carnet.inscrire('fregate');
        if (this.T.k > 0.5) Carnet.inscrire('tortuegeante');
        if (A > 1.1) Carnet.inscrire('ohia');
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of ilAll) m.count = 0;
    if (this.on && !relief.play && this.c.dot(contemplation.vc) > 0.35) {
      const g = this.g,
        s = this.largeur(),
        see = p => p.dot(contemplation.vc) > 0.54 && !Regard.estCache(p),
        loin = positionDeVue.d,
        A = this.A,
        vert = clamp((A - 0.35) / 2.2, 0, 1),
        chaud = this.e === 'nait' ? 1 : clamp(1 - A * 6, 0, 1);
      if (g > 0.01) {
        Dessin.repereEn(this.c, this.h, R, 1);
        _ilA.copy(_zM);
        _ilB.copy(_ilA).scale(_il1.set(s, g, s));
        Dessin.ajouter(
          ilSol,
          _ilB,
          _ilK
            .set('#4a4246')
            .lerp(_ilL.set('#74503c'), chaud * 0.5)
            .lerp(_ilL.set('#6fa04c'), vert * 0.95)
            .lerp(_ilL.set('#a8743c'), ecosysteme.si === 2 ? 0.12 * vert : 0)
        );
        Dessin.ajouter(ilCra, _ilB, _ilK.set('#3e383c').lerp(_ilL.set('#6a8a4a'), vert * 0.35));
        Dessin.ajouter(ilRoc, _ilB);
        _ilC.copy(_ilB).multiply(_ilB.clone().makeTranslation(0, 0.605 + 0.06 * this.k + 0.008 * Math.sin(now * 1.3), 0));
        Dessin.ajouter(
          ilLac,
          _ilC,
          _ilK.set('#7a1c10').lerp(_ilL.set('#ff8a26'), clamp(0.25 + 0.75 * this.k + 0.12 * Math.sin(now * 2.1), 0, 1))
        );
        if (this.k > 0.15)
          for (const j of [0, 1]) {
            _ilC.copy(_ilB).multiply(new THREE.Matrix4().makeTranslation(0.02 * (j ? -1 : 1), 0.64, 0.02 * j));
            _ilC.scale(_il1.set(1, this.k * (0.75 + 0.3 * Math.sin(now * (9 + j * 4) + j * 2)), 1));
            Dessin.ajouter(ilJet, _ilC);
          }
        /* les coulées : elles descendent, elles s'éteignent en commençant par le haut */
        for (const c of this.C)
          if (c.u > 0.01) {
            const n = 14,
              sx = Math.sin(c.a),
              cx = Math.cos(c.a);
            for (let i = 0; i < n; i++) {
              const u0 = i / n,
                x0 = 0.19 + 1.08 * u0,
                x1 = 0.19 + (1.08 * (i + 1)) / n;
              if (u0 > c.u) break;
              const f = clamp((c.f || 0) * 1.6 - (1 - u0) * 0.6, 0, 1);
              if (f >= 1) continue;
              const p = this.pointEn(x0, c.a + 0.07 * Math.sin(i * 0.9 + c.a), _il1).clone(),
                q = this.pointEn(x1, c.a + 0.07 * Math.sin((i + 1) * 0.9 + c.a), _il2),
                a = p.multiplyScalar(R + this.hauteur(x0 * s) + 0.006),
                b = _il3.copy(q).multiplyScalar(R + this.hauteur(x1 * s) + 0.006),
                d = b.clone().sub(a),
                L = d.length();
              if (L < 1e-5) continue;
              d.multiplyScalar(1 / L);
              const up = this.c,
                r = new V3().crossVectors(d, up).normalize(),
                w = new V3().crossVectors(r, d);
              _ilC.makeBasis(r, w, d).setPosition((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
              _ilC.scale(_il1.set(0.05 + 0.055 * u0, 0.02 * (1 - f) + 0.003, L * 1.15));
              Dessin.ajouter(
                ilCou,
                _ilC,
                _ilK
                  .set('#ff5a14')
                  .lerp(_ilL.set('#ffc83a'), 0.5 + 0.5 * Math.sin(now * 3.2 - i * 0.95))
                  .lerp(_ilL.set('#3a2022'), f)
              );
            }
          }
      }
      /* la fumée et la vapeur */
      const vap = (p, y, r, i) => {
        if (ilVap.count < 22) {
          Dessin.repereEn(p, this.h, R + y, r, 0, 0, i);
          Dessin.ajouter(ilVap, _zM);
        }
      };
      if (g > 0.05 || (this.t < 12 && this.neuf)) {
        const n = this.k > 0.4 ? 9 : 4;
        orages.vitesse(this.c, _il3);
        for (let i = 0; i < n; i++) {
          const u = (now * 0.07 + i / n) % 1;
          vap(
            _il1
              .copy(this.c)
              .addScaledVector(_il3, u * u * 0.06 * (1 + leVent))
              .normalize()
              .clone(),
            0.8 * g + 0.1 + u * 1.5,
            (0.07 + 0.22 * u) * (1 - u * u) * (0.6 + 0.6 * this.k),
            i
          );
        }
      }
      for (const c of this.C)
        if (c.u >= 1 && !(c.f > 0.5))
          for (let i = 0; i < 4; i++) {
            const u = (now * 0.16 + i / 4) % 1;
            vap(this.pointEn(1.27, c.a + 0.05 * (i - 1.5), _il1).clone(), 0.03 + u * 0.6, (0.05 + 0.13 * u) * (1 - u), i);
          }
      if (loin < 26 && this.e === 'vit') {
        for (const o of this.F) {
          const k = this.vegetation(o, 0.25, 0.8);
          if (k > 0.02 && see(o.p)) {
            const w = 0.1 * leVent * Math.sin(now * 1.7 + o.ph);
            Dessin.repereEn(o.p, o.h, R + o.y - 0.004, 1.5 * o.s * k, w, w);
            Dessin.ajouter(ilFou, _zM, _ilK.set('#a8d85a').lerp(_ilL.set('#5a9a44'), clamp(A - 0.6, 0, 1)));
          }
        }
        for (const o of this.O) {
          const k = this.vegetation(o, 1, 1.4);
          if (k > 0.02 && see(o.p)) {
            const w = 0.025 * leVent * Math.sin(now * 1.2 + o.ph);
            Dessin.repereEn(o.p, o.h, R + o.y - 0.008, o.s * k, w, w);
            Dessin.ajouter(ilOhB, _zM);
            Dessin.ajouter(ilOhF, _zM);
          }
        }
        for (const o of this.P) {
          const k = this.vegetation(o, 0.7, 1.3);
          if (k > 0.02 && see(o.p)) {
            const w = 0.05 * leVent * Math.sin(now * 1.1 + o.ph);
            Dessin.repereEn(o.p, o.h, R + o.y - 0.006, 1.15 * o.s * k, w, w);
            Dessin.ajouter(ilPal, _zM);
          }
        }
      }
      if (this.R && this.R.k > 0.03) {
        const r = this.R;
        Dessin.repereEn(
          r.p,
          r.h,
          R + 0.005 + 0.008 * Math.sin(now * 1.5),
          1.5 * r.k,
          0.05 * Math.sin(now * 1.2),
          0.06 * Math.sin(now * 1.5)
        );
        Dessin.ajouter(ilRad, _zM);
        if (!r.fini)
          for (let i = 0; i < 3; i++) {
            Dessin.attacher(_ilA, _zM, -0.03 + 0.03 * i, 0.012, -0.03 + 0.04 * (i % 2), 0, i * 0.5 - 0.4, 0);
            _ilA.scale(_il1.setScalar(0.72));
            Dessin.ajouter(ilIgC, _ilA);
            Dessin.ajouter(ilIgQ, _ilA);
          }
      }
      if (loin < 24) {
        for (const o of this.I)
          if (o.k > 0.05 && see(o.p) && ilIgC.count < ILN.ig) {
            Dessin.suivreLeSol(o.vp, o.p, Math.min(1, rdt * 9));
            if (!o.vh) o.vh = o.h.clone();
            rvCap(o, rdt * 5);
            const e = Planete.altitude(o.vp) < 0.0015,
              m = o.moving || (o.fo && e),
              on = m ? Math.sin(now * (e ? 6 : 11) + o.ph) : 0;
            Dessin.repereEn(
              o.vp,
              o.vh,
              e ? R - 0.022 : Planete.rayonDuSol(o.vp),
              1.25 * o.k,
              o.et > 0 ? -0.35 * Math.sin(o.et * 6.28) : !m && o.st === 'chauffe' ? -0.16 : 0,
              0.05 * on,
              0.13 * on
            );
            Dessin.ajouter(ilIgC, _zM, _ilK.set(o.i % 3 ? '#ffffff' : '#ffd8c8'));
            _zM.multiply(_ilA.makeRotationY(m ? 0.5 * Math.sin(now * (e ? 6 : 11) + o.ph - 1.2) : 0.12 * Math.sin(o.ph)));
            Dessin.ajouter(ilIgQ, _zM);
          }
        const T = this.T;
        if (T.k > 0.05 && see(T.p)) {
          Dessin.suivreLeSol(T.vp, T.p, Math.min(1, rdt * 5));
          if (!T.vh) T.vh = T.h.clone();
          rvCap(T, rdt * 2);
          const dort = Horloge.soleil(T.p) < -0.05,
            ma = T.ma > 0;
          T.hd += ((dort ? -0.6 : ma ? 0.75 : 0) - T.hd) * Math.min(1, rdt * 1.5);
          Dessin.repereEn(
            T.vp,
            T.vh,
            Planete.rayonDuSol(T.vp) + (T.moving ? 0.004 * Math.abs(Math.sin(T.pas)) : dort ? -0.012 : 0),
            1.3 * T.k,
            0,
            T.moving ? 0.035 * Math.sin(T.pas) : 0,
            T.moving ? 0.04 * Math.cos(T.pas) : 0
          );
          _ilA.copy(_zM);
          Dessin.ajouter(ilToC, _ilA);
          Dessin.attacher(
            _ilB,
            _ilA,
            0,
            0.05,
            dort ? 0.045 : 0.075,
            T.hd + (ma ? 0.1 * Math.sin(now * 5) : 0),
            dort ? 0 : 0.3 * Math.sin(Dessin.parPaliers(now * 0.25) * 2),
            0
          );
          Dessin.ajouter(ilToH, _ilB);
        }
      }
      for (const b of this.B)
        if (b.k > 0.03 && see(b.p)) {
          const v = b.st === 'vol' || b.u < 1,
            go = b.go;
          Dessin.repereEn(
            b.p,
            b.h,
            gfHaut(b, b.y),
            1.75 * b.k,
            v ? 0 : -0.35 * go,
            v ? 0.22 : go * 0.06 * Math.sin(now * 15),
            v ? 0 : 0.6 * go * Math.sin(now * 0.8)
          );
          _ilA.copy(_zM);
          Dessin.ajouter(ilFrC, _ilA);
          if (go > 0.04 || b.i < 2) {
            Dessin.attacher(_ilB, _ilA, 0, 0.037, 0.034, 0, 0, 0);
            _ilB.scale(_il1.setScalar(0.18 + 1.05 * go));
            Dessin.ajouter(ilFrP, _ilB);
          }
          hbVole(_ilA, v ? 0.1 + 0.07 * Math.sin(now * 1.4 + b.ph) : 1.1 + 0.1 * Math.sin(now * 21) * go, !v && go < 0.1, '#22222c', 1.8);
        }
    }
    for (const m of ilAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    const at = (k, o, t, p) => t && L.push({ k, p: p || o.p, o, t }),
      A = this.A,
      an = Math.floor(A);
    if (this.neuf && this.e === 'dort') {
      if (this.t < 12) at('volcan', this, 'La mer bout. Quelque chose arrive', this.c);
      return;
    }
    at(
      'volcan',
      this,
      this.e === 'nait'
        ? 'Une île sort de la mer. Personne n’y a encore jamais posé le pied'
        : this.co
          ? 'La lave descend vers la mer et ajoute un peu de plage'
          : A < 0.4
            ? 'Une île toute neuve. Il n’y a rien, pas même une ombre'
            : A < 1.2
              ? 'L’île a moins de deux ans : des fougères dans les fissures'
              : an < 3
                ? `L’île a ${an} an${an > 1 ? 's' : ''}. Quelqu’un y a déjà fait son nid`
                : `L’île a ${an} ans. On jurerait qu’elle a toujours été là`,
      this.c
    );
    if (this.e === 'vit') {
      for (const o of this.F)
        if (this.vegetation(o, 0.25, 0.8) > 0.5)
          at('fougereile', o, 'Une fougère dans une fissure de lave. Sa graine pesait moins que rien');
      for (const o of this.O)
        if (this.vegetation(o, 1, 1.4) > 0.5) at('ohia', o, 'L’ohia pousse à même la lave. Il fleurit rouge, par politesse');
      for (const o of this.P)
        if (this.vegetation(o, 0.7, 1.3) > 0.5) at('cocotier', o, 'Un cocotier venu par la mer, comme tout le monde ici');
    }
    if (this.R && !this.R.fini) at('iguanemarin', this.R, 'Un radeau de branches. Il y a du monde à bord');
    for (const g of this.I)
      if (g.k > 0.5)
        at(
          'iguanemarin',
          g,
          g.st === 'tas'
            ? 'Les iguanes dorment en tas, pour garder le soleil de la journée'
            : Planete.altitude(g.p) < 0.0015
              ? 'L’iguane marin broute les algues, la tête sous l’eau'
              : g.et > 0
                ? 'Il éternue du sel. C’est très distingué, chez lui'
                : 'L’iguane marin fait le plein de soleil'
        );
    for (const b of this.B)
      if (b.k > 0.5)
        at(
          'fregate',
          b,
          b.go > 0.5
            ? 'La frégate gonfle son ballon rouge et attend un avis'
            : b.st === 'vol'
              ? 'La frégate ne se pose jamais sur l’eau : ses plumes ne sont pas imperméables'
              : 'Une frégate, perchée sur l’ohia'
        );
    if (this.T.k > 0.5)
      at(
        'tortuegeante',
        this.T,
        this.T.ma > 0 ? 'La tortue géante mange. Elle a commencé ce matin' : 'La tortue géante. Elle a tout le temps, et l’île aussi'
      );
  }

  toucher(p) {
    if (!this.on) return;
    if (this.e === 'vit' && !this.co && this.t > 3 && Sphere.distance(this.c, p) < 0.035) this.t = 0;
    if (this.neuf && this.e === 'dort' && Sphere.distance(this.c, p) < 0.08) this.t = Math.min(this.t, 12);
    for (const g of this.I) if (g.k > 0.5 && g.st === 'chauffe' && Sphere.distance(g.p, p) < 0.008) g.et = 0.5;
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const a = (k, p, d, w) => p && L.push({ k, p, d, w });
    if (this.neuf) {
      if (this.t < 12 || this.e === 'nait') a('volcan', this.c, 15, 160);
    } else {
      a('volcan', this.c, 14.2, this.co ? 26 : 9);
      if (this.R && !this.R.fini) a('iguanemarin', this.R.p, 12.8, 40);
      if (this.B[0].go > 0.5) a('fregate', this.B[0].p, 12.8, 22);
      if (this.I[0].k > 0.5) a('iguanemarin', this.I[0].p, 12.4, 8);
      if (this.T.k > 0.5) a('tortuegeante', this.T.p, 12.4, 8);
    }
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  unAUn(k, p) {
    if (this.x[k]) return;
    this.x[k] = 1;
    if (memoireDePlanete.m && memoireDePlanete.m.il) {
      memoireDePlanete.m.il.x = memoireDePlanete.m.il.x || {};
      if (memoireDePlanete.m.il.x[k]) return;
      memoireDePlanete.m.il.x[k] = 1;
      memoireDePlanete.sale = 1;
    }
    this.noter(k, p);
  }

  largeur() {
    return 0.4 + 0.6 * this.g;
  }

  hauteur(r) {
    return ilProf(r / this.largeur()) * this.g;
  }

  pointEn(r, a, o = new V3()) {
    return Sphere.decaler(this.c, (r * this.largeur()) / R, a, o);
  }

  vivreBetes(dt, A, pr) {
    const jour = Horloge.soleil(this.c) > 0.02,
      viv = this.e === 'vit';
    /* le radeau : c'est vraiment comme ça qu'ils arrivent */
    if (viv && A > 0.55 && !this.x.radeau && !this.R) {
      const q = Sphere.decaler(this.c, 0.36, 1.55, new V3());
      this.R = { p: q, h: Sphere.capAuHasard(q), k: 0 };
    }
    const Rd = this.R;
    if (Rd) {
      Rd.k = clamp(Rd.k + (Rd.fini ? -dt * 0.1 : dt * 0.3), 0, 1);
      const but = this.pointEn(1.27, 1.55, _il2);
      if (!Rd.fini) {
        Animal.tournerVers(Rd, but, dt);
        if (Sphere.distance(Rd.p, but) > 0.004) Rd.p.addScaledVector(_il1.copy(but).sub(Rd.p).normalize(), dt * 0.0055).normalize();
        else {
          Rd.fini = 1;
          this.unAUn('radeau', Rd.p);
          for (const g of this.I) {
            g.k = 1;
            g.p.copy(Rd.p);
            g.vp.copy(Rd.p);
            g.st = 'va';
            g.tg = this.pointEn(1.08, g.a0);
          }
        }
      } else if (Rd.k <= 0) this.R = null;
    }
    const ig = this.x.radeau && viv;
    let tas = 0;
    for (const g of this.I) {
      g.k = clamp(g.k + (ig ? dt : -dt) * 0.5, 0, 1);
      if (g.k < 0.05) continue;
      g.t -= dt;
      g.moving = 0;
      g.et = Math.max(0, g.et - dt);
      if (g.tg) {
        const d = Sphere.distance(g.p, g.tg);
        if (d < 0.0014) g.tg = null;
        else {
          const eau = Planete.altitude(g.p) < 0.002;
          Animal.tournerVers(g, g.tg, dt * 5);
          g.moving = 1;
          g.p.addScaledVector(_il1.copy(g.tg).sub(g.p).normalize(), Math.min(d, dt * (eau ? 0.012 : 0.0075))).normalize();
        }
        continue;
      }
      if (g.st === 'va') {
        g.st = 'chauffe';
        g.t = rnd(12, 30);
      }
      if (!jour) {
        if (g.st !== 'tas') {
          g.st = 'tas';
          g.tg = this.pointEn(1.05 + 0.012 * (g.i % 2), 1.55 + 0.028 * (g.i - ILN.ig / 2));
        } else tas++;
        continue;
      }
      if (g.st === 'tas') {
        g.st = 'chauffe';
        g.t = rnd(4, 14);
        g.tg = this.pointEn(1.09, g.a0);
        continue;
      }
      if (g.st === 'chauffe') {
        Animal.prendreLeCap(g, _il1.copy(directionDuSoleil).cross(g.p).normalize(), dt * 0.4);
        if (g.t <= 0) {
          g.st = 'nage';
          g.t = 14;
          g.tg = this.pointEn(1.62, g.a0 + rnd(-0.3, 0.3));
          this.noter('iguanenage', g.p);
        }
      } else if (g.st === 'nage') {
        g.fo = 1;
        if (g.t <= 0) {
          g.fo = 0;
          g.st = 'va';
          g.tg = this.pointEn(rnd(1.04, 1.12), g.a0);
          g.sel = 1;
        }
      }
      if (g.st === 'chauffe' && g.sel && g.t < 24) {
        g.sel = 0;
        g.et = 0.5;
        this.noter('iguanesel', g.p);
        if (pr) lancerParticule(2, _il1.copy(g.p).multiplyScalar(Planete.rayonDuSol(g.p) + 0.06), g.p, 0.25, 0.5, 0.7, 0.02, '#ffffff', 2);
      }
    }
    if (ig && tas >= ILN.ig - 1 && !this.ta) {
      this.ta = 1;
      this.noter('iguanetas', this.I[0].p);
    }
    if (jour) this.ta = 0;
    /* les frégates */
    const fr = viv && A > 0.8;
    if (fr && !this.x.fregates) this.unAUn('fregates', this.B[0].p);
    for (const b of this.B) {
      b.k = clamp(b.k + (fr ? dt : -dt) * 0.3, 0, 1);
      if (!b.k) continue;
      const par = ecosysteme.si === 0 && ecosysteme.f > 0.15 && jour && b.i < 2 && A > 1.3 && this.O.length > 2;
      b.go += ((b.st === 'pose' && par && b.u >= 1 ? 1 : 0) - b.go) * Math.min(1, dt * 0.7);
      if (b.go > 0.9 && !b.dg) {
        b.dg = 1;
        this.noter('ballonrouge', b.p);
      }
      if (b.st === 'pose') {
        ozFil(b, dt, 0.2);
        if (!par && jour && (b.t -= dt) <= 0) {
          b.st = 'vol';
          b.t = rnd(20, 40);
          b.dg = 0;
          b.u = 1;
        }
      } else {
        b.t -= dt;
        b.az += dt * 0.16;
        const q = Sphere.decaler(this.c, 0.1 + 0.02 * b.i + 0.02 * Math.sin(b.az * 1.7), b.az, _il2);
        _il1.copy(q).sub(b.p);
        b.h.copy(_il1.addScaledVector(b.p, -b.p.dot(_il1)));
        if (b.h.lengthSq() > 1e-12) b.h.normalize();
        else b.h.copy(Sphere.capAuHasard(b.p));
        b.p.lerp(q, Math.min(1, dt)).normalize();
        const y = R + 1.35 + 0.2 * b.i + 0.15 * Math.sin(b.az * 3) - Planete.rayonDuSol(b.p);
        b.y += (y - b.y) * Math.min(1, dt);
        b.u = 1;
        if ((par || !jour) && b.t < 15 && this.O.length > b.i) {
          const o = this.O[(b.i * 3) % this.O.length];
          b.st = 'pose';
          ozVol(b, o.p, 0.315 * o.s * this.vegetation(o, 1.1, 1.4), 3);
          b.t = rnd(8, 16);
        }
      }
    }
    /* la tortue géante */
    const T = this.T;
    T.k = clamp(T.k + (viv && A > 1.9 ? dt : -dt) * 0.4, 0, 1);
    if (T.k > 0.05) {
      if (!this.x.tortue) {
        this.unAUn('tortue', T.p);
      }
      T.t -= dt;
      T.moving = 0;
      if (T.tg) {
        const d = Sphere.distance(T.p, T.tg);
        if (d < 0.002) {
          T.tg = null;
          T.ma = rnd(5, 10);
          T.t = T.ma + rnd(3, 8);
        } else {
          Animal.tournerVers(T, T.tg, dt * 1.5);
          T.moving = 1;
          T.pas += dt * 3;
          T.p.addScaledVector(_il1.copy(T.tg).sub(T.p).normalize(), Math.min(d, dt * 0.0026)).normalize();
        }
      } else if (T.t <= 0 && jour) T.tg = this.pointEn(rnd(0.92, 1.1), 3.85 + rnd(-0.55, 0.55));
      T.ma = Math.max(0, T.ma - dt);
    }
  }

  vegetation(o, a0, dur) {
    return clamp((this.A - a0 - o.d * dur * 0.8) / (dur * 0.5), 0, 1);
  }
}
const ileVolcan = new IleVolcan();
const _ilA = new THREE.Matrix4(),
  _ilB = new THREE.Matrix4(),
  _ilC = new THREE.Matrix4(),
  _il1 = new V3(),
  _il2 = new V3(),
  _il3 = new V3(),
  _ilK = new THREE.Color(),
  _ilL = new THREE.Color();

/* le profil : de la bouche du cratère à la plage */
const ILP = [
    [0, 0.6],
    [0.11, 0.6],
    [0.2, 0.86],
    [0.34, 0.66],
    [0.62, 0.34],
    [0.95, 0.11],
    [1.22, 0.035],
    [1.46, -0.07]
  ],
  ilProf = x => {
    for (let i = 1; i < ILP.length; i++)
      if (x < ILP[i][0]) {
        const [a, b] = ILP[i - 1],
          [c, d] = ILP[i];
        return b + ((d - b) * (x - a)) / (c - a);
      }
    return -0.2;
  };
/* l'île est une vraie terre : la hauteur du sol la connaît, les baleines aussi */
ilF = (p, h) => {
  if (!ileVolcan.on) return h;
  const d = p.dot(ileVolcan.c);
  return d < 0.9885 ? h : Math.max(h, ileVolcan.hauteur(Math.acos(Math.min(1, d)) * R) / R);
};

const ilLat = (i, j, n, k = 1) =>
    new THREE.LatheGeometry(
      ILP.slice(i, j)
        .map(([x, y]) => new THREE.Vector2(Math.max(x, 0.0005) * k, y - (x * x) / (2 * R)))
        .reverse(),
      n
    ),
  ilSol = Forme.enNombreAvecContour(
    Forme.assembler([
      [ilLat(3, 8, 26), '#ffffff', Forme.place(0, 0, 0)],
      ...Array.from({ length: 7 }, (_, i) => {
        const a = i * 0.9 + 0.3,
          r = 0.5 + 0.09 * (i % 4);
        return [Forme.sphere(0.12, 7, 5), '#ececec', Forme.place(Math.cos(a) * r, ilProf(r) - 0.045, Math.sin(a) * r, 1.3, 0.7, 1)];
      })
    ]),
    1,
    0.012
  ),
  ilCra = Forme.enNombreAvecContour(
    Forme.assembler([
      [ilLat(0, 4, 18), '#ffffff', Forme.place(0, 0, 0)],
      ...Array.from({ length: 9 }, (_, i) => {
        const a = i * 0.698;
        return [Forme.sphere(0.055, 6, 4), '#dcdcdc', Forme.place(Math.cos(a) * 0.2, 0.845 + 0.012 * (i % 3), Math.sin(a) * 0.2)];
      })
    ]),
    1,
    0.01
  ),
  ilRoc = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 13 }, (_, i) => {
        const a = i * 0.483 + 0.1,
          r = 1.13 + (0.1 * (i % 3)) / 2;
        return [
          Forme.sphere(0.05 + 0.018 * (i % 3), 6, 4),
          i % 2 ? '#3e383c' : '#4c464a',
          Forme.place(Math.cos(a) * r, ilProf(r) - (r * r) / 20 + 0.01, Math.sin(a) * r, 1.2, 0.7, 1, 0, i)
        ];
      })
    ),
    1,
    0.008
  );
const ilLac = Forme.enNombre(new THREE.CylinderGeometry(0.125, 0.125, 0.01, 14), 1, new THREE.MeshBasicMaterial({ color: '#ffffff' })),
  ilCou = Forme.enNombre(new THREE.BoxGeometry(1, 1, 1), 3 * 14, new THREE.MeshBasicMaterial({ color: '#ffffff' })),
  ilVap = Forme.enNombre(
    new THREE.SphereGeometry(1, 9, 7),
    22,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.2, depthWrite: false })
  ),
  ilJet = Forme.enNombre(
    Forme.assembler([
      [Forme.cone(0.075, 0.4, 7), '#ff7a1e', Forme.place(0, 0.2, 0)],
      [Forme.cone(0.045, 0.3, 6), '#ffd04a', Forme.place(0.012, 0.15, 0.012)]
    ]),
    2,
    new THREE.MeshBasicMaterial({ vertexColors: true })
  );
/* les pionniers */
const ilFou = Forme.enNombreAvecContour(
    Forme.assembler(
      Array.from({ length: 7 }, (_, i) => {
        const a = i * 0.898;
        return Forme.branche(
          Forme.point(0, 0.004, 0),
          Forme.point(Math.cos(a) * 0.046, 0.032 + 0.01 * (i % 2), Math.sin(a) * 0.046),
          0.0075,
          0.002,
          i % 2 ? '#ffffff' : '#e4e4e4'
        );
      })
    ),
    ILN.fo,
    0.0024
  ),
  ilOhB = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0.01, 0.15, 0.004), 0.018, 0.012, '#9a8a80'),
      ...[0, 1, 2, 3].map(i =>
        Forme.branche(
          Forme.point(0.01, 0.13, 0.004),
          Forme.point(Math.cos(i * 1.57) * 0.07, 0.22, Math.sin(i * 1.57) * 0.07),
          0.009,
          0.004,
          '#9a8a80'
        )
      )
    ]),
    ILN.oh,
    0.006
  ),
  ilOhF = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 8, 6), '#5a8a48', Forme.place(0, 0.265, 0, 1, 0.75, 1)],
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.056, 7, 5),
        i % 2 ? '#64964e' : '#4e7c40',
        Forme.place(Math.cos(i * 1.57) * 0.07, 0.235, Math.sin(i * 1.57) * 0.07, 1, 0.75, 1)
      ]),
      ...Array.from({ length: 11 }, (_, i) => {
        const a = i * 2.4,
          r = 0.03 + 0.0085 * i;
        return [Forme.sphere(0.0135, 6, 5), '#ff3a2a', Forme.place(Math.cos(a) * r, 0.318 - 0.0062 * i, Math.sin(a) * r)];
      })
    ]),
    ILN.oh,
    0.007
  );
const ilPal = Forme.enNombreAvecContour(
  Forme.assembler([
    Forme.branche(Forme.point(0, 0, 0), Forme.point(0.05, 0.18, 0), 0.019, 0.015, '#b8946a'),
    Forme.branche(Forme.point(0.05, 0.175, 0), Forme.point(0.07, 0.36, 0), 0.015, 0.012, '#c4a078'),
    ...Array.from({ length: 8 }, (_, i) => {
      const a = i * 0.785,
        c = Math.cos(a),
        s = Math.sin(a);
      return [
        Forme.branche(Forme.point(0.07, 0.36, 0), Forme.point(0.07 + c * 0.1, 0.392, s * 0.1), 0.011, 0.015, i % 2 ? '#6faa44' : '#5c9838'),
        Forme.branche(
          Forme.point(0.07 + c * 0.098, 0.392, s * 0.098),
          Forme.point(0.07 + c * 0.19, 0.325, s * 0.19),
          0.015,
          0.003,
          i % 2 ? '#6faa44' : '#5c9838'
        )
      ];
    }).flat(),
    ...[0, 1, 2].map(i => [
      Forme.sphere(0.0155, 7, 5),
      '#7a5a34',
      Forme.place(0.07 + Math.cos(i * 2.1) * 0.02, 0.342, Math.sin(i * 2.1) * 0.02)
    ])
  ]),
  ILN.pa,
  0.006
);
/* les passagers */
const ilIgC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.026, 9, 7), '#4a4a4c', Forme.place(0, 0.02, 0, 0.85, 0.7, 1.7)],
      [Forme.sphere(0.0155, 8, 6), '#565658', Forme.place(0, 0.031, 0.044, 0.95, 0.85, 1.1)],
      [Forme.sphere(0.0105, 7, 5), '#6a6866', Forme.place(0, 0.028, 0.0565, 1.1, 0.8, 0.8)],
      ...Array.from({ length: 8 }, (_, i) => [
        Forme.cone(0.0032, 0.013 - 0.0007 * i, 4),
        '#c86a4a',
        Forme.place(0, 0.042 - 0.0011 * i, 0.036 - 0.011 * i, 0.6, 1, 1, -0.4)
      ]),
      ...[1, -1].flatMap(k => [
        Forme.branche(Forme.point(k * 0.015, 0.016, 0.022), Forme.point(k * 0.038, 0.003, 0.034), 0.0068, 0.0045, '#4a4a4c'),
        Forme.branche(Forme.point(k * 0.016, 0.015, -0.022), Forme.point(k * 0.039, 0.003, -0.03), 0.0075, 0.0048, '#4a4a4c')
      ]),
      ...Forme.oeil(0.0122, 0.036, 0.049, 0.0027)
    ]),
    ILN.ig,
    0.003
  ),
  ilIgQ = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0.016, -0.034), Forme.point(0, 0.008, -0.075), 0.0115, 0.0072, '#4a4a4c'),
      Forme.branche(Forme.point(0, 0.008, -0.073), Forme.point(0, 0.003, -0.125), 0.0072, 0.002, '#565658')
    ]),
    ILN.ig,
    0.0025
  );
const ilRad = Forme.enNombreAvecContour(
  Forme.assembler([
    ...[0, 1, 2, 3, 4].map(i =>
      Forme.branche(
        Forme.point(-0.055 + 0.027 * i, 0.004, -0.1 + 0.012 * (i % 2)),
        Forme.point(-0.05 + 0.026 * i, 0.004, 0.1 - 0.014 * (i % 3)),
        0.013,
        0.009,
        i % 2 ? '#8a6a48' : '#a07a52'
      )
    ),
    [Forme.sphere(0.04, 7, 5), '#6a9a44', Forme.place(0.03, 0.022, -0.05, 1.2, 0.5, 1)],
    [Forme.sphere(0.03, 7, 5), '#7fae4e', Forme.place(-0.04, 0.02, 0.045, 1.2, 0.5, 1)],
    Forme.branche(Forme.point(0.02, 0.01, 0.02), Forme.point(0.05, 0.11, 0.05), 0.004, 0.002, '#8a6a48'),
    [Forme.sphere(0.017, 6, 4), '#8cc45a', Forme.place(0.052, 0.115, 0.052, 1.2, 0.5, 1)]
  ]),
  1,
  0.004
);
const ilFrC = hbOis('#22222c', '#2c2c38', '#b8c0c8', 0.026, ILN.fr, [
    [Forme.boite(0.006, 0.003, 0.042), '#22222c', Forme.place(0.0085, 0.031, -0.07, 1, 1, 1, 0.1, 0.22)],
    [Forme.boite(0.006, 0.003, 0.042), '#22222c', Forme.place(-0.0085, 0.031, -0.07, 1, 1, 1, 0.1, -0.22)],
    [Forme.cone(0.0032, 0.02, 5), '#b8c0c8', Forme.place(0, 0.05, 0.052, 1, 1, 1, Math.PI / 2)]
  ]),
  ilFrP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.02, 10, 8), '#ff2a22', Forme.place(0, 0, 0, 1, 1.15, 0.95)],
      [Forme.sphere(0.0065, 6, 4), '#ff8a7a', Forme.place(-0.008, 0.009, 0.013)]
    ]),
    ILN.fr,
    0.002
  );
const ilToC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.075, 10, 7), '#7a6a4e', Forme.place(0, 0.062, 0, 1, 0.82, 1.18)],
      ...Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4,
          r = 0.012 + 0.0062 * i;
        return [
          Forme.sphere(0.021, 6, 4),
          i % 2 ? '#8c7a58' : '#6c5c42',
          Forme.place(Math.cos(a) * r, 0.115 - 0.0045 * i, Math.sin(a) * r * 1.15, 1, 0.45, 1)
        ];
      }),
      ...[1, -1].flatMap(k => [
        [Forme.cylindre(0.02, 0.023, 0.05, 7), '#6a6458', Forme.place(k * 0.048, 0.024, 0.046)],
        [Forme.cylindre(0.02, 0.023, 0.05, 7), '#6a6458', Forme.place(k * 0.048, 0.024, -0.05)]
      ]),
      [Forme.cone(0.01, 0.035, 5), '#6a6458', Forme.place(0, 0.03, -0.096, 1, 1, 1, -Math.PI / 2 - 0.3)]
    ]),
    1,
    0.005
  ),
  ilToH = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.035, 0.048), 0.0165, 0.014, '#7a7466'),
      [Forme.sphere(0.0205, 9, 7), '#857f70', Forme.place(0, 0.042, 0.062, 0.95, 0.9, 1.2)],
      ...Forme.oeil(0.0162, 0.048, 0.069, 0.0042)
    ]),
    1,
    0.004
  );
const ilAll = [
  ilSol,
  ilCra,
  ilRoc,
  ilLac,
  ilCou,
  ilVap,
  ilJet,
  ilFou,
  ilOhB,
  ilOhF,
  ilPal,
  ilIgC,
  ilIgQ,
  ilRad,
  ilFrC,
  ilFrP,
  ilToC,
  ilToH
];

/* ---------- un endroit au large, et un âge ---------- */
const ilAge = () =>
  memoireDePlanete.m && memoireDePlanete.m.il
    ? memoireDePlanete.m.an - memoireDePlanete.m.il.ne + (ecosysteme.si + ecosysteme.f) / 4 - memoireDePlanete.m.il.d
    : 0;

/* ---------- le dessin ---------- */

ileVolcan.brancher();
