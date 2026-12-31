const _ia = new V3(),
  _ib = new V3(),
  _ic = new V3();

/* --- le lynx --- */
const okLyn = q => Planete.convientALaCourse(q) && !Planete.estDesert(q);

/* --- les nids de merle, et le coucou --- */

const okSable = q => {
  const h = Planete.altitude(q);
  return h > -0.001 && h < 0.03 && !Planete.estMouille(q, 0.008);
};

/* --- départ et simulation --- */
function departDesAlliances() {
  alliances.recommencer();
  if (!cercleDeVie.on) return;
  alliances.on = 1;
  alliances.D = [];
  for (let i = 0; i < alliancesEtRuses.geai; i++) {
    const j = new Geai({
      p: contemplation.vc.clone(),
      h: Sphere.capAuHasard(contemplation.vc),
      st: 'arbre',
      t: rnd(3, 12),
      y: 0,
      id: i,
      ph: rnd(0, 9)
    });
    const t = alliances.arbrePourSePercher(j, contemplation.vc, i < 2 ? 0.4 : 1.2);
    if (!t) break;
    j.tr = t;
    j.p.copy(t.p);
    j.y = alliances.cimeDe(t);
    alliances.J.push(j);
  }
  {
    const q =
      Sphere.autourDe(
        contemplation.vc,
        0.9,
        q => Planete.convientAuxCerfs(q) && Planete.bruitDeForet(q) > 0.04 && Planete.pente(q) < 0.6,
        200
      ) || Sphere.chercherLieu(Planete.convientAuxCerfs);
    if (q)
      alliances.L = new Lynx({
        p: q.clone(),
        vp: q.clone(),
        head: Sphere.capAuHasard(q),
        home: q.clone(),
        st: 'rode',
        t: 0,
        tg: null,
        cd: rnd(5, 20),
        sc: 1.12,
        ph: rnd(0, 9)
      });
  }
  alliancesEtRuses.commencerMarmottes();
  {
    const f = betes.foxes[0],
      ok = q => Planete.convientAuxCerfs(q) && Planete.estLibrePourPousser(q) && !vgBusy(q) && Planete.pente(q) < 0.5,
      q = (f && Sphere.autourDe(f.hc, 0.07, ok, 120)) || Sphere.chercherLieu(ok, 200, contemplation.vc, 0.6);
    if (q) {
      alliances.B = new Blaireau({
        p: q.clone(),
        vp: q.clone(),
        home: q.clone(),
        head: Sphere.capAuHasard(q),
        hh: Sphere.capAuHasard(q),
        st: 'in',
        t: 2,
        sc: 1.18,
        ph: rnd(0, 9)
      });
      if (f) {
        const d = Sphere.autourDe(q, 0.03, q => Planete.convientAuxCerfs(q) && q.dot(alliances.B.home) < Math.cos(0.02), 20);
        if (d) f.hc = d;
      }
    }
  }
  alliances.K = new Coucou({ p: contemplation.vc.clone(), h: Sphere.capAuHasard(contemplation.vc), st: 'loin', t: 0, y: 0, ph: 0 });
  for (let i = 0; i < 2; i++) {
    const b = alliances.choisirLaPlage(contemplation.vc);
    if (!b) continue;
    alliances.P.push(b);
    const q = Sphere.autourDe(b.mer, 0.08, q => Planete.altitude(q) < -0.02, 30) || b.mer;
    alliances.T.push(new Tortue({ p: q.clone(), h: Sphere.capAuHasard(q), b, st: 'mer', t: 0, ph: rnd(0, 9), id: i, br: 0 }));
    for (let k = 0; k < alliancesEtRuses.crabe / 2; k++) {
      const t = Sphere.placeLibre(
        b.p,
        0.055,
        q => Planete.altitude(q) > 0.003 && Planete.altitude(q) < 0.017 && okSable(q),
        alliances.C.map(c => c.tr),
        0.012,
        40
      );
      if (t)
        alliances.C.push({
          p: t.clone(),
          tr: t.clone(),
          b,
          st: 'trou',
          t: rnd(0, 6),
          w: Math.random(),
          f: rnd(0.88, 1.14),
          id: alliances.C.length,
          ph: rnd(0, 9),
          s: rnd(0.85, 1.15),
          g: Math.random() < 0.5 ? 1 : -1
        });
    }
  }
  for (let i = 0; i < alliancesEtRuses.cocc; i++) {
    const r = pick(cercleDeVie.R);
    if (r)
      alliances.X.push({ id: i, r, p: r.p.clone(), y: Planete.rayonDuSol(r.p) + 0.2, st: 'ronce', t: rnd(5, 25), a: rnd(0, TAU), e: 0.7 });
  }
}
function vieDesAlliances(dt) {
  if (!alliances.on || relief.play) return;
  if ((alliances.dT = (alliances.dT || 0) - dt) <= 0) {
    alliances.dT = 0.5;
    alliances.D = [
      ...(alliances.L && !['dort', 'fuite'].includes(alliances.L.st) ? [alliances.L] : []),
      ...(betes.meuteEnChasse() ? betes.wolves : []),
      ...betes.foxes.filter(f => f.st === 'chase' || f.st === 'stalk')
    ];
  }
  if (alliances.onde && (alliances.onde.t += dt) > 1.6) alliances.onde = null;
  alliancesEtRuses.vivreGeai(dt);
  alliances.vivreLynx(dt);
  alliances.vivreMarmottes(dt);
  alliances.vivreBlaireau(dt);
  alliances.vivreNids(dt);
  alliancesEtRuses.vivreTortues(dt);
  alliances.vivreCrabes(dt);
  if ((alliances.tk += dt) > 0.25) {
    alliances.vivrePucerons(alliances.tk);
    alliances.tk = 0;
  }
  for (const x of ruisseauxVivants.X) if (x.sif > 0) x.sif -= dt;
  for (const b of alliances.P)
    if (Planete.altitude(b.p) < 0 && !alliances.O.some(o => o.b === b) && !alliances.H.length) {
      const n = alliances.choisirLaPlage(b.p);
      if (n) {
        b.p.copy(n.p);
        b.mer.copy(n.mer);
        for (const c of alliances.C)
          if (c.b === b) {
            const t = Sphere.autourDe(b.p, 0.05, q => Planete.altitude(q) > 0.003 && okSable(q), 20);
            if (t) {
              c.tr.copy(t);
              c.p.copy(t);
              c.st = 'trou';
            }
          }
      } else break;
    }
}
/* --- maillages --- */
const LYA = '#c9965a',
  LYB = '#efe0c6',
  LYD = '#3b2a1e';
