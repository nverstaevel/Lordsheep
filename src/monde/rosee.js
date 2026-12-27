/* ================= v420 : la rosée de l'aube =================
   La nuit claire a refroidi l'herbe, et l'eau de l'air s'y est posée. Au premier soleil, chaque goutte est une petite lampe qui s'allume à son tour.
   Et la rosée se souvient : là où une bête est passée, il reste un sentier sombre dans l'argent du pré. Dans une heure, tout cela sera remonté dans le ciel. */
class Rosee extends Systeme {
  on = 1;
  T = [];
  k = 0;
  c = null;
  st = { aubes: 0, pas: 0 };

  constructor() {
    super('ROS');
  }

  recommencer() {
    this.T = [];
    this.c = null;
    this.k = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  /* combien il y en a : elle se dépose dans la nuit, elle s'en va avec le soleil haut */
  static quantite(p, monte) {
    const s = ArbreParArbre.saison(),
      el = p.dot(directionDuSoleil);
    if (s < 0.15 || s > 2.8 || leVent > 1.35 || Planete.pleut(p) || Planete.estEnneige(p)) return 0;
    return monte ? adoucirEntre(-0.62, -0.2, el) * adoucirEntre(0.42, 0.2, el) : 0;
  }

  semer(vc) {
    this.c = vc.clone();
    this.T = [];
    for (let i = 0; i < RSN * 2 && this.T.length < RSN; i++) {
      const p = Sphere.decaler(vc, 0.105 * Math.sqrt((i + 0.5) / (RSN * 1.6)), i * 2.39996, new V3());
      if (!Planete.convientALHerbe(p) || Planete.estMouille(p, 0.003)) continue;
      this.T.push({
        p,
        y: Planete.rayonDuSol(p),
        h: Sphere.capTire(p, () => (i * 0.618) % 1),
        ph: i * 1.7,
        s: 0.75 + 0.5 * ((i * 0.7549) % 1),
        w: 1
      });
    }
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    const vc = contemplation.vc,
      e = vc.dot(directionDuSoleil),
      /* un pas de temps suffit à dire si le soleil monte */
      monte = Horloge.montee({ p: vc }) > 0,
      q = positionDeVue.d < 15 && !plongee.on ? Rosee.quantite(vc, monte) : 0;
    if (q > 0.5 && !this.vu) {
      this.vu = 1;
      this.st.aubes++;
    }
    if (e > 0.5) this.vu = 0;
    const loin = this.c && Sphere.distance(this.c, vc) > 0.045;
    this.k += ((loin ? 0 : q) - this.k) * Math.min(1, dt * (loin ? 3 : 0.7));
    if (q > 0.02 && (!this.c || (loin && this.k < 0.05))) this.semer(vc);
    if (this.k < 0.02 || !this.T.length) {
      if (q <= 0.02 && this.k < 0.01) this.c = null;
      return;
    }
    /* les pas : un seul passage, et la touffe est sèche */
    if ((this.t = (this.t || 0) - dt) > 0) return;
    this.t = 0.25;
    for (const b of betes.toutesLesBetes()) {
      if (!b || !b.p || !b.moving || b.p.dot(this.c) < 0.994) continue;
      for (const o of this.T)
        if (o.w > 0 && Sphere.distance(o.p, b.p) < 0.0095) {
          o.w = 0;
          this.st.pas++;
        }
    }
  }

  dessiner(rdt, now) {
    for (const m of rsTous) m.count = 0;
    if (this.k < 0.02 || relief.play || positionDeVue.d > 15.5) return;
    const e = this.c.dot(directionDuSoleil),
      jour = adoucirEntre(-0.06, 0.08, e),
      si = this.k;
    for (const o of this.T) {
      o.v = (o.v ?? 1) + (o.w - (o.v ?? 1)) * Math.min(1, rdt * 4);
      if (o.v < 0.03 || Regard.estCache(o.p)) continue;
      /* jamais sous le nez */
      if (_rsA.copy(o.p).multiplyScalar(o.y).distanceToSquared(camera.position) < 0.2) continue;
      const k = si * o.v * o.s;
      Dessin.repereEn(o.p, o.h, o.y + 0.003, k);
      Dessin.ajouter(rsVoile, _zM);
      Dessin.ajouter(rsGouttes, _zM);
      /* elles s'allument l'une après l'autre, selon l'angle où l'on passe */
      const l = Math.pow(Math.max(0, Math.sin(now * 0.55 + o.ph * 2.7)), 14) * jour;
      if (l > 0.06) {
        Dessin.repereEn(o.p, o.h, o.y + 0.0175, l * (0.7 + 0.5 * o.s), 0, 0, o.ph + now * 0.2);
        Dessin.ajouter(rsEclat, _zM, _rsK.set(['#ffffff', '#fff0c8', '#d8f0ff'][Math.floor(o.ph) % 3]).multiplyScalar(l));
      }
    }
  }

  raconter(L) {
    if (this.k < 0.4 || positionDeVue.d > 15) return;
    L.push({
      k: 'lieu',
      p: this.c,
      o: this,
      t: this.T.some(o => o.w < 1) ? 'La rosée garde la trace de qui est passé' : 'La rosée. Personne n’a encore marché ici aujourd’hui'
    });
  }
}
const rosee = new Rosee();
const RSN = SUR_TELEPHONE ? 120 : 260;
const _rsA = new V3();
const _rsK = new THREE.Color();
const rsVoile = Forme.enNombre(
    (() => {
      /* un voile sans bord : plein au milieu, rien autour */
      const g = new THREE.CircleGeometry(0.044, 12).rotateX(-Math.PI / 2),
        C = [];
      for (let i = 0; i < g.attributes.position.count; i++) C.push(1, 1, 1, i ? 0 : 1);
      g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4));
      return g;
    })(),
    RSN,
    new THREE.MeshBasicMaterial({ color: '#e2f2f4', vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false })
  ),
  rsGouttes = Forme.enNombre(
    Forme.assembler(
      Array.from({ length: 6 }, (_, i) => {
        const a = i * 2.4,
          r = 0.032 * Math.sqrt((i + 0.5) / 6),
          y = 0.01 + 0.008 * ((i * 0.618) % 1);
        return [
          Forme.branche(
            Forme.point(r * Math.sin(a), 0, r * Math.cos(a)),
            Forme.point(r * Math.sin(a) + 0.004, y, r * Math.cos(a)),
            0.0007,
            0.0004,
            '#a8d08a'
          ),
          [Forme.sphere(0.0015, 7, 5), '#f2fcff', Forme.place(r * Math.sin(a) + 0.004, y + 0.001, r * Math.cos(a))]
        ];
      }).flat()
    ),
    RSN
  ),
  rsEclat = Forme.enNombre(
    Forme.assembler(
      [0, 1]
        .map(i => [Forme.sphere(0.0011, 6, 4), '#ffffff', Forme.place(0, 0, 0, i ? 0.6 : 6, i ? 6 : 0.6, 1)])
        .concat([[Forme.sphere(0.003, 8, 6), '#888888', Forme.place(0, 0, 0)]])
    ),
    RSN,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, ...LUEUR })
  );
const rsTous = [rsVoile, rsGouttes, rsEclat];
Z2M.push(rsVoile, rsGouttes, rsEclat);
rosee.brancher();
