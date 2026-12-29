const _air = new V3();
/* en vol, on survole les crêtes au lieu d'épouser la falaise */
const czAir = p => {
  let h = Math.max(Planete.altitude(p), 0);
  if (!relief.on) return R * (1 + h);
  let m = h;
  for (let k = 0; k < 4; k++) {
    _air.copy(p);
    if (k < 2) _air.x += k ? 0.07 : -0.07;
    else _air.z += k > 2 ? 0.07 : -0.07;
    m += Math.max(0, Planete.altitude(_air.normalize()));
  }
  return R * (1 + Math.max(h, m / 5));
};
const _zM = new THREE.Matrix4(),
  _zR = new THREE.Matrix4(),
  _zW = new THREE.Matrix4(),
  _zE = new THREE.Euler(),
  _zx = new V3(),
  _zy = new V3(),
  _zz = new V3(),
  _zp = new V3(),
  _zS = new V3(),
  _zt = new V3(),
  _zb = new V3(),
  _zh = new V3(),
  _zc = new THREE.Color();
/* le corps suit le cap à une vitesse de bête : un demi-tour prend une demi-seconde, il ne saute plus d'une image à l'autre */
let czIm = 0,
  czImDt = 0;
const TOUR = 7,
  _tr = new V3();

let _tilt = 0;

/* --- Modèles --- */
const czBirdGeo = Forme.assembler([
  [Forme.sphere(0.05, 8, 6), '#ffffff', Forme.placeSimple(0, 0, 0, 0.8, 0.7, 1.7)],
  [Forme.sphere(0.036, 8, 6), '#ffffff', Forme.placeSimple(0, 0.02, 0.08)],
  [Forme.cone(0.012, 0.04, 5), '#f2a922', Forme.placeSimple(0, 0.018, 0.125, 1, 1, 1, Math.PI / 2)],
  [Forme.boite(0.05, 0.008, 0.07), '#ffffff', Forme.placeSimple(0, 0, -0.1)],
  [Forme.sphere(0.009, 5, 4), '#111111', Forme.placeSimple(0.024, 0.03, 0.1)],
  [Forme.sphere(0.009, 5, 4), '#111111', Forme.placeSimple(-0.024, 0.03, 0.1)]
]);
const czFishGeo = Forme.assembler([
  [Forme.sphere(0.05, 8, 6), '#ffffff', Forme.placeSimple(0, 0, 0, 0.45, 0.6, 1.25)],
  [Forme.cone(0.035, 0.06, 4), '#ffffff', Forme.placeSimple(0, 0, -0.085, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.008, 5, 4), '#111111', Forme.placeSimple(0.018, 0.01, 0.04)],
  [Forme.sphere(0.008, 5, 4), '#111111', Forme.placeSimple(-0.018, 0.01, 0.04)]
]);
const WHC = '#4d6680';
const czWhaleGeo = Forme.assembler([
  [Forme.sphere(0.5, 16, 12), WHC, Forme.placeSimple(0, 0, 0.08, 0.98, 0.64, 1.75)],
  [Forme.sphere(0.42, 14, 10), '#c9d6df', Forme.placeSimple(0, -0.13, 0.2, 0.9, 0.44, 1.7)],
  [Forme.cone(0.3, 0.95, 10), WHC, Forme.placeSimple(0, 0.02, -0.78, 1, 1, 0.62, -Math.PI / 2)],
  ...[1, -1].map(k => [Forme.sphere(0.26, 10, 6), WHC, Forme.placeSimple(k * 0.25, 0.03, -1.27, 1.12, 0.13, 0.5, 0, k * 0.5)]),
  ...[1, -1].map(k => [Forme.sphere(0.24, 9, 6), WHC, Forme.placeSimple(k * 0.56, -0.15, 0.3, 1.25, 0.13, 0.46, 0, k * 0.5)]),
  [Forme.cone(0.07, 0.15, 5), WHC, Forme.placeSimple(0, 0.3, -0.38, 0.5, 1, 1.5, -0.5)],
  ...[-0.16, -0.055, 0.055, 0.16].map(x => [
    Forme.boite(0.012, 0.012, 0.62),
    '#9fb2bf',
    Forme.placeSimple(x, -0.305 + Math.abs(x) * 0.16, 0.46)
  ]),
  [Forme.sphere(0.05, 6, 5), '#111111', Forme.placeSimple(0.385, 0.02, 0.56)],
  [Forme.sphere(0.05, 6, 5), '#111111', Forme.placeSimple(-0.385, 0.02, 0.56)]
]);
const DEC = '#b07a45',
  DEB = '#f3e4cc',
  DED = '#5a3a20';
