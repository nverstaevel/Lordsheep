function pickDesert() {
  for (let i = 0; i < 3000; i++) {
    const p = Sphere.lieuAuHasard(),
      h = Planete.altitude(p);
    if (h < 0.02 || h > 0.09 || Math.abs(p.y) > 0.7) continue;
    if (relief.L.some(m => m.c.dot(p) > Math.cos(0.72)) || ruisseaux.P.some(o => o.p.dot(p) > Math.cos(i < 1500 ? 0.3 : 0.12))) continue;

    let ok = 0;
    for (let k = 0; k < 8; k++) if (Planete.altitude(Sphere.decaler(p, 0.2, (k / 8) * TAU, _q)) > NIVEAU_DES_TERRES) ok++;
    if (ok >= 6) return p;
  }
  return null;
}
function setDesert(p, r = 0.3) {
  biomes.des = p ? { p: p.clone(), r, cr: Math.cos(r) } : null;
  refresh();
  buildDesert();
}
var CACTI = [];
function buildDesert() {
  let ci = 0;
  const D = biomes.des;
  CACTI = [];
  if (D)
    for (let i = 0; i < 300 && ci < MAXCA; i++) {
      const q = Sphere.decaler(D.p, Math.sqrt(Math.random()) * D.r * 0.9, rnd(0, TAU), new V3()),
        h = Planete.altitude(q);
      if (h <= 0.01 || h > 0.13) continue;
      const sc = rnd(0.9, 1.5);
      upright(q, R * (1 + h), sc, sc * rnd(0.8, 1.25), sc, rnd(0, TAU));
      cactMesh.setMatrixAt(ci++, m4);
      CACTI.push({ p: q, r: (0.075 * sc) / R });
    }
  cactMesh.count = ci;
  cactMesh.instanceMatrix.needsUpdate = true;
}
const arbK = () => TAILLES.tree; /* arbres plus hauts en Contemplation */

const roostOk = t => !!t && t.amt >= 1.5 && !t.sap && !t.dead;
function makeCrow(t, high) {
  if (corbeaux.length >= MAXCR || !t) return null;
  const k = new Corbeau({
    id: ++sid,
    p: t.p.clone(),
    head: Sphere.capAuHasard(t.p),
    alt: Dessin.cime(t),
    st: 'roost',
    tree: t,
    tg: null,
    food: null,
    hunger: rnd(0, 0.4),
    fed: 0,
    scare: 0,
    peckT: 0,
    hopT: rnd(5, 20),
    glow: 0,
    orphan: 0,
    moving: 0
  });
  if (high) {
    k.st = 'fly';
    k.alt = 2.5;
    k.p = Sphere.decaler(t.p, 0.35, rnd(0, TAU), new V3());
    k.head = tangentTo(k.p, t.p);
  }
  k.kind = 'crow';
  k.name = nameFor(CROWN, k.id);
  corbeaux.push(k);
  return k;
}
function crowFood(k) {
  const t = Sphere.plusProche(arbres, k.p, 1.4, t => t.bloom > 3 && t.amt >= 1);
  if (t) return { t, p: t.p };
  return null;
}
const crowFoodOk = f => f.t.bloom > 0 && f.t.amt >= 1;
class FauneSauvage {
  corbeau(k, dt) {
    k.hunger = Math.min(1, k.hunger + dt / 80);
    k.moving = 0;
    if (k.fed > 0) k.fed -= dt;
    if (k.scare > 0) k.scare -= dt;
    if (k.glow > 0) k.glow -= dt;
    if (!roostOk(k.tree) || !arbres.includes(k.tree)) {
      k.tree = Sphere.plusProche(arbres, k.p, 1.4, roostOk);
      if (!k.tree) {
        k.orphan += dt;
        if (k.orphan > 25) k.dead = true;
        k.st = 'fly';
        k.alt = Math.min(2, k.alt + dt);
        if (!k.tg || Animal.marcherVers(k, k.tg, 0.12, dt, () => true)) k.tg = Sphere.decaler(k.p, 0.4, rnd(0, TAU), new V3());
        return;
      }
    }
    k.orphan = 0;
    if (k.st === 'peck' && k.food) {
      const f = k.food;
      if (k.scare > 0 || k.hunger < 0.08 || !crowFoodOk(f)) {
        k.food = null;
        k.st = 'fly';
      } else {
        k.alt += (Dessin.cime(f.t) - k.alt) * Math.min(1, dt * 4);
        k.peckT += dt;
        k.hunger = Math.max(0, k.hunger - dt * 0.07);
        const caw = (pr, txt = 'CROA !') => {
          if (Math.random() < dt * pr) {
            k.caw = 0.7;
          }
        };
        caw(0.15, 'MIAM !');
        f.t.shk = 0.3;
        if (Math.random() < dt * 0.03) crowSeed(f.t.p);
        return;
      }
    }
    if (k.scare > 0 && k.st !== 'roost') {
      if (crowFly(k, k.tree.p, dt, 0.2)) k.st = 'roost';
      return;
    }
    if (k.food && !crowFoodOk(k.food)) k.food = null;
    if (!(k.scare > 0) && k.hunger > 0.5 && !(k.fed > 0) && (k.food || (k.food = crowFood(k)))) {
      if (!k.tg || k.tgFor !== k.food) {
        k.tg = k.food.p.clone();
        k.tgFor = k.food;
      }
      if (crowFly(k, k.tg, dt)) {
        k.st = 'peck';
        k.peckT = 0;
      }
      return;
    }
    if (k.st !== 'roost') {
      if (crowFly(k, k.tree.p, dt)) {
        k.st = 'roost';
        if (k.seed) {
          k.seed = 0;
          crowSeed(k.p);
        }
      }
      return;
    }
    k.alt += (Dessin.cime(k.tree) - k.alt) * Math.min(1, dt * 4);
    if (Math.random() < dt / 25) {
      k.caw = 0.7;
    }
    if (k.fed > 0) k.hunger = Math.min(k.hunger, 0.3);
    if ((k.hopT -= dt) <= 0) {
      k.hopT = k.fed > 0 ? rnd(6, 10) : rnd(15, 40);
      const t = Sphere.plusProche(arbres, Sphere.decaler(k.p, rnd(0.08, 0.3), rnd(0, TAU), new V3()), 0.2, t => roostOk(t) && t !== k.tree);
      if (t) {
        k.tree = t;
        k.st = 'fly';
        if (k.fed > 0) k.seed = 1;
      } else if (k.fed > 0) crowSeed(k.p);
    }
  }
}
const fauneSauvage = new FauneSauvage();
function crowFly(k, tg, dt, spd = 0.16) {
  k.st = 'fly';
  k.alt = Math.min(1.5, k.alt + dt * 1.6);
  return Animal.marcherVers(k, tg, spd, dt, () => true);
}

