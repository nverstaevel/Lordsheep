/* ================= Les fourmis : la stigmergie ================= 
   Personne ne sait où est la nourriture. Une fourmi chargée rentre en laissant une odeur ; les autres la sentent avec leurs antennes
   et la suivent (choix de Deneubourg : proba ∝ (k + odeur)^n), puis la renforcent à leur tour. L'odeur s'évapore : une piste sans fruit s'efface.
   Les sorties dépendent des retours (Gordon) : plus il rentre de fourmis chargées, plus il en sort. */
class Fourmiliere {
  n = SUR_TELEPHONE ? 24 : 42;
  nests = 3;
  v = 0.013;
  lay = 0.55;
  tau = 32;
  rain = 0.7;
  k = 0.12;
  pow = 2;
  sense = 0.015;
  open = 0.65;
  scouts = 15;
  rec = 0.4;

  /* au seuil du nid, on flaire tout autour avant de choisir sa direction */
  porte(N) {
    let S = 0;
    const o = rnd(0, TAU),
      w = [];
    for (let i = 0; i < 16; i++) {
      const a = o + (i * TAU) / 16;
      let v = 0;
      for (const r of [0.014, 0.021]) {
        const c = z8C(Math.cos(a) * r, Math.sin(a) * r);
        if (c >= 0) v += N.F[c];
      }
      w.push((this.k + v / 2) ** this.pow);
      S += w[i];
    }
    let r = Math.random() * S;
    for (let i = 0; i < 16; i++) if ((r -= w[i]) < 0) return o + (i * TAU) / 16 + rnd(-0.1, 0.1);
    return o;
  }
}
const fourmiliere = new Fourmiliere();
const AG = 61,
  ACELL = 0.007,
  AH = (AG * ACELL) / 2; /* une grille d'odeur par nid, posée à plat sur le sol */
class VieDesFourmis {
  nests = [];
  T = 0;

  foret(p, r, night) {
    return (
      this.nests.find(
        N => N.p.dot(p) > Math.cos(r) && !(N.busy > 0) && ecosysteme.si !== 3 && (night ? N.inn > 12 : N.A.length > 6 && !N.home)
      ) || null
    );
  }
}
var vieDesFourmis = new VieDesFourmis();
const z8Geo = Forme.assembler([
  [Forme.sphere(0.013, 6, 5), '#5a2a18', Forme.placeSimple(0, 0.014, 0.024, 0.9, 0.85, 1)],
  [Forme.sphere(0.011, 6, 5), '#6e3420', Forme.placeSimple(0, 0.015, 0.004, 0.7, 0.7, 1.2)],
  [Forme.sphere(0.017, 7, 5), '#3a1a10', Forme.placeSimple(0, 0.017, -0.024, 0.85, 0.85, 1.25)],
  ...[-1, 0, 1].flatMap(i =>
    [-1, 1].map(d => [
      Forme.boite(0.026, 0.0035, 0.0035),
      '#2a120a',
      matriceTournee(d * 0.017, 0.008, i * 0.011 + 0.003, 1, 1, 1, 0, -d * i * 0.5)
    ])
  ),
  ...[-1, 1].map(d => [Forme.boite(0.003, 0.003, 0.018), '#2a120a', matriceTournee(d * 0.007, 0.022, 0.04, 1, 1, 1, -0.4, d * 0.45)])
]);
const z8Ant = Forme.enNombreAvecContour(z8Geo, fourmiliere.n * 3 + 20, 0.0025),
  z8Load = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.015, 5, 4), '#ffffff', Forme.placeSimple(0, 0, 0)]]),
    fourmiliere.n * 3 + 20,
    0.0025
  );