const czDeerGeo = Forme.assembler([
  [Forme.sphere(0.13, 10, 8), DEC, Forme.placeSimple(0, 0.36, 0, 0.85, 0.8, 1.6)],
  [Forme.sphere(0.08, 8, 6), DEB, Forme.placeSimple(0, 0.33, -0.17, 0.8, 0.7, 0.5)],
  [Forme.cylindre(0.035, 0.05, 0.24, 6), DEC, Forme.placeSimple(0, 0.5, 0.17, 1, 1, 1, 0.55)],
  [Forme.sphere(0.06, 8, 6), DEC, Forme.placeSimple(0, 0.61, 0.25, 0.8, 0.85, 1.35)],
  [Forme.sphere(0.018, 5, 4), '#222222', Forme.placeSimple(0, 0.6, 0.33)],
  [Forme.cone(0.025, 0.07, 5), DEC, Forme.placeSimple(0.045, 0.68, 0.22)],
  [Forme.cone(0.025, 0.07, 5), DEC, Forme.placeSimple(-0.045, 0.68, 0.22)],
  [Forme.sphere(0.012, 5, 4), '#111111', Forme.placeSimple(0.038, 0.63, 0.29)],
  [Forme.sphere(0.012, 5, 4), '#111111', Forme.placeSimple(-0.038, 0.63, 0.29)],
  [Forme.sphere(0.025, 5, 4), DEB, Forme.placeSimple(0, 0.42, -0.23)],
  [Forme.cylindre(0.018, 0.013, 0.3, 5), DED, Forme.placeSimple(0.06, 0.15, 0.13)],
  [Forme.cylindre(0.018, 0.013, 0.3, 5), DED, Forme.placeSimple(-0.06, 0.15, 0.13)],
  [Forme.cylindre(0.018, 0.013, 0.3, 5), DED, Forme.placeSimple(0.06, 0.15, -0.13)],
  [Forme.cylindre(0.018, 0.013, 0.3, 5), DED, Forme.placeSimple(-0.06, 0.15, -0.13)]
]);
const ANT = '#efe1bf';
const czAntGeo = Forme.assembler([
  [Forme.cylindre(0.009, 0.009, 0.16, 4), ANT, Forme.placeSimple(0.05, 0.74, 0.2, 1, 1, 1, -0.35)],
  [Forme.cylindre(0.009, 0.009, 0.16, 4), ANT, Forme.placeSimple(-0.05, 0.74, 0.2, 1, 1, 1, -0.35)],
  [Forme.cylindre(0.007, 0.007, 0.07, 4), ANT, Forme.placeSimple(0.05, 0.76, 0.26, 1, 1, 1, 0.6)],
  [Forme.cylindre(0.007, 0.007, 0.07, 4), ANT, Forme.placeSimple(-0.05, 0.76, 0.26, 1, 1, 1, 0.6)],
  [Forme.cylindre(0.007, 0.007, 0.07, 4), ANT, Forme.placeSimple(0.05, 0.81, 0.16, 1, 1, 1, -0.9)],
  [Forme.cylindre(0.007, 0.007, 0.07, 4), ANT, Forme.placeSimple(-0.05, 0.81, 0.16, 1, 1, 1, -0.9)]
]);
const CAM = '#d9a95f';
const CAMD = '#c4904c',
  CAML = '#ecc98f',
  CAMK = '#8a6232';
/* le dromadaire : une bosse, un long cou en S, des genoux calleux, de larges pieds ; les pattes sont à part pour l'amble */
const czCamelGeo = Forme.assembler([
  [Forme.sphere(0.15, 12, 9), CAM, Forme.placeSimple(0, 0.5, 0, 0.82, 0.72, 1.55)],
  [Forme.sphere(0.13, 10, 8), CAML, Forme.placeSimple(0, 0.45, 0.01, 0.74, 0.5, 1.35)],
  [Forme.sphere(0.12, 12, 9), CAM, Forme.placeSimple(0, 0.63, -0.03, 0.95, 1.05, 1.25)],
  [Forme.sphere(0.07, 10, 8), CAMD, Forme.placeSimple(0, 0.73, -0.03, 1, 0.7, 1.3)],
  [Forme.sphere(0.075, 8, 6), CAM, Forme.placeSimple(0, 0.5, 0.19, 1, 1, 1.1)],
  [Forme.cylindre(0.044, 0.062, 0.22, 8), CAM, Forme.placeSimple(0, 0.52, 0.29, 1, 1, 1, 1.15)],
  [Forme.cylindre(0.034, 0.044, 0.26, 8), CAM, Forme.placeSimple(0, 0.66, 0.4, 1, 1, 1, -0.25)],
  [Forme.sphere(0.047, 9, 7), CAM, Forme.placeSimple(0, 0.55, 0.385, 0.95, 1.15, 1.05)],
  [Forme.sphere(0.06, 10, 8), CAM, Forme.placeSimple(0, 0.81, 0.45, 0.85, 0.8, 1.35)],
  [Forme.sphere(0.042, 8, 6), CAML, Forme.placeSimple(0, 0.785, 0.53, 0.95, 0.85, 1.1)],
  [Forme.boite(0.05, 0.012, 0.03), CAMK, Forme.placeSimple(0, 0.762, 0.555)],
  [Forme.sphere(0.008, 5, 4), '#3a2a1a', Forme.placeSimple(0.016, 0.8, 0.565)],
  [Forme.sphere(0.008, 5, 4), '#3a2a1a', Forme.placeSimple(-0.016, 0.8, 0.565)],
  [Forme.sphere(0.013, 6, 5), '#ffffff', Forme.placeSimple(0.04, 0.835, 0.475)],
  [Forme.sphere(0.013, 6, 5), '#ffffff', Forme.placeSimple(-0.04, 0.835, 0.475)],
  [Forme.sphere(0.009, 5, 4), '#111111', Forme.placeSimple(0.047, 0.836, 0.484)],
  [Forme.sphere(0.009, 5, 4), '#111111', Forme.placeSimple(-0.047, 0.836, 0.484)],
  [Forme.boite(0.03, 0.008, 0.025), CAMD, Forme.placeSimple(0.042, 0.85, 0.476, 1, 1, 1, 0.2)],
  [Forme.boite(0.03, 0.008, 0.025), CAMD, Forme.placeSimple(-0.042, 0.85, 0.476, 1, 1, 1, 0.2)],
  [Forme.cone(0.014, 0.035, 5), CAMD, Forme.placeSimple(0.04, 0.87, 0.42, 1, 1, 1, -0.4)],
  [Forme.cone(0.014, 0.035, 5), CAMD, Forme.placeSimple(-0.04, 0.87, 0.42, 1, 1, 1, -0.4)],
  [Forme.sphere(0.035, 8, 6), CAMD, Forme.placeSimple(0, 0.855, 0.43, 1, 0.6, 1)],
  [Forme.cylindre(0.009, 0.006, 0.2, 4), CAM, Forme.placeSimple(0, 0.44, -0.25, 1, 1, 1, -0.35)],
  [Forme.sphere(0.02, 6, 5), CAMK, Forme.placeSimple(0, 0.335, -0.212, 1, 1.6, 1)]
]);
/* une patte : la hanche à l'origine, le pied en bas */
const czCamelLegGeo = Genoux.articuler(
  Forme.assembler([
    [Forme.cylindre(0.036, 0.028, 0.22, 6), CAM, Forme.placeSimple(0, -0.1, 0)],
    [Forme.sphere(0.03, 6, 5), CAMD, Forme.placeSimple(0, -0.215, 0.006, 1, 1, 1)],
    [Forme.cylindre(0.023, 0.02, 0.18, 6), CAML, Forme.placeSimple(0, -0.31, 0)],
    [Forme.sphere(0.036, 8, 6), CAMK, Forme.placeSimple(0, -0.4, 0.01, 1.1, 0.4, 1.35)]
  ]),
  -0.215
);
const PGB = '#22252e',
  PGO = '#f2a922';
