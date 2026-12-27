/* ================= v408 : une souche, de très près =================
   Il faut s'approcher beaucoup. Une chose jaune, sans tête ni pattes, s'étale en dentelle à la recherche de quelque chose à manger, puis se retire et essaie ailleurs.
   Les mousses dressent leurs petites capsules, les lichens leurs coupes rouges. Les cloportes font le tour en procession dès qu'il fait frais ; on souffle, et ils sont des billes. Les collemboles sautent, pour rien. */
class SoucheDeTresPres extends Systeme {
  on = 1;
  L = [];
  st = { dentelles: 0, billes: 0, sauts: 0 };

  constructor() {
    super('SDP');
  }

  recommencer() {
    this.L = [];
    for (const k in this.st) this.st[k] = 0;
  }

  vivre(dt) {
    if (!this.on || relief.play || !vieDeSouche.ok) return;
    if (this.L.length !== vieDeSouche.L.length)
      this.L = vieDeSouche.L.map((s, i) => ({
        s,
        i,
        d: 0,
        sens: 1,
        ou: i % SDPD,
        bille: 0,
        C: Array.from({ length: SDN.cloportes }, (_, j) => ({ j, u: j * 0.115, bi: 0 })),
        S: Array.from({ length: SDN.sauteurs }, (_, j) => ({
          j,
          a: j * 2.4 + i,
          r: 0.02 + 0.03 * ((j * 0.618) % 1),
          t: 1 + j * 0.7,
          u: 1,
          a2: j,
          r2: 0.03
        }))
      }));
    this.f = null;
    for (const o of this.L) {
      if (!Regard.estAutour(o.s.p, 0.16)) continue;
      this.f = o;
      this.une(o, dt);
    }
  }

  une(o, dt) {
    const p = o.s.p,
      s = ArbreParArbre.saison(),
      el = Horloge.soleil(p),
      pl = Planete.pleut(p),
      nei = Planete.estEnneige(p);
    o.humide = clamp((o.humide ?? 0.5) + dt * (pl ? 0.08 : el > 0.3 ? -0.012 : 0.02), 0, 1);
    /* la dentelle jaune : elle avance quand c'est humide, se retire au soleil, et repart d'un autre côté */
    const veut = o.humide > 0.35 && s > 0.6 && s < 2.8 && !nei ? 1 : -1;
    o.d += dt * 0.022 * veut * o.sens;
    if (o.d >= 1.25) o.sens = -1;
    if (o.d <= 0) {
      o.d = 0;
      if (veut * o.sens < 0 || o.sens < 0) o.ou = (o.ou + 1) % SDPD;
      o.sens = 1;
      if (veut > 0 && o.d === 0 && !o.vu) this.st.dentelles++;
      o.vu = veut > 0;
    }
    o.d = clamp(o.d, 0, 1.25);
    o.frais = !nei && s < 2.9 && (el < 0.25 || o.humide > 0.55);
    o.bille = Math.max(0, o.bille - dt);
    if (!o.bille && vieDeSouche.passe(o.s)) this.souffler(o);
    for (const c of o.C) {
      const v = o.bille > 0 && c.j < 9 ? 1 : 0;
      c.bi += (v - c.bi) * Math.min(1, dt * 7);
      if (o.frais && c.bi < 0.1) c.u += dt * 0.018;
    }
    for (const c of o.S) {
      if (c.u < 1) {
        c.u = Math.min(1, c.u + dt * 3.2);
        if (c.u >= 1) {
          c.a = c.a2;
          c.r = c.r2;
        }
      } else if (!nei && (c.t -= dt) <= 0) {
        c.t = rnd(1, 6);
        c.a2 = c.a + rnd(-1.2, 1.2);
        c.r2 = rnd(0.012, 0.05);
        c.u = 0;
        this.st.sauts++;
      }
    }
  }

  souffler(o) {
    o.bille = rnd(5, 8);
    this.st.billes++;
  }

  toucher(p) {
    for (const o of this.L) if (Sphere.distance(o.s.p, p) < 0.014 && o.frais) this.souffler(o);
  }

