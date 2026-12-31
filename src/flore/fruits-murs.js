/* ================= v351 : les fruits mûrissent, tombent, et l'on vient =================
   Des pommiers et des poiriers que personne n'a plantés. Un matin d'avril ils sont blancs ; puis de petites billes vertes que nul ne remarque.
   En septembre elles rougissent, une se détache, rebondit, roule un peu. Le sanglier l'a entendue de loin. Ce qui reste est pour les guêpes, et pour l'arbre d'après. */
class FruitsMurs extends Systeme {
  L = [];
  t = 4;
  tv = 5;
  st = { arbres: 0, tombes: 0, manges: 0, visites: 0 };

  constructor() {
    super('FMU');
  }

  recommencer() {
    this.L = [];
    this.t = 4;
    this.tv = 5;
    for (const k in this.st) this.st[k] = 0;
  }

  choisir() {
    const B = arbres
      .filter(
        t =>
          !t.dead && !t.sap && t.amt >= 1.8 && !t.fru && ArbreParArbre.port(t) !== 1 && humeurDuClimat(t) < 0.4 && convientAuPaturage(t.p)
      )
      .sort((a, b) => ArbreParArbre.hasard(b, 6) - ArbreParArbre.hasard(a, 6));
    /* d'abord là où quelqu'un passe : un verger sans visiteurs ne nourrit personne */
    const M = [...betes.flock, ...contemplation.walkers.filter(e => e.kind === 'deer'), ...betesDesPays.boars, ...betes.foxes],
      visite = new Set(B.filter(t => Sphere.plusProcheParmi(M, t.p, 0.22)));
    B.sort((a, b) => visite.has(b) - visite.has(a));
    for (const t of B) {
      if (this.L.length >= FMN) break;
      if (this.L.some(o => Sphere.distance(o.t.p, t.p) < 0.3)) continue;
      t.fru = 1;
      const g = n => ArbreParArbre.hasard(t, n + 7);
      this.L.push({ t, k: g(1) < 0.65 ? 0 : 1, an: -1, G: [], F: [] });
    }
    this.st.arbres = this.L.length;
  }

  /* où pend chaque fruit : sous les boules du feuillage, et à la place que leur donne le port de l'arbre */
  garnir(o) {
    const p = ArbreParArbre.port(o.t),
      h = n => ArbreParArbre.hasard(o.t, n);
    o.G = Array.from({ length: FMF }, (_, i) => {
      const b4 = i % 4,
        [x, y, z, r] = JDB[b4],
        a = i * 2.4 + h(9) * 6,
        b = -0.55 + 0.85 * h(20 + i),
        c = Math.sqrt(1 - b * b);
      const q = ArbreParArbre.deformer(x + Math.cos(a) * c * r * 1.02, y + b * r * 1.02, z + Math.sin(a) * c * r * 1.02, p, b4);
      return { q, d: 2.08 + 0.62 * h(40 + i), st: 0, s: 0.72 + 0.3 * h(60 + i) };
    });
    o.an = ecosysteme.year;
    o.F = Array.from({ length: FMB }, (_, i) => {
      const b4 = (i * 3) % 4,
        [x, y, z, r] = JDB[b4],
        a = i * 2.4 + 1,
        b = -0.35 + 1.1 * ((i * 0.618) % 1),
        c = Math.sqrt(Math.max(0, 1 - b * b));
      return ArbreParArbre.deformer(x + Math.cos(a) * c * r * 1.08, y + b * r * 1.08, z + Math.sin(a) * c * r * 1.08, p, b4);
    });
  }

