/* ================= v353 et v354 : arbre par arbre =================
   Cinq façons d'être un arbre : le chêne s'étale, le tremble monte, l'orme s'ouvre en vase, le hêtre s'arrondit, le merisier penche. Chacun a son écorce.
   L'automne, chacun choisit son jour et sa couleur ; les feuilles s'en vont houppe par houppe, et l'on découvre les branches. Quelques-uns gardent les leurs, brunes, jusqu'au printemps. */
class ArbreParArbre extends Systeme {
  st = { rougis: 0, nus: 0, feuilles: 0 };
  t = 0;

  constructor() {
    super('APA');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
  }

  static hasard(t, n) {
    const x = Math.abs(t.r * (17.31 + n * 23.7) + n * 0.618);
    return x - Math.floor(x);
  }

  /* 0 chêne, 1 tremble, 2 orme, 3 hêtre, 4 merisier */
  static port(t) {
    return t.pt ?? (t.pt = Math.floor(ArbreParArbre.hasard(t, 1) * 5) % 5);
  }

  static saison() {
    return ecosysteme.si + ecosysteme.f;
  }

  /* là où il fait toujours chaud, les feuilles restent */
  static caduc(t) {
    return 1 - humeurDuClimat(t);
  }

  /* la part de feuilles déjà tombées */
  static nudite(t) {
    const c = ArbreParArbre.caduc(t);
    if (c < 0.1) return 0;
    const s = ArbreParArbre.saison(),
      h = ArbreParArbre.hasard(t, 2),
      n = s < 1 ? 1 - Sphere.adoucir(0.06 + 0.2 * h, 0.34 + 0.2 * h, s) : s < 2 ? 0 : Sphere.adoucir(2.36 + 0.28 * h, 2.72 + 0.26 * h, s);
    return n * c * (ArbreParArbre.garde(t) ? 0.45 : 1);
  }

  /* les hêtres et les jeunes chênes gardent leurs feuilles mortes */
  static garde(t) {
    const p = ArbreParArbre.port(t);
    return (p === 3 || p === 0) && ArbreParArbre.hasard(t, 3) < 0.3;
  }

  /* combien la couleur a pris */
  static rousseur(t) {
    const s = ArbreParArbre.saison(),
      h = ArbreParArbre.hasard(t, 2);
    if (s >= 2) return Sphere.adoucir(1.98 + 0.3 * h, 2.2 + 0.32 * h, s) * ArbreParArbre.caduc(t);
    return s < 0.2 && ArbreParArbre.garde(t) ? ArbreParArbre.caduc(t) : 0;
  }

  /* la même forme que dans la matière, pour poser quelque chose dans les branches */
  static deformer(x, y, z, p, b) {
    if (b !== undefined) [x, y, z] = Houppes.placer(x, y, z, p, b);
    const u = clamp((y - 0.2) / 0.22, 0, 1),
      k = u * u * (3 - 2 * u),
      h = Math.max(0, y - 0.3),
      l = p === 0 ? 1 + 0.2 * k : p === 1 ? 1 - 0.3 * k : p === 2 ? 0.92 + 1.1 * h : p === 3 ? 1 + 0.06 * k : 1;
    return [x * l + (p === 4 ? 0.3 * k * h + 0.04 * k : 0), y + [-0.1 * k, 0.42, 0.1, 0.16, 0][p] * h, z * l];
  }

  /* où s'arrête vraiment la cime, à l'aplomb du tronc : chaque essence a la sienne, et l'hiver elle descend avec les feuilles */
  static cime(t) {
    const p = ArbreParArbre.port(t),
      n = t.sap ? 0 : Math.round(ArbreParArbre.nudite(t) * 20),
      C = ArbreParArbre.cimes[p];
    return C[n] ?? (C[n] = ArbreParArbre.mesurerLaCime(p, n / 20));
  }

  static cimes = [[], [], [], [], []];

