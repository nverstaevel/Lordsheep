/* ================= v107 : les lisières =================
   Un milieu ne s'arrête pas : il s'éclaircit. Chaque endroit de la planète connaît son dosage (un peu de forêt, beaucoup de prairie, un soupçon de désert),
   et ce dosage décide de la couleur du sol, de l'herbe, des buissons et de leur densité. Les fauvettes, elles, déplacent la frontière graine par graine. */
const LIN = SUR_TELEPHONE ? { n: 1400, b: 3 } : { n: 4200, b: 5 },
  LIV = () => ({ on: 0, st: {}, M: [], L: [], B: [], V: [], vt: 0, at: 0, vp: new V3(9, 9, 9), sz: -1, c: null, fr: 0 });
class Lisieres extends Systeme {
  constructor() {
    super('LI');
    Object.assign(this, LIV());
  }

  recommencer() {
    const avant = this.on;
    Object.assign(this, LIV());
    for (const m of [...liG, liOis]) m.count = 0;
    if (!natureDesPays.on || relief.play) {
      cielDesClimats.on = 0;
      if (avant) refresh();
      return;
    }
    tourbiere.on = 0;
    this.M = liLieux();
    cielDesClimats.calculer();
    this.on = 1;
    refresh();
    /* ce qui est déjà là : troncs, rochers, terriers, mares */
    const G = {},
      vc = contemplation.vc.clone(),
      vu = new Set(),
      met = (p, r) => {
        if (!p || !isFinite(p.x)) return;
        const s = new Set();
        for (let i = 0; i < 9; i++) s.add(liCase(i ? Sphere.decaler(p, r + 0.02, i * 0.785, _li1) : p));
        for (const c of s) (G[c] = G[c] || []).push({ p: p.clone(), r });
      };
    for (const [x, y, z] of [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
      [1, 1, 1],
      [1, 1, -1],
      [1, -1, 1],
      [1, -1, -1],
      [-1, 1, 1],
      [-1, 1, -1],
      [-1, -1, 1],
      [-1, -1, -1]
    ]) {
      contemplation.vc.set(x, y, z).normalize();
      collisions.obstacles();
      for (const o of collisions.O) {
        const c = Math.round(o.p.x * 3e3) + ',' + Math.round(o.p.y * 3e3) + ',' + Math.round(o.p.z * 3e3);
        if (vu.has(c)) continue;
        vu.add(c);
        met(o.p, o.r);
      }
    }
    contemplation.vc.copy(vc);
    collisions.oT = 0;
    met(bushAustralien.B, 0.055);
    met(jungle.B, 0.055);
    met(grandEte.c, 0.055);
    met(natureDesPays.S && natureDesPays.S.c, 0.04);
    met(feuEtRepousse.c, 0.105);
    met(natureDesPays.cl, 0.035);
    met(natureDesPays.cb, 0.045);
    this.G = G;
    const libre = this.plein(),
      sec = q =>
        Planete.altitude(q) > 0.0125 &&
        Planete.altitude(q) < 0.135 &&
        Math.abs(q.y) < 0.885 &&
        !Planete.estMouille(q, 0.008) &&
        !Planete.estTropRaide(q);
    for (let i = 0; i < LIN.n * 14 && this.L.length < LIN.n; i++) {
      const q = Sphere.lieuAuHasard();
      if (!sec(q)) continue;
      const W = this.mix(q),
        e = liLis(W),
        c = noise(q.x * 8 + 1, q.y * 8 + 4, q.z * 8 + 9);
      if (Math.random() > (0.2 + 0.7 * e + 0.75 * (1 - W.prairie - W.foret)) * clamp(0.5 + 1.6 * c, 0.15, 1.2)) continue;
      const o = liPlante(q, W, 1);
      if (!libre(q, LIBOIS[o.i] ? 0.005 + LIBOIS[o.i] * o.s : 0.004)) continue;
      this.L.push(o);
      if (LIBOIS[o.i]) {
        met(q, 0.004 + LIBOIS[o.i] * o.s);
        this.V.push(o);
      }
    }
    const P = this.V.filter(o => o.i === 2 || o.i === 3);
    for (let i = 0; i < LIN.b && P.length > 8; i++) {
      const v = pick(P);
      this.B.push({ ...ozOis(v.p, liHt(v)), i, v, st: 'pose', t: rnd(2, 9), n: 0 });
    }
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    liAir(dt);
    const jour = this.B.length && Horloge.soleil(this.B[0].p) > -0.06;
    for (const v of this.V) if (v.k < 1) v.k = Math.min(1, v.k + dt / 45);
    for (const b of this.B) {
      if (!ozFil(b, dt, 0.16)) continue;
      b.t -= dt;
      if (b.st === 'vole') {
        b.st = 'pose';
        b.t = rnd(3, 10);
        b.n++;
        this.noter('fauvettelisiere', b.p); /* une graine sur trois tombe un peu plus loin que la dernière */
        if (b.n % 3 === 0) {
          const q = Sphere.autourDe(
            b.p,
            0.022,
            q =>
              Planete.altitude(q) > 0.0125 &&
              Planete.altitude(q) < 0.13 &&
              !Planete.estMouille(q, 0.008) &&
              !Planete.estTropRaide(q) &&
              this.V.every(v => Sphere.distance(v.p, q) > 0.008) &&
              this.plein()(q, 0.008),
            14
          );
          if (q) {
            const o = liPlante(q, this.mix(q), 0);
            if (LIBOIS[o.i]) {
              if (this.L.length >= LIN.n) {
                const j = this.L.findIndex(x => LIPET[x.i] && x.p.dot(contemplation.vc) < 0.3);
                if (j >= 0) this.L.splice(j, 1);
              }
              this.L.push(o);
              this.V.push(o);
              if (this.V.length > LIN.n * 0.5) {
                const j = this.V.findIndex(x => x !== o && x.p.dot(contemplation.vc) < 0.2 && this.B.every(b => b.v !== x));
                if (j >= 0) {
                  const x = this.V.splice(j, 1)[0],
                    y = this.L.indexOf(x);
                  if (y >= 0) this.L.splice(y, 1);
                }
              }
              this.noter('grainelisiere', q);
              this.sz = -1;
            }
          }
        }
      } else if (b.t <= 0 && jour) {
        const P = this.V.filter(v => v !== b.v && v.k > 0.6 && (v.i === 2 || v.i === 3) && Sphere.distance(v.p, b.p) < 0.14),
          v = P.length ? pick(P) : pick(this.V.filter(v => v.i === 2 || v.i === 3));
        if (v) {
          b.v = v;
          b.st = 'vole';
          ozVol(b, v.p, liHt(v));
        }
      }
    }
    if ((this.vt -= dt) <= 0) {
      this.vt = 1.5;
      if (positionDeVue.d < 16) {
        const e = liLis(this.mix(faceAuCiel));
        if (e > 0.75 && !this.vu) {
          this.vu = 1;
          this.noter('lisiere', faceAuCiel.clone());
        } else if (e < 0.3) this.vu = 0;
        if (this.V.some(v => v.i === 3 && Sphere.distance(v.p, faceAuCiel) < 0.06)) Carnet.inscrire('arbrisseau');
      }
      if (this.B.some(b => Sphere.distance(b.p, contemplation.vc) < 0.1) && positionDeVue.d < 14) Carnet.inscrire('fauvettelisiere');
    }
  }

