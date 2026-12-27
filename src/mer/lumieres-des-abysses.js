/* ================= v413 : les lumières des abysses =================
   Là où le soleil n'arrive plus, tout le monde parle avec de la lumière. Un pyrosome, tube de mille petits êtres, se répond à lui-même d'un bout à l'autre.
   De minuscules crustacés écrivent en montant des lignes de points bleus, chacun son écriture, et ses voisins l'imitent. Et si l'on touche l'eau, le noir s'allume en rond autour du doigt. */
class LumieresDesAbysses extends Systeme {
  on = 1;
  c = null;
  k = 0;
  st = { lignes: 0, reponses: 0, touches: 0 };

  constructor() {
    super('LDA');
  }

  recommencer() {
    this.c = null;
    this.k = 0;
    for (const k in this.st) this.st[k] = 0;
  }

  /* fait-il assez noir ? la nuit partout, le jour seulement tout en bas */
  static noir(p) {
    return Math.max(
      adoucirEntre(0.06, -0.12, p.dot(directionDuSoleil)),
      plongee.k > 0.5 ? adoucirEntre(-0.055, -0.075, Planete.altitude(p)) * adoucirEntre(9.62, 9.4, plongee.r ?? 10) : 0
    );
  }

  ancrer(vc) {
    if (Planete.altitude(vc) > -0.045 || Planete.estPolaire(vc)) return;
    this.c = vc.clone();
    this.h = Sphere.capAuHasard(vc);
    this.y = { x: 0.26, z: 0.1, a: rnd(0, TAU), w: 0, on: -1, t: 3 };
    this.O = Array.from({ length: LDN.lignes }, (_, i) => ({ i, t: 2 + i * 1.3 + rnd(0, 4), u: -1, x: 0, z: 0, style: i % 3 }));
    this.E = [];
  }

  sur(x, z, out) {
    return out
      .copy(this.c)
      .addScaledVector(this.h, z / R)
      .addScaledVector(_luC.crossVectors(this.c, this.h), -x / R)
      .normalize();
  }

  vivre(dt) {
    if (!this.on || relief.play || !ocean.on) return;
    const vc = contemplation.vc,
      vu = plongee.k > 0.4;
    if (!this.c || Sphere.distance(this.c, vc) > 0.1) {
      this.k = Math.max(0, this.k - dt);
      if (!this.k) {
        this.c = null;
        if (vu) this.ancrer(vc);
      }
      if (!this.c) return;
    } else this.k += ((vu ? LumieresDesAbysses.noir(this.c) : 0) - this.k) * Math.min(1, dt * 1.2);
    if (this.k < 0.03) return;
    const y = this.y;
    y.a += dt * 0.05;
    y.x = 0.3 * Math.cos(y.a * 0.8);
    y.z = 0.24 * Math.sin(y.a);
    if (y.on >= 0) {
      if ((y.on += dt * 0.42) > 1.35) {
        y.on = -1;
        /* une lueur appelle l'autre : il répond dans l'autre sens */
        y.t = Math.random() < 0.5 ? 0.6 : rnd(4, 9);
        y.sens = -(y.sens || 1);
      }
    } else if ((y.t -= dt) <= 0) {
      y.on = 0;
      this.st.reponses++;
    }
    for (const o of this.O) {
      if (o.u >= 0) {
        if ((o.u += dt * [0.2, 0.32, 0.15][o.style]) > 1.7) {
          o.u = -1;
          o.t = rnd(5, 14);
        }
        continue;
      }
      if ((o.t -= dt) > 0) continue;
      o.u = 0;
      o.x = rnd(-0.42, 0.42);
      o.z = rnd(-0.42, 0.42);
      this.st.lignes++;
      /* les voisins s'y mettent, un peu en retard, dans la même écriture */
      let r = 0.7;
      for (const v of this.O)
        if (v !== o && v.u < 0 && v.t > 3 && Math.random() < 0.45) {
          v.t = r;
          v.style = o.style;
          r += 0.7;
        }
    }
    for (const e of this.E) e.t += dt;
    this.E = this.E.filter(e => e.t < 3.2);
  }

  toucher(p) {
    if (!this.c || this.k < 0.15 || this.E.length > 2) return;
    this.E.push({ p: p.clone(), t: 0, r: clamp((plongee.r || R - 0.2) - 0.14, dpSol(p) + 0.05, R - 0.08) });
    this.st.touches++;
  }