const czPengGeo = Forme.assembler([
  [Forme.sphere(0.09, 10, 8), PGB, Forme.placeSimple(0, 0.14, 0, 0.9, 1.4, 0.85)],
  [Forme.sphere(0.075, 10, 8), '#ffffff', Forme.placeSimple(0, 0.13, 0.028, 0.85, 1.25, 0.75)],
  [Forme.sphere(0.06, 8, 6), PGB, Forme.placeSimple(0, 0.29, 0)],
  [Forme.cone(0.015, 0.05, 5), PGO, Forme.placeSimple(0, 0.285, 0.075, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.011, 5, 4), '#ffffff', Forme.placeSimple(0.026, 0.31, 0.045)],
  [Forme.sphere(0.011, 5, 4), '#ffffff', Forme.placeSimple(-0.026, 0.31, 0.045)],
  [Forme.boite(0.04, 0.01, 0.05), PGO, Forme.placeSimple(0.032, 0.005, 0.03)],
  [Forme.boite(0.04, 0.01, 0.05), PGO, Forme.placeSimple(-0.032, 0.005, 0.03)],
  [Forme.boite(0.015, 0.11, 0.05), PGB, Forme.placeSimple(0.083, 0.16, 0)],
  [Forme.boite(0.015, 0.11, 0.05), PGB, Forme.placeSimple(-0.083, 0.16, 0)]
]);
const czBfBody = Forme.assembler([
  [Forme.cylindre(0.0045, 0.006, 0.062, 6), '#2b2320', Forme.placeSimple(0, 0, 0, 1, 1, 1, Math.PI / 2)],
  [Forme.sphere(0.008, 6, 5), '#2b2320', Forme.placeSimple(0, 0.001, 0.034)],
  [Forme.cylindre(0.0012, 0.0012, 0.034, 3), '#2b2320', Forme.placeSimple(0.005, 0.011, 0.05, 1, 1, 1, 0.95)],
  [Forme.cylindre(0.0012, 0.0012, 0.034, 3), '#2b2320', Forme.placeSimple(-0.005, 0.011, 0.05, 1, 1, 1, 0.95)]
]);
const MAXBI = 100,
  MAXFI = 10,
  CZWH = 2,
  MAXWK = 14,
  MAXBF = 26,
  MAXFF = 60,
  MAXDP = 220,
  MAXMI = 40;

const czBird = Forme.enNombre(czBirdGeo, MAXBI),
  czBWL = Forme.enNombre(Forme.assembler([[Forme.boite(0.16, 0.008, 0.065), '#ffffff', Forme.placeSimple(0.08, 0, 0)]]), MAXBI),
  czBWR = Forme.enNombre(Forme.assembler([[Forme.boite(0.16, 0.008, 0.065), '#ffffff', Forme.placeSimple(-0.08, 0, 0)]]), MAXBI);
