/* ================= v448 : les couches de la terre =================
   Ce que la loupe montre sous chaque pays : une paroi peinte, couche après couche, qui se referme sur elle-même pour pouvoir glisser sans fin.
   Une couche : son nom, sa couleur, son épaisseur, et ce qu'on y trouve. */
const COUCHES = {
  herbe: [
    ['Humus', '#4a3322', 0.42, 'radicelles'],
    ['Terre', '#80552f', 1.15, 'cailloux'],
    ['Argile', '#b9794a', 1.15, 'stries'],
    ['Calcaire', '#d9c7a0', 1.35, 'fossiles'],
    ['Eau souterraine', '#4d9fbd', 0.75, 'eau'],
    ['Roche', '#6d6a72', 1.6, 'fissures']
  ],
  foret: [
    ['Feuilles mortes', '#7a4a24', 0.22, 'feuilles'],
    ['Humus', '#4d3526', 0.62, 'radicelles'],
    ['Terre des bois', '#7c5638', 1.2, 'cailloux'],
    ['Argile', '#a86f48', 1.1, 'stries'],
    ['Grès', '#c9a075', 1.3, 'fissures'],
    ['Eau souterraine', '#4d9fbd', 0.6, 'eau'],
    ['Roche', '#63606b', 1.4, 'fissures']
  ],
  sable: [
    ['Sable', '#f0ce84', 1.1, 'vagues'],
    ['Sable tassé', '#dcae63', 1.2, 'vagues'],
    ['Grès', '#c98d50', 1.5, 'stries'],
    ['Très vieille eau', '#4f9db0', 0.9, 'eau'],
    ['Roche', '#83604c', 1.7, 'fissures']
  ],
  savane: [
    ['Terre sèche', '#b98a45', 0.5, 'radicelles'],
    ['Terre rouge', '#a9643a', 1.2, 'cailloux'],
    ['Cuirasse de fer', '#8a4128', 0.7, 'fissures'],
    ['Argile', '#c08a5a', 1.4, 'stries'],
    ['Eau souterraine', '#4d9fbd', 0.7, 'eau'],
    ['Granite', '#7d7478', 1.9, 'cristaux']
  ],
  jungle: [
    ['Humus', '#33221a', 0.25, 'feuilles'],
    ['Terre rouge', '#a24e30', 1.7, 'radicelles'],
    ['Argile', '#c9744a', 1.7, 'stries'],
    ['Eau souterraine', '#4d9fbd', 0.75, 'eau'],
    ['Granite', '#746a72', 2, 'cristaux']
  ],
  rouge: [
    ['Terre rouge', '#c0552f', 1.1, 'cailloux'],
    ['Sable rouge', '#d8743f', 1.2, 'vagues'],
    ['Minerai de fer', '#8c3524', 1.1, 'stries'],
    ['Grès', '#d39a68', 1.3, 'fissures'],
    ['Très vieille eau', '#4f9db0', 0.7, 'eau'],
    ['Roche', '#6f5a5a', 1, 'fissures']
  ],
  mont: [
    ['Terre mince', '#5e4a38', 0.25, 'radicelles'],
    ['Éboulis', '#958f88', 0.8, 'blocs'],
    ['Roche plissée', '#7f818c', 1.7, 'plis'],
    ['Granite', '#a29aa0', 1.9, 'cristaux'],
    ['Roche', '#5d5c68', 1.8, 'fissures']
  ],
  plage: [
    ['Sable', '#f7dfa6', 0.9, 'vagues'],
    ['Sable mouillé', '#d9b878', 0.8, 'coquillages'],
    ['Eau salée', '#4aa9c4', 0.6, 'eau'],
    ['Galets', '#a39a92', 1.1, 'blocs'],
    ['Vase', '#6d6250', 1.1, 'stries'],
    ['Roche', '#67646e', 1.9, 'fissures']
  ],
  tourbe: [
    ['Mousse vivante', '#8c9440', 0.3, 'radicelles'],
    ['Eau brune', '#5c4426', 0.5, 'eau'],
    ['Tourbe', '#3f2b1d', 1.6, 'stries'],
    ['Très vieille tourbe', '#26190f', 1.4, 'souches'],
    ['Argile', '#8f8577', 1.1, 'stries'],
    ['Roche', '#66646c', 1.5, 'fissures']
  ],
  fsable: [
    ['Sable', '#f0deac', 0.8, 'coquillages'],
    ['Sable tassé', '#d8bf88', 1.2, 'vagues'],
    ['Vase', '#8c8268', 1.4, 'stries'],
    ['Calcaire', '#d6cbb0', 1.4, 'fossiles'],
    ['Basalte', '#4a4854', 1.6, 'fissures']
  ],
  froche: [
    ['Rocher', '#8f8d96', 1.2, 'blocs'],
    ['Calcaire', '#cbbfa6', 1.8, 'fossiles'],
    ['Basalte', '#4f4c59', 3.4, 'fissures']
  ],
  fcorail: [
    ['Corail vivant', '#f08a8a', 0.4, 'coraux'],
    ['Corail ancien', '#f2d2bc', 2.2, 'coraux'],
    ['Calcaire', '#d8cbb0', 1.8, 'fossiles'],
    ['Basalte', '#4f4c59', 2, 'fissures']
  ],
  fosse: [
    ['Neige marine', '#4c4860', 0.9, 'vagues'],
    ['Vase des grands fonds', '#383349', 2.1, 'stries'],
    ['Basalte', '#2b2738', 2.1, 'fissures'],
    ['Magma', '#d94f26', 1.3, 'lave']
  ],
  fabysse: [
    ['Neige marine', '#8d8496', 0.7, 'vagues'],
    ['Vase des abysses', '#5e5468', 1.8, 'stries'],
    ['Basalte', '#3d3747', 2.2, 'fissures'],
    ['Magma', '#e8592a', 1.7, 'lave']
  ],
  volcan: [
    ['Cendre', '#5d5654', 0.6, 'vagues'],
    ['Lave refroidie', '#3c3335', 1.2, 'fissures'],
    ['Vieille cendre', '#7a6a62', 0.6, 'stries'],
    ['Lave refroidie', '#332a2d', 1.3, 'fissures'],
    ['Magma', '#f0642a', 2.7, 'lave']
  ],
  geyser: [
    ['Dépôts de sel', '#eee6d2', 0.5, 'stries'],
    ['Terre chaude', '#cf9a6c', 1.1, 'cailloux'],
    ['Eau bouillante', '#58bfd8', 0.9, 'eau'],
    ['Roche chaude', '#8d5c4c', 1.7, 'fissures'],
    ['Magma', '#f0642a', 2.2, 'lave']
  ],
  glacier: [
    ['Neige', '#ffffff', 0.7, 'vagues'],
    ['Vieille neige', '#e2f1fa', 0.9, 'bulles'],
    ['Glace', '#aedaf2', 1.6, 'bulles'],
    ['Très vieille glace', '#6fb0dc', 1.9, 'bulles'],
    ['Roche', '#62626f', 1.3, 'blocs']
  ],
  banquise: [
    ['Neige', '#ffffff', 0.35, 'vagues'],
    ['Glace de mer', '#c2e6f6', 0.8, 'bulles'],
    ['Mer glacée', '#3a93c2', 3.6, 'flots'],
    ['Vase', '#6a6470', 1.6, 'stries']
  ],
  lacgel: [
    ['Eau du lac', '#4aa6c8', 2.2, 'flots'],
    ['Vase', '#7d6a48', 1.1, 'stries'],
    ['Argile', '#b18a62', 1.3, 'stries'],
    ['Roche', '#6d6a72', 1.8, 'fissures']
  ]
};

