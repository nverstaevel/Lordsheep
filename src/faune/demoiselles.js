/* ================= v404 : demoiselles et grands æschnes =================
   Le long des rivières lentes, les demoiselles aux ailes sombres ont chacune leur brin d'herbe. Qu'un voisin s'approche, et l'on danse devant lui, ailes ouvertes, jusqu'à ce qu'il s'en aille.
   Les couples forment un cœur, puis elle pond dans l'eau, au ras du courant. Plus haut, une grande æschne fait et refait le même trajet : il file, s'arrête net, regarde, repart. */
class Demoiselles extends Systeme {
  on = 1;
  essai = 6;
  R = null;
  st = { poses: 0, danses: 0, coeurs: 0, pontes: 0, arrets: 0 };

  constructor() {
    super('DEM');
  }

  recommencer() {
    this.R = null;
    this.essai = 6;
    for (const k in this.st) this.st[k] = 0;
  }

  /* les plus belles eaux lentes : larges, plates, sur la terre des chênes */
  peupler() {
    const L = [];
    for (const r of ruisseaux.R || [])
      for (let i = 5; i < r.P.length - 6; i++) {
        const o = r.P[i];
        if (o.lac || !Planete.convientAuxCerfs(Sphere.decaler(o.p, 0.03 + o.w0 / R, 1, _dmA))) continue;
        L.push({ r, i, n: Math.abs(Planete.altitude(r.P[i - 3].p) - Planete.altitude(r.P[i + 3].p)) - o.w0 * 0.05 });
      }
    if (L.length < 3) return;
    L.sort((a, b) => a.n - b.n);
    const S = [L[0], L.find(x => Sphere.distance(x.r.P[x.i].p, L[0].r.P[L[0].i].p) > 0.3)].filter(Boolean);
    this.R = S.map(({ r, i }, s) => {
      const o = r.P[i],
        B = Array.from({ length: DMN + 1 }, (_, j) => {
          const u = r.P[clamp(i - 3 + j, 0, r.P.length - 1)],
            c = j % 2 ? 1 : -1;
          return {
            p: u.p
              .clone()
              .addScaledVector(u.n, (c * u.w0 * 0.93) / R)
              .normalize(),
            h: Sphere.capTire(u.p, () => 0.1 + 0.17 * j),
            H: 0.07 + 0.012 * (j % 3),
            qui: null
          };
        });
      return {
        c: o.p,
        r,
        i,
        s,
        B,
        D: Array.from({ length: DMN }, (_, j) => Object.assign(PetitesAiles.naitre(B[j].p, j), { fem: j === DMN - 1, k: 1 })),
        A: Object.assign(PetitesAiles.naitre(o.p, 9), { u: 0, sens: 1, st: 'file', t: 2 }),
        co: 0
      };
    });
  }

  static eau(p) {
    return ruisseauxVivants.rayon(p) - 0.012;
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    if (!this.R) {
      if (!this.monTour(dt)) return;
      this.essai = 8;
      return this.peupler();
    }
    const s = ArbreParArbre.saison(),
      now = (this.n = (this.n || 0) + dt);
    for (const X of this.R) {
      X.la = s > 0.7 && s < 1.95 && Regard.estAutour(X.c, 0.4);
      if (!X.la) continue;
      X.dort = Horloge.soleil(X.c) < 0.06 || Planete.pleut(X.c);
      for (const d of X.D) this.demoiselle(X, d, dt, now);
      this.aeschne(X, X.A, dt, now);
    }
  }

  brin(X, d) {
    if (d.b && d.b.qui === d) d.b.qui = null;
    const L = X.B.filter(b => !b.qui || (!d.fem && !b.qui.fem && Math.random() < 0.15)),
      b = pick(L.length ? L : X.B);
    d.b = b;
    d.q.copy(b.p);
    d.yq = Planete.rayonDuSol(b.p) + b.H;
    d.st = 'vole';
  }

