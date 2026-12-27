/* ================= v314 : les courants =================
   L'eau ne tournait qu'autour de deux centres, au large. Elle longe maintenant toutes les côtes, et tout ce qui flotte la suit :
   un essaim de méduses qui s'étire et se resserre, du bois tombé d'une rivière, des graines qui prennent racine sur une autre plage, des tortues qui se laissent porter. */
const CRN = SUR_TELEPHONE ? { me: 12, ec: 26, ca: 5 } : { me: 22, ec: 46, ca: 8 };
class Courants extends Systeme {
  st = { parts: 0, echoues: 0, racines: 0, tortues: 0 };
  M = [];
  C = [];
  P = [];
  E = [];
  t = 0;
  pose = 0;

  constructor() {
    super('CRT');
  }

  recommencer() {
    for (const k in this.st) this.st[k] = 0;
    Object.assign(this, { M: [], C: [], P: [], E: [], t: 0, pose: 0 });
  }

  /* --- le sens de l'eau, partout --- */
  lire(p, v) {
    grandLarge.vitesse(p, v);
    /* loin des deux centres, l'eau tourne encore, plus lentement */
    if (v.lengthSq() < 0.02)
      for (const g of grandLarge.G) {
        const d = Sphere.distance(p, g.c);
        v.addScaledVector(_crA.crossVectors(g.c, p).normalize(), (g.s * 0.45) / (1 + Math.max(0, d - g.r) * 2.5));
      }
    /* une côte devant : le courant la longe */
    const h = Planete.altitude(p);
    if (h > -0.05) {
      Dessin.repereEn(p, _crB.set(0.31, 0.82, 0.48), 1, 1);
      _crA.setFromMatrixColumn(_zM, 0);
      _crB.setFromMatrixColumn(_zM, 2);
      const e = 0.018,
        a =
          Planete.altitude(_crC.copy(p).addScaledVector(_crA, e).normalize()) -
          Planete.altitude(_crC.copy(p).addScaledVector(_crA, -e).normalize()),
        b =
          Planete.altitude(_crC.copy(p).addScaledVector(_crB, e).normalize()) -
          Planete.altitude(_crC.copy(p).addScaledVector(_crB, -e).normalize()),
        l = Math.hypot(a, b);
      if (l > 1e-4) {
        /* vers la terre */
        _crA.multiplyScalar(a / l).addScaledVector(_crB, b / l);
        const k = Sphere.adoucir(-0.05, -0.014, h),
          n = v.dot(_crA),
          s = v.length();
        if (n > 0) v.addScaledVector(_crA, -n * k);
        v.addScaledVector(_crA, -0.25 * k * Sphere.adoucir(-0.022, -0.01, h));
        if (v.lengthSq() > 1e-6) v.normalize().multiplyScalar(Math.max(0.3, s));
      }
    }
    return v;
  }

  /* emporter quelque chose ; le courant n'est relu que deux fois par seconde */
  porter(o, vit, dt, m = 0.01) {
    if ((o.ct = (o.ct ?? Math.random() * 0.5) - dt) <= 0 || !o.cv) {
      o.ct = 0.5;
      this.lire(o.p, (o.cv = o.cv || new V3()));
    }
    _crC
      .copy(o.p)
      .addScaledVector(o.cv, vit * dt)
      .normalize();
    if (Planete.altitude(_crC) > -m || Planete.estGelee(_crC)) return false;
    o.p.copy(_crC);
    return true;
  }

  vivre(dt) {
    if (relief.play || !grandLarge.pose || !grandLarge.G.length) return;
    if (!this.pose) this.commencer();
    this.essaim(dt);
    this.cargaisons(dt);
    for (const t of alliances.T) if (t.st === 'mer' && !t.rs) this.tortue(t, dt);
  }

  commencer() {
    this.pose = 1;
    const c = grandLarge.G[0],
      q = Sphere.autourDe(c.c, c.r * 0.6, q => lrMer(q, 0.02), 30) || c.c.clone();
    this.M = Array.from({ length: CRN.me }, (_, i) => ({
      p: Sphere.decaler(q, 0.013 * Math.sqrt(i), i * 2.4, new V3()),
      z: 0.05 + 0.3 * ((i * 0.618) % 1),
      s: 0.75 + 0.6 * ((i * 0.37) % 1),
      ph: i * 1.9,
      h: Sphere.capAuHasard(q)
    }));
  }

