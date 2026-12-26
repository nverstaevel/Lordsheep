/* ================= v109 : le ciel et les climats =================
   Chaque planète a son vent dominant. Il se charge d'eau sur la mer, la laisse sur le versant qui monte et redescend sec de l'autre côté.
   Ce vent-là est choisi pour que la carte ait un sens : la jungle du côté humide, le désert à l'abri de la pluie. Tout en découle : l'herbe, les fougères, la brume des creux, les nuages accrochés aux sommets. */
const KLN = SUR_TELEPHONE ? { v: 16, b: 4, c: 3 } : { v: 44, b: 6, c: 6 },
  KLW = 112,
  KLH = 56,
  KLV = () => ({ on: 0, st: {}, ax: null, V: [], C: [], O: [], vt: 0, br: 0, md: 0, fo: 0 });
class CielDesClimats extends Systeme {
  constructor() {
    super('KL');
    Object.assign(this, KLV());
  }

  recommencer() {
    if (!this.on) {
      for (const m of klAll) m.count = 0;
      klCap.visible = false;
      return;
    }
    for (const m of klAll) m.count = 0;
    orages.ax.copy(this.ax);
    orages.axT.copy(this.ax);
    klPenche();
    const P = [];
    for (let i = 0; i < 2600; i++) {
      const q = Sphere.lieuAuHasard(),
        h = Planete.altitude(q);
      if (h < 0.006 || h > 0.12 || Math.abs(q.y) > 0.86 || Planete.estDesert(q) || Planete.pente(q) > 0.55) continue;
      const w = this.eau(q),
        c = klCreux(q, h) + (Planete.estMouille(q, 0.035) ? 0.014 : 0) + (w - 0.45) * 0.035;
      if (c > 0.012) P.push([c, q]);
    }
    P.sort((a, b) => b[0] - a[0]);
    for (const [c, q] of P) {
      if (this.V.length >= KLN.v) break;
      if (this.V.every(v => Sphere.distance(v.p, q) > 0.066))
        this.V.push({
          p: q,
          c: clamp(c / 0.03, 0.45, 1),
          k: 0,
          ph: rnd(0, 9),
          B: Array.from({ length: KLN.b }, (_, i) => ({
            a: i * 2.4 + rnd(0, 1),
            r: i ? rnd(0.018, 0.055) : 0,
            s: rnd(0.85, 1.4),
            y: rnd(0.12, 0.34),
            ph: rnd(0, 9)
          }))
        });
    }
    this.C = relief.on
      ? relief.L.filter(m => m.top)
          .slice(0, 3)
          .map(m => ({ p: m.top.clone(), h: Planete.altitude(m.top), k: 0, w: this.eau(m.top) }))
      : [];
    if (this.C[0]) {
      const T0 = this.C[0];
      this.O = Array.from({ length: KLN.c }, (_, i) => ({ ...ozOis(T0.p, 1), i, th: i * 2.1, tm: 0, pl: 0 }));
    }
    klS0.copy(directionDuSoleil);
  }