  static mesurerLaCime(p, nu) {
    const P = leafGeo.attributes.position,
      B = leafGeo.attributes.aBl,
      I = leafGeo.index,
      n = I ? I.count : P.count,
      reste = [
        [0.5, 0.98],
        [0.2, 0.66],
        [0.36, 0.82],
        [0.02, 0.46]
      ].map(([a, b]) => 1 - Sphere.adoucir(a, b, nu)),
      point = i => {
        const v = I ? I.getX(i) : i,
          b = B.getX(v),
          o = Houppes.ORIGINE[b],
          r = reste[b];
        return ArbreParArbre.deformer(o[0] + (P.getX(v) - o[0]) * r, o[1] + (P.getY(v) - o[1]) * r, o[2] + (P.getZ(v) - o[2]) * r, p, b);
      };
    let y = 0.5;
    /* le plus haut des triangles que traverse la verticale */
    for (let i = 0; i < n; i += 3) {
      const [a, b, c] = [point(i), point(i + 1), point(i + 2)],
        d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]);
      if (Math.abs(d) < 1e-9) continue;
      const u = ((b[2] - c[2]) * -c[0] + (c[0] - b[0]) * -c[2]) / d,
        v = ((c[2] - a[2]) * -c[0] + (a[0] - c[0]) * -c[2]) / d;
      if (u >= 0 && v >= 0 && u + v <= 1) y = Math.max(y, u * a[1] + v * b[1] + (1 - u - v) * c[1]);
    }
    return y;
  }

  /* la couleur du feuillage ; la forme de l'arbre et ce qu'il a perdu voyagent avec elle */
  feuillage(t, c) {
    const r = ArbreParArbre.rousseur(t);
    if (r > 0) {
      const p = APC[ArbreParArbre.port(t)],
        s = ArbreParArbre.saison();
      _apA.copy(p[ArbreParArbre.hasard(t, 4) < 0.5 ? 0 : 1]).lerp(p[2], s >= 2 && s < 3 ? Sphere.adoucir(0.55, 1, s - 2) : 1);
      c.lerp(_apA, r * 0.95);
    }
    return c;
  }

  coder(t, c, nu) {
    c.r += 4 * ArbreParArbre.port(t);
    c.g += 4 * Math.round(nu * 20);
    return c;
  }

  ecorce(t, c) {
    c.copy(APE[ArbreParArbre.port(t)]);
    c.multiplyScalar(0.92 + 0.16 * ArbreParArbre.hasard(t, 5));
    if (ecosysteme.snow) c.lerp(_apN, ecosysteme.snow * 0.22 * ArbreParArbre.caduc(t));
    if (t.wet > 0) c.multiplyScalar(0.86);
    return this.coder(t, c, ArbreParArbre.nudite(t));
  }

  vivre(dt) {
    if (relief.play || (this.t -= dt) > 0) return;
    this.t = 0.12;
    const s = ArbreParArbre.saison();
    if (s < 2.3 || s >= 3 || positionDeVue.d > 17) return;
    /* une rafale en emporte davantage */
    for (let i = 0; i < 5; i++) {
      const t = pick(arbres);
      if (!t || t.dead || t.amt < 1 || t.p.dot(contemplation.vc) < 0.975) continue;
      const n = ArbreParArbre.nudite(t);
      if (n < 0.03 || n > 0.93 || Math.random() > 0.35 + 0.5 * leVent + 2 * rafaleEn(t.p)) continue;
      const q = Sphere.decaler(t.p, rnd(0, 0.02) * t.s, rnd(0, TAU), _apP);
      lancerParticule(
        0,
        _apV.copy(q).multiplyScalar(Planete.rayonDuSol(q) + Dessin.cime(t) * rnd(0.5, 0.95)),
        q,
        0.09 * leVent,
        -0.09,
        3.6,
        0.017,
        '#' + APC[ArbreParArbre.port(t)][0].getHexString(),
        0
      );
      this.st.feuilles++;
    }
  }

  /* les arbres de la vue parlent quand ils ont quelque chose à dire */
  relire(L) {
    const s = ArbreParArbre.saison();
    if (s >= 1 && s < 2.05) return;
    for (const o of L) {
      const t = o.o;
      if (o.k !== 'arbre' || !t || t.r === undefined || t.sap || ArbreParArbre.caduc(t) < 0.5) continue;
      const n = ArbreParArbre.nudite(t),
        r = ArbreParArbre.rousseur(t),
        p = ArbreParArbre.port(t);
      if (n > 0.9) o.t = s < 1 ? 'Des bourgeons, encore fermés' : 'On voit enfin comment il est fait';
      else if (s < 1 && n > 0.1) o.t = 'Les premières feuilles. Elles sont encore pliées';
      else if (s >= 3) o.t = 'Il a gardé ses feuilles mortes. Elles tomberont quand les neuves pousseront';
      else if (n > 0.1) o.t = 'Il se défait, une branche après l’autre';
      else if (r > 0.3)
        o.t = [
          'Un chêne qui roussit sans se presser',
          'Un tremble tout en or, qui frissonne',
          'Un orme, jaune comme du miel',
          'Un hêtre en cuivre',
          'Un merisier, le premier à rougir'
        ][p];
    }
  }
}
const arbreParArbre = new ArbreParArbre();
const _apA = new THREE.Color(),
  _apE = new THREE.Color(),
  _apN = new THREE.Color(1.7, 2.6, 5),
  _apP = new V3(),
  _apV = new V3();