  dessiner(rdt, now) {
    if (!this.on || relief.play) {
      for (const m of [...liG, liOis]) m.count = 0;
      return;
    }
    this.at -= rdt;
    const d = positionDeVue.d,
      sz =
        Math.round((ecosysteme.si + ecosysteme.f) * 24) +
        Math.round(ecosysteme.snow * 10) * 200 +
        Math.round(clamp((24 - d) / 5, 0, 1) * 8) * 9000;
    if (this.at <= 0 || this.sz !== sz || Sphere.distance(this.vp, contemplation.vc) > 0.02) {
      this.at = this.V.some(v => v.k < 1 && v.p.dot(contemplation.vc) > 0.8) ? 0.1 : 0.8;
      this.sz = sz;
      this.vp.copy(contemplation.vc);
      for (const m of liG) m.count = 0;
      const kd = clamp((25 - d) / 5, 0, 1),
        lim = d > 20 ? 0.3 : 0.42;
      for (const o of this.L) {
        const v = o.p.dot(contemplation.vc);
        if (v < lim) continue;
        let k = o.k * Math.min(1, (v - lim) * 12);
        if (LIPET[o.i]) k *= 1 - LIPET[o.i] * (1 - kd);
        if (k < 0.04 || (LIBOIS[o.i] && Regard.estCache(o.p))) continue;
        const m = liG[o.i];
        if (k > 0.98) Dessin.ajouter(m, o.M, liTeinte(o, _liK));
        else {
          _liA.copy(o.M).scale(_li1.setScalar(k));
          Dessin.ajouter(m, _liA, liTeinte(o, _liK));
        }
      }
      for (const m of liG) {
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    }
    liOis.count = 0;
    if (d < 19)
      for (const b of this.B)
        if (b.p.dot(contemplation.vc) > 0.54) {
          const v = b.u < 1;
          if (!v) b.y = liHt(b.v);
          Dessin.repereEn(
            b.p,
            b.h,
            gfHaut(b, b.y),
            1.15,
            v ? 0.05 : -0.1 + 0.1 * Math.max(0, Math.sin(now * 3 + b.ph)),
            0,
            v ? 0 : 0.5 * Math.sin(now * 0.9 + b.ph)
          );
          _liA.copy(_zM);
          Dessin.ajouter(liOis, _liA);
          hbVole(_liA, 0.95 * Math.sin(now * 30 + b.ph), !v, '#7a7060', 0.62);
        }
    liOis.instanceMatrix.needsUpdate = true;
    if (liOis.instanceColor) liOis.instanceColor.needsUpdate = true;
  }

  raconter(L) {
    if (!this.on || relief.play || positionDeVue.d > 19) return;
    for (const o of this.V) {
      if (o.p.dot(contemplation.vc) < 0.97 || o.k < 0.5) continue;
      const T = LITX[o.i],
        t = T && T[o.m];
      if (t) L.push({ k: 'arbrisseau', p: o.p, o, t: o.k < 1 ? 'Une graine semée par une fauvette. Elle a pris' : t });
    }
    for (const b of this.B)
      if (b.p.dot(contemplation.vc) > 0.9)
        L.push({
          k: 'fauvettelisiere',
          p: b.p,
          o: b,
          t:
            b.u < 1
              ? 'La fauvette passe d’un monde à l’autre, une graine dans le ventre'
              : 'Une fauvette sur la frontière. Elle chante des deux côtés'
        });
  }

  toucher(p) {
    if (!this.on) return;
    for (const b of this.B) if (b.u >= 1 && Sphere.distance(b.p, p) < 0.02) b.t = 0;
  }

  signaler(L) {
    if (!this.on || relief.play || !this.B.length) return;
    const b = pick(this.B);
    L.push({ k: 'fauvettelisiere', p: b.p, d: 13.2, w: 5 });
  }

  encombrer(O, vc, cv) {
    if (this.on) for (const v of this.V) if (v.p.dot(vc) > cv && v.k > 0.5) O.push({ p: v.p, r: LIBOIS[v.i] * v.s, k: 'c', o: v });
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  mix(q) {
    const x = q.x,
      y = q.y,
      z = q.z,
      br = liBru(x, y, z),
      W = _liW;
    for (const k in W) W[k] = 0;
    let re = 1;
    for (let i = this.M.length - 1; i >= 0; i--) {
      const M = this.M[i],
        k = liPart(M, x, y, z, br) * re;
      if (k > 0.004) {
        W[M.k] = (W[M.k] || 0) + k;
        re -= k;
        if (re < 0.01) break;
      }
    }
    const h = Planete.altitude(q),
      f = liS((Planete.bruitDeForet(q) + 0.5 * br - 0.01) / 0.13),
      pi = liS((h - 0.075) / 0.035);
    W.pied = re * pi;
    re *= 1 - pi;
    W.foret = re * f;
    W.prairie = re * (1 - f);
    cielDesClimats.partir(q, W);
    return W;
  }

  plein() {
    const L = this.O,
      G = this.G;
    return (q, e) => {
      const v = G[liCase(q)];
      if (v) for (const o of v) if (q.dot(o.p) > Math.cos(o.r + e)) return false;
      return true;
    };
  }
}
var lisieres = new Lisieres();
const _li1 = new V3(),
  _li2 = new V3(),
  _liK = new THREE.Color(),
  _liL = new THREE.Color(),
  _liA = new THREE.Matrix4(),
  liS = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)),
  liC = h => new THREE.Color(h);
