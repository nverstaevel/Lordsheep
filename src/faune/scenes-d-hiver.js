class CielDeGrandeNuit {
  mes = 8;
  fleurs = SUR_TELEPHONE ? 26 : 46;
  col = 0.92;
  nne = 0.73;
  autre = 0.18;

  couleur(d, t) {
    const a = Math.atan2(d.z, d.x);
    return Math.acos(clamp(d.y, -1, 1)) - this.col - 0.07 * Math.sin(a * 3 + t * 0.25) - 0.03 * Math.sin(a * 8 - t * 0.6);
  }

  renard(f, dt) {
    if (f.st === 'plonge') {
      const u0 = f.pl;
      f.moving = 0;
      f.pl += dt / 3.8;
      if (f.pl < 0.16) {
        Animal.faireAvancer({ p: f.p, h: f.head }, 0.02, dt);
      }
      if (u0 < 0.16 && f.pl >= 0.16) {
        grandeNuitDHiver.tas.push({
          p: Sphere.decaler(f.p, 0, 0, new V3()).addScaledVector(f.head, 0.013).normalize(),
          h: f.head.clone(),
          t: 0
        });
        lancerGerbe(0, f.p, ['#ffffff', '#eaf4ff'], 14, 0.9, 1.5, 0.9, 0.06, 3);
        Sons.bruit('pouf', f.p);
      }
      if (u0 < 0.74 && f.pl >= 0.74) {
        lancerGerbe(0, f.p, ['#ffffff', '#eaf4ff'], 8, 0.6, 1.2, 0.8, 0.05, 3);
        if (Math.random() < (f.nne ? this.nne : this.autre)) {
          f.meal = 1;
          f.en = Math.min(1, (f.en ?? 0.5) + vegetationVivante.souris);
          grandeNuitDHiver.noter('mulote', f.p);
        } else grandeNuitDHiver.noter('muloterate', f.p);
      }
      if (f.pl >= 1) {
        f.pl = 0;
        f.st = f.meal ? 'eat' : 'sit';
        f.t = f.meal ? 7 : rnd(2, 4);
        f.meal = 0;
        f.cd = rnd(14, 26);
      }
      return true;
    }
    if (f.st === 'oreille') {
      f.moving = 0;
      gnNNE(f.p, _na);
      if (f.nne)
        f.head
          .lerp(_na, Math.min(1, dt * 1.6))
          .addScaledVector(f.p, -f.p.dot(f.head))
          .normalize();
      if ((f.t -= dt) <= 0) {
        f.st = 'plonge';
        f.pl = 0;
        f.nne = f.head.dot(gnNNE(f.p, _na)) > 0.8 ? 1 : 0;
      }
      return true;
    }
    if (
      ecosysteme.snow > 0.6 &&
      !f.mom &&
      ['sit', 'walk'].includes(f.st) &&
      !(f.cd > 0) &&
      f.p.dot(directionDuSoleil) < 0.25 &&
      !Planete.estPolaire(f.p) &&
      Math.random() < dt * 0.24
    ) {
      f.st = 'oreille';
      f.t = rnd(2.5, 4);
      f.nne = Math.random() < 0.65 ? 1 : 0;
      f.tg = null;
      Carnet.remarquer('oreille', f.p);
      return true;
    }
    return false;
  }
}
const cielDeGrandeNuit = new CielDeGrandeNuit();
const _na = new V3(),
  _nb = new V3(),
  _nc = new V3(),
  _nQ = new V3();

const gnFroid = () => ecosysteme.si === 3 && ecosysteme.f > 0.1,
  gnDodo = () => ecosysteme.si === 3 || (ecosysteme.si === 2 && ecosysteme.f > 0.84) || (ecosysteme.si === 0 && ecosysteme.f < 0.07);
/* --- l'aurore du nord : trois rideaux sur l'ovale auroral, et leur lumière sur la neige et sur la glace --- */