  dessiner(rdt, now) {
    for (const m of sdTous) m.count = 0;
    if (relief.play || positionDeVue.d > 16) return;
    for (const o of this.L) {
      const p = o.s.p;
      if (!Regard.estAutour(p, 0.22) || Regard.estCache(p)) continue;
      const a = VieDeSouche.age(o.s),
        creux = Sphere.adoucir(5, 11, a),
        vert = Sphere.adoucir(0.8, 4, a),
        ht = 1 - 0.45 * creux,
        nei = Planete.estEnneige(p),
        s = ArbreParArbre.saison(),
        g = Planete.rayonDuSol(p) - 0.01;
      Dessin.repereEn(p, o.s.h, g, 1, 0, 0, 0, ht);
      _sqM.copy(_zM);
      if (!nei) {
        /* les capsules des mousses, au printemps surtout ; les coupes des lichens toute l'année */
        const ca = vert * (s < 1.4 ? adoucirEntre(0.1, 0.6, s) : adoucirEntre(2, 1.5, s));
        if (ca > 0.05) {
          _sqN.copy(_sqM).scale(_sqA.set(1, ca, 1));
          Dessin.ajouter(sdCapsules, _sqN);
        }
        if (vert > 0.2) Dessin.ajouter(sdLichen, _sqM);
        const my = adoucirEntre(1.75, 2.1, s) * adoucirEntre(2.95, 2.7, s);
        if (my > 0.03)
          for (const [x, z, y, k, r] of SDMY) {
            Dessin.attacher(_sqN, _sqM, x, y, z, 0.05 * Math.sin(now * 0.8 + x * 90) * leVent, r, 0);
            _sqN.scale(_sqA.set(k * my, (k * my) / ht, k * my));
            Dessin.ajouter(sdMycene, _sqN);
          }
      }
      if (o.d > 0.02) {
        /* chaque fil pousse à son heure, et la dentelle palpite */
        const T = SDTRACES[o.ou];
        for (const [x0, z0, x1, z1, t, w, n] of T) {
          const k = clamp((o.d - t) * 5, 0, 1);
          if (k <= 0) continue;
          const b = 1 + 0.16 * Math.sin(now * 1.1 - t * 9),
            dx = x1 - x0,
            dz = z1 - z0,
            l = Math.hypot(dx, dz);
          Dessin.attacher(_sqN, _sqM, x0, 0.0968, z0, 0, Math.atan2(dx, dz), 0);
          _sqN.scale(_sqA.set(w * b, 1, l * k));
          Dessin.ajouter(sdFil, _sqN);
          if (n) {
            Dessin.attacher(_sqN, _sqM, x0 + dx * k, 0.0972, z0 + dz * k, 0, 0, 0);
            _sqN.scale(_sqA.setScalar(w * b * (1.5 + n)));
            Dessin.ajouter(sdGoutte, _sqN);
          }
        }
      }
      for (const c of o.C) {
        if (!o.frais && c.bi < 0.05) continue;
        /* autour du pied, puis par-dessus une racine, puis autour encore */
        const u = c.u * TAU,
          r = 0.082 + 0.009 * Math.sin(u * 3 + o.i);
        VieDeSouche.sur(o.s, Math.sin(u) * r, Math.cos(u) * r, _sqA);
        _sqB.copy(o.s.h).applyAxisAngle(_sqA, u + Math.PI / 2);
        const y = Math.max(Planete.rayonDuSol(_sqA), g + 0.022 * ht * Math.max(0, Math.cos((u - 0.3) * 5) - 0.35));
        Dessin.repereEn(_sqA, _sqB, y + 0.001, 1.15, 0, 0, c.bi > 0.2 ? 0 : 0.08 * Math.sin(now * 9 + c.j));
        const b = c.bi;
        _zM.scale(_sqC.set(1 + 0.12 * b, 1 + 0.9 * b, 1 - 0.36 * b));
        Dessin.ajouter(sdCloporte, _zM);
      }
      if (!nei)
        for (const c of o.S) {
          const u = c.u,
            x = c.r * Math.sin(c.a) * (1 - u) + c.r2 * Math.sin(c.a2) * u,
            z = c.r * Math.cos(c.a) * (1 - u) + c.r2 * Math.cos(c.a2) * u,
            e = u < 1 ? 1 : 0;
          Dessin.attacher(
            _sqN,
            _sqM,
            e ? x : c.r * Math.sin(c.a),
            0.0965 + (e * (0.13 * u * (1 - u))) / ht,
            e ? z : c.r * Math.cos(c.a),
            e * u * TAU,
            c.a * 3,
            0
          );
          Dessin.ajouter(sdSauteur, _sqN);
        }
    }
  }