  demoiselle(X, d, dt, now) {
    d.t -= dt;
    if (d.st === 'vole') {
      if (!d.b) return this.brin(X, d);
      if (!PetitesAiles.voler(d, dt, now, 0.05, 0.8, 0.04)) return;
      const o = d.b.qui;
      if (o && o !== d && o.st === 'pose' && !o.fem && !d.fem) {
        /* la place est prise : on danse, et le visiteur repart */
        for (const [e, sg] of [
          [o, 1],
          [d, -1]
        ]) {
          e.st = 'danse';
          e.t = 4.5;
          e.sg = sg;
        }
        this.st.danses++;
        return;
      }
      if (o && o !== d) return this.brin(X, d);
      d.b.qui = d;
      d.st = 'pose';
      d.t = rnd(6, 15);
      this.st.poses++;
      return;
    }
    if (d.st === 'pose') {
      if (d.t > 0 || X.dort) return;
      /* une fois de temps en temps, un cœur */
      if (!X.co && d.fem && Math.random() < 0.6) {
        const m = X.D.find(e => !e.fem && e.st === 'pose');
        if (m) {
          X.co = { m, f: d };
          m.st = 'mene';
          d.st = 'suit';
          m.t = 12;
          m.q.copy(d.b.p);
          m.yq = d.yq;
          this.st.coeurs++;
          return;
        }
      }
      return this.brin(X, d);
    }
    if (d.st === 'danse') {
      const b = d.b,
        a = now * 3 * d.sg + (d.sg > 0 ? 0 : Math.PI);
      Sphere.decaler(b.p, 0.0048, a, d.p);
      d.y = d.yq + 0.012 + 0.006 * Math.sin(now * 4 + d.sg);
      _dmA.copy(b.p).addScaledVector(d.p, -d.p.dot(b.p));
      if (_dmA.lengthSq() > 1e-13) d.h.copy(_dmA.normalize());
      if (d.t > 0) return;
      if (d.sg > 0) {
        d.st = 'vole';
        d.q.copy(b.p);
      } else this.brin(X, d);
      return;
    }
    if (d.st === 'mene') {
      if (d.t > 0) {
        PetitesAiles.voler(d, dt, now, 0.045, 0.2, 0);
        return;
      }
      const f = X.co && X.co.f;
      X.co = 0;
      this.brin(X, d);
      if (f) {
        f.st = 'pond';
        f.t = 9;
      }
      return;
    }
    if (d.st === 'suit') return;
    if (d.st === 'pond') {
      /* au ras de l'eau, le bout de l'abdomen touche, encore et encore */
      const u = X.r.P[X.i];
      if (d.t > 7.6) {
        d.q
          .copy(u.p)
          .addScaledVector(u.n, (0.5 * u.w0) / R)
          .normalize();
        d.yq = Demoiselles.eau(d.q) + 0.012;
        PetitesAiles.voler(d, dt, now, 0.07, 0, 0);
        d.t = Math.max(d.t, 7.61 - (Sphere.distance(d.p, d.q) < 0.006 ? 0.1 : 0));
        return;
      }
      const c0 = d.co2 || 0,
        c = Math.floor(d.t / 0.9);
      d.co2 = c;
      d.y = Demoiselles.eau(d.p) + 0.004 + 0.014 * Math.abs(Math.sin((d.t / 0.9) * Math.PI));
      if (c !== c0) {
        this.st.pontes++;
        if (Regard.estPres(d.p)) lancerParticule(2, d.p.clone().multiplyScalar(Demoiselles.eau(d.p)), d.p, 0, 0, 1, 0.05, '#ffffff');
      }
      if (d.t <= 0) this.brin(X, d);
    }
  }

  /* le grand æschne : son trajet est à lui, aller et retour */
  aeschne(X, a, dt) {
    a.t -= dt;
    a.k += ((X.dort ? 0 : 1) - a.k) * Math.min(1, dt);
    if (a.st === 'arret') {
      if (a.t > 0) return;
      a.st = 'file';
      a.t = rnd(1.2, 3);
      if (Math.random() < 0.25) a.sens *= -1;
    }
    a.u += a.sens * dt * 5.5;
    if (Math.abs(a.u) > 7) {
      a.u = clamp(a.u, -7, 7);
      a.sens *= -1;
    }
    const P = X.r.P,
      f = clamp(X.i + a.u, 0.01, P.length - 1.01),
      i = Math.floor(f);
    _dmA
      .copy(P[i].p)
      .lerp(P[i + 1].p, f - i)
      .normalize();
    _dmB.copy(_dmA).sub(a.p).addScaledVector(a.p, -a.p.dot(_dmA));
    if (_dmB.lengthSq() > 1e-12) a.h.lerp(_dmB.normalize(), Math.min(1, dt * 8)).normalize();
    a.p.copy(_dmA);
    a.y += (Demoiselles.eau(a.p) + 0.16 - a.y) * Math.min(1, dt * 3);
    if (a.t <= 0) {
      a.st = 'arret';
      a.t = rnd(0.7, 2);
      this.st.arrets++;
    }
  }

