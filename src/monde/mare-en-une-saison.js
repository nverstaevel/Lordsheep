/* ================= v348 : la mare en une saison =================
   En mars, des paquets d'œufs clairs, chacun avec son point noir. Puis des virgules qui frétillent, en nuage ; des pattes derrière, des pattes devant, une queue qui s'en va.
   En juin, des grenouilles pas plus grosses qu'un ongle quittent l'eau toutes ensemble, un jour de pluie. Et un matin, une bête du fond grimpe au roseau, se fend le dos, et s'envole. */
class MareEnUneSaison extends Systeme {
  L = [];
  ok = 0;
  t = 2;
  st = { mares: 0, sorties: 0, mues: 0, envols: 0 };

  constructor() {
    super('MUS');
  }

  recommencer() {
    this.L = [];
    this.ok = 0;
    this.t = 2;
    for (const k in this.st) this.st[k] = 0;
  }

  /* une mare par famille de grenouilles : une anse peu profonde, et le roseau le plus proche */
  poser() {
    this.ok = 1;
    for (const f of betes.frogs) {
      const c = f.home;
      if (!c || this.L.length >= 5 || this.L.some(o => Sphere.distance(o.c, c) < 0.12)) continue;
      const p = Sphere.autourDe(c, 0.07, q => Planete.altitude(q) < -0.017 && Planete.altitude(q) > -0.05, 40);
      if (!p) continue;
      const bord = Sphere.autourDe(p, 0.07, q => Planete.altitude(q) > 0.004 && Planete.altitude(q) < 0.03, 40);
      let r = null,
        a = 0.09;
      for (const x of sousBois.R) {
        const d = Sphere.distance(x.p, p);
        if (d < a) {
          a = d;
          r = x;
        }
      }
      this.L.push({
        c,
        p,
        bord,
        r,
        h: Sphere.capAuHasard(p),
        i: this.L.length,
        T: Array.from({ length: MUSN }, (_, i) => ({ a: i * 2.4, r: 0.004 + 0.013 * Math.sqrt((i + 0.5) / MUSN), ph: rnd(0, 9), k: 0 })),
        G: [],
        n: null,
        pe: 0
      });
    }
    this.st.mares = this.L.length;
  }

  /* l'âge des petits : 0 la ponte, 1 l'éclosion, 2 les pattes de derrière, 3 le départ */
  static age() {
    const s = ecosysteme.si + ecosysteme.f;
    return s < 0.12 || s > 1.75 ? -1 : s < 0.4 ? (s - 0.12) / 0.28 : s < 1 ? 1 + (s - 0.4) / 0.6 : 2 + Math.min(1, (s - 1) / 0.5);
  }