const czBor = (() => {
  const N = 420,
    K = 3,
    pos = [],
    idx = [];
  for (let k = 0; k < K; k++) for (let i = 0; i <= N; i++) for (let j = 0; j < 5; j++) pos.push((i / N) * TAU, j / 4, k);
  for (let k = 0; k < K; k++)
    for (let i = 0; i < N; i++)
      for (let j = 0; j < 4; j++) {
        const a = (k * (N + 1) + i) * 5 + j,
          b = a + 5;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { uAu: lumiereAurore, uSun: NIGHT_U },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      ...LUEUR,
      vertexShader: `uniform vec2 uAu; uniform vec3 uSun; varying float vA, vJ, vN, vK, vD; void main() { float a = position.x, t = uAu.y, k = position.z; vA = a; vJ = position.y; vK = k;
      float c = ${cielDeGrandeNuit.col.toFixed(2)} + .07 * sin(a * 3. + t * .25) + .03 * sin(a * 8. - t * .6) + (k - 1.) * .085 + .02 * k * sin(a * 5. - t * .3); c += .011 * sin(a * 34. + t * .8 + k) + .006 * sin(a * 71. - t * 1.1); vec3 d = vec3(sin(c) * cos(a), cos(c), sin(c) * sin(a)); vN = smoothstep(.02, -.3, dot(d, uSun));
      vec3 wp = d * (${(R * 1.13).toFixed(2)} + .5 * k + position.y * (2.3 + .9 * sin(a * 4. + t * .4 + k * 2.))); vD = smoothstep(7., 15., distance(wp, cameraPosition)) * mix(.3, 1., smoothstep(.12, -.12, dot(normalize(cameraPosition), uSun))); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }`,
      fragmentShader: `uniform vec2 uAu; varying float vA, vJ, vN, vK, vD; void main() { float t = uAu.y, s = sin(vA * 23. + t * .7 + vK) * 3.; float r = .5 + .3 * sin(vA * 130. + s + t * .9) + .2 * sin(vA * 211. - s * 1.7 - t * 1.4); float o = .35 + .65 * pow(.5 + .5 * sin(vA * 5. + t * .5 + vK * 2.1), 2.);
      float v = smoothstep(0., .1, vJ) * pow(1. - vJ, 1.35); vec3 c = mix(vec3(.12, 1., .5), vec3(.5, .22, 1.), smoothstep(.15, .85, vJ + .15 * r)); c = mix(vec3(.9, .3, .7), c, smoothstep(.02, .16, vJ)); gl_FragColor = vec4(c, clamp(v * (.3 + .9 * r) * o * vN * vD * uAu.x * (vK == 1. ? .95 : .55), 0., 1.)); }`
    })
  );
  m.frustumCulled = false;
  m.visible = false;
  m.renderOrder = 3;
  scene.add(m);
  return m;
})();

/* --- les terriers : qui dort là-dessous ? --- */
const GND = {
  marmotte: { r: 0.46, d: 0.3, t: 'Les marmottes dorment en boule : cinq battements de cœur par minute', bpm: 5 },
  ours: { r: 0.74, d: 0.5, t: 'L’ours dort dans sa tanière. Il ne mangera rien avant le printemps', bpm: 9 },
  blaireau: { r: 0.38, d: 0.26, t: 'Le blaireau dort sur son foin, au fond du terrier', bpm: 30 },
  herisson: { r: 0.24, d: 0.16, t: 'Le hérisson hiberne sous les feuilles. Il respire à peine', bpm: 18 }
};

/* combien de dormeurs, et chez qui */
function gnQui(D) {
  if (D.k === 'marmotte')
    return alliances.M && (ecosysteme.si === 3 || ecosysteme.snow > 0.5) ? alliances.M.S.filter(m => m.st === 'in').length : 0;
  if (D.k === 'blaireau') return alliances.B && alliances.B.st === 'in' && (ecosysteme.si === 3 || ecosysteme.snow > 0.5) ? 1 : 0;
  if (D.k === 'ours') return betes.bears.filter(b => b.tan).length;
  return D.o.tan ? 1 : 0;
}
/* la coupe : une cuvette de terre, couche par couche, dont le bord épouse le terrain */
const gnBol = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })),
  gnBord = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: ENCRE, side: THREE.DoubleSide }));
