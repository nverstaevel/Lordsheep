/* ---------- Modèles ---------- */
const M = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0) => new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new V3(sx, sy, sz));
function merge(parts) {
  parts = mrPieces(parts); const pos = [], nor = [], col = [], cnt = [];
  for (const [g0, c, m] of parts) {
    const g = (g0.index ? g0.toNonIndexed() : g0.clone()); g.applyMatrix4(m); const cc = new THREE.Color(c);
    const p = g.attributes.position, n = g.attributes.normal, mc = g0.userData.mrc ? g0.attributes.color : null;
    for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); if (mc) col.push(mc.getX(i), mc.getY(i), mc.getZ(i)); else col.push(cc.r, cc.g, cc.b); } cnt.push(p.count);
  }
  const g = new THREE.BufferGeometry(); g.userData.n = cnt; g.userData.parts = parts;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), sph = (r, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h), cyl = (a, b, h, s = 8) => new THREE.CylinderGeometry(a, b, h, s), cone = (r, h, s) => new THREE.ConeGeometry(r, h, s);
const DARK = '#2b2320', WOOL = '#ffffff', LEGS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
const sheepGeo = merge([
  [sph(.17, 14, 10), WOOL, M(0, .26, 0, 1, .85, 1.2)],
  [sph(.1), WOOL, M(.11, .3, .02)], [sph(.1), WOOL, M(-.11, .3, .02)], [sph(.11), WOOL, M(0, .37, -.04)], [sph(.09), WOOL, M(0, .34, .1)], [sph(.09), WOOL, M(0, .29, -.18)],
  [sph(.085, 12, 9), DARK, M(0, .3, .25, .9, 1, 1.15)],
  [sph(.04), DARK, M(.085, .33, .22, 1.3, .5, .8)], [sph(.04), DARK, M(-.085, .33, .22, 1.3, .5, .8)],
  [sph(.05), WOOL, M(0, .385, .22)],
  [sph(.03, 10, 8), '#ffffff', M(.036, .33, .315)], [sph(.03, 10, 8), '#ffffff', M(-.036, .33, .315)],
  [sph(.015, 8, 6), '#111111', M(.038, .333, .343)], [sph(.015, 8, 6), '#111111', M(-.038, .333, .343)],
  ...LEGS.map(([a, b]) => [cyl(.026, .022, .17), DARK, M(a * .07, .085, b * .1)])
]);
const WG = '#7a7f88', WD = '#4a4e56';
const wolfGeo = merge([
  [sph(.15, 14, 10), WG, M(0, .3, 0, .85, .8, 1.55)], [sph(.1), '#cfd2d8', M(0, .25, .1, .8, .6, 1.1)],
  [sph(.12, 14, 10), WG, M(0, .44, .27)], [cone(.065, .2, 10), WG, M(0, .41, .42, 1, 1, 1, Math.PI / 2)], [sph(.032), '#111111', M(0, .41, .52)],
  [cone(.045, .14, 8), WD, M(.065, .57, .25)], [cone(.045, .14, 8), WD, M(-.065, .57, .25)],
  [sph(.032, 10, 8), '#ffd23f', M(.05, .48, .36)], [sph(.032, 10, 8), '#ffd23f', M(-.05, .48, .36)],
  [sph(.015, 8, 6), '#111111', M(.052, .482, .39)], [sph(.015, 8, 6), '#111111', M(-.052, .482, .39)],
  [box(.045, .012, .07), '#e04848', M(.014, .378, .455)],
  [cone(.065, .3, 8), WG, M(0, .42, -.36, 1, 1, 1, -.9)],
  ...LEGS.map(([a, b]) => [cyl(.03, .026, .2), WD, M(a * .07, .1, b * .15)])
]);
const treeGeo = merge([[cyl(.05, .07, .32, 8), '#8b5a2b', M(0, .16, 0)], [cyl(.012, .02, .16, 5), '#8b5a2b', M(.07, .36, 0, 1, 1, 1, .8)], [cyl(.012, .02, .14, 5), '#8b5a2b', M(-.06, .37, 0, 1, 1, 1, -.7)]]);
const leafGeo = merge([[sph(.2, 12, 9), '#e6e6e6', M(0, .45, 0)], [sph(.15, 12, 9), '#ffffff', M(.13, .38, .06)], [sph(.14, 12, 9), '#f0f0f0', M(-.12, .4, -.05)], [sph(.12, 12, 9), '#ffffff', M(.02, .58, .04)]]);
const rabbitGeo = merge([
  [sph(.09, 10, 8), '#b59a7a', M(0, .1, -.01, 1, .9, 1.25)], [sph(.065, 10, 8), '#b59a7a', M(0, .17, .1)],
  [sph(.022, 6, 5), '#b59a7a', M(.03, .27, .08, 1, 3.2, .7)], [sph(.022, 6, 5), '#b59a7a', M(-.03, .27, .08, 1, 3.2, .7)],
  [sph(.012, 6, 5), '#f2a0a8', M(.03, .27, .095, 1, 2.6, .4)], [sph(.012, 6, 5), '#f2a0a8', M(-.03, .27, .095, 1, 2.6, .4)],
  [sph(.035, 8, 6), '#ffffff', M(0, .12, -.13)], [sph(.04, 8, 6), '#f1e6d6', M(0, .15, .14, 1, .7, .6)],
  [sph(.014, 6, 5), '#111111', M(.036, .19, .145)], [sph(.014, 6, 5), '#111111', M(-.036, .19, .145)], [sph(.012, 6, 5), '#e88a9a', M(0, .17, .17)]
]);
const MAXRB = 60;
const rockGeo = merge([[sph(.13, 10, 8), '#aaa398', M(0, .05, 0, 1.1, .75, 1)], [sph(.08, 10, 8), '#938c82', M(.12, .03, .05, 1, .7, 1)]]);
const cargoGeo = box(.14, .1, .14);
const tuftGeo = cone(.06, .24, 5); tuftGeo.translate(0, .12, 0);
const DG = '#c98a4b', DD = '#6b4423', DB = '#f6ead2';
const dogGeo = merge([
  [sph(.15, 14, 10), DG, M(0, .3, 0, .85, .8, 1.4)], [sph(.1), DB, M(0, .27, .12, .8, .7, 1.1)],
  [sph(.12, 14, 10), DG, M(0, .44, .27)], [sph(.07, 12, 9), DB, M(0, .41, .39, .9, .8, 1.3)], [sph(.032), '#111111', M(0, .42, .48)],
  [sph(.05, 10, 8), DD, M(.1, .43, .24, .5, 1.4, .9)], [sph(.05, 10, 8), DD, M(-.1, .43, .24, .5, 1.4, .9)],
  [sph(.028, 10, 8), '#ffffff', M(.045, .48, .36)], [sph(.028, 10, 8), '#ffffff', M(-.045, .48, .36)],
  [sph(.015, 8, 6), '#111111', M(.047, .482, .385)], [sph(.015, 8, 6), '#111111', M(-.047, .482, .385)],
  [box(.04, .012, .06), '#e04848', M(0, .36, .45)],
  [cyl(.088, .088, .045, 12), '#d62828', M(0, .37, .17, 1, 1, 1, 1.0)], [sph(.024, 8, 6), '#ffd23f', M(0, .31, .22)],
  [cone(.045, .22, 8), DG, M(0, .46, -.3, 1, 1, 1, -.35)],
  ...LEGS.map(([a, b]) => [cyl(.03, .026, .2), DD, M(a * .07, .1, b * .14)])
]);
const MAXD = 10;
const MAXS = 160, MAXW = 20, MAXG = 200, GNAT = 140, MAXT = 170, MAXR = 70;
const lamb = vc => vc ? toon({ vertexColors: true }) : toon({ color: '#ffffff' });
const grassBase = [];
const sheepMesh = new THREE.InstancedMesh(sheepGeo, lamb(1), MAXS);
const wolfMesh = new THREE.InstancedMesh(wolfGeo, lamb(1), MAXW);
const dogMesh = new THREE.InstancedMesh(dogGeo, lamb(1), MAXD);
const PK = '#f6b3c1', PD = '#e0788e', MAXP = 6;
const pigGeo = merge([
  [sph(.15, 14, 10), PK, M(0, .22, 0, 1, .88, 1.3)], [sph(.11, 12, 9), PK, M(0, .3, .2)],
  [cyl(.055, .055, .05, 12), PD, M(0, .29, .31, 1, 1, 1, Math.PI / 2)], [sph(.012, 6, 5), '#5a2a35', M(.02, .29, .337)], [sph(.012, 6, 5), '#5a2a35', M(-.02, .29, .337)],
  [cone(.045, .08, 6), PD, M(.07, .41, .17, 1, 1, 1, -.4)], [cone(.045, .08, 6), PD, M(-.07, .41, .17, 1, 1, 1, -.4)],
  [sph(.025, 8, 6), '#ffffff', M(.045, .34, .29)], [sph(.025, 8, 6), '#ffffff', M(-.045, .34, .29)], [sph(.013, 6, 5), '#111111', M(.047, .343, .31)], [sph(.013, 6, 5), '#111111', M(-.047, .343, .31)],
  [cyl(.032, .03, .13, 7), PD, M(.08, .065, .11)], [cyl(.032, .03, .13, 7), PD, M(-.08, .065, .11)], [cyl(.032, .03, .13, 7), PD, M(.08, .065, -.11)], [cyl(.032, .03, .13, 7), PD, M(-.08, .065, -.11)],
]);
const pigMesh = new THREE.InstancedMesh(pigGeo, lamb(1), MAXP); pigMesh.count = 0; pigMesh.frustumCulled = false; scene.add(pigMesh);
const pigCapGeo = merge([[new THREE.SphereGeometry(.088, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#ffffff', M(0, .375, .19, 1, .8, 1)], [cyl(.07, .07, .012, 12), '#ffffff', M(0, .38, .27, 1, 1, .75)], [sph(.016, 6, 5), '#ffffff', M(0, .45, .19)]]);
const pigCap = new THREE.InstancedMesh(pigCapGeo, lamb(1), MAXP); pigCap.count = 0; pigCap.frustumCulled = false; scene.add(pigCap);
{ const w = new THREE.Color('#fff'); for (const m of [pigCap, pigMesh]) { m.count = MAXP; for (let i = 0; i < MAXP; i++) m.setColorAt(i, w); m.count = 0; } }
const CAPC = { paille: new THREE.Color('#f2c230'), bois: new THREE.Color('#8b5a2b'), brique: new THREE.Color('#c0392b') };
const pigTail = new THREE.InstancedMesh(new THREE.TorusGeometry(.028, .011, 5, 10, Math.PI * 1.6), toon({ color: PD }), MAXP); pigTail.count = 0; pigTail.frustumCulled = false; scene.add(pigTail);
const _cw = new THREE.Vector3(), _tm = new THREE.Matrix4(), _tm2 = new THREE.Matrix4(), _hq = new THREE.Quaternion(), _he = new THREE.Euler();
const grassMesh = new THREE.InstancedMesh(tuftGeo, lamb(0), MAXG * 5);
const treeMesh = new THREE.InstancedMesh(treeGeo, lamb(1), MAXT);
const leafMesh = new THREE.InstancedMesh(leafGeo, lamb(1), MAXT); leafMesh.instanceMatrix = treeMesh.instanceMatrix;
const rabbitMesh = new THREE.InstancedMesh(rabbitGeo, lamb(1), MAXRB);
const CROWC = '#2c2c38', CRB = '#f2a922';
const crowGeo = merge([
  [sph(.09, 10, 8), CROWC, M(0, .13, 0, .85, .8, 1.35)], [sph(.065, 10, 8), CROWC, M(0, .21, .12)],
  [cone(.026, .1, 6), CRB, M(0, .2, .22, 1, 1, 1, Math.PI / 2)],
  [sph(.022, 6, 5), '#ffffff', M(.035, .235, .16)], [sph(.022, 6, 5), '#ffffff', M(-.035, .235, .16)],
  [sph(.012, 6, 5), '#111111', M(.04, .238, .178)], [sph(.012, 6, 5), '#111111', M(-.04, .238, .178)],
  [box(.08, .015, .13), CROWC, M(0, .14, -.16, 1, 1, 1, .35)],
  [cyl(.008, .008, .07, 4), CRB, M(.03, .035, 0)], [cyl(.008, .008, .07, 4), CRB, M(-.03, .035, 0)]
]);
const MAXCR = 12, MAXBV = 6, MAXCA = 22, MAXSC = 8;
const crowMesh = new THREE.InstancedMesh(crowGeo, lamb(1), MAXCR);
const crowWL = new THREE.InstancedMesh(merge([[box(.17, .014, .11), '#1d1d27', M(.085, 0, 0)]]), lamb(1), MAXCR);
const crowWR = new THREE.InstancedMesh(merge([[box(.17, .014, .11), '#1d1d27', M(-.085, 0, 0)]]), lamb(1), MAXCR);
const BVC = '#8a5a32';
const beavGeo = merge([
  [sph(.11, 12, 9), BVC, M(0, .11, 0, 1, .85, 1.35)], [sph(.075, 10, 8), BVC, M(0, .15, .15)],
  [sph(.03, 8, 6), '#3a2414', M(0, .15, .225)], [box(.032, .036, .01), '#ffffff', M(0, .11, .214)],
  [sph(.02, 6, 5), '#ffffff', M(.035, .19, .2)], [sph(.02, 6, 5), '#ffffff', M(-.035, .19, .2)],
  [sph(.011, 6, 5), '#111111', M(.038, .192, .215)], [sph(.011, 6, 5), '#111111', M(-.038, .192, .215)],
  [sph(.02, 6, 5), '#6b4423', M(.05, .21, .13)], [sph(.02, 6, 5), '#6b4423', M(-.05, .21, .13)],
  [sph(.022, 6, 5), '#3a2414', M(.06, .03, .1)], [sph(.022, 6, 5), '#3a2414', M(-.06, .03, .1)], [sph(.026, 6, 5), '#3a2414', M(.07, .03, -.08)], [sph(.026, 6, 5), '#3a2414', M(-.07, .03, -.08)]
]);
const beavMesh = new THREE.InstancedMesh(beavGeo, lamb(1), MAXBV);
const beavTail = new THREE.InstancedMesh(merge([[box(.11, .022, .2), '#4a2f1b', M(0, 0, -.1)], [box(.07, .024, .03), '#3a2414', M(0, 0, -.05)]]), lamb(1), MAXBV);
const beavLog = new THREE.InstancedMesh((() => { const g = cyl(.03, .03, .34, 7); g.rotateZ(Math.PI / 2); return merge([[g, '#a06a35', M(0, 0, 0)], [sph(.031, 6, 5), '#f0cf95', M(.17, 0, 0, .25, 1, 1)], [sph(.031, 6, 5), '#f0cf95', M(-.17, 0, 0, .25, 1, 1)], [sph(.018, 5, 4), '#56b546', M(.06, .03, 0)]]); })(), lamb(1), MAXBV);
const CAC = '#4f9a3c';
const cactGeo = merge([[cyl(.05, .06, .42, 8), CAC, M(0, .21, 0)], [sph(.05, 8, 6), CAC, M(0, .42, 0)],
  [sph(.032, 6, 5), CAC, M(.06, .2, 0, 1.8, 1, 1)], [cyl(.03, .03, .14, 6), CAC, M(.1, .27, 0)], [sph(.03, 6, 5), CAC, M(.1, .34, 0)],
  [sph(.03, 6, 5), CAC, M(-.06, .15, 0, 1.8, 1, 1)], [cyl(.028, .028, .1, 6), CAC, M(-.1, .2, 0)], [sph(.028, 6, 5), CAC, M(-.1, .25, 0)],
  [sph(.022, 6, 5), '#ff7fb0', M(0, .47, 0)]]);
const cactMesh = new THREE.InstancedMesh(cactGeo, lamb(1), MAXCA);
const scGeo = merge([[cyl(.015, .018, .55, 5), '#8b5a2b', M(0, .27, 0)], [box(.36, .02, .02), '#8b5a2b', M(0, .42, 0)], [box(.2, .16, .08), '#c0392b', M(0, .38, 0)],
  [sph(.06, 8, 6), '#f2c230', M(0, .53, 0)], [cone(.07, .1, 8), '#6b4423', M(0, .62, 0)], [cyl(.1, .1, .012, 10), '#6b4423', M(0, .575, 0)],
  [box(.05, .03, .02), '#f2c230', M(.2, .41, 0)], [box(.05, .03, .02), '#f2c230', M(-.2, .41, 0)]]);
const scMesh = new THREE.InstancedMesh(scGeo, lamb(1), MAXSC);
const lodgeGeo = merge([[cone(.42, .38, 9), '#7a5130', M(0, .12, 0)], [cyl(.025, .025, .6, 5), '#5d3a1e', M(.05, .2, 0, 1, 1, 1, 1.1)], [cyl(.025, .025, .55, 5), '#a06a35', M(-.08, .18, .05, 1, 1, 1, -1.2)], [cyl(.022, .022, .5, 5), '#8b5a2b', M(0, .25, -.1, 1, 1, 1, .9)], [sph(.07, 8, 6), '#3a2414', M(0, .05, .33, 1.4, .9, .6)]]);
const damGeo = merge([[box(.64, .06, .06), '#8b5a2b', M(0, .03, -.035)], [box(.6, .06, .06), '#a06a35', M(0, .03, .035)], [box(.56, .06, .06), '#7a4e25', M(0, .09, 0)], [box(.42, .05, .05), '#a06a35', M(0, .14, 0)],
  [cyl(.012, .012, .16, 4), '#5d3a1e', M(.2, .12, 0, 1, 1, 1, .5)], [cyl(.012, .012, .16, 4), '#5d3a1e', M(-.15, .12, 0, 1, 1, 1, -.6)], [sph(.035, 6, 5), '#56b546', M(.1, .06, .07)], [sph(.035, 6, 5), '#56b546', M(-.22, .05, .07)]]);
const rockMesh = new THREE.InstancedMesh(rockGeo, lamb(1), MAXR);
const cargoMesh = new THREE.InstancedMesh(cargoGeo, lamb(0), MAXS);
{ const c = new THREE.Color('#fff');
  for (let i = 0; i < MAXS; i++) { sheepMesh.setColorAt(i, c); cargoMesh.setColorAt(i, c); }
  for (let i = 0; i < MAXW; i++) wolfMesh.setColorAt(i, c);
  for (let i = 0; i < MAXD; i++) dogMesh.setColorAt(i, c);
  for (let i = 0; i < MAXT; i++) leafMesh.setColorAt(i, c);
  for (let i = 0; i < MAXG * 5; i++) { grassMesh.setColorAt(i, c.setHSL(.26 + Math.random() * .06, .65, .42 + Math.random() * .12)); grassBase.push(c.clone()); } }
const toolGeos = [
  merge([[cyl(.018, .02, .36, 6), '#8b5a2b', M(0, .18, 0)], [box(.025, .1, .12), '#9aa3ad', M(0, .32, .055)], [box(.028, .11, .025), '#e9eef2', M(0, .32, .12)]]),
  merge([[cyl(.018, .02, .36, 6), '#8b5a2b', M(0, .18, 0)], [cone(.025, .13, 6), '#6f7680', M(0, .33, .07, 1, 1, 1, Math.PI / 2)], [cone(.025, .13, 6), '#6f7680', M(0, .33, -.07, 1, 1, 1, -Math.PI / 2)], [box(.04, .04, .05), '#555b63', M(0, .33, 0)]]),
  merge([[cyl(.016, .018, .28, 6), '#a06a35', M(0, .14, 0)], [box(.06, .06, .13), '#5d4a3a', M(0, .27, .01)]]),
  merge([[cyl(.016, .016, .7, 6), '#8b5a2b', M(0, .35, 0)], [sph(.04, 10, 8), '#ffd23f', M(0, .71, 0)], [box(.06, .02, .02), '#d62828', M(0, .6, 0)]]),
  merge([[cyl(.015, .017, .46, 6), '#a06a35', M(0, .23, 0)], [box(.02, .03, .2), '#dfe5ea', M(0, .44, .1)], [box(.018, .022, .1), '#dfe5ea', M(0, .41, .22, 1, 1, 1, .5)], [cyl(.01, .01, .08, 5), '#a06a35', M(0, .25, .04, 1, 1, 1, Math.PI / 2)]])
];
const toolMeshes = toolGeos.map(g => new THREE.InstancedMesh(g, lamb(1), 70));
const stumpGeo = merge([[cyl(.06, .085, .12, 9), '#8b5a2b', M(0, .06, 0)], [cyl(.058, .058, .015, 9), '#f0cf95', M(0, .125, 0)], [box(.18, .03, .04), '#7a4e25', M(.12, .015, .05)], [sph(.035, 8, 6), '#56b546', M(-.06, .03, .06)]]);
const stumpMesh = new THREE.InstancedMesh(stumpGeo, lamb(1), MAXT);
const wheatGeo = merge([[cyl(.007, .01, .3, 4), '#ffffff', M(0, .15, 0)], [sph(.022, 6, 5), '#ffffff', M(0, .33, 0, 1, 2.4, 1)], [cyl(.004, .004, .1, 3), '#ffffff', M(.03, .24, 0, 1, 1, 1, .9)]]);
const MAXZO = 160, zoneMesh = new THREE.InstancedMesh((() => { const g = new THREE.CircleGeometry(1, 10); g.rotateX(-Math.PI / 2); return g; })(), new THREE.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), MAXZO);
{ const c = new THREE.Color('#fff'); for (let i = 0; i < MAXZO; i++) zoneMesh.setColorAt(i, c); zoneMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); zoneMesh.frustumCulled = false; zoneMesh.count = 0; scene.add(zoneMesh); }
const ZCOL = { crack: new THREE.Color('#27405e'), bridge: new THREE.Color('#eaf7ff'), calm: new THREE.Color('#9fd8ff'), spring: new THREE.Color('#5fc0ff'), desert: new THREE.Color('#dcc58a'), oasis: new THREE.Color('#43c0d0'), pond: new THREE.Color('#3f9fe0') };
const MAXSO = 14 * 9, soilMesh = new THREE.InstancedMesh((() => { const g = new THREE.CircleGeometry(1, 10); g.rotateX(-Math.PI / 2); return g; })(), new THREE.MeshBasicMaterial({ color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MAXSO);
{ const c = new THREE.Color('#fff'); for (let i = 0; i < MAXSO; i++) soilMesh.setColorAt(i, c); soilMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); soilMesh.frustumCulled = false; soilMesh.count = 0; scene.add(soilMesh); }
const _ashC = new THREE.Color('#3b3532'), _fertC = new THREE.Color('#6b4524'), _wheatC = new THREE.Color('#e8c25a'), _bloomC = new THREE.Color('#ffb3d6'), _bloom2C = new THREE.Color('#fff4a8'), _fireC = new THREE.Color('#ff5a1a');
const MAXFL = 80, flameMesh = new THREE.InstancedMesh((() => { const g = new THREE.ConeGeometry(1, 2.4, 7); g.translate(0, 1.2, 0); return g; })(), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .92, depthWrite: false }), MAXFL);
{ const c = new THREE.Color('#fff'); for (let i = 0; i < MAXFL; i++) flameMesh.setColorAt(i, c); flameMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); flameMesh.frustumCulled = false; flameMesh.count = 0; flameMesh.renderOrder = 3; scene.add(flameMesh); }
const _flC = [new THREE.Color('#ff5a1a'), new THREE.Color('#ffb13b'), new THREE.Color('#ffe14a')];
const MAXWH = 150, wheatMesh = new THREE.InstancedMesh(wheatGeo, lamb(1), MAXWH);
{ const c = new THREE.Color('#fff'); for (let i = 0; i < MAXWH; i++) wheatMesh.setColorAt(i, c); }
const hulls = [];
for (const m of [sheepMesh, wolfMesh, dogMesh, grassMesh, treeMesh, rockMesh, cargoMesh, stumpMesh, wheatMesh, leafMesh, rabbitMesh, crowMesh, crowWL, crowWR, beavMesh, beavTail, beavLog, cactMesh, scMesh, ...toolMeshes]) { m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; scene.add(m); }
for (const [m, n, th] of [[sheepMesh, MAXS, .018], [wolfMesh, MAXW, .018], [dogMesh, MAXD, .018], [pigMesh, MAXP, .018], [pigTail, MAXP, .012], [pigCap, MAXP, .012], [treeMesh, MAXT, .02], [rockMesh, MAXR, .02], [cargoMesh, MAXS, .015], [stumpMesh, MAXT, .02], [leafMesh, MAXT, .02], [rabbitMesh, MAXRB, .016], [crowMesh, MAXCR, .014], [crowWL, MAXCR, .01], [crowWR, MAXCR, .01], [beavMesh, MAXBV, .016], [beavTail, MAXBV, .012], [beavLog, MAXBV, .012], [cactMesh, MAXCA, .016], [scMesh, MAXSC, .012], ...toolMeshes.map(m => [m, 70, .012])]) {
  const h = new THREE.InstancedMesh(m.geometry, hullMat(th), n); h.instanceMatrix = m.instanceMatrix; h.frustumCulled = false; h.count = 0; scene.add(h); hulls.push([m, h]);
}
/* une couleur écrite en texte n'est déchiffrée qu'une fois */
{ const lu = new Map(), dec = THREE.Color.prototype.setStyle; THREE.Color.prototype.setStyle = function (t) { const c = lu.get(t); if (c) { this.r = c[0]; this.g = c[1]; this.b = c[2]; return this; } dec.call(this, t); if (lu.size < 3000) lu.set(t, [this.r, this.g, this.b]); return this; }; }
/* vers la carte graphique, on n'envoie que les exemplaires montrés, pas toute la réserve ; et ce qui est vide ne se dessine pas */
class CarteGraphique {
  L = [];
  n = 0;
  pas = 0;