  /* chacune va avec l'eau, à sa place à elle ; elles ne font que rester en vue les unes des autres */
  essaim(dt) {
    const m = _crD.set(0, 0, 0);
    for (const j of this.M) m.add(j.p);
    m.normalize();
    (this.mc = this.mc || new V3()).copy(m);
    const monte = colonneDEau.heure(m);
    for (const j of this.M) {
      if (!this.porter(j, 0.0052 * (1.15 - j.z), dt, 0.018)) j.ct = 0;
      const d = Sphere.distance(j.p, m);
      if (d > 0.075 || !j.cv.lengthSq()) {
        _crC
          .copy(j.p)
          .lerp(m, Math.min(1, dt * 0.05 * (d > 0.13 ? 4 : 1)))
          .normalize();
        if (Planete.altitude(_crC) < -0.012) j.p.copy(_crC);
      }
      j.zz = (j.zz ?? j.z) + ((j.z * (1 - 0.7 * monte) - (j.zz ?? j.z)) * dt) / 6;
    }
  }

  /* --- ce qui part des côtes, et ce qui arrive --- */
  cargaisons(dt) {
    if ((this.t -= dt) <= 0) {
      this.t = rnd(6, 14);
      if (this.C.length < CRN.ca) this.partir();
    }
    this.C = this.C.filter(c => {
      c.t += dt;
      if (c.st === 'plage') {
        /* une graine attend le printemps ; le bois, lui, repart un jour de tempête */
        if (c.k === 'graine' && ecosysteme.si === 0 && c.t > 20) {
          this.germer(c);
          return false;
        }
        return c.t < 200;
      }
      if (this.porter(c, 0.0085, dt, 0.007)) {
        c.h
          .lerp(c.cv, dt * 0.12)
          .addScaledVector(c.p, -c.h.dot(c.p))
          .normalize();
        if (c.t > 45 && Planete.altitude(c.p) > -0.026) {
          /* le vent de mer le pousse au rivage */
          const q = this.rivage(c.p);
          if (q) {
            c.p.addScaledVector(_crC.copy(q).sub(c.p).normalize(), dt * 0.006).normalize();
            if (Sphere.distance(c.p, q) < 0.012) {
              c.p.copy(q);
              c.st = 'plage';
              c.t = 0;
              this.st.echoues++;
            }
          }
        }
      } else if (c.t > 45) {
        const q = this.rivage(c.p);
        if (!q) return false;
        c.p.copy(q);
        c.st = 'plage';
        c.t = 0;
        this.st.echoues++;
      } else {
        c.ct = 0;
        const q = this.large(c.p);
        if (q) c.p.addScaledVector(_crC.copy(q).sub(c.p).normalize(), dt * 0.006).normalize();
      }
      return c.t < 700;
    });
    for (const p of this.P) p.k = Math.min(1, p.k + dt / 60);
  }

  rivage(p) {
    for (const r of [0.012, 0.022, 0.034])
      for (let i = 0; i < 8; i++) {
        const q = Sphere.decaler(p, r, i * 0.785, new V3()),
          h = Planete.altitude(q);
        if (h > 0.002 && h < 0.016 && !Planete.estPolaire(q)) return q;
      }
    return null;
  }

  large(p) {
    let b = null,
      m = Planete.altitude(p);
    for (let i = 0; i < 8; i++) {
      const q = Sphere.decaler(p, 0.02, i * 0.785, _crE),
        h = Planete.altitude(q);
      if (h < m) {
        m = h;
        b = (b || new V3()).copy(q);
      }
    }
    return b;
  }

  partir() {
    /* les rivières apportent le bois, les plages les graines */
    const k = Math.random() < 0.45 ? 'bois' : 'graine',
      r = k === 'bois' && ruisseaux.R.length && pick(ruisseaux.R),
      o = r ? r.P[r.P.length - 1].p : (betesDesPays.rive(contemplation.vc, 0.9) || {}).w;
    if (!o) return;
    const p = Planete.altitude(o) < -0.008 ? o.clone() : this.large(o);
    if (!p || Planete.altitude(p) > -0.005 || Planete.estGelee(p)) return;
    this.C.push({ k, p, h: Sphere.capAuHasard(p), t: 0, st: 'mer', ph: rnd(0, 9), s: rnd(0.8, 1.25) });
    this.st.parts++;
  }

  germer(c) {
    if (this.P.some(p => Sphere.distance(p.p, c.p) < 0.03)) return;
    this.P.push({ p: c.p, h: c.h, k: 0, s: c.s, ph: c.ph });
    if (this.P.length > CRN.ca * 2) this.P.shift();
    this.st.racines++;
  }

