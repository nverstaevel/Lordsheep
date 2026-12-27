/* ================= v449 : les habitants de la loupe =================
   Ceux qui vivent dans la terre, en relief : les dormeurs roulés en boule, les fourmis en route, la taupe qui creuse, les vers.
   Chacun est modelé la première fois qu'on le rencontre. */
class HabitantsDeLaLoupe {
  constructor(monde) {
    this.monde = monde;
    this.peuples = {};
    this.maisons = new MaisonsSousLaTerre();
    this.maison = null;
    this.ouverture = 0;
  }

  /* --- les modèles --- */
  static MODELES = {
    lapin: () => HabitantsDeLaLoupe.boule('#c8a27a', '#f4ead8', 0, '#ffffff', 'longues'),
    renard: () => HabitantsDeLaLoupe.boule('#e0782e', '#fff6e8', 0.09, '#f0a060', 'pointues'),
    suricate: () => HabitantsDeLaLoupe.boule('#d0b088', '#f0e4cc', 0, '#a88a64'),
    wombat: () => HabitantsDeLaLoupe.boule('#8a7660', '#a8947c'),
    fennec: () => HabitantsDeLaLoupe.boule('#f0d09a', '#fffaf0', 0.05, '#e0b878', 'grandes'),
    mulot: () => HabitantsDeLaLoupe.boule('#b8845a', '#fff0e0', 0, null, 'rondes'),
    hamster: () => HabitantsDeLaLoupe.boule('#d8a058', '#fff4e0', 0, null, 'rondes'),
    gerboise: () => HabitantsDeLaLoupe.boule('#e0b880', '#fffaf0', 0, '#c89a64', 'rondes'),
    blaireau: () => gnDM.blaireau.geometry,
    marmotte: () => gnDM.marmotte.geometry,
    ours: () => gnDM.ours.geometry,
    herisson: () => gnDM.herisson.geometry,
    fourmi: () => z8Geo,
    taupe: () => HabitantsDeLaLoupe.taupe(),
    ver: () => HabitantsDeLaLoupe.ver(),
    paille: () => Forme.assembler([[Forme.boite(0.3, 0.014, 0.022), '#ffffff', Forme.placeSimple(0, 0, 0)]]),
    graine: () => Forme.assembler([[Forme.sphere(0.034, 7, 5), '#ffffff', Forme.placeSimple(0, 0, 0, 0.8, 1.25, 0.8)]]),
    racine: () => HabitantsDeLaLoupe.racine(),
    pointe: () => Forme.assembler([[Forme.cone(0.09, 0.5, 6), '#ffffff', Forme.placeSimple(0, 0.25, 0)]])
  };

  static boule(poil, ventre, queueEpaisse, queue, oreilles) {
    const o = { c: poil, v: ventre, m: ventre, e: poil, t: poil };
    if (queue) o.q = queue;
    o.x = (x, z) => {
      const L = [];
      for (const s of [1, -1]) {
        const ox = x + (s > 0 ? 0.09 : -0.02),
          oz = z + s * 0.085;
        if (oreilles === 'longues')
          L.push([Forme.sphere(0.06, 8, 6), poil, matriceTournee(ox + 0.12, 0.35, oz, 2.6, 0.6, 0.8, 0, 0.2 * s)]);
        if (oreilles === 'pointues') L.push([Forme.cone(0.075, 0.19, 5), poil, matriceTournee(ox, 0.4, oz, 1, 1, 0.6, 0, 0.4)]);
        if (oreilles === 'grandes') L.push([Forme.cone(0.1, 0.34, 6), poil, matriceTournee(ox, 0.46, oz * 1.1, 1, 1, 0.5, 0.35 * s, 0.4)]);
        if (oreilles === 'rondes') L.push([Forme.sphere(0.085, 8, 6), '#e8b0a0', matriceTournee(ox, 0.38, oz, 1, 1, 0.45, 0, 0.5)]);
      }
      if (queueEpaisse)
        for (let i = 0; i < 6; i++) {
          const b = 3.7 - i * 0.34;
          L.push([
            Forme.sphere(queueEpaisse * (1.3 - Math.abs(i - 2) * 0.16), 8, 6),
            i > 3 ? '#fff6e8' : poil,
            Forme.placeSimple(Math.cos(b) * 0.5, 0.11, Math.sin(b) * 0.5)
          ]);
        }
      return L;
    };
    return gnBoule(o);
  }

