/* ================= v357 : les herbiers et leurs nurseries =================
   L'herbe de la mer est une crèche. Au printemps, des alevins minuscules y arrivent ; ils grandissent entre les brins et s'en vont au large à l'automne, presque adultes.
   Quand un chasseur passe, toute la bande plonge dans l'herbe et ne bouge plus. Les syngnathes se tiennent debout, comme des brins ; la seiche change de robe pour chaque fond. */
const NUR = SUR_TELEPHONE ? { b: 46, a: 16, s: 5, c: 1 } : { b: 95, a: 30, s: 7, c: 2 };
class Nurseries extends Systeme {
  st = { cachettes: 0, chasses: 0, robes: 0 };
  L = null;
  S = null;

  constructor() {
    super('NUR');
  }

  recommencer() {
    Object.assign(this, { L: null, S: null, st: { cachettes: 0, chasses: 0, robes: 0 } });
    for (const m of nurTous) m.count = 0;
  }

  /* les plus belles prairies : là où l'herbe est la plus serrée */
  chercher() {
    const F = ocean.fl.filter(f => f.k === 1 && Planete.altitude(f.p) < -0.024),
      C = [];
    for (let i = 0; i < 70 && F.length; i++) {
      const f = F[(i * 137) % F.length];
      let n = 0;
      for (const g of F) if (g.p.dot(f.p) > 0.9988) n++;
      C.push({ p: f.p, n });
    }
    C.sort((a, b) => b.n - a.n);
    this.L = [];
    for (const c of C)
      if (c.n > 2 && this.L.length < 6 && this.L.every(o => Sphere.distance(o.p, c.p) > 0.3)) this.L.push({ p: c.p.clone() });
  }

  /* la taille des petits suit l'année : minuscules au printemps, presque grands à l'automne, partis l'hiver */
  static taille() {
    const a = ecosysteme.si + ecosysteme.f;
    return { t: a < 3 ? lerp(0.42, 1.15, a / 3) : 0.42, n: a < 2.7 ? Sphere.adoucir(0.1, 0.5, a) : Math.max(0.12, 1 - (a - 2.7) * 4) };
  }

  /* un point de la prairie, en unités autour du centre */
  lieu(S, x, z, out) {
    return out
      .copy(S.p)
      .addScaledVector(S.u, x / R)
      .addScaledVector(S.v, z / R)
      .normalize();
  }

  peupler(S) {
    if (S.B) return;
    Sphere.repere(S.p);
    S.u = _b1.clone();
    S.v = _b2.clone();
    S.B = [];
    for (let i = 0; i < NUR.b * 2 && S.B.length < NUR.b; i++) {
      const a = i * 2.39996,
        d = 0.5 * Math.sqrt((i + 0.5) / NUR.b),
        x = d * Math.cos(a) * 1.25,
        z = d * Math.sin(a),
        p = this.lieu(S, x, z, new V3());
      if (Planete.altitude(p) > -0.021) continue;
      S.B.push({
        p,
        x,
        z,
        a,
        s: (1.15 + 0.6 * ((i * 0.618) % 1)) * (1 - 0.45 * (d / 0.7)),
        c: pick(['#5fae4e', '#79c05a', '#4d9a55', '#8fb84c'])
      });
    }
    S.A = Array.from({ length: NUR.a }, (_, i) => ({
      x: rnd(-0.3, 0.3),
      z: rnd(-0.3, 0.3),
      y: 0.12,
      vx: 0,
      vz: 0,
      a: rnd(0, TAU),
      w: rnd(0, 9),
      ph: i * 2.4,
      g: i % 3
    }));
    S.P = Array.from({ length: NUR.s }, (_, i) => ({
      b: S.B[(i * 7 + 3) % Math.max(1, S.B.length)],
      ph: i * 1.9,
      y: 0.07 + 0.03 * (i % 3)
    }));
    S.C = Array.from({ length: NUR.c }, (_, i) => ({
      x: rnd(-0.4, 0.4),
      z: rnd(-0.4, 0.4),
      y: 0.05,
      a: rnd(0, TAU),
      st: 'pose',
      t: rnd(3, 8),
      w: 0,
      cam: 1,
      co: new THREE.Color('#d8c088'),
      z0: i ? 0.8 : 1,
      bras: 0
    }));
    S.H = { t: rnd(12, 24), on: 0 };
  }