  raconter(L) {
    if (positionDeVue.d > 14.5) return;
    for (const o of this.L)
      if (Regard.estAutour(o.s.p, 0.1))
        L.push({
          k: 'lieu',
          p: o.s.p,
          o,
          t:
            o.bille > 0
              ? 'On a soufflé dessus : ce sont des billes'
              : o.d > 0.4
                ? 'Une dentelle jaune cherche son chemin sur la souche. Ce n’est ni une plante, ni une bête'
                : o.frais
                  ? 'Les cloportes font le tour de la souche, l’un derrière l’autre'
                  : 'De tout près, la souche est une forêt'
        });
  }
}
const soucheDeTresPres = new SoucheDeTresPres();
const SDPD = 3,
  SDN = SUR_TELEPHONE ? { cloportes: 5, sauteurs: 4 } : { cloportes: 7, sauteurs: 7 },
  SDS = 3,
  SDFILS = 34;
const _sqA = new V3(),
  _sqB = new V3(),
  _sqC = new V3(),
  _sqM = new THREE.Matrix4(),
  _sqN = new THREE.Matrix4();
/* [x, z, hauteur, taille, tour] : les petits casques au pied et dessus */
const SDMY = [
  [0.069, 0.012, 0.02, 1, 0.4],
  [0.073, 0.024, 0.012, 0.8, 1.4],
  [0.066, 0.03, 0.03, 1.1, 2.2],
  [0.071, 0.001, 0.034, 0.7, 3],
  [0.032, 0.03, 0.094, 0.85, 4],
  [0.038, 0.023, 0.094, 0.65, 5]
];
/* la dentelle : elle part du bord et se divise, [x0, z0, x1, z1, début, épaisseur, bout] */
const SDTRACES = Array.from({ length: SDPD }, (_, k) => {
  const g = hasardSeme(4080 + k),
    a0 = 0.7 + k * 2.1,
    T = [],
    aller = (x, z, a, t, w, n) => {
      if (n > 5 || T.length > SDFILS - 1) return;
      const l = (0.017 - 0.0017 * n) * (0.8 + 0.5 * g()),
        x1 = x + l * Math.sin(a),
        z1 = z + l * Math.cos(a);
      if (Math.hypot(x1, z1) > 0.053) return;
      const f = n > 0 && g() > 0.35 ? 2 : n ? 1 : 3,
        i = T.push([x, z, x1, z1, t, w, 0]) - 1;
      if (n > 1 || f === 1) T[i][6] = 0.25 + 0.7 * g();
      for (let j = 0; j < f; j++) aller(x1, z1, a + (f > 1 ? (j - (f - 1) / 2) * 0.95 : 0) + (g() - 0.5) * 0.5, t + 0.15, w * 0.74, n + 1);
    };
  aller(0.05 * Math.sin(a0), 0.05 * Math.cos(a0), a0 + Math.PI, 0, 1, 0);
  return T;
});
const sdCapsules = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 16 }, (_, i) => {
        const a = 2.5 + (i % 8) * 0.27,
          h = i < 8,
          r = h ? 0.034 + 0.004 * (i % 3) : 0.058,
          y = h ? 0.1 : 0.05 + 0.006 * (i % 3),
          x = Math.sin(a) * r,
          z = Math.cos(a) * r,
          x1 = x * (h ? 1.05 : 1.22),
          z1 = z * (h ? 1.05 : 1.22),
          y1 = y + 0.013 + 0.003 * (i % 4);
        return [
          Forme.branche(Forme.point(x, y - 0.004, z), Forme.point(x1, y1, z1), 0.0005, 0.0004, '#c0653a'),
          [Forme.sphere(0.0013, 6, 5), i % 3 ? '#d99a3c' : '#b8743a', Forme.place(x1, y1 + 0.0008, z1, 1, 1.6, 1, 0.4, a, 0)]
        ];
      }).flat()
    ),
    SDS
  ),
  sdLichen = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 9 }, (_, i) => {
        const a = 5 + (i % 5) * 0.2,
          r = 0.045 + (i > 4 ? 0.008 : 0),
          h = 0.008 + 0.003 * (i % 3),
          x = r * Math.sin(a),
          z = r * Math.cos(a);
        return [
          [Forme.cylindre(0.002, 0.0009, h, 6), '#a9c0a4', Forme.place(x, 0.0955 + h / 2, z)],
          [Forme.sphere(0.0019, 7, 4), i % 2 ? '#d8402e' : '#c5d6bf', Forme.place(x, 0.0958 + h, z, 1, 0.55, 1)]
        ];
      }).flat()
    ),
    SDS
  ),
  sdMycene = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.0008, 0.001, 0.016, 5), '#d8c8a8', Forme.place(0, 0.008, 0)],
      [Forme.cone(0.0058, 0.0085, 9), '#c89a68', Forme.place(0, 0.0185, 0)],
      [Forme.sphere(0.002, 7, 5), '#a87448', Forme.place(0, 0.0222, 0)],
      [Forme.cylindre(0.0057, 0.0052, 0.0012, 9), '#f0e2c8', Forme.place(0, 0.0142, 0)]
    ]),
    SDS * SDMY.length,
    0.0008
  ),
  sdFil = Forme.enNombre(Forme.assembler([[Forme.boite(0.0021, 0.0011, 1), '#f6c81e', Forme.place(0, 0, 0.5)]]), SDS * SDFILS),
  sdGoutte = Forme.enNombre(Forme.assembler([[Forme.sphere(0.0016, 8, 4), '#ffdf4a', Forme.place(0, 0, 0, 1, 0.42, 1)]]), SDS * SDFILS),
  sdCloporte = Forme.enNombre(
    Forme.assembler([
      ...Array.from({ length: 7 }, (_, i) => [
        Forme.sphere(0.0026, 8, 5),
        i % 2 ? '#6c727c' : '#838a94',
        Forme.place(0, 0.0014, 0.0045 - 0.0015 * i, 1.05 - 0.05 * Math.abs(i - 3), 0.72 - 0.05 * Math.abs(i - 3), 0.42)
      ]),
      [Forme.sphere(0.0014, 7, 5), '#565b66', Forme.place(0, 0.0012, 0.0058)],
      ...[1, -1].flatMap(k => [
        Forme.branche(Forme.point(k * 0.0006, 0.0014, 0.0065), Forme.point(k * 0.0026, 0.0014, 0.0092), 0.0003, 0.0002, '#565b66'),
        ...[-1, 0, 1].map(z =>
          Forme.branche(Forme.point(k * 0.002, 0.001, z * 0.003), Forme.point(k * 0.0036, -0.0006, z * 0.0036), 0.0003, 0.0002, '#565b66')
        )
      ])
    ]),
    SDS * SDN.cloportes
  ),
  sdSauteur = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0009, 6, 5), '#6a7fc0', Forme.place(0, 0.0007, 0, 1, 1, 1.7)],
      [Forme.sphere(0.0007, 6, 4), '#8a9cd6', Forme.place(0, 0.0009, 0.0018)],
      ...[1, -1].map(k =>
        Forme.branche(Forme.point(k * 0.0003, 0.001, 0.0022), Forme.point(k * 0.0011, 0.0018, 0.0038), 0.0002, 0.0001, '#6a7fc0')
      )
    ]),
    SDS * SDN.sauteurs
  );
const sdTous = [sdCapsules, sdLichen, sdMycene, sdFil, sdGoutte, sdCloporte, sdSauteur];
Z2M.push(sdCapsules, sdLichen, sdFil, sdGoutte, sdCloporte, sdSauteur);
soucheDeTresPres.brancher();
