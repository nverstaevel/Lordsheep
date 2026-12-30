const _tuA = new THREE.Matrix4(),
  _tuB = new THREE.Matrix4(),
  _tu1 = new V3(),
  _tu2 = new V3(),
  _tu3 = new V3(),
  _tuK = new THREE.Color();
const convientAuxToisons = q =>
    Planete.altitude(q) > 0.005 && Planete.altitude(q) < 0.13 && !(relief.on && Planete.estTropRaide(q)) && !Planete.estMouille(q, 0.006),
  convientALaToundra = q => convientAuxToisons(q) && Sphere.distance(q, toundra.c) < TUR + 0.05;
/* 1 : manteau d'hiver, 0 : manteau d'été */
const tuBlanc = () =>
  ecosysteme.si === 3
    ? 1
    : ecosysteme.si === 2
      ? clamp(ecosysteme.f * 1.6 - 0.5, 0, 1)
      : ecosysteme.si === 0
        ? clamp(1.1 - ecosysteme.f * 1.7, 0, 1)
        : 0;

/* ---------- les bêtes ---------- */
class CielDeToundra {
  m = '#4a362a';
  c = '#6a4e3a';
  b = '#e8dcc4';
  r = '#8a7462';

  cote(k) {
    return [
      Forme.branche(new V3(k * 0.012, 0.052, 0.01), new V3(k * 0.05, 0.035, 0.012), 0.016, 0.012, this.b),
      Forme.branche(new V3(k * 0.05, 0.036, 0.012), new V3(k * 0.058, -0.005, 0.03), 0.012, 0.008, '#cdbd9e'),
      Forme.branche(new V3(k * 0.058, -0.004, 0.029), new V3(k * 0.072, 0.018, 0.052), 0.008, 0.0025, '#3a2c22')
    ];
  }
}
const cielDeToundra = new CielDeToundra();
const tuBois = k => [
  Forme.branche(new V3(k * 0.012, 0.045, -0.004), new V3(k * 0.04, 0.115, -0.035), 0.0062, 0.0052, '#a58c6c'),
  Forme.branche(new V3(k * 0.04, 0.114, -0.035), new V3(k * 0.05, 0.19, 0.01), 0.0052, 0.0036, '#a58c6c'),
  Forme.branche(new V3(k * 0.049, 0.185, 0.008), new V3(k * 0.035, 0.225, 0.04), 0.0036, 0.002, '#c9b494'),
  Forme.branche(new V3(k * 0.044, 0.14, -0.022), new V3(k * 0.062, 0.165, -0.06), 0.004, 0.002, '#c9b494'),
  Forme.branche(new V3(k * 0.014, 0.055, -0.002), new V3(k * 0.012, 0.075, 0.05), 0.004, 0.002, '#c9b494')
];
const tuQd = {
  mus: {
    ech: 1.45,
    y: 0.165,
    hy: 0.02,
    hz: 0.15,
    lx: 0.05,
    ly: 0.07,
    lf: 0.085,
    lb: -0.09,
    f: 8,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.115, 11, 8), cielDeToundra.m, Forme.place(0, 0.015, -0.01, 0.84, 0.9, 1.45)],
        [Forme.sphere(0.09, 9, 7), cielDeToundra.c, Forme.place(0, 0.06, 0.055, 0.85, 0.8, 1.05)],
        [Forme.sphere(0.06, 8, 6), '#c9b08c', Forme.place(0, 0.092, -0.035, 0.85, 0.5, 1.3)],
        ...Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * TAU;
          return [
            Forme.cone(0.034, 0.11, 5),
            i % 2 ? cielDeToundra.m : '#5a4232',
            Forme.place(Math.sin(a) * 0.075, -0.075, Math.cos(a) * 0.135 - 0.01, 1, 1, 1, Math.PI)
          ];
        })
      ]),
      TUN.mu,
      0.012
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.055, 9, 7), cielDeToundra.m, Forme.place(0, 0.008, 0.018, 0.9, 1, 1.1)],
        [Forme.sphere(0.036, 8, 6), '#5a4232', Forme.place(0, -0.018, 0.066, 0.9, 0.9, 1)],
        [Forme.sphere(0.022, 7, 5), '#d8c8b0', Forme.place(0, -0.024, 0.09, 1.1, 0.8, 0.5)],
        [Forme.sphere(0.026, 7, 5), cielDeToundra.b, Forme.place(0, 0.05, 0.02, 1.3, 0.55, 0.9)],
        ...cielDeToundra.cote(1),
        ...cielDeToundra.cote(-1),
        ...Forme.oeil(0.04, 0.016, 0.048, 0.0066)
      ]),
      TUN.mu,
      0.009
    ),
    P: Forme.enNombreAvecContour(jgPa(0.021, 0.09, '#d8ccb4', '#2c221c'), TUN.mu * 4, 0.007)
  },
  muv: {
    ech: 1.45,
    y: 0.165,
    hy: 0.02,
    hz: 0.14,
    lx: 0.046,
    ly: 0.06,
    lf: 0.08,
    lb: -0.085,
    f: 11,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.112, 11, 8), '#5a4232', Forme.place(0, 0.01, -0.01, 0.86, 0.9, 1.35)],
        [Forme.sphere(0.085, 9, 7), '#6f523c', Forme.place(0, 0.045, 0.04, 0.85, 0.8, 1.05)],
        ...Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * TAU;
          return [
            Forme.cone(0.034, 0.08, 5),
            i % 2 ? '#5a4232' : '#6a4e3a',
            Forme.place(Math.sin(a) * 0.07, -0.06, Math.cos(a) * 0.115 - 0.01, 1, 1, 1, Math.PI)
          ];
        })
      ]),
      2,
      0.012
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.06, 9, 7), '#5a4232', Forme.place(0, 0.01, 0.018, 0.95, 1, 1.05)],
        [Forme.sphere(0.036, 8, 6), '#7a5c46', Forme.place(0, -0.012, 0.066, 0.95, 0.9, 0.9)],
        ...jgOr(0.052, 0.03, -0.006, 0.016, '#5a4232', '#c9b08c'),
        ...Forme.oeil(0.04, 0.02, 0.05, 0.0082)
      ]),
      2,
      0.009
    ),
    P: Forme.enNombreAvecContour(jgPa(0.021, 0.1, '#d8ccb4', '#2c221c'), 8, 0.007)
  },
  lar: {
    ech: 1.6,
    y: 0.155,
    hy: 0.045,
    hz: 0.14,
    lx: 0.034,
    ly: 0.03,
    lf: 0.08,
    lb: -0.085,
    qy: 0.02,
    qz: -0.13,
    f: 11,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.068, 10, 8), '#f4f1ea', Forme.place(0, 0, -0.005, 0.82, 0.95, 1.75)],
        [Forme.sphere(0.064, 9, 7), '#ffffff', Forme.place(0, 0.01, 0.08, 0.92, 1.05, 0.95)],
        [Forme.sphere(0.05, 8, 6), '#dcd6ca', Forme.place(0, 0.035, -0.02, 0.7, 0.6, 1.8)]
      ]),
      3,
      0.009
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.043, 9, 7), '#f4f1ea', Forme.place(0, 0.012, 0.01, 1, 0.92, 1)],
        [Forme.sphere(0.022, 8, 6), '#ffffff', Forme.place(0, -0.002, 0.056, 0.85, 0.75, 1.4)],
        [Forme.sphere(0.008, 6, 4), '#1a1614', Forme.place(0, 0.008, 0.085)],
        ...[1, -1].map(k => [Forme.cone(0.016, 0.038, 4), '#e8e2d6', Forme.place(k * 0.026, 0.056, -0.004, 1, 1, 0.5)]),
        ...Forme.oeil(0.0195, 0.02, 0.044, 0.0058, '#ffc83a')
      ]),
      3,
      0.007
    ),
    P: Forme.enNombreAvecContour(jgPa(0.0145, 0.118, '#f4f1ea', '#e4ddd0'), 12, 0.006),
    Q: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.026, 8, 6), '#f4f1ea', Forme.place(0, -0.012, -0.05, 0.8, 0.85, 2.3, -0.45)],
        [Forme.sphere(0.016, 6, 5), '#b8b0a4', Forme.place(0, -0.035, -0.105, 0.8, 0.8, 1.3, -0.45)]
      ]),
      3,
      0.006
    )
  },
  rpo: {
    ech: 1.5,
    y: 0.088,
    hy: 0.032,
    hz: 0.078,
    lx: 0.02,
    ly: 0.02,
    lf: 0.045,
    lb: -0.045,
    qy: 0.012,
    qz: -0.07,
    f: 15,
    C: Forme.enNombreAvecContour(
      Forme.assembler([[Forme.sphere(0.046, 9, 7), '#ffffff', Forme.place(0, 0, -0.004, 0.88, 0.95, 1.6)]]),
      1,
      0.006
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.031, 9, 7), '#ffffff', Forme.place(0, 0.008, 0.006, 1.02, 0.92, 1)],
        [Forme.sphere(0.014, 7, 5), '#ffffff', Forme.place(0, -0.002, 0.035, 0.85, 0.75, 1.35)],
        [Forme.sphere(0.0055, 5, 4), '#1a1614', Forme.place(0, 0.003, 0.053)],
        ...[1, -1].map(k => [Forme.sphere(0.0125, 6, 5), '#ffffff', Forme.place(k * 0.0195, 0.036, -0.002, 1, 1.1, 0.5)]),
        ...Forme.oeil(0.0135, 0.013, 0.029, 0.005)
      ]),
      1,
      0.005
    ),
    P: Forme.enNombreAvecContour(jgPa(0.0095, 0.062, '#ffffff', '#f0ece4'), 4, 0.004),
    Q: Forme.enNombreAvecContour(
      Forme.assembler([[Forme.sphere(0.03, 8, 6), '#ffffff', Forme.place(0, 0.004, -0.055, 0.85, 0.85, 1.9)]]),
      1,
      0.005
    )
  },
  ren: {
    ech: 1.4,
    y: 0.2,
    hy: 0.07,
    hz: 0.15,
    lx: 0.036,
    ly: 0.035,
    lf: 0.09,
    lb: -0.095,
    f: 9,
    C: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.082, 10, 8), cielDeToundra.r, Forme.place(0, 0, -0.01, 0.8, 0.92, 1.6)],
        [Forme.sphere(0.052, 9, 7), '#f0e8da', Forme.place(0, 0.03, 0.105, 0.8, 1.35, 0.85, 0.5)],
        [Forme.sphere(0.045, 8, 6), '#f0e8da', Forme.place(0, 0.0, -0.125, 0.9, 0.9, 0.7)],
        [Forme.sphere(0.062, 8, 6), '#a8927e', Forme.place(0, -0.03, 0, 0.8, 0.7, 1.6)]
      ]),
      TUN.re,
      0.009
    ),
    H: Forme.enNombreAvecContour(
      Forme.assembler([
        [Forme.sphere(0.036, 9, 7), cielDeToundra.r, Forme.place(0, 0.012, 0.012, 0.88, 1, 1.15)],
        [Forme.sphere(0.024, 8, 6), '#6a5646', Forme.place(0, -0.006, 0.052, 0.9, 0.9, 1.3)],
        [Forme.sphere(0.015, 7, 5), '#efe6d8', Forme.place(0, -0.008, 0.076, 1.05, 0.9, 0.6)],
        ...jgOr(0.034, 0.03, -0.012, 0.014, cielDeToundra.r, '#efe6d8'),
        ...tuBois(1),
        ...tuBois(-1),
        ...Forme.oeil(0.026, 0.018, 0.036, 0.0058)
      ]),
      TUN.re,
      0.006
    ),
    P: Forme.enNombreAvecContour(jgPa(0.0145, 0.158, cielDeToundra.r, '#3a2c22', 1.5), TUN.re * 4, 0.006)
  }
};
const tuLeC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.019, 8, 6), '#c98a4a', Forme.place(0, 0.0145, 0, 0.92, 0.85, 1.35)],
      [Forme.sphere(0.0135, 7, 5), '#3a2a20', Forme.place(0, 0.021, -0.002, 0.6, 0.5, 1.7)],
      [Forme.sphere(0.013, 7, 5), '#e8c89a', Forme.place(0, 0.013, 0.019, 1, 0.9, 0.9)],
      [Forme.sphere(0.003, 4, 3), '#e88a8a', Forme.place(0, 0.014, 0.031)],
      ...[1, -1].map(k => [Forme.sphere(0.0045, 5, 4), '#8a5a34', Forme.place(k * 0.01, 0.024, 0.012)]),
      ...Forme.oeil(0.0075, 0.0185, 0.0265, 0.0026)
    ]),
    TUN.le,
    0.003
  ),
  tuTr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.016, 7, 4), '#ffffff', Forme.place(0, 0.001, 0, 1.2, 0.35, 1.2)],
      [Forme.sphere(0.009, 7, 4), '#3a4048', Forme.place(0, 0.005, 0.003, 1, 0.35, 1)]
    ]),
    6,
    0.002
  );
const tuHaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.048, 10, 8), '#ffffff', Forme.place(0, 0.06, 0, 0.95, 1.22, 0.95)],
      /* les barres du dos suivent la rondeur du corps */
      ...Array.from({ length: 12 }, (_, i) => {
        const rang = Math.floor(i / 4),
          cote = ((i % 4) - 1.5) * 0.48 + (rang % 2 ? 0.2 : -0.05),
          haut = 0.12 + rang * 0.32;
        return [
          Forme.boite(0.012, 0.0035, 0.003),
          '#7a746c',
          Forme.place(
            Math.sin(cote) * Math.cos(haut) * 0.0438,
            0.06 + Math.sin(haut) * 0.0565,
            -Math.cos(cote) * Math.cos(haut) * 0.0438,
            1,
            1,
            1,
            0,
            -cote
          )
        ];
      }),
      [Forme.boite(0.034, 0.008, 0.05), '#f4f2ee', Forme.place(0, 0.022, -0.045, 1, 1, 1, 0.5)],
      ...[1, -1].map(k => [Forme.sphere(0.013, 6, 4), '#ffffff', Forme.place(k * 0.016, 0.008, 0.012, 1, 0.7, 1.5)])
    ]),
    1,
    0.006
  ),
  tuHaH = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.036, 10, 8), '#ffffff', Forme.place(0, 0.012, 0, 1.05, 0.92, 0.95)],
      [Forme.sphere(0.029, 9, 6), '#f6f4f0', Forme.place(0, 0.008, 0.012, 1.1, 0.85, 0.8)],
      [Forme.cone(0.0055, 0.014, 5), '#2a2622', Forme.place(0, 0.003, 0.037, 1, 1, 1, Math.PI / 2 + 0.6)],
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0098, 8, 6), '#ffcf2e', Forme.place(k * 0.0145, 0.013, 0.0265, 1, 1, 0.6)],
        [Forme.sphere(0.0054, 6, 5), '#17130f', Forme.place(k * 0.0147, 0.013, 0.0315)],
        [Forme.sphere(0.0019, 4, 3), '#ffffff', Forme.place(k * 0.0165, 0.0155, 0.0355)]
      ])
    ]),
    1,
    0.005
  );
