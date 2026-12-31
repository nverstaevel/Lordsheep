/* ================= La végétation vivante =================
   Trois boucles couplées. L'herbe pousse, les lapins la mangent, les renards mangent les lapins (Lotka et Volterra, mais bête par bête).
   Les pas usent le sol, et un sol usé attire les pas suivants : des sentiers se tracent tout seuls (Helbing, Keltsch et Molnár).
   L'écureuil enterre ses noisettes, en oublie, et la forêt avance ; les vieux arbres tombent et font de la lumière. */
class VegetationVivante {
  herbe = 0.0075;
  faim = 1.7;
  renards = 5;
  jeune = 0.0012;
  repas = 0.45;
  souris = 0.3;
  sentier = 0.06;
  oubli = 900;
  attrait = 1;
  foret = 118;

  courber(p, d) {
    _vgS.crossVectors(p, d);
    let L = 0,
      Rr = 0;
    for (const [f, w, k] of [
      [0.018, 0.012, 1],
      [0.034, 0.024, 0.8],
      [0.05, 0.042, 0.5]
    ]) {
      L += k * vgAt(_vgQ.copy(p).addScaledVector(d, f).addScaledVector(_vgS, w).normalize());
      Rr += k * vgAt(_vgQ.copy(p).addScaledVector(d, f).addScaledVector(_vgS, -w).normalize());
    }
    const a = clamp((L - Rr) * this.attrait, -0.6, 0.6);
    if (Math.abs(a) > 0.01) d.multiplyScalar(Math.cos(a)).addScaledVector(_vgS, Math.sin(a)).normalize();
  }
}
const vegetationVivante = new VegetationVivante();
const VGW = SUR_TELEPHONE ? 768 : 1024,
  VGH = VGW / 2,
  VGR = 0.0084;
const vgG = new Float32Array(VGW * VGH),
  vgB = new Uint8Array(VGW * VGH);
vgTex.image = { data: vgB, width: VGW, height: VGH };
vgTex.needsUpdate = true;
class VieDesPlantes {
  on = 0;
  row = 0;
  dT = 0;
  up = 0;
  nuts = [];
  pre = [];
  eau = [];
  hist = [];
  hT = 0;
  fallT = 60;
  chk = 3;
  high = 0;
  st = { sown: 0, eaten: 0, sprout: 0, browse: 0, fall: 0, born: 0, left: 0, meal: 0 };

  perdu(r, dt) {
    if (!this.on) return false;
    if (r.pp !== r.patch) {
      r.pp = r.patch;
      r.ppT = 0;
    }
    r.ppT += dt;
    const d = Sphere.distance(r.p, r.patch.p);
    if (d < 0.025 || !(r.done || r.ppT > 6 + d / 0.025)) return false;
    r.done = false;
    (r.no = r.no || []).push(r.patch);
    if (r.no.length > 8) r.no.shift();
    return true;
  }

  /* la berge */
  gue(p) {
    const ru = ruisseaux.gue(p);
    if (ru) return ru;
    const c = this.eau.filter(o => {
      const q = pointDeLaRive(o);
      return Sphere.distance(p, q) < 0.34 && vgDry(p, q);
    });
    if (c.length) {
      let b = null,
        bd = 9;
      for (const o of c) {
        const d = Sphere.distance(p, pointDeLaRive(o));
        if (d < bd) {
          bd = d;
          b = o;
        }
      }
      return b;
    }
    const o = betesDesPays.rive(p, 0.3);
    if (o && this.eau.length < 9) this.eau.push(o);
    return o;
  }

