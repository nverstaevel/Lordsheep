/* ================= Contemplation : les bêtes vivent ensemble ================= */
class Aigle extends Animal {}
class Heron extends Animal {}
class Ecureuil extends Animal {}
class Herisson extends Animal {}
const EGB = '#6b4a2f';
/* l'aigle royal : corps, tête à part (elle regarde autour pendant que le corps reste droit), ailes aux rémiges « en doigts » qui se replient sur les flancs, serres jaunes */
const EGL = '#8a6440', EGD = '#3a281a', EGG = '#c49a4c';
const z2EagleGeo = merge([[sph(.09, 12, 10), EGB, M(0, 0, 0, .78, .72, 1.5)], [sph(.07, 10, 8), '#563a24', M(0, -.03, .04, .8, .65, 1.1)], [sph(.06, 8, 6), EGL, M(0, .04, -.03, .85, .4, 1.15)],
  [sph(.042, 8, 6), EGB, M(0, .035, .11, 1, 1.1, 1)], [box(.1, .012, .15), EGD, M(0, .005, -.2)], [box(.08, .013, .04), '#6e5030', M(0, .006, -.13)],
  [sph(.03, 8, 6), '#5a3d26', M(.035, -.055, .03, 1, 1.5, 1)], [sph(.03, 8, 6), '#5a3d26', M(-.035, -.055, .03, 1, 1.5, 1)],
  [cyl(.009, .008, .03, 5), '#e8b830', M(.035, -.098, .035)], [cyl(.009, .008, .03, 5), '#e8b830', M(-.035, -.098, .035)],
  ...[-1, 1].flatMap(x => [0, 1, 2].map(j => [cone(.005, .022, 4), '#2a2420', M(x * .035 + (j - 1) * .008, -.112, .048, 1, 1, 1, Math.PI / 2 + .6)]))]);
const z2EagleHeadGeo = merge([[sph(.045, 12, 10), EGG, M(0, .03, .02, .9, .88, 1.15)], [sph(.038, 10, 8), '#d6ae5c', M(0, .036, -.014, 1, .9, .95)], [box(.064, .012, .034), EGB, M(0, .05, .046, 1, 1, 1, .15)],
  [sph(.009, 8, 6), '#3a1f0c', M(.029, .036, .05)], [sph(.009, 8, 6), '#3a1f0c', M(-.029, .036, .05)], [sph(.0028, 4, 3), '#ffffff', M(.031, .039, .057)], [sph(.0028, 4, 3), '#ffffff', M(-.031, .039, .057)],
  [sph(.013, 8, 6), '#e8b830', M(0, .03, .07, 1, .8, 1)], [cone(.011, .034, 6), '#4a443c', M(0, .028, .09, 1, .9, 1, Math.PI / 2)], [cone(.006, .018, 4), '#2a2622', M(0, .019, .105, 1, 1, 1, Math.PI / 2 + 1.3)]]);
const z2EagleW = side => merge([[sph(.1, 10, 6), EGB, M(side * .09, 0, -.005, .95, .08, .68)], [sph(.07, 8, 6), EGL, M(side * .08, .004, .025, 1, .08, .45)], [sph(.08, 8, 6), '#4a3220', M(side * .2, 0, -.008, 1, .07, .7)],
  ...[0, 1, 2, 3, 4].map(j => [box(.085, .008, .017), EGD, M(side * (.285 - j * .006), 0, .03 - j * .022)])]);
const z2CargoR = merge([[sph(.03, 8, 6), '#9a8a78', M(0, 0, 0, .85, .75, 1.3)], [sph(.02, 6, 5), '#9a8a78', M(0, .01, .035)], [cone(.008, .035, 4), '#9a8a78', M(.008, .03, .03, 1, 1, 1, -.5)], [cone(.008, .035, 4), '#9a8a78', M(-.008, .03, .03, 1, 1, 1, -.5)], [sph(.01, 5, 4), '#ffffff', M(0, .005, -.04)]]);
const z2CargoF = merge([[sph(.03, 8, 6), '#b9c7d2', M(0, 0, 0, .55, .7, 1.6)], [cone(.02, .035, 4), '#8fa3b3', M(0, 0, -.058, .4, 1, 1, -Math.PI / 2)], [sph(.004, 4, 3), '#111111', M(.012, .006, .036)]]);
const _eA = new THREE.Matrix4(), _eB = new THREE.Matrix4(), _eE = new THREE.Euler();
/* aile d'aigle : fold = 0 déployée selon l'angle a, 1 repliée le long du flanc (rémiges vers la queue) */
function z2EagleWing(mesh, i, side, a, fold, flex = 0) {
  _eA.makeTranslation(side * (.04 + .012 * fold), .022 + .01 * fold, .05 * fold).multiply(_eB.makeRotationY(side * (1.42 * fold + flex)));
  _eA.multiply(_eB.makeRotationZ(side * (a * (1 - fold) - .32 * fold))).multiply(_eB.makeRotationX(-1.25 * fold)).multiply(_eB.makeScale(1 - .27 * fold, 1, 1));
  mesh.setMatrixAt(i, _eB.multiplyMatrices(_zM, _eA));
}
const HRC = '#c4ccd6';
const z2HeronGeo = merge([[sph(.068, 11, 8), HRC, M(0, .325, -.012, .82, .8, 1.55, .12)], [sph(.05, 9, 7), '#dfe5ec', M(0, .325, .045, .78, .95, .9)], [box(.045, .01, .085), '#7d8894', M(0, .31, -.13, 1, 1, 1, .3)],
  ...[1, -1].flatMap(k => [[sph(.056, 9, 6), '#9aa7b6', M(k * .042, .34, -.024, .36, .72, 1.6, .16)], [sph(.02, 7, 5), '#2c3440', M(k * .045, .35, .04, .5, 1, 1)], [cone(.012, .09, 5), '#4a5462', M(k * .028, .322, -.12, .6, 1, 1, -1.85)]]), ...[-.008, .004, .012].map((x, i) => [cone(.004, .06, 4), '#eef2f6', M(x, .29 - .006 * i, .072, 1, 1, .6, 2.85)]),
  ...tubYZ([[.345, .068], [.378, .104], [.415, .102], [.45, .078], [.485, .082], [.512, .104]], .019, .0125, '#e6ebf1', 0, 7), [sph(.0265, 9, 7), '#f4f6f9', M(0, .522, .122, .82, .82, 1.35)], ...[1, -1].map(k => [sph(.014, 7, 5), '#20262e', M(k * .0125, .5335, .108, .55, .5, 2, -.12)]), ...[.006, -.006].map(x => [cone(.0038, .075, 4), '#20262e', M(x, .517, .066, 1, 1, 1, -2)]), [cone(.0095, .115, 6), '#f0b428', M(0, .517, .205, .8, 1, 1, Math.PI / 2 + .03)], ...oeil3(.0185, .527, .137, .0056, '#f2cf3a'),
  ...[1, -1].flatMap(k => [[cyl(.0068, .0055, .15, 5), '#b98f34', M(k * .022, .225, .003)], [sph(.0085, 6, 5), '#a87e2a', M(k * .022, .15, .003)], [cyl(.005, .0055, .15, 5), '#b98f34', M(k * .022, .075, .003)], ...[-.45, 0, .45].map(a => [cyl(.0028, .002, .04, 4), '#a87e2a', M(k * .022 + Math.sin(a) * .016, .003, .003 + Math.cos(a) * .016, 1, 1, 1, Math.PI / 2, 0, -a)])])]);