/* le sol de chacun : deux tons, une couleur de passage, une force */
const LISOL = {
  desert: ['#f3d48a', '#e2b45e', '#d3cb72', 0.95],
  bush: ['#c96a3a', '#dd9450', '#d6b661', 0.88],
  jungle: ['#3f8a3c', '#6aa646', '#78b850', 0.84],
  toundra: ['#b4ad6a', '#9fae72', '#a9c46a', 0.8],
  savane: ['#e6c667', '#d9b355', '#c9cb62', 0.85],
  lande: ['#8fa055', '#a59a5a', '#9dbb58', 0.6],
  lavande: ['#a9b878', '#98b06c', '#a2c868', 0.5],
  coquelicot: ['#b5cc62', '#a2c258', '#a8d060', 0.5],
  verger: ['#86cc5a', '#9cd668', '#90d45c', 0.45],
  mangrove: ['#8a9a58', '#a09a62', '#90b458', 0.6],
  rivage: ['#ecd898', '#dccf86', '#c4d070', 0.6],
  source: ['#6fb868', '#84bc62', '#88c860', 0.5],
  tourbiere: ['#8fa852', '#a09a58', '#98b458', 0.6]
};
for (const k in LISOL) LISOL[k] = LISOL[k].map(c => (typeof c === 'string' ? liC(c) : c));
const _liSec = liC('#c4cd5c'),
  _liHum = liC('#55a648'),
  _liSou = liC('#4d9440');
