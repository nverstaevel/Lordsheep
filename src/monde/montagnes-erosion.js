/* ================= v64 : les montagnes et l'érosion =================
   Trois forces, comme en vrai : la roche monte (surrection), chaque goutte descend par la plus forte pente et creuse d'autant plus qu'elle est nombreuse
   (loi de puissance des rivières : creusement = K · débit^m · pente), et les versants s'éboulent. Résolu sans condition de stabilité (Braun et Willett, 2013),
   sur le maillage même de la planète ; les cuvettes sont traversées par inondation de proche en proche (Barnes, 2014). On garde le réseau (rec, A) pour les ruisseaux. */
class Montagnes {
  n = 3;
  haut = 0.36;
  pas = 48;
  K = 0.2;
  m = 0.5;
  ridge = 0.11;
  eboul = 2.1;
  flue = 0.006;
  sapins = SUR_TELEPHONE ? 110 : 190;
  blocs = SUR_TELEPHONE ? 26 : 44;

  arbres() {
    relief.S = [];
    relief.B = [];
    for (const [L, n, ok, gap] of [
      [
        relief.S,
        this.sapins,
        q => {
          const h = Planete.altitude(q);
          return (
            !Planete.estMouille(q, 0.011) &&
            h > 0.055 &&
            h < 0.225 + 0.03 * Planete.bruitDeForet(q) &&
            Planete.pente(q) < 1.4 &&
            noise(q.x * 6 + 9, q.y * 6, q.z * 6) > -0.16
          );
        },
        0.0165
      ],
      [
        relief.B,
        this.blocs,
        q => {
          const h = Planete.altitude(q);
          return !Planete.estMouille(q, 0.012) && h > 0.06 && h < 0.25 && Planete.pente(q) < 1.15;
        },
        0.04
      ]
    ])
      for (let k = 0; k < n * 30 && L.length < n; k++) {
        const m = relief.L[k % relief.L.length],
          q = Sphere.decaler(m.c, Math.sqrt(Math.random()) * 0.44, rnd(0, TAU), new V3());
        if (ok(q) && !L.some(o => o.p.dot(q) > Math.cos(gap)) && !(L === relief.B && relief.S.some(o => o.p.dot(q) > Math.cos(0.024))))
          L.push({
            p: q,
            h: Sphere.capAuHasard(q),
            s: rnd(0.8, 1.3) * (L === relief.S ? 0.92 - clamp((Planete.altitude(q) - 0.1) / 0.13, 0, 1) * 0.4 : 1),
            r: rnd(0, 9),
            k: 1
          });
      }
  }
}
const montagnes = new Montagnes();
Object.assign(relief, { h: new Float32Array(NU), sl: new Float32Array(NU), S: [], B: [], F: [], lift: 0, lt: 0, play: null });
/* lecture rapide : face d'icosaèdre puis coordonnées barycentriques, exactement comme le maillage est découpé */
const mtN = Math.round(Math.sqrt(NV / 60)),
  mtInv = [],
  mtG = new Int32Array(20 * (mtN + 1) * (mtN + 1));
let mtF = 0;
/* les trois poids du dernier point demandé */
const _mw = new Float64Array(3);
{
  const B = new THREE.IcosahedronGeometry(1, 0).attributes.position,
    m = new THREE.Matrix3(),
    a = new V3(),
    b = new V3(),
    c = new V3(),
    per = NV / 20;
  for (let f = 0; f < 20; f++) {
    a.fromBufferAttribute(B, f * 3);
    b.fromBufferAttribute(B, f * 3 + 1);
    c.fromBufferAttribute(B, f * 3 + 2);
    m.set(a.x, b.x, c.x, a.y, b.y, c.y, a.z, b.z, c.z).invert();
    mtInv.push(Float64Array.from(m.elements));
    for (let i = f * per; i < (f + 1) * per; i++) {
      mtW(f, dirs[i * 3], dirs[i * 3 + 1], dirs[i * 3 + 2]);
      const s = mtN / (_mw[0] + _mw[1] + _mw[2]);
      mtG[(f * (mtN + 1) + Math.round(_mw[1] * s)) * (mtN + 1) + Math.round(_mw[2] * s)] = vid[i];
    }
  }
}
function mtW(f, x, y, z) {
  const e = mtInv[f],
    a = e[0] * x + e[3] * y + e[6] * z,
    b = e[1] * x + e[4] * y + e[7] * z,
    c = e[2] * x + e[5] * y + e[8] * z;
  _mw[0] = a;
  _mw[1] = b;
  _mw[2] = c;
  return a < b ? (a < c ? a : c) : b < c ? b : c;
}
let mtF1 = 0,
  mtF2 = 0;
