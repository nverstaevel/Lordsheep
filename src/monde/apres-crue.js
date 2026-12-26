/* ================= v178 : après la crue =================
   La rivière monte, prend du bois mort, et le pose plus bas quand elle se fatigue. Le bois reste là, blanchit, et la prochaine crue l'emmène plus loin.
   Dans le bras mort, des petits poissons sont restés pris : il leur faut attendre que l'eau revienne les chercher. */
class ApresLaCrue extends Systeme {
  on = 1;
  W = [];
  F = [];
  st = {};
  u = 0;
  ph = 0;

  constructor() {
    super('RVX');
  }

  recommencer() {
    this.W = [];
    this.F = [];
    this.st = {};
  }

  vivre(dt) {
    if (!this.on || !ruisseaux.on || !enContemplation()) return;
    if ((this.u -= dt) <= 0) {
      this.u = 1.5;
      for (const r of ruisseaux.R) {
        const ov = r.ov || 0;
        if (ov > 0.3 && !r.rx_c) {
          r.rx_c = 1;
          let n = 0;
          for (const w of this.W)
            if (w.r === r && w.st === 'pose') {
              w.st = 'flotte';
              w.l = w.i + rnd(8, 30);
              n++;
            }
          for (; n < 3 && this.W.length < 24; n++) this.lancer(r);
          if (r.P.length > 14) this.noterVu('rxcrue', r.P[r.P.length >> 1].p);
        } else if (ov < 0.06) r.rx_c = 0;
      }
      for (const m of rivieresVivantes.M) {
        const ov = m.o.r.ov || 0;
        if (ov > 0.4) {
          m.rx_p = 1;
          for (const f of this.F) if (f.m === m) f.va = 1;
        } else if (ov < 0.1 && m.rx_p) {
          m.rx_p = 0;
          if (!this.F.some(f => f.m === m))
            for (let i = 0; i < 5; i++)
              this.F.push({
                m,
                i: rnd(4, m.Q.length - 5),
                d: Math.random() < 0.5 ? 1 : -1,
                v: rnd(0.4, 1.1),
                t: 0,
                e: rnd(-0.35, 0.35),
                c: i % 2 ? '#8fa7b4' : '#c08a5a',
                k: 0
              });
        }
      }
    }
    for (const w of this.W) {
      if (w.st === 'flotte') {
        const a = w.r.P[clamp(Math.floor(w.i), 0, w.r.P.length - 1)],
          v = (0.9 + 2.2 * clamp(a.s, 0, 1)) * (0.5 + (w.r.ov || 0));
        w.i += dt * v;
        w.a += w.va * dt * v * 0.4;
        w.e = clamp(w.e + Math.sin(heureDuMonde * 2 + w.s * 9) * dt * 0.1, -0.8, 0.8);
        if (w.i > w.r.P.length - 2) {
          w.fin = 1;
          continue;
        }
        if (((w.r.ov || 0) < 0.22 && w.i > w.l * 0.4) || w.i > w.l) {
          w.st = 'pose';
          w.e = w.e < 0 ? -1 : 1;
          w.b = 0;
          rxOu(w, rxA);
          if (rxA.dot(contemplation.vc) > 0.97) this.noterVu('rxbois', rxA);
        }
      } else w.b = Math.min(1, w.b + dt / 200);
      w.k = (w.k ?? 0) + (1 - (w.k ?? 0)) * Math.min(1, dt);
    }
    if (this.W.some(w => w.fin)) this.W = this.W.filter(w => !w.fin);
    for (const f of this.F) {
      f.t += dt;
      f.k = clamp(f.k + (f.va ? -dt / 5 : dt / 3), 0, 1);
      f.i += f.d * f.v * dt * (Math.sin(f.t * 0.7 + f.e * 9) > 0.2 ? 1.6 : 0.25);
      if (f.i > f.m.Q.length - 5) f.d = -1;
      if (f.i < 4) f.d = 1;
      if (f.t > 6 && f.m.c.dot(contemplation.vc) > 0.985 && positionDeVue.d < 15 && !f.vu) {
        f.vu = 1;
        this.noterVu('rxpris', f.m.c);
      }
    }
    if (this.F.some(f => f.va && f.k <= 0)) {
      const g = this.F.find(f => f.va && f.k <= 0);
      this.noterVu('rxlibre', g.m.c);
      this.F = this.F.filter(f => !(f.va && f.k <= 0));
    }
  }

