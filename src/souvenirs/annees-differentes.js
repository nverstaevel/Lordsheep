/* ================= v227 : des années différentes =================
   Une année n'en vaut pas une autre. Des papillons par milliers ; l'été d'après, les fleurs qu'ils ont visitées rougissent les prés ; les graines nourrissent les mulots, et les mulots font venir les chouettes. Puis tout se calme, et cela recommence. */
class AnneesDifferentes extends Systeme {
  C = [];
  k = null;
  ess = 0;
  st = {};

  constructor() {
    super('AN4');
  }

  recommencer() {
    this.C = [];
    this.k = null;
    this.st = {};
  }

  vivre(dt) {
    if (!memoireDePlanete.on || !memoireDePlanete.m || relief.play || !relief.on) return;
    const an = memoireDePlanete.m.an,
      k = a4Quoi(an);
    if (k !== this.k || this.an !== an) {
      this.k = k;
      this.an = an;
      this.C = [];
      this.ess = 0;
    }
    const m = memoireDePlanete.m;
    if (k && m.a4 !== an && !chargement.on && (ecosysteme.f > 0.1 || ecosysteme.si)) {
      m.a4 = an;
      memoireDePlanete.noter(A4T[k][0], A4T[k][1] + '. ' + A4T[k][2] + '.');
    }
    if (!k) return;
    if (this.C.length < 14 && !chargement.on) this.pousser();
    const VM = this.vus('M');
    for (const o of VM) {
      if ((o.t -= dt) <= 0) {
        if (o.v) {
          o.v = 0;
          o.t = rnd(0.6, 2.6);
        } else {
          const b = Sphere.autourDe(o.c, 0.055, a4Pre, 6);
          if (b) {
            _a4A.copy(b).sub(o.p).addScaledVector(o.p, -b.dot(o.p));
            if (_a4A.lengthSq() > 1e-9) o.h.copy(_a4A.normalize());
            o.v = rnd(0.02, 0.034);
            o.t = Math.min(1.6, Sphere.distance(b, o.p) / o.v);
          } else o.t = 1;
        }
      }
      if (o.v) {
        _a4A
          .copy(o.p)
          .addScaledVector(o.h, o.v * dt)
          .normalize();
        if (a4Pre(_a4A)) {
          o.p.copy(_a4A);
          o.h.addScaledVector(o.p, -o.h.dot(o.p)).normalize();
        } else {
          o.v = 0;
          o.t = 0.4;
        }
      }
    }
    for (const o of this.vus('O')) {
      o.a += dt * 0.42;
      o.t -= dt;
      const nu = Horloge.faitNuit(o.c) || Math.abs(o.c.dot(directionDuSoleil)) < 0.22 ? 1 : 0;
      o.k += (nu - o.k) * Math.min(1, dt * 0.5);
      Sphere.decaler(o.c, o.r * (1 + 0.25 * Math.sin(o.a * 1.7)), o.a, _a4A);
      _a4B.copy(_a4A).sub(o.p);
      _a4B.addScaledVector(_a4A, -_a4B.dot(_a4A));
      if (_a4B.lengthSq() > 1e-10) {
        _a4B.normalize();
        o.h.lerp(_a4B, Math.min(1, dt * 3));
        o.h.addScaledVector(_a4A, -o.h.dot(_a4A)).normalize();
      }
      o.p.copy(_a4A);
      if (o.pi > 0) o.pi = Math.max(0, o.pi - dt / 2.6);
      else if (o.t <= 0 && nu) {
        o.t = rnd(9, 20);
        o.pi = 1;
        const v = Sphere.plusProche(VM, o.p, 0.07, () => true);
        if (v) {
          v.v = 0.05;
          v.t = 1.2;
        }
        a4Vu('a4chouettes', o.p);
      }
    }
  }

