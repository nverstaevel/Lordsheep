/* ================= v63 : la rive et le sous-bois =================
   Des roseaux au bord des mares, des nénuphars qui s'ouvrent le jour, des libellules que les grenouilles guettent, et des champignons après les pluies d'automne. */
class Libellule extends Animal {}
const RIVE = {
  touffes: SUR_TELEPHONE ? 60 : 110,
  pads: SUR_TELEPHONE ? 26 : 44,
  bugs: SUR_TELEPHONE ? 6 : 9,
  champi: SUR_TELEPHONE ? 24 : 42
};
class SousBois {
  R = [];
  P = [];
  D = [];
  C = [];
  st = { gulp: 0, pad: 0, champi: 0 };

  nenupharEn(p) {
    return this.P.find(o => o.p.dot(p) > Math.cos(0.0065));
  }

  /* la grenouille choisit : une libellule à portée, sinon un nénuphar, sinon la berge */
  grenouille(f) {
    f.bug = null;
    if (ecosysteme.si !== 3) {
      const d = this.D.find(d => !d.gone && d.a < 0.3 && d.p.dot(f.p) > Math.cos(0.022) && d.p.dot(f.p) < Math.cos(0.004));
      if (d && Math.random() < 0.5) {
        f.bug = d;
        return d.p.clone();
      }
    }
    if (Math.random() < 0.55) {
      const L = this.P.filter(
        o =>
          o.p.dot(f.p) > Math.cos(0.045) &&
          o.p.dot(f.home) > Math.cos(0.075) &&
          o.p.dot(f.p) < Math.cos(0.008) &&
          !betes.frogs.some(g => g !== f && g.p.dot(o.p) > Math.cos(0.01))
      );
      if (L.length) {
        const o = pick(L);
        o.dip = 1;
        this.st.pad++;
        if (Math.random() < 0.2) contemplation.evenement('nenuphar', o.p);
        Carnet.remarquer('nenuphar', o.p);
        return o.p.clone();
      }
    }
    return null;
  }

  avaler(f) {
    const d = f.bug;
    f.bug = null;
    if (!d || d.gone) return;
    if (Math.random() < 0.5) {
      d.gone = rnd(30, 60);
      this.st.gulp++;
      lancerGerbe(0, f.p, ['#7fe0c0', '#dff6ff'], 3, 0.3, 0.8, 0.4, 0.025, 2);
      Sons.bruit('plip', f.p);
      contemplation.evenement('gobe', f.p);
      Carnet.remarquer('gobe', f.p);
    } else {
      d.st = 'vole';
      d.tg = null;
      d.ta = 0.55;
      d.t = 2;
    }
  }

  convient(q) {
    return !this.C.some(c => c.p.dot(q) > Math.cos(0.008)) && !rochers.some(r => !r.dead && r.p.dot(q) > Math.cos(0.028));
  }