const tuBut = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.11, 9, 6), '#7a7a5c', Forme.place(0, -0.03, 0, 1.2, 0.8, 1.1)],
      [Forme.sphere(0.05, 7, 5), '#a08a4e', Forme.place(0.04, 0.035, 0.02, 1.3, 0.35, 1.1)],
      [Forme.sphere(0.04, 7, 5), '#8f9a62', Forme.place(-0.045, 0.03, -0.02, 1.3, 0.35, 1.1)]
    ]),
    1,
    0.008
  ),
  tuLaC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.032, 9, 7), '#ffffff', Forme.place(0, 0.032, 0, 0.9, 0.85, 1.25)],
      [Forme.sphere(0.0165, 8, 6), '#ffffff', Forme.place(0, 0.062, 0.026)],
      [Forme.cone(0.004, 0.011, 5), '#2a2622', Forme.place(0, 0.06, 0.043, 1, 1, 1, Math.PI / 2)],
      [Forme.boite(0.018, 0.004, 0.03), '#2a2622', Forme.place(0, 0.034, -0.044, 1, 1, 1, 0.25)],
      ...[1, -1].map(k => [Forme.sphere(0.0035, 5, 4), '#e8382e', Forme.place(k * 0.009, 0.073, 0.027, 1.2, 0.5, 1)]),
      ...[1, -1].map(k => [Forme.cylindre(0.0045, 0.004, 0.02, 5), '#ffffff', Forme.place(k * 0.011, 0.008, 0.002)]),
      ...Forme.oeil(0.0128, 0.064, 0.031, 0.0026)
    ]),
    3,
    0.004
  );
