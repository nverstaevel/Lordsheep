/* ---------- La nature qui pousse : l'herbe, les arbres, la pluie qui les mouille, les lapins qui naissent ---------- */
const enDouceur = x => x * x * (3 - 2 * x);

function pousserLHerbe(dt) {
  const win = ecosysteme.si === 3;
  let dead = 0;
  for (const g of herbes) {
    if (g.wet > 0) g.wet -= dt;
    if (g.bloom > 0) g.bloom -= dt;
    const wet = g.wet > 0,
      dryK = ecosysteme.dry * (wet || g.nw ? 0 : 1);
    if (Planete.estDesert(g.p)) {
      g.hp -= dt / 22;
      g.amount = Math.max(0, g.amount - dt * 0.02);
    }
    if (win) {
      if (g.amount > 0.4) g.amount -= dt * 0.002;
    } else if (vieDesPlantes.on)
      g.amount = Math.min(
        1,
        g.amount +
          dt *
            vegetationVivante.herbe *
            (g.amount + 0.06) *
            (1.02 - g.amount) *
            2 *
            ecosysteme.grow *
            (wet ? 1.6 : 1) *
            (g.bloom > 0 ? 3 : 1) *
            (1 - dryK * 0.6)
      );
    else g.amount = Math.min(1, g.amount + dt * 0.025 * ecosysteme.grow * (wet ? 2.5 : 1) * (1 - dryK * 0.75));
    if (g.amount < 0.05) {
      if (!g.low) {
        g.low = 1;
        g.hp -= vieDesPlantes.on ? 0.08 : 0.25;
      }
    } else if (g.amount > 0.5) g.low = 0;
    if (dryK > 0.4) g.hp -= (dt / 450) * dryK;
    if (g.amount > 0.7 && !win) g.hp = Math.min(1, g.hp + dt / 120);
    if (g.hp <= 0) {
      g.dead = true;
      dead++;
    }
  }
  if (dead) {
    for (const g of herbes)
      if (g.dead) {
        lancerGerbe(0, g.p, ['#a08850', '#8a6a3c'], 4, 0.4, 0.6, 0.9, 0.07, 1.5);
      }
    herbes = herbes.filter(g => !g.dead);
  }
  if (ecosysteme.grow > 0.9 && herbes.length < GNAT)
    for (const g of herbes.slice()) {
      if (
        g.amount > 0.9 &&
        g.hp > 0.7 &&
        !g.wheat &&
        Math.random() < dt * (g.wet > 0 ? 1 / 45 : 1 / 140) * ecosysteme.grow * (g.bloom > 0 ? 3 : 1)
      ) {
        const q = Sphere.decaler(g.p, rnd(0.04, 0.08), rnd(0, TAU), new V3());
        if (Planete.convientALHerbe(q) && !herbes.some(o => o.p.dot(q) > Math.cos(0.035))) {
          const n = teintesDeNuit.herbe(q, 0.25);
          if (n) n.wet = g.wet;
        }
        if (herbes.length >= GNAT) break;
      }
    }
}
/* Feu : la foudre enflamme, le feu se propage selon la saison, la cendre devient terre fertile */

function pousserLesArbres(dt) {
  let gone = false;
  for (const t of arbres) {
    if (t.wet > 0) t.wet -= dt;
    if (t.bloom > 0) t.bloom -= dt;
    if (t.amt < 1 && t.vig <= 0) {
      t.deadT = (t.deadT || 0) + dt;
      if (t.deadT > 90) gone = true;
      continue;
    }
    t.amt = Math.min(
      3,
      t.amt +
        (dt / 45) *
          (vieDesPlantes.on ? (t.sap ? 0.09 : 0.5) : 1) *
          ecosysteme.grow *
          (t.hu > 0 ? 1 + 0.7 * t.hu : 1) *
          (t.wet > 0 ? 2 : 1) *
          (t.bloom > 0 ? 2 : 1)
    );
    if (t.sap && t.amt >= 1) t.sap = false;
    if (
      t.amt >= 2.5 &&
      ecosysteme.grow > 0.9 &&
      arbres.length < MAXT &&
      Math.random() < (dt / (vieDesPlantes.on ? 9000 : 260)) * ecosysteme.grow * (t.wet > 0 ? 2 : 1) * (t.bloom > 0 ? 5 : 1)
    ) {
      const q = Sphere.decaler(t.p, rnd(0.035, 0.075), rnd(0, TAU), new V3()),
        h = Planete.altitude(q);
      if (
        h > 0.025 &&
        h < 0.13 &&
        !Planete.estMouille(q, 0.012) &&
        !Planete.estPolaire(q) &&
        !Planete.estDesert(q) &&
        !(relief.on && Planete.estTropRaide(q)) &&
        !arbres.some(o => o.p.dot(q) > Math.cos(0.028))
      ) {
        ajouterRessource(arbres, MAXT, q, 0.1);
        arbres[arbres.length - 1].sap = true;
      }
    }
  }
  if (gone) arbres = arbres.filter(t => !(t.deadT > 90));
}
/* Cycle de l'eau : les nuages se chargent au-dessus de la mer, crèvent sur les terres (surtout sur les hauteurs) */
const cloudGeo = Forme.sphere(1, 12, 9),
  stormMat = Forme.matiereBD({ color: '#8e99ad', transparent: true }),
  stormInk = new THREE.MeshBasicMaterial({ color: '#4a5670', side: THREE.BackSide, transparent: true });