for (const m of [gnBol, gnBord]) {
  m.visible = false;
  m.frustumCulled = false;
  scene.add(m);
}
const GNS = 48,
  gnPt = (D, rr, b, r, out) => {
    Sphere.decaler(D.p, Math.asin(Math.min(0.9, rr / r)), b, out);
    return out.multiplyScalar(r);
  };
function gnBatir(D) {
  const pos = [],
    col = [],
    idx = [],
    c = new THREE.Color(),
    g0 = Planete.rayonDuSol(D.p),
    sol = (D.sol = g0 - D.d),
    prof = [
      [1.025, 0],
      [1.005, 0.05],
      [0.985, 0.14],
      [0.97, 0.3],
      [0.955, 0.5],
      [0.93, 0.72],
      [0.84, 0.92],
      [0.6, 1],
      [0.3, 1.02],
      [0, 1.02]
    ],
    bh = D.h;
  for (let i = 0; i <= GNS; i++) {
    const b = ((i % GNS) * TAU) / GNS;
    Sphere.decaler(D.p, (D.r * 1.02) / R, b, _na);
    const top = Planete.rayonDuSol(_na) - 0.003,
      ent = Math.max(0, _nb.copy(_na).sub(D.p).normalize().dot(bh));
    prof.forEach(([k, z], j) => {
      const bruit = Math.sin(i * 5.1 + j * 7.7) * 0.5 + Math.sin(i * 2.3 - j * 3.1) * 0.5,
        e = Math.min(1, z),
        y = top + (sol - top) * e;
      gnPt(D, D.r * k * (j > 1 && j < 7 ? 1 + 0.018 * bruit : 1), b, y, _nc);
      pos.push(_nc.x, _nc.y, _nc.z);
      c.set(j < 2 ? '#f4f8ff' : j < 3 ? '#4e3a28' : j < 4 ? '#6d4e33' : j < 6 ? '#8f6a45' : j < 7 ? '#a57c50' : '#d8b468');
      c.multiplyScalar(1 + 0.1 * bruit - (j > 2 && j < 7 ? 0.1 : 0));
      if (j > 2 && j < 6 && Math.sin(i * 12.9 + j * 78.2) > 0.82) c.set('#b9a88f');
      if (j > 2 && j < 7 && ent > 0.95) c.set('#1d140d');
      if (j >= 7) c.multiplyScalar(0.78 + 0.22 * (1 - k));
      col.push(c.r, c.g, c.b);
    });
  }
  const n = prof.length;
  for (let i = 0; i < GNS; i++)
    for (let j = 0; j < n - 1; j++) {
      const a = i * n + j,
        b = a + n;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  gnBol.geometry.dispose();
  gnBol.geometry = g;
  const P = [],
    I = [];
  for (let i = 0; i <= GNS; i++) {
    const b = ((i % GNS) * TAU) / GNS;
    for (const k of [0.985, 1.035]) {
      Sphere.decaler(D.p, (D.r * k) / R, b, _na);
      gnPt(D, D.r * k, b, Planete.rayonDuSol(_na) + 0.006, _nc);
      P.push(_nc.x, _nc.y, _nc.z);
    }
    if (i < GNS) {
      const a = i * 2;
      I.push(a, a + 2, a + 1, a + 2, a + 3, a + 1);
    }
  }
  const e = new THREE.BufferGeometry();
  e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  e.setIndex(I);
  gnBord.geometry.dispose();
  gnBord.geometry = e;
}
/* un dormeur roulé en boule : le nez dans le ventre, la queue par-dessus */
function gnBoule(o) {
  const L = [],
    N = 9;
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1),
      a = -2.5 + u * 3.9,
      e = 0.2 + 0.15 * Math.sin(Math.PI * Math.min(1, u * 1.15));
    L.push([Forme.sphere(e, 11, 8), o.c, Forme.placeSimple(Math.cos(a) * 0.3, e * 0.86, Math.sin(a) * 0.3)]);
  }
  L.push([Forme.sphere(0.3, 10, 7), o.v || o.c, Forme.placeSimple(0, 0.2, 0, 1, 0.8, 1)]);
  const a = 1.75,
    hx = Math.cos(a) * 0.33,
    hz = Math.sin(a) * 0.33;
  L.push(
    [Forme.sphere(0.17, 11, 9), o.t || o.c, Forme.placeSimple(hx - 0.06, 0.2, hz - 0.02, 1.05, 0.9, 1)],
    [Forme.sphere(0.09, 9, 7), o.m || o.c, matriceTournee(hx - 0.2, 0.15, hz - 0.09, 0.8, 0.75, 1.25, 0, -2.1)],
    [Forme.sphere(0.028, 6, 5), '#15100c', Forme.placeSimple(hx - 0.3, 0.165, hz - 0.14)]
  );
  for (const s of [1, -1])
    L.push([
      Forme.sphere(0.055, 7, 6),
      o.e || o.c,
      Forme.placeSimple(hx + 0.03 + (s > 0 ? 0.06 : -0.05), 0.335, hz + s * 0.085, 0.8, 1, 0.8)
    ]);
  L.push(
    [Forme.boite(0.05, 0.012, 0.016), '#1b1410', matriceTournee(hx - 0.145, 0.25, hz + 0.055, 1, 1, 1, 0, 0.5)],
    [Forme.boite(0.05, 0.012, 0.016), '#1b1410', matriceTournee(hx - 0.1, 0.27, hz - 0.12, 1, 1, 1, 0, 0.5)]
  );
  if (o.q)
    for (let i = 0; i < 5; i++) {
      const b = 3.5 - i * 0.33;
      L.push([
        Forme.sphere(0.085 - i * 0.008, 7, 6),
        o.q,
        Forme.placeSimple(Math.cos(b) * (0.44 - i * 0.02), 0.09, Math.sin(b) * (0.44 - i * 0.02))
      ]);
    }
  if (o.x) L.push(...o.x(hx, hz));
  const g = Forme.assembler(L),
    P = g.attributes.normal,
    C = g.attributes.color;
  for (let i = 0; i < C.count; i++) {
    const k = 0.66 + 0.34 * clamp(P.getY(i) * 0.75 + P.getX(i) * 0.2 + 0.45, 0, 1);
    C.setXYZ(i, C.getX(i) * k, C.getY(i) * k, C.getZ(i) * k);
  }
  return g;
}
const gnDor = (g, n, th) => {
  const m = Forme.enNombre(g, n, new THREE.MeshBasicMaterial({ vertexColors: true })),
    h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(th), n);
  h.instanceMatrix = m.instanceMatrix;
  h.frustumCulled = false;
  h.count = 0;
  scene.add(h);
  hulls.push([m, h]);
  Z2M.push(m);
  return m;
};
const gnDM = {
  marmotte: gnDor(gnBoule({ c: '#b5834f', v: '#dcb47e', m: '#e6d3b0', e: '#5a3f2a', q: '#6d4c33' }), 8, 0.03),
  ours: gnDor(gnBoule({ c: '#8a5a35', v: '#6f4628', m: '#d9ac7a', e: '#6a4327' }), 2, 0.028),
  blaireau: gnDor(
    gnBoule({
      c: '#a0a2a8',
      v: '#33343a',
      t: '#f4f1e8',
      m: '#f4f1e8',
      e: '#f4f1e8',
      q: '#cfd1d6',
      x: (x, z) => [
        [Forme.boite(0.2, 0.03, 0.05), '#232428', matriceTournee(x - 0.1, 0.335, z + 0.035, 1, 1, 1, 0, 0.5)],
        [Forme.boite(0.2, 0.03, 0.05), '#232428', matriceTournee(x - 0.05, 0.335, z - 0.1, 1, 1, 1, 0, 0.5)]
      ]
    }),
    1,
    0.03
  ),
  herisson: gnDor(
    gnBoule({
      c: '#8b6a48',
      v: '#dcc19a',
      t: '#dcc19a',
      m: '#e8d2ae',
      e: '#b98f62',
      x: () =>
        Array.from({ length: 46 }, (_, i) => {
          const a = -2.7 + ((i * 0.618) % 1) * 3.7,
            f = ((i * 0.37) % 1) * 1.5 + 0.1,
            e = 0.33;
          return [
            Forme.cone(0.022, 0.13, 4),
            i % 3 ? '#5f4630' : '#c9a878',
            new THREE.Matrix4()
              .makeTranslation(Math.cos(a) * 0.3, 0.24, Math.sin(a) * 0.3)
              .multiply(new THREE.Matrix4().makeRotationY(-a))
              .multiply(new THREE.Matrix4().makeRotationZ(-1.57 + f))
              .multiply(new THREE.Matrix4().makeTranslation(0, e, 0))
          ];
        })
    }),
    1,
    0.02
  )
};
const gnTaille = { marmotte: 0.27, ours: 0.82, blaireau: 0.4, herisson: 0.24 };
const gnPai = Forme.enNombreAvecContour(Forme.assembler([[Forme.boite(0.1, 0.006, 0.007), '#ffffff', Forme.placeSimple(0, 0, 0)]]), 64, 0),
  gnTan = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.3, 14, 8), '#f2f7ff', Forme.placeSimple(0, -0.05, 0, 1.15, 0.72, 1)],
      [Forme.sphere(0.2, 10, 7), '#8a6a4a', Forme.placeSimple(0, -0.03, 0.13, 1.05, 0.85, 0.9)],
      [Forme.sphere(0.135, 10, 8), '#1c130c', Forme.placeSimple(0, 0.015, 0.215, 1.05, 0.95, 0.85)],
      [Forme.sphere(0.05, 6, 5), '#9a9388', Forme.placeSimple(0.2, 0.01, 0.2)],
      [Forme.sphere(0.035, 6, 5), '#b0a898', Forme.placeSimple(-0.2, 0.01, 0.21)]
    ]),
    2,
    0.014
  );
