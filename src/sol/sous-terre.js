/* ================= v122 : sous la terre =================
   On zoome dans l'herbe, on zoome encore, et le sol s'ouvre : une grande coupe dessinée à l'encre. Un terrier, une fourmilière, les racines d'un arbre, ou simplement la terre.
   Elle suit les saisons, l'heure et la pluie. On dézoome pour remonter. */
class SousLaTerre extends Systeme {
  on = 0;
  k = 0;
  ac = 0;
  x = 0;
  y = 0.6;
  z = 1.2;
  Z = 1.2;
  X = 0;
  Y = 0.6;
  K = null;
  hit = [];
  t = 0;
  st = {};
  lock = 0;
  dit = {};

  constructor() {
    super('UT');
  }

  dessiner(rdt, now) {
    if (!utLeve(rdt)) {
      if (!utC.hidden) {
        utC.hidden = true;
        document.body.classList.remove('ut');
      }
      return;
    }
    if (utC.hidden) utC.hidden = false;
    if (!enContemplation() || relief.play) {
      this.on = this.k = 0;
    }
    this.lock = Math.max(0, this.lock - rdt);
    this.k = clamp(this.k + ((this.on ? 1 : -1.3) * rdt) / 0.9, 0, 1);
    if (!this.on && this.k <= 0 && !(this.pe > 0)) {
      utC.hidden = true;
      document.body.classList.remove('ut');
      this.K = null;
      this.pr = null;
      this.ac = 0;
      return;
    }
    const P = this.K,
      dt = enPause ? 0 : Math.min(0.05, rdt);
    this.id += rdt;
    if (P.fosse) {
      if (this.on && this.id > 5 && contemplation.balade && !enPause) merProfonde.attendre(rdt);
    } else if (this.on && this.id > 9 && contemplation.balade && !enPause) {
      if (this.id > 38 && !UTM.an) {
        this.id = 9.1;
        utVoisin(UTM.sens);
      }
      const L = P.N.filter(o => o.rx).concat([{ x: 0, y: 0.3 }]),
        o = L[Math.floor(this.id / 9) % L.length];
      this.X += (o.x - this.X) * rdt * 0.25;
      this.Y += (o.y - this.Y) * rdt * 0.25;
      this.Z += (1.75 - this.Z) * rdt * 0.2;
      this.borner();
    }
    if ((this.rt -= rdt) <= 0) {
      this.rt = 1.5;
      this.pluie = Planete.pleut(P.p);
      this.neige = clamp(ecosysteme.snow * (1 - climats.aleatoire(P.p)), 0, 1);
      const c = this.etat();
      if (c !== this.key) {
        this.key = c;
        this.fond(P);
      }
    }
    const e = Math.min(1, rdt * 4);
    this.x += (this.X - this.x) * e;
    this.y += (this.Y - this.y) * e;
    this.z += (this.Z - this.z) * Math.min(1, rdt * 2.6);
    const W = innerWidth,
      Hh = innerHeight,
      r = Math.min(devicePixelRatio || 1, 2),
      cw = Math.round(W * r),
      ch = Math.round(Hh * r);
    if (utC.width !== cw || utC.height !== ch) {
      utC.width = cw;
      utC.height = ch;
    }
    const s = this.vue(),
      w = W / 2 / s,
      h = Hh / 2 / s,
      X = clamp(this.x, -largeurDuDessous + w, largeurDuDessous - w),
      Y = clamp(this.y, -echelleDuDessous + h, (P.prof || hauteurDuDessous) - h),
      g = utG;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, cw, ch);
    g.setTransform(s * r, 0, 0, s * r, (W / 2 - X * s) * r, (Hh / 2 - Y * s) * r);
    g.lineCap = g.lineJoin = 'round';
    g.imageSmoothingEnabled = true;
    if (UTM.an) {
      utGlisse(g, P, rdt, dt, now, s, r, W, Hh, Y);
      this.y = Y;
    } else {
      if (P.fosse) {
        P.vy0 = Y - h;
        P.vy1 = Y + h;
        merProfonde.ciel(g, P, now, Y, h);
      } else {
        this.ciel(g, P, now);
        g.drawImage(utB, -largeurDuDessous, -echelleDuDessous, largeurDuDessous * 2, hauteurDuDessous + echelleDuDessous);
      }
      this.hit.length = 0;
      sousSolsHabites.peindre(P, g, dt, now);
      this.habitants(P, g, dt, now);
      sousSolsHabites.vie(P, g, dt, now);
      this.x = X;
      this.y = Y;
    }
    /* l'heure se lit aussi dessous : plus sombre la nuit, une lanterne au centre */
    const n = P.fosse ? 0 : clamp((0.05 - P.p.dot(directionDuSoleil)) / 0.25, 0, 1);
    g.setTransform(r, 0, 0, r, 0, 0);
    if (P.fosse) merProfonde.jauge(g, P, W, Hh, r);
    if (n > 0.02) {
      const G = g.createRadialGradient(W / 2, Hh * 0.52, Math.min(W, Hh) * 0.25, W / 2, Hh * 0.52, Math.max(W, Hh) * 0.75);
      G.addColorStop(0, `rgba(16,18,46,${0.12 * n})`);
      G.addColorStop(1, `rgba(12,14,40,${0.6 * n})`);
      g.fillStyle = G;
      g.fillRect(0, 0, W, Hh);
    }
    utMFleches(g, W, Hh, rdt, now);
    utMonte();
  }

  recommencer() {
    this.on = 0;
    this.k = 0;
    utC.hidden = true;
    document.body.classList.remove('ut');
    this.K = null;
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  sol(x) {
    return 0.028 * Math.sin(x * 3.1 + this.ph) + 0.016 * Math.sin(x * 7.7 + this.ph * 2) + (this.rv ? ssRive(x) : 0);
  }

  fond(P) {
    if (P.fosse) return;
    vieSurLeTempsLong.pousser(P);
    const q = SUR_TELEPHONE ? 620 : 760,
      W = Math.round(largeurDuDessous * 2 * q),
      Hh = Math.round((hauteurDuDessous + echelleDuDessous) * q),
      g = utB.getContext('2d'),
      si = ecosysteme.si,
      C = UTT[P.pays] || UTT.herbe,
      r = meGraine(77 + Math.round(this.ph * 1e3)),
      n = (a, b) => a + (b - a) * r();
    if (utB.width !== W) {
      utB.width = W;
      utB.height = Hh;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, Hh);
    g.setTransform(q, 0, 0, q, largeurDuDessous * q, echelleDuDessous * q);
    g.lineJoin = g.lineCap = 'round';
    if (SSX[P.k]) return ssPeint(P, g, n, si);
    ssLoin(P, g, n);
    const bord = () => {
      g.beginPath();
      g.moveTo(-largeurDuDessous, hauteurDuDessous);
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.05) g.lineTo(x, this.sol(x));
      g.lineTo(largeurDuDessous, hauteurDuDessous);
      g.closePath();
    };
    g.save();
    bord();
    g.fillStyle = C[1];
    g.fill();
    g.clip();
    const couche = (y0, amp, c, f) => {
      g.beginPath();
      g.moveTo(-largeurDuDessous, hauteurDuDessous + 0.1);
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.07)
        g.lineTo(x, y0 + (f < 4 ? x * P.inc : 0) + amp * Math.sin(x * f + y0 * 9) + amp * 0.5 * Math.sin(x * f * 2.6 + y0 * 4));
      g.lineTo(largeurDuDessous, hauteurDuDessous + 0.1);
      g.closePath();
      g.fillStyle = c;
      g.fill();
    };
    g.strokeStyle = C[0];
    g.lineWidth = 0.23;
    g.beginPath();
    for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.05) g.lineTo(x, this.sol(x));
    g.stroke();
    ssCouches(P, g, couche, C, n);
    const nape = hauteurDuDessous - 0.3 - 0.16 * this.eau - P.nap;
    couche(nape, 0.012, '#5aa4c4', 5);
    couche(nape + 0.035, 0.012, '#4a8fb4', 6);
    this.nape = nape;
    /* le grain, en trame, comme sur les planches */
    for (let i = 0; i < 1500; i++) {
      const x = n(-largeurDuDessous, largeurDuDessous),
        y = n(0.05, nape - 0.03);
      g.fillStyle = r() < 0.5 ? '#0000001c' : '#ffffff1f';
      const s = n(0.002, 0.007);
      g.fillRect(x, y, s * 1.6, s);
    }
    if (si === 1 && this.eau < 0.5) {
      g.strokeStyle = '#3a261866';
      for (let i = 0; i < 22; i++) {
        let x = n(-largeurDuDessous, largeurDuDessous),
          y = this.sol(x);
        g.lineWidth = n(0.004, 0.009);
        g.beginPath();
        g.moveTo(x, y);
        for (let j = 0; j < 4; j++) g.lineTo((x += n(-0.02, 0.02)), (y += n(0.03, 0.06)));
        g.stroke();
      }
    }
    for (const [x, y, s, a, k] of P.pi) {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.beginPath();
      g.ellipse(0, 0, s * 1.25, s * 0.85, 0, 0, TAU);
      g.fillStyle = ['#b8b0a4', '#9c948c', '#d0c6b4'][Math.floor(k * 3)];
      g.fill();
      g.lineWidth = 0.006;
      g.strokeStyle = ENCRE;
      g.stroke();
      g.beginPath();
      g.ellipse(-s * 0.3, -s * 0.25, s * 0.5, s * 0.22, 0, 0, TAU);
      g.fillStyle = '#ffffff50';
      g.fill();
      g.restore();
      if (y > nape) continue;
    }
    /* herbes et leurs racines fines */
    g.strokeStyle = '#e8d8b088';
    for (let i = 0; i < (P.pays === 'sable' ? 6 : P.pays === 'mont' ? 40 : 90); i++) {
      let x = n(-largeurDuDessous, largeurDuDessous),
        y = this.sol(x);
      g.lineWidth = 0.0035;
      const l = n(0.05, 0.2) * (si === 3 ? 0.7 : 1);
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + n(-0.02, 0.02), y + l * 0.5, x + n(-0.05, 0.05), y + l);
      g.stroke();
    }
    /* les galeries : l'encre d'abord, puis le creux */
    const trous = (w, c) => {
      g.strokeStyle = g.fillStyle = c;
      for (const e of P.E) {
        const a = P.N[e.a],
          b = P.N[e.b];
        g.lineWidth = e.w * 2 + w;
        g.beginPath();
        g.moveTo(a.x, a.y);
        for (let t = 0.08; t < 1.01; t += 0.08) {
          const [x, y] = utLe(P, e, Math.min(1, t));
          g.lineTo(x, y);
        }
        g.stroke();
      }
      for (const o of P.N)
        if (o.rx) {
          g.beginPath();
          g.ellipse(o.x, o.y, o.rx + w / 2, o.ry + w / 2, 0, 0, TAU);
          g.fill();
        }
    };
    trous(0.03, ENCRE);
    trous(0, P.pays === 'mont' ? '#2c2b32' : '#3a2618');
    trous(-0.022, P.pays === 'mont' ? '#3d3c46' : '#4c3422');
    for (const o of P.N)
      if (o.rx) {
        const s = o.rx,
          G = g.createRadialGradient(o.x, o.y + o.ry * 0.3, 0, o.x, o.y, s);
        G.addColorStop(0, P.pays === 'mont' ? '#6a6c7a90' : '#7a563699');
        G.addColorStop(1, P.pays === 'mont' ? '#6a6c7a00' : '#7a563600');
        g.fillStyle = G;
        g.beginPath();
        g.ellipse(o.x, o.y, o.rx, o.ry, 0, 0, TAU);
        g.fill();
      }
    ssChambres(P, g, n);
    ssPierre(P, g, n);
    /* litières */
    const foin = (o, c, k = 60) => {
      for (let i = 0; i < k; i++) {
        const a = n(0.12, Math.PI - 0.12),
          x = o.x + Math.cos(a) * o.rx * n(0.2, 0.92),
          y = o.y + o.ry * n(0.55, 0.92) * Math.sin(Math.max(0.5, a > 1.57 ? Math.PI - a : a));
        g.strokeStyle = c[i % c.length];
        g.lineWidth = 0.006;
        g.beginPath();
        g.moveTo(x - n(0.015, 0.03), y + n(-0.008, 0.008));
        g.lineTo(x + n(0.015, 0.03), y + n(-0.008, 0.008));
        g.stroke();
      }
    };
    for (const o of P.N) {
      if (['nid', 'dort', 'dort2', 'foin', 'chambre', 'taupe'].includes(o.u))
        foin(
          o,
          o.u === 'nid' ? ['#e8dcc0', '#d8c490', '#f4ecd8'] : ['#d8b860', '#c09a48', '#a8a850'],
          o.u === 'chambre' || o.u === 'foin' ? 120 : 60
        );
      const dot = (c, k, s, f = 1) => {
        for (let i = 0; i < k; i++) {
          const a = n(0, Math.PI),
            q = Math.sqrt(r()),
            x = o.x + Math.cos(a) * o.rx * 0.82 * q,
            y = o.y + o.ry * (0.75 - 0.5 * r() * (1 - q * 0.3));
          g.beginPath();
          g.ellipse(x, y, s * f, s, n(-0.5, 0.5), 0, TAU);
          g.fillStyle = c[i % c.length];
          g.fill();
          g.lineWidth = 0.0028;
          g.strokeStyle = ENCRE;
          g.stroke();
        }
      };
      if (o.u === 'graines') dot(['#d8a048', '#b87838', '#e8c878', '#8a5a34'], [22, 12, 46, 34][si], 0.0085, 1.4);
      if (o.u === 'larves') dot(['#fff6e0', '#f4e6c4'], [30, 34, 10, 0][si], 0.0085, 1.7);
      if (o.u === 'oeufs') dot(['#ffffff', '#f6f0e4'], [40, 32, 6, 0][si], 0.0052, 1.35);
      if (o.u === 'garde') {
        dot(['#c87a6a', '#d88e7c'], 5, 0.012, 2);
      }
    }
    for (const Q of P.ra)
      for (const [w, c] of [
        [0.012, ENCRE],
        [0, ssTronc(P)]
      ]) {
        for (let i = 1; i < Q.length; i++) {
          g.strokeStyle = c;
          g.lineWidth = Math.max(0.003, Q[i - 1][2]) + w;
          g.beginPath();
          g.moveTo(Q[i - 1][0], Q[i - 1][1]);
          g.lineTo(Q[i][0], Q[i][1]);
          g.stroke();
        }
      }
    if (si === 3) {
      const G = g.createLinearGradient(0, 0, 0, 0.34);
      G.addColorStop(0, '#e6f4ffb0');
      G.addColorStop(0.6, '#cfe8f84a');
      G.addColorStop(1, '#cfe8f800');
      g.fillStyle = G;
      g.fillRect(-largeurDuDessous, -0.1, largeurDuDessous * 2, 0.5);
      g.strokeStyle = '#ffffffc0';
      g.lineWidth = 0.004;
      for (let i = 0; i < 46; i++) {
        const x = n(-largeurDuDessous, largeurDuDessous),
          y = n(0.05, 0.2),
          s = n(0.008, 0.017);
        for (let j = 0; j < 3; j++) {
          const a = j * 1.047;
          g.beginPath();
          g.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s);
          g.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
          g.stroke();
        }
      }
    }
    {
      const G = g.createLinearGradient(0, 0.3, 0, hauteurDuDessous);
      G.addColorStop(0, '#1a0e0800');
      G.addColorStop(1, '#1a0e0870');
      g.fillStyle = G;
      g.fillRect(-largeurDuDessous, 0, largeurDuDessous * 2, hauteurDuDessous);
    }
    g.restore();
    /* la surface */
    const ne = this.neige,
      sec = P.pays === 'sable' || P.pays === 'rouge',
      SB = SSB[P.pays],
      vert =
        (si < 3 && SB[2]) ||
        (si === 0
          ? ['#7cc84e', '#94d862', '#62b244']
          : si === 1
            ? P.pays === 'savane'
              ? ['#d8b850', '#c8a844', '#e4cc6c']
              : ['#6ab84a', '#8cc450', '#a8c858']
            : si === 2
              ? ['#b8a848', '#c89a40', '#98a84c']
              : ['#a8a070', '#b8ac80', '#98946c']);
    if (P.k === 'fourmi') {
      for (const [w, c] of [
        [0.012, ENCRE],
        [0, '#a87848']
      ]) {
        g.beginPath();
        g.moveTo(-0.36 - w, 0.055);
        g.quadraticCurveTo(-0.12, -0.2 - w * 1.5, 0, -0.2 - w * 1.5);
        g.quadraticCurveTo(0.12, -0.2 - w * 1.5, 0.36 + w, 0.055);
        g.closePath();
        g.fillStyle = c;
        g.fill();
      }
      for (let i = 0; i < 150; i++) {
        const x = n(-0.29, 0.29),
          y = -0.19 * (1 - Math.pow(Math.abs(x) / 0.33, 1.4)) * n(0.1, 0.98);
        g.strokeStyle = ['#6b4a2c', '#c89a60', '#8a5f38', '#5a7a3a'][i % 4];
        g.lineWidth = 0.005;
        g.beginPath();
        const a = n(-0.6, 0.6);
        g.moveTo(x - 0.018 * Math.cos(a), y - 0.018 * Math.sin(a));
        g.lineTo(x + 0.018 * Math.cos(a), y + 0.018 * Math.sin(a));
        g.stroke();
      }
      g.fillStyle = '#2a1a10';
      g.beginPath();
      g.ellipse(0, -0.13, 0.02, 0.013, 0, 0, TAU);
      g.fill();
    }
    if (P.tr) {
      for (const [w, c] of [
        [0.024, ENCRE],
        [0, ssTronc(P)]
      ]) {
        g.beginPath();
        g.moveTo(-0.15 - w / 2, 0.06);
        g.quadraticCurveTo(-0.075 - w / 2, -0.05, -0.07 - w / 2, -echelleDuDessous - 0.1);
        g.lineTo(0.07 + w / 2, -echelleDuDessous - 0.1);
        g.quadraticCurveTo(0.075 + w / 2, -0.05, 0.15 + w / 2, 0.06);
        g.quadraticCurveTo(0, 0.13, -0.15 - w / 2, 0.06);
        g.closePath();
        g.fillStyle = c;
        g.fill();
      }
      g.strokeStyle = '#5a3a2288';
      g.lineWidth = 0.007;
      for (let i = 0; i < 9; i++) {
        const x = -0.055 + i * 0.0135;
        g.beginPath();
        g.moveTo(x * 1.6, 0.02);
        g.quadraticCurveTo(x, -0.1, x, -echelleDuDessous);
        g.stroke();
      }
    }
    const D = P.E.length && P.k !== 'fourmi' ? P.N.filter(o => !o.rx && o.y < 0.1) : [];
    for (let i = 0; i < SB[0]; i++) {
      const x = n(-largeurDuDessous, largeurDuDessous),
        y = this.sol(x) + 0.008;
      if (D.some(o => Math.abs(o.x - x) < 0.06) || (P.tr && Math.abs(x) < 0.1) || (P.k === 'fourmi' && Math.abs(x) < 0.31)) continue;
      if (ssMouille(x)) continue;
      const hh = n(0.03, 0.085) * SB[1] * (si === 3 ? 0.75 : 1),
        l = n(-0.025, 0.025),
        c = vert[i % 3];
      g.fillStyle = c;
      g.strokeStyle = ENCRE;
      g.lineWidth = 0.003;
      g.beginPath();
      g.moveTo(x - 0.005, y);
      g.quadraticCurveTo(x + l * 0.2, y - hh * 0.6, x + l, y - hh);
      g.quadraticCurveTo(x + l * 0.4 + 0.007, y - hh * 0.5, x + 0.006, y);
      g.closePath();
      g.fill();
      if (i % 2) g.stroke();
    }
    g.strokeStyle = ENCRE;
    g.lineWidth = 0.011;
    {
      let dn = 0;
      g.beginPath();
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.02) {
        if (D.some(o => Math.abs(o.x - x) < 0.055) || (P.tr && Math.abs(x) < 0.13) || (P.k === 'fourmi' && Math.abs(x) < 0.34)) {
          dn = 0;
          continue;
        }
        dn ? g.lineTo(x, this.sol(x)) : g.moveTo(x, this.sol(x));
        dn = 1;
      }
      g.stroke();
    }
    if (si === 2 && ['herbe', 'foret'].includes(P.pays))
      for (let i = 0; i < 90; i++) {
        const x = n(-largeurDuDessous, largeurDuDessous),
          y = this.sol(x) - n(0, 0.02);
        if (ssMouille(x)) continue;
        g.save();
        g.translate(x, y);
        g.rotate(n(-0.5, 0.5));
        g.fillStyle = ['#e8822e', '#e0b030', '#c8552a', '#a86a34'][i % 4];
        g.strokeStyle = ENCRE;
        g.lineWidth = 0.003;
        g.beginPath();
        g.ellipse(0, 0, 0.02, 0.009, 0, 0, TAU);
        g.fill();
        g.stroke();
        g.restore();
      }
    ssDecor(P, g, n, si);
    if (ne > 0.05 && !this.rv) {
      g.beginPath();
      g.moveTo(-largeurDuDessous, this.sol(-largeurDuDessous) + 0.02);
      const hh = 0.075 * ne;
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.04)
        g.lineTo(x, this.sol(x) - hh * (0.75 + 0.25 * Math.sin(x * 9)) * (D.some(o => Math.abs(o.x - x) < 0.08) ? 0.1 : 1));
      for (let x = largeurDuDessous; x >= -largeurDuDessous; x -= 0.04) g.lineTo(x, this.sol(x) + 0.012);
      g.closePath();
      g.fillStyle = '#f8fcff';
      g.fill();
      g.lineWidth = 0.007;
      g.strokeStyle = ENCRE;
      g.stroke();
    }
  }

  ver(g, b, now, dt) {
    const pr = ecosysteme.si === 3 ? 0.95 : ecosysteme.si === 1 && this.eau < 0.5 ? 0.7 : 0,
      but = b.y0 + pr,
      v = pr && Math.abs(b.y - but) < 0.05 ? 0.15 : 1;
    b.a += (Math.sin(now * 0.35 + b.ph) * 0.9 + clamp((but - b.y) * 4, -1.2, 1.2) * Math.cos(b.a)) * dt * v;
    if (Math.abs(b.x) > 1.2) b.a += dt * Math.sign(b.x) * Math.sin(b.a) * 2 * (Math.cos(b.a) * b.x > 0 ? 1 : 0) + dt * 0.5;
    const de = this.K.dans(b.x + Math.cos(b.a) * 0.03, b.y + Math.sin(b.a) * 0.03, 0.012);
    if (de) b.a += dt * 2.6 * (b.ph > 4.5 ? 1 : -1);
    const sp = de ? 0 : 0.013 * v * (0.6 + 0.6 * Math.sin(now * 2 + b.ph));
    b.x += Math.cos(b.a) * sp * dt * 2;
    b.y = clamp(b.y + Math.sin(b.a) * sp * dt * 2, 0.1, this.nape - 0.1);
    if (!b.H.length) for (let i = 0; i < 14; i++) b.H.push([b.x - (Math.cos(b.a) * i * b.l) / 13, b.y - (Math.sin(b.a) * i * b.l) / 13]);
    b.H[0] = [b.x, b.y];
    const e = (b.l / 13) * (1 + 0.12 * Math.sin(now * 2 + b.ph));
    for (let i = 1; i < 14; i++) {
      const p = b.H[i - 1],
        q = b.H[i],
        dx = q[0] - p[0],
        dy = q[1] - p[1],
        d = Math.hypot(dx, dy) || 1e-6;
      b.H[i] = [p[0] + (dx / d) * e, p[1] + (dy / d) * e];
    }
    for (const [w, c] of [
      [0.021, ENCRE],
      [0.0135, '#d98a7c']
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      b.H.forEach((p, i) => {
        const o = 0.004 * Math.sin(i * 1.1 - now * 3 + b.ph);
        i ? g.lineTo(p[0] + o, p[1] + o) : g.moveTo(p[0], p[1]);
      });
      g.stroke();
    }
    g.strokeStyle = '#c06a60';
    g.lineWidth = 0.0145;
    g.beginPath();
    g.moveTo(...b.H[4]);
    g.lineTo(...b.H[5]);
    g.stroke();
  }

  habitants(P, g, dt, now) {
    const si = ecosysteme.si,
      hv = si === 3,
      jour = P.p.dot(directionDuSoleil) > 0,
      h = (k, x, y, r) => this.hit.push([k, x, y, r]),
      pas = b => {
        const e = P.E[b.e];
        b.t += (b.d * dt * b.v) / Math.max(0.1, Math.hypot(P.N[e.a].x - P.N[e.b].x, P.N[e.a].y - P.N[e.b].y));
        if (b.t < 0 || b.t > 1) {
          const n = b.t > 1 ? e.b : e.a,
            L = P.E.map((x, i) => i).filter(i => i !== b.e && (P.E[i].a === n || P.E[i].b === n)),
            i = L.length ? pick(L) : b.e;
          b.d = P.E[i].a === n ? 1 : -1;
          b.t = b.d > 0 ? 0 : 1;
          b.e = i;
          return n;
        }
        return -1;
      };
    if (SSX[P.k]) {
      for (const b of P.B) if (SSH[b.k]) SSH[b.k](b, P, g, dt, now, h, pas);
      return;
    }
    /* la pluie qui descend */
    if (this.pluie || (si === 0 && ecosysteme.f < 0.3 && !['sable', 'savane', 'rouge'].includes(P.pays))) {
      this.go = this.go || [];
      if (this.go.length < 26 && Math.random() < dt * 9) {
        const x = rnd(-1, 1);
        this.go.push({ x, y: this.sol(x), v: rnd(0.07, 0.14), ph: rnd(0, 9) });
      }
    }
    if (this.go) {
      this.go = this.go.filter(o => (o.y += o.v * dt * 1.6) < this.nape);
      for (const o of this.go) {
        o.x += Math.sin(o.y * 30 + o.ph) * dt * 0.04;
        utO(g, o.x, o.y, 0.0068, 0.0098, 0, '#8fd6f4', 0.003);
      }
    }
    g.strokeStyle = '#c8eefa90';
    g.lineWidth = 0.005;
    for (let i = 0; i < 7; i++) {
      const x = -1.2 + i * 0.4 + 0.06 * Math.sin(now * 0.4 + i),
        l = 0.06 + 0.03 * Math.sin(now * 0.7 + i * 2);
      g.beginPath();
      g.moveTo(x - l, this.nape + 0.05 + 0.025 * (i % 3));
      g.lineTo(x + l, this.nape + 0.05 + 0.025 * (i % 3));
      g.stroke();
    }
    h('nape', 0, this.nape + 0.14, 0.12);
    for (const [i, m] of P.my.entries()) {
      g.strokeStyle = '#fff4dcb0';
      g.lineWidth = 0.0035;
      g.beginPath();
      g.moveTo(m[0], m[1]);
      g.quadraticCurveTo(m[2], m[3], m[4], m[5]);
      g.stroke();
      const act = hv ? 0.25 : 1,
        t = (now * 0.16 * act + m[6]) % 1,
        u = 1 - t,
        x = u * u * m[0] + 2 * u * t * m[2] + t * t * m[4],
        y = u * u * m[1] + 2 * u * t * m[3] + t * t * m[5];
      g.fillStyle = '#ffeaa040';
      g.beginPath();
      g.arc(x, y, 0.018, 0, TAU);
      g.fill();
      g.fillStyle = '#fff0b8';
      g.beginPath();
      g.arc(x, y, 0.0065, 0, TAU);
      g.fill();
      h('my', x, y, 0.035);
      if (si === 2 && i < 6) {
        const X = -0.75 + i * 0.3 + (i > 2 ? 0.12 : 0),
          Y = this.sol(X),
          s = 0.8 + 0.3 * (i % 3);
        g.strokeStyle = '#fff4dc90';
        g.beginPath();
        g.moveTo(X, Y);
        const q = P.my.reduce((a, b) => (Math.hypot(b[0] - X, b[1]) < Math.hypot(a[0] - X, a[1]) ? b : a));
        g.quadraticCurveTo(X, Y + 0.1, q[0], q[1]);
        g.stroke();
        utO(g, X, Y - 0.02 * s, 0.0095 * s, 0.026 * s, 0, '#f4ead2', 0.004);
        g.beginPath();
        g.ellipse(X, Y - 0.042 * s, 0.034 * s, 0.024 * s, 0, Math.PI, TAU);
        g.closePath();
        g.fillStyle = i % 2 ? '#c8703a' : '#d83a2c';
        g.fill();
        g.lineWidth = 0.005;
        g.strokeStyle = ENCRE;
        g.stroke();
      }
    }
    for (const b of P.B) {
      if (SSH[b.k]) {
        SSH[b.k](b, P, g, dt, now, h, pas);
        continue;
      }
      if (b.k === 'ver') {
        this.ver(g, b, now, dt);
        h('ver', b.x, b.y, 0.06);
        continue;
      }
      if (b.k === 'hanneton') {
        g.lineWidth = 0.036;
        g.strokeStyle = ENCRE;
        const o = 0.15 * Math.sin(now * 0.8 + b.ph);
        g.beginPath();
        g.arc(b.x, b.y, 0.026, 0.6 + o, 4.6 + o);
        g.stroke();
        g.lineWidth = 0.026;
        g.strokeStyle = '#f4e8cc';
        g.stroke();
        utO(g, b.x + 0.026 * Math.cos(0.55 + o), b.y + 0.026 * Math.sin(0.55 + o), 0.013, 0.012, 0, '#c87838', 0.004);
        h('hanneton', b.x, b.y, 0.06);
      } else if (b.k === 'cigale') {
        utO(g, b.x, b.y, 0.05, 0.034, 0, '#3a2618', 0.006);
        if (si === 1 && ecosysteme.f > 0.2) {
          h('cigalevide', b.x, b.y, 0.05);
          continue;
        }
        utO(g, b.x - 0.008, b.y, 0.028, 0.016, 0.1, '#b8763c', 0.005);
        utO(g, b.x + 0.02, b.y - 0.002, 0.011, 0.012, 0, '#a86430', 0.004);
        utO(g, b.x + 0.026, b.y - 0.008, 0.004, 0.004, 0, '#f8e8d0', 0.002);
        g.lineWidth = 0.005;
        g.strokeStyle = '#6b3c1c';
        g.beginPath();
        g.moveTo(b.x + 0.01, b.y + 0.013);
        g.lineTo(b.x + 0.03 + 0.006 * Math.sin(now * 2), b.y + 0.024);
        g.stroke();
        h('cigale', b.x, b.y, 0.06);
      } else if (b.k === 'bulbe') {
        const sy = this.sol(b.x),
          y = sy + b.y,
          k = si === 0 ? clamp(ecosysteme.f / 0.35, 0, 1) : si === 1 ? 1 - ecosysteme.f : hv ? 0.12 : 0;
        g.strokeStyle = '#f0e4c890';
        g.lineWidth = 0.0035;
        for (let i = -2; i < 3; i++) {
          g.beginPath();
          g.moveTo(b.x, y + 0.02);
          g.lineTo(b.x + i * 0.013, y + 0.055 + 0.008 * (i & 1));
          g.stroke();
        }
        utO(g, b.x, y, 0.021, 0.026, 0, '#d8a868', 0.005);
        g.lineWidth = 0.003;
        g.beginPath();
        g.moveTo(b.x - 0.007, y - 0.02);
        g.quadraticCurveTo(b.x - 0.013, y, b.x - 0.004, y + 0.022);
        g.stroke();
        if (k > 0.03) {
          const t = y - 0.025 - k * 0.3,
            w = 0.014 * Math.sin(now * 1.3 + b.ph) * k;
          for (const [q, c] of [
            [0.013, ENCRE],
            [0.0075, '#6cb84a']
          ]) {
            g.lineWidth = q;
            g.strokeStyle = c;
            g.beginPath();
            g.moveTo(b.x, y - 0.02);
            g.quadraticCurveTo(b.x, (y + t) / 2, b.x + w, t);
            g.stroke();
          }
          if (t < sy - 0.05) {
            const s = clamp(k * 1.6 - 0.6, 0, 1),
              c = ['#ff9ac8', '#ffd84a', '#c8a0ff', '#ffffff', '#ff7a5a'][Math.floor(b.ph) % 5];
            if (s > 0)
              for (let i = 0; i < 5; i++)
                utO(g, b.x + w + Math.cos(i * 1.257) * 0.016 * s, t + Math.sin(i * 1.257) * 0.016 * s, 0.013 * s, 0.011 * s, 0, c, 0.003);
            if (s > 0) utO(g, b.x + w, t, 0.008 * s, 0.008 * s, 0, '#ffe060', 0.002);
          }
        }
        h('bulbe', b.x, y, 0.045);
      } else if (b.k === 'graine') {
        utO(g, b.x, this.sol(b.x) + b.y, 0.0095, 0.013, 0.3, '#c08a4c', 0.004);
        if (si === 0) {
          const k = clamp(ecosysteme.f * 2, 0, 1),
            y = this.sol(b.x) + b.y;
          g.lineWidth = 0.006;
          g.strokeStyle = '#8cd060';
          g.beginPath();
          g.moveTo(b.x, y);
          g.lineTo(b.x + 0.008 * Math.sin(now + b.ph), y - (0.04 + b.y) * k);
          g.stroke();
        }
        h('graine', b.x, this.sol(b.x) + b.y, 0.035);
      } else if (b.k === 'truffe') {
        utO(g, b.x, b.y, 0.026, 0.023, 0.2, '#2a2020', 0.005);
        for (let i = 0; i < 6; i++) utO(g, b.x + 0.015 * Math.cos(i * 2.4), b.y + 0.013 * Math.sin(i * 2.4), 0.005, 0.004, 0, '#4a3c38', 0);
        h('truffe', b.x, b.y, 0.045);
      } else if (b.k === 'loir') {
        const la = hv || (si === 2 && ecosysteme.f > 0.7) || (si === 0 && ecosysteme.f < 0.2);
        utO(g, b.x, b.y, 0.085, 0.062, 0, '#3a2618', 0.01);
        g.strokeStyle = '#a8a058';
        g.lineWidth = 0.006;
        for (let i = 0; i < 16; i++) {
          const a = 0.25 + i * 0.17;
          g.beginPath();
          g.moveTo(b.x + Math.cos(a) * 0.072, b.y + Math.sin(a) * 0.05);
          g.lineTo(b.x + Math.cos(a + 0.3) * 0.062, b.y + Math.sin(a + 0.3) * 0.046);
          g.stroke();
        }
        if (la) {
          const s = 1 + 0.03 * Math.sin(now * 0.9);
          utO(g, b.x, b.y + 0.008, 0.045 * s, 0.036 * s, 0, '#b0a090');
          g.lineWidth = 0.026;
          g.strokeStyle = ENCRE;
          g.beginPath();
          g.arc(b.x, b.y + 0.008, 0.034, 1.2, 4.3);
          g.stroke();
          g.lineWidth = 0.018;
          g.strokeStyle = '#c8b8a4';
          g.stroke();
          utO(g, b.x - 0.016, b.y - 0.016, 0.017, 0.015, 0, '#b0a090', 0.005);
          utO(g, b.x - 0.008, b.y - 0.032, 0.008, 0.009, 0, '#d0a8a0', 0.004);
          g.lineWidth = 0.004;
          g.strokeStyle = ENCRE;
          g.beginPath();
          g.arc(b.x - 0.02, b.y - 0.016, 0.005, 0, Math.PI);
          g.stroke();
          h('loir', b.x, b.y, 0.085);
          if (Math.random() < dt * 0.12) Sons.bruit('coeur', P.p);
        }
      } else if (b.k === 'crapaudt') {
        const la = hv;
        if (la) {
          utO(g, b.x, b.y, 0.06, 0.042, 0, '#3a2618', 0.008);
          utO(g, b.x, b.y + 0.006, 0.042, 0.026 * (1 + 0.03 * Math.sin(now * 0.8)), 0, '#8a7a48');
          utO(g, b.x + 0.022, b.y - 0.014, 0.012, 0.009, 0, '#8a7a48', 0.005);
          utO(g, b.x + 0.004, b.y - 0.016, 0.012, 0.009, 0, '#8a7a48', 0.005);
          h('crapaudt', b.x, b.y, 0.06);
        }
      } else if (b.k === 'fo') {
        const s = 1.5 + 0.2 * b.s;
        if (hv) {
          const o = P.N.find(o => o.u === 'hiver'),
            a = b.ph * 2.4 + now * 0.05,
            q = 0.2 + 0.7 * b.s;
          utFourmi(g, o.x + Math.cos(a) * o.rx * q * 0.8, o.y + 0.012 + Math.sin(a) * o.ry * q * 0.72, a + 1.6, s, now, 0, 1);
          continue;
        }
        b.t0 = b.t0 || 0;
        if (b.t0 > 0) b.t0 -= dt;
        else {
          const n = pas(b);
          if (n >= 0 && P.N[n].rx) {
            b.t0 = rnd(0.3, 2.4);
            b.c = P.N[n].u === 'graines' ? 0 : P.N[n].u === 'oeufs' || P.N[n].u === 'larves' ? (Math.random() < 0.4 ? 2 : 0) : b.c;
          } else if (n === 0) b.c = Math.random() < 0.5 ? 1 : 3;
        }
        const [x, y, a] = utLe(P, P.E[b.e], clamp(b.t, 0, 1)),
          o = (b.s - 0.5) * 0.018;
        utFourmi(g, x - Math.sin(a) * o, y + Math.cos(a) * o, a + (b.d < 0 ? Math.PI : 0), s, b.t0 > 0 ? 0 : now, b.c, 1);
        h('fo', x, y, 0.024);
      } else if (b.k === 'taupe') {
        const D = P.N.find(o => o.u === 'taupe');
        b.v = 0.06;
        b.w -= dt;
        if (b.w < -26) b.w = 11;
        const e = P.E[b.e],
          [x, y, a] = utLe(P, e, b.t);
        if (b.w > 0) (utTaupe(g, D.x, D.y + 0.035, 0, now, 1), h('taupedort', D.x, D.y, 0.08));
        else {
          pas(b);
          utTaupe(g, x, y + 0.004, a + (b.d < 0 ? Math.PI : 0), now, 0, 1);
          h('taupe', x, y, 0.08);
          if (Math.random() < dt * 5) {
            this.mi = this.mi || [];
            this.mi.push({ x: x - Math.cos(a) * b.d * 0.05, y: y + 0.03, t: 0, vx: rnd(-0.05, 0.05) });
          }
        }
      } else if (b.k === 'lap') {
        const o = P.N[b.u],
          pt = o.u === 'nid' && si < 2;
        const ex = !jour && !hv && b.u === 5;
        if (ex) continue;
        utLapin(g, o.x + b.x, o.y + o.ry * 0.5, 1.25, b.c, 1, now, b.f);
        h('lap', o.x + b.x, o.y, 0.08);
        if (pt) {
          for (let i = 0; i < 4; i++) {
            const x = o.x + 0.055 + (i % 2) * 0.032 - 0.01 * i,
              y = o.y + o.ry * 0.55 + (i > 1 ? -0.018 : 0) + 0.002 * Math.sin(now * 5 + i * 2);
            utO(g, x, y, 0.019, 0.0125, 0.1, ['#e8b8a8', '#d8b090', '#f0c8b8', '#caa284'][i], 0.004);
            utO(g, x + 0.015, y - 0.005, 0.009, 0.008, 0, '#e8b8a8', 0.0035);
          }
          h('lapp', o.x + 0.08, o.y + 0.05, 0.05);
        }
      } else if (b.k === 'lapm') {
        b.v = 0.22;
        if (hv) continue;
        b.w -= dt;
        if (b.w > 0) {
          const [x, y] = utLe(P, P.E[b.e], b.t);
          utLapin(g, x, y - 0.004, 1.1, b.c, 0, now, b.d < 0);
          h('lapm', x, y, 0.07);
          continue;
        }
        const n = pas(b);
        if (n >= 0 && Math.random() < 0.6) b.w = rnd(1.5, 5);
        const [x, y, a] = utLe(P, P.E[b.e], clamp(b.t, 0, 1));
        utLapin(g, x, y - 0.004 - 0.016 * Math.abs(Math.sin(now * 9)), 1.1, b.c, 0, now, Math.cos(a) * b.d < 0);
        h('lapm', x, y, 0.07);
      } else if (b.k === 'blai') {
        const o = P.N[b.u];
        if (b.no !== undefined ? b.no : !jour && !hv) {
          continue;
        }
        const s = 1 + 0.03 * Math.sin(now * 1.3),
          y = o.y + o.ry * 0.38;
        utO(g, o.x - 0.03, y, 0.13, 0.07 * s, 0, '#8a8680', 0.009);
        utO(g, o.x - 0.15, y + 0.02, 0.025, 0.014, 0.4, '#d8d4cc');
        utO(g, o.x + 0.02, y + 0.05, 0.07, 0.014, 0, '#2a2628', 0.005);
        utO(g, o.x + 0.105, y + 0.012, 0.052, 0.032, 0.15, '#f8f4ec', 0.008);
        g.save();
        g.translate(o.x + 0.105, y + 0.012);
        g.rotate(0.15);
        utO(g, 0, -0.012, 0.045, 0.0095, 0, '#1c1a1c', 0);
        g.restore();
        utO(g, o.x + 0.155, y + 0.02, 0.009, 0.008, 0, '#1c1a1c', 0);
        utO(g, o.x + 0.066, y - 0.018, 0.013, 0.012, 0, '#1c1a1c', 0.004);
        g.strokeStyle = '#f8f4ec';
        g.lineWidth = 0.004;
        g.beginPath();
        g.arc(o.x + 0.112, y - 0.001, 0.007, 0, Math.PI);
        g.stroke();
        h('blai', o.x, o.y, 0.16);
      }
    }
    if (this.mi) {
      this.mi = this.mi.filter(m => (m.t += dt) < 0.6);
      for (const m of this.mi) {
        m.x += m.vx * dt;
        utO(g, m.x, m.y + m.t * m.t * 0.08, 0.006, 0.005, 0, '#8a5f3a', 0.002);
      }
    }
    if (P.k === 'fourmi') {
      const o = P.N.find(o => o.u === (hv ? 'hiver' : 'reine')),
        x = o.x,
        y = o.y + o.ry * 0.3,
        b = 1 + 0.05 * Math.sin(now * 2.2);
      utO(g, x - 0.045, y, 0.055 * b, 0.026 * b, 0, '#8a4a2a', 0.005);
      g.strokeStyle = '#5a2c1870';
      g.lineWidth = 0.004;
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.moveTo(x - 0.08 + i * 0.017, y - 0.021);
        g.quadraticCurveTo(x - 0.074 + i * 0.017, y, x - 0.08 + i * 0.017, y + 0.021);
        g.stroke();
      }
      utO(g, x + 0.02, y, 0.018, 0.014, 0, '#7a3c24', 0.005);
      utO(g, x + 0.045, y - 0.002, 0.013, 0.012, 0, '#5a2c1c', 0.004);
      g.strokeStyle = ENCRE;
      g.lineWidth = 0.0035;
      for (const k of [1, -1]) {
        g.beginPath();
        g.moveTo(x + 0.054, y + k * 0.004);
        g.lineTo(x + 0.074, y + k * 0.013 + 0.003 * Math.sin(now * 3));
        g.stroke();
      }
      h('reine', x, y, 0.07);
      if (hv) h('foh', o.x, o.y, 0.16);
      for (const o of P.N) if (['graines', 'larves', 'oeufs'].includes(o.u) && (!hv || o.u === 'graines')) h(o.u, o.x, o.y, o.rx);
    }
    if (P.k === 'terre') {
      const o = P.N.find(o => o.u === 'garde');
      if (o) h('garde', o.x, o.y, 0.1);
    }
  }

  /* le ciel au-dessus : l'heure qu'il est là-haut */
  ciel(g, P, now) {
    if (SSX[P.k] && SSX[P.k].mer) return ssMerCiel(g, P, now);
    const d = P.p.dot(directionDuSoleil),
      n = clamp((0.08 - d) / 0.22, 0, 1),
      c = clamp(1 - Math.abs(d - 0.02) / 0.16, 0, 1),
      mx = (a, b, k) => '#' + _zc.set(a).lerp(_liL.set(b), k).getHexString(),
      G = g.createLinearGradient(0, -echelleDuDessous, 0, 0.05);
    G.addColorStop(0, mx('#8fd0f4', '#141c3c', n));
    G.addColorStop(1, mx(mx('#d8f0fa', '#2c3862', n), '#ffb070', c * 0.8));
    g.fillStyle = G;
    g.fillRect(-largeurDuDessous * 2, -4, largeurDuDessous * 4, 4.1);
    if (n > 0.5) {
      g.fillStyle = '#fffbe8';
      for (let i = 0; i < 40; i++) {
        const s = 0.003 + 0.002 * Math.sin(now * 2 + i);
        g.fillRect((((i * 0.618) % 1) - 0.5) * largeurDuDessous * 2, -echelleDuDessous + ((i * 0.377) % 1) * 0.5, s, s);
      }
    }
    if (this.pluie) {
      g.strokeStyle = ecosysteme.si === 3 ? '#fff' : '#cfe8f8b0';
      g.lineWidth = 0.004;
      for (let i = 0; i < 60; i++) {
        const x = (((i * 0.618 + now * 0.02) % 1) - 0.5) * largeurDuDessous * 2,
          y = -echelleDuDessous + ((i * 0.377 + now * (ecosysteme.si === 3 ? 0.25 : 1.6)) % 1) * echelleDuDessous;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 0.004, y + (ecosysteme.si === 3 ? 0.004 : 0.05));
        g.stroke();
      }
    }
  }

  vue() {
    const W = innerWidth,
      Hh = innerHeight;
    return Math.max(W / (largeurDuDessous * 2), Hh / (hauteurDuDessous + echelleDuDessous)) * this.z;
  }

  borner() {
    const s = Math.max(innerWidth / (largeurDuDessous * 2), innerHeight / (hauteurDuDessous + echelleDuDessous)) * this.Z,
      w = innerWidth / 2 / s,
      h = innerHeight / 2 / s;
    this.X = clamp(this.X, -largeurDuDessous + w, largeurDuDessous - w);
    this.Y = clamp(this.Y, -echelleDuDessous + h, ((this.K && this.K.prof) || hauteurDuDessous) - h);
  }

  etat() {
    this.eau = clamp([0.75, 0.3, 0.6, 0.5][ecosysteme.si] + (this.pluie ? 0.35 : 0), 0, 1);
    return [ecosysteme.si, Math.round(this.neige * 4), this.pluie ? 1 : 0, ruisseaux.ice > 0.4 ? 1 : 0].join();
  }

  entrer(p) {
    p = p || faceAuCiel;
    if (this.on || this.k > 0 || !enContemplation() || relief.play || !utPeut(p)) return false;
    this.fe = confortDeVue.fol;
    Regard.suivre(null);
    const dj = this.K && this.pr && Sphere.distance(this.pr, p) < 0.012 && this.K.k0,
      [k, q] = dj ? [this.K.k0, this.K.p] : utOu(p);
    if (!dj) {
      this.pluie = Planete.pleut(q);
      this.neige = clamp(ecosysteme.snow * (1 - climats.aleatoire(q)), 0, 1);
      this.key = this.etat();
      this.K = utPlan(k, q);
      this.fond(this.K);
    }
    Object.assign(this, {
      on: 1,
      ac: 0,
      lock: 0.9,
      x: ssCentre(this.K)[0],
      y: ssCentre(this.K)[1],
      z: 1.35,
      X: ssCentre(this.K)[0],
      Y: ssCentre(this.K)[1],
      Z: 1.35,
      vx: 0,
      vy: 0,
      id: 0,
      go: null,
      mi: null,
      rt: 1
    });
    this.borner();
    utMDebut(k, q);
    vieSurLeTempsLong.revenir(this.K);
    utC.hidden = false;
    document.body.classList.add('ut');
    Sons.bruit('soin', q);
    contemplation.idle = 0;
    store.set('czTer', 1);
    this.noter({ lapin: 'utterrier', blaireau: 'utblaireau', fourmi: 'utfourmi', racine: 'utracine', terre: 'utterre' }[k] || SSE[k], q);
    if (ecosysteme.si === 3) this.noter('uthiver', q);
    return true;
  }

  sortir() {
    if (!this.on) return;
    this.on = 0;
    if (this.fe && this.fe.p && maPres(this.fe.p, 0.08)) Regard.suivre(this.fe);
    this.fe = null;
    if (plongee.on) {
      plongee.D = Math.max(plongee.D, 0.6);
      plongee.lock = 0.5;
      contemplation.idle = 0;
      this.ac = 0;
      return;
    }
    vieNocturne.D = 0.5;
    vieNocturne.lock = 0.5;
    contemplation.idle = 0;
  }

  zoomer(f) {
    czPoke();
    this.id = 0;
    if (this.lock > 0) return;
    const n = this.Z * (1 / f);
    if (n < 1) {
      if ((this.ac += Math.log(f)) > 0.12) return this.sortir();
      this.Z = 1;
    } else {
      this.ac = 0;
      this.Z = Math.min(5, n);
    }
    this.borner();
  }

  panneau(sx, sy) {
    if (voyageDeLEau.on) voyageDeLEau.libre = 3;
    const s = 1 / (((this.vue() / this.z) * this.Z * 0.004 * positionDeVue.d) / 26);
    if (UTM.an) return;
    const x = (this.X -= sx * s);
    this.Y -= sy * s;
    this.id = 0;
    this.borner();
    const o = x - this.X;
    if (Math.abs(o) > 1e-5) {
      UTM.tr = UTM.tr * o < 0 ? o : UTM.tr + o;
      if (Math.abs(UTM.tr) > 0.4) utVoisin(Math.sign(o));
    } else UTM.tr *= 0.6;
  }

  taper(sx, sy) {
    if (UTM.an) return;
    for (const d of [-1, 1])
      if (utMBord(d) && (d > 0 ? innerWidth - sx : sx) < 46 && Math.abs(sy - innerHeight / 2) < 60) {
        utVoisin(d);
        return;
      }
    const s = this.vue(),
      x = this.x + (sx - innerWidth / 2) / s,
      y = this.y + (sy - innerHeight / 2) / s;
    if (this.K.fosse && y > 2) {
      this.K.ec.push({ x, y, t: this.K.now || 0 });
      if (this.K.ec.length > 5) this.K.ec.shift();
    }
    let b = null,
      bd = 1;
    for (const [k, a, c, r] of this.hit) {
      const d = Math.hypot(a - x, c - y) / Math.max(r, 16 / s);
      if (d < bd) {
        bd = d;
        b = k;
      }
    }
    if (!b) for (const q of this.K.pi) if (Math.hypot(q[0] - x, q[1] - y) < q[2] * 1.4) b = 'caillou';
    this.id = 0;
    if (!b) return;
    czTip(maDit(b), sx, sy);
    Sons.bruit(b === 'nape' ? 'plip' : b === 'my' ? 'chime' : 'soin', this.K.p);
    const v = {
      lapp: 'utpetits',
      my: 'utmycel',
      taupe: 'uttaupe',
      taupedort: 'uttaupe',
      reine: 'utreine',
      loir: 'utloir',
      cigale: 'utcigale',
      cigalevide: 'utcigale'
    }[b];
    if (v) this.noter(v, this.K.p);
  }
}
var sousLaTerre = new SousLaTerre();
const utC = $('ut'),
  utG = utC.getContext('2d'),
  largeurDuDessous = 1.75,
  hauteurDuDessous = 2.15,
  echelleDuDessous = 0.62,
  utB = document.createElement('canvas');