  vivre(dt) {
    if (!this.on || relief.play) return;
    /* le vent dominant : il hésite un peu, il revient toujours */ if ((orages.axC > 0 && !this.ok) || orages.axT.dot(this.ax) < 0.9) {
      this.ok = 1;
      orages.axT.copy(this.ax).addScaledVector(Sphere.lieuAuHasard(), 0.28).normalize();
    }
    for (const c of clouds) {
      c.ax.lerp(orages.ax, Math.min(1, dt * 0.05)).normalize();
    }
    if ((this.vt -= dt) <= 0) {
      const D = 0.5 - this.vt;
      this.vt = 0.5;
      let mx = 0;
      const sa = [0.8, 0.4, 1, 0.62][ecosysteme.si],
        v = clamp(1.25 - orages.s * 0.45, 0.25, 1);
      for (const V of this.V) {
        const s = V.p.dot(directionDuSoleil),
          mo = s > V.p.dot(klS0) + 1e-6,
          a = mo ? clamp((s + 0.34) / 0.22, 0, 1) * clamp((0.42 - s) / 0.22, 0, 1) : 0.22 * clamp((0.05 - s) / 0.2, 0, 1),
          pl = averses.some(c => c.p.dot(V.p) > 0.975) ? 0.55 : 0,
          t = Math.max(a * sa * v, pl) * V.c;
        V.k += clamp(t - V.k, -0.05 * D, 0.075 * D);
        if (V.k > 0.5) mx++;
      }
      klS0.copy(directionDuSoleil);
      if (mx > 1) {
        const V = this.V.filter(V => V.k > 0.5 && Sphere.distance(V.p, contemplation.vc) < 0.3);
        if (V.length > 1 && this.br <= 0) {
          this.br = 80;
          this.noter(positionDeVue.d > 15 ? 'merdenuages' : 'brumevallee', V[0].p);
        }
      }
      this.br -= D;
      this.fo -= D;
      for (const C of this.C) {
        const o = averses.some(c => c.p.dot(C.p) > 0.985),
          t = o || (ecosysteme.snow > 0.9 && C.w < 0.3) ? 0 : clamp((orages.s - 0.5) * 2.4, 0, 1) * clamp(C.w * 2, 0.35, 1),
          k0 = C.k;
        C.k += clamp(t - C.k, -0.05 * D, 0.05 * D);
        if (k0 < 0.55 && C.k >= 0.55) this.noter('nuagechapeau', C.p);
        if (orages.s > 0.95 && this.fo <= 0 && Sphere.distance(C.p, contemplation.vc) < 0.5) {
          this.fo = 140;
          this.noter('foehn', Sphere.decalerVers(C.p, this.venter(C.p, _kl1), 0.14));
        }
      }
      if (positionDeVue.d < 19) {
        const w = this.eau(contemplation.vc);
        if (Planete.altitude(contemplation.vc) > 0.03) {
          if (w > 0.62) Carnet.inscrire('versanthumide');
          else if (w < 0.3) Carnet.inscrire('versantsec');
        }
        if (this.O[0] && this.C[0].p.dot(contemplation.vc) > 0.985) {
          Carnet.inscrire('choucas');
          if (Math.random() < 0.05) Sons.bruit('choucas', this.O[0].p);
        }
      }
    }
    /* les choucas : face au vent, ils ne bougent plus ; d'un coup d'aile ils se laissent emporter, puis remontent */
    const T0 = this.C[0];
    if (T0 && this.O.length) {
      const nu = Horloge.soleil(T0.p) < -0.05 || (ecosysteme.snow > 0.5 && orages.entrer(T0.p, 'blizzard'));
      this.venter(T0.p, _kl1);
      for (const o of this.O) {
        o.tm -= dt;
        if (o.tm <= 0) {
          o.pl = !o.pl && Math.random() < 0.55 ? 1 : 0;
          o.tm = o.pl ? rnd(1.6, 2.6) : rnd(4, 9);
          if (o.pl && Math.random() < 0.05) this.noter('choucasjeu', o.p);
        }
        o.th += dt * (o.pl ? 0.9 : 0.16);
        const r = 0.028 + 0.012 * Math.sin(o.th * 0.7 + o.i),
          x = nu ? 0 : (o.pl ? 0.034 : -0.012) + 0.014 * Math.sin(o.th + o.i * 2),
          y = nu ? 0.012 * (o.i - KLN.c / 2) : r * Math.cos(o.th * 0.8 + o.i * 1.7);
        _kl2.crossVectors(T0.p, _kl1);
        _kl3.copy(T0.p).addScaledVector(_kl1, x).addScaledVector(_kl2, y).normalize();
        const p0 = _kl2.copy(o.p);
        o.p.lerp(_kl3, Math.min(1, dt * (o.pl ? 1.6 : 0.7))).normalize();
        const yt = nu ? 0.02 : 0.42 + 0.22 * Math.sin(o.th * 1.3 + o.i) + (o.pl ? -0.12 : 0.12);
        o.y += (yt - o.y) * Math.min(1, dt * 1.1);
        o.nu = nu && o.y < 0.06;
        if (o.pl) {
          p0.sub(o.p).negate();
          if (p0.lengthSq() > 1e-10) Animal.prendreLeCap(o, p0.normalize(), dt * 4);
        } else Animal.prendreLeCap(o, _kl3.copy(_kl1).negate(), dt * 3);
      }
    }
  }