  dessiner(rdt, now) {
    for (const m of luTous) m.count = 0;
    if (!this.c || this.k < 0.03 || relief.play || plongee.k < 0.3) return;
    const f = dpSol(this.c),
      k = this.k,
      mi = clamp((plongee.r || R - 0.3) - 0.1, f + 0.16, R - 0.14);
    /* le pyrosome */
    const y = this.y;
    this.sur(y.x, y.z, _luA);
    _luB
      .copy(this.h)
      .multiplyScalar(Math.cos(y.a))
      .addScaledVector(_luC.crossVectors(this.c, this.h), 0.8 * Math.sin(y.a) * 0.8)
      .normalize();
    const r = Math.max(dpSol(_luA) + 0.1, mi + 0.02 * Math.sin(now * 0.3)),
      s = SousLesVagues.recul(_luA, r, 0.22);
    Dessin.repereEn(_luA, _luB, r, s, 0.12 * Math.sin(now * 0.23), 0, 0);
    _luM.copy(_zM);
    Dessin.ajouter(luTube, _luM);
    for (let i = 0; i < LDN.grains; i++) {
      const u = (i + 0.5) / LDN.grains,
        a = i * 2.4,
        q = 0.036 - 0.012 * u,
        d = y.on < 0 ? 9 : (y.sens > 0 ? u : 1 - u) - y.on,
        /* la vague : un front net, une traîne douce */
        l = 0.1 + 0.12 * Math.max(0, Math.sin(now * 0.7 + i)) + (d < 0.04 && d > -0.45 ? 1 + d * 2.1 : 0);
      Dessin.attacher(_luN, _luM, q * Math.cos(a), q * Math.sin(a), 0.17 - 0.34 * u, 0, 0, 0);
      _luN.scale(_luA.setScalar((0.55 + 0.9 * l) * k));
      Dessin.ajouter(luPoint, _luN, _luK.set('#6af0d8').multiplyScalar(l * k));
    }
    /* les écritures bleues */
    for (const o of this.O) {
      if (o.u < 0) continue;
      const n = LDN.points;
      for (let j = 0; j < n; j++) {
        const v = j / n,
          d = o.u - v;
        if (d < 0) continue;
        const l = Math.exp(-d * 3.2) * Math.min(1, d * 25);
        if (l < 0.04) continue;
        /* droite, en vrille, ou en zigzag */
        const e = [0.004, 0.022, 0.016][o.style],
          x = o.x + e * Math.sin(v * [3, 13, 0][o.style]) + (o.style === 2 ? (j % 2 ? e : -e) : 0),
          z = o.z + (o.style === 1 ? e * Math.cos(v * 13) : 0);
        this.sur(x, z, _luA);
        const r2 = Math.max(dpSol(_luA) + 0.05, mi - 0.14) + 0.26 * v;
        if (r2 > R - 0.05) break;
        Dessin.repereEn(_luA, this.h, r2, (0.6 + 0.9 * l) * SousLesVagues.recul(_luA, r2, 0.1));
        Dessin.ajouter(luPoint, _zM, _luK.set('#5a9cff').multiplyScalar(l * k));
      }
    }
    /* là où l'on a touché */
    for (const e of this.E) {
      Sphere.repere(e.p);
      _luB.copy(_b1);
      _luE.copy(_b2);
      for (let i = 0; i < LDN.eclat; i++) {
        const a = i * 2.4,
          q = Math.sqrt((i + 0.5) / LDN.eclat),
          d = e.t * 0.5 - q,
          l = d < 0 ? 0 : Math.min(1.6, 1.8 * Math.exp(-d * 2.4)) * (0.6 + 0.4 * Math.sin(now * 9 + i));
        if (l < 0.05) continue;
        _luA
          .copy(e.p)
          .addScaledVector(_luB, 0.03 * q * Math.cos(a))
          .addScaledVector(_luE, 0.03 * q * Math.sin(a))
          .normalize();
        Dessin.repereEn(_luA, _luB, e.r + 0.035 * Math.sin(i * 5.1), 0.5 + 0.9 * l);
        Dessin.ajouter(luPoint, _zM, _luK.set(i % 4 ? '#6ad0ff' : '#b8ffe8').multiplyScalar(l * k));
      }
    }
  }

  raconter(L) {
    if (!this.c || this.k < 0.4 || plongee.k < 0.5) return;
    L.push({
      k: 'lieu',
      p: this.sur(this.y.x, this.y.z, new V3()),
      o: this.y,
      t: 'Un pyrosome. Une lueur part d’un bout, et l’autre bout répond'
    });
    const o = this.O.find(o => o.u > 0.2);
    if (o) L.push({ k: 'lieu', p: this.sur(o.x, o.z, new V3()), o, t: 'Quelqu’un écrit en bleu, de bas en haut. Ses voisins recopient' });
  }
}
const lumieresDesAbysses = new LumieresDesAbysses();
const LDN = SUR_TELEPHONE ? { lignes: 5, points: 10, grains: 60, eclat: 60 } : { lignes: 9, points: 14, grains: 120, eclat: 130 };
const _luA = new V3(),
  _luB = new V3(),
  _luC = new V3(),
  _luE = new V3(),
  _luM = new THREE.Matrix4(),
  _luN = new THREE.Matrix4(),
  _luK = new THREE.Color();
const luPoint = Forme.enNombre(
    Forme.assembler([
      [Forme.sphere(0.0034, 7, 5), '#ffffff', Forme.place(0, 0, 0)],
      [Forme.sphere(0.0072, 8, 6), '#555555', Forme.place(0, 0, 0)],
      [Forme.sphere(0.013, 8, 6), '#1e1e1e', Forme.place(0, 0, 0)]
    ]),
    LDN.lignes * LDN.points + LDN.grains + 3 * LDN.eclat,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  ),
  luTube = Forme.enNombre(
    Forme.assembler([
      [new THREE.CylinderGeometry(0.026, 0.037, 0.35, 14, 1, true), '#cfeee8', Forme.place(0, 0, 0, 1, 1, 1, -Math.PI / 2)],
      [Forme.sphere(0.026, 12, 6), '#dff6f0', Forme.place(0, 0, -0.175, 1, 1, 0.7)]
    ]),
    1,
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide })
  );
const luTous = [luPoint, luTube];
Z2M.push(luPoint, luTube);
lumieresDesAbysses.brancher();