  /* une tortue sent l'eau qui va dans son sens, et cesse presque de nager */
  tortue(t, dt) {
    if (!this.porter(t, 0.0045, dt, 0.014) || !t.cv) return;
    const s = t.cv.length(),
      va = s > 1e-4 ? t.h.dot(t.cv) / s : 0;
    if (va > -0.3 && s > 0.2) {
      if (!t.portee) {
        t.portee = 1;
        this.st.tortues++;
      }
      t.h
        .addScaledVector(t.cv, (dt * 0.22) / s)
        .addScaledVector(t.p, -t.h.dot(t.p))
        .normalize();
    } else t.portee = 0;
  }

  /* --- à l'image --- */
  dessiner(rdt, now) {
    for (const m of crAll) m.count = 0;
    if (!this.pose || relief.play || Dessin.auLoin(22, distanceDeLaMer())) return;
    const vc = contemplation.vc;
    if (this.mc.dot(vc) > 0.8)
      for (const j of this.M) {
        const pu = Math.max(0, Math.sin(now * 1.35 + j.ph)),
          sol = ocean.sol(j.p);
        Dessin.repereEn(
          j.p,
          j.h,
          Math.max(Math.min(sol + 0.16, R - 0.1), R - 0.13 - j.zz),
          1.7 * j.s,
          0.16 * Math.sin(now * 0.4 + j.ph),
          0.16 * Math.cos(now * 0.33 + j.ph),
          0,
          1 - pu * 0.24
        );
        _zM.scale(_crS.set(1 + pu * 0.14, 1, 1 + pu * 0.14));
        Dessin.ajouter(crMe, _zM);
      }
    for (const c of this.C) {
      if (c.p.dot(vc) < 0.9) continue;
      const mer = c.st === 'mer',
        b = mer ? Math.sin(now * 1.1 + c.ph) : 0;
      Dessin.repereEn(
        c.p,
        c.h,
        mer ? R + 0.002 + 0.008 * b : Planete.rayonDuSol(c.p) + 0.004,
        c.s,
        mer ? 0.07 * Math.sin(now * 0.9 + c.ph) : 0.05,
        mer ? 0.09 * b : 0
      );
      Dessin.ajouter(c.k === 'bois' ? crBo : crGr, _zM);
    }
    for (const p of this.P) {
      if (p.p.dot(vc) < 0.9) continue;
      const v = p.k * (ecosysteme.si === 3 ? 0.8 : 1);
      Dessin.repereEn(p.p, p.h, Planete.rayonDuSol(p.p) - 0.003, p.s * (0.25 + 0.75 * v), 0.04 * leVent * Math.sin(now * 1.4 + p.ph));
      Dessin.ajouter(crPl, _zM);
    }
    this.filets(rdt, now, vc);
    for (const m of crAll) if (m.count) m.instanceMatrix.needsUpdate = true;
  }

  /* des filets d'écume, à peine : c'est ce qui rend le courant visible */
  filets(rdt, now, vc) {
    if (plongee.k > 0.5 || distanceDeLaMer() > 17.5 || Planete.altitude(vc) > 0.03) return;
    if (this.E.length < CRN.ec && Math.random() < rdt * 9) {
      const q = Sphere.autourDe(vc, 0.34, q => Planete.altitude(q) < -0.022 && !Planete.estGelee(q) && !Planete.estPolaire(q), 3);
      if (q) this.E.push({ p: q, h: Sphere.capAuHasard(q), t: 0, d: rnd(7, 13), s: rnd(0.6, 1.3) });
    }
    this.E = this.E.filter(e => {
      e.t += enPause ? 0 : rdt;
      if (e.t > e.d || !this.porter(e, 0.011, enPause ? 0 : rdt, 0.018)) return false;
      const s = e.cv.length();
      if (s < 0.05) return false;
      e.h.copy(e.cv).addScaledVector(e.p, -e.cv.dot(e.p)).normalize();
      const k = Math.sin((Math.PI * e.t) / e.d);
      Dessin.repereEn(e.p, e.h, R + 0.017, 1);
      _zM.scale(_crS.set(e.s * k, 1, e.s * k * (1 + 2.2 * s)));
      Dessin.ajouter(crEc, _zM);
      return true;
    });
  }

