/* ================= v449 : les habitants de la loupe =================
   Ceux qui vivent dans la terre, en relief : les dormeurs roulés en boule, les fourmis en route, la taupe qui creuse, les vers.
   Chacun est modelé la première fois qu'on le rencontre. */
class HabitantsDeLaLoupe {
  constructor(monde) {
    this.monde = monde;
    this.peuples = {};
    this.maisons = new MaisonsSousLaTerre();
    this.herbe = new PetitsDeLHerbe(this);
    this.vues = [];
    this.visitees = new Set();
    this.arrive = 1;
    /* la maison en cours suit le relief : elle est creusée sous son vrai sol */
    this.dy = 0;
  }

  /* --- les modèles --- */
  static MODELES = {
    lapin: () => HabitantsDeLaLoupe.boule('#c8a27a', '#f4ead8', 0, '#ffffff', 'longues'),
    renard: () => HabitantsDeLaLoupe.boule('#e0782e', '#fff6e8', 0.09, '#f0a060', 'pointues'),
    suricate: () => HabitantsDeLaLoupe.boule('#d0b088', '#f0e4cc', 0, '#a88a64'),
    wombat: () => HabitantsDeLaLoupe.boule('#8a7660', '#a8947c'),
    fennec: () => HabitantsDeLaLoupe.boule('#f0d09a', '#fffaf0', 0.05, '#e0b878', 'grandes'),
    mulot: () => HabitantsDeLaLoupe.boule('#b8845a', '#fff0e0', 0, null, 'rondes'),
    loir: () => HabitantsDeLaLoupe.boule('#9a9aa4', '#f4f2ee', 0.075, '#8a8a96', 'rondes'),
    campagnol: () => HabitantsDeLaLoupe.boule('#7a5a40', '#d8c0a0', 0, null, 'rondes'),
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
    perleDEau: () =>
      Forme.assembler([
        [Forme.sphere(0.075, 14, 10), '#3aa8ee', Forme.placeSimple(0, 0, 0)],
        [new THREE.ConeGeometry(0.066, 0.12, 14), '#3aa8ee', Forme.placeSimple(0, 0.082, 0)],
        [Forme.sphere(0.018, 7, 5), '#f2fbff', Forme.placeSimple(-0.03, 0.022, 0.062, 1, 1.5, 0.6)]
      ]),
    traceDEau: () => new THREE.SphereGeometry(1, 7, 5).scale(1, 1, 0.5),
    goutte: () => new THREE.SphereGeometry(0.1, 9, 7),
    poulpe: () =>
      Forme.assembler([
        [Forme.sphere(0.13, 12, 9), '#d9694a', Forme.placeSimple(0, 0.24, -0.02, 1, 1.15, 0.95)],
        [Forme.sphere(0.09, 10, 7), '#d9694a', Forme.placeSimple(0, 0.1, 0.03, 1.1, 0.9, 1)],
        ...[1, -1].flatMap(k => [
          [Forme.sphere(0.032, 8, 6), '#fff4d8', Forme.placeSimple(k * 0.065, 0.17, 0.1)],
          [Forme.sphere(0.017, 6, 5), '#1a1210', Forme.placeSimple(k * 0.068, 0.17, 0.126, 1.4, 0.8, 1)]
        ]),
        ...[-3, -2, -1, 1, 2, 3].flatMap(k =>
          [0, 1, 2, 3, 4].map(j => [
            Forme.sphere(0.04 * (1 - j * 0.16), 7, 5),
            j % 2 ? '#e88a68' : '#d9694a',
            Forme.placeSimple(
              k * (0.045 + j * 0.028),
              0.05 - 0.02 * Math.min(j, 2) + 0.02 * Math.sin(j * 1.6 + k),
              0.08 + 0.02 * j - 0.025 * Math.abs(k)
            )
          ])
        )
      ]),
    palourde: () =>
      Forme.assembler([
        [Forme.sphere(0.12, 12, 8), '#f4e2c8', Forme.placeSimple(0, 0.02, 0, 1.15, 0.5, 0.85)],
        [Forme.sphere(0.115, 12, 8), '#e2b48a', Forme.placeSimple(0, -0.02, 0, 1.15, 0.5, 0.85)],
        [Forme.cylindre(0.02, 0.026, 0.3, 7), '#f0b8a0', Forme.placeSimple(0.03, 0.17, 0)]
      ]),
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
    MondeDeLaLoupe.poser(m, m.n, x, y + this.dy, z, taille, tour, penche, tangue);
    m.setColorAt(m.n++, couleur);
  }