  dessiner(rdt, now) {
    const T = [a4Pl, a4Pr, a4Co, a4Mu, a4Ch, ...a4Ca];
    for (const m of T) m.count = 0;
    const k = this.k;
    if (!k || !enContemplation() || relief.play || positionDeVue.d > 26 || plongee.k > 0.5) return;
    const vc = contemplation.vc,
      an = ecosysteme.si + ecosysteme.f,
      see = p => p.dot(vc) > 0.6 && !Regard.estCache(p);
    if (k === 'papillons') {
      const s = Sphere.adoucir(0.35, 0.8, an) * (1 - Sphere.adoucir(1.8, 2.3, an));
      if (s > 0.02) {
        let n = 0;
        for (const o of this.vus('P')) {
          const jo = clamp(o.c.dot(directionDuSoleil) * 5 + 0.4, 0, 1) * (Planete.pleut(o.c) ? 0 : 1);
          if (!see(o.c)) continue;
          o.x += o.v * rdt * (o.po > 0 ? 0 : 1);
          if (o.x > 0.17) o.x = -0.17;
          if (o.po > 0) o.po -= rdt;
          else if (Math.random() < rdt * 0.06) o.po = rnd(2, 5);
          const D = Planete.estPolaire(o.c) ? null : _a4B.set(-o.c.y * o.c.x, 1 - o.c.y * o.c.y, -o.c.y * o.c.z).normalize();
          if (!D) continue;
          const e = Math.min(1, (0.17 - Math.abs(o.x)) * 14) * s,
            w = o.z + 0.016 * Math.sin(now * 0.9 + o.f) + 0.006 * Math.sin(now * 3.1 + o.f * 2);
          _a4A.crossVectors(o.c, D);
          const p = _vu3.copy(o.c).addScaledVector(D, o.x).addScaledVector(_a4A, w).normalize();
          const pose = o.po > 0 || jo < 0.3,
            y = pose ? 0.05 : o.h + 0.05 * Math.sin(now * 2.3 + o.f),
            hd = _vu2.copy(D).addScaledVector(p, -D.dot(p)).normalize();
          Dessin.repereEn(p, hd, Planete.rayonDuSol(p) + y, 1.5 * e, pose ? 0 : -0.2, 0.2 * Math.sin(now * 1.3 + o.f));
          _a4M.copy(_zM);
          const b = pose ? 1.1 + 0.25 * Math.sin(now * 1.4 + o.f) : 0.25 + 0.95 * Math.sin(now * 15 + o.f);
          Dessin.attacher(_a4N, _a4M, 0, 0, 0, 0, 0, b);
          Dessin.ajouter(a4Pl, _a4N);
          Dessin.attacher(_a4N, _a4M, 0, 0, 0, 0, 0, -b);
          Dessin.ajouter(a4Pr, _a4N);
          n++;
        }
        if (n > 10) a4Vu('a4papillons', this.estPres());
      }
    } else if (k === 'coquelicots') {
      const s = Sphere.adoucir(0.55, 1.05, an) * (1 - Sphere.adoucir(1.85, 2.2, an));
      if (s > 0.02) {
        let n = 0;
        for (const o of this.vus('F')) {
          if (!see(o.p)) continue;
          const q = clamp(s * 1.5 - o.d * 0.5, 0, 1);
          if (!q) continue;
          Dessin.repereEn(
            o.p,
            o.h,
            Planete.rayonDuSol(o.p),
            1.45 * o.s * q,
            0.09 * leVent * Math.sin(now * 1.8 + o.f),
            0.07 * leVent * Math.sin(now * 1.3 + o.f)
          );
          Dessin.ajouter(a4Co, _zM, _a4K.set(o.c));
          n++;
        }
        if (n > 40) a4Vu('a4coquelicots', this.estPres());
      }
    }
    if (positionDeVue.d < 19)
      for (const o of this.vus('M'))
        if (see(o.p)) {
          Dessin.repereEn(
            o.p,
            o.h,
            Planete.rayonDuSol(o.p),
            1.5,
            o.v ? 0.1 * Math.sin(now * 24 + o.f) : -0.12 * Math.max(0, Math.sin(now * 0.8 + o.f)),
            0,
            o.v ? 0.1 * Math.sin(now * 20 + o.f) : 0
          );
          Dessin.ajouter(a4Mu, _zM);
          if (k === 'mulots') a4Vu('a4mulots', o.p);
        }
    for (const o of this.vus('O'))
      if (o.k > 0.03 && see(o.p)) {
        const u = o.pi > 0 ? Math.sin(Math.PI * o.pi) : 0,
          y = 0.62 - 0.52 * u;
        Dessin.repereEn(
          o.p,
          o.h,
          Planete.rayonDuSol(o.p) + y,
          1.55 * o.k,
          0.55 * Math.cos(Math.PI * o.pi) * (o.pi > 0 ? -1 : 0),
          0.28 * Math.sin(now * 0.8 + o.f) * (1 - u)
        );
        _a4M.copy(_zM);
        Dessin.ajouter(a4Ch, _a4M);
        const b = u > 0.4 ? -0.75 : 0.12 + 0.42 * Math.sin(now * 4.4 + o.f) * (Math.sin(now * 0.5 + o.f) > -0.2 ? 1 : 0.15);
        a4Ca.forEach((g, i) => {
          Dessin.attacher(_a4N, _a4M, 0, 0.008, 0.012, 0, 0, (i ? -1 : 1) * b);
          Dessin.ajouter(g, _a4N);
        });
      }
  }

