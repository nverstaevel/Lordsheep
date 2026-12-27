/* ================= v358 : le récif change de quart =================
   Le soir, les poissons du jour rentrent dans le corail et ceux de la nuit en sortent. Les polypes s'ouvrent, la pierre devient une prairie.
   Une deuxième station de nettoyage allume ses antennes blanches : les crevettes y travaillent quand le labre dort. */
const RDN = SUR_TELEPHONE ? { p: 170, s: 6, c: 3 } : { p: 400, s: 10, c: 4 };
class RecifDeNuit extends Systeme {
  st = { quarts: 0, soins: 0 };
  k = 0;

  constructor() {
    super('RDN');
  }

  recommencer() {
    this.st = { quarts: 0, soins: 0 };
    this.k = 0;
    for (const m of rdnTous) m.count = 0;
  }

  peupler(S) {
    const N = (S.nuit = { F: [], C: [], P: [], Q: null, k: 0 });
    N.F = Array.from({ length: RDN.s }, (_, i) =>
      recif.poissons(S, 'soldat', S.dh.x + 0.05 * Math.cos(i * 2.4), S.dh.y + 0.05 * Math.sin(i * 2.4), {
        r: S.dh.r + 0.06,
        z: 0.85 + 0.3 * ((i * 0.618) % 1),
        i
      })
    );
    const q = recif.placer(S, 0.35, 0.95, 0.1, 80) || [S.st.x + 0.35, S.st.y, recif.sol(S, S.st.x + 0.35, S.st.y)];
    N.o = { x: q[0], y: q[1], r: q[2] };
    N.C = Array.from({ length: RDN.c }, (_, i) => ({ i, a: i * 2.1, x: 0, y: 0, r: 0, w: i }));
  }

  /* les polypes : de petites fleurs posées sur la peau même du corail, tournées comme elle */
  semerPolypes(S) {
    const P = [],
      L = S.C.filter(c => c.bl <= 0.5),
      par = Math.ceil(RDN.p / Math.max(1, L.length));
    for (const c of L) {
      const G = rcK[c.k].geometry.attributes,
        z = c.z * c.s,
        ca = Math.cos(c.a),
        sa = Math.sin(c.a);
      let n = 0;
      for (let i = 0; i < par * 9 && n < par && P.length < RDN.p; i++) {
        const v = Math.floor(((i * 0.618034 + c.ph * 0.137) % 1) * G.position.count),
          ny = G.normal.getY(v),
          ly = G.position.getY(v);
        if (ny < 0.25 || ly < rcKH[c.k] * 0.35) continue;
        n++;
        const lx = G.position.getX(v) * z,
          lz = G.position.getZ(v) * z;
        P.push({
          x: c.x + lz * ca - lx * sa,
          y: c.y + lz * sa + lx * ca,
          r: c.r + ly * z,
          a: c.a,
          t: Math.atan2(G.normal.getZ(v), ny),
          l: -Math.asin(clamp(G.normal.getX(v), -1, 1)),
          s: 0.75 + 0.5 * ((i * 0.37) % 1),
          d: ((i * 0.618 + c.ph) % 1) * 0.4,
          c: ['#ffd98a', '#9af0c8', '#ffb0a0', '#c8b4ff'][(c.k + (n % 2)) % 4]
        });
      }
    }
    S.nuit.P = P;
  }

  vivre(dt) {
    if (relief.play || !recif.on) return;
    this.S = null;
    for (const S of recif.S) {
      if (S.p.dot(contemplation.vc) < 0.985 || (plongee.k < 0.2 && distanceDeLaMer() > 15.5)) continue;
      if (!S.nuit) this.peupler(S);
      this.S = S;
      const N = S.nuit,
        nd = S.p.dot(directionDuSoleil),
        k = Sphere.adoucir(0.02, -0.14, nd);
      if (N.k < 0.5 && k >= 0.5) {
        this.st.quarts++;
        this.semerPolypes(S);
      }
      N.k = k;
      if (k > 0.05 && !N.P.length) this.semerPolypes(S);
      this.vivreSoldats(S, N, dt);
      this.vivreCrevettes(S, N, dt);
    }
  }

  vivreSoldats(S, N, dt) {
    const dehors = N.k > 0.35;
    if (dehors && (N.t = (N.t ?? 6) - dt) <= 0 && !N.Q) {
      N.Q = pick(N.F);
      N.t = 14;
      N.Q.at = 0;
    }
    for (const f of N.F) {
      if (f === N.Q) {
        /* il se pose devant les crevettes, ouvre la bouche, et ne bouge plus */
        const d = recif.nager(f, N.o.x + 0.05, N.o.y, N.o.r + 0.1, 0.16, dt, { ras: 1 });
        if (d < 0.05) f.at += dt;
        if (f.at > 9 || !dehors) {
          N.Q = null;
          this.st.soins++;
        }
        continue;
      }
      if (!dehors) {
        recif.nager(f, S.dh.x + 0.06 * Math.cos(f.i * 2.4), S.dh.y + 0.06 * Math.sin(f.i * 2.4), S.dh.r + 0.05, 0.14, dt, { ras: 1 });
        continue;
      }
      if ((f.t -= dt) <= 0) {
        f.t = rnd(4, 9);
        const a = rnd(0, TAU),
          d = rnd(0.2, 0.95);
        f.bx = d * Math.cos(a);
        f.by = d * Math.sin(a);
        f.br = rnd(0.12, 0.34);
      }
      recif.nager(f, f.bx || 0, f.by || 0, recif.sol(S, f.bx || 0, f.by || 0) + (f.br || 0.2), 0.11, dt, { tn: 4 });
    }
  }

