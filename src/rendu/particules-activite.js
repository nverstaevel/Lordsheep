/* ---------- Particules d'activité (copeaux, brins d'herbe, éclats, poussière, Zzz, ronds dans l'eau) ---------- */
const PMAX = 260,
  partMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.6, 7, 5), new THREE.MeshBasicMaterial({ color: '#ffffff' }), PMAX);
const zGeo = Forme.assembler([
  [Forme.boite(0.16, 0.035, 0.02), '#ffffff', Forme.placeSimple(0, 0.07, 0)],
  [Forme.boite(0.16, 0.035, 0.02), '#ffffff', Forme.placeSimple(0, -0.07, 0)],
  [Forme.boite(0.035, 0.19, 0.02), '#ffffff', new THREE.Matrix4().makeRotationZ(-0.72)]
]);
const zMesh = new THREE.InstancedMesh(zGeo, new THREE.MeshBasicMaterial({ color: '#2f3f9e', vertexColors: true }), 40);
const ringGeo = new THREE.TorusGeometry(1, 0.06, 4, 20);
ringGeo.rotateX(Math.PI / 2);
const ringMesh = new THREE.InstancedMesh(
  ringGeo,
  new THREE.MeshBasicMaterial({ color: '#e8f6ff', transparent: true, opacity: 0.8, depthWrite: false }),
  40
);
{
  const c = new THREE.Color('#fff');
  for (let i = 0; i < PMAX; i++) partMesh.setColorAt(i, c);
}
for (const m of [partMesh, zMesh, ringMesh]) {
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  m.frustumCulled = false;
  m.count = 0;
  scene.add(m);
}
const parts = [],
  _pc = new THREE.Color(),
  _pe = new THREE.Euler(),
  _pn = new V3(),
  _pq = new THREE.Quaternion();
function lancerParticule(kind, p, n, vx, vy, life, size, color, grav = 2.2) {
  const cap = kind ? 36 : performances.lowFx ? 110 : PMAX;
  let k = 0;
  for (const q of parts) if (q.kind === kind) k++;
  if (k >= cap) return;
  Sphere.repere(n);
  const a = rnd(0, TAU),
    sp = rnd(0.5, 1) * vx;
  parts.push({
    kind,
    p: p.clone(),
    v: new V3()
      .copy(n)
      .multiplyScalar(vy * rnd(0.7, 1.2))
      .addScaledVector(_b1, Math.cos(a) * sp)
      .addScaledVector(_b2, Math.sin(a) * sp),
    n: n.clone(),
    t: 0,
    life,
    size,
    col: color,
    g: grav,
    gr: R * (1 + Math.max(Planete.altitude(n), 0)) + 0.02,
    sp: rnd(4, 12)
  });
}
const surf = (p, lift = 0) => new V3().copy(p).multiplyScalar(R * (1 + Math.max(Planete.altitude(p), 0)) + lift);
const onoLast = {};
function onomatopeeLegere(txt, p, color, gap = 1.6) {
  const now = performance.now();
  if (now - (onoLast[txt] || 0) < gap * 1000) return;
  onoLast[txt] = now;
  onomatopee(txt, p, color, 0.62);
}
function lancerGerbe(kind, p, cols, n, vx, vy, life, size, grav) {
  const w = surf(p, 0.12);
  for (let i = 0; i < n; i++) lancerParticule(kind, w, p, vx, vy, life, size * rnd(0.7, 1.2), cols[i % cols.length], grav);
}
function workHit(s, kind) {
  const p = s.jobP;
  if (!p) return;
  if (kind === 'bois') {
    if (s.src) s.src.shk = 1;
    lancerGerbe(0, p, ['#c08850', '#e2b07a', '#56b546'], performances.lowFx ? 3 : 5, 0.9, 1.3, 0.9, 0.06, 3);
    if (Math.random() < 0.4) onomatopeeLegere('TOC !', p, '#e2b07a');
  } else if (kind === 'pierre') {
    if (s.src) s.src.shk = 1;
    lancerGerbe(0, p, ['#bdb6aa', '#8f887e', '#ffe14a'], performances.lowFx ? 3 : 5, 1.1, 1.1, 0.7, 0.05, 3);
    if (Math.random() < 0.4) onomatopeeLegere('TCHAC !', p, '#d8d2c8');
  } else if (kind === 'build') {
    lancerGerbe(0, p, ['#d8c9a8', '#c08850'], 3, 0.5, 0.7, 0.9, 0.07, 1.5);
    if (Math.random() < 0.35) onomatopeeLegere('TAP TAP !', p, '#ffd23f');
  } else if (kind === 'foin') {
    lancerGerbe(0, p, ['#f0d26a', '#e2b84a', '#c9d86a'], performances.lowFx ? 3 : 6, 1, 1, 0.9, 0.05, 2.5);
    if (Math.random() < 0.35) onomatopeeLegere('FRRT !', p, '#f0d26a');
  } else if (kind === 'seme') {
    lancerGerbe(0, p, ['#8a6a3c', '#c9a46b'], 2, 0.5, 0.8, 0.6, 0.035, 3);
  } else if (kind === 'paille') {
    lancerGerbe(0, p, ['#f0d26a', '#e2b84a'], performances.lowFx ? 2 : 3, 0.4, 0.8, 0.7, 0.045, 2.5);
    if (Math.random() < 0.2) onomatopeeLegere('CROUNCH', p, '#f0d26a', 2.2);
  } else if (kind === 'herbe') {
    lancerGerbe(0, p, ['#56b546', '#7fd35f', '#3f9a3c'], performances.lowFx ? 2 : 4, 0.45, 0.9, 0.8, 0.045, 2.5);
    if (Math.random() < 0.22) onomatopeeLegere('CROUNCH', p, '#7fd35f', 2.2);
  }
}
function updParts(pdt) {
  let pi = 0,
    zi = 0,
    ri = 0;
  const cq = camera.quaternion;
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i];
    q.t += pdt;
    if (q.t >= q.life) {
      parts[i] = parts[parts.length - 1];
      parts.pop();
    }
  }
  for (const q of parts) {
    const k = q.t / q.life;
    if (q.kind === 0) {
      q.v.addScaledVector(q.n, -q.g * pdt);
      q.p.addScaledVector(q.v, pdt);
      if (q.p.length() < q.gr) {
        q.p.setLength(q.gr);
        q.v.multiplyScalar(0);
      }
      const sc = q.size * (1 - k * k * k);
      _pe.set(q.t * q.sp, q.t * q.sp * 0.7, 0);
      _pq.setFromEuler(_pe);
      m4.compose(q.p, _pq, _sc.set(sc, sc, sc));
      partMesh.setMatrixAt(pi, m4);
      partMesh.setColorAt(pi, _pc.set(q.col));
      pi++;
    } else if (q.kind === 1) {
      Sphere.repere(q.n);
      _pn
        .copy(q.p)
        .addScaledVector(q.n, q.t * 0.45)
        .addScaledVector(_b1, Math.sin(q.t * 3) * 0.08);
      const sc = (0.45 + k * 0.7) * (k > 0.8 ? (1 - k) / 0.2 : 1) * q.size;
      m4.compose(_pn, cq, _sc.set(sc, sc, sc));
      zMesh.setMatrixAt(zi++, m4);
    } else {
      _pq.setFromUnitVectors(UP, q.n);
      const sc = q.size * (0.3 + k * 1.2);
      m4.compose(q.p, _pq, _sc.set(sc, sc * (1 - k), sc));
      ringMesh.setMatrixAt(ri++, m4);
    }
  }
  partMesh.count = pi;
  zMesh.count = zi;
  ringMesh.count = ri;
  partMesh.instanceMatrix.needsUpdate = true;
  if (partMesh.instanceColor) partMesh.instanceColor.needsUpdate = true;
  zMesh.instanceMatrix.needsUpdate = true;
  ringMesh.instanceMatrix.needsUpdate = true;
}
/* Pose : coup d'outil (armé → frappe au moment du « hit ») */
const swingA = f => (f < 0.72 ? 2.0 - 2.6 * (f / 0.72) * (f / 0.72) * (3 - (2 * f) / 0.72) : -0.6 + 2.6 * Math.pow((f - 0.72) / 0.28, 2));
const _lm = new THREE.Matrix4(),
  _lm2 = new THREE.Matrix4(),
  _lq = new THREE.Quaternion(),
  _le = new THREE.Euler(),
  _hd = new V3(),
  _tg = new V3(),
  _lv = new V3();