const gnFeu = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.17, 10, 7), '#8a5a30', Forme.placeSimple(0, -0.03, 0, 1, 0.62, 1)],
    ...Array.from({ length: 34 }, (_, i) => {
      const a = i * 2.4,
        r = 0.05 + 0.145 * Math.sqrt(i / 34),
        y = 0.085 * Math.cos((r / 0.2) * 1.45);
      return [
        Forme.cylindre(0.034, 0.034, 0.006, 6),
        ['#c9762e', '#a8552a', '#d9a04a', '#7d4a2a'][i % 4],
        matriceTournee(Math.cos(a) * r, y, Math.sin(a) * r, 1, 1, 0.72, 0.3 + r * 3 * Math.sin(a), a)
      ];
    })
  ]),
  4,
  0.01
);
const gnTasM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.17, 14, 8), '#ffffff', Forme.placeSimple(0, -0.05, 0, 1, 0.62, 1)],
      [Forme.sphere(0.05, 7, 5), '#ffffff', Forme.placeSimple(0.15, 0, 0.05)],
      [Forme.sphere(0.04, 7, 5), '#eaf3ff', Forme.placeSimple(-0.13, 0, 0.1)],
      [Forme.sphere(0.045, 7, 5), '#ffffff', Forme.placeSimple(-0.03, 0, -0.16)]
    ]),
    5,
    0.01
  ),
  gnCapM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.1, 10, 7), '#ffffff', Forme.placeSimple(0, 0, 0, 0.95, 0.34, 1.5)],
      [Forme.sphere(0.05, 8, 5), '#f2f8ff', Forme.placeSimple(0.02, 0.022, 0.06, 1, 0.5, 1.2)]
    ]),
    26,
    0.005
  );