  raconter(L) {
    const k = this.k;
    if (!k || relief.play) return;
    const an = ecosysteme.si + ecosysteme.f;
    if (k === 'papillons' && an > 0.5 && an < 2.1)
      for (const { p } of this.C)
        L.push({ k: 'bf', p, t: 'Des belles-dames, en route vers le nord. Leurs petits feront le chemin du retour' });
    if (k === 'coquelicots' && an > 0.7 && an < 2)
      for (const { p } of this.C) L.push({ k: 'flowers', p, t: 'Un champ de coquelicots. Il n’y était pas l’an dernier' });
    if (positionDeVue.d < 17)
      for (const o of this.vus('M'))
        L.push({ k: 'vole', p: o.p, o, t: o.v ? 'Un mulot file entre deux brins' : 'Un mulot grignote, une oreille sur chaque danger' });
    for (const o of this.vus('O'))
      if (o.k > 0.4) L.push({ k: 'owl', p: o.p, o, t: 'Une chouette effraie. On ne l’entend pas : c’est son secret' });
  }

  /* quatorze prés, les mêmes toute l'année */
  pousser() {
    const k = this.k,
      C = this.C;
    for (let n = 0; n < 8 && C.length < 14 && this.ess < 1600; n++) {
      this.ess++;
      const g = pick(herbes),
        q = g && Sphere.decaler(g.p, rnd(0, 0.05), rnd(0, TAU), new V3());
      if (
        !q ||
        !a4Pre(q) ||
        Planete.altitude(q) > 0.1 ||
        !['herbe', 'foret', 'savane'].includes(Planete.pays(q)) ||
        Planete.paysDuSousSol(q) === 'rouge' ||
        C.some(c => Sphere.distance(c.p, q) < 0.16)
      )
        continue;
      let ok = 0;
      for (let i = 0; i < 8; i++) if (a4Pre(Sphere.decaler(q, 0.055, i * 0.785, _gsA))) ok++;
      if (ok < 6 || arbres.filter(t => !t.dead && Sphere.distance(t.p, q) < 0.05).length > 4) continue;
      const c = { p: q, F: [], M: [], O: [], P: [] };
      if (k === 'coquelicots')
        for (let i = 0; i < 260 && c.F.length < 95; i++) {
          const o = Sphere.decaler(q, 0.078 * Math.pow(Math.random(), 0.6), rnd(0, TAU), new V3());
          if (a4Pre(o) && !arbres.some(t => !t.dead && Sphere.distance(t.p, o) < 0.012))
            c.F.push({
              p: o,
              h: Sphere.capAuHasard(o),
              s: rnd(0.8, 1.35),
              f: rnd(0, 9),
              d: Math.random(),
              c: Math.random() < 0.9 ? pick(['#e2382c', '#ee4a34', '#d42f2a']) : '#ff9a6a'
            });
        }
      if (k === 'mulots' || k === 'chouettes')
        for (let i = 0; i < (k === 'mulots' ? 5 : 2); i++) {
          const o = Sphere.decaler(q, rnd(0.005, 0.04), rnd(0, TAU), new V3());
          if (a4Pre(o)) c.M.push({ c: q, p: o, h: Sphere.capAuHasard(o), t: rnd(0, 2), v: 0, f: rnd(0, 9) });
        }
      if (k === 'chouettes')
        c.O.push({
          a: rnd(0, 6),
          c: q,
          r: rnd(0.07, 0.1),
          p: q.clone(),
          h: Sphere.capAuHasard(q),
          f: rnd(0, 9),
          pi: 0,
          t: rnd(5, 12),
          k: 0
        });
      if (k === 'papillons')
        for (let i = 0; i < 26; i++)
          c.P.push({ c: q, x: rnd(-0.16, 0.16), z: rnd(-0.06, 0.06), v: rnd(0.007, 0.013), f: rnd(0, 9), h: rnd(0.05, 0.34), po: 0 });
      C.push(c);
    }
  }