const PIV_T = new V3(0.15, 0.29, 0.1),
  PIV_B = new V3(0, 0.1, -0.08);
let vanim = 0,
  leVent = 0.7;
function pose(pitch, yaw, roll, sy, fz) {
  if (!(pitch || roll || yaw || sy !== 1 || fz)) return;
  _le.set(pitch, yaw, roll, 'YXZ');
  _lq.setFromEuler(_le);
  _lm.makeTranslation(PIV_B.x, PIV_B.y, PIV_B.z + fz);
  _lm2.compose(_lv.set(0, 0, 0), _lq, _sc.set(1, sy, 1 + (1 - sy) * 0.3));
  _lm.multiply(_lm2);
  _lm2.makeTranslation(-PIV_B.x, -PIV_B.y, -PIV_B.z);
  _lm.multiply(_lm2);
  m4.multiply(_lm);
}
const _wg = new THREE.Color('#ecc24a');
const _snowC = new THREE.Color('#eef4ff'),
  _dryC = new THREE.Color('#c9b85a'),
  _autC = new THREE.Color('#b8a046'),
  _sickC = new THREE.Color('#9c8450'),
  _sumC = new THREE.Color('#3f9a3c'),
  _sprC = new THREE.Color('#7ad85e'),
  _au1 = new THREE.Color('#e8822e'),
  _au2 = new THREE.Color('#e0b030'),
  _au3 = new THREE.Color('#c8552a');
const CHS = 0.7; /* échelle des personnages : un mouton doit tenir à huit dans sa bergerie */
function orient(p, head, pos, sc) {
  sc *= CHS;
  vy.copy(p);
  vz.copy(head);
  vx.crossVectors(vy, vz).normalize();
  vz.crossVectors(vx, vy);
  m4.makeBasis(vx, vy, vz);
  m4.scale(_sc.set(sc, sc, sc));
  m4.setPosition(pos);
}
function upright(p, r, sx, sy, sz, spin) {
  _qt.setFromUnitVectors(UP, p);
  m4.makeRotationFromQuaternion(_qt);
  if (spin) m4.multiply(new THREE.Matrix4().makeRotationY(spin));
  m4.scale(_sc.set(sx, sy, sz));
  m4.setPosition(vp.copy(p).multiplyScalar(r));
}
function ringLine(n, color) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const l = new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9, depthTest: false }));
  l.renderOrder = 2;
  l.visible = false;
  l.userData.n = n;
  scene.add(l);
  return l;
}
const _rp = new V3();
function setRing(l, p, a) {
  const n = l.userData.n,
    arr = l.geometry.attributes.position.array;
  for (let i = 0; i < n; i++) {
    Sphere.decaler(p, a, (i / n) * TAU, _rp);
    const r = R * (1 + Math.max(Planete.altitude(_rp), 0)) + 0.06;
    arr[i * 3] = _rp.x * r;
    arr[i * 3 + 1] = _rp.y * r;
    arr[i * 3 + 2] = _rp.z * r;
  }
  l.geometry.attributes.position.needsUpdate = true;
  l.visible = true;
}
const cursor = ringLine(72, '#ffffff'),
  selRing = ringLine(28, '#ff5a3c'),
  tgtRing = ringLine(28, '#ffd23f');
/* anneau épais + disque translucide pour Bénir / Punir (les lignes WebGL ne font qu'un pixel) */
const BANDN = 72,
  _bp = new V3();
function mkBand() {
  const g = new THREE.BufferGeometry(),
    pos = new Float32Array((BANDN * 2 + BANDN + 1) * 3),
    idx = [];
  for (let i = 0; i < BANDN; i++) {
    const a = i * 2,
      b = ((i + 1) % BANDN) * 2;
    idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const c0 = BANDN * 2;
  const fill = [];
  for (let i = 0; i < BANDN; i++) fill.push(c0 + BANDN, c0 + i, c0 + ((i + 1) % BANDN));
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex([...idx, ...fill]);
  g.addGroup(0, idx.length, 0);
  g.addGroup(idx.length, fill.length, 1);
  const m = new THREE.Mesh(g, [
    new THREE.MeshBasicMaterial({ color: '#ffd25a', transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({
      color: '#ffd25a',
      transparent: true,
      opacity: 0.14,
      depthTest: false,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  ]);
  m.renderOrder = 4;
  m.frustumCulled = false;
  m.visible = false;
  scene.add(m);
  return m;
}
const band = mkBand();
function setBand(p, a, w, fillOp, color) {
  const arr = band.geometry.attributes.position.array,
    c0 = BANDN * 2;
  for (let i = 0; i < BANDN; i++) {
    const ang = (i / BANDN) * TAU;
    for (let k = 0; k < 2; k++) {
      Sphere.decaler(p, a - k * w, ang, _bp);
      const r = R * (1 + Math.max(Planete.altitude(_bp), 0)) + 0.07;
      arr[(i * 2 + k) * 3] = _bp.x * r;
      arr[(i * 2 + k) * 3 + 1] = _bp.y * r;
      arr[(i * 2 + k) * 3 + 2] = _bp.z * r;
    }
    Sphere.decaler(p, a - w, ang, _bp);
    const r = R * (1 + Math.max(Planete.altitude(_bp), 0)) + 0.065;
    arr[(c0 + i) * 3] = _bp.x * r;
    arr[(c0 + i) * 3 + 1] = _bp.y * r;
    arr[(c0 + i) * 3 + 2] = _bp.z * r;
  }
  {
    const r = R * (1 + Math.max(Planete.altitude(p), 0)) + 0.065;
    arr[(c0 + BANDN) * 3] = p.x * r;
    arr[(c0 + BANDN) * 3 + 1] = p.y * r;
    arr[(c0 + BANDN) * 3 + 2] = p.z * r;
  }
  band.geometry.attributes.position.needsUpdate = true;
  band.geometry.computeBoundingSphere();
  band.material[0].color.set(color);
  band.material[1].color.set(color);
  band.material[1].opacity = fillOp;
  band.visible = true;
}
const MAXL = 260;
function segs(color, op) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MAXL * 6), 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity: op, depthTest: false }));
  l.renderOrder = 3;
  l.visible = false;
  scene.add(l);
  return l;
}
const obsL = segs('#1b1410', 0.55),
  proL = segs('#e0a400', 0.95),
  _ra = new V3();
function obsLines() {
  const A = obsL.geometry.attributes.position.array,
    B = proL.geometry.attributes.position.array;
  let na = 0,
    nb = 0;
  camN.copy(camera.position).normalize();
  const hp = e => _ra.copy(e.p).multiplyScalar((e.wet ? R - 0.1 : R * (1 + Math.max(Planete.altitude(e.p), 0))) + 0.35);
  for (const s of moutons) {
    if (s.p.dot(camN) < 0.3) continue;
    for (const m of s.mem) {
      if (!m.ref || T - m.t > 1.6 || m.ref.alive === false) continue;
      const pro = !!m.pro,
        arr = pro ? B : A,
        k = pro ? nb : na;
      if (k >= MAXL) continue;
      hp(s);
      arr[k * 6] = _ra.x;
      arr[k * 6 + 1] = _ra.y;
      arr[k * 6 + 2] = _ra.z;
      hp(m.ref);
      arr[k * 6 + 3] = _ra.x;
      arr[k * 6 + 4] = _ra.y;
      arr[k * 6 + 5] = _ra.z;
      if (pro) nb++;
      else na++;
    }
  }
  obsL.geometry.setDrawRange(0, na * 2);
  proL.geometry.setDrawRange(0, nb * 2);
  obsL.geometry.attributes.position.needsUpdate = proL.geometry.attributes.position.needsUpdate = true;
  obsL.visible = proL.visible = true;
}
let mouseX = 0,
  mouseY = 0;