  trier() {
  if (this.pas-- <= 0) { this.pas = 90; this.L = []; scene.traverse(m => { if (m.isInstancedMesh) { const A = [m.instanceMatrix]; if (m.instanceColor) A.push(m.instanceColor); for (const k in m.geometry.attributes) { const a = m.geometry.attributes[k]; if (a.isInstancedBufferAttribute) A.push(a); } this.L.push([m, A]); } }); }
  const n = ++this.n;
  for (const [m, A] of this.L) { m.layers.mask = m.count ? 1 : 0; if (m.count) for (const a of A) { if (a._gn !== n) { a._gn = n; a._gc = m.count; } else if (m.count > a._gc) a._gc = m.count; } }
  for (const [m, A] of this.L) if (m.count) for (const a of A) { if (a._gv === n || a._gn !== n) continue; a._gv = n; const c = Math.min(a._gc, a.count);
    if (a._ver === undefined) { a._ver = a.version; a._haut = a.count; } /* premier envoi : tout */
    if (a.version !== a._ver) a._haut = c; else if (c > a._haut) { a._haut = c; a.needsUpdate = true; } else continue;
    a._ver = a.version; a.updateRange.offset = 0; a.updateRange.count = c >= a.count ? -1 : c * a.itemSize; }
}
}
const GPU = new CarteGraphique();
 
