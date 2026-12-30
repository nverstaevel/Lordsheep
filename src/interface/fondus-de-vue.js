const zMin = () => 12.4;

/* v467 : ce qui se met entre l'œil et la scène devient du verre.
   Avant, on perçait ces arbres de petits points. Maintenant la plante entière s'éclaircit d'un seul tenant : elle quitte le dessin ordinaire
   et se redessine à la fin, transparente. On pose d'abord sa forme sans couleur, pour ne voir que sa face avant et pas ses branches en double. */
class FondusDeVue {
  static AU_PLUS = 24;
  uFoc = { value: new V3(0, R, 0) };
  uFk = { value: 0 };
  uCm = { value: new V3() };
  /* combien ce qui cache s'efface, et combien ce qui frôle l'œil s'efface */
  uFe = { value: new THREE.Vector2(0, 0) };
  suivis = [];
  verres = 0;

  /* pour une plante : où est son centre, sa taille ; et combien elle gêne, de 0 à 1. Le même calcul existe plus bas en JavaScript */
  static GLSL = `float fvGene(mat4 im) {
    float s = max(length(im[0].xyz), max(length(im[1].xyz), length(im[2].xyz))), r = uFs.w * s;
    vec3 v = (im * vec4(uFs.xyz, 1.)).xyz - uCm, a = uFoc - uCm; float l = length(a); a /= l;
    float t = dot(v, a), e = length(v - a * t);
    float g = smoothstep(.15, .8, l - t) * step(0., t) * (1. - smoothstep(.3, .85, e - r * .7)) * uFe.x;
    return max(g, (1. - smoothstep(.15, .9, length(v) - r)) * uFe.y); }`;

  gene(M, o, c) {
    const s = Math.sqrt(
        Math.max(
          M[o] ** 2 + M[o + 1] ** 2 + M[o + 2] ** 2,
          M[o + 4] ** 2 + M[o + 5] ** 2 + M[o + 6] ** 2,
          M[o + 8] ** 2 + M[o + 9] ** 2 + M[o + 10] ** 2
        )
      ),
      r = c.w * s,
      m = this.uCm.value,
      x = M[o] * c.x + M[o + 4] * c.y + M[o + 8] * c.z + M[o + 12] - m.x,
      y = M[o + 1] * c.x + M[o + 5] * c.y + M[o + 9] * c.z + M[o + 13] - m.y,
      z = M[o + 2] * c.x + M[o + 6] * c.y + M[o + 10] * c.z + M[o + 14] - m.z,
      d2 = x * x + y * y + z * z,
      a = this.axe,
      t = x * a.x + y * a.y + z * a.z,
      e = Math.sqrt(Math.max(0, d2 - t * t)),
      g = t < 0 ? 0 : Sphere.adoucir(0.15, 0.8, this.loin - t) * (1 - Sphere.adoucir(0.3, 0.85, e - r * 0.7)) * this.uFe.value.x;
    return Math.max(g, (1 - Sphere.adoucir(0.15, 0.9, Math.sqrt(d2) - r)) * this.uFe.value.y);
  }
  axe = new V3();
  loin = 1;

