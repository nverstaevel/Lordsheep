/* ================= v91 : l'ambiance lumineuse =================
   Le ciel suit le soleil, minute par minute ; l'heure dorée dessine un liseré ; les nuages promènent leur ombre ;
   la mer scintille ; la lune a ses phases et éclaire ; les lucioles posent une vraie lueur sur l'herbe. */
const luCiel = [
    [0.4, '#eaf8ff', '#a3ddf6', '#4aa3dc'],
    [0.2, '#fff6dc', '#ffdca0', '#6fb0de'],
    [0.07, '#ffe9bd', '#ffb27a', '#7d8fd0'],
    [-0.03, '#ffc9a0', '#e58590', '#5a5ca8'],
    [-0.13, '#b893c4', '#5d62a8', '#28336f'],
    [-0.26, '#40508a', '#232c5c', '#11162f']
  ].map(([e, ...c]) => [e, ...c.map(x => new THREE.Color(x))]),
  _lu1 = new THREE.Color(),
  _luv = new V3(),
  _lw = new V3(),
  _lx = new V3(),
  luTxt = [];
const LUS = ['#fbfff8', '#fffaf0', '#fff2e4', '#f3f7ff'].map(c => new THREE.Color(c));
const luHs = glowSprite('#ffc46a'),
  luHm = glowSprite('#9fb6ff');