  /* la taupe regarde vers x : un manteau de velours, un nez rose, deux grandes mains */
  static taupe() {
    const V = '#3b3640',
      M = '#f0a8a0';
    return Forme.assembler([
      [Forme.sphere(0.13, 12, 9), V, Forme.placeSimple(0, 0.12, 0, 1.7, 0.92, 1)],
      [Forme.sphere(0.085, 10, 8), V, Forme.placeSimple(0.2, 0.12, 0, 1.3, 0.9, 0.9)],
      [Forme.sphere(0.03, 8, 6), M, Forme.placeSimple(0.32, 0.12, 0, 1.2, 1, 1)],
      [Forme.sphere(0.011, 5, 4), '#0c0a0c', Forme.placeSimple(0.25, 0.165, 0.055)],
      ...[1, -1].flatMap(s => [
        [Forme.sphere(0.055, 8, 6), M, Forme.placeSimple(0.14, 0.05, s * 0.13, 1.1, 0.5, 1)],
        ...[-1, 0, 1].map(i => [Forme.cone(0.012, 0.06, 4), '#fff1e6', matriceTournee(0.2, 0.05, s * 0.14 + i * 0.024, 1, 1, 1, 0, 0)])
      ]),
      [Forme.cylindre(0.012, 0.006, 0.12, 5), M, matriceTournee(-0.26, 0.13, 0, 1, 1, 1, 0, 0)]
    ]);
  }

  static ver() {
    const L = [];
    for (let i = 0; i < 11; i++) {
      const u = i / 10;
      L.push([
        Forme.sphere(0.034 * (1 - 0.5 * Math.pow(Math.abs(u - 0.5) * 2, 4)), 7, 6),
        i === 3 || i === 4 ? '#f0b8a8' : '#d98a80',
        Forme.placeSimple((u - 0.5) * 0.42, 0.05 * Math.sin(u * 7), 0.03 * Math.cos(u * 5))
      ]);
    }
    return Forme.assembler(L);
  }

  /* une racine d'arbre qui descend en s'effilant, avec deux branches */
  static racine() {
    const L = [],
      suite = (x, y, dx, n, r) => {
        for (let i = 0; i < n; i++) {
          const e = r * Math.pow(1 - i / n, 0.8),
            x1 = x + dx + 0.03 * Math.sin(i * 1.7 + x * 5),
            y1 = y - 0.1;
          L.push(Forme.branche(Forme.point(x, y, 0), Forme.point(x1, y1, 0), e, r * Math.pow(1 - (i + 0.92) / n, 0.8), '#8a6242'));
          L.push([Forme.sphere(e, 7, 5), '#8a6242', Forme.placeSimple(x, y, 0)]);
          x = x1;
          y = y1;
        }
      };
    suite(0, 0.05, 0.004, 14, 0.06);
    suite(0.01, -0.12, 0.06, 10, 0.038);
    suite(0, -0.2, -0.065, 10, 0.036);
    suite(0.02, -0.55, 0.035, 7, 0.024);
    return Forme.assembler(L);
  }

  peuple(quoi, n, trait = 0.02) {
    return (
      this.peuples[quoi] || (this.peuples[quoi] = Object.assign(this.monde.peuple(HabitantsDeLaLoupe.MODELES[quoi](), n, trait), { n: 0 }))
    );
  }

  /* pose quelqu'un ; rien si la place manque */
  poser(quoi, max, trait, x, y, z, taille, tour, penche, tangue, couleur = WHITE) {
    const m = this.peuple(quoi, max, trait);
    if (m.n >= max) return;
    MondeDeLaLoupe.poser(m, m.n, x, y, z, taille, tour, penche, tangue);
    m.setColorAt(m.n++, couleur);
  }

  /* --- chercher la maison, ouvrir la terre --- */
  chercher(p, droite, rayon, rdt) {
    const m = this.maisons.pres(p, rayon * (this.maison ? 1.25 : 1.05));
    if (m !== this.maison && (this.ouverture -= rdt * 5) <= 0) {
      this.maison = m;
      this.ouverture = 0;
    } else if (m && m === this.maison) this.ouverture = Math.min(1, this.ouverture + rdt * 1.6);
    this.ouverture = Math.max(0, this.ouverture);
    if (this.maison) this.x = clamp(_na.copy(this.maison.p).sub(p).dot(droite) / rayon, -1.6, 1.6);
    const e = this.ouverture * this.ouverture * (3 - 2 * this.ouverture),
      P = this.maison && PLANS[HABITANTS[this.maison.k].plan];
    this.e = e;
    this.plan = P;
    this.monde.creux.forEach((c, i) => {
      const q = P && P.chambres[i];
      if (q && e > 0.02) c.set(this.x + q[0], q[1], q[2] * e, q[3] * e);
      else c.set(0, 0, -1, -1);
    });
    this.monde.galeries.forEach((g, i) => {
      const q = P && P.galeries[i];
      if (q && e > 0.6) g.set(this.x + q[0], q[1], this.x + q[2], q[3]);
      else g.set(0, 99, 0, 99);
    });
  }

