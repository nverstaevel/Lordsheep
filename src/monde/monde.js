/* ---------- Monde ---------- */
class TeintesDeNuit {
  c = null;

  herbe(p, amount) {
    if ((this.c && this.c.dot(p) > 0.9982) || (ileVolcan.on && ileVolcan.c.dot(p) > 0.98)) return null;
    if (
      herbes.length >= MAXG ||
      Planete.estDesert(p) ||
      Planete.estPolaire(p) ||
      colonies.some(c => c.field && c.field.p.dot(p) > Math.cos(0.09))
    )
      return null;
    const g = {
      p: p.clone(),
      amount,
      tufts: [],
      h: [],
      hp: 1,
      wet: 0,
      nw: Planete.estMouille(p, 0.07) || !!Sphere.autourDe(p, 0.14, q => Planete.altitude(q) < 0, 16)
    };
    for (let i = 0; i < 5; i++) g.tufts.push(Sphere.decaler(p, rnd(0, 0.02), rnd(0, TAU), new V3()));
    g.h = g.tufts.map(t => Math.max(Planete.altitude(t), 0));
    herbes.push(g);
    return g;
  }
}
const teintesDeNuit = new TeintesDeNuit();

/* le jour, « rentrer » = flâner autour de la bergerie, dehors (on sort par la porte, on ne traverse pas les murs) */
const BARN_R = 0.1;
function dayLoiter(s, c, dt, sp) {
  const dc = Math.acos(clamp(s.p.dot(c.p), -1, 1));
  if (!s.tg || s.tg.dot(c.p) > Math.cos(BARN_R))
    s.tg =
      Sphere.autourDe(c.p, 0.15, q => Planete.estTerre(q) && q.dot(c.p) < Math.cos(BARN_R + 0.008), 20) ||
      (c.door && c.door.clone()) ||
      c.p.clone();
  if (c.door && dc < BARN_R) {
    Animal.marcherVers(s, c.door, sp * 0.6, dt, () => true);
    s.done = false;
    return;
  }
  if (Animal.marcherVers(s, s.tg, sp * 0.5, dt, q => Planete.estTerre(q) && q.dot(c.p) < Math.cos(BARN_R - 0.004))) s.tg = null;
}
const okTree = q => {
  const h = Planete.altitude(q);
  return (
    !Planete.estMouille(q, 0.013) &&
    h > 0.03 &&
    h < 0.12 &&
    Planete.bruitDeForet(q) > 0.08 &&
    !Planete.estPolaire(q) &&
    !Planete.estDesert(q) &&
    !(relief.on && Planete.estTropRaide(q))
  );
};
const okRock = q => {
  const h = Planete.altitude(q);
  return !Planete.estMouille(q, 0.017) && h > 0.09 && h < 0.18;
};
function addRes(list, max, p, amt) {
  if (list.length >= max) return;
  list.push({ p, amt, h: Math.max(Planete.altitude(p), 0), s: rnd(0.8, 1.25), r: rnd(0, TAU), vig: 3, wet: 0 });
}
const coloniesGroup = new THREE.Group();
scene.add(coloniesGroup);
class PetitsMotifs {
  floor = Forme.cylindre(0.95, 0.98, 0.05, 28);
  post = Forme.cylindre(0.045, 0.055, 1.02, 7);
  back = new THREE.CylinderGeometry(0.9, 0.9, 0.42, 22, 1, true, Math.PI - 1.35, 2.7);
  beam = Forme.cylindre(0.03, 0.03, 1.75, 6);
  roof = Forme.cone(1.18, 0.62, 24);
  trough = Forme.boite(0.62, 0.13, 0.2);
  hay = Forme.sphere(0.2, 12, 8);
  slat = Forme.cylindre(0.012, 0.012, 0.34, 5);
  soil = Forme.boite(1.15, 0.05, 0.85);
  furrow = Forme.boite(1.1, 0.035, 0.05);
  fpost = Forme.cylindre(0.025, 0.025, 0.22, 5);