/* où chercher d'abord : une petite carte des directions retient la dernière bonne face */
const mtQ = new Uint8Array(6 * 576).fill(99),
  mtCube = (x, y, z) => {
    const a = Math.abs(x),
      b = Math.abs(y),
      c = Math.abs(z);
    let f, u, v, m;
    if (a >= b && a >= c) {
      f = x > 0 ? 0 : 1;
      u = y;
      v = z;
      m = a;
    } else if (b >= c) {
      f = y > 0 ? 2 : 3;
      u = x;
      v = z;
      m = b;
    } else {
      f = z > 0 ? 4 : 5;
      u = x;
      v = y;
      m = c;
    }
    if (!(m > 0)) return 0;
    return (f * 24 + Math.min(23, ((u / m + 1) * 12) | 0)) * 24 + Math.min(23, ((v / m + 1) * 12) | 0);
  };
function mtAt(T, x, y, z) {
  if (mtW(mtF, x, y, z) < 0) {
    const f0 = mtF;
    if (mtW(mtF1, x, y, z) >= 0) {
      mtF = mtF1;
      mtF1 = f0;
    } else if (mtW(mtF2, x, y, z) >= 0) {
      mtF = mtF2;
      mtF2 = mtF1;
      mtF1 = f0;
    } else {
      let b = -9,
        bf = 0;
      const kq = mtCube(x, y, z),
        cq = mtQ[kq];
      if (cq < 20 && mtW(cq, x, y, z) >= 0) {
        b = 0;
        bf = cq;
      } else
        for (let f = 0; f < 20; f++) {
          const w = mtW(f, x, y, z);
          if (w > b) {
            b = w;
            bf = f;
            if (w >= 0) break;
          }
        }
      mtQ[kq] = bf;
      mtF = bf;
      mtF2 = mtF1;
      mtF1 = f0;
      mtW(bf, x, y, z);
    }
  }
  const s = mtN / (_mw[0] + _mw[1] + _mw[2]),
    X = clamp(_mw[1] * s, 0, mtN - 1e-6),
    Y = clamp(_mw[2] * s, 0, mtN - 1e-6),
    i = Math.floor(X),
    j = Math.floor(Y),
    u = X - i,
    v = Y - j,
    o = (mtF * (mtN + 1) + i) * (mtN + 1) + j;
  if (i + j >= mtN) return T[mtG[o]];
  return u + v <= 1 || i + j + 2 > mtN
    ? T[mtG[o]] * (1 - u - v) + T[mtG[o + mtN + 1]] * u + T[mtG[o + 1]] * v
    : T[mtG[o + mtN + 2]] * (u + v - 1) + T[mtG[o + 1]] * (1 - u) + T[mtG[o + mtN + 1]] * (1 - v);
}
/* on demande souvent la hauteur du même endroit, d'une image à l'autre : on la retient */
class HauteursConnues {
  static PLACES = 4096;
  L = new Float64Array(HauteursConnues.PLACES * 4);

  en(x, y, z) {
    const o = ((x * 7919.31 + y * 104729.7 + z * 49979.3) & (HauteursConnues.PLACES - 1)) * 4,
      L = this.L;
    if (L[o] === x && L[o + 1] === y && L[o + 2] === z) return L[o + 3];
    L[o] = x;
    L[o + 1] = y;
    L[o + 2] = z;
    return (L[o + 3] = mtAt(relief.h, x, y, z));
  }

  /* le relief a bougé */
  oublier() {
    this.L.fill(0);
  }
}
const hauteursConnues = new HauteursConnues();
const mtH = (x, y, z) => hauteursConnues.en(x, y, z);