  dessiner(rdt, now) {
    const vc = contemplation.vc,
      cv = Math.cos(0.95),
      wk = leVent;
    let i = 0,
      j = 0,
      l = 0,
      b = 0,
      c = 0;
    const win = ecosysteme.si === 3 ? clamp(1 - ecosysteme.f * 4, 0, 1) : ecosysteme.si === 0 ? clamp(0.45 + ecosysteme.f * 2, 0, 1) : 1;
    for (const r of this.R) {
      if (r.p.dot(vc) < cv || Planete.altitude(r.p) < -0.03 || Planete.altitude(r.p) > 0.03) continue;
      Dessin.repereEn(
        r.p,
        Dessin.tourDeFace(r.p, r.h),
        Math.max(Planete.rayonDuSol(r.p) - 0.01, R - 0.03),
        r.s * (0.6 + 0.4 * win) * 1.15,
        0.06 * wk * Math.sin(now * 1.7 + r.ph + r.p.x * 20),
        0.09 * wk * Math.sin(now * 1.25 + r.p.z * 24)
      );
      rvReed.setMatrixAt(i, _zM);
      rvReed.setColorAt(i++, _zc.set(ecosysteme.si === 2 ? '#ffd890' : ecosysteme.si === 3 ? '#e8d2b0' : '#ffffff'));
    }
    if (win > 0.03)
      for (const o of this.P) {
        if (o.p.dot(vc) < cv || Planete.estGelee(o.p) || !rvCalm(o.p)) continue;
        const y = R + 0.008 + 0.005 * Math.sin(now * 1.6 + o.ph) - 0.012 * o.dip * Math.sin(o.dip * 9);
        Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), y, 1.25 * o.s * win, 0.05 * o.dip, 0.04 * Math.sin(now * 1.1 + o.ph));
        rvPad.setMatrixAt(j++, _zM);
        if (o.fl && ecosysteme.si < 2) {
          o.o += ((rvNight(o.p) ? 0.28 : 1) - o.o) * Math.min(1, rdt * 0.7);
          Dessin.repereEn(o.p, Dessin.tourDeFace(o.p, o.h), y + 0.006, 1.3 * o.s * win * (0.55 + 0.45 * o.o), 0, 0, 0, 1.9 - 0.9 * o.o);
          rvLot.setMatrixAt(l++, _zM);
        }
      }
    for (const d of this.D) {
      if (d.gone || d.hid || d.p.dot(vc) < cv) continue;
      if (!d.vp || d.vp.dot(d.p) < 0.999) d.vp = d.p.clone();
      else Dessin.suivreLeSol(d.vp, d.p, Math.min(1, rdt * 12));
      const ps = d.st === 'pose';
      Dessin.repereEn(
        d.vp,
        Dessin.tourDeFace(d.vp, d.head),
        Math.max(R, Planete.rayonDuSol(d.vp)) + d.a + (ps ? 0 : 0.012 * Math.sin(now * 6 + d.ph)),
        1.35,
        ps ? 0.15 : 0,
        ps ? 0 : 0.1 * Math.sin(now * 5 + d.ph)
      );
      rvBug.setMatrixAt(b, _zM);
      rvBug.setColorAt(b, _zc.set(b % 3 === 1 ? '#ff9a7a' : b % 3 === 2 ? '#a8ff9a' : '#ffffff'));
      Dessin.repereEn(
        d.vp,
        Dessin.tourDeFace(d.vp, d.head),
        Math.max(R, Planete.rayonDuSol(d.vp)) + d.a + (ps ? 0 : 0.012 * Math.sin(now * 6 + d.ph)),
        1.35,
        ps ? 0.15 : 0,
        ps ? 0 : 0.42 * Math.sin(now * 70 + d.ph)
      );
      rvWing.setMatrixAt(b++, _zM);
    }
    for (const m of this.C)
      if (m.p.dot(vc) > cv && c < RIVE.champi) {
        Dessin.repereEn(m.p, Dessin.tourDeFace(m.p, m.h), Planete.rayonDuSol(m.p) - 0.004, 1.5 * m.s * m.k, 0, 0, 0, 0.6 + 0.4 * m.k);
        rvMush.setMatrixAt(c, _zM);
        rvMush.setColorAt(c++, _zc.set(m.life > 205 ? '#ffffff' : '#ffe2b8'));
      }
    rvReed.count = i;
    rvPad.count = j;
    rvLot.count = l;
    rvBug.count = rvWing.count = b;
    rvMush.count = c;
  }
}
var sousBois = new SousBois();
const rvReed = Forme.enNombreAvecContour(
  Forme.assembler([
    ...[
      [0, 0, 0.5, 0.05],
      [0.04, 0.02, 0.42, -0.12],
      [-0.035, 0.03, 0.45, 0.14],
      [0.01, -0.04, 0.36, 0.02],
      [-0.02, -0.03, 0.3, -0.2]
    ].map(([x, z, h, r]) => [Forme.cone(0.011, h, 4), h > 0.4 ? '#6f9a3a' : '#86b048', Forme.placeSimple(x, h / 2, z, 1, 1, 1, r, r)]),
    [Forme.cylindre(0.017, 0.017, 0.085, 7), '#7a4a26', Forme.placeSimple(0.012, 0.5, 0.012)],
    [Forme.cylindre(0.014, 0.014, 0.07, 7), '#8a5630', Forme.placeSimple(0.052, 0.43, -0.02)]
  ]),
  RIVE.touffes,
  0.006
);
const rvPad = Forme.enNombreAvecContour(
  Forme.assembler([
    [new THREE.CylinderGeometry(0.075, 0.07, 0.008, 14, 1, false, 0.25, TAU - 0.5), '#4f9a4a', Forme.placeSimple(0, 0, 0)],
    [new THREE.CylinderGeometry(0.05, 0.05, 0.009, 12, 1, false, 0.3, TAU - 0.6), '#6ab55c', Forme.placeSimple(0, 0.001, 0)]
  ]),
  RIVE.pads,
  0.006
);
const rvLot = Forme.enNombreAvecContour(
  Forme.assembler([
    ...[0, 1, 2, 3, 4, 5, 6].map(i => {
      const a = (i * TAU) / 7;
      return [Forme.sphere(0.02, 6, 4), '#ffb7d2', Forme.placeSimple(Math.cos(a) * 0.021, 0.016, Math.sin(a) * 0.021, 0.75, 0.55, 0.75)];
    }),
    ...[0, 1, 2, 3].map(i => {
      const a = (i * TAU) / 4 + 0.4;
      return [Forme.sphere(0.015, 6, 4), '#ffe1ec', Forme.placeSimple(Math.cos(a) * 0.01, 0.026, Math.sin(a) * 0.01, 0.7, 0.8, 0.7)];
    }),
    [Forme.sphere(0.008, 6, 4), '#ffd23f', Forme.placeSimple(0, 0.036, 0)]
  ]),
  RIVE.pads,
  0.004
);
const rvBug = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.006, 0.004, 0.1, 6), '#2f9fd0', Forme.placeSimple(0, 0, -0.045, 1, 1, 1, Math.PI / 2)],
    [Forme.sphere(0.013, 7, 5), '#1f7fae', Forme.placeSimple(0, 0, 0.012, 1, 1, 1.3)],
    [Forme.sphere(0.012, 7, 5), '#1c5f7a', Forme.placeSimple(0, 0.002, 0.034)],
    [Forme.sphere(0.007, 5, 4), '#7fe0c0', Forme.placeSimple(0.009, 0.006, 0.038)],
    [Forme.sphere(0.007, 5, 4), '#7fe0c0', Forme.placeSimple(-0.009, 0.006, 0.038)]
  ]),
  RIVE.bugs,
  0.003
);
const rvWing = Forme.enNombre(
  Forme.assembler([
    [Forme.boite(0.09, 0.001, 0.02), '#dff6ff', Forme.placeSimple(0.052, 0.008, 0.016)],
    [Forme.boite(0.08, 0.001, 0.022), '#dff6ff', Forme.placeSimple(0.048, 0.008, -0.008)],
    [Forme.boite(0.09, 0.001, 0.02), '#dff6ff', Forme.placeSimple(-0.052, 0.008, 0.016)],
    [Forme.boite(0.08, 0.001, 0.022), '#dff6ff', Forme.placeSimple(-0.048, 0.008, -0.008)]
  ]),
  RIVE.bugs,
  new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false })
);
Z2M.push(rvWing);
const rvMush = Forme.enNombreAvecContour(
  Forme.assembler([
    [Forme.cylindre(0.014, 0.02, 0.06, 7), '#f3ead8', Forme.placeSimple(0, 0.03, 0)],
    [new THREE.SphereGeometry(0.045, 10, 6, 0, TAU, 0, Math.PI / 2), '#d8402f', Forme.placeSimple(0, 0.052, 0, 1, 0.85, 1)],
    ...[
      [0, 0.09, 0],
      [0.024, 0.08, 0.012],
      [-0.02, 0.08, 0.018],
      [0.002, 0.08, -0.028],
      [-0.03, 0.068, -0.012],
      [0.032, 0.066, -0.014]
    ].map(([x, y, z]) => [Forme.sphere(0.0075, 5, 4), '#fff8ec', Forme.placeSimple(x, y, z, 1, 0.6, 1)]),
    [Forme.cylindre(0.009, 0.012, 0.035, 6), '#f3ead8', Forme.placeSimple(0.05, 0.017, 0.02)],
    [new THREE.SphereGeometry(0.027, 8, 5, 0, TAU, 0, Math.PI / 2), '#c98a4a', Forme.placeSimple(0.05, 0.032, 0.02, 1, 0.8, 1)]
  ]),
  RIVE.champi,
  0.006
);
const rvCalm = q => {
  const h = Planete.altitude(q);
  return h < -0.004 && h > -0.035 && Math.abs(q.y) < 0.8;
};
const rvNight = p => p.dot(directionDuSoleil) < 0.02;
function rvStart() {
  sousBois.R = [];
  sousBois.P = [];
  sousBois.D = [];
  sousBois.C = [];
  sousBois.st = { gulp: 0, pad: 0, champi: 0 };
  const S = [];
  for (const f of betes.frogs) if (!S.some(q => q.dot(f.home) > Math.cos(0.05))) S.push(f.home);
  for (let k = 0; k < 40 && S.length < 10; k++) {
    const q = Sphere.chercherLieu(q => {
      const h = Planete.altitude(q);
      return h > -0.004 && h < 0.008 && Math.abs(q.y) < 0.78;
    }, 60);
    if (q && !S.some(o => o.dot(q) > Math.cos(0.16))) S.push(q);
  }
  for (const c of S) {
    const ang = rnd(0, TAU);
    for (let i = 0; i < RIVE.touffes / S.length; i++) {
      const q = Sphere.autourDe(
        Sphere.decaler(c, 0.02, ang + rnd(-1, 1), _zb),
        0.035,
        q => {
          const h = Planete.altitude(q);
          return h > -0.014 && h < 0.007;
        },
        14
      );
      if (q && sousBois.R.length < RIVE.touffes && !sousBois.R.some(o => o.p.dot(q) > Math.cos(0.0075)))
        sousBois.R.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.75, 1.25), ph: rnd(0, 9), c });
    }
    for (let i = 0; i < RIVE.pads / S.length; i++) {
      const q = Sphere.autourDe(c, 0.055, q => rvCalm(q) && !sousBois.P.some(o => o.p.dot(q) > Math.cos(0.0185)), 24);
      if (q && sousBois.P.length < RIVE.pads)
        sousBois.P.push({ p: q, h: Sphere.capAuHasard(q), s: rnd(0.8, 1.25), fl: Math.random() < 0.55, o: 0, ph: rnd(0, 9), dip: 0 });
    }
  }
  if (S.length)
    for (let i = 0; i < RIVE.bugs; i++) {
      const c = S[i % S.length],
        p = Sphere.decaler(c, rnd(0.005, 0.03), rnd(0, TAU), new V3());
      sousBois.D.push(
        new Libellule({ p, head: Sphere.capAuHasard(p), c, st: 'vole', t: rnd(1, 3), a: 0.3, ta: 0.3, tg: null, ph: rnd(0, 9), gone: 0 })
      );
    }
}