  /* la planète a déjà un passé : des marcheurs virtuels vont de l'eau aux prés, et le réseau se dessine par renforcement */
  cuire() {
    const R0 = [],
      seen = [];
    const C = [...betes.flock, ...contemplation.walkers]
      .map(e => e.p)
      .filter(p => !Planete.estPolaire(p) && !seen.some(q => q.dot(p) > Math.cos(0.16)) && seen.push(p));
    const free = q => Planete.altitude(q) > NIVEAU_DES_TERRES && libreDeTroncs(q);
    /* les troncs et les rochers proches d'un trajet, triés une fois : chaque pas n'interroge que ceux-là */
    const TRONC = Math.cos(0.017),
      ROC = Math.cos(0.02),
      surLeTrajet = (a, b) => {
        const c = a.clone().add(b).normalize(),
          k = Math.cos(Math.min(3.1, Math.acos(clamp(a.dot(b), -1, 1)) / 2 + 0.25)),
          L = [];
        for (const t of arbres) if (t.p.dot(c) > k) L.push(t.p, TRONC);
        for (const t of rochers) if (t.p.dot(c) > k) L.push(t.p, ROC);
        return { c, k: Math.cos(Math.min(3.1, Math.acos(clamp(k, -1, 1)) - 0.03)), L };
      };
    let zone = null;
    const libreDeTroncs = q => {
      if (!zone || q.dot(zone.c) < zone.k) return !arbres.some(t => t.p.dot(q) > TRONC) && !rochers.some(t => t.p.dot(q) > ROC);
      const L = zone.L;
      for (let i = 0; i < L.length; i += 2) if (L[i].dot(q) > L[i + 1]) return false;
      return true;
    };
    for (const c of C.slice(0, 9)) {
      const o = ruisseaux.gue(c) || betesDesPays.rive(c, 0.3),
        w = o && pointDeLaRive(o).clone(),
        ps = [];
      if (o && !this.eau.some(x => pointDeLaRive(x).dot(w) > Math.cos(0.06))) this.eau.push(o);
      for (let i = 0; i < 40 && ps.length < 3; i++) {
        const q = Sphere.chercherLieu(q => convientAuPaturage(q) && Planete.bruitDeForet(q) < 0.5, 60, c, 0.3);
        if (q && !ps.some(x => x.dot(q) > Math.cos(0.12)) && (!w || w.dot(q) < Math.cos(0.1)) && vgDry(c, q)) ps.push(q);
      }
      for (const q of ps) if (!this.pre.some(x => x.dot(q) > Math.cos(0.07))) this.pre.push(q);
      if (w) for (const q of ps) if (vgDry(w, q)) R0.push([w, q]);
      if (ps[1] && vgDry(ps[0], ps[1])) R0.push([ps[0], ps[1]]);
    }
    for (const o of R0) o.push(surLeTrajet(o[0], o[1]));
    for (let n = 0; n < 24; n++)
      for (const [a, b, z] of R0) {
        zone = z;
        const A = n % 2 ? a : b,
          B = n % 2 ? b : a,
          e = { p: Sphere.decaler(A, rnd(0, 0.02), rnd(0, TAU), new V3()), head: Sphere.capAuHasard(A) },
          tg = Sphere.decaler(B, rnd(0, 0.02), rnd(0, TAU), new V3()),
          s0 = Sphere.distance(A, B);
        for (let k = 0; k < 110; k++) {
          /* le relief et l'humeur font serpenter */ const w =
            0.055 *
            Math.sin(Math.min(1, Sphere.distance(e.p, tg) / s0) * Math.PI) *
            (Math.sin(e.p.x * 21 + e.p.y * 13) + Math.sin(e.p.z * 24 - e.p.y * 17));
          const via =
            Sphere.distance(e.p, tg) > 0.04 ? _vgV.copy(tg).addScaledVector(_vgS.crossVectors(e.p, tg).normalize(), w).normalize() : tg;
          if ((Animal.marcherVers(e, via, 0.0056, 1, free) && via === tg) || e.done) break;
          if (Planete.altitude(e.p) > NIVEAU_DES_TERRES)
            userLeSol(e.p, 0.055 * clamp(Math.min(Sphere.distance(e.p, A), Sphere.distance(e.p, B)) / 0.05 + 0.25, 0.25, 1));
        }
      }
    for (let i = 0; i < vgG.length; i++) vgB[i] = vgG[i] * 255;
    vgTex.needsUpdate = true;
    this.routes = R0.length;
  }