const _nM = new THREE.Matrix4(),
  _nT = new THREE.Matrix4();
function gnNeige(dt) {
  const s = ecosysteme.si === 3 && ecosysteme.snow > 0.5;
  for (const L of [contemplation.walkers, betes.wolves])
    for (const e of L) {
      if (e.kind && e.kind !== 'deer') continue;
      const dort = s && !e.moving && (e.kind ? e.st === 'rest' : betes.pack && betes.pack.st === 'rest' && !e.pj);
      if (dort) e.nb = Math.min(1, (e.nb || 0) + dt / 22);
      else if (e.nb > 0) {
        if (e.nb > 0.4) {
          lancerGerbe(0, e.p, ['#ffffff', '#eaf4ff'], 7, 0.7, 0.9, 0.8, 0.05, 3);
          grandeNuitDHiver.noter('ebroue', e.p);
          neigeEtBetes.giter(e);
        }
        e.nb = 0;
      }
    }
}

/* --- les biches en cercle, serrées, les têtes dehors, le faon au milieu --- */

/* --- le renard dans la neige : il écoute, s'oriente au nord-nord-est, et plonge ---
   Červený et ses collègues (2011) : 73 % de réussite dans cette direction, 18 % ailleurs. Un compas dans la tête, peut-être. */
const gnNNE = (p, out) => {
  out.set(0, 1, 0).addScaledVector(p, -p.y).normalize();
  _nc.crossVectors(out, p);
  return out.multiplyScalar(0.94).addScaledVector(_nc, 0.34).normalize();
};