const z2HeronW = side => merge([[sph(.05, 9, 5), '#9aa7b6', M(side * .075, 0, .012, 1.75, .16, 1)], ...Array.from({ length: 9 }, (_, i) => [box(.026 + (i > 5 ? .004 : 0), .005, .1 + .006 * (i % 2) - (i > 6 ? .012 * (i - 6) : 0)), i > 3 ? '#2f3640' : '#8b96a3', M(side * (.02 + .029 * i), -.001 * i, -.03 + .003 * i, 1, 1, 1, 0, side * (i > 4 ? -.16 * (i - 4) : 0))])]);
const SQC = '#c2612b';
const z2SquirGeo = merge([[sph(.035, 8, 6), SQC, M(0, .05, 0, .9, 1.1, 1.2)], [sph(.024, 6, 5), '#f4e3c8', M(0, .045, .02, .8, 1, .8)], [sph(.028, 8, 6), SQC, M(0, .095, .04)],
  [cone(.01, .03, 4), SQC, M(.015, .125, .035)], [cone(.01, .03, 4), SQC, M(-.015, .125, .035)], ...eyes2(.014, .1, .062, .006), [sph(.045, 8, 6), '#d9783a', M(0, .1, -.06, .7, 1.6, .8)]]);
const z2HogGeo = (() => { const S = []; for (let i = 0; i < 54; i++) { const u = (i + .5) / 54, a = i * 2.39996, y = 1 - u * .98, r = Math.sqrt(1 - y * y), n = new V3(Math.cos(a) * r, y, Math.sin(a) * r); if (n.z > .62) continue; const d = n.clone().add(new V3(0, .12, -.5)).normalize(), m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d)); m.setPosition(n.x * .05 + d.x * .008, .036 + n.y * .038 + d.y * .008, n.z * .066 - .004 + d.z * .008); S.push([cone(.0062, .03, 4), i % 3 ? '#4a3527' : '#c9a983', m]); }
  return merge([[sph(.05, 10, 7), '#5a4334', M(0, .036, -.004, 1, .74, 1.3)], [sph(.043, 9, 6), '#e0c09a', M(0, .023, .006, 1, .5, 1.3)], ...S, [sph(.031, 9, 7), '#e6c8a2', M(0, .033, .057, .92, .82, .95)], [cone(.017, .042, 7), '#d9b48f', M(0, .029, .092, 1, 1, .85, Math.PI / 2)], [sph(.0075, 6, 5), '#141110', M(0, .031, .114)], ...[1, -1].map(k => [sph(.0105, 6, 5), '#b98d6a', M(k * .025, .052, .05, .9, 1, .45)]), ...oeil3(.0195, .041, .075, .0052), ...[[.026, .036], [-.026, .036], [.026, -.036], [-.026, -.036]].map(([x, z]) => [cyl(.008, .009, .03, 6), '#b08a68', M(x, .012, z)])]); })();