  vivre(dt) {
    if (relief.play || !ocean.on || !ocean.fl.length || !memoireDePlanete.on) return;
    if (!this.L) return this.chercher();
    if ((this.ct = (this.ct || 0) - dt) < 0) {
      this.ct = 0.7;
      const s = Sphere.plusProche(this.L, contemplation.vc, 0.2, () => true);
      this.S = s && (plongee.k > 0.2 || distanceDeLaMer() < 15) ? s : null;
      if (this.S) this.peupler(this.S);
    }
    const S = this.S;
    if (!S || !S.B.length) return;
    this.vivreChasseur(S, dt);
    this.vivreAlevins(S, dt);
    for (const c of S.C) this.vivreSeiche(S, c, dt);
  }

  /* un bar qui longe la prairie : il traverse, et tout le monde le sait */
  vivreChasseur(S, dt) {
    const H = S.H;
    H.t -= dt;
    if (!H.on) {
      if (H.t <= 0) {
        const a = rnd(0, TAU);
        Object.assign(H, { on: 1, x: 1.6 * Math.cos(a), z: 1.6 * Math.sin(a), a: a + Math.PI + rnd(-0.25, 0.25), w: 0, u: 0 });
        this.st.chasses++;
      }
      return;
    }
    H.u += dt;
    const v = 0.17 + 0.09 * Math.sin(H.u * 0.7);
    H.a += 0.16 * Math.sin(H.u * 0.5) * dt;
    H.x += Math.cos(H.a) * v * dt;
    H.z += Math.sin(H.a) * v * dt;
    H.w += dt * (5 + v * 30);
    if (Math.hypot(H.x, H.z) > 1.75 && H.u > 5) {
      H.on = 0;
      H.t = rnd(26, 50);
    }
  }

  vivreAlevins(S, dt) {
    const H = S.H,
      men = (H.on && Math.hypot(H.x, H.z) < 0.85) || S.peur > 0;
    S.peur = Math.max(0, (S.peur || 0) - dt);
    if (men && !S.cache) this.st.cachettes++;
    S.cache = men;
    const nuit = S.p.dot(directionDuSoleil) < -0.05,
      cx = 0.2 * Math.sin(T * 0.11),
      cz = 0.16 * Math.sin(T * 0.083 + 1);
    for (const f of S.A) {
      const bas = men || nuit;
      let ax = 0,
        az = 0;
      if (bas) {
        const b = S.B[((f.ph * 5) % S.B.length) | 0];
        ax = (b.x + 0.02 * Math.cos(f.ph) - f.x) * (men ? 5 : 0.8);
        az = (b.z + 0.02 * Math.sin(f.ph) - f.z) * (men ? 5 : 0.8);
      } else {
        /* voisins : ni trop près ni trop loin, et le même cap */
        let n = 0,
          mx = 0,
          mz = 0;
        for (let j = 0; j < 6; j++) {
          const o = S.A[(Math.random() * S.A.length) | 0],
            dx = o.x - f.x,
            dz = o.z - f.z,
            d = Math.hypot(dx, dz) + 1e-4;
          if (o === f || d > 0.3) continue;
          n++;
          mx += o.vx;
          mz += o.vz;
          const k = d < 0.06 ? -(0.06 - d) * 9 : 0.25;
          ax += (dx / d) * k;
          az += (dz / d) * k;
        }
        if (n) {
          ax += (mx / n - f.vx) * 1.4;
          az += (mz / n - f.vz) * 1.4;
        }
        ax += (cx - f.x) * 0.55 + 0.12 * Math.cos(T * 0.6 + f.ph);
        az += (cz - f.z) * 0.55 + 0.12 * Math.sin(T * 0.5 + f.ph);
      }
      f.vx += ax * dt;
      f.vz += az * dt;
      const v = Math.hypot(f.vx, f.vz),
        mv = men ? 0.42 : nuit ? 0.03 : 0.09,
        fr = bas && v < 0.5 ? 1 - Math.min(0.9, dt * (men ? 2.4 : 3)) : 1;
      f.vx *= fr * Math.min(1, mv / (v || 1));
      f.vz *= fr * Math.min(1, mv / (v || 1));
      f.x += f.vx * dt;
      f.z += f.vz * dt;
      if (v > 0.008) f.a += recif.angle(Math.atan2(f.vz, f.vx) - f.a) * Math.min(1, dt * 6);
      const y = bas ? 0.045 + 0.02 * (f.g % 2) : 0.17 + 0.035 * f.g + 0.02 * Math.sin(T * 0.8 + f.ph);
      f.y += (y - f.y) * Math.min(1, dt * (men ? 6 : 1));
      f.w += dt * (4 + v * 90);
    }
  }