  vivre(dt) {
    if (relief.play || !vieDesPlantes.on || !foretsEnMarche.pose) return;
    if ((this.t -= dt) <= 0) {
      this.t = 15;
      this.L = this.L.filter(o => !o.t.dead && o.t.amt >= 1 && arbres.includes(o.t));
      this.choisir();
    }
    const s = ecosysteme.si + ecosysteme.f;
    for (const o of this.L) {
      if (o.an !== ecosysteme.year) this.garnir(o);
      if (o.t.p.dot(contemplation.vc) < 0.8) {
        for (const g of o.G) if (g.st === 0 && s > g.d + 0.05) g.st = 3;
        continue;
      }
      for (const g of o.G) this.vieDuFruit(o, g, s, dt);
    }
    if ((this.tv -= dt) <= 0) {
      this.tv = 5;
      if (s > 2 && s < 3) this.inviter();
    }
  }

  vieDuFruit(o, g, s, dt) {
    if (g.st === 0) {
      if (s > g.d || (s > 2 && rafaleEn(o.t.p) > 0.7 && Math.random() < dt * 0.05)) {
        if (s > g.d + 0.12) return void (g.st = 3);
        /* il lâche */
        g.st = 1;
        const S = Dessin.hauteurDuTronc(o.t);
        upright(o.t.p, R * (1 + o.t.h), S, S, S, o.t.r);
        _fmP.set(...g.q).applyMatrix4(m4);
        g.p = _fmP.clone().normalize();
        g.y = _fmP.length() - Planete.rayonDuSol(g.p);
        g.v = 0;
        g.n = 0;
        g.a = rnd(0, TAU);
        g.h = Sphere.capAuHasard(g.p);
        this.st.tombes++;
      }
    } else if (g.st === 1) {
      g.v -= 2.6 * dt;
      g.y += g.v * dt;
      if (g.y <= 0) {
        g.y = 0;
        if (o.t.p.dot(contemplation.vc) > 0.985 && g.n === 0) {
          Sons.bruit('pas', g.p);
          lancerGerbe(0, g.p, ['#c9a86a', '#a4602f'], 3, 0.4, 0.3, 0.6, 0.014, 1.5);
        }
        g.v = g.n < 2 ? -g.v * 0.38 : 0;
        if (++g.n > 2) {
          g.st = 2;
          g.ro = 1;
          g.tg = 0;
        }
      }
    } else if (g.st === 2) {
      g.tg += dt;
      if (g.ro > 0) {
        /* le peu de pente qu'il y a, il la prend */
        g.ro -= dt * 0.7;
        const q = Sphere.decaler(g.p, 0.004, g.a, _fmP),
          bas = Planete.altitude(q) <= Planete.altitude(g.p) + 0.0004;
        if (bas && Planete.altitude(q) > NIVEAU_DES_TERRES) {
          g.p.lerp(q, Math.min(1, dt * 2.4 * g.ro)).normalize();
          g.rl = (g.rl || 0) + dt * 9 * g.ro;
        } else g.a += 2;
      }
      if (g.mg || g.tg > 150 || (ecosysteme.si === 3 && g.tg > 40)) {
        g.k = (g.k ?? 1) - dt * (g.mg ? 0.8 : 0.05);
        if (g.k <= 0) g.st = 3;
      }
    }
  }

  aTerre(o) {
    return o.G.filter(g => g.st === 2 && !g.mg && !(g.ro > 0));
  }

