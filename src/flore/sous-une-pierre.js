/* ================= v347 : sous une pierre =================
   Une pierre plate dans l'herbe. Touchez-la, ou laissez passer l'ours : elle se soulève, et dessous il y avait tout un monde, qui n'aime pas la lumière.
   Les cloportes courent, le ver rentre, les fourmis descendent leurs œufs. Puis la pierre retombe, doucement, et chacun revient. */
class SousUnePierre extends Systeme {
  L = [];
  ok = 0;
  t = 4;
  st = { levees: 0, ours: 0 };

  constructor() {
    super('SUP');
  }

  recommencer() {
    this.L = [];
    this.ok = 0;
    this.t = 4;
    for (const k in this.st) this.st[k] = 0;
  }

  poser() {
    const m = memoireDePlanete.m,
      S = m.PIE || (m.PIE = []);
    for (let i = S.length; i < SPN; i++) {
      const q = Sphere.chercherLieu(
        q =>
          convientEnPlaine(q) &&
          !Planete.estTropRaide(q) &&
          S.every(o => Sphere.distance(depuisTroisNombres(o.q), q) > 0.32) &&
          !arbres.some(t => Sphere.distance(t.p, q) < 0.03) &&
          !rochers.some(r => Sphere.distance(r.p, q) < 0.035),
        120
      );
      if (!q) break;
      S.push({ q: enTroisNombres(q), h: enTroisNombres(Sphere.capAuHasard(q)) });
      memoireDePlanete.sale = 1;
    }
    this.L = S.map((s, i) => ({
      s,
      i,
      p: depuisTroisNombres(s.q),
      h: depuisTroisNombres(s.h),
      k: 0,
      o: 0,
      n: 0,
      te: 0,
      col: 0.85 + 0.15 * Math.sin(i * 5)
    }));
    for (const o of this.L) SousUnePierre.pencher(o);
    this.ok = 1;
  }

  /* la pierre et la terre épousent la pente */
  static pencher(o) {
    const d = 0.035,
      y = (x, z) => Planete.rayonDuSol(SousUnePierre.la(o, x, z, _spA1));
    o.pi = -Math.atan((y(0, d) - y(0, -d)) / (2 * d));
    o.ro = Math.atan((y(-d, 0) - y(d, 0)) / (2 * d));
  }

  vivre(dt) {
    if (!memoireDePlanete.on || !memoireDePlanete.m || relief.play || !foretsEnMarche.pose) return;
    if (!this.ok) {
      if ((this.t -= dt) <= 0) this.poser();
      return;
    }
    for (const o of this.L) {
      if (o.o > 0) o.o -= dt;
      const but = o.o > 0 ? 1 : 0;
      if (but || o.k > 0) {
        o.te += dt;
        /* elle se lève d'un coup, elle retombe lentement et finit par un petit choc */
        o.v = (o.v || 0) + ((but ? 16 : -2.4 - 5 * (1 - o.k)) * (but ? 1 - o.k : 1) - (o.v || 0) * (but ? 5 : 1.4)) * dt;
        o.k += o.v * dt;
        if (o.k <= 0) {
          o.k = 0;
          o.v = 0;
          if (o.p.dot(contemplation.vc) > 0.985) {
            Sons.bruit('pas', o.p);
            lancerGerbe(0, o.p, LePoids.cequiVole(o.p), 3, 0.3, 0.3, 0.5, 0.016, 1.5);
          }
        }
      }
      if ((o.vt = (o.vt || rnd(0, 1)) - dt) <= 0 && !(o.o > 0) && !o.k && o.p.dot(contemplation.vc) > 0.95) {
        o.vt = 0.8;
        this.visite(o);
      }
    }
  }

  /* l'ours et le sanglier savent ce qu'il y a dessous */
  visite(o) {
    if (o.re > heureDuMonde) return;
    for (const e of [...betes.bears, ...betesDesPays.boars])
      if (e && e.p && !e.petit && Sphere.distance(e.p, o.p) < 0.036) {
        o.re = heureDuMonde + 40;
        this.st.ours++;
        this.lever(o);
        return;
      }
  }