const syncHulls = () => { for (const [m, h] of hulls) h.count = m.count; };

const matCache = {}; const mat = c => matCache[c] || (matCache[c] = toon({ color: c }));
const vcMat = toon({ vertexColors: true });
const part = (geo, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat(color)); m.position.set(x, y, z); return m; };
class Geometries {
  totemPole = cyl(.025, .03, .44, 8);
  totemStone = sph(.07, 10, 8);
  wall = cyl(.22, .22, .24, 20);
  roof = cone(.32, .34, 20);
  knob = sph(.04, 8, 6);
  door = box(.09, .15, .03);
  win = box(.05, .05, .02);
  pole = cyl(.012, .012, .5, 6);
  flag = box(.006, .1, .17);
  stake = merge([[cyl(.035, .035, .3, 7), '#a8743f', M(0, 0, 0)], [cone(.035, .09, 7), '#c89660', M(0, .195, 0)]]);
  seg = box(.12, .34, .36);
  leg = cyl(.025, .025, .7, 6);
  plat = box(.32, .06, .32);
  rail = box(.32, .08, .02);
  tRoof = cone(.25, .26, 14);
  awn = box(.46, .04, .34);
  stripe = box(.07, .045, .345);
  table = box(.38, .1, .2);
  sPost = cyl(.015, .015, .3, 6);
  crate = box(.1, .1, .1);
  scaffold = new THREE.EdgesGeometry(box(.5, 1, .5)).translate(0, .5, 0);
  mound = sph(.35, 16, 10);
  bone = box(.03, .03, .16);
  tent = cone(.2, .44, 7);
  totem = cyl(.04, .05, .8, 6);
  skull = sph(.08, 10, 8);