  arreter() {
    if (this) {
      this.on = 0;
      this.nuts = [];
    }
    vgG.fill(0);
    vgB.fill(0);
    vgTex.needsUpdate = true;
    if (vgNut) vgNut.count = vgMound.count = 0;
  }

  /* l'écureuil : enterrer à l'automne, retrouver l'hiver (pas tout) */
  ecureuils(s, dt) {
    if (s.nut === undefined || s.fresh !== s.st) {
      s.fresh = s.st;
      s.nut = 0;
      s.find = null;
      if (ecosysteme.si === 2 && this.nuts.length < 50 && Math.random() < 0.85) {
        const q = Sphere.autourDe(s.tree.p, 0.1, Planete.estLibrePourPousser, 14);
        if (q) {
          s.nut = 1;
          s.bury = q;
          s.nT = 16;
          s.dig = 0;
        }
      } else if (ecosysteme.si === 3 || (ecosysteme.si === 0 && ecosysteme.f < 0.15)) {
        const n = this.nuts.find(n => n.mem && !n.who && n.p.dot(s.p) > Math.cos(0.16));
        if (n) {
          n.who = s;
          s.find = n;
          s.nT = 20;
          s.dig = 0;
        }
      }
    }
    const tg = s.nut ? s.bury : s.find && s.find.p;
    if (!tg) return false;
    const end = () => {
      if (s.find) s.find.who = null;
      s.nut = 0;
      s.find = null;
      s.st = 'run';
      s.dig = 0;
    };
    if ((s.nT -= dt) <= 0 || Horloge.faitNuit(s.p)) {
      end();
      return true;
    }
    if (s.dig > 0) {
      s.moving = 0;
      if ((s.dig -= dt) <= 0) {
        if (s.nut) {
          this.nuts.push({ p: s.p.clone(), mem: Math.random() < 0.55, t: 0, w: rnd(20, 150) });
          this.st.sown++;
          contemplation.evenement('nut', s.p);
          Carnet.remarquer('nut', s.p);
        } else {
          this.nuts = this.nuts.filter(n => n !== s.find);
          this.st.eaten++;
          contemplation.evenement('nutfind', s.p);
        }
        end();
      }
      return true;
    }
    if (Animal.marcherVers(s, tg, 0.017, dt, q => Planete.altitude(q) > NIVEAU_DES_TERRES) || s.done) {
      s.done = false;
      s.dig = 2;
    }
    return true;
  }

  tomber() {
    const c = arbres.filter(
      t =>
        !t.dead &&
        !t.sap &&
        !(t.doy && Math.random() < 0.97) &&
        t.amt >= 2 &&
        !vieDesAbeilles.pris(t) &&
        !z7Big(t) &&
        !betes.squirrels.some(s => s.tree === t)
    );
    if (!c.length) return;
    let t = vieuxArbres.prochain(),
      b = -1;
    for (let i = 0; i < 6 && !(b < 0 && t); i++) {
      const x = pick(c),
        v = (x.age || 0) + rnd(0, 0.5);
      if (v > b) {
        b = v;
        t = x;
      }
    }
    this.st.fall++;
    vieuxArbres.coucher(t);
    if (t.p.dot(contemplation.vc) > Math.cos(0.7)) Sons.bruit('crac', t.p);
    contemplation.evenement('treefall', t.p);
    Carnet.remarquer('treefall', t.p);
  }