  vivreCrevettes(S, N, dt) {
    const q = N.Q && N.Q.at > 0 ? N.Q : null;
    for (const c of N.C) {
      c.w += dt * (q ? 6 : 1.5);
      c.a += dt * (q ? 0.7 : 0.15) * (c.i % 2 ? 1 : -1);
      const e = q ? 0.022 : 0.05 + 0.008 * c.i,
        x = (q ? q.x + 0.035 * Math.sin(c.a * 2 + c.i) * Math.cos(q.a) : N.o.x) + e * Math.cos(c.a),
        y = (q ? q.y + 0.035 * Math.sin(c.a * 2 + c.i) * Math.sin(q.a) : N.o.y) + e * Math.sin(c.a),
        r = q ? q.r + 0.021 : N.o.r + 0.02;
      const k = Math.min(1, dt * 1.8);
      if (!c.r) Object.assign(c, { x, y, r });
      c.x += (x - c.x) * k;
      c.y += (y - c.y) * k;
      c.r += (r - c.r) * k;
    }
  }

  dessiner(rdt, now) {
    for (const m of rdnTous) m.count = 0;
    if (relief.play || !recif.on || !this.S || !this.S.nuit) return;
    const S = this.S,
      N = S.nuit,
      pl = plongee.k > 0.6,
      z = plongee.k > 0.2 ? 1 : clamp((15.5 - distanceDeLaMer()) / 1.2, 0, 1),
      met = (m, x, y, r, a, sc, p = 0, ro = 0, sy = 1, c) => {
        recif.vitesse(S, x, y, _rdn1);
        const s = sc * z * (pl ? clamp((_rdn2.copy(_rdn1).multiplyScalar(r).distanceTo(camera.position) - 0.1) / 0.18, 0.001, 1) : 1);
        _rdn2.set(0, 0, 0).addScaledVector(S.u, Math.cos(a)).addScaledVector(S.v, Math.sin(a));
        Dessin.repereEn(_rdn1, _rdn2, r, s, p, ro, 0, sy);
        return Dessin.ajouter(m, _zM, c);
      };
    if (N.k > 0.03)
      for (const p of N.P) {
        const o = clamp((N.k - p.d) / 0.5, 0, 1);
        if (o < 0.05) continue;
        met(
          rdnP,
          p.x,
          p.y,
          p.r,
          p.a,
          p.s * (0.5 + 0.5 * o),
          p.t + 0.08 * Math.sin(now * 0.9 + p.x * 14),
          p.l + 0.06 * Math.sin(now * 1.3 + p.y * 14),
          0.3 + 0.7 * o,
          _rdnK.set(p.c)
        );
      }
    if (N.k > 0.03 || distanceDeLaMer() < 13)
      for (const f of N.F) {
        const i = met(
          rdnS,
          f.x,
          f.y,
          f.r + 0.005 * Math.sin(now * 1.4 + f.ph),
          f.a,
          f.z * (0.55 + 0.45 * Math.min(1, N.k * 2)),
          (f.pit || 0) + (f === N.Q && f.at > 0 ? -0.25 : 0),
          0
        );
        if (i >= 0) poserLeSquelette(rdnS, i, -f.w, 0.004 + f.sp * 0.08, 0, 0);
      }
    for (const c of N.C) {
      met(
        rdnC,
        c.x,
        c.y,
        c.r + 0.004 * Math.abs(Math.sin(c.w)),
        c.a + Math.PI / 2,
        1.05,
        0.08 * Math.sin(c.w),
        0.12 * Math.sin(now * 2 + c.i)
      );
      _rdnA.copy(_zM);
      for (const k of [1, -1]) {
        Dessin.attacher(
          _rdnB,
          _rdnA,
          k * 0.003,
          0.014,
          0.019,
          -0.5 + 0.25 * Math.sin(now * 2.2 + c.i + k),
          k * (0.5 + 0.2 * Math.sin(now * 1.7 + c.i)),
          0
        );
        Dessin.ajouter(rdnA, _rdnB);
      }
    }
    for (const m of rdnTous)
      if (m.count) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
  }