const z8Nest = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.17, 12, 8), '#8a5c38', Forme.placeSimple(0, 0, 0, 1, 0.62, 1)],
    [Forme.sphere(0.1, 10, 7), '#a0703f', Forme.placeSimple(0.01, 0.065, 0, 1, 0.62, 1)],
    [Forme.cylindre(0.022, 0.016, 0.02, 8), '#24130c', Forme.placeSimple(0.01, 0.124, 0)],
    ...Array.from({ length: 16 }, (_, i) => [
      Forme.boite(0.05, 0.008, 0.01),
      i % 3 ? '#6e4527' : '#c59a5c',
      matriceTournee(
        Math.cos(i * 2.4) * (0.07 + i * 0.006),
        0.1 - i * 0.0052,
        Math.sin(i * 2.4) * (0.07 + i * 0.006),
        1,
        1,
        1,
        0.3,
        i * 1.7
      )
    ])
  ]),
  3,
  0.012
);
const z8Fruit = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 10, 8), '#ffffff', Forme.placeSimple(0, 0.045, 0, 1, 0.92, 1)],
      [Forme.cylindre(0.004, 0.005, 0.03, 4), '#5a3a22', Forme.placeSimple(0, 0.1, 0)]
    ]),
    9,
    0.008
  ),
  z8Seed = Forme.enNombreAvecContour(
    Forme.assembler(
      [0, 1, 2, 3, 4, 5].map(i => [
        Forme.sphere(0.012, 5, 4),
        '#ffffff',
        Forme.placeSimple(Math.cos(i * 1.9) * 0.022 * (i % 3) * 0.7, 0.008, Math.sin(i * 1.9) * 0.022 * (i % 3) * 0.7, 0.8, 0.7, 1.3)
      ])
    ),
    9,
    0.003
  );