  /* on l'a entendue tomber ; on arrive, l'air de rien */
  inviter() {
    for (const o of this.L) {
      if (o.t.p.dot(contemplation.vc) < 0.88) continue;
      const T = this.aTerre(o);
      if (!T.length) continue;
      const pris = new Set(),
        L = [
          ...betesDesPays.boars.map(e => ['boar', e]),
          ...contemplation.walkers.filter(e => e.kind === 'deer').map(e => ['deer', e]),
          ...betes.bears.map(e => ['bear', e]),
          ...betes.flock.map(e => ['sheep', e]),
          ...betes.foxes.map(e => ['fox', e])
        ].filter(
          ([k, e]) => (MOUVEMENTS[k] || MOUVEMENTS_DE_TOUS[k]) && !e.lamb && !e.fa && !e.petit && Sphere.distance(e.p, o.t.p) < 0.34
        );
      if (L.filter(([, e]) => (e.cra || e.cax || {}).k === 'croque').length > 1) continue;
      L.sort((a, b) => Sphere.distance(a[1].p, o.t.p) - Sphere.distance(b[1].p, o.t.p));
      for (const [k, e] of L) {
        if (!Retrouvailles.libre(k, e) || (e.fmu || 0) > heureDuMonde) continue;
        const ok = MOUVEMENTS[k] ? MOUVEMENTS[k].ok(e) : Planete.convientALaCourse,
          g = T.find(g => !pris.has(g) && ok(g.p) && Animal.aPied(e.p, g.p, ok));
        if (!g) continue;
        const c = (MOUVEMENTS[k] ? lancerEnvie : lancerMouvement)(k, e, 'croque', { g, d: 70 });
        if (!c) continue;
        c.d = 70;
        c.g = g;
        c.ar = o;
        c.te = 0;
        c.mg = 0;
        pris.add(g);
        e.fmu = heureDuMonde + 25;
        this.st.visites++;
        break;
      }
    }
  }

  tenir(k, e, c, dt, { aller, tourner, poser, v }) {
    const g = c.g;
    if (!g || (g.st !== 2 && !c.mg)) return false;
    c.te += dt;
    c.ph = 1;
    if (!c.la) {
      poser(c.te < 1 ? -0.25 : 0.55, 0, 0);
      const d = Sphere.distance(e.p, g.p);
      if (d < 0.0125 * (e.sc || 1) + 0.006) {
        c.la = 1;
        c.tm = 0;
      } else if (c.te > 1) aller(g.p, v);
      return c.te < 56;
    }
    c.tm += dt;
    if (c.tm < 1.2) {
      tourner(g.p);
      poser(1.15, 0, 0);
      return true;
    }
    if (!c.mg) {
      c.mg = 1;
      g.mg = 1;
      this.st.manges++;
      if (e.p.dot(contemplation.vc) > 0.98) lancerGerbe(0, g.p, ['#f6e7b0', '#e8d08a'], 4, 0.4, 0.4, 0.6, 0.012, 1.5);
    }
    /* il mâche, la tête haute, le jus au menton ; puis il cherche s'il y en a une autre */
    poser(c.tm < 5 ? 0.12 + 0.06 * Math.sin(c.tm * 9) : 0.9, c.tm < 5 ? 0 : 0.5 * Math.sin(c.tm * 1.3), 0);
    if (c.tm > 6.5) {
      const n = this.aTerre(c.ar)[0];
      if (!n || (c.nb = (c.nb || 0) + 1) > 2) return false;
      c.g = n;
      c.la = c.mg = 0;
      c.te = 1;
    }
    return true;
  }

  relire(L) {
    for (const o of L) {
      const c = o.o && (o.o.cra || o.o.cax);
      if (c && c.k === 'croque')
        o.t = c.mg ? (c.ar.k ? 'Une poire. Il y en a plein le menton' : 'Croque une pomme, les yeux mi-clos') : 'A entendu un fruit tomber';
    }
  }

  raconter(L) {
    if (positionDeVue.d > 18) return;
    const s = ecosysteme.si + ecosysteme.f;
    for (const o of this.L) {
      if (o.t.p.dot(contemplation.vc) < 0.95) continue;
      const n = o.k ? 'poirier' : 'pommier',
        terre = o.G.some(g => g.st === 2),
        reste = o.G.some(g => g.st === 0);
      L.push({
        k: 'arbre',
        p: o.t.p,
        o,
        w: s > 0.3 && s < 0.9 ? 4 : s > 1.9 && s < 2.8 ? 4 : 1,
        t:
          s > 0.3 && s < 0.85
            ? `Un ${n} sauvage, tout en fleurs`
            : s < 0.3 || s >= 3
              ? `Un ${n} sauvage. Personne ne l’a planté`
              : s < 1.8
                ? 'De petits fruits verts. Il faut attendre'
                : reste && terre
                  ? 'Une tombe, une autre se retient. Qui viendra ?'
                  : reste
                    ? `Un ${n}, et ses fruits qui rougissent`
                    : 'Tout est tombé, tout a été mangé, ou presque'
      });
    }
  }