  poserGrange(c) {
    const g = new THREE.Group();
    place(g, c.p);
    g.rotateY(c.rot);
    g.add(part(this.floor, '#e6c66a', 0, 0.0, 0));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.52;
      g.add(Forme.contour(part(this.post, '#8b5a2b', Math.sin(a) * 0.88, 0.51, Math.cos(a) * 0.88), 1.15));
    }
    const w = new THREE.Mesh(this.back, Forme.matiereBD({ color: '#f3e2bd', side: THREE.DoubleSide }));
    w.position.y = 0.21;
    g.add(w);
    g.add(Forme.contour(part(this.trough, '#8b5a2b', 0, 0.07, -0.62), 1.08));
    for (let i = 0; i < 5; i++) g.add(part(this.slat, '#a8743f', -0.24 + i * 0.12, 0.3, -0.72));
    const hay = Forme.contour(part(this.hay, '#f0d26a', 0, 0.15, -0.62), 1.08);
    g.add(hay);
    c.hayM = hay;
    const rm = Forme.matiereBD({ color: '#e3b04e', transparent: true });
    const roof = new THREE.Mesh(this.roof, rm);
    roof.position.y = 1.33;
    const ri = new THREE.Mesh(this.roof, inkMat);
    ri.scale.setScalar(1.04);
    roof.add(ri);
    g.add(roof);
    c.roofM = roof;
    c.roofI = ri;
    const top = new THREE.Group();
    top.position.y = 1.62;
    top.add(Forme.contour(part(geometries.knob, '#b98428', 0, 0.04, 0), 1.2));
    top.add(part(geometries.pole, '#6b3f1f', 0, 0.3, 0));
    top.add(Forme.contour(part(geometries.flag, c.ui, 0, 0.48, 0.085), 1.15));
    top.scale.setScalar(1.6);
    top.position.y = 0.3;
    roof.add(top);
    g.updateMatrixWorld(true);
    c.manger = new V3(0, 0, -0.6).applyMatrix4(g.matrixWorld).normalize();
    c.door = new V3(0, 0, 1.35).applyMatrix4(g.matrixWorld).normalize();
    c.inner = new V3(0, 0, 0.45).applyMatrix4(g.matrixWorld).normalize();
    return g;
  }

  maillage(c) {
    const f = c.field,
      g = new THREE.Group();
    place(g, f.p);
    g.rotateY(c.rot);
    g.add(part(this.soil, '#8a6a3c', 0, 0.0, 0));
    for (let i = 0; i < 5; i++) g.add(part(this.furrow, '#6e5230', 0, 0.03, -0.34 + i * 0.17));
    for (const [x, z] of [
      [-0.6, -0.45],
      [0.6, -0.45],
      [-0.6, 0.45],
      [0.6, 0.45],
      [0, -0.45],
      [0, 0.45]
    ])
      g.add(Forme.contour(part(this.fpost, '#a8743f', x, 0.1, z), 1.2));
    g.scale.setScalar(1.5);
    g.updateMatrixWorld(true);
    f.pts = [];
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 5; j++)
        f.pts.push(new V3(-0.5 + i * 0.111 + (j % 2) * 0.04, 0, -0.34 + j * 0.17).applyMatrix4(g.matrixWorld).normalize());
    return g;
  }
}
const petitsMotifs = new PetitsMotifs();

function ensureField(c) {
  if (c.field || !c.tech.has('agri')) return;
  let best = null;
  for (const so of soils)
    if (soilFert(so) > 0 && so.p.dot(c.p) > Math.cos(0.45) && so.p.dot(c.p) < Math.cos(0.12) && (!best || so.p.dot(c.p) > best.p.dot(c.p)))
      best = so;
  if (!best) return;
  const q = best.p.clone();
  c.field = { p: q, g: 0, sown: false, stock: 0, tend: 0 };
  soils = soils.filter(o => o !== best);
  arbres = arbres.filter(t => t.p.dot(q) < Math.cos(0.1));
  rochers = rochers.filter(t => t.p.dot(q) < Math.cos(0.1));
  herbes = herbes.filter(t => t.p.dot(q) < Math.cos(0.09));
  fxPuff(q, '#c9a46b');
  onomatopee('UN CHAMP !', q, '#f0d26a', 1.1);
}