  dessiner(rdt, now) {
    rxB.count = rxP.count = 0;
    if (!this.on || !enContemplation() || relief.play || !ruisseaux.on) return;
    const vc = contemplation.vc;
    let n = 0;
    for (const w of this.W) {
      const a = rxOu(w, rxA);
      if (rxA.dot(vc) < 0.55 || n >= 26) continue;
      const y =
        w.st === 'flotte'
          ? R * (1 + Math.max(Planete.altitude(a.p), Planete.altitude(rxA))) + 0.034 + 0.004 * Math.sin(now * 2 + w.s * 7)
          : Planete.rayonDuSol(rxA) + 0.004;
      rxC.copy(a.d).applyAxisAngle(rxA, w.a);
      Dessin.repereEn(rxA, rxC, y, w.s * (w.k ?? 1) * 1.15, w.st === 'flotte' ? 0.06 * Math.sin(now * 1.3 + w.s * 5) : 0.05);
      rxB.setMatrixAt(n, _zM);
      rxB.setColorAt(n++, _zc.copy(rxT1).lerp(rxT2, w.b));
    }
    rxB.count = n;
    if (n) {
      rxB.instanceMatrix.needsUpdate = true;
      if (rxB.instanceColor) rxB.instanceColor.needsUpdate = true;
    }
    let k = 0;
    if (positionDeVue.d < 19)
      for (const f of this.F) {
        if (f.m.c.dot(vc) < 0.93 || f.k < 0.02 || k >= 14) continue;
        const Q = f.m.Q,
          i = Math.floor(f.i),
          a = Q[i],
          b = Q[i + 1];
        if (!b) continue;
        rxA
          .copy(a)
          .lerp(b, f.i - i)
          .addScaledVector(f.m.T[i], f.e * f.m.W[i])
          .normalize();
        rxC.copy(b).sub(a).multiplyScalar(f.d).normalize();
        Dessin.repereEn(
          rxA,
          rxC,
          R * (1 + Math.max(0, Planete.altitude(rxA), Planete.altitude(a))) + 0.039,
          f.k * 1.9,
          0,
          0,
          0.35 * Math.sin(now * 7 + f.e * 20)
        );
        rxP.setMatrixAt(k, _zM);
        rxP.setColorAt(k++, _zc.set(f.c));
      }
    rxP.count = k;
    if (k) {
      rxP.instanceMatrix.needsUpdate = true;
      if (rxP.instanceColor) rxP.instanceColor.needsUpdate = true;
    }
  }

  /* un tronc à la dérive : i est sa place sur le fil de la rivière */
  lancer(r) {
    const P = r.P;
    if (P.length < 14) return;
    this.W.push({
      r,
      i: rnd(2, P.length * 0.45),
      e: rnd(-0.5, 0.5),
      a: rnd(0, TAU),
      va: rnd(-0.8, 0.8),
      s: rnd(0.8, 1.5),
      st: 'flotte',
      b: 0,
      l: rnd(P.length * 0.6, P.length - 4)
    });
  }

  noterVu(k, p) {
    this.st[k] = (this.st[k] || 0) + 1;
    contemplation.evenement(k, p);
    Carnet.remarquer(k, p);
  }
}
const apresLaCrue = new ApresLaCrue();
const rxA = new V3(),
  rxC = new V3();
const rxB = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.0085, 0.011, 0.13, 7), '#ffffff', Forme.place(0, 0.006, 0, 1, 1, 1, Math.PI / 2)],
    [Forme.cylindre(0.0035, 0.005, 0.042, 5), '#e8e0d2', Forme.place(0.015, 0.014, 0.02, 1, 1, 1, 0, 0, -1)],
    [Forme.cylindre(0.003, 0.0045, 0.034, 5), '#e8e0d2', Forme.place(-0.012, 0.013, -0.03, 1, 1, 1, 0, 0, 1.1)]
  ]),
  26,
  0.004
);
const rxP = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.0075, 7, 5), '#ffffff', Forme.place(0, 0, 0, 0.6, 0.7, 1.7)],
      [Forme.cone(0.0062, 0.011, 4), '#e8eef4', Forme.place(0, 0, -0.0155, 0.3, 1, 1, Math.PI / 2)]
    ]),
    14,
    0
  ),
  rxT1 = new THREE.Color('#7a5a3c'),
  rxT2 = new THREE.Color('#d8cfbf');

function rxOu(w, v) {
  const P = w.r.P,
    i = clamp(w.i, 0, P.length - 1.001),
    a = P[Math.floor(i)],
    b = P[Math.min(P.length - 1, Math.floor(i) + 1)],
    f = i - Math.floor(i);
  v.copy(a.p)
    .lerp(b.p, f)
    .addScaledVector(a.n, ((w.e * (a.w || a.w0)) / R) * (w.st === 'pose' ? 1.5 : 0.8))
    .normalize();
  return a;
}

apresLaCrue.brancher();
