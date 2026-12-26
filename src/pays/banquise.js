/* ================= v229 : la banquise =================
   Ce n'est pas une feuille blanche. Ce sont des plaques, larges, un peu bleues, un peu grises, qui se touchent et se poussent : entre elles une fissure couleur d'eau profonde,
   et là où elles ont forcé, une crête de blocs dressés. Le vent couche des rides dans la neige et la fait courir au ras du sol. Au bord, tout se détache, et la mer passe entre les morceaux. */
class Banquise extends Systeme {
  t = { value: 0 };
  v = { value: 0.4 };
  L = [];
  ok = 0;
  st = {};
  vt = 0;
  cr = 0;
  vu = 0;

  constructor() {
    super('BQU');
  }

  recommencer() {
    this.ok = 0;
    this.st = {};
    this.vu = 0;
    this.cr = 20;
  }

  vivre(dt) {
    if (!enContemplation() || relief.play) return;
    this.cr -= dt;
    if (this.cr > 0) return;
    this.cr = rnd(14, 30);
    if (Math.abs(contemplation.vc.y) < 0.9 || positionDeVue.d > 16) return;
    /* la glace travaille : un craquement sourd, et un peu de neige qui saute d'une crête */
    const b = Sphere.plusProche(this.L, contemplation.vc, 0.12, () => true);
    if (!b) return;
    Sons.bruit('debacle', b.p);
    lancerGerbe(0, b.p, ['#ffffff', '#dff0fb'], 7, 0.35, 0.7, 1.1, 0.02, -0.5);
    this.noterVu('bqcraque', b.p);
  }

