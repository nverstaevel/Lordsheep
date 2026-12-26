/* ================= v201 : la mer profonde =================
   Au-dessus de la grande fosse, la coupe n'est plus de la terre mais de l'eau. On glisse vers le bas : le bleu, puis le bleu nuit, puis plus rien, sauf ceux qui portent leur lampe.
   Un cachalot descend à côté de nous, trouve le calmar, et remonte respirer. */
class MerProfonde {
  y = 11;
  st = {};
  E = [];
  vu = {};

  noter(k, P) {
    if (this.vu[k]) return;
    this.vu[k] = 1;
    sousLaTerre.noter(k, P.p);
  }

  plan(P, n, r) {
    sousLaTerre.rv = null;
    P.eau = P.nap = 0;
    P.fo = 2;
    P.inc = 0;
    P.dans = () => false;
    P.N = [];
    P.E = [];
    P.prof = this.y;
    P.fosse = 1;
    const b = (k, x, y, o) => P.B.push({ k, x, y, x0: x, y0: y, ph: n(0, 9), s: 1, d: r() < 0.5 ? 1 : -1, ...o });
    b('fosard', n(-0.4, 0.4), 0.85);
    b('fotor', n(-0.8, 0.8), 0.45);
    for (let i = 0; i < 4; i++) b('fomed', n(-1.3, 1.3), n(0.7, 2), { s: n(0.8, 1.3) });
    b('fothon', 0, 1.55);
    for (let i = 0; i < 3; i++) b('focten', n(-1.2, 1.2), n(2, 3.3));
    b('folant', n(-0.3, 0.3), 3.1);
    for (let i = 0; i < 6; i++) b('fohache', n(-1.3, 1.3), n(2.4, 3.9));
    b('fosipho', 0, 4.4);
    b('focal', n(0.3, 0.6), 6.3, { d: -1, f: 0 });
    b('fogul', n(-0.8, 0.8), 5.6);
    for (let i = 0; i < 3; i++) b('foato', n(-1.1, 1.1), n(5, 8.4), { a: 0 });
    b('fobaud', n(-0.7, 0.7), 7.7);
    b('fodrag', n(-0.8, 0.8), 7);
    b('fovamp', n(-0.7, 0.7), 8.6);
    b('fodumbo', n(-0.7, 0.7), 9.7);
    b('fodumbo', n(-0.7, 0.7), 9.3, { s: 0.7 });
    b('fofond', 0, this.y - 0.28);
    b('fowha', 0, 0, { t: n(4, 12), et: 'haut' });
    P.neige = Array.from({ length: 150 }, () => [n(-largeurDuDessous, largeurDuDessous), n(0, this.y), n(0.0018, 0.005), n(0, 6)]);
    P.ec = [];
    P.pose = Array.from({ length: 16 }, () => [n(-largeurDuDessous, largeurDuDessous), n(0.5, 1.2), r()]);
    this.vu = {};
    return P;
  }

  ciel(g, P, now, Y, h) {
    P.now = now;
    colonneDEau.migrer(P);
    const j = clamp((P.p.dot(directionDuSoleil) + 0.1) / 0.4, 0, 1),
      y0 = Y - h - 0.1,
      y1 = Y + h + 0.1,
      G = g.createLinearGradient(0, y0, 0, y1);
    for (let i = 0; i <= 8; i++) G.addColorStop(i / 8, fzCol(Math.max(0, lerp(y0, y1, i / 8)), j));
    g.fillStyle = G;
    g.fillRect(-largeurDuDessous * 2, y0, largeurDuDessous * 4, y1 - y0);
    if (y0 < 0.02) {
      const c = clamp((0.08 - P.p.dot(directionDuSoleil)) / 0.22, 0, 1),
        S = g.createLinearGradient(0, -echelleDuDessous, 0, 0);
      S.addColorStop(0, '#' + fzA.set('#8fd0f4').lerp(fzB.set('#141c3c'), c).getHexString());
      S.addColorStop(1, '#' + fzA.set('#e4f6fc').lerp(fzB.set('#2c3862'), c).getHexString());
      g.beginPath();
      g.moveTo(-largeurDuDessous, -1);
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.05)
        g.lineTo(x, 0.018 * Math.sin(x * 5 + now * 0.9) + 0.009 * Math.sin(x * 13 - now * 1.4));
      g.lineTo(largeurDuDessous, -1);
      g.closePath();
      g.fillStyle = S;
      g.fill();
      g.lineWidth = 0.012;
      g.strokeStyle = '#ffffffc0';
      g.beginPath();
      for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.05)
        g.lineTo(x, 0.018 * Math.sin(x * 5 + now * 0.9) + 0.009 * Math.sin(x * 13 - now * 1.4));
      g.stroke();
    }
    if (y0 < 2.4 && j > 0.1)
      for (let i = 0; i < 6; i++) {
        const x = -1.6 + i * 0.62 + 0.1 * Math.sin(now * 0.13 + i * 2),
          L = 1.5 + 0.5 * Math.sin(i * 3),
          S = g.createLinearGradient(0, 0, 0, L);
        S.addColorStop(0, `rgba(255,255,255,${0.17 * j})`);
        S.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = S;
        g.beginPath();
        g.moveTo(x, 0.03);
        g.lineTo(x + 0.12, 0.03);
        g.lineTo(x + 0.36, L);
        g.lineTo(x + 0.08, L);
        g.closePath();
        g.fill();
      }
    for (const o of P.neige) {
      const y = (o[1] + now * 0.02) % this.y;
      if (y < y0 || y > y1) continue;
      g.fillStyle = y > 4 ? '#c8d8f060' : '#ffffff70';
      g.fillRect(o[0] + 0.03 * Math.sin(now * 0.2 + o[3]), y, o[2], o[2]);
    }
    /* toucher le noir y laisse des étincelles */ P.ec = P.ec.filter(e => now - e.t < 3.2 && now >= e.t);
    for (const e of P.ec) {
      const u = (now - e.t) / 3.2;
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4,
          d = 0.03 + 0.16 * Math.sqrt(u) * (0.4 + ((i * 0.37) % 1)),
          q = Math.max(0, 1 - u - (i % 4) * 0.08);
        fzL(g, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d - 0.05 * u, 0.026, i % 3 ? '#5ad8ff' : '#8affd0', q);
      }
    }
  }

  /* la profondeur, en tout petit : un mètre par mètre */
  jauge(g, P, W, Hh, r) {
    const m = Math.round((Math.max(0, sousLaTerre.y) / this.y) * 420) * 10;
    g.setTransform(r, 0, 0, r, 0, 0);
    if (sousLaTerre.k < 1 || m < 20) return;
    g.font = 'italic 14px Georgia, serif';
    g.textAlign = 'left';
    g.fillStyle = '#eaf4ffc0';
    g.strokeStyle = '#04102480';
    g.lineWidth = 3;
    const t = `− ${m.toLocaleString('fr-FR')} m`,
      y = Hh * 0.5;
    g.strokeText(t, 16, y);
    g.fillText(t, 16, y);
  }

  attendre(rdt) {
    sousLaTerre.X += -sousLaTerre.X * rdt * 0.1;
    sousLaTerre.Z += (1.35 - sousLaTerre.Z) * rdt * 0.2;
    sousLaTerre.Y += 0.17 * rdt;
    if (sousLaTerre.Y > this.y - 0.9) sousLaTerre.id = 0;
    sousLaTerre.borner();
  }
}
const merProfonde = new MerProfonde();
const fzZ = [
  [0, '#6cd0ea'],
  [1.1, '#2f9cca'],
  [2.3, '#17609a'],
  [3.7, '#0c3062'],
  [5.2, '#071838'],
  [7.5, '#040c20'],
  [11, '#050a18']
];
SSX.fosse = { mer: 1, c: ['#6a6478'], y: [], tr: ['#2a2430', '#3a3040'] };
SSE.fosse = 'utfosse';
const fzA = new THREE.Color(),
  fzB = new THREE.Color();