const czFishM = Forme.enNombre(czFishGeo, MAXFI),
  czWhaleM = Forme.enNombre(czWhaleGeo, CZWH + 1),
  czDeerM = Forme.enNombre(czDeerGeo, MAXWK),
  czAntM = Forme.enNombre(czAntGeo, MAXWK),
  czCamelM = Forme.enNombre(czCamelGeo, 6),
  czPengM = Forme.enNombre(czPengGeo, 12);
const czBfM = Forme.enNombre(czBfBody, MAXBF),
  bfWing = side =>
    Forme.assembler([
      [Forme.cylindre(0.034, 0.034, 0.002, 10), '#3a2620', Forme.placeSimple(side * 0.035, 0, 0.014, 1.05, 1, 0.86)],
      [Forme.cylindre(0.028, 0.028, 0.0034, 10), '#ffffff', Forme.placeSimple(side * 0.033, 0, 0.013, 1.05, 1, 0.82)],
      [Forme.cylindre(0.006, 0.006, 0.0044, 6), '#3a2620', Forme.placeSimple(side * 0.044, 0, 0.018)],
      [Forme.cylindre(0.025, 0.025, 0.002, 10), '#3a2620', Forme.placeSimple(side * 0.023, 0, -0.026)],
      [Forme.cylindre(0.02, 0.02, 0.0034, 10), '#ffffff', Forme.placeSimple(side * 0.022, 0, -0.025)]
    ]);
const czBfL = Forme.enNombre(bfWing(1), MAXBF, Forme.matiereBD({ vertexColors: true, side: THREE.DoubleSide })),
  czBfR = Forme.enNombre(bfWing(-1), MAXBF, Forme.matiereBD({ vertexColors: true, side: THREE.DoubleSide }));
