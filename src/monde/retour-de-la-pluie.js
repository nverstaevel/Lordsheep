/* ================= v365 : la soif, et la première pluie =================
   Dans la savane et le bush, la terre compte les jours secs : elle pâlit, puis se fend. Un soir, de grosses gouttes tombent, chacune soulève sa petite couronne de poussière et laisse un rond sombre.
   Alors tout ce qui attendait dessous se lève : les termites ailés montent en fumée, la grenouille fouisseuse sort de son année de sommeil, et une herbe si fine qu'on dirait un duvet verdit la plaine. */
const RPL = SUR_TELEPHONE ? { g: 26, h: 90, t: 26 } : { g: 46, h: 200, t: 54 };
class RetourDeLaPluie extends Systeme {
  st = { retours: 0, soifs: 0 };
  soif = { savane: 0, bush: 0 };
  R = null;
  ct = 0;

  constructor() {
    super('RPL');
  }

  recommencer() {
    this.st = { retours: 0, soifs: 0 };
    this.soif = { savane: 0, bush: 0 };
    this.R = null;
    this.ct = 0;
    for (const m of rplAll) m.count = 0;
  }

  vivre(dt) {
    if (relief.play) return;
    if (this.R) this.vivreRetour(dt);
    if ((this.ct -= dt) > 0) return;
    const d = 2 - this.ct,
      vc = contemplation.vc,
      k = climatEn(vc);
    this.ct = 2;
    for (const z in this.soif) {
      const s = clSec(z),
        s0 = this.soif[z];
      this.soif[z] = clamp(s0 + (s > 0.15 ? (d / 70) * s : -d / 200), 0, 1);
      if (s0 < 0.5 && this.soif[z] >= 0.5) this.st.soifs++;
    }
    if (!(k in this.soif)) return;
    const soif = this.soif[k],
      sec = !Planete.pleut(vc);
    /* la terre se fend, plaque après plaque, d'abord dans les creux */
    if (sec && soif > 0.35 && positionDeVue.d < 20) {
      let q = null;
      for (let i = 0; i < 5; i++) {
        const p = Sphere.autourDe(vc, 0.16, q => this.convient(q), 4);
        if (p && (!q || Planete.altitude(p) < Planete.altitude(q))) q = p;
      }
      if (q) tracesDesSaisons.marquer(q, rnd(0.012, 0.028), TRA.boue, 0.75 * soif);
    }
    if (!sec && soif > 0.4 && !this.R) this.ouvrir(vc, k);
  }

  convient(q) {
    return climatEn(q) in this.soif && Planete.altitude(q) > NIVEAU_DES_TERRES + 0.003 && !(relief.on && Planete.estTropRaide(q));
  }

  ouvrir(vc, k) {
    const L = [],
      semer = (n, r) => {
        const O = [];
        for (let i = 0; i < n; i++) {
          const q = Sphere.autourDe(vc, r, q => this.convient(q), 5);
          if (q) O.push(q);
        }
        return O;
      };
    this.soif[k] = 0;
    this.st.retours++;
    const T = semer(3, 0.05);
    for (const n of T)
      for (let i = 0; i < RPL.t / 3; i++)
        L.push({ n, t: -rnd(26, 70), a: rnd(0, TAU), r: rnd(0.004, 0.02), v: rnd(0.05, 0.085), ph: rnd(0, 9), l: rnd(11, 18) });
    this.R = {
      k,
      t: 0,
      p: vc.clone(),
      G: semer(RPL.g, 0.075).map(p => ({ p, t: -rnd(0, 9), s: rnd(0.7, 1.3), l: rnd(2.4, 6) })),
      H: semer(RPL.h, 0.095).map(p => ({ p, h: Sphere.capAuHasard(p), t: rnd(16, 45), s: rnd(0.7, 1.35), c: Math.random() })),
      T: L,
      F: semer(3, 0.04).map(p => ({ p, h: Sphere.capAuHasard(p), t: -rnd(20, 34), hop: 0, cd: rnd(6, 14), ph: rnd(0, 9) }))
    };
  }