  vivre(dt) {
    if (relief.play) return;
    if (!this.ok) {
      if ((this.t -= dt) <= 0) this.poser();
      return;
    }
    const a = MareEnUneSaison.age();
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.95) continue;
      o.pe = Math.max(0, o.pe - dt);
      this.partir(o, a, dt);
      this.nymphe(o, dt);
    }
  }

  /* la pluie les décide, tous le même jour */
  partir(o, a, dt) {
    if (a >= 2.7 && o.bord && o.an !== ecosysteme.year && (Planete.pleut(o.p) || a >= 2.98)) {
      o.an = ecosysteme.year;
      this.st.sorties++;
      for (let i = 0; i < 9; i++) {
        const p = Sphere.decaler(o.p, 0.006, i * 0.7, new V3());
        o.G.push({
          p,
          h: Sphere.capAuHasard(p),
          b: Sphere.decaler(o.bord, rnd(0.01, 0.05), rnd(0, TAU), new V3()),
          s: rnd(0, 6),
          y: 0,
          sa: 0,
          k: 1
        });
      }
    }
    for (const g of o.G) {
      if (g.sa > 0) {
        g.sa -= dt;
        const d = Sphere.distance(g.p, g.b);
        g.p.addScaledVector(_muA.copy(g.b).sub(g.p).normalize(), Math.min(d, 0.012 * dt)).normalize();
        g.y = 0.02 * Math.sin(Math.PI * clamp(g.sa / 0.35, 0, 1));
        if (d < 0.002) g.la = 1;
      } else if (g.la) g.k -= dt / 12;
      else if ((g.s -= dt) <= 0) {
        g.s = rnd(0.6, 2.6);
        g.sa = 0.35;
        Animal.orienter(g, g.b, 1);
      }
    }
    if (o.G.length) o.G = o.G.filter(g => g.k > 0);
  }

  /* la larve de libellule : l'aube, un roseau, une heure pour changer de vie */
  nymphe(o, dt) {
    const n = o.n;
    if (!n) {
      const el = o.p.dot(directionDuSoleil);
      if (
        o.r &&
        o.ny !== ecosysteme.year &&
        ecosysteme.si === (o.i % 2 ? 1 : 0) &&
        ecosysteme.f > 0.3 &&
        el > -0.05 &&
        el < 0.5 &&
        !Planete.pleut(o.p)
      ) {
        o.ny = ecosysteme.year;
        o.n = { t: 0, et: 'monte' };
      }
      return;
    }
    n.t += dt;
    if (n.et === 'monte' && n.t > 14) {
      n.et = 'fend';
      n.t = 0;
      this.st.mues++;
    } else if (n.et === 'fend' && n.t > 16) {
      n.et = 'seche';
      n.t = 0;
    } else if (n.et === 'seche' && n.t > 20) {
      n.et = 'vide';
      n.t = 0;
      this.st.envols++;
      if (sousBois.D.length < 14)
        sousBois.D.push(
          new Libellule({
            p: o.r.p.clone(),
            head: Sphere.capAuHasard(o.r.p),
            c: o.r.c,
            st: 'vole',
            t: rnd(1, 3),
            a: 0.2,
            ta: 0.4,
            tg: null,
            ph: rnd(0, 9),
            gone: 0
          })
        );
    } else if (n.et === 'vide' && n.t > 90) o.n = null;
  }

  toucher(p) {
    for (const o of this.L) if (Sphere.distance(o.p, p) < 0.03) o.pe = 4;
  }

  dessiner(rdt, now) {
    for (const m of muAll) m.count = 0;
    if (!this.ok || relief.play || positionDeVue.d > 18) return;
    const a = MareEnUneSaison.age();
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.9) continue;
      const gel = Planete.estGelee(o.p);
      if (a >= 0 && a < 1.15 && !gel) this.oeufs(o, a, now);
      if (a > 0.85 && a < 3 && !gel && !(o.an === ecosysteme.year)) this.tetards(o, a, rdt, now);
      for (const g of o.G) {
        Dessin.repereEn(g.p, g.h, Math.max(R, Planete.rayonDuSol(g.p)) + g.y, 0.9 * Math.min(1, g.k * 2), g.sa > 0 ? -0.35 : 0);
        Dessin.ajouter(muGre, _zM);
      }
      if (o.n) this.surLeRoseau(o, now);
    }
    for (const m of muAll) m.instanceMatrix.needsUpdate = true;
  }

  oeufs(o, a, now) {
    const s = Math.min(1, a * 5) * (1 - Sphere.adoucir(0.95, 1.15, a));
    for (let i = 0; i < 22; i++) {
      const w = i * 2.4,
        r = (0.0037 * Math.sqrt(i)) / R;
      Sphere.decaler(o.p, r, w, _muA);
      Dessin.repereEn(_muA, o.h, R + 0.023 + 0.0015 * Math.sin(now * 1.2 + i) - 0.0006 * (i % 3), s || 1e-4);
      Dessin.ajouter(muGel, _zM);
      /* le point noir s'allonge, jour après jour */
      _zM.multiply(_muN.makeScale(0.8, 0.8, 0.8 + 1.1 * a));
      Dessin.ajouter(muPoint, _zM);
    }
  }

  tetards(o, a, rdt, now) {
    const g = Math.min(1, (a - 0.85) * 5),
      z = (0.55 + 0.5 * Sphere.adoucir(1, 2.4, a)) * g,
      queue = 1 - 0.75 * Sphere.adoucir(2.35, 3, a),
      fuit = o.pe > 0 ? 1 : 0;
    /* le nuage dérive ; une ombre, et il éclate */
    Sphere.decaler(o.p, 0.005 * Math.sin(now * 0.11 + o.i), now * 0.07, _muB);
    for (const t of o.T) {
      t.k += (fuit - t.k) * Math.min(1, rdt * (fuit ? 7 : 0.6));
      const w = t.a + 0.5 * Math.sin(now * 0.4 + t.ph) + now * 0.05,
        r = t.r * (1 + 0.25 * Math.sin(now * 0.7 + t.ph)) * (1 + 1.1 * t.k);
      Sphere.decaler(_muB, r, w, _muA);
      if (Planete.altitude(_muA) > -0.011) continue;
      const cap = w + 1.6 + 0.8 * Math.sin(now * 0.6 + t.ph * 2) - 1.4 * t.k;
      Dessin.repereEn(_muA, o.h, R + 0.0115, z || 1e-4, 0, 0, cap);
      Dessin.ajouter(muTet, _zM);
      _muM.copy(_zM);
      const b = 0.55 * Math.sin(now * (9 + 9 * t.k) + t.ph);
      Dessin.attacher(_muN, _muM, 0, 0, -0.003, 0, b, 0);
      _muN.scale(_zS.set(1, 1, queue));
      Dessin.ajouter(muQue, _muN);
      if (a > 1.8)
        for (const s of a > 2.35 ? [1, -1, 2, -2] : [1, -1]) {
          const av = Math.abs(s) > 1;
          Dessin.attacher(_muN, _muM, 0.0028 * Math.sign(s), 0, av ? 0.002 : -0.002, 0, Math.sign(s) * (av ? 0.7 : 1.9 + 0.3 * b), 0);
          _muN.scale(_zS.setScalar(av ? 0.6 : 0.8));
          Dessin.ajouter(muPat, _muN);
        }
    }
  }

  surLeRoseau(o, now) {
    const n = o.n,
      r = o.r,
      y = n.et === 'monte' ? 0.02 + 0.1 * Math.min(1, n.t / 12) : 0.12;
    Dessin.repereEn(r.p, r.h, Math.max(Planete.rayonDuSol(r.p), R - 0.02), 1, 0.05 * leVent * Math.sin(now * 1.7 + r.ph), 0);
    _muM.copy(_zM);
    Dessin.attacher(_muN, _muM, 0, y, 0.008, -1.45 + (n.et === 'monte' && n.t < 12 ? 0.08 * Math.sin(now * 6) : 0));
    Dessin.ajouter(muLar, _muN);
    if (n.et === 'fend' || n.et === 'seche') {
      const k = n.et === 'fend' ? n.t / 16 : 1,
        /* elle sort la tête en arrière, se repose, puis se retourne et tire le reste */
        ren = n.et === 'fend' ? 1.1 * Math.sin(Math.PI * Math.min(1, k * 1.15)) : 0,
        d = n.et === 'fend' ? Sphere.adoucir(0.45, 1, k) : Math.min(1, n.t / 12);
      Dessin.attacher(_muN, _muM, 0, y + 0.012 + 0.014 * k, 0.014 + 0.01 * k, -1.45 - ren);
      _muN.scale(_zS.set(1, 1, 0.35 + 0.65 * k));
      Dessin.ajouter(muAdu, _muN);
      if (d > 0.02)
        for (const s of [1, -1]) {
          Dessin.attacher(
            _muL,
            _muN,
            0,
            0.002,
            0.006,
            0,
            0,
            s * (n.et === 'seche' ? 0.1 + 1.1 * (1 - Sphere.adoucir(9, 13, n.t)) + (n.t > 15 ? 0.2 * Math.sin(now * 40) : 0) : 1.2)
          );
          _muL.scale(_zS.set(s * (0.25 + 0.75 * d), 1, 0.5 + 0.5 * d));
          Dessin.ajouter(muAile, _muL);
        }
    }
  }

  raconter(L) {
    const a = MareEnUneSaison.age();
    for (const o of this.L) {
      if (o.n && o.n.et !== 'vide')
        L.push({
          k: 'libellule',
          p: o.r.p,
          o: o.n,
          t:
            o.n.et === 'monte'
              ? 'Une bête du fond grimpe au roseau. Elle a rendez-vous avec l’air'
              : o.n.et === 'fend'
                ? 'Son dos s’est ouvert. Quelqu’un d’autre en sort'
                : 'Une libellule toute neuve, encore molle. Ses ailes boivent le soleil'
        });
      if (a < 0 || Planete.estGelee(o.p) || (o.an === ecosysteme.year && !o.G.length)) continue;
      L.push({
        k: 'grenouille',
        p: o.p,
        o,
        t: o.G.length
          ? 'Elles quittent la mare toutes ensemble, pas plus grosses qu’un ongle'
          : a < 1
            ? 'Des œufs de grenouille. Dans chacun, un point noir qui s’allonge'
            : a < 1.8
              ? 'Des têtards, en nuage. Une ombre, et le nuage éclate'
              : a < 2.35
                ? 'Les pattes de derrière sont venues les premières'
                : 'Quatre pattes, et encore un bout de queue. Bientôt'
      });
    }
  }
}
const mareEnUneSaison = new MareEnUneSaison();
const MUSN = SUR_TELEPHONE ? 16 : 26;
const _muA = new V3(),
  _muB = new V3(),
  _muM = new THREE.Matrix4(),
  _muN = new THREE.Matrix4(),
  _muL = new THREE.Matrix4();