class TracesAuSol {
  leg = Forme.cylindre(0.025, 0.03, 0.3, 6);
  body = Forme.boite(0.36, 0.26, 0.3);
  roofC = Forme.cone(0.3, 0.22, 4);
  long = Forme.boite(0.52, 0.22, 0.3);
  flat = Forme.boite(0.58, 0.04, 0.36);
  ring = Forme.cylindre(0.13, 0.14, 0.13, 12);
  post2 = Forme.cylindre(0.018, 0.018, 0.3, 5);
  roofS = Forme.cone(0.16, 0.1, 6);
  tow = Forme.cylindre(0.13, 0.17, 0.46, 10);
  blade = Forme.boite(0.04, 0.42, 0.012);
  hub = Forme.sphere(0.04, 8, 6);
  stone = Forme.boite(0.3, 0.16, 0.2);
  orb = Forme.sphere(0.06, 10, 8);
  sand = Forme.cylindre(0.34, 0.34, 0.02, 20);
  stake = Forme.cylindre(0.016, 0.02, 0.14, 5);
  flower = Forme.sphere(0.03, 6, 5);
  log = Forme.cylindre(0.04, 0.04, 0.3, 6);

  maillage(t, c) {
    const g = new THREE.Group();
    if (t === 'grenier') {
      for (const [x, z] of [
        [-0.14, -0.11],
        [0.14, -0.11],
        [-0.14, 0.11],
        [0.14, 0.11]
      ])
        g.add(Forme.contour(part(this.leg, '#6b4a2b', x, 0.15, z), 1.2));
      g.add(Forme.contour(part(this.body, '#b07a42', 0, 0.43, 0), 1.06));
      const r = Forme.contour(part(this.roofC, '#e3b04e', 0, 0.67, 0), 1.06);
      r.rotation.y = Math.PI / 4;
      r.scale.set(1.25, 1, 1.05);
      g.add(r);
      g.add(part(petitsMotifs.hay, '#f0d26a', 0, 0.38, 0.17));
    } else if (t === 'entrepot') {
      g.add(Forme.contour(part(this.long, '#c9a46b', 0, 0.11, 0), 1.06));
      g.add(Forme.contour(part(this.flat, '#7a5230', 0, 0.24, 0), 1.06));
      for (let i = 0; i < 3; i++) {
        const l = Forme.contour(part(this.log, '#8a5a32', -0.12 + i * 0.12, 0.05, 0.22), 1.15);
        l.rotation.z = Math.PI / 2;
        g.add(l);
      }
      g.add(Forme.contour(part(this.hub, '#9a9a9a', 0.2, 0.05, -0.2), 1.1));
    } else if (t === 'puits') {
      g.add(Forme.contour(part(this.ring, '#a8a39a', 0, 0.065, 0), 1.08));
      const w = part(Forme.cylindre(0.11, 0.11, 0.01, 12), '#4c86d8', 0, 0.125, 0);
      g.add(w);
      for (const x of [-0.11, 0.11]) g.add(Forme.contour(part(this.post2, '#6b4a2b', x, 0.2, 0), 1.2));
      g.add(Forme.contour(part(this.roofS, '#c0392b', 0, 0.4, 0), 1.08));
    } else if (t === 'moulin') {
      g.add(Forme.contour(part(this.tow, '#f3e2bd', 0, 0.23, 0), 1.05));
      g.add(Forme.contour(part(Forme.cone(0.2, 0.2, 10), '#c0392b', 0, 0.56, 0), 1.06));
      const b = new THREE.Group();
      b.position.set(0, 0.42, 0.19);
      for (let i = 0; i < 4; i++) {
        const x = Forme.contour(part(this.blade, '#ffffff', 0, 0.21, 0), 1.15);
        const piv = new THREE.Group();
        piv.rotation.z = (i * Math.PI) / 2;
        piv.add(x);
        b.add(piv);
      }
      b.add(Forme.contour(part(this.hub, '#6b4a2b', 0, 0, 0), 1.1));
      g.add(b);
      mills.push(b);
    } else if (t === 'autel') {
      g.add(Forme.contour(part(this.stone, '#d8d2c8', 0, 0.08, 0), 1.08));
      g.add(Forme.contour(part(Forme.boite(0.36, 0.04, 0.24), '#b8b1a6', 0, 0.18, 0), 1.06));
      g.add(part(this.orb, '#ffd23f', 0, 0.26, 0));
      g.add(part(Forme.cone(0.05, 0.12, 6), '#ff9a3c', 0.1, 0.26, 0));
    } else if (t === 'arene') {
      g.add(part(this.sand, '#e8d5a0', 0, 0.01, 0));
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        g.add(Forme.contour(part(this.stake, '#8b5a2b', Math.cos(a) * 0.32, 0.07, Math.sin(a) * 0.32), 1.2));
      }
      g.add(Forme.contour(part(geometries.flag, '#e0452f', 0.05, 0.32, 0), 1.2));
      g.add(part(geometries.pole, '#6b3f1f', 0, 0.2, 0));
    } else if (t === 'jardin') {
      g.add(part(Forme.cylindre(0.3, 0.3, 0.02, 18), '#5fbf4a', 0, 0.01, 0));
      for (let i = 0; i < 16; i++) {
        const a = rnd(0, TAU),
          r = rnd(0.03, 0.27);
        g.add(part(this.flower, ['#ff8fc0', '#ffe14a', '#ffffff', '#c89bff'][i % 4], Math.cos(a) * r, 0.04, Math.sin(a) * r));
      }
      for (const x of [-0.3, 0.3]) g.add(Forme.contour(part(this.stake, '#a8743f', x, 0.06, 0), 1.2));
    }
    g.scale.setScalar(1.5);
    return g;
  }
}
const tracesAuSol = new TracesAuSol();
const mills = [];