  vivreRetour(dt) {
    const R = this.R;
    R.t += dt;
    for (const g of R.G) {
      g.t += dt;
      /* tant que la terre a soif, les gouttes la marquent ; ensuite tout est sombre */
      if (g.t > g.l && R.t < 24) {
        g.t = 0;
        const q = Sphere.autourDe(R.p, 0.075, q => this.convient(q), 3);
        if (q) g.p = q;
      }
    }
    for (const o of R.T) o.t += dt;
    for (const f of R.F) {
      f.t += dt;
      if (f.t < 5 || f.t > 100) continue;
      if (f.hop > 0) {
        f.hop = Math.max(0, f.hop - dt * 2.6);
        const q = _rp1
          .copy(f.p)
          .addScaledVector(f.h, dt * 0.012)
          .normalize();
        if (this.convient(q)) f.p.copy(q);
        else f.h.negate();
        f.h.addScaledVector(f.p, -f.h.dot(f.p)).normalize();
      } else if ((f.cd -= dt) <= 0) {
        f.cd = rnd(4, 13);
        f.hop = 1;
        f.h.applyAxisAngle(f.p, rnd(-0.9, 0.9)).normalize();
        if (Math.random() < 0.5) Sons.voix('frog', f.p, '', 0.35);
      }
    }
    if (R.t > 190 || R.p.dot(contemplation.vc) < 0.9) this.R = null;
  }