  /* le nom de la maison, quand on l'a sous les yeux */
  nom(profondeur) {
    if (!this.maison || this.ouverture < 0.7 || Math.abs(this.x) > 0.75) return '';
    const y = -this.plan.chambres[0][1];
    return Math.abs(profondeur - y) < 0.85 ? MaisonsSousLaTerre.nom(this.maison.k) : '';
  }

  vivre(now) {
    for (const k in this.peuples) this.peuples[k].n = 0;
    const M = this.monde;
    this.vers(now);
    this.racines();
    if (this.maison && this.e > 0.05) {
      const h = HABITANTS[this.maison.k];
      if (h.fourmis) this.fourmis(h, now);
      else if (h.taupe) this.taupe(now);
      else if (h.pierres) this.grotte();
      else this.dormeurs(h, now);
    }
    for (const k in this.peuples) MondeDeLaLoupe.compter(this.peuples[k], this.peuples[k].n);
  }

  /* celui qui vit ici est-il chez lui ? */
  presents(h) {
    const m = this.maison;
    if (m.dedans) return Math.min(h.foule || 2, m.dedans());
    const hiver = ecosysteme.si === 3,
      jour = this.monde.jour > 0.45,
      dort = (h.hiver && hiver) || (h.nuit ? jour : !jour);
    return dort ? h.foule || 1 : 0;
  }

  dormeurs(h, now) {
    const m = this.maison,
      [cx, cy, , ch] = this.plan.chambres[0],
      g = (m.graine || 3) + 1,
      n = this.presents(h),
      sol = cy - ch * 0.78,
      e = this.e,
      x0 = this.x + cx;
    if (h.lit) {
      for (let i = 0; i < 44; i++) {
        const a = i * 2.4,
          r = Math.sqrt((i + 1) / 44);
        _nC.set(h.lit === 'feuilles' ? ['#c9762e', '#a8552a', '#d9a04a'][i % 3] : ['#e8c878', '#d3ac58', '#f2dc9a'][i % 3]);
        this.poser(
          'paille',
          60,
          0.006,
          x0 + r * 0.42 * Math.cos(a) * e,
          sol + 0.05 * (1 - r) + 0.012 * (i % 4),
          -0.3 + 0.24 * r * Math.sin(a),
          e,
          a * 1.9,
          0.1,
          0,
          _nC
        );
      }
    }
    for (let i = 0; i < n; i++) {
      const seul = n === 1,
        s = h.taille * e * (seul ? 1 : 1 - 0.08 * (i % 3)),
        x = x0 + (seul ? 0 : (i - (n - 1) / 2) * 0.23),
        res = Math.sin(now * (h.hiver && ecosysteme.si === 3 ? 0.7 : 1.5) + i * 0.6);
      this.poser(
        h.qui,
        8,
        0.02,
        x,
        sol + 0.02,
        -0.3 + (i % 2 ? 0.16 : 0),
        s * (1 + 0.018 * res),
        0.35 * Math.sin(g * 1.3 + i * 2.1),
        0,
        0.7
      );
    }
    /* les petits, au printemps et en été : ils se serrent là où il fait chaud */
    if (h.petits && !m.dedans && (ecosysteme.si === 0 || ecosysteme.si === 1)) {
      const k = 2 + (g % 3);
      for (let i = 0; i < k; i++)
        this.poser(
          h.qui,
          8,
          0.02,
          x0 + (n ? 0.3 : 0) + (i - (k - 1) / 2) * 0.13,
          sol + 0.02,
          -0.12 + 0.05 * (i % 2),
          h.taille * 0.36 * e * (1 + 0.03 * Math.sin(now * 2.6 + i)),
          0.6 * Math.sin(i * 2.1),
          0,
          0.6 + 0.04 * Math.sin(now * 1.1 + i * 2)
        );
    }
    if (h.graines) {
      const [gx, gy, , gh] = this.plan.chambres[1],
        N = [10, 18, 34, 24][ecosysteme.si];
      for (let i = 0; i < N; i++) {
        _nC.set(['#c98d3a', '#e0b45a', '#8a5a2c'][i % 3]);
        const r = Math.sqrt(((i * 0.618) % 1) * 0.9);
        this.poser(
          'graine',
          40,
          0.008,
          this.x + gx + r * 0.2 * Math.cos(i * 2.4),
          gy - gh * 0.75 + 0.022 * Math.floor(i / 7),
          -0.3 + 0.12 * Math.sin(i * 2.4),
          e,
          i,
          i * 0.7,
          0,
          _nC
        );
      }
    }
  }

