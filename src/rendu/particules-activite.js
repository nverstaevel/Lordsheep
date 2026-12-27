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
  if (echos.retenir(lancerParticule, kind, p, n, vx, vy, life, size, color, grav)) return;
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

function lancerGerbe(kind, p, cols, n, vx, vy, life, size, grav) {
  if (echos.retenir(lancerGerbe, kind, p, cols, n, vx, vy, life, size, grav)) return;
  const w = surf(p, 0.12);
  for (let i = 0; i < n; i++) lancerParticule(kind, w, p, vx, vy, life, size * rnd(0.7, 1.2), cols[i % cols.length], grav);
}

function avancerLesParticules(pdt) {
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

const _lm = new THREE.Matrix4(),
  _lm2 = new THREE.Matrix4(),
  _lq = new THREE.Quaternion(),
  _le = new THREE.Euler(),
  _lv = new V3();
const PIV_B = new V3(0, 0.1, -0.08);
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

const _snowC = new THREE.Color('#eef4ff'),
  _dryC = new THREE.Color('#c9b85a'),
  _autC = new THREE.Color('#b8a046'),
  _sickC = new THREE.Color('#9c8450'),
  _sumC = new THREE.Color('#3f9a3c'),
  _sprC = new THREE.Color('#7ad85e');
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

let anim = 0;

/* Les lapins, l'herbe, les arbres et les rochers : ils prennent la même cadence que les gestes. Quand la vie et les gestes alternent,
   leur dernière place sert deux fois, et la carte graphique n'a rien de nouveau à recevoir. */
class NatureADessiner {
  dt = 0;
  pdt = 0;
  vue = new V3();

  avancer(rdt, pdt) {
    this.dt += rdt;
    this.pdt += pdt;
    /* une vue qui file d'un coup montre des arbres que l'on n'avait pas posés */
    if (cadenceAlternee.gestesAuRepos && this.vue.dot(horizon.d) > 0.9996) return;
    this.vue.copy(horizon.d);
    poserLesLapins(this.dt, this.pdt);
    lesBarrages.dessinerFaune(this.dt);
    poserLHerbe(this.pdt);
    poserLesArbres(this.pdt);
    poserLesRochers(this.pdt);
    this.dt = this.pdt = 0;
  }
}
const natureADessiner = new NatureADessiner();

function poserLesLapins(rdt, pdt) {
  {
    let ri = 0;
    for (const b of lapins) {
      if (ri >= MAXRB) break;
      /* il rentre et il sort en se tassant */
      b.sk = clamp((b.sk ?? 0) + (b.ss ? pdt * 4 : -pdt * 2.5), 0, 1);
      if (b.sk >= 1) continue;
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
        yaw = 0,
        saut = 0;
      if (b.moving || (b.hp > 0 && b.hp < 0.72 && b.job !== 6)) {
        b.hp = ((b.hp || 0) + pdt * (b.job === 4 ? 2.6 : 1.9)) % 1;
        const ph = b.hp,
          k = Math.min(1, ph / 0.72);
        lift = Math.sin(k * Math.PI) * (b.job === 4 ? 0.13 : 0.08);
        pitch = -0.22 * Math.sin(k * 2 * Math.PI);
        /* on pousse derrière, on s'étire, puis les longues pattes repassent devant */
        if (ph < 0.72) saut = 1.35 * Math.cos(k * Math.PI) * Math.min(1, k * 7, (1 - k) * 9);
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
      const av = b.bondir(pdt),
        bp = av ? _gsB.copy(b.vp).addScaledVector(b.vh, av).normalize() : b.vp;
      vp.copy(bp).multiplyScalar(R * (1 + Math.max(Planete.altitude(bp), 0)) + lift);
      orient(bp, Dessin.tourDeFace(b.vp, b.vh), vp, 1.25);
      pose(pitch, yaw, 0, sy * (1 - b.sk), 0);
      if (saut) Genoux.balancer(m4, saut);
      rabbitMesh.setMatrixAt(ri++, m4);
    }
    rabbitMesh.count = ri;
    rabbitMesh.instanceMatrix.needsUpdate = true;
  }
}

function teinteDuBrin(g, k) {
  _pc.copy(grassBase[k] || WHITE);
  const cw = humeurDuClimat(g),
    cf = 1 - cw,
    dk = (cw > 0.05 ? ecosysteme.dry * cf + Math.max(0, climats.surfaceUn(g)) * cw : ecosysteme.dry) * (g.wet > 0 || g.nw ? 0.15 : 1);
  if (dk) _pc.lerp(_dryC, dk * 0.7);
  if (ecosysteme.aut) _pc.lerp(_autC, ecosysteme.aut * 0.45 * cf);
  if (g.hp < 1) _pc.lerp(_sickC, (1 - g.hp) * 0.7);
  if (g.bloom > 0) _pc.lerp(k % 2 ? _bloomC : _bloom2C, 0.75);
  if (ecosysteme.snow) _pc.lerp(_snowC, ecosysteme.snow * 0.8 * cf);
  return _pc;
}

function poserLHerbe(pdt) {
  let gi = 0;
  const gw = !performances.lowFx;
  /* l'herbe qu'on ne voit pas garde sa place et sa couleur ; tout est revu quand un pied naît ou meurt, et de temps en temps */
  const revoir = herbes.length !== grassMesh.vues || (grassMesh.pas = ((grassMesh.pas || 0) + 1) % 90) === 0;
  grassMesh.vues = herbes.length;
  for (const g of herbes) {
    if (!revoir && Gestes.horsDeVue(g.p)) {
      gi += g.tufts.length;
      continue;
    }
    const b = g.bite || 0,
      gq = rafaleEn(g.p);
    if (b) g.bite = Math.max(0, b - pdt * 2.5);
    g.tufts.forEach((t, k) => {
      const a = clamp((g.amount - k * 0.13) / 0.42, 0, 1),
        sc = 0.12 + a * 1.02,
        sy = a <= 0 ? 0.3 : (0.7 + (k % 3) * 0.25) * (1 - 0.35 * b * ((k + 1) % 2));
      upright(t, R * (1 + g.h[k]), sc, sc * sy, sc, b ? Math.sin(anim * 30 + k) * 0.4 * b : 0);
      if (gw && a > 0) m4.multiply(_lm.makeRotationX(Math.sin(anim * 2.1 + gi * 0.7 + t.x * 3) * 0.11 * leVent + (gq ? gq * 0.35 : 0)));
      grassMesh.setColorAt(gi, teinteDuBrin(g, gi));
      grassMesh.setMatrixAt(gi++, m4);
    });
  }
  if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true;
  grassMesh.count = gi;
  grassMesh.instanceMatrix.needsUpdate = true;
}

function poserLesArbres(pdt) {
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
    const jeune = JeunesPousses.arbre(t);
    if (jeune < 0.02) continue;
    const k = t.sap ? (0.18 + t.amt * 0.45) * (0.35 + 0.65 * jeune) : t.amt < 1 ? 1 : 0.45 + Math.min(t.amt, 3) * 0.28;
    {
      const tk = 1.05 * t.s * k * arbK();
      upright(t.p, R * (1 + t.h), tk, tk, tk, t.r);
    }
    if (t.shk) m4.multiply(_lm.makeRotationZ(Math.sin(anim * 38) * 0.1 * t.shk));
    if (t.amt >= 1 || t.sap) {
      const w = leVent * (1 + ((t.r * 13) % 1) * 0.5),
        gq = rafaleEn(t.p),
        cz = 1.35;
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
      const cw = humeurDuClimat(t),
        cf = 1 - cw;
      _pc.copy(_sumC).lerp(_sprC, ecosysteme.spring);
      arbreParArbre.feuillage(t, _pc).lerp(_snowC, ecosysteme.snow * 0.6 * cf);
      if (cw > 0.05) _pc.lerp(_dryC, Math.max(0, climats.surfaceUn(t)) * cw * 0.3);
      if (t.wet > 0 && !ecosysteme.snow) _pc.multiplyScalar(0.92);
      if (t.vx > 0.2) _pc.lerp(_vxC, (t.vx - 0.2) * 0.6);
      if (t.bloom > 0) _pc.lerp(_bloomC, Math.min(1, t.bloom / 6) * 0.8);
      leafMesh.setColorAt(ti, arbreParArbre.coder(t, _pc, ArbreParArbre.nudite(t)));
      treeMesh.setColorAt(ti, arbreParArbre.ecorce(t, _apE));
    }
    treeMesh.setMatrixAt(ti++, m4);
  }
  leafMesh.count = ti;
  leafMesh.instanceColor.needsUpdate = treeMesh.instanceColor.needsUpdate = true;
  treeMesh.count = ti;
  treeMesh.instanceMatrix.needsUpdate = true;
  stumpMesh.count = si;
  stumpMesh.instanceMatrix.needsUpdate = true;
}

function poserLesRochers(pdt) {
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
}

function draw(rdt) {
  anim += rdt;
  const pdt = enPause ? 0 : rdt * Math.min(speed, 2);
  vanim += pdt;
  avancerLesParticules(pdt);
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
    const sn = !!st.sn;
    st.rain.visible = !!st.raining && !sn;
    st.snow.visible = !!st.raining && sn;
    if (meteo.on && !relief.play) st.rain.visible = st.snow.visible = false;
    const off = sn ? (anim * 0.9) % 0.8 : (anim * 7) % 0.76;
    st.rain.position.y = -off;
    st.snow.position.y = -off;
    st.snow.position.x = Math.sin(anim * 1.3) * 0.05;
  }
  vieDeLaHoule(rdt);
  leVent = 0.45 + orages.s * 0.95 + 0.12 * Math.sin(anim * 0.7) * orages.gust;
  horizon.mettreAJour();
  confortDeVue.cacherCeQuiEstDerriere();
  natureADessiner.avancer(rdt, pdt);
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
  for (const c of clouds) {
    const g = c.piv.children[0];
    if (!g) continue;
    g.getWorldPosition(_cw);
    const k = clamp((_cw.distanceTo(camera.position) - (vieNocturne.k > 0.5 ? 0.5 : 1.7)) / (vieNocturne.k > 0.5 ? 0.5 : 1.8), 0, 1);
    g.visible = k > 0.02;
    g.scale.setScalar((g.userData.s0 || (g.userData.s0 = g.scale.x)) * Math.max(0.02, k));
  }
  avancerLaCamera(rdt);
  ordreDeDessin.avancer();
  carteGraphique.trier();
  grandSoin.auparavant();
  grandSoin.cacher();
  try {
    finesseDeLoin.suivre();
    vuesAllegees.auparavant();
    nuagesDUnTrait.assembler();
    vibrations.auparavant();
    if (leCiel && leCiel.u >= 0) leCiel.lune();
    if (!(sousLaTerre && sousLaTerre.k >= 1)) fluidite.rendre();
    loupe.rendre();
  } finally {
    vibrations.ensuite();
    vuesAllegees.ensuite();
    grandSoin.ensuite();
  }
  if (modePhoto.w) modePhoto.saisir();
  if (carnetDessine.main) carnetDessine.continuer();
  else if (carnetDessine.w) carnetDessine.saisir();
  douceurDuDoigt.battre(rdt);
  camN.copy(camera.position).normalize();
}