const alLyM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.092, 10, 8), LYA, Forme.place(0, 0.225, 0, 0.82, 0.85, 1.55)],
    [Forme.sphere(0.07, 8, 6), LYB, Forme.place(0, 0.195, 0.02, 0.8, 0.7, 1.5)],
    ...[
      [0.05, 0.27, 0.05],
      [-0.05, 0.265, 0.02],
      [0.045, 0.28, -0.06],
      [-0.05, 0.275, -0.07],
      [0.012, 0.3, -0.01],
      [-0.02, 0.298, 0.06]
    ].map(([x, y, z]) => [Forme.sphere(0.014, 5, 4), LYD, Forme.place(x, y, z, 0.8, 0.5, 1.1)]),
    [Forme.sphere(0.06, 9, 7), LYA, Forme.place(0, 0.325, 0.16, 1.05, 0.95, 1)],
    [Forme.sphere(0.032, 7, 5), LYB, Forme.place(0, 0.305, 0.205, 1.1, 0.75, 0.9)],
    [Forme.sphere(0.01, 5, 4), '#7a3f36', Forme.place(0, 0.318, 0.236)],
    [Forme.cone(0.026, 0.06, 4), LYA, Forme.place(0.04, 0.385, 0.15)],
    [Forme.cone(0.026, 0.06, 4), LYA, Forme.place(-0.04, 0.385, 0.15)],
    [Forme.cone(0.007, 0.05, 4), LYD, Forme.place(0.043, 0.425, 0.15)],
    [Forme.cone(0.007, 0.05, 4), LYD, Forme.place(-0.043, 0.425, 0.15)],
    [Forme.cone(0.022, 0.06, 4), LYB, Forme.place(0.052, 0.29, 0.165, 1, 1, 0.6, Math.PI)],
    [Forme.cone(0.022, 0.06, 4), LYB, Forme.place(-0.052, 0.29, 0.165, 1, 1, 0.6, Math.PI)],
    ...Forme.yeux(0.027, 0.336, 0.208, 0.011),
    ...legs4(0.019, 0.17, 0.045, 0.085, LYA),
    [Forme.cylindre(0.017, 0.02, 0.06, 6), LYA, Forme.place(0, 0.265, -0.155, 1, 1, 1, -0.9)],
    [Forme.sphere(0.02, 6, 5), LYD, Forme.place(0, 0.285, -0.185)]
  ]),
  1,
  0.01
);
monterLeSquelette(alLyM, 'BBBBBBBB' + 'HHHOOOOHH' + 'H'.repeat(Forme.yeux(0.027, 0.336, 0.208, 0.011).length) + 'LLLLTT', {
  cou: [0.06, 0.048],
  n: [0.27, 0.11],
  h: [0.325, 0.15],
  hip: 0.18,
  t: [0.25, -0.13],
  tl: 0.05,
  k: 0.4,
  l: 0.085
});
const BLG = '#8d8f94',
  BLN = '#232428',
  alBlM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.095, 10, 8), BLG, Forme.place(0, 0.125, -0.01, 1, 0.78, 1.5)],
      [Forme.sphere(0.075, 8, 6), BLN, Forme.place(0, 0.09, 0, 1, 0.6, 1.5)],
      [Forme.sphere(0.046, 9, 7), '#f4f1e8', Forme.place(0, 0.135, 0.155, 1, 0.88, 1.35)],
      [Forme.sphere(0.02, 7, 5), '#f4f1e8', Forme.place(0, 0.12, 0.215, 1, 0.85, 1.3)],
      [Forme.sphere(0.0105, 5, 4), '#15151a', Forme.place(0, 0.124, 0.242)],
      [Forme.sphere(0.036, 7, 5), BLN, Forme.place(0.0215, 0.15, 0.162, 0.4, 0.6, 2)],
      [Forme.sphere(0.036, 7, 5), BLN, Forme.place(-0.0215, 0.15, 0.162, 0.4, 0.6, 2)],
      [Forme.cone(0.0145, 0.032, 5), '#f4f1e8', Forme.place(0.037, 0.176, 0.12, 1, 1, 0.7, 0, 0, -0.35)],
      [Forme.cone(0.0145, 0.032, 5), '#f4f1e8', Forme.place(-0.037, 0.176, 0.12, 1, 1, 0.7, 0, 0, 0.35)],
      [Forme.sphere(0.0068, 5, 4), '#ffffff', Forme.place(0.034, 0.156, 0.192)],
      [Forme.sphere(0.0068, 5, 4), '#ffffff', Forme.place(-0.034, 0.156, 0.192)],
      ...legs4(0.021, 0.085, 0.05, 0.08, BLN),
      [Forme.cone(0.022, 0.07, 5), '#c9cbd0', Forme.place(0, 0.13, -0.17, 1, 1, 1, -Math.PI / 2 - 0.2)]
    ]),
    1,
    0.01
  );