const z8Ph = Forme.enNombre(
  new THREE.CircleGeometry(0.013, 7).rotateX(-Math.PI / 2),
  900,
  new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false, color: '#ffffff' })
);
Z2M.push(z8Ph);
const z8At = (N, x, y, out) => out.copy(N.p).addScaledVector(N.u, x).addScaledVector(N.v, y).normalize();
const z8XY = (N, p) => {
  const d = p.dot(N.p);
  return [p.dot(N.u) / d, p.dot(N.v) / d];
};
const z8C = (x, y) => {
  const i = Math.floor((x + AH) / ACELL),
    j = Math.floor((y + AH) / ACELL);
  return i < 0 || j < 0 || i >= AG || j >= AG ? -1 : j * AG + i;
};
/* le plan du nid : ce qui bloque (eau, troncs, rochers), et la distance à pied jusqu'à la maison */
function z8Bake(N) {
  N.bake = rnd(25, 35);
  const B = N.B,
    D = N.D,
    q = new V3(),
    O = [];
  for (const t of arbres)
    if (!t.dead && (t.amt >= 1 || t.sap) && t.p.dot(N.p) > Math.cos(0.33))
      O.push([...z8XY(N, t.p), (0.07 * Dessin.hauteurDuTronc(t) + 0.02) / R]);
  for (const t of rochers)
    if (!t.dead && t.p.dot(N.p) > Math.cos(0.33))
      O.push([...z8XY(N, t.p), (0.15 * 1.6 * t.s * (t.amt < 1 ? 0.72 : 0.42 + Math.min(t.amt, 3) * 0.3)) / R + 0.001]);
  for (let j = 0, c = 0; j < AG; j++)
    for (let i = 0; i < AG; i++, c++) {
      const x = (i + 0.5) * ACELL - AH,
        y = (j + 0.5) * ACELL - AH;
      z8At(N, x, y, q);
      B[c] = Planete.altitude(q) <= NIVEAU_DES_TERRES + 0.002 || Planete.estPolaire(q) ? 1 : 0;
      for (const o of O)
        if ((o[0] - x) ** 2 + (o[1] - y) ** 2 < o[2] * o[2]) {
          B[c] = 1;
          break;
        }
    }
  D.fill(1e9);
  const c0 = z8C(0, 0);
  B[c0] = 0;
  D[c0] = 0;
  const Q = [c0];
  for (let h = 0; h < Q.length && h < 40000; h++) {
    const c = Q[h],
      ci = c % AG,
      cj = (c / AG) | 0;
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++) {
        const i = ci + a,
          j = cj + b;
        if ((!a && !b) || i < 0 || j < 0 || i >= AG || j >= AG) continue;
        const n = j * AG + i;
        if (B[n]) continue;
        const d = D[c] + (a && b ? 1.414 : 1);
        if (d < D[n] - 0.01) {
          D[n] = d;
          Q.push(n);
        }
      }
  }
}
function z8Start() {
  vieDesFourmis.nests = [];
  let cl = 0.085;
  /* une petite clairière, pour qu'on voie le nid */ const ok = q =>
    Planete.convientAuxFleurs(q) &&
    Planete.altitude(q) > NIVEAU_DES_TERRES + 0.012 &&
    !arbres.some(t => !t.dead && t.p.dot(q) > Math.cos(cl)) &&
    !rochers.some(t => !t.dead && t.p.dot(q) > Math.cos(0.045)) &&
    vieDesFourmis.nests.every(n => n.p.dot(q) < Math.cos(0.7));
  for (let k = 0; k < fourmiliere.nests; k++) {
    cl = 0.085;
    let p = Sphere.chercherLieu(q => ok(q) && arbres.filter(t => !t.dead && t.amt >= 1 && t.p.dot(q) > Math.cos(0.17)).length > 1, 3000);
    if (!p) {
      cl = 0.05;
      p = Sphere.chercherLieu(ok, 2000);
    }
    if (!p) continue;
    Sphere.repere(p);
    const N = {
      p,
      u: _b1.clone(),
      v: _b2.clone(),
      F: new Float32Array(AG * AG),
      B: new Uint8Array(AG * AG),
      D: new Float32Array(AG * AG),
      A: [],
      food: [],
      inn: fourmiliere.n,
      ret: 0,
      fT: rnd(1, 5),
      ev: 0,
      seeds: 0,
      fl: 0,
      brood: 0,
      id: k,
      bake: 0,
      busy: 0
    };
    z8Bake(N);
    vieDesFourmis.nests.push(N);
  }
  /* des voisins gourmands : un pic vert et un hérisson habitent tout près */
  vieDesFourmis.nests.forEach((N, i) => {
    const w = betesDesPays.wps[i],
      g = betes.hogs[i];
    if (w) {
      const t = Sphere.plusProche(arbres, N.p, 0.4, t => !t.dead && t.amt >= 1.5 && !betesDesPays.wps.some(o => o !== w && o.tree === t));
      if (t) {
        w.tree = t;
        w.p.copy(t.p);
      }
    }
    if (g) {
      const q = Sphere.chercherLieu(Planete.convientAuxCerfs, 200, N.p, 0.18);
      if (q) {
        g.p.copy(q);
        g.home = q.clone();
        g.vp = null;
      }
    }
  });
}
const FRUITC = ['#e8332a', '#ff8a2a', '#c8d23a', '#d8425a'];
function z8Food(N) {
  const f = { amt: 0, a0: 0, drop: 0 },
    x = Math.random();
  let p = null;
  if (ecosysteme.si >= 1 && x < 0.6) {
    const t = pick(arbres.filter(t => !t.dead && t.amt >= 1.5 && t.p.dot(N.p) > Math.cos(0.17) && t.p.dot(N.p) < Math.cos(0.06)));
    if (t) {
      p = Sphere.decaler(t.p, (0.07 * Dessin.hauteurDuTronc(t) + 0.1) / R + rnd(0.004, 0.014), rnd(0, TAU), new V3());
      f.k = 'fruit';
      f.c = pick(FRUITC);
      f.amt = 90;
      f.drop = 1;
    }
  }
  if (!p) {
    const fl = reveries.fl.filter(f => f.b > 0.6 && f.p.dot(N.p) > Math.cos(0.17) && f.p.dot(N.p) < Math.cos(0.07));
    if (fl.length) {
      const g = pick(fl);
      p = Sphere.decaler(g.p, 0.004, rnd(0, TAU), new V3());
      f.k = 'graine';
      f.c = '#f0d890';
      f.sp = g.sp;
      f.amt = 32;
    }
  }
  if (!p) {
    p = Sphere.autourDe(N.p, 0.15, q => Planete.convientAuxFleurs(q) && q.dot(N.p) < Math.cos(0.07), 10);
    f.k = 'graine';
    f.c = '#d8c070';
    f.amt = 32;
  }
  if (!p) return false;
  const [a, b] = z8XY(N, p),
    c = z8C(a, b);
  if (c < 0 || N.B[c] || N.D[c] > 32) return false;
  f.p = p;
  f.x = a;
  f.y = b;
  f.a0 = f.amt;
  N.food.push(f);
  return true;
}