const UTT = {
  herbe: ['#6b4a2e', '#8a5f3a', '#a3764a', '#b08a62'],
  foret: ['#4f3826', '#745032', '#936a44', '#a88460'],
  sable: ['#c79a56', '#d8ae6a', '#e0bd80', '#cda878'],
  savane: ['#8a6234', '#ad7d44', '#c29358', '#c8a070'],
  jungle: ['#5a3420', '#8a4a2a', '#a85c36', '#b87a52'],
  rouge: ['#8a3a20', '#b0502c', '#c46a3c', '#cc8458'],
  mont: ['#5a5248', '#7a7064', '#938a7e', '#a8a298']
};
/* le relief de la surface, vu de profil */

const utPeut = p => ssOuvre(p);
function utOu(p) {
  const m0 = maPres(p);
  if (m0) return [m0.k, m0.p];
  const l = ssLieu(p);
  if (l) return [l, p];
  const n = vieDesFourmis.nests.find(n => Sphere.distance(n.p, p) < 0.032);
  if (n) return ['fourmi', n.p];
  if (alliances.on && alliances.B && Sphere.distance(alliances.B.home, p) < 0.045) return ['blaireau', alliances.B.home];
  let t = null,
    d = 0.024;
  for (const x of arbres)
    if (!x.dead && !x.sap && x.amt >= 1) {
      const a = Sphere.distance(x.p, p);
      if (a < d) {
        d = a;
        t = x;
      }
    }
  if (t) return ['racine', t.p];
  const r = lapins.find(r => r.alive && Sphere.distance(r.p, p) < 0.045);
  return r && ['herbe', 'foret'].includes(Planete.paysDuSousSol(p)) ? ['lapin', p] : [ssGenre(p), p];
}