monterLeSquelette(alBlM, 'BBHHHHHOOHHLLLLT', {
  cou: [0.05, 0.04, 0.02],
  n: [0.13, 0.09],
  h: [0.14, 0.13],
  hip: 0.09,
  t: [0.13, -0.13],
  tl: 0.06,
  k: 0.4,
  l: 0.042
});
const MAA = '#a87a4c',
  MAB = '#d9b27c',
  MAD = '#4a3322',
  alMaM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.055, 9, 7), MAA, Forme.place(0, 0.06, -0.01, 1, 0.9, 1.45)],
      [Forme.sphere(0.043, 8, 6), MAB, Forme.place(0, 0.045, 0.01, 0.95, 0.8, 1.45)],
      [Forme.sphere(0.036, 8, 6), MAA, Forme.place(0, 0.095, 0.07, 1, 0.92, 1.15)],
      [Forme.sphere(0.02, 6, 5), '#e6d3b0', Forme.place(0, 0.085, 0.103, 1, 0.8, 0.8)],
      [Forme.sphere(0.0068, 5, 4), '#20150f', Forme.place(0, 0.092, 0.12)],
      [Forme.boite(0.012, 0.011, 0.005), '#ffffff', Forme.place(0, 0.073, 0.115)],
      [Forme.sphere(0.0085, 5, 4), '#111111', Forme.place(0.022, 0.105, 0.088)],
      [Forme.sphere(0.0085, 5, 4), '#111111', Forme.place(-0.022, 0.105, 0.088)],
      [Forme.sphere(0.0032, 4, 3), '#ffffff', Forme.place(0.025, 0.108, 0.094)],
      [Forme.sphere(0.0032, 4, 3), '#ffffff', Forme.place(-0.025, 0.108, 0.094)],
      [Forme.sphere(0.011, 5, 4), MAD, Forme.place(0.026, 0.122, 0.055, 0.7, 1, 0.6)],
      [Forme.sphere(0.011, 5, 4), MAD, Forme.place(-0.026, 0.122, 0.055, 0.7, 1, 0.6)],
      [Forme.cylindre(0.011, 0.012, 0.045, 5), MAD, Forme.place(0.032, 0.022, 0.045)],
      [Forme.cylindre(0.011, 0.012, 0.045, 5), MAD, Forme.place(-0.032, 0.022, 0.045)],
      [Forme.cylindre(0.013, 0.014, 0.04, 5), MAA, Forme.place(0.034, 0.02, -0.055)],
      [Forme.cylindre(0.013, 0.014, 0.04, 5), MAA, Forme.place(-0.034, 0.02, -0.055)],
      [Forme.sphere(0.017, 6, 5), MAD, Forme.place(0, 0.05, -0.115, 0.9, 0.7, 2.2)]
    ]),
    7,
    0.008
  );
const alHoM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.1, 12, 6), '#8a6442', Forme.place(0, 0, 0, 1.05, 0.5, 1.05)],
    [Forme.sphere(0.06, 10, 6), '#6f4e32', Forme.place(0.07, 0.008, -0.05, 1, 0.5, 1)],
    [Forme.sphere(0.046, 10, 6), '#1c120b', Forme.place(0, 0.018, 0.068, 1.05, 0.8, 0.6, -0.5)]
  ]),
  5,
  0.009
);

const alGeM = alliancesEtRuses.oiseaux('#cf9a86', '#e3b9a6', 0.06, [
    [Forme.boite(0.008, 0.012, 0.024), '#17171c', Forme.place(0.018, 0.077, 0.057)],
    [Forme.boite(0.008, 0.012, 0.024), '#17171c', Forme.place(-0.018, 0.077, 0.057)],
    [Forme.cone(0.015, 0.032, 5), '#c08a78', Forme.place(0, 0.112, 0.022, 1, 1, 1, -0.7)],
    [Forme.boite(0.028, 0.006, 0.016), '#f6f3ea', Forme.place(0, 0.062, -0.04)]
  ]),
  alKoM = alliancesEtRuses.oiseaux('#8e9aa8', '#f1efe8', 0.095, null);
const alGL = alliancesEtRuses.ondeGravite(1),
  alGR = alliancesEtRuses.ondeGravite(-1),
  alKL = alliances.modeleAile(1),
  alKR = alliances.modeleAile(-1);
