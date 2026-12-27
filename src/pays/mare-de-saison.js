/* ================= v392 : la mare de la savane =================
   Pendant les pluies, c'est un petit lac avec des nénuphars. Puis chaque jour sans pluie lui prend un peu de terrain, et l'on peut lire sur la vase, anneau après anneau, depuis combien de temps elle attend.
   À la fin il ne reste qu'une flaque où tous les poissons-chats se serrent. Les marabouts le savent. Ceux qui restent s'enterrent dans la boue, et dorment jusqu'aux pluies. */
class MareDeSaison extends Systeme {
  static TEINTES = { bord: '#d9c48e', clair: '#8fb79a', fond: '#4c8a86', vase: '#5d4530', sec: '#cfae78' };
  N = null;
  essai = 3;
  st = { prises: 0, retours: 0 };

  constructor() {
    super('MSA');
  }

  recommencer() {
    if (this.N) this.N.retirer();
    this.N = null;
    this.essai = 3;
    this.e = undefined;
  }

  peupler() {
    const c0 = savaneEtLagune.on && savaneEtLagune.G && (savaneEtLagune.G.c0 || savaneEtLagune.G.c);
    if (!c0) return;
    const g = hasardSeme(Math.abs(Math.floor(c0.x * 99991)) + 392),
      ok = q =>
        Planete.altitude(q) > NIVEAU_DES_TERRES + 0.004 &&
        !Planete.estMouille(q, 0.012) &&
        !(relief.on && Planete.estTropRaide(q)) &&
        !arbres.some(t => !t.dead && Sphere.distance(t.p, q) < 0.02);
    const c = NappeDeSaison.creux(c0, 0.26, 0.055, ok, g, 160);
    if (!c) return;
    this.N = new NappeDeSaison(c, 0.066, MareDeSaison.TEINTES);
    this.h = Sphere.capTire(c, g);
    this.P = Array.from({ length: MSN.poissons }, (_, i) => ({
      i,
      a: g() * TAU,
      f: 0.25 + 0.6 * g(),
      v: 0.6 + 0.5 * g(),
      ph: g() * 9,
      p: c.clone(),
      h: this.h.clone()
    }));
    this.L = Array.from({ length: MSN.nenuphars }, () => ({
      p: Sphere.decaler(c, 0.012 + 0.03 * g(), g() * TAU, new V3()),
      a: g() * TAU,
      s: 0.8 + 0.5 * g(),
      ph: g() * 9,
      f: g()
    }));
    this.M = [0, 1].map(i => ({
      i,
      a: 1 + i * 2.6,
      p: Sphere.decaler(c, 0.04, 1 + i * 2.6, new V3()),
      h: this.h.clone(),
      st: 'attend',
      t: 3 + i * 4,
      b: 0,
      v: 0
    }));
    this.R = Array.from({ length: 5 }, () => ({ t: -g() * 8, p: c.clone() }));
  }

  /* 1 : pleine, 0 : à sec */
  static but() {
    return adoucirEntre(0.62, -0.35, clSec('savane'));
  }

  vivre(dt) {
    if (relief.play) return;
    if (!this.N) {
      if (!this.monTour(dt)) return;
      this.essai = 6;
      return this.peupler();
    }
    const b = MareDeSaison.but();
    if (this.e === undefined) this.e = b;
    /* elle se remplit en quelques pluies, et se vide lentement */
    const e0 = this.e;
    this.e += (b - this.e) * Math.min(1, dt * (b > this.e ? 0.09 : 0.03) + (Planete.pleut(this.N.c) ? dt * 0.03 : 0));
    if (e0 < 0.3 && this.e >= 0.3) this.st.retours++;
    if (!Regard.estAutour(this.N.c, 0.45)) return;
    const r = this.rive();
    for (const o of this.P) {
      o.a += (dt * o.v * 0.007) / Math.max(0.006, r * o.f);
      Sphere.decaler(this.N.c, r * o.f * 0.85, o.a, _ms1);
      _ms2.copy(_ms1).sub(o.p).addScaledVector(o.p, -o.p.dot(_ms1));
      if (_ms2.lengthSq() > 1e-13) o.h.lerp(_ms2.normalize(), Math.min(1, dt * 6)).normalize();
      o.p.copy(_ms1);
    }
    for (const x of this.R)
      if ((x.t += dt) > 2.4) {
        x.t = -rnd(0.5, 7);
        x.p.copy(pick(this.P).p);
      }
    for (const m of this.M) this.marabout(m, dt, r);
  }