  /* la seiche : immobile et invisible, puis une robe zébrée, puis deux longs bras qui partent d'un coup */
  vivreSeiche(S, c, dt) {
    c.t -= dt;
    c.w += dt;
    c.bras = Math.max(0, c.bras - dt * 2.2);
    if (S.cache && c.st !== 'pose') {
      c.st = 'pose';
      c.t = rnd(5, 9);
    }
    if (c.st === 'pose') {
      c.y += (0.028 - c.y) * Math.min(1, dt * 1.6);
      if (c.t <= 0) {
        const r = Math.random();
        c.st = r < 0.55 || modeEnfants.on ? 'nage' : 'chasse';
        c.t = rnd(6, 12);
        c.bx = rnd(-0.5, 0.5);
        c.bz = rnd(-0.45, 0.45);
        c.f = null;
        this.st.robes++;
      }
    } else {
      if (c.st === 'chasse') {
        c.f = c.f || pick(S.A);
        c.bx = c.f.x;
        c.bz = c.f.z;
      }
      const dx = c.bx - c.x,
        dz = c.bz - c.z,
        d = Math.hypot(dx, dz),
        g = c.st === 'chasse' ? 0.13 : 0.03;
      c.a += recif.angle(Math.atan2(dz, dx) - c.a) * Math.min(1, dt * 1.8);
      const v = clamp((d - g) * 0.7, -0.02, c.st === 'chasse' ? 0.055 : 0.07);
      c.x += Math.cos(c.a) * v * dt;
      c.z += Math.sin(c.a) * v * dt;
      c.y += ((c.st === 'chasse' ? c.f.y - 0.02 : 0.1) - c.y) * Math.min(1, dt * 0.9);
      if (c.st === 'chasse' && d < 0.16 && c.bras <= 0 && c.t < 8) {
        c.bras = 1;
        /* souvent, elle rate : la petite est déjà ailleurs */
        c.f.vx = Math.cos(c.f.ph) * 0.4;
        c.f.vz = Math.sin(c.f.ph) * 0.4;
        c.st = 'nage';
        c.t = 5;
      } else if (c.t <= 0 || (c.st === 'nage' && d < 0.05)) {
        c.st = 'pose';
        c.t = rnd(6, 14);
      }
    }
    let her = 0;
    for (const b of S.B) if (Math.abs(b.x - c.x) < 0.07 && Math.abs(b.z - c.z) < 0.07) her++;
    _nurK.set(c.st === 'chasse' ? '#b06a4c' : her > 1 ? '#7d9a4a' : '#dcc592');
    if (c.st === 'chasse' && c.t < 9) _nurK.lerp(_nurC.set('#fff2dc'), 0.35 + 0.35 * Math.sin(T * 9 + c.x * 40));
    if (S.cache && c.st === 'pose') _nurK.lerp(_nurC.set('#6b7d44'), 0.3);
    c.co.lerp(_nurK, Math.min(1, dt * (c.st === 'chasse' ? 6 : 1.4)));
  }