const alNiM = Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.TorusGeometry(0.05, 0.02, 6, 12), '#8a6a40', Forme.place(0, 0.015, 0, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.05, 9, 5), '#6e5230', Forme.place(0, 0.004, 0, 1, 0.3, 1)],
      [Forme.cylindre(0.004, 0.004, 0.1, 4), '#a8854f', Forme.place(0.03, 0.024, 0.03, 1, 1, 1, 1.3)],
      [Forme.cylindre(0.004, 0.004, 0.1, 4), '#a8854f', Forme.place(-0.035, 0.022, -0.01, 1, 1, 1, 1.7)]
    ]),
    2,
    0.006
  ),
  alOeM = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.sphere(0.013, 7, 6), '#ffffff', Forme.place(0, 0.012, 0, 0.85, 1.15, 0.85)]]),
    10,
    0.004
  ),
  alPoM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.018, 7, 6), '#ffffff', Forme.place(0, 0.012, 0, 1, 1.15, 1)],
      [Forme.sphere(0.0145, 7, 5), '#ffffff', Forme.place(0, 0.038, 0.004)],
      /* le bec grand ouvert, la gorge rose tournée vers le ciel */
      [Forme.cone(0.0105, 0.02, 7), '#ffb02e', Forme.place(0, 0.054, 0.01, 1, 1, 0.8, Math.PI + 0.35)],
      [Forme.sphere(0.0086, 7, 4), '#ff8f86', Forme.place(0, 0.0628, 0.0132, 1, 0.22, 0.78, 0.35)],
      [Forme.sphere(0.0035, 4, 3), '#111111', Forme.place(0.011, 0.042, 0.009)],
      [Forme.sphere(0.0035, 4, 3), '#111111', Forme.place(-0.011, 0.042, 0.009)]
    ]),
    8,
    0.005
  );
const alToM = Forme.enNombreAvecContour(
    Forme.assembler([
      /* v384 : une carapace en cœur, ses écailles et son rebord, un cou, un bec */
      [Forme.sphere(0.1, 12, 7), '#a89a80', Forme.place(0, 0.034, 0, 0.88, 0.42, 1.1)],
      [Forme.sphere(0.1, 14, 5), '#e6dcc0', Forme.place(0, 0.029, -0.002, 0.96, 0.16, 1.2)],
      [Forme.sphere(0.09, 10, 5), '#efe2b8', Forme.place(0, 0.02, 0, 0.9, 0.26, 1.12)],
      ...[0.07, 0.024, -0.024, -0.068].map((z, i) => [
        Forme.sphere(0.026, 6, 4),
        i % 2 ? '#f6eed6' : '#ffffff',
        Forme.place(0, 0.0715 - z * z * 3.4, z, 0.98, 0.42, 0.88, z * 4.6)
      ]),
      ...[1, -1].flatMap(k =>
        [0.045, -0.004, -0.052].map((z, i) => [
          Forme.sphere(0.03, 6, 4),
          i % 2 ? '#ffffff' : '#f2e8cc',
          Forme.place(k * (0.049 - Math.abs(z) * 0.12), 0.0635 - z * z * 3.4, z, 1, 0.42, 0.82, z * 4.6, 0, -k * 0.55)
        ])
      ),
      [Forme.sphere(0.024, 8, 6), '#dbe6b8', Forme.place(0, 0.036, 0.112, 0.9, 0.8, 1.3)],
      [Forme.sphere(0.03, 9, 7), '#cfe0a8', Forme.place(0, 0.045, 0.143, 0.88, 0.85, 1.12)],
      [Forme.cone(0.013, 0.02, 6), '#8f8a68', Forme.place(0, 0.04, 0.178, 1, 1, 0.8, Math.PI / 2 + 0.35)],
      [Forme.sphere(0.0062, 6, 5), '#111111', Forme.place(0.0215, 0.052, 0.156)],
      [Forme.sphere(0.0062, 6, 5), '#111111', Forme.place(-0.0215, 0.052, 0.156)]
    ]),
    26,
    0.008
  ),
  alToF = Forme.enNombre(
    Poignets.donner(
      Forme.assembler([
        [Forme.sphere(0.05, 8, 5), '#ffffff', Forme.place(0.03, 0, 0, 0.72, 0.2, 0.42)],
        [Forme.sphere(0.05, 9, 5), '#e2dcc4', Forme.place(0.064, 0, -0.014, 0.95, 0.13, 0.34, 0, 0.34, 0)]
      ]),
      0.8
    ),
    104
  );
const alCrM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 10, 7), '#ffffff', Forme.place(0, 0.025, 0, 1.28, 0.56, 0.92)],
      [Forme.sphere(0.024, 9, 5), '#ffffff', Forme.place(0, 0.031, -0.002, 1.2, 0.5, 0.9)],
      ...[1, -1].flatMap(k => [
        Forme.branche(Forme.point(k * 0.009, 0.036, 0.018), Forme.point(k * 0.011, 0.052, 0.02), 0.0028, 0.0024, '#ffd9b0'),
        [Forme.sphere(0.006, 6, 5), '#111111', Forme.place(k * 0.011, 0.056, 0.02)]
      ]),
      ...Modelage.pattes(3, { z0: 0.006, dz: 0.011, x: 0.028, y: 0.022, X: 0.066, h: 0.033, e: 0.35, sol: 0.001, r: 0.0036, c: '#ffffff' })
    ]),
    14,
    0.006
  ),
  alCrP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.004, 0.005, 0.03, 5), '#ffffff', Forme.place(0, 0.012, 0)],
      [Forme.sphere(0.016, 7, 5), '#fff3df', Forme.place(0, 0.034, 0, 0.75, 1.15, 0.6)],
      [Forme.cone(0.0055, 0.02, 4), '#ffffff', Forme.place(0.006, 0.056, 0)],
      [Forme.cone(0.004, 0.015, 4), '#ffffff', Forme.place(-0.006, 0.052, 0)]
    ]),
    28,
    0.005
  ),
  alTrM = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.024, 9, 5), '#c9ab6a', Forme.place(0, 0, 0, 1.2, 0.3, 1.2)],
      [Forme.sphere(0.014, 8, 5), '#4a3820', Forme.place(0, 0.005, 0, 1, 0.22, 1)]
    ]),
    14
  );
