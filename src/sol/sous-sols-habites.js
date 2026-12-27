/* ================= v224 : les sous-sols habités =================
   Ce qui se passe dessus s'entend dessous. Des pattes passent, et la terre tombe en miettes ; la pluie s'installe au fond ; le gel descend d'une main ; au printemps, on est plusieurs à respirer. */
class SousSolsHabites extends Systeme {
  p = null;
  t = 6;
  G = [];
  ea = 0;
  ge = 0;
  st = {};

  constructor() {
    super('DES');
  }

  recommencer() {
    this.p = null;
    this.G = [];
    this.st = {};
    this.ea = this.ge = 0;
  }

  dessiner(rdt) {
    if (!sousLaTerre.on && sousLaTerre.k <= 0) {
      this.p = null;
      this.G.length = 0;
      this.st = {};
      this.t = 5;
    }
  }

  peindre(P, g, dt, now) {
    if (P.fosse || (SSX[P.k] && P.k !== 'glacier')) return;
    const si = ecosysteme.si;
    /* le gel descend */
    const fr = si === 3 ? Sphere.adoucir(0, 0.4, ecosysteme.f) : si === 0 ? Sphere.adoucir(0.25, 0, ecosysteme.f) : 0,
      ge = P.pays === 'sable' || P.pays === 'savane' || P.pays === 'jungle' || P.pays === 'rouge' || P.k === 'glacier' ? 0 : fr;
    this.ge += (ge - this.ge) * Math.min(1, dt * 0.8);
    if (this.ge > 0.03) {
      const e = 0.16 * this.ge;
      g.save();
      g.beginPath();
      g.moveTo(-largeurDuDessous, sousLaTerre.sol(-largeurDuDessous));
      for (let x = -largeurDuDessous; x <= largeurDuDessous; x += 0.07) g.lineTo(x, sousLaTerre.sol(x));
      for (let x = largeurDuDessous; x >= -largeurDuDessous; x -= 0.07) g.lineTo(x, sousLaTerre.sol(x) + e * (1 + 0.18 * Math.sin(x * 9)));
      g.closePath();
      g.fillStyle = 'rgba(206,232,250,.42)';
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,.75)';
      g.lineWidth = 0.005;
      for (let i = 0; i < 34; i++) {
        const x = -largeurDuDessous + ((i + 0.5) * largeurDuDessous * 2) / 34 + 0.02 * Math.sin(i * 7),
          y = sousLaTerre.sol(x) + e * (0.25 + 0.6 * (((i * 37) % 100) / 100)),
          s = 0.011 + 0.006 * (i % 3);
        g.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3 + i;
          g.moveTo(x - s * Math.cos(a), y - s * Math.sin(a));
          g.lineTo(x + s * Math.cos(a), y + s * Math.sin(a));
        }
        g.stroke();
      }
      g.restore();
    }
    /* l'eau s'installe au plus bas */
    const bas = P.N.filter(o => o.rx > 0.1 && !['magma', 'cuve', 'nid'].includes(o.k)).sort((a, b) => b.y - a.y)[0];
    this.ea += ((sousLaTerre.pluie ? 1 : 0) - this.ea) * Math.min(1, dt * (sousLaTerre.pluie ? 0.07 : 0.02));
    if (bas && this.ea > 0.04) {
      const y = bas.y + bas.ry * (1 - 0.55 * this.ea);
      g.save();
      g.beginPath();
      g.ellipse(bas.x, bas.y, bas.rx * 0.97, bas.ry * 0.97, 0, 0, TAU);
      g.clip();
      g.fillStyle = 'rgba(96,160,196,.72)';
      g.beginPath();
      g.moveTo(bas.x - bas.rx, bas.y + bas.ry);
      for (let i = 0; i <= 12; i++) g.lineTo(bas.x - bas.rx + (i / 12) * 2 * bas.rx, y + 0.004 * Math.sin(now * 2 + i));
      g.lineTo(bas.x + bas.rx, bas.y + bas.ry);
      g.closePath();
      g.fill();
      g.strokeStyle = 'rgba(230,246,255,.8)';
      g.lineWidth = 0.005;
      for (let i = 0; i < 2; i++) {
        const u = (now * 0.5 + i * 0.5) % 1;
        g.globalAlpha = 1 - u;
        g.beginPath();
        g.ellipse(bas.x + (i ? 0.3 : -0.2) * bas.rx, y + 0.004, 0.07 * u, 0.014 * u, 0, 0, TAU);
        g.stroke();
      }
      g.restore();
      if (this.ea > 0.5) this.noterVu('deseau', P);
    }
  }

  vie(P, g, dt, now) {
    if (P.fosse || (SSX[P.k] && P.k !== 'glacier')) return;
    const si = ecosysteme.si,
      bas = P.N.filter(o => o.rx > 0.1 && !['magma', 'cuve', 'nid'].includes(o.k)).sort((a, b) => b.y - a.y)[0];
    /* au printemps, un nid qui respire */
    const q = DESN[P.k],
      nid = q && P.N.filter(o => o.rx > 0.12 && o !== bas).sort((a, b) => b.y - a.y)[0];
    if (nid && ((si === 0 && ecosysteme.f > 0.3) || (si === 1 && ecosysteme.f < 0.7))) {
      const s = si === 0 ? 0.3 + 0.25 * Sphere.adoucir(0.3, 1, ecosysteme.f) : 0.55 + 0.25 * ecosysteme.f,
        n = P.k === 'wombat' ? 1 : P.k === 'mulot' || P.k === 'lapin' ? 5 : 4;
      for (let i = 0; i < n; i++)
        ssBoule(
          g,
          nid.x + (i - (n - 1) / 2) * 0.072 * (s + 0.35),
          nid.y + nid.ry * 0.62 - 0.012 * (i & 1),
          s * 1.05,
          q,
          now * 1.5,
          i & 1,
          i * 1.7
        );
      this.noterVu('desnid', P);
    }
    /* des pattes passent */
    if (!this.p && (this.t -= dt) <= 0) {
      const k = desQui(P.p);
      this.t = k ? rnd(9, 20) : 7;
      if (k) {
        const d = Math.random() < 0.5 ? 1 : -1;
        this.p = { k, d, x: -d * (largeurDuDessous + 0.5), ph: 0, n: 0 };
      }
    }
    const m = this.p;
    if (m) {
      const [c, l, w, vi] = DESB[m.k],
        v = 0.34 * vi * (0.6 + l),
        L = l * 1.25;
      m.x += m.d * v * dt;
      const pas = l * 0.85,
        u0 = m.ph;
      m.ph += (v * dt) / pas;
      const hop = m.k === 'kangourou' || m.k === 'rabbit';
      g.save();
      g.beginPath();
      g.rect(-largeurDuDessous, -echelleDuDessous - 1, largeurDuDessous * 2, echelleDuDessous + 3);
      g.clip();
      const by = sousLaTerre.sol(m.x) - l - (hop ? l * 0.6 * Math.abs(Math.sin(m.ph * Math.PI)) : 0.012 * Math.abs(Math.sin(m.ph * TAU))),
        deux = m.k === 'emeu' || hop;
      for (const [dx, ph, ar] of deux
        ? [
            [0, 0, 0],
            [0.03, hop ? 0 : 0.5, 1]
          ]
        : [
            [-0.5, 0, 1],
            [0.5, 0.5, 1],
            [-0.44, 0.5, 0],
            [0.56, 0, 0]
          ]) {
        const f = (m.ph + ph) % 1,
          ap = f < 0.62,
          u = ap ? 0.5 - f / 0.62 : -0.5 + (f - 0.62) / 0.38,
          X = m.x + dx * L + m.d * u * pas * 0.62,
          Y = Math.min(sousLaTerre.sol(X), by + l) - (ap ? 0 : l * 0.22 * Math.sin(((f - 0.62) / 0.38) * Math.PI)),
          hx = m.x + dx * L,
          hy = by - l * 0.02,
          kx = (hx + X) / 2 + m.d * l * 0.06,
          ky = (hy + Y) / 2;
        for (const [W, C] of [
          [w * 2 + 0.014, ENCRE],
          [w * 2, ar ? c : c]
        ]) {
          g.strokeStyle = C;
          g.lineWidth = W;
          g.beginPath();
          g.moveTo(hx, hy);
          g.lineTo(kx, ky);
          g.lineTo(X, Y - w * 0.6);
          g.stroke();
        }
        if (ar) {
          g.strokeStyle = 'rgba(20,16,30,.18)';
          g.lineWidth = w * 2;
          g.beginPath();
          g.moveTo(hx, hy);
          g.lineTo(kx, ky);
          g.lineTo(X, Y - w * 0.6);
          g.stroke();
        }
        ovaleALEncre(g, X + m.d * w * 0.3, Y - w * 0.35, w * 1.15, w * 0.6, 0, '#3a2c26', 0.004);
      }
      /* la tête et la queue, quand la bête tient dans le ciel */
      const B = by - l * 0.28,
        bx = L * 0.72,
        bh = l * 0.42,
        D = m.d,
        T = DESH[m.k];
      if (T) {
        const [cou, tr, ore, que] = T,
          hx = m.x + D * (bx * 0.86 + cou * l * 0.3),
          hy = B - bh * 0.3 - cou * l + 0.012 * Math.sin(m.ph * TAU),
          hr = l * tr;
        g.strokeStyle = ENCRE;
        g.lineWidth = hr * 1.5 + 0.014;
        g.beginPath();
        g.moveTo(m.x + D * bx * 0.6, B - bh * 0.2);
        g.lineTo(hx, hy);
        g.stroke();
        const q0 = m.x - D * bx * 0.92,
          qy = B - bh * 0.1,
          q1 = q0 - D * l * que,
          q2 = qy + l * que * 0.35 * (m.k === 'fox' || m.k === 'wolf' ? 0.6 : 1);
        if (que) {
          g.lineWidth = hr * 0.8 + 0.012;
          g.beginPath();
          g.moveTo(q0, qy);
          g.quadraticCurveTo(q1, qy - l * 0.05, q1, q2);
          g.stroke();
          g.strokeStyle = c;
          g.lineWidth = hr * 0.8;
          g.stroke();
        }
        ovaleALEncre(g, m.x, B, bx, bh, 0, c, 0.009);
        g.strokeStyle = c;
        g.lineWidth = hr * 1.5;
        g.beginPath();
        g.moveTo(m.x + D * bx * 0.6, B - bh * 0.2);
        g.lineTo(hx, hy);
        g.stroke();
        for (const e of [0, 1])
          ovaleALEncre(
            g,
            hx - D * (hr * 0.45 + e * hr * 0.4),
            hy - hr * (0.75 + ore * 0.5),
            hr * 0.28,
            hr * (0.35 + ore),
            -D * (0.3 + e * 0.25),
            c,
            0.006
          );
        ovaleALEncre(g, hx + D * hr * 0.2, hy, hr * 1.05, hr * 0.82, D * 0.25, c, 0.008);
        ovaleALEncre(g, hx + D * hr * 1.05, hy + hr * 0.32, hr * 0.55, hr * 0.42, D * 0.25, m.k === 'sheep' ? '#5a4a42' : '#fff2e0', 0.006);
        ovaleALEncre(g, hx + D * hr * 1.5, hy + hr * 0.2, hr * 0.16, hr * 0.14, 0, '#17131a', 0);
        ovaleALEncre(g, hx + D * hr * 0.45, hy - hr * 0.18, hr * 0.13, hr * 0.16, 0, '#17131a', 0);
      } else ovaleALEncre(g, m.x, B, bx, bh, 0, c, 0.009);
      g.restore();
      /* un pas se pose : des miettes au plafond */
      if (Math.floor(u0 * 2) !== Math.floor(m.ph * 2) && Math.abs(m.x) < largeurDuDessous) {
        m.n++;
        const f = Math.min(1, l * 2.4 + w * 5);
        for (const o of P.N)
          if (o.rx > 0.06 && o.y < 1.3 && Math.abs(o.x - m.x) < o.rx + 0.22)
            for (let i = 0; i < Math.ceil(5 * f); i++)
              if (this.G.length < 70)
                this.G.push({
                  x: o.x + rnd(-0.7, 0.7) * o.rx,
                  y: o.y - o.ry * 0.72,
                  v: rnd(0, 0.1),
                  b: o.y + o.ry * 0.8,
                  s: rnd(0.005, 0.011) * (0.7 + f),
                  a: 1,
                  c: pick(['#8a6242', '#a57a54', '#5f4028'])
                });
        if (m.n === 3) this.noterVu('despas', P);
      }
      if (Math.abs(m.x) > largeurDuDessous + 0.7 && m.x * m.d > 0) this.p = null;
    }
    for (let i = this.G.length - 1; i >= 0; i--) {
      const b = this.G[i];
      if (b.y < b.b) {
        b.v += 1.5 * dt;
        b.y = Math.min(b.b, b.y + b.v * dt);
      } else if ((b.a -= dt * 0.35) <= 0) {
        this.G.splice(i, 1);
        continue;
      }
      g.globalAlpha = Math.min(1, b.a);
      ovaleALEncre(g, b.x, b.y, b.s, b.s * 0.8, 0, b.c, 0.002);
    }
    g.globalAlpha = 1;
  }

  noterVu(k, P) {
    this.st[k] = (this.st[k] || 0) + 1;
    if (this.st[k] === 1 && sousLaTerre.on) {
      contemplation.evenement(k, P.p);
      Carnet.remarquer(k, P.p);
    }
  }
}
const sousSolsHabites = new SousSolsHabites();
const DESB = {
  deer: ['#a0683a', 0.3, 0.02, 1],
  sheep: ['#efe8dc', 0.15, 0.024, 0.8],
  wolf: ['#6b7280', 0.19, 0.018, 1.2],
  fox: ['#d9702f', 0.12, 0.012, 1.4],
  eleph: ['#8f9098', 0.5, 0.075, 0.55],
  bear: ['#6a4630', 0.24, 0.05, 0.8],
  boeufmusque: ['#4c392e', 0.2, 0.035, 0.8],
  renne: ['#8d7a68', 0.26, 0.02, 1],
  zebre: ['#f2f2f2', 0.28, 0.022, 1],
  gnou: ['#5c5a62', 0.26, 0.022, 1],
  girafe: ['#e2b45a', 0.58, 0.032, 0.7],
  camel: ['#cf9d5e', 0.4, 0.03, 0.7],
  emeu: ['#5e4c40', 0.3, 0.014, 1.2],
  kangourou: ['#b57a4a', 0.2, 0.024, 1.5],
  boar: ['#5a4638', 0.15, 0.022, 1.1],
  macaque: ['#b8a48c', 0.12, 0.018, 1],
  hog: ['#6b5545', 0.05, 0.008, 0.7],
  rabbit: ['#b8a084', 0.06, 0.012, 1.6]
};
/* cou, tête, oreilles, queue (en longueurs de patte) */
const DESH = {
  sheep: [0.35, 0.42, 0.3, 0.15],
  wolf: [0.35, 0.36, 0.5, 0.75],
  fox: [0.3, 0.42, 0.8, 1.1],
  bear: [0.2, 0.4, 0.15, 0],
  boar: [0.05, 0.5, 0.4, 0.35],
  macaque: [0.4, 0.5, 0.1, 0.9],
  hog: [0, 0.9, 0.2, 0],
  rabbit: [0.45, 0.65, 1.4, 0.25],
  renne: [0.55, 0.28, 0.4, 0.12],
  boeufmusque: [0.1, 0.45, 0.2, 0]
};
/* qui marche là-haut, pour de vrai ? */
function desQui(p) {
  const L = [];
  for (const o of contemplation.lookAll()) if (DESB[o.k] && o.p && Sphere.distance(o.p, p) < 0.2) L.push(o.k);
  return L.length ? pick(L) : null;
}
const DESN = {
  lapin: 'mulot',
  mulot: 'mulot',
  blaireau: 'campagnol',
  suri: 'suricate',
  marmotte: 'marmotte',
  wombat: 'wombat',
  sable: 'fennec'
};

sousSolsHabites.brancher();