  toucher(p) {
    const S = this.S;
    if (S && plongee.k > 0.5 && Sphere.distance(p, S.p) < 0.09) S.peur = 3.5;
  }

  dessiner(rdt, now) {
    for (const m of nurTous) m.count = 0;
    const S = this.S;
    if (relief.play || !S || !S.B || S.p.dot(contemplation.vc) < 0.975) return;
    const pl = plongee.k > 0.6,
      z = plongee.k > 0.2 ? 1 : clamp((15 - distanceDeLaMer()) / 1.2, 0, 1),
      pres = (p, r, q) => (pl ? clamp((_nur2.copy(p).multiplyScalar(r).distanceTo(camera.position) - q) / 0.16, 0.001, 1) : 1) * z,
      cap = a => _nur3.set(0, 0, 0).addScaledVector(S.u, Math.cos(a)).addScaledVector(S.v, Math.sin(a));
    for (const b of S.B) {
      const r = ocean.sol(b.p);
      Dessin.repereEn(b.p, cap(b.a), r - 0.006, b.s * pres(b.p, r + 0.1, 0.14));
      Dessin.ajouter(nurH, _zM, _nurK.set(b.c));
    }
    const { t, n } = Nurseries.taille(),
      N = Math.round(S.A.length * n);
    for (let i = 0; i < N; i++) {
      const f = S.A[i];
      this.lieu(S, f.x, f.z, _nur1);
      const r = Math.min(ocean.sol(_nur1) + f.y, R - 0.05),
        j = nurA.count;
      Dessin.repereEn(_nur1, cap(f.a), r, t * pres(_nur1, r, 0.08), clamp((S.cache ? 0.4 : 0) * (f.y > 0.08 ? 1 : 0), 0, 1));
      nurA.setMatrixAt(j, _zM);
      nurA.setColorAt(j, _nurK.set(f.g === 1 ? '#ffe6a0' : f.g ? '#d8f0ff' : '#ffffff'));
      poserLeSquelette(nurA, j, -f.w, 0.004 + 0.02 * Math.min(1, Math.hypot(f.vx, f.vz) * 6), 0, 0);
      nurA.count++;
    }
    for (const s of S.P) {
      if (!s.b) continue;
      const a = 0.16 * Math.sin(now * 0.9 + s.b.p.x * 20) + 0.05 * Math.sin(now * 2.1 + s.ph);
      this.lieu(S, s.b.x + 0.018 * Math.cos(s.ph) + 0.01 * Math.sin(now * 0.3 + s.ph), s.b.z + 0.018 * Math.sin(s.ph), _nur1);
      const r = ocean.sol(_nur1) + s.y;
      Dessin.repereEn(_nur1, cap(s.ph), r, 1.15 * pres(_nur1, r, 0.08), -0.12 + a, 0.6 * a);
      Dessin.ajouter(nurS, _zM);
    }
    for (const c of S.C) {
      this.lieu(S, c.x, c.z, _nur1);
      const r = Math.min(ocean.sol(_nur1) + c.y + 0.004 * Math.sin(now * 1.4 + c.a), R - 0.06),
        s = 1.15 * c.z0 * pres(_nur1, r, 0.12);
      Dessin.repereEn(_nur1, cap(c.a), r, s, c.st === 'chasse' ? -0.08 : 0, 0.04 * Math.sin(now * 1.1));
      _nurA.copy(_zM);
      Dessin.ajouter(nurC, _nurA, c.co);
      for (const k of [1, -1]) {
        /* la nageoire court tout autour du manteau, comme un ruban */
        for (let i = 0; i < 6; i++) {
          Dessin.attacher(
            _nurB,
            _nurA,
            k * (0.03 - 0.0012 * Math.abs(i - 2.5) ** 2),
            0.002,
            -0.052 + 0.0165 * i,
            0,
            0,
            k * 0.55 * Math.sin(now * 5 - i * 1.1)
          );
          Dessin.ajouter(nurN, _nurB, _nurK.copy(c.co).lerp(_nurC.set('#ffffff'), 0.3));
        }
      }
      if (c.bras > 0.02)
        for (const k of [1, -1]) {
          Dessin.attacher(_nurB, _nurA, k * 0.007, -0.004, 0.05, 0, 0, 0);
          _nurB.scale(_nur3.set(1, 1, Math.sin(Math.PI * Math.min(1, c.bras * 1.1)) + 0.02));
          Dessin.ajouter(nurB, _nurB);
        }
    }
    const H = S.H;
    if (H.on) {
      this.lieu(S, H.x, H.z, _nur1);
      const r = Math.min(ocean.sol(_nur1) + 0.21, R - 0.08),
        i = nurM.count++;
      Dessin.repereEn(
        _nur1,
        cap(H.a),
        r,
        1.05 * pres(_nur1, r, 0.2) * Math.min(1, H.u, Math.max(0.01, (1.8 - Math.hypot(H.x, H.z)) * 4)),
        0.06,
        0
      );
      nurM.setMatrixAt(i, _zM);
      poserLeSquelette(nurM, i, -H.w, 0.03, 0, 0);
    }
    for (const m of nurTous)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    const S = this.S;
    if (!S || !S.A || plongee.k < 0.5) return;
    const at = (x, z) => this.lieu(S, x, z, new V3()),
      n = Nurseries.taille().n;
    if (n > 0.3)
      L.push({
        k: 'lieu',
        p: at(S.A[0].x, S.A[0].z),
        o: S.A[0],
        t: S.cache ? 'Plus rien ne bouge. Ils sont tous dans l’herbe' : 'Des petits de l’année. L’herbe les garde jusqu’à l’automne'
      });
    for (const c of S.C)
      L.push({
        k: 'lieu',
        p: at(c.x, c.z),
        o: c,
        t:
          c.st === 'pose'
            ? 'Une seiche. Elle porte la couleur du fond'
            : c.st === 'chasse'
              ? 'La seiche s’est habillée pour la chasse'
              : 'Une seiche, portée par son ruban'
      });
    if (S.P[0] && S.P[0].b) L.push({ k: 'lieu', p: S.P[0].b.p, o: S.P[0], t: 'Un syngnathe se prend pour un brin d’herbe' });
  }