  /* la même matière sert aux plantes ordinaires (verre = 0 : celles qui gênent n'y sont plus) et aux plantes de verre : un seul pinceau à préparer */
  matiere(m, geometrie, verre, contour) {
    const p = m.onBeforeCompile,
      k = m.customProgramCacheKey(),
      n = m.clone();
    if (!geometrie.boundingSphere) geometrie.computeBoundingSphere();
    const b = geometrie.boundingSphere;
    n.userData.sphere = new THREE.Vector4(b.center.x, b.center.y, b.center.z, b.radius);
    n.onBeforeCompile = (sh, r) => {
      p.call(n, sh, r);
      Object.assign(sh.uniforms, { uFoc: this.uFoc, uCm: this.uCm, uFe: this.uFe });
      sh.uniforms.uFs = { value: n.userData.sphere };
      sh.uniforms.uFv = { value: new THREE.Vector2(verre, contour ? 0.8 : 0.72) };
      sh.vertexShader = sh.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying float vFz; uniform vec3 uFoc, uCm; uniform vec4 uFs; uniform vec2 uFe, uFv;\n' + FondusDeVue.GLSL
        )
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\n#ifdef USE_INSTANCING\nvFz = fvGene(instanceMatrix);\n#else\nvFz = 0.;\n#endif\nif (uFv.x < .5 && vFz > .01) gl_Position = vec4(2., 2., 2., 1.);'
        );
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFz; uniform vec2 uFv;');
      const fin = sh.fragmentShader.lastIndexOf('}');
      sh.fragmentShader = sh.fragmentShader.slice(0, fin) + 'gl_FragColor.a *= 1. - vFz * uFv.y; }';
    };
    n.customProgramCacheKey = () => k + 'verre';
    return n;
  }

  suivre(m) {
    const contour = hulls.find(h => h[0] === m);
    this.suivis.push({ m, h: contour && contour[1], v: null });
    m.material = this.matiere(m.material, m.geometry, 0);
    if (contour) contour[1].material = this.matiere(contour[1].material, m.geometry, 0, 1);
  }

  /* les doubles de verre naissent la première fois qu'une plante gêne : ils reprennent la matière telle qu'elle est devenue */
  faireVerre(s) {
    const n = FondusDeVue.AU_PLUS,
      double = (mat, ordre, forme) => {
        const v = mat.clone();
        v.onBeforeCompile = (sh, r) => {
          mat.onBeforeCompile.call(v, sh, r);
          sh.uniforms.uFv.value = new THREE.Vector2(1, sh.uniforms.uFv.value.y);
        };
        v.customProgramCacheKey = () => mat.customProgramCacheKey();
        v.transparent = true;
        v.depthWrite = !!forme;
        v.colorWrite = !forme;
        const x = new THREE.InstancedMesh(s.m.geometry, v, n);
        x.frustumCulled = false;
        x.renderOrder = ordre;
        x.userData.verre = 1; /* ni trié ni allégé avec les autres : il ne vit que le temps d'une image */
        x.count = 0;
        scene.add(x);
        return x;
      };
    s.v = [double(s.m.material, 60, 1), double(s.m.material, 61)];
    if (s.h) s.v.push(double(s.h.material, 62));
    const M = (s.M = s.v[0].instanceMatrix);
    M.setUsage(THREE.DynamicDrawUsage);
    if (s.m.instanceColor) {
      s.C = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
      s.C.setUsage(THREE.DynamicDrawUsage);
    }
    s.v.forEach((x, i) => {
      x.instanceMatrix = M;
      if (s.C && (i < 2 || s.h.instanceColor)) x.instanceColor = s.C;
    });
  }

  /* juste avant l'image, quand tout est à sa place */
  assembler() {
    const e = this.uFe.value,
      pres = positionDeVue.d < 18 && !relief.play && !plongee.on;
    e.set(pres && this.uFk.value > 0.01 ? this.uFk.value : 0, pres ? 1 : 0);
    this.verres = 0;
    camera.updateMatrixWorld();
    this.uCm.value.setFromMatrixPosition(camera.matrixWorld);
    this.loin = this.axe.copy(this.uFoc.value).sub(this.uCm.value).length();
    this.axe.divideScalar(this.loin);
    for (const s of this.suivis) {
      let n = 0;
      if (pres && s.m.visible) {
        const A = s.m.instanceMatrix.array,
          c = s.m.material.userData.sphere,
          rangs = vuesAllegees.rangs(s.m);
        for (let q = 0; q < s.m.count && n < FondusDeVue.AU_PLUS; q++) {
          const i = rangs ? rangs[q] : q;
          if (this.gene(A, i * 16, c) < 0.009) continue;
          if (!s.v) this.faireVerre(s);
          for (let j = 0; j < 16; j++) s.M.array[n * 16 + j] = A[i * 16 + j];
          if (s.C) for (let j = 0; j < 3; j++) s.C.array[n * 3 + j] = s.m.instanceColor.array[i * 3 + j];
          n++;
        }
      }
      if (!s.v) continue;
      this.verres += n;
      for (const x of s.v) {
        x.count = n;
        x.layers.mask = n ? 1 : 0;
      }
      if (!n) continue;
      s.v[0].material.color.copy(s.m.material.color);
      s.v[1].material.color.copy(s.m.material.color);
      for (const [a, k] of [
        [s.M, 16],
        [s.C, 3]
      ])
        if (a) {
          a.updateRange.offset = 0;
          a.updateRange.count = n * k;
          a.needsUpdate = true;
        }
    }
  }
}
const fondusDeVue = new FondusDeVue();

let fadeOn = 0;
function cfFade() {
  if (fadeOn) return;
  fadeOn = 1;
  for (const m of [
    treeMesh,
    leafMesh,
    rockMesh,
    rvReed,
    mtSap,
    cactMesh,
    klBru,
    eaStk,
    lvC,
    plBam,
    plEraT,
    plEraC,
    plPin,
    plHeT,
    plHeC,
    knTro,
    knCim,
    ozEuT,
    ozEuC,
    jgArT,
    jgArC,
    ...['saule', 'bouleau', 'cerisier'].flatMap(k => [NTA[k].b, NTA[k].f])
  ]) {
    if (!m) continue;
    fondusDeVue.suivre(m);
  }
}
/* ce qui est de l'autre côté de la planète ne se dessine pas */
const _hcm = new V3();
let hidC = -2;
