/* ---------- Scène : rendu BD (aplats cernés) ---------- */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
const SUR_TELEPHONE = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600;
const performances = {
  max: Math.min(devicePixelRatio, SUR_TELEPHONE ? 1.5 : 2),
  pr: 0,
  acc: 0,
  n: 0,
  slowT: 0,
  fastT: 0,
  fps: 60,
  lowFx: SUR_TELEPHONE
};
performances.pr = performances.max;
renderer.setPixelRatio(performances.pr);
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 500);
const sun = new THREE.DirectionalLight('#fff4d6', 1.0);
scene.add(sun);
const amb = new THREE.AmbientLight('#7d8fd0', 0.55);
scene.add(amb);
const AMB = 0.55;
const directionDuSoleil = new V3(1, 0.35, 0).normalize();
const GM = new THREE.DataTexture(new Uint8Array([105, 105, 105, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat);
GM.minFilter = GM.magFilter = THREE.NearestFilter;
GM.generateMipmaps = false;
GM.needsUpdate = true;
/* les mêmes trois tons pour le sol, mais fondus l'un dans l'autre : sur une grande pente douce, un palier net découperait des plaques */
const GMSOL = (() => {
  const n = 64,
    d = new Uint8Array(n * 4),
    fondu = (x, c) => {
      const u = Math.min(1, Math.max(0, (x - c) / 0.26 + 0.5));
      return u * u * (3 - 2 * u);
    };
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) / n,
      v = 105 + 80 * fondu(x, 1 / 3) + 70 * fondu(x, 2 / 3);
    d.set([v, v, v, 255], i * 4);
  }
  const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
})();
const NIGHT_U = { value: directionDuSoleil };
class SouffleVivant {
  value = 0;

  nuancer(sh, vie) {
    sh.uniforms.uVie = this;
    sh.uniforms.uVent = VENT;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + VIEU)
      .replace('#include <begin_vertex>', '#include <begin_vertex>' + (vie || VIE_SIMPLE));
  }
}
const souffleVivant = new SouffleVivant();
const VENT = { value: 0 };
/* aO : hauteur de l'œil, est-ce un œil, ampleur du souffle ; le vent y met les plumes en épis (VEPIS ; pour les bêtes articulées, c'est pelage.js). Absent d'un modèle, il vaut zéro : rien ne bouge */
const VIEU = 'attribute vec3 aO; attribute float aId; uniform float uVie; uniform float uVent; varying float vOe;\n',
  VIEGL = `
#if __VERSION__ >= 300
float vId = aId > .5 ? aId - 1. : float(gl_InstanceID);
#else
float vId = aId;
#endif
vOe = 0.;
if (aO.y < -11.5) {
#ifdef USE_INSTANCING
  /* le poignet d'une aile (poignets.js) : la main traîne derrière le bras, et se replie quand l'aile remonte */
  float is = sign(aO.x), ia = dot(normalize(instanceMatrix[0].xyz), normalize(instanceMatrix[3].xyz)) * is, ie = (ia > 0. ? .95 * ia : .5 * ia * smoothstep(.93, .8, -ia)) * aO.z, il = abs(aO.x), id = (transformed.x * is - il) / il;
  ie *= smoothstep(-.25, .35, id); id = max(0., id) * il; float ic = cos(ie), im = sin(ie), ir = max(0., ie) * .55;
  transformed.x -= is * id * (1. - ic * cos(ir)); transformed.y -= id * im; transformed.z -= id * sin(ir);
#endif
}
else if (aO.y < -9.5) {
#ifdef USE_INSTANCING
  float bk = length(instanceMatrix[0].xyz) / max(1e-5, length(instanceMatrix[2].xyz)) - 1., ba = (bk < -.09 ? clamp(-.1 - bk, 0., .04) * 36. : clamp(bk, -.08, .08) / .04 * (aO.y < -10.5 ? -1. : 1.)), bc = cos(ba), bs = sin(ba); vec2 bq = vec2(transformed.y - aO.x, transformed.z - aO.z); transformed.x /= 1. + bk; transformed.y = aO.x + bc * bq.x - bs * bq.y; transformed.z = aO.z + bc * bq.y + bs * bq.x;
#endif
}
else if (aO.y < -8.) {
#ifdef USE_INSTANCING
  /* le genou (genoux.js) : le pli voyage dans la largeur de la patte, qu'on lui rend ici */
  float gk = clamp(length(instanceMatrix[0].xyz) / max(1e-5, length(instanceMatrix[2].xyz)) - 1., 0., .34), ga = gk / .12 * smoothstep(aO.z, -aO.z, transformed.y - aO.x), gc = cos(ga), gs = sin(ga); vec2 gq = vec2(transformed.y - aO.x, transformed.z); transformed.x /= 1. + gk; transformed.y = aO.x + gc * gq.x - gs * gq.y; transformed.z = gc * gq.y + gs * gq.x;
#endif
}
else if (aO.y < -5.) { float vq = uVie * .55 + vId * 1.37 + aO.x * .31, vf = fract(vq), vh = fract(sin(floor(vq) * 12.9898 + vId * 4.1 + aO.x) * 43758.5), oa = (vh > .55 ? .75 : -.12) * smoothstep(0., .12, vf) * smoothstep(1., .8, vf) + (vh < .2 ? .5 * abs(sin(vf * 25.)) * step(vf, .25) : 0.), c = cos(oa), s = sin(oa); vec2 q = vec2(transformed.y - aO.z, transformed.z - .08); transformed.y = aO.z + c * q.x + s * q.y; transformed.z = .08 - s * q.x + c * q.y; transformed.x += aO.x * max(0., oa) * q.x * .35; }
else if (aO.y < -1.5) {
#ifdef USE_INSTANCING
  float vp = aO.x + dot(instanceMatrix[3].xyz, vec3(3.1, 1.7, 2.3));
  if (aO.y > -2.5) transformed += normal * aO.z * (.35 + uVent) * (sin(uVie * 3.1 + vp) + .6 * sin(uVie * 7.3 + vp * 2.));
  else if (aO.y > -3.5) { float vb = aO.z * (.25 + uVent), vs = sin(uVie * 1.5 + dot(instanceMatrix[3].xyz, vec3(3.1, 1.7, 2.3)) + aO.x * .12); transformed.x += vb * (vs + .3 * sin(uVie * 4.1 + aO.x)); transformed.z += vb * .6 * cos(uVie * 1.2 + vp * .3); transformed.y -= vb * vs * vs * .3; }
  else { float vr = length(instanceMatrix[1].xyz) / max(1e-5, length(instanceMatrix[0].xyz)), vu = clamp((vr - 1.) / (1.6 + .65 * vr), 0., 1.), vl = length(transformed.xz), vt = vl - .005, va = vu * 1.42; vec2 vd = transformed.xz / max(1e-5, vl); transformed.xz = vd * (.005 - .002 * vu + vt * cos(va)) / (1. - .65 * vu); transformed.y = (transformed.y + vt * sin(va)) / (1. + 1.6 * vu); }
#endif
}
else if (aO.y > .5) { float vt = uVie / 4.6 + vId * .371, vf = fract(vt), vb = step(vf, .032) + step(.06, vf) * step(vf, .085) * step(.6, fract(vt * .37)); float vd = VDORT; transformed.y = aO.x + (transformed.y - aO.x) * mix(1., .1, vd); vOe = 1. - vd; }
else if (aO.z > 0.) { float pe = fract(sin(dot(floor(position * 90. + .5), vec3(12.9, 78.2, 37.7))) * 4375.5); transformed += normal * aO.z * (sin(uVie * 1.9 + vId * 1.7) + clamp(uVent - .65, 0., .9) * VEPIS * pe * pe * (1. + .4 * sin(uVie * 11. + pe * 30.))); }
`;
const VIE_SIMPLE = VIEGL.replace('VDORT', 'vb').replace('VEPIS', '3.2');
/* v91, la lumière : uLu = force, éclat de la lune, éclair ; uNu ombres de nuages ; uPt/uPc lueurs ; uTs teinte de saison */
const LUN = SUR_TELEPHONE ? 4 : 8,
  LUPN = SUR_TELEPHONE ? 2 : 5,
  LUX = { value: new THREE.Vector4(0, 0, 0, 0) },
  LUP = { value: new THREE.Vector2(0, 0) },
  LUO = { value: Array.from({ length: LUN }, () => new THREE.Vector4(0, 0, 0, 0)) },
  LUA = { value: Array.from({ length: LUPN }, () => new THREE.Vector4(0, 0, 0, 0)) },
  LUB = { value: Array.from({ length: LUPN }, () => new V3()) },
  LUW = { value: new THREE.Color('#ffffff') };
