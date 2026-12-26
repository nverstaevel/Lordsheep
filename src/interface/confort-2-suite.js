const zMin = () => (enContemplation() ? 12.4 : 13.6);

/* arbres et rochers entre la caméra et ce qu'on regarde : on les perce de petits points */
class FondusDeVue {
  uFoc = { value: new V3(0, R, 0) };
  uFk = { value: 0 };
  uCm = { value: new V3() };

  matiere(m, hull) {
    const p = m.onBeforeCompile,
      k = m.customProgramCacheKey(),
      n = m.clone();
    n.onBeforeCompile = (sh, r) => {
      p.call(n, sh, r);
      sh.uniforms.uFoc = this.uFoc;
      sh.uniforms.uFk = this.uFk;
      sh.uniforms.uCm = this.uCm;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vFP; varying float vFC; uniform vec3 uFoc, uCm;')
        .replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvec4 fwp = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nfwp = instanceMatrix * fwp;\n#endif\nvFP = (modelMatrix * fwp).xyz; vec4 fwc = vec4(0., .5, 0., 1.);\n#ifdef USE_INSTANCING\nfwc = instanceMatrix * fwc;\n#endif\nvFC = dot((modelMatrix * fwc).xyz - uCm, normalize(uFoc - uCm));'
        );
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vFP; varying float vFC; uniform vec3 uFoc, uCm; uniform float uFk;')
        .replace(
          '#include <clipping_planes_fragment>',
          '#include <clipping_planes_fragment>\n' + FADEGL.replace('HULLX', hull ? '* 3. + .1' : '').replace('HULLN', hull ? '- .9' : '')
        );
    };
    n.customProgramCacheKey = () => k + 'fade';
    return n;
  }
}
const fondusDeVue = new FondusDeVue();
const FADEGL = `{ vec3 fa = uFoc - uCm; float fl = length(fa); fa /= fl; vec3 fp = vFP - uCm; float ft = dot(fp, fa), fr = length(fp - fa * ft); float fz = max((1. - smoothstep(.75, 1.25, fr)) * step(vFC, fl - .3) * step(0., ft) * uFk, 1. - smoothstep(.5, 1.3, length(fp) HULLN)) * .74; if (fz > .02) { vec2 fq = floor(gl_FragCoord.xy), fh = floor(fq * .5); float fb = fract(fh.x * .5 + fh.y * fh.y * .75) * .25 + fract(fq.x * .5 + fq.y * fq.y * .75); if (fb < fz HULLX) discard; } }`;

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
    m.material = fondusDeVue.matiere(m.material);
    for (const [a, h] of hulls) if (a === m) h.material = fondusDeVue.matiere(h.material, 1);
  }
}
/* ce qui est de l'autre côté de la planète ne se dessine pas */
const _hcm = new V3();
let hidC = -2;