  poserHutte(scale, flag) {
  const g = new THREE.Group();
  g.add(ink(part(this.wall, '#f3e2bd', 0, .12, 0), 1.06));
  g.add(ink(part(this.roof, '#e3b04e', 0, .41, 0), 1.06));
  g.add(ink(part(this.knob, '#b98428', 0, .585, 0), 1.2));
  g.add(part(this.door, '#6b3f1f', 0, .085, .214));
  const w = new THREE.Mesh(this.win, new THREE.MeshBasicMaterial({ color: '#ffd66b' })); w.position.set(.15, .15, .158); w.rotation.y = .75; g.add(w);
  if (flag) { g.add(part(this.pole, '#6b3f1f', 0, .78, 0)); g.add(ink(part(this.flag, flag, 0, .96, .085), 1.15)); }
  g.scale.setScalar(scale); return g;
}

  poserTour(flag) {
  const g = new THREE.Group();
  for (const [a, b] of LEGS) g.add(ink(part(this.leg, '#8b5a2b', a * .1, .35, b * .1), 1.2));
  g.add(ink(part(this.plat, '#a8743f', 0, .7, 0), 1.08));
  for (const s of [-1, 1]) { const r = ink(part(this.rail, '#8b5a2b', 0, .77, s * .15), 1.1); g.add(r); const r2 = ink(part(this.rail, '#8b5a2b', s * .15, .77, 0), 1.1); r2.rotation.y = Math.PI / 2; g.add(r2); }
  g.add(ink(part(this.tRoof, '#e3b04e', 0, 1.0, 0), 1.08));
  g.add(part(this.pole, '#6b3f1f', 0, 1.25, 0)); g.add(ink(part(this.flag, flag, 0, 1.43, .085), 1.15));
  g.scale.setScalar(1.5); return g;
}

