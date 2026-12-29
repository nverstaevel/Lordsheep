const _sA = new THREE.Matrix4(),
  _sB = new THREE.Matrix4(),
  _sC = new THREE.Matrix4(),
  _sE = new THREE.Euler(),
  _sp = new V3(),
  _sq = new V3();

const svLibre = q =>
  Planete.convientAuxElephants(q) && !(vieDesSuricates.C && vieDesSuricates.C.p.dot(q) > Math.cos(0.16)); /* pas sur les terriers */
const convientALaLagune = q => {
  const h = Planete.altitude(q);
  return h > -0.026 && h < 0.005 && !Planete.estPolaire(q) && !Planete.estGelee(q);
};
const okFo = q => Planete.altitude(q) < -0.016;
/* --- les modèles : l'éléphant en morceaux (corps, tête, oreilles, trompe), le flamant (corps, pattes, cou, tête) --- */
const ELA = '#8f8a8c',
  ELB = '#a39c9b',
  ELD = '#6f6a6d';
const svElM = monterLeSquelette(
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.26, 14, 10), ELA, Forme.placeSimple(0, 0.62, -0.02, 0.86, 0.88, 1.32)],
      [Forme.sphere(0.2, 12, 8), ELB, Forme.placeSimple(0, 0.52, 0, 0.9, 0.7, 1.4)],
      [Forme.sphere(0.17, 10, 8), ELA, Forme.placeSimple(0, 0.7, 0.2, 0.95, 0.9, 0.9)],
      [Forme.sphere(0.18, 10, 8), ELA, Forme.placeSimple(0, 0.64, -0.24, 0.98, 0.95, 0.8)],
      ...[
        [0.13, 0.2],
        [-0.13, 0.2],
        [0.13, -0.22],
        [-0.13, -0.22]
      ].flatMap(([x, z]) => [
        [Forme.cylindre(0.078, 0.068, 0.46, 8), ELA, Forme.placeSimple(x, 0.23, z)],
        [Forme.cylindre(0.076, 0.08, 0.05, 8), ELD, Forme.placeSimple(x, 0.026, z)],
        [Forme.boite(0.075, 0.018, 0.02), '#ddd3c4', Forme.placeSimple(x, 0.016, z + 0.068)]
      ]),
      [Forme.cylindre(0.016, 0.008, 0.3, 5), ELD, Forme.placeSimple(0, 0.54, -0.37, 1, 1, 1, 0.14)],
      [Forme.sphere(0.02, 5, 4), '#3b3638', Forme.placeSimple(0, 0.385, -0.39, 0.8, 1.7, 0.8)]
    ]),
    7,
    0.015
  ),
  'BBBB' + 'LLL'.repeat(4) + 'TT',
  { hip: 0.42, t: [0.69, -0.35], tl: 0.3, k: 0.4 }
);
const svElH = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.165, 12, 10), ELA, Forme.placeSimple(0, 0.02, 0.08, 0.92, 1.05, 1)],
    [Forme.sphere(0.09, 10, 8), ELB, Forme.placeSimple(0, 0.12, 0.1, 1.3, 0.7, 1)],
    [Forme.sphere(0.078, 9, 7), ELA, Forme.placeSimple(0, -0.06, 0.2, 1, 1.05, 0.9)],
    [Forme.sphere(0.055, 8, 6), ELD, Forme.placeSimple(0, -0.14, 0.12, 1, 0.6, 1.3)],
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.018, 7, 6), '#1b1718', Forme.placeSimple(k * 0.127, 0.035, 0.165)],
      [Forme.sphere(0.006, 5, 4), '#ffffff', Forme.placeSimple(k * 0.138, 0.043, 0.173)],
      [Forme.boite(0.02, 0.008, 0.035), ELD, Forme.placeSimple(k * 0.128, 0.058, 0.162)]
    ])
  ]),
  7,
  0.015
);
const svElT = Forme.enNombreAvecContour(
  Forme.assembler([
    ...[1, -1].flatMap(k => [
      [Forme.cylindre(0.021, 0.017, 0.12, 7), '#f6efdc', Forme.placeSimple(k * 0.07, -0.12, 0.24, 1, 1, 1, -0.75)],
      [Forme.cylindre(0.016, 0.004, 0.11, 7), '#fbf6e8', Forme.placeSimple(k * 0.073, -0.155, 0.325, 1, 1, 1, -1.35)]
    ])
  ]),
  7,
  0.008
);
const svElE = [1, -1].map(k =>
  Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.17, 12, 8), ELA, Forme.placeSimple(k * 0.13, -0.03, -0.01, 0.85, 1.08, 0.13)],
      [Forme.sphere(0.12, 10, 6), '#c2a49c', Forme.placeSimple(k * 0.125, -0.04, 0.012, 0.85, 1.05, 0.1)],
      [Forme.sphere(0.07, 8, 6), ELA, Forme.placeSimple(k * 0.1, -0.17, 0, 0.7, 0.9, 0.17)]
    ]),
    7,
    0.012
  )
);
const svTrM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.052, 0.047, 0.108, 8), ELA, Forme.placeSimple(0, -0.05, 0)],
      [Forme.cylindre(0.0535, 0.0535, 0.012, 8), ELD, Forme.placeSimple(0, -0.03, 0)],
      [Forme.cylindre(0.0515, 0.0515, 0.012, 8), ELD, Forme.placeSimple(0, -0.075, 0)]
    ]),
    7 * 7,
    0.012
  ),
  ELN = 7;