  dessiner(rdt, now) {
    for (const m of klAll) m.count = 0;
    if (!this.on || relief.play) {
      klCap.visible = false;
      return;
    }
    const d = positionDeVue.d,
      cx = _kl1.setFromMatrixColumn(camera.matrixWorld, 0),
      cz = _kl2.setFromMatrixColumn(camera.matrixWorld, 2).clone(),
      fx = performances.lowFx ? 3 : KLN.b;
    for (const V of this.V) {
      if (V.k < 0.03 || V.p.dot(contemplation.vc) < 0.5) continue;
      const s = V.p.dot(directionDuSoleil),
        lum = clamp(0.85 + (s + 0.02) * 4, 0.42, 1.45),
        ro = clamp(1 - Math.abs(s - 0.06) / 0.22, 0, 1);
      _klK.setRGB((0.86 + 0.14 * ro) * lum, (0.92 - 0.02 * ro) * lum, (1.04 - 0.1 * ro) * lum);
      for (let i = 0; i < fx; i++) {
        const b = V.B[i];
        Sphere.decaler(V.p, b.r + 0.006 * Math.sin(now * 0.12 + b.ph), b.a + 0.05 * Math.sin(now * 0.07 + b.ph), _kl3);
        const g = Planete.rayonDuSol(_kl3),
          y = Math.max(g, R) + b.y + 0.02 * Math.sin(now * 0.25 + b.ph),
          S = b.s * (0.7 + 0.5 * V.k),
          pr = clamp((_zp.copy(_kl3).multiplyScalar(y).distanceTo(camera.position) - 0.9) / 1.6, 0, 1);
        if (pr < 0.02) continue;
        /* face au regard, mais debout sur la planète */ _zy.copy(_kl3);
        _zz
          .copy(cz)
          .addScaledVector(_zy, -cz.dot(_zy) * 0.55)
          .normalize();
        _zx.crossVectors(_zy, _zz).normalize();
        _zy.crossVectors(_zz, _zx);
        _klA.makeBasis(_zx, _zy, _zz).scale(_zS.set(S * 2.15 * Math.sqrt(V.k * pr), S * 1.35 * Math.sqrt(V.k * pr), 1));
        _klA.setPosition(_kl3.x * y, _kl3.y * y, _kl3.z * y);
        Dessin.ajouter(klBru, _klA, _klK);
      }
    }
    let vis = 0,
      op = 1;
    this.C.forEach((C, i) => {
      const g = klCap.children[i],
        k = C.k,
        y = R * (1 + C.h) + 0.05 + 0.03 * Math.sin(now * 0.3 + i);
      g.visible = k > 0.04 && C.p.dot(contemplation.vc) > 0.2;
      if (!g.visible) return;
      vis = 1;
      this.venter(C.p, _kl3);
      Dessin.repereEn(C.p, _kl3, y, 0.55 + 0.5 * k);
      _zM.scale(_zS.set(1, Math.min(1, k * 1.5), 1 + 0.06 * Math.sin(now * 0.21 + i)));
      g.matrix.copy(_zM);
      g.matrixWorldNeedsUpdate = true;
      op = Math.min(op, clamp((_zp.copy(C.p).multiplyScalar(y).distanceTo(camera.position) - 1.4) / 3, 0.12, 1) * Math.min(1, k * 2));
    });
    klCap.visible = !!vis;
    klCm.opacity = 0.9 * op;
    klCi.opacity = op;
    if (d < 23 && this.C[0])
      for (const o of this.O)
        if (o.p.dot(contemplation.vc) > 0.6) {
          const v = !o.nu;
          Dessin.repereEn(
            o.p,
            o.h,
            gfHaut(o, o.y),
            1.7,
            v ? (o.pl ? 0.5 : -0.12) : 0,
            v ? 0.35 * Math.sin(now * (o.pl ? 3 : 1.1) + o.ph) : 0
          );
          _klA.copy(_zM);
          Dessin.ajouter(klCho, _klA);
          hbVole(
            _klA,
            o.pl ? -0.35 : 0.12 + 0.16 * Math.max(0, Math.sin(now * 0.7 + o.ph)) * Math.sin(now * 13 + o.ph),
            !v,
            '#1d1d26',
            1.15
          );
        }
    for (const m of klAll) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }

