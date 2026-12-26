/* ================= v65 : les ruisseaux vivants =================
   Les sources naissent dans les creux des montagnes, suivent la plus forte pente, se rejoignent et vont à la mer. Le débit est simulé tronçon par tronçon
   (réservoirs linéaires en cascade) : l'orage là-haut gonfle d'abord la source, la crue descend, et n'arrive à la mer qu'un peu plus tard. */
const RUI = { tetes: SUR_TELEPHONE ? 3 : 4, pas: 0.0075, vit: 0.011, chute: 0.115, lacR: [0.042, 0.062] };
class RuisseauxVivants {
  v = 0;
  lv = 0;
  c = null;
  S = [];
  T = [];
  K = [];
  X = [];
  E = [];
  perch = [];
  Q = null;
  eggs = 0;
  n0 = 8;
  yr = -1;
  ob = [];
  poly = null;
  V = [];

  rayon(p) {
    if (this.v > 0.05 && eaIn(p)) return R * (1 + this.lv) + 0.03;
    const l = Planete.lacEn(p);
    return l ? R * (1 + l.lv) + 0.03 : Planete.rayonDuSol(p) + 0.03;
  }
}
var ruisseauxVivants = new RuisseauxVivants();
var recif = { on: 0, S: [], M: null },
  plongee = { S: null, on: 0, k: 0, d: 0.95, D: 0.95 },
  ocean = { on: 0, fl: [], Q: [], K: null, T: null, B: null, P: [], A: [], L: null, G: [], sm: [], ck: 0, key: '', st: {} };
var alliances = { on: 0, J: [], L: null, M: null, B: null, K: null, N: [], T: [], O: [], H: [], C: [], X: [], G: [], P: [] };
var cercleDeVie = { on: 0, T: [], V: [], B: [], D: [], W: [], M: [], L: [], P: [], S: [], R: [], N: [], G: null };
var ruisseaux = {
  on: 0,
  P: [],
  R: [],
  L: [],
  F: [],
  S: [],
  J: [],
  B: [],
  net: null,
  nb: null,
  t: 0,
  crue: 0,
  ice: 0,
  vis: 1,
  n: 0,
  ev: {}
};
function ruReset() {
  eaReset();
  ceReset();
  alReset();
  rcReset();
  ocReset();
  savaneEtLagune.recommencer();
  naissances.recommencer();
  vieNocturne.recommencer();
  ruisseaux.on = 0;
  eauDuMonde.on = 0;
  eauDuMonde.G = null;
  for (const k of ['P', 'R', 'L', 'F', 'S', 'J', 'B']) ruisseaux[k] = [];
  ruisseaux.net = ruisseaux.nb = null;
  ruisseaux.ev = {};
  ruisseaux.ice = 0;
  if (ruisseaux.m) ruisseaux.m.visible = false;
}
const ruV = (i, o) => o.set(mtDir[i * 3], mtDir[i * 3 + 1], mtDir[i * 3 + 2]).normalize();
/* --- le tracé : on choisit les sources, on creuse un lac et une chute par massif --- */
function ruCarve(h, rec, A, W, L) {
  ruReset();
  const net = new Set(),
    heads = [],
    a = new V3(),
    b = new V3(),
    lev = new Float32Array(NU).fill(-9),
    path = i => {
      const p = [i];
      let n = 0;
      for (;;) {
        while (rec[i] !== i && n++ < 400) {
          i = rec[i];
          p.push(i);
        }
        if (h[i] < -0.012 || n > 400 || !mer(i)) return p;
      }
    };
  /* une cuvette de plaine n'est pas la mer : on prolonge le lit jusqu'au vrai large, par le chemin le plus bas */
  function mer(i) {
    const from = new Map([[i, -1]]),
      D = new Map([[i, 0]]),
      Q = [i];
    let e = -1;
    while (Q.length && from.size < 1500) {
      let b = 0;
      for (let k = 1; k < Q.length; k++) if (D.get(Q[k]) < D.get(Q[b])) b = k;
      const u = Q.splice(b, 1)[0];
      if (h[u] < -0.012 || (net.has(u) && rec[u] !== u)) {
        e = u;
        break;
      }
      for (let k = 0; k < 6; k++) {
        const j = mtNb[u * 6 + k];
        if (j < 0) continue;
        const d = D.get(u) + 1 + Math.max(0, h[j]) * 160;
        if (!from.has(j) || (Q.includes(j) && d < D.get(j))) {
          if (!from.has(j)) Q.push(j);
          from.set(j, u);
          D.set(j, d);
        }
      }
    }
    if (e < 0) return false;
    let c = e,
      k = 0;
    while (from.get(c) >= 0) {
      const f = from.get(c);
      rec[f] = c;
      A[c] = Math.max(A[c], A[i]);
      c = f;
      k++;
    }
    return k > 0;
  }
  for (const m of L) {
    const C = [];
    for (let u = 0; u < NU; u++)
      if (W[u] > 0.6 && h[u] > 0.09 && h[u] < 0.27 && ruV(u, a).dot(m.c) > Math.cos(0.42))
        C.push([A[u] * rnd(0.5, 1.5) * (h[u] > 0.15 ? 1 : 0.4), u]);
    C.sort((x, y) => y[0] - x[0]);
    let n = 0;
    for (const pass of [0, 1, 2])
      for (const [, u] of C) {
        if (n >= [2, RUI.tetes, RUI.tetes - 1][pass]) break;
        ruV(u, a);
        if (heads.some(o => ruV(o, b).dot(a) > Math.cos(0.06)) || net.has(u)) continue;
        const p = path(u);
        if (p.length < 10 || Math.abs(a.y) > 0.85) continue;
        if (pass === 1) {
          const j = p.findIndex(i => net.has(i));
          if (j < 3 || h[p[j]] < 0.014) continue;
        }
        heads.push(u);
        n++;
        p.forEach(i => net.add(i));
      }
  }
  if (!heads.length) return;
  const down = [...net].sort((x, y) => A[x] - A[y]);
  for (const m of L) {
    /* un petit lac, là où la vallée s'adoucit */
    let best = -1,
      bs = 0;
    for (const u of net) {
      if (h[u] < 0.035 || h[u] > 0.13 || ruV(u, a).dot(m.c) < Math.cos(0.5) || Math.abs(a.y) > 0.8) continue;
      let mn = 9,
        mx = -9,
        wet = 0;
      for (let k = 0; k < 10; k++) {
        const z = Planete.altitude(Sphere.decaler(a, 0.062, (k * TAU) / 10, b));
        mn = Math.min(mn, z);
        mx = Math.max(mx, z);
        if (z < 0.012) wet = 1;
      }
      if (wet) continue;
      const sc = Math.sqrt(A[u]) / (0.03 + mx - mn);
      if (sc > bs && ruisseaux.L.every(l => l.c.dot(a) < Math.cos(0.3))) {
        bs = sc;
        best = u;
      }
    }
    if (best >= 0) {
      const c = ruV(best, new V3()),
        r = rnd(...RUI.lacR),
        lv = h[best] + 0.002;
      ruisseaux.L.push({ c, r, lv, k: 1, m, ph: rnd(0, 9), el: rnd(0.1, 0.3), ax: Sphere.capAuHasard(c) });
      const l = ruisseaux.L[ruisseaux.L.length - 1];
      for (let u = 0; u < NU; u++) {
        ruV(u, a);
        const d = ruLd(l, a);
        if (d > 1.9) continue;
        if (d < 1) {
          h[u] = lv - 0.004 - 0.015 * (1 - d * d);
          lev[u] = lv;
        } else if (d < 1.55) {
          if (!net.has(u)) h[u] = Math.max(h[u], lv + 0.0045);
          if (h[u] > lv + 0.03) h[u] += (((lv + 0.03 - h[u]) * (1.55 - d)) / 0.55) * 0.7;
        }
      }
    }
  }
  vieAuFilDeLEau.creuserLit(h, W, L, net, lev, A);
  for (const m of L) {
    /* une chute : en aval, la gorge se creuse, et la marche recule vers l'amont */
    let bp = null,
      bk = 0,
      bs = 0;
    for (const u of heads) {
      if (ruV(u, a).dot(m.c) < Math.cos(0.45)) continue;
      const p = path(u);
      for (let k = 1; k < p.length - 5; k++) {
        const v = p[k];
        if (h[v] < 0.085 || h[v] > 0.22 || p.slice(k - 1, k + 5).some(i => lev[i] > 0)) continue;
        const s = (h[v] - h[p[k + 4]]) * (0.5 + Math.min(1, Math.sqrt(A[v]) * 4));
        if (s > bs) {
          bs = s;
          bp = p;
          bk = k;
        }
      }
    }
    if (bp) {
      const top = bp[bk],
        z = Math.max(NIVEAU_DES_TERRES + 0.02, h[top] - RUI.chute, Math.min(h[bp[bk + 4]], h[top] - 0.065));
      for (let j = 1; j < 4; j++) {
        const v = bp[bk + j];
        h[v] = Math.min(h[v], z + (4 - j) * 0.0015);
        for (let n = 0; n < 6; n++) {
          const w = mtNb[v * 6 + n];
          if (w < 0 || net.has(w)) continue;
          let near = 0;
          for (let q = 0; q < 6; q++) if (mtNb[w * 6 + q] === top) near = 1;
          if (!near && h[w] > h[v]) h[w] += (h[v] - h[w]) * 0.45;
        }
      }
      ruisseaux.F.push({ a: top, b: bp[bk + 1], m });
      eaVasque(h, top, bp[bk + 1], net);
    }
  }
  /* le lit : jamais de contre-pente, un peu plus bas que les berges */
  const lv = i => (lev[i] > 0 ? lev[i] : h[i]);
  for (const u of down) if (lev[u] < 0 && h[u] > NIVEAU_DES_TERRES + 0.006) h[u] -= 0.0035;
  for (const u of down) {
    let i = u,
      n = 0;
    while (rec[i] !== i && n++ < 3) {
      const r = rec[i];
      if (lev[r] < 0 && h[r] > lv(i) - 2e-4 && h[r] > 0.002) h[r] = Math.max(0.002, lv(i) - 2e-4);
      i = r;
    }
  }
  for (const u of heads) {
    const p = path(u);
    for (let k = 1; k < p.length; k++)
      if (lev[p[k]] < 0 && h[p[k]] > 0.002) h[p[k]] = Math.max(0.002, Math.min(h[p[k]], lv(p[k - 1]) - 2e-4));
  }
  ruisseaux.net = net;
  ruisseaux.heads = heads;
  ruisseaux.rec0 = Int32Array.from(rec);
  ruisseaux.A0 = Float32Array.from(A);
}
const _rul = new V3();
function ruLd(l, q) {
  const d = l.c.dot(q);
  if (d < 0.985) return 9;
  const x = q.dot(l.ax),
    y = _rul.crossVectors(l.c, l.ax).dot(q),
    a = Math.atan2(y, x);
  return (Math.hypot(x * (1 - l.el), y * (1 + l.el * 0.6)) / (l.r * lcK(l))) * (1 + 0.09 * Math.sin(a * 3 + l.ph));
}

