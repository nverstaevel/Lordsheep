/* ================= v361 : les nuages naissent et se défont =================
   Un nuage n'est plus une chose qui tourne. Une petite boule paraît au-dessus d'une terre chauffée, d'autres bourgeonnent sur ses épaules, la base reste plate comme posée sur une vitre ;
   puis il vieillit, s'étire dans le vent, s'effiloche, et le ciel reprend sa place. Un autre naît ailleurs. */
const VDN = { b: 7, vie: 210 };
class VieDesNuages extends Systeme {
  st = { nes: 0, defaits: 0 };
  L = [];
  pret = 0;

  constructor() {
    super('VDN');
  }

  recommencer() {
    this.st = { nes: 0, defaits: 0 };
    this.L.forEach((n, i) => (n.t = VDN.vie * (0.18 + ((i * 0.618) % 1) * 0.6)));
  }

  static hasard(a, b) {
    const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  /* chaque nuage reçoit ses bourgeons : les cinq boules d'origine et d'autres, sur ses épaules */
  naitre() {
    this.pret = 1;
    clouds.forEach((c, i) => {
      const g = c.piv.children[0],
        n = { c, g, i, t: VDN.vie * (0.18 + ((i * 0.618) % 1) * 0.6), gen: 0, B: [], w: g.position.clone() };
      for (let k = 0; k < VDN.b; k++) {
        const b = new THREE.Object3D();
        g.add(b);
        nuagesDUnTrait.B.push([c, b]);
      }
      n.B = g.children.slice();
      this.dessinerForme(n);
      this.L.push(n);
    });
    nuagesDUnTrait.agrandir();
  }

  /* une forme nouvelle à chaque naissance : une assise large, puis des têtes plus petites et plus hautes */
  dessinerForme(n) {
    const h = k => VieDesNuages.hasard(n.i * 17 + n.gen * 5.3 + 1, k),
      L = 0.95 + 0.4 * h(0);
    n.P = n.B.map((b, k) => {
      const bas = k < 6,
        u = bas ? (k - 2.5) / 2.5 : (h(k) - 0.5) * 1.15,
        r = bas ? 0.25 + 0.13 * (1 - u * u) + 0.09 * h(k + 20) : 0.21 + 0.19 * h(k + 20) * (1.2 - Math.abs(u));
      return {
        x: u * L,
        y: bas ? 0.02 + 0.05 * h(k + 40) : 0.2 + 0.36 * h(k + 40) * (1 - 0.6 * Math.abs(u)),
        z: (h(k + 60) - 0.5) * (bas ? 0.62 : 0.4),
        r,
        d: bas ? 0.05 + 0.16 * Math.abs(u) : 0.2 + 0.22 * h(k + 80),
        f: 0.62 + 0.36 * h(k + 100),
        ph: h(k + 120) * 6.3
      };
    });
  }

  vivre(dt) {
    if (relief.play) return;
    if (!this.pret) this.naitre();
    for (const n of this.L) {
      n.t += dt * (n.t > VDN.vie * 0.6 && orages.s > 0.9 ? 1.6 : 1);
      if (n.t > VDN.vie) {
        n.t = 0;
        n.gen++;
        this.st.defaits++;
        this.st.nes++;
        this.dessinerForme(n);
        this.replacer(n);
      }
    }
  }

  /* un nuage naît là où l'air monte : une terre au soleil, une montagne ; parfois juste le large */
  replacer(n) {
    let best = null,
      bs = -9;
    for (let k = 0; k < 14; k++) {
      const y = 1.7 * VieDesNuages.hasard(n.i + n.gen * 3.1, k) - 0.85,
        a = TAU * VieDesNuages.hasard(n.i * 7 + n.gen, k + 50),
        r = Math.sqrt(1 - y * y),
        p = _vn1.set(Math.cos(a) * r, y, Math.sin(a) * r),
        h = Planete.altitude(p),
        s =
          (h > 0 ? 0.5 + Math.min(0.6, h * 4) : 0) +
          0.6 * clamp(p.dot(directionDuSoleil), -0.2, 0.8) -
          (Planete.estDesert(p) ? 0.5 : 0) -
          this.L.filter(o => o !== n && _vn2.copy(o.g.getWorldPosition(_vn2)).normalize().dot(p) > 0.8).length * 0.5 +
          0.3 * VieDesNuages.hasard(k, n.gen);
      if (s > bs) {
        bs = s;
        best = p.clone();
      }
    }
    n.c.piv.quaternion.identity();
    n.g.position.copy(best).multiplyScalar(R * (1.34 + 0.11 * VieDesNuages.hasard(n.i, n.gen)));
    n.g.quaternion.setFromUnitVectors(UP, best);
  }

  dessiner(rdt, now) {
    if (!this.pret || relief.play) return;
    for (const n of this.L) {
      const u = n.t / VDN.vie,
        vieux = Sphere.adoucir(0.68, 1, u);
      n.B.forEach((b, k) => {
        const p = n.P[k],
          ne = Sphere.adoucir(p.d * 0.5, p.d * 0.5 + 0.13, u),
          /* les têtes partent d'abord, puis les bords ; le cœur en dernier */
          va =
            1 -
            Sphere.adoucir(
              0.62 + 0.24 * p.f * (1 - Math.min(1, Math.abs(p.x))),
              0.8 + 0.2 * p.f * (1 - 0.5 * Math.min(1, Math.abs(p.x))),
              u
            ),
          s = ne * va * (1 + 0.035 * Math.sin(now * 0.35 + p.ph)),
          e = 1 + 0.75 * vieux;
        b.visible = s > 0.03;
        b.position.set(
          p.x * e + 0.12 * vieux * Math.sin(p.ph),
          p.y * (0.55 + 0.45 * ne) * (1 - 0.5 * vieux) + 0.05 * (1 - ne),
          p.z * (1 + 0.4 * vieux)
        );
        b.scale.set(p.r * 1.22 * s * e, p.r * (p.y < 0.1 ? 0.56 : 0.8) * s * (1 - 0.35 * vieux), p.r * s);
      });
    }
  }
}
const vieDesNuages = new VieDesNuages();
const _vn1 = new V3(),
  _vn2 = new V3();
vieDesNuages.brancher();