/* --- les mésanges à longue queue : une ficelle de plumes le jour, une boule sur la branche la nuit --- */
const gnMeM = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 10, 8), '#f3e6e2', Forme.placeSimple(0, 0.034, 0)],
      [Forme.sphere(0.026, 9, 7), '#d9a59c', Forme.placeSimple(0, 0.038, -0.012, 1, 0.9, 1)],
      [Forme.sphere(0.022, 9, 7), '#ffffff', Forme.placeSimple(0, 0.062, 0.012)],
      [Forme.boite(0.008, 0.006, 0.034), '#2a2628', Forme.placeSimple(0.013, 0.079, 0.004)],
      [Forme.boite(0.008, 0.006, 0.034), '#2a2628', Forme.placeSimple(-0.013, 0.079, 0.004)],
      [Forme.cone(0.004, 0.009, 4), '#2a2628', Forme.placeSimple(0, 0.06, 0.036, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0034, 5, 4), '#111111', Forme.placeSimple(0.012, 0.066, 0.029)],
      [Forme.sphere(0.0034, 5, 4), '#111111', Forme.placeSimple(-0.012, 0.066, 0.029)],
      [Forme.boite(0.009, 0.004, 0.075), '#2a2628', Forme.placeSimple(0, 0.03, -0.062, 1, 1, 1, -0.25)],
      [Forme.boite(0.016, 0.003, 0.05), '#ffffff', Forme.placeSimple(0, 0.027, -0.05, 1, 1, 1, -0.25)]
    ]),
    cielDeGrandeNuit.mes,
    0.005
  ),
  gnMeL = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.boite(0.034, 0.004, 0.024), '#4a4044', Forme.placeSimple(0.03, 0, 0)]]),
    cielDeGrandeNuit.mes,
    0.003
  ),
  gnMeR = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.boite(0.034, 0.004, 0.024), '#4a4044', Forme.placeSimple(-0.03, 0, 0)]]),
    cielDeGrandeNuit.mes,
    0.003
  ),
  gnBrM = Forme.enNombreAvecContour(
    Forme.assembler([[Forme.cylindre(0.008, 0.015, 1, 6), '#7a5030', matriceTournee(0, 0, 0.5, 1, 1, 1, Math.PI / 2, 0)]]),
    1,
    0.006
  );