  /* où chasser : un renard qui a faim va vers les lapins, et son territoire glisse avec lui */
  roder(f) {
    if (!this.on) return null;
    if (f.leave)
      return Sphere.autourDe(f.p, 0.3, q => Planete.convientAuxCerfs(q) && q.dot(contemplation.vc) < f.p.dot(contemplation.vc), 20);
    if ((f.en ?? 1) > 0.85) return null;
    const faim = f.en < 0.5,
      loin = faim ? 3 : 0.7,
      lapin = Sphere.plusProche(lapins, f.p, loin, r => r.alive),
      mulot = faim && Sphere.plusProche(betesDesPays.voles, f.p, loin, v => v.st !== 'dead'),
      r = mulot && (!lapin || Sphere.distance(mulot.p, f.p) < Sphere.distance(lapin.p, f.p)) ? mulot : lapin;
    if (!r) return null;
    f.hc.lerp(r.p, faim ? 0.3 : 0.12).normalize();
    /* le ventre vide et rien autour : il change de territoire, par la terre ferme */
    if (faim && Sphere.distance(r.p, f.p) > 0.3) {
      const d = Sphere.distance(r.p, f.p);
      return (
        Sphere.autourDe(f.p, 0.3, q => Planete.convientAuxCerfs(q) && Sphere.distance(q, r.p) < d - 0.08, 20) ||
        Sphere.autourDe(f.p, 0.3, Planete.convientAuxCerfs, 12)
      );
    }
    const q = _zt.copy(r.p).sub(f.p),
      a = Sphere.distance(r.p, f.p);
    return a < 0.06
      ? null
      : f.p
          .clone()
          .addScaledVector(q, Math.min(1, (f.en < 0.5 ? 0.24 : 0.13) / a))
          .normalize();
  }

  dessiner() {
    let i = 0,
      m = 0;
    const cv = Math.cos(0.6);
    if (this.on) {
      for (const s of betes.squirrels)
        if (s.nut && s.st === 'ground' && s.vp && i < 10 && s.p.dot(contemplation.vc) > cv) {
          Dessin.repereEn(
            _v5b.copy(s.vp).addScaledVector(s.head, 0.0095).normalize(),
            s.head,
            Planete.rayonDuSol(s.vp) + (s.dig > 0 ? 0.008 : 0.075),
            1.5
          );
          vgNut.setMatrixAt(i++, _zM);
        }
      for (const n of this.nuts)
        if (m < 60 && n.p.dot(contemplation.vc) > cv) {
          n.h = n.h || Sphere.capAuHasard(n.p);
          Dessin.repereEn(n.p, Dessin.tourDeFace(n.p, n.h), Planete.rayonDuSol(n.p), 1.25);
          vgMound.setMatrixAt(m++, _zM);
        }
    }
    vgNut.count = i;
    vgMound.count = m;
    vgNut.instanceMatrix.needsUpdate = vgMound.instanceMatrix.needsUpdate = true;
  }