const LUEC = { value: new THREE.Vector4(0, 1, 0, 0) },
  LUGL = `
    if (uLu.x > .001) { float lk = min(uLu.x, 1.5); vec3 lw = normalize(vWP), lb = gl_FragColor.rgb; float jr = 1. - nt;
      float om = 0., lwb = .014 * sin(vWP.x * 4.3 + vWP.z * 3.1) + .011 * sin(vWP.y * 6.1 - vWP.x * 2.7); for (int i = 0; i < ${LUN}; i++) if (uNu[i].w > 0.) om = max(om, smoothstep(uNu[i].w, uNu[i].w * .72, distance(lw, uNu[i].xyz) + lwb)); if (length(vWP) < 12.2) gl_FragColor.rgb *= mix(vec3(1.), vec3(.66, .72, .86), om * smoothstep(.0, .2, nd) * min(lk, 1.2));
      float go = smoothstep(.46, .16, nd) * smoothstep(-.03, .1, nd), ro = smoothstep(.12, .0, nd) * smoothstep(-.12, -.01, nd), bl = smoothstep(.0, -.09, nd) * smoothstep(-.3, -.13, nd);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(1.13, .99, .76) + vec3(.035, .016, 0.), go * .55 * lk); gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(1.13, .84, .95) + vec3(.05, .004, .035), ro * .55 * lk); gl_FragColor.rgb += (gl_FragColor.rgb * .35 + .02) * vec3(.08, .2, .46) * bl * lk;
      float lu = smoothstep(.05, .9, -nd); gl_FragColor.rgb *= 1. + nt * lk * (uLu.y * (.22 + .5 * lu) - .2); gl_FragColor.rgb += vec3(.008, .014, .04) * nt * uLu.y * lk;
#ifdef TOON
      /* sous la lune, une laine blanche reste une laine, et la neige de la neige : claires, mais pas fluorescentes */
#ifdef SOLP
      const float ng = .44, nh = .4, ne = .3;
#else
      const float ng = .4, nh = .24, ne = .2;
#endif
      { float mx = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b)), my = mx > ng ? ng + nh * (1. - exp((ng - mx) / nh)) : mx; vec3 nc = gl_FragColor.rgb * my / max(mx, .001); nc = mix(nc, vec3(dot(nc, vec3(.3, .59, .11))) * vec3(.93, 1., 1.16), ne + .15 * smoothstep(.35, .8, mx)); gl_FragColor.rgb = mix(gl_FragColor.rgb, nc, nt); }
      { vec3 sv = normalize((viewMatrix * vec4(uSun, 0.)).xyz); float fr = 1. - max(0., dot(normal, normalize(vViewPosition))); fr = smoothstep(.62, .82, fr); float fs = smoothstep(.05, .5, dot(normal, sv)); gl_FragColor.rgb += vec3(1., .74, .38) * fr * fs * (go + ro) * .38 * lk; float fm = smoothstep(.05, .5, dot(normal, -sv)); gl_FragColor.rgb += vec3(.3, .42, .75) * fr * fm * nt * uLu.y * .5 * lk;
#ifndef SOLP
        /* à contre-jour : le corps s'assombrit un peu, son bord prend feu */
        vec3 vq = normalize(vViewPosition); float bj = smoothstep(.1, .8, dot(-vq, sv)) * jr * smoothstep(-.06, .1, nd), f2 = pow(1. - max(0., dot(normal, vq)), 2.6); gl_FragColor.rgb *= 1. - .2 * bj * (1. - f2) * (go + ro * .5); gl_FragColor.rgb += mix(vec3(1., .95, .8), vec3(1., .74, .36), min(1., go + ro)) * f2 * bj * (.3 + .55 * (go + ro)) * lk;
#endif
      }
#endif
      if (nt > .05) for (int i = 0; i < ${LUPN}; i++) if (uPt[i].w > 0.) { float a = smoothstep(uPt[i].w, 0., distance(vWP, uPt[i].xyz)); gl_FragColor.rgb += (lb * 1.6 + .03) * uPc[i] * a * a * nt; }
      gl_FragColor.rgb *= mix(vec3(1.), uTs, min(lk, 1.) * jr); gl_FragColor.rgb += lb * vec3(.75, .85, 1.1) * uLu.z * (.35 + nt) * lk;
      /*LUEAU*/ if (uAir.w > .01) { float ax = (distance(cameraPosition, vWP) - uAid.x) / uAid.y; gl_FragColor.rgb = mix(gl_FragColor.rgb, uAir.rgb, uAir.w * smoothstep(.12, 1.15, ax) * step(length(vWP), 14.)); }
      vec3 hx = max(gl_FragColor.rgb - .84, 0.); gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(.84)) + .15 * (1. - exp(-hx / .15)); }`;
/* le chemin de lumière sur la mer : soleil bas, ou pleine lune */
const luEau = sh => {
  sh.fragmentShader = sh.fragmentShader.replace(
    '/*LUEAU*/',
    `{ vec3 vv = normalize(cameraPosition - vWP), wq = vWP * 5.2; vec3 wn = normalize(lw + .085 * vec3(sin(wq.x * 1.7 + uWt * 1.6 + 1.5 * sin(wq.z * 1.3)), sin(wq.y * 1.9 - uWt * 1.3 + 1.4 * sin(wq.x * 1.1)), sin(wq.z * 1.8 + uWt * 1.1 + 1.6 * sin(wq.y * 1.2)))), rr = reflect(-vv, wn);
        float sp = smoothstep(.955, .985, dot(rr, uSun)) * smoothstep(.8, .25, nd) * smoothstep(-.1, .03, nd), sg = smoothstep(.6, 1., dot(reflect(-vv, lw), uSun)) * (go + ro); gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(1.05, .8, .62) + vec3(.42, .2, .04), min(1., sg * .7 * lk)) + vec3(1., .82, .45) * sp * .8 * lk; float sm = smoothstep(.955, .985, dot(rr, -uSun)) * nt * uLu.y; gl_FragColor.rgb += vec3(.62, .74, 1.) * sm * .5 * lk; }`
  );
};
/* ce qu'il y a de lumière à renvoyer pour un œil : la lune, et un peu d'étoiles */
const LUOL = { value: 1 };
/* l'air entre l'œil et les choses (couleur-de-l-air.js) : sa teinte et son épaisseur ; où il commence, sur quelle distance */
const AIRU = { value: new THREE.Vector4(0, 0, 0, 0) },
  AIRD = { value: new THREE.Vector2(0, 1) };
/* les ombres portées (rendu/ombres-portees.js) : ce que voit la lumière, son repère, d'où elle vient et sa force, et l'épaisseur qu'on lui pardonne */
const OMBP = {
  image: { value: null },
  repere: { value: new THREE.Matrix4() },
  force: { value: new THREE.Vector4(1, 0, 0, 0) },
  epaisseur: { value: 0.004 }
};
/* combien ce point est à l'ombre : quatre lectures adoucies, le bord reste net sans être en marches d'escalier */
const OMBGL = `uniform sampler2D uOpI; uniform mat4 uOpR; uniform vec4 uOpF; uniform float uOpE;
float opLu(vec2 u, float z) { vec2 t = texture2D(uOpI, u).rg; float o = z - (t.r * 255. + t.g) / 255.; return step(uOpE, o) * step(o, uOpE * 85.); }
/* les bêtes, les troncs et les buissons : une seule lecture, et assez de marge pour ne pas s'ombrer soi-même */
float opCorps(vec3 w) { vec3 q = (uOpR * vec4(w, 1.)).xyz * .5 + .5; vec2 b = min(q.xy, 1. - q.xy); return min(b.x, b.y) < .01 ? 0. : opLu(q.xy, q.z - uOpE * 5.); }
float opOmbre(vec3 w) { if (uOpF.w < .01) return 0.; vec3 q = (uOpR * vec4(w, 1.)).xyz * .5 + .5; vec2 b = min(q.xy, 1. - q.xy); float bd = min(b.x, b.y); if (bd < .004 || q.z > .999) return 0.;
  const float n = ${SUR_TELEPHONE ? '768.' : '1280.'}; vec2 g = q.xy * n - .5, i = floor(g), f = g - i; i = (i + .5) / n; const float e = 1. / n;
  float s = mix(mix(opLu(i, q.z), opLu(i + vec2(e, 0.), q.z), f.x), mix(opLu(i + vec2(0., e), q.z), opLu(i + vec2(e, e), q.z), f.x), f.y);
  return s * smoothstep(.004, .06, bd); }`;