  dessiner(rdt, now) {
    for (const m of fmAll) m.count = 0;
    if (relief.play || Dessin.auLoin(21)) return;
    const s = ecosysteme.si + ecosysteme.f,
      fl = Sphere.adoucir(0.3, 0.42, s) * (1 - Sphere.adoucir(0.72, 0.9, s)),
      gr = Sphere.adoucir(0.85, 1.85, s),
      mu = Sphere.adoucir(1.7, 2.1, s);
    for (const o of this.L) {
      const t = o.t;
      if (o.an < 0 || t.p.dot(contemplation.vc) < 0.82 || Regard.estCache(t.p)) continue;
      const S = Dessin.hauteurDuTronc(t);
      upright(t.p, R * (1 + t.h), S, S, S, t.r);
      _fmM.copy(m4).multiply(_fmN.makeRotationZ(0.03 * leVent * Math.sin(now * 1.3 + t.r * 5)));
      if (fl > 0.02)
        for (const [i, q] of o.F.entries()) {
          const k = Sphere.adoucir(0, 0.5, fl * 1.5 - 0.5 * ((i * 0.37) % 1));
          if (k < 0.03) continue;
          _fmN
            .copy(_fmM)
            .multiply(_fmO.makeTranslation(...q))
            .scale(_zS.setScalar(1.7 * k));
          Dessin.ajouter(fmF, _fmN, _souK.set(o.k ? '#ffffff' : i % 2 ? '#ffe3ec' : '#fff6f4'));
        }
      if (gr <= 0.02 || s >= 3.4) continue;
      for (const [i, g] of o.G.entries()) {
        if (g.st === 3) continue;
        _souK.set('#9fc455').lerp(_fmC.set(o.k ? '#e2c23c' : i % 3 ? '#cf3b2a' : '#e89a34'), mu);
        if (g.st === 0) {
          _fmN
            .copy(_fmM)
            .multiply(_fmO.makeTranslation(...g.q))
            .scale(_zS.setScalar(g.s * (0.25 + 0.75 * gr)));
          Dessin.ajouter(o.k ? fmP : fmM, _fmN, _souK);
        } else {
          const vieux = clamp((g.tg || 0) / 130, 0, 1);
          _souK.lerp(_fmC.set('#6b4426'), vieux * 0.85);
          Dessin.repereEn(
            g.p,
            g.h,
            Planete.rayonDuSol(g.p) + g.y + 0.014 * S * g.s * (1 - 0.3 * vieux),
            S * g.s * (g.k ?? 1),
            g.st === 2 ? 1.2 + (g.rl || 0) : 0,
            0,
            0,
            1 - 0.25 * vieux
          );
          Dessin.ajouter(o.k ? fmP : fmM, _zM, _souK);
          if (vieux > 0.25 && ecosysteme.si === 2 && !Horloge.faitNuit(g.p) && positionDeVue.d < 15 && i % 2 === 0) this.guepe(g, i, now);
        }
      }
    }
    for (const m of fmAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  guepe(g, i, now) {
    const a = now * 2.1 + i,
      pose = Math.sin(now * 0.5 + i * 2) > 0.2,
      r = pose ? 0.0012 : 0.0035 + 0.0015 * Math.sin(now * 3 + i);
    Sphere.decaler(g.p, r, pose ? i : a, _fmP);
    _fmH.copy(g.p).sub(_fmP).addScaledVector(_fmP, -_fmP.dot(_fmH));
    Dessin.repereEn(_fmP, g.h, Planete.rayonDuSol(_fmP) + (pose ? 0.03 : 0.045 + 0.01 * Math.sin(now * 5 + i)), 1, pose ? 0.4 : 0, 0, a);
    Dessin.ajouter(fmG, _zM);
  }
}
const fruitsMurs = new FruitsMurs();
Object.assign(CAD_, { croque: 70 });
Object.assign(CXD, { croque: 70 });
Object.assign(CADIT, { croque: 'a trouvé un fruit' });
const FMN = SUR_TELEPHONE ? 6 : 8,
  FMF = 11,
  FMB = SUR_TELEPHONE ? 22 : 30,
  _fmP = new V3(),
  _fmH = new V3(),
  _fmM = new THREE.Matrix4(),
  _fmN = new THREE.Matrix4(),
  _fmO = new THREE.Matrix4(),
  _fmC = new THREE.Color();
const fmM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.02, 9, 7), '#ffffff', Forme.place(0, 0, 0, 1, 0.92, 1)],
      [Forme.cylindre(0.0016, 0.0016, 0.014, 4), '#5a3c20', Forme.place(0.001, 0.021, 0, 1, 1, 1, 0.2, 0, 0)],
      [Forme.sphere(0.006, 5, 4), '#6fae3e', Forme.place(0.007, 0.025, 0, 1.3, 0.25, 0.7, 0, 0, 0.4)]
    ]),
    FMN * FMF,
    0.004
  ),
  fmP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 9, 7), '#ffffff', Forme.place(0, -0.005, 0)],
      [Forme.sphere(0.0115, 8, 6), '#ffffff', Forme.place(0, 0.012, 0, 1, 1.25, 1)],
      [Forme.cylindre(0.0015, 0.0015, 0.014, 4), '#5a3c20', Forme.place(0.001, 0.031, 0, 1, 1, 1, 0.25, 0, 0)]
    ]),
    FMN * FMF,
    0.004
  ),
  fmF = Forme.enNombre(
    Forme.assembler(
      [0, 1, 2].flatMap(j => {
        const x = 0.026 * Math.cos(j * 2.1),
          z = 0.026 * Math.sin(j * 2.1),
          y = 0.012 * (j - 1);
        return [
          ...[0, 1, 2, 3, 4].map(i => [
            Forme.sphere(0.0115, 6, 4),
            '#ffffff',
            Forme.place(x + 0.011 * Math.cos(i * 1.257), y, z + 0.011 * Math.sin(i * 1.257), 1, 0.45, 1)
          ]),
          [Forme.sphere(0.0055, 5, 4), '#f0c94a', Forme.place(x, y + 0.004, z)]
        ];
      })
    ),
    FMN * FMB
  ),
  fmG = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.003956, 8, 5), '#f2c230', Forme.place(0, 0, -0.00387, 0.9, 0.88, 1.45)],
      ...[-0.0025, -0.0062, -0.0095].map((z, i) => [
        Forme.sphere(0.003956, 8, 4),
        '#231a12',
        Forme.place(0, 0, z * 0.86, [0.94, 0.94, 0.68][i], [0.92, 0.92, 0.66][i], 0.2)
      ]),
      [Forme.sphere(0.003354, 7, 5), '#f2c230', Forme.place(0, 0.000344, 0.001892)],
      [Forme.sphere(0.002666, 7, 5), '#231a12', Forme.place(0, 0.000172, 0.005676)],
      ...Modelage.antennes(0.00086, 0.00172, 0.007568, 0.00387, 0.000258, '#231a12'),
      ...Modelage.ailettes(0.00903, 0.003784, 0.00086, 0.003096, 0.001892, '#f4f6ff', 1.15)
    ]),
    FMN * 6
  ),
  fmAll = [fmM, fmP, fmF, fmG];
Z2M.push(fmF, fmG);
fruitsMurs.brancher();