  vus(L) {
    const o = [];
    if (this.k) for (const c of this.C) if (c.p.dot(contemplation.vc) > 0.82) for (const x of c[L]) o.push(x);
    return o;
  }

  estPres() {
    let b = null,
      d = 0.9;
    for (const c of this.C) {
      const x = c.p.dot(contemplation.vc);
      if (x > d) {
        d = x;
        b = c.p;
      }
    }
    return b;
  }
}
const anneesDifferentes = new AnneesDifferentes();
const _a4M = new THREE.Matrix4(),
  _a4N = new THREE.Matrix4(),
  _a4K = new THREE.Color(),
  _a4A = new V3(),
  _a4B = new V3(),
  A4Q = SUR_TELEPHONE ? { pa: 60, co: 200, mu: 12 } : { pa: 110, co: 340, mu: 18 };
const A4T = {
  papillons: ['🦋', 'L’année aux papillons', 'Ils viennent du sud, par milliers. Les prés n’ont jamais eu tant de visites'],
  coquelicots: ['🌺', 'L’année aux coquelicots', 'Les fleurs visitées l’an dernier ont semé partout'],
  mulots: ['🐭', 'L’année aux mulots', 'Tant de graines, l’été dernier : l’herbe est pleine de petites pattes'],
  chouettes: ['🦉', 'L’année aux chouettes', 'Elles ont appris qu’il y avait des mulots ici']
};
/* quatre années qui se suivent, puis deux ou trois tranquilles */
function a4Quoi(an) {
  if (!memoireDePlanete.m) return null;
  const i = (an + (memoireDePlanete.m.seed % 7)) % 7;
  return ['papillons', 'coquelicots', 'mulots', 'chouettes'][i] || null;
}
const a4Aile = k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.03, 8, 5), '#e8852f', Forme.place(k * 0.026, 0, 0.006, 1.1, 0.06, 0.85)],
        [Forme.sphere(0.022, 7, 5), '#f0a04a', Forme.place(k * 0.02, 0, -0.018, 1, 0.06, 0.85)],
        [Forme.sphere(0.012, 6, 4), '#2a2228', Forme.place(k * 0.05, 0.001, 0.016, 0.9, 0.07, 0.8)],
        [Forme.sphere(0.004, 5, 4), '#ffffff', Forme.place(k * 0.05, 0.003, 0.02)]
      ]),
      A4Q.pa
    ),
  a4Pl = a4Aile(1),
  a4Pr = a4Aile(-1),
  a4Co = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.0022, 0.1, 4), '#6a9a48', Forme.place(0, 0.05, 0)],
      [Forme.sphere(0.021, 8, 6), '#ffffff', Forme.place(0, 0.108, 0, 1.1, 0.62, 1.1)],
      [Forme.sphere(0.0075, 6, 5), '#2a2228', Forme.place(0, 0.118, 0)],
      [Forme.sphere(0.013, 6, 4), '#7aa850', Forme.place(0.01, 0.02, 0, 1.4, 0.25, 0.5, 0, 0.4)]
    ]),
    A4Q.co
  ),
  a4Mu = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.024, 9, 7), '#a5754c', Forme.place(0, 0.02, 0, 0.85, 0.85, 1.35)],
      [Forme.sphere(0.016, 8, 6), '#b18058', Forme.place(0, 0.024, 0.032, 0.9, 0.9, 1.1)],
      [Forme.sphere(0.0085, 7, 5), '#d9a58a', Forme.place(0.011, 0.038, 0.026, 1, 1, 0.35)],
      [Forme.sphere(0.0085, 7, 5), '#d9a58a', Forme.place(-0.011, 0.038, 0.026, 1, 1, 0.35)],
      [Forme.sphere(0.0028, 5, 4), '#17131a', Forme.place(0.009, 0.028, 0.043)],
      [Forme.sphere(0.0028, 5, 4), '#17131a', Forme.place(-0.009, 0.028, 0.043)],
      [Forme.cylindre(0.0012, 0.0026, 0.06, 4), '#c99a80', Forme.place(0, 0.016, -0.055, 1, 1, 1, Math.PI / 2 - 0.15)]
    ]),
    A4Q.mu,
    0.003
  );