  raconter(L) {
    if (!this.on || relief.play) return;
    for (const V of this.V)
      if (V.k > 0.35 && Sphere.distance(V.p, contemplation.vc) < 0.2)
        L.push({
          k: 'brumevallee',
          p: V.p,
          o: V,
          t:
            positionDeVue.d > 15
              ? 'La brume a rempli les creux. On ne voit plus que les hauteurs'
              : 'La brume dort encore dans la vallée. Le soleil la réveillera'
        });
    for (const C of this.C)
      if (C.k > 0.4)
        L.push({
          k: 'nuagechapeau',
          p: Sphere.decaler(C.p, 0.012, 1, new V3()),
          o: C,
          t: 'Le vent traverse la montagne. Le nuage, lui, reste accroché'
        });
    if (positionDeVue.d < 24)
      for (const o of this.O)
        L.push({
          k: 'choucas',
          p: o.p,
          o,
          t: o.nu
            ? 'Les choucas dorment dans la falaise'
            : o.pl
              ? 'Le choucas se laisse tomber dans le vent, pour rien, pour rire'
              : 'Le choucas tient face au vent sans un battement d’aile'
        });
    if (positionDeVue.d < 19 && lisieres.on)
      for (const o of lisieres.V)
        if (o.dr && o.p.dot(contemplation.vc) > 0.985)
          L.push({ k: 'arbredrapeau', p: o.p, o, t: 'Il a poussé dans le vent. Il en montre encore la direction' });
  }

  toucher(p) {
    if (this.C[0] && Sphere.distance(this.C[0].p, p) < 0.06)
      for (const o of this.O) {
        o.pl = 1;
        o.tm = 2;
      }
  }

  signaler(L) {
    if (!this.on || relief.play) return;
    const V = this.V.filter(V => V.k > 0.5).sort((a, b) => b.p.dot(contemplation.vc) - a.p.dot(contemplation.vc))[0];
    if (V) L.push({ k: 'brumevallee', p: V.p, d: 16.5, w: 16 });
    const C = this.C[0];
    if (C) L.push({ k: C.k > 0.5 ? 'nuagechapeau' : 'choucas', p: C.p, d: 16, w: C.k > 0.5 ? 14 : 5 });
  }

  noter(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }

  calculer() {
    Object.assign(this, KLV());
    const J = jungle.on && jungle.c,
      D = biomes.des && biomes.des.p;
    let b = null,
      bs = -99;
    for (let i = 0; i < 72; i++) {
      const y = 1 - (2 * (i + 0.5)) / 72,
        r = Math.sqrt(1 - y * y),
        ax = new V3(Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r);
      let s = 0.35 * Math.abs(y);
      if (J) s += klPoint(J, ax) * 1.4;
      if (D) s -= klPoint(D, ax) * 1.6;
      if (bushAustralien.on && bushAustralien.c) s -= klPoint(bushAustralien.c, ax) * 0.7;
      if (mangrove.on && mangrove.c) s += klPoint(mangrove.c, ax) * 0.3;
      if (s > bs) {
        bs = s;
        b = ax;
      }
    }
    this.ax = b;
    for (let y = 0; y < KLH; y++)
      for (let x = 0; x < KLW; x++) {
        const la = ((y + 0.5) / KLH - 0.5) * Math.PI,
          lo = ((x + 0.5) / KLW - 0.5) * TAU,
          c = Math.cos(la);
        klG[y * KLW + x] = klPoint(_kl3.set(Math.cos(lo) * c, Math.sin(la), Math.sin(lo) * c), b);
      }
    this.on = 1;
  }

  eau(q) {
    return this.on ? klHu(q.x, q.y, q.z) : 0.5;
  }

  venter(p, o) {
    return o.crossVectors(this.ax, p).normalize();
  }

  sol(x, y, z, h, tc) {
    if (!this.on || h < 0.012) return;
    const w = klHu(x, y, z) + 0.05 * noise(x * 11, y * 11 + 5, z * 11),
      g = clamp((h - 0.012) / 0.02, 0, 1);
    if (w > 0.5) tc.lerp(_klHu, clamp((w - 0.5) * 1.7, 0, 0.5) * g);
    else tc.lerp(_klSe, clamp((0.42 - w) * 1.9, 0, 0.55) * g);
  }