  signaler(L) {
    if (this.L && plongee.k > 0.5) for (const s of this.L) L.push({ k: 'hippocampe', p: s.p, d: 12.5, w: 6, dv: 1 });
  }
}
const nurseries = new Nurseries();
const _nur1 = new V3(),
  _nur2 = new V3(),
  _nur3 = new V3(),
  _nurK = new THREE.Color(),
  _nurC = new THREE.Color(),
  _nurA = new THREE.Matrix4(),
  _nurB = new THREE.Matrix4();
/* l'herbe de la prairie : plus haute, plus serrée que celle du large */
const nurH = teintesDuRecif.balancer(
    Forme.enNombreAvecContour(
      Forme.assembler(
        Array.from({ length: 9 }, (_, i) => {
          const a = i * 2.4,
            o = 0.006 + 0.0045 * i;
          return ocean.finir(
            Math.cos(a) * o,
            -0.01,
            Math.sin(a) * o,
            Math.cos(a) * 0.17,
            1,
            Math.sin(a) * 0.17,
            0.1 + (i % 4) * 0.024,
            0.0052,
            i % 3 ? '#ffffff' : '#dfe6da',
            'x',
            0.45
          );
        })
      ),
      NUR.b,
      0
    ),
    1.6
  ),
  nurA = recif.formeDePoisson(
    0.052,
    0.021,
    0.0105,
    '#cfd6cf',
    '#eef2ea',
    [recif.bancEn(0.052, 0.021, 0.0105, 0.004, '#6f8a6a', 0.09)],
    0.0018,
    NUR.a,
    'Q'
  ),
  nurM = recif.formeDePoisson(
    0.27,
    0.078,
    0.045,
    '#a9b7c0',
    '#6d7f8c',
    [[Forme.sphere(0.5, 10, 6), '#eef4f4', Forme.placeSimple(0, -0.018, 0.01, 0.036, 0.05, 0.22)]],
    0.006,
    1,
    'Q'
  ),
  nurS = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, -0.075, 0), Forme.point(0.002, -0.01, 0), 0.0012, 0.0034, '#7f9a48'),
      Forme.branche(Forme.point(0.002, -0.01, 0), Forme.point(0, 0.042, 0), 0.0036, 0.003, '#8fae52'),
      Forme.branche(Forme.point(0, 0.042, 0), Forme.point(0, 0.052, 0.003), 0.0036, 0.0028, '#9dbb5c'),
      Forme.branche(Forme.point(0, 0.052, 0.003), Forme.point(0, 0.07, 0.006), 0.0018, 0.0014, '#a9c468'),
      ...[0, 1, 2, 3, 4].map(i => [
        new THREE.TorusGeometry(0.0034, 0.0007, 4, 8),
        '#5f7a38',
        Forme.place(0.001, -0.03 + 0.016 * i, 0, 1, 1, 1, Math.PI / 2)
      ]),
      ...Forme.yeux(0.0026, 0.05, 0.0045, 0.0013)
    ]),
    NUR.s,
    0.0012
  );