  lever(o) {
    if (o.o > 0) return;
    o.o = 15;
    o.te = 0;
    o.n++;
    this.st.levees++;
    Sons.bruit('pas', o.p);
  }

  toucher(p) {
    if (!this.ok || positionDeVue.d > 18) return;
    for (const o of this.L)
      if (Sphere.distance(o.p, p) < 0.014) {
        if (o.o > 0) o.o = 0.01;
        else this.lever(o);
        return;
      }
  }

  /* un point au sol sous la pierre */
  static la(o, x, z, out) {
    return souPt(o, x, z, out);
  }

  dessiner(rdt, now) {
    for (const m of spAll) m.count = 0;
    if (!this.ok || relief.play || Dessin.auLoin(21)) return;
    for (const o of this.L) {
      if (o.p.dot(contemplation.vc) < 0.8 || Regard.estCache(o.p)) continue;
      const g = Planete.rayonDuSol(o.p),
        nei = Planete.estEnneige(o.p) ? 1 : 0;
      /* la charnière est au fond : la pierre se dresse et montre son dessous */
      SousUnePierre.la(o, 0, -0.05, _spA1);
      Dessin.repereEn(_spA1, o.h, Planete.rayonDuSol(_spA1) + 0.001, 1, o.pi - 1.35 * clamp(o.k, 0, 1.05), o.ro * (1 - o.k));
      Dessin.ajouter(spPierre, _zM, _souK.setScalar(o.col).lerp(_snowC, nei * 0.6 * (1 - o.k)));
      if (o.k > 0.03) this.dessous(o, g, now);
    }
    for (const m of spAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  dessous(o, g, now) {
    const t = o.te,
      si = ecosysteme.si,
      /* au retour de l'ombre, on revient */
      rev = o.o > 0 ? 0 : 1 - clamp(o.k * 1.3, 0, 1);
    Dessin.repereEn(o.p, o.h, g + 0.0035, 1, o.pi, o.ro);
    Dessin.ajouter(spTerre, _zM);
    if (si === 3) {
      /* l'hiver, un crapaud y dort ; on ne le réveille pas */
      SousUnePierre.la(o, 0.012, 0.006, _spA1);
      Dessin.repereEn(_spA1, o.h, SousUnePierre.sol(o, _spA1) + 0.001, 1, 0, 0, 0.7, 1 + 0.03 * Math.sin(now * 0.8));
      Dessin.ajouter(spCrapaud, _zM);
      return;
    }
    for (let i = 0; i < 9; i++) {
      /* chacun attend un peu, puis file vers le bord le plus proche */
      const a = i * 2.4 + o.i,
        r0 = 0.008 + 0.024 * ((i * 0.618) % 1),
        dep = 0.5 + ((i * 0.37) % 1) * 1.4,
        c = Math.max(0, t - dep),
        r = Math.min(0.062, r0 + c * 0.0105) * (1 - rev) + r0 * rev,
        w = a + 0.35 * Math.sin(c * 2.2 + i) * Math.min(1, c),
        z = 1 - Sphere.adoucir(0.054, 0.062, r);
      if (z < 0.05) continue;
      SousUnePierre.la(o, Math.sin(w) * r, Math.cos(w) * r, _spA1);
      Dessin.repereEn(_spA1, o.h, SousUnePierre.sol(o, _spA1) + 0.002, z, 0, 0, w + (rev > 0.3 ? Math.PI : 0));
      Dessin.ajouter(spClo, _zM, _souK.set(i % 3 ? '#ffffff' : '#c9b49a'));
    }
    /* le ver : il glisse dans son trou, anneau après anneau */
    const ver = clamp((t - 0.8) / 6, 0, 1) * (1 - rev);
    for (let i = 0; i < 9; i++) {
      const u = i / 8 + ver * 1.15;
      if (u > 1.02) continue;
      const x = -0.034 + 0.05 * u,
        zz = -0.012 + 0.009 * Math.sin(u * 7 + t * 0.6 * (1 - ver));
      SousUnePierre.la(o, x, zz, _spA1);
      Dessin.repereEn(_spA1, o.h, SousUnePierre.sol(o, _spA1) + 0.0025, 0.9 + 0.25 * Math.sin(now * 3 - i * 0.9), 0, 0, 1.2);
      Dessin.ajouter(spVer, _zM, _souK.set(i === 3 || i === 4 ? '#e8a08a' : '#c87866'));
    }
    /* les fourmis emportent leurs œufs, à la file, vers l'entrée */
    for (let i = 0; i < 8; i++) {
      const u = (((t * 0.16 + i / 8) % 1) + 1) % 1,
        v = Math.max(0, 1 - Math.max(0, t - 9) / 4) * (1 - rev);
      if (v < 0.05) continue;
      SousUnePierre.la(o, 0.03 - 0.028 * u + 0.004 * Math.sin(u * 9 + i), 0.028 - 0.05 * u, _spA1);
      Dessin.repereEn(_spA1, o.h, SousUnePierre.sol(o, _spA1) + 0.002, v, 0, 0, 3.6);
      Dessin.ajouter(spFourmi, _zM);
    }
    /* et le mille-pattes, le seul qui n'ait peur de rien */
    if (o.i % 2 === 0) {
      const s = Math.min(1.2, t * 0.12) * (1 - rev);
      for (let i = 0; i < 12; i++) {
        const u = s * 0.09 - i * 0.0036,
          w = u * 34;
        SousUnePierre.la(o, -0.02 + 0.007 * Math.sin(w), -0.03 + u, _spA1);
        Dessin.repereEn(_spA1, o.h, SousUnePierre.sol(o, _spA1) + 0.003, 0.8, 0, 0, 0.5 * Math.cos(w) + 0.2 * Math.sin(now * 16 - i));
        Dessin.ajouter(spMille, _zM);
      }
    }
  }

  /* le plan de terre nue, sous chaque petite bête */
  static sol(o, p) {
    return (
      Planete.rayonDuSol(o.p) +
      0.0015 +
      _spB1.copy(p).sub(o.p).dot(o.h) * R * -Math.tan(o.pi) +
      _spB1.dot(_spC1.crossVectors(o.p, o.h)) * R * Math.tan(o.ro)
    );
  }

  raconter(L) {
    if (!this.ok) return;
    for (const o of this.L)
      L.push({
        k: 'cailloux',
        p: o.p,
        o,
        t:
          o.k > 0.2
            ? ecosysteme.si === 3
              ? 'Un crapaud dort. On repose la pierre tout doucement'
              : 'Trop de lumière. Chacun cherche un autre dessous'
            : 'Une pierre plate. Dessous, quelqu’un'
      });
  }
}
const sousUnePierre = new SousUnePierre();
const SPN = SUR_TELEPHONE ? 6 : 9,
  _spA1 = new V3(),
  _spB1 = new V3(),
  _spC1 = new V3();
const spPierre = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.05, 10, 6), '#a39d92', Forme.place(0, 0.008, 0.05, 1.05, 0.26, 0.98)],
    [Forme.sphere(0.034, 9, 5), '#b3ada1', Forme.place(0.008, 0.015, 0.046, 1.05, 0.2, 0.9)],
    [Forme.sphere(0.046, 9, 5), '#5a4636', Forme.place(0, 0.002, 0.05, 1.02, 0.16, 0.96)],
    [Forme.sphere(0.012, 7, 4), '#8fa66a', Forme.place(-0.024, 0.017, 0.062, 1.2, 0.25, 0.9)],
    [Forme.sphere(0.008, 7, 4), '#d8c46a', Forme.place(0.026, 0.0165, 0.034, 1.1, 0.22, 1)]
  ]),
  SPN,
  0.004
);
const spTerre = Forme.enNombre(
  Forme.assembler([
    [Forme.cylindre(0.048, 0.052, 0.002, 14), '#4a3626', Forme.place(0, 0, 0)],
    [Forme.cylindre(0.004, 0.004, 0.0025, 8), '#1d130c', Forme.place(0.018, 0.0005, -0.01)],
    [Forme.cylindre(0.003, 0.003, 0.0025, 8), '#1d130c', Forme.place(0.002, 0.0005, -0.024)]
  ]),
  SPN
);
const spClo = Forme.enNombre(
  Forme.assembler([
    /* le cloporte : sept plaques qui se chevauchent */
    ...[-3, -2, -1, 0, 1, 2, 3].map(i => [
      Forme.sphere(0.0042, 7, 4),
      i % 2 ? '#7a7f88' : '#8d929b',
      Forme.place(0, 0.0014, i * 0.00125, 0.8 - 0.026 * i * i, 0.54 - 0.02 * i * i, 0.3)
    ]),
    [Forme.sphere(0.0018, 5, 4), '#5a5f68', Forme.place(0, 0.0014, 0.0056, 1, 0.8, 0.8)],
    ...Modelage.antennes(0.0009, 0.0016, 0.0064, 0.0034, 0.00026, '#4e525a', { leve: 0.2, ouvre: 0.7 })
  ]),
  SPN * 9
);
const spVer = Forme.enNombre(Forme.assembler([[Forme.sphere(0.0036, 6, 5), '#ffffff', Forme.place(0, 0, 0, 0.8, 0.7, 1.5)]]), SPN * 9);
const spFourmi = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.0013, 5, 4), '#2a1a14', Forme.place(0, 0.0013, 0.0024, 0.95, 0.9, 1)],
    [Forme.sphere(0.0009, 5, 3), '#3a241c', Forme.place(0, 0.0013, 0.0004, 0.8, 0.9, 1.3)],
    [Forme.sphere(0.0018, 5, 4), '#2a1a14', Forme.place(0, 0.0014, -0.0023, 0.9, 0.85, 1.2)],
    [Forme.sphere(0.0017, 5, 4), '#fbf4e2', Forme.place(0, 0.0028, 0.0042, 0.8, 0.8, 1.3)],
    ...Modelage.pattes(3, { z0: 0.0009, dz: 0.0006, x: 0.0005, y: 0.0013, X: 0.0029, h: 0.0019, e: 0.55, r: 0.0002, c: '#2a1a14' })
  ]),
  SPN * 8
);
const spMille = Forme.enNombre(
  Forme.assembler([
    [Forme.sphere(0.0026, 6, 4), '#a8552a', Forme.place(0, 0.001, 0, 1, 0.5, 0.9)],
    ...Modelage.pattes(1, { z0: 0, dz: 0, x: 0.0016, y: 0.001, X: 0.0058, h: 0.0016, r: 0.0004, c: '#d08a4a' })
  ]),
  SPN * 12
);
const spCrapaud = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.sphere(0.014, 10, 7), '#8a7048', Forme.place(0, 0.006, 0, 1.1, 0.62, 1.2)],
    [Forme.sphere(0.0095, 9, 6), '#94794f', Forme.place(0, 0.008, 0.012, 1.15, 0.7, 0.8)],
    [Forme.sphere(0.0062, 7, 5), '#7c6440', Forme.place(0.013, 0.004, -0.006, 0.8, 0.6, 1.3)],
    [Forme.sphere(0.0062, 7, 5), '#7c6440', Forme.place(-0.013, 0.004, -0.006, 0.8, 0.6, 1.3)],
    /* il dort : les paupières sont baissées sur deux yeux ronds */
    ...[1, -1].flatMap(k => [
      [Forme.sphere(0.0031, 7, 5), '#a58a5c', Forme.place(k * 0.0064, 0.0135, 0.0135)],
      [Forme.sphere(0.0031, 7, 4), '#4a3a24', Forme.place(k * 0.0067, 0.0131, 0.0139, 1, 0.16, 1)],
      [Forme.sphere(0.0034, 6, 4), '#94794f', Forme.place(k * 0.0085, 0.0016, 0.015, 0.9, 0.45, 1.3, 0, k * 0.5)]
    ]),
    ...[
      [0.004, 0.0142, -0.002],
      [-0.005, 0.0138, 0.001],
      [0.001, 0.0143, -0.008],
      [-0.0075, 0.0118, -0.007],
      [0.0085, 0.0115, -0.004]
    ].map(p => [Forme.sphere(0.0016, 5, 3), '#6f5936', Forme.place(...p)])
  ]),
  SPN,
  0.0018
);
const spAll = [spPierre, spTerre, spClo, spVer, spFourmi, spMille, spCrapaud];
for (const m of [spTerre, spClo, spVer, spFourmi, spMille]) Z2M.push(m);
sousUnePierre.brancher();