/* --- la géométrie : tronçons entre confluences, courbes adoucies, méandres en plaine --- */
function ruBuild() {
  if (!ruisseaux.net) return;
  const net = ruisseaux.net,
    rec = ruisseaux.rec0,
    A = ruisseaux.A0,
    inn = new Map(),
    a = new V3(),
    b = new V3();
  for (const u of net) if (rec[u] !== u && net.has(rec[u])) inn.set(rec[u], (inn.get(rec[u]) || 0) + 1);
  const cut = u => !inn.get(u) || inn.get(u) > 1,
    by = new Map(),
    sm = 4;
  for (const u of net)
    if (cut(u) && rec[u] !== u) {
      const V = [u];
      let i = u;
      do {
        i = rec[i];
        V.push(i);
      } while (!cut(i) && rec[i] !== i);
      const r = { V, from: u, to: i, sea: rec[i] === i, area: A[V[Math.max(0, V.length - 2)]], up: [], dn: null, g: 0, rain: 0 };
      ruisseaux.R.push(r);
      by.set(u, r);
    }
  for (const r of ruisseaux.R) {
    r.dn = by.get(r.to) || null;
    if (r.dn) r.dn.up.push(r);
  }
  for (const r of ruisseaux.R) {
    r.loc = Math.max(1e-4, r.area - r.up.reduce((x, o) => x + o.area, 0));
    r.q = r.area;
  }
  ruisseaux.R.sort((x, y) => x.area - y.area);
  let ri = 0;
  for (const r of ruisseaux.R) {
    let Q = r.V.map(i => ruV(i, new V3()));
    for (let k = 0; k < sm; k++) {
      const N = Q.map(q => q.clone());
      for (let i = 1; i < Q.length - 1; i++)
        N[i]
          .addScaledVector(Q[i - 1], 0.5)
          .addScaledVector(Q[i + 1], 0.5)
          .normalize();
      if (k < 2 || Q.length < 5) Q = N;
      else {
        const T = [N[0]];
        for (let i = 1; i < N.length; i++) T.push(N[i - 1].clone().add(N[i]).normalize(), N[i]);
        Q = T;
      }
    }
    const c = new THREE.CatmullRomCurve3(Q),
      len = c.getLength(),
      n = Math.max(4, Math.ceil(len / RUI.pas)),
      pt = c.getSpacedPoints(n).map(p => p.normalize());
    r.len = len;
    r.P = [];
    const ph = rnd(0, 9);
    let acc = 0;
    for (let i = 0; i <= n; i++) {
      const p = pt[i],
        t = a
          .copy(pt[Math.min(n, i + 1)])
          .sub(pt[Math.max(0, i - 1)])
          .normalize(),
        sd = b.crossVectors(p, t).normalize().clone(),
        e = Math.min(1, Math.min(i, n - i) / 9),
        fl = clamp((0.09 - Planete.altitude(p)) / 0.06, 0, 1);
      acc += i ? pt[i].distanceTo(pt[i - 1]) : 0;
      const o = {
        p: p
          .clone()
          .addScaledVector(sd, e * fl * (0.0075 * Math.sin(acc * 62 + ph) + 0.004 * Math.sin(acc * 131 + ph * 2)))
          .normalize(),
        d: t.clone(),
        n: sd,
        r,
        i,
        u: acc * R,
        s: 0,
        y: 0,
        w: 0
      };
      o.w0 =
        (0.045 + 0.27 * Math.sqrt(r.up.length || r.area > 0.004 ? lerp(r.area - r.loc * 0.8, r.area, i / n) : r.area)) *
        (r.up.length ? 1 : 0.45 + 0.55 * Math.min(1, i / 14)) *
        (1 + 0.13 * Math.sin(acc * 47 + ph)) *
        (r.sea ? 1 + 0.9 * clamp((i / n - 0.82) / 0.18, 0, 1) : 1);
      r.P.push(o);
    }
    for (let i = 0; i <= n; i++) {
      const o = r.P[i],
        q = r.P[Math.max(0, i - 1)],
        z = r.P[Math.min(n, i + 1)];
      o.d.copy(z.p).sub(q.p).normalize();
      o.n.crossVectors(o.p, o.d).normalize();
      o.lac = Planete.lacEn(o.p, -0.004);
      o.s = o.lac ? 0 : Math.max(0, (Planete.altitude(q.p) - Planete.altitude(z.p)) / Math.max(1e-4, q.p.distanceTo(z.p)));
      o.y = ri * 0.0004;
      ruisseaux.P.push(o);
    }
    ri++;
  }
  ruisseaux.nb = new Array(NU);
  for (const o of ruisseaux.P) {
    const st = [ruN(o.p)],
      seen = new Set(st);
    for (let k = 0; k < 3; k++)
      for (const u of [...seen])
        for (let n = 0; n < 6; n++) {
          const j = mtNb[u * 6 + n];
          if (j >= 0) seen.add(j);
        }
    for (const u of seen) (ruisseaux.nb[u] || (ruisseaux.nb[u] = [])).push(o);
  }
  for (const f of ruisseaux.F) {
    const A0 = ruV(f.a, new V3()),
      B0 = ruV(f.b, a),
      m = A0.add(B0).normalize(),
      c = ruisseaux.P.filter(o => o.p.dot(m) > Math.cos(0.035)).sort((x, y) => y.s - x.s)[0];
    if (!c) {
      f.off = 1;
      continue;
    }
    let i = c.i;
    const Pp = c.r.P;
    while (i < Pp.length - 1 && Pp[i].s > 0.75) i++;
    let j = c.i;
    while (j > 0 && Pp[j].s > 0.75) j--;
    Object.assign(f, { r: c.r, p: c.p, foot: Pp[i], top: Pp[j], hd: (Planete.altitude(Pp[j].p) - Planete.altitude(Pp[i].p)) * R });
  }
  ruisseaux.F0 = ruisseaux.F;
  ruisseaux.F = ruisseaux.F.filter(f => !f.off && f.hd > 0.25);
  for (const u of ruisseaux.heads) {
    const r = by.get(u);
    if (r && !r.up.length) ruisseaux.S.push({ p: r.P[0].p, r });
  }
  for (const r of ruisseaux.R) if (r.up.length > 1) ruisseaux.J.push({ p: r.P[0].p, r });
  for (const l of ruisseaux.L) l.r0 = ruisseaux.R.find(r => r.P.some(o => o.lac === l));
  ruStones();
  ruGeo();
  ruisseaux.on = 1;
  ruFill();
}
function ruN(q) {
  if (mtW(mtF, q.x, q.y, q.z) < 0) {
    mtAt(relief.h, q.x, q.y, q.z);
  }
  const s = mtN / (_mw0 + _mw1 + _mw2);
  let i = clamp(Math.round(_mw1 * s), 0, mtN),
    j = clamp(Math.round(_mw2 * s), 0, mtN);
  if (i + j > mtN) i > j ? (i = mtN - j) : (j = mtN - i);
  return mtG[(mtF * (mtN + 1) + i) * (mtN + 1) + j];
}
/* distance (en radians) à la berge ; négatif dans l'eau */
let _ruO = null;