  poserMarche(top) {
  const g = new THREE.Group();
  g.add(ink(part(this.awn, top, 0, .33, 0), 1.06));
  for (const x of [-.14, 0, .14]) g.add(part(this.stripe, '#ffffff', x, .332, 0));
  g.add(ink(part(this.table, '#a8743f', 0, .1, 0), 1.08));
  for (const [a, b] of LEGS) g.add(part(this.sPost, '#6b3f1f', a * .2, .16, b * .15));
  for (const [x, c] of [[-.26, '#8a5a32'], [.27, '#a9a9a9'], [0, '#f1e2b0']]) g.add(ink(part(this.crate, c, x, .05, x ? .22 : -.24), 1.12));
  g.scale.setScalar(1.7); return g;
}

  maillage() { return ink(new THREE.Mesh(this.stake, vcMat), 1.14); }
}
const G = new Geometries();
 
 
 
 
const UP = new V3(0, 1, 0), _m4b = new THREE.Matrix4(), _x = new V3(), _z = new V3();
function place(o, p, lift = 0) { o.position.copy(p).multiplyScalar(R * (1 + Math.max(H(p), 0)) + lift); o.quaternion.setFromUnitVectors(UP, p); }
function placeT(o, p, t, lift = 0) { place(o, p, lift); _z.copy(t); _x.crossVectors(p, _z).normalize(); _z.crossVectors(_x, p); _m4b.makeBasis(_x, p, _z); o.quaternion.setFromRotationMatrix(_m4b); }
const clouds = [];
{ const cg = sph(1, 16, 12), cm = toon({ color: '#ffffff' });
  for (let i = 0; i < 9; i++) {
    const piv = new THREE.Object3D(), g = new THREE.Group(), d = randDir();
    g.position.copy(d).multiplyScalar(R * rnd(1.34, 1.45)); g.quaternion.setFromUnitVectors(UP, d);
    for (let k = 0; k < 5; k++) { const s = ink(new THREE.Mesh(cg, cm), 1.1); const r = rnd(.32, .55); s.scale.set(r * 1.25, r * .75, r); s.position.set(rnd(-.75, .75), rnd(-.05, .15), rnd(-.35, .35)); g.add(s); }
    piv.add(g); scene.add(piv); clouds.push({ piv, ax: randDir(), sp: rnd(.008, .025) });
  } }