const muGel = Forme.enNombre(
    new THREE.SphereGeometry(0.0034, 8, 6),
    110,
    new THREE.MeshBasicMaterial({ color: '#e6f4ee', transparent: true, opacity: 0.6, depthWrite: false })
  ),
  muPoint = Forme.enNombre(new THREE.SphereGeometry(0.0011, 6, 4), 110, new THREE.MeshBasicMaterial({ color: '#17120f' })),
  muTet = Forme.enNombre(Forme.assembler([[Forme.sphere(0.0036, 8, 5), '#2c2620', Forme.place(0, 0, 0, 0.85, 0.5, 1.15)]]), 5 * MUSN),
  muQue = Forme.enNombre(
    Forme.assembler([[Forme.cone(0.0021, 0.0105, 5), '#4a4036', Forme.place(0, 0, -0.005, 1, 1, 0.5, -Math.PI / 2, 0, 0)]]),
    5 * MUSN
  ),
  muPat = Forme.enNombre(
    Forme.assembler([
      [Forme.boite(0.0009, 0.0006, 0.0045), '#4a4036', Forme.place(0, 0, 0.0025)],
      [Forme.boite(0.0018, 0.0005, 0.0012), '#5a4e40', Forme.place(0, 0, 0.005)]
    ]),
    5 * MUSN * 4
  ),
  muGre = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0046, 8, 6), '#6f9a3c', Forme.place(0, 0.003, 0, 0.95, 0.75, 1.3)],
      [Forme.sphere(0.0013, 5, 4), '#1a1410', Forme.place(0.0026, 0.0058, 0.0036)],
      [Forme.sphere(0.0013, 5, 4), '#1a1410', Forme.place(-0.0026, 0.0058, 0.0036)],
      [Forme.sphere(0.0022, 6, 4), '#5f8a34', Forme.place(0.0042, 0.0018, -0.0028, 0.7, 0.7, 1.4)],
      [Forme.sphere(0.0022, 6, 4), '#5f8a34', Forme.place(-0.0042, 0.0018, -0.0028, 0.7, 0.7, 1.4)]
    ]),
    45
  ),
  muLar = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0058, 7, 5), '#8a7648', Forme.place(0, 0, -0.006, 0.85, 0.6, 2.1)],
      [Forme.sphere(0.005, 7, 5), '#97824f', Forme.place(0, 0.001, 0.009, 1.2, 0.8, 0.9)],
      ...[1, -1].flatMap(s =>
        [0.006, 0, -0.005].map(z => [
          Forme.boite(0.011, 0.0008, 0.0009),
          '#7a6840',
          Forme.place(s * 0.007, -0.003, z, 1, 1, 1, 0, s * 0.4, 0)
        ])
      )
    ]),
    5
  ),
  muAdu = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0036, 7, 5), '#4fb0a0', Forme.place(0, 0, -0.018, 0.6, 0.6, 6)],
      [Forme.sphere(0.0056, 7, 5), '#3f9488', Forme.place(0, 0.001, 0.005, 0.9, 0.95, 1.2)],
      [Forme.sphere(0.0046, 7, 5), '#7ad0c0', Forme.place(0, 0.001, 0.0135, 1.35, 0.9, 0.8)]
    ]),
    5
  ),
  muAile = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.012, 8, 4), '#f2fffb', Forme.place(0.0135, 0, 0.003, 1.15, 0.03, 0.24, 0, 0.1, 0)],
      [Forme.sphere(0.012, 8, 4), '#f2fffb', Forme.place(0.013, 0, -0.004, 1.1, 0.03, 0.28, 0, -0.15, 0)]
    ]),
    10,
    Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })
  ),
  muAll = [muGel, muPoint, muTet, muQue, muPat, muGre, muLar, muAdu, muAile];
muGel.renderOrder = 6;
Z2M.push(...muAll);
mareEnUneSaison.brancher();
