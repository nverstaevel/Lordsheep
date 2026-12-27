/* ================= v197 : le voyage de l'eau =================
   La goutte que l'on suit s'enfonce : on descend avec elle, entre les cailloux et les racines, jusqu'à la nappe. Elle glisse sous les voisins, puis ressort au bord de la rivière. */
class VoyageDeLEau extends Systeme {
  on = 0;
  G = null;
  d = 1;
  st = { fini: 0, bu: 0, quitte: 0 };

  constructor() {
    super('VE');
  }

  recommencer() {
    this.on = 0;
  }

  dessiner(rdt) {
    this.dessinerVe(rdt);
  }

  entre(G) {
    if (
      this.on ||
      sousLaTerre.on ||
      sousLaTerre.k > 0 ||
      plongee.on ||
      relief.play ||
      anneeEntiere.on ||
      guideDiscret.on ||
      histoires.on ||
      chargement.on ||
      document.body.classList.contains('photo') ||
      albumDePhotos.on ||
      !$('czPanel').hidden
    )
      return;
    const t = G.tree,
      p = t ? t.p : utPres(G.p);
    if (!p || Planete.estPolaire(p) || !ssOuvre(p)) return;
    const D = G.way && G.way.length ? G.way[G.way.length - 1].clone() : null;
    if (!D) return;
    Object.assign(this, { on: 1, G, d: 1, x: 0, y: -0.1, vx: 0, st0: 'desc', n: 0, t: 0, T: [], tree: t ? 1 : 0, D, libre: 0, Q: null });
    sousLaTerre.K = null;
    sousLaTerre.pr = null;
    const fe = confortDeVue.fol;
    if (!sousLaTerre.entrer(p.clone())) {
      this.on = 0;
      return;
    }
    sousLaTerre.fe = null;
    if (confortDeVue.fol !== fe && !fe) confortDeVue.fol = null;
    if (t && sousLaTerre.K.k !== 'racine') this.tree = 0;
    UTM.ax.copy(D).addScaledVector(UTM.o, -D.dot(UTM.o));
    if (UTM.ax.lengthSq() < 1e-6) UTM.ax.copy(randT0(UTM.o));
    UTM.ax.normalize();
    UTM.sens = 1;
    const r = veRive(D);
    if (r) UTM.L.set(2, ['rive', r]);
    this.x = this.porte(sousLaTerre.K);
    this.y = sousLaTerre.sol(this.x) - 0.06;
    vePose(sousLaTerre.K);
    sousLaTerre.X = sousLaTerre.x = this.x;
    sousLaTerre.Y = sousLaTerre.y = 0.1;
    sousLaTerre.Z = 1.9;
    sousLaTerre.borner();
  }

  /* entrer là où la terre est pleine, pas dans un terrier */
  porte(P) {
    if (this.tree) return 0.34;
    let b = 0,
      bs = -1;
    for (let x = -0.8; x <= 0.81; x += 0.2) {
      let s = Math.random() * 0.3;
      for (let y = 0.15; y < 1.3; y += 0.15) if (!P.dans || !P.dans(x, y, 0.05)) s++;
      if (ssMouille(x)) s = -9;
      if (s > bs) {
        bs = s;
        b = x;
      }
    }
    return b;
  }

  finir(ok) {
    if (!this.on) return;
    const G = this.G;
    this.on = 0;
    this.st[ok ? (this.tree ? 'bu' : 'fini') : 'quitte']++;
    if (sousLaTerre.K) sousLaTerre.K.B = sousLaTerre.K.B.filter(b => b.k !== 'goutteV');
    if (ok) {
      G.p.copy(this.D);
      G.way = [];
    }
    if (sousLaTerre.on) sousLaTerre.sortir();
    if (eauDuMonde.G === G) {
      G.lost = 0;
      G.tt = 0;
      Regard.suivre({ p: G.p, k: 'goutte', t: G.t });
      confortDeVue.zd = 14;
    }
  }