  dessiner(rdt, now) {
    for (const m of demTous) m.count = 0;
    if (!this.R || relief.play || positionDeVue.d > 17) return;
    for (const X of this.R) {
      if (!Regard.estAutour(X.c, 0.4)) continue;
      const s = ArbreParArbre.saison();
      if (s > 0.3 && s < 2.8)
        for (const b of X.B) {
          Dessin.repereEn(b.p, b.h, Planete.rayonDuSol(b.p) - 0.004, 1, 0.04 * Math.sin(now * 1.4 + b.H * 90) * leVent);
          _zM.scale(_dmA.set(1, b.H / 0.08, 1));
          Dessin.ajouter(demBrin, _zM);
        }
      if (!X.la) continue;
      for (const d of X.D) {
        if (d.st === 'suit') {
          /* le cœur : elle est accrochée sous lui */
          const m = X.co && X.co.m;
          if (!m) {
            d.st = 'pose';
            d.t = 1;
            continue;
          }
          d.p.copy(m.p);
          d.y = m.y - 0.012;
          d.h.copy(m.h);
          Dessin.repereEn(d.p, d.h, m.y - 0.013, 1.7, 0.9, Math.PI);
          this.corps(demF, 0.25 + 0.1 * Math.sin(now * 20), 1);
          continue;
        }
        const vol = d.st !== 'pose',
          a = vol ? 0.45 + 0.85 * Math.sin(now * 26 + d.ph) : 1.35 - 0.9 * Math.max(0, Math.sin(now * 0.7 + d.ph) - 0.86) * 7;
        Dessin.repereEn(d.p, d.h, d.y + 0.0012, 1.7, d.st === 'pond' ? 0.5 : vol ? -0.2 : -0.35);
        this.corps(d.fem ? demF : demM, a, d.fem);
      }
      const A = X.A;
      if (A.k > 0.05) {
        Dessin.repereEn(A.p, A.h, A.y + 0.004 * Math.sin(now * 3), 3 * A.k, A.st === 'file' ? 0.12 : -0.06);
        _dmM.copy(_zM);
        Dessin.ajouter(demGrand, _dmM);
        for (const k of [1, -1]) {
          Dessin.ajouter(
            demVerre,
            Dessin.attacher(_dmN, _dmM, k * 0.0008, 0.0012, 0.0012, 0, k > 0 ? 0 : Math.PI, 0.06 + 0.24 * Math.sin(now * 47))
          );
          Dessin.ajouter(
            demVerre,
            Dessin.attacher(_dmN, _dmM, k * 0.0008, 0.0012, -0.0012, 0, k > 0 ? 0.14 : Math.PI - 0.14, 0.06 - 0.24 * Math.sin(now * 47))
          );
        }
      }
    }
  }

  /* un corps et quatre ailes, à partir de _zM */
  corps(m, a, fem) {
    _dmM.copy(_zM);
    Dessin.ajouter(m, _dmM);
    const W = fem ? demAileF : demAileM;
    for (const z of [0.0009, -0.0007])
      for (const k of [1, -1])
        Dessin.ajouter(
          W,
          Dessin.attacher(_dmN, _dmM, k * 0.0004, 0.0007, z, 0, (k > 0 ? 0 : Math.PI) + k * (z > 0 ? -0.12 : 0.16), k > 0 ? a : a)
        );
  }

