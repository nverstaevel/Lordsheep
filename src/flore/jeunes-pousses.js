/* ================= v385 : de la graine à la jeune pousse =================
   Un jeune arbre naissait déjà arbre, en tout petit. Maintenant la graine se fend, une crosse sort de terre et se redresse, deux feuilles épaisses s'ouvrent, puis viennent les vraies, une à une. Ensuite seulement on reconnaît l'arbre.
   Au printemps, sous les grands arbres, il en lève par dizaines. À la fin de l'été il n'en reste presque aucun : l'ombre, la soif, les lapins. */
class JeunesPousses extends Systeme {
  static ARBRE = 0.5;
  st = { levees: 0, croquees: 0 };
  S = new Map();
  t = 0;

  constructor() {
    super('JPS');
  }

  recommencer() {
    this.S.clear();
  }

  /* la part d'arbre déjà là : rien avant les premières vraies feuilles */
  static arbre(t) {
    return t.sap ? Sphere.adoucir(0.36, 0.62, t.amt) : 1;
  }

  /* ce qu'une semence devient dans l'année : [âge, soif]. Une sur neuf passe l'été */
  static destin(o) {
    const s = ArbreParArbre.saison(),
      a = Sphere.adoucir(0.15 + o.d, 1.5 + o.d, s),
      tient = o.f < 0.11;
    return [a * (tient ? 0.75 : 0.5), tient ? Sphere.adoucir(2.4, 2.8, s) : Sphere.adoucir(1.1 + o.f * 0.5, 1.4 + o.f * 0.5, s)];
  }

  semer(t) {
    const rn = hasardSeme(Math.floor(Math.abs(t.r) * 9973) + 7),
      L = [];
    for (let g = 0; g < 24 && L.length < JPN.sous; g++) {
      const p = Sphere.decaler(t.p, (0.028 + 0.035 * rn()) * Math.max(0.8, t.s), rn() * TAU, new V3());
      if (Planete.altitude(p) > 0.02 && !Planete.estMouille(p, 0.01))
        L.push({ p, h: Sphere.capTire(p, rn), d: rn() * 0.35, f: rn(), s: 0.75 + rn() * 0.4 });
    }
    return { L, an: -1 };
  }

  vivre(dt) {
    if (relief.play || (this.t -= dt) > 0) return;
    this.t = 1.1;
    const vc = contemplation.vc,
      s = ArbreParArbre.saison(),
      ici = s < 2.9 && positionDeVue.d < 17;
    for (const t of this.S.keys()) if (t.dead || !ici || t.p.dot(vc) < 0.96) this.S.delete(t);
    if (!ici) return;
    for (const t of arbres) {
      if (this.S.size >= JPN.meres) break;
      if (t.sap || t.dead || t.amt < 1.8 || this.S.has(t) || t.p.dot(vc) < 0.975 || ArbreParArbre.caduc(t) < 0.5) continue;
      if (ArbreParArbre.hasard(t, 6) < 0.6 && !Planete.estDesert(t.p) && !Planete.estPolaire(t.p)) this.S.set(t, this.semer(t));
    }
    for (const S of this.S.values()) {
      if (s < 0.1) for (const o of S.L) o.x = 0;
      for (const o of S.L) {
        if (o.x || JeunesPousses.destin(o)[0] < 0.1) continue;
        const e = Sphere.plusProcheParmi(lapins, o.p, 0.016);
        if (e && !e.moving && Math.random() < 0.35) {
          o.x = 1;
          this.st.croquees++;
        }
      }
    }
  }

  /* k : de la graine (0) à la dernière feuille avant l'arbre (1). soif : elle jaunit et se couche */
  pousser(p, h, k, s, c, now, soif = 0, croquee = 0) {
    if (k <= 0.004 || soif > 0.98) return;
    this.st.levees++;
    const v = 0.05 * leVent * Math.sin(now * 1.9 + p.x * 40) * k,
      droit = Sphere.adoucir(0.1, 0.26, k),
      A = Sphere.adoucir;
    Dessin.repereEn(p, h, Planete.rayonDuSol(p) - 0.002, s * 1.35, v + soif * 1.2, v * 0.6 + soif * 0.3);
    _jpA.copy(_zM);
    _jpC.set(c).lerp(_jpD.set('#b89a52'), clamp(soif * 1.5 + ecosysteme.dry * 0.25, 0, 1));
    const graine = 1 - A(0.35, 0.6, k),
      morceau = (m, M, sx, sy, sz, co) => Dessin.ajouter(m, M.scale(_jpV.set(sx, sy, sz)), co);
    if (graine > 0.02)
      for (const g of [1, -1])
        morceau(
          jpGraine,
          Dessin.attacher(_jpB, _jpA, g * (0.002 + 0.005 * A(0, 0.1, k)), 0.004, -0.004, 0.2, g * 0.4, -g * A(0, 0.12, k) * 1.1),
          g * graine,
          graine,
          graine
        );
    const bas = 0.003 + 0.026 * A(0.02, 0.3, k) + 0.014 * A(0.4, 1, k),
      gros = 0.8 + 0.7 * k,
      tige = (M, l) =>
        morceau(jpTige, _jpB.copy(M), gros, l / 0.05, gros, _jpE.copy(_jpC).lerp(_jpD.set(k > 0.6 ? '#8a6a48' : '#c98a7a'), 0.45));
    tige(_jpA, bas);
    if (croquee) return;
    const col = 0.007 + 0.005 * droit;
    Dessin.attacher(_jpF, _jpA, 0, bas, 0, 2.5 * (1 - droit));
    tige(_jpF, col);
    /* les deux premières feuilles, celles que la graine portait */
    const co = A(0.06, 0.2, k) * (1 - A(0.82, 0.98, k)),
      ouv = A(0.2, 0.36, k);
    if (co > 0.02)
      for (const g of [0, Math.PI])
        morceau(
          jpCoty,
          Dessin.attacher(_jpB, _jpF, 0, col, 0, -1.45 + 1.3 * ouv + 0.7 * soif, g + 1.57),
          co,
          co,
          co,
          _jpE.copy(_jpC).lerp(_jpD.set('#d8e87a'), 0.35 * (1 - ouv))
        );
    const haut = 0.066 * A(0.32, 1, k);
    if (haut < 0.001) return;
    Dessin.attacher(_jpG, _jpF, 0, col, 0);
    tige(_jpG, haut);
    const nu = ecosysteme.si === 3 ? 1 : 0,
      nf = nu ? 0 : (k - 0.32) * 9;
    for (let i = 0; i < 6 && i < nf; i++) {
      const f = Math.min(1, nf - i) * (1.05 + 0.13 * i);
      morceau(
        jpFeuille,
        Dessin.attacher(
          _jpB,
          _jpG,
          0,
          haut * Math.min(1, (i + 1.4) / Math.max(1.4, Math.min(6, nf) + 0.4)),
          0,
          -0.55 + 0.3 * f + 1.2 * soif,
          i * 2.4
        ),
        f,
        f,
        f,
        _jpC
      );
    }
  }