let mtNb = null;
const mtDir = new Float32Array(NU * 3);
function mtGraph() {
  if (mtNb) return;
  const S = Array.from({ length: NU }, () => []);
  const L = (a, b) => {
    if (!S[a].includes(b)) S[a].push(b);
    if (!S[b].includes(a)) S[b].push(a);
  };
  for (let f = 0; f < NV; f += 3) {
    const a = vid[f],
      b = vid[f + 1],
      c = vid[f + 2];
    L(a, b);
    L(b, c);
    L(c, a);
  }
  mtNb = new Int32Array(NU * 6).fill(-1);
  S.forEach((l, i) =>
    l.slice(0, 6).forEach((j, k) => {
      mtNb[i * 6 + k] = j;
    })
  );
  for (let i = 0; i < NV; i++) {
    const u = vid[i] * 3;
    mtDir[u] = dirs[i * 3];
    mtDir[u + 1] = dirs[i * 3 + 1];
    mtDir[u + 2] = dirs[i * 3 + 2];
  }
}
const mtD = (a, b) => {
  a *= 3;
  b *= 3;
  const x = mtDir[a] - mtDir[b],
    y = mtDir[a + 1] - mtDir[b + 1],
    z = mtDir[a + 2] - mtDir[b + 2];
  return Math.sqrt(x * x + y * y + z * z);
};
/* où va chaque goutte : on inonde depuis la mer ; chaque case est servie par sa voisine déjà atteinte la plus raide */
function mtRoute(h, rec, ord, fil) {
  const HP = [],
    key = fil;
  let n = 0;
  const st = new Uint8Array(NU);
  const push = i => {
      let k = HP.length;
      HP.push(i);
      while (k) {
        const p = (k - 1) >> 1;
        if (key[HP[p]] <= key[i]) break;
        HP[k] = HP[p];
        k = p;
      }
      HP[k] = i;
    },
    pop = () => {
      const t = HP[0],
        l = HP.pop();
      if (HP.length) {
        let k = 0;
        const N = HP.length;
        for (;;) {
          let c = 2 * k + 1;
          if (c >= N) break;
          if (c + 1 < N && key[HP[c + 1]] < key[HP[c]]) c++;
          if (key[HP[c]] >= key[l]) break;
          HP[k] = HP[c];
          k = c;
        }
        HP[k] = l;
      }
      return t;
    };
  for (let i = 0; i < NU; i++)
    if (h[i] <= NIVEAU_DES_TERRES) {
      st[i] = 2;
      fil[i] = h[i];
      rec[i] = i;
      ord[n++] = i;
    }
  const base = n;
  for (let q = 0; q < base; q++) {
    const i = ord[q];
    for (let k = 0; k < 6; k++) {
      const j = mtNb[i * 6 + k];
      if (j >= 0 && !st[j]) {
        st[j] = 1;
        fil[j] = h[j];
        push(j);
      }
    }
  }
  while (HP.length) {
    const i = pop();
    st[i] = 2;
    ord[n++] = i;
    let b = -1,
      bs = -9;
    for (let k = 0; k < 6; k++) {
      const j = mtNb[i * 6 + k];
      if (j < 0) continue;
      if (st[j] === 2) {
        const sl = (fil[i] - fil[j]) / mtD(i, j);
        if (sl > bs) {
          bs = sl;
          b = j;
        }
      } else if (!st[j]) {
        st[j] = 1;
        fil[j] = Math.max(h[j], fil[i] + 1e-6);
        push(j);
      }
    }
    rec[i] = b < 0 ? i : b;
  }
  return base;
}