  /* le long des racines, vers le tronc */
  racine(P) {
    let b = null,
      bd = 9;
    for (const Q of P.ra)
      for (let i = 1; i < Q.length; i++) {
        const d = Math.hypot(Q[i][0] - this.x, (Q[i][1] - this.y) * 0.8);
        if (d < bd) {
          bd = d;
          b = [Q, i];
        }
      }
    if (!b) return null;
    const L = [];
    let [Q, i] = b;
    for (let n = 0; n < 6; n++) {
      for (; i >= 0; i--) L.push([Q[i][0], Q[i][1]]);
      const o = Q[0];
      if (o[1] < 0.09) break;
      let m = null,
        md = 9;
      for (const q of P.ra)
        if (q !== Q)
          q.forEach((a, j) => {
            const d = Math.hypot(a[0] - o[0], a[1] - o[1]);
            if (d < md) {
              md = d;
              m = [q, j];
            }
          });
      if (!m || md > 0.12) break;
      [Q, i] = m;
    }
    L.push([0, 0.02], [0, -0.55]);
    return L;
  }

  dessinerVe(rdt) {
    if (!this.on) return;
    const P = sousLaTerre.K,
      G = this.G;
    if (!sousLaTerre.on || !P || eauDuMonde.G !== G) return this.finir(0);
    G.lost = 0;
    if (sousLaTerre.k < 0.8 || enPause) return;
    const dt = Math.min(0.05, rdt),
      d = this.d;
    contemplation.idle = 0;
    this.t += dt;
    this.libre = Math.max(0, this.libre - dt);
    const nap = veNap();
    if (this.st0 === 'desc') {
      let v = 0.085,
        p = Math.sin(this.t * 1.7) * 0.02;
      for (const q of P.pi) {
        const a = this.x - q[0],
          b = this.y - q[1],
          l = Math.hypot(a, b);
        if (l < q[2] + 0.035 && b < q[2] * 0.6) {
          p += (a >= 0 ? 1 : -1) * 0.13 * (1 - l / (q[2] + 0.035)) + (a >= 0 ? 0.05 : -0.05);
          v *= 0.45;
        }
      }
      if (P.dans && P.dans(this.x, this.y, 0)) v = 0.4;
      this.vx += (p - this.vx) * Math.min(1, dt * 6);
      this.x += this.vx * dt * 2;
      this.y += v * dt;
      if (this.tree && this.y > 0.42) {
        this.Q = this.racine(P);
        this.st0 = this.Q ? 'rac' : 'desc';
        if (!this.Q) this.tree = 0;
        else {
          this.i = 0;
          Sons.bruit('soin', P.p);
        }
      } else if (this.y >= nap) {
        this.st0 = 'lat';
        Sons.bruit('plip', P.p);
        sousLaTerre.noter('utgoutte', P.p);
      }
    } else if (this.st0 === 'rac') {
      const q = this.Q[this.i],
        a = q[0] - this.x,
        b = q[1] - this.y,
        l = Math.hypot(a, b),
        s = 0.15 * dt;
      if (l < s) {
        if (++this.i >= this.Q.length) {
          sousLaTerre.noter('utbue', P.p);
          return this.finir(1);
        }
      } else {
        this.x += (a / l) * s;
        this.y += (b / l) * s;
      }
    } else if (this.st0 === 'lat') {
      if (!UTM.an) this.x += 0.24 * dt * d;
      this.y += (nap + 0.035 * Math.sin(this.t * 0.9) - this.y) * Math.min(1, dt * 2);
      if (sousLaTerre.rv && this.n && this.x * sousLaTerre.rv.s > sousLaTerre.rv.x0 - 0.25) {
        this.st0 = 'sort';
        this.t = 0;
      } else if (!UTM.an && this.x * d > largeurDuDessous - 0.3) {
        if (this.n >= 3 || !utVoisin(d)) return this.finir(1);
        this.n++;
        this.x -= d * (2 * largeurDuDessous - UTMP);
        UTM.o0 = 0;
        P.B = P.B.filter(b => b.k !== 'goutteV');
        vePose(sousLaTerre.K);
        this.T = [];
        const w = innerWidth / 2 / sousLaTerre.vue();
        UTM.an.X = clamp(this.x, -largeurDuDessous + w, largeurDuDessous - w);
      }
    } else {
      const x = sousLaTerre.rv ? sousLaTerre.rv.s * (sousLaTerre.rv.x0 + 0.42) : this.x,
        k = Math.min(1, dt * 0.8);
      this.x += (x - this.x) * k;
      this.y += (0.16 - this.y) * k;
      if (this.t > 4.2) return this.finir(1);
    }
    this.T.push([this.x, this.y]);
    if (this.T.length > 90) this.T.shift();
    if (!UTM.an && !this.libre) {
      const k = Math.min(1, dt * 2.4);
      sousLaTerre.X += (this.x - sousLaTerre.X) * k;
      sousLaTerre.Y += (this.y + (this.st0 === 'desc' ? 0.12 : -0.12) - sousLaTerre.Y) * k;
      sousLaTerre.Z += (1.9 - sousLaTerre.Z) * Math.min(1, dt);
      sousLaTerre.borner();
    }
    sousLaTerre.id = 0;
  }
}
const voyageDeLEau = new VoyageDeLEau();