  raconter(L) {
    if (!this.R || positionDeVue.d > 16) return;
    for (const X of this.R) {
      if (!X.la || !Regard.estAutour(X.c, 0.2)) continue;
      for (const d of X.D)
        L.push({
          k: 'lieu',
          p: d.p,
          o: d,
          t:
            d.st === 'danse'
              ? 'Deux demoiselles dansent. Le brin d’herbe est déjà pris'
              : d.st === 'suit' || d.st === 'mene'
                ? 'À deux, elles font un cœur'
                : d.st === 'pond'
                  ? 'Elle pond, une goutte à la fois'
                  : 'Une demoiselle, chacune son brin d’herbe'
        });
      if (X.A.k > 0.5)
        L.push({
          k: 'lieu',
          p: X.A.p,
          o: X.A,
          t: X.A.st === 'arret' ? 'La grande æschne s’est arrêtée en l’air, pour regarder' : 'Une grande æschne fait sa ronde'
        });
    }
  }
}
const demoiselles = new Demoiselles();
const DMN = SUR_TELEPHONE ? 4 : 5;
const _dmA = new V3(),
  _dmB = new V3(),
  _dmM = new THREE.Matrix4(),
  _dmN = new THREE.Matrix4();
const demCorps = (a, b, yeux) =>
  Forme.assembler([
    [Forme.sphere(0.0011, 7, 5), a, Forme.place(0, 0, 0.0004, 0.9, 1, 1.6)],
    ...Array.from({ length: 7 }, (_, i) => [
      Forme.sphere(0.0006, 6, 4),
      i % 2 ? a : b,
      Forme.place(0, -0.0001 * i, -0.0018 - 0.0016 * i, 1, 1, 1.7)
    ]),
    [Forme.sphere(0.0008, 6, 5), a, Forme.place(0, 0.0002, 0.0026, 1.5, 0.9, 0.8)],
    ...[1, -1].map(k => [Forme.sphere(0.0007, 6, 5), yeux, Forme.place(k * 0.0013, 0.0003, 0.0027)])
  ]);
/* une aile vers +x */
const demLAile = (l, w, C) =>
  Forme.assembler(
    C.map(([c, x, k], i) => [
      Forme.sphere(0.001, 8, 3),
      c,
      Forme.place(l * x * 1000 * 0.001, 0.00002 * i, 0, (l / 0.002) * k, 0.05, (w / 0.002) * k)
    ])
  );
const demM = Forme.enNombre(demCorps('#1f7f8c', '#2fb0b4', '#5a2a1c'), DMN * 2),
  demF = Forme.enNombre(demCorps('#5a7a3a', '#86a04c', '#6a3a22'), DMN * 2),
  demAileM = Forme.enNombre(
    demLAile(0.0115, 0.0046, [
      ['#1c2f5e', 0.52, 1],
      ['#2c57a8', 0.58, 0.72]
    ]),
    DMN * 8
  ),
  demAileF = Forme.enNombre(
    demLAile(0.0112, 0.0042, [
      ['#a88a58', 0.52, 1],
      ['#c2a874', 0.55, 0.74]
    ]),
    DMN * 8
  ),
  demGrand = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0017, 8, 6), '#4c8a3e', Forme.place(0, 0, 0.0002, 0.9, 1, 1.5)],
      ...Array.from({ length: 8 }, (_, i) => [
        Forme.sphere(0.0009, 6, 5),
        i % 2 ? '#2a2c34' : '#3f8fd0',
        Forme.place(0, -0.0001 * i, -0.0026 - 0.0016 * i, i ? 0.85 : 1.1, 0.8, 1.3)
      ]),
      ...[1, -1].map(k => [Forme.sphere(0.0012, 7, 6), '#5fb8a0', Forme.place(k * 0.0009, 0.0002, 0.0031)])
    ]),
    2,
    0.0003
  ),
  demVerre = Forme.enNombre(
    demLAile(0.0135, 0.0034, [['#e6f4f8', 0.52, 1]]),
    8,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false })
  ),
  demBrin = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.08, 0), 0.0011, 0.0006, '#7f9a4a'),
      Forme.branche(Forme.point(0, 0.012, 0), Forme.point(0.018, 0.052, 0.004), 0.0013, 0.0003, '#8fae52'),
      Forme.branche(Forme.point(0, 0.02, 0), Forme.point(-0.015, 0.06, -0.005), 0.0012, 0.0003, '#7f9a4a')
    ]),
    (DMN + 1) * 2
  );
const demTous = [demM, demF, demAileM, demAileF, demGrand, demVerre, demBrin];
Z2M.push(demM, demF, demAileM, demAileF, demVerre, demBrin);
demoiselles.brancher();