const gnBonA = t => !t.dead && !t.sap && t.amt >= 1.2 && !Planete.estPolaire(t.p) && !Planete.estDesert(t.p);
function gnPlace(T, b, out) {
  const t = T.tr;
  if (T.nuit) {
    const s = T.B.indexOf(b);
    out
      .copy(t.p)
      .addScaledVector(T.ax, (0.34 * Dessin.hauteurDuTronc(t) + 0.06 + s * 0.056) / R)
      .normalize();
    return Planete.rayonDuSol(t.p) + 0.5 * Dessin.hauteurDuTronc(t) + 0.008;
  }
  Sphere.decaler(t.p, (0.2 * Dessin.hauteurDuTronc(t)) / R, b.a, out);
  return Planete.rayonDuSol(t.p) + Dessin.cime(t) * b.v;
}

function gnVole(G, b, w = 0) {
  b.p0.copy(b.p);
  b.y0 = b.y;
  b.y1 = gnPlace(G, b, b.p1);
  b.w = w;
  b.k = 0;
  b.d = clamp(Sphere.distance(b.p0, b.p1) / 0.075, 0.3, 3.2);
}

function plAxeLibre(t) {
  let b = null,
    bs = -9;
  for (let i = 0; i < 10; i++) {
    const a = Sphere.capAuHasard(t.p);
    let m = 0.3;
    _nQ.copy(t.p).addScaledVector(a, 0.06).normalize();
    for (const o of arbres) if (o !== t && !o.dead) m = Math.min(m, o.p.distanceTo(_nQ));
    if (m > bs) {
      bs = m;
      b = a;
    }
  }
  return b;
}
/* --- le dégel : les gouttes, la neige qui glisse des branches, les perce-neige --- */
const gnPnM = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0035, 0.0045, 0.075, 5), '#5f9a4a', matriceTournee(0, 0.0375, 0, 1, 1, 1, 0.12, 0)],
    [Forme.boite(0.007, 0.06, 0.004), '#6fae58', matriceTournee(0.013, 0.03, 0, 1, 1, 1, 0.1, 0.6)],
    [Forme.boite(0.007, 0.052, 0.004), '#6fae58', matriceTournee(-0.012, 0.026, 0.004, 1, 1, 1, -0.2, -0.5)],
    [Forme.cylindre(0.002, 0.002, 0.02, 4), '#5f9a4a', matriceTournee(0, 0.077, 0.01, 1, 1, 1, 1.2, 0)],
    [Forme.sphere(0.0065, 6, 5), '#7fb562', Forme.placeSimple(0, 0.073, 0.019)],
    ...[0, 1, 2].map(i => [
      Forme.sphere(0.0085, 6, 5),
      '#ffffff',
      matriceTournee(Math.cos(i * 2.09) * 0.006, 0.06, 0.019 + Math.sin(i * 2.09) * 0.006, 0.8, 1.75, 0.8, 0, 0)
    ])
  ]),
  cielDeGrandeNuit.fleurs * 3,
  0.003
);