const a4Ch = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 10, 8), '#e9c98f', Forme.place(0, 0, 0, 0.85, 0.8, 1.5)],
      [Forme.sphere(0.046, 10, 8), '#fffaf0', Forme.place(0, -0.01, 0.006, 0.82, 0.78, 1.4)],
      [Forme.sphere(0.042, 10, 8), '#e9c98f', Forme.place(0, 0.012, 0.068, 1, 1, 0.85)],
      [Forme.sphere(0.036, 10, 8), '#fffaf0', Forme.place(0, 0.012, 0.082, 1, 1.05, 0.6)],
      [Forme.sphere(0.0062, 6, 5), '#17131a', Forme.place(0.014, 0.016, 0.104)],
      [Forme.sphere(0.0062, 6, 5), '#17131a', Forme.place(-0.014, 0.016, 0.104)],
      [Forme.cone(0.004, 0.012, 5), '#d8a8a0', Forme.place(0, 0.002, 0.106, 1, 1, 1, 1.9)],
      [Forme.boite(0.05, 0.008, 0.05), '#e2c08a', Forme.place(0, 0.002, -0.085)]
    ]),
    3,
    0.005
  ),
  a4Ca = [1, -1].map(k =>
    Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.07, 9, 5), '#ecd2a0', Forme.place(k * 0.075, 0, 0.004, 1.15, 0.1, 0.62)],
        [Forme.sphere(0.06, 8, 5), '#dcb87c', Forme.place(k * 0.175, 0, -0.012, 1.2, 0.08, 0.55, 0, k * 0.22)],
        [Forme.sphere(0.05, 8, 4), '#fff6e4', Forme.place(k * 0.1, -0.006, -0.004, 1.8, 0.06, 0.5)]
      ]),
      3,
      0.004
    )
  );
const a4Pre = q =>
  Planete.altitude(q) > NIVEAU_DES_TERRES + 0.006 &&
  !Planete.estPolaire(q) &&
  Planete.altitude(q) < 0.12 &&
  !Planete.estMouille(q, 0.01) &&
  !Planete.estDesert(q) &&
  !Planete.estEnneige(q) &&
  Planete.pays(q) !== 'jungle';

function a4Vu(k, p) {
  if (!p || p.dot(contemplation.vc) < 0.95 || caracteres.vus[k] > caracteres.t - 150) return;
  caracteres.vus[k] = caracteres.t;
  contemplation.evenement(k, p);
  Carnet.remarquer(k, p);
}
anneesDifferentes.brancher();