const svPuM = Forme.enNombreAvecContour(
  Forme.assembler([
    [new THREE.TorusGeometry(0.17, 0.045, 7, 18), '#d8b272', Forme.placeSimple(0, 0.01, 0, 1, 1, 0.8, Math.PI / 2)],
    [Forme.sphere(0.08, 8, 5), '#e2bf82', Forme.placeSimple(0.21, 0.012, 0.09, 1.2, 0.5, 1)],
    [Forme.sphere(0.06, 8, 5), '#cfa566', Forme.placeSimple(-0.2, 0.01, -0.11, 1.1, 0.5, 1)]
  ]),
  4,
  0.01
);
const svEaM = Forme.enNombre(
  Forme.assembler([
    [Forme.cylindre(0.16, 0.16, 0.008, 18), '#5fb4d8', Forme.placeSimple(0, 0, 0)],
    [Forme.cylindre(0.09, 0.09, 0.01, 14), '#8fd3ea', Forme.placeSimple(0.02, 0.001, 0.02)]
  ]),
  4
);
/* petits oiseaux : garde-bœuf, drongo, fou de Bassan */
const svGaM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.036, 9, 7), '#ffffff', Forme.placeSimple(0, 0.085, -0.01, 0.85, 0.9, 1.45)],
    [Forme.cylindre(0.013, 0.017, 0.06, 6), '#ffffff', Forme.placeSimple(0, 0.125, 0.035, 1, 1, 1, 0.35)],
    [Forme.sphere(0.02, 8, 6), '#ffffff', Forme.placeSimple(0, 0.158, 0.05, 0.95, 1, 1.15)],
    [Forme.sphere(0.014, 7, 5), '#f0c27e', Forme.placeSimple(0, 0.173, 0.045, 1, 0.7, 1.2)],
    [Forme.sphere(0.016, 6, 5), '#f3cf96', Forme.placeSimple(0, 0.108, 0.034, 0.9, 1.2, 0.7)],
    [Forme.cone(0.007, 0.036, 6), '#f2a02a', Forme.placeSimple(0, 0.155, 0.085, 1, 1, 1, Math.PI / 2)],
    [Forme.boite(0.03, 0.007, 0.05), '#f4f2ea', Forme.placeSimple(0, 0.088, -0.07)],
    [Forme.cylindre(0.0035, 0.0035, 0.06, 4), '#55503f', Forme.placeSimple(0.012, 0.03, 0)],
    [Forme.cylindre(0.0035, 0.0035, 0.06, 4), '#55503f', Forme.placeSimple(-0.012, 0.03, 0)],
    ...[1, -1].map(k => [Forme.sphere(0.0042, 5, 4), '#1a1a1a', Forme.placeSimple(k * 0.017, 0.162, 0.06)])
  ]),
  10,
  0.006
);
const svAile = (n, a, b, l = 0.1, w = 0.055) =>
  [1, -1].map(k =>
    Forme.enNombre(
      Forme.assembler([
        [Forme.boite(l * 0.62, 0.006, w), a, Forme.placeSimple(k * l * 0.3, 0, 0)],
        [Forme.boite(l * 0.5, 0.005, w * 0.72), b, Forme.placeSimple(k * l * 0.8, 0, -0.004)]
      ]),
      n
    )
  );
const svGaW = svAile(10, '#ffffff', '#f4f1e6'),
  svDrW = svAile(1, '#1d2130', '#2c3654', 0.095, 0.045),
  svFoW = svAile(14, '#ffffff', '#23242b', 0.17, 0.046);
const svDrM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.03, 9, 7), '#1b1e2b', Forme.placeSimple(0, 0.05, 0, 0.85, 0.9, 1.4)],
    [Forme.sphere(0.023, 8, 6), '#232842', Forme.placeSimple(0, 0.082, 0.032)],
    [Forme.cone(0.008, 0.03, 5), '#101118', Forme.placeSimple(0, 0.08, 0.063, 1, 1, 1, Math.PI / 2)],
    [Forme.boite(0.014, 0.005, 0.085), '#161927', Forme.placeSimple(0.012, 0.046, -0.072, 1, 1, 1, 0, 0.22)],
    [Forme.boite(0.014, 0.005, 0.085), '#161927', Forme.placeSimple(-0.012, 0.046, -0.072, 1, 1, 1, 0, -0.22)],
    ...[1, -1].map(k => [Forme.sphere(0.0055, 6, 5), '#d83a2a', Forme.placeSimple(k * 0.018, 0.087, 0.044)]),
    [Forme.cylindre(0.003, 0.003, 0.03, 4), '#22242c', Forme.placeSimple(0.009, 0.015, 0)],
    [Forme.cylindre(0.003, 0.003, 0.03, 4), '#22242c', Forme.placeSimple(-0.009, 0.015, 0)]
  ]),
  1,
  0.006
);
const svFoM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.04, 10, 8), '#ffffff', Forme.placeSimple(0, 0, 0, 0.85, 0.85, 2)],
    [Forme.sphere(0.028, 9, 7), '#f7e2a6', Forme.placeSimple(0, 0.012, 0.078, 0.9, 0.95, 1.35)],
    [Forme.cone(0.013, 0.06, 6), '#c3d0da', Forme.placeSimple(0, 0.008, 0.135, 1, 1, 1, Math.PI / 2)],
    [Forme.cone(0.024, 0.07, 5), '#ffffff', Forme.placeSimple(0, 0, -0.1, 1, 1, 0.5, -Math.PI / 2)],
    [Forme.boite(0.002, 0.004, 0.05), '#26303a', Forme.placeSimple(0, 0.013, 0.12)],
    ...[1, -1].map(k => [Forme.sphere(0.0062, 6, 5), '#8fc4dd', Forme.placeSimple(k * 0.021, 0.02, 0.095)]),
    ...[1, -1].map(k => [Forme.sphere(0.0035, 5, 4), '#101014', Forme.placeSimple(k * 0.0265, 0.021, 0.097)])
  ]),
  14,
  0.007
);
/* le flamant est blanc sous sa teinte : son rose vient de ce qu'il mange */
const svFlM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.06, 11, 8), '#ffffff', Forme.placeSimple(0, 0, 0, 0.82, 0.85, 1.35)],
      [Forme.cone(0.04, 0.08, 6), '#ffe9ee', Forme.placeSimple(0, 0.005, -0.09, 1, 1, 0.7, -Math.PI / 2 - 0.25)],
      [Forme.sphere(0.035, 8, 6), '#ffffff', Forme.placeSimple(0, 0.012, 0.06, 0.8, 0.9, 1)]
    ]),
    32,
    0.007
  ),
  svFlL = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0065, 0.0055, 0.15, 5), '#ff9fb0', Forme.placeSimple(0, -0.075, 0)],
      [Forme.sphere(0.01, 6, 5), '#ff7f96', Forme.placeSimple(0, -0.15, 0)]
    ]),
    64,
    0.003
  ),
  svFlP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0055, 0.005, 0.15, 5), '#ff9fb0', Forme.placeSimple(0, -0.075, 0)],
      [Forme.boite(0.028, 0.006, 0.034), '#ff7f96', Forme.placeSimple(0, -0.15, 0.008)]
    ]),
    64,
    0.003
  );