const fzCol = (y, j) => {
  let i = 0;
  while (i < fzZ.length - 2 && y > fzZ[i + 1][0]) i++;
  const [a, c] = fzZ[i],
    [b, d] = fzZ[i + 1];
  return (
    '#' +
    fzA
      .set(c)
      .lerp(fzB.set(d), clamp((y - a) / (b - a), 0, 1))
      .multiplyScalar(lerp(lerp(0.3, 0.75, clamp(y / 4, 0, 1)), 1, j))
      .getHexString()
  );
};
/* plus c'est profond, plus le trait devient clair : le noir ne se dessine pas sur du noir */
const fzNuit = y => clamp((y - 2.2) / 2.6, 0, 1),
  fzTr = y => '#' + fzA.set('#23263a').lerp(fzB.set('#7f9ccc'), fzNuit(y)).getHexString(),
  fzT = (c, y) =>
    '#' +
    fzA
      .set(c)
      .multiplyScalar(1 - 0.5 * fzNuit(y))
      .lerp(fzB.set('#1c3a6c'), 0.22 * fzNuit(y))
      .getHexString();
const fzE = (g, x, y, a, b, r, c, Y, w = 0.007) => {
    g.beginPath();
    g.ellipse(x, y, a, b, r, 0, TAU);
    g.fillStyle = fzT(c, Y);
    g.fill();
    if (w) {
      g.lineWidth = w;
      g.strokeStyle = fzTr(Y);
      g.stroke();
    }
  },
  fzF = (g, c, Y, w = 0.007) => {
    g.fillStyle = fzT(c, Y);
    g.fill();
    if (w) {
      g.lineWidth = w;
      g.strokeStyle = fzTr(Y);
      g.stroke();
    }
  };
const fzL = (g, x, y, r, c, a = 1) => {
  const G = g.createRadialGradient(x, y, 0, x, y, r);
  G.addColorStop(0, c + 'e0');
  G.addColorStop(0.25, c + '70');
  G.addColorStop(1, c + '00');
  g.globalAlpha = clamp(a, 0, 1);
  g.fillStyle = G;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1;
};

const fzVu = (P, y, m = 0.5) => y > P.vy0 - m && y < P.vy1 + m,
  fzPres = (P, x, y) => P.ec.some(e => Math.hypot(e.x - x, e.y - y) < 0.4);
const fzBete = (k, m, f) => {
  SSH[k] = (b, P, g, dt, now, h) => {
    if (!P.fosse || !fzVu(P, b.y, m)) return;
    g.save();
    f(b, P, g, dt, now, h);
    g.restore();
  };
};
const fzPose = (g, b, s = b.s) => {
    g.translate(b.x, b.y);
    g.scale(b.d < 0 ? -s : s, s);
  },
  fzNage = (b, dt, v, l = 1.35) => {
    b.x += b.d * v * dt;
    if (b.x * b.d > l) b.d = -b.d;
  };