const tuStC = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.017, 8, 6), '#f4f6f8', Forme.place(0, 0, 0, 0.85, 0.85, 1.7)],
    [Forme.sphere(0.012, 8, 6), '#f4f6f8', Forme.place(0, 0.006, 0.024)],
    [Forme.sphere(0.0118, 7, 5), '#1c1c22', Forme.place(0, 0.0095, 0.023, 1.02, 0.65, 1.05)],
    [Forme.cone(0.003, 0.024, 4), '#e8382e', Forme.place(0, 0.004, 0.044, 1, 1, 1, Math.PI / 2)],
    ...[1, -1].map(k => [Forme.cone(0.0045, 0.06, 4), '#f4f6f8', Forme.place(k * 0.009, 0, -0.045, 1, 1, 0.35, -Math.PI / 2, 0, k * 0.16)]),
    ...Forme.oeil(0.0085, 0.008, 0.031, 0.0018)
  ]),
  TUN.st,
  0.003
);
const tuTap = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.1, 0.1, 0.004, 9), '#ffffff', Forme.place(0, 0.002, 0)],
      [Forme.cylindre(0.055, 0.055, 0.004, 7), '#f0f0e0', Forme.place(0.05, 0.004, 0.03)]
    ]),
    TUN.ta,
    Forme.matiere(1)
  ),
  tuLin = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.0024, 0.062, 4), '#7a8a4e', Forme.place(0, 0.031, 0)],
      [Forme.sphere(0.0105, 7, 5), '#ffffff', Forme.place(0, 0.066, 0, 0.95, 1.25, 0.95)],
      [Forme.cylindre(0.0016, 0.002, 0.045, 4), '#7a8a4e', Forme.place(0.014, 0.022, 0.008)],
      [Forme.sphere(0.0085, 6, 5), '#ffffff', Forme.place(0.014, 0.048, 0.008, 0.95, 1.25, 0.95)]
    ]),
    TUN.li,
    0.002
  ),
  tuPav = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.002, 0.045, 4), '#6f8a4a', Forme.place(0, 0.022, 0)],
      ...[0, 1, 2, 3].map(i => [
        Forme.sphere(0.0115, 6, 4),
        '#ffd83e',
        Forme.place(Math.cos(i * 1.57) * 0.0085, 0.05, Math.sin(i * 1.57) * 0.0085, 1, 0.35, 0.9, 0, -i * 1.57, 0.55)
      ]),
      [Forme.sphere(0.004, 5, 4), '#8a9a3e', Forme.place(0, 0.049, 0)]
    ]),
    TUN.pa,
    0.002
  );
const tuAll = [
  ...Object.values(tuQd).flatMap(S => [S.C, S.H, S.P, ...(S.Q ? [S.Q] : [])]),
  tuLeC,
  tuTr,
  tuHaC,
  tuHaH,
  tuBut,
  tuLaC,
  tuStC,
  tuTap,
  tuLin,
  tuPav
];

/* ---------- le lieu ---------- */

/* ---------- les bœufs musqués et les loups blancs ---------- */

/* ---------- le renard, les lemmings, le harfang, le lagopède ---------- */

/* ---------- les rennes, les sternes ---------- */

/* ---------- le dessin ---------- */

/* ---------- la légende ---------- */

toundra.brancher();