luHs.visible = luHm.visible = false;
/* la lune : de vraies phases, huit nuits pour un tour */
lune.material.onBeforeCompile = sh => {
  sh.uniforms.uPh = LUP;
  sh.vertexShader =
    'varying vec3 vMo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMo = normalize(position);');
  sh.fragmentShader =
    'uniform vec2 uPh; varying vec3 vMo;\n' +
    sh.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
  { vec3 l = vec3(sin(uPh.x), 0., cos(uPh.x)); float k = mix(1., smoothstep(-.06, .06, dot(vMo, l)), uPh.y); float cr = 0.; cr = max(cr, smoothstep(.34, .3, distance(vMo, normalize(vec3(.35, .3, .85))))); cr = max(cr, smoothstep(.24, .2, distance(vMo, normalize(vec3(-.4, .1, .9))))); cr = max(cr, smoothstep(.18, .15, distance(vMo, normalize(vec3(.05, -.5, .85))))); cr = max(cr, smoothstep(.14, .11, distance(vMo, normalize(vec3(-.15, .6, .8)))));
    gl_FragColor.rgb = mix(vec3(.2, .24, .42), gl_FragColor.rgb * (1. - .13 * cr * uPh.y), k); }`
    );
};
lune.material.needsUpdate = true;
/* les rayons entre les arbres, au ras du soleil */
const LUR = SUR_TELEPHONE ? 5 : 9,
  luRay = (() => {
    const g = new THREE.BufferGeometry(),
      P = [],
      C = [],
      I = [];
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 5; i++) {
        const x = i / 4,
          y = j / 4;
        P.push(x - 0.5, y, 0);
        const v = Math.pow(Math.sin(Math.PI * x), 1.6) * Math.pow(Math.sin(Math.PI * Math.min(1, y * 0.92 + 0.04)), 0.9);
        C.push(v, v, v);
        if (i < 4 && j < 4) {
          const a = j * 5 + i;
          I.push(a, a + 1, a + 5, a + 1, a + 6, a + 5);
        }
      }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    const m = new THREE.InstancedMesh(
      g,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
        ...LUEUR
      }),
      LUR
    );
    m.frustumCulled = false;
    for (let i = 0; i < LUR; i++) m.setColorAt(i, _lu1.set('#000'));
    m.count = 0;
    scene.add(m);
    return m;
  })(),
  luR = Array.from({ length: LUR }, () => ({ p: null, k: 0, ph: rnd(0, 9), w: 0, x: 0 }));
class AmbianceLumineuse {
  k = 1;
  t = 0;
  tc = 0;
  ph = 0;
  st = {};

  dessinerRayons(rdt, now, e) {
    const on = this.k > 0.05 && !plongee.on && e > 0.0 && e < 0.36 && positionDeVue.d < 19 && !(contemplation.C && contemplation.C.rain),
      vc = contemplation.vc;
    if ((this.rt = (this.rt || 0) - rdt) <= 0) {
      this.rt = 0.7;
      if (on) {
        const L = [...arbres.filter(t => !t.dead && t.amt >= 1), ...bushAustralien.E, ...savane.A, ...jungle.E].filter(
          t => t.p.dot(vc) > 0.965 && !luR.some(r => r.p === t.p)
        );
        for (const r of luR)
          if (!r.p && L.length) {
            const i = Math.floor(Math.random() * L.length);
            r.p = L.splice(i, 1)[0].p;
            r.x = pick([-1, 1]) * rnd(0.28, 0.55);
            r.w = rnd(0.2, 0.42);
            r.t = rnd(7, 14);
          }
      }
    }
    let n = 0;
    for (const r of luR) {
      if (!r.p) continue;
      r.t -= rdt;
      const ok = on && r.t > 0 && r.p.dot(vc) > 0.95;
      r.k = clamp(r.k + (ok ? rdt : -rdt) * 0.45, 0, 1);
      if (r.k <= 0 && !ok) {
        r.p = null;
        continue;
      }
      const Y = _luv.copy(directionDuSoleil).addScaledVector(r.p, 0.42).normalize(),
        B = _lw
          .copy(r.p)
          .multiplyScalar(Planete.rayonDuSol(r.p) + 0.02)
          .addScaledVector(Y, -0.35),
        X = _lx.copy(camera.position).sub(B).cross(Y).normalize();
      B.addScaledVector(X, r.x).addScaledVector(_wz2.copy(camera.position).sub(B).normalize(), 0.3);
      const h = 1.75,
        w = r.w,
        Z = _wz1.crossVectors(X, Y);
      _m5.makeBasis(X, Y, Z);
      _m5.elements[12] = B.x;
      _m5.elements[13] = B.y;
      _m5.elements[14] = B.z;
      _m5.scale(_wz2.set(w, h, 1));
      luRay.setMatrixAt(n, _m5);
      const v = r.k * Math.min(1.3, this.k) * (0.9 + 0.25 * Math.sin(now * 0.6 + r.ph)) * Math.sin(Math.PI * clamp(e / 0.36, 0, 1));
      luRay.setColorAt(n++, _lu1.setRGB(v, v * 0.78, v * 0.42));
      if (!performances.lowFx && Math.random() < rdt * 0.5 * r.k)
        lancerParticule(
          0,
          B.clone()
            .addScaledVector(Y, rnd(0.4, 1.1))
            .addScaledVector(X, rnd(-w, w) * 0.4),
          r.p,
          0.05,
          0.02,
          2.6,
          0.014,
          '#ffe9a8',
          0
        );
    }
    luRay.count = n;
    luRay.instanceMatrix.needsUpdate = true;
    if (luRay.instanceColor) luRay.instanceColor.needsUpdate = true;
  }

  dessiner(rdt, now) {
    const U = LUX.value;
    if (!enContemplation() || relief.play) {
      U.set(0, 0, 0, 0);
      if (this.cr) {
        for (const m of this.cr) m.visible = true;
        this.cr = null;
        LUP.value.y = 0;
      }
      return;
    }
    U.x += (this.k - U.x) * Math.min(1, rdt * 3);
    this.ph = (heureDuMonde / 90 / 8) * TAU;
    LUP.value.set(this.ph, Math.min(1, this.k));
    if (!this.cr) {
      this.cr = lune.children.filter(m => m.isMesh && m.material.side !== THREE.BackSide);
    }
    for (const m of this.cr) m.visible = false;
    U.y = 0.28 + 0.72 * (0.5 + 0.5 * Math.cos(this.ph)) + 0.5 * nuitToutPres.lu;
    U.z = orages.flash * (orages.flash > 0.55 ? 1 : 0.4);
    LUW.value.lerp(LUS[ecosysteme.si], Math.min(1, rdt * 0.3));
    _luv.copy(camera.position).normalize();
    const vc = contemplation.vc,
      ev = vc.dot(directionDuSoleil),
      pr = clamp((24 - positionDeVue.d) / 8, 0, 1);
    let e = _luv.dot(directionDuSoleil);
    e += (ev - e) * pr;
    /* le soleil est à l'écran, au-dessus de l'horizon : le ciel garde sa couleur de crépuscule */
    _lw.copy(sunBall.position).sub(camera.position).normalize();
    {
      const c = -_lw.dot(camera.position),
        rs = Math.sqrt(Math.max(0, camera.position.lengthSq() - c * c)),
        vu = (c < 0 || rs > R) && _lw.dot(camera.getWorldDirection(_wz1)) > 0.82;
      if (vu) e = Math.max(e, -0.02 * pr + -0.3 * (1 - pr));
    }
    this.e = !isFinite(this.e) || Math.abs(this.e - e) > 0.9 ? e : this.e + (e - this.e) * Math.min(1, rdt * 1.6);
    if (!isFinite(this.e)) this.e = ev || 0;
    e = this.e;
    /* les ombres des nuages et des orages */
    if ((this.t -= rdt) <= 0) {
      this.t = 0.12;
      const L = [];
      for (const s of averses) if (s.p && s.p.dot(vc) > 0.75) L.push([s.p, 0.17, 9]);
      for (const c of clouds) {
        const g = c.piv.children[0];
        if (!g || !c.piv.visible) continue;
        g.getWorldPosition(_lw);
        const r = _lw.length();
        _lw.multiplyScalar(1 / r);
        const el = _lw.dot(directionDuSoleil);
        if (el < 0.05) continue;
        _lx
          .copy(_lw)
          .multiplyScalar(r)
          .addScaledVector(directionDuSoleil, -Math.min(2.6, (r - R) / Math.max(0.3, el)))
          .normalize();
        const d = _lx.dot(vc);
        if (d > 0.7) L.push([_lx.clone(), 0.115, d]);
      }
      L.sort((a, b) => b[2] - a[2]);
      for (let i = 0; i < LUN; i++) {
        const v = LUO.value[i],
          q = L[i];
        if (q) v.set(q[0].x, q[0].y, q[0].z, q[1]);
        else v.w = 0;
      }
    }
    /* les lucioles éclairent vraiment */
    {
      let n = 0;
      if (ileVolcan.on && ev < 0.1 && ileVolcan.g > 0.1 && ileVolcan.c.dot(vc) > 0.8) {
        const b = (0.35 + 0.75 * ileVolcan.k + 0.06 * Math.sin(now * 3)) * this.k,
          r = R + 0.95 * ileVolcan.g;
        LUA.value[n].set(ileVolcan.c.x * r, ileVolcan.c.y * r, ileVolcan.c.z * r, 1.9);
        LUB.value[n++].set(1.7 * b, 0.62 * b, 0.14 * b);
      }
      if (feuEtRepousse.on && ev < 0.1)
        for (const t of feuEtRepousse.T) {
          if (n >= LUPN) break;
          if (!(t.br > 0 && t.br < 0.92)) continue;
          const q = fePo(t),
            r = Planete.rayonDuSol(q) + 0.3,
            b = (0.8 + 0.2 * Math.sin(now * 13 + t.ph)) * Math.sin(Math.PI * t.br) * this.k;
          LUA.value[n].set(q.x * r, q.y * r, q.z * r, 1.5);
          LUB.value[n++].set(1.6 * b, 0.75 * b, 0.2 * b);
        }
      if (contemplation.ff.length && ev < 0.1) {
        const L = contemplation.ff.filter(f => (f.fl || 0) * f.k > 0.12 && f.p.dot(vc) > 0.95).sort((a, b) => b.fl * b.k - a.fl * a.k);
        for (const f of L) {
          if (n >= LUPN) break;
          const r = Planete.rayonDuSol(f.p) + f.alt;
          LUA.value[n].set(f.p.x * r, f.p.y * r, f.p.z * r, 0.55);
          const b = Math.min(1, Math.pow(f.fl, 1.3)) * f.k * this.k;
          LUB.value[n++].set(1.25 * b, 1.1 * b, 0.32 * b);
        }
      }
      for (; n < LUPN; n++) LUA.value[n].w = 0;
    }
    /* les halos du soleil et de la lune */
    {
      const bas = clamp(1 - Math.abs(e) / 0.5, 0, 1);
      luHs.visible = this.k > 0.02;
      luHs.position.copy(sunBall.position);
      const s = 26 + 26 * bas;
      luHs.scale.set(s, s, 1);
      luHs.material.color.setRGB(1, 0.8 - 0.25 * bas, 0.5 - 0.25 * bas);
      luHs.material.opacity = Math.min(1, this.k) * (0.4 + 0.3 * bas);
      luHm.visible = this.k > 0.02;
      luHm.position.copy(lune.position);
      const m = 15 + 7 * U.y;
      luHm.scale.set(m, m, 1);
      luHm.material.opacity = Math.min(1, this.k) * 0.5 * U.y;
    }
    this.dessinerRayons(rdt, now, ev);
    /* le ciel : un dégradé continu, qui s'ouvre du côté du soleil */
    if ((this.tc -= rdt) <= 0) {
      this.tc = 0.2;
      const S = document.body.style,
        y = $('sky').style;
      if (this.k < 0.05) {
        if (this.ci) {
          S.background = '';
          y.opacity = '';
          this.ci = '';
        }
        return;
      }
      let i = 0;
      while (i < luCiel.length - 2 && e < luCiel[i + 1][0]) i++;
      const A = luCiel[i],
        B = luCiel[i + 1],
        f = clamp((A[0] - e) / (A[0] - B[0]), 0, 1),
        pl =
          contemplation.C && (contemplation.C.orage || contemplation.C.blizzard) ? 0.4 : contemplation.C && contemplation.C.rain ? 0.2 : 0;
      this.pl = (this.pl || 0) + (pl - (this.pl || 0)) * 0.08;
      for (let j = 1; j < 4; j++) {
        _lu1.copy(A[j]).lerp(B[j], f);
        couleursDuSoir.teinter(j - 1, _lu1, e, this.pl);
        const g = ((_lu1.r + _lu1.g + _lu1.b) / 3) * 0.82;
        _lu1.r += (g - _lu1.r) * this.pl;
        _lu1.g += (g - _lu1.g) * this.pl;
        _lu1.b += (g * 1.06 - _lu1.b) * this.pl;
        luTxt[j] = _lu1.getHexString();
      }
      _lw.copy(sunBall.position).project(camera);
      const fin = isFinite(_lw.x + _lw.y),
        dv = fin && _lx.copy(sunBall.position).sub(camera.position).dot(camera.getWorldDirection(_wz1)) > 0,
        w = clamp(1 - Math.abs(e) / 0.45, 0, 1) * (dv ? 1 : 0),
        X = 50 + (w && clamp(50 + _lw.x * 50, -15, 115) - 50) * w,
        Y = 42 + (w && clamp(50 - _lw.y * 50, -15, 115) - 42) * w;
      this.X = !isFinite(this.X) ? X : this.X + (X - this.X) * 0.25;
      this.Y = !isFinite(this.Y) ? Y : this.Y + (Y - this.Y) * 0.25;
      const s = `radial-gradient(circle at ${this.X.toFixed(1)}% ${this.Y.toFixed(1)}%,#${luTxt[1]} 0,#${luTxt[2]} 38%,#${luTxt[3]} 100%)`;
      if (s !== this.ci) {
        S.background = s;
        this.ci = s;
      }
      y.opacity = clamp((-0.02 - e) / 0.24, 0, 1).toFixed(2);
    }
  }

  choisir(v, sv) {
    this.k = clamp(v, 0, 1.5);
    $('czpLu').value = this.k * 100;
    if (sv) store.set('czLu', this.k);
  }
}
const ambianceLumineuse = new AmbianceLumineuse();