  raconter(L) {
    if (!this.pose || distanceDeLaMer() > 18) return;
    const vc = contemplation.vc;
    if (this.mc.dot(vc) > 0.96) L.push({ k: 'jelly', p: this.mc, o: this, t: 'Un essaim de méduses. Elles vont où va l’eau' });
    for (const c of this.C)
      if (c.p.dot(vc) > 0.95)
        L.push({
          k: 'lieu',
          p: c.p,
          o: c,
          t:
            c.k === 'bois'
              ? c.st === 'mer'
                ? 'Une branche descendue d’une rivière. La mer l’emmène'
                : 'Du bois flotté, blanchi par le voyage'
              : c.st === 'mer'
                ? 'Une graine qui flotte. Elle peut attendre des mois'
                : 'Une graine venue d’une autre côte. Elle attend le printemps'
        });
    for (const p of this.P) if (p.p.dot(vc) > 0.96) L.push({ k: 'lieu', p: p.p, o: p, t: 'Sa graine est arrivée par la mer' });
  }
}
const courants = new Courants();
const _crA = new V3(),
  _crB = new V3(),
  _crC = new V3(),
  _crD = new V3(),
  _crE = new V3(),
  _crS = new V3();
const crMe = Forme.enNombreAvecContour(
    Forme.assembler([
      [new THREE.SphereGeometry(0.05, 12, 6, 0, TAU, 0, Math.PI / 2), '#f3dcf0', Forme.placeSimple(0, 0, 0, 1, 0.8, 1)],
      [new THREE.SphereGeometry(0.028, 8, 4, 0, TAU, 0, Math.PI / 2), '#d58fc4', Forme.placeSimple(0, 0.004, 0, 1, 0.7, 1)],
      ...[0, 1, 2, 3, 4, 5].map(i => [
        Forme.cylindre(0.0032, 0.0008, 0.1, 3),
        i % 2 ? '#e9b8dc' : '#f6e6f4',
        Forme.placeSimple(Math.cos(i * 1.05) * 0.03, -0.05, Math.sin(i * 1.05) * 0.03)
      ])
    ]),
    CRN.me,
    0.002
  ),
  crBo = Forme.enNombreAvecContour(
    Forme.assembler([
      Forme.branche(Forme.point(0, 0.006, -0.1), Forme.point(0.012, 0.01, 0.1), 0.012, 0.007, '#c9b9a0'),
      Forme.branche(Forme.point(0.004, 0.008, 0.0), Forme.point(0.05, 0.026, 0.05), 0.006, 0.003, '#b8a68c'),
      Forme.branche(Forme.point(0.0, 0.008, -0.04), Forme.point(-0.036, 0.02, -0.01), 0.005, 0.003, '#d6c8b2')
    ]),
    CRN.ca,
    0.0024
  ),
  crGr = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.sphere(0.013, 7, 5), '#7a4f2c', Forme.place(0, 0.004, 0, 1, 0.8, 1.35)],
      [Forme.cone(0.005, 0.012, 5), '#a9c46a', Forme.place(0, 0.006, 0.02, 1, 1, 1, Math.PI / 2)]
    ]),
    CRN.ca,
    0.002
  ),
  /* le pois de mer : il rampe sur le sable et fleurit mauve */
  crPl = Forme.enNombreAvecContour(
    Forme.assembler([
      ...[0, 1, 2, 3, 4].map(i => {
        const a = i * 1.257;
        return Forme.branche(
          Forme.point(0, 0.004, 0),
          Forme.point(Math.cos(a) * 0.075, 0.012 + 0.006 * (i % 2), Math.sin(a) * 0.075),
          0.0035,
          0.002,
          '#6d9a58'
        );
      }),
      ...Array.from({ length: 15 }, (_, i) => {
        const a = Math.floor(i / 3) * 1.257 + ((i % 3) - 1) * 0.18,
          r = 0.03 + 0.022 * (i % 3);
        return [
          Forme.sphere(0.014, 6, 4),
          i % 2 ? '#7fb069' : '#93bf7a',
          Forme.place(Math.cos(a) * r, 0.016, Math.sin(a) * r, 1.25, 0.32, 0.85, 0, -a)
        ];
      }),
      ...[0, 2, 3].map(i => [
        Forme.sphere(0.0085, 6, 4),
        '#c77ad0',
        Forme.place(Math.cos(i * 1.257 + 0.5) * 0.045, 0.03, Math.sin(i * 1.257 + 0.5) * 0.045, 1, 0.8, 1)
      ])
    ]),
    CRN.ca * 2 + 1,
    0.0022
  ),
  crEc = Forme.enNombre(
    new THREE.CircleGeometry(0.02, 10).rotateX(-Math.PI / 2).applyMatrix4(new THREE.Matrix4().makeScale(0.16, 1, 1)),
    CRN.ec,
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.34, depthWrite: false })
  );
const crAll = [crMe, crBo, crGr, crPl, crEc];
for (const m of crAll) m.count = 0;
courants.brancher();