  /* jusqu'où va l'eau, dans la direction moyenne */
  rive() {
    if (this.nr === this.N.niveau) return this.rv;
    this.nr = this.N.niveau;
    let s = 0;
    for (let i = 0; i < 6; i++) {
      let r = 0.06;
      while (r > 0.006 && this.N.profondeur(Sphere.decaler(this.N.c, r, i * 1.047, _ms1)) < 0.003) r -= 0.004;
      s += r;
    }
    return (this.rv = s / 6);
  }

  /* le marabout attend au bord, avance d'un pas, plonge le bec, avale en levant la tête */
  marabout(m, dt, r) {
    m.t -= dt;
    m.v = 0;
    m.on = this.e < 0.75 && !Horloge.faitNuit(this.N.c);
    if (!m.on) return;
    const but = Sphere.decaler(this.N.c, r + 0.004, m.a, _ms1);
    _ms2.copy(but).addScaledVector(m.p, -m.p.dot(but));
    const d = _ms2.length();
    if (d > 0.0035) {
      m.h.lerp(_ms2.normalize(), Math.min(1, dt * 3)).normalize();
      m.p.addScaledVector(_ms2, Math.min(d, dt * 0.009)).normalize();
      m.v = 1;
      m.b = 0;
      return;
    }
    _ms2.copy(this.N.c).addScaledVector(m.p, -m.p.dot(this.N.c)).normalize();
    m.h.lerp(_ms2, Math.min(1, dt * 2)).normalize();
    if (m.t <= 0) {
      if (m.st === 'attend') {
        m.st = 'pique';
        m.t = 1.6;
        m.ok = Math.random() < 0.55 * (1 - this.e);
      } else if (m.st === 'pique') {
        m.st = m.ok ? 'avale' : 'attend';
        m.t = m.ok ? 2.2 : rnd(4, 9);
        if (m.ok) this.st.prises++;
      } else {
        m.st = 'attend';
        m.t = rnd(6, 13);
        if (Math.random() < 0.6) m.a += rnd(-0.8, 0.8);
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of msTous) m.count = 0;
    if (!this.N) return;
    if (relief.play) return (this.N.m.visible = false);
    const e = this.e || 0,
      c = this.N.c;
    this.N.regler(0.001 + 0.05 * e, 0, 1);
    if (!Regard.estAutour(c, 0.45) || Dessin.auLoin(20)) return;
    if (positionDeVue.d < 17) {
      const serre = 1 - e;
      for (const o of this.P) {
        const d = this.N.profondeur(o.p);
        if (d < 0.0025) continue;
        /* serrés dans la dernière flaque, ils ont le dos dehors */
        const bat = serre > 0.5 ? Math.max(0, Math.sin(now * 1.1 * o.v + o.ph * 3)) : 0;
        Dessin.repereEn(
          o.p,
          o.h,
          this.N.rayonEn(o.p) + (d < 0.016 ? 0.0005 + 0.003 * bat : -0.0035),
          1.1,
          0,
          0.25 * bat * Math.sin(now * 14 + o.ph),
          0.2 * Math.sin(now * 6 * o.v + o.ph)
        );
        Dessin.ajouter(msChat, _zM);
      }
      for (const x of this.R) {
        if (x.t < 0 || this.N.profondeur(x.p) < 0.003) continue;
        const k = x.t / 2.4;
        Dessin.repereEn(x.p, this.h, this.N.rayonEn(x.p) + 0.0058, 0.5 + 1.9 * k, 0, 0, 0, 1 - k);
        Dessin.ajouter(msRond, _zM);
      }
    }
    const kn = Sphere.adoucir(0.55, 0.9, e);
    if (kn > 0.04)
      for (const l of this.L) {
        if (this.N.profondeur(l.p) < 0.003) continue;
        Dessin.repereEn(l.p, this.h, this.N.rayonEn(l.p) + 0.0052, l.s * kn, 0.02 * Math.sin(now + l.ph), 0, l.a);
        Dessin.ajouter(msFeuille, _zM);
        if (l.f > 0.45 && Horloge.soleil(l.p) > 0) {
          _msM.copy(_zM);
          Dessin.ajouter(msFleur, Dessin.attacher(_msN, _msM, 0.004, 0.002, 0.003));
        }
      }
    for (const m of this.M) {
      if (!m.on) continue;
      const u = m.st === 'pique' ? Math.sin(clamp((1.6 - m.t) / 1.6, 0, 1) * Math.PI) : 0,
        a = m.st === 'avale' ? Math.sin(clamp((2.2 - m.t) / 2.2, 0, 1) * Math.PI) : 0;
      Dessin.repereEn(m.p, m.h, Planete.rayonDuSol(m.p) + 0.003, TAILLES.marabout);
      _msM.copy(_zM);
      const pas = m.v ? Math.sin(now * 5 + m.i) : 0;
      for (const s of [1, -1]) Dessin.ajouter(msPatte, Dessin.attacher(_msN, _msM, s * 0.0085, 0.056, -0.002, s * pas * 0.42));
      Dessin.ajouter(msCorps, Dessin.attacher(_msN, _msM, 0, 0.056, 0, 0.5 * u - 0.15 * a));
      _msO.copy(_msN);
      Dessin.ajouter(
        msTete,
        Dessin.attacher(
          _msN,
          _msO,
          0,
          0.026,
          0.017,
          1.0 * u - 0.75 * a + 0.05 * Math.sin(now * 0.7 + m.i * 2),
          m.st === 'attend' && !m.v ? 0.45 * Math.sin(Dessin.parPaliers(now * 0.3 + m.i) * 2) : 0
        )
      );
      if (m.st === 'avale' && m.t > 1.1) Dessin.ajouter(msChat, Dessin.attacher(_msO, _msN, 0, 0.012, 0.05, 1.2, 0, 0));
    }
  }

  encombrer(O, vc, cv) {
    if (this.N && this.e > 0.25 && this.N.c.dot(vc) > cv) O.push({ p: this.N.c, r: 0.02 + 0.03 * this.e, k: 'c', o: this.N });
  }

  raconter(L) {
    if (!this.N || !Regard.estAutour(this.N.c, 0.3)) return;
    const e = this.e;
    L.push({
      k: 'lieu',
      p: this.N.c,
      o: this.N,
      t:
        e > 0.7
          ? 'La mare est pleine. Les nénuphars ont l’air d’avoir toujours été là'
          : e > 0.35
            ? 'Chaque anneau sur la vase, quelques jours sans pluie'
            : e > 0.08
              ? 'La dernière flaque. Tous les poissons-chats y sont'
              : 'La mare est vide. Sous la boue, les poissons-chats dorment en attendant'
    });
    for (const m of this.M)
      if (m.on)
        L.push({
          k: 'lieu',
          p: m.p,
          o: m,
          t: m.st === 'avale' ? 'Le marabout avale, la tête en l’air' : 'Le marabout, debout au bord, comme un vieux monsieur en habit'
        });
  }
}
const mareDeSaison = new MareDeSaison();
const MSN = SUR_TELEPHONE ? { poissons: 8, nenuphars: 9 } : { poissons: 13, nenuphars: 15 };
const _ms1 = new V3(),
  _ms2 = new V3(),
  _msM = new THREE.Matrix4(),
  _msN = new THREE.Matrix4(),
  _msO = new THREE.Matrix4();
const msChat = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0052, 8, 5), '#5a5148', Forme.place(0, 0, 0.007, 1.15, 0.65, 1.1)],
      [Forme.sphere(0.0044, 7, 5), '#665c50', Forme.place(0, 0, -0.002, 0.8, 0.8, 2)],
      [Forme.sphere(0.004, 6, 4), '#4a4238', Forme.place(0, 0, -0.0125, 0.25, 0.95, 1.1)],
      ...[1, -1].flatMap(k => [
        [Forme.cylindre(0.0003, 0.0005, 0.0085, 3), '#3a342c', Forme.place(k * 0.0062, -0.0004, 0.0125, 1, 1, 1, 1.2, 0, -k * 0.9)],
        [Forme.sphere(0.0008, 4, 3), '#141210', Forme.place(k * 0.0038, 0.0022, 0.0096)]
      ])
    ]),
    MSN.poissons + 2
  ),
  msRond = Forme.enNombre(
    Forme.assembler([[new THREE.TorusGeometry(0.0062, 0.0005, 3, 16), '#eef8f2', Forme.place(0, 0, 0, 1, 1, 1, Math.PI / 2)]]),
    5
  ),
  msFeuille = Forme.enNombre(
    Forme.assembler([
      [new THREE.CylinderGeometry(0.0092, 0.0088, 0.0014, 13, 1, false, 0.25, TAU - 0.5), '#5da04e', Forme.place(0, 0, 0)],
      [new THREE.CylinderGeometry(0.0062, 0.0062, 0.0004, 11, 1, false, 0.25, TAU - 0.5), '#79b961', Forme.place(0, 0.0009, 0)]
    ]),
    MSN.nenuphars
  ),
  msFleur = Forme.enNombre(
    Forme.assembler([
      ...Array.from({ length: 12 }, (_, i) => {
        const a = i * 0.785 + (i > 7 ? 0.4 : 0),
          e = i > 7 ? 1.05 : 0.5,
          r = i > 7 ? 0.0018 : 0.0034;
        return [
          Forme.sphere(0.0031, 6, 4),
          i > 7 ? '#ffffff' : '#f6d3ea',
          Forme.place(Math.cos(a) * r, 0.0028, Math.sin(a) * r, 1.25, 0.3, 0.6, 0, -a, e)
        ];
      }),
      [Forme.sphere(0.0014, 5, 4), '#ffd24a', Forme.place(0, 0.0042, 0)]
    ]),
    MSN.nenuphars
  ),
  msPatte = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0.004, 0), Forme.point(0, -0.027, -0.0025), 0.0024, 0.0013, '#cfc8c0'),
      Forme.branche(Forme.point(0, -0.027, -0.0025), Forme.point(0, -0.055, 0.001), 0.0014, 0.0011, '#bdb5ac'),
      ...[-0.5, 0, 0.5].map(a =>
        Forme.branche(
          Forme.point(0, -0.0545, 0.001),
          Forme.point(Math.sin(a) * 0.009, -0.0555, 0.001 + Math.cos(a) * 0.009),
          0.0011,
          0.0006,
          '#a89f96'
        )
      )
    ]),
    4
  ),
  msCorps = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0165, 10, 8), '#f1ede4', Forme.place(0, 0.004, 0.002, 0.92, 1.05, 1.15)],
      [Forme.sphere(0.0175, 10, 8), '#4a5560', Forme.place(0, 0.009, -0.007, 1, 0.95, 1.4, 0.3)],
      [Forme.boite(0.013, 0.004, 0.018), '#38424c', Forme.place(0, -0.001, -0.032, 1, 1, 1, 0.45)],
      [Forme.sphere(0.0078, 8, 6), '#fbf8f0', Forme.place(0, 0.0235, 0.0125, 1.5, 0.75, 1.05)],
      ...[1, -1].map(k => [Forme.sphere(0.012, 8, 5), '#3f4a55', Forme.place(k * 0.0145, 0.007, -0.008, 0.35, 0.95, 1.75, 0.35)])
    ]),
    2,
    0.003
  ),
  msTete = Forme.enNombreAvecContour(
    Forme.assembler([
      Carrures.tube(
        [
          [new V3(0, -0.004, -0.004), 0.0055, '#e0a48e'],
          [new V3(0, 0.009, 0.001), 0.0043, '#e2a08a'],
          [new V3(0, 0.0195, 0.0055), 0.0041, '#dc9682']
        ],
        8,
        3
      ),
      [Forme.sphere(0.0058, 8, 6), '#dd9884', Forme.place(0, 0.022, 0.0075, 0.92, 0.95, 1.1)],
      [Forme.cone(0.0044, 0.034, 6), '#d8cbb0', Forme.place(0, 0.0185, 0.028, 0.75, 1, 1, Math.PI / 2 + 0.16)],
      [Forme.sphere(0.0042, 7, 5), '#e8a290', Forme.place(0, 0.0035, 0.0072, 0.85, 1.5, 0.85, -0.2)],
      ...[1, -1].map(k => [Forme.sphere(0.0011, 5, 4), '#1a1412', Forme.place(k * 0.0046, 0.0236, 0.0098)]),
      ...Array.from({ length: 6 }, (_, i) => [
        Forme.cone(0.0004, 0.004, 3),
        '#5a5048',
        Forme.place((i % 3) * 0.002 - 0.002, 0.0282, 0.006 - 0.003 * (i > 2 ? 1 : 0))
      ])
    ]),
    2,
    0.0025
  );
const msTous = [msChat, msRond, msFeuille, msFleur, msPatte, msCorps, msTete];
Z2M.push(msChat, msRond, msFeuille, msFleur, msPatte);
mareDeSaison.brancher();