const _wz1 = new V3(),
  _wz2 = new V3();

const JDH = [0.06, 0.02, 0.2, 0.12, -0.03, 0.16];
function jdOuvre(f) {
  const nd = f.p.dot(directionDuSoleil),
    s = JDH[f.sp] || 0,
    k = clamp((nd - s + 0.07) / 0.14, 0, 1);
  if (f.b > 0.7 && k > 0.3 && k < 0.7 && f.p.dot(contemplation.vc) > 0.992) grandJardin.noterVu('horloge', f.p);
  return k;
}
/* les pâquerettes et les asters suivent le soleil */
const _jdM = new THREE.Matrix4(),
  _jdI = new THREE.Matrix4(),
  _jdL = new V3(),
  _jdY = new V3(0, 1, 0),
  _jdQ = new THREE.Quaternion();
function jdSoleil(f, rdt) {
  const suit = f.sp === 0 || f.sp === 5 || f.sp === 1;
  if (!suit) return _jdM.identity();
  _jdI.copy(_zM).invert();
  _jdL.copy(directionDuSoleil).transformDirection(_jdI);
  const nd = f.p.dot(directionDuSoleil),
    k = clamp((nd + 0.02) * 5, 0, 1);
  if (!f.so || !(Math.abs(f.so.y) <= 2)) f.so = new V3(0, 1, 0);
  _jdL.y = Math.max(0.35, _jdL.y);
  _jdL
    .normalize()
    .lerp(_jdY, 1 - 0.75 * k)
    .normalize();
  f.so.lerp(_jdL, Math.min(1, rdt * 0.8)).normalize();
  if (k > 0.8 && nd < 0.45 && f.b > 0.8 && f.o > 0.8 && f.p.dot(contemplation.vc) > 0.994) grandJardin.noterVu('tourne', f.p);
  return _jdM.makeRotationFromQuaternion(_jdQ.setFromUnitVectors(_jdY, f.so));
}