class ParoiDesCouches {
  /* la paroi mesure LARGE sur HAUTE ; l'image est peinte à la même proportion */
  static LARGE = 3.2;
  static HAUTE = 6.4;
  static POINTS = 320;

  constructor() {
    const c = (this.toile = document.createElement('canvas'));
    c.width = ParoiDesCouches.LARGE * ParoiDesCouches.POINTS;
    c.height = ParoiDesCouches.HAUTE * ParoiDesCouches.POINTS;
    this.g = c.getContext('2d');
    this.texture = new THREE.CanvasTexture(c);
    this.texture.wrapS = THREE.RepeatWrapping;
    this.pays = null;
  }

  static de(pays) {
    return COUCHES[pays] || COUCHES.herbe;
  }

  /* dans quelle couche est-on, à cette profondeur ? */
  static couche(pays, y) {
    const C = ParoiDesCouches.de(pays);
    let bas = 0;
    for (const c of C) if (y < (bas += c[2])) return c;
    return C[C.length - 1];
  }

  /* le même pays a toujours la même terre */
  hasard(a, b) {
    const n = (this.graine = (this.graine * 16807) % 2147483647) / 2147483647;
    return a + (b - a) * n;
  }

  /* tout ce qui touche un bord est peint aussi de l'autre côté */
  partout(x, large, peindre) {
    const g = this.g,
      L = ParoiDesCouches.LARGE;
    for (const d of [-L, 0, L]) {
      if (x + d + large < 0 || x + d - large > L) continue;
      g.save();
      g.translate(x + d, 0);
      peindre(g);
      g.restore();
    }
  }