  carte() {
    const D = this.hist,
      n = D.length;
    if (n < 6) return '<p class="czsmall">Le relevé de l’herbe, des lapins et des renards commence. Reviens dans une minute.</p>';
    const W = (this.cw = innerWidth < 600 ? 340 : 700),
      x0 = 74,
      w = W - x0 - 40,
      hh = 34,
      gap = 12,
      X = i => x0 + (i / (n - 1)) * w;
    let o = '';
    [
      ['Herbe', 0, '#008300', '%'],
      ['Lapins', 1, '#2a78d6', ''],
      ['Renards', 2, '#c2502a', '']
    ].forEach(([nm, c, col, u], j) => {
      const y0 = 6 + j * (hh + gap),
        mx = c === 0 ? 100 : c === 2 ? vegetationVivante.renards : Math.max(10, ...D.map(d => d[c])),
        Y = v => y0 + hh - (v / mx) * hh,
        P = D.map((d, i) => X(i).toFixed(1) + ',' + Y(d[c]).toFixed(1));
      o += `<line x1="${x0}" x2="${x0 + w}" y1="${y0 + hh}" y2="${y0 + hh}" stroke="#dde4ea"/><polygon points="${x0},${y0 + hh} ${P.join(' ')} ${x0 + w},${y0 + hh}" fill="${col}" opacity=".1"/><polyline points="${P.join(' ')}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round"/><circle cx="${x0 + w}" cy="${Y(D[n - 1][c])}" r="4" fill="${col}" stroke="#fff" stroke-width="2"/><text x="0" y="${y0 + hh / 2 + 5}">${nm}</text><text x="${x0 + w + 9}" y="${Y(D[n - 1][c]) + 4}">${D[n - 1][c]}${u}</text>`;
    });
    const by = 6 + 3 * (hh + gap);
    let a = 0;
    for (let i = 1; i <= n; i++)
      if (i === n || D[i][3] !== D[a][3]) {
        if (a) o += `<line x1="${X(a)}" x2="${X(a)}" y1="4" y2="${by}" stroke="#dde4ea"/>`;
        const sw = X(Math.min(i, n - 1)) - X(a);
        if (sw > 27)
          o += `<text class="s" x="${(X(a) + X(Math.min(i, n - 1))) / 2}" y="${by + 10}" text-anchor="middle">${sw > 62 ? VGS[D[a][3]] : ['pri.', 'été', 'aut.', 'hiv.'][D[a][3]]}</text>`;
        a = i;
      }
    const alt = `Herbe ${D[n - 1][0]} %, ${D[n - 1][1]} lapins, ${D[n - 1][2]} renards. Au plus haut : ${Math.max(...D.map(d => d[1]))} lapins ; au plus bas : ${Math.min(...D.map(d => d[1]))}.`;
    return `<h4 class="bkh">Relevé des vagues</h4><p class="czsmall" id="vgT">Quand l’herbe est haute, les lapins montent. Les renards suivent, avec un temps de retard.</p><svg id="vgC" viewBox="0 0 ${W} ${by + 16}" role="img" aria-label="${alt}">${o}<line id="vgX" y1="4" y2="${by}" stroke="#66707c" visibility="hidden"/></svg>`;
  }

  survoler() {
    const c = $('vgC');
    if (!c) return;
    const D = this.hist.slice(),
      n = D.length,
      t0 = $('vgT').textContent;
    c.onpointermove = c.onpointerdown = e => {
      const b = c.getBoundingClientRect(),
        x = ((e.clientX - b.left) / b.width) * this.cw,
        i = clamp(Math.round(((x - 74) / (this.cw - 114)) * (n - 1)), 0, n - 1),
        d = D[i],
        X = 74 + (i / (n - 1)) * (this.cw - 114),
        l = $('vgX');
      l.setAttribute('x1', X);
      l.setAttribute('x2', X);
      l.setAttribute('visibility', 'visible');
      $('vgT').textContent = `${VGS[d[3]][0].toUpperCase() + VGS[d[3]].slice(1)} : herbe ${d[0]} %, ${d[1]} lapins, ${d[2]} renards.`;
    };
    c.onpointerleave = () => {
      $('vgX').setAttribute('visibility', 'hidden');
      $('vgT').textContent = t0;
    };
  }
}
var vieDesPlantes = new VieDesPlantes();
const vgNut = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.016, 7, 6), '#a8642c', Forme.place(0, 0.012, 0, 1, 1.15, 1)],
      [Forme.sphere(0.0135, 7, 5), '#6b4020', Forme.place(0, 0.024, 0, 1.15, 0.55, 1.15)]
    ]),
    10,
    0.003
  ),
  vgMound = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.03, 8, 5), '#7a5836', Forme.place(0, 0.002, 0, 1, 0.42, 1)],
      [Forme.sphere(0.012, 6, 4), '#94703f', Forme.place(0.018, 0.004, 0.012, 1, 0.6, 1)]
    ]),
    60,
    0.003
  );
const vgI = p => {
  const x = Math.floor((Math.atan2(p.z, p.x) / TAU + 0.5) * VGW),
    y = Math.floor((Math.asin(clamp(p.y, -1, 1)) / Math.PI + 0.5) * VGH);
  return Math.min(VGH - 1, y) * VGW + (x % VGW);
};