  partir(q, W) {
    if (!this.on) return;
    const w = this.eau(q),
      a = clamp((w - 0.5) * 3, 0, 0.8),
      b = clamp((0.4 - w) * 3.4, 0, 0.8),
      r = (W.prairie || 0) + 0.5 * (W.pied || 0);
    W.humide = r * a;
    W.sec = r * b;
    W.prairie *= 1 - a - b;
    W.pied *= 1 - 0.5 * (a + b);
  }
}
var cielDesClimats = new CielDesClimats();
const klG = new Float32Array(KLW * KLH),
  klS0 = new V3();
const _kl1 = new V3(),
  _kl2 = new V3(),
  _kl3 = new V3(),
  _klA = new THREE.Matrix4(),
  _klK = new THREE.Color();
/* on remonte le vent, puis on redescend avec lui en comptant l'eau : 0 = très sec, 1 = trempé */
function klPoint(q, ax) {
  const N0 = 13,
    a = 0.062;
  let hu = 0.5,
    h0 = 0,
    pl = 0;
  for (let i = N0; i >= 0; i--) {
    _kl1.copy(q).applyAxisAngle(ax, -a * i);
    const h = Math.max(-0.02, Planete.altitude(_kl1));
    if (h < 0) {
      hu += (1 - hu) * 0.24;
      pl *= 0.5;
    } else {
      const m = Math.max(0, h - Math.max(0, h0)),
        p = Math.min(hu, 0.025 + m * 5.5) * hu;
      hu -= p;
      pl = pl * 0.45 + p;
    }
    h0 = h;
  }
  return clamp(hu * 0.62 + pl * 1.9, 0, 1);
}

function klHu(x, y, z) {
  const u = (Math.atan2(z, x) / TAU + 0.5) * KLW - 0.5,
    v = clamp((Math.asin(clamp(y, -1, 1)) / Math.PI + 0.5) * KLH - 0.5, 0, KLH - 1.001),
    i = Math.floor(u),
    j = Math.floor(v),
    f = u - i,
    g = v - j,
    a = (i + KLW) % KLW,
    b = (i + 1) % KLW,
    p = j * KLW,
    q = p + KLW;
  return (klG[p + a] * (1 - f) + klG[p + b] * f) * (1 - g) + (klG[q + a] * (1 - f) + klG[q + b] * f) * g;
}

/* la teinte des versants, lue par liSol ; le partage des plantes, lu par liMix */
const _klHu = new THREE.Color('#3f9a4a'),
  _klSe = new THREE.Color('#d6c060');

LIFL.humide = [
  [6, 34, '#3f9a48', '#56ac50'],
  [0, 26, '#5cb04a'],
  [7, 16, '#6fae4c', '#8abf58'],
  [2, 14, '#3f9446'],
  [3, 8, '#4a9c44'],
  [8, 8, '#c8b4ff', '#ffffff']
];
LIFL.tourbiere = [
  [6, 30, '#8a9a4a', '#a89a50'],
  [0, 30, '#9aa850', '#b0a45a'],
  [7, 16, '#b8584a', '#98a850'],
  [2, 8, '#6a8a4a'],
  [8, 6, '#ffffff', '#f0b0d0']
];
LIFL.sec = [
  [1, 42, '#e0c468', '#d2b456'],
  [0, 22, '#c2bc62'],
  [9, 18, '#c2b49c', '#aca294'],
  [2, 12, '#9ca858'],
  [5, 6, '#93a850']
];
/* les petits arbres exposés poussent penchés, tous du même côté */
function klPenche() {
  for (const o of lisieres.L) {
    if (!LIBOIS[o.i]) continue;
    const h = Planete.altitude(o.p);
    cielDesClimats.venter(o.p, _kl1);
    const av = Planete.altitude(_kl2.copy(o.p).addScaledVector(_kl1, -0.09).normalize()),
      e = clamp((h - 0.05) / 0.06, 0, 1) * 0.7 + (av < 0 ? 0.75 : 0);
    if (e < 0.12) continue;
    Dessin.repereEn(o.p, _kl1, Planete.rayonDuSol(o.p) - 0.004, o.s, Math.min(1, e) * 0.52, 0, 0, 0.92);
    o.M = _zM.clone();
    o.dr = 1;
  }
}