  /* --- chercher la maison, ouvrir la terre --- */
  chercher(p, droite, rayon, rdt, calme) {
    /* chaque maison a sa place. Tant que l'on bouge, rien ne s'ouvre ni ne se ferme sous le verre : les maisons entrent et sortent par le côté.
       Quand on s'arrête, celle qui est trop loin de la coupe se referme, et la plus proche s'ouvre. */
    const avant = (this.avant = this.avant || new V3()).crossVectors(droite, p).normalize(),
      M = this.monde,
      placer = v => {
        _na.copy(v.m.p).sub(p).divideScalar(rayon);
        v.x = _na.dot(droite);
        v.z = Math.abs(_na.dot(avant));
        v.dehors = Math.abs(v.x) > 1.06 + v.large;
        return v;
      },
      genants = (v, w) => Math.abs(w.x - v.x) < (v.large + w.large) * 0.85;
    let V = this.vues;
    for (const v of V) {
      placer(v);
      if (v.dehors) v.part = 1;
      else if (calme && v.z > 0.9) v.part = 1;
    }
    V = this.vues = V.filter(v => !v.part || (!v.dehors && v.t > 0));
    for (const m of this.maisons.autour(p, rayon * 3.4)) {
      if (V.length >= 4) break;
      if (V.some(w => w.m === m)) continue;
      const plan = PLANS[HABITANTS[m.k].plan],
        v = placer({ m, t: 0, plan, large: MaisonsSousLaTerre.largeur(plan) });
      if (v.z > 0.8 || Math.abs(v.x) > 3.2 || V.some(w => genants(v, w))) continue;
      if (this.arrive || Math.abs(v.x) > 1.02 + v.large) v.t = 1;
      else if (!calme) continue;
      v.part = 0;
      V.push(v);
    }
    this.arrive = 0;
    this.pose = calme;
    let c = 0,
      a = 0;
    for (const v of V) {
      v.t = clamp(v.t + rdt * (v.part ? -1.6 : 1.2), 0, 1);
      v.y = M.sommet(v.x);
      const e = (v.e = adoucirEntre(0, 1, v.t));
      if (e < 0.03) continue;
      for (const q of v.plan.chambres) if (c < M.creux.length) M.creux[c++].set(v.x + q[0], v.y + q[1], q[2] * e, q[3] * e);
      const l = clamp((e - 0.25) / 0.6, 0, 1);
      if (l > 0)
        for (const q of v.plan.galeries)
          if (a < M.galeries.length) M.galeries[a++].set(v.x + q[0], v.y + q[1], v.x + lerp(q[0], q[2], l), v.y + lerp(q[1], q[3], l));
    }
    M.uParoi.uNb.value.set(c, a);
    for (; c < M.creux.length; c++) M.creux[c].set(0, 0, -1, -1);
    for (; a < M.galeries.length; a++) M.galeries[a].set(0, 99, 0, 99);
  }

  /* la loupe s'attarde sur ce qu'elle trouve : autour d'une maison, le regard bouge moins que le doigt */
  retenir(but, rayon) {
    const v = this.vues.find(v => v.e > 0.5 && v.m.p.distanceTo(but) < rayon * HabitantsDeLaLoupe.RETENUE);
    if (!v) return but;
    const u = v.m.p.distanceTo(but) / (rayon * HabitantsDeLaLoupe.RETENUE);
    return but.lerp(v.m.p, 1 - u * u).normalize();
  }

  static RETENUE = 1.1;

  /* le nom de la maison, quand on l'a sous les yeux */
  nom(profondeur) {
    for (const v of this.vues) {
      if (v.e < 0.7 || Math.abs(v.x) > 0.75 || Math.abs(profondeur + v.y + v.plan.chambres[0][1]) > 0.85) continue;
      const k = v.m.k;
      return MaisonsSousLaTerre.nom(k);
    }
    return '';
  }

