/* ================= v463 : des feuillages peints =================
   De loin, les houppes ressemblaient à des ballons à facettes. Elles sont maintenant peintes par touches : chaque touche est un bouquet de feuilles
   qui prend la lumière à sa façon. Le bord de l'ombre se découpe en feuilles, le dessous des branches est frais, la cime est chaude.
   Une seule petite image, faite une fois ; aucun point ni aucun dessin de plus. */
class FeuillagePeint {
  static COTE = 256;

  /* des touches posées l'une sur l'autre, comme des tuiles. Rouge et vert : de quel côté penche la touche ; bleu : du creux sombre à la pointe claire ; alpha : sa nuance */
  static peindre() {
    const N = FeuillagePeint.COTE,
      al = hasardSeme(4630),
      D = new Uint8Array(N * N * 4).fill(128),
      touches = 420;
    for (let n = 0; n < touches; n++) {
      const x = al() * N,
        y = al() * N,
        long = 13 + 7 * al(),
        large = long * (0.5 + 0.12 * al()),
        a = al() * TAU,
        ca = Math.cos(a),
        sa = Math.sin(a),
        pa = al() * TAU,
        pente = 0.35 + 0.65 * al(),
        nuance = al(),
        m = Math.ceil(long + 2);
      for (let j = -m; j <= m; j++)
        for (let i = -m; i <= m; i++) {
          const u = (i * ca + j * sa) / long,
            v = (-i * sa + j * ca) / large,
            /* une feuille : ronde au pied, pointue au bout */
            bord = Math.abs(v) + 0.55 * u * u + 0.28 * Math.max(0, u) * Math.abs(v);
          if (Math.abs(u) > 1 || bord > 0.62) continue;
          const o = ((((y + j) | 0) + N) % N) * N + ((((x + i) | 0) + N) % N),
            creux = Sphere.adoucir(0.62, 0.47, bord);
          D[o * 4] = 128 + 120 * Math.cos(pa) * pente;
          D[o * 4 + 1] = 128 + 120 * Math.sin(pa) * pente;
          D[o * 4 + 2] = 255 * clamp(creux * (0.46 + 0.34 * u + 0.1 * nuance) + 0.06, 0, 1);
          D[o * 4 + 3] = 255 * nuance;
        }
    }
    const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    t.needsUpdate = true;
    return t;
  }

  static image = { value: null };

  /* finesse : combien de fois l'image tient dans une unité du modèle ; force : combien les touches se penchent */
  static sur(matiere, finesse, force = 1) {
    const avant = matiere.onBeforeCompile,
      cle = matiere.customProgramCacheKey;
    matiere.onBeforeCompile = sh => {
      avant.call(matiere, sh);
      sh.uniforms.uFpT = FeuillagePeint.image;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vFpL, vFpN, vFpU; varying float vFpM;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
  vFpL = position * ${finesse.toFixed(3)}; vFpN = normal;
  /* le bois est brun, la feuille est blanche ou verte : on ne peint que la feuille */
  vFpM = step(color.r * .97, color.g);
  { vec3 fu = vec3(0., 1., 0.);
#ifdef USE_INSTANCING
    fu = normalize(instanceMatrix[3].xyz + instanceMatrix[1].xyz * .01);
#endif
    vFpU = (viewMatrix * vec4(fu, 0.)).xyz; }`
        );
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          '#define SANSOMBRE\n#include <common>\nuniform sampler2D uFpT; varying vec3 vFpL, vFpN, vFpU; varying float vFpM;'
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
  if (vFpM > .5) {
    /* une seule touche par point : celle du côté qui nous fait face. Au joint, la peinture se brouille en un ton moyen, on ne le voit pas */
    vec3 fw = abs(vFpN);
    vec4 ft = texture2D(uFpT, fw.y > max(fw.x, fw.z) ? vFpL.xz + .37 : fw.x > fw.z ? vFpL.zy : vFpL.xy + .71);
    vec2 fp = (ft.rg - .5) * 2.;
    normal = normalize(normal + (vec3(fp.x, fp.y, 0.) + vFpU * fp.y * .3) * ${(0.62 * force).toFixed(3)});
    float fh = smoothstep(-.75, .8, dot(normal, normalize(vFpU)));
    diffuseColor.rgb *= mix(vec3(.60, .72, .84), vec3(1.1, 1.06, .92), fh);
    diffuseColor.rgb *= mix(1., mix(.72, 1.2, ft.b), ${force.toFixed(2)});
    diffuseColor.rgb *= mix(vec3(.93, 1.02, .95), vec3(1.08, 1., .94), ft.a);
  }`
        );
    };
    matiere.customProgramCacheKey = () => cle.call(matiere) + 'peint' + finesse + '/' + force;
    matiere.needsUpdate = true;
  }

  /* la silhouette n'est plus un cercle : chaque point du bord avance ou recule un peu, toujours le même */
  static bosseler(geo, k) {
    const P = geo.attributes.position,
      C = geo.attributes.color,
      L = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      if (C.getX(i) * 0.97 > C.getY(i)) continue;
      const x = P.getX(i),
        y = P.getY(i),
        z = P.getZ(i),
        h = Math.sin(Math.round(x * 3000) * 12.9 + Math.round(y * 3000) * 78.2 + Math.round(z * 3000) * 37.7) * 43758.5,
        d = (h - Math.floor(h) - 0.45) * k;
      P.setXYZ(i, x + L.getX(i) * d, y + L.getY(i) * d, z + L.getZ(i) * d);
    }
    P.needsUpdate = true;
  }
}
FeuillagePeint.image.value = FeuillagePeint.peindre();
/* [le feuillage, la finesse des touches, combien le bord se bosselle, la force] */
for (const [m, finesse, bosse, force] of [
  [leafMesh, 1.5, 0.03, 1],
  [jgArC, 0.85, 0.045, 1],
  [knCim, 0.95, 0.03, 0.9],
  [ozEuC, 1.05, 0.04, 0.9],
  [ozBaF, 2, 0, 0.7],
  [mgTc, 1.3, 0.03, 1],
  [plEraC, 1.25, 0.035, 1],
  [plHeC, 1.25, 0.035, 1],
  [plPin, 1.4, 0.022, 0.9],
  [NTA.saule.f, 2, 0.016, 0.9],
  [NTA.bouleau.f, 2.4, 0.012, 1],
  [NTA.cerisier.f, 2.2, 0.018, 1],
  [mtSap, 2.1, 0.03, 0.42],
  [rhFeuille, 0.45, 0.1, 0.9],
  [cxFeuil, 0.45, 0.1, 0.9],
  [liG[2], 4.5, 0.009, 0.85],
  [liG[3], 4.5, 0.009, 0.85],
  [liG[4], 6, 0.006, 0.42],
  [liG[5], 4, 0.006, 0.8]
]) {
  FeuillagePeint.sur(m.material, finesse, force);
  if (bosse) FeuillagePeint.bosseler(m.geometry, bosse);
  /* une encre de feuille, plus douce que le noir */
  for (const [a, h] of hulls) if (a === m) h.material.color.set('#1b2715');
}