/* un pétale : pointu à l'attache, rond au bout, creusé comme une petite barque */
const czPetale = (() => {
  const bord = [
      [-0.5, 0],
      [-0.2, 0.24],
      [0.18, 0.34],
      [0.44, 0.2],
      [0.5, 0],
      [0.44, -0.2],
      [0.18, -0.34],
      [-0.2, -0.24]
    ],
    pos = [];
  bord.forEach(([x, y], i) => {
    const [u, v] = bord[(i + 1) % bord.length];
    pos.push(0.05, 0, 0, u, v, 0.35 * v * v * 4 * 0.5, x, y, 0.35 * y * y * 4 * 0.5);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
})();
const czDriftM = Forme.enNombre(czPetale, MAXDP, Forme.matiereBD({ color: '#ffffff', side: THREE.DoubleSide }));
for (const [m, n, th] of [
  [czBird, MAXBI, 0.01],
  [czWhaleM, CZWH, 0.03],
  [czDeerM, MAXWK, 0.016],
  [czCamelM, 6, 0.016],
  [czPengM, 12, 0.014],
  [czFishM, MAXFI, 0.01]
]) {
  const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(th), n);
  h.instanceMatrix = m.instanceMatrix;
  h.frustumCulled = false;
  h.count = 0;
  scene.add(h);
  hulls.push([m, h]);
}
const czCamLeg = [0, 1, 2, 3].map(() => Forme.enNombre(czCamelLegGeo, 6));
for (const m of czCamLeg) {
  const h = new THREE.InstancedMesh(m.geometry, Forme.matiereDuContour(0.012), 6);
  h.instanceMatrix = m.instanceMatrix;
  h.frustumCulled = false;
  h.count = 0;
  scene.add(h);
  hulls.push([m, h]);
}
const CAMHIP = [
  [0.075, 0.14],
  [-0.075, 0.14],
  [0.075, -0.15],
  [-0.075, -0.15]
];

function czCamelLegs(ci, k, sw, e) {
  /* la patte qui revient vers l'avant plie, l'autre porte */
  const d = sw - (e.sw0 ?? sw);
  e.sw0 = sw;
  e.sws = (e.sws || 0) + ((Math.abs(d) > 1e-4 ? Math.sign(d) : 0) - (e.sws || 0)) * 0.3;
  for (let l = 0; l < 4; l++) {
    const [x, z] = CAMHIP[l],
      side = x > 0 ? 1 : -1,
      a = sw * 0.42 * side * (1 - k);
    _zW.makeTranslation(x, 0.42, z).multiply(_zR.makeRotationX(a - 1.35 * k));
    Genoux.plier(_zW, czCamLeg[l], 0.75 * Math.max(0, -side * e.sws) * Math.sqrt(Math.max(0, 1 - sw * sw)) * (1 - k) + 2.6 * k);
    czCamLeg[l].setMatrixAt(ci, _zR.multiplyMatrices(_zM, _zW));
  }
}
function czPoints(n, size, blend) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setDrawRange(0, 0);
  const matiere = new THREE.PointsMaterial({
    size,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    ...(blend ? { blending: blend } : LUEUR)
  });
  /* une petite lueur au ras de l'eau se juge un peu plus près de l'œil : sinon la mer la coupe en demi-lune */
  if (size < 1)
    matiere.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vec4 avance = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + ${(size * 0.75).toFixed(3)}, 1.);
        if (avance.w > .1) gl_Position.z = avance.z / avance.w * gl_Position.w;`
      );
    };
  const p = new THREE.Points(g, matiere);
  p.frustumCulled = false;
  scene.add(p);
  return p;
}
const czFF = czPoints(MAXFF, 0.62),
  czMist = czPoints(MAXMI, 2.2);
/* arc-en-ciel : sept demi-anneaux */
const czRain = new THREE.Group();
czRain.visible = false;
scene.add(czRain);
['#ff5a5a', '#ff9f43', '#ffe35a', '#6fdc6f', '#5ab4ff', '#6a6aff', '#b07aff'].forEach((c, i) => {
  const m = new THREE.Mesh(
    new THREE.TorusGeometry(2.6 - i * 0.09, 0.05, 5, 56, Math.PI),
    new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })
  );
  czRain.add(m);
});
/* aurore australe : un ruban ondulant autour du pôle Sud. Cinq rangs : le bas naît de rien, le cœur brille, le haut s'efface */
const _auD = new V3(),
  _auN = new V3(),
  _auV = new V3();
const AUN = 220,
  /* pour chaque rang : sa hauteur, son éclat */
  AURANGS = [
    [0, 0],
    [0.1, 0.3],
    [0.24, 1],
    [0.58, 0.32],
    [1, 0]
  ],
  czAur = (() => {
    const g = new THREE.BufferGeometry(),
      rangs = AURANGS.length,
      pos = new Float32Array((AUN + 1) * rangs * 3),
      colA = new Float32Array((AUN + 1) * rangs * 3),
      idx = [];
    for (let i = 0; i < AUN; i++) {
      for (let j = 0; j < rangs - 1; j++) {
        const a = i * rangs + j,
          b = a + rangs;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    g.setIndex(idx);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(colA, 3));
    const m = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
        ...LUEUR
      })
    );
    m.frustumCulled = false;
    m.visible = false;
    scene.add(m);
    return m;
  })();

/* --- Peuplement --- */
const BIRDK = [
  { n: 'hirondelles', c: '#3a4a7a', w: '#2c3a66' },
  { n: 'mouettes', c: '#f4f4f4', w: '#d9dde4' },
  { n: 'moineaux', c: '#a5754a', w: '#7f5634' },
  { n: 'oies sauvages', c: '#9a958a', w: '#6f6a60' },
  { n: 'flamants', c: '#f59ab5', w: '#e07090' }
];
function czFlock(p) {
  const k = pick(BIRDK),
    n = k.n === 'oies sauvages' ? 9 : Math.floor(rnd(5, 9));
  return new VolDOiseaux({
    p: p.clone(),
    h: Sphere.capAuHasard(p),
    alt: rnd(1.3, 2.1),
    sp: rnd(0.035, 0.05),
    n,
    k,
    st: 'fly',
    tree: null,
    ph: rnd(0, 9),
    turn: 0,
    birds: Array.from({ length: n }, (_, i) => {
      const r = 0.0135 * Math.sqrt(i + 0.4),
        a = i * 2.4 + rnd(-0.25, 0.25);
      return { dx: Math.cos(a) * r, dy: Math.sin(a) * r, ph: rnd(0, 9), i };
    })
  });
}
/* ---- Vol en groupe, d'après les « boids » de Craig Reynolds (1987) ----
   Chaque oiseau ne regarde que ses voisins (rayon rN) et additionne quelques règles pondérées :
   sep = s'écarter des trop proches (rayon rS), ali = prendre leur vitesse, coh = aller vers leur centre,
   goal = rejoindre le vol (ou sa place dans le V), noise = fantaisie, flee = fuir l'aigle. */
class VolGroupe {
  libre = { sep: 1.6, ali: 1.0, coh: 0.8, goal: 0.5, noise: 0.35, flee: 2, rN: 0.6, rS: 0.17, vmax: 0.32 };
  vee = { sep: 0.8, ali: 1.0, coh: 0, goal: 2.4, noise: 0.05, flee: 2, rN: 0.5, rS: 0.22, vmax: 0.4 };
  murm = { sep: 5, ali: 1.6, coh: 0.7, goal: 0.45, noise: 0.6, flee: 6, rN: 0.75, rS: 0.36, vmax: 0.9 };
  pose = { sep: 0.6, ali: 0.2, coh: 0, goal: 2.6, noise: 0, flee: 0, rN: 0.3, rS: 0.13, vmax: 0.4 };

  /* v462 : quand le vol change de cap, chacun continue d'abord sur sa lancée puis rejoint sa place. Avant, tout le V tournait d'un bloc, comme une hélice */
  suivreLeCap(f) {
    const cap = f.h0 || (f.h0 = f.h.clone());
    _bo.crossVectors(cap, f.h);
    const s = clamp(_bo.dot(f.p), -1, 1),
      c = Math.sqrt(1 - s * s) * (cap.dot(f.h) < 0 ? -1 : 1);
    cap.copy(f.h);
    if (f.murm || Math.abs(s) < 1e-6) return;
    for (const b of f.birds) {
      const x = b.x,
        vx = b.vx;
      b.x = x * c + b.y * s;
      b.y = b.y * c - x * s;
      b.vx = vx * c + b.vy * s;
      b.vy = b.vy * c - vx * s;
    }
  }

  volGroupe(f, dt) {
    const air = f.st === 'fly' || f.st === 'home',
      W = !air ? this.pose : f.murm ? this.murm : f.formerLeV() ? this.vee : this.libre,
      B = f.birds,
      n = B.length,
      rN2 = W.rN * W.rN,
      damp = Math.max(0, 1 - dt * 0.5);
    f.bt = (f.bt || rnd(0, 50)) + dt;
    let E = null;
    if (air && betes.eagle && W.flee && betes.eagle.p.dot(f.p) > Math.cos(0.14)) {
      _bo.crossVectors(f.p, f.h);
      const d = betes.eagle.p;
      E = [d.dot(f.h) * R, d.dot(_bo) * R, (betes.eagle.alt || 0) - f.alt];
    }
    if (air && f.fc) {
      _bo.crossVectors(f.p, f.h);
      E = [f.fc.p.dot(f.h) * R, f.fc.p.dot(_bo) * R, f.fc.y - czAir(f.p) - f.alt];
    }
    /* le point que la murmuration poursuit : une boucle qui ne se répète jamais tout à fait */
    const lx = Math.sin(f.bt * 0.43) * 1.1 + Math.sin(f.bt * 0.17) * 0.4,
      ly = Math.sin(f.bt * 0.31 + 1) * 1.1,
      lz = Math.sin(f.bt * 0.53 + 2) * 0.35;
    for (const b of B)
      if (b.x === undefined) {
        b.x = b.dx * R;
        b.y = b.dy * R;
        b.z = 0;
        b.vx = b.vy = b.vz = b.nx = b.ny = b.nz = b.roll = 0;
      }
    this.suivreLeCap(f);
    if (f.murm && air) nuees.murmurer(f, dt, E);
    for (let i = 0; i < n; i++) {
      const b = B[i],
        V = f.murm && air ? b.v7 : B;
      let sx = 0,
        sy = 0,
        sz = 0,
        ax = 0,
        ay = 0,
        az = 0,
        cx = 0,
        cy = 0,
        cz = 0,
        m = 0;
      for (const o of V) {
        if (o === b) continue;
        const dx = o.x - b.x,
          dy = o.y - b.y,
          dz = o.z - b.z,
          d2 = dx * dx + dy * dy + dz * dz;
        if (V === B && d2 > rN2) continue;
        m++;
        ax += o.vx;
        ay += o.vy;
        az += o.vz;
        cx += dx;
        cy += dy;
        cz += dz;
        if (d2 < W.rS * W.rS) {
          const d = Math.sqrt(d2) + 1e-4,
            k = (W.rS - d) / (W.rS * d);
          sx -= dx * k;
          sy -= dy * k;
          sz -= dz * k;
        }
      }
      let fx = sx * W.sep,
        fy = sy * W.sep,
        fz = sz * W.sep;
      if (m) {
        fx += (ax / m - b.vx) * W.ali + (cx / m) * W.coh;
        fy += (ay / m - b.vy) * W.ali + (cy / m) * W.coh;
        fz += (az / m - b.vz) * W.ali + (cz / m) * W.coh;
      }
      let gx = 0,
        gy = 0,
        gz = 0;
      if (!air) {
        const q = f.st === 'roost' ? 0.5 : 1;
        gx = b.dx * R * q;
        gy = b.dy * R * q;
        if (f.st === 'ground' && !f.murm && !nuees.auSol(f, b)) {
          gx = 0.6 * Math.cos(f.bt * 0.55 + b.i);
          gy = 0.6 * Math.sin(f.bt * 0.55 + b.i);
        }
      } else if (f.murm) {
        gx = b.cap.x + 0.4 * lx;
        gy = b.cap.y + 0.4 * ly;
        gz = b.cap.z + 0.5 * lz;
      } else if (W === this.vee) {
        const k = Math.ceil(b.i / 2),
          sg = b.i % 2 ? 1 : -1;
        /* une envergure d'écart : les ailes ne se croisent jamais */
        gx = -k * 0.2 * f.envergure();
        gy = sg * k * 0.25 * f.envergure();
      }
      fx += (gx - b.x) * W.goal;
      fy += (gy - b.y) * W.goal;
      fz += (gz - b.z) * W.goal * 1.6;
      b.nx += (rnd(-1, 1) * 2.2 - b.nx) * Math.min(1, dt * 2);
      b.ny += (rnd(-1, 1) * 2.2 - b.ny) * Math.min(1, dt * 2);
      b.nz += (rnd(-1, 1) - b.nz) * Math.min(1, dt * 2);
      fx += b.nx * W.noise;
      fy += b.ny * W.noise;
      fz += b.nz * W.noise * 0.5;
      if (E) {
        const dx = b.x - E[0],
          dy = b.y - E[1],
          dz = b.z - E[2],
          d = Math.hypot(dx, dy, dz) + 1e-3;
        if (d < 0.9) {
          const k = (W.flee * (1 - d / 0.9)) / d;
          fx += dx * k;
          fy += dy * k;
          fz += dz * k * 0.5;
        }
      }
      b.vx = (b.vx + fx * dt) * damp;
      b.vy = (b.vy + fy * dt) * damp;
      b.vz = (b.vz + fz * dt) * damp;
      const v = Math.hypot(b.vx, b.vy, b.vz);
      if (v > W.vmax) {
        const k = W.vmax / v;
        b.vx *= k;
        b.vy *= k;
        b.vz *= k;
      }
      b.fy = fy;
    }
    for (const b of B) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.z += b.vz * dt;
      b.roll += (clamp(-b.fy * 0.9, -0.75, 0.75) - b.roll) * Math.min(1, dt * 4);
    }
  }
}
const volGroupe = new VolGroupe();

const _bo = new V3();

const okCamel = Planete.estUnDesertASec;

function czCtx() {
  const vc = contemplation.vc,
    d = vc.dot(directionDuSoleil),
    /* le soleil monte-t-il ? c'est ce qui sépare l'aube du crépuscule */
    d2 = vc.dot(_zt.copy(sunAt(heureDuMonde + 3))),
    rising = d2 > d;
  const tod = d > 0.2 ? 'jour' : d < -0.2 ? 'nuit' : rising ? 'aube' : 'crépuscule',
    h = Planete.altitude(vc);
  const C = {
    tod,
    aube: tod === 'aube',
    jour: tod === 'jour',
    crep: tod === 'crépuscule',
    nuit: tod === 'nuit',
    si: ecosysteme.si,
    spring: ecosysteme.si === 0,
    summer: ecosysteme.si === 1,
    autumn: ecosysteme.si === 2,
    winter: ecosysteme.si === 3,
    rain: averses.some(s => s.raining && s.p.dot(vc) > Math.cos(0.5)),
    snow: ecosysteme.snow > 0.3 && climats.aleatoire(vc) < 0.5,
    sea: h < 0,
    desert: Planete.estDesert(vc),
    polar: Planete.estPolaire(vc),
    mountain: h > 0.12,
    forest: h > 0.02 && h < 0.12 && Planete.bruitDeForet(vc) > 0.08,
    mist: contemplation.mist.length > 8,
    rainbow: !!contemplation.rb,
    aurora: Math.max(czAurK() * (vc.y < -0.6 ? 1 : 0), grandeNuitDHiver.on ? grandeNuitDHiver.auroreIci(vc) : 0),
    ff: contemplation.ff.length > 6,
    bf: contemplation.bf.length > 3,
    whale: contemplation.whales.some(w => w.p.dot(vc) > Math.cos(0.45)),
    birds: contemplation.flocks.some(f => f.st === 'fly' && f.p.dot(vc) > Math.cos(0.5)),
    vee: contemplation.flocks.some(f => f.p.dot(vc) > Math.cos(0.5) && (ecosysteme.si === 0 || ecosysteme.si === 2)),
    deer: contemplation.walkers.some(e => e.kind === 'deer' && e.p.dot(vc) > Math.cos(0.35)),
    peng: contemplation.walkers.some(e => e.kind === 'peng' && e.p.dot(vc) > Math.cos(0.4)),
    camel: contemplation.walkers.some(e => e.kind === 'camel' && e.p.dot(vc) > Math.cos(0.4)),
    sheep: false,
    stormy: averses.some(s => s.p.dot(vc) > Math.cos(0.5))
  };
  if (climats.aleatoire(vc) > 0.5) C.winter = C.autumn = C.spring = C.summer = false;
  betes.contexte(C, vc);
  contemplation.C = C;
  return C;
}
const czAurK = () => (0.5 + 0.5 * Math.sin(performance.now() / 9000)) * (ecosysteme.si === 3 ? 1 : ecosysteme.si === 1 ? 0.55 : 0.8);

/* ---- Lucioles synchrones, d'après Mirollo et Strogatz (1990) ----
   Chaque luciole est une petite horloge (phase phi, de 0 à 1). Arrivée à 1, elle luit et repart à 0 ; ses voisines qui voient
   l'éclair avancent un peu la leur (eps), et leur rythme glisse vers le sien (adapt). Personne ne dirige, et tout le pré finit par clignoter ensemble. */
const FFS = { period: [1.9, 2.3], eps: 0.08, see: 0.15, refr: 0.5, adapt: 0.1 };

function etoileFilante() {
  const el = $('shoot'),
    x0 = rnd(0.1, 0.7) * innerWidth,
    y0 = rnd(0.05, 0.35) * innerHeight,
    a = rnd(15, 40),
    L = rnd(180, 320),
    rad = (a * Math.PI) / 180;
  el.animate(
    [
      { transform: `translate(${x0}px,${y0}px) rotate(${a}deg)`, opacity: 0 },
      { opacity: 1, offset: 0.25 },
      { transform: `translate(${x0 + Math.cos(rad) * L}px,${y0 + Math.sin(rad) * L}px) rotate(${a}deg)`, opacity: 0 }
    ],
    { duration: 1300, easing: 'ease-out' }
  );
  Sons.bruit('shoot');
  Carnet.inscrire('shoot');
  if (Math.random() < 0.5) contemplation.evenement('shoot');
}

function reveillerLaVue() {
  contemplation.idle = 0;
}
/* --- Poèmes --- */
const HAIKUS = [
  ['spring', 'Le printemps dénoue les bourgeons, un à un, sans se presser.'],
  ['spring', 'Une odeur d’herbe neuve monte de la vallée.'],
  ['spring', 'Les agneaux découvrent que le monde est grand.'],
  ['spring', 'Tout recommence, comme si c’était la première fois.'],
  ['summer', 'L’été s’étire. Même les nuages prennent leur temps.'],
  ['summer', 'Le soleil chauffe les pierres ; les moutons cherchent l’ombre.'],
  ['summer', 'Un bourdonnement doux : la planète ronronne.'],
  ['autumn', 'Les feuilles tombent sans bruit, et c’est très bien ainsi.'],
  ['autumn', 'L’automne repeint les forêts avec ce qu’il lui reste d’or.'],
  ['autumn', 'Le vent emporte une feuille, puis une autre. Il collectionne.'],
  ['winter', 'La neige efface les chemins. On en tracera d’autres.'],
  ['winter', 'L’hiver retient son souffle. Tout attend, tranquille.'],
  ['winter', 'Sous la neige, l’herbe rêve déjà du printemps.'],
  ['aube', 'L’aube pose une lumière rose sur les collines.'],
  ['aube', 'Le jour se lève doucement, sans réveiller personne.'],
  ['aube', 'Les premiers oiseaux essaient leur voix.'],
  ['jour', 'Rien ne presse. La planète tourne toute seule.'],
  ['jour', 'Un nuage passe. On le regarde passer.'],
  ['crep', 'Le soleil s’en va et laisse le ciel tout orange derrière lui.'],
  ['crep', 'À l’heure où les ombres s’allongent, les moutons se serrent les uns contre les autres.'],
  ['crep', 'Le soir tombe comme une couverture.'],
  ['nuit', 'La nuit allume ses étoiles une à une.'],
  ['nuit', 'Tout dort. Sauf la lune, qui veille.'],
  ['nuit', 'Dans le noir, la planète respire lentement.'],
  ['rain', 'La pluie tambourine doucement sur les feuilles.'],
  ['rain', 'Les nuages ont bu la mer ; ils la rendent aux montagnes.'],
  ['rain', 'Chaque goutte retourne à la mer, par un long détour.'],
  ['mist', 'La mer s’évapore en silence et devient nuage.'],
  ['stormy', 'Un nuage gonflé d’eau cherche une montagne où se poser.'],
  ['snow', 'Les flocons tombent comme des pensées légères.'],
  ['rainbow', 'Un arc-en-ciel : la pluie dit merci au soleil.'],
  ['rainbow', 'Sept couleurs, juste le temps d’un soupir.'],
  ['aurora', 'Au pôle, le ciel danse en vert et en violet.'],
  ['aurora', 'Une aurore ondule, comme un rideau que personne ne tire.'],
  ['whale', 'Une baleine remonte respirer. Elle a tout son temps.'],
  ['whale', 'Le chant des baleines traverse la mer comme une berceuse.'],
  ['vee', 'Les oiseaux dessinent un V dans le ciel : ils savent où aller.'],
  ['birds', 'Un vol d’oiseaux passe, et le ciel paraît plus grand.'],
  ['ff', 'Les lucioles s’allument comme de petites lanternes.'],
  ['bf', 'Un papillon hésite entre deux fleurs. Il a raison : elles sont belles.'],
  ['deer', 'Une biche lève la tête, écoute, puis se remet à brouter.'],
  ['peng', 'Sur la banquise, les manchots se dandinent sans but précis.'],
  ['camel', 'Dans le désert, les dromadaires marchent au rythme du sable.'],
  ['sea', 'La mer berce la planète, vague après vague.'],
  ['desert', 'Le désert garde la chaleur du jour comme un secret.'],
  ['forest', 'La forêt chuchote. Personne ne sait ce qu’elle dit.'],
  ['mountain', 'Les montagnes attrapent les nuages au passage.'],
  ['polar', 'Le froid du pôle a une lumière très pure.'],
  ['sheep', 'Un mouton mâchonne, les yeux mi-clos. Il a compris quelque chose.'],
  ['shoot', 'Une étoile file. Le vœu, on le garde pour soi.'],
  ['fish', 'Un poisson saute, juste pour voir le ciel.'],
  ['*', 'Respirez. La planète fait pareil.'],
  ['*', 'Le temps passe, et c’est très bien comme ça.'],
  ['*', 'Tout est cycle : la pluie, l’herbe, les moutons, la pluie.'],
  ['*', 'Ici, personne n’attend rien de vous.']
];
const SEASON_POEM = [
  'Le printemps arrive sur la pointe des pieds.',
  'Voici l’été, long et doré.',
  'L’automne entre sans frapper.',
  'L’hiver s’installe, en chaussons de neige.'
];

/* v215 : un évènement ne prend la place d'un haïku que s'il en a un à dire */
function hkA(k) {
  return HAIKUS.some(p => p[0] === k && p[1].includes('\n') && !contemplation.lastPoems.includes(p[1]));
}

function direSousLeDoigt(t, x, y) {
  const el = $('czTip');
  el.textContent = t;
  const w = Math.min(innerWidth - 16, el.offsetWidth) / 2 + 8;
  el.style.left = clamp(x, w, innerWidth - w) + 'px';
  el.style.top = clamp(y - 40, 70, innerHeight - el.offsetHeight - 12) + 'px';
  el.classList.remove('on');
  void el.offsetWidth;
  el.classList.add('on');
}