function nightPatch(sh) {
  Object.assign(sh.uniforms, { uLu: LUX, uNu: LUO, uPt: LUA, uPc: LUB, uTs: LUW, uEc: LUEC, uOl: LUOL, uAir: AIRU, uAid: AIRD });
  Object.assign(sh.uniforms, { uOpI: OMBP.image, uOpR: OMBP.repere, uOpF: OMBP.force, uOpE: OMBP.epaisseur });
  sh.uniforms.uSun = NIGHT_U;
  if (!sh.vieFait) souffleVivant.nuancer(sh);
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
    .replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nvec4 nwp = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nnwp = instanceMatrix * nwp;\n#endif\nvWP = (modelMatrix * nwp).xyz;'
    );
  sh.fragmentShader = sh.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>\nuniform vec3 uSun;\nvarying vec3 vWP; varying float vOe; uniform float uOl; uniform vec4 uAir; uniform vec2 uAid;\nuniform vec4 uLu; uniform vec4 uNu[${LUN}]; uniform vec4 uPt[${LUPN}]; uniform vec3 uPc[${LUPN}]; uniform vec3 uTs; uniform vec4 uEc;
${OMBGL}`
    )
    .replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>
    float nd = dot(normalize(vWP), uSun);
    float nt = smoothstep(0.05, -0.13, nd);
    float dusk = smoothstep(0.24, 0.03, nd) * (1.0 - nt);
#ifdef TOON
#if !defined(SOLP) && !defined(SANSOMBRE)
    if (uOpF.w > .01) gl_FragColor.rgb *= mix(vec3(1.), vec3(.60, .67, .84), opCorps(vWP) * smoothstep(.02, .14, dot(normalize(vWP), uOpF.xyz)) * uOpF.w * .85);
#endif
#endif
    gl_FragColor.rgb *= mix(vec3(1.0), vec3(1.0, 0.76, 0.56), dusk * 0.75);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(0.27, 0.33, 0.62), nt * 0.85);
    /* l'œil de la nuit : les couleurs s'éteignent, le bleu reste */
    gl_FragColor.rgb = mix(gl_FragColor.rgb, dot(gl_FragColor.rgb, vec3(.3, .55, .15)) * vec3(.64, .86, 1.36), nt * .45);
#ifdef TOON
    /* la nuit, c'est la lune qui modèle les corps : un côté d'argent, un côté d'encre bleue */
    { float ml = smoothstep(-.12, .3, dot(normal, normalize((viewMatrix * vec4(-uSun, 0.)).xyz))); gl_FragColor.rgb *= mix(vec3(1.), mix(vec3(.66, .72, .9), vec3(1.34, 1.4, 1.46), ml), nt * (.35 + .65 * uLu.y)); }
#endif` +
        LUGL +
        `
    if (uEc.w > .001) { float ec = uEc.w * smoothstep(.9, .985, dot(normalize(vWP), uEc.xyz)); gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(.3, .34, .6), ec * .88); }

    if (vOe > .5) { /* le fond de l'œil renvoie la lumière à qui le regarde en face */
      float re = .55;
#ifdef TOON
      re = .45 + .85 * smoothstep(.45, .95, dot(normal, normalize(vViewPosition)));
#endif
      gl_FragColor.rgb = max(gl_FragColor.rgb, mix(vec3(.84, .74, .34), vec3(.78, .95, .52), .4 * re) * re * uOl * smoothstep(.35, .9, nt)); }`
    );
}

const ENCRE = '#1b1410';
/* lueurs : on ajoute de la lumière sans toucher à la transparence du fond (sinon elles font des taches sombres sur le ciel) */
const LUEUR = {
  blending: THREE.CustomBlending,
  blendEquation: THREE.AddEquation,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor
};
const rsK = { value: 0 },
  HULLK =
    '#include <begin_vertex>\nvec4 hkw = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nhkw = instanceMatrix * hkw;\n#endif\nfloat hk = clamp(-(modelViewMatrix * hkw).z * mix(.25, .24, uRs), .1, .86) * (aO.y < -3.1 && aO.y > -3.4 ? 1. : max(0., 1. - abs(aO.y)));' +
    /* le trait s'amincit du côté de la lumière, s'appuie du côté de l'ombre, et tremble un peu, comme une main */
    '\nvec3 hkn = normal;\n#ifdef USE_INSTANCING\nhkn = mat3(instanceMatrix) * hkn;\n#endif\nhk *= mix(1.3, .62, smoothstep(-.5, .8, dot(normalize(hkn), uEn))) * (1. + .16 * sin(dot(position, vec3(67., 53., 61.))));' +
    /* la distance se lit devant l'œil : Three.js n'envoie pas la place de la caméra à cette matière-là, tout paraissait lointain et délavé */
    '\nvAir = uAir.w * smoothstep(.3, 1.3, (length((modelViewMatrix * hkw).xyz) - uAid.x) / uAid.y);',
  hkSh = sh => {
    sh.uniforms.uRs = rsK;
    Object.assign(sh.uniforms, { uEn: NIGHT_U, uAir: AIRU, uAid: AIRD });
    /* au loin, l'encre se dissout dans l'air */
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vAir; uniform vec4 uAir;')
      .replace(
        '#include <dithering_fragment>',
        '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, uAir.rgb, min(.6, vAir * 1.2));'
      );
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uRs; uniform vec3 uEn; uniform vec4 uAir; uniform vec2 uAid; varying float vAir;'
      )
      .replace('#include <begin_vertex>', HULLK);
  };

const inkMat = new THREE.MeshBasicMaterial({ color: ENCRE, side: THREE.BackSide });

const sunBall = Forme.contour(new THREE.Mesh(new THREE.SphereGeometry(4, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd84a' })), 1.12);
scene.add(sunBall);
const lune = Forme.contour(new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 14), new THREE.MeshBasicMaterial({ color: '#eef1fb' })), 1.12);
scene.add(lune);
for (const [x, y, z, r] of [
  [0.9, 0.9, 2.2, 0.7],
  [-1, -0.4, 2.3, 0.5],
  [0.2, -1.3, 2.25, 0.4]
]) {
  const k = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: '#c7cde0' }));
  k.position.set(x, y, z);
  lune.add(k);
}
const glowTex = new TexturePeinte(64)
  .haloBlanc(32, 32, 0, 32, [
    [0, 1],
    [0.35, 0.45],
    [1, 0]
  ])
  .texture();
function glowSprite(color) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: 0, ...LUEUR, depthWrite: false }));
  scene.add(s);
  return s;
}

const pgeo = new THREE.IcosahedronGeometry(1, 44);
const ppos = pgeo.attributes.position,
  NV = ppos.count;
const dirs = new Float32Array(NV * 3),
  hv = new Float32Array(NV),
  vid = new Int32Array(NV);
let NU = 0;
pgeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NV * 3), 3));
for (let i = 0; i < NV; i++) {
  _a.fromBufferAttribute(ppos, i).normalize();
  dirs[i * 3] = _a.x;
  dirs[i * 3 + 1] = _a.y;
  dirs[i * 3 + 2] = _a.z;
}
{
  const cache = new Map();
  for (let i = 0; i < NV; i++) {
    const x = dirs[i * 3],
      y = dirs[i * 3 + 1],
      z = dirs[i * 3 + 2];
    const key = Math.round(x * 1e4) + ',' + Math.round(y * 1e4) + ',' + Math.round(z * 1e4);
    let u = cache.get(key);
    if (u === undefined) {
      u = { id: NU++, h: baseH(x, y, z) };
      cache.set(key, u);
    }
    hv[i] = u.h;
    vid[i] = u.id;
  }
}
const accN = new Float32Array(NU * 3),
  vjit = new Float32Array(NU);
