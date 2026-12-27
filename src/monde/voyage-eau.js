/* ================= v456 : le voyage de l'eau, sous la loupe =================
   La goutte que l'on suit s'enfonce : la loupe se pose sur elle et descend avec elle, couche après couche, jusqu'à l'eau souterraine.
   Elle avance dans le noir, à sa vraie place sous la planète, puis ressort à la rivière, ou monte dans un arbre. */
class VoyageDeLEau extends Systeme {
  on = 0;
  G = null;
  st = { fini: 0, bu: 0, quitte: 0 };

  /* la vitesse de la goutte dans chaque terre : l'argile la retient, le sable la laisse filer */
  static LENTEUR = { stries: 0.45, fissures: 0.5, plis: 0.5, cristaux: 0.5, vagues: 1.3, blocs: 1.3, fossiles: 1.1, eau: 0.7 };
  static VITESSE = 0.5;
  static RACINES = 0.95;
  static BLEU = new THREE.Color('#7fd0f4');

  constructor() {
    super('VE');
  }

  recommencer() {
    this.on = 0;
  }

  entre(G) {
    if (
      this.on ||
      loupe.on ||
      loupe.but ||
      !loupe.permise() ||
      plongee.on ||
      vieNocturne.on ||
      guideDiscret.on ||
      histoires.on ||
      document.body.classList.contains('photo') ||
      albumDePhotos.on ||
      !$('czPanel').hidden ||
      Planete.estPolaire(G.p)
    )
      return;
    loupe.ouvrir(innerWidth / 2, innerHeight / 2);
    if (!loupe.on) return;
    Object.assign(this, { on: 1, G, st0: 'desc', y: -0.15, t: 0, T: [], libre: 0 });
    loupe.suivie = G.p;
    loupe.P = loupe.p = this.regle = -0.1;
    Regard.suivre({ p: G.p, k: 'goutte', t: G.t });
  }

  /* tant qu'elle descend, elle ne va nulle part ailleurs */
  descend(G) {
    return this.on && this.G === G && this.st0 === 'desc';
  }

  /* ok : elle est arrivée ; sinon on l'a laissée partir, et la loupe reste à qui la tient */
  finir(ok) {
    if (!this.on) return;
    const G = this.G;
    this.on = 0;
    this.st[ok ? (this.st0 === 'monte' ? 'bu' : 'fini') : 'quitte']++;
    if (ok) loupe.ranger();
    if (loupe.on) {
      loupe.suivie = null;
      return Regard.suivre(null);
    }
    if (eauDuMonde.G !== G) return;
    G.lost = 0;
    Regard.suivre({ p: G.p, k: 'goutte', t: G.t });
    confortDeVue.zd = 14;
  }

  /* où commence l'eau souterraine, dans la terre que l'on traverse */
  static nappe(pays) {
    let y = 0;
    for (const c of ParoiDesCouches.de(pays)) {
      if (y > 0.4 && c[3] === 'eau') return y + c[2] * 0.4;
      y += c[2];
    }
    return 2.6;
  }

  dessiner(rdt) {
    if (!this.on) return;
    const G = this.G;
    if (!loupe.on || loupe.suivie !== G.p || eauDuMonde.G !== G) return this.finir(0);
    G.lost = 0;
    contemplation.idle = 0;
    if (enPause || !loupe.vue) return;
    const dt = Math.min(0.05, rdt),
      M = loupe.monde,
      ici = M.paysEn(0);
    this.t += dt;
    if (this.st0 === 'desc') {
      const fond = G.tree ? VoyageDeLEau.RACINES : VoyageDeLEau.nappe(ici),
        c = ParoiDesCouches.couche(ici, Math.max(0, this.y));
      this.y += dt * VoyageDeLEau.VITESSE * (this.y < 0 ? 0.6 : VoyageDeLEau.LENTEUR[c[3]] || 0.85);
      if (this.y >= fond) {
        this.st0 = 'lat';
        G.tt = 0;
        if (!G.tree) {
          Sons.bruit('plip', G.p);
          loupe.noter('utgoutte', G.p);
        }
      }
    } else if (this.st0 === 'lat') {
      if (G.st === 'seve') {
        this.st0 = 'monte';
        this.t = 0;
        Sons.bruit('soin', G.p);
        loupe.noter('utbue', G.p);
      } else if (G.st !== 'nappe') {
        this.st0 = 'sort';
        this.t = 0;
      }
      /* près de la rivière, l'eau remonte vers le jour */
      const w = G.way && G.way[G.way.length - 1],
        loin = G.tree || !w ? 1 : Sphere.adoucir(0.01, 0.09, Sphere.distance(w, G.p)),
        but = (G.tree ? VoyageDeLEau.RACINES : lerp(0.35, VoyageDeLEau.nappe(ici), loin)) + 0.05 * Math.sin(this.t * 0.9);
      this.y += clamp(but - this.y, -0.45 * dt, 0.45 * dt);
    } else {
      this.y += clamp((this.st0 === 'monte' ? -0.8 : -0.02) - this.y, -0.5 * dt, 0.5 * dt);
      if (this.t > (this.st0 === 'monte' ? 3.6 : 2.4)) return this.finir(1);
    }
    /* on a touché la réglette : la profondeur est à nous un moment */
    if (loupe.P !== this.regle) this.libre = 4;
    this.libre = Math.max(0, this.libre - dt);
    if (!this.libre) loupe.P = clamp(this.y + 0.1, loupe.cime(), Loupe.FOND);
    this.regle = loupe.P;
  }

  /* dans le verre : la goutte, une lueur autour d'elle, et le chemin mouillé qu'elle laisse */
  peindre(H, now) {
    if (!this.on || !loupe.lieu) return;
    const M = H.monde,
      x = clamp(_na.copy(this.G.p).sub(loupe.lieu).dot(loupe.droite) / loupe.rayon + 0.07 * Math.sin(this.y * 5), -0.8, 0.8),
      y = M.sommet(x) - this.y,
      T = this.T,
      d = T[T.length - 1];
    if (!d || Math.hypot(d[0] - x - M.glisse, d[1] - y) > 0.055) {
      T.push([x + M.glisse, y]);
      if (T.length > 26) T.shift();
    }
    H.dy = 0;
    T.forEach(([u, v], i) => {
      if (Math.abs(u - M.glisse) < 1.1 && v < M.sommet(u - M.glisse) - 0.02)
        H.poser('traceDEau', 26, 0, u - M.glisse, v, 0.05, 0.01 + (0.018 * i) / T.length, 0, 0, 0, VoyageDeLEau.BLEU);
    });
    const s = 1 + 0.07 * Math.sin(now * 3);
    H.poser('perleDEau', 1, 0.012, x, y, 0.16, 1.1 * s, 0.25 * Math.sin(now * 0.8), 0.12 * Math.sin(now * 1.7), 0);
  }
}
const voyageDeLEau = new VoyageDeLEau();
voyageDeLEau.brancher();