/* ---------- la brume des creux ---------- */
const klTex = (() => {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const x = c.getContext('2d');
  for (const [a, b, r, k] of [
    [64, 33, 30, 0.95],
    [36, 38, 24, 0.85],
    [92, 38, 24, 0.85],
    [52, 27, 20, 0.7],
    [78, 26, 20, 0.7]
  ]) {
    const g = x.createRadialGradient(a, b, 0, a, b, r);
    g.addColorStop(0, `rgba(255,255,255,${k})`);
    g.addColorStop(0.5, `rgba(255,255,255,${k * 0.45})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 64);
  }
  return new THREE.CanvasTexture(c);
})();
const klBru = Forme.enNombre(
  new THREE.PlaneGeometry(1, 0.5),
  KLN.v * KLN.b,
  new THREE.MeshBasicMaterial({ map: klTex, transparent: true, depthWrite: false, opacity: 0.8 })
);
klBru.renderOrder = 3;
const klCreux = (q, h) => {
  let m = 0;
  for (let i = 0; i < 8; i++) m += Math.max(-0.01, Planete.altitude(Sphere.decaler(q, i % 2 ? 0.06 : 0.1, i * 0.785, _kl2)));
  return m / 8 - h;
};

/* ---------- le chapeau des montagnes, et les choucas qui jouent dedans ---------- */
const klCap = new THREE.Group(),
  klCm = Forme.matiereBD({ color: '#ffffff', transparent: true, vertexColors: true }),
  klCi = new THREE.MeshBasicMaterial({ color: ENCRE, side: THREE.BackSide, transparent: true }),
  klCg = (() => {
    const N = 30,
      n = 6,
      P = [],
      C = [],
      I = [],
      W = new THREE.Color('#ffffff'),
      B = new THREE.Color('#aebfdc'),
      K = new THREE.Color();
    for (let f = 0; f < 2; f++)
      for (let q = 0; q <= n; q++)
        for (let a = 0; a < N; a++) {
          const u = q / n,
            t = (a / N) * Math.PI * 2,
            b = 1 + 0.1 * Math.sin(2 * t + 1) + 0.07 * Math.sin(3 * t + 0.4) + 0.045 * Math.sin(5 * t + 2),
            e = Math.pow(Math.max(0, 1 - u * u), 0.7),
            pli = 0.1 * Math.sin(u * 9 + Math.sin(t * 2) * 0.7) * e,
            r = u * b;
          P.push(Math.cos(t) * r, (f ? -0.35 : 1) * e + (f ? 0 : pli) - 0.9 * u * u, Math.sin(t) * r + 0.16 * u * u);
          K.copy(W).lerp(B, f ? 1 : clamp(u * u * 0.55 - pli * 3, 0, 0.7));
          C.push(K.r, K.g, K.b);
          if (q < n) {
            const i = (f * (n + 1) + q) * N + a,
              j = (f * (n + 1) + q) * N + ((a + 1) % N);
            f ? I.push(i, i + N, j, j, i + N, j + N) : I.push(i, j, i + N, j, j + N, i + N);
          }
        }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return g;
  })();
scene.add(klCap);
klCap.visible = false;
for (let i = 0; i < 3; i++) {
  const g = new THREE.Group();
  for (const [y, r, e] of [[0, 1.1, 0.2]]) {
    const m = new THREE.Mesh(klCg, klCm),
      o = new THREE.Mesh(klCg, klCi);
    m.position.set(y * 0.5, y, y * 1.5);
    m.rotation.y = y * 5 + i;
    m.scale.set(r * 0.85, e, r);
    o.scale.set(1.03, 1.1, 1.03);
    m.add(o);
    g.add(m);
  }
  g.matrixAutoUpdate = false;
  g.visible = false;
  klCap.add(g);
}
const klCho = hbOis('#22222c', '#2c2c38', '#f2c230', 0.03, KLN.c),
  klAll = [klBru, klCho];

cielDesClimats.brancher();