for (let u = 0; u < NU; u++) vjit[u] = ((Math.sin(u * 12.9898) * 43758.5453) % 1) * 0.05;
/* l'ombre des feuilles, lue en cinq points : la carte est grossière, et sans cela ses bords feraient des marches */
/* l'ombre douce des feuillages : le même point lu un peu autour de lui, moins souvent sur un téléphone */
const OMFGL = `float omFe(sampler2D m, vec3 p) { vec2 u = vec2(atan(p.z, p.x) / 6.2831853 + .5, asin(clamp(p.y, -1., 1.)) / 3.1415927 + .5), d = vec2(.0013 / max(.2, sqrt(1. - p.y * p.y)), .0026); ${
  SUR_TELEPHONE
    ? 'return texture2D(m, u).a * .4 + .3 * (texture2D(m, u + d * vec2(.8, .7)).a + texture2D(m, u + d * vec2(-.8, -.7)).a);'
    : 'return texture2D(m, u).a * .32 + .17 * (texture2D(m, u + d * vec2(1., .4)).a + texture2D(m, u + d * vec2(-1., -.4)).a + texture2D(m, u + d * vec2(-.4, 1.)).a + texture2D(m, u + d * vec2(.4, -1.)).a);'
} }`;
class TexturesSol {
  value = 9;