function gnGout(q, y) {
  lancerParticule(0, _nb.copy(q).multiplyScalar(y), q, 0.02, 0, 0.9, 0.035, '#9fd8ff', 3.4);
}
/* --- la boucle --- */
function remiseAZeroDeLHiver() {
  grandeNuitDHiver.on = 0;
  grandeNuitDHiver.st = {};
  grandeNuitDHiver.D = [];
  grandeNuitDHiver.o = null;
  grandeNuitDHiver.k = 0;
  grandeNuitDHiver.au = 0;
  grandeNuitDHiver.tas = [];
  grandeNuitDHiver.ch = -1;
  TRU.value.set(0, 0, 0, 0);
  for (const m of [gnBol, gnBord]) m.visible = false;
  for (const m of [gnPai, gnTan, gnFeu, gnTasM, gnCapM, gnMeM, gnMeL, gnMeR, gnBrM, gnPnM, ...Object.values(gnDM)]) m.count = 0;
  if (alliances.M && alliances.M.T.length) grandeNuitDHiver.creuser('marmotte', alliances.M.T[0].p, 0.062, 0.12);
  if (alliances.B) grandeNuitDHiver.creuser('blaireau', alliances.B.home, 0.05, 0.13);
  const b = betes.bears.find(b => !b.mere);
  if (b) grandeNuitDHiver.creuser('ours', b.hc, 0, 0.24);
  for (const g of betes.hogs) grandeNuitDHiver.creuser('herisson', g.home, 0, 0.08, g);
  grandeNuitDHiver.recommencerMesures();
  grandeNuitDHiver.fleurs();
  grandeNuitDHiver.on = 1;
}
function vieDeLHiver(dt) {
  if (!grandeNuitDHiver.on || relief.play) return;
  grandeNuitDHiver.mesurer(dt);
  grandeNuitDHiver.degeler(dt);
  gnNeige(dt);
  for (const t of grandeNuitDHiver.tas) t.t += dt;
  if (grandeNuitDHiver.tas.length && grandeNuitDHiver.tas[0].t > 40) grandeNuitDHiver.tas.shift();
  if (grandeNuitDHiver.auroreIci(contemplation.vc) > 0.3) {
    if ((grandeNuitDHiver.bt = (grandeNuitDHiver.bt || 0) + dt) > 4 && !grandeNuitDHiver.bv) {
      grandeNuitDHiver.bv = 1;
      grandeNuitDHiver.noter('boreale', contemplation.vc);
    }
  } else {
    grandeNuitDHiver.bt = 0;
    grandeNuitDHiver.bv = 0;
  }
  if (
    ecosysteme.freeze > 0.8 &&
    Horloge.faitNuit(contemplation.vc) &&
    (grandeNuitDHiver.ct = (grandeNuitDHiver.ct ?? rnd(8, 20)) - dt) <= 0
  ) {
    grandeNuitDHiver.ct = rnd(22, 50);
    const q = Sphere.autourDe(contemplation.vc, 0.35, q => Planete.estGelee(q), 20);
    if (q) {
      Sons.bruit('glacechante', q);
      grandeNuitDHiver.noter('glacechante', q);
    }
  }
  if (grandeNuitDHiver.o && grandeNuitDHiver.k > 0) {
    const D = grandeNuitDHiver.o,
      m = (D.r + 0.16) / R;
    for (const L of [
      betes.foxes,
      betes.flock,
      betes.wolves,
      contemplation.walkers,
      betes.hogs,
      betesDesPays.boars,
      betesDesPays.kids,
      lapins
    ])
      for (const e of L) {
        if (e.tan) continue;
        const d = Sphere.distance(e.p, D.p);
        if (d < m) {
          _na.copy(e.p).sub(D.p);
          if (_na.lengthSq() < 1e-9) _na.copy(D.h);
          e.p.addScaledVector(_na.normalize(), dt * 0.035).normalize();
        }
      }
  }
  const D = grandeNuitDHiver.o;
  if (D && grandeNuitDHiver.k > 0.9) {
    D.vu += dt;
    if (D.vu > 1.2 && !D.dit) {
      D.dit = 1;
      grandeNuitDHiver.noter('terrier' + D.k, D.p);
    }
    if ((grandeNuitDHiver.coeur -= dt) <= 0) {
      grandeNuitDHiver.coeur = Math.min(8, 60 / GND[D.k].bpm);
      grandeNuitDHiver.ct0 = 1;
      Sons.bruit('coeur', D.p);
    }
  } else if (D) D.vu = 0;
}

const _nC = new THREE.Color();
/* --- où la balade s'arrête, ce qu'on lit, et le bouton du menu --- */

function gnVoir() {
  const L = grandeNuitDHiver.ouvrables();
  if (L.length) {
    grandeNuitDHiver.ch = (grandeNuitDHiver.ch + 1) % L.length;
    const D = L[grandeNuitDHiver.ch];
    Regard.suivre({ k: 'terrier', p: D.p, o: D, t: GND[D.k].t });
    confortDeVue.zd = 15.1;
    return;
  }
  contemplation.noteQ.unshift(
    ecosysteme.si === 3 ? 'L’hiver commence. Chacun rejoint son terrier' : 'Personne ne dort encore. Revenez en hiver'
  );
}