  /* les pages du carnet que raconte ce que l'on a sous les yeux */
  pages(profondeur) {
    const L = [];
    if (profondeur > 0.3 && profondeur < 2 && (this.troncs || []).some(t => Math.abs(t.x) < 0.8 && t.k > 0.5)) L.push('utracine');
    L.push(...this.herbe.pages(profondeur));
    if (!this.nom(profondeur)) return L;
    const { m } = this.vues.find(v => v.e >= 0.7 && Math.abs(v.x) <= 0.75),
      cle = { lapin: 'utterrier', blaireau: 'utblaireau', fourmi: 'utfourmi', terre: 'utterre' }[m.k] || SSE[m.k];
    if (cle) L.push(cle);
    if (m.k === 'terre') L.push('uttaupe');
    if (m.k === 'loir') L.push('utloir');
    vieSurLeTempsLong.revenir({ k: m.k, p: m.p, age: clk() / CZSEASON / 4 });
    if (m.k === 'fourmi' && profondeur > 1.3) L.push('utreine');
    if (m.k === 'lapin' && ecosysteme.si === 0) L.push('utpetits');
    if (m.dedans) {
      const n = m.dedans(),
        v = this.vues.find(v => v.m === m);
      if (n > 0) L.push('utmaison');
      /* quelqu'un vient de rentrer, sous nos yeux */
      if (n > (v.avant ?? n)) L.push('utretour');
      v.avant = n;
    }
    if (HABITANTS[m.k].petits && ecosysteme.si === 0) L.push('desnid');
    this.visitees.add(m);
    if (this.visitees.size === 4) L.push('utmarche');
    return L;
  }

  vivre(now) {
    for (const k in this.peuples) this.peuples[k].n = 0;
    this.dy = 0;
    const M = this.monde;
    this.vers(now);
    this.racines(now);
    this.herbe.vivre(now);
    for (const v of this.vues) {
      if (v.e < 0.05) continue;
      this.vue = v;
      this.maison = v.m;
      this.x = v.x;
      this.e = v.e;
      this.plan = v.plan;
      this.dy = v.y;
      const h = HABITANTS[this.maison.k];
      if (h.fourmis) this.fourmis(h, now);
      else if (h.taupe) this.taupe(now);
      else if (h.pierres) this.grotte();
      else if (h.chaud) this.cheminee(h, now);
      else if (h.poulpe) this.poulpe(now);
      else if (h.palourdes) this.palourdes(now);
      else this.dormeurs(h, now);
    }
    voyageDeLEau.peindre(this, now);
    for (const k in this.peuples) MondeDeLaLoupe.compter(this.peuples[k], this.peuples[k].n);
  }

  /* celui qui vit ici est-il chez lui ? */
  presents(h) {
    /* on ne se lève ni ne se couche pendant que la loupe file */
    if (this.vue.n === undefined || this.pose) this.vue.n = this.compterLesDormeurs(h);
    return this.vue.n;
  }