  adapterDessin(sh) {
    nightPatch(sh);
    lumiereAurore.nuancer(sh, 0);
    sh.fragmentShader = '#define SOLP\n' + sh.fragmentShader;
    sh.uniforms.uTr = TRU;
    sh.uniforms.uSeas = SEAS_U;
    sh.uniforms.uNei = NEIU;
    sh.uniforms.uWear = { value: vgTex };
    sh.uniforms.uTrc = { value: trTex };
    sh.uniforms.uFeu = SBU;
    sh.uniforms.uSl = this;
    sh.uniforms.uFin = SOLF;
    sh.uniforms.uMe = MEU;
    sh.uniforms.uCl = uCl;
    sh.uniforms.uCs = uCs;
    sh.uniforms.uSoT = SOT.t;
    sh.uniforms.uSoK = SOT.k;
    sh.fragmentShader = sh.fragmentShader
      .replace(
        'uniform vec3 uSun;',
        `uniform vec3 uSun;
uniform vec4 uSeas; uniform vec4 uNei; uniform vec4 uTr; uniform sampler2D uWear; uniform sampler2D uTrc; uniform vec4 uFeu; uniform float uSl; uniform float uFin; uniform float uMe; uniform vec4 uCl[5]; uniform float uCs[5]; uniform sampler2D uSoT; uniform float uSoK;
${OMFGL}
vec4 soT(vec3 p, vec3 w) { vec4 c = vec4(0.); if (w.x > .004) c += texture2D(uSoT, p.zy) * w.x; if (w.y > .004) c += texture2D(uSoT, p.xz) * w.y; if (w.z > .004) c += texture2D(uSoT, p.xy) * w.z; return c; }
float sh3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float sn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.);
  return mix(mix(mix(sh3(i), sh3(i + e.yxx), f.x), mix(sh3(i + e.xyx), sh3(i + e.yyx), f.x), f.y), mix(mix(sh3(i + e.xxy), sh3(i + e.yxy), f.x), mix(sh3(i + e.xyy), sh3(i + e.yyy), f.x), f.y), f.z); }
float sRid(vec3 p) { return .5 + .5 * sin(dot(p, vec3(21., 9., 15.)) + 3.2 * sn3(p * 2.3) + 1.5 * sn3(p * 7.)); }
vec2 sFen(vec3 p) { vec3 i = floor(p), f = fract(p); float d = 9., e = 9., id = 0.; for (int a = 0; a < 8; a++) { vec3 o = vec3(mod(float(a), 2.), mod(floor(float(a) * .5), 2.), floor(float(a) * .25)); o = o + step(.5, f) - 1.; float h = sh3(i + o); float r = length(o + .5 + (vec3(h, fract(h * 57.), fract(h * 113.)) - .5) * .8 - f); if (r < d) { e = d; d = r; id = h; } else e = min(e, r); } return vec2(e - d, id); }
vec3 sGal(vec3 p) { vec3 i = floor(p), f = fract(p); float d = 9., id = 0.; for (int a = 0; a < 8; a++) { vec3 o = vec3(mod(float(a), 2.), mod(floor(float(a) * .5), 2.), floor(float(a) * .25)); o = o + step(.5, f) - 1.; vec3 c = i + o; float h = sh3(c); vec3 q = o + .5 + (vec3(h, fract(h * 57.), fract(h * 113.)) - .5) * .6 - f; float r = length(q) / (.22 + .3 * fract(h * 31.)); if (r < d) { d = r; id = h; } } return vec3(d, id, 0.); }`
      )
      .replace(
        '#include <tonemapping_fragment>',
        `{
    float hh = length(vWP) / ${R.toFixed(1)} - 1.0;
    float gr = clamp((vColor.g - max(vColor.r, vColor.b)) * 5.0, 0.0, 1.0);
    float land = smoothstep(0.004, 0.016, hh);
    vec3 base = gl_FragColor.rgb;
    { /* l'estran : le sable que la mer vient de quitter reste sombre et luisant, et garde le dessin des vagues */
      float es = (1. - smoothstep(.0012, .0034, hh)) * smoothstep(-.0095, -.0062, hh) * (1. - smoothstep(.8, .88, min(vColor.r, min(vColor.g, vColor.b)))); if (es > .01) { float lu = dot(base, vec3(.333)); vec3 mo = mix(vec3(.80, .66, .44), vec3(.66, .58, .44), smoothstep(-.001, -.006, hh)) * clamp(lu * 1.55, .3, 1.15); float ri = sin(hh * 7600. + sn3(vWP * 5.) * 9.); mo *= 1. + .03 * ri; mo += vec3(.10, .15, .18) * smoothstep(.55, .75, sn3(vWP * 2.6 + 4.)) * smoothstep(.002, -.003, hh); base = mix(base, mo, es * .85); gl_FragColor.rgb = base; } }
    float shade = clamp(dot(base, vec3(0.333)) / max(dot(vColor, vec3(0.333)), 0.05), 0.35, 1.3);
    vec3 dW = normalize(vWP); float clw = 0., cls = 0.; float cln = .012 * sin(dW.x * 17. + 3. * sin(dW.z * 11.)) * sin(dW.y * 15. + 2. * sin(dW.x * 9.)); for (int i = 0; i < 5; i++) { float w = smoothstep(uCl[i].w, uCl[i].w + .064, dot(dW, uCl[i].xyz) + cln); clw = max(clw, w); cls += w * uCs[i]; } clw *= 1. - smoothstep(.1, .17, hh); cls = clamp(cls, -1., 1.) * clw;
    gl_FragColor.rgb = mix(gl_FragColor.rgb, base * vec3(1.2, 1.03, 0.55), gr * (uSeas.z * (1. - clw) + max(cls, 0.)) * 0.6);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, base * vec3(1.35, 0.9, 0.45), gr * uSeas.y * (1. - clw) * 0.65);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, base * vec3(.74, 1.06, .72), gr * max(-cls, 0.) * .55);
    vec2 uC = vec2(atan(dW.z, dW.x) / 6.2831853 + .5, asin(dW.y) / 3.1415927 + .5); float wr = texture2D(uWear, uC).r; wr += .035 * sin(vWP.x * 31.0 + vWP.y * 17.0) * sin(vWP.z * 29.0 - vWP.y * 23.0) * step(.05, wr);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.76, 0.6, 0.39) * shade, (smoothstep(.2, .25, wr) * .4 + smoothstep(.42, .47, wr) * .45) * land);
    vec3 tc = texture2D(uTrc, uC).rgb;
    if (tc.r + tc.g + tc.b > .03) { float n = sn3(vWP * 8.); vec3 c = gl_FragColor.rgb;
      c *= mix(vec3(1.), vec3(.78, 1.08, .70), gr * smoothstep(.1, .6, tc.b + (n - .5) * .25));
      c = mix(c, vec3(.40, .29, .19) * shade, smoothstep(.12, .5, tc.r + (n - .5) * .45) * .72);
      float bo = smoothstep(.12, .42, tc.g + (n - .5) * .3); if (bo > .01) { vec3 bc = vec3(.68, .58, .46) * shade; if (distance(cameraPosition, vWP) < 7.) { vec2 q = sFen(vWP * 11.); bc *= (.93 + .14 * q.y) * (1. - .5 * (1. - smoothstep(.05, .11, q.x)) * smoothstep(.2, .55, tc.g)); } c = mix(c, bc, bo * .85); }
      gl_FragColor.rgb = mix(gl_FragColor.rgb, c, land); }
    float sn = 0.; if (uSeas.x * (1. - clw) > .002) { vec3 fN = normalize(cross(dFdx(vWP), dFdy(vWP))); fN *= sign(dot(fN, dW)); vec3 eQ = vec3(0., -sign(dW.y), 0.); eQ = normalize(eQ - dW * dot(eQ, dW) + .0001); float re = .1 + .62 * sn3(vWP * 1.9) + .24 * sn3(vWP * 7.) + clamp(dot(fN, eQ) * .5, -.14, .2) - clamp(hh * 1.6, 0., .35); re = clamp(re + uNei.z * (.55 * smoothstep(.25, .75, texture2D(uTrc, uC).a) + .12 * (sn3(vWP * 17.) - .5)), .05, 1.7); sn = land * smoothstep(0., .2, uSeas.x * (1. - clw) * 1.42 - re) * (.93 + .07 * sin(vWP.x * 3.1 + vWP.z * 2.7)); }
    gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.93, 0.96, 1.0) * shade, clamp(sn, 0.0, 1.0));
    if (sn > .02 && dot(uNei.xyz, vec3(1.)) > .02) { float dn = distance(cameraPosition, vWP); vec3 vd = normalize(cameraPosition - vWP), hv = normalize(uSun + vd);
      /* la croûte : une laque, avec ses plaques et le soleil dedans */
      float pl = smoothstep(.35, .6, sn3(vWP * 1.7)); float sp = pow(max(dot(hv, normalize(dW + .06 * (sn3(vWP * 5.) - .5))), 0.), 60.) * step(0., dot(uSun, dW));
      gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(.86, .94, 1.05), clamp(sn, 0., 1.) * uNei.y * pl * .8); gl_FragColor.rgb += clamp(sn, 0., 1.) * uNei.y * (sp * .7 + .05 * pl);
      /* la fonte : gros sel, taches grises et mouillées */
      gl_FragColor.rgb *= 1. - clamp(sn, 0., 1.) * uNei.z * (.05 + .14 * smoothstep(.45, .7, sn3(vWP * 6.)) * smoothstep(14., 5., dn));
      /* la poudreuse : elle scintille */
      if (uNei.x > .05 && dn < 9.) { vec3 e = floor(vWP * 48.); float g = sh3(e); gl_FragColor.rgb += clamp(sn, 0., 1.) * uNei.x * .5 * step(.985, g) * step(.4, fract(g * 91. + dot(vd, vec3(7., 11., 5.)))) * step(length(fract(vWP * 48.) - .5), .4) * step(0., dot(uSun, dW)); } }
    /* le givre du matin : il blanchit l'herbe tant que le soleil ne l'a pas touchée, et tient plus longtemps à l'ombre */
    if (uNei.w > .01) { float sg = dot(dW, uSun), om = smoothstep(.2, .7, texture2D(uTrc, uC).a); float gv = uNei.w * (1. - clw) * land * gr * smoothstep(-.42, -.12, sg) * (1. - smoothstep(.07 + .13 * om, .17 + .16 * om, sg + .05 * (sn3(vWP * 2.4) - .5))) * smoothstep(.12, .5, sn3(vWP * 3.1) * .55 + sn3(vWP * 23.) * .5); gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(gl_FragColor.rgb * 1.25, vec3(.88, .95, 1.03) * max(shade, .8), .86), clamp(gv, 0., 1.) * (1. - clamp(sn, 0., 1.))); }
    /* v463 : les ombres portées, bleues comme sous un ciel clair, jusque sur la neige ; elles s'effacent quand la lumière rase. Sous les arbres, le soleil passe par des trous qui bougent avec le vent */
    { float opN = dot(dW, uOpF.xyz), op = opN < .02 ? 0. : opOmbre(vWP) * smoothstep(.02, .14, opN) * uOpF.w * smoothstep(-.004, .004, hh) * smoothstep(-.02, .16, dot(normal, (viewMatrix * vec4(uOpF.xyz, 0.)).xyz));
      if (op > .02) { vec3 sw = vWP + uFeu.y * .035 * vec3(sin(uFeu.x * .9 + vWP.y * 3.), sin(uFeu.x * 1.1 + vWP.z * 3.), sin(uFeu.x * .8 + vWP.x * 3.)); float tr = smoothstep(.52, .7, sn3(sw * 6.5) * .6 + sn3(sw * 14.) * .42) * smoothstep(24., 14., distance(cameraPosition, vWP)) * step(.02, dot(dW, uSun));
        gl_FragColor.rgb *= mix(vec3(1.), mix(vec3(.50, .58, .78), vec3(.98, .96, .88), tr * .55), op * .86); } }
    if (hh > -.012) { /* la matière : près de nous un dessin fin, plus loin le même en plus grand */
      vec3 sw = pow(abs(dW), vec3(9.)); sw /= sw.x + sw.y + sw.z; float dc = distance(cameraPosition, vWP), z1 = smoothstep(4.2, 7.5, dc), z2 = smoothstep(11., 19., dc);
      vec4 so = z1 < 1. ? soT(vWP * .44, sw) : vec4(0.); if (z1 > 0. && z2 < 1.) so = mix(so, soT(vWP * .21 + .37, sw), z1); if (z2 > 0.) so = mix(so, soT(vWP * .1 + .71, sw), z2); so = clamp((so * 2. - 1.) * 1.7, -1., 1.);
      float ne = min(1., clamp(sn, 0., 1.) + smoothstep(.8, .86, min(vColor.r, min(vColor.g, vColor.b))) * (1. - gr)), ch = smoothstep(.25, .42, wr) * (1. - ne), sa = (1. - ne) * (1. - gr) * smoothstep(.14, .28, vColor.r - vColor.b) * (1. - ch), he = gr * (1. - ne) * (1. - ch), ro = clamp(1. - ne - sa - gr, 0., 1.) * (1. - ch);
      { float ja = sa * smoothstep(-.09, -.02, vColor.g - vColor.r); he += ja; sa -= ja; }
      float mo = smoothstep(.002, .012, hh), ro2 = smoothstep(.1, .15, hh); float se = sa * clamp(smoothstep(.13, .22, vColor.r - vColor.g) + ro2, 0., 1.); sa -= se;
      float m = he * so.r * .95 + sa * so.g * 1.05 + ro * so.b * .75 + (ch + se) * so.a * 1.15 + ne * so.g * .6; m *= uSoK * mix(.35, 1., mo) * mix(1., .72, z2);
      vec3 om = mix(mix(vec3(.54, .43, .37), vec3(.44, .62, .40), he), vec3(.62, .74, .95), ne), li = mix(vec3(1.2, 1.17, 1.08), vec3(1.26, 1.2, .82), he);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(gl_FragColor.rgb, vec3(.80, .73, .64) * shade, .7), (ch + se) * mo * smoothstep(.3, .6, so.a));
      gl_FragColor.rgb *= m < 0. ? mix(vec3(1.), om, min(1., -m * 1.15)) : mix(vec3(1.), li, min(1., m * 1.2)); }
    float fk = uFin * land * (1. - smoothstep(3.2, 7.5, distance(cameraPosition, vWP)));
    if (fk > .01) { vec3 L = normalize(uSun - dW * dot(uSun, dW) + .0001), P = vWP; float nei = clamp(sn, 0., 1.) + smoothstep(.8, .86, min(vColor.r, min(vColor.g, vColor.b))) * (1. - gr); nei = min(nei, 1.);
      float sab = (1. - nei) * (1. - gr) * smoothstep(.16, .3, vColor.r - vColor.b), che = smoothstep(.3, .46, wr) * (1. - nei), her = gr * (1. - nei) * (1. - che), roc = clamp(1. - nei - sab - gr, 0., 1.) * (1. - che); vec3 col = gl_FragColor.rgb;
      if (her > .02) col = mix(col, col * vec3(1.14, 1.06, .72), her * smoothstep(.62, .75, sn3(P * 5. + 9.)) * .5);
      if (sab > .02) { float g = sh3(floor(P * 110.)); col *= 1. + sab * ((g - .5) * .07 - .16 * step(.985, g)); }
      if (nei > .02) { float a = sn3(P * 6.) + .4 * sn3(P * 17.), b = sn3((P + L * .06) * 6.) + .4 * sn3((P + L * .06) * 17.); col = mix(col, col * vec3(.8, .88, 1.02), nei * clamp((b - a) * 1.5, 0., .55)); col += nei * .1 * clamp((a - b) * 1.4, 0., 1.); vec3 e = floor(P * 70.); float g = sh3(e); col += nei * .55 * step(.988, g) * step(.35, fract(g * 91. + dot(normalize(cameraPosition - P), vec3(5., 9., 7.)))) * step(length(fract(P * 70.) - .5), .42) * step(0., dot(uSun, dW)); }
      if (che > .02) { vec3 q = sGal(P * 15.); float gal = step(.45, q.y) * che, in_ = 1. - smoothstep(.62, .7, q.x); col *= 1. + che * (sn3(P * 24.) - .5) * .16; col = mix(col, mix(vec3(.62, .56, .48), vec3(.82, .77, .68), q.y) * shade * (1. - .3 * smoothstep(.45, .7, q.x)), gal * in_); col *= 1. - .3 * gal * smoothstep(.7, .74, q.x) * (1. - smoothstep(.82, .95, q.x)); }
      gl_FragColor.rgb = mix(gl_FragColor.rgb, col, fk); }
    { vec3 fn = normalize(cross(dFdx(vWP), dFdy(vWP))); float st = abs(dot(fn, dW)); float ln = uSl + .012 * sin(vWP.x * 5.3 + vWP.y * 3.1) + .009 * sin(vWP.z * 7.7 - vWP.x * 4.1) + (1. - smoothstep(.55, .75, st)) * .045; gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.95, .97, 1.) * clamp(shade, .6, 1.2), smoothstep(ln, ln + .007, hh)); }
  }
  #include <tonemapping_fragment>`
      );
  }
}
const texturesSol = new TexturesSol();
const SOLF = { value: 1 };
class LumiereAurore {
  value = new THREE.Vector2(0, 0);