  /* chaque fourmi suit les galeries, d'une chambre à l'autre, et revient */
  fourmis(h, now) {
    const P = this.plan,
      e = this.e,
      hiver = ecosysteme.si === 3 && !h.verts ? 0.25 : 1;
    HabitantsDeLaLoupe.C.set(h.fourmis);
    for (let i = 0; i < 26; i++) {
      const G = P.galeries[i % P.galeries.length],
        v = 0.16 * hiver * (0.8 + 0.4 * ((i * 0.618) % 1)),
        t = (now * v + i * 0.37) % 2,
        u = t < 1 ? t : 2 - t,
        s = t < 1 ? 1 : -1,
        dx = (G[2] - G[0]) * s,
        dy = (G[3] - G[1]) * s,
        x = this.x + lerp(G[0], G[2], u),
        y = lerp(G[1], G[3], u) + 0.035 * Math.sin(i * 1.7);
      this.fourmi(x, y, -0.06 - 0.12 * ((i * 0.37) % 1), Math.atan2(dy, dx), 1.5 * e, HabitantsDeLaLoupe.C);
      if (h.verts && i % 3 === 0) {
        _nC.set('#5fb84a');
        this.poser('graine', 40, 0.008, x, y + 0.1, -0.08, 1.6 * e, i, 1, 0, _nC);
      }
    }
    P.chambres.forEach(([cx, cy, cl, ch], c) => {
      const n = c === 3 ? 7 : 4;
      for (let i = 0; i < n; i++) {
        const a = now * 0.25 * hiver * (i % 2 ? 1 : -1) + i * 1.9;
        this.fourmi(
          this.x + cx + cl * 0.55 * Math.cos(a),
          cy - ch * 0.62,
          -0.18 - 0.1 * Math.sin(a),
          i % 2 ? 0 : Math.PI,
          1.5 * e,
          HabitantsDeLaLoupe.C
        );
      }
      /* le couvain, la reine et les réserves */
      if (c === 3) this.fourmi(this.x + cx, cy - ch * 0.6, -0.3, 0, 3.6 * e, HabitantsDeLaLoupe.C);
      else
        for (let i = 0; i < 7; i++) {
          _nC.set(c === 2 ? (h.verts ? '#e8e0c8' : '#c98d3a') : '#fff6e6');
          this.poser('graine', 40, 0.008, this.x + cx + (i - 3) * cl * 0.17, cy - ch * 0.72, -0.34, 1.1 * e, i, 1.2, 0, _nC);
        }
    });
  }

  fourmi(x, y, z, angle, taille, couleur) {
    const m = this.peuple('fourmi', 60, 0.0035),
      o = MondeDeLaLoupe.O;
    if (m.n >= 60) return;
    /* elle marche sur la paroi du fond : le dos vers nous, la tête en avant */
    o.position.set(x, y, z);
    o.quaternion.setFromAxisAngle(HabitantsDeLaLoupe.Z, angle).multiply(HabitantsDeLaLoupe.DE_PROFIL);
    o.scale.setScalar(taille);
    o.updateMatrix();
    m.setMatrixAt(m.n, o.matrix);
    m.setColorAt(m.n++, couleur);
  }