/* touffe, hautes herbes, buisson, arbrisseau, petit sapin, acacia nain, fougère, coussin, fleurs, cailloux */
const LIFL = {
  prairie: [
    [0, 50, '#8fd052', '#74bc48'],
    [8, 18, '#ffe06a', '#ffffff', '#f79ac8', '#9ab4ff'],
    [2, 9, '#5da845', '#6fb84c'],
    [3, 4, '#62b248'],
    [9, 5, '#b8b0a4']
  ],
  foret: [
    [6, 34, '#5aa648', '#4a9440'],
    [2, 26, '#4a963e', '#57a044'],
    [3, 26, '#4fa544', '#5fb04a'],
    [0, 10, '#6ab84a'],
    [8, 5, '#ffffff', '#c8b0ff']
  ],
  desert: [
    [1, 34, '#e2c878', '#d8b45c'],
    [9, 34, '#d8b070', '#c89a60'],
    [0, 30, '#cdbb62', '#b8b05a']
  ],
  savane: [
    [1, 58, '#e8cc62', '#d9b850'],
    [5, 13, '#8fae48', '#a0b84c'],
    [2, 12, '#94a648'],
    [0, 12, '#c8c45a'],
    [9, 5, '#c8a878']
  ],
  bush: [
    [0, 44, '#d9b45e', '#b8b468'],
    [2, 24, '#8fa67e', '#9cae78'],
    [3, 9, '#9cb898'],
    [9, 20, '#b8582e', '#c87040']
  ],
  jungle: [
    [6, 38, '#3f9a44', '#54aa48'],
    [2, 26, '#3a8a3c', '#4a9a40'],
    [3, 18, '#3f9640'],
    [1, 14, '#6ab048']
  ],
  toundra: [
    [7, 44, '#c8583a', '#d88a3e', '#9aa04c'],
    [0, 24, '#c8c27a', '#a8b468'],
    [9, 18, '#b0aca4', '#c8c4b8'],
    [4, 12, '#5a8a58']
  ],
  lande: [
    [2, 46, '#7c9450', '#c884c0'],
    [4, 30, '#5c9450', '#74a858'],
    [0, 22, '#a8ac58']
  ],
  lavande: [
    [8, 58, '#9a78e8', '#b494f4'],
    [0, 38, '#a4bc78']
  ],
  coquelicot: [
    [8, 58, '#f04a38', '#ff6a4a'],
    [0, 38, '#b0c860']
  ],
  verger: [
    [3, 24, '#7cc05a'],
    [8, 40, '#ffffff', '#ffc4dc'],
    [0, 32, '#8cd052']
  ],
  mangrove: [
    [1, 46, '#8aae52', '#a0b05c'],
    [6, 22, '#5a9a48'],
    [2, 28, '#5c8e46']
  ],
  rivage: [
    [1, 50, '#d8d48c', '#c4c87a'],
    [0, 28, '#c0c870'],
    [9, 18, '#d8ccb4', '#b8b0a8']
  ],
  source: [
    [6, 38, '#64b054'],
    [0, 38, '#7cc458'],
    [9, 20, '#a8a49c']
  ],
  pied: [
    [9, 38, '#a8a098', '#bcb4a8'],
    [4, 28, '#4c8c50', '#5c9a58'],
    [0, 32, '#9ab45a']
  ]
};

/* ---------- les plantes, avec le vent dans les feuilles ---------- */
const liVent = (g, b, trait) => {
  const P = g.attributes.position,
    a = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) {
    a[i * 3] = (P.getX(i) * 40 + P.getZ(i) * 27) % 6;
    a[i * 3 + 1] = trait ? -3.25 : -3;
    a[i * 3 + 2] = b * Math.pow(Math.max(0, P.getY(i)), 1.4);
  }
  g.setAttribute('aO', new THREE.BufferAttribute(a, 3));
  return g;
};
const liBrin = (n, r, h, e) =>
    Forme.assembler(
      Array.from({ length: n }, (_, i) => {
        const a = i * 2.4,
          q = r * Math.sqrt((i + 0.4) / n),
          k = 0.7 + (0.3 * ((i * 7) % 5)) / 4;
        return [
          Forme.cone(0.0075 * e, h * k, 3),
          i % 3 ? '#ffffff' : '#dfe8d0',
          Forme.place(Math.cos(a) * q, h * k * 0.48, Math.sin(a) * q, 1, 1, 1, Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32)
        ];
      })
    ),
  liN1 = Math.ceil(LIN.n * 0.55),
  liN2 = Math.ceil(LIN.n * 0.3);