  nuancer(sh, glace) {
    sh.uniforms.uAu = this;
    if (glace) sh.uniforms.uSeas = SEAS_U;
    sh.fragmentShader = sh.fragmentShader
      .replace('uniform vec3 uSun;', 'uniform vec3 uSun; ' + (glace ? 'uniform vec4 uSeas; ' : '') + AUGL)
      .replace(
        'nt * 0.85);',
        `nt * 0.85);
    if (uAu.x > .01 && nt > .01) { vec3 aD = normalize(vWP); ${
      glace
        ? `vec3 aR = reflect(normalize(vWP - cameraPosition), aD); vec3 aQ = normalize(vWP + aR * 3.2); vec2 b = auB(aQ); float aa = atan(aQ.z, aQ.x), ray = .55 + .45 * sin(aa * 130. + sin(aa * 23. + uAu.y * .7) * 3. + uAu.y * .9); float gl = .3 + .7 * uSeas.w;
      gl_FragColor.rgb += mix(vec3(.1, .95, .5), vec3(.45, .25, 1.), smoothstep(-.1, .28, b.y)) * b.x * ray * nt * uAu.x * gl * .55;`
        : `vec2 b = auB(aD); gl_FragColor.rgb += mix(vec3(.12, .8, .45), vec3(.4, .25, .85), smoothstep(-.05, .3, b.y)) * b.x * nt * uAu.x * (.07 + .2 * uSeas.x * smoothstep(.004, .016, length(vWP) / ${R.toFixed(1)} - 1.));`
    } }`
      );
  }
}
const lumiereAurore = new LumiereAurore();
const TRU = { value: new THREE.Vector4(0, 0, 0, 0) };
const AUGL = `uniform vec2 uAu; vec2 auB(vec3 d) { float t = uAu.y, a = atan(d.z, d.x), x = acos(clamp(d.y, -1., 1.)) - .92 - .07 * sin(a * 3. + t * .25) - .03 * sin(a * 8. - t * .6); return vec2(exp(-x * x * 26.) * (.4 + .6 * pow(.5 + .5 * sin(a * 5. + t * .5), 2.)), x); }`;

/* les neiges et le givre : poudre, croûte, fonte, givre (monde/trois-neiges.js, monde/givre-et-glace.js) */
const NEIU = { value: new THREE.Vector4(0, 0, 0, 0) };
const SEAS_U = { value: new THREE.Vector4(0, 0, 0, 0) };
const vgTex = new THREE.DataTexture(new Uint8Array(1), 1, 1, THREE.LuminanceFormat);
vgTex.wrapS = THREE.RepeatWrapping;
vgTex.magFilter = vgTex.minFilter = THREE.LinearFilter;
vgTex.unpackAlignment = 1;
vgTex.needsUpdate = true;
/* les traces des saisons : terre de feuilles, boue séchée, herbe reverdie */
const trTex = new THREE.DataTexture(new Uint8Array(4), 1, 1, THREE.RGBAFormat);
trTex.wrapS = THREE.RepeatWrapping;
trTex.magFilter = trTex.minFilter = THREE.LinearFilter;
trTex.needsUpdate = true;

const planetMat = Forme.matiereBD({ vertexColors: true, gradientMap: GMSOL });
planetMat.onBeforeCompile = sh => {
  texturesSol.adapterDessin(sh);
  sh.fragmentShader = sh.fragmentShader.replace(
    'void main() {',
    'void main() { if (uTr.w > .001 && dot(vWP, uTr.xyz) > 0. && length(cross(vWP, uTr.xyz)) < uTr.w) discard;'
  );
};
planetMat.extensions = { derivatives: true };
planetMat.customProgramCacheKey = () => 'planet';
const planet = new THREE.Mesh(pgeo, planetMat);
scene.add(planet);
/* une crête toute proche se cerne d'un trait, pas d'une poutre */
const planetHull = new THREE.Mesh(pgeo, Forme.matiereDuContour(0.03));
scene.add(planetHull);
class CartesDeTeintes {
  deep = new THREE.Color('#2f86ad');
  sand = new THREE.Color('#f6dc8e');
  g1 = new THREE.Color('#98d85c');
  g2 = new THREE.Color('#4fa83e');
  rock = new THREE.Color('#bba88f');
  snow = new THREE.Color('#ffffff');

  couleur(h) {
    if (relief.on && h > 0.085) {
      tc.copy(this.g2)
        .lerp(_alp, clamp((h - 0.085) / 0.07, 0, 1))
        .lerp(_roc, clamp((h - 0.19) / 0.05, 0, 1));
      return;
    }
    if (h < -0.004) tc.copy(this.deep).lerp(this.sand, clamp((h + 0.06) / 0.056, 0, 1) * 0.6);
    else if (h < 0.014) tc.copy(this.sand);
    else if (h < 0.085) tc.copy(this.g1).lerp(this.g2, (h - 0.014) / 0.071);
    else if (h < 0.13) tc.copy(this.g2).lerp(this.rock, (h - 0.085) / 0.045);
    else if (h < 0.165) tc.copy(this.rock);
    else tc.copy(this.snow);
  }
}
const cartesDeTeintes = new CartesDeTeintes();
const tc = new THREE.Color();
const _alp = new THREE.Color('#93ac52'),
  _roc = new THREE.Color('#a59a92');