const nurC = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.5, 12, 8), '#ffffff', Forme.placeSimple(0, 0.006, -0.015, 0.058, 0.036, 0.115)],
      [Forme.sphere(0.5, 10, 7), '#f0e6d8', Forme.placeSimple(0, 0.004, 0.044, 0.042, 0.032, 0.044)],
      ...[-3, -2, -1, 0, 1, 2, 3].map(i => [
        Forme.sphere(0.5, 8, 4),
        '#c9b49a',
        Forme.placeSimple(0, 0.0205 - 0.0009 * i * i, -0.018 + 0.013 * i, 0.034, 0.008, 0.0045)
      ]),
      ...[-1.5, -0.5, 0.5, 1.5].flatMap(i => [
        Forme.branche(Forme.point(i * 0.007, 0.002, 0.058), Forme.point(i * 0.0085, -0.004, 0.084), 0.0042, 0.003, '#f4eadc'),
        Forme.branche(Forme.point(i * 0.0085, -0.004, 0.084), Forme.point(i * 0.0065, -0.016, 0.098), 0.003, 0.0012, '#f4eadc')
      ]),
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0078, 9, 7), '#fff6da', Forme.place(k * 0.0195, 0.009, 0.05, 0.6, 1, 1)],
        [Forme.sphere(0.0055, 8, 6), '#1c1a22', Forme.place(k * 0.0225, 0.008, 0.051, 0.5, 0.42, 1.1)]
      ])
    ]),
    NUR.c,
    0.0024
  ),
  nurN = Forme.enNombre(
    Forme.assembler([[Forme.sphere(0.5, 6, 4), '#ffffff', Forme.placeSimple(0, 0, 0, 0.026, 0.0024, 0.022)]]),
    NUR.c * 12
  ),
  nurB = Forme.enNombre(
    Forme.assembler([
      [Forme.cylindre(0.0016, 0.0016, 0.1, 5), '#fff0e0', Forme.placeSimple(0, 0, 0.05, 1, 1, 1, Math.PI / 2)],
      [Forme.sphere(0.0046, 6, 5), '#ffd8c0', Forme.place(0, 0, 0.1, 0.8, 0.8, 1.6)]
    ]),
    NUR.c * 2
  );
Z2M.push(nurN, nurB);
const nurTous = [nurH, nurA, nurM, nurS, nurC, nurN, nurB];
nurseries.brancher();