const liTronc = '#8a6a4e',
  liG = [
    Forme.enNombre(liVent(liBrin(7, 0.032, 0.085, 1), 1.2), liN1),
    Forme.enNombre(liVent(liBrin(11, 0.045, 0.18, 1.1), 0.9), liN2),
    Forme.enNombreAvecContour(
      liVent(
        Forme.assembler([
          [Forme.sphere(0.05, 10, 7), '#ffffff', Forme.place(0, 0.042, 0, 1.05, 0.9, 1)],
          [Forme.sphere(0.04, 9, 7), '#ededed', Forme.place(0.05, 0.03, 0.016, 1, 0.88, 1)],
          [Forme.sphere(0.037, 9, 7), '#e4e4e4', Forme.place(-0.045, 0.028, -0.018, 1, 0.88, 1)],
          [Forme.sphere(0.033, 9, 6), '#f4f4f4', Forme.place(0.004, 0.026, 0.042, 1, 0.85, 1)]
        ]),
        0.12,
        1
      ),
      liN2,
      0.005
    ),
    Forme.enNombreAvecContour(
      liVent(
        Forme.assembler([
          [Forme.cylindre(0.006, 0.0125, 0.12, 7), liTronc, Forme.place(0, 0.055, 0)],
          [Forme.cylindre(0.0035, 0.0055, 0.07, 5), liTronc, Forme.place(0.018, 0.115, 0.004, 1, 1, 1, 0, 0, -0.6)],
          [Forme.cylindre(0.0035, 0.0055, 0.07, 5), liTronc, Forme.place(-0.017, 0.112, -0.006, 1, 1, 1, 0, 0, 0.6)],
          [Forme.sphere(0.05, 10, 8), '#ffffff', Forme.place(0, 0.185, 0, 1, 0.95, 1)],
          [Forme.sphere(0.041, 9, 7), '#eeeeee', Forme.place(0.044, 0.152, 0.012, 1, 0.9, 1)],
          [Forme.sphere(0.039, 9, 7), '#f6f6f6', Forme.place(-0.042, 0.156, 0.008, 1, 0.9, 1)],
          [Forme.sphere(0.037, 9, 7), '#e4e4e4', Forme.place(0.002, 0.148, 0.042, 1, 0.88, 1)],
          [Forme.sphere(0.036, 9, 7), '#e8e8e8', Forme.place(-0.004, 0.15, -0.042, 1, 0.88, 1)]
        ]),
        0.07,
        1
      ),
      liN2,
      0.005
    ),
    Forme.enNombreAvecContour(
      liVent(
        Forme.assembler([
          [Forme.cylindre(0.009, 0.013, 0.05, 7), liTronc, Forme.place(0, 0.02, 0)],
          [Forme.cone(0.074, 0.1, 10), '#e8e8e8', Forme.place(0, 0.082, 0)],
          [Forme.cone(0.058, 0.09, 10), '#f4f4f4', Forme.place(0, 0.132, 0)],
          [Forme.cone(0.04, 0.08, 10), '#ffffff', Forme.place(0, 0.18, 0)]
        ]),
        0.05,
        1
      ),
      liN2,
      0.005
    ),
    Forme.enNombreAvecContour(
      liVent(
        Forme.assembler([
          [Forme.cylindre(0.0075, 0.013, 0.17, 5), '#a08058', Forme.place(0.008, 0.08, 0, 1, 1, 1, 0, 0, -0.1)],
          [Forme.sphere(0.07, 11, 7), '#ffffff', Forme.place(0.03, 0.184, 0, 1, 0.34, 1)],
          [Forme.sphere(0.056, 10, 7), '#efefef', Forme.place(-0.03, 0.176, 0.02, 1, 0.36, 1)],
          [Forme.sphere(0.048, 9, 6), '#e6e6e6', Forme.place(0.008, 0.17, -0.045, 1, 0.38, 1)]
        ]),
        0.06,
        1
      ),
      Math.ceil(LIN.n * 0.12),
      0.005
    ),
    Forme.enNombre(
      liVent(
        Forme.assembler(
          Array.from({ length: 6 }, (_, i) => {
            const a = i * 1.047;
            return Forme.branche(
              Forme.point(0, 0.004, 0),
              Forme.point(Math.cos(a) * 0.058, 0.05 + 0.012 * (i % 2), Math.sin(a) * 0.058),
              0.012,
              0.0025,
              i % 2 ? '#ffffff' : '#e2ecd8'
            );
          })
        ),
        0.8
      ),
      liN2
    ),
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.05, 7, 4), '#ffffff', Forme.place(0, 0.004, 0, 1.2, 0.42, 1)],
        [Forme.sphere(0.036, 6, 4), '#e6e6e6', Forme.place(0.05, 0.003, 0.026, 1.1, 0.4, 1)],
        [Forme.sphere(0.03, 6, 4), '#f2f2f2', Forme.place(-0.044, 0.002, 0.03, 1.1, 0.4, 1)]
      ]),
      liN2
    ),
    Forme.enNombre(
      liVent(
        Forme.assembler(
          [0, 1, 2, 3].flatMap(i => {
            const a = i * 1.9,
              x = Math.cos(a) * 0.03,
              z = Math.sin(a) * 0.03,
              y = 0.06 + 0.014 * (i % 3);
            return [
              [Forme.cylindre(0.0022, 0.003, y, 3), '#6aa04a', Forme.place(x, y / 2, z)],
              [Forme.sphere(0.0125, 6, 4), '#ffffff', Forme.place(x, y, z, 1, 0.7, 1)]
            ];
          })
        ),
        1.3
      ),
      liN2
    ),
    Forme.enNombre(
      Forme.assembler([
        [Forme.sphere(0.03, 6, 4), '#ffffff', Forme.place(0, 0.008, 0, 1.2, 0.7, 1)],
        [Forme.sphere(0.019, 5, 4), '#e4e4e4', Forme.place(0.04, 0.005, 0.014, 1, 0.7, 1.1)],
        [Forme.sphere(0.014, 5, 3), '#f4f4f4', Forme.place(-0.026, 0.004, 0.03, 1, 0.7, 1)]
      ]),
      liN2
    )
  ];
