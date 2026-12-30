/* ================= v390 : de l'ouverture à la graine =================
   Une fleur rapetissait, puis disparaissait. Elle commence maintenant par un bouton vert, s'ouvre, puis se fane ; ses pétales pendent, le cœur gonfle, et la tige porte une graine jusqu'à ce que le vent la prenne.
   Le coquelicot fait une poivrière, le bleuet et l'aster une houppe qui s'envole, les autres une petite tête sèche. Quand la saison passe, il y a moins de fleurs, et non des fleurs plus petites. */
class FleurEnGraine {
  static DUREE = 58;
  /* 0 tête sèche, 1 poivrière, 2 houppe */
  static FRUIT = [0, 0, 1, 2, 0, 2];
  st = { graines: 0, envols: 0 };

  /* chacune a son tour : ouverte, ou finie */
  static but(f) {
    if (ecosysteme.snow > 0.3) return 0;
    return ((f.ph * 7.13) % 1) * 0.98 < FLS[f.sp].s[ecosysteme.si] ? 1 : 0;
  }

  static passer(f, but, dt) {
    if (but) {
      if (f.b > 0.6) f.mur = 1;
      if (f.gr > 0) f.gr = 0;
      return;
    }
    if (f.mur && f.b < 0.7) {
      f.mur = 0;
      f.gr = 0.001;
      fleurEnGraine.st.graines++;
    }
    if (f.gr > 0 && (f.gr += dt / FleurEnGraine.DUREE) >= 1) f.gr = 0;
  }

  static tige(f) {
    return f.gr > 0 ? 0.85 * (1 - Sphere.adoucir(0.86, 1, f.gr)) : 0;
  }

  static fane(f) {
    return f.gr > 0 ? _fgC.copy(f.col).lerp(_fgB, Math.min(0.85, f.gr * 5)) : f.col;
  }

  debuter() {
    for (const m of fgTous) m.count = 0;
  }

  /* _zM porte la fleur ; haut : le bout de la tige */
  dessinerUne(f, haut, pli, ouvert, rdt, now) {
    const A = Sphere.adoucir;
    if (!(f.gr > 0)) {
      const k = A(0.08, 0.3, f.b) * (1 - A(0.6, 0.85, f.b));
      if (k > 0.04 && positionDeVue.d < 18) this.poser(fgBouton, haut, pli, k, k, _fgC.copy(f.col).lerp(_fgV, 1 - A(0.35, 0.65, f.b)));
      return;
    }
    const g = f.gr,
      k = A(0.02, 0.26, g) * (1 - A(0.88, 1, g)),
      t = FleurEnGraine.FRUIT[f.sp];
    if (k < 0.04) return;
    if (t < 2) {
      this.poser(t ? fgPoivre : fgTete, haut, pli, k, k, _fgC.copy(_fgV).lerp(_fgB, A(0.2, 0.5, g)));
      return;
    }
    /* la houppe se dégarnit : à chaque rafale, quelques aigrettes */
    const reste = 1 - A(0.45, 0.86, g);
    if (reste < 0.05) return this.poser(fgTete, haut, pli, k * 0.55, k * 0.5, _fgB);
    this.poser(fgHouppe, haut, pli, 0.8 * k * (0.45 + 0.55 * reste), 0.8 * k, _fgC.set('#ffffff'));
    if (g > 0.45 && positionDeVue.d < 15 && Math.random() < rdt * (0.2 * (1 + 2 * leVent) + 5 * rafaleEn(f.p))) {
      lancerParticule(0, _fgP.setFromMatrixPosition(_fgM), f.p, 0.07 * (0.5 + leVent), 0.03, 5, 0.011, '#fbf6ea', 0.004);
      this.st.envols++;
    }
  }

  poser(m, haut, pli, l, h, c) {
    Dessin.attacher(_fgM, _zM, 0, haut, 0, pli * 0.6);
    Dessin.ajouter(m, _fgM.scale(_fgS.set(1.9 * l, 1.9 * h, 1.9 * l)), c);
  }
}
const fleurEnGraine = new FleurEnGraine();
const _fgM = new THREE.Matrix4(),
  _fgP = new V3(),
  _fgS = new V3(),
  _fgC = new THREE.Color(),
  _fgV = new THREE.Color('#7fae4e'),
  _fgB = new THREE.Color('#a8814f');
const FGN = SUR_TELEPHONE ? 90 : 220,
  fgBouton = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0095, 7, 5), '#ffffff', Forme.place(0, 0.009, 0, 0.8, 1.25, 0.8)],
      [Forme.sphere(0.0092, 7, 4), '#7fb050', Forme.place(0, 0.004, 0, 0.92, 0.95, 0.92)]
    ]),
    FGN
  ),
  fgTete = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0085, 7, 5), '#ffffff', Forme.place(0, 0.004, 0, 1, 0.8, 1)],
      ...Array.from({ length: 9 }, (_, i) => {
        const a = i * 2.4,
          r = 0.0022 * Math.sqrt(i);
        return [
          Forme.cone(0.0017, 0.006, 3),
          '#e8d6b4',
          Forme.place(Math.cos(a) * r, 0.0125 - r * 0.6, Math.sin(a) * r, 1, 1, 1, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5)
        ];
      })
    ]),
    FGN
  ),
  fgPoivre = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0105, 9, 6), '#ffffff', Forme.place(0, 0.011, 0, 0.9, 1.2, 0.9)],
      [Forme.cylindre(0.0098, 0.0082, 0.0035, 9), '#d8c098', Forme.place(0, 0.0238, 0)],
      [Forme.cylindre(0.0035, 0.0035, 0.004, 6), '#8a6a44', Forme.place(0, 0.0262, 0)]
    ]),
    FGN
  ),
  fgHouppe = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0062, 7, 5), '#a08a5a', Forme.place(0, 0.003, 0, 1, 0.9, 1)],
      ...Array.from({ length: 26 }, (_, i) => {
        const y = 1 - (i + 0.5) / 20,
          r = Math.sqrt(Math.max(0, 1 - y * y)),
          a = i * 2.4,
          n = new V3(Math.cos(a) * r, y * 0.9 + 0.12, Math.sin(a) * r).normalize(),
          m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), n));
        m.setPosition(n.x * 0.0125, 0.005 + n.y * 0.0125, n.z * 0.0125);
        return [Forme.cone(0.0024, 0.0115, 3), i % 2 ? '#fbf7ec' : '#e9e2d0', m.multiply(new THREE.Matrix4().makeRotationX(Math.PI))];
      })
    ]),
    FGN
  );
const fgTous = [fgBouton, fgTete, fgPoivre, fgHouppe];
Z2M.push(...fgTous);
