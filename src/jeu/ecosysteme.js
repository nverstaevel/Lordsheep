/* ---------- Écosystème : saisons, herbe, arbres, pluie, lapins ---------- */
class Lapin extends Animal {
  vivreSaJournee(dt) {
  if (VG.on && this.hunger > 1.5 && rabbits.length < 8) this.hunger = .9; /* les derniers trouvent toujours un brin d'herbe */
  this.age += dt; this.hunger += dt / 70 * (VG.on ? 1 - .5 * ECO.snow : 1 + .4 * ECO.snow) * (CAT.plague > 0 ? 2 : 1); this.moving = 0; this.job = 0; if (this.fert > 0) this.fert -= dt;
  if (this.hunger > 1.6 || (this.age > this.life * (VG.on ? 2.6 : 1) && !(VG.on && rabbits.length < 7)) || (Planete.altitude(this.p) < 0 && !Planete.estGelee(this.p)) || inFlood(this.p)) { this.alive = false; if (CE.on && Planete.altitude(this.p) > LAND) cePetit(this.p, 'lapin'); return; }
  const ok = Planete.estTerre; if (this.et && ET.bete(this, this.et, dt)) return;
  let th = null, bd = Math.cos(.1); for (const w of wolves) if (!w.gone && !w.hidden && w.p.dot(this.p) > bd) { bd = w.p.dot(this.p); th = w; } for (const d of dogs) if (!d.gone && d.p.dot(this.p) > bd) { bd = d.p.dot(this.p); th = d; }
  if (mode === 'cozy') { for (const f of Z2.foxes) if (f.st === 'chase' && f.p.dot(this.p) > bd) { bd = f.p.dot(this.p); th = f; } if (z2Hunting()) for (const f of Z2.wolves) if (f.p.dot(this.p) > bd) { bd = f.p.dot(this.p); th = f; } const E = Z2.eagle; if (E && E.st === 'dive' && E.alt < 1.6 && E.p.dot(this.p) > Math.cos(.06)) th = E; }
  if (AL.on) th = this.craindreLeLynx(th, dt);
  /* la peur retombe doucement : on court encore un peu après avoir perdu l'ennemi de vue */
  if (th) { this.thp = th; this.thT = 1.1; } else if (this.thT > 0) { this.thT -= dt; if (this.thp && !this.thp.gone && this.thp.p.dot(this.p) > Math.cos(.22)) th = this.thp; }
  if (th) {
    this.job = 4; this.rest = 0; this.stam -= dt; _a.copy(this.p).sub(th.p); _a.addScaledVector(this.p, -this.p.dot(_a)); if (_a.lengthSq() < 1e-9) _a.copy(this.head); _a.normalize();
    this.ftg = (this.ftg || new V3()).copy(this.p).multiplyScalar(Math.cos(.15)).addScaledVector(_a, Math.sin(.15)).normalize(); this._tg = null; Animal.marcherVers(this, this.ftg, this.stam > 0 ? .06 : .034, dt, ok); return;
  }
  this.stam = Math.min(2, this.stam + dt * .5);
  if (this.rest > 0) { this.rest -= dt; this.job = 6; }
  else if (this.faim = this.hunger > (this.faim ? .06 : .35)) {
    if (!this.patch || this.patch.dead || this.patch.amount < .02 || (!(this.patch.bloom > 0) && Math.random() < dt * .5 && grass.some(g => g.bloom > 0)) || VG.perdu(this, dt)) this.patch = Sphere.plusProche(grass, this.p, .7, g => g.bloom > 0 && g.amount > .12) || (VG.on && Sphere.plusProche(grass, this.p, .3, g => g.amount > .4 && !(this.no && this.no.includes(g)))) || Sphere.plusProche(grass, this.p, .5, g => g.amount > .12 && !(this.no && this.no.includes(g)));
    if (!this.patch) { if (!this.tg || Animal.marcherVers(this, this.tg, .03, dt, ok)) this.tg = Sphere.autourDe(this.p, .2, ok, 8); }
    else if (this.p.dot(this.patch.p) > Math.cos(.02)) { this.job = 1; const a = Math.min(this.patch.amount, (VG.on ? .1 : .13) * dt); if (Math.random() < dt * 1.2) burst(0, this.patch.p, ['#6cc24a', '#9be07a'], 1, .25, .5, .5, .035, 2.5); this.patch.amount -= a; this.hunger = Math.max(0, this.hunger - a * 2.5 / (VG.on ? VIE.faim : 1)); if (VG.on) this.fq = this.patch.amount; if (this.hunger < .05) this.rest = rnd(2, 6); }
    else Animal.marcherVers(this, this.patch.p, .04, dt, ok);
  } else if (!this.tg || Animal.marcherVers(this, this.tg, .028, dt, ok)) { this.tg = Sphere.autourDe(this.p, .1, ok, 8); this.rest = rnd(1, 4); }
  if (this.hunger < .4 && this.age > 40 && ECO.grow > .6 && rabbits.length < (CAT.plague > 0 ? MAXRB : RCAP) && Math.random() < dt * (this.fert > 0 || CAT.plague > 0 ? 1 / 15 : 1 / 110) * ECO.grow * (VG.on ? 1.3 * clamp((this.fq ?? .6) * 1.7 - .3, .05, 1.1) : 1)) { const k = makeRabbit(Sphere.autourDe(this.p, .03, ok, 6) || this.p); if (k) k.hunger = .3; }
}