/* une bête effraie les fourmis alentour */
function z8Panic(N, x, y, r) {
  for (const a of N.A)
    if ((a.x - x) ** 2 + (a.y - y) ** 2 < r * r) {
      a.pan = rnd(1, 2.4);
      a.a = Math.atan2(a.y - y, a.x - x) + rnd(-0.8, 0.8);
    }
}
function z8Sim(dt) {
  for (const N of vieDesFourmis.nests) {
    if (N.p.dot(contemplation.vc) < Math.cos(1)) continue;
    const F = N.F,
      B = N.B,
      D = N.D,
      rain = Planete.pleut(N.p),
      night = Horloge.faitNuit(N.p),
      home = rain || night || ecosysteme.si === 3 || ecosysteme.snow > 0.3;
    if ((N.bake -= dt) <= 0) z8Bake(N);
    N.home = home;
    if ((N.ev += dt) >= 0.25) {
      const k = Math.exp(-N.ev / fourmiliere.tau - (rain ? N.ev * fourmiliere.rain : 0));
      N.ev = 0;
      let sum = 0;
      for (let c = 0; c < F.length; c++)
        if (F[c]) {
          F[c] = F[c] < 0.02 ? 0 : F[c] * k;
          sum += F[c];
        }
      if (rain && N.sum > 25 && sum < N.sum * 0.5) {
        if (!N.wash) {
          N.wash = 1;
          contemplation.evenement('antrain', N.p);
        }
      } else if (!rain) {
        N.wash = 0;
        N.sum = sum;
      }
      /* les pas des grandes bêtes brouillent la piste */
      for (const L of [betes.flock, contemplation.walkers, betesDesPays.boars, betes.bears, betes.wolves])
        for (const e of L) {
          if (!e.moving || e.p.dot(N.p) < Math.cos(0.21)) continue;
          const [x, y] = z8XY(N, e.p),
            ci = Math.floor((x + AH) / ACELL),
            cj = Math.floor((y + AH) / ACELL);
          let cut = 0;
          for (let i = ci - 2; i <= ci + 2; i++)
            for (let j = cj - 2; j <= cj + 2; j++)
              if (i >= 0 && j >= 0 && i < AG && j < AG) {
                const c = j * AG + i;
                cut += F[c] * 0.5;
                F[c] *= 0.5;
              }
          if (cut > 0.4) z8Panic(N, x, y, 0.018);
          if (cut > 1.2 && !(N.cutT > anim)) {
            N.cutT = anim + 40;
            contemplation.evenement('antcut', N.p);
          }
        }
    }
    /* la nourriture : fruits tombés, graines, restes des loups */
    for (const cc of betes.carcass)
      if (cc.p.dot(N.p) > Math.cos(0.2) && !N.food.some(f => f.cc === cc)) {
        const [x, y] = z8XY(N, cc.p),
          c = z8C(x, y);
        if (c >= 0 && D[c] < 1e8) N.food.push({ k: 'reste', cc, p: cc.p, x, y, c: '#d86a5a', amt: 200, a0: 200, drop: 0 });
      }
    if (!home && (N.fT -= dt) <= 0) {
      N.fT = rnd(14, 28);
      if (N.food.length < 3) for (let i = 0; i < 6 && !z8Food(N); i++);
    }
    for (const f of N.food) {
      f.drop = Math.max(0, f.drop - dt * 1.6);
      if (f.cc && f.cc.t <= 0) f.amt = 0;
    }
    if (N.food.some(f => f.amt <= 0)) N.food = N.food.filter(f => f.amt > 0);
    /* sortir */
    N.ret *= Math.exp(-dt / 9);
    if (N.inn + N.A.length < fourmiliere.n && (N.brood += dt) > 5) {
      N.brood = 0;
      N.inn++;
    }
    if (!home && N.inn > 0 && Math.random() < dt * (N.A.length < fourmiliere.scouts ? 1.2 : fourmiliere.rec * N.ret)) {
      N.inn--;
      N.A.push({ x: 0, y: 0, a: fourmiliere.porte(N), st: 'out', t: 0, tt: 0, turn: 0, c: null, pan: 0, ph: rnd(0, 9) });
    }
    let load = 0;
    for (const a of N.A) {
      a.t += dt;
      const r2 = a.x * a.x + a.y * a.y;
      let sp = fourmiliere.v;
      if (a.pan > 0) {
        a.pan -= dt;
        sp *= 2;
        a.a += rnd(-1, 1) * dt * 9;
      } else if (a.st === 'out') {
        if (home || a.t > 80) a.st = 'back';
        let g = null,
          gd = 0.028 * 0.028;
        for (const f of N.food) {
          if (f.drop > 0) continue;
          const d = (f.x - a.x) ** 2 + (f.y - a.y) ** 2;
          if (d < gd) {
            gd = d;
            g = f;
          }
        }
        if (g) {
          const w = Math.atan2(g.y - a.y, g.x - a.x) - a.a;
          a.a += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 7);
          if (gd < (g.k === 'graine' ? 0.004 : 0.0065) ** 2) {
            g.amt--;
            a.c = g.c;
            a.k = g.k;
            a.sp = g.sp;
            a.q = g.k === 'graine' ? 0.7 : 1;
            a.st = 'back';
            a.t = 0;
            a.from = g;
          }
        } else if ((a.tt -= dt) <= 0) {
          a.tt = 0.2;
          const s = [0, fourmiliere.open, -fourmiliere.open].map(o => {
              const c = z8C(a.x + Math.cos(a.a + o) * fourmiliere.sense, a.y + Math.sin(a.a + o) * fourmiliere.sense);
              return c < 0 || B[c] ? 0 : F[c];
            }),
            S = s[0] + s[1] + s[2];
          if (S > 0.05) {
            const w = s.map(v => (fourmiliere.k + v) ** fourmiliere.pow);
            let r = Math.random() * (w[0] + w[1] + w[2]);
            a.turn = (r -= w[0]) < 0 ? 0 : (r -= w[1]) < 0 ? 2.6 : -2.6;
            a.a += rnd(-0.06, 0.06);
          } else a.turn = clamp(a.turn * 0.8 + rnd(-0.5, 0.5), -2, 2);
        }
        if (!g) a.a += a.turn * dt;
        if (a.t > 6 && r2 < 0.012 * 0.012) a.a = Math.atan2(a.y, a.x) + rnd(-0.5, 0.5);
      }
      if (a.st === 'back' && !(a.pan > 0)) {
        const c = z8C(a.x, a.y);
        let w = Math.atan2(-a.y, -a.x);
        const c2 = z8C(a.x + Math.cos(w) * 0.012, a.y + Math.sin(w) * 0.012);
        if (c >= 0 && (c2 < 0 || B[c2] || D[c2] > D[c] + 0.5)) {
          let bd = 1e9;
          const ci = c % AG,
            cj = (c / AG) | 0;
          for (let i = -1; i < 2; i++)
            for (let j = -1; j < 2; j++) {
              const x = ci + i,
                y = cj + j;
              if ((!i && !j) || x < 0 || y < 0 || x >= AG || y >= AG) continue;
              const d = D[y * AG + x];
              if (d < bd) {
                bd = d;
                w = Math.atan2(j, i);
              }
            }
        }
        const e = w - a.a + Math.sin(a.t * 2 + a.ph) * 0.22;
        a.a += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 6);
        if (home) sp *= 1.5;
        if (a.c) {
          load++;
          if (c >= 0) F[c] = Math.min(4, F[c] + fourmiliere.lay * a.q * dt * 2.2);
        }
        if (r2 < 0.009 * 0.009 || a.t > 120) {
          a.gone = 1;
          N.inn++;
          if (a.c) {
            N.ret += 1;
            if (a.k === 'graine' && ++N.seeds >= 14) {
              N.seeds = 0;
              z8Plant(N, a.sp);
            }
          }
        }
      }
      const x = a.x + Math.cos(a.a) * sp * dt,
        y = a.y + Math.sin(a.a) * sp * dt,
        c = z8C(x, y),
        cc = z8C(a.x, a.y);
      if (c < 0) a.a = Math.atan2(-a.y, -a.x) + rnd(-0.6, 0.6);
      else if (B[c] && !(cc >= 0 && B[cc]) && !((a.jam = (a.jam || 0) + dt) > 0.8)) a.a += (a.ph > 4.5 ? 1 : -1) * dt * 14;
      else {
        a.x = x;
        a.y = y;
        if (!B[c]) a.jam = Math.max(0, (a.jam || 0) - dt * 0.5);
      }
    }
    if (N.A.some(a => a.gone)) N.A = N.A.filter(a => !a.gone);
    N.load = load;
    if (load > 6) {
      const f = N.food.find(f => !f.told && f.amt < f.a0 - 8 && f.x * f.x + f.y * f.y > 0.04 * 0.04);
      if (f) {
        f.told = 1;
        contemplation.evenement('anttrail', N.p);
        Carnet.remarquer('anttrail', N.p);
      }
    }
    if (N.A.length > 4 && N.p.dot(contemplation.vc) > Math.cos(0.2)) Carnet.inscrire('ant');
    if (N.busy > 0) N.busy -= dt;
  }
}
/* des graines perdues près du nid : un petit jardin y pousse */
function z8Plant(N, sp) {
  if (N.fl >= 16) return;
  let n = 0;
  for (let k = 0; k < 3; k++) {
    const f = reveries.fl.find(f => !f.ant && f.p.dot(contemplation.vc) < Math.cos(0.75)),
      q = Sphere.autourDe(
        N.p,
        0.05,
        q => {
          const [x, y] = z8XY(N, q),
            c = z8C(x, y);
          return Planete.convientAuxFleurs(q) && c >= 0 && !N.B[c] && x * x + y * y > 0.022 * 0.022;
        },
        10
      );
    if (!f || !q) continue;
    f.p = q;
    f.sp = sp ?? f.sp;
    f.b = 0;
    f.ant = 1;
    f.col = new THREE.Color(pick(FLS[f.sp].c));
    f.cc = new THREE.Color(FLS[f.sp].cc);
    N.fl++;
    n++;
  }
  if (n) {
    contemplation.evenement('antseed', N.p);
    Carnet.remarquer('antseed', N.p);
  }
}
/* un visiteur gourmand : pic vert le jour, hérisson la nuit */