function buildHome(c) {
  if (c.g) coloniesGroup.remove(c.g);
  const g = new THREE.Group();
  g.add(petitsMotifs.poserGrange(c));
  ensureField(c);
  if (c.field) g.add(petitsMotifs.maillage(c));
  const ring = (r, n, mk, lift) => {
    for (let i = 0; i < n; i++) {
      const bb = (i / n) * TAU,
        q = Sphere.decaler(c.p, r, bb, new V3());
      if (Planete.altitude(q) < NIVEAU_DES_TERRES) continue;
      const m = mk();
      placeT(m, q, tangentAt(c.p, bb, new V3()), lift);
      g.add(m);
    }
  };
  ring(
    PR_BASE,
    26,
    () => {
      const m = geometries.maillage();
      m.scale.set(0.6, 0.55, 0.6);
      return m;
    },
    0.08
  );
  if (c.bld.muraille) ring(PR_MUR, 44, () => Forme.contour(part(geometries.seg, '#c4bba9'), 1.06), 0.17);
  else if (c.bld.palissade)
    ring(
      PR_PAL,
      60,
      () => {
        const m = geometries.maillage();
        m.scale.set(1.3, 1.25, 1.3);
        return m;
      },
      0.19
    );
  for (const x of c.blds) {
    const m =
      x.t === 'maison'
        ? geometries.poserHutte(1.6)
        : x.t === 'tour'
          ? geometries.poserTour(c.ui)
          : x.t === 'marche'
            ? geometries.poserMarche(c.ui)
            : tracesAuSol.maillage(x.t, c);
    place(m, x.p);
    m.rotateY(x.p.x * 40);
    g.add(m);
  }
  if (c.rites.size) {
    c.totem =
      c.totem ||
      Sphere.autourDe(c.p, 0.065, q => Planete.estTerre(q) && q.dot(c.p) < Math.cos(0.045), 40) ||
      Sphere.decaler(c.p, 0.055, 1, new V3());
    const t = new THREE.Group();
    t.add(Forme.contour(part(geometries.totemPole, '#8b5a2b', 0, 0.22, 0), 1.15));
    [
      [0.1, '#aaa398'],
      [0.19, '#938c82'],
      [0.27, '#aaa398']
    ]
      .slice(0, 1 + c.rites.size)
      .forEach(([y, col], k) => t.add(Forme.contour(part(geometries.totemStone, col, 0, y + 0.06, 0), 1.1)));
    t.add(Forme.contour(part(geometries.flag, c.ui, 0.05, 0.4, 0), 1.2));
    t.add(Forme.contour(part(geometries.knob, '#ffd23f', 0, 0.46, 0), 1.2));
    place(t, c.totem);
    t.scale.setScalar(1.5);
    g.add(t);
  }
  WAYK.forEach((k, j) => {
    const n = wayTier(c, k);
    if (!n) return;
    const f = new THREE.Group();
    f.add(Forme.contour(part(geometries.totemPole, '#6b4a2b', 0, 0.22, 0), 1.15));
    f.add(Forme.contour(part(geometries.flag, WAYS[k].c, 0.05, 0.4, 0), 1.2));
    if (c.doct === k) f.add(Forme.contour(part(geometries.knob, '#ffd23f', 0, 0.46, 0), 1.2));
    const q = Sphere.decaler(c.p, 0.058, 2.3 + j * 0.42, new V3());
    place(f, q);
    f.scale.setScalar(c.doct === k ? 2.6 : 1 + 0.25 * n);
    g.add(f);
  });
  if (c.site) {
    const m = new THREE.LineSegments(geometries.scaffold, new THREE.LineBasicMaterial({ color: '#6b3f1f' }));
    place(m, c.site.p);
    m.scale.set(1.6, 0.1, 1.6);
    c.siteMesh = m;
    g.add(m);
  } else c.siteMesh = null;
  coloniesGroup.add(g);
  c.g = g;
}
function buildDen(d) {
  if (d.g) coloniesGroup.remove(d.g);
  const g = new THREE.Group(),
    base = new THREE.Group();
  place(base, d.p);
  g.add(base);
  const m = Forme.contour(part(geometries.mound, '#8a6a4c', 0, 0.02, 0), 1.06);
  m.scale.set(1.7, 0.85, 1.5);
  base.add(m);
  const hole = part(geometries.mound, ENCRE, 0, 0.1, 0.5);
  hole.scale.set(0.42, 0.38, 0.12);
  base.add(hole);
  for (let i = 0; i < 5; i++) {
    const b = Forme.contour(part(geometries.bone, '#f4ecd8', Math.cos(i * 1.3) * 0.75, 0.03, Math.sin(i * 1.3) * 0.75 + 0.2), 1.2);
    b.rotation.y = i;
    base.add(b);
  }
  const tents = [0, 2, 4, 6][d.stage];
  for (let i = 0; i < tents; i++) {
    const q = Sphere.decaler(d.p, 0.08 + (i % 2) * 0.03, i * 2.1, new V3());
    if (!Planete.estTerre(q)) continue;
    const t = Forme.contour(part(geometries.tent, i % 2 ? '#7a5a3a' : '#5e4630'), 1.07);
    place(t, q, 0.21);
    g.add(t);
  }
  if (d.stage >= 3) {
    const t = Forme.contour(part(geometries.totem, '#5a3c28'), 1.15);
    place(t, Sphere.decaler(d.p, 0.05, 0, new V3()), 0.4);
    g.add(t);
    const s = Forme.contour(part(geometries.skull, '#f4ecd8'), 1.15);
    place(s, Sphere.decaler(d.p, 0.05, 0, new V3()), 0.84);
    g.add(s);
  }
  coloniesGroup.add(g);
  d.g = g;
}
const mkCol = (i, p) => ({
  ...COLDEF[i],
  p,
  rot: rnd(0, TAU),
  era: 0,
  pop: 0,
  res: { bois: 0, pierre: 0, laine: 0, foin: 16 },
  bld: {
    maison: 0,
    palissade: 0,
    tour: 0,
    marche: 0,
    muraille: 0,
    grenier: 0,
    entrepot: 0,
    puits: 0,
    moulin: 0,
    autel: 0,
    arene: 0,
    jardin: 0
  },
  blds: [],
  way: { agr: 0, pac: 0, coo: 0 },
  doct: null,
  tech: new Set(['bois']),
  prac: new Array(NA).fill(0),
  trades: 0,
  repel: 0,
  palHp: 0,
  site: null,
  tr: new Set(),
  q: new Float32Array(8 * NA),
  need: new Float32Array(NA),
  alertT: 0,
  piety: 0.6,
  prayer: null,
  prayT: 20 + i * 14,
  lastK: null,
  dep: { bois: 0, pierre: 0, foin: 0 },
  field: null,
  fedT: -99,
  births: 0,
  swims: 0,
  wk: 0,
  water: !!Sphere.autourDe(p, 0.4, q => Planete.altitude(q) < -0.01, 60),
  div: new Float32Array(8 * NA),
  nat: new Float32Array(8 * NA),
  divN: new Float32Array(8 * NA),
  natN: new Float32Array(8 * NA),
  rites: new Map(),
  taboos: new Set(),
  riteT: 40,
  totem: null
});
const mkDen = (i, p) => ({
  name: DENDEF[i],
  p,
  pk: {},
  know: new Set(),
  food: 2,
  kills: 0,
  stage: 0,
  q: new Float32Array(8 * WNA),
  spawnT: 35 + i * 15
});
function newWorld(o = {}) {
  const NC = o.cols ?? 3,
    ND = o.dens ?? 2,
    NS = o.sheep ?? 6;
  const spots = [];
  for (let i = 0; i < 4000 && spots.length < NC; i++) {
    const p = Sphere.lieuAuHasard(),
      h = Planete.altitude(p);
    if (h < 0.02 || h > 0.07 || Planete.estPolaire(p)) continue;
    let ok = true;
    for (let k = 0; k < 8; k++) if (!Planete.estTerre(Sphere.decaler(p, 0.2, (k / 8) * TAU, _q))) ok = false;
    for (const s of spots) if (s.dot(p) > Math.cos(1.1)) ok = false;
    if (ok) spots.push(p);
  }
  while (spots.length < NC) spots.push(Sphere.lieuAuHasard());
  colonies = spots.map((p, i) => mkCol(i, p));
  const dsp = [];
  for (let i = 0; i < 6000 && dsp.length < ND; i++) {
    const p = Sphere.lieuAuHasard(),
      h = Planete.altitude(p);
    if (h < 0.03 || h > 0.1 || Planete.estPolaire(p)) continue;
    if (colonies.some(c => c.p.dot(p) > Math.cos(0.85))) continue;
    if (dsp.some(d => d.dot(p) > Math.cos(1))) continue;
    dsp.push(p);
  }
  while (dsp.length < ND) dsp.push(Sphere.lieuAuHasard());
  tanieres = dsp.map((p, i) => mkDen(i, p));
  tanieres.forEach(buildDen);
  if (o.desert !== false) setDesert(pickDesert());
  for (let i = 0; i < 9000 && arbres.length < 130; i++) {
    const p = Sphere.lieuAuHasard();
    if (okTree(p)) addRes(arbres, MAXT, p, 3);
  }
  for (let i = 0; i < 6000 && rochers.length < 50; i++) {
    const p = Sphere.lieuAuHasard();
    if (okRock(p)) addRes(rochers, MAXR, p, 3);
  }
  colonies.forEach((c, ci) => {
    for (let i = 0; i < 6; i++) {
      const q = Sphere.autourDe(
        c.p,
        0.5,
        q => {
          const h = Planete.altitude(q);
          return h > 0.02 && h < 0.12 && !Planete.estPolaire(q) && q.dot(c.p) < Math.cos(0.2);
        },
        30
      );
      if (q) addRes(arbres, MAXT, q, 3);
    }
    for (let i = 0; i < 6; i++) {
      const q = Sphere.autourDe(c.p, 0.45, q => Planete.estTerre(q) && q.dot(c.p) < Math.cos(0.22), 60);
      if (q) addRes(rochers, MAXR, q, 3);
    }
    buildHome(c);
    for (let i = 0; i < 7; i++) {
      const q = Sphere.autourDe(c.p, 0.35, Planete.convientALHerbe, 30);
      if (q) teintesDeNuit.herbe(q, 1);
    }
    for (let i = 0; i < NS; i++) makeSheep(ci, Sphere.autourDe(c.p, HOMER, Planete.estTerre, 20) || c.p, null, rnd(26, 80));
  });
  for (let i = 0; i < 400 && herbes.length < 50; i++) {
    const p = Sphere.lieuAuHasard();
    if (Planete.convientALHerbe(p)) teintesDeNuit.herbe(p, rnd(0.4, 1));
  }
  seedRabbits();
  if (o.fauna !== false) seedFauna();
  ecosysteme.decrireLEtat();
  ecosysteme.last = ecosysteme.si;
  ecosysteme.frozen = ecosysteme.freeze > 0.6;
  buildIce();
}
const iceMat = Forme.matiereBD({ color: '#e2f3ff', transparent: true, opacity: 0, depthWrite: false });
let iceMesh = null,
  capMesh = null;