const hv0 = Float32Array.from(hv);
const _polC = new THREE.Color('#f1f8ff'),
  _dsA = new THREE.Color('#f3d48a'),
  _dsB = new THREE.Color('#e2b45e'),
  _dsC = new THREE.Color(),
  _rcF = new THREE.Color('#e6c98a');
const _jgA = new THREE.Color('#3f8a3c'),
  _jgD = new THREE.Color('#6aa646'),
  _ozA = new THREE.Color('#c96a3a'),
  _ozD = new THREE.Color('#dd9450'),
  _ozC = new THREE.Color();
function refresh() {
  if (relief.on) {
    for (let i = 0; i < NV; i++) relief.h[vid[i]] = clamp(hv[i], HMIN, hTop);
    hauteursConnues.oublier();
  }
  const P = ppos.array,
    C = pgeo.attributes.color.array,
    N = pgeo.attributes.normal.array;
  for (let i = 0; i < NV; i++) {
    const h = clamp(hv[i], HMIN, hTop),
      r = R * (1 + h);
    P[i * 3] = dirs[i * 3] * r;
    P[i * 3 + 1] = dirs[i * 3 + 1] * r;
    P[i * 3 + 2] = dirs[i * 3 + 2] * r;
    if (rfGen) continue; /* pendant la genèse : le relief et les pentes, mais pas la peinture */
    cartesDeTeintes.couleur(h);
    {
      const ay = Math.abs(dirs[i * 3 + 1]);
      if (ay > POLE - 0.05 && h > -0.004) tc.lerp(_polC, clamp((ay - POLE + 0.05) / 0.05, 0, 1) * 0.92);
      if (lisieres && lisieres.on) liSol(dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2], h, tc);
      else if (biomes.des && h > NIVEAU_DES_TERRES) {
        const D = biomes.des,
          a = Math.acos(clamp(dirs[i * 3] * D.p.x + dirs[i * 3 + 1] * D.p.y + dirs[i * 3 + 2] * D.p.z, -1, 1)),
          k = clamp((D.r + 0.03 - a) / 0.06, 0, 1);
        if (k > 0) {
          _dsC.copy(_dsA).lerp(_dsB, 0.5 + 0.5 * Math.sin(a * 90 + dirs[i * 3] * 40));
          tc.lerp(_dsC, k * 0.95);
        }
      }
      if (!(lisieres && lisieres.on) && JGT && h > NIVEAU_DES_TERRES) {
        const o = JGT.p,
          x = dirs[i * 3],
          y = dirs[i * 3 + 1],
          z = dirs[i * 3 + 2],
          a = Math.acos(clamp(x * o.x + y * o.y + z * o.z, -1, 1)),
          k = clamp((JGT.r - a + 0.03 * Math.sin(x * 29 + z * 21) + 0.02 * Math.sin(y * 43)) / 0.09, 0, 1);
        if (k > 0) {
          _ozC.copy(_jgA).lerp(_jgD, 0.5 + 0.5 * Math.sin(x * 53 + y * 41 - z * 33));
          tc.lerp(_ozC, k * 0.86);
        }
      }
      if (!(lisieres && lisieres.on) && OZT && h > NIVEAU_DES_TERRES) {
        const o = OZT.p,
          x = dirs[i * 3],
          y = dirs[i * 3 + 1],
          z = dirs[i * 3 + 2],
          a = Math.acos(clamp(x * o.x + y * o.y + z * o.z, -1, 1)),
          k = clamp((OZT.r - a + 0.03 * Math.sin(x * 31 + z * 23) + 0.02 * Math.sin(y * 47)) / 0.09, 0, 1);
        if (k > 0) {
          _ozC.copy(_ozA).lerp(_ozD, 0.5 + 0.5 * Math.sin(x * 57 + y * 43 - z * 37));
          tc.lerp(_ozC, k * 0.88);
        }
      }
    }
    if (sousLaSurface && sousLaSurface.on && h < -0.005) smSol(dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2], h, tc);
    if (recif && recif.on && h < -0.004)
      for (const S of recif.S) {
        const a = Math.hypot(dirs[i * 3] - S.p.x, dirs[i * 3 + 1] - S.p.y, dirs[i * 3 + 2] - S.p.z),
          k = clamp((0.2 - a) / 0.1, 0, 1);
        if (k > 0) tc.lerp(_rcF, k * 0.8);
      }
    const m = 1 + vjit[vid[i]];
    C[i * 3] = tc.r * m;
    C[i * 3 + 1] = tc.g * m;
    C[i * 3 + 2] = tc.b * m;
  }
  accN.fill(0);
  for (let f = 0; f < NV; f += 3) {
    const a = f * 3,
      b = a + 3,
      c = a + 6;
    const ux = P[b] - P[a],
      uy = P[b + 1] - P[a + 1],
      uz = P[b + 2] - P[a + 2],
      wx = P[c] - P[a],
      wy = P[c + 1] - P[a + 1],
      wz = P[c + 2] - P[a + 2];
    const nx = uy * wz - uz * wy,
      ny = uz * wx - ux * wz,
      nz = ux * wy - uy * wx;
    for (let k = 0; k < 3; k++) {
      const u = vid[f + k] * 3;
      accN[u] += nx;
      accN[u + 1] += ny;
      accN[u + 2] += nz;
    }
  }
  for (let i = 0; i < NV; i++) {
    const u = vid[i] * 3,
      x = accN[u],
      y = accN[u + 1],
      z = accN[u + 2],
      l = Math.hypot(x, y, z) || 1;
    N[i * 3] = x / l;
    N[i * 3 + 1] = y / l;
    N[i * 3 + 2] = z / l;
  }
  if (rfGen) {
    rfDu = 1;
    if (relief.on) mtPente(N);
    return;
  }
  if (relief.on) mtPaint(C, N);
  for (let i = 0; i < NV; i++) {
    const k = clamp((-0.008 - hv[i]) / 0.02, 0, 1) * 0.72;
    if (k <= 0) continue;
    const j = i * 3,
      x = N[j] + (dirs[j] - N[j]) * k,
      y = N[j + 1] + (dirs[j + 1] - N[j + 1]) * k,
      z = N[j + 2] + (dirs[j + 2] - N[j + 2]) * k,
      l = Math.hypot(x, y, z) || 1;
    N[j] = x / l;
    N[j + 1] = y / l;
    N[j + 2] = z / l;
  }
  ppos.needsUpdate = true;
  pgeo.attributes.color.needsUpdate = true;
  pgeo.attributes.normal.needsUpdate = true;
  pgeo.computeBoundingSphere();
}
refresh();
const waterGeo = new THREE.SphereGeometry(R, 200, 130);
waterGeo.setAttribute('aSh', new THREE.BufferAttribute(new Float32Array(waterGeo.attributes.position.count * 2).fill(-1), 2));
waterGeo.setAttribute('aPe', new THREE.BufferAttribute(new Float32Array(waterGeo.attributes.position.count).fill(0.05), 1));
/* la houle : trois trains de vagues sur la sphère, l'écume qui roule vers les côtes et les moutons du large quand le vent forcit */
class Vagues {
  s = { value: 0 };
  r = { value: [new THREE.Vector4(0, 1, 0, 0), new THREE.Vector4(0, 1, 0, 0), new THREE.Vector4(0, 1, 0, 0)] };
  t = { value: 0 };
  a = { value: 0.008 };
  c = { value: 0.1 };
  f = { value: 0 };