function z8Eat(N, p, dt, k) {
  const [x, y] = z8XY(N, p);
  N.busy = 60;
  if (Math.random() < dt * 2) z8Panic(N, x, y, 0.05);
  if (N.home && N.A.length < 14 && N.inn > 4 && Math.random() < dt * 3) {
    N.inn--;
    N.A.push({
      x: rnd(-0.006, 0.006),
      y: rnd(-0.006, 0.006),
      a: rnd(0, TAU),
      st: 'back',
      t: 0,
      tt: 0,
      turn: 0,
      c: null,
      pan: rnd(1.5, 3),
      ph: rnd(0, 9)
    });
  }
  if (Math.random() < dt * k) {
    const i = N.A.findIndex(a => (a.x - x) ** 2 + (a.y - y) ** 2 < 0.03 * 0.03);
    if (i >= 0) N.A.splice(i, 1);
    else if (N.inn > 6) N.inn--;
  }
}

function z8Frame(rdt, now) {
  const cv = Math.cos(0.62),
    q = _v5,
    h = _v5b;
  let i = 0,
    l = 0,
    n = 0,
    fr = 0,
    sd = 0,
    ph = 0;
  for (const N of vieDesFourmis.nests) {
    if (N.p.dot(contemplation.vc) < cv) continue;
    Dessin.repereEn(N.p, N.u, Planete.rayonDuSol(N.p) - 0.01, 1);
    z8Nest.setMatrixAt(n++, _zM);
    for (const f of N.food) {
      if (f.k === 'reste') continue;
      const sc = Math.pow(Math.max(0.02, f.amt / f.a0), 0.4),
        y = f.drop > 0 ? f.drop * f.drop * 0.55 : 0;
      if (f.k === 'fruit' && fr < 9) {
        Dessin.repereEn(f.p, N.u, Planete.rayonDuSol(f.p) + y, 1.15 * sc, y * 3);
        z8Fruit.setMatrixAt(fr, _zM);
        z8Fruit.setColorAt(fr++, _zc.set(f.c));
      } else if (f.k === 'graine' && sd < 9) {
        Dessin.repereEn(f.p, N.u, Planete.rayonDuSol(f.p), 1.3 * sc);
        z8Seed.setMatrixAt(sd, _zM);
        z8Seed.setColorAt(sd++, _zc.set(f.c));
      }
    }
    for (const a of N.A) {
      if (i >= z8Ant.instanceMatrix.count) break;
      if (a.vx === undefined) {
        a.vx = a.x;
        a.vy = a.y;
        a.va = a.a;
      }
      const k = Math.min(1, rdt * 10);
      a.vx += (a.x - a.vx) * k;
      a.vy += (a.y - a.vy) * k;
      a.va += Math.atan2(Math.sin(a.a - a.va), Math.cos(a.a - a.va)) * k;
      z8At(N, a.vx, a.vy, q);
      h.set(0, 0, 0).addScaledVector(N.u, Math.cos(a.va)).addScaledVector(N.v, Math.sin(a.va));
      const m = Math.hypot(a.vx, a.vy),
        up = m < 0.016 ? 0.1 * Math.sqrt(1 - (m / 0.016) ** 2) : 0;
      Dessin.repereEn(q, h, Planete.rayonDuSol(q) + up + 0.003, 1.25, 0, 0, Math.sin(now * 22 + a.ph) * 0.09);
      z8Ant.setMatrixAt(i++, _zM);
      if (a.c) {
        _zM.multiply(_zR.makeTranslation(0, 0.03, 0.036));
        z8Load.setMatrixAt(l, _zM);
        z8Load.setColorAt(l++, _zc.set(a.c));
      }
    }
    /* l'odeur, rendue visible : une traînée ambrée */
    for (let c = 0; c < N.F.length && ph < 900; c++) {
      const v = N.F[c];
      if (v < 0.1 || N.B[c]) continue;
      const x = ((c % AG) + 0.5) * ACELL - AH,
        y = (((c / AG) | 0) + 0.5) * ACELL - AH;
      if (x * x + y * y < 0.0003) continue;
      z8At(N, x, y, q);
      Dessin.repereEn(q, N.u, Planete.rayonDuSol(q) + 0.012, 0.5 + 1 * Math.min(1, v / 1.4));
      z8Ph.setMatrixAt(ph, _zM);
      z8Ph.setColorAt(ph++, _zc.set('#e0b070').multiplyScalar(Horloge.faitNuit(q) ? 0.4 : 1));
    }
  }
  z8Ant.count = i;
  z8Load.count = l;
  z8Nest.count = n;
  z8Fruit.count = fr;
  z8Seed.count = sd;
  z8Ph.count = ph;
  for (const m of [z8Load, z8Fruit, z8Seed, z8Ph]) {
    m.instanceMatrix.needsUpdate = true;
    m.instanceColor.needsUpdate = true;
  }
  z8Ant.instanceMatrix.needsUpdate = z8Nest.instanceMatrix.needsUpdate = true;
}
