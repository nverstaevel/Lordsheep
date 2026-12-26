/* ================= Les mulots : petites vies du pré, proies de la chouette et du renard ================= */
class Mulot extends Animal {
  /* le cap des plus petits, c'est leur chemin */
  changerDeCap(dt) {
    const v = this.vl ? this.vl.length() : 0;
    if (!this.hv) this.hv = this.head.clone();
    _gn2.copy(v > 0.0025 ? this.vl : this.head).addScaledVector(this.vp, -(v > 0.0025 ? this.vl : this.head).dot(this.vp));
    if (_gn2.lengthSq() > 1e-12) {
      _gn2.normalize();
      gfVire(this.hv, _gn2, this.vp, dt * 5.2);
    }
    this.hv.addScaledVector(this.vp, -this.hv.dot(this.vp)).normalize();
    return this.hv;
  }

  finirSaVie() {
    this.st = 'hide';
    this.t = rnd(70, 140);
    this.p.copy(this.home);
    this.owl = null;
    this.heard = 0;
    this.sub = false;
  }
}
const VLC = '#8a6a50';
const z3VoleGeo = Forme.assembler([
  [Forme.sphere(0.02, 8, 6), VLC, Forme.placeSimple(0, 0.016, 0, 0.9, 0.8, 1.4)],
  [Forme.sphere(0.016, 6, 5), '#cdb69a', Forme.placeSimple(0, 0.01, 0.004, 0.8, 0.5, 1.2)],
  [Forme.sphere(0.013, 8, 6), VLC, Forme.placeSimple(0, 0.022, 0.027, 1, 0.95, 1.1)],
  [Forme.sphere(0.0035, 4, 3), '#e5a0a0', Forme.placeSimple(0, 0.02, 0.041)],
  [Forme.sphere(0.007, 5, 4), '#a8826a', Forme.placeSimple(0.009, 0.035, 0.022, 1, 1, 0.5)],
  [Forme.sphere(0.007, 5, 4), '#a8826a', Forme.placeSimple(-0.009, 0.035, 0.022, 1, 1, 0.5)],
  ...Forme.yeux(0.008, 0.027, 0.035, 0.0032),
  [Forme.cylindre(0.0025, 0.0012, 0.04, 4), '#b08a70', Forme.placeSimple(0, 0.012, -0.045, 1, 1, 1, -Math.PI / 2 + 0.25)],
  ...[
    [0.01, 0.018],
    [-0.01, 0.018],
    [0.011, -0.014],
    [-0.011, -0.014]
  ].map(([x, z]) => [Forme.cylindre(0.0036, 0.003, 0.014, 4), '#e0b0a0', Forme.placeSimple(x, 0.005, z)])
]);
const z3VolM = Forme.enNombreAvecContour(z3VoleGeo, 14, 0.006),
  z3Vol0 = rigUp(z3VolM, 'BBHHHHHHTLLLL', { n: [0.018, 0.012], h: [0.02, 0.02], hip: 0.012, t: [0.012, -0.026], tl: 0.035, k: 0.2 }),
  z3Hole = Forme.enNombreAvecContour(
    Forme.assembler([
      [Forme.cylindre(0.014, 0.018, 0.006, 8), '#3a2a1e', Forme.placeSimple(0, 0, 0)],
      [Forme.sphere(0.012, 5, 4), '#6b5440', Forme.placeSimple(0.02, 0.002, 0.004, 1, 0.5, 1)]
    ]),
    10,
    0
  );
betesDesPays.volM = z3VolM;
const okVole = q => !Planete.estMouille(q, 0.006) && Planete.convientAuxCerfs(q) && !Planete.estDesert(q) && Planete.bruitDeForet(q) < 0.5;
function z3VoleStart() {
  const cs = [];
  for (let j = 0; j < 30 && cs.length < 2; j++) {
    const c = Sphere.chercherLieu(q => okVole(q) && Planete.bruitDeForet(q) > 0.02, 40) || Sphere.chercherLieu(okVole, 40);
    if (c && cs.every(d => d.dot(c) < Math.cos(0.3))) cs.push(c);
  }
  /* une colonie près des perchoirs de la chouette, si possible */
  const ow = betes.owls[0];
  if (ow && ow.tree) {
    const c = Sphere.autourDe(ow.tree.p, 0.12, okVole, 40);
    if (c) cs[0] = c;
  }
  const fx = betes.foxes[0];
  if (fx && fx.hc) {
    const c = Sphere.autourDe(fx.hc, 0.08, okVole, 40);
    if (c) cs[1] = c;
  }
  for (const c of cs)
    for (let i = 0; i < 4; i++) {
      const h = Sphere.autourDe(c, 0.03, okVole, 20) || c.clone();
      betesDesPays.holes.push(h);
      betesDesPays.voles.push(
        new Mulot({ p: h.clone(), head: Sphere.capAuHasard(h), home: h, st: 'hide', t: rnd(2, 20), ph: rnd(0, 9), mv: 0, pz: 0 })
      );
    }
}