for (const m of [liG[0], liG[1], liG[6], liG[7], liG[8], liG[9]]) Z2M.push(m);
const LITA = [
    [1.1, 2.1],
    [1, 1.8],
    [1, 2],
    [1.1, 2.1],
    [1.1, 2.2],
    [1.3, 2.4],
    [1.2, 2.2],
    [1.2, 2.4],
    [1.1, 1.7],
    [0.9, 2.8]
  ],
  LIPET = [1, 0, 0, 0, 0, 0, 0.6, 0.8, 1, 1],
  LIBOIS = [0, 0, 0.0045, 0.0035, 0.005, 0.003, 0, 0, 0, 0];
const liOis = hbOis('#8a8070', '#e8dcc4', '#5a5048', 0.0135, LIN.b, [
  [Forme.sphere(0.0098, 7, 5), '#5c5a5e', Forme.place(0, 0.0465, 0.021, 1, 0.55, 1)]
]);

/* ---------- le dosage ---------- */
const liBru = (x, y, z) => 0.055 * noise(x * 5.3 + 3, y * 5.3 + 8, z * 5.3 + 1) + 0.035 * noise(x * 13 + 5, y * 13, z * 13 + 9);
function liPart(M, x, y, z, br) {
  const o = M.p,
    d = x * o.x + y * o.y + z * o.z;
  if (d < M.cl) return 0;
  return liS((M.r - Math.acos(Math.min(1, d)) + br * M.b) / (2 * M.w) + 0.5);
}
function liLieux() {
  const L = [],
    m = (k, p, r, w, b = 1) =>
      p && isFinite(p.x) && L.push({ k, p: p.clone(), r, w, b, cl: Math.cos(Math.min(3, r + w + 0.1 * b + 0.02)) }),
    D = biomes.des;
  m('toundra', new V3(0, 1, 0), 0.555, 0.06, 0.7);
  m('toundra', new V3(0, -1, 0), 0.555, 0.06, 0.7);
  if (toundra.on && toundra.c) m('toundra', toundra.c, 0.2, 0.12);
  m('source', natureDesPays.S && natureDesPays.S.c, 0.05, 0.06);
  m('mangrove', mangrove.on && mangrove.c, 0.16, 0.08);
  m('tourbiere', tourbiere.on && tourbiere.c, 0.16, 0.1);
  m('rivage', bordDeMer.on && bordDeMer.c, 0.13, 0.08);
  m('verger', natureDesPays.ce, 0.1, 0.12);
  m('lavande', natureDesPays.cl, 0.085, 0.12);
  m('coquelicot', natureDesPays.cb, 0.095, 0.13);
  m('lande', feuEtRepousse.on && feuEtRepousse.c, 0.12, 0.09);
  if (savane.A && savane.A[0]) m('savane', savane.A[0].p, 0.17, 0.12);
  if (D) m('desert', D.p, D.r - 0.01, 0.085, 1.1);
  m('jungle', jungle.on && jungle.c, 0.215, 0.1, 1.2);
  m('bush', bushAustralien.on && bushAustralien.c, 0.22, 0.1, 1.2);
  return L;
}
/* la couleur du sol, du fond vers le dessus : appelée pour chaque sommet de la planète */
function liSol(x, y, z, h, tc) {
  if (h < 0.0085) return;
  const g = clamp((h - 0.0085) / 0.012, 0, 1),
    hm = clamp((0.165 - h) / 0.06, 0, 1),
    n = noise(x * 2.9 + 7, y * 2.9 + 3, z * 2.9),
    n2 = noise(x * 9 + 2, y * 9 + 6, z * 9 + 4),
    br = liBru(x, y, z);
  if (Math.abs(y) < 0.86) {
    const e = (n + 0.5 * n2) * 1.25;
    if (e > 0) tc.lerp(_liSec, Math.min(0.42, e * 0.6) * g * hm);
    else tc.lerp(_liHum, Math.min(0.4, -e * 0.6) * g * hm);
    const f = liS((noise(x * 3 + 40, y * 3 + 2, z * 3 + 17) + 0.5 * br - 0.01) / 0.16);
    if (f > 0) tc.lerp(_liSou, f * 0.4 * g * hm);
    cielDesClimats.sol(x, y, z, h, tc);
  }
  for (const M of lisieres.M) {
    const k = liPart(M, x, y, z, br);
    if (k <= 0) continue;
    const S = LISOL[M.k],
      q = M.k === 'desert' ? clamp((h - 0.004) / 0.006, 0, 1) : g;
    if (M.k === 'toundra' && Math.abs(y) > 0.875) continue;
    tc.lerp(S[2], liS(k * 2.1) * 0.72 * q * hm);
    tc.lerp(
      _liL.copy(S[0]).lerp(S[1], clamp(0.5 + 1.1 * n2 + 0.3 * Math.sin(x * 57 + y * 43 - z * 37), 0, 1)),
      liS((k - 0.22) / 0.7) * S[3] * q * hm
    );
  }
}
const _liW = {};