  dessiner(rdt, now) {
    for (const m of rplAll) m.count = 0;
    const R = this.R;
    if (!R || relief.play || Dessin.auLoin(17)) return;
    const age = clamp((190 - R.t) / 30, 0, 1);
    for (const g of R.G) {
      if (g.t < 0 || g.t > g.l) continue;
      const u = clamp(g.t / 0.55, 0, 1),
        h = Dessin.tourDeFace(g.p, UP);
      if (u < 1) {
        Dessin.repereEn(g.p, h, Planete.rayonDuSol(g.p) + 0.002 + 0.02 * Math.sin(Math.PI * u) * g.s, g.s * (0.35 + 0.9 * u));
        _zM.scale(_zS.set(1, Math.max(0.05, 1 - u), 1));
        Dessin.ajouter(rplC, _zM);
      }
      Dessin.repereEn(g.p, h, Planete.rayonDuSol(g.p) + 0.007, g.s * Math.min(1, g.t * 5) * clamp((g.l - g.t) * 2, 0, 1));
      Dessin.ajouter(rplR, _zM);
    }
    for (const o of R.H) {
      const k = Sphere.adoucir(o.t, o.t + 40, R.t) * age;
      if (k < 0.03) continue;
      Dessin.repereEn(o.p, o.h, Planete.rayonDuSol(o.p) - 0.002, o.s, 0.1 * leVent * Math.sin(now * 1.7 + o.c * 40), 0, 0, k);
      Dessin.ajouter(rplH, _zM, _rpC.set('#7fcf4a').lerp(_rpD.set('#b9e36a'), o.c));
    }
    /* les termites : une fumée qui monte en tournant, puis se disperse */
    for (const o of R.T) {
      if (o.t < 0 || o.t > o.l) continue;
      const u = o.t / o.l,
        a = o.a + now * 1.3 + 3 * u;
      Sphere.decaler(o.n, o.r * (0.3 + 2 * u) + 0.002 * Math.sin(now * 3 + o.ph), a, _rp1);
      _rp2.crossVectors(_rp1, o.n).normalize();
      if (_rp2.lengthSq() < 0.5) continue;
      Dessin.repereEn(
        _rp1,
        _rp2,
        Planete.rayonDuSol(o.n) + 0.01 + o.v * o.t + 0.012 * Math.sin(now * 5 + o.ph),
        Math.min(1, o.t * 2, (o.l - o.t) * 0.8) * 1.9,
        -0.5
      );
      _rpM.copy(_zM);
      Dessin.ajouter(rplT, _rpM);
      for (const s of [1, -1]) {
        Dessin.attacher(_rpN, _rpM, 0, 0.003, 0, 0, s > 0 ? 0 : Math.PI, 0.5 + 0.7 * Math.sin(now * 38 + o.ph));
        Dessin.ajouter(rplA, _rpN);
      }
    }
    for (const f of R.F) {
      if (f.t < 0 || f.t > 112) continue;
      const s = Sphere.adoucir(0, 5, f.t) * (1 - Sphere.adoucir(102, 111, f.t)),
        chant = f.hop <= 0 && Math.sin(now * 0.5 + f.ph) > 0.2 ? Math.max(0, Math.sin(now * 6 + f.ph)) : 0;
      Dessin.repereEn(
        f.p,
        f.h,
        Planete.rayonDuSol(f.p) - 0.036 * (1 - s) + 0.035 * Math.sin(Math.PI * f.hop),
        1.15,
        -0.25 * Math.sin(Math.PI * f.hop * 2) - (s < 1 ? 0.5 * (1 - s) : 0),
        s < 1 ? 0.12 * Math.sin(now * 9) : 0
      );
      _rpM.copy(_zM);
      Dessin.ajouter(rplG, _rpM);
      if (chant > 0.05) {
        Dessin.attacher(_rpN, _rpM, 0, 0.011, 0.02, 0, 0, 0);
        _rpN.scale(_zS.setScalar(0.4 + 0.8 * chant));
        Dessin.ajouter(rplS, _rpN);
      }
    }
    for (const m of rplAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    const R = this.R;
    if (!R || positionDeVue.d > 15) return;
    const f = R.F.find(f => f.t > 6 && f.t < 100);
    if (f) L.push({ k: 'lieu', p: f.p, o: f, t: 'La grenouille dormait sous la terre. La pluie a frappé à sa porte' });
    const o = R.T.find(o => o.t > 1 && o.t < 5);
    if (o) L.push({ k: 'lieu', p: o.n, o, t: 'Les termites ailés attendaient ce jour. Ils partent tous ensemble' });
  }
}
const retourDeLaPluie = new RetourDeLaPluie();
const _rp1 = new V3(),
  _rp2 = new V3(),
  _rpM = new THREE.Matrix4(),
  _rpN = new THREE.Matrix4(),
  _rpC = new THREE.Color(),
  _rpD = new THREE.Color();
/* la couronne de poussière */
const rplC = Forme.enNombre(
    (() => {
      const L = [];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU;
        L.push([
          Forme.sphere(0.006, 5, 4),
          i % 2 ? '#e3c79a' : '#d3b183',
          Forme.placeSimple(Math.sin(a) * 0.022, 0.006, Math.cos(a) * 0.022)
        ]);
      }
      return Forme.assembler(L);
    })(),
    RPL.g,
    Forme.matiereBD({ vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false })
  ),
  /* le rond sombre d'une goutte */
  rplR = Forme.enNombre(
    (() => {
      const g = new THREE.CircleGeometry(0.024, 11);
      g.rotateX(-Math.PI / 2);
      return g;
    })(),
    RPL.g,
    new THREE.MeshBasicMaterial({
      color: '#4a2f1c',
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    })
  ),
  /* le duvet d'herbe : cinq brins */
  rplH = Forme.enNombre(
    (() => {
      const P = [],
        K = [];
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          x = 0.017 * Math.sin(a) * (0.3 + i * 0.09),
          z = 0.017 * Math.cos(a) * (0.3 + i * 0.09),
          h = 0.034 + 0.014 * (i % 3);
        P.push(x - 0.003, 0, z, x + 0.003, 0, z, x * 1.6, h, z * 1.6);
        for (const v of [0.62, 0.62, 1.05]) K.push(v, v, v);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3));
      g.computeVertexNormals();
      return g;
    })(),
    RPL.h,
    Forme.matiereBD({ vertexColors: true, side: THREE.DoubleSide })
  ),
  rplT = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.5, 6, 5), '#6b3f1f', Forme.placeSimple(0, 0, -0.003, 0.0045, 0.0045, 0.013)],
      [Forme.sphere(0.5, 6, 5), '#3f2412', Forme.placeSimple(0, 0.0005, 0.005, 0.004, 0.004, 0.005)]
    ]),
    RPL.t + 6,
    Forme.matiereBD({ vertexColors: true })
  ),
  rplA = Forme.enNombre(
    (() => {
      const g = new THREE.CircleGeometry(0.5, 7);
      g.rotateX(-Math.PI / 2);
      g.scale(0.018, 1, 0.007);
      g.translate(0.009, 0, -0.002);
      return g;
    })(),
    (RPL.t + 6) * 2,
    new THREE.MeshBasicMaterial({ color: '#fff4dc', transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide })
  ),
  /* la grenouille fouisseuse : une boule de caramel sur quatre pattes courtes */
  rplG = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.5, 12, 9), '#b98a4e', Forme.place(0, 0.017, -0.002, 0.044, 0.032, 0.046, 0, 0, 0)],
      [Forme.sphere(0.5, 10, 8), '#e9d7a8', Forme.place(0, 0.011, 0.002, 0.038, 0.02, 0.04, 0, 0, 0)],
      [Forme.sphere(0.5, 9, 7), '#c79a5c', Forme.place(0, 0.022, 0.019, 0.032, 0.02, 0.022, 0, 0, 0)],
      [Forme.sphere(0.5, 7, 5), '#8d6433', Forme.place(0.008, 0.03, -0.006, 0.012, 0.007, 0.014, 0, 0, 0.3)],
      [Forme.sphere(0.5, 7, 5), '#8d6433', Forme.place(-0.009, 0.031, 0.002, 0.01, 0.006, 0.012, 0, 0, -0.3)],
      ...[1, -1].flatMap(s => [
        [Forme.sphere(0.5, 7, 6), '#d9ae6b', Forme.place(s * 0.011, 0.032, 0.018, 0.011, 0.011, 0.011, 0, 0, 0)],
        [Forme.sphere(0.5, 6, 5), '#141414', Forme.place(s * 0.013, 0.033, 0.0215, 0.006, 0.007, 0.006, 0, 0, 0)],
        [Forme.sphere(0.5, 8, 6), '#a87a42', Forme.place(s * 0.021, 0.01, -0.011, 0.014, 0.014, 0.026, 0, s * 0.5, 0)],
        [Forme.sphere(0.5, 6, 5), '#a87a42', Forme.place(s * 0.024, 0.003, 0.002, 0.012, 0.005, 0.016, 0, s * 0.4, 0)],
        [Forme.sphere(0.5, 6, 5), '#c79a5c', Forme.place(s * 0.017, 0.007, 0.017, 0.008, 0.015, 0.009, 0, 0, s * 0.35)],
        [Forme.sphere(0.5, 6, 5), '#c79a5c', Forme.place(s * 0.02, 0.0025, 0.021, 0.012, 0.004, 0.012, 0, 0, 0)]
      ])
    ]),
    4,
    0.0026
  ),
  rplS = Forme.enNombre(Forme.sphere(0.012, 9, 7), 4, Forme.matiereBD({ color: '#f3e6c2', transparent: true, opacity: 0.85 })),
  rplAll = [rplC, rplR, rplH, rplT, rplA, rplG, rplS];
Z2M.push(rplC, rplR, rplH, rplT, rplA, rplS);
rplR.renderOrder = 1;
retourDeLaPluie.brancher();
