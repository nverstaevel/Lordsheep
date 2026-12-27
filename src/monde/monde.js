/* ---------- Monde ---------- */
class TeintesDeNuit {
  c = null;

  herbe(p, amount) {
    if ((this.c && this.c.dot(p) > 0.9982) || (ileVolcan.on && ileVolcan.c.dot(p) > 0.98)) return null;
    if (herbes.length >= MAXG || Planete.estDesert(p) || Planete.estPolaire(p)) return null;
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
function ajouterRessource(list, max, p, amt) {
  if (list.length >= max) return;
  list.push({ p, amt, h: Math.max(Planete.altitude(p), 0), s: rnd(0.8, 1.25), r: rnd(0, TAU), vig: 3, wet: 0 });
}

function newWorld() {
  setDesert(pickDesert());
  for (let i = 0; i < 9000 && arbres.length < 130; i++) {
    const p = Sphere.lieuAuHasard();
    if (okTree(p)) ajouterRessource(arbres, MAXT, p, 3);
  }
  for (let i = 0; i < 6000 && rochers.length < 50; i++) {
    const p = Sphere.lieuAuHasard();
    if (okRock(p)) ajouterRessource(rochers, MAXR, p, 3);
  }

  for (let i = 0; i < 400 && herbes.length < 50; i++) {
    const p = Sphere.lieuAuHasard();
    if (Planete.convientALHerbe(p)) teintesDeNuit.herbe(p, rnd(0.4, 1));
  }
  seedRabbits();
  seedFauna();
  ecosysteme.decrireLEtat();
  ecosysteme.last = ecosysteme.si;
  ecosysteme.frozen = ecosysteme.freeze > 0.6;
  buildIce();
}
const iceMat = Forme.matiereBD({ color: '#e2f3ff', transparent: true, opacity: 0, depthWrite: false });
const _iceQ = new V3();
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
      const y = Math.abs(dirs[(f + k) * 3 + 1]);
      if (y <= POLE - 0.004) pl = false;
      if (y <= 0.52 || !Planete.merDuFroid(_iceQ.fromArray(dirs, (f + k) * 3))) ok = false;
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
    return false;
  }
  const b = { x: p.x, y: p.y, z: p.z, c: Math.cos(0.12), a };
  bumps.push(b);
  for (let i = 0; i < NV; i++) hv[i] += bumpAt(b, dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2]);
  refresh();
  afterTerrain(p);
  return true;
}
function afterTerrain(p) {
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