const liLis = W => {
  let m = 0;
  for (const k in W) if (W[k] > m) m = W[k];
  return clamp(2.6 * (1 - m), 0, 1);
};
/* on tire au sort selon le dosage : c'est ce hasard-là qui fait les frontières douces */
function liTire(W) {
  let s = 0;
  for (const k in W) s += W[k];
  let x = Math.random() * s;
  for (const k in W) if ((x -= W[k]) <= 0 && W[k] > 0) return k;
  return 'prairie';
}
function liPlante(q, W, k0) {
  const m = liTire(W),
    T = LIFL[m];
  let s = 0;
  for (const t of T) s += t[1];
  let x = Math.random() * s,
    t = T[0];
  for (const u of T)
    if ((x -= u[1]) <= 0) {
      t = u;
      break;
    }
  const c = liC(t[2 + Math.floor(Math.random() * (t.length - 2))]);
  c.offsetHSL(rnd(-0.012, 0.012), 0, rnd(-0.035, 0.035));
  const o = { p: q, i: t[0], m, c, s: LITA[t[0]][0] + (LITA[t[0]][1] - LITA[t[0]][0]) * Math.pow(Math.random(), 1.5), k: k0, M: null };
  Dessin.repereEn(q, tgFixe(q), Planete.rayonDuSol(q) - 0.004, o.s, rnd(-0.06, 0.06), rnd(-0.06, 0.06));
  o.M = _zM.clone();
  return o;
}

const liCase = q => (((q.x + 1) * 5) | 0) * 121 + (((q.y + 1) * 5) | 0) * 11 + (((q.z + 1) * 5) | 0);

const liHt = v => (v.i === 3 ? 0.245 : 0.08) * v.s * v.k;