  peindre(pays, dessus) {
    if (this.pays === pays) return;
    this.pays = pays;
    const g = this.g,
      L = ParoiDesCouches.LARGE,
      H = ParoiDesCouches.HAUTE,
      C = ParoiDesCouches.de(pays);
    this.graine = [...pays].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) % 2147483647 || 7;
    g.setTransform(ParoiDesCouches.POINTS, 0, 0, ParoiDesCouches.POINTS, 0, 0);
    g.lineCap = g.lineJoin = 'round';
    let haut = 0;
    C.forEach((c, i) => {
      const bas = i === C.length - 1 ? H + 0.2 : haut + c[2],
        a = this.hasard(0, TAU),
        b = this.hasard(0, TAU),
        bord = x => haut + (i ? 0.05 * Math.sin((x * TAU) / L + a) + 0.03 * Math.sin((x * TAU * 3) / L + b) : 0);
      g.beginPath();
      g.moveTo(-0.1, H + 0.2);
      for (let x = -0.1; x <= L + 0.1; x += 0.05) g.lineTo(x, bord(x));
      g.lineTo(L + 0.1, H + 0.2);
      g.closePath();
      g.fillStyle = c[1];
      g.fill();
      if (i) {
        g.lineWidth = 0.022;
        g.strokeStyle = '#2a201a';
        g.stroke();
      }
      g.save();
      g.beginPath();
      g.moveTo(-0.1, bas);
      for (let x = -0.1; x <= L + 0.1; x += 0.05) g.lineTo(x, bord(x) + 0.02);
      g.lineTo(L + 0.1, bas);
      g.closePath();
      g.clip();
      this.motif(c[3], c[1], haut, bas);
      g.restore();
      haut = bas;
    });
    this.lisiere(dessus);
    this.texture.needsUpdate = true;
  }

  /* l'herbe, la neige ou le sable qui retombe un peu sur le bord */
  lisiere(couleur) {
    const g = this.g,
      L = ParoiDesCouches.LARGE,
      n = 26;
    g.beginPath();
    g.moveTo(-0.1, -0.1);
    const Y = Array.from({ length: n }, () => this.hasard(0.05, 0.15));
    for (let i = -1; i <= n; i++) {
      const x = (i * L) / n;
      g.quadraticCurveTo(x + L / n / 2, Y[(i + n) % n] * 1.7, x + L / n, 0.045);
    }
    g.lineTo(L + 0.2, -0.1);
    g.closePath();
    g.fillStyle = couleur;
    g.fill();
    g.lineWidth = 0.02;
    g.strokeStyle = '#2a201a';
    g.stroke();
  }

  motif(quoi, couleur, haut, bas) {
    const c = new THREE.Color(couleur),
      sombre = '#' + c.clone().multiplyScalar(0.72).getHexString(),
      clair = '#' + c.clone().lerp(new THREE.Color('#ffffff'), 0.35).getHexString();
    this[quoi](haut, bas, sombre, clair);
  }

  semer(n, haut, bas, large, peindre) {
    const N = Math.round(n * (bas - haut));
    for (let i = 0; i < N; i++) {
      const x = this.hasard(0, ParoiDesCouches.LARGE),
        y = this.hasard(haut, bas),
        t = this.hasard(0.6, 1.4),
        a = this.hasard(0, TAU);
      this.partout(x, large * t, g => {
        g.translate(0, y);
        peindre(g, t, a, i);
      });
    }
  }

  trait(g, c, w, points) {
    g.beginPath();
    g.moveTo(...points[0]);
    for (const p of points.slice(1)) p.length === 4 ? g.quadraticCurveTo(...p) : g.lineTo(...p);
    g.lineWidth = w;
    g.strokeStyle = c;
    g.stroke();
  }

  radicelles(haut, bas, sombre, clair) {
    this.semer(16, haut, bas, 0.2, (g, t, a) =>
      this.trait(g, clair, 0.014, [
        [0, -0.12 * t],
        [0.05 * Math.sin(a), 0, 0.08 * Math.cos(a), 0.14 * t]
      ])
    );
    this.cailloux(haut, bas, sombre, clair, 7);
  }

  feuilles(haut, bas, sombre, clair) {
    this.semer(150, haut, bas, 0.1, (g, t, a, i) => {
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, 0, 0.07 * t, 0.026 * t, 0, 0, TAU);
      g.fillStyle = [sombre, clair, '#b5622c', '#d29a3e'][i % 4];
      g.fill();
    });
  }

  cailloux(haut, bas, sombre, clair, n = 20) {
    this.semer(n, haut, bas, 0.1, (g, t, a, i) => {
      g.beginPath();
      g.ellipse(0, 0, 0.06 * t, 0.042 * t, a, 0, TAU);
      g.fillStyle = i % 3 ? clair : '#a9a196';
      g.fill();
      g.lineWidth = 0.012;
      g.strokeStyle = sombre;
      g.stroke();
    });
  }

  blocs(haut, bas, sombre, clair) {
    this.semer(26, haut, bas, 0.3, (g, t, a, i) => {
      g.rotate(a * 0.1);
      g.beginPath();
      g.ellipse(0, 0, 0.18 * t, 0.12 * t, 0, 0, TAU);
      g.fillStyle = i % 2 ? clair : '#b9b2aa';
      g.fill();
      g.lineWidth = 0.018;
      g.strokeStyle = '#2a201a';
      g.stroke();
    });
  }

  ondes(haut, bas, c, pas, creux, tours) {
    const L = ParoiDesCouches.LARGE;
    for (let y = haut + pas; y < bas; y += pas) {
      const a = this.hasard(0, TAU),
        P = [];
      for (let x = -0.1; x <= L + 0.1; x += 0.05) P.push([x, y + creux * Math.sin((x * TAU * tours) / L + a)]);
      this.trait(this.g, c, 0.013, P);
    }
  }

  stries(haut, bas, sombre) {
    this.ondes(haut, bas, sombre, 0.16, 0.018, 2);
  }

  vagues(haut, bas, sombre, clair) {
    this.ondes(haut, bas, clair, 0.17, 0.035, 5);
    this.semer(60, haut, bas, 0.02, (g, t) => {
      g.beginPath();
      g.arc(0, 0, 0.009 * t, 0, TAU);
      g.fillStyle = sombre;
      g.fill();
    });
  }

  plis(haut, bas, sombre, clair) {
    this.ondes(haut - 0.3, bas + 0.3, sombre, 0.13, 0.22, 2);
    this.ondes(haut - 0.2, bas + 0.3, clair, 0.39, 0.22, 2);
  }

  fissures(haut, bas, sombre) {
    this.semer(9, haut, bas, 0.4, (g, t, a) => {
      const s = Math.sin(a) > 0 ? 1 : -1;
      this.trait(g, sombre, 0.018, [
        [-0.2 * t * s, -0.16 * t],
        [-0.04 * s, -0.05],
        [0.03 * s, 0.06],
        [0.17 * t * s, 0.13 * t]
      ]);
      this.trait(g, sombre, 0.013, [
        [0.03 * s, 0.06],
        [-0.05 * s, 0.17 * t]
      ]);
    });
  }

  fossiles(haut, bas, sombre, clair) {
    this.fissures(haut, bas, sombre);
    this.semer(4, haut + 0.2, bas - 0.15, 0.2, (g, t, a) => {
      g.rotate(a);
      g.beginPath();
      for (let k = 0; k < 40; k++) {
        const r = 0.12 * t * (1 - k / 44),
          b = k * 0.42;
        g[k ? 'lineTo' : 'moveTo'](r * Math.cos(b), r * Math.sin(b));
      }
      g.lineWidth = 0.02;
      g.strokeStyle = sombre;
      g.stroke();
    });
  }

  cristaux(haut, bas, sombre, clair) {
    this.semer(120, haut, bas, 0.05, (g, t, a, i) => {
      g.rotate(a);
      g.fillStyle = [sombre, clair, '#efe6e2'][i % 3];
      g.fillRect(-0.02 * t, -0.012 * t, 0.045 * t, 0.024 * t);
    });
    this.fissures(haut, bas, sombre);
  }

  coquillages(haut, bas, sombre, clair) {
    this.vagues(haut, bas, sombre, clair);
    this.semer(8, haut + 0.1, bas, 0.1, (g, t, a) => {
      g.rotate(a);
      g.beginPath();
      g.arc(0, 0, 0.055 * t, Math.PI, TAU);
      g.closePath();
      g.fillStyle = '#fff2e2';
      g.fill();
      g.lineWidth = 0.012;
      g.strokeStyle = '#8a5f4a';
      g.stroke();
    });
  }

  souches(haut, bas, sombre) {
    this.stries(haut, bas, sombre);
    this.semer(2.2, haut + 0.2, bas - 0.1, 0.4, (g, t) => {
      for (const w of [
        [0.13, '#1a110a'],
        [0.09, '#7a5a3a']
      ])
        this.trait(g, w[1], w[0], [
          [-0.25 * t, 0.05],
          [0, -0.05, 0.28 * t, 0.03]
        ]);
    });
  }

  coraux(haut, bas, sombre, clair) {
    this.semer(26, haut, bas, 0.15, (g, t, a, i) => {
      g.rotate(a);
      for (const s of [-1, 0, 1])
        this.trait(g, i % 2 ? sombre : clair, 0.028, [
          [0, 0.08 * t],
          [0.03 * s, 0, 0.07 * s * t, -0.08 * t]
        ]);
    });
  }

  bulles(haut, bas, sombre) {
    this.ondes(haut, bas, sombre, 0.3, 0.012, 1);
    this.semer(38, haut, bas, 0.04, (g, t) => {
      g.beginPath();
      g.arc(0, 0, 0.022 * t, 0, TAU);
      g.lineWidth = 0.009;
      g.strokeStyle = '#ffffff';
      g.stroke();
    });
  }

  /* l'eau entre les grains : des gouttes, et un trait clair */
  eau(haut, bas, sombre, clair) {
    this.ondes(haut, bas, clair, 0.2, 0.022, 4);
    this.semer(26, haut, bas, 0.06, (g, t) => {
      g.beginPath();
      g.moveTo(0, -0.055 * t);
      g.quadraticCurveTo(0.05 * t, 0.015, 0, 0.035 * t);
      g.quadraticCurveTo(-0.05 * t, 0.015, 0, -0.055 * t);
      g.fillStyle = '#c9ecf6';
      g.fill();
    });
  }

  flots(haut, bas, sombre, clair) {
    this.ondes(haut, bas, clair, 0.42, 0.03, 3);
  }

  lave(haut, bas, sombre) {
    this.semer(20, haut, bas, 0.4, (g, t, a, i) => {
      g.beginPath();
      g.ellipse(0, 0, 0.26 * t, 0.07 * t, 0.2 * Math.sin(a), 0, TAU);
      g.fillStyle = i % 3 ? '#ffb03a' : '#ffe07a';
      g.fill();
    });
    this.semer(8, haut, bas, 0.3, (g, t) => {
      g.beginPath();
      g.ellipse(0, 0, 0.16 * t, 0.05 * t, 0, 0, TAU);
      g.fillStyle = sombre;
      g.fill();
    });
  }
}