/* les lieux connus : les mêmes gués et les mêmes prés, d'une bête à l'autre (sans habitudes, pas de sentiers) */
const vgDry = (a, b) => {
  for (let i = 1; i < 6; i++)
    if (
      Planete.altitude(
        _vgQ
          .copy(a)
          .lerp(b, i / 6)
          .normalize()
      ) < NIVEAU_DES_TERRES
    )
      return false;
  return true;
};
function vgPlace(L, p, r0, r1, make, max) {
  const c = L.filter(q => {
    const d = Sphere.distance(p, q);
    return d > r0 && d < r1 && vgDry(p, q);
  });
  if (c.length) return pick(c).clone();
  const q = make();
  if (q && L.length < max && !L.some(o => o.dot(q) > Math.cos(0.08))) L.push(q.clone());
  return q;
}
const pointDeLaRive = o => (o.isVector3 ? o : o.g || o.p);
const vgAt = p => vgG[vgI(p)];

function departDeLaVegetation() {
  vgG.fill(0);
  vgB.fill(0);
  vgTex.needsUpdate = true;
  Object.assign(vieDesPlantes, { on: 1, nuts: [], pre: [], eau: [], hist: [], hT: 0, fallT: rnd(50, 90), high: 0 });
  for (const k in vieDesPlantes.st) vieDesPlantes.st[k] = 0;
  for (const t of arbres) t.age = rnd(0, 1);
  for (const g of herbes) g.amount = Math.max(g.amount, rnd(0.55, 1));
  for (const f of betes.foxes) f.en = rnd(0.6, 0.85);
  vieDesPlantes.cuire();
}

/* un pas : le sol se tasse un peu */
function userLeSol(p, k) {
  if (Math.abs(p.y) > 0.95 || Planete.altitude(p) < NIVEAU_DES_TERRES) return;
  const cy = Math.sqrt(1 - p.y * p.y),
    fx = (Math.atan2(p.z, p.x) / TAU + 0.5) * VGW,
    fy = (Math.asin(p.y) / Math.PI + 0.5) * VGH,
    ty = Math.PI / VGH,
    tx = (TAU / VGW) * cy,
    ry = Math.ceil((VGR * 1.6) / ty),
    rx = Math.ceil((VGR * 1.6) / tx);
  for (let y = Math.max(0, Math.floor(fy) - ry); y <= Math.min(VGH - 1, Math.floor(fy) + ry); y++)
    for (let x = Math.floor(fx) - rx; x <= Math.floor(fx) + rx; x++) {
      const a = (x + 0.5 - fx) * tx,
        b = (y + 0.5 - fy) * ty,
        w = Math.exp(-(a * a + b * b) / (VGR * VGR));
      if (w < 0.06) continue;
      const i = y * VGW + ((x + VGW) % VGW);
      vgG[i] += k * w * (1 - vgG[i]);
    }
}
/* le marcheur penche vers le sol le plus usé, un peu devant lui, à gauche ou à droite */
const _vgV = new V3(),
  _vgS = new V3(),
  _vgQ = new V3();