function* mtBuildG() {
  mtGraph();
  const t0 = performance.now(),
    h = new Float64Array(NU),
    h0 = new Float32Array(NU),
    U = new Float32Array(NU),
    W = new Float32Array(NU),
    rec = new Int32Array(NU),
    ord = new Int32Array(NU),
    fil = new Float64Array(NU),
    A = new Float32Array(NU),
    L = (relief.L = []),
    q = new V3();
  for (let i = 0; i < NV; i++) h[vid[i]] = clamp(hv[i], HMIN, HMAX);
  h0.set(h);
  relief.h.set(h);
  hauteursConnues.oublier();
  hTop = 0.46;
  relief.on = 1;
  /* les massifs : au cœur des terres, loin des pôles, chacun sur une crête courbe */
  for (const sep of [1.25, 0.95])
    for (let k = 0; k < 900 && L.length < montagnes.n; k++) {
      const c = Sphere.lieuAuHasard(),
        hc = Planete.altitude(c);
      if (hc < 0.03 || Math.abs(c.y) > 0.66 || L.some(m => m.c.dot(c) > Math.cos(sep))) continue;
      let ok = 0;
      for (let a = 0; a < 12; a++) if (Planete.altitude(Sphere.decaler(c, 0.22, (a * TAU) / 12, q)) > 0.008) ok++;
      if (ok < (sep > 1 ? 11 : 9)) continue;
      const d = Sphere.capAuHasard(c),
        P = [],
        len = rnd(0.13, 0.22),
        cur = rnd(-1.3, 1.3),
        sd = c.clone().cross(d);
      for (let j = -4; j <= 4; j++) {
        const t = j / 4;
        P.push({
          p: c
            .clone()
            .addScaledVector(d, t * len)
            .addScaledVector(sd, cur * t * t * len * 0.5)
            .normalize(),
          a: (1 - 0.45 * t * t) * rnd(0.72, 1.05)
        });
      }
      P[rnd(3, 6) | 0].a = 1.15;
      for (let j = 0; j < 5; j++) {
        const o = P[1 + ((j * 1.7) | 0)],
          s = j % 2 ? 1 : -1,
          e = d.clone().multiplyScalar(rnd(-0.5, 0.5)).addScaledVector(sd, s);
        e.addScaledVector(o.p, -e.dot(o.p)).normalize();
        for (let n = 1; n <= 3; n++)
          P.push({
            p: o.p
              .clone()
              .addScaledVector(e, n * rnd(0.055, 0.075))
              .normalize(),
            a: o.a * (1 - n * 0.2)
          });
      }
      L.push({ c, P, r: 0.36 });
    }
  if (!L.length) {
    hTop = HMAX;
    for (let i = 0; i < NV; i++) hv[i] = creuserLeLarge(h[vid[i]]);
    refresh();
    return;
  }
  for (let u = 0; u < NU; u++) {
    q.set(mtDir[u * 3], mtDir[u * 3 + 1], mtDir[u * 3 + 2]);
    let up = 0,
      w = 0;
    for (const m of L) {
      if (q.dot(m.c) < Math.cos(0.62)) continue;
      let dm = 9;
      for (const o of m.P) {
        const d = Math.acos(clamp(q.dot(o.p), -1, 1));
        dm = Math.min(dm, d);
        up = Math.max(up, o.a * Math.exp(-((d / montagnes.ridge) ** 2)));
      }
      w = Math.max(w, 1 - clamp((dm - 0.19) / 0.15, 0, 1));
    }
    if (h[u] <= NIVEAU_DES_TERRES) up = 0;
    U[u] = up * (1 + 0.5 * noise(q.x * 7 + 3, q.y * 7, q.z * 7));
    W[u] = w * w * (3 - 2 * w);
  }
  const cell = (4 * Math.PI) / NU;
  relief.F = [Float32Array.from(h)];
  for (let it = 0; it < montagnes.pas; it++) {
    const base = mtRoute(h, rec, ord, fil);
    A.fill(cell);
    for (let k = NU - 1; k >= base; k--) {
      const i = ord[k];
      if (rec[i] !== i) A[rec[i]] += A[i];
    }
    for (let k = base; k < NU; k++) {
      const i = ord[k];
      if (W[i] <= 0) continue;
      const r = rec[i];
      let z = h[i] + U[i] * 0.022 * (1 + 0.6 * Math.sin(i * 12.9898 + it));
      if (r !== i && h[r] < z) {
        const f = (montagnes.K * W[i] * Math.pow(A[i], montagnes.m)) / mtD(i, r);
        z = (z + f * h[r]) / (1 + f);
      }
      h[i] = z;
    }
    /* éboulis : au-delà de l'angle de repos, la pente s'effondre ; et le sol flue un peu */
    for (let k = base; k < NU; k++) {
      const i = ord[k];
      if (W[i] <= 0) continue;
      let m = 0,
        c = 0;
      for (let n = 0; n < 6; n++) {
        const j = mtNb[i * 6 + n];
        if (j < 0) continue;
        const d = mtD(i, j),
          mx = montagnes.eboul * d;
        if (h[i] - h[j] > mx) {
          const e = (h[i] - h[j] - mx) * 0.3;
          h[i] -= e;
          if (h[j] > NIVEAU_DES_TERRES) h[j] += e;
        }
        m += h[j];
        c++;
      }
      h[i] += (m / c - h[i]) * montagnes.flue * W[i];
    }
    if (it % 2) relief.F.push(Float32Array.from(h));
    if (it % 6 === 5) yield it / montagnes.pas;
  }
  let mx = 0;
  for (let u = 0; u < NU; u++) if (U[u] > 0.05) mx = Math.max(mx, h[u]);
  const sc = montagnes.haut / mx;
  const put = f => {
    for (let u = 0; u < NU; u++)
      if (W[u] > 0 && h0[u] > NIVEAU_DES_TERRES)
        f[u] = Math.max(NIVEAU_DES_TERRES + 0.003, h0[u] * (1 - W[u]) + W[u] * (h0[u] + (f[u] - h0[u]) * (f[u] > h0[u] ? sc : 1)));
  };
  put(h);
  relief.F.forEach(put);
  mtRoute(h, rec, ord, fil);
  A.fill(cell);
  for (let k = NU - 1; k >= 0; k--) {
    const i = ord[k];
    if (rec[i] !== i) A[rec[i]] += A[i];
  }
  ruisseaux.creuserLit(h, rec, A, W, L);
  relief.F.push(Float32Array.from(h));
  for (let i = 0; i < NV; i++) hv[i] = creuserLeLarge(h[vid[i]]);
  refresh();
  mtRoute(h, rec, ord, fil);
  A.fill(cell);
  for (let k = NU - 1; k >= 0; k--) {
    const i = ord[k];
    if (rec[i] !== i) A[rec[i]] += A[i];
  }
  Object.assign(relief, { rec, A, ord, W });
  for (const m of L) {
    let b = -1;
    for (let u = 0; u < NU; u++)
      if (mtDir[u * 3] * m.c.x + mtDir[u * 3 + 1] * m.c.y + mtDir[u * 3 + 2] * m.c.z > Math.cos(0.4) && (b < 0 || h[u] > h[b])) b = u;
    m.top = new V3(mtDir[b * 3], mtDir[b * 3 + 1], mtDir[b * 3 + 2]).normalize();
    m.h = h[b];
  }
  yield 1;
  ruisseaux.construire();
  montagnes.arbres();
  relief.ms = performance.now() - t0;
}
/* couleurs : la roche nue affleure où c'est raide ; pente gardée pour la marche */
function mtPente(N) {
  for (let i = 0; i < NV; i++) {
    const c = Math.max(0.05, N[i * 3] * dirs[i * 3] + N[i * 3 + 1] * dirs[i * 3 + 1] + N[i * 3 + 2] * dirs[i * 3 + 2]);
    relief.sl[vid[i]] = Math.sqrt(Math.max(0, 1 - c * c)) / c;
  }
}
function mtPaint(C, N) {
  mtGraph();
  if (!relief.cv) relief.cv = new Float32Array(NU);
  for (let u = 0; u < NU; u++) {
    let m = 0,
      c = 0;
    for (let n = 0; n < 6; n++) {
      const j = mtNb[u * 6 + n];
      if (j >= 0) {
        m += relief.h[j];
        c++;
      }
    }
    relief.cv[u] = relief.h[u] > 0.05 ? clamp((relief.h[u] - m / c) * 55, -0.42, 0.3) : 0;
  }
  for (let i = 0; i < NV; i++) {
    const cv = relief.cv[vid[i]] * clamp((hv[i] - 0.05) / 0.05, 0, 1);
    const c = Math.max(0.05, N[i * 3] * dirs[i * 3] + N[i * 3 + 1] * dirs[i * 3 + 1] + N[i * 3 + 2] * dirs[i * 3 + 2]),
      sl = Math.sqrt(Math.max(0, 1 - c * c)) / c;
    relief.sl[vid[i]] = sl;
    const h = hv[i],
      k = clamp((sl - 0.8) / 0.3, 0, 1) * clamp((h - 0.04) / 0.04, 0, 1);
    if (cv) {
      C[i * 3] *= 1 + cv;
      C[i * 3 + 1] *= 1 + cv;
      C[i * 3 + 2] *= 1 + cv * 0.85;
    }
    if (k <= 0) continue;
    const m = (1 + vjit[vid[i]] * 1.2 + cv) * (1 + 0.07 * Math.sin(h * 210 + vjit[vid[i]] * 8));
    C[i * 3] += (_roc.r * 0.92 * m - C[i * 3]) * k;
    C[i * 3 + 1] += (_roc.g * 0.92 * m - C[i * 3 + 1]) * k;
    C[i * 3 + 2] += (_roc.b * 0.92 * m - C[i * 3 + 2]) * k;
  }
}
/* --- sapins et blocs --- */
const mtSap = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.035, 0.055, 0.24, 6), '#7a5232', Forme.place(0, 0.1, 0)],
    [Forme.cone(0.27, 0.42, 8), '#3f8a55', Forme.place(0, 0.38, 0)],
    [Forme.cone(0.215, 0.38, 8), '#469760', Forme.place(0, 0.62, 0)],
    [Forme.cone(0.15, 0.34, 8), '#52a86c', Forme.place(0, 0.85, 0)]
  ]),
  montagnes.sapins,
  0.018
);
const mtBloc = Forme.enNombreAvecContour(
  Forme.assembler([
    [new THREE.DodecahedronGeometry(0.16, 0), '#a59a92', Forme.place(0, 0.07, 0, 1.15, 0.85, 1)],
    [new THREE.DodecahedronGeometry(0.09, 0), '#948a83', Forme.place(0.17, 0.03, 0.06)]
  ]),
  montagnes.blocs,
  0.014
);