const capMat = Forme.matiereBD({ color: '#eef8ff', emissive: '#4d5d72' });
function buildIce() {
  if (iceMesh) {
    scene.remove(iceMesh);
    iceMesh.geometry.dispose();
    iceMesh = null;
  }
  const pos = [];
  if (capMesh) {
    scene.remove(capMesh);
    capMesh.geometry.dispose();
    capMesh = null;
  }
  const cpos = [];
  for (let f = 0; f < NV; f += 3) {
    let pl = false,
      lo = false;
    for (let k = 0; k < 3; k++) {
      if (Math.abs(dirs[(f + k) * 3 + 1]) > POLE - 0.02) pl = true;
      if (hv[f + k] <= 0.006) lo = true;
    }
    if (!pl || !lo) continue;
    for (let k = 0; k < 3; k++) {
      const i = (f + k) * 3,
        r = R + 0.021;
      cpos.push(dirs[i] * r, dirs[i + 1] * r, dirs[i + 2] * r);
    }
  }
  {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(cpos, 3));
    g.computeVertexNormals();
    capMesh = new THREE.Mesh(g, capMat);
    scene.add(capMesh);
  }
  for (let f = 0; f < NV; f += 3) {
    let ok = true,
      w = false,
      pl = true;
    for (let k = 0; k < 3; k++) {
      const h = hv[f + k];
      if (h < -0.035 || h > 0.006) ok = false;
      if (h < 0) w = true;
      if (Math.abs(dirs[(f + k) * 3 + 1]) <= POLE - 0.004) pl = false;
    }
    if (!ok || !w || pl) continue;
    for (let k = 0; k < 3; k++) {
      const i = (f + k) * 3,
        r = R + 0.02;
      pos.push(dirs[i] * r, dirs[i + 1] * r, dirs[i + 2] * r);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  iceMesh = new THREE.Mesh(g, iceMat);
  iceMesh.visible = false;
  scene.add(iceMesh);
}
function terraform(p, a) {
  if (bumps.length >= 400) {
    ecrireAuJournal('Le monde refuse d’être davantage modelé.');
    return false;
  }
  const b = { x: p.x, y: p.y, z: p.z, c: Math.cos(0.12), a };
  bumps.push(b);
  for (let i = 0; i < NV; i++) hv[i] += bumpAt(b, dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2]);
  refresh();
  afterTerrain(p);
  if (carteDesReperes.on) mapShape();
  return true;
}
function afterTerrain(p) {
  for (const c of colonies) if (c.p.dot(p) > Math.cos(0.4)) buildHome(c);
  for (const d of tanieres) if (d.p.dot(p) > Math.cos(0.3)) buildDen(d);
  for (const g of herbes)
    if (g.p.dot(p) > Math.cos(0.3)) {
      g.h = g.tufts.map(t => Math.max(Planete.altitude(t), 0));
      if (Planete.altitude(g.p) < NIVEAU_DES_TERRES) g.dead = true;
      g.nw = !!Sphere.autourDe(g.p, 0.14, q => Planete.altitude(q) < 0, 16);
    }
  buildIce();
  if (biomes.des && p.dot(biomes.des.p) > Math.cos(biomes.des.r + 0.15)) buildDesert();
  for (const list of [arbres, rochers])
    for (const x of list)
      if (x.p.dot(p) > Math.cos(0.15)) {
        x.h = Math.max(Planete.altitude(x.p), 0);
        if (Planete.altitude(x.p) < NIVEAU_DES_TERRES) x.dead = true;
      }
  herbes = herbes.filter(g => !g.dead);
  arbres = arbres.filter(x => !x.dead);
  rochers = rochers.filter(x => !x.dead);
}