function vieDeLaVegetation(dt) {
  if (!vieDesPlantes.on) return;
  /* les sentiers */
  if ((vieDesPlantes.dT -= dt) <= 0) {
    vieDesPlantes.dT = 0.4;
    const go = (L, k) => {
      for (const e of L) {
        /* piétiner sur place ne trace rien : seuls comptent les trajets */ if (!e.v0) {
          e.v0 = e.p.clone();
          e.vT = 0;
        }
        if ((e.vT += 0.4) > 4) {
          e.go5 = Sphere.distance(e.v0, e.p) > 0.022;
          e.v0.copy(e.p);
          e.vT = 0;
        }
        if (e.moving && e.go5 && !e.sub) userLeSol(e.p, vegetationVivante.sentier * k);
      }
    };
    go(betes.flock, 1);
    go(contemplation.walkers, 1.1);
    go(betes.foxes, 1);
    go(betes.wolves, 0.9);
    go(betes.bears, 1.8);
    go(betesDesPays.boars, 1.4);
    go(lapins, 0.35);
    go(betes.hogs, 0.5);
    const n = VGH / 32,
      y0 = vieDesPlantes.row * n,
      k = Math.exp((-0.4 * 32) / vegetationVivante.oubli);
    for (let i = y0 * VGW; i < (y0 + n) * VGW; i++) {
      const v = vgG[i];
      if (v > 0) {
        vgG[i] = v < 0.004 ? 0 : v * k;
        vgB[i] = v * 255;
      } else if (vgB[i]) vgB[i] = 0;
    }
    vieDesPlantes.row = (vieDesPlantes.row + 1) % 32;
    if (++vieDesPlantes.up % 8 === 0) vgTex.needsUpdate = true;
  }
  if ((vieDesPlantes.chk -= dt) <= 0) {
    vieDesPlantes.chk = 3;
    for (const g of herbes) if (vgAt(g.p) > 0.5) g.amount = Math.max(0.12, g.amount - 0.06);
    for (const f of reveries.fl) if (f.b > 0.1 && vgAt(f.p) > 0.55) f.b *= 0.7;
    const e = [...betes.flock, ...contemplation.walkers, ...betes.foxes].find(
      e => e.moving && e.p.dot(contemplation.vc) > Math.cos(0.3) && vgAt(e.p) > 0.45
    );
    if (e) {
      if (Math.random() < 0.1) contemplation.evenement('trail', e.p);
      Carnet.remarquer('trail', e.p);
    }
    const nl = lapins.length;
    if (nl >= 30 && vieDesPlantes.high < 1) {
      vieDesPlantes.high = 1;
      contemplation.evenement('flux', lapins[0].p);
      Carnet.remarquer('flux', contemplation.vc);
    }
    if (nl <= 10 && vieDesPlantes.high > 0) {
      vieDesPlantes.high = 0;
      contemplation.evenement('reflux', contemplation.vc);
      Carnet.remarquer('reflux', contemplation.vc);
    }
  }
  /* les noisettes oubliées */
  if (ecosysteme.si === 0 && ecosysteme.f > 0.12)
    for (const n of vieDesPlantes.nuts) {
      n.t += dt;
      if (n.t < n.w || n.who) continue;
      n.gone = 1;
      if (arbres.length < MAXT && Planete.estLibrePourPousser(n.p)) {
        ajouterRessource(arbres, MAXT, n.p.clone(), 0.08);
        const t = arbres[arbres.length - 1];
        t.sap = true;
        t.nut = 1;
        t.age = 0;
        vieDesPlantes.st.sprout++;
        contemplation.evenement('sprout', n.p);
        Carnet.remarquer('sprout', n.p);
      }
    }
  if (vieDesPlantes.nuts.some(n => n.gone)) vieDesPlantes.nuts = vieDesPlantes.nuts.filter(n => !n.gone);
  /* les jeunes pousses et ceux qui les croquent */
  for (const t of arbres) {
    t.age = (t.age || 0) + dt / 2600;
    if (!t.sap || t.amt > 0.75) continue;
    t.bT = (t.bT || rnd(0, 1)) - dt;
    if (t.bT > 0) continue;
    t.bT = 1;
    const e =
      Sphere.plusProcheParmi(lapins, t.p, 0.022) ||
      Sphere.plusProcheParmi(betes.flock, t.p, 0.03) ||
      Sphere.plusProcheParmi(
        contemplation.walkers.filter(w => w.kind === 'deer'),
        t.p,
        0.032
      );
    if (e && !e.moving && Math.random() < (e.kind === 'deer' ? (lkPeur(t.p) ? 0.01 : 0.3) : 0.07)) {
      t.dead = true;
      vieDesPlantes.st.browse++;
      lancerGerbe(0, t.p, ['#6cc24a', '#9be07a'], 5, 0.3, 0.6, 0.6, 0.04, 2);
      contemplation.evenement('browse', t.p);
      Carnet.remarquer('browse', t.p);
    }
  }
  if (arbres.some(t => t.dead)) arbres = arbres.filter(t => !t.dead);
  if ((vieDesPlantes.fallT -= dt * (orages.ev ? 2.5 : 1)) <= 0) {
    vieDesPlantes.fallT = rnd(90, 150);
    if (arbres.length > vegetationVivante.foret) vieDesPlantes.tomber();
  }
  /* les renards : la faim, les petits, le départ */
  const F = betes.foxes;
  for (const f of F) {
    f.en = clamp((f.en ?? 0.7) - dt * vegetationVivante.jeune * (f.st === 'sleep' ? 0.55 : 1), 0, 1);
    if (f.sc < 1.35) f.sc = Math.min(1.35, f.sc + dt * 0.0032);
    if (f.en <= 0 && !f.leave && F.filter(x => !x.leave).length > 2) f.leave = 1;
    else if (f.en <= 0) f.en = 0.08;
    if (f.leave && f.p.dot(contemplation.vc) < Math.cos(0.75)) {
      f.dead = 1;
      vieDesPlantes.st.left++;
    }
    if (
      f.sc >= 1.35 &&
      !f.leave &&
      F.length < vegetationVivante.renards &&
      ((f.en > 0.68 && ecosysteme.si < 3 && lapins.length > 13) ||
        /* une portée au printemps, chaque année, même maigre */
        (ecosysteme.si === 0 && f.portee !== ecosysteme.year && f.en > 0.2 && lapins.length > 4)) &&
      Math.random() < dt / 30
    ) {
      f.portee = ecosysteme.year;
      const q = Sphere.autourDe(f.p, 0.03, Planete.convientAuxCerfs, 12);
      if (q) {
        F.push(
          new Renard({
            p: q,
            head: Sphere.capAuHasard(q),
            hc: f.hc.clone(),
            st: 'sit',
            t: 3,
            sc: 0.72,
            ph: rnd(0, 9),
            jump: 0,
            en: 0.6,
            cd: 20,
            mom: f,
            app: 0
          })
        );
        f.en -= 0.3;
        if (F.length < vegetationVivante.renards + 1 && Math.random() < 0.7) {
          const q2 = Sphere.autourDe(q, 0.02, Planete.convientAuxCerfs, 12);
          if (q2)
            F.push(
              new Renard({
                p: q2,
                head: Sphere.capAuHasard(q2),
                hc: f.hc.clone(),
                st: 'sit',
                t: 4,
                sc: 0.7,
                ph: rnd(0, 9),
                jump: 0,
                en: 0.6,
                cd: 22,
                mom: f,
                app: 0
              })
            );
        }
        vieDesPlantes.st.born++;
        contemplation.evenement('kit', q);
        Carnet.remarquer('kit', q);
      }
    }
  }
  if (F.some(f => f.dead)) betes.foxes = F.filter(f => !f.dead);
  if (!betes.foxes.length && Math.random() < dt / 60) {
    const c = Sphere.chercherLieu(q => Planete.convientAuxCerfs(q) && q.dot(contemplation.vc) < Math.cos(0.8));
    if (c)
      betes.foxes.push(
        new Renard({ p: c, head: Sphere.capAuHasard(c), hc: c.clone(), st: 'walk', t: 0, sc: TAILLES.fox, ph: 0, jump: 0, en: 0.7 })
      );
  }
  /* le relevé du naturaliste */
  if ((vieDesPlantes.hT -= dt) <= 0) {
    vieDesPlantes.hT = 12;
    let h = 0;
    for (const g of herbes) h += g.amount;
    vieDesPlantes.hist.push([Math.round((h / GNAT) * 100), lapins.length, betes.foxes.length, ecosysteme.si]);
    if (vieDesPlantes.hist.length > 150) vieDesPlantes.hist.shift();
  }
}

/* trois bandes, trois échelles : on lit les vagues et leur retard */
const VGS = ['printemps', 'été', 'automne', 'hiver'];
