/* ================= v386 : chaque essence a sa forme =================
   Tous les feuillus portaient les quatre mêmes boules. Elles se rangent maintenant autrement selon l'arbre : le chêne les étale, le tremble les empile, l'orme les lève en éventail, le hêtre les serre en dôme, le merisier les pose par étages.
   Le modèle reste unique : chaque point sait à quelle boule il appartient, et le nuanceur la déplace. Aucun dessin de plus. */
class Houppes {
  static ORIGINE = [
    [0, 0.45, 0],
    [0.13, 0.38, 0.06],
    [-0.12, 0.4, -0.05],
    [0.02, 0.58, 0.04]
  ];

  /* pour chaque essence, les quatre boules : où, et de quelle taille ; puis l'aplatissement */
  static FORMES = [
    {
      b: [
        [0, 0.46, 0, 1.02],
        [0.205, 0.43, 0.06, 1.12],
        [-0.19, 0.44, -0.07, 1.18],
        [0.04, 0.56, 0.02, 1.35]
      ],
      a: 0.84
    },
    {
      b: [
        [0, 0.41, 0, 0.9],
        [0.04, 0.32, 0.03, 0.92],
        [-0.035, 0.53, -0.01, 1.05],
        [0.012, 0.66, 0.015, 0.95]
      ],
      a: 1.16
    },
    {
      b: [
        [0, 0.47, 0, 0.86],
        [0.165, 0.53, 0.07, 1.02],
        [-0.155, 0.54, -0.07, 1.1],
        [0.015, 0.62, 0.02, 1.32]
      ],
      a: 0.76
    },
    {
      b: [
        [0, 0.47, 0, 1.14],
        [0.1, 0.37, 0.07, 1.12],
        [-0.1, 0.38, -0.06, 1.18],
        [0.01, 0.6, 0.02, 1.24]
      ],
      a: 1.02
    },
    {
      b: [
        [0.02, 0.41, 0, 0.88],
        [0.15, 0.37, 0.07, 0.92],
        [-0.125, 0.47, -0.06, 0.95],
        [0.075, 0.6, 0.04, 1.12]
      ],
      a: 0.74
    }
  ];

  static TABLE =
    '\nvec4 hoB(float p, float b) {\n' +
    Houppes.FORMES.map(
      (f, p) =>
        `  if (p < ${p}.5) return ${f.b.map((q, b) => `${b < 3 ? `b < ${b}.5 ? ` : ''}vec4(${q.map(v => v.toFixed(3)).join(', ')})${b < 3 ? ' : ' : ''}`).join('')};\n`
    ).join('') +
    '  return vec4(0., .45, 0., 1.);\n}\n';

  /* v443 : l'automne, les houppes s'en vont une par une, la cime d'abord, le cœur en dernier. Aucune ne se troue. */
  static RESTE =
    'float reste = 1. - (aBl < .5 ? smoothstep(.5, .98, vNu) : aBl < 1.5 ? smoothstep(.2, .66, vNu) : aBl < 2.5 ? smoothstep(.36, .82, vNu) : smoothstep(.02, .46, vNu));';

  static GL = `{ ${Houppes.RESTE} vec4 hq = hoB(vPo, aBl); vec3 ho = aBl < .5 ? vec3(0., .45, 0.) : aBl < 1.5 ? vec3(.13, .38, .06) : aBl < 2.5 ? vec3(-.12, .4, -.05) : vec3(.02, .58, .04);
    transformed = hq.xyz + (transformed - ho) * hq.w * reste * vec3(1., ${Houppes.FORMES.map((f, p) => (p < 4 ? `vPo < ${p}.5 ? ` : '') + f.a.toFixed(2) + (p < 4 ? ' : ' : '')).join('')}, 1.); }`;

  /* fins : où s'arrête chaque boule dans la liste des points */
  static numeroter(geo, fins) {
    if (!fins) {
      let v = 0;
      fins = geo.userData.n.map(c => (v += c));
    }
    const a = new Float32Array(geo.attributes.position.count);
    let b = 0;
    for (let i = 0; i < a.length; i++) {
      while (b < 3 && i >= fins[b]) b++;
      a[i] = b;
    }
    geo.setAttribute('aBl', new THREE.BufferAttribute(a, 1));
    return geo;
  }

  static placer(x, y, z, p, b) {
    const o = Houppes.ORIGINE[b],
      F = Houppes.FORMES[p],
      q = F.b[b];
    return [q[0] + (x - o[0]) * q[3], q[1] + (y - o[1]) * q[3] * F.a, q[2] + (z - o[2]) * q[3]];
  }
}