const svFlN = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cylindre(0.0125, 0.0145, 0.062, 6), '#ffffff', Forme.placeSimple(0, 0.029, 0)]]),
    32 * 5,
    0.005
  ),
  svFlH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.021, 8, 7), '#ffffff', Forme.placeSimple(0, 0.008, 0.006, 0.9, 1, 1.2)],
      [Forme.cylindre(0.011, 0.009, 0.032, 6), '#ffe3d8', Forme.placeSimple(0, 0, 0.036, 1, 1, 1, 1.45)],
      [Forme.cone(0.0095, 0.034, 6), '#2a2226', Forme.placeSimple(0, -0.012, 0.057, 1, 1, 1, 2.45)],
      ...[1, -1].map(k => [Forme.sphere(0.0045, 5, 4), '#e8b32a', Forme.placeSimple(k * 0.017, 0.014, 0.016)])
    ]),
    32,
    0.005
  ),
  svFlW = svAile(32, '#ff7d93', '#2b2228', 0.15, 0.06);
/* le cobra : des anneaux posés sur sa propre trace */
const svCoM = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.03, 8, 6), '#ffffff', Forme.placeSimple(0, 0.018, 0, 0.95, 0.75, 1.35)]]),
    28,
    0.005
  ),
  svCoH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.027, 9, 7), '#8a6a3a', Forme.placeSimple(0, 0, 0.012, 1, 0.72, 1.45)],
      [Forme.sphere(0.012, 6, 5), '#c9a868', Forme.placeSimple(0, -0.006, 0.042, 1, 0.6, 1)],
      ...[1, -1].map(k => [Forme.sphere(0.0055, 6, 5), '#17120c', Forme.placeSimple(k * 0.02, 0.009, 0.026)])
    ]),
    1,
    0.005
  ),
  svCoC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.05, 12, 8), '#94713e', Forme.placeSimple(0, 0.005, 0, 1.05, 1.5, 0.24)],
      [Forme.sphere(0.036, 10, 7), '#e3c98f', Forme.placeSimple(0, 0, 0.008, 0.9, 1.55, 0.2)],
      ...[-0.03, -0.005, 0.02].map(y => [Forme.boite(0.05, 0.006, 0.004), '#a88648', Forme.placeSimple(0, y, 0.0165)])
    ]),
    1,
    0.005
  ),
  svCoT = Forme.enNombre(Forme.assembler([[Forme.boite(0.003, 0.002, 0.03), '#c22b3a', Forme.placeSimple(0, 0, 0.015)]]), 1),
  svLaM = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.012, 6, 5), '#f0dcae', Forme.placeSimple(0, 0.008, 0, 0.8, 0.8, 1.8)],
      [Forme.sphere(0.007, 5, 4), '#a8743c', Forme.placeSimple(0, 0.009, 0.02)]
    ]),
    4
  );
const svAll = [
  svElM,
  svElH,
  svElT,
  ...svElE,
  svTrM,
  svPuM,
  svEaM,
  svGaM,
  ...svGaW,
  svDrM,
  ...svDrW,
  svFoM,
  ...svFoW,
  svFlM,
  svFlL,
  svFlP,
  svFlN,
  svFlH,
  ...svFlW,
  svCoM,
  svCoH,
  svCoC,
  svCoT,
  svLaM
];
const svK = cercleDeVie.couleurs('#ffffff', '#ffd9df', '#ff8fa4', '#c9bfc0', '#a8844a', '#6e5228', '#b9afae');