const alCoM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.017, 11, 8), '#d8261c', Forme.place(0, 0.006, 0, 1, 0.78, 1.12)],
      [Forme.sphere(0.0103, 8, 6), '#17151a', Forme.place(0, 0.0065, 0.0145, 1.1, 0.85, 0.75)],
      [Forme.sphere(0.0066, 7, 5), '#17151a', Forme.place(0, 0.0055, 0.0215)],
      ...[1, -1].map(k => [Forme.sphere(0.0026, 5, 4), '#f6f0e6', Forme.place(k * 0.0075, 0.01, 0.0195, 1, 0.8, 0.7)]),
      [Forme.sphere(0.0168, 6, 8), '#17151a', Forme.place(0, 0.0064, -0.0008, 0.05, 0.795, 1.12)],
      ...[
        [0.0085, 0.0062, 0.35],
        [-0.0085, 0.0062, 0.35],
        [0.0092, -0.0072, 0.35],
        [-0.0092, -0.0072, 0.35]
      ].map(([x, z]) => [Forme.sphere(0.0036, 6, 4), '#17151a', Forme.place(x, 0.0155, z, 1, 0.35, 1, z * 55, 0, -x * 62)]),
      ...Modelage.pattes(3, {
        z0: 0.009,
        dz: 0.008,
        x: 0.01,
        y: 0.002,
        X: 0.0225,
        h: 0.004,
        e: 0.35,
        sol: -0.005,
        r: 0.0013,
        c: '#17151a'
      }),
      ...Modelage.antennes(0.002, 0.008, 0.0265, 0.007, 0.0006, '#17151a')
    ]),
    6,
    0.004
  ),
  alCoW = Forme.enNombre(
    Forme.assembler([[Forme.boite(0.034, 0.002, 0.016), '#e8eef4', Forme.place(0.02, 0, -0.003)]]),
    12,
    new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.65 })
  ),
  alPuM = Forme.enNombre(Forme.assembler([[Forme.sphere(0.0065, 5, 4), '#8fd14f', Forme.place(0, 0.003, 0, 0.85, 0.8, 1.25)]]), 160),
  alFoM = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0065, 6, 5), '#3a1f16', Forme.place(0, 0.006, -0.009, 0.9, 0.85, 1.2)],
      [Forme.sphere(0.0038, 5, 4), '#4a281c', Forme.place(0, 0.0055, 0.001, 0.8, 0.85, 1.35)],
      [Forme.sphere(0.005, 6, 5), '#3a1f16', Forme.place(0, 0.0065, 0.0095, 1, 0.85, 1)],
      ...Modelage.pattes(3, { z0: 0.0045, dz: 0.0032, x: 0.002, y: 0.005, X: 0.0135, h: 0.0085, e: 0.55, r: 0.0007, c: '#2c1610' }),
      ...Modelage.antennes(0.002, 0.0085, 0.013, 0.009, 0.0005, '#2c1610')
    ]),
    40
  ),
  alGlM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.009, 7, 5), '#b98a3e', Forme.place(0, 0, 0, 0.85, 1.2, 0.85)],
      [Forme.sphere(0.0095, 7, 4), '#6f5230', Forme.place(0, 0.007, 0, 0.95, 0.55, 0.95)]
    ]),
    alliancesEtRuses.geai,
    0.003
  );
const alCol = cercleDeVie.couleurs(
    '#5f8f52',
    '#8a6b3c',
    '#46604a',
    '#e2553a',
    '#3a6fc4',
    '#f0a23c',
    '#7fc4b8',
    '#c9a28a',
    '#8c98a6',
    '#cfe0a8'
  ),
  alAll = [
    alLyM,
    alBlM,
    alMaM,
    alHoM,
    alGeM,
    alKoM,
    alGL,
    alGR,
    alKL,
    alKR,
    alNiM,
    alOeM,
    alPoM,
    alToM,
    alToF,
    alCrM,
    alCrP,
    alTrM,
    alCoM,
    alCoW,
    alPuM,
    alFoM,
    alGlM
  ],
  alOnM = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.02, 5, 40),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })
  );