/* --- la lumière --- */
fzBete('fosard', 0.7, (b, P, g, dt, now, h) => {
  b.x = b.x0 + 0.3 * Math.sin(now * 0.07);
  for (let i = 0; i < 64; i++) {
    const a = i * 2.4 + now * (0.55 + 0.15 * Math.sin(i)),
      r = 0.07 + 0.33 * Math.sqrt((i + 0.5) / 64),
      x = b.x + Math.cos(a) * r,
      y = b.y + Math.sin(a) * r * 0.55 + 0.03 * Math.sin(now + i),
      d = Math.sin(a) > 0 ? 1 : -1;
    g.beginPath();
    g.moveTo(x + d * 0.026, y);
    g.quadraticCurveTo(x, y - 0.012, x - d * 0.02, y);
    g.lineTo(x - d * 0.032, y - 0.009);
    g.lineTo(x - d * 0.032, y + 0.009);
    g.lineTo(x - d * 0.02, y);
    g.quadraticCurveTo(x, y + 0.012, x + d * 0.026, y);
    fzF(g, i % 3 ? '#cfe4ee' : '#8fb4cc', y, 0.003);
  }
  h('fosard', b.x, b.y, 0.36);
});
fzBete('fotor', 0.4, (b, P, g, dt, now, h) => {
  fzNage(b, dt, 0.06);
  b.y = b.y0 + 0.12 * Math.sin(now * 0.13);
  fzPose(g, b, 1.2);
  const a = 0.5 * Math.sin(now * 1.3);
  g.beginPath();
  g.moveTo(0.03, 0.01);
  g.quadraticCurveTo(0.05, 0.09 + 0.05 * a, -0.03, 0.13 + 0.06 * a);
  g.quadraticCurveTo(-0.03, 0.07, -0.01, 0.015);
  fzF(g, '#8aa870', b.y);
  fzE(g, -0.085, 0.02, 0.03, 0.012, -0.3, '#8aa870', b.y);
  fzE(g, 0, 0, 0.085, 0.042, 0.05, '#7a8a4a', b.y);
  fzE(g, -0.005, -0.012, 0.055, 0.02, 0.05, '#98a85e', b.y, 0);
  fzE(g, 0.1, -0.008, 0.025, 0.02, 0.1, '#a0bc80', b.y);
  fzE(g, 0.108, -0.012, 0.004, 0.005, 0, '#14141a', 0, 0);
  h('fotor', b.x, b.y, 0.13);
});
fzBete('fomed', 0.4, (b, P, g, dt, now, h) => {
  const u = Math.sin(now * 1.1 + b.ph);
  b.y = b.y0 + 0.16 * Math.sin(now * 0.09 + b.ph);
  b.x = b.x0 + 0.08 * Math.sin(now * 0.06 + b.ph);
  g.translate(b.x, b.y);
  g.scale(b.s, b.s);
  g.strokeStyle = '#f6c8e0a0';
  g.lineWidth = 0.005;
  for (let i = -3; i < 4; i++) {
    g.beginPath();
    g.moveTo(i * 0.015, 0.02);
    g.quadraticCurveTo(i * 0.018 + 0.015 * Math.sin(now + i), 0.1, i * 0.014 + 0.02 * Math.sin(now * 0.8 + i), 0.17);
    g.stroke();
  }
  g.globalAlpha = 0.86;
  g.beginPath();
  g.moveTo(-0.065 - 0.008 * u, 0.025);
  g.quadraticCurveTo(-0.07, -0.07 + 0.012 * u, 0, -0.07 + 0.012 * u);
  g.quadraticCurveTo(0.07, -0.07 + 0.012 * u, 0.065 + 0.008 * u, 0.025);
  g.quadraticCurveTo(0, 0.045, -0.065 - 0.008 * u, 0.025);
  fzF(g, '#f4b8d8', b.y);
  h('fomed', b.x, b.y, 0.1);
});
fzBete('fothon', 0.5, (b, P, g, dt, now, h) => {
  b.t = (b.t || 0) + dt;
  const x = ((b.t * 0.32 + b.ph) % 7) - 3.5;
  for (let i = 0; i < 5; i++) {
    const X = x - i * 0.17 + 0.05 * (i % 2),
      Y = b.y + ((i * 0.4) % 0.3) - 0.1;
    if (Math.abs(X) > 2) continue;
    g.save();
    g.translate(X, Y);
    const q = 0.02 * Math.sin(now * 8 + i);
    g.beginPath();
    g.moveTo(-0.09, 0);
    g.lineTo(-0.135, -0.045 + q);
    g.lineTo(-0.115, 0);
    g.lineTo(-0.135, 0.045 + q);
    g.closePath();
    fzF(g, '#2a4a70', Y);
    g.beginPath();
    g.moveTo(0.11, 0);
    g.quadraticCurveTo(0.03, -0.05, -0.09, 0);
    g.quadraticCurveTo(0.03, 0.05, 0.11, 0);
    fzF(g, '#34587e', Y);
    fzE(g, 0.01, 0.017, 0.06, 0.012, 0, '#d8e4ea', Y, 0);
    fzE(g, 0.075, -0.006, 0.005, 0.005, 0, '#0c0c12', 0, 0);
    g.restore();
    if (i === 2) h('fothon', X, Y, 0.2);
  }
});
/* --- le crépuscule --- */
fzBete('focten', 0.3, (b, P, g, dt, now, h) => {
  b.y = b.y0 + 0.14 * Math.sin(now * 0.11 + b.ph);
  b.x = b.x0 + 0.07 * Math.sin(now * 0.08 + b.ph);
  g.translate(b.x, b.y);
  g.rotate(0.3 * Math.sin(now * 0.15 + b.ph));
  g.beginPath();
  g.ellipse(0, 0, 0.045, 0.065, 0, 0, TAU);
  g.fillStyle = '#d8f0ff38';
  g.fill();
  g.lineWidth = 0.005;
  g.strokeStyle = '#e8f8ffa0';
  g.stroke();
  for (let r = -1; r < 2; r++)
    for (let i = 0; i < 8; i++) {
      const v = (i / 8 + now * 0.5 + r * 0.2) % 1;
      g.fillStyle = `hsl(${v * 320},95%,72%)`;
      const y = -0.05 + i * 0.0142;
      g.fillRect(r * 0.026 * Math.sqrt(Math.max(0.1, 1 - Math.pow(y / 0.06, 2))) - 0.004, y, 0.008, 0.008);
    }
  h('focten', b.x, b.y, 0.08);
});
fzBete('folant', 1.8, (b, P, g, dt, now, h) => {
  const nuit = P.p.dot(directionDuSoleil) < -0.02;
  b.yv = b.yv ?? (nuit ? 1.3 : 3.1);
  b.yv += ((nuit ? 1.3 : 3.1) - b.yv) * Math.min(1, dt * 0.05);
  b.y = b.yv;
  b.x = b.x0 + 0.5 * Math.sin(now * 0.05);
  const d = Math.cos(now * 0.05) > 0 ? 1 : -1;
  for (let i = 0; i < 26; i++) {
    const x = b.x + (((i * 0.618) % 1) - 0.5) * 1.1 + 0.03 * Math.sin(now * 0.6 + i),
      y = b.y + (((i * 0.377) % 1) - 0.5) * 0.5 + 0.02 * Math.sin(now * 0.8 + i * 2);
    g.beginPath();
    g.moveTo(x + d * 0.036, y);
    g.quadraticCurveTo(x, y - 0.02, x - d * 0.03, y);
    g.lineTo(x - d * 0.048, y - 0.013);
    g.lineTo(x - d * 0.048, y + 0.013);
    g.lineTo(x - d * 0.03, y);
    g.quadraticCurveTo(x, y + 0.02, x + d * 0.036, y);
    fzF(g, '#5a7a9a', y, 0.004);
    fzE(g, x + d * 0.023, y - 0.004, 0.006, 0.006, 0, '#f4faff', 0, 0);
    const l = 0.55 + 0.45 * Math.sin(now * 1.7 + i * 1.3);
    for (let k = 0; k < 4; k++) {
      g.fillStyle = `rgba(138,232,255,${0.5 + 0.5 * l})`;
      g.fillRect(x + d * (0.012 - k * 0.012) - 0.002, y + 0.008, 0.004, 0.004);
    }
    if (i % 5 === 0) fzL(g, x, y, 0.07, '#8ae8ff', 0.5 * l);
  }
  h('folant', b.x, b.y, 0.4);
});
fzBete('fohache', 0.3, (b, P, g, dt, now, h) => {
  fzNage(b, dt, 0.025);
  b.y = b.y0 + 0.03 * Math.sin(now * 0.5 + b.ph);
  fzPose(g, b);
  g.beginPath();
  g.moveTo(0.045, -0.01);
  g.quadraticCurveTo(0.02, -0.045, -0.02, -0.02);
  g.lineTo(-0.055, -0.026);
  g.lineTo(-0.05, 0.004);
  g.lineTo(-0.02, 0);
  g.quadraticCurveTo(0, 0.05, 0.035, 0.035);
  g.closePath();
  fzF(g, '#c8d4e0', b.y - 1.2, 0.005);
  fzE(g, 0.024, -0.014, 0.011, 0.012, 0, '#e8f0f4', 0, 0.003);
  fzE(g, 0.026, -0.018, 0.006, 0.006, 0, '#101018', 0, 0);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = '#9af0ff';
    g.fillRect(-0.005 + i * 0.01, 0.03 - 0.002 * i, 0.004, 0.006);
  }
  h('fohache', b.x, b.y, 0.06);
});
fzBete('fosipho', 0.8, (b, P, g, dt, now, h) => {
  const X = i => -0.95 + i * 0.044 + 0.12 * Math.sin(now * 0.05),
    Y = i => b.y + 0.2 * Math.sin(i * 0.16 + now * 0.22) + 0.1 * Math.sin(i * 0.07 - now * 0.1);
  g.strokeStyle = '#8ab8ff90';
  g.lineWidth = 0.008;
  g.beginPath();
  for (let i = 0; i < 44; i++) g.lineTo(X(i), Y(i));
  g.stroke();
  for (let i = 0; i < 44; i++) {
    const l = Math.pow(0.5 + 0.5 * Math.sin(i * 0.35 - now * 2), 2),
      x = X(i),
      y = Y(i);
    if (i % 2) {
      g.strokeStyle = '#8ab8ff50';
      g.lineWidth = 0.003;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 0.015 * Math.sin(now + i), y + 0.09);
      g.stroke();
    }
    fzE(g, x, y, 0.011, 0.014, 0, '#cfe2ff', 0, 0);
    if (l > 0.1) fzL(g, x, y, 0.06, i % 4 ? '#7ab0ff' : '#ff9ad8', l);
    if (i % 11 === 5) h('fosipho', x, y, 0.2);
  }
});
/* --- la nuit --- */
fzBete('fogul', 0.5, (b, P, g, dt, now, h) => {
  fzNage(b, dt, 0.03, 1.1);
  b.y = b.y0 + 0.1 * Math.sin(now * 0.12 + b.ph);
  const o = clamp(Math.sin(now * 0.35 + b.ph) * 6 - 4.6, 0, 1);
  fzPose(g, b);
  g.lineCap = 'round';
  for (const [w, c] of [
    [0.026, fzTr(b.y)],
    [0.014, '#2a2438']
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(0, 0);
    for (let i = 1; i < 14; i++) g.lineTo(-i * 0.034, 0.03 * Math.sin(i * 0.55 - now * 2) * Math.min(1, i / 5));
    g.stroke();
  }
  g.beginPath();
  g.moveTo(-0.02, -0.02);
  g.quadraticCurveTo(0.08, -0.05 - 0.06 * o, 0.16, -0.01 - 0.07 * o);
  g.quadraticCurveTo(0.1, 0.06 + 0.13 * o, 0, 0.05 + 0.1 * o);
  g.closePath();
  fzF(g, '#3a3048', b.y);
  g.beginPath();
  g.moveTo(0.155, -0.005 - 0.06 * o);
  g.quadraticCurveTo(0.08, 0.02, 0.0, 0.035 + 0.07 * o);
  g.strokeStyle = fzTr(b.y);
  g.lineWidth = 0.005;
  g.stroke();
  fzE(g, 0.12, -0.03 - 0.055 * o, 0.007, 0.007, 0, '#e8f4ff', 0, 0);
  fzL(g, -0.46 * b.s, 0.02 * Math.sin(now * 2), 0.08, '#ff8ac8', 0.6 + 0.4 * Math.sin(now * 2.5));
  h('fogul', b.x, b.y, 0.17);
});
fzBete('foato', 0.3, (b, P, g, dt, now, h) => {
  b.y = b.y0 + 0.1 * Math.sin(now * 0.1 + b.ph);
  if (fzPres(P, b.x, b.y)) {
    if (!(b.a > 0)) merProfonde.noter('foalarme', P);
    b.a = 3;
  }
  b.a = Math.max(0, b.a - dt);
  g.translate(b.x, b.y);
  const u = 1 + 0.05 * Math.sin(now * 1.4 + b.ph);
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14 + 0.1 * Math.sin(now * 0.5),
      q = 0.12 + 0.04 * Math.sin(now * 0.7 + i);
    g.strokeStyle = '#e8604a90';
    g.lineWidth = 0.005;
    g.beginPath();
    g.moveTo(Math.cos(a) * 0.05, Math.sin(a) * 0.028);
    g.quadraticCurveTo(Math.cos(a) * 0.09, Math.sin(a) * 0.05 + 0.04, Math.cos(a) * q, Math.sin(a) * 0.07 + 0.1);
    g.stroke();
  }
  fzE(g, 0, 0, 0.062 * u, 0.034 * u, 0, '#b83a3a', b.y - 1.5);
  fzE(g, 0, -0.004, 0.036, 0.018, 0, '#e8705a', b.y - 1.5, 0.004);
  const n = Math.floor(now * 9) % 14;
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14,
      d = (i - n + 14) % 14,
      l = b.a > 0 ? Math.max(0, 1 - d / 5) * Math.min(1, b.a) : i % 5 === 0 ? 0.25 : 0;
    if (l > 0.02) fzL(g, Math.cos(a) * 0.058, Math.sin(a) * 0.032, 0.07, '#5ac8ff', l);
  }
  h('foato', b.x, b.y, 0.13);
});
fzBete('fobaud', 0.4, (b, P, g, dt, now, h) => {
  b.x = b.x0 + 0.16 * Math.sin(now * 0.06 + b.ph);
  b.d = Math.cos(now * 0.06 + b.ph) > 0 ? 1 : -1;
  b.y = b.y0 + 0.05 * Math.sin(now * 0.3);
  fzPose(g, b, 1.25);
  const lx = 0.15 + 0.012 * Math.sin(now * 0.9),
    ly = -0.1 + 0.015 * Math.sin(now * 1.3),
    l = 0.75 + 0.25 * Math.sin(now * 2.1);
  fzL(g, lx, ly, 0.3, '#a8f0d8', l * 0.75);
  g.beginPath();
  g.moveTo(-0.08, 0);
  g.lineTo(-0.14, -0.04 + 0.015 * Math.sin(now * 2));
  g.lineTo(-0.13, 0.045);
  g.closePath();
  fzF(g, '#5a4652', b.y);
  fzE(g, 0, 0, 0.1, 0.078, 0, '#5a4450', b.y - 1.2);
  g.beginPath();
  g.moveTo(0.095, -0.012);
  g.quadraticCurveTo(0.05, 0.035, 0.03, 0.012);
  g.quadraticCurveTo(0.05, 0.08, 0.1, 0.03);
  g.closePath();
  g.fillStyle = '#12080e';
  g.fill();
  g.fillStyle = '#f0ece0';
  for (let i = 0; i < 6; i++) {
    const x = 0.038 + i * 0.01;
    g.beginPath();
    g.moveTo(x, 0.018 - i * 0.004);
    g.lineTo(x + 0.003, 0.036 - i * 0.003);
    g.lineTo(x + 0.007, 0.017 - i * 0.004);
    g.fill();
  }
  fzE(g, 0.048, -0.03, 0.008, 0.008, 0, '#cfe8f0', 0, 0.003);
  g.strokeStyle = fzTr(b.y);
  g.lineWidth = 0.007;
  g.beginPath();
  g.moveTo(0.02, -0.074);
  g.quadraticCurveTo(0.05, -0.17, lx, ly);
  g.stroke();
  fzE(g, lx, ly, 0.013, 0.013, 0, '#e8fff4', 0, 0);
  h('fobaud', b.x, b.y, 0.16);
});
fzBete('fodrag', 0.3, (b, P, g, dt, now, h) => {
  fzNage(b, dt, 0.045, 1.15);
  b.y = b.y0 + 0.12 * Math.sin(now * 0.17 + b.ph);
  fzPose(g, b, 1.1);
  g.lineCap = 'round';
  for (const [w, c] of [
    [0.044, fzTr(b.y)],
    [0.032, '#1c1a28']
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(0.1, 0);
    for (let i = 0; i < 9; i++) g.lineTo(0.06 - i * 0.034, (0.016 * Math.sin(i * 0.7 - now * 3) * i) / 4);
    g.stroke();
  }
  for (let i = 0; i < 9; i++) {
    g.fillStyle = '#7ae0ff';
    g.fillRect(0.08 - i * 0.032, 0.012 + (0.016 * Math.sin(i * 0.7 - now * 3) * i) / 4, 0.005, 0.005);
  }
  fzE(g, 0.108, -0.006, 0.007, 0.007, 0, '#f4f8ff', 0, 0);
  fzL(g, 0.118, 0.006, 0.1, '#ff4a3a', 0.8);
  g.strokeStyle = '#8ab0d0';
  g.lineWidth = 0.004;
  g.beginPath();
  g.moveTo(0.1, 0.02);
  g.quadraticCurveTo(0.09, 0.07, 0.1 + 0.02 * Math.sin(now), 0.11);
  g.stroke();
  fzL(g, 0.1 + 0.02 * Math.sin(now), 0.11, 0.06, '#8affd8', 0.7);
  h('fodrag', b.x, b.y, 0.15);
});
fzBete('fovamp', 0.4, (b, P, g, dt, now, h) => {
  b.y = b.y0 + 0.08 * Math.sin(now * 0.2);
  b.x = b.x0 + 0.1 * Math.sin(now * 0.07);
  const o = clamp(Math.sin(now * 0.22 + b.ph) * 5 - 3.4, 0, 1);
  g.translate(b.x, b.y);
  g.beginPath();
  for (let i = 0; i <= 16; i++) {
    const u = (i / 16) * 2 - 1,
      y = 0.03 + (i % 2 ? 0.1 : 0.075) * (1 - 0.5 * o) + 0.006 * Math.sin(now * 2 + i);
    g.lineTo(u * (0.075 + 0.055 * o), y);
  }
  g.lineTo(0.045, -0.03);
  g.quadraticCurveTo(0, -0.1, -0.045, -0.03);
  g.closePath();
  fzF(g, '#8a2a3e', b.y - 1.6);
  for (const k of [1, -1]) {
    fzE(g, k * 0.055, -0.055 + 0.012 * Math.sin(now * 2.4), 0.026, 0.013, -k * 0.5, '#a83a4e', b.y - 1.6, 0.005);
    fzE(g, k * 0.024, -0.008, 0.013, 0.013, 0, '#7ac8f0', 0, 0.004);
    fzE(g, k * 0.024, -0.008, 0.006, 0.006, 0, '#08101c', 0, 0);
    fzL(g, k * (0.07 + 0.05 * o), 0.11 - 0.03 * o, 0.05, '#7ad8ff', 0.5 + 0.4 * Math.sin(now * 1.7 + k));
  }
  h('fovamp', b.x, b.y, 0.14);
});
/* --- le cachalot et le calmar --- */
fzBete('focal', 0.9, (b, P, g, dt, now, h) => {
  const W = P.B.find(o => o.k === 'fowha'),
    pr = W && Math.hypot(W.x - b.x, W.y - b.y) < 0.75;
  if (pr && !b.f) {
    b.f = 5;
    b.en = { x: b.x, y: b.y, t: now };
    merProfonde.noter('focalmar', P);
    b.vx = (b.x > W.x ? 1 : -1) * 0.75;
    if (Math.abs(b.x + b.vx) > 1) b.vx = -b.vx;
  }
  if (b.f > 0) {
    b.f = Math.max(0, b.f - dt);
    b.x = clamp(b.x + b.vx * dt * clamp((b.f - 3) / 2, 0, 1), -0.95, 0.95);
    b.y += dt * 0.13 * clamp((b.f - 2) / 3, 0, 1);
    b.d = b.vx > 0 ? -1 : 1;
  } else {
    b.y += (b.y0 - b.y) * Math.min(1, dt * 0.1);
    b.x += 0.03 * dt * -b.d;
    if (Math.abs(b.x) > 1) b.d = Math.sign(b.x);
  }
  if (b.en) {
    const u = (now - b.en.t) / 7;
    if (u > 1 || u < 0) b.en = null;
    else
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.arc(
          b.en.x + Math.cos(i * 2.4) * 0.16 * Math.sqrt(u) * (0.4 + i / 9),
          b.en.y + Math.sin(i * 2.4) * 0.12 * Math.sqrt(u),
          0.05 + 0.07 * u,
          0,
          TAU
        );
        g.fillStyle = `rgba(6,4,14,${0.55 * (1 - u)})`;
        g.fill();
      }
  }
  fzPose(g, b, 1.35);
  g.lineCap = 'round';
  const L = b.f > 2 ? 0.5 : 1;
  for (let i = 0; i < 10; i++) {
    const lo = i > 7,
      l = lo ? 0.42 : 0.2,
      a = ((i % 8) - 3.5) * 0.055 * L;
    for (const [w, c] of [
      [lo ? 0.012 : 0.019, fzTr(b.y)],
      [lo ? 0.006 : 0.012, fzT('#d8606e', b.y - 1.2)]
    ]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(0.05, ((i % 8) - 3.5) * 0.007);
      g.bezierCurveTo(
        0.05 + l * 0.35,
        a * 1.1 + 0.03 * Math.sin(now * 1.1 + i),
        0.05 + l * 0.7,
        a * 0.7 - 0.05 * Math.sin(now * 0.9 + i * 1.7),
        0.05 + l,
        a * 1.3 + 0.045 * Math.sin(now * 0.8 + i * 2.3)
      );
      g.stroke();
    }
  }
  g.beginPath();
  g.moveTo(-0.36, 0);
  g.lineTo(-0.24, -0.085 + 0.015 * Math.sin(now * 1.5));
  g.lineTo(-0.17, 0);
  g.lineTo(-0.24, 0.085 - 0.015 * Math.sin(now * 1.5));
  g.closePath();
  fzF(g, '#c8485a', b.y - 1.2);
  g.beginPath();
  g.moveTo(-0.35, 0);
  g.quadraticCurveTo(-0.15, -0.07, 0.0, -0.045);
  g.quadraticCurveTo(0.05, -0.04, 0.06, 0);
  g.quadraticCurveTo(0.05, 0.04, 0, 0.045);
  g.quadraticCurveTo(-0.15, 0.07, -0.35, 0);
  fzF(g, '#c8485a', b.y - 1.2);
  fzE(g, 0.03, -0.012, 0.023, 0.023, 0, '#f8f0d8', 0, 0.005);
  fzE(g, 0.034, -0.012, 0.013, 0.014, 0, '#10101a', 0, 0);
  for (let i = 0; i < 8; i++) {
    const l = Math.pow(Math.max(0, Math.sin(now * 1.2 - i * 0.5)), 3);
    if (l > 0.05) fzL(g, -0.3 + i * 0.038, 0.012, 0.05, '#9ae8ff', l * 0.8);
  }
  h('focal', b.x, b.y, 0.34);
});
SSH.fowha = (b, P, g, dt, now, h) => {
  if (!P.fosse) return;
  b.t -= dt;
  b.a = b.a || 0;
  let vy = 0,
    vx = 0;
  const C = P.B.find(o => o.k === 'focal');
  if (b.et === 'haut') {
    b.y += (0.13 - b.y) * Math.min(1, dt * 0.5);
    vx = 0.07 * b.d;
    if (Math.abs(b.x) > 0.4) b.d = -Math.sign(b.x);
    if (b.t <= 0 && Math.abs(b.y - 0.13) < 0.05) {
      b.et = 'sonde';
      merProfonde.noter('fosonde', P);
    }
  } else if (b.et === 'sonde') {
    vy = 0.3;
    vx = clamp((C ? C.x : 0) - b.x, -0.09, 0.09);
    if (b.y > 6.1) {
      b.et = 'cherche';
      b.t = 14;
    }
  } else if (b.et === 'cherche') {
    vx = 0.11 * b.d;
    if (Math.abs(b.x) > 0.35) b.d = -Math.sign(b.x);
    vy = 0.04 * Math.sin(now * 0.4);
    if (b.t <= 0) {
      b.et = 'monte';
      merProfonde.noter('foremonte', P);
    }
  } else {
    vy = -0.32;
    vx = 0.03 * b.d;
    if (b.y < 0.3) {
      b.et = 'haut';
      b.t = 24;
      b.so = now;
    }
  }
  b.x = clamp(b.x + vx * dt, -0.6, 0.6);
  b.y += vy * dt;
  if (Math.abs(vx) > 0.02) b.d = Math.sign(vx);
  b.a += ((vy ? Math.atan2(vy, Math.max(0.03, Math.abs(vx))) : 0) * (b.et === 'cherche' ? 0.3 : 0.9) - b.a) * Math.min(1, dt * 0.8);
  if (!fzVu(P, b.y, 0.8)) return;
  g.save();
  if (b.so && now - b.so < 4) {
    const u = (now - b.so) / 4;
    for (let i = 0; i < 12; i++) {
      g.fillStyle = `rgba(255,255,255,${0.7 * (1 - u)})`;
      g.beginPath();
      g.arc(
        b.x + b.d * 0.32 + ((i % 5) - 2) * 0.03 * (1 + u),
        -0.06 - 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.2)) * (0.5 + (i % 4) / 6),
        0.014 + 0.02 * u,
        0,
        TAU
      );
      g.fill();
    }
  }
  fzPose(g, b, 1.35);
  g.rotate(b.a);
  const q = 0.05 * Math.sin(now * 1.6),
    Y = b.y - 1.8;
  g.beginPath();
  g.moveTo(-0.3, 0.0);
  g.quadraticCurveTo(-0.4, q * 0.6, -0.44, q);
  g.lineTo(-0.53, q - 0.05);
  g.quadraticCurveTo(-0.49, q, -0.53, q + 0.05);
  g.lineTo(-0.43, q + 0.02);
  g.quadraticCurveTo(-0.36, 0.05, -0.28, 0.05);
  fzF(g, '#5c6270', Y, 0.009);
  g.beginPath();
  g.moveTo(0.36, -0.08);
  g.quadraticCurveTo(0.4, -0.02, 0.37, 0.035);
  g.lineTo(0.12, 0.055);
  g.quadraticCurveTo(-0.1, 0.13, -0.32, 0.045);
  g.quadraticCurveTo(-0.36, 0.01, -0.31, -0.012);
  g.quadraticCurveTo(-0.2, -0.06, -0.12, -0.075);
  g.lineTo(-0.09, -0.095);
  g.lineTo(-0.05, -0.085);
  g.quadraticCurveTo(0.12, -0.135, 0.36, -0.08);
  fzF(g, '#6a707e', Y, 0.009);
  g.beginPath();
  g.moveTo(0.35, 0.04);
  g.lineTo(0.13, 0.062);
  g.lineTo(0.14, 0.078);
  g.lineTo(0.34, 0.056);
  g.closePath();
  fzF(g, '#9aa0aa', Y, 0.006);
  g.beginPath();
  g.moveTo(0.08, 0.05);
  g.quadraticCurveTo(0.06, 0.12, -0.01, 0.13);
  g.quadraticCurveTo(0, 0.08, 0.03, 0.055);
  fzF(g, '#565c6a', Y, 0.007);
  fzE(g, 0.125, 0.03, 0.007, 0.006, 0, '#101018', 0, 0);
  g.strokeStyle = '#ffffff28';
  g.lineWidth = 0.004;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(-0.2 + i * 0.07, 0.01 + 0.012 * (i % 2));
    g.lineTo(-0.15 + i * 0.07, 0.014 + 0.012 * (i % 2));
    g.stroke();
  }
  g.restore();
  h('fowha', b.x, b.y, 0.42);
  if (b.et === 'cherche' && Math.sin(now * 7) > 0.4) {
    g.strokeStyle = '#a8c8f030';
    g.lineWidth = 0.004;
    for (let i = 1; i < 4; i++) {
      g.beginPath();
      g.arc(b.x + b.d * 0.5, b.y, i * 0.1, b.d > 0 ? -0.5 : Math.PI - 0.5, b.d > 0 ? 0.5 : Math.PI + 0.5);
      g.stroke();
    }
  }
};
/* --- tout en bas --- */
fzBete('fodumbo', 0.3, (b, P, g, dt, now, h) => {
  b.x = b.x0 + 0.2 * Math.sin(now * 0.07 + b.ph);
  b.y = b.y0 + 0.1 * Math.sin(now * 0.23 + b.ph);
  g.translate(b.x, b.y);
  g.scale(b.s * 1.2, b.s * 1.2);
  const f = Math.sin(now * 2.2 + b.ph),
    Y = b.y - 5;
  for (let i = -3; i < 4; i++) {
    g.beginPath();
    g.moveTo(i * 0.014 - 0.01, 0.03);
    g.quadraticCurveTo(i * 0.018, 0.07, i * 0.02 + 0.008 * Math.sin(now + i), 0.085);
    g.quadraticCurveTo(i * 0.018 + 0.01, 0.06, i * 0.014 + 0.01, 0.03);
    fzF(g, '#e88a68', Y, 0.005);
  }
  for (const k of [1, -1]) fzE(g, k * 0.062, -0.045 - 0.014 * f, 0.032, 0.015, -k * (0.5 + 0.4 * f), '#f6b492', Y, 0.006);
  fzE(g, 0, 0, 0.058, 0.055, 0, '#f0a07a', Y);
  for (const k of [1, -1]) {
    fzE(g, k * 0.025, 0.004, 0.011, 0.013, 0, '#1a1418', 0, 0);
    fzE(g, k * 0.025 + 0.003, -0.001, 0.003, 0.003, 0, '#ffffff', 0, 0);
  }
  h('fodumbo', b.x, b.y, 0.1);
  if (P.vy1 > b.y && sousLaTerre.on) merProfonde.noter('fodumbo', P);
});
fzBete('fofond', 1.2, (b, P, g, dt, now, h) => {
  const y0 = b.y,
    sol = x => y0 + 0.03 * Math.sin(x * 2.3 + 1) + 0.015 * Math.sin(x * 6);
  g.beginPath();
  g.moveTo(-largeurDuDessous, merProfonde.y + 1);
  for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.06) g.lineTo(x, sol(x));
  g.lineTo(largeurDuDessous, merProfonde.y + 1);
  g.closePath();
  g.fillStyle = '#2c3048';
  g.fill();
  g.lineWidth = 0.009;
  g.strokeStyle = '#7488b4';
  g.beginPath();
  for (let x = -largeurDuDessous; x <= largeurDuDessous + 0.01; x += 0.06) g.lineTo(x, sol(x));
  g.stroke();
  fzL(g, 0.1, y0 - 0.05, 1.1, '#6a8ad8', 0.2);
  /* une baleine est venue se reposer ici */ g.strokeStyle = '#e0dcd0';
  g.lineCap = 'round';
  for (const [w, c] of [
    [0.032, '#4a5878'],
    [0.02, '#c8c8c8']
  ]) {
    g.strokeStyle = c;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(-0.32, sol(-0.3) - 0.13);
    g.quadraticCurveTo(0.1, sol(0) - 0.21, 0.5, sol(0.5) - 0.03);
    g.stroke();
    for (let i = 0; i < 7; i++) {
      const x = -0.22 + i * 0.085,
        y = sol(x);
      g.lineWidth = w * 0.75;
      g.beginPath();
      g.moveTo(x, y - 0.165 + 0.012 * i);
      g.quadraticCurveTo(x - 0.055, y - 0.08, x - 0.012, y - 0.004);
      g.stroke();
    }
  }
  g.beginPath();
  g.moveTo(-0.34, sol(-0.34) - 0.15);
  g.quadraticCurveTo(-0.5, sol(-0.5) - 0.15, -0.72, sol(-0.7) - 0.005);
  g.lineTo(-0.4, sol(-0.4) - 0.005);
  g.closePath();
  g.fillStyle = '#c8c8c8';
  g.fill();
  g.lineWidth = 0.008;
  g.strokeStyle = '#4a5878';
  g.stroke();
  fzE(g, -0.42, sol(-0.42) - 0.075, 0.02, 0.02, 0, '#3a4460', 0, 0);
  h('foos', 0, y0 - 0.08, 0.3);
  for (let i = 0; i < 22; i++) {
    const x = -0.3 + i * 0.036,
      y = sol(x) - 0.12 + 0.01 * (i % 3) + 0.1 * Math.max(0, i / 22 - 0.2);
    g.strokeStyle = '#d83a4a';
    g.lineWidth = 0.004;
    for (const k of [-1, 0, 1]) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + k * 0.009 + 0.004 * Math.sin(now + i), y - 0.024);
      g.stroke();
    }
  }
  for (const [x, o, q] of P.pose) {
    const y = sol(x);
    if (Math.abs(x + 0.1) < 0.7) continue;
    if (q < 0.35) {
      fzE(g, x + 0.05 * Math.sin(now * 0.02 + x * 9), y - 0.016, 0.055, 0.022, 0, '#b88aa0', 0, 0.005);
      for (let i = 0; i < 4; i++) {
        g.strokeStyle = '#d8a8bc';
        g.lineWidth = 0.005;
        g.beginPath();
        g.moveTo(x - 0.03 + i * 0.02, y - 0.034);
        g.lineTo(x - 0.034 + i * 0.022, y - 0.052);
        g.stroke();
      }
      h('foholo', x, y - 0.02, 0.07);
    } else {
      g.strokeStyle = '#c8b0d0';
      g.lineWidth = 0.008;
      g.beginPath();
      g.moveTo(x, y);
      const X = x + 0.03 * Math.sin(now * 0.5 + x * 4),
        H0 = y - 0.22 * o;
      g.quadraticCurveTo(x, y - 0.1, X, H0);
      g.stroke();
      for (let i = -4; i < 5; i++) {
        g.lineWidth = 0.005;
        g.strokeStyle = q > 0.7 ? '#f0c04a' : '#e88ab0';
        g.beginPath();
        g.moveTo(X, H0);
        g.quadraticCurveTo(X + i * 0.012, H0 - 0.04, X + i * 0.021, H0 - 0.045 + Math.abs(i) * 0.006);
        g.stroke();
      }
      h('folys', X, H0, 0.06);
    }
  }
  if (sousLaTerre.on && P.vy1 > y0) merProfonde.noter('fobas', P);
});