function departDeLaLagune() {
  savaneEtLagune.recommencer();
  if (!cercleDeVie.on && !alliances.on) return;
  savaneEtLagune.on = 1;
  const D = biomes.des;
  if (D) {
    let c = null,
      bs = -1;
    for (let i = 0; i < 50; i++) {
      const q = Sphere.autourDe(D.p, D.r * 1.75, Planete.convientAuxElephants, 10);
      if (!q) continue;
      let n = Math.min(6, (Sphere.distance(q, D.p) - D.r * 0.7) * 26);
      for (const t of arbres) if (!t.dead && Sphere.distance(t.p, q) < 0.13) n -= 1.6;
      for (let k = 0; k < 16; k++) if (Planete.convientAuxElephants(Sphere.decaler(q, k < 8 ? 0.07 : 0.15, (k * TAU) / 8, _sp))) n++;
      if (vieDesSuricates.C && q.dot(vieDesSuricates.C.p) > Math.cos(0.2)) n -= 6;
      if (n > bs) {
        bs = n;
        c = q;
      }
    }
    if (c && bs > 6) {
      const T0 = [],
        G = (savaneEtLagune.G = {
          M: [],
          st: 'broute',
          t: rnd(12, 20),
          soif: 0.55,
          tg: null,
          c: D.p,
          al: 0,
          cd: 0,
          vus: [],
          c0: c.clone()
        });
      for (let i = 0; i < SVC.el; i++) {
        const q =
          Sphere.placeLibre(c, 0.16, Planete.convientAuxElephants, T0, 0.1) ||
          Sphere.autourDe(c, 0.1, Planete.convientAuxElephants, 30) ||
          c.clone();
        T0.push(q);
        const ch = i === SVC.el - 1;
        G.M.push(
          new Elephant({
            i,
            p: q,
            head: Sphere.capAuHasard(q),
            kind: 'eleph',
            sc: ch ? 0.68 : i === 0 ? 1.56 : rnd(1.3, 1.42),
            petit: ch,
            st: 'broute',
            ph: rnd(0, 9),
            t: rnd(0, 6),
            T: [-0.2, 0.05, 0.05],
            O: 0.2,
            dg: rnd(20, 70),
            tv: q.clone()
          })
        );
      }
      G.S = G.M.find(e => e.petit);
      for (let i = 0; i < SVC.ga; i++) {
        const h = G.M[i % (SVC.el - 1)],
          q = Sphere.autourDe(h.p, 0.07, Planete.convientAuxElephants, 20) || h.p;
        savaneEtLagune.E.push(Animal.naitreOiseau(q, Planete.rayonDuSol(q), { i, ho: h, g: 0 }, GardeBoeuf));
      }
    }
    if (vieDesSuricates.C) {
      const q = svPerchoir() || vieDesSuricates.C.p;
      savaneEtLagune.D = Animal.naitreOiseau(q, svHaut(q), { st: 'perche', cf: 0.75, cd: rnd(12, 22), cri: 0, pc: q }, Drongo);
      let n = null;
      for (let i = 0; i < 80 && !n; i++) {
        const q = Sphere.autourDe(vieDesSuricates.C.p, 0.3, convientAuxSuricates, 8);
        if (q && q.dot(vieDesSuricates.C.p) < Math.cos(0.15)) n = q;
      }
      if (n)
        savaneEtLagune.Q = new Cobra({
          p: n.clone(),
          h: Sphere.capAuHasard(n),
          nid: n,
          st: 'in',
          t: rnd(35, 70),
          w: 0,
          up: 0,
          T: [],
          fr: 0,
          tir: 0
        });
    }
  }
  {
    const c = svLagune(null);
    if (c) {
      const F = (savaneEtLagune.F = { c, st: 'filtre', t: rnd(25, 45), M: [], D: Sphere.capAuHasard(c), sy: 0, n: 0, al: 0 });
      for (let i = 0; i < SVC.fl; i++) {
        const q = Sphere.autourDe(c, 0.11, convientALaLagune, 40) || c.clone(),
          j = i >= SVC.fl - 3;
        F.M.push(
          Animal.naitreOiseau(
            q,
            0,
            {
              i,
              k: j ? 0.1 : rnd(0.55, 1),
              s: j ? 0.82 : rnd(0.94, 1.1),
              th: rnd(0, TAU),
              om: rnd(0.9, 1.12) * 2.1,
              nk: 0,
              w: 0,
              tg: null
            },
            Flamant
          )
        );
      }
    }
  }
  {
    const c = Sphere.chercherLieu(q => Planete.altitude(q) < -0.035 && !Planete.estPolaire(q), 800);
    if (c) {
      const B = (savaneEtLagune.B = new BancDeProies({
        p: c,
        h: Sphere.capAuHasard(c),
        st: 'croise',
        t: 20,
        cd: rnd(18, 35),
        S: null,
        F: [],
        el: 0,
        a: 0
      }));
      for (let i = 0; i < SVC.fo; i++) B.F.push(Animal.naitreOiseau(c, R + 1.2, { i, st: 'vol', k: 0 }, FouDeBassan));
    }
  }
}
/* une lagune : beaucoup d'eau peu profonde autour, loin des loutres et des tortues */
function svLagune(ex) {
  let best = null,
    bs = 5;
  for (let i = 0; i < 420; i++) {
    const q = Sphere.lieuAuHasard();
    if (
      !convientALaLagune(q) ||
      Math.abs(q.y) > 0.78 ||
      Planete.altitude(q) > -0.001 ||
      Planete.estMouille(q, 0.02) ||
      (ex && q.dot(ex) > Math.cos(0.25)) ||
      castors.some(b => b.p.dot(q) > Math.cos(0.12))
    )
      continue;
    let n = 0;
    for (let k = 0; k < 18; k++)
      if (convientALaLagune(Sphere.decaler(q, k < 6 ? 0.025 : k < 12 ? 0.05 : 0.08, (k * TAU) / 6 + k * 0.2, _sp))) n++;
    if (ex) n -= Sphere.distance(q, ex) * 4;
    if (n > bs) {
      bs = n;
      best = q;
    }
  }
  return best;
}
const svHaut = q => {
    const c = CACTI.find(c => c.p.dot(q) > Math.cos(0.004));
    return Planete.rayonDuSol(q) + (c ? svCact(c) : 0);
  },
  svCact = c => ((c.r * R) / 0.075) * 0.62;
function svPerchoir() {
  const C = vieDesSuricates.C;
  if (!C) return null;
  const L = CACTI.filter(c => c.p.dot(C.f) > Math.cos(0.2));
  return L.length ? L.sort((a, b) => b.p.dot(C.f) - a.p.dot(C.f))[Math.floor(Math.random() * Math.min(3, L.length))].p : null;
}
const svPred = () => [
  ...betes.wolves.filter(w => w.moving || betes.meuteEnChasse()),
  ...(alliances.L && !['dort', 'fuite'].includes(alliances.L.st) ? [alliances.L] : [])
];