/* ---------- le plan de chaque lieu ---------- */
/* un point sur une galerie (courbe) */
function utLe(P, e, t) {
  const a = P.N[e.a],
    b = P.N[e.b],
    mx = (a.x + b.x) / 2 + (b.y - a.y) * e.c * 3,
    my = (a.y + b.y) / 2 - (b.x - a.x) * e.c * 2,
    u = 1 - t;
  return [
    u * u * a.x + 2 * u * t * mx + t * t * b.x,
    u * u * a.y + 2 * u * t * my + t * t * b.y,
    Math.atan2(2 * u * (my - a.y) + 2 * t * (b.y - my), 2 * u * (mx - a.x) + 2 * t * (b.x - mx))
  ];
}

/* ---------- le fond : peint une fois par état de la saison ---------- */

/* ---------- les habitants, dessinés à chaque image ---------- */
const utO = (g, x, y, rx, ry, a, c, w = 0.006) => {
  g.beginPath();
  g.ellipse(x, y, rx, ry, a, 0, TAU);
  g.fillStyle = c;
  g.fill();
  if (w) {
    g.lineWidth = w;
    g.strokeStyle = ENCRE;
    g.stroke();
  }
};
function utLapin(g, x, y, s, c, dort, now, f) {
  const b = 1 + 0.035 * Math.sin(now * (dort ? 1.6 : 5) + x * 9),
    C = ['#c8a27a', '#a88a6c', '#e8dcc8'][c];
  g.save();
  g.translate(x, y);
  g.scale(f ? -s : s, s);
  if (dort) {
    utO(g, -0.012, 0, 0.052, 0.034 * b, 0, C);
    utO(g, -0.06, 0.012, 0.014, 0.013, 0, '#fff');
    utO(g, 0.035, -0.014, 0.024, 0.021, 0.2, C);
    utO(g, 0.008, -0.03, 0.026, 0.0085, 0.25, C);
    utO(g, 0.014, -0.022, 0.026, 0.0085, 0.12, C);
    g.beginPath();
    g.moveTo(0.036, -0.014);
    g.quadraticCurveTo(0.042, -0.009, 0.048, -0.014);
    g.lineWidth = 0.004;
    g.stroke();
    utO(g, 0.058, -0.01, 0.004, 0.003, 0, '#e08a8a', 0);
  } else {
    utO(g, -0.01, 0, 0.046, 0.031 * b, -0.1, C);
    utO(g, -0.055, 0.002, 0.014, 0.013, 0, '#fff');
    utO(g, 0.04, -0.026, 0.023, 0.02, 0, C);
    utO(g, 0.026, -0.06, 0.0085, 0.028, -0.25 + 0.08 * Math.sin(now * 3), C);
    utO(g, 0.04, -0.062, 0.0085, 0.028, 0.05 + 0.06 * Math.sin(now * 2.3), C);
    utO(g, 0.046, -0.03, 0.0045, 0.0055, 0, ENCRE, 0);
    utO(g, 0.062, -0.022, 0.004, 0.003, 0, '#e08a8a', 0);
    utO(g, 0.015, 0.028, 0.02, 0.008, 0, C);
  }
  g.restore();
}
function utFourmi(g, x, y, a, s, now, ch, pat) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  g.strokeStyle = '#241510';
  g.lineWidth = 0.0022;
  if (pat)
    for (let i = -1; i < 2; i++)
      for (const k of [1, -1]) {
        const w = 0.004 * Math.sin(now * 16 + i * 2 + k);
        g.beginPath();
        g.moveTo(i * 0.004, 0);
        g.lineTo(i * 0.009 + w, k * 0.009);
        g.stroke();
      }
  utO(g, -0.0115, 0, 0.0085, 0.0062, 0, '#5a2c1c', 0.002);
  utO(g, 0, 0, 0.0052, 0.0038, 0, '#7a3c24', 0.002);
  utO(g, 0.0095, 0, 0.0055, 0.005, 0, '#5a2c1c', 0.002);
  g.beginPath();
  g.moveTo(0.013, 0.002);
  g.lineTo(0.021, 0.006);
  g.moveTo(0.013, -0.002);
  g.lineTo(0.021, -0.006);
  g.stroke();
  if (ch) utO(g, 0.02, 0, ch === 1 ? 0.009 : 0.0085, 0.006, 0, ch === 1 ? '#d8a048' : ch === 2 ? '#fff6e0' : '#7cc04e', 0.0022);
  g.restore();
}

