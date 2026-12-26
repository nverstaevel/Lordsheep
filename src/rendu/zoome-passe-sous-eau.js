/* ================= v72 : on zoome, et on passe sous l'eau =================
   Pas de bouton : quand on s'approche assez de la mer, la caméra traverse la surface. Glisser de côté tourne la tête, glisser de haut en bas fait avancer.
   On recule, et elle remonte. */
const dvBr = [3.9, 2.7, 1.8, 1.05].map((r, i) => {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(r, 20, 14),
    new THREE.MeshBasicMaterial({
      color: '#2f9fc4',
      side: THREE.BackSide,
      transparent: true,
      opacity: [0.6, 0.36, 0.24, 0.13][i],
      depthWrite: false
    })
  );
  m.renderOrder = 20 + i;
  m.visible = false;
  m.frustumCulled = false;
  scene.add(m);
  return m;
});
const dvP = new V3(),
  dvL = new V3(),
  dvU = new V3(),
  dvA = new V3(),
  dvC = [
    new THREE.Color('#3bb2d6'),
    new THREE.Color('#0c2748'),
    new THREE.Color('#8be4f2'),
    new THREE.Color('#173b66'),
    new THREE.Color('#1f6f9e')
  ],
  dvNear = camera.near;
const dvOk = q => Planete.altitude(q) < -0.02 && !Planete.estPolaire(q);
function dvEau(p, r = 0.06) {
  if (dvOk(p)) return p.clone();
  for (let o = 0.012; o <= r; o += 0.012) {
    let b = null,
      bh = -0.02;
    for (let i = 0; i < 12; i++) {
      const q = Sphere.decaler(p, o, (i * TAU) / 12, _oa);
      if (dvOk(q) && Planete.altitude(q) < bh) {
        bh = Planete.altitude(q);
        b = q.clone();
      }
    }
    if (b) return b;
  }
  return null;
}
function dvVise() {
  if (confortDeVue.fol) return dvOk(faceAuCiel) ? faceAuCiel.clone() : null;
  const p = plongee.mx !== undefined ? pickDir(plongee.mx, plongee.my) : null;
  return p && dvOk(p) && Sphere.distance(p, faceAuCiel) < 0.3 ? p.clone() : dvEau(faceAuCiel);
}
function dvIn(auto, p) {
  if (plongee.on || plongee.k > 0 || relief.play || !enContemplation() || !(p = p || dvEau(faceAuCiel))) return false;
  const S = recif.on && recif.S.find(S => S.p.dot(p) > Math.cos(0.11));
  Object.assign(plongee, {
    S: S || null,
    on: 1,
    auto: auto || 0,
    D: 0.95,
    d: 0.95,
    lk: R - 0.3,
    r: R - 0.2,
    lock: 0.7,
    tp: p.clone(),
    ft: 6,
    but: null,
    ac: 0
  });
  confortDeVue.vx = confortDeVue.vy = 0;
  Sons.bruit('splash', p);
  plongee.vu = 1;
  store.set('czEau', 1);
  return true;
}
function dvOut() {
  if (!plongee.on) return;
  plongee.on = 0;
  plongee.ac = 0;
  plongee.tp = null;
  confortDeVue.zd = 13.6;
  Sons.bruit('splash', faceAuCiel);
}
function dvPeint(sous, nd, pr = 0) {
  vagues.s.value = sous ? 1 : 0;
  vagues.ph.visible = !sous;
  const n = clamp(-nd * 5 + 0.3, 0, 1);
  if (sous) {
    vagues.hm.color.copy(dvC[2]).lerp(dvC[3], n);
  } else vagues.hm.color.set(ENCRE);
  for (const m of dvBr) {
    m.visible = !!sous;
    if (sous) {
      m.position.copy(camera.position);
      m.material.color.copy(dvC[0]).lerp(dvC[4], pr).lerp(dvC[1], n);
    }
  }
  const nr = sous ? 0.03 : dvNear;
  if (camera.near !== nr) {
    camera.near = nr;
    camera.updateProjectionMatrix();
  }
}
/* un pas sous l'eau, le long du bord s'il le faut */
function dvPas(h, d) {
  for (const a of [0, 0.5, -0.5, 1, -1, 1.4, -1.4]) {
    offsetTo(faceAuCiel, h, a, d * Math.cos(a * 0.8), _oc);
    if (dvOk(_oc)) {
      faceAuCiel.copy(_oc);
      nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
      Regard.relireLesAngles();
      return a;
    }
  }
  return null;
}
function dvRot(sx, sy) {
  if (sx) {
    nordDeLaVue
      .applyAxisAngle(faceAuCiel, sx * 2.3)
      .addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue))
      .normalize();
  }
  if (sy) {
    dvA.copy(nordDeLaVue).multiplyScalar(Math.sign(sy));
    dvPas(dvA, Math.abs(sy) * (0.07 + 0.22 * plongee.d));
  }
  Regard.relireLesAngles();
}
/* quand on ne touche à rien : elle flâne au fond, d'une vie à l'autre */
function dvFlane(rdt) {
  if (contemplation.idle < 4 || confortDeVue.fol) return;
  if (!contemplation.balade || contemplation.idle < 9) {
    nordDeLaVue.applyAxisAngle(faceAuCiel, rdt * 0.035);
    return;
  }
  if ((plongee.ft -= rdt) <= 0 || (plongee.but && Sphere.distance(faceAuCiel, plongee.but.p) < 0.012 && plongee.ft > 9)) {
    plongee.ft = plongee.but && plongee.ft > 9 ? 8.9 : rnd(16, 26);
    if (plongee.ft > 9) {
      const L = [];
      ocPOI(L);
      if (recif.on) for (const S of recif.S) for (const o of [S.st, S.dh, ...S.A, ...S.T]) L.push({ p: rcV(S, o.x, o.y, new V3()), w: 2 });
      for (const f of ocean.fl) if (f.k !== 1 && f.p.dot(faceAuCiel) > Math.cos(0.12) && Math.random() < 0.06) L.push({ p: f.p, w: 0.4 });
      const N = L.filter(o => {
        const d = Sphere.distance(o.p, faceAuCiel);
        return d > 0.012 && d < 0.3 && dvOk(o.p);
      });
      let x = Math.random() * N.reduce((a, o) => a + o.w, 0);
      plongee.but = N.find(o => (x -= o.w) <= 0) || null;
    }
  }
  const b = plongee.but;
  if (b) {
    dvA.copy(b.p).addScaledVector(faceAuCiel, -faceAuCiel.dot(b.p));
    const d = dvA.length();
    if (d > 0.004) {
      dvA.normalize();
      dvU.copy(dvA);
      nordDeLaVue
        .lerp(dvU, Math.min(1, rdt * 0.5))
        .addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue))
        .normalize();
      dvPas(dvA, Math.min(0.014, d * 0.7) * rdt);
    } else nordDeLaVue.applyAxisAngle(faceAuCiel, rdt * 0.06);
  } else nordDeLaVue.applyAxisAngle(faceAuCiel, rdt * 0.05);
  if (plongee.auto && (plongee.auto -= rdt) <= 0) {
    plongee.auto = 0;
    contemplation.camT = 0;
    dvOut();
  }
}
function dvCam(rdt) {
  if (!plongee.on && plongee.k <= 0) {
    if (
      enContemplation() &&
      !plongee.vu &&
      commence &&
      !chargement.on &&
      positionDeVue.d < 12.9 &&
      dvEau(faceAuCiel, 0.03) &&
      !confortDeVue.fol &&
      (plongee.ht = (plongee.ht || 0) + rdt) > 1.6
    ) {
      plongee.vu = 1;
      announce('Zoomez encore : on passe sous l’eau');
    }
    return;
  }
  if (!enContemplation() || relief.play) {
    Object.assign(plongee, { S: null, on: 0, k: 0 });
    dvPeint(0, 0);
    return;
  }
  plongee.lock = Math.max(0, (plongee.lock || 0) - rdt);
  plongee.k = clamp(plongee.k + ((plongee.on ? 1 : -1) * rdt) / 1.6, 0, 1);
  if (!plongee.on && plongee.k <= 0) {
    plongee.S = null;
    dvPeint(0, 0);
    return;
  }
  if (plongee.on) {
    if (plongee.tp) {
      faceAuCiel.lerp(plongee.tp, Math.min(1, rdt * 3.5)).normalize();
      nordDeLaVue.addScaledVector(faceAuCiel, -faceAuCiel.dot(nordDeLaVue)).normalize();
      if (Sphere.distance(faceAuCiel, plongee.tp) < 0.003) plongee.tp = null;
    } else if (!sousLaTerre.on && Planete.altitude(faceAuCiel) > -0.012) dvOut();
    else if (!sousLaTerre.on) dvFlane(rdt);
    Regard.relireLesAngles();
    positionDeVue.tth = null;
    if (plongee.k > 0.97) {
      positionDeVue.d = 12.8;
      confortDeVue.zd = null;
    }
    if (recif.on) plongee.S = recif.S.find(S => S.p.dot(faceAuCiel) > Math.cos(0.15)) || null;
  }
  plongee.d += (plongee.D - plongee.d) * Math.min(1, rdt * 5);
  const f = confortDeVue.fol,
    sol = ocSol(faceAuCiel),
    fr = f && f.o && (f.o.vr ?? f.o.r),
    lk = fr ? clamp(fr, sol + 0.03, R - 0.04) : Math.min(sol + 0.06 + 0.17 * plongee.d, R - 0.1);
  plongee.lk += (lk - plongee.lk) * Math.min(1, rdt * 2.2);
  let d = plongee.d;
  for (let i = 0; i < 7; i++) {
    dvP
      .copy(faceAuCiel)
      .multiplyScalar(Math.cos(d / R))
      .addScaledVector(nordDeLaVue, -Math.sin(d / R))
      .normalize();
    if (Planete.altitude(dvP) < -0.017 && !Planete.estPolaire(dvP)) break;
    d *= 0.7;
  }
  plongee.dd = (plongee.dd ?? d) + (d - (plongee.dd ?? d)) * Math.min(1, rdt * (d < (plongee.dd ?? d) ? 7 : 2));
  dvP
    .copy(faceAuCiel)
    .multiplyScalar(Math.cos(plongee.dd / R))
    .addScaledVector(nordDeLaVue, -Math.sin(plongee.dd / R))
    .normalize();
  let mi = ocSol(dvP) + 0.07;
  for (const o of [0.06, 0.13]) {
    dvA
      .copy(dvP)
      .addScaledVector(nordDeLaVue, o / R)
      .normalize();
    mi = Math.max(mi, ocSol(dvA) + 0.055);
  }
  if (plongee.S) {
    const S = plongee.S,
      q = dvP.dot(S.p),
      x = (dvP.dot(S.u) / q) * R,
      y = (dvP.dot(S.v) / q) * R;
    if (Math.hypot(x, y) < 1.6) mi = Math.max(mi, rcHaut(S, x, y) + 0.07);
  }
  const rr = Math.min(R - 0.07, Math.max(plongee.lk + plongee.d * 0.24, mi));
  plongee.r += (rr - plongee.r) * Math.min(1, rdt * 2.4);
  const k = plongee.k * plongee.k * (3 - 2 * plongee.k);
  dvP.multiplyScalar(plongee.r + 0.008 * Math.sin(T * 0.7));
  dvL.copy(faceAuCiel).multiplyScalar(plongee.lk);
  dvU.copy(dvP).normalize();
  dvA.copy(faceAuCiel).multiplyScalar(R);
  dvL.lerp(dvA, 1 - k);
  dvU.lerp(camera.up, 1 - k).normalize();
  camera.position.lerp(dvP, k);
  camera.up.copy(dvU);
  camera.lookAt(dvL);
  const cl = camera.position.length();
  dvPeint(cl < R - 0.005, faceAuCiel.dot(directionDuSoleil), clamp((R - cl - 0.25) / 0.5, 0, 1));
  contemplation.vc.copy(faceAuCiel);
}
/* viser une bête sous l'eau : la plus proche du rayon */
function dvPick() {
  let b = null,
    bd = 0.1;
  for (const o of contemplation.lookAll()) {
    if (o.p.dot(faceAuCiel) < Math.cos(0.4)) continue;
    const r = o.o && o.o.r ? o.o.r : o.r || ocSol(o.p) + 0.02;
    dvA.copy(o.p).multiplyScalar(r + (o.o && o.o.M ? 0.05 : 0));
    const t = dvA.distanceTo(camera.position),
      d = Math.sqrt(ray.ray.distanceSqToPoint(dvA)) + t * 0.02 + (o.o && o.o.M ? 0.04 : 0);
    if (d < bd * (0.6 + t * 0.5) && d < bd) {
      bd = d;
      b = o;
    }
  }
  plongee.pk = b;
  return b ? b.p.clone() : null;
}