/* ---------- les éléphants : la matriarche mène, le petit au milieu ---------- */
function svVa(e, tg, sp, dt) {
  e.tv.copy(tg);
  const d = Sphere.distance(e.p, e.tv);
  if (d < 0.013 || e.bute) {
    e.bute = 0;
    e.moving = 0;
    return true;
  }
  Animal.marcherVers(e, e.tv, Math.min(sp * (1 + clamp((d - 0.12) * 6, 0, 1.4)), sp * 2.2), dt, Planete.convientAuxElephants);
  e.done = false;
  return false;
}
const svRond = (c, r, i, n, a0, out) => Sphere.decaler(c, r, a0 + (i * TAU) / n, out);

/* ---------- les garde-bœufs : l'éléphant lève les insectes, l'oiseau les cueille ---------- */
function svSaute(b, d) {
  b.saut = d + 0.001;
}

/* ---------- le drongo : il prévient, on le croit ; alors il ment (Flower, 2014) ---------- */
function svCri(D, p) {
  D.cri = 1.3;
  Sons.bruit('drongo', D.p);
  if (p) Animal.orienter(D, p, 1);
}

/* ---------- le cobra, et la colonie qui fait front ---------- */

/* ---------- les flamants : des danseurs qui s'accordent sans chef (Kuramoto) ---------- */

const svEau = q => Math.max(R * (1 + Planete.altitude(q)), R - 0.2);

/* ---------- les fous de Bassan : l'un plonge, tous plongent ---------- */

function vieDeLaLagune(dt) {
  if (!savaneEtLagune.on || relief.play) return;
  savaneEtLagune.vivreElephants(dt);
  savaneEtLagune.vivrePuits(dt);
  savaneEtLagune.garder(dt);
  savaneEtLagune.vivreDrongo(dt);
  savaneEtLagune.vivreCobra(dt);
  savaneEtLagune.vivreFlamants(dt);
  savaneEtLagune.vivreFous(dt);
}

/* ---------- le dessin ---------- */

const _sH = new THREE.Matrix4(),
  _sT = new THREE.Matrix4(),
  _sL = new THREE.Matrix4(),
  _sW = new THREE.Matrix4();