/* deux couleurs d'automne, et celle de la fin */
const APC = [
    ['#c9772e', '#a8622c', '#7d5532'],
    ['#f2c832', '#f7da4e', '#c9a13c'],
    ['#e6bd45', '#d3b84a', '#a88a44'],
    ['#dc7a2c', '#e8952f', '#a4602f'],
    ['#c8321f', '#e0522a', '#8f3a2a']
  ].map(l => l.map(c => new THREE.Color(c))),
  /* l'écorce, par rapport au brun d'avant */
  APE = [
    [0.8, 0.88, 1.15],
    [1.3, 1.85, 3.2],
    [0.98, 1.12, 1.6],
    [1.04, 1.52, 2.9],
    [0.98, 0.8, 1.05]
  ].map(c => new THREE.Color(...c));
/* la forme et les feuilles perdues : lues dans la couleur de chaque arbre */
Houppes.numeroter(leafGeo);
const apForme = (m, role) => {
  const avant = m.onBeforeCompile,
    cle = m.customProgramCacheKey;
  m.onBeforeCompile = sh => {
    avant(sh);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aBl; varying float vNu, vPo; varying vec3 vLp;' + Houppes.TABLE)
      .replace(
        '#include <color_vertex>',
        `#include <color_vertex>
  vPo = floor(instanceColor.r * .25 + .001); vNu = floor(instanceColor.g * .25) * .05; vLp = position;
  vColor.xyz = ${role.startsWith('contour') ? 'vec3(1.)' : 'color.xyz * (instanceColor - vec3(4. * vPo, 80. * vNu, 0.))'};`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  ${
    role === 'feuilles' || role === 'contour'
      ? ''
      : /* l'été les branches se tiennent au-dedans ; elles s'étirent quand les feuilles s'en vont */ `if (position.y > .345) { ${role === 'contourTronc' ? 'transformed -= normalize(normal) * .012;' : ''} transformed = mix(vec3(0., .4, 0.), transformed, mix(.66, 1., smoothstep(.3, .9, vNu))); }`
  }
  ${role === 'feuilles' || role === 'contour' ? Houppes.GL : 'transformed.xz *= mix(1., vPo < .5 ? 1.16 : vPo < 1.5 ? .84 : vPo < 2.5 ? 1.06 : vPo < 3.5 ? 1. : .92, smoothstep(.36, .2, transformed.y));'}
  { float ay = transformed.y, ak = smoothstep(.2, .42, ay), ah = max(0., ay - .3);
    if (vPo < .5) { transformed.xz *= 1. + .2 * ak; transformed.y -= .05 * ak * ah * 2.; }
    else if (vPo < 1.5) { transformed.xz *= 1. - .3 * ak; transformed.y += .42 * ah; }
    else if (vPo < 2.5) { transformed.xz *= .92 + 1.1 * ah; transformed.y += .1 * ah; }
    else if (vPo < 3.5) { transformed.xz *= 1. + .06 * ak; transformed.y += .16 * ah; }
    else transformed.x += .3 * ak * ah + .04 * ak; }`
      );
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vNu, vPo; varying vec3 vLp;');
    if (role === 'tronc')
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  { float aa = atan(vLp.x, vLp.z), ab = 1.;
    if (vPo > .5 && vPo < 1.5) { float r = floor(vLp.y * 46.), c = fract(sin(r * 91.7) * 437.5); ab = 1. - .62 * step(.55, c) * step(abs(fract(vLp.y * 46.) - .5), .2) * smoothstep(.25, .3, .5 + .5 * sin(aa * 2. + c * 40.)); }
    else if (vPo < .5 || (vPo > 1.5 && vPo < 2.5)) { float w = sin(aa * 9. + 2.2 * sin(vLp.y * 38.)); ab = 1. - .34 * smoothstep(.45, .8, w); }
    else if (vPo > 3.5) ab = 1. - .3 * step(.72, fract(vLp.y * 31. + .12 * sin(aa * 3.)));
    diffuseColor.rgb *= ab; }`
      );
  };
  m.customProgramCacheKey = () => cle.call(m) + 'arbre' + role;
  m.needsUpdate = true;
};
for (const [m, role] of [
  [treeMesh, 'tronc'],
  [leafMesh, 'feuilles']
]) {
  m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MAXT * 3).fill(1), 3);
  m.instanceColor.setUsage(THREE.DynamicDrawUsage);
  apForme(m.material, role);
  for (const [a, h] of hulls)
    if (a === m) {
      h.instanceColor = m.instanceColor;
      apForme(h.material, role === 'tronc' ? 'contourTronc' : 'contour');
    }
}
arbreParArbre.brancher();
