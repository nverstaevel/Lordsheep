/* ================= v344 : chacun sa fleur =================
   Les bourdons sont dehors avant tout le monde ; ils aiment les bleuets et les coquelicots, se posent lourdement, et la tige plie. Les syrphes, immobiles en l'air, préfèrent les fleurs ouvertes du plein midi.
   Chaque papillon a sa couleur, et sa fleur. Celui qui s'approche d'une corolle déjà visitée le sent, hésite, et repart sans se poser. */
class ChacunSaFleur extends Systeme {
  L = [];
  t = 0;
  st = { visites: 0, refus: 0, papillons: 0 };
  /* le goût de chacun, dans l'ordre des fleurs : pâquerette, bouton d'or, coquelicot, bleuet, primevère, aster */
  static GOUTS = {
    bourdon: [0.1, 0.2, 0.9, 1, 0.6, 0.7],
    roux: [0, 0.1, 0.3, 1, 1, 0.9],
    syrphe: [1, 1, 0.2, 0, 0.2, 0.6]
  };
  /* le papillon et sa fleur, par la couleur de ses ailes */
  static PAPILLONS = { '#ffd23f': [1, 0], '#ffffff': [0, 4], '#ff9a3c': [2, 1], '#7ab8ff': [3, 5], '#ff9ad0': [4, 2], '#b98cff': [5, 3] };

  constructor() {
    super('CSF');
  }

