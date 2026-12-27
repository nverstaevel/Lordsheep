/* ================= v388 : le tronc couché et l'humus =================
   Le tronc couché n'était qu'un rouleau qui s'enfonçait. Il s'use maintenant pour de bon : l'écorce se décolle par plaques et tombe à côté, le bois devient roux et part en petits cubes, le cœur se creuse.
   Ce qu'il en reste est une terre noire. L'oxalis et de petites fleurs blanches y poussent mieux qu'ailleurs, longtemps après que l'on a oublié l'arbre. */
class BoisQuiSeDefait {
  /* le fût : des côtes, une souche plus large, et le bout cassé en échardes autour d'un cœur sombre */
  static fut() {
    const NU = 14,
      Z = [-0.35, -0.3, -0.2, -0.08, 0.05, 0.18, 0.29, 0.36],
      pos = [],
      col = [],
      C = new THREE.Color(),
      pt = (i, j) => {
        const a = (j / NU) * TAU,
          z = Z[i],
          r = (0.071 - 0.022 * ((z + 0.35) / 0.71)) * (1 + 0.05 * Math.sin(a * 5 + z * 9) + 0.03 * Math.sin(z * 22)),
          e = i === Z.length - 1 ? 0.035 * Math.abs(Math.sin(j * 2.3)) : 0;
        return [Math.cos(a) * r, 0.05 + Math.sin(a) * r, z + e];
      };
    for (let i = 0; i < Z.length - 1; i++)
      for (let j = 0; j < NU; j++) {
        const [a, b, c, d] = [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)];
        C.set((j * 3 + i) % 5 === 0 ? '#c9beb0' : '#ffffff');
        for (const p of [a, b, c, a, c, d]) {
          pos.push(...p);
          col.push(C.r, C.g, C.b);
        }
      }
    C.set('#d9b27c');
    for (let j = 0; j < NU; j++) {
      const a = pt(7, j),
        b = pt(7, j + 1),
        k = 0.6,
        c = [b[0] * k, 0.05 + (b[1] - 0.05) * k, 0.33],
        d = [a[0] * k, 0.05 + (a[1] - 0.05) * k, 0.33];
      for (const p of [a, b, c, a, c, d]) {
        pos.push(...p);
        col.push(C.r, C.g, C.b);
      }
    }
    return mrGeo(pos, col);
  }

  static formes(n) {
    const S = BoisQuiSeDefait;
    S.ecorce = Forme.enNombreAvecContour(
      Forme.assembler([
        [
          new THREE.CylinderGeometry(0.071, 0.074, 0.13, 6, 1, true, Math.PI - 0.62, 1.25),
          '#ffffff',
          Forme.place(0, 0, 0, 1, 1, 1, Math.PI / 2, 0, 0)
        ],
        [
          new THREE.CylinderGeometry(0.066, 0.069, 0.125, 6, 1, true, Math.PI - 0.6, 1.2),
          '#c08a56',
          Forme.place(0, 0, 0, 1, 1, 1, Math.PI / 2, 0, 0)
        ]
      ]),
      n * 6,
      0.003
    );
    S.ecorce.material.side = THREE.DoubleSide;
    S.cubes = Forme.enNombreAvecContour(
      Forme.assembler(
        Array.from({ length: 11 }, (_, i) => {
          const a = i * 2.4,
            r = 0.012 * Math.sqrt(i);
          return [
            Forme.boite(0.014, 0.01, 0.012),
            ['#a8562c', '#8c4524', '#bf6c38'][i % 3],
            Forme.place(Math.cos(a) * r, 0.004 + 0.012 * Math.max(0, 1 - r * 28), Math.sin(a) * r, 1, 1, 1, i * 0.7, i * 1.3, i * 0.4)
          ];
        })
      ),
      n * 5,
      0.002
    );
    S.terre = Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.075, 11, 5), '#3d2a1c', Forme.place(0, 0, 0, 1, 0.13, 1.2)],
        [Forme.sphere(0.045, 9, 4), '#4e3826', Forme.place(0.028, 0.004, 0.02, 1, 0.16, 1.1)],
        [Forme.sphere(0.034, 8, 4), '#33231a', Forme.place(-0.03, 0.004, -0.02, 1, 0.18, 1)]
      ]),
      n * 5
    );
    S.oxalis = Forme.enNombre(
      Forme.assembler([
        ...[0, 1, 2, 3].flatMap(t => {
          const x = Math.cos(t * 1.7) * 0.021 * (t ? 1 : 0),
            z = Math.sin(t * 1.7) * 0.021 * (t ? 1 : 0),
            h = 0.022 + 0.005 * (t % 3);
          return [
            [Forme.cylindre(0.0008, 0.001, h, 3), '#9a6a4a', Forme.place(x, h / 2, z)],
            ...[0, 1, 2].map(i => [
              Forme.sphere(0.0085, 6, 3),
              i ? '#7cc05a' : '#8acc66',
              Forme.place(
                x + Math.cos(i * 2.09 + t) * 0.0075,
                h - 0.001,
                z + Math.sin(i * 2.09 + t) * 0.0075,
                1,
                0.16,
                0.85,
                0,
                -(i * 2.09 + t),
                -0.22
              )
            ])
          ];
        })
      ]),
      n * 7
    );
    S.fleur = Forme.enNombre(
      Forme.assembler([
        [Forme.cylindre(0.0008, 0.001, 0.036, 3), '#b07a5a', Forme.place(0, 0.018, 0)],
        ...[0, 1, 2, 3, 4].map(i => [
          Forme.sphere(0.0058, 6, 4),
          '#fbf4fb',
          Forme.place(Math.cos(i * 1.257) * 0.0052, 0.038, Math.sin(i * 1.257) * 0.0052, 1.1, 0.4, 0.75, 0, -i * 1.257, 0.5)
        ]),
        [Forme.sphere(0.0022, 5, 4), '#f2d45a', Forme.place(0, 0.038, 0)]
      ]),
      n * 7
    );
    return [S.ecorce, S.cubes, S.terre, S.oxalis, S.fleur];
  }

  /* six plaques d'écorce ; chacune a son année pour se décoller, glisser à terre, puis disparaître */
  static peler(o, a, use, g, nei) {
    const S = BoisQuiSeDefait;
    for (let i = 0; i < 6; i++) {
      const cote = i % 2 ? 1 : -1,
        n = 1.3 + i * 0.55,
        lache = Sphere.adoucir(n, n + 0.5, a),
        reste = 1 - Sphere.adoucir(n + 2.2, n + 3.6, a);
      if (reste < 0.03) continue;
      const z = -0.25 + i * 0.1,
        ang = -cote * (0.3 + (i % 3) * 0.35);
      souPt(o, cote * 0.075 * lache, z, _so2);
      Dessin.repereEn(
        _so2,
        o.h,
        lerp(g + 0.05 - 0.07 * (1 - use), Planete.rayonDuSol(_so2) - 0.062, lache),
        reste * (1 - 0.13 * ((z + 0.3) / 0.6)),
        0,
        lerp(ang, -cote * 0.25, lache),
        0.25 * lache * cote
      );
      _souM.copy(_zM);
      Dessin.ajouter(
        S.ecorce,
        _souM,
        _souK
          .set(i % 3 ? '#7a5a40' : '#6b4d36')
          .lerp(_soV, 0.35 * lache)
          .lerp(_snowC, nei * 0.6)
      );
    }
  }

  /* le bois en cubes, puis la terre noire et ce qui l'aime */
  static nourrir(o, a, nei, now) {
    const S = BoisQuiSeDefait,
      cu = Sphere.adoucir(3.5, 6, a) * (1 - Sphere.adoucir(9.5, 12, a)),
      hu = Sphere.adoucir(4.5, 9, a),
      s = ArbreParArbre.saison(),
      vert = hu * (nei ? 0 : s < 1.6 ? Sphere.adoucir(0.05, 0.4, s) : 1 - Sphere.adoucir(2.2, 2.8, s)),
      fl = hu * Sphere.adoucir(0.3, 0.55, s) * (1 - Sphere.adoucir(0.95, 1.2, s));
    for (let i = 0; i < 5; i++) {
      const z = -0.26 + i * 0.13,
        c = i % 2 ? 1 : -1;
      if (hu > 0.03) {
        souPt(o, c * 0.012, z, _so2);
        Dessin.repereEn(_so2, o.h, Planete.rayonDuSol(_so2) - 0.002, 0.35 + 0.65 * hu, 0, 0, i * 1.3);
        Dessin.ajouter(S.terre, _zM, _souK.set('#ffffff').lerp(_snowC, nei * 0.7));
      }
      if (cu > 0.03) {
        souPt(o, c * 0.066, z + 0.04, _so2);
        Dessin.repereEn(_so2, o.h, Planete.rayonDuSol(_so2), cu * (0.8 + 0.3 * (i % 3)), 0, 0, i * 2.1);
        Dessin.ajouter(S.cubes, _zM);
      }
    }
    if (vert < 0.04 || positionDeVue.d > 17) return;
    for (let i = 0; i < 7; i++) {
      souPt(o, (i % 2 ? 1 : -1) * (0.035 + 0.012 * (i % 3)), -0.29 + i * 0.095, _so2);
      const y = Planete.rayonDuSol(_so2) + 0.004,
        v = 0.05 * leVent * Math.sin(now * 2 + i);
      /* la nuit et sous la pluie, l'oxalis replie ses feuilles */
      const plie = Horloge.faitNuit(o.p) || Planete.pleut(o.p) ? 0.72 : 1;
      Dessin.repereEn(_so2, o.h, y, 1.35 * vert, v, 0, i * 1.9);
      _souM.copy(_zM).scale(_so1.set(plie, 1, plie));
      Dessin.ajouter(S.oxalis, _souM);
      if (fl > 0.04 && plie === 1) {
        Dessin.repereEn(_so2, o.h, y, 1.3 * fl, v * 1.5, 0.12, i);
        Dessin.ajouter(S.fleur, _zM);
      }
    }
  }
}
const _souM = new THREE.Matrix4();