  static C = new THREE.Color();
  static Z = new V3(0, 0, 1);
  /* la fourmi modelée regarde z, le dos vers y : ici elle regarde x, et penche un peu le dos vers nous */
  static DE_PROFIL = new THREE.Quaternion()
    .setFromAxisAngle(new V3(1, 0, 0), 0.7)
    .multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), Math.PI / 2));

  /* elle va, elle s'arrête, elle creuse ; quatre heures de travail, quatre heures de sieste */
  taupe(now) {
    const e = this.e,
      t = (now * 0.09 + this.maison.graine) % 2,
      dort = Math.floor(now / 60 + this.maison.graine) % 3 === 0;
    if (dort) this.poser('taupe', 2, 0.014, this.x, -1.36, -0.25, 1.05 * e * (1 + 0.02 * Math.sin(now * 1.6)), 0.3, 0, 0);
    else {
      const u = t < 1 ? t : 2 - t,
        x = lerp(-1.1, 1.1, u),
        y = x < 0 ? lerp(-0.72, -0.85, (x + 0.7) / 0.7) : lerp(-0.85, -0.74, x / 1.1),
        creuse = Math.sin(now * 9) * 0.05;
      this.poser(
        'taupe',
        2,
        0.014,
        this.x + x,
        clamp(y, -0.86, -0.72) - 0.11,
        -0.05,
        0.85 * e,
        t < 1 ? creuse : Math.PI + creuse,
        0,
        0.12 * Math.sin(now * 9)
      );
    }
    /* son garde-manger : des vers */
    for (let i = 0; i < 4; i++)
      this.poser(
        'ver',
        12,
        0.008,
        this.x + 0.95 + 0.05 * (i - 1.5),
        -1.13 + 0.018 * i,
        -0.15 - 0.05 * i,
        0.55 * e,
        0,
        0.3 * (i - 1.5),
        0.2 * Math.sin(now * 0.8 + i)
      );
  }

  grotte() {
    const [cx, cy, cl, ch] = this.plan.chambres[0];
    for (let i = 0; i < 13; i++) {
      const u = (i / 12) * 2 - 1,
        bord = ch * Math.sqrt(Math.max(0, 1 - u * u * 0.92)),
        t = 0.5 + 0.6 * ((i * 0.618) % 1);
      _nC.set(i % 3 ? '#a9adb8' : '#c4b6e8');
      this.poser('pointe', 30, 0.014, this.x + cx + u * cl * 0.86, cy + bord, -0.25 - 0.1 * (i % 3), t * this.e, 0, Math.PI, 0, _nC);
      if (i % 2) this.poser('pointe', 30, 0.014, this.x + cx + u * cl * 0.86, cy - bord, -0.3, t * 0.7 * this.e, 0, 0, 0, _nC);
    }
  }

  /* des vers un peu partout dans la bonne terre : moitié dedans, moitié dehors */
  vers(now) {
    const M = this.monde;
    if (!M.herbeux || M.pays === 'mont' || M.pays === 'rouge') return;
    for (let i = 0; i < 6; i++) {
      const x = M.enroule(i * 0.618 * ParoiDesCouches.LARGE, ParoiDesCouches.LARGE) + 0.03 * Math.sin(now * 0.3 + i * 2),
        y = M.sommet(x) - 0.4 - 1.1 * ((i * 0.7549) % 1);
      if (M.estCreuse(x, y, 0.22)) continue;
      this.poser(
        'ver',
        12,
        0.008,
        x,
        y,
        MondeDeLaLoupe.creusement(x) + 0.015,
        0.9 + 0.08 * Math.sin(now * 1.3 + i),
        0,
        i * 1.3 + 0.12 * Math.sin(now * 0.5 + i),
        0.3 * Math.sin(now * 0.7 + i)
      );
    }
  }

  /* les racines des arbres que l'on voit juste au-dessus, chacune sous son tronc */
  chercherLesArbres(p, droite, rayon) {
    const L = (this.troncs = []);
    for (const t of arbres) {
      if (t.dead || t.sap || t.p.dot(p) < 0.98) continue;
      _na.copy(t.p).sub(p);
      const x = _na.dot(droite) / rayon,
        z = Math.sqrt(Math.max(0, _na.lengthSq() / (rayon * rayon) - x * x));
      if (Math.abs(x) < 1.6 && z < 0.9)
        L.push({ x, k: clamp((t.amt || 1) * (1.15 - 0.4 * z), 0.4, 1.3), sens: L.length % 2 ? 0 : Math.PI });
      if (L.length >= 6) break;
    }
  }

  racines() {
    const M = this.monde;
    for (const t of this.troncs || []) {
      const y = M.sommet(t.x) - 0.04;
      if (M.estCreuse(t.x, y - 0.5, 0.1) || M.estCreuse(t.x, y - 1, 0.14) || M.estCreuse(t.x, y - 1.5, 0.1)) t.court = 1;
      this.poser('racine', 6, 0.016, t.x, y, MondeDeLaLoupe.creusement(t.x) + 0.02, t.k * (t.court ? 0.4 : 0.8), t.sens, 0, 0);
    }
  }
}