/* une chaîne d'articulations : trompe, cou */
function svChaine(m, base, n, len, ang, c, tap = 1, yaw = 0) {
  _sT.copy(base);
  let k = 1;
  for (let i = 0; i < n; i++) {
    Dessin.attacher(_sT, _sL.copy(_sT), 0, i ? len : 0, 0, ang(i), i ? 0 : yaw, 0);
    _sA.copy(_sT);
    if (tap !== 1) _sA.multiply(_sB.makeScale(k, 1, k));
    Dessin.ajouter(m, _sA, c);
    k *= tap;
  }
  return Dessin.attacher(_sT, _sL.copy(_sT), 0, len, 0);
}
const svAiles = (W, base, a, y, z, plie, wd) => {
  for (const s of [0, 1]) {
    const g = s ? -1 : 1;
    /* repliée, l'aile se couche contre le flanc, la pointe vers la queue */
    if (plie) Dessin.attacher(_sW, base, g * wd * 1.18, y - 0.006, z + 0.036, 1.25, g * 1.5, g * -0.1);
    else Dessin.attacher(_sW, base, g * 0.012, y, z, 0, 0, g * a);
    Dessin.ajouter(W[s], _sW);
  }
};
const FLC = [
  [0.5, -0.28, -0.42, -0.05, 0.25],
  [1.55, 0.55, 0.35, 0.3, 0.2],
  [-0.35, -0.95, -0.95, -0.75, -0.6],
  [1.42, 0.02, 0.02, 0.02, 0]
];
const _sc3 = new THREE.Color();
function dessinDeLaLagune(rdt, now) {
  for (const m of svAll) m.count = 0;
  if (!savaneEtLagune.on || relief.play) return;
  const vc = contemplation.vc,
    cv = Regard.cone(0.85),
    k7 = Math.min(1, rdt * 7),
    k3 = Math.min(1, rdt * 3),
    see = p => p.dot(vc) > cv && !Regard.estCache(p),
    lis = (e, k) => {
      if (!e.vp || e.vp.dot(e.p) < 0.9985) e.vp = e.p.clone();
      else Dessin.suivreLeSol(e.vp, e.p, k);
      return e.vp;
    };
  for (const W of savaneEtLagune.W) {
    if (!see(W.p) || W.k <= 0.02) continue;
    const s = 0.35 + 0.65 * W.k,
      sec = W.k >= 1 ? clamp(W.t / 60, 0, 1) : 0;
    Dessin.repereEn(W.p, W.h, Planete.rayonDuSol(W.p) - 0.012, 1.25 * s);
    Dessin.ajouter(svPuM, _zM);
    if (sec > 0.03) {
      Dessin.repereEn(W.p, W.h, Planete.rayonDuSol(W.p) + 0.012, 1.25 * s * (0.35 + 0.65 * sec));
      Dessin.ajouter(svEaM, _zM);
    }
  }
  const G = savaneEtLagune.G;
  if (G)
    for (const e of G.M) {
      if (!see(e.p)) {
        e.vp = null;
        continue;
      }
      lis(e, k7);
      const s = e.sc,
        dort = G.st === 'repos' && !e.moving,
        bas = (dort && e.petit) || (G.fin > 0 && !e.i && G.fin < 7),
        r = gestes.etape(e, rdt, 0.42 * s, { f: bas ? 1 : 0, tp: e.jeu > 0 || e.bar > 0 ? 0.8 : 0 }, 3),
        mv = e.moving,
        sw = Math.sin(now * 1.1 + e.ph);
      /* la trompe : trois angles suffisent (épaule, milieu, bout) */
      let a = -0.12,
        b = 0.05,
        c = 0.1,
        O = 0.25 + 0.22 * Math.sin(now * 2.1 + e.ph),
        hp = 0.04 * Math.sin(now * 0.7 + e.ph),
        hy = mv ? 0 : 0.22 * Math.sin(now * 0.31 + e.ph);
      if (e.bar > 0) {
        const q = Math.min(1, e.bar * 2);
        a = -1.5 * q;
        b = -0.28;
        c = -0.12;
        O = 1.05;
        hp = -0.28 * q;
        hy = 0;
      } else if (G.st === 'cercle' && !e.petit) {
        O = 1.1;
        a = -0.5;
        b = 0.12;
        hp = -0.1;
        hy *= 0.4;
      } else if (
        e.petit &&
        (e.app ?? 1) < 0.6 &&
        naissances.on &&
        !mv &&
        (e.boit || (e.la && G.st === 'broute' && Math.sin(now * 0.3 + e.ph) > 0.2))
      ) {
        /* une trompe, c'est long à apprendre */ a = -0.75 + 0.7 * Math.sin(now * 3.4);
        b = 0.22 * Math.sin(now * 5.1 + 1);
        c = 0.3 * Math.sin(now * 6.3);
        hp = 0.1 * Math.sin(now * 1.7);
        hy = 0.3 * Math.sin(now * 2.2);
        O = 0.7;
      } else if (e.creuse) {
        const q = Math.sin(now * 3.2);
        a = -0.45 - 0.25 * q;
        b = 0.06;
        c = 0.22 + 0.2 * q;
        hp = 0.3;
      } else if (e.boit) {
        const q = Math.sin(now * 0.85 + e.ph) > 0.1;
        if (q) {
          a = -0.25;
          b = 0.42;
          c = 0.5;
          hp = -0.05;
        } else {
          a = -0.4;
          b = 0.1;
          c = 0.05;
          hp = 0.22;
        }
      } else if (e.pou > 0) {
        if (e.pou > 1.25) {
          a = 0.05;
          b = 0.06;
          c = 0.25;
          hp = 0.15;
        } else {
          a = -2;
          b = -0.34;
          c = -0.2;
          hp = -0.25;
        }
      } else if (e.tient) {
        a = -0.95;
        b = -0.08;
        c = 0.12;
      } else if (G.st === 'recueil' && !mv) {
        a = -0.42 + 0.08 * sw;
        b = 0.03 + 0.04 * sw;
        c = 0.12;
        hp = 0.24;
        O = 0.15;
        hy = 0.1 * sw;
      } else if (dort) {
        O = 0.12 + 0.06 * Math.sin(now * 0.8 + e.ph);
        a = 0.06;
        b = 0.02;
        c = 0.12;
        hp = 0.16;
        hy = 0;
      } else if (G.st === 'broute' && e.la) {
        const q = Math.sin(now * 0.75 + e.ph * 2) > 0;
        if (q) {
          a = -0.2;
          b = 0.4;
          c = 0.55;
        } else {
          a = -0.22 + 0.1 * sw;
          b = 0.05;
          c = 0.3;
          hp = 0.2;
        }
      } else if (mv) {
        a = -0.1 + 0.06 * Math.sin(r.ph);
        b = 0.06;
        c = 0.1 + 0.05 * Math.sin(r.ph * 0.5);
      }
      if (e.cax) {
        const q = e.cax.q;
        hp = q.hd || 0;
        hy = q.ny || 0;
        O = q.g ? 0.9 : 0.35 + 0.25 * Math.sin(now * 2.1 + e.ph);
        if (e.cax.k === 'appelle' && hp < -0.35) {
          a = -1.3;
          b = -0.25;
          c = -0.1;
          O = 1;
        } else if (q.tr && e.cax.ph) {
          a = -0.75 + 0.12 * Math.sin(now * 1.7 + e.ph);
          b = 0.1 + 0.1 * Math.sin(now * 1.3);
          c = -0.15;
        } else {
          a = -0.1;
          b = 0.06;
          c = 0.1;
        }
      }
      e.T[0] += (a - e.T[0]) * k3;
      e.T[1] += (b - e.T[1]) * k3;
      e.T[2] += (c - e.T[2]) * k3;
      e.O += (O - e.O) * Math.min(1, rdt * 6);
      e.hp = (e.hp || 0) + (hp - (e.hp || 0)) * k3;
      e.hy = (e.hy || 0) + (hy - (e.hy || 0)) * k3;
      Dessin.repereEn(
        e.vp,
        Dessin.tourDeFace(e.vp, e.head),
        Planete.rayonDuSol(e.vp) - r.f * 0.3 * s + (mv ? Math.abs(Math.sin(r.ph)) * 0.012 * s : 0),
        s,
        0,
        mv ? 0.035 * Math.sin(r.ph) : dort ? 0.012 * sw : 0,
        0,
        1 + 0.008 * Math.sin(now * 1.2 + e.ph)
      );
      const cc = svK[e.petit ? 6 : e.i % 2 ? 0 : 0];
      gestesJustes.poserEn(svElM, svElM.count, r, 0.35 * Math.sin(now * 1.7 + e.ph));
      if (Dessin.ajouter(svElM, _zM, cc) < 0) continue;
      Dessin.attacher(_sH, _zM, 0, 0.8, 0.33, e.hp + (mv ? 0.03 * Math.sin(r.ph * 2) : 0), e.hy, 0);
      if (e.petit) _sH.multiply(_sB.makeScale(1.18, 1.18, 1.18));
      Dessin.ajouter(svElH, _sH, cc);
      if (!e.petit) Dessin.ajouter(svElT, _sH, svK[0]);
      for (const s2 of [0, 1]) {
        const g = s2 ? -1 : 1;
        Dessin.attacher(_sW, _sH, g * 0.125, 0.04, 0.03, 0, g * (1.15 - e.O), 0);
        Dessin.ajouter(svElE[s2], _sW, cc);
      }
      const t1 = e.T[1],
        t2 = e.T[2],
        sy = 0.1 * Math.sin(now * 0.9 + e.ph) * (dort ? 0.3 : 1);
      Dessin.attacher(_sA, _sH, 0, -0.075, 0.235, Math.PI);
      _sW.copy(_sA);
      svChaine(svTrM, _sW, ELN, 0.098, i => (i === 0 ? e.T[0] : i < 4 ? t1 : t2), cc, 0.885, sy);
    }
  for (const b of savaneEtLagune.E) {
    if (!see(b.p)) continue;
    const v = b.st === 'vole';
    Dessin.repereEn(
      b.p,
      Dessin.tourDeFace(b.p, b.h),
      b.y + (b.moving ? 0.012 * Math.abs(Math.sin(now * 11 + b.ph)) : 0),
      1.65,
      v ? 0.12 : b.g > 0 ? 1.05 * Math.sin(Math.PI * clamp(b.g / 0.5, 0, 1)) : b.moving ? 0.06 * Math.sin(now * 11 + b.ph) : 0,
      0,
      v || b.moving ? 0 : 0.35 * Math.sin(Dessin.parPaliers(now * 0.8 + b.ph) * 2.3)
    );
    if (Dessin.ajouter(svGaM, _zM) < 0) continue;
    svAiles(svGaW, _zM, v ? 0.15 + 0.8 * Math.sin(now * 13 + b.ph) : -1.3, 0.098, -0.008, !v, 0.026);
  }
  const D = savaneEtLagune.D;
  if (D && see(D.p)) {
    const v = D.st === 'vole',
      c = D.cri > 0;
    Dessin.repereEn(
      D.p,
      Dessin.tourDeFace(D.p, D.h),
      D.y,
      1.75,
      v ? 0.08 : c ? -0.3 + 0.2 * Math.sin(now * 19) : D.st === 'sol' ? 0.3 + 0.5 * Math.max(0, Math.sin(now * 7)) : -0.18,
      0,
      v || c ? 0 : 0.7 * Math.sin(Dessin.parPaliers(now * 0.7) * 2.1)
    );
    Dessin.ajouter(svDrM, _zM);
    svAiles(svDrW, _zM, v ? 0.1 + 0.85 * Math.sin(now * 16) : c ? -0.6 + 0.3 * Math.sin(now * 23) : -1.25, 0.058, 0, !v, 0.021);
  }
  for (const n of savaneEtLagune.N)
    if (see(n.p)) {
      Dessin.repereEn(n.p, _ic.set(0, 1, 0), Planete.rayonDuSol(n.p), 1.5, 0, 0.3 * Math.sin(now * 8));
      Dessin.ajouter(svLaM, _zM);
    }
  const Q = savaneEtLagune.Q;
  if (Q && Q.st !== 'in' && see(Q.p) && Q.T.length) {
    const T0 = Q.T,
      n = 21,
      gap = 0.0046,
      up = Q.up;
    const at = (s, o) => {
      let i = 0,
        d = 0;
      const lim = T0.length - 1;
      let a = Q.p;
      while (i <= lim) {
        const l = a.distanceTo(T0[i]);
        if (d + l >= s && l > 1e-7)
          return o
            .copy(a)
            .lerp(T0[i], (s - d) / l)
            .normalize();
        d += l;
        a = T0[i++];
      }
      return null;
    };
    const hd = Q.tir > 0 ? Math.sin(Math.PI * clamp(Q.tir / 0.5, 0, 1)) : 0;
    for (let i = 0; i < n; i++) {
      const p = at(i * gap, _oa);
      if (!p) break;
      const q = at(i * gap + 0.002, _ob);
      if (!q) break;
      _ka.copy(p).sub(q);
      if (_ka.lengthSq() < 1e-12) _ka.copy(Q.h);
      Dessin.repereEn(p, _ka.normalize(), Planete.rayonDuSol(p), 1.35 * (i < 2 ? 0.95 : 1.12 - 0.043 * i), 0, 0, 0);
      Dessin.ajouter(svCoM, _zM, svK[i % 3 ? 4 : 5]);
    }
    /* dressé : le cou monte, le capuchon s'ouvre */ Dessin.repereEn(
      Q.p,
      Q.h,
      Planete.rayonDuSol(Q.p),
      1.35,
      0.05 * Math.sin(now * 1.7) * up,
      0,
      0.12 * Math.sin(now * 1.1) * up
    );
    _sH.copy(_zM);
    const N = 5;
    for (let i = 1; i <= N && up > 0.05; i++) {
      const u = i / N;
      Dessin.attacher(_sW, _sH, 0, 0.16 * up * u, (0.03 * Math.sin(u * 2.4) + 0.09 * hd * u) * up, -1.2 * up, 0, 0);
      Dessin.ajouter(svCoM, _sW, svK[4]);
    }
    Dessin.attacher(_sW, _sH, 0, 0.012 + 0.185 * up - 0.05 * hd, 0.03 + (0.0 + 0.12 * hd) * up, 0.25 * up + 0.3 * hd);
    Dessin.ajouter(svCoH, _sW);
    if (up > 0.1) {
      Dessin.attacher(_sA, _sH, 0, 0.135 * up - 0.03 * hd, 0.012 + 0.085 * hd, 0.12 + 0.5 * hd);
      _sA.multiply(_sB.makeScale(0.25 + 0.75 * up, up, 1));
      Dessin.ajouter(svCoC, _sA);
    }
    if (Math.sin(now * 5) > 0.55) {
      Dessin.attacher(_sA, _sW, 0, -0.004, 0.05, 0.15 * Math.sin(now * 40));
      Dessin.ajouter(svCoT, _sA);
    }
  }
  const F = savaneEtLagune.F;
  if (F)
    for (const m of F.M) {
      if (!see(m.p)) {
        m.vp = null;
        continue;
      }
      lis(m, Math.min(1, rdt * 10));
      const v = m.st === 'vole',
        dort = F.st === 'dort' && !m.moving,
        par = F.st === 'parade',
        fi = F.st === 'filtre' && !v,
        s = TAILLES.flamant * m.s,
        ni = m.nid,
        id = v
          ? 3
          : ni
            ? ni.k < 1
              ? m.la && Math.sin(now * 1.3 + m.ph) > -0.3
                ? 1
                : 0
              : m.cv && (dort || Math.sin(now * 0.17 + m.ph) > 0.6)
                ? 2
                : ni.po && m.la && Math.sin(now * 0.6 + m.ph) > -0.2
                  ? 1
                  : 0
            : dort
              ? 2
              : fi && Math.sin(now * 0.23 + m.ph) > -0.72
                ? 1
                : 0;
      if (!m.C) m.C = FLC[0].slice();
      for (let i = 0; i < 5; i++) m.C[i] += (FLC[id][i] - m.C[i]) * Math.min(1, rdt * 3.2);
      m.dq = m.dq || m.vp.clone();
      const dd = m.dq.distanceTo(m.vp) * R;
      m.dq.copy(m.vp);
      if (dd < 0.3) m.w += dd * 13;
      const al = par ? Math.max(0, Math.cos(m.th * 0.5)) ** 14 : 0,
        ck = (m.ck = (m.ck || 0) + ((m.cv && ni ? 1 : 0) - (m.ck || 0)) * Math.min(1, rdt * 2)),
        y = v ? m.y + 0.06 : lerp(m.y + 0.278 * s, R + 0.19, ck),
        pt = v ? 0.06 : fi && id === 1 ? 0.14 : 0;
      m.al = (m.al || 0) + ((al > 0.4 ? 1 : 0) - (m.al || 0)) * Math.min(1, rdt * 9);
      _sc3
        .copy(svK[0])
        .lerp(svK[1], Math.min(1, m.k * 2))
        .lerp(svK[2], clamp(m.k * 1.5 - 0.5, 0, 1));
      if (m.s < 0.85) _sc3.lerp(svK[3], 0.6 * (1 - m.k));
      Dessin.repereEn(m.vp, Dessin.tourDeFace(m.vp, m.h), y + (m.moving && !v ? 0.006 * Math.abs(Math.sin(m.w)) : 0), s, pt, 0, 0);
      if (Dessin.ajouter(svFlM, _zM, _sc3) < 0) continue;
      _sH.copy(_zM);
      /* deux pattes ; endormi, une seule suffit */ if (ck < 0.6)
        for (const g of [1, -1]) {
          let a = v ? 1.45 : m.moving ? 0.42 * Math.sin(m.w + (g > 0 ? 0 : Math.PI)) : 0,
            k = v ? 0 : m.moving ? 0.5 * Math.max(0, Math.cos(m.w + (g > 0 ? 0 : Math.PI))) : 0;
          if (dort && g === (m.i % 2 ? 1 : -1)) {
            a = -0.5;
            k = 2.3;
          }
          Dessin.attacher(_sA, _sH, g * 0.02, -0.025, -0.01, a - pt);
          Dessin.ajouter(svFlL, _sA);
          Dessin.attacher(_sW, _sA, 0, -0.15, 0, k);
          Dessin.ajouter(svFlP, _sW);
        }
      const yaw = par && !m.al ? 1.05 * Math.sin(m.th) : fi && id === 1 ? 0.5 * Math.sin(now * 1.5 + m.ph) : dort ? 0.5 : 0;
      Dessin.attacher(_sW, _sH, 0, 0.015, 0.068);
      const E = svChaine(svFlN, _sW, 5, 0.054, i => m.C[i], _sc3, 0.95, id === 1 ? yaw : yaw * 0.35);
      Dessin.attacher(_sA, E, 0, 0.004, 0, id === 1 ? -0.35 : id === 3 ? -1.45 : id === 2 ? 0.9 : 0.1, id === 1 ? 0 : yaw, 0);
      Dessin.ajouter(svFlH, _sA, _sc3);
      const aw = v ? 0.1 + 0.62 * Math.sin(now * 9 + m.ph) : m.al > 0.05 ? -1.2 + 1.45 * m.al : -1.25;
      svAiles(svFlW, _sH, aw, 0.035, -0.005, !v && m.al < 0.3, 0.041);
    }
  const B = savaneEtLagune.B;
  if (B)
    for (const f of B.F) {
      if (!see(f.p)) {
        f.vp = null;
        continue;
      }
      lis(f, Math.min(1, rdt * 12));
      f.vy = f.vy === undefined || Math.abs(f.vy - f.y) > 1.2 ? f.y : f.vy + (f.y - f.vy) * Math.min(1, rdt * 14);
      const st = f.st,
        pq = st === 'pique',
        so = st === 'sous',
        fl = st === 'flotte',
        u = so ? Math.min(1, f.k / 1.7) : 0;
      let ws = 1.75;
      if (plongee.k > 0.5) ws *= clamp((_oa.copy(f.vp).multiplyScalar(f.vy).distanceTo(camera.position) - 0.12) / 0.3, 0.001, 1);
      const pit = pq ? 0.5 + 0.95 * Math.min(1, f.k / 0.4) : so ? 1.3 - 2.3 * u : st === 'dec' ? -0.3 : fl ? -0.05 : 0.02;
      f.pi = (f.pi || 0) + (pit - (f.pi || 0)) * Math.min(1, rdt * 9);
      Dessin.repereEn(f.vp, Dessin.tourDeFace(f.vp, f.h), f.vy, ws, f.pi, st === 'vol' && B.st === 'cercle' ? -0.35 : 0);
      if (Dessin.ajouter(svFoM, _zM) < 0) continue;
      const bat = st === 'dec' || (st === 'vol' && Math.sin(now * 0.8 + f.i * 0.6) > 0.1);
      svAiles(
        svFoW,
        _zM,
        pq || so ? -0.35 : fl ? -1.15 : bat ? 0.08 + 0.5 * Math.sin(now * 10 + f.i) : 0.1,
        0.012,
        pq || so ? -0.03 : 0.01,
        pq || so || fl,
        0.028
      );
    }
  for (const m of svAll) {
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }
}

/* ---------- la balade, les mots, le carnet ---------- */