const _mtg = new THREE.Color('#ffffff'),
  _mts = new THREE.Color(3.1, 1.75, 2.5);
function dessinDesMontagnes(rdt, now) {
  if (!relief.on) {
    mtSap.count = mtBloc.count = 0;
    texturesSol.value = 9;
    return;
  }
  /* la limite des neiges monte et descend avec les saisons */
  const f = ecosysteme.f,
    sl =
      ecosysteme.si === 0
        ? 0.2 + 0.1 * f
        : ecosysteme.si === 1
          ? 0.3 + 0.035 * f
          : ecosysteme.si === 2
            ? 0.335 - 0.1 * f
            : 0.235 -
              0.07 * Math.min(1, f * 2) +
              0.035 * Math.max(0, f * 2 - 1) -
              (eauDuMonde.on ? clamp(eauDuMonde.nk - 1, -0.6, 0.8) * 0.025 : 0);
  if (texturesSol.value > 1) texturesSol.value = sl;
  texturesSol.value += (sl - texturesSol.value) * Math.min(1, rdt * 0.6);
  mtReplay(rdt);
  let i = 0,
    j = 0;
  for (const t of relief.S) {
    if (Regard.estCache(t.p)) continue;
    const h = grF(t.p) / R - 1,
      w = t.p.dot(WVD) * 9;
    Dessin.repereEn(
      t.p,
      Dessin.tourDeFace(t.p, t.h),
      R * (1 + h) - 0.03,
      t.s,
      0.02 * leVent * Math.sin(now * 1.2 + t.r - w),
      0.025 * leVent * Math.sin(now * 1.5 + t.r * 2 - w)
    );
    mtSap.setMatrixAt(i, _zM);
    mtSap.setColorAt(
      i++,
      _zc.copy(_mtg).lerp(_mts, Math.min(1, clamp((h - texturesSol.value + 0.03) / 0.04, 0, 1) + ecosysteme.snow * 0.85))
    );
  }
  for (const t of relief.B) {
    if (Regard.estCache(t.p)) continue;
    Dessin.repereEn(t.p, Dessin.tourDeFace(t.p, t.h), Planete.rayonDuSol(t.p) - 0.03, t.s * 0.85);
    mtBloc.setMatrixAt(j++, _zM);
  }
  mtSap.count = i;
  mtBloc.count = j;
}
/* --- la caméra passe au-dessus des crêtes, et vise le sol qu'on regarde --- */
const _mtc = new V3(),
  _mtf = new V3();