Object.assign(UTTX, {
  fosard: 'Mille sardines, une seule idée',
  fotor: 'Une tortue luth. Elle descend plus bas qu’on ne croit',
  fomed: 'Une méduse monte et descend avec la lumière',
  fothon: 'Des thons, pressés d’être ailleurs',
  focten: 'Un cténophore : l’arc-en-ciel n’est pas à lui, il le peigne',
  folant: 'Des poissons-lanternes. La nuit, ils montent dîner',
  fohache: 'Un poisson-hache, mince comme une lame, argenté pour qu’on ne le voie pas',
  fosipho: 'Un siphonophore : des milliers de petits êtres qui n’en font qu’un',
  fogul: 'Un grandgousier : presque rien, et une bouche',
  foato: 'Une méduse couronnée. Touchez l’eau tout près : elle appelle',
  fobaud: 'La baudroie allume sa lampe et attend',
  fodrag: 'Un poisson-dragon. Il éclaire en rouge : lui seul voit cette couleur',
  fovamp: 'Le vampire des abysses ne mord personne. Il mange de la neige',
  focal: 'Le calmar géant. Ses yeux sont grands comme des assiettes',
  fowha: 'Le cachalot retient son souffle depuis longtemps',
  fodumbo: 'Un poulpe Dumbo : il nage avec les oreilles',
  foos: 'Une baleine s’est couchée ici. Elle nourrit tout un village',
  foholo: 'Un concombre de mer. Il marche, si, si',
  folys: 'Un lys de mer : c’est un animal, et il est très ancien'
});