let hoverP = null,
  anim = 0;

function draw(rdt) {
  anim += rdt;
  sheepMesh.count = moutons.length;
  let ci = 0;
  const pdt = enPause ? 0 : rdt * (slowNow() ? 0.25 : Math.min(speed, 2));
  vanim += pdt;
  const tc = [0, 0, 0, 0, 0],
    fx = !performances.lowFx;
  moutons.forEach((s, i) => {
    const job = s.job || 0,
      va = vanim + s.id * 1.7;
    let D = 0;
    if ((job === 1 || job === 7 || job === 8 || job === 9) && s.jobP) D = job === 1 ? 0.024 : job === 7 ? 0.046 : job === 8 ? 0.044 : 0.055;
    if (!s.vp) s.vp = s.p.clone();
    const Pv = s.vp;
    if (D) {
      _hd.copy(s.jobP).addScaledVector(Pv, -Pv.dot(s.jobP));
      if (_hd.lengthSq() < 1e-9) _hd.copy(s.head);
      _hd.normalize();
      _tg.copy(s.jobP).multiplyScalar(Math.cos(D)).addScaledVector(_hd, -Math.sin(D)).normalize();
    } else _tg.copy(s.p);
    if (Pv.dot(_tg) < 0.998) Pv.copy(_tg);
    else Pv.lerp(_tg, Math.min(1, rdt * 7)).normalize();
    if (D) {
      _hd.copy(s.jobP).addScaledVector(Pv, -Pv.dot(s.jobP));
      if (_hd.lengthSq() < 1e-10) _hd.copy(s.head);
      _hd.normalize();
    } else _hd.copy(s.head);
    let pitch = 0,
      roll = 0,
      yaw = 0,
      lift = 0,
      sy = 1,
      tool = -1,
      ta = 0;
    if (s.moving) {
      const w = Math.sin(va * 14);
      lift = Math.abs(w) * 0.04;
      roll = w * 0.1;
    }
    switch (job) {
      case 1:
        pitch = 0.5 + 0.08 * Math.sin(va * 11);
        lift = 0;
        roll = Math.sin(va * 2.3) * 0.04;
        break;
      case 7:
      case 8: {
        ta = swingA((s.work * 1.5) % 1);
        tool = job === 7 ? 0 : 1;
        pitch = 0.05 + 0.14 * clamp((ta - 0.4) / 1.6, 0, 1);
        lift = 0;
        roll = 0;
        break;
      }
      case 9: {
        ta = swingA((s.bw || 0) % 1) * 0.85 + 0.25;
        tool = 2;
        pitch = 0.14;
        lift = 0;
        roll = 0;
        break;
      }
      case 12: {
        ta = swingA((s.work * 1.5) % 1) * 0.6 + 0.6;
        tool = 4;
        pitch = 0.12;
        lift = 0;
        roll = Math.sin(va * 3) * 0.05;
        break;
      }
      case 13:
        pitch = 0.4 + 0.14 * Math.sin(va * 7);
        lift = 0;
        roll = 0;
        break;
      case 11:
        tool = 3;
        ta = 0.12;
        if (!s.moving) yaw = Math.sin(va * 0.9) * 0.55;
        break;
      case 3:
        sy = 0.58;
        pitch = 0.12;
        roll = 0.05 * Math.sin(va * 1.2);
        if (fx && Math.random() < pdt * 0.6) lancerParticule(1, surf(Pv, 0.55), Pv, 0, 0, 2.6, 0.8, '#2f3f9e');
        break;
      case 4: {
        const w = Math.sin(va * 24);
        lift = Math.abs(w) * 0.08;
        roll = w * 0.14;
        pitch = 0.18;
        if (fx && Math.random() < pdt * 5) lancerGerbe(0, Pv, ['#d8c9a8'], 1, 0.2, 0.5, 0.6, 0.08, 0.3);
        break;
      }
      case 6: {
        const w = Math.sin(va * 20);
        lift = Math.abs(w) * 0.05;
        pitch = 0.38;
        if (fx && Math.random() < pdt * 7) lancerGerbe(0, Pv, ['#d8c9a8', '#c4b48f'], 1, 0.25, 0.4, 0.7, 0.1, 0.2);
        break;
      }
      case 10:
        if (s.moving) {
          pitch = -0.05;
        }
        break;
      case 14: {
        const w = Math.sin(va * 7);
        lift = Math.abs(w) * 0.14;
        roll = w * 0.22;
        yaw = Math.sin(va * 3.5) * 0.9;
        break;
      }
    }
    if (s.hop > 0) {
      s.hop -= pdt;
      if (!s.wet) {
        const k = Math.abs(Math.sin(s.hop * 7.5));
        lift += k * 0.2;
        pitch -= k * 0.3;
        roll += Math.sin(s.hop * 3.7) * 0.12;
      }
    }
    if (s.wet) {
      roll = Math.sin(va * 3) * 0.16;
      pitch = -0.18;
      lift = Math.sin(va * 2.2) * 0.03;
      if (fx && Math.random() < pdt * 1.4) lancerParticule(2, _lv.copy(Pv).multiplyScalar(R + 0.01), Pv, 0, 0, 1.4, 0.32, '#fff');
    }
    const h = Planete.altitude(Pv),
      r = s.wet ? R - 0.2 : R * (1 + Math.max(h, 0)),
      sc = 1.7 * s.grow;
    vp.copy(Pv).multiplyScalar(r + lift);
    orient(Pv, _hd, vp, sc);
    pose(pitch, yaw, roll, sy, 0);
    sheepMesh.setMatrixAt(i, m4);
    if (tool >= 0 && tc[tool] < 70) {
      _lq.setFromAxisAngle(_lv.set(1, 0, 0), ta);
      _lm2.compose(PIV_T, _lq, _sc.set(0.85, 0.85, 0.85));
      _lm.copy(m4).multiply(_lm2);
      toolMeshes[tool].setMatrixAt(tc[tool]++, _lm);
    }
    col.copy(tints[s.col]);
    if (s.glow > 0.02) col.lerp(GOLD, s.glow);
    else if (s.glow < -0.02) col.lerp(RED, -s.glow);
    sheepMesh.setColorAt(i, col);
    if (s.cargo) {
      vp.copy(Pv).multiplyScalar(r + lift + 0.55 * CHS * s.grow * sy);
      orient(Pv, _hd, vp, 1.2);
      cargoMesh.setMatrixAt(ci, m4);
      cargoMesh.setColorAt(ci, CARGO[s.cargo]);
      ci++;
    }
  });
  toolMeshes.forEach((m, k) => {
    m.count = tc[k];
    m.instanceMatrix.needsUpdate = true;
  });
  updParts(pdt);
  cargoMesh.count = ci;
  cargoMesh.instanceMatrix.needsUpdate = true;
  if (cargoMesh.instanceColor) cargoMesh.instanceColor.needsUpdate = true;
  sheepMesh.instanceMatrix.needsUpdate = true;
  if (sheepMesh.instanceColor) sheepMesh.instanceColor.needsUpdate = true;
  wolfMesh.count = loups.length;
  loups.forEach((w, i) => {
    if (!w.vp || w.vp.dot(w.p) < 0.998) w.vp = w.p.clone();
    else Dessin.suivreLeSol(w.vp, w.p, Math.min(1, rdt * 10));
    if (!w.vh) w.vh = w.head.clone();
    else {
      w.vh.lerp(w.head, Math.min(1, rdt * 5));
      w.vh.addScaledVector(w.vp, -w.vp.dot(w.vh));
      if (w.vh.lengthSq() < 1e-6) w.vh.copy(w.head);
      w.vh.normalize();
    }
    const job = w.job || 0,
      va = vanim + w.id * 1.3,
      run = w.moving && !w.hidden;
    let pitch = 0,
      yaw = 0,
      roll = 0,
      lift = 0,
      sy = 1,
      fz = 0;
    if (run) {
      const g = Math.sin(va * 13);
      lift = Math.abs(g) * 0.035;
      roll = g * 0.06;
    }
    switch (job) {
      case 1:
        if (run) {
          pitch = 0.16 + Math.sin(va * 26) * 0.03;
        } else {
          pitch = 0.32 + Math.sin(va * 8) * 0.07;
          yaw = Math.sin(va * 1.3) * 0.4;
        }
        break;
      case 2:
      case 4: {
        const g = Math.sin(va * 22);
        if (job === 2 && Math.random() < pdt * 0.3) onomatopeeLegere('GRRR !', w.vp, '#ff8a6a', 4);
        lift = Math.abs(g) * (job === 4 ? 0.16 : 0.09);
        pitch = Math.sin(va * 44) * 0.1 + 0.08;
        roll = g * 0.04;
        if (fx && run && Math.random() < pdt * 6) lancerGerbe(0, w.vp, ['#d8c9a8', '#c4b48f'], 1, 0.25, 0.45, 0.6, 0.09, 0.2);
        break;
      }
      case 3:
        sy = 0.58;
        pitch = 0.08;
        lift = -0.02;
        yaw = Math.sin(va * 0.7) * 0.25;
        break;
      case 5:
        pitch = 0.42;
        roll = Math.sin(va * 32) * 0.2;
        yaw = Math.sin(va * 9) * 0.15;
        break;
      case 6:
        sy = 0.55;
        pitch = 0.1;
        roll = 0.1;
        if (fx && Math.random() < pdt * 0.45) lancerParticule(1, surf(w.vp, 0.5), w.vp, 0, 0, 2.6, 0.8, '#2f3f9e');
        break;
      case 7:
        pitch = 0.5 + Math.sin(va * 13) * 0.1;
        yaw = Math.sin(va * 5) * 0.12;
        lift = 0;
        roll = 0;
        break;
      case 8:
        pitch = -0.7;
        sy = 1.05;
        lift = 0;
        roll = 0;
        if (fx && Math.random() < pdt * 2.5) lancerParticule(2, surf(w.vp, 0.03), w.vp, 0, 0, 1.3, 0.55, '#c9d2ff');
        break;
      case 9: {
        const g = Math.sin(va * 26);
        lift = Math.abs(g) * 0.08;
        pitch = 0.3;
        sy = 0.85;
        roll = g * 0.1;
        if (fx && Math.random() < pdt * 5) lancerGerbe(0, w.vp, ['#bfe6ff', '#ffffff'], 1, 0.5, 1.2, 0.5, 0.05, 3);
        if (fx && Math.random() < pdt * 6) lancerGerbe(0, w.vp, ['#d8c9a8'], 1, 0.25, 0.45, 0.6, 0.09, 0.2);
        break;
      }
      case 10:
        pitch = -0.12;
        yaw = Math.sin(va * 0.9) * 0.5;
        break;
    }
    if (w.biteT > 0) {
      w.biteT -= pdt;
      const k = Math.sin((Math.max(0, w.biteT) / 0.4) * Math.PI);
      fz += k * 0.14;
      pitch += k * 0.3;
    }
    vp.copy(w.vp).multiplyScalar(R * (1 + Math.max(Planete.altitude(w.vp), 0)) + lift);
    orient(w.vp, Dessin.tourDeFace(w.vp, w.vh), vp, 1.5);
    pose(pitch, yaw, roll, sy, fz);
    wolfMesh.setMatrixAt(i, m4);
    col.copy(WHITE);
    if (w.disg > 0) col.set('#e3c4f2');
    if (w.glow > 0.02) col.lerp(GOLD, w.glow);
    else if (w.glow < -0.02) col.lerp(RED, -w.glow);
    if (w.hidden) col.multiplyScalar(0.7);
    wolfMesh.setColorAt(i, col);
  });
  wolfMesh.instanceMatrix.needsUpdate = true;
  if (wolfMesh.instanceColor) wolfMesh.instanceColor.needsUpdate = true;
  dogMesh.count = Math.min(MAXD, chiens.length);
  chiens.forEach((d, i) => {
    if (i >= MAXD) return;
    const bob = d.moving ? Math.abs(Math.sin(anim * 16 + d.id)) * 0.04 : 0;
    vp.copy(d.p).multiplyScalar(R * (1 + Math.max(Planete.altitude(d.p), 0)) + bob);
    orient(d.p, Dessin.tourDeFace(d.p, d.head), vp, 1.35);
    dogMesh.setMatrixAt(i, m4);
    col.copy(WHITE);
    if (d.glow > 0.02) col.lerp(GOLD, d.glow);
    else if (d.glow < -0.02) col.lerp(RED, -d.glow);
    dogMesh.setColorAt(i, col);
  });
  dogMesh.instanceMatrix.needsUpdate = true;
  if (dogMesh.instanceColor) dogMesh.instanceColor.needsUpdate = true;
  {
    let pi = 0;
    for (const pg of cochons) {
      const h = pg.house;
      if (h.g) {
        if (!h.g.userData.q0) h.g.userData.q0 = h.g.quaternion.clone();
        if (h.shake > 0) {
          h.shake -= pdt;
          const a = (h.t === 'paille' ? 0.07 : h.t === 'bois' ? 0.045 : 0.015) * (h.t === 'paille' && h.hp < 1 ? 2 - h.hp : 1);
          _he.set(Math.sin(anim * 41) * a, 0, Math.cos(anim * 37) * a);
          h.g.quaternion.copy(h.g.userData.q0).multiply(_hq.setFromEuler(_he));
          h.wob = 1;
        } else if (h.wob) {
          h.wob = 0;
          h.g.quaternion.copy(h.g.userData.q0);
        }
      }
      if (!pg.alive || pi >= MAXP) continue;
      let sc = 1.3;
      if (pg.in) {
        if (!(pg.doorT > 0)) continue;
        pg.doorT -= pdt;
        sc *= Math.max(0.05, pg.doorT / 0.45);
      } else if (pg.outT > 0) {
        pg.outT -= pdt;
        sc *= 1 - (Math.max(0, pg.outT) / 0.45) * 0.9;
      }
      const va = vanim + pg.id * 1.3,
        P = pg.p;
      let lift = 0,
        pitch = 0,
        yaw = 0,
        roll = 0,
        sy = 1,
        tw = 4;
      if (pg.job === 4) {
        const w = Math.sin(va * 26);
        lift = Math.abs(w) * 0.1;
        roll = w * 0.12;
        pitch = 0.22;
        tw = 30;
        if (fx && Math.random() < pdt * 6) lancerGerbe(0, P, ['#d8c9a8'], 1, 0.2, 0.5, 0.6, 0.08, 0.3);
      } else if (pg.job === 7) {
        if (pg.t === 'paille') {
          pitch = 0.45 + 0.1 * Math.sin(va * 12);
        } else {
          const w = Math.sin(va * 9);
          pitch = -0.1 + w * 0.07;
          lift = Math.max(0, w) * 0.025;
          yaw = w * 0.06;
        }
        tw = 9;
        if (fx && Math.random() < pdt * 2.5)
          lancerGerbe(
            0,
            P,
            pg.t === 'paille' ? ['#e8c65a', '#9be07a'] : pg.t === 'bois' ? ['#c98a4b', '#f0cf95'] : ['#bdb6aa', '#8f887e'],
            1,
            0.3,
            0.6,
            0.6,
            0.05,
            2
          );
      } else if (pg.job === 9) {
        const w = (va * 2.4) % 1;
        lift = Math.sin(w * Math.PI) * 0.09;
        pitch = w < 0.5 ? -0.15 : 0.3 * Math.sin((w - 0.5) * 2 * Math.PI);
        tw = 14;
        if (fx && w > 0.85 && Math.random() < pdt * 8)
          lancerGerbe(
            0,
            h.p,
            h.t === 'paille' ? ['#e8c65a'] : h.t === 'bois' ? ['#c98a4b', '#f0cf95'] : ['#b5483a', '#d8d2c8'],
            2,
            0.5,
            0.8,
            0.6,
            0.05,
            2
          );
      } else if (pg.job === 10) {
        roll = Math.sin(va * 5) * 0.12;
        yaw = Math.sin(va * 1.3) * 0.5;
        lift = Math.abs(Math.sin(va * 5)) * 0.02;
        tw = 18;
      } else if (pg.moving) {
        const w = Math.sin(va * 15);
        lift = Math.abs(w) * 0.05;
        roll = w * 0.07;
        tw = 10;
      } else {
        pitch = 0.06 * Math.sin(va * 0.7);
        sy = 1 + 0.025 * Math.sin(va * 2.5);
        tw = 3;
      }
      vp.copy(P).multiplyScalar(R * (1 + Math.max(Planete.altitude(P), 0)) + lift);
      orient(P, pg.head, vp, sc);
      pose(pitch, yaw, roll, sy, 0);
      pigMesh.setMatrixAt(pi, m4);
      pigCap.setMatrixAt(pi, m4);
      pigCap.setColorAt(pi, CAPC[pg.t]);
      col.set(PIGC[pg.t]);
      if (pg.wary > 0) col.lerp(GOLD, 0.25);
      pigMesh.setColorAt(pi, col);
      _tm.makeTranslation(0, 0.27 * sy, -0.205);
      _tm2.makeRotationZ(Math.sin(va * tw) * 0.7);
      m4.multiply(_tm).multiply(_tm2);
      pigTail.setMatrixAt(pi++, m4);
    }
    pigMesh.count = pigTail.count = pigCap.count = pi;
    pigMesh.instanceMatrix.needsUpdate = pigTail.instanceMatrix.needsUpdate = pigCap.instanceMatrix.needsUpdate = true;
    if (pigCap.instanceColor) pigCap.instanceColor.needsUpdate = true;
    if (pigMesh.instanceColor) pigMesh.instanceColor.needsUpdate = true;
  }
  for (const b of baits) {
    b.k.rotation.y += rdt * 2;
    b.k.position.y = 0.12 + Math.sin(anim * 4) * 0.05;
    const k = Math.min(1, b.t / 2) * (0.8 + b.bites * 0.08);
    b.k.scale.setScalar(k);
  }
  for (const d of decoys) {
    vp.copy(d.p).multiplyScalar(R * (1 + Math.max(Planete.altitude(d.p), 0)));
    orient(d.p, Dessin.tourDeFace(d.p, d.head), vp, 1.5);
    d.m.matrix.copy(m4);
    d.m.matrixWorldNeedsUpdate = true;
  }
  decoyMat.opacity = 0.55 + 0.25 * Math.sin(anim * 6);
  if (prophete && prophete.alive) {
    halo.visible = true;
    place(halo, prophete.p, (prophete.wet ? -0.2 : 0) + 0.9 * prophete.grow);
    halo.rotateY(anim % TAU);
  } else halo.visible = false;
  let gi = 0;
  SEAS_U.value.set(ecosysteme.snow, ecosysteme.aut, ecosysteme.dry, ecosysteme.freeze);
  if (iceMesh) {
    iceMat.opacity = ecosysteme.freeze * 0.92;
    iceMesh.visible = ecosysteme.freeze > 0.02;
  }
  stormMat.color.set('#8e99ad').lerp(_snowC, ecosysteme.snow * 0.8);
  {
    const op = vieNocturne.k > 0.3 ? 1 : clamp((positionDeVue.d - 15) / 13, 0.32, 1);
    stormMat.opacity = op;
    stormInk.opacity = op;
    stormMat.depthWrite = op > 0.95;
  }
  for (const st of averses) {
    const k = 0.65 + st.water * 0.55;
    place(st.g, st.p, 2.7);
    st.g.scale.setScalar(1);
    st.body.scale.setScalar(k);
    st.body.position.y = Math.sin(anim * 0.8 + st.t) * 0.06;
    const sn = eauDuMonde.on ? !!st.sn : (ecosysteme.si === 3 && ecosysteme.f > 0.08) || Planete.estPolaire(st.p);
    st.rain.visible = !!st.raining && !sn;
    st.snow.visible = !!st.raining && sn;
    if (meteo.on && enContemplation() && !relief.play) st.rain.visible = st.snow.visible = false;
    const off = sn ? (anim * 0.9) % 0.8 : (anim * 7) % 0.76;
    st.rain.position.y = -off;
    st.snow.position.y = -off;
    st.snow.position.x = Math.sin(anim * 1.3) * 0.05;
  }
  {
    let ri = 0;
    for (const b of lapins) {
      if (ri >= MAXRB) break;
      if (!b.vp || b.vp.dot(b.p) < 0.998) b.vp = b.p.clone();
      else Dessin.suivreLeSol(b.vp, b.p, Math.min(1, rdt * 10));
      if (!b.vh) b.vh = b.head.clone();
      else {
        b.vh.lerp(b.head, Math.min(1, rdt * 7));
        b.vh.addScaledVector(b.vp, -b.vp.dot(b.vh));
        if (b.vh.lengthSq() < 1e-8) b.vh.copy(b.head);
        b.vh.normalize();
      }
      const va = vanim + b.id * 1.7;
      let lift = 0,
        pitch = 0,
        sy = 1,
        yaw = 0;
      if (b.moving || (b.hp > 0 && b.hp < 0.72 && b.job !== 6)) {
        b.hp = ((b.hp || 0) + pdt * (b.job === 4 ? 2.6 : 1.9)) % 1;
        const ph = b.hp,
          k = Math.min(1, ph / 0.72);
        lift = Math.sin(k * Math.PI) * (b.job === 4 ? 0.13 : 0.08);
        pitch = -0.22 * Math.sin(k * 2 * Math.PI);
        if (ph > 0.72) sy = 1 - 0.1 * Math.sin(((ph - 0.72) / 0.28) * Math.PI);
      } else if (b.job === 1) {
        b.hp = 0;
        pitch = 0.36 + 0.03 * Math.sin(anim * 9 + b.id);
      } else if (b.job === 6) {
        b.hp = 0;
        sy = 0.84 + 0.025 * Math.sin(anim * 2.2 + b.id);
        yaw = Math.sin(anim * 0.35 + b.id) * 0.3;
      } else {
        b.hp = 0;
        yaw = Math.sin(anim * 0.9 + b.id) * 0.3;
        pitch = -0.1 + 0.04 * Math.sin(anim * 3.1 + b.id);
      }
      const av = enContemplation() ? b.bondir(pdt) : 0,
        bp = av ? _gsB.copy(b.vp).addScaledVector(b.vh, av).normalize() : b.vp;
      vp.copy(bp).multiplyScalar(R * (1 + Math.max(Planete.altitude(bp), 0)) + lift);
      orient(bp, Dessin.tourDeFace(b.vp, b.vh), vp, 1.25);
      pose(pitch, yaw, 0, sy, 0);
      rabbitMesh.setMatrixAt(ri++, m4);
    }
    rabbitMesh.count = ri;
    rabbitMesh.instanceMatrix.needsUpdate = true;
  }
  lesBarrages.dessinerFaune(rdt);
  loveFx(rdt);
  {
    let oi = 0;
    for (const so of soils) {
      const f = soilFert(so);
      _pc.copy(_ashC).lerp(_fertC, f);
      for (const q of so.pts) {
        if (oi >= MAXSO) break;
        const sc = so.r * R * 0.62;
        upright(q, R * (1 + Math.max(Planete.altitude(q), 0)) + 0.012, sc, 1, sc, 0);
        soilMesh.setMatrixAt(oi, m4);
        soilMesh.setColorAt(oi++, _pc);
      }
    }
    {
      let zi = 0;
      for (const z of zones) {
        const fade = Math.min(1, z.t / 4);
        for (const q of z.pts) {
          if (zi >= MAXZO) break;
          const sc =
            z.r *
            R *
            (z.k === 'desert' ? 0.42 : z.k === 'spring' ? 0.22 : z.k === 'pond' || z.k === 'oasis' ? 0.5 : 0.34) *
            (z.k === 'calm' ? 0.8 + 0.2 * Math.sin(T * 2 + zi) : 1) *
            fade;
          upright(q, R * (1 + Math.max(Planete.altitude(q), 0)) + (Planete.altitude(q) < 0 ? 0.03 : 0.014), sc, 1, sc, zi);
          zoneMesh.setMatrixAt(zi, m4);
          zoneMesh.setColorAt(zi++, ZCOL[z.k]);
        }
      }
      zoneMesh.count = zi;
      zoneMesh.instanceMatrix.needsUpdate = true;
      if (zoneMesh.instanceColor) zoneMesh.instanceColor.needsUpdate = true;
    }
    soilMesh.count = oi;
    soilMesh.instanceMatrix.needsUpdate = true;
    if (soilMesh.instanceColor) soilMesh.instanceColor.needsUpdate = true;
  }
  const gcol = (g, k) => {
    _pc.copy(grassBase[k] || WHITE);
    const cw = clW1(g),
      cf = 1 - cw,
      dk = (cw > 0.05 ? ecosysteme.dry * cf + Math.max(0, climats.surfaceUn(g)) * cw : ecosysteme.dry) * (g.wet > 0 || g.nw ? 0.15 : 1);
    if (dk) _pc.lerp(_dryC, dk * 0.7);
    if (ecosysteme.aut) _pc.lerp(_autC, ecosysteme.aut * 0.45 * cf);
    if (g.hp < 1) _pc.lerp(_sickC, (1 - g.hp) * 0.7);
    if (g.wheat) _pc.lerp(_wheatC, 0.85);
    if (g.bloom > 0) _pc.lerp(k % 2 ? _bloomC : _bloom2C, 0.75);
    if (g.fire > 0) _pc.lerp(_fireC, 0.8);
    if (ecosysteme.snow) _pc.lerp(_snowC, ecosysteme.snow * 0.8 * cf);
    return _pc;
  };
  wvTick(rdt);
  leVent = enContemplation()
    ? 0.45 + orages.s * 0.95 + 0.12 * Math.sin(anim * 0.7) * orages.gust
    : 0.7 + (ecosysteme.si >= 2 ? 0.45 : 0) + (averses.length ? 0.25 : 0) + 0.25 * Math.sin(anim * 0.11);
  const gw = !performances.lowFx;
  for (const g of herbes) {
    const b = g.bite || 0,
      gq = czGustAt(g.p);
    if (b) g.bite = Math.max(0, b - pdt * 2.5);
    g.tufts.forEach((t, k) => {
      const a = clamp((g.amount - k * 0.13) / 0.42, 0, 1),
        sc = 0.12 + a * 1.02,
        sy = a <= 0 ? 0.3 : (0.7 + (k % 3) * 0.25) * (1 - 0.35 * b * ((k + 1) % 2));
      upright(t, R * (1 + g.h[k]), sc, sc * sy, sc, b ? Math.sin(anim * 30 + k) * 0.4 * b : 0);
      if (gw && a > 0) m4.multiply(_lm.makeRotationX(Math.sin(anim * 2.1 + gi * 0.7 + t.x * 3) * 0.11 * leVent + (gq ? gq * 0.35 : 0)));
      grassMesh.setColorAt(gi, gcol(g, gi));
      grassMesh.setMatrixAt(gi++, m4);
    });
  }
  if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true;
  grassMesh.count = gi;
  grassMesh.instanceMatrix.needsUpdate = true;
  for (const b of mills) b.rotation.z += pdt * 1.4;
  {
    let fi = 0;
    for (const f of fires) {
      const tree = f.amt !== undefined && f.vig !== undefined,
        n = tree ? 3 : 2,
        base = tree ? 0.5 : 0.18;
      for (let k = 0; k < n && fi < MAXFL; k++) {
        const fl = 0.75 + 0.35 * Math.sin(anim * (17 + k * 5) + f.p.x * 50 + k),
          sc = (tree ? 0.13 : 0.07) * (1 - k * 0.22);
        upright(
          f.p,
          R * (1 + Math.max(Planete.altitude(f.p), 0)) + base * (tree ? Math.min(1, (f.amt || 1) * 0.5 + 0.5) : 1) - k * 0.05,
          sc * (1 + 0.2 * k),
          sc * fl * (1 + k * 0.3),
          sc * (1 + 0.2 * k),
          anim * 2 + k
        );
        m4.multiply(_lm.makeTranslation((k - 1) * 0.4, 0, (k % 2) * 0.3));
        flameMesh.setMatrixAt(fi, m4);
        flameMesh.setColorAt(fi++, _flC[k % 3]);
      }
    }
    flameMesh.count = fi;
    flameMesh.instanceMatrix.needsUpdate = true;
    if (flameMesh.instanceColor) flameMesh.instanceColor.needsUpdate = true;
  }
  horizon.mettreAJour();
  confortDeVue.cacherCeQuiEstDerriere();
  let ti = 0,
    si = 0;
  for (const t of arbres) {
    if (t.shk) t.shk = Math.max(0, t.shk - pdt * 3.5);
    if (t.fall > 0) t.fall = Math.max(0, t.fall - pdt * 0.9);
    if (horizon.sortir(t.p) || Regard.estCache(t.p)) continue;
    if (t.amt < 1 && !t.sap) {
      upright(t.p, R * (1 + t.h), 1.2 * t.s, 1.2 * t.s * (t.vig <= 0 ? 0.6 : 1), 1.2 * t.s, t.r);
      stumpMesh.setMatrixAt(si++, m4);
      if (!(t.fall > 0)) continue;
    }
    const k = t.sap ? 0.18 + t.amt * 0.45 : t.amt < 1 ? 1 : 0.45 + Math.min(t.amt, 3) * 0.28;
    {
      const tk = 1.05 * t.s * k * arbK();
      upright(t.p, R * (1 + t.h), tk, tk, tk, t.r);
    }
    if (t.shk) m4.multiply(_lm.makeRotationZ(Math.sin(anim * 38) * 0.1 * t.shk));
    if (t.amt >= 1 || t.sap) {
      const w = leVent * (1 + ((t.r * 13) % 1) * 0.5),
        gq = czGustAt(t.p),
        cz = enContemplation() ? 1.35 : 1;
      m4.multiply(
        _lm.makeRotationZ(Math.sin(anim * 1.3 + t.r * 5 - (cz > 1 ? t.p.dot(WVD) * 9 : 0)) * 0.028 * w * cz + gq * 0.07)
      ).multiply(_lm.makeRotationX(Math.sin(anim * 0.9 + t.r * 3) * 0.018 * w * cz + gq * 0.04));
    }
    if (t.amt < 1 && !t.sap) {
      const f = 1 - t.fall;
      m4.multiply(_lm.makeRotationX(Math.min(1.55, f * f * 2.2)));
      if (t.fall < 0.25) m4.multiply(_lm.makeScale(t.fall * 4, t.fall * 4, t.fall * 4));
      if (t.fall < 0.4 && !t.dust) {
        t.dust = 1;
        lancerGerbe(0, t.p, ['#d8c9a8', '#56b546', '#3f9a3c'], 10, 1, 0.9, 1, 0.09, 1.5);
      }
    } else t.dust = 0;
    {
      const h = (t.r * 7.3) % 1;
      const cw = clW1(t),
        cf = 1 - cw;
      _pc
        .copy(_sumC)
        .lerp(_sprC, ecosysteme.spring)
        .lerp(h < 0.33 ? _au1 : h < 0.66 ? _au2 : _au3, ecosysteme.aut * (ecosysteme.si === 3 ? 1 : 0.9) * cf)
        .lerp(_snowC, ecosysteme.snow * 0.85 * cf);
      if (cw > 0.05) _pc.lerp(_dryC, Math.max(0, climats.surfaceUn(t)) * cw * 0.3);
      if (t.wet > 0 && !ecosysteme.snow) _pc.multiplyScalar(0.92);
      if (t.bloom > 0) _pc.lerp(_bloomC, Math.min(1, t.bloom / 6) * 0.8);
      if (t.fire > 0) _pc.lerp(_fireC, 0.5 + 0.3 * Math.sin(anim * 20 + t.r));
      leafMesh.setColorAt(ti, _pc);
    }
    treeMesh.setMatrixAt(ti++, m4);
  }
  leafMesh.count = ti;
  if (leafMesh.instanceColor) leafMesh.instanceColor.needsUpdate = true;
  treeMesh.count = ti;
  treeMesh.instanceMatrix.needsUpdate = true;
  stumpMesh.count = si;
  stumpMesh.instanceMatrix.needsUpdate = true;
  rochers.forEach((t, i) => {
    if (t.shk) t.shk = Math.max(0, t.shk - pdt * 4);
    const k = t.amt < 1 ? 0.55 : 0.42 + Math.min(t.amt, 3) * 0.3,
      fl = t.amt < 1 ? 0.4 : 1;
    upright(t.p, R * (1 + t.h), 1.6 * t.s * k * (fl < 1 ? 1.3 : 1), 1.6 * t.s * k * fl, 1.6 * t.s * k * (fl < 1 ? 1.3 : 1), t.r);
    if (t.shk) m4.multiply(_lm.makeTranslation(Math.sin(anim * 50) * 0.02 * t.shk, 0, 0));
    rockMesh.setMatrixAt(i, m4);
  });
  rockMesh.count = rochers.length;
  rockMesh.instanceMatrix.needsUpdate = true;
  {
    let wi = 0;
    const rf = clamp((positionDeVue.d - 15.5) / 9, 0, 1),
      ro = 0.2 + 0.8 * rf;
    for (const c of colonies) {
      if (c.roofM) {
        c.roofM.material.opacity = ro;
        c.roofM.material.depthWrite = ro > 0.95;
        c.roofI.visible = ro > 0.95;
      }
      if (c.hayM) {
        const k = clamp(c.res.foin / 24, 0, 1);
        c.hayM.visible = c.res.foin > 0.3;
        c.hayM.scale.set(1.35 * (0.45 + 0.55 * k), 0.25 + 0.85 * k, 0.5 + 0.2 * k);
      }
      const f = c.field;
      if (!f || !f.pts || !f.sown) continue;
      const n = f.g >= 1 ? Math.ceil((f.pts.length * f.stock) / (f.full || 10)) : f.pts.length,
        hh = 0.12 + 0.95 * Math.min(1, f.g);
      _pc.set('#6fbf4f').lerp(_wg, f.g >= 1 ? 1 : f.g * f.g * 0.7);
      for (let k = 0; k < n && wi < MAXWH; k++) {
        const q = f.pts[k];
        upright(q, R * (1 + Math.max(Planete.altitude(q), 0)), 1.9, 1.7 * hh, 1.9, k * 1.7);
        m4.multiply(_lm.makeRotationZ(Math.sin(anim * 1.6 + k * 0.7) * 0.08));
        wheatMesh.setMatrixAt(wi, m4);
        wheatMesh.setColorAt(wi, _pc);
        wi++;
      }
    }
    wheatMesh.count = wi;
    wheatMesh.instanceMatrix.needsUpdate = true;
    if (wheatMesh.instanceColor) wheatMesh.instanceColor.needsUpdate = true;
  }
  for (const c of colonies) if (c.site && c.siteMesh) c.siteMesh.scale.set(1.6, 0.1 + (1.4 * c.site.prog) / BLD[c.site.t].work, 1.6);
  if (choisi) setRing(selRing, choisi.p, 0.035);
  else selRing.visible = false;
  if (slowNow()) obsLines();
  else obsL.visible = proL.visible = false;
  const t = TOOLS.find(x => x.id === outil),
    lbl = $('aimLbl');
  let hp = kbdMode ? pickDir(innerWidth / 2, innerHeight / 2) : hoverP,
    snapE = null;
  if (hp && outil === 'bless' && chargeOn() && chargeR() < R_SNAP) {
    snapE = snapP(hp, chargeR());
    if (snapE) hp = snapE.p;
  }
  tgtRing.visible = false;
  if (hp) {
    const x = kbdMode ? innerWidth / 2 : mouseX,
      y = kbdMode ? innerHeight / 2 : mouseY,
      cr = Math.cos(curR(t) || 0.01);
    let txt = '',
      ko = false,
      card = '';
    if (['bless', 'bolt', 'bait', 'decoy'].includes(outil)) {
      let n = 0,
        nw = 0;
      for (const s of moutons) if (s.p.dot(hp) > cr) n++;
      if (outil !== 'bait') for (const w of loups) if (w.p.dot(hp) > cr) nw++;
      let tm = 0;
      if (outil === 'bless') for (const w of loups) if (w.p.dot(hp) > cr && tameable(w)) tm++;
      let env = '';
      if (outil === 'bless') {
        const bt = arbres.filter(t => t.p.dot(hp) > Math.cos(0.07) && !t.burnt).length,
          fz = fires.some(f => f.p.dot(hp) > Math.cos(0.08)),
          so = soils.some(o => o.p.dot(hp) > Math.cos(0.1));
        env = fz
          ? 'éteint le feu'
          : bt
            ? 'fait fleurir'
            : so
              ? 'fait pousser le blé'
              : herbes.some(g => g.p.dot(hp) > Math.cos(0.08))
                ? 'fleurit le pré'
                : '';
      }
      if (outil === 'bolt') {
        const tt = Sphere.plusProche(arbres, hp, 0.06, t => t.amt >= 0.3 && !(t.fire > 0));
        env =
          ecosysteme.snow > 0.5 && (tt || Sphere.plusProche(herbes, hp, 0.05, () => true))
            ? 'trop de neige pour brûler'
            : tt
              ? 'met le feu au bois'
              : Sphere.plusProche(herbes, hp, 0.05, g => !(g.fire > 0))
                ? "met le feu à l'herbe"
                : rochers.some(r => r.p.dot(hp) > Math.cos(0.05))
                  ? 'fend le rocher'
                  : '';
      }
      {
        const e2 = envAim(outil, hp);
        if (e2) env = e2;
      }
      if (outil === 'bless' || outil === 'bolt') {
        const pv = aimPreview(outil, hp, cr, env, tm, curR(t));
        card = pv.html;
        ko = pv.ko;
        txt = 'card';
      } else
        txt =
          outil === 'bait'
            ? `attire ${plural(n, 'mouton')}`
            : outil === 'decoy'
              ? `${plural(n, 'mouton')} y croiront`
              : [
                  n || nw ? `${plural(n, 'témoin')}${nw ? ` + ${plural(nw, 'loup')}` : ''}` : '',
                  tm ? `${tm} apprivoisable${tm > 1 ? 's' : ''} ♥` : '',
                  env
                ]
                  .filter(Boolean)
                  .join(' · ') || 'personne, rien';
      if (!card && !n && !nw && !env && outil !== 'decoy') ko = true;
    } else if (outil === 'look' || outil === 'prophet') {
      const e = aimTarget(hp, x, y, touchAim);
      if (e !== aimLast) {
        aimLast = e;
        if (e) uiSnd('lock', outil === 'prophet');
      }
      if (e) {
        setRing(tgtRing, e.vp || e.p, 0.04);
        tgtRing.material.color.set(outil === 'prophet' ? '#ffd23f' : '#ffffff');
        txt =
          outil === 'prophet'
            ? e.prophet
              ? `${e.name} est déjà prophète`
              : `oindre ${e.name}`
            : `${e.name}${!e.wolf && !e.kind && !e.house && !e.dog ? ' ' + trIcons(e) : ''} · ${e.kind || e.house ? animalDoing(e) : e.wolf ? (WJOB[e.job || 0] ? WJOB[e.job].l : 'loup') : e.dog ? 'chien' : NOW[e.act]}${e.love && !Animal.estMort(e.love) ? (e.frus ? ' 💔' : ' ♥') : ''}`;
      } else if (outil === 'prophet') {
        txt = 'visez un mouton';
        ko = true;
      }
    } else if (outil === 'hay') {
      let best = null,
        bd = Math.cos(0.3);
      for (const c of colonies)
        if (c.p.dot(hp) > bd) {
          bd = c.p.dot(hp);
          best = c;
        }
      if (best !== aimLast) {
        aimLast = best;
        if (best) uiSnd('lock', 1);
      }
      if (best) {
        setRing(tgtRing, best.p, 0.09);
        tgtRing.material.color.set('#ffd23f');
        txt = `râtelier de ${best.name} · foin ${Math.floor(best.res.foin)}`;
      } else {
        txt = 'visez une bergerie';
        ko = true;
      }
    } else if (outil === 'grass') {
      const near = herbes.filter(g => g.p.dot(hp) > Math.cos(0.07));
      txt =
        Planete.convientALHerbe(hp) || near.length
          ? near.length
            ? `fait reverdir ${plural(near.length, 'touffe')}`
            : "fait pousser de l'herbe"
          : 'rien ne pousse ici';
      ko = !Planete.convientALHerbe(hp) && !near.length;
    } else if (outil === 'rain') {
      let n = 0;
      for (const g of herbes) if (g.p.dot(hp) > cr) n++;
      const f = colonies.some(c => c.field && c.field.p.dot(hp) > cr);
      txt = `arrose ${plural(n, 'touffe')}${f ? ' + le champ' : ''}`;
    } else if (outil === 'raise' || outil === 'lower') txt = outil === 'raise' ? 'soulever la terre' : 'creuser la terre';
    if (t.c && foi < gestCost(t, curR(t))) {
      if (card) card += '<span class="ln w">⛔ pas assez de foi</span>';
      else txt = (txt ? txt + ' · ' : '') + 'pas assez de foi';
      ko = true;
    }
    if (txt) {
      const h = (card || txt) + (ko ? '|k' : '');
      if (lbl._t !== h) {
        if (card) lbl.innerHTML = card;
        else lbl.textContent = txt;
        lbl._t = h;
        lbl.classList.toggle('ko', ko && !card);
        lbl.classList.toggle('card', !!card);
        lbl.classList.toggle('bolt', outil === 'bolt');
        lbl.classList.toggle('bless', outil === 'bless');
      }
      lbl.style.display = 'block';
      const lw = lbl.offsetWidth,
        lh = lbl.offsetHeight;
      const lx = touchAim ? x - lw / 2 : x + 18 + lw > innerWidth - 6 ? x - lw - 14 : x + 18,
        ly = touchAim ? y - lh - 60 : y + 14 + lh > innerHeight - 6 ? y - lh - 12 : y + 14;
      lbl.style.transform = `translate(${clamp(lx, 6, innerWidth - lw - 6)}px,${clamp(ly, 6, innerHeight - lh - 6)}px)`;
    } else lbl.style.display = 'none';
  } else lbl.style.display = 'none';
  if (charge && !charge.slow && chargeOn() && !slowmo && !enPause) {
    charge.slow = true;
    autoSlow = true;
    setSlow(true);
    if (!slowmo) autoSlow = false;
  }
  band.visible = false;
  if (hp && t.r) {
    const rr = curR(t),
      col = foi >= gestCost(t, rr) ? (outil === 'bolt' ? '#ff8a6a' : outil === 'bless' ? '#ffd25a' : '#ffffff') : '#777777';
    setRing(cursor, hp, rr);
    cursor.material.color.set(col);
    if (gestTool(outil)) {
      const co = chargeOn();
      setBand(
        hp,
        rr,
        Math.min(rr * 0.45, ((co ? 0.012 : 0.007) * positionDeVue.d) / 26),
        co ? 0.16 + 0.05 * Math.sin(performance.now() / 120) : 0.06,
        col
      );
    }
  } else cursor.visible = false;
  for (const e of effects) {
    e.t += rdt;
    e.f(e, Math.min(1, e.t / e.life));
    if (e.t >= e.life) {
      scene.remove(e.m);
      e.m.traverse(o => {
        if (o.geometry && o.geometry !== beamGeo) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
  }
  effects = effects.filter(e => e.t < e.life);
  amb.intensity +=
    (AMB * (1 + 0.8 * vieNocturne.k * clamp(-faceAuCiel.dot(directionDuSoleil) * 5, 0, 1)) - amb.intensity) * Math.min(1, rdt * 6);
  sun.position.copy(directionDuSoleil).multiplyScalar(50);
  sunBall.position.copy(directionDuSoleil).multiplyScalar(120);
  lune.position.copy(directionDuSoleil).multiplyScalar(-110).setY(30);
  lune.lookAt(0, 0, 0);
  for (const c of colonies) {
    if (!c.glow) c.glow = glowSprite('#ffb347');
    const k = Horloge.partDeNuit(c.p);
    c.glow.visible = k > 0.01;
    if (k > 0.01) {
      c.glow.position.copy(c.p).multiplyScalar(R * (1 + Math.max(Planete.altitude(c.p), 0)) + 0.35);
      const sc = 3.2 + 0.25 * c.era + 0.15 * Math.sin(performance.now() / 330);
      c.glow.scale.set(sc, sc, 1);
      c.glow.material.opacity = 0.55 * k;
    }
  }
  for (const d of tanieres) {
    if (!d.glow) d.glow = glowSprite('#ff3b2a');
    const k = Horloge.partDeNuit(d.p);
    d.glow.visible = k > 0.01;
    if (k > 0.01) {
      d.glow.position.copy(d.p).multiplyScalar(R * (1 + Math.max(Planete.altitude(d.p), 0)) + 0.25);
      const sc = 1.6 + 0.3 * d.stage;
      d.glow.scale.set(sc, sc, 1);
      d.glow.material.opacity = 0.45 * k * (0.8 + 0.2 * Math.sin(performance.now() / 200));
    }
  }
  {
    camN.copy(camera.position).normalize();
    const vn = Horloge.partDeNuit(camN),
      cls = vn > 0.6 ? 'night' : vn > 0.15 || camN.dot(directionDuSoleil) < 0.2 ? 'dusk' : '';
    if (cls !== skyCls) {
      document.body.classList.remove('night', 'dusk');
      if (cls) document.body.classList.add(cls);
      skyCls = cls;
    }
  }
  syncHulls();
  for (const c of clouds) c.piv.rotateOnWorldAxis(c.ax, c.sp * rdt);
  /* un nuage ne passe jamais devant l'objectif : il s'efface en approchant de la caméra */
  if (enContemplation())
    for (const c of clouds) {
      const g = c.piv.children[0];
      if (!g) continue;
      g.getWorldPosition(_cw);
      const k = clamp((_cw.distanceTo(camera.position) - (vieNocturne.k > 0.5 ? 0.5 : 1.7)) / (vieNocturne.k > 0.5 ? 0.5 : 1.8), 0, 1);
      g.visible = k > 0.02;
      g.scale.setScalar((g.userData.s0 || (g.userData.s0 = g.scale.x)) * Math.max(0.02, k));
    }
  updCam(rdt);
  carteGraphique.trier();
  grandSoin.auparavant();
  grandSoin.cacher();
  try {
    vuesAllegees.auparavant();
    vibrations.auparavant();
    if (leCiel && leCiel.u >= 0) leCiel.lune();
    if (!(sousLaTerre && sousLaTerre.k >= 1)) fluidite.rendre();
  } finally {
    vibrations.ensuite();
    vuesAllegees.ensuite();
    grandSoin.ensuite();
  }
  if (modePhoto.w) modePhoto.saisir();
  if (carnetDessine.w) carnetDessine.saisir();
  douceurDuDoigt.battre(rdt);
  drawThoughts();
  updOnos(rdt);
}