function rvSim(dt) {
  const S = betes.frogs;
  for (const d of sousBois.D) {
    if (d.gone > 0) {
      if ((d.gone -= dt) <= 0) {
        d.gone = 0;
        d.p.copy(d.c);
        d.a = d.ta = 0.4;
      }
      continue;
    }
    const cold = ecosysteme.si === 3 || ecosysteme.snow > 0.2 || rvNight(d.p) || Planete.pleut(d.p);
    d.hid = cold;
    if (cold) continue;
    d.t -= dt;
    if (d.st === 'pose') {
      d.a += ((d.rd ? 0.5 * d.rd.s : 0.1) - d.a) * Math.min(1, dt * 5);
      if (d.t <= 0) {
        d.st = 'vole';
        d.tg = null;
      }
      continue;
    }
    if (!d.tg || d.t <= 0) {
      const r = Math.random() < 0.3 && pick(sousBois.R.filter(r => r.c === d.c));
      if (r) {
        d.rd = r;
        d.tg = r.p;
        d.st = 'go';
        d.t = 6;
      } else {
        d.tg = Sphere.decaler(d.c, rnd(0.004, 0.04), rnd(0, TAU), new V3());
        d.st = 'vole';
        d.t = rnd(1, 2.6);
      }
      d.ta = rnd(0.14, 0.5);
      const o = sousBois.D.find(o => o !== d && !o.gone && o.c === d.c && o.p.dot(d.p) > Math.cos(0.015));
      if (o && Math.random() < 0.4) {
        d.tg = o.p;
        d.ta = o.a;
        d.t = 3;
      }
    }
    const a = Sphere.distance(d.p, d.tg);
    z2Turn(d, d.tg, dt * 8);
    if (a > 0.0015) {
      _zt.copy(d.tg).addScaledVector(d.p, -d.p.dot(d.tg)).normalize();
      d.p.addScaledVector(_zt, Math.min(a, dt * (0.006 + a * 2.6))).normalize();
    } else if (d.st === 'go') {
      d.st = 'pose';
      d.t = rnd(3, 7);
    }
    d.a += (d.ta - d.a) * Math.min(1, dt * 2.5);
  }
  for (const o of sousBois.P) o.dip = Math.max(0, o.dip - dt * 0.7);
  /* champignons : ils poussent après la pluie d'automne, au pied des arbres */
  sousBois.cT = (sousBois.cT || 0) - dt;
  if (sousBois.cT <= 0) {
    sousBois.cT = 2.2;
    if (ecosysteme.si === 2 && sousBois.C.length < RIVE.champi) {
      const t = pick(arbres.filter(t => t.amt >= 1.5 && !t.dead));
      if (t && (Planete.pleut(t.p) || Math.random() < 0.6)) {
        const q = Sphere.decaler(t.p, rnd(0.017, 0.034), rnd(0, TAU), new V3());
        if (Planete.convientAuxCerfs(q) && sousBois.convient(q)) {
          sousBois.C.push({ p: q, h: Sphere.capAuHasard(q), t: 0, life: rnd(150, 260), s: rnd(0.8, 1.35), k: 0 });
          if (++sousBois.st.champi % 8 === 1) contemplation.evenement('champi', q);
          Carnet.remarquer('champi', q);
        }
      }
    }
  }
  for (let i = sousBois.C.length - 1; i >= 0; i--) {
    const c = sousBois.C[i];
    c.t += dt;
    const bad = c.t > c.life || (ecosysteme.si === 3 && ecosysteme.f > 0.1) || ecosysteme.si === 0 || c.eat;
    c.k += ((bad ? 0 : 1) - c.k) * Math.min(1, dt * (c.eat ? 3 : 0.35));
    if (!c.eat && !bad && c.k > 0.6) {
      const e = [...betesDesPays.boars, ...betesDesPays.kids, ...contemplation.walkers.filter(e => e.kind === 'deer')].find(
        e => (e.st === 'root' || e.st === 'graze') && e.p.dot(c.p) > Math.cos(0.016)
      );
      if (e) {
        c.eat = 1;
        contemplation.evenement('champimiam', c.p);
        Carnet.remarquer('champimiam', c.p);
      }
    }
    if (bad && c.k < 0.03) sousBois.C.splice(i, 1);
  }
}