  dessiner(rdt, now) {
    for (const m of jpTous) m.count = 0;
    if (relief.play || positionDeVue.d > 18) return;
    for (const t of arbres)
      if (t.sap && !t.dead && t.amt < 0.62 && t.p.dot(contemplation.vc) > 0.95 && !Regard.estCache(t.p)) {
        const c = JPC[ArbreParArbre.port(t)];
        if (!t.jh) t.jh = Sphere.capAuHasard(t.p);
        this.pousser(
          t.p,
          t.jh,
          clamp((t.amt - 0.06) / 0.4, 0.02, 1),
          (0.9 + 0.3 * t.s) * (1 - Sphere.adoucir(0.5, 0.62, t.amt)),
          arbreParArbre.feuillage(t, _jpT.set(c)),
          now
        );
      }
    for (const [t, S] of this.S) {
      const c = JPC[ArbreParArbre.port(t)];
      for (const o of S.L) {
        if (Regard.estCache(o.p)) continue;
        const [k, soif] = JeunesPousses.destin(o);
        this.pousser(o.p, o.h, k, o.s, c, now, soif, o.x);
      }
    }
    for (const m of jpTous)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    for (const t of arbres)
      if (t.sap && t.amt < 0.5 && t.p.dot(contemplation.vc) > 0.95)
        L.push({
          k: 'lieu',
          p: t.p,
          o: t,
          t:
            t.amt < 0.13
              ? 'Une graine vient de s’ouvrir. La tige sort la tête en bas, pour protéger ses feuilles'
              : t.amt < 0.24
                ? 'Ses deux premières feuilles étaient déjà pliées dans la graine'
                : 'Un arbre qui tient encore dans la main'
        });
    const s = ArbreParArbre.saison();
    for (const [t, S] of this.S) {
      const o = S.L.find(o => !o.x && JeunesPousses.destin(o)[0] > 0.1 && JeunesPousses.destin(o)[1] < 0.6);
      if (o)
        L.push({
          k: 'lieu',
          p: o.p,
          o: t,
          t:
            s < 1.2
              ? 'Sous le grand arbre, ses graines lèvent toutes ensemble'
              : 'L’ombre et la soif ont fait le tri. Celle-ci tient encore'
        });
    }
  }
}
const jeunesPousses = new JeunesPousses();
const JPN = SUR_TELEPHONE ? { sous: 4, meres: 3 } : { sous: 7, meres: 6 };
/* chêne, tremble, orme, hêtre, merisier */
const JPC = ['#6fb24a', '#93c95a', '#5fa552', '#86c25a', '#7ab84e'];
const _jpA = new THREE.Matrix4(),
  _jpB = new THREE.Matrix4(),
  _jpF = new THREE.Matrix4(),
  _jpG = new THREE.Matrix4(),
  _jpV = new V3(),
  _jpC = new THREE.Color(),
  _jpD = new THREE.Color(),
  _jpE = new THREE.Color(),
  _jpT = new THREE.Color();
const JPM = JPN.sous * JPN.meres + 14,
  jpGraine = Forme.enNombre(
    Forme.assembler([[Forme.sphere(0.0062, 7, 5), '#9a6232', Forme.place(0.0022, 0, 0, 0.55, 0.8, 1.25)]]),
    JPM * 2
  ),
  jpTige = Forme.enNombre(Forme.assembler([[Forme.cylindre(0.0013, 0.0019, 0.05, 5), '#ffffff', Forme.place(0, 0.025, 0)]]), JPM * 3),
  jpCoty = Forme.enNombre(Forme.assembler([[Forme.sphere(0.0085, 7, 4), '#ffffff', Forme.place(0, 0, 0.0085, 0.72, 0.24, 1.05)]]), JPM * 2),
  jpFeuille = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.01, 7, 4), '#ffffff', Forme.place(0, 0, 0.014, 0.78, 0.12, 1.2)],
      [Forme.sphere(0.007, 6, 3), '#e4f0c8', Forme.place(0, -0.0015, 0.025, 0.6, 0.1, 1, 0.25)],
      [Forme.cylindre(0.0006, 0.0008, 0.02, 3), '#d8e8a8', Forme.place(0, 0.0012, 0.012, 1, 1, 1, Math.PI / 2)]
    ]),
    JPM * 5
  );
const jpTous = [jpGraine, jpTige, jpCoty, jpFeuille];
Z2M.push(...jpTous);
jeunesPousses.brancher();