  adapterDessin(sh, hull) {
    Object.assign(sh.uniforms, { uMe: MEU, uWt: this.t, uWa: this.a, uWc: this.c, uWf: this.f, uRf: this.r });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + WVGL).replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
    vec3 wd = normalize(position); float wh = wvH(wd); vWh = wh; vSh = aSh; vPe = aPe; transformed += wd * uMe * ${R.toFixed(1)}; transformed += wd * wh * ${wvAmp};`
    );
    if (!hull) {
      sh.vertexShader = sh.vertexShader.replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
    { vec3 wd0 = normalize(position); vec3 g = wvG(wd0); g -= wd0 * dot(g, wd0); objectNormal = normalize(wd0 - g * ${wvAmp} * 2.2); }`
      );
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying float vPe; uniform float uMe, uWt, uWc, uWf; uniform vec4 uRf[3]; varying vec2 vSh; varying float vWh;'
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
    { float s = vSh.x - uMe; vec3 q = vWP * 0.9; float nz = sin(q.x * 3.1 + q.z * 2.3 + uWt * .3) * sin(q.y * 2.7 - q.x * 1.7 - uWt * .2);
      float shal = smoothstep(-0.07, 0.0, s) * uWf;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.38, 0.86, 0.88), shal * 0.55);
      /* la pente du fond : elle change une profondeur en vraie distance au bord, et l'écume garde sa largeur sur les plages plates */
      float pt = clamp(vPe, .002, .2), di = -s / pt;
      float bl = mix(.985, .62, smoothstep(.004, .022, pt));
      float band = smoothstep(bl, mix(1.0, .97, smoothstep(.004, .022, pt)), sin(s * 320.0 - uWt * 1.9 + nz * 2.2)) * smoothstep(-0.04, -0.012, s) * mix(.45, 1.0, smoothstep(.004, .022, pt));
      vec3 lq = vWP * 15.0; float la = abs(sin(lq.x + sin(lq.y * 1.3 + uWt * .5) * 1.3) + sin(lq.z * 1.1 - lq.y + sin(lq.x * .9 - uWt * .4) * 1.2)) * .5, lg = .10 + .035 * sin(uWt * 1.1 + nz * 5.0);
      float edge = max((1.0 - smoothstep(lg * .55, lg, abs(di))) * mix(.55 * (1.0 - smoothstep(.1, .5, la)), 1.0, smoothstep(.002, .0065, pt)), .5 * (1.0 - smoothstep(.0, .22, la)) * (1.0 - smoothstep(lg, .55, abs(di))) * smoothstep(-.012, -.001, s)) * (0.75 + 0.25 * sin(uWt * 2.0 + nz * 4.0));
      float crest = smoothstep(0.45, 0.95, vWh + nz * 0.25) * uWc * (1.0 - shal);
      /* v261 : les risées, plages d'eau plus sombre qui courent sous le vent ; et, par vent fort, de longues traînées */
      float ri = sin(vWP.x * .9 + vWP.y * .5 + uWt * .21) * sin(vWP.z * 1.1 - vWP.x * .4 - uWt * .17) + .35 * sin(vWP.y * 2.3 + vWP.z * 1.7 + uWt * .33); ri = smoothstep(.12, .75, ri) * smoothstep(.0, .05, -s);
      diffuseColor.rgb *= 1.0 - .13 * ri * (1.0 - shal);
      float tr = smoothstep(.93, 1.0, sin(dot(vWP, vec3(9.0, 2.5, -7.0)) + 1.6 * sin(dot(vWP, vec3(1.1, 2.0, 1.5)) + uWt * .1))) * smoothstep(.0, 1.0, sin(dot(vWP, vec3(1.4, -3.0, 2.2)) - uWt * .25)); crest = max(crest, tr * .5 * smoothstep(.35, .9, uWc) * (1.0 - shal));
      float foam = max(max(band * 0.85, edge) * uWf, crest);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.99, 1.0), foam);
      /* au-dessus du récif, l'eau se fait vitre : on voit le fond, et la lumière y danse */
      vec3 wn = normalize(vWP); float cl = 0.0; for (int i = 0; i < 3; i++) if (uRf[i].w > 0.0) cl = max(cl, (i == 2 ? 0.72 : 1.0) - (i == 2 ? 0.72 : 1.0) * smoothstep(uRf[i].w * 0.72, uRf[i].w * 1.12, distance(wn, uRf[i].xyz)));
      if (cl > 0.0) { vec3 g = wn * 74.0; float ca = 1.0 - abs(sin(g.x + sin(g.y * 1.3 + uWt * .8) * 1.2 + uWt * .5) * .5 + sin(g.z * 1.1 - g.y + sin(g.x * .9 - uWt * .7) * 1.3) * .5); ca = smoothstep(0.93, 1.0, ca) * cl * (1.0 - foam);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.12, 0.74, 0.86), cl * 0.75 * (1.0 - foam)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 1.0, 0.98), ca * 0.7); diffuseColor.a = mix(diffuseColor.a, 0.34 + ca * 0.16, cl * (1.0 - foam * .6)); }
      diffuseColor.a = mix(diffuseColor.a, 1.0, foam * 0.8 * (1.0 - cl * .6)); }`
        );
    }
  }
}
const vagues = new Vagues();
const MEU = { value: 0 },
  WVGL = `uniform float uMe, uWt, uWa, uWc, uWf; attribute vec2 aSh; attribute float aPe; varying float vPe; varying vec2 vSh; varying float vWh;
float wvH(vec3 d) { return sin(dot(d, vec3(23., 7., -11.)) + uWt * 1.1) * .5 + sin(dot(d, vec3(-9., 19., 15.)) - uWt * 1.5) * .33 + sin(dot(d, vec3(41., -29., 13.)) + uWt * 2.3) * .17 + sin(dot(d, vec3(-57., 31., 44.)) - uWt * 3.1) * .1; }
vec3 wvG(vec3 d) { return cos(dot(d, vec3(23., 7., -11.)) + uWt * 1.1) * .5 * vec3(23., 7., -11.) + cos(dot(d, vec3(-9., 19., 15.)) - uWt * 1.5) * .33 * vec3(-9., 19., 15.) + cos(dot(d, vec3(41., -29., 13.)) + uWt * 2.3) * .17 * vec3(41., -29., 13.); }`;
const wvAmp = 'uWa * aSh.y * (1.0 + 0.8 * smoothstep(-0.05, -0.005, aSh.x))';

const waterMat = Forme.matiereBD({ color: '#3d9be0', transparent: true, opacity: 0.86 });
waterMat.onBeforeCompile = sh => {
  nightPatch(sh);
  vagues.adapterDessin(sh);
  lumiereAurore.nuancer(sh, 1);
  luEau(sh);
  sh.fragmentShader = '#define SOLP\n' + sh.fragmentShader;
  sh.uniforms.uTr = TRU;
  sh.vertexShader = sh.vertexShader.replace('void main() {', 'attribute vec3 aFd; varying vec3 vFd; void main() { vFd = aFd;');
  sh.fragmentShader = sh.fragmentShader
    .replace('void main() {', 'varying vec3 vFd; void main() {')
    .replace('float shal = smoothstep(-0.07, 0.0, s) * uWf;', 'float shal = smoothstep(-0.07, 0.0, s) * uWf; vec3 fdE = vFd;')
    .replace('float band = smoothstep(', 'diffuseColor.rgb *= fdE; float band = smoothstep(');
  sh.fragmentShader = sh.fragmentShader.replace(
    'void main() {',
    'uniform vec4 uTr; void main() { if (uTr.w > .001 && dot(vWP, uTr.xyz) > 0. && length(cross(vWP, uTr.xyz)) < uTr.w) discard;'
  );
};
waterMat.customProgramCacheKey = () => 'water';
scene.add(new THREE.Mesh(waterGeo, waterMat));
{
  const hm = Forme.matiereDuContour(0.05);
  const ob = hm.onBeforeCompile;
  hm.onBeforeCompile = sh => {
    ob(sh);
    vagues.adapterDessin(sh, 1);
    sh.uniforms.uSs = vagues.s;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vUp;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvUp = normalize(position);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uSs, uWt; varying vec3 vUp;')
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\nif (uSs > .5) { vec3 g = normalize(vUp) * 74.0; float ca = 1.0 - abs(sin(g.x + sin(g.y * 1.3 + uWt * .8) * 1.2 + uWt * .5) * .5 + sin(g.z * 1.1 - g.y + sin(g.x * .9 - uWt * .7) * 1.3) * .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), smoothstep(.8, 1.0, ca) * .55); }'
      );
  };
  vagues.hm = hm;
  vagues.ph = planetHull;
  hm.customProgramCacheKey = () => 'whull';
  scene.add(new THREE.Mesh(waterGeo, hm));
}
wvBake();