const rainGeo = (() => {
  const pos = [];
  for (let i = 0; i < 46; i++) {
    const x = rnd(-0.9, 0.9),
      z = rnd(-0.9, 0.9),
      y = rnd(-2.4, 0.2);
    pos.push(x, y, z, x - 0.03, y - 0.38, z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return g;
})();
const rainMat = new THREE.LineBasicMaterial({ color: '#6fa8ff', transparent: true, opacity: 0.85 }),
  snowMat = new THREE.PointsMaterial({ color: '#ffffff', size: 0.11 });

function makeStorm(p, o = {}) {
  const g = new THREE.Group(),
    body = new THREE.Group();
  g.add(body);
  g.userData.orage = 1;
  for (const [x, y, z, r] of [
    [0, 0, 0, 0.75],
    [0.6, 0.1, 0.1, 0.55],
    [-0.6, 0.05, -0.05, 0.6],
    [0.1, 0.28, 0.3, 0.5],
    [-0.2, 0.22, -0.4, 0.5]
  ]) {
    const m = new THREE.Mesh(cloudGeo, stormMat),
      mo = new THREE.Mesh(cloudGeo, stormInk);
    mo.scale.setScalar(1.07);
    m.add(mo);
    m.position.set(x, y, z);
    m.scale.set(r * 1.3, r, r * 1.1);
    body.add(m);
  }
  const rain = new THREE.LineSegments(rainGeo, rainMat),
    snow = new THREE.Points(rainGeo, snowMat);
  rain.visible = snow.visible = false;
  g.add(rain);
  g.add(snow);
  scene.add(g);
  const st = Object.assign(
    {
      p: p.clone(),
      v: Sphere.capAuHasard(p).multiplyScalar(rnd(0.008, 0.016)),
      water: 0.25,
      t: 0,
      life: rnd(80, 140),
      g,
      body,
      rain,
      snow,
      raining: 0,
      hold: 0
    },
    o
  );
  averses.push(st);
  return st;
}
function rainOn(p, r, snowing) {
  const cr = Math.cos(r),
    w = snowing ? 70 : 25;
  for (const g of herbes)
    if (g.p.dot(p) > cr) {
      g.wet = Math.max(g.wet || 0, w);
      if (!snowing && g.hp < 1) g.hp = Math.min(1, g.hp + 0.002);
    }
  for (const t of arbres)
    if (t.p.dot(p) > cr) {
      t.wet = Math.max(t.wet || 0, w);
    }
}
/* Lapins : ils broutent, pullulent au printemps, nourrissent les loups */
const RCAP = 40;
let rabbitImmT = 60;
function makeRabbit(p, age = 0) {
  if (lapins.length >= MAXRB) return null;
  const r = new Lapin({
    id: ++sid,
    p: p.clone(),
    head: Sphere.capAuHasard(p),
    hunger: rnd(0, 0.3),
    age,
    life: rnd(260, 420),
    alive: true,
    tg: null,
    patch: null,
    moving: 0,
    fert: 0,
    rest: rnd(0, 3),
    stam: 2,
    job: 0,
    kind: 'rabbit'
  });
  r.name = nameFor(RABN, r.id);
  lapins.push(r);
  return r;
}
function seedRabbits(n = 3) {
  for (let k = 0; k < n; k++) {
    const q = Sphere.autourDe(Sphere.lieuAuHasard(), 0.5, q => Planete.convientALHerbe(q) && true, 60);
    if (!q) continue;
    for (let i = 0; i < 4; i++) makeRabbit(Sphere.autourDe(q, 0.05, Planete.estTerre, 10) || q, rnd(30, 120));
  }
}