alOnM.visible = false;
scene.add(alOnM);
function dessinDesAlliances(rdt, now) {
  for (const m of alAll) m.count = 0;
  alOnM.visible = false;
  if (!alliances.on || relief.play) return;
  const vc = contemplation.vc,
    cv = Regard.cone(0.8),
    see = p => p.dot(vc) > cv && !Regard.estCache(p),
    put = Dessin.ajouterSiPlace,
    loc = (x, y, z, s, c, m, ry = 0, rx = 0, rz = 0) => {
      const i = m.count;
      if (i >= m.instanceMatrix.count) return;
      _zW.compose(_ka.set(x, y, z), _kq.setFromEuler(_ke.set(rx, ry, rz)), _kb.set(s, s, s));
      m.setMatrixAt(i, _zR.multiplyMatrices(_zM, _zW));
      if (c) m.setColorAt(i, c);
      m.count++;
    };
  const o = alliances.onde;
  if (o && see(o.p)) {
    alOnM.visible = true;
    const k = o.t / 1.6;
    alOnM.position.copy(o.p).multiplyScalar(o.y + 0.1);
    alOnM.quaternion.setFromUnitVectors(_ic.set(0, 0, 1), o.p);
    alOnM.scale.setScalar(0.15 + 1.5 * k);
    alOnM.material.opacity = 0.5 * (1 - k);
  }
  const L = alliances.L;
  if (L) {
    Dessin.suivreLeSol(L.vp, L.p, Math.min(1, rdt * 7));
    if (see(L.vp)) {
      const dort = L.st === 'dort',
        bas = L.st === 'rampe',
        as = ['affut0', 'affut1', 'toilette'].includes(L.st) && (gjFace(L.p, L.head), true),
        mg = L.st === 'mange',
        go = L.st === 'bond' || L.st === 'fuite',
        r = gestes.etape(L, rdt, 0.18 * L.sc, {
          g: go ? 1 : 0,
          as: as ? 1 : 0,
          f: dort ? 1 : bas ? 0.5 : 0,
          h: dort ? 0.55 : bas ? 0.4 : mg ? 1.25 + 0.12 * Math.sin(now * 6) : L.st === 'toilette' ? 0.5 + 0.2 * Math.sin(now * 5) : 0.05,
          y: dort ? 1.3 : L.st === 'toilette' ? 0.7 : go || bas || mg ? 0 : Dessin.regardVague(now, L.ph, 0.8),
          tp: -0.1
        });
      Dessin.repereEn(
        L.vp,
        Dessin.tourDeFace(L.vp, L.head),
        Planete.rayonDuSol(L.vp) - r.f * 0.13 * L.sc + (go ? Math.abs(Math.sin(r.ph * 0.5)) * 0.07 : 0),
        L.sc,
        0,
        0,
        0,
        dort ? 1 + 0.03 * Math.sin(now * 1.3) : 1
      );
      gestesJustes.poserEn(alLyM, 0, r, bas ? 0.5 * Math.sin(now * 6) : 0.25 * Math.sin(now * 1.2));
      put(alLyM);
    }
  }
  const B = alliances.B;
  if (B) {
    if (see(B.home)) {
      Dessin.repereEn(B.home, B.hh, Planete.rayonDuSol(B.home), 1.5);
      put(alHoM);
    }
    Dessin.suivreLeSol(B.vp, B.p, Math.min(1, rdt * 7));
    if (B.st !== 'in' && see(B.vp)) {
      const f = B.st === 'fouille',
        r = gestes.etape(B, rdt, 0.09 * B.sc, {
          h: f ? 0.75 + 0.25 * Math.sin(now * 9) : B.st === 'seuil' ? -0.2 : 0.2,
          y: f ? 0.3 * Math.sin(now * 4) : Dessin.regardVague(now, B.ph, 0.5),
          f: 0
        });
      Dessin.repereEn(
        B.vp,
        Dessin.tourDeFace(B.vp, B.head),
        Planete.rayonDuSol(B.vp),
        B.sc,
        f ? 0.16 : 0,
        B.moving ? 0.09 * Math.sin(r.ph) : f ? 0.06 * Math.sin(now * 13) : 0
      );
      gestesJustes.poserEn(alBlM, 0, r, 0.2 * Math.sin(now * 2));
      put(alBlM);
    } else B.vp.copy(B.p);
  }
  const Mm = alliances.M;
  if (Mm && Mm.c.dot(vc) > Math.cos(0.9)) {
    for (const t of Mm.T)
      if (see(t.p)) {
        Dessin.repereEn(t.p, Dessin.tourDeFace(t.p, t.h), Planete.rayonDuSol(t.p), 0.95);
        put(alHoM);
      }
    for (const m of Mm.S) {
      if (m.st === 'in' || !see(m.p)) continue;
      const mv = m.moving,
        bx = m.st === 'boxe' ? Math.sin(now * 7 + m.id) : 0;
      m.ry =
        (m.ry || 0) +
        ((m.st === 'garde' ? Math.sin(Dessin.parPaliers(now * 0.5 + m.ph) * 2.7) * 1.1 : 0) - (m.ry || 0)) * Math.min(1, rdt * 4);
      Dessin.repereEn(
        m.p,
        Dessin.tourDeFace(m.p, m.head),
        Planete.rayonDuSol(m.p) + m.up * 0.035 * m.sc + (mv ? Math.abs(Math.sin(now * 13 + m.ph)) * 0.028 : 0),
        1.35 * m.sc,
        -1.15 * m.up + (m.st === 'broute' && !mv ? 0.18 + 0.08 * Math.sin(now * 7 + m.ph) : 0) + bx * 0.16 - (m.cri > 0 ? 0.2 : 0),
        bx * 0.1,
        m.ry * m.up
      );
      put(alMaM);
    }
  }
  const ail = (B2, l, r, m, a, ferme, y) => {
    const i = B2.count - 1;
    if (i < 0) return;
    Dessin.aile(l, i, 1, a, y, ferme);
    Dessin.aile(r, i, -1, a, y, ferme);
    l.count = r.count = B2.count;
  };
  for (const j of alliances.J) {
    if (!see(j.p)) continue;
    const v = j.st === 'vole',
      c = j.cr > 0;
    const jb = j.hauteurDeSaBranche(j.st === 'arbre', j.id * 1.9, rdt);
    Dessin.repereEn(
      jb,
      Dessin.tourDeFace(jb, j.h),
      j.y - 0.05 * j.br,
      1.65,
      v ? 0.1 : c ? -0.25 + 0.25 * Math.sin(now * 16) : j.st === 'sol' ? 0.3 + 0.45 * Math.max(0, Math.sin(now * 5)) : -0.1,
      0,
      !v && !c && j.st === 'arbre' ? 0.8 * Math.sin(Dessin.parPaliers(now * 0.7 + j.ph) * 2.1) : 0
    );
    if (put(alGeM) < 0) continue;
    ail(alGeM, alGL, alGR, j, v ? 0.15 + 0.75 * Math.sin(now * 17 + j.id) : c ? -0.7 + 0.35 * Math.sin(now * 22) : -1.2, !v, 0.055);
    if (j.port) loc(0, 0.078, 0.088, 1.1, null, alGlM);
  }
  const K = alliances.K;
  if (K && K.st !== 'loin' && see(K.p)) {
    const v = K.st === 'vole',
      c = K.ch > 0;
    const kb = K.hauteurDeSaBranche(K.st === 'arbre', 5.2, rdt);
    Dessin.repereEn(
      kb,
      Dessin.tourDeFace(kb, K.h),
      K.y - 0.05 * K.br,
      1.7,
      v ? 0.05 : c ? -0.15 + 0.3 * Math.max(0, Math.sin(((3.2 - K.ch) * TAU) / 1.1)) : K.st === 'nid' ? 0.35 : -0.15
    );
    if (put(alKoM) >= 0) ail(alKoM, alKL, alKR, K, v ? 0.1 + 0.6 * Math.sin(now * 14) : c ? -0.8 : -1.2, !v, 0.055);
  }
  for (const n of batisseurs.nids) {
    if (n.plein || !see(n.p)) continue;
    const [r, y] = Batisseurs.forme(n);
    Dessin.repereEn(
      n.p,
      Dessin.tourDeFace(n.p, n.h),
      Planete.rayonDuSol(n.tr.p) + Dessin.cime(n.tr) - 0.035 + 0.004 * Math.sin(n.u * 14) * n.u,
      1.55 * r,
      0,
      n.m ? 0 : 0.22 * (1 - n.k),
      0,
      y / r
    );
    put(alNiM);
  }
  for (const n of alliances.N) {
    if (!see(n.p)) continue;
    Dessin.repereEn(n.p, Dessin.tourDeFace(n.p, n.h), Planete.rayonDuSol(n.tr.p) + Dessin.cime(n.tr) - 0.035, 1.55);
    put(alNiM);
    if (n.st === 'oeufs')
      for (let i = 0; i < n.n; i++) {
        const a = (i * TAU) / 4 + 0.5;
        loc(Math.cos(a) * 0.017, 0.016, Math.sin(a) * 0.017, n.cou && !i ? 1.3 : 1, n.cou && !i ? alCol[7] : alCol[6], alOeM, a);
      }
    else
      for (let i = 0; i < n.n; i++) {
        const a = (i * TAU) / 4 + 0.5,
          g = n.cou ? 0.9 + 1.5 * Math.min(1, n.t / 60) : 0.7 + 0.45 * Math.min(1, n.t / 60),
          q = n.cou ? 0 : 0.02,
          bq = n.bq > 0 || Math.sin(now * 0.8 + i) > 0.5;
        loc(
          Math.cos(a) * q,
          0.012 + (bq ? 0.006 * Math.abs(Math.sin(now * 14 + i)) : 0),
          Math.sin(a) * q,
          g,
          n.cou ? alCol[8] : alCol[7],
          alPoM,
          0.3 * Math.sin(now + i),
          bq ? -0.15 : 0.25
        );
      }
  }
  const tor = (x, s, y, pit, am, vt, cc) => {
    Dessin.repereEn(x.p, Dessin.tourDeFace(x.p, x.h), y, s, pit, 0.1 * Math.sin(now * vt + x.ph) * am);
    put(alToM, cc);
    for (const k of [1, -1]) {
      const w = Math.sin(now * vt + x.ph + (k > 0 ? 0 : Math.PI * (am > 0.5 ? 1 : 0)));
      loc(
        k * 0.062,
        0.028,
        0.055,
        1.25,
        alCol[9],
        alToF,
        k > 0 ? -0.35 + 0.5 * w : Math.PI + 0.35 + 0.5 * -w,
        0,
        k * 0.25 * (am > 0.5 ? w : Math.sin(now * vt * 0.6 + x.ph))
      );
      loc(k * 0.055, 0.025, -0.075, 0.75, alCol[9], alToF, k > 0 ? 0.6 + 0.3 * w : Math.PI - 0.6 - 0.3 * w);
    }
  };
  for (const t of alliances.T) {
    if (!see(t.p)) continue;
    const h = Planete.altitude(t.p),
      eau = h < 0.001,
      y = eau ? Math.max(R - 0.035 - 0.1 * (1 - (t.st === 'mer' ? t.br : 1)), Planete.rayonDuSol(t.p)) : Planete.rayonDuSol(t.p);
    tor(t, 1.75, y, t.st === 'pond' ? -0.12 : 0, t.st === 'mer' ? 0.4 : 1, t.st === 'pond' ? 5 : eau ? 1.6 : 3, alCol[t.id]);
  }
  for (const x of alliances.H)
    if (see(x.p))
      tor(
        x,
        0.5,
        x.st === 'nage' ? R - 0.008 - 0.004 * x.t : Planete.rayonDuSol(x.p) + (x.st === 'pris' ? 0.07 : 0.002),
        0,
        1,
        13,
        alCol[2]
      );
  for (const c of alliances.C) {
    if (!see(c.tr)) continue;
    if (Planete.altitude(c.tr) > 0) {
      Dessin.repereEn(c.tr, _kc.set(0, 1, 0), Planete.rayonDuSol(c.tr), 1.1);
      put(alTrM);
    }
    if (c.st === 'trou') continue;
    if (!c.d) c.d = Sphere.capAuHasard(c.p);
    _kc.crossVectors(c.p, c.d).normalize();
    if (c.st === 'signe') {
      _kc.copy(c.b.mer).addScaledVector(c.p, -c.p.dot(c.b.mer)).normalize();
    }
    const u = ((c.w % 1) + 1) % 1,
      w = c.st === 'signe' ? Math.pow(Math.max(0, Math.sin(u * TAU)), 0.7) : 0;
    Dessin.repereEn(
      c.p,
      _kc,
      Planete.rayonDuSol(c.p) + (c.moving ? 0.006 * Math.abs(Math.sin(now * 22 + c.id)) : 0.012 * w),
      1.45 * c.s,
      -0.12 * w,
      c.moving ? 0.1 * Math.sin(now * 22 + c.id) : 0
    );
    const cc = alCol[3 + (c.id % 3)];
    put(alCrM, cc);
    const g = c.g;
    loc(g * 0.043, 0.024 + 0.012 * w, 0.016, 1.55, cc, alCrP, 0, 0.5 - 0.5 * w, -g * (0.95 - 1.15 * w));
    loc(-g * 0.036, 0.02, 0.022, 0.7, cc, alCrP, 0, 0.8 - (c.mange > 0 ? 0.55 + 0.45 * Math.sin(now * 7) : 0), g * 0.5);
  }
  const sur = (r, a, e, m, s, ry, c) => {
    const q = 0.122,
      x = Math.cos(a) * Math.cos(e) * q * 1.1,
      y = 0.072 + Math.sin(e) * q * 0.86,
      z = Math.sin(a) * Math.cos(e) * q * 1.1;
    const i = m.count;
    if (i >= m.instanceMatrix.count) return;
    _kb.set(x, (y - 0.072) * 1.35, z).normalize();
    _kq.setFromUnitVectors(_ic.set(0, 1, 0), _kb).multiply(_iq.setFromAxisAngle(_ic, ry));
    _zW.compose(_ka.set(x, y, z), _kq, _kb.set(s, s, s));
    m.setMatrixAt(i, _zR.multiplyMatrices(_zM, _zW));
    if (c) m.setColorAt(i, c);
    m.count++;
  };
  for (const r of cercleDeVie.R) {
    const xs = alliances.X.filter(x => x.r === r && x.st === 'ronce');
    if (!see(r.p) || r.k < 0.5 || !(r.pu > 0.04 || xs.length)) continue;
    Dessin.repereEn(
      r.p,
      Dessin.tourDeFace(r.p, r.h),
      Planete.rayonDuSol(r.p),
      1.5 * r.sc * r.k,
      0.02 * leVent * Math.sin(now * 1.5 + r.ag)
    );
    const n = Math.round((r.pu || 0) * 22);
    for (let i = 0; i < n; i++)
      sur(r, i * 0.31 + Math.floor(i / 7) * 1.9, 0.55 + 0.16 * (i % 3) + 0.1 * Math.sin(i * 7), alPuM, 1, i * 2.1);
    const f = Math.round((r.ga || 0) * 5);
    for (let i = 0; i < f; i++) {
      const v = r.fur > 0 ? 3 : 1;
      sur(r, i * 1.25 + 0.5 * Math.sin(now * 0.5 * v + i), 0.55 + 0.3 * Math.sin(now * 0.37 * v + i * 2), alFoM, 1.25, now * 0.5 + i);
    }
    for (const x of xs) sur(r, x.a, x.e, alCoM, 1.25, now * 0.3 + x.id);
  }
  for (const x of alliances.X) {
    if (x.st === 'ronce' || !see(x.p)) continue;
    const v = x.st === 'vole';
    _kc.copy(v ? x.to : x.p).addScaledVector(x.p, -x.p.dot(v ? x.to : x.p));
    if (_kc.lengthSq() < 1e-9) _kc.copy(_ic.set(0, 1, 0));
    Dessin.repereEn(x.p, _kc.clone().normalize(), x.y, 1.75, v ? -0.3 : 0);
    put(alCoM);
    if (v)
      for (const k of [0, 1])
        loc(k ? -0.004 : 0.004, 0.018, 0, 1, null, alCoW, k ? Math.PI : 0, 0, (k ? -1 : 1) * 0.7 * Math.sin(now * 45));
  }
  for (const m of alAll)
    if (m.count) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
}
const _iq = new THREE.Quaternion();