function crowSeed(p) {
  const q = Sphere.autourDe(p, 0.07, q => Planete.convientALHerbe(q) && !herbes.some(g => g.p.dot(q) > Math.cos(0.03)), 10);
  if (Math.random() < 0.45) return;
  if (q && Math.random() < 0.7) {
    if (teintesDeNuit.herbe(q, 0.5)) {
    }
    return;
  }
  const t = Sphere.autourDe(p, 0.07, q => okTree(q) && !arbres.some(o => o.p.dot(q) > Math.cos(0.028)) && true, 10);
  if (t && arbres.length < MAXT) {
    ajouterRessource(arbres, MAXT, t, 0.12);
    arbres[arbres.length - 1].sap = true;
  }
}

/* Castors : ils rongent les arbres pour bâtir un barrage ; l'étang garde les prés verts */
const beavOk = q => !Planete.estPolaire(q) && Planete.altitude(q) < 0.1;
function pickBeav() {
  for (let i = 0; i < 4000; i++) {
    const p = Sphere.lieuAuHasard(),
      h = Planete.altitude(p);
    if (h < 0.006 || h > 0.03 || Math.abs(p.y) > POLE - 0.1 || Planete.estDesert(p)) continue;
    continue;
  }
  return null;
}
function makeBeaver(p) {
  if (castors.length >= MAXBV) return null;
  const b = new Castor({
    id: ++sid,
    p: p.clone(),
    head: Sphere.capAuHasard(p),
    st: 0,
    tree: null,
    carry: 0,
    t: rnd(1, 4),
    alive: true,
    moving: 0,
    glow: 0,
    tg: null,
    kind: 'beaver'
  });
  b.name = nameFor(BEAVN, b.id);
  castors.push(b);
  return b;
}

function seedFauna() {
  for (let i = 0; i < 3; i++) {
    const t = pick(arbres.filter(roostOk));
    if (t) makeCrow(t);
  }
  lesBarrages.castors(pickBeav());
}
function vieDeLaFaune(dt) {
  if (corbeaux.some(k => k.dead)) corbeaux = corbeaux.filter(k => !k.dead);
  for (const b of castors) if (b.alive) lesBarrages.castor(b, dt);
  if (castors.some(b => !b.alive)) castors = castors.filter(b => b.alive);
}

const _cwA = new THREE.Matrix4(),
  _cwB = new THREE.Matrix4(),
  _cwC = new THREE.Matrix4();
const _cwD = new THREE.Matrix4(),
  _cwH = new V3();
function wingSet(mesh, i, side, a, fold) {
  _cwB.makeTranslation(side * 0.05, 0.16, 0).multiply(_cwC.makeRotationZ(side * a));
  if (fold) _cwB.multiply(_cwC.makeScale(0.55, 1, 1));
  mesh.setMatrixAt(i, _cwD.multiplyMatrices(_cwA, _cwB));
}