  recommencer() {
    this.L = [];
    this.t = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  /* une corolle vidée le reste un moment ; ceux qui passent le sentent */
  static fraiche(f) {
    return f.vis !== undefined && f.vis > heureDuMonde - 6;
  }

  prendre(f) {
    f.vis = heureDuMonde;
    this.st.visites++;
  }

  choisir(p, r, gout, sauf) {
    let b = null,
      m = 0;
    const cr = Math.cos(r);
    for (const f of reveries.fl) {
      if (f.b < 0.6 || f.o < 0.5 || f === sauf || f.pris) continue;
      const d = f.p.dot(p);
      if (d < cr) continue;
      const n = (gout[f.sp] + 0.03) * (1 - (0.7 * Math.acos(Math.min(1, d))) / r) * (0.7 + 0.3 * Math.random());
      if (n > m) {
        m = n;
        b = f;
      }
    }
    return b;
  }

  /* pour les papillons : leur fleur d'abord, l'autre faute de mieux */
  duPapillon(b) {
    const P = ChacunSaFleur.PAPILLONS[b.c];
    if (!P) return reveries.plusProche(b.p, 0.08, 1);
    const g = [0, 0, 0, 0, 0, 0];
    g[P[0]] = 1;
    g[P[1]] = 0.25;
    const f = this.choisir(b.p, 0.14, g, b.fl);
    if (f && g[f.sp] > 0) this.st.papillons++;
    return f;
  }

  dehors(k, p) {
    const el = p.dot(directionDuSoleil);
    if (ecosysteme.si === 3 || ecosysteme.snow > 0.2) return false;
    /* le bourdon a un manteau : l'aube et la bruine ne l'arrêtent pas */
    return k === 'syrphe' ? el > 0.3 && !Planete.pleut(p) : el > -0.02 && !(Planete.pleut(p) && leVent > 1);
  }

  vivre(dt) {
    if (relief.play || positionDeVue.d > 19) {
      if (this.L.length) this.liberer();
      return;
    }
    const vc = contemplation.vc;
    if ((this.t -= dt) <= 0) {
      this.t = 1.1;
      if (this.L.length < CSFN) {
        const k = Math.random() < 0.6 ? (Math.random() < 0.6 ? 'bourdon' : 'roux') : 'syrphe',
          f = this.dehors(k, vc) && this.choisir(vc, 0.16, ChacunSaFleur.GOUTS[k]);
        if (f) {
          const p = Sphere.decaler(f.p, 0.09, rnd(0, TAU), new V3());
          this.L.push({ k, p, h: Sphere.capAuHasard(p), y: 0.5, f, et: 'va', t: 0, ph: rnd(0, 9), k0: 0, n: 0 });
          f.pris = 1;
        }
      }
    }
    for (const b of this.L) this.voler(b, dt, vc);
    if (this.L.some(b => b.fin)) this.L = this.L.filter(b => !b.fin);
  }

  liberer() {
    for (const b of this.L) if (b.f) b.f.pris = b.f.pli = 0;
    this.L = [];
  }

  quitter(b) {
    if (b.f) {
      b.f.pris = 0;
      b.der = b.f;
    }
    b.f = null;
  }

  voler(b, dt, vc) {
    b.t += dt;
    const dehors = this.dehors(b.k, b.p) && b.p.dot(vc) > Math.cos(0.3) && b.n < 14;
    if (!dehors || b.et === 'part') {
      if (b.et !== 'part') {
        this.quitter(b);
        b.et = 'part';
        b.t = 0;
      }
      Animal.faireAvancer(b, 0.04, dt);
      b.y += dt * 0.3;
      b.k0 = Math.max(0, b.k0 - dt * 0.6);
      if (b.k0 <= 0 || b.t > 6) b.fin = 1;
      return;
    }
    b.k0 = Math.min(1, b.k0 + dt);
    if (!b.f) {
      b.f = this.choisir(b.p, 0.13, ChacunSaFleur.GOUTS[b.k], b.der);
      if (!b.f) {
        b.n = 99;
        return;
      }
      b.f.pris = 1;
      b.et = 'va';
      b.t = 0;
    }
    const f = b.f,
      top = flTop(f),
      d = Sphere.distance(b.p, f.p);
    if (f.b < 0.4) return this.quitter(b);
    if (b.et === 'va') {
      _csA.copy(f.p).sub(b.p).addScaledVector(b.p, -b.p.dot(_csA));
      /* le bourdon zigzague, le syrphe file droit et s'arrête net */
      if (b.k !== 'syrphe' && d > 0.012) _csA.addScaledVector(_csB.crossVectors(b.p, _csA), 0.6 * Math.sin(b.t * 5 + b.ph));
      if (_csA.lengthSq() > 1e-12) {
        _csA.normalize();
        b.h
          .lerp(_csA, Math.min(1, dt * 8))
          .addScaledVector(b.p, -b.p.dot(b.h))
          .normalize();
        b.p.addScaledVector(_csA, Math.min(d, (b.k === 'syrphe' ? 0.06 : 0.03) * dt)).normalize();
      }
      b.y += (top + (d > 0.02 ? 0.1 : 0.05) - b.y) * Math.min(1, dt * 4);
      if (d < 0.0025) {
        b.et = 'sent';
        b.t = 0;
      }
    } else if (b.et === 'sent') {
      /* le nez au-dessus, sans toucher */
      b.y += (top + 0.035 - b.y) * Math.min(1, dt * 6);
      if (b.t > (b.k === 'syrphe' ? 2.4 : 0.7)) {
        if (ChacunSaFleur.fraiche(f)) {
          this.st.refus++;
          this.quitter(b);
        } else {
          b.et = 'boit';
          b.d = rnd(2.5, 5.5);
        }
        b.t = 0;
      }
    } else {
      b.p.lerp(f.p, Math.min(1, dt * 5)).normalize();
      f.pli = Math.min(1, (f.pli || 0) + dt * 4);
      const pli = (b.k === 'syrphe' ? 0.08 : b.k === 'roux' ? 0.24 : 0.36) * f.pli;
      f.plie = pli + 0.03 * Math.sin(b.t * 9);
      b.y += (top * (1 - 0.35 * pli) + 0.004 - b.y) * Math.min(1, dt * 9);
      Animal.faireTourner(b, dt * 0.9 * Math.sin(b.t * 1.7 + b.ph));
      if (b.t > b.d) {
        f.pli = 0;
        this.prendre(f);
        b.n++;
        if (b.k !== 'syrphe' && positionDeVue.d < 15) lancerGerbe(0, f.p, ['#ffe27a'], 1, 0.1, 0.2, 0.5, 0.008, 0.4);
        this.quitter(b);
        b.t = 0;
      }
    }
  }

  /* la tige se relève en tremblant */
  static plier(f, rdt) {
    if (!f.plie) return 0;
    if (!f.pli) {
      f.plt = (f.plt || 0) + rdt;
      const x = f.plie * Math.exp(-f.plt * 2.6) * Math.cos(f.plt * 11);
      if (f.plt > 1.8) f.plie = f.plt = 0;
      return x;
    }
    f.plt = 0;
    return f.plie;
  }

  dessiner(rdt, now) {
    csCorps.count = csRoux.count = csSyr.count = csAile.count = 0;
    if (relief.play) return;
    for (const b of this.L) {
      const pose = b.et === 'boit',
        m = b.k === 'bourdon' ? csCorps : b.k === 'roux' ? csRoux : csSyr;
      Dessin.repereEn(
        b.p,
        Dessin.tourDeFace(b.p, b.h),
        Planete.rayonDuSol(b.p) + b.y + (pose || b.k === 'syrphe' ? 0 : 0.006 * Math.sin(now * 5 + b.ph)),
        1.05 * b.k0 || 1e-4,
        pose ? 0.35 : b.et === 'sent' ? 0.12 : -0.05,
        pose ? 0 : 0.12 * Math.sin(now * 3 + b.ph)
      );
      if (Dessin.ajouter(m, _zM) < 0) continue;
      const bat = pose ? 0.5 + 0.1 * Math.sin(now * 3) : Math.sin(now * 75 + b.ph) * 0.8;
      for (const s of [1, -1]) {
        Dessin.attacher(_csM, _zM, 0, 0.009, 0.002, pose ? -0.3 : 0, pose ? s * 0.9 : 0, s * bat);
        if (s < 0) _csM.multiply(_csG);
        Dessin.ajouter(csAile, _csM);
      }
    }
    for (const m of [csCorps, csRoux, csSyr, csAile]) m.instanceMatrix.needsUpdate = true;
  }

  raconter(L) {
    for (const b of this.L)
      if (b.k0 > 0.5)
        L.push({
          k: b.k === 'syrphe' ? 'syrphe' : 'bourdon',
          p: b.p,
          o: b,
          t:
            b.k === 'syrphe'
              ? b.et === 'boit'
                ? 'Un syrphe : le costume d’une guêpe, le cœur d’une mouche'
                : 'Un syrphe tient en l’air, comme cousu là'
              : b.et === 'boit'
                ? `Un bourdon pèse sur ${b.f ? jdUne(FLS[b.f.sp].n) : 'sa fleur'}`
                : b.et === 'sent'
                  ? 'Il sent si quelqu’un est déjà passé'
                  : 'Un bourdon, levé avant les abeilles'
        });
  }
}
const jdUne = n => (/^(pâquerette|primevère)/.test(n) ? 'une ' : 'un ') + n;
const CSFN = SUR_TELEPHONE ? 7 : 11;
const _csA = new V3(),
  _csB = new V3(),
  _csM = new THREE.Matrix4(),
  _csG = new THREE.Matrix4().makeScale(-1, 1, 1);
const chacunSaFleur = new ChacunSaFleur();
const csGros = (poil, bande, cul) =>
  Forme.assembler([
    [Forme.sphere(0.0125, 9, 7), '#241b17', Forme.place(0, 0, -0.007, 1, 0.95, 1.25)],
    [Forme.sphere(0.0127, 9, 6), bande, Forme.place(0, 0, -0.008, 1.01, 0.96, 0.32)],
    [Forme.sphere(0.0098, 8, 6), cul, Forme.place(0, -0.0005, -0.0155, 0.95, 0.9, 0.85)],
    [Forme.sphere(0.0108, 8, 6), poil, Forme.place(0, 0.002, 0.007, 1, 0.95, 0.9)],
    [Forme.sphere(0.0066, 7, 5), '#241b17', Forme.place(0, -0.001, 0.017)],
    [Forme.cylindre(0.0006, 0.0006, 0.009, 4), '#241b17', Forme.place(0.003, 0.005, 0.022, 1, 1, 1, 1, 0.4, 0)],
    [Forme.cylindre(0.0006, 0.0006, 0.009, 4), '#241b17', Forme.place(-0.003, 0.005, 0.022, 1, 1, 1, 1, -0.4, 0)]
  ]);
const csCorps = Forme.enNombreAvecContour(csGros('#f2b92c', '#f2b92c', '#f6efe2'), CSFN, 0.0011),
  csRoux = Forme.enNombreAvecContour(csGros('#c8702c', '#8f5a34', '#b8622a'), CSFN, 0.0011),
  csSyr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0068, 9, 6), '#f5c730', Forme.place(0, 0, -0.008, 0.9, 0.62, 1.7)],
      ...[-0.004, -0.009, -0.014].map((z, i) => [
        Forme.sphere(0.0068, 9, 5),
        '#2b2118',
        Forme.place(0, 0, z, 0.93 - 0.11 * Math.abs(i - 0.8), 0.665 - 0.085 * Math.abs(i - 0.8), 0.17)
      ]),
      [Forme.sphere(0.0058, 8, 6), '#6b5a2e', Forme.place(0, 0.001, 0.005)],
      [Forme.sphere(0.0038, 6, 4), '#e8c25a', Forme.place(0, 0.0008, 0.0125, 1, 0.95, 0.9)],
      ...[1, -1].map(k => [Forme.sphere(0.0044, 7, 5), '#8a2f22', Forme.place(k * 0.0031, 0.0018, 0.0115, 0.85, 1, 0.85)]),
      ...Modelage.pattes(3, {
        z0: 0.008,
        dz: 0.003,
        x: 0.003,
        y: -0.003,
        X: 0.009,
        h: -0.0035,
        e: 0.4,
        sol: -0.0085,
        r: 0.0005,
        c: '#2b2118'
      }),
      ...Modelage.antennes(0.0008, 0.0035, 0.0145, 0.0035, 0.0004, '#2b2118')
    ]),
    CSFN,
    0.0008
  ),
  csAile = Forme.enNombre(
    Forme.assembler([[Forme.sphere(0.009, 7, 4), '#ffffff', Forme.place(0.0115, 0, -0.003, 1.25, 0.05, 0.62, 0, 0.3, 0)]]),
    CSFN * 2,
    Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false })
  );
Z2M.push(csAile);
chacunSaFleur.brancher();