function z3Voles(dt) {
  const win = ecosysteme.si === 3 && ecosysteme.f > 0.2;
  for (const v of betesDesPays.voles) {
    const act = v.p.dot(directionDuSoleil) < 0.3 || (ecosysteme.si === 0 && Math.random() < 0.5 && v.p.dot(directionDuSoleil) < 0.6);
    v.sub = win && v.st !== 'hide';
    if (v.st === 'hide') {
      v.p.copy(v.home);
      if ((v.t -= dt) <= 0 && act) {
        v.st = 'out';
        v.t = rnd(25, 50);
        v.mv = 0;
        v.pz = rnd(0.5, 1.5);
        v.heard = 0;
      }
      continue;
    }
    /* danger : un renard qui bouge tout près, ou la chouette entendue trop tard */
    const fx = betes.foxes.find(f => f.moving && f.st !== 'stalk' && f.p.dot(v.p) > Math.cos(0.025));
    if (fx && v.st !== 'flee' && !v.sub) {
      v.st = 'flee';
      Carnet.remarquer('vole', v.p);
    }
    const E = betes.eagle;
    if (E && E.alt < 1.2 && v.st !== 'flee' && !v.sub && E.p.dot(v.p) > Math.cos(0.06) && !['roost', 'perch', 'eat'].includes(E.st))
      v.st = 'flee';
    if (v.st === 'flee') {
      v.moving = 1;
      if (Animal.marcherVers(v, v.home, 0.05, dt, Planete.estTerre) || v.done) {
        v.done = false;
        v.st = 'hide';
        v.t = rnd(12, 25);
        v.owl = null;
      }
      continue;
    }
    if ((v.t -= dt) <= 0 || !act) {
      v.st = 'flee';
      continue;
    }
    if (v.st === 'up') {
      v.moving = 0;
      if ((v.pz -= dt) <= 0) {
        v.st = 'out';
        v.pz = rnd(0.4, 1.2);
      }
      continue;
    }
    if (v.mv > 0) {
      v.mv -= dt;
      v.moving = 1;
      if (!v.tg) v.tg = Sphere.autourDe(v.home, 0.035, okVole, 10) || v.home;
      if (Animal.marcherVers(v, v.tg, 0.03, dt, Planete.estTerre) || v.done) {
        v.done = false;
        v.tg = null;
        v.mv = 0;
      }
    } else {
      v.moving = 0;
      if ((v.pz -= dt) <= 0) {
        if (Math.random() < 0.2) {
          v.st = 'up';
          v.pz = rnd(1, 2.2);
        } else {
          v.mv = rnd(0.25, 0.7);
          v.pz = rnd(0.6, 2);
          v.tg = null;
        }
      }
    }
  }
}
function z3VoleFrame(rdt, now) {
  let i = 0;
  const va = vanim;
  for (const v of betesDesPays.voles) {
    if (v.st === 'hide' || v.sub || i >= 11) continue;
    v.retenirSonElan(13, Math.min(rdt, 0.1));
    v.changerDeCap(rdt);
    const up = v.st === 'up',
      ph = va * 30 + v.ph,
      nib = !v.moving && !up;
    Dessin.repereEn(
      v.vp,
      v.hv,
      Planete.rayonDuSol(v.vp) + (v.moving ? Math.abs(Math.sin(ph)) * 0.006 : 0),
      1.6,
      (v.pi = gjVers(v.pi, up ? -1.05 : nib ? 0.25 + 0.1 * Math.max(0, Math.sin(now * 16 + v.ph)) : 0, 9)),
      v.moving ? Math.sin(ph) * 0.1 : 0,
      nib ? Math.sin(Dessin.parPaliers(now * 1.3 + v.ph) * 2.7) * 0.5 : up ? Math.sin(now * 2 + v.ph) * 0.6 : 0,
      up ? 1.08 : 1
    );
    const r = gestes.etape(v, rdt, 0.021, { h: nib ? 0.3 : 0, y: 0 });
    _tilt = _roul = 0;
    rgSet(z3VolM, i, r.ph, r.a, r.h, 0.4 * Math.sin(now * 3 + v.ph) * (v.moving ? 1 : 0.3));
    z3VolM.setMatrixAt(i++, _zM);
  }
  for (const o of betes.owls)
    if (o.hmOn && i < 14) {
      rgSet(z3VolM, i, now * 9, 0.25, 0.2, 0.5 * Math.sin(now * 5));
      z3VolM.setMatrixAt(i++, o.hm);
    }
  z3VolM.count = i;
  i = 0;
  for (const h of betesDesPays.holes) {
    if (i >= 10) break;
    Dessin.repereEn(h, tgFixe(h), Planete.rayonDuSol(h) + 0.002, ecosysteme.si === 3 && ecosysteme.f > 0.2 ? 0 : 1);
    z3Hole.setMatrixAt(i++, _zM);
  }
  z3Hole.count = i;
}