/* un endroit au sec, tout près de l'eau */
function veRive(D) {
  for (let o = 0.012; o < 0.09; o += 0.012)
    for (let i = 0; i < 10; i++) {
      const q = Sphere.decaler(D, o, (i * TAU) / 10 + o * 9, new V3());
      if (
        Planete.altitude(q) > NIVEAU_DES_TERRES + 0.002 &&
        Planete.paysDuSousSol(q) !== 'mer' &&
        Planete.paysDuSousSol(q) !== 'eau' &&
        Planete.pays(q) !== 'mer' &&
        Planete.pays(q) !== 'eau'
      ) {
        const e = ssEau(q);
        if (e && e[0] < 0.05) return q;
      }
    }
  return null;
}

function vePose(P) {
  if (!P.B.some(b => b.k === 'goutteV')) P.B.push({ k: 'goutteV' });
}
const veNap = () => Math.min(sousLaTerre.nape + 0.06, hauteurDuDessous - 0.16);

SSH.goutteV = (b, P, g, dt, now, h) => {
  if (!voyageDeLEau.on || P !== sousLaTerre.K) return;
  for (let i = 0; i < voyageDeLEau.T.length; i += 5) {
    const [x, y] = voyageDeLEau.T[i],
      k = i / voyageDeLEau.T.length;
    ovaleALEncre(g, x, y, 0.012 * k, 0.014 * k, 0, '#8fd6f470', 0);
  }
  const x = voyageDeLEau.x,
    y = voyageDeLEau.y,
    G = g.createRadialGradient(x, y, 0.01, x, y, 0.15);
  G.addColorStop(0, '#c8f0ff90');
  G.addColorStop(1, '#c8f0ff00');
  g.fillStyle = G;
  g.fillRect(x - 0.15, y - 0.15, 0.3, 0.3);
  const s = 1 + 0.06 * Math.sin(now * 3),
    e = voyageDeLEau.st0 === 'desc' ? 1 : 0.6;
  g.beginPath();
  g.moveTo(x, y - 0.05 * e * s);
  g.bezierCurveTo(x + 0.012, y - 0.026, x + 0.03 * s, y - 0.012, x + 0.03 * s, y + 0.008);
  g.arc(x, y + 0.008, 0.03 * s, 0, Math.PI);
  g.bezierCurveTo(x - 0.03 * s, y - 0.012, x - 0.012, y - 0.026, x, y - 0.05 * e * s);
  g.fillStyle = '#2a9df0';
  g.fill();
  g.strokeStyle = ENCRE;
  g.lineWidth = 0.006;
  g.stroke();
  ovaleALEncre(g, x - 0.011, y + 0.001, 0.006, 0.009, 0.3, '#e8f8ff', 0);
  h('goutteV', x, y, 0.06);
};
UTTX.goutteV = 'La goutte. Elle n’est pas pressée';
voyageDeLEau.brancher();
document.head.insertAdjacentHTML('beforeend', '<style>body.ut #cyc{display:none}</style>');