  craindreLeLynx(th, dt) { if (this.jay > 0) { this.jay -= dt; if (!th && this.jth) return this.jth; } const L = AL.L; return !th && L && (L.st === 'bond' || L.st === 'rampe' && this.job !== 1 && this.p.dot(L.p) > Math.cos(.02)) && this.p.dot(L.p) > Math.cos(.09) ? L : th; }

  bondir(dt) { const c = this.job === 4 ? 2.6 : 1.9; let v = 0; if (this.lp0 && dt > 0) { const d = Math.acos(clamp(this.lp0.dot(this.vp), -1, 1)); if (d < .02) v = d / dt; } (this.lp0 || (this.lp0 = new V3())).copy(this.vp); this.lv = (this.lv || 0) + (v - (this.lv || 0)) * Math.min(1, dt * 9); const ph = this.hp || 0, k = Math.min(1, ph / .72), s = Math.min(.03, this.lv / c); return s * (k * k * (3 - 2 * k) - ph); }
}
const ss3 = x => x * x * (3 - 2 * x);
function ecoState() {
  const t = clk() / (mode === 'cozy' ? CZSEASON : SEASON), si = Math.floor(t) % 4, f = t - Math.floor(t), up = k => ss3(clamp(f / k, 0, 1));
  ECO.si = si; ECO.f = f; ECO.year = Math.floor(t / 4) + 1;
  const G = [1.6, 1, .5, 0]; ECO.grow = G[(si + 3) % 4] + (G[si] - G[(si + 3) % 4]) * up(.15);
  ECO.snow = si === 3 ? up(.2) : si === 0 ? 1 - up(.15) : 0;
  ECO.aut = si === 2 ? up(.3) : si === 3 ? 1 : si === 0 ? 1 - up(.25) : 0;
  ECO.dry = si === 1 ? up(.35) * (1 - ss3(clamp((f - .85) / .15, 0, 1))) : 0;
  ECO.spring = si === 0 ? 1 - up(.6) : 0;
  ECO.freeze = si === 3 ? ss3(clamp((f - .1) / .2, 0, 1)) : si === 0 ? 1 - up(.1) : 0;
  if (t < 1) { ECO.snow = ECO.freeze = ECO.aut = 0; ECO.grow = 1.6; }
  if (mode === 'cozy') { const c = LKD.centre(); ECO.dry = clamp(ECO.dry * (1 - c * .75), 0, 1); ECO.grow *= 1 + c * .28; }
}
const SEAS_TXT = ['l’herbe repousse vite, les arbres essaiment, les lapins se multiplient', 'les prés loin de l’eau se dessèchent : appelez la pluie', 'les feuilles roussissent, l’herbe pousse moins', 'rien ne pousse, les moutons ont plus faim, les lacs gèlent : les loups traversent la glace !'];
function ecoTick(dt) {
  ecoState();
  if (ECO.last !== ECO.si) {
    if (ECO.last >= 0 && started) {
      const n = ['LE PRINTEMPS !', 'L’ÉTÉ !', 'L’AUTOMNE !', 'L’HIVER !'][ECO.si];
      camN.copy(cam.position).normalize(); ono(n, camN.clone(), ['#9be07a', '#ffd23f', '#ff9a3c', '#cfe6ff'][ECO.si], 1.4); log(`${SEAS[ECO.si]} : ${SEAS_TXT[ECO.si]}.`); announce(`${SEAS[ECO.si]} : ${SEAS_TXT[ECO.si]}`);
      if (ECO.si === 0) { for (const g of grass) g.wet = Math.max(g.wet || 0, 45); for (const t of trees) t.wet = Math.max(t.wet || 0, 45); }
    }
    ECO.last = ECO.si;
  }
  const fr = ECO.freeze > .6;
  if (fr !== ECO.frozen) { ECO.frozen = fr; if (started) { camN.copy(cam.position).normalize(); ono(fr ? 'ÇA GÈLE !' : 'ÇA FOND !', camN.clone(), '#cfe6ff', 1); log(fr ? 'Les lacs peu profonds sont gelés : on y marche… loups compris.' : 'Dégel : la glace cède, gare à ceux qui sont dessus !'); } }
}
function grassTick(dt) {
  const win = ECO.si === 3; let dead = 0;
  for (const g of grass) {
    if (g.wet > 0) g.wet -= dt; if (g.bloom > 0) g.bloom -= dt; if (g.fire > 0) continue;
    const wet = g.wet > 0, dryK = Math.max(ECO.dry * (wet || g.nw ? 0 : 1), CAT.drought > 0 && !wet ? .85 : 0);
    if (Planete.estDesert(g.p)) { g.hp -= dt / 22; g.amount = Math.max(0, g.amount - dt * .02); }
    if (win) { if (g.amount > .4) g.amount -= dt * .002; }
    else if (VG.on) g.amount = Math.min(1, g.amount + dt * VIE.herbe * (g.amount + .06) * (1.02 - g.amount) * 2 * ECO.grow * (wet ? 1.6 : 1) * (g.bloom > 0 ? 3 : 1) * (1 - dryK * .6));
    else g.amount = Math.min(1, g.amount + dt * .025 * ECO.grow * (wet ? 2.5 : 1) * (1 - dryK * .75));
    if (g.amount < .05) { if (!g.low) { g.low = 1; g.hp -= VG.on ? .08 : .25; } } else if (g.amount > .5) g.low = 0;
    if (dryK > .4) g.hp -= dt / 450 * dryK;
    if (g.amount > .7 && !win) g.hp = Math.min(1, g.hp + dt / 120);
    if (g.hp <= 0) { g.dead = true; dead++; }
  }
  if (dead) { natAdd('sol', .015 * dead); for (const g of grass) if (g.dead) { burst(0, g.p, ['#a08850', '#8a6a3c'], 4, .4, .6, .9, .07, 1.5); stats.grassDead = (stats.grassDead || 0) + 1; } grass = grass.filter(g => !g.dead); onoLite('PLUS RIEN NE POUSSE…', camN, '#c9a46b', 20); }
  if (ECO.grow > .9 && grass.length < GNAT) for (const g of grass.slice()) {
    if (g.amount > .9 && g.hp > .7 && !g.wheat && Math.random() < dt * (g.wet > 0 ? 1 / 45 : 1 / 140) * ECO.grow * (g.bloom > 0 ? 3 : 1)) {
      const q = Sphere.decaler(g.p, rnd(.04, .08), rnd(0, TAU), new V3());
      if (Planete.convientALHerbe(q) && !grass.some(o => o.p.dot(q) > Math.cos(.035)) && !cols.some(c => c.p.dot(q) > Math.cos(.1))) { const n = NTG.herbe(q, .25); if (n) n.wet = g.wet; }
      if (grass.length >= GNAT) break;
    }
  }
}
/* Feu : la foudre enflamme, le feu se propage selon la saison, la cendre devient terre fertile */
const FIRE_K = () => [.55, 1.5, .9, .15][ECO.si] * (1 - ECO.snow) * (CAT.blaze ? 2.5 : 1);
const fireNear = (p, a) => { let b = null, bd = Math.cos(a); for (const f of fires) { const d = f.p.dot(p); if (d > bd) { bd = d; b = f; } } return b; };
function ignite(o, tree) {
  if (o.fire > 0 || (tree && o.amt < .3 && !o.sap)) return false;
  if (ECO.snow > .5 || (o.wet > 0 && !tree) || (o.wet > 8)) { onoLite('PSCHHH…', o.p, '#cfe6ff', 2); return false; }
  o.fire = tree ? rnd(9, 13) : rnd(3, 5); stats.fires = (stats.fires || 0) + 1; return true;
}
function safeFromFire(p) { return cols.some(c => !(CAT.blaze && CAT.blaze.c === c) && p.dot(c.p) > Math.cos(protR(c) + .02)); }
function addSoil(p, k = 1) {
  if (Planete.altitude(p) < LAND) return;
  const near = soils.find(o => o.p.dot(p) > Math.cos(.055));
  if (near) { near.r = Math.min(.085, near.r + .006 * k); near.t = Math.min(near.t, 10); return; }
  if (soils.length >= 14) return;
  const so = { p: p.clone(), r: .04, t: 0, pts: [] }; for (let i = 0; i < 9; i++) so.pts.push(i ? Sphere.decaler(p, rnd(.005, 1) * .06, rnd(0, TAU), new V3()) : p.clone()); soils.push(so);
}
function fireTick(dt) {
  fires = []; const k = FIRE_K();
  for (const t of trees) if (t.fire > 0) {
    t.fire -= dt; t.shk = .4; fires.push(t);
    if (Math.random() < dt * 9) spawnPart(0, surf(t.p, .25 + Math.random() * .5), t.p, .3, 1.4, .9, .12, pick(['#ff6a1f', '#ffb13b', '#ffe14a']), -1.6);
    if (Math.random() < dt * 2) spawnPart(0, surf(t.p, .8), t.p, .3, 1, 1.6, .16, pick(['#6b6b6b', '#8f8f8f']), -1);
    if (Math.random() < dt * .7) onoLite('CRÉPITE !', t.p, '#ff8a3c', 2.5);
    if (Math.random() < dt * .55 * k) { for (const o of trees) if (o !== t && !(o.fire > 0) && o.p.dot(t.p) > Math.cos(.055) && !safeFromFire(o.p) && Math.random() < .5) ignite(o, true); }
    if (Math.random() < dt * .8 * k) for (const g of grass) if (!(g.fire > 0) && g.p.dot(t.p) > Math.cos(.05) && !safeFromFire(g.p)) ignite(g);
    if (t.fire <= 0) { t.fire = 0; t.amt = 0; t.vig = 0; t.fall = 0; t.burnt = 1; t.deadT = 60; addSoil(t.p, 1); burst(0, t.p, ['#3a3230', '#6b6b6b', '#ff8a3c'], 10, .9, 1.2, 1, .08, 2); }
  }
  for (const g of grass) if (g.fire > 0) {
    g.fire -= dt; fires.push(g); g.amount = Math.max(0, g.amount - dt * .3);
    if (Math.random() < dt * 4) spawnPart(0, surf(g.p, .08), g.p, .3, 1, .6, .07, pick(['#ff6a1f', '#ffb13b']), -1.4);
    if (Math.random() < dt * .6 * k) { for (const o of grass) if (!(o.fire > 0) && o.p.dot(g.p) > Math.cos(.045) && !safeFromFire(o.p)) { ignite(o); break; } for (const o of trees) if (!(o.fire > 0) && o.p.dot(g.p) > Math.cos(.04) && !safeFromFire(o.p) && Math.random() < .4) ignite(o, true); }
    if (g.fire <= 0) { g.fire = 0; g.dead = true; addSoil(g.p, .5); }
  }
  if (grass.some(g => g.dead)) grass = grass.filter(g => !g.dead);
  if (fires.length) {
    for (const s of sheep) if (s.alive) { const f = fireNear(s.p, .024); if (f) { s.hp -= dt * .9; s.glow = -1; if (s.hp <= 0) kill(s, 'feu'); } }
    for (const w of wolves) if (!w.gone) { const f = fireNear(w.p, .024); if (f) { w.hp -= dt * .5; if (w.hp <= 0) killWolf(w, 'feu'); else w.flee = Math.max(w.flee || 0, 2); } }
    for (const b of rabbits) if (b.alive && fireNear(b.p, .02)) b.alive = false;
    for (const c of cols) if (c.field && fireNear(c.field.p, .07) && (c.field.sown || c.field.g > 0)) { c.field.sown = false; c.field.g = 0; c.field.stock = 0; log(`Le champ de ${c.name} part en fumée !`, c); }
  }
  for (const so of soils) {
    so.t += dt;
    if (so.t > 25 && ECO.si !== 3 && Math.random() < dt * .25 * ECO.grow) { const q = pick(so.pts); if (Planete.convientALHerbe(q) && grass.filter(g => g.wheat === so).length < 5 && !grass.some(g => g.p.dot(q) > Math.cos(.016))) { const g = NTG.herbe(q, .3); if (g) { g.wheat = so; g.hp = 1; } } }
    if (so.t > 420) so.gone = true;
  }
  if (soils.some(o => o.gone)) { for (const o of soils) if (o.gone) for (const g of grass) if (g.wheat === o) g.wheat = null; soils = soils.filter(o => !o.gone); }
}
const soilFert = so => clamp((so.t - 8) / 20, 0, 1);
function treeTick(dt) {
  let gone = false;
  for (const t of trees) {
    if (t.wet > 0) t.wet -= dt;
    if (t.fire > 0) continue; if (t.bloom > 0) t.bloom -= dt;
    if (t.amt < 1 && t.vig <= 0) { t.deadT = (t.deadT || 0) + dt; if (t.deadT > 90) gone = true; continue; }
    t.amt = Math.min(3, t.amt + dt / 45 * (VG.on ? (t.sap ? .09 : .5) : 1) * ECO.grow * (t.hu > 0 ? 1 + .7 * t.hu : 1) * (t.wet > 0 ? 2 : 1) * (t.bloom > 0 ? 2 : 1)); if (t.sap && t.amt >= 1) t.sap = false;
    if (t.amt >= 2.5 && ECO.grow > .9 && trees.length < MAXT && Math.random() < dt / (VG.on ? 9000 : 260) * ECO.grow * (t.wet > 0 ? 2 : 1) * (t.bloom > 0 ? 5 : 1)) {
      const q = Sphere.decaler(t.p, rnd(.035, .075), rnd(0, TAU), new V3()), h = Planete.altitude(q);
      if (h > .025 && h < .13 && !Planete.estMouille(q, .012) && !Planete.estPolaire(q) && !Planete.estDesert(q) && !(MT.on && Planete.estTropRaide(q)) && !trees.some(o => o.p.dot(q) > Math.cos(.028)) && !cols.some(c => c.p.dot(q) > Math.cos(.15) || (c.field && c.field.p.dot(q) > Math.cos(.1)))) { addRes(trees, MAXT, q, .1); trees[trees.length - 1].sap = true; }
    }
  }
  if (gone) trees = trees.filter(t => !(t.deadT > 90));
  fireTick(dt);
}
/* Cycle de l'eau : les nuages se chargent au-dessus de la mer, crèvent sur les terres (surtout sur les hauteurs) */
const cloudGeo = Forme.sphere(1, 12, 9), stormMat = Forme.matiereBD({ color: '#8e99ad', transparent: true }), stormInk = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, transparent: true });
const rainGeo = (() => { const pos = []; for (let i = 0; i < 46; i++) { const x = rnd(-.9, .9), z = rnd(-.9, .9), y = rnd(-2.4, .2); pos.push(x, y, z, x - .03, y - .38, z); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return g; })();
const rainMat = new THREE.LineBasicMaterial({ color: '#6fa8ff', transparent: true, opacity: .85 }), snowMat = new THREE.PointsMaterial({ color: '#ffffff', size: .11 });
let stormT = 15;
function makeStorm(p, o = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  for (const [x, y, z, r] of [[0, 0, 0, .75], [.6, .1, .1, .55], [-.6, .05, -.05, .6], [.1, .28, .3, .5], [-.2, .22, -.4, .5]]) { const m = new THREE.Mesh(cloudGeo, stormMat), mo = new THREE.Mesh(cloudGeo, stormInk); mo.scale.setScalar(1.07); m.add(mo); m.position.set(x, y, z); m.scale.set(r * 1.3, r, r * 1.1); body.add(m); }
  const rain = new THREE.LineSegments(rainGeo, rainMat), snow = new THREE.Points(rainGeo, snowMat); rain.visible = snow.visible = false; g.add(rain); g.add(snow); scene.add(g);
  const st = Object.assign({ p: p.clone(), v: Sphere.capAuHasard(p).multiplyScalar(rnd(.008, .016)), water: .25, t: 0, life: rnd(80, 140), g, body, rain, snow, raining: 0, hold: 0, god: false }, o);
  storms.push(st); return st;
}
function weatherTick(dt) {
  if (CY.on) { CY.vivreNuages(dt); return; }
  if ((stormT -= dt) <= 0) {
    stormT = rnd(22, 40) / [1.1, .5, 1.1, .8][ECO.si];
    if (storms.filter(s => !s.god).length < 4) { const q = Sphere.autourDe(Sphere.lieuAuHasard(), .6, q => Planete.altitude(q) < -.02, 40); if (q) makeStorm(q); }
  }
  const snowing = ECO.si === 3 && ECO.f > .08;
  for (const s of storms) {
    s.t += dt; const h = Planete.altitude(s.p);
    if (s.hold > 0) s.hold -= dt; else { s.p.addScaledVector(s.v, dt).normalize(); s.v.addScaledVector(s.p, -s.p.dot(s.v)); }
    if (h < 0 && !s.god) { s.water = Math.min(1, s.water + dt * .03); s.raining = 0; }
    else { s.raining = !(CAT.drought > 0 && !s.god) && ((s.god && s.hold > 0) || h > .065 || s.water > .65) && s.water > .04 ? 1 : 0; if (s.raining) { s.water -= dt * (h > .065 ? .03 : .02) * (s.god ? .5 : 1); rainOn(s.p, .17, snowing || Planete.estPolaire(s.p)); } }
    if (s.thunder > 0) thunderTick(s, dt, h);
    if (!s.raining && h >= 0 && ECO.dry > .5 && mode !== 'cozy' && Math.random() < dt * .006) { const t = Sphere.plusProche(trees, s.p, .2, t => t.amt >= 1 && !(t.fire > 0) && !safeFromFire(t.p)); if (t && ignite(t, true)) { fxBolt(t.p); ono('ORAGE SEC !', t.p, '#fff27a', 1.1); log('La foudre d’un orage sec embrase un bois', { ui: '#e07a30' }); } }
    if ((s.t > s.life && !s.raining) || (s.water <= .03 && h >= 0)) s.dead = true;
  }
  if (storms.some(s => s.dead)) storms = storms.filter(s => { if (!s.dead) return true; scene.remove(s.g); return false; });
}
function rainOn(p, r, snowing) {
  const cr = Math.cos(r), w = snowing ? 70 : 25;
  for (const g of grass) if (g.p.dot(p) > cr) { g.wet = Math.max(g.wet || 0, w); if (!snowing && g.hp < 1) g.hp = Math.min(1, g.hp + .002); }
  for (const t of trees) if (t.p.dot(p) > cr) { t.wet = Math.max(t.wet || 0, w); if (t.fire > 0) { t.fire = 0; t.amt = Math.max(.4, t.amt - 1); onoLite('PSCHHH !', t.p, '#cfe6ff', 3); } }
  for (const g of grass) if (g.fire > 0 && g.p.dot(p) > cr) g.fire = 0;
  for (const c of cols) if (c.field && c.field.p.dot(p) > cr) c.field.wet = Math.max(c.field.wet || 0, w);
  if (!snowing) { for (const z of zones) if (z.k === 'desert' && z.p.dot(p) > Math.cos(z.r + r)) z.t -= .12; if (CAT.blaze && CAT.blaze.c.p.dot(p) > Math.cos(r + .05)) { CAT.blaze.vil = 0; CAT.blaze.ext = Math.max(CAT.blaze.ext, 3); } }
}
/* Lapins : ils broutent, pullulent au printemps, nourrissent les loups */
const RCAP = 40; let rabbitImmT = 60;
function makeRabbit(p, age = 0) { if (rabbits.length >= MAXRB) return null; const r = new Lapin({ id: ++sid, p: p.clone(), head: Sphere.capAuHasard(p), hunger: rnd(0, .3), age, life: rnd(260, 420), alive: true, tg: null, patch: null, moving: 0, fert: 0, rest: rnd(0, 3), stam: 2, job: 0, kind: 'rabbit' }); r.name = nameFor(RABN, r.id); rabbits.push(r); return r; }
function seedRabbits(n = 3) {
  for (let k = 0; k < n; k++) { const q = Sphere.autourDe(Sphere.lieuAuHasard(), .5, q => Planete.convientALHerbe(q) && !cols.some(c => c.p.dot(q) > Math.cos(.4)), 60); if (!q) continue; for (let i = 0; i < 4; i++) makeRabbit(Sphere.autourDe(q, .05, Planete.estTerre, 10) || q, rnd(30, 120)); }
}
 