/* ---------- la vie des lisières ---------- */
const liGrp = [
  () => savaneEtLagune.on && savaneEtLagune.G && [savaneEtLagune.G.M, 0.088, Planete.convientAuxElephants],
  () => [contemplation.walkers.filter(e => e.kind === 'camel'), 0.085],
  () => [contemplation.walkers.filter(e => e.kind === 'deer'), 0.062],
  () => savane.on && savane.G && savane.G.st !== 'duel' && [savane.G.M, 0.066, Planete.convientAuxElephants],
  () => bushAustralien.on && bushAustralien.K && [bushAustralien.K.M, 0.052, ozOk],
  () => toundra.on && toundra.M && toundra.M.st === 'broute' && [toundra.M.L, 0.056],
  () => [betes.flock, 0.058, Planete.convientALaCourse]
];
/* chacun prend un peu d'air en marchant : jamais à l'arrêt (on ne glisse pas), jamais la nuit (on dort serrés) */
function liAir(dt) {
  for (const g of liGrp) {
    const r = g();
    if (!r || !r[0]) continue;
    const [L, e, ok] = r;
    for (let i = 0; i < L.length; i++) {
      const x = L[i];
      if (!x.p) continue;
      const w = x._li || (x._li = { p: x.p.clone(), f: 0.55 + ((i * 7) % 10) / 9, d: 0 }),
        v = Sphere.distance(w.p, x.p) / Math.max(dt, 0.01);
      w.p.copy(x.p);
      w.v = v;
      if (v < 0.0012 || v > 0.06 || x.petit || x.lamb || x.fa || x.run > 0 || Horloge.soleil(x.p) < -0.05) continue;
      let px = 0,
        py = 0,
        pz = 0;
      for (let j = 0; j < L.length; j++) {
        if (j === i || !L[j].p) continue;
        const y = L[j].p,
          m = e * w.f,
          d = Sphere.distance(x.p, y);
        if (d > m || d < 1e-5) continue;
        const k = (m - d) / m / d;
        px += (x.p.x - y.x) * k;
        py += (x.p.y - y.y) * k;
        pz += (x.p.z - y.z) * k;
      }
      if (!px && !py) continue;
      _li1.set(px, py, pz).addScaledVector(x.p, -(px * x.p.x + py * x.p.y + pz * x.p.z));
      const l = _li1.length();
      if (l < 1e-6) continue;
      _li2
        .copy(x.p)
        .addScaledVector(_li1, (Math.min(v * 0.75, 0.006) * dt * Math.min(1, l)) / l)
        .normalize();
      if ((x.ok || ok || Planete.convientALaCourse)(_li2)) x.p.copy(_li2);
      w.p.copy(x.p);
    }
  }
}

/* ---------- le dessin : on ne recopie que ce qui se voit, et seulement quand la vue bouge ---------- */
const liTeinte = (o, c) => {
  const s = ecosysteme.si,
    f = ecosysteme.f,
    i = o.i;
  c.copy(o.c);
  if (i !== 9 && o.m !== 'desert') {
    const feu =
      i === 0 || i === 1 || i === 6
        ? '#d9b85a'
        : i === 8
          ? '#b8a860'
          : i === 4
            ? null
            : o.m === 'foret' || o.m === 'prairie' || o.m === 'verger'
              ? '#e08a34'
              : '#c8a04c';
    if (feu)
      c.lerp(
        _liL.set(feu),
        s === 2 ? 0.15 + 0.6 * liS(f * 1.6) : s === 3 ? 0.7 : s === 1 && i < 2 ? 0.28 * f : s === 0 ? 0.7 * (1 - liS(f * 3)) : 0
      );
  }
  if (ecosysteme.snow > 0.02 && o.m !== 'desert' && o.m !== 'jungle' && o.m !== 'bush') c.lerp(_liL.set('#eef5fc'), ecosysteme.snow * 0.72);
  return c;
};

const LITX = {
  3: {
    foret: 'Un jeune arbre, parti en éclaireur devant la forêt',
    bush: 'Un petit eucalyptus, loin des autres',
    jungle: 'Une pousse de la jungle, un peu trop au soleil',
    verger: 'Un fruitier sauvage. Personne ne l’a planté, sauf un oiseau',
    prairie: 'Un arbre seul dans le pré. Il en faut bien un premier'
  },
  5: { savane: 'Un acacia nain, à la limite de la savane' },
  4: {
    toundra: 'Un sapin nain. Il a soixante ans et vous arrive à la cheville',
    pied: 'Un petit sapin qui monte vers la montagne',
    lande: 'Un jeune pin, sorti de la lande'
  },
  2: {
    foret: 'L’ourlet de la forêt : là où elle devient buisson',
    bush: 'Un buisson gris-vert, premier signe du bush',
    jungle: 'Les buissons serrés qui annoncent la jungle',
    prairie: 'Un buisson dans la prairie, et tout un monde dedans',
    lande: 'Une touffe de bruyère échappée de la lande'
  },
  7: { toundra: 'Un coussin de la toundra, rouge comme une braise' }
};

lisieres.brancher();