  compterLesDormeurs(h) {
    const m = this.maison;
    if (m.dedans) return Math.min(h.foule || 2, m.dedans());
    const hiver = ecosysteme.si === 3,
      jour = this.monde.jour > 0.45,
      dort = (h.long && ecosysteme.si !== 1) || (h.hiver && hiver) || (h.nuit ? jour : !jour);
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
        s = h.taille * 0.76 * e * (seul ? 1 : 1 - 0.08 * (i % 3)),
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
        0.5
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
          h.taille * 0.32 * e * (1 + 0.03 * Math.sin(now * 2.6 + i)),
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
    const m = this.peuple('fourmi', 100, 0.0035),
      o = MondeDeLaLoupe.O;
    if (m.n >= 100) return;
    /* elle marche sur la paroi du fond : le dos vers nous, la tête en avant */
    o.position.set(x, y + this.dy, z);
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
      t = (now * 0.09 + (this.maison.graine || 0)) % 2,
      dort = Math.floor(now / 60 + (this.maison.graine || 0)) % 3 === 0;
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

  /* ce qui monte dans la cheminée : la lave, ou l'eau bouillante */
  cheminee(h, now) {
    const e = this.e,
      [cx, cy, cl, ch] = this.plan.chambres[0];
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4,
        r = Math.sqrt((i + 0.5) / 46);
      _nC.set(h.chaud[i % 3]);
      this.poser(
        'goutte',
        90,
        0,
        this.x + cx + r * cl * 0.86 * Math.cos(a),
        cy + r * ch * 0.8 * Math.sin(a) + 0.03 * Math.sin(now * 1.2 + i),
        -0.32 + 0.1 * Math.sin(i),
        2.7 * e,
        0,
        0,
        0,
        _nC
      );
    }
    for (let i = 0; i < 26; i++) {
      const u = (i / 26 + now * 0.05) % 1,
        y = lerp(-1.85, 0.02, u);
      _nC.set(h.chaud[i % 3]);
      this.poser(
        'goutte',
        90,
        0,
        this.x - 0.03 + 0.045 * Math.sin(i * 2.4 + now),
        y,
        -0.12,
        (0.75 + 0.3 * Math.sin(i * 1.7)) * e,
        0,
        0,
        0,
        _nC
      );
    }
    for (let i = 0; i < 9; i++) {
      _nC.set(h.chaud[i % 3]);
      this.poser('goutte', 90, 0, this.x + 0.08 + i * 0.085, -1.32 - 0.05 * Math.sin(i), -0.14, 0.7 * e, 0, 0, 0, _nC);
    }
  }

  poulpe(now) {
    const [cx, cy] = this.plan.chambres[0],
      r = 1 + 0.05 * Math.sin(now * 1.3);
    this.poser(
      'poulpe',
      2,
      0.014,
      this.x + cx - 0.03,
      cy - 0.12,
      -0.22,
      0.85 * this.e * r,
      0.3 * Math.sin(now * 0.4),
      0.05 * Math.sin(now * 0.7),
      0
    );
    /* devant sa porte, les coquilles qu'il a vidées */
    for (let i = 0; i < 4; i++)
      this.poser('palourde', 8, 0.01, this.x + cx + 0.3 + i * 0.09, cy - 0.16 - 0.01 * i, -0.2 - 0.05 * i, 0.45 * this.e, i, 0.6, 0.4);
  }

  palourdes(now) {
    this.plan.chambres.forEach(([x, y], i) =>
      this.poser(
        'palourde',
        8,
        0.01,
        this.x + x,
        y - 0.03,
        -0.16,
        (0.95 + 0.03 * Math.sin(now * 1.1 + i * 2)) * this.e,
        0.4 * Math.sin(i * 2.1),
        0,
        0.2
      )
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
    for (let i = 0; i < 6; i++) {
      const x = M.enroule(i * 0.618 * ParoiDesCouches.LARGE, ParoiDesCouches.LARGE) + 0.03 * Math.sin(now * 0.3 + i * 2),
        y = M.sommet(x) - 0.4 - 1.1 * ((i * 0.7549) % 1);
      if (!MondeDeLaLoupe.HERBEUX.includes(M.paysEn(x)) || M.estCreuse(x, y, 0.22)) continue;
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
        L.push({
          x,
          k: clamp((t.amt || 1) * (1.15 - 0.4 * z), 0.4, 1.3) * (1 - adoucirEntre(0.65, 0.9, z)),
          sens: t.p.x * 997 - Math.floor(t.p.x * 997) > 0.5 ? 0 : Math.PI
        });
      if (L.length >= 6) break;
    }
  }

  racines(now) {
    const M = this.monde;
    for (const t of this.troncs || []) {
      const y = M.sommet(t.x) - 0.04;
      if (M.estCreuse(t.x, y - 0.5, 0.1) || M.estCreuse(t.x, y - 1, 0.14) || M.estCreuse(t.x, y - 1.5, 0.1)) t.court = 1;
      this.poser('racine', 6, 0.016, t.x, y, MondeDeLaLoupe.creusement(t.x) + 0.02, t.k * (t.court ? 0.4 : 0.8), t.sens, 0, 0);
      if (!t.court && t.k > 0.5) this.herbe.autourDesRacines(t, y, now);
    }
  }
}