const ruClose = q => (Planete.distanceAuRuisseau(q) < 9 && _ruO ? _ruO.p.clone() : null);

/* un pré au bord de l'eau, pour qu'un troupeau y vive */
function ruPre(ok, far) {
  const L = ruisseaux.P.filter(o => !o.lac && o.s < 0.3 && Planete.altitude(o.p) < 0.09 && Planete.altitude(o.p) > 0.012);
  for (let k = 0; k < 400 && L.length; k++) {
    const q = Sphere.autourDe(pick(L).p, 0.13, ok, 1);
    if (q && !Planete.estMouille(q, 0.035) && !(far && far.some(x => x.dot(q) > Math.cos(0.4)))) return q;
  }
  return undefined;
}
/* où boire : la berge douce la plus proche */
function ruGue(p) {
  if (!ruisseaux.on || ruisseaux.ice > 0.6) return null;
  let b = null,
    bd = 0.3;
  for (const o of ruisseaux.P) {
    if (o.i % 4 || o.lac || o.s > 0.35) continue;
    const d = p.distanceTo(o.p);
    if (d < bd) {
      bd = d;
      b = o;
    }
  }
  if (!b) return null;
  for (const s of [1, -1]) {
    const q = b.p
      .clone()
      .addScaledVector(b.n, s * ((b.w || b.w0) / R + 0.006))
      .normalize();
    if (
      !Planete.estTropRaide(q) &&
      Planete.altitude(q) > NIVEAU_DES_TERRES &&
      !Planete.estPolaire(q) &&
      (s < 0 || q.distanceTo(p) < b.p.distanceTo(p))
    )
      return { p: q, w: b.p.clone(), ru: 1 };
  }
  return null;
}
/* --- le débit --- */
function ruStep(dt) {
  ruisseaux.base = 1;
  ruisseaux.ice += (clamp((ecosysteme.freeze - 0.35) / 0.4, 0, 1) - ruisseaux.ice) * Math.min(1, dt * 0.25);
  if (!eauDuMonde.on) return;
  const F = eauDuMonde.fa,
    te = eauDuMonde.te,
    et = eauDuMonde.et;
  const nap = Math.min(eauDuMonde.S0 * cycleDeLEau.nappe * dt, eauDuMonde.S0 * 0.5);
  eauDuMonde.S0 -= nap;
  for (const r of ruisseaux.R) {
    r.g += (nap * r.loc) / eauDuMonde.At;
    const m = Math.min(r.sn, r.sn * cycleDeLEau.fonte * Math.max(0, te - 1.3 * r.hm + 0.12) * dt);
    r.sn -= m;
    r.g += m * 0.4;
    r.V += m * 0.6;
    F.fonte += m;
    const ev = r.g * et * dt;
    r.g -= ev;
    eauDuMonde.vap += ev;
    F.trans += ev;
    const b = Math.min(r.g, (r.g / cycleDeLEau.sol) * dt);
    r.g -= b;
    r.V += b;
    F.sourd += b;
    r.in = 0;
  }
  for (const r of ruisseaux.R) {
    const tau = Math.max(3, r.len / RUI.vit / (0.7 + 0.5 * Math.min(2, r.k ?? 1))) * (1 + 0.8 * ruisseaux.ice),
      o = Math.min(r.V, (r.V / tau) * dt);
    r.V -= o;
    if (r.dn) r.dn.in += o;
    else {
      eauDuMonde.mer += o;
      F.riv += o;
    }
    r.q = o / dt;
  }
  for (const r of ruisseaux.R) {
    r.V += r.in;
    r.mo = r.mo === undefined ? (cycleDeLEau.ref * r.area) / eauDuMonde.At : r.mo + ((r.q - r.mo) * dt) / (eauDuMonde.sp ? 260 : 1100);
    r.k = r.q / Math.max(r.mo, 0.0005);
    r.mud = (r.mud || 0) + (clamp((r.k - 1.5) / 1.1, 0, 1) - (r.mud || 0)) * Math.min(1, dt * 0.2);
    if (!r.dn && r.k > 1.9 && !r.cr && !eauDuMonde.sp) {
      r.cr = 1;
      ruisseaux.n++;
      const z = r.P[r.P.length - 5].p;
      contemplation.evenement('crue', z);
      Carnet.remarquer('crue', z);
    } else if (r.k < 1.4) r.cr = 0;
  }
  vieAuFilDeLEau.vivreEau(dt);
  for (const l of ruisseaux.L) {
    const e = l.v * et * 0.25 * dt;
    l.v -= e;
    eauDuMonde.vap += e;
    F.trans += e;
    if (l.r0) {
      const f = clamp((l.r0.k - l.k) * 0.05 * cycleDeLEau.lac * dt, -l.v * 0.4, l.r0.V * 0.4);
      l.r0.V -= f;
      l.v += f;
      F.lac += Math.abs(f);
    }
    l.k = l.v / cycleDeLEau.lac;
  }
}
/* --- maillage : trois points par section, posés sur le terrain --- */
function ruGeo() {
  const nS = ruisseaux.P.length,
    nL = ruisseaux.L.length,
    LR = 6,
    LA = 40,
    n = nS * 3 + nL * (LR * LA + 1),
    I = [];
  ruisseaux.o = nS * 3;
  ruisseaux.LR = LR;
  ruisseaux.LA = LA;
  let k = 0;
  for (const r of ruisseaux.R)
    for (let i = 0; i < r.P.length; i++, k++) {
      r.P[i].k = k;
      if (i) {
        const a = (k - 1) * 3,
          b = k * 3;
        for (const j of [0, 1]) I.push(a + j, b + j, a + j + 1, b + j, b + j + 1, a + j + 1);
      }
    }
  for (let l = 0; l < nL; l++) {
    const o = ruisseaux.o + l * (LR * LA + 1);
    for (let a = 0; a < LA; a++) {
      const b = (a + 1) % LA;
      I.push(o, o + 1 + a, o + 1 + b);
      for (let q = 0; q < LR - 1; q++) {
        const x = o + 1 + q * LA;
        I.push(x + a, x + LA + a, x + LA + b, x + a, x + LA + b, x + b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  for (const [m, d] of [
    ['position', 3],
    ['normal', 3],
    ['aF', 4],
    ['aK', 3]
  ])
    g.setAttribute(m, new THREE.BufferAttribute(new Float32Array(n * d), d).setUsage(THREE.DynamicDrawUsage));
  g.setIndex(I);
  ruisseaux.m.geometry.dispose();
  ruisseaux.m.geometry = g;
  ruisseaux.m.visible = true;
}
const _rup = new V3(),
  _ruq = new V3();
function ruFill() {
  const g = ruisseaux.m.geometry,
    P = g.attributes.position.array,
    N = g.attributes.normal.array,
    F = g.attributes.aF.array,
    K = g.attributes.aK.array,
    put = (v, p, r, a, b, c, d, x, y, z) => {
      P[v * 3] = p.x * r;
      P[v * 3 + 1] = p.y * r;
      P[v * 3 + 2] = p.z * r;
      N[v * 3] = p.x;
      N[v * 3 + 1] = p.y;
      N[v * 3 + 2] = p.z;
      F[v * 4] = a;
      F[v * 4 + 1] = b;
      F[v * 4 + 2] = c;
      F[v * 4 + 3] = d;
      K[v * 3] = x;
      K[v * 3 + 1] = y;
      K[v * 3 + 2] = z;
    };
  for (const o of ruisseaux.P) {
    const r = o.r,
      n = r.P.length - 1,
      k = r.k ?? 1;
    o.w = o.w0 * clamp(0.42 + 0.58 * Math.sqrt(k), 0.5, 1.75) * ruisseaux.vis;
    const lac = o.lac,
      w = lac ? 0 : o.w / R,
      end = r.sea ? clamp((Planete.altitude(o.p) + 0.017) / 0.014, 0, 1) * clamp((n - o.i) / 3, 0, 1) : 1,
      fo = clamp((o.s - 0.55) / 0.7, 0, 1);
    let hm = 0;
    const hh = [0, 0, 0];
    for (let j = 0; j < 3; j++) {
      _rup
        .copy(o.p)
        .addScaledVector(o.n, (j - 1) * w)
        .normalize();
      hh[j] = Planete.altitude(_rup);
      hm = Math.max(hm, hh[j]);
    }
    for (let j = 0; j < 3; j++) {
      _rup
        .copy(o.p)
        .addScaledVector(o.n, (j - 1) * w)
        .normalize();
      const y = lac
        ? lac.lv
        : j === 1
          ? Math.max(hh[1] + (0.006 + 0.003 * Math.min(2, k)), Math.min((hh[0] + hh[2]) / 2, hh[1] + 0.012))
          : hh[j] + 0.0022;
      put(o.k * 3 + j, _rup, R * (1 + Math.max(0, y)) + 0.012 + o.y * 3, o.u, j - 1, fo, end * (lac ? 0 : 1), k, r.mud || 0, 0);
    }
  }
  const { LR, LA } = ruisseaux;
  ruisseaux.L.forEach((l, li) => {
    const o = ruisseaux.o + li * (LR * LA + 1),
      lv = l.lv + lcY(l) + clamp((l.k - 1) * 0.0016, -0.0022, 0.0035),
      lk9 = lcK(l),
      rr = R * (1 + lv) + 0.008,
      y = _ruq.crossVectors(l.c, l.ax).clone();
    put(o, l.c, rr, 0, 0, 0, ruisseaux.vis > 0.9 ? 1 : 0, l.k, 0, 1);
    for (let q = 0; q < LR; q++)
      for (let a = 0; a < LA; a++) {
        const an = (a * TAU) / LA,
          x = Math.cos(an),
          z = Math.sin(an),
          d =
            ((l.lc_e > 0.1 ? [0.3, 0.58, 0.8, 0.92, 0.98, 1.02] : [0.3, 0.58, 0.8, 0.95, 1.1, 1.3])[q] * l.r * lk9) /
            (1 + 0.09 * Math.sin(Math.atan2(z / (1 + l.el * 0.6), x / (1 - l.el)) * 3 + l.ph));
        _rup
          .copy(l.c)
          .addScaledVector(l.ax, (x * d) / (1 - l.el))
          .addScaledVector(y, (z * d) / (1 + l.el * 0.6))
          .normalize();
        put(
          o + 1 + q * LA + a,
          _rup,
          rr,
          x * d * R * 2,
          0,
          0,
          ruisseaux.vis > 0.9 ? 1 : 0,
          l.k,
          0,
          1 + clamp((lv - Planete.altitude(_rup)) * 60, 0, 1)
        );
      }
  });
  for (const k of ['position', 'normal', 'aF', 'aK']) g.attributes[k].needsUpdate = true;
}
const RUU = { t: { value: 0 }, i: { value: 0 } };
{
  const m = Forme.matiereBD({
    color: '#48aee6',
    transparent: true,
    opacity: 0.95,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4
  });
  m.onBeforeCompile = sh => {
    nightPatch(sh);
    Object.assign(sh.uniforms, { uRt: RUU.t, uRi: RUU.i });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aF; attribute vec3 aK; varying vec4 vF; varying vec3 vK;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = aF; vK = aK;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uRt, uRi; varying vec4 vF; varying vec3 vK;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    { float lac = step(.5, vK.z), u = vF.x, v = vF.y, ca = vF.z * (1. - lac), dep = lac * clamp(vK.z - 1., 0., 1.);
      float w1 = sin(u * 7. - uRt * 3.1 + sin(v * 3.3 + u * 1.7) * 1.3), w2 = sin(u * 12.7 - uRt * 4.4 + v * 5.1 + sin(u * 3.1) * 1.6), w3 = sin(v * 13. + sin(u * 4. - uRt * 2.) * 1.1);
      vec3 q = vWP; float l1 = sin(q.x * 5.1 + q.z * 3.7 + uRt * .7) * sin(q.y * 4.7 - q.x * 2.9 - uRt * .5);
      vec3 col = mix(diffuseColor.rgb, vec3(.62, .9, .97), smoothstep(.55, .8, w1 * w3) * .75 * (1. - lac));
      col = mix(col, vec3(.13, .47, .74), lac * smoothstep(.12, .75, dep) * .75); col = mix(col, vec3(.72, .93, .99), lac * smoothstep(.8, .86, l1) * .6);
      col = mix(col, vec3(.45, .68, .5), smoothstep(0., .45, vK.y)); col = mix(col, vec3(.74, .55, .3), smoothstep(.3, .9, vK.y));
      float rap = smoothstep(.55, .8, w2 * (.55 + .5 * w3)) * smoothstep(.0, .5, ca + (vK.x - 1.) * .16) ;
      float fall = smoothstep(.35, .8, ca) * (.72 + .28 * sin(v * 21. + sin(u * 3. - uRt * 7.) * 1.4));
      float bord = smoothstep(.74 + .09 * sin(u * 5.3 - uRt * 1.3), .93, abs(v)) * (1. - lac) + lac * smoothstep(.2 + .05 * sin(uRt * 1.2 + q.x * 9.), .06, dep);
      float ec = clamp(max(max(rap, fall), bord * .85), 0., 1.); col = mix(col, vec3(.96, .99, 1.), ec);
      float cr = smoothstep(.93, .97, abs(sin(q.x * 4.3 + sin(q.z * 5.1) * 1.4) * sin(q.y * 5.7 + sin(q.x * 3.9) * 1.7))); vec3 ice = mix(vec3(.56, .8, .94), vec3(.93, .98, 1.), .45 * ec + .3 * smoothstep(.3, .7, l1)) - cr * vec3(.2, .12, .05);
      float gl = smoothstep(0., .25, uRi * 1.25 - .25 * (1. - abs(v)) * (1. - lac) - .12 * sin(q.x * 3. + q.y * 4.) * uRi); col = mix(col, ice, gl); diffuseColor.rgb = col; diffuseColor.a *= vF.w; if (diffuseColor.a < .02) discard; }`
      );
  };
  m.customProgramCacheKey = () => 'ruis';
  ruisseaux.m = new THREE.Mesh(new THREE.BufferGeometry(), m);
  ruisseaux.m.frustumCulled = false;
  ruisseaux.m.visible = false;
  ruisseaux.m.renderOrder = 1;
  scene.add(ruisseaux.m);
}
/* --- galets, brume, arc-en-ciel, feuilles et glaçons --- */
const ruGal = Forme.enNombreAvecContour(
    Forme.assembler([[new THREE.DodecahedronGeometry(0.05, 0), '#ffffff', Forme.placeSimple(0, 0, 0, 1.1, 0.8, 1)]]),
    SUR_TELEPHONE ? 90 : 170,
    0.009
  ),
  ruFeu = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.boite(0.1, 0.008, 0.06), '#ffffff', Forme.placeSimple(0, 0, 0)],
      [Forme.boite(0.05, 0.01, 0.035), '#e8e8e8', Forme.placeSimple(0.055, 0, 0)]
    ]),
    40,
    0.006
  ),
  ruBru = Forme.enNombre(
    Forme.sphere(0.1, 8, 6),
    48,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.34, depthWrite: false })
  );
Z2M.push(ruBru);
const ruArc = new THREE.Group();
ruArc.visible = false;
scene.add(ruArc);
['#ff5a5a', '#ffb03f', '#ffee5a', '#6fdc6f', '#5ab4ff', '#a07aff'].forEach((c, i) =>
  ruArc.add(
    new THREE.Mesh(
      new THREE.TorusGeometry(0.62 - i * 0.032, 0.016, 4, 30, Math.PI),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, depthWrite: false })
    )
  )
);
function ruStones() {
  ruisseaux.G = [];
  const n = ruGal.instanceMatrix.count,
    add = (o, a, s) => {
      const q = o.p
        .clone()
        .addScaledVector(o.n, a / R)
        .addScaledVector(o.d, rnd(-0.004, 0.004))
        .normalize();
      if (Planete.altitude(q) > NIVEAU_DES_TERRES && !Planete.lacEn(q))
        ruisseaux.G.push({ p: q, h: Sphere.capAuHasard(q), s, c: pick(['#a8a39c', '#8f8b88', '#c2b8a8', '#9a9486']) });
    };
  for (const S of ruisseaux.S) {
    const Q = S.r.P;
    for (let k = 0; k < 6; k++) add(Q[k % 3], (k % 2 ? 1 : -1) * (0.09 + 0.03 * (k >> 1)), rnd(1.2, 2.3));
  }
  for (const f of ruisseaux.F) for (let k = 0; k < 7; k++) add(f.foot, (k % 2 ? 1 : -1) * rnd(0.6, 1.5) * f.foot.w0, rnd(1.2, 2.4));
  for (let k = 0; k < 2000 && ruisseaux.G.length < n; k++) {
    const o = pick(ruisseaux.P);
    if (!o.lac) add(o, (Math.random() < 0.5 ? 1 : -1) * o.w0 * rnd(0.8, 1.5), rnd(0.5, 1.5));
  }
  ruisseaux.G.length = Math.min(ruisseaux.G.length, n);
}
const ruBoat = (r, s, o = {}) => {
  const b = Object.assign(
    {
      r,
      s,
      lat: rnd(-0.4, 0.4),
      p: r.P[s | 0].p.clone(),
      h: r.P[s | 0].d.clone(),
      sp: rnd(0, 9),
      v: 0,
      t: 0,
      sz: rnd(0.7, 1.1),
      c: '#d98a2b',
      tap: 0
    },
    o
  );
  ruisseaux.B.push(b);
  return b;
};
function ruTap(p) {
  const l = Planete.lacEn(p);
  if (Planete.distanceAuRuisseau(p) > 0.03 && !l) return;
  let o = _ruO;
  if (!o || l) {
    const L = ruisseaux.P.filter(x => x.lac === l && (x.i || 1));
    o = L.sort((a, b) => a.p.distanceTo(p) - b.p.distanceTo(p))[0] || o;
  }
  if (!o) return;
  const r = o.r;
  if (ruisseaux.ice > 0.6) {
    Sons.bruit('chime', p);
    czTip('La glace dort sur le ruisseau', innerWidth / 2, innerHeight * 0.4);
    return;
  }
  ruisseaux.B = ruisseaux.B.filter(b => !b.tap);
  const b = ruBoat(r, Math.min(o.i, r.P.length - 2), {
    lat: 0,
    sz: 1.7,
    tap: 1,
    c: ecosysteme.si === 2 ? '#e0662e' : ecosysteme.si === 0 ? '#ff9fc4' : '#7fce4a'
  });
  for (let i = 0; i < 2; i++)
    setTimeout(
      () => lancerParticule(2, p.clone().multiplyScalar(ruisseauxVivants.rayon(p)), p, 0, 0, 1.2, 0.1 + i * 0.06, '#fff'),
      i * 220
    );
  Sons.bruit('drop', p);
  Regard.suivre({ p: b.p, k: 'feuille', t: ruSay(b) });
  confortDeVue.zd = 13;
  contemplation.evenement('feuille', p);
  Carnet.inscrire('s_feuille');
}
const ruSay = b =>
  b.sea
    ? 'La feuille a trouvé la mer'
    : b.o && b.o.lac
      ? 'La feuille flâne sur le lac'
      : b.v > 0.03
        ? 'La feuille file dans les rapides'
        : b.r.up.length
          ? 'La feuille descend la rivière'
          : 'La feuille descend le ruisseau';
function ruSim(dt) {
  if (!ruisseaux.on || !relief.on) return;
  if ((ruisseaux.t += dt) > 0.25) {
    ruStep(ruisseaux.t);
    ruisseaux.t = 0;
  }
  const vc = contemplation.vc;
  if (ecosysteme.si === 0 && ruisseaux.ice < 0.5 && ruisseaux.icb && !ruisseaux.deb) {
    ruisseaux.deb = 14;
    const o = ruisseaux.J[0] || ruisseaux.S[0];
    contemplation.evenement('debacle', o.p);
    Carnet.remarquer('debacle', o.p);
    Sons.bruit('debacle', vc);
  }
  if (ruisseaux.ice > 0.9) ruisseaux.icb = 1;
  if (ruisseaux.deb > 0) {
    ruisseaux.deb -= dt;
    if (ruisseaux.deb <= 0) {
      ruisseaux.icb = 0;
      ruisseaux.deb = 0;
    }
  }
  /* feuilles d'automne, pétales de printemps, glaçons de la débâcle */
  if (
    ruisseaux.B.length < 32 &&
    ruisseaux.ice < 0.6 &&
    Math.random() < dt * (ruisseaux.deb > 0 ? 5 : ecosysteme.si === 2 ? 1.1 : ecosysteme.si === 0 ? 0.5 : 0.12)
  ) {
    const o = pick(ruisseaux.P);
    if (o.p.dot(vc) > Math.cos(0.6) && o.i < o.r.P.length - 6)
      ruisseaux.deb > 0
        ? ruBoat(o.r, o.i, { c: '#eaf7ff', sz: rnd(1.1, 2.3), ice: 1 })
        : ruBoat(o.r, o.i, {
            c: pick(
              ecosysteme.si === 2
                ? ['#e0662e', '#d98a2b', '#c7452b', '#e8b93a']
                : ecosysteme.si === 0
                  ? ['#ffc4dd', '#ffffff', '#ffd9e8']
                  : ['#7fce4a', '#a5b84a']
            )
          });
  }
  for (const b of ruisseaux.B) {
    b.t += dt;
    if (b.sea) {
      b.sea += dt;
      Animal.faireAvancer(b, 0.006, dt);
      if (b.sea > 9 || Planete.altitude(b.p) > NIVEAU_DES_TERRES + 0.01) b.dead = 1;
      continue;
    }
    const Q = b.r.P,
      n = Q.length - 1,
      o = (b.o = Q[Math.min(n, b.s | 0)]),
      v = (o.lac ? 0.006 : 0.012 + 0.026 * Math.min(1, o.s)) * clamp(0.55 + 0.45 * (b.r.k ?? 1), 0.5, 1.8) * (1 - ruisseaux.ice * 0.97);
    b.v += (v - b.v) * Math.min(1, dt * 3);
    b.s += (b.v * dt) / (b.r.len / n);
    b.lat += Math.sin(b.t * 0.9 + b.sp) * dt * 0.12;
    b.lat = clamp(b.lat, -0.6, 0.6);
    if (b.s >= n) {
      if (b.r.dn) {
        const w0 = b.p.clone();
        b.r = b.r.dn;
        b.s = 0;
        b.lat = clamp((w0.sub(b.r.P[0].p).dot(b.r.P[0].n) * R) / b.r.P[0].w0, -0.6, 0.6);
        if (b.tap) contemplation.evenement('joint', b.p);
        continue;
      }
      b.sea = 0.01;
      b.h.copy(o.d);
      if (b.tap && confortDeVue.fol && confortDeVue.fol.p === b.p) $('czFolT').textContent = confortDeVue.fol.t = ruSay(b);
      continue;
    }
    const i = b.s | 0,
      f = b.s - i,
      a = Q[i],
      c = Q[Math.min(n, i + 1)];
    _ruq
      .copy(a.p)
      .lerp(c.p, f)
      .addScaledVector(a.n, (b.lat * (a.lac ? 0.3 : a.w)) / R)
      .normalize();
    b.p.lerp(_ruq, Math.min(1, dt * 7)).normalize();
    b.h
      .lerp(a.d, Math.min(1, dt * 3))
      .addScaledVector(b.p, -b.h.dot(b.p))
      .normalize();
  }
  ruisseaux.B = ruisseaux.B.filter(b => !b.dead);
  /* passer à gué : l'eau gicle sous les pattes */
  if ((ruisseaux.gt = (ruisseaux.gt || 0) - dt) <= 0) {
    ruisseaux.gt = 0.16;
    if (ruisseaux.ice < 0.6) {
      let n = 0;
      for (const L of [betes.flock, contemplation.walkers, betes.wolves, betes.foxes, betes.bears, betes.hogs, lapins])
        for (const e of L || []) {
          if (!e || !e.p || e.p.dot(vc) < Math.cos(0.6) || Planete.distanceAuRuisseau(e.p) > (e.moving ? -0.001 : 0.004)) continue;
          if (!e.moving) {
            /* on ne dort pas dans l'eau : un petit pas vers la berge */ const o = _ruO,
              sd = _ruq.copy(e.p).sub(o.p).dot(o.n) < 0 ? -1 : 1;
            e.p.addScaledVector(o.n, sd * 0.0012).normalize();
            continue;
          }
          n++;
          const w = _ruO.p;
          lancerParticule(2, e.p.clone().multiplyScalar(ruisseauxVivants.rayon(e.p)), e.p, 0, 0, 0.7, 0.09, '#fff');
          if (Math.random() < 0.6) lancerGerbe(0, e.p, ['#ffffff', '#cfeaff'], 2, 0.45, 1.3, 0.45, 0.035, 3.2);
          if (Math.random() < 0.3) Sons.bruit('gue', e.p);
          ruisseaux.ev.gue = (ruisseaux.ev.gue || 0) + 1;
          if (!e.gu || T - e.gu > 60) {
            if (L === betes.flock || L === contemplation.walkers) {
              contemplation.evenement('gue', w);
              Carnet.remarquer('gue', w);
            }
          }
          e.gu = T;
        }
    }
  }
}
function ruFrame(rdt, now) {
  const B = sortieAudio && sortieAudio.beds;
  if (!ruisseaux.on || !relief.on) {
    ruisseaux.m.visible = false;
    ruGal.count = ruFeu.count = ruBru.count = 0;
    ruArc.visible = false;
    return;
  }
  const vc = contemplation.vc,
    P = relief.play,
    vis = P ? clamp((P.t - 8) / 4, 0.02, 1) : 1;
  RUU.t.value += rdt * (1 - 0.96 * ruisseaux.ice) * Math.min(1.4, 0.6 + 0.4 * (ruisseaux.base || 1));
  RUU.i.value = ruisseaux.ice;
  ruisseaux.vis += (vis - ruisseaux.vis) * Math.min(1, rdt * 6);
  if ((ruisseaux.ft = (ruisseaux.ft || 0) - rdt) <= 0) {
    ruisseaux.ft = P ? 0.06 : 0.3;
    if (P)
      for (const o of ruisseaux.P) {
        const a = o.r.P[Math.max(0, o.i - 1)].p,
          b = o.r.P[Math.min(o.r.P.length - 1, o.i + 1)].p;
        o.s = o.lac ? 0 : Math.max(0, (Planete.altitude(a) - Planete.altitude(b)) / Math.max(1e-4, a.distanceTo(b)));
      }
    ruFill();
  }
  let i = 0;
  for (const g of ruisseaux.G) {
    if (Regard.estCache(g.p) || P) continue;
    Dessin.repereEn(g.p, Dessin.tourDeFace(g.p, g.h), Planete.rayonDuSol(g.p) + 0.01 * g.s, g.s);
    ruGal.setMatrixAt(i, _zM);
    ruGal.setColorAt(i++, _zc.set(g.c));
  }
  ruGal.count = i;
  i = 0;
  for (const b of ruisseaux.B) {
    if (i >= 40) break;
    const l = !b.sea && b.o && b.o.lac,
      y = b.sea
        ? R + 0.02
        : l
          ? R * (1 + l.lv) + 0.03
          : ruisseauxVivants.v > 0.05 && eaIn(b.p)
            ? R * (1 + ruisseauxVivants.lv) + 0.03
            : Math.max(R + 0.02, Planete.rayonDuSol(b.p) + 0.1);
    b.y = b.y === undefined ? y : b.y + (y - b.y) * Math.min(1, rdt * 9);
    const k = b.sea ? clamp((9 - b.sea) / 2, 0, 1) : Math.min(1, b.t * 2);
    Dessin.repereEn(
      b.p,
      Dessin.tourDeFace(b.p, b.h),
      b.y + 0.008 * Math.sin(now * 3 + b.sp),
      b.sz * k,
      b.o && !b.sea ? Math.atan(b.o.s) * 0.8 : 0,
      0.12 * Math.sin(now * 2.3 + b.sp),
      b.sp + Math.sin(b.t * 0.8 + b.sp) * 0.9
    );
    ruFeu.setMatrixAt(i, _zM);
    ruFeu.setColorAt(i++, _zc.set(b.c));
  }
  ruFeu.count = i;
  i = 0;
  /* la brume au pied des chutes, et l'arc-en-ciel quand le soleil s'y mêle */
  let bf = null,
    bd = 0.5;
  for (const f of ruisseaux.F) {
    const d = Sphere.distance(f.p, vc),
      k = clamp(f.r.k ?? 1, 0.3, 2) * (1 - ruisseaux.ice);
    if (d < bd) {
      bd = d;
      bf = f;
    }
    if (P || d > 0.9) continue;
    const g = Planete.rayonDuSol(f.foot.p);
    for (let j = 0; j < 14 && i < 48; j++) {
      const x = (now * 0.32 + j * 0.618) % 1,
        a = j * 2.4 + Math.floor(now * 0.32 + j * 0.618) * 1.7;
      Sphere.decaler(f.foot.p, ((0.05 + 0.24 * x) / R) * (1 + 0.4 * (j % 3)), a, _ruq);
      const sc = Math.sin(Math.PI * x) * (0.7 + 0.5 * (j % 3)) * k;
      if (sc < 0.05) continue;
      _zR.makeScale(sc, sc * 0.8, sc).setPosition(_zp.copy(_ruq).multiplyScalar(g + 0.06 + 0.42 * x * f.hd));
      ruBru.setMatrixAt(i, _zR);
      ruBru.setColorAt(i++, _zc.set('#ffffff').multiplyScalar(1 - 0.55 * Horloge.partDeNuit(f.p)));
    }
    if (Math.random() < rdt * 5 * k)
      lancerParticule(
        2,
        Sphere.decaler(f.foot.p, rnd(0, 0.012), rnd(0, TAU), _ruq).clone().multiplyScalar(ruisseauxVivants.rayon(_ruq)),
        _ruq,
        0,
        0,
        0.8,
        0.1,
        '#fff'
      );
  }
  ruBru.count = i;
  const sun = bf ? bf.p.dot(directionDuSoleil) : 0,
    ak =
      bf && !P
        ? clamp((0.42 - bd) / 0.1, 0, 1) *
          clamp((sun - 0.2) / 0.2, 0, 1) *
          clamp((0.96 - sun) / 0.1, 0, 1) *
          clamp(((bf.r.k ?? 1) - 0.5) * 1.6, 0, 1) *
          (1 - ruisseaux.ice)
        : 0;
  ruArc.visible = ak > 0.02;
  if (ruArc.visible) {
    const up = bf.foot.p,
      fw = _rup.copy(camera.position).normalize().addScaledVector(up, -up.dot(_rup)).normalize(),
      sd = _ruq.crossVectors(up, fw).normalize();
    ruArc.matrixAutoUpdate = false;
    ruArc.matrix.makeBasis(sd, up, fw);
    const sc = clamp(bf.hd * 1.1, 0.7, 1.5);
    ruArc.matrix.scale(_zS.set(sc, sc, sc));
    ruArc.matrix.setPosition(
      _zp
        .copy(up)
        .multiplyScalar(Planete.rayonDuSol(up) - 0.02)
        .addScaledVector(fw, 0.12)
    );
    ruArc.matrixWorldNeedsUpdate = true;
    for (const m of ruArc.children) m.material.opacity = 0.5 * ak;
  }
  /* le murmure : plus on est près, plus on l'entend ; la chute couvre le reste */
  if (B && B.ruis && (ruisseaux.st = (ruisseaux.st || 0) - rdt) <= 0) {
    ruisseaux.st = 0.3;
    let d = 9,
      k = 1;
    for (let j = 0; j < ruisseaux.P.length; j += 5) {
      const x = ruisseaux.P[j].p.distanceTo(vc);
      if (x < d) {
        d = x;
        k = ruisseaux.P[j].r.k ?? 1;
      }
    }
    const z = clamp((27 - positionDeVue.d) / 13, 0, 1),
      on = enContemplation() && sndMode < 2 && !P ? confortDeVue.vn * (1 - ruisseaux.ice) * z : 0,
      t = sortieAudio.ctx.currentTime;
    B.ruis.g.gain.setTargetAtTime(on * 0.05 * clamp(1 - d / 0.3, 0, 1) * Math.min(1.8, 0.5 + 0.5 * k), t, 0.5);
    B.casc.g.gain.setTargetAtTime(on * 0.13 * clamp(1 - bd / 0.32, 0, 1) ** 2 * (bf ? Math.min(1.6, bf.r.k ?? 1) : 0), t, 0.5);
  }
}
function ruPOI(L) {
  if (!ruisseaux.on || relief.play) return;
  for (const f of ruisseaux.F) L.push({ k: 'cascade', p: f.p, d: 13, w: f.r.k > 1.5 ? 6 : 3.2 });
  for (const l of ruisseaux.L) L.push({ k: 'lac', p: l.c, d: 14, w: 2.6 });
  for (const j of ruisseaux.J) L.push({ k: 'joint', p: j.p, d: 14, w: 1.6 });
  for (const s of ruisseaux.S.slice(0, 3)) L.push({ k: 'source', p: s.p, d: 13, w: 1.2 });
  for (const r of ruisseaux.R) if (!r.dn && r.k > 1.7) L.push({ k: 'crue', p: r.P[r.P.length >> 1].p, d: 14, w: 5 });
}
function ruLook(L) {
  if (!ruisseaux.on || relief.play) return;
  const g = ruisseaux.ice > 0.6;
  for (const b of ruisseaux.B) if (b.tap) L.push({ k: 'feuille', p: b.p, t: ruSay(b) });
  for (const f of ruisseaux.F)
    L.push({
      k: 'cascade',
      p: f.p,
      t: g
        ? 'La cascade, figée dans son élan'
        : f.r.k > 1.8
          ? 'La cascade gronde, gonflée par la pluie'
          : f.r.k < 0.6
            ? 'La cascade n’est plus qu’un fil'
            : 'La cascade chante sans jamais reprendre son souffle'
    });
  for (const l of ruisseaux.L) L.push({ k: 'lac', p: l.c, t: g ? 'Le lac dort sous la glace' : 'Un petit lac, où le ciel vient se voir' });
  for (const s of ruisseaux.S) L.push({ k: 'source', p: s.p, t: g ? 'La source attend le printemps' : 'Une source. Tout commence là' });
}