  dessiner(rdt, now) {
    bqBl.count = 0;
    if (!enContemplation() || relief.play) return;
    this.t.value = now % 6283;
    if (capMesh) capMesh.scale.setScalar(1 + (Math.max(0, littoral.n || 0) + 0.013) / R);
    this.v.value += (clamp(0.25 + 0.5 * leVent, 0.2, 1) - this.v.value) * Math.min(1, rdt * 0.4);
    if (Math.abs(contemplation.vc.y) < 0.62) return;
    if (!this.ok) this.poser();
    let n = 0;
    for (const b of this.L) {
      if (b.p.dot(contemplation.vc) < 0.25) continue;
      Dessin.repereEn(b.p, b.h, R + 0.032, b.s * 1.5, b.t, b.r);
      Dessin.ajouter(bqBl, _zM, _bqK.setRGB(0.9 + 0.1 * b.k, 0.95 + 0.05 * b.k, 1));
    }
    if (bqBl.count) {
      bqBl.instanceMatrix.needsUpdate = true;
      if (bqBl.instanceColor) bqBl.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (Math.abs(contemplation.vc.y) < 0.9 || positionDeVue.d > 15) return;
    const b = Sphere.plusProche(this.L, contemplation.vc, 0.05, () => true);
    if (b) L.push({ k: 'lieu', p: b.p, o: b, t: 'Deux plaques se sont poussées ici, longtemps' });
  }

  poser() {
    this.ok = 1;
    this.L = [];
    const rn = meGraine(((memoireDePlanete.m && memoireDePlanete.m.seed) || 7) + 229);
    let g = 0;
    while (this.L.length < BQB && g++ < 60) {
      const s = g % 2 ? 1 : -1,
        a = rn() * TAU,
        y = lerp(POLE + 0.012, 0.992, rn()),
        c = Math.sqrt(1 - y * y);
      let p = new V3(c * Math.cos(a), s * y, c * Math.sin(a));
      let h = Sphere.capTire(p, rn);
      const n = 7 + Math.floor(rn() * 9),
        sl = 0.5 + rn() * 0.7;
      for (let i = 0; i < n && this.L.length < BQB; i++) {
        if (Math.abs(p.y) > POLE + 0.006 && Planete.altitude(p) < 0.004) {
          const fo = Math.sin((Math.PI * (i + 0.5)) / n);
          this.L.push({
            p: p.clone(),
            h: h.clone().applyAxisAngle(p, 1.57 + (rn() - 0.5) * 0.8),
            s: (0.045 + 0.075 * rn() * fo + 0.03 * fo) * sl,
            t: (rn() - 0.3) * 0.7,
            r: (rn() - 0.5) * 0.5,
            k: rn()
          });
        }
        const q = Sphere.decalerVers(p, h, 0.0075 + 0.004 * rn());
        h.addScaledVector(q, -h.dot(q))
          .normalize()
          .applyAxisAngle(q, (rn() - 0.5) * 0.6);
        p = q;
      }
    }
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    if (this.vu > caracteres.t) return;
    this.vu = caracteres.t + 160;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }
}
const banquise = new Banquise();
const _bqK = new THREE.Color(),
  BQB = SUR_TELEPHONE ? 70 : 130;
const BQGL = `{ vec3 bd = normalize(vWP); float bs = abs(bd.y) - ${(POLE - 0.004).toFixed(3)}, bz = distance(vWP, cameraPosition); vec2 bp = bd.xz * 10. + (bd.y > 0. ? 3. : 41.);
  vec2 bw = (bp + .1 * vec2(sin(bp.y * 5.3), sin(bp.x * 4.7 + 1.)) + .03 * vec2(sin(bp.y * 17.), sin(bp.x * 19.))) * 1.15, bc = floor(bw), bf = fract(bw); float f1 = 9., f2 = 9., id = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 o = vec2(float(i), float(j)), q = bc + o, h = fract(sin(vec2(dot(q, vec2(127.1, 311.7)), dot(q, vec2(269.5, 183.3)))) * 43758.5453); float d = length(o + h - bf); if (d < f1) { f2 = f1; f1 = d; id = fract(h.x * 7. + h.y * 3.); } else if (d < f2) f2 = d; }
  float e = f2 - f1, bo = smoothstep(.026, -.012, bs), w = .035 + .16 * bo; if (bs < -.013 + .018 * id || e < w * .8 * step(.4, bo)) discard;
  float vi = .5 + .5 * sin(bp.x * 1.7 + 2. * sin(bp.y * 1.3)), fa = smoothstep(.03 + .03 * vi, .012, e) * (.35 + .65 * step(.3, vi)), le = smoothstep(.1, .045, e) * (1. - fa);
  diffuseColor.rgb *= mix(vec3(.86, .92, .98), vec3(1.03, 1.02, 1.), id);
  float ri = sin(dot(bp, vec2(5.2, 2.6)) * 3.6 + 2.4 * sin(bp.x * 1.9 - bp.y * 2.7) + 1.3 * sin(bp.y * 6.1)), rk = smoothstep(26., 13., bz) * smoothstep(.1, .3, vi + .3 * id); diffuseColor.rgb *= 1. - .11 * rk * smoothstep(.55, .9, ri) + .05 * rk * smoothstep(-.6, -.95, ri);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .88, .98), le * .55); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2, .47, .7), fa * .85); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .78, .92), bo * smoothstep(.3, .1, e) * .5);
  float so = dot(bp, vec2(.42, .9)), sl = dot(bp, vec2(.9, -.42)), po = smoothstep(.55, 1., sin(so * 9. + 1.6 * sin(sl * 1.1 - uBqT * .9)) * (.5 + .5 * sin(sl * 2.3 - uBqT * 2.1 + 3. * sin(so * 1.7)))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.08, 1.1, 1.12), po * uBqV * .6); }`;
capMat.onBeforeCompile = sh => {
  nightPatch(sh);
  sh.uniforms.uBqT = banquise.t;
  sh.uniforms.uBqV = banquise.v;
  sh.fragmentShader = sh.fragmentShader
    .replace('uniform vec3 uSun;', 'uniform vec3 uSun; uniform float uBqT, uBqV;')
    .replace('#include <color_fragment>', '#include <color_fragment>\n' + BQGL);
};
capMat.customProgramCacheKey = () => 'banquise';
capMat.color.set('#c3d6e6');
capMat.emissive.set('#27343f');
Object.assign(capMat, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, needsUpdate: true });
/* les crêtes : des dalles qui se sont montées dessus */
const bqBl = Forme.enNombreAvecContour(
  (() => {
    const g = new THREE.IcosahedronGeometry(0.5, 0);
    return Forme.assembler([
      [g, '#ffffff', Forme.place(0, 0.06, 0, 1, 0.46, 0.62, 0.5, 0, 0.18)],
      [new THREE.IcosahedronGeometry(0.5, 0), '#cfe6f6', Forme.place(0.3, -0.02, 0.12, 0.7, 0.4, 0.6, -0.4, 0.6, 0.1)]
    ]);
  })(),
  BQB,
  0.006
);

banquise.brancher();