function mtCam(rdt, al, k) {
  if (!relief.on) {
    relief.lift = relief.lt = 0;
    return;
  }
  const h0 = Math.max(0, Planete.altitude(faceAuCiel)) * R,
    L0 = h0 * 0.92 * k + eauDuMonde.al;
  let L = L0;
  const rf = R + h0,
    rc = positionDeVue.d + L0;
  _mtf.copy(faceAuCiel).multiplyScalar(rf);
  _mtc.copy(faceAuCiel).multiplyScalar(Math.cos(al)).addScaledVector(nordDeLaVue, -Math.sin(al)).multiplyScalar(rc);
  for (let j = 2; j <= 24; j++) {
    const t = j / 20;
    _tq.copy(_mtf).lerp(_mtc, t);
    const r = _tq.length(),
      g = R * (1 + Math.max(0, Planete.altitude(_tq.divideScalar(r)))) + 0.7 * Math.min(1, t);
    if (g > r) L = Math.max(L, L0 + Math.min(5, (g - r) / Math.min(1, t)));
  }
  if (contemplation.balade && contemplation.idle > 12 && rdt < 0.2) {
    /* en balade, on monte et on descend comme un planeur */ const w = clamp((L - relief.lift) * 1.6, -1.4, 3.6);
    relief.lv = (relief.lv || 0) + clamp(w - (relief.lv || 0), -rdt * 5, rdt * 5);
    relief.lift += relief.lv * rdt;
    relief.lt += clamp((L0 - relief.lt) * Math.min(1, rdt * 1.6), -rdt * 1.6, rdt * 1.6);
    return;
  }
  relief.lv = 0;
  relief.lt += (L0 - relief.lt) * Math.min(1, rdt * 3);
  relief.lift += (L - relief.lift) * Math.min(1, rdt * (L > relief.lift ? 3.2 : 1.1));
}
function mtPick() {
  const o = ray.ray.origin,
    d = ray.ray.direction;
  let t = Math.max(0, -o.dot(d) - R * 1.6),
    pr = 1;
  for (let k = 0; k < 260; k++, t += 0.1) {
    _tq.copy(o).addScaledVector(d, t);
    const r = _tq.length();
    if (r > R * 1.5) {
      if (o.dot(d) + t > 0) return null;
      continue;
    }
    const g = r - R * (1 + Math.max(0, Planete.altitude(_tq.divideScalar(r))));
    if (g <= 0) {
      t -= 0.1 * clamp(-g / (pr - g), 0, 1);
      return new V3().copy(o).addScaledVector(d, t).normalize();
    }
    pr = g;
  }
  return null;
}
/* --- voir naître les montagnes : on rejoue l'érosion, quelques millions d'années en douze secondes --- */
function mtBirth() {
  if (!relief.on || relief.play) return;
  const m = relief.L.slice().sort((a, b) => b.c.dot(contemplation.vc) - a.c.dot(contemplation.vc))[0];
  relief.play = { t: 0, k: -1, end: Float32Array.from(hv) };
  Regard.suivre({ p: m.top, k: 'mont', t: 'La montagne naît…' });
  confortDeVue.zd = 19;
  Sons.bruit('grondement', m.top);
}
function mtSettle() {
  for (const t of arbres) t.h = Math.max(Planete.altitude(t.p), 0);
  for (const t of rochers) t.h = Math.max(Planete.altitude(t.p), 0);
  for (const g of herbes) g.h = g.tufts.map(t => Math.max(Planete.altitude(t), 0));
}
function mtReplay(rdt) {
  const P = relief.play;
  if (!P) return;
  P.t += rdt;
  const n = relief.F.length,
    x = clamp((P.t - 1) / 12, 0, 1),
    k = Math.min(n - 1, Math.floor(x * n));
  if (k !== P.k) {
    P.k = k;
    const F = relief.F[k];
    for (let i = 0; i < NV; i++) hv[i] = relief.W[vid[i]] > 0 ? creuserLeLarge(F[vid[i]]) : P.end[i];
    refresh();
    mtSettle();
    if (confortDeVue.fol)
      confortDeVue.fol.t = $('czFolT').textContent =
        x < 1 ? `La pluie sculpte la montagne · ${(x * 4).toFixed(1).replace('.', ',')} millions d’années` : 'La montagne d’aujourd’hui';
  }
  if (P.t > 14) {
    hv.set(P.end);
    refresh();
    mtSettle();
    relief.play = null;
    contemplation.evenement('erosion', relief.L[0].top);
    Carnet.inscrire('s_erosion');
  }
}
const mtSay = m =>
  ecosysteme.si === 3
    ? 'La montagne dort sous la neige'
    : texturesSol.value < m.h - 0.02
      ? 'Un sommet, encore blanc de neige'
      : 'Un sommet, nu sous le ciel';