function utTaupe(g, x, y, a, now, dort, creuse) {
  g.save();
  g.translate(x, y);
  if (Math.cos(a) < 0) {
    g.scale(-1, 1);
    a = Math.PI - a;
  }
  g.rotate(a);
  const b = 1 + 0.04 * Math.sin(now * (dort ? 1.4 : 6)),
    p = creuse ? 0.012 * Math.sin(now * 14) : 0;
  utO(g, -0.06, 0.004, 0.012, 0.005, 0.3, '#c88a80');
  utO(g, 0, 0, 0.058, 0.036 * b, 0, '#3c3640');
  utO(g, 0.01, -0.012, 0.03, 0.011, 0, '#5a5262', 0);
  utO(g, 0.058, 0.006, 0.016, 0.0085, 0.1, '#e09a90');
  utO(g, 0.03 + p, 0.028, 0.02, 0.0105, 0.5 + p * 9, '#e8a498', 0.005);
  utO(g, -0.034 - p, 0.031, 0.015, 0.007, 0.1, '#e8a498', 0.005);
  g.lineWidth = 0.004;
  g.strokeStyle = ENCRE;
  g.beginPath();
  g.moveTo(0.034, -0.008);
  g.lineTo(0.041, -0.006);
  g.stroke();
  g.restore();
}
const UTTX = {
  ver: 'Un ver de terre. Il mange la terre, et il la rend meilleure',
  hanneton: 'Une larve de hanneton. Elle restera trois ans dans le noir',
  cigale: 'Une larve de cigale. Des années sous terre, pour un seul été de chant',
  cigalevide: 'La place de la cigale est vide. Écoutez les arbres',
  bulbe: 'Un bulbe. Le printemps, plié en quatre',
  loir: 'Le loir dort, la queue sur le nez, un battement de cœur toutes les dix secondes',
  crapaudt: 'Un crapaud, enterré jusqu’au dégel',
  truffe: 'Une truffe. L’arbre et elle ont un accord',
  graine: 'Une graine oubliée. Elle attend son moment',
  taupe: 'La taupe fait sa ronde. Elle nage dans la terre',
  taupedort: 'La taupe dort debout, quelques heures, trois fois par jour',
  lap: 'Les lapins dorment serrés',
  lapp: 'Des lapereaux. Ils n’ont encore jamais vu le ciel',
  lapm: 'Quelqu’un rentre',
  blai: 'Le blaireau dort sur son foin. Il le change souvent',
  reine: 'La reine. Tout le monde ici est de sa famille',
  fo: 'Une ouvrière, en route',
  foh: 'L’hiver, elles se serrent au plus profond. La reine est au milieu',
  graines: 'Le grenier. Tout ce qui tient dans une mandibule y passe',
  larves: 'La nurserie. On les déplace vers la chaleur, selon l’heure',
  oeufs: 'Les œufs du jour',
  my: 'Les fils des champignons. Les arbres se parlent, et se prêtent du sucre',
  nape: 'L’eau de la pluie, descendue goutte à goutte. Elle ressortira en source',
  garde: 'Le garde-manger de la taupe. Mieux vaut ne pas être un ver',
  caillou: 'Un caillou. Il remonte d’un cheveu chaque hiver'
};

/* ---------- descendre, remonter, se déplacer ---------- */

addEventListener(
  'keydown',
  e => {
    if (e.key === 'Escape' && sousLaTerre.on && !document.querySelector('.czov:not([hidden])')) {
      e.stopImmediatePropagation();
      e.preventDefault();
      sousLaTerre.sortir();
    }
  },
  true
);
sousLaTerre.brancher();