const z2BoneGeo = merge([[cyl(.009, .009, .14, 5), '#f2ede2', M(0, .01, 0, 1, 1, 1, Math.PI / 2)], [cyl(.008, .008, .1, 5), '#f2ede2', M(.03, .01, .02, 1, 1, 1, 1.2)], [sph(.02, 6, 5), '#f2ede2', M(-.05, .015, -.02)], [sph(.015, 6, 5), '#e6dfcf', M(.04, .012, -.03)]]);
const z2Eagle = mkIM(z2EagleGeo, 2), z2EagleL = mkIM(z2EagleW(1), 2), z2EagleR = mkIM(z2EagleW(-1), 2), z2EagleH = mkIM(z2EagleHeadGeo, 2), z2CargoRM = mkIM(z2CargoR, 1), z2CargoFM = mkIM(z2CargoF, 1), z2Heron = mkIM(z2HeronGeo, 3), z2HeronL = mkIM(z2HeronW(1), 3), z2HeronR = mkIM(z2HeronW(-1), 3);
const z2Squir = mkIM(z2SquirGeo, 6), z2Hog = mkIM(z2HogGeo, 4), z2Bone = mkIM(z2BoneGeo, 8);
for (const [m, n] of [[z2Eagle, 2], [z2Heron, 3], [z2Squir, 6], [z2Hog, 4]]) { const h = new THREE.InstancedMesh(m.geometry, hullMat(.012), n); h.instanceMatrix = m.instanceMatrix; h.frustumCulled = false; h.count = 0; scene.add(h); hulls.push([m, h]); }
Z2M.push(z2Eagle, z2EagleL, z2EagleR, z2EagleH, z2CargoRM, z2CargoFM, z2Heron, z2HeronL, z2HeronR, z2Squir, z2Hog, z2Bone);
const okShallow = q => { const h = H(q); return h < -.004 && h > -.03 && !iced(q) && !polar(q); };
const z2Near = (L, p, a) => { let best = null, bd = Math.cos(a); for (const x of L) { if (!x || x.dead || x.alive === false) continue; const d = x.p.dot(p); if (d > bd) { bd = d; best = x; } } return best; };
const z2Head = (e, tp, k = 1) => { _zt.copy(tp).addScaledVector(e.p, -e.p.dot(tp)); if (_zt.lengthSq() > 1e-12) { (e.h || e.head).lerp(_zt.normalize(), k); const h = e.h || e.head; h.addScaledVector(e.p, -e.p.dot(h)).normalize(); } };
function czStart4() {
  /* corbeaux : deux petites bandes */
  crows = []; for (let i = 0; i < 6; i++) { const t = pick(trees.filter(t => t.amt >= 1.5 && !polar(t.p) && !desertAt(t.p))); const k = t && makeCrow(t); if (k) k.cz = { job: 'roost', t: rnd(2, 10), tree: t }; }
  { const c = find2(q => H(q) > .05 && !polar(q) && !desertAt(q)); if (c) Z2.eagle = new Aigle({ p: c.clone(), h: randTangent(c), alt: 2.6, st: 'soar', c: c.clone(), a: 0, t: 0, mob: 0, ph: rnd(0, 9) }); }
  for (let i = 0; i < 2; i++) { const b = Z2.bears[0], c = i === 0 && b && find2(okShallow, 400, b.hc, .3) || find2(okShallow); if (c) { const hh = randTangent(c); Z2.herons.push(new Heron({ p: c, h: hh, head: hh, st: 'stand', t: rnd(2, 6), k: 0, id: i })); } }
  for (let i = 0; i < 4; i++) { const fx = Z2.foxes[i % 2], tt = trees.filter(t => t.amt >= 1.5 && !polar(t.p)), nf = fx && i < 2 ? tt.filter(t => t.p.dot(fx.hc) > Math.cos(.1)) : []; const t = pick(nf.length ? nf : tt.filter(t => forestN(t.p) > .05)); if (t) Z2.squirrels.push(new Ecureuil({ p: t.p.clone(), head: randTangent(t.p), tree: t, st: 'top', t: rnd(2, 8), k: 1, ph: rnd(0, 9), id: i })); }
  for (let i = 0; i < 3; i++) { const fx = Z2.foxes[i % 2], c = fx && find2(okDeer, 300, fx.hc, .09) || find2(q => okDeer(q) && forestN(q) > .04) || find2(okDeer); if (c) Z2.hogs.push(new Herisson({ p: c, head: randTangent(c), home: c.clone(), st: 'sleep', t: 0, curl: 0, ph: rnd(0, 9) })); }
  czStart5();
}
function z2See(k, p) { RGD.noter(k, p); if (p && p.dot(CZ.vc) < Math.cos(.42)) return; czSee('s_' + k); if (p && !dsNon(k, p) && !DSN.D['s_' + k] && DSN.Q.length < 12 && !DSN.Q.some(q => q.k === 's_' + k)) DSN.Q.push({ k: 's_' + k, p, t: 2.6 }); muSourire(); }
/* --- Corbeaux --- */
function z2CrowFly(k, tp, alt, dt, sp = .05) {
  k.st = 'fly'; const d = Math.acos(clamp(k.p.dot(tp), -1, 1)); z2Head(k, tp, d < .1 ? 1 : Math.min(1, dt * 4)); const cruise = d > .05 ? 1.1 : alt + (1.1 - alt) * d / .05;
  k.alt += (Math.max(cruise, alt) - k.alt) * Math.min(1, dt * 2.5);
  if (d < .003) { k.p.copy(tp); k.alt += (alt - k.alt) * Math.min(1, dt * 6); return Math.abs(k.alt - alt) < .03; }
  czMove({ p: k.p, h: k.head }, Math.min(sp, d * 4 + .008), dt); return false;
}
/* un corbeau au sol se pose à côté des bêtes, jamais dedans */
const z2Beasts = () => [...Z2.flock, ...CZ.walkers, ...Z3.boars, ...Z2.wolves, ...Z2.bears];
const z2CrowFree = q => !z2Beasts().some(e => e.p.dot(q) > Math.cos(.05 * (e.sc || 1)));
function z2CrowSpot(hd) { for (let i = 0; i < 10; i++) { const q = offsetDir(hd.p, rnd(.055, .08) * Math.max(1, hd.sc || 1), rnd(0, TAU), new V3()); if (H(q) > LAND && z2CrowFree(q)) return q; } return offsetDir(hd.p, .07, rnd(0, TAU), new V3()); }
function z2CrowPick(k) {
  const c = k.cz, P = Z2.pack, E = Z2.eagle; c.t = rnd(8, 16);
  if (isNight(k.p)) { c.job = 'goTree'; c.tree = nearestIn(trees, k.p, .5, z7Tree(k)) || c.tree; return; }
  const cc = z2Near(Z2.carcass, k.p, 1);
  if (cc) { const busy = Z2.wolves.some(w => w.p.dot(cc.p) > Math.cos(.05)) || (E && E.st === 'scav' && E.p.dot(cc.p) > Math.cos(.02) && Math.random() < .5);
    if (busy) { c.job = 'wait'; c.tree = nearestIn(trees, cc.p, .12, z7Tree(k)) || c.tree; c.cc = cc; return; } c.job = 'scav'; c.cc = cc; c.spot = offsetDir(cc.p, rnd(.006, .014), rnd(0, TAU), new V3()); return; }
  if (E && E.st !== 'flee' && E.p.dot(k.p) > Math.cos(.45) && !isNight(E.p) && Math.random() < .45) { for (const o of crows) if (o.p.dot(k.p) > Math.cos(.3) && o.cz) { o.cz.job = 'mob'; o.cz.tgt = E; o.cz.t = rnd(10, 16); o.cz.a = rnd(0, TAU); } return; }
  const ow = Z2.owls.find(o => o.st === 'perch' && o.p.dot(k.p) > Math.cos(.4)); if (ow && Math.random() < .2) { c.job = 'mob'; c.tgt = ow; c.a = rnd(0, TAU); c.t = rnd(8, 12); return; }
  const x = Math.random(), sh = z2Near(Z2.flock.filter(s => !s.lamb && s.st !== 'flee'), k.p, .45);
  if (sh && x < .3 && !crows.some(o => o !== k && o.cz && o.cz.job === 'ride' && o.cz.s === sh)) { c.job = 'ride'; c.s = sh; c.t = rnd(15, 30); return; }
  const hd = z2Near([...Z2.flock, ...CZ.walkers.filter(e => e.kind === 'deer'), ...Z3.boars], k.p, .5);
  if (hd && x < .75) { c.job = 'forage'; c.spot = z2CrowSpot(hd); c.ref = hd; return; }
  c.job = 'goTree'; c.tree = nearestIn(trees, k.p, .4, z7Tree(k)) || c.tree;
}
function z2CrowSim(k, dt) {
  const c = k.cz || (k.cz = { job: 'roost', t: 3 }); c.t -= dt; k.scare = 0;
  const E = Z2.eagle; if (E && c.job !== 'mob' && c.job !== 'ride' && !isNight(k.p) && ['soar', 'carry', 'scav', 'eat', 'perch'].includes(E.st) && Math.random() < dt * (E.st === 'soar' ? .03 : .25) && E.p.dot(k.p) > Math.cos(.3)) {
    c.on = 0; for (const o of crows) if (o.cz && o.p.dot(k.p) > Math.cos(.35) && o.cz.job !== 'mob') { o.cz.job = 'mob'; o.cz.on = 0; o.cz.tgt = E; o.cz.t = rnd(10, 16); o.cz.a = rnd(0, TAU); } czSfx('caw', k.p); }
  switch (c.job) {
    case 'roost': { const t = c.tree; if (t && z7Big(t)) { const n = nearestIn(trees, k.p, .5, z7Tree(k)); if (n) { c.tree = n; c.job = 'goTree'; break; } } if (t) { k.p.copy(t.p); k.alt = treeTop(t); } k.st = 'roost'; if (c.t <= 0 && !isNight(k.p)) z2CrowPick(k); else if (c.t <= 0) c.t = 5; break; }
    case 'goTree': { const t = c.tree; if (!t) { z2CrowPick(k); break; } if (z2CrowFly(k, t.p, treeTop(t), dt)) { c.job = 'roost'; c.t = isNight(k.p) ? 20 : rnd(6, 14); } break; }
    case 'forage': { if (!c.on) { if (z2CrowFly(k, c.spot, 0, dt)) { c.on = 1; c.hopT = rnd(1, 3); } break; }
      k.st = 'peck'; if ((c.hopT -= dt) <= 0) { c.hopT = rnd(1.5, 4); c.spot = c.ref && !c.ref.dead && c.ref.p.dot(k.p) < Math.cos(.08) ? z2CrowSpot(c.ref) : randAround(k.p, .012, q => H(q) > LAND && z2CrowFree(q), 6) || c.spot; c.on = 0; }
      if (c.t <= 0) { c.on = 0; z2CrowPick(k); } break; }
    case 'ride': { const s = c.s; if (!s || !Z2.flock.includes(s) || s.st === 'flee' || isNight(k.p)) { c.on = 0; z2CrowPick(k); break; }
      const top = .55 * s.sc; if (!c.on) { if (z2CrowFly(k, s.vp || s.p, top, dt, .06)) { c.on = 1; z2See('ride', k.p); CZ.evenement('ride', k.p); } break; }
      k.p.copy(s.vp || s.p).addScaledVector(s.head, -.004 * s.sc).normalize(); k.vp = k.p.clone(); k.alt = top + (s.moving ? Math.abs(Math.sin(vanim * 12 + s.ph)) * .035 : 0) - (s.st === 'graze' ? .09 * s.sc : s.st === 'rest' ? .2 * s.sc : 0); k.va = k.alt; k.st = 'roost'; k.head.copy(s.head);
      if (Math.random() < dt * .08) { k.caw = .7; czSfx('caw', k.p); } if (c.t <= 0) { c.on = 0; z2CrowPick(k); } break; }
    case 'wait': { const t = c.tree; if (!c.cc || c.cc.t <= 0) { z2CrowPick(k); break; } if (t && !c.on) { if (z2CrowFly(k, t.p, treeTop(t), dt)) c.on = 1; break; } if (t) { k.p.copy(t.p); k.alt = treeTop(t); } k.st = 'roost';
      if (Math.random() < dt * .15) { k.caw = .7; czSfx('caw', k.p); } if (c.t <= 0) { c.on = 0; z2CrowPick(k); } break; }
    case 'scav': { const cc = c.cc; if (!cc || cc.t <= 0) { c.on = 0; z2CrowPick(k); break; } if (Z2.wolves.some(w => w.p.dot(cc.p) > Math.cos(.04))) { c.on = 0; c.job = 'wait'; c.tree = nearestIn(trees, cc.p, .12, z7Tree(k)); break; }
      if (!c.on) { if (z2CrowFly(k, c.spot, 0, dt)) { c.on = 1; z2See('scav', k.p); if (!cc.said) { cc.said = 1; CZ.evenement('scav', k.p); } } break; } k.st = 'peck'; z2Head(k, cc.p, 1); if (c.t <= 0) { c.on = 0; z2CrowPick(k); } break; }
    case 'bath': { const pd = c.pd; if (!pd || pd.t > pd.life) { c.on = 0; z2CrowPick(k); break; } if (!c.on) { if (z2CrowFly(k, c.spot, 0, dt)) { c.on = 1; z2See('bath', k.p); CZ.evenement('bath', k.p); czSfx('splash', k.p); } break; }
      k.st = 'peck'; if (Math.random() < dt * 3) burst(0, k.p, ['#ffffff', '#bfe6ff'], 2, .25, .9, .5, .03, 3); if (Math.random() < dt * .5) k.caw = .4; if (c.t <= 0) { c.on = 0; z2CrowPick(k); } break; }
    case 'mob': { const T2 = c.tgt; if (!T2 || c.t <= 0 || isNight(k.p) || (T2 === Z2.eagle && T2.st === 'flee')) { c.job = 'goTree'; c.tree = nearestIn(trees, k.p, .4, z7Tree(k)) || c.tree; break; }
      c.a += dt * 2.6; const tp = offsetDir(T2.p, .03, c.a, _zb).clone(), alt = T2 === Z2.eagle ? T2.alt + .25 * Math.sin(c.a * 1.3) : (T2.tree ? treeTop(T2.tree) + .35 : .5);
      z2CrowFly(k, tp, alt, dt, .07); k.scare = 1; if (Math.random() < dt * .9) { k.caw = .7; czSfx('caw', k.p); }
      if (T2 === Z2.eagle) T2.mob += dt; else if (Z2.owls.includes(T2)) { T2.ruf = .6; T2.awake = 2; T2.yt = (T2.yt || 0) + rnd(-1, 1) * dt * 3; }
      if (k.p.dot(T2.p) > Math.cos(.06)) { z2See(T2 === Z2.eagle ? 'mob' : 'mobowl', k.p); if (Math.random() < dt * .3) CZ.evenement(T2 === Z2.eagle ? 'mob' : 'mobowl', k.p); } break; }
  }
}
/* --- Aigle --- */
function z2EagleSim(dt) {
  const E = Z2.eagle; if (!E) return; const night = isNight(E.p) && E.st !== 'carry';
  const move = (sp) => czMove(E, sp, dt);
  if (night && !['roost', 'toRoost'].includes(E.st)) { if (E.st === 'perch' || E.st === 'eat') { E.st = 'roost'; E.cargo = null; } else { E.st = 'toRoost'; E.tree = nearestIn(trees, E.p, .6, t => t.amt >= 1.5) || pick(trees); } }
  E.fl = 0; E.low = 0;
  switch (E.st) {
    case 'toRoost': case 'carry': case 'toPerch': { const t = E.tree; if (!t) { E.st = 'soar'; break; } const d = Math.acos(clamp(E.p.dot(t.p), -1, 1)); E.fl = d < .03; z2Head(E, t.p, d < .12 ? 1 : Math.min(1, dt * 3)); E.alt += ((d > .06 ? 1.6 : treeTop(t) + .07 + d / .06 * 1.2) - E.alt) * Math.min(1, dt * 2);
      if (d < .004) { E.p.copy(t.p); E.alt = treeTop(t); E.t = E.st === 'carry' ? 14 : rnd(25, 45); E.st = E.st === 'carry' ? 'eat' : E.st === 'toPerch' ? 'perch' : 'roost'; } else move(Math.min(.06, d * 1.5 + .006)); break; }
    case 'roost': if (!night) E.st = 'climb'; break;
    case 'eat': if ((E.t -= dt) <= 0) { E.cargo = null; E.st = 'perch'; E.t = rnd(15, 30); } if (E.mob > 2.5) { E.st = 'climb'; } break;
    case 'perch': if ((E.t -= dt) <= 0 || E.mob > 2.5) { E.st = 'climb'; if (E.mob > 2.5) czSfx('eagle', E.p); } break;
    case 'fish': { const fp = E.fp, d = Math.acos(clamp(E.p.dot(fp), -1, 1)); z2Head(E, fp, d < .12 ? 1 : Math.min(1, dt * 3)); E.alt += (Math.min(2.6, d / .1 * 2.4 + .02) - E.alt) * Math.min(1, dt * 2.5); E.low = E.alt < .45; move(Math.min(.06, d * 1.5 + .008));
      if (d < .006) { spawnPart(2, fp.clone().multiplyScalar(R + .01), fp, 0, 0, 1.3, .16, '#fff'); burst(0, fp, ['#ffffff', '#cfeaff'], 9, .4, 1.5, .7, .05, 3); czSfx('splash', fp);
        if (E.sure || Math.random() < .5) { E.cargo = 'f'; E.st = 'carry'; E.tree = nearestIn(trees, E.p, .4, t => t.amt >= 1.5) || pick(trees); CZ.evenement(E.sure ? 'steal' : 'eaglefish', E.p); z2See(E.sure ? 'steal' : 'eaglefish', E.p); } else { E.st = 'climb'; CZ.evenement('eaglemiss', E.p); } E.sure = 0; } break; }
    case 'steal': { const o = E.ot; if (!o || !o.fish || o.st !== 'float') { E.st = 'climb'; break; } const d = Math.acos(clamp(E.p.dot(o.p), -1, 1)); z2Head(E, o.p, d < .12 ? 1 : Math.min(1, dt * 3)); E.alt += (Math.min(2.6, d / .1 * 2.4 + .1) - E.alt) * Math.min(1, dt * 2.5); move(Math.min(.06, d * 1.5 + .008));
      if (d < .05) { const drop = Math.random() < .6; o.fish = 0; o.st = 'dive'; o.t = rnd(3, 5); spawnPart(2, o.p.clone().multiplyScalar(R + .01), o.p, 0, 0, 1, .12, '#fff'); czSfx('splash', o.p);
        if (drop) { E.st = 'fish'; E.fp = o.p.clone(); E.sure = 1; } else { E.st = 'climb'; CZ.evenement('stealmiss', E.p); } } break; }
    case 'climb': E.alt += (2.6 - E.alt) * Math.min(1, dt * .8); move(.04); czTurn(E, dt * .6); if (E.alt > 2.4) { E.st = 'soar'; E.c.copy(E.p); } break;
    case 'flee': E.t -= dt; E.alt += (3.2 - E.alt) * Math.min(1, dt); z2Head(E, E.c, Math.min(1, dt * 2)); move(.09); if (E.t <= 0 || E.p.dot(E.c) > Math.cos(.02)) { E.st = 'soar'; E.mob = 0; } break;
    case 'dive': { const r = E.prey; if (!r || r.alive === false) { E.st = 'climb'; break; } z2Head(E, r.p, 1); const d = Math.acos(clamp(E.p.dot(r.p), -1, 1)); E.alt = Math.max(.05, Math.min(E.alt, d / .12 * 2.6)); move(.075);
      if (d < .008) { if (Math.random() < .35) { r.alive = false; E.cargo = 'r'; E.st = 'carry'; E.tree = nearestIn(trees, E.p, .3, t => t.amt >= 1) || pick(trees); CZ.evenement('eaglecatch', E.p); } else { E.st = 'climb'; CZ.evenement('eaglemiss', E.p); } } break; }
    case 'scav': { const cc = E.cc; if (!cc || cc.t <= 0 || Z2.wolves.some(w => w.p.dot(cc.p) > Math.cos(.04))) { E.st = 'climb'; break; } const d = Math.acos(clamp(E.p.dot(cc.p), -1, 1)); z2Head(E, cc.p, d < .12 ? 1 : Math.min(1, dt * 3));
      if (d > .006) { E.alt += (Math.min(2.6, d / .1 * 2.6) - E.alt) * Math.min(1, dt * 2); move(Math.min(.05, d * 1.5 + .004)); } else { E.alt += (0 - E.alt) * Math.min(1, dt * 3); E.landed = 1; } if (E.mob > 3) { E.st = 'flee'; E.t = 10; E.c = randAround(E.p, .8, q => H(q) > 0, 20) || randDir(); } break; }
    default: { /* soar */ if ((E.rt = (E.rt || 0) - dt) <= 0) { E.rt = rnd(35, 60); const tg = pick([...(typeof rabbits !== 'undefined' ? rabbits.filter(r => r.alive !== false) : []), ...Z2.flock, ...Z2.carcass]); if (tg) E.go = tg.p.clone(); }
      if (E.go) { E.c.lerp(E.go, Math.min(1, dt * .05)).normalize(); }
      E.a += dt * .4; E.c.addScaledVector(randTangent(E.c), dt * .002).normalize(); gfCercle(E, E.c, .13, dt); move(.05); E.alt += (2.6 + .25 * Math.sin(T * .3) - E.alt) * Math.min(1, dt);
      if (E.mob > 2.5) { E.st = 'flee'; E.t = 12; E.c = randAround(E.p, .8, q => H(q) > 0, 20) || randDir(); czSfx('eagle', E.p); break; }
      if (Math.random() < dt * .25) { const r = z2Near(rabbits, E.p, .25); if (r) { E.st = 'dive'; E.prey = r; czSfx('eagle', E.p); z2See('eagle', E.p); break; } }
      if (Math.random() < dt * .03) { const fp = find2(q => H(q) < -.008 && H(q) > -.06 && !iced(q) && !polar(q), 120, E.p, .35); if (fp) { E.st = 'fish'; E.fp = fp; E.sure = 0; czSfx('eagle', E.p); break; } }
      if (Math.random() < dt * .6 && !(E.scd > T)) { const o = Z3.otters.find(o => o.fish && o.st === 'float' && !isNight(o.p) && o.p.dot(E.p) > Math.cos(2)); if (o) { E.st = 'steal'; E.ot = o; E.scd = T + rnd(150, 260); o.t = Math.max(o.t, 60); break; } }
      if (Math.random() < dt * .006) { const t = nearestIn(trees, E.p, .4, t => t.amt >= 1.5 && !polar(t.p)); if (t) { E.st = 'toPerch'; E.tree = t; break; } }
      if (Math.random() < dt * .05) { const cc = z2Near(Z2.carcass, E.p, .6); if (cc && !Z2.wolves.some(w => w.p.dot(cc.p) > Math.cos(.05))) { E.st = 'scav'; E.cc = cc; E.landed = 0; } } }
  }
  if (E.cargo && E.st !== 'carry' && E.st !== 'eat') E.cargo = null;
  E.mob = Math.max(0, E.mob - dt * .3);
}
/* --- Héron, écureuils, hérissons --- */
function z2Big(p, a) { return z2Near([...Z2.bears, ...Z2.wolves, ...CZ.walkers.filter(e => e.run > 0), ...Z2.foxes.filter(f => f.st !== 'sleep')], p, a); }
function z2HeronSim(dt) {
  for (const h of Z2.herons) { if (h.st === 'stand') h.moving = 0;
    if (h.st === 'fly') { h.k += dt / h.dur; h.p.copy(h.from).lerp(h.to, Math.min(1, h.k)).normalize(); z2Head(h, h.to, 1); if (h.k >= 1) { h.st = 'stand'; h.t = rnd(3, 6); } continue; }
    const th = z2Big(h.p, .1) || z2Near(CZ.walkers.filter(e => e.moving && e.kind !== 'peng'), h.p, .045); if (th) { const q = randAround(h.p, .3, q => okShallow(q) && q.dot(th.p) < Math.cos(.12), 30); if (q) { h.st = 'fly'; h.from = h.p.clone(); h.to = q; h.k = 0; h.dur = Math.acos(clamp(h.p.dot(q), -1, 1)) / .05 + 1; czSfx('heron', h.p); CZ.evenement('heronfly', h.p); z2See('heronfly', h.p); continue; } }
    if (isNight(h.p)) { h.st = 'stand'; h.sleep = 1; continue; } h.sleep = 0;
    if (h.st === 'strike') { h.k += dt / .7; if (h.k >= .5 && !h.hit) { h.hit = 1; const q = h.p.clone().addScaledVector(h.h, .012).normalize(); spawnPart(2, q.multiplyScalar(R + .01), h.p, 0, 0, .8, .08, '#fff'); h.fish = h.sard ? Math.random() < .75 : Math.random() < .4; if (h.sard) { h.sard = 0; if (h.fish && BANC.manger(h.p, .06)) { CZ.evenement('heronsard', h.p); } } if (h.fish) { z2See('heron', h.p); CZ.evenement('heron', h.p); } } if (h.k >= 1) { h.st = h.fish ? 'swallow' : 'stand'; h.t = h.fish ? 1.2 : rnd(3, 7); } continue; }
    if (h.st === 'swallow') { if ((h.t -= dt) <= 0) { h.st = 'stand'; h.t = rnd(3, 7); } continue; }
    if (h.st === 'stalk') { if (stepToward(h, h.tg, .0025, dt, okShallow) || h.done || (h.t -= dt) <= 0) { h.done = false; h.st = 'stand'; h.t = rnd(2, 5); } continue; }
    if ((h.t -= dt) <= 0) { if (Math.random() < .55) { h.st = 'strike'; h.k = 0; h.hit = 0; } else { h.st = 'stalk'; h.tg = randAround(h.p, .02, okShallow, 10) || h.p.clone(); h.t = 6; } }
  }
}
function z2SquirSim(dt) {
  for (const s of Z2.squirrels) { const t = s.tree; if (!t || t.amt < 1) { s.tree = nearestIn(trees, s.p, .3, t => t.amt >= 1); continue; }
    const th = z2Near([...Z2.foxes.filter(f => f.st !== 'sleep'), ...Z2.wolves, ...Z2.bears.filter(b => b.st !== 'sleep'), ...(AL.L ? [AL.L] : [])], s.p, .05);
    if (th && (s.st === 'ground' || s.st === 'down')) { s.st = 'run'; s.flee = 1; }
    switch (s.st) {
      case 'top': s.k = 1; s.moving = 0; s.p.copy(t.p); if (s.chat > 0) s.chat -= dt; if ((s.t -= dt) <= 0 && !isNight(s.p) && !th) { s.st = 'down'; } else if (s.t <= 0) s.t = 4; break;
      case 'down': s.fresh = 0; s.k -= dt / 1.4; s.p.copy(t.p); if (s.k <= 0) { s.k = 0; s.st = 'ground'; s.t = rnd(6, 12); s.hopT = .3; } break;
      case 'up': s.k += dt / (s.flee ? .7 : 1.2); s.p.copy(t.p); if (s.k >= 1) { s.k = 1; s.st = 'top'; s.t = rnd(5, 12); if (s.flee) { s.chat = 3; s.flee = 0; czSfx('squeak', s.p); z2See('squirrel', s.p); CZ.evenement('squirrel', s.p); } } break;
      case 'run': if (stepToward(s, s.tree.p, s.flee ? .03 : .014, dt, q => H(q) > LAND) || s.done) { s.done = false; s.st = 'up'; } break;
      case 'ground': { if (VG.on && VG.ecureuils(s, dt)) break; if ((s.hopT -= dt) <= 0) { s.hopT = rnd(.8, 2); s.tg = Math.random() < .6 ? randAround(t.p, .025, q => H(q) > LAND, 8) : null; s.dig = s.tg ? 0 : (ECO.si === 2 ? 1.2 : .6); }
        if (s.dig > 0) { s.dig -= dt; s.moving = 0; } else if (s.tg && stepToward(s, s.tg, .012, dt, q => H(q) > LAND)) s.tg = null;
        if ((s.t -= dt) <= 0 || isNight(s.p)) { const nt = Math.random() < .5 && nearestIn(trees, s.p, .07, x => x !== t && x.amt >= 1.5); if (nt) s.tree = nt; s.st = 'run'; } break; }
    }
  }
}
function z2HogSim(dt) {
  for (const g of Z2.hogs) { if (GN.on && GN.herisson(g, dt)) continue; const night = isNight(g.p);
    const th = z2Near([...Z2.foxes, ...Z2.wolves, ...(AL.L ? [AL.L] : []), ...(AL.B && AL.B.st !== 'in' ? [AL.B] : [])], g.p, .03); if (th && g.st !== 'sleep') { if (g.st !== 'curl') { g.st = 'curl'; CZ.evenement('hog', g.p); z2See('hog', g.p); } g.t = 5; g.moving = 0; continue; }
    if (g.st === 'curl') { if ((g.t -= dt) <= 0) g.st = night ? 'walk' : 'sleep'; continue; }
    if (!night) { if (g.p.dot(g.home) < Math.cos(.01)) stepToward(g, g.home, .005, dt, okDeer); else { g.st = 'sleep'; g.moving = 0; } if (g.st === 'sleep') g.moving = 0; continue; }
    if (g.st === 'sleep') g.st = 'walk';
    g.antCd = (g.antCd ?? rnd(5, 20)) - dt; if (g.st === 'sniff') { g.moving = 0; if (g.ant && g.near) { z2Head(g, g.ant.p, 1); z8Eat(g.ant, g.p, dt, .8); } if ((g.t -= dt) <= 0) { g.st = 'walk'; if (g.near) { g.ant = null; g.near = 0; g.antCd = rnd(80, 130); } } continue; }
    if (!g.ant && g.antCd <= 0) { g.antCd = 6; const N = Z8.foret(g.p, .3, true); if (N) { g.ant = N; g.antT = 0; N.busy = 60; g.tg = offsetDir(N.p, .026, rnd(0, TAU), new V3()); } }
    if (g.ant && (g.antT += dt) > 70) { g.ant = null; g.tg = null; g.antCd = 60; }
    if (!g.tg) g.tg = randAround(g.home, .06, okDeer, 10) || g.home.clone();
    if (stepToward(g, g.tg, g.ant ? .0065 : .0045, dt, okDeer) || g.done) { g.done = false; g.tg = null; g.st = 'sniff'; g.t = rnd(2, 5); if (g.ant) { if (g.p.dot(g.ant.p) > Math.cos(.05)) { g.near = 1; g.t = rnd(10, 15); CZ.evenement('anthog', g.p); z2See('anthog', g.p); } else g.ant = null; } }
  }
}
function czSim4(dt) {
  if (mode === 'cozy') for (const k of crows) z2CrowSim(k, dt);
  z2EagleSim(dt); z2HeronSim(dt); z2SquirSim(dt); z2HogSim(dt); CAD.vivre(dt);
  for (const c of Z2.carcass) { c.t -= dt; if (c.t <= 0 && CE.on) CEC.humusCe(c.p, 1, c.who || 'proie'); } if (Z2.carcass.some(c => c.t <= 0)) Z2.carcass = Z2.carcass.filter(c => c.t > 0);
  /* le renard renifle le hérisson… qui se met en boule */
  for (const f of Z2.foxes) { if (f.st === 'hogSniff') { const g = f.prey; if (!g || (f.t -= dt) <= 0) { f.st = 'sit'; f.t = 3; f.cd = rnd(30, 50); continue; } if (f.p.dot(g.p) < Math.cos(.016)) stepToward(f, g.p, .012, dt, isLand); else { f.moving = 0; f.sniff = 1; } continue; }
    f.sniff = 0; if ((f.st === 'walk' || f.st === 'sit') && (f.cd || 0) <= 0 && Math.random() < dt * .15) { const g = z2Near([...Z2.hogs.filter(g => g.st !== 'sleep'), ...Z3.kids], f.p, .14); if (g) { f.st = 'hogSniff'; f.prey = g; f.t = 9; } } }
  /* les mouettes suivent les dauphins */
  const pod = Z2.dolph[0];
  if (pod) for (const f of CZ.flocks) if (f.k.n === 'mouettes' && f.st === 'fly' && f.p.dot(pod.p) > Math.cos(.7)) { if (f.p.dot(pod.p) > Math.cos(.05)) { czTurn(f, dt * .9); if (Math.random() < dt * .1) { z2See('gulls', f.p); CZ.evenement('gulls', f.p); } } else z2Head(f, pod.p, Math.min(1, dt * .8)); }
}
function czFrame4(rdt, now) {
  const E = Z2.eagle; let i = 0;
  z2EagleFrame(rdt, now);
  for (const h of Z2.herons) { const fl = h.st === 'fly', k = h.k, r = fl ? R + .02 + Math.sin(Math.PI * Math.min(1, k)) * .9 : R - .025;
    const pitch = h.st === 'strike' ? Math.sin(Math.PI * k) * .22 : fl ? .25 : 0, hh = h.st === 'strike' ? (k < .22 ? -.45 * k / .22 : 1.9 * Math.sin(Math.PI * clamp((k - .22) / .78, 0, 1))) : h.st === 'swallow' ? -.7 + .15 * Math.sin(now * 14) : fl ? -.55 : h.sleep ? .3 : .12 + .1 * Math.sin(now * .4 + h.id * 2); h.hh = (h.hh || 0) + (hh - (h.hh || 0)) * Math.min(1, rdt * (h.st === 'strike' ? 22 : 4)); h.hy = (h.hy || 0) + ((h.sleep ? 2.4 : fl || h.st !== 'stand' ? 0 : rgLook(now, h.id * 3, .9)) - (h.hy || 0)) * Math.min(1, rdt * 3); rgSet(z2Heron, i, fl ? Math.PI / 2 : h.st === 'walk' ? now * 3 : 0, fl ? 0 : h.st === 'walk' ? .4 : 0, h.hh, 0, h.hy, 0, 0, fl ? .3 : 0);
    czBasis(h.p, czTour(h.p, h.h), r, TAILLE.heron, pitch, 0, 0, 1); z2Heron.setMatrixAt(i, _zM);
    if (fl) { const a = Math.sin(now * 5 + h.id) * .7; czWing(z2HeronL, i, 1, a, .33, false); czWing(z2HeronR, i, -1, a, .33, false); } else { _zW.makeScale(0, 0, 0); z2HeronL.setMatrixAt(i, _zW); z2HeronR.setMatrixAt(i, _zW); } i++; }
  z2Heron.count = z2HeronL.count = z2HeronR.count = i; i = 0;
  for (const s of Z2.squirrels) { if (!s.tree) continue; const t = s.tree, climb = s.st === 'up' || s.st === 'down', onT = s.st === 'top' || climb;
    let p = s.p, alt = 0, pitch = 0, sy = 1, yaw = 0, roll = 0;
    if (onT) { alt = Math.min(treeTop(t) * .85, .3 * trunkS(t)) * s.k + (s.st === 'top' ? .0 : 0); p = offsetDir(t.p, trunkOff(t, alt) - .0005, s.id * 1.7, _zb).clone(); _zt.copy(t.p).addScaledVector(p, -p.dot(t.p)).normalize(); if (climb) s.head.copy(_zt); else if (s.st === 'top') s.head.copy(_zt).negate(); pitch = climb ? -1.35 : 0; if (s.st === 'top') { yaw = Math.sin(now * .7 + s.ph) * .8; if (s.chat > 0) sy = 1 + .1 * Math.abs(Math.sin(now * 18)); } if (isNight(p) && s.st === 'top') sy = .8; }
    else { if (!s.vp) s.vp = s.p.clone(); else gsVp(s.vp, s.p, Math.min(1, rdt * 8)); p = s.vp; if (s.moving) { const ph = (now * 3.2 + s.ph) % 1; alt = Math.sin(ph * Math.PI) * .045; pitch = -.25 * Math.sin(ph * 2 * Math.PI); } else if (s.dig > 0) pitch = .7 + .15 * Math.sin(now * 16); else { pitch = -.35; sy = 1.08; yaw = Math.sin(now * 1.1 + s.ph) * .5; } }
    czBasis(p, czTour(p, rvCap(s, rdt * 9)), czGr(p) + alt, TAILLE.squirrel, s.pi = gjVers(s.pi, pitch, 14), roll, s.ya = gjVers(s.ya, onT ? yaw : 0, 8), sy); { const eat = !onT && !s.moving && !(s.dig > 0); rgSet(z2Squir, i, 0, 0, eat ? .3 + .12 * Math.sin(now * 16) : 0, .35 * Math.sin(now * 3 + s.ph), eat ? yaw : 0, 0, 0, s.moving ? -.7 : .25 * Math.max(0, Math.sin(now * 11 + s.ph)) * (Math.sin(now * .7 + s.ph) > .3 ? 1 : 0)); } z2Squir.setMatrixAt(i++, _zM); }
  z2Squir.count = i; i = 0;
  uaBou.count = 0; for (const g of Z2.hogs) { if (g.tan) { g.vp = g.p.clone(); continue; } if (!g.vp) g.vp = g.p.clone(); else gsVp(g.vp, g.p, Math.min(1, rdt * 6)); const curl = g.st === 'curl' || g.st === 'sleep'; if (uaBoule(g, rdt, now, curl)) continue;
    czBasis(g.vp, czTour(g.vp, g.head), czGr(g.vp) + (g.moving ? Math.abs(Math.sin(now * 9 + g.ph)) * .01 : 0), TAILLE.hog, curl ? .5 * g.bl : g.st === 'sniff' ? .3 + .08 * Math.sin(now * 12) : 0, g.moving ? Math.sin(now * 9 + g.ph) * .08 : 0, 0, curl ? .9 + .03 * Math.sin(now * 1.4 + g.ph) : 1); const r = GESTE.etape(g, rdt, .03 * TAILLE.hog, { f: curl ? 1 : 0, h: g.st === 'sniff' ? .35 : 0, y: g.moving ? 0 : rgLook(now, g.ph, .7) }); _tilt = _roul = 0; GJ.poserEn(z2Hog, i, r); z2Hog.setMatrixAt(i++, _zM); }
  z2Hog.count = i; i = 0;
  for (const c of Z2.carcass) { if (i >= 8) break; if (c.sau) continue; if (!c.h) c.h = randTangent(c.p); czBasis(c.p, czTour(c.p, c.h), czGr(c.p), 1.4 * Math.min(1, c.t / 10)); z2Bone.setMatrixAt(i++, _zM); }
  z2Bone.count = i;
  czFrame5(rdt, now);
}