  raconter(L) {
    const S = this.S;
    if (!S || !S.nuit || plongee.k < 0.5) return;
    const N = S.nuit,
      at = o => recif.vitesse(S, o.x, o.y, new V3());
    L.push({
      k: 'lieu',
      p: at(N.o),
      o: N,
      t:
        N.Q && N.Q.at > 0
          ? 'Il attend, la bouche ouverte. Les crevettes entrent et sortent'
          : 'Des crevettes nettoyeuses. Elles agitent leurs antennes, on vient'
    });
    if (N.k > 0.4) {
      if (N.F[0]) L.push({ k: 'lieu', p: at(N.F[0]), o: N.F[0], t: 'Un poisson-soldat. Tout en yeux : la nuit est à lui' });
      if (N.P[0]) L.push({ k: 'lieu', p: at(N.P[0]), o: N.P[0], t: 'Le corail fleurit. Il ne mange que la nuit' });
    }
  }
}
const recifDeNuit = new RecifDeNuit();
const _rdn1 = new V3(),
  _rdn2 = new V3(),
  _rdnK = new THREE.Color(),
  _rdnA = new THREE.Matrix4(),
  _rdnB = new THREE.Matrix4();
/* un brin à trois faces : assez pour un tentacule, et le récif entier peut fleurir */
const rdnBrin = (a, b, r0, r1, c) => {
  const [g, k, m] = Forme.branche(a, b, r0, r1, c);
  return [new THREE.CylinderGeometry(r1, r0, g.parameters.height, 3, 1, true), k, m];
};
const rdnP = Forme.enNombre(
    Forme.assembler([
      rdnBrin(Forme.point(0, -0.006, 0), Forme.point(0, 0.017, 0), 0.0072, 0.0058, '#e6dcd0'),
      [Forme.sphere(0.0058, 5, 3), '#8a6a6a', Forme.place(0, 0.0175, 0, 1, 0.5, 1)],
      ...Array.from({ length: 8 }, (_, i) => {
        const a = (i * TAU) / 8;
        return rdnBrin(
          Forme.point(0.005 * Math.cos(a), 0.017, 0.005 * Math.sin(a)),
          Forme.point(0.0225 * Math.cos(a), 0.031, 0.0225 * Math.sin(a)),
          0.0029,
          0.0011,
          '#ffffff'
        );
      })
    ]),
    RDN.p
  ),
  rdnS = recif.formeDePoisson(
    0.085,
    0.04,
    0.02,
    '#d8402e',
    '#f07a5a',
    [
      ...[1, -1].flatMap(k => [
        [Forme.sphere(0.0072, 9, 7), '#fff4e4', Forme.place(k * 0.0072, 0.005, 0.027, 0.5, 1, 1)],
        [Forme.sphere(0.0056, 8, 6), '#141218', Forme.place(k * 0.0092, 0.005, 0.0275, 0.4, 1, 1)]
      ]),
      recif.bancEn(0.085, 0.04, 0.02, 0.012, '#fff0e6', 0.07)
    ],
    0.0026,
    RDN.s,
    'QQQQQ'
  ),
  rdnC = Forme.enNombreAvecContour(
    Forme.assembler([
      ...Array.from({ length: 5 }, (_, i) => [
        Forme.sphere(0.0066 - 0.0007 * i, 8, 6),
        '#f0c884',
        Forme.place(0, 0.012 - 0.0011 * i * i * 0.5, 0.011 - 0.0072 * i, 0.8, 0.95, 1)
      ]),
      ...Array.from({ length: 4 }, (_, i) => [
        Forme.sphere(0.005 - 0.0006 * i, 6, 4),
        '#d8322c',
        Forme.place(0, 0.0155 - 0.0011 * i * i * 0.5, 0.009 - 0.0072 * i, 0.95, 0.75, 1.1)
      ]),
      ...Array.from({ length: 4 }, (_, i) => [
        Forme.sphere(0.0018, 5, 4),
        '#ffffff',
        Forme.place(0, 0.0192 - 0.0011 * i * i * 0.5, 0.009 - 0.0072 * i, 0.8, 0.5, 2.2)
      ]),
      Forme.branche(Forme.point(0, 0.006, -0.019), Forme.point(0, 0.003, -0.03), 0.0034, 0.0052, '#d8322c'),
      ...[1, -1].flatMap(k =>
        [0, 1, 2].map(i =>
          Forme.branche(
            Forme.point(k * 0.004, 0.009, 0.01 - 0.006 * i),
            Forme.point(k * 0.0105, 0.0005, 0.013 - 0.008 * i),
            0.0009,
            0.0006,
            '#ffe8c8'
          )
        )
      ),
      ...Forme.yeux(0.0044, 0.0145, 0.0155, 0.0018)
    ]),
    RDN.c,
    0.0013
  ),
  rdnA = Forme.enNombre(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0, 0), Forme.point(0, 0.012, 0.024), 0.0009, 0.0007, '#ffffff'),
      Forme.branche(Forme.point(0, 0.012, 0.024), Forme.point(0, 0.013, 0.05), 0.0007, 0.0004, '#ffffff')
    ]),
    RDN.c * 2
  );
Z2M.push(rdnP, rdnA);
const rdnTous = [rdnP, rdnS, rdnC, rdnA];
recifDeNuit.brancher();
