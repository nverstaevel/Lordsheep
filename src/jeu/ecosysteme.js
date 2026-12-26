/* ---------- Écosystème : saisons, herbe, arbres, pluie, lapins ---------- */

const ss3 = x => x * x * (3 - 2 * x);

const SEAS_TXT = [
  'l’herbe repousse vite, les arbres essaiment, les lapins se multiplient',
  'les prés loin de l’eau se dessèchent : appelez la pluie',
  'les feuilles roussissent, l’herbe pousse moins',
  'rien ne pousse, les moutons ont plus faim, les lacs gèlent : les loups traversent la glace !'
];

function grassTick(dt) {
  const win = ecosysteme.si === 3;
  let dead = 0;
  for (const g of herbes) {
    if (g.wet > 0) g.wet -= dt;
    if (g.bloom > 0) g.bloom -= dt;
    if (g.fire > 0) continue;
    const wet = g.wet > 0,
      dryK = Math.max(ecosysteme.dry * (wet || g.nw ? 0 : 1), catastrophes.drought > 0 && !wet ? 0.85 : 0);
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
    natAdd('sol', 0.015 * dead);
    for (const g of herbes)
      if (g.dead) {
        lancerGerbe(0, g.p, ['#a08850', '#8a6a3c'], 4, 0.4, 0.6, 0.9, 0.07, 1.5);
        compteurs.grassDead = (compteurs.grassDead || 0) + 1;
      }
    herbes = herbes.filter(g => !g.dead);
    onomatopeeLegere('PLUS RIEN NE POUSSE…', camN, '#c9a46b', 20);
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
        if (
          Planete.convientALHerbe(q) &&
          !herbes.some(o => o.p.dot(q) > Math.cos(0.035)) &&
          !colonies.some(c => c.p.dot(q) > Math.cos(0.1))
        ) {
          const n = teintesDeNuit.herbe(q, 0.25);
          if (n) n.wet = g.wet;
        }
        if (herbes.length >= GNAT) break;
      }
    }
}
/* Feu : la foudre enflamme, le feu se propage selon la saison, la cendre devient terre fertile */
const FIRE_K = () => [0.55, 1.5, 0.9, 0.15][ecosysteme.si] * (1 - ecosysteme.snow) * (catastrophes.blaze ? 2.5 : 1);
const fireNear = (p, a) => {
  let b = null,
    bd = Math.cos(a);
  for (const f of fires) {
    const d = f.p.dot(p);
    if (d > bd) {
      bd = d;
      b = f;
    }
  }
  return b;
};
function ignite(o, tree) {
  if (o.fire > 0 || (tree && o.amt < 0.3 && !o.sap)) return false;
  if (ecosysteme.snow > 0.5 || (o.wet > 0 && !tree) || o.wet > 8) {
    onomatopeeLegere('PSCHHH…', o.p, '#cfe6ff', 2);
    return false;
  }
  o.fire = tree ? rnd(9, 13) : rnd(3, 5);
  compteurs.fires = (compteurs.fires || 0) + 1;
  return true;
}
function safeFromFire(p) {
  return colonies.some(c => !(catastrophes.blaze && catastrophes.blaze.c === c) && p.dot(c.p) > Math.cos(protR(c) + 0.02));
}
function addSoil(p, k = 1) {
  if (Planete.altitude(p) < NIVEAU_DES_TERRES) return;
  const near = soils.find(o => o.p.dot(p) > Math.cos(0.055));
  if (near) {
    near.r = Math.min(0.085, near.r + 0.006 * k);
    near.t = Math.min(near.t, 10);
    return;
  }
  if (soils.length >= 14) return;
  const so = { p: p.clone(), r: 0.04, t: 0, pts: [] };
  for (let i = 0; i < 9; i++) so.pts.push(i ? Sphere.decaler(p, rnd(0.005, 1) * 0.06, rnd(0, TAU), new V3()) : p.clone());
  soils.push(so);
}
function fireTick(dt) {
  fires = [];
  const k = FIRE_K();
  for (const t of arbres)
    if (t.fire > 0) {
      t.fire -= dt;
      t.shk = 0.4;
      fires.push(t);
      if (Math.random() < dt * 9)
        lancerParticule(0, surf(t.p, 0.25 + Math.random() * 0.5), t.p, 0.3, 1.4, 0.9, 0.12, pick(['#ff6a1f', '#ffb13b', '#ffe14a']), -1.6);
      if (Math.random() < dt * 2) lancerParticule(0, surf(t.p, 0.8), t.p, 0.3, 1, 1.6, 0.16, pick(['#6b6b6b', '#8f8f8f']), -1);
      if (Math.random() < dt * 0.7) onomatopeeLegere('CRÉPITE !', t.p, '#ff8a3c', 2.5);
      if (Math.random() < dt * 0.55 * k) {
        for (const o of arbres)
          if (o !== t && !(o.fire > 0) && o.p.dot(t.p) > Math.cos(0.055) && !safeFromFire(o.p) && Math.random() < 0.5) ignite(o, true);
      }
      if (Math.random() < dt * 0.8 * k)
        for (const g of herbes) if (!(g.fire > 0) && g.p.dot(t.p) > Math.cos(0.05) && !safeFromFire(g.p)) ignite(g);
      if (t.fire <= 0) {
        t.fire = 0;
        t.amt = 0;
        t.vig = 0;
        t.fall = 0;
        t.burnt = 1;
        t.deadT = 60;
        addSoil(t.p, 1);
        lancerGerbe(0, t.p, ['#3a3230', '#6b6b6b', '#ff8a3c'], 10, 0.9, 1.2, 1, 0.08, 2);
      }
    }
  for (const g of herbes)
    if (g.fire > 0) {
      g.fire -= dt;
      fires.push(g);
      g.amount = Math.max(0, g.amount - dt * 0.3);
      if (Math.random() < dt * 4) lancerParticule(0, surf(g.p, 0.08), g.p, 0.3, 1, 0.6, 0.07, pick(['#ff6a1f', '#ffb13b']), -1.4);
      if (Math.random() < dt * 0.6 * k) {
        for (const o of herbes)
          if (!(o.fire > 0) && o.p.dot(g.p) > Math.cos(0.045) && !safeFromFire(o.p)) {
            ignite(o);
            break;
          }
        for (const o of arbres)
          if (!(o.fire > 0) && o.p.dot(g.p) > Math.cos(0.04) && !safeFromFire(o.p) && Math.random() < 0.4) ignite(o, true);
      }
      if (g.fire <= 0) {
        g.fire = 0;
        g.dead = true;
        addSoil(g.p, 0.5);
      }
    }
  if (herbes.some(g => g.dead)) herbes = herbes.filter(g => !g.dead);
  if (fires.length) {
    for (const s of moutons)
      if (s.alive) {
        const f = fireNear(s.p, 0.024);
        if (f) {
          s.hp -= dt * 0.9;
          s.glow = -1;
          if (s.hp <= 0) kill(s, 'feu');
        }
      }
    for (const w of loups)
      if (!w.gone) {
        const f = fireNear(w.p, 0.024);
        if (f) {
          w.hp -= dt * 0.5;
          if (w.hp <= 0) killWolf(w, 'feu');
          else w.flee = Math.max(w.flee || 0, 2);
        }
      }
    for (const b of lapins) if (b.alive && fireNear(b.p, 0.02)) b.alive = false;
    for (const c of colonies)
      if (c.field && fireNear(c.field.p, 0.07) && (c.field.sown || c.field.g > 0)) {
        c.field.sown = false;
        c.field.g = 0;
        c.field.stock = 0;
        ecrireAuJournal(`Le champ de ${c.name} part en fumée !`, c);
      }
  }
  for (const so of soils) {
    so.t += dt;
    if (so.t > 25 && ecosysteme.si !== 3 && Math.random() < dt * 0.25 * ecosysteme.grow) {
      const q = pick(so.pts);
      if (Planete.convientALHerbe(q) && herbes.filter(g => g.wheat === so).length < 5 && !herbes.some(g => g.p.dot(q) > Math.cos(0.016))) {
        const g = teintesDeNuit.herbe(q, 0.3);
        if (g) {
          g.wheat = so;
          g.hp = 1;
        }
      }
    }
    if (so.t > 420) so.gone = true;
  }
  if (soils.some(o => o.gone)) {
    for (const o of soils) if (o.gone) for (const g of herbes) if (g.wheat === o) g.wheat = null;
    soils = soils.filter(o => !o.gone);
  }
}
const soilFert = so => clamp((so.t - 8) / 20, 0, 1);
function treeTick(dt) {
  let gone = false;
  for (const t of arbres) {
    if (t.wet > 0) t.wet -= dt;
    if (t.fire > 0) continue;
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
        !arbres.some(o => o.p.dot(q) > Math.cos(0.028)) &&
        !colonies.some(c => c.p.dot(q) > Math.cos(0.15) || (c.field && c.field.p.dot(q) > Math.cos(0.1)))
      ) {
        addRes(arbres, MAXT, q, 0.1);
        arbres[arbres.length - 1].sap = true;
      }
    }
  }
  if (gone) arbres = arbres.filter(t => !(t.deadT > 90));
  fireTick(dt);
}
/* Cycle de l'eau : les nuages se chargent au-dessus de la mer, crèvent sur les terres (surtout sur les hauteurs) */
const cloudGeo = Forme.sphere(1, 12, 9),
  stormMat = Forme.matiereBD({ color: '#8e99ad', transparent: true }),
  stormInk = new THREE.MeshBasicMaterial({ color: ENCRE, side: THREE.BackSide, transparent: true });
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
let stormT = 15;
function makeStorm(p, o = {}) {
  const g = new THREE.Group(),
    body = new THREE.Group();
  g.add(body);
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
      hold: 0,
      god: false
    },
    o
  );
  averses.push(st);
  return st;
}
function weatherTick(dt) {
  if (eauDuMonde.on) {
    eauDuMonde.vivreNuages(dt);
    return;
  }
  if ((stormT -= dt) <= 0) {
    stormT = rnd(22, 40) / [1.1, 0.5, 1.1, 0.8][ecosysteme.si];
    if (averses.filter(s => !s.god).length < 4) {
      const q = Sphere.autourDe(Sphere.lieuAuHasard(), 0.6, q => Planete.altitude(q) < -0.02, 40);
      if (q) makeStorm(q);
    }
  }
  const snowing = ecosysteme.si === 3 && ecosysteme.f > 0.08;
  for (const s of averses) {
    s.t += dt;
    const h = Planete.altitude(s.p);
    if (s.hold > 0) s.hold -= dt;
    else {
      s.p.addScaledVector(s.v, dt).normalize();
      s.v.addScaledVector(s.p, -s.p.dot(s.v));
    }
    if (h < 0 && !s.god) {
      s.water = Math.min(1, s.water + dt * 0.03);
      s.raining = 0;
    } else {
      s.raining = !(catastrophes.drought > 0 && !s.god) && ((s.god && s.hold > 0) || h > 0.065 || s.water > 0.65) && s.water > 0.04 ? 1 : 0;
      if (s.raining) {
        s.water -= dt * (h > 0.065 ? 0.03 : 0.02) * (s.god ? 0.5 : 1);
        rainOn(s.p, 0.17, snowing || Planete.estPolaire(s.p));
      }
    }
    if (s.thunder > 0) thunderTick(s, dt, h);
    if (!s.raining && h >= 0 && ecosysteme.dry > 0.5 && mode !== 'cozy' && Math.random() < dt * 0.006) {
      const t = Sphere.plusProche(arbres, s.p, 0.2, t => t.amt >= 1 && !(t.fire > 0) && !safeFromFire(t.p));
      if (t && ignite(t, true)) {
        fxBolt(t.p);
        onomatopee('ORAGE SEC !', t.p, '#fff27a', 1.1);
        ecrireAuJournal('La foudre d’un orage sec embrase un bois', { ui: '#e07a30' });
      }
    }
    if ((s.t > s.life && !s.raining) || (s.water <= 0.03 && h >= 0)) s.dead = true;
  }
  if (averses.some(s => s.dead))
    averses = averses.filter(s => {
      if (!s.dead) return true;
      scene.remove(s.g);
      return false;
    });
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
      if (t.fire > 0) {
        t.fire = 0;
        t.amt = Math.max(0.4, t.amt - 1);
        onomatopeeLegere('PSCHHH !', t.p, '#cfe6ff', 3);
      }
    }
  for (const g of herbes) if (g.fire > 0 && g.p.dot(p) > cr) g.fire = 0;
  for (const c of colonies) if (c.field && c.field.p.dot(p) > cr) c.field.wet = Math.max(c.field.wet || 0, w);
  if (!snowing) {
    for (const z of zones) if (z.k === 'desert' && z.p.dot(p) > Math.cos(z.r + r)) z.t -= 0.12;
    if (catastrophes.blaze && catastrophes.blaze.c.p.dot(p) > Math.cos(r + 0.05)) {
      catastrophes.blaze.vil = 0;
      catastrophes.blaze.ext = Math.max(catastrophes.blaze.ext, 3);
    }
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
    const q = Sphere.autourDe(
      Sphere.lieuAuHasard(),
      0.5,
      q => Planete.convientALHerbe(q) && !colonies.some(c => c.p.dot(q) > Math.cos(0.4)),
      60
    );
    if (!q) continue;
    for (let i = 0; i < 4; i++) makeRabbit(Sphere.autourDe(q, 0.05, Planete.estTerre, 10) || q, rnd(30, 120));
  }
}
